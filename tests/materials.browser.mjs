// Run with node tests/materials.browser.mjs
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { openHubPage } from './hub.browser.mjs'

// Compare the actual painted pixels, so a non-empty but unrelated gem,
// relic or seal cannot pass. CSS can scale the same art for each surface.
async function checkIcon(row, name) {
  const icon = row.locator('canvas.icon')
  assert.equal(await icon.count(), 1, row.toString())
  await icon.scrollIntoViewIfNeeded()
  const problems = await icon.evaluate(async (el, name) => {
    const { iconCanvas } = await import('/src/art/items.ts')
    const ref = document.createElement('canvas')
    ref.width = el.width
    ref.height = el.height
    ref.getContext('2d').drawImage(iconCanvas(name), 0, 0, ref.width, ref.height)
    const errors = []
    if (el.toDataURL() !== ref.toDataURL()) errors.push('unexpected artwork')
    const r = el.getBoundingClientRect()
    if (r.width < 14 || r.width !== r.height || !el.checkVisibility({ checkVisibilityCSS: true }))
      errors.push('size ' + r.width + ' × ' + r.height)
    for (let p = el.parentElement; p; p = p.parentElement) {
      const b = p.getBoundingClientRect(), s = getComputedStyle(p)
      if ((p === el.parentElement || s.overflowX !== 'visible') && (r.left < b.left - 1 || r.right > b.right + 1))
        errors.push('outside width of ' + p.className)
      if ((p === el.parentElement || s.overflowY !== 'visible') && (r.top < b.top - 1 || r.bottom > b.bottom + 1))
        errors.push('outside height of ' + p.className)
    }
    if (r.top < -1 || r.left < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1)
      errors.push('outside viewport')
    return errors
  }, name)
  assert.deepEqual(problems, [], name + ' ' + row + ' ' + problems.join(', '))
}

async function exerciseMaterials(page) {
  const button = name => page.getByRole('button', { name, exact: true })
  const back = () => button('返回').click()
  const stone = selector => checkIcon(page.locator(selector).filter({ hasText: '彩石' }), 'prismStones')
  const core = selector => checkIcon(page.locator(selector).filter({ hasText: '元素晶核' }), 'elementCore')
  await page.locator('.homeView').waitFor()
  await checkIcon(page.getByRole('group', { name: '彩石余额' }), 'prismStones')
  await button('设置').click()
  await page.locator('.balanceOpen').click()
  await stone('.balanceMetrics span')
  await button('返回设置').click()
  await button('关闭').click()

  for (const mode of ['经典战役', '世界远征']) {
    await openHubPage(page, mode)
    await stone('.lootItems > span')
    await back()
  }
  await openHubPage(page, '守卫殿堂')
  await stone('.trainingSources b')
  await page.locator('.rosterGrid .gcard').filter({ hasText: '焰尾狐' }).click()
  await button('进阶').click()
  await stone('.rankMaterials > span')
  await core('.rankMaterials > span')
  await back()

  await openHubPage(page, '温室')
  await button('彩石').click()
  await stone('.seedSummary small')
  const seed = page.locator('.seedTray button').filter({ hasText: '雷晶蓟' })
  await seed.click()
  await core('.seedSummary small')
  await core('.seedTray button:has-text("雷晶蓟") .cropDrop')
  await stone('.seedTray button:has-text("雷晶蓟") .cropDrop')
  await button('种下雷晶蓟').first().click()
  for (const [i, name] of ['elementCore', 'prismStones'].entries())
    await checkIcon(page.locator('.plotYield .cropDrop').nth(i), name)
  await back()

  // Exercise both settlement branches, including the credit for a boss
  // killed before defeat. Leave the real reward calculation in place.
  for (const phase of ['won', 'lost']) {
    await openHubPage(page, '经典战役')
    await page.locator('.levelStart').click()
    await page.evaluate(async phase => {
      const { Battle } = await import('/src/game/battle.ts')
      const start = Battle.prototype.start
      Battle.prototype.start = function () {
        Battle.prototype.start = start
        start.call(this)
        this.kills = this.bossKills = 1
        this.phase = phase
      }
    }, phase)
    await page.locator('.start').click()
    const loot = phase === 'won' ? '.lootGrid li' : '.materialDrops > *'
    await page.locator(loot).first().waitFor()
    await stone(loot)
    await core(loot)
    await page.getByRole('dialog').getByRole('button', { name: '返回家园' }).click()
  }
}

const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, watch: null } })
let browser
try {
  await server.listen()
  browser = await chromium.launch()
  for (const [width, height] of [[390, 844], [320, 568], [568, 320], [667, 375], [1280, 720]]) {
    const mobile = width < 1000
    const page = await browser.newPage({
      viewport: { width, height }, hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce',
    })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.setDefaultTimeout(12000)
    await page.goto(server.resolvedUrls.local[0])
    await exerciseMaterials(page)
    assert.deepEqual(errors, [])
    await page.close()
    console.log(width + '×' + height + ' material art and bounds passed')
  }
} finally {
  await browser?.close()
  await server.close()
}
