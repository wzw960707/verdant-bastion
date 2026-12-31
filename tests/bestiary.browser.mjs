// Run after npm run build with node tests/bestiary.browser.mjs (or ENGINE=webkit).
import {strict as assert} from 'node:assert'
import {chromium,webkit} from 'playwright'
import {preview} from 'vite'
import {openHubPage} from './hub.browser.mjs'

// Layout-shift scores omit recent user input. Check the actual rectangles on
// every frame, including frames while the button is pressed or becomes disabled.
function watchBook([top,right,bottom,left]){
 const page=document.querySelector('.page-book')
 const find=selector=>page.querySelector(selector)
 const anchors=['.bestiary','.bestiary>section','.mobGrid','.row.between',
  '[aria-label="上一页"]','[aria-label="下一页"]','.challenge','.challenge h2','.attributes']
 const rect=el=>el.getBoundingClientRect()
 const initial=anchors.map(selector=>rect(find(selector)))
 const failures=new Set()
 let frame,frames=0
 function measure(){
  frames++
  for(const [i,selector] of anchors.entries()){
   const el=find(selector)
   if(!el){failures.add('missing '+selector);continue}
   const r=rect(el)
   for(const key of ['x','y','width','height']){
    if(Math.abs(r[key]-initial[i][key])>.1)failures.add(selector+' '+key+' '+initial[i][key]+' → '+r[key])
   }
   if(r.left<left-1||r.right>innerWidth-right+1||r.top<top-1||r.bottom>innerHeight-bottom+1)
    failures.add(selector+' outside safe area')
  }
  for(const el of [page,...page.querySelectorAll('.panel,.mobGrid,.stage,.challenge p,.bookPager')]){
   if(el.scrollTop||el.scrollLeft||el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)
    failures.add(el.className+' scroll/overflow')
  }
  if(!find('.mobGrid .active canvas')||!find('.challenge .portrait'))failures.add('missing portrait')
  frame=requestAnimationFrame(measure)
 }
 measure()
 return ()=>{cancelAnimationFrame(frame);return {frames,failures:[...failures]}}
}

const engine=process.env.ENGINE==='webkit'?webkit:chromium
const server=await preview({preview:{host:'127.0.0.1',port:5198,open:false}})
const browser=await engine.launch()
try{
 const page=await browser.newPage({isMobile:true,hasTouch:true,locale:'zh-CN',viewport:{width:390,height:844}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(server.resolvedUrls.local[0])
 await openHubPage(page,'潮群图鉴','tap')
 const filters=page.locator('.bestiary .filters button')
 const next=page.getByRole('button',{name:'下一页',exact:true})
 const prev=page.getByRole('button',{name:'上一页',exact:true})
 const cards=page.locator('.mobGrid .stage')
 await cards.first().waitFor()
 await page.evaluate(async()=>{
  await document.fonts.ready
  await Promise.allSettled(document.getAnimations().filter(a=>a.effect.getComputedTiming().endTime<Infinity).map(a=>a.finished))
 })
 for(const [width,height,insets] of [
  [390,844,[0,0,0,0]],[844,390,[0,47,21,47]],
  [320,568,[20,0,12,0]],[568,320,[0,20,12,20]]
 ]){
  const label=engine.name()+' '+width+'×'+height
  await page.setViewportSize({width,height})
  await page.evaluate(edges=>{
   const style=document.querySelector('.game').style
   ;['top','right','bottom','left'].forEach((side,i)=>style.setProperty('--safe-'+side,edges[i]+'px'))
  },insets)
  await page.waitForFunction(()=>{
   const game=document.querySelector('.game')
   return game.clientWidth===innerWidth&&game.clientHeight===innerHeight
  })
  await filters.first().tap()
  const stop=await page.evaluateHandle(watchBook,insets)
  // The boss list crosses 9 → 10 and changes from ordinary to rush artwork.
  // The first element has a final page with fewer than four species.
  for(const index of [2,3]){
   await filters.nth(index).tap()
   assert(await prev.isDisabled(),label)
   const start=await cards.first().getAttribute('aria-label')
   const pages=Number((await page.locator('.bookPager').innerText()).split('/').at(-1))
   assert(pages>1&&pages<100,label)
   for(let n=1;n<pages;n++)await next.tap()
   assert(await next.isDisabled(),label)
   if(index===2)assert(pages>=10,label)
   else assert(await cards.count()<4,label)
   const title=await cards.first().getAttribute('aria-label')
   assert.notEqual(title,start,label)
   assert((await page.locator('.bestiary .challenge h2').innerText()).startsWith(title),label)
   await prev.tap()
   assert.equal(await cards.count(),12,label)
   await next.tap()
   assert.equal(await cards.first().getAttribute('aria-label'),title,label)
  }
  const report=await stop.evaluate(async finish=>{
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   return finish()
  })
  await stop.dispose()
  assert.deepEqual(report.failures,[],label+' '+report.failures.join(', '))
  console.log(label,report.frames,'stable frames')
 }
 assert.deepEqual(errors,[])
}finally{
 await browser.close()
 await server.close()
}
