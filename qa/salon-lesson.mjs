// Every salon lesson can be followed to its end on the real engines, and every step that offers
// a choice has a wrong one to learn from.
import assert from "node:assert/strict";
import { games, state, counts } from "../dist/salon-core.mjs";
import { engines } from "../dist/salon-room-engine.mjs";
import { lessons, seatsFor } from "../dist/salon-lesson.mjs";
const key = (m) => m.group + "|" + m.label;
for (const id of [...games.map((g) => g[0]), "go"]) {
  const list = lessons[id];
  assert(list?.length >= 2, id + " has a lesson");
  for (let again = 0; again < 20; again++) {
    const s = state(id, seatsFor[id] ?? (counts[id] ?? [2]).find((n) => n > 1));
    engines[id](s);
    let choices = 0;
    list.forEach((step, k) => {
      s.done = false;
      s.p = 0;
      step.put?.(s);
      const moves = engines[id](s).moves,
        right = moves.filter((m) => step.want.test(key(m)));
      assert(right.length, id + " step " + (k + 1) + ": " + moves.map(key).join(" ; "));
      if (moves.length > right.length) choices++;
      assert(step.say && step.yes && step.no, id + " texts");
      right[again % right.length].run();
    });
    assert(choices >= 1, id + " offers a choice");
  }
}
// The winning examples really win, and the costly ones really cost.
const play = (id, upto) => {
  const s = state(id, seatsFor[id] ?? 2);
  engines[id](s);
  for (const step of lessons[id].slice(0, upto)) {
    s.done = false;
    s.p = 0;
    step.put?.(s);
    engines[id](s).moves.find((m) => step.want.test(key(m))).run();
  }
  return s;
};
for (const [id, n] of [["santorini", 4], ["quarto", 1], ["quixo", 2], ["gobble", 1], ["stop", 3]])
  assert(play(id, n).done, id + " step " + n + " wins");
assert.equal(play("azul", 6).players[0].score, 4, "azul 2 + 2");
assert.equal(play("set", 3).score[0], 1, "a set scores");
assert.equal(play("set", 4).score[0], 2, "an all-different set scores");
assert.equal(play("go", 1).board[40], 0, "go capture");
assert.equal(play("six", 2).pen[0], 1, "six takes one point");
assert.equal(play("schotten", 3).stones[1].owner, 0, "schotten claim");
console.log("salon lessons ok");
