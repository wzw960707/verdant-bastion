import {strict as assert} from 'node:assert'
import {chooseBoon} from './draft.browser.mjs'
import {boardGeometry} from './board.browser.mjs'

const openingDrafts=10-1

const bells=[
 ['蜜穗金铃',90,34,8,'琥珀蜜雨',4],
 ['莲心医铃',100,24,16,'满池春晖',3],
 ['鸣潮法铃',110,16,16,'五川共振',4],
]
const paths=[['风羽游侠',90],['棘矛猎卫',110],['月藤缚手',80]]
const walls=[['磐岩壁垒',100,'山岳叠甲','树甲',4],['荆棘反卫',105,'森怒回刺','72%',3],['根脉战将',95,'古根横扫','自愈 30',4]]

const foam=[
 ['珠贝医使',90,52,'明珠绽放','解除干扰',3],
 ['回音螺使',95,52,'潮音涤毒','落点整行回复 14',4],
 ['珊瑚炮使',100,32,'绯礁怒放','60% 溅射',4]
]

const ranged=[
 ['焰尾狐',2,1,[['燎原赤狐',90,'焚林花火','点燃'],['陨日玄狐',110,'坠日','穿透'],['双焰灵狐',100,'并蒂红莲','燃烧']]],
 ['霜翼龙',2,3,[['雾凇灵龙',90,'寒雾封林','1.35 格'],['晶棱翼龙',105,'千晶裂','定身'],['极光雪龙',100,'雪幕庇护','治疗']]],
 ['星咒鸮',1,2,[['岚电星鸮',100,'雷蛇狂舞','多跳'],['蚀月夜鸮',110,'晦月穿心','削去'],['星环灵鸮',95,'五星连珠','减速']]]
]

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
 const {cells,top,bottom}=await boardGeometry(page)
 const problems=await page.evaluate(async({cells,top,bottom})=>{
  await document.fonts.ready
  const nodes=[...document.querySelectorAll('.toast,.fieldTip')].filter(el=>el.checkVisibility())
  await Promise.allSettled(nodes.flatMap(el=>el.getAnimations().map(a=>a.finished)))
  const dock=document.querySelector('.dock').getBoundingClientRect()
  const hud=document.querySelector('.battleTop').getBoundingClientRect()
  const errors=[]
  for(const [i,node] of nodes.entries()){
   const r=node.getBoundingClientRect()
   if(r.width===0||r.height===0||r.top<hud.bottom-1||r.bottom>dock.top+1||
    r.left<0||r.right>innerWidth+1||node.scrollWidth>node.clientWidth+1||node.scrollHeight>node.clientHeight+1)
    errors.push(node.className+' clipped or over controls '+[r.x,r.y,r.width,r.height])
   if(r.bottom>top+1&&r.top<bottom-1)errors.push(node.className+' crosses board edge')
   for(const [x,y] of cells){
    if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)errors.push(node.className+' covers '+[x,y])
   }
   for(const other of nodes.slice(i+1)){
    const o=other.getBoundingClientRect()
    if(r.left<o.right&&r.right>o.left&&r.bottom>o.top&&r.top<o.bottom)errors.push('overlapping messages')
   }
  }
  if(!nodes.length)errors.push('missing field information')
  return errors
 },{cells,top,bottom})
 assert.deepEqual(problems,[],JSON.stringify(page.viewportSize()))
}

async function evolutionHarness(browser,touch){
 const viewport=touch?{width:667,height:375}:{width:1280,height:720}
 const page=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?2:1})
 page.setDefaultTimeout(9000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const click=el=>touch?el.tap():el.click()
 const button=name=>page.getByRole('button',{name,exact:true})
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('verdant-bastion.v2')))
 const energy=()=>page.locator('.energy strong').innerText()
 const panel=page.getByRole('dialog',{name:/^(芽弓手|日铃灵|岩木卫|焰尾狐|霜翼龙|星咒鸮|泡沫使|赤伞菇|曦鬃狮|雪耳兔|磁甲兽|青刃客)进化$/})
 const cards=panel.locator('.branch'),confirm=panel.locator('.confirmEvolution')
 const tip=page.locator('.fieldTip')
 const keys=async(...list)=>{for(const key of list)await page.keyboard.press(key)}
 async function point(col,row){
  const [x,y]=(await boardGeometry(page)).cells[9*row+col]
  if(touch)await page.touchscreen.tap(x,y)
  else await page.mouse.click(x,y)
 }
 async function inspect(col,row){
  if(await page.locator('.evolutionSkill[aria-pressed=true]').count())await click(button('进化'))
  await point(col,row)
 }
 async function open(col=3,row=0,guard='芽弓手'){
  if(touch){await click(button('进化'));await point(col,row)}
  else{
   await keys('u',...Array(Math.abs(4-col)).fill(col>4?'ArrowRight':'ArrowLeft'),...Array(Math.abs(2-row)).fill(row>2?'ArrowDown':'ArrowUp'),'Enter')
  }
  await panel.waitFor()
  assert.equal(await panel.getAttribute('aria-label'),guard+'进化')
  assert.equal(await cards.count(),3)
  if(await cards.first().isEnabled()){
   assert.equal(await panel.locator('.branch[aria-pressed=true]').count(),0,'opening tap selected a route')
  }
  assert.equal(await page.locator('.arena[inert]').count(),1)
 }
 return {viewport,page,errors,click,button,save,energy,panel,cards,confirm,tip,keys,point,open,inspect}
}

export async function exerciseContinuousEvolution(browser,url,touch=false){
 const {viewport,page,errors,click,button,energy,panel,cards,confirm,tip,keys,point}=await evolutionHarness(browser,touch)
 const tool=button('进化')
 async function targeting(active){
  await panel.waitFor({state:'detached'})
  assert.equal(await tool.getAttribute('aria-pressed'),String(active))
  assert.equal(await page.locator('canvas.world.aiming').count(),Number(active))
  assert.equal(await page.locator('.arena[inert]').count(),0)
 }
 async function restart(){
  await click(button('暂停'));await click(button('重新挑战'))
  await page.locator('.start').waitFor()
  assert.equal(await energy(),'200')
  await targeting(false)
 }
 try{
  await page.goto(url,{waitUntil:'networkidle'})
  await click(page.locator('.welcome button'))
  await click(page.locator(touch?'.chapter .mobileQuickAction':'.storyPage .details .gold'))
  for(const size of touch?[viewport,{width:375,height:667}]:[viewport]){
   await page.setViewportSize(size)
   const portrait=size.height>size.width
   await page.locator(portrait?'.portraitBattle':'.arena:not(.portraitBattle)').waitFor()
   await click(tool);await point(1,0)
   await click(cards.nth(1));await click(confirm)
   await targeting(true)
   assert.equal(await energy(),'90')
   assert.match(await tip.innerText(),/进化成功.*棘矛猎卫.*继续/)
   await checkReadout(page)
   // No second activation. The next guard gets a fresh choice and must
   // respect the new balance, including the exact-price branch.
   await point(0,1)
   assert.equal(await panel.getAttribute('aria-label'),'日铃灵进化')
   assert.match(await panel.locator('.draftLead').innerText(),portrait?/第 9 行第 2 列/:/第 2 行第 1 列/)
   assert.equal(await panel.locator('.branch[aria-pressed=true]').count(),0)
   assert(await confirm.isDisabled())
   await click(cards.nth(1))
   assert(await confirm.isDisabled())
   assert.match(await confirm.innerText(),/还差 10 灵露/)
   await click(cards.first())
   await checkPanel(panel)
   await click(confirm)
   await targeting(false)
   assert.equal(await energy(),'0')
   await point(0,1)
   assert.match(await page.locator('.toast').innerText(),/蜜穗金铃/)
   await restart()
  }

  // In combat only the modal freezes income. A keyboard user can continue
  // from the previous square. A touch user can turn the phone between taps.
  await click(page.locator('.start'))
  if(touch){await click(tool);await point(4,2)}
  else await keys('u','Enter')
  await panel.waitFor()
  assert.equal(await panel.getAttribute('aria-label'),'岩木卫进化')
  if(touch){await click(cards.first());await click(confirm)}
  else await keys('1','Enter')
  await targeting(true)
  if(touch){
   await page.setViewportSize({width:568,height:320})
   await page.locator('.arena:not(.portraitBattle)').waitFor()
   await targeting(true)
   await checkReadout(page)
   await point(1,2)
  }else{
   assert.equal(await page.locator('canvas.world:focus').count(),1)
   await keys('ArrowLeft','ArrowLeft','ArrowLeft','Enter')
  }
  assert.equal(await panel.getAttribute('aria-label'),'星咒鸮进化')
  assert(await confirm.isDisabled())
  await click(cards.last())
  const frozen=Number(await energy())
  await checkPanel(panel)
  await page.waitForTimeout(300)
  assert.equal(Number(await energy()),frozen)
  await click(confirm)
  await targeting(false)
  await page.waitForFunction(n=>Number(document.querySelector('.energy strong').innerText)>n,frozen-95)
  await restart()

  for(const cancel of touch?['toggle','close']:['escape','right','panel-right']){
   await click(tool);await point(1,0);await click(cards.first());await click(confirm)
   await targeting(true)
   if(cancel==='toggle')await click(tool)
   if(cancel==='escape')await keys('Escape')
   if(cancel==='right')await page.locator('.world').click({button:'right'})
   if(cancel==='close'||cancel==='panel-right'){
    await point(0,1)
    await click(cards.first())
    if(cancel==='close')await click(button('关闭'))
    else await panel.click({button:'right'})
   }
   await targeting(false)
   assert.equal(await energy(),'110')
   await point(0,1)
   assert.match(await page.locator('.toast').innerText(),/日铃灵/)
   await restart()
  }
  assert.deepEqual(errors,[])
  console.log('Continuous evolution, fresh choices, cancellation and live combat passed',viewport)
 }finally{await page.close()}
}

export async function exerciseEvolution(browser,url,touch=false,finish=false){
 await exerciseContinuousEvolution(browser,url,touch)
 const {viewport,page,errors,click,button,save,energy,panel,cards,confirm,tip,keys,point,open,inspect}=await evolutionHarness(browser,touch)
 try{
  await page.goto(url,{waitUntil:'networkidle'})
  // Saving preferences initializes local storage on a brand-new desktop
  // profile too. Leave particles on for keyboard and off for touch.
  await click(button('设置'))
  await click(page.locator('.switch').first())
  if(!touch)await click(page.locator('.switch').first())
  await click(button('关闭'))
  await click(page.locator('.welcome button'))
  await click(page.locator(touch?'.chapter .mobileQuickAction':'.storyPage .details .gold'))
  if(touch){await click(button('进化'));await point(2,2)}
  else{
   await keys('u','ArrowLeft','ArrowLeft','Enter')
   assert.match(await tip.innerText(),/第 3 行 第 3 列/)
  }
  assert.match(await page.locator('.toast').innerText(),/请点高亮守卫/)
  await checkReadout(page)
  assert.equal(await panel.count(),0)
  await point(1,0)
  await click(cards.first())
  await click(confirm)
  await panel.waitFor({state:'detached'})
  const feedback=page.locator('.toast')
  assert.equal(await feedback.count(),0,'invalid target returned after evolution')
  await inspect(1,0)
  assert.match(await feedback.innerText(),/风羽游侠/)
  await checkReadout(page)
  await click(button('回收'));await point(1,0)
  assert.equal(await energy(),'200')
  assert.equal(await feedback.count(),0)
  await click(button('暂停'));await click(button('重新挑战'))
  for(const [i,[name,cost]] of paths.entries()){
   await click(button('部署芽弓手'));await point(3,0)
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
     await page.locator('.portraitBattle[inert]').waitFor()
     assert(await panel.isVisible())
     assert.equal(await cards.nth(i).getAttribute('aria-pressed'),'true')
     await checkPanel(panel)
     await page.setViewportSize({width:568,height:320})
     await page.locator('.arena:not(.portraitBattle)').waitFor()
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
   await point(3,0)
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
    await keys('r','ArrowLeft','ArrowUp','ArrowUp')
    assert((await tip.innerText()).includes('返还 '+(75+cost)+' 灵露'))
    await keys('Enter')
   }else{await click(button('回收'));await point(3,0)}
   assert.equal(await energy(),'200')
  }
  for(const [i,[name,cost,dew,heal,ultimate,period]] of bells.entries()){
   await click(button('部署日铃灵'));await point(3,0)
   assert.equal(await energy(),'150')
   await open(3,0,'日铃灵')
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
   await point(3,0)
   const detail=await feedback.innerText()
   for(const value of [name,'产露 '+dew+'、治疗 '+heal,ultimate+' 0/'+period,'岩石'])assert(detail.includes(value),detail)
   await checkReadout(page)
   if(touch)await page.setViewportSize(viewport)
   await open(3,0,'日铃灵')
   assert.equal(await panel.locator('.branch:disabled').count(),3)
   assert.equal(await confirm.count(),0)
   assert.match(await panel.innerText(),new RegExp('蓄力 0 / '+period))
   await checkPanel(panel)
   await click(button('返回战场'))
   await open(0,1,'日铃灵')
   await click(cards.nth(i))
   assert(await confirm.isDisabled())
   await click(button('关闭'))
   if(touch){await click(button('回收'));await point(3,0)}
   else{
    await keys('r','ArrowLeft','ArrowUp','ArrowUp')
    assert((await tip.innerText()).includes('返还 '+(50+cost)+' 灵露'))
    await checkReadout(page)
    await keys('Enter')
   }
   assert.equal(await energy(),'200')
  }
  for(const [i,[name,cost,ultimate,passive,period]] of walls.entries()){
   await click(button('部署岩木卫'));await point(3,0)
   assert.equal(await energy(),'100')
   await open(3,0,'岩木卫')
   assert(await confirm.isDisabled())
   assert.match(await panel.innerText(),/反弹敌方攻击力的 35%/)
   if(touch)await click(cards.nth(i))
   else await keys(String(i+1))
   assert.equal(await cards.nth(i).getAttribute('aria-pressed'),'true')
   const text=await cards.nth(i).innerText()
   for(const word of [name,ultimate,passive,'每 '+period+' 轮'])assert(text.includes(word),text)
   if(touch)await page.setViewportSize({width:568,height:320})
   await checkPanel(panel)
   // Two dew prices total 205. Check a rejected keyboard confirmation,
   // then buy this branch on the free centre guard instead.
   const free=cost>100,col=free?4:3,row=free?2:0
   if(free){
    assert(await confirm.isDisabled())
    assert.match(await confirm.innerText(),/还差 5 灵露/)
    await keys('Enter')
    assert.equal(await energy(),'100')
    await click(button('关闭'))
    await click(button('回收'));await point(3,0)
    await open(col,row,'岩木卫')
    if(touch)await click(cards.nth(i))
    else await keys(String(i+1))
   }
   assert.match(await confirm.innerText(),new RegExp(cost+' 灵露'))
   if(touch)await click(confirm)
   else await keys('Enter')
   await panel.waitFor({state:'detached'})
   assert.equal(await energy(),String((free?200:100)-cost))
   await inspect(col,row)
   const detail=await feedback.innerText()
   for(const value of [name,passive,ultimate+' 0/'+period,'35%'])assert(detail.includes(value),detail)
   await checkReadout(page)
   await open(col,row,'岩木卫')
   assert.equal(await panel.locator('.branch:disabled').count(),3)
   assert.equal(await confirm.count(),0)
   assert.match(await panel.innerText(),new RegExp('蓄力 0 / '+period))
   await checkPanel(panel)
   await click(button('返回战场'))
   if(touch){await click(button('回收'));await point(col,row)}
   else{
    await keys('r',...Array(4-col).fill('ArrowLeft'),...Array(2-row).fill('ArrowUp'))
    assert((await tip.innerText()).includes('返还 '+(free?cost:100+cost)+' 灵露'))
    await keys('Enter')
   }
   assert.equal(await energy(),'200')
   if(touch)await page.setViewportSize(viewport)
   if(free){await click(button('暂停'));await click(button('重新挑战'))}
  }
  for(const [guard,col,row,forms] of ranged){
   for(const [i,[name,cost,ultimate,passive]] of forms.entries()){
    await open(col,row,guard)
    if(touch)await click(cards.nth(i))
    else await keys(String(i+1))
    const text=await cards.nth(i).innerText()
    for(const word of [name,ultimate,passive])assert(text.includes(word),text)
    assert.match(await confirm.innerText(),new RegExp(cost+' 灵露'))
    if(touch)await page.setViewportSize({width:568,height:320})
    await checkPanel(panel)
    if(touch)await click(confirm)
    else await keys('Enter')
    await panel.waitFor({state:'detached'})
    assert.equal(await energy(),String(200-cost))
    await inspect(col,row)
    const detail=await feedback.innerText()
    for(const word of [name,ultimate,passive])assert(detail.includes(word),detail)
    await checkReadout(page)
    await click(button('回收'));await point(col,row)
    assert.equal(await energy(),'200')
    if(touch)await page.setViewportSize(viewport)
    await click(button('暂停'));await click(button('重新挑战'))
    await page.locator('.start').waitFor()
   }
  }
  // Two 75-dew guards leave exactly 50 dew. The quote must update as
  // natural income arrives, even before the next attempt to deploy.
  await click(button('部署芽弓手'));await point(3,0)
  assert.equal(await button('部署芽弓手').getAttribute('aria-pressed'),'true')
  await point(2,4)
  assert.equal(await button('部署芽弓手').getAttribute('aria-pressed'),'false')
  assert.equal(await energy(),'50')
  await click(page.locator('.start'))
  await click(button('部署焰尾狐'));await point(4,0)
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
   await click(button('部署芽弓手'));await point(3,0)
   await click(page.locator('.speed'));await click(page.locator('.speed'))
   for(let i=0;i<openingDrafts;i++)await chooseBoon(page,!touch)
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
   await click(button('部署芽弓手'));await point(3,0)
   assert.equal(await energy(),'15')
   await click(page.locator('.speed'));await click(page.locator('.speed'))
   await click(page.locator('.start'))
   for(let i=0;i<openingDrafts;i++)await chooseBoon(page,!touch)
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
  if(finish){
   await open(4,2,'岩木卫')
   await click(cards.first());await click(confirm)
   await click(button('部署芽弓手'));await point(3,0)
   assert.equal(await energy(),'25')
   await click(page.locator('.speed'));await click(page.locator('.speed'))
   await click(page.locator('.start'))
   for(let i=0;i<openingDrafts;i++)await chooseBoon(page,!touch)
   const report=page.getByRole('dialog',{name:'守护成功'})
   await report.waitFor({timeout:30000})
   assert.match(await report.innerText(),/岩木卫进化\s+1 次\s+终技发动\s+[1-9]\d* 次/)
   await click(button('再来一局'))
   await open(4,2,'岩木卫')
   assert.equal(await panel.locator('.branch:enabled').count(),3)
   await click(button('关闭'))
   assert.equal(await energy(),'200')
  }
  if(finish){
   for(const [guard,col,row] of ranged.slice(0,2)){
    if(guard===ranged[0][0])await open(col,row,guard)
    else await point(col,row)
    await click(cards.first());await click(confirm)
   }
   assert.equal(await energy(),'20')
   await click(page.locator('.speed'));await click(page.locator('.speed'))
   await click(page.locator('.start'))
   for(let i=0;i<openingDrafts;i++){
    await chooseBoon(page,!touch)
    if(i===0){
     await page.waitForFunction(()=>Number(document.querySelector('.energy strong').innerText)>=95)
     await open(1,2,'星咒鸮')
     await click(cards.last());await click(confirm)
    }
   }
   const report=page.getByRole('dialog',{name:'守护成功'})
   await report.waitFor({timeout:30000})
   const summary=await report.innerText()
   for(const [name] of ranged)assert(summary.includes(name+'进化 1 次'),summary)
   assert.match(summary,/终技发动\s+[1-9]\d* 次/)
   await click(button('再来一局'))
   await open(1,2,'星咒鸮')
   assert.equal(await panel.locator('.branch:enabled').count(),3)
   await click(button('关闭'))
   assert.equal(await energy(),'200')
  }
  // This guard is absent from the tutorial formation. Recruit at the
  // roster, replace a starter and pay for a real empty cell on each run.
  await click(page.locator('.homeButton'))
  await click(button('守卫殿堂'))
  await click(page.locator('.rosterGrid .gcard').filter({hasText:'泡沫使'}))
  const skills=await page.locator('.skillInfo').innerText()
  for(const [name] of foam)assert(skills.includes(name),skills)
  const before=await save()
  assert.equal(before.levels[6],0)
  await click(page.getByRole('button',{name:/^招募/}))
  await click(button('替换出战'))
  await click(page.locator('.swaps .gcard').filter({hasText:'星咒鸮'}))
  const bought=await save()
  assert.equal(bought.coins,before.coins-300)
  assert.equal(bought.levels[6],1)
  assert.deepEqual(bought.team,[0,1,2,3,4,6])
  assert.equal(bought.settings.effects,!touch)
  await click(button('返回'))
  await click(page.locator('.welcome button'))
  await click(page.locator('.stages .stage').first())
  await click(page.locator(touch?'.chapter .mobileQuickAction':'.storyPage .details .gold'))
  async function deployFoam(){
   if(touch){await click(button('部署泡沫使'));await point(2,2)}
   else await keys('6','ArrowLeft','ArrowLeft','Enter')
   assert.equal(await energy(),'100')
   await open(2,2,'泡沫使')
  }
  for(const [i,[name,cost,heal,ultimate,passive,period]] of foam.entries()){
   await deployFoam()
   assert.match(await panel.innerText(),/2.4 格.*同轮只蓄力一次/)
   assert(!/加射/.test(await panel.innerText()))
   if(touch)await click(cards.nth(i))
   else await keys(String(i+1))
   const text=await cards.nth(i).innerText()
   for(const part of [name,'主疗 '+heal,ultimate,passive,'每 '+period+' 轮'])assert(text.includes(part),text)
   assert.match(await confirm.innerText(),new RegExp(cost+' 灵露'))
   if(touch)await page.setViewportSize({width:568,height:320})
   await checkPanel(panel)
   if(touch)await click(confirm)
   else await keys('Enter')
   await panel.waitFor({state:'detached'})
   assert.equal(await energy(),String(100-cost))
   await point(2,2)
   const detail=await feedback.innerText()
   for(const part of [name,'主疗 '+heal,passive,ultimate+' 0/'+period])assert(detail.includes(part),detail)
   await checkReadout(page)
   await open(2,2,'泡沫使')
   assert.equal(await panel.locator('.branch:disabled').count(),3)
   assert.equal(await cards.nth(i).getAttribute('aria-pressed'),'true')
   await checkPanel(panel)
   await click(button('返回战场'))
   if(touch){await click(button('回收'));await point(2,2)}
   else{
    await keys('r','ArrowLeft','ArrowLeft')
    assert((await tip.innerText()).includes('返还 '+(100+cost)+' 灵露'))
    await keys('Enter')
   }
   assert.equal(await energy(),'200')
   if(touch)await page.setViewportSize(viewport)
  }
  await deployFoam()
  await click(cards.nth(1));await click(confirm)
  assert.equal(await energy(),'5')
  await click(page.locator('.speed'));await click(page.locator('.speed'))
  await click(page.locator('.start'))
  if(finish){
   for(let i=0;i<openingDrafts;i++)await chooseBoon(page,!touch)
   const report=page.getByRole('dialog',{name:'守护成功'})
   await report.waitFor({timeout:30000})
   assert.match(await report.innerText(),/泡沫使进化\s+1 次\s+终技发动\s+[1-9]\d* 次/)
   await click(button('再来一局'))
  }else{
   await click(button('暂停'));await click(button('重新挑战'))
  }
  await page.locator('.start').waitFor()
  assert.equal(await energy(),'200')
  await deployFoam()
  assert.equal(await panel.locator('.branch:enabled').count(),3)
  await click(button('关闭'))
  assert.deepEqual((await save()).team,bought.team)
  // The first escort is 2-3. Only unlock existing stages in this isolated
  // browser save. Both the escort and a real wall are then targeted via UI.
  await page.evaluate(()=>{
   const k='verdant-bastion.v2',p=JSON.parse(localStorage.getItem(k))
   p.stars.fill(3,0,10)
   localStorage.setItem(k,JSON.stringify(p))
  })
  await page.reload({waitUntil:'networkidle'})
  await click(page.locator('.welcome button'))
  await click(page.locator(touch?'.chapter .mobileQuickAction':'.storyPage .details .gold'))
  await point(2,2)
  assert.match(await feedback.innerText(),/护送古树.*不能进化或回收/)
  const initial=await energy()
  if(touch){await click(button('进化'));await point(2,2)}
  else await keys('u','ArrowLeft','ArrowLeft','Enter')
  assert.equal(await panel.count(),0)
  assert.match(await feedback.innerText(),/古树/)
  await checkReadout(page)
  if(touch){await click(button('回收'));await point(2,2)}
  else await keys('r','ArrowLeft','ArrowLeft','Enter')
  assert.match(await feedback.innerText(),/古树/)
  assert.equal(await energy(),initial)
  await click(button('部署岩木卫'));await point(1,2)
  await open(1,2,'岩木卫')
  await click(cards.first());await click(confirm)
  assert.equal(await energy(),String(Number(initial)-200))
  await point(2,2)
  assert.match(await feedback.innerText(),/护送古树.*不能进化或回收/)
  if(touch)await checkEventHand(page)
  assert.deepEqual(errors,[])
  console.log('Twenty-one evolution paths, field geometry, refund, freeze and reset passed',viewport,{finish})
 }finally{await page.close()}
 await exerciseMine(browser,url,touch)
 await exerciseLion(browser,url,touch)
 await exerciseRabbit(browser,url,touch)
 await exerciseMagnet(browser,url,touch)
 await exerciseBlade(browser,url,touch)
}

async function recruit(h,url,touch,id,guard,routes,skill){
 const {page,click,button,save}=h
 await page.goto(url,{waitUntil:'networkidle'})
 await click(button('设置'))
 await click(page.locator('.switch').first())
 if(!touch)await click(page.locator('.switch').first())
 await click(button('关闭'))
 // The mushroom fixture still checks a past profile's third clear. The
 // other recruits use a first-ever playthrough, from zero lifetime kills.
 if(id===7){
  await page.evaluate(()=>{
   const key='verdant-bastion.v2',p=JSON.parse(localStorage.getItem(key))
   p.kills=74
   localStorage.setItem(key,JSON.stringify(p))
  })
  await page.reload({waitUntil:'networkidle'})
 }else assert.equal((await save()).kills,0)
 await click(button('守卫殿堂'))
 await click(page.locator('.rosterGrid .gcard').filter({hasText:guard}))
 const info=await page.locator('.skillInfo').innerText()
 for(const [name] of routes)assert(info.includes(name),info)
 assert.match(info,skill)
 const before=await save()
 assert.equal(before.levels[id],0)
 await click(page.getByRole('button',{name:/^招募/}))
 await click(button('替换出战'))
 await click(page.locator('.swaps .gcard').filter({hasText:'星咒鸮'}))
 const paid=await save()
 assert.equal(paid.coins,before.coins-300)
 assert.equal(paid.levels[id],1)
 assert.deepEqual(paid.team,[0,1,2,3,4,id])
 assert.equal(paid.settings.effects,!touch)
 await click(button('返回'))
 await click(page.locator('.welcome button'))
 await click(page.locator(touch?'.chapter .mobileQuickAction':'.storyPage .details .gold'))
 return paid
}

export function exerciseLion(browser,url,touch=false){
 return exerciseIncomeRecruit(browser,url,touch,8)
}
export function exerciseRabbit(browser,url,touch=false){
 return exerciseIncomeRecruit(browser,url,touch,9)
}

export function exerciseMagnet(browser,url,touch=false){
 return exerciseIncomeRecruit(browser,url,touch,10)
}

export function exerciseBlade(browser,url,touch=false){
 return exerciseIncomeRecruit(browser,url,touch,11)
}

const incomeRecruits={
 11:{
  guard:'青刃客',price:100,col:8,boon:'青刃回春',
  skill:/回旋斩.*前后 1.1 格.*基础吸血 8 点/s,footer:/每轮只蓄力一次/,
  offer:/每击基础吸血从 8 提高到 28 点/,portrait:[/本列和邻列各斩最近一敌.*五列/s,/横扫本列和邻列/],
  routes:[
   ['断竹剑客',110,'一剑开山',3,'2.1 格','穿透护盾与甲壳','220%'],
   ['飞花双刃',105,'千瓣风舞',4,'最近一敌','减速 1.2 秒','定身 1.5 秒'],
   ['青篁药侠',90,'竹露清心',3,'85%','邻友回复 24','回复 60 并解毒']
  ]
 },
 8:{
  guard:'曦鬃狮',price:175,col:2,boon:'日蚀',
  skill:/穿云日矛.*穿透护盾与甲壳/s,footer:/命中多敌只蓄力一次。无目标时保留蓄力/,
  offer:/每次直击额外削去目标 60 点护盾/,
  portrait:[/其他列敌人减速.*本列或邻列有敌时贯穿五列/s,/本列双向贯穿.*本列全体点燃/s],
  routes:[
   ['金戟战狮',110,'王戟破军',3,'前两敌','增伤 40%','200%'],
   ['流霞翼狮',105,'霞光万道',4,'65%','减速 1.2 秒','本行或邻行有敌时贯穿五行'],
   ['赤轮灵狮',95,'双曜焚天',3,'双向贯穿','点燃最近一敌 3 秒','定身 1.5 秒']
  ]
 },
 9:{
  guard:'雪耳兔',price:125,col:2,boon:'飓风',
  skill:/逆流.*半径 1.48 格.*溅射 62%/s,footer:/原半径 1.48 格，溅射 62%/,
  offer:/推力提高 45%/,portrait:[/本列或邻列前敌/,/锁定本列生命最高者/],
  routes:[
   ['逐风弩兔',90,'穿林长风',3,'150%','推力提高 50%','溅射 100%'],
   ['云鸢信兔',100,'巡天飞信',4,'邻行前敌','85%','2.2 格'],
   ['霜铃月兔',95,'月下凝霜',3,'本行生命最高','定身 0.8 秒','定身 1.8 秒']
  ]
 },
 10:{
  guard:'磁甲兽',price:125,col:6,boon:'环鸣',
  skill:/雷鸣阵.*邻格攻速 \+30%.*前后 1.1 格，跨线 1 格/s,footer:/同类取最高/,
  offer:/各扩大 1 格，支援范围不变/,portrait:[/每列打击前敌/,/扫击范围内全敌/],
  routes:[
   ['破极甲兽',105,'碎星雷锤',3,'护盾最高一敌','先削盾 35 点','范围内全体敌人'],
   ['鸣轮甲兽',100,'同频回响',4,'每行打击前敌','邻格攻速 +45%','回复 40，解除干扰'],
   ['涡流甲兽',95,'逆极风暴',3,'扫击范围内全敌','减速 1.2 秒','定身 1.5 秒']
  ]
 }
}

// Start from a new save for each recruit. In 1-1 a real third-wave boon
// and combat income are available without editing progression or the deck.
async function exerciseIncomeRecruit(browser,url,touch,id){
 const {guard,price,col,boon,skill,footer,offer:description,portrait,routes}=incomeRecruits[id]
 const moves=Array(Math.abs(col-4)).fill(col>4?'ArrowRight':'ArrowLeft')
 const h=await evolutionHarness(browser,touch)
 const {viewport,page,errors,click,button,save,energy,panel,cards,confirm,tip,keys,point,open,inspect}=h
 const hand=button('部署'+guard),feedback=page.locator('.toast')
 function checkSkill(text,boosted,route){
  if(id===11){
   if(boosted)assert.match(text,/青刃回春·每击基础吸血 28 点/)
   else{
    assert.match(text,/每击基础吸血 8 点/)
    assert.doesNotMatch(text,/青刃回春/)
   }
   return
  }
  if(id===10){
   assert(text.includes('邻格攻速 +'+(route===1?45:30)+'%'),text)
   if(boosted)assert.match(text,/环鸣·前后 2.1 格，跨线 2 格/)
   else{
    assert.match(text,/前后 1.1 格，跨线 1 格/)
    assert.doesNotMatch(text,/环鸣/)
   }
   return
  }
  if(id===9){
   const amount=boosted?[1.914,1.276,.638]:[1.32,.88,.44]
   assert(text.includes('击退 '+amount[route??1]+' 格'),text)
   if(boosted)assert.match(text,/飓风 \+45%/)
   else assert.doesNotMatch(text,/飓风/)
   return
  }
  assert(text.includes('穿透护盾与甲壳'),text)
  if(boosted)assert.match(text,/日蚀削盾 60 点/)
  else assert.doesNotMatch(text,/日蚀|削盾/)
 }
 async function deploy(){
  assert.equal(await energy(),'200')
  if(touch){await click(hand);await point(col,2)}
  else await keys('6',...moves,'Enter')
  assert.equal(await energy(),String(200-price))
  checkSkill(await hand.getAttribute('aria-description'),false)
  if(await hand.getAttribute('aria-pressed')==='true')await click(hand)
  else if(touch)await page.waitForTimeout(350) // A separate tap after automatic deselection.
  await point(col,2)
  checkSkill(await feedback.innerText(),false)
  await checkReadout(page)
 }
 async function preview(boosted){
  await open(col,2,guard)
  assert(await confirm.isDisabled())
  assert.match(await panel.innerText(),footer)
  for(const [i,[name,cost,ultimate,period,attack,passive,burst]] of routes.entries()){
   const text=await cards.nth(i).innerText()
   for(const part of [name,String(cost),ultimate,'每 '+period+' 轮',attack,passive,burst])assert(text.includes(part),text)
  }
  checkSkill(await panel.locator('.draftFooter').innerText(),boosted)
  await checkPanel(panel)
 }
 async function select(i){
  if(touch)await click(cards.nth(i))
  else await keys(String(i+1))
  assert.equal(await cards.nth(i).getAttribute('aria-pressed'),'true')
 }
 try{
  const paid=await recruit(h,url,touch,id,guard,routes,skill)
  await deploy()
  await preview(false)
  for(const [i,[,cost]] of routes.entries()){
   await select(i)
   const short=price+cost-200
   assert.equal(await confirm.innerText(),short>0?'还差 '+short+' 灵露':'进化 · '+cost+' 灵露')
   assert.equal(await confirm.isDisabled(),short>0)
   if(!touch&&short>0)await keys('Enter')
   assert.equal(await energy(),String(200-price))
  }
  await click(button('关闭'))
  await click(button('回收'));await point(col,2)
  for(const [i,[name,cost,ultimate,period]] of routes.entries()){
   const boosted=i===0
   await deploy()
   await click(page.locator('.start'))
   if(boosted){
    assert.equal((await save()).kills,0)
    await click(page.locator('.speed'));await click(page.locator('.speed'))
    for(const name of ['冰凿','重甲契约']){
     const choice=page.locator('.boon').filter({hasText:name})
     await choice.waitFor({timeout:25000})
     await click(choice)
     await page.locator('.draft').waitFor({state:'detached'})
    }
    // Keep 3× through wave three, including the slow armoured enemies.
    // Return to 1× during the following intermission for the purchase checks.
    const offer=page.locator('.boon').filter({hasText:boon})
    await offer.waitFor({timeout:25000})
    assert.match(await page.locator('.draftLead').innerText(),/第 3 波已守住/)
    assert.match(await offer.innerText(),description)
    checkSkill(await hand.getAttribute('aria-description'),false)
    await click(offer)
    await page.locator('.draft').waitFor({state:'detached'})
    await click(page.locator('.speed'))
    assert.equal(await page.locator('.speed').innerText(),'1×')
    checkSkill(await hand.getAttribute('aria-description'),true)
    if(touch)await click(hand)
    else await hand.hover()
    checkSkill(await tip.innerText(),true)
    await checkReadout(page)
    if(touch)await keys('Escape')
    else await page.mouse.move(2,2)
    await point(col,2)
    checkSkill(await feedback.innerText(),true)
   }else await chooseBoon(page,!touch)
   // The lion may still need a bell payout after the first draft.
   await page.waitForFunction(cost=>Number(document.querySelector('.energy strong').textContent)>=cost,cost,{timeout:20000})
   await preview(boosted)
   await select(i)
   checkSkill(await panel.locator('.draftFooter').innerText(),boosted,i)
   const budget=Number(await panel.locator('.draftLead span').last().innerText())
   assert(budget>=cost)
   assert.match(await confirm.innerText(),new RegExp(cost+' 灵露'))
   assert(await confirm.isEnabled())
   if(touch){
    await page.setViewportSize({width:375,height:667})
    await page.locator('.portraitBattle[inert]').waitFor()
    assert.match(await panel.innerText(),new RegExp('第 '+(9-col)+' 行第 3 列'))
    assert.match(await cards.nth(1).innerText(),portrait[0])
    assert.match(await cards.nth(2).innerText(),portrait[1])
    await checkPanel(panel)
    await page.setViewportSize({width:568,height:320})
    await page.locator('.arena:not(.portraitBattle)').waitFor()
    await checkPanel(panel)
    assert.equal(await cards.nth(i).getAttribute('aria-pressed'),'true')
   }
   assert.equal(Number(await panel.locator('.draftLead span').last().innerText()),budget)
   // Capture the first HUD change made by the purchase itself. By the
   // time a tap returns, both bells can already have paid another 48 dew.
   const receipt=await page.locator('.energy strong').evaluateHandle(el=>{
    const result={}
    const observer=new MutationObserver(()=>{
     result.balance=Number(el.textContent)
     observer.disconnect()
    })
    observer.observe(el,{childList:true,characterData:true,subtree:true})
    return result
   })
   if(touch)await click(confirm)
   else await keys('Enter')
   await panel.waitFor({state:'detached'})
   const {balance}=await receipt.jsonValue()
   await receipt.dispose()
   assert.equal(balance,budget-cost,JSON.stringify({budget,cost,balance}))
   await inspect(col,2)
   const info=await feedback.innerText()
   checkSkill(info,boosted,i)
   assert(info.includes(name)&&info.includes(ultimate),info)
   await checkReadout(page)
   await open(col,2,guard)
   assert.equal(await panel.locator('.branch:disabled').count(),3)
   assert.equal(await cards.nth(i).getAttribute('aria-pressed'),'true')
   assert((await panel.innerText()).includes('蓄力 0 / '+period))
   await checkPanel(panel)
   await click(button('返回战场'))
   if(touch)await page.setViewportSize(viewport)
   else{
    await keys('r',...moves)
    assert((await tip.innerText()).includes('返还 '+Math.floor((price+cost)*.6)+' 灵露'))
    await keys('Escape')
   }
   await click(page.locator('.speed'));await click(page.locator('.speed'))
   for(let j=0;j<openingDrafts-(boosted?3:1);j++)await chooseBoon(page,!touch)
   const report=page.getByRole('dialog',{name:'守护成功'})
   await report.waitFor({timeout:30000})
   assert.match(await report.innerText(),new RegExp(guard+'进化\\s+1 次\\s+终技发动\\s+[1-9]\\d* 次'))
   await click(button('再来一局'))
   await page.locator('.start').waitFor()
  }
  await deploy()
  await preview(false)
  assert.equal(await panel.locator('.branch:enabled').count(),3)
  const saved=await save()
  assert.deepEqual(saved.team,paid.team)
  assert.equal(saved.wins,3)
  assert.deepEqual(errors,[])
  console.log(guard,boon,'recruitment, three paid paths, real income, finishers and restart passed',viewport)
 }finally{await page.close()}
}

// Use a separate new profile so the same starting coins cannot buy both
// recruits. Two genuine clears yield the draft stream for the third game.
export async function exerciseMine(browser,url,touch=false){
 const {viewport,page,errors,click,button,save,energy,panel,cards,confirm,tip,keys,point,open,inspect}=await evolutionHarness(browser,touch)
 const feedback=page.locator('.toast'),hand=button('部署赤伞菇')
 const routes=[
  ['熔核伞菇',85,'裂甲喷发','直击无视护盾与甲壳','180%'],
  ['织雾伞菇',80,'蔓延菌幕','再减速 3 秒','2.1 格'],
  ['飞星伞菇',95,'流火星径','点燃主目标 3 秒','沿途敌人']
 ]
 async function deploy(col){
  if(touch){await click(hand);await point(col,2)}
  else await keys('6',...Array(Math.abs(col-4)).fill(col>4?'ArrowRight':'ArrowLeft'),'Enter')
  assert.equal(await energy(),'150')
  await click(hand)
 }
 async function base(col,seconds){
  const pattern=new RegExp('定身 '+seconds+' 秒')
  await point(col,2)
  assert.match(await feedback.innerText(),pattern)
  await checkReadout(page)
  assert.match(await hand.getAttribute('aria-description'),pattern)
  if(touch)await click(hand)
  else await hand.hover()
  assert.match(await tip.innerText(),pattern)
  await checkReadout(page)
  if(touch)await keys('Escape')
  else await page.mouse.move(2,2)
 }
 async function preview(col,seconds){
  await open(col,2,'赤伞菇')
  assert(await confirm.isDisabled())
  const all=await panel.innerText()
  assert.match(all,/引爆后退场.*1\.48 格.*62%/)
  assert.doesNotMatch(all,/加射|蓄力|每 1 轮/)
  for(const [i,[name,cost,ultimate,passive,power]] of routes.entries()){
   const info=await cards.nth(i).innerText()
   for(const part of [name,String(cost),ultimate,'引爆时',passive,power,'定身 '+seconds+' 秒'])assert(info.includes(part),info)
  }
  await checkPanel(panel)
 }
 async function buy(i){
  if(touch)await click(cards.nth(i))
  else await keys(String(i+1))
  assert.match(await confirm.innerText(),new RegExp(routes[i][1]+' 灵露'))
  if(touch)await click(confirm)
  else await keys('Enter')
  await panel.waitFor({state:'detached'})
 }
 async function detail(col,i,seconds){
  await inspect(col,2)
  const text=await feedback.innerText(),[name,,ultimate,passive]=routes[i]
  for(const part of [name,passive,'定身 '+seconds+' 秒',ultimate])assert(text.includes(part),text)
  assert.doesNotMatch(text,/0\/1\b|蓄力/)
  await checkReadout(page)
 }
 async function fast(){
  await click(page.locator('.speed'));await click(page.locator('.speed'))
  assert.equal(await page.locator('.speed').innerText(),'3×')
 }
 async function finish(picks){
  for(let i=0;i<picks;i++)await chooseBoon(page,!touch)
  const report=page.getByRole('dialog',{name:'守护成功'})
  await report.waitFor({timeout:30000})
  assert.match(await report.innerText(),/赤伞菇进化\s+1 次\s+终技发动\s+1 次/)
  await click(button('再来一局'))
  await page.locator('.start').waitFor()
  assert.equal(await energy(),'200')
 }
 try{
  const paid=await recruit({page,click,button,save},url,touch,7,'赤伞菇',routes,/定身 2 秒/)
  for(const [i,[,cost]] of routes.entries()){
   await deploy(2)
   await base(2,2)
   await preview(2,2)
   if(touch){
    await page.setViewportSize({width:568,height:320})
    await checkPanel(panel)
   }
   await buy(i)
   assert.equal(await energy(),String(150-cost))
   await detail(2,i,2)
   await open(2,2,'赤伞菇')
   assert.equal(await panel.locator('.branch:disabled').count(),3)
   assert.equal(await cards.nth(i).getAttribute('aria-pressed'),'true')
   assert.match(await panel.innerText(),/已进化 · 引爆即施放终技/)
   await checkPanel(panel)
   await click(button('返回战场'))
   if(touch){await click(button('回收'));await point(2,2)}
   else{
    await keys('r','ArrowLeft','ArrowLeft')
    assert((await tip.innerText()).includes('返还 '+(50+cost)+' 灵露'))
    await keys('Enter')
   }
   assert.equal(await energy(),'200')
   if(touch)await page.setViewportSize(viewport)
  }
  for(const i of [0,1]){
   await deploy(6)
   await preview(6,2)
   await buy(i)
   await fast();await click(page.locator('.start'))
   await finish(openingDrafts)
  }
  assert.equal((await save()).kills,274)
  // The wave-one enemy is already past column 9. A base mine waits
  // there until wave two. Upgrade it during the actual intermission.
  await deploy(8)
  await base(8,2)
  await click(page.locator('.start'))
  const offer=page.locator('.boon').filter({hasText:'菌丝网'})
  await offer.waitFor({timeout:20000})
  assert.match(await offer.innerText(),/从 2 秒延长至 4 秒/)
  await click(offer)
  await page.locator('.draft').waitFor({state:'detached'})
  await base(8,4)
  await preview(8,4)
  await buy(2)
  await detail(8,2,4)
  await fast();await finish(openingDrafts-1)
  await deploy(2)
  await base(2,2)
  await preview(2,2)
  assert.equal(await panel.locator('.branch:enabled').count(),3)
  await click(button('关闭'))
  const saved=await save()
  assert.deepEqual(saved.team,paid.team)
  assert.equal(saved.wins,3)
  assert.deepEqual(errors,[])
  console.log('Mushroom recruitment, three paid evolutions, three single finishers, spore and restart passed',viewport)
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
  const {squadFor}=await import('/tests/battleActions.ts')
  const {evolutionIds,evolutions}=await import('/src/game/evolution.ts')
  const {worldX,worldY,BoardView}=await import('/src/art/board.ts')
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
  const recruitPrices=new Map([[6,100],[7,50],[8,175],[9,125],[10,125],[11,100],[20,125],[21,150]])
  const groups=new Map(),shapes=[],poses=[],motion=[],foamShots=[],detonations=[]
  const rabbitShots=[],clipped=[]
  function checkEdges(guard,id){
   for(let frame=0;frame<=10;frame++){
    const source=sprite(guard,false,frame,false,id)
    const w=guard>=8?source.width:160
    const pixels=guard>=8?source.getContext('2d').getImageData(0,0,w,w).data:raster(id,frame)
    let edge=0
    for(let i=0;i<w;i++)for(const p of [i,(w-1)*w+i,i*w,i*w+w-1]){
     if(pixels[4*p+3]>(guard>=8?40:160))edge++
    }
    if(edge>0)clipped.push([id??guard,frame,edge])
   }
  }
  checkEdges(8)
  checkEdges(9)
  checkEdges(10)
  checkEdges(11)
  for(const id of evolutionIds){
   const guard=evolutions[id].guard
   if(!groups.has(guard))groups.set(guard,[raster(undefined,0,false,guard)])
   const masks=groups.get(guard)
   if(guard>=1)checkEdges(guard,id)
   const idle=raster(id,0),attack=raster(id,4),cast=raster(id,7)
   for(const mask of masks)shapes.push(difference(mask,idle,true))
   masks.push(idle)
   poses.push([difference(idle,raster(id,1)),difference(idle,attack),difference(idle,raster(id,0,true)),
    difference(attack,cast),difference(cast,raster(id,8)),difference(raster(id,9),raster(id,10))])
   // 1-2 also covers both expensive recruits without altering the budget.
   const b=new Battle(campaign[guard>=8?1:0],squadFor(guard))
   const price=recruitPrices.get(guard),initial=b.energy
   if(price&&(b.at(2,2)||b.deploy(guard,2,2)||b.energy!==initial-price))throw Error('paid deployment failed '+id)
   const r=new Renderer(document.createElement('canvas'),b)
   const u=price?b.at(2,2):b.units.find(unit=>unit.id===guard&&!unit.tree)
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
   let fire,ultimate
   if(guard===7){
    // Let the real actor leave in a fixed step. Never manufacture a second
    // attack frame by leaving a dead mine in the battle or faking its charge.
    for(const ally of b.units)if(ally!==u)ally.timer=60
    const victim=b.spawn(0,2,3.2)
    victim.hp=victim.max=2000;victim.speed=0
    b.start();b.advance(.2)
    if(b.at(2,2)||u.casts!==1||b.ultimates!==1)throw Error('missing single detonation '+id)
    fire=draw(0)
    ultimate=draw(.17)
    const frozen=draw(0),follow=draw(.19),gone=draw(.2),stillGone=draw(.2)
    detonations.push([difference(ultimate,frozen),difference(ultimate,follow),difference(follow,gone),difference(gone,stillGone)])
   }else{
    u.action=.3;u.evolution.rounds=1
    fire=draw(0)
    u.evolution.rounds=evolutions[id].period
    ultimate=draw(0)
   }
   motion.push([difference(crouch,lift),difference(lift,rest),difference(base,rest),difference(fire,ultimate)])
   if(guard===6){
    // Fire from the paid cell and isolate the live projectile in the
    // effects-off renderer, with the same simulation time in both draws.
    for(const ally of b.units)ally.timer=60
    u.evolution.rounds=evolutions[id].period-1
    u.timer=0
    b.spawn(0,2,6.5)
    b.start();b.advance(.4)
    const shot=b.shots.find(s=>s.from===u)
    if(shot?.flight?.id!==id||!shot.flight.burst)throw Error('missing foam projectile '+id)
    const capture=()=>{
     r.draw(0,null,null,false)
     const d=r.canvas.width/1600
     return r.c.getImageData((worldX(shot.x)-32)*d,(worldY(shot.y)-42)*d,64*d,50*d).data
    }
    const fired=capture()
    b.shots.splice(b.shots.indexOf(shot),1)
    foamShots.push(difference(fired,capture()))
   }
   r.canvas.width=0;r.bg.width=0
  }
  // Compare each live shot with a draw at the same instant, with just the
  // projectile removed. The field stays upright in both orientations.
  for(const id of ['gale','kite','rime'])for(const portrait of [false,true]){
   const view=new BoardView(portrait)
   const b=new Battle({...campaign[1],tiles:[],waves:[[{id:0,row:0,at:90}]]},squadFor(9))
   b.enemies=[]
   if(b.deploy(9,2,2))throw Error('rabbit deployment')
   const u=b.at(2,2)
   if(b.evolve(u,id))throw Error('rabbit evolution '+id)
   const enemy=b.spawn(0,id==='kite'?0:2,8.5)
   enemy.speed=0
   const r=new Renderer(document.createElement('canvas'),b,view)
   u.evolution.rounds=evolutions[id].period-1
   b.start();b.advance(.5)
   const shot=b.shots[0]
   if(shot?.flight?.id!==id||!shot.flight.burst||shot.to!==enemy)throw Error('missing wind shot '+id)
   const {x,y}=view.point(shot.x,shot.y)
   const capture=()=>{
    r.draw(0,null,null,false)
    const scale=r.canvas.height/view.height
    return r.c.getImageData((x-32)*scale,(y-49)*scale,64*scale,64*scale).data
   }
   const fired=capture()
   if(difference(fired,capture()))throw Error('moving frozen projectile '+id)
   b.shots.pop()
   rabbitShots.push(difference(fired,capture()))
   r.canvas.width=0;r.bg.width=0
  }
  // Measure halfway along each lane, away from actors and HUD. An upright
  // sprite with a horizontal trail on a portrait board would fail this check.
  const lances=[]
  for(const [guard,foreign] of [[3,8],[8,3],[9,8],[9,4],[17,9],[10,8],[12,10],[18,10],[19,10],[11,8],[8,11],[10,11]]){
   const base=raster(undefined,0,false,guard)
   for(const id of evolutionIds.filter(id=>evolutions[id].guard===foreign))
    if(difference(base,raster(id,0,false,guard)))throw Error('foreign costume '+id+' on guard '+guard)
  }
  for(const id of [undefined,'royal','pinion','sunwheel']){
   for(const portrait of [false,true]){
    const view=new BoardView(portrait)
    const b=new Battle({...campaign[1],tiles:[],waves:[[{id:0,row:0,at:0},{id:0,row:0,at:90}]]},squadFor(8))
    b.enemies=[]
    if(b.deploy(8,4,2))throw Error('lion deployment')
    const u=b.at(4,2)
    if(id&&b.evolve(u,id))throw Error('lion evolution '+id)
    const r=new Renderer(document.createElement('canvas'),b,view)
    const lanes=[0,1,2,3,4]
    for(const row of lanes)b.spawn(0,row,8.5)
    b.spawn(0,2,.5)
    for(const e of b.enemies){e.speed=0;e.hp=e.max=5000}
    const draw=dt=>{
     r.draw(dt,null,null,false)
     const d=r.canvas.height/view.height
     return [...lanes,2].map((row,i)=>{
      const {x,y}=view.point(i<5?6.5:2.5,row)
      return r.c.getImageData((x-34)*d,(y-46)*d,68*d,68*d).data
     })
    }
    draw(0)
    b.start()
    const period=id?evolutions[id].period:1
    for(let n=1;n<=period;n++){
     b.advance(n===1?.2:u.cd)
     if(u.casts!==n)throw Error('missed lance '+id+' '+n)
     draw(0)
     if(n<period)draw(.4)
    }
    if(b.ultimates!==Number(!!id))throw Error('unexpected finisher '+id)
    const moving=draw(.12),paused=draw(0),cleared=draw(.4),rest=draw(.1)
    const visible=[]
    for(let i=0;i<moving.length;i++){
     if(difference(moving[i],paused[i])||difference(cleared[i],rest[i]))throw Error('unstable frozen or cleared trail '+id)
     if(difference(moving[i],cleared[i])>120)visible.push(i)
    }
    lances.push({id:id??'dawn',portrait,visible})
    r.canvas.width=0;r.bg.width=0
   }
  }
  // Isolate an actual cross-lane electrical strike halfway between the
  // two actors. Sample the last cast after the upgrade animation has ended.
  const pulses=[]
  for(const id of ['lodestar','dynamo','vortex'])for(const portrait of [false,true]){
   const view=new BoardView(portrait)
   const b=new Battle({...campaign[1],weather:0,tiles:[],waves:[[{id:0,row:0,at:90}]]},squadFor(10))
   b.enemies=[]
   if(b.deploy(10,4,2))throw Error('magnet deployment')
   const u=b.at(4,2)
   if(b.evolve(u,id))throw Error('magnet evolution '+id)
   const r=new Renderer(document.createElement('canvas'),b,view)
   const target=b.spawn(0,4,6.5)
   target.speed=0;target.hp=target.max=5000
   b.build.stacks.halo=1
   const sample=dt=>{
    r.draw(dt,null,null,false)
    const d=r.canvas.height/view.height
    const {x,y}=view.point(5.5,3)
    return r.c.getImageData((x-42)*d,(y-52)*d,84*d,80*d).data
   }
   sample(0);sample(.8)
   b.start()
   for(let n=1;n<=evolutions[id].period;n++){
    u.timer=0;b.advance(1/30)
    if(u.casts!==n)throw Error('missed pulse '+id)
    sample(0)
    const visible=sample(.11),paused=sample(0),moving=sample(.08),gone=sample(.4),clear=sample(.1)
    if(difference(visible,paused)||difference(gone,clear))throw Error('unstable pulse '+id)
    if(n===1||b.ultimates)pulses.push([id,portrait,n,difference(visible,gone),difference(visible,moving)])
   }
   if(b.ultimates!==1)throw Error('missing magnet finisher '+id)
   r.canvas.width=0;r.bg.width=0
  }
  // Measure the blade between the fighter and a stationary contact, in
  // both projections. Pausing must stop the slash even with effects off.
  const slashes=[]
  for(const id of [undefined,'cleave','blossom','grove'])for(const portrait of [false,true]){
   const view=new BoardView(portrait)
   const b=new Battle({...campaign[1],weather:0,tiles:[],waves:[[{id:0,row:0,at:90}]]},squadFor(11))
   b.enemies=[]
   b.terrain.stones=[]
   if(b.deploy(11,4,2))throw Error('blade deployment')
   const u=b.at(4,2)
   if(id&&b.evolve(u,id))throw Error('blade evolution '+id)
   const row=id==='cleave'?2:3,x=id==='cleave'?6.5:5.6
   const target=b.spawn(0,row,x)
   target.speed=0;target.hp=target.max=5000
   const r=new Renderer(document.createElement('canvas'),b,view)
   const sample=dt=>{
    r.draw(dt,null,null,false)
    const d=r.canvas.height/view.height
    const centre=view.point((4.5+x)/2,(2+row)/2)
    return r.c.getImageData((centre.x-34)*d,(centre.y-45)*d,68*d,76*d).data
   }
   sample(0);sample(.8);b.start()
   const period=id?evolutions[id].period:1
   for(let n=1;n<=period;n++){
    u.timer=0;b.advance(1/30)
    if(u.casts!==n)throw Error('missed slash '+id)
    sample(0)
    const visible=sample(.1),paused=sample(0),moving=sample(.08),gone=sample(.4),clear=sample(.1)
    if(difference(visible,paused)||difference(gone,clear))throw Error('unstable slash '+id)
    if(n===1||b.ultimates)slashes.push([id??'leaf',portrait,n,difference(visible,gone),difference(visible,moving)])
   }
   if(b.ultimates!==Number(!!id))throw Error('blade finisher '+id)
   r.canvas.width=0;r.bg.width=0
  }
  const b=new Battle(campaign[10],fresh())
  if(b.deploy(2,0,2))throw Error('escort deployment')
  const r=new Renderer(document.createElement('canvas'),b)
  const wall=b.at(0,2),tree=b.at(2,2)
  const tile=(u,sel=null)=>{
   r.draw(0,sel,null,false)
   const d=r.canvas.width/1600
   return r.c.getImageData((worldX(u.x)-55)*d,(worldY(2)-48)*d,110*d,96*d).data
  }
  const escort=difference(tile(tree),tile(tree,'evolve')),eligible=difference(tile(wall),tile(wall,'evolve'))
  b.evolve(wall,'bastion')
  const none=tile(wall)
  b.wallBlock(wall,1)
  const one=tile(wall)
  b.wallBlock(wall,1)
  const two=tile(wall)
  r.canvas.width=0;r.bg.width=0
  return {shapes,poses,motion,foamShots,rabbitShots,detonations,lances,pulses,slashes,clipped,escort,eligible,armour:[difference(none,one),difference(one,two)]}
 })
 assert.equal(data.poses.length,42)
 assert.equal(data.slashes.length,14)
 for(const slash of data.slashes)assert(slash[3]>100&&slash[4]>80,'invisible or static slash '+slash)
 assert.equal(data.lances.length,8)
 assert.equal(data.pulses.length,12)
 for(const pulse of data.pulses)assert(pulse[3]>120&&pulse[4]>80,'invisible or static pulse '+pulse)
 // Indices 0–4 are front lanes. Index 5 is the rear of the centre lane.
 for(const {id,portrait,visible} of data.lances)
  assert.deepEqual(visible,id==='pinion'?[0,1,2,3,4]:id==='sunwheel'?[2,5]:[2],id+' portrait='+portrait)
 assert.equal(data.detonations.length,3)
 for(const [frozen,follow,gone,cleared] of data.detonations){
  assert.equal(frozen,0,'detonation advanced while paused')
  assert(Math.min(follow,gone)>300,'no visible detonation with particles off')
  assert.equal(cleared,0,'detonation remained after the animation ended')
 }
 assert.equal(data.rabbitShots.length,6)
 assert(Math.min(...data.rabbitShots)>150,'wind shots invisible without particles')
 assert.equal(data.foamShots.length,3)
 assert(Math.min(...data.foamShots)>100,'foam shots invisible without particles')
 assert.equal(data.escort,0,'tree highlighted as an eligible wall')
 assert(data.eligible>100,'eligible wall missing highlight')
 assert(Math.min(...data.armour)>20,'tree armour invisible without particles')
 assert.deepEqual(data.clipped,[],JSON.stringify(data))
 assert(Math.min(...data.shapes)>300,JSON.stringify(data))
 assert(Math.min(...data.poses.flat())>120,JSON.stringify(data))
 assert(Math.min(...data.motion.flat())>300,JSON.stringify(data))
 console.log('Starter and recruited guard silhouettes, idle, attack, hit, skill and upgrade frames',data)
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
 await page.getByRole('button',{name:'活动与挑战'}).tap()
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
