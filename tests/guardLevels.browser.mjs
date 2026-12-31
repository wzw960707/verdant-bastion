// Run with node tests/guardLevels.browser.mjs or ENGINE=webkit for mobile WebKit.
import { strict as assert } from 'node:assert'
import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'
import { openHubPage } from './hub.browser.mjs'

const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, watch: null } })
const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
let browser

// Check before tapping, so Playwright cannot scroll a clipped button into view for us.
async function checkPanel(page) {
  const issues = await page.locator('.heroInfo').evaluate(async panel => {
    await document.fonts.ready
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const errors = []
    for (const el of [panel, ...panel.querySelectorAll('.heroHead, .guardStats, th, td, .heroActions, .heroActions *')]) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) errors.push(el.tagName + ' overflow ' + el.textContent)
    }
    for (const el of panel.querySelectorAll('.guardStats, .heroActions button')) {
      const r = el.getBoundingClientRect()
      if (el.matches('button') && r.height < 40) errors.push('short tap target')
      for (const y of [r.top + 2, r.bottom - 2]) {
        if (!el.contains(document.elementFromPoint(r.left + r.width / 2, y))) errors.push('clipped ' + el.textContent)
      }
    }
    return errors
  })
  assert.deepEqual(issues, [])
}

try {
  await server.listen()
  browser = await engine.launch()
  for (const [width, height, inset = 0] of [[320, 568], [390, 844], [568, 320, 20], [667, 375, 32], [844, 390, 47]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
    page.setDefaultTimeout(10000)
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('verdant-bastion.v2')))
    const action = page.locator('.levelUp')
    const row = index => page.locator('.guardStats tbody tr').nth(index).locator('td').allTextContents()
    async function open() {
      await page.reload()
      await page.locator('.homeView').waitFor()
      await page.locator('.game').evaluate((el, inset) => {
        for (const side of ['left', 'right']) el.style.setProperty('--safe-' + side, inset + 'px')
      }, inset)
      await openHubPage(page, '守卫殿堂', 'tap')
      await page.locator('.teamLine button').first().tap()
    }
    await page.goto(server.resolvedUrls.local[0])
    await page.evaluate(async () => {
      const { fresh, KEY } = await import('/src/game/profile.ts')
      const p = fresh()
      p.coins = 980
      p.gems = 5
      p.levels[0] = 14
      p.levels[2] = 10000
      p.talents[2] = 2
      p.advancementRanks[2] = 5
      localStorage.setItem(KEY, JSON.stringify(p))
    })
    await open()
    for (const [level, price] of [[15, '980 金币'], [16, '5 晶石']]) {
      await checkPanel(page)
      assert.match(await action.innerText(), new RegExp(`升至 ${level} 级\\s*${price}`))
      const next = await row(1)
      assert.equal(next.length, 3)
      assert.ok(Number(next[0]) > Number((await row(0))[0]))
      await action.tap()
      assert.deepEqual(await row(0), next)
      const p = await read()
      assert.deepEqual([p.levels[0], p.coins, p.gems], [level, 0, level === 15 ? 5 : 0])
    }
    await open()
    await checkPanel(page)
    assert.match(await page.locator('.heroBio strong').innerText(), /Lv\. 16/)
    assert.equal(await action.isDisabled(), true)
    assert.match(await action.innerText(), /还差 6 晶石/)
    await page.locator('.rosterGrid .gcard').filter({ hasText: '岩木卫' }).tap()
    await checkPanel(page)
    assert.match(await action.innerText(), /升至 10001 级/)
    await page.locator('.rosterGrid .gcard').filter({ hasText: '灯火灵' }).tap()
    assert.match(await action.innerText(), /首通/)
    assert.equal(await action.isDisabled(), true)
    assert.deepEqual(errors, [])
    console.log(`${width}×${height} 升级预览、扣款、重载和锁定状态通过`)
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
