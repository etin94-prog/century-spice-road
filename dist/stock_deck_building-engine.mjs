import {mandate,chronicle, objective, resolveCampaign, settlePact, encounter, rareBasis} from './stock_deck_building-campaign.mjs?v=35';
// 주식 대난투 — 화면과 무관한 규칙 엔진. 상태는 그대로 JSON으로 저장할 수 있다.
import {
  ASSETS, CARDS, RELICS, ITEMS, ITEM_LIMIT, DIFFICULTIES, EVENTS, WITCHING, CHARACTERS, WEEK_TARGETS, WEEKS, DAYS,
  HAND_SIZE, ENERGY, SELL_FEE, PRICE_LIMIT, INDEX_LIMIT, PUSH_CAP, REVERT, STREAK_STEP, MIRROR,
} from './stock_deck_building-data.mjs?v=22';

const DEF = Object.fromEntries(ASSETS.map((a) => [a.id, a]));
const INDEX = ASSETS[0].id;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ── 난수 (Mulberry32, 상태는 숫자 하나)
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (const ch of String(str)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) || 1;
}
function rnd(st) {
  let t = (st.rng = (st.rng + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function gauss(st) {
  const u = Math.max(rnd(st), 1e-9), v = rnd(st);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function shuffle(st, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd(st) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function randomSeed() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

// ── 조회
export const has = (st, relic) => st.relics.includes(relic);
export const assetOf = (st, id) => st.assets.find((a) => a.id === id);
export const totalAssets = (st) => Math.round(st.cash + st.positions.reduce((s, p) => s + p.value, 0));
export function targetFor(st, week) {
  const base = WEEK_TARGETS[week-1] ?? WEEK_TARGETS.at(-1) * 1.22 ** (week-WEEKS);
  const ramp = st.character==='deriv' && week<=2 ? 0.015 : 0;
  // Scale only required growth after week two.
  const pressure = st.difficulty==='easy' ? 1 :
    ({ant:1.18,value:1.08,income:1.15,venture:1.12,bear:1.36,deriv:week>=5?1.05:1.09}[st.character] ?? 1);
  const growth = (base-1-ramp) * (week<3 ? 1 : pressure);
  return Math.round(st.startCash * (1 + growth * (DIFFICULTIES[st.difficulty]?.scale ?? 1)));
}
export const weekTarget = (st) => targetFor(st, st.week);
export const isWitching = (st) => st.week % 4 === 0 && st.day === 3;

export function posLabel(p) {
  const n = DEF[p.asset]?.name ?? '';
  switch (p.kind) {
    case 'stock': return n + (p.daytrade ? ' (단타)' : '');
    case 'etf': return { idx: '코스피 ETF', div: '고배당 ETF', cc: '커버드콜 ETF' }[p.sub];
    case 'lev': if (p.sub === 'short') return `${n} 공매도` + (p.daytrade ? ' (단타)' : '');
      return p.dir > 0 ? '레버리지 ETF 2X' : p.lev === 2 ? '곱버스 -2X' : '인버스 ETF';
    case 'fut': return p.sub === 'future' ? (p.dir > 0 ? '선물 매수' : '선물 매도') + ` ${p.lev}배`
      : p.sub === 'margin' ? `${n} 신용 ${p.lev}배` : `${n} 공매도`;
    case 'opt': return `${n} ${p.dir > 0 ? '콜' : '풋'}옵션`;
    case 'ipo': return '공모주 청약';
    default: return n;
  }
}

function optionDaysLeft(st) { return st.day <= 3 ? 4 - st.day : 5; }
export function optionRate(st, assetId) {
  const rate = 0.4 * DEF[assetId].vol * Math.sqrt(optionDaysLeft(st)) * 1.7;
  return rate * (has(st, 'optionpro') ? 0.75 : 1);
}
function optionValue(p, price) {
  const intrinsic = p.notional * Math.max(0, p.dir * (price / p.entry - 1));
  const time = p.cost * 0.8 * (p.left / p.days0) / (1 + intrinsic / p.cost);
  return intrinsic + time;
}

// ── 판 만들기
export function createRun({ quest=0, seed = randomSeed(), character = 'ant', difficulty = 'normal' } = {}) {
  const ch = CHARACTERS[character] ?? CHARACTERS.ant;
  const st = {
    v: 1, seed, character, difficulty: DIFFICULTIES[difficulty] ? difficulty : 'normal', rng: hashSeed(seed + ':' + character),
    items: [], nextEnergy: 0,
    arc:{season:2,veteran:true,relay:true,mode:[1,2].includes(quest)?quest:0,count:0},
    week: 1, day: 0, phase: 'play',
    cash: ch.cash, startCash: ch.cash,
    assets: ASSETS.map((a) => ({ id: a.id, price: a.price, hist: [a.price], lastR: 0, trend: 0 })),
    positions: [], nextId: 1,
    deck: [...ch.deck], draw: [], discard: [], hand: [], energy: 0,
    relics: [...ch.relics],
    signals: {}, moves: {}, event: null, today: {},
    pressure: {}, revert: {}, streak: { stance: null, n: 0 }, hits: {}, up: {}, midweek: false,
    offer: null, shop: null, safetyUsed: false,
    log: [], stats: { days: 0, trades: 0, liquidations: 0, best: ch.cash },
  };
  st.draw = shuffle(st, st.deck);
  rollWeek(st);
  startDay(st);
  return st;
}

function rollWeek(st) {
  for (const a of st.assets) {
    a.trend = DEF[a.id].index ? 0.002 + gauss(st) * 0.002 : 0.001 + gauss(st) * 0.006;
  }
}

function bucket(r, vol) {
  const z = r / vol;
  return z > 1 ? 2 : z > 0.25 ? 1 : z < -1 ? -2 : z < -0.25 ? -1 : 0;
}

export const isDefense = id => ['coveredcall','protput','liquidate'].includes(id);
function drawCards(st, n) {
  for (let i = 0; i < n; i++) {
    if (!st.draw.length) { st.draw = shuffle(st, st.discard); st.discard = []; }
    if (!st.draw.length) return;
    const card = st.draw.pop();
    st.hand.push(card);
    if (isDefense(card) && !st.today.defenseDraw) {
      st.today.defenseDraw = true;
      n++;
    }
  }
}

function startDay(st) {
  // 오늘의 뉴스
  let ev = null;
  if (isWitching(st)) ev = WITCHING;
  else if (rnd(st) < 0.6) {
    const pool = EVENTS.filter((e) => e.id !== st.event?.id);
    ev = pool[Math.floor(rnd(st) * pool.length)];
  }
  st.event = ev ? { id: ev.id, title: ev.title, hint: ev.hint } : null;
  const rank = DIFFICULTIES[st.difficulty]?.rank ?? 0;
  const vm = (ev?.vol ?? 1) * (rank>=2 ? 1.15 : 1);
  const mu = { ...(ev?.mu ?? {}) };
  for (const [k, v] of Object.entries(ev?.swing ?? {})) mu[k] = (mu[k] ?? 0) + (rnd(st) < 0.5 ? v : -v);

  // 어제 내가 민 만큼의 되돌림
  for (const [k, v] of Object.entries(st.revert ?? {})) { const key = k === INDEX ? 'all' : k; mu[key] = (mu[key] ?? 0) + v; }
  st.pressure = {};
  st.hits = {};
  st.streak = { stance: null, n: 0 };

  // 시장 자체의 오늘 등락을 미리 정한다. 신호는 여기서 나온다. 내 수급은 장 마감에 더해진다.
  const idx = assetOf(st, INDEX);
  const rm = clamp(idx.trend + (mu.all ?? 0) + gauss(st) * DEF[INDEX].vol * vm, -INDEX_LIMIT, INDEX_LIMIT);
  st.moves = { [INDEX]: rm };
  for (const a of st.assets) {
    if (a.id === INDEX) continue;
    const d = DEF[a.id];
    st.moves[a.id] = clamp(d.beta * rm + a.trend + (mu[a.id] ?? 0) + gauss(st) * d.vol * vm, -PRICE_LIMIT, PRICE_LIMIT);
  }
  const reliability = 0.68 - (rank>=1 ? .06 : 0) + (has(st, 'flow') ? 0.15 : 0);
  st.signals = {};
  for (const a of st.assets) {
    const truth = bucket(st.moves[a.id], DEF[a.id].vol);
    let v = truth;
    if (rnd(st) >= reliability) {
      const others = [-2, -1, 0, 1, 2].filter((x) => x !== truth);
      v = others[Math.floor(rnd(st) * others.length)];
    }
    st.signals[a.id] = { v, sure: false };
  }

  st.today = { infoUsed: false, bull: false, bear: false, hedged: false };
  const stanceCount = (s) => st.deck.filter((id) => CARDS[id].stance === s).length;
  st.energy = ENERGY + (has(st, 'scalper') ? 1 : 0) + (has(st, 'fear') && idx.lastR < -0.02 ? 1 : 0)
    + (has(st, 'purebull') && !stanceCount('bear') ? 1 : 0) + (has(st, 'purebear') && !stanceCount('bull') ? 1 : 0) + (has(st, 'earlybird') && st.day === 0 ? 2 : 0) + (st.nextEnergy ?? 0);
  if (has(st, 'salary') && st.day === 0) st.cash += 100000;
  st.nextEnergy = 0;
  if (rank>=3 && st.day===0) st.energy--;
  drawCards(st, HAND_SIZE - (rank>=4 && st.day===3 ? 1 : 0) + (has(st, 'monitors') ? 1 : 0) + (has(st, 'thin') && st.deck.length <= 12 ? 1 : 0) + (has(st, 'twoway') && stanceCount('bull') >= 4 && stanceCount('bear') >= 4 ? 1 : 0));
}

// ── 수급
const soften = (p) => Math.sign(p) * (Math.min(Math.abs(p), PUSH_CAP) + Math.max(0, Math.abs(p) - PUSH_CAP) * 0.5);
// 족보: 오늘 낸 수급 카드의 짜임새가 맞으면 수급이 커진다.
export function combos(st) {
  const p = st.pressure ?? {}, hits = st.hits ?? {}, k = has(st, 'combo') ? 2 : 1.5;
  const list = [], mult = {};
  const stocks = ASSETS.filter((a) => !a.index);
  for (const a of stocks) {
    if (Math.abs(hits[a.id] ?? 0) >= 3) {
      if (Math.abs(hits[a.id]) >= 5) {
        mult[a.id] = 2.5;
        list.push({id:'breakout',name:'수급 돌파',text:a.name+' ×2.5 · 5%p 초과분도 전부 반영'});
        continue;
      }
      mult[a.id] = k;
      list.push({ id: 'lead', name: hits[a.id] > 0 ? '주도주' : '투매', text: `${a.name} 수급 ×${k}` });
    }
  }
  const pi = p[INDEX] ?? 0;
  if (pi && stocks.some((a) => (p[a.id] ?? 0) * pi > 0)) { mult[INDEX] = k; list.push({ id: 'pair', name: '쌍끌이', text: `코스피 수급 ×${k}` }); }
  const ups = stocks.filter((a) => (p[a.id] ?? 0) >= 0.02), downs = stocks.filter((a) => (p[a.id] ?? 0) <= -0.02);
  if (ups.length && downs.length) {
    for (const a of [...ups, ...downs]) mult[a.id] = (mult[a.id] ?? 1) * 1.25;
    list.push({ id: 'ls', name: '롱숏', text: '올린 종목과 내린 종목 수급 ×1.25' });
  }
  return { list, mult };
}
const pushed = (st, id, mult) => {
  const raw = (st.pressure?.[id] ?? 0) * (mult[id] ?? 1);
  const impact = Math.abs(st.hits?.[id] ?? 0) >= 5 ? raw : soften(raw);
  return encounter(st).cards ? impact*.85 : impact;
};
// 오늘 이 자산에 실제로 더해질 내 수급 (지수를 민 몫과 족보 포함)
export function pressureEffect(st, id, cs = combos(st)) {
  const pi = pushed(st, INDEX, cs.mult);
  return id === INDEX ? pi : DEF[id].beta * pi + pushed(st, id, cs.mult);
}
// 강화된 카드: 수급 카드는 효과 +50%, 나머지는 비용 -1 (0코스트는 카드 1장 추가)
export const isUp = (st, id) => !!st?.up?.[id];
export const cardCost = (st, id) => Math.max(0, CARDS[id].cost - (isUp(st, id) && CARDS[id].type !== 'flow' ? 1 : 0));
export const streakStep = (st) => (has(st, 'trend') ? 0.4 : STREAK_STEP);
// 옛 저장에 없는 칸을 채운다.
export function upgrade(st) {
  st.pressure ??= {}; st.revert ??= {}; st.streak ??= { stance: null, n: 0 }; st.hits ??= {}; st.up ??= {}; st.items ??= []; st.nextEnergy ??= 0; st.difficulty ??= 'normal';
  return st;
}

// ── 포지션
function addPos(st, p) {
  const pos = { id: st.nextId++, days: 0, lev: 1, dir: 1, ...p, cost: Math.round(p.cost), value: Math.round(p.value ?? p.cost) };
  st.positions.push(pos);
  st.stats.trades++;
  return pos;
}
function spend(st, frac) {
  const amt = Math.floor(st.cash * frac);
  if (amt < 10000) return 0;
  st.cash -= amt;
  return amt;
}
function buyStock(st, assetId, frac, extra = null) {
  const amt = spend(st, frac);
  if (!amt) return null;
  const entry = assetOf(st, assetId).price;
  if (!extra) {
    const same = st.positions.find((p) => p.kind === 'stock' && p.asset === assetId && !p.daytrade && !p.sangtta);
    if (same) { same.cost += amt; same.value += amt; st.stats.trades++; return same; }
  }
  return addPos(st, { kind: 'stock', asset: assetId, cost: amt, entry, ...(extra ?? {}) });
}
function closePos(st, pos, fee = 0) {
  let proceeds = Math.max(0, Math.round(pos.value * (1 - fee)));
  // P8.1: Early exit from a Covered Call refunds the unearned pro-rata premium
  if (pos.cap?.premium > 0 && pos.cap.daysLeft > 0 && pos.cap.days0 > 0) {
    const refund = Math.round(pos.cap.premium * (pos.cap.daysLeft / pos.cap.days0));
    proceeds = Math.max(0, proceeds - refund);
  }
  st.cash += proceeds;
  st.positions = st.positions.filter((p) => p !== pos);
  return proceeds;
}

export function sellPosition(st, posId) {
  if (st.phase !== 'play') return { ok: false, msg: '지금은 팔 수 없습니다.' };
  const pos = st.positions.find((p) => p.id === posId);
  if (!pos) return { ok: false, msg: '포지션이 없습니다.' };
  if (pos.kind === 'ipo') return { ok: false, msg: '청약금은 장 마감에 돌려받습니다.' };
  if (st.energy < 1) return { ok: false, msg: '주문권이 모자랍니다.' };
  st.energy -= 1;
  const got = closePos(st, pos, has(st, 'isa') ? 0 : SELL_FEE);
  return { ok: true, msg: `${posLabel(pos)} 매도 · ${won(got)}` };
}

// ── 카드
const isEquity = (p) => p.kind === 'stock' || p.kind === 'etf';
const POS_RULE = {
  avgdown: (p) => p.kind === 'stock' && !p.daytrade && p.value < p.cost,
  pyramid: (p) => p.kind === 'stock' && !p.daytrade && p.value > p.cost,
  takeprofit: (p) => p.kind !== 'ipo' && p.value > p.cost,
  cutloss: (p) => p.kind !== 'ipo' && p.value < p.cost,
  protput: (p) => isEquity(p),
  coveredcall: (p) => isEquity(p) && !p.cap,
  halfsell: (p) => p.kind !== 'ipo' && p.value >= 20000,
  rollover: (p) => p.kind === 'opt',
  shortadd: (p) => p.sub === 'short' && !p.daytrade && p.value > p.cost,
  stoploss: (p) => p.kind !== 'opt' && p.kind !== 'ipo' && !p.stop,
};

// 카드가 고를 수 있는 대상. { type: 'none' | 'asset' | 'pos', ids: [] }
export function validTargets(st, cardId) {
  const c = CARDS[cardId];
  if (c.target === 'stock') return { type: 'asset', ids: ASSETS.filter((a) => !a.index).map((a) => a.id) };
  if (c.target === 'asset') return { type: 'asset', ids: ASSETS.map((a) => a.id) };
  if (c.target === 'pos') return { type: 'pos', ids: st.positions.filter(POS_RULE[cardId]).map((p) => p.id) };
  return { type: 'none', ids: [] };
}

function buyOption(st, assetId, dir, frac) {
  const amt = spend(st, frac);
  if (!amt) return null;
  const left = optionDaysLeft(st);
  return addPos(st, {
    kind: 'opt', asset: assetId, dir, cost: amt, value: amt * 0.8, entry: assetOf(st, assetId).price,
    notional: Math.round(amt / optionRate(st, assetId)), left, days0: left,
  });
}

export function playCard(st, handIndex, target = null) {
  if (st.phase !== 'play') return { ok: false, msg: '지금은 카드를 낼 수 없습니다.' };
  const id = st.hand[handIndex];
  const c = CARDS[id];
  if (!c) return { ok: false, msg: '카드가 없습니다.' };
  const cost = cardCost(st, id), up = isUp(st, id);
  if (st.energy < cost) return { ok: false, msg: '주문권이 모자랍니다.' };
  const t = validTargets(st, id);
  if (t.type !== 'none' && !t.ids.includes(target)) {
    return { ok: false, msg: t.ids.length ? '대상을 고르세요.' : '쓸 수 있는 포지션이 없습니다.' };
  }
  const pos = t.type === 'pos' ? st.positions.find((p) => p.id === target) : null;
  const noCash = { ok: false, msg: '현금이 모자랍니다.' };
  let msg = c.name, draw = 0, extraStreak = 0;
  const stance = c.stance ?? null;
  const streakN = !stance || id === 'swap' ? st.streak.n : st.streak.stance === stance ? st.streak.n + 1 : 1;
  const initial = totalAssets(st);
  const costs = new Map(st.positions.map(p=>[p.id,p.cost]));
  const priorPressure = {...st.pressure};
  const push = (asset, pp, hit = true) => {
    const held = new Set(st.positions.filter((p) => p.kind !== 'ipo').map((p) => p.asset));
    const bonus = (has(st, stance === 'bull' ? 'bullhorn' : 'bearclaw') ? 0.003 : 0) + (has(st, 'thick') && st.deck.length >= 20 ? 0.005 : 0) + (has(st, 'onewell') && held.size === 1 && held.has(asset) ? 0.005 : 0);
    const sign = stance === 'bear' ? -1 : 1;
    const v = (pp + bonus) * (up ? 1.5 : 1) * (asset === INDEX && has(st, 'whale') ? 2 : 1) * (1 + streakStep(st) * (streakN - 1)) * sign;
    st.pressure[asset] = (st.pressure[asset] ?? 0) + v;
    if (hit) st.hits[asset] = (st.hits[asset] ?? 0) + sign;
    return v;
  };
  const stocks = ASSETS.filter((a) => !a.index).map((a) => a.id);

  switch (id) {
    case 'bullpush': case 'bearpush': msg = `${DEF[target].name} ${pct(push(target, 0.02))}p`; break;
    case 'bullherd': case 'bearherd': msg = `${DEF[target].name} ${pct(push(target, 0.04))}p`; break;
    case 'theme': case 'rumor': msg = `${DEF[target].name} ${pct(push(target, 0.01))}p`; draw = 1; break;
    case 'bullindex': case 'bearindex': msg = `코스피 ${pct(push(INDEX, 0.006, false))}p`; break;
    case 'bullarmy': case 'beararmy': msg = `${DEF[target].name} ${pct(push(target, 0.004 * st.deck.filter((d) => CARDS[d].stance === stance).length))}p`; break;
    case 'bulllock': case 'bearlock': msg = `${DEF[target].name} ${pct(push(target, streakN >= 3 ? 0.04 : 0.01))}p`; break;
    case 'bullrun': case 'bearpanic': for (const a of stocks) push(a, 0.015, false); push(INDEX, 0.006, false); break;
    case 'flip': {
      if (!st.pressure[target]) return { ok: false, msg: '이 종목에는 오늘 쌓인 수급이 없습니다.' };
      st.pressure[target] = -st.pressure[target] * (up ? 1.5 : 1);
      if (st.hits[target]) st.hits[target] = -st.hits[target];
      msg = `${DEF[target].name} 수급 반전`; break;
    }
    case 'chase': case 'dump': {
      if (((st.pressure[target] ?? 0) > 0) !== (id === 'chase') || !st.pressure[target]) return { ok: false, msg: id === 'chase' ? '오늘 내 수급으로 오르는 종목에만 씁니다.' : '오늘 내 수급으로 내리는 종목에만 씁니다.' };
      msg = `${DEF[target].name} ${pct(push(target, 0.01))}p`; break;
    }
    case 'buyback': case 'shortreport': {
      const mine = id === 'buyback'
        ? st.positions.filter((p) => p.kind === 'stock' || (p.kind === 'fut' && p.sub === 'margin'))
        : st.positions.filter((p) => p.sub === 'short' || (p.kind === 'opt' && p.dir < 0));
      const ids = [...new Set(mine.map((p) => p.asset))];
      if (!ids.length) return { ok: false, msg: '해당하는 포지션이 없습니다.' };
      for (const a of ids) a === INDEX ? push(a, 0.004, false) : push(a, 0.01);
      msg = `${c.name} · ${ids.length}종목`; break;
    }
    case 'swap': {
      if (!st.streak.n) return { ok: false, msg: '쌓인 기세가 없습니다.' };
      st.streak.stance = st.streak.stance === 'bull' ? 'bear' : 'bull';
      draw = up ? 2 : 1;
      msg = `기세가 ${st.streak.stance === 'bull' ? '황소' : '곰'}로 넘어갔습니다`; break;
    }
    case 'hype': if (!st.streak.n) return { ok: false, msg: '쌓인 기세가 없습니다.' }; st.streak.n += 2; msg = `기세 ${st.streak.n}`; break;
    case 'dip': {
      if (assetOf(st, target).lastR >= 0 && assetOf(st, target).hist.length > 1) return { ok: false, msg: '어제 내린 종목만 살 수 있습니다.' };
      if (!buyStock(st, target, 0.3)) return noCash;
      extraStreak = 1; break;
    }
    case 'halfsell': {
      let half = Math.round(pos.value / 2);
      // Covered call split-sell: deduct exact pro-rata unearned premium share from proceeds
      if (pos.cap?.premium > 0 && pos.cap.daysLeft > 0 && pos.cap.days0 > 0) {
        const premShare = pos.cap.premium / 2;
        const refund = (premShare * pos.cap.daysLeft) / pos.cap.days0;
        half = Math.max(0, half - Math.round(refund));
        pos.cap.premium = Math.max(0, pos.cap.premium - premShare);
      }
      st.cash += half;
      pos.value -= Math.round(pos.value / 2);
      pos.cost = Math.round(pos.cost / 2);
      if (pos.origCost) pos.origCost = Math.round(pos.origCost / 2);
      if (pos.notional) pos.notional = Math.round(pos.notional / 2);
      msg = `분할 매도 · ${won(half)}`; draw = 1; break;
    }
    case 'rollover': {
      const fee = Math.round(pos.cost * 0.3);
      if (st.cash < fee) return noCash;
      st.cash -= fee; pos.left += 5; pos.days0 += 5;
      msg = `롤오버 · 만기 D-${pos.left}`; break;
    }
    case 'review': {
      const pool = st.discard.map((d, i) => [d, i]).filter(([d]) => CARDS[d].type === 'flow');
      if (!pool.length) return { ok: false, msg: '버린 더미에 수급 카드가 없습니다.' };
      const [got, at] = pool[Math.floor(rnd(st) * pool.length)];
      st.discard.splice(at, 1); st.hand.push(got);
      msg = `복기 · ${CARDS[got].name}`; break;
    }
    case 'reserve': st.nextEnergy = (st.nextEnergy ?? 0) + 2; msg = '내일 주문권 +2'; break;
    case 'split': if (!buyStock(st, target, 0.2)) return noCash; break;
    case 'conviction': if (!buyStock(st, target, 0.4)) return noCash; break;
    case 'allin': if (!buyStock(st, target, 1)) return noCash; break;
    case 'avgdown': if (!buyStock(st, pos.asset, 0.3)) return noCash; draw = 1; break;
    case 'pyramid': {
      const p = buyStock(st, pos.asset, 0.3);
      if (!p) return noCash;
      p.gainMult = Math.max(p.gainMult ?? 1, 1.5);
      break;
    }
    case 'takeprofit': {
      const gain = pos.value - pos.cost;
      const got = closePos(st, pos) + (has(st, 'isa') ? Math.round(gain * 0.05) : 0);
      if (has(st, 'isa')) st.cash += Math.round(gain * 0.05);
      msg = `익절 · ${won(got)}`; draw = 1; break;
    }
    case 'cutloss': msg = `손절 · ${won(closePos(st, pos))}`; st.energy += 1; break;
    case 'liquidate': {
      const list = st.positions.filter((p) => p.kind !== 'ipo');
      if (!list.length) return { ok: false, msg: '청산할 포지션이 없습니다.' };
      let sum = 0;
      for (const p of list) sum += closePos(st, p);
      msg = `전량 청산 · ${won(sum)}`; draw = 2; break;
    }
    case 'daytrade': if (!buyStock(st, target, 0.5, { daytrade: true })) return noCash; draw = 1; break;
    case 'follow': {
      const best = ASSETS.filter((a) => !a.index).map((a) => a.id)
        .sort((a, b) => st.signals[b].v - st.signals[a].v || (st.signals[b].sure - st.signals[a].sure))[0];
      if (!buyStock(st, best, 0.3)) return noCash;
      msg = `수급 추종 · ${DEF[best].name}`; break;
    }
    case 'contrarian': {
      const worst = st.assets.filter((a) => a.id !== INDEX).sort((a, b) => a.lastR - b.lastR)[0].id;
      if (!buyStock(st, worst, 0.3, { gainMult: 2 })) return noCash;
      msg = `역발상 · ${DEF[worst].name}`; break;
    }
    case 'sangtta': if (!buyStock(st, target, 0.3, { sangtta: true })) return noCash; break;

    case 'etf': case 'divetf': case 'ccetf': {
      const sub = { etf: 'idx', divetf: 'div', ccetf: 'cc' }[id];
      const amt = spend(st, 0.25);
      if (!amt) return noCash;
      const same = st.positions.find((p) => p.kind === 'etf' && p.sub === sub && !p.cap);
      if (same) { same.cost += amt; same.value += amt; st.stats.trades++; }
      else addPos(st, { kind: 'etf', sub, asset: INDEX, cost: amt, entry: assetOf(st, INDEX).price });
      break;
    }
    case 'lev': case 'inverse': case 'inv2': {
      const amt = spend(st, 0.25);
      if (!amt) return noCash;
      addPos(st, { kind: 'lev', asset: INDEX, cost: amt, entry: assetOf(st, INDEX).price, dir: id === 'lev' ? 1 : -1, lev: id === 'inverse' ? 1 : 2 });
      break;
    }
    case 'futlong': case 'futshort': {
      const amt = spend(st, 0.15);
      if (!amt) return noCash;
      const vip = has(st, 'marginvip');
      addPos(st, { kind: 'fut', sub: 'future', asset: INDEX, cost: amt, entry: assetOf(st, INDEX).price, dir: id === 'futlong' ? 1 : -1, lev: vip ? 7 : 6, cut: vip ? 0.1 : 0.2 });
      break;
    }
    case 'margin': {
      const amt = spend(st, 0.3);
      if (!amt) return noCash;
      addPos(st, { kind: 'fut', sub: 'margin', asset: target, cost: amt, entry: assetOf(st, target).price, dir: 1, lev: 2, cut: 0.2 });
      break;
    }
    case 'deadcat': case 'shortday': case 'bearraid': {
      const a = assetOf(st, target);
      if (id === 'deadcat' && a.lastR <= 0 && a.hist.length > 1) return { ok: false, msg: '어제 오른 종목만 공매도할 수 있습니다.' };
      const amt = spend(st, id === 'shortday' ? 0.5 : id === 'bearraid' ? 0.2 : 0.3);
      if (!amt) return noCash;
      addPos(st, { kind: 'lev', sub: 'short', asset: target, cost: amt, entry: a.price, dir: -1, lev: 1.2, ...(id === 'shortday' ? { daytrade: true } : {}) });
      if (id === 'deadcat') extraStreak = 1;
      if (id === 'shortday') draw = 1;
      if (id === 'bearraid') msg = `${DEF[target].name} 공매도 · ${pct(push(target, 0.015))}p`;
      break;
    }
    case 'shortadd': {
      const amt = spend(st, 0.3);
      if (!amt) return noCash;
      pos.cost += amt; pos.value += amt; st.stats.trades++; draw = 1; break;
    }
    case 'downgrade': {
      const v = push(target, 0.01);
      st.signals[target] = { v: bucket(st.moves[target], DEF[target].vol), sure: true };
      msg = `${DEF[target].name} ${pct(v)}p · 신호 확정`; break;
    }
    case 'bigbuy': if (!buyStock(st, target, 0.4)) return noCash; msg = `${DEF[target].name} 매집 · ${pct(push(target, 0.02))}p`; break;
    case 'bigshort': {
      const amt = spend(st, 0.4);
      if (!amt) return noCash;
      addPos(st, { kind: 'lev', sub: 'short', asset: target, cost: amt, entry: assetOf(st, target).price, dir: -1, lev: 1.2 });
      msg = `${DEF[target].name} 빅 쇼트 · ${pct(push(target, 0.02))}p`; break;
    }
    case 'rally': extraStreak = 1; draw = 2; msg = '랠리 선언'; break;
    case 'frenzy': msg = `${DEF[target].name} ${pct(push(target, 0.005 * Math.min(streakN, 6)))}p`; break;
    case 'collapse': { const a = assetOf(st, target); msg = `${DEF[target].name} ${pct(push(target, a.lastR < 0 && a.hist.length > 1 ? 0.025 : 0.01))}p`; break; }
    case 'defense': msg = `코스피 ${pct(push(INDEX, st.signals[INDEX].v < 0 ? 0.006 : 0.002, false))}p`; break;
    case 'bubble': msg = `코스피 ${pct(push(INDEX, st.signals[INDEX].v > 0 ? 0.009 : 0.003, false))}p`; break;
    case 'invfund': {
      const amt = spend(st, 0.25);
      if (!amt) return noCash;
      addPos(st, { kind: 'lev', asset: INDEX, cost: amt, entry: assetOf(st, INDEX).price, dir: -1, lev: 1 });
      msg = `인버스 ETF · ${pct(push(INDEX, 0.006, false))}p`; break;
    }
    case 'basis': {
      const dirs = new Set(st.positions.filter((p) => p.kind !== 'ipo').map((p) => Math.sign(p.dir ?? 1)));
      if (dirs.size < 2) return { ok: false, msg: '오르는 쪽과 내리는 쪽 포지션을 함께 들고 있어야 합니다.' };
      const g = Math.round(st.cash * 0.02); st.cash += g; draw = 1; msg = `차익 거래 ${won(g)}`; break;
    }
    case 'fearspread': {
      const n = ASSETS.filter((a) => !a.index && (st.pressure[a.id] ?? 0) < 0).length;
      if (!n) return { ok: false, msg: '오늘 내 수급으로 내리는 종목이 없습니다.' };
      msg = `코스피 ${pct(push(INDEX, 0.005 * n, false))}p`; break;
    }
    case 'indexfund': {
      const amt = spend(st, 0.25);
      if (!amt) return noCash;
      addPos(st, { kind: 'etf', sub: 'idx', asset: INDEX, cost: amt, entry: assetOf(st, INDEX).price });
      msg = `코스피 ETF · ${pct(push(INDEX, 0.006, false))}p`; break;
    }
    case 'specialdiv': {
      const d = Math.round(st.positions.filter((p) => isEquity(p) || (p.kind === 'lev' && !p.sub && p.dir < 0)).reduce((a, p) => a + p.value, 0) * 0.02);
      if (!d) return { ok: false, msg: '보유한 주식·ETF가 없습니다.' };
      st.cash += d; msg = `특별 배당 ${won(d)}`; break;
    }
    case 'gamma': msg = `${DEF[target].name} ${pct(push(target, st.positions.some((p) => p.kind === 'opt' && p.dir > 0 && p.asset === target) ? 0.03 : 0.01))}p`; break;
    case 'scalp': {
      const amt = spend(st, 0.1);
      if (!amt) return noCash;
      addPos(st, { kind: 'fut', sub: 'future', asset: INDEX, cost: amt, entry: assetOf(st, INDEX).price, dir: st.signals[INDEX].v < 0 ? -1 : 1, lev: 10, cut: 0.2, daytrade: true });
      break;
    }
    case 'short': {
      const amt = spend(st, 0.3);
      if (!amt) return noCash;
      addPos(st, { kind: 'lev', sub: 'short', asset: target, cost: amt, entry: assetOf(st, target).price, dir: -1, lev: 1.2 });
      break;
    }
    case 'call': if (!buyOption(st, target, 1, 0.08)) return noCash; break;
    case 'put': if (!buyOption(st, target, -1, 0.08)) return noCash; break;
    case 'straddle': {
      if (st.cash * 0.05 < 10000) return noCash;
      buyOption(st, INDEX, 1, 0.05); buyOption(st, INDEX, -1, 0.05); break;
    }
    case 'protput': {
      draw = 1;
      const left = optionDaysLeft(st);
      const premium = Math.round(pos.value * optionRate(st, pos.asset));
      if (premium < 1000 || st.cash < premium) return noCash;
      st.cash -= premium;
      const scale = pos.kind === 'etf' && pos.sub === 'div' ? 0.5 : 1;
      addPos(st, { kind: 'opt', asset: pos.asset, dir: -1, cost: premium, value: premium * 0.8, entry: assetOf(st, pos.asset).price, notional: Math.round(pos.value * scale), left, days0: left });
      break;
    }
    case 'coveredcall': {
      draw = 1;
      const premium = Math.round(pos.value * optionRate(st, pos.asset) * 0.8);
      const totalDays = st.day <= 3 ? Math.max(1, 4 - st.day) : 5;
      st.cash += premium;
      pos.cap = { week: st.day <= 3 ? st.week : st.week + 1, premium, daysLeft: totalDays, days0: totalDays };
      msg = `커버드콜 · 프리미엄 ${won(premium)} (만기 전 매도 시 잔여 반환)`; break;
    }
    case 'report': st.signals[target] = { v: bucket(st.moves[target], DEF[target].vol), sure: true }; msg = `${DEF[target].name} 신호 확정`; break;
    case 'news': draw = 2; break;
    case 'overtime': st.energy += 2; break;
    case 'stoploss': pos.stop = true; break;
    case 'cma': { if (st.today.cma) return { ok: false, msg: 'CMA 이자는 하루 한 번만 받습니다.' }; st.today.cma = true; const i = Math.round(st.cash * 0.015); st.cash += i; msg = `CMA 이자 ${won(i)}`; break; }
    case 'payday': st.cash += 200000; msg = '월급 +20만원'; break;
    case 'ipo': { const amt = spend(st, 0.2); if (!amt) return noCash; addPos(st, { kind: 'ipo', asset: INDEX, cost: amt, entry: 0 }); break; }
    default: return { ok: false, msg: '알 수 없는 카드입니다.' };
  }

  credit(st.today.direct??={},id,totalAssets(st)-initial);
  for(const p of st.positions) {
    const prior=costs.get(p.id)??0;
    if(p.cost>prior) credit(p.lots??=prior?{legacy:prior}:{},id,p.cost-prior);
  }
  if (JSON.stringify(priorPressure) !== JSON.stringify(st.pressure)) {
    (st.today.flows ??= []).push({ id, pressure: {...st.pressure}, hits: {...st.hits} });
  }
  st.energy -= cost;
  if (up && c.cost === 0 && c.type !== 'flow') draw += 1;
  st.hand.splice(handIndex, 1);
  if (stance && id !== 'swap') {
    st.streak = { stance, n: streakN + extraStreak };
    st.today[stance] = true;
    if (st.today.bull && st.today.bear && !st.today.hedged && has(st, 'longshort')) { st.today.hedged = true; st.energy += 1; }
  }
  // Keep defensive draws from immediately redrawing their own zero-cost card.
  const deferDiscard = isDefense(id);
  if (!c.exhaust && !deferDiscard) st.discard.push(id);
  if (c.type === 'info' && !st.today.infoUsed) { st.today.infoUsed = true; if (has(st, 'research')) draw += 1; }
  if (draw) drawCards(st, draw);
  if (!c.exhaust && deferDiscard) st.discard.push(id);
  return { ok: true, msg };
}

// ── 찬스
export function useItem(st, index) {
  if (st.phase !== 'play') return { ok: false, msg: '지금은 쓸 수 없습니다.' };
  const id = st.items[index];
  if (!ITEMS[id]) return { ok: false, msg: '찬스가 없습니다.' };
  switch (id) {
    case 'cashcall': st.energy += 2; break;
    case 'wire': for (const a of ASSETS) st.signals[a.id] = { v: bucket(st.moves[a.id], DEF[a.id].vol), sure: true }; break;
    case 'lock': st.today.noRevert = true; break;
    case 'reroll': { const n = st.hand.length; if (!n) return { ok: false, msg: '손패가 없습니다.' }; st.discard.push(...st.hand); st.hand = []; drawCards(st, n); break; }
    case 'insure': st.today.insure = true; break;
    case 'shield': st.today.shield = true; break;
  }
  st.items.splice(index, 1);
  return { ok: true, msg: `${ITEMS[id].name} 사용` };
}
function gainItem(st, id) { if (st.items.length >= ITEM_LIMIT) return false; st.items.push(id); return true; }
export function buyItem(st, id) {
  if (st.phase !== 'shop' || !st.shop.items?.includes(id)) return { ok: false, msg: '살 수 없습니다.' };
  if (st.items.length >= ITEM_LIMIT) return { ok: false, msg: `찬스는 ${ITEM_LIMIT}개까지만 들 수 있습니다.` };
  if (st.cash < ITEMS[id].price) return { ok: false, msg: '현금이 모자랍니다.' };
  st.cash -= ITEMS[id].price;
  st.items.push(id);
  st.shop.items.splice(st.shop.items.indexOf(id), 1);
  return { ok: true, msg: `${ITEMS[id].name} 획득` };
}

// ── 장 마감
export const RARE_RATES = [10, 25, 75];
export function rareCandidates(st, cs = combos(st)) {
  const flows = (st.today?.flows ?? []).map(f=>f.id);
  const hedge = st.positions.some(p=>p.kind==='opt') && st.positions.some(p=>p.sub==='future');
  const chain = new Set(flows).size>=3 && flows.some(id=>isUp(st,id));
  return [
    (chain || cs.list.length>=2 || cs.list.some(c=>c.id==='breakout')) && 'storm',
    (hedge || cs.list.some(c=>c.id==='ls') || (st.today?.defenseDraw && st.streak.n>=3)) && 'switchback',
    st.streak.n>=4 && st.deck.filter(id=>CARDS[id].stance===st.streak.stance).length>=5 && 'wave'
  ];
}

export const RARE_PLAYS = {
  "storm": [
    "한계 돌파",
    "수급 돌파, 족보 2개 또는 강화 포함 수급 3종 사용"
  ],
  "switchback": [
    "양방향 엔진",
    "롱숏 족보, 방어 카드 드로우 + 기세 3 또는 선물·옵션 동시 보유"
  ],
  "wave": [
    "대세 전환",
    "덱에 같은 성향 5장 이상 + 그 성향 기세 4 이상"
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
  const basis = rareBasis(gain, run.startCash*.20);
  const bonus = Math.round(basis * rate / 100);
  if (!bonus) return null;
  book[id] = run.week;
  return { id, rate, bonus, reduced:basis<gain };
}

function credit(cards,id,n) {
  cards[id]=(cards[id]??0)+n;
}

function settlePositions(st,moves,note,thursday,witching) {
  const sources={}, start=totalAssets(st);
  function split(p,n) {
    const lots=Object.entries(p.lots||{});
    const sum=lots.reduce((s,[,cost])=>s+cost,0);
    if (!sum) return;
    let cost=0, used=0;
    for(const [id,v] of lots){
      cost+=v;
      const part=Math.round(n*cost/sum);
      if(id!=='legacy') credit(sources,id,part-used);
      used=part;
    }
  }
  for (const a of st.assets) {
    a.lastR = moves[a.id];
    a.price = Math.max(1, Math.round(a.price * (1 + moves[a.id])));
    a.hist.push(a.price);
    if (a.hist.length > 60) a.hist.shift();
  }
  if (moves[INDEX] <= -INDEX_LIMIT + 1e-9) note('서킷브레이커 발동 · 지수 -8%', 0, 'down');

  let dayPnl = 0;
  let jackpot = false;
  const byPos = [];
  const gain = (p, x) => { split(p,x); dayPnl += x; if (Math.round(x)) byPos.push({ label: posLabel(p), pnl: Math.round(x) }); };
  const kinds = new Set(st.positions.map((p) => p.kind + ':' + (p.sub ?? '') + ':' + p.asset + ':' + p.dir));
  for (const p of [...st.positions]) {
    const r = moves[p.asset], price = assetOf(st, p.asset).price, old = p.value;
    let gone = false;
    if (p.kind === 'stock' || p.kind === 'etf') {
      let rr = r;
      if (p.sub === 'div') rr = r * 0.5;
      if (p.sub === 'cc' || (p.cap && r > 0.01)) rr = Math.min(rr, 0.01);
      let delta = p.value * rr;
      if (delta > 0 && p.gainMult) delta *= p.gainMult;
      if (p.sangtta) delta = r >= 0.08 ? delta * 3 : delta - p.value * 0.03;
      if (delta > 0 && p.days >= 3 && has(st, 'longterm')) delta += p.value * 0.004;
      if (p.stop) delta = Math.max(delta, -p.value * 0.02);
      p.value = Math.max(0, Math.round(p.value + delta));
      if (p.sub === 'cc') { const d = Math.round(p.value * 0.005); st.cash += d; split(p,d); note('커버드콜 ETF 분배금', d); }
    } else if (p.kind === 'lev') {
      let delta = p.value * p.lev * p.dir * r;
      if (delta>0 && p.dir<0 && !p.sub && st.today.bear) {
        if (st.character==='value') delta *= 1.08;
        if (st.character==='income' && st.deck.filter(id=>CARDS[id].stance==='bear').length>=3) delta *= 1.10;
      }
      if (delta > 0 && !p.sub && has(st, 'beast')) delta *= 1.25;
      if (p.stop) delta = Math.max(delta, -p.value * 0.02);
      p.value = Math.max(0, Math.round(p.value + delta));
    } else if (p.kind === 'fut') {
      const rawV = p.cost * (1 + p.lev * p.dir * (price / p.entry - 1));
      const floorV = p.value * 0.98;
      if (p.stop && rawV < floorV) {
        if (p.origCost == null) p.origCost = p.cost;
        p.value = Math.round(floorV);
        p.cost = p.value;
        p.entry = price;
      } else {
        p.value = Math.round(rawV);
      }
      if (p.value <= p.cost * p.cut && !st.today.shield && !p.stop) {
        const back = closePos(st, p);
        st.stats.liquidations++;
        note(`${posLabel(p)} ${p.sub === 'future' ? '강제 청산' : '반대매매'}`, back - old, 'down');
        gain(p, back - old); gone = true;
      } else if (witching && p.sub === 'future') {
        gain(p, p.value - old);
        note(`${posLabel(p)} 만기 정산`, p.value - p.cost);
        closePos(st, p); gone = true;
        continue;
      }
    } else if (p.kind === 'opt') {
      p.left -= 1;
      if (p.left <= 0) {
        const pay = Math.round(p.notional * Math.max(0, p.dir * (price / p.entry - 1)));
        if (pay >= 3 * p.cost && pay > 0) jackpot = true;
        p.value = pay;
        closePos(st, p);
        note(`${posLabel(p)} 만기 ${pay > 0 ? '행사' : '소멸'}`, pay - p.cost);
        gain(p, pay - old); gone = true;
      } else p.value = Math.round(optionValue(p, price));
    } else if (p.kind === 'ipo') {
      const x = rnd(st);
      const ret = x < 0.3 ? -0.25 : x < 0.7 ? 0.1 : x < 0.9 ? 0.5 : x < 0.98 ? 1.5 : 3;
      p.value = Math.round(p.cost * (1 + ret));
      closePos(st, p);
      note(ret >= 3 ? '공모주 따따블!' : ret >= 1 ? '공모주 따상!' : ret < 0 ? '공모주 공모가 하회' : '공모주 상장', p.value - p.cost);
      gain(p, p.value - old); gone = true;
    }
    if (gone) continue;
    gain(p, p.value - old);
    if (p.daytrade) { closePos(st, p); note(`${posLabel(p)} 자동 매도`, p.value - p.cost); continue; }
    p.days += 1;
    delete p.gainMult; delete p.sangtta; delete p.stop;
    if (p.cap) {
      if (typeof p.cap.daysLeft === 'number') p.cap.daysLeft = Math.max(0, p.cap.daysLeft - 1);
      if (thursday && p.cap.week === st.week) delete p.cap;
    }
  }

  return {dayPnl,jackpot,byPos,kinds,sources,mark:totalAssets(st)-start};
}

export function patientShield(st){
  return st.character==='value' && st.day===4 && st.positions.some(p=>p.days>=3 && isEquity(p));
}
export function endDay(st) {
  if (st.phase !== 'play') return null;
  const items = [];
  const note = (text, amount = 0, tone = amount >= 0 ? 'up' : 'down') => items.push({ text, amount: Math.round(amount), tone });
  const before = totalAssets(st);
  const thursday = st.day === 3, friday = st.day === 4, witching = isWitching(st);
  // 시장 자체 등락에 내 수급을 더한다.
  const moves = {}, pushedBy = {}, cs = combos(st);
  const candidates = rareCandidates(st, cs);
  const snapshot=st.positions.map(({kind,days,sub})=>({kind,days,sub}));
  const patient=patientShield(st);
  const special = st.positions.some(p=>p.kind==='ipo' || p.kind==='opt');
  for (const a of ASSETS) {
    const lim = a.index ? INDEX_LIMIT : PRICE_LIMIT;
    pushedBy[a.id] = pressureEffect(st, a.id, cs);
    moves[a.id] = clamp(st.moves[a.id] + pushedBy[a.id], -lim, lim);
  }
  st.revert = {};
  if (!st.today.noRevert) for (const [k, v] of Object.entries(st.pressure)) if (v) st.revert[k] = -REVERT * (DIFFICULTIES[st.difficulty]?.rank>=5 ? 1.5 : 1) * pushed(st, k, cs.mult) * (has(st, 'stamina') ? 0.5 : 1);

  // Reprice the same lots with cumulative pressure, keeping closing combos fixed.
  // Simulations use private RNG state, assets, positions and liquidation counts.
  const cards = {...st.today.direct};
  const direct = Object.values(cards).reduce((a,b)=>a+b,0);
  function preview(pressure, hits, includeStop=true, includeCap=true) {
    const copy = {...st, pressure, hits, stats:{...st.stats},
      positions:st.positions.map(p=>({...p, stop:includeStop && p.stop, cap:includeCap && p.cap && {...p.cap}})),
      assets:st.assets.map(a=>({...a,hist:[]}))};
    const trial = {};
    for(const a of ASSETS) {
      const lim=a.index?INDEX_LIMIT:PRICE_LIMIT;
      trial[a.id]=clamp(st.moves[a.id]+pressureEffect(copy,a.id,cs),-lim,lim);
    }
    return settlePositions(copy,trial,()=>{},thursday,witching);
  }
  const flows=st.today.flows || [];
  const protectedLot=st.positions.some(p=>p.stop);
  const capped=st.positions.some(p=>p.cap);
  const base=flows.length||protectedLot||capped ? preview({}, {}, false, false) : null;
  const covered=capped ? preview({}, {}, false) : base;
  if(capped) credit(cards,'coveredcall',covered.mark-base.mark);
  let last=protectedLot ? preview({}, {}) : covered;
  if(protectedLot) credit(cards,'stoploss',last.mark-covered.mark);
  for(const f of flows.slice(0,-1)) {
    const next=preview(f.pressure,f.hits||st.hits);
    credit(cards,f.id,next.mark-last.mark);
    last=next;
  }
  const actual=settlePositions(st,moves,note,thursday,witching);
  if(flows.length) credit(cards,flows.at(-1).id,actual.mark-last.mark);
  for(const [id,n] of Object.entries((base||actual).sources)) credit(cards,id,n);
  const {dayPnl,jackpot,byPos,kinds}=actual;

  if (dayPnl < 0 && kinds.size >= 3 && has(st, 'diversify')) {
    const back = Math.round(-dayPnl * 0.25);
    st.cash += back; note('분산 투자 · 손실 완충', back);
  }
  if (st.today.insure && dayPnl < 0) { const back = Math.round(-dayPnl * 0.5); st.cash += back; note('손실 보험', back); }
  if (friday) {
    for (const p of st.positions) {
      if (p.kind === 'etf' && p.sub === 'div') { const d = Math.round(p.value * 0.03); st.cash += d; if(p.lots?.divetf) credit(cards,'divetf',d); note('고배당 ETF 분배금', d); }
    }
    if (has(st, 'dividend')) {
      // 레버리지·인버스·곱버스도 ETF이므로 배당 대상이다.
      const d = Math.round(st.positions.filter((p) => isEquity(p) || (p.kind === 'lev' && !p.sub)).reduce((s, p) => s + p.value, 0) * 0.015);
      if (d > 0) { st.cash += d; note('배당 통장', d); }
    }
  }
  if (has(st, 'scalper')) { const f = Math.round(st.cash * 0.003); if (f > 0) { st.cash -= f; note('단타 수수료', -f); } }

  st.discard.push(...st.hand);
  st.hand = [];
  const terms=encounter(st);
  const baseFee=Math.round(Math.max(0,totalAssets(st)-before)*Math.max(0,terms.fee-12)/100);
  const fee = Math.min(Math.max(0,st.cash),Math.round(Math.max(0,totalAssets(st)-before)*terms.fee/100));
  if (fee) { st.cash-=fee; note('보스 수수료',-fee); }
  const rarePlay = settleCombo(st, candidates, totalAssets(st)-before);
  const campaign = resolveCampaign(st, [
    st.streak.n>=3, patient || !!st.today.defenseDraw || (st.streak.stance==='bear' && st.streak.n>=2),
    special || cs.list.length>0 || (st.today.flows?.length ?? 0)>=2
  ], totalAssets(st)-before, rarePlay);
  campaign.fee=fee;
  settlePact(st,campaign,Math.max(0,fee-baseFee));
  if(campaign.finisher===1) st.nextEnergy=(st.nextEnergy||0)+1;
  if(campaign.skill && campaign.route===1) st.nextEnergy=(st.nextEnergy||0)+1;
  if (campaign.kill) campaign.bonus += Math.round(st.startCash*.003);
  st.cash += campaign.bonus + (rarePlay?.bonus??0);
  st.stats.days++;
  const total = totalAssets(st);
  st.stats.best = Math.max(st.stats.best, total);
  const net=total-before+direct;
  const attribution={cards,direct,net,other:net-Object.values(cards).reduce((a,b)=>a+b,0)};
  const report = { attribution, campaign, rarePlay, jackpot, week: st.week, day: st.day, moves, pushed: pushedBy, combos: cs.list, items, byPos, pnl: total - before, total, event: st.event };
  chronicle(st,campaign,{positions:snapshot,streak:st.streak,pnl:report.pnl});
  st.log.push({ w: st.week, d: st.day, pnl: report.pnl, total });
  if (st.log.length > 60) st.log.shift();

  if (!friday) {
    const wednesday = st.day === 2;
    st.day += 1;
    startDay(st);
    if (wednesday) { st.phase = 'reward'; st.midweek = true; st.offer = rollOffer(st, 3); report.midweek = true; }
    return report;
  }

  // 금요일: 주간 목표
  const target = weekTarget(st);
  const blocked = campaign.required && campaign.hit<campaign.hp;
  const challenge=mandate(st);
  const failed=challenge && !challenge.done;
  if(failed)st.arc.failed=true;
  const missed=!st.endless && st.week===WEEKS && !!st.arc?.mode && !objective(st).done;
  if(missed)st.arc.missed=true;
  let ok = !blocked && !failed && !missed && total >= target;
  if (!blocked && !failed && !missed && !ok && has(st, 'safety') && !st.safetyUsed && total >= target * 0.97) { ok = true; st.safetyUsed = true; report.safety = true; }
  report.weekEnd = { ok, target, total, blocked, missed };
  if (!ok) { st.phase = 'over'; return report; }
  if (has(st, 'compound')) { const i = Math.round(st.cash * 0.02); st.cash += i; report.interest = i; }
  if (st.week >= WEEKS && !st.endless) { st.phase = 'won'; return report; }
  const ids = Object.keys(ITEMS), gift = ids[Math.floor(rnd(st) * ids.length)];
  if (gainItem(st, gift)) report.gift = gift;
  st.phase = 'reward';
  st.offer = rollOffer(st, 3);
  return report;
}

// ── 주말: 보상과 상점
function rollOffer(st, n) {
  const weights = [0, 60 - st.week * 3, 30 + st.week * 2, 8 + st.week * 2];
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity > 0 && (!CARDS[id].only || CARDS[id].only === st.character));
  // 덱이 한쪽 성향으로 기울면 그쪽 카드가 더 자주, 반대쪽은 덜 나온다. 전용 카드는 조금 더 자주.
  const cnt = (s) => st.deck.filter((d) => CARDS[d].stance === s).length, bull = cnt('bull'), bear = cnt('bear');
  // 최근 보상 두 번을 같은 성향으로 골랐다면 덱 비율보다 그 뜻을 따른다.
  const picks = st.picks ?? [], intent = picks.length >= 2 && picks[picks.length - 1] === picks[picks.length - 2] ? picks[picks.length - 1] : null;
  const lean = intent ?? (bull + bear >= 4 && Math.max(bull, bear) / (bull + bear) >= 0.6 ? (bull > bear ? 'bull' : 'bear') : null);
  const w = (id) => weights[CARDS[id].rarity] * (CARDS[id].only ? 1.5 : 1) * (!lean || !CARDS[id].stance ? 1 : CARDS[id].stance === lean ? 1.5 : 0.6);
  const out = [];
  while (out.length < n) {
    const total = pool.reduce((s, id) => s + (out.includes(id) ? 0 : w(id)), 0);
    let x = rnd(st) * total;
    for (const id of pool) {
      if (out.includes(id)) continue;
      x -= w(id);
      if (x <= 0) { out.push(id); break; }
    }
  }
  return out;
}

// asUpgrade: 이미 가진 카드라면 한 장 더 넣는 대신 그 카드를 강화한다.
export function pickReward(st, index, asUpgrade = false) {
  if (st.phase !== 'reward') return false;
  const id = index >= 0 ? st.offer?.[index] : null;
  if (id && CARDS[id].stance) st.picks = [...(st.picks ?? []), CARDS[id].stance].slice(-2);
  if (id && asUpgrade && st.deck.includes(id) && !isUp(st, id)) st.up[id] = true;
  else if (id) { st.deck.push(id); if (st.midweek) st.draw.splice(Math.floor(rnd(st) * (st.draw.length + 1)), 0, id); }
  st.offer = null;
  if (st.midweek) { st.midweek = false; st.phase = 'play'; return true; }
  const relics = shuffle(st, Object.keys(RELICS).filter((id) => !has(st, id))).slice(0, 2);
  st.shop = { items: shuffle(st, Object.keys(ITEMS)).slice(0, 2), relics, card: rollOffer(st, 1)[0], cardPrice: 250000, removePrice: 300000, removed: false, pivotPrice: 300000, pivoted: false, upgradePrice: 400000, upgraded: false };
  st.phase = 'shop';
  return true;
}

export function buyRelic(st, id) {
  if (st.phase !== 'shop' || !st.shop.relics.includes(id)) return { ok: false, msg: '살 수 없습니다.' };
  const price = RELICS[id].price;
  if (st.cash < price) return { ok: false, msg: '현금이 모자랍니다. 포지션은 현금이 아닙니다.' };
  st.cash -= price;
  st.relics.push(id);
  st.shop.relics = st.shop.relics.filter((r) => r !== id);
  return { ok: true, msg: `${RELICS[id].name} 획득` };
}

export function buyShopCard(st) {
  if (st.phase !== 'shop' || !st.shop.card) return { ok: false, msg: '살 수 없습니다.' };
  if (st.cash < st.shop.cardPrice) return { ok: false, msg: '현금이 모자랍니다.' };
  st.cash -= st.shop.cardPrice;
  st.deck.push(st.shop.card);
  const name = CARDS[st.shop.card].name;
  st.shop.card = null;
  return { ok: true, msg: `${name} 추가` };
}

export function removeCard(st, deckIndex) {
  if (st.phase !== 'shop' || st.shop.removed) return { ok: false, msg: '이번 주말에는 더 뺄 수 없습니다.' };
  if (st.deck.length <= 5) return { ok: false, msg: '덱은 5장 밑으로 줄일 수 없습니다.' };
  if (st.cash < st.shop.removePrice) return { ok: false, msg: '현금이 모자랍니다.' };
  if (!st.deck[deckIndex]) return { ok: false, msg: '카드가 없습니다.' };
  st.cash -= st.shop.removePrice;
  const [id] = st.deck.splice(deckIndex, 1);
  st.shop.removed = true;
  return { ok: true, msg: `${CARDS[id].name} 제거` };
}

// 노선 전환: to 성향의 반대쪽 카드 가운데 짝이 있는 것을 모두 바꾼다. 강화도 따라간다.
export function pivotCount(st, to) { return st.deck.filter((id) => MIRROR[to]?.[id]).length; }
export function pivotDeck(st, to) {
  if (st.phase !== 'shop' || st.shop.pivoted) return { ok: false, msg: '이번 주말에는 더 바꿀 수 없습니다.' };
  const n = pivotCount(st, to);
  if (!n) return { ok: false, msg: '바꿀 카드가 없습니다.' };
  const price = st.shop.pivotPrice ?? 300000; // 이전 버전에서 저장한 상점에는 값이 없다
  if (st.cash < price) return { ok: false, msg: '현금이 모자랍니다.' };
  st.cash -= price;
  const map = MIRROR[to];
  for (const id of new Set(st.deck)) if (map[id] && st.up[id]) { st.up[map[id]] = true; }
  st.deck = st.deck.map((id) => map[id] ?? id);
  st.picks = [to, to];
  st.shop.pivoted = true;
  // 새 노선과 어긋나는 포지션은 수수료 없이 정리한다.
  const want = to === 'bear' ? -1 : 1, old = st.positions.filter((p) => p.kind !== 'ipo' && (p.dir ?? 1) * want < 0);
  for (const p of old) closePos(st, p, 0);
  return { ok: true, msg: `${to === 'bear' ? '곰' : '황소'} 노선으로 카드 ${n}장을 바꿨습니다.${old.length ? ` 반대 방향 포지션 ${old.length}개를 정리했습니다.` : ''}` };
}

export function upgradeCard(st, id) {
  if (st.phase !== 'shop' || st.shop.upgraded) return { ok: false, msg: '이번 주말에는 더 강화할 수 없습니다.' };
  if (!st.deck.includes(id) || isUp(st, id)) return { ok: false, msg: '강화할 수 없는 카드입니다.' };
  if (st.cash < st.shop.upgradePrice) return { ok: false, msg: '현금이 모자랍니다.' };
  st.cash -= st.shop.upgradePrice;
  st.up[id] = true;
  st.shop.upgraded = true;
  return { ok: true, msg: `${CARDS[id].name} 강화` };
}

export function enterEndless(st) {
  if (st.phase!=='won' || st.endless) return false;
  st.endless=true;
  st.phase='reward';
  st.offer=rollOffer(st,3);
  return true;
}

export function nextWeek(st) {
  if (st.phase !== 'shop') return false;
  st.shop = null;
  st.week += 1;
  st.day = 0;
  st.phase = 'play';
  st.draw = shuffle(st, st.deck);
  st.discard = [];
  st.hand = [];
  rollWeek(st);
  startDay(st);
  return true;
}

// ── 표기
export function won(n) {
  const sign = n < 0 ? '-' : '';
  const v = Math.abs(Math.round(n));
  if (v >= 100000000) {
    const eok = Math.floor(v / 100000000), man = Math.round((v % 100000000) / 10000);
    return `${sign}${eok}억${man ? ' ' + man.toLocaleString('ko-KR') + '만' : ''}원`;
  }
  if (v >= 10000) return `${sign}${(Math.round(v / 1000) / 10).toLocaleString('ko-KR')}만원`;
  return `${sign}${v.toLocaleString('ko-KR')}원`;
}
export const pct = (r, digits = 2) => `${r > 0 ? '+' : ''}${(r * 100).toFixed(digits)}%`;
export const dayName = (st) => DAYS[st.day];
export const validRun = (st) => !!(st && st.v === 1 && typeof st.seed === 'string' && Array.isArray(st.deck) && Array.isArray(st.assets) && typeof st.cash === 'number');
