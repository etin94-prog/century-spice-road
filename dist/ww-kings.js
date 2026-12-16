import { register, range, neighbors, orth, diag, element, seats } from './ww-core.js';
import { moveBoard, snapTaps } from './ww-paths.js';
const names = {
  K: '玉',
  R: '飛',
  B: '角',
  G: '金',
  S: '銀',
  N: '桂',
  L: '香',
  P: '歩',
  r: '龍',
  b: '馬',
  s: '全',
  n: '圭',
  l: '杏',
  p: 'と',
};
// 한글 표기: the same pieces in Korean, one or two syllables on the wedge.
const hangul = { K: '왕', R: '비', B: '각', G: '금', S: '은', N: '계', L: '향', P: '보', r: '룡', b: '마', s: '성은', n: '성계', l: '성향', p: '토' };
// The light tick of a captured piece laid on the stand.
if (typeof cardAudio !== 'undefined') cardAudio.define?.('komaStand', { use: 'knock', pitch: 7, gain: 0.5 });
const ko = { K: '왕', R: '비차', B: '각', G: '금', S: '은', N: '계마', L: '향차', P: '보' };
// What a long press says about a piece: its Korean name and how it moves.
const told = {
  K: ['왕', '사방 1칸'], R: ['비차', '가로·세로 직선'], B: ['각', '대각선 직선'], G: ['금', '앞·옆·뒤 1칸, 앞 대각 1칸'],
  S: ['은', '앞 1칸과 대각 1칸'], N: ['계마', '앞으로 두 칸 건너 좌우'], L: ['향차', '앞으로 직선'], P: ['보', '앞으로 1칸'],
  r: ['룡(승격 비차)', '직선과 대각 1칸'], b: ['마(승격 각)', '대각 직선과 사방 1칸'], s: ['성은(승격 은)', '금처럼 이동'],
  n: ['성계(승격 계마)', '금처럼 이동'], l: ['성향(승격 향차)', '금처럼 이동'], p: ['토(승격 보)', '금처럼 이동'],
};
const labelKey = 'ww-shogi-hangul-v1';
function readLabels() {
  try {
    return localStorage.getItem(labelKey) === '1';
  } catch {
    return false;
  }
}
// ---------- Search ----------
// Codes 1..14 for ' KRBGSNLPrbsnlp'; the first player's pieces are positive, the second's negative.
// Pseudo-legal moves; a move that leaves the king en prise is answered by its capture (MATE).
const letters = ' KRBGSNLPrbsnlp',
  value = [0, 0, 1000, 800, 550, 500, 350, 300, 100, 1250, 1050, 550, 550, 550, 550],
  inHand = [0, 0, 1100, 900, 620, 570, 400, 350, 115],
  unpromote = [0, 1, 2, 3, 4, 5, 6, 7, 8, 2, 3, 5, 6, 7, 8],
  promoteTo = [0, 0, 9, 10, 0, 11, 12, 13, 14],
  MATE = 1e6,
  clock = () => (typeof performance === 'undefined' ? Date.now() : performance.now());
const golds = [[0, -1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1]],
  stepsUp = [[], [...orth, ...diag], [], [], golds, [[0, -1], ...diag], [[1, -2], [-1, -2]], [], [[0, -1]], diag, orth, golds, golds, golds, golds],
  raysUp = [[], [], orth, diag, [], [], [], [[0, -1]], [], orth, diag, [], [], [], []];
const turn = (list) => list.map(([x, y]) => [x, -y]),
  steps = [stepsUp, stepsUp.map(turn)],
  rays = [raysUp, raysUp.map(turn)];
// Zobrist keys for the transposition table: a piece on a square, a count of a piece in a hand
// and the side to move, as two 32-bit words. The table is made on the first search.
const zob = (() => {
  let s = 0x2545f491;
  const next = () => ((s ^= s << 13), (s ^= s >>> 17), (s ^= s << 5), s | 0),
    table = (len) => Int32Array.from({ length: len }, next);
  return { pa: table(29 * 81), pb: table(29 * 81), ha: table(360), hb: table(360), sa: next(), sb: next() };
})();
const TT = 1 << 18;
let tt = null;
// What a piece adds beside the kings: pressing on the enemy king, guarding its own, moving up.
const press = [0, 0, 12, 12, 18, 18, 8, 8, 10, 14, 14, 18, 18, 18, 18],
  guard = [0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1],
  climb = [0, 0, 0, 0, 1, 2, 1, 0, 2, 0, 0, 0, 0, 0, 0];
// board: [{ r, p } | null], hands: [[letters], [letters]], p: side to move, roots: its legal moves
// (null: every pseudo-legal move, for tests). Iterative deepening alpha-beta with a principal
// variation window, a transposition table, killer and history ordering, late-move reductions and
// a capture quiescence; it stops at `depth` or after `ms`.
// Returns { move (one of roots), score, depth, ms, nodes } or null.
function searchShogi(w, cells, hands, p, roots, { depth = 3, ms = 200, noise = 0, list = false } = {}) {
  const n = w * w,
    zone = w === 5 ? 1 : 3,
    B = new Int8Array(n),
    H = [new Int8Array(9), new Int8Array(9)],
    started = clock(),
    stop = started + ms;
  cells.forEach((v, i) => v && (B[i] = (v.p ? -1 : 1) * letters.indexOf(v.r)));
  hands.forEach((h, q) => h.forEach((r) => H[q][letters.indexOf(r)]++));
  let nodes = 0,
    out = false,
    // The position's hash, kept up to date by make(); unmake() leaves it to the caller to put back.
    ha = 0,
    hb = 0;
  const flip = (v, sq) => {
      const k = (v + 14) * 81 + sq;
      ha ^= zob.pa[k];
      hb ^= zob.pb[k];
    },
    held = (q, c) => {
      const k = (q * 9 + c) * 20 + H[q][c];
      ha ^= zob.ha[k];
      hb ^= zob.hb[k];
    };
  for (let i = 0; i < n; i++) if (B[i]) flip(B[i], i);
  for (const q of [0, 1]) for (let c = 2; c <= 8; c++) held(q, c);
  if (p) (ha ^= zob.sa), (hb ^= zob.sb);
  // The two board sizes share the table, so the size is part of the key.
  hb ^= w * 0x9e3779b1;
  const depthOf = (j, q) => (q ? w - 1 - Math.floor(j / w) : Math.floor(j / w)),
    dead = (c, d) => (d === 0 && (c === 7 || c === 8)) || (c === 6 && d < 2),
    mine = (v, q) => (q ? v < 0 : v > 0);
  function gen(q, capturesOnly) {
    const list = [];
    const add = (i, j, c, t) => {
      const d = depthOf(j, q);
      if (!dead(c, d)) list.push({ from: i, to: j, code: c, promote: false, cap: t });
      if (promoteTo[c] && (depthOf(i, q) < zone || d < zone)) list.push({ from: i, to: j, code: c, promote: true, cap: t });
    };
    for (let i = 0; i < n; i++) {
      const v = B[i];
      if (!v || !mine(v, q)) continue;
      const c = q ? -v : v,
        x = i % w,
        y = (i - x) / w;
      for (const [dx, dy] of steps[q][c]) {
        const X = x + dx,
          Y = y + dy;
        if (X < 0 || Y < 0 || X >= w || Y >= w) continue;
        const j = Y * w + X,
          t = B[j];
        if ((t && mine(t, q)) || (capturesOnly && !t)) continue;
        add(i, j, c, t);
      }
      for (const [dx, dy] of rays[q][c])
        for (let X = x + dx, Y = y + dy; X >= 0 && Y >= 0 && X < w && Y < w; X += dx, Y += dy) {
          const j = Y * w + X,
            t = B[j];
          if (t && mine(t, q)) break;
          if (t || !capturesOnly) add(i, j, c, t);
          if (t) break;
        }
    }
    if (capturesOnly) return list;
    const files = new Uint8Array(w);
    for (let i = 0; i < n; i++) if (B[i] === (q ? -8 : 8)) files[i % w] = 1;
    for (let c = 2; c <= 8; c++) {
      if (!H[q][c]) continue;
      for (let j = 0; j < n; j++)
        if (!B[j] && !dead(c, depthOf(j, q)) && !(c === 8 && files[j % w])) list.push({ from: -1, to: j, code: c, promote: false, cap: 0 });
    }
    return list;
  }
  if (!roots)
    roots = gen(p, false).map((m) => ({ from: m.from < 0 ? letters[m.code] : m.from, to: m.to, r: letters[m.code], promote: m.promote }));
  // list: only the moves are wanted (the fixtures use it to referee engine matches).
  if (list) return roots;
  if (!roots.length) return null;
  function make(m, q) {
    if (m.from >= 0) {
      flip(B[m.from], m.from);
      B[m.from] = 0;
    } else {
      held(q, m.code);
      H[q][m.code]--;
      held(q, m.code);
    }
    if (m.cap) {
      const u = unpromote[Math.abs(m.cap)];
      flip(m.cap, m.to);
      held(q, u);
      H[q][u]++;
      held(q, u);
    }
    const c = m.promote ? promoteTo[m.code] : m.code;
    B[m.to] = q ? -c : c;
    flip(B[m.to], m.to);
    ha ^= zob.sa;
    hb ^= zob.sb;
  }
  function unmake(m, q) {
    B[m.to] = m.cap;
    if (m.cap) H[q][unpromote[Math.abs(m.cap)]]--;
    if (m.from >= 0) B[m.from] = q ? -m.code : m.code;
    else H[q][m.code]++;
  }
  // Material, then the kings: pieces pressing within two squares of the enemy king, generals
  // beside their own, and the small pieces' way up the board.
  function evaluate(q) {
    let s = 0,
      k0 = -1,
      k1 = -1;
    for (let i = 0; i < n; i++) {
      if (B[i] === 1) k0 = i;
      else if (B[i] === -1) k1 = i;
    }
    const x0 = k0 % w,
      y0 = (k0 - x0) / w,
      x1 = k1 % w,
      y1 = (k1 - x1) / w;
    for (let i = 0; i < n; i++) {
      const v = B[i];
      if (!v || v === 1 || v === -1) continue;
      const x = i % w,
        y = (i - x) / w,
        c = v > 0 ? v : -v,
        // Chebyshev distance to the enemy king and to the piece's own king.
        dx0 = x > x0 ? x - x0 : x0 - x,
        dy0 = y > y0 ? y - y0 : y0 - y,
        dx1 = x > x1 ? x - x1 : x1 - x,
        dy1 = y > y1 ? y - y1 : y1 - y,
        to0 = dx0 > dy0 ? dx0 : dy0,
        to1 = dx1 > dy1 ? dx1 : dy1;
      if (v > 0) {
        s += value[c] + climb[c] * (w - 1 - y);
        if (k1 >= 0 && to1 <= 2) s += press[c] * (3 - to1);
        if (guard[c] && k0 >= 0 && to0 <= 1) s += 28;
      } else {
        s -= value[c] + climb[c] * y;
        if (k0 >= 0 && to0 <= 2) s -= press[c] * (3 - to0);
        if (guard[c] && k1 >= 0 && to1 <= 1) s -= 28;
      }
    }
    for (let c = 2; c <= 8; c++) s += (H[0][c] - H[1][c]) * inHand[c];
    return q ? -s : s;
  }
  const keyOf = (m) => (m.from + 1) | (m.to << 7) | (m.code << 14) | (m.promote ? 1 << 18 : 0),
    killers = new Int32Array(128),
    history = new Int32Array(2 * 15 * 81);
  const rank = (m) =>
    (m.cap ? 10000 + value[Math.abs(m.cap)] * 4 - value[m.code] : 0) + (m.promote ? 3000 : 0) + (m.from < 0 ? -500 : 0);
  // Best first: the table's move, captures by victim, promotions, the killers of this ply, then
  // the quiet moves that cut off most often.
  function order(list, first = 0, ply = -1, q = 0) {
    const k1 = ply >= 0 && ply < 64 ? killers[ply * 2] : 0,
      k2 = ply >= 0 && ply < 64 ? killers[ply * 2 + 1] : 0;
    for (const m of list) {
      const k = (m.k = keyOf(m));
      m.order = k === first ? 1e9 : rank(m) + (m.cap ? 0 : k === k1 ? 2600 : k === k2 ? 2500 : ply >= 0 ? Math.min(2000, history[(q * 15 + m.code) * 81 + m.to]) : 0);
    }
    return list.sort((a, b) => b.order - a.order);
  }
  const takesKing = (list) => list.some((m) => Math.abs(m.cap) === 1);
  function quiesce(alpha, beta, q, qd, ply) {
    if ((++nodes & 511) === 0 && clock() > stop) out = true;
    if (out) return 0;
    const list = gen(q, true);
    if (takesKing(list)) return MATE - ply;
    const stand = evaluate(q);
    if (stand >= beta || qd > 4) return stand;
    if (stand > alpha) alpha = stand;
    for (const m of order(list)) {
      const a = ha,
        b = hb;
      make(m, q);
      const v = -quiesce(-beta, -alpha, 1 - q, qd + 1, ply + 1);
      unmake(m, q);
      ha = a;
      hb = b;
      if (out) return 0;
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  function search(d, alpha, beta, q, ply) {
    if ((++nodes & 511) === 0 && clock() > stop) out = true;
    if (out) return 0;
    if (d <= 0) return quiesce(alpha, beta, q, 0, ply);
    const slot = ha & (TT - 1);
    let first = 0;
    if (tt.a[slot] === ha && tt.b[slot] === hb) {
      first = tt.move[slot];
      const info = tt.info[slot];
      if (info >> 2 >= d) {
        // Mate scores are kept as the distance from the stored node.
        let v = tt.score[slot];
        if (v > MATE - 1000) v -= ply;
        else if (v < -MATE + 1000) v += ply;
        const flag = info & 3;
        if (flag === 1 || (flag === 2 && v >= beta) || (flag === 3 && v <= alpha)) return v;
      }
    }
    const list = gen(q, false);
    if (takesKing(list)) return MATE - ply;
    const floor = alpha;
    let best = -MATE,
      bestKey = 0,
      i = 0;
    for (const m of order(list, first, ply, q)) {
      const a = ha,
        b = hb;
      make(m, q);
      let v;
      if (!i) v = -search(d - 1, -beta, -alpha, 1 - q, ply + 1);
      else {
        // Later quiet moves are first looked at a ply or two shallower, with an empty window.
        const less = d >= 3 && i >= 4 && !m.cap && !m.promote ? (i >= 14 ? 2 : 1) : 0;
        v = -search(d - 1 - less, -alpha - 1, -alpha, 1 - q, ply + 1);
        if (!out && v > alpha && (less || v < beta)) v = -search(d - 1, -beta, -alpha, 1 - q, ply + 1);
      }
      unmake(m, q);
      ha = a;
      hb = b;
      if (out) return 0;
      i++;
      if (v > best) {
        best = v;
        bestKey = m.k;
      }
      if (v > alpha) alpha = v;
      if (alpha >= beta) {
        if (!m.cap && ply < 64) {
          if (killers[ply * 2] !== m.k) {
            killers[ply * 2 + 1] = killers[ply * 2];
            killers[ply * 2] = m.k;
          }
          history[(q * 15 + m.code) * 81 + m.to] += d * d;
        }
        break;
      }
    }
    tt.a[slot] = ha;
    tt.b[slot] = hb;
    tt.move[slot] = bestKey;
    tt.score[slot] = best > MATE - 1000 ? best + ply : best < -MATE + 1000 ? best - ply : best;
    tt.info[slot] = (d << 2) | (best <= floor ? 3 : best >= beta ? 2 : 1);
    return best;
  }
  const root = roots.map((m) => ({
    m,
    from: typeof m.from === 'number' ? m.from : -1,
    to: m.to,
    code: letters.indexOf(m.r),
    promote: m.promote,
    cap: B[m.to],
  }));
  const pack = (r, score, d) => ({ move: r.m, score, depth: d, ms: Math.round(clock() - started), nodes });
  if (noise) {
    let best = root[0],
      top = -Infinity;
    for (const r of root) {
      const a = ha,
        b = hb;
      make(r, p);
      const v = -quiesce(-MATE, MATE, 1 - p, 0, 1) + (Math.random() - 0.5) * noise;
      unmake(r, p);
      ha = a;
      hb = b;
      if (v > top) [best, top] = [r, v];
    }
    return pack(best, Math.round(top), 1);
  }
  // Entries of earlier searches stay: a position searched to depth d is worth the same later.
  if (!tt) tt = { a: new Int32Array(TT), b: new Int32Array(TT), move: new Int32Array(TT), score: new Int32Array(TT), info: new Int16Array(TT) };
  order(root);
  let best = root[0],
    score = 0,
    reached = 0;
  for (let d = 1; d <= depth; d++) {
    let alpha = -MATE - 1,
      found = null,
      i = 0;
    for (const r of root) {
      const a = ha,
        b = hb;
      make(r, p);
      let v = -search(d - 1, i ? -alpha - 1 : -MATE - 1, -alpha, 1 - p, 1);
      if (i && !out && v > alpha) v = -search(d - 1, -MATE - 1, -alpha, 1 - p, 1);
      unmake(r, p);
      ha = a;
      hb = b;
      if (out) break;
      if (v > alpha) [alpha, found] = [v, r];
      i++;
    }
    if (found) [best, score] = [found, alpha];
    if (out) break;
    reached = d;
    root.splice(root.indexOf(best), 1);
    root.unshift(best);
    // Decided, or the next ply would not finish in the time left.
    if (Math.abs(score) > MATE - 100 || clock() - started > ms * 0.6) break;
  }
  return pack(best, score, reached);
}
// Mini shogi is small enough to look deeper in the same time. The two top levels think for up
// to 0.7 s and 1 s (the search runs on the page's own thread). lapse: the share of moves a level
// plays with a quick, noisy glance instead of its own search, so each step up is a climb, not a
// wall (one more ply of exact search wins nearly every game).
const levels = {
  9: { glance: { depth: 2, ms: 120, noise: 60 }, easy: { depth: 2, ms: 150, lapse: 0.5 }, normal: { depth: 4, ms: 300, lapse: 0.45 }, hard: { depth: 8, ms: 700, lapse: 0.35 }, hell: { depth: 16, ms: 1000 } },
  5: { glance: { depth: 1, ms: 120, noise: 80 }, easy: { depth: 2, ms: 120, lapse: 0.5 }, normal: { depth: 4, ms: 200, lapse: 0.35 }, hard: { depth: 8, ms: 500, lapse: 0.25 }, hell: { depth: 20, ms: 1000 } },
};
// A short stand-in for a position in the move log (two 32-bit string hashes).
function shortKey(text) {
  let a = 0x811c9dc5,
    b = 0x1b873593;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b + c, 0x5bd1e995) ^ (b >>> 13);
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
// 연속 왕수 천일수: when a position stands for the fourth time, a side whose every move since
// its first appearance gave check loses. log: [[position, mover, gaveCheck], ...] in play order,
// the last entry being the repeated position. Returns that side (0 or 1) or -1 (a plain draw).
export function perpetualChecker(log) {
  if (!log.length) return -1;
  const first = log.findIndex((e) => e[0] === log.at(-1)[0]),
    cycle = log.slice(first + 1);
  for (const q of [0, 1]) {
    const own = cycle.filter((e) => e[1] === q);
    if (own.length && own.every((e) => e[2])) return q;
  }
  return -1;
}
for (const [id, w] of [
  [17, 9],
  [18, 5],
])
  register(
    id,
    '기물을 선택한 뒤 목적지를 누릅니다. 잡은 기물은 자기 차례에 빈칸에 놓을 수 있습니다. 적진에 들어가거나 나올 때 승격할 수 있고, 상대 왕을 외통수로 만들면 승리합니다. 기물을 길게 누르면 이름과 움직임이 보입니다. 연속 왕수로 네 번 반복하면 왕수를 건 쪽이 집니다.' + (w===5?' 그 외 네 번 반복은 선수 패입니다.':' 그 외 네 번 반복은 무승부입니다. 두 왕 모두 적진 3단 안에 있고 왕수가 아니면 합의로 입옥 판정을 할 수 있습니다. 왕을 제외하고 비차·각행은 5점, 나머지는 1점이며 양쪽 모두 24점 이상이면 무승부입니다.'),
    (ui) => {
      let board = Array(w * w).fill(null),
        hands = [[], []],
        selected = null,
        promos = null,
        last = null,
        korean = readLabels();
      const init = w === 5 ? ['RBSGK', '....P'] : ['LNSGKGSNL', '.R.....B.', 'PPPPPPPPP'];
      init.forEach((line, y) =>
        [...line].forEach((r, x) => {
          if (r === '.') return;
          const j = y * w + x;
          board[j] = { r, p: 1 };
          board[w * w - 1 - j] = { r, p: 0 };
        }),
      );
      let seen = new Map(),
        // Every position reached, with who moved and whether it was check (for perpetual check).
        log = [];
      const face = (r,owner) => (r==='K'&&owner===1&&w===9&&!korean?'王':korean ? hangul[r] : names[r]);
      // Undo and resume keep the whole position: board, stands, the last move and the repetition count.
      const snapshot = () => JSON.parse(JSON.stringify({ board, hands, last, seen: [...seen], log }));
      const restore = (s) => {
        if (!Array.isArray(s.board) || s.board.length !== w * w) throw Error('board');
        board = s.board;
        hands = s.hands;
        last = s.last;
        seen = new Map(s.seen);
        // A game saved before the log existed resumes without it: a repetition is then a draw.
        log = Array.isArray(s.log) ? s.log : [];
        selected = null;
        promos = null;
      };
      ui.undo(snapshot, restore, { auto: false });
      ui.save(snapshot);
      ui.restore(restore);
      function targets(b, i) {
        const { r, p } = b[i],
          f = p ? 1 : -1,
          steps = [],
          rays = [];
        const gold = [
          [0, f],
          [1, f],
          [-1, f],
          [1, 0],
          [-1, 0],
          [0, -f],
        ];
        if (r === 'K') steps.push(...orth, ...diag);
        if ('Gsnlp'.includes(r)) steps.push(...gold);
        if (r === 'S') steps.push([0, f], ...diag);
        if (r === 'P') steps.push([0, f]);
        if (r === 'N') steps.push([1, 2 * f], [-1, 2 * f]);
        if (r === 'L') rays.push([0, f]);
        if ('Rr'.includes(r)) rays.push(...orth);
        if ('Bb'.includes(r)) rays.push(...diag);
        if (r === 'r') steps.push(...diag);
        if (r === 'b') steps.push(...orth);
        const result = neighbors(i, w, w, steps).filter((j) => b[j]?.p !== p);
        for (const dir of rays) {
          let at = i;
          while (true) {
            const [j] = neighbors(at, w, w, [dir]);
            if (j === undefined || b[j]?.p === p) break;
            result.push(j);
            if (b[j]) break;
            at = j;
          }
        }
        return result;
      }
      function inCheck(b, p) {
        const king = b.findIndex((v) => v?.p === p && v.r === 'K');
        return b.some((v, i) => v && v.p !== p && targets(b, i).includes(king));
      }
      function depth(j, p) {
        return p ? w - 1 - Math.floor(j / w) : Math.floor(j / w);
      }
      function dead(r, d) {
        return (d === 0 && 'PL'.includes(r)) || (r === 'N' && d < 2);
      }
      function generate(b, h, p, checkPawnMate = true) {
        const moves = [];
        function add(from, to, r, promote = false) {
          const nb = b.slice(),
            capt = nb[to];
          if (capt?.r === 'K') return;
          if (typeof from === 'number') nb[from] = null;
          nb[to] = { r: promote ? r.toLowerCase() : r, p };
          if (inCheck(nb, p)) return;
          if (
            from === 'P' &&
            checkPawnMate &&
            inCheck(nb, 1 - p) &&
            !generate(nb, h, 1 - p, false).length
          )
            return;
          const worth = { R: 10, B: 8, G: 5, S: 4, N: 3, L: 2, P: 1 };
          moves.push({
            from,
            to,
            r,
            promote,
            weight:
              (capt ? worth[capt.r.toUpperCase()] || 1 : 0) * 5 + (promote ? 2 : 0) + Math.random(),
          });
        }
        b.forEach((v, i) => {
          if (v?.p !== p) return;
          for (const j of targets(b, i)) {
            const d = depth(j, p),
              zone = w === 5 ? 1 : 3;
            if (!dead(v.r, d)) add(i, j, v.r);
            if ('RBSNLP'.includes(v.r) && (depth(i, p) < zone || d < zone)) add(i, j, v.r, true);
          }
        });
        for (const r of new Set(h[p]))
          for (const j of range(w * w)) {
            if (b[j] || dead(r, depth(j, p))) continue;
            if (r === 'P' && b.some((v, i) => i % w === j % w && v?.p === p && v.r === 'P'))
              continue;
            add(r, j, r);
          }
        return moves;
      }
      // clean: the hint's look, which never lapses.
      const think = (p, moves, level, clean = false) => {
        const l = levels[w][level] || levels[w].normal;
        return searchShogi(w, board, hands, p, moves, !clean && l.lapse && Math.random() < l.lapse ? levels[w].glance : l);
      };
      ui.ai((level) => {
        const found = think(ui.turn, generate(board, hands, ui.turn), level);
        if (found && typeof window !== 'undefined') window.wwShogiLast = { ...found, move: undefined };
        return found ? () => play(found.move) : null;
      });
      ui.hint(() => {
        if (promos) return { el: ui.board.querySelector('.shogi-promo .primary'), message: '승격하면 대개 더 강해져요' };
        const found = think(0, generate(board, hands, 0), 'normal', true);
        if (!found) return null;
        const m = found.move,
          drop = typeof m.from !== 'number',
          from = drop ? ui.board.querySelector('.komadai.mine .koma-hand.koma-' + m.from) : ui.cell(m.from);
        return {
          el: [from, ui.cell(m.to)],
          message: (told[m.r]?.[0] || ko[m.r]) + (drop ? ' 놓기' : ' 이동') + (m.promote ? ' · 승격' : '') + ' 추천',
        };
      });
      // A moved or dropped piece starts from where it stood. The delta goes into the cell's own
      // frame: the 가로 view turns the page a quarter, the AI's wedges are turned half way.
      function travel(cell, from) {
        if (!cell || !from) return;
        const to = cell.getBoundingClientRect();
        let x = from.left + from.width / 2 - to.left - to.width / 2,
          y = from.top + from.height / 2 - to.top - to.height / 2;
        if (document.documentElement.classList.contains('card-landscape') && matchMedia('(orientation: portrait)').matches)
          [x, y] = [y, -x];
        if (cell.classList.contains('rotated')) [x, y] = [-x, -y];
        if (Math.abs(x) + Math.abs(y) > 2) ui.fx(cell, 'slide', { x: Math.round(x), y: Math.round(y) });
      }
      function play(m) {
        const p = ui.turn;
        if (ui.mine) ui.checkpoint();
        const drop = typeof m.from !== 'number',
          taken = board[m.to]?.r.toUpperCase(),
          source = (drop
            ? ui.board.querySelector('.komadai.' + (p ? 'theirs' : 'mine') + ' .koma-hand.koma-' + m.from)
            : ui.cell(m.from)
          )?.getBoundingClientRect();
        if (taken) hands[p].push(taken);
        if (!drop) board[m.from] = null;
        else hands[p].splice(hands[p].indexOf(m.from), 1);
        board[m.to] = { r: m.promote ? m.r.toLowerCase() : m.r, p };
        last = { from: m.from, to: m.to };
        selected = null;
        promos = null;
        const key = JSON.stringify([board, hands.map((h) => h.slice().sort()), 1 - p]);
        seen.set(key, (seen.get(key) || 0) + 1);
        const check = inCheck(board, 1 - p);
        log.push([shortKey(key), p, check]);
        // The sharp 'pachi' of a wedge struck on the board, after its short slide. A drop is
        // struck harder; a capture adds the light tick of the piece laid on the stand; a
        // promotion turns the wedge over to its red face.
        ui.sfx('snap', drop ? { pitch: 2, gain: 1.25, delay: 0.05 } : { delay: 0.06 });
        if (taken) ui.sfx('komaStand', { delay: 0.17 });
        if (m.promote) {
          ui.sfx('flip', { delay: 0.14 });
          ui.sfx('crown', { gain: 0.7, delay: 0.2 });
        }
        if (check) ui.sfx('check', { delay: 0.24 });
        if (ui.mine) {
          if (m.promote || check) ui.buzz('heavy');
          else if (taken) ui.buzz('capture');
        } else if (check) ui.buzz('heavy');
        ui.paint(1 - p);
        const cell = ui.cell(m.to);
        travel(cell, source);
        if (taken) {
          ui.fx(cell, 'capture', { delay: 90 });
          const stand = ui.board.querySelector('.komadai.' + (p ? 'theirs' : 'mine') + ' .koma-hand.koma-' + taken);
          ui.fx(stand, 'pop', { delay: 150 });
        }
        if (m.promote) ui.fx(cell, 'glow', { color: '#ff7a5c', delay: 140 });
        if (check) ui.fx(ui.board.querySelector('.board-grid .cell.in-check'), 'glow', { color: '#ff5a3a', delay: 200 });
        if (seen.get(key) >= 4) {
          const checker = perpetualChecker(log);
          const loser = checker >= 0 ? checker : w === 5 ? 0 : -1;
          const why = loser < 0 ? '동일 국면 네 번 · 무승부' :
            (checker >= 0 ? '연속 왕수' : '미니 쇼기 · 동일 국면 네 번 · 선수 패') + ' · ' + seats[1 - loser] + ' 승리';
          ui.victor(loser < 0 ? -1 : 1 - loser);
          document.querySelector('#result').textContent = why;
          ui.status(why);
        }
      }
      // 한글 표기: a small switch on the opponent's stand, kept for next time.
      function labelSwitch(stand) {
        const key = element('button', 'koma-lang', korean ? '한글' : '漢字');
        key.type = 'button';
        key.setAttribute('aria-pressed', String(korean));
        key.setAttribute('aria-label', '한글 표기 ' + (korean ? '끄기' : '켜기'));
        key.onclick = () => {
          korean = !korean;
          try {
            localStorage.setItem(labelKey, korean ? '1' : '0');
          } catch {}
          ui.sfx('tick');
          ui.buzz('tap');
          if (!ui.ended) return ui.paint();
          [...(ui.board.querySelector('.board-grid.shogi')?.children || [])].forEach((cell, i) => {
            const f = cell.querySelector('.koma-face');
            if (f && board[i]) f.textContent = face(board[i].r,board[i].p);
          });
          key.textContent = korean ? '한글' : '漢字';
          key.setAttribute('aria-pressed', String(korean));
        };
        stand.append(key);
      }
      // Each player's captured pieces sit on a stand (komadai) on their own side of the board.
      // Only the side to move gets buttons, so the AI still chooses from the same options.
      function komadai(owner, p, moves) {
        const stand = element(
          'div',
          'row komadai ' + (owner ? 'theirs' : 'mine') + (owner === p && moves.length ? ' to-move' : ''),
        );
        ui.board.append(stand);
        stand.append(element('span', 'komadai-seat', owner ? seats[1] + ' · 후수' : seats[0] + ' · 선수'));
        const kinds = [...new Set(hands[owner])].sort(
          (a, b) => 'RBGSNLP'.indexOf(a) - 'RBGSNLP'.indexOf(b),
        );
        if (!kinds.length) stand.append(element('span', 'komadai-empty', '잡은 기물 없음'));
        for (const r of kinds) {
          const count = hands[owner].filter((x) => x === r).length,
            look = 'koma-hand koma-' + r + (owner ? ' rotated' : '') + (korean ? ' hangul' : ''),
            label = face(r);
          // How many of a kind: a small round badge at the wedge's corner, not under the kanji.
          const badge = () =>
            count > 1 && stand.lastElementChild.append(element('span', 'koma-count', '×' + count));
          if (owner !== p) {
            const piece = ui.button(stand, label, null, look, 0, ko[r] + ' ' + count + '개');
            badge();
            ui.why(
              piece,
              ui.duo ? seats[owner] + ' 차례가 되면 이 기물을 빈칸에 놓을 수 있어요.' : owner ? '상대가 잡아 둔 기물이에요.' : '내 차례가 되면 이 기물을 빈칸에 놓을 수 있어요.',
            );
            continue;
          }
          const list = moves.filter((m) => m.from === r);
          const piece = ui.button(
            stand,
            label,
            list.length && !promos
              ? () => {
                  if (!ui.mine) play(list.reduce((a, b) => (a.weight > b.weight ? a : b)));
                  else {
                    selected = selected === r ? null : r;
                    ui.paint();
                  }
                }
              : null,
            look + (selected === r ? ' selected' : ''),
            list.length ? Math.max(...list.map((m) => m.weight)) : 0,
            ko[r] + ' ' + count + '개 · 놓기',
          );
          badge();
          if(list.length&&ui.mine)piece.addEventListener('table-preview',({detail})=>{
            const grid=ui.board.querySelector('.board-grid');
            detail.marks=list.map(m=>grid?.children[m.to]);detail.message=ko[r]+' 재투입 '+list.length+'곳';
          });
          if (!list.length)
            ui.why(
              piece,
              promos ? '승격 여부를 먼저 고르세요.' : ko[r] + '을(를) 놓을 수 있는 칸이 없어요.',
            );
        }
        if (owner) labelSwitch(stand);
      }
      // A long press on a piece: its Korean name and the squares it reaches (dots), until release.
      // It stops the board's long-press zoom for that square; an empty square still zooms.
      function peekable(grid, cells) {
        let hold = null;
        const clear = () => {
          clearTimeout(hold?.timer);
          hold = null;
        };
        const hide = () => {
          grid.querySelectorAll('.peek, .peeking').forEach((c) => c.classList.remove('peek', 'peeking'));
          grid.querySelector('.koma-peek')?.remove();
        };
        function show(i) {
          const v = board[i];
          if (!v || !grid.isConnected) return;
          hide();
          cells[i].classList.add('peeking');
          for (const j of targets(board, i)) cells[j]?.classList.add('peek');
          const [name, how] = told[v.r],
            card = element('div', 'koma-peek' + (Math.floor(i / w) < w / 2 ? ' low' : ''));
          card.append(element('b', '', (ui.duo ? seats[v.p] + ' ' : v.p ? '상대 ' : '내 ') + name), element('span', '', how));
          grid.append(card);
          ui.sfx('tick', { gain: 0.5 });
          ui.buzz('tap');
        }
        grid.addEventListener('pointerdown', (e) => {
          clear();
          hide();
          const cell = e.target.closest?.('.cell'),
            i = cells.indexOf(cell);
          if (!e.isPrimary || i < 0 || !board[i]) return;
          e.stopPropagation();
          hold = { id: e.pointerId, x: e.clientX, y: e.clientY, i, fired: false };
          hold.timer = setTimeout(() => {
            hold.fired = true;
            show(i);
          }, 420);
        });
        grid.addEventListener('pointermove', (e) => {
          if (hold?.id === e.pointerId && !hold.fired && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 8) clear();
        });
        grid.addEventListener('pointercancel', () => {
          clear();
          hide();
        });
        grid.addEventListener(
          'pointerup',
          (e) => {
            if (hold?.id !== e.pointerId) return;
            const fired = hold.fired;
            clear();
            if (!fired) return;
            // The press was a look, not a move: no tap, no refusal, no snap.
            e.stopPropagation();
            setTimeout(hide, 1600);
            const swallow = (c) => {
              c.preventDefault();
              c.stopPropagation();
            };
            grid.addEventListener('click', swallow, { capture: true, once: true });
            setTimeout(() => grid.removeEventListener('click', swallow, { capture: true }), 600);
          },
          { capture: true },
        );
        grid.addEventListener('contextmenu', (e) => e.preventDefault());
      }
      return () => {
        const p = ui.turn,
          moves = generate(board, hands, p),
          check = inCheck(board, p);
        ui.score(check && moves.length ? '왕수!' : (w === 5 ? '5 × 5' : '9 × 9') + ' · ' + (p ? '후수' : '선수'));
        komadai(1, p, moves);
        moveBoard(
          ui,
          board.map((v) => (v ? face(v.r,v.p) : '')),
          w,
          promos ? [] : moves,
          selected,
          (v) => (selected = v),
          (m) => {
            const choices = moves.filter((a) => a.from === m.from && a.to === m.to);
            if (ui.mine && choices.length > 1) {
              promos = choices;
              // A short rising call: the choice opens over the board, the board stays put.
              ui.seq('tick', 2, { step: 0.07, rise: 5 });
              ui.buzz('tap');
              ui.paint();
            } else play(m);
          },
          'shogi' + (korean ? ' hangul' : ''),
          (i) =>
            board[i]
              ? 'engraved koma-' +
                board[i].r.toUpperCase() +
                (board[i].r === board[i].r.toLowerCase() ? ' promoted' : '') +
                (board[i].p === 1 ? ' rotated' : '') +
                (korean && hangul[board[i].r].length > 1 ? ' two' : '')
              : 'empty',
        );
        const grid = [...ui.board.querySelectorAll('.board-grid.shogi')].pop(),
          cells = [...grid.children],
          sources = new Set(moves.map((m) => m.from));
        // Small squares: a tap that just misses a marked square, on a square that cannot act, still lands.
        snapTaps(grid, () => false, 22, true);
        peekable(grid, cells);
        // Drop mode marks most empty squares, so its dots are lighter (see ww-fit-chess.css).
        if (typeof selected === 'string') grid.classList.add('dropping');
        if (last) {
          if (typeof last.from === 'number') cells[last.from]?.classList.add('last-move');
          cells[last.to]?.classList.add('last-move');
        } else grid.classList.add('no-last-move');
        cells.forEach((cell, i) => {
          const v = board[i],
            kind = v && ko[v.r.toUpperCase()];
          cell.setAttribute(
            'aria-label',
            w - (i % w) + '筋 ' + (Math.floor(i / w) + 1) + '段' +
              (v ? ' ' + (ui.duo ? seats[v.p] + ' ' : v.p ? '상대 ' : '내 ') + kind + (v.r === v.r.toLowerCase() ? '(승격)' : '') : ''),
          );
          if(ui.mine&&!promos)cell.addEventListener('table-preview',({detail})=>{
            const opts=moves.filter(m=>m.from===selected&&m.to===i);
            if(!opts.length){
              const targets=[...new Set(moves.filter(m=>m.from===i).map(m=>m.to))];
              detail.marks=targets.map(j=>cells[j]);detail.message='이동 가능 '+targets.length+'곳';return
            }
            detail.message=opts.map(m=>{
              const b=board.slice(),h=hands.map(a=>a.slice());
              if(b[i])h[p].push(b[i].r.toUpperCase());
              if(typeof m.from==='number')b[m.from]=null;else h[p].splice(h[p].indexOf(m.from),1);
              b[i]={r:m.promote?m.r.toLowerCase():m.r,p};
              const n=1+(seen.get(JSON.stringify([b,h.map(a=>a.sort()),1-p]))||0);
              return (m.promote?'승격 ':'')+face(b[i].r)+(n>=3?' · 동일 국면 '+n+'회'+(w===5?' (4회 시 연속 왕수 외 선수 패)':''):'');
            }).join(' / ');
          });
          if (v?.r === 'K' && v.p === p && check) cell.classList.add('in-check');
          // The kanji rides in its own box so it can slide with the wedge (::before).
          if (v) cell.replaceChildren(element('span', 'koma-face', cell.textContent));
          if (promos) return void ui.why(cell, '판 위에 뜬 승격 버튼을 먼저 고르세요.');
          if (cell.matches('button')) return;
          if (v && v.p !== p)
            ui.why(
              cell,
              selected !== null
                ? '그 기물은 지금 잡을 수 없어요. 표시된 칸을 고르세요.'
                : ui.duo
                  ? '지금은 ' + seats[p] + ' 차례예요. ' + (p ? '위쪽' : '아래쪽') + ' 기물을 골라 주세요.'
                  : '상대 기물이에요. 아래쪽 내 기물을 골라 주세요.',
            );
          else if (v && !sources.has(i))
            ui.why(
              cell,
              check ? '왕수예요! 왕을 지키는 수만 둘 수 있어요.' : kind + '은(는) 지금 움직일 수 있는 칸이 없어요.',
            );
          else if (!v && selected === null)
            ui.why(
              cell,
              check ? '왕수예요! 왕을 지킬 기물을 먼저 고르세요.' : '먼저 움직일 기물이나 잡은 기물을 고르세요.',
            );
        });
        komadai(0, p, moves);
        if (w===9 && moves.length && !ui.ended && !check && !inCheck(board,1-p) &&
          [0,1].every(q=>board.some((v,i)=>v?.p===q && v.r==='K' && depth(i,q)<3))) {
          const pts=[0,1].map(q=>hands[q].concat(board.filter(v=>v?.p===q).map(v=>v.r))
            .reduce((n,r)=>n+(r==='K'?0:'RB'.includes(r.toUpperCase())?5:1),0));
          const row=ui.row();
          const result=pts[0]>=24 && pts[1]>=24 ? -1 : pts[0]>pts[1]?0:1;
          const title='입옥 점수 '+pts.join(' 대 ')+' · '+(result<0?'무승부':seats[result]+' 승리');
          if (ui.mine) ui.button(row,'입옥 판정 · '+pts.join(' 대 '),()=>{
            if(!window.confirm(title+'로 대국을 끝낼까요?'+(ui.duo?' 두 분 모두 동의해야 합니다.':'')))return;
            ui.victor(result);ui.status(title);
            document.querySelector('#result').textContent=title;
          },'opt-key',-1e9);
        }
        if (typeof selected === 'string' && !promos && ui.mine)
          ui.status((check ? '왕수! ' : '') + face(selected) + '(' + ko[selected] + ') · 놓을 빈칸을 고르세요');
        if (promos) {
          // The square the piece lands on stays marked while the choice is open.
          cells[promos[0].to]?.classList.add('target');
          ui.status('승격할까요?');
          // The choice floats over the board's lower part, so nothing moves under the thumb.
          const row = element('div', 'row shogi-promo');
          grid.append(row);
          for (const m of promos)
            ui.button(
              row,
              (m.promote ? '승격 · ' : '그대로 · ') + face(m.promote ? m.r.toLowerCase() : m.r),
              () => play(m),
              m.promote ? 'primary' : '',
            );
        } else if (ui.mine && typeof selected === 'number' && board[selected]) {
          const r = board[selected].r;
          ui.status((check ? '왕수! ' : '') + face(r) + '(' + (ko[r] || ko[r.toUpperCase()] + '·승격') + ') · 표시된 칸으로 이동');
        } else if (ui.mine && check && typeof selected !== 'string') ui.status('왕수! 왕을 지키세요');
        else if (ui.duo && selected === null) ui.status(seats[p] + (p ? '(후수)' : '(선수)') + ' 차례 · 기물을 고르세요');
        if (!moves.length) {
          ui.victor(1 - p);
          const result = document.querySelector('#result');
          result.textContent = (check ? '외통수' : '둘 수 있는 수 없음') + ' · ' + result.textContent;
          ui.status(result.textContent);
        }
      };
    },
  );
export { searchShogi };
