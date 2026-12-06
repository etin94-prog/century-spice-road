// Node fixtures for the world tables' rule options, played through the real runtime on the
// stand-in DOM of ww-headless.mjs (no browser): Ludo 2-4 seats, Chinese checkers 2/3/6 seats,
// Koi-Koi 3/6/12 months and its multipliers, gomoku renju and first move, spider's finished
// suits, the shogi search and perpetual check, 같은 기기 2인, option rows and old saves.
import assert from 'node:assert/strict';
import { table, core, storage, q, qa, tick } from './ww-headless.mjs';
const any = (list) => list[Math.floor(Math.random() * list.length)];
const quiet = console.error;

// ---- Ludo: every seat takes turns, four pawns per seat stay on the table, somebody finishes.
for (const n of [2, 3, 4]) {
  const t = await table(13, { level: 'hard', opts: { 'ludo-seats': n } });
  const turns = new Set(),
    colours = ['jade', 'gold', 'red', 'blue'];
  const used = n === 2 ? ['jade', 'red'] : colours.slice(0, n);
  t.play((list) => {
    turns.add(t.ui.turn);
    for (const c of colours) {
      const count = qa('#surface .ludo-board .' + c + '-pawn').reduce((a, el) => a + (el.dataset.stack ? Number(el.dataset.stack.slice(1)) : 1), 0);
      assert.equal(count, used.includes(c) ? 4 : 0, n + ' seats: ' + c + ' pawns');
    }
    return any(list);
  }, 100000);
  assert.deepEqual([...turns], [0], 'only my seat is played by taps');
  assert.equal(t.score().split('·').length, n, 'one score part per seat');
  assert.match(t.result(), /승리 · 네 말이 모두 완주했어요/);
}

// ---- Chinese checkers: 6 marbles per seat, the hinted line of play reaches a full crossing.
for (const n of [2, 3, 6]) {
  const t = await table(12, { level: 'normal', opts: { 'star-seats': n } });
  assert.equal(qa('#surface .star .cell').filter((c) => !c.matches('.empty') && !c.matches('.void')).length, n * 6, n + ' seats: marbles');
  assert.equal(t.score().split('·').length, n);
  let to = -1;
  t.play(() => {
    if (q('#surface .cell.selected')) return q('#surface .star').children[to];
    t.ui.hint();
    const lit = qa('#surface .ww-hint'),
      hole = lit.find((el) => el.matches('.empty'));
    to = hole.parentElement.children.indexOf(hole);
    return lit.find((el) => el !== hole);
  }, 3000);
  assert.match(t.result(), /승리/);
  assert.match(t.score(), /6\/6/, 'the winner has six marbles home');
}
// A three-seat save from before the seat option loads; under another seat count it is dropped.
{
  let t = await table(12, { opts: { 'star-seats': 3 } });
  t.buttons('.cell.movable')[0]?.click();
  const cells = t.buttons('.cell.target');
  (cells[0] || t.buttons()[0]).click();
  while (t.ui.turn !== 0) tick();
  const saved = JSON.parse(storage.get('ww-save-v1:12'));
  assert(saved?.state?.b, 'a move was saved');
  delete saved.state.n;
  delete saved.state.t;
  const old = JSON.stringify(saved),
    marbles = () => qa('#surface .star .cell').map((c) => c.className.replace(/movable|selected|target|last-move|fx-\S+/g, '').trim() + c.textContent).join('|');
  const before = marbles();
  storage.set('ww-save-v1:12', old);
  t = await table(12, { opts: { 'star-seats': 3 }, keep: true });
  assert.equal(marbles(), before, 'old three-seat save resumes');
  storage.set('ww-save-v1:12', old);
  console.error = () => {};
  t = await table(12, { opts: { 'star-seats': 6 }, keep: true });
  console.error = quiet;
  assert.equal(qa('#surface .star .cell').filter((c) => !c.matches('.empty') && !c.matches('.void')).length, 36, 'a save of another seat count is discarded');
  assert.equal(storage.get('ww-save-v1:12') ?? null, null);
}

// ---- Koi-Koi: multipliers, and a match of 3, 6 or 12 months.
const east = await import('../dist/ww-east.js');
assert.deepEqual([east.koiScore(6, false).points, east.koiScore(7, false).points, east.koiScore(6, true).points, east.koiScore(8, true).points], [6, 14, 12, 32]);
assert.equal(east.yaku([0, 8, 28, 44, 40]), 10, '오광');
for (const span of [3, 6, 12]) {
  const t = await table(19, { level: 'hard', opts: { 'hana-months': span } });
  let rounds = 1,
    sum = [0, 0];
  t.play((list) => {
    list = list.filter((b) => !b.matches('.hana-guide-key'));
    const stop = list.find((b) => /멈추기/.test(b.textContent)),
      next = list.find((b) => /다음 판/.test(b.textContent));
    if (next) rounds++;
    return next || (stop && Math.random() < 0.5 ? stop : any(list));
  }, 60000);
  assert.equal(rounds, span);
  assert.match(t.result(), new RegExp('^' + span + '월 합계 \\d+ : \\d+'));
  assert.match(t.score(), new RegExp('^' + span + '/' + span + '월'));
  void sum;
}
// A stop after the other seat's koi-koi is doubled on the table (the AI's stop, after my call).
{
  let seen = false;
  for (let g = 0; g < 40 && !seen; g++) {
    const t = await table(19, { level: 'hard' });
    let called = false,
      before = [0, 0];
    try {
      t.play((list) => {
        list = list.filter((b) => !b.matches('.hana-guide-key'));
        const summary = q('#surface .hana-summary');
        if (summary && called && /상대 코이코이 ×2/.test(summary.textContent)) {
          const title = summary.querySelector('.hana-prompt-title').textContent,
            base = Number(/(\d+)점 (?:7점 이상 ×2 )?상대 코이코이/.exec(summary.textContent)[1]),
            got = Number(/(\d+)점$/.exec(title)[1]);
          assert.equal(got, base * (base >= 7 ? 4 : 2), title);
          seen = true;
          throw 0;
        }
        if (summary) called = false;
        const koi = list.find((b) => /코이코이/.test(b.textContent));
        if (koi) return (called = true), koi;
        return any(list);
      }, 60000);
    } catch (e) {
      if (e !== 0) throw e;
    }
    void before;
  }
  assert(seen, 'a doubled stop after koi-koi was reached');
}

// ---- Gomoku: renju detection, and the options on the table.
const boards = await import('../dist/ww-boards.js');
{
  const bd = (list) => {
    const b = Array(225).fill(0);
    for (const [x, y, v = 1] of list) b[y * 15 + x] = v;
    return b;
  };
  const banned = (list, x, y) => boards.renjuForbidden(bd(list), 15, 15, y * 15 + x, 1);
  assert.equal(banned([[5, 7], [6, 7], [7, 5], [7, 6]], 7, 7), true, '3-3');
  assert.equal(banned([[5, 7], [6, 7]], 7, 7), false, 'one three');
  assert.equal(banned([[5, 7], [6, 7], [4, 7, 2], [7, 5], [7, 6]], 7, 7), false, 'a closed three does not count');
  assert.equal(banned([[4, 7], [5, 7], [6, 7], [7, 4], [7, 5], [7, 6]], 7, 7), true, '4-4');
  assert.equal(banned([[3, 7], [5, 7], [6, 7], [9, 7]], 7, 7), true, '4-4 on one line');
  assert.equal(banned([[4, 7], [5, 7], [6, 7], [7, 5], [7, 6]], 7, 7), false, '4-3 is allowed');
  assert.equal(banned([[2, 7], [3, 7], [4, 7], [6, 7], [7, 7]], 5, 7), true, 'overline');
  assert.equal(banned([[3, 7], [4, 7], [5, 7], [6, 7], [7, 5], [7, 6]], 7, 7), false, 'five wins');
  // A three whose fourth points are both forbidden (each would be a 4-4) is no live three, so
  // the point that looks like a 3-3 may be played; with one fourth point free it stays a 3-3.
  const walls = [[4, 4], [4, 5], [4, 6], [4, 3, 2], [8, 4], [8, 5], [8, 6], [8, 3, 2]];
  assert.equal(banned([[5, 7], [6, 7], [7, 7], ...walls], 8, 7), true, 'the fourth point is a 4-4');
  assert.equal(banned([[5, 7], [6, 7], [7, 5], [7, 6], ...walls], 7, 7), false, 'a three with no playable fourth point is not live');
  assert.equal(banned([[5, 7], [6, 7], [7, 5], [7, 6], ...walls.slice(0, 4)], 7, 7), true, 'one playable fourth point keeps the three live');
  assert.equal(boards.renjuForbidden(bd([[5, 7], [6, 7], [7, 5], [7, 6], ...walls]), 15, 15, 112, 1, 0), true, 'without the deeper look it is a plain 3-3');
  const probe = bd([[5, 7], [6, 7]]);
  boards.renjuForbidden(probe, 15, 15, 112, 1);
  assert.deepEqual(probe, bd([[5, 7], [6, 7]]), 'the board is left as it was');
}
for (const opts of [{}, { 'gomoku-first': 1 }, { 'gomoku-renju': true }, { 'gomoku-first': 1, 'gomoku-renju': true }]) {
  const t = await table(10, { level: 'easy', opts });
  const aiFirst = opts['gomoku-first'] === 1;
  assert.equal(t.buttons('.cell').length, aiFirst ? 0 : 225, 'who opens');
  assert.match(t.score(), aiFirst ? /나 백 · AI 흑/ : /나 흑 · AI 백/);
  if (aiFirst) {
    tick();
    while (t.ui.turn !== 0) tick();
    assert.equal(qa('#surface .cell.tone1').length, 1, 'the AI opened with a black stone');
  }
  t.play(undefined, 5000);
  assert.match(t.result(), /승리|무승부/);
}
// On the table: black cannot tap a 3-3 point under renju, and the cell says why.
{
  const state = { board: Array(225).fill(0), last: -1, swapped: false, first: 0 };
  for (const [x, y] of [[5, 7], [6, 7], [7, 5], [7, 6]]) state.board[y * 15 + x] = 1;
  for (const [x, y] of [[0, 0], [14, 0], [0, 14], [14, 14]]) state.board[y * 15 + x] = 2;
  for (const renju of [true, false]) {
    storage.clear();
    storage.set('ww-save-v1:10', JSON.stringify({ v: 1, level: 'normal', t: 0, state }));
    const t = await table(10, { opts: { 'gomoku-renju': renju }, keep: true });
    const cell = t.ui.cell(7 * 15 + 7);
    assert.equal(cell.tagName, renju ? 'SPAN' : 'BUTTON');
    assert.equal(cell.classList.contains('forbidden'), renju);
    if (renju) assert.match(cell.dataset.why, /금수/);
    if (renju) assert.match((await import('node:fs')).readFileSync(new URL('../dist/ww-fit-boards.css', import.meta.url), 'utf8'), /\.goban \.cell\.forbidden\.empty::after/);
  }
}

// ---- Spider: a finished run shows its own suit.
{
  const t = await table(51, { level: 'normal', opts: { 'spider-suits': 4 } });
  assert.equal(qa('#surface .sol-set').length, 8);
  assert.equal(qa('#surface .sol-set.done').length, 0);
  const src = (await import('node:fs')).readFileSync(new URL('../dist/ww-puzzles.js', import.meta.url), 'utf8'),
    css = (await import('node:fs')).readFileSync(new URL('../dist/ww-fit-puzzles.css', import.meta.url), 'utf8');
  assert.match(src, /setSuits\[sets\] = suit\(tail\[0\]\.c\)/);
  assert.match(src, /slot\.dataset\.suit = suits\[setSuits\[k\] \?\? 0\]/);
  assert.match(css, /content: "K" attr\(data-suit\)/);
  assert.doesNotMatch(css, /"K♠"/);
}

// ---- Shogi: the search finds a mate in one, stays inside its time, and perpetual check loses.
const kings = await import('../dist/ww-kings.js');
{
  const cells = Array(25).fill(null);
  // Second seat's king in the corner, my gold drops beside it with the rook behind.
  cells[0] = { r: 'K', p: 1 };
  cells[10] = { r: 'R', p: 0 };
  cells[6] = { r: 'S', p: 0 };
  cells[24] = { r: 'K', p: 0 };
  const found = kings.searchShogi(5, cells, [['G'], []], 0, null, { depth: 4, ms: 2000 });
  assert(found.score > 9e5, 'a forced mate is seen: ' + found.score);
  const start = Array(81).fill(null);
  ['LNSGKGSNL', '.R.....B.', 'PPPPPPPPP'].forEach((line, y) =>
    [...line].forEach((r, x) => {
      if (r === '.') return;
      start[y * 9 + x] = { r, p: 1 };
      start[80 - (y * 9 + x)] = { r, p: 0 };
    }));
  const moves = kings.searchShogi(9, start, [[], []], 0, null, { list: true });
  assert.equal(moves.length, 30, 'thirty opening moves');
  for (const [depth, ms] of [[8, 700], [16, 1300]]) {
    const t0 = performance.now(),
      f = kings.searchShogi(9, start, [[], []], 0, null, { depth, ms });
    const took = performance.now() - t0;
    // A shared CI runner can pause the process (JIT, GC, a busy neighbour); the search checks the
    // clock every 512 nodes, so a real overrun shows as a multiple of the budget, not a few hundred ms.
    assert(took < ms * 1.5 + 250, 'the search stops in time: ' + Math.round(took) + ' ms of ' + ms);
    assert(f.depth >= 3 && moves.some((m) => m.from === f.move.from && m.to === f.move.to), 'depth ' + f.depth);
  }
  const log = (list) => list.map(([k, by, check]) => [k, by, check]);
  assert.equal(kings.perpetualChecker(log([['a', 1, false], ['b', 0, true], ['c', 1, false], ['d', 0, true], ['a', 1, false]])), 0, 'the checking side loses');
  assert.equal(kings.perpetualChecker(log([['a', 1, false], ['b', 0, true], ['c', 1, false], ['d', 0, false], ['a', 1, false]])), -1, 'a plain repetition is a draw');
  assert.equal(kings.perpetualChecker([]), -1);
  // A shogi save from before the move log still resumes.
  let t = await table(18, { level: 'easy' });
  const mine = t.buttons('.cell.movable')[0] || t.buttons('.cell')[0];
  mine.click();
  (t.buttons('.cell.target')[0] || t.buttons('.cell')[0]).click();
  for (let n = 0; n < 50 && t.ui.turn !== 0; n++) tick();
  const saved = JSON.parse(storage.get('ww-save-v1:18') || 'null');
  if (saved) {
    delete saved.state.log;
    storage.set('ww-save-v1:18', JSON.stringify(saved));
    t = await table(18, { level: 'easy', keep: true });
    assert.equal(t.ui.inProgress, true, 'an old shogi save resumes');
  }
}

// ---- 같은 기기 2인: both seats tap, no AI timer moves a stone, nothing is counted as a record.
// The arcade tables (36-46) join through addDuo when ww-arcade.js loads; it is not loaded here.
assert.deepEqual([...core.duoGames].filter((id) => id < 36 || id > 46).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35]);
for (const id of [4, 7, 10, 15]) {
  const t = await table(id, { duo: true });
  assert.equal(t.ui.duo, true);
  assert.match(t.status(), /1P/);
  const taps = [0, 0];
  t.play((list) => {
    const cells = list.filter((b) => b.matches('.cell'));
    if (!cells.length) return null;
    taps[t.ui.turn]++;
    return any(cells);
  }, 4000);
  assert(taps[0] > 2 && taps[1] > 2, 'game ' + id + ': both seats tapped ' + taps);
  assert.match(t.result(), /1P 승리|2P 승리|무승부/, 'game ' + id + ': ' + t.result());
  assert.equal(core.readStats(id, 'normal').games, 0, 'no record against the AI');
  assert.doesNotMatch(t.score(), /AI/);
}
// A duo save keeps whose turn it is; it is not loaded into a game against the AI, nor the reverse.
{
  let t = await table(15, { duo: true });
  any(t.buttons('.cell')).click();
  assert.equal(t.ui.turn, 1);
  const saved = JSON.parse(storage.get('ww-save-v1:15'));
  assert.equal(saved.duo, true);
  assert.equal(saved.turn, 1);
  t = await table(15, { duo: true, keep: true });
  assert.equal(t.ui.turn, 1, 'the second seat resumes its turn');
  assert.equal(qa('#surface .cell.occupied').length, 5);
  core.setDuo(15, false);
  t = await table(15, { keep: true });
  assert.equal(qa('#surface .cell.occupied').length, 4, 'a duo save is not resumed against the AI');
  // Undo in a duo game steps back to the seat that moved.
  t = await table(15, { duo: true });
  any(t.buttons('.cell')).click();
  assert.equal(t.ui.undo(), true);
  assert.equal(t.ui.turn, 0);
  assert.equal(qa('#surface .cell.occupied').length, 4);
}
// Against the AI nothing changed: the second seat's cells cannot be tapped.
{
  const t = await table(15);
  assert.equal(t.ui.duo, false);
  any(t.buttons('.cell')).click();
  if (!t.ui.ended && t.ui.turn === 1) assert.equal(t.buttons('.cell').length, 0);
}

// ---- 같은 기기 2인 on the other two-seat boards: every seat's own pieces answer its taps, no
// timer plays a move, the game ends with a seat named and nothing is counted.
const drain = () => {
  for (let n = 0; n < 400 && tick(); n++);
};
const texts = () => qa('#surface .piece').map((el) => el.textContent).join('|');
function duoPlay(t, id, limit = 6000, pick = any) {
  const taps = [0, 0];
  for (let n = 0; n < limit && !t.ui.ended; n++) {
    const list = t.buttons().filter((b) => !b.matches('.opt-key, .koma-lang, .side-key'));
    if (!list.length) {
      if (!tick()) throw Error('duo game ' + id + ' stalled · ' + t.status());
      continue;
    }
    taps[t.ui.turn]++;
    pick(list).click();
    if (t.ui.ended) break;
    // Whatever timers are left only finish animations (or show the result): nobody moves.
    const turn = t.ui.turn,
      before = texts();
    drain();
    if (t.ui.ended) break;
    assert.equal(t.ui.turn, turn, 'game ' + id + ': a timer changed the turn');
    assert.equal(texts(), before, 'game ' + id + ': a timer moved a piece');
  }
  return taps;
}
for (const id of [1, 2, 3, 6, 8, 9, 13, 14]) {
  const t = await table(id, { duo: true });
  assert.equal(t.ui.duo, true);
  assert.doesNotMatch(t.score(), /AI|나 /, 'game ' + id + ' names the seats: ' + t.score());
  const taps = duoPlay(t, id, 30000);
  assert(t.ui.ended, 'game ' + id + ' ended');
  assert(taps[0] > 2 && taps[1] > 2, 'game ' + id + ': both seats tapped ' + taps);
  assert.match(t.result(), /1P 승리|2P 승리|무승부/, 'game ' + id + ': ' + t.result());
  assert.equal(core.readStats(id, 'normal').games, 0, 'game ' + id + ': no record against the AI');
}
// Chinese checkers: two seats whatever 인원 was, each moving its own marbles.
{
  const t = await table(12, { duo: true, opts: { 'star-seats': 6 } });
  const taps = duoPlay(t, 12, 200);
  assert(taps[0] > 20 && taps[1] > 20, 'game 12: both seats tapped ' + taps);
  assert.match(t.score(), /1P.*2P/);
  assert.doesNotMatch(t.score(), /AI/);
}
// The second seat picks a piece and then a spot, like the first: checkers, morris, hare.
{
  let t = await table(8, { duo: true });
  t.buttons('.cell.movable')[0].click();
  t.buttons('.cell.target')[0].click();
  assert.equal(t.ui.turn, 1);
  const own = t.buttons('.cell.movable');
  assert(own.length && own.every((c) => c.matches('.white-stone')), '2P moves the white men');
  own[0].click();
  assert.equal(t.ui.turn, 1, 'a tap on a man only picks it up');
  assert(q('#surface .cell.selected') && t.buttons('.cell.target').length, 'its destinations are marked');
  assert.match(t.status(), /2P\(흰 말\)/);
  t.buttons('.cell.target')[0].click();
  assert.equal(t.ui.turn, 0);
  // Undo steps back to the seat that moved.
  assert.equal(t.ui.undo(), true);
  assert.equal(t.ui.turn, 1);
  // Hare and hounds: 1P has the hounds, 2P the hare, and no side is offered.
  t = await table(9, { duo: true, opts: { 'hare-side': 2 } });
  assert.equal(t.buttons('.opt-key').length, 0);
  assert.match(t.status(), /1P\(사냥개\)/);
  t.buttons('.cell.movable')[0].click();
  t.buttons('.cell.target')[0].click();
  assert.equal(t.ui.turn, 1);
  assert.match(t.status(), /2P\(토끼\)/);
  assert.deepEqual(t.buttons('.cell.movable').map((c) => c.matches('.hare')), [true]);
  // Against the AI the far side still cannot be tapped, and the AI answers by timer.
  t = await table(8);
  t.buttons('.cell.movable')[0].click();
  t.buttons('.cell.target')[0].click();
  assert.equal(t.ui.turn, 1);
  assert.equal(t.buttons('.cell').length, 0);
  while (t.ui.turn !== 0) tick();
  t = await table(1);
  assert.match(t.score(), /^나 0/);
  t.buttons('.pit')[2].click();
  assert.equal(t.ui.turn, 0, 'the third pit ends in my store: one more turn');
}
// Chess: white below for 1P, black for 2P, the board is not turned and no side is offered.
{
  let t = await table(16, { duo: true });
  const grid = () => q('#surface .board-grid.chess'),
    at = (sq) => t.ui.cell((8 - Number(sq[1])) * 8 + sq.charCodeAt(0) - 97),
    move = (from, to) => {
      at(from).click();
      assert(at(to).matches('.target'), from + ' → ' + to + ' is marked');
      at(to).click();
    };
  assert.equal(grid().classList.contains('flipped'), false);
  assert.equal(qa('#surface .side-key').length, 0);
  move('e2', 'e4');
  assert.equal(t.ui.turn, 1);
  drain();
  assert.equal(t.ui.turn, 1, 'no AI reply');
  assert.equal(grid().classList.contains('flipped'), false, 'the board stays as it was for black');
  assert(at('e7').matches('button') && !at('e7').disabled && at('e2') && !at('d2').matches('button:enabled'), 'black men take the taps now');
  assert.match(t.status(), /2P\(흑\)/);
  move('e7', 'e5');
  assert.equal(t.ui.turn, 0);
  assert.equal(t.ui.undo(), true);
  assert.equal(t.ui.turn, 1, 'undo gives the move back to black');
  assert(at('e7').matches('.ebony.man-p'));
  // Black promotes by its own choice.
  storage.set('ww-save-v1:16', JSON.stringify({ v: 1, level: 'normal', t: 0, duo: true, turn: 1, state: { me: 'w', moves: ['a3', 'b5', 'a4', 'bxa4', 'b3', 'axb3', 'Nc3', 'bxc2', 'h3'] } }));
  t = await table(16, { duo: true, keep: true });
  assert.equal(t.ui.turn, 1);
  move('c2', 'd1');
  const choices = t.buttons('.promo-choice');
  assert.equal(choices.length, 4);
  assert(choices.every((c) => c.matches('.ebony')), 'the choice shows black men');
  choices.find((c) => c.matches('.man-n')).click();
  assert(at('d1').matches('.ebony.man-n'));
  assert.equal(t.ui.turn, 0);
  // A fool's mate by 2P: the result names the seat and no record is written.
  t = await table(16, { duo: true });
  for (const [a, b] of [['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']]) move(a, b);
  assert.match(t.result(), /체크메이트 · 2P 승리/);
  assert.equal(core.readStats(16, 'normal').games, 0);
  assert.deepEqual(core.readStats(16, 'normal').records, {});
  // Against the AI my side is still asked, and black is the AI's.
  t = await table(16);
  assert.equal(qa('#surface .side-key').length, 2);
  move('e2', 'e4');
  assert.equal(t.buttons('.cell').length, 0);
}
// Shogi: the second seat drops from its own stand and chooses its own promotion.
for (const id of [17, 18]) {
  const t = await table(id, { duo: true });
  // A picked-up piece is put down on one of its marked squares, so the turns go round.
  const taps = duoPlay(t, id, 120, (list) => any(list.filter((b) => b.matches('.target, .shogi-promo button'))) || any(list));
  assert(taps[0] > 5 && taps[1] > 5, 'shogi ' + id + ': both seats tapped ' + taps);
  assert.equal(core.readStats(id, 'normal').games, 0);
}
{
  const cells = Array(25).fill(null);
  cells[0] = { r: 'K', p: 1 };
  cells[20] = { r: 'K', p: 0 };
  cells[18] = { r: 'S', p: 1 };
  const save = () => storage.set('ww-save-v1:18', JSON.stringify({ v: 1, level: 'normal', t: 0, duo: true, turn: 1, state: { board: cells, hands: [[], ['G']], last: null, seen: [], log: [] } }));
  save();
  let t = await table(18, { duo: true, keep: true });
  assert.equal(t.ui.turn, 1);
  assert.match(t.status(), /2P\(후수\)/);
  const gold = t.buttons('.komadai.theirs .koma-hand.koma-G')[0];
  assert(gold, "2P's stand takes taps");
  gold.click();
  assert.equal(t.ui.turn, 1, 'the piece is only picked up');
  assert(q('#surface .board-grid.shogi').classList.contains('dropping'));
  const spot = t.buttons('.cell.target')[0],
    k = qa('#surface .board-grid.shogi .cell').indexOf(spot);
  spot.click();
  assert.equal(t.ui.turn, 0);
  assert(t.ui.cell(k).matches('.koma-G.rotated'), "the dropped gold is 2P's");
  assert.equal(qa('#surface .komadai.theirs .koma-hand').length, 0);
  drain();
  assert.equal(t.ui.turn, 0);
  save();
  t = await table(18, { duo: true, keep: true });
  t.ui.cell(18).click();
  t.ui.cell(23).click();
  assert.equal(t.ui.turn, 1, 'the promotion is asked first');
  const keys = t.buttons('.shogi-promo button');
  assert.equal(keys.length, 2);
  keys.find((b) => /^승격/.test(b.textContent)).click();
  assert(t.ui.cell(23).matches('.koma-S.promoted.rotated'));
  assert.equal(t.ui.turn, 0);
  assert.equal(t.ui.undo(), true);
  assert.equal(t.ui.turn, 1);
  assert(t.ui.cell(18).matches('.koma-S.rotated') && !t.ui.cell(18).matches('.promoted'));
}

// ---- Hex: 7, 9 or 11 cells a side; the layout variables follow, the AI plays every size.
for (const n of [7, 9, 11]) {
  const t = await table(7, { level: 'easy', opts: { 'hex-size': n } });
  const grid = q('#surface .board-grid.hex');
  assert.equal(qa('#surface .hex .cell').length, n * n);
  assert.deepEqual(['n', 'cols', 'dcols', 'drows'].map((k) => Number(grid.style.getPropertyValue('--hex-' + k))), [n, 3 * n - 1, 2 * n, 2 * n - 1]);
  const last = t.ui.cell(n * n - 1);
  assert.equal(last.style.gridColumn, 3 * n - 2 + ' / span 2', 'the last cell ends on the last half-column');
  assert.equal(Number(last.style.getPropertyValue('--dr')), 2 * n - 1);
  let replies = 0;
  t.play((list) => {
    const cells = list.filter((b) => b.matches('.cell'));
    if (cells.length && qa('#surface .hex .cell.tone2').length) replies++;
    return cells.length ? any(cells) : null;
  }, 4000);
  assert(replies > 2, 'the AI answered on ' + n + '×' + n);
  assert.match(t.result(), /승리/);
  // The winner's stones join its two sides.
  const stones = qa('#surface .hex .cell').map((c) => (c.matches('.tone1') ? 1 : c.matches('.tone2') ? 2 : 0)),
    who = /나 승리/.test(t.result()) ? 1 : 2,
    seen = new Set(),
    queue = [];
  for (let k = 0; k < n; k++) {
    const i = who === 1 ? k : k * n;
    if (stones[i] === who) seen.add(i), queue.push(i);
  }
  let joined = false;
  for (let h = 0; h < queue.length; h++) {
    const i = queue[h],
      x = i % n,
      y = Math.floor(i / n);
    if (who === 1 ? y === n - 1 : x === n - 1) joined = true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]]) {
      const a = x + dx,
        b = y + dy,
        j = b * n + a;
      if (a >= 0 && b >= 0 && a < n && b < n && stones[j] === who && !seen.has(j)) seen.add(j), queue.push(j);
    }
  }
  assert(joined, n + '×' + n + ': the winning chain joins the sides');
}
{
  // A game saved on the 11 board resumes there (the size was not stored then) and is dropped on 7.
  let t = await table(7);
  any(t.buttons('.cell')).click();
  while (t.ui.turn !== 0) tick();
  const saved = storage.get('ww-save-v1:7');
  assert.equal(JSON.parse(saved).state.board.length, 121);
  t = await table(7, { keep: true });
  assert.equal(qa('#surface .hex .cell.occupied').length, 2);
  storage.set('ww-save-v1:7', saved);
  console.error = () => {};
  t = await table(7, { opts: { 'hex-size': 7 }, keep: true });
  console.error = quiet;
  assert.equal(qa('#surface .hex .cell').length, 49);
  assert.equal(qa('#surface .hex .cell.occupied').length, 0);
  assert.equal(storage.get('ww-save-v1:7') ?? null, null);
  const css = (await import('node:fs')).readFileSync(new URL('../dist/ww-fit-boards.css', import.meta.url), 'utf8');
  assert.match(css, /grid-template-columns: repeat\(var\(--hex-cols, 32\)/);
  assert.match(css, /grid-template-columns: repeat\(var\(--hex-dcols, 22\)/);
  assert.doesNotMatch(css, /repeat\((22|21|32),/);
}

// ---- Backgammon: the single game is as it was; a match has the cube, gammons and Crawford.
{
  const bgSave = (state, extra = {}) => storage.set('ww-save-v1:14', JSON.stringify({ v: 1, level: 'normal', t: 0, state, ...extra }));
  const base = (points, more = {}) => ({ points, bar: [0, 0], off: [0, 0], dice: [], rolled: [], trail: [], trailBy: -1, opening: false, opener: '', ...more });
  const m = (more = {}) => ({ goal: 3, tally: [0, 0], cube: 1, owner: -1, offer: -1, crawford: 0, between: null, games: 1, ...more });
  const key = (t, re) => t.buttons().find((b) => re.test(b.textContent));
  // The stand-in DOM drops the bare space between the score's parts.
  const sc = (t) => t.score().replace(/\s*·\s*/g, ' · ');
  // The single game: no cube, no double, one result.
  let t = await table(14);
  let cubes = 0;
  t.play((list) => {
    cubes += qa('#surface .bg-cube, #surface .bg-double').length;
    return any(list);
  }, 60000);
  assert.equal(cubes, 0);
  assert.match(t.result(), /승리 · 열다섯 개를 모두 빼냈어요$/);
  assert.doesNotMatch(sc(t), /매치|큐브/);
  // A whole match against the AI: my seat never doubles and takes every double.
  for (const goal of [3, 5]) {
    t = await table(14, { opts: { 'bg-match': goal } });
    let nexts = 0,
      asked = 0;
    t.play((list) => {
      if (/크로퍼드/.test(sc(t))) assert.equal(qa('#surface .bg-double').length, 0, 'no double in the Crawford game');
      const take = list.find((b) => b.matches('.bg-take')),
        next = list.find((b) => /다음 판/.test(b.textContent));
      if (take) return asked++, take;
      if (next) return nexts++, next;
      return any(list.filter((b) => !b.matches('.bg-double')));
    }, 400000);
    const [, a, b] = /매치 (\d+):(\d+)/.exec(sc(t));
    assert(Math.max(a, b) >= goal && Math.min(a, b) < goal, goal + ' point match: ' + sc(t));
    assert.match(t.result(), new RegExp(goal + '점 매치 ' + a + ':' + b));
    assert.equal(core.readStats(14, 'normal').games, 1, 'one match is one game on the record');
    void nexts, asked;
  }
  // My last checker goes off while the other side has borne off nothing: a gammon, two points.
  const lastOff = (theirs) => {
    const points = Array(24).fill(0);
    points[0] = 1;
    for (const [i, n] of theirs) points[i] = -n;
    return base(points, { off: [14, 0], dice: [1, 2], rolled: [1, 2] });
  };
  bgSave({ ...lastOff([[12, 15]]), m: m() });
  t = await table(14, { opts: { 'bg-match': 3 }, keep: true });
  assert.match(sc(t), /3점 매치 0:0 · 큐브 1$/);
  t.buttons('.move-chip')[0].click();
  assert.equal(t.ui.ended, false);
  assert.match(t.status(), /나 \+2점 · 갬몬 ×2 · 매치 2:0 · 다음 판은 크로퍼드/);
  assert.equal(JSON.parse(storage.get('ww-save-v1:14')).state.m.between.by, 0, 'the finished game is saved');
  // After a reload the result of that game still waits; 다음 판 deals the Crawford game.
  t = await table(14, { opts: { 'bg-match': 3 }, keep: true });
  assert.match(sc(t), /3점 매치 2:0 · 크로퍼드/);
  assert.equal(t.ui.undo(), false, 'nothing to take back between games');
  key(t, /다음 판/).click();
  assert.equal(qa('#surface .point .light-chip, #surface .point .dark-chip').length > 20, true);
  assert.match(sc(t), /완주 나 0 · 상대 0 .*3점 매치 2:0 · 크로퍼드 · 큐브 1$/);
  for (let n = 0; n < 60000 && !t.ui.ended && !key(t, /다음 판/); n++) {
    assert.equal(qa('#surface .bg-double').length, 0, 'the Crawford game has no double');
    const list = t.buttons();
    if (list.length) any(list).click();
    else tick();
  }
  // If the match goes on, the game after Crawford may be doubled again by the trailer.
  if (!t.ui.ended) assert.doesNotMatch(sc(t), /크로퍼드/);
  // The loser still has a checker in my home: a backgammon, three points, the match.
  bgSave({ ...lastOff([[12, 14], [3, 1]]), m: m() });
  t = await table(14, { opts: { 'bg-match': 3 }, keep: true });
  t.buttons('.move-chip')[0].click();
  assert.match(t.result(), /나 승리 · 3점 · 백개몬 ×3 · 3점 매치 3:0/);
  // The cube multiplies: an ordinary win at 2 is two points; a won game at 1 is one.
  bgSave({ ...lastOff([[12, 14]]), off: [14, 1], m: m({ cube: 2, owner: 1 }) });
  t = await table(14, { opts: { 'bg-match': 3 }, keep: true });
  assert.match(sc(t), /큐브 2 AI 1$/);
  t.buttons('.move-chip')[0].click();
  assert.match(t.status(), /나 \+2점 · 열다섯 개를 모두 빼냈어요 · 매치 2:0/);
  // Doubling. Far ahead, my double is dropped: one point. In an even game it is taken, the cube
  // crosses the table and I may not double again.
  const race = (mine, theirs) => {
    const points = Array(24).fill(0);
    for (const [i, n] of mine) points[i] = n;
    for (const [i, n] of theirs) points[i] = -n;
    return base(points);
  };
  bgSave({ ...race([[0, 5], [1, 5], [2, 5]], [[0 + 6, 5], [7, 5], [8, 5]]), m: m() });
  t = await table(14, { opts: { 'bg-match': 3 }, keep: true });
  assert(key(t, /^더블 ×2/), 'the double is offered before the roll');
  key(t, /^더블 ×2/).click();
  assert.equal(t.ui.turn, 1);
  assert.equal(t.buttons().length, 0, 'the answer is the AI\'s');
  while (t.ui.turn !== 0) tick();
  assert.match(t.status(), /나 \+1점 · AI 1이\(가\) 더블을 포기했어요 · 매치 1:0/);
  bgSave({ ...base(Array.from({ length: 24 }, (_, i) => ({ 23: 2, 12: 5, 7: 3, 5: 5, 0: -2, 11: -5, 16: -3, 18: -5 })[i] || 0)), m: m() });
  t = await table(14, { opts: { 'bg-match': 3 }, keep: true });
  key(t, /^더블 ×2/).click();
  while (t.ui.turn !== 0) tick();
  assert.match(t.status(), /AI 1: 더블을 받았어요 · 큐브 2 · 주사위를 굴리세요/);
  assert.match(sc(t), /큐브 2 AI 1$/);
  assert.equal(qa('#surface .bg-double').length, 0, 'the cube is on the other side now');
  assert(q('#surface .bg-cube.theirs'));
  // The AI doubles when it is far ahead before its roll; I may take or drop.
  for (const answer of ['take', 'drop']) {
    bgSave({ ...race([[17, 15]], [[18, 3], [19, 3], [20, 3], [21, 2], [22, 2], [23, 2]]), m: m() });
    t = await table(14, { opts: { 'bg-match': 3 }, keep: true });
    for (let n = 0; n < 200 && !t.buttons('.bg-' + answer).length; n++) {
      const list = t.buttons().filter((b) => !b.matches('.bg-double'));
      if (list.length) any(list).click();
      else tick();
    }
    assert.match(t.status(), /AI 1의 더블 제안 · 받으면 2점 판, 포기하면 1점을 내줘요/);
    assert.equal(t.ui.turn, 0);
    assert.equal(t.buttons().length, 2, 'only the two answers can be pressed');
    t.buttons('.bg-' + answer)[0].click();
    if (answer === 'take') {
      assert.equal(t.ui.turn, 1, 'the AI rolls after my take');
      assert.match(sc(t), /큐브 2 나$/);
      while (t.ui.turn !== 0 && !t.ui.ended) tick();
    } else assert.match(t.status(), /AI 1 \+1점 · 나이\(가\) 더블을 포기했어요 · 매치 0:1/);
  }
  // No double that the doubler does not need: at 2 of 3 after Crawford the leader has no key,
  // the trailer's AI doubles at once.
  bgSave({ ...base(Array.from({ length: 24 }, (_, i) => ({ 23: 2, 12: 5, 7: 3, 5: 5, 0: -2, 11: -5, 16: -3, 18: -5 })[i] || 0)), m: m({ tally: [2, 0], crawford: 2 }) });
  t = await table(14, { opts: { 'bg-match': 3 }, keep: true });
  assert.equal(qa('#surface .bg-double').length, 0);
  for (let n = 0; n < 200 && !t.buttons('.bg-take').length; n++) {
    const list = t.buttons();
    if (list.length) any(list).click();
    else tick();
  }
  assert(t.buttons('.bg-take').length, 'the trailing AI doubles after the Crawford game');
  // Old saves: one from before match play resumes in the single game and is dropped in a match.
  const old = base(Array.from({ length: 24 }, (_, i) => ({ 23: 2, 12: 5, 7: 3, 5: 4, 4: 1, 0: -2, 11: -5, 16: -3, 18: -5 })[i] || 0));
  storage.clear();
  bgSave(old);
  t = await table(14, { keep: true });
  assert.equal(t.ui.inProgress, true);
  assert.equal(q('#surface .point[data-place="5"]').querySelectorAll('.light-chip').length, 1);
  bgSave(old);
  console.error = () => {};
  t = await table(14, { opts: { 'bg-match': 5 }, keep: true });
  console.error = quiet;
  assert.equal(t.ui.inProgress, false);
  assert.equal(storage.get('ww-save-v1:14') ?? null, null);
  // 같은 기기 2인 in a match: either seat offers, the other answers by tap.
  storage.clear();
  bgSave({ ...base(Array.from({ length: 24 }, (_, i) => ({ 23: 2, 12: 5, 7: 3, 5: 5, 0: -2, 11: -5, 16: -3, 18: -5 })[i] || 0)), m: m() }, { duo: true, turn: 1 });
  t = await table(14, { duo: true, opts: { 'bg-match': 3 }, keep: true });
  assert.equal(t.ui.turn, 1);
  key(t, /^더블 ×2/).click();
  assert.equal(t.ui.turn, 0);
  assert.match(t.status(), /2P의 더블 제안/);
  drain();
  assert.equal(t.ui.turn, 0);
  t.buttons('.bg-take')[0].click();
  assert.equal(t.ui.turn, 1);
  assert.match(sc(t), /큐브 2 1P$/);
  key(t, /주사위 굴리기/).click();
  const dark = t.buttons('.point.movable');
  assert(dark.length && dark.every((el) => el.querySelector('.dark-chip')), '2P moves the dark checkers');
}

// ---- The 규칙 dialog rows: every game's own options and the opponent row.
{
  const rows = (id) => core.optionRows(core.games.get(id)).map((r) => r.key + '=' + r.value);
  storage.clear();
  assert.deepEqual(rows(13), ['ludo-seats=2', 'duo:13=false']);
  assert.deepEqual(rows(12), ['star-seats=3', 'duo:12=false']);
  assert.deepEqual(rows(19), ['hana-months=3', 'duo:19=false']);
  assert.deepEqual(rows(10), ['gomoku-first=0', 'gomoku-renju=false', 'duo:10=false']);
  assert.deepEqual(rows(14), ['bg-match=1', 'duo:14=false']);
  assert.deepEqual(rows(7), ['hex-size=11', 'duo:7=false']);
  assert.deepEqual(rows(16), ['duo:16=false']);
  core.writeOption('ludo-seats', 4);
  core.writeOption('star-seats', 5);
  assert.deepEqual(rows(13), ['ludo-seats=4', 'duo:13=false']);
  assert.deepEqual(rows(12), ['star-seats=3', 'duo:12=false'], 'a value that is not offered falls back');
  core.setDuo(13, true);
  assert.deepEqual(rows(13), ['duo:13=true'], 'two people at one device always sit two');
  core.setDuo(13, false);
  core.setDuo(20, true);
  assert.equal(core.getDuo(20), false, 'only the listed games can be duo');
  assert.equal(core.seats.length, 6);
}
console.log('ww-rules: ok');
