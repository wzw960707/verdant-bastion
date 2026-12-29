import {strict as assert} from 'node:assert'
import {chooseBoon} from './draft.browser.mjs'

const bells=[
 ['蜜穗金铃',90,34,8,'琥珀蜜雨',4],
 ['莲心医铃',100,24,16,'满池春晖',3],
 ['鸣潮法铃',110,16,16,'五川共振',4],
]
const paths=[['风羽游侠',90],['棘矛猎卫',110],['月藤缚手',80]]

async function checkPanel(panel){
 const problems=await panel.evaluate(async el=>{
  await document.fonts.ready
  await Promise.allSettled(el.getAnimations({subtree:true}).map(a=>a.finished))
  const body=el.querySelector('.popBody'),errors=[]
  if(body.scrollHeight>body.clientHeight+1)errors.push('requires vertical scroll '+body.scrollHeight+'/'+body.clientHeight)
  for(const node of el.querySelectorAll('button,span,b,canvas,.branches,.draftFooter')){
   const r=node.getBoundingClientRect()
   if(node.scrollWidth>node.clientWidth+1||r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1)
    errors.push(node.className+' '+[r.left,r.top,r.width,r.height].map(Math.round))
   if(node.matches('button:enabled')&&(Math.min(r.width,r.height)<36||
     !node.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))))errors.push(node.className+' unreachable')
  }
  return errors
 })
 assert.deepEqual(problems,[])
}

// Pointer-events:none does not make an opaque message safe. Check the actual
// painted boxes, including the boundaries of the board and all 45 cell centres.
async function checkReadout(page){
 const problems=await page.evaluate(async()=>{
  await document.fonts.ready
  const nodes=[...document.querySelectorAll('.toast,.fieldTip')].filter(el=>el.checkVisibility())
  await Promise.allSettled(nodes.flatMap(el=>el.getAnimations().map(a=>a.finished)))
  const board=document.querySelector('.world').getBoundingClientRect()
  const dock=document.querySelector('.dock').getBoundingClientRect()
  const hud=document.querySelector('.battleTop').getBoundingClientRect()
  const x=col=>board.left+(226+130*col)*board.width/1600
  const y=row=>board.top+(151+114*row)*board.height/940
  const errors=[]
  for(const [i,node] of nodes.entries()){
   const r=node.getBoundingClientRect()
   if(r.width===0||r.height===0||r.top<hud.bottom-1||r.bottom>dock.top+1||
    r.left<0||r.right>innerWidth+1||node.scrollWidth>node.clientWidth+1||node.scrollHeight>node.clientHeight+1)
    errors.push(node.className+' clipped or over controls '+[r.x,r.y,r.width,r.height])
   if(r.bottom>y(0)+1&&r.top<y(5)-1)errors.push(node.className+' crosses board edge')
   for(let col=0;col<9;col++)for(let row=0;row<5;row++){
    if(x(col+.5)>=r.left&&x(col+.5)<=r.right&&y(row+.5)>=r.top&&y(row+.5)<=r.bottom)
     errors.push(node.className+' covers '+[col,row])
   }
   for(const other of nodes.slice(i+1)){
    const o=other.getBoundingClientRect()
    if(r.left<o.right&&r.right>o.left&&r.bottom>o.top&&r.top<o.bottom)errors.push('overlapping messages')
   }
  }
  if(!nodes.length)errors.push('missing field information')
  return errors
 })
 assert.deepEqual(problems,[],JSON.stringify(page.viewportSize()))
}

export async function exerciseEvolution(browser,url,touch=false,finish=false){
 const viewport=touch?{width:667,height:375}:{width:1280,height:720}
 const page=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?2:1})
 page.setDefaultTimeout(9000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const click=el=>touch?el.tap():el.click()
 const button=name=>page.getByRole('button',{name,exact:true})
 const energy=()=>page.locator('.energy strong').innerText()
 const panel=page.getByRole('dialog',{name:/^(芽弓手|日铃灵)进化$/})
 const cards=panel.locator('.branch'),confirm=panel.locator('.confirmEvolution')
 const tip=page.locator('.fieldTip')
 const keys=async(...list)=>{for(const key of list)await page.keyboard.press(key)}
 async function point(col,row){
  const r=await page.locator('.world').boundingBox()
  const x=r.x+(226+130*(col+.5))*r.width/1600,y=r.y+(151+114*(row+.5))*r.height/940
  if(touch)await page.touchscreen.tap(x,y)
  else await page.mouse.click(x,y)
 }
 async function open(col=2,row=0,guard='芽弓手'){
  if(touch){await click(button('进化'));await point(col,row)}
  else{
   await keys('u',...Array(4-col).fill('ArrowLeft'),...Array(2-row).fill('ArrowUp'),'Enter')
  }
  await panel.waitFor()
  assert.equal(await panel.getAttribute('aria-label'),guard+'进化')
  assert.equal(await cards.count(),3)
  if(await cards.first().isEnabled()){
   assert.equal(await panel.locator('.branch[aria-pressed=true]').count(),0,'opening tap selected a route')
  }
  assert.equal(await page.locator('.arena[inert]').count(),1)
 }
 try{
  await page.goto(url,{waitUntil:'networkidle'})
  if(touch){
   await click(button('设置'));await click(page.locator('.switch').first());await click(button('关闭'))
  }
  await click(page.locator('.welcome button'))
  await click(page.locator(touch?'.chapter .mobileQuickAction':'.storyPage .details .gold'))
  if(touch){await click(button('进化'));await point(2,2)}
  else{
   await keys('u','ArrowLeft','ArrowLeft','Enter')
   assert.match(await tip.innerText(),/第 3 行 第 3 列/)
  }
  assert.match(await page.locator('.toast').innerText(),/芽弓手或日铃灵/)
  await checkReadout(page)
  assert.equal(await panel.count(),0)
  await point(1,0)
  await click(cards.first())
  await click(confirm)
  await panel.waitFor({state:'detached'})
  const feedback=page.locator('.toast')
  assert.equal(await feedback.count(),0,'invalid target returned after evolution')
  await point(1,0)
  assert.match(await feedback.innerText(),/风羽游侠/)
  await checkReadout(page)
  await click(button('回收'));await point(1,0)
  assert.equal(await energy(),'200')
  assert.equal(await feedback.count(),0)
  await click(button('暂停'));await click(button('重新挑战'))
  for(const [i,[name,cost]] of paths.entries()){
   await click(button('部署芽弓手'));await point(2,0)
   assert.equal(await energy(),'125')
   await open()
   assert(await confirm.isDisabled())
   if(i===0){
    if(touch){await click(cards.nth(2));await click(button('关闭'))}
    else await keys('3','Escape')
    assert.equal(await energy(),'125')
    await open()
    assert(await confirm.isDisabled())
   }
   if(touch){
    await click(cards.nth(i))
    if(i===0){
     await page.setViewportSize({width:375,height:667})
     await page.locator('.battleOrientation').waitFor()
     assert.equal(await panel.count(),0)
     await page.setViewportSize({width:568,height:320})
     await panel.waitFor()
     await checkPanel(panel)
     await page.setViewportSize(viewport)
     await panel.waitFor()
    }
   }else{
    await keys('1',...Array(i).fill('ArrowRight'),'f','q')
    assert.equal(await page.locator('.speed').innerText(),'1×')
   }
   assert.equal(await cards.nth(i).getAttribute('aria-pressed'),'true')
   assert.match(await confirm.innerText(),new RegExp(cost+' 灵露'))
   await checkPanel(panel)
   if(touch)await click(confirm)
   else await keys('Enter')
   await panel.waitFor({state:'detached'})
   assert.equal(await energy(),String(125-cost))
   await point(2,0)
   assert((await feedback.innerText()).includes(name))
   assert.match(await feedback.innerText(),/岩石/)
   await checkReadout(page)
   await open()
   assert.equal(await panel.locator('.branch:disabled').count(),3)
   assert.equal(await confirm.count(),0)
   await checkPanel(panel)
   await click(button('返回战场'))
   await open(1)
   await click(cards.first())
   assert(await confirm.isDisabled())
   assert((await confirm.innerText()).includes('还差'))
   await click(button('关闭'))
   if(!touch){
    await keys('r','ArrowLeft','ArrowLeft','ArrowUp','ArrowUp')
    assert((await tip.innerText()).includes('返还 '+(75+cost)+' 灵露'))
    await keys('Enter')
   }else{await click(button('回收'));await point(2,0)}
   assert.equal(await energy(),'200')
  }
  for(const [i,[name,cost,dew,heal,ultimate,period]] of bells.entries()){
   await click(button('部署日铃灵'));await point(2,0)
   assert.equal(await energy(),'150')
   await open(2,0,'日铃灵')
   assert(await confirm.isDisabled())
   assert.match(await panel.innerText(),/原产露 24、周围治疗 16/)
   if(touch)await click(cards.nth(i))
   else await keys(String(i+1))
   assert.equal(await cards.nth(i).getAttribute('aria-pressed'),'true')
   const text=await cards.nth(i).innerText()
   for(const value of [name,'产露 '+dew+'、治疗 '+heal,ultimate,'每 '+period+' 次产露'])assert(text.includes(value),text)
   assert.match(await confirm.innerText(),new RegExp(cost+' 灵露'))
   await checkPanel(panel)
   if(touch){
    await page.setViewportSize({width:568,height:320})
    await checkPanel(panel)
    await click(confirm)
   }else await keys('Enter')
   await panel.waitFor({state:'detached'})
   assert.equal(await energy(),String(150-cost))
   await point(2,0)
   const detail=await feedback.innerText()
   for(const value of [name,'产露 '+dew+'、治疗 '+heal,ultimate+' 0/'+period,'岩石'])assert(detail.includes(value),detail)
   await checkReadout(page)
   if(touch)await page.setViewportSize(viewport)
   await open(2,0,'日铃灵')
   assert.equal(await panel.locator('.branch:disabled').count(),3)
   assert.equal(await confirm.count(),0)
   assert.match(await panel.innerText(),new RegExp('蓄力 0 / '+period))
   await checkPanel(panel)
   await click(button('返回战场'))
   await open(0,1,'日铃灵')
   await click(cards.nth(i))
   assert(await confirm.isDisabled())
   await click(button('关闭'))
   if(touch){await click(button('回收'));await point(2,0)}
   else{
    await keys('r','ArrowLeft','ArrowLeft','ArrowUp','ArrowUp')
    assert((await tip.innerText()).includes('返还 '+(50+cost)+' 灵露'))
    await checkReadout(page)
    await keys('Enter')
   }
   assert.equal(await energy(),'200')
  }
  // Two 75-dew guards leave exactly 50 dew. The quote must update as
  // natural income arrives, even before the next attempt to deploy.
  await click(button('部署芽弓手'));await point(2,0)
  await click(button('部署芽弓手'));await point(2,4)
  assert.equal(await energy(),'50')
  await click(page.locator('.start'))
  await click(button('部署焰尾狐'));await point(3,0)
  const shortage=await feedback.innerText()
  assert.match(shortage,/灵露不足，还需 [0-9]+/)
  await page.waitForFunction(text=>{
   const el=document.querySelector('.fieldReadout .toast')
   return el&&el.innerText!==text&&el.innerText.includes('灵露不足')
  },shortage)
  await checkReadout(page)
  await keys('Escape')
  assert.equal(await feedback.count(),0)
  await click(button('暂停'));await click(button('重新挑战'))
  await open(1)
  await click(cards.first())
  await click(confirm)
  // Leave a lane undefended so the first draft cannot interrupt the
  // live inspection across three viewport changes.
  await click(button('回收'));await point(1,2)
  await click(page.locator('.start'))
  for(const size of touch?[viewport,{width:844,height:390},{width:568,height:320}]:[viewport]){
   await page.setViewportSize(size)
   await point(1,0)
   assert.match(await feedback.innerText(),/风羽游侠.*长风齐射/)
   await checkReadout(page)
   if(touch)await click(button('回收'))
   else await keys('r','ArrowLeft','ArrowLeft','ArrowLeft','ArrowUp','ArrowUp')
   assert.equal(await feedback.count(),0)
   assert.match(await tip.innerText(),touch?/回收/:/第 1 行 第 2 列.*返还 54 灵露/)
   await checkReadout(page)
   if(touch)await click(button('回收'))
   else await keys('Escape')
  }
  await point(1,0)
  await click(button('回收'));await point(1,0)
  await page.waitForTimeout(350)
  assert.equal(await feedback.count(),0)
  assert(!(await page.locator('.arena').innerText()).includes('风羽游侠'))
  await page.setViewportSize(viewport)
  await click(button('暂停'));await click(button('重新挑战'))
  await click(page.locator('.start'))
  await open(1)
  await click(cards.first())
  const frozen=await energy()
  await page.waitForTimeout(450)
  assert.equal(await energy(),frozen)
  await click(confirm)
  await panel.waitFor({state:'detached'})
  await page.waitForFunction(n=>Number(document.querySelector('.energy strong').innerText)>n,Number(frozen)-90)
  if(finish){
   await click(button('部署芽弓手'));await point(2,0)
   await click(page.locator('.speed'));await click(page.locator('.speed'))
   for(let i=0;i<4;i++)await chooseBoon(page,!touch)
   const report=page.getByRole('dialog',{name:'守护成功'})
   await report.waitFor({timeout:30000})
   assert.match(await report.innerText(),/芽弓手进化\s+1 次\s+终技发动\s+[1-9]\d* 次/)
   await click(button('再来一局'))
  }else{
   await click(button('暂停'));await click(button('重新挑战'))
  }
  await page.locator('.start').waitFor()
  assert.equal(await energy(),'200')
  await open(1)
  assert.equal(await panel.locator('.branch:enabled').count(),3)
  assert.equal(await panel.locator('.branch[aria-pressed=true]').count(),0)
  await click(button('关闭'))
  if(finish){
   await open(0,1,'日铃灵')
   await click(cards.last());await click(confirm)
   await click(button('部署芽弓手'));await point(2,0)
   assert.equal(await energy(),'15')
   await click(page.locator('.speed'));await click(page.locator('.speed'))
   await click(page.locator('.start'))
   for(let i=0;i<4;i++)await chooseBoon(page,!touch)
   const report=page.getByRole('dialog',{name:'守护成功'})
   await report.waitFor({timeout:30000})
   assert.match(await report.innerText(),/日铃灵进化\s+1 次\s+终技发动\s+[1-9]\d* 次/)
   await click(button('再来一局'))
   await open(0,1,'日铃灵')
   assert.equal(await panel.locator('.branch:enabled').count(),3)
   assert.equal(await panel.locator('.branch[aria-pressed=true]').count(),0)
   await click(button('关闭'))
   assert.equal(await energy(),'200')
  }
  if(touch)await checkEventHand(page)
  assert.deepEqual(errors,[])
  console.log('Six evolution paths, field geometry, refund, freeze and reset passed',viewport,{finish})
 }finally{await page.close()}
}

// Compare the actual rasterized silhouettes at the same scale, then check
// that the world renderer still shows the upgrade with ambient effects off.
export async function exerciseEvolutionFrames(page){
 const data=await page.evaluate(async()=>{
  const {sprite}=await import('/src/art/sprites.ts')
  const {Renderer}=await import('/src/art/render.ts')
  const {Battle}=await import('/src/game/battle.ts')
  const {campaign}=await import('/src/game/levels.ts')
  const {fresh}=await import('/src/game/profile.ts')
  const {evolutionIds,evolutions}=await import('/src/game/evolution.ts')
  const {worldX,worldY}=await import('/src/art/scene.ts')
  const sample=document.createElement('canvas')
  sample.width=sample.height=160
  const ctx=sample.getContext('2d',{willReadFrequently:true})
  const raster=(id,frame,hit=false,guard=id?evolutions[id].guard:0)=>{
   ctx.clearRect(0,0,160,160)
   ctx.drawImage(sprite(guard,false,frame,hit,id),0,0,160,160)
   return ctx.getImageData(0,0,160,160).data
  }
  const difference=(a,b,alpha=false)=>{
   let n=0
   for(let i=0;i<a.length;i+=4){
    const diff=alpha?Math.abs(a[i+3]-b[i+3]):
     Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])
    if(diff>60)n++
   }
   return n
  }
  const groups=new Map(),shapes=[],poses=[],motion=[]
  const clipped=[]
  for(const id of evolutionIds){
   const guard=evolutions[id].guard
   if(!groups.has(guard))groups.set(guard,[raster(undefined,0,false,guard)])
   const masks=groups.get(guard)
   if(guard===1||guard===2)for(let frame=0;frame<=10;frame++){
    const pixels=raster(id,frame)
    let edge=0
    for(let i=0;i<160;i++)for(const p of [i,159*160+i,i*160,i*160+159]){
     if(pixels[4*p+3]>160)edge++
    }
    if(edge>0)clipped.push([id,frame,edge])
   }
   const idle=raster(id,0),attack=raster(id,4),cast=raster(id,7)
   for(const mask of masks)shapes.push(difference(mask,idle,true))
   masks.push(idle)
   poses.push([difference(idle,raster(id,1)),difference(idle,attack),difference(idle,raster(id,0,true)),
    difference(attack,cast),difference(cast,raster(id,8)),difference(raster(id,9),raster(id,10))])
   const b=new Battle(campaign[0],fresh()),r=new Renderer(document.createElement('canvas'),b)
   const u=b.units.find(unit=>unit.id===guard&&!unit.tree)
   if(!u)throw Error(`missing guard ${guard} for ${id}`)
   const draw=dt=>{
    r.draw(dt,null,null,false)
    const d=r.canvas.width/1600
    return r.c.getImageData((worldX(u.x)-60)*d,(worldY(u.y)-65)*d,120*d,114*d).data
   }
   const base=draw(0)
   const error=b.evolve(u,id)
   if(error)throw Error(`upgrade failed for ${id}: ${error}`)
   const crouch=draw(0),lift=draw(.38),rest=draw(.5)
   u.action=.3;u.evolution.rounds=1
   const fire=draw(0)
   u.evolution.rounds=evolutions[id].period
   const ultimate=draw(0)
   motion.push([difference(crouch,lift),difference(lift,rest),difference(base,rest),difference(fire,ultimate)])
   r.canvas.width=0;r.bg.width=0
  }
  return {shapes,poses,motion,clipped}
 })
 assert.equal(data.poses.length,9)
 assert.deepEqual(data.clipped,[],JSON.stringify(data))
 assert(Math.min(...data.shapes)>300,JSON.stringify(data))
 assert(Math.min(...data.poses.flat())>120,JSON.stringify(data))
 assert(Math.min(...data.motion.flat())>300,JSON.stringify(data))
 console.log('Archer, bell and wall silhouettes, idle, attack, hit, skill and upgrade frames',data)
}


// The four-tool event dock must still accommodate five-character names.
async function checkEventHand(page){
 await page.evaluate(()=>{
  const k='verdant-bastion.v2',profile=JSON.parse(localStorage.getItem(k))
  profile.team=[1,15,16,17,18,19]
  profile.levels.fill(1)
  localStorage.setItem(k,JSON.stringify(profile))
 })
 await page.reload({waitUntil:'networkidle'})
 await page.locator('.featured').tap()
 await page.locator('.eventCard').nth(6).tap()
 await page.locator('.eventQuickAction').tap()
 await page.locator('.festivalSkill').waitFor()
 assert.equal(await page.locator('.tools button').count(),4)
 assert.equal(await page.locator('.hand .longLabel').count(),3)
 for(const [width,height] of [[667,375],[568,320],[844,390]]){
  await page.setViewportSize({width,height})
  const clipped=await page.evaluate(async()=>{
   await document.fonts.ready
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   return [...document.querySelectorAll('.hand b,.tools button,.begin .start')].filter(e=>{
    const r=e.getBoundingClientRect()
    return e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1||
     e.matches('button')&&Math.min(r.width,r.height)<36
   }).map(e=>e.textContent)
  })
  assert.deepEqual(clipped,[],width+' event dock')
 }
}
