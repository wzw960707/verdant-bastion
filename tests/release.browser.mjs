import {chooseBoon} from './draft.browser.mjs'
import {exerciseEvolution} from './evolution.browser.mjs'
// Run after npm run build. Use a fresh browser profile for the production distribution.
import {preview} from 'vite'
import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
const server=await preview({preview:{host:'127.0.0.1',port:5197,open:false}})
const browser=await chromium.launch()
try{
 for(const touch of [false,true])await exerciseEvolution(browser,server.resolvedUrls.local[0],touch,true)
 const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,90))})
 p.setDefaultTimeout(13000)
 await p.goto(server.resolvedUrls.local[0],{waitUntil:'networkidle'})
 async function startOpening(keyboard=false){
  await p.locator('.welcome button').click()
  await p.locator('.stages .stage').first().click()
  await p.locator('.storyPage .details .gold').click()
  if(keyboard){
   for(const key of ['1','ArrowLeft','ArrowUp','ArrowUp','Enter'])await p.keyboard.press(key)
  }else{
   await p.locator('.hand .gcard').first().click()
   const c=await p.locator('.world').boundingBox()
   await p.mouse.click(c.x+c.width*(226+130*3.5)/1600,c.y+c.height*(151+114*.5)/940)
  }
  assert.equal(await p.locator('.energy strong').innerText(),'125')
  if(keyboard){
   for(const key of ['f','f','Space'])await p.keyboard.press(key)
   assert.equal(await p.locator('.speed').innerText(),'3×')
   await p.locator('.kills').waitFor()
  }else{
   await p.locator('.speed').click()
   await p.locator('.speed').click()
   await p.locator('.start').click()
  }
 }
 await startOpening()
 const t0=Date.now()
 const sampling=p.evaluate(()=>new Promise(resolve=>{
  const start=performance.now(),frames=[]
  let prior=start
  const check=t=>{
   if(t>prior)frames.push(t-prior)
   prior=t
   const pop=document.querySelector('[role=dialog]:not([aria-label="潮间赐福"])')
   if(pop||t-start>100000){
    frames.sort((a,b)=>a-b)
    resolve({status:pop?.getAttribute('aria-label'),samples:frames.length,median:frames[Math.floor(frames.length*.5)],p95:frames[Math.floor(frames.length*.95)]})
   }else requestAnimationFrame(check)
  }
  requestAnimationFrame(check)
 }))
 async function playWaves(keyboard=false){
  assert.match(await p.locator('.waveText').innerText(),/\/\s*10 波/)
  for(let wave=1;wave<10;wave+=2){
   await chooseBoon(p,keyboard)
   assert.equal(await p.locator('.waveText strong').textContent(),String(wave))
  }
  const result=p.getByRole('dialog',{name:'守护成功'})
  await result.waitFor({timeout:30000})
  assert.match(await result.innerText(),/本局赐福\s+5 次/)
 }
 await playWaves()
 const info=await sampling
 console.log('production browser battle',info,Math.round((Date.now()-t0)/1000),'wall seconds')
 assert.equal(info.status,'守护成功')
 const read=()=>p.evaluate(()=>{
 const q=JSON.parse(localStorage.getItem('verdant-bastion.v2'))
 return {wins:q.wins,stars:q.stars[0],kills:q.kills,runs:q.runs.length,coins:q.coins,xp:q.xp,badgeXp:q.seasonAlbum[q.season]??0}
 })
 const prize=await read()
 assert.equal(prize.wins,1);assert.equal(prize.runs,1);assert.equal(prize.stars,3)
 await p.reload({waitUntil:'networkidle'})
 assert.deepEqual(await read(),prize)
 await p.locator('.welcome button').click()
 assert.equal(await p.locator('.stage.active span').first().textContent(),'1-2')
 assert.equal(prize.xp,65+prize.kills)
 assert.equal(prize.badgeXp,0)
 console.log('settlement and reload passed',prize)

 // Return an old save 100 points below level 20. The next two victories,
 // daily tasks and achievements must then earn a badge through the UI.
 await p.evaluate(()=>{
  const key='verdant-bastion.v2',q=JSON.parse(localStorage.getItem(key))
  q.xp=1900
  delete q.seasonAlbum
  localStorage.setItem(key,JSON.stringify(q))
 })
 await p.reload({waitUntil:'networkidle'})
 await startOpening(true)
 const victory=p.getByRole('dialog',{name:'守护成功'})
 await playWaves(true)
 const crossing=await read()
 const gain=65+crossing.kills-prize.kills
 assert.equal(crossing.xp,2000)
 assert.equal(crossing.badgeXp,gain-100)
 assert.match(await victory.innerText(),/\+100 赛季经验/)
 assert((await victory.innerText()).includes('另获 '+(gain-100)+' 徽章经验'))
 await victory.locator('.close').click()
 await p.getByRole('button',{name:'任务与公会'}).click()
 await p.getByRole('button',{name:'任务与成就'}).click()
 await p.getByRole('button',{name:'全部领取'}).click()
 await p.getByRole('button',{name:'成就收藏'}).click()
 await p.getByRole('button',{name:'全部领取'}).click()
 const tasks=await read()
 assert(tasks.badgeXp<300&&tasks.badgeXp+gain>=300)
 await p.getByRole('button',{name:'返回',exact:true}).click()
 await startOpening()
 await playWaves()
 const collected=await read()
 const lastGain=65+collected.kills-tasks.kills
 assert((await victory.innerText()).includes('+'+lastGain+' 徽章经验'))
 assert((await victory.innerText()).includes('收藏年轮徽章 · 初芽'))
 assert.equal(collected.badgeXp,tasks.badgeXp+lastGain)
 assert.equal(collected.xp,2000)
 assert.equal(collected.runs,3)
 await p.reload({waitUntil:'networkidle'})
 assert.deepEqual(await read(),collected)
 await p.getByRole('button',{name:'活动与挑战'}).click()
 await p.getByRole('button',{name:/主题赛季/}).click()
 await p.locator('.albumLink').click()
 assert.equal(await p.locator('.seasonBadge.owned').count(),1)
 assert.deepEqual(errors,[])
 console.log('production pass crossover, tasks, automatic badge and reload passed',
  {crossing:crossing.badgeXp,afterTasks:tasks.badgeXp,collected:collected.badgeXp})
}finally{await browser.close();await server.close()}
