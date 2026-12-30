import {strict as assert} from 'node:assert'
import {checkBossReadout} from './board.browser.mjs'

const shortcuts=[
 '守卫殿堂','任务与成就','公会与成就',
 '星芽基地','温室','林间商店',
 '背包','潮群图鉴','秘宝阁',
 '节日活动中心','主题赛季','排行榜',
 '每日秘境','周常试炼','无尽深渊',
]
const classic='经典战役',world='世界远征'
const button=(page,name)=>page.getByRole('button',{name,exact:true})
const mapButton=(page,title)=>button(page,title+'，查看当前进度')

export async function openHubPage(page,name,method='click'){
 const home=page.locator('.homeView')
 const target=name===classic||name===world?mapButton(home,name):button(home,name)
 await target[method]()
}

export async function checkLevelStart(page,label){
 // Count the whole page, including hidden and scrolled-out duplicates.
 const action=page.locator('.page button').filter({hasText:/^(进入(活动)?战场|开始.+)$/})
 assert.equal(await action.count(),1,label+' should have exactly one start button')
 const visible=await action.evaluate(async el=>{
  await document.fonts.ready
  await Promise.allSettled(el.closest('.page').getAnimations().map(a=>a.finished))
  const r=el.getBoundingClientRect()
  return el.tabIndex>=0&&!el.disabled&&!el.closest('[aria-hidden="true"]')&&
   r.height>=40&&r.width>=40&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&
   [[.5,.5],[.1,.5],[.9,.5],[.5,.1],[.5,.9]].every(([x,y])=>
    el.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)))
 })
 assert(visible,label+' start button must be accessible and unobstructed on the first screen')
}

// Unlike a long level description, every home action should be reachable without scrolling.
async function checkSurface(surface,label){
 const errors=await surface.evaluate(async root=>{
  await document.fonts.ready
  await Promise.allSettled(root.getAnimations({subtree:true}).filter(a=>a.effect.getComputedTiming().endTime<Infinity).map(a=>a.finished))
  const errors=[],rect=el=>el.getBoundingClientRect()
  const home=root.matches('.homeView')
  const controls=[...root.querySelectorAll('button')].filter(el=>home||rect(el).height)
  for(const el of [document.documentElement,document.querySelector('.game'),root,...root.querySelectorAll('*')]){
   if(el.clientWidth&&el.scrollWidth>el.clientWidth+1)errors.push(el.className+' horizontal overflow')
   if((home||el===root)&&el.clientHeight&&el.scrollHeight>el.clientHeight+1)errors.push(el.className+' vertical overflow')
   const owner=home&&el.parentElement?.closest('button')
   if(owner&&el.clientWidth){
    const a=rect(el),b=rect(owner)
    if(a.left<b.left-1||a.right>b.right+1||a.top<b.top-1||a.bottom>b.bottom+1)
     errors.push(el.tagName+' outside '+owner.innerText)
   }
  }
  for(const [i,el] of controls.entries()){
   const a=rect(el),name=el.getAttribute('aria-label')||el.innerText
   if(a.top<0||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1||a.width<36||a.height<36)
    errors.push(name+' clipped or too small')
   for(const other of controls.slice(i+1)){
    const b=rect(other)
    if(a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1)errors.push(name+' overlaps '+other.innerText)
   }
   for(const [x,y] of [[.5,.5],[.1,.5],[.9,.5],[.5,.1],[.5,.9]]){
    if(!el.contains(document.elementFromPoint(a.left+x*a.width,a.top+y*a.height)))errors.push(name+' covered')
   }
  }
  return errors
 })
 assert.deepEqual(errors,[],label+' '+errors.join(', '))
}

export async function checkHome(page,label){
 const home=page.locator('.homeView')
 await checkSurface(home,label)
 assert.equal(await home.locator('button:not(.homeTraining)').count(),shortcuts.length+5)
 assert(await home.locator('button.homeTraining').count()<=1)
 assert.equal(await home.locator('[aria-expanded],[aria-haspopup]').count(),0,label+' nested menu')
 assert.equal(await page.getByRole('dialog').count(),0)
 const tiles=home.locator('.menu button')
 assert.deepEqual(await tiles.locator('span:visible').allInnerTexts(),shortcuts,label+' visible shortcuts')
 const boxes=await tiles.evaluateAll(list=>list.map(el=>el.getBoundingClientRect().toJSON()))
 for(const [i,box] of boxes.entries()){
  const column=boxes[i%3],row=boxes[i-i%3]
  assert(Math.abs(box.x-column.x)<1&&Math.abs(box.y-row.y)<1&&
   Math.abs(box.width-boxes[0].width)<1&&Math.abs(box.height-boxes[0].height)<1,
   label+' misaligned shortcut '+shortcuts[i])
 }
 const [left,right]=await Promise.all([classic,world].map(name=>mapButton(page,name).boundingBox()))
 assert(Math.abs(left.y-right.y)<1&&Math.abs(left.width-right.width)<1&&left.x+left.width+7<=right.x,label+' map pair')
 assert.match(await home.locator('.campaigns').innerText(),/独立记录进度/)
}

export async function exerciseCampaigns(browser,url){
 for(const [width,height] of [[320,568],[390,844],[430,932],[667,375],[844,390],[1280,720]]){
  const touch=width<1100,method=touch?'tap':'click',label=width+'×'+height
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(12000)
  const press=name=>button(page,name)[method]()
  try{
   await page.goto(url,{waitUntil:'networkidle'})
   await checkHome(page,label)
   assert(await page.locator('.homeTraining').isVisible(),label+' beginner action')
   assert.match(await page.locator('#destination').innerText(),/经典战役 · 1-1/)
   for(const name of shortcuts){
    await openHubPage(page,name,method)
    assert.equal(await page.locator('.inside .top h2').innerText(),name,label+' direct navigation')
    await press('返回')
   }
   // Record real first clears in both directions, then reload through the regular save reader.
   await page.evaluate(async()=>{
    const {fresh,rollover,settle,KEY}=await import('/src/game/profile.ts')
    const {campaign,worldCampaign}=await import('/src/game/levels.ts')
    const p=rollover(fresh())
    for(const level of [campaign[0],campaign[1],worldCampaign[0],campaign[0]]){
     settle(p,{level,won:true,run:'home-'+p.runs.length,wave:5,kills:10,placed:2,hp:5,seen:[],time:60,escaped:0})
    }
    // On narrow screens large balances wrap above the beginner action.
    p.coins=46052
    p.gems=3011
    localStorage.setItem(KEY,JSON.stringify(p))
   })
   await page.reload({waitUntil:'networkidle'})
   await checkHome(page,label)
   if(width===320){
    const safe=await page.addStyleTag({content:'.game{--safe-top:47px;--safe-bottom:34px}'})
    await checkHome(page,label+' safe area')
    const top=await page.locator('.homeView .top').boundingBox()
    const menu=await page.locator('.menu').boundingBox()
    assert(top.y>=47&&menu.y+menu.height<=height-34,label+' intrudes into safe area')
    await safe.evaluate(el=>el.remove())
   }
   assert.match(await mapButton(page,classic).innerText(),/已完成 2 \/ 8/)
   assert.match(await mapButton(page,world).innerText(),/已完成 1 \/ 34/)
   assert.match(await page.locator('#destination').innerText(),/世界远征 · 1-2/)
   for(const name of ['任务与成就','公会与成就']){
    assert.equal(await button(page,name).getAttribute('aria-description'),'有奖励可领取')
    assert(await button(page,name).locator('i').isVisible(),label+' reward marker '+name)
   }
   await press('继续冒险')
   await checkSurface(page.locator('.atlasList'),label+' 远征选关')
   await checkLevelStart(page,label+' 远征选关')
   assert.equal(await page.locator('.top h2').innerText(),world)
   assert.equal(await page.locator('.routeNode[aria-pressed=true] .routeNumber').innerText(),'1-2')
   await press(classic)
   await checkSurface(page.locator('.chapter'),label+' 经典选关')
   await checkLevelStart(page,label+' 经典选关')
   assert.equal(await page.locator('.top h2').innerText(),classic)
   assert.equal(await page.locator('.stage.active span').first().innerText(),'1-3')
   await press('返回')
   for(const [name,selector] of [[classic,'.chapter'],[world,'.atlasList']]){
    await mapButton(page,name)[method]()
    await page.locator(selector).waitFor()
    if(name===world){
     await press('首领连战')
     await page.locator('.levelStart')[method]()
     await checkBossReadout(page,method)
     await press('返回家园')
    }else await press('返回')
   }
   for(const name of ['每日秘境','周常试炼','无尽深渊','节日活动中心']){
    await openHubPage(page,name,method)
    await checkLevelStart(page,label+' '+name)
    const start=name==='节日活动中心'?'进入活动战场':'开始挑战'
    await press(start)
    await button(page,'开始战斗').waitFor()
    assert.equal(await button(page,start).count(),0)
    await press('返回家园')
   }
   assert.deepEqual(errors,[])
   console.log(label+' home, 15 direct shortcuts, independent progress, continuation and map switching passed')
  }finally{await page.close()}
 }
}
