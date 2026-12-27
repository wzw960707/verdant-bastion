import {strict as assert} from 'node:assert'
import {spawn} from 'node:child_process'
import {chromium} from 'playwright'

const root=new URL('../',import.meta.url).pathname
const port=5173
const url=`http://127.0.0.1:${port}/`
const server=spawn('npm',['run','dev','--','--host','127.0.0.1','--port',String(port)],{cwd:root,stdio:['ignore','pipe','pipe'],detached:true})
let serverLog=''
server.stdout.on('data',chunk=>{serverLog+=chunk})
server.stderr.on('data',chunk=>{serverLog+=chunk})

const viewports=[
 {name:'390x700-short-portrait',width:390,height:700,touch:true},
 {name:'390x844-portrait',width:390,height:844,touch:true},
 {name:'667x375-landscape',width:667,height:375,touch:true},
 {name:'844x390-landscape',width:844,height:390,touch:true},
 {name:'932x430-landscape',width:932,height:430,touch:true},
]
const hubPages=[
 '主线战役','节日活动','每日秘境','周常试炼','无尽深渊','主题赛季',
 '守卫殿堂','潮群图鉴','温室','任务与成就','背包','林间商店','排行榜',
]

async function waitForServer(){
 for(let i=0;i<60;i++){
  try{const response=await fetch(url);if(response.ok)return}catch{}
  await new Promise(resolve=>setTimeout(resolve,250))
 }
 throw new Error(`开发服务器未启动\n${serverLog}`)
}

function button(page,name){
 return page.getByRole('button',{name:new RegExp(name)})
}

async function assertNoHorizontalOverflow(page,label){
 const metrics=await page.evaluate(()=>{
  const visible=[...document.querySelectorAll('.hub .homeView,.hub .homeView *,.hub .page,.hub .page *')]
   .filter(node=>{const style=getComputedStyle(node);const rect=node.getBoundingClientRect();return style.display!=='none'&&style.visibility!=='hidden'&&rect.width>0&&rect.height>0})
  const overflow=visible.map(node=>({tag:node.tagName,cls:node.className?.toString?.()||'',rect:node.getBoundingClientRect().toJSON()}))
   .filter(({rect})=>rect.left<-1||rect.right>innerWidth+1)
  const game=document.querySelector('.game')
  return {
   viewportWidth:innerWidth,
   documentWidth:document.documentElement.scrollWidth,
   bodyWidth:document.body.scrollWidth,
   gameWidth:game?.scrollWidth||0,
   gameClientWidth:game?.clientWidth||0,
   overflow:overflow.slice(0,8),
  }
 })
 assert(metrics.documentWidth<=metrics.viewportWidth+1,`${label} document horizontal overflow ${JSON.stringify(metrics)}`)
 assert(metrics.bodyWidth<=metrics.viewportWidth+1,`${label} body horizontal overflow ${JSON.stringify(metrics)}`)
 assert(metrics.gameWidth<=metrics.gameClientWidth+1,`${label} game horizontal overflow ${JSON.stringify(metrics)}`)
 assert.equal(metrics.overflow.length,0,`${label} clipped horizontal element ${JSON.stringify(metrics.overflow)}`)
}

async function assertDialogFits(page,label){
 const rect=await page.getByRole('dialog').boundingBox()
 assert(rect,`${label} dialog missing`)
 const width=page.viewportSize().width
 assert(rect.x>=-1&&rect.x+rect.width<=width+1,`${label} dialog clipped horizontally ${JSON.stringify(rect)}`)
}

async function assertControlFullyScrollable(page,control,label,click=false){
 await control.scrollIntoViewIfNeeded()
 await page.waitForTimeout(60)
 const rect=await control.boundingBox()
 assert(rect,`${label} control missing after scroll`)
 const {width,height}=page.viewportSize()
 assert(rect.x>=-1&&rect.x+rect.width<=width+1&&rect.y>=-1&&rect.y+rect.height<=height+1,
  `${label} control clipped after scroll ${JSON.stringify(rect)}`)
 assert(rect.height>=40,`${label} control touch height too small ${JSON.stringify(rect)}`)
 if(click)await control.click()
}

async function seedMobileRegressionProfile(page){
 if(!await page.evaluate(()=>localStorage.getItem('verdant-bastion.v2'))){
  await button(page,'设置').first().click()
  await page.getByRole('switch').first().click()
  await page.getByRole('button',{name:'关闭',exact:true}).click()
 }
 await page.evaluate(()=>{
  const key='verdant-bastion.v2'
  const p=JSON.parse(localStorage.getItem(key)||'{}')
  p.xp=2000
  p.gems=Math.max(35,p.gems||0)
  p.pass=false
  p.claims=(p.claims||[]).filter(id=>!String(id).startsWith('pass'))
  for(const id of Object.keys(p.eventProgress||{}))p.eventProgress[id]=3
  for(const id of Object.keys(p.eventTokens||{}))p.eventTokens[id]=1000
  localStorage.setItem(key,JSON.stringify(p))
 })
 await page.reload({waitUntil:'networkidle'})
}

async function exerciseMobileBottomActions(page,label){
 await button(page,'主题赛季').first().click()
 await page.locator('.page').waitFor()
 const passHeader=page.locator('.season .taskList > .row button').first()
 await assertControlFullyScrollable(page,passHeader,`${label} 赛季开启星辉`,true)
 assert(await button(page,'星辉已开启').count(),`${label} 赛季星辉开启后状态未更新`)
 const passBottom=page.locator('.season .taskList .listItem').last().locator('button').first()
 await assertControlFullyScrollable(page,passBottom,`${label} 通行证底端免费按钮`,true)
 assert((await passBottom.innerText()).includes('已领取'),`${label} 通行证底端按钮点击后未完成`)
 await page.getByRole('button',{name:'返回',exact:true}).first().click()
 await page.locator('.homeView').waitFor()
 await page.locator('.game').evaluate(e=>e.scrollTop=0)

 await button(page,'节日活动').first().click()
 await page.locator('.page').waitFor()
 const eventBottom=page.locator('.eventShop .btn').last()
 await assertControlFullyScrollable(page,eventBottom,`${label} 活动商店底端兑换按钮`,true)
 assert(await eventBottom.isVisible(),`${label} 活动商店底端兑换按钮点击后不可见`)
 await page.getByRole('button',{name:'返回',exact:true}).first().click()
 await page.locator('.homeView').waitFor()
 await page.locator('.game').evaluate(e=>e.scrollTop=0)
}

async function exerciseHub(page,label){
 await assertNoHorizontalOverflow(page,`${label} home`)
 for(const popup of ['设置','战斗指南']){
  await button(page,popup).first().click()
  await page.getByRole('dialog').waitFor()
  await assertDialogFits(page,`${label} ${popup}`)
  await page.getByRole('button',{name:'关闭',exact:true}).click()
 }
 for(const pageName of hubPages){
  await button(page,pageName).first().click()
  await page.locator('.page').waitFor()
  await assertNoHorizontalOverflow(page,`${label} ${pageName}`)
  const bottomControl=page.locator('.page button').last()
  if(await bottomControl.count())await assertControlFullyScrollable(page,bottomControl,`${label} ${pageName} 页面底端`)
  await page.getByRole('button',{name:'返回',exact:true}).first().click()
  await page.locator('.homeView').waitFor()
  await page.locator('.game').evaluate(e=>e.scrollTop=0)
 }
}

async function selectAndDeploy(page){
 const card=await page.locator('.dock .gcard').first().boundingBox()
 assert(card,'battle guard card missing')
 await page.mouse.move(card.x+card.width/2,card.y+card.height/2)
 await page.mouse.down();await page.mouse.up()
 const rect=await page.locator('canvas.world').boundingBox()
 assert(rect,'battle canvas missing')
 const x=rect.x+(226+130*2.5)/1600*rect.width
 const y=rect.y+(151+114*.5)/940*rect.height
 await page.mouse.click(x,y)
 await page.waitForTimeout(80)
 await page.mouse.click(x,y)
 await page.waitForTimeout(80)
 const toast=await page.locator('.toast').textContent()
 assert(toast&&toast.includes('·'),`deployment did not select a guard ${toast||''}`)
}

async function exerciseBattle(page,label){
 const rect=await page.locator('canvas.world').boundingBox()
 assert(rect,`${label} battle canvas missing`)
 const width=page.viewportSize().width,height=page.viewportSize().height
 assert(rect.x>=-1&&rect.x+rect.width<=width+1&&rect.y>=-1&&rect.y+rect.height<=height+1,`${label} battle canvas clipped ${JSON.stringify(rect)}`)
 const dock=await page.locator('.dock').boundingBox()
 assert(dock&&dock.x>=-1&&dock.x+dock.width<=width+1&&dock.y>=-1&&dock.y+dock.height<=height+1,`${label} operation dock clipped ${JSON.stringify(dock)}`)
 const start=await button(page,'开始战斗').boundingBox()
 assert(start,`${label} start wave button missing`)
 assert(start.height>=48,`${label} start wave control too small ${JSON.stringify(start)}`)
 assert(start.x>=-1&&start.x+start.width<=width+1&&start.y>=-1&&start.y+start.height<=height+1,`${label} start wave clipped ${JSON.stringify(start)}`)
 await selectAndDeploy(page)
 await button(page,'开始战斗').click()
 await page.waitForTimeout(100)
 assert.equal(await button(page,'开始战斗').count(),0,`${label} battle did not start`)
 await button(page,'暂停').click()
 await page.getByRole('dialog').waitFor()
 await button(page,'继续游戏').click()
}

async function enterBattle(page){
 await button(page,'主线战役').first().click()
 await button(page,'进入战场').click()
 await page.locator('canvas.world').waitFor()
}

try{
 await waitForServer()
 const browser=await chromium.launch({headless:true})
 try{
  for(const viewport of viewports){
   const context=await browser.newContext({
    viewport:{width:viewport.width,height:viewport.height},
    hasTouch:viewport.touch,
    isMobile:viewport.touch,
    deviceScaleFactor:1,
   })
   const page=await context.newPage()
   const errors=[]
   page.on('pageerror',error=>errors.push(`pageerror: ${error.message}`))
   page.on('console',message=>{if(message.type()==='error')errors.push(`console: ${message.text()}`)})
   await page.goto(url,{waitUntil:'networkidle'})
   if(viewport.height>viewport.width)await seedMobileRegressionProfile(page)
   await exerciseHub(page,viewport.name)
   if(viewport.height>viewport.width)await exerciseMobileBottomActions(page,viewport.name)

   await enterBattle(page)
   if(viewport.height>viewport.width){
    await page.locator('.battleOrientation').waitFor()
    assert.equal(await page.locator('.battleOrientation h2').innerText(),'请横屏游玩')
    const returnButton=page.locator('.battleOrientation button')
    assert(await returnButton.isVisible(),`${viewport.name} orientation return button hidden`)
    await returnButton.click()
    await page.locator('.homeView').waitFor()
    await enterBattle(page)
    await page.setViewportSize({width:667,height:375})
    await page.waitForTimeout(120)
    assert.equal(await page.locator('.battleOrientation').count(),0,`${viewport.name} did not leave portrait battle guard after rotation`)
    await exerciseBattle(page,`${viewport.name} rotated`)
   }else{
    assert.equal(await page.locator('.battleOrientation').count(),0,`${viewport.name} landscape battle guard unexpectedly visible`)
    await exerciseBattle(page,viewport.name)
   }
   if(errors.length)throw new Error(`${viewport.name} runtime errors\n${errors.join('\n')}`)
   await context.close()
   console.log(`${viewport.name}: passed`)
  }

  for(const viewport of [{name:'1280x720-desktop',width:1280,height:720},{name:'1600x940-desktop',width:1600,height:940}]){
   const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1})
   const page=await context.newPage();const errors=[]
   page.on('pageerror',error=>errors.push(`pageerror: ${error.message}`))
   page.on('console',message=>{if(message.type()==='error')errors.push(`console: ${message.text()}`)})
   await page.goto(url,{waitUntil:'networkidle'})
   await button(page,'设置').click();await page.getByRole('dialog').waitFor();await page.getByRole('button',{name:'关闭',exact:true}).click()
   await enterBattle(page);await exerciseBattle(page,viewport.name)
   assert.equal(await page.locator('.battleOrientation').count(),0,`${viewport.name} desktop orientation guard unexpectedly visible`)
   if(errors.length)throw new Error(`${viewport.name} runtime errors\n${errors.join('\n')}`)
   await context.close();console.log(`${viewport.name}: passed`)
  }
 }finally{await browser.close()}
}finally{
 try{if(server.pid)process.kill(-server.pid,'SIGTERM')}catch{server.kill('SIGTERM')}
}
