// Checks fixed field positions during real animations, both locally and on Pages.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const base = process.env.GAME_URL || 'http://table.test/';
const dist = path.resolve(__dirname, '../dist');
const sizes = [[1366, 768], [390, 844], [844, 390]];
const cards = (numbers) => numbers.map((n) => ({ id: n + 1, n }));

async function setup(browser, viewport, initial) {
  const page = await browser.newPage({ viewport, hasTouch: viewport.width < 1000 });
  page.setDefaultTimeout(12000);
  if (!process.env.GAME_URL) await page.route('**/*', (route) => {
    const u = new URL(route.request().url()), file = path.resolve(dist, '.' + u.pathname);
    return u.origin === 'http://table.test' && file.startsWith(dist + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()
      ? route.fulfill({ path: file, ...(file.endsWith('.mjs') ? { contentType: 'text/javascript' } : {}) })
      : route.abort();
  });
  await page.addInitScript((record) => {
    if (!sessionStorage.getItem('rh-field-test-initialized')) {
      localStorage.setItem('roguehanafuda-v1', JSON.stringify(record));
      sessionStorage.setItem('rh-field-test-initialized', '1');
    }
  }, initial);
  await page.goto(new URL('roguehanafuda.html', base).href);
  await page.locator('.field').waitFor();
  await page.waitForFunction(() => [...document.querySelectorAll('.field img')].every((img) => img.complete && img.naturalWidth));
  return page;
}
const settled = (page, turn) => page.waitForFunction((turn) => {
  const run = JSON.parse(localStorage.getItem('__roguehanafuda-v2:') || '{}').data?.run;
  return run?.turn === turn && run.phase === 'hand' && !document.querySelector('.fly') && !document.querySelector('.hand .tile:disabled');
}, turn);
const box = (locator) => locator.evaluate((el) => {
  const { x, y, width, height } = el.getBoundingClientRect();
  return [x, y, width, height].map((v) => Math.round(v * 10) / 10);
});
const tile = (page, id) => page.locator('.field [data-id="' + id + '"]');
const hand = (page, id) => page.locator('.hand [data-id="' + id + '"]');

async function watch(page, ids) {
  const initial = await page.evaluate((ids) => {
    const sample = () => Object.fromEntries(ids.map((id) => {
      const element = document.querySelector('.field [data-id="' + id + '"]');
      const b = element?.getBoundingClientRect();
      return [id, b && [b.x, b.y, b.width, b.height]];
    }));
    const initial = sample(), changes = [];
    let ticks = 0;
    const check = () => {
      ticks++;
      for (const [id, value] of Object.entries(sample())) {
        if ((!value || value.some((n, i) => Math.abs(n - initial[id][i]) > 0.4)) && changes.length < 10)
          changes.push({ id, value, before: initial[id] });
      }
      window.rhWatch.frame = requestAnimationFrame(check);
    };
    window.rhWatch = { changes, get ticks() { return ticks; }, frame: requestAnimationFrame(check) };
    return initial;
  }, ids);
  assert(ids.every((id) => initial[id]), 'non-moving cards exist before play');
}
async function verifyWatch(page) {
  const result = await page.evaluate(() => {
    cancelAnimationFrame(window.rhWatch.frame);
    return { changes: window.rhWatch.changes, ticks: window.rhWatch.ticks };
  });
  assert(result.ticks > 5);
  assert.deepEqual(result.changes, []);
}

(async () => {
  const { profile, start } = await import('../dist/rh-game.mjs');
  const p = profile(), run = start(p, 0, 92, false);
  run.field = cards([0, 4, 8, 12, 16, 20, 24, 28]);
  run.hand = cards([32, 1, 45, 2]);
  run.stock = cards([36, 40, 44, 37, 41, 46, 31, 30, 29]);
  delete run.fieldSlots; // A pre-update save has no recorded positions.
  const browser = await chromium.launch(process.env.CI ? {} : { channel: 'chrome' });
  try {
    for (const [width, height] of sizes) {
      const page = await setup(browser, { width, height }, p);
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const fixed = run.field.map((c) => c.id);
      await watch(page, fixed);
      await hand(page, 33).click();
      const empty = page.getByRole('button', { name: '빈자리 11에 내기', exact: true });
      const landing = await box(empty);
      await empty.click();
      await settled(page, 1);
      assert.deepEqual(await box(tile(page, 33)), landing, 'the card lands in the selected slot');
      await verifyWatch(page);
      const kept = await box(tile(page, 33));
      await page.reload();
      assert.deepEqual(await box(tile(page, 33)), kept, 'the slot persists after reload');
      await watch(page, [...fixed.slice(1), 33]);
      await hand(page, 2).click();
      await settled(page, 2);
      assert.equal(await tile(page, 1).count(), 0, 'the matching card was collected');
      await verifyWatch(page);
      assert.deepEqual(errors, []);
      if (process.env.RH_FIELD_SHOT && width === 1366) await page.screenshot({ path: process.env.RH_FIELD_SHOT });
      await page.close();
      console.log(width + '×' + height + ': empty placement, reload, capture, no field movement during animation');
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
