'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.GAME_URL || 'http://127.0.0.1:8088/';
const modes = ['classic', 'friendly', 'ports', 'sea', 'knights'];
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
    const press = async (x, y) => { await page.waitForTimeout(350); if (mouse) await page.mouse.click(x, y); else await page.touchscreen.tap(x, y); };
    // [x, y] of every open place on the screen; the one the map stands at is marked.
    // Read where the places are once the map has come to rest.
    const places = () => page.waitForTimeout(330).then(() => page.locator('#board [data-index]').evaluateAll(all => all.map(g => { const r = g.querySelector('.spot').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, aimed: 'aimed' in g.dataset, good: 'good' in g.dataset }; })));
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
    assert(Math.abs(await width() / Number(overview.split(' ')[2]) - .4) < .25, 'Pinching comes closer');
    assert.equal(await step(), start);
    await page.waitForTimeout(350);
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
    for (const mode of process.argv[2] ? process.argv[2].split(',') : modes) for (const viewport of viewports) await checkZoom(browser, mode, viewport);
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
