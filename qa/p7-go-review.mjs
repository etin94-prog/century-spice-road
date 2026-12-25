// P7-1: 9줄 바둑 사석 합의·덤 검증. 시나리오별 기대 결과를 확인한다.
import assert from 'node:assert/strict';
import {state} from '../dist/salon-core.mjs';
import {go, goAI, deadStones, area, KOMI} from '../dist/salon-go.mjs';
const P = s => { const b = Array(81).fill(0); s.trim().split('\n').forEach((row, r) => [...row.trim()].forEach((ch, c) => b[r * 9 + c] = ch === 'X' ? 1 : ch === 'O' ? 2 : 0)); return b; };
const run = (s, label) => { const m = go(s).moves.find(m => m.label === label); assert(m, 'move ' + label); m.run(); };
const ai = s => { const v = go(s); const i = goAI(s, 'Hard'); const l = v.moves[i].label; v.moves[i].run(); return l; };
let n = 0; const ok = name => { n++; console.log('ok', n, name); };
assert.equal(KOMI, 7.5); assert.equal(area(Array(81).fill(0))[1], 7.5); ok('덤 7.5');
// 흑 집 안의 백 한 점(눈 없음) = 사석 후보, 흑 무리는 살아 있음
const B1 = P(`
XXXXXXXXX
X...O...X
X.......X
XXXXXXXXX
OOOOOOOOO
O.O.O.O.O
OOOOOOOOO
O.......O
OOOOOOOOO`);
assert.deepEqual(deadStones(B1, 2), [13]); assert.deepEqual(deadStones(B1, 1), []); ok('흑 집 안 백 한 점만 사석 후보');
// 두 눈 무리는 사석이 아님
const B2 = P(`
.X.X.....
XXXX.....
.........
.........
.........
.........
.........
.........
.........`);
assert.deepEqual(deadStones(B2, 1), []); ok('두 눈 무리는 살아 있음');
// 수상전(둘러싼 쪽도 활로 1)은 판단 보류
const B3a = P(`
.OX......
OOX......
XX.......
.........
.........
.........
.........
.........
.........`);
assert.deepEqual(deadStones(B3a, 2).sort((a, b) => a - b), [1, 9, 10]); ok('활로 1개·한 눈 백 무리는 사석 후보');
const B3 = P(`
.OXO.....
OOXO.....
XX.......
.........
.........
.........
.........
.........
.........`);
assert.deepEqual(deadStones(B3, 2), []); ok('애매한 수상전은 사석으로 보지 않음');
// 시나리오 A: 사람(흑)이 아무것도 표시 안 하고 동의 → AI(백)... 반대로 백 사석이 흑 집에 있을 때 사람=백이 표시 없이 동의
{
  const s = state('go', 2); go(s); s.board = B1.slice(); s.p = 1; // 사람=백
  run(s, '통과'); run(s, '통과'); assert(s.review); s.p = 1;
  run(s, '계가 동의'); assert.equal(s.p, 0); // AI(흑) 차례
  const l = ai(s); assert.equal(l, 'E8'); assert(s.review.dead.includes(13)); ok('AI가 표시 안 된 백 사석을 표시(E8)');
  assert.equal(ai(s), '계가 동의'); assert.equal(s.p, 1); ok('AI 표시 후 동의 제안');
  run(s, 'E8'); assert(s.review.rejected[0]); run(s, '계가 동의'); assert.equal(s.p, 0);
  assert.equal(ai(s), '대국 재개'); assert(!s.review); assert.equal(s.contest.by, 0); ok('사람이 AI 주장을 풀고 동의하면 AI가 재개');
  // AI는 따낼 때까지 통과하지 않는다
  let guard = 0; while (s.board[13] && guard++ < 40) { if (s.p === 0) { const l = ai(s); assert.notEqual(l, '통과'); } else run(s, '통과'); }
  assert.equal(s.board[13], 0); ok('재개 후 AI가 백 돌을 실제로 따냄 (' + guard + '수 이내)');
}
// 시나리오 B: 사람(흑)이 살아 있는 백 무리를 사석으로 표시 → AI 재개
{
  const s = state('go', 2); go(s); s.board = B1.slice(); s.board[13] = 0; s.p = 0;
  run(s, '통과'); run(s, '통과'); s.p = 0; run(s, 'A5'); assert(s.review.dead.length > 10); run(s, '계가 동의');
  assert.equal(ai(s), '대국 재개'); ok('산 AI 무리를 사석 표시하면 AI가 재개');
}
// 시나리오 C: 사람(백)이 실제 죽은 자기 돌... AI(흑)의 진짜 사석을 사람이 표시하면 AI가 수락
{
  const B = P(`
OOOOOOOOO
O.......O
O...X...O
O.......O
OOOOOOOOO
XXXXXXXXX
X.X.X.X.X
XXXXXXXXX
X.......X`);
  const s = state('go', 2); go(s); s.board = B; s.p = 1; run(s, '통과'); run(s, '통과'); s.p = 1;
  run(s, 'E7'); run(s, '계가 동의'); assert.equal(s.p, 0); assert.equal(ai(s), '계가 동의'); assert(s.done); ok('AI 진짜 사석 표시는 수락하고 종료');
}
// 시나리오 D: 정상 합의 → 점수에 덤 7.5 반영
{
  const s = state('go', 2); go(s); s.board = B1.slice(); s.p = 0; run(s, '통과'); run(s, '통과'); s.p = 0;
  run(s, 'E8'); run(s, '계가 동의'); assert.equal(ai(s), '계가 동의'); ok('정확한 표시는 AI가 바로 동의');
}
// 무작위 AI 대 AI 끝내기 200판: 무한 반복 없이 종료
let ended = 0;
for (let g = 0; g < 200; g++) {
  const s = state('go', 2); go(s); let t = 0;
  while (t++ < 400) { const v = go(s); if (!v.moves.length) break; const i = goAI(s, g % 2 ? 'Medium' : 'Easy'); v.moves[i].run(); if (s.done) break; }
  if (t < 400) ended++;
}
console.log('AI 대 AI 종료', ended, '/ 200'); assert(ended >= 195); ok('AI 대 AI 200판 종료');
console.log('P7 go review', n, 'checks OK');
