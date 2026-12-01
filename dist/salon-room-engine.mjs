import { state, withBoardRandom, ai, pawn } from "./salon-core.mjs";
import { tiles } from "./salon-tiles.mjs";
import { cards } from "./salon-cards.mjs";
import { market } from "./salon-market.mjs";
import { risk } from "./salon-risk.mjs";
import { go, goAI, pointName } from "./salon-go.mjs";
export const engines = { go, ...tiles, ...cards, ...market, ...risk };
export function start(id, roles, random) {
  const board = state(id, roles.length + 1);
  board.rng = Math.floor(random() * 4294967296);
  withBoardRandom(board, () => engines[id](board));
  return {
    edition: 6,
    board,
    players: [null, ...roles].map((level) => ({ level })),
    turn: 0,
    over: false,
    log: [{ msg: "대국 시작" }],
  };
}
export function applySeat(g, action) {
  const s = g.board;
  if (g.over || !Number.isInteger(action.i)) return false;
  if (g.turn !== s.p) {
    if (action.kind !== "pass" || action.i !== 0) return false;
  } else {
    const view = engines[s.id](s),
      m = view.moves[action.i];
    if (action.kind !== "move" || !m) return false;
    const privateChoice = [
      "six",
      "sale",
      "inca",
      "schotten",
      "society",
      "set",
    ].includes(s.id);
    const msg =
      pawn(s.p) +
      " · " +
      (privateChoice ? "행동 선택" : m.group + " · " + m.label);
    withBoardRandom(s, () => {
      m.run();
      if (!s.done) engines[s.id](s);
    });
    s.log.push(msg);
    s.log = s.log.slice(-40);
    g.log = [{ msg }];
  }
  g.turn = (g.turn + 1) % s.n;
  g.over = s.done;
  return true;
}
export function selectAction(g) {
  const s = g.board;
  if (s.p !== g.turn) return { kind: "pass", i: 0 };
  const { moves } = engines[s.id](s),
    level = g.players[s.p].level;
  if (s.id === "go") return { kind: "move", i: goAI(s, level) };
  let m;
  if (level === "Easy") m = moves[Math.floor(Math.random() * moves.length)];
  else if (
    level === "Hell" &&
    ["santorini", "quarto", "gobble", "quixo"].includes(s.id)
  ) {
    const ranked = moves
      .map((m, i) => ({ i, w: m.weight }))
      .sort((a, b) => b.w - a.w)
      .slice(0, 16);
    for (const entry of ranked) {
      const copy = structuredClone(s);
      engines[s.id](copy).moves[entry.i].run();
      if (copy.done) {
        entry.w += 100 * (copy.values[s.p] - copy.values[1 - s.p]);
        continue;
      }
      const replies = engines[s.id](copy).moves;
      const best = Math.max(0, ...replies.map((r) => r.weight));
      entry.w += (copy.p === s.p ? 1 : -1) * best * 0.7;
    }
    m = moves[ranked.sort((a, b) => b.w - a.w)[0].i];
  } else if (level === "Medium") m = ai(moves);
  else {
    const jitter = level === "Hard" ? 0.25 : 0.015;
    m = moves
      .map((m) => ({ m, value: m.weight + Math.random() * jitter }))
      .sort((a, b) => b.value - a.value)[0].m;
  }
  return { kind: "move", i: moves.indexOf(m) };
}

export async function browserAction(g) {
  const s = g.board,
    level = g.players[s.p].level;
  if (
    s.id !== "go" ||
    s.p !== g.turn ||
    !["Hard", "Hell"].includes(level) ||
    s.moves?.length !== s.ply
  )
    return selectAction(g);
  const index = await new Promise((resolve) => {
    const worker = new Worker(
      new URL("./go-analysis-worker.mjs", import.meta.url),
      { type: "module" },
    );
    const end = (result) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const timer = setTimeout(() => end(null), 16000);
    worker.onerror = () => end(null);
    worker.onmessage = (e) => end(e.data);
    worker.postMessage({ moves: s.moves, level, side: s.p });
  });
  if (Number.isInteger(index)) {
    const key = index < 0 ? "통과" : pointName(index);
    const i = engines.go(s).moves.findIndex((m) => m.label === key);
    if (i >= 0) return { kind: "move", i };
  }
  return selectAction(g);
}
