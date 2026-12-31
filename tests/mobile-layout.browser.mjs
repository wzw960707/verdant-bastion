// Run with node tests/mobile-layout.browser.mjs after building the game.
import { strict as assert } from 'node:assert'
import { mkdir, writeFile } from 'node:fs/promises'
import { preview } from 'vite'
import { chromium, webkit } from 'playwright'
import { openHubPage } from './hub.browser.mjs'
import { boardGeometry } from './board.browser.mjs'

const sizes = [[320,568], [360,640], [390,844], [430,932], [568,320], [667,375], [844,390], [932,430]]
// CSS pixels, clockwise from the top. Exercise the same controls with a
// simulated notch and gesture bar even on headless browsers without cutouts.
const insets = [
  [20,0,12,0], [24,0,16,0], [47,0,34,0], [59,0,34,0],
  [0,20,12,20], [0,32,17,32], [0,47,21,47], [0,59,21,59]
]
const safe = process.env.SAFE_AREAS === '1'
const out = process.env.LAYOUT_DIR || 'test-results/mobile-layout' + (safe ? '-safe' : '')
const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const server = process.env.LAYOUT_URL ? null : await preview({preview:{host:'127.0.0.1',port:5199,open:false}})
const url = process.env.LAYOUT_URL || server.resolvedUrls.local[0]
const browser = await engine.launch({executablePath:process.env.BROWSER_PATH})
const results = [], errors = []
await mkdir(out,{recursive:true})

// Scroll only the content regions. Home, the map action, combat and draft
// controls must all be operable in the first viewport without any scrolling.
function inspect(root, [top,right,bottom,left]) {
  const failures = new Set()
  const rect = el => el.getBoundingClientRect()
  const label = el => el.tagName + '.' + [...el.classList].join('.') + ' ' +
    (el.ariaLabel || el.textContent.trim()).slice(0,12)
  const bounds = r => [r.x,r.y,r.width,r.height].map(Math.round).join(',')
  const visible = el => rect(el).width > 0 && rect(el).height > 0 && getComputedStyle(el).visibility === 'visible'
  const fits = (a,b) => a.left >= b.left-1 && a.right <= b.right+1 && a.top >= b.top-1 && a.bottom <= b.bottom+1
  const viewport = {left:0,top:0,right:innerWidth,bottom:innerHeight}
  const usable = {left,top,right:innerWidth-right,bottom:innerHeight-bottom}
  const game = document.querySelector('.game')
  if (!fits(rect(game),viewport) || !fits(viewport,rect(game)) || getComputedStyle(game).transform!=='none')
    failures.add('game does not fill the viewport at native scale '+bounds(rect(game)))
  const all = [root,...root.querySelectorAll('*')].filter(e=>e instanceof HTMLElement && visible(e))
  const scrollers = all.filter(e=>e.scrollHeight>e.clientHeight && ['auto','scroll'].includes(getComputedStyle(e).overflowY))
  const offsets = scrollers.map(e=>e.scrollTop)
  scrollers.forEach(e=>{e.scrollTop=0})
  const controls = all.filter(e=>e.matches('button,input,select,summary,textarea'))
  const fixed = root.matches('.homeView,.arena') || root.querySelector('.draft')
  for (const e of [document.documentElement,document.body,game,...all]) {
    if (e.clientWidth && e.scrollWidth>e.clientWidth+1)
      failures.add(label(e)+' width '+e.scrollWidth+' > '+e.clientWidth)
    if (e.clientHeight && e.scrollHeight>e.clientHeight+1 &&
        (fixed || [document.documentElement,document.body,game].includes(e) || ['hidden','clip'].includes(getComputedStyle(e).overflowY)))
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
  // A tile outside a nested scrollport (e.g. the greenhouse seed tray)
  // cannot cover its neighbours. Check its full area after scrolling below.
  function paintedBox(e) {
    const box=rect(e).toJSON()
    for (const parent of scrollers) {
      if (!parent.contains(e) || parent===e) continue
      const clip=rect(parent)
      box.top=Math.max(box.top,clip.top)
      box.bottom=Math.min(box.bottom,clip.bottom)
    }
    return box
  }
  const targets=all.filter(e=>e.matches('button,input,select,summary,h1,h2,h3'))
  const boxes=new Map(targets.map(e=>[e,paintedBox(e)]))
  for (const [i,e] of targets.entries()) {
    const a=boxes.get(e)
    for (const other of targets.slice(i+1)) {
      if (other.contains(e) || e.contains(other)) continue
      const b=boxes.get(other)
      if (Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)
        failures.add(label(e)+' overlaps '+label(other))
    }
  }
  const map=root.querySelector('.campaignView')
  if (map && innerWidth<innerHeight && rect(map.firstElementChild).bottom>rect(map.querySelector('.missionPanel')).top)
    failures.add('portrait campaign did not stack')
  for (const e of controls) {
    const pinned=fixed || e.matches('.levelStart,.close,.victoryActions button')
    if (!pinned) e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
    const r=rect(e)
    if (!fits(r,usable)) failures.add(label(e)+' outside safe area '+bounds(r))
    if (r.width<35.5 || r.height<35.5) failures.add(label(e)+' small touch target '+bounds(r))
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
  const scrollRegions=scrollers.map(e=>e.className)
  return {controls:controls.length,scrollRegions,failures:[...failures]}
}

try {
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'})
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+new URL(r.url()).pathname)})
  await page.clock.install()
  await page.goto(url,{waitUntil:'networkidle'})
  if (safe) await page.addStyleTag({content:sizes.map(([width],i)=>{
    const [t,r,b,l]=insets[i]
    return `@media(width:${width}px){.game{--safe-top:${t}px;--safe-right:${r}px;--safe-bottom:${b}px;--safe-left:${l}px}}`
  }).join('\n')})
  const tap = selector=>page.locator(selector).first().tap()
  const back = ()=>tap('.inside .top button')
  async function check(name,selector='.hub.inside') {
    const root=page.locator(selector)
    await root.waitFor()
    await root.evaluate(async el=>{
      await document.fonts.ready
      await Promise.allSettled(el.getAnimations({subtree:true}).filter(a=>a.effect?.getComputedTiming().endTime<Infinity).map(a=>a.finished))
    })
    for (const [i,[width,height]] of sizes.entries()) {
      await page.setViewportSize({width,height})
      if (name==='draft' || name==='combat') await page.clock.runFor(50)
      else await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      // A mobile resize and visualViewport.resize can arrive on different frames.
      await page.waitForFunction(()=>{
        const game=document.querySelector('.game')
        return game.clientWidth===innerWidth && game.clientHeight===innerHeight
      },null,{polling:25})
      const id=name+'-'+width+'x'+height
      const edges=safe?insets[i]:[0,0,0,0]
      const result=await root.evaluate(inspect,edges)
      if (selector==='.arena') {
        const {cells}=await boardGeometry(page)
        const blocked=await page.evaluate(points=>points.filter(([x,y])=>
          !document.elementFromPoint(x,y)?.matches('canvas.world')),cells)
        if (blocked.length) result.failures.push('unreachable battlefield cells '+blocked.length)
      }
      results.push({id,...result})
      if (process.env.SHOTS) await page.screenshot({path:out+'/'+id+'.png'})
    }
    console.log(name,results.slice(-sizes.length).map(x=>x.failures.length).join(' '))
    await writeFile(out+'/audit.json',JSON.stringify({errors,results},null,2))
  }
  await check('home','.homeView')
  await tap('.homeTools [aria-label="设置"]')
  await check('settings','.pop')
  await tap('.balanceOpen')
  await check('snapshot','.pop')
  await tap('.close')
  await tap('.close')
  await tap('.homeTools [aria-label="战斗指南"]')
  for (let i=1;i<=3;i++) {
    await check('guide-'+i,'.pop')
    await tap('.guideSteps .gold')
  }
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
  assert.equal(await page.locator('.atlasDetails .lvlInfo,.atlasDetails .enemyPreview').count(),0)
  await tap('.intelButton')
  await check('world-intel','.pop')
  const defender=await page.locator('.pop .bossInfo strong').innerText()
  await tap('.pop .foe:not(.leader)')
  assert.match(await page.locator('.pop .bossInfo strong').innerText(),/^敌军 · /)
  await tap('.pop .foe.leader')
  assert.equal(await page.locator('.pop .bossInfo strong').innerText(),defender)
  await tap('.close')
  await tap('.worldPicker')
  await check('world-picker','.pop')
  assert.equal(await page.locator('.atlasRegions button').count(),6)
  await tap('.atlasRegions button:last-child')
  assert.match(await page.locator('.worldPicker').innerText(),/虚空边境/)
  await check('regions')
  await tap('[aria-label="下一路线"]')
  await tap('[aria-label="下一路线"]')
  assert.equal(await page.locator('.routeNode').count(),9)
  await tap('.routeNode:last-child')
  assert(await page.locator('.levelStart').isDisabled())
  await check('world-long-route')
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
    if (key==='events') {
      await tap('.eventCard:last-child')
      await check('festival')
      await tap('.eventActions .levelStart')
      await check('festival-battle','.arena')
      await tap('.homeButton')
      continue
    }
    for(const [name,selector] of Object.entries({
      guild:{achievements:'.guildHero .tabs button:nth-child(2)',titles:'.guildHero .tabs button:last-child'},
      base:{building:'.sb-sites button',bonuses:'.sb-head button'},
      relics:{relic:'.rc-card',sets:'.rc-switch button:last-child'},
      quests:{archive:'.questTypes button:last-child'},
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
  for (const [title,trigger] of Object.entries({
    supplies:'.energy', weather:'.weather', pause:'[aria-label="暂停"]',
    'battle-settings':'.battleTop [aria-label="设置"]'
  })) {
    await tap(trigger)
    await check(title,'.pop')
    if (title==='weather') {
      await tap('.fieldGuide .tabs button:last-child')
      await check('reactions','.pop')
    }
    await tap('.close')
  }
  // Play the opening through to real settlement, including all five drafts.
  const {cells}=await boardGeometry(page)
  await tap('.hand .gcard')
  await page.touchscreen.tap(...cells[3])
  assert.equal(await page.locator('.energy strong').textContent(),'125')
  await tap('.evolutionSkill')
  await page.touchscreen.tap(...cells[3])
  await check('evolution','.pop')
  await tap('.close')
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
  for (let i=0;i<5;i++) {
    await page.locator('.draftTimer').waitFor({timeout:45000})
    await tap('.boon[data-automatic=true]')
    await page.locator('.draft').waitFor({state:'detached'})
  }
  const victory=page.getByRole('dialog',{name:'守护成功'})
  await victory.waitFor({timeout:45000})
  assert.match(await victory.innerText(),/本局赐福\s+5 次/)
  await check('victory','.pop')
  await tap('.victoryActions .btn')
  await check('home-after-victory','.homeView')
  const failed=results.filter(r=>r.failures.length)
  console.log(engine.name(),browser.version(),results.length,'views,',results.reduce((sum,r)=>sum+r.controls,0),'controls,',failed.length,'failed views')
  assert.deepEqual(errors,[])
  assert.equal(failed.length,0,'See '+out+'/audit.json')
} finally {
  await browser.close()
  await server?.close()
}
