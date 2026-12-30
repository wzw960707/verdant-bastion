import {strict as assert} from 'node:assert'
import {checkBossReadout} from './board.browser.mjs'

const groups={
 '活动与挑战':['节日活动中心','主题赛季','每日秘境','周常试炼','无尽深渊','排行榜'],
 '任务与公会':['任务与成就','公会与成就'],
 '家园与补给':['星芽基地','温室','背包','林间商店'],
 '图鉴收藏':['潮群图鉴','秘宝阁'],
}
const classic='经典战役',world='世界远征'
const button=(page,name)=>page.getByRole('button',{name,exact:true})
const mapButton=(page,title)=>button(page,title+'，查看当前进度')

export async function openHubPage(page,name,method='click'){
 const group=Object.keys(groups).find(key=>groups[key].includes(name))
 if(group)await button(page,group)[method]()
 await button(page,name)[method]()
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
  const controls=[...root.querySelectorAll('button')].filter(el=>rect(el).height)
  for(const el of [document.documentElement,document.querySelector('.game'),root,...root.querySelectorAll('*')]){
   if(el.clientWidth&&el.scrollWidth>el.clientWidth+1)errors.push(el.className+' horizontal overflow')
  }
  if(root.scrollHeight>root.clientHeight+1)errors.push('vertical overflow')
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
 const {width,height}=page.viewportSize()
 const compact=width<1100||height<650||height>=width
 await checkSurface(home,label)
 assert.equal(await home.locator('button:not(.homeTraining)').count(),10)
 assert(await home.locator('button.homeTraining').count()<=1)
 assert.equal(await home.locator('.menu button').count(),compact?3:5)
 assert.equal(await home.locator('.menu button span:visible').count(),compact?3:5)
 assert.equal(await home.locator('.sideToggle[aria-expanded=false]').count(),compact?2:0)
 if(compact){
  const left=await button(page,'家园与补给').boundingBox()
  const right=await button(page,'图鉴收藏').boundingBox()
  const hero=await home.locator('.adventureHero').boundingBox()
  assert(left.x+left.width<=hero.x&&right.x>=hero.x+hero.width,label+' shortcuts flank the hero')
 }
 const [left,right]=await Promise.all([classic,world].map(name=>mapButton(page,name).boundingBox()))
 assert(Math.abs(left.y-right.y)<1&&Math.abs(left.width-right.width)<1&&left.x+left.width+7<=right.x,label+' map pair')
 assert.match(await home.locator('.campaigns').innerText(),/独立记录进度/)
}

async function checkShortcuts(page,label){
 const home=page.locator('.homeView')
 const resume=button(page,'继续冒险')
 const before=await resume.boundingBox()
 const left=button(page,'家园与补给'),right=button(page,'图鉴收藏')
 for(const name of ['家园与补给','图鉴收藏']){
  const toggle=button(page,name)
  await toggle.tap()
  assert.equal(await toggle.getAttribute('aria-expanded'),'true')
  assert.equal(await page.getByRole('dialog').count(),0)
  assert.deepEqual(await home.locator('.sideLinks button').allInnerTexts(),groups[name])
  await checkSurface(home,label+' '+name)
  assert.deepEqual(await resume.boundingBox(),before,label+' resume moved')
  await toggle.tap()
  assert.equal(await toggle.getAttribute('aria-expanded'),'false')
  for(const item of groups[name]){
   await openHubPage(page,item,'tap')
   assert.equal(await page.locator('.inside .top h2').innerText(),item)
   await button(page,'返回').tap()
   assert.equal(await toggle.getAttribute('aria-expanded'),'false')
  }
 }
 await left.tap()
 await right.tap()
 assert.equal(await left.getAttribute('aria-expanded'),'false')
 assert.equal(await right.getAttribute('aria-expanded'),'true')
 await button(page,'秘宝阁').focus()
 await page.keyboard.press('Escape')
 assert.equal(await right.getAttribute('aria-expanded'),'false')
 assert(await right.evaluate(el=>el===document.activeElement))
 await left.tap()
 await home.locator('h1').tap()
 assert.equal(await left.getAttribute('aria-expanded'),'false')
}

export async function exerciseCampaigns(browser,url){
 for(const [width,height] of [[320,568],[390,844],[667,375],[1280,720]]){
  const touch=width<1100,method=touch?'tap':'click',label=width+'×'+height
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(12000)
  const press=name=>button(page,name)[method]()
  try{
   await page.goto(url,{waitUntil:'networkidle'})
   await checkHome(page,label)
   assert.match(await page.locator('#destination').innerText(),/经典战役 · 1-1/)
   if(touch)await checkShortcuts(page,label)
   for(const [name,items] of Object.entries(groups)){
    if(touch&&['家园与补给','图鉴收藏'].includes(name))continue
    await press(name)
    const pop=page.getByRole('dialog',{name,exact:true})
    await checkSurface(pop,label+' '+name)
    assert.deepEqual(await pop.locator('.modeLink').evaluateAll(links=>links.map(el=>el.ariaLabel)),items)
    await page.keyboard.press('Escape')
    await pop.waitFor({state:'hidden'})
   }
   // Record real first clears in both directions, then reload through the regular save reader.
   await page.evaluate(async()=>{
    const {fresh,rollover,settle,KEY}=await import('/src/game/profile.ts')
    const {campaign,worldCampaign}=await import('/src/game/levels.ts')
    const p=rollover(fresh())
    for(const level of [campaign[0],campaign[1],worldCampaign[0],campaign[0]]){
     settle(p,{level,won:true,run:'home-'+p.runs.length,wave:5,kills:10,placed:2,hp:5,seen:[],time:60,escaped:0})
    }
    localStorage.setItem(KEY,JSON.stringify(p))
   })
   await page.reload({waitUntil:'networkidle'})
   await checkHome(page,label)
   assert.match(await mapButton(page,classic).innerText(),/已完成 2 \/ 8/)
   assert.match(await mapButton(page,world).innerText(),/已完成 1 \/ 34/)
   assert.match(await page.locator('#destination').innerText(),/世界远征 · 1-2/)
   if(touch)await press('家园与补给')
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
   console.log(label+' home, groups, independent progress, continuation and map switching passed')
  }finally{await page.close()}
 }
}
