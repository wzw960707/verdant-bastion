import {strict as assert} from 'node:assert'

export async function chooseBoon(page,keyboard=false){
 const draft=page.getByRole('dialog',{name:'潮间赐福'})
 await draft.waitFor({timeout:25000})
 const cards=draft.locator('.boon')
 assert.equal(await cards.count(),3)
 const categories=await cards.evaluateAll(nodes=>nodes.map(n=>n.dataset.category))
 const safe=categories.findIndex(x=>x==='单位')
 const index=safe>=0?safe:categories.findIndex(x=>x!=='风险')
 assert(index>=0)
 if(keyboard)await page.keyboard.press(String(index+1))
 else await cards.nth(index).click()
 await draft.waitFor({state:'detached'})
}

export async function exerciseDraft(page,touch=false){
 const click=async node=>touch?node.tap():node.click()
 const button=name=>page.getByRole('button',{name,exact:true})
 const dialog=name=>page.getByRole('dialog',{name,exact:true})
 const draft=dialog('潮间赐福'),cards=draft.locator('.boon')
 const timer=draft.getByRole('timer')
 const remaining=()=>timer.locator('.draftTrack i').evaluate(el=>
  el.getBoundingClientRect().width/el.parentElement.getBoundingClientRect().width)
 const energy=()=>page.locator('.energy strong').textContent()
 await click(page.locator('.welcome button'))
 await click(page.locator(touch?'.chapter .mobileQuickAction':'.storyPage .details .gold'))
 // Leave room at normal speed to inspect the cards and exercise rotation.
 await click(page.locator('.start'))
 await page.waitForFunction(()=>document.querySelector('.draftTimer'),null,{timeout:60000})
 const snapshot=await energy(),names=await cards.locator('b').allTextContents()
 assert.equal(new Set(names).size,3)
 assert.match(await timer.textContent(),/3 秒后自动选择/)
 assert.equal(await timer.locator('.draftSpeed').innerText(),'1×')
 const automatic=draft.locator('.boon[data-automatic=true]')
 assert.equal(await automatic.count(),1)
 assert.equal(await automatic.locator('.boonAuto').innerText(),'自动')
 assert.notEqual(await automatic.getAttribute('data-category'),'风险')
 const defaultName=await automatic.locator('b').innerText()
 assert((await timer.textContent()).includes(defaultName))
 const bar=await timer.locator('.draftTrack i').elementHandle()
 assert.equal(await draft.getByRole('button',{name:'确认并继续'}).count(),0)
 assert.equal(await draft.locator('.boon[aria-pressed]').count(),0)
 assert.equal(await page.locator('.arena[inert]').count(),1)
 const clipped=await draft.evaluate(panel=>{
  const body=panel.querySelector('.popBody')
  return [panel,...panel.querySelectorAll('button,span,small,b,.boonGrid,.draftFooter')].filter(el=>{
   const r=el.getBoundingClientRect()
   return el.scrollWidth>el.clientWidth+1||r.left<0||r.right>innerWidth+1||r.bottom>innerHeight+1||
    r.top<0||body.scrollHeight>body.clientHeight+1
  }).map(el=>el.className)
 })
 assert.deepEqual(clipped,[], 'draft clipped or needs scrolling')
 if(touch){
  await page.setViewportSize({width:375,height:667})
  await page.locator('.portraitBattle[inert]').waitFor()
  assert(await timer.isVisible())
  await page.setViewportSize({width:667,height:375})
  await page.locator('.arena:not(.portraitBattle)').waitFor()
 }else{
  await page.keyboard.press('ArrowLeft')
  assert(await cards.nth(2).evaluate(el=>el===document.activeElement))
  await page.keyboard.press('ArrowRight')
  assert(await cards.first().evaluate(el=>el===document.activeElement))
  await page.keyboard.press('Control+1')
  await page.keyboard.press('q')
  await page.keyboard.press('f')
  assert.equal(await page.locator('.speed').innerText(),'1×')
  assert.equal(await page.locator('.aimCursor').count(),0)
 }
 assert(await timer.isVisible())
 assert.equal(await automatic.locator('b').innerText(),defaultName)
 await click(draft.locator('.draftFooter .btn'))
 await dialog('本局构筑').waitFor()
 // Read the detached bar's last paint. Time spent waiting for the
 // entrance animation before the click is part of the visible countdown.
 const paused=await bar.evaluate(el=>new DOMMatrix(el.style.transform).a)
 assert(paused>0&&paused<1)
 await bar.dispose()
 await page.waitForTimeout(3100)
 await click(button('关闭'))
 await draft.waitFor()
 const resumed=await remaining()
 assert(resumed>0&&resumed<=paused+.001,'review reset the remaining time')
 if(touch)await draft.locator('.close').tap()
 else await page.keyboard.press('Escape')
 await dialog('战斗暂停').waitFor()
 await click(dialog('战斗暂停').getByText('返回家园'))
 await click(button('继续守护'))
 await draft.waitFor()
 assert.deepEqual(await cards.locator('b').allTextContents(),names)
 assert(await timer.isVisible())
 assert.equal(await energy(),snapshot)
 if(touch)await cards.nth(1).tap()
 else await page.keyboard.press('2')
 await draft.waitFor({state:'detached',timeout:1000})
 assert.equal(await page.locator('.aimCursor,.hand [aria-pressed=true]').count(),0)
 assert.equal(await page.locator('.world:focus').count(),1)
 await click(page.locator('.start'))
 await page.waitForFunction(()=>document.querySelector('.waveText strong')?.textContent==='2')
 await click(button('暂停'))
 await click(button('本局构筑 · 1'))
 assert((await dialog('本局构筑').innerText()).includes(names[1]))
 await click(button('关闭'))
 await dialog('战斗暂停').waitFor()
 await click(button('重新挑战'))
 await page.locator('.start').waitFor()
 assert.equal(await energy(),'200')
 assert.equal(await page.locator('.waveText strong').textContent(),'1')
 // Check both other indices as independent first-wave purchases. The
 // chosen title must be in the build log immediately, ahead of auto-pick.
 for(const index of [0,2]){
  await click(page.locator('.speed'))
  await click(page.locator('.speed'))
  await click(page.locator('.start'))
  await timer.waitFor({timeout:20000})
  const name=await cards.nth(index).locator('b').innerText()
  if(touch)await cards.nth(index).tap()
  else await page.keyboard.press(String(index+1))
  await draft.waitFor({state:'detached',timeout:1000})
  assert.equal(await page.locator('.world:focus').count(),1)
  assert.equal(await page.locator('.aimCursor,.hand [aria-pressed=true]').count(),0)
  await click(button('暂停'))
  await click(button('本局构筑 · 1'))
  assert.equal(await dialog('本局构筑').locator('.buildLog>div b').innerText(),name)
  await click(button('关闭'))
  await click(button('重新挑战'))
  await page.locator('.start').waitFor()
 }
 if(!touch)for(const speed of [2,3]){
  // Sample on animation frames so locator polling cannot consume a
  // significant fraction of the one-second window at triple speed.
  for(let i=1;i<speed;i++)await click(page.locator('.speed'))
  await click(page.locator('.start'))
  const started=await page.waitForFunction(()=>document.querySelector('.draftTimer')&&performance.now(),null,{timeout:40000})
  assert.equal(await timer.locator('.draftSpeed').innerText(),speed+'×')
  const expected=await cards.locator('b').evaluateAll(titles=>
   titles.find(el=>el.closest('.boon').dataset.category!=='风险').textContent)
  assert((await timer.textContent()).includes(expected))
  assert.equal(await automatic.locator('b').innerText(),expected)
  await page.waitForFunction(()=>document.querySelector('.draftTimer[data-urgent=true]'),null,{timeout:3000})
  assert(await remaining()<=.34)
  const ended=await page.waitForFunction(()=>!document.querySelector('.draftTimer')&&performance.now(),null,{timeout:2000})
  const elapsed=await ended.jsonValue()-await started.jsonValue()
  assert(Math.abs(elapsed-3000/speed)<200,speed+'× draft lasted '+elapsed+' ms')
  assert.equal(await page.locator('.world:focus').count(),1)
  await click(button('暂停'))
  await click(button('本局构筑 · 1'))
  assert((await dialog('本局构筑').innerText()).includes(expected))
  await click(button('关闭'))
  await click(button('重新挑战'))
  console.log(speed+'× automatic draft selected a non-risk card once in '+Math.round(elapsed)+' ms')
 }
 await click(button('返回家园'))
 console.log('Wave draft, freeze, review, skip and restart passed',page.viewportSize())
}

export async function exerciseCompanions(page){
 const {pixels,masks}=await page.evaluate(async()=>{
  const {Renderer}=await import('/src/art/render.ts')
  const {Battle}=await import('/src/game/battle.ts')
  const {campaign}=await import('/src/game/levels.ts')
  const {fresh}=await import('/src/game/profile.ts')
  const {worldX,worldY}=await import('/src/art/scene.ts')
  const {addSpirit,spirits}=await import('/src/game/spirits.ts')
  const b=new Battle(campaign[0],fresh()),r=new Renderer(document.createElement('canvas'),b)
  const sample=()=>{
   r.draw(0,null,null,false)
   return r.c.getImageData(worldX(-.95)-50,worldY(.5)-55,100,100).data
  }
  const plain=sample(),pixels=[],masks=new Set()
  for(const id of Object.keys(spirits)){
   addSpirit(b,id)
   const image=sample()
   let count=0,mask=''
   for(let i=0;i<plain.length;i+=4){
    const changed=Math.abs(plain[i]-image[i])+Math.abs(plain[i+1]-image[i+1])+Math.abs(plain[i+2]-image[i+2])>40
    if(changed)count++
    if(i%28===0)mask+=changed?'1':'0'
   }
   pixels.push(count)
   masks.add(mask)
   b.build.spirits.length=0
  }
  r.canvas.width=0;r.bg.width=0
  return {pixels,masks:masks.size}
 })
 assert.equal(masks,8)
 assert(Math.min(...pixels)>500)
 console.log('Companions visible with effects disabled',pixels)
}

export async function exerciseEndlessDraft(page){
 const runs=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('verdant-bastion.v2'))?.runs.length??0)
 const before=await runs()
 await page.getByRole('button',{name:/无尽深渊/}).click()
 await page.locator('.challengePage .details .gold').click()
 const bounds=await page.locator('.world').boundingBox()
 await page.locator('.hand .gcard').first().click()
 for(let row=0;row<5;row++){
  await page.mouse.click(bounds.x+bounds.width*(226+65)/1600,bounds.y+bounds.height*(151+114*(row+.5))/940)
 }
 await page.locator('.speed').click()
 await page.locator('.speed').click()
 await page.locator('.start').click()
 const draft=page.getByRole('dialog',{name:'潮间赐福'})
 await draft.waitFor({timeout:25000})
 const names=await draft.locator('.boon b').allTextContents()
 await page.keyboard.press('ArrowRight')
 await page.keyboard.press('Escape')
 await page.getByRole('button',{name:'游戏设置'}).click()
 await page.keyboard.press('Escape')
 await page.getByRole('button',{name:'继续游戏'}).click()
 assert.deepEqual(await draft.locator('.boon b').allTextContents(),names)
 assert(await draft.getByRole('timer').isVisible())
 await page.keyboard.press('Escape')
 assert.equal(await runs(),before)
 await page.getByRole('button',{name:'撤离结算'}).click()
 const report=page.getByRole('dialog',{name:'深渊战报'})
 await report.waitFor()
 assert.match(await report.innerText(),/已安全撤离/)
 assert.doesNotMatch(await report.innerText(),/本局赐福/)
 assert.equal(await runs(),before+1)
 await report.locator('.close').click()
 await page.locator('.homeView').waitFor()
 await page.reload({waitUntil:'networkidle'})
 assert.equal(await runs(),before+1)
 console.log('Endless retreat with a pending choice settles once')
}
