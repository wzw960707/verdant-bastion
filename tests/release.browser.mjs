// Run after npm run build. Use a fresh browser profile for the production distribution.
import {preview} from 'vite'
import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
const server=await preview({preview:{host:'127.0.0.1',port:5197,open:false}})
const browser=await chromium.launch()
try{
 const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,90))})
 p.setDefaultTimeout(13000)
 await p.goto(server.resolvedUrls.local[0],{waitUntil:'networkidle'})
 await p.locator('.welcome button').click()
 await p.locator('.storyPage .details .gold').click()
 await p.locator('.hand .gcard').first().click()
 const c=await p.locator('.world').boundingBox()
 await p.mouse.click(c.x+c.width*(226+130*2.5)/1600,c.y+c.height*(151+114*.5)/940)
 assert.equal(await p.locator('.energy strong').innerText(),'125')
 await p.locator('.speed').click()
 await p.locator('.speed').click()
 await p.locator('.start').click()
 const t0=Date.now()
 const info=await p.evaluate(()=>new Promise(resolve=>{
  const start=performance.now(),frames=[]
  let prior=start
  const check=t=>{
   if(t>prior)frames.push(t-prior)
   prior=t
   const pop=document.querySelector('[role=dialog]')
   if(pop||t-start>100000){
    frames.sort((a,b)=>a-b)
    resolve({status:pop?.getAttribute('aria-label'),samples:frames.length,median:frames[Math.floor(frames.length*.5)],p95:frames[Math.floor(frames.length*.95)]})
   }else requestAnimationFrame(check)
  }
  requestAnimationFrame(check)
 }))
 console.log('production browser battle',info,Math.round((Date.now()-t0)/1000),'wall seconds')
 assert.equal(info.status,'守护成功')
 const read=()=>p.evaluate(()=>{
 const q=JSON.parse(localStorage.getItem('verdant-bastion.v2'))
 return {wins:q.wins,stars:q.stars[0],kills:q.kills,runs:q.runs.length,coins:q.coins}
 })
 const prize=await read()
 assert.equal(prize.wins,1);assert.equal(prize.runs,1);assert.equal(prize.stars,3)
 await p.reload({waitUntil:'networkidle'})
 assert.deepEqual(await read(),prize)
 await p.locator('.welcome button').click()
 assert.equal(await p.locator('.stage.active span').first().textContent(),'1-2')
 assert.deepEqual(errors,[])
 console.log('settlement and reload passed',prize)
}finally{await browser.close();await server.close()}
