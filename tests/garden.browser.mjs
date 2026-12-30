// Run with node tests/garden.browser.mjs. Only the isolated browser context
// has its clock advanced. Animation frames still use real elapsed time.
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
import {createServer} from 'vite'

const server=await createServer({server:{host:'127.0.0.1',port:5277,hmr:false,watch:null}})
let browser
try{
 await server.listen()
 browser=await chromium.launch()
 const page=await browser.newPage({viewport:{width:1600,height:940},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const button=name=>page.getByRole('button',{name,exact:true})
 const beds=page.locator('.plot')
 const start=Date.UTC(2027,3,10,12)
 const advance=async seconds=>{
  await page.clock.setFixedTime(new Date(start+seconds*1000))
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
 }
 await advance(0)
 await page.goto(server.resolvedUrls.local[0])
 const key=await page.evaluate(async()=>(await import('/src/game/profile.ts')).KEY)
 const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
 const open=async()=>{await button('家园与补给').click();await button('温室').click();await beds.first().waitFor()}
 const expand=page.getByRole('button',{name:/^扩建花圃/})
 const order=page.getByRole('dialog',{name:'扩建花圃'})
 const confirm=order.getByRole('button',{name:/^确认扩建/})
 await open()
 await expand.click()
 assert.match(await order.innerText(),/还差 25 晶石/)
 assert(await confirm.isDisabled())
 await page.keyboard.press('Escape')
 assert.equal(await beds.count(),3)
 await page.getByRole('button',{name:/一键播种/}).click()
 const before=await saved()
 const tools=['water','feed','spray']
 const lit=()=>page.locator('.careTools [data-tool]:enabled').evaluateAll(nodes=>nodes.map(n=>n.dataset.tool))
 assert.deepEqual((await lit()).sort(),[...tools].sort())
 await advance(30)
 assert.equal((await lit()).length,6)
 await advance(1080)
 assert.equal((await lit()).length,9)
 await page.evaluate(()=>document.fonts.ready)
 const checkLayout=async surface=>{
  for(const [width,height] of [[1600,940],[1100,650],[390,844],[320,640],[667,375],[844,390],[768,1024]]){
   await page.setViewportSize({width,height})
   const layout=await surface.evaluate(async root=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const problems=[]
    if(innerWidth>=1100&&root.scrollHeight>root.clientHeight+1)problems.push(['vertical overflow',root.scrollHeight-root.clientHeight])
    for(const node of [root,...root.querySelectorAll('*')]){
     if(node.clientWidth&&node.scrollWidth>node.clientWidth+1)problems.push([node.className,node.scrollWidth-node.clientWidth])
     if(node.matches('button')){
      const rect=node.getBoundingClientRect()
      if(rect.width<36||rect.height<36)problems.push([node.textContent,rect.width,rect.height])
     }
    }
    return problems
   })
   assert.deepEqual(layout,[],width+'px '+JSON.stringify(layout))
  }
 }
 await checkLayout(page.locator('.garden'))
 await page.setViewportSize({width:390,height:844})
 const first=beds.first()
 for(const name of ['浇水','施肥','杀虫']){
  await first.getByRole('button',{name,exact:true}).tap()
  await page.waitForFunction(()=>{
   const c=document.querySelector('.gardenFx')
   return c&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0)
  })
  assert(await button('已'+name).isDisabled())
  if(name==='施肥')assert.equal(await first.locator('.plotYield').textContent(),'×8')
 }
 assert.equal(await first.locator('.plotYield').textContent(),'×10')
 assert.equal(await first.getByRole('timer').textContent(),'03:00')
 const tended=await saved()
 assert.deepEqual(tended.plots[0].care,{water:true,feed:true,spray:true})
 assert.deepEqual(tended.bag,before.bag)
 assert.equal(tended.harvest,before.harvest)
 await page.reload()
 await open()
 assert.equal(await first.locator('[data-done=true]').count(),3)
 await advance(1260)
 await first.getByRole('button',{name:'收获',exact:true}).tap()
 assert.equal(await first.locator('.harvestGain').textContent(),'+10')
 assert.equal((await saved()).coins,before.coins+10)
 await page.emulateMedia({reducedMotion:'reduce'})
 await beds.nth(1).getByRole('button',{name:'杀虫',exact:true}).tap()
 assert.equal(await beds.nth(1).locator('.gardenFx').count(),0)
 await beds.nth(1).getByRole('button',{name:'用月华肥催熟并收获'}).tap()
 assert.equal((await saved()).bag[2],before.bag[2]-1)
 await advance(1800)
 await page.getByRole('button',{name:/一键收获/}).click()
 const after=await saved()
 assert.equal(after.coins,before.coins+26)
 assert.equal(after.harvest,before.harvest+3)
 assert.deepEqual(after.plots,[null,null,null])

 // Open a funded v7 garden. Only the confirmation may change the save.
 const legacy={...after,v:7,gems:180}
 delete legacy.gardenLevel
 legacy.plots[0]={crop:1,time:start+1800000,care:{water:true,feed:false,spray:false}}
 await page.evaluate(({key,legacy})=>localStorage.setItem(key,JSON.stringify(legacy)),{key,legacy})
 await page.reload()
 await open()
 await expand.click()
 await checkLayout(order)
 await button('取消').click()
 assert.deepEqual(await saved(),legacy)
 for(const [from,to,price] of [[3,6,60],[6,9,120]]){
  const prior=await saved()
  await expand.click()
  assert((await order.innerText()).includes('花圃上限 '+from+' → '+to))
  assert((await confirm.textContent()).includes(price+' 晶石'))
  await confirm.click()
  const purchased=await saved()
  assert.equal(purchased.gems,prior.gems-price)
  assert.deepEqual(purchased.plots,[...prior.plots,null,null,null])
  assert.equal(await beds.count(),to)
  await page.reload()
  await open()
  assert.equal(await beds.count(),to)
  assert.equal(await beds.first().locator('[data-done=true]').count(),1)
  if(to===6)await checkLayout(page.locator('.garden'))
 }
 assert.equal(await expand.count(),0)
 assert.match(await page.locator('.gardenCapacity').innerText(),/已满级/)
 await page.getByRole('button',{name:/幻晶蕨/}).click()
 await page.getByRole('button',{name:/一键播种/}).tap()
 await advance(1800+21600*.6)
 assert.equal(await page.getByRole('timer').count(),9)
 await checkLayout(page.locator('.garden'))
 await beds.last().getByRole('button',{name:'施肥',exact:true}).tap()
 assert.equal((await saved()).plots[8].care.feed,true)
 await advance(1800+21600)
 await page.getByRole('button',{name:/一键收获/}).tap()
 const final=await saved()
 assert.equal(final.gems,9)
 assert.equal(final.harvest,after.harvest+9)
 assert.deepEqual(final.plots,Array(9).fill(null))
 assert.deepEqual(errors,[])
 console.log('Garden passed: 7 viewports, care, harvests, v7 migration, cancellation, both expansions and reload')
}finally{
 await browser?.close()
 await server.close()
}
