// Run with qa/serve.cjs and demo-century Auth + Database emulators.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
const url =
  (process.env.GAME_URL || 'http://127.0.0.1:8088/') + 'gostop.html?emulator'
;(async () => {
  const browser = await chromium.launch({
    channel: process.env.QA_CHANNEL || 'chrome',
  })
  const errors = []
  async function page(w = 390) {
    const p = await browser.newPage({ viewport: { width: w, height: 844 } })
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(16000)
    await p.goto(url)
    return p
  }
  const click = (p, a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .click()
  try {
    const a = await page(),
      b = await page(1024),
      c = process.env.GS_TWO ? null : await page(),
      pages = [a, b, c].filter(Boolean)
    await click(a, 'solo')
    await click(a, 'draw0')
    await a.waitForSelector('#hand button')
    assert(
      await a.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
    await a.waitForFunction(() =>
      [...document.images].every((i) => i.naturalWidth > 0),
    )
    await a.screenshot({ path: require('os').tmpdir() + '/gs-phone.png' })
    await a.waitForFunction(() => {
      const g = JSON.parse(localStorage['gostop.solo.v1'])
      return g.phase === 'end' || g.turn === 0
    })
    const move = await a.evaluate(async () => {
      const { choices } = await import('./gostop-engine.mjs')
      return choices(JSON.parse(localStorage['gostop.solo.v1'])).find((x) =>
        x.includes(':'),
      )
    })
    if (move) {
      const [card, slot] = move.split(':')
      await a
        .locator('[data-act="card' + card + '"]')
        .dragTo(a.locator('[data-act="slot' + slot + '"]'), { force: true })
      await a.waitForFunction(
        (c) =>
          !JSON.parse(localStorage['gostop.solo.v1']).players[0].hand.includes(
            +c,
          ),
        card,
      )
    }
    await a.reload()
    await click(a, 'resume')
    await a.locator('#menu').click()
    const user = 'gs' + Date.now().toString(36).slice(-7),
      pass = 'test-only-' + Date.now()
    await a.evaluate(([u, p]) => Wallet.register(u, p), [user, pass])
    await a.selectOption('#count', String(pages.length))
    await click(a, 'invite')
    await a.waitForSelector('#link')
    for (const guest of pages.slice(1)) {
      await guest.goto(a.url())
      await guest.waitForSelector('#link')
    }
    await click(a, 'begin')
    for (const p of pages) await click(p, 'next')
    await b.reload()
    await b.waitForSelector('#field button')
    console.log(pages.length, 'seats joined and restored')
    for (let step = 0; step < 550; step++) {
      if (errors.length) throw Error(errors.join(' / '))
      if (
        await a
          .locator('#notice')
          .innerText()
          .then((t) => /승리|무승부/.test(t))
      )
        break
      for (const p of pages) {
        const err = await p.locator('#error').textContent()
        assert(!err, err)
        await p.evaluate(() => {
          if (
            document.querySelector('.back') &&
            document.querySelector('#notice').textContent.includes('고르세요')
          ) {
            document.querySelector('.back').click()
            return
          }
          if (
            !document.querySelector('#mine .active') ||
            document.querySelector('.fly')
          )
            return
          const el =
            document.querySelector(
              '[data-act="stop"],[data-act="win"],[data-act="pi"]',
            ) ||
            document.querySelector(
              '#actions button:not([data-act="next"]),#field .target,#hand button',
            )
          el?.click()
        })
      }
      await a.waitForTimeout(130)
    }
    await a.waitForSelector('[data-act="next"]')
    await pages.at(-1).waitForSelector('[data-act="next"]')
    const chips = await Promise.all(
      pages.map((p) => p.evaluate(() => Wallet.chips)),
    )
    assert.equal(
      chips.reduce((a, b) => a + b),
      1000 * pages.length,
    )
    await a.reload()
    await a.waitForSelector('[data-act="next"]')
    assert.equal(await a.evaluate(() => Wallet.chips), chips[0])
    await a.evaluate(() => Wallet.sync())
    const d = await page()
    await d.evaluate(([u, p]) => Wallet.login(u, p), [user, pass])
    assert.equal(await d.evaluate(() => Wallet.chips), chips[0])
    console.log('settlement, reload, second device', chips)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => process.exit(process.exitCode || 0))
