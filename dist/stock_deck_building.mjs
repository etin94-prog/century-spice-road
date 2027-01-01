import * as Campaign from './stock_deck_building-campaign.mjs?v=35';
// 주식 대난투 — 화면. 상태가 바뀔 때마다 통째로 다시 그린다.
import * as E from './stock_deck_building-engine.mjs?v=35';
import { ASSETS, CARDS, RELICS, ITEMS, DIFFICULTIES, CHARACTERS, TYPE_LABEL, STANCE_LABEL, GLOSSARY, DAYS, WEEKS, WEEK_TARGETS, MIRROR } from './stock_deck_building-data.mjs?v=35';
import { createSave } from './stock_deck_building-save.mjs?v=35';

const DEF = Object.fromEntries(ASSETS.map((a) => [a.id, a]));
const app = document.getElementById('app');
const dialog = document.getElementById('modal');
const toastEl = document.getElementById('toast');
const { won, pct } = E;

const store = createSave((fresh) => { meta = fresh; earned = medals().map(([, ,n,max])=>n>=max); st = E.validRun(meta.run) ? E.upgrade(meta.run) : null; ui.modal = null; ui.sel = null; if (!st) ui.screen = 'title'; render(); });
let meta = store.load();
let st = E.validRun(meta.run) ? E.upgrade(meta.run) : null;
const ui = { screen: 'title', sel: null, modal: null, flash: false, busy: false, character: meta.character in CHARACTERS ? meta.character : 'ant', difficulty: meta.difficulty in DIFFICULTIES ? meta.difficulty : 'normal', tour: null };
meta.clears ??= {}; meta.seen ??= { cards: {}, relics: {} }; meta.volume ??= 1; meta.bgm ??= true;
// 본 카드·원칙을 도감에 적는다.
function noteSeen() {
  if (!st) return;
  for (const id of [...st.deck, ...(st.offer ?? []), st.shop?.card].filter(Boolean)) meta.seen.cards[id] = 1;
  for (const id of [...st.relics, ...(st.shop?.relics ?? [])]) meta.seen.relics[id] = 1;
}
const persist = () => { noteSeen(); checkAwards(); meta.run = st; store.save(meta); };
const today = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; };

// ── 소리: 효과음과 배경 음악 모두 WebAudio로 그 자리에서 만든다.
let ac = null;
function tone1(freq, at, dur, type, gain, end) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  if(end){o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+dur);}
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(gain, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(ac.destination); o.start(at); o.stop(at + dur + 0.02);
}
function beep(freq, dur = 0.08, type = 'triangle', gain = 0.05, delay = 0, end) {
  if (meta.muted) return;
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    tone1(freq, ac.currentTime + delay, dur, type, gain * (meta.volume ?? 1),end);
  } catch {}
}
const sfx = {
  tap: () => beep(520, 0.05),
  play: () => { beep(660, 0.07); beep(880, 0.09, 'triangle', 0.05, 0.06); },
  bad: () => beep(160, 0.15, 'sawtooth', 0.04),
  up: () => [523, 659, 784].forEach((f, i) => beep(f, 0.12, 'triangle', 0.05, i * 0.08)),
  down: () => [392, 330, 262].forEach((f, i) => beep(f, 0.14, 'triangle', 0.05, i * 0.09)),
  bell: () => { beep(1175, 0.5, 'sine', 0.06); beep(1568, 0.6, 'sine', 0.04, 0.02); },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, 0.2, 'triangle', 0.06, i * 0.11)),
  tickUp: (k = 0) => beep(440 * 2 ** (k / 12), 0.09, 'square', 0.025),
  tickDown: (k = 0) => beep(330 / 2 ** (k / 12), 0.11, 'square', 0.025),
  push: () => beep(988, 0.06, 'triangle', 0.04, 0.07),
  combo: () => [659, 784, 988, 1319].forEach((f, i) => beep(f, 0.1, 'square', 0.035, i * 0.05)),
  alarm: () => [0, 1, 2].forEach((i) => { beep(880, 0.1, 'sawtooth', 0.04, i * 0.2); beep(620, 0.1, 'sawtooth', 0.04, i * 0.2 + 0.1); }),
  limit: () => [784, 988, 1175, 1568].forEach((f, i) => beep(f, 0.08, 'triangle', 0.05, i * 0.04)),
  goal: () => [523, 784, 1047].forEach((f, i) => beep(f, 0.3, 'triangle', 0.06, i * 0.12)),
};

// 배경 음악: 네 마디를 도는 짧은 순환. 목·금요일에는 조금 빨라진다.
const CHORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];
const music = { timer: null, step: 0, next: 0 };
function musicStep(i, at) {
  const v = 0.018 * (meta.volume ?? 1), ch = CHORDS[Math.floor(i / 16) % 4], k = i % 16;
  if (k % 8 === 0) tone1(ch[0] / 2, at, 0.9, 'sine', v * 1.6);
  if (k % 2 === 0) tone1(ch[[0, 1, 2, 1, 2, 1, 0, 2][k / 2]] * 2, at, 0.22, 'triangle', v);
  if (k === 0) for (const f of ch) tone1(f, at, 1.8, 'sine', v * 0.5);
  if (k % 4 === 2) tone1(4200, at, 0.03, 'square', v * 0.25);
}
function musicTick() {
  if (!ac || meta.muted || !meta.bgm || document.hidden) return;
  if (music.next < ac.currentTime) music.next = ac.currentTime + 0.05;
  const gap = st && ui.screen === 'play' && st.day >= 3 ? 0.2 : 0.25;
  while (music.next < ac.currentTime + 0.4) { musicStep(music.step, music.next); music.step = (music.step + 1) % 64; music.next += gap; }
}
function startMusic() {
  if (music.timer || meta.muted || !meta.bgm) return;
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); } catch { return; }
  music.timer = setInterval(musicTick, 120);
}
function stopMusic() { clearInterval(music.timer); music.timer = null; }

let toastTimer;
function hideToast() { clearTimeout(toastTimer); toastEl.classList.remove('show'); }
// 주말 상점의 노선 전환 줄: 어느 쪽으로 몇 장이 바뀌는지 미리 보여 준다.
function pivotRow(s) {
  const price = s.pivotPrice ?? 300000, n = { bear: E.pivotCount(st, 'bear'), bull: E.pivotCount(st, 'bull') };
  const sample = (to) => [...new Set(st.deck.filter((id) => MIRROR[to][id]))].slice(0, 2).map((id) => `${CARDS[id].name}→${CARDS[MIRROR[to][id]].name}`).join(', ');
  const btn = (to, label) => `<button type="button" class="btn small" data-act="pivot" data-arg="${to}" ${s.pivoted || !n[to] || st.cash < price ? 'disabled' : ''}>${label} ${n[to]}장</button>`;
  const hint = n.bear || n.bull ? `예: ${sample(n.bear >= n.bull ? 'bear' : 'bull')}` : '바꿀 수 있는 카드가 없습니다.';
  return `<li><div><strong>노선 전환 · ${s.pivoted ? '완료' : won(price)}</strong><p>주 1회 · 짝이 있는 카드를 모두 반대 성향으로 전환합니다. 강화 유지 · 반대 포지션 무료 정리. ${hint}</p></div><span class="pivot-btns">${btn('bear', '곰으로')}${btn('bull', '황소로')}</span></li>`;
}

function showReceipt(art, title, detail) {
  document.querySelector('.card-receipt')?.remove();
  const note = document.createElement('div');
  note.className = 'card-receipt';
  note.setAttribute('role', 'status');
  note.innerHTML = `${art}<span><strong></strong><small></small></span>`;
  note.querySelector('strong').textContent = title;
  note.querySelector('small').textContent = detail;
  (document.querySelector('dialog[open]') || document.body).append(note);
  setTimeout(() => note.remove(), 1500);
}

// The dialog is rebuilt after each action. Show feedback on the new top layer.
function buyWithEffect(action, id, art, upgrade = false) {
  const before = st.cash;
  const result = action(st, id);
  if (!result.ok) {
    queueMicrotask(() => showReceipt(art, result.msg, '보유 ' + won(st.cash)));
    return;
  }
  if (upgrade) ui.modal = null;
  persist();
  (upgrade ? sfx.up : sfx.play)();
  const detail = '−' + won(before - st.cash) + ' · 잔액 ' + won(st.cash);
  queueMicrotask(() => showReceipt(art, (upgrade ? '★ ' : '') + result.msg, detail));
}

function collectReward(index, upgrade = false) {
  const id = st.offer?.[index];
  if (!E.pickReward(st, Number(index), upgrade)) return;
  persist();
  (upgrade ? sfx.up : sfx.play)();
  if (id) queueMicrotask(() => showReceipt(printArt(id), CARDS[id].name, upgrade ? '★ 강화 완료' : '덱에 추가'));
}


// A discrete fill and a mark-to-market change are different events.
function cashTag(delta, orders) {
  if (!delta && orders <= 0) return;
  const tag = document.createElement('strong');
  tag.className = 'fill-ticket ' + (delta < 0 ? 'spent' : 'paid');
  const amount = Math.abs(delta) < 10000 ? Math.abs(Math.round(delta)).toLocaleString('ko-KR')+'원' : won(Math.abs(delta));
  tag.textContent = [delta ? '현금 '+(delta>0?'+':'−')+amount : '', orders>0?'주문권 +'+orders:''].filter(Boolean).join(' · ');
  toastEl.append(tag);
  app.querySelector('.cash b')?.classList.toggle('cash-hit',!!delta);
  if (orders>0) app.querySelector('.energy b')?.classList.add('cash-hit');
}

function tallyProfit(value) {
  const el = dialog.querySelector('.day-profit');
  if (!el || !value || meta.speed===2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = performance.now();
  const step = now => {
    if (!el.isConnected) return;
    const t = Math.max(0, Math.min(1,(now-start)/(meta.speed===1?180:420)));
    el.textContent = (value>0?'+':'') + won(Math.round(value*(1-(1-t)**3)));
    if (t<1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function toast(msg) {
  toastEl.textContent = msg;
  queueMicrotask(()=>{
    const host = document.querySelector('dialog[open]') || document.body;
    if (toastEl.parentElement !== host) host.append(toastEl);
  });
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

// ── 조각
const tone = (v) => (v > 0 ? 'up' : v < 0 ? 'down' : 'flat');
const SIGNAL = { 2: ['▲▲', '강한 상승'], 1: ['▲', '상승'], 0: ['─', '보합'], '-1': ['▼', '하락'], '-2': ['▼▼', '강한 하락'] };

function spark(hist, w = 120, h = 34) {
  const pts = hist.slice(-24);
  if (pts.length < 2) return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M0 ${h / 2}H${w}" /></svg>`;
  const lo = Math.min(...pts), hi = Math.max(...pts), span = hi - lo || 1;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${(i / (pts.length - 1) * w).toFixed(1)} ${(h - 3 - (p - lo) / span * (h - 6)).toFixed(1)}`).join('');
  return `<svg class="spark ${tone(pts.at(-1) - pts[0])}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}

// 일봉: 시가는 전일 종가, 꼬리는 종가에서 정해지는 고정 무늬
function candles(hist, w = 320, h = 130) {
  const pts = hist.slice(-31);
  if (pts.length < 2) return `<svg class="candles" viewBox="0 0 ${w} ${h}" role="img" aria-label="아직 거래일이 없습니다"><text x="${w / 2}" y="${h / 2}" text-anchor="middle">첫 거래일입니다</text></svg>`;
  const bars = pts.slice(1).map((c, i) => { const o = pts[i], k = ((c * 7919) % 13) / 13 * 0.012 + 0.002; return { o, c, hi: Math.max(o, c) * (1 + k), lo: Math.min(o, c) * (1 - k) }; });
  const lo = Math.min(...bars.map((b) => b.lo)), hi = Math.max(...bars.map((b) => b.hi)), span = hi - lo || 1;
  const y = (v) => (6 + (hi - v) / span * (h - 12)).toFixed(1), step = w / Math.max(bars.length, 12), bw = Math.max(3, step * 0.6);
  return `<svg class="candles" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="최근 ${bars.length}거래일 일봉">${bars.map((b, i) => {
    const x = step * i + step / 2, up = b.c >= b.o, top = Math.min(+y(b.o), +y(b.c)), ht = Math.max(1.5, Math.abs(+y(b.o) - +y(b.c)));
    return `<g class="${up ? 'up' : 'down'}"><line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${y(b.hi)}" y2="${y(b.lo)}"/><rect x="${(x - bw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${ht.toFixed(1)}"/></g>`;
  }).join('')}</svg>`;
}

const ICON = {
  flow: 'M5 13l7-7 7 7M5 20l7-7 7 7', order: 'M4 8h16l-2 11H6zM9 8V5h6v3', etf: 'M4 19h4v-6H4zM10 19h4V9h-4zM16 19h4V4h-4z',
  deriv: 'M13 2 5 14h6l-1 8 9-13h-6z', info: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7', manage: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
};
const cardArt = {
  bullpush:'M3 20L10 13L13 16L21 5M14 5H21V12',
  bearpush:'M2 19L8 14L12 17L20 6M4 5H10M7 2V8',
  bullherd:'M3 19V9M9 19V6M15 19V3M2 21H22M12 6L15 3L18 6',
  bearherd:'M2 17L7 12L12 15L21 4M2 22L8 17L13 20L21 11',
  bullindex:'M3 20H21M6 16V8M12 16V4M18 16V10M3 8L12 2L21 8',
  bearindex:'M3 20H21M5 16H9V9H5ZM14 16H18V4H14Z',
  theme:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
  split:'M12 22V13L5 6M12 13L19 6M4 11V5H10M14 5H20V11',
  conviction:'M12 2L21 6V12Q21 18 12 22Q3 18 3 12V6ZM7 12L11 16L17 9',
  lev:'M3 17L21 7M12 13L8 21H16ZM3 7H9M6 4V10',
  inverse:'M3 4L21 20M3 20L21 4M14 4H21V11',
  short:'M4 4V19H20M8 7L13 12L16 10L21 16M16 16H21V11',
  takeprofit:'M5 3H19V9Q19 16 12 16Q5 16 5 9ZM12 16V21M7 21H17',
  cutloss:'M3 3L21 21M3 21L21 3M2 7H8M2 17H8',
  report:'M4 2H20V22H4ZM8 7H16M8 12H12M8 17H15',
  news:'M2 6H18V20H2ZM18 10H22V18Q22 20 18 20M6 10H14M6 14H10',
  futlong:'M4 20L20 4M8 4H20V16M3 12L11 4',
  futshort:'M4 20L20 4M4 8V20H16M12 20L21 11',
  call:'M3 3V21H22M5 16H11L21 6',
  put:'M3 3V21H22M5 6L15 16H21',
  ipo:'M12 2L18 10V17H6V10ZM9 20V22M15 20V22M10 11H14',
  coveredcall:'M2 12A10 10 0 0 1 22 12ZM12 12V19Q12 23 8 20',
};
const icon = (c,id) => `<svg class="ico ${cardArt[id] ? 'unique-art' : ''} ${c.stance === 'bear' ? 'flip' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${cardArt[id] ?? ICON[c.type]}"/></svg>`;
// Common atlas in row order. The rare and collectible sheets use six columns.
const commonCells = 'split conviction avgdown pyramid takeprofit cutloss liquidate daytrade follow bullpush bullherd theme bullindex bearpush bearherd rumor bearindex chase dump dip halfsell review reserve deadcat shortday shortadd etf lev inverse divetf futlong futshort call put report news stoploss cma payday'.split(' ');
const rareCells = 'allin contrarian sangtta bullarmy bulllock bullrun beararmy bearlock bearpanic flip buyback shortreport swap hype rollover bearraid downgrade bigbuy rally bigshort fearspread indexfund specialdiv frenzy collapse defense bubble invfund basis gamma scalp inv2 ccetf straddle protput coveredcall margin short overtime ipo'.split(' ');
const badgeCells = 'longterm diversify monitors scalper flow dividend isa optionpro marginvip beast safety fear compound bullhorn bearclaw trend earlybird longshort stamina purebull purebear thin thick combo whale salary onewell twoway research _ cashcall wire lock reroll insure shield'.split(' ');
const portraits = 'ant bear value venture income deriv'.split(' ');

function sprite(sheet, cell, classes, columns = 6, rows = 6) {
  if (cell < 0) return '';
  return `<span class="${classes} ${sheet}-art" aria-hidden="true" style="background-position:${cell % columns * 100 / (columns - 1)}% ${Math.floor(cell / columns) * 100 / (rows - 1)}%"></span>`;
}

const familyOrder='flow order etf deriv info manage'.split(' ');
function familyArt(id,cls=''){
  const k=Math.max(0,familyOrder.indexOf(id));
  return '<span aria-hidden="true" class="family-art '+cls+'" style="--fx:'+(k%3*100/2)+'%;--fy:'+(Math.floor(k/3)*100/1)+'%"></span>';
}
function printArt(id) {
  const cell = rareCells.indexOf(id);
  if (cell < 0) return sprite('basic', commonCells.indexOf(id), 'print-art', 6, 7);
  const gold = CARDS[id].only || CARDS[id].rarity === 3;
  // The four remaining exclusive cards occupy the last row of the portrait sheet.
  if (cell >= 36) return engravedPrint('faces',cell-6,cell,true);
  return engravedPrint('rare',cell,cell,gold);
}


function badge(id) {
  return sprite('badges', badgeCells.indexOf(id), 'badge-art');
}

function growth(id){
  const c=CARDS[id];
  return c.type==='flow'?'효과 100→150%':c.cost?'주문권 '+c.cost+'→'+(c.cost-1):'드로우 +1';
}
function rewardFit(id){
  const type=CARDS[id].type,n=st.deck.filter(x=>CARDS[x].type===type).length;
  return '<span class="reward-fit">'+familyArt(type,'sm')+' '+TYPE_LABEL[type]+' '+n+'→'+(n+1)+'장'+(E.isDefense(id)&&!st.deck.some(E.isDefense)?' · 첫 방어':'')+'</span>';
}
function budget(price){
  return '<small class="budget">'+(price>st.cash?won(price-st.cash)+' 부족':'구매 후 '+won(st.cash-price))+'</small>';
}
function cardHtml(id, attrs = '', extra = '') {
  const c = CARDS[id];
  const up = st ? E.isUp(st, id) : false;
  return `<button type="button" class="card rank-${cardRank(id)} t-${c.type} r${c.rarity} ${c.stance ? 's-' + c.stance : ''} ${up ? 'up' : ''} ${extra}" ${attrs}>
    <b class="cost">${st ? E.cardCost(st, id) : c.cost}</b><span class="kind">${c.only ? '전용 · ' : E.isDefense(id) ? '방어 · ' : ''}${c.stance ? `<i class="stance">${STANCE_LABEL[c.stance]}</i>` : ''}${TYPE_LABEL[c.type]}</span>
    <strong>${c.name}${up ? ' ★' : ''}</strong>${printArt(id)}<p>${c.text}${up ? ` <em>강화: ${c.type === 'flow' ? '효과 +50%' : c.cost > 0 ? '주문권 -1' : '카드 1장 더'}</em>` : ''}</p>${icon(c,id)}</button>`;
}

function posTags(p) {
  const tags = [];
  if (p.kind === 'opt') tags.push(`만기 D-${p.left}`);
  if (p.kind === 'fut' && p.entry) { const at = Math.round(p.entry * (1 + (p.cut - 1) / (p.lev * p.dir))), now = E.assetOf(st, p.asset).price; tags.push(`${p.sub === 'future' ? '청산' : '반대매매'} ${at.toLocaleString('ko-KR')} (${pct(at / now - 1, 1)})`); }
  if (p.cap) tags.push('상승 제한');
  if (p.stop) tags.push('스탑로스');
  if (p.gainMult) tags.push(`상승 ×${p.gainMult}`);
  if (p.sangtta) tags.push('상따');
  if (p.daytrade) tags.push('오늘 매도');
  if (p.kind === 'fut') tags.push(`청산선 ${Math.round((1 - p.cut) * 100)}% 손실`);
  if (p.days >= 3 && (p.kind === 'stock' || p.kind === 'etf')) tags.push(`${p.days}일 보유`);
  return tags.map((t) => `<i>${t}</i>`).join('');
}

// ── 화면
const roster = Object.entries(CHARACTERS).map(([id,c]) => [id,c.name]);
const ranks = Object.entries(DIFFICULTIES).map(([id,d]) => [id,d.name]);
const clearCount = (id, diff) => meta.clears[id + ':' + diff] || 0;
const face = id => sprite('faces', 12 + portraits.indexOf(id), 'print-art');

function stake(index, cleared) {
  return `<span class="stake-chip rank-${index}" aria-hidden="true">${cleared ? '★' : index + 1}</span>`;
}


// Cosmetic awards are derived from the existing save, including older runs.
function medals() {
  const found = Object.keys(meta.seen.cards).length;
  return [
    ['수집가', '카드 15종 발견', found, 15],
    ['시장 탐험가', '카드 30종 발견', found, 30],
    ['첫 종소리', '첫 승리', meta.wins, 1],
    ['전략가', '서로 다른 조합 3개 클리어', Object.values(meta.clears ?? {}).filter(n=>n>0).length, 3]
  ];
}

function medalIcon(index) {
  const colors = ['#5fe6bd','#86bcff','#ffca54','#ff98bb'];
  const symbols = ['M5 4h4v1H6v4H5zM7 6h4v5H7z','M8 3l1 3 3 1-3 1-1 3-1-3-3-1 3-1z','M5 4h6v3h-1v1H9v2h1v1H6v-1h1V8H6V7H5z','M4 5l2 2 2-3 2 3 2-2-1 5H5z'];
  return `<svg class="medal" aria-hidden="true" viewBox="0 0 16 18" shape-rendering="crispEdges" fill="${colors[index]}">
    <path fill="#c44654" d="M4 10h8v8l-4-3-4 3z"/><path d="M5 0h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V4h2V2h2z"/>
    <path fill="#272039" d="M5 2h6v2h2v6h-2v2H5v-2H3V4h2z"/><path d="${symbols[index]}"/><path fill="#fff6ca" d="M5 0h5v1H5zM3 2h2v1H3z"/></svg>`;
}


// The run keeps weekly eligibility. Only finds and personal bests persist across runs.
function recordRare(run, hit) {
  if (!hit) return;
  const found = meta.rareFinds ??= {};
  hit.first = !found[hit.id];
  found[hit.id] = (found[hit.id] || 0) + 1;
  meta.rareBest = Math.max(meta.rareBest || 0,Object.keys(run.rareBook).length);
}

function nextChallenge(book = {}) {
  const keys = Object.keys(E.RARE_PLAYS);
  const next = keys.find(k=>!meta.rareFinds?.[k]) || keys.find(k=>!book[k]);
  return `<p class="rare-goal">★ 이번 판 ${Object.keys(book).length}/3 · ${next ? '다음 도전 '+E.RARE_PLAYS[next][0] : '전 조합 완성!'}</p>`;
}


function bossIcon(id) {
  const shapes = [
    ['100000000001','110011110011','111111111111','011211112110','001122112100','001111111100','000122221000','000120021000','000011110000'],
    ['011000000110','111111111111','010111111010','001111111100','001221122100','011133331110','011032230110','001133331100','000111111000'],
    ['000001100000','010011110010','111111111111','101222222101','011212212110','001222222100','010111111010','010101101010','011001100110']
  ];
  const cells=shapes[id].map((row,y)=>[...row].map((v,x)=>v==='0'?'':`<rect x="${x}" y="${y}" width="1" height="1" fill="${v==='1'?'currentColor':v==='2'?'#1c1330':'#ffe29e'}"/>`).join('')).join('');
  return `<svg aria-hidden="true" class="boss-face" viewBox="0 0 12 9" shape-rendering="crispEdges" style="color:${['#ffcd65','#ff8698','#63e5da'][id]}">${cells}</svg>`;
}
function duelEnding(b,won) {
  if (!b?.required) return '';
  if (!won) return b.hit<b.hp ? '<div class="duel-end fallen">'+b.name+' 생존 · 남은 체력 '+(b.hp-b.hit)+' · 필수전 실패</div>' : '';
  return '<div class="duel-end"><b>♛ '+(b.pact?'계약의 대가':'여의도의 왕관')+'</b><br>'+b.name+' 격파! '+(b.pact?'저주까지 짊어진 당신의 이름이 금빛 원장에 새겨졌다.':'폐장 종이 울린다. 여의도의 마지막 불빛이 당신의 수익 곡선을 그린다.')+'</div>';
}
const markNames=['미획득','격파','속전','계약'];
function honors(id){
  const marks=meta.trophies?.marks||{};
  return Campaign.paths.map((_,n)=>marks[id+'_'+n]||0);
}
function nextHunt(id){
  const values=honors(id),tier=Math.min(...values);
  const route=values.indexOf(tier);
  const goal=['필수 보스 격파','목요일까지 격파','위험 계약 후 격파'][tier];
  return '<div class="hunt">'+(goal?'다음 훈장 · '+Campaign.paths[route][0]+' Lv.2 이상으로 '+goal:'★ 세 경로 계약 정복')+'</div>';
}
function honorsPanel(){
  const earned=portraits.flatMap(honors).filter(Boolean).length;
  return '<details class="jr-box"><summary>경로 훈장 '+earned+'/'+portraits.length*3+' · '+(earned>=3?'심연 뒷면 해금':'3칸 획득 시 심연 뒷면')+'</summary>'+
    '<p>필수 보스를 끝낸 Lv.2 이상 경로에 기록됩니다. 목요일까지 격파하면 속전, 위험 계약으로 격파하면 최고 등급인 계약 훈장을 받습니다.</p>'+
    '<div class="honors"><b>경로</b>'+Campaign.paths.map(([name])=>'<b>'+name+'</b>').join('')+
    portraits.map(id=>'<span>'+CHARACTERS[id].name+'</span>'+honors(id).map(t=>'<strong data-tier="'+t+'">'+(t?markNames[t]:'·')+'</strong>').join('')).join('')+'</div></details>';
}
let questMode=0, modifier=0;
function variantChoice(){
  if(!meta.wins)return '<small>첫 승리 후 변칙 도전 3종 해금</small>';
  return '<label class="mod-choice">변칙 도전 · 선택 시 매주 금요일 판정<select data-modifier aria-label="변칙 도전">'+
    ['기본 규칙',...Campaign.twists.map(([name],n)=>(meta.modWins&(1<<n)?'✓ ':'')+name)].map((name,n)=>'<option value="'+n+'" '+(modifier===n?'selected':'')+'>'+name+'</option>').join('')+
    '</select><small data-rule>'+variantRule()+'</small></label>';
}
function variantRule(){
  return modifier?Campaign.twists[modifier-1][1]+' · 오늘의 장은 기본 규칙':'세 변칙 모두 승리하면 극광 뒷면 해금';
}
document.addEventListener('change',e=>{
  if(!e.target.matches('[data-modifier]'))return;
  modifier=Number(e.target.value);
  e.target.closest('label').querySelector('[data-rule]').textContent=variantRule();
});
function taskLine(run){
  const task=Campaign.mandate(run);
  return task?'<div class="mandate">'+(task.done?'✓ ':'◆ ')+task.name+' '+task.count+'/'+task.goal+' · 금요일 필수<br>'+task.rule+'</div>':'';
}
function markVariant(run){
  const task=Campaign.mandate(run);
  if(task?.done)meta.modWins=(meta.modWins||0)|(1<<(task.id-1));
}
const trials=['일반','고유 도전','왕중왕'];
const epilogues=["작은 주문들이 모여 거대한 상승파를 만들었다.","얼어붙은 지수 위에 마지막 발자국이 찍혔다.","오랜 기다림 끝에 장부의 작은 새싹은 숲이 되었다.","상장 종이 울렸다. 옥상에서 터진 축포가 한강을 수놓았다.","시장이 잠든 뒤에도 배당금은 한 줄씩 쌓였다.","서로 다른 두 미래가 마지막 만기일에 하나의 수익 곡선으로 합쳐졌다."];
function contractLabel(id){
  const [title,task,target]=Campaign.destinies[id];
  const unit=task.endsWith('날')||task.endsWith('금요일')?'일':task.endsWith('타입')?'종':'회';
  return '♛ '+title+' · '+(questMode===1?Campaign.silverText(id):task+' '+target+unit);
}
function coronation(id){
  const unlocked=Object.keys(meta.crowns||{}).length>=3;
  if(!unlocked && questMode===2)questMode=0;
  return '<section class="quest-choice" data-hero="'+id+'"><b>'+contractLabel(id)+'</b><div>'+
    trials.map((name,n)=>'<button type="button" data-quest="'+n+'" aria-pressed="'+(n===questMode)+'" '+(n===2&&!unlocked?'disabled':'')+'>'+name+(n===2&&!unlocked?' 🔒':'')+'</button>').join('')+
    '</div><small>'+questText(id)+'</small>'+variantChoice()+'</section>';
}
function questText(id){
  const [route,days,support]=Campaign.signatures[id];
  return ['일반 승리 + 고유 목표 달성 시 동관 · 3명 달성 시 왕중왕 해금','최종 승리에 고유 목표 필수 · 은관 획득','금관 · 고유 목표 + '+Campaign.paths[route][0]+' '+days+'일 + 다른 한 경로 '+support+'일 (첫 진화로 주력 +1일)'][questMode];
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-quest]');
  if(!btn||btn.disabled)return;
  questMode=Number(btn.dataset.quest);
  const wrap=btn.closest('.quest-choice');
  for(const b of wrap.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===btn));
  wrap.querySelector('b').textContent=contractLabel(wrap.dataset.hero);
  wrap.querySelector('small').textContent=questText(wrap.dataset.hero);
});
function missedGoal(run){
  const q=Campaign.objective(run);
  return q.count<q.target?'고유 조건 미달':q.mode===1?'은관 경로 미달':'왕중왕 경로 미달';
}
function arcLine(run,win=false){
  if(!run?.arc)return '';
  const q=Campaign.objective(run);
  const label=run.arc.failed?'변칙 미달':run.arc.missed?missedGoal(run):q.done?(win?['동관','은관','금관'][q.mode]+' 획득':'목표 달성'):trials[q.mode];
  return (win?'':taskLine(run))+(win&&Campaign.mandate(run)?.done?'<div class="mandate">★ 변칙 완주 · '+Campaign.twists[run.arc.twist-1][0]+(meta.modWins===7?' · 극광 해금':'')+'</div>':'')+'<div class="arc-line '+(q.done?'complete':'')+'"><b>♛ '+q.title+' · '+label+'</b><div>'+q.task+' '+q.count+'/'+q.target+
    (q.sideText?'<br>은관 · '+q.sideText:'')+
    (q.mode===2 && q.modern?'<br>보조 최고 '+q.other+'/'+q.support+'일 · '+Campaign.paths[q.route][0]+' '+q.progress+'/'+q.days+'일'+(q.evolved?' (진화 +1 포함)':' (진화 시 +1)')+(run.arc.missed?'':'<br>◆ '+q.hint):q.mode===2?' · Lv.2 경로 '+q.paths+'/3 · 진화 '+(q.evolved?'완료':'대기'):'')+'</div>'+
    (!run.arc.failed&&!run.arc.missed&&run.arc.seal!=null?'<div>✦ '+Campaign.paths[run.arc.seal][0]+' 인장 · '+(q.done&&win?'획득':'왕관 획득 시 기록')+'</div>':'')+
    (q.done&&win?'<p>'+epilogues[portraits.indexOf(run.character)]+'</p>':'')+'</div>';
}
function phaseLine(run){
  const p=Campaign.phaseInfo(run), b=Campaign.encounter(run);
  if(!run.arc || Campaign.weekBoss(run).hit>=Campaign.weekBoss(run).hp)return '';
  return '<div class="arc-phase '+(p.active?'enraged':'')+'">'+(p.active?'◆ '+p.stage+'단계':b.required&&b.final?'Ⅲ단계 예고 · 남은 체력 2 또는 Ⅱ단계 금요일':'체력 절반부터 Ⅱ단계')+' · '+p.rule+'</div>';
}
function formsLine(run) {
  const forms=Object.entries(run.campaign?.forms||{});
  if(!forms.length)return '';
  return '<div class="arc-line"><b>전설 진화 · 각 전설 주 1회</b>'+forms.map(([n,last])=>'<div>'+legendSigil(n)+' '+Campaign.legends[n]+' · '+(last===run.week?'사용 완료':Campaign.paths[Math.floor(n/3)][0]+' + '+Campaign.evolutions[n])+'</div>').join('')+'</div>';
}
function rematch(run){
  const bits=meta.seals?.[run.character]||0;
  const next=[0,1,2].find(n=>!(bits&(1<<n)))??((run.arc?.seal??0)+1)%3;
  const q=Campaign.objective(run);
  const goal=q.mode===1 ? Campaign.silverText(run.character) : q.task+' '+q.target+(q.mode===2?' · '+Campaign.paths[q.route][0]+' '+q.days+'일 + 보조 '+q.support+'일':'');
  return '<div class="rematch"><b>'+(bits===7?'세 인장 완성 · 다른 경로로 도전':'다음 인장 · '+Campaign.paths[next][0])+'</b><br>'+
    goal+'<br>'+Campaign.finishWeek(run)+'주차부터 '+Campaign.finishers[next]+' · 첫 필살기 후 왕관 획득'+
    '<button class="jr-btn" data-act="new-route" data-arg="'+next+'">새 시드 · '+Campaign.paths[next][0]+' 우선으로 재도전</button></div>';
}
function sealList(id){
  const bits=meta.seals?.[id]||0;
  return Campaign.paths.map(([name],n)=>(bits&(1<<n)?'◆ ':'◇ ')+name).join(' · ');
}
function archive(){
  const crowns=meta.crowns||{}, forms=meta.trophies?.evolved||{};
  const n=Object.keys(crowns).length, count=Object.keys(forms).length;
  return '<details class="jr-box archive"><summary>♛ 왕관 '+n+'/'+portraits.length+' · 진화 '+count+'/9</summary>'+
    '<p>변칙 · '+Campaign.twists.map(([name],n)=>(meta.modWins&(1<<n)?'✓ ':'◇ ')+name).join(' / ')+' · 전부 승리 시 극광</p>'+
    '<p>캐릭터 3명 왕관 → 왕중왕 모드 (고유 목표 + 주력과 다른 한 경로의 성장 일수 달성)<br>후반에 집중 또는 교대로 처음 발동한 필살기의 경로로 인장이 정해집니다. 왕관을 따면 기록됩니다. 한 캐릭터로 세 인장 수집 → 일식 뒷면<br>진화 3종 발동 → 성운 뒷면 · 9종 → 초신성 뒷면<br>전원 왕관 → 전용 금빛 엔딩 테두리</p>'+
    portraits.map(id=>'<div><b>'+CHARACTERS[id].name+'</b> '+(crowns[id]?['','동관','은관','금관'][crowns[id]]:'미획득')+'<br>'+Campaign.destinies[id][1]+' '+Campaign.destinies[id][2]+(Campaign.silver[id]?'<br>은관 · '+Campaign.silverText(id):'')+' · 금관 '+Campaign.paths[Campaign.signatures[id][0]][0]+' '+Campaign.signatures[id][1]+'일 · 다른 한 경로 '+Campaign.signatures[id][2]+'일<br>'+sealList(id)+'</div>').join('')+
    '<p>전설을 얻은 다음 마감부터 해당 경로가 활성화되면 주 1회 자동 발동합니다. 효과는 이번 런에만 적용되며 추가 피해는 하루 최대 1입니다.</p>'+
    Campaign.legends.map((name,n)=>'<div><b>'+(forms[n]?'✓ ':'◇ ')+name+'</b> · '+Campaign.paths[Math.floor(n/3)][0]+'<br>'+Campaign.evolutions[n]+'</div>').join('')+'</details>';
}
function backOptions(){
  const count=Object.keys(meta.trophies?.evolved||{}).length;
  return [0,1,2,...(portraits.flatMap(honors).filter(Boolean).length>=3?[3]:[]),...(count>=3?[4]:[]),...(count>=9?[5]:[]),...(portraits.some(id=>meta.seals?.[id]===7)?[6]:[]),...(meta.modWins===7?[7]:[])];
}
function cycleBack(){
  const ids=backOptions();
  meta.backStyle=ids[(ids.indexOf(meta.backStyle||0)+1)%ids.length];
}

function guardPanel(run){
  const t=Campaign.tactics(run),b=Campaign.encounter(run);
  if(!b.required || b.hit>=b.hp)return '';
  const next=t.day<3?'수요일 경로 교체':'금요일 두 경로 동시 발동';
  const rule=t.guard?'오늘 방어 · '+t.rule:'다음 방어 · '+next;
  return '<div class="guard-plan '+(t.urgent?'urgent':'')+'"><b>'+t.left+'일 남음 · 하루 평균 '+((b.hp-b.hit)/t.left).toFixed(1)+' 피해 필요</b>'+defenseTrack(t)+
    '<div>'+rule+'</div>실패하면 피해 −1 · 희귀 조합이나 전술로 돌파'+
    (t.last>=0?'<br>전날 경로 · '+Campaign.paths[t.last][0]:'')+'</div>';
}
function duelNotice(run) {
  const b=Campaign.encounter(run);
  if (!b.required) return '';
  return '<div class="duel-note">금요일까지 격파 + 목표액 필수<br>전설 · 경로 2개 이상 + 정확한 피해'+
    (b.pact&&b.hit<b.hp?' · 계약 중 · 추가 납부 '+exact(run.campaign?.week===run.week?run.campaign.premium||0:0): '')+
    (b.canPact||(b.pact&&b.hit<b.hp)?'<br>계약 +12%p · 격파 시 원금 0.6% 지급 · 추가 수수료 환급 · 수요일까지 80%, 목요일 50%, 금요일 0%':'')+
    (b.canPact?'<button type="button" data-act="pact">수수료 계약 수락 · 취소 불가</button>':'')+'</div>';
}
function bossPreview(run) {
  const next={...run,week:run.week+1};
  const b=Campaign.encounter(next);
  const id=Campaign.weekBoss(next).id;
  return b.required?'필수전 · '+b.name+(b.final?' Ⅰ → Ⅱ → Ⅲ':''):Campaign.bosses[id]+' / '+Campaign.paths[id][0]+' 약점';
}
// All forecasts use a copy of the campaign. Never advance the live random stream.
function battleReadout(run, flags, rare) {
  const b=Campaign.encounter(run), {hp,hit,id}=Campaign.weekBoss(run);
  const preview=positive=>Campaign.resolveCampaign({...run,arc:structuredClone(run.arc),campaign:structuredClone(run.campaign)},flags(positive),positive?1:0,positive && rare).damage;
  const a=preview(false), z=preview(true);
  const task=Campaign.mandate(run);
  if(task && !task.done)return '<span class="raid-text danger-day">'+task.name+' '+task.count+'/'+task.goal+' · 보스 '+(hp-hit)+'</span>';
  const t=Campaign.tactics(run);
  const hint=a===z?a:Math.min(a,z)+'–'+Math.max(a,z);
  return '<span class="raid-text'+(t.urgent?' danger-day':'')+'">'+(hit===hp?'✓ 격파':(b.required?(t.guard?(t.day===3?'교체':'복합'):t.day===4?'내일 복합':t.day===2?'내일 교체':(b.final?'최종 '+(['','Ⅰ','Ⅱ','Ⅲ'][b.stage]):'필수')):'')+' '+(hp-hit)+'/'+hp+' · '+hint+'딜')+'</span><i style="width:'+100*(hp-hit)/hp+'%"></i>';
}
function backControl(){
  return '<button class="jr-btn back-pick" data-act="back-style">뒷면 · '+['클래식','오로라','왕실','심연','성운','초신성','일식','극광'][meta.backStyle||0]+'</button>';
}
// Nine legend illustrations in a shared engraved setting.
const crestPaths=[
  'M9 59L22 46L35 52L58 49Q67 52 61 58L43 63L66 60L84 46Q94 47 87 58L61 78H29L19 84ZM53 12A16 16 0 1 0 53 44A16 16 0 1 0 53 12M52 18L61 28L52 38L45 28Z',
  'M49 84L37 63L22 70L26 54L8 51L20 43L8 20L36 39L40 22L55 13L68 23L52 26L51 42L91 18L81 43L91 51L72 55L78 70L61 62ZM45 51L50 67L56 51Z',
  'M11 79L29 61L21 51L27 45L38 52L71 14L88 11L85 28L48 63L57 73L51 80L39 71L20 90ZM12 31H39L28 42H9ZM62 53H91L79 63H55Z',
  'M15 80V25H24V37H34V22H43V38H57V22H66V37H76V25H85V80H60V57L50 49L40 57V80ZM21 53H32V67H21ZM68 53H79V67H68Z',
  'M20 68H80V82H20ZM28 61L13 29L36 41L49 13L64 41L87 29L72 61ZM50 36L41 47L50 57L59 47Z',
  'M50 10L84 25L78 60L50 89L22 60L16 25ZM29 48L36 40L46 50L67 30L74 39L46 67Z',
  'M10 74L33 48L44 59L66 34L56 26L89 16L84 51L75 43L47 78L34 65L18 84ZM12 28H23V17H29V28H40V34H29V45H23V34H12Z',
  'M12 21L37 46L52 32L75 57L86 44L89 81L51 78L63 68L51 54L37 66L9 35ZM56 16H78V23H62Z',
  'M39 23A11 11 0 1 0 61 23A11 11 0 1 0 39 23M42 35L14 84L28 77L50 43L72 77L86 84L58 35ZM16 50H84V56H16ZM46 19H54V27H46Z'
];
const jewelTones=['#ef7044','#34d8c3','#869cff','#ed465e','#a990ff','#4dceff','#ffb128','#5a96ff','#d35dff'];
function legendSigil(id) {
  const ink=jewelTones[id],shape=crestPaths[id];
  const repeat=(n,draw)=>Array.from({length:n},(_,k)=>'<g transform="rotate('+360*k/n+' 50 50)">'+draw+'</g>').join('');
  const rays=repeat(16,'<path d="M50 50L46 9L50 4L54 9Z" fill="'+ink+'" opacity=".3"/><path d="M50 8L48 13L50 16L52 13Z" fill="#fff5bf"/>');
  const gems=repeat(4,'<path fill="#ffd77a" d="M28 7L43 4L50 0L57 4L72 7L55 7L50 13L45 7Z"/><path fill="'+ink+'" d="M50 2L54 5L50 10L46 5Z"/>');
  const icon=(fill,stroke,y)=>'<path fill-rule="evenodd" transform="translate(0 '+y+')" fill="'+fill+'" stroke="'+stroke+'" stroke-linejoin="round" stroke-width="1.8" d="'+shape+'"/>';
  return '<svg class="jr-gem" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#101329" stroke="#db9736" stroke-width="2"/>'+rays+
    '<circle cx="50" cy="50" r="38" stroke="'+ink+'" stroke-width="1" fill="none"/>'+gems+
    '<g transform="translate(10 10) scale(.8)">'+icon('#592448','#080e22',4)+icon(ink,'#fff1a1',1)+icon('#fff8b7','#d37a2a',-2)+'</g></svg>';
}
const trimPaths=[
 'M0 27V0H27L17 3H6L3 17ZM6 6L17 9L9 17ZM8 8L10 14L14 10Z',
 'M0 27V0H27L21 5H13L5 13V21ZM5 5H11L5 11ZM10 13L13 10L17 17Z',
 'M0 25V0H25L12 4L8 8L4 12ZM6 6L14 7L7 14ZM15 3L23 7L15 8Z',
 'M0 24V0H24L19 4H10L4 10V19ZM9 9H15V15H9ZM16 6L23 5L19 10Z'
];
// Engraved foregrounds: fire, peaks, city, jungle, waves, bullion, astral.
const sceneByEdition='5411001104544635214055551404101242144421';
const horizons=[
 'M0 63Q16 75 8 83Q19 82 14 71Q31 86 22 89Q33 95 33 81Q44 94 52 94Q69 95 66 83L78 90Q89 81 83 71L93 81L100 50',
 'M0 60L11 83L20 70L34 88L40 82L55 94L74 76L80 83L93 58L100 76',
 'M0 68H10V79H16V71H23V86H28V81H34V91H47V94H62V89H68V78H77V85H82V69L87 61L92 69V81H100',
 'M0 52Q12 57 10 77L21 66Q21 85 14 85L30 75L25 90L37 86L53 95L72 84L82 86Q73 71 83 64L89 77L100 49',
 'M0 75Q19 60 21 81Q12 75 11 84Q20 97 33 84Q43 95 60 88Q83 94 78 78Q71 74 68 82Q71 62 88 71Q91 82 100 75',
 'M0 65L12 61L20 75L13 82L30 79L40 92L53 93L72 87L83 76L93 76L87 67L97 57L100 62',
 'M0 60L10 76L7 81L19 80L32 90L40 85L51 94L58 88L69 91L81 77L88 82L100 54'
];
function landscape(edition,metal,hue){
  const n=Number(sceneByEdition[edition]),outline=horizons[n]+'V101H0Z';
  const detail=[
    'M1 76Q14 89 9 92L19 85L24 98M80 98Q99 86 89 81L93 93L99 85',
    'M12 82L20 71L27 82L19 78L18 82M83 77L93 60L98 74L92 69L90 76',
    'M5 76h2v2H5zM19 76h2v4h-2zM18 82h2v2h-2zM70 81h3v3h-3zM85 69h2v10h-2zM88 83h2v3h-2z',
    'M6 68L16 91L31 94L18 87ZM96 66L84 90L67 94L82 87Z',
    'M4 84Q13 91 20 89Q15 94 4 84M57 91Q89 91 83 76Q97 92 57 91',
    'M1 69L12 62L15 69L6 73ZM15 85L30 80L32 84L20 88ZM88 68L97 58L99 65L93 70Z',
    'M9 76L19 81L30 89L16 84ZM81 78L92 76L88 81ZM51 95L59 91L69 94Z'
  ][n];
  const stars=Array.from({length:16},(_,k)=>{
    const x=7+(k*37+edition*13)%86,y=5+(k*17+edition*7)%84;
    return x>22&&x<78&&y>20?'':'M'+x+' '+y+'l1 -2 1 2 2 1 -2 1 -1 2 -1 -2 -2 -1Z';
  }).join('');
  return '<g class="story"><path d="'+stars+'" fill="#fffdd7" stroke="none"/><path d="'+outline+'" fill="#0b102a" fill-opacity=".84" stroke="'+metal+'"/><path d="'+outline+'" transform="translate(0 6)" fill="'+hue+'" opacity=".32"/><path d="'+detail+'" fill="'+metal+'" stroke="none"/></g>';
}
const engravedCache=new Map();
function engravedPrint(sheet,cell,edition,gold){
  if(!engravedCache.has(edition))engravedCache.set(edition,renderEngraving(sheet,cell,edition,gold));
  return engravedCache.get(edition);
}
function renderEngraving(sheet,cell,edition,gold){
  const row=Math.floor(cell/6),x=cell%6*20,y=row*20;
  const hue=jewelTones[edition%9],metal=gold?'#ffe290':'#c6fcff';
  const corner=trimPaths[edition%4];
  const edge=[0,90,180,270].map(a=>'<g transform="rotate('+a+' 50 50)"><path d="'+corner+'" fill="'+metal+'"/><path d="M2 2L7 3L3 7ZM9 9L14 10L10 14Z" fill="'+hue+'"/><path d="M8 2L14 2M2 8V14M22 5H33L37 8L40 5" fill="none" stroke="'+metal+'"/><path d="M23 3H41L50 8L59 3H77" fill="none" stroke="'+metal+'"/><path fill="'+hue+'" d="M43 1H57L50 6Z"/></g>').join('');
  return '<span aria-hidden="true" class="print-art foil '+sheet+'-art'+(gold?' gold-foil':'')+'" style="--enamel:'+hue+';background-position:'+x+'% '+y+'%"><svg class="engraving" viewBox="0 0 100 100" stroke="#1c152d" stroke-width=".7">'+landscape(edition,metal,hue)+edge+
    '<path fill="#fffccf" stroke="none" d="M21 12L23 18L29 20L23 21L21 28L20 21L14 20L20 18ZM82 64L83 70L90 72L83 73L82 80L81 73L75 72L81 70Z"/></svg></span>';
}

function cardRank(id) {
  const c=CARDS[id];
  return c?.only?3:Math.min(3,c?.rarity||0);
}
const ranksKo=['일반','고급','희귀','고유'];
function bossArt(index) {
  return '<span aria-hidden="true" class="rival-art" style="background-position:'+index%4*100/3+'% '+Math.floor(index/4)*100+'%"></span>';
}
function bossIndex(run) {
  const b=Campaign.encounter(run);
  return !b.required ? Campaign.weekBoss(run).id : b.final ? 4+Math.min(2,b.stage) : run.week===3 ? 3 : 4;
}
function endingArt(id,win) {
  const index=portraits.indexOf(id);
  const cols=2, rows=3;
  const pos=(index%cols)*100/(cols-1)+'% '+Math.floor(index/cols)*100/(rows-1)+'%';
  return '<div aria-hidden="true" class="final-art '+(win?'won':'lost')+(index>=0?' cinema':'')+(win&&Object.keys(meta.crowns||{}).length>=portraits.length?' laureate':'')+'" style="background-position:'+pos+'"></div>';
}
function exact(n) {
  return (n>0?'+':'')+n.toLocaleString('ko-KR')+'원';
}
function contributionTable(a,scope='오늘') {
  if(!a)return '';
  const line=(name,value)=>'<div><span>'+name+'</span><b class="'+(value<0?'debit':'')+'">'+exact(value)+'</b></div>';
  const ranked=Object.entries(a.cards).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  const rows=ranked.map(([id,n])=>line(titleOf(id),n)).join('');
  const [top,value]=ranked[0]||[];
  const impact=top&&value?'<span class="impact-lead">'+printArt(top)+'<span>'+safeLabel(titleOf(top))+'</span><b class="'+(value<0?'debit':'')+'">'+exact(value)+'</b></span>':'';
  return '<details class="fills"><summary>'+scope+' 카드별 손익'+impact+'</summary>'+rows+line('기타 · 보상과 비용 포함',a.other)+line('합계',a.net)+(a.direct?'<small>장중 카드 효과 '+exact(a.direct)+' 포함</small>':'')+
    '<small>매수 원금 비율로 보유 손익을 나누고 커버드콜, 손절, 수급 순으로 재정산합니다. 최종 족보 배율을 적용합니다. 합계는 장 마감 손익에 장중 카드 자산 변화를 더한 값입니다.</small></details>';
}
function runTable(j) {
  return j.accounted ? contributionTable({cards:j.accounted,other:j.other,net:j.net},'누적') : '';
}
const signatures=[
  ["₩","#ffc350",280,1270,4,0.08,"triangle"],
  ["↗","#85ffc7",235,1560,4,0.07,"sine"],
  ["ϟ","#e5ff49",1800,580,8,0.03,"square"],
  ["▣","#ffd59b",180,70,3,0.132,"square"],
  ["❄","#9edfff",2040,740,6,0.076,"sine"],
  ["◈","#c4adff",580,320,4,0.058,"triangle"],
  ["▲","#ff764e",125,740,5,0.06,"sawtooth"],
  ["↘","#81daff",790,98,5,0.05,"triangle"],
  ["★","#ffb4fc",660,1620,3,0.145,"sine"]
];
function legendBurst(id) {
  const [symbol,color,pitch,end,count,gap,wave]=signatures[id];
  for(let j=0;j<count;j++){
    const start=pitch*(1+j*.07);
    beep(start,.21,wave,['square','sawtooth'].includes(wave)?.018:.05,j*gap,end);
  }
  const rays=Array.from({length:16},(_,k)=>{
    const t=k*Math.PI/8, x=Math.cos(t)*105, y=Math.sin(t)*61, lane=(k%8-3.5)*28;
    const [dx,dy]=[[x,y],[lane,-62+Math.abs(lane)*.6],[lane,Math.sin(k*2)*25],[(k%2?1:-1)*(60+k*3),-k*4],[lane,65],[x*.52,y*.9],[lane,-64],[lane*.8+30,55-k*6],[x,y*Math.cos(t)*2]][id];
    return '<i style="--dx:'+dx+'px;--dy:'+dy+'px;--delay:'+k*17+'ms">'+symbol+'</i>';
  }).join('');
  return '<span class="stardust" style="color:'+color+'">'+rays+'</span>'+legendSigil(id);
}
function displayScene(label,visual,classes,duration) {
  document.querySelector('.raid-fx')?.remove();
  const fx=document.createElement('div');
  fx.className='raid-fx '+classes;
  if(meta.quietFx || matchMedia('(prefers-reduced-motion: reduce)').matches)fx.style.cssText='animation:none;transform:translateX(-50%)';
  fx.style.animationDuration=duration+'ms';
  fx.innerHTML=visual+'<b>'+label+'</b>';
  (document.querySelector('dialog[open]')||document.body).append(fx);
  setTimeout(()=>fx.remove(),duration);
}
document.addEventListener('click',event=>{
  const rival=event.target.closest('[data-rival]');
  if(rival){
    const n=Number(rival.dataset.rival);
    const visual='<div class="rival-scene entrance-'+n+'">'+bossArt(n)+(n===5?bossArt(6):'')+'</div>';
    displayScene(rival.querySelector('b').textContent,visual,'cinematic'+(n===5?' transforming':''),2200);
    return;
  }
  const replay=event.target.closest('[data-star]');
  if(!replay)return;
  const id=Number(replay.dataset.star);
  displayScene('전설 · '+Campaign.legends[id],legendBurst(id),'prize-fx constellation',1700);
});
function flashRun(run,rep,profit) {
  const b=Campaign.encounter(run), r=rep?.campaign;
  const intro=!rep && b.required && run.day===0 && run.introWeek!==run.week;
  if (intro) run.introWeek=run.week;
  if (!intro && !rep) return;
  const record=rep?.recordHigh;
  const label=intro?'필수전 · '+b.name:r?.transition?'Ⅱ단계 · '+b.name:r?.legend!=null?'전설 · '+Campaign.legends[r.legend]:r?.advance?r.advance+'단계 · '+r.name:r?.evolved?.length?'진화 · '+Campaign.legends[r.evolved[0]]:r?.kill?'격파 · '+r.name:rep.rarePlay?.first?'희귀 조합 발견':record?'최고 일수익 +'+ won(profit):profit<0?'손실 '+won(-profit):profit>0?'수익 +'+won(profit):'';
  const quiet=meta.quietFx || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sigil=r?.legend??r?.evolved?.[0];
  const star=sigil!=null?legendBurst(sigil):'';
  const rare=rep?.rarePlay, relay=r?.relayHit||r?.relayBonus;
  const action=relay?'교대':r?.finisher!=null?Campaign.finishers[r.finisher].split(' · ')[0]:'';
  const names=[rare?E.RARE_PLAYS[rare.id][0]:'',action].filter(Boolean);
  if((!label && !names.length) || quiet)return;
  const boss=intro||r?.advance||r?.transition||r?.kill;
  const visual=boss ? '<div class="rival-scene entrance-'+bossIndex(run)+'">'+(r?.transition?bossArt(5)+bossArt(6):bossArt(bossIndex(run)))+'</div>' : '';
  const classes=[profit<0?'loss-fx':'',boss?'cinematic':'',r?.advance&&!r?.transition?'rage':'',r?.transition?'transforming':'',star?'constellation':'',
    star||rep?.rarePlay?.first?'prize-fx':'',Math.abs(profit)>run.startCash*.04?'big-fx':''].join(' ');
  const caption=r?.transition&&star ? label+' · '+Campaign.legends[sigil] : label;
  const accent=relay?3:r?.finisher??(rare?4+Object.keys(E.RARE_PLAYS).indexOf(rare.id):0);
  const glyph=['▲','↺','⚡','⇄','◆','✦','★'][accent];
  const impact=names.length?'<span aria-hidden="true" class="impact impact-'+accent+'">'+glyph+'</span>':'';
  const special=names.join(' × ');
  const text=special?(boss||star?caption+'<br>'+special:special+(rare?' +'+won(rare.bonus):'')):caption;
  displayScene(text,visual+star+impact,classes+(special?' impact-scene':''),r?.transition?2300:boss||star?1750:special?1450:1150);
}
function touchCards(selector,zoom) {
  let press, swipe, block=0, heldPreview=false;
  function clearHold(){
    clearTimeout(press?.timer);press=null;
    document.querySelectorAll('.drop-option').forEach(el=>el.classList.remove('drop-option','drop-hover'));
    document.querySelector('.drop-lit')?.classList.remove('drop-lit');
  }
  document.addEventListener('pointerdown',e=>{
    heldPreview=false;
    if(!e.isPrimary){clearHold();swipe=null;return;}
    if(e.button!==0)return;
    const el=e.target.closest(selector);
    if(e.target.closest('.fan-zoom')) swipe={x:e.clientX,y:e.clientY};
    if(!el)return;
    clearHold();
    press={x:e.clientX,y:e.clientY,el};
    press.timer=setTimeout(()=>{
      if(!el.isConnected || document.querySelector('dialog[open]'))return;
      // A touch release can target a new dialog button underneath the finger.
      heldPreview=e.pointerType==='touch';
      block=performance.now()+850;
      zoom(Number(el.dataset.idx??el.dataset.arg));
      clearHold();
    },430);
  },true);
  document.addEventListener('contextmenu',e=>{if(e.target.closest(selector))e.preventDefault()});
  document.addEventListener('pointermove',e=>{
    const art=e.target.closest('.print-art');
    if(art&&e.pointerType==='mouse'){
      const box=art.getBoundingClientRect();
      art.style.setProperty('--tilt',((e.clientX-box.left)/box.width-.5)*13+'deg');
      art.style.setProperty('--foil-x',100*(e.clientX-box.left)/box.width+'%');
    }
    if(!press||Math.hypot(e.clientX-press.x,e.clientY-press.y)<12)return;
    clearTimeout(press.timer);
    if(!press.dragging && st && !ui.busy && !ui.modal && ui.tour==null){
      const index=Number(press.el.dataset.arg);
      const targets=E.validTargets(st,st.hand[index]);
      if(targets.type==='none')return;
      press.dragging=true;
      press.index=index;
      press.el.classList.add('drop-lit');
      document.querySelectorAll('[data-act="'+targets.type+'"]').forEach(t=>{
        const key=targets.type==='pos'?Number(t.dataset.arg):t.dataset.arg;
        if(targets.ids.includes(key))t.classList.add('drop-option');
      });
    }
    document.querySelector('.drop-hover')?.classList.remove('drop-hover');
    document.elementFromPoint(e.clientX,e.clientY)?.closest('.drop-option')?.classList.add('drop-hover');
  },{passive:true});
  document.addEventListener('pointercancel',()=>{clearHold();swipe=null},true);
  window.addEventListener('blur',()=>{clearHold();swipe=null});
  document.addEventListener('pointerup',e=>{
    if(press?.dragging){
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.drop-option');
      const index=press.index;
      const current=press.el.isConnected;
      clearHold();
      block=performance.now()+150;
      if(current&&target&&st&&!ui.busy&&!ui.modal){
        ui.sel=index;
        tryPlay(target.dataset.act==='pos'?Number(target.dataset.arg):target.dataset.arg);
      }
      return;
    }
    clearHold();
    if(swipe!=null && Math.abs(e.clientX-swipe.x)>Math.max(36,1.4*Math.abs(e.clientY-swipe.y)))document.querySelector('[data-fan="'+(e.clientX<swipe.x?1:-1)+'"]')?.click();
    swipe=null;
  },true);
  document.addEventListener('click',e=>{
    if(heldPreview && e.detail>0){heldPreview=false;e.preventDefault();e.stopImmediatePropagation();return;}
    if(performance.now()<block && e.target.closest(selector)){e.stopImmediatePropagation();e.preventDefault()}
    const arrow=e.target.closest('[data-fan]');
    if(arrow)zoom(+arrow.dataset.index + Number(arrow.dataset.fan));
  },true);
}
function fanNav(i,n) {
  return '<nav class="fan-nav"><button data-fan="-1" data-index="'+i+'">← 이전</button><b>'+(i+1)+' / '+n+'</b><button data-fan="1" data-index="'+i+'">다음 →</button></nav>';
}
function openFan(index){
  if (!st || !st.hand.length || ui.busy || st.phase!=='play')return;
  const n=st.hand.length, k=(index+n)%n;
  ui.modal={type:'zoom',id:st.hand[k],index:k};render();
}
touchCards('[data-act="card"]',openFan);

function bossChip(run) {
  const b=Campaign.encounter(run);
  const {id,hp,hit}=Campaign.weekBoss(run);
  return `<button type="button" class="boss-chip ${b.required?"must":""}" data-act="campaign" title="${Campaign.pattern(run)}" aria-label="주간 보스 · ${b.required?b.name:Campaign.bosses[id]} · 남은 체력 ${hp-hit}">${b.required?'':bossIcon(id)}${battleReadout(run, ()=>[run.streak.n>=3,E.patientShield(run)||!!run.today.defenseDraw||(run.streak.stance==='bear'&&run.streak.n>=2),run.positions.some(p=>p.kind==='ipo'||p.kind==='opt')||E.combos(run).list.length>0||(run.today.flows?.length||0)>=2], E.rareCandidates(run).some(id=>id&&run.rareBook?.[id]!==run.week))}</button>`;
}
function questLine(date,run) {
  const [goal,n]=Campaign.dailyQuest(date);
  const days=meta.trophies?.days || {};
  const done=days[date];
  return `<div class="quest-line">◆ ${run?'일일 도전':'오늘의 도전'} · ${goal} ${run?(run.campaign?.daily||0)+'/':''}${n}${goal==='보스 피해'?'':'일'} · ${done?'✓ 수집 완료':'인장 '+Object.keys(days).length+'개'}</div>`;
}
function campaignPanel(run) {
  const b=Campaign.encounter(run);
  const {id,hp,hit}=Campaign.weekBoss(run);
  const xp=run.campaign?.xp || [0,0,0];
  return `<section class="boss-panel">
    ${bossArt(bossIndex(run))}<header><div><strong>${run.week}주 · ${b.required?b.name+(b.final?" "+b.stage+"단계":""):Campaign.bosses[id]}</strong>
    <div class="boss-meter">${Array.from({length:hp},(_,i)=>`<i class="${i<hp-hit?'alive':''}"></i>`).join('')}</div>
    <b>${hit===hp?'격파 완료':'체력 '+(hp-hit)+'/'+hp} · ${b.required?"필수전":"약점 "+Campaign.paths[id][0]}</b></div></header>
    ${phaseLine(run)}${guardPanel(run)}${b.required?duelNotice(run):""}<div class="rival-rule">${hit===hp?"✓ 이번 주 격파 완료":Campaign.pattern(run)}</div>
    ${arcLine(run)}${formsLine(run)}<small class="raid-hint">딜은 현재 카드로 수익 및 무수익 마감 가정치 · 실제 정산에 따라 변동</small>
    ${b.required?'':'<p>금요일까지 수익 +1 · 약점 +2 · 희귀 +1 격파 보상 시작 자금의 0.3%. 목표는 별도입니다.</p>'}
    ${run.daily?questLine(run.daily,run):''}
    <strong>성장 경로 · 우선순위 선택</strong><small>직접 선택한 Lv.2 이상 경로는 발동 조건을 채우면 주 1회씩 전술을 씁니다. 수·금 방어를 무시합니다.</small>
    ${b.required?'':'<p>하루 한 경로 · 1/3/6일 승급. 다시 누르면 자동 선택(성장 일수가 적은 순).</p>'}
    ${run.arc?.season===2?'<div class="seal-guide"><b>✦ '+Campaign.finishWeek(run)+'주차부터 · 집중 Lv.3'+(run.arc.relay?' 또는 교대 Lv.2':'')+' · 주 1회</b><br>'+(run.campaign?.finishWeek===run.week?'이번 주 사용 완료': '첫 필살기로 인장 결정 · 왕관 획득 시 기록')+'<br>'+sealList(run.character)+'</div>':''}
    ${run.arc?.relay?`<button type="button" class="relay-choice" data-act="focus-path" data-arg="3" aria-pressed="${run.focusPath===3}" ${run.week<Campaign.finishWeek(run)?'disabled':''}><b>${run.focusPath===3?'◆ ':''}교대 · ${Campaign.finishWeek(run)}주차부터</b><small>전술 대신 전날과 다른 경로 우선 · Lv.2 이상으로 교체 시 주 1회 적자 20% 복구 또는 흑자 복합 피해 +1${Campaign.veteran(run)?'<br>흑자 교체 수익 +'+((run.difficulty==='hard'?2:4))+'% · 필수전 방어를 통과한 흑자 교체도 피해 +1':''}</small></button>`:''}
    ${Campaign.paths.map(([name,rule],i)=>`<button type="button" data-act="focus-path" data-arg="${i}" aria-pressed="${run.focusPath===i}"><b>${run.focusPath===i?'◆ ':''}${name} · Lv.${Campaign.rank(xp[i])}</b><span>${xp[i]}일</span><small>${rule} · ${['Lv.2/3 수익 +0.5/1%','Lv.2/3 손실 1/2% 환급','Lv.2부터 선택 보스 피해 +1'][i]}<br>${Campaign.tactics(run).spent&(1<<i)?'✓ 이번 주 사용':'◆ '+Campaign.techniques[i]}${run.arc?.season===2?'<br>✦ '+Campaign.finishers[i]:''}</small></button>`).join('')}
    ${b.required?'<details class="duel-more"><summary>완성 보상 · 전설 · 다음 주</summary>':''}
    <p>◆ 경로별 Lv.3 첫 완성 시작 자금 +0.2%<br>★ Lv.3 경로와 희귀 조합으로 격파 시 전설 · 기본 수익 +30% (최대 시작 자금의 0.8%). </p>
    <b>다음 주 · ${b.final&&b.required?"승리 후 무한 모드":bossPreview(run)}</b>
    ${b.required?'</details>':''}
  </section>`;
}
// Persist only bounded daily observations. Saved games before this build start with no observations.
const cardInfo=id=>CARDS[id];
const titleOf=id=>cardInfo(id)?.name || '—';
const deckIds=run=>run.deck;
const bump=(bag,id)=>bag[id]=(bag[id]||0)+1;
function journal(run) {
  return run.journal ??= {days:[],played:{},combos:{},kills:[],stars:[],today:[]};
}
function noteUse(run,id) {
  if(!cardInfo(id))return;
  const book=journal(run);
  bump(book.played,id);
  bump(meta.usedCards??={},id);
  book.today.push(id);
}
function noteClose(run,rep,total,profit,day) {
  const book=journal(run), hit=rep.campaign;
  const combos=rep.combos.map(c=>c.name);
  for(const key of combos)bump(book.combos,key);
  const row={w:run.week,d:day,total,profit,count:combos.length};
  const ledger=rep.attribution;
  if(ledger){
    const scores=book.accounted??={}, lifetime=meta.cardProfit??={};
    book.other=(book.other??0)+ledger.other;
    book.net=(book.net??0)+ledger.net;
    for(const [id,n] of Object.entries(ledger.cards)){
      scores[id]=(scores[id]??0)+n;
      lifetime[id]=(lifetime[id]??0)+n;
    }
  }
  book.days.push(row);
  if(book.days.length>120)book.days.shift();
  rep.recordHigh=!!book.best && profit>0 && profit>book.best.profit;
  if(!book.best || profit>book.best.profit)book.best=row;
  book.max=Math.max(book.max||0,row.count);
  book.today=[];
  if(hit.kill) {
    book.kills.push(hit.name);
    if(book.kills.length>60)book.kills.shift();
    bump(meta.rivals??={},hit.name);
  }
  if(hit.legend!=null&&!book.stars.includes(hit.legend))book.stars.push(hit.legend);
}
function leader(bag) { return Object.entries(bag||{}).sort((a,b)=>b[1]-a[1])[0]; }
const safeLabel=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

const familyName=id=>TYPE_LABEL[id]||'기타';
function swapReadout(ids,out,add){
  const next=ids.slice();
  next[next.indexOf(out)]=add;
  const types=[...new Set([cardInfo(out).type,cardInfo(add).type])];
  const counts=types.map(type=>{
    const count=list=>list.filter(id=>cardInfo(id).type===type).length;
    return '<span>'+familyArt(type)+' '+familyName(type)+' '+count(ids)+' → '+count(next)+'장</span>';
  });
  const measure=list=>'방어 '+list.filter(E.isDefense).length+' · 기본 주문권 합계 '+list.reduce((n,id)=>n+cardInfo(id).cost,0);
  return counts.join('')+'<small>'+measure(ids)+' → '+measure(next)+'</small>';
}
function swapLab(run,ids){
  if(!ids.length)return '';
  const pool=Object.keys(CARDS).filter(id=>!cardInfo(id).only||cardInfo(id).only===run.character);
  const options=list=>list.map(id=>'<option value="'+id+'">'+safeLabel(titleOf(id))+'</option>').join('');
  pool.sort((a,b)=>Number(cardInfo(a).type===cardInfo(ids[0]).type)-Number(cardInfo(b).type===cardInfo(ids[0]).type));
  if(!pool.length)return '';
  return '<details class="swap-lab"><summary>교체 비교 · 미리보기</summary><select aria-label="뺄 카드">'+options([...new Set(ids)])+'</select> → <select aria-label="넣을 카드">'+options(pool)+'</select><output>'+swapReadout(ids,ids[0],pool[0])+'</output></details>';
}
document.addEventListener('change',e=>{
  const lab=e.target.closest('.swap-lab');
  if(!lab||!st)return;
  const [out,add]=lab.querySelectorAll('select');
  lab.querySelector('output').innerHTML=swapReadout(deckIds(st),out.value,add.value);
});
function saveComparison(run){
  const j=journal(run), key=[run.character,run.difficulty,run.arc?.mode||0].join('/');
  meta.lastFinish??={};
  j.previous=meta.lastFinish[key]||null;
  meta.lastFinish[key]={peak:j.best?.profit||0,max:j.max||0};
}
function weeklyChart(rows,j,char){
  const scale=Math.max(1,...Array.from(rows.values(),Math.abs)),p=j.previous;
  const delta=(j.best?.profit||0)-(p?.peak||0);
  const bits=meta.seals?.[char]||0;
  return '<strong>주간 장 손익</strong>'+Array.from(rows,([w,n])=>'<div class="week-gain"><b>'+w+'주</b><i><em style="width:'+100*Math.abs(n)/scale+'%;background:'+(n<0?'#ff858f':'#54eac4')+'"></em></i>'+(n>0?'+':'')+won(n)+'</div>').join('')+
    '<p>'+(p?'직전 동일 조건 대비 · 최고 일손익 '+(delta>0?'+':'')+won(delta)+' · 하루 최대 조합 '+p.max+' → '+(j.max||0):'같은 캐릭터·난이도·도전의 다음 완주부터 비교')+'<br>일식 해금 · '+[1,2,4].filter(n=>bits&n).length+'/3</p>';
}
function defenseTrack(t){
  return '<div class="shield-days">'+['월','화','수 ◆ 교체','목','금 ◆ 복합'].map((d,k)=>'<span class="'+(k+1===t.day?'now':k+1<t.day?'past':'')+'">'+d+'</span>').join('')+'</div>';
}
function deckPulse(run) {
  const ids=deckIds(run), by={}, log=run.journal||{};
  for(const id of ids)bump(by,cardInfo(id)?.type);
  const top=leader(log.played),combo=leader(log.combos),best=leader(log.accounted);
  const xp=run.campaign?.xp||[0,0,0], boss=Campaign.weekBoss(run);
  const flows=ids.filter(id=>cardInfo(id)?.type==='flow');
  const defense=ids.filter(id=>E.isDefense(id)).length;
  const hint='수급 '+flows.length+'장 → 같은 방향으로 3회 사용 시 ×'+(E.has(run,'combo')?'2 (작전 설계)':'1.5')+' · 방어 '+defense+'장 → '+(defense?'첫 드로우 +1':'방어 카드로 추가 드로우 확보');
  const bars=Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([id,count])=>{
    const n=Math.round(count*100/ids.length);
    return '<div class="mix-bar"><b>'+familyArt(id,'sm')+' '+(TYPE_LABEL[id]||'기타')+'</b><i><span style="width:'+n+'%"></span></i>'+count+'장 · '+n+'%</div>';
  }).join('');
  const goals=Campaign.paths.map(([name,hint],i)=>{
    const key=i*3+boss.id;
    return '<p><b>'+name+' Lv.'+Campaign.rank(xp[i])+'</b> · '+(xp[i]>=6?'완성':'완성까지 '+(6-xp[i])+'일')+'<br>'+hint+' → '+Campaign.legends[key]+(log.stars?.includes(key)?' ✓':'')+'</p>';
  }).join('');
  return '<section class="jr-box"><strong>덱 구성 · '+ids.length+'장</strong>'+bars+swapLab(run,ids)+
    '<p>'+hint+'</p>'+
    '<p>최다 사용 · '+(top?titleOf(top[0])+' '+top[1]+'회':'기록 전')+'<br>최다 조합 · '+(combo?safeLabel(combo[0])+' '+combo[1]+'회':'기록 전')+'</p>'+
    runTable(log)+(best&&best[1]>0?'<p>기여 1위 · '+titleOf(best[0])+' '+exact(best[1])+'</p>':'')+
    '<strong>이번 주 전설 경로</strong>'+goals+'<small>Lv.3과 희귀 조합으로 격파하세요. 필수전은 경로 2개 이상과 정확한 피해가 필요합니다.</small><p>보유 효과 · '+(run.relics.map(id=>RELICS[id]?.name).filter(Boolean).join(' · ')||'없음')+'</p></section>';
}
function calendarBook() {
  const marks=meta.trophies?.days||{};
  const anchor=new Date(today().replace(/(....)(..)(..)/,'$1-$2-$3')+'T00:00:00Z');
  const cells=Array.from({length:28},(_,i)=>{
    const day=new Date(anchor.getTime()-(27-i)*86400000).toISOString().slice(0,10);
    return '<span title="'+day+'" class="'+(marks[day.replaceAll('-','')]?'marked':'')+'">'+day.slice(5).replace('-','/')+'</span>';
  }).join('');
  const gallery=[...Campaign.bosses,'수급 봉쇄자','차익 징수관','거래소의 지배자'].map((name,i)=>{
    return '<button type="button" data-rival="'+i+'">'+bossArt(i)+'<b>'+name+'</b><small>'+Number(meta.rivals?.[name]||0)+'회 격파</small></button>';
  }).join('');
  return '<details class="jr-box"><summary>보스 갤러리 · 최근 28일 도전</summary><div class="jr-grid">'+gallery+'</div><strong>일일 인장 · '+Object.keys(marks).length+'개</strong><div class="jr-dates">'+cells+'</div><small>새 기록부터 보스별 격파를 구분합니다. 이전 기록은 전설 도감의 주차별 합계에만 포함됩니다.</small></details>';
}
const goalTips={
  "ant": "황소 카드 세 장을 연달아 내 기세를 유지하세요.",
  "bear": "곰 기세 2 이상을 만든 뒤 하락 포지션 수익을 지키세요.",
  "value": "주식이나 ETF 한 자리는 최소 3일 유지하세요.",
  "venture": "청약 카드를 확보하고 상장일까지 자리를 남겨 두세요.",
  "income": "금요일 마감 전 고배당 ETF 보유를 확인하세요.",
  "deriv": "선물이나 옵션을 보유한 날 수급 카드로 수익을 확보하세요."
};
function lossPlan(run){
  const q=Campaign.objective(run), boss=Campaign.encounter(run), task=Campaign.mandate(run);
  const gap=E.weekTarget(run)-E.totalAssets(run);
  const tips=[];
  if(boss.required && boss.hit<boss.hp){
    tips.push(boss.name+' 체력 '+(boss.hp-boss.hit)+' 남음 · '+(boss.final && boss.stage===1?'금요일 전에 4피해를 채워 Ⅱ단계를 여세요.':boss.stage===3?'전날과 다른 경로로 흑자를 내 추가 피해를 노리세요.':'수요일은 경로 교체, 금요일은 두 경로 동시 발동으로 방어를 깨세요.'));
  }
  if(task && run.arc.failed)tips.push(task.name+' '+task.count+'/'+task.goal+' · '+['월요일과 화요일의 성장 경로를 다르게 선택하세요.','첫 이틀에 기세 3과 수급 2회를 함께 노리세요.','월요일부터 작은 흑자를 확보한 뒤 위험을 늘리세요.'][task.id-1]);
  if(run.arc?.missed){
    if(q.count<q.target)tips.push(q.title+' · '+(q.target-q.count)+' 부족. '+goalTips[run.character]);
    if(q.sideMissing)tips.push('은관 · '+q.sideText+' · 주간 보스에서 해당 경로를 우선하세요.');
    if(q.mode===2 && q.hint!=='경로 완성')tips.push(q.modern?'왕중왕 · '+q.hint:'Lv.2 세 경로 또는 두 경로와 전설 진화를 준비하세요.');
  }
  if(gap>0)tips.push('목표까지 '+won(gap)+' 부족 · 금요일 목표에서 부족한 금액을 확인하고 다음 주 상점 지출 상한을 낮추세요.');
  const ids=deckIds(run).filter(id=>cardInfo(id)), net=run.journal?.accounted||{};
  const order=[...new Set(ids)].sort((a,b)=>(net[a]||0)-(net[b]||0));
  const low=order[0],high=order.at(-1);
  const copies=id=>ids.filter(x=>x===id).length;
  const cards=[];
  if(net[low]<0)cards.push(titleOf(low)+' '+copies(low)+'장 · 누적 '+exact(net[low])+' · '+(copies(low)>1?'중복 한 장을 정리 후보로 두세요.':'다음 판에서는 사용 시점을 바꿔 보세요.'));
  if(net[high]>0)cards.push(titleOf(high)+' '+copies(high)+'장 · 누적 '+exact(net[high])+' · 다음 판에서도 우선 확보하고 보유 포지션과 방향을 맞추세요.');
  const flows=ids.filter(id=>cardInfo(id).type==='flow').length;
  cards.push('수급 '+flows+'/'+ids.length+'장 · '+(flows<2?'매수세 몰이 등 수급 카드를 추가하세요.':'같은 종목에 수급 2장을 써 설계 경로를 키우세요.'));
  return '<section class="loss-plan"><b>다음 판 공략</b>'+tips.map(t=>'<p>'+t+'</p>').join('')+'<b>최종 덱 점검</b>'+cards.map(t=>'<p>'+t+'</p>').join('')+'</section>';
}
function finishSummary(run,wonRun) {
  const j=run.journal||{}, list=j.days||[], top=leader(j.played), combo=leader(j.combos);
  const values=list.map(d=>d.total),hi=Math.max(...values,1),lo=Math.min(...values,hi);
  const coords=values.map((x,i)=>[4+i*292/Math.max(1,values.length-1),61-(x-lo)*51/Math.max(1,hi-lo)]);
  const graph=coords.length?'<svg class="jr-curve" viewBox="0 0 300 70" role="img" aria-label="일별 마감 자산"><path d="M0 12H300M0 36H300M0 60H300" stroke="#314151"/><polyline fill="none" stroke="#57f1bc" stroke-width="2.5" points="'+coords.map(x=>x.join(',')).join(' ')+'"/><circle cx="'+coords.at(-1)[0]+'" cy="'+coords.at(-1)[1]+'" r="3.5" fill="#ffd674"/></svg>':'';
  const rows=new Map();
  for(const d of list) rows.set(d.w,(rows.get(d.w)||0)+d.profit);
  const mvp=leader(j.accounted);
  const char=run.character;
  const reason=run.arc?.failed?'변칙 미달':run.arc?.missed?missedGoal(run):wonRun?'최종 관문 통과':Campaign.encounter(run).required&&Campaign.weekBoss(run).hit<Campaign.weekBoss(run).hp?'보스 생존 · 경로 전환과 복합 발동을 노리세요':'목표 미달 · 후반 지출과 손실을 확인하세요';
  return '<section class="jr-box recap"><header>'+face(char)+'<strong>'+CHARACTERS[char].name+' · '+reason+'</strong></header>'+nextHunt(char)+graph+
    '<small>일별 마감 자산 · 최근 '+list.length+'일 '+(values.length?won(lo)+' ~ '+won(hi):'')+'</small>'+
    arcLine(run,wonRun)+(wonRun?'':lossPlan(run))+rematch(run)+runTable(j)+(mvp&&mvp[1]>0?'<div class="jr-mvp">'+printArt(mvp[0])+'<span>MVP · '+titleOf(mvp[0])+'<br><small>'+exact(mvp[1])+'</small></span></div>':'')+
    weeklyChart(rows,j,char)+
    '<p>최고의 날 · '+(j.best?j.best.w+'주 '+j.best.d+'일 '+won(j.best.profit):'—')+
    '<br>최다 사용 · '+(top?titleOf(top[0])+' '+top[1]+'회':'—')+'<br>최다 조합 · '+(combo?safeLabel(combo[0])+' '+combo[1]+'회':'—')+' · 하루 최대 '+(j.max||0)+'회</p>'+
    '<p>격파 · '+(j.kills?.map(safeLabel).join(', ')||'없음')+'<br>전설 · '+(j.stars?.map(id=>Campaign.legends[id]).join(', ')||'없음')+'</p>'+
    '<div class="jr-actions"><button class="jr-btn" data-act="same-seed">같은 시드 재도전</button><button class="jr-btn" data-export>결과 PNG 저장</button></div>'+
    '<details><summary>최종 덱 보기 · '+run.deck.length+'장</summary><div class="jr-grid">'+deckIds(run).map(id=>'<div>'+printArt(id)+'<small>'+titleOf(id)+'</small></div>').join('')+'</div></details></section>';
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-export]');
  if(!btn)return;
  const panel=btn.closest('.recap');
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const lines=[...panel.querySelectorAll('header, :scope > small, :scope > p')].flatMap(el=>el.innerText.split('\n')).flatMap(line=>line.match(/.{1,31}/gu)||[]);
  canvas.width=840;canvas.height=230+lines.length*40;
  ctx.fillStyle='#101a29';ctx.fillRect(0,0,840,canvas.height);
  ctx.strokeStyle='#f2b959';ctx.lineWidth=4;ctx.strokeRect(18,18,804,canvas.height-36);
  ctx.fillStyle='#ffdd96';ctx.font='bold 38px sans-serif';ctx.fillText('주식 대난투',48,82);
  ctx.font='24px sans-serif';ctx.fillStyle='#ebf4fc';
  lines.forEach((line,i)=>ctx.fillText(line,48,134+i*40,740));
  const pts=panel.querySelector('polyline')?.points;
  if(pts){ctx.beginPath();for(const pt of pts)ctx.lineTo(45+pt.x*2.5,canvas.height-106+pt.y);ctx.strokeStyle='#6cf7c0';ctx.stroke()}
  const a=document.createElement('a');a.download='주식 대난투-결과.png';a.href=canvas.toDataURL();a.click();
});

function trophyPanel() {
  const a=meta.trophies || {};
  const days=Object.keys(a.days||{}).length;
  const count=Object.keys(a.legends||{}).length;
  return `<section class="boss-panel collection">
    <strong>전설 도감 · ${count}/9</strong>
    <p>행은 성장 경로, 열은 보스입니다. Lv.3 경로로 희귀 조합과 격파를 함께 달성하세요. 필수전은 경로 2개 이상과 남은 체력에 딱 맞는 피해가 필요하며 기존 주차의 보스 칸에 기록됩니다. 희귀 보상 계산 시 시작 자금 20% 초과 수익은 절반만 반영합니다.</p>
    <div class="legend-grid"><b>격파</b>${Campaign.bosses.map((name,i)=>`<span>${bossIcon(i)}${name} ${Number(a.bosses?.[i]||0)}회</span>`).join('')}
    ${Campaign.paths.map(([name],i)=>`<b>${a.mastery?.[i]?'★ ':''}${name}</b>`+Campaign.legends.slice(i*3,i*3+3).map((label,j)=>`<button type="button" ${a.legends?.[i*3+j]?'class="won" data-star="'+(i*3+j)+'"':'disabled'}>${legendSigil(i*3+j)}${label}</button>`).join('')).join('')}</div>
    <p>획득한 전설을 눌러 연출과 효과음을 다시 재생하세요. 경로를 3단계까지 키우면 ★를 얻습니다. 일일 도전을 완수하면 날짜별로 인장 1개를 얻습니다.</p>
    <strong>일일 인장 · ${days}개</strong><div class="seal-row">${[1,3,7,14,30].map((n,i)=>`<span class="${days>=n?'won':''}">${['동','은','금','백금','왕관'][i]}<br>${days>=n?'✓':n+'일'}</span>`).join('')}</div>
  </section>`;
}
function campaignResult(r) {
  if (!r) return '';
  const bits=[];
  if(r.rotation)bits.push('교대 수익 +'+won(r.rotation));
  if(r.relayHit||r.relayBonus)bits.push('✦ 교대 · '+(r.relayHit?'피해 +1':'손실 20% 복구'));
  if(r.finisher!=null)bits.push('✦ '+Campaign.finishers[r.finisher]);
  if(r.achieved)bits.push('♛ 고유 목표 달성');
  if(r.advance && !r.transition)bits.push('◆ '+r.advance+'단계 진입');
  if(r.evolved?.length)bits.push('진화 · '+r.evolved.map(n=>Campaign.legends[n]).join(' / '));
  if (r.block) bits.push('방어 발동 · 피해 −1');
  if (r.skill) bits.push('◆ '+Campaign.paths[r.route][0]+' 전술 · '+Campaign.techniques[r.route]);
  if (r.mark) bits.push('★ '+markNames[r.mark]+' 훈장');
  if (r.refund) bits.push('계약 환급 '+exact(r.refund)+' 포함');
  if (r.transition) bits.push('◆ Ⅱ단계 진입 · 수익 수수료 8%');
  if (r.required && !r.kill && r.hit<r.hp) bits.push(r.name+' 남은 체력 '+(r.hp-r.hit));
  if (r.reward) bits.push('계약 성공');

  if (r.legend!==null) bits.push('★ 전설 '+Campaign.legends[r.legend]+' · 다음 마감부터 '+Campaign.evolutions[r.legend]);
  if (r.kill) bits.push((r.name||Campaign.bosses[r.id])+' 격파');
  if (r.complete) bits.push(Campaign.paths[r.route][0]+' 완성');
  else if (r.up) bits.push(Campaign.paths[r.route][0]+' Lv.'+r.level);
  if (r.bonus) bits.push('+'+won(r.bonus));
  if (r.stamp) bits.push('일일 인장 획득');
  if (r.hit<r.hp && !r.damage) bits.push('피해 0 · 보스 패턴 확인');
  if (!bits.length && r.damage) bits.push(Campaign.bosses[r.id]+' 체력 −'+r.damage);
  return bits.length ? `<div class="boss-result ${r.legend!==null?'gold':''}">${bits.join(' · ')}</div>` : '';
}

function rareShelf(run) {
  const entries = Object.entries(E.RARE_PLAYS);
  const found = meta.rareFinds || {};
  const ready = run?.phase === 'play' ? E.rareCandidates(run) : [];
  const count = entries.filter(([id])=>found[id]).length;
  const next = entries.find(([id])=>!found[id]);
  return `<section class="rare-shelf">
    <header>희귀 조합 <b>${count}/3 발견</b></header>
    <small>발견 종류에 따라 보너스 증가 · 시작 자금 20% 초과 수익은 절반만 반영합니다.</small>
    <div class="rare-steps">${E.RARE_RATES.map((n,i)=>`<b class="${i<Object.keys(run?.rareBook||{}).length?'lit':''}">${i+1}종 +${n}%</b>`).join('')}</div>
    ${entries.map(([id,[name,hint]],i)=>{
      const paid = run && run.rareBook?.[id]===run.week;
      const mark = paid ? '금주 완료' : ready.includes(id) ? '조건 충족' : found[id] ? Number(found[id])+'회' : '미발견';
      return `<div class="rare-rule ${found[id]?'found':''}">${medalIcon(i+1)}<span><strong>${name}</strong><em>${mark}</em><small>${hint}</small></span></div>`;
    }).join('')}
    <small>장 마감 수익이 양수일 때 위에서부터 1개만 지급합니다. 조합마다 주 1회, 추가금은 반올림합니다.</small>
    <footer>한 판 최고 ${Number(meta.rareBest || 0)}/3 · ${next?'다음 도전 '+next[1][0]:meta.rareBest===3?'전 조합 완성!':'한 판에 3종 도전'}</footer>
  </section>`;
}

function rareResult(hit) {
  if (!hit) return '';
  return `<div class="rare-result">${hit.first?'★ 첫 발견':'★'} ${E.RARE_PLAYS[hit.id][0]} · ${hit.reduced?"감액 적용":"+"+hit.rate+"%"} (${won(hit.bonus)})</div>`;
}

function medalShelf() {
  return '<section class="medal-shelf" aria-label="업적">' + medals().map(([name,goal,n,max],i)=>
    `<div class="${n>=max?'lit':''}">${medalIcon(i)}<span><b>${name}</b> ${n>=max?'✓':n+'/'+max}<small>${goal}</small></span></div>`
  ).join('') + '</section>';
}

function checkAwards() {
  const current = medals().map(([, ,n,max])=>n>=max);
  const fresh = current.flatMap((yes,i)=>yes && !earned[i] ? [i] : []);
  earned = current;
  if (fresh.length) unlockNotice(medalIcon(fresh.at(-1)),fresh.map(i=>medals()[i][0]).join(' · '));
}

function unlockNotice(icon, label) {
  queueMicrotask(()=>{
    const note = document.createElement('aside');
    note.className = 'unlock-note';
    note.setAttribute('role','status');
    note.innerHTML = icon + '<span><small>★ 해금 ★</small><strong></strong></span>';
    note.querySelector('strong').textContent = label;
    document.querySelector('.unlock-note')?.remove();
    floatPanel(note);
    const guide = document.querySelector('.coach,.tour,.tut-card');
    const edge = guide?.getBoundingClientRect().bottom ?? 0;
    if(document.querySelector('.final-art.cinema')) {
      note.style.top='auto';
      note.style.bottom='max(76px,env(safe-area-inset-bottom))';
    } else if (edge && edge + note.offsetHeight + 100 < innerHeight) note.style.top = (edge+10)+'px';
    else if (!document.querySelector('dialog[open]')) note.style.top = 'clamp(72px,18dvh,154px)';
    setTimeout(()=>note.remove(),2600);
  });
}

function floatPanel(panel) {
  if (panel.showPopover) panel.popover = 'manual';
  (document.querySelector('dialog[open]') || document.body).append(panel);
  panel.showPopover?.();
}

let lastScene;
function enterScene(key) {
  if (key === lastScene) return;
  lastScene = key;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const wipe = document.createElement('div');
  wipe.className = 'scene-deal';
  wipe.setAttribute('aria-hidden','true');
  document.body.append(wipe);
  setTimeout(()=>wipe.remove(),320);
}

function installHints(hints) {
  const panel = document.createElement('div');
  panel.id = 'action-hint';
  panel.setAttribute('role','tooltip');
  let timer, anchor, held, touching = false;
  function hide() {
    clearTimeout(timer);
    panel.remove();
    anchor?.removeAttribute('aria-describedby');
    anchor = null;
  }
  function arm(e, touch=false) {
    hide();
    const btn = e.target.closest('button[data-act]');
    const message = hints[btn?.dataset.act];
    if (!message || btn.disabled) return;
    anchor = btn;
    timer = setTimeout(()=>{
      if (!btn.isConnected) return;
      if (touch) held = btn;
      panel.textContent = message;
      floatPanel(panel);
      btn.setAttribute('aria-describedby',panel.id);
      const r = btn.getBoundingClientRect(), w = panel.offsetWidth, h = panel.offsetHeight;
      panel.style.left = Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2))+'px';
      panel.style.top = (r.top>h+12 ? r.top-h-8 : Math.min(innerHeight-h-8,r.bottom+8))+'px';
      timer = setTimeout(hide,3500);
    },touch ? 480 : 320);
  }
  document.addEventListener('pointerover',e=>{ if(!touching && e.pointerType==='mouse') arm(e); });
  document.addEventListener('pointerout',e=>{ if(!touching && e.pointerType==='mouse') hide(); });
  document.addEventListener('focusin',e=>{ if(!held && e.target.matches(':focus-visible')) arm(e); });
  document.addEventListener('pointermove',e=>{
    if(touching && !held && e.pointerType==='mouse' && (e.movementX || e.movementY)) {
      touching = false;
      arm(e);
    }
  });
  document.addEventListener('pointerdown',e=>{
    touching = e.pointerType === 'touch';
    held = null;
    if(e.pointerType==='touch') arm(e,true); else hide();
  });
  document.addEventListener('pointerup',()=>{if(!held) hide();});
  document.addEventListener('click',e=>{
    if (held && held.contains(e.target) && e.detail) {
      e.preventDefault(); e.stopImmediatePropagation();
    } else hide();
    held = null;
  },true);
  document.addEventListener('keydown',hide);
  document.addEventListener('focusout',e=>{ if(e.target === anchor && !held) hide(); });
  for(const event of ['scroll','resize','pointercancel']) window.addEventListener(event,hide,true);
}

function clearBoard() {
  const rows = roster.map(([id, name]) => {
    const counts = ranks.map(([diff]) => clearCount(id, diff));
    return `<tr><th scope="row">${face(id)} ${name}<small>${counts.filter(Boolean).length}/${ranks.length}단계</small></th>
      ${counts.map((n, i) => `<td class="${n ? 'earned' : ''}"><span>${ranks[i][1]}</span>${n ? '★ ' + n + '회' : '—'}</td>`).join('')}</tr>`;
  }).join('');
  const total = roster.reduce((sum, [id]) => sum + ranks.filter(([diff]) => clearCount(id, diff)).length, 0);
  return `<section class="trophy-room">
    ${archive()}${calendarBook()}${honorsPanel()}${trophyPanel()}
    ${rareShelf(null)}
    ${medalShelf()}
    <div class="collection-count">클리어한 조합 <strong>${total} / ${roster.length * ranks.length}</strong></div>
    <table class="clear-table"><thead><tr><th>난이도</th>${ranks.map(([,name],i)=>`<th scope="col">${stake(i,false)}${name}</th>`).join('')}</tr></thead>
    <tbody>${rows}</tbody></table></section>`;
}

function albumTools(types, count, deck = false) {
  return `<div class="album-tools">
    <input type="search" aria-label="카드 검색" placeholder="이름·효과 검색">
    <select aria-label="카드 종류"><option value="">모든 종류</option>${types.map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select>
    ${deck ? '' : '<label><input type="checkbox"> 발견만</label>'}
    <select class="jr-sort" aria-label="종류별 정렬"><option value="base">기본 순서</option><option value="rare">등급순</option><option value="used">사용순</option><option value="name">이름순</option></select><select class="grade-filter" aria-label="등급"><option value="">모든 등급</option>${ranksKo.map((n,k)=>'<option value="'+k+'">'+n+'</option>').join('')}</select><output aria-live="polite">${count}장</output>
  </div>`;
}

document.addEventListener('click', event => {
  const tab = event.target.closest('[data-shelf]');
  if (!tab) return;
  const panel = tab.closest('dialog');
  const cards = tab.dataset.shelf === 'cards';
  panel.querySelector('.album').hidden = !cards;
  panel.querySelector('.extras').hidden = cards;
  panel.querySelectorAll('[data-shelf]').forEach(el => el.setAttribute('aria-pressed', String(el === tab)));
  panel.scrollTop = 0;
});

function filterAlbum(event) {
  const tools = event.target.closest('.album-tools');
  if (!tools) return;
  const query = tools.querySelector('input').value.trim().toLowerCase();
  const type = tools.querySelector('select').value;
  const grade=tools.querySelector('.grade-filter').value;
  const seen = tools.querySelector('[type="checkbox"]')?.checked;
  let count = 0;
  const album = tools.closest('.album');
  if(event.target.matches('.jr-sort')) {
    for(const grid of album.querySelectorAll('.album-grid')){
      const tiles=[...grid.querySelectorAll('[data-family]')];
      tiles.forEach((tile,k)=>tile.dataset.initial??=String(k));
      const value=tile=>gradeSort==='rare' ? -Number(tile.dataset.grade) :
        gradeSort==='used' ? -Number(meta.usedCards?.[tile.dataset.collect]||0) : Number(tile.dataset.initial);
      const gradeSort=event.target.value;
      grid.append(...tiles.sort((a,b)=>gradeSort==='name'?a.textContent.trim().localeCompare(b.textContent.trim(),'ko'):value(a)-value(b)));
    }
  }
  for (const tile of album.querySelectorAll('[data-family]')) {
    tile.hidden = Boolean((grade && tile.dataset.grade!==grade) || (type && tile.dataset.family !== type) ||
      (seen && tile.classList.contains('unseen')) ||
      (query && !tile.textContent.toLowerCase().includes(query)));
    if (!tile.hidden) count++;
  }
  for (const group of album.querySelectorAll('.album-group')) {
    group.hidden = !group.querySelector('[data-family]:not([hidden])');
  }
  tools.querySelector('output').textContent = count ? count + '장' : '검색 결과 없음';
}
document.addEventListener('input', filterAlbum);
document.addEventListener('change', filterAlbum);

// Use a second dialog so closing a card keeps the filters and scroll position.
document.addEventListener('click', event => {
  const tile = event.target.closest('[data-collect]');
  if (!tile) return;
  const id = tile.dataset.collect;
  const viewer = document.createElement('dialog');
  viewer.className = 'album-viewer';
  viewer.setAttribute('aria-label', '카드 확대');
  viewer.innerHTML = `<div class="collector-view">${printArt(id)}<b></b><p></p></div>
    <form method="dialog"><button autofocus>닫기</button></form>`;
  viewer.querySelector('b').textContent = tile.querySelector('.collect-title').textContent;
  viewer.querySelector('p').textContent = tile.querySelector('.collect-copy').textContent;
  const stats=document.createElement('small');
  stats.textContent=ranksKo[cardRank(id)]+' · 누적 사용 '+Number(meta.usedCards?.[id]||0)+'회 · 누적 기여 손익 '+(meta.cardProfit?.[id]!=null?exact(meta.cardProfit[id]):'—');
  viewer.querySelector('.collector-view').append(stats);
  viewer.addEventListener('close', () => viewer.remove(), {once:true});
  document.body.append(viewer);
  viewer.showModal();
});

function collectionCard(id, deck = false) {
  const c = CARDS[id];
  if (!deck && !meta.seen.cards[id]) {
    return `<div class="card unseen" data-grade="${cardRank(id)}" data-family="${c.type}" aria-label="아직 못 본 카드">?</div>`;
  }
  const up = deck && E.isUp(st,id);
  const cost = deck ? E.cardCost(st,id) : c.cost;
  const bonus = !up ? '' : c.type === 'flow' ? ' · 효과 +50%' : c.cost > 0 ? ' · 주문권 −1' : ' · 카드 1장 더';
  return `<button type="button" class="card album-entry rank-${cardRank(id)} s-${c.stance || 'neutral'}" data-grade="${cardRank(id)}" data-family="${c.type}" data-collect="${id}">
    ${printArt(id)}<b class="collect-title">${c.name}${up ? ' ★' : ''}</b>
    <span class="collect-copy">${TYPE_LABEL[c.type]} · 주문권 ${cost}${c.only ? ' · 전용' : ''}<br>${c.text}${bonus}</span>
  </button>`;
}

function titleScreen() {
  const active = CHARACTERS[ui.character];
  const chars = roster.map(([id,name]) => `
    <button type="button" class="char ${ui.character === id ? 'on' : ''}" data-act="char" data-arg="${id}" aria-pressed="${ui.character === id}">
      ${face(id)}<strong>${name}</strong>
      <span class="clears" aria-label="클리어 기록">${ranks.map(([d,label]) => `<i title="${label}" class="${clearCount(id,d) ? 'done' : ''}">${clearCount(id,d)?'★':'·'}</i>`).join('')}</span>
    </button>`).join('');
  const day = today(), dl = meta.daily?.date === day ? meta.daily : null;
  const nCards = Object.keys(CARDS).length, nRelics = Object.keys(RELICS).length;
  return `<section class="title">
    <header class="hero"><img src="stock_deck_building-title.webp" alt="" width="758" height="500"><div><p class="eyebrow">국내 증시 덱빌딩 로그라이크</p><h1>주식 대난투</h1><p class="tag">여의도 8주 생존기 — 주문 카드로 덱을 짜고, 매주 금요일 목표 자산을 넘기세요.</p></div></header>
    <div class="chars" role="group" aria-label="투자자 선택">${chars}</div>
    <div class="trader-profile" aria-live="polite">${face(ui.character)}<div><b>${active.name} · 시드 ${won(active.cash)}</b><p>${active.desc}${ui.character==='value'?' 금요일, 3일 이상 보유한 주식·ETF가 있으면 방패 발동.':''}</p>
      <small>${active.relics.map(id => badge(id) + RELICS[id].name).join(' · ')}</small></div></div>
    <div class="diffs" role="group" aria-label="난이도 선택">${Object.entries(DIFFICULTIES).map(([id, d], i) => `<button type="button" class="btn small ${ui.difficulty === id ? 'on' : ''}" data-act="diff" data-arg="${id}" aria-pressed="${ui.difficulty === id}" title="${d.desc}">${stake(i,clearCount(ui.character,id))}${d.name}</button>`).join('')}<small>${DIFFICULTIES[ui.difficulty].desc}</small></div>
    ${coronation(ui.character)}<div class="title-actions">
      ${st ? `<button type="button" class="btn primary" data-act="continue">이어하기 · ${st.week}주차 ${DAYS[st.day]}요일</button>` : ''}
      <button type="button" class="btn ${st ? '' : 'primary'}" data-act="new">새 게임</button>
      <button type="button" class="btn" data-act="daily" title="오늘 하루 모두에게 같은 장이 열립니다.">오늘의 장 ${day.slice(4, 6)}/${day.slice(6)}${dl ? ` · 최고 ${dl.bestWeek}주차` : ''}</button>
      <button type="button" class="btn" data-act="codex">도감 ${Object.keys(meta.seen.cards).length}/${nCards}</button>
      <button type="button" class="btn" data-act="records">기록 ★${Object.keys(meta.rareFinds || {}).length}/3</button>
      <button type="button" class="btn" data-act="help">용어 사전</button>
      <a class="btn" href="index.html">로비로</a>
    </div>
    ${questLine(day)}
    <p class="records">도전 ${meta.runs}회 · 승리 ${meta.wins}회 · 최고 ${meta.bestWeek}주차${meta.bestTotal ? ' · 최고 자산 ' + won(meta.bestTotal) : ''}</p>
  </section>`;
}

function playScreen(st) {
  const total = ui.closing?.total ?? E.totalAssets(st), target = E.weekTarget(st);
  const prog = Math.max(0, Math.min(100, (total / target) * 100));
  const selId = ui.sel != null ? st.hand[ui.sel] : null;
  const targets = selId ? E.validTargets(st, selId) : { type: 'none', ids: [] };

  const cl = ui.closing;
  const tiles = st.assets.map((a, k) => {
    const d = DEF[a.id], s = st.signals[a.id], [arrow, word] = SIGNAL[s.v];
    if (cl) {
      const mv = cl.moves[a.id], pu = mv - st.moves[a.id], lim = Math.abs(mv) >= (d.index ? 0.08 : 0.3) - 1e-9;
      const price = Math.max(1, Math.round(a.price * (1 + mv)));
      return `<button type="button" class="tile closing flash-${tone(mv)}" disabled>
        <span class="t-head"><strong>${d.name}</strong><small>${d.short}</small></span>
        <span class="t-price ${tone(mv)} quote-${tone(mv)}" style="--move:${Math.min(100,Math.abs(mv)*100/(d.index ? .08 : .30))}%">${price.toLocaleString('ko-KR')} <small>${pct(mv)}</small></span>
        ${spark([...a.hist,price])}
        <span class="flowline"><span class="sig ${tone(mv - pu)}">시장 ${pct(mv - pu, 1)}</span>${Math.abs(pu) > 1e-6 ? `<span class="press ${tone(pu)}">내 수급 ${pct(pu, 1)}p</span>` : ''}${lim ? `<span class="limit ${tone(mv)}">${d.index ? '서킷브레이커' : mv > 0 ? '상한가' : '하한가'}</span>` : ''}</span>
      </button>`;
    }
    const pick = targets.type === 'asset' && targets.ids.includes(a.id);
    const mine = E.pressureEffect(st, a.id), back = (st.revert[a.id] ?? 0) + (d.index ? 0 : d.beta * (st.revert.kospi ?? 0));
    let change='';
    if(pick && CARDS[selId].type==='flow'){
      const copy=structuredClone(st);
      if(E.playCard(copy,ui.sel,a.id).ok) change=pct(mine,1)+'→'+pct(E.pressureEffect(copy,a.id),1)+'p';
    }
    const dim = targets.type === 'asset' && !pick;
    return `<button type="button" class="tile ${pick ? 'pick' : ''} ${dim ? 'dim' : ''} ${ui.flash ? 'flash-' + tone(a.lastR) : ''}" data-act="asset" data-arg="${a.id}"
        aria-label="${d.name} ${d.sector}, 현재가 ${a.price.toLocaleString('ko-KR')}, 전일 대비 ${pct(a.lastR)}, 오늘 신호 ${word}${s.sure ? ' 확정' : ''}${Math.abs(mine) > 1e-6 ? ', 내 수급 ' + pct(mine, 1) : ''}">
      <span class="t-head"><strong>${d.name}</strong><small>${d.short}</small></span>
      <span class="t-price ${tone(a.lastR)}">${a.price.toLocaleString('ko-KR')} <small>${a.hist.length > 1 ? pct(a.lastR) : '—'}</small></span>
      ${spark(a.hist)}
      <span class="sig ${tone(s.v)} ${s.sure ? 'sure' : ''}">${change || arrow+" "+word}${!change && s.sure ? ' · 확정' : ''}</span>
      <span class="flowline">${Math.abs(mine) > 1e-6 ? `<span class="press ${tone(mine)}">내 수급 ${pct(mine, 1)}p</span>` : ''}${Math.abs(back) > 1e-6 ? `<span class="back ${tone(back)}">되돌림 ${pct(back, 1)}</span>` : ''}</span>
    </button>`;
  }).join('');

  const rows = st.positions.map((p) => {
    const basis = p.origCost ?? p.cost;
    const gain = p.value - basis, pick = targets.type === 'pos' && targets.ids.includes(p.id);
    const dim = targets.type === 'pos' && !pick;
    return `<li class="pos ${pick ? 'pick' : ''} ${dim ? 'dim' : ''}">
      <button type="button" class="pos-main" data-act="pos" data-arg="${p.id}" ${targets.type === 'pos' && !pick ? 'disabled' : ''}>
        <strong>${E.posLabel(p)}</strong><span class="tags">${posTags(p)}</span>
        <span class="val">${won(p.value)}</span><span class="pl ${tone(gain)}">${won(gain)} (${pct(basis ? gain / basis : 0, 1)})</span>
      </button>
      ${p.kind !== 'ipo' && !selId ? `<button type="button" class="sell" data-act="sell" data-arg="${p.id}" aria-label="${E.posLabel(p)} 시장가 매도, 주문권 1" ${st.energy<1?'disabled title="주문권 1개 필요"':''}>매도</button>` : ''}
    </li>`;
  }).join('') || '<li class="empty">보유 포지션이 없습니다. 주문 카드를 골라 종목을 눌러 보세요.</li>';

  const hand = st.hand.map((id, i) => cardHtml(id, `data-act="card" data-arg="${i}" aria-pressed="${ui.sel === i}"`, `${ui.sel === i ? 'sel' : ''} ${E.cardCost(st, id) > st.energy ? 'cant' : ''}`)).join('')
    || '<p class="empty">손패가 없습니다. 장을 마감하세요.</p>';

  const sk = st.streak;
  const streak = sk.n > 0 ? `<span class="streak s-${sk.stance}">${STANCE_LABEL[sk.stance]} 기세 ${sk.n} · 다음 수급 ×${(1 + E.streakStep(st) * sk.n).toFixed(2)}</span>` : '';
  const done = E.combos(st), hint = [];
  for (const a of ASSETS) {
    const h = st.hits?.[a.id] ?? 0;
    if (!a.index && Math.abs(h)>=3 && Math.abs(h)<5) hint.push(a.name+' 수급 돌파 ×2.5까지 '+(5-Math.abs(h))+'장');
    if (!a.index && h && Math.abs(h) < 3) hint.push(`${a.name} ${h > 0 ? '주도주' : '투매'}까지 ${3 - Math.abs(h)}장`);
  }
  const pk = st.pressure?.kospi ?? 0, ps = ASSETS.filter((a) => !a.index && st.pressure?.[a.id]);
  if (!done.list.some((c) => c.id === 'pair')) {
    if (pk && !ps.some((a) => st.pressure[a.id] * pk > 0)) hint.push(`종목도 ${pk > 0 ? '올리면' : '내리면'} 쌍끌이`);
    else if (!pk && ps.length) hint.push('코스피도 같은 쪽으로 밀면 쌍끌이');
  }
  const cs = done.list.map((c) => `<span class="combo" title="${c.text}">${c.name} · ${c.text}</span>`).join('') + hint.slice(0, 2).map((h) => `<span class="combo soon">${h}</span>`).join('');
  const readyPlay = E.rareCandidates(st,done).find(id=>id && st.rareBook?.[id]!==st.week);
  const preview = readyPlay ? '<button class="rare-ready" data-act="rare-book">★ '+E.RARE_PLAYS[readyPlay][0]+'</button>' : '';
  let guide = `${preview}${streak}${cs}<span class="tip">카드를 누르면 설명이 나옵니다. 수급 카드로 주가를 밀고 포지션으로 키우세요.</span>`;
  if (!cl && st.phase !== 'play') guide = '';
  if (selId) {
    const c = CARDS[selId];
    const how = E.cardCost(st,selId)>st.energy?'주문권 '+(E.cardCost(st,selId)-st.energy)+'개 부족':targets.type === 'asset' ? (c.type==='flow'?'수급 전→후 · 종목 선택':'빛나는 종목을 누르세요.') : targets.type === 'pos' ? (targets.ids.length ? '빛나는 포지션을 누르세요.' : '쓸 수 있는 포지션이 없습니다.') : '';
    guide = `<span class="enlarged"><button type="button" class="zoom-card" data-act="zoom-card" aria-label="${c.name} 확대">${printArt(selId)}</button><strong>${c.name} · 주문권 ${E.cardCost(st,selId)}</strong> ${c.text}${E.isDefense(selId) ? ' 하루 첫 방어 카드를 뽑으면 추가 1장.' : ''}${E.isUp(st,selId) ? (c.type==='flow'?' 수급 +50%':c.cost?' 비용 -1':' 추가 1장 뽑기') : ''}</span> <em>${how}</em>${targets.type === 'none' ? '<button type="button" class="btn primary small" data-act="use">사용</button>' : ''}<button type="button" class="btn small" data-act="unselect">취소</button>`;
  }

  return `<section class="play">
    <header class="top">
      <button type="button" class="btn small" data-act="menu" aria-label="메뉴">☰</button>
      <div class="when"><strong>${st.endless?'∞ ':''}${st.week}주차 ${DAYS[st.day]}요일</strong><small>${DIFFICULTIES[st.difficulty]?.name ?? '표준'} · ${st.day === 3 ? (E.isWitching(st) ? '네 마녀의 날' : '옵션 만기일') : st.day === 4 ? '주간 결산일' : `결산까지 ${4 - st.day}일`}</small></div>
      <div class="goal" role="img" aria-label="총자산 ${won(total)}, 이번 주 목표 ${won(target)}">
        <div class="goal-text"><span>총자산 <b class="${total >= target ? 'up' : ''}">${won(total)}</b></span><span>목표 ${won(target)}</span></div>
        <div class="bar"><i style="width:${prog}%" class="${total >= target ? 'ok' : ''}"></i></div>
      </div>
      <div class="cash"><small>현금</small><b>${won(st.cash)}</b></div>
      <div class="energy" aria-label="주문권 ${st.energy}개"><small>주문권</small><b>${st.energy > 6 ? '● ×' + st.energy : '●'.repeat(st.energy) || '0'}</b></div>
    </header>
    <div class="board">
      <div class="col">
        <div class="boss-news">${bossChip(st)}<button type="button" data-act="news" class="news ${st.event ? '' : 'quiet'}">${marketArt(st.event)}<b>${st.event ? '오늘의 뉴스 · ' + st.event.title : '조용한 장'}</b> ${st.event ? st.event.hint : '특별한 재료가 없습니다. 신호와 추세를 보고 판단하세요.'}</button></div>
        <div class="market">${tiles}</div>
      </div>
      <div class="col">
        <h2 class="h">보유 포지션 <small>${st.relics.length ? '투자 원칙 ' + st.relics.map((r) => `<button type="button" class="relic" data-act="relic" data-arg="${r}">${badge(r)}${RELICS[r].name}</button>`).join('') : ''}</small></h2>
        <ul class="positions">${rows}</ul>
        ${!cl && st.positions.length<=2 && ui.focusAsset ? `<div class="focus-chart"><b>${DEF[ui.focusAsset].name} · 일봉</b>${candles(E.assetOf(st,ui.focusAsset).hist)}</div>` : ''}
      </div>
    </div>
    ${st.items.length ? `<div class="items" role="group" aria-label="찬스"><small>찬스</small>${st.items.map((id, i) => `<button type="button" class="item" data-act="item" data-arg="${i}" title="${ITEMS[id].text}">${badge(id)}<b>${ITEMS[id].name}</b> ${ITEMS[id].text}</button>`).join('')}</div>` : ''}
    <p class="guide" aria-live="polite">${cl ? '장 마감 · '+cl.title : guide}</p>
    ${cl ? `<div class="tape ${cl.kind}" role="status">${cl.card ? printArt(cl.card) : ''}<strong>${cl.title}</strong><span>${cl.text}</span><small>탭하여 건너뛰기</small></div>` : ''}
    <div class="hand" role="group" aria-label="손패" style="--n:${Math.max(2, st.hand.length)}">${hand}</div>
    <footer class="foot">
      <button type="button" class="btn small" data-act="deck">덱 ${st.deck.length}장 <small>뽑을 ${st.draw.length} · 버린 ${st.discard.length}</small></button>
      <button type="button" class="btn primary" data-act="end" ${ui.busy ? 'disabled' : ''}>장 마감 ▶</button>
    </footer>
  </section>`;
}

// ── 모달
function positionTotals(rows) {
  const totals = new Map();
  for (const {label,pnl} of rows) {
    const group = totals.get(label) ?? {label,pnl:0,entries:[]};
    group.pnl += pnl;
    group.entries.push(pnl);
    totals.set(label,group);
  }
  return [...totals.values()].sort((a,b)=>Math.abs(b.pnl)-Math.abs(a.pnl));
}

function profitTable(rows) {
  if (!rows.length) return '';
  return '<h3 class="h">포지션별 손익</h3><div class="profit-table">'+positionTotals(rows).map(({label,pnl,entries})=>{
    const count = entries.length;
    const amount = '<b class="'+tone(pnl)+'">'+won(pnl)+'</b>';
    if (count===1) return '<div>'+label+amount+'</div>';
    return '<details><summary>'+label+' · '+count+'건'+amount+'</summary>'+
      entries.map((v,i)=>'<div>'+(i+1)+'번 <b class="'+tone(v)+'">'+won(v)+'</b></div>').join('')+'</details>';
  }).join('')+'</div>';
}

function modalHtml(m) {
  switch (m.type) {
    case 'help': return `<h2 id="modal-title">용어 사전</h2><input class="term-search" type="search" aria-label="용어 검색" placeholder="이름이나 설명으로 검색">
      <dl class="gloss">${GLOSSARY.map(([k, v],i) => `<div><dt>${printArt(['protput','split','news','bullpush','chase','dip','rally','flip','pyramid','specialdiv','review','conviction','etf','lev','futlong','call','rollover','sangtta','takeprofit'][i])}${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p hidden class="no-terms">일치하는 용어가 없습니다.</p><button type="button" class="btn primary" data-act="close">닫기</button>`;
    case 'campaign': return '<h2 id="modal-title">주간 보스</h2>'+campaignPanel(st)+'<button class="btn primary" data-act="close">닫기</button>';
    case 'rare-book': return '<h2 id="modal-title">조합 수첩</h2>'+rareShelf(st)+'<button class="btn primary" data-act="close">닫기</button>';
    case 'menu': return `<h2 id="modal-title">${face(st.character)} ${CHARACTERS[st.character].name} · 메뉴</h2>${backControl()}<button class="jr-btn" data-act="quiet-fx">연출 강도 · ${meta.quietFx?"절제":"기본"}</button><div class="stack control-pad">
      <button type="button" class="btn primary" data-act="close">계속하기</button>
      <button type="button" class="btn" data-act="rare-book">★ 희귀 조합</button>
      <button type="button" class="btn" data-act="help">용어 사전</button>
      <button type="button" class="btn" data-act="tour-open">처음 안내 다시 보기</button>
      <button type="button" class="btn" data-act="deck">덱 보기</button>
      <button type="button" class="btn" data-act="mute" aria-pressed="${!meta.muted}">소리 ${meta.muted ? '켜기' : '끄기'}</button>
      <button type="button" class="btn" data-act="bgm" aria-pressed="${!!meta.bgm && !meta.muted}" ${meta.muted ? 'disabled' : ''}>배경 음악 ${meta.bgm ? '끄기' : '켜기'}</button>
      <button type="button" class="btn" data-act="speed">마감 속도 · ${['보통','빠름','즉시'][meta.speed ?? 0]}</button>
      <button type="button" class="btn" data-act="volume" ${meta.muted ? 'disabled' : ''}>음량 · ${meta.volume >= 1 ? '크게' : meta.volume >= 0.6 ? '보통' : '작게'}</button>
      <button type="button" class="btn" data-act="title">타이틀로 (자동 저장)</button>
      <button type="button" class="btn danger" data-act="giveup">이번 판 포기</button>
      <a class="btn" href="index.html">로비로</a></div>`;
    case 'deck': {
      const ids = [...st.deck].map((id, i) => [id, i]).sort((a, b) => CARDS[a[0]].type.localeCompare(CARDS[b[0]].type) || a[0].localeCompare(b[0]));
      if (!m.upgrade && !m.remove) {
        return `<h2 id="modal-title">내 덱 ${ids.length}장</h2><details><summary class="jr-btn">▥ 덱 분석 · 전설 경로</summary>${deckPulse(st)}</details>
          <div class="album">${albumTools(Object.entries(TYPE_LABEL),ids.length,true)}
          <div class="grid album-grid">${ids.map(([id])=>collectionCard(id,true)).join('')}</div></div>
          <button class="btn primary" data-act="close">닫기</button>`;
      }
      if (m.upgrade) {
        const kinds = [...new Set(st.deck)].filter((id) => !E.isUp(st, id));
        return `<h2 id="modal-title">강화할 카드를 고르세요 · ${won(st.shop.upgradePrice)}</h2><p class="note">같은 이름의 카드가 모두 강화됩니다. 수급 카드는 효과 +50%, 나머지는 주문권 1개가 덜 듭니다(0인 카드는 카드 1장 더).</p>
          <div class="grid">${kinds.map((id) => `<div class="pick">${cardHtml(id, `data-act="upgrade" data-arg="${id}"`)}<small>${st.deck.filter((d) => d === id).length}장 · ${growth(id)}</small></div>`).join('')}</div>
          <button type="button" class="btn primary" data-act="back-shop">돌아가기</button>`;
      }
      return `<h2 id="modal-title">${m.remove ? `뺄 카드를 고르세요 · ${won(st.shop.removePrice)}` : `내 덱 ${st.deck.length}장`}</h2>
        <div class="grid">${ids.map(([id, i]) => cardHtml(id, m.remove ? `data-act="remove" data-arg="${i}"` : 'disabled')).join('')}</div>
        <button type="button" class="btn primary" data-act="${m.remove ? 'back-shop' : 'close'}">${m.remove ? '돌아가기' : '닫기'}</button>`;
    }
    case 'codex': {
      const types = Object.entries(TYPE_LABEL);
      const groups = types.map(([t, name]) => {
        const ids = Object.keys(CARDS).filter(id => CARDS[id].type === t);
        return `<section class="album-group"><h3>${name} · ${ids.filter(id=>meta.seen.cards[id]).length}/${ids.length}</h3>
          <div class="grid album-grid">${ids.map(id=>collectionCard(id)).join('')}</div></section>`;
      }).join('');
      const rel = Object.keys(RELICS).map((id) => `<li class="${meta.seen.relics[id] ? '' : 'unseen'}">${meta.seen.relics[id] ? badge(id) : ''}<strong>${meta.seen.relics[id] ? RELICS[id].name : '???'}</strong><p>${meta.seen.relics[id] ? RELICS[id].text : '아직 만나지 못한 원칙입니다.'}</p></li>`).join('');
      return `<h2 id="modal-title">카드 도감</h2><div class="collection-count">카드 발견 <meter class="jr-found" min="0" max="${Object.keys(CARDS).length}" value="${Object.keys(meta.seen.cards).length}"></meter> <strong>${Object.keys(meta.seen.cards).length} / ${Object.keys(CARDS).length}</strong></div><nav class="shelf-tabs"><button data-shelf="cards" aria-pressed="true">카드</button><button data-shelf="items" aria-pressed="false">투자 원칙</button></nav><div class="album">${albumTools(types,Object.keys(CARDS).length)}${groups}</div>
        <div class="extras" hidden><h3 class="h">투자 원칙 <small>${Object.keys(meta.seen.relics).length}/${Object.keys(RELICS).length}</small></h3><ul class="shop codex-relics">${rel}</ul></div>
        <button type="button" class="btn primary" data-act="close">닫기</button>`;
    }
    case 'records': {
      return `<h2 id="modal-title">기록</h2>
        <dl class="facts"><dt>도전</dt><dd>${meta.runs}회</dd><dt>승리</dt><dd>${meta.wins}회</dd><dt>최고 주차</dt><dd>${meta.bestWeek}주차</dd><dt>최고 자산</dt><dd>${meta.bestTotal ? won(meta.bestTotal) : '—'}</dd>
        <dt>오늘의 장</dt><dd>${meta.daily?.date === today() ? `${meta.daily.tries}회 도전 · 최고 ${meta.daily.bestWeek}주차` : '아직 도전 전'}</dd></dl>
        ${clearBoard()}
        <button type="button" class="btn primary" data-act="close">닫기</button>`;
    }
    case 'relic': { const r = RELICS[m.id]; return `<h2 id="modal-title">${badge(m.id)}투자 원칙 · ${r.name}</h2><p class="big">${r.text}</p><button type="button" class="btn primary" data-act="close">닫기</button>`; }
    case 'asset': {
      const a = E.assetOf(st, m.id), d = DEF[m.id];
      const held = st.positions.filter((p) => p.asset === m.id).reduce((s, p) => s + p.value, 0);
      return `<h2 id="modal-title">${d.name} <small>${d.sector}</small></h2>
        <div class="chart">${candles(a.hist)}</div>
        <dl class="facts"><dt>현재가</dt><dd>${a.price.toLocaleString('ko-KR')}</dd><dt>전일 대비</dt><dd class="${tone(a.lastR)}">${pct(a.lastR)}</dd>
        <dt>하루 변동성</dt><dd>약 ±${(d.vol * 100).toFixed(1)}%</dd><dt>지수 민감도</dt><dd>${d.beta.toFixed(1)}배</dd>
        <dt>옵션 프리미엄</dt><dd>기초자산의 ${(E.optionRate(st, m.id) * 100).toFixed(1)}%</dd><dt>관련 보유액</dt><dd>${won(held)}</dd></dl>
        <p class="note">${d.index ? '시장 전체의 흐름입니다. ETF·선물·지수 옵션이 이 지수를 따라갑니다.' : '변동성이 클수록 옵션이 비싸고, 지수 민감도가 클수록 시장과 함께 크게 움직입니다.'}</p>
        <button type="button" class="btn primary" data-act="close">닫기</button>`;
    }
    case 'zoom': {
      const c = CARDS[m.id];
      return `<h2 id="modal-title">${c.name}${E.isUp(st,m.id) ? ' ★' : ''}</h2>
        <div class="collector-view fan-zoom">${printArt(m.id)}
        <b>${ranksKo[cardRank(m.id)]} · ${TYPE_LABEL[c.type]} · 주문권 ${E.cardCost(st,m.id)}</b>
        <p>${c.text}</p>${E.isDefense(m.id)?"<small>하루 첫 방어 카드 드로우 시 1장 추가</small>":""}${E.isUp(st,m.id) ? '<p>★ '+(c.type==='flow'?'효과 +50%':c.cost?'주문권 -1':'카드 1장 더')+'</p>':''}</div>
        ${fanNav(m.index,st.hand.length)}<button type="button" class="btn primary" data-act="close">닫기</button>`;
    }
    case 'report': {
      const r = m.report, we = r.weekEnd;
      const moves = ASSETS.map((a) => `<li><span>${a.name}${Math.abs(r.pushed?.[a.id] ?? 0) > 1e-6 ? ` <small>내 수급 ${pct(r.pushed[a.id], 1)}p</small>` : ''}</span><b class="${tone(r.moves[a.id])}">${pct(r.moves[a.id])}</b></li>`).join('');
      const items = r.items.map((i) => `<li><span>${i.text}</span>${i.amount ? `<b class="${i.tone}">${won(i.amount)}</b>` : ''}</li>`).join('');
      const liq = r.items.filter((i) => /강제 청산|반대매매/.test(i.text)).length;
      return `<h2 id="modal-title">${r.week}주차 ${DAYS[r.day]}요일 장 마감</h2>
        <p class="sum"><span>오늘 손익 <b class="day-profit ${tone(r.pnl)}">${r.pnl>0?'+':''}${won(r.pnl)}</b></span> <span>총자산 <b>${won(r.total)}</b></span></p>
        ${r.event ? `<div class="close-news">${marketArt(r.event)}${r.event.title}</div>` : ''}${liq ? `<p class="banner down">강제 청산 ${liq}건</p>` : ''}
        ${rareResult(r.rarePlay)}
        ${campaignResult(r.campaign)}
        <details class="market-list"><summary>시장 등락 · ${ASSETS.length}종 <b>상승 ${ASSETS.filter(a=>r.moves[a.id]>0).length} · 하락 ${ASSETS.filter(a=>r.moves[a.id]<0).length}</b></summary><ul class="moves">${moves}</ul></details>${r.combos?.length ? `<p class="combos">${r.combos.map((c) => `<span class="combo">${c.name} · ${c.text}</span>`).join('')}</p>` : ''}${profitTable(r.byPos ?? [])}${contributionTable(r.attribution)}${items ? `<details class="market-list"><summary>정산 내역 · ${r.items.length}건</summary><ul class="items">${items}</ul></details>` : ''}
        ${r.cashChange ? '<div class="settled-cash">마감 현금 변동 <b>'+(r.cashChange>0?'+':'')+won(r.cashChange)+'</b></div>' : ''}

        ${we ? `${weeklyResults(r.week)}<p class="verdict ${we.ok ? 'ok' : 'fail'}">${we.ok ? (r.safety ? '안전마진으로 아슬아슬하게 통과!' : '주간 목표 달성!') : we.blocked?'필수전 실패':st.arc?.failed?'변칙 미달':we.missed?missedGoal(st):'주간 목표 미달'} <small>목표 ${won(we.target)}</small>${r.interest ? `<small>복리 이자 ${won(r.interest)}</small>` : ''}${r.gift ? `<small>찬스 획득 · ${ITEMS[r.gift].name}</small>` : ''}</p>` : ''}
        <button type="button" class="btn primary" data-act="close">${we ? (we.ok ? (st.phase === 'won' ? '결과 보기' : '주말로 ▶') : '결과 보기') : r.midweek ? '중간 보상 ▶' : '다음 날 ▶'}</button>`;
    }
    case 'reward': return `<h2 id="modal-title">${st.midweek ? '수요일 중간 보상' : '주말 스터디'} · 새 카드 1장</h2><p class="note">카드를 눌러 추가하세요. 중복은 강화도 가능해요.${st.midweek ? ' 이번 주부터 사용합니다.' : ''}</p>
      <div class="grid">${st.offer.map((id, i) => `<div class="pick">${cardHtml(id, `data-act="reward" data-arg="${i}"`)}${rewardFit(id)}${st.deck.includes(id) && !E.isUp(st, id) ? `<button type="button" class="btn small" data-act="reward-up" data-arg="${i}">★ 강화로 받기<br><small>${growth(id)}</small></button>` : `<small>${st.deck.includes(id) ? '강화됨' : '새 카드'}</small>`}</div>`).join('')}</div>
      <button type="button" class="btn" data-act="reward" data-arg="-1">건너뛰기</button>`;
    case 'shop': {
      const s = st.shop;
      return `<h2 id="modal-title" class="market-art">주말 상점</h2>
        <p class="note">현금 <b>${won(st.cash)}</b> · 다음 목표 <b>${won(E.targetFor(st, st.week + 1))}</b><br>구매 금액만큼 총자산이 줄어듭니다.</p>
        <ul class="shop">
          ${s.relics.map((id) => `<li>${badge(id)}<div><strong>투자 원칙 · ${RELICS[id].name}</strong><p>${RELICS[id].text}</p>${budget(RELICS[id].price)}</div><button type="button" class="btn small" data-act="buy-relic" data-arg="${id}" ${st.cash < RELICS[id].price ? 'disabled' : ''}>${won(RELICS[id].price)}</button></li>`).join('')}
          ${(s.items ?? []).map((id) => `<li>${badge(id)}<div><strong>찬스 · ${ITEMS[id].name}</strong><p>${ITEMS[id].text} (보유 ${st.items.length}/3)</p>${st.items.length>=3?"보관함 가득 참":budget(ITEMS[id].price)}</div><button type="button" class="btn small" data-act="buy-item" data-arg="${id}" ${st.cash < ITEMS[id].price || st.items.length >= 3 ? 'disabled' : ''}>${won(ITEMS[id].price)}</button></li>`).join('')}
          ${s.card ? `<li>${printArt(s.card)}<div><strong>카드 · ${CARDS[s.card].name}</strong><p>${CARDS[s.card].text}</p>${rewardFit(s.card)}${budget(s.cardPrice)}</div><button type="button" class="btn small" data-act="buy-card" ${st.cash < s.cardPrice ? 'disabled' : ''}>${won(s.cardPrice)}</button></li>` : ''}
          <li><div><strong>카드 강화</strong><p>주 1회 · 같은 이름 모두 강화</p>${s.upgraded?"":budget(s.upgradePrice)}</div><button type="button" class="btn small" data-act="upgrade-open" ${s.upgraded || st.cash < s.upgradePrice ? 'disabled' : ''}>${s.upgraded ? '완료' : won(s.upgradePrice)}</button></li>
          <li><div><strong>덱 정리</strong><p>주 1회 · 카드 1장 제거</p>${s.removed?"":budget(s.removePrice)}</div><button type="button" class="btn small" data-act="remove-open" ${s.removed || st.cash < s.removePrice ? 'disabled' : ''}>${s.removed ? '완료' : won(s.removePrice)}</button></li>
          ${pivotRow(s)}
        </ul>
        <button type="button" class="btn primary" data-act="next-week">${st.week + 1}주차 시작 ▶</button>`;
    }
    case 'end': {
      const win = m.won;
      return `${endingArt(m.recap?.character,win)}
        <h2 id="modal-title">${win ? '8주 생존 성공!' : `${m.week}주차에서 ${m.abandoned ? '포기' : '탈락'}`}</h2>
        ${m.abandoned?"":arcLine(m.recap,win)}${nextChallenge(m.rareBook)}
        ${m.abandoned?'':duelEnding(m.duel,win)}
        ${m.abandoned ? '<p>이번 판을 종료했습니다.</p>' : `<p class="goal-gap">금요일 목표 ${won(m.target)} · <b class="${win?'up':'down'}">${m.gap<0 && win ? '안전마진으로 통과' : m.gap===0 ? '정확히 달성' : Math.abs(m.gap).toLocaleString('ko-KR')+'원 '+(m.gap<0?'부족':'초과')}</b></p>`}
        ${m.ledger.length ? `<h3 class="h">${m.week}주차 장 마감 손익</h3>
          <div class="week-pnl">${m.ledger.map(row=>`<div><small>${DAYS[row.d]}요일</small><b class="${tone(row.pnl)}">${row.pnl>0?'+':''}${won(row.pnl)}</b></div>`).join('')}</div>` : ''}
        <dl class="facts"><dt>최종 자산</dt><dd>${won(m.total)}</dd><dt>수익률</dt><dd class="${tone(m.ret)}">${pct(m.ret, 1)}</dd><dt>주문 횟수</dt><dd>${m.trades}회</dd><dt>강제 청산</dt><dd>${m.liquidations}회</dd><dt>시드 번호</dt><dd>${m.seed}</dd></dl>${m.firstClear ? `<p class="banner up first-clear">${medalIcon(2)} ${m.firstClear} 첫 클리어!</p>` : ''}${m.daily ? `<p class="note">오늘의 장 · 최고 ${m.daily.bestWeek}주차 (${m.daily.tries}회 도전)</p>` : ''}
        ${m.abandoned?"":'<details><summary class="jr-btn">런 분석 · 재도전 · 저장</summary>'+finishSummary(m.recap,win)+'</details>'}<div class="stack">${win ? '<button class="btn primary" data-act="endless">무한 모드 · 9주차로</button>' : ''}<button type="button" class="btn primary" data-act="title">타이틀로</button><a class="btn" href="index.html">로비로</a></div>`;
    }
    case 'news': return `<h2 id="modal-title">${st.week}주차 ${DAYS[st.day]}요일 · 오늘의 뉴스</h2>
      <section class="news-sheet"><article>${marketArt(st.event)}<div><h3>${st.event?.title ?? '조용한 장'}</h3>
      <p class="big">${st.event?.hint ?? '특별한 재료가 없습니다. 신호와 추세를 보고 판단하세요.'}</p></div></article></section>
      <button class="btn primary" data-act="close">확인</button>`;
    case 'confirm': return `<h2 id="modal-title">${m.title}</h2><p class="big">${m.text}</p><div class="stack"><button type="button" class="btn danger" data-act="${m.yes}">${m.label}</button><button type="button" class="btn primary" data-act="close">취소</button></div>`;
    default: return '';
  }
}

// 진행 단계가 요구하는 창. 장 마감 보고서를 닫아야 넘어간다.
function phaseModal() {
  if (ui.closing || !st || ui.screen !== 'play') return null;
  if (st.phase === 'reward') return { type: 'reward' };
  if (st.phase === 'shop') return { type: 'shop' };
  return null;
}

// Align the guide to free space around the highlighted control, including rotated layouts.
function placeGuide(panel, target) {
  if (!panel || !target) return;
  const box = target.getBoundingClientRect();
  const {width, height} = panel.getBoundingClientRect();
  const x = width / 2 + 10, y = height / 2 + 10;
  const options = [
    [innerWidth/2, innerHeight-y, innerHeight-box.bottom-height],
    [innerWidth/2, y, box.top-height],
    [x, innerHeight/2, box.left-width],
    [innerWidth-x, innerHeight/2, innerWidth-box.right-width],
  ];
  const [left, top] = options.sort((a,b) => b[2]-a[2])[0];
  panel.style.left = left + 'px';
  panel.style.top = top + 'px';
}

function guideProgress(index, length) {
  return `<span class="guide-steps" aria-hidden="true">${Array.from({length},(_,i)=>`<i class="${i<=index?'lit':''}"></i>`).join('')}</span>`;
}

function weeklyBoard(rows, currency) {
  if (!rows.length) return '';
  const peak = Math.max(1, ...rows.map(r => Math.abs(r.amount)));
  const signed = n => (n > 0 ? '+' : '') + currency(n);
  return `<section class="weekly-board"><header>일별 손익 <strong>합계 ${signed(rows.reduce((sum,r)=>sum+r.amount,0))}</strong></header>
    ${rows.map(({label,amount},i)=>`<div class="day-result ${amount<0?'negative':amount>0?'positive':'even'}">
      <span>${label}</span><span class="day-track" aria-hidden="true"><i style="width:${Math.abs(amount)*50/peak}%;--delay:${i*65}ms"></i></span>
      <b>${signed(amount)}</b></div>`).join('')}</section>`;
}

const marketIcons = 'export foreign_buy foreign_sell rate earnings rights theme trial order valueup shortban shortback taxsell pension comeback warning ants global aiboom fx strike hallyu pf msci rally'.split(' ');
function marketArt(event) {
  return event ? sprite('events', marketIcons.indexOf(event.id),'bulletin-art',5,5) : printArt('news');
}

function weeklyResults(week) {
  return weeklyBoard((st.log ?? []).filter(row => row.w === week).map(row => ({
    label: DAYS[row.d] + '요일', amount: row.pnl
  })), won);
}

function positionTour() {
  if (ui.tour == null) return;
  const target = app.querySelector('.tour-on');
  target?.scrollIntoView({block:'nearest'});
  placeGuide(app.querySelector('.tour'), target);
}
window.addEventListener('resize', positionTour);

const TOUR = [
  ['market', '종목과 신호', '코스피와 종목 여섯 개가 매일 움직입니다. 화살표는 오늘 등락 예상인데, 대체로 맞지만 틀릴 수 있습니다. 타일을 누르면 일봉 차트가 나옵니다.'],
  ['hand', '카드로 주문하고 주가를 민다', '카드 왼쪽 위 숫자만큼 주문권을 씁니다. 주문 카드로 포지션을 잡고, 수급 카드(황소·곰)로 오늘 주가를 직접 밉니다. 카드를 누른 뒤 빛나는 종목을 누르세요.'],
  ['guide', '기세와 족보', '같은 성향 카드를 이어 내면 기세가 붙어 수급이 커집니다. 한 종목을 수급 카드 3장으로 밀면 주도주 족보가 터집니다. 다만 민 만큼의 40%는 다음 날 되돌아옵니다.'],
  ['positions', '포지션으로 키운다', '주가를 밀기만 해서는 돈이 안 됩니다. 주식·레버리지·선물·옵션을 잡아 두어야 민 만큼 법니다. 포지션 옆 매도 버튼은 주문권 1개를 씁니다.'],
  ['goal', '금요일 목표', '금요일 장 마감 때 총자산이 목표를 넘어야 다음 주로 갑니다. 수요일과 금요일에 카드를 고르고, 주말 상점에서 원칙·찬스·강화를 삽니다.'],
  ['foot', '장 마감', '낼 카드를 다 냈으면 장 마감을 누르세요. 용어가 궁금하면 왼쪽 위 메뉴의 용어 사전을 보세요.'],
];
dialog.addEventListener('input', e => {
  if (!e.target.matches('.term-search')) return;
  const query = e.target.value.trim().toLowerCase();
  for (const entry of dialog.querySelectorAll('.gloss > div')) {
    entry.hidden = !entry.textContent.toLowerCase().includes(query);
  }
  dialog.querySelector('.no-terms').hidden = !!dialog.querySelector('.gloss > div:not([hidden])');
});

function tourHtml() {
  const [, title, text] = TOUR[ui.tour];
  return `<aside class="tour" role="dialog" aria-label="처음 안내"><strong>${face(st.character)} ${ui.tour + 1}/${TOUR.length} · ${title}</strong>${guideProgress(ui.tour,TOUR.length)}<p>${text}</p>
    <div><button type="button" class="btn small" data-act="tour-skip">건너뛰기</button>${ui.tour ? '<button type="button" class="btn small" data-act="tour-prev">이전</button>' : ''}<button type="button" class="btn small primary" data-act="tour-next">${ui.tour === TOUR.length - 1 ? '시작하기' : '다음'}</button></div></aside>`;
}

// 처음 만나는 상품·상황을 그 자리에서 한 번만 설명한다. 본 것은 meta.tips에 남는다.
const COACH = [
  ['fut', '선물은 처음이네요', '증거금만 내고 지수를 6배 크기로 겁니다. 지수가 1% 움직이면 증거금이 6% 움직입니다. 증거금의 80%를 잃으면 강제 청산되어 남은 돈만 돌아오니, 지수 수급 카드로 방향을 만들 수 있는 날에 쓰세요.', (h) => h.some((id) => ['futlong', 'futshort', 'scalp'].includes(id))],
  ['opt', '옵션은 처음이네요', '프리미엄만 내고 겁니다. 이번 주 목요일(만기)까지 고른 방향으로 크게 움직이면 몇 배로 받고, 아니면 프리미엄을 잃습니다. 잃어도 낸 프리미엄까지만 잃습니다.', (h) => h.some((id) => ['call', 'put', 'straddle'].includes(id))],
  ['short', '공매도·신용은 처음이네요', '공매도는 내리는 날 벌고 오르는 날 잃습니다. 신용 매수는 2배로 움직이는 대신 담보의 80%를 잃으면 반대매매됩니다. 둘 다 곰·황소 수급 카드로 같은 방향을 밀어 줄 때 가장 잘 법니다.', (h) => h.some((id) => ['short', 'margin', 'deadcat', 'shortday', 'bearraid', 'bigshort'].includes(id))],
  ['lev', '레버리지·인버스 ETF', '레버리지는 코스피 하루 등락의 2배, 인버스는 반대로, 곱버스는 반대로 2배 움직입니다. 종목이 아니라 지수를 따라가므로 지수 견인·공포 확산처럼 코스피를 미는 카드와 짝입니다.', (h) => h.some((id) => ['lev', 'inverse', 'inv2'].includes(id))],
  ['revert', '어제 민 만큼 되돌아옵니다', '어제 수급 카드로 민 종목은 오늘 그 40%만큼 반대로 움직이고 시작합니다. 올렸던 종목을 계속 들고 있다면 오늘도 밀어 주거나, 익절로 먼저 챙기세요.', () => st.day > 0 && Object.values(st.revert ?? {}).some((v) => Math.abs(v) >= 0.005) && st.positions.length > 0],
  ['expiry', '오늘은 옵션 만기일입니다', '들고 있는 옵션은 오늘 장 마감 가격으로 정산됩니다. 방향이 맞았으면 그대로 두고, 틀렸다면 롤오버로 미루거나 손절로 남은 값을 챙길 수 있습니다.', () => st.day === 3 && st.positions.some((p) => p.kind === 'opt')],
  ['friday', '오늘이 금요일입니다', () => `장 마감 때 총자산(현금 + 포지션 평가액)이 ${won(E.weekTarget(st))}을 넘어야 다음 주로 갑니다. 지금 ${won(E.totalAssets(st))}입니다. 포지션을 팔지 않아도 평가액으로 계산됩니다.`, () => st.day === 4],
];
function coachTip() {
  if (!st || st.phase !== 'play' || ui.tour != null || ui.modal || ui.closing || ui.sel != null) return null;
  meta.tips ??= {};
  return COACH.find(([id, , , when]) => !meta.tips[id] && when(st.hand)) ?? null;
}

// Draws append to the hand. A new day or a reroll replaces the array.
let seenHand, dealtCount = 0;
function dealHand() {
  if (ui.screen !== 'play' || !st) { seenHand = null; return; }
  if (ui.tour != null || ui.closing || ui.modal || st.phase !== 'play') return;
  const first = seenHand === st.hand ? dealtCount : 0;
  app.querySelectorAll('.hand [data-act="card"]').forEach((card, i) => {
    if (i < first) return;
    card.style.setProperty('--deal-delay', Math.min(i - first, 8) * 32 + 'ms');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    card.classList.add('dealt');
    // Only the back's animation marks a completed or interrupted deal.
    const finish = event => {
      if (event.animationName !== 'turn-face' || event.target !== card) return;
      card.classList.remove('dealt');
      card.removeEventListener('animationend', finish);
      card.removeEventListener('animationcancel', finish);
    };
    card.addEventListener('animationend', finish);
    card.addEventListener('animationcancel', finish);
  });
  seenHand = st.hand;
  dealtCount = st.hand.length;
}

function playTrail(id, from, target) {
  if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = [...app.querySelectorAll('[data-act="asset"],[data-act="pos"]')]
    .find(el => el.dataset.arg === String(target))?.getBoundingClientRect();
  const x = from.left + from.width / 2, y = from.top + from.height / 2;
  const trail = document.createElement('div');
  trail.className = 'play-trail';
  trail.innerHTML = printArt(id);
  trail.style.left = x + 'px';
  trail.style.top = y + 'px';
  trail.style.setProperty('--dx', (to ? to.left + to.width / 2 - x : 0) + 'px');
  trail.style.setProperty('--dy', (to ? to.top + to.height / 2 - y : -100) + 'px');
  document.body.append(trail);
  setTimeout(() => trail.remove(), 380);
}

function render() {
  document.body.dataset.back=String(meta.backStyle||0);
  document.body.classList.toggle("calm-ui",!!meta.quietFx);
  const live=st && ui.screen==='play' && !ui.busy && !ui.modal && st.phase==='play' ? st:null;
  document.body.classList.toggle("raid-live",!!live && Campaign.encounter(live).required);
  if(live && !document.querySelector("dialog[open]")) flashRun(live);
  enterScene(ui.screen);
  const titleScroll = app.querySelector('.title')?.scrollTop;
  app.innerHTML = ui.screen === 'play' && st ? playScreen(ui.closing?.snapshot ?? st) : titleScreen();
  if (titleScroll) app.querySelector('.title')?.scrollTo(0,titleScroll);
  if (ui.tour != null && ui.screen === 'play' && st) {
    app.insertAdjacentHTML('beforeend', tourHtml());
    app.querySelector('.' + TOUR[ui.tour][0])?.classList.add('tour-on');
    positionTour();
  }
  const tip = ui.screen === 'play' && !(ui.modal ?? phaseModal()) ? coachTip() : null;
  if (!tip) dealHand();
  if (tip) app.insertAdjacentHTML('beforeend', `<aside class="coach" role="note" aria-label="도움말"><strong>${face(st.character)} ${tip[1]}</strong><p>${typeof tip[2] === 'function' ? tip[2]() : tip[2]}</p><button type="button" class="btn small primary" data-act="coach-ok" data-arg="${tip[0]}">알겠어요</button></aside>`);
  const m = ui.modal ?? phaseModal();
  if (m) {
    const changed = dialog.open && !dialog.classList.contains('m-' + m.type);
    const shopOffset=dialog.querySelector('.shop')?.scrollTop||0;
    const sameShop = dialog.open && dialog.classList.contains('m-shop') && m.type === 'shop';
    const scroll = sameShop || (!changed && dialog.open && m.type==='campaign') ? dialog.scrollTop : 0;
    dialog.className = 'm-' + m.type;
    if (m.type === 'report' && meta.speed !== 2) dialog.classList.add('settling');
    if (m.upgrade) dialog.classList.add('upgrading');
    dialog.innerHTML = modalHtml(m);
    if(sameShop&&dialog.querySelector('.shop'))dialog.querySelector('.shop').scrollTop=shopOffset;
    if (!dialog.open) dialog.showModal();
    else if (changed && !matchMedia('(prefers-reduced-motion: reduce)').matches) dialog.animate([{opacity:.6,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:160});
    dialog.scrollTop = scroll;
  } else if (dialog.open) dialog.close();
}

// ── 동작
function finishRun(abandoned = false) {
  const total = E.totalAssets(st), win = st.phase === 'won';
  if (!abandoned && !st.endless) saveComparison(st);
  if (!st.endless) meta.runs += 1;
  if (win) {markVariant(st);Campaign.awardCrown(meta,st); meta.wins += 1;}
  meta.bestWeek = Math.max(meta.bestWeek, win ? WEEKS : st.week - 1);
  meta.bestTotal = Math.max(meta.bestTotal, st.stats.best);
  let firstClear = null;
  if (win) {
    const key = st.character + ':' + (st.difficulty ?? 'normal');
    if (!meta.clears[key]) firstClear = `${CHARACTERS[st.character].name} · ${DIFFICULTIES[st.difficulty ?? 'normal'].name}`;
    meta.clears[key] = (meta.clears[key] ?? 0) + 1;
  }
  if (st.daily && st.daily === today()) {
    const d = meta.daily?.date === st.daily ? meta.daily : { date: st.daily, bestWeek: 0, bestTotal: 0, tries: 0 };
    meta.daily = { date: st.daily, bestWeek: Math.max(d.bestWeek, win ? WEEKS : st.week - 1), bestTotal: Math.max(d.bestTotal, total), tries: d.tries + (st.endless ? 0 : 1) };
  }
  const ledger = (st.log ?? []).filter(row=>row.w===st.week);
  const target = E.weekTarget(st);
  const gap = (ledger.at(-1)?.total ?? total) - target;
  ui.modal = { type: 'end', recap:st, duel:Campaign.encounter(st), rareBook:st.rareBook, ledger, target, gap, abandoned, continuation: win ? st : null, won: win, week: st.week, total, firstClear, daily: st.daily ? meta.daily : null, ret: total / st.startCash - 1, trades: st.stats.trades, liquidations: st.stats.liquidations, seed: st.seed };
  st = null;
  persist();
  (win ? sfx.win : sfx.down)();
}

function tryPlay(target) {
  const had = new Set(E.combos(st).list.map((c) => c.name + c.text));
  const id = st.hand[ui.sel];
  const from = app.querySelector('.hand .sel')?.getBoundingClientRect();
  const r = E.playCard(st, ui.sel, target);
  if (r.ok) {
    noteUse(st,id);
    dealtCount = Math.max(0, dealtCount - 1);
    playTrail(id, from, target);
  }
  if (r.ok) { ui.sel = null; sfx.play(); persist(); } else sfx.bad();
  toast(r.msg);
  render();
  const fresh = r.ok ? E.combos(st).list.find((c) => !had.has(c.name + c.text)) : null;
  if (fresh) burst(fresh.name + '!', fresh.text, 'combo-hit');
  else if (r.ok) app.querySelector('.streak')?.classList.add('boost');
  return true;
}

// 화면 가운데에 잠깐 뜨는 큰 글씨
function burst(title, sub = '', cls = '') {
  const el = document.createElement('div');
  el.className = 'burst ' + cls; el.setAttribute('role', 'status');
  el.innerHTML = `<strong>${title}</strong>${sub ? `<small>${sub}</small>` : ''}`;
  document.body.append(el);
  sfx.combo();
  setTimeout(() => el.remove(), 1300);
}

async function endDay() {
  if (ui.busy) return;
  ui.busy = true; ui.sel = null; hideToast();
  const snapshot = structuredClone(st);
  const report = E.endDay(st);
  report.cashChange = st.cash - snapshot.cash;
  noteClose(st,report,report.total,report.pnl,report.day+1);
  recordRare(st,report.rarePlay);
  Campaign.keepTrophies(meta,st,report.campaign);
  st.pendingReport = report;
  persist();
  sfx.bell();
  // 마감 전 화면에서 수급을 순서대로 재생한다. 정산은 위에서 한 번만 수행한다.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => { const t0 = Date.now(); const id = setInterval(() => { if (ui.skip || Date.now() - t0 >= ms) { clearInterval(id); r(); } }, 20); });
  ui.skip = calm || meta.speed === 2;
  const frame = ui.closing = { snapshot, moves:snapshot.moves, total:E.totalAssets(snapshot) };
  const show = async (title,text,ms,sound,kind='',card=null) => {
    if (ui.skip) return;
    Object.assign(frame,{title,text,kind,card});
    sound?.();
    render();
    await wait(meta.speed===1 ? ms*0.4 : ms);
  };
  await show('시장 등락','코스피 '+pct(snapshot.moves.kospi),520);
  const flows = snapshot.today.flows ?? [];
  if (!flows.length) await show('수급 카드','오늘 낸 수급 카드가 없습니다',270);
  for (const [i,flow] of flows.entries()) {
    if (ui.skip) break;
    const partial = {...snapshot, pressure:flow.pressure, hits:{}};
    const changes = [];
    const moves = {};
    for (const a of ASSETS) {
      const lim = a.index ? .08 : .30;
      const v = snapshot.moves[a.id]+E.pressureEffect(partial,a.id,{mult:{}});
      moves[a.id]=Math.max(-lim,Math.min(lim,v));
      const delta=moves[a.id]-frame.moves[a.id];
      if (Math.abs(delta)>1e-6) changes.push(a.name+' '+pct(delta,1)+'p');
    }
    frame.moves=moves;
    await show('수급 '+(i+1)+'/'+flows.length+' · '+CARDS[flow.id].name,changes.slice(0,3).join(' · ')||'가격 제한 도달',Math.max(160,420-i*50),sfx.push,'flow-stage',flow.id);
  }
  frame.moves=report.moves;
  await show('족보 배율',report.combos.map(c=>c.name+' '+c.text).join(' · ')||'추가 배율 없음',390,report.combos.length?sfx.combo:null,report.combos.length?'combo-hit':'');
  const limits=ASSETS.filter(a=>!a.index && report.moves[a.id]>=.30-1e-9);
  if(limits.length) await show('상한가',limits.map(a=>a.name).join(' · '),450,sfx.limit,'prize');
  if(report.jackpot) await show('옵션 대박','만기 지급액이 원금의 3배 이상',500,sfx.win,'prize');
  const forced=report.items.filter(i=>/강제 청산|반대매매/.test(i.text));
  if(forced.length) await show('강제 청산',forced.map(i=>i.text).join(' · '),540,sfx.alarm,'loss');
  const groups = positionTotals(report.byPos);
  for (const p of groups) {
    if (ui.skip) break;
    frame.total+=p.pnl;
    await show('포지션 손익',p.label+(p.entries.length>1?' '+p.entries.length+'건':'')+' '+won(p.pnl),Math.max(220,520/groups.length),p.pnl>0?sfx.tickUp:sfx.tickDown,p.pnl>0?'prize':'loss');
  }
  frame.total=report.total;
  const crossed=report.total>=E.weekTarget(snapshot) && E.totalAssets(snapshot)<E.weekTarget(snapshot);
  await show(crossed?'목표 돌파':'포지션 정산',won(report.pnl)+' → 총자산 '+won(report.total),520,crossed?sfx.goal:null,crossed?'prize':'');
  ui.closing = null; ui.skip = false; ui.busy = false;
  ui.modal = { type: 'report', report };
  if (forced.length && (calm || meta.speed===2)) sfx.alarm();
  else if (report.weekEnd?.ok) sfx.goal();
  else (report.pnl >= 0 ? sfx.up : sfx.down)();
  render();
  flashRun(snapshot,report,report.pnl);
  tallyProfit(report.pnl);
}

const actions = {
  char(id) { ui.character = id; meta.character = id; store.save(meta); sfx.tap(); },
  continue() {
    ui.screen = 'play';
    if (st.pendingReport) ui.modal = {type:'report',report:st.pendingReport};
    else if (['over','won'].includes(st.phase)) { finishRun(); ui.screen='title'; }
  },
  endless() {
    const run = ui.modal?.continuation;
    if (!run || !E.enterEndless(run)) return;
    st=run; ui.screen='play'; ui.modal=null;
    persist();
  },
  new() {
    if (st) { ui.modal = { type: 'confirm', title: '새 게임', text: '진행 중인 판을 버리고 새로 시작할까요?', yes: 'new-yes', label: '새로 시작' }; return; }
    actions['new-yes']();
  },
  daily() {
    if (st) { ui.modal = { type: 'confirm', title: '오늘의 장', text: '진행 중인 판을 버리고 오늘의 장을 시작할까요?', yes: 'daily-yes', label: '시작' }; return; }
    actions['daily-yes']();
  },
  'daily-yes'() { actions['new-yes'](today()); },
  codex() { ui.modal = { type: 'codex' }; },
  records() { ui.modal = { type: 'records' }; },
  bgm() { meta.bgm = !meta.bgm; store.save(meta); meta.bgm ? startMusic() : stopMusic(); ui.modal = { type: 'menu' }; },
  speed() { meta.speed = ((meta.speed ?? 0)+1)%3; store.save(meta); sfx.tap(); },
  volume() { meta.volume = meta.volume >= 1 ? 0.3 : meta.volume >= 0.6 ? 1 : 0.6; store.save(meta); ui.modal = { type: 'menu' }; sfx.tap(); },
  'back-style'(){cycleBack();persist();},
  'quiet-fx'(){meta.quietFx=!meta.quietFx;persist();},
  'new-route'(arg){actions['same-seed'](arg);},
  'same-seed'(route){
    const last=ui.modal?.recap;
    if(!last)return;
    const {seed,character,difficulty,daily}=last;
    st=E.createRun({seed:route==null?seed:undefined,character,difficulty,quest:last.arc?.mode});
    st.arc.twist=last.arc?.twist;
    if(route!=null)st.focusPath=Number(route);
    if(route==null && daily===today())st.daily=daily;
    ui.focusAsset=null;ui.screen='play';ui.sel=null;ui.modal=null;persist();sfx.play();
  },
  'new-yes'(daily) {
    st = E.createRun({ quest:questMode, character: ui.character, difficulty: ui.difficulty, ...(daily ? { seed: 'DAY-' + daily } : {}) });
    if (daily) st.daily = daily;
    else if(meta.wins)st.arc.twist=modifier;
    ui.focusAsset = null; ui.screen = 'play'; ui.sel = null; ui.modal = null; ui.tour = meta.helpSeen ? null : 0;
    meta.helpSeen = true; persist(); sfx.play();
  },
  help() { ui.modal = { type: 'help' }; },
  diff(id) { ui.difficulty = id; meta.difficulty = id; store.save(meta); sfx.tap(); },
  'tour-next'() { ui.tour = ui.tour >= TOUR.length - 1 ? null : ui.tour + 1; sfx.tap(); },
  'tour-prev'() { ui.tour = Math.max(0,ui.tour-1); sfx.tap(); },
  'tour-skip'() { ui.tour = null; },
  'coach-ok'(id) { meta.tips ??= {}; meta.tips[id] = 1; persist(); sfx.tap(); },
  'tour-open'() { ui.modal = null; ui.tour = 0; },
  item(i) { const r = E.useItem(st, Number(i)); toast(r.msg); (r.ok ? sfx.up : sfx.bad)(); if (r.ok) persist(); },
  'buy-item'(id) { buyWithEffect(E.buyItem, id, badge(id)); },
  news() { ui.modal = { type:'news' }; },
  campaign() { ui.modal={type:'campaign'}; },
  pact() { if(st?.phase==='play' && Campaign.acceptPact(st)) persist(); },
  'focus-path'(arg) { st.focusPath=st.focusPath===Number(arg)?null:Number(arg); persist(); },
  'rare-book'() { ui.modal = {type:'rare-book'}; },
  menu() { ui.modal = { type: 'menu' }; },
  deck() { ui.modal = { type: 'deck' }; },
  relic(id) { ui.modal = { type: 'relic', id }; },
  mute() { meta.muted = !meta.muted; store.save(meta); meta.muted ? stopMusic() : startMusic(); ui.modal = { type: 'menu' }; },
  title() { ui.screen = 'title'; ui.modal = null; ui.sel = null; },
  giveup() { ui.modal = { type: 'confirm', title: '이번 판 포기', text: '기록에 탈락으로 남습니다. 포기할까요?', yes: 'giveup-yes', label: '포기' }; },
  'giveup-yes'() { st.phase = 'over'; finishRun(true); ui.screen = 'title'; },
  close() {
    const was = ui.modal?.type;
    ui.modal = null;
    if (was === 'report' && st) {
      delete st.pendingReport;
      if (st.phase === 'over' || st.phase === 'won') { finishRun(); ui.screen = 'title'; }
      else persist();
    }
    if (was === 'end') ui.screen = 'title';
  },
  card(i) {
    hideToast();
    i = Number(i);
    if (ui.sel === i) { if (E.validTargets(st, st.hand[i]).type === 'none') return tryPlay(null); ui.sel = null; }
    else { ui.sel = i; sfx.tap(); }
  },
  'zoom-card'() { if (ui.sel != null) openFan(ui.sel); },
  unselect() { ui.sel = null; },
  use() { tryPlay(null); return true; },
  asset(id) {
    if (ui.sel == null) { ui.focusAsset=id; ui.modal = { type: 'asset', id }; return; }
    const t = E.validTargets(st, st.hand[ui.sel]);
    if (t.type === 'asset' && t.ids.includes(id)) return tryPlay(id);
    toast(t.type === 'asset' ? '이 카드는 개별 종목에만 쓸 수 있습니다.' : '이 카드는 종목을 고르지 않습니다.');
  },
  pos(id) {
    if (ui.sel == null) return;
    return tryPlay(Number(id));
  },
  sell(id) {
    const pos = st.positions.find(p=>p.id===Number(id));
    const before = st.cash;
    const r = E.sellPosition(st, Number(id));
    if (!r.ok) { sfx.bad(); toast(r.msg); return; }
    const net = st.cash - before - (pos.origCost ?? pos.cost);
    sfx.play();
    toast(E.posLabel(pos)+' 매도 · 원가 대비 '+(net>0?'+':'')+won(net));
    persist();
  },
  end() { endDay(); return true; },
  reward(i) { collectReward(i); },
  'reward-up'(i) { collectReward(i, true); },
  'upgrade-open'() { ui.modal = { type: 'deck', upgrade: true }; },
  upgrade(id) { buyWithEffect(E.upgradeCard, id, printArt(id), true); },
  'buy-relic'(id) { buyWithEffect(E.buyRelic, id, badge(id)); },
  'buy-card'() { buyWithEffect(E.buyShopCard, st.shop.card, printArt(st.shop.card)); },
  pivot(to) { const r = E.pivotDeck(st, to); toast(r.msg); if (r.ok) { persist(); sfx.up(); } },
  'remove-open'() { ui.modal = { type: 'deck', remove: true }; },
  'back-shop'() { ui.modal = null; },
  remove(i) { const r = E.removeCard(st, Number(i)); toast(r.msg); if (r.ok) { persist(); ui.modal = null; } },
  'next-week'() { E.nextWeek(st); persist(); sfx.bell(); },
};

document.addEventListener('click', (e) => {
  startMusic();
  if (ui.closing) { ui.skip = true; return; }
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const prior = st;
  const cash = st?.cash, orders = st?.energy;
  const handled = actions[el.dataset.act]?.(el.dataset.arg);
  if (handled !== true) render();
  if (st && prior === st && !ui.busy && st.phase==='play' && toastEl.classList.contains('show')) {
    cashTag(st.cash-cash, st.energy-orders);
  }
});
// Esc는 닫아도 되는 창만 닫는다.
dialog.addEventListener('cancel', (e) => {
  e.preventDefault();
  const type = (ui.modal ?? phaseModal())?.type;
  if (['campaign', 'rare-book', 'zoom', 'news', 'help', 'menu', 'deck', 'relic', 'asset', 'confirm', 'codex', 'records'].includes(type) && !ui.modal?.remove && !ui.modal?.upgrade) { ui.modal = null; render(); }
});

document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); else if (ac) startMusic(); });
let earned = medals().map(([, ,n,max])=>n>=max);
installHints({
  "records": "업적과 투자자별 클리어 기록을 확인합니다.",
  "codex": "발견한 카드와 투자 원칙을 살펴봅니다.",
  "help": "투자 용어와 카드 효과를 검색합니다.",
  "menu": "설정과 도움말, 덱 보기를 엽니다.",
  "news": "오늘의 뉴스 전문을 확인합니다.",
  "speed": "장 마감 연출 속도를 전환합니다.",
  "volume": "효과음과 배경 음악의 음량을 바꿉니다.",
  "deck": "보유 카드와 남은 덱을 확인합니다.",
  "new": "선택한 투자자와 난이도로 시작합니다."
});
render();
