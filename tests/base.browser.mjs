// Run directly, or with --production after npm run build.
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
import {createServer,preview} from 'vite'

const production=process.argv.includes('--production')
const host={host:'127.0.0.1',port:5231,open:false}
const server=production?await preview({preview:host}):await createServer({server:{...host,hmr:false,watch:null}})
const motifs={
 hall:'sb-dew',training:'sb-impact',lab:'sb-turn',workshop:'sb-embers',
 warehouse:'sb-chaff',museum:'sb-page',expedition:'sb-wind',garden:'sb-petals',
}

let browser
async function exercise(viewport,touch,off=false){
 const page=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 const click=el=>touch?el.tap():el.click()
 const button=name=>page.getByRole('button',{name,exact:true})
 const panel=page.locator('.star-base')
 const sites=panel.locator('.sb-site'),hero=panel.locator('.sb-hero .sb-art')
 const action=panel.locator('.sb-action')
 const events=()=>page.evaluate(()=>window.upgrades)
 async function still(){
  assert.deepEqual(await panel.evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.animationName)),[])
  assert.equal(await panel.locator('.sb-activity:visible,.sb-upgrade:visible').count(),0)
 }
 try{
  await page.goto(server.resolvedUrls.local[0],{waitUntil:'networkidle'})
  if(off){
   await click(button('设置'))
   await click(page.locator('.switch').first())
   await click(button('关闭'))
  }
  await click(button('家园与补给'))
  await click(button('星芽基地'))
  await panel.waitFor()
  await panel.evaluate(el=>{
   window.upgrades=[]
   el.addEventListener('animationstart',e=>{
    if(e.animationName==='sb-wave'){
     const {building,level}=e.target.closest('svg').dataset
     window.upgrades.push([building,level,!!e.target.closest('.sb-hero')])
    }
   })
  })
  assert.equal(await sites.count(),8)
  if(!off){
   const art=await sites.locator('.sb-art').evaluateAll(nodes=>nodes.map(svg=>[
    svg.dataset.building,svg.querySelector('.sb-activity').getAnimations({subtree:true}).map(a=>a.animationName),
   ]))
   assert.deepEqual(art.map(([id])=>id),Object.keys(motifs))
   for(const [id,names] of art)assert(names.includes(motifs[id]),id+' '+names)
  }
  const workshop=sites.filter({hasText:'秘宝工坊'})
  if(touch)await click(workshop)
  else await workshop.press('Enter')
  await hero.waitFor()
  assert.equal(await hero.getAttribute('data-building'),'workshop')
  assert.deepEqual(await events(),[])
  await click(action)
  await panel.locator('.sb-hero .sb-art[data-level="1"]').waitFor()
  if(!off){
   await page.waitForFunction(()=>window.upgrades.some(e=>e[2]))
   await panel.locator('.sb-upgrade').first().waitFor({state:'detached'})
   const waves=await events()
   assert.deepEqual(waves.filter(e=>e[2]),[['workshop','1',true]])
   if(!touch)assert.deepEqual(waves.filter(e=>!e[2]),[['workshop','1',false]])
   const names=await hero.evaluate(svg=>svg.getAnimations({subtree:true}).map(a=>a.animationName))
   for(const key of ['sb-fire','sb-breathe','sb-embers'])assert(names.includes(key),key)
   // The locked upgrade only navigates to the hall. No new burst or debit.
   await click(action)
   assert.equal(await hero.getAttribute('data-building'),'hall')
   assert.deepEqual(await events(),waves)
   await page.emulateMedia({reducedMotion:'reduce'})
   await still()
   await click(action)
   await panel.locator('.sb-hero .sb-art[data-level="2"]').waitFor()
   await still()
   await page.emulateMedia({reducedMotion:'no-preference'})
   await page.waitForFunction(()=>document.querySelector('.sb-hero .sb-dew').getAnimations().length>0)
   assert.deepEqual(await events(),waves)
   assert.equal(await panel.locator('.sb-upgrade').count(),0)
   assert(await action.isDisabled())
  }else{
   await still()
   assert.deepEqual(await events(),[])
  }
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('verdant-bastion.v2')))
  assert.equal(saved.baseLevels.workshop,1)
  assert.equal(saved.baseLevels.hall,off?1:2)
  assert.equal(saved.coins,off?320:20)
  assert.deepEqual(errors,[])
  console.log('Base animations, construction and motion preferences passed',viewport,{off})
 }finally{await page.close()}
}

try{
 if(!production)await server.listen()
 browser=await chromium.launch()
 await exercise({width:1280,height:720},false)
 await exercise({width:390,height:844},true)
 await exercise({width:667,height:375},true,true)
}finally{
 await browser?.close()
 await server.close()
}
