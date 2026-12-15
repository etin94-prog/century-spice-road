// 142종(+부록 블랙잭·포커) 검수 공통 도구. 로컬 dist만 서빙하고 외부 요청은 차단한다.
const path = require('node:path'), fs = require('node:fs');
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'qa-results/repair142');

function targets() {
  const rows = fs.readFileSync(path.join(OUT, 'targets.tsv'), 'utf8').trim().split('\n').map(l => l.split('\t'));
  let list = rows.map(([collection, slot, key, name, url]) => ({ collection, slot, key, name, url, dir: path.join(OUT, collection, slot) }));
  if (process.env.ONLY) { const re = new RegExp(process.env.ONLY); list = list.filter(t => re.test(t.key) || re.test(t.collection + '/' + t.slot)); }
  return list.filter(t=>t.collection!=='appendix');
}

const VIEWPORTS = {
  portrait: [[320, 568], [360, 740], [375, 667], [390, 844], [393, 852], [412, 915], [430, 932]],
  landscape: [[568, 320], [667, 375], [740, 360], [844, 390], [852, 393], [915, 412], [932, 430]],
  tablet: [[768, 1024], [1024, 768], [820, 1180], [1180, 820], [1366, 1024]],
  pc: [[1280, 720], [1366, 768], [1920, 1080], [2560, 1440]],
};

async function open(browser, t, { width, height, mobile = true }) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const log = { pageErrors: [], consoleErrors: [], failed: [] };
  page.on('pageerror', e => log.pageErrors.push(String(e.message).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error') log.consoleErrors.push(m.text().slice(0, 300)); });
  await page.route('**/*', route => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'localhost') return route.abort();
    const file = path.resolve(DIST, '.' + decodeURIComponent(u.pathname));
    if (!file.startsWith(DIST + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      log.failed.push(u.pathname); return route.fulfill({ status: 404, body: 'not found' });
    }
    return route.fulfill({ path: file }).catch(() => route.abort());
  });
  page.setDefaultTimeout(12000);
  const t0 = Date.now();
  try{await page.goto('http://localhost/' + t.url, { waitUntil: 'load', timeout: 110000 });}catch(err){await ctx.close();throw err}
  log.loadMs = Date.now() - t0;
  await page.waitForTimeout(700);
  await startGame(page, t);
  return { ctx, page, log };
}

// 시작 설정창이 있으면 기본값으로 대국 시작
async function startGame(page, t) {
  for (const d of await page.locator('dialog[open]').all()) {
    const start = d.locator('button').filter({ hasText: /대국 시작|AI 대국 시작|시작하기|게임 시작/ }).first();
    if (await start.count() && await start.isVisible().catch(() => false)) await start.click().catch(() => {});
    else await d.evaluate(el => el.close()).catch(() => {});
  }
  if (t.key === 'salon-santorini') {
    const mode = page.getByText('기본전 · 능력 없이', { exact: true }).first();
    if (await mode.isVisible()) await mode.click({timeout:3000});
  }
  await page.waitForTimeout(400);
}

const BOARD_SEL = '#board, #surface, #surface > [class*="board"], .felt, #casinos, .keys';

function writeJSON(dir, name, data) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, name), JSON.stringify(data, null, 1)); }

async function pool(items, n, fn) {
  const q = [...items]; const res = [];
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) { const it = q.shift(); res.push(await fn(it)); } }));
  return res;
}

module.exports = { ROOT, DIST, OUT, targets, VIEWPORTS, open, startGame, BOARD_SEL, writeJSON, pool };
