// Run with node tests/mobile-layout.browser.mjs after building the game.
import { strict as assert } from 'node:assert'
import { mkdir, writeFile } from 'node:fs/promises'
import { preview } from 'vite'
import { chromium, webkit } from 'playwright'
import { openHubPage } from './hub.browser.mjs'

const sizes = [[320,568], [360,640], [390,844], [430,932], [568,320], [667,375], [844,390]]
const out = process.env.LAYOUT_DIR || 'test-results/mobile-layout'
const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const server = process.env.LAYOUT_URL ? null : await preview({preview:{host:'127.0.0.1',port:5199,open:false}})
const url = process.env.LAYOUT_URL || server.resolvedUrls.local[0]
const browser = await engine.launch({executablePath:process.env.BROWSER_PATH})
const results = [], errors = []
await mkdir(out,{recursive:true})

// Scroll only the content regions. Home, the map action, combat and draft
// controls must all be operable in the first viewport without any scrolling.
function inspect(root) {
  const failures = new Set()
  const rect = el => el.getBoundingClientRect()
  const label = el => el.tagName + '.' + [...el.classList].join('.') + ' ' +
    (el.ariaLabel || el.textContent.trim()).slice(0,12)
  const bounds = r => [r.x,r.y,r.width,r.height].map(Math.round).join(',')
  const visible = el => rect(el).width > 0 && rect(el).height > 0 && getComputedStyle(el).visibility === 'visible'
  const fits = (a,b) => a.left >= b.left-1 && a.right <= b.right+1 && a.top >= b.top-1 && a.bottom <= b.bottom+1
  const viewport = {left:0,top:0,right:innerWidth,bottom:innerHeight}
  const all = [root,...root.querySelectorAll('*')].filter(e=>e instanceof HTMLElement && visible(e))
  const scrollers = all.filter(e=>e.scrollHeight>e.clientHeight && ['auto','scroll'].includes(getComputedStyle(e).overflowY))
  const offsets = scrollers.map(e=>e.scrollTop)
  scrollers.forEach(e=>{e.scrollTop=0})
  const controls = all.filter(e=>e.matches('button,input,select'))
  const fixed = root.matches('.homeView,.arena') || root.querySelector('.draft')
  for (const e of [document.documentElement,document.body,document.querySelector('.game'),...all]) {
    if (e.clientWidth && e.scrollWidth>e.clientWidth+1)
      failures.add(label(e)+' width '+e.scrollWidth+' > '+e.clientWidth)
    if (e.clientHeight && e.scrollHeight>e.clientHeight+1 &&
        (fixed || ['hidden','clip'].includes(getComputedStyle(e).overflowY)))
      failures.add(label(e)+' height '+e.scrollHeight+' > '+e.clientHeight)
    const r=rect(e)
    if (r.left < -1 || r.right>innerWidth+1) failures.add(label(e)+' outside x '+bounds(r))
    const owner=e.closest('button')
    if (owner && owner!==e && !fits(r,rect(owner))) failures.add(label(e)+' outside '+label(owner))
    if (!owner && !e.matches('h1,h2,h3,span,small,strong,b,p')) continue
    for (const node of e.childNodes) {
      if (node.nodeType!==Node.TEXT_NODE || !node.textContent.trim()) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const line of range.getClientRects()) {
        if (!line.width || !line.height) continue
        const outer=owner?rect(owner):r
        if (line.left<outer.left-1 || line.right>outer.right+1 || (owner && !fits(line,outer)))
          failures.add(label(e)+' clipped text '+node.textContent.slice(0,12)+' '+bounds(line))
      }
    }
  }
  const targets=all.filter(e=>e.matches('button,input,select,h1,h2,h3'))
  for (const [i,e] of targets.entries()) {
    const a=rect(e)
    for (const other of targets.slice(i+1)) {
      if (other.contains(e) || e.contains(other)) continue
      const b=rect(other)
      if (Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)
        failures.add(label(e)+' overlaps '+label(other))
    }
  }
  const map=root.querySelector('.campaignView')
  if (map && innerWidth<innerHeight && rect(map.firstElementChild).bottom>rect(map.querySelector('.missionPanel')).top)
    failures.add('portrait campaign did not stack')
  for (const e of controls) {
    const pinned=fixed || e.matches('.levelStart')
    if (!pinned) e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
    const r=rect(e)
    if (!fits(r,viewport)) failures.add(label(e)+' unreachable '+bounds(r))
    for (const [x,y] of [[.5,.5],[.1,.5],[.9,.5],[.5,.1],[.5,.9]]) {
      const hit=document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)
      if (!e.contains(hit)) {
        failures.add(label(e)+' obscured by '+(hit?label(hit):'viewport')+' '+bounds(r))
        break
      }
    }
    if (!pinned) scrollers.forEach(el=>{el.scrollTop=0})
  }
  scrollers.forEach((e,i)=>{e.scrollTop=offsets[i]})
  return {controls:controls.length,failures:[...failures]}
}

try {
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'})
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+new URL(r.url()).pathname)})
  await page.clock.install()
  await page.goto(url,{waitUntil:'networkidle'})
  const tap = selector=>page.locator(selector).first().tap()
  const back = ()=>tap('.inside .top button')
  async function check(name,selector='.hub.inside') {
    const root=page.locator(selector)
    await root.waitFor()
    await root.evaluate(async el=>{
      await document.fonts.ready
      await Promise.allSettled(el.getAnimations({subtree:true}).filter(a=>a.effect?.getComputedTiming().endTime<Infinity).map(a=>a.finished))
    })
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height})
      if (name==='draft' || name==='combat') await page.clock.runFor(50)
      else await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const id=name+'-'+width+'x'+height
      const result=await root.evaluate(inspect)
      results.push({id,...result})
      if (process.env.SHOTS) await page.screenshot({path:out+'/'+id+'.png'})
    }
    console.log(name,results.slice(-sizes.length).map(x=>x.failures.length).join(' '))
    await writeFile(out+'/audit.json',JSON.stringify({errors,results},null,2))
  }
  await check('home','.homeView')
  await tap('.campaignLink.story')
  await check('story')
  await tap('.chapterBanner button:last-child')
  await tap('.stages button:nth-child(6)')
  await check('story-2-6')
  await tap('.intelButton')
  await check('intel','.pop')
  await tap('.close')
  await tap('.difficulties button:last-child')
  await check('abyss')
  await back()
  await tap('.campaignLink.worlds')
  await check('worlds')
  await tap('.atlasRegions button:last-child')
  await check('regions')
  await tap('.atlasModes button:nth-child(4)')
  await check('special')
  await tap('.atlasModes button:last-child')
  await check('rush')
  await back()
  for (const [key,title] of Object.entries({
    events:'节日活动中心',base:'星芽基地',relics:'秘宝阁',guild:'公会与成就',team:'守卫殿堂',
    garden:'温室',shop:'林间商店',bag:'背包',book:'潮群图鉴',quests:'任务与成就',season:'主题赛季',
    daily:'每日秘境',weekly:'周常试炼',endless:'无尽深渊',rank:'排行榜'
  })) {
    await openHubPage(page,title,'tap')
    await check(key)
    for(const [name,selector] of Object.entries({
      guild:{achievements:'.guildHero .tabs button:nth-child(2)',titles:'.guildHero .tabs button:last-child'},
      base:{building:'.sb-sites button',bonuses:'.sb-head button'},
      relics:{relic:'.rc-card'},
      team:{advancement:'.heroInfo .tabs button:nth-child(4)',outfit:'.heroInfo .tabs button:last-child'},
      shop:{treasures:'.store .tabs button:nth-child(2)',skins:'.store .tabs button:last-child'},
      bag:{collection:'.store .tabs button:nth-child(2)'}
    }[key]||{})) {
      await tap(selector)
      if (name==='outfit') {
        await check(name,'.pop')
        await tap('.close')
      } else await check(name)
    }
    await back()
  }
  await tap('.campaignLink.story')
  await tap('.storyPage .levelStart')
  await check('battle','.arena')
  await tap('.speed')
  await tap('.speed')
  await tap('.start')
  await page.clock.pauseAt(await page.evaluate(()=>Date.now()+250))
  await check('combat','.arena')
  await page.clock.resume()
  await page.locator('.draftTimer').waitFor({timeout:45000})
  assert.equal(await page.locator('.boon').count(),3)
  // Hold the three-second auto-pick while taking screenshots on slow CI machines.
  const freezeAt = await page.evaluate(()=>Date.now()+250)
  await page.clock.pauseAt(freezeAt)
  await check('draft','.pop')
  await page.clock.resume()
  await tap('.boon')
  await page.locator('.draft').waitFor({state:'detached'})
  const failed=results.filter(r=>r.failures.length)
  console.log(engine.name(),browser.version(),results.length,'views,',results.reduce((sum,r)=>sum+r.controls,0),'controls,',failed.length,'failed views')
  assert.deepEqual(errors,[])
  assert.equal(failed.length,0,'See '+out+'/audit.json')
} finally {
  await browser.close()
  await server?.close()
}
