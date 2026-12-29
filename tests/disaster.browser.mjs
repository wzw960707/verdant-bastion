import {strict as assert} from 'node:assert'
import {boardGeometry} from './board.browser.mjs'

// Use the actual map preview, cards, canvas and combat clock. The first fog
// footprint is seeded and includes the owl in the centre lane.
export async function exerciseDisasters(browser,url){
 for(const touch of [false,true]){
  const viewport=touch?{width:390,height:844}:{width:1280,height:720}
  const p=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,deviceScaleFactor:1})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.setDefaultTimeout(12000)
  const click=el=>touch?el.tap():el.click()
  const hand=id=>p.locator('.hand .gcard').nth(id)
  const energy=()=>p.locator('.energy strong').innerText()
  try{
   await p.goto(url,{waitUntil:'networkidle'})
   await click(p.locator('.welcome button'))
   const info=p.locator('.storyPage .themeInfo')
   assert.match(await info.innerText(),/沼泽毒雾[\s\S]*契合元素[\s\S]*森[\s\S]*烬[\s\S]*10% 攻击力/)
   await click(p.locator(touch?'.chapter .mobileQuickAction':'.storyPage .details .gold'))
   await p.locator('.world').waitFor()
   const {cells}=await boardGeometry(p)
   const point=async(col,row)=>{
    const [x,y]=cells[row*9+col]
    await (touch?p.touchscreen.tap(x,y):p.mouse.click(x,y))
   }
   assert.match(await hand(0).innerText(),/森 100%/)
   assert.match(await hand(5).locator('.weak').innerText(),/雷 10%/)
   assert.match(await hand(5).getAttribute('aria-description'),/不契合.*攻击仅 10%/)
   await click(hand(5))
   assert.match(await p.locator('#fieldTip').innerText(),/攻击仅 10%/)
   await click(hand(5))
   await point(7,0)
   assert.match(await p.locator('.fieldReadout .toast').innerText(),/角团/)
   await click(hand(2))
   if(!touch){
    await p.mouse.move(...cells[7])
    await p.locator('.fieldTip').filter({hasText:'可与敌人同格部署'}).waitFor()
   }
   await point(7,0)
   assert.equal(await energy(),'100')
   await click(hand(0));await point(7,0)
   assert.equal(await p.locator('.fieldReadout .toast').innerText(),'此处已有守卫')
   assert.equal(await energy(),'100')
   await click(p.getByRole('button',{name:'回收',exact:true}));await point(7,0)
   assert.equal(await energy(),'200')
   await click(p.locator('.start'))
   await p.locator('.wave.danger').waitFor()
   assert.match(await p.locator('.waveText').innerText(),/沼泽毒雾\s*[1-3]s/)
   await point(1,2)
   const feedback=p.locator('.fieldReadout .toast')
   assert.match(await feedback.innerText(),/星咒鸮 · 165\/165.*沼泽毒雾预警.*攻击仅 10%/)
   await p.locator('.wave.danger').waitFor({state:'detached'})
   await feedback.filter({hasText:'中毒'}).waitFor()
   const after=await feedback.innerText()
   assert(Number(after.match(/(\d+)\/165/)[1])<165,after)
   if(!touch)await checkDisasterArt(p)
   assert.deepEqual(errors,[])
   console.log('Theme intel, enemy deployment, allied exclusion, warning and hit passed',viewport)
  }finally{await p.close()}
 }
}

// Compare the same frame with and without the forecast. The offscreen
// renderer uses the production projection and the low-effects setting.
async function checkDisasterArt(page){
 const result=await page.evaluate(async()=>{
  const {Battle}=await import('/src/game/battle.ts')
  const {campaign}=await import('/src/game/levels.ts')
  const {fresh}=await import('/src/game/profile.ts')
  const {Renderer}=await import('/src/art/render.ts')
  const {BoardView}=await import('/src/art/board.ts')
  const rows=[]
  for(const portrait of [false,true])for(let chapter=0;chapter<6;chapter++){
   const b=new Battle({...campaign[chapter*8+1],goal:0,weather:0,mod:0,terrain:0,tiles:[],
    waves:[[{id:0,row:4,at:0},{id:0,row:4,at:500}]]},fresh())
   b.enemies=[]
   if(b.deploy(0,4,2))throw Error('cannot place test guard')
   const view=new BoardView(portrait)
   const r=new Renderer(document.createElement('canvas'),b,view)
   b.start()
   const read=(col,row)=>{
    const point=view.point(col+.5,row)
    const sx=r.canvas.width/view.width,sy=r.canvas.height/view.height
    return r.c.getImageData(point.x*sx-40,point.y*sy-40,80,80).data
   }
   function compare(key){
    r.draw(0,null,null,false)
    const a=read(4,2),far=read(0,0)
    const state=b.disaster[key]
    b.disaster[key]=undefined
    r.draw(0,null,null,false)
    b.disaster[key]=state
    const z=read(4,2),farAfter=read(0,0)
    if(far.some((v,i)=>v!==farAfter[i]))throw Error(key+' affected a distant cell')
    let count=0
    for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-z[i])+Math.abs(a[i+1]-z[i+1])+Math.abs(a[i+2]-z[i+2])>20)count++
    return count
   }
   b.advance(3)
   const warning=compare('warning')
   b.advance(3)
   rows.push({portrait,kind:b.disaster.theme.kind,warning,hit:compare('impact')})
  }
  return rows
 })
 assert.equal(result.length,12)
 for(const r of result)assert(r.warning>150&&r.hit>150,JSON.stringify(r))
}
