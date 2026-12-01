import { seq, screen, tile, finish } from "./salon-core.mjs";
const N = 9,
  points = seq(81);
const near = points.map((i) =>
  [
    i - 9,
    i + 9,
    ...(i % 9 ? [i - 1] : []),
    ...(i % 9 < 8 ? [i + 1] : []),
  ].filter((j) => j >= 0 && j < 81),
);
const key = (b) => b.join("");
function group(b, i) {
  const stones = [i],
    visited = new Set(stones),
    libs = new Set();
  for (const p of stones)
    for (const j of near[p]) {
      if (!b[j]) libs.add(j);
      else if (b[j] === b[i] && !visited.has(j)) {
        visited.add(j);
        stones.push(j);
      }
    }
  return { stones, libs };
}
function place(board, i, side, seen) {
  if (board[i]) return null;
  const b = board.slice();
  b[i] = side;
  let taken = 0,
    rescued = 0;
  for (const j of near[i])
    if (b[j] === 3 - side) {
      const g = group(b, j);
      if (!g.libs.size) {
        taken += g.stones.length;
        for (const k of g.stones) b[k] = 0;
      }
    }
  const own = group(b, i);
  if (!own.libs.size || seen[key(b)]) return null;
  for (const j of near[i])
    if (board[j] === side && group(board, j).libs.size === 1) rescued++;
  const eye = near[i].every((j) => board[j] === side);
  const c = i % 9,
    r = Math.floor(i / 9),
    edge = Math.min(c, r, 8 - c, 8 - r);
  const threat = near[i].filter(
    (j) => b[j] === 3 - side && group(b, j).libs.size === 1,
  ).length;
  const score =
    taken * 9 +
    rescued * 4 +
    threat * 1.8 +
    (own.libs.size === 1 ? -7 : 0) -
    Number(eye) * 15 +
    Math.min(4, own.libs.size) * 0.35 +
    (edge === 2 ? 1 : edge === 0 ? -1.3 : 0);
  return { i, b, score };
}
export function area(b) {
  const totals = [0, 6.5],
    seen = new Set();
  for (const i of points) {
    if (b[i]) {
      totals[b[i] - 1]++;
      continue;
    }
    if (seen.has(i)) continue;
    const region = [i],
      border = new Set();
    seen.add(i);
    for (const p of region)
      for (const j of near[p]) {
        if (b[j]) border.add(b[j]);
        else if (!seen.has(j)) {
          seen.add(j);
          region.push(j);
        }
      }
    if (border.size === 1) totals[[...border][0] - 1] += region.length;
  }
  return totals;
}
export const pointName = (i) => "ABCDEFGHJ"[i % 9] + (9 - Math.floor(i / 9));
export function go(s) {
  if (!s.board) {
    s.board = Array(81).fill(0);
    s.seen = { [key(s.board)]: true };
    s.passes = 0;
    s.ply = 0;
    s.moves = [];
  }
  const v = screen(
    "빈 교차점을 눌러 착수하세요. 두 번 연속 통과하면 계가합니다.",
  );
  v.show(
    "9줄 바둑",
    s.board.map((x) => tile(["·", "●", "○"][x], x === 1 ? 3 : x === 2 ? 4 : 7)),
    9,
  );
  for (const i of points) {
    const a = place(s.board, i, s.p + 1, s.seen);
    if (!a) continue;
    v.act(
      pointName(i),
      () => {
        s.moves?.push(i);
        s.board = a.b;
        s.seen[key(a.b)] = true;
        s.passes = 0;
        s.ply++;
        s.p = 1 - s.p;
      },
      a.score,
      "착수",
    );
  }
  v.act(
    "통과",
    () => {
      s.moves?.push(-1);
      s.passes++;
      s.ply++;
      s.p = 1 - s.p;
      if (s.passes === 2) finish(s, area(s.board), "면적 계가 · 백 덤 6.5집");
    },
    s.ply > 46 && s.passes ? 3.2 : s.ply > 80 ? 3 : -12,
    "차례",
  );
  return v;
}
export function goAI(s, level) {
  const v = go(s),
    pass = v.moves.length - 1;
  if (!pass) return pass;
  if (level === "Easy")
    return Math.random() < 0.65
      ? Math.floor(Math.random() * pass)
      : v.moves.indexOf(
          v.moves.reduce((a, b) => (a.weight > b.weight ? a : b)),
        );
  const limit = { Medium: 5, Hard: 9, Hell: 16 }[level],
    depth = { Medium: 1, Hard: 2, Hell: 3 }[level];
  const ranked = v.moves
    .map((m, i) => ({ i, value: m.weight + Math.random() * 0.5 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
  // Search alternating tactical replies on public positions. Superko is tracked along each variation.
  const deadline =
    performance.now() + (level === "Hell" ? 850 : level === "Hard" ? 260 : 70);
  function replies(b, side, seen, d) {
    if (!d || performance.now() >= deadline) return 0;
    const moves = points
      .map((i) => place(b, i, side, seen))
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, d > 1 ? 5 : 1);
    return Math.max(
      0,
      ...moves.map(
        (m) =>
          m.score -
          0.7 * replies(m.b, 3 - side, { ...seen, [key(m.b)]: true }, d - 1),
      ),
    );
  }
  for (const m of ranked) {
    if (m.i === pass) continue;
    const clone = structuredClone(s);
    go(clone).moves[m.i].run();
    m.value -= 0.7 * replies(clone.board, clone.p + 1, clone.seen, depth - 1);
  }
  return ranked.sort((a, b) => b.value - a.value)[0].i;
}
