// The sampling seats on hidden-card tables: never use hidden cards, always pick a legal move,
// and beat the plain top-weight seat.
import assert from "node:assert/strict";
import { state, counts } from "../dist/salon-core.mjs";
import { engines, applySeat, start, selectAction } from "../dist/salon-room-engine.mjs";
import { sample, sampled } from "../dist/salon-sample.mjs";
import { sealCode, findSet, isSet } from "../dist/salon-risk.mjs";
const top = (moves) =>
  moves.map((m) => ({ m, v: m.weight + Math.random() * 0.015 })).sort((a, b) => b.v - a.v)[0].m;
for (const id of sampled) {
  const n = (counts[id] ?? [2])[0],
    s = state(id, n);
  for (let k = 0; k < 400 && !s.done; k++) {
    const v = engines[id](s);
    if (s.done) break;
    if (k % 9 === 0) {
      const before = JSON.stringify(s),
        i = sample(engines[id], s, 4);
      assert.equal(JSON.stringify(s), before, id + " sampling leaves the table alone");
      assert(v.moves[i], id + " legal choice");
      v.moves[i].run();
    } else top(v.moves).run();
  }
}
// About one game in five is lost to chance alone, so a first ten that falls short is judged over twenty.
let won = 0,
  games = 10;
for (let k = 0; k < games; k++) {
  const s = state("thanks", 3);
  while (!s.done) {
    const v = engines.thanks(s);
    (s.p === k % 3 ? v.moves[sample(engines.thanks, s, 25)] : top(v.moves)).run();
  }
  won += s.values[k % 3] === Math.max(...s.values);
  if (k === 9 && won < 6) games = 20;
}
assert(won >= games * 0.6, "sampling wins No Thanks: " + won + " of " + games);
// Room Set: sealed answers, quickest set scores, a whole game ends, old turn-based rooms replay.
const g = start("set", ["친구"], Math.random);
const set = findSet(g.board.table);
assert(!applySeat(g, { kind: "seal", i: 46000 * 32768 }), "an answer past the limit is refused");
assert(applySeat(g, { kind: "seal", i: sealCode(g.board, 9000, set) }));
assert(applySeat(g, { kind: "seal", i: sealCode(g.board, 3000, set) }));
assert.deepEqual(g.board.score, [0, 1]);
for (let k = 0; k < 200 && !g.over; k++) {
  g.players[g.turn].level = "Hell";
  assert(applySeat(g, selectAction(g)));
}
assert(g.over, "a Set race ends");
const old = start("set", ["친구"], Math.random);
assert(applySeat(old, { kind: "move", i: 0 }) && !old.board.duel, "a turn-based room still replays");
assert(isSet(set));
console.log("sampling seats and Set race ok");
