// Card tables with hidden cards: deal the unseen cards at random many times, play each candidate
// out with the ordinary computer seats, and keep the move with the best average result.
// Only what the seat could know is used: rivals' hands, undrawn cards and sealed choices are redealt.
import { seq, copies, shuffle, sum, ai } from "./salon-core.mjs";
import { newTables } from "./salon-new-data.mjs";
import { originalEngines } from "./salon-originals.mjs";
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
  lost(s) {
    // Keep the three investment cards per colour distinct by multiplicity.
    const unseen=shuffle([...s.hands[1-s.p], ...s.deck]);
    s.hands[1-s.p]=unseen.splice(0,s.hands[1-s.p].length);
    s.deck=unseen;
  },
  thanks(s) {
    const seats=rivals(s);
    const count=(s.n===6?9:11)*s.n-s.pot-s.chips[s.p];
    for(const p of seats)s.chips[p]=0;
    for(let i=0;i<count;i++)s.chips[seats[Math.floor(Math.random()*seats.length)]]++;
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
    const d = without(seq(49), [...s.hand[s.p], ...s.pal.flat(), ...(s.canvas??[])]);
    for (const p of rivals(s)) s.hand[p] = d.splice(0, s.hand[p].length);
  },
  lucky: (s) => (s.bag = shuffle(s.bag)),
  // Dice are rolled when the rollout gets there; nothing else is hidden.
  worms() {},
  stop() {},
};
// Original tables: open boards and dice need no redeal. Sealed bids already made this round are
// hidden, so those seats bid again with the ordinary computer policy.
for (const [id, , , , , , format] of newTables)
  redeal[id] =
    format === "contest"
      ? (s) => {
          const me = s.p;
          s.bids.fill(null);
          s.p = 0;
          while (s.p !== me) ai(originalEngines[id](s).moves).run();
        }
      : () => {};
const diceTables = newTables.filter((t) => t[6] === "dice").map((t) => t[0]);
export const sampled = Object.keys(redeal);
// Tables scored deal by deal stop at the end of the deal; the rest are played to the end.
const byDeal = { lost:s=>s.total, six: (s) => s.pen.map((x) => -x), lama: (s) => s.pen.map((x) => -x) };
// Push-your-luck dice tables are judged when the seat's own turn ends: the rest is later dice.
const byTurn = {
  // Can't Stop: secured climb, each peak counted as the share of its height, a won peak as a whole.
  stop: (s) =>
    s.tracks.map((a, p) =>
      sum(
        seq(11, 2).map((x) =>
          s.closed[x] == null ? a[x] / (13 - 2 * Math.abs(7 - x)) : +(s.closed[x] === p),
        ),
      ),
    ),
  worms: (s) => s.stacks.map((a) => sum(a.map((x) => 1 + Math.floor((x - 21) / 4)))),
  ...Object.fromEntries(diceTables.map((id) => [id, (s) => s.banked])),
};
const scale = {
  lost: 30, six: 12, lama: 8, thanks: 40, sale: 30, society: 40, coloretto: 30, inca: 40, worms: 4, stop: 1,
  ...Object.fromEntries(newTables.map((t) => [t[0], t[6] === "dice" ? 12 : 10])),
};
function outcome(s, me) {
  const v = s.done ? s.values : (byDeal[s.id] ?? byTurn[s.id])(s),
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
        list = b.id === "schotten" ? engine(Object.assign(b,{sim:false})).moves : engine(b).moves;
      if (b.id === "schotten") b.sim = true;
      if (!list[entry.i]) continue;
      const round = b.round,
        over = () =>
          b.done || (byDeal[s.id] && b.round !== round) || (byTurn[s.id] && b.p !== me);
      list[entry.i].run();
      for (let n = 0; n < 500 && !over(); n++) {
        const next = engine(b).moves;
        if (b.done) break;
        policy(next).run();
      }
      if (!over()) continue;
      entry.total += outcome(b, me);
      entry.n++;
    }
  }
  live = live.filter((e) => e.n);
  if (!live.length) return moves.indexOf(moves.reduce((a, m) => (m.weight > a.weight ? m : a)));
  return live.sort((a, b) => b.total / b.n - a.total / a.n)[0].i;
}
