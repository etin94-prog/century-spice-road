// Wall go (Second 51 games 1 and 2): how the four AI levels fare against each other.
//   node qa/wallgo-levels.mjs [games-per-pair=40]
// Each pairing plays half its games from each seat; prints the first level's win rate and the
// average territory margin, plus average think time per move.
import { newGame, legal, move, computer } from '../dist/second-engine.js';

const N = Number(process.argv[2] || 40);
const levels = ['Easy', 'Medium', 'Hard', 'Hell'];
const pairs = [['Easy', 'Easy'], ['Medium', 'Easy'], ['Hard', 'Medium'], ['Hell', 'Hard'], ['Hell', 'Medium']];
const think = Object.fromEntries(levels.map(l => [l, { ms: 0, n: 0 }]));

function play(id, seat0, seat1) {
  const s = newGame(id, undefined, seat0);
  const lv = [seat0, seat1];
  for (let ply = 0; !s.end && ply < 400; ply++) {
    const level = lv[s.turn], t = performance.now();
    const m = computer(s, legal(s), level);
    think[level].ms += performance.now() - t; think[level].n++;
    move(s, m);
  }
  return { winner: s.end === '승리' ? 0 : s.end === '패배' ? 1 : -1, margin: s.score[0] - s.score[1] };
}

for (const id of [1, 2]) {
  console.log(`\n== 벽바둑${id === 2 ? ' 2' : ''} (${N}판씩, 자리 번갈아) ==`);
  for (const [a, b] of pairs) {
    let win = 0, draw = 0, margin = 0;
    for (let g = 0; g < N; g++) {
      const flip = g % 2, r = flip ? play(id, b, a) : play(id, a, b);
      const aSeat = flip ? 1 : 0;
      if (r.winner === aSeat) win++; else if (r.winner === -1) draw++;
      margin += aSeat ? -r.margin : r.margin;
    }
    console.log(`${a.padEnd(6)} vs ${b.padEnd(6)}  ${a} 승률 ${(100 * win / N).toFixed(0)}%  무 ${draw}  평균 칸 차 ${(margin / N).toFixed(1)}`);
  }
}
console.log('\n수당 평균 계산 시간: ' + levels.map(l => `${l} ${(think[l].ms / Math.max(1, think[l].n)).toFixed(1)}ms`).join(' · '));
