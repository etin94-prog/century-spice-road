'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.GAME_URL || 'http://127.0.0.1:8088/';
const modes = process.argv[2] ? process.argv[2].split(',') : ['classic', 'friendly', 'ports', 'sea', 'knights'];
// The last one is a computer with a mouse.
const viewports = [{ width: 375, height: 812 }, { width: 667, height: 375 }, { width: 1280, height: 800 }];

async function checkZoom(browser, mode, viewport) {
  const mouse = viewport.width > 1000;
  const page = await browser.newPage({ viewport, isMobile: !mouse, hasTouch: true });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(new URL('catan.html?mode=' + mode, base).href);
    await page.locator('#config .primary').tap();

    const board = page.locator('#board svg');
    const overview = await board.getAttribute('viewBox');
    // A busy computer takes longer than the 290 ms of the camera: places read on the way are gone when the finger comes.
    const rest = async () => { await page.waitForTimeout(330); await page.waitForFunction(() => !document.querySelector('#board').getAnimations({ subtree: true }).some(a => a.playState === 'running' && a.effect.getTiming().iterations !== Infinity)); };
    const press = async (x, y) => { await rest(); if (mouse) await page.mouse.click(x, y); else await page.touchscreen.tap(x, y); };
    // [x, y] of every open place on the screen; the one the map stands at is marked.
    // Read where the places are once the map has come to rest.
    const places = () => rest().then(() => page.locator('#board [data-index]').evaluateAll(all => all.map(g => { const r = g.querySelector('.spot').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, aimed: 'aimed' in g.dataset, good: 'good' in g.dataset }; })));
    const step = () => page.evaluate(() => state.step + state.phase);
    const first = await places(), start = await step();
    assert.equal(first.filter(p => p.good).length, 3, 'Three rich corners are marked');
    await page.locator('#board').scrollIntoViewIfNeeded();
    // A little beside the place: a finger is not a needle.
    const [spot] = (await places()).filter(p => p.good);
    await press(spot.x + 4, spot.y - 4);
    const zoomed = await board.getAttribute('viewBox');
    assert.notEqual(zoomed, overview, 'The first tap comes closer');
    assert.equal(await step(), start, 'The first tap settles nothing');
    assert.equal((await places()).filter(p => p.aimed).length, 1);

    const angle = page.locator('#mapAngle');
    assert.equal(await angle.getAttribute('aria-pressed'), 'true');
    await angle.tap();
    assert.equal(await angle.getAttribute('aria-pressed'), 'false');
    assert.equal(await board.evaluate(svg => svg.classList.contains('angledMap')), false);
    assert.notEqual(await board.getAttribute('viewBox'), zoomed);
    await angle.tap();
    assert.equal(await angle.getAttribute('aria-pressed'), 'true');
    assert.equal(await board.getAttribute('viewBox'), zoomed);

    // A browser toolbar height change must not discard the selected district.
    await page.setViewportSize({ ...viewport, height: viewport.height - 32 });
    assert.equal(await board.getAttribute('viewBox'), zoomed);

    const back = page.locator('.map #mapBack');
    await back.tap();
    assert.equal(await board.getAttribute('viewBox'), overview);
    assert.equal(await back.isVisible(), false);
    // Two fingers bring the island closer and settle nothing; the key shows all of it again.
    await page.locator('#board').evaluate(el => {
      const r = el.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      const send = (type, id, dx) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x + dx, clientY: y, bubbles: true }));
      send('pointerdown', 11, -30); send('pointerdown', 12, 30); send('pointermove', 11, -75); send('pointermove', 12, 75); send('pointerup', 11, -75); send('pointerup', 12, 75);
    });
    const width = async () => Number((await board.getAttribute('viewBox')).split(' ')[2]);
    // The overview leaves water beside an island that is not as wide as its frame.
    const frame = await page.locator('#board').boundingBox(), [, , wide, tall] = overview.split(' ').map(Number), shown = Math.max(wide, tall * frame.width / frame.height);
    assert(Math.abs(await width() / shown - .4) < .1, 'Pinching comes closer: ' + await width() + ' of ' + overview);
    assert.equal(await step(), start);
    await page.waitForTimeout(350);
    // One finger then moves the island by as much as the finger moved.
    const at = async () => { const r = await page.locator('#board [data-index]').first().evaluate(g => { const r = g.querySelector('.spot').getBoundingClientRect(); return [r.x, r.y]; }); return r; };
    const from = await at();
    await page.locator('#board').evaluate(async el => {
      const r = el.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      const send = (type, dx) => el.dispatchEvent(new PointerEvent(type, { pointerId: 21, clientX: x + dx, clientY: y, bubbles: true }));
      send('pointerdown', 0);
      for (let i = 1; i <= 8; i++) { send('pointermove', -10 * i); await new Promise(requestAnimationFrame); }
      await new Promise(ok => setTimeout(ok, 120));
      send('pointermove', -80); send('pointerup', -80);
    });
    await page.waitForTimeout(700);
    const moved = (await at())[0] - from[0];
    assert(moved < -60 && moved > -140, 'The island follows a finger: ' + moved);
    assert.equal(await step(), start, 'Moving settles nothing');
    // Zoomed by hand, the place nearest to the finger is meant, and the map stays where it is.
    const open = await page.locator('#board').boundingBox(), sight = (await places()).filter(p => p.x > open.x + 30 && p.x < open.x + open.width - 30 && p.y > open.y + 60 && p.y < open.y + open.height - 60);
    if (sight.length) {
      const view = await board.getAttribute('viewBox');
      await press(sight[0].x + 6, sight[0].y + 5);
      assert.equal(await board.getAttribute('viewBox'), view, 'A tap leaves a hand-made view alone');
      const chosen = (await places()).find(p => p.aimed);
      assert(Math.hypot(chosen.x - sight[0].x, chosen.y - sight[0].y) < 3, 'The nearest place is chosen');
    }
    await back.tap();
    assert.equal(await board.getAttribute('viewBox'), overview);
    // Settle: closer, another place in sight, that same place once more.
    const [again] = (await places()).filter(p => p.good);
    await press(again.x, again.y);
    const near = await places(), box = await page.locator('#board').boundingBox(), now = near.find(p => p.aimed);
    const other = near.filter(p => !p.aimed && p.x > box.x + 20 && p.x < box.x + box.width - 20 && p.y > box.y + 50 && p.y < box.y + box.height - 20).sort((p, q) => Math.hypot(p.x - now.x, p.y - now.y) - Math.hypot(q.x - now.x, q.y - now.y))[0];
    if (other) {
      assert(Math.hypot(other.x - now.x, other.y - now.y) >= 34, 'Neighbouring places are too close to tell apart');
      await press(other.x, other.y);
      assert.equal(await step(), start, 'A tap on another place only moves there');
    }
    const label = await page.locator('#board [data-aimed]').getAttribute('aria-label');
    const last = (await places()).find(p => p.aimed);
    await press(last.x, last.y);
    await page.waitForFunction(() => state.phase === 'setupRoad');
    assert.equal(await page.evaluate(() => state.nodes.findIndex(v => v.owner === 0) + 1), Number(label.match(/(\d+)번/)[1]), 'The place that was shown is the one settled');
    assert.equal(await board.getAttribute('viewBox'), overview);
    // Taken back and settled again.
    await page.locator('#mapUndo').tap();
    assert.equal(await step(), start);
    await page.evaluate(n => act(['village', n]), Number(label.match(/(\d+)번/)[1]) - 1);
    await page.waitForTimeout(350);
    // The road beside it, the same way.
    // On a coast of the sea game a ship could be laid as well: then it is asked first which of the two.
    if (!(await places()).length) await page.locator('#controls').getByRole('button', { name: '도로 건설' }).tap();
    const [road] = await places();
    await press(road.x, road.y);
    assert.equal(await page.evaluate(() => state.phase), 'setupRoad');
    const end = (await places()).find(p => p.aimed);
    await press(end.x, end.y);
    await page.waitForFunction(() => state.edges.some(e => e.owner === 0));
    assert.deepEqual(errors, []);
    console.log(mode, viewport.width + '×' + viewport.height, 'zoom, return, and placement passed');
  } finally {
    await page.close();
  }
}

async function run() {
  const channel = process.env.QA_CHANNEL;
  const browser = await chromium.launch(channel ? { channel } : {});
  try {
    for (const mode of process.argv[2] ? process.argv[2].split(',') : modes) for (const viewport of viewports) {
      // Said in one line as well, so that a release that is stopped tells which table and why.
      try { await checkZoom(browser, mode, viewport); } catch (error) {
        if (process.env.CI) console.log('::error title=' + mode + ' ' + viewport.width + '::' + String(error.stack).slice(0, 900).replace(/%/g, '%25').replace(/\r?\n/g, '%0A'));
        throw error;
      }
    }
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
