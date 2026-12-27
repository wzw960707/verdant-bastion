import {spawn} from 'node:child_process'
import {chromium} from 'playwright'

const root=new URL('../',import.meta.url).pathname
const port=5173
const url=`http://127.0.0.1:${port}/`
const server=spawn('npm',['run','dev','--','--host','127.0.0.1','--port',String(port)],{cwd:root,stdio:['ignore','pipe','pipe'],detached:true})
let serverLog=''
server.stdout.on('data',chunk=>{serverLog+=chunk})
server.stderr.on('data',chunk=>{serverLog+=chunk})

async function waitForServer(){
 for(let i=0;i<60;i++){
  try{const response=await fetch(url);if(response.ok)return}catch{}
  await new Promise(resolve=>setTimeout(resolve,250))
 }
 throw new Error(`开发服务器未启动\n${serverLog}`)
}

const viewports=[
 {name:'1600x940',width:1600,height:940,touch:false,guard:null},
 {name:'1280x720',width:1280,height:720,touch:true,guard:null},
 {name:'844x390-touch',width:844,height:390,touch:true,guard:'屏幕尺寸不足'},
 {name:'932x430-touch',width:932,height:430,touch:true,guard:'屏幕尺寸不足'},
 {name:'390x844-touch',width:390,height:844,touch:true,guard:'请横屏游玩'},
]

try{
 await waitForServer()
 const browser=await chromium.launch({headless:true})
 try{
  for(const viewport of viewports){
   const context=await browser.newContext({
    viewport:{width:viewport.width,height:viewport.height},
    hasTouch:viewport.touch,isMobile:viewport.touch,
    deviceScaleFactor:1
   })
   const page=await context.newPage()
   const errors=[]
   page.on('pageerror',error=>errors.push(`pageerror: ${error.message}`))
   page.on('console',message=>{if(message.type()==='error')errors.push(`console: ${message.text()}`)})
   await page.goto(url,{waitUntil:'networkidle'})
   if(viewport.guard){
    const text=await page.locator('.orientationGuard h2').innerText()
    if(text!==viewport.guard)throw new Error(`${viewport.name} guard mismatch: ${text}`)
    if(await page.locator('.orientationGuard').count()!==1)throw new Error(`${viewport.name} guard missing`)
   }else{
    await page.locator('canvas.world').waitFor()
    if(await page.locator('canvas.world').count()!==1)throw new Error(`${viewport.name} canvas count mismatch`)
    const metrics=await page.evaluate(()=>({
     scrollWidth:document.documentElement.scrollWidth,
     viewportWidth:window.innerWidth,
     canvas:document.querySelector('canvas.world')?.getBoundingClientRect().toJSON(),
     start:document.querySelector('.gold.start')?.getBoundingClientRect().toJSON()
    }))
    if(metrics.scrollWidth>metrics.viewportWidth+2)throw new Error(`${viewport.name} horizontal overflow`)
    if(!metrics.start||metrics.start.height<48)throw new Error(`${viewport.name} start control too small`)
    await page.getByRole('button',{name:'设置'}).click()
    await page.getByRole('dialog').waitFor()
    await page.getByRole('button',{name:'关闭'}).click()
    if(viewport.width===1280){
     await page.getByRole('button',{name:'开始战斗'}).click()
     await page.getByRole('button',{name:'暂停'}).click()
     await page.getByRole('button',{name:'继续游戏'}).click()
     await page.getByRole('button',{name:'返回家园'}).click()
     await page.getByRole('button',{name:'放弃对局'}).click()
     await page.getByRole('button',{name:'主线战役'}).click()
     await page.getByRole('button',{name:'进入战场'}).click()
     await page.locator('canvas.world').waitFor()
    }
    await page.screenshot({path:`test-results/review-${viewport.name}.png`,fullPage:true})
   }
   if(errors.length)throw new Error(`${viewport.name} runtime errors\n${errors.join('\n')}`)
   await context.close()
   console.log(`${viewport.name}: passed`)
  }
 }finally{await browser.close()}
}finally{
 try{if(server.pid)process.kill(-server.pid,'SIGTERM')}catch{server.kill('SIGTERM')}
}
