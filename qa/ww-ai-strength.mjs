// How strong the computer is on the first 51's turn-based tables: the seat at the bottom is played
// by a stand-in person, the other seats by the table's own AI at each difficulty. Two stand-ins:
//   random — taps any live key (a first-time player who does not know the rules)
//   hint   — follows the table's 힌트 key when it lights something, else taps at random
//            (a player who reads the suggestions; roughly the table's own normal play)
// A sound difficulty ladder: the person's results fall from 쉬움 to 어려움, and random play
// loses far more than it wins. Node only (ww-headless.mjs); N games per cell (env N, default 12),
// each game and level in its own process.
import { table, qa, tick } from './ww-headless.mjs';
const N = Number(process.env.N || 12);
const ids = (process.env.ONLY || '1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,17,18,19,21,24,25,27,28,29,30').split(',').map(Number);
const levels = (process.env.LEVELS || 'easy,normal,hard,hell').split(',');
// SEATS: the seat count of the tables that have one in the 규칙 dialog (Chinese checkers, Ludo).
const seatOpts = Number(process.env.SEATS) ? { 12: { 'star-seats': Number(process.env.SEATS) }, 13: { 'ludo-seats': Number(process.env.SEATS) } } : {};
const any = (list) => list[Math.floor(Math.random() * list.length)];
// Both wait (null: the next timer runs) on the AI's turn, when only keys outside the core's
// options (a log, a guide) are live, and never press the setting rows. A table without a 힌트
// leaves the hint stand-in tapping at random.
const live = (list, t) => (t.ui.turn !== 0 ? [] : list.filter((b) => !b.closest('.ww-optrow, .card-opts')));
const players = {
  random: (list, t) => {
    const keys = live(list, t);
    return keys.length ? any(keys) : null;
  },
  hint: (list, t) => {
    const keys = live(list, t);
    if (!keys.length) return null;
    for (const el of qa('#surface .ww-hint')) el.classList.remove('ww-hint');
    try { t.ui.hint(); } catch {}
    const lit = qa('#surface .ww-hint').filter((el) => keys.includes(el));
    // A hint may light a piece and its target: press the target once the piece is picked up.
    return lit.find((el) => !el.classList.contains('selected')) || lit[0] || any(keys);
  },
};
const quietErr = console.error;
const rows = [];
// One game at one level per process: a long run in one process outgrew the heap (the stand-in
// DOM keeps every finished table), so the parent only starts children and prints their lines.
if (!process.env.CHILD && ids.length * levels.length > 1) {
  const { execFileSync } = await import('node:child_process');
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const all = [];
  for (const id of ids) {
    const parts = {};
    for (const level of levels) {
      const out = path.join(os.tmpdir(), 'ww-ai-' + process.pid + '-' + id + '-' + level + '.json');
      execFileSync(process.execPath, [(await import('node:url')).fileURLToPath(import.meta.url)], {
        env: { ...process.env, CHILD: '1', ONLY: String(id), LEVELS: level, JSON: out },
        stdio: ['ignore', 'ignore', 'inherit'],
      });
      for (const r of JSON.parse(fs.readFileSync(out, 'utf8'))) (parts[r.who] ||= {})[level] = r.cells[level];
      fs.rmSync(out, { force: true });
    }
    for (const who of Object.keys(players)) {
      const cells = parts[who] || {};
      all.push({ id, who, cells });
      console.log(String(id).padStart(2), who.padEnd(6), levels.map((l) => cell(l, cells[l])).join(' · '));
    }
  }
  if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(all, null, 1));
  process.exit(0);
}
function cell(l, c) {
  if (!c) return l + ' -';
  const n = c.win + c.loss + c.draw;
  return l + ' ' + (n ? Math.round((100 * c.win) / n) + '%' : '-') + (c.draw ? ' (무' + c.draw + ')' : '') + (c.fail ? ' 실패' + c.fail : '');
}
for (const id of ids) {
  for (const who of Object.keys(players)) {
    const cells = {};
    for (const level of levels) {
      const tally = { win: 0, loss: 0, draw: 0, end: 0, fail: 0 };
      for (let k = 0; k < N; k++) {
        try {
          const t = await table(id, { level, opts: seatOpts[id] || {} });
          console.error = () => {};
          t.play(players[who], 30000);
          console.error = quietErr;
          const o = qa('#result')[0]?.dataset.outcome || 'end';
          tally[o in tally ? o : 'end']++;
        } catch (e) {
          console.error = quietErr;
          tally.fail++;
          if (process.env.DEBUG) console.log(id, who, level, e.message);
        }
      }
      cells[level] = tally;
    }
    const line = levels.map((l) => cell(l, cells[l])).join(' · ');
    rows.push({ id, who, cells });
    console.log(String(id).padStart(2), who.padEnd(6), line);
  }
}
if (process.env.JSON) (await import('node:fs')).writeFileSync(process.env.JSON, JSON.stringify(rows, null, 1));
