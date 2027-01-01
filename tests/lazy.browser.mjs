// Run after npm run build. Check the actual production requests, including modulepreloads.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {chromium} from 'playwright'
import {preview} from 'vite'
import {openHubPage} from './hub.browser.mjs'

const server=await preview({preview:{host:'127.0.0.1',port:5292,open:false}})
let browser
try{
 browser=await chromium.launch({headless:true})
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const scripts=new Set(),errors=[]
 const loaded=name=>[...scripts].some(file=>file.startsWith(name+'-'))
 const button=name=>page.getByRole('button',{name,exact:true})
 const home=page.locator('.homeView')
 const back=async()=>{
  await page.locator('.inside .top').getByRole('button',{name:'返回'}).click()
  await home.waitFor()
 }
 page.setDefaultTimeout(10000)
 page.on('pageerror',error=>errors.push(error.message))
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 page.on('requestfailed',req=>errors.push(req.url()))
 page.on('response',response=>{
  if(response.status()>=400)errors.push(response.status()+' '+response.url())
  const file=new URL(response.url()).pathname.split('/').at(-1)
  if(file.endsWith('.js'))scripts.add(file)
 })
 await page.goto(server.resolvedUrls.local[0],{waitUntil:'networkidle'})
 await home.waitFor()
 const source=file=>readFileSync(new URL('../dist/assets/'+file,import.meta.url))
 const entry=source([...scripts].find(file=>file.startsWith('index-')))
 const gzip=gzipSync(entry).length
 assert(entry.length<1_000_000 && gzip<250_000,'Entry exceeds the JS budget')
 const initialGzip=[...scripts].reduce((sum,file)=>sum+gzipSync(source(file)).length,0)
 console.log('Entry bytes',entry.length,'gzip',gzip,'all initial JS gzip',initialGzip,[...scripts])
 for(const feature of ['festival-art','boss-art','Options','BattleSession','Picture']){
  assert(!loaded(feature),feature+' requested on home')
 }

 // Hold a real dynamic import in flight and navigate away before it resolves.
 let resume
 const pending=new Promise(resolve=>{resume=resolve})
 await page.route('**/BasePanel-*.js',async route=>{await pending;await route.continue()},{times:1})
 await openHubPage(page,'星芽基地')
 await page.locator('.pageLoading').waitFor()
 await back()
 resume()
 await openHubPage(page,'星芽基地')
 await page.locator('.star-base').waitFor()
 assert(loaded('BasePanel'))
 await back()

 const pages=[
  ['公会与成就','.guildPanel','GuildPanel'],['秘宝阁','.relic-codex','RelicCodex'],
  ['林间商店','.page-shop .store','Economy'],['背包','.page-bag .store'],
  ['温室','.garden .plot','Garden'],['任务与成就','.tasks','Rewards'],['主题赛季','.season'],
  ['守卫殿堂','.rosterGrid','Roster'],['潮群图鉴','.mobGrid','Bestiary'],
  ['节日活动中心','.eventArchive','EventCenter'],['每日秘境','.challengePage','Challenges'],
  ['周常试炼','.challengePage'],['无尽深渊','.challengePage'],['排行榜','.ranking'],
  ['世界远征','.worldAtlas','WorldMap'],['经典战役','.storyPage','Story'],
 ]
 for(const [name,selector,chunk] of pages){
  if(chunk)assert(!loaded(chunk),chunk+' loaded before opening '+name)
  await openHubPage(page,name)
  await page.locator(selector).first().waitFor()
  if(chunk)assert(loaded(chunk),chunk+' missing after opening '+name)
  if(name==='世界远征'){
   await button('首领连战').click()
   await page.locator('.thrones .bossPortrait[width="320"]').first().waitFor()
   assert(loaded('boss-art'))
  }
  await back()
 }
 for(const name of ['设置','战斗指南']){
  await button(name).click()
  await page.getByRole('dialog').waitFor()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({state:'hidden'})
 }
 assert(!loaded('BattleSession'))
 await openHubPage(page,'经典战役')
 await button('进入战场').click()
 await page.locator('.arena .start').waitFor()
 assert(loaded('BattleSession'))
 await button('设置').click()
 await page.locator('.balanceOpen').click()
 assert.match(await page.locator('.balanceOverview').innerText(),/1-1/)
 await page.keyboard.press('Escape')
 await button('关闭').click()
 await button('返回家园').click()
 await home.waitFor()
 assert.deepEqual(errors,[])
 console.log('All hub routes, delayed navigation, dialogs and battle passed')
}finally{
 await browser?.close()
 await server.close()
}
