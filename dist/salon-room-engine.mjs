import { state, withBoardRandom, pawn } from "./salon-core.mjs";
import { tiles } from "./salon-tiles.mjs?v=p7-3";
import { cards } from "./salon-cards.mjs";
import { market } from "./salon-market.mjs";
import { risk, sealSet, sealCode, findSet, setLimit } from "./salon-risk.mjs?v=p7-1";
import { sample, sampled } from "./salon-sample.mjs";
import { go, goAI, pointName } from "./salon-go.mjs?v=p7-1";
import { originalEngines, secretOriginals } from "./salon-originals.mjs";
export const engines = { go, ...tiles, ...cards, ...market, ...risk, ...originalEngines };
export function start(id, roles, random) {
  const board = state(id, roles.length + 1);
  board.rng = Math.floor(random() * 4294967296);
  withBoardRandom(board, () => engines[id](board));
  if (id === "set") {
    board.duel = true;
    board.sealed = [];
  }
  return {
    edition: 6,
    board,
    players: [null, ...roles].map((level) => ({ level })),
    turn: 0,
    over: false,
    log: [{ msg: "대국 시작" }],
  };
}
export function applySeat(g, action, onMove) {
  const s = g.board;
  if (g.over || !Number.isInteger(action.i)) return false;
  // A room begun before races took turns; keep replaying it that way.
  if (s.duel && action.kind === "move" && s.round === 1 && !s.sealed.length)
    s.duel = false;
  if (s.duel) {
    if (action.kind !== "seal" || !sealSet(s, g.turn, action.i)) return false;
    withBoardRandom(s, () => engines.set(s));
    s.log = s.log.slice(-40);
    g.log = [{ msg: pawn(g.turn) + " · 답 제출" }];
    s.p = g.turn = (g.turn + 1) % s.n;
    g.over = s.done;
    return true;
  }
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
    ].includes(s.id) || secretOriginals.has(s.id);
    const msg =
      pawn(s.p) +
      " · " +
      (privateChoice ? "행동 선택" : m.group + " · " + m.label);
    onMove?.(m);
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
// Two-seat open-information tables: alpha-beta over the engine's own moves, deepened until the
// time runs out. A seat may move twice in a row (move then build, place then hand over a piece),
// so each node maximises or minimises by whose turn it is.
function lookAhead(s, ms, maxDepth) {
  const me = s.p,
    engine = engines[s.id],
    deadline = Date.now() + ms;
  let nodes = 0;
  const ordered = (b) =>
    engine(b)
      .moves.map((m, i) => ({ i, w: m.weight }))
      .sort((a, b) => b.w - a.w);
  function value(b, depth, alpha, beta) {
    if (b.done) return 1000 * (b.values[me] - b.values[1 - me]) * (1 + depth);
    const list = ordered(b);
    if (!list.length) return 0;
    if (depth <= 0) return (b.p === me ? 1 : -1) * list[0].w;
    if (++nodes % 16 === 0 && Date.now() > deadline) throw 0;
    const mine = b.p === me;
    let best = mine ? -Infinity : Infinity;
    for (const { i } of list.slice(0, 14)) {
      const copy = structuredClone(b);
      engine(copy).moves[i].run();
      const score = value(copy, depth - 1, alpha, beta);
      if (mine) {
        best = Math.max(best, score);
        alpha = Math.max(alpha, best);
      } else {
        best = Math.min(best, score);
        beta = Math.min(beta, best);
      }
      if (alpha >= beta) break;
    }
    return best;
  }
  const root = ordered(s);
  let choice = root[0].i;
  try {
    for (let depth = 1; depth <= maxDepth; depth++) {
      let best = -Infinity,
        pick = choice;
      // The previous best goes first so a cut-off search still returns a sound move.
      const list = [...root].sort((a, b) => (b.i === choice) - (a.i === choice));
      for (const { i, w } of list.slice(0, 24)) {
        const copy = structuredClone(s);
        engine(copy).moves[i].run();
        const score = value(copy, depth - 1, best, Infinity) + w * 0.01;
        if (score > best) {
          best = score;
          pick = i;
        }
      }
      choice = pick;
      if (Math.abs(best) >= 1000) break;
    }
  } catch (e) {
    if (e !== 0) throw e;
  }
  return choice;
}
// Azul hides nothing within a round, so each candidate is played out to the round's scoring with
// every seat taking its best-looking tile, and judged by my lead once the walls are scored.
function playRound(s, tries) {
  const me = s.p,
    engine = engines.azul,
    lead = (b) => {
      const pts = b.done ? b.values : b.players.map((a) => a.score);
      return pts[me] - Math.max(...pts.filter((_, p) => p !== me));
    },
    finishRound = (b) => {
      const round = b.round;
      for (let n = 0; n < 200 && !b.done && b.round === round; n++) {
        const moves = engine(b).moves;
        if (b.done || b.round !== round) break;
        moves.reduce((a, m) => (m.weight > a.weight ? m : a)).run();
      }
      return lead(b);
    };
  const ranked = engine(s)
    .moves.map((m, i) => ({ i, w: m.weight }))
    .sort((a, b) => b.w - a.w)
    .slice(0, tries);
  for (const entry of ranked) {
    const copy = structuredClone(s);
    engine(copy).moves[entry.i].run();
    entry.score = finishRound(copy) + entry.w * 0.05;
  }
  return ranked.sort((a, b) => b.score - a.score)[0].i;
}
// Seconds the computer takes to find a set.
export const setPace = {
  Easy: [28, 44],
  Medium: [15, 26],
  Hard: [8, 14],
  Hell: [4, 7],
};
// Easy plays like Medium but now and then makes any legal move; fewer where one slip ruins a game.
const easySlip = { lost: 0.1, lama: 0.15 };
// Tables whose move weights run on a wider scale need wider noise for Medium and Hard to differ.
const noiseScale = { lost: 3 };
// Where Hard's search alone would crush Medium, Hard searches only this share of its moves.
const hardSearch = {
  azul: 0.5, six: 0.5, quarto: 0.5, quixo: 0.75, gobble: 0.7, worms: 0.5,
  "postal-loop": 0.5, "glacier-link": 0.5, "herb-consortium": 0.6, "clockwork-bazaar": 0.6,
  "cloud-kitchen": 0.6, "paper-embassy": 0.5, "tea-train": 0.5, "wind-pearl": 0.5,
  "museum-auction": 0.5, society: 0.5, sale: 0.5, coloretto: 0.75, thanks: 0.6,
};
// Where search is worth far more than the weights (abstract duels, 6 nimmt!, trading, bidding),
// Medium also searches part of its moves so the gap to Hard and Hell is split into steps.
const mediumSearch = {
  santorini: 0.3, quixo: 0.15, gobble: 0.25, six: 0.2, society: 0.2,
  "herb-consortium": 0.2, "clockwork-bazaar": 0.2, "cloud-kitchen": 0.2, "signal-court": 0.6,
  "museum-auction": 0.3,
};
export function selectAction(g) {
  const s = g.board;
  if (s.duel) {
    const [lo, hi] = setPace[g.players[g.turn].level] ?? setPace.Medium,
      ms = Math.min(setLimit, 1000 * (lo + Math.random() * (hi - lo)));
    return { kind: "seal", i: sealCode(s, ms, findSet(s.table)) };
  }
  if (s.p !== g.turn) return { kind: "pass", i: 0 };
  const { moves } = engines[s.id](s),
    level = g.players[s.p].level;
  if (s.id === "go") return { kind: "move", i: goAI(s, level) };
  let m;
  // Hard searches like Hell on a smaller budget, Easy and Medium only on the tables listed above;
  // moves not searched are picked by weight.
  const search =
    Math.random() < ({ Hard: hardSearch[s.id] ?? 1, Hell: 1 }[level] ?? mediumSearch[s.id] ?? 0);
  if (s.id === "lost" && (level === "Hard" || level === "Hell")) {
    // Complete expedition payoffs matter more than short sampled leads.
    const jitter = level === "Hard" ? .6 : .02;
    m = moves.map(m => ({m, value:m.weight + Math.random()*jitter})).sort((a,b)=>b.value-a.value)[0].m;
  } else if (level === "Easy" && Math.random() < (easySlip[s.id] ?? 0.3))
    m = moves[Math.floor(Math.random() * moves.length)];
  else if(s.id==="thegame" && ["Hard","Hell"].includes(level)){
    // Only search this hand. Never inspect the replacement cards or teammates.
    function best(board,list,depth){
      let choice,score=-Infinity;
      for(const [index,move] of list.entries()){
        let value=move.weight;
        if(depth>1 && !move.label.includes("턴 종료")){
          const copy=structuredClone(board);
          engines.thegame(copy).moves[index].run();
          const replies=copy.done?[]:engines.thegame(copy).moves;
          if(copy.done)value+=copy.hands.every(h=>!h.length)?100:-100;
          else value+=.55*(best(copy,replies,depth-1).score-7);
        }
        if(value>score){choice=move;score=value;}
      }
      return {choice,score};
    }
    m=best(s,moves,level==="Hell"?3:2).choice??moves[0];
  }
  else if (search && s.id === "azul")
    m = moves[playRound(s, level === "Hell" ? 30 : 8)];
  else if (search && sampled.includes(s.id))
    m = moves[sample(engines[s.id], s, level === "Hell" ? 320 : 40)];
  else if (search && ["santorini", "quarto", "gobble", "quixo"].includes(s.id)) {
    // Santorini's Hard reads deeper: at four plies Hell still wins nearly every game.
    const depth = { Hard: s.id === "santorini" ? 6 : 4, Hell: 8 }[level] ?? 2;
    m = moves[lookAhead(s, level === "Hell" ? 900 : 220, depth)];
  } else {
    const jitter =
      ({ Easy: 0.85, Medium: 0.85, Hard: 0.25 }[level] ?? 0.015) * (noiseScale[s.id] ?? 1);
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
    s.id !== "go" || s.review ||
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
