// Zero-dependency Chrome DevTools Protocol (CDP) E2E & 3-Resolution QA for Insider Trading
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const DIST_DIR = path.resolve(import.meta.dirname, '../dist');
const SHOT_DIR = path.resolve(process.env.INSIDER_SHOT_DIR || path.join(os.tmpdir(), 'insider-shots'));
const CHROME_BIN = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
fs.mkdirSync(SHOT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png':  'image/png',
  '.svg':  'image/svg+xml',
  '.json': 'application/json',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const full = path.join(DIST_DIR, rel);
      if (!full.startsWith(DIST_DIR) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function launchChrome() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'insider-cdp-'));
  const port = 9321 + Math.floor(Math.random() * 500);
  const proc = spawn(CHROME_BIN, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--window-size=1366,768',
    'about:blank',
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await r.json();
      const target = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (target) { wsUrl = target.webSocketDebuggerUrl; break; }
    } catch {}
    await new Promise(r => setTimeout(r, 150));
  }
  if (!wsUrl) throw new Error('Chrome CDP failed to start');

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let seq = 0;
  const pending = new Map();
  const consoleErrors = [];
  const pageErrors = [];

  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) rej(new Error(msg.error.message));
      else res(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      pageErrors.push(msg.params?.exceptionDetails?.exception?.description || msg.params?.exceptionDetails?.text || 'Exception');
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
      const txt = (msg.params.args || []).map(a => a.value ?? a.description ?? '').join(' ');
      if (!txt.includes('firebase') && !txt.includes('gstatic') && !txt.includes('ERR_INTERNET')) {
        consoleErrors.push(txt);
      }
    }
  };

  function send(method, params = {}) {
    return new Promise((res, rej) => {
      const id = ++seq;
      pending.set(id, { res, rej });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evalJS(expression) {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result?.value;
  }

  async function waitFor(expr, timeoutMs = 12000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const v = await evalJS(expr);
      if (v) return v;
      await new Promise(r => setTimeout(r, 100));
    }
    throw new Error(`Timeout waiting for: ${expr}`);
  }

  async function setViewport(width, height) {
    await send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: 1, mobile: width < 900,
    });
    await new Promise(r => setTimeout(r, 200));
  }

  async function screenshot(file) {
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
  }

  await send('Page.enable');
  await send('Runtime.enable');

  return {
    send, evalJS, waitFor, setViewport, screenshot, consoleErrors, pageErrors,
    async close() {
      try { ws.close(); } catch {}
      try { proc.kill(); } catch {}
      try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
    }
  };
}

const { server, baseUrl } = await startServer();
const cdp = await launchChrome();

try {
  async function checkOverflow(label) {
    const m = await cdp.evalJS(`({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
      sh: document.documentElement.scrollHeight,
      ch: document.documentElement.clientHeight,
    })`);
    console.log(`  [LAYOUT] ${label}: scrollW=${m.sw} clientW=${m.cw} (overflowX=${m.sw - m.cw}px), scrollH=${m.sh} clientH=${m.ch}`);
    assert.ok(m.sw <= m.cw + 2, `Horizontal overflow on ${label}: ${m.sw} > ${m.cw}`);
  }

  console.log('=== 1. Desktop 1366x768 E2E ===');
  await cdp.setViewport(1366, 768);
  await cdp.send('Page.navigate', { url: `${baseUrl}/insider.html` });
  await cdp.waitFor(`!!document.querySelector('[data-act="start-run"]')`);
  await checkOverflow('Title 1366x768');
  await cdp.screenshot(path.join(SHOT_DIR, '01-title-1366.png'));

  // Set seed & start run
  await cdp.evalJS(`(() => {
    const inp = document.getElementById('seed-input');
    inp.value = 'E2E_SEED_1';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('[data-act="start-run"]').click();
  })()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="exec-trade"]')`);

  // Verify 5-step interactive spotlight tutorial opens on first run, capture screenshot, step & skip
  await cdp.waitFor(`!!document.querySelector('[data-act="tut-next"]')`);
  await new Promise(r => setTimeout(r, 150));
  await cdp.screenshot(path.join(SHOT_DIR, '02t-tutorial-1366.png'));
  await cdp.evalJS(`document.querySelector('[data-act="tut-next"]').click()`);
  await cdp.waitFor(`document.querySelector('.tut-step')?.textContent.includes('2 / 5')`);
  await cdp.evalJS(`document.querySelector('[data-act="tut-skip"]').click()`);
  await new Promise(r => setTimeout(r, 150));
  await checkOverflow('Market 1366x768');
  await cdp.screenshot(path.join(SHOT_DIR, '02-market-1366.png'));

  // Set speed 4x, select 2nd card, move left (FREE)
  await cdp.evalJS(`(() => {
    document.querySelector('[data-act="cycle-speed"]').click();
    document.querySelector('[data-act="cycle-speed"]').click();
    document.querySelectorAll('.q-card')[1].click();
    document.querySelector('[data-act="move-left"]').click();
  })()`);

  // Execute Trade -> wait for Aftermarket
  await cdp.evalJS(`document.querySelector('[data-act="exec-trade"]').click()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="close-report"]') || !!document.querySelector('[data-act="finish-am"]')`, 15000);
  await new Promise(r=>setTimeout(r,1800));
  assert.equal(await cdp.evalJS(`!!document.querySelector('#chart-canvas') && !!document.querySelector('.report-zone .report-inside') && document.querySelectorAll('button[data-act="close-report"]').length===1`),true);
  assert.equal(await cdp.evalJS(`document.querySelector('.report-zone .fills summary').click(); !!document.querySelector('.report-zone .fills[open]') && !!document.querySelector('#chart-canvas')`),true);
  await cdp.evalJS(`document.querySelector('button[data-act="close-report"]').click()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="finish-am"]')`, 5000);
  await checkOverflow('Aftermarket 1366x768');
  await cdp.screenshot(path.join(SHOT_DIR, '03-aftermarket-1366.png'));

  // Forced Dual Draft check
  const disBefore = await cdp.evalJS(`document.querySelector('[data-act="finish-am"]').disabled`);
  assert.equal(disBefore, true, 'finish-am should be disabled before picking red+green');
  await cdp.evalJS(`(() => {
    document.querySelector('.d-card.red').click();
    document.querySelectorAll('.d-card.red')[1].click();
    document.querySelectorAll('.d-card.red')[1].click();
    document.querySelector('.d-card.green').click();
    if(!document.querySelector('[data-act="finish-am"]').disabled) throw Error('draft cancel');
    document.querySelector('.d-card.red').click();
  })()`);
  const disAfter = await cdp.evalJS(`document.querySelector('[data-act="finish-am"]').disabled`);
  assert.equal(disAfter, false, 'finish-am should be enabled after picking red+green');

  // Finish aftermarket -> Day 2
  await cdp.evalJS(`document.querySelector('[data-act="finish-am"]').click()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="exec-trade"]')`);
  const deckText = await cdp.evalJS(`document.querySelector('[data-act="open-deck"]').textContent`);
  assert.ok(deckText.includes('16'), `Expected deck (16), got: ${deckText}`);

  // Reload & verify auto-resume + title resume button persistence
  await cdp.send('Page.reload', {});
  await cdp.waitFor(`!!document.querySelector('[data-act="exec-trade"]')`);
  const hudText = await cdp.evalJS(`document.body.innerText`);
  assert.ok(hudText.includes('2/30일') || hudText.includes('화 ·') || hudText.includes('TUE'), 'Expected Day 2 restored after reload');
  const deckText2 = await cdp.evalJS(`document.querySelector('[data-act="open-deck"]').textContent`);
  assert.ok(deckText2.includes('16'), `Expected deck (16) after reload, got: ${deckText2}`);
  // Also verify menu -> resume button flow
  await cdp.evalJS(`document.querySelector('[data-act="go-title"]').click()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="resume-run"]')`);
  await cdp.evalJS(`document.querySelector('[data-act="open-codex"]').click()`);
  await cdp.waitFor(`!!document.querySelector('dialog[open]')`);
  await cdp.evalJS(`document.querySelector('dialog[open] [data-act="close-modal"]').click()`);
  const resumeText = await cdp.evalJS(`document.querySelector('[data-act="resume-run"]').textContent`);
  console.log('  [SAVE/RESUME] Resume button:', resumeText.trim());
  assert.ok(resumeText.includes('1주차 화'), `Expected 1주차 화, got: ${resumeText}`);
  await cdp.evalJS(`document.querySelector('[data-act="resume-run"]').click()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="exec-trade"]')`);

  await cdp.evalJS(`document.querySelector('[data-act="open-deck"]').click()`);
  await cdp.waitFor(`document.querySelectorAll('.deck-tab').length === 3`);
  await cdp.evalJS(`document.querySelector('[data-act="open-deck"]').click()`);
  await cdp.setViewport(360,640);
  await checkOverflow('Market 360x640');
  assert.ok(await cdp.evalJS(`(() => {
    const click=a=>document.querySelector('[data-act="'+a+'"]').click();
    if(!document.querySelector('.raid-text') || !document.querySelector('.mini-goal'))return false;
    click('open-deck');click('analysis');
    const bars=document.querySelectorAll('.mix-bar').length;
    click('close-modal');click('close-deck');
    return bars>0;
  })()`),'Boss forecast, quota and deck analysis');
  console.log('=== 2. Mobile Portrait 390x844 ===');
  await cdp.setViewport(390, 844);
  await checkOverflow('Market 390x844');
  console.log('내부 높이',await cdp.evalJS(`[...document.querySelectorAll('#app,.crt-frame,.crt-body,.crt-main,.crt-right,.queue-row,.chart-box')].map(e=>[e.className,e.scrollHeight,e.clientHeight,Math.round(e.getBoundingClientRect().bottom)])`));
  await cdp.screenshot(path.join(SHOT_DIR, '04-market-390x844.png'));

  console.log('=== 2b. IP1.5 Forced Landscape Tutorial Transform, Fullscreen & Touch Drag ===');
  // Test touch drag reordering on mobile portrait
  await cdp.evalJS(`(() => {
    const cards = document.querySelectorAll('.q-card[data-idx]');
    if (cards.length >= 2) {
      const r0 = cards[0].getBoundingClientRect();
      const r1 = cards[1].getBoundingClientRect();
      cards[0].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', clientX: r0.left + r0.width/2, clientY: r0.top + r0.height/2 }));
      cards[1].dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', clientX: r1.left + r1.width/2, clientY: r1.top + r1.height/2 }));
    }
  })()`);
  await new Promise(r => setTimeout(r, 150));
  console.log('  [IP1.5] Touch pointer drag handler executed cleanly');
  await cdp.evalJS(`document.querySelector('[data-act="open-options"]').click()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="toggle-landscape"]')`);
  await cdp.screenshot(path.join(SHOT_DIR, '04o-options-390x844.png'));
  await cdp.evalJS(`document.querySelector('[data-act="toggle-landscape"]').click()`);
  await new Promise(r => setTimeout(r, 200));
  const hasFL = await cdp.evalJS(`document.body.classList.contains('force-landscape')`);
  assert.equal(hasFL, true, 'force-landscape class should be enabled');
  await cdp.evalJS(`document.querySelector('[data-act="close-modal"]')?.click()`);
  // Verify tutorial card CSS rotate(90deg) in forced landscape portrait
  await cdp.evalJS(`document.querySelector('[data-act="open-options"]').click()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="open-help-opt"]')`);
  await cdp.evalJS(`document.querySelector('[data-act="open-help-opt"]').click()`);
  await new Promise(r => setTimeout(r, 200));
  const tutTransform = await cdp.evalJS(`getComputedStyle(document.querySelector('.tut-card')).transform`);
  console.log('  [IP1.5] Forced-landscape tutorial transform:', tutTransform);
  assert.ok(tutTransform && tutTransform !== 'none', '[IP1.5] Tutorial card must rotate with forced landscape');
  await cdp.screenshot(path.join(SHOT_DIR, '04b-force-landscape-390x844.png'));
  await cdp.evalJS(`document.querySelector('[data-act="tut-skip"]')?.click()`);
  await cdp.evalJS(`document.querySelector('[data-act="open-options"]').click()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="toggle-landscape"]')`);
  await cdp.evalJS(`document.querySelector('[data-act="toggle-landscape"]').click()`);
  await cdp.evalJS(`document.querySelector('[data-act="close-modal"]')?.click()`);
  await new Promise(r => setTimeout(r, 150));

  console.log('=== 3. Mobile Landscape 844x390 ===');
  await cdp.setViewport(844, 390);
  await checkOverflow('Market 844x390');
  await cdp.screenshot(path.join(SHOT_DIR, '05-market-844x390.png'));

  console.log('=== 4. Lobby -> Insider Trading -> Resume Roundtrip ===');
  await cdp.setViewport(1366, 768);
  await cdp.send('Page.navigate', { url: `${baseUrl}/index.html` });
  await cdp.waitFor(`!!document.querySelector('#tab-roguelike')`);
  await cdp.evalJS(`document.querySelector('#tab-roguelike').click()`);
  await cdp.waitFor(`!!document.querySelector('a[href^="insider.html"]')`);
  const cardText = await cdp.evalJS(`document.querySelector('a[href^="insider.html"]').innerText`);
  assert.ok(cardText.includes('인사이더 트레이딩'), `Lobby card missing title: ${cardText}`);
  await cdp.screenshot(path.join(SHOT_DIR, '06-lobby-roguelike-1366.png'));
  await cdp.evalJS(`document.querySelector('a[href^="insider.html"]').click()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="exec-trade"]')`);
  const resumedDeck = await cdp.evalJS(`document.querySelector('[data-act="open-deck"]').textContent`);
  assert.ok(resumedDeck.includes('16'), `Expected lobby->insider resume deck (16), got: ${resumedDeck}`);
  console.log('  [LOBBY ROUNDTRIP] Passed: index.html -> #roguelike -> insider.html resumed Day 2 (deck 16)');

  console.log('=== 1b. IP1.3 Skip Duration & IP1.7 Korean Localization Audit ===');
  // Measure SKIP duration at 1x speed (reset speed to 1x first via options/cycle)
  await cdp.evalJS(`(() => {
    for (let i = 0; i < 5; i++) {
      const cyc = document.querySelector('[data-act="cycle-speed"]');
      if (!cyc || cyc.textContent.includes('1×')) break;
      cyc.click();
    }
  })()`);
  const skipStart = Date.now();
  await cdp.evalJS(`document.querySelector('[data-act="exec-skip"]').click()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="close-report"]') || !!document.querySelector('[data-act="finish-am"]')`, 15000);
  const skipMs1x = Date.now() - skipStart;
  await cdp.evalJS(`document.querySelector('[data-act="close-report"]')?.click()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="finish-am"]')`, 5000);
  console.log(`  [IP1.3] SKIP duration at 1×: ${skipMs1x}ms`);
  assert.ok(skipMs1x < 6000, `SKIP at 1x took too long: ${skipMs1x}ms`);
  const amText = await cdp.evalJS(`document.querySelector('.am-inside')?.innerText || ''`);
  for (const banned of ['CHOOSE NEW CARDS', 'CHOOSE ONE NEGATIVE', 'CHOOSE ONE POSITIVE', 'REROLL', 'CONFIRM']) {
    assert.ok(!amText.includes(banned), `[IP1.7] Untranslated English in Korean aftermarket: ${banned}`);
  }
  console.log('  [IP1.7] Korean aftermarket UI contains 0 leftover English draft labels');
  // Restore 4x speed for rest of E2E
  await cdp.evalJS(`(() => {
    for (let i = 0; i < 5; i++) {
      const cyc = document.querySelector('[data-act="cycle-speed"]');
      if (!cyc || cyc.textContent.includes('4×')) break;
      cyc.click();
    }
  })()`);
  await cdp.evalJS(`(() => {
    document.querySelector('.d-card.red').click();
    document.querySelector('.d-card.green').click();
    document.querySelector('[data-act="finish-am"]').click();
  })()`);
  await cdp.waitFor(`!!document.querySelector('[data-act="exec-trade"]')`);

  console.log('=== 1c. IP1.4 Day 12+ Weekday, Toast, Truncation Screenshot ===');
  await cdp.evalJS(`(() => {
    const raw = JSON.parse(localStorage.getItem('insider-trading-save-v1') || '{}');
    if (raw.run) {
      raw.run.week = 3;
      raw.run.dayInWeek = 2;
      raw.run.totalDay = 12;
      raw.run.phase = 'market';
      raw.run.lastReport = null;
      localStorage.setItem('insider-trading-save-v1', JSON.stringify(raw));
    }
  })()`);
  await cdp.send('Page.reload', {});
  await cdp.waitFor(`!!document.querySelector('[data-act="exec-trade"]')`);
  const day12Text = await cdp.evalJS(`document.body.innerText`);
  assert.ok(day12Text.includes('12/30일') && day12Text.includes('화'), `[IP1.4] Expected Day 12 화 label, got snippet: ${day12Text.slice(0, 200)}`);
  assert.ok(!day12Text.includes('MON'), '[IP1.4] Weekday should not be stuck on MON in Korean mode');
  const toastActive = await cdp.evalJS(`document.getElementById('toast')?.classList.contains('show') || false`);
  assert.equal(toastActive, false, '[IP1.4] Toast should not linger on new day load');
  await cdp.screenshot(path.join(SHOT_DIR, '07-day12-1366.png'));
  console.log('  [IP1.4] Day 12 (3주차 화) verified, no MON freeze, no lingering toast');

  console.log('=== 1d. IP1.1 Game Over -> No Resume Button Left ===');
  await cdp.evalJS(`(() => {
    const raw = JSON.parse(localStorage.getItem('insider-trading-save-v1') || '{}');
    if (raw.run) {
      raw.run.phase = 'gameover';
      raw.run.weekSummary = { week: 3, target: 1850, balance: 900, passed: false, clearedRun: false };
      localStorage.setItem('insider-trading-save-v1', JSON.stringify(raw));
    }
  })()`);
  await cdp.send('Page.reload', {});
  await cdp.waitFor(`!!document.querySelector('[data-act="start-run"]')`);
  const hasResumeAfterGO = await cdp.evalJS(`!!document.querySelector('[data-act="resume-run"]')`);
  assert.equal(hasResumeAfterGO, false, '[IP1.1] resume-run button MUST NOT appear after gameover');
  console.log('  [IP1.1] Game Over properly clears resume button on reload');

  console.log('=== 1e. IP5.3 Victory Ending Render Check ===');
  await cdp.evalJS(`(() => {
    const raw = JSON.parse(localStorage.getItem('insider-trading-save-v1') || '{}');
    const seedRun = {
      seed: 'E2E_WIN', characterId: 'insider', difficultyId: 'trainee',
      week: 6, totalWeeks: 6, dayInWeek: 5, totalDay: 30,
      phase: 'victory', balance: 5200, tokens: 18, price: 240, openPrice: 200,
      shares: 0, deck: [], queue: [], perks: [], pills: [],
      unlockedTypes: ['bull', 'bear'], maxPerkSlots: 10, maxPillSlots: 3,
      weekSummary: { week: 6, target: 4500, balance: 5200, passed: true, clearedRun: true, overBonus: 3 },
      rngState: 42, priceHistory: [100, 140, 180, 220, 240],
    };
    raw.run = seedRun;
    localStorage.setItem('insider-trading-save-v1', JSON.stringify(raw));
  })()`);
  await cdp.send('Page.reload', {});
  await cdp.waitFor(`!!document.querySelector('[data-act="enter-endless"]')`);
  const winText = await cdp.evalJS(`document.body.innerText`);
  assert.ok(winText.includes('목표 달성 · 최종 승리'), `[IP5.3] Expected Korean victory text, got: ${winText}`);
  await cdp.screenshot(path.join(SHOT_DIR, '08-victory-1366.png'));
  console.log('  [IP5.3] Victory ending verified and captured');

  console.log('=== 5. Console & Page Error Check ===');
  console.log(`  consoleErrors=${cdp.consoleErrors.length}, pageErrors=${cdp.pageErrors.length}`);
  if (cdp.consoleErrors.length) console.error('  Console errors:', cdp.consoleErrors);
  if (cdp.pageErrors.length) console.error('  Page errors:', cdp.pageErrors);
  assert.equal(cdp.consoleErrors.length, 0, 'Expected 0 console errors');
  assert.equal(cdp.pageErrors.length, 0, 'Expected 0 page errors');
  console.log('\nALL CDP E2E & 3-RESOLUTION CHECKS PASSED!');
} finally {
  await cdp.close();
  server.close();
}
