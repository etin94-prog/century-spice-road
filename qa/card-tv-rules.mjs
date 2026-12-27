// TV mode of the popular card games without a browser: every game at every size is played to its end by the computer
// through the same views and requests the phones use.  node qa/card-tv-rules.mjs [game]
//   - a phone view never holds a card that seat may not see (another hand, the deck, the dealer's hole card),
//   - every choice a phone is offered is accepted, and a malformed request changes nothing,
//   - a result stays on the table until next() is asked for, and chips always balance.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
globalThis.CardTable = require("../dist/card-table-engine.js");
globalThis.Poker = require("../dist/poker.js");
globalThis.Hula = require("../dist/hula.js");
globalThis.Tichu = require("../dist/tichu.js");
globalThis.Blackjack = require("../dist/blackjack-engine.js");
globalThis.FriendRules = require("../dist/friends-engine.js");
const T = await import("../dist/card-tv-rules.mjs");
const only = process.argv[2], who = (i) => "선수" + (i + 1), long = process.argv.includes("--long");
let views = 0;
const cases = [["blackjack"], ["poker"], ["poker", true], ["hula"], ["gostop"], ["tichu"]];
for (const [game, noLimit] of cases) if (!only || only === game) for (const n of T.games[game].totals) {
  for (let k = 0; k < (long ? 12 : 3); k++) {
    const length = game === "tichu" ? [0, 500, 1000][k % 3] : 5;
    let s = T.create(game, { n, seed: 7001 + 97 * k, length, noLimit }), results = 0, steps = 0;
    while (!s.scores) {
      assert(++steps < 6000, game + " stalled");
      const at = T.actor(s);
      if (T.waiting(s)) { assert.equal(at, -1); results++; }
      if (steps % 3 === 0 || T.waiting(s)) for (let seat = 0; seat < n; seat++) check(s, game, seat);
      if (T.waiting(s)) { assert(T.next(s)); continue; }
      assert(at >= 0);
      const keep = JSON.stringify(s);
      for (const bad of [null, "nope", {}, { c: "x" }, { kind: "meld", cards: 5 }, [1, 2], -1, ...(game === "poker" && !noLimit ? [] : [{ act: "raise", to: 1e9 }])]) if (T.apply(s, bad)) assert.fail(game + " took " + JSON.stringify(bad));
      assert.equal(JSON.stringify(s), keep);
      let a = T.auto(s, ["Easy", "Medium", "Hard"][(k + at) % 3]);
      // As a phone would send it: short, through JSON, inside the 128 characters the room rules allow.
      if (game === "tichu" && a.cards) a = { c: a.cards, t: a.type, h: a.high, w: a.wish || 0 };
      const sent = JSON.stringify({ a });
      assert(sent.length <= 128, "too long: " + sent);
      const after = T.apply(s, JSON.parse(sent).a);
      assert(after, game + " refused " + sent);
      s = after;
    }
    for (let seat = 0; seat < n; seat++) check(s, game, seat);
    if (game === "poker" || game === "gostop") assert.equal(s.scores.reduce((a, b) => a + b), 0);
    if (game === "tichu" && length) assert(Math.max(...s.scores) >= length);
    if (game !== "tichu" && game !== "poker") assert.equal(results, 4, game + " paused " + results + " times");
    assert.equal(T.finalRanks(s)[0].rank, 1);
  }
  console.log(game + (noLimit ? " 노리밋" : ""), n + "인 OK");
}
console.log("views checked", views);

function check(s, game, seat) {
  views++;
  const v = T.phoneView(s, seat, who, seat === 0), g = s.g, at = T.actor(s);
  const own = { poker: () => g.players[seat].cards, hula: () => g.players[seat].cards, tichu: () => g.p[seat].hand, gostop: () => (g.phase === "lead" ? [] : g.players[seat].hand), blackjack: () => null }[game]();
  if (own) assert.deepEqual([...v.hand].sort(), [...own].sort());
  if (game === "blackjack") assert(!JSON.stringify(v).includes("holeDown"));
  assert.equal(v.mine, at === seat || (at < 0 && seat === 0));
  assert.equal(v.moves.length > 0 && !v.mine, false);
  // Nothing beyond the declared fields may slip into a view.
  for (const key of Object.keys(v)) assert(["kind", "mine", "turn", "prompt", "hand", "deck", "moves", "info", "log", "select", "range", "over", "marks"].includes(key), key);
  // An out-of-turn question (땡큐, bomb) is not told to the others.
  if (s.queue.length && seat !== at) assert(/확인 중/.test(v.turn) && !v.turn.includes("선수"));
  if (at === seat) {
    for (const m of v.moves) assert(T.apply(s, JSON.parse(JSON.stringify(m.a))), game + " offered but refused " + JSON.stringify(m));
    for (const list of Object.values(v.select?.options || {})) for (const m of list) assert(T.apply(s, m.a));
    if (v.range) for (const [, to] of v.range.presets) assert(T.apply(s, { act: "raise", to }), "raise " + to);
    if (!v.moves.length && !v.select?.on && !v.range) assert.fail(game + " left seat " + seat + " with nothing to do in " + g.phase);
  }
}
