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
  const rows=new Map()
  for(const card of el.querySelectorAll('.rc-card')){
   if(!card.clientWidth)continue
   const y=card.getBoundingClientRect().top
   const art=card.querySelector('.rc-art').getBoundingClientRect().top
   if(rows.has(y)&&Math.abs(rows.get(y)-art)>1)errors.push(card.innerText+' misaligned')
   rows.set(y,art)
  }
  for(const card of el.querySelectorAll('.ware,.relicBuy,.rc-head')){
   const rect=card.getBoundingClientRect()
   const children=[...card.children].map(c=>c.getBoundingClientRect()).filter(r=>r.width&&r.height)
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
 const choose=page.getByRole('combobox',{name:'秘宝套装'})
 async function checkBalances(coins,gems){
  const wallet=page.locator('.top .currencies')
  assert.equal(await wallet.getByRole('group',{name:'金币余额'}).innerText(),String(coins))
  assert.equal(await wallet.getByRole('group',{name:'晶石余额'}).innerText(),String(gems))
  assert.equal(await page.locator('.page .currencies,.rc-wallet,.relicToolbar .icon,.rc-head .icon').count(),0)
  assert.doesNotMatch(await page.locator('.relicToolbar,.rc-head').innerText(),/余额/)
 }
 async function checkPriceIcons(buy,count){
  // Compare the rendered price art to the corresponding icons in the top bar.
  const matches=await buy.locator('canvas').evaluateAll(nodes=>{
   const wallet=document.querySelectorAll('.top .currencies canvas')
   return nodes.map((node,i)=>node.toDataURL()===wallet[i].toDataURL())
  })
  assert.deepEqual(matches,Array(count).fill(true))
 }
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
  await button('星辉秘宝').click()
  assert.equal(await choose.locator('option').count(),12)
  await checkBalances(1000,18)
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
  const horn=button('购买破晓号角，291 金币 + 6 晶石')
  await checkPriceIcons(horn,2)
  await horn.click()
  await checkBalances(709,12)
  const order=await saved()
  assert.deepEqual([order.coins,order.gems,order.relicState.bag['watch-horn']],[709,12,1])
  await button('查看背包').click()
  await button('星辉秘宝').click()
  await checkBalances(709,12)
  await shelf.locator('.ware').filter({hasText:'破晓号角'}).getByRole('button',{name:'前往装备'}).click()
  await codex.locator('.rc-feature h3').waitFor()
  assert.equal(await page.locator('.top h2').innerText(),'秘宝阁')
  assert.equal(await codex.locator('.rc-head h2').innerText(),'星辉秘宝')
  assert.equal(await codex.locator('h3').innerText(),'破晓号角')
  await button('装备').click()
  assert.equal((await saved()).relicState.equipment[0],'watch-horn')
  await button('长夏王冠').click()
  await checkBalances(709,12)
  await checkPriceIcons(codex.locator('.rc-buy'),2)
  await checkLayout(codex)
  await button('购买长夏王冠，408 金币 + 12 晶石').click()
  await checkBalances(301,0)
  assert(await codex.locator('.rc-buy').isDisabled())
  assert.match(await codex.locator('.rc-buy').innerText(),/还差 107 金币、12 晶石/)
  await checkLayout(codex)
  await codex.locator('.rc-guards button').nth(1).click()
  await button('装备').click()
  assert.match(await codex.locator('.rc-group').innerText(),/出战 2 件/)
  await page.reload()
  await openHubPage(page,'秘宝阁')
  await checkBalances(301,0)
  await checkLayout(codex)
  await button('套装 1/12').click()
  assert.equal(await codex.locator('.rc-set').count(),12)
  await checkLayout(codex)
  await button('单件').click()
  await codex.locator('.rc-card').filter({hasText:'破晓号角'}).click()
  assert(await codex.locator('.rc-buy').isDisabled())
  assert.match(await codex.locator('.rc-buy').innerText(),/还差 6 晶石/)
  const restored=await saved()
  assert.deepEqual([restored.coins,restored.gems],[301,0])
  assert.deepEqual(restored.relicState.equipment.slice(0,2),['watch-horn','summer-diadem'])
  await button('返回').click()
  await openHubPage(page,'林间商店')
  await button('星辉秘宝').click()
  await choose.selectOption('awakening')
  assert(await button('购买千梦面具，291 金币 + 6 晶石，还差 6 晶石').isDisabled())
  await checkLayout(shelf)
  const molt=button('购买蝉蜕，136 金币')
  await checkPriceIcons(molt,1)
  await molt.click()
  await checkBalances(165,0)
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
