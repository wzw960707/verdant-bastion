import {boardGeometry} from './board.browser.mjs'
// Standalone board regression. Run with node tests/festival.browser.mjs.
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright'
import {createServer} from 'vite'

const root=fileURLToPath(new URL('../',import.meta.url))
const errors=[]
const server=await createServer({root,server:{host:'127.0.0.1',port:5193,open:false,hmr:false}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({headless:true})
 const url=server.resolvedUrls.local[0]
 const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 monitor(page)
 await page.goto(url,{waitUntil:'networkidle'})
 await checkFestivalFrames(page)
 // Only change one piece of simulation state at a time. Draw each frame with
 // identical elapsed time, no ambient FX and no pointer. This isolates the
 // tactical layer from weather, sprite poses and cursor previews.
 const results=await page.evaluate(async()=>{
  const {Renderer}=await import('/src/art/render.ts')
  const {sprite}=await import('/src/art/sprites.ts')
  const bossShapes=new Set()
  const {worldX,worldY}=await import('/src/art/scene.ts')
  const {Battle}=await import('/src/game/battle.ts')
  const {makeLevel}=await import('/src/game/levels.ts')
  const {eventDefinitions}=await import('/src/game/content.ts')
  const {fresh}=await import('/src/game/profile.ts')
  const results=[]
  for(const [i,event] of eventDefinitions.entries()){
   const boss=sprite(event.boss,true,0)
   const ctx=boss.getContext('2d')
   const data=ctx.getImageData(0,0,boss.width,boss.height).data
   // Compare silhouettes instead of color palettes.
   let mask=''
   for(let y=0;y<boss.height;y+=6)for(let x=0;x<boss.width;x+=6)
    mask+=data[4*(y*boss.width+x)+3]>200?'1':'0'
   bossShapes.add(mask)
   sprite(event.boss,true,4,true)
   const b=new Battle(makeLevel('event',i),fresh())
   b.enemies=[]
   // The Halloween map has a rock at (1,2). Column zero is clear on all maps.
   if(b.deploy(0,0,2))throw Error(event.id+' fixture deployment failed')
   b.spawn(event.enemyIds[1],2,6.5)
   b.start()
   const r=new Renderer(document.createElement('canvas'),b)
   const f=b.festival
   const read=(col,row,dy=0)=>r.c.getImageData(worldX(col+.5)-17,worldY(row)+dy-8,34,16).data
   function change(a,z){
    let n=0
    for(let j=0;j<a.length;j+=4)if(Math.abs(a[j]-z[j])+Math.abs(a[j+1]-z[j+1])+Math.abs(a[j+2]-z[j+2])>16)n++
    return n
   }
   function act(col,row){
    const error=b.eventAction(col,row)
    if(error)throw Error(event.id+': '+error)
    r.draw(0,null,null,false)
   }
   r.draw(0,null,null,false)
   const ref=read(5,1)
   let probe=read(4,2),pixels
   if(f.kind==='lantern'){
    const left=read(0,2),right=read(2,2),outside=read(3,2)
    act(0,2)
    pixels=Math.min(change(left,read(0,2)),change(right,read(2,2)))
    if(change(outside,read(3,2)))throw Error('warm light exceeded its three columns')
   }else if(f.kind==='starpath'){
    const midpoint=read(3,3)
    act(2,4);act(4,2)
    pixels=Math.min(change(probe,read(4,2)),change(midpoint,read(3,3)))
    const last=read(7,0)
    act(7,0)
    if(!change(last,read(7,0)))throw Error('completed path disappeared before drawing')
   }else if(f.kind==='harvest'){
    b.deploy(0,4,2)
    r.draw(0,null,null,false)
    const stages=[]
    const meter=()=>r.c.getImageData(worldX(4.5)-44,worldY(2)+23,88,26).data
    for(let k=0;k<=3;k++){
     if(k)f.onWaveClear(b)
     r.draw(0,null,null,false)
     const bar=meter()
     for(let segment=0;segment<3;segment++){
      const offset=(13*88+19+segment*25)*4
      const lit=bar[offset]>220&&bar[offset+1]>180
      if(lit!==(segment<k))throw Error('wrong harvest meter fill for stage '+k)
     }
     stages.push(bar)
    }
    act(4,2)
    stages.push(meter())
    pixels=Math.min(...stages.slice(1).map((s,j)=>change(stages[j],s)))
   }else{
    const far=read(8,2)
    act(f.kind==='ice'||f.kind==='disguise'?0:4,2)
    pixels=Math.min(change(probe,read(4,2)),change(far,read(8,2)))
   }
   results.push([event.mechanic,pixels,change(ref,read(5,1))])
   // Event guard shots must resolve element colors through the guard data.
   b.shots.push({id:event.guard,x:3,y:2,from:b.units[0],to:b.enemies[0],speed:1,atk:10})
   r.draw(0,null,null,true)
   r.canvas.width=0;r.bg.width=0
  }
  if(bossShapes.size!==8)throw Error('boss silhouettes are not distinct')
  // Exhaust the schedule without advancing the renderer. Only the two
  // adjacent guards of different elements should gain the pursuit marker.
  const battle=new Battle(makeLevel('story',16),fresh())
  for(const [id,col,row] of [[0,0,0],[1,1,1],[0,0,4]]){
   if(battle.deploy(id,col,row))throw Error('pursuit setup failed')
  }
  battle.start()
  const renderer=new Renderer(document.createElement('canvas'),battle)
  function markers(){
   renderer.draw(0,null,null,false)
   return battle.units.map(u=>renderer.c.getImageData(worldX(u.x)-55,worldY(u.y)+19,35,26).data)
  }
  const before=markers()
  battle.cursor=battle.level.waves[0].length
  const changes=markers().map((data,i)=>data.filter((v,j)=>v!==before[i][j]).length)
  if(changes[0]<300||changes[1]<300||changes[2]!==0)throw Error('wrong pursuit markers '+changes)
  renderer.canvas.width=0;renderer.bg.width=0
  return results
 })
 assert.equal(results.length,8)
 for(const [name,pixels,outside] of results){
  assert(pixels>30,name+' expected a visible tactical marker, changed pixels '+pixels)
  assert.equal(outside,0,name+' changed an unrelated row')
 }
 console.log('Canvas changes [mechanic, target pixels, unrelated pixels]',results)
 await checkFestivalEndless(page)
 await page.close()

 for(const [width,height,index] of [[1280,720,6],[1600,940,0],[667,375,7],[667,375,5],[844,390,6],[932,430,1],[390,700,6],[390,844,7]]){
  const touch=width<1000
  const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1})
  monitor(p)
  await p.goto(url,{waitUntil:'networkidle'})
  const press=async(selector,n=0)=>p.locator(selector).nth(n)[touch?'tap':'click']()
  await press('[aria-label="活动与挑战"]')
  await press('.featured')
  await press('.eventCard',index)
  const rules=await p.locator('.eventRules').innerText()
  assert.match(rules,/冷却 \d+ 秒/)
  const advice=await p.locator('.festivalAdvice').innerText()
  assert.match(advice,/标准战场.*节日无尽.*必须依靠节日专属守卫与节日机制/)
  assert.match(advice,/主场攻击 \+20%.*非节日守卫攻击 -75%、产露 -75%/)
  assert.match(advice,/首次挑战.*契合元素的守卫/)
  await press('.eventCenter .levelStart')
  await p.locator('.festivalSkill').waitFor()
  assert.match(await p.locator('.waveText').innerText(),/1\s*\/\s*20 波/)
  assert(rules.includes(await p.locator('.festivalSkill').getAttribute('aria-label')))
  await checkFestivalTip(p,index)
  assert.equal(await p.locator('.battleOrientation').count(),0)
  const {cells,top,bottom}=await boardGeometry(p)
  const geometry=await p.evaluate(async({cells,top,bottom})=>{
   await document.fonts.ready
   const box=s=>document.querySelector(s).getBoundingClientRect()
   const stage=box('.stageTag'),wave=box('.wave'),tip=box('.fieldTip'),dock=box('.dock')
   const skill=box('.festivalSkill')
   return {cells,blocked:cells.filter(([x,y])=>!document.elementFromPoint(x,y)?.matches('.world')).length,
    titleOverlap:stage.right-wave.left,
    hintClear:tip.bottom<=top+1||tip.top>=bottom-1&&tip.bottom<=dock.top+1,
    skillSize:Math.min(skill.width,skill.height),dockClear:dock.top>=bottom}
  },{cells,top,bottom})
  assert.equal(geometry.blocked,0,width+' blocked cells')
  assert(geometry.titleOverlap<=0,width+' title overlap '+geometry.titleOverlap)
  assert(geometry.hintClear&&geometry.dockClear,width+' hint or dock covers board')
  assert(geometry.skillSize>=36,width+' small action target')
  await press('.start')
  const checkHint=async(text)=>{
   const hint=p.locator('.fieldTip').filter({hasText:text})
   await hint.waitFor()
   const clear=await hint.evaluate((el,{top,bottom})=>{
    const box=el.getBoundingClientRect()
    const dock=document.querySelector('.dock').getBoundingClientRect()
    const above=box.bottom<=top+1
    const below=box.top>=bottom-1&&box.bottom<=dock.top+1
    return (above||below)&&box.left>=0&&box.right<=innerWidth&&el.scrollWidth<=el.clientWidth+1
   },{top,bottom})
   assert(clear,width+' challenge hint clipped or covering board')
  }
  if(index!==7)await checkHint('技艺 0/2 波')
  const point=async(col,row)=>{
   const [x,y]=geometry.cells[row*9+col]
   await (touch?p.touchscreen.tap(x,y):p.mouse.click(x,y))
  }
  if(index===6&&!touch){
   const keys=async(...list)=>{for(const key of list)await p.keyboard.press(key)}
   await keys('e','ArrowLeft','ArrowLeft','ArrowUp','ArrowUp','Enter')
   await checkHint('第 1 行 第 3 列')
   await keys('Enter')
   assert.equal(await p.locator('.toast').innerText(),'请选择尚未点亮的战线')
   await keys('ArrowRight','ArrowRight','ArrowDown','ArrowDown','Enter')
   await checkHint('第 3 行 第 5 列')
   assert.equal(await p.locator('.festivalSkill').getAttribute('aria-pressed'),'true')
   await keys('ArrowRight','ArrowRight','ArrowDown','ArrowDown','Enter')
   assert.equal(await p.locator('.aimCursor').count(),0)
  }else{
   await press('.festivalSkill')
   if(index===6){
    await point(2,0);await point(4,2)
    assert.equal(await p.locator('.festivalSkill').getAttribute('aria-pressed'),'true')
    await point(6,4)
   }else if(index===7)await point(4,2)
   else if(index===1||index===5)await point(8,1)
   else await point(0,2)
  }
  await p.locator('.festivalSkill i').waitFor()
  if(index===1||index===5)await checkHint('技艺 1/2 波 · 本波已计入')
  if(index===6)await checkHint('技艺 0/2 波')
  assert.equal(await p.locator('.festivalSkill').getAttribute('aria-pressed'),'false')
  if(width===844){
   await press('.energy')
   await press('.listItem button')
   await p.locator('.pop').waitFor({state:'hidden'})
   await p.setViewportSize({width:390,height:844})
   await p.locator('.portraitBattle:not([inert])').waitFor()
   await press('.topright [aria-label="暂停"]')
   await p.getByRole('dialog',{name:'战斗暂停'}).waitFor()
   const cooldown=await p.locator('.festivalSkill i').textContent()
   await p.waitForTimeout(1200)
   assert.equal(await p.locator('.festivalSkill i').textContent(),cooldown)
   await p.setViewportSize({width,height})
   await p.locator('.arena:not(.portraitBattle)[inert]').waitFor()
   await p.getByRole('button',{name:'继续游戏'}).tap()
  }
  console.log(width+'×'+height+' passed, '+geometry.skillSize.toFixed(1)+'px min action dimension')
  await p.close()
 }
 await checkStorage(browser,url)
 assert.deepEqual(errors,[])
}finally{
 await browser?.close()
 await server.close()
}

function monitor(page){
 page.setDefaultTimeout(10000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
}

async function checkFestivalTip(page,index){
 const tip=await page.locator('.fieldTip').innerText()
 const skill=await page.locator('.festivalSkill').getAttribute('aria-label')
 assert.match(tip,/推荐节日专属守卫.*主场攻击 \+20%.*务必配合节日机制.*非节日守卫攻击 -75%、产露 -75%/)
 assert(tip.includes('「'+skill+'」'),tip)
 assert(await page.locator('.fieldTip').evaluate(el=>el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1),
  'Festival advice clipped at '+page.viewportSize().width+'px')
 const archer=page.getByRole('button',{name:'部署芽弓手'})
 const match=index===1||index===7
 assert.equal(await archer.locator('.elementTag').textContent(),match?'森 25%':'森 12.5%')
 assert.match(await archer.getAttribute('aria-description'),match?/合计攻击 25%/:/合计攻击仅 12\.5%/)
 const bell=page.getByRole('button',{name:'部署日铃灵'})
 assert.match(await bell.getAttribute('aria-description'),/产露 -75%.*每次产露 6、邻格基础治疗 16/)
}

async function checkFestivalEndless(page){
 const events=await page.evaluate(async()=>(await import('/src/game/content.ts')).eventDefinitions.map(e=>e.name))
 const sizes=[[320,568],[360,640],[390,844],[568,320],[667,375],[844,390],[1280,720],[1600,940]]
 const button=name=>page.getByRole('button',{name,exact:true})
 const open=async i=>{
  await button('活动与挑战').click()
  await button('节日活动中心').click()
  await page.locator('.eventCard').nth(i).click()
 }
 for(const [i,name] of events.entries()){
  const [width,height]=sizes[i]
  await page.setViewportSize({width,height})
  await open(i)
  assert.match(await page.locator('.eventProgress').innerText(),/标准 20 波.*无尽最高分 0/)
  const rules=await page.locator('.eventRules').innerText()
  const start=button('节日无尽')
  const box=await start.boundingBox()
  assert(box&&box.height>=40&&box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height+1,
   name+' endless entry outside initial viewport '+JSON.stringify(box))
  await start.click()
  assert.match(await page.locator('.waveText').innerText(),/1\s*\/\s*∞ 波/)
  assert((await page.locator('.stageTag').getAttribute('aria-label')).includes('节日无尽 '+name))
  assert(rules.includes(await page.locator('.festivalSkill').getAttribute('aria-label')))
  await checkFestivalTip(page,i)
  await page.locator('.stageTag').click()
  const detail=await page.locator('.lvlInfo').innerText()
  assert.match(detail,/每 5 波.*护甲/)
  assert.match(detail,/推荐节日专属守卫.*节日机制.*非节日守卫攻击 -75%、产露 -75%/)
  assert.doesNotMatch(detail,/技艺挑战/)
  await button('关闭').click()
  await button('开始战斗').click()
  await button('暂停').click()
  await button('撤离结算').click()
  const report=page.getByRole('dialog',{name:'节日无尽战报'})
  await report.waitFor()
  assert((await report.innerText()).includes(name))
  await report.getByRole('button',{name:'返回家园'}).click()
 }
 await page.reload({waitUntil:'networkidle'})
 await open(events.length-1)
 assert.match(await page.locator('.eventProgress').innerText(),/星章 0 \/ 3.*无尽最高分 [1-9]\d*/)
 console.log('All festival endless entries, skill buttons, withdrawals and saved scores passed')
}

// Rasterize through the same atlas as the lobby and the battle. Compare at
// one scale, since the portrait is supersampled more than the motion frames.
async function checkFestivalFrames(page){
 const stats=await page.evaluate(async()=>{
  const {eventDefinitions}=await import('/src/game/content.ts')
  const {sprite}=await import('/src/art/sprites.ts')
  const sample=document.createElement('canvas')
  sample.width=sample.height=160
  const ctx=sample.getContext('2d',{willReadFrequently:true})
  const masks=new Set()
  let actors=0,phases=0,frames=0
  function changed(a,b,alphaOnly=false){
   let count=0
   for(let i=0;i<a.length;i+=4){
    const diff=alphaOnly?Math.abs(a[i+3]-b[i+3]):
     Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])
    if(diff>60)count++
   }
   return count
  }
  for(const e of eventDefinitions)for(const id of [e.guard,...e.enemyIds,e.boss]){
   const enemy=id!==e.guard
   actors++
   let previous
   for(let stage=0;stage<=(id===e.boss?2:0);stage++){
    if(id===e.boss)phases++
    const draw=(frame,hit)=>{
     const source=sprite(id,enemy,frame,hit,undefined,stage)
     ctx.clearRect(0,0,160,160)
     ctx.drawImage(source,0,0,160,160)
     const pixels=ctx.getImageData(0,0,160,160).data
     frames++
     for(let i=0;i<160;i++)for(const point of [i,159*160+i,i*160,i*160+159]){
      if(pixels[point*4+3]>160)throw Error(`clipped ${id}, phase ${stage}, frame ${frame}, hit ${hit}`)
     }
     return pixels
    }
    const idle=draw(0,false)
    if(!stage){
     let mask=''
     for(let i=3;i<idle.length;i+=16)mask+=idle[i]>200?'1':'0'
     masks.add(mask)
    }
    if(previous&&changed(previous,idle)<100)throw Error(`unchanged phase ${stage} on ${id}`)
    previous=idle
    let last=idle
    for(const frame of [0,1,2,3,11,4,5,...(enemy?[]:[6])]){
     const pose=frame?draw(frame,false):idle
     if(frame&&changed(last,pose)<40)throw Error(`unchanged frame ${frame} on ${id}`)
     const hit=draw(frame,true)
     // Require a changed silhouette as well as the flash tint.
     if(changed(pose,hit)<300||changed(pose,hit,true)<50)throw Error(`missing hit reaction on ${id} frame ${frame}`)
     last=pose
    }
   }
  }
  return {actors,shapes:masks.size,phases,frames}
 })
 assert.equal(stats.actors,40)
 assert.equal(stats.shapes,stats.actors)
 assert.equal(stats.phases,24)
 console.log('Festival silhouettes, poses, hit reactions, phases and edges passed',stats)
}

async function checkStorage(browser,url){
 const context=await browser.newContext()
 try{
  const first=await context.newPage(),stale=await context.newPage()
  for(const p of [first,stale]){
   monitor(p)
   await p.goto(url,{waitUntil:'networkidle'})
   await p.getByRole('button',{name:'设置',exact:true}).click()
  }
  const stored=p=>p.evaluate(()=>localStorage.getItem('verdant-bastion.v2'))
  await first.getByRole('switch').first().click()
  const saved=await stored(first)
  assert(saved)
  await stale.getByRole('switch').last().click()
  await stale.getByRole('alert').filter({hasText:'其他页面'}).waitFor()
  assert.equal(await stored(stale),saved)
  // Simulate storage exhaustion during an otherwise valid import.
  await first.evaluate(()=>{
   const original=Storage.prototype.setItem
   Storage.prototype.setItem=function(k,v){
    if(k==='verdant-bastion.v2')throw new DOMException('full','QuotaExceededError')
    return original.call(this,k,v)
   }
  })
  const changed=JSON.parse(saved)
  changed.coins+=123
  await first.locator('input[type=file]').setInputFiles({
   name:'save.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(changed))
  })
  await first.getByRole('button',{name:'确认恢复'}).click()
  await first.getByRole('status').filter({hasText:'恢复失败'}).waitFor()
  assert.equal(await stored(first),saved)
  await first.getByRole('button',{name:'取消'}).click()
  await first.keyboard.press('Shift+Tab')
  assert(await first.evaluate(()=>!!document.activeElement.closest('[role=dialog]')))
  await first.getByRole('button',{name:'关闭'}).click()
  assert.equal(await first.locator('.currencies span').first().textContent(),String(JSON.parse(saved).coins))
  console.log('Stale writer, failed import and modal keyboard navigation passed')
 }finally{await context.close()}
}
