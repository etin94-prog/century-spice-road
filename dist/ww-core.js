/* Shared table services (ui is what start(ui) receives; canvas tables reach it as A.ui).
   Difficulty
     ui.level -> 'easy' | 'normal' | 'hard' (chosen in the 규칙 dialog, kept per game; a change
       starts a new game). The generic AI (a paint() on an opponent's turn) plays one ui.button
       option: easy often picks any legal option, normal and hard pick the highest weight.
     ui.choose(fn)  fn(options, level) -> option | index | element | function | null
     ui.ai(fn)      fn(level, options) -> the same; it is asked even when no option was painted.
       options: [{ play, weight, el, label, index }] from this paint. A function is played as the
       opponent's move. null/undefined (or a throw) falls back to pickByLevel(options, level).
       register(id, rules, start, { choose }) or { ai } works too.
   Records and stats (localStorage per game and difficulty)
     finish()/victor() count games, wins, losses, draws, streak and best streak once per game;
     the result shows e.g. '3연승 · 승률 60%'.
     ui.record(key, value, { better: 'high' | 'low', text }) -> true when it beats the stored best
       (the first value is stored and returns false); the result then shows 신기록. key is the
       label in the 규칙 dialog, text the shown value (default String(value)).
     ui.best(key) -> stored best value or null. ui.stats -> { games, wins, losses, draws, streak, best, records }.
   Undo (무르기 key in the dock)
     ui.undo(snapshot, restore, { auto = true }) registers; snapshot() -> any value, restore(value)
       puts it back, then the core repaints with ui.paint(0). With auto, the position at the start
       of the player's turn is kept before each committed ui.button move; with auto: false call
       ui.checkpoint() just before the module changes the position itself.
     ui.undo() -> true when it stepped back. ui.canUndo -> boolean.
   Hint (힌트 key in the dock)
     ui.hint(fn) registers; fn() -> Element | Element[] | selector | { el, message } | null.
       The elements get .ww-hint and a short glow; message (or a default) shows in #status.
     ui.hint() shows the hint now. While fn runs, ui.level reads 'normal' on every difficulty: the
       advice is a medium player's, so it beats 쉬움 but does not match the AI on 어려움 or 지옥.
   Resume after reload
     ui.save(fn) registers fn() -> JSON-safe state; it is written after each paint on the
       player's turn once a move was made (ui.save() writes now). Cleared by finish and new games.
     ui.restore(fn) -> true when a saved game of this difficulty was handed to fn(state).
   Options in the 규칙 dialog
     register(id, rules, start, { options: [{ key, label, list: [[value, text], ...], fallback }] })
       adds a row of keys; the value is read with setting(key, fallback, values) and a change
       starts a new game. Games in duoGames also get 상대: AI / 같은 기기 2인.
     ui.duo -> true when the second seat is a person at this device: both turns take taps, no AI
       is asked, no stats are counted. ui.mine -> true when the seat to move is played by taps.
     ui.me -> the seat whose own cards this paint shows: the seat to move in a duo game, else 0.
     ui.unrecorded = true (set by the module) -> no record or stats line either: a TV table (ww-tv.mjs).
     Hidden-hand games register with feel.secret: in a duo game a curtain then covers the table
     whenever the turn passes to the other person, until that person taps 준비됐어요.
   ui.inProgress -> true while a started game is unfinished. */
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
// The shared game speed (game-speed.js): effect timings and the opponent's pause stretch with it.
// The CSS side reads --game-speed, which game-speed.js sets on <html>.
const slow = (ms) => (globalThis.GameSpeed ? globalThis.GameSpeed.ms(ms) : ms);
export function fx(target, name, opts = {}) {
  if (calm.matches || !target || !name || typeof document === 'undefined') return;
  const list = typeof target === 'string' ? document.querySelectorAll(target) : target instanceof Element ? [target] : target;
  const delay = slow(Math.max(0, opts.delay || 0));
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
      setTimeout(() => ring.remove(), delay + slow(280));
      continue;
    }
    const cls = 'fx-' + name;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.style.setProperty('--fx-delay', delay + 'ms');
    if (opts.x !== undefined) el.style.setProperty('--fx-x', opts.x + 'px');
    if (opts.y !== undefined) el.style.setProperty('--fx-y', opts.y + 'px');
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), delay + slow(300));
  }
}
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const random = (n) => Math.floor(Math.random() * n);
// Storage never throws: a blocked or full localStorage only means nothing is remembered.
const store = {
  get(key) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? null : JSON.parse(v);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  drop(key) {
    try {
      localStorage.removeItem(key);
    } catch {}
  },
};
export const levels = ['easy', 'normal', 'hard', 'hell'];
export const levelNames = { easy: 'Easy', normal: 'Medium', hard: 'Hard', hell: 'Hell' };
export function getLevel(id) {
  const v = store.get('ww-level-v1:' + id);
  return levels.includes(v) ? v : 'normal';
}
export function setLevel(id, level) {
  if (levels.includes(level)) store.set('ww-level-v1:' + id, level);
}
export function readStats(id, level = getLevel(id)) {
  const s = store.get('ww-stats-v1:' + id + ':' + level);
  const base = { games: 0, wins: 0, losses: 0, draws: 0, streak: 0, best: 0, records: {} };
  if (!s || typeof s !== 'object') return base;
  for (const k of Object.keys(base)) if (k !== 'records' && Number.isFinite(s[k])) base[k] = s[k];
  if (s.records && typeof s.records === 'object') base.records = s.records;
  return base;
}
function writeStats(id, level, stats) {
  store.set('ww-stats-v1:' + id + ':' + level, stats);
}
// The line under a result: '3연승 · 승률 60%'.
export function statsLine(s) {
  const decided = s.wins + s.losses + s.draws,
    parts = [];
  if (s.streak >= 2) parts.push(s.streak + '연승');
  if (decided) parts.push('승률 ' + Math.round((s.wins * 100) / decided) + '%');
  return parts.join(' · ');
}
// A small per-game setting kept on this device (ww-paths.js setting() reads the same keys).
export function readOption(key, fallback, allowed) {
  const v = store.get('ww-opt-' + key);
  return allowed ? (allowed.includes(v) ? v : fallback) : v ?? fallback;
}
export function writeOption(key, value) {
  store.set('ww-opt-' + key, value);
}
// 같은 기기 2인: the two-seat board games where the second seat can be a person at the same
// device instead of the computer. The table then takes taps on both turns and asks no AI.
export const duoGames = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 38]);
// Games that join duoGames once their module paints from ui.me (see addDuo).
export function addDuo(...ids) {
  for (const id of ids) duoGames.add(id);
}
export const getDuo = (id) => duoGames.has(id) && readOption('duo:' + id, false, [true, false]);
export function setDuo(id, on) {
  if (duoGames.has(id)) writeOption('duo:' + id, !!on);
}
// What the 규칙 dialog offers besides the difficulty: the game's own rows (register's
// feel.options: [{ key, label, list: [[value, text], ...], fallback }]) and the opponent row.
export function optionRows(def) {
  // Two people at one device always sit two to the table.
  const rows = (def.feel?.options || []).filter((o) => !(getDuo(def.id) && /-seats$/.test(o.key))).map((o) => ({ ...o, value: readOption(o.key, o.fallback, o.list.map(([v]) => v)) }));
  if (duoGames.has(def.id))
    rows.push({ key: 'duo:' + def.id, label: '상대', list: [[false, 'AI'], [true, '같은 기기 2인']], fallback: false, value: getDuo(def.id) });
  return rows;
}
export function clearSave(id) {
  store.drop('ww-save-v1:' + id);
}
// Normal and hard may choose a close alternative, easy takes any
// legal option half of the time. A module chooser may call it for its fallback.
export function pickByLevel(options, level = 'normal') {
  if (!options?.length) return null;
  if (level === 'easy' && Math.random() < 0.5) return options[random(options.length)];
  const best = Math.max(...options.map((o) => o.weight));
  const tolerance={normal:Math.max(2,Math.abs(best)*.3),hard:Math.max(1,Math.abs(best)*.1)}[level];
  if(tolerance && Math.random()<(level==='normal'?.18:.04)){
    const close=options.filter(o=>o.weight<best && best-o.weight<=tolerance && (best<0||o.weight>=0));
    if(close.length)return close[random(close.length)];
  }
  const top = options.filter((o) => o.weight === best);
  return top[random(top.length)];
}
export function shuffle(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export const seats = ['나', 'AI 1', 'AI 2', 'AI 3', 'AI 4', 'AI 5'];
export const deck = () => shuffle(range(52));
export const rank = (c) => (c % 13) + 1;
export const suit = (c) => Math.floor(c / 13);
export const suits = ['♠', '♥', '♣', '♦'];
export const face = (c) =>
  ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][c % 13] + suits[suit(c)];
export const cardStyle = (c) => 'playing-card ' + (suit(c) % 2 ? 'red' : 'black') +
  (rank(c) >= 11 ? ' portrait-' + ['jack', 'queen', 'king'][rank(c) - 11] + ' suit-' + 'shcd'[suit(c)] : '');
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
const stateClasses = /^(selected|target|legal|movable|last-move|refused|hint|ww-hint)$/;
// For telling a tap that only picks something up from a move: these never count as a change.
const pickClasses = /^(selected|target|legal|movable|last-move|refused|hint|ww-hint|picked|chosen|held|lifted|armed|fx-.+)$/;
function signature(cell) {
  return cell.textContent + '|' + [...cell.classList].filter((c) => !stateClasses.test(c)).sort().join(' ');
}
export function element(tag, cls, text) {
  const el = document.createElement(tag);
  el.className = cls || '';
  if (text !== undefined) el.textContent = particles(text);
  return el;
}
// TV mode (runTable's tv): the seats carry the players' own names, while the sentences were written for
// 1P / 2P / AI 1. The particle after a name follows the name's last sound (민지가, 수민이).
let named = [];
function particles(text) {
  if (!named.length || typeof text !== 'string') return text;
  for (const { name, find, closed } of named)
    if (text.includes(name))
      text = text.replace(find, (_, p) => name + (/이|가/.test(p) ? (closed ? '이' : '가') : /은|는/.test(p) ? (closed ? '은' : '는') : closed ? '을' : '를'));
  return text;
}
function nameSeats(names) {
  named = names.map((name) => {
    const last = name.at(-1),
      code = last.charCodeAt(0) - 0xac00,
      closed = code >= 0 && code < 11172 ? code % 28 > 0 : /[013678lmnrLMNR]/.test(last);
    return { name, closed, find: new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(이\\(가\\)|[이가은는을를])(?![가-힣])', 'g') };
  });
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
// tv (ww-tv.mjs, optional): a shared screen with phones. { people, names, seats, state, changed }: the first
// `people` seats are phones, the rest (up to `seats`) the computer; `state` resumes a table. The screen itself
// shows no seat's secrets (ui.me is -1 while a table with hidden hands is drawn on it), and ui.tv.look(seat)
// draws the same position once more, off the page, as that seat sees it. Modules read ui.tv.people / ui.tv.seats.
// live (ww-live.mjs, optional): a real-time table on a shared screen, { duo, names }. It is played like the ordinary
// table (AI or two people at once), but with these names, and nothing is saved or recorded.
export function runTable(def, signal, tv, live) {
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
  // Difficulty, records, undo, hint and resume (see the note at the top of this file).
  const id = def.id,
    level = getLevel(id),
    saveKey = 'ww-save-v1:' + id,
    // 같은 기기 2인: both seats are people, so every turn takes taps and no AI is asked.
    duo = live ? live.duo : !!tv || getDuo(id),
    people = tv ? tv.people : 0,
    // On a TV table the computer also plays for a phone seat whose player has left (tv.away).
    here = () => (tv ? turn < people && !tv.away?.(turn) : turn === 0 || duo),
    secret = !!def.feel?.secret;
  // The seat whose eyes are on the screen in a hidden-hand duo game (see curtain()).
  let viewer = -1;
  nameSeats(tv ? tv.names : live ? live.names : []);
  if (tv) for (const k of range(seats.length)) seats[k] = k < people ? tv.names[k] : 'AI ' + (k - people + 1);
  else if (live) for (const k of range(seats.length)) seats[k] = live.names[k] || 'AI ' + k;
  else {
    seats[0] = duo ? '1P' : '나';
    seats[1] = duo ? '2P' : 'AI 1';
  }
  // While a seat's own picture is drawn (look): where it is drawn, whose eyes, and what it said.
  let pass = null,
    eye = null,
    winner = null;
  let chooser = def.feel?.choose || null,
    asks = !!def.feel?.ai,
    counted = false,
    fresh = false,
    moves = 0,
    touched = false,
    resumed = false,
    restoreAsked = false,
    undoHook = null,
    held = null,
    hintHook = null,
    hinting = false,
    saveHook = null,
    noticeTimer = 0;
  // A module's own timer (the result, a check of two cards) is running: a repaint would stop it.
  let waits = false;
  const stack = [];
  if (def.feel?.ai) chooser = (list, lv) => def.feel.ai(lv, list);
  const undoKey = document.querySelector('#wwUndo'),
    hintKey = document.querySelector('#wwHint');
  // The opponent's moves are heard too, a little softer than the player's own.
  const soft = () => (acting ? acting.ai : !here() && !ended);
  function cue(kind, opts) {
    if (pass) return;
    if (acting) acting.sounded = true;
    if (!kind || signal.aborted) return;
    const o = typeof opts === 'number' ? { count: opts } : { ...opts };
    if (soft()) o.gain = (o.gain ?? 1) * 0.7;
    sfx(kind, o);
  }
  function tremor(name) {
    if (pass) return;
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
    const now = sketch(),
      picking = !ended && now.turn === before.turn && now.pieces === before.pieces;
    if (signal.aborted) return picking;
    if (!scope.sounded) {
      const own = el?.dataset.sfx,
        kind = own || (picking ? (now.held || !before.held ? feel.select : feel.deselect) : feel.move);
      if (kind && kind !== 'none') sfx(kind, { gain: mine ? 1 : 0.7 });
    }
    if (mine && !scope.buzzed) buzz(picking ? 'tap' : 'commit');
    return picking;
  }
  function setStatus(message) {
    message = particles(message);
    if (pass) return void (pass.status = message);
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
  // A passing message (a hint, a step back): no refusal colour, then the turn line comes back.
  function notice(message) {
    if (!message || signal.aborted) return;
    clearTimeout(rejectTimer);
    clearTimeout(noticeTimer);
    status.classList.remove('is-rejected');
    status.textContent = message;
    noticeTimer = setTimeout(() => {
      if (!signal.aborted && status.textContent === message) status.textContent = baseStatus;
    }, 2600);
  }
  signal.addEventListener('abort', () => {
    clearTimeout(rejectTimer);
    clearTimeout(pingTimer);
    clearTimeout(noticeTimer);
    status.classList.remove('is-rejected');
    for (const key of [undoKey, hintKey]) if (key) {
      key.hidden = true;
      key.onclick = null;
    }
  }, { once: true });
  // Undo: the position at the start of the player's turn waits in held until a move commits.
  function snapshot() {
    try {
      return { value: undoHook.snapshot(), turn };
    } catch (e) {
      console.error(e);
      return null;
    }
  }
  function canUndo() {
    return !!undoHook && stack.length > 0 && !ended && !signal.aborted;
  }
  function stepBack() {
    if (!canUndo()) return false;
    const snap = stack.pop();
    try {
      undoHook.restore(snap.value);
    } catch (e) {
      console.error(e);
      stack.length = 0;
    }
    held = null;
    previous = null;
    lastMove = [];
    ui.paint(duo ? snap.turn || 0 : 0);
    notice('한 수 물렀어요');
    return true;
  }
  function showHint() {
    if (!hintHook || signal.aborted) return false;
    if (ended) return reject('이번 판은 끝났어요.', hintKey), false;
    if (!here()) return reject(seats[turn] + '의 차례예요. 잠시 기다려 주세요.', hintKey), false;
    let found = null;
    try {
      hinting = true;
      found = hintHook();
    } catch (e) {
      console.error(e);
    } finally {
      hinting = false;
    }
    let message = '';
    if (found && typeof found === 'object' && !(found instanceof Element) && !Array.isArray(found) && !(found instanceof NodeList)) {
      message = found.message || '';
      found = found.el;
    }
    const list = !found ? [] : typeof found === 'string' ? [...board.querySelectorAll(found)]
      : found instanceof Element ? [found] : [...found].filter((el) => el instanceof Element);
    if (!list.length) {
      notice(message || '지금은 힌트가 없어요');
      return false;
    }
    for (const el of list) el.classList.add('ww-hint');
    setTimeout(() => list.forEach((el) => el.classList.remove('ww-hint')), 2600);
    fx(list, 'glow');
    fx(list, 'pop');
    notice(message || '반짝이는 곳을 눌러 보세요');
    return true;
  }
  // 같은 기기 2인 with hidden hands: when the turn passes to the other person, the table hides
  // behind a curtain until that person, holding the device, taps the key.
  function curtain() {
    const old = document.querySelector('.duo-curtain');
    if (tv || live || !duo || !secret || ended || turn === viewer || signal.aborted) {
      old?.remove();
      board.inert = false;
      return;
    }
    if (old) return;
    const cover = element('div', 'duo-curtain');
    cover.setAttribute('role', 'dialog');
    cover.setAttribute('aria-label', seats[turn] + ' 차례');
    const go = element('button', 'duo-ready', seats[turn] + ' 준비됐어요');
    go.type = 'button';
    cover.append(element('b', '', seats[turn]), element('p', '', '손패를 가리고 있어요. 기기를 ' + seats[turn] + '에게 넘겨 주세요.'), go);
    go.onclick = () => {
      viewer = turn;
      cover.remove();
      board.inert = false;
      sfx('turn');
      ui.paint(turn);
    };
    board.inert = true;
    (board.closest('.desk') || board.parentElement).append(cover);
    setStatus(seats[turn] + '에게 기기를 넘겨 주세요');
    queueMicrotask(() => go.focus?.({ preventScroll: true }));
  }
  function refreshKeys() {
    if (signal.aborted) return;
    if (undoKey) {
      undoKey.hidden = !undoHook;
      undoKey.setAttribute('aria-disabled', String(!canUndo()));
    }
    if (hintKey) {
      hintKey.hidden = !hintHook;
      hintKey.setAttribute('aria-disabled', String(ended || !here()));
    }
  }
  if (undoKey) {
    undoKey.hidden = true;
    undoKey.onclick = () => {
      if (!stepBack()) reject(ended ? '이번 판은 끝났어요.' : '물릴 수가 없어요.', undoKey);
    };
  }
  if (hintKey) {
    hintKey.hidden = true;
    hintKey.onclick = () => showHint();
  }
  // Resume: the player's position is written once a move was made.
  function persist() {
    if (tv || live || !saveHook || ended || !here() || signal.aborted) return;
    let state;
    try {
      state = saveHook();
    } catch (e) {
      console.error(e);
      return;
    }
    if (state == null) store.drop(saveKey);
    else store.set(saveKey, { v: 1, level, t: Date.now(), state, ...(duo ? { duo: true, turn } : {}) });
  }
  addEventListener('pagehide', () => {
    if (moves || resumed) persist();
  }, { signal });
  // Count the finished game once, and show the streak and any new record on the result.
  function tally(kind) {
    // A game between two people is no record against the computer (also a TV table: ui.unrecorded).
    if (counted || duo || live || ui.unrecorded) return;
    counted = true;
    const s = readStats(id, level);
    s.games++;
    if (kind === 'win') {
      s.wins++;
      s.streak++;
      s.best = Math.max(s.best, s.streak);
    } else if (kind === 'loss' || kind === 'draw') {
      s[kind === 'loss' ? 'losses' : 'draws']++;
      s.streak = 0;
    }
    writeStats(id, level, s);
  }
  function showMeta() {
    const text = document.querySelector('#result > .result-text');
    if (!text || !ended) return;
    const line = duo || live || ui.unrecorded ? '' : statsLine(readStats(id, level));
    if (line) text.dataset.meta = line;
    else delete text.dataset.meta;
    if (fresh) text.dataset.record = '신기록';
    else delete text.dataset.record;
  }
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
    if (!here()) return reject(seats[turn] + '의 차례예요. 잠시 기다려 주세요.', piece);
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
        setTimeout(() => arrived.forEach((cell) => cell.classList.remove('fx-land')), slow(300));
      }
    } else lastMove = [];
    previous = snap;
    markCells(grids, now, here());
  }
  function markCells(grids, now, able) {
    grids.forEach((grid, g) => {
      if (grid.classList.contains('no-last-move') || grid.querySelector('.last-move')) return;
      for (const [gi, list] of lastMove) if (gi === g) for (const i of list) now[g][i]?.classList.add('last-move');
    });
    if (!able || ended) return;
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
    if (pass) return;
    clearTimeout(pending);
    waits = true;
    pending = setTimeout(() => {
      waits = false;
      if (!signal.aborted) fn();
    }, slow(ms));
  }
  signal.addEventListener('abort', () => clearTimeout(pending), { once: true });
  // The position as one phone sees it, drawn off the page: its own hand and, on its turn, its choices.
  // Everything the drawing would play, schedule or write on this page is held back.
  function look(seat) {
    const kept = options,
      line = [...score.childNodes];
    pass = { box: element('div'), status: '', score: '' };
    options = [];
    eye = secret ? seat : null;
    let seen;
    try {
      draw();
      const grids = [...pass.box.querySelectorAll('.board-grid')];
      markCells(grids, grids.map((g) => [...g.querySelectorAll('.cell')]), seat === turn && here());
      seen = { ...pass, options };
    } finally {
      pass = null;
      eye = null;
      options = kept;
      score.replaceChildren(...line);
    }
    return seen;
  }
  // The rule rows (opt-key, weight -1e9) belong to the table's own settings, not to a player's turn.
  const choices = (seen) => seen.options.filter((o) => o.weight > -1e8);
  const shared = tv && {
    people,
    seats: tv.seats,
    // The seat whose phone must answer now, or -1.
    get actor() {
      return ended || !here() ? -1 : turn;
    },
    look(seat) {
      const seen = look(seat),
        mine = seat === shared.actor;
      for (const el of seen.box.querySelectorAll('.ai-tray')) el.remove();
      for (const o of seen.options) if (o.weight <= -1e8) o.el.remove();
      for (const el of seen.box.querySelectorAll('.opt-key')) if (!choices(seen).some((o) => o.el === el)) el.remove();
      for (const el of seen.box.querySelectorAll('.ww-optrow')) if (!el.querySelector('button')) el.remove();
      const list = mine ? choices(seen).filter((o) => seen.box.contains(o.el)) : [];
      for (const el of seen.box.querySelectorAll('button')) el.disabled = true;
      list.forEach((o, i) => {
        o.el.disabled = false;
        o.el.dataset.tv = i;
      });
      return { html: seen.box.innerHTML, status: seen.status, score: seen.score, moves: list.map((o) => o.label), list };
    },
    // Choice i of that seat, as it is offered at this moment.
    play(seat, i) {
      if (seat !== shared.actor) return;
      shared.look(seat).list[i]?.play(true);
    },
    state() {
      let state = null;
      try {
        state = saveHook?.();
      } catch (e) {
        console.error(e);
      }
      return state == null ? null : { turn, state };
    },
    // A phone seat the computer plays for just now, and the repaint when that changes.
    away: (seat) => seat < people && !!tv.away?.(seat),
    refresh() {
      if (ended || signal.aborted) return;
      if (waits) setTimeout(shared.refresh, 250);
      else ui.paint();
    },
    get over() {
      return ended ? { winner, message: document.querySelector('#result').textContent } : null;
    },
    get status() {
      return baseStatus;
    },
  };
  const ui = {
    signal,
    // The surface being drawn: the page's own, or a phone's picture of it.
    get board() {
      return pass ? pass.box : board;
    },
    // The TV table's seats (people, seats), only in TV mode.
    tv: shared || null,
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
      if (pass) return;
      if (acting) acting.sounded = true;
      if (!kind || signal.aborted) return;
      audio()?.seq?.(kind, count, soft() ? { ...opts, gain: (opts?.gain ?? 1) * 0.7 } : opts);
    },
    // A named haptic pattern: tap, commit, heavy, capture, refuse, win, lose. ui.buzz(null) inside
    // an action keeps that action's automatic haptic off.
    buzz: tremor,
    fx(...args) {
      if (!pass) fx(...args);
    },
    feel,
    // The i-th cell of the g-th .board-grid as it stands after the last paint.
    cell(i, g = 0) {
      return ui.board.querySelectorAll('.board-grid')[g]?.querySelectorAll('.cell')[i] || null;
    },
    // Room for a cascade: the opponent's next move waits this much longer (ms, at most 900).
    // Call it inside the action, before ui.paint(); it applies to that paint only.
    hold(ms) {
      if (!pass) linger = Math.max(0, Math.min(900, Number(ms) || 0));
    },
    // Attach a reason to a piece that cannot act now; tapping it shows the reason through reject().
    why(el, message) {
      if (el) el.dataset.why = message;
      return el;
    },
    score(message) {
      if (pass) pass.score = particles(message);
      else score.textContent = particles(message);
    },
    section(label) {
      if (label) ui.board.append(element('h2', 'section-label', label));
    },
    grid(cols, cls = '') {
      const grid = element('div', 'tiles ' + cls);
      grid.style.setProperty('--cols', cols);
      ui.board.append(grid);
      return grid;
    },
    row() {
      const row = element('div', 'row');
      ui.board.append(row);
      return row;
    },
    button(parent, label, act, style = '', weight = 0, description) {
      const el = element(act ? 'button' : 'span', 'piece ' + style, label);
      if (description) el.setAttribute('aria-label', description);
      if (act && !ended) {
        const ticket = generation;
        const play = (mine) => perform(act, el, mine === true, ticket);
        options.push({ play, weight, el, label: description || String(label ?? ''), index: options.length });
        el.disabled = !here();
        el.onclick = () => {
          if (here()) play(true);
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
      waits = false;
      clearTimeout(pingTimer);
      turn = next;
      options = [];
      board.replaceChildren();
      setStatus(ended ? '' : turn || duo ? seats[turn] + '의 차례' : '내 차례');
      eye = tv && secret ? -1 : null;
      try {
        draw();
      } finally {
        eye = null;
      }
      markBoard();
      wrapBoard(left, top);
      curtain();
      board.setAttribute('aria-busy', String(!here() && !ended));
      if (!here() && !ended && (options.length || asks)) {
        const list = options,
          ticket = generation;
        later(() => pick(list, ticket)?.play(), 480 + linger);
        waits = false;
      }
      linger = 0;
      if (here() && !ended) {
        if (undoHook?.auto && !held) held = snapshot();
        if (moves || resumed) persist();
      }
      refreshKeys();
      if (tv) {
        // The table on the TV is watched, not touched.
        board.inert = true;
        tv.changed();
      }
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
    // won: the winning seat when the outcome (told from seat 0) does not say it.
    finish(message, outcome, won) {
      ended = true;
      winner = won ?? (outcome === 'win' ? 0 : outcome === 'draw' ? -1 : null);
      document.querySelector('.duo-curtain')?.remove();
      board.inert = !!tv;
      turn = 0;
      generation++;
      clearTimeout(pending);
      board.querySelectorAll('button').forEach((b) => (b.disabled = true));
      board.querySelectorAll('.movable').forEach((b) => b.classList.remove('movable'));
      clearTimeout(pingTimer);
      // Two people at one device: whoever won, the table plays the winning jingle.
      const kind = ['win', 'loss', 'draw'].includes(outcome) ? (duo && outcome === 'loss' ? 'win' : outcome) : '';
      if (kind && !signal.aborted) {
        audio()?.result(kind);
        tremor(kind === 'win' ? 'win' : kind === 'loss' ? 'lose' : 'commit');
      }
      setStatus(message);
      const result = resultBox();
      result.textContent = particles(message);
      result.dataset.outcome = kind || 'end';
      result.hidden = false;
      tally(kind);
      showMeta();
      if (tv) tv.changed();
      else if (!live) store.drop(saveKey);
      refreshKeys();
      placeResult(result, board);
      fx(result, 'reveal');
    },
    victor(p) {
      ui.finish(p < 0 ? '무승부' : seats[p] + ' 승리', p < 0 ? 'draw' : p === 0 ? 'win' : 'loss', p);
    },
    get level() {
      return hinting ? 'normal' : level;
    },
    // True when the second seat is a person at this device (같은 기기 2인).
    // A real-time TV table's link to its phones (ww-live.mjs), or nothing.
    get live() {
      return live;
    },
    get duo() {
      return duo;
    },
    // True when the seat to move is played by a tap: my turn, or either turn of a duo game.
    get mine() {
      return here();
    },
    // The seat whose own cards are drawn face up: the seat to move when two people share the device,
    // on a TV table the phone being drawn, and nobody (-1) on the TV itself.
    get me() {
      return eye ?? (duo ? turn : 0);
    },
    get inProgress() {
      return !ended && (moves > 0 || touched || resumed);
    },
    choose(fn) {
      chooser = typeof fn === 'function' ? fn : null;
      asks = false;
    },
    ai(fn) {
      chooser = typeof fn === 'function' ? (list, lv) => fn(lv, list) : null;
      asks = !!chooser;
    },
    record(key, value, opts = {}) {
      // A game between two people sets no record either.
      if (!key || !Number.isFinite(value) || duo || live) return false;
      const s = readStats(id, level),
        old = s.records[key],
        high = opts.better !== 'low',
        beat = !!old && Number.isFinite(old.v) && (high ? value > old.v : value < old.v);
      if (!old || beat) {
        s.records[key] = { v: value, better: high ? 'high' : 'low', text: String(opts.text ?? value) };
        writeStats(id, level, s);
      }
      if (beat) {
        fresh = true;
        showMeta();
      }
      return beat;
    },
    best(key) {
      const r = readStats(id, level).records[key];
      return r && Number.isFinite(r.v) ? r.v : null;
    },
    get stats() {
      return readStats(id, level);
    },
    undo(snap, restore, opts = {}) {
      if (snap === undefined) return stepBack();
      if (tv) return;
      undoHook = typeof snap === 'function' && typeof restore === 'function' ? { snapshot: snap, restore, auto: opts.auto !== false } : null;
      stack.length = 0;
      held = null;
      if (undoHook?.auto && turn === 0 && !ended && draw) held = snapshot();
      refreshKeys();
    },
    get canUndo() {
      return canUndo();
    },
    // Keep the position as it is now, just before the module changes it (undo with auto: false).
    checkpoint() {
      if (!undoHook || ended) return;
      const snap = snapshot();
      if (snap) stack.push(snap);
      if (stack.length > 60) stack.shift();
      moves++;
      refreshKeys();
    },
    hint(fn) {
      if (fn === undefined) return showHint();
      hintHook = !(id>=49&&level==='hell') && !duo && typeof fn === 'function' ? fn : null;
      refreshKeys();
    },
    save(fn) {
      if (fn === undefined) return persist();
      saveHook = typeof fn === 'function' ? fn : null;
    },
    restore(fn) {
      if (restoreAsked || typeof fn !== 'function') return false;
      restoreAsked = true;
      if (tv) {
        if (!tv.state) return false;
        fn(tv.state.state);
        turn = tv.state.turn;
        resumed = true;
        return true;
      }
      if (live) return false;
      const saved = store.get(saveKey);
      if (!saved || saved.v !== 1 || saved.level !== level || saved.state == null || !!saved.duo !== duo) return false;
      try {
        fn(saved.state);
      } catch (e) {
        console.error(e);
        store.drop(saveKey);
        return false;
      }
      // A duo game resumes with the seat that was to move.
      if (duo) turn = saved.turn === 1 ? 1 : 0;
      resumed = true;
      return true;
    },
  };
  // One action, the player's (a tap) or the opponent's: its default sound and haptic, and the
  // bookkeeping for undo and resume when the player commits a move.
  function perform(act, el, mine, ticket = generation) {
    if (ended || signal.aborted || ticket !== generation) return;
    const before = sketch(),
      heard = audio()?.count,
      outer = acting,
      scope = (acting = { ai: !mine, sounded: false, buzzed: false });
    if (mine) lastAct = performance.now();
    try {
      act();
    } finally {
      acting = outer;
    }
    // A module that calls cardAudio directly has also chosen its own sound.
    if (audio()?.count !== heard) scope.sounded = true;
    const picking = respond(scope, el, before, mine);
    if (!mine || picking || signal.aborted) return;
    moves++;
    if (undoHook?.auto && held) {
      if (!ended) stack.push(held);
      if (stack.length > 60) stack.shift();
      held = here() && !ended ? snapshot() : null;
    }
    if (here()) persist();
    refreshKeys();
  }
  // The opponent's choice among this paint's options, by difficulty and any module chooser.
  function pick(list, ticket) {
    if (ticket !== generation || ended) return null;
    let got = null;
    if (chooser) {
      try {
        got = chooser(list, level);
      } catch (e) {
        console.error(e);
      }
      if (typeof got === 'number') got = list[got];
      else if (typeof got === 'function') {
        const move = got;
        got = { play: () => perform(move, null, false, ticket) };
      } else if (got instanceof Element) got = list.find((o) => o.el === got);
      else if (got && typeof got.play !== 'function') got = null;
    }
    return got || pickByLevel(list, level);
  }
  board.addEventListener('pointerup', () => (touched = true), { signal });
  score.textContent = '';
  const result = resultBox();
  result.hidden = true;
  result.textContent = '';
  delete result.dataset.outcome;
  const metaText = result.querySelector(':scope > .result-text');
  if (metaText) {
    delete metaText.dataset.meta;
    delete metaText.dataset.record;
  }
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
