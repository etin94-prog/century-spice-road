import { register, range, neighbors, diag, random, shuffle, seats, element } from './ww-core.js';
// The table AIs' search: alpha-beta minimax, deepened one ply at a time until `depth` or the time
// cap (ms) runs out; an unfinished ply is thrown away. rules: moves(s) -> list (empty when over),
// next(s, m) -> new state, value(s, left) -> score for the searching side, mine(s) -> true when
// the searching side is to move (root must be). Among moves within `slack` of the best one a
// random one is played, so a weak level makes small mistakes; with chance `slip` the second or
// third best is played instead (a lapse a person makes). Returns { move, score, depth }.
export function deepen(root, rules, { depth = 4, ms = 200, slack = 0, step = 1, slip = 0 } = {}) {
  const now = () => (typeof performance === 'undefined' ? Date.now() : performance.now()),
    start = now(),
    stop = start + ms;
  let nodes = 0,
    out = false;
  function search(s, d, a, b) {
    if ((++nodes & 63) === 0 && now() > stop) out = true;
    if (out) return 0;
    const list = d > 0 ? rules.moves(s) : null;
    if (!list || !list.length) return rules.value(s, d);
    const max = rules.mine(s);
    let best = max ? -Infinity : Infinity;
    for (const m of list) {
      const v = search(rules.next(s, m), d - 1, a, b);
      if (out) return 0;
      if (max ? v > best : v < best) best = v;
      if (max) a = Math.max(a, best);
      else b = Math.min(b, best);
      if (a >= b) break;
    }
    return best;
  }
  let order = rules.moves(root).map((move) => ({ move, v: 0 }));
  const result = { move: order[0]?.move ?? null, score: 0, depth: 0 };
  if (order.length < 2) return result;
  // step 2 reads only even depths (each side's reply seen), for tables whose odd plies mislead.
  for (let d = step; d <= depth; d += step) {
    let best = -Infinity;
    for (const o of order) {
      o.v = search(rules.next(root, o.move), d - 1, best - slack - 1e-6, Infinity);
      if (out) break;
      best = Math.max(best, o.v);
    }
    if (out) break;
    order.sort((x, y) => y.v - x.v);
    const near = order.filter((o) => o.v >= order[0].v - slack - 1e-9);
    const pick = near[random(near.length)];
    Object.assign(result, { move: pick.move, score: pick.v, depth: d });
    // Decided (a forced win or loss), or the next ply would not finish in time.
    if (Math.abs(order[0].v) >= 1e6 || now() - start > ms * 0.45) break;
  }
  if (slip && result.depth && Math.random() < slip) {
    const o = order[1 + random(Math.min(2, order.length - 1))];
    Object.assign(result, { move: o.move, score: o.v });
  }
  return result;
}
// Search depth and time by difficulty: easy, normal, hard.
export function effort(level, depths, ms = [60, 150, 250]) {
  if(level==='hell')return {depth:depths[2]+2,ms:Math.min(720,ms[2]*2)};
  const k = level === 'easy' ? 0 : level === 'hard' ? 2 : 1;
  return { depth: depths[k], ms: ms[k] };
}
// A small per-game setting kept on this device (side, board size, rule options).
export function setting(key, fallback, allowed) {
  try {
    const v = JSON.parse(localStorage.getItem('ww-opt-' + key));
    return allowed ? (allowed.includes(v) ? v : fallback) : v ?? fallback;
  } catch {
    return fallback;
  }
}
export function remember(key, value) {
  try {
    localStorage.setItem('ww-opt-' + key, JSON.stringify(value));
  } catch {}
}
// A row of option keys shown before the first move (side, board size, a rule): one is pressed.
export function optionRow(ui, label, list, current, choose) {
  // On a TV table the rules are the ones chosen on that screen.
  if (ui.tv) return optionGap(ui);
  const row = ui.row();
  row.classList.add('ww-optrow');
  row.append(element('span', 'optrow-label', label));
  for (const [value, text] of list) {
    const key = ui.button(row, text, value === current ? null : () => choose(value), 'opt-key' + (value === current ? ' on' : ''), -1e9);
    key.setAttribute('aria-pressed', String(value === current));
    if (value === current) ui.why(key, '지금 고른 설정이에요.');
  }
  return row;
}
// After the first move the option row's place stays taken, so the board never shifts under the finger.
export function optionGap(ui) {
  const gap = element('div', 'ww-optrow spent');
  gap.setAttribute('aria-hidden', 'true');
  ui.board.append(gap);
  return gap;
}
// Source/destination selection is shared by movement games. The AI chooses a complete move.
const lineImages = new Map();
function pathsBehind(grid, cols, rows, edges, key) {
  if (!lineImages.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = cols * 40;
    canvas.height = rows * 40;
    const g = canvas.getContext('2d');
    g.strokeStyle = '#765634';
    g.lineWidth = 2.2;
    g.beginPath();
    for (const [i, j] of edges) {
      g.moveTo(((i % cols) + 0.5) * 40, (Math.floor(i / cols) + 0.5) * 40);
      g.lineTo(((j % cols) + 0.5) * 40, (Math.floor(j / cols) + 0.5) * 40);
    }
    g.stroke();
    lineImages.set(key, 'url(' + canvas.toDataURL() + ')');
  }
  grid.style.backgroundImage = lineImages.get(key) + ', var(--maple)';
  grid.style.backgroundSize = '100% 100%, cover';
}
export function moveBoard(ui, cells, w, moves, chosen, setChosen, apply, style = '', extra) {
  const grid = ui.grid(w, 'board-grid ' + style);
  if (style === 'mill') millLines(grid);
  if (style === 'hound') {
    const edges = [];
    cells.forEach((v, i) => {
      if (v === null) return;
      for (const j of neighbors(i, w, 3, [
        [1, 0],
        [0, 1],
        [1, 1],
        [-1, 1],
      ])) {
        if (
          cells[j] !== null &&
          (i % 5 === j % 5 || Math.floor(i / 5) === Math.floor(j / 5) || (i % 2 && j % 2))
        )
          edges.push([i, j]);
      }
    });
    pathsBehind(grid, 5, 3, edges, 'hound');
  }
  cells.forEach((cell, i) => {
    if (cell === null) {
      ui.button(grid, '', null, 'void');
      return;
    }
    const sources = moves.filter((m) => m.from === i);
    const destinations = moves.filter((m) => m.from === chosen && m.to === i);
    let act,
      weight = 0;
    if (!ui.mine && sources.length) {
      const best = sources.reduce((a, b) => ((a.weight || 0) > (b.weight || 0) ? a : b));
      weight = best.weight || 0;
      act = () => apply(best);
    } else if (destinations.length) act = () => apply(destinations[0]);
    else if (sources.length)
      act = () => {
        setChosen(chosen === i ? null : i);
        ui.paint();
      };
    const slot = ui.button(
      grid,
      cell || '',
      act,
      'cell ' +
        (chosen === i ? 'selected ' : '') +
        (destinations.length ? 'target ' : '') +
        (extra?.(i) || '') + (style === 'hound' && cell === '♘' ? ' hare' : '') +
        ({ '●': ' black-stone', '○': ' white-stone', '♕': ' white-king', '♛': style === 'checker' ? ' black-king' : '' }[cell] || ''),
      weight,
      '칸 ' + (i + 1) + (cell ? ' ' + cell : ''),
    );
    if(act&&ui.mine&&['checker','hound','star','mill'].includes(style))slot.addEventListener('table-preview',({detail})=>{
      const opts=destinations.length?destinations:sources;
      const path=destinations[0]?.path;
      detail.marks=[...new Set(path||opts.flatMap(m=>[m.to,m.cap].filter(Number.isInteger)))].map(j=>grid.children[j]);
      const count=opts.length;
      if(style==='checker')detail.message=opts.some(m=>m.cap!=null)?'강제 잡기 · 뛰어넘을 말과 도착 칸':'이동 가능 '+count+'곳';
      if(style==='star')detail.message=path?'연속 점프 '+(path.length-1)+'회 · '+path.map(x=>x+1).join(' → '):'도착 후보 '+count+'곳';
      if(style==='hound')detail.message='토끼는 왼쪽으로 탈출 · 사냥개는 길을 봉쇄';
    });
    if (style === 'star') {
      // Positions are stored on half-columns in the staggered star lattice.
      slot.style.gridColumn = (i % w + 1) + ' / span 2';
      slot.style.gridRow = Math.floor(i / w) + 1;
    }
  });
  return grid;
}
// Fingers are wider than small holes and narrow points. A tap that lands on nothing playable resolves
// to the nearest playable spot within reach (legal destinations first once a piece is picked up).
// A tap well inside an occupied spot is left alone, so a piece that cannot act still says why.
// targetsOnly: only the marked destinations of a picked-up piece attract a tap (chess, shogi), and
// each destination also takes the outer band of a live square beside it, up to a 48px reach.
export function snapTaps(root, occupied = () => false, reach = 22, targetsOnly = false) {
  let down = null;
  root.addEventListener('pointerdown', (e) => {
    down = e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY, el: e.target } : null;
  });
  root.addEventListener('pointerup', (e) => {
    const start = down;
    down = null;
    if (!start || start.id !== e.pointerId || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return;
    const { x, y } = start,
      hit = start.el.closest?.('button, .piece');
    const band = targetsOnly && hit?.matches('button:enabled:not(.target)');
    // A long press that opened the zoom (ww-core marks the cell) is not a tap.
    if ((hit?.matches('button:enabled') && !band) || start.el.closest?.('.zoom-hold')) return;
    // How deep the tap sits inside an occupied spot; a snap has to come closer than that.
    let depth = Infinity;
    if (hit && root.contains(hit) && occupied(hit)) {
      const r = hit.getBoundingClientRect();
      depth = Math.max(0, Math.min(x - r.left, r.right - x, y - r.top, r.bottom - y));
    }
    const live = (sel) => [...root.querySelectorAll(sel)].filter((b) => b.matches('button:enabled'));
    const tiers = targetsOnly
      ? [live('.target')]
      : root.querySelector('.selected') ? [live('.target'), live('button')] : [live('button')];
    for (const tier of tiers) {
      let best = null,
        bestGap = Infinity;
      for (const el of tier) {
        const r = el.getBoundingClientRect(),
          gap = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)),
          // Small spots reach further; a 44px square needs almost no help.
          limit = band
            ? (48 - Math.min(r.width, r.height)) / 2
            : Math.min(reach, Math.max(6, (48 - Math.min(r.width, r.height)) / 1.5 + 4));
        if (gap <= limit && gap < bestGap) {
          best = el;
          bestGap = gap;
        }
      }
      if (best && bestGap < depth) {
        e.stopPropagation();
        best.click();
        // The browser's own click for this touch follows; it must not act a second time.
        const until = performance.now() + 600,
          eat = (ev) => {
            document.removeEventListener('click', eat, true);
            if (ev.isTrusted && performance.now() < until) {
              ev.preventDefault();
              ev.stopImmediatePropagation();
            }
          };
        document.addEventListener('click', eat, true);
        setTimeout(() => document.removeEventListener('click', eat, true), 600);
        return;
      }
    }
  });
  return root;
}
const figure = (el) => el.matches('.black-stone, .white-stone, .black-king, .white-king, .hare');
const calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: true };
// The centre of an element in layout pixels. Offsets ignore transforms, so a translate by the
// difference of two centres moves a piece between them in the quarter-turned view and the zoom frame too.
export function centre(el) {
  if (!el?.offsetParent) return null;
  let x = el.offsetWidth / 2,
    y = el.offsetHeight / 2;
  for (let at = el; at; at = at.offsetParent) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { x, y };
}
// Lift a moving piece over its neighbours for the length of its motion.
function raise(el, ms) {
  el.style.zIndex = '5';
  setTimeout(() => el.style.removeProperty('z-index'), ms + 40);
}
// After a repaint: `el` now stands in its new place; it slides in from `from`, a centre taken before.
export function slideIn(ui, el, from, delay = 0) {
  const to = el && from && centre(el);
  if (!to || calm.matches) return;
  raise(el, delay + 220);
  ui.fx(el, 'slide', { x: from.x - to.x, y: from.y - to.y, delay });
}
// The piece on board cell `to` slides in from cell `from` (cells of the board as it stands now).
function glide(ui, from, to) {
  const grid = ui.board.querySelector('.board-grid');
  slideIn(ui, grid?.children[to], centre(grid?.children[from]));
}
// A piece that travels several spots in a row (a hop chain, a pawn's steps): one small arc per spot.
// `points` are the centres it passes, first to last; `el` already stands on the last one.
export function hop(el, points, step = 90, pseudoElement) {
  if (calm.matches || !el?.animate || points.length < 2 || points.some((p) => !p)) return 0;
  const end = points.at(-1),
    n = points.length - 1,
    at = (x, y) => x - end.x + 'px ' + (y - end.y) + 'px',
    frames = [];
  points.forEach((p, k) => {
    const q = points[k - 1];
    if (q) frames.push({ translate: at((p.x + q.x) / 2, (p.y + q.y) / 2), scale: '1.2', offset: (k - 0.5) / n });
    frames.push({ translate: at(p.x, p.y), scale: '1', offset: k / n });
  });
  el.classList.remove('fx-land');
  raise(el, step * n);
  try {
    el.animate(frames, { duration: step * n, easing: 'linear', ...(pseudoElement ? { pseudoElement } : {}) });
  } catch {
    el.animate(frames, { duration: step * n, easing: 'linear' });
  }
  return step * n;
}
// The result line says why the game ended; the jingle and the haptic stay ui.victor's.
export function verdict(ui, p, why) {
  ui.victor(p);
  if (!why) return;
  const result = document.querySelector('#result');
  result.textContent += ' · ' + why;
  ui.status(result.textContent);
}
// Hold-to-zoom is for spots too small to hit. On a board whose cells are already a fair thumb
// (36px and up) a slow tap must stay a tap, so the press never reaches the zoom gesture.
function plainTaps(grid) {
  grid.addEventListener('pointerdown', (e) => {
    const cell = e.target.closest?.('.cell');
    if (!cell) return;
    const r = cell.getBoundingClientRect();
    if (Math.min(r.width, r.height) >= 36) e.stopPropagation();
  });
}
// Score text that only breaks between its parts, so "나 8 · 상대 9" never splits inside a part.
export function scoreParts(ui, ...parts) {
  ui.score(parts.join(' · '));
  document
    .querySelector('#score')
    .replaceChildren(
      ...parts.flatMap((t, k) => [...(k ? [' '] : []), element('span', 'score-part', (k ? '· ' : '') + t)]),
    );
}
// Give every own piece that cannot act now a reason, so a tap on it explains itself in #status.
function explain(ui, grid, owned, why) {
  if (!ui.mine) return;
  [...grid.children].forEach((cell, i) => {
    if (owned(i) && !cell.matches('button')) ui.why(cell, why(i));
  });
}
// Off-board reserve: the stones still waiting to be placed, laid out on a wooden rail.
function reserveTray(label, count, tone, long = ' 남은 말') {
  const tray = element('div', 'stone-tray ' + tone);
  tray.setAttribute('aria-label', label + long + ' ' + count);
  // "상대 남은 말" in portrait; the narrow landscape rail keeps only "상대" / "나".
  const name = element('span', 'tray-label', label);
  name.append(element('span', 'tray-long', long));
  tray.append(name);
  const rail = element('span', 'tray-rail');
  for (let k = 0; k < count; k++) rail.append(element('i', 'tray-stone'));
  tray.append(rail, element('b', 'tray-count', String(count)));
  return tray;
}
register(
  8,
  '대각선으로 한 칸 전진합니다. 뛰어넘을 상대 말이 있으면 반드시 잡고, 연속으로 잡을 수 있으면 계속합니다. 끝줄에 도달하면 킹이 됩니다.',
  (ui) => {
    const b = range(64).map((i) =>
      ((i % 8) + Math.floor(i / 8)) % 2 ? (i < 24 ? -1 : i >= 40 ? 1 : 0) : 0,
    );
    let selected = null,
      chain = null,
      quiet = 0,
      streak = 0;
    function movesOn(b, p, only) {
      let jumps = [],
        steps = [];
      b.forEach((v, i) => {
        if (Math.sign(v) !== p || (only !== null && only !== i)) return;
        for (const d of diag) {
          if (Math.abs(v) === 1 && d[1] !== -p) continue;
          const [j] = neighbors(i, 8, 8, [d]);
          if (j === undefined) continue;
          if (!b[j]) steps.push({ from: i, to: j });
          else if (Math.sign(b[j]) === -p) {
            const [k] = neighbors(j, 8, 8, [d]);
            if (k !== undefined && !b[k]) jumps.push({ from: i, to: k, cap: j, weight: 1 });
          }
        }
      });
      return jumps.length || only !== null ? jumps : steps;
    }
    const moves = (p, only) => movesOn(b, p, only);
    // One step of a move on a copy: a jump that can go on keeps the same side to move.
    function stepOn(s, m) {
      const c = s.b.slice(),
        v = c[m.from];
      c[m.from] = 0;
      c[m.to] = v;
      if (m.cap !== undefined) c[m.cap] = 0;
      const promoted = Math.abs(v) === 1 && (m.to < 8 || m.to >= 56);
      if (promoted) c[m.to] = 2 * s.p;
      const more = !promoted && m.cap !== undefined && movesOn(c, s.p, m.to).length;
      return { b: c, p: more ? s.p : -s.p, chain: more ? m.to : null };
    }
    // Search: men 100, kings 160, a little for advancing and for the back row. A side a piece up
    // plays the ending out: it trades down, and its kings close in on what is left (without this
    // a won game drifted toward the 80-move draw).
    function best(side) {
      const rules = {
        moves: (s) => movesOn(s.b, s.p, s.chain),
        next: stepOn,
        value: (s, left) => {
          if (!movesOn(s.b, s.p, s.chain).length) return s.p === side ? -1e6 - left : 1e6 + left;
          let v = 0,
            pieces = 0;
          s.b.forEach((x, i) => {
            if (!x) return;
            const row = Math.floor(i / 8),
              ahead = x > 0 ? 7 - row : row;
            pieces++;
            v += Math.sign(x) * side * (Math.abs(x) === 2 ? 160 : 100 + ahead * 3 + (ahead === 0 ? 6 : 0));
          });
          if (Math.abs(v) >= 90) {
            const lead = Math.sign(v);
            v += lead * (24 - pieces) * 6;
            s.b.forEach((x, i) => {
              if (Math.abs(x) !== 2 || Math.sign(x) * side !== lead) return;
              let near = 8;
              s.b.forEach((y, j) => {
                if (y && Math.sign(y) * side === -lead) near = Math.min(near, Math.max(Math.abs((i % 8) - (j % 8)), Math.abs((i >> 3) - (j >> 3))));
              });
              v -= lead * near * 2;
            });
          }
          return v;
        },
        mine: (s) => s.p === side,
      };
      return deepen({ b: b.slice(), p: side, chain }, rules, { ...effort(ui.level, [4, 4, 6]), slip: { easy: 0.35, normal: 0.08 }[ui.level] || 0 }).move;
    }
    let act = null;
    ui.ai(() => {
      const m = best(ui.turn ? -1 : 1);
      return m && act ? () => act(m) : null;
    });
    ui.hint(() => {
      const m = best(1),
        cells = ui.board.querySelector('.board-grid')?.children;
      return m && cells ? { el: [cells[m.from], cells[m.to]], message: '빛나는 말을 빛나는 칸으로 옮겨 보세요' } : null;
    });
    const keep = () => ({ b: b.slice(), chain, quiet });
    const put = (s) => {
      s.b.forEach((v, i) => (b[i] = v));
      chain = s.chain;
      selected = s.chain;
      quiet = s.quiet;
      streak = 0;
    };
    ui.undo(keep, put);
    ui.save(keep);
    ui.restore(put);
    return () => {
      const p = ui.turn ? -1 : 1,
        opts = moves(p, chain),
        // No move left: the final position stays on the table under the result.
        over = !opts.length;
      const forced = opts.some((m) => m.cap !== undefined);
      const duo = ui.duo;
      scoreParts(ui, '남은 말 ' + (duo ? seats[0] : '나') + ' ' + b.filter((v) => v > 0).length, (duo ? seats[1] : '상대') + ' ' + b.filter((v) => v < 0).length);
      if (ui.mine && !over)
        ui.status(
          (duo ? seats[ui.turn] + (p > 0 ? '(검은 말) · ' : '(흰 말) · ') : '') +
          (chain !== null
            ? '한 번 더 잡을 수 있어요. 같은 말로 계속 뛰어넘으세요.'
            : selected !== null
              ? forced
                ? '점이 찍힌 칸으로 뛰어넘어 잡으세요.'
                : '점 찍힌 칸으로 옮기세요'
              : forced
                ? '잡을 수 있는 말이 있어요. 잡기는 의무예요.'
                : '움직일 말을 고르세요'),
        );
      // The checkers a forced jump would take wear a red ring, so the capture is visible before it happens.
      const victims = new Set(
        opts.filter((m) => m.cap !== undefined && (selected === null || m.from === selected)).map((m) => m.cap),
      );
      const grid = moveBoard(
        ui,
        b.map((x) => ({ 1: '●', '-1': '○', 2: '♛', '-2': '♕' })[x] || ''),
        8,
        over ? [] : opts,
        selected,
        (v) => (selected = v),
        (act = (m) => {
          const v = b[m.from],
            taken = m.cap !== undefined;
          streak = taken && chain !== null ? streak + 1 : 0;
          b[m.from] = 0;
          b[m.to] = v;
          if (taken) b[m.cap] = 0;
          const promoted = Math.abs(v) === 1 && (m.to < 8 || m.to >= 56);
          if (promoted) b[m.to] = 2 * p;
          quiet = taken || Math.abs(v) === 1 ? 0 : quiet + 1;
          // A jump: hop off, the taken disc swept away, land; each further jump of a chain sounds higher.
          if (taken) {
            const pitch = Math.min(streak, 4) * 2;
            ui.sfx('knock', { pitch });
            ui.sfx('flick', { delay: 0.05, pitch });
            ui.sfx('thock', { delay: 0.1, pitch, gain: 0.8 });
            ui.buzz(ui.turn && !duo ? 'heavy' : 'capture');
            ui.hold(180);
          }
          if (promoted) {
            if (!taken) ui.sfx('knock');
            ui.sfx('crown', { delay: 0.16 });
            if (ui.mine) ui.buzz('heavy');
          }
          selected = chain = null;
          const mover = ui.turn;
          if (!promoted && taken && moves(p, m.to).length) {
            selected = chain = m.to;
            ui.paint();
          } else ui.paint(1 - ui.turn);
          glide(ui, m.from, m.to);
          const cells = ui.board.querySelector('.board-grid')?.children;
          if (taken) ui.fx(cells?.[m.cap], 'capture', { delay: 60, color: mover && !duo ? '#ff6b4a' : undefined });
          if (promoted) ui.fx(cells?.[m.to], 'pop', { delay: 160 });
          if (quiet >= 80 && chain === null) verdict(ui, -1, '80수 동안 잡기도 전진도 없었어요');
        }),
        'checker',
        (i) => (((i % 8) + Math.floor(i / 8)) % 2 ? 'dark' : 'light'),
      );
      // A data mark, not a class: cell classes are what the core compares to find the last move.
      for (const i of victims) grid.children[i].dataset.victim = '';
      if (over) {
        verdict(ui, 1 - ui.turn, (duo ? seats[ui.turn] : ui.turn ? '상대' : '내') + ' 말이 더 움직일 수 없어요');
        return;
      }
      plainTaps(grid);
      snapTaps(grid, figure);
      explain(
        ui,
        grid,
        (i) => Math.sign(b[i]) === p,
        () =>
          chain !== null
            ? '연속 잡기 중이에요. 표시된 말로 계속 잡으세요.'
            : forced
              ? '잡을 수 있는 다른 말이 있어요. 잡기는 의무예요.'
              : '이 말은 지금 움직일 수 없어요.',
      );
    };
  },
);
register(
  9,
  '사냥개 세 마리는 뒤로 갈 수 없습니다. 토끼를 가두면 사냥개가 이기고, 토끼가 모든 개를 앞질러 왼쪽으로 빠져나가면 토끼가 이깁니다. 개가 열 번 연속 옆으로 움직여도 토끼가 이깁니다. 사냥개가 먼저 두며, 첫 수 전에 진영을 고를 수 있습니다.',
  (ui) => {
    const nodes = [1, 2, 3, 5, 6, 7, 8, 9, 11, 12, 13],
      b = Array(15).fill(0);
    // My side: 1 hounds (they move first) or 2 hare. The AI plays the other.
    // 같은 기기 2인: 1P takes the hounds and opens, 2P the hare.
    let me = ui.duo ? 1 : setting('hare-side', 1, [1, 2]),
      selected = null,
      stalls = 0,
      played = 0;
    function setup() {
      b.fill(0);
      for (const i of [1, 5, 11]) b[i] = 1;
      b[9] = 2;
      selected = null;
      stalls = 0;
      played = 0;
    }
    setup();
    const side = (turn) => (turn ? 3 - me : me);
    // Every move of piece kind p on board bd (hounds never step back, diagonals only on odd nodes).
    function movesOn(bd, p) {
      const list = [];
      for (const i of nodes) {
        if (bd[i] !== p) continue;
        for (const j of nodes) {
          if (bd[j]) continue;
          const dx = (j % 5) - (i % 5),
            dy = Math.floor(j / 5) - Math.floor(i / 5);
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || (!dx && !dy) || (p === 1 && dx < 0)) continue;
          if (dx && dy && (i % 2 === 0 || j % 2 === 0)) continue;
          list.push({ from: i, to: j, weight: p === 2 ? -dx : dx });
        }
      }
      return list;
    }
    const escapedOn = (bd) => nodes.filter((i) => bd[i] === 1).every((i) => i % 5 >= bd.indexOf(2) % 5);
    // Search: the hare's free room (a breadth-first count of the nodes it can still reach) and
    // how many hounds it has passed; the hounds want both small.
    function best(who) {
      const room = (bd) => {
        const start = bd.indexOf(2),
          seen = new Set([start]),
          queue = [start];
        for (let n = 0; n < queue.length; n++)
          for (const m of movesOn(bd.map((v, k) => (k === queue[n] ? 2 : v === 2 ? 0 : v)), 2))
            if (!seen.has(m.to)) {
              seen.add(m.to);
              queue.push(m.to);
            }
        return seen.size;
      };
      const rules = {
        moves: (s) => (s.done ? [] : movesOn(s.b, s.p)),
        next: (s, m) => {
          const c = s.b.slice();
          c[m.to] = s.p;
          c[m.from] = 0;
          const stall = s.p === 1 ? (m.from % 5 === m.to % 5 ? s.stalls + 1 : 0) : s.stalls;
          return { b: c, p: 3 - s.p, stalls: stall, done: stall >= 10 || escapedOn(c) };
        },
        value: (s, left) => {
          // From the hare's side; the hounds take the negative.
          let v;
          if (s.done) v = 1e6 + left;
          else if (!movesOn(s.b, s.p).length) v = s.p === 2 ? -1e6 - left : 1e6 + left;
          else {
            const x = s.b.indexOf(2) % 5;
            v = room(s.b) * 4 + nodes.filter((i) => s.b[i] === 1 && i % 5 >= x).length * 9 - x * 3 + s.stalls * 3;
          }
          return who === 2 ? v : -v;
        },
        mine: (s) => s.p === who,
      };
      return deepen({ b: b.slice(), p: who, stalls, done: false }, rules, { ...effort(ui.level, [2, 4, 7]), slack: ui.level === 'easy' ? 8 : 0, slip: { normal: 0.1, hard: 0.04 }[ui.level] || 0 }).move;
    }
    let act = null;
    ui.ai(() => {
      const m = best(side(ui.turn));
      return m && act ? () => act(m) : null;
    });
    const keep = () => ({ b: b.slice(), stalls, me, played });
    const put = (s) => {
      s.b.forEach((v, i) => (b[i] = v));
      stalls = s.stalls;
      me = s.me === 2 && !ui.duo ? 2 : 1;
      played = s.played || 0;
      selected = null;
    };
    ui.undo(keep, put);
    ui.save(keep);
    ui.restore(put);
    let opened = false;
    return () => {
      const p = side(ui.turn),
        // The hounds open: as the hare I wait for the AI's first move.
        waiting = !ui.turn && !ui.ended && me === 2 && !played,
        opts = waiting ? [] : movesOn(b, p);
      if (waiting) {
        opened = true;
        ui.later(() => ui.paint(1), 520);
      } else if (opened && !ui.turn) {
        // The hounds' opening move is made: 무르기 now steps back to here.
        opened = false;
        ui.undo(keep, put);
      }
      const over = !waiting && !opts.length;
      ui.score('옆걸음 ' + stalls + '/10');
      if (ui.duo && !over)
        ui.status(seats[ui.turn] + (p === 2 ? '(토끼) · ' : '(사냥개) · ') + (selected !== null ? '점 찍힌 자리로 옮기세요' : p === 2 ? '개를 모두 지나쳐 왼쪽으로' : stalls >= 7 ? '옆걸음 ' + stalls + '/10 · 10번이면 토끼 승리' : '토끼를 가두세요'));
      else if (!ui.turn && !over)
        ui.status(
          waiting
            ? '사냥개(AI)가 먼저 둡니다'
            : selected !== null
              ? '점 찍힌 자리로 옮기세요'
              : me === 2
                ? '토끼로 개를 모두 지나쳐 왼쪽으로'
                : stalls >= 7
                  ? '옆걸음 ' + stalls + '/10 · 10번이면 토끼 승리'
                  : '사냥개로 토끼를 가두세요',
        );
      const grid = moveBoard(
        ui,
        b.map((v, i) => (nodes.includes(i) ? ['', '●', '♘'][v] : null)),
        5,
        over ? [] : opts,
        selected,
        (v) => (selected = v),
        (act = (m) => {
          b[m.to] = p;
          b[m.from] = 0;
          selected = null;
          played++;
          const before = stalls;
          if (p === 1) stalls = m.from % 5 === m.to % 5 ? stalls + 1 : 0;
          // The hare is lighter and quicker than a hound: two short taps of a hop.
          if (p === 2) ui.seq('peg', 2, { step: 0.07, gain: 0.8, rise: 2 });
          else if (stalls >= 7) {
            ui.sfx('knock');
            ui.sfx('beep', { delay: 0.12, gain: 0.7 });
          }
          ui.paint(1 - ui.turn);
          glide(ui, m.from, m.to);
          if (stalls !== before) ui.fx('#score', 'bump');
          const escaped = escapedOn(b);
          if (stalls >= 10 || escaped) {
            verdict(ui, me === 2 ? 0 : 1, escaped ? '토끼가 사냥개를 모두 지나쳤어요' : '사냥개가 옆으로만 10번 움직였어요');
            ui.fx(ui.board.querySelector('.board-grid .hare'), 'glow', { color: '#ff9a5c' });
          }
        }),
        'hound',
      );
      if (over) {
        const hareStuck = p === 2;
        verdict(ui, 1 - ui.turn, hareStuck ? '토끼를 가뒀어요' : '사냥개가 갈 곳이 없어요');
        ui.fx(grid.querySelectorAll(hareStuck ? '.black-stone' : '.hare'), 'glow');
        return;
      }
      plainTaps(grid);
      snapTaps(grid, figure);
      explain(
        ui,
        grid,
        (i) => b[i] > 0,
        (i) =>
          waiting
            ? '사냥개(AI)가 먼저 둡니다. 잠시 기다려 주세요.'
            : ui.duo && b[i] !== p
              ? '지금은 ' + seats[ui.turn] + (p === 2 ? '(토끼)' : '(사냥개)') + ' 차례예요.'
            : ui.duo
              ? (p === 2 ? '토끼가 갈 수 있는 빈 자리가 없어요.' : '이 사냥개는 갈 수 있는 빈 자리가 없어요. 뒤로는 못 가요.')
            : b[i] !== me
              ? (me === 1 ? '토끼는 AI가 움직여요. 사냥개로 토끼를 가두세요.' : '사냥개는 AI가 움직여요. 토끼를 움직이세요.')
              : me === 2
                ? '토끼가 갈 수 있는 빈 자리가 없어요.'
                : '이 사냥개는 갈 수 있는 빈 자리가 없어요. 뒤로는 못 가요.',
      );
      // The side is chosen before my first move.
      if (!ui.duo && !ui.turn && !ui.ended && !played && (me === 1 || waiting))
        optionRow(ui, '내 진영', [[1, '사냥개'], [2, '토끼']], me, (v) => {
          me = v;
          remember('hare-side', v);
          setup();
          ui.paint(0);
        }).classList.add('hare-side');
      else optionGap(ui);
    };
  },
);
function millLines(grid) {
  const edges = [
    [0, 6],
    [6, 48],
    [48, 42],
    [42, 0],
    [8, 12],
    [12, 40],
    [40, 36],
    [36, 8],
    [16, 18],
    [18, 32],
    [32, 30],
    [30, 16],
    [3, 17],
    [21, 23],
    [25, 27],
    [31, 45],
  ];
  pathsBehind(grid, 7, 7, edges, 'mill');
}
register(
  6,
  '아홉 말을 차례로 놓고 인접한 자리로 옮깁니다. 세 개를 한 줄로 만들면 상대 말 하나를 제거합니다. 말이 세 개 남으면 빈자리 어디로든 이동할 수 있습니다.',
  (ui) => {
    const rings = [
      [0, 3, 6, 27, 48, 45, 42, 21],
      [8, 10, 12, 26, 40, 38, 36, 22],
      [16, 17, 18, 25, 32, 31, 30, 23],
    ];
    const lines = rings.flatMap((r) =>
      [0, 2, 4, 6].map((k) => [r[k], r[(k + 1) % 8], r[(k + 2) % 8]]),
    );
    for (const i of [1, 3, 5, 7]) lines.push(rings.map((r) => r[i]));
    const nodes = rings.flat(),
      b = Array(49).fill(0),
      remaining = [9, 9],
      adj = new Map(nodes.map((n) => [n, new Set()]));
    lines.forEach((l) => {
      for (let n = 0; n < 2; n++) {
        adj.get(l[n]).add(l[n + 1]);
        adj.get(l[n + 1]).add(l[n]);
      }
    });
    const mill = (i) => lines.some((l) => l.includes(i) && l.every((j) => b[j] === b[i]));
    // AI weight of player q standing on empty node i (left empty by `from` if it moves):
    // closing a mill, blocking the opponent's, then lines it builds on.
    function prospect(i, q, from) {
      const at = (j) => (j === from ? 0 : b[j]);
      let w = 0;
      for (const l of lines) {
        if (!l.includes(i)) continue;
        const rest = l.filter((j) => j !== i),
          mine = rest.filter((j) => at(j) === q).length,
          theirs = rest.filter((j) => at(j) === 3 - q).length;
        if (mine === 2) w += 20;
        else if (theirs === 2) w += 12;
        else if (!theirs) w += mine * 2 + 1;
      }
      return w;
    }
    // AI weight of taking the opponent's stone at i: break a mill in the making first.
    function threat(i) {
      return lines.reduce((w, l) => {
        if (!l.includes(i)) return w;
        const others = l.filter((j) => j !== i);
        return w + (others.every((j) => b[j] !== 3 - b[i]) ? others.filter((j) => b[j] === b[i]).length * 3 : 0);
      }, 1);
    }
    let capture = false,
      selected = null,
      quiet = 0;
    // Search, a few plies on top of the weights above: s = { b, rem, cap, p }.
    const millOn = (bd, i) => lines.some((l) => l.includes(i) && l.every((j) => bd[j] === bd[i]));
    function movesOf(s) {
      const own = nodes.filter((i) => s.b[i] === s.p),
        enemy = nodes.filter((i) => s.b[i] === 3 - s.p),
        free = nodes.filter((i) => !s.b[i]);
      if (s.cap) {
        const outside = enemy.filter((i) => !millOn(s.b, i));
        return (outside.length ? outside : enemy).map((x) => ({ x }));
      }
      if (s.rem[s.p - 1]) return free.map((to) => ({ to }));
      if (own.length < 3) return [];
      const list = [];
      for (const i of own) for (const j of free) if (own.length === 3 || adj.get(i).has(j)) list.push({ from: i, to: j });
      return list;
    }
    function stepOf(s, m) {
      const c = s.b.slice(),
        rem = s.rem.slice();
      if (m.x !== undefined) {
        c[m.x] = 0;
        return { b: c, rem, cap: false, p: 3 - s.p };
      }
      if (m.from !== undefined) c[m.from] = 0;
      else rem[s.p - 1]--;
      c[m.to] = s.p;
      const cap = millOn(c, m.to) && nodes.some((i) => c[i] === 3 - s.p);
      return { b: c, rem, cap, p: cap ? s.p : 3 - s.p };
    }
    function best(side) {
      const rules = {
        moves: (s) => {
          const list = movesOf(s);
          // Closing a mill, then blocking one, first: the weights order the search.
          const at = (m) => (m.x !== undefined ? 0 : prospectOn(s.b, m.to, s.p, m.from));
          return list.length > 12 ? list.map((m) => ({ m, w: at(m) })).sort((a, c) => c.w - a.w).map((o) => o.m) : list;
        },
        next: stepOf,
        value: (s, left) => {
          const count = (q) => nodes.filter((i) => s.b[i] === q).length + s.rem[q - 1];
          if (!s.cap && !s.rem[s.p - 1] && !movesOf(s).length) return s.p === side ? -1e6 - left : 1e6 + left;
          let v = (count(side) - count(3 - side)) * 100 + (s.cap ? (s.p === side ? 60 : -60) : 0);
          for (const l of lines) {
            const a = l.filter((j) => s.b[j] === side).length,
              c = l.filter((j) => s.b[j] === 3 - side).length;
            if (a === 2 && !c) v += 12;
            if (c === 2 && !a) v -= 12;
          }
          return v;
        },
        mine: (s) => s.p === side,
      };
      return deepen({ b: b.slice(), rem: remaining.slice(), cap: capture, p: side }, rules, { ...effort(ui.level, [3, 3, 4]), slip: { easy: 0.25, normal: 0.1, hard: 0.03 }[ui.level] || 0 }).move;
    }
    // prospect() on any board.
    function prospectOn(bd, i, q, from) {
      const at = (j) => (j === from ? 0 : bd[j]);
      let w = 0;
      for (const l of lines) {
        if (!l.includes(i)) continue;
        const rest = l.filter((j) => j !== i),
          mine = rest.filter((j) => at(j) === q).length,
          theirs = rest.filter((j) => at(j) === 3 - q).length;
        if (mine === 2) w += 20;
        else if (theirs === 2) w += 12;
        else if (!theirs) w += mine * 2 + 1;
      }
      return w;
    }
    let act = null;
    ui.ai(() => {
      const m = best(ui.turn + 1);
      if (!m || !act) return null;
      if (m.x !== undefined) return ui.board.querySelector('.board-grid')?.children[m.x] || null;
      return () => act(m.to, m.from);
    });
    const keep = () => ({ b: b.slice(), remaining: remaining.slice(), capture, quiet });
    const put = (s) => {
      s.b.forEach((v, i) => (b[i] = v));
      remaining[0] = s.remaining[0];
      remaining[1] = s.remaining[1];
      capture = s.capture;
      quiet = s.quiet;
      selected = null;
    };
    ui.undo(keep, put);
    ui.save(keep);
    ui.restore(put);
    return () => {
      const p = ui.turn + 1,
        own = nodes.filter((i) => b[i] === p),
        enemy = nodes.filter((i) => b[i] === 3 - p);
      const duo = ui.duo,
        // Seat words: mine and the opponent's against the AI, 1P and 2P at one device.
        word = (q) => (duo ? seats[q - 1] : q === 1 ? '내' : '상대');
      scoreParts(
        ui,
        '판 위 ' + (duo ? seats[0] : '나') + ' ' + nodes.filter((i) => b[i] === 1).length,
        word(2) + ' ' + nodes.filter((i) => b[i] === 2).length,
      );
      const free = nodes.filter((i) => !b[i]),
        moves = [];
      if (!remaining[p - 1] && !capture)
        for (const i of own)
          for (const j of free)
            if (own.length === 3 || adj.get(i).has(j)) moves.push({ from: i, to: j, weight: prospect(j, p, i) });
      const over = !capture && !remaining[p - 1] && (own.length < 3 || !moves.length);
      function place(j, i) {
        if (capture) return;
        const flying = i !== undefined && own.length === 3;
        if (i !== undefined) b[i] = 0;
        else remaining[p - 1]--;
        b[j] = p;
        selected = null;
        quiet++;
        capture = mill(j) && enemy.length > 0;
        // A slide along a line drags the stone over the wood; a flight lifts it and sets it down.
        if (flying) ui.sfx('swoosh', { gain: 0.6 });
        else if (i !== undefined) ui.sfx('glide', { gain: 0.55 });
        if (i !== undefined || capture) ui.sfx('stone', { delay: i !== undefined ? 0.1 : 0 });
        if (capture) {
          ui.sfx('line', { delay: 0.14 });
          if (ui.mine) ui.buzz('heavy');
          // The AI's mill stays on the table a moment before it takes one of my stones.
          if (!ui.mine) ui.hold(520);
        }
        ui.paint(capture ? p - 1 : 2 - p);
        if (i !== undefined) glide(ui, i, j);
        if (capture) {
          const cells = ui.board.querySelector('.board-grid')?.children,
            line = lines.find((l) => l.includes(j) && l.every((k) => b[k] === b[j]));
          ui.fx(line.map((k) => cells?.[k]), 'glow', { delay: 120 });
        }
        if (quiet >= 100) verdict(ui, -1, '100수 동안 제거가 없었어요');
      }
      act = place;
      const display = b.map((v, i) => (nodes.includes(i) ? ['·', '●', '○'][v] : null));
      // Stones still to be placed wait on rails above (AI) and below (me) the board. Once all are
      // placed the rails stay (the board never jumps) and collect the stones each side has lost.
      const trays = (grid) => {
        const lost = (q) => 9 - remaining[q - 1] - nodes.filter((i) => b[i] === q).length;
        if (remaining[0] || remaining[1]) {
          grid.before(reserveTray(word(2), remaining[1], 'white'));
          grid.after(reserveTray(word(1), remaining[0], 'black'));
          return;
        }
        grid.before(reserveTray(word(2), lost(2), 'white lost', ' 잡힌 말'));
        grid.after(reserveTray(word(1), lost(1), 'black lost', ' 잡힌 말'));
      };
      if (!capture && !remaining[p - 1]) {
        if (ui.mine && !over)
          ui.status(
            (duo ? seats[p - 1] + (p === 1 ? '(검은 말) · ' : '(흰 말) · ') : '') +
            (selected !== null
              ? '점 찍힌 자리로 옮기세요'
              : own.length === 3
                ? '말이 셋뿐이라 빈 자리 어디로든 날 수 있어요.'
                : '옮길 말을 고르세요'),
          );
        const grid = moveBoard(
          ui,
          display,
          7,
          over ? [] : moves,
          selected,
          (v) => (selected = v),
          (m) => place(m.to, m.from),
          'mill',
          (i) => (b[i] ? '' : 'empty'),
        );
        trays(grid);
        if(!over&&ui.mine&&selected!=null)for(const m of moves.filter(m=>m.from===selected)){
          grid.children[m.to]?.addEventListener('table-preview',({detail})=>{
            const closed=lines.filter(row=>row.includes(m.to)&&row.every(j=>j===m.to||j!==selected&&b[j]===p)).flat();
            if(closed.length){detail.marks=closed.map(k=>grid.children[k]);detail.message='이동 후 밀 완성 · 상대 말 제거'}
          })
        }
        if (over) {
          const who = word(p);
          verdict(ui, 2 - p, own.length < 3 ? who + ' 말이 둘만 남았어요' : who + ' 말이 더 움직일 수 없어요');
          return;
        }
        plainTaps(grid);
        snapTaps(grid, figure);
        explain(ui, grid, (i) => b[i] === p, () => '이 말은 옮길 수 있는 빈 자리가 없어요.');
        return;
      }
      ui.status(
        (duo ? seats[p - 1] + (p === 1 ? '(검은 말) · ' : '(흰 말) · ') : ui.turn ? seats[p - 1] + ' · ' : '') +
          (capture
            ? !ui.mine
              ? '밀 완성! 내 말 하나를 가져가요'
              : '밀 완성! 제거할 상대 말을 고르세요'
            : !ui.mine
              ? '말을 놓는 중'
              : '빈 자리에 말을 놓으세요'),
      );
      const grid = ui.grid(7, 'board-grid mill' + (capture ? ' removing' : '')),
        outside = enemy.filter((i) => !mill(i));
      millLines(grid);
      trays(grid);
      display.forEach((v, i) => {
        const legal = capture ? (outside.length ? outside : enemy).includes(i) : free.includes(i);
        const cell = ui.button(
          grid,
          v || '',
          legal
            ? () => {
                if (!capture) {
                  place(i);
                  return;
                }
                b[i] = 0;
                quiet = 0;
                capture = false;
                // The stone is flicked off the board and drops onto its owner's rail.
                ui.sfx('flick');
                ui.sfx('thock', { delay: 0.09, gain: 0.8 });
                ui.buzz(!ui.mine ? 'heavy' : 'capture');
                ui.paint(2 - p);
                ui.fx(ui.board.querySelector('.board-grid')?.children[i], 'capture', ui.turn && !duo ? { color: '#ff6b4a' } : {});
              }
            : null,
          v === null
            ? 'void'
            : 'cell ' +
                (legal ? 'legal ' : '') +
                (capture && legal ? 'capture ' : '') +
                (v === '●' ? 'black-stone' : v === '○' ? 'white-stone' : 'empty'),
          legal ? (capture ? threat(i) : prospect(i, p)) : 0,
        );
        if(legal&&ui.mine)cell.addEventListener('table-preview',({detail})=>{
          const trio=lines.filter(row=>row.includes(i)&&row.every(k=>k===i||b[k]===p)).flat();
          if(capture)detail.message='이 상대 말을 제거합니다';
          else if(trio.length){detail.marks=trio.map(k=>grid.children[k]);detail.message='밀 완성 · 상대 말 하나 제거'}
        });
        if (v === null || legal || !ui.mine) return;
        if (capture)
          ui.why(
            cell,
            b[i] === 3 - p
              ? '세 줄(밀)에 든 말은 다른 말이 남아 있으면 제거할 수 없어요.'
              : '제거할 상대 말(표시된 말)을 고르세요.',
          );
        else ui.why(cell, '빈 자리에만 놓을 수 있어요.');
      });
      plainTaps(grid);
      snapTaps(grid, figure);
    };
  },
);
register(
  12,
  '내 구슬 여섯 개를 위쪽 별끝으로 옮기세요. 차례로 한 칸 이동하거나 구슬을 연속해서 뛰어넘습니다. 규칙 창에서 2·3·6인을 고를 수 있고, 나머지 자리는 AI가 맡습니다. 서른 수가 지나도록 자기 별끝에 남겨 둔 구슬은 상대가 채운 칸으로 칩니다.',
  (ui) => {
    const widths = [1,2,3,10,9,8,7,8,9,10,3,2,1];
    // Seats: 2 (mine against the top point), 3 (every other point) or 6 (all six points).
    const count = ui.tv ? ui.tv.seats : ui.duo ? 2 : setting('star-seats', 3, [2, 3, 6]);
    // The point a hole belongs to: 1 bottom (mine), 2 upper left, 3 upper right, 4 top,
    // 5 lower right, 6 lower left; 0 in the middle. Each seat starts from one point, in turn
    // order (clockwise from mine with six), and crosses to the opposite one.
    const corner = (x, y) => y>=10 ? 1 : y<=2 ? 4 : y<=5 && x<=7-y ? 2 : y<=5 && 18-x<=7-y ? 3 :
      y>=7 && 18-x<=y-5 ? 5 : y>=7 && x<=y-5 ? 6 : 0;
    const homes = count === 2 ? [1, 4] : count === 3 ? [1, 2, 3] : [1, 6, 2, 4, 3, 5];
    const nodes = new Set(), b = Array(19*13).fill(0), goals = homes.map(() => []);
    widths.forEach((len,y) => {
      for (const k of range(len)) {
        const x = 10-len+2*k, i = y*19+x;
        nodes.add(i);
        const player = homes.indexOf(corner(x, y)) + 1;
        b[i]=player;
        if(player) goals[player-1].push(b.length-1-i);
      }
    });
    // Seat q has crossed when its goal holds its six marbles. A marble that the seat living in
    // that point has left at home for LINGER of its own moves counts as a filled hole, so
    // staying at home cannot block the win for ever (with three seats nobody lives in a goal).
    const LINGER = 30,
      turnsOf = homes.map(() => 0),
      host = homes.map((c) => homes.indexOf(((c + 2) % 6) + 1) + 1);
    const crossed = (bd, q) =>
      goals[q - 1].some((i) => bd[i] === q) &&
      goals[q - 1].every((i) => bd[i] === q || (bd[i] && bd[i] === host[q - 1] && turnsOf[bd[i] - 1] >= LINGER));
    const dirs = [
      [2, 0],
      [-2, 0],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ];
    function next(i, dx, dy) {
      const x = (i % 19) + dx,
        y = Math.floor(i / 19) + dy;
      return x >= 0 && x < 19 && nodes.has(y * 19 + x) ? y * 19 + x : -1;
    }
    // Steps on the star lattice between two holes (half-columns across, rows down).
    const apart = (a, c) => {
      const dy = Math.abs(Math.floor(a / 19) - Math.floor(c / 19)),
        dx = Math.abs((a % 19) - (c % 19));
      return dy + Math.max(0, (dx - dy) / 2);
    };
    // The deepest hole of each goal: marbles are drawn toward it, so the far end fills first.
    const apex = goals.map((g) => g.reduce((a, c) => (apart(c, b.length - 1 - c) > apart(a, b.length - 1 - a) ? c : a)));
    let selected = null;
    // Every move of colour p on board bd: one step, or a chain of jumps (with its hops).
    function movesOn(bd, p) {
      const moves = [];
      const distanceToGoal = i => Math.min(...goals[p-1].filter(g=>bd[g]!==p).map(g=>
        Math.hypot((g%19-i%19)/2,(Math.floor(g/19)-Math.floor(i/19))*.866)));
      for (const i of nodes) {
        if (bd[i] !== p) continue;
        const dest = new Set(),
          stack = [i],
          visited = new Set([i]),
          steps = new Set(),
          // Where each hop landed from, so a chain can be shown hop by hop (view only).
          came = new Map();
        for (const [dx, dy] of dirs) {
          const j = next(i, dx, dy);
          if (j >= 0 && !bd[j]) {
            dest.add(j);
            steps.add(j);
          }
        }
        while (stack.length) {
          const at = stack.pop();
          for (const [dx, dy] of dirs) {
            const j = next(at, dx, dy),
              k = next(at, 2 * dx, 2 * dy);
            if (j >= 0 && bd[j] && j !== i && k >= 0 && !bd[k] && !visited.has(k)) {
              visited.add(k);
              dest.add(k);
              stack.push(k);
              came.set(k, at);
            }
          }
        }
        const trail = (j) => {
          const path = [j];
          while (path[0] !== i) path.unshift(came.get(path[0]));
          return path;
        };
        for (const j of dest)
          moves.push({
            from: i,
            to: j,
            weight:
              distanceToGoal(i) - distanceToGoal(j) +
              (!goals[p - 1].includes(i) && goals[p - 1].includes(j) ? 2 : 0),
            path: steps.has(j) ? null : trail(j),
          });
      }
      return moves;
    }
    // How far colour p still has to go: every marble toward its goal's apex, a straggler counting double.
    function spread(bd, p) {
      let sum = 0,
        worst = 0;
      for (const i of nodes)
        if (bd[i] === p) {
          const d = goals[p - 1].includes(i) ? Math.max(0, apart(i, apex[p - 1]) - 2) : apart(i, apex[p - 1]);
          sum += d;
          worst = Math.max(worst, d);
        }
      return sum + worst * 0.6;
    }
    // AI and hint. A move is weighed with the best move that follows it (easy 0.25, normal 0.35,
    // hard 0.5, hell 0.52 with a reply penalty), so jump ladders are built and used. Easy: now and then
    // a shorter move.
    function ahead(c, p) {
      const now = spread(c, p);
      let top = 0;
      for (const n of movesOn(c, p)) {
        c[n.from] = 0;
        c[n.to] = p;
        top = Math.max(top, now - spread(c, p));
        c[n.to] = 0;
        c[n.from] = p;
      }
      return top;
    }
    function best(p) {
      const before = spread(b, p),
        list = movesOn(b, p);
      if (!list.length) return null;
      const weigh = { easy: 0.25, normal: 0.35, hard: 0.5 }[ui.level] ?? 0.52,
        scored = list.map((m) => {
          const c = b.slice();
          c[m.from] = 0;
          c[m.to] = p;
          const block = ui.level==='hell' ? Math.max(...range(count).map(i=>i+1).filter(side=>side!==p && c.includes(side)).map(side=>ahead(c,side)),0) : 0;
          const v = before - spread(c, p) + ahead(c, p) * weigh - .16*block;
          return { m, v: v + Math.random() * 0.01 };
        });
      scored.sort((a, c) => c.v - a.v);
      if (ui.level === 'easy' && Math.random() < 0.25) return scored[random(Math.min(4, scored.length))].m;
      return scored[0].m;
    }
    let act = null;
    ui.ai(() => {
      const m = best(ui.turn + 1);
      return m && act ? () => act(m) : null;
    });
    ui.hint(() => {
      const m = best(ui.turn + 1),
        cells = ui.board.querySelector('.star')?.children;
      if (!m || !cells) return null;
      return { el: [cells[m.from], cells[m.to]], message: '빛나는 구슬을 빛나는 자리로 옮겨 보세요' };
    });
    const keep = () => ({ b: b.slice(), n: count, t: turnsOf.slice() });
    const put = (s) => {
      // A game saved before the seat option was a three-seat game.
      if ((s.n || 3) !== count || s.b.length !== b.length) throw Error('saved with other seats');
      s.b.forEach((v, i) => (b[i] = v));
      turnsOf.forEach((_, k) => (turnsOf[k] = s.t?.[k] || 0));
      selected = null;
    };
    ui.undo(keep, put);
    ui.save(keep);
    ui.restore(put);
    return () => {
      const p = ui.turn + 1,
        moves = movesOn(b, p);
      const home = (q) => goals[q - 1].filter((i) => b[i] === q).length;
      if (ui.duo) ui.status(seats[ui.turn] + (selected === null ? ' · 구슬을 골라 맞은편 별끝으로' : ' · 금색 고리로 옮기세요'));
      else if (!ui.turn) ui.status(selected === null ? '파란 구슬을 골라 위쪽 별끝으로' : '금색 고리로 옮기세요');
      scoreParts(ui, ...range(count).map(q=>seats[q]+' '+home(q+1)+'/6'));
      const grid = moveBoard(
        ui,
        b.map((v, i) => (nodes.has(i) ? ['·', '●', '○', '◆', '◆', '◆', '◆'][v] : null)),
        19,
        moves,
        selected,
        (v) => (selected = v),
        (act = (m) => {
          const arrived = !goals[p - 1].includes(m.from) && goals[p - 1].includes(m.to),
            hops = m.path ? m.path.length - 1 : 0,
            land = hops * 0.09;
          b[m.from] = 0;
          b[m.to] = p;
          turnsOf[p - 1]++;
          selected = null;
          // A chain clicks once per hop, a little higher each time; the AI waits for it to finish.
          if (hops) {
            ui.seq('bead', hops, { step: 0.09, rise: 1, delay: 0.09 });
            ui.hold(hops * 90);
          } else if (arrived) ui.sfx('bead');
          if (arrived) ui.sfx('tink', { delay: land + 0.06, gain: 0.8 });
          ui.paint(p % count);
          const cells = ui.board.querySelector('.board-grid')?.children;
          if (hops) hop(cells?.[m.to], m.path.map((k) => centre(cells?.[k])), 90, '::before');
          else glide(ui, m.from, m.to);
          if (arrived) {
            ui.fx(cells?.[m.to], 'glow', { delay: land * 1000 });
            ui.fx(document.querySelectorAll('#score .score-part')[p - 1], 'bump', { delay: land * 1000 });
          }
          if (crossed(b, p)) {
            verdict(ui, p - 1, goals[p - 1].every((i) => b[i] === p) ? '구슬 여섯 개가 모두 건너갔어요' : '남은 칸을 모두 채웠어요');
            ui.fx(goals[p - 1].map((k) => cells?.[k]), 'glow', { delay: 120 });
          }
        }),
        'star',
        (i) =>
          (b[i] >= 3 ? 'third-marble ' + (b[i] > 3 ? 'marble-' + b[i] + ' ' : '') : b[i] ? '' : 'empty ') +
          (['goal-mine', 'goal-theirs', 'third-goal', 'third-goal goal-4', 'third-goal goal-5', 'third-goal goal-6'][goals.findIndex((g) => g.includes(i))] || ''),
      );
      snapTaps(grid, figure);
      explain(ui, grid, (i) => b[i] === p, () => '이 구슬은 지금 갈 수 있는 자리가 없어요.');
      if (ui.mine && selected !== null) ghostTargets(ui, grid, selected);
    };
  },
  { options: [{ key: 'star-seats', label: '인원', list: [[2, '2인'], [3, '3인'], [6, '6인']], fallback: 3 }] },
);
// Holes far smaller than a finger: once a marble is picked up, each of its destinations gets a
// 44px ring of its own, pushed outward from the marble when the true spots crowd together.
// A ring forwards its tap to the destination hole, so the move is the same as tapping the hole.
function ghostTargets(ui, grid, from) {
  const origin = centre(grid.children[from]),
    holes = [...grid.querySelectorAll('.cell.target')];
  if (!origin || !holes.length) return;
  const base = centre(grid),
    half = { x: grid.offsetWidth / 2, y: grid.offsetHeight / 2 },
    placed = [];
  const layer = element('div', 'ghost-layer');
  for (const hole of holes) {
    const at = centre(hole);
    if (!at) continue;
    let dx = at.x - origin.x,
      dy = at.y - origin.y;
    const far = Math.hypot(dx, dy) || 1,
      reach = Math.max(far, 50);
    let x = origin.x + (dx / far) * reach,
      y = origin.y + (dy / far) * reach;
    // Inside the board's frame.
    x = Math.min(Math.max(x, base.x - half.x + 22), base.x + half.x - 22);
    y = Math.min(Math.max(y, base.y - half.y + 22), base.y + half.y - 22);
    if (placed.some((q) => Math.hypot(q.x - x, q.y - y) < 40)) continue;
    placed.push({ x, y });
    const ring = element('button', 'ghost-target');
    ring.type = 'button';
    ring.setAttribute('aria-label', hole.getAttribute('aria-label') + '(으)로 옮기기');
    ring.style.left = x - (base.x - half.x) - grid.clientLeft + 'px';
    ring.style.top = y - (base.y - half.y) - grid.clientTop + 'px';
    // The ring and its hole are joined by a faint thread when the ring had to move out.
    if (reach > far + 2) ring.dataset.moved = '';
    ring.onclick = (e) => {
      e.stopPropagation();
      hole.click();
    };
    layer.append(ring);
  }
  grid.append(layer);
}
// The line of play runs like a snake: left to right, then right to left on the next row, so
// every tile touches the one it matches. Odd rows show their tiles mirrored to keep pips joined.
let snakeWatch = null;
function snake(track) {
  const layout = () => {
    const tiles = [...track.children];
    if (!tiles.length || !track.isConnected) return;
    const w = tiles[0].offsetWidth,
      gap = 3,
      room = track.clientWidth - 8,
      cols = Math.max(1, Math.floor((room + gap) / (w + gap)));
    track.style.setProperty('--snake-cols', Math.min(cols, tiles.length));
    tiles.forEach((tile, k) => {
      const row = Math.floor(k / cols),
        back = row % 2 === 1,
        col = back ? cols - 1 - (k % cols) : k % cols;
      tile.style.gridRow = row + 1;
      tile.style.gridColumn = Math.min(cols, tiles.length) > col ? col + 1 : 'auto';
      const [a, b] = back ? [tile.dataset.b, tile.dataset.a] : [tile.dataset.a, tile.dataset.b];
      tile.className = tile.className.replace(/\bface-\d\b/, 'face-' + a).replace(/\bend-\d\b/, 'end-' + b);
      tile.classList.toggle('turned', back);
    });
  };
  track.classList.add('snake');
  layout();
  if (typeof ResizeObserver === 'undefined') return;
  snakeWatch?.disconnect();
  let width = track.clientWidth;
  snakeWatch = new ResizeObserver(() => {
    if (track.clientWidth === width) return;
    width = track.clientWidth;
    layout();
  });
  snakeWatch.observe(track);
}
register(
  11,
  '네 명이 도미노 다섯 장씩 들고 시작합니다. 맞는 눈을 이어 놓고, 놓을 수 없으면 뽑습니다. 손을 비우면 상대 손의 남은 눈을 얻습니다. 전원 패스하면 남은 눈 합이 가장 작은 사람이 이기고, 최소 합이 같으면 무득점입니다. 35점 선취입니다. 같은 기기 2인은 일곱 장씩 들고 시작합니다.',
  (ui) => {
    // Two people at one device play heads-up; against the computer the table seats four.
    const scores = ui.tv ? range(ui.tv.seats).map(() => 0) : ui.duo ? [0,0] : [0,0,0,0], chain = [], seated = scores.length;
    let bag, hands, round = 0, lastSeat = 0;
    function deal() {
      bag = shuffle(range(7).flatMap(a=>range(a+1).map(b=>[a,b])));
      hands = scores.map(()=>bag.splice(0,seated === 2 ? 7 : 5));
      chain.length=0; round++;
    }
    deal();
    let passes = 0,
      picked = null,
      placed = null,
      drawn = null,
      dealt = false;
    const pips = (h) => h.flat().reduce((s, n) => s + n, 0);
    // At the end the opponent's tiles turn face up, so a blocked game's pip count can be checked.
    function finishRound(winner) {
      const gained = hands.reduce((sum,hand,i)=>sum+(i===winner?0:pips(hand)),0);
      scores[winner]+=gained;
      if (scores[winner]>=35) {
        scoreParts(ui, ...scores.map((s,i)=>seats[i]+' '+s+'점'));
        verdict(ui,winner,gained+'점 획득 · 합계 '+scores[winner]+'점');return;
      }
      deal(); passes=0; picked=drawn=placed=null; dealt=false;
      ui.paint(winner); ui.status(seats[winner]+' +'+gained+'점 · '+round+'라운드 선공');
    }
    // AI: how much it likes laying tile t at one end. Normal sheds the heaviest tile. Hard also
    // lays doubles while they still fit and keeps ends it holds more tiles for (blocking the rest).
    function liking(hand, t, side, ends) {
      const heavy = t[0] + t[1];
      if ((ui.level !== 'hard' && ui.level !== 'hell') || !chain.length) return heavy + ((ui.level === 'hard' || ui.level === 'hell') && t[0] === t[1] ? 6 : 0);
      const open = t[0] === ends[side] ? t[1] : t[0],
        other = ends[1 - side],
        rest = hand.filter((x) => x !== t);
      const hold = rest.filter((x) => x.includes(open) || x.includes(other)).length;
      const seen = chain.flat().filter((n) => n === open).length + rest.flat().filter((n) => n === open).length;
      return heavy + (t[0] === t[1] ? 6 : 0) + hold * 3 + seen * 1.5;
    }
    const keep = () => ({ scores: scores.slice(), chain: chain.map((t) => t.slice()), bag: bag.map((t) => t.slice()), hands: hands.map((h) => h.map((t) => t.slice())), round, lastSeat, passes });
    const put = (s) => {
      s.scores.forEach((v, i) => (scores[i] = v));
      chain.length = 0;
      chain.push(...s.chain);
      bag = s.bag;
      hands = s.hands;
      round = s.round;
      lastSeat = s.lastSeat;
      passes = s.passes;
      picked = placed = drawn = null;
      dealt = true;
    };
    ui.undo(keep, put);
    ui.save(keep);
    ui.restore(put);
    return () => {
      const p = ui.turn,
        me = ui.me,
        own = p === me,
        // The far rack: the seat to move when it is the computer's, else the other seat.
        far = own ? (me ? 0 : 1) : p,
        hand = hands[p],
        ends = chain.length ? [chain[0][0],chain.at(-1)[1]] : [];
      scoreParts(ui, ...scores.map((s,i)=>seats[i]+' '+s+'점·'+hands[i].length+'장'));
      const tileClass = (t) => 'domino face-' + t[0] + ' end-' + t[1];
      function play(i, side) {
        // The tile slides from the hand (or the opponent's rack) to the end of the line.
        const from = centre(ui.board.querySelector(own ? '.domino-rack.mine' : '.domino-rack.theirs')?.children[i]);
        const t = hand.splice(i, 1)[0];
        lastSeat=p;
        if (chain.length && t[side ? 0 : 1] !== ends[side]) t.reverse();
        if (side) chain.push(t);
        else chain.unshift(t);
        passes = 0;
        picked = drawn = null;
        placed = side;
        // A double or the last tile lands with a heavier slap.
        if (t[0] === t[1] || !hand.length) {
          ui.sfx('snap');
          ui.sfx('thock', { delay: 0.02, gain: 0.7 });
          if (own) ui.buzz('heavy');
        }
        ui.paint((p+1)%seated);
        const line = ui.board.querySelector('.domino-line');
        slideIn(ui, line?.children[side ? chain.length - 1 : 0], from);
        if (!hand.length) {
          finishRound(p);
        }
      }
      const fits = (t) => !chain.length ? [1] : [0, 1].filter((side) => t.includes(ends[side]));
      // The opponent's tiles lie face down at the far edge of the table.
      // On the TV itself every seat's rack lies there, with its name.
      const racks = me < 0 ? element('div', 'domino-seats') : ui.board;
      if (me < 0) ui.board.append(racks);
      for (const seat of me < 0 ? range(seated) : [far]) {
        const theirs = element('div', 'row');
        racks.append(theirs);
        theirs.classList.add('domino-rack', 'theirs');
        theirs.setAttribute('aria-label', (ui.duo ? seats[seat] : '상대') + ' 도미노 ' + hands[seat].length + '장');
        if (me < 0) {
          theirs.classList.toggle('to-move', seat === p && !ui.ended);
          theirs.append(element('b', 'domino-seat', seats[seat]));
        }
        hands[seat].forEach(() => theirs.append(element('i', 'domino-back')));
      }
      const track = ui.row();
      track.classList.add('domino-line');
      chain.forEach((t, k) => {
        const tile = ui.button(track, t.join('│'), null, tileClass(t), 0, t[0] + '-' + t[1]);
        tile.dataset.a = t[0];
        tile.dataset.b = t[1];
        if (placed !== null && k === (placed ? chain.length - 1 : 0)) tile.classList.add('last-move');
      });
      snake(track);
      const count = hand.reduce((n, t) => n + fits(t).length, 0);
      const choice = picked !== null && own ? hands[me][picked] : null;
      // End pickers: active only when the chosen tile fits both open ends.
      const endRow = ui.row();
      endRow.classList.add('domino-ends');
      [0, 1].forEach((side) => {
        const open = choice && fits(choice).includes(side);
        const end = ui.button(
          endRow,
          (side ? '오른쪽 끝 ' : '왼쪽 끝 ') + (ends[side] ?? '—'),
          open ? () => play(picked, side) : null,
          'domino-end ' + (side ? 'right' : 'left') + (open ? ' target' : ''),
        );
        if (!open && own)
          ui.why(end, count ? '손에서 놓을 도미노를 먼저 고르세요.' : '맞는 도미노가 없어요. 아래 버튼으로 한 장 뽑으세요.');
      });
      // My hand is always face up; on the AI turn its moves are offered off-table.
      const mine = ui.row();
      mine.classList.add('domino-rack', 'mine');
      const offTable = element('div');
      (hands[me] || []).forEach((tile, i) => {
        const sides = own ? fits(tile) : [];
        let act = null;
        if (sides.length === 1 || (sides.length === 2 && ends[0] === ends[1]))
          act = () => play(i, sides.at(-1));
        else if (sides.length === 2)
          act = () => {
            picked = picked === i ? null : i;
            ui.paint();
          };
        const el = ui.button(
          mine,
          tile.join('│'),
          act,
          tileClass(tile) +
            (picked === i && own ? ' selected' : sides.length ? ' movable' : '') +
            (drawn === i && own ? ' last-move' : ''),
          tile[0] + tile[1],
          tile[0] + '-' + tile[1],
        );
        if(act)el.addEventListener('table-preview',({detail})=>{
          detail.marks=sides.map(n=>endRow.children[n]);
          detail.message=sides.map(n=>(n?'오른쪽 ':'왼쪽 ')+(ends[n]??'시작')).join(' · ');
        });
        if (!act && own)
          ui.why(el, '이 도미노는 양 끝(' + ends[0] + ', ' + ends[1] + ')에 맞지 않아요.');
      });
      // The deal: seven tiles clicked down onto the rack one after another.
      if (!dealt) {
        dealt = true;
        ui.seq('clack', 5, { step: 0.045, gain: 0.45 });
        [...mine.children].forEach((tile, k) => ui.fx(tile, 'pop', { delay: k * 45 }));
      }
      if (!own)
        hand.forEach((tile, i) => {
          for (const side of fits(tile))
            ui.button(offTable, '', () => play(i, side), 'domino', liking(hand, tile, side, ends));
        });
      if (own) ui.status((ui.duo ? seats[p] + ' · ' : '') + (picked !== null ? '어느 쪽 끝에 놓을까요? 끝 버튼을 누르세요.' : '테두리가 빛나는 도미노를 눌러 놓으세요'));
      // The draw row is always there, so the hand and the end buttons never jump when it is needed.
      const drawRow = ui.row();
      drawRow.classList.add('domino-draw');
      if (count) {
        const idle = ui.button(drawRow, bag.length ? '한 장 뽑기' : '패스', null, 'primary idle');
        if (own) ui.why(idle, '놓을 수 있는 도미노가 있어요. 빛나는 도미노를 누르세요.');
      } else {
        if (own) ui.status((ui.duo ? seats[p] + ' · ' : '') + '맞는 도미노가 없어요 · ' + (bag.length ? '한 장 뽑으세요' : '패스하세요'));
        ui.button(drawRow, bag.length ? '한 장 뽑기' : '패스', () => {
          if (bag.length) {
            hand.push(bag.pop());
            drawn = own ? hand.length - 1 : null;
            picked = null;
            // Pulled out of the boneyard across the table, then set on the rack.
            ui.sfx('slide', { gain: 0.8 });
            ui.sfx('clack', { delay: 0.11, gain: 0.55 });
            if (own) ui.buzz('tap');
            ui.paint();
            const rack = ui.board.querySelector(own ? '.domino-rack.mine' : '.domino-rack.theirs');
            ui.fx(rack?.lastElementChild, 'pop', { delay: 60 });
            return;
          }
          passes++;
          picked = drawn = null;
          // A pass at a real table: two knocks of the knuckles.
          ui.seq('thock', 2, { step: 0.11, gain: 0.5 });
          if (own) ui.buzz('tap');
          ui.paint((p+1)%seated);
          if (passes === seated) {
            const totals = hands.map(pips);
            const low = Math.min(...totals);
            if (totals.indexOf(low) === totals.lastIndexOf(low)) finishRound(totals.indexOf(low));
            else {
              deal(); passes=0; picked=drawn=placed=null; dealt=false;
              ui.paint(lastSeat); ui.status('최저 눈 합 동점 · 득점 없이 다음 라운드');
            }
          }
        }, 'primary');
      }
    };
  },
  { secret: true },
);
