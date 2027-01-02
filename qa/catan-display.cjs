'use strict';
// The whole screen and the long side on the ordinary Catan page: node qa/catan-display.cjs [folder for pictures]
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.GAME_URL || 'http://127.0.0.1:8088/', shots = process.argv[2];

(async () => {
  const browser = await chromium.launch(process.env.QA_CHANNEL ? { channel: process.env.QA_CHANNEL } : {});
  // lock: the phone turns the picture itself; refuse: it has a full screen but must be turned by hand; none: Safari on iPhone.
  for (const [kind, width, height] of [['lock', 390, 844], ['refuse', 360, 740], ['none', 375, 812], ['lock', 740, 360], ['desktop', 1280, 800]]) {
    const phone = kind !== 'desktop', page = await browser.newPage({ viewport: { width, height }, isMobile: phone, hasTouch: phone }), errors = [];
    page.setDefaultTimeout(8000);
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(kind => {
      window.turns = [];
      if (!screen.orientation) Object.defineProperty(screen, 'orientation', { value: {} });
      screen.orientation.lock = async way => { if (kind !== 'lock' || !document.fullscreenElement) throw new DOMException('no', 'NotSupportedError'); turns.push(way); };
      screen.orientation.unlock = () => turns.push('free');
      if (kind === 'none') { Element.prototype.requestFullscreen = undefined; Element.prototype.webkitRequestFullscreen = undefined; }
    }, kind);
    await page.goto(new URL('catan.html?mode=classic', base).href);
    await page.locator('#config .primary').click();
    const full = page.locator('#catanFull'), wide = page.locator('#catanWide'), note = page.locator('#catanDisplayNote');
    const on = () => page.evaluate(() => !!document.fullscreenElement), lit = key => key.getAttribute('aria-pressed');
    // Every key of the bar is whole, on one line and inside the map.
    const keys = await page.locator('.mapViewBar button:visible').evaluateAll(all => all.map(b => { const r = b.getBoundingClientRect(), m = b.closest('.map, header').getBoundingClientRect(); return { name: b.textContent, y: Math.round(r.y), tall: r.height, inside: r.left >= m.left && r.right <= m.right, whole: b.scrollWidth <= b.clientWidth + 1 }; }));
    assert.equal(keys.length, phone ? 3 : 2, JSON.stringify(keys));
    const long = phone && width > height;
    assert(keys.every(k => k.inside && k.whole && k.tall >= (long ? 36 : 40) && k.y === keys[0].y), JSON.stringify(keys));
    // On the long side everything stands on one line, and the map has all the height below it.
    if (long) {
      const at = await page.evaluate(() => { const h = document.querySelector('main > header'), m = document.querySelector('.map').getBoundingClientRect(); return { rows: [...h.querySelectorAll('a, button')].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.y + r.height / 2); }), wide: h.scrollWidth - h.clientWidth, top: m.top, map: m.height, seats: document.querySelector('#scores').scrollHeight - document.querySelector('#scores').clientHeight }; });
      assert(Math.max(...at.rows) - Math.min(...at.rows) <= 2 && at.wide <= 0 && at.top <= 44 && at.map >= height - 48 && at.seats <= 0, JSON.stringify(at));
    }
    // Four players, two of them with prizes, and the key cards of my own: all of it still fits beside the map.
    if (long) {
      assert(await page.evaluate(() => { const kept = state; state = Catan.start('classic', 4, 1); state.awards.road = 1; state.awards.army = 1; state.players[0].dev[1] = 2; state.awards.port = -1; render(); const e = document.querySelector('#scores'), fits = e.scrollHeight <= e.clientHeight + 1 && [...e.querySelectorAll('.seatPoints')].every(p => p.getBoundingClientRect().right <= p.closest('#scores > span').getBoundingClientRect().right); state = kept; render(); return fits; }));
    }
    // Every player's cards, knights and points can be read, and they are right.
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('#scores > span')].map(e => ['.res b', '.dev b', '.army b', '.seatPoints'].map(q => e.querySelector(q).textContent))), await page.evaluate(() => state.players.map((p, j) => [p.hand, [...p.dev, ...p.fresh]].map(h => String(h.reduce((a, n) => a + n, 0))).concat(String(p.army), Catan.points(state, j, j === 0) + '점'))));
    if (shots) await page.screenshot({ path: shots + '/display-' + kind + '-' + width + '.png' });
    await full.click();
    await page.waitForTimeout(300);
    assert.equal(await on(), kind !== 'none');
    assert.equal(await lit(full), String(kind !== 'none'));
    assert.equal(await note.isVisible(), kind === 'none');
    if (kind !== 'none') { await full.click(); await page.waitForFunction(() => !document.fullscreenElement); assert.equal(await lit(full), 'false'); }
    if (phone) {
      await wide.click();
      await page.waitForTimeout(300);
      assert.equal(await lit(wide), String(kind === 'lock'));
      assert.equal(await note.isVisible(), kind !== 'lock');
      if (kind === 'lock') {
        assert(await page.evaluate(() => turns.at(-1) === 'landscape' && !!document.fullscreenElement));
        await wide.click();
        await page.waitForFunction(() => !document.fullscreenElement && turns.at(-1) === 'free');
        assert.equal(await lit(wide), 'false');
      }
      if (shots && kind !== 'lock') await page.screenshot({ path: shots + '/display-' + kind + '-note.png' });
    }
    // While a place is chosen "취소" takes the corner of these keys: nothing may lie under it, and the places stand out.
    await page.evaluate(() => { let s; do { s = Catan.start('classic', 3); s.players.forEach(p => { p.ai = true; }); for (let i = 0; i < 900 && !(s.phase === 'turn' && s.turn === 0 && s.rolled); i++) Catan.play(s, Catan.ai(s)); s.players[0].hand = [5, 5, 5, 5, 5]; } while (!Catan.choices(s).some(a => a[0] === 'road')); s.players[0].ai = false; state = s; selected = 'road'; render(); });
    const back = page.locator('#mapNavigation button:visible').first();
    await back.waitFor();
    assert(await back.evaluate(b => { const r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }));
    assert.deepEqual([await full.isVisible(), await wide.isVisible()], [long, long]); // on the long side they are not in its way
    assert.deepEqual(await page.evaluate(() => [document.querySelectorAll('#board .dusk').length, document.querySelectorAll('#board .halo').length > 0]), [1, true]);
    await back.click();
    assert(await full.isVisible());
    assert.equal(await page.locator('#board .dusk').count(), 0);
    // Animals come to the lands that have grown, on a screen with room for them.
    const lives = grown => page.evaluate(grown => { state.tiles.forEach(t => { if (t.res >= 0) t.grown = grown; }); CatanLife.clear(); render(); return document.querySelectorAll('.tvLife > *').length; }, grown);
    const few = await lives(0), many = await lives(25);
    assert(width < 700 ? few && many === few : many >= few + 10, width + ': ' + few + ' → ' + many);
    assert.deepEqual(errors, []);
    console.log(kind, width + '×' + height, 'full screen and long side passed');
    await page.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
