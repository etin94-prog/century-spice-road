import assert from "node:assert/strict";
import { games, counts, state, ai } from "../dist/salon-core.mjs";
import { tiles } from "../dist/salon-tiles.mjs";
import { market } from "../dist/salon-market.mjs";
import { cards } from "../dist/salon-cards.mjs";
import { engines } from "../dist/salon-room-engine.mjs";
import { risk, callSet } from "../dist/salon-risk.mjs";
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
  const s = state("stop", 2);
  risk.stop(s);
  s.closed = { 2: 0, 3: 0 };
  s.temp = { 11: 5, 12: 3 };
  move(s, (m) => m.label === "캠프 확보");
  assert(s.done, "securing the third and fourth columns together wins");
  assert.deepEqual(s.values, [4, 0]);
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
{
  // Pickomino: a matching rival tile may be stolen, or a lower grill tile taken instead.
  const s = state("worms", 2);
  risk.worms(s);
  s.stacks = [[], [25]];
  s.grill = s.grill.filter((x) => x !== 25);
  s.held = [6, 6, 6, 5, 5];
  s.roll = null;
  const labels = risk.worms(s).moves.map((m) => m.label);
  assert(labels.includes("상대 타일 25") && labels.includes("타일 24 받기"), labels.join());
  move(s, (m) => m.label === "타일 24 받기");
  assert.deepEqual(s.stacks, [[24], [25]]);
}
{
  // Red7 with three seats: a seat that cannot lead is out and play goes on.
  const s = state("red", 3);
  market.red(s);
  s.rule = 6;
  s.pal = [[48], [40], [41]];
  s.hand = [[47], [0], [1]];
  s.p = 1;
  const v = market.red(s);
  assert.deepEqual(s.out, [1, 2], "two seats cannot beat red 7");
  assert(s.done && s.values.join() === "1,0,0", "last seat standing wins");
  assert(!v.moves.length);
}
{
  // High Society: equal status goes to the seat with more money left.
  const s = state("society", 3);
  market.society(s);
  s.own = [[5], [5], [9]];
  s.hand = [[1, 2], [25], [1]];
  s.green = 3;
  s.deck = [11];
  s.lot = 1;
  s.bid = [[], [], []];
  move(s, (m) => m.label === "패스");
  move(s, (m) => m.label === "패스");
  assert(s.done, "fourth green card ends the game");
  assert(s.excluded[2] && s.tie[1] > s.tie[0], "least money is out; more money breaks the tie");
}
{
  // Set as a race: the computer calls out of turn and the table returns to seat 0.
  const s = state("set", 2);
  s.live = true;
  risk.set(s);
  assert(callSet(s, 1));
  move(s, (m) => m.label === "세트 가져가기");
  assert.deepEqual([s.score, s.p, s.called], [[0, 1], 0, null]);
  assert.equal(s.table.length, 12);
}
console.log("9 scoring and victory fixtures passed");
