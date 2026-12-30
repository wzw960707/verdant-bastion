// Run with node tests/supplies.browser.mjs. Only this browser context's
// local save is used, starting from a funded three-slot v4 inventory.
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
import {createServer} from 'vite'

const server=await createServer({server:{host:'127.0.0.1',port:5247,hmr:false,watch:null}})
const errors=[]
let browser

async function checkCards(page,selector,count){
 const cards=page.locator(selector)
 assert.equal(await cards.count(),count)
 const issues=await cards.evaluateAll(async cards=>{
  await document.fonts.ready
  const problems=[]
  for(const card of cards){
   const rect=card.getBoundingClientRect()
   const blocks=[...card.children].map(el=>el.getBoundingClientRect())
   const clipped=blocks.some(r=>r.left<rect.left-1||r.right>rect.right+1||r.top<rect.top-1||r.bottom>rect.bottom+1)
   const overlap=blocks.some((a,i)=>blocks.slice(i+1).some(b=>
    Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1))
   if(clipped||overlap||card.scrollWidth>card.clientWidth+1)problems.push([card.innerText,clipped,overlap])
  }
  return problems
 })
 assert.deepEqual(issues,[])
}

async function exercise(width,height){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<1100})
 page.setDefaultTimeout(12000)
 page.on('pageerror',error=>errors.push(error.message))
 const button=name=>page.getByRole('button',{name,exact:true})
 await page.goto(server.resolvedUrls.local[0])
 const {key,items}=await page.evaluate(async()=>{
  const {fresh,KEY,rollover}=await import('/src/game/profile.ts')
  const {goods}=await import('/src/game/content.ts')
  const items=goods.slice(3)
  const coins=items.reduce((n,item)=>n+item.price,0)
  localStorage.setItem(KEY,JSON.stringify({...rollover(fresh()),v:4,coins,bag:[2,1,2]}))
  return {key:KEY,items}
 })
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 await page.reload()
 await button('家园与补给').click()
 await button('林间商店').click()
 await checkCards(page,'.supplies .ware',8)
 if(width>=1100)assert(await page.locator('.store').evaluate(el=>el.scrollHeight<=el.clientHeight))
 const icons=await page.locator('.supplies .ware>.icon').evaluateAll(canvases=>canvases.map(c=>{
  const {width:w,height:h}=c
  const data=c.getContext('2d').getImageData(0,0,w,h).data
  let pixels=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=data[(y*w+x)*4+3]
   if(a&&(x===0||y===0||x===w-1||y===h-1))return 'clipped'
   if(a>100)pixels++
  }
  return pixels>w*h*.08?'ok':'blank'
 }))
 assert.deepEqual(icons,Array(8).fill('ok'))
 for(const {name,price} of items)await button('购买'+name+'，'+price+' 金币').click()
 const purchased=await saved()
 assert.equal(purchased.coins,0)
 assert.deepEqual(purchased.bag,[2,1,2,1,1,1,1,1])
 await button('查看背包').click()
 await checkCards(page,'.supplies .ware',8)
 await page.locator('.supplies .ware').filter({hasText:'灵露涌泉'}).getByRole('button').click()
 await page.locator(height>width?'.chapter .mobileQuickAction':'.storyPage .details .gold').click()
 const open=()=>button('战斗背包').click()
 await open()
 await checkCards(page,'.battleSupplies .listItem',7)
 assert.equal(await page.getByText('月华肥',{exact:false}).count(),0)
 assert(await button('树心果，树心已满').isDisabled())
 for(const {name} of items){
  await button('使用'+name).click()
  await open()
  assert(await page.locator('.battleSupplies .listItem').filter({hasText:name}).getByRole('button').isDisabled())
 }
 assert.deepEqual((await saved()).bag,[2,1,2,0,0,0,0,0])
 assert(await button('灵露涌泉，剩余 15 秒').isDisabled())
 await button('关闭').click()
 await page.locator('.start').click()
 await open()
 await button('使用星露瓶').click()
 await page.reload()
 await button('家园与补给').click()
 await button('背包').click()
 assert.deepEqual((await saved()).bag,[1,1,2,0,0,0,0,0])
 assert.equal(await page.locator('.supplies .ware').filter({hasText:'去购买'}).count(),5)
 await page.close()
 console.log(width+'×'+height+' shop, bag, battle and reload passed')
}

try{
 await server.listen()
 browser=await chromium.launch()
 for(const [width,height] of [[1600,940],[390,844],[667,375],[320,568]])await exercise(width,height)
 assert.deepEqual(errors,[])
}finally{
 await browser?.close()
 await server.close()
}
