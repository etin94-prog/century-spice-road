// Salon AI difficulty ladder: plays whole games through the engines with seats at given levels
// and reports win share, draws, margin, length and think time per cell.
//   node qa/salon-ladder.mjs --games=lost,stop --cells=pair,casual,seat,mirror,mix --n=30
// Cells
//   pair    2 seats, adjacent levels (Easy-Medium, Medium-Hard, Hard-Hell), seats swapped every game
//   casual  a stand-in (Random: any legal move, Greedy: top-weight move) against each level; with
//           more seats the stand-in sits among AIs of one level, as in solo play
//   seat    3/4 seats: one seat at level X, the rest at X-1, the strong seat rotating
//   mirror  every seat Medium: seat share shows the first-seat advantage
//   mix     4 seats Easy/Medium/Hard/Hell (3 seats: Medium/Hard/Hell) rotating
// Options: --counts=2,3,4 limits seat counts, --levels=Hard,Hell limits the levels tried,
// --stand=Greedy limits the stand-ins, --json=path appends one JSON line per cell.
import { appendFileSync } from "node:fs";
import { games, counts } from "../dist/salon-core.mjs";
import { engines, selectAction } from "../dist/salon-room-engine.mjs";

const arg = (k, d) => process.argv.find((a) => a.startsWith("--" + k + "="))?.split("=")[1] ?? d;
const LEVELS = ["Easy", "Medium", "Hard", "Hell"];
const catalog = [["go", , , , , 2], ...games];
const skip = {
  set: "real-time race (seat pace), not a move ladder",
  go: "Hard/Hell are GnuGo in a browser worker; name it in --games to measure the node fallback",
};
const want = arg("games", "")
  .split(",")
  .filter(Boolean);
const cells = arg("cells", "pair,casual,seat,mirror,mix").split(",");
const N = Number(arg("n", 30));
const onlyCounts = arg("counts", "").split(",").filter(Boolean).map(Number);
const onlyLevels = arg("levels", LEVELS.join()).split(",");
const jsonPath = arg("json", "");
const lv = (l) => onlyLevels.includes(l);
const stands = arg("stand", "Random,Greedy").split(",");

function choose(s, levels) {
  const { moves } = engines[s.id](s),
    level = levels[s.p];
  if (level === "Random") return { i: Math.floor(Math.random() * moves.length), ms: 0 };
  if (level === "Greedy") {
    let best = 0, value = -Infinity;
    moves.forEach((m, i) => {
      const v = m.weight + Math.random() * 1e-6;
      if (v > value) (value = v), (best = i);
    });
    return { i: best, ms: 0 };
  }
  const t = performance.now();
  const { i } = selectAction({ board: s, turn: s.p, players: levels.map((level) => ({ level })) });
  return { i, ms: performance.now() - t };
}

export function play(id, levels) {
  const s = { id, n: levels.length, p: 0, round: 1, done: false, log: [] };
  const think = [];
  let steps = 0;
  while (!s.done && steps < 20000) {
    engines[id](s);
    if (s.done) break;
    const { i, ms } = choose(s, levels);
    if (!["Random", "Greedy"].includes(levels[s.p])) think.push([levels[s.p], ms]);
    engines[id](s).moves[i].run();
    steps++;
  }
  if (!s.done) throw Error(id + " did not finish");
  const out = s.excluded || [],
    tie = s.tie || [],
    key = (p) => (out[p] ? -1e9 : s.values[p] + (tie[p] ?? 0) * 1e-6);
  const best = Math.max(...levels.map((_, p) => key(p)));
  const winners = levels.map((_, p) => p).filter((p) => Math.abs(key(p) - best) < 1e-9);
  return { values: s.values, winners, steps, think };
}

// Runs one cell: `seatsFor(k)` gives the level roster of game k; `focus(k)` the seat watched.
function cell(id, name, games, seatsFor, focus) {
  const r = { id, cell: name, games, focus: 0, draws: 0, margin: 0, steps: 0, seat: [], think: {} };
  for (let k = 0; k < games; k++) {
    const levels = seatsFor(k),
      f = focus(k),
      g = play(id, levels);
    r.seat.length ||= levels.length;
    r.seat = Array.from({ length: levels.length }, (_, p) => (r.seat[p] || 0) + (g.winners.includes(p) ? 1 / g.winners.length : 0));
    if (g.winners.includes(f)) r.focus += 1 / g.winners.length;
    if (g.winners.length > 1) r.draws++;
    r.score = (r.score ?? 0) + g.values[f];
    r.margin += g.values[f] - Math.max(...g.values.filter((_, p) => p !== f));
    r.steps += g.steps;
    for (const [l, ms] of g.think) {
      const t = (r.think[l] ??= { n: 0, sum: 0, max: 0, all: [] });
      t.n++, (t.sum += ms), (t.max = Math.max(t.max, ms));
      t.all.push(ms);
    }
  }
  const pct = (x) => Math.round((100 * x) / games);
  const think = Object.entries(r.think)
    .map(([l, t]) => {
      const sorted = t.all.sort((a, b) => a - b);
      return l + " " + Math.round(t.sum / t.n) + "/" + Math.round(sorted[Math.floor(sorted.length * 0.9)]) + "/" + Math.round(t.max) + "ms";
    })
    .join(", ");
  const line = {
    id,
    cell: name,
    games,
    focusWin: pct(r.focus),
    draw: pct(r.draws),
    margin: +(r.margin / games).toFixed(1),
    score: +(r.score / games).toFixed(2),
    steps: Math.round(r.steps / games),
    seatShare: r.seat.map(pct),
    think,
  };
  console.log(
    [id.padEnd(16), name.padEnd(30), "win " + String(line.focusWin).padStart(3) + "%", "draw " + line.draw + "%", "margin " + line.margin, "score " + line.score, "len " + line.steps, "seats " + line.seatShare.join("/"), think].join("  "),
  );
  if (jsonPath) appendFileSync(jsonPath, JSON.stringify(line) + "\n");
  return line;
}

const rotate = (n, k, strong, rest) => Array.from({ length: n }, (_, p) => (p === k % n ? strong : rest));
const main = process.argv[1]?.endsWith("salon-ladder.mjs");
for (const [id, , , , , defaultN] of main ? catalog : []) {
  if (want.length && !want.includes(id)) continue;
  if (skip[id] && !want.includes(id)) {
    console.log(id.padEnd(16), "skipped:", skip[id]);
    continue;
  }
  if (id === "thegame") {
    // Cooperative: the whole table at one level, success rate per level.
    for (const n of (counts[id] ?? [defaultN]).filter((n) => n > 1 && (!onlyCounts.length || onlyCounts.includes(n))))
      for (const l of ["Random", ...LEVELS].filter((l) => l === "Random" || lv(l)))
        cell(id, n + "p coop all " + l, N, () => Array(n).fill(l), () => 0);
    continue;
  }
  const supported = (counts[id] ?? [defaultN]).filter((n) => !onlyCounts.length || onlyCounts.includes(n));
  for (const n of supported) {
    if (n === 2 && cells.includes("pair"))
      for (let i = 1; i < 4; i++)
        if (lv(LEVELS[i]))
          cell(id, "2p " + LEVELS[i] + " vs " + LEVELS[i - 1], N, (k) => rotate(2, k, LEVELS[i], LEVELS[i - 1]), (k) => k % 2);
    if (cells.includes("casual"))
      for (const stand of stands)
        for (const l of LEVELS)
          if (lv(l)) cell(id, n + "p " + stand + " vs " + l, N, (k) => rotate(n, k, stand, l), (k) => k % n);
    if (n > 2 && cells.includes("seat"))
      for (let i = 1; i < 4; i++)
        if (lv(LEVELS[i]))
          cell(id, n + "p " + LEVELS[i] + " vs " + LEVELS[i - 1] + "s", N, (k) => rotate(n, k, LEVELS[i], LEVELS[i - 1]), (k) => k % n);
    if (n > 2 && cells.includes("mirror")) cell(id, n + "p mirror Medium", N, () => Array(n).fill("Medium"), () => 0);
    if (n > 2 && cells.includes("mix")) {
      const ladder = LEVELS.slice(4 - n);
      // focus: the Hell seat
      cell(id, n + "p mix " + ladder.map((l) => l[0] + l[1]).join(""), N, (k) => ladder.map((_, p) => ladder[(p + k) % n]), (k) => (n - 1 - (k % n) + n) % n);
    }
  }
}
