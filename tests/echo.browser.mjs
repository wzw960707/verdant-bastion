// Run with node tests/echo.browser.mjs. Seed only permanent progress via the
// real settlement path, then exercise both archives and enter a live battle.
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
import {createServer} from 'vite'

const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
let browser
try{
 await server.listen()
 browser=await chromium.launch()
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 const button=name=>page.getByRole('button',{name,exact:true})
 const enter=async()=>{
  await button('活动').click()
  await page.locator('.eventArchive').waitFor()
  assert.equal(await page.locator('.eventCard').count(),8)
  await button('年轮回廊').click()
  await page.locator('.echoPage').waitFor()
 }
 const deep=page.getByRole('switch',{name:'深层年轮'})
 const launch=page.locator('.echoPage .levelStart')
 const stages=page.locator('.echoPage .stage')
 const loot=page.locator('.echoPage .lootPreview')
 await page.clock.setFixedTime(new Date(2027,0,15,12))
 await page.goto(server.resolvedUrls.local[0])
 await page.locator('.homeView').waitFor()
 assert.equal(await page.locator('.campaignLink').count(),1)
 assert.match(await page.locator('#destination').innerText(),/世界远征/)
 await enter()
 assert(await deep.isDisabled())
 assert(await launch.isDisabled())
 assert.match(await launch.innerText(),/通关世界 1 第 8 关解锁/)
 await page.evaluate(async()=>{
  const {fresh,rollover,settle,save}=await import('/src/game/profile.ts')
  const {worldCampaign}=await import('/src/game/levels.ts')
  const {echoChapter,makeEchoLevel}=await import('/src/game/echo.ts')
  const p=rollover(fresh())
  for(const level of [...worldCampaign.slice(0,8),makeEchoLevel(echoChapter()*8)]){
   settle(p,{level,won:true,run:level.key,hp:5,escaped:0,wave:level.waves.length,kills:40,placed:2,seen:[],time:80})
  }
  save(p)
 })
 await page.reload()
 await enter()
 assert.equal(await stages.count(),8)
 assert.match(await stages.first().getAttribute('aria-label'),/^2-1 /)
 await stages.first().click()
 assert.match(await loot.innerText(),/10%.*2 颗晶石/)
 await deep.click()
 assert.equal(await deep.getAttribute('aria-checked'),'true')
 assert.match(await loot.textContent(),/晶石\+6/)
 assert.doesNotMatch(await loot.textContent(),/首通额外/)
 for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[667,375],[844,390],[1280,720]]){
  await page.setViewportSize({width,height})
  const clipped=await page.locator('.echoPage').evaluate(async root=>{
   await document.fonts.ready
   await Promise.all(root.getAnimations().map(a=>a.finished))
   return Array.from(root.querySelectorAll('button')).filter(el=>{
    const {x,y,width:w,height:h}=el.getBoundingClientRect()
    return !w||!h||x<0||y<0||x+w>innerWidth+1||y+h>innerHeight+1||
     !el.contains(document.elementFromPoint(x+w/2,y+h/2))||el.scrollWidth>el.clientWidth+1
   }).map(el=>el.className)
  })
  assert.deepEqual(clipped,[],width+'×'+height+' inaccessible controls')
 }
 for(let i=0;i<8;i++){
  await stages.nth(i).click()
  assert.match(await page.locator('.missionStats').innerText(),/20 波/)
 }
 await page.locator('.campaignProgress').click()
 assert.equal(await page.locator('.echoAlbum>div').count(),12)
 assert.match(await page.getByRole('dialog').innerText(),/年轮守卫/)
 await page.keyboard.press('Escape')
 await button('节日活动 · 8').click()
 await page.locator('.eventCard').last().click()
 assert.match(await page.locator('.eventPoster').innerText(),/秋实丰收夜/)
 await button('年轮回廊').click()
 await deep.click()
 await stages.last().click()
 await launch.click()
 assert.match(await page.locator('.stageTag').getAttribute('aria-label'),/深层年轮 2-8/)
 assert.match(await page.locator('.waveText').innerText(),/1\s*\/\s*20 波/)
 await page.locator('.arena .start').click()
 assert.deepEqual(errors,[])
 console.log('Echo archive passed: locked and unlocked states, seven viewports, both reward previews, eight deep stages and live battle')
}finally{
 await browser?.close()
 await server.close()
}
