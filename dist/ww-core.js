export const games = new Map();
// feel (optional) names the game's default sounds: { move, select, deselect } for the tables
// built with ui.button, { tap, key } for the canvas tables. A missing name keeps the default.
export function register(id, rules, start, feel) {
  if (games.has(id)) throw Error('Duplicate game ' + id);
  games.set(id, { id, rules, start, feel });
}
// What a committed move sounds like when a module has not said otherwise.
const moveCues = {
  1: 'seed', 2: 'peg', 3: 'die', 4: 'drop', 5: 'peg', 6: 'stone', 7: 'stone', 8: 'knock', 9: 'knock',
  10: 'stone', 11: 'snap', 12: 'bead', 13: 'knock', 14: 'knock', 15: 'stone', 16: 'knock', 17: 'snap',
  18: 'snap', 19: 'slap', 20: 'clack', 47: 'bead', 48: 'lock', 49: 'clack',
};
const calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: true };
const audio = () => (typeof cardAudio === 'undefined' ? null : cardAudio);
export function sfx(kind, opts) {
  if (kind) audio()?.cue(kind, opts);
}
export function buzz(name) {
  audio()?.buzz?.(name);
}
// One-shot motion. target is an element, a selector or a list of elements; name is one of
// land, pop, flip, slide, shake, bump, reveal (a class on the element) or capture, glow (a ring
// drawn over the element, so it also works on a square whose piece has just left).
// opts: { delay (ms), color, x, y (px, where a slide starts from) }.
const overlays = new Set(['capture', 'glow']);
export function fx(target, name, opts = {}) {
  if (calm.matches || !target || !name || typeof document === 'undefined') return;
  const list = typeof target === 'string' ? document.querySelectorAll(target) : target instanceof Element ? [target] : target;
  const delay = Math.max(0, opts.delay || 0);
  for (const el of list) {
    if (!(el instanceof Element) || !el.isConnected) continue;
    if (overlays.has(name)) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const ring = element('i', 'fx-ghost fx-' + name);
      const size = Math.max(r.width, r.height);
      ring.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) + 'px;width:' + size + 'px;height:' + size + 'px';
      if (opts.color) ring.style.setProperty('--fx-color', opts.color);
      if (delay) ring.style.setProperty('--fx-delay', delay + 'ms');
      document.body.append(ring);
      setTimeout(() => ring.remove(), delay + 280);
      continue;
    }
    const cls = 'fx-' + name;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.style.setProperty('--fx-delay', delay + 'ms');
    if (opts.x !== undefined) el.style.setProperty('--fx-x', opts.x + 'px');
    if (opts.y !== undefined) el.style.setProperty('--fx-y', opts.y + 'px');
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), delay + 300);
  }
}
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const random = (n) => Math.floor(Math.random() * n);
export function shuffle(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export const seats = ['나', 'AI 1', 'AI 2', 'AI 3'];
export const deck = () => shuffle(range(52));
export const rank = (c) => (c % 13) + 1;
export const suit = (c) => Math.floor(c / 13);
export const suits = ['♠', '♥', '♣', '♦'];
export const face = (c) =>
  ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][c % 13] + suits[suit(c)];
export const cardStyle = (c) => 'playing-card ' + (suit(c) % 2 ? 'red' : 'black') +
  (rank(c) >= 11 ? ' portrait-' + ['jack', 'queen', 'king'][rank(c) - 11] : '');
// Touch press feedback for the world tables. board-press.js only knows the card tables'
// selectors, so every control and board piece here gets the same [data-table-pressed] cue.
// It never captures the pointer and never performs an action.
const pressable = 'main button, main a[href], main summary, #surface .piece, #surface [role="button"]';
let pressed;
function release() {
  pressed?.el.removeAttribute('data-table-pressed');
  pressed = undefined;
}
if (typeof document !== 'undefined' && !('wwPress' in document.documentElement.dataset)) {
  document.documentElement.dataset.wwPress = '';
  const opts = { capture: true, passive: true };
  document.addEventListener('pointerdown', (e) => {
    release();
    if (!e.isPrimary || e.pointerType !== 'touch') return;
    const el = e.target.closest?.(pressable);
    if (!el || el.matches(':disabled,[aria-disabled="true"]') || el.closest('[inert]')) return;
    pressed = { el, id: e.pointerId, x: e.clientX, y: e.clientY };
    el.setAttribute('data-table-pressed', '');
  }, opts);
  document.addEventListener('pointermove', (e) => {
    if (pressed?.id === e.pointerId && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) > 8) release();
  }, opts);
  for (const type of ['pointerup', 'pointercancel', 'scroll', 'visibilitychange']) document.addEventListener(type, release, opts);
  window.addEventListener('blur', release);
}
// Classes that describe interaction state, not the piece standing on a cell.
const stateClasses = /^(selected|target|legal|movable|last-move|refused|hint)$/;
// For telling a tap that only picks something up from a move: these never count as a change.
const pickClasses = /^(selected|target|legal|movable|last-move|refused|hint|picked|chosen|held|lifted|armed|fx-.+)$/;
function signature(cell) {
  return cell.textContent + '|' + [...cell.classList].filter((c) => !stateClasses.test(c)).sort().join(' ');
}
export function element(tag, cls, text) {
  const el = document.createElement(tag);
  el.className = cls || '';
  if (text !== undefined) el.textContent = text;
  return el;
}
// #result holds the message and a 한 판 더 key (ww-table.js starts the next game from it).
// Its textContent stays the message alone, so modules that read or rewrite the result line
// (paths, kings, chess) keep working; a module that replaces the children owns the box.
// In portrait the result floats at the foot of the desk. Where the board or hand reaches down
// there (a bottom-heavy board, a full hand), it moves up under the status rail instead, so the
// final position stays readable.
function placeResult(box, surface) {
  box.style.removeProperty('top');
  box.style.removeProperty('bottom');
  if (box.hidden || getComputedStyle(box).position !== 'absolute') return;
  const desk = box.offsetParent,
    rail = document.querySelector('.rail');
  if (!desk || !rail) return;
  const r = box.getBoundingClientRect();
  const low = Math.max(0, ...[...surface.children].map((el) => {
    const b = el.getBoundingClientRect();
    return b.height > 4 ? b.bottom : 0;
  }));
  if (low <= r.top + 2) return;
  box.style.top = Math.round(rail.getBoundingClientRect().bottom - desk.getBoundingClientRect().top + 6) + 'px';
  box.style.bottom = 'auto';
}
function resultBox() {
  const box = document.querySelector('#result');
  let text = box.querySelector(':scope > .result-text');
  if (!('wwResult' in box.dataset)) {
    box.dataset.wwResult = '';
    const native = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'),
      own = () => box.querySelector(':scope > .result-text');
    Object.defineProperty(box, 'textContent', {
      configurable: true,
      get() {
        const t = own();
        return t ? t.textContent : native.get.call(box);
      },
      set(v) {
        const t = own();
        if (t) t.textContent = v;
        else native.set.call(box, v);
      },
    });
  }
  if (!text || !box.querySelector(':scope > .result-again')) {
    text = element('span', 'result-text');
    const again = element('button', 'result-again', '한 판 더');
    again.type = 'button';
    again.setAttribute('aria-label', '한 판 더 · 새 판 시작');
    box.replaceChildren(text, again);
  }
  return box;
}
export function runTable(def, signal) {
  const board = document.querySelector('#surface'),
    status = document.querySelector('#status'),
    score = document.querySelector('#score');
  let turn = 0,
    ended = false,
    pending = 0,
    generation = 0,
    draw,
    options = [];
  let baseStatus = '',
    rejectTimer = 0,
    previous = null,
    lastMove = [];
  // Sounds and haptics. feel holds this game's default cues; a module may change it while it runs.
  const feel = { move: moveCues[def.id] || 'land', select: 'tick', deselect: 'untick', ...def.feel };
  let acting = null,
    lastAct = 0,
    lastPing = 0,
    pingTimer = 0,
    linger = 0;
  // The opponent's moves are heard too, a little softer than the player's own.
  const soft = () => (acting ? acting.ai : turn !== 0 && !ended);
  function cue(kind, opts) {
    if (acting) acting.sounded = true;
    if (!kind || signal.aborted) return;
    const o = typeof opts === 'number' ? { count: opts } : { ...opts };
    if (soft()) o.gain = (o.gain ?? 1) * 0.7;
    sfx(kind, o);
  }
  function tremor(name) {
    if (acting) acting.buzzed = true;
    if (name && !signal.aborted) buzz(name);
  }
  // Everything a move can change, with the interaction marks left out.
  function sketch() {
    let pieces = '',
      held = 0;
    for (const piece of board.querySelectorAll('.piece')) {
      pieces += piece.textContent + '|';
      for (const c of piece.classList) {
        if (!pickClasses.test(c)) pieces += c + ' ';
        else if (/^(selected|picked|chosen|held|lifted)$/.test(c)) held++;
      }
    }
    return { pieces, held, turn };
  }
  // The sound and the haptic an action gets when it asked for none itself.
  function respond(scope, el, before, mine) {
    if (signal.aborted) return;
    const now = sketch(),
      picking = !ended && now.turn === before.turn && now.pieces === before.pieces;
    if (!scope.sounded) {
      const own = el.dataset.sfx,
        kind = own || (picking ? (now.held || !before.held ? feel.select : feel.deselect) : feel.move);
      if (kind && kind !== 'none') sfx(kind, { gain: mine ? 1 : 0.7 });
    }
    if (mine && !scope.buzzed) buzz(picking ? 'tap' : 'commit');
  }
  function setStatus(message) {
    clearTimeout(rejectTimer);
    status.classList.remove('is-rejected');
    baseStatus = message;
    status.textContent = message;
  }
  // Rejected input always explains itself in #status, then the turn line comes back.
  function reject(message, el) {
    if (!message || signal.aborted) return;
    if (acting) acting.sounded = acting.buzzed = true;
    sfx('deny');
    buzz('refuse');
    clearTimeout(rejectTimer);
    status.textContent = message;
    status.classList.remove('is-rejected');
    void status.offsetWidth;
    status.classList.add('is-rejected');
    if (el instanceof Element) {
      el.classList.remove('refused');
      void el.offsetWidth;
      el.classList.add('refused');
      setTimeout(() => el.classList.remove('refused'), 450);
    }
    rejectTimer = setTimeout(() => {
      status.classList.remove('is-rejected');
      if (!signal.aborted && status.textContent === message) status.textContent = baseStatus;
    }, 2600);
  }
  signal.addEventListener('abort', () => {
    clearTimeout(rejectTimer);
    clearTimeout(pingTimer);
    status.classList.remove('is-rejected');
  }, { once: true });
  // A tap on something that cannot act right now (span pieces, disabled buttons) gets a reason.
  // Disabled buttons fire pointer events but no click, so taps are recognised from pointerup.
  let down = null;
  board.addEventListener('pointerdown', (e) => {
    down = e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY, el: e.target } : null;
  }, { signal, capture: true });
  board.addEventListener('pointerup', (e) => {
    const start = down;
    down = null;
    if (!start || start.id !== e.pointerId || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return;
    const piece = start.el.closest?.('.piece,[data-why]');
    if (!piece || !board.contains(piece)) return;
    const why = piece.closest('[data-why]')?.dataset.why;
    if (piece.matches('button:enabled') && !why) return;
    if (piece.matches('.void,.gone')) return;
    if (ended) return reject('이번 판은 끝났어요. 한 판 더를 눌러 다시 시작하세요.', piece);
    if (turn !== 0) return reject(seats[turn] + '의 차례예요. 잠시 기다려 주세요.', piece);
    if (why) return reject(why, piece);
    if (!piece.closest('.board-grid')) return;
    const selected = board.querySelector('.board-grid .selected');
    if (selected && selected !== piece)
      return reject('그 칸으로는 갈 수 없어요. 표시된 칸을 고르세요.', piece);
    if (board.querySelector('.board-grid button:enabled'))
      reject('지금은 고를 수 없는 칸이에요. 표시된 칸을 누르세요.', piece);
    else reject('지금은 둘 수 있는 곳이 없어요.', piece);
  }, { signal });
  // Remember which cells changed between paints so the last move stays visible,
  // and mark the player's pieces that can act now.
  function markBoard() {
    const grids = [...board.querySelectorAll('.board-grid')];
    const now = grids.map((g) => [...g.querySelectorAll('.cell')]);
    const snap = now.map((cells) => cells.map(signature));
    if (previous && previous.length === snap.length) {
      const changed = [];
      snap.forEach((cells, g) => {
        if (cells.length !== previous[g].length) return;
        const diff = cells.flatMap((v, i) => (v !== previous[g][i] ? [i] : []));
        if (diff.length && diff.length <= Math.max(4, cells.length * 0.3)) changed.push([g, diff]);
      });
      if (changed.length) lastMove = changed;
      // The piece that has just arrived settles onto its square, once. A wider change (a line of
      // flips, a sowing) is left to the module, which knows the order.
      const arrived = changed.flatMap(([g, list]) => (grids[g].classList.contains('no-land') ? [] : list.map((i) => now[g][i])))
        .filter((cell) => !cell.classList.contains('empty') && (cell.textContent.trim() || cell.children.length));
      if (arrived.length && arrived.length <= 2 && !calm.matches) {
        for (const cell of arrived) cell.classList.add('fx-land');
        setTimeout(() => arrived.forEach((cell) => cell.classList.remove('fx-land')), 300);
      }
    } else lastMove = [];
    previous = snap;
    grids.forEach((grid, g) => {
      if (grid.classList.contains('no-last-move') || grid.querySelector('.last-move')) return;
      for (const [gi, list] of lastMove) if (gi === g) for (const i of list) now[g][i]?.classList.add('last-move');
    });
    if (turn !== 0 || ended) return;
    grids.forEach((grid, g) => {
      if (grid.classList.contains('no-movable')) return;
      for (const cell of now[g]) {
        if (!cell.matches('button:enabled') || cell.matches('.target,.legal,.selected,.empty,.movable')) continue;
        if (cell.textContent.trim() || /man-|stone|king|tone|occupied|hare|engraved|men/.test(cell.className))
          cell.classList.add('movable');
      }
    });
  }
  const zoom = document.querySelector('#boardZoom');
  let magnified = false;
  // The smallest cell of a board in CSS pixels, unrounded (a quarter-turn swaps width and height).
  function smallest(grid) {
    let size = Infinity;
    for (const cell of grid.querySelectorAll('.cell:not(.void)')) {
      const r = cell.getBoundingClientRect();
      if (r.width) size = Math.min(size, r.width, r.height);
    }
    return size;
  }
  // Turning the phone, the quarter-turn and full screen resize the board: look at the cells again.
  // The grid is watched too, since #surface may have no box of its own (display: contents).
  let watched = null;
  const watch = zoom && typeof ResizeObserver === 'function' ? new ResizeObserver(() => offerZoom()) : null;
  if (watch) {
    watch.observe(board);
    signal.addEventListener('abort', () => watch.disconnect(), { once: true });
  }
  // 확대 is offered only while the board's cells are under 44 px in the current view.
  function offerZoom() {
    const grid = board.querySelector('.board-grid');
    if (!grid || !zoom || magnified) return;
    zoom.hidden = Number(grid.style.getPropertyValue('--cols')) < 7 || !(smallest(grid) < 44);
  }
  // left/top keep the view of a repaint; without them the view opens on the selected piece or the middle.
  function wrapBoard(left, top) {
    const grid = board.querySelector('.board-grid');
    if (!grid || !zoom) return;
    offerZoom();
    if (watch && watched !== grid) {
      if (watched) watch.unobserve(watched);
      watch.observe((watched = grid));
    }
    if (zoom.hidden || !magnified) return;
    const frame = element('div', 'zoom-frame');
    grid.replaceWith(frame);
    frame.append(grid);
    grid.style.setProperty('--zoom-cols', grid.style.getPropertyValue('--cols'));
    // Grow the board until its smallest cell is about 48 px, whatever its size before.
    const size = smallest(grid);
    if (size < Infinity) {
      const cs = getComputedStyle(grid),
        edge = ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((a, k) => a + parseFloat(cs[k]), 0);
      grid.style.width = Math.ceil(((grid.offsetWidth - edge) * 48) / size + edge) + 'px';
    }
    if (left != null) return frame.scrollTo(left, top);
    // The frame is positioned (ww-tabletop.css), so offsets inside it add up to its scroll coordinates.
    const spot = grid.querySelector('.selected') || grid;
    let x = spot.offsetWidth / 2, y = spot.offsetHeight / 2;
    for (let at = spot; at && at !== frame; at = at.offsetParent) {
      x += at.offsetLeft;
      y += at.offsetTop;
    }
    frame.scrollTo(x - frame.clientWidth / 2, y - frame.clientHeight / 2);
  }
  if (zoom) {
    zoom.hidden = true;
    zoom.title = '판 확대 · 작은 칸을 길게 눌러 그 위치 확대';
    zoom.setAttribute('aria-pressed', 'false');
    zoom.onclick = () => {
      magnified = !magnified;
      zoom.setAttribute('aria-pressed', String(magnified));
      zoom.textContent = magnified ? '축소' : '확대';
      const frame = board.querySelector('.zoom-frame');
      if (frame) {
        const grid = frame.firstElementChild;
        grid.style.removeProperty('width');
        frame.replaceWith(grid);
        offerZoom();
      } else wrapBoard();
    };
  }
  // A long press on a dense board opens the existing pan-and-zoom view at that cell.
  // Wait for release before reparenting the board, so pointer capture still refers to
  // the piece the player first touched. A tap and a scrolling gesture retain their meanings.
  let hold = null, swallow = null;
  function cancelHold() {
    clearTimeout(hold?.timer);
    hold?.cell.classList.remove('zoom-hold');
    hold = null;
  }
  board.addEventListener('pointerdown', e => {
    cancelHold();
    const cell = e.target.closest?.('.board-grid .cell');
    if (e.pointerType !== 'touch' || !e.isPrimary || magnified || zoom?.hidden || !zoom || !cell) return;
    const rect = cell.getBoundingClientRect();
    if (Math.min(rect.width, rect.height) >= 44) return;
    hold = { cell, id:e.pointerId, x:e.clientX, y:e.clientY, ready:false };
    hold.timer = setTimeout(() => {
      if (cell.isConnected && hold?.cell === cell) {hold.ready=true;cell.classList.add('zoom-hold');}
    }, 390);
  }, {signal,passive:true});
  board.addEventListener('pointermove', e => {
    if (hold?.id === e.pointerId && Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>8) cancelHold();
  }, {signal,passive:true});
  board.addEventListener('pointercancel', cancelHold,{signal});
  board.addEventListener('pointerup', e => {
    if (!hold || hold.id !== e.pointerId) return;
    const {cell, ready}=hold;
    cancelHold();
    if (!ready || !cell.isConnected) return;
    swallow = {time:performance.now(), x:e.clientX, y:e.clientY};
    zoom.click();
    const frame = board.querySelector('.zoom-frame');
    if (!frame) return;
    const r=cell.getBoundingClientRect(), f=frame.getBoundingClientRect();
    const dx=r.left+r.width/2-f.left-f.width/2, dy=r.top+r.height/2-f.top-f.height/2;
    const rotated=document.documentElement.classList.contains('card-landscape') && matchMedia('(orientation:portrait)').matches;
    frame.scrollBy(rotated ? dy : dx, rotated ? -dx : dy);
  },{signal});
  board.addEventListener('click',e=>{
    if (swallow && e.isTrusted && performance.now()-swallow.time<550 &&
        Math.hypot(e.clientX-swallow.x,e.clientY-swallow.y)<12) {
      e.preventDefault(); e.stopImmediatePropagation();
    }
    swallow=null;
  },{capture:true,signal});
  signal.addEventListener('abort',cancelHold,{once:true});
  function later(fn, ms) {
    clearTimeout(pending);
    pending = setTimeout(() => {
      if (!signal.aborted) fn();
    }, ms);
  }
  signal.addEventListener('abort', () => clearTimeout(pending), { once: true });
  const ui = {
    signal,
    board,
    get turn() {
      return turn;
    },
    get ended() {
      return ended;
    },
    status(message) {
      setStatus(message);
    },
    // Explain why a move was refused: the reason shows in #status for 2.6 s, then the turn line returns.
    reject,
    // Play a cue (softer while an opponent acts). Called inside an action it replaces that action's
    // automatic sound; ui.sfx(null) there makes the action silent.
    sfx: cue,
    seq(kind, count, opts) {
      if (acting) acting.sounded = true;
      if (!kind || signal.aborted) return;
      audio()?.seq?.(kind, count, soft() ? { ...opts, gain: (opts?.gain ?? 1) * 0.7 } : opts);
    },
    // A named haptic pattern: tap, commit, heavy, capture, refuse, win, lose. ui.buzz(null) inside
    // an action keeps that action's automatic haptic off.
    buzz: tremor,
    fx,
    feel,
    // The i-th cell of the g-th .board-grid as it stands after the last paint.
    cell(i, g = 0) {
      return board.querySelectorAll('.board-grid')[g]?.querySelectorAll('.cell')[i] || null;
    },
    // Room for a cascade: the opponent's next move waits this much longer (ms, at most 900).
    // Call it inside the action, before ui.paint(); it applies to that paint only.
    hold(ms) {
      linger = Math.max(0, Math.min(900, Number(ms) || 0));
    },
    // Attach a reason to a piece that cannot act now; tapping it shows the reason through reject().
    why(el, message) {
      if (el) el.dataset.why = message;
      return el;
    },
    score(message) {
      score.textContent = message;
    },
    section(label) {
      if (label) board.append(element('h2', 'section-label', label));
    },
    grid(cols, cls = '') {
      const grid = element('div', 'tiles ' + cls);
      grid.style.setProperty('--cols', cols);
      board.append(grid);
      return grid;
    },
    row() {
      const row = element('div', 'row');
      board.append(row);
      return row;
    },
    button(parent, label, act, style = '', weight = 0, description) {
      const el = element(act ? 'button' : 'span', 'piece ' + style, label);
      if (description) el.setAttribute('aria-label', description);
      if (act && !ended) {
        const ticket = generation;
        const play = (mine) => {
          if (ended || signal.aborted || ticket !== generation) return;
          const before = sketch(),
            heard = audio()?.count,
            outer = acting,
            scope = (acting = { ai: mine !== true, sounded: false, buzzed: false });
          if (mine === true) lastAct = performance.now();
          try {
            act();
          } finally {
            acting = outer;
          }
          // A module that calls cardAudio directly has also chosen its own sound.
          if (audio()?.count !== heard) scope.sounded = true;
          respond(scope, el, before, mine === true);
        };
        options.push({ play, weight });
        el.disabled = turn !== 0;
        el.onclick = () => {
          if (turn === 0) play(true);
        };
      } else if (act) el.disabled = true;
      parent.append(el);
      return el;
    },
    paint(next = turn) {
      const oldFrame = board.querySelector('.zoom-frame'),
        left = oldFrame?.scrollLeft || 0,
        top = oldFrame?.scrollTop || 0;
      const back = turn !== 0 && next === 0;
      generation++;
      clearTimeout(pending);
      clearTimeout(pingTimer);
      turn = next;
      options = [];
      board.replaceChildren();
      setStatus(ended ? '' : turn ? seats[turn] + '의 차례' : '내 차례');
      draw();
      markBoard();
      wrapBoard(left, top);
      board.setAttribute('aria-busy', String(turn !== 0 && !ended));
      if (turn && !ended && options.length) {
        const best = Math.max(...options.map((o) => o.weight));
        const candidates = options.filter((o) => o.weight === best);
        later(candidates[random(candidates.length)].play, 480 + linger);
      }
      linger = 0;
      // A soft ping when the turn comes back after a long wait (several opponents, a chain of
      // moves). A quick reply needs none: the opponent's own move is the signal.
      if (back && !ended && options.length && performance.now() - lastAct > 1400)
        pingTimer = setTimeout(() => {
          const t = performance.now();
          if (signal.aborted || ended || turn !== 0 || t - lastPing < 3000) return;
          lastPing = t;
          sfx('turn');
        }, 320);
    },
    later,
    // outcome ('win' | 'loss' | 'draw', for the player) plays the result jingle and haptic and
    // colours the result; without it the result is a neutral 판 종료.
    finish(message, outcome) {
      ended = true;
      turn = 0;
      generation++;
      clearTimeout(pending);
      board.querySelectorAll('button').forEach((b) => (b.disabled = true));
      board.querySelectorAll('.movable').forEach((b) => b.classList.remove('movable'));
      clearTimeout(pingTimer);
      const kind = ['win', 'loss', 'draw'].includes(outcome) ? outcome : '';
      if (kind && !signal.aborted) {
        audio()?.result(kind);
        tremor(kind === 'win' ? 'win' : kind === 'loss' ? 'lose' : 'commit');
      }
      setStatus(message);
      const result = resultBox();
      result.textContent = message;
      result.dataset.outcome = kind || 'end';
      result.hidden = false;
      placeResult(result, board);
      fx(result, 'reveal');
    },
    victor(p) {
      ui.finish(p < 0 ? '무승부' : seats[p] + ' 승리', p < 0 ? 'draw' : p === 0 ? 'win' : 'loss');
    },
  };
  score.textContent = '';
  const result = resultBox();
  result.hidden = true;
  result.textContent = '';
  delete result.dataset.outcome;
  placeResult(result, board);
  addEventListener('resize', () => placeResult(result, board), { signal });
  draw = def.start(ui);
  ui.paint();
  return ui;
}
export function coords(i, w) {
  return [i % w, Math.floor(i / w)];
}
export function neighbors(i, w, h, directions) {
  const [x, y] = coords(i, w);
  return directions
    .map(([dx, dy]) => [x + dx, y + dy])
    .filter(([a, b]) => a >= 0 && b >= 0 && a < w && b < h)
    .map(([a, b]) => b * w + a);
}
export const orth = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
export const diag = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
export function stones(ui, board, w, actions, style = '', symbols = ['', '●', '○']) {
  const grid = ui.grid(w, 'board-grid ' + style);
  board.forEach((v, i) => {
    const m = actions.get(i);
    const cell = ui.button(
      grid,
      symbols[v] ?? v,
      m?.play,
      'cell ' + (v ? 'occupied tone' + v : 'empty') + (m ? ' legal' : ''),
      m?.weight || 0,
      Math.floor(i / w) + 1 + '행 ' + ((i % w) + 1) + '열 ' + (style === 'drop' && v ? (v === 1 ? '빨강 원반' : '노랑 원반') : symbols[v] || '빈칸'),
    );
    if (style === 'hex') {
      cell.style.gridRow = Math.floor(i / w) + 1;
      cell.style.gridColumn = (2 * (i % w) + Math.floor(i / w) + 1) + ' / span 2';
    }
  });
}
