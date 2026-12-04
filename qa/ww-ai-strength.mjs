// How strong the computer is on the first 51's turn-based tables: the seat at the bottom is played
// by a stand-in person, the other seats by the table's own AI at each difficulty. Two stand-ins:
//   random — taps any live key (a first-time player who does not know the rules)
//   hint   — follows the table's 힌트 key when it lights something, else taps at random
//            (a player who reads the suggestions; roughly the table's own normal play)
// A sound difficulty ladder: the person's results fall from 쉬움 to 어려움, and random play
// loses far more than it wins. Node only (ww-headless.mjs); N games per cell (env N, default 12).
import { table, qa, tick } from './ww-headless.mjs';
const N = Number(process.env.N || 12);
const ids = (process.env.ONLY || '1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,17,18,19,21,24,25,27,28,29,30').split(',').map(Number);
const levels = (process.env.LEVELS || 'easy,normal,hard').split(',');
const any = (list) => list[Math.floor(Math.random() * list.length)];
const players = {
  random: (list) => any(list.filter((b) => !b.closest('.ww-optrow, .card-opts')) .length ? list.filter((b) => !b.closest('.ww-optrow, .card-opts')) : list),
  hint: (list, t) => {
    const live = list.filter((b) => !b.closest('.ww-optrow, .card-opts'));
    if (!live.length) return any(list);
    for (const el of qa('#surface .ww-hint')) el.classList.remove('ww-hint');
    try { t.ui.hint(); } catch {}
    const lit = qa('#surface .ww-hint').filter((el) => live.includes(el));
    // A hint may light a piece and its target: press the one that can be pressed now.
    return lit.length ? lit[0] : any(live);
  },
};
const quietErr = console.error;
const rows = [];
for (const id of ids) {
  for (const who of Object.keys(players)) {
    const cells = {};
    for (const level of levels) {
      const tally = { win: 0, loss: 0, draw: 0, end: 0, fail: 0 };
      for (let k = 0; k < N; k++) {
        try {
          const t = await table(id, { level });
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
    const line = levels.map((l) => {
      const c = cells[l], n = c.win + c.loss + c.draw;
      return l + ' ' + (n ? Math.round((100 * c.win) / n) + '%' : '-') + (c.draw ? ' (무' + c.draw + ')' : '') + (c.fail ? ' 실패' + c.fail : '');
    }).join(' · ');
    rows.push({ id, who, cells });
    console.log(String(id).padStart(2), who.padEnd(6), line);
  }
}
if (process.env.JSON) (await import('node:fs')).writeFileSync(process.env.JSON, JSON.stringify(rows, null, 1));
