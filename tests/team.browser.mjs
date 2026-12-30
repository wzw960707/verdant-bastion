// Run with node tests/team.browser.mjs
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
import {createServer} from 'vite'

const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
let browser
try{
 await server.listen()
 browser=await chromium.launch()
 for(const [width,height] of [[1280,720],[390,844],[667,375]]){
  const touch=width<1100
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
  page.setDefaultTimeout(10000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  const button=name=>page.getByRole('button',{name,exact:true})
  const click=el=>touch?el.tap():el.click()
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('verdant-bastion.v2')))
  const locked=page.locator('.teamLine button[aria-haspopup]')
  const confirm=page.locator('.slotPurchase button')
  const cards=page.locator('.hand .gcard')
  async function battle(size){
   await click(button('继续冒险'))
   await click(page.locator('.storyPage .levelStart'))
   await cards.first().waitFor()
   assert.equal(await cards.count(),size)
   assert.equal(await page.locator('.hand .lockedSlot').count(),6-size)
   await page.keyboard.press(String(size))
   await page.keyboard.press(String(size+1))
   assert.equal(await cards.nth(size-1).getAttribute('aria-pressed'),'true')
  }
  await page.goto(server.resolvedUrls.local[0])
  await button('守卫殿堂').waitFor()
  assert.equal(await page.locator('.party .portrait').count(),2)
  await battle(2)
  await page.reload()
  await click(button('守卫殿堂'))
  assert.equal(await locked.count(),4)
  assert.equal(await locked.nth(1).isDisabled(),true)
  await click(locked.first())
  assert.equal(await confirm.isDisabled(),true)
  await page.getByText(/还差 5 晶石。/).waitFor()
  await click(button('关闭'))
  await click(page.locator('.rosterGrid .gcard').nth(3))
  await click(button('替换出战'))
  assert.equal(await page.locator('.swaps .gcard').count(),2)
  await click(page.locator('.swaps .gcard').last())
  const swapped=await read()
  assert.deepEqual(swapped.team,[0,3])
  assert.equal(swapped.gems,35)
  // Fund the four purchases without changing the lineup or capacity.
  await page.evaluate(p=>localStorage.setItem('verdant-bastion.v2',JSON.stringify({...p,gems:310})),swapped)
  await page.reload()
  await click(button('守卫殿堂'))
  const team=[0,3]
  let balance=310
  for(const [id,name,cost] of [[4,'霜翼龙',40],[1,'日铃灵',60],[5,'星咒鸮',90],[2,'岩木卫',120]]){
   await click(locked.first())
   await click(button(name))
   assert.equal((await read()).gems,balance)
   await click(confirm)
   team.push(id)
   balance-=cost
   const p=await read()
   assert.deepEqual(p.team,team)
   assert.equal(p.teamSlots,team.length)
   assert.equal(p.gems,balance)
   assert.equal(await locked.count(),6-team.length)
  }
  await page.reload()
  await battle(6)
  assert.deepEqual(await cards.locator('b').allTextContents().then(labels=>labels.map(label=>label.slice(-3))),
   ['芽弓手','焰尾狐','霜翼龙','日铃灵','星咒鸮','岩木卫'])
  assert.deepEqual(errors,[])
  console.log(width+'×'+height+' 编队、解锁、持久化与战斗快捷键通过')
  await page.close()
 }
}finally{
 await browser?.close()
 await server.close()
}
