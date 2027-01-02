// 주식 대난투 브라우저 검사 (의존성 없음, Chrome DevTools Protocol): node qa/stock_deck_building-e2e.mjs
// 새 게임 → 처음 안내 → 카드 사용 → 장 마감 → 수요일 보상 → 금요일 상점 → 이어하기, 세 화면 크기의 가로 넘침.
import { spawn, spawnSync } from 'node:child_process';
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
// Chrome은 자식 프로세스를 여럿 띄운다. 부모만 끝내면 자식이 잠깐 남아 출력 파이프와 프로필 폴더를 붙잡으므로 트리째 끝낸다.
const stop = () => {
  try { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' }); else chrome.kill('SIGKILL'); } catch {}
  try { server.kill(); } catch {}
};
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
let closed = false;
ws.onclose = () => { closed = true; for (const [, r] of waiting) r({ dead: true }); waiting.clear(); };
// 응답이 30초 안에 오지 않으면 어느 명령에서 멈췄는지 밝히고 실패한다.
const send = (method, params = {}) => new Promise((r, j) => {
  if (closed) return j(Error('Chrome 연결이 끊겼습니다: ' + method));
  const id = ++seq, t = setTimeout(() => { waiting.delete(id); j(Error(`30초 동안 응답 없음: ${method} ${String(params.expression ?? params.url ?? '').slice(-160)}`)); }, 30000);
  waiting.set(id, (m) => { clearTimeout(t); m.dead ? j(Error('Chrome 연결이 끊겼습니다: ' + method)) : r(m); });
  ws.send(JSON.stringify({ id, method, params }));
});
async function js(expression) {
  const r = await send('Runtime.evaluate', { expression: `(async()=>{${expression}})()`, awaitPromise: true, returnByValue: true });
  if (r.error) throw Error(r.error.message);
  if (r.result.exceptionDetails) throw Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text);
  return r.result.result.value;
}
const HELPERS = `const q=(s)=>document.querySelector(s),qa=(s)=>[...document.querySelectorAll(s)],sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
  const click=async(a)=>{const b=q('[data-act="'+a+'"]:not([disabled])');if(!b)throw Error('버튼 없음: '+a);b.click();await sleep(60)};`;
const run = (body) => js(HELPERS + body);
const base = `http://127.0.0.1:${port}`;
const open = async (file) => {
  await send('Page.navigate', { url: `${base}/${file}` });
  for (let i = 0; i < 60; i++) { // 고정 대기 대신 화면이 그려질 때까지 기다린다
    await sleep(100);
    try { if (await js(`return document.readyState==='complete'&&!!document.querySelector('#app')?.firstElementChild`)) break; } catch {}
  }
  await sleep(250);
};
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

  await step('타이틀: 투자자 6명, 난이도 8단계', async () => {
    await open('stock_deck_building.html');
    await run(`localStorage.removeItem('stock-deck-building-save-v1')`);
    await open('stock_deck_building.html');
    assert.deepEqual(await run(`return [qa('.char').length, qa('.diffs .btn').length, !!q('[data-act=continue]')]`), [6, 8, false]);
  });

  await step('새 게임은 처음 안내 6단계로 시작한다', async () => {
    const steps = await run(`await click('new');let k=0;while(q('.tour')){k++;if(!q('.tour-on'))throw Error('강조 없음 '+k);await click('tour-next')}return k`);
    assert.equal(steps, 6);
    assert.deepEqual(await run(`return [qa('.tile').length, qa('.hand .card').length, q('.when strong').textContent]`), [7, 5, '1주차 월요일']);
  });

  await step('보스 예상 피해와 덱 구성 분석',async()=>{
    assert.ok(await run(`const hint=q('.raid-text')?.textContent;await click('deck');q('.m-deck summary').click();const bars=qa('.mix-bar').length;await click('close');return hint?.includes('딜')&&bars>0`));
  });

  await step('수급 카드로 종목을 밀면 내 수급과 기세가 뜬다', async () => {
    const r = await run(`const i=qa('.hand .card').findIndex(c=>c.classList.contains('t-flow'));if(i<0)return null;
      qa('.hand .card')[i].click();await sleep(60);if(!q('.enlarged')?.textContent)throw Error('확대 설명 누락');if(!qa('.tile.pick').length)throw Error('고를 종목이 빛나지 않음');q('.tile.pick').click();await sleep(60);
      return [q('.press')?.textContent, q('.streak')?.textContent]`);
    if (r) { assert.match(r[0], /내 수급/); assert.match(r[1], /기세 1/); }
  });

  await step('종목 타일을 누르면 일봉 차트가 열린다', async () => {
    assert.ok(await run(`q('.tile').click();await sleep(60);const ok=!!q('dialog .candles');await click('close');return ok`));
  });

  await step('장 마감 보고서가 뜨고 다음 날로 넘어간다', async () => {
    const r = await run(`const t0=performance.now();await click('end');await sleep(150);const closing=qa('.tile.closing').length;while(!/장 마감/.test(q('dialog[open] h2')?.textContent??'')&&performance.now()-t0<6000)await sleep(40);window.__closeMs=Math.round(performance.now()-t0);if(closing!==7)throw Error('장 마감 연출 없음 '+closing);q('dialog .fills summary').click();if(!q('dialog .fills[open]')?.textContent.includes('합계'))throw Error('손익 상세');const t=q('dialog h2').textContent,m=qa('dialog .moves li').length;await click('close');return [t,m,q('.when strong').textContent]`);
    assert.deepEqual(r, ['1주차 월요일 장 마감', 7, '1주차 화요일']);
    const ms = await run(`return window.__closeMs`);
    console.log(`   장 마감 연출 ${ms}ms (건너뛰면 0.5초 안)`);
    assert.ok(ms > 1200 && ms < 3500, '장 마감 연출 시간 ' + ms);
  });

  await step('수요일 장 마감에 중간 보상을 고른다', async () => {
    const r = await run(`await click('end');document.body.click();await sleep(500);await click('close');await click('end');document.body.click();await sleep(500);const b=q('dialog [data-act=close]').textContent;await click('close');
      const t=q('dialog h2').textContent,c=qa('dialog .card').length,d=Number(q('[data-act=deck]')?.textContent.match(/\\d+/)?.[0]);await click('reward');return [b,t,c,q('.when strong').textContent]`);
    assert.deepEqual(r, ['중간 보상 ▶', '수요일 중간 보상 · 새 카드 1장', 3, '1주차 목요일']);
  });

  await step('새로 고쳐도 이어서 한다', async () => {
    await open('stock_deck_building.html');
    assert.equal(await run(`await click('continue');return q('.when strong').textContent`), '1주차 목요일');
  });

  await step('금요일 목표 달성 → 보상 → 상점(찬스·강화·정리·노선 전환) → 2주차', async () => {
    await run(`const k='stock-deck-building-save-v1',d=JSON.parse(localStorage.getItem(k));d.run.cash=30000000;d.run.day=4;localStorage.setItem(k,JSON.stringify(d))`);
    await open('stock_deck_building.html');
    const r = await run(`await click('continue');let tips=0,fri=false;while(q('.coach')&&tips<9){tips++;fri=fri||/금요일/.test(q('.coach').textContent);await click('coach-ok')}
      const seen=Object.keys(JSON.parse(localStorage.getItem('stock-deck-building-save-v1')).tips||{}).length;
      await click('end');document.body.click();await sleep(500);const v=q('dialog .verdict').textContent;await click('close');await click('reward');
      const rows=qa('dialog .shop li').length;
      const expected=q('dialog [data-act=buy-item]').closest('li').querySelector('.budget').textContent;
      await click('buy-item');
      if(expected!=='구매 후 '+q('dialog .note b').textContent)throw Error('구매 후 현금 미리보기 불일치: '+expected);
      await click('upgrade-open');await click('upgrade');await click('remove-open');await click('remove');
      const pv=qa('dialog [data-act=pivot]').map(b=>b.textContent.trim()+(b.disabled?' 꺼짐':''));await click('pivot');const done=qa('dialog [data-act=pivot]').every(b=>b.disabled)&&/노선 전환 · 완료/.test(q('dialog .shop').textContent);
      const bears=JSON.parse(localStorage.getItem('stock-deck-building-save-v1')).run.deck.filter(c=>c==='bearpush').length;await click('next-week');
      return [/달성/.test(v), rows, q('.when strong').textContent, qa('.items .item').length>=1, qa('.hand .card').length>=5, pv.length, /곰으로 [0-9]+장$/.test(pv[0]), done, bears>=2, tips>=1&&fri, seen===tips]`);
    assert.deepEqual(r, [true, 8, '2주차 월요일', true, true, 2, true, true, true, true, true]);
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

  await step('세로 390×844: 손패 5장과 포지션 4개가 스크롤 없이 한 화면에 든다', async () => {
    await size(390, 844);
    await run(`const E=await import('/stock_deck_building-engine.mjs');const st=E.createRun({seed:'P2',character:'deriv'});st.cash=30000000;st.energy=9;
      st.hand=['futlong','call','split','short','bullpush'];E.playCard(st,0);E.playCard(st,0,'semi');E.playCard(st,0,'bio');E.playCard(st,0,'fin');E.playCard(st,0,'semi');
      st.hand=['futlong','call','split','bearpush','bullindex'];st.items=['lock'];st.energy=3;
      const k='stock-deck-building-save-v1',d=JSON.parse(localStorage.getItem(k)||'{}');d.run=st;d.helpSeen=true;localStorage.setItem(k,JSON.stringify(d))`);
    await open('stock_deck_building.html');
    const m = await run(`await click('continue');await sleep(150);const b=q('.board'),h=q('.hand');
      return {pos:qa('.pos').length,board:[b.scrollHeight,b.clientHeight],right:Math.max(...qa('.hand .card').map(c=>c.getBoundingClientRect().right)),left:Math.min(...qa('.hand .card').map(c=>c.getBoundingClientRect().left)),
        cards:qa('.hand .card').length,over:document.documentElement.scrollWidth-innerWidth,end:q('[data-act=end]').getBoundingClientRect().bottom,ih:innerHeight}`);
    console.log('  ', JSON.stringify(m));
    await size(360,640);
    const small=await run(`await sleep(300);const b=q('.board'),cards=qa('.hand .card');
      return [b.scrollHeight-b.clientHeight,Math.ceil(Math.max(0,...cards.map((c,i)=>{
        const r=document.createRange();r.selectNodeContents(c.querySelector('strong'));
        return r.getBoundingClientRect().right-(cards[i+1]?.getBoundingClientRect().left??innerWidth);
      })))]`);
    console.log('360×640 보드 스크롤 / 이름 가림',small);
    assert.equal(await run(`return qa('.hand .card strong').filter(e=>e.scrollHeight>e.clientHeight+1).length`),0);
    assert.deepEqual(small,[0,0]);
    await run(`await click('news');if(!q('dialog[open] .big')?.textContent)throw Error('뉴스 누락');await click('close')`);
    assert.equal(m.pos, 4); assert.equal(m.cards, 5);
    assert.ok(m.board[0] <= m.board[1] + 1, `보드 세로 스크롤 ${m.board}`);
    assert.ok(m.left >= 0 && m.right <= 390.5, `손패가 화면 밖 ${m.left}~${m.right}`);
    assert.ok(m.over <= 0 && m.end <= m.ih + 1);
  });

  await step('360×640 방어 카드 6장 손패, 동일 포지션 합산과 상세',async()=>{
    await run(`const k='stock-deck-building-save-v1',d=JSON.parse(localStorage.getItem(k)),s=d.run;
      s.hand=['protput','coveredcall','liquidate','split','short','bearpush'];
      const p=s.positions.find(x=>x.kind==='stock');
      s.positions=[p,{...p,id:s.nextId++}];s.moves[p.asset]=.02;
      localStorage.setItem(k,JSON.stringify(d))`);
    await open('stock_deck_building.html');
    const result=await run(`await click('continue');const hand=q('.hand');hand.scrollLeft=hand.scrollWidth;
      const fits=qa('.hand .card').at(-1).getBoundingClientRect().right<=innerWidth+1;
      const count=qa('.hand .card').length;
      await click('end');document.body.click();await sleep(500);
      const summary=q('.profit-table summary');summary.click();
      return [count,fits,summary.textContent.includes('2건'),qa('.profit-table details[open] div').length]`);
    assert.deepEqual(result,[6,true,true,2]);
    await run(`localStorage.removeItem('stock-deck-building-save-v1')`);
    await open('stock_deck_building.html');
    await run(`await click('new');while(q('.tour'))await click('tour-next')`);
    await size(1366, 768);
  });

  await step('마감 속도 보통 → 빠름 → 즉시 → 보통',async()=>{
    const modes=await run(`await click('menu');const names=[];
      for(let i=0;i<3;i++){await click('speed');names.push(q('[data-act=speed]').textContent.split(' · ')[1]);}
      await click('close');return names`);
    assert.deepEqual(modes,['빠름','즉시','보통']);
  });

  await step('타이틀: 도감·기록·오늘의 장, 메뉴: 배경 음악·음량', async () => {
    const r = await run(`await click('menu');const bgm=!!q('[data-act=bgm]'),vol=q('[data-act=volume]').textContent;await click('volume');const vol2=q('[data-act=volume]').textContent;await click('title');
      await click('codex');const seen=qa('dialog .grid .card:not(.unseen)').length,un=qa('dialog .card.unseen').length;await click('close');
      await click('records');const rows=qa('dialog .clear-table tbody tr').length;await click('close');
      return [bgm, vol!==vol2, seen>0, un>0, rows, /오늘의 장/.test(q('[data-act=daily]').textContent), qa('.card .ico').length>=0]`);
    assert.deepEqual(r, [true, true, true, true, 6, true, true]);
    await run(`await click('continue')`);
  });

  await step('8주차 승리 · 엔딩 → 무한 9주차 → 기록 중복 없음', async () => {
    await run(`const k='stock-deck-building-save-v1',d=JSON.parse(localStorage.getItem(k));d.run.week=8;d.run.campaign={week:8,xp:[0,0,0],hit:8,daily:0};d.run.day=4;d.run.cash=90000000;d.clears={};localStorage.setItem(k,JSON.stringify(d))`);
    await open('stock_deck_building.html');
    const r = await run(`await click('continue');await click('end');document.body.click();await sleep(500);const b=q('dialog [data-act=close]').textContent;await click('close');
      const t=q('dialog h2').textContent,first=q('dialog .banner')?.textContent;
      if(!q('.recap [data-export]') || !q('.jr-curve'))throw Error('분석 누락');
      if(!q('.duel-end')?.textContent.includes('여의도의 왕관'))throw Error('전용 엔딩 누락');
      const result=[b,t,first,qa('.clears .done').length,q('.records').textContent];
      if(q('.cinema').getBoundingClientRect().bottom>q('#modal-title').getBoundingClientRect().top)throw Error('엔딩 겹침');await click('endless');await click('reward');await click('next-week');
      if(!/9주차/.test(q('.when strong').textContent))throw Error('무한 모드 진입 실패');
      await click('menu');await click('giveup');await click('giveup-yes');await click('title');
      if(!/도전 1회/.test(q('.records').textContent))throw Error('중복 집계');
      return result`);
    assert.equal(r[0], '결과 보기'); assert.equal(r[1], '8주 생존 성공!'); assert.match(r[2], /첫 클리어/); assert.equal(r[3], 1); assert.match(r[4], /승리 1회/);
  });

  await step('네 마녀의 날 표시와 오늘의 장 시작', async () => {
    const r = await run(`await click('daily');while(q('.tour'))await click('tour-next');const k='stock-deck-building-save-v1',d=JSON.parse(localStorage.getItem(k));const daily=d.run.daily,seed=d.run.seed;
      d.run.week=4;d.run.day=3;localStorage.setItem(k,JSON.stringify(d));return [daily, seed]`);
    assert.match(r[0], /^\d{8}$/); assert.equal(r[1], 'DAY-' + r[0]);
    await open('stock_deck_building.html');
    assert.match(await run(`await click('continue');return q('.when small').textContent`), /네 마녀의 날/);
  });

  await step('목표 미달이면 탈락하고 타이틀에 이어하기가 남지 않는다', async () => {
    await size(1366, 768);
    await run(`const k='stock-deck-building-save-v1',d=JSON.parse(localStorage.getItem(k));d.run.cash=1000;d.run.positions=[];d.run.day=4;localStorage.setItem(k,JSON.stringify(d))`);
    await open('stock_deck_building.html');
    const r = await run(`await click('continue');await click('end');document.body.click();await sleep(500);await click('close');const t=q('dialog h2').textContent;if(!q('.goal-gap')?.textContent.includes('부족')||!q('.week-pnl b'))throw Error('주간 결과 누락');await click('title');return [t, !!q('[data-act=continue]'), q('.records').textContent]`);
    assert.match(r[0], /탈락/); assert.equal(r[1], false); assert.match(r[2], /도전 2회/);
  });

  assert.deepEqual(errors, [], '콘솔·페이지 오류');
  console.log(`\n${n} / ${n} PASS · 콘솔 오류 0`);
} finally {
  try { await Promise.race([send('Browser.close'), sleep(1500)]); } catch {}
  try { ws.close(); } catch {}
  stop();
  for (let i = 0; i < 10; i++) { try { fs.rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); } }
}
process.exit(process.exitCode ?? 0);
