// 헤드리스 봇으로 난이도와 안정성을 본다: node qa/stock_deck_building-sim.mjs [판수]
import * as E from '../dist/stock_deck_building-engine.mjs';
import { CARDS, RELICS, ASSETS, CHARACTERS } from '../dist/stock_deck_building-data.mjs';

const stocks = ASSETS.filter((a) => !a.index).map((a) => a.id);
const BUY = new Set(['split', 'conviction', 'allin', 'daytrade', 'margin', 'sangtta', 'bigbuy', 'dip']);
const SHORT = new Set(['short', 'deadcat', 'shortday', 'bearraid', 'bigshort']);

const sigOf = (st, a) => st.signals[a].v + (st.signals[a].sure ? 0.5 : 0);
const BULLPOS = (p) => (p.kind === 'stock' || (p.kind === 'fut' && p.dir > 0 && p.sub !== 'future') || (p.kind === 'opt' && p.dir > 0)) && p.asset !== 'kospi';
const BEARPOS = (p) => ((p.dir < 0 && p.sub === 'short') || (p.kind === 'opt' && p.dir < 0)) && p.asset !== 'kospi';
const big = (st, f) => st.positions.filter(f).sort((a, b) => b.value - a.value)[0]?.asset ?? null;

// 신호 추종 봇: 그날 손패에 많은 성향으로 방향을 정하고, 포지션을 잡은 뒤 수급 카드로 민다.
function decide(st, id, mode) {
  const c = CARDS[id], t = E.validTargets(st, id), sig = (a) => sigOf(st, a), idx = sig('kospi');
  const best = [...stocks].sort((a, b) => sig(b) - sig(a))[0], worst = [...stocks].sort((a, b) => sig(a) - sig(b))[0];
  const bullAt = big(st, BULLPOS), bearAt = big(st, BEARPOS);
  const idxBull = st.positions.some((p) => p.asset === 'kospi' && (p.dir ?? 1) > 0 && p.kind !== 'ipo');
  const idxBear = st.positions.some((p) => p.asset === 'kospi' && p.dir < 0);
  if (c.type === 'flow') {
    const want = mode === 'bull' ? 1 : -1;
    if (id === 'flip') { const a = (mode === 'bull' ? bullAt : bearAt) ?? (mode === 'bull' ? idxBull : idxBear ? 'kospi' : null); return a && typeof a === 'string' && (st.pressure[a] ?? 0) * want < -0.005 ? { target: a } : null; }
    if (id === 'swap') return st.streak.n >= 2 && st.streak.stance !== mode && st.hand.some((h) => CARDS[h].type === 'flow' && CARDS[h].stance === mode) ? {} : null;
    if (c.stance !== mode) return null;
    if (c.target === 'stock') { const a = mode === 'bull' ? bullAt : bearAt; return a ? { target: a } : null; }
    return (mode === 'bull' ? idxBull || bullAt : idxBear || bearAt) ? {} : null;
  }
  if (c.stance && c.stance !== mode && !['takeprofit', 'cutloss'].includes(id)) return null;
  if (BUY.has(id)) { const a = bullAt && sig(bullAt) >= 0 ? bullAt : best; return sig(a) >= 0 ? { target: a } : null; }
  if (SHORT.has(id)) { const a = bearAt && sig(bearAt) <= 0 ? bearAt : worst; return sig(a) <= 0 ? { target: a } : null; }
  if (id === 'shortadd') { const p = st.positions.find((p) => t.ids.includes(p.id) && sig(p.asset) <= 0); return p ? { target: p.id } : null; }
  if (id === 'contrarian') return mode === 'bull' && idx >= 0 ? {} : null;
  if (id === 'call') return sig(bullAt ?? best) >= 1 ? { target: bullAt ?? best } : null;
  if (id === 'put') return sig(bearAt ?? worst) <= 0 ? { target: bearAt ?? worst } : null;
  if (id === 'report') { const u = t.ids.filter((a) => !st.signals[a].sure).sort((a, b) => Math.abs(sig(b)) - Math.abs(sig(a)))[0]; return u ? { target: u } : null; }
  // 손에 든 지수 수급 카드로 밀 수 있는 만큼은 신호가 약해도 지수 포지션을 잡는다.
  const idxPush = (card) => st.hand.filter((h) => h === card).length * (E.has(st, 'whale') ? 1.2 : 0.6);
  if (['etf', 'lev', 'futlong', 'divetf', 'ccetf'].includes(id)) return idx + idxPush('bullindex') >= 0 ? {} : null;
  if (['inverse', 'inv2', 'futshort'].includes(id)) return idx - idxPush('bearindex') <= 0 ? {} : null;
  if (id === 'invfund') return idx - idxPush('bearindex') - (E.has(st, 'whale') ? 1.2 : 0.6) <= 0 ? {} : null; // 스스로 지수를 누르는 만큼 더 과감히
  if (id === 'follow') return Math.max(...stocks.map(sig)) >= 1 ? {} : null;
  if (id === 'straddle') return st.event && /금통위|실적|마녀/.test(st.event.title) ? {} : null;
  if (id === 'takeprofit' || id === 'cutloss' || id === 'stoploss') {
    const p = st.positions.find((p) => t.ids.includes(p.id) && sig(p.asset) * (p.dir ?? 1) < 0 && (p.dir ?? 1) * (mode === 'bull' ? 1 : -1) < 0);
    return p ? { target: p.id } : null;
  }
  if (id === 'pyramid' || id === 'avgdown') { const p = st.positions.find((p) => t.ids.includes(p.id) && sig(p.asset) >= 0); return p ? { target: p.id } : null; }
  if (id==='liquidate') {
    const held=st.positions.filter(p=>p.kind!=='ipo');
    const risk = held.reduce((n,p)=>n+Math.sign(sig(p.asset)*(p.dir??1))*p.value,0);
    const exposed=held.reduce((n,p)=>n+p.value,0);
    const lock=st.day===4 && E.totalAssets(st)>=E.weekTarget(st) && E.totalAssets(st)<E.weekTarget(st)*1.03;
    return held.length>=2 && (lock || (risk < -0.85*exposed && held.some(p=>p.kind==='fut'))) ? {} : null;
  }
  if (id==='protput' || id==='coveredcall') {
    const p=st.positions.filter(p=>t.ids.includes(p.id) &&
      (id==='protput' ? sig(p.asset)<0 : sig(p.asset)<=0 && (mode==='bear'||st.day===3)) &&
      !(p.asset==='kospi' && idxPush('bullindex')>0) &&
      !st.positions.some(q=>q.asset===p.asset && q.kind==='opt' && q.dir<0))
      .sort((a,b)=>b.value-a.value)[0];
    return p ? {target:p.id} : null;
  }
  return t.type === 'none' ? {} : null;
}

function playDay(st, smart) {
  if (!smart) { // 무작정 봇: 낼 수 있으면 아무 대상에나 낸다
    for (let guard = 0; guard < 60; guard++) {
      let acted = false;
      for (let i = 0; i < st.hand.length && !acted; i++) {
        const t = E.validTargets(st, st.hand[i]);
        if (t.type !== 'none' && !t.ids.length) continue;
        acted = E.playCard(st, i, t.type === 'none' ? null : t.ids[(i + st.day) % t.ids.length]).ok;
      }
      if (!acted) break;
    }
    return;
  }
  const count = (s) => st.hand.filter((id) => CARDS[id].stance === s).length + st.positions.filter((p) => (p.dir ?? 1) * (s === 'bull' ? 1 : -1) > 0).length * 0.5;
  const mode = count('bear') > count('bull') ? 'bear' : 'bull';
  // 반대 방향 포지션은 먼저 정리한다
  for (const flowPass of [false, true]) {
    for (let guard = 0; guard < 40; guard++) {
      let acted = false;
      const reserve = flowPass ? 0 : Math.min(2, st.hand.filter((id) => CARDS[id].type === 'flow' && CARDS[id].stance === mode).length);
      for (let i = 0; i < st.hand.length && !acted; i++) {
        const id = st.hand[i], c = CARDS[id];
        if ((c.type === 'flow') !== flowPass || c.cost > st.energy) continue;
        if (!flowPass && c.cost > 0 && st.energy - c.cost < reserve && st.positions.length) continue;
        const d = decide(st, id, mode);
        if (d) { acted = E.playCard(st, i, d.target ?? null).ok; if (acted) PLAYED[id] = (PLAYED[id] ?? 0) + 1; }
      }
      if (!acted) break;
    }
  }
  for (const p of [...st.positions]) { // 남은 주문권으로 내 방향과 어긋난 포지션을 판다
    if (st.energy < 1) break;
    if (p.kind === 'ipo' || p.kind === 'opt') continue;
    const dir = (p.dir ?? 1), exp = st.signals[p.asset].v * 0.01 + E.pressureEffect(st, p.asset) + (st.revert[p.asset] ?? 0) * 0;
    if (p.cap || st.positions.some(q=>q.asset===p.asset && q.kind==='opt' && q.dir<0 && q.notional>=p.value*.8)) continue;
    if (dir * exp < -0.005) E.sellPosition(st, p.id);
  }
}

function pickBest(st, lean = null) {
  if (lean === 'deriv') { const k = st.offer.findIndex((id) => CARDS[id].type === 'deriv'); if (k >= 0) return k; }
  const mine = lean === 'bull' || lean === 'bear' ? lean : st.deck.filter((id) => CARDS[id].stance === 'bear').length > st.deck.filter((id) => CARDS[id].stance === 'bull').length ? 'bear' : 'bull';
  const score = (id) => (CARDS[id].stance === mine ? 2 : CARDS[id].stance ? -2 : 0) + (CARDS[id].type === 'flow' ? 2 : 0) + CARDS[id].rarity * 0.5;
  const i = st.offer.map((id, k) => [score(id), k]).sort((a, b) => b[0] - a[0])[0];
  return i[0] > 0 ? i[1] : -1;
}

const PLAYED = {}, HELD = {};
function run(seed, character, smart, difficulty = 'normal', lean = null, extra = null) {
  const st = E.createRun({ seed, character, difficulty });
  if (extra) { st.deck.push(extra); st.draw.push(extra); }
  let guard = 200;
  while (guard-- > 0) {
    if (st.phase === 'play') { for (const id of st.hand) HELD[id] = (HELD[id] ?? 0) + 1; playDay(st, smart); E.endDay(st); }
    else if (st.phase === 'reward') {
      const dup = smart ? st.offer.findIndex((id) => CARDS[id].type === 'flow' && st.deck.includes(id) && !E.isUp(st, id)) : -1;
      if (dup >= 0) E.pickReward(st, dup, true); else E.pickReward(st, smart ? pickBest(st, lean) : 0);
    }
    else if (st.phase === 'shop') {
      // 다음 주 목표까지 남는 여유(총자산 기준)의 절반 안에서만 쓴다. 현금이 많아 보여도 목표를 깎아 먹지 않게.
      const slack = () => Math.max(0, E.totalAssets(st) - st.startCash * 1.0) * 0.5;
      if (smart && (lean === 'bull' || lean === 'bear')) { // 고른 노선과 덱이 어긋나면 노선 전환을 산다
        const cnt = (x) => st.deck.filter((id) => CARDS[id].stance === x).length;
        if (cnt(lean) < cnt(lean === 'bull' ? 'bear' : 'bull') + 2 && E.pivotCount(st, lean) >= 3) E.pivotDeck(st, lean);
      }
      if (smart) for (const r of [...st.shop.relics]) if (st.cash > RELICS[r].price * 4 && RELICS[r].price < slack()) E.buyRelic(st, r);
      if (smart && st.cash > 1600000 && st.shop.upgradePrice < slack()) {
        const flows = st.deck.filter((id) => CARDS[id].type === 'flow' && !E.isUp(st, id));
        const top = [...new Set(flows)].sort((x, y) => flows.filter((f) => f === y).length - flows.filter((f) => f === x).length)[0];
        if (top) E.upgradeCard(st, top);
      }
      E.nextWeek(st);
    } else break;
    const t = E.totalAssets(st);
    if (!Number.isFinite(t) || t < 0 || !Number.isFinite(st.cash)) throw Error(`bad state seed=${seed} total=${t} cash=${st.cash}`);
  }
  const sc = (x) => st.deck.filter((id) => CARDS[id].stance === x).length;
  return { won: st.phase === 'won', week: st.week, total: E.totalAssets(st) / st.startCash, bull: sc('bull') / st.deck.length, bear: sc('bear') / st.deck.length };
}

const N = Number(process.argv[2] || 300);
const line = (label, rs) => {
  const wins = rs.filter((r) => r.won).length;
  const reach = Array.from({ length: 8 }, (_, w) => Math.round(100 * rs.filter((r) => r.week > w + 1 || r.won).length / N));
  console.log(`${label} 승률 ${(100 * wins / N).toFixed(1).padStart(5)}%  주차별 통과% ${reach.join(' ')}  평균 배수 ${(rs.reduce((s, r) => s + r.total, 0) / N).toFixed(2)}`);
};
// 같은 시드에서 보상 고르는 방향만 바꿔 본다: node qa/stock_deck_building-sim.mjs 100 compare
if (process.argv[3] === 'compare') {
  for (const character of Object.keys(CHARACTERS)) {
    for (const lean of ['bull', 'bear', 'deriv']) {
      const rs = Array.from({ length: N }, (_, i) => run('CMP' + i, character, true, 'normal', lean));
      const avg = (k) => Math.round(100 * rs.reduce((s, r) => s + r[k], 0) / N);
      console.log(`${character.padEnd(6)} 보상 ${lean.padEnd(5)} 승률 ${(100 * rs.filter((r) => r.won).length / N).toFixed(1).padStart(5)}%  평균 도달 ${(rs.reduce((s, r) => s + (r.won ? 9 : r.week), 0) / N).toFixed(2)}주  덱 황소 ${avg('bull')}% 곰 ${avg('bear')}%`);
    }
  }
  process.exit(0);
}
// 한 투자자의 한 노선만 주차별로 본다: node qa/stock_deck_building-sim.mjs 200 route value bear
if (process.argv[3] === 'route') {
  const [c, lean] = [process.argv[4], process.argv[5]];
  for (const d of ['easy', 'normal', 'hard']) line(`${c} ${lean} ${d.padEnd(6)}`, Array.from({ length: N }, (_, i) => run('CMP' + i, c, true, d, lean)));
  // 손에 들어온 횟수가 많은 카드와 그 사용률. 낮으면 그 노선에서 죽은 카드다.
  console.log(Object.entries(HELD).sort((x, y) => y[1] - x[1]).slice(0, 18).map(([id, h]) => `${CARDS[id].name} ${h}회 ${Math.round(100 * (PLAYED[id] ?? 0) / h)}%`).join(' · '));
  process.exit(0);
}
// 카드별 기여: 시작 덱에 그 카드 1장을 더 넣고 같은 시드의 승률·평균 도달 주차가 얼마나 달라지는지 본다.
// 사용률은 손에 들어온 날 가운데 봇이 실제로 낸 비율이다. 0에 가까우면 봇이 못 쓰는 카드라 기여 수치를 믿을 수 없다.
// node qa/stock_deck_building-sim.mjs 150 cards
if (process.argv[3] === 'cards') {
  const chars = Object.keys(CHARACTERS), reach = (rs) => rs.reduce((s, r) => s + (r.won ? 9 : r.week), 0) / rs.length, win = (rs) => 100 * rs.filter((r) => r.won).length / rs.length;
  const base = Object.fromEntries(chars.map((c) => [c, Array.from({ length: N }, (_, i) => run('CRD' + i, c, true))]));
  const rows = [];
  const only = process.argv[4]?.split(',');
  for (const id of Object.keys(CARDS)) {
    if (only && !only.includes(id)) continue;
    const who = chars.filter((c) => !CARDS[id].only || CARDS[id].only === c);
    for (const k of Object.keys(PLAYED)) delete PLAYED[k];
    for (const k of Object.keys(HELD)) delete HELD[k];
    const per = who.map((c) => { const rs = Array.from({ length: N }, (_, i) => run('CRD' + i, c, true, 'normal', null, id)); return [c, win(rs) - win(base[c]), reach(rs) - reach(base[c])]; });
    rows.push({ id, use: (PLAYED[id] ?? 0) / Math.max(1, HELD[id] ?? 0), dWin: per.reduce((s, x) => s + x[1], 0) / per.length, dReach: per.reduce((s, x) => s + x[2], 0) / per.length, per });
  }
  rows.sort((a, b) => a.dReach - b.dReach);
  for (const r of rows) console.log(`${(CARDS[r.id].name + ' (' + r.id + ')').padEnd(26)} 사용률 ${(100 * r.use).toFixed(0).padStart(3)}%  승률 ${(r.dWin >= 0 ? '+' : '') + r.dWin.toFixed(1).padStart(5)}%p  도달 ${(r.dReach >= 0 ? '+' : '') + r.dReach.toFixed(2)}주  ${r.per.map((x) => x[0] + ' ' + (x[1] >= 0 ? '+' : '') + x[1].toFixed(0)).join(' / ')}`);
  process.exit(0);
}
const many = (c, smart, d) => Array.from({ length: N }, (_, i) => run('SIM' + i, c, smart, d));
for (const character of Object.keys(CHARACTERS)) {
  for (const d of ['easy', 'normal', 'hard']) line(`${character.padEnd(6)} 신호 추종 ${d.padEnd(6)}`, many(character, true, d));
  line(`${character.padEnd(6)} 무작정   normal`, many(character, false, 'normal'));
}
