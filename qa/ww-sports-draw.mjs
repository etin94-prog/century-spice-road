// Node check of the sport tables' drawing (games 31-46), without a browser.
//   node qa/ww-sports-draw.mjs
// The real modules run on the stand-in DOM of ww-headless.mjs with a recording 2D context:
// - every game draws for several hundred frames through taps, drags and its own keys, in the wide
//   view, the portrait-phone view and with reduced motion, with artwork missing and loaded;
// - no NaN / undefined / infinite number and no broken colour or font may reach the context;
// - static layers are painted once and reused on later frames; the bitmap follows the pixel density
//   while the table transform keeps the game's own coordinates.
import assert from 'node:assert/strict';
import { core, q, qa } from './ww-headless.mjs';

// ---- environment the sport modules expect
const flags = { portrait: false, calm: false, art: false, turned: false };
// a field the page shows a quarter turn (ww-fit-arcade.css) reports it through its computed style
const computed = globalThis.getComputedStyle;
globalThis.getComputedStyle = (el) => (flags.turned && el?.tagName === 'CANVAS' ? { rotate: '-90deg' } : computed(el));
globalThis.matchMedia = (query) => ({
  get matches() {
    if (/reduced-motion/.test(query)) return flags.calm;
    if (/portrait/.test(query)) return flags.portrait;
    return false;
  },
  addEventListener() {},
  removeEventListener() {},
});
globalThis.Image = class {
  get complete() {
    return flags.art;
  }
  get naturalWidth() {
    return flags.art ? 64 : 0;
  }
  get width() {
    return 64;
  }
  get height() {
    return 48;
  }
};
// frames run on a virtual clock
let queue = [],
  now = 0;
globalThis.requestAnimationFrame = (fn) => (queue.push(fn), queue.length);
globalThis.cancelAnimationFrame = () => {};
const pending = [];
globalThis.setTimeout = (fn) => (pending.push(fn), pending.length);
globalThis.clearTimeout = () => {};
function frames(n) {
  while (n--) {
    // a resting table (game.quiet) waits on a timer for its next frame
    if (!queue.length) for (const fn of pending.splice(0)) fn();
    const batch = queue;
    queue = [];
    now += 1000 / 60;
    for (const fn of batch) fn(now);
  }
}

// ---- recording context
const problems = [];
let where = '';
const note = (text) => problems.length < 40 && problems.push(where + ': ' + text);
const colour = /^(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*[\d.]+\s*)?\)|transparent|[a-z]+)$/i;
const numeric = {
  arc: 5, ellipse: 7, moveTo: 2, lineTo: 2, bezierCurveTo: 6, quadraticCurveTo: 4, rect: 4, fillRect: 4, strokeRect: 4,
  clearRect: 4, translate: 2, scale: 2, rotate: 1, setTransform: 6, transform: 6, roundRect: 4,
  createLinearGradient: 4, createRadialGradient: 6,
};
const stats = { calls: 0, images: 0 };
class Context {
  constructor(canvas) {
    this.canvas = canvas;
    this.m = [1, 0, 0, 1, 0, 0];
    this.stack = [];
    this.state = { globalAlpha: 1, lineWidth: 1, fillStyle: '#000', strokeStyle: '#000', font: '10px sans-serif' };
  }
  check(name, args) {
    stats.calls++;
    const n = numeric[name] ?? 0;
    for (let i = 0; i < n; i++)
      if (typeof args[i] !== 'number' || !Number.isFinite(args[i])) return note(name + '(' + [...args].map(String).join(', ') + ')');
    if ((name === 'arc' || name === 'ellipse') && (args[2] < 0 || (name === 'ellipse' && args[3] < 0))) note(name + ' negative radius ' + args[2] + ' ' + args[3]);
  }
  save() {
    this.stack.push([this.m.slice(), { ...this.state }]);
  }
  restore() {
    const top = this.stack.pop();
    if (top) [this.m, this.state] = top;
  }
  setTransform(a, b, c, d, e, f) {
    this.check('setTransform', arguments);
    this.m = [a, b, c, d, e, f];
  }
  transform(a, b, c, d, e, f) {
    this.check('transform', arguments);
    const [A, B, C, D, E, F] = this.m;
    this.m = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F];
  }
  translate(x, y) {
    this.transform(1, 0, 0, 1, x, y);
  }
  scale(x, y) {
    this.transform(x, 0, 0, y, 0, 0);
  }
  rotate(t) {
    this.check('rotate', arguments);
    this.transform(Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0);
  }
  getTransform() {
    const [a, b, c, d, e, f] = this.m;
    return { a, b, c, d, e, f };
  }
  createLinearGradient() {
    this.check('createLinearGradient', arguments);
    return gradient();
  }
  createRadialGradient(x, y, r, xx, yy, rr) {
    this.check('createRadialGradient', arguments);
    if (r < 0 || rr < 0) note('radial gradient with a negative radius');
    return gradient();
  }
  createPattern(image) {
    if (!image) note('createPattern without an image');
    return { pattern: true };
  }
  measureText(text) {
    return { width: String(text).length * 7 };
  }
  setLineDash(list) {
    if (!Array.isArray(list) || list.some((v) => !Number.isFinite(v))) note('setLineDash ' + list);
  }
  drawImage(image, ...rest) {
    stats.calls++;
    stats.images++;
    if (!image || typeof image !== 'object') note('drawImage without an image');
    if (![2, 4, 8].includes(rest.length) || rest.some((v) => typeof v !== 'number' || !Number.isFinite(v)))
      note('drawImage(' + rest.map(String).join(', ') + ')');
  }
  fillText(text, x, y) {
    stats.calls++;
    if (text == null || /undefined|NaN/.test(String(text))) note('fillText text ' + text);
    if (!Number.isFinite(x) || !Number.isFinite(y)) note('fillText at ' + x + ', ' + y);
  }
}
for (const name of ['arc', 'ellipse', 'moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'rect', 'fillRect', 'strokeRect', 'clearRect', 'roundRect'])
  Context.prototype[name] = function () {
    this.check(name, arguments);
  };
for (const name of ['beginPath', 'closePath', 'fill', 'stroke', 'clip', 'strokeText'])
  Context.prototype[name] = function () {
    stats.calls++;
  };
for (const name of ['fillStyle', 'strokeStyle', 'shadowColor'])
  Object.defineProperty(Context.prototype, name, {
    get() {
      return this.state[name];
    },
    set(v) {
      if (typeof v === 'string' ? !colour.test(v) : !v || typeof v !== 'object') note(name + ' = ' + String(v));
      this.state[name] = v;
    },
  });
for (const name of ['globalAlpha', 'lineWidth', 'shadowBlur', 'shadowOffsetX', 'shadowOffsetY', 'lineDashOffset'])
  Object.defineProperty(Context.prototype, name, {
    get() {
      return this.state[name] ?? 0;
    },
    set(v) {
      if (typeof v !== 'number' || !Number.isFinite(v)) note(name + ' = ' + String(v));
      this.state[name] = v;
    },
  });
Object.defineProperty(Context.prototype, 'font', {
  get() {
    return this.state.font;
  },
  set(v) {
    if (/NaN|undefined|Infinity/.test(String(v))) note('font = ' + v);
    this.state.font = v;
  },
});
function gradient() {
  return {
    gradient: true,
    addColorStop(at, c) {
      if (!(at >= 0 && at <= 1)) note('addColorStop offset ' + at);
      if (typeof c !== 'string' || !colour.test(c)) note('addColorStop colour ' + c);
    },
  };
}
const contexts = new WeakMap();
Element.prototype.getContext = function () {
  if (!contexts.has(this)) contexts.set(this, new Context(this));
  return contexts.get(this);
};
// the arcade tables build their scoreboards from markup
Object.defineProperty(Element.prototype, 'innerHTML', {
  configurable: true,
  get() {
    return '';
  },
  set(html) {
    this.replaceChildren();
    const open = [this];
    for (const [, close, tag, attrs, text] of String(html).matchAll(/<(\/)?([a-z0-9]+)([^>]*)>|([^<]+)/gi)) {
      if (text !== undefined) open.at(-1).append(text);
      else if (close) open.length > 1 && open.pop();
      else {
        const el = document.createElement(tag);
        for (const [, k, v] of attrs.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) {
          if (k === 'class') el.className = v;
          else if (k === 'hidden') el.hidden = true;
          else el.setAttribute(k, v ?? '');
        }
        open.at(-1).append(el);
        open.push(el);
      }
    }
  },
});

const studio = await import('../dist/ww-studio.js');
await import('../dist/ww-precision.js');
await import('../dist/ww-arcade.js');
const { kit } = studio;
assert.ok(kit, 'the studio exports its drawing kit');

const ids = Array.from({ length: 16 }, (_, i) => 31 + i);
// the canvas of the table on screen, laid out like a 600 x 360 CSS box at the origin
function layout(canvas, width = 600) {
  const height = (width * canvas.height) / canvas.width || width * 0.6;
  Object.assign(canvas, { clientWidth: width, clientHeight: height, offsetWidth: width, offsetHeight: height, clientLeft: 0, clientTop: 0 });
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0, right: width, bottom: height, width, height, x: 0, y: 0 });
  canvas.setPointerCapture = () => {};
  return { width, height };
}
const event = (box, x, y) => ({ clientX: x * box.width, clientY: y * box.height, pointerId: 1, isPrimary: true });
function gesture(canvas, box, from, to = from, steps = 0) {
  canvas.onpointerdown?.(event(box, ...from));
  canvas.dispatch('pointerdown', event(box, ...from));
  for (let i = 1; i <= steps; i++) {
    const at = [from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps];
    canvas.onpointermove?.(event(box, ...at));
    canvas.dispatch('pointermove', event(box, ...at));
    frames(1);
  }
  canvas.onpointerup?.(event(box, ...to));
  canvas.dispatch('pointerup', event(box, ...to));
}
function start(id) {
  queue = [];
  const stop = new AbortController();
  core.runTable(core.games.get(id), stop.signal);
  const canvas = q('#surface canvas');
  assert.ok(canvas, id + ': the table has a canvas');
  return { canvas, stop, box: layout(canvas) };
}
// One game through a script of idle frames, touches and its own keys.
function play(id, tag) {
  where = id + ' ' + tag;
  const t = start(id);
  const { canvas, box } = t;
  try {
    frames(4);
    gesture(canvas, box, [0.55, 0.4]);
    frames(40);
    gesture(canvas, box, [0.5, 0.86], [0.52, 0.42], 8);
    frames(90);
    for (let round = 0; round < 3; round++)
      for (const key of qa('#surface .studio-key')) {
        if (key.disabled || key.hidden) continue;
        key.dispatch('pointerdown');
        key.click();
        frames(24);
        key.dispatch('pointerup');
        gesture(canvas, box, [0.3 + 0.2 * round, 0.35 + 0.1 * round]);
        frames(36);
      }
    gesture(canvas, box, [0.2, 0.7], [0.75, 0.3], 6);
    frames(240);
    for (const fn of pending.splice(0)) {
      try {
        fn();
      } catch {}
    }
    frames(30);
  } finally {
    t.stop.abort();
  }
}

// the recorder itself: a bad number, colour or font is caught
{
  where = 'self-check';
  const g = document.createElement('canvas').getContext('2d');
  g.arc(1, NaN, 3, 0, 7);
  g.fillStyle = '#12345';
  g.lineWidth = undefined;
  g.font = '700 NaNpx system-ui';
  g.drawImage({}, 1, 2, Infinity, 4);
  g.createLinearGradient(0, 0, 1, 1).addColorStop(2, '#fff');
  assert.equal(problems.length, 6, 'the recording context reports bad values');
  problems.length = 0;
}
// ---- 1. every game, every view, artwork missing and loaded
let total = 0;
for (const [tag, set] of [
  ['wide', {}],
  ['wide+art', { art: true }],
  ['phone', { portrait: true }],
  ['phone+art', { portrait: true, art: true }],
  ['calm', { calm: true }],
  ['turned', { portrait: true, turned: true }],
  ['turned+art', { portrait: true, turned: true, art: true }],
]) {
  Object.assign(flags, { portrait: false, calm: false, art: false, turned: false }, set);
  for (const id of ids) {
    const before = stats.calls;
    play(id, tag);
    if (tag === 'phone') {
      // the portrait views keep their own bitmaps through the studio's size()
      const want = { 31: [540, 900], 32: [540, 900], 33: [540, 608], 34: [540, 540], 35: [540, 540], 38: [540, 675], 36: [900, 1080], 46: [900, 1080] }[id] || [900, 540];
      const canvas = q('#surface canvas');
      // (the 600 px wide test layout makes a 540 px bitmap one quarter step denser)
      const dense = want[0] < 600 ? 1.25 : 1;
      assert.deepEqual([canvas.width, canvas.height], [Math.round(want[0] * dense), Math.round(want[1] * dense)], id + ': portrait bitmap');
    }
    assert.ok(stats.calls - before > 2000, id + ' ' + tag + ': the table drew (' + (stats.calls - before) + ' calls)');
    total += stats.calls - before;
  }
}
assert.deepEqual(problems, [], 'only finite numbers and valid paint reach the context');

// ---- 2. static layers are painted once, then reused
Object.assign(flags, { portrait: false, calm: false, art: true, turned: false });
const layered = [];
for (const id of ids) {
  where = id + ' cache';
  const t = start(id);
  frames(12);
  const painted = kit.painted,
    reused = kit.reused,
    sprites = kit.sprites;
  frames(120);
  t.stop.abort();
  assert.equal(kit.painted, painted, id + ': no layer is painted again on an idle table');
  assert.equal(kit.sprites, sprites, id + ': no sprite is built again on an idle table');
  if (kit.reused - reused >= 120) layered.push(id);
  else assert.equal(kit.reused, reused, id + ': a layer is stamped every frame or not at all');
}
assert.deepEqual(layered, ids, 'every sport table keeps its static background in a cached layer');
// artwork still loading: the layer is refreshed twice a second at most, never every frame
flags.art = false;
for (const id of ids) {
  const t = start(id);
  frames(12);
  const painted = kit.painted;
  frames(120);
  t.stop.abort();
  assert.ok(kit.painted - painted <= 10, id + ': a layer waiting for artwork repaints at most twice a second (' + (kit.painted - painted) + ')');
}

// ---- 3. pixel density: a denser bitmap, the same table coordinates
flags.art = true;
for (const [ratio, css, expect] of [[1, 600, 1], [2, 600, 1.5], [3, 900, 2], [2, 300, 1]]) {
  globalThis.devicePixelRatio = ratio;
  const t = start(33);
  layout(t.canvas, css);
  frames(3);
  const g = t.canvas.getContext('2d');
  assert.equal(t.canvas.width, 900 * expect, 'bitmap width at ratio ' + ratio + ' and ' + css + ' CSS px');
  assert.equal(t.canvas.height, 540 * expect);
  let seen = null;
  const original = g.setTransform;
  g.setTransform = function (a, b, c, d, e, f) {
    if (a !== 1 && !seen) seen = [a, b, c, d, e, f];
    return original.apply(this, arguments);
  };
  frames(2);
  g.setTransform = original;
  assert.deepEqual(seen, [1.5 * expect, 0, 0, 1.5 * expect, 0, 0], 'table transform at density ' + expect);
  t.stop.abort();
}
delete globalThis.devicePixelRatio;
assert.deepEqual(problems, []);

console.log('sport tables: 16 games x 7 states drew ' + total + ' context calls without a bad value; ' +
  layered.length + '/16 keep a cached static layer; density 1, 1.5 and 2 verified');
