// Run with node tests/guardUpgrades.browser.mjs, or ENGINE=webkit for mobile WebKit.
import { strict as assert } from 'node:assert'
import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'
import { boardGeometry } from './board.browser.mjs'

const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, watch: null } })
const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
let browser

async function checkLayout(page) {
  const issues = await page.evaluate(async () => {
    await document.fonts.ready
    const errors = []
    const check = (el, parent) => {
      const r = el.getBoundingClientRect(), p = parent.getBoundingClientRect()
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1 ||
          r.left < p.left - 1 || r.top < p.top - 1 || r.right > p.right + 1 || r.bottom > p.bottom + 1)
        errors.push([el.className || el.tagName, el.textContent, r.toJSON(), p.toJSON()])
    }
    const button = document.querySelector('.guardUpgrade')
    const area = document.querySelector('.fieldReadout')
    const energy = document.querySelector('.energy')
    check(button, area)
    check(energy, document.querySelector('.dock'))
    check(energy.querySelector('strong'), energy)
    for (const child of button.children) check(child, button)
    const r = button.getBoundingClientRect()
    if (Math.min(r.width, r.height) < 36 || !button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)))
      errors.push('button unreachable')
    for (const node of document.querySelectorAll('.toast, .weather, .battleHelp, .dock')) {
      const a = node.getBoundingClientRect()
      if (a.right > r.left && a.left < r.right && a.top < r.bottom && a.bottom > r.top) errors.push(node.className)
    }
    if (area.closest('.portraitBattle')) {
      const info = area.querySelector('.guardInfo')
      const reason = info.querySelector('strong')
      const details = info.querySelector('.guardDetails')
      check(info, area.querySelector('.fieldMessages'))
      if (reason) {
        check(reason, info)
        if (reason.getBoundingClientRect().bottom > details.getBoundingClientRect().top)
          errors.push('upgrade notice overlaps guard details')
      }
      const kills = document.querySelector('.kills')
      if (kills) {
        check(kills, kills.parentElement)
        for (const child of kills.children) check(child, kills)
        // Keep the whole count clear of a 48px floating menu inset by 12px.
        if (kills.getBoundingClientRect().right > innerWidth - 60) errors.push('kill count under menu')
      }
    }
    return errors
  })
  assert.deepEqual(issues, [], JSON.stringify([page.viewportSize(), issues]))
}

try {
  await server.listen()
  browser = await engine.launch()
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  page.setDefaultTimeout(20000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(server.resolvedUrls.local[0])
  await page.locator('.welcome button').tap()
  await page.locator('.storyPage .levelStart').tap()
  const button = page.locator('.guardUpgrade')
  const energy = () => page.locator('.energy strong').textContent()
  const select = async (col, row) => page.touchscreen.tap(...(await boardGeometry(page)).cells[row * 9 + col])
  async function expectQuote(level, price) {
    await page.getByRole('button', { name: '升级芽弓手，当前战斗等级 ' + level + '，下次需要 ' + price + ' 灵露' }).waitFor()
    assert.equal(await button.locator('span').textContent(), '战斗 ' + level + ' 级')
    assert.equal((await button.locator('b').textContent()).replace(/\s/g, ''), '升级' + price)
  }
  await page.locator('.world').waitFor()
  // Capture the actual run on the first tap. Later we can fund a long-run
  // price without changing the game or rendering substitute DOM.
  await page.evaluate(async () => {
    const { Battle } = await import('/src/game/battle.ts')
    const buy = Battle.prototype.upgradeGuard
    Battle.prototype.upgradeGuard = function (u) {
      Battle.prototype.upgradeGuard = buy
      window.run = this
      return buy.call(this, u)
    }
  })
  await select(1, 0)
  await expectQuote(1, 35)
  await checkLayout(page)
  const initial = Number(await energy())
  await button.tap()
  await expectQuote(2, 48)
  assert.equal(Number(await energy()), initial - 35)
  await select(1, 4)
  await expectQuote(1, 35)
  await select(1, 0)
  await expectQuote(2, 48)
  await button.tap()
  await expectQuote(3, 67)
  assert.equal(Number(await energy()), initial - 83)
  await page.locator('.start').tap()
  await select(1, 0)
  await button.tap()
  await expectQuote(4, 92)
  assert.equal(await page.evaluate(() => window.run.at(1, 0).upgradePaid), 150)
  assert.equal(await button.isDisabled(), true)
  assert.match(await page.locator('.toast').innerText(), /灵露不足/)
  await checkLayout(page)
  for (const [width, height] of [[320,568], [390,844], [430,932]]) {
    await page.setViewportSize({ width, height })
    await page.waitForFunction(() => document.querySelector('.arena').clientWidth === innerWidth)
    await page.evaluate(() => {
      const b = window.run
      b.kills = 333
      b.energy = b.guardUpgradeQuote(b.at(1, 0)).cost
    })
    await select(1, 0)
    await button.tap()
    await page.locator('.guardInfo strong').filter({ hasText: '灵露不足' }).waitFor()
    assert.match(await page.locator('.kills strong').innerText(), /^\d{3}$/)
    await checkLayout(page)
  }
  await page.getByRole('button', { name: '暂停', exact: true }).tap()
  await page.getByRole('button', { name: '重新挑战', exact: true }).tap()
  await page.locator('.start').waitFor()
  await select(1, 0)
  await expectQuote(1, 35)
  // Capture the restarted battle with a real tap, then buy through the old
  // balance ceiling using the same API used by the controls.
  await page.evaluate(async () => {
    const { Battle } = await import('/src/game/battle.ts')
    const buy = Battle.prototype.upgradeGuard
    Battle.prototype.upgradeGuard = function (u) {
      Battle.prototype.upgradeGuard = buy
      window.run = this
      return buy.call(this, u)
    }
  })
  await button.tap()
  await expectQuote(2, 48)
  const sizes = [[320,568,0], [360,640,0], [390,844,0], [430,932,0],
    [568,320,20], [667,375,32], [844,390,47], [932,430,59], [1280,720,0]]
  for (const [width, height, inset] of sizes) {
    await page.setViewportSize({ width, height })
    await page.locator(height > width ? '.portraitBattle' : '.arena:not(.portraitBattle)').waitFor()
    const level = 101 + sizes.findIndex(s => s[0] === width) * 125
    const price = await page.evaluate(({ level, inset }) => {
      for (const side of ['left', 'right']) document.querySelector('.game').style.setProperty('--safe-' + side, inset + 'px')
      const b = window.run, u = b.at(1, 0)
      while (u.battleLevel < level) {
        b.energy = b.guardUpgradeQuote(u).cost
        const issue = b.upgradeGuard(u)
        if (issue) throw Error(issue)
      }
      const cost = b.guardUpgradeQuote(u).cost
      b.energy = cost + 1
      return cost
    }, { level, inset })
    await expectQuote(level, price)
    await checkLayout(page)
    await button.tap()
    assert.equal(await energy(), '1')
    await expectQuote(level + 1, 35 + 10 * level + 3 * level ** 2)
    await checkLayout(page)
  }
  assert.deepEqual(errors, [])
  console.log(engine.name(), 'battle upgrades, restart and high-level HUD passed at', sizes.map(([w,h]) => w+'×'+h).join(', '))
} finally {
  await browser?.close()
  await server.close()
}
