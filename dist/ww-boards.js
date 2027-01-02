import {
  register,
  range,
  random,
  shuffle,
  stones,
  neighbors,
  orth,
  diag,
  seats,
  element,
  pickByLevel,
} from './ww-core.js';
import { deepen, effort, setting, remember, optionRow, optionGap } from './ww-paths.js';
const hexDirections = [...orth, [1, -1], [-1, 1]];
// Sounds this group needs that the shared palette lacks.
if (typeof cardAudio !== 'undefined' && cardAudio.define) {
  // A pencil stroke on paper: graphite drag with a soft attack and a short tail.
  cardAudio.define('scratch', {
    gain: 1.9,
    layers: [
      { src: 'noise', cut: 2800, cutTo: 3800, dur: 0.1, a: 0.02, gain: 0.2, q: 1.6 },
      { src: 'noise', cut: 1300, dur: 0.07, a: 0.01, gain: 0.07, q: 0.9 },
    ],
  });
  // A handful of glass seeds lifted out of a wooden pit.
  cardAudio.define('scoop', {
    gain: 1,
    layers: [
      { src: 'noise', cut: 2000, dur: 0.012, gain: 0.12, q: 1.2, rand: 3, rep: 4, gap: 0.019, gapRand: 0.5, fall: 0.85 },
      { f: 900, to: 700, dur: 0.03, gain: 0.13, rand: 3, rep: 4, gap: 0.019, gapRand: 0.5, fall: 0.85 },
    ],
  });
}
// Cascades: CSS reads each step's start from --d.
const stagger = (el, ms) => (el?.style.setProperty('--d', Math.round(ms) + 'ms'), el);
function connected(board, start, w, h, directions, player) {
  const seen = new Set(start.filter((i) => board[i] === player)),
    queue = [...seen];
  for (let n = 0; n < queue.length; n++)
    for (const j of neighbors(queue[n], w, h, directions)) {
      if (board[j] === player && !seen.has(j)) {
        seen.add(j);
        queue.push(j);
      }
    }
  return queue;
}
// Display helpers. They only dress the cells that stones() drew; the rules stay in the
// closures below.
// A finger tap on a cell narrower than this (CSS px) only aims; a second tap places the stone.
const AIM_BELOW = 40;
function aimTracker(ui) {
  const state = { touch: false };
  let active=null, bubble=null;
  function clear(){
    active?.cell?.classList.remove('finger-target');
    bubble?.remove();bubble=null;active=null;
  }
  function preview(e){
    const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('.board-grid .cell');
    active.cell?.classList.remove('finger-target');
    active.cell=cell?.parentElement===active.grid?cell:null;
    if(!active.cell){bubble.hidden=true;return;}
    const pos=[...active.grid.children].indexOf(cell);
    const cols=Number(active.grid.style.getPropertyValue('--cols'));
    cell.classList.add('finger-target');bubble.hidden=false;
    bubble.replaceChildren();
    const inset=element('span','finger-grid'+(active.grid.classList.contains('hex')?' hex-inset':''));
    const row=Math.floor(pos/cols),col=pos%cols;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      const x=col+dx,y=row+dy,neighbor=x>=0&&x<cols&&y>=0?active.grid.children[y*cols+x]:null;
      const mark=element('i',dx===0&&dy===0?'center':'');
      mark.textContent=!neighbor?'':neighbor.classList.contains('tone1')?'●':neighbor.classList.contains('tone2')?'○':'·';
      inset.append(mark);
    }
    bubble.append(inset,document.createTextNode(where(pos,cols)+(cell.matches('button:enabled')?'':' · 착수 불가')));
    const r=ui.board.getBoundingClientRect(), rotated=document.documentElement.classList.contains('card-landscape')&&matchMedia('(orientation:portrait)').matches;
    // Convert viewport coordinates to the local playing surface, including forced landscape.
    const x=rotated?e.clientY-r.top:e.clientX-r.left,y=rotated?r.right-e.clientX:e.clientY-r.top;
    bubble.style.left=Math.max(52,Math.min(ui.board.clientWidth-52,x))+'px';
    bubble.style.top=(y<92?y+64:y-64)+'px';
  }
  ui.board.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    clear();
    const cell=e.target.closest?.('.board-grid .cell'),r=cell?.getBoundingClientRect();
    state.touch=!!cell&&e.pointerType==='touch'&&Math.min(r.width,r.height)<AIM_BELOW;
    if(!state.touch)return;
    active={id:e.pointerId,grid:cell.parentElement,first:cell,cell:null};
    bubble=element('div','finger-preview');bubble.setAttribute('aria-hidden','true');ui.board.append(bubble);preview(e);
  },{capture:true,signal:ui.signal});
  ui.board.addEventListener('pointermove',e=>{if(active?.id===e.pointerId)preview(e);},{signal:ui.signal});
  ui.board.addEventListener('pointerup',e=>{
    if(active?.id!==e.pointerId)return;
    preview(e);const {first,cell}=active;clear();
    if(cell!==first){if(cell?.matches('button:enabled'))cell.click();eatClick();}
  },{signal:ui.signal});
  ui.board.addEventListener('pointercancel',clear,{signal:ui.signal});ui.signal.addEventListener('abort',clear,{once:true});
  return state;
}
// Chrome's touch adjustment moves a finger tap that lands on a plain <span> to the nearest
// button, so a tap on an occupied cell could play the empty cell beside it. A click listener
// makes every span answer for itself (the core then explains why it cannot act).
const stay = () => {};
function holdTaps(ui) {
  for (const el of ui.board.querySelectorAll('span.piece')) el.addEventListener('click', stay);
}
const where = (i, w) => Math.floor(i / w) + 1 + '행 ' + ((i % w) + 1) + '열';
const lineDirs = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
];
// Renju (gomoku's tournament rule for black): would a stone of p on the empty point i of bd be
// forbidden? An exact five always wins; otherwise six or more in a row (장목), two fours (4-4)
// or two open threes (3-3) made by the one stone are forbidden. A three is open when one more
// stone turns it into a straight four (both ends free, neither end making six) on a point that
// black may take: a three whose fourth point is itself forbidden is no live three. That check
// calls this function again for the fourth point, at most `deep` levels down (past that the
// point counts as free, as before).
export function renjuForbidden(bd, w, h, i, p, deep = 3) {
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : bd[y * w + x]),
    x0 = i % w,
    y0 = Math.floor(i / w);
  // The run of p through i along one line, as offsets [from, to] from i.
  const span = (dx, dy) => {
    let a = 0,
      b = 0;
    while (at(x0 + dx * (a - 1), y0 + dy * (a - 1)) === p) a--;
    while (at(x0 + dx * (b + 1), y0 + dy * (b + 1)) === p) b++;
    return [a, b];
  };
  bd[i] = p;
  let five = false,
    over = false,
    fours = 0,
    threes = 0;
  for (const [dx, dy] of lineDirs) {
    const [a, b] = span(dx, dy);
    if (b - a === 4) five = true;
    else if (b - a > 4) over = true;
  }
  if (!five && !over)
    for (const [dx, dy] of lineDirs) {
      const done = [];
      let open = false;
      for (let t = -4; t <= 4; t++) {
        const x = x0 + dx * t,
          y = y0 + dy * t;
        if (!t || at(x, y) !== 0) continue;
        bd[y * w + x] = p;
        const [a, b] = span(dx, dy);
        let four = false;
        if (b - a === 4) done.push(t);
        else if (b - a === 3 && !at(x0 + dx * (a - 1), y0 + dy * (a - 1)) && !at(x0 + dx * (b + 1), y0 + dy * (b + 1)) &&
          at(x0 + dx * (a - 2), y0 + dy * (a - 2)) !== p && at(x0 + dx * (b + 2), y0 + dy * (b + 2)) !== p) four = true;
        bd[y * w + x] = 0;
        // The fourth point has to be playable itself (my stone at i stays on the board for the look).
        if (four && !open && !(deep > 0 && renjuForbidden(bd, w, h, y * w + x, p, deep - 1))) open = true;
      }
      // One open four has two finishing points five apart; any other pair is two fours in one line.
      if (done.length) fours += done.length === 1 || (done.length === 2 && done[1] - done[0] === 5) ? 1 : 2;
      else if (open) threes++;
    }
  bd[i] = 0;
  return !five && (over || fours >= 2 || threes >= 2);
}
// Swallow the browser's own click that follows a pointer gesture the module has already acted on.
function eatClick() {
  const controller=new AbortController(), options={capture:true,signal:controller.signal};
  // Some browsers omit the compatibility click after a drag. Never consume the next tap.
  document.addEventListener('pointerdown',()=>controller.abort(),options);
  document.addEventListener('click',ev=>{
    if(!ev.isTrusted)return;
    ev.preventDefault();ev.stopImmediatePropagation();controller.abort();
  },options);
  setTimeout(()=>controller.abort(),500);
}
// Hex is played on 7, 9 or 11 cells a side (규칙 창); the other boards are fixed.
const hexSizes = [7, 9, 11];
for (const [id, w0, h0, k] of [
  [4, 7, 6, 4],
  [7, 11, 11, 0],
  [10, 15, 15, 5],
]) {
  register(
    id,
    k
      ? (id === 4 ? '열을 눌러 아래로 돌을 떨어뜨리세요. ' : '빈 교차점에 돌을 놓으세요. ') +
          k +
          '개를 가로·세로·대각선으로 이으면 승리합니다.' +
          (id === 10 ? ' 흑이 먼저 둡니다. 규칙 창에서 선공과 렌주 규칙(흑은 3-3·4-4·여섯 목 이상을 둘 수 없고 정확히 다섯 목으로만 이김)을 고를 수 있습니다.' : '')
      : '나는 빨간 두 변을, 상대는 파란 두 변을 연속된 돌로 먼저 연결하면 승리합니다. 스왑 규칙을 켜면 상대가 내 첫 돌을 가져갈 수 있습니다. 규칙 창에서 판 크기(7·9·11)를 고를 수 있습니다.',
    (ui) => {
      const w = id === 7 ? setting('hex-size', 11, hexSizes) : w0,
        h = id === 7 ? w : h0;
      const board = Array(w * h).fill(0);
      // Display state only: the last stone, the winning line and the aimed cell.
      let last = -1,
        winCells = [],
        winFrom = 0,
        aim = -1,
        note = '';
      // Hex: the swap (pie) rule. After my first stone the AI may take it over as its own.
      let swap = id === 7 && setting('hex-swap', false, [true, false]),
        swapped = false;
      // Gomoku: who opens (black: 0 me, 1 the AI) and the renju restrictions on black.
      let first = id === 10 && !ui.duo ? setting('gomoku-first', 0, [0, 1]) : 0;
      const renju = id === 10 && setting('gomoku-renju', false, [true, false]);
      // Black's stone on board bd at i is forbidden under renju (p: the board value 1 or 2).
      const banned = (bd, i, p) => renju && p === first + 1 && renjuForbidden(bd, w, h, i, p);
      // p has just placed at i on bd: a winning line? Renju's black needs exactly five.
      const madeLine = (bd, i, p) =>
        renju && p === first + 1
          ? lineDirs.some(([dx, dy]) => {
              let n = 1;
              for (const sign of [-1, 1])
                for (let x = (i % w) + dx * sign, y = Math.floor(i / w) + dy * sign; x >= 0 && y >= 0 && x < w && y < h && bd[y * w + x] === p; x += dx * sign, y += dy * sign) n++;
              return n === 5;
            })
          : lineOn(bd, i, p) >= k;
      const mover = () => (ui.duo ? seats[ui.turn] + ' 차례' : '내 차례');
      const pointer = id === 4 ? null : aimTracker(ui);
      // How many stones of p run through cell i in its longest line (bd defaults to the table).
      function lineOn(bd, i, p) {
        const x0 = i % w,
          y0 = Math.floor(i / w);
        let most = 0;
        for (const [dx, dy] of lineDirs) {
          let length = 1;
          for (const sign of [-1, 1]) {
            let x = x0 + dx * sign,
              y = y0 + dy * sign;
            while (x >= 0 && y >= 0 && x < w && y < h && bd[y * w + x] === p) {
              length++;
              x += dx * sign;
              y += dy * sign;
            }
          }
          most = Math.max(most, length);
        }
        return most;
      }
      const line = (i, p) => lineOn(board, i, p);
      // Hex: a path through own stones costs zero; every vacant cell costs one more move.
      function connectionCost(bd, player) {
        const costs = Array(bd.length).fill(bd.length);
        const buckets = Array.from({ length: bd.length + 1 }, () => []);
        for (let n = 0; n < w; n++) {
          const i = player === 1 ? n : n * w;
          if (bd[i] && bd[i] !== player) continue;
          const cost = bd[i] ? 0 : 1;
          costs[i] = cost;
          buckets[cost].push(i);
        }
        for (let cost = 0; cost < bd.length; cost++) {
          const bucket = buckets[cost];
          for (let n = 0; n < bucket.length; n++) {
            const i = bucket[n];
            if (cost !== costs[i]) continue;
            if (player === 1 ? i >= bd.length - w : i % w === w - 1) return cost;
            for (const j of neighbors(i, w, h, hexDirections)) {
              if (bd[j] && bd[j] !== player) continue;
              const next = cost + (bd[j] ? 0 : 1);
              if (next >= costs[j]) continue;
              costs[j] = next;
              buckets[next].push(j);
            }
          }
        }
        return bd.length;
      }
      // Hex, from p's side: the race of shortest paths (my cells to go against the opponent's).
      function hexValue(bd, p) {
        const mine = connectionCost(bd, p),
          theirs = connectionCost(bd, 3 - p);
        if (!mine) return 1e6;
        if (!theirs) return -1e6;
        return theirs * 2 - mine * 3;
      }
      function wins(i, p) {
        if (id === 10) return madeLine(board, i, p);
        if (k) return line(i, p) >= k;
        return !connectionCost(board, p);
      }
      // The stones to light up after a win: the line through the last stone, or its chain.
      function winning(i, p) {
        if (!k) return connected(board, [i], w, h, hexDirections, p);
        for (const [dx, dy] of lineDirs) {
          const cells = [i];
          for (const sign of [-1, 1]) {
            let at = i;
            while (true) {
              const [j] = neighbors(at, w, h, [[dx * sign, dy * sign]]);
              if (j === undefined || board[j] !== p) break;
              cells.push(j);
              at = j;
            }
          }
          if (cells.length >= k) return cells;
        }
        return [i];
      }
      // ---- AI and hint: the best cell for side p (1 = me, 2 = AI), by difficulty ----
      // Four-in-a-row: alpha-beta over the columns, every window of four scored.
      const windows = [];
      if (id === 4)
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++)
            for (const [dx, dy] of lineDirs) {
              const ex = x + dx * 3,
                ey = y + dy * 3;
              if (ex < 0 || ex >= w || ey >= h) continue;
              windows.push([0, 1, 2, 3].map((n) => (y + dy * n) * w + x + dx * n));
            }
      const landingOf = (bd, x) => {
        for (let y = h - 1; y >= 0; y--) if (!bd[y * w + x]) return y * w + x;
        return -1;
      };
      function dropValue(bd, side) {
        let v = 0;
        for (const win of windows) {
          let a = 0,
            b = 0;
          for (const j of win) bd[j] === side ? a++ : bd[j] && b++;
          if (!b) v += [0, 1, 8, 60][a] || 0;
          else if (!a) v -= [0, 1, 9, 75][b] || 0;
        }
        for (let y = 0; y < h; y++) v += (bd[y * w + 3] === side) * 3 - (bd[y * w + 3] === 3 - side) * 3;
        return v;
      }
      // Gomoku: what a stone of p at i makes in each direction (runs of p and their open ends).
      function pattern(bd, i, p) {
        const x0 = i % w,
          y0 = Math.floor(i / w);
        let score = 0;
        for (const [dx, dy] of lineDirs) {
          let run = 1,
            open = 0;
          for (const sign of [-1, 1]) {
            let x = x0 + dx * sign,
              y = y0 + dy * sign;
            while (x >= 0 && y >= 0 && x < w && y < h && bd[y * w + x] === p) {
              run++;
              x += dx * sign;
              y += dy * sign;
            }
            if (x >= 0 && y >= 0 && x < w && y < h && !bd[y * w + x]) open++;
          }
          score += run >= 5 ? 1e6 : !open ? 0 : run === 4 ? (open === 2 ? 1e5 : 1.2e4) : run === 3 ? (open === 2 ? 6e3 : 400) : run === 2 ? (open === 2 ? 200 : 30) : open === 2 ? 10 : 2;
        }
        return score;
      }
      // Gomoku: empty points near the stones, best first for the side to move.
      function candidates(bd, p, limit) {
        const near = [];
        for (let i = 0; i < bd.length; i++) {
          if (bd[i]) continue;
          const x = i % w,
            y = Math.floor(i / w);
          let close = false;
          for (let dy = -2; dy <= 2 && !close; dy++)
            for (let dx = -2; dx <= 2 && !close; dx++) {
              const a = x + dx,
                b = y + dy;
              if (a >= 0 && b >= 0 && a < w && b < h && bd[b * w + a]) close = true;
            }
          if (close) near.push({ i, v: pattern(bd, i, p) + pattern(bd, i, 3 - p) * 0.9 - (Math.abs(x - 7) + Math.abs(y - 7)) * 0.5 });
        }
        if (!near.length) return [Math.floor(bd.length / 2)];
        near.sort((a, b) => b.v - a.v);
        // Forbidden black moves must not consume the search budget.
        const legal = [];
        for (const {i} of near) {
          if (!banned(bd, i, p)) legal.push(i);
          if (legal.length === limit) break;
        }
        // In Renju every local continuation may be illegal. Look further away
        // before treating this as a terminal position.
        if (!legal.length) {
          const far = bd.findIndex((stone,i) => !stone && !banned(bd,i,p));
          if (far >= 0) legal.push(far);
        }
        return legal;
      }
      // Gomoku (어려움, 지옥): every five-cell window holding one colour only, so split shapes
      // (X X _ X) count like solid ones; mover is the side to play. A mover with a four plays the
      // fifth stone; a side waiting with two fives to make cannot be stopped.
      const windowWorth = [0, 1, 12, 110, 1500];
      function goWindows(bd, side, mover, left) {
        const score = [0, 0, 0],
          wins = [0, new Set(), new Set()];
        for (const [dx, dy] of lineDirs)
          for (let y0 = 0; y0 < h; y0++)
            for (let x0 = 0; x0 < w; x0++) {
              const x4 = x0 + dx * 4,
                y4 = y0 + dy * 4;
              if (x4 < 0 || x4 >= w || y4 >= h) continue;
              let a = 0,
                b = 0,
                gap = -1;
              for (let k = 0; k < 5; k++) {
                const c = bd[(y0 + dy * k) * w + x0 + dx * k];
                if (c === 1) a++;
                else if (c === 2) b++;
                else gap = (y0 + dy * k) * w + x0 + dx * k;
              }
              if (a && b) continue;
              const q = a ? 1 : b ? 2 : 0;
              if (!q) continue;
              const n = a || b;
              score[q] += windowWorth[n] || 0;
              if (n === 4) wins[q].add(gap);
            }
        const other = 3 - mover,
          sign = (q) => (q === side ? 1 : -1);
        if (wins[mover].size) return sign(mover) * (5e5 + left);
        if (wins[other].size >= 2) return sign(other) * (4e5 + left);
        return score[side] * (mover === side ? 1.15 : 1) - score[3 - side] * (mover === side ? 1 : 1.15);
      }
      function bestCell(p) {
        const stones = board.filter(Boolean).length;
        if (id === 4) {
          const rules = {
            moves: (s) => (s.won || s.n === w * h ? [] : [3, 2, 4, 1, 5, 0, 6].map((x) => landingOf(s.b, x)).filter((i) => i >= 0)),
            next: (s, i) => {
              const b = s.b.slice();
              b[i] = s.p;
              return { b, p: 3 - s.p, n: s.n + 1, won: lineOn(b, i, s.p) >= 4 ? s.p : 0 };
            },
            value: (s, left) => (s.won ? (s.won === p ? 1e6 + left : -1e6 - left) : dropValue(s.b, p)),
            mine: (s) => s.p === p,
          };
          return deepen({ b: board.slice(), p, n: stones, won: 0 }, rules, { ...effort(ui.level, [2, 4, 6]), slack: ui.level === 'easy' ? 25 : 0, slip: { easy: 0.25, normal: 0.15 }[ui.level] || 0 }).move;
        }
        if (id === 10) {
          // Easy reads one move ahead with the threat patterns (and plays loosely); from normal the
          // search runs over the windows, two plies deep, four on hard and six on hell.
          const deep = ui.level !== 'easy',
            wide = ui.level === 'hell' ? 12 : deep ? 10 : 40;
          const rules = {
            moves: (s) => (s.won || s.n === w * h ? [] : candidates(s.b, s.p, wide)),
            next: (s, i) => {
              const b = s.b.slice();
              b[i] = s.p;
              return { b, p: 3 - s.p, n: s.n + 1, won: madeLine(b, i, s.p) ? s.p : 0, i };
            },
            value: (s, left) =>
              s.won ? (s.won === p ? 1e6 + left : -1e6 - left) : deep ? goWindows(s.b, p, s.p, left) : pattern(board, s.i, p) + pattern(board, s.i, 3 - p) * 0.9 - (Math.abs((s.i % w) - 7) + Math.abs(Math.floor(s.i / w) - 7)) * 0.5,
            mine: (s) => s.p === p,
          };
          return deepen({ b: board.slice(), p, n: stones, won: 0 }, rules, { ...effort(ui.level, [1, 2, 4]), slack: deep ? 0 : 4500, step: deep ? 2 : 1 }).move;
        }
        // Hex: the shortest-path race; hard looks at the reply to its ten best cells (and one move
        // in seven plays its second or third), hell at the reply to its sixteen best.
        const rules = {
          moves: (s) => {
            if (s.won) return [];
            const free = [];
            for (let i = 0; i < s.b.length; i++) if (!s.b[i]) free.push(i);
            if (s.top >= free.length) return free;
            return free
              .map((i) => {
                s.b[i] = s.p;
                const v = hexValue(s.b, s.p);
                s.b[i] = 0;
                return { i, v };
              })
              .sort((a, b) => b.v - a.v)
              .slice(0, s.top)
              .map((c) => c.i);
          },
          next: (s, i) => {
            const b = s.b.slice();
            b[i] = s.p;
            return { b, p: 3 - s.p, top: 8, won: connectionCost(b, s.p) ? 0 : s.p, i };
          },
          value: (s, left) =>
            s.won ? (s.won === p ? 1e6 + left : -1e6 - left) : hexValue(s.b, p) - (Math.abs((s.i % w) - w / 2) + Math.abs(Math.floor(s.i / w) - h / 2)) * 0.03,
          mine: (s) => s.p === p,
        };
        return deepen({ b: board.slice(), p, top: ui.level === 'hell' ? 16 : ui.level === 'hard' ? 10 : 200, won: 0 }, rules, { ...effort(ui.level, [1, 1, 2]), slack: ui.level === 'easy' ? 2 : 0, slip: ui.level === 'hard' ? 0.15 : 0 }).move;
      }
      // Hex swap: the AI takes my first stone (mirrored onto its own axis) when it sits well inside.
      function swapNow() {
        const i = board.indexOf(1),
          x = i % w,
          y = Math.floor(i / w);
        board[i] = 0;
        board[x * w + y] = 2;
        last = x * w + y;
        swapped = true;
        note = seats[1] + '이 스왑했어요 · 내 첫 돌이 파란 돌이 됐어요';
        ui.sfx('flip');
        ui.paint(0);
      }
      ui.ai(() => {
        if (id === 7 && swap && !swapped && board.filter(Boolean).length === 1) {
          const i = board.indexOf(1),
            x = i % w,
            y = Math.floor(i / w);
          // Hex distance from the centre: the central stones are worth taking.
          const mid = (w - 1) / 2,
            far = Math.max(Math.abs(x - mid), Math.abs(y - mid), Math.abs(x + y - 2 * mid));
          // On the small boards nearly every cell is central: the ring worth taking shrinks with the side.
          if (far <= (ui.level === 'easy' ? 1 : Math.round((w * 3) / 11))) return swapNow;
        }
        const i = bestCell(ui.turn + 1);
        return i == null ? null : ui.cell(i);
      });
      ui.hint(() => {
        const i = bestCell(1);
        if (i == null) return null;
        aim = -1;
        return { el: ui.cell(i), message: id === 4 ? (i % w) + 1 + '번째 열이 좋아 보여요' : where(i, w) + '이 좋아 보여요' };
      });
      const keep = () => ({ board: board.slice(), last, swapped, ...(id === 10 ? { first } : {}) });
      const put = (s) => {
        // A hex game saved on another board size is not this game.
        if (!Array.isArray(s.board) || s.board.length !== board.length) throw Error('saved on another board');
        s.board.forEach((v, i) => (board[i] = v));
        last = s.last;
        swapped = !!s.swapped;
        // A game saved before the option existed was opened by me.
        if (id === 10 && !ui.duo) first = s.first === 1 ? 1 : 0;
        winCells = [];
        aim = -1;
        note = '';
      };
      ui.undo(keep, put);
      ui.save(keep);
      ui.restore(put);
      function dress() {
        const grid = ui.board.querySelector('.board-grid');
        if (!grid) return;
        const cells = [...grid.children],
          mine = ui.mine && !ui.ended;
        if (cells[last]) {
          cells[last].classList.add('last-move');
          cells[last].style.setProperty('--row', Math.floor(last / w));
        } else grid.classList.add('no-last-move');
        // The winning stones light in order once the last one has landed.
        winCells.forEach((j, n) => {
          cells[j]?.classList.add('win');
          stagger(cells[j], winFrom + n * (id === 7 ? Math.min(40, 500 / winCells.length) : 80));
        });
        if (id === 4){
          grid.classList.add('no-land');
          // Evaluate the next legal landings, including the new space above the selected stone.
          cells.forEach((cell,i)=>cell.addEventListener('table-preview',({detail})=>{
            const mine=ui.turn+1,b=board.slice(),landing=x=>{
              if(b[x])return -1;
              while(x+w<b.length&&!b[x+w])x+=w;
              return x;
            };
            const j=landing(i%w);
            if(j<0)return;
            b[j]=mine;
            const wins=lineOn(b,j,mine)>=4;
            const threat=wins?[]:range(w).map(landing).filter(k=>k>=0&&lineOn(b,k,3-mine)>=4);
            detail.marks=[cells[j],...threat.map(k=>cells[k])];
            detail.message=wins?'사목 완성':threat.length?'상대가 바로 이길 열 '+threat.map(k=>k%w+1).join(' · '):'상대의 즉시 승리 없음';
          }));
        }
        if (id === 7) {
          // The layout scales from the side length: 3n-1 half-columns by n rows, 2n by 2n-1 as a diamond.
          grid.dataset.size = w;
          for (const [name, v] of [['n', w], ['cols', 3 * w - 1], ['dcols', 2 * w], ['drows', 2 * w - 1]]) grid.style.setProperty('--hex-' + name, v);
        }
        cells.forEach((cell, i) => {
          const x = i % w,
            y = Math.floor(i / w);
          if (id === 7) {
            if(!board[i])cell.addEventListener('table-preview',({detail})=>{
              const pie=swap&&!board.some(Boolean)&&!ui.turn;
              detail.marks=pie?[cells[x*w+y]]:[];
              detail.message=pie?'스왑 시 파랑 · '+(x+1)+'행 '+(y+1)+'열':ui.turn?'파란 두 변 연결':'빨간 두 변 연결';
            });
            // Portrait lays the rhombus out as a diamond: row q+r, half-column q-r.
            cell.style.setProperty('--dr', x + y + 1);
            cell.style.setProperty('--dc', x - y + w);
          }
          if (id === 10) {
            cell.addEventListener('table-preview',({detail})=>{
              detail.message=(y+1)+'행 '+(x+1)+'열 · '+(board[i]?'이미 놓인 자리':cell.classList.contains('forbidden')?'렌주 금수 · 3-3, 4-4 또는 장목':'빈 교차점');
            });
            if (x === 0) cell.classList.add('gx0');
            if (x === w - 1) cell.classList.add('gxn');
            if (y === 0) cell.classList.add('gy0');
            if (y === h - 1) cell.classList.add('gyn');
            if ((x === 7 && y === 7) || ([3, 11].includes(x) && [3, 11].includes(y)))
              cell.classList.add('hoshi');
          }
          if (board[i] && id !== 4)
            ui.why(
              cell,
              id === 7
                ? '이미 돌이 놓인 칸이에요. 빈 칸을 고르세요.'
                : '이미 돌이 있는 자리예요. 빈 교차점을 고르세요.',
            );
          else if (mine && !winCells.length && id === 10 && !board[i] && banned(board, i, ui.turn + 1)) {
            cell.classList.add('forbidden');
            ui.why(cell, '렌주 금수 자리예요. 흑은 3-3, 4-4, 여섯 목 이상을 둘 수 없어요.');
          }
        });
        const landings = [];
        if (id === 4)
          for (let x = 0; x < w; x++) {
            let land = -1;
            for (let y = h - 1; y >= 0 && land < 0; y--) if (!board[y * w + x]) land = y * w + x;
            landings[x] = land;
            if (land >= 0 && mine) cells[land].classList.add('landing');
            for (let y = 0; y < h; y++) {
              const cell = cells[y * w + x];
              if (!board[y * w + x]) continue;
              if (land < 0) {
                ui.why(cell, '이 열은 가득 찼어요. 다른 열을 고르세요.');
                continue;
              }
              // Any square of a column drops into that column, as on the real rack.
              const slot = cells[land];
              cell.classList.add('column-proxy');
              cell.addEventListener('pointerup', (e) => {
                if (ui.mine && !ui.ended) e.stopPropagation();
              });
              cell.addEventListener('click', () => {
                if (ui.mine && !ui.ended) slot.click();
              });
            }
          }
        // Four-in-a-row: a ghost disc follows the finger over the columns; lifting it drops there.
        if (id === 4 && mine) {
          let held = null;
          const colAt = (e) => {
            const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.cell');
            const n = cell?.parentElement === grid ? cells.indexOf(cell) : -1;
            return n < 0 ? -1 : n % w;
          };
          const show = (x) => {
            for (const cell of cells) delete cell.dataset.ghost;
            if (x >= 0 && landings[x] >= 0) cells[landings[x]].dataset.ghost = '';
          };
          grid.addEventListener('pointerdown', (e) => {
            if (!e.isPrimary || !ui.mine || ui.ended) return;
            const x = colAt(e);
            held = { id: e.pointerId, x, at: x, moved: false };
            show(x);
          });
          grid.addEventListener('pointermove', (e) => {
            if (held?.id !== e.pointerId) return;
            const x = colAt(e);
            if (x < 0 || x === held.at) return;
            held.at = x;
            held.moved = true;
            show(x);
          });
          grid.addEventListener('pointercancel', () => {
            held = null;
            show(-1);
          });
          grid.addEventListener(
            'pointerup',
            (e) => {
              if (held?.id !== e.pointerId) return;
              const was = held;
              held = null;
              show(-1);
              if (!was.moved) return;
              const x = colAt(e) >= 0 ? colAt(e) : was.at;
              if (landings[x] < 0 || !ui.mine || ui.ended) return;
              e.stopPropagation();
              eatClick();
              cells[landings[x]].click();
            },
            { capture: true },
          );
        }
        if (cells[aim] && mine) {
          cells[aim].classList.add('selected', 'aim');
          grid.classList.add('aiming');
          grid.style.setProperty('--aim-x', aim % w);
          grid.style.setProperty('--aim-y', Math.floor(aim / w));
          ui.status(id === 7 ? '같은 칸을 한 번 더 누르면 둡니다' : where(aim, w) + ' · 한 번 더 누르면 둡니다');
        } else if (mine)
          ui.status(
            note ||
              mover() +
                (id === 4
                  ? ' · 누른 열로 떨어집니다'
                  : id === 7
                    ? ui.turn ? ' · 파란 두 변을 이으세요' : ' · 빨간 두 변을 이으세요'
                    : ' · 빈 교차점을 고르세요'),
          );
        note = '';
      }
      return () => {
        const p = ui.turn + 1,
          actions = new Map();
        // Gomoku with the AI as black: it opens a moment after the empty board is shown.
        const waiting = id === 10 && first === 1 && !ui.turn && !ui.ended && !board.some(Boolean);
        if (waiting) ui.later(() => ui.paint(1), 520);
        board.forEach((v, i) => {
          // Nothing can be placed once a line stands (the result follows), or on a renju 금수.
          if (v || waiting || winCells.length || (id === 10 && banned(board, i, p))) return;
          let landing = i;
          if (id === 4) while (landing + w < w * h && !board[landing + w]) landing += w;
          const place = () => {
            board[landing] = p;
            const win = wins(landing, p);
            last = landing;
            aim = -1;
            winCells = win ? winning(landing, p) : [];
            if (k) winCells.sort((a, b) => a - b);
            // A disc slides into the slot, then clacks onto the stack when the fall ends.
            const fall = id === 4 ? (0.2 + Math.floor(landing / w) * 0.05) * 780 : 0;
            if (id === 4) {
              ui.sfx('glide', { gain: 0.45 });
              ui.sfx('drop', { delay: fall / 1000, gain: 1 + Math.floor(landing / w) * 0.04 });
            } else ui.sfx('stone');
            if (!win) {
              ui.paint(1 - ui.turn);
              if (board.every(Boolean)) ui.victor(-1);
              return;
            }
            // The line lights up and is heard first; the result follows. The opponent's
            // reply that paint() schedules is replaced by the result.
            winFrom = fall + 90;
            const lit = winFrom + winCells.length * (id === 7 ? Math.min(40, 500 / winCells.length) : 80);
            ui.sfx('line', { delay: winFrom / 1000 });
            ui.paint(1);
            ui.status(p === 1 ? (id === 7 ? '두 변을 이었어요!' : k + '개를 이었어요!') : seats[1] + '이 이었어요');
            ui.later(() => ui.victor(p - 1), Math.min(1100, lit + 120));
          };
          actions.set(i, {
            // The generic pick only plays when the AI's own search finds nothing.
            weight: id === 7 ? 0 : line(landing, p) * 2 + line(landing, 3 - p) - Math.abs((landing % w) - (w - 1) / 2) * 0.1,
            play: () => {
              // A finger on a tiny intersection first aims (ghost stone and cross hairs).
              if (pointer?.touch && ui.mine && aim !== i) {
                pointer.touch = false;
                aim = i;
                // Aiming places nothing: a light tick, not the stone.
                ui.sfx('tick');
                ui.buzz('tap');
                ui.paint();
                return;
              }
              if (pointer) pointer.touch = false;
              place();
            },
          });
        });
        // The stones are stored by seat (1 mine); black is whoever opened.
        stones(ui, first ? board.map((v) => (v ? 3 - v : 0)) : board, w, actions, id === 7 ? 'hex' : id === 4 ? 'drop' : 'goban');
        const names = [seats[0], ui.duo ? seats[1] : 'AI'];
        ui.score(names[0] + (id === 4 ? ' 빨강 · ' : id === 7 ? ' 빨강 · ' : first ? ' 백 · ' : ' 흑 · ') + names[1] + (id === 4 ? ' 노랑' : id === 7 ? ' 파랑' : first ? ' 흑' : ' 백') + (renju ? ' · 렌주' : ''));
        dress();
        if (waiting) ui.status('흑(AI)이 먼저 둡니다');
        // Hex: the swap rule is chosen before the first stone.
        if (id === 7 && !ui.turn && !ui.ended && !board.some(Boolean))
          optionRow(ui, '스왑 규칙', [[false, '끔'], [true, '켬']], swap, (v) => {
            swap = v;
            remember('hex-swap', v);
            ui.paint();
          }).classList.add('hex-swap');
        else if (id === 7 && ui.duo && ui.turn===1 && swap && !swapped && !ui.ended && board.filter(Boolean).length===1) {
          const row=ui.row();
          row.classList.add('ww-optrow');
          ui.button(row,'첫 돌 스왑',swapNow,'opt-key');
        } else if (id === 7) optionGap(ui);
        holdTaps(ui);
      };
    },
    id === 7
      ? { options: [{ key: 'hex-size', label: '판 크기', list: hexSizes.map((n) => [n, n + '×' + n]), fallback: 11 }] }
      : id === 10
      ? { options: [
          { key: 'gomoku-first', label: '선공', list: [[0, '나 · 흑'], [1, 'AI · 흑']], fallback: 0 },
          { key: 'gomoku-renju', label: '렌주', list: [[false, '끔'], [true, '켬']], fallback: false },
        ] }
      : undefined,
  );
}

// Reversi: corners are gold, the squares beside an empty corner give it away.
const squareWorth = [
  100, -20, 10, 5, 5, 10, -20, 100,
  -20, -50, -2, -2, -2, -2, -50, -20,
  10, -2, 1, 1, 1, 1, -2, 10,
  5, -2, 1, 0, 0, 1, -2, 5,
  5, -2, 1, 0, 0, 1, -2, 5,
  10, -2, 1, 1, 1, 1, -2, 10,
  -20, -50, -2, -2, -2, -2, -50, -20,
  100, -20, 10, 5, 5, 10, -20, 100,
];
const rays = [...orth, ...diag];
// Every legal square for p on board b, with the discs it turns.
function reversiMoves(b, p) {
  const result = new Map();
  for (let i = 0; i < 64; i++) {
    if (b[i]) continue;
    const flips = [],
      x0 = i % 8,
      y0 = i >> 3;
    for (const [dx, dy] of rays) {
      let x = x0 + dx,
        y = y0 + dy;
      const ray = [];
      while (x >= 0 && y >= 0 && x < 8 && y < 8 && b[y * 8 + x] === 3 - p) {
        ray.push(y * 8 + x);
        x += dx;
        y += dy;
      }
      if (ray.length && x >= 0 && y >= 0 && x < 8 && y < 8 && b[y * 8 + x] === p) flips.push(...ray);
    }
    if (flips.length) result.set(i, flips);
  }
  return result;
}
register(
  15,
  '자신의 돌 사이에 상대 돌이 끼도록 놓으면 그 줄을 뒤집습니다. 양쪽 모두 둘 수 없으면 돌이 많은 쪽이 승리합니다. 흑이 먼저 두며, 첫 수 전에 백을 고를 수 있습니다.',
  (ui) => {
    const b = Array(64).fill(0);
    b[27] = b[36] = 2;
    b[28] = b[35] = 1;
    // My colour: 1 black (first) or 2 white. The AI plays the other.
    // Two people at one device: the first seat is black.
    let me = ui.duo ? 1 : setting('reversi-side', 1, [1, 2]);
    const colour = (turn) => (turn ? 3 - me : me),
      seatOf = (c) => (c === me ? 0 : 1);
    // Display state only: the disc just placed, the discs it turned and a skipped turn.
    let last = -1,
      turned = [],
      skipped = 0;
    // How far each turned disc lies from the placed one: the flips run outward in that order.
    let rank = new Map();
    const STEP = 70,
      FIRST = 110;
    // Pressing a legal square marks the discs it would turn; lifting or sliding away clears them.
    let preview = null;
    const unpreview = () => {
      preview?.forEach((el) => el.classList.remove('would-flip'));
      preview = null;
    };
    ui.board.addEventListener(
      'pointerdown',
      (e) => {
        unpreview();
        const cell = e.target.closest?.('.reversi .cell[data-flips]');
        if (!cell || cell.disabled) return;
        const cells = cell.parentElement.children;
        preview = cell.dataset.flips.split(' ').map((j) => cells[j]);
        preview.forEach((el) => el.classList.add('would-flip'));
        preview.x = e.clientX;
        preview.y = e.clientY;
      },
      { signal: ui.signal },
    );
    ui.board.addEventListener(
      'pointermove',
      (e) => {
        if (preview && Math.hypot(e.clientX - preview.x, e.clientY - preview.y) > 10) unpreview();
      },
      { signal: ui.signal },
    );
    for (const type of ['pointerup', 'pointercancel']) ui.board.addEventListener(type, unpreview, { signal: ui.signal });
    const moves = (p) => reversiMoves(b, p);
    const fresh = () => b.filter(Boolean).length === 4;
    // Search: alpha-beta over the square table, mobility and, at the end, the disc count.
    // One more ply decides nearly every game here, so the levels share the depth (three plies,
    // four from 어려움) and differ by how often they lapse to the second or third best square.
    function best(side) {
      const rules = {
        moves: (s) => {
          const list = [...reversiMoves(s.b, s.p).keys()].sort((x, y) => squareWorth[y] - squareWorth[x]);
          if (list.length) return list;
          return reversiMoves(s.b, 3 - s.p).size ? [-1] : [];
        },
        next: (s, i) => {
          const c = s.b.slice();
          if (i >= 0) for (const j of [i, ...reversiMoves(s.b, s.p).get(i)]) c[j] = s.p;
          return { b: c, p: 3 - s.p };
        },
        value: (s) => {
          const mine = reversiMoves(s.b, side).size,
            theirs = reversiMoves(s.b, 3 - side).size;
          let discs = 0,
            place = 0;
          for (let i = 0; i < 64; i++) {
            if (!s.b[i]) continue;
            const sign = s.b[i] === side ? 1 : -1;
            discs += sign;
            // A square beside a corner only hurts while the corner is empty.
            const w = squareWorth[i] < 0 && s.b[[0, 7, 56, 63].find((c) => Math.abs((c % 8) - (i % 8)) <= 1 && Math.abs((c >> 3) - (i >> 3)) <= 1)] ? 0 : squareWorth[i];
            place += sign * w;
          }
          if (!mine && !theirs) return discs > 0 ? 1e6 + discs : discs < 0 ? -1e6 + discs : 0;
          const filled = s.b.filter(Boolean).length;
          return place + (mine - theirs) * 6 + (filled > 52 ? discs * 4 : 0);
        },
        mine: (s) => s.p === side,
      };
      return deepen({ b: b.slice(), p: side }, rules, { ms: effort(ui.level, [3, 3, 4]).ms, depth: ui.level === 'hard' || ui.level === 'hell' ? 4 : 3, slip: { easy: 0.4, normal: 0.15, hard: 0.1 }[ui.level] || 0 }).move;
    }
    ui.ai(() => {
      // The seat to move: the computer's (1), or a TV seat whose player has left.
      const mine = colour(ui.turn);
      if (!moves(mine).size) return null;
      const i = best(mine);
      return i == null || i < 0 ? null : ui.cell(i);
    });
    ui.hint(() => {
      const i = best(me);
      return i == null || i < 0 ? null : { el: ui.cell(i), message: '반짝이는 칸이 좋아 보여요' };
    });
    const keep = () => ({ b: b.slice(), me });
    const put = (s) => {
      s.b.forEach((v, i) => (b[i] = v));
      me = s.me === 2 && !ui.duo ? 2 : 1;
      last = -1;
      turned = [];
      skipped = 0;
    };
    ui.undo(keep, put);
    ui.save(keep);
    ui.restore(put);
    let opened = false;
    return () => {
      const p = colour(ui.turn),
        actions = new Map();
      // White chosen: black (the AI) opens, a moment after the board is shown.
      const waiting = !ui.turn && !ui.ended && p !== 1 && fresh();
      const legal = waiting ? new Map() : moves(p);
      if (waiting) {
        opened = true;
        ui.later(() => ui.paint(1), 520);
      } else if (opened && !ui.turn) {
        // The AI's opening disc is down: 무르기 now steps back to here, not to the empty board.
        opened = false;
        ui.undo(keep, put);
      }
      for (const [i, flips] of legal)
        actions.set(i, {
          weight: flips.length + ([0, 7, 56, 63].includes(i) ? 30 : 0),
          play: () => {
            for (const j of [i, ...flips]) b[j] = p;
            const next = moves(3 - p).size ? 3 - p : p;
            last = i;
            turned = flips;
            skipped = next === p ? seatOf(3 - p) + 1 : 0;
            rank = new Map(
              flips.map((j) => [j, Math.max(Math.abs((j % 8) - (i % 8)), Math.abs((j >> 3) - (i >> 3)))]),
            );
            const far = Math.max(...rank.values()),
              done = FIRST + far * STEP + 200;
            // The disc goes down, then one flip click per ring outward, climbing in pitch.
            ui.sfx('stone');
            ui.seq('flip', far, { step: STEP / 1000, rise: 0.7, delay: FIRST / 1000, gain: Math.min(1.3, 0.8 + flips.length * 0.06) });
            if (ui.mine) ui.buzz(flips.length >= 5 ? 'heavy' : 'commit');
            if (skipped) ui.sfx('check', { delay: (done + 60) / 1000 });
            ui.hold(done - 380 + (skipped ? 450 : 0));
            ui.paint(seatOf(next));
            ui.fx(ui.cell(i), 'land');
            ui.fx('#score', 'bump', { delay: done - 200 });
            if (!moves(next).size) {
              const a = b.filter((v) => v === me).length,
                c = b.filter((v) => v === 3 - me).length;
              // Nobody can move, so nothing can be tapped while the last flips finish.
              ui.later(() => ui.victor(a === c ? -1 : a > c ? 0 : 1), done);
            }
          },
        });
      const name = (c) => (c === 1 ? '흑' : '백');
      ui.score(
        seats[0] + '(' + name(me) + ') ' + b.filter((v) => v === me).length + ' · ' + (ui.duo ? seats[1] : 'AI') + '(' + name(3 - me) + ') ' + b.filter((v) => v === 3 - me).length,
      );
      stones(ui, b, 8, actions, 'reversi');
      const grid = ui.board.querySelector('.board-grid'),
        cells = [...grid.children];
      grid.classList.add('no-land');
      if (cells[last]) cells[last].classList.add('last-move');
      else grid.classList.add('no-last-move');
      for (const j of turned) {
        cells[j].classList.add('flipped');
        stagger(cells[j], FIRST - 80 + (rank.get(j) - 1) * STEP);
      }
      if (ui.mine && !ui.ended) for (const [j, flips] of legal) cells[j].dataset.flips = flips.join(' ');
      cells.forEach((cell, i) => {
        if (actions.has(i)) return;
        ui.why(
          cell,
          waiting
            ? '흑(AI)이 먼저 둡니다. 잠시 기다려 주세요.'
            : b[i]
              ? '이미 돌이 있는 칸이에요. 점이 찍힌 칸에 두세요.'
              : '여기에 두면 뒤집을 돌이 없어요. 점이 찍힌 칸에 두세요.',
        );
      });
      if (waiting) ui.status('흑(AI)이 먼저 둡니다');
      else if (skipped && !ui.ended)
        ui.status(
          ui.duo
            ? seats[1 - ui.turn] + '은 둘 곳이 없어 건너뜁니다 · ' + seats[ui.turn] + ' 차례'
            : skipped === 2 ? 'AI 1은 둘 곳이 없어 건너뜁니다 · 내 차례' : '둘 곳이 없어 건너뜁니다 · AI 1의 차례',
        );
      else if (ui.mine && !ui.ended) ui.status((ui.duo ? seats[ui.turn] + '(' + name(p) + ') 차례' : '내 차례') + ' · 점 찍힌 칸에 두세요');
      // The colour is chosen before the first disc: black opens, white answers.
      if (!ui.turn && !ui.ended && fresh() && !ui.duo)
        optionRow(ui, '내 돌', [[1, '흑 · 먼저'], [2, '백 · 나중']], me, (v) => {
          me = v;
          remember('reversi-side', v);
          ui.paint(0);
        });
      else optionGap(ui);
      holdTaps(ui);
    };
  },
);
register(
  1,
  '내 쪽 구덩이를 골라 반시계 방향으로 씨앗을 한 알씩 놓습니다. 내 창고에서 끝나면 한 번 더 둡니다. 내 빈 구덩이에서 끝나면 맞은편 씨앗을 잡습니다.',
  (ui) => {
    const pits = Array(14).fill(4);
    pits[6] = pits[13] = 0;
    // Display state only: what the last sowing changed, and a line about it.
    let changed = new Map(),
      note = '',
      noteByAi = false;
    // The last sowing as a sequence, played once on the next paint: when each seed lands.
    let sow = null;
    const gems = ['amber', 'emerald', 'sapphire', 'turquoise'];
    // One sowing from pit i on a copy of the pits: the rules, shared by play, the AI, the hint
    // and the preview under the finger. The side to move owns pit i.
    function sowing(from, i) {
      const pits = from.slice(),
        p = i > 6 ? 1 : 0,
        offset = p * 7,
        store = offset + 6,
        path = [];
      let n = pits[i],
        at = i;
      pits[i] = 0;
      while (n) {
        at = (at + 1) % 14;
        if (at === (store + 7) % 14) continue;
        pits[at]++;
        path.push(at);
        n--;
      }
      let caught = 0;
      if (at >= offset && at < store && pits[at] === 1 && pits[12 - at]) {
        caught = pits[12 - at];
        pits[store] += 1 + pits[12 - at];
        pits[12 - at] = pits[at] = 0;
      }
      const over = [0, 7].some((o) => pits.slice(o, o + 6).every((v) => !v));
      const swept = over ? pits.reduce((a, v, j) => (j === 6 || j === 13 ? a : a + v), 0) : 0;
      if (over)
        for (const o of [0, 7])
          for (let j = o; j < o + 6; j++) {
            pits[o + 6] += pits[j];
            pits[j] = 0;
          }
      return { pits, path, at, caught, over, swept, store, again: at === store && !over, p };
    }
    // Search: minimax 2/4/8/10 plies by difficulty; an extra turn keeps the same side to move.
    // Every ply counts in mancala, so the lower levels also lapse now and then (slip: the second
    // or third best sowing) to keep each step up the ladder a fair climb rather than a wall.
    function best(side) {
      const extra = (s, i) => (i + s.pits[i]) % 14 === s.p * 7 + 6;
      const rules = {
        moves: (s) => (s.over ? [] : range(6).map((n) => n + s.p * 7).filter((i) => s.pits[i]).sort((a, b) => extra(s, b) - extra(s, a))),
        next: (s, i) => {
          const r = sowing(s.pits, i);
          return { pits: r.pits, p: r.again ? s.p : 1 - s.p, over: r.over };
        },
        value: (s) => {
          const own = s.pits[side * 7 + 6] - s.pits[13 - side * 7];
          if (s.over) return own > 0 ? 1e6 + own : own < 0 ? -1e6 + own : 0;
          let row = 0;
          for (let n = 0; n < 6; n++) row += s.pits[side * 7 + n] - s.pits[7 - side * 7 + n];
          return own + row * 0.15;
        },
        mine: (s) => s.p === side,
      };
      return deepen({ pits: pits.slice(), p: side, over: false }, rules, { ...effort(ui.level, [2, 4, 8]), slack: ui.level === 'easy' ? 1 : 0, slip: { easy: 0.3, normal: 0.2, hard: 0.08 }[ui.level] || 0 }).move;
    }
    const pitEl = (i) => ui.board.querySelector('.mancala [data-pit="' + i + '"]');
    ui.ai(() => {
      const i = best(ui.turn);
      return i == null ? null : pitEl(i);
    });
    ui.hint(() => {
      const i = best(0);
      return i == null ? null : { el: pitEl(i), message: '빛나는 구덩이가 좋아 보여요' };
    });
    const keep = () => ({ pits: pits.slice() });
    const put = (s) => {
      s.pits.forEach((v, j) => (pits[j] = v));
      changed = new Map();
      note = '';
      sow = null;
    };
    ui.undo(keep, put);
    ui.save(keep);
    ui.restore(put);
    // Pressing a pit of mine shows where its seeds run and where the last one lands.
    let shown = [];
    const unshow = () => {
      for (const el of shown) {
        delete el.dataset.seed;
        delete el.dataset.badge;
      }
      shown = [];
    };
    ui.board.addEventListener('pointerdown', (e) => {
      unshow();
      const pit = e.target.closest?.('.mancala .pit.movable[data-pit]');
      if (!pit || pit.disabled || !ui.mine || ui.ended) return;
      const r = sowing(pits, Number(pit.dataset.pit));
      r.path.forEach((j, n) => {
        const el = pitEl(j);
        if (!el) return;
        if (n < r.path.length - 1) {
          if (!el.dataset.seed) {
            el.dataset.seed = 'path';
            shown.push(el);
          }
          return;
        }
        el.dataset.seed = 'end';
        el.dataset.badge = r.caught ? '잡기 +' + (r.caught + 1) : r.again ? '+1턴' : '';
        shown.push(el);
      });
      shown.x = e.clientX;
      shown.y = e.clientY;
    }, { signal: ui.signal });
    ui.board.addEventListener('pointermove', (e) => {
      if (shown.length && Math.hypot(e.clientX - shown.x, e.clientY - shown.y) > 10) unshow();
    }, { signal: ui.signal });
    for (const type of ['pointerup', 'pointercancel']) ui.board.addEventListener(type, unshow, { signal: ui.signal });
    return () => {
      const p = ui.turn,
        offset = p * 7,
        store = offset + 6;
      // 같은 기기 2인: the far row is the second person's, so the words name the seats.
      const duo = ui.duo,
        rowOf = (q) => (q ? '윗줄' : '아래 줄');
      ui.score((duo ? seats[0] : '나') + ' ' + pits[6] + '  ·  ' + (duo ? seats[1] : '상대') + ' ' + pits[13]);
      const grid = ui.grid(6, 'mancala'),
        sowed = sow;
      sow = null;
      for (const i of [13, ...range(6).map((n) => 12 - n), 6, ...range(6)]) {
        const isStore = i === 6 || i === 13;
        const legal = !isStore && i >= offset && i < store && pits[i] > 0;
        const el = ui.button(
          grid,
          pits[i],
          legal
            ? () => {
                const before = pits.slice(),
                  { pits: after, path, at, caught, over, swept } = sowing(pits, i);
                after.forEach((v, j) => (pits[j] = v));
                changed = new Map();
                pits.forEach((v, j) =>
                  changed.set(j, j === i ? 'origin' : v > before[j] ? 'sown' : v < before[j] ? 'taken' : ''),
                );
                noteByAi = !!p;
                note = over
                  ? ''
                  : duo
                    ? caught
                      ? seats[p] + ': 맞은편 씨앗 ' + caught + '개를 잡았어요'
                      : at === store
                        ? seats[p] + ': 창고에서 끝났어요 · 한 번 더 두세요'
                        : ''
                  : caught
                    ? (p ? seats[1] + '이 ' : '') + '맞은편 씨앗 ' + caught + '개를 잡았어요'
                    : at === store
                      ? p
                        ? seats[1] + '이 창고에서 끝나 한 번 더 둡니다'
                        : '창고에서 끝났어요 · 한 번 더 두세요'
                      : '';
                // One seed after another, as a hand sows them; a long sowing plays faster.
                const step = Math.min(75, 760 / path.length),
                  end = 70 + path.length * step;
                sow = { path, step, end, store, caught, opp: 12 - at, extra: at === store && !over, over };
                ui.sfx('scoop', { gain: 0.8 });
                const beats = Math.min(24, path.length);
                ui.seq('seed', beats, { step: (path.length * step) / beats / 1000, rise: Math.min(0.35, 6 / beats), delay: 0.07 });
                if (caught) {
                  ui.sfx('thock', { delay: (end + 40) / 1000 });
                  ui.seq('seed', Math.min(6, caught + 1), { step: 0.03, rise: 1, delay: (end + 90) / 1000, gain: 0.8 });
                  if (ui.mine) ui.buzz('capture');
                } else if (sow.extra) ui.sfx('chime', { delay: (end + 30) / 1000 });
                if (swept) ui.seq('seed', Math.min(8, swept), { step: 0.035, delay: (end + 80) / 1000, gain: 0.7 });
                ui.hold(end + (caught ? 300 : 180));
                ui.paint(at === store ? p : 1 - p);
                // Nobody can sow once the rows are swept, so the result waits for the seeds.
                if (over) ui.later(() => ui.victor(pits[6] === pits[13] ? -1 : pits[6] > pits[13] ? 0 : 1), Math.min(1100, end + 300));
              }
            : null,
          isStore ? 'pit mancala-store ' + (i === 6 ? 'mine' : 'theirs') : 'pit ' + (i < 6 ? 'mine' : 'theirs'),
          (i + pits[i]) % 14 === store ? 10 : 0,
          (duo ? seats[i > 6 ? 1 : 0] + (isStore ? ' 창고 ' : ' 구덩이 ') : isStore ? (i === 6 ? '내 창고 ' : '상대 창고 ') : (i < 6 ? '내 구덩이 ' : '상대 구덩이 ')) +
            pits[i] +
            '개',
        );
        el.dataset.pit = i;
        el.addEventListener('table-preview',({detail})=>{
          const move=sowing(pits,i);
          detail.marks=[ui.board.querySelector('[data-pit="'+move.at+'"]')];
          detail.message=(move.at===move.store?'창고':(move.at%7+1)+'번 구덩이')+(move.again?' · 추가 차례':move.caught?' · '+move.caught+'개 잡기':'');
        });
        const mark = changed.get(i);
        if (mark) el.classList.add(mark);
        if (legal && ui.mine && !ui.ended) el.classList.add('movable');
        if (!legal)
          ui.why(
            el,
            duo && (isStore || i > 6 !== !!p)
              ? (isStore ? '창고에서는 씨앗을 뿌릴 수 없어요. ' : '상대 구덩이예요. ') + rowOf(p) + ' ' + seats[p] + ' 구덩이를 고르세요.'
              : isStore
              ? '창고에서는 씨앗을 뿌릴 수 없어요. 아래 줄 내 구덩이를 고르세요.'
              : i > 6 && !duo
                ? '상대 구덩이예요. 아래 줄 내 구덩이를 고르세요.'
                : '빈 구덩이는 고를 수 없어요. 씨앗이 있는 구덩이를 고르세요.',
          );
        const count = document.createElement('b');
        count.textContent = pits[i];
        el.replaceChildren(count);
        if (isStore) el.append(element('em', '', duo ? seats[i === 6 ? 0 : 1] + ' 창고' : i === 6 ? '내 창고' : '상대 창고'));
        // Store seeds sit in their own area, clear of the label and the count.
        const bed = isStore ? element('span', 'seeds') : el;
        if (isStore) el.append(bed);
        const seeds = Math.min(isStore ? 18 : 9, pits[i]);
        // When this pit's seeds of the last sowing land (ms), the newest seed last.
        const lands = [];
        if (sowed) {
          sowed.path.forEach((j, n) => j === i && lands.push(70 + n * sowed.step));
          if (i === sowed.store) for (let c = 0; c <= sowed.caught && sowed.caught; c++) lands.push(sowed.end + 90 + c * 30);
          if (sowed.over && isStore) for (let c = 0; c < 4; c++) lands.push(sowed.end + 80 + c * 35);
          if (pits[i] === 0 || (!isStore && sowed.over)) lands.length = 0;
          if (lands.length) {
            count.classList.add('arrive');
            stagger(count, lands.at(-1) - 60);
          }
          if (i === sowed.opp && sowed.caught) ui.fx(el, 'capture', { delay: sowed.end, color: '#e0604a' });
          if (i === sowed.store && (sowed.extra || sowed.caught)) ui.fx(el, 'glow', { delay: sowed.end + 40 });
        }
        for (let n = 0; n < seeds; n++) {
          const seed = document.createElement('i'),
            angle = n * 2.4;
          const radius = (isStore ? 10 : 12) * Math.sqrt(n);
          seed.style.left = (isStore ? 50 : 48) + Math.cos(angle) * radius + '%';
          seed.style.top = (isStore ? 50 : 52) + Math.sin(angle) * radius + '%';
          seed.className = gems[(n + i) % gems.length];
          const arrival = seeds - 1 - n < lands.length ? lands[lands.length - (seeds - n)] : -1;
          if (arrival >= 0) {
            seed.classList.add('arrive');
            stagger(seed, Math.max(0, arrival - 90));
          }
          bed.append(seed);
        }
      }
      // The note about the last sowing is shown for one paint; on my turn it also says so.
      const shown = note;
      note = '';
      if (duo && !ui.ended) ui.status(shown || seats[p] + ' 차례 · ' + rowOf(p) + ' 구덩이를 고르세요');
      else if (shown && !ui.ended) ui.status(shown + (!p && noteByAi ? ' · 내 차례' : ''));
      else if (!p && !ui.ended) ui.status('내 차례 · 아래 줄 구덩이를 고르세요');
      holdTaps(ui);
    };
  },
);
register(
  2,
  '점 사이에 선을 그으세요. 상자의 네 번째 변을 그은 사람이 한 점을 얻고 다시 둡니다. 첫 선을 긋기 전에 판 크기를 고를 수 있습니다.',
  (ui) => {
    // Board size in boxes (wide × tall); the grid holds dots, lines and boxes on alternate cells.
    const sizes = ['3x3', '4x4', '5x5', '6x4'];
    let size = setting('dots-size', '6x4', sizes),
      side, rows, totalBoxes;
    const edges = new Set(),
      owners = new Map(),
      scores = [0, 0];
    // Display state only: who drew each line, the latest line and a line about it.
    const drawnBy = new Map();
    let firstDot = null, lastEdge = -1,
      note = '',
      fresh = [];
    function setup(value) {
      size = value;
      const [bw, bh] = size.split('x').map(Number);
      side = bw * 2 + 1;
      rows = bh * 2 + 1;
      totalBoxes = bw * bh;
    }
    setup(size);
    const edgesOf = (i) => [i - 1, i + 1, i - side, i + side];
    // ---- AI and hint ----
    const isBox = (j) => j >= 0 && j < side * rows && (j % side) % 2 === 1 && Math.floor(j / side) % 2 === 1;
    const boxesBy = (i) => (Math.floor(i / side) % 2 ? [i - 1, i + 1] : [i - side, i + side]).filter(isBox);
    const allEdges = () => range(side * rows).filter((i) => (i % side) % 2 !== Math.floor(i / side) % 2);
    const sides = (set, j) => edgesOf(j).filter((e) => set.has(e)).length;
    // Taking: a line that closes a box. Safe: a line that gives no box a third side.
    const closes = (set, e) => boxesBy(e).some((j) => sides(set, j) === 3);
    const safe = (set, e) => boxesBy(e).every((j) => sides(set, j) < 2);
    // Safe lines still to be drawn, played out greedily: its parity says who must open a chain.
    function safeLeft(set) {
      const copy = new Set(set);
      let n = 0;
      for (const e of allEdges())
        if (!copy.has(e) && safe(copy, e)) {
          copy.add(e);
          n++;
        }
      return n;
    }
    // How many boxes a line hands to the player who answers it (they take every box they can).
    function giveaway(set, e) {
      const copy = new Set(set);
      copy.add(e);
      let got = 0,
        more = true;
      while (more) {
        more = false;
        for (const f of allEdges())
          if (!copy.has(f) && closes(copy, f)) {
            got += boxesBy(f).filter((j) => sides(copy, j) === 3).length;
            copy.add(f);
            more = true;
          }
      }
      return got;
    }
    // The chains left (box counts): boxes with two or three sides drawn, joined through undrawn
    // lines. A box with fewer sides is where chains branch: taking a chain stops there, so it
    // splits them rather than joining them. skip: boxes to leave out.
    function chains(set, skip = []) {
      const seen = new Set(skip),
        out = [];
      for (let j = 0; j < side * rows; j++) {
        if (!isBox(j) || seen.has(j) || sides(set, j) === 4 || sides(set, j) < 2) continue;
        let n = 0;
        const todo = [j];
        seen.add(j);
        while (todo.length) {
          const k = todo.pop();
          n++;
          for (const e of edgesOf(k))
            if (!set.has(e))
              for (const m of boxesBy(e)) if (!seen.has(m) && sides(set, m) < 4 && sides(set, m) >= 2) seen.add(m), todo.push(m);
        }
        out.push(n);
      }
      return out.sort((a, b) => a - b);
    }
    // Score (mine minus theirs) for the side whose opponent must open one of these chains next:
    // the opener picks the chain; the taker takes it all and opens next, or (3 boxes and more)
    // hands its last two back and keeps the opponent opening.
    const control = new Map();
    function controlWorth(list) {
      if (!list.length) return 0;
      const key = list.join();
      if (control.has(key)) return control.get(key);
      let worst = Infinity;
      for (const c of new Set(list)) {
        const rest = list.slice();
        rest.splice(rest.indexOf(c), 1);
        const g = controlWorth(rest);
        worst = Math.min(worst, Math.max(c - g, c >= 3 ? c - 4 + g : -Infinity));
      }
      control.set(key, worst);
      return worst;
    }
    // The safe-line race read to the end: the side left with no safe line opens the chains, so each
    // end is worth controlWorth to the other side. The safe line with the best end, or null when
    // too many safe lines are left to read in time (the parity count decides then).
    function controlMove(quiet) {
      // 지옥 starts reading the race early (from 24 safe lines left, 어려움 only from 8) and has more
      // time for it; both stop at a time cap, as the other tables' searches do, and the parity
      // count decides then.
      const hell = ui.level === 'hell';
      if (quiet.length > (hell ? 24 : 8)) return null;
      const stop = performance.now() + (hell ? 700 : 300);
      // Lines and boxes by compact number; a side count per box; the drawn lines as two bit words.
      const E = allEdges(),
        B = range(side * rows).filter(isBox),
        eAt = new Map(E.map((e, k) => [e, k])),
        bAt = new Map(B.map((j, k) => [j, k])),
        eBoxes = E.map((e) => boxesBy(e).map((j) => bAt.get(j))),
        bEdges = B.map((j) => edgesOf(j).map((e) => eAt.get(e))),
        drawn = new Uint8Array(E.length),
        cnt = new Int8Array(B.length);
      let lo = 0,
        hi = 0,
        ply = 0,
        nodes = 0;
      const flip = (k) => (k < 30 ? (lo ^= 1 << k) : (hi ^= 1 << (k - 30)));
      const draw = (k) => {
        drawn[k] = 1;
        flip(k);
        for (const b of eBoxes[k]) cnt[b]++;
      };
      const undraw = (k) => {
        drawn[k] = 0;
        flip(k);
        for (const b of eBoxes[k]) cnt[b]--;
      };
      E.forEach((e, k) => edges.has(e) && draw(k));
      lo = hi = 0;
      const isSafe = (k) => !drawn[k] && eBoxes[k].every((b) => cnt[b] < 2);
      const safeList = () => {
        const out = [];
        for (let k = 0; k < E.length; k++) if (isSafe(k)) out.push(k);
        return out;
      };
      // A sacrifice: line k hands over one or two boxes, taken along the chain; null otherwise.
      function gift(k) {
        if (drawn[k] || eBoxes[k].some((b) => cnt[b] === 3) || eBoxes[k].every((b) => cnt[b] < 2)) return null;
        const add = [k];
        draw(k);
        let got = 0;
        const todo = eBoxes[k].filter((b) => cnt[b] === 3);
        while (todo.length && got <= 2) {
          const b = todo.pop();
          if (cnt[b] !== 3) continue;
          const f = bEdges[b].find((x) => !drawn[x]);
          draw(f);
          add.push(f);
          for (const c of eBoxes[f]) {
            if (cnt[c] === 4) got++;
            else if (cnt[c] === 3) todo.push(c);
          }
        }
        for (let i = add.length - 1; i >= 0; i--) undraw(add[i]);
        return got >= 1 && got <= 2 ? { add, k: got } : null;
      }
      function movesFrom(list) {
        const out = list.map((k) => ({ add: [k], k: 0 }));
        const gifts = [];
        for (let k = 0; k < E.length; k++) {
          const g = gift(k);
          if (g) gifts.push(g);
        }
        gifts.sort((x, y) => x.k - y.k);
        return out.concat(gifts.slice(0, 2));
      }
      // The chains left once no safe line is (as chains(): branch boxes split them).
      function chainsNow() {
        const seen = new Uint8Array(B.length),
          out = [];
        for (let s0 = 0; s0 < B.length; s0++) {
          if (seen[s0] || cnt[s0] === 4 || cnt[s0] < 2) continue;
          let n = 0;
          const todo = [s0];
          seen[s0] = 1;
          while (todo.length) {
            const b = todo.pop();
            n++;
            for (const e of bEdges[b])
              if (!drawn[e]) for (const c of eBoxes[e]) if (!seen[c] && cnt[c] < 4 && cnt[c] >= 2) (seen[c] = 1), todo.push(c);
          }
          out.push(n);
        }
        return out.sort((x, y) => x - y);
      }
      // Worth for the side to move (its boxes minus the other's from here), alpha-beta with a
      // table of positions. After a sacrifice of k boxes the opponent, having taken them, moves:
      // the mover's worth is -k - (the opponent's worth).
      const memo = new Map();
      function worth(alpha, beta) {
        const list = safeList();
        if (!list.length) return -controlWorth(chainsNow());
        if ((++nodes & 63) === 0 && performance.now() > stop) throw stop;
        const key = lo + ',' + hi + ',' + (ply & 1),
          hit = memo.get(key);
        if (hit && (hit.f === 0 || (hit.f > 0 && hit.v >= beta) || (hit.f < 0 && hit.v <= alpha))) return hit.v;
        const from = alpha;
        let top = -Infinity;
        for (const m of movesFrom(list)) {
          const v = -m.k - after(m, -beta - m.k, -alpha - m.k);
          if (v > top) top = v;
          if (top > alpha) alpha = top;
          if (alpha >= beta) break;
        }
        memo.set(key, { v: top, f: top <= from ? -1 : top >= beta ? 1 : 0 });
        return top;
      }
      function after(m, alpha, beta) {
        for (const k of m.add) draw(k);
        ply++;
        try {
          return worth(alpha, beta);
        } finally {
          ply--;
          for (let i = m.add.length - 1; i >= 0; i--) undraw(m.add[i]);
        }
      }
      try {
        let top = -Infinity,
          pick = null;
        const list = quiet.map((e) => eAt.get(e)).filter((k) => k !== undefined && isSafe(k));
        for (const m of movesFrom(list)) {
          // Only a better move matters past the first: its reply is searched in a narrowed window.
          const v = -m.k - after(m, -Infinity, top === -Infinity ? Infinity : -m.k - top);
          if (v > top) (top = v), (pick = E[m.add[0]]);
        }
        return pick;
      } catch (e) {
        if (e !== stop) throw e;
        return null;
      }
    }
    // The chain rule (hard, and the hint): take what is free unless the last two boxes of a chain
    // are better left to the opponent; with safe lines left, keep their parity; else open the
    // smallest chain.
    function smart() {
      // The double-cross and the parity count are the 어려움 player's; the hint (read as 보통) only takes what is free and stays safe.
      const deep = ui.level === 'hard' || ui.level === 'hell';
      const open = allEdges().filter((e) => !edges.has(e)),
        taking = open.filter((e) => closes(edges, e)),
        quiet = open.filter((e) => safe(edges, e));
      if (taking.length) {
        const left = totalBoxes - owners.size;
        if (deep && !quiet.length && taking.length === 1 && left > 2) {
          // A 2-box chain end: box A has three sides, its open side leads into box B with two.
          // Drawing B's far side instead leaves both boxes to the opponent, who must then open the next chain.
          const e = taking[0],
            a = boxesBy(e).find((j) => sides(edges, j) === 3),
            b = boxesBy(e).find((j) => j !== a);
          if (b !== undefined && sides(edges, b) === 2) {
            const far = edgesOf(b).find((f) => f !== e && !edges.has(f));
            const beyond = boxesBy(far).filter((j) => j !== b);
            // B must end the chain (its far side the edge or a taken box); hand the two back when keeping
            // the opponent opening is worth more than the two boxes.
            if (beyond.every((j) => sides(edges, j) === 4) && controlWorth(chains(edges, [a, b])) > 2) return far;
          }
        }
        return taking[random(taking.length)];
      }
      if (quiet.length) {
        const won = deep ? controlMove(quiet) : null;
        if (won != null) return won;
        const even = !deep ? [] : quiet.filter((e) => {
          const copy = new Set(edges);
          copy.add(e);
          return safeLeft(copy) % 2 === 0;
        });
        const list = even.length ? even : quiet;
        return list[random(list.length)];
      }
      // A chain must be opened: the one that costs least once the rest is played out (어려움), or the smallest.
      let least = Infinity,
        pick = null;
      const all = deep ? chains(edges) : null;
      for (const e of open) {
        const n = giveaway(edges, e);
        let cost = n;
        if (deep) {
          const rest = all.slice();
          const at = rest.indexOf(n);
          if (at >= 0) rest.splice(at, 1);
          const g = controlWorth(rest);
          cost = Math.max(n - g, n >= 3 ? n - 4 + g : -Infinity) + n * 1e-3;
        }
        if (cost < least) (least = cost), (pick = e);
      }
      return pick;
    }
    const lineEl = (e) => ui.board.querySelector('.dots')?.children[e] || null;
    // 보통 plays the hint's rule (a free box, a safe line, else the smallest chain); 쉬움 plays it
    // half the time and the line weights otherwise (a free box, a safe line, else any chain).
    ui.choose((opts, level) => (level === 'easy' && Math.random() < 0.5 ? pickByLevel(opts, 'normal') : lineEl(smart())));
    ui.hint(() => {
      const e = smart();
      return e == null ? null : { el: lineEl(e), message: '빛나는 선이 좋아 보여요' };
    });
    const keep = () => ({ size, edges: [...edges], owners: [...owners], scores: scores.slice(), drawnBy: [...drawnBy] });
    const put = (s) => {
      setup(sizes.includes(s.size) ? s.size : '6x4');
      edges.clear();
      s.edges.forEach((e) => edges.add(e));
      owners.clear();
      s.owners.forEach(([j, p]) => owners.set(j, p));
      drawnBy.clear();
      s.drawnBy.forEach(([j, p]) => drawnBy.set(j, p));
      scores[0] = s.scores[0];
      scores[1] = s.scores[1];
      firstDot = null;
      lastEdge = -1;
      note = '';
      fresh = [];
    };
    ui.undo(keep, put);
    ui.save(keep);
    ui.restore(put);
    return () => {
      const duo = ui.duo;
      ui.score((duo ? seats[0] : '나') + ' ' + scores[0] + '  ·  ' + (duo ? seats[1] : '상대') + ' ' + scores[1]);
      const grid = ui.grid(side, 'dots');
      grid.style.setProperty('--dots-aspect', (side / rows).toFixed(3));
      grid.dataset.size = size;
      grid.addEventListener('table-preview',({target,detail})=>{
        const i=[...grid.children].indexOf(target);
        if(i<0||edges.has(i)||!target.classList.contains('guide'))return;
        const boxes=boxesBy(i),made=boxes.filter(j=>sides(edges,j)===3),risk=boxes.filter(j=>sides(edges,j)===2);
        detail.marks=[...made,...risk].map(j=>grid.children[j]);
        detail.message=made.length?made.length+'칸 완성 · 한 번 더':risk.length?'상대가 바로 닫을 수 있는 상자 '+risk.length+'개':'세 번째 변이 생기지 않아요';
      });
      for (const i of range(side * rows)) {
        const x = i % side,
          y = Math.floor(i / side);
        if (x % 2 === y % 2) {
          const owner = owners.get(i);
          const el = ui.button(
            grid,
            x % 2 ? (owners.has(i) ? (duo ? seats[owner] : owner ? 'AI' : '나') : '') : '•',
            null,
            x % 2 ? 'box' + (owners.has(i) ? ' own' + owner : '') + (fresh.includes(i) ? ' fresh' : '') : 'dot',
            0,
            x % 2 ? (owners.has(i) ? (duo ? seats[owner] + ' 상자' : owner ? '상대 상자' : '내 상자') : '빈 상자') : '점',
          );
          ui.why(el, '두 점 사이의 점선을 누르세요.');
          if (x%2===0 && ui.mine && !ui.ended) {
            el.classList.toggle('dot-picked',firstDot===i);
            el.onclick=()=>{
              if(firstDot!==null && Math.abs(x-firstDot%side)+Math.abs(y-Math.floor(firstDot/side))===2 &&
                (x===firstDot%side || y===Math.floor(firstDot/side))) {
                const edge=(firstDot+i)/2;
                if(!edges.has(edge)) {grid.children[edge].click();return;}
              }
              firstDot=firstDot===i?null:i; ui.paint();
            };
            delete el.dataset.why;
          }
          if (fresh.includes(i)) stagger(el, 120 + fresh.indexOf(i) * 90);
          continue;
        }
        const boxes = (x % 2 ? [i - side, i + side] : [i - 1, i + 1]).filter(
          (j) => j >= 0 && j < side * rows && (j % side) % 2 === 1,
        );
        const counts = boxes.map((j) => edgesOf(j).filter((k) => edges.has(k)).length);
        const el = ui.button(
          grid,
          x % 2 ? '━' : '┃',
          edges.has(i)
            ? null
            : () => {
                const p = ui.turn;
                firstDot=null; edges.add(i);
                drawnBy.set(i, p);
                lastEdge = i;
                let got = 0;
                fresh = [];
                for (const j of boxes)
                  if (edgesOf(j).every((k) => edges.has(k))) {
                    owners.set(j, p);
                    scores[p]++;
                    got++;
                    fresh.push(j);
                  }
                // Graphite on paper; a closed box rings, two at once sparkle.
                ui.sfx('scratch');
                if (got) {
                  ui.sfx(got > 1 ? 'spark' : 'chime', { delay: 0.13 });
                  if (ui.mine) ui.buzz(got > 1 ? 'heavy' : 'capture');
                  ui.hold(260);
                }
                note =
                  got && owners.size < totalBoxes
                    ? (duo ? seats[p] + ': 상자를 닫았어요 · 한 번 더 그으세요' : p ? seats[1] + ': 상자를 닫아 한 번 더 긋습니다' : '상자를 닫았어요 · 한 번 더 그으세요')
                    : '';
                ui.paint(got ? p : 1 - p);
                if (got) ui.fx('#score', 'bump', { delay: 140 });
                // Every line is drawn, so nothing can be tapped while the last box rings.
                if (owners.size === totalBoxes) ui.later(() => ui.victor(scores[0] === scores[1] ? -1 : scores[0] > scores[1] ? 0 : 1), 520);
              },
          (edges.has(i) ? 'ink by' + drawnBy.get(i) + (i === lastEdge ? ' last' : '') : 'guide') +
            (x % 2 ? ' h' : ' v'),
          counts.includes(3) ? 4 : counts.includes(2) ? -1 : 1,
          (x % 2 ? '가로 선 ' : '세로 선 ') + (Math.floor(y / 2) + 1) + '-' + (Math.floor(x / 2) + 1),
        );
        if (edges.has(i)) ui.why(el, '이미 그은 선이에요. 점선을 고르세요.');
      }
      fresh = [];
      if (note && !ui.ended) ui.status(note);
      else if (ui.mine && !ui.ended) ui.status((duo ? seats[ui.turn] + ' 차례 · ' : '') + (firstDot===null?'점선을 누르거나 두 점을 차례로 누르세요':'이웃한 점을 눌러 선을 완성하세요'));
      // The size of the paper is chosen before the first line.
      if (!edges.size && !ui.turn && !ui.ended)
        optionRow(ui, '판', sizes.map((v) => [v, v.replace('x', '×')]), size, (v) => {
          setup(v);
          remember('dots-size', v);
          firstDot = null;
          ui.paint();
        }).classList.add('dots-size');
      else optionGap(ui);
      holdTaps(ui);
    };
  },
);
const dice = '⚀⚁⚂⚃⚄⚅';
register(
  3,
  '주사위 다섯 개를 최대 세 번 굴립니다. 보관할 주사위를 누른 뒤 다시 굴리거나 이번 점수를 기록할 항목을 선택하세요. 모든 항목을 채워 총점을 겨룹니다.',
  (ui) => {
    const names = [
      '에이스',
      '듀스',
      '트레이',
      '포',
      '파이브',
      '식스',
      '초이스',
      '포 다이스',
      '풀하우스',
      '스몰 스트레이트',
      '라지 스트레이트',
      '요트',
    ];
    const sheets = [{}, {}];
    let rolls = 0,
      values = [],
      hold = new Set();
    // Display state only: the row armed for writing, the dice in the air, the mark just written.
    let armed = -1,
      tumble = new Set(),
      fresh = null;
    function value(i, vals = values) {
      const counts = [0, 0, 0, 0, 0, 0];
      let sum = 0;
      for (const v of vals) {
        counts[v - 1]++;
        sum += v;
      }
      if (i < 6) return counts[i] * (i + 1);
      if (i === 6) return sum;
      if (i === 7) return Math.max(...counts) >= 4 ? sum : 0;
      if (i === 8) return counts.includes(3) && counts.includes(2) ? sum : 0;
      if (i === 9 || i === 10)
        return counts
          .map((x) => (x ? '1' : '0'))
          .join('')
          .includes('1'.repeat(i - 5))
          ? i === 9
            ? 15
            : 30
          : 0;
      return counts.includes(5) ? 50 : 0;
    }
    const total = (s) =>
      Object.values(s).reduce((a, b) => a + b, 0) +
      (range(6).reduce((a, i) => a + (s[i] || 0), 0) >= 63 ? 35 : 0);
    const upper = (s) => range(6).reduce((a, i) => a + (s[i] || 0), 0);
    // AI: how much it likes writing row i now. An upper row pays off with three of a kind or
    // better (the bonus); a zero is written where it costs least.
    const waste = [1, 2, 3, 4, 5, 6, 20, 15, 18, 12, 25, 40];
    function liking(i, vals = values) {
      const v = value(i, vals);
      if (!v) return -waste[i];
      return i < 6 ? v + (v >= 3 * (i + 1) ? 12 : -4) : v;
    }
    const bestLiking = (vals = values) => Math.max(...names.map((_, i) => (sheets[ui.turn][i] === undefined ? liking(i, vals) : -99)));
    // Every throw of k dice as a sorted set of faces with its chance (k!/∏c! / 6^k).
    const throws = [];
    function throwsOf(k) {
      if (throws[k]) return throws[k];
      const list = [],
        fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
      (function grow(faces, low) {
        if (faces.length === k) {
          const counts = range(6).map((n) => faces.filter((f) => f === n + 1).length);
          list.push({ faces, w: fact(k) / counts.reduce((a, c) => a * fact(c), 1) / 6 ** k });
          return;
        }
        for (let f = low; f <= 6; f++) grow([...faces, f], f);
      })([], 1);
      return (throws[k] = list);
    }
    // Hard: the dice to keep that promise the best row after one more throw, and what they promise.
    function plan() {
      let best = { hold: new Set(), ev: -Infinity };
      const seen = new Set();
      for (let mask = 0; mask < 32; mask++) {
        const kept = range(5).filter((i) => (mask >> i) & 1),
          faces = kept.map((i) => values[i]),
          key = faces.slice().sort().join('');
        if (seen.has(key)) continue;
        seen.add(key);
        let ev = 0;
        for (const t of throwsOf(5 - kept.length)) ev += t.w * bestLiking([...faces, ...t.faces]);
        if (ev > best.ev) best = { hold: new Set(kept), ev };
      }
      return best;
    }
    // AI: the dice it keeps before rolling again. Normal: a run toward a straight, else its
    // largest set. Easy: only its largest set. Hard: the best expected hold.
    function keep() {
      if ((ui.level === 'hard' || ui.level === 'hell')) return plan().hold;
      const open = (i) => sheets[ui.turn][i] === undefined;
      if (ui.level !== 'easy')
        for (const run of [[1, 2, 3, 4, 5], [2, 3, 4, 5, 6], [1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]])
          if ((open(10) || (run.length === 4 && open(9))) && run.filter((n) => values.includes(n)).length >= 4) {
            const kept = new Set();
            for (const n of run) {
              const i = values.indexOf(n);
              if (i >= 0) kept.add(i);
            }
            return kept;
          }
      const counts = range(6).map((n) => values.filter((v) => v === n + 1).length);
      const face = range(6).reduce((best, n) => (counts[n] > counts[best] || (counts[n] === counts[best] && n > best) ? n : best), 0);
      return new Set(range(5).filter((i) => values[i] === face + 1));
    }
    // AI: throw again rather than write now?
    function again() {
      if ((ui.level === 'hard' || ui.level === 'hell')) return plan().ev > bestLiking() + 0.5;
      return bestLiking() < (ui.level === 'easy' ? 18 : 28);
    }
    const keepState = () => ({ sheets, rolls, values, hold: [...hold] });
    ui.save(keepState);
    ui.restore((s) => {
      for (const q of [0, 1]) {
        for (const k of Object.keys(sheets[q])) delete sheets[q][k];
        Object.assign(sheets[q], s.sheets[q]);
      }
      rolls = s.rolls;
      values = s.values;
      hold = new Set(s.hold);
    });
    return () => {
      const p = ui.turn,
        duo = ui.duo,
        // The computer's turn: nothing is tapped.
        cpu = (p && !duo) || !!ui.tv?.away?.(p),
        [me, foe] = duo ? seats : ['나', '상대'];
      ui.score(me + ' ' + total(sheets[0]) + '  ·  ' + foe + ' ' + total(sheets[1]));
      const rolling = tumble,
        written = fresh;
      tumble = new Set();
      fresh = null;
      if (cpu || !rolls) armed = -1;
      // Writing a score is final, so my first tap only arms the row; a second tap (or the
      // button under the thumb) writes it. The AI writes at once.
      const record = (i) => {
        if (!cpu && armed !== i) {
          armed = i;
          ui.sfx('tick');
          ui.buzz('tap');
          ui.paint();
          return;
        }
        const v = value(i),
          before = upper(sheets[p]);
        sheets[p][i] = value(i);
        rolls = 0;
        values = [];
        hold = new Set();
        armed = -1;
        fresh = { s: p, i, v };
        // A pencil mark, then how good it was: a Yacht crowns, straights and a full house sparkle.
        ui.sfx('scratch');
        ui.sfx(i === 11 && v ? 'crown' : !v ? 'miss' : [8, 9, 10].includes(i) ? 'spark' : 'chime', { delay: 0.1, gain: v ? 1 : 0.8 });
        if (before < 63 && upper(sheets[p]) >= 63) ui.sfx('coins', { delay: 0.4 });
        if (!cpu) ui.buzz(i === 11 && v ? 'heavy' : 'commit');
        ui.paint(1 - p);
        ui.fx('#score', 'bump', { delay: 100 });
        if (Object.keys(sheets[1]).length === names.length) {
          const a = total(sheets[0]),
            b = total(sheets[1]);
          ui.victor(a === b ? -1 : a > b ? 0 : 1);
          ui.record('최고 점수', a, { better: 'high', text: a + '점' });
        }
      };
      // Score sheet: both players' columns, the open potential of the player to move.
      const grid = ui.grid(2, 'yacht-sheet');
      names.forEach((n, i) => {
        const open = rolls && sheets[p][i] === undefined;
        const el = ui.button(
          grid,
          n,
          open ? () => record(i) : null,
          'score-cell' + (open ? ' open' : '') + (open && !value(i) ? ' zero' : '') + (open && armed === i ? ' armed' : ''),
          rolls ? liking(i) : 0,
          n +
            ' · ' + me + ' ' +
            (sheets[0][i] ?? (open && !p ? value(i) + '점 가능' : '미기록')) +
            ' · ' + foe + ' ' +
            (sheets[1][i] ?? (duo && open && p ? value(i) + '점 가능' : '미기록')),
        );
        const seat = (s) => {
          const recorded = sheets[s][i] !== undefined;
          const live = !recorded && open && p === s;
          const cell = element(
            'span',
            'mark ' + (s ? 'ai' : 'me') + (recorded ? ' done' : live ? ' potential' : '') +
              (written?.s === s && written.i === i ? ' fresh' : ''),
            recorded ? sheets[s][i] : live ? value(i) : '–',
          );
          // Two people: each column says whose it is.
          if (duo) cell.dataset.seat = seats[s];
          return cell;
        };
        el.replaceChildren(element('span', 'name', n), seat(0), seat(1));
        if(open)el.addEventListener('table-preview',({detail})=>{
          const next={...sheets[p],[i]:value(i)};
          const left=Math.max(0,63-upper(next));
          detail.message=value(i)+'점 · 상단 '+upper(next)+'점 · '+(left?'보너스까지 '+left+'점':'보너스 +35점');
        });
        if (!open)
          ui.why(
            el,
            !rolls ? '먼저 굴리기 버튼으로 주사위를 굴리세요.' : '이미 기록한 항목이에요. 빈 칸을 고르세요.',
          );
      });
      grid.append(
        element(
          'p',
          'yacht-bonus',
          '상단 합 ' + (duo ? me + ' ' : '') + upper(sheets[0]) + ' / 63 · ' + foe + ' ' + upper(sheets[1]) + ' / 63 → 보너스 +35',
        ),
      );
      // Dice tray: five places always, so nothing moves when the first roll lands.
      const tray = ui.row();
      tray.classList.add('dice-tray');
      range(5).forEach((i) => {
        const v = values[i];
        if (!v) {
          ui.why(ui.button(tray, '', null, 'die die-empty', 0, '빈 주사위 자리'), '먼저 굴리기 버튼을 누르세요.');
          return;
        }
        const el = ui.button(
          tray,
          dice[v - 1],
          rolls < 3 && !cpu
            ? () => {
                hold.has(i) ? hold.delete(i) : hold.add(i);
                // Setting a die aside is a selection, not a roll.
                ui.sfx(hold.has(i) ? 'tick' : 'untick');
                ui.buzz('tap');
                ui.paint();
              }
            : null,
          'die face-' + v + (hold.has(i) ? ' selected held' : '') + (rolling.has(i) ? ' tumble' : ''),
          0,
          '주사위 ' + v + (hold.has(i) ? ' 보관 중' : ''),
        );
        if (rolling.has(i)) stagger(el, 110 + [...rolling].indexOf(i) * 45);
        if (rolls >= 3 && !cpu) ui.why(el, '세 번 다 굴렸어요. 점수 칸을 골라 기록하세요.');
      });
      const bar = ui.row();
      bar.classList.add('roll-bar');
      if (rolls < 3)
        ui.button(
          bar,
          armed >= 0 ? '다시 ' + (3 - rolls) + '회' : '굴리기 ' + (3 - rolls) + '회',
          () => {
            if (cpu && rolls) hold = keep();
            values = range(5).map((i) => (hold.has(i) ? values[i] : 1 + random(6)));
            rolls++;
            // The cup rattles, then the dice tumble out and knock onto the felt.
            tumble = new Set(range(5).filter((i) => !hold.has(i)));
            armed = -1;
            ui.sfx('shake', { gain: 0.8 });
            ui.seq('die', Math.min(3, tumble.size), { step: 0.07, delay: 0.3 });
            // Leave the AI's dice on the felt long enough to read.
            if (cpu) ui.hold(450);
            ui.paint();
          },
          'primary roll' + (armed >= 0 ? ' again' : ''),
          // AI: always the first roll; after that roll again unless the best row is already good.
          !rolls ? 100 : again() ? 1000 : -100,
        );
      if (armed >= 0)
        ui.button(bar, names[armed] + ' ' + value(armed) + '점 기록', () => record(armed), 'primary record');
      else if (rolls >= 3)
        ui.why(
          ui.button(bar, '점수 칸을 고르세요', null, 'primary roll spent'),
          '굴리기 세 번을 다 썼어요. 점수 칸을 고르세요.',
        );
      if (!cpu && !ui.ended)
        ui.status(
          armed >= 0
            ? names[armed] + ' ' + value(armed) + '점 · 한 번 더 누르면 기록합니다'
            : !rolls
              ? (written && (duo || written.s) ? seats[written.s] + ' ' + names[written.i] + ' ' + written.v + '점 · ' : (duo ? seats[p] + ' 차례 · ' : '내 차례 · ')) + (duo && written ? seats[p] + ' 차례 · ' : '') + '굴리기를 누르세요'
              : rolls < 3
                ? (duo ? seats[p] + ' · ' : '') + '보관할 주사위나 점수 칸을 고르세요'
                : (duo ? seats[p] : '내') + ' 차례 · 점수 칸을 고르세요',
        );
      holdTaps(ui);
    };
  },
);
register(
  5,
  '네 색의 암호를 맞혀 보세요. 히트는 색과 자리가 모두 맞은 수, 블로는 색만 맞은 수입니다. 보통은 서로 다른 여섯 색 중 넷, 기회 여덟 번입니다. 쉬움은 다섯 색에 기회 열 번, 어려움은 같은 색이 겹칠 수 있습니다. 보석을 길게 누르면 "없음" 메모를 붙입니다. 같은 기기 2인은 서로 암호를 정한 뒤 번갈아 맞힙니다. 같은 횟수에 둘 다 맞히면 무승부입니다.',
  (ui) => {
    // Difficulty: easy has five colours and ten tries, hard lets a colour repeat.
    const all = ['진주', '산호', '호박', '비취', '청옥', '자수정'],
      colors = ui.level === 'easy' ? all.slice(0, 5) : all,
      repeats = (ui.level === 'hard' || ui.level === 'hell'),
      attempts = ui.level === 'easy' ? 10 : 8;
    // Per seat: the code it cracks, its guesses (log for the board, history as text) and its
    // "없음" memo. Against the computer only seat 0 plays a drawn code; two people at one device
    // first each set the code the other cracks (phase 'set'), then guess in turn.
    const sides = range(2).map(() => ({ answer: null, log: [], history: [], memo: new Set() }));
    if (!ui.duo) sides[0].answer = repeats ? range(4).map(() => random(colors.length)) : shuffle(range(colors.length)).slice(0, 4);
    let answer, log, history, memo;
    const look = (s) => ({ answer, log, history, memo } = sides[s]);
    look(0);
    // handoff: a duo guess was checked; its pins stay up until the key passes the device on.
    let phase = ui.duo ? 'set' : 'guess',
      handoff = false;
    // Four fixed places; removing a gem leaves its place empty instead of shifting the rest.
    const empty = () => [null, null, null, null];
    let guess = empty(), selectedSlot = 0;
    const filled = () => guess.filter((x) => x !== null).length;
    // Display state only: whether the code is shown.
    let open = false,
      dropped = -1,
      checked = false;
    // memo (in sides): colours marked as not in the code (a long press on a palette gem).
    // When the pins of a guess go in (ms): after the gems are set, one every 120 ms.
    const PIN = 180,
      PIN_STEP = 120;
    const peg = (x, cls = '') => element('i', 'peg ' + (x === undefined ? 'hole' : 'gem' + x) + cls);
    const keep = () =>
      ui.duo
        ? { phase, handoff, guess, sides: sides.map((x) => ({ answer: x.answer, log: x.log, history: x.history, memo: [...x.memo] })) }
        : { answer, log, history, guess, memo: [...memo] };
    ui.save(keep);
    ui.restore((s) => {
      if (s.sides) {
        phase = s.phase;
        handoff = !!s.handoff;
        s.sides.forEach((x, i) => Object.assign(sides[i], { answer: x.answer, log: x.log, history: x.history, memo: new Set(x.memo) }));
      } else {
        sides[0].answer = s.answer;
        sides[0].log.push(...s.log);
        sides[0].history.push(...s.history);
        sides[0].memo = new Set(s.memo);
      }
      look(ui.me);
      guess = s.guess;
      selectedSlot = Math.max(0, guess.indexOf(null));
    });
    // Long press on a palette gem: toggle its memo mark; the tap that follows does not pick it.
    let press = null;
    ui.board.addEventListener('pointerdown', (e) => {
      const gem = e.target.closest?.('.peg-palette .gem');
      clearTimeout(press?.timer);
      if (!gem || !e.isPrimary || open || ui.ended || phase === 'set' || handoff) return (press = null);
      press = { x: e.clientX, y: e.clientY, id: e.pointerId };
      press.timer = setTimeout(() => {
        const n = Number(gem.dataset.color);
        memo.has(n) ? memo.delete(n) : memo.add(n);
        gem.classList.toggle('memo-out', memo.has(n));
        gem.setAttribute('aria-label', colors[n] + (memo.has(n) ? ' · 메모: 없음' : ''));
        ui.sfx(memo.has(n) ? 'tick' : 'untick');
        ui.buzz('tap');
        ui.status(colors[n] + (memo.has(n) ? ' · 없음으로 메모했어요' : ' · 메모를 지웠어요'));
        press.done = performance.now();
        ui.save();
      }, 480);
    }, { signal: ui.signal });
    ui.board.addEventListener('pointermove', (e) => {
      if (press?.id === e.pointerId && !press.done && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) clearTimeout(press.timer);
    }, { signal: ui.signal });
    for (const type of ['pointerup', 'pointercancel'])
      ui.board.addEventListener(type, () => press && !press.done && clearTimeout(press.timer), { signal: ui.signal });
    ui.board.addEventListener('click', (e) => {
      if (press?.done && performance.now() - press.done < 900 && e.target.closest?.('.peg-palette .gem')) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      if (press?.done) press = null;
    }, { capture: true, signal: ui.signal });
    ui.board.addEventListener('contextmenu', (e) => {
      if (e.target.closest?.('.peg-palette')) e.preventDefault();
    }, { signal: ui.signal });
    // A TV seat whose player has left: any code to set, then a guess that fits every pin so far.
    function standIn() {
      const p = ui.turn,
        mine = sides[p];
      if (ui.ended || open || handoff || !ui.tv.away?.(p)) return;
      look(p);
      const any = () => (repeats ? range(4).map(() => random(colors.length)) : shuffle(range(colors.length)).slice(0, 4));
      const fits = (g) =>
        mine.log.every((r) => {
          const hit = g.filter((x, i) => r.guess[i] === x).length,
            both = range(colors.length).reduce((n, c) => n + Math.min(g.filter((x) => x === c).length, r.guess.filter((x) => x === c).length), 0);
          return hit === r.hit && both - hit === r.blow;
        });
      let pick = any();
      if (phase !== 'set') for (let k = 0; k < 6000 && !fits(pick); k++) pick = any();
      if (phase !== 'set') {
        guess = pick;
        return check(p);
      }
      sides[1 - p].answer = pick;
      guess = empty();
      selectedSlot = 0;
      ui.sfx('peg', { gain: 0.8 });
      if (p) phase = 'guess';
      ui.paint(1 - p);
    }
    return () => {
      const p = ui.turn,
        duo = ui.duo,
        making = phase === 'set';
      // On the TV itself (ui.me -1): both boards side by side, and nothing of a code being set.
      const shared = ui.me < 0;
      look(shared ? p : ui.me);
      ui.score(
        making
          ? seats[p] + ' 암호 정하기'
          : (duo ? seats[p] + ' ' : '') + Math.min(attempts, history.length + 1) + ' / ' + attempts,
      );
      if (making) ui.section(seats[p] + ' 암호 정하기 · ' + seats[1 - p] + '가 맞힐 네 색을 고르세요');
      else if (!shared) drawRecord(ui.me);
      else {
        const pair = element('div', 'peg-pair');
        for (const s of range(2)) {
          look(s);
          drawRecord(s, s === p);
          const record = ui.board.lastElementChild;
          record.prepend(element('strong', 'peg-seat', seats[s]));
          pair.append(record);
        }
        ui.board.append(pair);
        look(p);
      }
      // A phone whose turn it is not, and the TV, only watch.
      if (ui.tv && ui.me !== p) {
        if (shared && !handoff && !open && !ui.ended && ui.tv.away?.(p)) ui.later(standIn, 1400);
        ui.status(making ? seats[p] + '이(가) 암호를 정하는 중' : seats[p] + (handoff ? ' · 히트와 블로를 확인하세요' : ' · 네 색을 고르는 중'));
        // The checked guess stays up for a moment, then the other phone is asked.
        if (shared && handoff && !ui.ended)
          ui.later(() => {
            handoff = false;
            ui.paint(1 - p);
          }, 1900);
        return;
      }
      paintEntry(p, duo, making);
    };
    // s: whose guesses; current: false for the board of a seat that is not guessing now.
    function drawRecord(s, current = true) {
      // The decoding board: the hidden code, then ten rows of guesses with hit/blow pins.
      const record = element('div', 'peg-history');
      const code = element('div', 'peg-line code' + (open ? ' open' : ''));
      code.setAttribute('aria-label', open ? '정답 ' + answer.map((x) => colors[x]).join(' · ') : '숨겨진 암호');
      code.append(element('b', '', (ui.duo ? seats[1 - s] + ' ' : '') + (open ? '정답' : '암호')));
      const codePegs = element('span', 'pegs');
      answer.forEach((x, j) => {
        const el = open ? peg(x) : element('i', 'peg cover', '?');
        if (open) stagger(el, PIN + 4 * PIN_STEP + j * 90);
        codePegs.append(el);
      });
      code.append(codePegs, element('span', 'keys'));
      record.append(code);
      for (const n of range(attempts)) {
        const row = log[n],
          now = !row && n === log.length && !open && !handoff && current && s === ui.turn;
        const newest = checked && row && n === log.length - 1 && current;
        const line = element('div', 'peg-line' + (now ? ' now' : '') + (row ? ' done' : '') + (newest ? ' fresh' : ''));
        line.append(element('b', '', n + 1));
        const pegs = element('span', 'pegs');
        for (const j of range(4)) {
          const el = peg(row ? row.guess[j] : now ? (guess[j] ?? undefined) : undefined);
          if (newest) stagger(el, j * 35);
          pegs.append(el);
        }
        const keys = element('span', 'keys');
        if (row) {
          line.setAttribute(
            'aria-label',
            row.guess.map((x) => colors[x]).join(' · ') + ' ' + row.hit + '히트 ' + row.blow + '블로',
          );
          for (const j of range(4))
            keys.append(stagger(element('i', 'pin' + (j < row.hit ? ' hit' : j < row.hit + row.blow ? ' blow' : '')), PIN + j * PIN_STEP));
          keys.append(element('small', '', row.hit + 'H ' + row.blow + 'B'));
          if (newest) stagger(keys.lastChild, PIN + (row.hit + row.blow) * PIN_STEP);
        }
        line.append(pegs, keys);
        record.append(line);
      }
      if (current) checked = false;
      ui.board.append(record);
    }
    function paintEntry(p, duo, making) {
      const entry = ui.grid(4, 'peg-rack'),
        next = selectedSlot;
      for (const i of range(4)) {
        const has = guess[i] !== null;
        const el = ui.button(
          entry,
          has ? colors[guess[i]] : '·',
          !open && !handoff
            ? () => {
                selectedSlot = i;
                guess[i] = null;
                ui.sfx('untick');
                ui.buzz('tap');
                ui.paint();
              }
            : null,
          has ? 'gem gem' + guess[i] : 'gem slot' + (i === next && !ui.ended ? ' next' : ''),
          0,
          i + 1 + '번 자리 ' + (has ? colors[guess[i]] + ' · 눌러서 빼기' : '비어 있음'),
        );
        el.setAttribute('aria-pressed',String(i === next));
        if (i === dropped) ui.fx(el, 'land');
      }
      const palette = ui.grid(colors.length, 'peg-palette');
      colors.forEach((c, i) => {
        // Once the code is out nothing is picked while the pins and the code are sowed.
        const free = filled() < 4 && (repeats || !guess.includes(i)) && !open && !handoff;
        const el = ui.button(
          palette,
          c,
          free
            ? () => {
                dropped = selectedSlot;
                guess[dropped] = i;
                selectedSlot = guess.indexOf(null);
                // A glass gem dropped into a drilled hole, a little higher for each place.
                ui.sfx('bead', { pitch: dropped * 2 });
                ui.buzz('tap');
                ui.paint();
                dropped = -1;
                if (filled() === 4) ui.fx('.peg-bar .primary', 'pop', { delay: 60 });
              }
            : null,
          'gem gem' + i + (guess.includes(i) && !repeats ? ' used' : '') + (memo.has(i) ? ' memo-out' : ''),
          0,
          c + (memo.has(i) ? ' · 메모: 없음' : ''),
        );
        el.dataset.color = i;
        if (!free)
          ui.why(
            el,
            open
              ? '암호를 여는 중이에요.'
              : handoff
              ? '아래 키로 차례를 넘기세요.'
              : guess.includes(i)
              ? '이미 고른 색이에요. 위 자리를 누르면 뺄 수 있어요.'
              : '네 자리가 찼어요. 정답 확인을 누르세요.',
          );
      });
      const bar = ui.row();
      bar.classList.add('peg-bar');
      if (handoff && ui.tv) ui.why(ui.button(bar, '잠시 뒤 ' + seats[1 - p] + ' 차례', null, 'primary pending'), '결과를 확인하세요. 곧 차례가 넘어갑니다.');
      else if (handoff)
        ui.button(
          bar,
          seats[1 - p] + '에게 넘기기',
          () => {
            handoff = false;
            ui.paint(1 - p);
          },
          'primary',
        );
      else if (making && filled() === 4)
        ui.button(
          bar,
          '암호 정하기',
          () => {
            sides[1 - p].answer = guess.slice();
            guess = empty();
            selectedSlot = 0;
            ui.sfx('peg', { gain: 0.8 });
            if (p) phase = 'guess';
            ui.paint(1 - p);
          },
          'primary',
        );
      else if (duo && filled() === 4)
        ui.button(bar, '정답 확인', () => check(p), 'primary');
      else if (filled() === 4)
        ui.button(
          bar,
          '정답 확인',
          () => {
            const hit = guess.filter((x, i) => answer[i] === x).length,
              blow = range(colors.length).reduce((n, c) => n + Math.min(guess.filter((x) => x === c).length, answer.filter((x) => x === c).length), 0) - hit;
            history.unshift(
              guess.map((x) => colors[x]).join(' · ') + '　 ' + hit + 'H ' + blow + 'B',
            );
            log.push({ guess: guess.slice(), hit, blow });
            open = hit === 4 || history.length === attempts;
            guess = empty(); selectedSlot = 0;
            checked = true;
            // The gems are set, then each pin is pushed in: a bright ting for a hit, a dull click for a blow.
            ui.sfx('peg', { gain: 0.8 });
            for (let j = 0; j < hit + blow; j++)
              ui.sfx(j < hit ? 'tink' : 'peg', { delay: (PIN + j * PIN_STEP) / 1000, pitch: j < hit ? j : 4 });
            ui.paint();
            ui.fx('#score', 'bump');
            // The code opens after the pins; then the result. Nothing is tappable meanwhile.
            const reveal = PIN + 4 * PIN_STEP + 4 * 90 + 150;
            if (open) {
              ui.status(hit === 4 ? '네 개 모두 히트!' : '여덟 번을 다 썼어요');
              ui.later(() => {
                // The outcome sets the result badge and plays the result sound and haptic.
                ui.finish(hit === 4 ? '암호 해독 성공 · ' + log.length + '번 만에' : '정답　' + answer.map((x) => colors[x]).join(' · '), hit === 4 ? 'win' : 'loss');
                if (hit === 4) ui.record('최소 시도', log.length, { better: 'low', text: log.length + '번' });
              }, reveal);
            }
          },
          'primary',
        );
      else
        ui.why(
          ui.button(bar, '보석 ' + filled() + ' / 4', null, 'primary pending'),
          '보석 네 개를 먼저 고르세요.',
        );
      if (!ui.ended && !open && !duo)
        ui.status(
          filled() < 4
            ? '보석을 골라 네 자리를 채우세요' + (repeats ? ' · 같은 색 가능' : '')
            : '정답 확인을 누르세요',
        );
      else if (!ui.ended && !open) {
        const last = log.at(-1),
          lastCall = sides[0].log.at(-1)?.hit === 4 && p === 1 ? seats[0] + '가 맞혔어요 · 마지막 기회 · ' : '';
        ui.status(
          seats[p] +
            ' · ' +
            (handoff
              ? (last.hit === 4 ? '네 개 모두 히트! ' : last.hit + '히트 ' + last.blow + '블로 · ') + seats[1 - p] + '에게 넘기세요'
              : making
                ? filled() < 4
                  ? seats[1 - p] + '가 맞힐 암호를 채우세요' + (repeats ? ' · 같은 색 가능' : '')
                  : '암호 정하기를 누르세요'
                : lastCall + (filled() < 4 ? '보석을 골라 네 자리를 채우세요' + (repeats ? ' · 같은 색 가능' : '') : '정답 확인을 누르세요')),
        );
      }
      holdTaps(ui);
    }
    // 같은 기기 2인: seat p checks a guess against the other's code. 2P always gets as many tries as
    // 1P, so the game ends only after 2P's guess: one cracked wins, both (or neither, out of tries) draw.
    function check(p) {
      const hit = guess.filter((x, i) => answer[i] === x).length,
        blow = range(colors.length).reduce((n, c) => n + Math.min(guess.filter((x) => x === c).length, answer.filter((x) => x === c).length), 0) - hit;
      history.unshift(guess.map((x) => colors[x]).join(' · ') + '　 ' + hit + 'H ' + blow + 'B');
      log.push({ guess: guess.slice(), hit, blow });
      const first = sides[0].log.at(-1)?.hit === 4,
        cracked = hit === 4;
      let end = null;
      if (p === 1) end = first && cracked ? -1 : first ? 0 : cracked ? 1 : log.length === attempts ? -1 : null;
      open = end !== null;
      handoff = !open;
      guess = empty();
      selectedSlot = 0;
      checked = true;
      ui.sfx('peg', { gain: 0.8 });
      for (let j = 0; j < hit + blow; j++)
        ui.sfx(j < hit ? 'tink' : 'peg', { delay: (PIN + j * PIN_STEP) / 1000, pitch: j < hit ? j : 4 });
      ui.paint();
      ui.fx('#score', 'bump');
      if (!open) return;
      ui.status(cracked ? '네 개 모두 히트!' : seats[p] + ' · 기회를 다 썼어요');
      ui.later(() => {
        ui.victor(end);
        const result = document.querySelector('#result');
        result.textContent +=
          ' · ' + (end >= 0 ? sides[end].log.length + '번 만에' : first ? '둘 다 ' + log.length + '번 만에' : '둘 다 못 맞혔어요');
        ui.status(result.textContent);
      }, PIN + 4 * PIN_STEP + 4 * 90 + 150);
    }
  },
  { secret: true },
);
