// Run with node tests/relics.browser.mjs. Each viewport uses a fresh local save.
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {openHubPage} from './hub.browser.mjs'

const server=await createServer({server:{host:'127.0.0.1',port:5263,hmr:false,watch:null}})
let browser

async function checkLayout(root){
 const issues=await root.evaluate(async el=>{
  await document.fonts.ready
  const errors=[]
  for(const node of [el,...el.querySelectorAll('*')]){
   if(node.clientWidth&&node.scrollWidth>node.clientWidth+1)
    errors.push(node.className+' overflow '+node.scrollWidth+' > '+node.clientWidth)
  }
  for(const card of el.querySelectorAll('.ware,.relicBuy')){
   const rect=card.getBoundingClientRect()
   const children=[...card.children].map(c=>c.getBoundingClientRect())
   if(children.some(c=>c.left<rect.left-1||c.right>rect.right+1||c.top<rect.top-1||c.bottom>rect.bottom+1))
    errors.push(card.innerText+' clipped')
   if(children.some((a,i)=>children.slice(i+1).some(b=>
    Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)))
    errors.push(card.innerText+' overlap')
  }
  return errors
 })
 assert.deepEqual(issues,[])
}

async function exercise(width,height){
 const touch=width<1100
 const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(15000)
 const button=name=>page.getByRole('button',{name,exact:true})
 const shelf=page.locator('.store')
 const codex=page.locator('.relic-codex')
 const choose=page.getByRole('combobox',{name:'圣物套装'})
 try{
  await page.goto(server.resolvedUrls.local[0])
  const key=await page.evaluate(async()=>{
   const {fresh,KEY,rollover}=await import('/src/game/profile.ts')
   const p=rollover(fresh())
   p.coins=1000
   p.gems=18
   p.baseLevels.workshop=1
   localStorage.setItem(KEY,JSON.stringify(p))
   return KEY
  })
  const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
  await page.reload()
  await openHubPage(page,'林间商店')
  await button('圣物').click()
  assert.equal(await choose.locator('option').count(),12)
  assert.match(await shelf.innerText(),/晶石余额 18/)
  if(width>=1100){
   for(const option of await choose.locator('option').evaluateAll(nodes=>nodes.map(n=>n.value))){
    await choose.selectOption(option)
    assert.equal(await shelf.locator('.relicBuy').count(),7)
    assert(await shelf.evaluate(el=>el.scrollHeight<=el.clientHeight+1))
    await checkLayout(shelf)
   }
   await choose.selectOption('oath')
  }
  await checkLayout(shelf)
  await button('购买破晓号角，291 金币 + 6 晶石').click()
  assert.match(await shelf.innerText(),/晶石余额 12/)
  const order=await saved()
  assert.deepEqual([order.coins,order.gems,order.relicState.bag['watch-horn']],[709,12,1])
  await button('查看背包').click()
  await button('圣物').click()
  await shelf.locator('.ware').filter({hasText:'破晓号角'}).getByRole('button',{name:'前往装备'}).click()
  await codex.locator('.rc-feature h3').waitFor()
  assert.equal(await codex.locator('h3').innerText(),'破晓号角')
  await button('装备').click()
  assert.equal((await saved()).relicState.equipment[0],'watch-horn')
  await button('长夏王冠').click()
  assert.match(await codex.locator('.rc-wallet').innerText(),/12 晶石/)
  await checkLayout(codex)
  await button('购买长夏王冠，408 金币 + 12 晶石').click()
  assert.match(await codex.locator('.rc-wallet').innerText(),/0 晶石/)
  assert(await codex.locator('.rc-buy').isDisabled())
  assert.match(await codex.locator('.rc-buy').innerText(),/还差 107 金币、12 晶石/)
  await checkLayout(codex)
  await codex.locator('.rc-guards button').nth(1).click()
  await button('装备').click()
  assert.match(await codex.locator('.rc-group').innerText(),/出战 2 件/)
  await page.reload()
  await openHubPage(page,'遗物图鉴')
  await codex.locator('.rc-card').filter({hasText:'破晓号角'}).click()
  assert(await codex.locator('.rc-buy').isDisabled())
  assert.match(await codex.locator('.rc-buy').innerText(),/还差 6 晶石/)
  const restored=await saved()
  assert.deepEqual([restored.coins,restored.gems],[301,0])
  assert.deepEqual(restored.relicState.equipment.slice(0,2),['watch-horn','summer-diadem'])
  await button('返回').click()
  await openHubPage(page,'林间商店')
  await button('圣物').click()
  await choose.selectOption('awakening')
  assert(await button('购买千梦面具，291 金币 + 6 晶石，还差 6 晶石').isDisabled())
  await checkLayout(shelf)
  await button('购买蝉蜕，136 金币').click()
  const low=await saved()
  assert.deepEqual([low.coins,low.gems,low.relicState.bag.molt],[165,0,1])
  assert.deepEqual(errors,[])
  console.log(width+'×'+height+' shop, codex, equipment and reload passed')
 }finally{await page.close()}
}

try{
 await server.listen()
 browser=await chromium.launch()
 for(const [width,height] of [[1600,940],[390,844],[667,375],[320,568]])await exercise(width,height)
}finally{
 await browser?.close()
 await server.close()
}
