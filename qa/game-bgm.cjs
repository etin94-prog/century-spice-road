const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');

const base = process.env.GAME_URL || 'http://127.0.0.1:8088/';
const routes = [
  ['catan.html?mode=sea', /village|settlers/],
  ['spice.html', /village|guild/],
  ['expedition.html?combo=123', /settlers|village/],
  ['splendor.html?mode=orient', /guild/],
  ['vegas.html', /court/],
  ['blackjack.html', /court|guild/],
  ['card-table.html?game=poker', /court|guild/],
  ['card-table.html?game=hula', /court|guild/],
  ['tichu.html', /court|guild/],
  ['world-table.html?game=24', /court/],
  ['world-table.html?game=41', /village|settlers|court/],
  ['second.html?game=51', /guild|settlers/],
  ['second.html?game=5', /court|guild/],
  ['salon.html?game=go', /guild|settlers/],
  ['salon.html?game=azul', /guild/],
  ['second-piano.html', /guild/],
];

async function start(page, route) {
  await page.goto(base + route, { waitUntil: 'domcontentloaded' });
  assert.equal(await page.evaluate(() => Boolean(window.bgmPlayer())), false, `${route} should wait for input`);
  await page.touchscreen.tap(2, 2);
  await page.waitForFunction(() => {
    const audio = window.bgmPlayer();
    return audio && !audio.paused && audio.currentTime > 0;
  }, null, { timeout: 10000 }).catch(error => { throw Error(`${route}: ${error.message}`, { cause: error }); });
}

(async () => {
  const options = process.platform === 'win32' ? { channel: 'msedge' } : {};
  const browser = await (process.argv.includes('--webkit') ? webkit.launch() : chromium.launch(options));
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    page.setDefaultTimeout(12000);
    await page.addInitScript(() => {
      const NativeAudio = window.Audio;
      window.audioElements = [];
      window.Audio = function (...args) {
        const audio = new NativeAudio(...args);
        window.audioElements.push(audio);
        return audio;
      };
      window.Audio.prototype = NativeAudio.prototype;
      window.bgmPlayer = () => window.audioElements.find(audio => audio.src.includes('/audio/bgm-'));
    });
    for (const [route, family] of routes) {
      await start(page, route);
      const src = await page.evaluate(() => window.bgmPlayer().src);
      assert.match(src, new RegExp(`/bgm-(?:${family.source})-0[1-4]\\.mp3$`), route);
    }

    const toggle = page.getByRole('button', { name: '배경음악' });
    await toggle.tap();
    assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
    assert.equal(await page.evaluate(() => window.audioElements[0].paused), true);
    await page.reload();
    assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
    await toggle.tap();
    await page.waitForFunction(() => window.audioElements[0]?.currentTime > 0);

    await start(page, 'splendor.html');
    await page.locator('#new').tap();
    await page.locator('#options').tap();
    await page.locator('#music').fill('0');
    assert.equal(await page.evaluate(() => window.bgmPlayer().paused), true);
    await page.locator('#music').fill('25');
    await page.waitForFunction(() => !window.bgmPlayer().paused);
    const played = [];
    for (let i = 0; i < 5; i++) {
      const src = await page.evaluate(() => window.audioElements[0].src);
      played.push(src);
      if (i === 4) break;
      await page.waitForFunction(() => {
        const audio = window.audioElements[0];
        return audio.seekable.length && audio.seekable.end(0) >= audio.duration - .1;
      });
      await page.evaluate(() => {
        const audio = window.audioElements[0];
        audio.currentTime = audio.duration - .06;
      });
      await page.waitForFunction(previous => {
        const audio = window.audioElements[0];
        return audio.src !== previous && !audio.paused && audio.currentTime > 0;
      }, src);
    }
    assert.equal(new Set(played.slice(0, 4)).size, 4);
    assert.notEqual(played[3], played[4]);

    for (const route of ['cept.html', 'cept-new.html']) {
      await page.goto(base + route, { waitUntil: 'domcontentloaded' });
      assert.equal(await page.locator('script[src*="game-bgm.js"]').count(), 0);
    }
    console.log(`${routes.length} mobile audio routes, persisted mute, shuffled transitions and Culdcept exclusions passed`);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
