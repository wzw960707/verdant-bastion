// Run with node tests/battleInteractions.browser.mjs or ENGINE=webkit for mobile WebKit.
import { strict as assert } from 'node:assert'
import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'
import { boardGeometry, exercisePlacement } from './board.browser.mjs'

const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, watch: null } })
const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
let browser

async function exerciseBattle(width, height) {
  const touch = width < 1000
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: touch, hasTouch: touch, reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.setDefaultTimeout(12000)
  const click = el => touch ? el.tap() : el.click()
  const button = name => page.getByRole('button', { name, exact: true })
  const dialog = page.getByRole('dialog')
  const archer = button('部署芽弓手')
  const recycle = button('回收')
  const details = page.locator('.guardDetails')

  await page.goto(server.resolvedUrls.local[0])
  await click(page.locator('.welcome button'))
  await click(page.locator('.storyPage .levelStart'))
  await page.locator('canvas.world').waitFor()
  const { cells } = await boardGeometry(page)
  const point = (col, row) => touch
    ? page.touchscreen.tap(...cells[row * 9 + col])
    : page.mouse.click(...cells[row * 9 + col])

  // Empty cells, double taps, full refunds, tool switching and explicit cancellation.
  await exercisePlacement(page, touch)
  // Observe the real battle started by the button, without adding a game debug API.
  await page.evaluate(async () => {
    const { Battle } = await import('/src/game/battle.ts')
    const start = Battle.prototype.start
    Battle.prototype.start = function () {
      Battle.prototype.start = start
      window.run = this
      start.call(this)
    }
  })
  await click(page.locator('.start'))
  await click(archer)
  await point(4, 0)
  await point(5, 0)
  assert.match(await page.locator('.fieldReadout .toast').innerText(), /灵露不足，还需 \d+/)
  assert.equal(await archer.getAttribute('aria-pressed'), 'true')
  assert.equal(await page.evaluate(() => !!window.run.at(5, 0)), false)

  async function checkReading() {
    await dialog.waitFor()
    const before = await page.evaluate(() => {
      const { phase, time, energy } = window.run
      return { phase, time, energy }
    })
    assert.equal(before.phase, 'playing')
    assert.equal(await page.locator('.arena[inert]').count(), 1)
    await page.keyboard.press('r')
    await page.waitForFunction(({ time, energy }) =>
      window.run.time > time + 0.2 && window.run.energy > energy &&
      Number(document.querySelector('.energy strong').textContent) > Math.floor(energy), before)
    assert.equal(await dialog.count(), 1)
    assert.equal(await page.locator('.hand .gcard[aria-pressed=true]').count(), 1)
  }

  for (const selector of ['.stageTag', '.wave', '.weather', '.battleHelp']) {
    await click(page.locator(selector))
    await checkReading()
    if (selector === '.weather') {
      await click(button('查看本关规则'))
      await button('返回战线').waitFor()
      await checkReading()
    }
    await page.keyboard.press('Escape')
    await page.locator('.arena:not([inert])').waitFor()
    assert.equal(await dialog.count(), 0)
    assert.equal(await page.evaluate(() => window.run.active), true)
    if (!touch) assert.equal(await page.locator(selector + ':focus').count(), 1)
  }

  // Natural income makes the same square affordable without reselecting a card.
  await page.waitForFunction(() => window.run.energy >= window.run.cost(0, 5, 0))
  assert.equal(await archer.getAttribute('aria-pressed'), 'true')
  await point(5, 0)
  assert.equal(await page.evaluate(() => window.run.at(5, 0)?.id), 0)
  await click(recycle)
  await point(5, 0)
  await point(4, 0)
  assert.equal(await recycle.getAttribute('aria-pressed'), 'true')
  assert.equal(await page.evaluate(() => !!(window.run.at(4, 0) || window.run.at(5, 0))), false)
  await click(recycle)

  await point(0, 1)
  assert.match(await details.innerText(), /升级后每次产露 28/)
  assert.match(await details.innerText(), /每次产露 24、/)
  await click(page.locator('.guardUpgrade'))
  assert.match(await details.innerText(), /升级后每次产露 32/)
  assert.match(await details.innerText(), /每次产露 28、/)
  assert.match(await button('部署日铃灵').getAttribute('aria-description'), /每次产露 24、/)
  await point(0, 3)
  assert.match(await details.innerText(), /每次产露 24、/)
  await click(button('进化'))
  await point(0, 1)
  await page.locator('.evolution').waitFor()
  assert.match(await page.locator('.draftFooter').innerText(), /原产露 28/)
  for (const [i, amount] of [38, 28, 20].entries()) {
    assert((await page.locator('.branch').nth(i).innerText()).includes('产露 ' + amount + '、'))
  }
  assert.equal(await page.evaluate(() => window.run.paused), true)
  await click(button('关闭'))
  for (const name of ['战斗背包', '暂停', '设置']) {
    await click(button(name))
    await dialog.waitFor()
    assert.equal(await page.evaluate(() => window.run.paused), true)
    await click(button('关闭'))
    if (name === '设置') await click(button('继续游戏'))
    assert.equal(await page.evaluate(() => window.run.active), true)
  }

  // End the wave under the guide, then the battle under the level briefing.
  // The next real simulation step must replace the open panel in both cases.
  await click(button('战斗指南'))
  await page.evaluate(() => {
    const b = window.run
    b.cursor += b.upcoming.length
    b.enemies = []
  })
  await page.getByRole('dialog', { name: '潮间赐福' }).waitFor()
  assert.equal(await dialog.count(), 1)
  await page.keyboard.press('1')
  await page.locator('.draft').waitFor({ state: 'detached' })
  await click(page.locator('.stageTag'))
  await page.evaluate(() => { window.run.hp = 0 })
  await page.locator('.result').waitFor()
  assert.equal(await dialog.count(), 1)
  assert.deepEqual(errors, [])
  console.log(engine.name(), width + '×' + height, 'placement, recycling, live rules, bell upgrades and modal transitions passed')
  await page.close()
}

try {
  await server.listen()
  browser = await engine.launch()
  for (const [width, height] of [[1280, 720], [390, 844], [667, 375]]) await exerciseBattle(width, height)
} finally {
  await browser?.close()
  await server.close()
}
