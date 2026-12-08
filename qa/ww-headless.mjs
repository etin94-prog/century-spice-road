// A node harness for the world tables: a small stand-in DOM, virtual timers and the real
// ww-core.js runtime, so a game module can be played to the end without a browser.
// Nothing is drawn; only structure, classes, text and the buttons' actions exist.
//   const t = await table(13, { level: 'hard', opts: { 'ludo-seats': 4 }, duo: false });
//   t.ui (runTable's ui), t.buttons(), t.click(el), t.tick() (run the next timer), t.q(sel), t.qa(sel)
//   t.play(pick) plays until the game ends: pick(buttons, t) chooses the human's tap.
const timers = [];
let clock = 0,
  serial = 0;
globalThis.setTimeout = (fn, ms = 0) => {
  timers.push({ id: ++serial, at: clock + Math.max(0, Number(ms) || 0), fn });
  return serial;
};
globalThis.clearTimeout = (id) => {
  const k = timers.findIndex((t) => t.id === id);
  if (k >= 0) timers.splice(k, 1);
};
globalThis.requestAnimationFrame = (fn) => globalThis.setTimeout(fn, 16);
globalThis.cancelAnimationFrame = globalThis.clearTimeout;
export function tick() {
  if (!timers.length) return false;
  let k = 0;
  for (let i = 1; i < timers.length; i++) if (timers[i].at < timers[k].at) k = i;
  const [t] = timers.splice(k, 1);
  clock = Math.max(clock, t.at);
  t.fn();
  return true;
}
// ---- selectors: tag, #id, .class, [attr], [attr="v"], :not(), :is(), :enabled, :disabled, :scope,
// :empty, with descendant and child combinators and comma lists.
function splitTop(text, sep) {
  const parts = [];
  let depth = 0,
    at = 0,
    quote = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (!depth && c === sep) {
      parts.push(text.slice(at, i));
      at = i + 1;
    }
  }
  parts.push(text.slice(at));
  return parts;
}
const parsed = new Map();
function parse(selector) {
  if (parsed.has(selector)) return parsed.get(selector);
  const list = splitTop(selector, ',').map((one) => {
    const steps = [];
    let s = one.trim(),
      comb = ' ';
    while (s) {
      const m = /^\s*>\s*/.exec(s) || /^\s+/.exec(s);
      if (m) {
        comb = m[0].includes('>') ? '>' : ' ';
        s = s.slice(m[0].length);
        continue;
      }
      const tests = [];
      let any = false;
      while (s && !/^[\s>]/.test(s)) {
        let x;
        if ((x = /^\*/.exec(s))) tests.push(() => true);
        else if ((x = /^[a-zA-Z][\w-]*/.exec(s))) {
          const tag = x[0].toUpperCase();
          tests.push((el) => el.tagName === tag);
        } else if ((x = /^#([\w-]+)/.exec(s))) {
          const id = x[1];
          tests.push((el) => el.id === id);
        } else if ((x = /^\.([\w-]+)/.exec(s))) {
          const cls = x[1];
          tests.push((el) => el.classList.contains(cls));
        } else if ((x = /^\[([\w-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/.exec(s))) {
          const name = x[1],
            value = x[2] ?? x[3] ?? x[4];
          tests.push((el) => (value === undefined ? el.hasAttribute(name) : el.getAttribute(name) === value));
        } else if ((x = /^:(not|is|where)\(/.exec(s))) {
          let depth = 1,
            i = x[0].length;
          for (; i < s.length && depth; i++) depth += s[i] === '(' ? 1 : s[i] === ')' ? -1 : 0;
          const inner = s.slice(x[0].length, i - 1),
            not = x[1] === 'not';
          tests.push((el, scope) => matches(el, inner, scope) !== not);
          x = [s.slice(0, i)];
        } else if ((x = /^:scope/.exec(s))) tests.push((el, scope) => el === scope);
        else if ((x = /^:enabled/.exec(s))) tests.push((el) => el.tagName === 'BUTTON' && !el.disabled);
        else if ((x = /^:disabled/.exec(s))) tests.push((el) => el.tagName === 'BUTTON' && !!el.disabled);
        else if ((x = /^:empty/.exec(s))) tests.push((el) => !el.children.length && !el.ownText);
        else if ((x = /^::?[\w-]+(\([^)]*\))?/.exec(s))) tests.push(() => false);
        else throw Error('Unsupported selector: ' + selector);
        s = s.slice(x[0].length);
        any = true;
      }
      if (any) steps.push({ comb, tests });
      comb = ' ';
    }
    return steps;
  });
  parsed.set(selector, list);
  return list;
}
function matchSteps(el, steps, k, scope) {
  const step = steps[k];
  if (!el || !step.tests.every((t) => t(el, scope))) return false;
  if (!k) return true;
  if (step.comb === '>') return matchSteps(el.parentElement, steps, k - 1, scope);
  for (let up = el.parentElement; up; up = up.parentElement) if (matchSteps(up, steps, k - 1, scope)) return true;
  return false;
}
function matches(el, selector, scope) {
  return parse(selector).some((steps) => steps.length && matchSteps(el, steps, steps.length - 1, scope));
}
// ---- nodes
class Node {
  get textContent() {
    return this.ownText + this.children.map((c) => c.textContent).join('');
  }
  set textContent(v) {
    for (const c of this.children) c.parentElement = null;
    this.children = [];
    this.ownText = v == null ? '' : String(v);
  }
}
class NodeList extends Array {}
class ClassList {
  constructor(el) {
    this.el = el;
  }
  get list() {
    return this.el.className.split(/\s+/).filter(Boolean);
  }
  contains(c) {
    return this.list.includes(c);
  }
  add(...cs) {
    const now = this.list;
    for (const c of cs) if (c && !now.includes(c)) now.push(c);
    this.el.className = now.join(' ');
  }
  remove(...cs) {
    this.el.className = this.list.filter((c) => !cs.includes(c)).join(' ');
  }
  toggle(c, on = !this.contains(c)) {
    on ? this.add(c) : this.remove(c);
    return on;
  }
  [Symbol.iterator]() {
    return this.list[Symbol.iterator]();
  }
}
function styleBag() {
  const props = {};
  return new Proxy(
    {
      setProperty: (k, v) => void (props[k] = String(v)),
      removeProperty: (k) => void delete props[k],
      getPropertyValue: (k) => props[k] ?? '',
    },
    { get: (t, k) => (k in t ? t[k] : props[k] ?? ''), set: (t, k, v) => ((props[k] = v), true) },
  );
}
class Element extends Node {
  constructor(tag) {
    super();
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.parentElement = null;
    this.ownText = '';
    this.className = '';
    this.classList = new ClassList(this);
    this.attrs = {};
    this.style = styleBag();
    this.listeners = [];
    this.disabled = false;
    this.hidden = false;
    this.onclick = null;
    const el = this;
    this.dataset = new Proxy({}, {
      set: (t, k, v) => ((t[k] = String(v)), true),
      deleteProperty: (t, k) => (delete t[k], true),
    });
    this.offsetWidth = this.offsetHeight = this.offsetLeft = this.offsetTop = 0;
    this.clientWidth = this.clientHeight = this.clientLeft = this.clientTop = 0;
    this.scrollWidth = this.scrollLeft = this.scrollTop = 0;
    this.offsetParent = null;
    void el;
  }
  get id() {
    return this.attrs.id || '';
  }
  set id(v) {
    this.attrs.id = v;
  }
  get parentNode() {
    return this.parentElement;
  }
  get isConnected() {
    let at = this;
    while (at.parentElement) at = at.parentElement;
    return at === root;
  }
  get firstElementChild() {
    return this.children[0] || null;
  }
  get lastElementChild() {
    return this.children.at(-1) || null;
  }
  get lastChild() {
    return this.children.at(-1) || null;
  }
  get firstChild() {
    return this.children[0] || null;
  }
  get childElementCount() {
    return this.children.length;
  }
  get nextElementSibling() {
    const list = this.parentElement?.children;
    return (list && list[list.indexOf(this) + 1]) || null;
  }
  get previousElementSibling() {
    const list = this.parentElement?.children;
    return (list && list[list.indexOf(this) - 1]) || null;
  }
  get innerHTML() {
    return '';
  }
  set innerHTML(v) {
    this.textContent = '';
  }
  get innerText() {
    return this.textContent;
  }
  attrName(k) {
    return k.startsWith('data-') ? null : k;
  }
  setAttribute(k, v) {
    if (k === 'class') this.className = String(v);
    else if (k.startsWith('data-')) this.dataset[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = v;
    else if (k === 'disabled') this.disabled = true;
    else if (k === 'hidden') this.hidden = true;
    else this.attrs[k] = String(v);
  }
  getAttribute(k) {
    if (k === 'class') return this.className;
    if (k.startsWith('data-')) return this.dataset[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] ?? null;
    if (k === 'disabled') return this.disabled ? '' : null;
    if (k === 'hidden') return this.hidden ? '' : null;
    return this.attrs[k] ?? null;
  }
  hasAttribute(k) {
    return this.getAttribute(k) !== null;
  }
  removeAttribute(k) {
    if (k.startsWith('data-')) delete this.dataset[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())];
    else if (k === 'disabled') this.disabled = false;
    else if (k === 'hidden') this.hidden = false;
    else delete this.attrs[k];
  }
  adopt(nodes) {
    const out = [];
    for (const n of nodes) {
      if (n == null) continue;
      if (n instanceof Element) {
        n.remove();
        n.parentElement = this;
        out.push(n);
      } else if (!this.children.length && !out.length) this.ownText += String(n);
    }
    return out;
  }
  append(...nodes) {
    this.children.push(...this.adopt(nodes));
  }
  appendChild(n) {
    this.append(n);
    return n;
  }
  prepend(...nodes) {
    this.children.unshift(...this.adopt(nodes));
  }
  before(...nodes) {
    const p = this.parentElement;
    if (!p) return;
    const list = p.adopt(nodes);
    p.children.splice(p.children.indexOf(this), 0, ...list);
  }
  after(...nodes) {
    const p = this.parentElement;
    if (!p) return;
    const list = p.adopt(nodes);
    p.children.splice(p.children.indexOf(this) + 1, 0, ...list);
  }
  insertBefore(n, ref) {
    if (!ref) return this.appendChild(n);
    ref.before(n);
    return n;
  }
  replaceChildren(...nodes) {
    for (const c of this.children) c.parentElement = null;
    this.children = [];
    this.ownText = '';
    this.append(...nodes);
  }
  replaceWith(n) {
    const p = this.parentElement;
    if (!p) return;
    const k = p.children.indexOf(this);
    n.remove?.();
    p.children[p.children.indexOf(this)] = n;
    n.parentElement = p;
    this.parentElement = null;
    void k;
  }
  remove() {
    const p = this.parentElement;
    if (!p) return;
    p.children.splice(p.children.indexOf(this), 1);
    this.parentElement = null;
  }
  removeChild(n) {
    n.remove();
    return n;
  }
  contains(n) {
    for (let at = n; at; at = at.parentElement) if (at === this) return true;
    return false;
  }
  matches(sel) {
    return matches(this, sel, this);
  }
  closest(sel) {
    for (let at = this; at; at = at.parentElement) if (matches(at, sel, this)) return at;
    return null;
  }
  querySelectorAll(sel) {
    const out = new NodeList();
    const walk = (el) => {
      for (const c of el.children) {
        if (matches(c, sel, this)) out.push(c);
        walk(c);
      }
    };
    walk(this);
    return out;
  }
  querySelector(sel) {
    return this.querySelectorAll(sel)[0] || null;
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 };
  }
  addEventListener(type, fn, opts) {
    const o = typeof opts === 'object' && opts ? opts : { capture: !!opts };
    const entry = { type, fn, capture: !!o.capture, once: !!o.once };
    this.listeners.push(entry);
    o.signal?.addEventListener('abort', () => this.removeEventListener(type, fn), { once: true });
  }
  removeEventListener(type, fn) {
    this.listeners = this.listeners.filter((l) => l.type !== type || l.fn !== fn);
  }
  dispatch(type, init = {}) {
    let stopped = false,
      halted = false;
    const e = {
      type, target: this, detail: 0, isTrusted: false, isPrimary: true, pointerId: 1, clientX: 0, clientY: 0, pointerType: 'mouse', ...init,
      stopPropagation: () => (stopped = true),
      stopImmediatePropagation: () => (stopped = halted = true),
      preventDefault() {},
    };
    const path = [];
    for (let at = this; at; at = at.parentElement) path.push(at);
    const fire = (el, capture) => {
      for (const l of el.listeners.slice()) {
        if (halted || l.type !== type || l.capture !== capture) continue;
        if (l.once) el.removeEventListener(type, l.fn);
        e.currentTarget = el;
        l.fn(e);
      }
    };
    for (const el of path.slice().reverse()) {
      if (stopped) return e;
      fire(el, true);
    }
    for (const el of path) {
      if (stopped) return e;
      if (type === 'click' && el.onclick && !(el.disabled && el === this)) el.onclick(e);
      if (!halted) fire(el, false);
    }
    return e;
  }
  click() {
    if (this.disabled) return;
    this.dispatch('click');
  }
  focus() {}
  blur() {}
  scrollTo() {}
  scrollBy() {}
  scrollIntoView() {}
  setPointerCapture() {}
  releasePointerCapture() {}
  hasPointerCapture() {
    return false;
  }
  getContext() {
    return new Proxy({}, { get: () => () => {} });
  }
  toDataURL() {
    return '';
  }
  showModal() {}
  close() {}
}
const make = (tag, id, parent) => {
  const el = new Element(tag);
  if (id) el.id = id;
  parent?.append(el);
  return el;
};
const root = make('html');
const body = make('body', '', root),
  main = make('main', '', body);
make('header', '', main);
const railEl = make('div', '', main);
railEl.className = 'rail';
for (const [tag, id] of [['div', 'surface'], ['p', 'status'], ['p', 'score'], ['div', 'result'], ['button', 'wwUndo'], ['button', 'wwHint'], ['button', 'boardZoom']]) make(tag, id, main);
const storage = new Map();
Object.assign(globalThis, {
  Node,
  Element,
  HTMLElement: Element,
  NodeList,
  document: {
    documentElement: root,
    body,
    createElement: (tag) => new Element(tag),
    createElementNS: (_, tag) => new Element(tag),
    createDocumentFragment: () => new Element('fragment'),
    querySelector: (sel) => (root.matches(sel) ? root : root.querySelector(sel)),
    querySelectorAll: (sel) => root.querySelectorAll(sel),
    getElementById: (id) => root.querySelector('#' + id),
    addEventListener() {},
    removeEventListener() {},
    elementFromPoint: () => null,
    activeElement: null,
    hidden: false,
  },
  localStorage: {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => void storage.set(k, String(v)),
    removeItem: (k) => void storage.delete(k),
    clear: () => storage.clear(),
  },
  addEventListener() {},
  removeEventListener() {},
  getComputedStyle: () => new Proxy({}, { get: (_, k) => (k === 'position' ? 'static' : k === 'fontSize' ? '16px' : '0') }),
});
globalThis.window = globalThis;
// cards.js draws the printed card faces in the page; here a card is only its name.
globalThis.card ??= (c) => String(c);
const core = await import('../dist/ww-core.js');
const files = [['boards', [1, 2, 3, 4, 5, 7, 10, 15]], ['paths', [6, 8, 9, 11, 12]], ['races', [13, 14]], ['chess', [16]], ['kings', [17, 18]], ['east', [19]], ['cards', [21, 24, 25, 26, 27, 28, 29, 30]], ['puzzles', [47, 48, 49, 50, 51]]];
export { core, storage, root };
export const surface = () => root.querySelector('#surface');
export const q = (sel) => root.querySelector(sel);
export const qa = (sel) => [...root.querySelectorAll(sel)];
let running = null;
// opts: values of ww-opt-* settings; keep: leave localStorage as it is (resume tests);
// wrap(ui) -> what the module's start() receives instead of the table's ui (ww-ai-ladder.mjs).
export async function table(id, { level = 'normal', opts = {}, duo = false, keep = false, wrap = null } = {}) {
  running?.abort();
  timers.length = 0;
  if (!keep) storage.clear();
  core.setLevel(id, level);
  for (const [k, v] of Object.entries(opts)) storage.set('ww-opt-' + k, JSON.stringify(v));
  if (duo) core.setDuo?.(id, true);
  const file = files.find(([, ids]) => ids.includes(id));
  if (!file) throw Error('No headless module for game ' + id);
  await import('../dist/ww-' + file[0] + '.js');
  running = new AbortController();
  const def = core.games.get(id);
  const ui = core.runTable(wrap ? { ...def, start: (real) => def.start(wrap(real)) } : def, running.signal);
  const t = {
    ui,
    tick,
    q,
    qa,
    // What a finger could press now: the live buttons of the table.
    buttons: (sel = 'button') => qa('#surface ' + sel).filter((b) => b.tagName === 'BUTTON' && !b.disabled && b.onclick),
    click: (el) => el.click(),
    status: () => q('#status').textContent,
    score: () => q('#score').textContent,
    result: () => q('#result').textContent,
    // Play to the end. pick(buttons, t) -> the button the person at the table presses (default: any).
    // The opponents move when their timers fire. Returns the number of presses.
    play(pick = (list) => list[Math.floor(Math.random() * list.length)], limit = 20000) {
      let presses = 0;
      for (let n = 0; n < limit && !ui.ended; n++) {
        const list = t.buttons();
        if (list.length) {
          const b = pick(list, t);
          if (b) {
            b.click();
            presses++;
            continue;
          }
        }
        if (!tick()) throw Error('Game ' + id + ' stalled: no live button and no timer · ' + t.status());
      }
      if (!ui.ended) throw Error('Game ' + id + ' did not end within ' + limit + ' steps · ' + t.status());
      return presses;
    },
  };
  return t;
}
