// World Table 19 browser regression, usable against the local dist or deployed Pages.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const live = process.env.GAME_URL;
const base = live || 'http://table.test/';
const dist = path.resolve(__dirname, '../dist');
const field = [0, 4, 8, 12, 16, 20, 24, 28];
const hand = [[32, 1, 5, 9, 13, 17, 21, 25], [2, 6, 10, 14, 18, 22, 26, 30]];
const stock = Array.from({ length: 48 }, (_, c) => c)
  .filter((c) => !field.includes(c) && !hand.flat().includes(c) && c !== 36)
  .concat(36);
const saved = {
  v: 1, level: 'normal', duo: true, turn: 0,
  state: { span: 3, round: 1, opener: 0, total: [0, 0], field, hand, stock, won: [[], []], previous: [0, 0] },
};
const parsedFace = (value) => value.match(/url\("?(.*?)"?\)/)?.[1];
const art = (c) => 'rh-hwatu-korean/' + c + '.webp?v=sheet-1';
const old = (c) => 'art/worldwide/hwatu-classic/' + c + '.webp?v=vivid-1';
const at = (page, c) => page.locator('.hana-field [data-card="' + c + '"]');
const slot = (page, i) => page.locator('.hana-field [data-slot="' + i + '"]');
const card = (page, c) => page.locator('.hana-hand [data-card="' + c + '"]');

async function open(browser, viewport) {
  const page = await browser.newPage({ viewport, hasTouch: viewport.width < 1000, reducedMotion: 'reduce' });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  if (!live) await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    const file = path.resolve(dist, '.' + url.pathname);
    return url.origin === 'http://table.test' && file.startsWith(dist + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()
      ? route.fulfill({ path: file, ...(file.endsWith('.js') || file.endsWith('.mjs') ? { contentType: 'text/javascript' } : {}) })
      : route.abort();
  });
  await page.addInitScript((initial) => {
    localStorage.setItem('lesson-seen', '1');
    if (!sessionStorage.getItem('hwatu-test-initialized')) {
      localStorage.setItem('ww-opt-duo:19', 'true');
      localStorage.setItem('ww-save-v1:19', JSON.stringify(initial));
      sessionStorage.setItem('hwatu-test-initialized', '1');
    }
  }, saved);
  await page.goto(new URL('world-table.html?game=19', base).href);
  await page.locator('.hana-field').waitFor();
  return { page, errors };
}

async function ready(page) {
  const curtain = page.locator('.duo-ready');
  await curtain.click();
}
async function positions(page) {
  return page.locator('.hana-field [data-card]').evaluateAll((cards) => Object.fromEntries(cards.map((card) => {
    const box = card.getBoundingClientRect();
    return [card.dataset.card, [card.dataset.slot, Math.round(box.x), Math.round(box.y)]];
  })));
}
async function background(locator) {
  return parsedFace(await locator.evaluate((e) => e.style.backgroundImage));
}
async function play(page, c) {
  await card(page, c).click();
}
async function drop(page, atSlot) {
  await slot(page, atSlot).click();
}
async function audioSince(page, start) {
  return page.evaluate((start) => cardAudio.log.slice(start).map((value) => value.kind), start);
}

(async () => {
  const browser = await chromium.launch(process.env.CI ? {} : { channel: 'chrome' });
  try {
    for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }, { width: 740, height: 390 }]) {
      const { page, errors } = await open(browser, viewport);
      await ready(page);
      const before = await positions(page);
      assert.equal(Object.keys(before).length, 8);
      assert.equal(await background(at(page, 0)), art(0));
      const settings = page.locator('.hana-presentation');
      await settings.locator('summary').click();
      const artSelect = settings.getByLabel('그림');
      const soundSelect = settings.getByLabel('타격음');
      assert.equal(await artSelect.inputValue(), 'korean');
      assert.equal(await soundSelect.inputValue(), 'classic');
      await artSelect.selectOption({ label: 'Original' });
      assert.equal(await background(at(page, 0)), old(0));
      await page.reload();
      await ready(page);
      assert.equal(await background(at(page, 0)), old(0));
      await settings.locator('summary').click();
      assert.equal(await artSelect.inputValue(), 'original');
      assert.equal(await soundSelect.inputValue(), 'classic');
      await artSelect.selectOption({ label: '한국화투' });
      await settings.locator('summary').click();
      const book = page.locator('.hana-guide-key');
      await book.click();
      const guide = page.locator('.hana-guide-months .hana-guide-row i');
      assert.equal(await guide.count(), 48);
      for (let c = 0; c < 48; c++) assert.equal(await background(guide.nth(c)), art(c));
      if (viewport.width === 1366) {
        const images = await page.evaluate((paths) => Promise.all(paths.map(async (src) => {
          const response = await fetch(src);
          if (!response.ok) throw new Error('Image failed to load: ' + src);
          return btoa(String.fromCharCode(...new Uint8Array(await response.arrayBuffer())));
        })), Array.from({ length: 48 }, (_, c) => art(c)));
        for (const [c, image] of images.entries())
          assert(Buffer.from(image, 'base64').equals(fs.readFileSync(path.join(dist, 'rh-hwatu-korean', c + '.webp'))));

      }
      await page.getByRole('button', { name: '닫기', exact: true }).click();
      await play(page, 32);
      assert.deepEqual(await positions(page), before);
      const soundStart = await page.evaluate(() => cardAudio.log.length);
      await drop(page, 10);
      await ready(page);
      const after = await positions(page);
      assert.equal(after[32][0], '10');
      assert.equal(after[36][0], '8');
      for (const c of field) assert.deepEqual(after[c], before[c], 'unmatched play moved field card ' + c);
      assert((await audioSince(page, soundStart)).includes('hanaClassicDrop'));
      await page.reload();
      await ready(page);
      assert.deepEqual(await positions(page), after);
      assert.equal(await background(at(page, 32)), art(32));
      assert.deepEqual(errors, []);
      if (process.env.HWATU_SHOT && viewport.width === 1366) await page.screenshot({ path: process.env.HWATU_SHOT });
      await page.close();
      console.log(viewport.width + '×' + viewport.height + ': artwork, original after reload, classic sound, empty placement and stable field');
    }

    const { page, errors } = await open(browser, { width: 390, height: 844 });
    await ready(page);
    const before = await positions(page);
    const soundStart = await page.evaluate(() => cardAudio.log.length);
    await play(page, 1);
    assert.deepEqual(await positions(page), before, 'match glow moved existing cards');
    await at(page, 0).click();
    await ready(page);
    const after = await positions(page);
    assert.equal(after[0], undefined);
    assert.equal(after[36][0], before[0][0], 'stock reused the captured position');
    for (const c of field.slice(1)) assert.deepEqual(after[c], before[c], 'capture moved field card ' + c);
    assert((await audioSince(page, soundStart)).includes('hanaClassicHit'));
    assert.deepEqual(errors, []);
    console.log('Capture holds neighboring positions and plays the classic slap');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
