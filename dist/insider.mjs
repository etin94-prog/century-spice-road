// Main Interactive UI Controller for Insider Trading (Authentic 3-Zone Terminal + Pixel Art)
import {
  TYPES, DIFFICULTIES, DIFFS_BY_ID, CHARACTERS, CHARS_BY_ID,
  CARDS, CARDS_BY_ID, PERKS, PERKS_BY_ID, PILLS, PILLS_BY_ID, EVENTS, EVENTS_BY_ID
} from './insider-data.mjs?v=6';
import {
  createRun, moveCard, discardCard, upgradeCard, rotCard,
  usePill, sellPill, executeDay, pickDraftCard, rerollDraft,
  finishAftermarket, canFinishAftermarket, buyPill, openPerkBox,
  pickPerk, skipPerkBox, proceedNextWeek, pickConnection,
  detectCombos, getWeeklyTarget, getActionCost, getShopPrices,
  getSkipReward, canShortSell, canSkipDay, getEffectiveBuff,
  getMaxInterest, calcDailyInterest
} from './insider-engine.mjs?v=6';
import { renderCandlestickChart, formatPrice, formatMoney } from './insider-chart.mjs?v=6';
import { createInsiderSave } from './insider-save.mjs?v=6';
import { createTradingAudio } from './insider-audio.mjs?v=6';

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
function perkSpriteIdx(p) {
  if (!p) return 6;
  if (p.cursed) return 4;
  if (/token|interest|antiwork|crowlike|consistent|runner/.test(p.id)) return 2;
  if (/short|bear|reaper/.test(p.id)) return 1;
  if (/rapid|sprint|double|control|pay_to/.test(p.id)) return 3;
  if (/pharma|junky|hostile/.test(p.id)) return 5;
  if (/lock|risk/.test(p.id)) return 7;
  return 0;
}
function typeSpr(typeId, sm = false) {
  const idx = TYPE_IDX[typeId] ?? 0;
  return `<span class="spr-type${sm ? ' sm' : ''}" style="--spr-i:${idx}"></span>`;
}
function pillSpr(pillId) {
  const idx = PILL_IDX[pillId] ?? 0;
  return `<span class="spr-pill" style="--spr-i:${idx}"></span>`;
}
function perkSpr(perkDef) {
  const idx = perkSpriteIdx(perkDef);
  return `<span class="spr-perk" style="--spr-i:${idx}"></span>`;
}

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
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
  try {
    if (isFullscreen()) {
      await (document.exitFullscreen?.() || document.webkitExitFullscreen?.());
    } else {
      const el = document.documentElement;
      await (el.requestFullscreen?.() || el.webkitRequestFullscreen?.());
      if (meta.landscape && screen.orientation?.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    }
    showToast(isFullscreen() ? '전체화면 활성화' : '전체화면 종료');
  } catch {
    showToast('이 브라우저에서는 전체화면을 수동(F11 / 홈화면)으로 전환할 수 있습니다.');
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
  showToast(meta.landscape ? '가로모드(와이드 터미널) 켜짐' : '가로모드 해제');
  render();
}

// --- Persistence & State ---
const saveApi = createInsiderSave((remote) => {
  if (remote) {
    meta = remote;
    if (remote.run && !state) state = remote.run;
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
  return s;
}

let meta = saveApi.load();
if (new URLSearchParams(location.search).has('reset')) {
  meta.run = null;
  try {
    localStorage.removeItem('insider-trading-save-v1');
    sessionStorage.removeItem('account-sync-reloaded');
  } catch {}
  try { history.replaceState({}, '', location.pathname + '?v=6'); } catch {}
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
let animLog = '장 개장 준비 완료 — 큐를 확인하고 [거래] 또는 [건너뛰기]를 선택하세요.';
let animPop = null; // { text, cls, id }
let animFlash = ''; // 'shake-big flash-green' | 'shake-big flash-red' | ''
let tutStep = -1; // -1 = hidden, 0..4 = active spotlight tutorial step

const TUTORIAL_STEPS = [
  {
    target: '.stat-card.quota',
    title: '① 금요일 목표(QUOTA) & 월요일 리셋',
    body: '월~금 5거래일 안에 보유 현금을 금요일 목표액 이상으로 불려야 합니다. 매주 월요일 현금은 $1,000으로 리셋되지만 주가는 그대로 이월됩니다!',
  },
  {
    target: '.chart-panel',
    title: '② 실시간 캔들스틱 차트 & 사운드',
    body: '거래(TRADE)나 건너뛰기(SKIP)를 실행하면 카드가 한 장씩 발동하며 캔들이 움직이고, 연속 상승/대폭락에 맞춰 효과음·타격감·배속이 함께 반응합니다.',
  },
  {
    target: '.queue-row',
    title: '③ 10장 카드 큐 & 5장 동종 콤보',
    body: '같은 타입 카드 5장 이상을 나란히 붙이면 황금 줄무늬 콤보가 켜져 2회 발동 + 보너스 토큰을 받습니다. 카드를 드래그하거나 선택해 순서를 바꾸세요(매일 첫 조작 무료!).',
  },
  {
    target: '.action-bar',
    title: '④ 거래(TRADE) vs 건너뛰기(SKIP)',
    body: '거래는 전액 매수 → 장 마감 자동 매도입니다. 건너뛰기는 0주 상태로 +10 토큰을 얻지만 카드가 그대로 발동해 주가를 움직이므로, 고평가된 주가를 낮추는 핵심 전략입니다!',
  },
  {
    target: '.rig-panel',
    title: '⑤ 특전(PERKS) & 알약(PILLS) · 화면 모드',
    body: '특전은 최대 10칸(동일 특전 중첩 가능), 보유 알약은 한 화면에 나란히 2개씩 표시되어 즉시 사용/판매할 수 있습니다. 상단 [↔ 가로] · [⛶ 전체]로 편한 화면을 선택하세요!',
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
  meta.run = state;
  saveApi.save(meta);
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

const DAY_NAMES = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

// --- Rendering (with Error Boundary so a bad save can never freeze the page) ---
function render() {
  try {
    if (uiScreen === 'title' || !state) {
      app.classList.remove('is-play');
      renderTitle();
    } else {
      app.classList.add('is-play');
      renderGame();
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
  const ch = CHARS_BY_ID[selChar] || CHARACTERS[0];
  const diff = DIFFS_BY_ID[selDiff] || DIFFICULTIES[0];
  const fsOn = isFullscreen();
  app.innerHTML = `
    <div class="title-wrap">
      <div class="topbar">
        <div class="topbar-left">
          <a class="brand-link" href="index.html">← 보드게임 선택</a>
          <span style="font-size:12px;color:var(--muted)">기록: ${meta.wins}승 / ${meta.runsPlayed}전 · 최고 ${meta.bestWeek}주차</span>
        </div>
        <div class="topbar-right">
          <button class="pill-btn ${meta.landscape ? 'active' : ''}" data-act="toggle-landscape">↔ 가로모드 ${meta.landscape ? 'ON' : 'OFF'}</button>
          <button class="pill-btn ${fsOn ? 'active' : ''}" data-act="toggle-fs">⛶ 전체화면</button>
          <button class="pill-btn" data-act="open-codex">도감</button>
          <button class="pill-btn" data-act="open-help">튜토리얼</button>
          ${state ? `<button class="pill-btn" style="border-color:var(--red);color:var(--red)" data-act="reset-save">저장 초기화</button>` : ''}
          <button class="pill-btn ${meta.bgmMuted ? '' : 'active'}" data-act="toggle-bgm">${meta.bgmMuted ? 'BGM OFF' : '♪ BGM'}</button>
          <button class="pill-btn" data-act="toggle-mute">${meta.muted ? '🔇' : '🔊'}</button>
        </div>
      </div>

      <div class="hero-banner">
        <img class="hero-art" src="insider-cover.webp" alt="인사이더 트레이딩" onerror="this.style.display='none'">
        <div class="hero-copy">
          <h1>인사이더 트레이딩</h1>
          <p>주식 차트를 카드로 조작해 매주 금요일 목표 금액을 달성하는 월스트리트 덱빌딩 로그라이크.<br>
          가로모드 / 전체화면에서 원작과 동일한 3단 터미널(좌측 현황 · 중앙 차트/특전/알약 · 하단 10장 큐)로 플레이됩니다.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <button class="btn-trade" style="padding:10px 22px" data-act="start-run">▶ 새 런 시작 (${esc(ch.ko)} · ${esc(diff.ko)})</button>
            ${state ? `<button class="btn-primary" data-act="resume-run">이어하기 (${state.week}주차 ${DAY_NAMES[(state.dayInWeek-1)%5]} · ${formatMoney(state.balance)})</button>` : ''}
            <input id="seed-input" type="text" placeholder="시드 (비우면 랜덤)" value="${esc(seedInput)}" style="background:#0a0e18;color:var(--text);border:1px solid var(--border);border-radius:8px;padding:8px 10px;min-height:42px;width:155px;font-family:var(--mono)">
          </div>
        </div>
      </div>

      <div class="am-box">
        <div class="sec-head"><span>난이도 선택 (8단계)</span><span>${esc(diff.desc)}</span></div>
        <div class="diff-row">
          ${DIFFICULTIES.map(d => `
            <button class="diff-btn ${d.id === selDiff ? 'selected' : ''}" data-act="sel-diff" data-id="${d.id}">
              ${esc(d.ko)} <small style="opacity:0.75">(${d.weeks}주)</small>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="am-box">
        <div class="sec-head"><span>트레이더 선택 (10인 + 샌드박스)</span><span>선택됨: ${esc(ch.ko)} — ${esc(ch.passiveName)}</span></div>
        <div class="char-grid">
          ${CHARACTERS.map(c => `
            <button class="char-card ${c.id === selChar ? 'selected' : ''}" data-act="sel-char" data-id="${c.id}">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <b style="color:${c.color}">${esc(c.ko)}</b>
                <span style="font-size:10px;font-family:var(--mono);color:var(--muted)">${esc(c.badge)}</span>
              </div>
              <div style="font-size:11px;font-weight:700;color:var(--gold)">${esc(c.passiveName)}</div>
              <div style="font-size:11px;color:var(--muted);line-height:1.35">${esc(c.passiveDesc)}</div>
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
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
  const marketVal = state.shares > 0 ? state.shares * displayPrice : 0;
  const priceDelta = state.openPrice > 0 ? ((displayPrice - state.openPrice) / state.openPrice) * 100 : 0;
  const fsOn = isFullscreen();

  let lowerHtml = '';
  if (animating || state.phase === 'market') {
    lowerHtml = renderMarketLower(ch, comboMask, comboCount, estShares);
  } else if (state.phase === 'aftermarket') {
    lowerHtml = renderAftermarketLower();
  } else if (state.phase === 'connection') {
    lowerHtml = renderConnectionLower();
  } else {
    lowerHtml = renderWeekEndLower();
  }

  app.innerHTML = `
    <div class="term-shell">
      <!-- ZONE 1: LEFT SIDEBAR -->
      <aside class="term-left">
        <div class="left-brand" style="flex-wrap:wrap;gap:4px">
          <button class="util-btn" data-act="go-title">← 메뉴</button>
          <span class="char-badge" style="color:${ch.color}">${esc(ch.ko)}</span>
          <button class="util-btn ${meta.landscape ? 'active' : ''}" style="border-color:var(--cyan);color:var(--cyan)" data-act="toggle-landscape">↔ 가로</button>
          <button class="util-btn ${fsOn ? 'active' : ''}" style="border-color:var(--gold);color:var(--gold)" data-act="toggle-fs">⛶ 전체</button>
        </div>

        <div class="week-box">
          <div class="week-top">
            <span style="color:var(--gold)">WEEK ${state.week}/${state.endless ? '∞' : state.totalWeeks}</span>
            <span style="color:var(--muted)">DAY ${state.totalDay}</span>
          </div>
          <div class="day-pips">
            ${DAY_NAMES.map((d, i) => {
              const cls = i + 1 < state.dayInWeek ? 'done' : (i + 1 === state.dayInWeek ? 'active' : '');
              return `<div class="day-pip ${cls} ${i === 4 ? 'fri' : ''}">${d}${i === 4 ? '★' : ''}</div>`;
            }).join('')}
          </div>
        </div>

        <div class="stat-card quota">
          <div class="stat-label"><span>FRIDAY QUOTA</span><span>${progress}%</span></div>
          <div class="stat-val val-gold">${formatMoney(target)}</div>
          <div class="quota-bar"><div class="quota-fill" style="width:${progress}%"></div></div>
        </div>

        <div class="stat-card">
          <div class="stat-label"><span>AVAILABLE</span><span>${esc(diff.ko)}</span></div>
          <div class="stat-val ${state.balance >= target ? 'val-green' : ''}">${formatMoney(state.balance)}</div>
          <div class="stat-sub">매수 가능 ${estShares.toLocaleString()}주</div>
        </div>

        <div class="stat-card">
          <div class="stat-label"><span>STOCK PRICE</span><span class="${priceDelta >= 0 ? 'val-green' : 'val-red'}">${priceDelta >= 0 ? '+' : ''}${priceDelta.toFixed(1)}%</span></div>
          <div class="stat-val ${priceDelta >= 0 ? 'val-green' : 'val-red'}">${formatPrice(displayPrice)}</div>
          <div class="stat-sub">MV ${formatMoney(marketVal)} · BUFF <b class="val-cyan">${buff.toFixed(2)}×</b></div>
        </div>

        <div class="stat-card">
          <div class="stat-label"><span>TOKENS</span><span>이자 +${interest}/${maxInt}</span></div>
          <div class="stat-val val-gold">● ${state.tokens}</div>
          <div class="stat-sub">콤보 ${comboCount} · 시드 ${esc(state.seed)}</div>
        </div>

        ${ev ? `<div class="event-chip"><b>⚡ ${esc(ev.ko)}</b><br>${esc(ev.desc)}</div>` : ''}

        <div class="left-utils">
          <button class="util-btn" data-act="open-deck">덱 (${state.deck.length})</button>
          <button class="util-btn" data-act="cycle-speed">배속 ${meta.speed}×</button>
          <button class="util-btn ${meta.bgmMuted ? '' : 'active'}" data-act="toggle-bgm">${meta.bgmMuted ? 'BGM X' : '♪ BGM'}</button>
          <button class="util-btn" data-act="open-help">튜토</button>
          <button class="util-btn" data-act="open-codex">도감</button>
          <button class="util-btn" data-act="toggle-mute">${meta.muted ? '🔇' : '🔊'}</button>
        </div>
      </aside>

      <!-- ZONE 2 & 3: MAIN STAGE -->
      <div class="term-main">
        <!-- ZONE 2: UPPER CHART + PERKS/PILLS -->
        <div class="upper-stage">
          <section class="chart-panel">
            <div class="chart-wrap ${animFlash}">
              <canvas id="chart-canvas"></canvas>
              ${animPop ? `<div class="chart-pop ${animPop.cls}" data-pop-id="${animPop.id}">${esc(animPop.text)}</div>` : ''}
            </div>
            <div class="ticker-log">${esc(animLog)}</div>
          </section>

          <aside class="rig-panel">
            <div class="sec-head"><span>PERKS (${state.perks.length + 1}/${state.maxPerkSlots || 10})</span><span style="color:var(--gold)">클릭 확인</span></div>
            <div class="perk-grid">
              <button class="perk-slot passive" data-act="inspect-passive" title="${esc(ch.passiveDesc)}">
                ${perkSpr({ id: 'passive', cursed: false })}
                <span class="perk-stack" style="color:var(--cyan)">${esc(ch.badge)}</span>
              </button>
              ${Array.from({ length: (state.maxPerkSlots || 10) - 1 }, (_, i) => {
                const pk = state.perks[i];
                if (!pk) return `<div class="perk-slot" style="opacity:0.25">·</div>`;
                const def = PERKS_BY_ID[pk.id];
                return `<button class="perk-slot ${def?.cursed ? 'cursed' : 'filled'}" data-act="inspect-perk" data-id="${pk.id}" title="${esc(def?.ko)}: ${esc(def?.desc)}">
                  ${perkSpr(def)}
                  ${pk.stacks > 1 ? `<span class="perk-stack">×${pk.stacks}</span>` : ''}
                </button>`;
              }).join('')}
            </div>

            <div class="sec-head" style="margin-top:2px"><span>PILLS (${state.pills.length}/${state.maxPillSlots})</span><span>판매 +2T</span></div>
            <div class="pill-list">
              ${state.pills.length === 0 ? `<div style="font-size:10px;color:var(--muted);padding:4px 0">보유 알약 없음</div>` : state.pills.map((pid, idx) => {
                const p = PILLS_BY_ID[pid];
                return `<div class="pill-chip" title="${esc(p?.desc)}">
                  ${pillSpr(pid)}
                  <div class="pill-chip-meta"><b>${esc(p?.ko || pid)}</b></div>
                  <div class="pill-chip-btns">
                    <button data-act="use-pill" data-idx="${idx}" ${animating ? 'disabled' : ''}>사용</button>
                    <button data-act="sell-pill" data-idx="${idx}" ${animating ? 'disabled' : ''}>+2T</button>
                  </div>
                </div>`;
              }).join('')}
            </div>
          </aside>
        </div>

        <!-- ZONE 3: LOWER 10-CARD QUEUE / AFTERMARKET / SUMMARY -->
        ${lowerHtml}
      </div>
    </div>
  `;

  const canvas = document.getElementById('chart-canvas');
  renderCandlestickChart(canvas, {
    openPrice: state.openPrice,
    currentPrice: displayPrice,
    ticks: animTicks.length ? animTicks.slice(0, animIdx + 1) : (state.lastReport?.ticks || []),
    priceHistory: state.priceHistory,
    activeIndex: animating ? animIdx : -1,
    mode: state.lastReport?.mode || 'trade',
  });

  renderTutorialOverlay();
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
    <div class="tut-card" role="dialog" aria-label="단계별 튜토리얼">
      <div class="tut-step">TUTORIAL ${tutStep + 1} / ${TUTORIAL_STEPS.length}</div>
      <h3 class="tut-title">${esc(st.title)}</h3>
      <p class="tut-body">${esc(st.body)}</p>
      <div class="tut-actions">
        <button class="util-btn" data-act="tut-skip">건너뛰기</button>
        <div style="display:flex;gap:6px">
          ${tutStep > 0 ? `<button class="util-btn" data-act="tut-prev">← 이전</button>` : ''}
          <button class="btn-trade" style="min-height:34px;padding:4px 14px;font-size:12.5px" data-act="tut-next">
            ${tutStep >= TUTORIAL_STEPS.length - 1 ? '시작하기 ✓' : '다음 →'}
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);
}

function renderMarketLower(ch, comboMask, comboCount, estShares) {
  const moveCost = getActionCost(state, 'move');
  const discCost = getActionCost(state, 'discard');
  const upgCost  = getActionCost(state, 'upgrade');
  const skipTok  = getSkipReward(state);
  const allowShort = canShortSell(state);
  const allowSkip  = canSkipDay(state);
  const selInst = (selectedSlot >= 0 && selectedSlot < state.queue.length) ? state.queue[selectedSlot] : null;
  const selDef  = selInst ? CARDS_BY_ID[selInst.cardId] : null;

  return `
    <section class="lower-stage">
      <div class="queue-top">
        <div style="font-size:12px;font-weight:800">
          QUEUE (${state.queue.length}장)
          ${comboCount > 0 ? `<span style="color:var(--gold);margin-left:6px">★ COMBO ×${comboCount}</span>` : `<span style="color:var(--muted);font-weight:500;margin-left:6px">드래그 또는 선택 후 이동</span>`}
        </div>
        <div class="queue-actions">
          <button data-act="move-left"  ${!selInst || selectedSlot <= 0 || animating ? 'disabled' : ''}>← 이동 (${moveCost ? `-${moveCost}T` : '무료'})</button>
          <button data-act="move-right" ${!selInst || selectedSlot >= state.queue.length - 1 || animating ? 'disabled' : ''}>이동 → (${moveCost ? `-${moveCost}T` : '무료'})</button>
          <button data-act="discard-card" ${!selInst || animating ? 'disabled' : ''}>버리기 (${discCost ? `-${discCost}T` : '무료'})</button>
          ${ch.hasUpgrade ? `<button style="border-color:var(--green);color:var(--green)" data-act="upgrade-card" ${!selInst || animating ? 'disabled' : ''}>강화 (${upgCost ? `-${upgCost}T` : '무료'})</button>` : ''}
          ${ch.hasRot ? `<button style="border-color:var(--purple);color:var(--purple)" data-act="rot-card" ${!selInst || animating ? 'disabled' : ''}>부패 (+2T)</button>` : ''}
        </div>
      </div>

      <div class="queue-row">
        ${state.queue.map((inst, i) => {
          const def = CARDS_BY_ID[inst.cardId] || CARDS[0];
          const tp = TYPES[def.type] || TYPES.bull;
          const pct = (def.pct || 0) + (inst.bonusPct || 0);
          const pctTxt = def.special === 'champ' ? '+0~10%' : (def.special === 'chimp' ? '-0~10%' : `${pct >= 0 ? '+' : ''}${pct}%`);
          const trig = 1 + (inst.bonusTriggers || 0) + (comboMask[i] ? 1 : 0);
          const isTickActive = animating && animTicks[animIdx]?.slot === i;
          return `
            <div class="q-card ${def.color} ${comboMask[i] ? 'combo' : ''} ${selectedSlot === i ? 'selected' : ''} ${isTickActive ? 'active-tick' : ''}"
                 draggable="true" data-act="select-slot" data-idx="${i}">
              <span class="q-slot-num">${i + 1}</span>
              ${inst.locked ? `<span class="q-lock">🔒</span>` : ''}
              <div class="q-name">${esc(def.ko)}</div>
              <div class="q-art">${typeSpr(def.type)}</div>
              <div class="q-pct" style="color:${pct > 0 ? 'var(--green)' : (pct < 0 ? 'var(--red)' : '#e2e8f0')}">${pctTxt}</div>
              ${trig > 1 ? `<div class="q-trig">×${trig} 발동</div>` : `<div style="font-size:9px;color:${tp.color}">${esc(tp.ko)}</div>`}
            </div>
          `;
        }).join('')}
      </div>

      <div class="card-detail-bar">
        ${selDef ? `<b style="color:${TYPES[selDef.type]?.color}">${esc(selDef.ko)}</b> (${esc(TYPES[selDef.type]?.ko)}) — ${esc(selDef.desc)}` : '카드를 클릭하거나 드래그해 순서를 바꾸세요. 같은 타입 5장 이상이 붙으면 2회 발동 콤보!'}
      </div>

      <div class="action-bar">
        <button class="btn-trade" data-act="exec-trade" ${animating || estShares <= 0 ? 'disabled' : ''}>
          ${estShares > 0 ? `거래 TRADE · ${estShares.toLocaleString()}주` : '매수 불가 (주가 > 현금)'}
        </button>
        ${allowSkip ? `
          <button class="btn-skip" data-act="exec-skip" ${animating ? 'disabled' : ''}>
            건너뛰기 SKIP · +${skipTok}T
          </button>` : `<button class="btn-skip" disabled>SKIP 불가</button>`}
        ${allowShort ? `
          <button class="btn-short" data-act="exec-short" ${animating ? 'disabled' : ''}>
            공매도 SHORT
          </button>` : `<button class="btn-short" disabled>공매도 (침체장)</button>`}
      </div>
    </section>
  `;
}

function renderAftermarketLower() {
  const rep = state.lastReport || {};
  const d = state.draft;
  const s = state.shop;
  const ready = canFinishAftermarket(state);
  return `
    <section class="lower-stage">
      <div class="queue-top">
        <div style="font-size:12px;font-weight:800;color:var(--gold)">
          마감 정산: <span class="${(rep.profit || 0) >= 0 ? 'val-green' : 'val-red'}">${(rep.profit || 0) >= 0 ? '+' : ''}${formatMoney(rep.profit || 0)} (${rep.pctReturn || 0}%)</span> · 종가 ${formatPrice(rep.closePrice || state.price)}
        </div>
        <button class="btn-trade" style="min-height:36px;padding:4px 16px;font-size:13px" data-act="finish-am" ${ready ? '' : 'disabled'}>
          ${ready ? '다음 날로 이동 →' : '레드 1장 + 그린 1장을 선택하세요'}
        </button>
      </div>

      <div class="am-scroll">
        ${state.perkChoices ? `
          <div class="am-box" style="border-color:var(--gold)">
            <div class="sec-head"><span>🎁 특전 상자 개봉 — 1개 선택</span><button class="util-btn" data-act="skip-perk">건너뛰기 (+환급)</button></div>
            <div class="offer-row">
              ${state.perkChoices.map((pid, idx) => {
                const p = PERKS_BY_ID[pid];
                return `<button class="offer-card ${p.cursed ? 'cursed' : ''}" data-act="pick-perk" data-idx="${idx}">
                  ${perkSpr(p)}
                  <b style="color:${p.cursed ? 'var(--purple)' : 'var(--gold)'};font-size:12px">${esc(p.ko)}</b>
                  <span style="font-size:10.5px;color:var(--muted)">${esc(p.desc)}</span>
                </button>`;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div class="aftermarket-grid">
          <div class="am-box">
            <div class="sec-head">
              <span>카드 드래프트 (${d.optional ? '선택 사항' : '레드 1 + 그린 1 필수'})</span>
              <button class="util-btn" data-act="reroll-draft" ${state.tokens < d.rerollCost ? 'disabled' : ''}>리롤 (-${d.rerollCost}T)</button>
            </div>
            <div style="font-size:10.5px;color:var(--red);font-weight:800">부정(레드) ${d.pickedRed}/${d.maxEach}</div>
            <div class="offer-row">${d.red.map((o, i) => renderOfferCard(o, 'red', i)).join('')}</div>
            <div style="font-size:10.5px;color:var(--green);font-weight:800;margin-top:2px">긍정(그린) ${d.pickedGreen}/${d.maxEach}</div>
            <div class="offer-row">${d.green.map((o, i) => renderOfferCard(o, 'green', i)).join('')}</div>
          </div>

          <div class="am-box">
            <div class="sec-head"><span>애프터마켓 상점</span><span style="color:var(--gold)">● ${state.tokens}T</span></div>
            ${s.pills.map((item, i) => {
              const p = PILLS_BY_ID[item.pillId];
              return `<button class="offer-card" style="min-height:auto;flex-direction:row;text-align:left;gap:8px" data-act="buy-pill" data-idx="${i}" ${item.bought || state.tokens < item.price || state.pills.length >= state.maxPillSlots ? 'disabled' : ''}>
                ${pillSpr(item.pillId)}
                <div style="flex:1"><b style="font-size:12px">${esc(p.ko)}</b><div style="font-size:10px;color:var(--muted)">${esc(p.desc)}</div></div>
                <b style="color:var(--gold);white-space:nowrap">${item.bought ? '구매됨' : `${item.price}T`}</b>
              </button>`;
            }).join('')}
            <button class="offer-card" style="min-height:auto;border-color:var(--gold);flex-direction:row;text-align:left;gap:8px" data-act="open-perk-box" ${s.perkBox.opened || state.tokens < s.perkBox.price ? 'disabled' : ''}>
              ${perkSpr({ id: 'box', cursed: false })}
              <div style="flex:1"><b style="color:var(--gold);font-size:12px">미스터리 특전 상자 (3택 1)</b><div style="font-size:10px;color:var(--muted)">동일 특전 중첩 가능 · 스킵 시 부분 환급</div></div>
              <b style="color:var(--gold);white-space:nowrap">${s.perkBox.opened ? '개봉됨' : `${s.perkBox.price}T`}</b>
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderOfferCard(o, side, idx) {
  const def = CARDS_BY_ID[o.cardId];
  const tp = TYPES[def.type] || TYPES.bull;
  return `
    <button class="offer-card ${def.color} ${o.picked ? 'picked' : ''} ${o.marked ? 'marked' : ''}" data-act="pick-draft" data-side="${side}" data-idx="${idx}" ${o.picked ? 'disabled' : ''}>
      ${typeSpr(def.type, true)}
      <b style="font-size:11.5px">${esc(def.ko)} ${o.marked ? '★' : ''}</b>
      <span style="font-size:10px;color:${tp.color}">${esc(tp.ko)}</span>
      <span style="font-size:9.5px;color:var(--muted);line-height:1.25">${esc(def.desc)}</span>
    </button>
  `;
}

function renderConnectionLower() {
  const co = state.connectionOffer;
  const gift = PILLS_BY_ID[co.giftPillId];
  const canAccept = state.pills.length < state.maxPillSlots;
  return `
    <section class="lower-stage" style="border-color:var(--cyan)">
      <div class="queue-top"><b style="color:var(--cyan);font-size:14px">🤝 NEW CONNECTIONS — 신규 카드 타입 개방 (선물: ${esc(gift.ko)})</b></div>
      <div class="offer-row" style="flex:1">
        ${co.types.map(tid => {
          const tp = TYPES[tid];
          return `<div class="offer-card" style="border-color:${tp.color};justify-content:center">
            ${typeSpr(tid)}
            <b style="color:${tp.color};font-size:14px">${esc(tp.ko)} (${esc(tp.en)})</b>
            <div style="font-size:10.5px;color:var(--muted)">카드 풀에 ${esc(tp.ko)} 타입 추가</div>
            <div style="display:flex;gap:4px;width:100%;margin-top:6px">
              <button class="btn-primary" style="flex:1;min-height:32px;font-size:11px" data-act="pick-conn" data-type="${tid}" data-gift="1" ${canAccept ? '' : 'disabled'}>선물 수락</button>
              <button class="util-btn" style="flex:1;min-height:32px;font-size:11px" data-act="pick-conn" data-type="${tid}" data-gift="0">거절 (+10T)</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </section>
  `;
}

function renderWeekEndLower() {
  const ws = state.weekSummary || {};
  const isOver = state.phase === 'gameover';
  const isWin = state.phase === 'victory';
  return `
    <section class="lower-stage" style="border-color:${isOver ? 'var(--red)' : 'var(--gold)'};align-items:center;justify-content:center;text-align:center">
      <h2 style="margin:0;color:${isOver ? 'var(--red)' : 'var(--gold)'};font-size:20px">
        ${isOver ? '💼 해고되었습니다 (GAME OVER)' : (isWin ? '🏆 목표 완주 성공! (VICTORY)' : `✅ ${ws.week}주차 마감 통과!`)}
      </h2>
      <p style="font-size:13px;margin:4px 0">
        금요일 현금 <b>${formatMoney(ws.balance || state.balance)}</b> / 목표 <b>${formatMoney(ws.target || 0)}</b>
        ${ws.overBonus ? ` · <span style="color:var(--gold)">초과 보너스 +${ws.overBonus}T</span>` : ''}
      </p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:6px">
        ${state.phase === 'week_summary' ? `<button class="btn-trade" style="padding:0 22px" data-act="next-week">다음 주차 시작 →</button>` : ''}
        ${isWin ? `<button class="btn-trade" style="padding:0 22px" data-act="enter-endless">무한 모드 (Endless) →</button>` : ''}
        <button class="btn-primary" style="padding:0 22px" data-act="go-title">새 런 / 메인 메뉴</button>
      </div>
    </section>
  `;
}

// --- Animated Day Execution (Balatro-style dynamic tick rhythm, shake, flash, popup & BGM boost) ---
async function runAnimatedDay(mode) {
  if (animating) return;
  audio.unlock();
  const prevPrice = state.price;
  const res = executeDay(state, mode);
  if (!res.ok) {
    showToast(res.reason || '실행 불가');
    sfx.bearTick(0, false);
    return;
  }
  const rep = res.report;
  animating = true;
  animTicks = rep.ticks;
  animIdx = -1;
  animPrice = prevPrice;
  animPop = null;
  animFlash = '';
  selectedSlot = -1;
  audio.setIntense(true);

  // Opening bell chime!
  sfx.bell();
  if (rep.comboCount > 0) setTimeout(() => sfx.combo(), 90);
  render();
  const speed = Math.max(1, meta.speed || 1);
  await new Promise(r => setTimeout(r, Math.round(140 / speed)));

  let bullStreak = 0;
  let bearStreak = 0;
  for (let i = 0; i < animTicks.length; i++) {
    animIdx = i;
    const tk = animTicks[i];
    animPrice = tk.close;
    const pctVal = Number(tk.pct || 0);
    const isBig = Math.abs(pctVal) >= 6;
    const isCombo = !!tk.combo;

    if (pctVal > 0) {
      bullStreak++;
      bearStreak = 0;
      sfx.bullTick(bullStreak - 1, isBig, isCombo);
      animFlash = isBig ? 'shake-big flash-green' : 'flash-green';
      animPop = { id: `${i}-${Date.now()}`, text: `${isCombo ? 'COMBO ' : ''}+${pctVal}%`, cls: isCombo ? 'combo' : 'up' };
    } else if (pctVal < 0) {
      bearStreak++;
      bullStreak = 0;
      sfx.bearTick(bearStreak - 1, isBig);
      animFlash = isBig ? 'shake-big flash-red' : 'flash-red';
      animPop = { id: `${i}-${Date.now()}`, text: `${pctVal}%`, cls: 'down' };
    } else {
      sfx.flatTick();
      animFlash = '';
      animPop = { id: `${i}-${Date.now()}`, text: '0%', cls: 'up' };
    }

    const modeTag = mode === 'skip' ? '[SKIP]' : (mode === 'short' ? '[SHORT]' : '[TRADE]');
    animLog = `${modeTag} [${i + 1}/${animTicks.length}] ${tk.name} ${pctVal >= 0 ? '+' : ''}${pctVal}% → ${formatPrice(tk.close)}${tk.note ? ` (${tk.note})` : ''}`;
    render();

    // Dynamic Balatro-style pacing: big moves hit slower for drama, combos snap faster!
    const baseMs = isBig ? 320 : (isCombo ? 165 : 220);
    await new Promise(r => setTimeout(r, Math.max(38, Math.round(baseMs / speed))));
  }

  audio.setIntense(false);
  animating = false;
  animTicks = [];
  animIdx = -1;
  animPop = null;
  animFlash = '';
  if (state.phase === 'gameover') {
    sfx.lose();
    meta.runsPlayed++;
  } else if (state.phase === 'victory') {
    sfx.win();
    meta.runsPlayed++;
    meta.wins++;
  } else if (rep.profit > 0 || mode === 'skip') {
    sfx.token();
  }
  animLog = rep.log.length ? rep.log.join(' · ') : `마감 완료: ${formatPrice(rep.closePrice)} (${rep.profit >= 0 ? '+' : ''}${formatMoney(rep.profit)})`;
  persist();
  render();
}

// --- Modals ---
function openModal(title, html) {
  modal.innerHTML = `
    <div class="modal-head">
      <h2 id="modal-title">${esc(title)}</h2>
      <button class="pill-btn" data-act="close-modal">닫기</button>
    </div>
    <div style="font-size:13px;line-height:1.55">${html}</div>
  `;
  modal.showModal();
}
function showHelpModal(isFirstRun = false) {
  openModal(isFirstRun ? '📈 인사이더 트레이딩 — 핵심 가이드' : '📘 게임 규칙', `
    <p><b>1. 3단 터미널 화면</b><br>왼쪽: 주차/목표/현금/주가/토큰 · 가운데: 실시간 캔들 차트 + 오른쪽 특전/알약 · 하단: 10장 카드 큐 + 거래/스킵 버튼.</p>
    <p><b>2. 거래(TRADE) vs 건너뛰기(SKIP)</b><br>· <b>거래</b>: 전액 매수 → 10장 큐 순차 발동 → 마감 자동 매도.<br>· <b>건너뛰기</b>: 0주 상태로 <b>+10 토큰</b> 획득. 단, <b>카드들은 발동해 주가를 움직입니다!</b></p>
    <p><b>3. 콤보 & 순서 조작</b><br>같은 <b>타입</b> 카드 5장 이상을 인접시키면 <b>2회 발동 + 보너스 토큰</b>! 카드를 드래그하거나 선택해 순서를 바꾸세요(매일 첫 조작 무료).</p>
    <p><b>4. 가로모드 · 전체화면</b><br>메뉴 또는 왼쪽 하단 <b>↔ 가로</b> / <b>⛶ 전체</b> 버튼으로 언제든 와이드 터미널 모드로 전환할 수 있습니다.</p>
  `);
}
function showDeckModal() {
  const counts = {};
  for (const d of state.deck) counts[d.cardId] = (counts[d.cardId] || 0) + 1;
  const rows = Object.entries(counts).map(([id, cnt]) => {
    const def = CARDS_BY_ID[id];
    const tp = TYPES[def?.type] || TYPES.bull;
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid #22304d;gap:8px">
      <span style="display:flex;align-items:center;gap:6px">${typeSpr(def?.type, true)}<b style="color:${tp.color}">${esc(def?.ko || id)}</b> <small style="color:var(--muted)">${esc(def?.desc || '')}</small></span>
      <b style="font-family:var(--mono)">×${cnt}</b>
    </div>`;
  }).join('');
  openModal(`보유 덱 (${state.deck.length}장)`, rows);
}
function showCodexModal() {
  const html = `
    <p style="color:var(--muted)">발견: 카드 ${meta.seenCards.length}/${CARDS.length} · 특전 ${meta.seenPerks.length}/${PERKS.length} · 알약 ${meta.seenPills.length}/${PILLS.length} · 이벤트 ${meta.seenEvents.length}/${EVENTS.length}</p>
    <h3 style="color:var(--gold);margin:8px 0 6px">12종 카드 타입</h3>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px;margin-bottom:10px">
      ${Object.values(TYPES).map(t => `<div style="display:flex;align-items:center;gap:6px;padding:4px 8px;border-radius:7px;border:1px solid ${t.color};font-size:11px">${typeSpr(t.id, true)}<b style="color:${t.color}">${esc(t.ko)}</b></div>`).join('')}
    </div>
    <h3 style="color:var(--gold);margin:8px 0 6px">알약 (${PILLS.length}종)</h3>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:5px;margin-bottom:10px">
      ${PILLS.map(p => `<div style="display:flex;align-items:center;gap:6px;padding:4px 6px;border:1px solid var(--border);border-radius:6px;font-size:10.5px">${pillSpr(p.id)}<div><b>${esc(p.ko)}</b><br><span style="color:var(--muted)">${esc(p.desc)}</span></div></div>`).join('')}
    </div>
    <h3 style="color:var(--gold);margin:8px 0 6px">특전 · 저주 특전 (${PERKS.length}종)</h3>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:5px">
      ${PERKS.map(p => `<div style="display:flex;align-items:center;gap:6px;padding:5px;border:1px solid ${p.cursed ? 'var(--purple)' : 'var(--border)'};border-radius:6px;font-size:10.5px">${perkSpr(p)}<div><b style="color:${p.cursed ? 'var(--purple)' : 'var(--gold)'}">${esc(p.ko)}</b><br><span style="color:var(--muted)">${esc(p.desc)}</span></div></div>`).join('')}
    </div>
  `;
  openModal('도감 (Collection)', html);
}

// --- Drag & Drop Reordering on Queue Cards ---
document.addEventListener('dragstart', (e) => {
  const card = e.target.closest('.q-card[data-idx]');
  if (!card || animating) return;
  dragFrom = Number(card.dataset.idx);
  e.dataTransfer?.setData('text/plain', String(dragFrom));
});
document.addEventListener('dragover', (e) => {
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

// --- Click Event Delegation ---
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;

  if (act === 'close-modal') { modal.close(); return; }
  if (act === 'toggle-mute') { meta.muted = !meta.muted; audio.syncPrefs(); persist(); render(); return; }
  if (act === 'toggle-bgm') {
    meta.bgmMuted = !meta.bgmMuted;
    if (!meta.bgmMuted) { meta.muted = false; audio.unlock(); audio.startBgm(); }
    else { audio.stopBgm(); }
    persist();
    showToast(meta.bgmMuted ? 'BGM 꺼짐' : '♪ 트레이딩 BGM 켜짐');
    render();
    return;
  }
  if (act === 'tut-skip') { tutStep = -1; meta.tutorialDone = true; persist(); renderTutorialOverlay(); return; }
  if (act === 'tut-prev') { tutStep = Math.max(0, tutStep - 1); sfx.click(); renderTutorialOverlay(); return; }
  if (act === 'tut-next') {
    sfx.click();
    if (tutStep >= TUTORIAL_STEPS.length - 1) { tutStep = -1; meta.tutorialDone = true; persist(); }
    else tutStep++;
    renderTutorialOverlay();
    return;
  }
  if (act === 'toggle-fs') { toggleFullscreen(); return; }
  if (act === 'toggle-landscape') { toggleLandscape(); return; }
  if (act === 'cycle-speed') { meta.speed = meta.speed === 1 ? 2 : (meta.speed === 2 ? 4 : 1); persist(); render(); return; }
  if (act === 'open-help') {
    if (uiScreen === 'play' && state) { tutStep = 0; renderTutorialOverlay(); }
    else showHelpModal(false);
    return;
  }
  if (act === 'open-codex') { showCodexModal(); return; }
  if (act === 'open-deck' && state) { showDeckModal(); return; }
  if (act === 'sel-char') { selChar = btn.dataset.id; sfx.click(); render(); return; }
  if (act === 'sel-diff') { selDiff = btn.dataset.id; sfx.click(); render(); return; }
  if (act === 'go-title') { uiScreen = 'title'; render(); return; }
  if (act === 'reset-save') {
    state = null;
    meta.run = null;
    animating = false;
    animTicks = [];
    animIdx = -1;
    uiScreen = 'title';
    persist();
    render();
    showToast('진행 중이던 저장 데이터를 초기화했습니다.');
    return;
  }
  if (act === 'resume-run' && state) { uiScreen = 'play'; render(); return; }

  if (act === 'start-run') {
    const inp = document.getElementById('seed-input');
    seedInput = inp ? inp.value.trim() : '';
    state = createRun({ seed: seedInput, characterId: selChar, difficultyId: selDiff });
    uiScreen = 'play';
    selectedSlot = -1;
    animLog = '장 개장! 큐를 확인하고 [거래] 또는 [건너뛰기]를 누르세요.';
    persist();
    render();
    sfx.click();
    if (!meta.tutorialDone) {
      tutStep = 0;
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
    if (r.ok) { sfx.combo(); showToast('카드 강화 완료! (+1 발동, +1%)'); persist(); render(); } else showToast(r.reason || '강화 불가');
  } else if (act === 'rot-card' && selectedSlot >= 0) {
    const r = rotCard(state, selectedSlot);
    if (r.ok) { selectedSlot = -1; sfx.token(); showToast('부패 완료 (+2 토큰)'); persist(); render(); } else showToast(r.reason || '부패 불가');
  } else if (act === 'use-pill') {
    const r = usePill(state, Number(btn.dataset.idx));
    if (r.ok) { sfx.pill(); showToast(r.msg); persist(); render(); }
  } else if (act === 'sell-pill') {
    const r = sellPill(state, Number(btn.dataset.idx));
    if (r.ok) { sfx.token(); showToast('알약 판매 (+2 토큰)'); persist(); render(); }
  } else if (act === 'exec-trade') {
    runAnimatedDay('trade');
  } else if (act === 'exec-skip') {
    runAnimatedDay('skip');
  } else if (act === 'exec-short') {
    runAnimatedDay('short');
  } else if (act === 'pick-draft') {
    const r = pickDraftCard(state, btn.dataset.side, Number(btn.dataset.idx));
    if (r.ok) { sfx.click(); persist(); render(); } else showToast(r.reason || '선택 불가');
  } else if (act === 'reroll-draft') {
    const r = rerollDraft(state);
    if (r.ok) { sfx.click(); persist(); render(); } else showToast(r.reason || '토큰 부족');
  } else if (act === 'buy-pill') {
    const r = buyPill(state, Number(btn.dataset.idx));
    if (r.ok) { sfx.token(); showToast('알약 구매 완료'); persist(); render(); } else showToast(r.reason || '구매 불가');
  } else if (act === 'open-perk-box') {
    const r = openPerkBox(state);
    if (r.ok) { sfx.combo(); persist(); render(); } else showToast(r.reason || '토큰 부족');
  } else if (act === 'pick-perk') {
    const r = pickPerk(state, Number(btn.dataset.idx));
    if (r.ok) { sfx.win(); showToast(`특전 획득: ${PERKS_BY_ID[r.perkId]?.ko}`); persist(); render(); } else showToast(r.reason || '슬롯 부족');
  } else if (act === 'skip-perk') {
    const r = skipPerkBox(state);
    if (r.ok) { sfx.token(); showToast(`특전 건너뛰기 (+${r.refund} 토큰 환급)`); persist(); render(); }
  } else if (act === 'finish-am') {
    const r = finishAftermarket(state);
    if (r.ok) { selectedSlot = -1; sfx.click(); persist(); render(); } else showToast(r.reason || '드래프트 미완료');
  } else if (act === 'next-week') {
    proceedNextWeek(state, false);
    sfx.win();
    persist();
    render();
  } else if (act === 'enter-endless') {
    proceedNextWeek(state, true);
    sfx.win();
    persist();
    render();
  } else if (act === 'pick-conn') {
    pickConnection(state, btn.dataset.type, btn.dataset.gift === '1');
    sfx.combo();
    persist();
    render();
  } else if (act === 'inspect-perk') {
    const p = PERKS_BY_ID[btn.dataset.id];
    if (p) showToast(`[${p.ko}] ${p.desc}`);
  } else if (act === 'inspect-passive') {
    const c = CHARS_BY_ID[state.characterId];
    if (c) showToast(`[${c.passiveName}] ${c.passiveDesc}`);
  }
});

document.addEventListener('fullscreenchange', render);
document.addEventListener('webkitfullscreenchange', render);
window.addEventListener('resize', () => {
  if (uiScreen === 'play' && state) render();
});

render();
