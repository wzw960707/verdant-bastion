// Run after npm run build for a production check with --production.
// Development also inspects the real sprite atlas and the battle's draw calls.
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
import {createServer,preview} from 'vite'
import {boardGeometry} from './board.browser.mjs'

const production=process.argv.includes('--production')
const host={host:'127.0.0.1',port:5221,open:false}
const server=production?await preview({preview:host}):await createServer({server:{...host,hmr:false,watch:null}})
const errors=[]
let browser
function monitor(page){
 page.on('pageerror',error=>errors.push(error.message))
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text().slice(0,160))})
 page.setDefaultTimeout(12000)
}
async function checkLayout(panel,label){
 const problems=await panel.evaluate(async root=>{
  await document.fonts.ready
  await Promise.allSettled(root.getAnimations({subtree:true}).filter(a=>a.effect.getComputedTiming().endTime<Infinity).map(a=>a.finished))
  const issues=[]
  const rect=el=>el.getBoundingClientRect()
  const name=el=>el.className+' '+el.textContent.trim().slice(0,15)
  const bounds=rect(root)
  for(const el of [root,...root.querySelectorAll('*')]){
   if(el.clientWidth&&el.scrollWidth>el.clientWidth+1)issues.push([name(el),'width',el.scrollWidth,el.clientWidth])
  }
  const buttons=[...root.querySelectorAll('button')]
  for(const [i,button] of buttons.entries()){
   const r=rect(button)
   if(r.top<bounds.top-1||r.bottom>bounds.bottom+1||Math.min(r.height,r.width)<35.9)
    issues.push([name(button),'bounds',r.toJSON()])
   for(const other of buttons.slice(0,i)){
    const b=rect(other)
    if(Math.min(r.right,b.right)-Math.max(r.left,b.left)>1&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1)
     issues.push([name(button),'overlap',name(other)])
   }
   for(const [x,y] of [[.5,.5],[.1,.5],[.9,.5],[.5,.1],[.5,.9]]){
    const hit=document.elementFromPoint(r.x+x*r.width,r.y+y*r.height)
    if(!button.contains(hit))issues.push([name(button),'covered',hit&&name(hit)])
   }
  }
  const art=rect(root.querySelector('.skinDisplay .portrait'))
  if(art.width<90||Math.abs(art.width-art.height)>1||art.left<bounds.left||art.right>bounds.right||art.top<bounds.top||art.bottom>bounds.bottom)
   issues.push(['preview',art.toJSON()])
  return issues
 })
 assert.deepEqual(problems,[],label+' '+JSON.stringify(problems.slice(0,3)))
}
async function exercise(width,height){
 const touch=width<1000,label=width+'×'+height
 const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1})
 monitor(page)
 const click=locator=>locator[touch?'tap':'click']()
 const press=name=>click(page.getByRole('button',{name,exact:true}))
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('verdant-bastion.v2')))
 const image=locator=>locator.evaluate(canvas=>canvas.toDataURL())
 const panel=page.getByRole('dialog',{name:'芽弓手 · 专属皮肤'})
 const previewArt=panel.locator('.skinStage canvas')
 const cards=panel.locator('.skinChoices button'),apply=panel.locator('.skinApply')
 const open=async()=>{await press('守卫殿堂');await press('皮肤');await panel.waitFor()}
 try{
  await page.goto(server.resolvedUrls.local[0],{waitUntil:'networkidle'})
  await open()
  assert.equal(await cards.count(),4)
  const initial=await saved(),base=await image(previewArt)
  await click(cards.nth(1))
  await checkLayout(panel,label)
  const rare=await image(previewArt)
  assert(rare!==base)
  await click(cards.nth(2))
  assert(await apply.isDisabled())
  assert.match(await apply.innerText(),/3 级解锁/)
  await click(cards.last())
  const legend=await image(previewArt)
  assert(legend!==base&&legend!==rare)
  const forms=new Set([legend])
  for(let i=0;i<3;i++){
   await press('切换进化预览')
   forms.add(await image(previewArt))
  }
  assert.equal(forms.size,4)
  await checkLayout(panel,label+' evolution')
  assert.deepEqual(await saved(),initial,'preview changed the save')
  await press('关闭')
  await press('皮肤')
  assert(await apply.isDisabled())
  await click(cards.last())
  assert.match(await apply.innerText(),/25 晶石购买并穿戴/)
  await click(apply)
  assert(await apply.isDisabled())
  const p=await saved()
  assert.equal(p.gems,10)
  const id=p.guardSkins.equipped[0]
  assert(id&&p.guardSkins.unlocked.includes(id))
  await click(cards.nth(0))
  await click(apply)
  assert.equal((await saved()).guardSkins.equipped[0],null)
  await click(cards.last())
  assert.equal(await apply.innerText(),'穿戴')
  await click(apply)
  assert.equal((await saved()).gems,p.gems)
  await page.reload({waitUntil:'networkidle'})
  await open()
  assert.equal(await cards.last().getAttribute('aria-pressed'),'true')
  assert(legend===await image(previewArt))
  await page.keyboard.press('Escape')
  await panel.waitFor({state:'detached'})
  await click(page.locator('.rosterGrid .gcard').last())
  await press('皮肤')
  const event=page.locator('.wardrobe')
  await click(event.locator('.skinChoices button').last())
  await checkLayout(page.getByRole('dialog'),label+' festival')
  assert.equal(await event.locator('.skinApply').innerText(),'尚未招募')
  assert(await event.locator('.skinApply').isDisabled())
  assert.equal(await event.locator('.skinPose').count(),0)
  await press('关闭')
  await press('返回')
  await click(page.locator('.welcome button'))
  await click(page.locator(touch?'.chapter .mobileQuickAction':'.storyPage .details .gold'))
  await page.locator('.hand .portrait').first().waitFor()
  const world=page.locator('canvas.world')
  async function drawn(form){
   if(production)return
   const found=await world.evaluate(async(canvas,{id,form})=>{
    const {sprite}=await import('/src/art/sprites.ts')
    const frames=new Set(Array.from({length:12},(_,i)=>sprite(0,false,i,false,form,0,id)))
    const ctx=canvas.getContext('2d'),draw=ctx.drawImage
    let matches=0
    ctx.drawImage=function(source,...args){if(frames.has(source))matches++;return draw.call(this,source,...args)}
    try{await new Promise(requestAnimationFrame)}finally{delete ctx.drawImage}
    return matches
   },{id,form})
   assert(found>0,label+' live battle missing equipped sprite '+form)
  }
  await drawn()
  const {cells}=await boardGeometry(page)
  await press('进化')
  const [x,y]=cells[1]
  if(touch)await page.touchscreen.tap(x,y)
  else await page.mouse.click(x,y)
  const branch=page.locator('.branch').first()
  await click(branch)
  await click(page.locator('.confirmEvolution'))
  await page.locator('.evolution').waitFor({state:'detached'})
  await drawn('wind')
  assert.equal((await saved()).guardSkins.equipped[0],id)
  console.log(label,'preview, level lock, purchase, switching, reload, event lock and battle evolution passed')
 }finally{await page.close()}
}

async function checkAtlas(){
 const page=await browser.newPage()
 monitor(page)
 try{
  await page.goto(server.resolvedUrls.local[0],{waitUntil:'networkidle'})
  const result=await page.evaluate(async()=>{
   const {sprite}=await import('/src/art/sprites.ts')
   const {guardSkins}=await import('/src/game/skins.ts')
   const {pathsFor}=await import('/src/game/evolution.ts')
   const sample=document.createElement('canvas')
   sample.width=sample.height=64
   const c=sample.getContext('2d',{willReadFrequently:true})
   const issues=[]
   let frames=0,branches=0,minChange=Infinity
   function pixels(pic){
    c.clearRect(0,0,64,64)
    c.drawImage(pic,0,0,64,64)
    return c.getImageData(0,0,64,64).data
   }
   for(const s of guardSkins){
    const id=s.guard
    if(sprite(id,true)!==sprite(id,true,0,false,undefined,0,s.id))issues.push([s.id,'enemy'])
    if(sprite((id+1)%20)!==sprite((id+1)%20,false,0,false,undefined,0,s.id))issues.push([s.id,'foreign'])
    for(const form of [undefined,...pathsFor(id)]){
     if(form)branches++
     for(const frame of form?[0,4,7,9]:[0,4,6,11]){
      const get=flash=>sprite(id,false,frame,flash,form,0,s.id)
      const pic=get(false)
      if(pic!==get(false))issues.push([s.id,'cache'])
      const raw=pixels(sprite(id,false,frame,false,form)),themed=pixels(pic),flash=pixels(get(true))
      let change=0,hit=0
      for(let i=0;i<themed.length;i+=4){
       if(Math.abs(raw[i]-themed[i])+Math.abs(raw[i+1]-themed[i+1])+Math.abs(raw[i+2]-themed[i+2])>55)change++
       if(Math.abs(flash[i]-themed[i])+Math.abs(flash[i+1]-themed[i+1])+Math.abs(flash[i+2]-themed[i+2])>55)hit++
      }
      minChange=Math.min(minChange,change)
      if(change<250||hit<150)issues.push([s.id,form,frame,change,hit])
      for(let j=0;j<64;j++)for(const edge of [j,63*64+j,j*64,j*64+63]){
       if(themed[edge*4+3]>80)issues.push([s.id,form,frame,'clipping',edge])
      }
      frames+=2
     }
    }
   }
   return {skins:guardSkins.length,branches,frames,minChange,issues:issues.slice(0,10)}
  })
  console.log('Skin atlas',result)
  assert.deepEqual(result.issues,[])
  assert(result.skins>=60&&result.branches>=108)
 }finally{await page.close()}
}

try{
 if(!production)await server.listen()
 browser=await chromium.launch()
 for(const [w,h] of [[1280,720],[390,700],[667,375],[844,390],[390,844],[932,430],[1600,940],[568,320],[320,568]]){
  try{await exercise(w,h)}catch(e){console.error(w,h,e.message.slice(0,500));errors.push([w,h,e.message.slice(0,250)])}
 }
 if(!production)await checkAtlas()
 assert.deepEqual(errors,[])
}finally{
 await browser?.close()
 await server.close()
}
