import {chooseBoon} from './draft.browser.mjs'
// Included in npm run test:browser. Draw with the production painter and the
// particle switch off so incidental flashes cannot satisfy visibility checks.
import {strict as assert} from 'node:assert'

export async function exerciseEnvironment(page){
 const data=await page.evaluate(async()=>{
  const {Renderer}=await import('/src/art/render.ts')
  const {Battle}=await import('/src/game/battle.ts')
  const {campaign}=await import('/src/game/levels.ts')
  const {fresh}=await import('/src/game/profile.ts')
  const {reactionIds}=await import('/src/game/reactions.ts')
  const {worldX,worldY}=await import('/src/art/scene.ts')
  const b=new Battle(campaign[0],fresh())
  b.start()
  const unit=b.units[0],enemy=b.enemies[0]
  b.enemies=[];b.units=[]
  unit.x=enemy.x=4.5;unit.y=enemy.y=2
  const r=new Renderer(document.createElement('canvas'),b)
  function frame(x,y,w,h,rich=false){
   r.draw(0,null,null,rich)
   return r.c.getImageData(Math.floor(x-w/2),Math.floor(y-h/2),w,h).data
  }
  function changed(a,z){
   let pixels=0
   for(let i=0;i<a.length;i+=4){
    if(Math.abs(a[i]-z[i])+Math.abs(a[i+1]-z[i+1])+Math.abs(a[i+2]-z[i+2])>30)pixels++
   }
   return pixels
  }
  const panel=()=>frame(worldX(4.5),worldY(2),620,560)
  const still=panel(),pixels=[],signatures=[]
  for(const id of reactionIds){
   b.fields.trigger(b,id,unit,enemy)
   const view=panel()
   pixels.push(changed(still,view))
   // Sample the silhouette, ignoring hue. Every motif should differ.
   let mask=''
   for(let i=0;i<view.length;i+=4*43){
    mask+=Math.abs(view[i]-still[i])+Math.abs(view[i+1]-still[i+1])+Math.abs(view[i+2]-still[i+2])>110?'1':'0'
   }
   signatures.push(mask)
   b.fields.active.length=0
  }
  if(changed(panel(),still))throw Error('Expired fields left a trace')
  const layers=[]
  for(const s of b.terrain.stones){
   const region=()=>frame(worldX(s.col+.5),worldY(s.row),112,100)
   const placed=region(),i=b.terrain.stones.indexOf(s)
   b.terrain.stones.splice(i,1)
   layers.push(changed(placed,region()))
   b.terrain.stones.splice(i,0,s)
  }
  const change=b.terrain.change,changes=[]
  for(const kind of ['bog','spring','vent','frost','storm','gate']){
   change.kind=kind
   const plot=()=>frame(worldX(change.col+.5),worldY(change.row),120,108)
   b.waveTime=0
   const before=plot()
   b.waveTime=6
   changes.push(changed(before,plot()))
  }
  const entrance=()=>frame(worldX(6.5),worldY(3)+23,92,46)
  const closed=entrance()
  b.terrain.tunnels.set(3,7)
  layers.push(changed(closed,entrance()))
  b.terrain.tunnels.clear()
  b.units=[unit]
  const badge=()=>frame(worldX(unit.x)-42,worldY(unit.y)-28,36,36)
  const plain=badge()
  b.terrain.charge={uid:unit.uid,factor:.8,until:4}
  const slow=badge()
  b.terrain.charge.factor=1.35
  const fast=badge()
  layers.push(changed(plain,slow),changed(slow,fast))
  b.fields.trigger(b,'firestorm',unit,enemy)
  const first=frame(worldX(4.5),worldY(2),380,330,true)
  b.fields.tick(b,.35)
  const motion=changed(first,frame(worldX(4.5),worldY(2),380,330,true))
  r.canvas.width=0;r.bg.width=0
  return {pixels,shapes:new Set(signatures).size,changes,layers,motion}
 })
 assert.equal(data.shapes,8,'field shapes collapsed to palette swaps')
 assert.equal(data.pixels.length,8)
 assert(Math.min(...data.pixels)>1000,'missing field with effects off')
 assert(Math.min(...data.layers)>50,'missing terrain, tunnel or weather marker')
 assert(Math.min(...data.changes)>500,'ground activation missing')
 assert(data.motion>1000,'storm sprite did not animate')
 console.log('Environment layers, distinct masks and animation',data)

 // No debug state for the UI path. Start with the default six, aim and
 // deploy the fox next to natural rock, wait for live combat to record the field.
 await page.locator('.welcome button').click()
 await page.locator('.storyPage .details .gold').click()
 for(const key of ['4','ArrowLeft','ArrowLeft','ArrowUp','ArrowUp'])await page.keyboard.press(key)
 assert.match(await page.locator('.fieldTip').innerText(),/岩石.*无法部署/)
 await page.keyboard.press('ArrowRight')
 assert.match(await page.locator('.fieldTip').innerText(),/邻近岩石 · 熔岩地带/)
 await page.keyboard.press('Enter')
 assert.equal(await page.locator('.energy strong').innerText(),'75')
 await page.keyboard.press('f')
 await page.keyboard.press('f')
 await page.keyboard.press('Space')
 await page.locator('.kills').waitFor()
 await chooseBoon(page,true)
 await page.waitForFunction(()=>document.querySelector('.waveText strong')?.textContent==='2',undefined,{timeout:18000})
 await page.waitForFunction(()=>Number(document.querySelector('.energy strong')?.textContent)>=220,undefined,{timeout:12000})
 await page.locator('.weather').click()
 const energy=await page.locator('.energy strong').innerText()
 await page.getByRole('button',{name:/元素反应 \d/}).click()
 const rows=page.locator('.recipeGrid>div')
 assert.equal(await rows.count(),8)
 for(const name of ['熔岩地带','烈焰风暴']){
  assert.match(await rows.filter({hasText:name}).innerText(),/已触发/)
 }
 await page.waitForFunction(before=>Number(document.querySelector('.energy strong').innerText)>before,Number(energy))
 assert.equal(await page.locator('.fieldGuide').count(),1)
 await page.keyboard.press('Escape')
 assert.equal(await page.locator('.weather:focus').count(),1)
 await page.reload({waitUntil:'networkidle'})
}

// Both maps have a mole on lane 3 in wave one. Only unlock campaign
// progress in storage, then let the mole dig and use real board clicks.
export async function exerciseTunnels(page){
 const key='verdant-bastion.v2'
 const prior=await page.evaluate(key=>localStorage.getItem(key),key)
 for(const [index,banned] of [[20,true],[16,false]]){
  await page.evaluate(async({key,index})=>{
   const {fresh}=await import('/src/game/profile.ts')
   const p=fresh()
   p.stars.fill(3,0,index)
   localStorage.setItem(key,JSON.stringify(p))
  },{key,index})
  await page.reload({waitUntil:'networkidle'})
  await page.locator('.welcome button').click()
  await page.locator('.storyPage .details .gold').click()
  await page.locator('.speed').click()
  await page.locator('.start').click()
  const rect=await page.locator('.world').boundingBox()
  const entrance=()=>page.mouse.click(rect.x+rect.width*(226+130*6.5)/1600,rect.y+rect.height*(151+114*2.5)/940)
  const toast=page.locator('.toast')
  for(let i=0;i<70;i++){
   await entrance()
   if((await toast.innerText()).includes('地下通道'))break
   await page.waitForTimeout(130)
  }
  const expected=banned?'本关禁用星雨，注意后排':'星雨命中任一洞口即可封闭'
  assert.equal(await toast.innerText(),'地下通道 · '+expected)
  await page.locator('.weather').click()
  assert.equal(await toast.count(),0)
  const guide=await page.locator('.fieldGuide').innerText()
  assert(guide.includes(expected)&&guide.includes('第 3 行已开通'),guide)
  await page.keyboard.press('Escape')
  const skill=page.getByRole('button',{name:'星雨',exact:true})
  await skill.click()
  if(banned){
   assert.equal(await toast.innerText(),'本关禁用星雨')
   assert.equal(await skill.getAttribute('aria-pressed'),'false')
  }else{
   await entrance()
   await skill.locator('i').waitFor()
   await page.locator('.weather').click()
   assert(!(await page.locator('.fieldGuide').innerText()).includes('第 3 行已开通'))
  }
 }
 await page.evaluate(({key,prior})=>prior===null?localStorage.removeItem(key):localStorage.setItem(key,prior),{key,prior})
 await page.reload({waitUntil:'networkidle'})
 console.log('Mole tunnel hints, weather guide and meteor restrictions passed')
}
