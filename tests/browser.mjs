import {exerciseArtEdges} from './art.browser.mjs'
import {exerciseDisasters} from './disaster.browser.mjs'
import {boardGeometry,checkPortraitOpening} from './board.browser.mjs'
import {chooseBoon,exerciseDraft,exerciseCompanions,exerciseEndlessDraft} from './draft.browser.mjs'
import {exerciseEvolution,exerciseEvolutionFrames} from './evolution.browser.mjs'
import {exerciseSkillText} from './skills.browser.mjs'
import {exerciseEnvironment,exerciseTunnels} from './environment.browser.mjs'
import {strict as assert} from 'node:assert'
import {spawn} from 'node:child_process'
import {chromium} from 'playwright'

const root=new URL('../',import.meta.url).pathname
const port=5173
const url=`http://127.0.0.1:${port}/`
const server=spawn('npm',['run','dev','--','--host','127.0.0.1','--port',String(port)],{cwd:root,stdio:['ignore','pipe','pipe'],detached:true})
let serverLog=''
server.stdout.on('data',chunk=>{serverLog+=chunk})
server.stderr.on('data',chunk=>{serverLog+=chunk})

const viewports=[
 {name:'390x700-short-portrait',width:390,height:700,touch:true},
 {name:'390x844-portrait',width:390,height:844,touch:true},
 {name:'667x375-landscape',width:667,height:375,touch:true},
 {name:'844x390-landscape',width:844,height:390,touch:true},
 {name:'932x430-landscape',width:932,height:430,touch:true},
]
const hubPages=[
 '主线战役','节日活动','每日秘境','周常试炼','无尽深渊','主题赛季',
 '守卫殿堂','潮群图鉴','温室','任务与成就','背包','林间商店','排行榜',
]

async function waitForServer(){
 for(let i=0;i<60;i++){
  try{const response=await fetch(url);if(response.ok)return}catch{}
  await new Promise(resolve=>setTimeout(resolve,250))
 }
 throw new Error(`开发服务器未启动\n${serverLog}`)
}

function button(page,name){
 return page.getByRole('button',{name:new RegExp(name)})
}

// CSS pixels. Compact controls keep a full hit area even when the icon is smaller.
const touchSize = { control: 36, action: 40 }
const auditErrors = []
let audited = 0

// Inspect the active surface only. In particular, a modal is supposed to cover
// the page behind it. All coordinates below are physical CSS pixels.
async function auditLayout(page, label, selector) {
  const root = page.locator(selector)
  await root.waitFor()
  const { errors, checked } = await root.evaluate(async (surface, touch) => {
    await document.fonts.ready
    const animations = surface.getAnimations({ subtree: true })
      .filter(a => a.effect?.getComputedTiming().endTime < Infinity)
    await Promise.allSettled(animations.map(a => a.finished))

    const errors = []
    const tolerance = 1
    const box = el => el.getBoundingClientRect()
    const name = el => (el.tagName + (el.classList.length ? '.' + [...el.classList].join('.') : '') + ' ' +
      (el.getAttribute('aria-label') || el.textContent.trim().slice(0, 20)))
    const rectText = r => [r.left, r.top, r.width, r.height].map(Math.round).join(',')
    const withinX = (a, b) => a.left >= b.left - tolerance && a.right <= b.right + tolerance
    const within = (a, b) => withinX(a, b) && a.top >= b.top - tolerance && a.bottom <= b.bottom + tolerance
    const viewport = { left: 0, top: 0, right: innerWidth, bottom: innerHeight }
    const visible = el => {
      const rect = box(el)
      return rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== 'hidden'
    }
    const all = [surface, ...surface.querySelectorAll('*')]
      .filter(el => el instanceof HTMLElement || el instanceof SVGSVGElement)
      .filter(visible)
    // Compare siblings in a common scroll position, then reveal each control
    // separately. Restore the player's place before exercising the next action.
    const scrollers = all.filter(el => el.scrollHeight > el.clientHeight &&
      ['scroll','auto'].includes(getComputedStyle(el).overflowY))
    const offsets = scrollers.map(el => el.scrollTop)
    scrollers.forEach(el => { el.scrollTop = 0 })

    for (const el of [document.documentElement, document.body, document.querySelector('.game'), ...all]) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + tolerance)
        errors.push(name(el) + ' content width ' + el.scrollWidth + ' > ' + el.clientWidth)
      const owner = el.parentElement?.closest('button')
      if (owner && !within(box(el), box(owner)))
        errors.push(name(el) + ' outside button ' + name(owner) + ' ' + rectText(box(el)))
      if (!withinX(box(el), viewport)) errors.push(name(el) + ' outside viewport ' + rectText(box(el)))
    }
    // Measure the actual cascade, including styles inherited from the desktop frame.
    for (const el of all) {
      const style = getComputedStyle(el)
      const font = parseFloat(style.fontSize)
      const size = (min, max) => {
        if (font < min || font > max) errors.push(name(el) + ' font ' + font + 'px outside ' + min + '–' + max)
      }
      if (el.matches('.top h1, .top h2, .fancy')) size(17, 18)
      else if (el.matches('h2, h3')) size(15, 16)
      else if (el.matches('p')) {
        size(13, 14)
        const leading = parseFloat(style.lineHeight) / font
        if (leading < 1.45 || leading > 1.5) errors.push(name(el) + ' line height ' + leading)
      } else if (el.matches('small, .mobGrid b, .gcard b, .eventRibbon, .cost, .menu button')) size(11, 12)
      else if (el.matches('.btn, .modeLink, .eventCard b, .eventTask b, .eventShop b, .fact, .hud, .options label')) size(13, 14)
      else if (el.matches('.gold')) size(13, 15)
      if (el.matches('.panel, .round, .btn, .gold, .modeLink, .stage, .gcard, .eventCard, .hud, .dock') &&
          parseFloat(style.borderTopWidth) > 1.5) errors.push(name(el) + ' heavy border ' + style.borderTopWidth)
      if (el.matches('button, p, small, .fact, .eventCurrency, .eventRibbon, .listItem, .attributes') &&
          el.clientHeight && el.scrollHeight > el.clientHeight + tolerance &&
          ['hidden', 'clip'].includes(style.overflowY))
        errors.push(name(el) + ' content height ' + el.scrollHeight + ' > ' + el.clientHeight)
    }
    const targets = all.filter(el => el.matches('button, input, h1, h2, h3, .welcome p'))
    const rects = targets.map(box)
    for (const [i, el] of targets.entries()) {
      const rect = rects[i]
      if (el.matches('button, input[type=range]') && (rect.height < touch.control || rect.width < touch.control))
        errors.push(name(el) + ' small touch target ' + rectText(rect))
      // Deliberate title/subtitle and icon/label groups are separate text nodes.
      // A single label must fit on one line and be fully inside its control.
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      const lines = []
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        if (!text.textContent.trim()) continue
        const range = document.createRange()
        range.selectNodeContents(text)
        const parts = [...range.getClientRects()].filter(r => r.width > 0 && r.height > 0)
        if (parts.some(r => Math.abs(r.top - parts[0].top) > tolerance))
          errors.push(name(el) + ' wrapped label ' + text.textContent.trim())
        for (const r of parts) {
          if (!withinX(r, rect) || (el.matches('button') && !within(r, rect)))
            errors.push(name(el) + ' text clipped ' + rectText(r))
          lines.push(r.top + r.height / 2)
        }
      }
      if (el.matches('h1,h2,h3,.welcome p') && Math.max(...lines) - Math.min(...lines) > rect.height / 3)
        errors.push(name(el) + ' multiline title')
      for (let j = 0; j < i; j++) {
        const other = rects[j]
        if (el.contains(targets[j]) || targets[j].contains(el)) continue
        const dx = Math.min(rect.right, other.right) - Math.max(rect.left, other.left)
        const dy = Math.min(rect.bottom, other.bottom) - Math.max(rect.top, other.top)
        if (dx > tolerance && dy > tolerance)
          errors.push(name(el) + ' overlaps ' + name(targets[j]) + ' by ' + Math.round(dx) + '×' + Math.round(dy))
      }
    }

    for (const el of targets) {
      if (surface.matches('.hub.inside, .pop')) el.scrollIntoView({block:'center', inline:'nearest', behavior:'instant'})
      const rect = box(el)
      if (!within(rect, viewport)) errors.push(name(el) + ' unreachable ' + rectText(rect))
      for (let parent = el.parentElement; parent; parent = parent.parentElement) {
        if (parent.matches('.pop, .panel, .popHeader, .popBody, .page, .row, .tabs, .listItem, .menu, .modeNav, .dock, .battleTop, .stage, .plot, .ware') &&
            !within(rect, box(parent))) errors.push(name(el) + ' outside ' + name(parent) + ' ' + rectText(rect))
        if (parent === surface) break
      }
      // Midpoints avoid the transparent corners of circular buttons.
      for (const [x, y] of [[.5,.5],[.1,.5],[.9,.5],[.5,.1],[.5,.9]]) {
        const hit = document.elementFromPoint(rect.left + x * rect.width, rect.top + y * rect.height)
        if (!el.contains(hit)) {
          errors.push(name(el) + ' covered by ' + (hit ? name(hit) : 'viewport edge') + ' at ' + x + ',' + y)
          break
        }
      }
    }
    scrollers.forEach((el, i) => { el.scrollTop = offsets[i] })
    return { errors, checked: targets.length }
  }, touchSize)
  assert(checked > 0, label + ' empty audit')
  if (errors.length) auditErrors.push(label + '\n' + errors.join('\n'))
  audited += checked
}

// The reachability audit scrolls to every control. Check the initial composition
// separately, before any tap or scroll can bring an offscreen target into view.
async function assertFirstView(page, label, screen) {
  const failures = await page.evaluate(({screen, touch}) => {
    const errors = []
    const box = el => el.getBoundingClientRect()
    const find = selector => {
      const items = [...document.querySelectorAll(selector)]
      if (!items.length) errors.push('missing ' + selector)
      return items
    }
    function inView(selector) {
      for (const el of find(selector)) {
        const r = box(el)
        if (!r.width || !r.height || r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)
          errors.push(selector + ' outside first viewport ' + JSON.stringify(r))
        for (const y of [r.top + 2, r.bottom - 2]) {
          if (!el.contains(document.elementFromPoint(r.left + r.width / 2, y)))
            errors.push(selector + ' clipped or covered at y=' + y)
        }
      }
    }
    function range(selector, prop, min, max) {
      for (const el of find(selector)) {
        const value = prop === 'height' ? box(el).height : parseFloat(getComputedStyle(el)[prop])
        if (!(value >= min && value <= max)) errors.push(selector + ' ' + prop + '=' + value + ' outside ' + min + '–' + max)
      }
    }
    function grid(selector, cols, count) {
      const items = find(selector)
      const rows = new Set(items.map(el => Math.round(box(el).top)))
      const columns = new Set(items.map(el => Math.round(box(el).left)))
      if (items.length !== count || columns.size !== cols || rows.size !== Math.ceil(count / cols))
        errors.push(selector + ' grid ' + columns.size + '×' + rows.size + ' for ' + items.length + ' items')
    }
    function action(selector) {
      inView(selector)
      range(selector, 'height', touch.action, 80)
      range(selector, 'fontSize', 15, 15)
      range(selector, 'borderTopLeftRadius', 10, 14)
    }
    const landscape = innerWidth > innerHeight
    if (screen === '潮群图鉴') {
      grid('.filters button', 8, 8)
      grid('.mobGrid .stage', 4, 12)
      inView('.filters button')
      inView('.mobGrid .stage')
      inView('.bestiary .round')
      inView('.bestiary .challenge h2')
      inView('.bestiary .challenge .attributes')
      inView('.bestiary .challenge > .row')
      range('.mobGrid .stage', 'height', 52, 90)
      range('.mobGrid .portrait', 'height', 32, 56)
      for (const el of find('.mobGrid b')) {
        const card = box(el.closest('button')), caption = box(el)
        if (Math.min(caption.left - card.left, card.right - caption.right) < 4)
          errors.push(el.textContent + ' lacks caption padding')
      }
    } else if (screen === '设置') {
      inView('.popHeader h2')
      inView('.options input')
      inView('.options .switch')
      inView('.saveActions button')
      grid('.saveActions button', 3, 3)
      range('.options label', 'height', 40, 50)
      range('.saveActions button', 'height', touch.action, 58)
    } else if (screen === '主线战役') {
      grid('.stages .stage', 4, 8)
      inView('.stages .stage')
      inView('.chapter > .row:last-child')
      inView('.details h2')
      action('.chapter .mobileQuickAction')
      range('.stages .stage', 'height', 74, 118)
    } else if (screen === '节日活动') {
      grid('.eventCard', 2, 8)
      inView('.eventCard')
      inView('.eventPoster h2')
      action('.eventQuickAction')
      range('.eventCard', 'height', touch.action, 58)
    } else if (screen === '守卫殿堂') {
      grid('.rosterGrid .gcard', 4, 20)
      inView(landscape ? '.rosterGrid .gcard:nth-child(-n+8)' : '.rosterGrid .gcard')
      range('.rosterGrid .gcard', 'height', 68, 100)
      if (landscape) inView('.heroInfo > .row:last-child button')
    } else if (screen === '战斗') {
      grid('.hand .gcard', 6, 6)
      inView('.battleTop button')
      inView('.hand .gcard')
      range('.battleTop', 'height', touch.action, 50)
      range('.dock', 'height', 70, innerHeight * .22)
      range('.hand .gcard', 'height', 54, 80)
      action('.gold.start')
    }
    return errors
  }, {screen, touch:touchSize})
  assert.deepEqual(failures, [], label + ' ' + screen + '首次显示\n' + failures.join('\n'))
}

async function assertHome(page, label) {
  await auditLayout(page, label + ' 主页', '.hub')
  const layout = await page.locator('.homeView').evaluate(home => {
    const rect = selector => home.querySelector(selector).getBoundingClientRect().toJSON()
    const group = selector => [...home.querySelectorAll(selector)].map(el => el.getBoundingClientRect().toJSON())
    return {
      modes: group('.modeLink'), nav: rect('.modeNav'), menu: rect('.menu'), entries: group('.menu button'),
      icons: group('.menu .icon'), labels: group('.menuShort, .menuLabel').filter(r => r.width),
      story: rect('.welcome .gold'), subtitle: rect('.welcome p'), scroll: home.scrollHeight - home.clientHeight
    }
  })
  const { modes, nav, menu, entries, icons, labels, story, subtitle } = layout
  const same = (a,b) => Math.abs(a-b) <= 1
  assert(layout.scroll <= 1, label + ' home requires scrolling')
  assert.equal(modes.length, 5)
  assert(same(modes[0].width, nav.width), label + ' featured mode should span both columns')
  for (const i of [1,3]) {
    const left = modes[i], right = modes[i+1]
    assert(same(left.top, right.top) && same(left.width, right.width) &&
      right.left - left.right >= 8 && left.top - modes[i-1].bottom >= 8 &&
      same(left.left, nav.left) && same(right.right, nav.right), label + ' orphaned or cramped mode row')
  }
  assert(story.bottom + 6 <= subtitle.top && subtitle.bottom + 10 <= menu.top, label + ' campaign or subtitle obstructed')
  assert.equal(entries.length, 7)
  assert.equal(labels.length, 7)
  entries.forEach((entry,i) => {
    assert(same(entry.top, entries[0].top) && entry.width >= touchSize.action && entry.height >= touchSize.action &&
      labels[i].top >= icons[i].bottom + 2 && labels[i].bottom <= menu.bottom, label + ' cramped menu item ' + i)
  })
}

async function auditDialog(page,label,title) {
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  if (title) assert.equal(await dialog.locator('.fancy').innerText(), title)
  await auditLayout(page, label, '.pop')
  const outer = await dialog.boundingBox()
  const close = await dialog.locator('.close').boundingBox()
  const {width,height} = page.viewportSize()
  assert(outer.x >= 0 && outer.y >= 0 && outer.x + outer.width <= width && outer.y + outer.height <= height,
    label + ' dialog outside viewport')
  assert(close.x >= outer.x && close.y >= outer.y + 4 && close.x + close.width <= outer.x + outer.width - 4 &&
    close.y + close.height <= outer.y + outer.height, label + ' close button clipped')
}

async function assertControlFullyScrollable(page,control,label,click=false){
 await control.scrollIntoViewIfNeeded()
 await page.waitForTimeout(60)
 const rect=await control.boundingBox()
 assert(rect,`${label} control missing after scroll`)
 const {width,height}=page.viewportSize()
 assert(rect.x>=-1&&rect.x+rect.width<=width+1&&rect.y>=-1&&rect.y+rect.height<=height+1,
  `${label} control clipped after scroll ${JSON.stringify(rect)}`)
 assert(rect.height>=touchSize.control,`${label} control touch height too small ${JSON.stringify(rect)}`)
 if(click)await control.click()
}

async function assertMobileQuickAction(page,label){
 const action=page.locator('.mobileQuickAction').first()
 assert.equal(await action.count(),1,`${label} mobile quick action missing`)
 assert(await action.isVisible(),`${label} mobile quick action hidden`)
 assert.equal(await action.getAttribute('aria-hidden'),null,`${label} mobile quick action must remain accessible`)
 const tabIndex=await action.getAttribute('tabindex')
 assert(tabIndex===null||Number(tabIndex)>=0,`${label} mobile quick action removed from keyboard order`)
 const rect=await action.boundingBox(),{width,height}=page.viewportSize()
 assert(rect&&rect.x>=-1&&rect.x+rect.width<=width+1&&rect.y>=-1&&rect.y+rect.height<=height+1,
  `${label} mobile quick action not in first viewport ${JSON.stringify(rect)}`)
 assert(rect.height>=touchSize.action,`${label} mobile quick action too small ${JSON.stringify(rect)}`)
 const hit=await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest('button')?.classList.contains('mobileQuickAction'),
  {x:rect.x+rect.width/2,y:rect.y+rect.height/2})
 assert(hit,`${label} mobile quick action is not the hit target`)
}

async function assertPinnedAction(page,label,selector){
 const action=page.locator(selector).first()
 assert.equal(await action.count(),1,`${label} pinned action missing`)
 const rect=await action.boundingBox(),{width,height}=page.viewportSize()
 assert(rect&&rect.x>=-1&&rect.x+rect.width<=width+1&&rect.y>=-1&&rect.y+rect.height<=height+1,
  `${label} pinned action clipped ${JSON.stringify(rect)}`)
 assert(rect.height>=touchSize.action,`${label} pinned action too small ${JSON.stringify(rect)}`)
}

async function seedMobileRegressionProfile(page){
 if(!await page.evaluate(()=>localStorage.getItem('verdant-bastion.v2'))){
  await button(page,'设置').first().click()
  await page.getByRole('switch').first().click()
  await page.getByRole('button',{name:'关闭',exact:true}).click()
 }
 await page.evaluate(()=>{
  const key='verdant-bastion.v2'
  const p=JSON.parse(localStorage.getItem(key)||'{}')
  p.xp=2000
  p.seasonAlbum={[p.season]:12999,[Number(p.season.slice(0,4))-1+'-12']:13000}
  p.gems=Math.max(35,p.gems||0)
  p.pass=false
  p.claims=(p.claims||[]).filter(id=>!String(id).startsWith('pass'))
  for(const id of Object.keys(p.eventProgress||{}))p.eventProgress[id]=3
  for(const id of Object.keys(p.eventTokens||{}))p.eventTokens[id]=1000
  localStorage.setItem(key,JSON.stringify(p))
 })
 await page.reload({waitUntil:'networkidle'})
}

async function exerciseMobileBottomActions(page,label){
 await button(page,'主题赛季').first().click()
 await page.locator('.page').waitFor()
 const passHeader=page.locator('.season .taskList > .row button').first()
 await assertControlFullyScrollable(page,passHeader,`${label} 赛季开启星辉`,true)
 assert(await button(page,'星辉已开启').count(),`${label} 赛季星辉开启后状态未更新`)
 const passBottom=page.locator('.season .taskList .listItem').last().locator('button').first()
 await assertControlFullyScrollable(page,passBottom,`${label} 通行证底端免费按钮`,true)
 assert((await passBottom.innerText()).includes('已领取'),`${label} 通行证底端按钮点击后未完成`)
 await page.getByRole('button',{name:'返回',exact:true}).first().click()
 await page.locator('.homeView').waitFor()
 await page.locator('.game').evaluate(e=>e.scrollTop=0)

 await button(page,'节日活动').first().click()
 await page.locator('.page').waitFor()
 const eventBottom=page.locator('.eventShop .btn').last()
 await assertControlFullyScrollable(page,eventBottom,`${label} 活动商店底端兑换按钮`,true)
 assert(await eventBottom.isVisible(),`${label} 活动商店底端兑换按钮点击后不可见`)
 await page.getByRole('button',{name:'返回',exact:true}).first().click()
 await page.locator('.homeView').waitFor()
 await page.locator('.game').evaluate(e=>e.scrollTop=0)
}

async function exercisePreferences(page, label) {
  const dialog = page.getByRole('dialog')
  await button(page, '^设置$').tap()
  await auditDialog(page, label + ' 设置', '游戏设置')
  await assertFirstView(page, label, '设置')
  assert(await dialog.locator('.popBody').evaluate(el => el.scrollHeight <= el.clientHeight + 1),
    label + ' settings actions should fit without scrolling')
  assert.equal(await dialog.locator('.saveActions button:enabled').count(), 3)
  // Make a real previous save in the isolated test context.
  const toggle = dialog.getByRole('switch').first()
  await toggle.tap()
  await toggle.tap()
  const [download] = await Promise.all([
    page.waitForEvent('download'), button(page,'导出存档').tap()
  ])
  assert.match(download.suggestedFilename(), /\.json$/)
  assert.equal(await download.failure(), null)
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'), button(page,'导入存档').tap()
  ])
  await chooser.setFiles(await download.path())
  await button(page,'确认恢复').waitFor()
  await auditDialog(page, label + ' 导入存档', '确认恢复进度')
  await button(page,'取消').tap()
  await button(page,'恢复上一份').tap()
  await button(page,'确认恢复').waitFor()
  await auditDialog(page, label + ' 恢复上一份', '确认恢复进度')
  await button(page,'取消').tap()
  await dialog.locator('.close').tap()
  await dialog.waitFor({state:'hidden'})
}

async function exerciseGuide(page, label) {
  await button(page,'战斗指南').tap()
  for (const [i,title] of ['守种人的第一战','五脉相克','守护树心'].entries()) {
    await auditDialog(page, label + ' 指南 ' + title, title)
    await button(page, i === 2 ? '明白了' : '下一步').tap()
  }
  await page.getByRole('dialog').waitFor({state:'hidden'})
}

async function exercisePageStates(page, label, name) {
  const check = async state => auditLayout(page, label + ' ' + name + ' ' + state, '.hub')
  if (name === '主线战役') {
    for(const [mode,coins,gems,defence] of [['精英挑战',120,6,18],['深渊挑战',240,12,30]]){
      const tab=page.getByRole('button',{name:mode,exact:true})
      await tab.tap()
      assert.equal(await tab.getAttribute('aria-pressed'),'true')
      const detail=page.locator('.storyPage .details')
      assert.match(await detail.innerText(),/20 波/)
      assert((await detail.locator('.lvlInfo').innerText()).includes('减免 '+defence+'%'))
      assert.match(await detail.locator('.challengePayout').innerText(),new RegExp('[+]'+coins+'\\s*[+]'+gems))
      assert.equal(await detail.locator('button.gold').innerText(),'开始'+mode)
      await check(mode)
    }
    await button(page,'^普通$').tap()
    await button(page,'下一章').tap()
    await check('未解锁')
    await button(page,'下一章').tap()
    await page.locator('.storyPage .lvlInfo').filter({hasText:'追击'}).waitFor()
    await check('第三章追击说明')
    if(page.viewportSize().width>=640)
      await assertPinnedAction(page,label+' 追击关卡入口','.storyPage .details>.gold')
  } else if (name === '节日活动') {
    await page.locator('.eventCard').last().tap()
    await check('长活动名')
  } else if (name === '主题赛季') {
    const portrait=page.viewportSize().height>page.viewportSize().width
    const album=page.locator('.albumLink')
    assert.match(await album.innerText(),portrait?/12999 \/ 13000/:/满级后收集/)
    await album.tap()
    await auditDialog(page,label+' 年轮徽章','年轮徽章')
    assert.equal(await page.locator('.seasonBadge.owned').count(),portrait?5:0)
    assert.equal(await page.locator('.albumHistory .icon').count(),portrait?6:0)
    const allShown=await page.locator('.seasonBadge').evaluateAll(items=>items.length===6&&items.every(el=>{
      const r=el.getBoundingClientRect(),body=el.closest('.popBody').getBoundingClientRect()
      return r.top>=body.top-1&&r.bottom<=body.bottom+1
    }))
    assert(allShown,label+' 年轮徽章首屏不完整')
    await page.locator('.close').tap()
    await button(page,'赛季远征').tap()
    await auditDialog(page, label + ' 赛季远征', '赛季远征')
    await page.locator('.close').tap()
  } else if (name === '守卫殿堂') {
    for (const tab of ['天赋','圣物']) {
      await button(page, '^' + tab + '$').tap()
      await check(tab)
    }
    await page.locator('.rosterGrid .gcard').nth(6).tap()
    // The selection itself must reveal the actions, without Playwright scrolling them into view.
    await page.waitForFunction(() => {
      const action = document.querySelector('.heroInfo > .row:last-child .gold')
      const r = action.getBoundingClientRect()
      return r.top >= 0 && r.bottom <= innerHeight && action.contains(document.elementFromPoint(r.left + r.width / 2, r.bottom - 3))
    })
    await assertControlFullyScrollable(page,page.locator('.heroInfo>.row:last-child .gold'),`${label} 守卫升级操作`,false)
    await button(page,'^招募').tap()
    await button(page,'替换出战').tap()
    await auditDialog(page, label + ' 换阵', '选择要替换的守卫')
    await page.locator('.close').tap()
  } else if (name === '潮群图鉴') {
    const species = page.locator('.mobGrid .stage').nth(4)
    const fullName = await species.getAttribute('aria-label')
    await species.tap()
    assert.equal(await species.getAttribute('aria-pressed'), 'true')
    assert((await page.locator('.bestiary .challenge h2').innerText()).startsWith(fullName), label + ' 图鉴详情未更新')
    await assertFirstView(page, label, name)
    await button(page,'下一页').tap()
    await check('翻页')
    await button(page,'^首领$').tap()
    await check('首领')
    await button(page,'^已遇见$').tap()
    await check('已遇见')
  } else if (name === '温室') {
    await button(page,'幻晶蕨').tap()
    await button(page,'种下幻晶蕨').first().tap()
    await check('已种植')
  } else if (name === '任务与成就') {
    await button(page,'成就收藏').tap()
    await check('成就')
  } else if (name === '背包' || name === '林间商店') {
    for (const tab of ['圣物','守卫外观']) {
      await button(page, '^' + tab + '$').tap()
      await check(tab)
    }
  }
}

// Chromium emulation normally reports zero for all four safe-area insets.
// Also reserve space for a notch and a home indicator without changing the viewport.
async function assertSafeArea(page, label) {
  const { width, height } = page.viewportSize()
  const portrait = height > width
  const top = portrait ? 47 : 0
  const side = portrait || width < 800 ? 0 : 47
  const bottom = portrait ? 34 : 21
  const patch = await page.addStyleTag({ content: `.game {
    --safe-top:${top}px; --safe-bottom:${bottom}px;
    --safe-left:${side}px; --safe-right:${side}px;
  }` })
  try {
    await assertHome(page, label + ' 安全区')
    const header = await page.locator('.top').boundingBox()
    const menu = await page.locator('.menu').boundingBox()
    assert(header.y >= top && menu.x >= side && menu.x + menu.width <= width - side &&
      menu.y + menu.height <= height - bottom, label + ' home intrudes into safe area')
  } finally {
    await patch.evaluate(el => el.remove())
  }
}

async function exerciseSpecialBattles(page, label) {
  await button(page,'返回家园').tap()
  await button(page,'放弃对局').tap()
  await page.removeLocatorHandler(page.getByRole('dialog',{name:'潮间赐福'}))
  await button(page,'节日活动').tap()
  await page.locator('.eventCard').last().tap()
  await page.locator('.eventDetail .eventActions .gold').tap()
  await auditBattle(page, label + ' 长活动名')
  await page.locator('.stageTag').tap()
  await auditDialog(page, label + ' 活动战斗详情')
  await page.locator('.close').tap()
  await button(page,'返回家园').tap()

  await button(page,'无尽深渊').tap()
  await page.locator('.challengePage .details .gold').tap()
  await button(page,'开始战斗').tap()
  await button(page,'暂停').tap()
  await auditDialog(page,label + ' 无尽暂停','战斗暂停')
  await button(page,'撤离结算').tap()
  await page.getByRole('dialog',{name:'深渊战报'}).waitFor()
  await auditDialog(page,label + ' 撤离结算','深渊战报')
  await page.locator('.close').tap()
  await page.locator('.homeView').waitFor()
}

async function exerciseHub(page, label) {
  await assertHome(page,label)
  await assertSafeArea(page,label)
  await exercisePreferences(page,label)
  await exerciseGuide(page,label)
  for (const name of hubPages) {
    await button(page, '^' + name).first().tap()
    await page.locator('.page').waitFor()
    if (['主线战役','节日活动','每日秘境','周常试炼','无尽深渊'].includes(name))
      await assertMobileQuickAction(page,`${label} ${name}`)
    if (name === '主题赛季')
      await assertPinnedAction(page,`${label} 主题赛季远征`,'.season .challenge>.gold')
    if (['主线战役','每日秘境','周常试炼','无尽深渊'].includes(name) && page.viewportSize().width>=640)
      await assertPinnedAction(page,`${label} ${name} 详情入口`,'.details>.gold')
    if (name === '节日活动' && page.viewportSize().width>=640)
      await assertPinnedAction(page,`${label} 节日活动详情入口`,'.eventDetail .eventActions .gold')
    await auditLayout(page, label + ' ' + name, '.hub')
    if (['主线战役','节日活动','守卫殿堂','潮群图鉴'].includes(name)) await assertFirstView(page, label, name)
    const last = page.locator('.page button').last()
    await assertControlFullyScrollable(page, last, label + ' ' + name + ' 页面底端')
    await exercisePageStates(page, label, name)
    await page.getByRole('button',{name:'返回',exact:true}).tap()
    await page.locator('.homeView').waitFor()
  }
}

async function auditBattle(page,label) {
  await auditLayout(page, label + ' 战场', '.arena')
  const {cells,top,bottom}=await boardGeometry(page)
  const result = await page.locator('.world').evaluate((canvas,{cells,top,bottom}) => {
    const blocked=cells.filter(([x,y])=>document.elementFromPoint(x,y)!==canvas)
    const bounds = selector => document.querySelector(selector)?.getBoundingClientRect()
    return {
      blocked,top,bottom,hud:bounds('.battleTop').bottom,
      dock:bounds('.dock').top,hint:bounds('.fieldTip')?.toJSON(),
    }
  },{cells,top,bottom})
  assert.deepEqual(result.blocked, [], label + ' blocked deployment cells')
  assert(result.hud <= result.top && result.dock >= result.bottom, label + ' controls obscure the battlefield')
  if (result.hint) assert(result.hint.top >= result.bottom && result.hint.bottom <= result.dock,
    label + ' hint overlaps the dock or bottom lane ' + JSON.stringify(result))
}

async function exerciseBattleDialogs(page, label) {
  for (const selector of ['.stageTag','.weather','.energy','.battleHelp','.topright [aria-label="设置"]']) {
    await page.locator(selector).tap()
    await auditDialog(page, label + ' 战斗弹窗 ' + selector)
    if(selector==='.weather'){
      assert.equal(await page.locator('.stoneGrid>div').count(),3)
      await button(page,'元素反应 0 / 8').tap()
      assert.equal(await page.locator('.recipeGrid>div').count(),8)
      await auditDialog(page,label+' 环境反应手册')
      await button(page,'本波地形').tap()
      await page.locator('.stoneGrid').waitFor()
    }
    await page.locator('.close').tap()
  }
}

async function selectAndDeploy(page,touch){
 const card=await page.locator('.dock .gcard').first().boundingBox()
 assert(card,'battle guard card missing')
 const pointer = touch ? page.touchscreen.tap.bind(page.touchscreen) : page.mouse.click.bind(page.mouse)
 await pointer(card.x+card.width/2,card.y+card.height/2)
 const {cells}=await boardGeometry(page)
 const [x,y]=cells[2]
 const energy=page.locator('.energy strong')
 const before=Number(await energy.textContent())
 const cost=Number(await page.locator('.hand .gcard .cost').first().textContent())
 await pointer(x,y)
 await page.waitForTimeout(80)
 assert.equal(Number(await energy.textContent()),before-cost,'deployment cost did not match')
 await pointer(x,y)
 await page.waitForTimeout(80)
 const toast=await page.locator('.toast').textContent()
 assert(toast&&toast.includes('芽弓手'),`deployment did not select a guard ${toast||''}`)
}

async function exerciseMeteor(page,label,touch){
 const skill=button(page,'^星雨$')
 const keyboard=page.viewportSize().width===667
 if(keyboard){
  await page.keyboard.press('q')
  await page.keyboard.press('ArrowLeft')
  await auditBattle(page,label+' 键盘瞄准')
 }else await (touch?skill.tap():skill.click())
 const board=await boardGeometry(page)
 const point=(x,y)=>{
  const [left,top]=board.point(x,y)
  return touch?page.touchscreen.tap(left,top):page.mouse.click(left,top)
 }
 if(keyboard){
  await page.keyboard.press('Space')
  await page.getByRole('dialog',{name:'战斗暂停'}).waitFor()
  await point(8.5,.5)
  await page.getByRole('dialog').waitFor({state:'hidden'})
  assert.equal(await skill.locator('i').count(),0,label+' backdrop dismissal cast a meteor')
 }
 // Both banks are visible on the canvas. A miss must leave the skill armed.
 for(const x of [-.1,9.4]){
  await point(x,2.5)
  assert(await skill.evaluate(el=>el.classList.contains('active')),label+' lost meteor selection outside the grid')
  assert.equal(await skill.locator('i').count(),0,label+' spent meteor outside the grid')
  if(keyboard)assert.match(await page.locator('.fieldTip').innerText(),/第 3 行 第 4 列/)
 }
 await point(8.95,4.95)
 await skill.locator('i').waitFor()
 assert.equal(await page.locator('.aimCursor').count(),0)
 assert(!await skill.evaluate(el=>el.classList.contains('active')),label+' meteor stayed armed after a corner cast')
}

async function exerciseBattle(page,label,touch=true){
 const rect=await page.locator('canvas.world').boundingBox()
 assert(rect,`${label} battle canvas missing`)
 const width=page.viewportSize().width,height=page.viewportSize().height
 assert(rect.x>=-1&&rect.x+rect.width<=width+1&&rect.y>=-1&&rect.y+rect.height<=height+1,`${label} battle canvas clipped ${JSON.stringify(rect)}`)
 const dock=await page.locator('.dock').boundingBox()
 assert(dock&&dock.x>=-1&&dock.x+dock.width<=width+1&&dock.y>=-1&&dock.y+dock.height<=height+1,`${label} operation dock clipped ${JSON.stringify(dock)}`)
 const start=await button(page,'开始战斗').boundingBox()
 assert(start,`${label} start wave button missing`)
 assert(start.height>=(touch ? touchSize.action : 48),`${label} start wave control too small ${JSON.stringify(start)}`)
 assert(start.x>=-1&&start.x+start.width<=width+1&&start.y>=-1&&start.y+start.height<=height+1,`${label} start wave clipped ${JSON.stringify(start)}`)
 if (touch) {
  await auditBattle(page,label)
  await assertFirstView(page,label,'战斗')
  await exerciseBattleDialogs(page,label)
 }
 await selectAndDeploy(page,touch)
 await button(page,'开始战斗')[touch?'tap':'click']()
 await page.locator('.kills').waitFor()
 await page.waitForTimeout(100)
 assert.equal(await button(page,'开始战斗').count(),0,`${label} battle did not start`)
 if (touch) await auditBattle(page,label+' 开战后')
 await exerciseMeteor(page,label,touch)
 // The last enemy can fall between the meteor and the pause/leave taps.
 // Take one card directly, then resume the interrupted control after the dialog closes.
 const draft=page.getByRole('dialog',{name:'潮间赐福'})
 await page.addLocatorHandler(draft,()=>chooseBoon(page))
 await page.locator('.topright [aria-label="暂停"]').click()
 await page.getByRole('dialog').waitFor()
 if (touch) await auditDialog(page,label+' 暂停','战斗暂停')
 await button(page,'继续游戏').click()
 if (touch) {
  await button(page,'返回家园').tap()
  await auditDialog(page,label+' 离开','离开战场')
  await button(page,'继续守护').tap()
 }
 // The next interaction on a landscape phone is leaving this battle.
 if(!touch||!label.endsWith('landscape'))await page.removeLocatorHandler(draft)
}

async function enterBattle(page){
 await button(page,'主线战役').first().click()
 const {width,height}=page.viewportSize()
 await page.locator(height>width?'.chapter .mobileQuickAction':'.storyPage .details .gold').click()
 await page.locator('canvas.world').waitFor()
}

async function exerciseBattleKeyboard(page){
 const keys=async(...list)=>{for(const k of list)await page.keyboard.press(k)}
 const focused=async selector=>assert.equal(await page.locator(selector+':focus').count(),1,'Expected focus on '+selector)
 const tabTo=async selector=>{
  for(let i=0;i<24&&!await page.locator(selector+':focus').count();i++)await keys('Tab')
  await focused(selector)
 }
 const dialog=page.getByRole('dialog')
 const bag=page.locator('.energy')
 const meteor=button(page,'^星雨$')
 const start=page.locator('.start')
 const cell=async(row,col)=>{
  await focused('.world')
  const text=await page.locator('.fieldTip').innerText()
  assert(text.includes(`第 ${row} 行 第 ${col} 列`),'Unexpected target '+text)
  const target=await page.locator('.aimCursor').boundingBox()
  const board=await page.locator('.world').boundingBox()
  assert(Math.abs(target.x+target.width/2-board.x-(226+130*(col-.5))*board.width/1600)<1)
  assert(Math.abs(target.y+target.height/2-board.y-(151+114*(row-.5))*board.height/940)<1)
 }
 const energy=()=>bag.locator('strong').innerText()

 await enterBattle(page)
 await tabTo('.energy')
 for(const key of ['Space','Enter']){
  await keys(key)
  assert.equal(await start.count(),1,key+' on backpack started the battle')
  assert.equal(await dialog.getAttribute('aria-label'),'战斗背包')
  await keys('Tab')
  await focused('.close')
  await keys('Shift+Tab')
  await focused('.listItem button:enabled')
  await keys('Tab','q','1','f')
  await focused('.close')
  assert.equal(await page.locator('.world.aiming').count(),0)
  assert.equal(await page.locator('.speed').innerText(),'1×')
  await keys(key==='Space'?'Escape':'Space')
  assert.equal(await dialog.count(),0)
  await focused('.energy')
 }
 await keys('Enter')
 await page.locator('.scrim').click({position:{x:25,y:25}})
 assert.equal(await dialog.count(),0)
 await focused('.energy')
 // Replacing one dialog with another must keep the original opener.
 await keys('Shift+Tab','Space')
 assert.equal(await dialog.getAttribute('aria-label'),'游戏设置')
 await keys('Escape')
 await focused('.topright [aria-label="设置"]')
 await keys('Shift+Tab','Shift+Tab','Shift+Tab')
 await focused('.weather')
 await keys('Enter','Shift+Tab','Enter')
 await dialog.getByRole('button',{name:'返回战线'}).waitFor()
 await keys('Escape')
 await focused('.weather')
 await keys('Tab','Space')
 assert.equal(await page.locator('.speed').innerText(),'2×')
 await keys('Enter','f')
 assert.equal(await page.locator('.speed').innerText(),'1×')

 await tabTo('.hand .gcard:first-child')
 await keys('Space')
 await cell(3,5)
 await keys('Enter') // The starting wall occupies the centre.
 assert.equal(await energy(),'200')
 assert.equal(await page.locator('.toast').innerText(),'此处已有守卫')
 await keys('ArrowLeft','ArrowLeft','ArrowUp','ArrowUp','Enter')
 assert.equal(await energy(),'125')
 await keys('r','ArrowLeft','ArrowLeft','ArrowUp','ArrowUp','Enter')
 assert.equal(await energy(),'200')
 await keys('1')
 await cell(3,5)
 await keys('Escape','q')
 assert.equal(await page.locator('.world.aiming').count(),0)
 assert.equal(await start.count(),1)
 await keys('Control+Space','Control+f')
 assert.equal(await start.count(),1)
 assert.equal(await page.locator('.speed').innerText(),'1×')
 await keys('Space')
 assert.equal(await start.count(),0,'Space on the battlefield must start the battle')

 await keys('q','ArrowDown','ArrowDown','ArrowDown',...Array(5).fill('ArrowLeft'))
 await cell(5,1)
 // Dismissing a pause over a playable cell must not cast the armed skill.
 const board=await page.locator('.world').boundingBox()
 await keys('Space')
 await dialog.waitFor()
 await page.mouse.click(board.x+(226+130*8.5)*board.width/1600,board.y+(151+114*.5)*board.height/940,{delay:80})
 assert.equal(await dialog.count(),0)
 await cell(5,1)
 assert.equal(await meteor.locator('i').count(),0)
 await keys('Escape')
 assert.equal(await dialog.count(),0)
 assert.equal(await meteor.locator('i').count(),0)
 assert.equal(await page.locator('.aimCursor').count(),0)
 await tabTo('.energy')
 await keys('Space')
 assert.equal(await dialog.getAttribute('aria-label'),'战斗背包')
 await keys('Escape')
 await focused('.energy')
 await keys('q',...Array(5).fill('ArrowRight'),'ArrowUp','ArrowUp','ArrowUp')
 await cell(1,9)
 await keys('Space')
 assert.equal(await dialog.getAttribute('aria-label'),'战斗暂停')
 await keys('ArrowDown','Tab','Tab','Tab','Tab','Enter')
 assert.equal(await dialog.getAttribute('aria-label'),'游戏设置')
 await keys('Tab','Tab')
 const volume=dialog.locator('input[type=range]').first()
 const initial=Number(await volume.inputValue())
 await keys('ArrowLeft')
 assert.equal(Number(await volume.inputValue()),initial-1)
 await keys('ArrowRight')
 assert.equal(Number(await volume.inputValue()),initial)
 await keys('Escape')
 assert.equal(await dialog.getAttribute('aria-label'),'战斗暂停')
 await keys('Escape')
 await cell(1,9)
 await keys('Enter')
 await meteor.locator('i').waitFor()
 assert.equal(await page.locator('.aimCursor').count(),0)
 assert.equal(await page.locator('.world.aiming').count(),0)
 await keys('q')
 assert.equal(await page.locator('.world.aiming').count(),0,'Cooling meteor was armed again')
 await keys('Space','Tab','Tab','Enter')
 assert.equal(await dialog.count(),0)
 await focused('.world')
 console.log('Battle keyboard, dialog focus, deployment, recycling and corner meteor passed')
}

async function exerciseSeasonRollover(browser){
 const p=await browser.newPage({viewport:{width:1280,height:720},timezoneId:'America/New_York'})
 p.setDefaultTimeout(8000)
 const errors=[]
 p.on('pageerror',error=>errors.push(error.message))
 p.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
 try{
  await p.clock.setFixedTime(new Date('2026-12-31T23:59:00-05:00'))
  await p.goto(url,{waitUntil:'networkidle'})
  // Load an old save with a ripe plot and unclaimed tasks. From here all
  // experience and pass rewards must come through actual UI actions.
  await p.evaluate(async()=>{
   const {KEY,fresh,rollover}=await import('/src/game/profile.ts')
   const q=rollover(fresh())
   q.xp=1999
   q.daily=[30,1,6];q.weekly=[1000,6,42]
   q.kills=1000;q.placed=42;q.wins=6;q.stars[0]=3
   q.plots[0]={crop:0,time:Date.now()-1800000}
   delete q.seasonAlbum
   localStorage.setItem(KEY,JSON.stringify(q))
  })
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('verdant-bastion.v2')))
  const back=()=>button(p,'^返回$').click()
  await p.reload({waitUntil:'networkidle'})
  await button(p,'^温室$').click()
  await p.locator('.garden p').filter({hasText:'1 赛季经验和 2 徽章经验'}).waitFor()
  await button(p,'^收获$').click()
  assert.equal((await saved()).xp,2000)
  assert.deepEqual((await saved()).seasonAlbum,{'2026-12':2})
  await p.locator('.garden p').filter({hasText:'还差 298'}).waitFor()
  await back()
  await button(p,'^任务与成就$').click()
  for(const category of ['每日任务','每周任务','成就收藏']){
   await button(p,'^'+category+'$').click()
   await button(p,'全部领取').click()
   assert(await button(p,'全部领取').isDisabled())
  }
  await p.getByRole('status').filter({hasText:'收藏年轮徽章「初芽」'}).waitFor()
  await back()
  const progress=await saved()
  assert.deepEqual(progress.seasonAlbum,{'2026-12':332})
  await button(p,'主题赛季').click()
  await p.locator('.albumLink').filter({hasText:'332 / 1000'}).click()
  assert.equal(await p.locator('.seasonBadge.owned').innerText(),'初芽\n已收藏')
  await p.keyboard.press('Escape')
  assert(await p.locator('.albumLink').evaluate(el=>document.activeElement===el))
  await p.locator('.season .listItem').last().locator('button').first().click()
  assert.equal((await saved()).coins,progress.coins+100)
  await back()
  await button(p,'^设置$').click()
  const [file]=await Promise.all([p.waitForEvent('download'),button(p,'导出存档').click()])
  await p.clock.setFixedTime(new Date('2027-01-01T00:01:00-05:00'))
  await p.locator('input[type=file]').setInputFiles(await file.path())
  await button(p,'确认恢复').click()
  await p.getByRole('dialog').waitFor({state:'hidden'})
  const jan=await saved()
  assert.deepEqual([jan.season,jan.xp,jan.pass],['2027-01',0,false])
  assert.deepEqual(jan.seasonAlbum,progress.seasonAlbum)
  assert(jan.claims.includes('pass2026-12-20'))
  await p.reload({waitUntil:'networkidle'})
  await button(p,'主题赛季').click()
  assert(await p.locator('.season .listItem button').first().isDisabled())
  await p.locator('.albumLink').click()
  assert.equal(await p.locator('.seasonBadge.owned').count(),0)
  assert.match(await p.locator('.albumHistory').innerText(),/2026-12[\s\S]*初芽/)
  const panel=await p.locator('.pop').boundingBox()
  assert(panel.y>=0&&panel.y+panel.height<=720,'desktop album exceeds the viewport')
  assert.deepEqual(errors,[])
  console.log('Season XP, badge collection, year-end export, import and reload passed')
 }finally{await p.close()}
}

try{
 await waitForServer()
 const browser=await chromium.launch({headless:true})
 try{
  await exerciseSeasonRollover(browser)
  await exerciseDisasters(browser,url)
  for(const touch of [false,true]){
   await exerciseSkillText(browser,url,touch)
   await exerciseEvolution(browser,url,touch)
  }
  for(const viewport of viewports){
   const context=await browser.newContext({
    viewport:{width:viewport.width,height:viewport.height},
    hasTouch:viewport.touch,
    isMobile:viewport.touch,
    deviceScaleFactor:1,
   })
   const page=await context.newPage()
   page.setDefaultTimeout(8000)
   const errors=[]
   page.on('pageerror',error=>errors.push(`pageerror: ${error.message}`))
   page.on('console',message=>{if(message.type()==='error')errors.push(`console: ${message.text()}`)})
   await page.goto(url,{waitUntil:'networkidle'})
   if(viewport.height>viewport.width)await seedMobileRegressionProfile(page)
   audited = 0
   await exerciseHub(page,viewport.name)
   if(viewport.height>viewport.width)await exerciseMobileBottomActions(page,viewport.name)

   await enterBattle(page)
   assert.equal(await page.locator('.battleOrientation').count(),0,viewport.name+' blocked by orientation prompt')
   if(viewport.height>viewport.width){
    await page.locator('.portraitBattle:not([inert])').waitFor()
    await auditBattle(page,viewport.name+' 竖屏布阵')
    const safe=await page.addStyleTag({content:'.game{--safe-top:47px;--safe-bottom:34px}'})
    await auditBattle(page,viewport.name+' 安全区')
    const hud=await page.locator('.battleTop').boundingBox(),dock=await page.locator('.dock').boundingBox()
    assert(hud.y>=47&&dock.y+dock.height<=viewport.height-34)
    await safe.evaluate(el=>el.remove())
    await checkPortraitOpening(page)
    await exerciseBattle(page,viewport.name)
    await page.setViewportSize(viewport.height===844 ? {width:844,height:390} : {width:667,height:375})
    await page.locator('.arena:not(.portraitBattle):not([inert])').waitFor()
    await auditBattle(page,viewport.name+' 旋转后')
    assert.equal(await page.locator('.start').count(),0,'rotation restarted combat')
   }else{
    await exerciseBattle(page,viewport.name)
    await exerciseSpecialBattles(page,viewport.name)
    if(viewport.width===667)await exerciseDraft(page,true)
   }
   if(errors.length)throw new Error(`${viewport.name} runtime errors\n${errors.join('\n')}`)
   assert.equal(auditErrors.length, 0, auditErrors.join("\n"))
   await context.close()
   console.log(`${viewport.name}: passed (${audited} geometry checks)`)
  }

  for(const viewport of [{name:'1280x720-desktop',width:1280,height:720},{name:'1600x940-desktop',width:1600,height:940}]){
   const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1})
   const page=await context.newPage();const errors=[]
   page.on('pageerror',error=>errors.push(`pageerror: ${error.message}`))
   page.on('console',message=>{if(message.type()==='error')errors.push(`console: ${message.text()}`)})
   await page.goto(url,{waitUntil:'networkidle'})
   await button(page,'设置').click();await page.getByRole('dialog').waitFor();await page.getByRole('button',{name:'关闭',exact:true}).click()
   if(viewport.width===1280){
    await exerciseArtEdges(page)
    await exerciseEvolutionFrames(page)
    await exerciseCompanions(page)
    await exerciseEndlessDraft(page)
    await exerciseDraft(page)
    await exerciseTunnels(page)
    await exerciseEnvironment(page)
    await exerciseBattleKeyboard(page)
    await page.reload({waitUntil:'networkidle'})
   }
   await enterBattle(page);await exerciseBattle(page,viewport.name,false)
   assert.equal(await page.locator('.battleOrientation').count(),0,`${viewport.name} desktop orientation guard unexpectedly visible`)
   if(errors.length)throw new Error(`${viewport.name} runtime errors\n${errors.join('\n')}`)
   await context.close();console.log(`${viewport.name}: passed`)
  }
 }finally{await browser.close()}
}finally{
 try{if(server.pid)process.kill(-server.pid,'SIGTERM')}catch{server.kill('SIGTERM')}
}
