// Wall go (Second 51 games 1 and 2) with 3 and 4 players: AI tables played to the end at every level.
//   node qa/wallgo-multi.mjs [games-per-setting=6]
// Checks that a legal move exists until the end, that every game ends, that scores and the
// ranking agree, that each player's 돌파 is used at most once and removes exactly one wall,
// and that two-player tables keep their preset pieces, alternating turns and no 돌파.
import assert from 'node:assert/strict';
import { newGame, legal, move, computer, instruction, faces } from '../dist/second-engine.js';

const N = Number(process.argv[2] || 6);
const levels = ['Easy', 'Medium', 'Hard', 'Hell'];
const isBreak = m => m.key.includes('/돌파/');
const stats = {};

function play(id, players, level) {
  const s = newGame(id, undefined, level, { players });
  assert.equal(s.players, players);
  assert.deepEqual(s.units, Array.from({ length: players }, () => []), 'empty board');
  assert.equal(s.score.length, players);
  // Snake placement: 1..N then N..1, two pieces each.
  const order = [];
  while (s.setup < players * 2) {
    order.push(s.turn);
    const options = legal(s);
    assert(options.length && options.every(m => /^c\d+$/.test(m.key)), 'placement moves');
    move(s, computer(s, options, level));
  }
  const snake = [...Array(players).keys()];
  assert.deepEqual(order, [...snake, ...snake.slice().reverse()], 'snake order');
  assert(s.units.every(u => u.length === 2), 'two pieces each');
  if (id === 2) for (const u of s.units) { const f = faces(s); assert.equal(f[u[0]].text, '●'); assert.equal(f[u[1]].text, '■'); }
  assert.equal(s.turn, 0, 'seat 0 moves first');
  const breaks = Array(players).fill(0);
  let plies = 0;
  for (; !s.end; plies++) {
    assert(plies < 600, 'game ends');
    const options = legal(s);
    assert(options.length, 'legal move for seat ' + s.turn);
    assert(instruction(s, 0, []).length);
    const p = s.turn;
    if (s.breaks[p]) assert(!options.some(isBreak), 'no second 돌파');
    const m = computer(s, options, level);
    assert(options.includes(m), 'AI picks a legal move');
    const before = s.walls.length;
    move(s, m);
    if (isBreak(m)) {
      breaks[p]++;
      assert.equal(s.walls.length, before, '돌파 removes one wall and adds one');
      assert(s.breaks[p]);
      // The broken wall is gone unless the mover rebuilt that very edge as its new wall.
      const gone = s.lastBreak.join('-'), built = Math.min(...s.lastWall) + '-' + Math.max(...s.lastWall);
      assert(gone === built || !s.walls.includes(gone), 'broken wall gone');
    } else assert.equal(s.walls.length, before + 1, 'one wall per move');
    assert.equal(s.walls.length, s.wallBy.length, 'wall owners tracked');
    assert.equal(new Set(s.walls).size, s.walls.length, 'no duplicate walls');
  }
  assert(breaks.every(b => b <= 1), 'at most one 돌파 each');
  const total = s.score.reduce((a, b) => a + b, 0);
  assert(total <= 49, 'scores add up to at most 49');
  assert.equal(s.ranking.length, players);
  assert.deepEqual([...s.ranking].sort(), [...Array(players).keys()]);
  for (let i = 1; i < players; i++) {
    const [a, b] = [s.ranking[i - 1], s.ranking[i]];
    assert(s.score[a] > s.score[b] || (s.score[a] === s.score[b] && s.largest[a] >= s.largest[b]), 'ranking order');
  }
  const head = s.ranking[0];
  const top = s.ranking.filter(q => s.score[q] === s.score[head] && s.largest[q] === s.largest[head]);
  assert.deepEqual(s.winners, top);
  assert.equal(s.winner, top.length > 1 ? -1 : head);
  assert.equal(s.end, top.includes(0) ? (top.length > 1 ? '무승부' : '승리') : '패배');
  // Territory: every owned square belongs to a region holding only that seat's pieces.
  for (let q = 0; q < players; q++) assert.equal(s.finalOwnership.filter(o => o === q).length, s.score[q]);
  return { plies, breaks: breaks.reduce((a, b) => a + b, 0), winner: s.winner };
}

// Turn rotation is checked on its own: after a move the next seat is the following one unless it cannot move.
function rotation(id, players) {
  const s = newGame(id, undefined, 'Medium', { players });
  while (s.setup < players * 2) move(s, legal(s)[0]);
  for (let k = 0; k < 2 * players && !s.end; k++) {
    const p = s.turn; move(s, computer(s, legal(s), 'Easy'));
    if (!s.end) assert.equal(s.turn, (p + 1) % players, 'turns rotate');
  }
}

for (const id of [1, 2]) for (const players of [3, 4]) {
  rotation(id, players);
  for (const level of levels) {
    const t = performance.now(); let plies = 0, used = 0, ties = 0;
    const wins = Array(players).fill(0);
    for (let g = 0; g < N; g++) { const r = play(id, players, level); plies += r.plies; used += r.breaks; if (r.winner < 0) ties++; else wins[r.winner]++; }
    console.log(`벽바둑${id === 2 ? ' 2' : ''} ${players}인 ${level.padEnd(6)} ${N}판 · 평균 ${(plies / N).toFixed(0)}수 · 돌파 ${used}회 · 1위 ${wins.join('/')} 공동 ${ties} · ${((performance.now() - t) / N).toFixed(0)}ms/판`);
  }
}

// Two players: preset pieces, 0·1·1·0 placement, alternating turns, no 돌파, old result format.
for (const id of [1, 2]) for (let g = 0; g < 4; g++) {
  const s = newGame(id, undefined, 'Medium');
  assert.equal(s.players, undefined);
  assert.deepEqual(s.units, [[8, 40], [12, 36]]);
  const order = [];
  for (let ply = 0; !s.end; ply++) {
    assert(ply < 400);
    const options = legal(s);
    assert(options.length && !options.some(isBreak), 'no 돌파 for two players');
    if (s.setup < 4) order.push(s.turn);
    const p = s.turn, playing = s.setup >= 4; move(s, computer(s, options, 'Medium'));
    if (!s.end && playing) assert.equal(s.turn, 1 - p, 'turns alternate');
  }
  assert.deepEqual(order, [0, 1, 1, 0]);
  assert.equal(s.ranking, undefined);
  assert.equal(s.score.length, 2);
  assert(/대 .*칸 · 최대 영역/.test(s.note));
  if (id === 2) assert(s.units.every(u => faces(s)[u[2]].text === '■' && faces(s)[u[0]].text === '●'));
}
console.log('벽바둑 3·4인 AI 대국과 2인 기존 규칙 확인 완료');
