const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({
    channel: process.env.QA_CHANNEL || 'chrome',
  })
  try {
    const p = await b.newPage(),
      errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(6000)
    for (const [width, height, n, rotate] of [
      [390, 844, 2],
      [844, 390, 2],
      [360, 740, 3],
      [812, 375, 3],
      [390, 844, 3, true],
      [1440, 900, 2],
      [320, 568, 3],
    ]) {
      await p.setViewportSize({ width, height })
      await p.goto(
        (process.env.GAME_URL || 'http://127.0.0.1:8088/') + 'gostop.html',
      )
      const data = await p.evaluate(async (n) => {
        const { start, play, ai, month, choices } = await import(
          './gostop-engine.mjs'
        )
        for (let seed = 1; seed < 1000; seed++) {
          let g = start(seed, n)
          while (g.phase !== 'end') {
            const c = g.players[0].hand.find(
              (c) =>
                month(c) === 1 &&
                !g.board.some((v) => v.length && month(v[0]) === month(c)) &&
                !choices(g).includes(c + ':0:shake') &&
                !choices(g).some(
                  (a) => a.startsWith(c + ':') && a.endsWith('shake'),
                ),
            )
            if (
              !g.turn &&
              g.phase === 'play' &&
              c != null &&
              g.players.every((q) => q.won.length >= 5) &&
              g.players.some((q) => q.won.length >= 8)
            ) {
              g.level = 'Medium'
              g.roundId = 'layout' + seed
              localStorage['gostop.solo.v1'] = JSON.stringify(g)
              localStorage.gsWide = '0'
              return {
                c,
                count: g.players.reduce((t, q) => t + q.won.length, 0),
              }
            }
            g = play(g, ai(g, 'Medium'))
          }
        }
      }, n)
      assert(data && data.c < 4, 'unmatched January fixture')
      await p.reload()
      await p.click('[data-act=resume]')
      if (rotate) await p.click('#wide')
      await p.waitForFunction(() =>
        [...document.images].every((i) => i.naturalWidth),
      )
      const result = await p.evaluate(() => ({
        count: document.querySelectorAll('.pile img').length,
        bad: [
          ...document.querySelectorAll(
            '.pile img,#hand button,#field button:not(.empty),#deck,#full',
          ),
        ]
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return (
              !r.width ||
              !r.height ||
              r.left < -1 ||
              r.top < -1 ||
              r.bottom > innerHeight + 1 ||
              r.right > innerWidth + 1
            )
          })
          .map((e) => e.outerHTML.slice(0, 60)),
      }))
      console.log(width, height, n, rotate, result)
      if (process.env.GS_SHOTS)
        await p.screenshot({
          path: process.env.GS_SHOTS + '/gs-' + width + '-' + n + '.png',
        })
      assert.equal(result.count, data.count)
      assert.deepEqual(result.bad, [])
      await p.click('#full')
      await p.waitForSelector('#full[aria-pressed=true]')
      await p.click('#full')
      await p.click('[data-act="card' + data.c + '"]')
      await p.waitForFunction(
        (c) =>
          !JSON.parse(localStorage['gostop.solo.v1']).players[0].hand.includes(
            c,
          ),
        data.c,
      )
    }
    assert.deepEqual(errors, [])
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
