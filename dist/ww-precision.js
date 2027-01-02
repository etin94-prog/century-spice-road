import { miniature, material } from './ww-scenery.js';
import { range, random, buzz } from './ww-core.js';
import {
  sport,
  ball,
  shoot,
  bounds,
  advance,
  collide,
  dist,
  circle,
  line,
  label,
  surface,
  clamp,
} from './ww-studio.js';
import * as studio from './ww-studio.js';
import { wwTv } from './ww-tv.mjs?v=6';
// The studio's lighting kit. A studio cached from before the kit has none of it: the tables
// then fall back to flat paint and draw their static parts every frame.
const none = () => false,
  { sphere = none, shadow = none, vignette = none, texture = none, bevel = none } = studio,
  gradient = studio.gradient || ((g, key, build) => build()),
  stamp =
    studio.stamp ||
    ((g, key, x, y, w, h, paint, turn = 0) => {
      g.save();
      g.translate(x, y);
      if (turn) g.rotate(turn);
      g.translate(-w / 2, -h / 2);
      paint(g, w, h);
      g.restore();
      return false;
    }),
  // still(a, g, name, paint, x, y, w, h): a static layer, cached by the studio when it can
  still = (a, g, name, paint, ...box) => {
    if (a.layer) return a.layer(name, paint, ...box);
    g.save();
    paint(g);
    g.restore();
  };
const cream = '#fff0cc',
  blue = '#349eab',
  red = '#d36247',
  gold = '#f3cf7a';
// Table sounds the shared palette lacks.
if (typeof cardAudio !== 'undefined' && cardAudio.define) {
  // golf: the ball lands on turf, or thumps into a bunker; a wedge blasts sand; the cup lip rattles
  cardAudio.define('pv-turf', { use: 'thud', pitch: -7, gain: 0.55 });
  cardAudio.define('pv-sand', { gain: 1, layers: [{ src: 'noise', cut: 1100, cutTo: 450, dur: 0.2, gain: 0.2, q: 0.6, a: 0.005 }, { f: 210, to: 130, dur: 0.07, gain: 0.12 }] });
  cardAudio.define('pv-wedge', { gain: 1, layers: [{ src: 'noise', cut: 1500, cutTo: 600, dur: 0.26, gain: 0.22, q: 0.6, a: 0.004 }, { f: 620, to: 320, dur: 0.05, gain: 0.14 }] });
  cardAudio.define('pv-lip', { use: 'tink', pitch: -4, gain: 0.7 });
  // carrom: a fingernail flick on the striker, wooden coins, the wooden frame, the net pocket
  cardAudio.define('pv-flick', { gain: 1, layers: [{ src: 'noise', cut: 4200, dur: 0.006, gain: 0.2, filter: 'highpass' }, { f: 1500, to: 1100, dur: 0.02, gain: 0.12 }, { f: 430, to: 300, dur: 0.05, gain: 0.15 }] });
  cardAudio.define('pv-coin', { use: 'clack', pitch: 3, gain: 0.85 });
  cardAudio.define('pv-frame', { use: 'knock', pitch: -4, gain: 0.85 });
  cardAudio.define('pv-net', { use: 'pocket', pitch: 4, gain: 0.85 });
  // billiards: the cue ball set down by hand
  cardAudio.define('pv-set', { use: 'ball', pitch: -9, gain: 0.45 });
  // bowling: the ball set down on the lane, pins knocking pins, the gutter, the pinsetter
  cardAudio.define('pv-release', { gain: 1, layers: [{ f: 120, to: 55, dur: 0.16, gain: 0.28 }, { src: 'noise', cut: 380, dur: 0.07, gain: 0.2, filter: 'lowpass' }] });
  cardAudio.define('pv-clatter', { use: 'knock', pitch: 8, gain: 0.6 });
  cardAudio.define('pv-gutter', { use: 'thud', pitch: -9, gain: 0.8 });
  cardAudio.define('pv-rack', { use: 'clack', pitch: -4, gain: 0.45 });
  // darts: a dart that misses the board and hits the cabinet
  cardAudio.define('pv-wall', { use: 'thud', pitch: -3, gain: 0.7 });
  // darts: a held breath (a soft inhale)
  cardAudio.define('pv-breath', { gain: 1, layers: [{ src: 'noise', cut: 700, cutTo: 1300, dur: 0.32, a: 0.12, gain: 0.07, filter: 'lowpass' }] });
  // bowling: the ball's spin bites into the lane at the break point
  cardAudio.define('pv-hook', { use: 'roll', pitch: 4, gain: 0.5 });
}

/* ---------------------------------------------------------------------------------------------
   Phone table helpers. Game geometry always stays in the 600x360 table space; only the view
   changes. On a portrait phone a long table turns a quarter (the shot travels up the screen) and
   a round target is cropped to a square, so the play area is about 1.5x larger than the 5:3 strip.
   Landscape, wide screens and the rotated 가로 view keep the original view.
   --------------------------------------------------------------------------------------------- */
const root = document.documentElement,
  phone = matchMedia('(orientation: portrait) and (max-width: 699px)'),
  calm = matchMedia('(prefers-reduced-motion: reduce)');
const views = {
  // matrix maps table units to bitmap pixels; down/right are table vectors that point down/right on screen;
  // span is the drawn space (the keyboard aim stays inside it)
  wide: { size: [900, 540], m: [1.5, 0, 0, 1.5, 0, 0], down: [0, 1], right: [1, 0], span: [600, 360] },
  turn: { size: [540, 900], m: [0, -1.5, 1.5, 0, 0, 900], down: [-1, 0], right: [0, 1], span: [600, 360] },
  square: { size: [540, 540], m: [1.5, 0, 0, 1.5, -180, 0], down: [0, 1], right: [1, 0], span: [600, 360] },
  // bowling seen from the foul line, cropped to the lane (x 140..460 of the 600 x 360 picture), 8:9
  alley: { size: [540, 608], m: [1.6875, 0, 0, 1.6875, -236.25, 0], down: [0, 1], right: [1, 0], span: [600, 360] },
  // curling on a tall 600 x 750 picture with its own camera, 4:5
  rink: { size: [540, 675], m: [0.9, 0, 0, 0.9, 0, 0], down: [0, 1], right: [1, 0], span: [600, 750] },
};

// table(a, kind, fire, opts): view + input + feedback for one precision table.
// fire(pt) shoots at a table point and returns a reason string when the shot is refused.
// A short tap fires; a drag only aims (release does not shoot) and the shot key fires.
// opts: aimed (drag note), rolling (status while the shot travels), wait() (why the shot keys rest
// right now, or ''), dragPlaces() (a drag-release also fires, e.g. while placing the cue ball),
// tapAims (a tap never fires; only the shot key or Space does).
function table(a, kind, fire, opts = {}) {
  const canvas = a.canvas,
    status = document.querySelector('#status'),
    scoreLine = document.querySelector('#score');
  let mode = 'wide',
    base = '',
    timer = 0,
    start = null,
    travel = 0;
  // Each view registers its matrix with the studio, whose shake, burst and flash then land in table
  // space. Rings stay here. A private generator leaves Math.random alone: the replay QA seeds it.
  // Rings are ellipses and sparks stay under 4 units: the arcade QA finds balls by arc radius.
  let seed = 7,
    rings = [],
    clock = 0,
    quiet = 0;
  // opts.flip: this player sits across the table and sees it from the far side
  const turnedRound = opts.flip && Object.fromEntries(['wide', 'square'].map((name) => {
      const { size: [w, h], m, down, right, span } = views[name],
        [x, y] = [m[0] * 600 + 2 * m[4], m[3] * 360 + 2 * m[5]];
      return [name, { size: [w, h], m: [-m[0], 0, 0, -m[3], x - m[4], y - m[5]], down: down.map((k) => -k), right: right.map((k) => -k), span }];
    })),
    look = () => (turnedRound && turnedRound[mode]) || views[mode];
  const jitter = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296,
    // the studio stops drawing once a game ends; a clear flash keeps it going while rings play out
    linger = (s) => a.flash('#0000', s);
  const v = {
    ended: false,
    pressing: false,
    flash: null,
    keys: [],
    get turned() {
      return look() === views.turn;
    },
    get below() {
      return look().down;
    },
    get across() {
      return look().right;
    },
    sync() {
      const upright = phone.matches && !root.classList.contains('card-landscape');
      // a lane seen from the foul line stays 5:3; on a portrait phone CSS sets it low, under the thumb
      if (!kind && canvas.classList.contains('pv-lane') !== upright) canvas.classList.toggle('pv-lane', upright);
      const next = kind && upright ? kind : 'wide';
      if (next === mode) return;
      mode = next;
      // the studio scales the bitmap for dense screens; an older studio takes the plain size
      if (a.size) a.size(...views[mode].size);
      else [canvas.width, canvas.height] = views[mode].size;
      for (const name of ['turn', 'square', 'alley', 'rink']) canvas.classList.toggle('pv-' + name, mode === name);
      opts.view?.(mode);
    },
    get mode() {
      return mode;
    },
    begin(g) {
      v.sync();
      // a cached older studio has no view/place yet: draw in the view's matrix directly
      if (a.place) {
        a.view(look().m);
        a.place(g);
      } else g.setTransform(...look().m);
      // shot keys rest while the table is busy; a tap on a resting key says why (core data-why)
      if (v.ended) return;
      const why = opts.wait?.() || '';
      for (const k of v.keys) {
        k.disabled = !!why;
        if (why) k.dataset.why = why;
        else delete k.dataset.why;
      }
    },
    // studio reports pointer points as fractions of the 5:3 box; convert them for the active view
    // (the bitmap point, through the inverse of the view matrix)
    map(p) {
      const [w, h] = views[mode].size,
        [ma, mb, mc, md, me, mf] = look().m,
        X = (p.x / 600) * w - me,
        Y = (p.y / 360) * h - mf,
        det = ma * md - mb * mc;
      return { x: (md * X - mc * Y) / det, y: (ma * Y - mb * X) / det };
    },
    // table units for n CSS pixels on screen in the active view
    px(n) {
      const m = look().m,
        wide = views[mode].size[0],
        unit = ((canvas.clientWidth || wide) / wide) * (Math.abs(m[0]) + Math.abs(m[1]));
      return n / (unit || 1);
    },
    // draw fn() around (x, y) so it stays upright on screen (sprites, numbers, flags)
    upright(g, x, y, fn) {
      g.save();
      g.translate(x, y);
      if (mode === 'turn') g.rotate(Math.PI / 2);
      else if (opts.flip) g.rotate(Math.PI);
      fn();
      g.restore();
    },
    note(message, refused = false) {
      if (!status || !canvas.isConnected) return;
      clearTimeout(timer);
      message = glue(message);
      status.textContent = message;
      status.classList.remove('is-rejected');
      if (refused) {
        void status.offsetWidth;
        status.classList.add('is-rejected');
      }
      timer = setTimeout(() => {
        if (!canvas.isConnected) return;
        status.classList.remove('is-rejected');
        if (status.textContent === message) status.textContent = glue(base);
      }, 2600);
    },
    // a refused shot: deny cue and refuse haptic from the core, and no tap tick or tap buzz after it
    reject(message, pt) {
      if (pt) v.flash = { x: pt.x, y: pt.y, t: a.time };
      a.buzz(null);
      if (typeof a.ui.reject === 'function') {
        clearTimeout(timer);
        return a.ui.reject(glue(message));
      }
      v.note(message, true);
    },
    // screen pan of a table point, so a pocket on the left sounds from the left
    pan(x, y) {
      const [rx, ry] = look().right;
      return clamp(((x - 300) * rx + (y - 180) * ry) / 300, -0.6, 0.6);
    },
    sound(kind, o = {}) {
      a.sfx(kind, {
        gain: o.gain ?? 1,
        pitch: o.pitch || 0,
        delay: o.delay || 0,
        pan: o.x == null ? 0 : v.pan(o.x, o.y),
      });
    },
    // Contact sounds (ball clicks, cushions, rock knocks) share one budget of about 9 a second, so a
    // break never rattles like a machine gun; force 0..1 sets the gain, soft touches stay silent.
    knock(kind, force, x, y, o = {}) {
      if (force < (o.min ?? 0.08) || (!o.always && a.time < quiet)) return false;
      quiet = a.time + (o.gap ?? 0.11);
      v.sound(kind, { gain: clamp(force, 0.15, 1) * (o.gain ?? 1), pitch: (o.pitch || 0) + (jitter() - 0.5) * 1.6, x, y });
      return true;
    },
    shake(size, s = 0.18) {
      if (size > 0) a.shake(Math.min(size, 8), s);
    },
    // a spray of chips or confetti at a table point
    spray(x, y, o = {}) {
      a.burst(x, y, { ...o, count: Math.min(o.count ?? 10, 30), life: o.life ?? 0.45, speed: o.speed ?? 120 });
    },
    // an expanding ring: a pocket swallowing a ball, a dart landing, the shot rock
    pulse(x, y, o = {}) {
      if (calm.matches) return;
      rings.push({ x, y, from: o.from ?? 6, to: o.to ?? 26, life: o.life ?? 0.36, age: 0, color: o.color || gold, width: o.width ?? 3, sy: o.sy ?? 1 });
      linger(o.life ?? 0.36);
    },
    glow(color, s = 0.16) {
      a.flash(color, s);
    },
    stop(s) {
      if (!calm.matches) a.hitStop(s);
    },
    // drawn last in every table (from flash()), in table space
    paint(g) {
      const dt = clamp(a.time - clock, 0, 0.05);
      clock = a.time;
      if (!rings.length) return;
      g.save();
      for (const r of rings) {
        r.age += dt;
        const k = Math.min(1, r.age / r.life),
          size = r.from + (r.to - r.from) * (1 - (1 - k) ** 2);
        g.globalAlpha = 1 - k;
        g.strokeStyle = r.color;
        g.lineWidth = r.width * (1 - k * 0.6);
        g.beginPath();
        g.ellipse(r.x, r.y, size, size * r.sy, 0, 0, Math.PI * 2);
        g.stroke();
      }
      rings = rings.filter((r) => r.age < r.life);
      g.restore();
    },
    // a shot left the hand: drop any pending aim note and say what the table is doing
    fired(message = opts.rolling) {
      clearTimeout(timer);
      status?.classList.remove('is-rejected');
      if (message) say(message);
    },
    shoot() {
      if (v.ended || wwTv.link?.side === 'tv') return;
      const why = fire?.({ ...a.aim });
      if (why) v.reject(why, a.aim);
      else if (why === undefined) v.fired();
    },
    down(p) {
      a.aim = v.map(p);
    },
    move(p) {
      a.aim = v.map(p);
    },
    tap(p) {
      const pt = (a.aim = v.map(p));
      // tapAims: a tap or drag only aims; the shot key (or Space) fires
      if (!fire || opts.tapAims) return;
      if (travel > 8 && !opts.dragPlaces?.()) {
        // a phone at a TV table whose turn has passed (a finger lifted after sweeping) has nothing to aim
        if (!wwTv.link?.busy) v.note(opts.aimed || '조준했어요 · 샷 버튼으로 쳐요');
        return;
      }
      const why = fire(pt);
      if (why) v.reject(why, pt);
      else if (why === undefined) v.fired();
    },
  };
  // ' · ' joins short phrases; a no-break space keeps the dot on the line it closes,
  // so a wrapped line never starts with '·'.
  const glue = (m) => String(m ?? '').replace(/ · /g, '\u00a0· ');
  const studioStatus = a.status,
    say = (m) => studioStatus(glue(m)),
    close = a.finish;
  a.status = (message) => {
    clearTimeout(timer);
    status?.classList.remove('is-rejected');
    base = message;
    say(message);
  };
  // Score as short chunks that never break inside: one per line in portrait, in a row elsewhere.
  // textContent keeps the ' · ' separators, so the line still reads as one string.
  a.score = (parts) => {
    if (!scoreLine) return;
    const list = [].concat(parts).filter((s) => s !== '' && s != null);
    const nodes = [];
    list.forEach((s, i) => {
      if (i) nodes.push(Object.assign(document.createElement('span'), { className: 'pv-sep', textContent: ' · ' }));
      nodes.push(Object.assign(document.createElement('span'), { className: 'pv-seg', textContent: s }));
    });
    scoreLine.replaceChildren(...nodes);
  };
  // finish(message, detail): result box with a one-line summary and a 새 판 key under the thumb.
  a.finish = (message, detail = '') => {
    v.ended = true;
    clearTimeout(timer);
    close(message);
    const box = document.querySelector('#result');
    if (box) {
      const text = document.createElement('span'),
        title = document.createElement('strong'),
        again = document.createElement('button');
      text.className = 'pv-result-text';
      title.textContent = message;
      text.append(title);
      if (detail) text.append(Object.assign(document.createElement('small'), { textContent: detail }));
      again.type = 'button';
      again.className = 'pv-again';
      again.textContent = '새 판';
      again.setAttribute('aria-label', '새 판 시작');
      // the game is over, so nothing is lost: run the header's confirm flow in one tap
      again.onclick = () => {
        const restart = document.querySelector('#restart'),
          confirm = document.querySelector('#confirm');
        restart?.click();
        if (confirm && !confirm.hidden) confirm.click();
      };
      box.replaceChildren(text, again);
    }
    // a TV table (ww-tv.mjs) starts again from its own bar, not from this page
    base = 'tv' in document.body.dataset ? '경기 종료' : '판이 끝났어요 · 새\u00a0판으로 다시 시작해요';
    say(base);
    // disabled keys and the lever explain themselves through the core's data-why fallback
    for (const key of document.querySelectorAll('#surface .studio-key')) {
      key.disabled = true;
      key.dataset.why = '끝';
    }
    const field = document.querySelector('#surface .force'),
      slider = field?.querySelector('input');
    if (slider) slider.disabled = true;
    if (field) field.dataset.why = '끝';
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.isPrimary === false) return;
    start = { x: e.clientX, y: e.clientY };
    travel = 0;
    v.pressing = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (start && e.isPrimary !== false)
      travel = Math.max(travel, Math.hypot(e.clientX - start.x, e.clientY - start.y));
  });
  canvas.addEventListener('pointerup', (e) => {
    if (e.isPrimary === false) return;
    v.pressing = false;
    start = null;
    if (v.ended) v.reject('판이 끝났어요 · 새\u00a0판을 누르세요');
  });
  canvas.addEventListener('pointercancel', () => {
    v.pressing = false;
    start = null;
    travel = 99;
  });
  // In a turned or cropped view the studio's arrow keys would move the aim sideways; steer in screen terms.
  canvas.addEventListener('keydown', (e) => {
    if (mode === 'wide' || v.ended) return;
    const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (!step && e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!step) return v.shoot();
    const [rx, ry] = v.across,
      [dx, dy] = v.below,
      [sw, sh] = views[mode].span;
    a.aim = {
      x: clamp(a.aim.x + step[0] * rx + step[1] * dx, 0, sw),
      y: clamp(a.aim.y + step[0] * ry + step[1] * dy, 0, sh),
    };
  });
  v.sync();
  if (wwTv.link?.side === 'tv') {
    canvas.style.pointerEvents = 'none';
    canvas.tabIndex = -1;
  }
  return v;
}

/* TV mode for the aim tables (31, 32, 34, 35, 38; bowling has its own): wwTv.link says which side this page is.
   side 'tv': the shared screen. It runs the physics and the rules and takes no taps; the first link.people seats
   are phones, the others the computer.
   side 'pad': one phone (ww-aim.html). The same table with the same controls, for seat link.seat; the moment a shot
   leaves the hand its numbers go to the TV instead, and the next position comes back through game.load().
   far(q): a seat that does not act on this screen: the computer on the TV, everyone else on a phone. */
function remote(a) {
  const link = wwTv.link || null,
    tv = link?.side === 'tv',
    pad = link?.side === 'pad';
  if (link) a.ui.unrecorded = true;
  let sent = 0;
  return {
    link,
    tv,
    pad,
    level: link?.level || a.ui?.level,
    names: link?.names || [],
    far: (q) => (tv ? q >= link.people : pad && q !== link.seat),
    // why this phone may not shoot right now, or ''
    held: () => (tv ? 'TV' : !pad ? '' : sent ? 'TV로 보내는 중이에요' : link.busy ? 'TV를 보세요' : ''),
    send(v, shot) {
      if (sent) return;
      const mark = (sent = performance.now());
      const free = () => { if (sent === mark) sent = 0; };
      link.send(shot).then((ok) => { if (!ok) { free(); v.reject('TV 화면이 바뀌었어요 · 다시 해 주세요'); } });
      setTimeout(free, 5000);
    },
    arrived() { sent = 0; },
    changed() { if (tv) link.changed(); },
    // game: { actor(), state(), load(state), fire(shot), auto() }; auto: the computer's shot for the seat to move,
    // asked for while a phone's player is away; the position a page opens with is loaded at once
    install(game) {
      if (!link) return;
      link.game = game;
      game.level = a.ui?.level;
      if (link.state) game.load(link.state);
      this.changed();
    },
    // over: what every phone shows; winner is a seat, or -1 for a draw
    over(title, winner, lines) { if (link) link.over = { title, winner, lines }; },
  };
}

// Power slider with a readable percentage; the studio owns the value.
function meter(a) {
  const field = document.querySelector('#surface .force'),
    slider = field?.querySelector('input');
  if (!field || !slider) return;
  slider.setAttribute('aria-label', '샷 힘');
  const out = document.createElement('output');
  out.className = 'force-value';
  const show = () => {
    out.textContent = slider.value + '%';
    field.style.setProperty('--fill', ((slider.value - slider.min) / (slider.max - slider.min)) * 100 + '%');
  };
  slider.addEventListener('input', show);
  show();
  field.append(out);
}
// A chalk scoreboard above a square board on a portrait phone, in the felt that would stay empty
// (CSS shows it only next to .arena.pv-square). rows: [{ name, big, sub, on }].
function scoreboard(a) {
  const el = document.createElement('div');
  el.className = 'pv-tally';
  el.setAttribute('aria-hidden', 'true');
  a.canvas.before(el);
  return (rows) => {
    el.replaceChildren(
      ...rows.map((r) => {
        const cell = document.createElement('div');
        cell.className = 'pv-tally-side' + (r.on ? ' is-on' : '');
        const name = document.createElement('span'),
          big = document.createElement('b'),
          sub = document.createElement('small');
        name.textContent = r.name;
        big.textContent = r.big;
        sub.textContent = r.sub || '\u00a0';
        cell.append(name, big, sub);
        return cell;
      }),
    );
  };
}
function key(a, name, fn, v) {
  const el = a.button(name, fn);
  el.classList.add('pv-shot');
  v?.keys.push(el);
  return el;
}

// Shading, always lit from the upper left of the screen whatever the view.
function orb(g, v, o) {
  const { x, y, r, color } = o,
    [dx, dy] = v.below,
    [rx, ry] = v.across;
  shadow(g, x + (rx * 0.2 + dx * 0.42) * r, y + (ry * 0.2 + dy * 0.42) * r, r * 1.3, r * 1.3, 0.45);
  if(globalThis.tableCast?.(g,globalThis.tableRelief?.id===29?'golf':'glass',x,y,r,color))return;
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  if (!sphere(g, x, y, r, v.turned ? Math.PI / 2 : 0)) {
    g.strokeStyle = '#081a254d';
    g.lineWidth = 1;
    g.stroke();
  }
}
function contact(g, v, x, y, r, strength = 0.42) {
  const [dx, dy] = v.below,
    [rx, ry] = v.across,
    cx = x + (dx * 0.35 + rx * 0.18) * r,
    cy = y + (dy * 0.35 + ry * 0.18) * r;
  if (shadow(g, cx, cy, r * 1.3, r * 1.3, clamp(strength * 1.25, 0, 1))) return;
  g.fillStyle = '#05100c' + Math.round(clamp(strength, 0, 1) * 150).toString(16).padStart(2, '0');
  g.beginPath();
  g.ellipse(cx, cy, r, r, 0, 0, Math.PI * 2);
  g.fill();
}
function sprite(g, v, name, x, y, w, h) {
  let drawn = false;
  v.upright(g, x, y, () => (drawn = miniature(g, name, 0, 0, w, h)));
  return drawn;
}
// soft upper-left light across the whole table, in screen space
function wash(g, a) {
  const w = a.canvas.width,
    h = a.canvas.height;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = gradient(g, 'wash' + w + 'x' + h, () => {
    const light = g.createLinearGradient(0, 0, w, h);
    light.addColorStop(0, '#fff3d42e');
    light.addColorStop(0.42, '#fff3d400');
    light.addColorStop(1, '#00000033');
    return light;
  });
  g.fillRect(0, 0, w, h);
  g.restore();
}
function dash(g, x, y, xx, yy, color, width = 2, pattern = [7, 6]) {
  g.save();
  g.setLineDash(pattern);
  g.lineCap = 'round';
  line(g, x, y, xx, yy, color, width);
  g.restore();
}
function ring(g, x, y, r, color, width = 2, pattern) {
  g.save();
  if (pattern) g.setLineDash(pattern);
  g.lineWidth = width;
  g.strokeStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}
function reticle(g, x, y, color = gold) {
  ring(g, x, y, 11, '#10201ccc', 4);
  ring(g, x, y, 11, color, 2);
  line(g, x - 16, y, x - 6, y, color, 2);
  line(g, x + 6, y, x + 16, y, color, 2);
  line(g, x, y - 16, x, y - 6, color, 2);
  line(g, x, y + 6, x, y + 16, color, 2);
}
// Render the actual pixels around the finger, after painting the table. Board physics
// and the touch map remain in table space even when the precision view is turned.
function aimLens(g, a, v) {
  if (!v.pressing || v.ended) return;
  const canvas = a.canvas;
  const transform = g.getTransform();
  const sx=transform.a*a.aim.x + transform.c*a.aim.y + transform.e;
  const sy=transform.b*a.aim.x + transform.d*a.aim.y + transform.f;
  const pixelRatio=canvas.width/Math.max(1,canvas.clientWidth);
  const radius=Math.min(42*pixelRatio,canvas.width*.15,canvas.height*.19);
  // the corner diagonally away from the finger, so the lens never sits under the hand
  const x=sx>canvas.width/2 ? radius+9 : canvas.width-radius-9, y=sy<canvas.height/2 ? canvas.height-radius-9 : radius+9;
  g.save();
  g.setTransform(1,0,0,1,0,0);
  g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.clip();
  g.drawImage(canvas,sx-radius/2,sy-radius/2,radius,radius,x-radius,y-radius,2*radius,2*radius);
  line(g,x-7,y,x+7,y,'#ffe6a9',2);
  line(g,x,y-7,x,y+7,'#ffe6a9',2);
  g.restore();
  g.save();g.setTransform(1,0,0,1,0,0);ring(g,x,y,radius,'#f2d69a',3);g.restore();
}
// A short label on a soft pill, centred on (x, y) in the current (upright) frame; size in CSS px.
function tagPill(g, v, text, x, y, back = '#10241ecc', size = 14) {
  const s = v.px(size);
  g.save();
  g.font = '700 ' + s + 'px system-ui, sans-serif';
  const w = (g.measureText(text)?.width || text.length * s * 0.6) + s * 0.9,
    h = s * 1.45;
  g.fillStyle = back;
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  g.fill();
  g.fillStyle = '#fff8dd';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y + s * 0.06);
  g.restore();
}
function flash(g, a, v) {
  v.paint(g);
  const f = v.flash;
  if (!f) return;
  const age = a.time - f.t;
  if (age > 0.5 || age < 0) return void (v.flash = null);
  g.save();
  g.globalAlpha = calm.matches ? 0.9 : 1 - age * 1.6;
  ring(g, f.x, f.y, calm.matches ? 14 : 12 + age * 14, '#d9553f', 3);
  line(g, f.x - 6, f.y - 6, f.x + 6, f.y + 6, '#d9553f', 3);
  line(g, f.x - 6, f.y + 6, f.x + 6, f.y - 6, '#d9553f', 3);
  g.restore();
}
// first thing a ball rolling from o along unit dir would touch: another ball or a cushion
function cast(o, dir, bodies, box) {
  let t = Infinity,
    hit = null;
  for (const b of bodies) {
    const fx = o.x - b.x,
      fy = o.y - b.y,
      reach = o.r + b.r,
      bb = fx * dir.x + fy * dir.y,
      d = bb * bb - (fx * fx + fy * fy - reach * reach);
    if (d < 0) continue;
    const k = -bb - Math.sqrt(d);
    if (k > 0.5 && k < t) {
      t = k;
      hit = b;
    }
  }
  const [x0, y0, x1, y1] = box,
    tx = dir.x > 0 ? (x1 - o.r - o.x) / dir.x : dir.x < 0 ? (x0 + o.r - o.x) / dir.x : Infinity,
    ty = dir.y > 0 ? (y1 - o.r - o.y) / dir.y : dir.y < 0 ? (y0 + o.r - o.y) / dir.y : Infinity,
    wall = Math.max(0, Math.min(tx, ty));
  if (wall < t) return { t: wall, ball: null };
  return { t, ball: hit };
}
function heading(from, to) {
  const len = dist(from, to) || 1;
  return { x: (to.x - from.x) / len, y: (to.y - from.y) / len };
}

sport(
  31,
  '코스를 눌러 조준하고 클럽을 고르세요. 스윙 준비를 누르면 힘 게이지가 움직입니다. 스윙으로 힘을 멈추고, 바늘이 가운데 홈에 올 때 임팩트로 멈추세요. 어긋난 만큼 공이 휘고 짧아집니다. 세 홀을 가능한 한 적은 타수로 홀아웃하세요. 같은 기기 2인은 홀마다 1P, 2P가 차례로 쳐서 총 타수가 적은 쪽이 이깁니다.',
  (a) => {
    const tele = remote(a);
    const v = table(a, 'turn', () => swing(), {
      aimed: '조준했어요 · 스윙 준비를 누르세요',
      rolling: '샷 진행 중 · 착지 후 다음 샷',
      wait: () => (moving ? '공이 멈추면 칠 수 있어요' : tele.held() || (tele.far(who) ? '다른 사람 차례예요' : '')),
      tapAims: true,
    });
    const holes = [
      { x: 518, y: 46, tee: [66, 314], art: 'course', wind: [8, 3], par: 4, name: '해안 링크스', bunkers: [[332, 125, 29]] },
      { x: 469, y: 240, tee: [72, 82], art: 'alpine', wind: [-9, 4], par: 4, name: '알프스 호반', bunkers: [[542, 197, 23], [544, 316, 31]], naturalSand: true },
      { x: 500, y: 145, tee: [64, 312], art: 'orchard', wind: [5, -8], par: 3, name: '단풍 골짜기', bunkers: [[362, 206, 34]] },
    ];
    // Difficulty (ui.level): a solo course, so the wind sets the challenge: half strength on
    // 쉬움, as printed on 보통, half again as strong on 어려움 (the dial shows the scaled number).
    const windScale = { easy: 0.5, hard: 1.5, hell: 1.77 }[tele.level] || 1;
    if (windScale !== 1) for (const h of holes) h.wind = h.wind.map((w) => w * windScale);
    let hole = 0, count = 0, teed = 0, moving = false, flight = null, height = 0, lipped = false;
    // 같은 기기 2인: on each hole 1P plays it out, then 2P from the same tee; each keeps a card.
    // TV mode: one to four phones play each hole out in turn the same way.
    const players = tele.link ? tele.link.people : a.ui?.duo ? 2 : 1,
      duo = !!tele.link || players > 1,
      sheets = range(players).map(() => ({ count: 0, cards: [] }));
    let who = 0,
      cards = sheets[0].cards;
    const seatName = (q) => (tele.link ? tele.names[q] : q ? '2P' : '1P');
    function seat(q) {
      sheets[who].count = count;
      who = q;
      count = teed = sheets[q].count;
      cards = sheets[q].cards;
    }
    const b = ball(...holes[0].tee, 6, cream);
    const cup = () => holes[hole];
    const slopes=[[3,2],[-4,2],[2,-3]];
    let track=[];
    function sampleTrack(){const prev=track.at(-1);if(!prev||Math.hypot(prev.x-b.x,prev.y-b.y)>=2)track.push({x:b.x,y:b.y});}
    const inSand = () => cup().bunkers.some(([x,y,r]) => ((b.x-x)/r)**2 + ((b.y-y)/(r*.47))**2 < 1);
    const clubs = ['드라이버','아이언','퍼터'];
    // Two-stage swing: stage 'power' (the needle climbs and falls; 스윙 stops it), then 'impact'
    // (the needle runs back past the notch at 0; 임팩트 stops it). Missing the notch bends and
    // shortens the shot; running out the gauge is the worst miss.
    let clubIndex = 0, stage = null, stageAt = 0, locked = 0, target, needle = 0, verdict = null;
    const club = () => clubs[clubIndex];
    const speed = () => (calm.matches ? 0.8 : 1.25),
      LOW = -0.22;
    a.aim = { x: cup().x, y: cup().y };
    function score() {
      if (duo) a.score([seatName(who) + ' · ' + (hole + 1) + ' / 3홀', cup().name + ' · PAR ' + cup().par, count + '타' + range(players).filter((q) => q !== who).map((q) => ' · ' + seatName(q) + ' ' + sheets[q].count + '타').join('')]);
      else a.score([hole + 1 + ' / 3홀', cup().name + ' · PAR ' + cup().par, count + '타']);
    }
    const windText = () => {
      const [wx, wy] = cup().wind;
      return (wx < 0 ? '↙' : wy < 0 ? '↗' : '↘') + ' ' + Math.round(Math.hypot(wx, wy));
    };
    function prompt() { a.status((duo && !tele.pad ? seatName(who) + ' 차례 · ' : '') + club() + (clubIndex===2?' · 그린 경사 '+['↘','↙','↗'][hole]:' · 바람 '+windText()) + (tele.tv ? ' · 폰에서 스윙하세요' : tele.pad ? '' : ' · 조준 후 스윙 준비')); }
    score(); prompt();
    // The swing gauge: the notch at 0 (impact), the locked power mark and the needle.
    const gauge = document.createElement('div');
    gauge.className = 'pv-swing';
    gauge.setAttribute('aria-hidden', 'true');
    gauge.innerHTML = '<i class="pv-swing-fill"></i><i class="pv-swing-notch"></i><b class="pv-swing-lock"></b><i class="pv-swing-needle"></i>';
    const at = (x) => ((clamp(x, LOW, 1) - LOW) / (1 - LOW)).toFixed(4);
    gauge.style.setProperty('--notch', at(0));
    function paintGauge() {
      gauge.style.setProperty('--needle', at(needle));
      gauge.style.setProperty('--lock', at(locked));
      gauge.dataset.stage = stage || '';
    }
    paintGauge();
    const clubKey = a.button('클럽 · '+club(), () => {
      if (moving || stage) return v.reject(stage ? '스윙 중에는 클럽을 바꿀 수 없어요' : '공이 멈추면 바꿀 수 있어요');
      clubIndex = (clubIndex+1)%clubs.length;
      clubKey.textContent = '클럽 · '+club(); prompt();
    });
    clubKey.before(gauge);
    function swing() {
      if (moving) return '공이 움직이고 있어요';
      if (!stage && tele.held()) return tele.held();
      if (!stage && tele.far(who)) return seatName(who) + '의 차례예요';
      if (!stage) {
        if (dist(b, a.aim) < 1) return '공을 보낼 지점을 눌러 주세요';
        target = { ...a.aim }; stage = 'power'; stageAt = a.time; needle = locked = a.power = 0; verdict = null;
        shotKey.textContent = '스윙'; clubKey.disabled = true;
        v.sound('tick', { gain: 0.6 });
        a.status('힘 게이지 · 조준점은 75% 힘 · 스윙으로 멈춰요'); paintGauge(); return false;
      }
      if (stage === 'power') {
        locked = a.power = needle; stage = 'impact'; stageAt = a.time;
        shotKey.textContent = '임팩트';
        v.sound('tick', { gain: 0.8, pitch: 5 });
        a.buzz('tap');
        a.status('힘 ' + Math.round(locked * 100) + '% · 바늘이 가운데 홈에 오면 임팩트'); paintGauge(); return false;
      }
      return impact(needle);
    }
    function impact(err) {
      stage = null; shotKey.textContent = '스윙 준비'; clubKey.disabled = false;
      verdict = { err, t: a.time };
      paintGauge();
      if (tele.pad) {
        a.buzz(a.power > 0.85 ? 'heavy' : 'commit');
        tele.send(v, { x: target.x, y: target.y, p: a.power, c: clubIndex, e: err });
        a.status(Math.abs(err) <= 0.03 ? '나이스 샷! · TV를 보세요' : err > 0 ? '일찍 쳤어요 · TV를 보세요' : '늦게 쳤어요 · TV를 보세요');
        return false;
      }
      // hit() leaves its own verdict in the status line; false keeps the rolling note off it
      return hit(target, err) || false;
    }
    // o.err: impact error (bends and shortens the shot); o.wind: false for the aiming guide, which
    // shows the windless three-quarter carry, never the exact landing.
    function plan(pt, o = {}) {
      const err = o.err || 0, wind = o.wind !== false ? cup().wind : [0, 0], power = o.power ?? a.power;
      const putt = club() === '퍼터', bend = (putt ? 0.5 : 1) * err;
      const turn = bend * 0.55, cos = Math.cos(turn), sin = Math.sin(turn);
      const ax = pt.x-b.x, ay = pt.y-b.y, distance = Math.hypot(ax,ay);
      const dx = ax*cos - ay*sin, dy = ax*sin + ay*cos;
      // The aim mark denotes a three-quarter shot; a harder stroke can run past it.
      const limit = putt ? 110 : inSand() ? 295 : clubIndex === 0 ? 615 : 410;
      const reach = Math.min(limit, distance / .75) * power * (1 - Math.abs(bend) * 0.8);
      const carry = putt ? 0 : .86;
      const duration = putt ? 0 : .47 + reach/690;
      const ratio = reach / Math.max(1,distance);
      const x = clamp(b.x + dx*ratio + wind[0]*duration*duration, 10, 590);
      const y = clamp(b.y + dy*ratio + wind[1]*duration*duration, 10, 350);
      return { x, y, landX:b.x+(x-b.x)*carry, landY:b.y+(y-b.y)*carry, duration,
        peak: putt ? 0 : Math.min(68, 15 + reach*.115), originX:b.x, originY:b.y, age:0 };
    }
    function roll(f) {
      b.vx = (f.x-b.x)*2.15;
      b.vy = (f.y-b.y)*2.15;
    }
    function hit(pt, err = 0) {
      if (moving) return '공이 멈추면 칠 수 있어요';
      if (dist(b,pt)<1) return '공을 보낼 지점을 눌러 주세요';
      // putter tap, iron crack or a sand blast, louder with power; a mishit sounds thinner
      const kind = club() === '퍼터' ? 'putt' : inSand() ? 'pv-wedge' : 'iron',
        miss = Math.abs(err);
      v.sound(kind, { gain: (0.6 + a.power * 0.55) * (1 - miss), pitch: miss > 0.06 ? -2 : 0, x: b.x, y: b.y });
      if (miss <= 0.03 && kind !== 'putt') v.sound('chime', { gain: 0.4, delay: 0.06 });
      a.buzz(a.power > 0.85 && kind !== 'putt' ? 'heavy' : 'commit');
      if (kind === 'iron') v.spray(b.x, b.y, { color: ['#5d7d3a', '#8a6a3c', '#a9c46b'], count: 7, speed: 70, life: 0.4, size: 2.4 });
      if (kind === 'pv-wedge') v.spray(b.x, b.y, { color: ['#e2c891', '#c9a86f'], count: 14, speed: 90, life: 0.5, size: 2.4 });
      rest = pack();
      track=[];sampleTrack();flight = plan(pt, { err });
      moving = true; lipped = false; count++; score();
      if (!flight.duration) { roll(flight); flight=null; }
      tele.changed();
      a.status(miss <= 0.03 ? '나이스 샷!' : (err > 0 ? '일찍 쳤어요 · 오른쪽으로 휘어요' : '늦게 쳤어요 · 왼쪽으로 휘어요'));
    }
    // the ball drops: cup cue, a gold ring and confetti, and a chime for par or better
    function holed() {
      const strokes = count - teed, under = strokes - cup().par;
      v.sound('cup', { x: cup().x, y: cup().y });
      v.pulse(cup().x, cup().y, { from: 4, to: 30, color: gold, width: 3, life: 0.5 });
      v.spray(cup().x, cup().y, { color: [gold, '#fff6dc', '#b73437'], count: strokes === 1 ? 26 : 14, speed: 110, life: 0.6, size: 3 });
      v.shake(strokes === 1 ? 4 : 1.5, 0.2);
      buzz(under < 0 ? 'win' : 'capture');
      if (strokes === 1) a.seq('spark', 5, { step: 0.07, rise: 3, delay: 0.3 });
      else if (under < 0) a.seq('spark', 3, { step: 0.08, rise: 3, delay: 0.3 });
      else if (!under) v.sound('chime', { gain: 0.55, delay: 0.3 });
    }
    function aim(p) {
      if (!stage) v.move(p);
      else a.aim = { ...target };
    }
    // A wind dial in the corner furthest from the ball and the cup: the arrow points where the
    // wind blows (in course space, so it turns with the course), the number is its strength.
    const corners = [[64, 64], [536, 64], [64, 296], [536, 296]];
    function windFlag(g) {
      const h = cup(), [wx, wy] = h.wind, s = Math.hypot(wx, wy) || 1, ux = wx / s, uy = wy / s;
      let x = 40, y = 40, far = -1;
      for (const [cx, cy] of corners) {
        const d = Math.min(Math.hypot(cx - h.x, cy - h.y), Math.hypot(cx - b.x, cy - b.y));
        if (d > far) [x, y, far] = [cx, cy, d];
      }
      const r = v.px(20);
      g.save();
      g.fillStyle = '#10201cd0';
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      ring(g, x, y, r, '#f3cf7a99', 1.5);
      // a pointer on the rim, its tip outside the dial
      const tx = x + ux * r * 1.5, ty = y + uy * r * 1.5, nx = -uy, ny = ux, k = r * 0.6;
      g.fillStyle = '#cfe7ff';
      g.beginPath(); g.moveTo(tx, ty);
      g.lineTo(tx - ux * k + nx * k * 0.6, ty - uy * k + ny * k * 0.6);
      g.lineTo(tx - ux * k - nx * k * 0.6, ty - uy * k - ny * k * 0.6);
      g.closePath(); g.fill();
      g.restore();
      v.upright(g, x, y, () => tagPill(g, v, String(Math.round(s)), 0, 0, '#10201c00', 15));
    }
    // The course, painted once per hole: rough, fairway, tee and green by code, the hole's
    // artwork over them once it has loaded, then the raised bunkers and the falling light.
    function course(q, h) {
      const [tx, ty] = h.tee,
        round = (x, y, rx, ry, fill) => {
          q.fillStyle = fill;
          q.beginPath();
          q.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
          q.fill();
        };
      q.fillStyle = '#3f6d38';
      q.fillRect(0, 0, 600, 360);
      // mowing stripes across the rough
      q.fillStyle = '#ffffff0b';
      for (let x = -360; x < 600; x += 56) {
        q.beginPath();
        q.moveTo(x, 360);
        q.lineTo(x + 28, 360);
        q.lineTo(x + 388, 0);
        q.lineTo(x + 360, 0);
        q.closePath();
        q.fill();
      }
      texture(q, 'grass', 0, 0, 600, 360);
      // fairway: a mown ribbon from the tee to the green, bent a little
      const mx = (tx + h.x) / 2 + (h.y - ty) * 0.18,
        my = (ty + h.y) / 2 - (h.x - tx) * 0.18;
      q.save();
      q.lineCap = 'round';
      for (const [width, color] of [[104, '#4b7f3e'], [92, '#5f9a4a'], [58, '#67a550']]) {
        q.strokeStyle = color;
        q.lineWidth = width;
        q.beginPath();
        q.moveTo(tx, ty);
        q.quadraticCurveTo(mx, my, h.x, h.y);
        q.stroke();
      }
      q.restore();
      q.fillStyle = '#7fb85c';
      q.fillRect(tx - 16, ty - 11, 32, 22);
      for (const s of [-1, 1]) round(tx - 9, ty + s * 8, 2, 2, '#f4efe0');
      round(h.x, h.y, 62, 48, '#6fae54');
      round(h.x, h.y, 54, 41, '#8cc866');
      // a hole whose artwork carries its own sand still shows the bunkers before the art arrives
      if (h.naturalSand) for (const [x, y, r] of h.bunkers) round(x, y, r, r * 0.47, '#dcc189');
      const ok = material(q, 'sport-' + h.art, 1);
      for (const [x, y, r] of h.bunkers) {
        if (h.naturalSand) continue;
        q.save();
        q.translate(x, y);
        q.scale(r, r * 0.47);
        q.beginPath();
        q.moveTo(-0.98, 0.16);
        q.bezierCurveTo(-1.12, -0.52, -0.57, -1.04, -0.12, -0.78);
        q.bezierCurveTo(0.34, -0.46, 0.49, -1.05, 0.89, -0.57);
        q.bezierCurveTo(1.24, -0.1, 0.88, 0.82, 0.23, 0.85);
        q.bezierCurveTo(-0.32, 1.02, -0.83, 0.75, -0.98, 0.16);
        const sand = q.createLinearGradient(-0.2, -1, 0.3, 0.8);
        sand.addColorStop(0, '#6e6539');
        sand.addColorStop(0.17, '#b99d67');
        sand.addColorStop(0.46, '#e2c891');
        sand.addColorStop(1, '#d4b178');
        q.fillStyle = sand;
        q.fill();
        q.clip();
        material(q, 'sisal', 0.13, -1, -1, 2, 2);
        q.restore();
        texture(q, 'sand', x - r, y - r * 0.47, r * 2, r * 0.94, 0.5);
      }
      vignette(q, 0, 0, 600, 360, 0.6);
      return ok;
    }
    const shotKey = key(a, '스윙 준비', v.shoot, v);
    const pack = () => JSON.stringify({ hole, who, club: clubIndex, count, teed, sheets, x: b.x, y: b.y });
    let rest = '';
    tele.install({
      actor: () => (moving ? -1 : who),
      state: () => (moving ? rest : pack()),
      load(state) {
        const s = JSON.parse(state);
        tele.arrived();
        hole = s.hole;
        s.sheets.forEach((q, i) => Object.assign(sheets[i], q));
        who = s.who; count = s.count; teed = s.teed; cards = sheets[who].cards;
        clubIndex = s.club; clubKey.textContent = '클럽 · ' + club(); clubKey.disabled = false;
        moving = false; flight = null; height = 0; track = []; stage = null; shotKey.textContent = '스윙 준비'; needle = locked = 0;
        paintGauge();
        Object.assign(b, { x: s.x, y: s.y, vx: 0, vy: 0 });
        a.aim = { x: cup().x, y: cup().y };
        score(); prompt();
      },
      // Aimed at the cup against the wind, a little off in line and strength.
      auto() {
        if (moving) return;
        const gap = dist(b, cup()), sand = inSand(),
          club = gap <= 80 && !sand ? 2 : gap > 300 ? 0 : 1,
          limit = club === 2 ? 110 : sand ? 295 : club ? 410 : 615,
          p = gap / 0.75 <= limit ? 0.75 : Math.min(1, gap / limit),
          t = club === 2 ? 0 : 0.47 + Math.min(limit, gap / 0.75) * p / 690,
          off = (club === 2 ? 0.07 : 0.14) * gap * ({ easy: 2, hard: 0.6, hell: 0.3 }[tele.level] || 1),
          wander = () => (Math.random() * 2 - 1) * off;
        this.fire({ x: cup().x - cup().wind[0] * t * t + wander(), y: cup().y - cup().wind[1] * t * t + wander(), p, c: club, e: 0 });
      },
      fire(shot) {
        if (moving) return;
        clubIndex = clamp(Math.round(shot.c), 0, 2);
        a.power = clamp(shot.p, 0, 1);
        const err = clamp(shot.e, -0.22, 1);
        verdict = { err, t: a.time };
        hit({ x: clamp(shot.x, 0, 600), y: clamp(shot.y, 0, 360) }, err);
      },
    });
    // The best round, kept by the table's record book when it has one.
    function keepBest() {
      const record = a.ui?.record;
      if (typeof record === 'function') try { record.call(a.ui, '최소 타수', count, { better: 'low', text: count + '타' }); } catch {}
    }
    return {
      tap(p) {
        if (stage && !v.ended) v.note('스윙 중이에요 · ' + shotKey.textContent + ' 키로 멈춰요');
        aim(p);
      },
      down: aim, move: aim,
      quiet: () => !moving && !stage,
      step(dt) {
        if (stage === 'power') {
          needle = a.power = 1 - Math.abs(((a.time-stageAt)*speed())%2 - 1);
          paintGauge();
        } else if (stage === 'impact') {
          needle = locked - (a.time-stageAt)*speed();
          if (needle <= LOW) impact(LOW);
          else paintGauge();
        }
        if (!moving) return;
        if (flight) {
          const f = flight, t = Math.min(1,(f.age+=dt)/f.duration);
          b.x = f.originX + (f.landX-f.originX)*t;
          b.y = f.originY + (f.landY-f.originY)*t;
          height = 4*t*(1-t)*f.peak;
          sampleTrack();if (t<1) return;
          flight=null; roll(f);
          // touchdown: a soft turf thump (heavier from higher up) or a dull bunker plop
          const sand=inSand();
          v.sound(sand ? 'pv-sand' : 'pv-turf', { gain: .45 + f.peak/110, x: b.x, y: b.y });
          v.pulse(b.x,b.y,{ from:3, to:13, color: sand ? '#f4dfae' : '#e9f3c8', width:2, life:.3 });
          if (sand) v.spray(b.x,b.y,{ color:['#e2c891','#c9a86f'], count:9, speed:55, life:.4, size:2.2 });
        }
        if(clubIndex===2&&dist(b,cup())<115&&Math.hypot(b.vx,b.vy)>4){
          b.vx+=slopes[hole][0]*dt;b.vy+=slopes[hole][1]*dt;
        }
        advance(b,dt,inSand() ? .915 : .965);sampleTrack();
        const wall=(b.x<4+b.r&&b.vx<0)||(b.x>596-b.r&&b.vx>0)||(b.y<4+b.r&&b.vy<0)||(b.y>356-b.r&&b.vy>0);
        if (wall) v.knock('pv-turf', Math.hypot(b.vx,b.vy)/400, b.x, b.y);
        bounds(b,4,4,596,356,.28);
        const near=dist(b,cup()), pace=Math.hypot(b.vx,b.vy);
        // too fast over the hole: it rattles the lip once and runs on
        if (near < 12 && pace >= 112 && !lipped) {
          lipped=true;
          v.sound('pv-lip',{ gain:.8, x:cup().x, y:cup().y });
          v.pulse(cup().x,cup().y,{ from:6, to:16, color:'#fff6dc', width:2, life:.25 });
        }
        if (near < 10 && pace<112) {
          moving=false;
          holed();
          cards.push(count-teed);
          if (duo && who < players - 1) {
            // 1P has holed out: 2P tees off on the same hole with the driver.
            seat(who + 1); track=[]; clubIndex=0; clubKey.textContent='클럽 · '+club();
            Object.assign(b,{x:cup().tee[0],y:cup().tee[1],vx:0,vy:0});
            a.aim={x:cup().x,y:cup().y}; score(); prompt(); tele.changed();
            return;
          }
          if (tele.link && hole === holes.length-1) {
            seat(who);
            const order = range(players).sort((x, y) => sheets[x].count - sheets[y].count),
              best = sheets[order[0]].count,
              tie = players > 1 && sheets[order[1]].count === best,
              lines = order.map((q) => seatName(q) + ' ' + sheets[q].count + '타 (' + sheets[q].cards.join('·') + ')'),
              title = players === 1 ? '3홀 완료 · 총 ' + best + '타' : tie ? '공동 1위 · ' + best + '타' : seatName(order[0]) + ' 승리';
            tele.over(title, players === 1 ? null : tie ? -1 : order[0], lines);
            a.score(['3 / 3홀']);
            a.finish(title, lines.join(' · '));
            if (typeof cardAudio !== 'undefined') cardAudio.result?.(tie ? 'draw' : 'win');
            tele.changed();
            return;
          }
          if (duo && hole === holes.length-1) {
            seat(1);
            const [x, y] = [sheets[0].count, sheets[1].count],
              line = (q) => seatName(q) + ' ' + sheets[q].count + '타 (' + sheets[q].cards.join('·') + ')';
            a.score(['3 / 3홀', '1P ' + x + '타 · 2P ' + y + '타']);
            a.finish(x === y ? '무승부' : (x < y ? '1P' : '2P') + ' 승리', line(0) + ' · ' + line(1));
            if (typeof cardAudio !== 'undefined') cardAudio.result?.(x === y ? 'draw' : 'win');
            return;
          }
          if (hole === holes.length-1) {
            keepBest();
            a.finish('3홀 완료 · 총 '+count+'타',cards.map((s,i)=>(i+1)+'번 '+s+'타').join(' · '));
            // round over: a flourish at par or better, a plain close otherwise
            v.sound(count <= holes.reduce((s,h)=>s+h.par,0) ? 'crown' : 'line', { gain:.8, delay:.55 });
            return;
          }
          teed=count; hole++;track=[];
          if (duo) { seat(0); clubIndex=0; clubKey.textContent='클럽 · '+club(); }
          Object.assign(b,{x:cup().tee[0],y:cup().tee[1],vx:0,vy:0});
          a.aim={x:cup().x,y:cup().y}; score(); prompt(); tele.changed();
        } else if (!b.vx && !b.vy) { moving=false; prompt(); tele.changed(); a.status((tele.link ? seatName(who) + ' 차례 · ' : '') + club()+" · 바람 "+windText()+" · 홀까지 "+Math.round(near)+" 남음"); }
      },
      draw(g) {
        v.begin(g);
        const h=cup(), [dx,dy]=v.below;
        still(a,g,'course'+hole,(q)=>course(q,h));
        if(track.length>1){
          g.save();g.strokeStyle='#f5eb9fcc';g.lineWidth=2;g.setLineDash([4,4]);g.beginPath();
          track.forEach((pt,i)=>i?g.lineTo(pt.x,pt.y):g.moveTo(pt.x,pt.y));g.stroke();g.restore();
        }
        if(clubIndex===2){label(g,'경사 '+['↘','↙','↗'][hole],h.x,h.y+19,13,'#fff8dc');}
        v.upright(g,h.x,h.y,()=>{
          // the cup: a pale lip, the dark hole, and the pin's shadow lying on the green
          g.fillStyle='#e9f3c866'; g.beginPath(); g.ellipse(0,0,7.4,3.9,0,0,Math.PI*2); g.fill();
          g.fillStyle='#10160c'; g.beginPath(); g.ellipse(0,0.3,6,3,0,0,Math.PI*2); g.fill();
          line(g,0,0,15,5,'#0b1a1050',2);
          // Raised cup rim, shaded ferrule and flagpole. Keep the real cup coordinates.
          g.save();
          g.lineWidth=1.2;g.strokeStyle='#e9eda7';
          g.beginPath();g.ellipse(0,0,6.9,3.7,0,0,Math.PI);g.stroke();
          line(g,.8,0,.8,-29,'#53351d',2.3);
          line(g,0,0,0,-29,'#fff5d4',1.5);
          line(g,0,-1,0,-6,'#c87231',1.7);
          g.restore();
          // the flag stirs in the wind (still when less motion is asked for)
          const wave=calm.matches ? 0 : Math.sin(a.time*3.1)*1.8;
          g.fillStyle='#b73437'; g.beginPath(); g.moveTo(0,-30);
          g.quadraticCurveTo(10,-31+wave,20,-26+wave*.5);
          g.quadraticCurveTo(10,-21-wave*.6,0,-19); g.fill();
          g.fillStyle='#ffffff26'; g.beginPath(); g.moveTo(0,-30);
          g.quadraticCurveTo(10,-31+wave,20,-26+wave*.5); g.lineTo(0,-26); g.fill();
          label(g,hole+1,6,-23,7,'#fff');
        });
        if (!moving && !v.ended && !tele.tv && !tele.far(who)) {
          // the guide is windless: where a clean shot would go in still air, never the true landing
          const f=plan(stage ? target : a.aim,{ wind:false, power: stage ? Math.max(.05,needle) : .75 });
          dash(g,b.x,b.y,f.landX,f.landY,'#fff6cdbb',1.6,[2,6]);
          reticle(g,f.x,f.y);
          // The head follows the aim, with a short backswing while setting power.
          const heading=Math.atan2(f.landY-b.y,f.landX-b.x);
          g.save();g.translate(b.x,b.y);g.rotate(heading);
          g.translate(-13-(stage?10*needle:0),0);
          const metal=g.createLinearGradient(-4,0,4,0);
          metal.addColorStop(0,'#43352c');metal.addColorStop(.4,'#f5edda');metal.addColorStop(1,'#746764');
          line(g,0,4,-17,28,'#1d231e65',3.5);line(g,0,4,-17,28,'#cfc8b7',2);
          line(g,-13,22,-18,29,'#673725',3.4);
          g.fillStyle=metal;g.beginPath();g.ellipse(0,0,clubIndex===2?2.6:4,7,0,0,Math.PI*2);g.fill();g.restore();
        }
        windFlag(g);
        if (verdict && a.time-verdict.t < 1 && !v.ended) {
          const miss=Math.abs(verdict.err);
          v.upright(g,b.x,b.y,()=>tagPill(g,v,miss<=.03 ? '나이스!' : verdict.err>0 ? '일찍 → 휨' : '늦게 ← 휨',0,-v.px(26),
            miss<=.03 ? '#7a5a18e6' : '#3b4752e6'));
        }
        if (flight && flight.age > 0) {
          const t = flight.age/flight.duration;
          const prev = Math.max(0,t-.045);
          const prevHeight = 4*prev*(1-prev)*flight.peak;
          const tailX = flight.originX+(flight.landX-flight.originX)*prev-dx*prevHeight;
          const tailY = flight.originY+(flight.landY-flight.originY)*prev-dy*prevHeight;
          line(g,tailX,tailY,b.x-dx*height,b.y-dy*height,'#fff7dcc9',2);
        }
        contact(g,v,b.x,b.y,b.r+height*.06,.52-height*.004);
        const size=12+height*.07;
        if (!sprite(g,v,'golf-ball',b.x-dx*height,b.y-dy*height,size,size))
          orb(g,v,{...b,x:b.x-dx*height,y:b.y-dy*height});
        flash(g,a,v);
      },
    };
  },
);
for (const id of [32, 35])
  sport(
    id,
    id === 32
      ? '나인볼입니다. 흰 공으로 남은 가장 낮은 번호를 먼저 맞혀야 합니다. 올바른 샷으로 9번을 넣으면 승리합니다. 파울 뒤에는 흰 공 위치를 고를 수 있습니다.'
      : '스트라이커로 내 색 원반을 네 모서리 포켓에 넣으세요. 퀸을 넣으면 다음 한 수 안에 내 돌을 넣어 커버합니다. 내 돌을 먼저 마무리하면 승리합니다.',
    (a) => {
      const tele = remote(a), [n0, n1] = tele.names;
      const duo = !!tele.link || !!a.ui?.duo, me = n0 || (duo ? '1P' : '나'), my = n0 || (duo ? '1P' : '내'), foe = n1 || (duo ? '2P' : '상대');
      const theirs = () => (tele.link ? tele.far(turn) : turn && !duo);
      const carrom = id === 35,
        stillMoving = carrom ? '원반이 멈추면 칠 수 있어요' : '공이 멈추면 칠 수 있어요';
      const v = table(a, carrom ? 'square' : 'turn', (pt) => hit(pt), {
        dragPlaces: () => placing,
        rolling: carrom ? '스트라이커가 미끄러지는 중…' : '공이 굴러가는 중…',
        flip: carrom && tele.pad && tele.link.seat === 1,
        wait: () => (theirs() ? '상대 차례예요 · 잠시만요' : moving ? stillMoving : tele.held()),
      });
      const pockets = (carrom ? [150, 450] : [25, 300, 575]).flatMap((x) =>
        [25, 335].map((y) => ({ x, y })),
      );
      const pieces = [],
        cue = ball(130, 180, carrom ? 10 : 8, cream);
      let turn = 0,
        moving = false,
        first = null,
        down = [],
        scratch = false,
        queenOwner = null,
        cover = null,
        freeCue = false,
        placing = false,
        rail = false,
        recap = '';
      const sunk = [0, 0];
      const palette = [
        '#efb841',
        '#4c81ba',
        '#e36155',
        '#945e9d',
        '#ed903a',
        '#449369',
        '#a85447',
        '#2e343c',
        '#ebbe54',
      ];
      for (let i = 0; i < (carrom ? 19 : 9); i++) {
        let x, y;
        if (carrom) {
          const t = i === 0 ? 0 : (((i - 1) % (i <= 6 ? 6 : 12)) * Math.PI * 2) / (i <= 6 ? 6 : 12),
            r = i === 0 ? 0 : i <= 6 ? 20 : 40;
          x = 300 + r * Math.cos(t);
          y = 180 + r * Math.sin(t);
        } else {
          const slots = [
            [0, 0],
            [1, -0.5],
            [1, 0.5],
            [2, -1],
            [2, 1],
            [3, -0.5],
            [3, 0.5],
            [4, 0],
            [2, 0],
          ];
          x = 395 + slots[i][0] * 15;
          y = 180 + slots[i][1] * 17;
        }
        pieces.push(
          ball(
            x,
            y,
            carrom ? 9 : 8,
            carrom ? (i === 0 ? red : i % 2 ? cream : '#272738') : palette[i],
            { n: i + 1, side: i === 0 ? 2 : i % 2 ? 0 : 1, live: true },
          ),
        );
      }
      const resetCue = () => {
        cue.x = carrom ? 300 : turn ? 470 : 130;
        cue.y = carrom ? (turn ? 67 : 293) : 180;
        cue.vx = cue.vy = 0;
        for (let i = 0; i < 50 && pieces.some((v) => v.live && dist(v, cue) < v.r + cue.r + 1); i++)
          cue.y = 35 + ((i * 23) % 285);
      };
      const lowest = () => pieces.filter((b) => b.live).reduce((m, b) => (!m || b.n < m.n ? b : m), null);
      const left = (side) => pieces.filter((v) => v.live && v.side === side).length,
        board = carrom ? scoreboard(a) : null;
      function tally(final = false) {
        const goal = lowest();
        board?.(
          [0, 1].map((q) => ({
            name: q ? foe + ' · 검은 원반' : me + ' · 흰 원반',
            big: String(left(q)),
            sub: queenOwner === q ? '퀸 획득' : cover === q ? '퀸 커버 차례' : '',
            on: !final && turn === q,
          })),
        );
        a.score(
          carrom
            ? ['남은 원반', me + ' ' + left(0) + ' · ' + foe + ' ' + left(1)]
            : ['남은 공 ' + pieces.filter((v) => v.live).length + '개', goal && !final ? '목표 ' + goal.n + '번' : ''],
        );
      }
      function info() {
        tally();
        const hint = theirs()
          ? ''
          : !carrom && freeCue
            ? '흰 공 옮기기 가능'
            : carrom && cover === turn
              ? '퀸 커버 · ' + (duo ? '자기' : '내') + ' 원반을 넣으세요'
              : '';
        a.status((turn ? foe : me) + '의 샷' + [recap, hint].filter(Boolean).map((s) => ' · ' + s).join(''));
      }
      function shot(pt, power) {
        if (moving) return;
        rest = pack();
        down = [];
        first = null;
        scratch = false;
        rail = false;
        freeCue = placing = false;
        moving = true;
        shoot(cue, pt, 130 + power * 600);
        // cue tip on the ball, or a fingernail on the striker: louder with power, softer for the opponent
        v.sound(carrom ? 'pv-flick' : 'cue', { gain: (0.5 + power * 0.6) * (theirs() ? 0.7 : 1), x: cue.x, y: cue.y });
        if (!carrom) v.spray(cue.x, cue.y, { color: '#7fb4d6', count: 4, speed: 40, life: 0.3, size: 2 });
        if (!theirs()) a.buzz(power > 0.85 ? 'heavy' : 'commit');
        tele.changed();
      }
      // closing speed of two overlapping bodies, read before collide() separates them
      function closing(p, q) {
        const dx = q.x - p.x,
          dy = q.y - p.y,
          d = Math.hypot(dx, dy) || 0.001;
        return d < p.r + q.r ? ((p.vx - q.vx) * dx + (p.vy - q.vy) * dy) / d : 0;
      }
      // a ball or disc drops: rattle in the pocket (rising with each one this shot), a ring, chips
      function dropped(b, p) {
        const big = !carrom ? b.n === 9 : b.side === 2;
        v.sound(carrom ? 'pv-net' : 'pocket', { gain: big ? 1.1 : 0.9, pitch: b === cue ? -3 : Math.min(down.length, 4) * 2, x: p.x, y: p.y });
        v.pulse(p.x, p.y, { from: 10, to: big ? 34 : 24, color: b === cue ? '#ff6a52' : big ? gold : '#fff6dc', width: big ? 4 : 3, life: big ? 0.5 : 0.36 });
        if (b !== cue) v.spray(p.x, p.y, { color: [b.color, '#fff6dc'], count: big ? 18 : 9, speed: big ? 120 : 80, life: 0.45, size: 2.6 });
        v.shake(big ? 3 : 1.4, big ? 0.24 : 0.14);
        if (big) {
          v.stop(0.08);
          v.glow(gold, 0.18);
        }
        if (!theirs() && b !== cue) buzz(big ? 'heavy' : 'capture');
      }
      // Difficulty (ui.level). 보통: the nearest pocket for the first ball (carrom: the first own
      // piece), aim off by up to ±3, power 0.77. 쉬움: the aim error is four times as wide on both
      // axes and the power wanders (0.6–0.92). 어려움: the straightest cut over every pocket (and
      // every own piece at carrom), aim error a third as wide, power from the distance.
      function ai() {
        if (tele.pad) return;
        const level = tele.level;
        // The last disk cannot end the game while the queen is uncovered.
        const seekQueen = carrom && queenOwner === null && pieces[0].live && left(turn)<=3;
        let obj = seekQueen ? pieces[0] : carrom
          ? pieces.find((b) => b.live && b.side === turn)
          : pieces.find((b) => b.live);
        if (!obj) return;
        let pocket = pockets.reduce((b, p) => (dist(obj, b) < dist(obj, p) ? b : p));
        if ((carrom && level !== 'easy') || level === 'hard' || level === 'hell') {
          let bestCut = -Infinity;
          const candidates = carrom && !seekQueen && level!=='normal' ? pieces.filter(b=>b.live && b.side===turn) : [obj];
          for (const o of candidates)
            for (const p of pockets) {
              const l = dist(o, p),
                gx = o.x + ((o.x - p.x) * (cue.r+o.r)) / l,
                gy = o.y + ((o.y - p.y) * (cue.r+o.r)) / l,
                cut = ((gx - cue.x) * (p.x - o.x) + (gy - cue.y) * (p.y - o.y)) / ((Math.hypot(gx - cue.x, gy - cue.y) || 1) * l) - l / 1500;
              const blocked = (from,to,r) => {
                const dx=to.x-from.x,dy=to.y-from.y;
                return pieces.some(b=>{
                  if(!b.live||b===o)return false;
                  const t=clamp(((b.x-from.x)*dx+(b.y-from.y)*dy)/(dx*dx+dy*dy||1),0,1);
                  return Math.hypot(from.x+t*dx-b.x,from.y+t*dy-b.y)<r+b.r;
                });
              };
              const value = carrom ? cut - (blocked(cue,{x:gx,y:gy},cue.r)?1.4:0) - (blocked(o,p,o.r)?.8:0) : cut;
              if (value > bestCut) { bestCut = value; obj = o; pocket = p; }
            }
        }
        const len = dist(obj, pocket),
          spread = level === 'easy' ? 4 : level === 'hell' ? 0.029 : level === 'hard' ? 0.33 : 1,
          power = level === 'easy' ? 0.6 + Math.random() * 0.32 : (level === 'hard' || level === 'hell') ? clamp(0.6 + (dist(cue, obj) + len) / 1400, 0.62, 0.92) : 0.77;
        shot(
          {
            x: obj.x + ((obj.x - pocket.x) * (cue.r+obj.r)) / len + (random(7) - 3) * spread,
            y: obj.y + ((obj.y - pocket.y) * (cue.r+obj.r)) / len + (level === 'easy' ? (random(7) - 3) * 4 : 0),
          },
          power,
        );
      }
      function restore(b) {
        b.returnedAt=a.time;
        b.live = true;
        b.x = 300;
        b.y = 180;
        b.vx = b.vy = 0;
        for (
          let i = 0;
          i < 40 && pieces.some((v) => v !== b && v.live && dist(v, b) < v.r + b.r);
          i++
        ) {
          b.x = 275 + ((i * 31) % 110);
          b.y = 120 + ((i * 19) % 110);
        }
      }
      // the game is decided: result jingle and haptic, confetti over the table
      function won(mine) {
        if (typeof cardAudio !== 'undefined') cardAudio.result?.(mine ? 'win' : 'loss');
        buzz(mine ? 'win' : 'lose');
        if (mine) v.spray(300, 150, { color: [gold, '#fff6dc', red, blue], count: 30, speed: 170, life: 0.9, size: 3.4, gravity: 160 });
      }
      function settle() {
        moving = false;
        let keeps = false,
          foul = scratch,
          crowned = false;
        const mover = turn;
        if (carrom) {
          const own = down.some((b) => b.side === turn),
            queen = pieces[0],
            owner = queenOwner,
            pending = cover === turn,
            queenIn = down.includes(queen);
          if (scratch) {
            const penalty = pieces.find((v) => !v.live && v.side === turn);
            if (penalty) restore(penalty);
          }
          if (down.includes(queen) || cover === turn) {
            if (own && !scratch) {
              queenOwner = turn;
              cover = null;
            } else if (down.includes(queen) && !scratch) {
              cover = turn;
            } else {
              restore(queen);
              cover = null;
            }
          }
          keeps = !scratch && (own || cover === turn);
          // queen covered: a crown; queen in and waiting for its cover: a chime; cover missed: it goes back
          if (queenOwner !== owner) {
            crowned = true;
            v.sound('crown', { gain: mover ? 0.6 : 0.85, delay: 0.12 });
            v.glow(gold, 0.2);
          } else if (cover === turn && !pending) v.sound('chime', { gain: 0.8, delay: 0.1 });
          else if ((queenIn || pending) && !scratch) v.sound('miss', { gain: 0.7, delay: 0.1 });
          for (const side of [0, 1])
            if (!pieces.some((v) => v.live && v.side === side)) {
              if (queenOwner !== null) {
                tally(true);
                tele.over((side ? foe : me) + ' 승리', side, ['남은 원반 ' + me + ' ' + left(0) + ' · ' + foe + ' ' + left(1), '퀸은 ' + (queenOwner ? foe : me)]);
                tele.changed();
                a.finish(
                  (side ? foe : me) + ' 승리',
                  '남은 원반 ' + me + ' ' + left(0) + ' · ' + foe + ' ' + left(1) + ' · 퀸은 ' + (queenOwner ? foe : me),
                );
                won(duo || !side);
                return;
              }
              restore(pieces.find((v) => v.side === side));
            }
        } else {
          const target = Math.min(...[...pieces.filter((b) => b.live), ...down].map((b) => b.n));
          foul = scratch || first !== target || (!down.length && !rail);
          freeCue = foul;
          const nine = pieces[8];
          sunk[turn] += down.filter((b) => b !== nine || !foul).length;
          if (down.includes(nine)) {
            if (!foul) {
              tally(true);
              tele.over((turn ? foe : me) + ' · 9번 포켓 승리', turn, ['넣은 공 ' + me + ' ' + sunk[0] + ' · ' + foe + ' ' + sunk[1]]);
              tele.changed();
              a.finish(
                (turn ? foe : me) + ' · 9번 포켓 승리',
                '넣은 공 ' + me + ' ' + sunk[0] + ' · ' + foe + ' ' + sunk[1],
              );
              won(!theirs());
              return;
            }
            restore(nine);
          }
          keeps = down.length && !foul;
        }
        const who = turn ? foe : my;
        recap = scratch
          ? who + ' 스크래치'
          : foul
            ? who + ' 파울'
            : down.length
              ? (carrom ? '원반 ' + down.length + '개' : down.map((b) => b.n + '번').join('·')) + ' 포켓'
              : '';
        if (!keeps) turn = 1 - turn;
        if (carrom || scratch) resetCue();
        info();
        // a foul or scratch is called out; the turn coming back gets the gentle ping
        if (foul) {
          v.sound('miss', { gain: mover ? 0.6 : 0.85, delay: 0.08 });
          if (!mover) buzz('refuse');
        } else if (turn === 0 && mover === 1 && !crowned) v.sound('turn', { gain: 0.6, delay: 0.15 });
        if (down.length && !foul) a.ui.fx?.(document.querySelectorAll('#score .pv-seg, .pv-tally-side b'), 'bump');
        if (theirs()) a.after(0.65, ai);
        tele.changed();
      }
      if (carrom) resetCue();
      a.aim = carrom ? { x: 300, y: 180 } : { x: 395, y: 180 };
      a.force();
      meter(a);
      info();
      const where = carrom
        ? null
        : a.button('흰 공 놓기', () => {
            if (placing) {
              // second press cancels the mode
              placing = false;
              info();
            } else if (!theirs() && !moving && freeCue) {
              placing = true;
              a.status('흰 공 놓을 곳을 누르세요 · 끌면 미리보기');
            }
          });
      if (where) {
        where.disabled = true;
        where.classList.add('pv-place');
        where.setAttribute('aria-pressed', 'false');
      }
      const hit = (pt) => {
        if (theirs()) return '상대 차례예요 · 잠시만요';
        if (moving) return stillMoving;
        if (tele.held()) return tele.held();
        if (placing) {
          const pos = { x: clamp(pt.x, 35, 565), y: clamp(pt.y, 35, 325) };
          if (
            pieces.some((v) => v.live && dist(v, pos) < v.r + cue.r + 1) ||
            pockets.some((v) => dist(v, pos) < 20)
          )
            return '공·포켓과 떨어진 곳을 고르세요';
          Object.assign(cue, pos);
          v.sound('pv-set', { x: pos.x, y: pos.y });
          v.pulse(pos.x, pos.y, { from: cue.r, to: cue.r + 10, color: '#7fe0a0', width: 2, life: 0.3 });
          a.buzz('commit');
          placing = false;
          recap = '';
          info();
          return false;
        }
        if (tele.pad) {
          a.buzz(a.power > 0.85 ? 'heavy' : 'commit');
          a.status('쳤어요 · TV를 보세요');
          tele.send(v, { x: pt.x, y: pt.y, p: a.power, cx: cue.x, cy: cue.y });
          return false;
        }
        shot(pt, a.power);
      };
      key(a, '샷', v.shoot, v);
      const pack = () => JSON.stringify({ turn, queenOwner, cover, freeCue, recap, sunk, cue: [cue.x, cue.y], at: pieces.map((b) => [b.x, b.y, b.live ? 1 : 0]) });
      let rest = '';
      tele.install({
        actor: () => (v.ended || moving || theirs() ? -1 : turn),
        state: () => (moving ? rest : pack()),
        load(state) {
          const s = JSON.parse(state);
          tele.arrived();
          ({ turn, queenOwner, cover, freeCue, recap } = s);
          sunk[0] = s.sunk[0]; sunk[1] = s.sunk[1];
          Object.assign(cue, { x: s.cue[0], y: s.cue[1], vx: 0, vy: 0 });
          s.at.forEach(([x, y, live], i) => Object.assign(pieces[i], { x, y, live: !!live, vx: 0, vy: 0 }));
          moving = placing = scratch = false;
          down = [];
          const goal = lowest();
          a.aim = carrom || !goal ? { x: 300, y: 180 } : { x: goal.x, y: goal.y };
          info();
          if (tele.tv && theirs()) a.after(0.65, ai);
        },
        auto() { if (!moving && !v.ended) ai(); },
        fire(s) {
          if (moving || theirs()) return;
          // the cue ball in hand, or the striker along its base line: only where the table allows it
          const clear = (x, y, gap) => !pieces.some((b) => b.live && Math.hypot(b.x - x, b.y - y) < b.r + cue.r + gap);
          if (carrom) {
            const x = clamp(s.cx, 175, 425);
            if (clear(x, cue.y, 0)) cue.x = x;
          } else if (freeCue) {
            const x = clamp(s.cx, 35, 565), y = clamp(s.cy, 35, 325);
            if (clear(x, y, 0) && !pockets.some((p) => Math.hypot(p.x - x, p.y - y) < 20)) Object.assign(cue, { x, y });
          }
          a.power = clamp(s.p, 0.05, 1);
          const pt = { x: s.x, y: s.y };
          if (dist(pt, cue) < 0.01) return;
          shot(pt, a.power);
          v.fired();
        },
      });
      const felt = carrom ? [136, 17, 328, 326] : [17, 17, 566, 326],
        box = carrom ? [138, 19, 462, 341] : [19, 19, 581, 341];
      // The table itself never changes: wood, cloth, cushions, sights and pocket mouths are painted
      // once per view into a layer (the cloth and maple artwork over the procedural grain).
      function tableTop(q) {
        const [x, y, w, h] = felt,
          turned = v.turned;
        const wood = q.createLinearGradient(0, 0, 600, 360);
        wood.addColorStop(0, carrom ? '#a9794d' : '#7a4a2a');
        wood.addColorStop(1, carrom ? '#6a4630' : '#472a18');
        q.fillStyle = wood;
        q.fillRect(0, 0, 600, 360);
        texture(q, 'wood', 0, 0, 600, 360, 0.9);
        let ok = material(q, 'walnut', 0.5);
        if (carrom) {
          // the board's own frame inside the wider table
          q.fillStyle = '#5b351f';
          q.fillRect(x - 13, y - 13, w + 26, h + 26);
          texture(q, 'wood', x - 13, y - 13, w + 26, h + 26, 0.8);
          bevel(q, x - 13, y - 13, w + 26, h + 26, 13, '#00000000', '#2a160ccc', turned);
        } else bevel(q, 0, 0, 600, 360, 9, '#00000000', '#00000000', turned);
        q.fillStyle = carrom ? '#dfa974' : '#1f6b56';
        q.fillRect(x, y, w, h);
        texture(q, carrom ? 'wood' : 'felt', x, y, w, h, carrom ? 0.55 : 1);
        ok = material(q, carrom ? 'maple' : 'felt', 0.67, x, y, w, h) && ok;
        vignette(q, x, y, w, h, carrom ? 0.45 : 0.75);
        if (carrom) {
          circle(q, 300, 180, 62, '#9a553a', true);
          line(q, 173, 67, 427, 67, '#9a553a', 3);
          line(q, 173, 293, 427, 293, '#9a553a', 3);
          for (const yy of [67, 293]) for (const xx of [173, 427]) ring(q, xx, yy, 7, '#9a553a', 2);
          q.beginPath();
          for (let j = 0; j <= 16; j++) {
            const angle = (j * Math.PI) / 8,
              radius = j % 2 ? 8 : 26;
            const px = 300 + Math.cos(angle) * radius,
              py = 180 + Math.sin(angle) * radius;
            if (j === 0) q.moveTo(px, py);
            else q.lineTo(px, py);
          }
          q.fillStyle = '#b8402f33';
          q.fill();
          q.lineWidth = 2;
          q.strokeStyle = '#9a553a';
          q.stroke();
        } else {
          // head string and foot spot
          line(q, 158, 23, 158, 337, '#d9f1e01f', 1);
          ring(q, 395, 180, 2.5, '#d9f1e055', 1.5);
        }
        cushions(q, turned);
        for (const p of pockets) {
          // the pocket mouth: a leather collar and the dark throat under the hole
          q.fillStyle = carrom ? '#3b2416' : '#2a1a10';
          q.beginPath();
          q.ellipse(p.x, p.y, 19.6, 19.6, 0, 0, Math.PI * 2);
          q.fill();
          q.strokeStyle = '#d9b47755';
          q.lineWidth = 1;
          q.beginPath();
          q.ellipse(p.x, p.y, 19.1, 19.1, 0, 0, Math.PI * 2);
          q.stroke();
          q.fillStyle = '#050807';
          q.beginPath();
          q.ellipse(p.x, p.y, 16.2, 16.2, 0, 0, Math.PI * 2);
          q.fill();
        }
        return ok;
      }
      function cushions(g, turned) {
        const [x, y, w, h] = felt;
        if (carrom) {
          // inner frame bevel: dark lip toward the play field, light edge on top
          g.save();
          g.lineWidth = 5;
          g.strokeStyle = '#5a321f99';
          g.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
          g.lineWidth = 1.2;
          g.strokeStyle = '#ffe2b366';
          g.strokeRect(x + 5.5, y + 5.5, w - 11, h - 11);
          g.restore();
          return;
        }
        // Six rubber cushions between the pockets. Each nose lies on the line the balls bounce
        // off (19 / 341 / 19 / 581); the faces toward the lamp are lighter.
        const strip = (pts, face) => {
          g.fillStyle = face;
          g.beginPath();
          pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
          g.closePath();
          g.fill();
        };
        const lit = '#2c8c6e',
          mid = '#1e6b54',
          low = '#134b3b';
        for (const [x0, x1] of [[25, 300], [300, 575]]) {
          const a0 = x0 + (x0 === 25 ? 20 : 15),
            a1 = x1 - (x1 === 575 ? 20 : 15);
          strip([[a0 - 8, 9], [a1 + 8, 9], [a1, 19], [a0, 19]], lit);
          strip([[a0 - 8, 351], [a1 + 8, 351], [a1, 341], [a0, 341]], low);
          g.fillStyle = '#00000038';
          g.fillRect(a0, 19, a1 - a0, 3);
          g.fillStyle = '#b8f0d450';
          g.fillRect(a0 - 6, 9.5, a1 - a0 + 12, 1);
          g.fillStyle = '#9fe0c240';
          g.fillRect(a0, 340.2, a1 - a0, 0.8);
        }
        strip([[9, 37], [9, 323], [19, 315], [19, 45]], turned ? low : mid);
        strip([[591, 37], [591, 323], [581, 315], [581, 45]], turned ? lit : low);
        g.fillStyle = '#00000030';
        g.fillRect(turned ? 578 : 19, 45, 3, 270);
        // diamond sights on the rails
        g.fillStyle = '#f1e2bd';
        const gem = (cx, cy) => {
          g.beginPath();
          g.moveTo(cx, cy - 2.6);
          g.lineTo(cx + 2, cy);
          g.lineTo(cx, cy + 2.6);
          g.lineTo(cx - 2, cy);
          g.fill();
        };
        for (let k = 1; k < 8; k++) if (k !== 4) [4.5, 355.5].forEach((yy) => gem(17 + (566 * k) / 8, yy));
        for (let k = 1; k < 4; k++) [4.5, 595.5].forEach((xx) => gem(xx, 17 + (326 * k) / 4));
      }
      // The hole itself, every frame (the arcade QA finds the pockets by this arc); its shading
      // never moves, so the gradient is built once.
      function pocket(g, p) {
        circle(g, p.x, p.y, 15, gradient(g, p.key || (p.key = 'hole' + p.x + ':' + p.y), () => {
          const hole = g.createRadialGradient(p.x - 3, p.y - 4, 2, p.x, p.y, 15);
          hole.addColorStop(0, '#000');
          hole.addColorStop(0.64, '#070d0b');
          hole.addColorStop(0.73, '#15231c');
          hole.addColorStop(0.81, '#060705');
          hole.addColorStop(0.86, carrom?'#805126':'#65432a');
          hole.addColorStop(0.89, carrom?'#f7c275':'#b88247');
          hole.addColorStop(1, '#2b3a33');
          return hole;
        }));
      }
      // Rolling is shown by what is printed on a ball: the number spot drifts across its face and
      // the nine's stripe turns. Cosmetic state kept beside the physics, never read by the rules.
      function rolled(b) {
        if (b.seenX === undefined) {
          b.seenX = b.x;
          b.seenY = b.y;
          b.rollX = b.rollY = 0;
        }
        const mx = b.x - b.seenX,
          my = b.y - b.seenY;
        b.seenX = b.x;
        b.seenY = b.y;
        if (calm.matches || Math.abs(mx) + Math.abs(my) > 40) return;
        b.rollX += mx;
        b.rollY += my;
      }
      function poolBall(g, b) {
        rolled(b);
        const r = b.r,
          [dx, dy] = v.below,
          [ax, ay] = v.across,
          nine = b.n === 9;
        shadow(g, b.x + (ax * 0.2 + dx * 0.42) * r, b.y + (ay * 0.2 + dy * 0.42) * r, r * 1.3, r * 1.3, 0.45);
        g.fillStyle = nine ? '#f6efdc' : b.color;
        g.beginPath();
        g.arc(b.x, b.y, r, 0, Math.PI * 2);
        g.fill();
        globalThis.tableCast?.(g,'glass',b.x,b.y,r,nine?'#f6efdc':b.color);
        if (nine) {
          // the striped ball: a band across an ivory ball
          g.save();
          g.beginPath();
          g.ellipse(b.x, b.y, r, r, 0, 0, Math.PI * 2);
          g.clip();
          g.translate(b.x, b.y);
          g.rotate((b.rollX - b.rollY) / (r * 3));
          g.fillStyle = b.color;
          g.fillRect(-r, -r * 0.56, r * 2, r * 1.12);
          g.restore();
        }
        // the spot and its number (an ellipse: the arcade QA reads the number after the ball's arc)
        v.upright(g, b.x + Math.sin(b.rollX / r) * r * 0.26, b.y + Math.sin(b.rollY / r) * r * 0.26, () => {
          g.fillStyle = '#fff6e6';
          g.beginPath();
          g.ellipse(0, 0, 4.5, 4.5, 0, 0, Math.PI * 2);
          g.fill();
          label(g, b.n, 0, 3.2, 8.5, '#181c20');
        });
        if (!sphere(g, b.x, b.y, r, v.turned ? Math.PI / 2 : 0)) ring(g, b.x, b.y, r - 0.3, '#081a254d', 1);
      }
      // A wooden carrom coin: the artwork when it has loaded, else two lathe rings and a lit edge.
      const coinArt = ['pale-checker', 'dark-checker', 'red-disc'];
      function carromArt(g, b, name) {
        const image=window.WWComponentArt?.image('35-carrom/carrom-' + name);
        if (!image) return false;
        v.upright(g, b.x, b.y, () => {
          g.drawImage(image, -b.r, -b.r, b.r * 2, b.r * 2);
          ring(g,0,0,b.r*.69,name==='striker'?'#ca7636':'#f9cb87aa',.86);
          ring(g,0,0,b.r*.82,'#32140770',.6);
        });
        return true;
      }
      function coin(g, b) {
        if(b.returnedAt!=null&&a.time-b.returnedAt<1.2)ring(g,b.x,b.y,b.r+4,'#ffda78',2.6);
        if(globalThis.tableCast?.(g,'carrom-coin',b.x,b.y,b.r,['#efd9b4','#372e32','#ac2921'][b.side])){
          ring(g,b.x,b.y,b.r*.64,b.side===0?'#945221':'#f9cb87',.9);
          return;
        }
        if (carromArt(g, b, ['white','black','queen'][b.side])) return;
        const r = b.r,
          [dx, dy] = v.below,
          [ax, ay] = v.across;
        shadow(g, b.x + (ax * 0.16 + dx * 0.3) * r, b.y + (ay * 0.16 + dy * 0.3) * r, r * 1.25, r * 1.25, 0.5);
        g.fillStyle = b.color;
        g.beginPath();
        g.arc(b.x, b.y, r, 0, Math.PI * 2);
        g.fill();
        if (sprite(g, v, coinArt[b.side], b.x, b.y, r * 2, r * 2)) return;
        const lamp = Math.atan2(-(ay + dy), -(ax + dx));
        g.lineWidth = 1;
        g.strokeStyle = b.side === 1 ? '#ffffff30' : '#5a321f70';
        for (const k of [0.72, 0.4]) {
          g.beginPath();
          g.ellipse(b.x, b.y, r * k, r * k, 0, 0, Math.PI * 2);
          g.stroke();
        }
        g.lineWidth = 1.4;
        g.strokeStyle = '#ffffff66';
        g.beginPath();
        g.ellipse(b.x, b.y, r - 0.7, r - 0.7, 0, lamp - 1, lamp + 1);
        g.stroke();
        g.strokeStyle = '#00000066';
        g.beginPath();
        g.ellipse(b.x, b.y, r - 0.7, r - 0.7, 0, lamp + Math.PI - 1, lamp + Math.PI + 1);
        g.stroke();
      }
      // carrom is flicked with a finger: a fingertip behind the striker, cocked further for more power,
      // with short flick strokes. Drawn with ellipses and lines (the arcade QA reads arc radii).
      function flick(g, dir) {
        const pull = cue.r + 5 + a.power * 20,
          fx = cue.x - dir.x * pull,
          fy = cue.y - dir.y * pull,
          ang = Math.atan2(dir.y, dir.x);
        g.save();
        g.translate(fx, fy);
        g.rotate(ang);
        g.fillStyle = '#0b1a1440';
        g.beginPath();
        g.ellipse(-3, 3, 9, 7, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = gradient(g, 'fingertip', () => {
          const skin = g.createLinearGradient(0, -7, 0, 7);
          skin.addColorStop(0, '#f6cfa6');
          skin.addColorStop(1, '#c98b62');
          return skin;
        });
        g.beginPath();
        g.ellipse(-4, 0, 9, 6.5, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#fbe6d2';
        g.beginPath();
        g.ellipse(-1, 0, 4, 3.6, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
        // flick strokes between fingertip and striker, more of them for a harder flick
        const n = 1 + Math.round(a.power * 2);
        for (let k = 0; k < n; k++) {
          const off = (k - (n - 1) / 2) * 5,
            px = -dir.y * off,
            py = dir.x * off,
            s0 = cue.r + 3,
            s1 = pull - 8;
          if (s1 > s0)
            line(g, cue.x - dir.x * s0 + px, cue.y - dir.y * s0 + py, cue.x - dir.x * s1 + px, cue.y - dir.y * s1 + py, '#fff7df99', 1.4);
        }
      }
      function guide(g) {
        if (moving || theirs() || v.ended || tele.tv) return;
        if (placing) {
          // a see-through cue ball under the finger: green where it may go, red on a ball or pocket
          const pos = { x: clamp(a.aim.x, 35, 565), y: clamp(a.aim.y, 35, 325) },
            ok =
              !pieces.some((b) => b.live && dist(b, pos) < b.r + cue.r + 1) &&
              !pockets.some((p) => dist(p, pos) < 20),
            tone = ok ? '#7fe0a0' : '#ff6a52';
          dash(g, cue.x, cue.y, pos.x, pos.y, '#fff7df66', 1.4, [3, 5]);
          g.save();
          g.globalAlpha = 0.6;
          g.fillStyle = '#fff6e6';
          g.beginPath();
          g.ellipse(pos.x, pos.y, cue.r, cue.r, 0, 0, Math.PI * 2);
          g.fill();
          g.restore();
          ring(g, pos.x, pos.y, cue.r + 2.5, '#0b1a14aa', 4);
          ring(g, pos.x, pos.y, cue.r + 2.5, tone, 2);
          if (!ok) {
            line(g, pos.x - 4, pos.y - 4, pos.x + 4, pos.y + 4, tone, 2);
            line(g, pos.x - 4, pos.y + 4, pos.x + 4, pos.y - 4, tone, 2);
          }
          return;
        }
        if (dist(cue, a.aim) < 1) return;
        const dir = heading(cue, a.aim),
          lit = pieces.filter((b) => b.live),
          hitAt = cast(cue, dir, lit, box),
          gx = cue.x + dir.x * hitAt.t,
          gy = cue.y + dir.y * hitAt.t;
        if (carrom) flick(g, dir);
        else {
          // cue stick behind the ball, drawn back further for a harder shot
          const pull = cue.r + 7 + a.power * 26,
            sx = cue.x - dir.x * pull,
            sy = cue.y - dir.y * pull;
          line(g, sx + 2, sy + 3, sx - dir.x * 230 + 2, sy - dir.y * 230 + 3, '#0b1a1455', 7);
          line(g, sx, sy, sx - dir.x * 230, sy - dir.y * 230, '#6b4325', 6);
          line(g, sx, sy, sx - dir.x * 150, sy - dir.y * 150, '#e2c08a', 4.5);
          line(g,sx-dir.x*7+dir.y,sy-dir.y*7-dir.x,sx-dir.x*147+dir.y,sy-dir.y*147-dir.x,'#ffedbd',.85);
          for(let i=160;i<221;i+=6){
            const x=sx-dir.x*i,y=sy-dir.y*i;
            line(g,x+dir.y*2.6,y-dir.x*2.6,x-dir.y*2.6,y+dir.x*2.6,i%12===4?'#c99759':'#412724',1.3);
          }
          line(g, sx, sy, sx - dir.x * 5, sy - dir.y * 5, '#f6f1e4', 4.5);
          line(g, sx, sy, sx - dir.x * 1.5, sy - dir.y * 1.5, '#3c6f8e', 4.5);
        }
        dash(g, cue.x, cue.y, gx, gy, '#fff7dfd9', 1.6, [4, 5]);
        ring(g, gx, gy, cue.r - 0.4, '#fff7dfd9', 1.5);
        if (hitAt.ball) {
          // where the object ball goes: along the line of centres at contact, a short arrow
          const o = hitAt.ball,
            od = heading({ x: gx, y: gy }, o),
            reach = 30 + 40 * a.power,
            ex = o.x + od.x * (o.r + reach),
            ey = o.y + od.y * (o.r + reach);
          dash(g, o.x + od.x * o.r, o.y + od.y * o.r, ex, ey, '#0b1a14aa', 4, [6, 4]);
          dash(g, o.x + od.x * o.r, o.y + od.y * o.r, ex, ey, carrom ? '#ffe7a6' : '#ffd98a', 2, [6, 4]);
          const nx = -od.y, ny = od.x;
          line(g, ex, ey, ex - od.x * 7 + nx * 4.5, ey - od.y * 7 + ny * 4.5, '#ffd98a', 2);
          line(g, ex, ey, ex - od.x * 7 - nx * 4.5, ey - od.y * 7 - ny * 4.5, '#ffd98a', 2);
        }
        reticle(g, a.aim.x, a.aim.y, '#fff2c4');
      }
      let pull = null;
      function aimCue(p) {
        const end = v.map(p);
        if (!pull) return v.move(p);
        const dx = pull.x-end.x, dy = pull.y-end.y;
        if (carrom && Math.abs(dy)<8 && Math.abs(dx)>8) {
          const x = clamp(end.x,175,425);
          if (!pieces.some(o => o.live && Math.hypot(o.x-x,o.y-cue.y)<o.r+cue.r)) cue.x=x;
          return;
        }
        a.aim = {x:cue.x+dx*3,y:cue.y+dy*3};
        a.power = clamp(Math.hypot(dx,dy)/80,.05,1);
      }
      return {
        down(p) {
          const point = v.map(p);
          pull = !placing && !moving && !theirs() && dist(point,cue)<28 ? point : null;
          v.down(p);
        },
        move: aimCue,
        quiet: () => !moving && !theirs(),
        cancel() { pull = null; },
        tap(p) {
          if (!pull) return v.tap(p);
          const start = pull, end = v.map(p);
          if (dist(start,end)<8) { pull = null; return v.tap(p); }
          aimCue(p); pull = null;
          if (carrom && Math.abs(start.y-end.y)<8) return;
          v.shoot();
        },
        step(dt) {
          if (!moving) return;
          for (let k = 0; k < 3; k++) {
            const bodies = [...(scratch ? [] : [cue]), ...pieces.filter((v) => v.live)];
            for (const b of bodies) {
              advance(b, dt / 3, 0.976);
              const hole = pockets.find((p) => dist(p, b) < 16);
              if (hole) {
                dropped(b, hole);
                b.vx = b.vy = 0;
                if (b === cue) scratch = true;
                else {
                  b.live = false;
                  down.push(b);
                }
                continue;
              }
              if (
                first !== null &&
                (b.x - b.r <= 19 || b.x + b.r >= 581 || b.y - b.r <= 19 || b.y + b.r >= 341)
              )
                rail = true;
              const x0 = carrom ? 138 : 19,
                x1 = carrom ? 462 : 581,
                bank = Math.max(
                  (b.x < x0 + b.r && b.vx < 0) || (b.x > x1 - b.r && b.vx > 0) ? Math.abs(b.vx) : 0,
                  (b.y < 19 + b.r && b.vy < 0) || (b.y > 341 - b.r && b.vy > 0) ? Math.abs(b.vy) : 0,
                );
              if (bank) v.knock(carrom ? 'pv-frame' : 'cushion', bank / 480, b.x, b.y, { min: 0.12 });
              bounds(b, x0, 19, x1, 341, 0.85);
            }
            const live = bodies.filter((b) => (b === cue ? !scratch : b.live));
            for (let i = 0; i < live.length; i++)
              for (let j = i + 1; j < live.length; j++) {
                const speed = closing(live[i], live[j]);
                if (!collide(live[i], live[j])) continue;
                const opening = live[i] === cue && first === null;
                if (opening) first = live[j].n;
                if (speed <= 0) continue;
                // click scaled by impact speed; the cue ball's first contact always sounds
                const mx = (live[i].x + live[j].x) / 2,
                  my = (live[i].y + live[j].y) / 2;
                v.knock(carrom ? 'pv-coin' : 'ball', speed / 420, mx, my, { min: carrom ? 0.1 : 0.06, always: opening, pitch: carrom && live[i] !== cue ? 2 : 0 });
                // a hard break or a hard hit on the first ball shakes the table a little
                if (opening && speed > 380) {
                  v.shake(Math.min(3.5, speed / 170), 0.18);
                  v.spray(mx, my, { color: '#fff6dc', count: 6, speed: 90, life: 0.25, size: 2 });
                }
              }
          }
          if (![cue, ...pieces].some((b) => b.vx || b.vy)) settle();
        },
        draw(g) {
          v.begin(g);
          if (where && !v.ended) {
            where.disabled = moving || theirs() || !freeCue;
            if (!where.disabled) delete where.dataset.why;
            else
              where.dataset.why = theirs()
                ? '상대 차례예요 · 잠시만요'
                : moving
                  ? '공이 멈추면 옮길 수 있어요'
                  : '흰 공은 상대 파울 뒤에만 옮겨요';
            const label = placing ? '놓기 취소' : '흰 공 놓기';
            if (where.textContent !== label) where.textContent = label;
            if (where.getAttribute('aria-pressed') !== String(placing))
              where.setAttribute('aria-pressed', String(placing));
          }
          still(a, g, 'table' + v.mode, tableTop);
          pockets.forEach((p) => pocket(g, p));
          const goal = !carrom && !theirs() && !moving && !v.ended ? lowest() : null;
          for (const b of pieces) if (b.live) (carrom ? coin : poolBall)(g, b);
          // own pieces (carrom) or the ball that must be hit first (nine-ball)
          if (goal) ring(g, goal.x, goal.y, goal.r + 4, gold, 2, [3, 3]);
          if (carrom && !theirs() && !moving && !v.ended)
            for (const b of pieces.filter((p) => p.live && (p.side === turn || (queenOwner === null && p.side === 2))))
              ring(g, b.x, b.y, b.r + 2.5, '#fff2c48c', 1.2);
          guide(g);
          if (!scratch) {
            if(carrom&&globalThis.tableCast?.(g,'striker',cue.x,cue.y,cue.r,'#ffdd9c')){
              ring(g,cue.x,cue.y,cue.r*.73,'#944522',1.4);
              ring(g,cue.x,cue.y,cue.r*.39,'#a55827',1);
            }else if(!carrom||!carromArt(g,cue,'striker'))orb(g,v,cue);
            if (!carrom) {
              // a red training spot shows the cue ball's roll
              rolled(cue);
              g.fillStyle = '#c8463c';
              g.beginPath();
              g.ellipse(cue.x + Math.sin(cue.rollX / cue.r) * cue.r * 0.5, cue.y + Math.sin(cue.rollY / cue.r) * cue.r * 0.5, 1.2, 1.2, 0, 0, Math.PI * 2);
              g.fill();
            }
          }
          aimLens(g,a,v);
          flash(g, a, v);
        },
      };
    },
  );
// Physical tables run along world X. One camera maps both the painted pieces and touch input.
function laneCamera(front, back, width, perspective) {
  function project(x, y) {
    const depth = x / 600;
    const scale = width / (1 + perspective * depth);
    return { x: 300 + (y - 180) * scale,
      y: front - (front - back) * depth * (1 + perspective) / (1 + perspective * depth), scale };
  }
  function unproject(pt) {
    const t = clamp((front - pt.y) / (front - back), 0, 1);
    const depth = t / (1 + perspective - perspective * t);
    return { x: 600 * depth, y: 180 + (pt.x-300) * (1+perspective*depth)/width };
  }
  function segment(g, x, y, xx, yy, color, weight) {
    const a = project(x,y), b = project(xx,yy);
    line(g,a.x,a.y,b.x,b.y,color,weight);
  }
  return { project, unproject, segment };
}

sport(
  33,
  '레인 아래에서 공을 좌우로 놓고 핀을 향해 위로 밀어 굴리세요. 손가락을 휘며 밀면 공이 그쪽으로 휘는 훅이 걸립니다. 프레임마다 두 번 굴리고 스트라이크·스페어에는 다음 투구 점수가 더해집니다. 열 번째 프레임의 보너스 투구까지 진행합니다.',
  (a) => {
    const camera = laneCamera(357,140,2.1,1.85);
    // portrait: the alley view, cropped to the lane; elsewhere the full 5:3 picture
    const v = table(a, 'alley', (pt) => hit(camera.unproject(pt)), {
      aimed: '방향을 정했어요 · 굴리기로 굴려요',
      rolling: '공이 레인을 굴러가는 중…',
      wait: () => (flight ? '공이 굴러가는 중이에요' : ''),
    });
    // 같은 기기 2인: the bowlers change after every frame, each with a score sheet of their own.
    // TV mode (ww-tv.mjs): one to four phones bowl in turn the same way; each swipe comes from a phone.
    const tv = wwTv.active(33),
      duo = !!a.ui?.duo,
      fresh = () => ({ rolls: [], frames: [], marks: { strike: 0, spare: 0 } }),
      multi = () => duo || tv,
      count = () => (tv ? phones : duo ? 2 : 1),
      nameOf = (q) => (tv ? names[q] : q ? '2P' : '1P');
    let sheets = [0, 1].map(fresh),
      phones = 0,
      names = [],
      over = false,
      lastNote = '';
    let who = 0,
      { rolls, frames, marks } = sheets[0];
    let n = 1,
      frame = [],
      flight = false,
      struck = false,
      b,
      pins;
    function rack() {
      pins = range(10).map(i => {
        const row = Math.floor((Math.sqrt(8*i+1)-1)/2), col=i-row*(row+1)/2;
        const x=455+row*20,y=180+(col-row/2)*26;
        return ball(x,y,9,cream,{live:true,homeX:x,homeY:y});
      });
    }
    function total() {
      let score = 0,
        at = 0;
      frames.forEach((f, i) => {
        if (i === 9) {
          score += f.reduce((s, v) => s + v, 0);
          return;
        }
        const v = f.reduce((s, t) => s + t, 0);
        score += v;
        if (v === 10)
          score += (rolls[at + f.length] || 0) + (f.length === 1 ? rolls[at + 2] || 0 : 0);
        at += f.length;
      });
      return score;
    }
    function seat(q) {
      who = q;
      ({ rolls, frames, marks } = sheets[q]);
    }
    function totalOf(q) {
      const now = who;
      seat(q);
      const sum = total();
      seat(now);
      return sum;
    }
    function reset() {
      b = ball(75, 180, 14, '#3979a5');
    }
    rack();
    reset();
    a.aim = camera.project(480,180);
    a.force();
    meter(a);
    // A bowling score sheet in the felt above the lane on a portrait phone (CSS shows it only there):
    // X and / marks per frame and the running total once a frame's bonus balls are known.
    const sheetEl = document.createElement('div');
    sheetEl.className = 'pv-sheet';
    sheetEl.setAttribute('aria-hidden', 'true');
    a.canvas.before(sheetEl);
    function sheet() {
      const all = [...frames, ...(frame.length || n <= 10 ? [frame] : [])].slice(0, 10);
      let sum = 0,
        at = 0,
        known = true;
      sheetEl.replaceChildren(
        ...range(10).map((i) => {
          const f = all[i] || [],
            cell = document.createElement('div'),
            no = document.createElement('small'),
            mark = document.createElement('span'),
            run = document.createElement('b');
          cell.className = 'pv-frame' + (i === n - 1 && !v.ended ? ' is-now' : '');
          no.textContent = i + 1;
          mark.textContent =
            f
              .map((t, k) => {
                const prev = f[k - 1];
                if (t === 10 && (i === 9 ? k === 0 || prev === 10 || (k === 2 && prev + f[0] === 10) : k === 0)) return 'X';
                if (k && prev !== 10 && prev + t === 10 && (i < 9 || k === 1 || f[0] === 10)) return '/';
                return t ? String(t) : '-';
              })
              .join(' ') || ' ';
          if (i < frames.length && known) {
            const own = f.reduce((q, t) => q + t, 0),
              need = i < 9 && own === 10 ? (f.length === 1 ? 2 : 1) : 0,
              extra = rolls.slice(at + f.length, at + f.length + need);
            if (extra.length < need) known = false;
            else {
              sum += own + extra.reduce((q, t) => q + t, 0);
              run.textContent = sum;
            }
          }
          if (i < frames.length) at += f.length;
          if (!run.textContent) run.textContent = ' ';
          cell.append(no, mark, run);
          return cell;
        }),
      );
    }
    // score: frame, pins of the open frame, and the running total of finished frames
    function tally() {
      const open = frame.reduce((s, t) => s + t, 0);
      a.score([(multi() ? nameOf(who) + ' · ' : '') + n + ' / 10 프레임', (frame.length ? '이번 ' + open + '핀 · ' : '') + '합계 ' + total() + '점' + (duo ? ' · 상대 ' + totalOf(1 - who) + '점' : tv ? range(phones).filter((q) => q !== who).map((q) => ' · ' + nameOf(q) + ' ' + totalOf(q) + '점').join('') : '')]);
      sheet();
    }
    function info(note = '') {
      tally();
      a.status((note ? note + ' · ' : '') + (multi() ? nameOf(who) + ' 차례 · ' : '') + (frame.length ? frame.length + 1 + '구째 · ' : '') + (tv ? '폰에서 공을 굴리세요' : '핀 쪽을 누르세요'));
    }
    info();
    function hit(pt, hook = 0) {
      if (flight) return '공이 굴러가는 중이에요';
      if (pt.x <= b.x) return '공보다 핀 쪽을 누르세요';
      flight = true;
      shoot(b, pt, 300 + 500 * a.power);
      // A curved swipe puts side spin on the ball: it skids straight, then hooks after the break point.
      b.hook = hook;
      b.broke = false;
      // the ball set down, then a rumble that lasts until it reaches the pins
      const speed = 300 + 500 * a.power,
        to = Math.max(1, Math.ceil((440 - b.x) / speed / 0.3));
      v.sound('pv-release', { gain: 0.7 + a.power * 0.4 });
      a.seq('roll', Math.min(5, to + 1), { step: 0.3, fall: 0.92, gain: 0.6 + a.power * 0.4, delay: 0.04 });
      a.buzz(a.power > 0.85 ? 'heavy' : 'commit');
      struck = false;
      if (tv) wwTv.changed();
    }
    // where a lane point is painted, for effects
    const seen = (o) => camera.project(o.x, o.y);
    if (!tv) key(a, '굴리기', v.shoot, v);
    function settle() {
      flight = false;
      const knocked = pins.filter((v) => v.live && v.hit);
      knocked.forEach((v) => (v.live = false));
      rolls.push(knocked.length);
      frame.push(knocked.length);
      const last = frame.length,
        spare =
          last >= 2 &&
          frame[last - 2] < 10 &&
          frame[last - 2] + frame[last - 1] === 10 &&
          (last === 2 || frame[0] === 10),
        note =
          knocked.length === 10 && !spare
            ? '스트라이크!'
            : spare
              ? '스페어!'
              : knocked.length
                ? knocked.length + '핀 · 남은 '+pins.filter(p=>p.live).length+'핀'
                : '거터';
      if (spare) marks.spare++;
      else if (knocked.length === 10) marks.strike++;
      // strike: crowd, rising sparks and confetti on the deck; spare: sparks; nothing down: a miss
      const deck = camera.project(485, 180);
      if (knocked.length === 10 && !spare) {
        strikeAt = a.time;
        v.stop(0.06);
        v.sound('cheer', { gain: 0.75 });
        a.seq('spark', 4, { step: 0.07, rise: 3, delay: 0.08 });
        v.glow(gold, 0.2);
        v.spray(deck.x, deck.y - 30, { color: [gold, '#fff6dc', red], count: 26, speed: 150, life: 0.8, size: 3, gravity: 140 });
        buzz('win');
      } else if (spare) {
        a.seq('spark', 3, { step: 0.08, rise: 3 });
        v.spray(deck.x, deck.y - 30, { color: [gold, '#fff6dc'], count: 14, speed: 110, life: 0.6, size: 3, gravity: 120 });
        buzz('heavy');
      } else if (!knocked.length) v.sound('miss', { gain: 0.7 });
      const sum = frame.reduce((s, t) => s + t, 0),
        done =
          n < 10
            ? frame[0] === 10 || frame.length === 2
            : frame.length === 3 || (frame.length === 2 && sum < 10);
      if (done) {
        frames.push(frame);
        frame = [];
        if (tv && n === 10 && who === phones - 1) {
          const sums = range(phones).map(totalOf),
            order = range(phones).sort((p, q) => sums[q] - sums[p]),
            line = order.map((q) => nameOf(q) + ' ' + sums[q] + '점').join(' · ');
          over = true;
          lastNote = note;
          a.score(['10 / 10 프레임', line]);
          a.finish(phones > 1 && sums[order[0]] === sums[order[1]] ? '공동 1위' : nameOf(order[0]) + (phones > 1 ? ' 승리' : ' · ' + sums[0] + '점'), line);
          sheet();
          wwTv.changed();
          return;
        }
        if (duo && n === 10 && who === 1) {
          const [x, y] = [totalOf(0), totalOf(1)];
          a.score(['10 / 10 프레임', '1P ' + x + '점 · 2P ' + y + '점']);
          a.finish(x === y ? '무승부' : (x > y ? '1P' : '2P') + ' 승리', '1P ' + x + '점 · 2P ' + y + '점');
          sheet();
          if (typeof cardAudio !== 'undefined') cardAudio.result?.(x === y ? 'draw' : 'win');
          return;
        }
        if (!multi() && n === 10) {
          const final = total();
          a.score(['10 / 10 프레임', '합계 ' + final + '점']);
          const record = a.ui?.record;
          if (typeof record === 'function') try { record.call(a.ui, '최고 점수', final, { better: 'high', text: final + '점' }); } catch {}
          a.finish(
            '10프레임 · ' + final + '점' + (final === 300 ? ' 퍼펙트!' : ''),
            '스트라이크 ' + marks.strike + ' · 스페어 ' + marks.spare,
          );
          sheet();
          v.sound(final >= 100 ? 'crown' : 'line', { gain: 0.8, delay: 0.6 });
          return;
        }
        if (!multi() || who === count() - 1) n++;
        if (multi()) seat((who + 1) % count());
        rack();
        v.sound('pv-rack', { delay: 0.45 });
      } else if (pins.every((v) => !v.live)) {
        rack();
        v.sound('pv-rack', { delay: 0.45 });
      }
      reset();
      info(note);
      if (knocked.length) a.ui.fx?.(document.querySelectorAll('#score .pv-seg, .pv-sheet .is-now'), 'bump');
      lastNote = note;
      if (tv) wwTv.changed();
    }
    let grip = null, strikeAt = -10;
    // The alley by code, painted once: hall, pit, gutters, forty boards, arrows and dots. The
    // lane artwork covers it once it has loaded.
    function lane(q) {
      const P = (x, y) => camera.project(x, y),
        poly = (pts, fill) => {
          q.beginPath();
          pts.forEach(([x, y], i) => {
            const p = P(x, y);
            if (i) q.lineTo(p.x, p.y);
            else q.moveTo(p.x, p.y);
          });
          q.closePath();
          q.fillStyle = fill;
          q.fill();
        };
      const hall = q.createLinearGradient(0, 0, 0, 360);
      hall.addColorStop(0, '#4a2418');
      hall.addColorStop(0.4, '#2c1610');
      hall.addColorStop(1, '#1a0f0b');
      q.fillStyle = hall;
      q.fillRect(0, 0, 600, 360);
      texture(q, 'wood', 0, 0, 600, 150, 0.8);
      const far = P(640, 180).y,
        l = P(640, 22).x,
        r = P(640, 338).x;
      // the pit and the masking unit above it
      q.fillStyle = '#0a0706';
      q.fillRect(l - 6, far - 36, r - l + 12, 42);
      q.fillStyle = '#b08a48';
      q.fillRect(l - 14, far - 64, r - l + 28, 30);
      q.fillStyle = '#ffe9b066';
      q.fillRect(l - 14, far - 64, r - l + 28, 2);
      q.fillStyle = '#5a3f1c';
      q.fillRect(l - 14, far - 36, r - l + 28, 2.5);
      for (const [y0, y1] of [[22, 40], [320, 338]]) {
        poly([[0, y0], [640, y0], [640, y1], [0, y1]], '#17110d');
        poly([[0, y0 + 6], [640, y0 + 6], [640, y1 - 6], [0, y1 - 6]], '#3b2d22');
      }
      const wood = q.createLinearGradient(0, 357, 0, far);
      wood.addColorStop(0, '#e6bd7c');
      wood.addColorStop(1, '#c79a5c');
      poly([[0, 40], [640, 40], [640, 320], [0, 320]], wood);
      for (let i = 1; i < 20; i += 2) poly([[0, 40 + i * 14], [640, 40 + i * 14], [640, 54 + i * 14], [0, 54 + i * 14]], '#fff6dc14');
      q.lineWidth = 0.7;
      q.strokeStyle = '#6b411d55';
      for (let i = 1; i < 20; i++) {
        const p0 = P(0, 40 + i * 14),
          p1 = P(640, 40 + i * 14);
        q.beginPath();
        q.moveTo(p0.x, p0.y);
        q.lineTo(p1.x, p1.y);
        q.stroke();
      }
      poly([[440, 40], [640, 40], [640, 320], [440, 320]], '#fff3d620');
      // lamp glare down the middle of the oiled boards
      poly([[0, 150], [640, 168], [640, 192], [0, 210]], '#fffbe616');
      // foul line, approach dots, the seven arrows, the pin spots
      poly([[36, 40], [39, 40], [39, 320], [36, 320]], '#3b2416');
      for (let k = -3; k <= 3; k++) {
        const y = 180 + k * 35,
          x = 205 - Math.abs(k) * 14,
          d = P(18, y);
        poly([[x + 20, y], [x, y - 5], [x + 5, y], [x, y + 5]], '#7a2f1ecc');
        q.fillStyle = '#5a3418';
        q.beginPath();
        q.ellipse(d.x, d.y, 2.4, 1.2, 0, 0, Math.PI * 2);
        q.fill();
      }
      q.fillStyle = '#5a341855';
      for (let row = 0; row < 4; row++)
        for (let col = 0; col <= row; col++) {
          const s = P(455 + row * 20, 180 + (col - row / 2) * 26);
          q.beginPath();
          q.ellipse(s.x, s.y, 5.5 * s.scale, 2.6 * s.scale, 0, 0, Math.PI * 2);
          q.fill();
        }
      vignette(q, 0, 0, 600, 360, 0.8);
      return material(q, 'review-lane', 1);
    }
    // A pin by code (the artwork is used when it has loaded): the real silhouette, two red
    // stripes at the neck, enamel lit from the left.
    function paintPin(q, w, h) {
      q.scale(w / 20, h / 42);
      const body = () => {
        q.beginPath();
        q.moveTo(5.4, 41);
        q.bezierCurveTo(1.2, 34, 1.6, 24, 6.2, 16.5);
        q.bezierCurveTo(7.6, 13.6, 7.4, 12, 6.3, 9.6);
        q.bezierCurveTo(4.6, 5.4, 6.6, 1, 10, 1);
        q.bezierCurveTo(13.4, 1, 15.4, 5.4, 13.7, 9.6);
        q.bezierCurveTo(12.6, 12, 12.4, 13.6, 13.8, 16.5);
        q.bezierCurveTo(18.4, 24, 18.8, 34, 14.6, 41);
        q.closePath();
      };
      const enamel = q.createLinearGradient(2, 0, 18, 0);
      enamel.addColorStop(0, '#d9d2c2');
      enamel.addColorStop(0.32, '#fffdf6');
      enamel.addColorStop(0.6, '#f1eadb');
      enamel.addColorStop(1, '#a9a092');
      body();
      q.fillStyle = enamel;
      q.fill();
      q.save();
      body();
      q.clip();
      q.fillStyle = '#c8322c';
      q.fillRect(0, 11.1, 20, 1.7);
      q.fillRect(0, 14.1, 20, 1.7);
      q.fillStyle = '#00000024';
      q.fillRect(0, 38, 20, 4);
      q.fillStyle = '#ffffffa0';
      q.beginPath();
      q.ellipse(7.3, 5.6, 1.2, 2.3, 0.3, 0, Math.PI * 2);
      q.fill();
      q.beginPath();
      q.ellipse(6.3, 27, 1.4, 6, 0.08, 0, Math.PI * 2);
      q.fill();
      q.restore();
      body();
      q.strokeStyle = '#3a2f2666';
      q.lineWidth = 0.6;
      q.stroke();
    }
    // The ball by code, so it is seen to roll: three finger holes ride over the top as it travels
    // (phase: the distance rolled over its radius), under a highlight that stays put.
    const holes = [[-0.2, 0.2], [0.2, 0.2], [0, -0.22]];
    function bowlingBall(g, x, y, R, phase) {
      g.fillStyle = '#2c5fa6';
      g.beginPath();
      g.arc(x, y, R, 0, Math.PI * 2);
      g.fill();
      globalThis.tableCast?.(g,'glass',x,y,R,'#2c5fa6');
      g.fillStyle = '#0b1526';
      for (const [hx, hy] of holes) {
        const lift = phase + hy * 1.4,
          depth = Math.cos(lift);
        if (depth <= 0.12) continue;
        g.beginPath();
        g.ellipse(x + hx * R, y - Math.sin(lift) * R * Math.sqrt(1 - hx * hx), R * 0.13, R * 0.13 * depth, 0, 0, Math.PI * 2);
        g.fill();
      }
      if (!sphere(g, x, y, R)) ring(g, x, y, R - 0.5, '#081a2580', 1);
    }
    // The swipe's turn: the heading of its last third against its first third, once it has left
    // the ball. A left turn hooks left. Under 0.1 rad it rolls straight.
    function curl(path) {
      const n = path.length;
      if (n < 6) return 0;
      const k = Math.max(2, Math.floor(n / 3)),
        d1 = { x: path[k].x - path[0].x, y: path[k].y - path[0].y },
        d2 = { x: path[n - 1].x - path[n - 1 - k].x, y: path[n - 1].y - path[n - 1 - k].y },
        turn = Math.atan2(d1.x * d2.y - d1.y * d2.x, d1.x * d2.x + d1.y * d2.y);
      return Math.abs(turn) < 0.1 ? 0 : clamp(turn / 0.6, -1, 1);
    }
    // ── TV mode: the phones' aim pads ──
    let snap = null;
    const snapOf = () => ({ sheets, n, frame, who, live: pins.map((p) => p.live) });
    function tvView(k) {
      const mine = !over && !flight && who === k,
        sums = range(phones).map(totalOf),
        view = {
          kind: 'aim',
          turn: over ? '경기 종료' : flight ? nameOf(who) + '의 공이 굴러가는 중' : mine ? '내 차례' : nameOf(who) + '의 차례',
          prompt: mine ? '아래 레인을 위로 밀어 공을 굴리세요. 손가락을 휘며 밀면 훅이 걸립니다.' : over ? '' : 'TV를 보세요',
          aim: mine ? { pins: pins.filter((p) => p.live).length, ball: frame.length + 1 } : null,
          hand: null,
          info: [
            { label: Math.min(n, 10) + ' / 10 프레임' + (mine && frame.length ? ' · ' + (frame.length + 1) + '구째' : ''), secret: false, items: range(phones).map((q) => nameOf(q) + ' ' + sums[q] + '점' + (q === who && !over ? ' ◀' : '')) },
          ],
          moves: [],
          log: lastNote ? [lastNote] : [],
        };
      if (over) {
        const order = range(phones).sort((p, q) => sums[q] - sums[p]),
          place = order.findIndex((q) => sums[q] === sums[k]) + 1;
        view.over = { title: phones > 1 ? place + '위 · ' + sums[k] + '점' : sums[k] + '점', win: place === 1, lines: order.map((q, i) => i + 1 + '. ' + nameOf(q) + ' ' + sums[q] + '점') };
      }
      return view;
    }
    if (!tv) wwTv.offer();
    else {
      a.ui.unrecorded = true;
      wwTv.install({
        id: 33,
        name: '볼링',
        least: 1,
        most: 4,
        computers: false,
        begin(p, list) {
          phones = p;
          names = list;
          sheets = range(p).map(fresh);
          seat(0);
          n = 1;
          frame = [];
          over = false;
          rack();
          reset();
          info();
          snap = snapOf();
        },
        resume(state, p, list) {
          const saved = JSON.parse(state);
          phones = p;
          names = list;
          sheets = saved.sheets;
          n = saved.n;
          frame = saved.frame;
          rack();
          pins.forEach((q, i) => (q.live = saved.live[i] !== false));
          seat(saved.who);
          reset();
          info();
          snap = saved;
          return true;
        },
        actor: () => (over || flight ? -1 : who),
        view: tvView,
        answer() {},
        aim(k, shot) {
          if (over || flight || k !== who) return;
          b.y = clamp(180 + clamp(shot.s, -1, 1) * 90, 90, 270);
          a.power = clamp(shot.p, 0.1, 1);
          const hook = Math.abs(shot.h) < 0.05 ? 0 : clamp(shot.h, -1, 1),
            why = hit({ x: 480, y: b.y + clamp(shot.d, -1.2, 1.2) * (480 - b.x) }, hook);
          if (!why) v.fired(hook ? '훅 ' + (hook < 0 ? '← ' : '→ ') + '· 공이 휘어 들어가요' : undefined);
        },
        // A player who has left: a ball at the middle of the pins that stand, as far off as a casual player's.
        auto(k) {
          const up = pins.filter((q) => q.live), y = up.reduce((m, q) => m + q.y, 0) / (up.length || 1);
          this.aim(k, { s: clamp((y - 180) / 90 + (Math.random() + Math.random() - 1) * 0.72, -1, 1), d: (Math.random() - 0.5) * 0.25, p: 0.7 + Math.random() * 0.25, h: 0 });
        },
        state: () => JSON.stringify(flight ? snap : (snap = snapOf())),
        done: () => over,
      });
    }
    return {
      down(p) {
        if (tv) return;
        v.down(p);
        const at = v.map(p);
        grip = !flight && at.y >= seen(b).y-26 ? { ...at, time:a.time, path: [] } : null;
      },
      move(p) {
        if (tv) return;
        v.move(p);
        const at = v.map(p);
        if (grip && Math.abs(grip.y-at.y)<14)
          b.y = clamp(camera.unproject(at).y,90,270);
        else if (grip) grip.path.push(at);
      },
      cancel() { grip = null; },
      tap(end) {
        if (tv) return;
        const start = grip; grip = null;
        if (!start) return v.tap(end);
        const tip = v.map(end), travel = start.y-tip.y;
        if (travel < 15) return;
        a.power = clamp(travel / Math.max(.12,a.time-start.time)/700,.1,1);
        const to = camera.unproject(tip), hook = curl(start.path);
        v.move(end);
        const why = hit(to, hook);
        if (why) v.reject(why,tip);
        else v.fired(hook ? '훅 ' + (hook < 0 ? '← ' : '→ ') + '· 공이 휘어 들어가요' : undefined);
      },
      quiet: () => !flight && !grip,
      step(dt) {
        if (!flight) return;
        if (b.hook && b.x > 230) {
          // past the break point the spin bites: a soft grip sound once, then the curve
          if (!b.broke) {
            b.broke = true;
            const at = seen(b);
            v.sound('pv-hook', { gain: 0.4 + 0.4 * Math.abs(b.hook), x: at.x, y: at.y });
          }
          b.vy += b.hook * 260 * dt;
        }
        advance(b, dt);
        for (const pin of pins.filter((v) => v.live)) {
          if (!pin.hit && dist(b, pin) < b.r + pin.r) {
            pin.hit = true;
            shoot(pin, { x: pin.x + 50, y: pin.y + (pin.y - b.y) * 3 }, 260);
            const at = seen(pin);
            if (!struck) {
              // the ball meets the rack: a crash scaled by its speed, a jolt and flying chips
              struck = true;
              const force = Math.hypot(b.vx, b.vy) / 800;
              v.sound('pins', { gain: 0.6 + force * 0.6 });
              v.shake(2 + force * 3, 0.22);
              if (force > 0.75) v.stop(0.05);
              v.spray(at.x, at.y - 14, { color: ['#fff6ea', '#d9483f'], count: 12, speed: 120, life: 0.4, size: 2.4, angle: -Math.PI / 2, spread: 2.6 });
              buzz('capture');
            } else v.knock('pv-clatter', 0.7, at.x, at.y, { gap: 0.06 });
          }
          if (pin.hit) {
            advance(pin, dt, 0.982);
            for (const j of pins.filter((j) => j.live && !j.hit))
              if (dist(pin, j) < 19) {
                j.hit = true;
                shoot(j, { x: j.x + 45, y: j.y + (j.y - pin.y) * 2 }, 195);
                const at = seen(j);
                v.knock('pv-clatter', 0.55, at.x, at.y, { gap: 0.06 });
              }
          }
        }
        if (!struck && (b.y < 40 || b.y > 320)) v.sound('pv-gutter', { gain: 0.8 });
        if (b.x > 625 || b.y < 40 || b.y > 320) settle();
      },
      draw(g) {
        v.begin(g);
        still(a, g, 'lane', lane);
        const start = camera.project(b.x,b.y);
        if (!flight && !v.ended) {
          dash(g,start.x,start.y,a.aim.x,a.aim.y,'#fff5d9dc',2,[4,6]);
          reticle(g,a.aim.x,a.aim.y);
        }
        for (const pin of pins.filter(p=>p.live).sort((p,q)=>q.x-p.x)) {
          const s=camera.project(pin.x,pin.y);
          g.save(); g.translate(s.x,s.y);
          contact(g,v,0,0,8*s.scale);
          // a struck pin tips over toward the side it was sent
          if (pin.hit && !pin.lean) pin.lean = pin.vy < 0 ? -1 : 1;
          g.rotate(pin.hit ? pin.lean * Math.min(1.36,Math.hypot(pin.x-pin.homeX,pin.y-pin.homeY)/25) : 0);
          if (!miniature(g,'pin',0,-20*s.scale,23*s.scale,42*s.scale)) stamp(g,'pin',0,-20*s.scale,20*s.scale,42*s.scale,paintPin);
          g.restore();
        }
        contact(g,v,start.x,start.y,b.r*start.scale);
        const diameter=b.r*2*start.scale;
        bowlingBall(g,start.x,start.y-diameter*.36,diameter/2,calm.matches ? 0 : (b.x-75)/b.r);
        // the swipe being drawn, so a curve in it reads as the hook it will give
        if (grip?.path.length > 1) {
          g.save();
          g.globalAlpha = .75;
          g.strokeStyle = '#ffe3a4';
          g.lineWidth = 3;
          g.lineCap = 'round';
          g.beginPath();
          grip.path.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
          g.stroke();
          g.restore();
        }
        if (a.time - strikeAt < 0.9) {
          const deck = camera.project(470, 180);
          tagPill(g, v, 'STRIKE!', deck.x, deck.y - v.px(40), '#b0412be6', 20);
        }
        flash(g,a,v);
      },
    };
  },
);
sport(
  34,
  '목표 지점을 향해 위로 밀어 다트를 던지거나, 목표를 누른 뒤 던지기를 누르세요. 흔들림을 감안해 3발씩 던집니다. 301점을 정확히 0으로 만들면 승리하며, 초과하면 그 차례의 점수가 취소됩니다.',
  (a) => {
    const tele = remote(a), [n0, n1] = tele.names;
    const duo = !!tele.link || !!a.ui?.duo, me = n0 || (duo ? '1P' : '나'), my = n0 || (duo ? '1P' : '내'), foe = n1 || (duo ? '2P' : '상대');
    const theirs = () => (tele.link ? tele.far(p) : p && !duo);
    const v = table(a, 'square', null, {
      wait: () => (theirs() ? '상대가 던지는 중이에요' : tele.held()),
    });
    const order = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5],
      left = [301, 301];
    function checkout(remaining,turns){
      if(remaining<=0||remaining>60*turns)return '';
      const zones=new Map([[50,'불 50'],[25,'불 25']]);
      for(let mult=1;mult<=3;mult++)for(let i=20;i;i--){
        if(!zones.has(i*mult))zones.set(i*mult,['','', 'D','T'][mult]+i);
      }
      let paths=new Map([[0,[]]]);
      for(let n=1;n<=turns;n++){
        const next=new Map();
        for(const [sum,path] of paths)for(const [score,label] of zones){
          const total=sum+score;
          if(total===remaining)return ' · '+[...path,label].join(' → ');
          if(total<remaining&&!next.has(total))next.set(total,[...path,label]);
        }
        paths=next;
      }
      return '';
    }
    let p = 0,
      n = 0,
      start = 301,
      last = null,
      marks = [],
      note = '';
    a.aim = { x: 300, y: 180 };
    const board = scoreboard(a),
      recent = [[], []];
    function tally(done = false) {
      a.score([me + ' ' + left[0], foe + ' ' + left[1]]);
      board(
        [0, 1].map((q) => ({
          name: q ? foe : me,
          big: String(left[q]),
          sub: recent[q].bust ? '버스트 · 점수 취소' : [0, 1, 2].map((k) => recent[q][k] || '–').join('  '),
          on: !done && p === q,
        })),
      );
    }
    function info() {
      tally();
      a.status((note ? note + ' · ' : '') + (p ? foe + ' ' : my + ' ') + (n + 1) + '번째 다트'+checkout(left[p],3-n));
    }
    info();
    // The hand sways by a varying amount (3.5 to 7 units). 숨 참기 steadies it for 1.4 s; right
    // after, the hand shakes harder for a moment and the breath needs 2 s to come back.
    let breathEnd = -10;
    const BREATH = 1.4, SHAKY = 0.9, REST = 2;
    function sway() {
      const t = a.time;
      let k = 3.5 + 3.5 * (0.5 + 0.5 * Math.sin(t * 0.83) * Math.sin(t * 0.31 + 1.2));
      if (t < breathEnd) k *= 0.18;
      else if (t < breathEnd + SHAKY) k *= 1.5;
      return k;
    }
    const wobble = () => {
      const k = sway(), t = a.time;
      return {
        x: a.aim.x + ((Math.sin(t * 3) + 0.35 * Math.sin(t * 7.7)) / 1.35) * k,
        y: a.aim.y + ((Math.cos(t * 4) + 0.3 * Math.sin(t * 6.1 + 2)) / 1.3) * k,
      };
    };
    // same scoring as toss(), returned with a short ring name for the board
    function worth(point) {
      const dx = point.x - 300,
        dy = point.y - 180,
        r = Math.hypot(dx, dy);
      const idx = Math.floor(
        ((Math.atan2(dx, -dy) + Math.PI / 20 + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 10),
      );
      if (r < 6) return { val: 50, tag: '불' };
      if (r < 13) return { val: 25, tag: '25' };
      if (r > 146) return { val: 0, tag: '밖' };
      const mul = r > 136 ? 2 : r > 83 && r < 94 ? 3 : 1;
      return { val: order[idx] * mul, tag: (mul === 2 ? 'D' : mul === 3 ? 'T' : '') + order[idx] };
    }
    // The dart lands: a thunk into sisal (a duller knock on the cabinet), then a ring for the bed it
    // hit, and the bed itself lights for a moment. Bull and treble get their own sparkle.
    let lit = null;
    function landed(point, r, idx, val) {
      const soft = theirs() ? 0.7 : 1,
        bull = r < 13,
        mul = bull || r > 146 ? 0 : r > 136 ? 2 : r > 83 && r < 94 ? 3 : 1;
      lit = val ? { idx, bull: r < 6 ? 6 : bull ? 13 : 0, band: mul === 2 ? [136, 146] : mul === 3 ? [83, 94] : r > 94 ? [94, 136] : [13, 83], t: a.time } : null;
      if (!val) {
        v.sound(r > 174 ? 'pv-wall' : 'dart', { gain: 0.6 * soft, pitch: -3, x: point.x, y: point.y });
        v.pulse(point.x, point.y, { from: 3, to: 12, color: '#c9cfcf', width: 2, life: 0.25 });
        if (!theirs()) a.buzz('tap');
        return;
      }
      v.sound('dart', { gain: (bull || mul === 3 ? 1.05 : 0.9) * soft, x: point.x, y: point.y });
      if (bull) {
        v.sound('bell', { gain: (r < 6 ? 0.8 : 0.55) * soft, delay: 0.05 });
        v.pulse(300, 180, { from: 8, to: 40, color: gold, width: 4, life: 0.5 });
        v.spray(300, 180, { color: [gold, red, '#fff6dc'], count: r < 6 ? 20 : 10, speed: 120, life: 0.5, size: 2.8 });
        v.shake(r < 6 ? 2.5 : 1.4, 0.18);
        if (r < 6) {
          v.stop(0.06);
          v.glow(gold, 0.16);
        }
      } else if (mul === 3) {
        a.seq('spark', 2, { step: 0.07, rise: 4, gain: 0.8 * soft, delay: 0.05 });
        v.pulse(point.x, point.y, { from: 4, to: 24, color: gold, width: 3, life: 0.42 });
        v.spray(point.x, point.y, { color: [gold, '#fff6dc'], count: 10, speed: 90, life: 0.4, size: 2.4 });
        v.shake(1.2, 0.14);
      } else if (mul === 2) {
        v.sound('tink', { gain: 0.6 * soft, delay: 0.05 });
        v.pulse(point.x, point.y, { from: 4, to: 20, color: '#fff6dc', width: 3, life: 0.36 });
      } else v.pulse(point.x, point.y, { from: 3, to: 14, color: '#fff6dc', width: 2, life: 0.28 });
      if (!theirs()) a.buzz(bull || mul === 3 ? 'heavy' : 'commit');
    }
    function litBed(g) {
      if (!lit) return;
      const age = a.time - lit.t;
      if (age > 0.7 || age < 0) return void (lit = null);
      g.save();
      g.globalAlpha = (calm.matches ? 0.5 : 0.55 * (1 - age / 0.7));
      g.fillStyle = '#fff3c4';
      g.beginPath();
      if (lit.bull) g.arc(300, 180, lit.bull, 0, Math.PI * 2);
      else {
        const mid = ((lit.idx - 5) * Math.PI) / 10;
        g.arc(300, 180, lit.band[1], mid - Math.PI / 20, mid + Math.PI / 20);
        g.arc(300, 180, lit.band[0], mid + Math.PI / 20, mid - Math.PI / 20, true);
        g.closePath();
      }
      g.fill();
      g.restore();
    }
    function toss(point) {
      if (tele.pad) {
        if (tele.held()) return v.reject(tele.held());
        // the dart is seen in the board on this phone too, then the TV scores it
        marks = n ? marks : [];
        marks.push({ ...point, p, tag: worth(point).tag });
        v.sound('dart', { gain: 0.8 });
        a.buzz('commit');
        tele.send(v, { x: point.x, y: point.y });
        return;
      }
      last = point;
      const dx = point.x - 300,
        dy = point.y - 180,
        r = Math.hypot(dx, dy);
      const idx = Math.floor(
        ((Math.atan2(dx, -dy) + Math.PI / 20 + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 10),
      );
      const val =
        r < 6
          ? 50
          : r < 13
            ? 25
            : r > 146
              ? 0
              : order[idx] * (r > 136 ? 2 : r > 83 && r < 94 ? 3 : 1);
      if (n === 0) {
        marks = [];
        recent[p] = [];
      }
      const tag = worth(point).tag;
      landed(point, r, idx, val);
      marks.push({ ...point, p, tag, val });
      recent[p].push(val ? tag : '0');
      left[p] -= val;
      n++;
      // '방금 18점', '방금 T20 · 60점', '상대 D16 · 32점', '방금 빗나감'
      const hitText = val === 0 ? '빗나감' : String(val) === tag ? val + '점' : tag + ' · ' + val + '점';
      note = (duo ? (p ? foe : me) + ' ' : p ? '상대 ' : '방금 ') + hitText;
      if (left[p] === 0) {
        tally(true);
        tele.over((p ? foe : me) + ' 승리', p, ['301 체크아웃 · 마지막 ' + hitText, me + ' ' + left[0] + ' · ' + foe + ' ' + left[1]]);
        tele.changed();
        a.finish(
          (p ? foe : me) + ' 승리 · 301 체크아웃',
          '마지막 ' + hitText + ' · 남은 점수 ' + (p ? me + ' ' + left[0] : foe + ' ' + left[1]),
        );
        if (typeof cardAudio !== 'undefined') cardAudio.result?.(theirs() ? 'loss' : 'win');
        buzz(theirs() ? 'lose' : 'win');
        if (!theirs()) v.spray(300, 150, { color: [gold, '#fff6dc', red, '#37745c'], count: 30, speed: 170, life: 0.9, size: 3.4, gravity: 160 });
        return;
      }
      const thrower = p;
      if (left[p] < 0 || n === 3) {
        if (left[p] < 0) {
          left[p] = start;
          note = (p ? foe : my) + ' 버스트 · 점수 취소';
          recent[p].bust = true;
          // bust: the turn's points are struck off
          v.sound('buzzer', { gain: 0.55, delay: 0.25 });
          if (!theirs()) buzz('refuse');
        }
        p = 1 - p;
        n = 0;
        start = left[p];
        if (!theirs() && !recent[thrower].bust) v.sound('turn', { gain: 0.6, delay: 0.35 });
      }
      info();
      tele.changed();
      a.ui.fx?.(document.querySelectorAll('#score .pv-seg, .pv-tally-side b'), 'bump');
      aiThrows();
    }
    function aiThrows() {
      if (theirs() && !tele.pad) a.after(0.55, computerThrows);
    }
    function computerThrows() {
          // Difficulty (ui.level). 보통: the 20 (or the checkout number) with ±0.115 rad of drift,
          // anywhere from the inner single to the outer single, trebles by chance. 쉬움: three times
          // the drift, and the outer single only (no trebles). 어려움: a third of the drift, the
          // treble ring of the 20 (hit 10 times in 16) while far out, then a treble, double or single that finishes or sets up.
          const level = tele.level, need = left[p];
          let goal = need <= 20 ? need : 20,
            r = need <= 20 ? 107 + random(20) : 80 + random(26),
            drift = 0.115;
          if (level === 'easy') {
            drift = 0.345;
            if (need > 20) r = 95 + random(35);
          } else if ((level === 'hard' || level === 'hell')) {
            drift = 0.04;
            if (need > 60) r = 80 + random(16);
            else if (need % 3 === 0 && need / 3 <= 20) { goal = need / 3; r = 85 + random(8); }
            else if (need % 2 === 0 && need / 2 <= 20) { goal = need / 2; r = 138 + random(7); }
            else if (need > 20) { goal = Math.min(20, need - 20); r = 100 + random(30); }
          }
          const i = order.indexOf(goal),
            ang = (i * Math.PI) / 10 + Math.random() * drift * 2 - drift;
          toss({ x: 300 + Math.sin(ang) * r, y: 180 - Math.cos(ang) * r });
    }
    // the key rests while the opponent throws; a tap on it explains why (core data-why fallback)
    key(
      a,
      '던지기',
      () => {
        if (!theirs()) toss(wobble());
        else v.reject('상대가 던지는 중이에요');
      },
      v,
    );
    // The board never changes, so it is painted once: cabinet, number ring, the four colours of
    // the beds, sisal grain, the wire spider and the numbers.
    function boardFace(q) {
      const wall = q.createLinearGradient(0, 0, 600, 360);
      wall.addColorStop(0, '#4c3d3a');
      wall.addColorStop(1, '#221f23');
      q.fillStyle = wall;
      q.fillRect(0, 0, 600, 360);
      texture(q, 'wood', 0, 0, 600, 360, 0.7);
      let ok = material(q, 'walnut', 0.59);
      for (const x of [65, 535]) {
        const halo = q.createRadialGradient(x, 85, 5, x, 95, 145);
        halo.addColorStop(0, '#efd0a248');
        halo.addColorStop(1, '#45285700');
        q.fillStyle = halo;
        q.fillRect(x - 145, 0, 290, 250);
      }
      // the cabinet behind the board
      q.fillStyle = '#2a1c15';
      q.fillRect(112, 0, 376, 360);
      texture(q, 'wood', 112, 0, 376, 360, 0.9);
      bevel(q, 112, -12, 376, 384, 8, '#00000000', '#00000000');
      shadow(q, 307, 192, 196, 196, 0.85);
      // number ring
      circle(q, 300, 180, 174, '#161b1c');
      ring(q, 300, 180, 172.5, '#dfb87a', 2);
      for(let i=0;i<20;i++){
        const a=(i+.5)*Math.PI/10,x=300+169*Math.cos(a),y=180+169*Math.sin(a);
        circle(q,x,y,1.9,'#734226');
        circle(q,x-.45,y-.55,1.25,'#f5dba3');
      }
      const black = '#1d2323',
        ivory = '#ecdcb4',
        scarlet = '#c83c30',
        green = '#1f7d52';
      for (const i of range(20)) {
        const mid = ((i - 5) * Math.PI) / 10,
          l = mid - Math.PI / 20,
          u = mid + Math.PI / 20;
        for (const [outer, inner, fill] of [
          [146, 136, i % 2 ? green : scarlet],
          [136, 94, i % 2 ? ivory : black],
          [94, 83, i % 2 ? green : scarlet],
          [83, 13, i % 2 ? ivory : black],
        ]) {
          q.beginPath();
          q.arc(300, 180, outer, l, u);
          q.arc(300, 180, inner, u, l, true);
          q.closePath();
          q.fillStyle = fill;
          q.fill();
        }
      }
      circle(q, 300, 180, 13, green);
      circle(q, 300, 180, 6, scarlet);
      q.save();
      q.beginPath();
      q.arc(300, 180, 146, 0, 2 * Math.PI);
      q.clip();
      texture(q, 'cork', 154, 34, 292, 292, 0.7);
      ok = material(q, 'sisal', 0.18, 154, 34, 292, 292) && ok;
      const sheen = q.createLinearGradient(154, 34, 446, 326);
      sheen.addColorStop(0, '#fff6dc26');
      sheen.addColorStop(0.5, '#fff6dc00');
      sheen.addColorStop(1, '#0000002a');
      q.fillStyle = sheen;
      q.fillRect(154, 34, 292, 292);
      q.restore();
      // the spider: a shadow line under each bright wire
      for (const [dx, color, width] of [[0.7, '#00000070', 1.2], [0, '#d9dedc', 0.9]]) {
        for (const i of range(20)) {
          const edge = ((i - 5) * Math.PI) / 10 + Math.PI / 20,
            c = Math.cos(edge),
            s = Math.sin(edge);
          line(q, 300 + c * 13 + dx, 180 + s * 13 + dx, 300 + c * 150 + dx, 180 + s * 150 + dx, color, width);
        }
        for (const r of [146, 136, 94, 83, 13, 6]) ring(q, 300 + dx, 180 + dx, r, color, width);
      }
      // numbers in wire on the ring
      q.font = '700 15px system-ui, sans-serif';
      q.textAlign = 'center';
      q.textBaseline = 'middle';
      for (const i of range(20)) {
        const mid = ((i - 5) * Math.PI) / 10,
          x = 300 + Math.cos(mid) * 160,
          y = 180.5 + Math.sin(mid) * 160;
        q.fillStyle = '#00000088';
        q.fillText(order[i], x + 0.8, y + 1);
        q.fillStyle = '#f3ead2';
        q.fillText(order[i], x, y);
      }
      q.textBaseline = 'alphabetic';
      vignette(q, 0, 0, 600, 360, 0.7);
      return ok;
    }
    // An earlier dart of the turn, by code: its shadow on the board, barrel, flight and point.
    function dart(g, m) {
      line(g, m.x + 2, m.y + 2.5, m.x + 13, m.y - 6, '#00000055', 2.6);
      line(g, m.x, m.y, m.x + 8, m.y - 9.5, '#c9ced2', 2.4);
      line(g, m.x + 1, m.y - 2.2, m.x + 7, m.y - 9.3, '#ffffff88', 0.8);
      g.fillStyle = m.p ? '#6cb4c4' : '#e0a93c';
      g.beginPath();
      g.moveTo(m.x + 8, m.y - 9.5);
      g.lineTo(m.x + 15.5, m.y - 13);
      g.lineTo(m.x + 13.5, m.y - 17.5);
      g.lineTo(m.x + 9.5, m.y - 15.5);
      g.closePath();
      g.fill();
      g.fillStyle = '#14181a';
      g.beginPath();
      g.ellipse(m.x, m.y, 1.5, 1.5, 0, 0, Math.PI * 2);
      g.fill();
    }
    // 숨 참기: one press (or a press held) steadies the hand for a moment.
    const breath = a.button('숨 참기', () => {
      if (v.ended) return;
      if (theirs()) return v.reject('상대가 던지는 중이에요');
      if (a.time < breathEnd) return v.reject('이미 숨을 참는 중이에요');
      if (a.time < breathEnd + SHAKY + REST) return v.reject('숨 고르는 중 · 잠시 뒤에');
      breathEnd = a.time + BREATH;
      v.sound('pv-breath', { gain: 0.8 });
      a.buzz('tap');
      v.note('숨 참는 중 · 흔들림이 줄어요');
    });
    // left of 던지기 on screen (CSS order), so 던지기 keeps the thumb's edge and its place first in the row
    breath.classList.add('pv-breath');
    tele.install({
      actor: () => (v.ended || theirs() ? -1 : p),
      state: () => JSON.stringify({ p, n, start, left, note, recent: recent.map((r) => ({ list: [...r], bust: !!r.bust })), marks: marks.map((m) => [m.x, m.y, m.p, m.tag]) }),
      load(state) {
        const s = JSON.parse(state);
        tele.arrived();
        ({ p, n, start, note } = s);
        left[0] = s.left[0]; left[1] = s.left[1];
        s.recent.forEach((r, k) => { recent[k] = [...r.list]; if (r.bust) recent[k].bust = true; });
        marks = s.marks.map(([x, y, by, tag]) => ({ x, y, p: by, tag }));
        info();
        if (tele.tv) aiThrows();
      },
      auto() { if (!v.ended) computerThrows(); },
      fire(s) {
        if (!v.ended && !theirs()) toss({ x: clamp(s.x, 0, 600), y: clamp(s.y, 0, 360) });
      },
    });
    return {
      down: v.down,
      move: v.move,
      tap(end,start) {
        if (!start || start.y-end.y < 18) return v.tap(end);
        if (theirs()) return v.reject('상대가 던지는 중이에요');
        v.move(end);
        toss(wobble());
      },
      draw(g) {
        v.begin(g);
        still(a, g, 'board', boardFace);
        litBed(g);
        // this turn's darts with their scores
        for (const m of marks) {
          if (m !== marks[marks.length - 1] || !miniature(g, 'dart', m.x + 14, m.y - 16, 34, 36)) dart(g, m);
          g.fillStyle = '#10201ccc';
          g.beginPath();
          g.ellipse(m.x - 1, m.y + 12, 12, 7.5, 0, 0, Math.PI * 2);
          g.fill();
          label(g, m.tag, m.x - 1, m.y + 15.5, 9.5, m.p ? '#bfe6ee' : '#fff1c4');
        }
        if (!theirs() && !v.ended && !tele.tv && !tele.held()) {
          const q = wobble(),
            preview = worth(a.aim),
            k = sway(),
            held = a.time < breathEnd;
          // how far the hand sways right now: green while the breath is held, red while it shakes
          g.save();
          g.setLineDash([3, 4]);
          ring(g, a.aim.x, a.aim.y, k * 1.4 + 3, held ? '#8fe0b0cc' : k > 7 ? '#ff8a6bcc' : '#fff6dc88', 1.5);
          g.restore();
          if (held) {
            // the breath left: an arc that drains
            g.save();
            g.strokeStyle = '#8fe0b0';
            g.lineWidth = 3;
            g.beginPath();
            g.arc(a.aim.x, a.aim.y, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ((breathEnd - a.time) / BREATH));
            g.stroke();
            g.restore();
          }
          circle(g, q.x, q.y, 8, '#efd676', true);
          line(g, q.x - 11, q.y, q.x + 11, q.y, '#fff');
          line(g, q.x, q.y - 11, q.x, q.y + 11, '#fff');
          g.fillStyle = '#10201cdd';
          g.beginPath();
          g.ellipse(a.aim.x, a.aim.y - 23, 17, 9.5, 0, 0, Math.PI * 2);
          g.fill();
          label(g, preview.tag, a.aim.x, a.aim.y - 18.5, 12, gold);
        }
        aimLens(g,a,v);
        flash(g, a, v);
      },
    };
  },
);
sport(
  38,
  '양쪽 끝에서 번갈아 스톤 열 개씩 쏩니다. 인턴(오른쪽)·아웃턴(왼쪽) 회전을 고르면 스톤이 멈출 즈음 그쪽으로 휩니다. 내 스톤이 미끄러지는 동안 화면을 빠르게 문지르거나 스위핑 키를 누르면 덜 감속하고 덜 휩니다. 한 엔드 약식 경기입니다. 하우스에 닿은 스톤 중 상대의 가장 가까운 스톤보다 중앙에 가까운 스톤마다 1점입니다. 양 팀 최단 거리가 같거나 모두 밖이면 무승부입니다.',
  (a) => {
    const tele = remote(a), [n0, n1] = tele.names;
    const duo = !!tele.link || !!a.ui?.duo, me = n0 || (duo ? '1P' : '나'), my = n0 || (duo ? '1P' : '내'), foe = n1 || (duo ? '2P' : '상대');
    // The computer's turn; with 같은 기기 2인 both seats throw from the near end.
    const theirs = () => (tele.link ? tele.far(turn) : turn && !duo);
    // Two cameras: the 5:3 sheet, and on a portrait phone a tall 4:5 sheet seen from closer, so the
    // house and the stones are drawn about half again as large.
    const flat = laneCamera(341,39,1.55,.98),
      tall = laneCamera(735,40,1.75,.35);
    let camera = flat;
    const v = table(a, 'rink', (pt) => hit(camera.unproject(pt)), {
      aimed: '방향을 정했어요 · 던지기로 던져요',
      rolling: '스톤이 미끄러지는 중…',
      // while my stone slides the key sweeps, so it stays awake
      wait: () => (theirs() ? '상대가 던지는 중이에요' : busy && !sweepable() ? '스톤이 멈추면 던질 수 있어요' : sweepable() ? '' : tele.held()),
      view(mode) {
        camera = mode === 'rink' ? tall : flat;
        a.aim = camera.project(300, 180);
      },
    });
    const stones = [],
      target = { x: 300, y: 180 };
    let turn = 0,
      busy = false,
      leader = null;
    const team = [red, blue];
    a.aim = camera.project(target.x,target.y);
    // spin: +1 in-turn (curls right as seen by the thrower), -1 out-turn; the opponent throws straight
    let spin = 1, sweepUntil = -1, rub = [], brushAt = -1, slider = null;
    const sweepable = () => (tele.pad ? !!tele.link.sweep && !theirs() : !theirs() && busy && slider && (slider.vx || slider.vy));
    function launch(pt, power) {
      rest = pack();
      const b = ball(theirs() ? 535 : 65, 180, 12, team[turn], { p: turn, spin: theirs() ? 0 : spin });
      shoot(b, pt, 100 + power * 650);
      b.v0 = Math.hypot(b.vx, b.vy);
      stones.push(b);
      slider = theirs() ? null : b;
      busy = true;
      // the rock set down on the ice, then a slide hiss that fades as it slows
      const soft = theirs() ? 0.7 : 1;
      v.sound('rock', { gain: 0.35 * soft, pitch: -6 });
      a.seq('ice', clamp(Math.round(2 + power * 6), 3, 8), { step: 0.42, fall: 0.8, gain: (0.55 + power * 0.45) * soft, delay: 0.05 });
      if (!theirs()) a.buzz(power > 0.85 ? 'heavy' : 'commit');
      tele.changed();
    }
    let assist=false;
    const assistKey=a.button('목표 거리',()=>{
      assist=!assist; assistKey.setAttribute('aria-pressed',String(assist));
    });
    assistKey.setAttribute('aria-pressed','false');
    // the turn put on my next stone: one key, its label says which
    const spinKey=a.button('인턴 ↻',()=>{
      if (busy && !theirs()) return v.reject('다음 스톤부터 바뀌어요');
      spin=-spin; paintSpin();
      a.sfx('tick',{ pitch: spin > 0 ? 3 : -3 });
    });
    spinKey.classList.add('pv-spin');
    function paintSpin() {
      spinKey.textContent = spin > 0 ? '인턴 ↻' : '아웃턴 ↺';
      spinKey.setAttribute('aria-label', spin > 0 ? '회전: 인턴, 오른쪽으로 휨' : '회전: 아웃턴, 왼쪽으로 휨');
    }
    paintSpin();
    // Sweeping: a quick rub on the screen, or a press of the key, polishes the ice for a moment.
    function sweep(from) {
      if (!sweepable()) return false;
      if (tele.pad) {
        // each brush stroke is one message; the TV sweeps on until the next can have arrived
        if (!tele.held()) { tele.send(v, { w: 1 }); a.sfx('sweep', { gain: 0.5 }); a.buzz('tap'); }
        return true;
      }
      sweepUntil = a.time + (from === 'pad' ? 0.7 : from === 'key' ? 0.4 : 0.25);
      if (a.time - brushAt > 0.12) {
        brushAt = a.time;
        const at = camera.project(slider.x + 30, slider.y);
        v.sound('sweep', { gain: 0.7, x: at.x, y: at.y });
        a.buzz('tap');
      }
      return true;
    }
    const shotRock = () => {
      const all=stones.filter(inHouse).sort((x,y)=>dist(x,target)-dist(y,target));
      if(!all.length)return;
      const gap=dist(all[0],target);
      if(all.some(b=>b.p!==all[0].p&&Math.abs(dist(b,target)-gap)<1e-7))return;
      return all[0];
    };
    function inHouse(b){return dist(b,target)<=86+(b.r??0)}
    const board = scoreboard(a);
    function tally() {
      const mine = stones.filter((b) => !b.p).length,
        theirs = stones.length - mine;
      a.score(['투구 ' + stones.length + '/20', '남은 스톤 ' + me + ' ' + (10 - mine) + ' · ' + foe + ' ' + (10 - theirs)]);
      // portrait scoreboard: stones still to throw, how many sit in the house, who holds shot rock
      const lead = shotRock();
      board(
        [0, 1].map((q) => ({
          name: q ? foe + ' · 파랑' : me + ' · 빨강',
          big: String(10 - (q ? theirs : mine)),
          sub: '하우스 ' + stones.filter((b) => b.p === q && inHouse(b)).length + (lead && lead.p === q ? ' · 샷 스톤' : ''),
          on: stones.length < 20 && turn === q,
        })),
      );
    }
    a.force();
    meter(a);
    tally();
    a.status(tele.tv ? me + ' 차례 · 폰에서 던지세요' : '방향을 정하고 뒤로 당겼다 놓아 발사하세요');
    const hit = (pt) => {
      if (theirs()) return '상대가 던지는 중이에요';
      if (busy) return '스톤이 멈추면 던질 수 있어요';
      if (tele.held()) return tele.held();
      if (tele.pad) {
        a.buzz(a.power > 0.85 ? 'heavy' : 'commit');
        a.status('던졌어요 · TV를 보세요');
        tele.send(v, { x: pt.x, y: pt.y, p: a.power, s: spin });
        return false;
      }
      launch(pt, a.power);
    };
    // how the game stands, for the status line
    function info() {
      const lead = leader,
        houseNow = stones.filter(inHouse),
        rival = lead ? Math.min(Infinity, ...houseNow.filter((b) => b.p !== lead.p).map((b) => dist(b, target))) : 0,
        pts = lead ? houseNow.filter((b) => b.p === lead.p && dist(b, target) < rival).length : 0;
      a.status(
        (theirs() ? (tele.pad ? tele.names[turn] + '의 차례' : '상대가 던져요') : (duo ? (turn ? foe : me) : '내') + ' 차례 · ' + (tele.tv ? '폰에서 던지세요' : '하우스로 던지세요')) +
          ' · 남은 ' + (20 - stones.length) + '투' + (lead && pts ? ' · 현재 ' + (lead.p ? foe : my) + ' ' + pts + '점' : ' · 현재 0점'),
      );
    }
    // The sheet never changes within a view, so it is painted once: walnut surround, pebbled ice,
    // lines and the house.
    function sheet(q) {
      const deep = v.mode === 'rink' ? 750 : 360;
      const wood = q.createLinearGradient(0, 0, 600, deep);
      wood.addColorStop(0, '#875c39');
      wood.addColorStop(1, '#472f21');
      q.fillStyle = wood;
      q.fillRect(0, 0, 600, deep);
      texture(q, 'wood', 0, 0, 600, deep, 0.9);
      let ok = material(q, 'walnut', 0.88, 0, 0, 600, deep);
      const corners = [[0, 4], [600, 4], [600, 356], [0, 356]].map(([x, y]) => camera.project(x, y)),
        outline = (dx = 0, dy = 0) => {
          q.beginPath();
          corners.forEach((p, i) => (i ? q.lineTo(p.x + dx, p.y + dy) : q.moveTo(p.x + dx, p.y + dy)));
          q.closePath();
        };
      // the sheet's shadow on the wood, then the ice in its bumper
      outline(2, 6);
      q.fillStyle = '#1c130a88';
      q.fill();
      outline();
      const ice = q.createLinearGradient(0, corners[0].y, 0, corners[3].y);
      ice.addColorStop(0, '#d6ecee');
      ice.addColorStop(1, '#b3d3d9');
      q.fillStyle = ice;
      q.fill();
      q.strokeStyle = '#5f4442';
      q.lineWidth = 8;
      q.stroke();
      q.strokeStyle = '#ffffff30';
      q.lineWidth = 1;
      q.stroke();
      q.save();
      outline();
      q.clip();
      texture(q, 'ice', 0, 0, 600, deep, 1);
      ok = material(q, 'ice', 0.65, 0, 0, 600, deep) && ok;
      // pebble sheen: two long streaks of lamp light on the ice
      camera.segment(q, 0, 120, 600, 150, '#ffffff16', 10);
      camera.segment(q, 0, 236, 600, 222, '#ffffff10', 16);
      for (const x of [140, 380, 565]) camera.segment(q, x, 0, x, 360, '#b0524c', 2);
      camera.segment(q, 0, 180, 600, 180, '#718e9566', 1.2);
      for (const [r, c] of [[86, '#426c97'], [63, '#e9eff0'], [43, '#b5574d'], [19, '#e5e4cf']]) {
        q.beginPath();
        for (let j = 0; j <= 64; j++) {
          const angle = (j * Math.PI) / 32,
            p = camera.project(target.x + r * Math.cos(angle), target.y + r * Math.sin(angle));
          if (!j) q.moveTo(p.x, p.y);
          else q.lineTo(p.x, p.y);
        }
        q.closePath();
        q.fillStyle = c;
        q.fill();
        q.strokeStyle = '#1b3a5540';
        q.lineWidth = 0.8;
        q.stroke();
      }
      // tee line through the button, and the button itself
      camera.segment(q, target.x, 94, target.x, 266, '#1b3a5538', 1);
      camera.segment(q, target.x - 86, 180, target.x + 86, 180, '#1b3a5538', 1);
      const pin = camera.project(target.x, target.y);
      q.fillStyle = '#4a6f8a';
      q.beginPath();
      q.ellipse(pin.x, pin.y, 3 * pin.scale, 1.6 * pin.scale, 0, 0, Math.PI * 2);
      q.fill();
      q.restore();
      vignette(q, 0, 0, 600, deep, 0.55);
      return ok;
    }
    // A stone by code (the artwork is used when it has loaded): granite body and band, the
    // team's handle.
    const paintStone = (color, dark) => (q, w, h) => {
      q.scale(w / 34, h / 34);
      const oval = (x, y, rx, ry, fill) => {
        q.beginPath();
        q.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        q.fillStyle = fill;
        q.fill();
      };
      oval(17, 22.5, 15, 9.6, '#4d5458');
      oval(17, 20.5, 15, 9.6, '#8b9498');
      oval(17, 18.6, 13.6, 8.2, '#b4bcbf');
      oval(13.6, 16.4, 6, 2.4, '#ffffff38');
      oval(17, 18, 9.2, 5.4, dark);
      oval(17, 17.2, 9.2, 5.4, color);
      q.lineCap = 'round';
      for (const [stroke, width, lift] of [[dark, 4.2, 0.4], [color, 2.6, 0], ['#ffffff66', 0.8, -0.8]]) {
        q.strokeStyle = stroke;
        q.lineWidth = width;
        q.beginPath();
        q.moveTo(13, 16.2 + lift);
        q.lineTo(22.5, 12.2 + lift);
        q.stroke();
      }
    };
    const stoneArt = [paintStone('#d36247', '#8a3423'), paintStone('#349eab', '#1c6672')];
    const throwKey = key(a, '던지기', () => (sweepable() ? sweep('key') : v.shoot()), v);
    function aiThrows() {
      if (theirs() && !tele.pad)
              // Difficulty (ui.level): 보통 aims within ±25 of the button with a weight from 0.23 to
              // 0.36; 쉬움 ±50 and 0.19 to 0.41; 어려움 ±10 and 0.268 to 0.298 (a draw to the button).
              a.after(0.5, computerThrows);
    }
    function computerThrows() {
                const level = tele.level;
                if (level === 'easy') launch({ x: target.x, y: 130 + random(100) }, 0.19 + Math.random() * 0.22);
                else if ((level === 'hard' || level === 'hell')) launch({ x: target.x, y: 170 + random(21) }, 0.268 + Math.random() * 0.03);
                else launch({ x: target.x, y: 155 + random(50) }, 0.23 + Math.random() * 0.13);
    }
    const pack = () => JSON.stringify({ turn, at: stones.map((b) => [b.x, b.y, b.p]) });
    let rest = '';
    tele.install({
      // the thrower keeps the word while the stone slides: a phone sweeps with it
      actor: () => (v.ended || (busy ? !sweepable() : theirs()) ? -1 : turn),
      sweep: () => !!(busy && sweepable()),
      state: () => (busy ? rest : pack()),
      load(state) {
        const s = JSON.parse(state);
        tele.arrived();
        turn = s.turn;
        stones.splice(0, 99, ...s.at.map(([x, y, by]) => ball(x, y, 12, team[by], { p: by, spin: 0 })));
        busy = false;
        slider = null;
        leader = shotRock() || null;
        tally();
        if (tele.pad && tele.link.sweep) a.status('스톤이 미끄러집니다 · 빠르게 문지르면 스위핑');
        else info();
        if (tele.tv) aiThrows();
      },
      auto() { if (!busy && !v.ended) computerThrows(); },
      fire(s) {
        if (s.w) return void sweep('pad');
        if (busy || theirs()) return;
        spin = s.s < 0 ? -1 : 1;
        launch({ x: s.x, y: s.y }, clamp(s.p, 0.08, 1));
        v.fired();
      },
    });
    let grip = null;
    return {
      down(p) {
        grip = sweepable() ? null : { ...v.map(p) };
        rub = [{ ...p, t: a.time }];
        v.down(p);
      },
      move(p) {
        if (sweepable()) {
          // a rub: about 90 table units of finger travel inside a quarter second
          rub.push({ ...p, t: a.time });
          rub = rub.filter((q) => a.time - q.t < 0.25);
          let length = 0;
          for (let i = 1; i < rub.length; i++) length += Math.hypot(rub[i].x - rub[i - 1].x, rub[i].y - rub[i - 1].y);
          if (length > 90) sweep('rub');
          return;
        }
        v.move(p);
      },
      cancel() { grip = null; },
      tap(p) {
        // a release while sweeping is part of the rub, never a refused throw
        if (sweepable() || (busy && !theirs())) { grip = null; return; }
        // pull distances in CSS pixels, so every view gives the same power for the same pull
        const start = grip, end = v.map(p), unit = v.px(1); grip = null;
        if (!start || (end.y-start.y)/unit < 8) return v.tap(p);
        const dy = end.y-start.y;
        a.power = clamp(Math.hypot(end.x-start.x,dy)/unit/62,.08,1);
        a.aim = camera.project(target.x,clamp(180+(start.x-end.x)*200/dy,20,340));
        v.shoot();
      },
      quiet: () => !busy && !theirs() && !grip,
      step(dt) {
        if (!busy) return;
        const swept = a.time < sweepUntil;
        stones.forEach((b) => {
          // the curl grows as the stone slows; a swept stone runs further and curls less
          const pace = Math.hypot(b.vx, b.vy);
          if (b.spin && pace > 2) {
            // the sideways pull turns the velocity without speeding it up, and fades at a crawl
            const pull = b.spin * 36 * clamp(1 - pace / b.v0, 0.15, 1) * Math.min(1, pace / 40) * (swept && b === slider ? 0.5 : 1),
              turn = (pull * dt) / pace, cos = Math.cos(turn), sin = Math.sin(turn), vx = b.vx;
            b.vx = vx * cos - b.vy * sin;
            b.vy = vx * sin + b.vy * cos;
          }
          advance(b, dt, swept && b === slider ? 0.986 : 0.98);
          const edge = Math.max(
            (b.x < b.r && b.vx < 0) || (b.x > 600 - b.r && b.vx > 0) ? Math.abs(b.vx) : 0,
            (b.y < b.r && b.vy < 0) || (b.y > 360 - b.r && b.vy > 0) ? Math.abs(b.vy) : 0,
          );
          if (edge) {
            const at = camera.project(b.x, b.y);
            v.knock('pv-frame', edge / 450, at.x, at.y, { min: 0.1 });
          }
          bounds(b);
        });
        for (let i = 0; i < stones.length; i++)
          for (let j = i + 1; j < stones.length; j++) {
            const p = stones[i],
              q = stones[j],
              dx = q.x - p.x,
              dy = q.y - p.y,
              d = Math.hypot(dx, dy) || 0.001,
              speed = d < p.r + q.r ? ((p.vx - q.vx) * dx + (p.vy - q.vy) * dy) / d : 0;
            if (!collide(p, q) || speed <= 0) continue;
            // granite on granite: a knock scaled by the impact, ice chips, a jolt on a hard takeout
            const at = camera.project((p.x + q.x) / 2, (p.y + q.y) / 2);
            if (v.knock('rock', speed / 380, at.x, at.y, { min: 0.05 })) {
              v.spray(at.x, at.y, { color: ['#eaf7fa', '#bfe0e8'], count: Math.min(12, 3 + speed / 40), speed: 70 + speed / 4, life: 0.4, size: 2.2 });
              v.shake(Math.min(3, speed / 140), 0.16);
              if (speed > 320) v.stop(0.05);
              if (!theirs() && speed > 160) buzz('capture');
            }
          }
        if (stones.every((b) => !b.vx && !b.vy)) {
          busy = false;
          slider = null;
          const before = leader;
          turn = 1 - turn;
          leader = shotRock() || null;
          tally();
          // a new shot rock: a ring on it, and a chime when it is mine
          if (leader && leader !== before) {
            const at = camera.project(leader.x, leader.y);
            v.pulse(at.x, at.y, { from: 8, to: 26, color: gold, width: 3, life: 0.45, sy: 0.5 });
            if (duo || !leader.p) v.sound('chime', { gain: 0.6 });
          }
          if (stones.length === 20) {
            const all = stones
              .filter(inHouse)
              .sort((x, y) => dist(x, target) - dist(y, target));
            const countInHouse = (q) => all.filter((b) => b.p === q).length,
              house = '하우스 안 스톤 ' + me + ' ' + countInHouse(0) + ' · ' + foe + ' ' + countInHouse(1);
            if (!leader) {
              tele.over('무승부', -1, [house]);
              tele.changed();
              a.finish('무승부', house);
              if (typeof cardAudio !== 'undefined') cardAudio.result?.('draw');
              return;
            }
            const p = all[0].p,
              other = all.find((b) => b.p !== p),
              points = all.filter((b) => b.p === p && (!other || dist(b, target) < dist(other, target))).length;
            tele.over((p ? foe : me) + ' · ' + points + '점으로 승리', p, [house]);
            tele.changed();
            a.finish((p ? foe : me) + ' · '+points+'점으로 승리', house);
            // the counting stones light up one by one, then the result
            all.filter((b) => b.p === p).slice(0, points).forEach((b, k) => {
              const at = camera.project(b.x, b.y);
              v.pulse(at.x, at.y, { from: 8, to: 24, color: p ? '#8fd0f0' : gold, width: 3, life: 0.5 + k * 0.12, sy: 0.5 });
            });
            a.seq('spark', points, { step: 0.12, rise: 2, gain: 0.7 });
            if (typeof cardAudio !== 'undefined') cardAudio.result?.(p && !duo ? 'loss' : 'win');
            buzz(p && !duo ? 'lose' : 'win');
          } else {
            info();
            tele.changed();
            if (!theirs()) v.sound('turn', { gain: 0.6, delay: 0.15 });
            aiThrows();
          }
        }
      },
      draw(g) {
        v.begin(g);
        const deep = v.mode === 'rink' ? 750 : 360;
        still(a, g, 'sheet' + v.mode, sheet, 0, 0, 600, deep);
        if(assist && leader && !busy) {
          const radius=dist(leader,target);
          g.strokeStyle='#237c4b';g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();
          for(let j=0;j<=64;j++){
            const angle=j*Math.PI/32,pt=camera.project(target.x+radius*Math.cos(angle),target.y+radius*Math.sin(angle));
            if(j)g.lineTo(pt.x,pt.y);else g.moveTo(pt.x,pt.y);
          }
          g.stroke();g.setLineDash([]);
        }
        if(!theirs() && !busy && !v.ended && !tele.tv && !sweepable()) {
          const from=camera.project(65,180);
          dash(g,from.x,from.y,a.aim.x,a.aim.y,'#344c60cc',1.8,[4,5]);
          reticle(g,a.aim.x,a.aim.y);
        }
        const shown=[...stones];
        if(!theirs() && !busy && !v.ended && !(tele.pad && sweepable())) shown.push({x:65,y:180,p:turn});
        // the throw key sweeps while my stone slides
        const label = sweepable() ? '스위핑' : '던지기';
        if (throwKey.textContent !== label) {
          throwKey.textContent = label;
          throwKey.classList.toggle('is-sweep', label === '스위핑');
        }
        if(!theirs() && !busy && !v.ended && !tele.tv && !sweepable()) {
          // the chosen turn, next to the aim mark
          tagPill(g,v,spin > 0 ? '↻ →' : '← ↺',a.aim.x + v.px(spin > 0 ? 24 : -24),a.aim.y - v.px(14),'#10241ecc',15);
        }
        const swept = slider && a.time < sweepUntil;
        for(const stone of shown.sort((p,q)=>q.x-p.x)){
          const p=camera.project(stone.x,stone.y), size=34*p.scale;
          if (swept && stone === slider) {
            // two brushes working the ice just ahead of the stone
            const ahead=camera.project(stone.x + 26*Math.sign(stone.vx || 1),stone.y), wag=calm.matches ? 0 : Math.sin(a.time*40)*size*.25;
            for(const side of [-1,1]){
              const bx=ahead.x+side*(size*.25-wag);
              line(g,bx,ahead.y,bx+side*size*.52,ahead.y-size*.8,'#613d26',2.5);
              line(g,bx,ahead.y-1,bx+side*size*.52,ahead.y-size*.8-1,'#f0bb71',1);
              line(g,bx-size*.2,ahead.y-size*.1+2,bx+size*.2,ahead.y+size*.1+2,'#30363a',5);
            }
            line(g,ahead.x-size*.45+wag,ahead.y-size*.1,ahead.x-size*.05+wag,ahead.y+size*.1,'#f6e7c8',4);
            line(g,ahead.x+size*.05-wag,ahead.y-size*.1,ahead.x+size*.45-wag,ahead.y+size*.1,'#f6e7c8',4);
          }
          contact(g,v,p.x,p.y,size*.46);
          if(stone===leader) ring(g,p.x,p.y,size*.56,gold,2);
          if(!globalThis.tableCast?.(g,'curl',p.x,p.y-size*.15,size*.5,stone.p?'#188eae':'#cf4535') &&
             !miniature(g,stone.p?'blue-curling':'red-curling',p.x,p.y-size*.2,size,size))
            stamp(g,'stone'+(stone.p?1:0),p.x,p.y-size*.2,size,size,stoneArt[stone.p?1:0]);
        }
        flash(g,a,v);
      },
    };
  },
);
