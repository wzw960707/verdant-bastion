import {strict as assert} from 'node:assert'

// Profile kills affect only the independent draft stream. All actions, including
// accepting an offer and starting a fresh run, go through the actual controls.
export async function exerciseSkillText(browser,url,touch){
 const viewport=touch?{width:667,height:375}:{width:1280,height:720}
 const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?2:1})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.setDefaultTimeout(10000)
 const click=node=>touch?node.tap():node.click()
 const button=name=>page.getByRole('button',{name,exact:true})
 const hand=id=>page.locator('.hand .gcard').nth(id)
 const hint=page.locator('#fieldTip')
 async function point(col,row){
  const rect=await page.locator('.world').boundingBox()
  const x=rect.x+rect.width*(226+130*(col+.5))/1600,y=rect.y+rect.height*(151+114*(row+.5))/940
  if(touch)await page.touchscreen.tap(x,y)
  else await page.mouse.click(x,y)
 }
 async function check(id,boosted,warm=false){
  if(id===2){
   const percent=boosted?'85%':'60%'
   await click(button('回收'))
   assert((await hint.innerText()).includes(percent))
   await click(button('回收'))
   await click(page.locator(touch?'.battleHelp':'.guideLink'))
   assert((await page.locator('.guideBody').innerText()).includes('战斗返还 '+percent))
   await click(button('关闭'))
   return
  }
  const pattern=warm?(boosted?/邻格基础治疗 36/:/邻格基础治疗 16/):id===0?(boosted?/连射三箭/:/连射两箭/):(boosted?/产露 36/:/产露 24/)
  await point(id===0?2:0,id===0?0:1)
  assert.match(await page.locator('.toast').innerText(),pattern)
  if(touch)await click(hand(id))
  else await hand(id).hover()
  assert.match(await hint.innerText(),pattern)
  if(touch)await page.keyboard.press('Escape')
  else await page.mouse.move(2,2)
  if(id===1&&boosted){
   await click(button('进化'));await point(0,1)
   const panel=page.getByRole('dialog',{name:'日铃灵进化'})
   const amounts=warm?[[34,28],[24,36],[16,36]]:[[46,8],[36,16],[28,16]]
   for(const [i,[dew,heal]] of amounts.entries()){
    assert((await panel.locator('.branch').nth(i).innerText()).includes('产露 '+dew+'、治疗 '+heal))
   }
   await click(panel.locator('.branch').first())
   await click(panel.locator('.confirmEvolution'))
   if(await page.locator('.evolutionSkill[aria-pressed=true]').count())await click(button('进化'))
   await point(0,1)
   assert.match(await page.locator('.toast').innerText(),warm?/蜜穗金铃.*产露 34、治疗 28/:/蜜穗金铃.*产露 46、治疗 8/)
  }
 }
 async function deploy(){
  await click(hand(0))
  await point(2,0)
  assert.equal(await page.locator('.energy strong').innerText(),'125')
  assert.equal(await hand(0).getAttribute('aria-pressed'),'true')
  await click(hand(0)) // Leave placement mode to inspect a deployed guard.
 }
 try{
  await page.goto(url,{waitUntil:'networkidle'})
  await click(button('设置'))
  await click(page.locator('.switch').first())
  await click(button('关闭'))
  for(const [kills,name,id] of [[218,'三叶矢',0],[14,'采蜜',1],[49,'暖铃',1],[71,'惜苗',2]]){
   await page.evaluate(({kills,touch})=>{
    const key='verdant-bastion.v2',p=JSON.parse(localStorage.getItem(key))
    p.kills=kills;p.settings.effects=!touch
    localStorage.setItem(key,JSON.stringify(p))
   },{kills,touch})
   await page.reload({waitUntil:'networkidle'})
   await click(page.locator('.welcome button'))
   await click(page.locator(touch?'.chapter .mobileQuickAction':'.storyPage .details .gold'))
   await deploy()
   await check(id,false,name==='暖铃')
   await click(page.locator('.speed'))
   await click(page.locator('.speed'))
   await click(page.locator('.start'))
   const offer=page.locator('.boon').filter({hasText:name})
   await offer.waitFor({timeout:20000})
   await click(offer)
   await page.locator('.draft').waitFor({state:'detached'})
   await check(id,true,name==='暖铃')
   if(id!==2)await click(button('暂停'))
   await click(button('重新挑战'))
   await deploy()
   await check(id,false,name==='暖铃')
  }
  assert.deepEqual(errors,[])
  console.log('Skill text before, after and on restart passed',viewport)
 }finally{await page.close()}
}
