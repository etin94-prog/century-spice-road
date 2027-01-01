import {mandate,chronicle, objective, resolveCampaign, settlePact, encounter, rareBasis} from './insider-campaign.mjs?v=44';
// Pure State Machine for Insider Trading (DOM-free, deterministic, serializable)
import { Rng, randomSeedString } from './insider-rng.mjs';
import {
  TYPES, CONNECTION_TYPES, DIFFICULTIES, DIFFS_BY_ID,
  CHARACTERS, CHARS_BY_ID, CARDS, CARDS_BY_ID,
  PERKS, PERKS_BY_ID, PILLS, PILLS_BY_ID, EVENTS, EVENTS_BY_ID
} from './insider-data.mjs?v=34';
import {
  clampPrice, getPerkCount, addPerkStack, detectCombos,
  getEffectiveBuff, getMaxInterest, calcDailyInterest,
  createCardInstance, rollCardDrawValues, resolveQueue
} from './insider-effects.mjs?v=44';

export function getWeeklyTarget(state) {
  const diff = DIFFS_BY_ID[state.difficultyId] || DIFFICULTIES[0];
  let base;
  if (state.week <= diff.targets.length) {
    base = diff.targets[state.week - 1];
  } else {
    // Endless exponential scaling (matches Intern W6 $80K -> W8 $1.4M -> W9 $10M curve)
    const last = diff.targets[diff.targets.length - 1];
    const extra = state.week - diff.targets.length;
    base = Math.round(last * Math.pow(4.8, extra));
  }
  if (state.characterId === 'plutocrat') {
    base = Math.round(base * 1.70);
  }
  // Short runs and strong starting engines face pressure from week one.
  const pressure = {
    ape:.54, plutocrat:.63, limitless:.57, crowd:1.88, computer:.84,
    big_pharma:.58, flies:.25, falling_knife:.25, hand:-.32, black_swan:-.20
  }[state.characterId] ?? (state.difficultyId==='trainee' ? .14 : state.difficultyId==='junior' ? .025 : .09);
  if (state.week>=2 || pressure>.20 || pressure<0) {
    const rampWeeks = ['crowd','computer'].includes(state.characterId) ? 2 : 3;
    base = Math.round(base * (1 + pressure * Math.min(1,state.week/rampWeeks)));
  }
  if (state.skippedOffers) base = Math.round(base * (1 + state.skippedOffers * 0.22));
  if (state.eventId === 'upturn') {
    base = Math.round(base * 1.25);
  }
  return base;
}

export function getShopPrices(state) {
  const diff = DIFFS_BY_ID[state.difficultyId] || DIFFICULTIES[0];
  const wk = Math.max(0, state.week - 1);
  let pillPrice = diff.pillBase + wk * diff.pillStep;
  let perkPrice = (state.skippedOffers || 0) * 2 + diff.perkBase + wk * diff.perkStep;
  pillPrice += getPerkCount(state, 'pharmacist_plus') * 3;
  if (state.eventId === 'demand_shock_e') pillPrice += 3;
  perkPrice = Math.max(5, perkPrice - getPerkCount(state, 'seeker_plus') * 4);
  return { pillPrice, perkPrice };
}

export function getQueueSize(state) {
  let sz = state.baseQueueSize || 10;
  if (state.eventId === 'holidays') sz = Math.max(4, sz - 2);
  return sz;
}

export function getSkipReward(state) {
  const diff = DIFFS_BY_ID[state.difficultyId] || DIFFICULTIES[0];
  let tok = diff.skipTokens + getPerkCount(state, 'antiwork') * 5;
  if (state.eventId === 'black_friday') {
    tok += (state.dayInWeek === 5) ? 20 : -5;
  }
  return Math.max(0, tok);
}

export function canShortSell(state) {
  const ch = CHARS_BY_ID[state.characterId];
  return !!(ch?.alwaysShort || state.eventId === 'recession' || state.sandbox?.alwaysShort);
}

export function canSkipDay(state) {
  if (state.eventId === 'recession') return false;
  const ch = CHARS_BY_ID[state.characterId];
  if (ch?.alwaysShort && !ch?.sandbox) return false;
  return true;
}

export function getActionCost(state, kind) {
  // First action each day is FREE (0), then escalates: 1 -> 2 -> 3...
  if (kind === 'move' && state.freeMovesLeft > 0) return 0;
  if (kind === 'discard' && state.freeDiscardsLeft > 0) return 0;
  if (kind === 'upgrade' && state.freeUpgradesLeft > 0) return 0;
  if (state.actionsUsedToday === 0) return 0;
  return state.modCost + Number(encounter(state).cards);
}

export function createRun({ quest=0, seed, characterId = 'insider', difficultyId = 'trainee', sandbox = null } = {}) {
  const seedStr = (seed && String(seed).trim()) ? String(seed).trim().toUpperCase() : randomSeedString();
  const rng = new Rng(seedStr);
  const ch = CHARS_BY_ID[characterId] || CHARACTERS[0];
  const diff = DIFFS_BY_ID[difficultyId] || DIFFICULTIES[0];

  let totalWeeks = diff.weeks;
  if (ch.id === 'plutocrat') {
    totalWeeks = (diff.id === 'trainee' || diff.id === 'intern') ? 4 : 5;
  }

  let unlockedTypes = ch.startTypes.slice();
  if (ch.randomTwoTypes) {
    const pool = CONNECTION_TYPES.filter(t => t !== 'junk');
    const picked = rng.shuffle(pool).slice(0, 2);
    unlockedTypes = ['junk', ...picked];
  }

  const state = {
    version: 1,
    seed: seedStr,
    rngState: rng.state,
    characterId: ch.id,
    difficultyId: diff.id,
    sandbox: sandbox || null,
    phase: 'market', // 'market' | 'aftermarket' | 'connection' | 'week_summary' | 'victory' | 'gameover'
    week: 1,
    totalWeeks,
    dayInWeek: 1, // 1..5 (MON..FRI)
    totalDay: 1,
    endless: false,
    arc:{season:2,veteran:true,relay:true,mode:[1,2].includes(quest)?quest:0,count:0},
    balance: 1000,
    price: 100,
    openPrice: 100,
    shares: 0,
    tokens: ch.startTokens ?? 5,
    maxInterestBase: 5,
    buffMult: 0,
    baseQueueSize: 10,
    maxPerkSlots: 10,
    maxPillSlots: 2 + (ch.extraPillSlots || 0),
    unlockedTypes,
    eventId: null,
    deck: [],
    queue: [],
    nextLockedUids: [],
    perks: [],
    pills: [],
    nextUid: 0,
    // Daily counters
    actionsUsedToday: 0,
    modCost: 1,
    freeMovesLeft: 0,
    freeDiscardsLeft: 0,
    freeUpgradesLeft: 0,
    iceActiveToday: false,
    psychedelicNext: false,
    // Lifetime / character counters
    discardTotal: 0,
    markedSelected: 0,
    contrarianStacks: 0,
    // Aftermarket & history
    draft: null,
    shop: null,
    perkChoices: null,
    connectionOffer: null,
    lastReport: null,
    weekSummary: null,
    priceHistory: [100],
  };

  // Build 14-card starting deck
  if (ch.randomTwoTypes) {
    const pool = CARDS.filter(c => unlockedTypes.includes(c.type) && c.rarity !== 'unique');
    for (let i = 0; i < 12; i++) {
      state.deck.push(createCardInstance(state, rng.pick(pool).id, rng));
    }
  } else {
    const baseIds = [
      'bull_1', 'bull_1', 'bull_2', 'bull_2', 'bull_3', 'bull_3',
      'bear_1', 'bear_1', 'bear_2', 'bear_2', 'bear_3', 'bear_3',
    ];
    for (const id of baseIds) state.deck.push(createCardInstance(state, id, rng));
  }
  for (const id of (ch.extraCards || [])) {
    if (CARDS_BY_ID[id]) state.deck.push(createCardInstance(state, id, rng));
  }
  if (ch.startRandomPill) {
    state.pills.push(rng.pick(PILLS).id);
  }
  if (diff.week1Event) {
    state.eventId = rng.pick(EVENTS).id;
  }

  state.rngState = rng.state;
  openDay(state);
  return state;
}

export function openDay(state) {
  const rng = new Rng(state.rngState);
  const ch = CHARS_BY_ID[state.characterId] || CHARACTERS[0];

  state.phase = 'market';
  state.shares = 0;
  state.actionsUsedToday = 0;
  state.modCost = 1;
  state.freeMovesLeft = (ch.freeMoves || 0) + getPerkCount(state, 'control_freak') * 2;
  state.freeDiscardsLeft = ch.freeDiscards || 0;
  state.freeUpgradesLeft = ch.hasUpgrade ? 1 : 0;
  state.iceActiveToday = false;
  state.lastReport = null;

  // Event & cursed perk start-of-day injections
  if (state.eventId === 'uncertainty') {
    state.deck.push(createCardInstance(state, 'null_card', rng));
    state.deck.push(createCardInstance(state, 'null_card', rng));
  }
  const cursedRapid = getPerkCount(state, 'cursed_rapid');
  for (let i = 0; i < cursedRapid; i++) {
    state.deck.push(createCardInstance(state, 'null_card', rng));
  }
  if (state.eventId === 'upturn') {
    state.tokens += 5;
  }

  // Opening bell micro-tick (+/-0.8% noise like original $100 -> $100.94)
  const bellDelta = (rng.next() - 0.48) * 0.018;
  state.price = clampPrice(state.price * (1 + bellDelta));
  state.openPrice = state.price;

  // Draw queue preserving locked cards from yesterday
  const qSize = getQueueSize(state);
  const lockedOrder = state.nextLockedUids || [];
  const lockedSet = new Set(lockedOrder);
  const lockedCards = [];
  const restDeck = [];
  for (const d of state.deck) {
    d.locked = lockedSet.has(d.uid);
    if (d.locked) lockedCards.push(d);
    else restDeck.push(d);
  }
  lockedCards.sort((a, b) => lockedOrder.indexOf(a.uid) - lockedOrder.indexOf(b.uid));
  state.nextLockedUids = [];

  const shuffled = rng.shuffle(restDeck);
  const drawn = [...lockedCards, ...shuffled].slice(0, Math.min(qSize, state.deck.length));
  for (const inst of drawn) {
    rollCardDrawValues(inst, rng);
    if (CARDS_BY_ID[inst.cardId]?.special === 'humanism') {
      state.tokens += 5;
    }
  }
  state.queue = drawn;
  state.rngState = rng.state;
  return state;
}

export function moveCard(state, fromIdx, toIdx) {
  if (state.phase !== 'market') return { ok: false, reason: '장전 단계에서만 이동 가능' };
  const n = state.queue.length;
  if (fromIdx < 0 || fromIdx >= n || toIdx < 0 || toIdx >= n || fromIdx === toIdx) return { ok: false };
  const cost = getActionCost(state, 'move');
  if (state.tokens < cost) return { ok: false, reason: '토큰 부족' };

  state.tokens -= cost;
  if (state.freeMovesLeft > 0) state.freeMovesLeft--;
  else {
    if (state.actionsUsedToday > 0) state.modCost++;
    state.actionsUsedToday++;
  }
  const [item] = state.queue.splice(fromIdx, 1);
  state.queue.splice(toIdx, 0, item);
  if(state.arc)state.arc.moved=true;
  return { ok: true, cost };
}

export function discardCard(state, idx) {
  if (state.phase !== 'market') return { ok: false, reason: '장전 단계에서만 버리기 가능' };
  if (idx < 0 || idx >= state.queue.length) return { ok: false };
  const cost = getActionCost(state, 'discard');
  if (state.tokens < cost) return { ok: false, reason: '토큰 부족' };

  const rng = new Rng(state.rngState);
  state.tokens -= cost;
  if (state.freeDiscardsLeft > 0) state.freeDiscardsLeft--;
  else {
    if (state.actionsUsedToday > 0) state.modCost++;
    state.actionsUsedToday++;
  }

  const removed = state.queue[idx];
  const def = CARDS_BY_ID[removed.cardId];
  state.discardTotal = (state.discardTotal || 0) + 1;

  // Revolutionism unique effect: resets move/discard cost today (20% self-delete)
  if (def?.special === 'revolutionism') {
    state.actionsUsedToday = 0;
    state.modCost = 1;
    if (rng.chance(0.2)) {
      state.deck = state.deck.filter(d => d.uid !== removed.uid);
    }
  }
  // Reformism: every 10th discard grants +1 random non-cursed perk stack
  if (state.discardTotal % 10 === 0 && state.deck.some(d => CARDS_BY_ID[d.cardId]?.special === 'reformism')) {
    const p = rng.pick(PERKS.filter(x => !x.cursed));
    if (p) addPerkStack(state, p.id, 1);
  }

  // Replace with an undrawn card from deck if available
  const inQueue = new Set(state.queue.map(q => q.uid));
  const pool = state.deck.filter(d => !inQueue.has(d.uid));
  if (pool.length > 0) {
    const repl = rng.pick(pool);
    rollCardDrawValues(repl, rng);
    state.queue.splice(idx, 1, repl);
  } else {
    state.queue.splice(idx, 1);
  }

  state.rngState = rng.state;
  return { ok: true, cost };
}

export function upgradeCard(state, idx) {
  const ch = CHARS_BY_ID[state.characterId];
  if (!ch?.hasUpgrade || state.phase !== 'market') return { ok: false, reason: '강화 불가' };
  if (idx < 0 || idx >= state.queue.length) return { ok: false };
  const cost = getActionCost(state, 'upgrade');
  if (state.tokens < cost) return { ok: false, reason: '토큰 부족' };

  state.tokens -= cost;
  if (state.freeUpgradesLeft > 0) state.freeUpgradesLeft--;
  else {
    if (state.actionsUsedToday > 0) state.modCost++;
    state.actionsUsedToday++;
  }
  const inst = state.queue[idx];
  inst.enhanced=true;
  inst.bonusTriggers = (inst.bonusTriggers || 0) + 1;
  inst.bonusPct = (inst.bonusPct || 0) + 1;
  return { ok: true, cost };
}

export function rotCard(state, idx) {
  const ch = CHARS_BY_ID[state.characterId];
  if (!ch?.hasRot || state.phase !== 'market') return { ok: false, reason: '부패 불가' };
  if (idx < 0 || idx >= state.queue.length || state.deck.length <= 4) return { ok: false, reason: '최소 덱 4장 유지' };
  const inst = state.queue[idx];
  state.queue.splice(idx, 1);
  state.deck = state.deck.filter(d => d.uid !== inst.uid);
  state.tokens += 2;
  if(state.arc){
    state.arc.rotTypes=[...new Set([...(state.arc.rotTypes||[]),CARDS_BY_ID[inst.cardId].type])];
    state.arc.count=state.arc.rotTypes.length;
  }
  return { ok: true, gained: 2 };
}

export function usePill(state, slotIdx) {
  if (slotIdx < 0 || slotIdx >= state.pills.length) return { ok: false };
  const pillId = state.pills[slotIdx];
  const def = PILLS_BY_ID[pillId];
  if (!def) return { ok: false };
  const rng = new Rng(state.rngState);
  if(state.arc && state.characterId==='big_pharma')state.arc.count++;
  state.pills.splice(slotIdx, 1);
  let msg = `[${def.ko}] 사용!`;

  switch (pillId) {
    case 'narcotic':
      for (let i = 0; i < Math.min(3, state.queue.length); i++) state.queue[i].locked = true;
      msg = '큐 앞 3장 잠금 (다음 날 큐 맨 앞 유지)';
      break;
    case 'stimulant':
      if (state.queue.length > 0) state.queue[0].bonusTriggers = (state.queue[0].bonusTriggers || 0) + 2;
      msg = '1번 카드 영구 발동 +2';
      break;
    case 'psychedelic':
      state.psychedelicNext = true;
      msg = '다음 드래프트 희귀 카드 보장';
      break;
    case 'painkiller': {
      const others = EVENTS.filter(e => e.id !== state.eventId);
      state.eventId = rng.pick(others).id;
      msg = `시장 이벤트 변경 → ${EVENTS_BY_ID[state.eventId].ko}`;
      break;
    }
    case 'white_powder': {
      const count = Math.min(5, state.queue.length);
      const keep = state.queue.slice(count);
      const keepSet = new Set(keep.map(q => q.uid));
      const pool = rng.shuffle(state.deck.filter(d => !keepSet.has(d.uid)));
      const fresh = pool.slice(0, count);
      fresh.forEach(inst => rollCardDrawValues(inst, rng));
      state.queue = [...fresh, ...keep];
      msg = '큐 앞 5장 재드로우 완료';
      break;
    }
    case 'dewormer': {
      const redIdx = [...state.queue].reverse().findIndex(q => CARDS_BY_ID[q.cardId]?.color === 'red');
      const targetIdx = redIdx !== -1 ? (state.queue.length - 1 - redIdx) : (state.queue.length - 1);
      if (targetIdx >= 0 && state.deck.length > 4) {
        const [rm] = state.queue.splice(targetIdx, 1);
        state.deck = state.deck.filter(d => d.uid !== rm.uid);
        msg = `[${CARDS_BY_ID[rm.cardId]?.ko}] 덱에서 영구 삭제`;
      }
      break;
    }
    case 'relaxant':
      state.actionsUsedToday = 0;
      state.modCost = 1;
      msg = '오늘 큐 수정 비용 초기화';
      break;
    case 'cocktail': {
      let added = 0;
      while (state.pills.length < state.maxPillSlots) {
        state.pills.push(rng.pick(PILLS).id);
        added++;
      }
      msg = `빈 슬롯에 랜덤 알약 ${added}개 생성`;
      break;
    }
    case 'sleeping_pill':
      state.price = clampPrice((state.price + 100) / 2);
      msg = `주가 안정화 → $${state.price.toFixed(2)}`;
      break;
    case 'poison_pill':
      state.price = clampPrice(state.price * 0.6);
      state.tokens += 6;
      msg = `주가 -40% ($${state.price.toFixed(2)}) · 토큰 +6`;
      break;
    case 'ice':
      state.iceActiveToday = true;
      msg = '오늘 하락(레드) 효과 전부 무효화';
      break;
    case 'digestive': {
      const before = state.deck.length;
      state.deck = state.deck.filter(d => d.cardId !== 'null_card');
      state.queue = state.queue.filter(q => q.cardId !== 'null_card');
      const rm = before - state.deck.length;
      state.tokens += rm * 3;
      msg = `Null ${rm}장 제거 · 토큰 +${rm * 3}`;
      break;
    }
  }
  state.rngState = rng.state;
  return { ok: true, msg };
}

export function sellPill(state, slotIdx) {
  if (slotIdx < 0 || slotIdx >= state.pills.length) return { ok: false };
  state.pills.splice(slotIdx, 1);
  state.tokens += 2;
  return { ok: true, gained: 2 };
}

export function nextEvent(state, week = state.week) {
  return new Rng(state.seed + ':event:' + week).pick(EVENTS);
}

// Keep queue/deck object aliases intact and leave the real random stream untouched.
export function closeRange(state) {
  const prices = [];
  for (let i=0; i<12; i++) {
    const copy = structuredClone(state);
    copy.shares = Math.floor((copy.balance + getPerkCount(copy,'risk_taker')*1000) / copy.price);
    resolveQueue(copy,'trade',new Rng(i ? state.seed+':preview:'+i : state.rngState));
    prices.push(copy.price);
  }
  return [Math.min(...prices), Math.max(...prices)];
}

export const RARE_RATES = [25, 50, 75];
export function rareCandidates(state) {
  const { groups, comboMask } = detectCombos(state, state.queue);
  return [
    new Set(groups.map(g=>g.type)).size >= 2 && 'twins',
    state.queue.some((c,i)=>comboMask[i] && ['rare','unique'].includes(CARDS_BY_ID[c.cardId]?.rarity)) && 'prism',
    groups.some(g=>g.end-g.start>=6) && 'line'
  ];
}

export const RARE_PLAYS = {
  "twins": [
    "쌍둥이 엔진",
    "서로 다른 타입의 콤보 2개 이상"
  ],
  "prism": [
    "프리즘",
    "콤보에 희귀·고유 카드 포함"
  ],
  "line": [
    "일곱 별",
    "같은 타입 콤보 7장 이상 연속"
  ]
};

// Credit only the day's positive result, once per recipe per week.
// Higher tiers require distinct recipes within this run.
function settleCombo(run, ids, gain) {
  if (!(gain > 0)) return null;
  const book = run.rareBook ??= {};
  const id = ids.find(key => key && book[key] !== run.week);
  if (!id) return null;
  const tier = Object.keys(RARE_PLAYS).filter(k=>book[k] || k===id).length;
  const rate = RARE_RATES[tier-1];
  const basis = rareBasis(gain, getWeeklyTarget(run));
  const bonus = Math.round(basis * rate / 100);
  if (!bonus) return null;
  book[id] = run.week;
  return { id, rate, bonus, reduced:basis<gain };
}

export function investorChain(state) {
  return state.characterId==='hand' && [3,5].includes(state.dayInWeek) &&
    state.queue.filter(c=>CARDS_BY_ID[c.cardId]?.type==='investor').length>=2;
}

export function executeDay(state, mode = 'trade') {
  if (state.phase !== 'market') return { ok: false, reason: '거래 단계가 아님' };
  if (mode === 'skip' && !canSkipDay(state)) return { ok: false, reason: '이번 주는 SKIP 불가' };
  if (mode === 'short' && !canShortSell(state)) return { ok: false, reason: '공매도 불가 상태' };

  const rng = new Rng(state.rngState);
  const startBalance = state.balance;
  const startPrice = state.price;
  let leftoverCash = state.balance;
  let boughtShares = 0;

  if (mode === 'trade') {
    const credit = getPerkCount(state, 'risk_taker') * 1000;
    const buyingPower = state.balance + credit;
    boughtShares = Math.floor(buyingPower / state.price);
    if (boughtShares <= 0) {
      return { ok: false, reason: `매수 불가! 주가($${state.price.toFixed(2)}) > 가용 자금($${buyingPower.toFixed(0)}). SKIP·레드 카드·독약/수면제로 주가를 낮추세요.` };
    }
    leftoverCash = state.balance - boughtShares * state.price;
    state.shares = boughtShares;
  } else if (mode === 'short') {
    boughtShares = Math.max(1, Math.floor(Math.max(100, state.balance) / state.price));
    state.shares = boughtShares;
  } else {
    // SKIP: 0 shares bought, earn skip tokens, queue still runs and moves price!
    state.shares = 0;
    state.tokens += getSkipReward(state);
  }

  const candidates = rareCandidates(state);
  // Run full queue
  const { ticks, log, comboCount, marketValueBonus } = resolveQueue(state, mode, rng);
  const queueCashDelta = state.balance - startBalance;

  // Settle at closing price
  const closePrice = state.price;
  let profit = 0;
  let pctReturn = 0;
  if (mode === 'trade') {
    const grossValue = state.shares * closePrice * (1 + marketValueBonus);
    state.balance = Math.max(0, Math.round(leftoverCash + grossValue + queueCashDelta));
    profit = state.balance - startBalance;
    pctReturn = startBalance > 0 ? +((profit / startBalance) * 100).toFixed(2) : 0;
  } else if (mode === 'short') {
    // Profit when price falls: shares * (open - close) * (1 + mvBonus)
    const rawDelta = boughtShares * (startPrice - closePrice) * (1 + marketValueBonus);
    state.balance = Math.max(0, Math.round(startBalance + rawDelta + queueCashDelta));
    profit = state.balance - startBalance;
    pctReturn = startBalance > 0 ? +((profit / startBalance) * 100).toFixed(2) : 0;
  }

  // Bound runaway compounding before fees and awards, without reducing existing capital.
  const ceiling=Math.min(1e12,50*getWeeklyTarget(state));
  const limited=profit>ceiling;
  if(limited){
    profit=ceiling;
    state.balance=startBalance+profit;
    pctReturn=+((profit/Math.max(1,startBalance))*100).toFixed(2);
    log.push('일일 기본 수익 상한 적용 +' + ceiling);
  }
  const terms=encounter(state);
  const baseFee=Math.round(Math.max(0,profit)*Math.max(0,terms.fee-12)/100);
  const fee = Math.round(Math.max(0,profit)*terms.fee/100);
  if (fee) {
    state.balance-=fee;
    profit-=fee;
    pctReturn=+((profit/Math.max(1,startBalance))*100).toFixed(2);
    log.push('보스 수수료 −'+fee);
  }
  const rarePlay = settleCombo(state, candidates, profit);
  if (rarePlay) {
    state.balance += rarePlay.bonus;
    profit += rarePlay.bonus;
    pctReturn = +((profit / Math.max(1,startBalance))*100).toFixed(2);
    log.push(RARE_PLAYS[rarePlay.id][0]+' +$'+rarePlay.bonus);
  }
  const campaign = resolveCampaign(state, [
    mode==='trade' && closePrice>startPrice && profit>0, mode!=='trade', comboCount>0 || investorChain(state)
  ], profit-(rarePlay?.bonus||0), rarePlay);
  campaign.fee=fee;
  settlePact(state,campaign,Math.max(0,fee-baseFee));
  if(campaign.finisher===1) state.tokens+=2;
  if(campaign.skill && campaign.route===1) state.tokens+=3;
  if (campaign.reward) state.tokens+=4;
  if (campaign.kill) state.tokens+=1;
  if (campaign.complete) state.tokens+=2;
  if (campaign.bonus) {
    state.balance+=campaign.bonus;
    profit+=campaign.bonus;
    pctReturn=+((profit/Math.max(1,startBalance))*100).toFixed(2);
  }
  // End-of-day perks & events
  const payToWork = getPerkCount(state, 'pay_to_work');
  if (payToWork > 0) state.tokens = Math.max(0, state.tokens - 10 * payToWork);

  if (state.eventId === 'stampede') {
    const id = (rng.chance(0.5) ? 'bull_' : 'bear_') + rng.int(1, 4);
    state.deck.push(createCardInstance(state, id, rng));
    log.push(`폭주 장세: [${CARDS_BY_ID[id].ko}] 덱 추가`);
  }

  // Token Interest
  let interestEarned = 0;
  if (state.eventId === 'zero_interest') {
    state.tokens += 3;
    interestEarned = 3;
    log.push('제로 금리 이벤트: 이자 대신 +3 토큰');
  } else {
    interestEarned = calcDailyInterest(state);
    if (interestEarned > 0) {
      state.tokens += interestEarned;
      log.push(`토큰 이자 +${interestEarned}`);
    }
  }

  state.priceHistory.push(closePrice);
  if (state.priceHistory.length > 60) state.priceHistory.shift();
  if (state.dayInWeek === 1 || !state.weekLedger) state.weekLedger = [];
  state.weekLedger.push({ day: state.dayInWeek, mode, comboCount, delta: state.balance - startBalance });

  // Each fill changes marked wealth. Round cumulative values so cents telescope.
  const cards = {};
  let raw = 0;
  const marked=()=>Math.round(Math.max(-startBalance,Math.min(ceiling,raw)));
  for (const t of ticks) {
    const prior = marked();
    raw += t.cashDelta;
    if (mode === 'trade') raw += t.closingShares*t.close - t.openingShares*t.open;
    if (mode === 'short') raw += boughtShares*(t.open-t.close);
    t.contribution = marked() - prior;
    cards[t.cardId] = (cards[t.cardId] ?? 0) + t.contribution;
  }
  const net = state.balance - startBalance;
  state.lastReport = {
    limited, attribution: { cards, other: net - marked(), net },
    mode,
    startBalance,
    endBalance: state.balance,
    profit,
    pctReturn,
    startPrice,
    closePrice,
    shares: state.shares,
    comboCount,
    marketValueBonus, rarePlay, campaign,
    interestEarned,
    ticks,
    log,
  };

  chronicle(state,campaign,state.lastReport);
  // Friday Quota Check vs Mid-week Aftermarket
  if (state.dayInWeek >= 5) {
    const target = getWeeklyTarget(state);
    const blocked = campaign.required && campaign.hit<campaign.hp;
    const challenge=mandate(state);
    const failed=challenge && !challenge.done;
    if(failed)state.arc.failed=true;
    const missed=!state.endless && state.week===state.totalWeeks && !!state.arc?.mode && !objective(state).done;
    if(missed)state.arc.missed=true;
    const passed = !blocked && !failed && !missed && state.balance >= target;
    let overBonus = 0;
    if (passed && CHARS_BY_ID[state.characterId]?.overachieveBonus) {
      const ratio = state.balance / Math.max(1, target);
      overBonus = Math.min(15, Math.max(3, Math.floor((ratio - 1) * 10) + 3));
      state.tokens += overBonus;
    }
    state.weekSummary = {
      week: state.week,
      target,
      balance: state.balance,
      passed, blocked,
      overBonus,
      clearedRun: passed && !state.endless && state.week >= state.totalWeeks,
    };
    if (!passed) {
      state.phase = 'gameover';
    } else if (state.weekSummary.clearedRun) {
      state.phase = 'victory';
    } else {
      state.phase = 'week_summary';
    }
  } else {
    buildAftermarket(state, rng);
    state.phase = 'aftermarket';
  }

  state.rngState = rng.state;
  return { ok: true, report: state.lastReport };
}

function rollCardOffer(state, rng, color) {
  const ch = CHARS_BY_ID[state.characterId];
  const rareProb = state.psychedelicNext ? 1.0 : (ch?.rareBoost ? 0.44 : 0.22);
  const uncomProb = 0.44;
  const eligible = CARDS.filter(c => c.color === color && c.rarity !== 'unique' && state.unlockedTypes.includes(c.type));
  const specials = eligible.filter(c => c.special || c.allTypes || c.maxUses);
  const out = [];
  const pickedIds = new Set();
  for (let i = 0; i < 3; i++) {
    let pool;
    // Guarantee slot 2 has a special mechanic card unless Psychedelic guarantees Rare!
    if (i === 1 && !state.psychedelicNext && specials.length > 0) {
      pool = specials.filter(c => !pickedIds.has(c.id));
      if (!pool.length) pool = specials;
    } else {
      const r = rng.next();
      const tier = r < rareProb ? 'rare' : (r < rareProb + uncomProb ? 'uncommon' : 'common');
      pool = eligible.filter(c => c.rarity === tier && !pickedIds.has(c.id));
      if (!pool.length) pool = eligible.filter(c => !pickedIds.has(c.id));
      if (!pool.length) pool = eligible;
    }
    const recent = state.recentTypes || [];
    const weights = pool.map(c => {
      const count = recent.filter(t => t === c.type).length;
      return count >= 5 ? 2 : count >= 3 ? 1.75 : count ? 1.5 : recent.length ? 0.6 : 1;
    });
    let ticket = rng.next() * weights.reduce((a,b)=>a+b,0);
    const picked = pool.find((_,j)=>(ticket -= weights[j]) < 0) || pool.at(-1) || CARDS[0];
    pickedIds.add(picked.id);
    const marked = (state.characterId === 'black_swan') && rng.chance(0.35);
    out.push({ cardId: picked.id, marked, picked: false });
  }
  return out;
}

export function buildAftermarket(state, rng) {
  const ch = CHARS_BY_ID[state.characterId];
  const optional = !!(ch?.optionalDraft || state.eventId === 'choices_matter');
  state.draft = {
    red: rollCardOffer(state, rng, 'red'),
    green: rollCardOffer(state, rng, 'green'),
    pickedRed: 0,
    pickedGreen: 0,
    optional,
    maxEach: state.eventId === 'choices_matter' ? 3 : 1,
    rerollCost: state.eventId === 'choices_matter' ? 4 : 2,
  };
  state.psychedelicNext = false;

  const { pillPrice, perkPrice } = getShopPrices(state);
  const shopPills = rng.shuffle(PILLS).slice(0, 2);
  state.shop = {
    pills: shopPills.map(p => ({ pillId: p.id, price: pillPrice, bought: false })),
    perkBox: { price: perkPrice, opened: false },
  };
  state.perkChoices = null;
}

export function pickDraftCard(state, side, idx) {
  if (state.phase !== 'aftermarket' || !state.draft) return { ok: false };
  const arr = side === 'red' ? state.draft.red : state.draft.green;
  if (!arr || idx < 0 || idx >= arr.length) return { ok: false };
  const countKey = side === 'red' ? 'pickedRed' : 'pickedGreen';
  const offer = arr[idx];

  const unpick = (o) => {
    if (!o.picked) return;
    if (o.addedUid) {
      const di = state.deck.findIndex(d => d.uid === o.addedUid);
      if (di !== -1) state.deck.splice(di, 1);
      delete o.addedUid;
    }
    if (o.marked && state.characterId === 'black_swan' && state.markedSelected > 0) {
      if (state.markedSelected % 4 === 0 && state.maxInterestBase > 5) {
        state.maxInterestBase--;
      }
      state.markedSelected--;
    }
    o.picked = false;
    state.draft[countKey] = Math.max(0, state.draft[countKey] - 1);
  };

  // Toggle off (cancel) if clicking the already selected card
  if (offer.picked) {
    unpick(offer);
    return { ok: true, cancelled: true };
  }

  // If maxEach is reached and maxEach === 1, switch seamlessly from the previously selected card
  if (state.draft[countKey] >= state.draft.maxEach) {
    if (state.draft.maxEach === 1) {
      const prev = arr.find(o => o.picked);
      if (prev) unpick(prev);
    } else {
      return { ok: false, reason: '이미 선택 완료 (다시 눌러 취소 가능)' };
    }
  }

  const rng = new Rng(state.rngState);
  const inst = createCardInstance(state, offer.cardId, rng, { marked: offer.marked });
  offer.picked = true;
  offer.addedUid = inst.uid;
  state.draft[countKey]++;
  state.deck.push(inst);

  if (offer.marked && state.characterId === 'black_swan') {
    state.markedSelected = (state.markedSelected || 0) + 1;
    if (state.markedSelected % 4 === 0) {
      state.maxInterestBase = (state.maxInterestBase || 5) + 1;
    }
  }
  state.rngState = rng.state;
  return { ok: true };
}

export function rerollDraft(state) {
  if (state.phase !== 'aftermarket' || !state.draft) return { ok: false };
  if (state.tokens < state.draft.rerollCost) return { ok: false, reason: '토큰 부족' };
  const rng = new Rng(state.rngState);
  // Remove any previously picked (unconfirmed) offers before rerolling
  for (const side of ['red', 'green']) {
    for (const o of (state.draft[side] || [])) {
      if (o.picked && o.addedUid) {
        const di = state.deck.findIndex(d => d.uid === o.addedUid);
        if (di !== -1) state.deck.splice(di, 1);
      }
    }
  }
  state.draft.pickedRed = 0;
  state.draft.pickedGreen = 0;
  state.tokens -= state.draft.rerollCost;
  state.draft.red = rollCardOffer(state, rng, 'red');
  state.draft.green = rollCardOffer(state, rng, 'green');
  state.rngState = rng.state;
  return { ok: true };
}

export function buyPill(state, idx) {
  if (state.phase !== 'aftermarket' || !state.shop) return { ok: false };
  const item = state.shop.pills[idx];
  if (!item || item.bought) return { ok: false };
  if (state.pills.length >= state.maxPillSlots) return { ok: false, reason: '알약 슬롯 가득 참' };
  if (state.tokens < item.price) return { ok: false, reason: '토큰 부족' };

  const rng = new Rng(state.rngState);
  state.tokens -= item.price;
  state.pills.push(item.pillId);
  const junky = getPerkCount(state, 'junky');
  if (junky > 0) state.tokens += 2 * junky;

  if (state.eventId === 'demand_shock_e') {
    const otherIds = new Set(state.shop.pills.filter((_, j) => j !== idx).map(p => p.pillId));
    const refillPool = PILLS.filter(p => !otherIds.has(p.id));
    item.pillId = rng.pick(refillPool.length ? refillPool : PILLS).id; // Refills immediately on Demand Shock without duplicating other slot!
  } else {
    item.bought = true;
  }
  state.rngState = rng.state;
  return { ok: true };
}

export function openPerkBox(state) {
  if (state.phase !== 'aftermarket' || !state.shop || state.shop.perkBox.opened) return { ok: false };
  if (state.tokens < state.shop.perkBox.price) return { ok: false, reason: '토큰 부족' };

  const rng = new Rng(state.rngState);
  state.tokens -= state.shop.perkBox.price;
  state.shop.perkBox.opened = true;

  const cursedProb = (state.eventId === 'cursed_week' ? 0.55 : 0.14) + getPerkCount(state, 'seeker_plus') * 0.25;
  const stdPool = PERKS.filter(p => !p.cursed);
  const curPool = PERKS.filter(p => p.cursed);
  const choices = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    const pool = rng.chance(cursedProb) ? curPool : stdPool;
    const avail = pool.filter(p => !used.has(p.id));
    const picked = rng.pick(avail.length ? avail : PERKS);
    used.add(picked.id);
    choices.push(picked.id);
  }
  state.perkChoices = choices;
  state.rngState = rng.state;
  return { ok: true, choices };
}

export function pickPerk(state, idx) {
  if (!state.perkChoices || idx < 0 || idx >= state.perkChoices.length) return { ok: false };
  const perkId = state.perkChoices[idx];
  const ok = addPerkStack(state, perkId, 1);
  if (!ok) return { ok: false, reason: '특전 슬롯 가득 참(기존 특전 중첩만 가능)' };
  state.perkChoices = null;
  return { ok: true, perkId };
}

export function skipPerkBox(state) {
  if (!state.perkChoices) return { ok: false };
  const refund = Math.max(4, Math.floor((state.shop?.perkBox?.price || 15) * 0.52));
  state.tokens += refund;
  state.perkChoices = null;
  return { ok: true, refund };
}

export function canFinishAftermarket(state) {
  if (state.phase !== 'aftermarket' || !state.draft) return false;
  if (state.perkChoices) return false;
  if (state.draft.optional) return true;
  return state.draft.pickedRed >= 1 && state.draft.pickedGreen >= 1;
}

export function finishAftermarket(state) {
  if (!canFinishAftermarket(state)) {
    if (state.perkChoices) {
      return { ok: false, reason: '특전 상자에서 특전을 선택하거나 건너뛰세요' };
    }
    return { ok: false, reason: '레드 1장 + 그린 1장을 먼저 선택하세요' };
  }
  if (CHARS_BY_ID[state.characterId]?.optionalDraft && state.eventId !== 'choices_matter') {
    state.skippedOffers = (state.skippedOffers || 0) + Number(!state.draft.pickedRed) + Number(!state.draft.pickedGreen);
  }
  const chosen = [...state.draft.red,...state.draft.green].filter(o=>o.picked);
  state.recentTypes = [...(state.recentTypes || []), ...chosen.map(o=>CARDS_BY_ID[o.cardId].type)].slice(-8);
  state.draft = null;
  state.shop = null;
  state.dayInWeek++;
  state.totalDay++;
  openDay(state);
  return { ok: true };
}

export function proceedNextWeek(state, enterEndless = false) {
  if (state.phase !== 'week_summary' && state.phase !== 'victory') return { ok: false };
  const rng = new Rng(state.rngState);
  const ch = CHARS_BY_ID[state.characterId];
  const prevTarget = state.weekSummary?.target || getWeeklyTarget(state);

  if (enterEndless) state.endless = true;

  // Weekly Balance Reset ($1,000) vs Plutocrat (deduct target only)
  if (ch?.noWeeklyReset) {
    state.balance = Math.max(100, state.balance - prevTarget);
  } else {
    state.balance = 1000;
  }

  // Monday Stock Split (IP3.2 Option A): prevent carried-over price from bricking Monday reset
  state.lastSplit = null;
  if (state.price > state.balance * 0.5 && state.price > 50) {
    const fromPrice = state.price;
    let factor = 1;
    while (state.price > state.balance * 0.5 && state.price > 50) {
      state.price = clampPrice(state.price / 2);
      factor *= 2;
    }
    state.lastSplit = { from: fromPrice, to: state.price, factor };
  }

  state.week++;
  state.dayInWeek = 1;
  state.totalDay++;
  state.eventId = nextEvent(state, state.week - 1).id;
  state.weekSummary = null;

  // Offer NEW CONNECTIONS (unlock new card type + optional pill gift) if types remain
  const lockedTypes = CONNECTION_TYPES.filter(t => !state.unlockedTypes.includes(t));
  if (lockedTypes.length > 0) {
    const offers = rng.shuffle(lockedTypes).slice(0, 3);
    state.connectionOffer = {
      types: offers,
      giftPillId: rng.pick(PILLS).id,
    };
    state.phase = 'connection';
  } else {
    openDay(state);
  }
  state.rngState = rng.state;
  return { ok: true };
}

export function pickConnection(state, typeId, acceptGift = true) {
  if (state.phase !== 'connection' || !state.connectionOffer) return { ok: false };
  if (!state.connectionOffer.types.includes(typeId)) return { ok: false };

  if (!state.unlockedTypes.includes(typeId)) {
    state.unlockedTypes.push(typeId);
  }
  if (acceptGift && state.pills.length < state.maxPillSlots) {
    state.pills.push(state.connectionOffer.giftPillId);
  } else {
    // Declining gift (or full slots) grants +10 tokens (v1.2 patch rule!)
    state.tokens += 10;
  }
  state.connectionOffer = null;
  openDay(state);
  return { ok: true };
}

export { detectCombos, getEffectiveBuff, getMaxInterest, calcDailyInterest, getPerkCount };
