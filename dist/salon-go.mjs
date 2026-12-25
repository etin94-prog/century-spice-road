import { seq, screen, tile, finish } from "./salon-core.mjs";
export const KOMI = 7.5; // 면적 계가(중국·AGA) 표준 덤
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
// color 돌 중 상대 세력 안에서 두 눈을 못 만드는 무리를 사석 후보로 고른다. 애매하면 살아 있다고 본다.
export function deadStones(b, color) {
  const foe = 3 - color, seen = new Set(), out = [];
  for (const i of points) {
    if (b[i] !== color || seen.has(i)) continue;
    const region = [i], inR = new Set(region);
    for (const p of region) for (const j of near[p]) if (b[j] !== foe && !inR.has(j)) { inR.add(j); region.push(j); }
    for (const p of region) if (b[p] === color) seen.add(p);
    const stones = region.filter((p) => b[p] === color), empty = region.filter((p) => !b[p]);
    // 좁은 공간이거나, 상대 집 안에 돌이 소수만 들어간 경우만 본다. 넓은 공간을 반 이상 차지한 무리는 판단하지 않는다.
    if (region.length > 30 || (empty.length > 6 && stones.length * 2 > empty.length)) continue;
    const eyes = new Set(), eyeSeen = new Set();
    for (const e of empty) {
      if (eyeSeen.has(e)) continue;
      const comp = [e]; eyeSeen.add(e); let pure = true;
      for (const p of comp) for (const j of near[p]) { if (!b[j]) { if (!eyeSeen.has(j)) { eyeSeen.add(j); comp.push(j); } } else if (b[j] !== color) pure = false; }
      if (pure && comp.length) eyes.add(e);
    }
    if (eyes.size >= 2) continue;
    // 둘러싼 상대 무리가 먼저 잡힐 수 있으면(수상전) 판단하지 않는다.
    const chainLibs = Math.min(...stones.map((p) => group(b, p).libs.size));
    const weakFoe = [...new Set(stones.flatMap((p) => near[p]).filter((j) => b[j] === foe))].some((j) => group(b, j).libs.size <= Math.max(2, chainLibs));
    if (weakFoe) continue;
    out.push(...stones);
  }
  return out;
}
export function area(b) {
  const totals = [0, KOMI],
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
  if (s.review) {
    const dead=new Set(s.review.dead);
    const totals=area(s.board.map((x,i)=>dead.has(i)?0:x));
    const v=screen("사석으로 볼 돌을 눌러 무리를 표시하거나 해제하세요. 흑 "+totals[0]+" · 백 "+totals[1]+(s.review.accepted?" · 상대가 동의했습니다.":""));
    v.show("사석 확인 · ×는 제거할 돌",s.board.map((x,i)=>tile(dead.has(i)?"×": ["·","●","○"][x],x===1?3:x===2?4:7)),9);
    let disputed=false;
    for(const i of points)if(s.board[i]){
      const chain=group(s.board,i);
      if(dead.has(i) && s.board[i]===s.p+1)disputed=true;
      v.act(pointName(i),()=>{
        const marking=!dead.has(i),own=s.board[i]===s.p+1;
        for(const j of chain.stones)marking?dead.add(j):dead.delete(j);
        const claims=s.review.claims||[[],[]],rejected=s.review.rejected||[false,false];
        // 상대 돌을 사석으로 표시하면 내 주장, 상대가 주장한 내 돌을 풀면 이의 제기다.
        if(marking&&!own)claims[s.p]=[...new Set([...claims[s.p],...chain.stones])];
        if(!marking&&own&&chain.stones.some(j=>claims[1-s.p].includes(j)))rejected[1-s.p]=true;
        s.review={dead:[...dead],accepted:false,claims,rejected};
      },-20,"사석 표시");
    }
    v.act("대국 재개",()=>{
      const r=s.review;delete s.review;s.passes=0;
      // 사석 주장이 받아들여지지 않아 재개하면, 주장한 쪽이 실제로 따낼 때까지 통과하지 않는다.
      const by=r.rejected?.[s.p]?s.p:r.rejected?.[1-s.p]?1-s.p:null;
      if(by!==null)s.contest={by,stones:r.claims[by],left:30};
    },disputed?20:-10,"차례");
    v.act("계가 동의",()=>{
      if(s.review.accepted){
        for(const i of dead)s.board[i]=0;
        delete s.review;
        finish(s,totals,"사석 합의 · 면적 계가 · 백 덤 "+KOMI+"집");
      }else{s.review.accepted=true;s.p=1-s.p;}
    },10,"차례");
    return v;
  }
  const v = screen(
    "빈 교차점을 눌러 착수하세요. 연속 통과 후 사석을 확인합니다.",
  );
  v.show(
    "9줄 바둑",
    s.board.map((x) => tile(["·", "●", "○"][x], x === 1 ? 3 : x === 2 ? 4 : 7)),
    9,
  );
  const lead=b=>{const t=area(b);return t[s.p]-t[1-s.p]};
  const estimatePass=Boolean(s.passes || s.board.filter(Boolean).length>=45);
  const margin=estimatePass?lead(s.board):0;
  let gain=-Infinity;
  const c=s.contest;
  if(c&&!c.stones.some(j=>s.board[j]===2-c.by))delete s.contest;
  const chasing=s.contest&&s.contest.by===s.p&&s.contest.left>0;
  const targets=chasing?new Set(s.contest.stones.filter(j=>s.board[j]).flatMap(j=>[...group(s.board,j).libs])):null;
  for (const i of points) {
    const a = place(s.board, i, s.p + 1, s.seen);
    if (!a) continue;
    if(chasing&&targets.has(i))a.score+=6;
    if(estimatePass && a.score>0)gain=Math.max(gain,lead(a.b)-margin);
    v.act(
      pointName(i),
      () => {
        s.moves?.push(i);
        s.board = a.b;
        s.seen[key(a.b)] = true;
        s.passes = 0;
        s.ply++;
        if(s.contest&&s.contest.by===s.p)s.contest.left--;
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
      if (s.passes === 2) s.review={dead:[],accepted:false};
    },
    chasing ? -30 : gain<=0 && estimatePass ? 12 : -12,
    "차례",
  );
  return v;
}
export function goAI(s, level) {
  const v = go(s),
    pass = v.moves.length - 1;
  if(s.review){
    // 사석 확인: 내 돌이 잘못 표시됐거나 내 주장이 거부되면 재개, 표시 안 된 상대 사석이 있으면 표시, 아니면 동의.
    const me=s.p+1,dead=new Set(s.review.dead),idx=l=>v.moves.findIndex(m=>m.label===l);
    const mineDead=new Set(deadStones(s.board,me));
    if([...dead].some(i=>s.board[i]===me&&!mineDead.has(i))||s.review.rejected?.[s.p])return idx("대국 재개");
    const missing=deadStones(s.board,3-me).filter(i=>!dead.has(i));
    if(missing.length)return idx(pointName(missing[0]));
    return idx("계가 동의");
  }
  if (!pass || v.moves[pass].weight>0) return pass;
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
