import * as Campaign from './insider-campaign.mjs?v=50';
// Main Interactive UI Controller for Insider Trading (1:1 Neon-Green CRT Layout matched to YouTube frames)
import {
  TYPES, DIFFICULTIES, DIFFS_BY_ID, CHARACTERS, CHARS_BY_ID,
  CARDS, CARDS_BY_ID, PERKS, PERKS_BY_ID, PILLS, PILLS_BY_ID, EVENTS, EVENTS_BY_ID
} from './insider-data.mjs?v=50';
import {
  investorChain, nextEvent, closeRange, createRun, moveCard, discardCard, upgradeCard, rotCard,
  usePill, sellPill, executeDay, pickDraftCard, rerollDraft,
  finishAftermarket, canFinishAftermarket, buyPill, openPerkBox,
  RARE_PLAYS, RARE_RATES, rareCandidates,
  pickPerk, skipPerkBox, proceedNextWeek, pickConnection,
  detectCombos, getWeeklyTarget, getActionCost, getShopPrices,
  getSkipReward, canShortSell, canSkipDay, getEffectiveBuff,
  getMaxInterest, calcDailyInterest
} from './insider-engine.mjs?v=50';
import { renderCandlestickChart, formatPrice, formatMoney } from './insider-chart.mjs?v=50';
import { createInsiderSave } from './insider-save.mjs?v=50';
import { createTradingAudio } from './insider-audio.mjs?v=50';

const app = document.getElementById('app');
const modal = document.getElementById('modal');
const toastEl = document.getElementById('toast');

const TYPE_IDX = {
  bull: 0, bear: 1, investor: 2, system: 3, monkey: 4, bird: 5,
  pharma: 6, junk: 7, ideology: 8, tool: 9, authority: 10, glitch: 11,
};
const PILL_IDX = {
  narcotic: 0, stimulant: 1, psychedelic: 2, painkiller: 3,
  white_powder: 4, dewormer: 5, relaxant: 6, cocktail: 7,
  sleeping_pill: 8, poison_pill: 9, ice: 10, digestive: 11,
};

function perkShortLabel(p) {
  if (!p?.ko) return '';
  return p.ko.replace(/\s+/g, '').slice(0, 3);
}
// Common atlas in row order. The rare and collectible sheets use six columns.
const commonCells = 'bull_0 bull_1 bull_2 bull_3 bull_4 bull_5 bull_6 calf bull_trap bear_0 bear_1 bear_2 bear_3 bear_4 bear_5 bear_6 cub bear_trap the_greedy the_expert bottom_fisher scale_in leverage_2 noise null_card champ chimp the_tribe monkey_biz trade_guru dove hawk early_bird sleeping_owl swan black_swan_c dinosaur off_label pandemic fanatics chaos demand_shock_c supply_shock_c inflation_c new_normal panic_buy panic_sell scrap waste salvage rust ratchet hammer pulley vice permit fine mandate ban rally dissent trial recall virus'.split(' ');
const rareCells = 'bull_8 bull_10 bull_statue bear_8 bear_10 bear_statue the_whale banker the_reaper reset_card alpha singularity repeater overcharge apes devolution the_kong wukong black_swan_u icarus phoenix breakthrough peak_season third_wheel futures reformism humanism revolutionism chains factory knife_edge extortion martial_law bribe the_mirror level_up'.split(' ');
const badgeCells = 'antiwork crowlike efficient final_sprint recycler strategist runners_up the_short feeder fomo hostile_takeover poacher risk_taker social_butterfly contrarian gorilla_mkt one_trick pay_to_work rapidfire harmony double_down consistent junky lucky control_freak pharmacist_plus speedrunner accelerate_plus cursed_rapid seeker_plus annihilate_plus box'.split(' ');
const portraits = 'insider black_swan falling_knife ape plutocrat crowd flies hand big_pharma computer limitless'.split(' ');

function sprite(sheet, cell, classes, columns = 6, rows = 6) {
  if (cell < 0) return '';
  return `<span class="${classes} ${sheet}-art" aria-hidden="true" style="background-position:${cell % columns * 100 / (columns - 1)}% ${Math.floor(cell / columns) * 100 / (rows - 1)}%"></span>`;
}

const familyOrder='glitch tool junk authority investor system monkey bird pharma ideology bull bear'.split(' ');
function familyArt(id,cls=''){
  const k=Math.max(0,familyOrder.indexOf(id));
  return '<span aria-hidden="true" class="family-art '+cls+'" style="--fx:'+(k%4*100/3)+'%;--fy:'+(Math.floor(k/4)*100/2)+'%"></span>';
}
// Keep each card's symbol legible in hand. Detailed scenery is visible on larger prints.
const plateCache = new Map();
const landscapes = [
  'M0 73 12 88 18 85 26 94 32 91 48 98 67 89 72 93 86 78 88 83 100 66',
  'M0 81Q8 70 14 84T27 92Q24 87 17 86Q27 83 34 93T62 95Q73 86 80 91Q94 90 89 80L85 84Q90 68 100 76',
  'M0 73H6V79H11V86H18V82H22V90H31V95H43V98H65V93H79V86H85V78H91V83H95V70H100',
  'M0 65Q12 75 10 84L15 78Q17 91 30 93L28 87Q36 96 53 98Q70 96 80 83L78 92Q87 89 94 74L93 84L100 64',
  'M0 70H4V81L12 89H20L28 97H40L43 94H57L60 97H72L80 89H88L96 81V70H100'
];
function basicPlate(id) {
  if (plateCache.has(id)) return plateCache.get(id);
  const n=commonCells.indexOf(id);
  if(n<0)return '';
  const [ink,scene] = n<9?['#78ffc8',0]:n<18?['#ff9873',0]:n<23?['#ffe37a',2]:n<25?['#de9cff',4]:n<30?['#ffd080',3]:n<37?['#a5deff',1]:n<39||id==='virus'?['#8bf2b9',4]:n<48?['#ffa18e',2]:n<56?['#b7e1ff',4]:['#ffe071',3];
  const sky = landscapes[scene];
  const stars=Array.from({length:5},(_,i)=>{
    const x=6+(n*37+i*21)%88,y=5+(i*9+n*13)%16;
    return 'M'+x+' '+y+'l.8 -3 .8 3 2.4 .8 -2.4 .8 -.8 3 -.8 -3 -2.4 -.8Z';
  }).join('');
  const svg='<svg class="plate" viewBox="0 0 100 100" aria-hidden="true">'+
    '<path fill="'+ink+'" opacity=".42" d="M0 0H100L82 4H25L0 12Z"/>'+
    '<path fill="#fffad2" d="'+stars+'"/>'+
    '<path d="'+sky+'V100H0Z" fill="#0c1124" fill-opacity=".8" stroke="'+ink+'" stroke-width=".85"/>'+
    '<path fill="none" stroke="#fff6bd" stroke-width=".65" d="M3 32V12L12 3H29M71 3H88L97 12V32M3 76V89L11 97H25M75 97H89L97 89V76"/>'+
    '<path fill="'+ink+'" stroke="#301d31" stroke-width=".6" d="M1 1H10L1 10ZM99 1H90L99 10ZM44 98L50 93L56 98Z"/></svg>';
  const html=(n>=16 && n<32?sprite('stories',n-16,'print-art basic-art',4,4):sprite('basic',n,'print-art',8,8)).replace('</span>',svg+'</span>');
  plateCache.set(id,html);
  return html;
}

function printArt(id) {
  const cell = rareCells.indexOf(id);
  if (cell < 0) return basicPlate(id);
  const gold = CARDS_BY_ID[id].rarity === 'unique';
  return engravedPrint('rare',cell,cell,gold);
}


function typeSpr(typeId, sm = false) { return familyArt(typeId,sm?'sm':'');
}
function pillSpr(id) {
  return sprite('faces', 18 + PILL_IDX[id], 'spr-pill');
}
function perkSpr(perk) {
  if (!perk.id || perk.id === 'passive') return sprite('heroes', portraits.indexOf(state.characterId), 'spr-perk',3,4);
  return sprite('badges', badgeCells.indexOf(perk.id), 'spr-perk');
}

function cardShortBadge(def, inst) {
  const pct = (def.pct || 0) + (inst.bonusPct || 0);
  switch (def.special) {
    case 'calf': return '+1%/황소';
    case 'cub': return '-1%/곰';
    case 'bull_trap': return '삭제·압축';
    case 'bear_trap': return '삭제·압축';
    case 'bull_statue': return '황소변환';
    case 'bear_statue': return '곰변환';
    case 'champ': return '+0~10%';
    case 'chimp': return '-0~10%';
    case 'scale_in': return '성장+1%';
    case 'leverage_2': return '주식×1.5';
    case 'noise': return '±4%랜덤';
    case 'self_delete': return '자가삭제';
    case 'reset_price': return '$100리셋';
    case 'repeater': return '좌2재발동';
    case 'overcharge': return '우+2회';
    case 'banker': return '토큰+';
    case 'humanism': return '드로우+5T';
    case 'black_swan_u': return 'BUFF+.03';
    case 'breakthrough': return '희귀알약';
    case 'chains': return '우+1회';
    case 'level_up': return '전원+1회';
    case 'the_mirror': return '복제변환';
    case 'bribe': return '현금+$';
    default:
      if (def.allTypes) return '만능·-5%';
      return `${pct >= 0 ? '+' : ''}${pct}%`;
  }
}

function getComboProgressText(state, comboCount) {
  if (comboCount > 0) return `<span class="combo-pill active">⚡ 콤보 ${comboCount}개 · 추가 발동 +1</span>`;
  const counts = {};
  for (const q of state.queue) {
    const d = CARDS_BY_ID[q.cardId];
    if (!d) continue;
    counts[d.type] = (counts[d.type] || 0) + 1;
  }
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (!best) return '';
  const tp = TYPES[best[0]];
  const need = Math.max(2, 5 - (state.perks.filter(p => p.id === 'efficient').reduce((a, b) => a + b.stacks, 0)));
  if (best[1] >= need - 1) return `<span class="combo-pill">${esc(tp?.ko)} ${best[1]}/${need}장 인접 시 콤보</span>`;
  return '';
}

let toastTimer = null;
function hideToast() {
  clearTimeout(toastTimer);
  toastEl.classList.remove('show');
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

function cardDetail(def, inst) {
  if (!inst?.bonusPct && !inst?.bonusTriggers) return esc(def.desc);
  const extra = inst.bonusTriggers ? ' · 추가 발동 +' + inst.bonusTriggers : '';
  return `기본 효과 · ${esc(def.desc)}<br><strong>현재 ${esc(cardShortBadge(def, inst))}${extra}</strong>`;
}

function zoomButton(def) {
  return `<button class="zoom-card" type="button" data-act="zoom-card" data-id="${def.id}" aria-label="${esc(def.ko)} 확대">${printArt(def.id)}</button>`;
}

function showToast(msg) {
  toastEl.textContent = msg;
  queueMicrotask(()=>{
    const host = document.querySelector('dialog[open]') || document.body;
    if (toastEl.parentElement !== host) host.append(toastEl);
  });
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

// --- Procedural Wall Street BGM & Dynamic Balatro-style SFX ---
const audio = createTradingAudio(() => meta);
const sfx = {
  click: () => audio.sfx.click(),
  bell: () => audio.sfx.bell(),
  combo: () => audio.sfx.combo(),
  token: () => audio.sfx.token(),
  pill: () => audio.sfx.pill(),
  win: () => audio.sfx.win(),
  lose: () => audio.sfx.lose(),
  buy: () => audio.sfx.buy?.(),
  sell: (profit) => audio.sfx.sell?.(profit),
  discard: () => audio.sfx.discard?.(),
  interestTick: (step) => audio.sfx.interestTick?.(step),
  bullTick: (s, big, combo) => audio.sfx.bullTick(s, big, combo),
  bearTick: (s, big) => audio.sfx.bearTick(s, big),
  flatTick: () => audio.sfx.flatTick(),
};
document.addEventListener('pointerdown', () => audio.unlock(), { once: false, passive: true });

// --- Fullscreen & Landscape Mode Options ---
function isFullscreen() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
async function toggleFullscreen() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!isFullscreen() && !req) {
    showToast('현재 브라우저는 전체화면 API를 지원하지 않습니다(홈 화면 추가 권장).');
    return;
  }
  try {
    if (isFullscreen()) {
      await (document.exitFullscreen?.() || document.webkitExitFullscreen?.());
    } else {
      await req.call(el);
      if (meta.landscape && screen.orientation?.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    }
    showToast(isFullscreen() ? '전체화면 활성화' : '전체화면 종료');
  } catch {
    showToast('브라우저 보안 정책으로 전체화면 전환이 차단되었습니다(F11/홈 화면 추가).');
  }
  render();
}
function toggleLandscape() {
  meta.landscape = !meta.landscape;
  document.body.classList.toggle('force-landscape', !!meta.landscape);
  if (meta.landscape && screen.orientation?.lock) {
    screen.orientation.lock('landscape').catch(() => {});
  } else if (!meta.landscape && screen.orientation?.unlock) {
    try { screen.orientation.unlock(); } catch {}
  }
  persist();
  showToast(meta.landscape ? '가로모드 켜짐' : '가로모드 해제');
  render();
}

// --- Persistence & State ---
const saveApi = createInsiderSave((remote) => {
  if (remote) {
    meta = remote;
    earned = medals().map(([, ,n,max])=>n>=max);
    if (remote.run && !state) state = sanitizeRun(remote.run);
    document.body.classList.toggle('force-landscape', !!meta.landscape);
    render();
  }
});

function sanitizeRun(s) {
  if (!s || typeof s !== 'object') return null;
  if (!Array.isArray(s.deck) || !Array.isArray(s.queue) || !Array.isArray(s.perks) || !Array.isArray(s.pills)) return null;
  if (!Number.isFinite(s.price) || s.price <= 0 || !Number.isFinite(s.balance)) return null;
  if (!s.characterId || !CHARS_BY_ID[s.characterId]) s.characterId = 'insider';
  if (!s.difficultyId || !DIFFS_BY_ID[s.difficultyId]) s.difficultyId = 'trainee';
  if (!s.maxPerkSlots || s.maxPerkSlots < 1) s.maxPerkSlots = 10;
  if (!s.maxPillSlots || s.maxPillSlots < 1) s.maxPillSlots = 2;
  if (!Number.isFinite(s.openPrice) || s.openPrice <= 0) s.openPrice = s.price;
  if (!Array.isArray(s.priceHistory)) s.priceHistory = [s.price];
  if (!Array.isArray(s.unlockedTypes) || !s.unlockedTypes.length) s.unlockedTypes = ['bull', 'bear'];
  if (!['market', 'aftermarket', 'connection', 'week_summary', 'victory', 'gameover'].includes(s.phase)) s.phase = 'market';
  if (s.phase === 'aftermarket' && (!s.draft || !s.shop)) s.phase = 'market';
  if (s.phase === 'connection' && (!s.connectionOffer || !Array.isArray(s.connectionOffer.types))) s.phase = 'market';
  if (s.phase === 'gameover') return null;
  return s;
}

let meta = saveApi.load();
if (new URLSearchParams(location.search).has('reset')) {
  meta.run = null;
  try {
    localStorage.removeItem('insider-trading-save-v1');
    sessionStorage.removeItem('account-sync-reloaded');
  } catch {}
  try { history.replaceState({}, '', location.pathname + '?v=50'); } catch {}
}
let state = sanitizeRun(meta.run);
if (meta.run && !state) {
  meta.run = null;
  saveApi.save(meta);
}
document.body.classList.toggle('force-landscape', !!meta.landscape);

let uiScreen = state ? 'play' : 'title';
let selChar = 'insider';
let selDiff = 'trainee';
let seedInput = '';
let selectedSlot = -1;
let dragFrom = -1;
let animating = false;
let animTicks = [];
let animIdx = -1;
let animPrice = 100;
let animLog = '개장 기다리는 중...';
let animPop = null;
let animFlash = '';
let animLiveCandle = null;
let animMvPulse = '';
let animCardPops = [];
let animComboFlash = false;
let animComboBanner = '';
let animSweepOut = false;
let animCrtGlitch = '';
let animDeletedSlots = new Set();
let animBalance = null;
let animBalanceDiff = null;
let animTokens = null;
let animTokenDiff = null;
let animShares = null;
let animTiltIdx = 0;
let reportScreen = false;
let reportTimer = null;
let deckViewTab = null; // null | 'all' | 'remain' | 'queue'
let deckInspectId = null;
let lastDayProfitDiff = null;
let tutStep = -1;

function clearReportTimer() {
  if (reportTimer) { clearTimeout(reportTimer); reportTimer = null; }
}
function closeReportScreen() {
  clearReportTimer();
  if (!reportScreen) return;
  reportScreen = false;
  render();
}

// Mentor "사수" 5-Step Spotlight Tutorial (matched to Korean YouTube HG6nwuakWN4!)
const TUTORIAL_STEPS = [
  {
    target: '.target-box',
    title: '사수 · 1/5 목표와 잔고 · 월요일 액면 분할',
    body: '반갑네! 매주 금요일까지 목표액 이상을 맞추면 통과일세. 월요일마다 현금은 $1,000으로 초기화되지만 주가는 이월되며, 주가가 너무 높으면 자동으로 액면 분할이 걸린다네!',
  },
  {
    target: '.chart-box',
    title: '사수 · 2/5 실시간 차트 & 알약·토큰',
    body: '장이 열리면 카드가 한 장씩 발동하며 캔들이 움직이네. 토큰(●)은 카드 이동·버리기·리롤·알약·특전 구매에 쓰고, 매일 5T마다 이자도 붙는다네.',
  },
  {
    target: '.queue-zone',
    title: '사수 · 3/5 대기열 카드 & 콤보',
    body: '왼쪽부터 발동! 같은 타입 5장 연속이면 두 번 발동하고 토큰도 받네. 매일 첫 이동 또는 교체는 무료야.',
  },
  {
    target: '.trade-pair',
    title: '사수 · 4/5 거래 vs 건너뛰기 (주가 관리)',
    body: '[거래]는 전액 매수 → 장 마감 매도! 주가가 현금보다 비싸지면 매수 불가(월요일 자동 액면 분할)가 되네. [건너뛰기]는 0주 상태로 토큰을 얻지만 카드가 주가를 그대로 움직이니, 레드 카드와 함께 주가를 낮출 때 쓰게!',
  },
  {
    target: '.chart-head-left',
    title: '사수 · 5/5 상단 메뉴 · 옵션 · 화면 모드',
    body: '차트 왼쪽 위 [메뉴] · [⚙ 옵션]에서 언어(한글/English)·BGM·무음·볼륨·가로모드·전체화면·팝업 크기·튜토리얼을 모두 조절할 수 있네. 행운을 비네!',
  },
];

function recordSeen(s) {
  if (!s) return;
  const add = (arr, id) => { if (id && !arr.includes(id)) arr.push(id); };
  s.deck.forEach(d => add(meta.seenCards, d.cardId));
  s.perks.forEach(p => add(meta.seenPerks, p.id));
  s.pills.forEach(id => add(meta.seenPills, id));
  if (s.eventId) add(meta.seenEvents, s.eventId);
  if (s.week > meta.bestWeek) meta.bestWeek = s.week;
  if (s.balance > meta.bestBalance) meta.bestBalance = s.balance;
}
function persist() {
  recordSeen(state);
  checkAwards();
  meta.run = (state && state.phase !== 'gameover') ? state : null;
  saveApi.save(meta);
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

const DAY_NAMES_KO = ['월', '화', '수', '목', '금'];
const DAY_NAMES = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

const L = () => ((meta.lang || 'ko') === 'en'
  ? {
      chart: 'CHART', after: 'AFTERMARKET', assets: 'ASSETS', price: 'PRICE', shares: 'SHARES',
      mv: 'MARKET<br>VALUE', queue: 'QUEUED CARDS', move: 'MOVE', discard: 'DISCARD',
      perks: 'PERKS', target: 'TARGET', targetSub: "THIS WEEK'S TARGET",
      balance: 'BALANCE', avail: 'AVAILABLE', viewDeck: 'VIEW DECK',
      trade: 'TRADE', skip: 'SKIP', short: 'SHORT SELL',
      menu: '메뉴', opt: '⚙ 옵션',
      dayName: (i) => DAY_NAMES[i % 5],
      dayTag: (d, dt, w, wt) => `${d}/${dt}D · W${w}/${wt}`,
      waiting: 'WAITING FOR MARKET...',
      queueHint: 'Click a card to inspect full effect and move/discard. 5+ same-type = ⚡×2 combo!',
      start: 'START',
    }
  : {
      chart: '차트', after: '장 마감 상점', assets: '자산', price: '주가', shares: '보유 주식',
      mv: '시장<br>가치', queue: '대기열 카드', move: '이동', discard: '버리기',
      perks: '특전', target: '목표', targetSub: '이번 주 금요일 목표',
      balance: '잔고', avail: '사용 가능', viewDeck: '덱 보기',
      trade: '거래', skip: '건너뛰기', short: '공매도',
      menu: '메뉴', opt: '⚙ 옵션',
      dayName: (i) => DAY_NAMES_KO[i % 5],
      dayTag: (d, dt, w, wt) => `${d}/${dt}일 · ${w}/${wt}주`,
      waiting: '개장 기다리는 중...',
      queueHint: '카드를 클릭하면 전체 설명과 이동·버리기 버튼이 활성화됩니다. 같은 타입 5장+ 인접 시 ⚡×2 콤보!',
      start: '다음 날 시작',
    });

// --- Music follows the screen: scene from the phase, major or minor from the share price ---
function syncMusic() {
  const PHASE_SCENE = { aftermarket: 'aftermarket', connection: 'aftermarket', week_summary: 'friday', victory: 'win', gameover: 'lose' };
  if (uiScreen === 'title' || !state) { audio.setScene('title'); return; }
  // While the day plays: against today's open. Otherwise: the last close against the one before.
  const from = animating ? state.openPrice : state.priceHistory.at(-2);
  const to = animating ? animPrice : state.priceHistory.at(-1);
  const mood = to < from ? 'down' : 'up';
  const name = animating ? 'run' : (PHASE_SCENE[state.phase] || (state.dayInWeek === 5 ? 'friday' : 'market'));
  audio.setScene(name, { mood });
}

// --- Rendering with Error Boundary ---
// A repaint, a queue reorder or a locked card should not replay the deal.
let lastDay, lastQueue = new Set();
function dealQueue() {
  if (animating || reportScreen || state.phase !== 'market' || tutStep >= 0) return;
  const cards = app.querySelectorAll('.queue-row .q-card');
  if (!cards.length) return;
  const nextDay = lastDay !== state.totalDay;
  let n = 0;
  cards.forEach((card, i) => {
    const {uid, locked} = state.queue[i];
    if (lastQueue.has(uid) && (!nextDay || locked)) return;
    card.style.setProperty('--deal-delay', Math.min(n++, 9) * 23 + 'ms');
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
  lastDay = state.totalDay;
  lastQueue = new Set(state.queue.map(c => c.uid));
}

function render() {
  document.body.dataset.back=String(meta.backStyle||0);
  document.body.classList.toggle("calm-ui",!!meta.quietFx);
  const live=state && uiScreen==='play' && !animating && state.phase==='market' && !reportScreen ? state:null;
  document.body.classList.toggle("raid-live",!!live && Campaign.encounter(live).required);
  if(live && !document.querySelector("dialog[open]")) flashRun(live);
  syncMusic();
  enterScene(uiScreen === 'title' || !state ? 'title' : reportScreen ? 'report' : state.phase);
  try {
    if (uiScreen === 'title' || !state) {
      app.classList.remove('is-play');
      renderTitle();
    } else {
      app.classList.add('is-play');
      const openingDeck = deckViewTab && !app.querySelector('.deck-inside');
      const oldOffers = app.querySelector('[data-act="pick-draft"]');
      const draftScroll = oldOffers?.closest('.am-inside').scrollTop;
      const inShop=app.querySelector('.supply-toggle')?.open;
      renderGame();
      if (openingDeck) app.querySelector('.chart-zone')?.scrollIntoView({block:'start'});
      const offers = app.querySelector('[data-act="pick-draft"]')?.closest('.am-inside');
      if (offers && oldOffers) {
        const fold=offers.querySelector('.supply-toggle');
        if(fold)fold.open=!!inShop;
        offers.scrollTop = draftScroll;
      }
      else offers?.classList.add('dealing-offers');
      dealQueue();
    }
  } catch (err) {
    console.error('[Insider Trading] render error, recovering to title:', err);
    animating = false;
    animTicks = [];
    animIdx = -1;
    state = null;
    meta.run = null;
    uiScreen = 'title';
    try { saveApi.save(meta); } catch {}
    app.classList.remove('is-play');
    renderTitle();
    showToast('이전 화면 상태를 초기화해 복구했습니다.');
  }
}

function renderTitle() {
  lastQueue.clear();
  const ch = CHARS_BY_ID[selChar] || CHARACTERS[0];
  const diff = DIFFS_BY_ID[selDiff] || DIFFICULTIES[0];
  const fsOn = isFullscreen();
  const canResume = state && state.phase !== 'gameover';
  app.innerHTML = `
    <div class="title-wrap">
      <div class="topbar">
        <div class="topbar-left">
          <a class="brand-link" href="index.html">← 보드게임 선택</a>
          <span style="font-size:12px;color:var(--muted)">v50 · 기록: ${meta.wins}승 / ${meta.runsPlayed}전 · 최고 ${meta.bestWeek}주차</span>
        </div>
        <div class="topbar-right">
          <button class="pill-btn ${meta.landscape ? 'active' : ''}" data-act="toggle-landscape">↔ 가로모드</button>
          <button class="pill-btn ${fsOn ? 'active' : ''}" data-act="toggle-fs">⛶ 전체화면</button>
          <button class="pill-btn ${meta.bgmMuted ? '' : 'active'}" data-act="toggle-bgm">${meta.bgmMuted ? 'BGM X' : '♪ BGM'}</button>
          <button class="pill-btn" data-act="open-options">⚙ 옵션</button>
          <button class="pill-btn" data-act="open-codex">도감</button>
          <button class="pill-btn" data-act="open-records">기록 ★${Object.keys(meta.rareFinds || {}).length}/3</button>
          <button class="pill-btn" data-act="open-help">튜토리얼</button>
          ${canResume ? `<button class="pill-btn" style="border-color:var(--red);color:var(--red)" data-act="reset-save">초기화</button>` : ''}
          <button class="pill-btn" data-act="toggle-mute">${meta.muted ? '🔇' : '🔊'}</button>
        </div>
      </div>

      <div class="hero-banner">
        <div class="hero-art exchange-poster" role="img" aria-label="황금 황소와 내부자"><i></i></div>
        <div class="hero-copy">
          <h1 class="exchange-logo"><b>INSIDER</b> TRADING</h1>
          <p>주식 차트를 카드로 조작해 매주 금요일 목표 금액을 달성하는 네온 CRT 덱빌딩 로그라이크.<br>
          같은 타입을 이어 콤보를 만들고, 종가를 예측해 거래하세요.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <button class="btn-trade" style="min-height:42px;padding:6px 20px;font-size:14px" data-act="start-run">▶ 새 런 시작 (${esc(ch.ko)} · ${esc(diff.ko)})</button>
            ${canResume ? `<button class="btn-primary" data-act="resume-run">이어하기 (${state.week}주차 ${((meta.lang || 'ko') === 'en' ? DAY_NAMES : DAY_NAMES_KO)[(state.dayInWeek-1)%5]} · ${formatMoney(state.balance)})</button>` : ''}
            <button class="pill-btn" data-act="daily-seed">오늘의 시드</button>
            <input id="seed-input" type="text" placeholder="시드 (비우면 랜덤)" value="${esc(seedInput)}" style="background:#040a07;color:var(--neon);border:1.5px solid var(--neon-dim);border-radius:4px;padding:8px 10px;min-height:40px;width:155px;font-family:var(--mono)">
            ${questLine(todaySeed().replaceAll('-',''))}
          </div>
          ${coronation(selChar)}
        </div>
      </div>

      <div class="am-box">
        <div class="sec-bar"><span class="pipe">난이도 선택 (8단계)</span><span style="font-size:11px;color:var(--muted)">${esc(diff.desc)}</span></div>
        <div class="diff-row">
          ${DIFFICULTIES.map((d,i) => `
            <button class="diff-btn ${d.id === selDiff ? 'selected' : ''}" data-act="sel-diff" data-id="${d.id}" aria-pressed="${d.id === selDiff}">
              ${stake(i, clearCount(selChar,d.id))}
              ${esc(d.ko)} <small style="opacity:0.75">(${d.weeks}주)</small>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="am-box roster-panel">
        <div class="sec-bar"><span class="pipe">트레이더 선택</span><span>10인 + 샌드박스</span></div>
        <div class="char-grid">
          ${CHARACTERS.map(c => `<button class="char-card ${c.id === selChar ? 'selected' : ''}" data-act="sel-char" data-id="${c.id}" aria-pressed="${c.id === selChar}" title="${esc(c.passiveName)}">
            ${face(c.id)}<b>${esc(c.ko)}</b><small>${clearCount(c.id,selDiff) ? '★ '+clearCount(c.id,selDiff)+'회' : c.badge}</small>
          </button>`).join('')}
        </div>
        <div class="trader-profile" aria-live="polite">${spotlight(ch.id)}<div><b>${esc(ch.ko)} · ${esc(ch.passiveName)}</b>
          <p>${esc(ch.passiveDesc)}</p><small>${ch.startTypes.map(t=>TYPES[t]?.ko || t).join(' · ')} · 시작 ${ch.startTokens ?? 5}T</small></div></div>
      </div>
    </div>
  `;
}

function renderPillTray() {
  const slots = Math.max(2, state.maxPillSlots || 2);
  return Array.from({ length: slots }, (_, idx) => {
    const pid = state.pills[idx];
    if (!pid) return `<div class="pill-slot empty" title="빈 알약 슬롯">💊</div>`;
    const p = PILLS_BY_ID[pid];
    return `<button class="pill-slot" data-act="inspect-pill" data-idx="${idx}" ${animating ? 'disabled' : ''} title="${esc(p?.ko)}: ${esc(p?.desc)}">
      ${pillSpr(pid)}
      <span class="p-act">사용</span>
    </button>`;
  }).join('');
}

function renderGame() {
  const ch = CHARS_BY_ID[state.characterId] || CHARACTERS[0];
  const diff = DIFFS_BY_ID[state.difficultyId] || DIFFICULTIES[0];
  const target = getWeeklyTarget(state);
  const progress = Math.min(100, Math.round((state.balance / Math.max(1, target)) * 100));
  const buff = getEffectiveBuff(state);
  const interest = calcDailyInterest(state);
  const maxInt = getMaxInterest(state);
  const ev = state.eventId ? EVENTS_BY_ID[state.eventId] : null;
  const { comboMask, comboCount } = detectCombos(state, state.queue);
  const displayPrice = animating ? animPrice : state.price;
  const estShares = Math.floor((state.balance + (state.perks.find(p => p.id === 'risk_taker')?.stacks || 0) * 1000) / Math.max(0.0001, state.price));
  const activeShares = animating
    ? (animShares !== null ? animShares : (state.lastReport?.shares || 0))
    : (state.shares > 0 ? state.shares : 0);
  const displayBalance = animating && animBalance !== null ? animBalance : state.balance;
  const displayTokens = animating && animTokens !== null ? animTokens : state.tokens;
  const planning = !animating && state.phase === 'market';
  const readyPlay = planning && rareCandidates(state).find(id=>id && state.rareBook?.[id]!==state.week);
  const mv = (planning ? estShares : activeShares) * displayPrice;
  const priceDelta = animating || state.phase === 'market'
    ? (state.openPrice > 0 ? ((displayPrice - state.openPrice) / state.openPrice) * 100 : 0)
    : (state.lastReport?.startPrice > 0
      ? ((state.lastReport.closePrice - state.lastReport.startPrice) / state.lastReport.startPrice) * 100
      : (Number.isFinite(state.lastReport?.pctReturn) ? state.lastReport.pctReturn : 0));
  const balDiff = animating && animBalanceDiff
    ? animBalanceDiff
    : (!animating && (reportScreen || state.phase === 'aftermarket') && lastDayProfitDiff ? lastDayProfitDiff : null);
  const fsOn = isFullscreen();
  const moveCost = getActionCost(state, 'move');
  const discCost = getActionCost(state, 'discard');
  const upgCost  = getActionCost(state, 'upgrade');
  const skipTok  = getSkipReward(state);
  const allowShort = canShortSell(state);
  const allowSkip  = canSkipDay(state);
  const selInst = (selectedSlot >= 0 && selectedSlot < state.queue.length) ? state.queue[selectedSlot] : null;
  const selDef  = selInst ? CARDS_BY_ID[selInst.cardId] : null;

  const t = L();
  const isChartMode = animating || state.phase === 'market' || reportScreen;
  let topPanelTitle = t.chart;
  let topPanelBody = '';
  if (deckViewTab && !animating) {
    topPanelTitle = deckViewTab === 'all' ? '전체 덱' : (deckViewTab === 'remain' ? '남은 카드' : '대기열 카드');
    topPanelBody = renderDeckInside();
  } else if (isChartMode) {
    topPanelBody = `
      <div class="chart-wrap ${animFlash}">
        <canvas id="chart-canvas"></canvas>
        ${animPop ? `<div class="chart-pop ${animPop.cls}" data-pop-id="${animPop.id}">${esc(animPop.text)}</div>` : ''}
      </div>
      <div class="chart-status">
        <span>${esc(diff.ko)}</span>
        ${!animating && !reportScreen && state.phase==='market' ? '<b class="plan">'+esc(planLabel())+'</b>' : '<span class="mid">'+esc(animLog)+'</span>'}
        ${readyPlay ? '<button class="rare-ready" data-act="rare-book">★ '+RARE_PLAYS[readyPlay][0]+'</button>' : '<span>'+esc(ch.ko)+'</span>'}
      </div>
    `;
  } else if (state.phase === 'aftermarket') {
    topPanelTitle = t.after;
    topPanelBody = renderAftermarketInside();
  } else if (state.phase === 'connection') {
    topPanelTitle = '새 인맥';
    topPanelBody = renderConnectionInside();
  } else {
    topPanelTitle = state.phase === 'gameover' ? '게임 오버' : (state.phase === 'victory' ? '승리' : '주차 통과');
    topPanelBody = renderWeekEndInside();
  }

  const dayStr = t.dayName(state.dayInWeek - 1);
  const dTotal = state.endless ? '∞' : state.totalWeeks * 5;
  const wTotal = state.endless ? '∞' : state.totalWeeks;

  const canResume = state && state.phase !== 'gameover';
  app.innerHTML = `
    <div class="crt-frame ${planning&&!deckViewTab&&!reportScreen?"planning":""} ${animCrtGlitch}">
      <div class="crt-body">
        <!-- LEFT / MAIN: UNIFIED HEADER + CHART/AFTERMARKET + ASSETS + QUEUED CARDS -->
        <div class="crt-main${isChartMode ? '' : ' is-panel-mode'}">
          <!-- ZONE A -->
          <section class="chart-zone">
            <div class="sec-bar">
              <div class="chart-head-left">
                <button class="hdr-btn" data-act="go-title">${t.menu}</button>
                <button class="hdr-btn opt" data-act="open-options">${t.opt}</button>
                <button class="hdr-btn dispatch" data-act="bulletin" aria-label="시장 소식">${marketArt(ev)} 소식</button>
                ${planning && !deckViewTab ? bossChip(state) : '<span class="pipe">'+topPanelTitle+'</span>'}
              </div>
              <div class="chart-head-right">
                <span class="hdr-chip">${dayStr} · ${t.dayTag(state.totalDay, dTotal, state.week, wTotal)}</span>
                <span class="hdr-chip tok ${animTokenDiff ? 'cash-hit' : ''}">● ${displayTokens}T<small>+${interest}/${maxInt}</small>${animTokenDiff ? `<span class="diff-badge tok">${esc(animTokenDiff)}</span>` : ''}</span>
                <div class="pill-tray" aria-label="보유 알약">${renderPillTray()}</div>
              </div>
            </div>
            <div class="chart-box">${topPanelBody}</div>
          </section>

          <!-- ZONE B: ASSETS -->
          <section class="assets-zone">
            <div class="sec-bar"><span class="pipe">${planning?'현금 '+formatMoney(state.balance):t.assets}</span>${planning?'<span class="mini-goal" style="--quota:'+progress+'%">목표 '+formatMoney(target)+' · '+progress+'%</span>':''}<span style="font-size:10.5px;color:var(--muted)">BUFF <b style="color:var(--neon)">${buff.toFixed(2)}×</b>${comboCount > 0 ? `<span class="extra-combo"> · <b style="color:var(--gold)">COMBO ×${comboCount}</b></span>` : ''}</span></div>
            <div class="assets-grid">
              <div class="assets-left">
                <div class="asset-bar price ${animating && animLiveCandle ? (animLiveCandle.close>animLiveCandle.open ? 'quote-rise' : animLiveCandle.close<animLiveCandle.open ? 'quote-fall' : '') : ''}">
                  <span>${t.price}</span>
                  <span>${formatPrice(displayPrice)} <small style="color:${priceDelta >= 0 ? '#86efac' : '#ff99a0'}">(${priceDelta >= 0 ? '+' : ''}${priceDelta.toFixed(1)}%)</small></span>
                </div>
                <div class="asset-bar shares">
                  <span>${planning ? '매수 가능' : reportScreen ? '거래 수량' : t.shares}</span>
                  <span>${(planning ? estShares : activeShares).toLocaleString()}주</span>
                </div>
              </div>
              <div class="mv-box ${animMvPulse}">
                <span class="mv-tag">${planning ? '매수 금액' : reportScreen ? '종가 평가' : t.mv}</span>
                <div class="mv-num">
                  <b>${formatMoney(mv)}</b>
                  <span>(${priceDelta >= 0 ? '+' : ''}${priceDelta.toFixed(2)}%)</span>
                </div>
              </div>
            </div>
          </section>

          <!-- ZONE C: REPORT (in place of bull/bear cards after day close) OR QUEUED CARDS -->
          ${reportScreen && !animating ? `
          <section class="queue-zone report-zone">
            <div class="sec-bar"><span class="pipe">보고서</span><span style="font-size:10.5px;color:var(--muted)">확인 후 [다음 →]</span></div>
            ${renderReportInside()}
          </section>
          ` : isChartMode ? `
          <section class="queue-zone">
            <div class="sec-bar">
              <span class="pipe">${t.queue} (${state.queue.length}) ${buff > 1 ? `<span class="buff-chip">강화 +${(buff - 1).toFixed(2)}×</span>` : ''} ${getComboProgressText(state, comboCount)}</span>
              <div class="q-btns">
                ${ch.hasUpgrade ? `<button class="btn-upg" data-act="upgrade-card" ${!selInst || animating ? 'disabled' : ''}>강화${selInst?" "+(1+(selInst.bonusTriggers||0))+"→"+(2+(selInst.bonusTriggers||0))+"회":""} (${upgCost ? `-${upgCost}` : '0'})</button>` : ''}
                ${ch.hasRot ? `<button class="btn-rot" data-act="rot-card" ${!selInst || animating ? 'disabled' : ''}>부패 +2T</button>` : ''}
                <button class="btn-move" data-act="move-left"  ${!selInst || selectedSlot <= 0 || animating ? 'disabled' : ''}>← ${t.move} (${moveCost ? `-${moveCost}` : '0'})</button>
                <button class="btn-move" data-act="move-right" ${!selInst || selectedSlot >= state.queue.length - 1 || animating ? 'disabled' : ''}>${t.move} → (${moveCost ? `-${moveCost}` : '0'})</button>
                <button class="btn-disc" data-act="discard-card" ${!selInst || animating ? 'disabled' : ''}>${t.discard} (${discCost ? `-${discCost}` : '0'})</button>
              </div>
            </div>
            <div class="queue-row" style="--queue-size:${Math.max(10,state.queue.length)}">
              ${state.queue.map((inst, i) => {
                const def = CARDS_BY_ID[inst.cardId] || CARDS[0];
                const badge = cardShortBadge(def, inst);
                const trig = 1 + (inst.bonusTriggers || 0) + (comboMask[i] ? 1 : 0);
                const usesLeft = def.maxUses ? Math.max(0, def.maxUses - (inst.uses || 0)) : null;
                const isTickActive = animating && !animSweepOut && animTicks[animIdx]?.slot === i;
                const tiltCls = isTickActive ? (animTiltIdx % 2 === 0 ? 'tilt-l' : 'tilt-r') : '';
                const comboFlashCls = (animComboFlash && comboMask[i]) ? 'combo-flash' : '';
                const deletedCls = (animating && animDeletedSlots.has(i)) ? 'card-deleted' : '';
                const sweepCls = animSweepOut ? 'sweep-out' : '';
                return `
                  <div class="q-card rank-${cardRank(def.id)} ${inst.bonusTriggers?"up-etch":""} ${def.color} ${def.rarity === 'rare' ? 'rarity-rare' : ''} ${comboMask[i] ? 'combo' : ''} ${selectedSlot === i ? 'selected' : ''} ${isTickActive ? 'active-tick ' + tiltCls : ''} ${comboFlashCls} ${deletedCls} ${sweepCls}"
                       style="${animSweepOut ? `--sweep-delay:${i * 22}ms` : ''}"
                       role="button" tabindex="0" aria-pressed="${selectedSlot===i}" draggable="true" data-act="select-slot" data-idx="${i}" title="${esc(def.ko)}: ${esc(def.desc)}">
                    <span class="q-num">${i + 1}</span>
                    ${inst.locked ? `<span class="q-lock">🔒</span>` : (usesLeft !== null ? `<span class="q-uses">${usesLeft}회</span>` : '')}
                    <div class="q-name">${esc(def.ko)}</div>
                    ${printArt(def.id)}
                    <div class="q-pct">${esc(badge)}</div>
                    ${trig > 1 ? `<div class="q-trig">⚡×${trig}</div>` : ''}
                  </div>
                `;
              }).join('')}
              ${animCardPops.map(p => {
                const qLen = Math.max(1, state.queue.length);
                const leftPct = ((p.slot + 0.5) / qLen) * 100;
                return `<div class="q-card-pop ${p.cls}" style="left:${leftPct.toFixed(2)}%" data-cpop="${p.id}">${esc(p.text)}</div>`;
              }).join('')}
              ${animComboBanner ? `<div class="queue-combo-banner">${comboMask.filter(Boolean).length}장 콤보 <b>+1회</b></div>` : ''}
            </div>
            <div class="card-detail-bar ${selDef ? 'has-sel' : ''}">
              ${selDef ? `${zoomButton(selDef)}<b style="color:${TYPES[selDef.type]?.color || 'var(--neon)'}">[${esc(TYPES[selDef.type]?.ko)}] ${esc(selDef.ko)}</b> — ${cardDetail(selDef, selInst)}` : t.queueHint}
            </div>
          </section>` : ''}
        </div>

        <!-- ZONE D: RIGHT SIDEBAR (PERKS -> TARGET -> BALANCE -> VIEW DECK -> TRADE/SKIP) -->
        <aside class="crt-right">
          <div class="sec-bar"><span class="pipe">${t.perks} (${state.perks.length + 1}/${state.maxPerkSlots || 10})</span></div>
          <div class="perk-grid">
            <button class="perk-slot passive" data-act="inspect-passive" title="${esc(ch.passiveDesc)}">
              ${perkSpr({ id: 'passive', cursed: false })}
              <span class="perk-stack" style="color:var(--neon)">${esc(ch.badge)}</span>
            </button>
            ${Array.from({ length: (state.maxPerkSlots || 10) - 1 }, (_, i) => {
              const pk = state.perks[i];
              if (!pk) return `<div class="perk-slot"></div>`;
              const def = PERKS_BY_ID[pk.id];
              return `<button class="perk-slot ${def?.cursed ? 'cursed' : 'filled'}" data-act="inspect-perk" data-id="${pk.id}" title="${esc(def?.ko)}: ${esc(def?.desc)}">
                ${perkSpr(def)}
                <span class="perk-mini">${esc(perkShortLabel(def))}</span>
                ${pk.stacks > 1 ? `<span class="perk-stack">×${pk.stacks}</span>` : ''}
              </button>`;
            }).join('')}
          </div>

          <div class="sec-bar red"><span class="pipe">${t.target}</span><span>${progress}%</span></div>
          <div class="target-box">
            <div class="big">${formatMoney(target)}</div>
            <div class="sub">${t.targetSub}</div>
            <div class="quota-bar"><div class="quota-fill" style="width:${progress}%"></div></div>
          </div>

          <div class="sec-bar"><span class="pipe">${t.balance}</span></div>
          <div class="balance-box ${animating && animBalanceDiff ? 'cash-hit' : ''}">
            <div class="big">${formatMoney(displayBalance)}${balDiff ? `<span class="diff-badge ${balDiff.cls}">${esc(balDiff.text)}</span>` : ''}</div>
            <div class="sub"><span>${t.avail}</span><span>${esc(state.seed)}</span></div>
          </div>

          ${ev ? `<button class="event-chip" data-act="bulletin">${marketArt(ev)}<span><b>${esc(ev.ko)}</b><br>${esc(ev.desc)}</span></button>` : ''}

          <div class="deck-strip">
            <button data-act="cycle-deck-prev" title="이전 덱 보기">◀</button>
            <button data-act="open-deck">${deckViewTab === 'remain' ? '남은 카드' : (deckViewTab === 'queue' ? '대기열' : t.viewDeck)} (${state.deck.length})</button>
            <button data-act="cycle-deck-next" title="다음 덱 보기">▶</button>
            <button data-act="cycle-speed" title="배속">${meta.speed}×</button>
          </div>

          ${reportScreen ? `
            <div class="trade-pair" style="grid-template-columns:1fr">
              <button class="btn-trade" data-act="close-report">다음 →<small>애프터마켓</small></button>
            </div>
          ` : isChartMode ? `
            <div class="trade-pair">
              <button class="btn-trade" data-act="exec-trade" ${animating || estShares <= 0 ? 'disabled' : ''}>
                ${t.trade}<small>${estShares > 0 ? ((meta.lang || 'ko') === 'en' ? '+0 TOKEN' : '+0 토큰') : '건너뛰기로 주가 조정'}</small>
              </button>
              <button class="btn-skip" data-act="exec-skip" ${animating || !allowSkip ? 'disabled' : ''}>
                ${t.skip}<small>+${skipTok} ${(meta.lang || 'ko') === 'en' ? 'TOKENS' : '토큰'}</small>
              </button>
            </div>
            ${allowShort ? `<button class="btn-short" data-act="exec-short" ${animating ? 'disabled' : ''}>${t.short}</button>` : ''}
          ` : `
            <div class="trade-pair" style="grid-template-columns:1fr">
              ${state.phase === 'aftermarket' ? `<button class="btn-trade" data-act="finish-am" ${canFinishAftermarket(state) ? '' : 'disabled'}>${t.start}<small>${canFinishAftermarket(state) ? '선택 완료' : (state.perkChoices ? '특전 선택/스킵 필요' : '레드+그린 선택 필요')}</small></button>` : ''}
              ${state.phase === 'week_summary' ? `<button class="btn-trade" data-act="next-week">다음 주차 →</button>` : ''}
              ${state.phase === 'victory' ? `<button class="btn-trade" data-act="enter-endless">무한 모드 →</button>` : ''}
              ${state.phase === 'gameover' ? `<button class="btn-skip" data-act="go-title">새 런 시작</button>` : ''}
            </div>
          `}
        </aside>
      </div>
    </div>
  `;

  if (isChartMode && !deckViewTab) {
    const canvas = document.getElementById('chart-canvas');
    if (canvas) {
      const renderedTicks = animTicks.length
        ? [...animTicks.slice(0, Math.max(0, animIdx)), ...(animLiveCandle ? [animLiveCandle] : [])]
        : (state.lastReport?.ticks || []);
      renderCandlestickChart(canvas, {
        openPrice: reportScreen && state.lastReport?.startPrice ? state.lastReport.startPrice : state.openPrice,
        currentPrice: displayPrice,
        ticks: renderedTicks,
        priceHistory: state.priceHistory,
        activeIndex: animating ? animIdx : -1,
        mode: state.lastReport?.mode || 'trade',
      });
    }
  }

  renderTutorialOverlay();
}

function animateReportCounter(rep) {
  const el = document.getElementById('report-hero-num');
  if (!el || !rep || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.closest('.report-inside').classList.add('settling');
  const isSkip = rep.mode === 'skip';
  const target = isSkip ? Number(rep.skipReward || 0) : Number(rep.profit || 0);
  const start = performance.now();
  const dur = 520;
  const step = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    const cur = t === 1 ? target : Math.round(target * eased);
    if (isSkip) {
      el.textContent = `+${cur} 토큰`;
    } else {
      const sign = cur > 0 ? '+' : (cur < 0 ? '-' : (target < 0 ? '-' : '+'));
      el.textContent = `${sign}${formatMoney(Math.abs(cur))}`;
    }
    if (t < 1 && reportScreen) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderReportInside() {
  const rep = state.lastReport || {};
  const isSkip = rep.mode === 'skip';
  const profit = Number(rep.profit || 0);
  const pSign = profit >= 0 ? '+' : '';
  const skipTok = Number.isFinite(rep.skipReward) ? rep.skipReward : getSkipReward(state);
  const intEarned = Number(rep.interestEarned || 0);
  const maxInt = getMaxInterest(state);
  const completedDayInWeek = Math.max(1, Math.min(5, (state.dayInWeek || 2) - 1));
  const fillPct = Math.round((completedDayInWeek / 5) * 100);
  const days = ['월', '화', '수', '목', '금'];
  const heroCls = isSkip ? 'tok' : (profit >= 0 ? 'up' : 'down');
  const heroLabel = isSkip
    ? `${Math.max(1, state.totalDay - 1)}일차 건너뛰기 완료!`
    : (rep.mode === 'short' ? `${Math.max(1, state.totalDay - 1)}일차 공매도 정산` : `${Math.max(1, state.totalDay - 1)}일차 거래 정산`);
  const startBal = Number(rep.startBalance ?? state.balance);
  const endBal = Number(rep.endBalance ?? state.balance);
  const startPrice = Number(rep.startPrice ?? state.openPrice);
  const closePrice = Number(rep.closePrice ?? state.price);
  const pricePct = startPrice > 0 ? ((closePrice - startPrice) / startPrice) * 100 : 0;
  const priceSign = pricePct >= 0 ? '+' : '';
  const heroFinal = isSkip
    ? `+${skipTok} 토큰`
    : `${profit >= 0 ? '+' : '-'}${formatMoney(Math.abs(profit))}`;
  return `
    <div class="report-inside report-compact">
      <div class="report-hero ${heroCls}">
        ${rep.rarePlay ? rareResult(rep.rarePlay) : '<span class="report-hero-label">'+heroLabel+'</span>'}
        <strong class="report-hero-num" id="report-hero-num">${heroFinal}</strong>
        <span class="report-hero-sub">
          ${isSkip
            ? `주가 ${formatPrice(startPrice)} → ${formatPrice(closePrice)} (${priceSign}${pricePct.toFixed(1)}%)`
            : `수익률 ${pSign}${rep.pctReturn || 0}% · 잔고 ${formatMoney(startBal)} → ${formatMoney(endBal)}`}
        </span>
      </div>
      <div class="report-side">
        ${rep.limited?'<b>일일 기본 수익 상한 도달</b>':''}${campaignResult(rep.campaign)}${contributionTable(rep.attribution)}
        <div class="report-row">
          <span>토큰 이자 (5T당 +1, 최대 ${maxInt}):</span>
          <span class="r-val">+${intEarned} 토큰</span>
        </div>
        <div class="week-prog">
          <div class="week-prog-labels">
            ${days.map((d, i) => {
              const cls = i + 1 === completedDayInWeek ? 'now' : (i + 1 < completedDayInWeek ? 'done' : '');
              return `<span class="${cls}">${d}</span>`;
            }).join('')}
          </div>
          <div class="week-prog-track"><div class="week-prog-fill" style="width:${fillPct}%"></div></div>
        </div>
      </div>
    </div>
  `;
}

function renderDeckInside() {
  const qUids = new Set(state.queue.map(q => q.uid));
  const list = deckViewTab === 'queue'
    ? state.queue
    : (deckViewTab === 'remain' ? state.deck.filter(d => !qUids.has(d.uid)) : state.deck);
  const remainCnt = state.deck.filter(d => !qUids.has(d.uid)).length;
  const inspected = list.find(inst => String(inst.uid) === deckInspectId);
  const selDef = inspected && CARDS_BY_ID[inspected.cardId];
  return `
    <div class="deck-inside">
      <div class="deck-inside-head">
        <div class="deck-tabs">
          <button class="deck-tab ${deckViewTab === 'all' ? 'active' : ''}" data-act="set-deck-tab" data-tab="all">전체 덱 (${state.deck.length})</button>
          <button class="deck-tab ${deckViewTab === 'remain' ? 'active' : ''}" data-act="set-deck-tab" data-tab="remain">남은 카드 (${remainCnt})</button>
          <button class="deck-tab ${deckViewTab === 'queue' ? 'active' : ''}" data-act="set-deck-tab" data-tab="queue">대기열 (${state.queue.length})</button>
        </div>
        <button class="deck-close-btn" data-act="close-deck">✕</button>
      </div>
      <div class="deck-grid"><button class="jr-btn" style="grid-column:1/-1" data-act="analysis">▥ 덱 분석 · 전설 경로</button>
        ${list.map(inst => {
          const def = CARDS_BY_ID[inst.cardId] || CARDS[0];
          const badge = cardShortBadge(def, inst);
          const usesLeft = def.maxUses ? Math.max(0, def.maxUses - (inst.uses || 0)) : null;
          return `<button class="deck-tile ${def.color} ${inst === inspected ? 'selected' : ''}" data-act="inspect-deck-card" data-id="${inst.uid}" title="${esc(def.desc)}">
            ${usesLeft !== null ? `<span class="q-uses">${usesLeft}회</span>` : ''}
            ${printArt(def.id)}
            <span class="dt-name">${esc(def.ko)}</span>
            <span class="dt-pct">${esc(badge)}</span>
          </button>`;
        }).join('')}
      </div>
      <div class="deck-inside-info">
        ${selDef ? `${zoomButton(selDef)}<b style="color:${TYPES[selDef.type]?.color || 'var(--neon)'}">[${esc(TYPES[selDef.type]?.ko)}] ${esc(selDef.ko)}</b> — ${cardDetail(selDef, inspected)}` : '카드를 탭하면 상세 효과를 확인할 수 있습니다.'}
      </div>
    </div>
  `;
}

function renderAftermarketInside() {
  const rep = state.lastReport || {};
  const d = state.draft;
  const s = state.shop;
  const ready = canFinishAftermarket(state);
  const isEn = (meta.lang || 'ko') === 'en';
  if (state.perkChoices) {
    return `
      <div class="am-inside">
        <div class="am-head-strip" style="background:#7c560b">
          <span>🎁 ${isEn ? 'MYSTERY PERK BOX — PICK 1' : '특전 상자 — 1개 선택'}</span>
          <button class="foot-btn" data-act="skip-perk">${isEn ? 'SKIP (+REFUND)' : '건너뛰기 (+환급)'}</button>
        </div>
        <div class="draft-cards">
          ${state.perkChoices.map((pid, idx) => {
            const p = PERKS_BY_ID[pid];
            const rarKo = p.cursed ? '저주' : ({ common: '일반', uncommon: '고급', rare: '희귀' }[p.rarity] || '특전');
            return `<button class="d-card perk-choice-card ${p.cursed ? 'is-cursed' : ''}" style="border-color:${p.cursed ? 'var(--purple)' : 'var(--gold)'}" data-act="pick-perk" data-idx="${idx}">
              ${perkSpr(p)}
              <span class="perk-choice-rarity ${p.cursed ? 'cursed' : ''}">${rarKo}</span>
              <b style="color:${p.cursed ? 'var(--purple)' : 'var(--gold)'};font-size:15px">${esc(p.ko)}</b>
              <span class="perk-choice-desc">${esc(p.desc)}</span>
            </button>`;
          }).join('')}
        </div>
      </div>
    `;
  }
  return `
    <div class="am-inside">
      <div class="am-head-strip">
        <span>${isEn ? `CHOOSE NEW CARDS (${d.optional ? 'OPTIONAL' : '1 RED + 1 GREEN'})` : `새 카드 선택 · ${d.optional ? '선택 가능' : '레드·그린 각 1장'}`}</span>
        <span style="font-size:11px">정산 ${(rep.profit || 0) >= 0 ? '+' : ''}${formatMoney(rep.profit || 0)}</span>
      </div>
      <div class="draft-hint">${d.optional && state.eventId!=='choices_matter' ? '미선택 색마다 목표 +22% · 다음 상자부터 +2T' :
        '최근 8장 · 같은 타입 1장 ×1.5 / 3장 ×1.75 / 5장 ×2'}
        ${[...d.red,...d.green].some(o=>o.picked)?draftFit(d):[...new Set(state.recentTypes)].map(t=>TYPES[t].ko+' '+state.recentTypes.filter(x=>x===t).length).join(' · ')}</div>
      <div class="draft-row">
        <div class="draft-box red">
          <div style="font-size:9.5px;font-weight:900;color:#ff99a0">${isEn ? `CHOOSE ONE NEGATIVE (${d.pickedRed}/${d.maxEach})` : `레드 카드 1장 선택 (${d.pickedRed}/${d.maxEach})`}</div>
          <div class="draft-cards">${d.red.map((o, i) => renderOfferCard(o, 'red', i)).join('')}</div>
        </div>
        <div class="draft-box green">
          <div style="font-size:9.5px;font-weight:900;color:#86efac">${isEn ? `CHOOSE ONE POSITIVE (${d.pickedGreen}/${d.maxEach})` : `그린 카드 1장 선택 (${d.pickedGreen}/${d.maxEach})`}</div>
          <div class="draft-cards">${d.green.map((o, i) => renderOfferCard(o, 'green', i)).join('')}</div>
        </div>
        <div class="draft-side">
          <button class="btn-reroll" data-act="reroll-draft" ${state.tokens < d.rerollCost ? 'disabled' : ''}>↻ ${isEn ? 'REROLL' : '리롤'}<br><small>-${d.rerollCost} ${isEn ? 'TOKENS' : '토큰'}</small></button>
          <span class="draft-status">${ready ? '✓ 선택 완료' : '레드 '+d.pickedRed+' · 그린 '+d.pickedGreen}</span>
        </div>
      </div>
      <details class="supply-toggle" open><summary class="market-art"><b>장 마감 상점</b><span>잔여 ${state.tokens}T</span></summary>
      <div class="shop-strip">
        ${s.pills.map((item, i) => {
          const p = PILLS_BY_ID[item.pillId];
          return `<button class="shop-item" data-act="buy-pill" data-idx="${i}" ${item.bought || state.tokens < item.price || state.pills.length >= state.maxPillSlots ? 'disabled' : ''}>
            ${pillSpr(item.pillId)}
            <div class="shop-copy"><b>${esc(p.ko)}</b><div class="shop-desc">${esc(p.desc)}</div>${item.bought?"":"<small>"+(state.pills.length>=state.maxPillSlots?"알약 칸 가득 참":state.tokens<item.price?(item.price-state.tokens)+"T 부족":"구매 후 "+(state.tokens-item.price)+"T")+"</small>"}</div>
            <b style="color:var(--gold)">${item.bought ? '✓' : `${item.price}T`}</b>
          </button>`;
        }).join('')}
        <button class="shop-item perk" data-act="open-perk-box" ${s.perkBox.opened || state.tokens < s.perkBox.price ? 'disabled' : ''}>
          ${perkSpr({ id: 'box', cursed: false })}
          <div class="shop-copy"><b style="color:var(--gold)">특전 상자 · 3택 1</b><div class="shop-desc">선택 포기 시 ${Math.max(4, Math.floor(s.perkBox.price*0.52))}T 환급</div>${s.perkBox.opened?"":`<small>${state.tokens<s.perkBox.price?(s.perkBox.price-state.tokens)+"T 부족":"구매 후 "+(state.tokens-s.perkBox.price)+"T"}</small>`}</div>
          <b style="color:var(--gold)">${s.perkBox.opened ? '✓' : `${s.perkBox.price}T`}</b>
        </button>
      </div></details>
    </div>
  `;
}

function draftFit(d){
  const picked=[...d.red,...d.green].filter(o=>o.picked).map(o=>cardInfo(o.cardId).type);
  return [...new Set(picked)].map(type=>{
    const n=deckIds(state).filter(id=>cardInfo(id).type===type).length;
    return familyName(type)+' '+n+'→'+(n+picked.filter(x=>x===type).length)+'장';
  }).join(' · ');
}
function renderOfferCard(o, side, idx) {
  const def = CARDS_BY_ID[o.cardId];
  const badge = cardShortBadge(def, { cardId: def.id });
  return `
    <button class="d-card ${def.color} ${def.rarity === 'rare' ? 'rarity-rare' : ''} ${o.picked ? 'picked' : ''} ${o.marked ? 'marked' : ''}" aria-pressed="${!!o.picked}" data-act="pick-draft" data-side="${side}" data-idx="${idx}" title="${familyName(def.type)} · 보유 ${deckIds(state).filter(id=>cardInfo(id).type===def.type).length}장 · ${esc(def.desc)}${o.picked ? ' (다시 눌러 선택 취소)' : ''}">
      ${o.picked ? `<span class="d-picked-tag">✓ 선택됨</span>` : ''}
      ${printArt(def.id)}
      <b>${esc(def.ko)}${o.marked ? '★' : ''}</b>
      <span style="font-size:9.5px;opacity:0.95;font-family:var(--mono);font-weight:800">${esc(badge)}</span>
      ${!def.pct ? `<span style="font-size:8.5px;color:#d1fae5;line-height:1.15;word-break:keep-all">${esc(def.desc)}</span>` : ''}
    </button>
  `;
}

function renderConnectionInside() {
  const co = state.connectionOffer;
  const gift = PILLS_BY_ID[co.giftPillId];
  const canAccept = state.pills.length < state.maxPillSlots;
  const isEn = (meta.lang || 'ko') === 'en';
  const split=state.lastSplit;
  return `<div class="am-inside network">
    <header><div><strong>${isEn?'New connections':'새 인맥'}</strong> <small>${isEn?'Unlock one card type':'카드 풀에 추가할 타입 선택'}</small></div>
      <span>${pillSpr(gift.id)} ${isEn?'Gift':'선물'} · ${esc(isEn?gift.en||gift.ko:gift.ko)}</span></header>
    <div class="network-row">${co.types.map(tid=>{
      const tp=TYPES[tid], name=isEn?tp.en:tp.ko;
      return '<article class="contact" style="--accent:'+tp.color+'">'+familyArt(tid)+
        '<b>'+name+'</b><div>'+
        '<button type="button" data-act="pick-conn" data-type="'+tid+'" data-gift="1" aria-label="'+name+' · '+(isEn?'Accept gift':'선물 수락')+'" '+(canAccept?'':'disabled')+'>'+(canAccept?(isEn?'Gift':'선물'):(isEn?'Full':'가득'))+'</button>'+
        '<button type="button" data-act="pick-conn" data-type="'+tid+'" data-gift="0" aria-label="'+name+' · +10T">+10T</button></div></article>';
    }).join('')}</div>
    <footer><span>${canAccept?(isEn?'Choose the gift or 10 tokens':'선물과 10토큰 중 하나를 받으세요'):(isEn?'Pills full · Take 10 tokens':'알약 칸이 가득 찼어요 · 타입 선택 시 +10T')}</span>
    ${split?'<span>'+(isEn?'Split':'액면 분할')+' '+formatPrice(split.from)+' → '+formatPrice(split.to)+'</span>':''}</footer>
  </div>`;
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

const marketIcons = 'pickers_market choices_matter recession stampede uncertainty upturn oil_shock black_friday inefficient cursed_week holidays dull_market lockdown restructuring zero_interest demand_shock_e'.split(' ');
function marketArt(event) {
  return event ? sprite('events',marketIcons.indexOf(event.id),'bulletin-art',4,4) : printArt('the_expert');
}

function showBulletin() {
  const event = EVENTS_BY_ID[state.eventId];
  const upcoming = nextEvent(state);
  openModal('시장 소식', `<div class="news-sheet"><small>시드 · ${esc(state.seed)}</small>
    <article>${marketArt(event)}<div><small>${state.week}주차 · 이번 주</small><h3>${esc(event?.ko || '일반 장세')}</h3><p>${esc(event?.desc || '이번 주에는 특별한 시장 효과가 없습니다.')}</p></div></article>
    <article>${marketArt(upcoming)}<div><small>${state.week + 1}주차 · 예고</small><h3>${esc(upcoming.ko)}</h3><p>${esc(upcoming.desc)}</p></div></article>
  </div>`);
}

function renderWeekEndInside() {
  const ws = state.weekSummary || {};
  const isOver = state.phase === 'gameover';
  const isWin = state.phase === 'victory';
  const isEn = (meta.lang || 'ko') === 'en';
  return `
    <div class="am-inside ${isWin ? 'is-victory' : (isOver ? 'is-gameover' : '')}" style="align-items:center;justify-content:center;text-align:center">
      ${isWin || isOver ? `${endingArt(state.characterId,isWin)}` : ''}
      <h2 style="margin:0;color:${isOver ? 'var(--red)' : 'var(--neon)'};font-family:var(--mono)">
        ${isOver ? (isEn ? 'FIRED · GAME OVER' : '해고 · 게임 오버') : (isWin ? (isEn ? '🏆 TARGET CLEARED · VICTORY' : '🏆 목표 달성 · 최종 승리') : (isEn ? `✓ WEEK ${ws.week} PASSED` : `✓ ${ws.week}주차 통과`))}
      </h2>
      ${arcLine(state,isWin)}${isWin || isOver ? duelEnding(Campaign.encounter(state),isWin) : ""}
      ${isWin || isOver ? '<button class="jr-btn" data-act="recap">런 분석 · 재도전 · 저장</button>' : ''}
      ${isWin || isOver ? nextChallenge(state.rareBook) : ''}
      ${rareResult(state.lastReport?.rarePlay)}
      ${campaignResult(state.lastReport?.campaign)}
      <p style="font-size:13px;margin:4px 0">
        보유 현금 <b>${formatMoney(ws.balance ?? state.balance)}</b> / 목표 <b>${formatMoney(ws.target || 0)}</b>
        ${ws.overBonus ? ` · <span style="color:var(--gold)">초과 보너스 +${ws.overBonus}T</span>` : ''}
      </p>
      ${weeklyBoard((state.weekLedger ?? []).map(row=>({
        label: '월화수목금'[row.day-1] + ' · ' + ({trade:'거래',short:'공매도',skip:'휴식'})[row.mode] + ' · 콤보 ' + row.comboCount,
        amount: row.delta
      })), formatMoney)}
      ${isOver && ws.balance>=ws.target ? '' : isOver ? '<p>목표까지 '+formatMoney(ws.target-ws.balance)+' 부족</p>' : `
        <div class="outlook">${marketArt(nextEvent(state))}<b>${isWin?'무한 모드':'다음 주'} · ${nextEvent(state).ko} · 목표 ${formatMoney(getWeeklyTarget({...state,week:state.week+1,eventId:nextEvent(state).id}))}</b>
        <br>${esc(nextEvent(state).desc)}</div>`}
      ${!isOver && !isWin ? '<small>다음 주차를 눌러 계속하세요.</small>' : ''}
    </div>
  `;
}

function renderTutorialOverlay() {
  document.querySelectorAll('.tut-spotlight').forEach(el => el.classList.remove('tut-spotlight'));
  document.getElementById('tut-layer')?.remove();
  if (tutStep < 0 || tutStep >= TUTORIAL_STEPS.length || uiScreen !== 'play') return;
  const st = TUTORIAL_STEPS[tutStep];
  const target = document.querySelector(st.target);
  if (target) target.classList.add('tut-spotlight');

  const wrap = document.createElement('div');
  wrap.id = 'tut-layer';
  wrap.innerHTML = `
    <div class="tut-backdrop"></div>
    <div class="tut-card" role="dialog" aria-label="사수 튜토리얼">
      <div class="tut-head">${face('insider')}<span>${esc(st.title.replace(/^사수 · \d\/5 /,''))}</span><span class="tut-step">${tutStep + 1} / ${TUTORIAL_STEPS.length}</span></div>
      ${guideProgress(tutStep,TUTORIAL_STEPS.length)}<p class="tut-body">${esc(st.body)}</p>
      <div class="tut-actions">
        <button class="foot-btn" data-act="tut-skip">건너뛰기</button>
        <div style="display:flex;gap:6px">
          ${tutStep > 0 ? `<button class="foot-btn" data-act="tut-prev">← 이전</button>` : ''}
          <button class="tut-next" data-act="tut-next">${tutStep >= TUTORIAL_STEPS.length - 1 ? '시작하기 ✓' : '다음'}</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);
  if (target && !target.matches('.trade-pair')) target.scrollIntoView({block:'center'});
  placeGuide(wrap.querySelector('.tut-card'),target);
}

// --- Animated Day Execution (1:1 Insider Trading / Balatro-rhythm: Buy/Token burst, accelerating card pops, combo group strobe, sell glitch, sweep-out) ---
async function runAnimatedDay(mode) {
  if(modal.open)return;
  if (animating) return;
  audio.unlock();
  const prevPrice = state.price;
  const prevBalance = state.balance;
  const prevTokens = state.tokens;
  const preComboMask = detectCombos(state, state.queue).comboMask;
  const skipReward = mode === 'skip' ? getSkipReward(state) : 0;
  const res = executeDay(state, mode);
  if (!res.ok) {
    showToast(res.reason || '실행 불가');
    sfx.bearTick(0, false);
    return;
  }
  const rep = res.report;
  for(const tick of rep.ticks) noteUse(state,tick.cardId);
  noteClose(state,rep,state.balance,rep.profit,state.dayInWeek);
  recordRare(state, rep.rarePlay);
  Campaign.keepTrophies(meta,state,rep.campaign);
  Campaign.awardCrown(meta,state);
  app.querySelector('.chart-zone')?.scrollIntoView({block:'start',behavior:'instant'});
  animating = true;
  animTicks = rep.ticks || [];
  animIdx = -1;
  animPrice = prevPrice;
  animLiveCandle = null;
  animPop = null;
  animFlash = '';
  animMvPulse = '';
  animCardPops = [];
  animComboFlash = false;
  animComboBanner = '';
  animSweepOut = false;
  animCrtGlitch = '';
  animDeletedSlots = new Set();
  animBalance = prevBalance;
  animBalanceDiff = null;
  animTokens = prevTokens;
  animTokenDiff = null;
  animShares = 0;
  animTiltIdx = 0;
  selectedSlot = -1;
  audio.setIntense(true);

  const sleep = (ms) => new Promise(r => setTimeout(r, Math.max(12, Math.round(ms))));
  const speed = Math.max(1, meta.speed || 1);
  const pushCardPop = (slot, text, cls) => {
    const id = `${slot}-${animTiltIdx}-${Date.now()}`;
    animCardPops.push({ id, slot, text, cls });
    if (animCardPops.length > 4) animCardPops.shift();
  };

  try {
    // Phase 1: Opening Bell + Buy Countdown (TRADE/SHORT) OR Instant Token Burst (SKIP)
    sfx.bell();
    if (mode === 'skip') {
      animLog = `SKIP · 관측 보상 +${skipReward}T`;
      if (skipReward>0) animPop = {id:'skip',cls:'fill-ticket paid',text:'관측 보상 +'+skipReward+'T'};
      animTokens = prevTokens + skipReward;
      if (skipReward > 0) {
        animTokenDiff = `+${skipReward}T`;
        sfx.token();
      }
      render();
      await sleep(220 / speed);
      animTokenDiff = null;
    } else {
      const shares = rep.shares || 0;
      const spent = Math.min(prevBalance, shares * prevPrice);
      const afterBuy = Math.max(0, prevBalance - spent);
      animLog = mode === 'short' ? `SHORT ${shares.toLocaleString()}주 · 진입 중...` : `BOUGHT ${shares.toLocaleString()}주 · 매수 중...`;
      sfx.buy();
      // 2-step balance count-down into shares (matches YouTube $1,060 -> $530 -> $0 rhythm)
      animPop = {id:'open',cls:'fill-ticket spent',text:(mode==='short'?'공매도':'매수')+' · '+shares.toLocaleString()+'주 × '+formatPrice(prevPrice)};
      animShares = shares;
      animBalance = Math.round(prevBalance - spent * 0.5);
      render();
      await sleep(140 / speed);
      animBalance = Math.round(afterBuy);
      animLog = mode === 'short' ? `SHORT ${shares.toLocaleString()}주 · 개장!` : `BOUGHT ${shares.toLocaleString()}주 · 개장!`;
      render();
      await sleep(200 / speed);
    }

    animPop = null;
    // Track combo group re-trigger wave (in original game, combo strobe fires right before repeat wave!)
    const firstSeenCount = {};
    let comboBannerFired = false;
    let bullStreak = 0;
    let bearStreak = 0;
    let runningTokens = animTokens;

    for (let i = 0; i < animTicks.length; i++) {
      const tk = animTicks[i];
      const slot = Number.isInteger(tk.slot) ? tk.slot : i;
      const prevCount = firstSeenCount[slot] || 0;
      firstSeenCount[slot] = prevCount + 1;
      const isRepeat = prevCount > 0;
      const isCombo = !!tk.combo;

      // Phase 3 Trigger: Combo strobe + banner right before the first combo re-trigger!
      if (isRepeat && isCombo && !comboBannerFired && rep.comboCount > 0) {
        comboBannerFired = true;
        const comboSlotsCount = new Set(animTicks.filter(t => t.combo).map(t => t.slot)).size;
        const bannerCount = Math.max(2, comboSlotsCount || preComboMask.filter(Boolean).length || rep.comboCount);
        animComboFlash = true;
        animComboBanner = `×${bannerCount} 콤보!`;
        animLog = `COMBO ×${bannerCount}! 재발동!`;
        sfx.combo();
        render();
        await sleep(360 / speed);
        animComboFlash = false;
        animComboBanner = '';
      }

      animIdx = i;
      animTiltIdx++;
      const pctVal = Number(tk.pct || 0);
      const absPct = Math.abs(pctVal);
      const isExtreme = absPct >= 10;
      const isBig = absPct >= 6;

      // Balatro-style progressive acceleration curve:
      // Starts crisp and readable, accelerates across the deck and even faster on combo re-triggers!
      let baseBeat;
      if (mode === 'skip') {
        baseBeat = isRepeat
          ? Math.max(155, 225 - i * 4)
          : Math.max(210, 350 - i * 16);
      } else {
        baseBeat = isRepeat
          ? Math.max(175, 260 - i * 5)
          : Math.max(265, 455 - i * 18);
      }
      // Dramatic hitstop weight on big swings/crashes
      if (isExtreme) baseBeat += (mode === 'skip' ? 95 : 150);
      else if (isBig) baseBeat += (mode === 'skip' ? 50 : 85);
      const beatMs = Math.max(26, Math.round(baseBeat / speed));
      const sweepSteps = speed >= 8 ? 1 : 2;
      const sweepMs = Math.max(12, Math.round((beatMs * 0.34) / sweepSteps));

      // Live token delta popup during card trigger
      if (tk.tokenDelta) {
        runningTokens += tk.tokenDelta;
        animTokens = runningTokens;
        animTokenDiff = `${tk.tokenDelta > 0 ? '+' : ''}${tk.tokenDelta}T`;
      } else {
        animTokenDiff = null;
      }

      const shortPct = `${pctVal >= 0 ? '+' : ''}${Number.isInteger(pctVal) ? pctVal : Number(pctVal.toFixed(2))}%`;
      if (pctVal > 0) {
        bullStreak++;
        bearStreak = 0;
        sfx.bullTick(bullStreak - 1 + (isRepeat ? 3 : 0), isBig, isCombo);
        animFlash = isExtreme ? 'shake-extreme flash-extreme-green' : (isBig ? 'shake-big flash-green' : 'flash-green');
        animMvPulse = 'pulse-up';
        pushCardPop(slot, shortPct, `up${isBig ? ' big' : ''}${isCombo ? ' combo' : ''}`);
        animPop = isBig ? { id: `${i}-${Date.now()}`, text: isExtreme ? `▲▲ ${shortPct}` : `▲ ${shortPct}`, cls: isExtreme ? 'extreme-up' : 'up' } : null;
      } else if (pctVal < 0) {
        bearStreak++;
        bullStreak = 0;
        sfx.bearTick(bearStreak - 1 + (isRepeat ? 2 : 0), isBig);
        animFlash = isExtreme ? 'shake-extreme flash-extreme-red' : (isBig ? 'shake-big flash-red' : 'flash-red');
        animMvPulse = 'pulse-down';
        pushCardPop(slot, shortPct, `down${isBig ? ' big' : ''}`);
        animPop = isBig ? { id: `${i}-${Date.now()}`, text: isExtreme ? `▼▼ ${shortPct}` : `▼ ${shortPct}`, cls: isExtreme ? 'extreme-down' : 'down' } : null;
      } else {
        sfx.flatTick();
        animFlash = '';
        animMvPulse = '';
        pushCardPop(slot, '0%', 'up');
        animPop = null;
      }

      // Live special note / deletion callout (mid/late-game synergies!)
      if (tk.deleted) {
        animDeletedSlots.add(slot);
        pushCardPop(slot, '삭제!', 'note');
      } else if (tk.note) {
        pushCardPop(slot, tk.note, 'note');
      }

      const modeTag = mode === 'skip' ? 'SKIP' : (mode === 'short' ? 'SHORT' : `BOUGHT ${rep.shares}`);
      animLog = `${modeTag} · [${i + 1}/${animTicks.length}] ${tk.name} ${shortPct}${tk.note ? ` · ${tk.note}` : ''}${tk.deleted ? ' · 덱에서 삭제' : ''}`;

      // Crisp 2-step snap candle draw (snappy like original Insider Trading)
      for (let st = 1; st <= sweepSteps; st++) {
        const t = st / sweepSteps;
        const eased = 1 - Math.pow(1 - t, 3);
        const curClose = tk.open + (tk.close - tk.open) * eased;
        animPrice = curClose;
        animLiveCandle = {
          ...tk,
          close: curClose,
          high: Math.max(tk.open, curClose, st === sweepSteps ? tk.high : curClose),
          low: Math.min(tk.open, curClose, st === sweepSteps ? tk.low : curClose),
          pct: tk.pct * eased,
        };
        render();
        await sleep(sweepMs);
      }

      animPrice = tk.close;
      animLiveCandle = tk;
      const holdMs = Math.max(12, beatMs - sweepMs * sweepSteps);
      await sleep(holdMs);
      animFlash = '';
      animMvPulse = '';
    }

    // If combo existed in a single-pass report where slot didn't repeat, briefly acknowledge it before close
    if (!comboBannerFired && rep.comboCount > 0) {
      animComboFlash = true;
      animComboBanner = `×${rep.comboCount} 콤보!`;
      sfx.combo();
      render();
      await sleep(240 / speed);
      animComboFlash = false;
      animComboBanner = '';
    }

    // Phase 4: Closing Sell Flash + Balance Roll-up + Diff Badge
    const daySign = rep.profit >= 0 ? '+' : '';
    const closeLabel = mode === 'skip'
      ? `SKIP 마감 · ${formatPrice(rep.closePrice)} (${daySign}${rep.pctReturn}%)`
      : `${daySign}${rep.pctReturn}%에 판매 완료!!!`;
    animPop = { id: `close-${Date.now()}`, text: closeLabel, cls: rep.profit >= 0 ? 'up' : 'down' };
    const cash = rep.profit;
    if (mode !== 'skip') {
      animPop.cls = 'fill-ticket ' + (cash < 0 ? 'loss' : 'paid');
      animPop.text = (mode==='short'?'상환':'매도')+' · 손익 '+daySign+formatMoney(cash);
    }
    animLog = closeLabel;
    const settledTokens = state.tokens - animTokens;
    animTokens = state.tokens;
    animTokenDiff = settledTokens > 0 ? '+'+settledTokens+'T' : null;
    if (mode !== 'skip') {
      sfx.sell(rep.profit);
      animCrtGlitch = rep.profit >= 0 ? 'crt-glitch-green' : 'crt-glitch-red';
      animBalance = state.balance;
      animBalanceDiff = {
        text: `${daySign}${formatMoney(rep.profit)}`,
        cls: rep.profit >= 0 ? 'up' : 'down',
      };
      animShares = 0;
    } else {
      sfx.interestTick(0);
      animCrtGlitch = 'crt-glitch-skip';
    }
    render();
    await sleep((mode === 'skip' ? 280 : 480) / speed);

    // Phase 5: Rapid Staggered Card Sweep-Out (matches YouTube left-discard wave)
    if (state.queue.length > 0 && speed <= 4) {
      animSweepOut = true;
      animCardPops = [];
      animCrtGlitch = '';
      sfx.discard();
      render();
      await sleep(Math.round((160 + state.queue.length * 16) / speed));
    }
  } finally {
    audio.setIntense(false);
    animating = false;
    animTicks = [];
    animIdx = -1;
    animLiveCandle = null;
    animPop = null;
    animFlash = '';
    animMvPulse = '';
    animCardPops = [];
    animComboFlash = false;
    animComboBanner = '';
    animSweepOut = false;
    animCrtGlitch = '';
    animDeletedSlots = new Set();
    animBalance = null;
    animBalanceDiff = null;
    animTokens = null;
    animTokenDiff = null;
    animShares = null;
  }
  flashRun(state,rep,rep.profit);
  if (!state.runCounted && !state.endless && ['gameover','victory'].includes(state.phase)) saveComparison(state);
  if (state.phase === 'gameover') {
    sfx.lose();
    if (!state.runCounted) { meta.runsPlayed++; state.runCounted = true; }
  } else if (state.phase === 'victory') {
    sfx.win();
    if (!state.runCounted) { meta.runsPlayed++; meta.wins++; markVariant(state);
      const key = state.characterId + '/' + state.difficultyId;
      meta.clears ??= {};
      if (!meta.clears[key] && meta.wins > 1) unlockNotice(face(state.characterId), CHARS_BY_ID[state.characterId].ko + " · " + DIFFS_BY_ID[state.difficultyId].ko);
      meta.clears[key] = (meta.clears[key] || 0) + 1;
      state.runCounted = true; }
  } else if (rep.profit > 0 || mode === 'skip') {
    sfx.token();
  }
  if (state.phase === 'aftermarket') {
    rep.skipReward = skipReward;
    reportScreen = true;
    deckViewTab = null;
    lastDayProfitDiff = mode === 'skip'
      ? { text: `+${skipReward}T`, cls: 'tok' }
      : { text: `${rep.profit >= 0 ? '+' : ''}${formatMoney(rep.profit)}`, cls: rep.profit >= 0 ? 'up' : 'down' };
    if (rep.interestEarned > 0) setTimeout(() => sfx.interestTick(1), 220);
    // Keep Report screen visible until player clicks Next ("다음 →") to go to token shop / aftermarket!
    clearReportTimer();
  } else {
    clearReportTimer();
    reportScreen = false;
  }
  animLog = rep.log.length ? rep.log.join(' · ') : `CLOSE ${formatPrice(rep.closePrice)} (${rep.profit >= 0 ? '+' : ''}${formatMoney(rep.profit)})`;
  persist();
  render();
  if (reportScreen) animateReportCounter(rep);
}

// --- Modals ---
function openModal(title, html) {
  modal.innerHTML = `
    <div class="modal-head">
      <h2 id="modal-title">${esc(title)}</h2>
      <button class="foot-btn" data-act="close-modal">닫기</button>
    </div>
    <div style="font-size:13px;line-height:1.5">${html}</div>
  `;
  modal.showModal();
  modal.scrollTop = 0;
}
function showOptionsModal() {
  const bVol = Number.isFinite(Number(meta.bgmVolume)) ? Number(meta.bgmVolume) : 45;
  const sVol = Number.isFinite(Number(meta.sfxVolume)) ? Number(meta.sfxVolume) : 70;
  const pSize = meta.popupSize || 'large';
  const curLang = meta.lang || 'ko';
  openModal('⚙ 옵션 (SETTINGS)', `
    ${backControl()}<button class="jr-btn" data-act="quiet-fx">연출 강도 · ${meta.quietFx?"절제":"기본"}</button><div class="settings-head">${face(selChar)}<strong>거래 설정</strong><button class="pill-btn" data-act="rare-book">★ 희귀 조합</button></div>
    <div class="opt-row">
      <span><b>언어 (Language)</b></span>
      <div style="display:flex;gap:6px">
        <button class="pill-btn ${curLang === 'ko' ? 'active' : ''}" data-act="set-lang" data-lang="ko">한글 (기본)</button>
        <button class="pill-btn ${curLang === 'en' ? 'active' : ''}" data-act="set-lang" data-lang="en">English</button>
      </div>
    </div>
    <div class="opt-row">
      <span><b>♪ BGM</b></span>
      <div style="display:flex;align-items:center;gap:8px;flex:1;justify-content:flex-end">
        <button class="pill-btn ${meta.bgmMuted ? '' : 'active'}" data-act="toggle-bgm-opt">${meta.bgmMuted ? 'OFF' : 'ON'}</button>
        <input class="opt-slider" type="range" min="0" max="100" value="${bVol}" aria-label="배경 음악 음량" data-opt="bgmVolume">
        <small id="opt-bgm-val" style="color:var(--neon);width:34px;text-align:right">${bVol}%</small>
      </div>
    </div>
    <div class="opt-row">
      <span><b>🔊 사운드 / 효과음</b></span>
      <div style="display:flex;align-items:center;gap:8px;flex:1;justify-content:flex-end">
        <button class="pill-btn ${meta.muted ? '' : 'active'}" data-act="toggle-mute-opt">${meta.muted ? '무음' : 'ON'}</button>
        <input class="opt-slider" type="range" min="0" max="100" value="${sVol}" aria-label="효과음 음량" data-opt="sfxVolume">
        <small id="opt-sfx-val" style="color:var(--neon);width:34px;text-align:right">${sVol}%</small>
      </div>
    </div>
    <div class="opt-row">
      <span><b>특전·카드 설명 팝업 크기</b></span>
      <div style="display:flex;gap:6px">
        <button class="pill-btn ${pSize === 'normal' ? 'active' : ''}" data-act="set-popup-size" data-size="normal">보통</button>
        <button class="pill-btn ${pSize === 'large' ? 'active' : ''}" data-act="set-popup-size" data-size="large">크게</button>
      </div>
    </div>
    <div class="opt-row">
      <span><b>화면 모드</b></span>
      <div style="display:flex;gap:6px">
        <button class="pill-btn ${meta.landscape ? 'active' : ''}" data-act="toggle-landscape">↔ 가로모드</button>
        <button class="pill-btn ${isFullscreen() ? 'active' : ''}" data-act="toggle-fs">⛶ 전체화면</button>
      </div>
    </div>
    <div class="opt-row" style="border-bottom:none">
      <span><b>도움말 · 기타</b></span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
        <button class="pill-btn" data-act="open-help-opt">튜토리얼</button>
        <button class="pill-btn" data-act="read-guide">규칙</button>
        <button class="pill-btn" data-act="cycle-speed">배속 ${meta.speed}×</button>
        <button class="pill-btn" style="border-color:var(--red);color:var(--red)" data-act="reset-save">저장 초기화</button>
      </div>
    </div>
  `);
}

function getPillPreview(pid) {
  if (!state) return '';
  switch (pid) {
    case 'poison_pill': {
      const next = Math.max(0.01, state.price * 0.6);
      return `예상 효과: 주가 ${formatPrice(state.price)} → ${formatPrice(next)} (-40%) · 토큰 +6T`;
    }
    case 'sleeping_pill': {
      const next = Math.max(0.01, (state.price + 100) / 2);
      return `예상 효과: 주가 ${formatPrice(state.price)} → ${formatPrice(next)} ($100 방향 절반 이동)`;
    }
    case 'narcotic': {
      const names = state.queue.slice(0, 3).map(q => CARDS_BY_ID[q.cardId]?.ko).filter(Boolean);
      return names.length ? `잠금 대상 (다음 날 맨 앞 유지): ${names.join(', ')}` : '잠글 카드가 없습니다.';
    }
    case 'stimulant': {
      const first = state.queue[0] ? CARDS_BY_ID[state.queue[0].cardId]?.ko : null;
      return first ? `강화 대상 (영구 발동 +2): [${first}]` : '대기열에 카드가 없습니다.';
    }
    case 'painkiller': {
      const ev = state.eventId ? EVENTS_BY_ID[state.eventId]?.ko : '없음';
      return `현재 주간 이벤트 [${ev}] → 다른 이벤트로 즉시 변경`;
    }
    case 'cocktail': {
      const empty = Math.max(0, (state.maxPillSlots || 2) - state.pills.length + 1);
      return `사용 후 빈 알약 슬롯 약 ${empty}개를 랜덤 알약으로 채웁니다.`;
    }
    case 'dewormer': {
      const red = [...state.queue].reverse().find(q => CARDS_BY_ID[q.cardId]?.color === 'red');
      const tgt = red || state.queue[state.queue.length - 1];
      return tgt && state.deck.length > 4
        ? `영구 삭제 대상: [${CARDS_BY_ID[tgt.cardId]?.ko}] (덱 ${state.deck.length} → ${state.deck.length - 1}장)`
        : '덱 최소 4장 보호로 삭제되지 않습니다.';
    }
    case 'digestive': {
      const cnt = state.deck.filter(d => d.cardId === 'null_card').length;
      return `덱의 Null 카드 ${cnt}장 제거 · 예상 보상 +${cnt * 3}T`;
    }
    case 'relaxant':
      return `현재 수정 비용(${getActionCost(state, 'move')}T) → 오늘 무료(0T)로 초기화`;
    case 'ice':
      return state.iceActiveToday ? '이미 오늘 아이스 효과가 적용 중입니다.' : '오늘 거래/건너뛰기 시 모든 하락(레드) 효과 무효화';
    case 'psychedelic':
      return state.psychedelicNext ? '이미 다음 드래프트 희귀 보장이 적용 중입니다.' : '다음 장 마감 상점의 카드 6장 모두 희귀 등급 보장';
    case 'white_powder':
      return '큐 앞 5장을 덱에서 새로 뽑아 교체합니다.';
    default:
      return '';
  }
}

function showPillModal(idx) {
  const pid = state?.pills?.[idx];
  const p = PILLS_BY_ID[pid];
  if (!p) return;
  const rarLabel = { common: '일반', uncommon: '고급', rare: '희귀' }[p.rarity] || p.rarity;
  const preview = getPillPreview(pid);
  openModal(`💊 ${p.ko} (${rarLabel})`, `
    <div class="pill-modal-box">
      <div style="transform:scale(1.6);margin:6px 0">${pillSpr(pid)}</div>
      <div style="font-size:14px;color:var(--text)">${esc(p.desc)}</div>
      ${preview ? `<div class="pill-preview">${esc(preview)}</div>` : ''}
      <div class="pill-modal-actions">
        <button class="btn-trade" data-act="confirm-use-pill" data-idx="${idx}">💊 사용하기</button>
        <button class="btn-skip" data-act="confirm-sell-pill" data-idx="${idx}">판매 (+2T)</button>
        <button class="foot-btn" style="min-height:42px;padding:0 16px" data-act="close-modal">취소</button>
      </div>
    </div>
  `);
}

function showPerkModal(def, stacks = 1, isPassive = false) {
  if (!def) return;
  const lg = (meta.popupSize || 'large') === 'large';
  const ch = isPassive ? CHARS_BY_ID[state?.characterId] : null;
  const extraHtml = ch ? `
    <div class="perk-detail-meta">
      <div><b>시작 타입:</b> ${(ch.startTypes || []).map(t => esc(TYPES[t]?.ko || t)).join(' · ')}</div>
      ${(ch.extraCards || []).length ? `<div><b>시작 추가 카드:</b> ${ch.extraCards.map(id => {
        const c = CARDS_BY_ID[id];
        return c ? `${esc(c.ko)} (${esc(c.desc)})` : esc(id);
      }).join('<br>')}</div>` : ''}
      <div><b>기본 규칙:</b> 같은 타입 5장+ 인접 시 콤보(2회 발동) · 월요일 현금 $1,000 리셋</div>
    </div>
  ` : '';
  const rarKo = def.cursed ? '저주 특전' : ({ common: '일반 특전', uncommon: '고급 특전', rare: '희귀 특전' }[def.rarity] || '');
  openModal(isPassive ? '캐릭터 패시브' : (def.cursed ? '저주 특전 상세' : '특전 상세'), `
    <div class="perk-detail-box ${lg ? 'large' : ''}">
      ${perkSpr(def)}
      <div class="pd-title" style="color:${def.cursed ? 'var(--purple)' : (isPassive ? 'var(--neon)' : 'var(--gold)')}">
        ${esc(def.ko || def.passiveName)} ${stacks > 1 ? `<span style="font-family:var(--mono)">×${stacks}</span>` : ''}
      </div>
      <div style="font-size:12px;color:var(--muted)">${esc(def.en || '')}${rarKo ? ` · ${rarKo}` : ''}</div>
      <p class="pd-desc">${esc(def.desc || def.passiveDesc || '')}</p>
      ${extraHtml}
    </div>
  `);
}

function showHelpModal() {
  const lessons = [
    ['the_expert','금요일 목표','금요일 마감 잔고가 목표 이상이면 통과합니다. 월요일에는 현금이 $1,000으로 돌아오고 주가는 이월됩니다. 주가가 너무 높으면 자동으로 액면 분할됩니다.'],
    ['bull_3','거래와 건너뛰기','거래하면 살 수 있는 만큼 매수한 뒤 종가에 매도합니다. 건너뛰면 주식을 사지 않고 토큰을 받습니다. 두 경우 모두 대기열 카드가 주가를 움직입니다.'],
    ['repeater','콤보와 대기열','같은 타입 5장 이상을 이어 놓으면 한 번 더 발동하고 보너스 토큰을 받습니다. 카드 한 장은 하루 최대 12회, 대기열은 최대 14장입니다.'],
    ['scale_in','카드 조작과 토큰','매일 첫 이동 또는 버리기는 무료입니다. 버린 자리는 새 카드로 채웁니다. 토큰은 대기열 조작과 리롤, 알약과 특전 구매에 쓰며 5T마다 이자가 붙습니다.'],
    ['trade_guru','장 마감과 다음 주','보고서에서 손익을 확인한 뒤 다음을 누르세요. 상점에서 선택한 카드를 다시 누르면 취소할 수 있습니다. 시장 소식을 열면 다음 주 효과를 볼 수 있습니다.']
  ];
  openModal('거래 가이드', `<div class="field-guide">${lessons.map(([id,title,text])=>`<article>${printArt(id)}<div><b>${title}</b><p>${text}</p></div></article>`).join('')}</div>`);
}
function showDeckModal() {
  const counts = {};
  for (const d of state.deck) counts[d.cardId] = (counts[d.cardId] || 0) + 1;
  const rows = Object.entries(counts).map(([id, cnt]) => {
    const def = CARDS_BY_ID[id];
    const tp = TYPES[def?.type] || TYPES.bull;
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid #163325;gap:8px">
      <span style="display:flex;align-items:center;gap:6px">${typeSpr(def?.type, true)}<b style="color:${tp.color}">${esc(def?.ko || id)}</b> <small style="color:var(--muted)">${esc(def?.desc || '')}</small></span>
      <b style="font-family:var(--mono)">×${cnt}</b>
    </div>`;
  }).join('');
  openModal(`DECK (${state.deck.length}장)`, rows);
}
function planLabel() {
  const [lo,hi] = closeRange(state);
  const range = formatPrice(lo) + (hi > lo ? ' ~ ' + formatPrice(hi) : '');
  const shares=Math.floor((state.balance+(state.perks.find(p=>p.id==='risk_taker')?.stacks||0)*1000)/Math.max(.0001,state.price));
  const net=px=>Math.round(shares*(px-state.price));
  const delta=net(lo);
  return '예상 종가 ' + range + (selectedSlot>=0?' · 단순 차익 '+(delta>0?'+':'')+formatMoney(delta)+(lo===hi?'':'~'+formatMoney(net(hi))):(state.dayInWeek === 5 ? ' · 다음 주 ' + nextEvent(state).ko : ''));
}

const roster = CHARACTERS.map(c => [c.id, c.ko]);
const ranks = DIFFICULTIES.map(d => [d.id, d.ko]);
const clearCount = (id, diff) => meta.clears?.[id + '/' + diff] || 0;
const face = id => sprite('heroes', portraits.indexOf(id), 'portrait',3,4);

function stake(index, cleared) {
  return `<span class="stake-chip rank-${index}" aria-hidden="true">${cleared ? '★' : index + 1}</span>`;
}


// Cosmetic awards are derived from the existing save, including older runs.
function medals() {
  const found = meta.seenCards.length;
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
  const keys = Object.keys(RARE_PLAYS);
  const next = keys.find(k=>!meta.rareFinds?.[k]) || keys.find(k=>!book[k]);
  return `<p class="rare-goal">★ 이번 판 ${Object.keys(book).length}/3 · ${next ? '다음 도전 '+RARE_PLAYS[next][0] : '전 조합 완성!'}</p>`;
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
  return '<div class="duel-end"><b>♛ '+(b.pact?'계약의 대가':'마지막 내부자')+'</b><br>'+b.name+' 격파! '+(b.pact?'저주까지 짊어진 당신의 이름이 금빛 원장에 새겨졌다.':'심판자의 마지막 주문이 사라지고, 당신의 거래 기록만 전광판에 남았다.')+'</div>';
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
    portraits.map(id=>'<span>'+CHARS_BY_ID[id].ko+'</span>'+honors(id).map(t=>'<strong data-tier="'+t+'">'+(t?markNames[t]:'·')+'</strong>').join('')).join('')+'</div></details>';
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
const epilogues=["마지막 캔들이 닫혔다. 내일의 소식은 이제 필요 없다.","검은 깃털이 흩날렸다. 모두가 외면한 표식이 새 시대의 문장이 되었다.","갈고 닦은 칼날이 바닥을 짚었다. 추락은 도약으로 끝났다.","종이 울리자 관중석의 원숭이들이 거래소를 점령했다.","하락장 한복판에서 금고의 마지막 자물쇠가 열렸다.","골목마다 깃발이 올랐다. 오늘의 종가는 그들이 함께 썼다.","썩은 카드가 사라진 자리에 가장 작고 날카로운 덱이 남았다.","투자자들이 퇴장한 뒤에도 장갑 한 짝이 마지막 주문을 가리켰다.","마지막 약병이 비었다. 연구실 창밖으로 초록빛 도시가 깨어났다.","시스템은 마지막 연산을 마치고 처음으로 미소를 지었다.","열두 시장의 경계가 사라졌다. 새벽 하늘에 다음 판이 펼쳐졌다."];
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
    (run.arc.rotTypes?.length?'<br>'+run.arc.rotTypes.map(id=>TYPES[id]?.ko).join(' · '):'')+
    (q.sideText?'<br>은관 · '+q.sideText:'')+
    (q.mode===2 && q.modern?'<br>보조 최고 '+q.other+'/'+q.support+'일 · '+Campaign.paths[q.route][0]+' '+q.progress+'/'+q.days+'일'+(q.evolved?' (진화 +1 포함)':' (진화 시 +1)')+(run.arc.missed?'':'<br>◆ '+q.hint):q.mode===2?' · Lv.2 경로 '+q.paths+'/3 · 진화 '+(q.evolved?'완료':'대기'):'')+'</div>'+
    (!run.arc.failed&&!run.arc.missed&&run.arc.seal!=null?'<div>✦ '+Campaign.paths[run.arc.seal][0]+' 인장 · '+(q.done&&win?'획득':'왕관 획득 시 기록')+'</div>':'')+
    (q.done&&win?'<p>'+epilogues[portraits.indexOf(run.characterId)]+'</p>':'')+'</div>';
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
  const bits=meta.seals?.[run.characterId]||0;
  const next=[0,1,2].find(n=>!(bits&(1<<n)))??((run.arc?.seal??0)+1)%3;
  const q=Campaign.objective(run);
  const goal=q.mode===1 ? Campaign.silverText(run.characterId) : q.task+' '+q.target+(q.mode===2?' · '+Campaign.paths[q.route][0]+' '+q.days+'일 + 보조 '+q.support+'일':'');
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
    portraits.map(id=>'<div><b>'+CHARS_BY_ID[id].ko+'</b> '+(crowns[id]?['','동관','은관','금관'][crowns[id]]:'미획득')+'<br>'+Campaign.destinies[id][1]+' '+Campaign.destinies[id][2]+(Campaign.silver[id]?'<br>은관 · '+Campaign.silverText(id):'')+' · 금관 '+Campaign.paths[Campaign.signatures[id][0]][0]+' '+Campaign.signatures[id][1]+'일 · 다른 한 경로 '+Campaign.signatures[id][2]+'일<br>'+sealList(id)+'</div>').join('')+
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
  return '<div class="duel-note">금요일까지 격파 + 자산 목표 필수 · 전설은 경로 2개 이상 + 정확한 피해로 격파'+
    (b.pact&&b.hit<b.hp?' · 계약 중 · 추가 납부 '+exact(run.campaign?.week===run.week?run.campaign.premium||0:0): '')+
    (b.canPact||(b.pact&&b.hit<b.hp)?'<br>계약 수수료 +12%p · 격파 시 4T 추가 · 추가 수수료 환급 · 수요일까지 80%, 목요일 50%, 금요일 0%':'')+
    (b.canPact?'<button type="button" data-act="pact">위험 계약 수락 · 취소 불가</button>':'')+'</div>';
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
const jewelTones=['#ef7044','#34d8c3','#869cff','#ed465e','#a990ff','#4dceff','#ffb128','#5a96ff','#d35dff'];
function legendSigil(id) {
  const x=id%3*50, y=Math.floor(id/3)*50;
  return '<span class="jr-gem" aria-hidden="true" style="background-position:'+x+'% '+y+'%"></span>';
}
const trimPaths=[
 'M0 27V0H27L17 3H6L3 17ZM6 6L17 9L9 17ZM8 8L10 14L14 10Z',
 'M0 27V0H27L21 5H13L5 13V21ZM5 5H11L5 11ZM10 13L13 10L17 17Z',
 'M0 25V0H25L12 4L8 8L4 12ZM6 6L14 7L7 14ZM15 3L23 7L15 8Z',
 'M0 24V0H24L19 4H10L4 10V19ZM9 9H15V15H9ZM16 6L23 5L19 10Z'
];
// Engraved foregrounds: fire, peaks, city, jungle, waves, bullion, astral.
const sceneByEdition='010101456666003314406256231523156416';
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
  const c=CARDS_BY_ID[id];
  return ({rare:2,unique:3,uncommon:1})[c?.rarity]||0;
}
const ranksKo=['일반','고급','희귀','고유'];
function bossArt(index,stage=1) {
  if(stage===3) return '<span aria-hidden="true" class="rival-art ultimate-art"></span>';
  const cell=index*2+stage-1;
  return '<span aria-hidden="true" class="rival-art" style="background-position:'+cell%4*100/3+'% '+Math.floor(cell/4)*50+'%"></span>';
}
function bossScene(index,stage,from=stage) {
  let frames='';
  for(let n=from;n<=stage;n++) frames+=bossArt(index,n);
  return '<div class="rival-scene entrance-'+index+(stage-from===2?' three-forms':'')+'">'+frames+'</div>';
}
function showSelection() {
  const profile=document.querySelector('.trader-profile');
  if(!profile) return;
  profile.classList.add('arriving');
  const rect=profile.getBoundingClientRect();
  if(rect.bottom>innerHeight-60 || rect.top<0) profile.scrollIntoView({block:'center'});
}
function spotlight(id) {
  const index=portraits.indexOf(id);
  const [color,angle,entry,symbol]=heroEffects[index];
  return '<div class="spotlight" aria-hidden="true" style="--beam:'+color+';--angle:'+angle+'deg;--entry:'+entry+'">'+
    face(id)+'<svg viewBox="0 0 32 32"><path d="'+symbol+'"/></svg></div>';
}
const heroEffects=[
  ["#6affc5",-38,"scan","M2 16Q16 0 30 16Q16 32 2 16ZM11 16A5 5 0 1 0 21 16A5 5 0 1 0 11 16"],
  ["#ed9fff",15,"wing","M3 5L26 17L21 19L25 24L12 21L17 29L5 20L11 18Z"],
  ["#71f6ff",-54,"slash","M27 2L21 17L6 28L14 13ZM8 11L22 25L19 27L6 14Z"],
  ["#ff964e",30,"rise","M4 6L13 11L16 4L20 11L29 6L25 25H8Z"],
  ["#ffd764",-24,"rise","M2 13L9 5H23L30 13L16 28ZM11 13L16 24L21 13Z"],
  ["#ff683d",50,"slash","M6 3H9V28H6ZM10 4H28L23 10L28 17H10Z"],
  ["#c7ed64",0,"wing","M16 12C-4 -7 0 24 14 17L10 26H22L18 17C32 24 36 -7 16 12Z"],
  ["#9d9dff",-45,"scan","M3 16L16 3L29 16L16 29ZM10 16L16 22L22 16L16 10Z"],
  ["#7ff3e5",34,"rise","M11 2H21V6H19V13L29 27H3L13 13V6H11ZM12 18H20L16 13Z"],
  ["#87ff62",90,"scan","M5 5H27V24H5ZM8 9V20H24V9ZM12 26H20V30H12Z"],
  ["#ce8aff",13,"wing","M16 13C-2 -7 -2 39 16 19C34 39 34 -7 16 13ZM13 16C1 29 1 3 13 16ZM19 16C31 3 31 29 19 16Z"]
];
function finishFilm(win) {
  const scene=win?
    '<path fill="#ffdb72" stroke="#663213" stroke-width=".8" d="M77 26H123L118 45Q117 54 104 57V64H114V69H86V64H96V57Q83 54 82 45ZM80 31H69Q68 49 84 49L83 45Q74 45 73 35H81ZM120 31H131Q132 49 116 49L117 45Q126 45 127 35H119Z"/><path fill="#fff9c4" d="M100 29L103 37L111 38L105 44L107 51L100 47L93 51L95 44L89 38L97 37Z"/>':
    '<path fill="none" stroke="#ff665c" stroke-width="3" d="M0 9L35 32L55 24L89 57L113 44L157 80L174 68L200 97"/><path fill="#ffe7ca" d="M103 0L97 36L108 34L91 64L95 50L84 53L99 27L94 29Z"/>';
  return '<svg class="finish-film" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice">'+scene+'</svg>';
}

function endingArt(id,win) {
  const index=portraits.indexOf(id);
  const cols=3, rows=4;
  const pos=(index%cols)*100/(cols-1)+'% '+Math.floor(index/cols)*100/(rows-1)+'%';
  return '<div aria-hidden="true" class="final-art '+(win?'won':'lost')+(index>=0?' cinema':'')+(win&&Object.keys(meta.crowns||{}).length>=portraits.length?' laureate':'')+'" style="background-position:'+pos+'">'+finishFilm(win)+'</div>';
}
function exact(n) {
  return (n>0?'+':'')+n.toLocaleString('ko-KR')+' 달러';
}
function contributionTable(a,scope='오늘') {
  if(!a)return '';
  const line=(name,value)=>'<div><span>'+name+'</span><b class="'+(value<0?'debit':'')+'">'+exact(value)+'</b></div>';
  const ranked=Object.entries(a.cards).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  const rows=ranked.map(([id,n])=>line(titleOf(id),n)).join('');
  const [top,value]=ranked[0]||[];
  const impact=top&&value?'<span class="impact-lead">'+printArt(top)+'<span>'+safeLabel(titleOf(top))+'</span><b class="'+(value<0?'debit':'')+'">'+exact(value)+'</b></span>':'';
  return '<details class="fills"><summary>'+scope+' 카드별 손익'+impact+'</summary>'+rows+line('기타 · 보상과 비용 포함',a.other)+line('합계',a.net)+
    '<small>체결 당시 주식 평가액 변화와 현금 효과를 합산합니다. 공매도는 반대로 계산합니다. 기본 일일 수익은 주간 목표 50배(최대 1조 달러)까지입니다. 특전 배율 등은 기타에 포함됩니다.</small></details>';
}
function runTable(j) {
  return j.accounted ? contributionTable({cards:j.accounted,other:j.other,net:j.net},'누적') : '';
}
const signatures=[
  ["✦","#ffce55",390,1650,5,0.058,"triangle"],
  ["↑","#6cfcd5",200,800,3,0.095,"sine"],
  ["ϟ","#fff581",1620,180,7,0.033,"square"],
  ["◆","#ff8566",150,510,2,0.17,"sawtooth"],
  ["✧","#b996ff",950,110,4,0.09,"sine"],
  ["▪","#89ecff",400,60,3,0.055,"square"],
  ["▲","#e2ff81",225,88,4,0.128,"triangle"],
  ["▼","#ffa7cc",620,72,3,0.071,"sawtooth"],
  ["∞","#73fff0",760,1970,6,0.074,"sine"]
];
function legendBurst(id) {
  const [symbol,color,pitch,end,count,gap,wave]=signatures[id];
  for(let j=0;j<count;j++){
    const start=pitch*(1+j*.07);
    audio.sfx.legend(start,end,wave,j*gap);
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
    const visual=bossScene(n,n===5?3:2,1);
    displayScene(rival.querySelector('b').textContent,visual,'cinematic transforming',n===5?3500:2400);
    return;
  }
  const replay=event.target.closest('[data-star]');
  if(!replay)return;
  const id=Number(replay.dataset.star);
  displayScene('전설 · '+Campaign.legends[id],legendBurst(id),'prize-fx constellation legend-replay',3000);
});
function flashRun(run,rep,profit) {
  const b=Campaign.encounter(run), r=rep?.campaign;
  const intro=!rep && b.required && run.dayInWeek===1 && run.introWeek!==run.week;
  if (intro) run.introWeek=run.week;
  if (!intro && !rep) return;
  const record=rep?.recordHigh;
  const label=intro?'필수전 · '+b.name:r?.transition?'Ⅱ단계 · '+b.name:r?.legend!=null?'전설 · '+Campaign.legends[r.legend]:r?.advance?r.advance+'단계 · '+r.name:r?.evolved?.length?'진화 · '+Campaign.legends[r.evolved[0]]:r?.kill?'격파 · '+r.name:rep.rarePlay?.first?'희귀 조합 발견':record?'최고 일수익 +'+ formatMoney(profit):profit<0?'손실 '+formatMoney(-profit):profit>0?'수익 +'+formatMoney(profit):'';
  const quiet=meta.quietFx || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sigil=r?.legend??r?.evolved?.[0];
  const star=sigil!=null?legendBurst(sigil):'';
  const rare=rep?.rarePlay, relay=r?.relayHit||r?.relayBonus;
  const action=relay?'교대':r?.finisher!=null?Campaign.finishers[r.finisher].split(' · ')[0]:'';
  const names=[rare?RARE_PLAYS[rare.id][0]:'',action].filter(Boolean);
  if((!label && !names.length) || quiet)return;
  const boss=intro||r?.advance||r?.transition||r?.kill;
  const phase=Campaign.phaseInfo(run);
  const changing=r?.advance || r?.transition;
  const stage=r?.advance || (r?.transition?2:phase.stage);
  const visual=boss ? bossScene(phase.index,stage,changing?stage-1:stage) : '';
  const shards=r?.kill?'<div aria-hidden="true" class="shatter">'+Array.from({length:12},(_,n)=>'<i style="--ray:'+n*30+'deg;--flight:'+(50+n%4*14)+'px"></i>').join('')+'</div>':'';
  const classes=[r?.kill?'vanquished':'',profit<0?'loss-fx':'',boss?'cinematic':'',changing?'transforming':'',star?'constellation':'',
    star||rep?.rarePlay?.first?'prize-fx':'',Math.abs(profit)>run.balance*.15?'big-fx':''].join(' ');
  const caption=r?.kill ? '격파 · '+r.name+(star?' · '+Campaign.legends[sigil]:'') : r?.transition&&star ? label+' · '+Campaign.legends[sigil] : label;
  const accent=relay?3:r?.finisher??(rare?4+Object.keys(RARE_PLAYS).indexOf(rare.id):0);
  const glyph=['▲','↺','⚡','⇄','◆','✦','★'][accent];
  const impact=names.length?'<span aria-hidden="true" class="impact impact-'+accent+'">'+glyph+'</span>':'';
  const special=names.join(' × ');
  const text=special?(boss||star?caption+'<br>'+special:special+(rare?' +'+formatMoney(rare.bonus):'')):caption;
  displayScene(text,visual+shards+star+impact,classes+(special?' impact-scene':''),r?.kill?2100:changing?2300:boss||star?1750:special?1450:1150);
}
function touchCards(selector,zoom) {
  let press, swipe, block=0, heldPreview=false;
  function clearHold(){
    clearTimeout(press?.timer);press=null;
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
    press={x:e.clientX,y:e.clientY,el,start:performance.now()};
    const inspect=()=>{
      if(!el.isConnected || document.querySelector('dialog[open]'))return;
      // A touch release can target a new dialog button underneath the finger.
      heldPreview=e.pointerType==='touch';
      block=performance.now()+850;
      zoom(Number(el.dataset.idx??el.dataset.arg));
      clearHold();
    };
    // A delayed mouse drag must still be able to start before the preview opens.
    if(e.pointerType==='mouse')press.inspect=()=>{if(performance.now()-press.start>=430)inspect()};
    else press.timer=setTimeout(inspect,430);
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
    press.inspect=null;
    document.querySelector('.drop-lit')?.classList.remove('drop-lit');
    document.elementFromPoint(e.clientX,e.clientY)?.closest(selector)?.classList.add('drop-lit');
  },{passive:true});
  document.addEventListener('dragstart',clearHold,true);
  document.addEventListener('pointercancel',()=>{clearHold();swipe=null},true);
  window.addEventListener('blur',()=>{clearHold();swipe=null});
  document.addEventListener('pointerup',e=>{
    if(e.pointerType==='mouse' && press?.el.contains(e.target))press.inspect?.();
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
  if (!state || !state.queue.length || animating || state.phase!=='market')return;
  const n=state.queue.length, k=(index+n)%n;
  const inst=state.queue[k],def=CARDS_BY_ID[inst.cardId];
  touchDragFrom=-1;
  openModal(def.ko,'<div class="collector-view fan-zoom">'+printArt(def.id)+'<b>'+ranksKo[cardRank(def.id)]+' · '+esc(TYPES[def.type]?.ko)+' · '+esc(cardShortBadge(def,inst))+'</b><p>'+cardDetail(def,inst)+'</p></div>'+fanNav(k,n));
}
touchCards('.q-card[data-idx]',openFan);

function bossChip(run) {
  const b=Campaign.encounter(run);
  const {id,hp,hit}=Campaign.weekBoss(run);
  return `<button type="button" class="boss-chip ${b.required?"must":""}" data-act="campaign" title="${Campaign.pattern(run)}" aria-label="주간 보스 · ${b.required?b.name:Campaign.bosses[id]} · 남은 체력 ${hp-hit}">${b.required?'':bossIcon(id)}${battleReadout(run, ok=>[ok,false,investorChain(run)||detectCombos(run,run.queue).comboCount>0], rareCandidates(run).some(id=>id&&run.rareBook?.[id]!==run.week))}</button>`;
}
function todaySeed() { return new Date(Date.now()+9*3600000).toISOString().slice(0,10); }
function questLine(date,run) {
  const [goal,n]=Campaign.dailyQuest(date);
  const days=meta.trophies?.days || {};
  const done=days[date];
  return `<div class="quest-line">◆ ${run?'일일 도전':'오늘의 도전'} · ${goal} ${run?(run.campaign?.daily||0)+'/':''}${n}${goal==='보스 피해'?'':'일'} · ${done?'✓ 수집 완료':'인장 '+Object.keys(days).length+'개'}</div>`;
}
function campaignPanel(run) {
  const phase=Campaign.phaseInfo(run);
  const b=Campaign.encounter(run);
  const {id,hp,hit}=Campaign.weekBoss(run);
  const xp=run.campaign?.xp || [0,0,0];
  return `<section class="boss-panel">
    ${bossArt(phase.index,phase.stage)}<header><div><strong>${run.week}주 · ${b.required?b.name+(b.final?" "+b.stage+"단계":""):Campaign.bosses[id]}</strong>
    <div class="boss-meter">${Array.from({length:hp},(_,i)=>`<i class="${i<hp-hit?'alive':''}"></i>`).join('')}</div>
    <b>${hit===hp?'격파 완료':'체력 '+(hp-hit)+'/'+hp} · ${b.required?"필수전":"약점 "+Campaign.paths[id][0]}</b></div></header>
    ${phaseLine(run)}${guardPanel(run)}${b.required?duelNotice(run):""}<div class="rival-rule">${hit===hp?"✓ 이번 주 격파 완료":Campaign.pattern(run)}</div>
    ${arcLine(run)}${formsLine(run)}<small class="raid-hint">딜은 상승 매수와 무수익 매수 가정치 · 실제 정산에 따라 변동</small>
    ${b.required?'':'<p>금요일까지 수익 +1 · 약점 +2 · 희귀 +1 격파 보상 1토큰. 목표는 별도입니다.</p>'}
    ${run.daily?questLine(run.daily,run):''}
    ${run.characterId==="hand"?"<small>더 핸드 · 수·금요일 투자자 2장 이상이면 연쇄 발동</small>":""}<strong>성장 경로 · 우선순위 선택</strong><small>직접 선택한 Lv.2 이상 경로는 발동 조건을 채우면 주 1회씩 전술을 씁니다. 수·금 방어를 무시합니다.</small>
    ${b.required?'':'<p>하루 한 경로 · 1/3/6일 승급. 다시 누르면 자동 선택(성장 일수가 적은 순).</p>'}
    ${run.arc?.season===2?'<div class="seal-guide"><b>✦ '+Campaign.finishWeek(run)+'주차부터 · 집중 Lv.3'+(run.arc.relay?' 또는 교대 Lv.2':'')+' · 주 1회</b><br>'+(run.campaign?.finishWeek===run.week?'이번 주 사용 완료': '첫 필살기로 인장 결정 · 왕관 획득 시 기록')+'<br>'+sealList(run.characterId)+'</div>':''}
    ${run.arc?.relay?`<button type="button" class="relay-choice" data-act="focus-path" data-arg="3" aria-pressed="${run.focusPath===3}" ${run.week<Campaign.finishWeek(run)?'disabled':''}><b>${run.focusPath===3?'◆ ':''}교대 · ${Campaign.finishWeek(run)}주차부터</b><small>전술 대신 전날과 다른 경로 우선 · Lv.2 이상으로 교체 시 주 1회 적자 20% 복구 또는 흑자 복합 피해 +1${Campaign.veteran(run)?'<br>흑자 교체 수익 +'+(3)+'% · 필수전 방어를 통과한 흑자 교체도 피해 +1':''}</small></button>`:''}
    ${Campaign.paths.map(([name,rule],i)=>`<button type="button" data-act="focus-path" data-arg="${i}" aria-pressed="${run.focusPath===i}"><b>${run.focusPath===i?'◆ ':''}${name} · Lv.${Campaign.rank(xp[i])}</b><span>${xp[i]}일</span><small>${rule} · ${['Lv.2/3 수익 +1/2%','Lv.2/3 손실 2/4% 환급','Lv.2부터 선택 보스 피해 +1'][i]}<br>${Campaign.tactics(run).spent&(1<<i)?'✓ 이번 주 사용':'◆ '+Campaign.techniques[i]}${run.arc?.season===2?'<br>✦ '+Campaign.finishers[i]:''}</small></button>`).join('')}
    ${b.required?'<details class="duel-more"><summary>완성 보상 · 전설 · 다음 주</summary>':''}
    <p>◆ 경로별 Lv.3 첫 완성 +2T<br>★ Lv.3 경로와 희귀 조합으로 격파 시 전설 · 기본 수익 +15%. </p>
    <b>다음 주 · ${b.final&&b.required?"승리 후 무한 모드":bossPreview(run)}</b>
    ${b.required?'</details>':''}
  </section>`;
}
// Persist only bounded daily observations. Saved games before this build start with no observations.
const cardInfo=id=>CARDS_BY_ID[id];
const titleOf=id=>cardInfo(id)?.ko || '—';
const deckIds=run=>run.deck.map(c=>c.cardId);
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
  const combos=[...new Set(rep.ticks.filter(t=>t.combo).map(t=>TYPES[t.type]?.ko||t.type))];
  for(const key of combos)bump(book.combos,key);
  const row={w:run.week,d:day,total,profit,count:rep.comboCount};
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

const familyName=id=>TYPES[id]?.ko||'기타';
function swapReadout(ids,out,add){
  const next=ids.slice();
  next[next.indexOf(out)]=add;
  const types=[...new Set([cardInfo(out).type,cardInfo(add).type])];
  const counts=types.map(type=>{
    const count=list=>list.filter(id=>cardInfo(id).type===type).length;
    return '<span>'+familyArt(type)+' '+familyName(type)+' '+count(ids)+' → '+count(next)+'장</span>';
  });
  const measure=list=>'레드 '+list.filter(id=>cardInfo(id).color==='red').length+' · 그린 '+list.filter(id=>cardInfo(id).color==='green').length;
  return counts.join('')+'<small>'+measure(ids)+' → '+measure(next)+'</small>';
}
document.addEventListener('keydown',e=>{
  if(!e.target.matches('[data-act="select-slot"]')||e.repeat)return;
  if(['Enter',' '].includes(e.key)){e.preventDefault();const idx=e.target.dataset.idx;e.target.click();document.querySelector('.q-card[data-idx="'+idx+'"]')?.focus({preventScroll:true});}
  const dir={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(dir){
    e.preventDefault();
    const slots=[...document.querySelectorAll('[data-act="select-slot"]')];
    slots[slots.indexOf(e.target)+dir]?.focus();
  }
});
function swapLab(run,ids){
  if(!ids.length)return '';
  const pool=Object.keys(CARDS_BY_ID).filter(id=>run.unlockedTypes.includes(cardInfo(id).type));
  const options=list=>list.map(id=>'<option value="'+id+'">'+safeLabel(titleOf(id))+'</option>').join('');
  pool.sort((a,b)=>Number(cardInfo(a).type===cardInfo(ids[0]).type)-Number(cardInfo(b).type===cardInfo(ids[0]).type));
  if(!pool.length)return '';
  return '<details class="swap-lab"><summary>교체 비교 · 미리보기</summary><select aria-label="뺄 카드">'+options([...new Set(ids)])+'</select> → <select aria-label="넣을 카드">'+options(pool)+'</select><output>'+swapReadout(ids,ids[0],pool[0])+'</output></details>';
}
document.addEventListener('change',e=>{
  const lab=e.target.closest('.swap-lab');
  if(!lab||!state)return;
  const [out,add]=lab.querySelectorAll('select');
  lab.querySelector('output').innerHTML=swapReadout(deckIds(state),out.value,add.value);
});
function saveComparison(run){
  const j=journal(run), key=[run.characterId,run.difficultyId,run.arc?.mode||0].join('/');
  meta.lastFinish??={};
  j.previous=meta.lastFinish[key]||null;
  meta.lastFinish[key]={peak:j.best?.profit||0,max:j.max||0};
}
function weeklyChart(rows,j,char){
  const scale=Math.max(1,...Array.from(rows.values(),Math.abs)),p=j.previous;
  const delta=(j.best?.profit||0)-(p?.peak||0);
  const bits=meta.seals?.[char]||0;
  return '<strong>주간 장 손익</strong>'+Array.from(rows,([w,n])=>'<div class="week-gain"><b>'+w+'주</b><i><em style="width:'+100*Math.abs(n)/scale+'%;background:'+(n<0?'#ff858f':'#54eac4')+'"></em></i>'+(n>0?'+':'')+formatMoney(n)+'</div>').join('')+
    '<p>'+(p?'직전 동일 조건 대비 · 최고 일손익 '+(delta>0?'+':'')+formatMoney(delta)+' · 하루 최대 조합 '+p.max+' → '+(j.max||0):'같은 캐릭터·난이도·도전의 다음 완주부터 비교')+'<br>일식 해금 · '+[1,2,4].filter(n=>bits&n).length+'/3</p>';
}
function defenseTrack(t){
  return '<div class="shield-days">'+['월','화','수 ◆ 교체','목','금 ◆ 복합'].map((d,k)=>'<span class="'+(k+1===t.day?'now':k+1<t.day?'past':'')+'">'+d+'</span>').join('')+'</div>';
}
function deckPulse(run) {
  const ids=deckIds(run), by={}, log=run.journal||{};
  for(const id of ids)bump(by,cardInfo(id)?.type);
  const top=leader(log.played),combo=leader(log.combos),best=leader(log.accounted);
  const xp=run.campaign?.xp||[0,0,0], boss=Campaign.weekBoss(run);
  const need=Math.max(2,5-(run.perks.find(p=>p.id==='efficient')?.stacks||0)+(run.eventId==='inefficient'?2:0));
  const [kind,qty]=leader(by)||['bull',0];
  const hint=(TYPES[kind]?.ko||kind)+' '+qty+'장 → 콤보 '+need+'장 · '+(qty>=need?'인접 배치 가능':'덱에 '+(need-qty)+'장 더 필요')+(run.perks.some(p=>p.id==='control_freak')?' · 통제광으로 재배열':'');
  const bars=Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([id,count])=>{
    const n=Math.round(count*100/ids.length);
    return '<div class="mix-bar"><b>'+familyArt(id,'sm')+' '+(TYPES[id]?.ko||'기타')+'</b><i><span style="width:'+n+'%"></span></i>'+count+'장 · '+n+'%</div>';
  }).join('');
  const goals=Campaign.paths.map(([name,hint],i)=>{
    const key=i*3+boss.id;
    return '<p><b>'+name+' Lv.'+Campaign.rank(xp[i])+'</b> · '+(xp[i]>=6?'완성':'완성까지 '+(6-xp[i])+'일')+'<br>'+hint+' → '+Campaign.legends[key]+(log.stars?.includes(key)?' ✓':'')+'</p>';
  }).join('');
  return '<section class="jr-box"><strong>덱 구성 · '+ids.length+'장</strong>'+bars+swapLab(run,ids)+
    '<p>'+hint+'</p>'+
    '<p>최다 사용 · '+(top?titleOf(top[0])+' '+top[1]+'회':'기록 전')+'<br>최다 조합 · '+(combo?safeLabel(combo[0])+' '+combo[1]+'회':'기록 전')+'</p>'+
    runTable(log)+(best&&best[1]>0?'<p>기여 1위 · '+titleOf(best[0])+' '+exact(best[1])+'</p>':'')+
    '<strong>이번 주 전설 경로</strong>'+goals+'<small>Lv.3과 희귀 조합으로 격파하세요. 필수전은 경로 2개 이상과 정확한 피해가 필요합니다.</small><p>보유 효과 · '+(run.perks.map(x=>PERKS_BY_ID[x.id]?.ko).filter(Boolean).join(' · ')||'없음')+'</p></section>';
}
function calendarBook() {
  const marks=meta.trophies?.days||{};
  const today=new Date(todaySeed()+'T00:00:00Z');
  const cells=Array.from({length:28},(_,i)=>{
    const day=new Date(today.getTime()-(27-i)*86400000).toISOString().slice(0,10);
    return '<span title="'+day+'" class="'+(marks[day.replaceAll('-','')]?'marked':'')+'">'+day.slice(5).replace('-','/')+'</span>';
  }).join('');
  const gallery=[...Campaign.bosses,'편집 감시관','징세관','월가의 심판자'].map((name,i)=>{
    return '<button type="button" data-rival="'+i+'">'+bossArt(i)+'<b>'+name+'</b><small>'+Number(meta.rivals?.[name]||0)+'회 격파</small></button>';
  }).join('');
  return '<details class="jr-box"><summary>보스 갤러리 · 최근 28일 도전</summary><div class="jr-grid">'+gallery+'</div><strong>일일 인장 · '+Object.keys(marks).length+'개</strong><div class="jr-dates">'+cells+'</div><small>새 기록부터 보스별 격파를 구분합니다. 이전 기록은 전설 도감의 주차별 합계에만 포함됩니다.</small></details>';
}
const goalTips={
  "insider": "같은 타입의 상승 카드를 붙이고 상승이 약한 날은 이동 비용을 아끼세요.",
  "black_swan": "드래프트에서 표식 카드를 먼저 확보하세요.",
  "falling_knife": "자주 뽑는 상승 카드를 먼저 강화하고 흑자일에 발동하세요.",
  "ape": "원숭이 카드를 남겨 발동일을 늘리세요.",
  "plutocrat": "하락 카드가 모인 날 공매도로 이익을 내세요.",
  "crowd": "같은 타입 사이에 카드를 옮겨 콤보를 만드세요.",
  "flies": "아직 부패시키지 않은 타입을 골라 삭제하세요.",
  "hand": "투자자 두 장을 한 날에 발동할 수 있도록 모으세요.",
  "big_pharma": "약 구매 비용을 남기고 장 마감 전에 복용하세요.",
  "computer": "시스템 카드를 붙여 콤보를 발동하세요.",
  "limitless": "아직 발동하지 않은 타입을 드래프트에서 우선하세요."
};
function lossPlan(run){
  const q=Campaign.objective(run), boss=Campaign.encounter(run), task=Campaign.mandate(run);
  const gap=getWeeklyTarget(run)-run.balance;
  const tips=[];
  if(boss.required && boss.hit<boss.hp){
    tips.push(boss.name+' 체력 '+(boss.hp-boss.hit)+' 남음 · '+(boss.final && boss.stage===1?'금요일 전에 4피해를 채워 Ⅱ단계를 여세요.':boss.stage===3?'전날과 다른 경로로 흑자를 내 추가 피해를 노리세요.':'수요일은 경로 교체, 금요일은 두 경로 동시 발동으로 방어를 깨세요.'));
  }
  if(task && run.arc.failed)tips.push(task.name+' '+task.count+'/'+task.goal+' · '+['월요일과 화요일의 성장 경로를 다르게 선택하세요.','상승 거래와 콤보를 함께 내거나 희귀 조합을 한 번 발동하세요.','월요일부터 작은 흑자를 확보한 뒤 위험을 늘리세요.'][task.id-1]);
  if(run.arc?.missed){
    if(q.count<q.target)tips.push(q.title+' · '+(q.target-q.count)+' 부족. '+goalTips[run.characterId]);
    if(q.sideMissing)tips.push('은관 · '+q.sideText+' · 주간 보스에서 해당 경로를 우선하세요.');
    if(q.mode===2 && q.hint!=='경로 완성')tips.push(q.modern?'왕중왕 · '+q.hint:'Lv.2 세 경로 또는 두 경로와 전설 진화를 준비하세요.');
  }
  if(gap>0)tips.push('목표까지 '+formatMoney(gap)+' 부족 · 목요일부터 유료 이동과 버리기를 줄이고 유리한 방향에 거래를 집중하세요.');
  const ids=deckIds(run).filter(id=>cardInfo(id)), net=run.journal?.accounted||{};
  const order=[...new Set(ids)].sort((a,b)=>(net[a]||0)-(net[b]||0));
  const low=order[0],high=order.at(-1);
  const copies=id=>ids.filter(x=>x===id).length;
  const cards=[];
  if(net[low]<0)cards.push(titleOf(low)+' '+copies(low)+'장 · 누적 '+exact(net[low])+' · '+(copies(low)>1?'중복 한 장을 정리 후보로 두세요.':'다음 판에서는 사용 시점을 바꿔 보세요.'));
  if(net[high]>0)cards.push(titleOf(high)+' '+copies(high)+'장 · 누적 '+exact(net[high])+' · 같은 타입을 붙여 콤보를 노리세요.');
  const count=Object.create(null);
  for(const id of ids){const type=cardInfo(id).type;count[type]=(count[type]||0)+1;}
  const best=leader(count);
  if(best)cards.push((TYPES[best[0]]?.ko||'주력')+' '+best[1]+'장 · '+(best[1]<5?'이 타입을 5장까지 모아 콤보를 준비하세요.':'5장 이상을 붙여 배율을 노리세요.'));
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
  const char=run.characterId;
  const reason=run.arc?.failed?'변칙 미달':run.arc?.missed?missedGoal(run):wonRun?'최종 관문 통과':Campaign.encounter(run).required&&Campaign.weekBoss(run).hit<Campaign.weekBoss(run).hp?'보스 생존 · 경로 전환과 복합 발동을 노리세요':'목표 미달 · 후반 지출과 손실을 확인하세요';
  return '<section class="jr-box recap"><header>'+face(char)+'<strong>'+CHARS_BY_ID[char].ko+' · '+reason+'</strong></header>'+nextHunt(char)+graph+
    '<small>일별 마감 자산 · 최근 '+list.length+'일 '+(values.length?formatMoney(lo)+' ~ '+formatMoney(hi):'')+'</small>'+
    arcLine(run,wonRun)+(wonRun?'':lossPlan(run))+rematch(run)+runTable(j)+(mvp&&mvp[1]>0?'<div class="jr-mvp">'+printArt(mvp[0])+'<span>MVP · '+titleOf(mvp[0])+'<br><small>'+exact(mvp[1])+'</small></span></div>':'')+
    weeklyChart(rows,j,char)+
    '<p>최고의 날 · '+(j.best?j.best.w+'주 '+j.best.d+'일 '+formatMoney(j.best.profit):'—')+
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
  ctx.fillStyle='#ffdd96';ctx.font='bold 38px sans-serif';ctx.fillText('인사이더 트레이딩',48,82);
  ctx.font='24px sans-serif';ctx.fillStyle='#ebf4fc';
  lines.forEach((line,i)=>ctx.fillText(line,48,134+i*40,740));
  const pts=panel.querySelector('polyline')?.points;
  if(pts){ctx.beginPath();for(const pt of pts)ctx.lineTo(45+pt.x*2.5,canvas.height-106+pt.y);ctx.strokeStyle='#6cf7c0';ctx.stroke()}
  const a=document.createElement('a');a.download='인사이더 트레이딩-결과.png';a.href=canvas.toDataURL();a.click();
});

function trophyPanel() {
  const a=meta.trophies || {};
  const days=Object.keys(a.days||{}).length;
  const count=Object.keys(a.legends||{}).length;
  return `<section class="boss-panel collection">
    <strong>전설 도감 · ${count}/9</strong>
    <p>행은 성장 경로, 열은 보스입니다. Lv.3 경로로 희귀 조합과 격파를 함께 달성하세요. 필수전은 경로 2개 이상과 남은 체력에 딱 맞는 피해가 필요하며 기존 주차의 보스 칸에 기록됩니다. 희귀 보상 계산 시 주간 목표액 초과 수익은 절반만 반영합니다.</p>
    <div class="legend-grid"><b>격파</b>${Campaign.bosses.map((name,i)=>`<span>${bossIcon(i)}${name} ${Number(a.bosses?.[i]||0)}회</span>`).join('')}
    ${Campaign.paths.map(([name],i)=>`<b>${a.mastery?.[i]?'★ ':''}${name}</b>`+Campaign.legends.slice(i*3,i*3+3).map((label,j)=>`<button type="button" ${a.legends?.[i*3+j]?'class="won" data-star="'+(i*3+j)+'"':'disabled'}>${legendSigil(i*3+j)}${label}</button>`).join('')).join('')}</div>
    <p>획득한 전설을 눌러 연출과 효과음을 다시 재생하세요. 경로를 3단계까지 키우면 ★를 얻습니다. 일일 도전을 완수하면 날짜별로 인장 1개를 얻습니다.</p>
    <strong>일일 인장 · ${days}개</strong><div class="seal-row">${[1,3,7,14,30].map((n,i)=>`<span class="${days>=n?'won':''}">${['동','은','금','백금','왕관'][i]}<br>${days>=n?'✓':n+'일'}</span>`).join('')}</div>
  </section>`;
}
function campaignResult(r) {
  if (!r) return '';
  const bits=[];
  if(r.rotation)bits.push('교대 수익 +'+formatMoney(r.rotation));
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
  if (r.reward) bits.push('계약 성공 +4T');
  if (r.fee) bits.push('수수료 −'+formatMoney(r.fee));
  if (r.legend!==null) bits.push('★ 전설 '+Campaign.legends[r.legend]+' · 다음 마감부터 '+Campaign.evolutions[r.legend]);
  if (r.kill) bits.push((r.name||Campaign.bosses[r.id])+' 격파 +1T');
  if (r.complete) bits.push(Campaign.paths[r.route][0]+' 완성 +2T');
  else if (r.up) bits.push(Campaign.paths[r.route][0]+' Lv.'+r.level);
  if (r.bonus) bits.push('+'+formatMoney(r.bonus));
  if (r.stamp) bits.push('일일 인장 획득');
  if (r.hit<r.hp && !r.damage) bits.push('피해 0 · 보스 패턴 확인');
  if (!bits.length && r.damage) bits.push(Campaign.bosses[r.id]+' 체력 −'+r.damage);
  return bits.length ? `<div class="boss-result ${r.legend!==null?'gold':''}">${bits.join(' · ')}</div>` : '';
}

function rareShelf(run) {
  const entries = Object.entries(RARE_PLAYS);
  const found = meta.rareFinds || {};
  const ready = run?.phase === 'market' ? rareCandidates(run) : [];
  const count = entries.filter(([id])=>found[id]).length;
  const next = entries.find(([id])=>!found[id]);
  return `<section class="rare-shelf">
    <header>희귀 조합 <b>${count}/3 발견</b></header>
    <small>발견 종류에 따라 보너스 증가 · 주간 목표액 초과 수익은 절반만 반영합니다.</small>
    <div class="rare-steps">${RARE_RATES.map((n,i)=>`<b class="${i<Object.keys(run?.rareBook||{}).length?'lit':''}">${i+1}종 +${n}%</b>`).join('')}</div>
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
  return `<div class="rare-result">${hit.first?'★ 첫 발견':'★'} ${RARE_PLAYS[hit.id][0]} · ${hit.reduced?"감액 적용":"+"+hit.rate+"%"} (${formatMoney(hit.bonus)})</div>`;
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
  if (!tile || tile.classList.contains('unseen')) return;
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

function showRecords() {
  openModal('클리어 기록', `<div class="run-stats">도전 ${meta.runsPlayed}회 · 승리 ${meta.wins}회 · 최고 ${meta.bestWeek}주차</div>
    <small>캐릭터별 클리어 횟수는 v21부터 기록됩니다.</small>${clearBoard()}`);
}

function showCodexModal() {
  const types = Object.values(TYPES).map(t => [t.id, t.ko]);
  const html = `<div class="collection-count">카드 발견 <meter class="jr-found" min="0" max="${CARDS.length}" value="${meta.seenCards.length}"></meter> <strong>${meta.seenCards.length} / ${CARDS.length}</strong></div>
<nav class="shelf-tabs"><button data-shelf="cards" aria-pressed="true">카드</button><button data-shelf="items" aria-pressed="false">특전 · 알약</button></nav>
    <div class="album">${albumTools(types, CARDS.length)}
    ${types.map(([id, label]) => {
      const cards = CARDS.filter(c => c.type === id);
      if (!cards.length) return '';
      return `<section class="album-group"><h3>${typeSpr(id,true)} ${label} · ${cards.filter(c=>meta.seenCards.includes(c.id)).length}/${cards.length}</h3>
        <div class="album-grid">${cards.map(c=>`<button type="button" class="album-entry rank-${cardRank(c.id)} ${c.color} ${meta.seenCards.includes(c.id)?'':'unseen'}" data-grade="${cardRank(c.id)}" data-family="${id}" data-collect="${c.id}">
          ${printArt(c.id)}<b class="collect-title">${meta.seenCards.includes(c.id)?"✓ "+esc(c.ko):"미발견"}</b>
          <span class="collect-copy">${esc(c.desc)}</span></button>`).join('')}</div></section>`;
    }).join('')}</div>
    <div class="extras" hidden><p style="color:var(--muted)">발견: 카드 ${meta.seenCards.length}/${CARDS.length} · 특전 ${meta.seenPerks.length}/${PERKS.length} · 알약 ${meta.seenPills.length}/${PILLS.length} · 이벤트 ${meta.seenEvents.length}/${EVENTS.length}</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:5px;margin-bottom:8px">
      ${Object.values(TYPES).map(t => `<div style="display:flex;align-items:center;gap:6px;padding:4px 7px;border-radius:4px;border:1px solid ${t.color};font-size:11px">${typeSpr(t.id, true)}<b style="color:${t.color}">${esc(t.ko)}</b></div>`).join('')}
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:5px">
      ${PERKS.map(p => `<div style="display:flex;align-items:center;gap:6px;padding:4px;border:1px solid ${p.cursed ? 'var(--purple)' : 'var(--neon-dim)'};border-radius:4px;font-size:10.5px">${perkSpr(p)}<div><b style="color:${p.cursed ? 'var(--purple)' : 'var(--gold)'}">${esc(p.ko)}</b><br><span style="color:var(--muted)">${esc(p.desc)}</span></div></div>`).join('')}
    </div>
    <details><summary>알약 도감 (${PILLS.length})</summary>
      ${PILLS.map(p => `<p class="pill-entry">${pillSpr(p.id)}<span><b>${esc(p.ko)}</b> · ${esc(p.desc)}</span></p>`).join('')}
    </details></div>
  `;
  openModal('카드 도감', html);
}

// --- Drag & Drop Reordering ---
document.addEventListener('dragstart', (e) => {
  const card = e.target.closest('.q-card[data-idx]');
  if (!card || animating) return;
  dragFrom = Number(card.dataset.idx);
  e.dataTransfer?.setData('text/plain', String(dragFrom));
});
function markMove(e,from){
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.q-card[data-idx]');
  const prev=document.querySelector('.move-target');
  if(prev===target)return;
  prev?.classList.remove('move-target');
  if(target&&Number(target.dataset.idx)!==from)target.classList.add('move-target');
}
function clearMove(){
  document.querySelector('.move-target')?.classList.remove('move-target');
}
document.addEventListener('dragend',()=>{dragFrom=-1;clearMove()});
document.addEventListener('dragover', (e) => {
  if(dragFrom>=0)markMove(e,dragFrom);
  if (e.target.closest('.q-card[data-idx]')) e.preventDefault();
});
document.addEventListener('drop', (e) => {
  const card = e.target.closest('.q-card[data-idx]');
  if (!card || dragFrom < 0 || animating || !state) return;
  e.preventDefault();
  const to = Number(card.dataset.idx);
  if (to !== dragFrom) {
    const r = moveCard(state, dragFrom, to);
    if (r.ok) { selectedSlot = to; sfx.click(); persist(); render(); }
    else showToast(r.reason || '이동 불가');
  }
  dragFrom = -1;
});

// --- Touch / Pointer Drag Reordering (for mobile phones) ---
let touchDragFrom = -1;
document.addEventListener('pointercancel',()=>{touchDragFrom=-1;});
window.addEventListener('blur',()=>{touchDragFrom=-1;});
let touchStartX = 0;
let touchStartY = 0;
document.addEventListener('pointermove',e=>{
  if(touchDragFrom>=0&&Math.hypot(e.clientX-touchStartX,e.clientY-touchStartY)>=18)markMove(e,touchDragFrom);
},{passive:true});
for(const evt of ['blur','pointerup','pointercancel','drop','pointerdown'])window.addEventListener(evt,clearMove,true);
let suppressClickAfterDrag = false;
document.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch') return;
  if(!e.isPrimary){touchDragFrom=-1;return;}
  const card = e.target.closest('.q-card[data-idx]');
  if (!card || animating || !state || state.phase !== 'market') return;
  touchDragFrom = Number(card.dataset.idx);
  touchStartX = e.clientX;
  touchStartY = e.clientY;
});
document.addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'touch' || touchDragFrom < 0) return;
  const dx = e.clientX - touchStartX;
  const dy = e.clientY - touchStartY;
  const from = touchDragFrom;
  touchDragFrom = -1;
  if (Math.hypot(dx, dy) < 18) return;
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const target = el?.closest?.('.q-card[data-idx]');
  if (!target || !state || animating) return;
  const to = Number(target.dataset.idx);
  if (to !== from) {
    suppressClickAfterDrag = true;
    setTimeout(() => { suppressClickAfterDrag = false; }, 120);
    const r = moveCard(state, from, to);
    if (r.ok) { selectedSlot = to; sfx.click(); persist(); render(); }
    else showToast(r.reason || '이동 불가');
  }
});

// --- Click Delegation ---
document.addEventListener('click', (e) => {
  if (suppressClickAfterDrag) { suppressClickAfterDrag = false; return; }
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;

  if(act==='recap' && state){openModal('거래 결산',finishSummary(state,state.phase==='victory'));return;}
  if(act==='analysis' && state){openModal('덱 분석',deckPulse(state));return;}
  if(act==='back-style'){cycleBack();persist();render();showOptionsModal();return;}
  if(act==='quiet-fx'){meta.quietFx=!meta.quietFx;persist();render();showOptionsModal();return;}
  if((act==='same-seed'||act==='new-route') && state && ['gameover','victory'].includes(state.phase)){
    const {seed,characterId,difficultyId,daily}=state;
    modal.close();
    const fresh=act==='new-route', twist=state.arc?.twist;
    state=createRun({seed:fresh?undefined:seed,characterId,difficultyId,quest:state.arc?.mode});
    state.arc.twist=twist;
    if(fresh)state.focusPath=Number(btn.dataset.arg);
    if(!fresh && daily===todaySeed().replaceAll('-',''))state.daily=daily;
    reportScreen=false;deckViewTab=null;selectedSlot=-1;lastDayProfitDiff=null;
    animLog='개장 기다리는 중...';persist();render();sfx.bell();return;
  }
  if (act === 'zoom-card') {
    if(!deckViewTab && selectedSlot>=0){openFan(selectedSlot);return;}
    const def = CARDS_BY_ID[btn.dataset.id];
    const inst = state.queue[selectedSlot];
    const selected = deckViewTab ? state.deck.find(c => String(c.uid) === deckInspectId) : inst;
    openModal(def.ko, `<div class="collector-view">${printArt(def.id)}
      <b>${ranksKo[cardRank(def.id)]} · ${esc(TYPES[def.type]?.ko)} · ${esc(cardShortBadge(def, selected || {}))}</b><p>${cardDetail(def, selected)}</p></div>`);
    return;
  }
  if (act === 'close-modal') { modal.close(); return; }
  if (act === 'toggle-mute') { meta.muted = !meta.muted; audio.syncPrefs(); persist(); render(); return; }
  if (act === 'toggle-bgm') {
    meta.bgmMuted = !meta.bgmMuted;
    if (!meta.bgmMuted) { meta.muted = false; audio.unlock(); audio.startBgm(); }
    else audio.stopBgm();
    persist();
    showToast(meta.bgmMuted ? 'BGM 꺼짐' : '♪ 트레이딩 BGM 켜짐');
    render();
    return;
  }
  if (act === 'tut-skip') { tutStep = -1; meta.tutorialDone = true; persist(); renderTutorialOverlay(); app.scrollTop=0;window.scrollTo(0,0); dealQueue(); return; }
  if (act === 'tut-prev') { tutStep = Math.max(0, tutStep - 1); sfx.click(); renderTutorialOverlay(); return; }
  if (act === 'tut-next') {
    sfx.click();
    if (tutStep >= TUTORIAL_STEPS.length - 1) { tutStep = -1; meta.tutorialDone = true; persist(); }
    else tutStep++;
    renderTutorialOverlay();
    if(tutStep<0)app.scrollTop=0;
    dealQueue();
    return;
  }
  if (act === 'toggle-fs') { toggleFullscreen().then(() => { if (modal.open) showOptionsModal(); }); return; }
  if (act === 'toggle-landscape') { toggleLandscape(); if (modal.open) showOptionsModal(); return; }
  if (act === 'cycle-speed') { meta.speed = meta.speed === 1 ? 2 : (meta.speed === 2 ? 4 : (meta.speed === 4 ? 8 : 1)); persist(); render(); if (modal.open) showOptionsModal(); return; }
  if (act === 'open-help') {
    if (uiScreen === 'play' && state?.phase === 'market' && !reportScreen && !animating) { tutStep = 0; renderTutorialOverlay(); }
    else showHelpModal();
    return;
  }
  if (act === 'daily-seed') {
    seedInput = todaySeed();
    showToast('오늘의 시드 선택 완료 · 새 런 시작을 눌러 도전하세요.');
    document.querySelector('#seed-input').value = seedInput;
    return;
  }
  if (act==='pact' || act==='campaign' || act==='focus-path') {
    if (!state || animating || state.phase!=='market') return;
    if (act==='pact' && Campaign.acceptPact(state)) persist();
    if (act==='focus-path') { state.focusPath=state.focusPath===Number(btn.dataset.arg)?null:Number(btn.dataset.arg); persist(); }
    const offset=act==='campaign'?0:modal.scrollTop;
    openModal('주간 보스', campaignPanel(state));
    modal.scrollTop=offset;
    return;
  }
  if (act === 'rare-book') { openModal('조합 수첩',rareShelf(state)); return; }
  if (act === 'open-records') { showRecords(); return; }
  if (act === 'open-codex') { showCodexModal(); return; }
  if (act === 'bulletin' && state) { showBulletin(); return; }
  if (act === 'read-guide') { modal.close(); showHelpModal(); return; }
  if (act === 'open-options') { showOptionsModal(); return; }
  if (act === 'set-lang') {
    meta.lang = btn.dataset.lang === 'en' ? 'en' : 'ko';
    persist();
    render();
    showOptionsModal();
    return;
  }
  if (act === 'toggle-bgm-opt') {
    meta.bgmMuted = !meta.bgmMuted;
    if (!meta.bgmMuted) { meta.muted = false; audio.unlock(); audio.startBgm(); }
    else audio.stopBgm();
    persist();
    showOptionsModal();
    return;
  }
  if (act === 'toggle-mute-opt') {
    meta.muted = !meta.muted;
    audio.syncPrefs();
    persist();
    showOptionsModal();
    return;
  }
  if (act === 'open-help-opt') {
    modal.close();
    if (uiScreen === 'play' && state?.phase === 'market' && !reportScreen && !animating) { tutStep = 0; renderTutorialOverlay(); }
    else showHelpModal();
    return;
  }
  if (act === 'set-popup-size') {
    meta.popupSize = btn.dataset.size === 'normal' ? 'normal' : 'large';
    persist();
    showOptionsModal();
    return;
  }
  if (act === 'open-deck' && state) {
    sfx.click();
    deckViewTab = deckViewTab ? null : 'all';
    deckInspectId = null;
    render();
    return;
  }
  if (act === 'cycle-deck-prev' && state) {
    const order = ['all', 'remain', 'queue'];
    const cur = deckViewTab ? order.indexOf(deckViewTab) : 0;
    deckViewTab = order[(cur + order.length - 1) % order.length];
    deckInspectId = null;
    sfx.click();
    render();
    return;
  }
  if (act === 'cycle-deck-next' && state) {
    const order = ['all', 'remain', 'queue'];
    const cur = deckViewTab ? order.indexOf(deckViewTab) : -1;
    deckViewTab = order[(cur + 1) % order.length];
    deckInspectId = null;
    sfx.click();
    render();
    return;
  }
  if (act === 'set-deck-tab' && state) {
    deckViewTab = btn.dataset.tab || 'all';
    deckInspectId = null;
    sfx.click();
    render();
    return;
  }
  if (act === 'close-deck') {
    deckViewTab = null;
    deckInspectId = null;
    sfx.click();
    render();
    return;
  }
  if (act === 'inspect-deck-card') {
    const scroll = app.querySelector('.deck-grid').scrollTop;
    deckInspectId = deckInspectId === btn.dataset.id ? null : btn.dataset.id;
    sfx.click();
    render();
    app.querySelector('.deck-grid').scrollTop = scroll;
    return;
  }
  if (act === 'close-report') {
    sfx.click();
    closeReportScreen();
    return;
  }
  if (act === 'sel-char' || act === 'sel-diff') seedInput = document.getElementById('seed-input').value;
  if (act === 'sel-char') { selChar = btn.dataset.id; sfx.click(); render(); showSelection(); return; }
  if (act === 'sel-diff') { selDiff = btn.dataset.id; sfx.click(); render(); return; }
  if (act === 'go-title') {
    hideToast();
    reportScreen = false; deckViewTab = null; lastDayProfitDiff = null;
    if (state && state.phase === 'gameover') { state = null; meta.run = null; persist(); }
    uiScreen = 'title'; tutStep = -1; render(); return;
  }
  if (act === 'reset-save') {
    state = null; meta.run = null; animating = false; animTicks = []; animIdx = -1; tutStep = -1;
    reportScreen = false; deckViewTab = null; lastDayProfitDiff = null;
    uiScreen = 'title'; persist(); render();
    showToast('저장 데이터를 초기화했습니다.');
    return;
  }
  if (act === 'resume-run' && state && state.phase !== 'gameover') { uiScreen = 'play'; render(); return; }

  if (act === 'start-run') {
    const inp = document.getElementById('seed-input');
    seedInput = inp ? inp.value.trim() : '';
    state = createRun({ quest:questMode, seed: seedInput, characterId: selChar, difficultyId: selDiff });
    if (seedInput === todaySeed()) state.daily=seedInput.replaceAll('-','');
    else if(meta.wins)state.arc.twist=modifier;
    toastEl.classList.remove('show');
    uiScreen = 'play';
    selectedSlot = -1;
    reportScreen = false; deckViewTab = null; lastDayProfitDiff = null;
    animLog = '개장 기다리는 중...';
    tutStep = meta.tutorialDone ? -1 : 0;
    persist();
    render();
    sfx.bell();
    if (!meta.tutorialDone) {
      meta.tutorialDone = true;
      persist();
      renderTutorialOverlay();
    }
    return;
  }

  if (!state || animating) return;

  if (act === 'select-slot') {
    const idx = Number(btn.dataset.idx);
    selectedSlot = selectedSlot === idx ? -1 : idx;
    sfx.click();
    render();
  } else if (act === 'move-left' && selectedSlot > 0) {
    const r = moveCard(state, selectedSlot, selectedSlot - 1);
    if (r.ok) { selectedSlot--; sfx.click(); persist(); render(); } else showToast(r.reason || '이동 불가');
  } else if (act === 'move-right' && selectedSlot >= 0) {
    const r = moveCard(state, selectedSlot, selectedSlot + 1);
    if (r.ok) { selectedSlot++; sfx.click(); persist(); render(); } else showToast(r.reason || '이동 불가');
  } else if (act === 'discard-card' && selectedSlot >= 0) {
    const r = discardCard(state, selectedSlot);
    if (r.ok) { sfx.click(); persist(); render(); } else showToast(r.reason || '버리기 불가');
  } else if (act === 'upgrade-card' && selectedSlot >= 0) {
    const r = upgradeCard(state, selectedSlot);
    if (r.ok) { sfx.combo(); persist(); render();
      const id = state.queue[selectedSlot].cardId;
      showReceipt(printArt(id), CARDS_BY_ID[id].ko + ' ★ 강화', '추가 발동 +1 · 비용 ' + r.cost + 'T');
      app.querySelector('.q-card.selected')?.classList.add('upgrade-hit'); } else showToast(r.reason || '강화 불가');
  } else if (act === 'rot-card' && selectedSlot >= 0) {
    const r = rotCard(state, selectedSlot);
    if (r.ok) { selectedSlot = -1; sfx.token(); showToast('부패 완료 (+2T)'); persist(); render(); } else showToast(r.reason || '부패 불가');
  } else if (act === 'inspect-pill') {
    showPillModal(Number(btn.dataset.idx));
  } else if (act === 'confirm-use-pill') {
    const r = usePill(state, Number(btn.dataset.idx));
    modal.close();
    if (r.ok) { sfx.pill(); showToast(r.msg); persist(); render(); }
  } else if (act === 'confirm-sell-pill') {
    const r = sellPill(state, Number(btn.dataset.idx));
    modal.close();
    if (r.ok) { sfx.token(); showToast('알약 판매 (+2T)'); persist(); render(); }
  } else if (act === 'use-pill') {
    const r = usePill(state, Number(btn.dataset.idx));
    if (r.ok) { sfx.pill(); showToast(r.msg); persist(); render(); }
  } else if (act === 'sell-pill') {
    const r = sellPill(state, Number(btn.dataset.idx));
    if (r.ok) { sfx.token(); showToast('알약 판매 (+2T)'); persist(); render(); }
  } else if (act === 'exec-trade') {
    runAnimatedDay('trade');
  } else if (act === 'exec-skip') {
    runAnimatedDay('skip');
  } else if (act === 'exec-short') {
    runAnimatedDay('short');
  } else if (act === 'pick-draft') {
    const {side, idx} = btn.dataset;
    const r = pickDraftCard(state, side, Number(idx));
    if (r.ok) {
      sfx.click(); persist(); render();
      const picked = app.querySelector(`[data-side="${side}"][data-idx="${idx}"]`);
      if (picked?.classList.contains('picked')) picked.classList.add('pick-hit');
    } else showToast(r.reason || '선택 불가');
  } else if (act === 'reroll-draft') {
    const r = rerollDraft(state);
    if (r.ok) { sfx.click(); persist(); render(); app.querySelector('.am-inside')?.classList.add('dealing-offers'); } else showToast(r.reason || '토큰 부족');
  } else if (act === 'buy-pill') {
    const {pillId, price} = state.shop.pills[Number(btn.dataset.idx)];
    const r = buyPill(state, Number(btn.dataset.idx));
    if (r.ok) { sfx.token(); persist(); render();
      showReceipt(pillSpr(pillId), PILLS_BY_ID[pillId].ko, '구매 −' + price + 'T · 보유 ' + state.tokens + 'T'); } else showToast(r.reason || '구매 불가');
  } else if (act === 'open-perk-box') {
    const cost = state.shop.perkBox.price;
    const r = openPerkBox(state);
    if (r.ok) {
      sfx.combo(); persist(); render();
      showReceipt(perkSpr({id:'box'}), '특전 상자 개봉', '구매 −' + cost + 'T');
    } else showToast(r.reason || '토큰 부족');
  } else if (act === 'pick-perk') {
    const r = pickPerk(state, Number(btn.dataset.idx));
    if (r.ok) { sfx.win(); persist(); render();
      const perk = PERKS_BY_ID[r.perkId];
      showReceipt(perkSpr(perk), perk.ko, '특전 획득'); } else showToast(r.reason || '슬롯 부족');
  } else if (act === 'skip-perk') {
    const r = skipPerkBox(state);
    if (r.ok) { sfx.token(); showToast(`특전 건너뛰기 (+${r.refund}T)`); persist(); render(); }
  } else if (act === 'finish-am') {
    const r = finishAftermarket(state);
    if (r.ok) { selectedSlot = -1; reportScreen = false; deckViewTab = null; lastDayProfitDiff = null; sfx.click(); persist(); render(); } else showToast(r.reason || '드래프트 미완료');
  } else if (act === 'next-week') {
    proceedNextWeek(state, false);
    reportScreen = false; deckViewTab = null; lastDayProfitDiff = null;
    sfx.win();
    if (state.lastSplit) {
      showToast(`✂ 액면 분할(1:${state.lastSplit.factor})! 주가 ${formatPrice(state.lastSplit.from)} → ${formatPrice(state.lastSplit.to)}`);
    }
    persist();
    render();
  } else if (act === 'enter-endless') {
    proceedNextWeek(state, true);
    reportScreen = false; deckViewTab = null; lastDayProfitDiff = null;
    sfx.win();
    if (state.lastSplit) {
      showToast(`✂ 액면 분할(1:${state.lastSplit.factor})! 주가 ${formatPrice(state.lastSplit.from)} → ${formatPrice(state.lastSplit.to)}`);
    }
    persist();
    render();
  } else if (act === 'pick-conn') {
    const type = btn.dataset.type;
    if (pickConnection(state, type, btn.dataset.gift === '1').ok) {
      sfx.combo(); persist(); render();
      unlockNotice(typeSpr(type), TYPES[type].ko + ' 카드');
    }
  } else if (act === 'inspect-perk') {
    const pk = state.perks.find(x => x.id === btn.dataset.id);
    const p = PERKS_BY_ID[btn.dataset.id];
    if (p) showPerkModal(p, pk?.stacks || 1, false);
  } else if (act === 'inspect-passive') {
    const c = CHARS_BY_ID[state.characterId];
    if (c) showPerkModal({ ko: c.passiveName, en: c.en, desc: c.passiveDesc, cursed: false }, 1, true);
  }
});

// Live volume sliders in Options modal
document.addEventListener('input', (e) => {
  const opt = e.target?.dataset?.opt;
  if (opt === 'bgmVolume') {
    meta.bgmVolume = Number(e.target.value);
    const lbl = document.getElementById('opt-bgm-val');
    if (lbl) lbl.textContent = `${meta.bgmVolume}%`;
    audio.applyVolumes();
    persist();
  } else if (opt === 'sfxVolume') {
    meta.sfxVolume = Number(e.target.value);
    const lbl = document.getElementById('opt-sfx-val');
    if (lbl) lbl.textContent = `${meta.sfxVolume}%`;
    audio.applyVolumes();
    persist();
  }
});

document.addEventListener('fullscreenchange', render);
document.addEventListener('webkitfullscreenchange', render);
window.addEventListener('resize', () => {
  if (uiScreen === 'play' && state) render();
});

// Snappy keyboard shortcuts (Steam-like feel on PC)
document.addEventListener('keydown', (e) => {
  if (document.querySelector('.album-viewer[open]') || !state || uiScreen !== 'play') return;
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.key === 'Escape') {
    if (modal?.open) { modal.close(); return; }
    if (deckViewTab) { deckViewTab = null; deckInspectId = null; render(); return; }
    if (selectedSlot >= 0) { selectedSlot = -1; render(); }
    return;
  }
  if (modal?.open || animating) return;
  if (e.key === 'd' || e.key === 'D') {
    deckViewTab = deckViewTab ? null : 'all';
    deckInspectId = null;
    sfx.click();
    render();
    return;
  }
  if (e.key === 'ArrowLeft' && selectedSlot > 0 && state.phase === 'market') {
    e.preventDefault();
    const r = moveCard(state, selectedSlot, selectedSlot - 1);
    if (r.ok) { selectedSlot--; sfx.click(); persist(); render(); } else showToast(r.reason || '이동 불가');
    return;
  }
  if (e.key === 'ArrowRight' && selectedSlot >= 0 && selectedSlot < state.queue.length - 1 && state.phase === 'market') {
    e.preventDefault();
    const r = moveCard(state, selectedSlot, selectedSlot + 1);
    if (r.ok) { selectedSlot++; sfx.click(); persist(); render(); } else showToast(r.reason || '이동 불가');
    return;
  }
  if (e.key === ' ' || e.key === 'Enter') {
    if (reportScreen) {
      e.preventDefault();
      sfx.click();
      closeReportScreen();
      return;
    }
    if (state.phase === 'aftermarket' && canFinishAftermarket(state)) {
      e.preventDefault();
      const r = finishAftermarket(state);
      if (r.ok) { selectedSlot = -1; lastDayProfitDiff = null; sfx.click(); persist(); render(); }
      return;
    }
    if (state.phase === 'week_summary') {
      e.preventDefault();
      proceedNextWeek(state, false);
      lastDayProfitDiff = null;
      sfx.win();
      persist();
      render();
    }
  }
});

let earned = medals().map(([, ,n,max])=>n>=max);
installHints({
  "open-records": "업적과 캐릭터별 클리어 기록을 확인합니다.",
  "open-help": "거래 방법과 콤보 규칙을 확인합니다.",
  "open-options": "음량·배속·화면과 튜토리얼을 설정합니다.",
  "open-codex": "발견한 카드와 효과를 검색합니다.",
  "daily-seed": "오늘 날짜로 시작 조건을 맞춥니다.",
  "bulletin": "이번 주 효과와 다음 주 예고를 확인합니다.",
  "open-deck": "덱에 있는 카드를 종류별로 살펴봅니다.",
  "go-title": "타이틀 화면으로 돌아갑니다.",
  "start-run": "선택한 캐릭터와 난이도로 시작합니다."
});
render();
