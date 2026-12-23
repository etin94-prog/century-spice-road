// 주식 대난투 브라우저 검사 (의존성 없음, Chrome DevTools Protocol): node qa/stock_deck_building-e2e.mjs
// 새 게임 → 처음 안내 → 카드 사용 → 장 마감 → 수요일 보상 → 금요일 상점 → 이어하기, 세 화면 크기의 가로 넘침.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CHROME = process.env.CHROME_BIN || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
assert.ok(CHROME, 'Chrome을 찾지 못했습니다. CHROME_BIN을 지정하세요.');
const port = 8600 + Math.floor(Math.random() * 300), debug = port + 400;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const server = spawn(process.execPath, [path.join(root, 'qa/serve.cjs')], { env: { ...process.env, QA_HTTP_PORT: String(port) }, stdio: 'ignore' });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'stockdeck-e2e-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${debug}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-gpu', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const stop = () => { try { chrome.kill(); } catch {} try { server.kill(); } catch {} };
process.on('exit', stop);
setTimeout(() => { console.error('FAIL 120초 안에 끝나지 않았습니다.'); process.exit(1); }, 120000).unref();

async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${debug}/json`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw Error('Chrome에 연결하지 못했습니다.');
}

const ws = new WebSocket(await connect());
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let seq = 0;
const waiting = new Map(), errors = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
};
const send = (method, params = {}) => new Promise((r) => { const id = ++seq; waiting.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
async function js(expression) {
  const r = await send('Runtime.evaluate', { expression: `(async()=>{${expression}})()`, awaitPromise: true, returnByValue: true });
  if (r.result.exceptionDetails) throw Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text);
  return r.result.result.value;
}
const HELPERS = `const q=(s)=>document.querySelector(s),qa=(s)=>[...document.querySelectorAll(s)],sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
  const click=async(a)=>{const b=q('[data-act="'+a+'"]:not([disabled])');if(!b)throw Error('버튼 없음: '+a);b.click();await sleep(60)};`;
const run = (body) => js(HELPERS + body);
const base = `http://127.0.0.1:${port}`;
const open = async (file) => { await send('Page.navigate', { url: `${base}/${file}` }); await sleep(900); };
const size = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 900 });
let n = 0;
const step = async (name, fn) => { await fn(); n++; console.log('PASS', name); };

try {
  await send('Runtime.enable'); await send('Page.enable');
  await size(1366, 768);

  await step('로비의 카드 로그라이크에 주식 대난투가 인사이더 트레이딩 다음에 있다', async () => {
    await open('index.html');
    const order = await run(`return qa('#roguelike a').map(a=>a.getAttribute('href').split('?')[0])`);
    assert.equal(order[order.indexOf('insider.html') + 1], 'stock_deck_building.html');
  });

  await step('타이틀: 투자자 4명, 난이도 3단계', async () => {
    await open('stock_deck_building.html');
    await run(`localStorage.removeItem('stock-deck-building-save-v1')`);
    await open('stock_deck_building.html');
    assert.deepEqual(await run(`return [qa('.char').length, qa('.diffs .btn').length, !!q('[data-act=continue]')]`), [4, 3, false]);
  });

  await step('새 게임은 처음 안내 6단계로 시작한다', async () => {
    const steps = await run(`await click('new');let k=0;while(q('.tour')){k++;if(!q('.tour-on'))throw Error('강조 없음 '+k);await click('tour-next')}return k`);
    assert.equal(steps, 6);
    assert.deepEqual(await run(`return [qa('.tile').length, qa('.hand .card').length, q('.when strong').textContent]`), [7, 5, '1주차 월요일']);
  });

  await step('수급 카드로 종목을 밀면 내 수급과 기세가 뜬다', async () => {
    const r = await run(`const i=qa('.hand .card').findIndex(c=>c.classList.contains('t-flow'));if(i<0)return null;
      qa('.hand .card')[i].click();await sleep(60);if(!qa('.tile.pick').length)throw Error('고를 종목이 빛나지 않음');q('.tile.pick').click();await sleep(60);
      return [q('.press')?.textContent, q('.streak')?.textContent]`);
    if (r) { assert.match(r[0], /내 수급/); assert.match(r[1], /기세 1/); }
  });

  await step('종목 타일을 누르면 일봉 차트가 열린다', async () => {
    assert.ok(await run(`q('.tile').click();await sleep(60);const ok=!!q('dialog .candles');await click('close');return ok`));
  });

  await step('장 마감 보고서가 뜨고 다음 날로 넘어간다', async () => {
    const r = await run(`await click('end');await sleep(1300);const t=q('dialog h2').textContent,m=qa('dialog .moves li').length;await click('close');return [t,m,q('.when strong').textContent]`);
    assert.deepEqual(r, ['1주차 월요일 장 마감', 7, '1주차 화요일']);
  });

  await step('수요일 장 마감에 중간 보상을 고른다', async () => {
    const r = await run(`await click('end');await sleep(1300);await click('close');await click('end');await sleep(1300);const b=q('dialog [data-act=close]').textContent;await click('close');
      const t=q('dialog h2').textContent,c=qa('dialog .card').length,d=Number(q('[data-act=deck]')?.textContent.match(/\\d+/)?.[0]);await click('reward');return [b,t,c,q('.when strong').textContent]`);
    assert.deepEqual(r, ['중간 보상 ▶', '수요일 중간 보상 · 새 카드 1장', 3, '1주차 목요일']);
  });

  await step('새로 고쳐도 이어서 한다', async () => {
    await open('stock_deck_building.html');
    assert.equal(await run(`await click('continue');return q('.when strong').textContent`), '1주차 목요일');
  });

  await step('금요일 목표 달성 → 보상 → 상점(찬스·강화·정리) → 2주차', async () => {
    await run(`const k='stock-deck-building-save-v1',d=JSON.parse(localStorage.getItem(k));d.run.cash=30000000;d.run.day=4;localStorage.setItem(k,JSON.stringify(d))`);
    await open('stock_deck_building.html');
    const r = await run(`await click('continue');await click('end');await sleep(1300);const v=q('dialog .verdict').textContent;await click('close');await click('reward');
      const rows=qa('dialog .shop li').length;await click('buy-item');await click('upgrade-open');await click('upgrade');await click('remove-open');await click('remove');await click('next-week');
      return [/달성/.test(v), rows, q('.when strong').textContent, qa('.items .item').length>=1, qa('.hand .card').length>=5]`);
    assert.deepEqual(r, [true, 7, '2주차 월요일', true, true]);
  });

  await step('세 화면 크기에서 가로로 넘치지 않는다', async () => {
    for (const [w, h] of [[1366, 768], [390, 844], [844, 390]]) {
      await size(w, h); await sleep(250);
      const over = await run(`return document.documentElement.scrollWidth-innerWidth`);
      assert.ok(over <= 0, `${w}x${h} 가로 넘침 ${over}px`);
      const foot = await run(`const r=q('[data-act=end]').getBoundingClientRect();return r.bottom<=innerHeight+1&&r.height>=30`);
      assert.ok(foot, `${w}x${h} 장 마감 버튼이 화면 밖`);
    }
  });

  await step('목표 미달이면 탈락하고 타이틀에 이어하기가 남지 않는다', async () => {
    await size(1366, 768);
    await run(`const k='stock-deck-building-save-v1',d=JSON.parse(localStorage.getItem(k));d.run.cash=1000;d.run.positions=[];d.run.day=4;localStorage.setItem(k,JSON.stringify(d))`);
    await open('stock_deck_building.html');
    const r = await run(`await click('continue');await click('end');await sleep(1300);await click('close');const t=q('dialog h2').textContent;await click('title');return [t, !!q('[data-act=continue]'), q('.records').textContent]`);
    assert.match(r[0], /탈락/); assert.equal(r[1], false); assert.match(r[2], /도전 1회/);
  });

  assert.deepEqual(errors, [], '콘솔·페이지 오류');
  console.log(`\n${n} / ${n} PASS · 콘솔 오류 0`);
} finally {
  ws.close(); stop();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
