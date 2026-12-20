// Main Interactive UI Controller for Insider Trading
import {
  TYPES, DIFFICULTIES, DIFFS_BY_ID, CHARACTERS, CHARS_BY_ID,
  CARDS, CARDS_BY_ID, PERKS, PERKS_BY_ID, PILLS, PILLS_BY_ID, EVENTS, EVENTS_BY_ID
} from './insider-data.mjs';
import {
  createRun, moveCard, discardCard, upgradeCard, rotCard,
  usePill, sellPill, executeDay, pickDraftCard, rerollDraft,
  finishAftermarket, canFinishAftermarket, buyPill, openPerkBox,
  pickPerk, skipPerkBox, proceedNextWeek, pickConnection,
  detectCombos, getWeeklyTarget, getActionCost, getShopPrices,
  getSkipReward, canShortSell, canSkipDay, getEffectiveBuff,
  getMaxInterest, calcDailyInterest
} from './insider-engine.mjs';
import { renderCandlestickChart, formatPrice, formatMoney } from './insider-chart.mjs';
import { createInsiderSave } from './insider-save.mjs';

const app = document.getElementById('app');
const modal = document.getElementById('modal');
const toastEl = document.getElementById('toast');

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

// --- Web Audio Synthesizer (zero external audio files needed) ---
let audioCtx = null;
function playTone(freq, dur = 0.08, type = 'triangle', vol = 0.12) {
  if (meta.muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch {}
}
const sfx = {
  click: () => playTone(520, 0.04, 'square', 0.06),
  bull: (step = 0) => playTone(440 + Math.min(12, step) * 42, 0.09, 'triangle', 0.12),
  bear: () => playTone(190, 0.11, 'sawtooth', 0.10),
  combo: () => { playTone(660, 0.1, 'triangle', 0.14); setTimeout(() => playTone(880, 0.14, 'triangle', 0.14), 70); },
  token: () => playTone(780, 0.08, 'sine', 0.12),
  win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.15, 'triangle', 0.14), i * 85)); },
  lose: () => { [330, 277, 220].forEach((f, i) => setTimeout(() => playTone(f, 0.18, 'sawtooth', 0.11), i * 110)); },
};

// --- Persistence & App State ---
const saveApi = createInsiderSave((remote) => {
  if (remote) {
    meta = remote;
    if (remote.run && !state) state = remote.run;
    render();
  }
});

let meta = saveApi.load();
let state = meta.run || null;
let uiScreen = state ? 'play' : 'title';
let selChar = 'insider';
let selDiff = 'trainee';
let seedInput = '';
let selectedSlot = -1;
let animating = false;
let animTicks = [];
let animIdx = -1;
let animPrice = 100;
let animLog = '장 개장 준비 완료 — 큐를 확인하고 [거래] 또는 [건너뛰기]를 선택하세요.';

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

const DAY_NAMES = ['월', '화', '수', '목', '금'];

// --- Rendering ---
function render() {
  if (uiScreen === 'title' || !state) {
    renderTitle();
  } else {
    renderGame();
  }
}

function renderTitle() {
  const ch = CHARS_BY_ID[selChar] || CHARACTERS[0];
  const diff = DIFFS_BY_ID[selDiff] || DIFFICULTIES[0];
  app.innerHTML = `
    <div class="topbar">
      <div class="topbar-left">
        <a class="brand-link" href="index.html">← 보드게임 선택</a>
        <span style="font-size:12px;color:var(--muted)">기록: ${meta.wins}승 / ${meta.runsPlayed}전 · 최고 ${meta.bestWeek}주차</span>
      </div>
      <div class="topbar-right">
        <button class="pill-btn" data-act="open-codex">도감</button>
        <button class="pill-btn" data-act="open-help">규칙 안내</button>
        <button class="pill-btn" data-act="toggle-mute">${meta.muted ? '🔇 음소거' : '🔊 효과음'}</button>
      </div>
    </div>

    <div class="title-screen">
      <div class="hero-banner">
        <img class="hero-art" src="insider-cover.webp" alt="인사이더 트레이딩" onerror="this.style.display='none'">
        <div class="hero-copy">
          <h1>인사이더 트레이딩</h1>
          <p>주식 차트를 카드로 조작해 매주 금요일 목표 금액을 달성하는 월스트리트 덱빌딩 로그라이크.<br>
          주가는 다음 주로 이월되고 현금은 월요일 $1,000으로 리셋됩니다 — 무작정 폭등시키면 1주도 못 사는 함정을 피하세요!</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <button class="btn-trade" style="padding:10px 20px" data-act="start-run">새 런 시작 (${esc(ch.ko)} · ${esc(diff.ko)})</button>
            ${state ? `<button class="btn-primary" data-act="resume-run">이어하기 (${state.week}주차 ${DAY_NAMES[(state.dayInWeek-1)%5]}요일 · ${formatMoney(state.balance)})</button>` : ''}
            <input id="seed-input" type="text" placeholder="시드 (비우면 랜덤)" value="${esc(seedInput)}" style="background:#0a0e18;color:var(--text);border:1px solid var(--border);border-radius:8px;padding:8px 10px;min-height:40px;width:155px;font-family:var(--mono)">
          </div>
        </div>
      </div>

      <div class="am-box">
        <div class="side-sec-title"><span>난이도 선택 (8단계)</span><span>${esc(diff.desc)}</span></div>
        <div class="diff-row">
          ${DIFFICULTIES.map(d => `
            <button class="diff-btn ${d.id === selDiff ? 'selected' : ''}" data-act="sel-diff" data-id="${d.id}">
              ${esc(d.ko)} <small style="opacity:0.75">(${d.weeks}주)</small>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="am-box">
        <div class="side-sec-title"><span>트레이더 선택 (10인 + 샌드박스)</span><span>선택됨: ${esc(ch.ko)} — ${esc(ch.passiveName)}</span></div>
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

  let bodyHtml = '';
  if (animating || state.phase === 'market') {
    bodyHtml = renderMarketPhase(ch, comboMask, comboCount, estShares);
  } else if (state.phase === 'aftermarket') {
    bodyHtml = renderAftermarketPhase();
  } else if (state.phase === 'connection') {
    bodyHtml = renderConnectionPhase();
  } else if (state.phase === 'week_summary' || state.phase === 'victory' || state.phase === 'gameover') {
    bodyHtml = renderWeekEndPhase();
  }

  app.innerHTML = `
    <div class="topbar">
      <div class="topbar-left">
        <button class="pill-btn" data-act="go-title">← 메뉴</button>
        <span style="font-size:12px;font-weight:700;color:${ch.color}">${esc(ch.ko)}</span>
        <span style="font-size:12px;color:var(--muted)">${esc(diff.ko)} · 시드 <code style="color:var(--gold)">${esc(state.seed)}</code></span>
      </div>
      <div class="topbar-right">
        <button class="pill-btn" data-act="cycle-speed">배속 ${meta.speed}×</button>
        <button class="pill-btn" data-act="open-deck">덱 (${state.deck.length})</button>
        <button class="pill-btn" data-act="open-codex">도감</button>
        <button class="pill-btn" data-act="open-help">도움말</button>
        <button class="pill-btn" data-act="toggle-mute">${meta.muted ? '🔇' : '🔊'}</button>
      </div>
    </div>

    <div class="hud-grid">
      <div class="hud-box">
        <div class="hud-label">WEEK / DAY</div>
        <div class="hud-val">${state.week}/${state.totalWeeks}주 · ${DAY_NAMES[(state.dayInWeek - 1) % 5]}</div>
        <div class="hud-sub">DAY ${state.totalDay}/${state.totalWeeks * 5}${state.endless ? ' (무한)' : ''}</div>
      </div>
      <div class="hud-box">
        <div class="hud-label">금요일 목표 (QUOTA)</div>
        <div class="hud-val val-gold">${formatMoney(target)}</div>
        <div class="quota-bar"><div class="quota-fill" style="width:${progress}%"></div></div>
      </div>
      <div class="hud-box">
        <div class="hud-label">보유 현금 (BALANCE)</div>
        <div class="hud-val ${state.balance >= target ? 'val-green' : ''}">${formatMoney(state.balance)}</div>
        <div class="hud-sub">${estShares > 0 ? `매수 가능 ${estShares}주` : '⚠ 매수 불가 가격대'}</div>
      </div>
      <div class="hud-box">
        <div class="hud-label">주가 (PRICE)</div>
        <div class="hud-val ${displayPrice >= state.openPrice ? 'val-green' : 'val-red'}">${formatPrice(displayPrice)}</div>
        <div class="hud-sub">평가액 ${marketVal > 0 ? formatMoney(marketVal) : '$0'}</div>
      </div>
      <div class="hud-box">
        <div class="hud-label">토큰 · 이자</div>
        <div class="hud-val val-gold">${state.tokens} T</div>
        <div class="hud-sub">일일 이자 +${interest} (최대 ${maxInt})</div>
      </div>
      <div class="hud-box">
        <div class="hud-label">전역 배수 (BUFF)</div>
        <div class="hud-val val-cyan">${buff.toFixed(2)}×</div>
        <div class="hud-sub">개방 타입 ${state.unlockedTypes.length}/12</div>
      </div>
    </div>

    ${ev ? `<div class="event-banner"><span>⚡ 주간 시장 이벤트: <b>${esc(ev.ko)}</b> — ${esc(ev.desc)}</span></div>` : ''}

    <div class="stage-grid">
      <div class="chart-panel">
        <div class="chart-head">
          <span><b>실시간 캔들스틱 차트</b> ${state.iceActiveToday ? '<span style="color:var(--cyan)">[아이스 활성]</span>' : ''}</span>
          <span style="color:var(--muted)">콤보 활성: <b style="color:var(--gold)">${comboCount}</b></span>
        </div>
        <div class="chart-wrap"><canvas id="chart-canvas"></canvas></div>
        <div class="ticker-log">${esc(animLog)}</div>
      </div>

      <div class="side-panel">
        <div class="side-sec-title"><span>특전 슬롯 (${state.perks.length + 1}/10)</span><span>클릭해 확인</span></div>
        <div class="perk-grid">
          <button class="perk-slot passive" data-act="inspect-passive" title="${esc(ch.passiveDesc)}">
            <b>${esc(ch.badge)}</b><span style="font-size:8px">패시브</span>
          </button>
          ${Array.from({ length: 9 }, (_, i) => {
            const p = state.perks[i];
            if (!p) return `<div class="perk-slot" style="opacity:0.35">·</div>`;
            const def = PERKS_BY_ID[p.id];
            return `<button class="perk-slot ${def?.cursed ? 'cursed' : 'filled'}" data-act="inspect-perk" data-id="${p.id}" title="${esc(def?.desc || '')}">
              <span style="font-size:9px;font-weight:700;line-height:1.1">${esc((def?.ko || p.id).slice(0, 4))}</span>
              ${(p.stacks || 1) > 1 ? `<span class="perk-stack">×${p.stacks}</span>` : ''}
            </button>`;
          }).join('')}
        </div>

        <div class="side-sec-title"><span>보유 알약 (${state.pills.length}/${state.maxPillSlots})</span><span>판매 +2T</span></div>
        <div class="pill-list">
          ${state.pills.length === 0 ? `<div style="font-size:11px;color:var(--muted)">보유 알약 없음</div>` : state.pills.map((pid, idx) => {
            const def = PILLS_BY_ID[pid];
            return `<div class="pill-chip" title="${esc(def?.desc || '')}">
              <span style="font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(def?.ko || pid)}</span>
              <div class="pill-chip-btns">
                <button data-act="use-pill" data-idx="${idx}" ${animating ? 'disabled' : ''}>사용</button>
                <button data-act="sell-pill" data-idx="${idx}" ${animating ? 'disabled' : ''}>+2T</button>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>

    ${bodyHtml}
  `;

  // Render candlestick chart
  const canvas = document.getElementById('chart-canvas');
  renderCandlestickChart(canvas, {
    openPrice: state.openPrice,
    currentPrice: displayPrice,
    ticks: animTicks.length ? animTicks.slice(0, animIdx + 1) : (state.lastReport?.ticks || []),
    priceHistory: state.priceHistory,
    activeIndex: animating ? animIdx : -1,
    mode: state.lastReport?.mode || 'trade',
  });
}

function renderMarketPhase(ch, comboMask, comboCount, estShares) {
  const moveCost = getActionCost(state, 'move');
  const discCost = getActionCost(state, 'discard');
  const upgCost  = getActionCost(state, 'upgrade');
  const skipTok  = getSkipReward(state);
  const allowShort = canShortSell(state);
  const allowSkip  = canSkipDay(state);
  const selInst = (selectedSlot >= 0 && selectedSlot < state.queue.length) ? state.queue[selectedSlot] : null;
  const selDef  = selInst ? CARDS_BY_ID[selInst.cardId] : null;

  return `
    <div class="queue-panel">
      <div class="queue-head">
        <div><b>오늘의 카드 큐 (${state.queue.length}장)</b> <span style="font-size:11px;color:var(--muted)">카드를 눌러 이동·버리기 (매일 첫 1회 무료)</span></div>
        <div class="queue-actions">
          <button class="pill-btn" data-act="move-left"  ${!selInst || selectedSlot <= 0 || animating ? 'disabled' : ''}>← 이동 (${moveCost === 0 ? '무료' : `-${moveCost}T`})</button>
          <button class="pill-btn" data-act="move-right" ${!selInst || selectedSlot >= state.queue.length - 1 || animating ? 'disabled' : ''}>이동 → (${moveCost === 0 ? '무료' : `-${moveCost}T`})</button>
          <button class="pill-btn" data-act="discard-card" ${!selInst || animating ? 'disabled' : ''}>버리기 (${discCost === 0 ? '무료' : `-${discCost}T`})</button>
          ${ch.hasUpgrade ? `<button class="pill-btn" style="border-color:var(--green);color:var(--green)" data-act="upgrade-card" ${!selInst || animating ? 'disabled' : ''}>강화 (${upgCost === 0 ? '무료' : `-${upgCost}T`})</button>` : ''}
          ${ch.hasRot ? `<button class="pill-btn" style="border-color:var(--purple);color:var(--purple)" data-act="rot-card" ${!selInst || animating ? 'disabled' : ''}>부패 (+2T)</button>` : ''}
        </div>
      </div>

      <div class="queue-row">
        ${state.queue.map((inst, i) => {
          const def = CARDS_BY_ID[inst.cardId] || { ko: inst.cardId, type: 'bull', color: 'green', pct: 0 };
          const tp = TYPES[def.type] || TYPES.bull;
          const pctVal = ((inst.dynPct !== null && inst.dynPct !== undefined) ? inst.dynPct : def.pct) + (inst.bonusPct || 0);
          const activeSlot = animating && animTicks[animIdx]?.slot === i;
          return `
            <div class="q-card ${def.color} ${comboMask[i] ? 'combo' : ''} ${selectedSlot === i ? 'selected' : ''} ${activeSlot ? 'active-tick' : ''}" data-act="select-slot" data-idx="${i}">
              <span class="q-slot-num">${i + 1}</span>
              ${inst.locked ? `<span class="q-lock">🔒</span>` : ''}
              <span class="q-type" style="color:${tp.color}">${tp.icon} ${esc(tp.ko)}</span>
              <span class="q-name">${esc(def.ko)}</span>
              <span class="q-pct ${pctVal >= 0 ? 'val-green' : 'val-red'}">${pctVal >= 0 ? '+' : ''}${pctVal}%</span>
              ${(inst.bonusTriggers || 0) > 0 ? `<span class="q-trig">발동 +${inst.bonusTriggers}</span>` : ''}
            </div>
          `;
        }).join('')}
      </div>

      <div class="card-detail-bar">
        ${selDef ? `<span><b style="color:${TYPES[selDef.type]?.color || '#fff'}">[${esc(TYPES[selDef.type]?.ko)}] ${esc(selDef.ko)}</b> — ${esc(selDef.desc)}</span>` : `<span style="color:var(--muted)">카드를 클릭하면 상세 효과와 이동·버리기 버튼이 활성화됩니다.</span>`}
      </div>

      <div class="action-bar">
        <button class="btn-trade" data-act="exec-trade" ${animating || estShares <= 0 ? 'disabled' : ''}>
          거래 (TRADE) ${estShares > 0 ? `· ${estShares}주` : '· 매수 불가'}
        </button>
        ${allowSkip ? `
          <button class="btn-skip" data-act="exec-skip" ${animating ? 'disabled' : ''}>
            건너뛰기 (SKIP) · +${skipTok} 토큰
          </button>
        ` : `<button class="btn-skip" disabled>SKIP 불가 (경기 침체 / 금권가)</button>`}
        ${allowShort ? `
          <button class="btn-short" data-act="exec-short" ${animating ? 'disabled' : ''}>
            공매도 (SHORT SELL) · 하락 수익
          </button>
        ` : `<button class="btn-short" disabled title="경기 침체 이벤트 또는 금권가 전용">공매도 (비활성)</button>`}
      </div>
    </div>
  `;
}

function renderAftermarketPhase() {
  const d = state.draft;
  const s = state.shop;
  const rep = state.lastReport;
  const ready = canFinishAftermarket(state);

  return `
    <div class="am-box" style="border-color:var(--gold-dk)">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
        <span><b>장 마감 정산:</b> ${rep?.mode === 'skip' ? '건너뛰기 완료' : `${rep?.profit >= 0 ? '+' : ''}${formatMoney(rep?.profit || 0)} (${rep?.pctReturn >= 0 ? '+' : ''}${rep?.pctReturn || 0}%)`} · 종가 ${formatPrice(state.price)}</span>
        <button class="btn-trade" style="min-height:40px;padding:6px 16px" data-act="finish-am" ${ready ? '' : 'disabled'}>
          ${ready ? '다음 거래일로 →' : '레드 1장 + 그린 1장을 선택하세요'}
        </button>
      </div>
    </div>

    ${state.perkChoices ? `
      <div class="am-box" style="border-color:var(--gold)">
        <div class="side-sec-title"><span>🎁 특전 상자 개봉 — 1개 선택</span><button class="pill-btn" data-act="skip-perk">건너뛰기 (토큰 부분 환급)</button></div>
        <div class="offer-row">
          ${state.perkChoices.map((pid, idx) => {
            const p = PERKS_BY_ID[pid];
            return `<button class="offer-card ${p.cursed ? 'cursed' : ''}" data-act="pick-perk" data-idx="${idx}">
              <b style="color:${p.cursed ? 'var(--purple)' : 'var(--gold)'}">${esc(p.ko)}</b>
              <small style="color:var(--muted)">${esc(p.en)} · ${esc(p.rarity)}</small>
              <span style="font-size:11px;line-height:1.35">${esc(p.desc)}</span>
            </button>`;
          }).join('')}
        </div>
      </div>
    ` : ''}

    <div class="aftermarket-grid">
      <div class="am-box">
        <div class="side-sec-title">
          <span>카드 드래프트 (${d.optional ? '자유 선택 / 스킵 가능' : '레드 1 + 그린 1 필수'})</span>
          <button class="pill-btn" data-act="reroll-draft" ${state.tokens < d.rerollCost ? 'disabled' : ''}>리롤 (-${d.rerollCost}T)</button>
        </div>
        <div style="font-size:11px;color:var(--red);font-weight:700">부정(레드) 카드 (${d.pickedRed}/${d.maxEach})</div>
        <div class="offer-row">
          ${d.red.map((o, idx) => renderOfferCard(o, 'red', idx)).join('')}
        </div>
        <div style="font-size:11px;color:var(--green);font-weight:700">긍정(그린) 카드 (${d.pickedGreen}/${d.maxEach})</div>
        <div class="offer-row">
          ${d.green.map((o, idx) => renderOfferCard(o, 'green', idx)).join('')}
        </div>
      </div>

      <div class="am-box">
        <div class="side-sec-title"><span>애프터마켓 상점</span><span>보유 ${state.tokens} Tokens</span></div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${s.pills.map((it, idx) => {
            const p = PILLS_BY_ID[it.pillId];
            return `<button class="offer-card" style="min-height:auto;flex-direction:row;justify-content:space-between;align-items:center" data-act="buy-pill" data-idx="${idx}" ${it.bought || state.tokens < it.price || state.pills.length >= state.maxPillSlots ? 'disabled' : ''}>
              <div>
                <b style="color:var(--cyan)">💊 ${esc(p.ko)}</b>
                <div style="font-size:11px;color:var(--muted)">${esc(p.desc)}</div>
              </div>
              <b style="color:var(--gold);white-space:nowrap">${it.bought ? '매진' : `${it.price} T`}</b>
            </button>`;
          }).join('')}

          <button class="offer-card" style="min-height:auto;border-color:var(--gold);flex-direction:row;justify-content:space-between;align-items:center" data-act="open-perk-box" ${s.perkBox.opened || state.tokens < s.perkBox.price ? 'disabled' : ''}>
            <div>
              <b style="color:var(--gold)">📦 미스터리 특전 상자 (3택 1)</b>
              <div style="font-size:11px;color:var(--muted)">동일 특전 중첩 가능 · 스킵 시 토큰 부분 환급</div>
            </div>
            <b style="color:var(--gold);white-space:nowrap">${s.perkBox.opened ? '개봉됨' : `${s.perkBox.price} T`}</b>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderOfferCard(o, side, idx) {
  const def = CARDS_BY_ID[o.cardId];
  const tp = TYPES[def.type] || TYPES.bull;
  return `
    <button class="offer-card ${def.color} ${o.picked ? 'picked' : ''} ${o.marked ? 'marked' : ''}" data-act="pick-draft" data-side="${side}" data-idx="${idx}" ${o.picked ? 'disabled' : ''}>
      <div style="font-size:10px;color:${tp.color}">${tp.icon} ${esc(tp.ko)} ${o.marked ? '★표식' : ''}</div>
      <b style="font-size:12px">${esc(def.ko)}</b>
      <span style="font-size:10.5px;color:var(--muted);line-height:1.3">${esc(def.desc)}</span>
    </button>
  `;
}

function renderConnectionPhase() {
  const co = state.connectionOffer;
  const gift = PILLS_BY_ID[co.giftPillId];
  const canAccept = state.pills.length < state.maxPillSlots;
  return `
    <div class="am-box" style="border-color:var(--cyan)">
      <h2 style="margin:0;color:var(--cyan);font-size:18px">🤝 NEW CONNECTIONS — 신규 카드 타입 개방</h2>
      <p style="margin:0;font-size:13px;color:var(--muted)">새로운 주가 시작되었습니다! 이번 런의 카드 풀에 추가할 인맥(타입) 1종을 선택하고, 새 친구의 알약 선물(<b>${esc(gift.ko)}</b>)을 받거나 거절(+10 토큰)하세요.</p>
      <div class="offer-row">
        ${co.types.map(tid => {
          const tp = TYPES[tid];
          return `<div class="offer-card" style="border-color:${tp.color}">
            <b style="color:${tp.color};font-size:15px">${tp.icon} ${esc(tp.ko)} (${esc(tp.en)})</b>
            <div style="font-size:11px;color:var(--muted)">앞으로 애프터마켓에서 ${esc(tp.ko)} 카드가 등장합니다.</div>
            <div style="display:flex;gap:4px;margin-top:auto">
              <button class="btn-primary" style="flex:1;min-height:36px;font-size:11px" data-act="pick-conn" data-type="${tid}" data-gift="1" ${canAccept ? '' : 'disabled'}>선물 수락</button>
              <button class="pill-btn" style="flex:1;min-height:36px;font-size:11px" data-act="pick-conn" data-type="${tid}" data-gift="0">거절 (+10T)</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  `;
}

function renderWeekEndPhase() {
  const ws = state.weekSummary || {};
  const isOver = state.phase === 'gameover';
  const isWin = state.phase === 'victory';
  return `
    <div class="am-box" style="border-color:${isOver ? 'var(--red)' : 'var(--gold)'};text-align:center;padding:20px">
      <h2 style="margin:0;color:${isOver ? 'var(--red)' : 'var(--gold)'};font-size:22px">
        ${isOver ? '💼 해고되었습니다 (GAME OVER)' : (isWin ? '🏆 목표 완주 성공! (VICTORY)' : `✅ ${ws.week}주차 마감 통과!`)}
      </h2>
      <p style="font-size:14px;margin:8px 0">
        금요일 보유 현금 <b>${formatMoney(ws.balance || state.balance)}</b> / 목표 금액 <b>${formatMoney(ws.target || 0)}</b>
        ${ws.overBonus ? `<br><span style="color:var(--gold)">더 핸드 초과 달성 보너스 +${ws.overBonus} 토큰!</span>` : ''}
      </p>
      ${!isOver ? `<p style="font-size:12px;color:var(--muted)">월요일 인플레이션: 특전·알약 가격과 주간 목표액이 상승하며, ${CHARS_BY_ID[state.characterId]?.noWeeklyReset ? '금권가는 목표액만 차감됩니다.' : '보유 현금은 $1,000으로 리셋됩니다(주가·덱·특전 유지).'}</p>` : ''}
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px">
        ${state.phase === 'week_summary' ? `<button class="btn-trade" data-act="next-week">다음 주차 시작 →</button>` : ''}
        ${isWin ? `<button class="btn-trade" data-act="enter-endless">무한 모드 계속하기 (Endless) →</button>` : ''}
        <button class="btn-primary" data-act="go-title">새 런 / 메인 메뉴</button>
      </div>
    </div>
  `;
}

// --- Animated Day Execution ---
async function runAnimatedDay(mode) {
  if (animating) return;
  const prevPrice = state.price;
  const res = executeDay(state, mode);
  if (!res.ok) {
    showToast(res.reason || '실행 불가');
    sfx.bear();
    return;
  }
  const rep = res.report;
  animating = true;
  animTicks = rep.ticks;
  animIdx = -1;
  animPrice = prevPrice;
  selectedSlot = -1;

  if (rep.comboCount > 0) sfx.combo();
  else sfx.click();

  const delayMs = Math.max(25, Math.round(160 / (meta.speed || 1)));
  for (let i = 0; i < animTicks.length; i++) {
    animIdx = i;
    const tk = animTicks[i];
    animPrice = tk.close;
    animLog = `[${i + 1}/${animTicks.length}] ${tk.name} ${tk.pct >= 0 ? '+' : ''}${tk.pct}% → ${formatPrice(tk.close)}${tk.note ? ` (${tk.note})` : ''}`;
    if (tk.pct > 0) sfx.bull(i);
    else if (tk.pct < 0) sfx.bear();
    render();
    await new Promise(r => setTimeout(r, delayMs));
  }

  animating = false;
  animTicks = [];
  animIdx = -1;
  if (state.phase === 'gameover') {
    sfx.lose();
    meta.runsPlayed++;
    state = { ...state }; // keep gameover screen visible
  } else if (state.phase === 'victory') {
    sfx.win();
    meta.runsPlayed++;
    meta.wins++;
  } else if (rep.profit > 0) {
    sfx.token();
  }
  animLog = rep.log.length ? rep.log.join(' · ') : `마감 완료: ${formatPrice(rep.closePrice)} (${rep.profit >= 0 ? '+' : ''}${formatMoney(rep.profit)})`;
  persist();
  render();
}

// --- Modals (Help / Tutorial / Deck / Codex) ---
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
  openModal(isFirstRun ? '📈 인사이더 트레이딩 — 첫 거래 가이드' : '📘 게임 규칙 및 핵심 전략', `
    <p><b>1. 매주 금요일 목표(QUOTA) 달성</b><br>월~금 5거래일 동안 보유 현금을 목표액 이상으로 불리면 다음 주로 넘어갑니다.</p>
    <p><b>2. 거래(TRADE) vs 건너뛰기(SKIP)</b><br>
    · <b>거래</b>: 전액 자동 매수 → 10장 큐가 왼쪽부터 발동 → 장 마감 자동 매도.<br>
    · <b>건너뛰기</b>: 0주 보유로 쉬면서 <b>+10 토큰</b> 획득. 단, <b>큐의 카드들은 그대로 발동해 주가를 움직입니다!</b> 하락 큐를 스킵해 주가를 낮춘 뒤 다음 날 저점 매수할 수 있습니다.</p>
    <p><b>3. 매수 불가 함정 주의!</b><br>월요일마다 현금은 <b>$1,000</b>으로 리셋되지만 <b>주가는 이월</b>됩니다. 주가가 $1,000을 넘으면 다음 주에 1주도 못 살 수 있으니 레드 카드·스킵으로 가격대를 관리하세요.</p>
    <p><b>4. 콤보 & 큐 조작</b><br>같은 <b>타입</b> 카드 5장 이상을 인접시키면 <b>2회 발동 + 보너스 토큰</b>! 매일 첫 이동/버리기는 무료입니다.</p>
  `);
}

function showDeckModal() {
  const counts = {};
  for (const d of state.deck) counts[d.cardId] = (counts[d.cardId] || 0) + 1;
  const rows = Object.entries(counts).map(([id, cnt]) => {
    const def = CARDS_BY_ID[id];
    const tp = TYPES[def?.type] || TYPES.bull;
    return `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #22304d">
      <span><b style="color:${tp.color}">${tp.icon} ${esc(def?.ko || id)}</b> <small style="color:var(--muted)">— ${esc(def?.desc || '')}</small></span>
      <b style="font-family:var(--mono)">×${cnt}</b>
    </div>`;
  }).join('');
  openModal(`보유 덱 (${state.deck.length}장)`, rows);
}

function showCodexModal() {
  const html = `
    <p style="color:var(--muted)">발견: 카드 ${meta.seenCards.length}/${CARDS.length} · 특전 ${meta.seenPerks.length}/${PERKS.length} · 알약 ${meta.seenPills.length}/${PILLS.length} · 이벤트 ${meta.seenEvents.length}/${EVENTS.length}</p>
    <h3 style="color:var(--gold);margin:10px 0 4px">12종 카드 타입</h3>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
      ${Object.values(TYPES).map(t => `<span style="padding:3px 8px;border-radius:99px;border:1px solid ${t.color};color:${t.color};font-size:11px">${t.icon} ${esc(t.ko)} (${esc(t.en)})</span>`).join('')}
    </div>
    <h3 style="color:var(--gold);margin:10px 0 4px">특전 · 저주 특전 (${PERKS.length}종)</h3>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px">
      ${PERKS.map(p => `<div style="padding:6px;border:1px solid ${p.cursed ? 'var(--purple)' : 'var(--border)'};border-radius:6px;font-size:11px">
        <b style="color:${p.cursed ? 'var(--purple)' : 'var(--gold)'}">${esc(p.ko)}</b><br><span style="color:var(--muted)">${esc(p.desc)}</span>
      </div>`).join('')}
    </div>
  `;
  openModal('도감 (Collection)', html);
}

// --- Event Delegation ---
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;

  if (act === 'close-modal') { modal.close(); return; }
  if (act === 'toggle-mute') { meta.muted = !meta.muted; persist(); render(); return; }
  if (act === 'cycle-speed') { meta.speed = meta.speed === 1 ? 2 : (meta.speed === 2 ? 4 : 1); persist(); render(); return; }
  if (act === 'open-help') { showHelpModal(false); return; }
  if (act === 'open-codex') { showCodexModal(); return; }
  if (act === 'open-deck' && state) { showDeckModal(); return; }
  if (act === 'sel-char') { selChar = btn.dataset.id; sfx.click(); render(); return; }
  if (act === 'sel-diff') { selDiff = btn.dataset.id; sfx.click(); render(); return; }
  if (act === 'go-title') { uiScreen = 'title'; render(); return; }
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
      meta.tutorialDone = true;
      persist();
      showHelpModal(true);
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
    if (r.ok) { sfx.combo(); showToast(r.msg); persist(); render(); }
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

window.addEventListener('resize', () => {
  if (uiScreen === 'play' && state) render();
});

render();
