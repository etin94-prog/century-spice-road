// The difficulty ladder of the first 51's turn-based tables, level against level: the seat at the
// bottom is played by the table's own AI at level A, every other seat by the table at level B, then
// the levels change places (so first-move advantage cancels out). Node only (ww-headless.mjs).
//   node qa/ww-ai-ladder.mjs                      adjacent steps on every table, N games per seating
//   ONLY=4,10 PAIRS=easy:hell,hard:hard N=30 SEATS=3 node qa/ww-ai-ladder.mjs
// How the bottom seat thinks (DRIVER, else the table below):
//   hint   — the table's own 힌트, with ui.level reading A while it thinks (the AI's search for my side)
//   choose — the table's chooser (ui.choose / ui.ai) with A, else pickByLevel(options, A)
// The line per pair: A's share of the points (a win 1, a draw ½) and, for more than two seats,
// A's wins against the fair 1/n; then each seating, the bottom seat's think time and moves.
import { table, core, qa } from './ww-headless.mjs';
const N = Number(process.env.N || 20);
const ids = (process.env.ONLY || '1,2,4,6,7,8,9,10,11,12,13,14,15,17,18,21,24,25').split(',').map(Number);
const pairs = (process.env.PAIRS || 'easy:normal,normal:hard,hard:hell').split(',').map((p) => p.split(':'));
// Tables with a seat count in the 규칙 dialog: the option key; SEATS picks the count.
const seatKey = { 12: 'star-seats', 13: 'ludo-seats' };
// Card tables dealt to four seats against the AI.
const fixedSeats = { 11: 4, 21: 4, 24: 4, 25: 4 };
// The bottom seat's driver where the default (hint when the table has one, else choose) is wrong.
// Dots and boxes: its hint is the 보통 chain rule at every level, the AI's easy and normal are the weights.
// Chess and shogi: the hint is always 보통.
const drivers = { 2: 'choose', 16: 'choose', 17: 'choose', 18: 'choose', ...JSON.parse(process.env.DRIVERS || '{}') };
const any = (list) => list[Math.floor(Math.random() * list.length)];
const quietErr = console.error;

if (!process.env.CHILD) {
  const { execFileSync } = await import('node:child_process');
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const self = (await import('node:url')).fileURLToPath(import.meta.url);
  const all = [];
  for (const id of ids) {
    for (const [a, b] of pairs) {
      const out = path.join(os.tmpdir(), 'ww-ladder-' + process.pid + '-' + id + '-' + a + '-' + b + '.json');
      try {
        execFileSync(process.execPath, [self], {
          env: { ...process.env, CHILD: '1', ONLY: String(id), PAIRS: a + ':' + b, JSON: out },
          stdio: ['ignore', 'inherit', 'inherit'],
        });
        all.push(...JSON.parse(fs.readFileSync(out, 'utf8')));
      } catch (e) {
        console.log(String(id).padStart(2), a + ' vs ' + b, 'failed', e.message.split('\n')[0]);
      }
      fs.rmSync(out, { force: true });
    }
  }
  if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(all, null, 1));
  process.exit(0);
}

// The module's start() gets a ui whose level can be changed for the bottom seat's thinking and
// whose buttons and chooser are remembered.
function wrapper() {
  const ctl = { level: null, opts: [], chooser: null };
  ctl.wrap = (real) =>
    new Proxy(real, {
      get(t, k) {
        if (k === 'level') return ctl.level || t.level;
        if (k === 'button')
          return (parent, label, act, style, weight = 0, desc) => {
            const el = t.button(parent, label, act, style, weight, desc);
            if (act && !t.ended) ctl.opts.push({ el, weight, label: desc || String(label ?? '') });
            return el;
          };
        if (k === 'choose') return (fn) => ((ctl.chooser = typeof fn === 'function' ? fn : null), t.choose(fn));
        if (k === 'ai') return (fn) => ((ctl.chooser = typeof fn === 'function' ? (list, lv) => fn(lv, list) : null), t.ai(fn));
        return Reflect.get(t, k, t);
      },
      set(t, k, v) {
        t[k] = v;
        return true;
      },
    });
  return ctl;
}
const opener = (b) => !b.closest('.ww-optrow, .card-opts');

async function game(id, a, b, seats) {
  const ctl = wrapper();
  const opts = seatKey[id] && seats ? { [seatKey[id]]: seats } : {};
  const t = await table(id, { level: b, opts, wrap: ctl.wrap });
  const mode = drivers[id] || (hasHint(t) ? 'hint' : 'choose');
  let think = 0,
    moves = 0,
    last = null;
  const decide = (list) => {
    // Keys outside the core's options (a log, a guide) stay live on the AI's turn: wait for it.
    if (t.ui.turn !== 0) return null;
    const live = list.filter(opener);
    if (!live.length) return null;
    // Last card: the AI seats call it by themselves; the bottom seat has a key for it.
    // The bottom seat must confirm the rank it picked before choosing another.
    if(id===24){
      const counts=live.filter(el=>el.classList.contains('count-pick'));
      if(counts.length)return counts.at(-1);
    }
    const call = live.find((el) => el.classList.contains('last-call'));
    if (call) return call;
    ctl.opts = ctl.opts.filter((o) => o.el.isConnected);
    const t0 = performance.now();
    ctl.level = a;
    let got = null;
    try {
      if (mode === 'hint') {
        for (const el of qa('#surface .ww-hint')) el.classList.remove('ww-hint');
        try {
          t.ui.hint();
        } catch {}
        const lit = qa('#surface .ww-hint').filter((el) => live.includes(el));
        // A hint may light a piece and its target: the target once the piece is picked up.
        got = lit.find((el) => el !== last && !el.classList.contains('selected')) || lit[0] || null;
      }
      if (!got) {
        // A piece already picked up would only be put down again: its targets are the choice now.
        let mine = ctl.opts.filter((o) => live.includes(o.el));
        if (mine.some((o) => !o.el.classList.contains('selected'))) mine = mine.filter((o) => !o.el.classList.contains('selected'));
        const options = mine.map((o, index) => ({ ...o, index, play: () => o.el.click() }));
        let pick = null;
        try {
          pick = ctl.chooser?.(options, a);
        } catch {}
        if (typeof pick === 'number') pick = options[pick];
        if (typeof pick === 'function') {
          const move = pick;
          got = { click: move };
        } else if (pick && pick.el) got = pick.el;
        else if (pick && typeof pick.click === 'function' && live.includes(pick)) got = pick;
        else {
          const p = options.length ? core.pickByLevel(options, a) : null;
          got = p ? p.el : any(live);
        }
      }
    } finally {
      ctl.level = null;
    }
    think += performance.now() - t0;
    if (process.env.TRACE) console.log('@0', got?.textContent ?? 'fn', '|', qa('#status')[0]?.textContent);
    moves++;
    last = got;
    return got;
  };
  console.error = () => {};
  try {
    t.play(decide, 40000);
  } finally {
    console.error = quietErr;
  }
  const outcome = qa('#result')[0]?.dataset.outcome || 'end';
  return { outcome, think, moves, mode };
}
function hasHint(t) {
  // The dock's 힌트 key is shown only when the table registered a hint.
  return !qa('#wwHint')[0]?.hidden;
}

const id = ids[0],
  [a, b] = pairs[0],
  seats = Number(process.env.SEATS) || fixedSeats[ids[0]] || 0;
const rows = [];
const cellOf = () => ({ win: 0, loss: 0, draw: 0, end: 0, fail: 0, think: 0, moves: 0, mode: '' });
const sides = [
  [a, b],
  [b, a],
];
const cells = [];
for (const [x, y] of sides) {
  const c = cellOf();
  for (let k = 0; k < N; k++) {
    try {
      const r = await game(id, x, y, seats);
      c[r.outcome in c ? r.outcome : 'end']++;
      c.think += r.think;
      c.moves += r.moves;
      c.mode = r.mode;
    } catch (e) {
      c.fail++;
      if (process.env.DEBUG) console.log(id, x, y, e.message);
    }
  }
  cells.push(c);
}
// A's points: as the bottom seat its wins, as the table its seat-0 opponent's losses.
const [c1, c2] = cells;
const n = (c) => c.win + c.loss + c.draw;
const games = n(c1) + n(c2);
const pts = c1.win + c1.draw / 2 + (seats > 2 ? 0 : c2.loss + c2.draw / 2);
const pct = (v, d) => (d ? Math.round((100 * v) / d) + '%' : '-');
const seatLine = (c, x, y) =>
  `${x}@0 vs ${y}: ${c.win}-${c.loss}${c.draw ? '-' + c.draw : ''}${c.fail ? ' 실패' + c.fail : ''} · ${c.moves ? (c.think / c.moves).toFixed(0) : '-'}ms/수 · ${n(c) ? (c.moves / n(c)).toFixed(0) : '-'}수`;
const head = String(id).padStart(2) + (seats ? ' ' + seats + 'p' : '') + ' ' + (a + ' vs ' + b).padEnd(15);
if (seats > 2)
  console.log(head, `${a}@0 승 ${pct(c1.win, n(c1))} · ${b}@0 승 ${pct(c2.win, n(c2))} (공정 ${pct(1, seats)})`, '|', seatLine(c1, a, b), '|', seatLine(c2, b, a), '|', c1.mode);
else console.log(head, `${a} ${pct(pts, games)}`, '|', seatLine(c1, a, b), '|', seatLine(c2, b, a), '|', c1.mode);
rows.push({ id, seats: seats || 2, a, b, cells, share: games ? pts / games : null });
if (process.env.JSON) (await import('node:fs')).writeFileSync(process.env.JSON, JSON.stringify(rows, null, 1));
