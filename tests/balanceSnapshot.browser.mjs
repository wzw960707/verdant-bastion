// Run with node tests/balanceSnapshot.browser.mjs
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
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,
   permissions:['clipboard-read','clipboard-write'],reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const button=name=>page.getByRole('button',{name,exact:true})
  const click=el=>touch?el.tap():el.click()
  const field=page.getByRole('textbox',{name:'平衡快照 JSON'})
  const settings=page.getByRole('dialog',{name:'游戏设置'})
  const copy=button('一键复制')
  async function open(){
   await click(button('设置'))
   await click(button('调试信息 / 导出平衡快照'))
   await field.waitFor()
   assert(await field.evaluate(el=>{
    el.scrollTop=el.scrollHeight
    return el.readOnly&&el.scrollTop>0&&el.scrollWidth<=el.clientWidth+1
   }))
   for(const control of [copy,button('关闭'),button('返回设置')]){
    assert(await control.evaluate(el=>{
     const r=el.getBoundingClientRect()
     return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
      el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }))
   }
   return JSON.parse(await field.inputValue())
  }
  await page.goto(server.resolvedUrls.local[0])
  const home=await open()
  assert.equal(home.battle,null)
  assert.equal(home.team.length,6)
  await click(copy)
  await page.getByText('已复制完整 JSON 快照').waitFor()
  assert(await field.evaluate(async el=>await navigator.clipboard.readText()===el.value))
  // Losing focus on copy used to let the app-level Escape handler close both dialogs.
  await page.keyboard.press('Escape')
  await settings.waitFor()
  await click(button('关闭'))

  await click(page.getByRole('button',{name:'经典战役 48 关'}).first())
  await click(page.locator(height>width?'.chapter .mobileQuickAction':'.storyPage .details .gold'))
  const ready=await open()
  assert.equal(ready.battle.phase,'ready')
  assert.equal(ready.battle.wave,1)
  await click(button('返回设置'))
  await click(button('关闭'))
  await click(page.locator('.start'))
  await page.locator('.start').waitFor({state:'hidden'})
  const paused=await open()
  assert.equal(paused.battle.phase,'pause')
  assert.equal(paused.battle.level.key,ready.battle.level.key)

  // Force both copy paths to fail. The user can still copy the exact preview.
  await page.evaluate(()=>{
   Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(Error('denied'))}})
   document.execCommand=()=>false
  })
  await click(copy)
  await page.getByText(/已选中全文/).waitFor()
  assert(await field.evaluate(el=>el.selectionStart===0&&el.selectionEnd===el.value.length))
  await click(button('关闭'))
  await settings.waitFor()
  await click(button('关闭'))
  await page.getByRole('dialog',{name:'战斗暂停'}).waitFor()
  assert.deepEqual(errors,[])
  await page.close()
  console.log(width+'×'+height+' 平衡快照通过')
 }
}finally{
 await browser?.close()
 await server.close()
}
