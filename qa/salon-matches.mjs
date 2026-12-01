import assert from "node:assert/strict";
import { games, counts, state, ai } from "../dist/salon-core.mjs";
import { tiles } from "../dist/salon-tiles.mjs";
import { market } from "../dist/salon-market.mjs";
import { cards } from "../dist/salon-cards.mjs";
import { risk } from "../dist/salon-risk.mjs";
const engines = { ...tiles, ...market, ...cards, ...risk };
for (const [id, , , , , n] of games) {
  for (let game = 0; game < 10; game++) {
    let supported = counts[id] ?? [n];
    let s = state(id, supported[game % supported.length]),
      steps = 0;
    while (!s.done && steps++ < 5000) {
      const view = engines[id](s);
      if (s.done) break;
      assert(view.moves.length, id + " no move " + JSON.stringify(s));
      const m = ai(view.moves);
      m.run();
      if (steps % 17 === 0) s = JSON.parse(JSON.stringify(s));
    }
    assert(s.done, id + " did not finish");
    assert.equal(s.values.length, s.n);
    assert(s.values.every(Number.isFinite), id);
  }
  console.log(id, "10 complete matches");
}
function move(s, match) {
  const option = engines[s.id](s).moves.find(match);
  assert(option, s.id + " expected legal action");
  option.run();
}
{
  const s = state("azul", 2);
  tiles.azul(s);
  s.players[0].wall.splice(0, 4, 0, 1, 2, 3);
  s.market = [[4], []];
  move(s, (m) => m.label.includes("×1"));
  move(s, (m) => m.label === "1단에 놓기");
  assert.deepEqual(s.values, [7, 0], "five adjacent tiles and row bonus");
}
{
  const s = state("quarto", 2);
  tiles.quarto(s);
  s.board.splice(0, 3, 0, 2, 4);
  s.gift = 6;
  move(s, (m) => m.label === "D1");
  assert.deepEqual(s.values, [1, 0], "four pieces share a shape");
}
{
  const s = state("thanks", 3);
  cards.thanks(s);
  s.deck = [8];
  s.hands = [[7, 9], [], []];
  s.chips = [3, 2, 1];
  s.pot = 2;
  move(s, (m) => m.label.includes("받기"));
  assert.deepEqual(
    s.values,
    [-2, 2, 1],
    "a bridging card merges two scoring runs",
  );
}
{
  const s = state("stop", 2);
  risk.stop(s);
  s.closed = { 2: 0, 3: 0 };
  s.temp = { 12: 3 };
  move(s, (m) => m.label === "캠프 확보");
  assert.deepEqual(s.values, [3, 0], "third secured column wins");
}
{
  const s = state("santorini", 2);
  tiles.santorini(s);
  s.work = [
    [0, 2],
    [4, 24],
  ];
  s.phase = "move";
  s.board[0] = 2;
  s.board[1] = 3;
  move(s, (m) => m.label.startsWith("B1") && m.group.includes("A1"));
  assert.deepEqual(
    s.values,
    [1, 0],
    "ascending to level three wins immediately",
  );
}
console.log("5 scoring and victory fixtures passed");
