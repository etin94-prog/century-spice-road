// 헤드리스 봇으로 난이도와 안정성을 본다: node qa/stock_deck_building-sim.mjs [판수]
import * as E from '../dist/stock_deck_building-engine.mjs';
import { CARDS, RELICS, ASSETS, CHARACTERS } from '../dist/stock_deck_building-data.mjs';

const stocks = ASSETS.filter((a) => !a.index).map((a) => a.id);
const BUY = new Set(['split', 'conviction', 'allin', 'daytrade', 'margin', 'sangtta']);

function playDay(st, smart) {
  let guard = 60;
  while (guard-- > 0) {
    let acted = false;
    for (let i = 0; i < st.hand.length; i++) {
      const id = st.hand[i], c = CARDS[id];
      if (c.cost > st.energy) continue;
      const t = E.validTargets(st, id);
      const sig = (a) => st.signals[a].v + (st.signals[a].sure ? 0.5 : 0);
      const idx = sig('kospi');
      let target = null, go = false;
      if (!smart) { // 무작정 봇: 낼 수 있으면 아무 대상에나 낸다
        if (t.type === 'none') go = true;
        else if (t.ids.length) { target = t.ids[(i + st.day) % t.ids.length]; go = true; }
      } else if (BUY.has(id)) {
        const best = [...stocks].sort((a, b) => sig(b) - sig(a))[0];
        if (sig(best) >= 1) { target = best; go = true; }
      } else if (id === 'short') {
        const worst = [...stocks].sort((a, b) => sig(a) - sig(b))[0];
        if (sig(worst) <= -1) { target = worst; go = true; }
      } else if (id === 'report') {
        const u = t.ids.filter((a) => !st.signals[a].sure).sort((a, b) => Math.abs(sig(b)) - Math.abs(sig(a)))[0];
        if (u) { target = u; go = true; }
      } else if (id === 'call' || id === 'put') {
        const dir = id === 'call' ? 1 : -1;
        const best = [...t.ids].sort((a, b) => dir * (sig(b) - sig(a)))[0];
        if (dir * sig(best) >= 2) { target = best; go = true; }
      } else if (['etf', 'lev', 'futlong', 'divetf', 'ccetf'].includes(id)) go = idx >= (id === 'etf' || id === 'divetf' || id === 'ccetf' ? 0 : 1);
      else if (['inverse', 'inv2', 'futshort'].includes(id)) go = idx <= -1;
      else if (id === 'follow') go = Math.max(...stocks.map(sig)) >= 1;
      else if (id === 'straddle') go = !!st.event && /금통위|실적|마녀/.test(st.event.title);
      else if (id === 'takeprofit' || id === 'cutloss' || id === 'stoploss') {
        const p = st.positions.find((p) => t.ids.includes(p.id) && sig(p.asset) * (p.dir ?? 1) < 0);
        if (p) { target = p.id; go = true; }
      } else if (id === 'pyramid' || id === 'avgdown') {
        const p = st.positions.find((p) => t.ids.includes(p.id) && sig(p.asset) >= 1);
        if (p) { target = p.id; go = true; }
      } else if (id === 'liquidate' || id === 'contrarian' || id === 'protput' || id === 'coveredcall') go = false;
      else if (t.type === 'none') go = true;
      if (go && E.playCard(st, i, target).ok) { acted = true; break; }
    }
    if (!acted) break;
  }
  if (smart) { // 남은 주문권으로 신호가 나쁜 포지션을 판다
    for (const p of [...st.positions]) {
      if (st.energy < 1) break;
      if (p.kind === 'ipo' || p.kind === 'opt') continue;
      const s = st.signals[p.asset].v * (p.dir ?? 1);
      if (s <= -1) E.sellPosition(st, p.id);
    }
  }
}

function run(seed, character, smart) {
  const st = E.createRun({ seed, character });
  let guard = 200;
  while (guard-- > 0) {
    if (st.phase === 'play') { playDay(st, smart); E.endDay(st); }
    else if (st.phase === 'reward') E.pickReward(st, smart ? Math.max(0, st.offer.findIndex((id) => BUY.has(id) || id === 'follow' || id === 'lev')) : 0);
    else if (st.phase === 'shop') {
      if (smart) for (const r of [...st.shop.relics]) if (st.cash > RELICS[r].price * 4) E.buyRelic(st, r);
      E.nextWeek(st);
    } else break;
    const t = E.totalAssets(st);
    if (!Number.isFinite(t) || t < 0 || !Number.isFinite(st.cash)) throw Error(`bad state seed=${seed} total=${t} cash=${st.cash}`);
  }
  return { won: st.phase === 'won', week: st.week, total: E.totalAssets(st) / st.startCash };
}

const N = Number(process.argv[2] || 300);
for (const character of Object.keys(CHARACTERS)) for (const smart of [true, false]) {
  const rs = Array.from({ length: N }, (_, i) => run('SIM' + i, character, smart));
  const wins = rs.filter((r) => r.won).length;
  const reach = Array.from({ length: 8 }, (_, w) => Math.round(100 * rs.filter((r) => r.week > w + 1 || r.won).length / N));
  const avg = rs.reduce((s, r) => s + r.total, 0) / N;
  console.log(`${character.padEnd(6)} ${smart ? '신호 추종' : '무작정  '} 승률 ${(100 * wins / N).toFixed(1).padStart(5)}%  주차별 통과% ${reach.join(' ')}  평균 배수 ${avg.toFixed(2)}`);
}
