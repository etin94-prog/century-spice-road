// Card tables with hidden cards: deal the unseen cards at random many times, play each candidate
// out with the ordinary computer seats, and keep the move with the best average result.
// Only what the seat could know is used: rivals' hands, undrawn cards and sealed choices are redealt.
import { seq, copies, shuffle, sum, ai } from "./salon-core.mjs";
const without = (pool, seen) => {
  const left = new Map();
  for (const x of seen) left.set(x, (left.get(x) ?? 0) + 1);
  return shuffle(
    pool.filter((x) => {
      const n = left.get(x) ?? 0;
      if (n) left.set(x, n - 1);
      return !n;
    }),
  );
};
const rivals = (s) => seq(s.n).filter((p) => p !== s.p);
const redeal = {
  six(s) {
    // Cards already chosen this trick by other seats are still face down.
    if (!s.queue) {
      for (const b of s.bids) s.hands[b.p].push(b.x);
      s.bids = [];
    }
    const d = without(seq(104, 1), [
      ...s.hands[s.p],
      ...s.rows.flat(),
      ...(s.seen ?? []).filter((x) => !s.rows.flat().includes(x)),
      ...(s.queue ?? []).map((b) => b.x),
    ]);
    for (const p of rivals(s)) s.hands[p] = d.splice(0, s.hands[p].length);
  },
  lama(s) {
    const d = without(copies(8, seq(7, 1)), [
      ...s.hands[s.p],
      ...(s.pile ?? [s.top]),
    ]);
    for (const p of rivals(s)) s.hands[p] = d.splice(0, s.hands[p].length);
    s.deck = d.slice(0, s.deck.length);
  },
  schotten(s) {
    s.sim = true;
    const d = without(seq(54), [
      ...s.hands[s.p],
      ...s.stones.flatMap((z) => z.a.flat()),
    ]);
    for (const p of rivals(s)) s.hands[p] = d.splice(0, s.hands[p].length);
    s.deck = d.slice(0, s.deck.length);
  },
  thanks(s) {
    const top = s.deck.at(-1);
    s.deck = [
      ...without(seq(33, 3), [...s.hands.flat(), top]).slice(
        0,
        s.deck.length - 1,
      ),
      top,
    ];
  },
  coloretto: (s) => (s.deck = shuffle(s.deck)),
  society: (s) => (s.deck = shuffle(s.deck)),
  sale(s) {
    if (s.buy) {
      const seen = [...s.hands.flat(), ...s.lots];
      s.houses = without(seq(30, 1), seen).slice(0, s.houses.length);
      s.checks = shuffle(copies(2, [0, ...seq(14, 2)])).slice(
        0,
        s.checks.length,
      );
    } else {
      for (const p of rivals(s))
        if (s.offers[p] !== undefined) s.hands[p].push(s.offers[p]);
      s.offers = {};
      s.checks = without(
        copies(2, [0, ...seq(14, 2)]),
        s.shown ?? s.lots,
      ).slice(0, s.checks.length);
    }
  },
  inca(s) {
    s.deck = shuffle(s.deck);
    s.decisions = {};
  },
  red(s) {
    const d = without(seq(49), [...s.hand[s.p], ...s.pal.flat()]);
    for (const p of rivals(s)) s.hand[p] = d.splice(0, s.hand[p].length);
  },
};
export const sampled = Object.keys(redeal);
// Tables scored deal by deal stop at the end of the deal; the rest are played to the end.
const byDeal = { six: (s) => s.pen.map((x) => -x), lama: (s) => s.pen.map((x) => -x) };
const scale = { six: 12, lama: 8, thanks: 40, sale: 30, society: 40, coloretto: 30, inca: 40 };
function outcome(s, me) {
  const v = s.done ? s.values : byDeal[s.id](s),
    tie = (s.done && s.tie) || [],
    out = (s.done && s.excluded) || [],
    others = seq(s.n).filter((p) => p !== me),
    key = (p) => (out[p] ? -1e6 : v[p] + (tie[p] ?? 0) * 1e-5),
    ahead = others.filter((p) => key(p) > key(me) + 1e-9).length,
    level = others.filter((p) => Math.abs(key(p) - key(me)) <= 1e-9).length,
    margin = scale[s.id]
      ? Math.tanh((v[me] - sum(others.map((p) => v[p])) / others.length) / scale[s.id])
      : 0;
  if (!s.done) return margin;
  return (ahead ? 0 : 1 / (1 + level)) + margin * 0.5 - (out[me] ? 0.3 : 0);
}
export function sample(engine, s, ms, policy = ai) {
  const me = s.p,
    bare = { ...s, log: [] },
    moves = engine(structuredClone(bare)).moves;
  if (moves.length < 2) return 0;
  let live = moves
    .map((m, i) => ({ i, w: m.weight, total: 0, n: 0 }))
    .sort((a, b) => b.w - a.w)
    .slice(0, 12);
  const start = performance.now();
  let stage = 1;
  for (let k = 0; k < 4000; k++) {
    const spent = performance.now() - start;
    if (spent > ms && k >= 6) break;
    // Halve the field as time goes by.
    if (spent > (ms * stage) / 4 && k >= 4 && live.length > 2) {
      stage++;
      live = live
        .sort((a, b) => b.total / b.n - a.total / a.n)
        .slice(0, Math.max(2, Math.ceil(live.length / 2)));
    }
    const deal = structuredClone(bare);
    redeal[s.id](deal);
    for (const entry of live) {
      const b = structuredClone(deal),
        list = engine(b).moves;
      if (!list[entry.i]) continue;
      const round = b.round;
      list[entry.i].run();
      for (let n = 0; n < 500 && !b.done; n++) {
        if (byDeal[s.id] && b.round !== round) break;
        const next = engine(b).moves;
        if (b.done) break;
        policy(next).run();
      }
      if (!b.done && !(byDeal[s.id] && b.round !== round)) continue;
      entry.total += outcome(b, me);
      entry.n++;
    }
  }
  live = live.filter((e) => e.n);
  if (!live.length) return moves.indexOf(moves.reduce((a, m) => (m.weight > a.weight ? m : a)));
  return live.sort((a, b) => b.total / b.n - a.total / a.n)[0].i;
}
