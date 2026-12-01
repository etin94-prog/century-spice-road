const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createServer } = require('../cept-server.cjs');
const catalogue = require('../dist/art/cept-voyage/catalog.json');

async function checkEdition(browser, base, edition, faces, models) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await page.goto(base + '/cept.html?mode=new&edition=' + edition + '&stage=0&level=1&preload=0');
    await page.waitForFunction(() => typeof cardSeal === 'function' && typeof voyageCardIllustrations !== 'undefined');
    const count = await page.evaluate(() => Cepter.cards.length);
    for (let start = 0; start < count; start += 20) {
      const batch = await page.evaluate(async start => Promise.all(Cepter.cards.slice(start, start + 20).map(async (card, i) => {
        const id = start + i, key = cardArtKey(card), src = voyageCardIllustrations[key];
        if (!src) throw Error('Missing card illustration for ' + key);
        const face = cardSeal(id);
        await cardPortraits.get(src);
        await face.decode();
        if (face.dataset.cardArt !== 'illustration' || face.naturalWidth !== 320) throw Error('Incomplete face for ' + key);
        if (card.kind === 'creature') {
          const figure = creatureFigure(id);
          await figure.decode();
          if (figure.dataset.model !== 'voyage-sd' || !figure.src.includes('/art/cept-voyage/')) throw Error('Missing SD for ' + key);
        }
        return [key, card.kind];
      })), start);
      for (const [key, kind] of batch) {
        faces.add(key);
        if (kind === 'creature') models.add(key);
      }
    }
    console.log(edition, count);
  } finally { await page.close(); }
}

(async () => {
  const server = createServer(process.env.TEMP || process.env.TMPDIR || '/tmp');
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = process.env.CEPT_QA_BASE || 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({executablePath: process.env.CHROME_BIN});
  try {
    const faces = new Set(), models = new Set();
    for (const ed of ['ps2', 'saturn', 'ps1', 'dc', 'saga', '3ds', 'revolt', 'begins']) {
      await checkEdition(browser, base, ed, faces, models);
    }
    assert.deepEqual([...models].sort(), Object.keys(catalogue.creatures).sort());
    assert(faces.size >= 1144);
    console.log('Verified', faces.size, 'card illustrations and', models.size, 'map figures');
  } finally {
    await browser.close();
    server.closeAllConnections();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
