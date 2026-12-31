import {strict as assert} from 'node:assert'

// Independent screen coordinates for touch tests. x measures depth from the
// heart, y counts lanes. Integer values are edges, half steps are centres.
export async function boardGeometry(page){
 const {width,height}=page.viewportSize()
 const portrait=height>width
 const rect=await page.locator('.world').boundingBox()
 const point=(x,y)=>portrait?
  [rect.x+(y+.2)*rect.width/5.4,rect.y+(10-x)*rect.height/11]:
  [rect.x+(226+130*x)*rect.width/1600,rect.y+(151+114*y)*rect.height/940]
 const cells=Array.from({length:45},(_,i)=>point(i%9+.5,Math.floor(i/9)+.5))
 const top=point(9,0)[1],bottom=point(0,5)[1]
 return {cells,top,bottom,point}
}

// The first rush boss is already present during preparation. Switch between
// focus, feedback and aiming without starting the clock or changing the wave.
export async function checkBossReadout(page,method){
 const targets=page.locator('.partTargets button')
 const fixed=page.locator('.arena').locator('.scene,.world,.battleTop,.fieldReadout,.dock,button:not(.partTargets button)')
 const boxes=nodes=>nodes.evaluateAll(list=>list.map(el=>{
  const {x,y,width,height}=el.getBoundingClientRect()
  return [x,y,width,height]
 }))
 await targets.first().waitFor()
 await page.evaluate(()=>document.fonts.ready)
 const layout=await boxes(fixed),parts=await boxes(targets)
 await targets.first()[method]()
 await page.locator('.partTargets [aria-pressed=true]').waitFor()
 await targets.first().evaluate(el=>Promise.allSettled(el.getAnimations().map(a=>a.finished)))
 assert.deepEqual(await boxes(targets),parts,'focus text moved the target buttons')
 for(const [key,selector] of [['q','.fieldReadout .toast'],['r','.fieldTip.notice']]){
  await page.keyboard.press(key)
  await page.locator(selector).waitFor()
  assert.equal(await targets.count(),0)
  assert.deepEqual(await boxes(fixed),layout,selector+' shifted the battlefield')
  await page.keyboard.press('Escape')
  await targets.first().waitFor()
  assert.deepEqual(await boxes(fixed),layout,'boss introduction shifted the battlefield')
  assert.deepEqual(await boxes(targets),parts,'target buttons returned to different positions')
 }
}

// Observe one live ready frame, without drawing a substitute board or touching
// game state. A click-only test would miss an inverted renderer and HUD.
export async function checkPortraitOpening(page){
 const {cells,bottom,top}=await boardGeometry(page)
 const middle=(top+bottom)/2
 const actors=await page.locator('.world').evaluate(async canvas=>{
  const {sprite}=await import('/src/art/sprites.ts')
  const {campaign}=await import('/src/game/levels.ts')
  const sources=new Map()
  for(const enemy of [true,false]){
   const ids=enemy?campaign[0].waves[0].filter(s=>s.at===0).map(s=>s.id):[0,1,2,3,4,5]
   for(const id of ids)for(const pose of [0,1,2,3,6])sources.set(sprite(id,enemy,pose),{enemy,id})
  }
  const c=canvas.getContext('2d'),draw=c.drawImage,rect=canvas.getBoundingClientRect()
  const positions=[]
  c.drawImage=function(pic,...args){
   const actor=sources.get(pic)
   if(actor){
    const [x,y,w,h]=args
    const pt=this.getTransform().transformPoint({x:x+w/2,y:y+h/2})
    positions.push({...actor,x:rect.left+pt.x*rect.width/canvas.width,y:rect.top+pt.y*rect.height/canvas.height})
   }
   return draw.call(this,pic,...args)
  }
  try{await new Promise(requestAnimationFrame)}finally{delete c.drawImage}
  return positions
 })
 const guards=actors.filter(a=>!a.enemy),enemies=actors.filter(a=>a.enemy)
 assert.equal(guards.length,8,'expected the opening guards on the actual canvas')
 assert.equal(enemies.length,5,'expected five attacking lanes')
 // The starting wall is exactly on the centre rank. All seven other
 // defenders must be below it, including the two rear dew producers.
 const rank=(bottom-top)/9
 assert.equal(guards.filter(a=>a.y>middle+rank/2&&a.y<bottom).length,7)
 assert(Math.abs(guards.find(a=>a.id===2).y-middle)<rank/2,'wall must hold the middle')
 for(const [id,col,lane] of [[0,1,0],[1,0,1],[3,2,1],[5,1,2],[2,4,2],[4,2,3],[1,0,3],[0,1,4]]){
  const [x,y]=cells[9*lane+col]
  assert(guards.some(a=>a.id===id&&Math.abs(a.x-x)<3&&Math.abs(a.y-y)<rank/4),'misplaced guard '+[id,col,lane])
 }
 assert(enemies.every(a=>a.y>top&&a.y<middle),'enemies must attack from above')
 for(let lane=0;lane<5;lane++){
  const [x]=cells[lane*9]
  assert(guards.some(a=>Math.abs(a.x-x)<3)&&enemies.some(a=>Math.abs(a.x-x)<3),'missing lane '+lane)
 }
 for(const actor of [guards.find(a=>a.id===0),enemies[0]]){
  await page.touchscreen.tap(actor.x,actor.y)
  const text=await page.locator('.fieldReadout .toast').innerText()
  assert.match(text,actor.enemy?/· \d+\/\d+/:/^芽弓手 · /)
 }

 // A drag to the lower right corner and a full preparation refund must
 // agree on the very same square. The following tap test uses the left lane.
 const energy=page.locator('.energy strong'),before=Number(await energy.textContent())
 const card=page.locator('.hand .gcard').first(),cost=Number(await card.locator('.cost').textContent())
 const [x,y]=cells[36]
 const from=await card.boundingBox()
 const client=await page.context().newCDPSession(page)
 const touch=(type,points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points})
 try{
  await touch('touchStart',[{x:from.x+from.width/2,y:from.y+from.height/2}])
  await touch('touchMove',[{x,y}])
  await touch('touchEnd',[])
 }finally{await client.detach()}
 assert.equal(Number(await energy.textContent()),before-cost)
 await page.getByRole('button',{name:'进化',exact:true}).tap()
 await page.touchscreen.tap(x,y)
 const panel=page.getByRole('dialog',{name:'芽弓手进化'})
 assert.match(await panel.locator('.draftLead').innerText(),/第 9 行第 5 列/)
 await panel.locator('.close').tap()
 await page.getByRole('button',{name:'回收',exact:true}).tap()
 await page.touchscreen.tap(x,y)
 assert.equal(Number(await energy.textContent()),before)
 await page.keyboard.press('1')
 await page.keyboard.press('ArrowRight')
 await page.keyboard.press('ArrowUp')
 const cursor=await page.locator('.aimCursor').boundingBox()
 const [cx,cy]=cells[3*9+5]
 assert(Math.abs(cursor.x+cursor.width/2-cx)<1&&Math.abs(cursor.y+cursor.height/2-cy)<1)
 assert.match(await page.locator('.fieldTip').innerText(),/第 4 行 第 4 列/)
 await page.keyboard.press('Escape')
}

// Exercise real mouse/touch events because a double tap can produce two
// separate clicks with detail=1. Leave the same opening archer for the wave.
export async function exercisePlacement(page,touch){
 const {cells}=await boardGeometry(page)
 const card=page.locator('.hand .gcard').first()
 const armed=async expected=>{
  assert.equal(await card.getAttribute('aria-pressed'),String(expected))
  assert.equal(await page.locator('.world.aiming').count(),Number(expected))
 }
 const tap=touch?page.touchscreen.tap.bind(page.touchscreen):page.mouse.click.bind(page.mouse)
 const press=locator=>touch?locator.tap():locator.click()
 const twice=async(x,y)=>{
  if(touch){await tap(x,y);await tap(x,y)}
  else await page.mouse.dblclick(x,y)
 }
 const dew=async()=>Number(await page.locator('.energy strong').textContent())
 const before=await dew(),cost=Number(await card.locator('.cost').textContent())
 const scale=()=>page.evaluate(()=>visualViewport.scale)
 const initialScale=await scale()
 for(const el of [card,page.locator('canvas.world')]){
  const styles=await el.evaluate(node=>{
   const css=getComputedStyle(node)
   return [css.touchAction,css.userSelect]
  })
  assert.deepEqual(styles,['manipulation','none'])
 }
 const box=await card.boundingBox()
 const rock=cells[2],first=cells[3],second=cells[4]
 if(!touch){
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(...rock,{steps:6})
  await page.locator('.aimCursor svg').waitFor()
  assert.match(await page.locator('.fieldTip').innerText(),/岩石.*无法部署/)
  await page.mouse.up()
  assert.match(await page.locator('.toast').innerText(),/岩石.*无法部署/)
  assert.equal(await dew(),before)
  await armed(true)
  await page.keyboard.press('Escape')
 }
 await twice(box.x+box.width/2,box.y+box.height/2)
 await armed(true)
 await twice(...first)
 await armed(true)
 assert.equal(await dew(),before-cost)
 assert.equal(await page.locator('.toast').count(),0,'double placement produced an occupied-cell error')
 await tap(...rock)
 assert.match(await page.locator('.toast').innerText(),/岩石.*无法部署/)
 assert.equal(await dew(),before-cost)
 await armed(true)
 await tap(...second)
 assert.equal(await dew(),before-2*cost)
 await armed(true)
 assert.equal(await page.locator('.toast').count(),0,'low balance alone should not show an error')
 await tap(...cells[5])
 assert.equal(await page.locator('.toast').innerText(),'灵露不足，还需 '+(3*cost-before))
 await armed(true)
 assert.equal(await dew(),before-2*cost)
 await press(card)
 await armed(false)
 await twice(...first)
 assert.match(await page.locator('.toast').innerText(),/芽弓手/)
 assert.equal(await page.getByRole('dialog').count(),0)
 assert.equal(await page.evaluate(()=>getSelection().toString()),'')
 assert.equal(await scale(),initialScale)

 const recycle=page.getByRole('button',{name:'回收',exact:true})
 await press(recycle)
 await tap(...second)
 assert.equal(await dew(),before-cost)
 assert.equal(await recycle.getAttribute('aria-pressed'),'true')
 await tap(...first)
 assert.equal(await dew(),before)
 assert.equal(await recycle.getAttribute('aria-pressed'),'true')
 await press(recycle)
 assert.equal(await recycle.getAttribute('aria-pressed'),'false')
 await armed(false)
 await press(card)
 await tap(...first)
 assert.equal(await dew(),before-cost)
 await press(recycle)
 await press(card)
 assert.equal(await recycle.getAttribute('aria-pressed'),'false')
 await tap(...first)
 assert.match(await page.locator('.toast').innerText(),/已有守卫/)
 await armed(true)
 await press(card)
 await armed(false)
 await page.keyboard.press('1')
 await armed(true)
 await page.keyboard.press('Escape')
 await armed(false)
 await press(card)
 await armed(true)
 await page.mouse.click(...second,{button:'right'})
 await armed(false)
 assert.equal(await dew(),before-cost)
 assert.equal(await page.getByRole('dialog').count(),0)

 // The second click must not activate a route or dismiss the new dialog.
 await press(page.getByRole('button',{name:'进化',exact:true}))
 await twice(...first)
 const panel=page.getByRole('dialog',{name:'芽弓手进化'})
 assert.equal(await panel.count(),1)
 assert.equal(await panel.locator('.branch[aria-pressed=true]').count(),0)
 await press(panel.locator('.close'))
 assert.equal(await dew(),before-cost)
}
