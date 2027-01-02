import { tennis, baseballField, pitchPosition } from './ww-field-sports.js?v=p7-live1';
import { miniature, material } from './ww-scenery.js';
import { range, random, games, addDuo } from './ww-core.js';
// 같은 기기 2인: the face-to-face fields where each person steers a half (a.split).
addDuo(36, 37, 39, 40, 41, 42, 43, 44, 45, 46);
import {
  sport,
  ball,
  shoot,
  disc,
  advance,
  dist,
  circle,
  line,
  label,
  surface,
  clamp,
} from './ww-studio.js';
import * as studio from './ww-studio.js';
// The studio's lighting kit. A studio cached from before the kit has none of it: the tables
// then fall back to flat paint and draw their static parts every frame.
const none = () => false,
  { sphere = none, shadow = none, glow = none, vignette = none, texture = none, bevel = none } = studio,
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
const red = '#e06c57',
  blue = '#389aa3',
  cream = '#f4e1ba',
  gold = '#f3cf7a';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
// Table sounds the shared palette lacks.
if (typeof cardAudio !== 'undefined' && cardAudio.define) {
  // fishing: the rod creaks while the line is in the red; a line parts with a twang
  cardAudio.define('ac-strain', { gain: 1, layers: [{ src: 'noise', cut: 2600, dur: 0.16, gain: 0.08, q: 4 }, { src: 'sawtooth', f: 520, to: 470, dur: 0.16, gain: 0.05, cut: 1800, vib: [28, 0.4] }] });
  cardAudio.define('ac-snap', { gain: 1, layers: [{ src: 'noise', cut: 5200, dur: 0.02, gain: 0.2, filter: 'highpass' }, { src: 'triangle', f: 1900, to: 300, dur: 0.18, gain: 0.14 }] });
  // slot cars: a curve-ahead warning blip
  cardAudio.define('ac-warn', { use: 'beep', pitch: 7, gain: 0.5 });
}
// A personal best, when the table offers a record book (ww-core ui.record); otherwise nothing.
// name is the label the 규칙 dialog shows, text the shown value.
function best(a, name, value, better = 'high', text = String(value)) {
  const record = a.ui?.record;
  if (typeof record !== 'function' || !(value > 0)) return;
  try {
    record.call(a.ui, name, value, { better, text });
  } catch {}
}

// ---------------------------------------------------------------------------------------------
// Phone kit shared by the arcade tables.
// - In a tall (portrait) surface ww-fit-arcade.css turns top-down fields a quarter turn so the
//   player's side sits at the bottom, under the thumb. Touches and arrow keys are mapped back
//   into table coordinates here, so the rules keep their 600 × 360 field.
// - Rejected input explains itself through the table's ui.reject.
// - A tap ring, a finished-game veil and upright labels are drawn over every field.
// ---------------------------------------------------------------------------------------------
let liveUi = null;
// 같은 기기 2인 on the score-attack tables (fishing, shooting gallery): 1P plays a round, then the
// table restarts for 2P and the two scores (a.relayScore, set before a.finish) are compared.
// On a TV table (ww-live.mjs) one to four phones take a round each.
// relay = { id, scores, started } while the next player's round is due or running.
const relayGames = new Set([43, 46]);
let relay = null;
// turnable: a top-down field that may turn a quarter turn in portrait.
// crop: for a side-view field, how much wider than the table it may be drawn in portrait; the
// empty outer edges are cropped so the action is drawn larger (1 = no crop).
function arcade(id, rules, setup, turnable = false, crop = 1) {
  sport(id, rules, (a) => {
    enhance(a, liveUi, turnable, crop);
    const game = setup(a);
    const paint = game.draw;
    game.draw = (g) => {
      a.frame();
      paint(g);
      a.overlay(g);
    };
    // A tall field (a.tall): the studio reports touches in its 600 x 360 frame; stretch them down
    // the taller field. Keyboard aim is handled below, already in field units.
    const fit = (p) => p && { ...p, y: (p.y * a.H()) / 360 };
    for (const k of ['down', 'move', 'tap']) {
      const fn = game[k];
      if (!fn) continue;
      game[k] = (p, q) => {
        if (a.H() === 360 || a.keyed) return fn(p, q);
        a.aim = fit(p);
        return fn(a.aim, fit(q));
      };
    }
    queueMicrotask(() => {
      const keys = a.canvas.onkeydown,
        move = game.move;
      if (typeof keys !== 'function') return;
      a.canvas.onkeydown = (e) => {
        const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
        if (step && a.H() !== 360 && !a.over()) {
          e.preventDefault();
          a.aim = { x: clamp(a.aim.x + step[0], 0, 600), y: clamp(a.aim.y + step[1], 0, a.H()) };
          a.keyed = true;
          move?.(a.aim);
          a.keyed = false;
          return;
        }
        a.keyed = true;
        try {
          return keys(e);
        } finally {
          a.keyed = false;
        }
      };
    });
    return game;
  });
  // The studio passes the table's ui only to its own closure; keep it for the kit above.
  const def = games.get(id),
    start = def.start;
  def.start = (ui) => {
    liveUi = ui;
    return start(ui);
  };
}
const turnKeys = { ArrowUp: 'ArrowRight', ArrowDown: 'ArrowLeft', ArrowLeft: 'ArrowUp', ArrowRight: 'ArrowDown' };
// After the end the thumb pad becomes 새 판 시작. The table's own 새 판 path is reused: its dialog
// starts a new table when it closes with 'restart'. A finished game has nothing to lose, so the
// confirmation is skipped; without that dialog the 새 판 button is pressed instead.
function replay() {
  const dialog = document.querySelector('#dialog');
  if (dialog && !dialog.open && typeof dialog.onclose === 'function' && dialog.showModal) {
    dialog.returnValue = '';
    dialog.showModal();
    dialog.close('restart');
  } else document.querySelector('#restart')?.click();
}
function heldButton(key, change) {
  key.style.touchAction = 'none';
  key.dataset.held = '';
  key.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return;
    key.setPointerCapture(e.pointerId); change(true);
  });
  for (const event of ['pointerup','lostpointercapture','pointercancel','blur'])
    key.addEventListener(event, () => change(false));
  key.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); change(true); }
  });
  key.addEventListener('keyup', () => change(false));
}
function enhance(a, ui, turnable, crop) {
  const canvas = a.canvas,
    board = canvas.parentElement,
    pads = canvas.nextElementSibling;
  board.classList.add('arcade');
  board.classList.toggle('turnable', turnable);
  board.classList.toggle('crop', crop > 1);
  if (crop > 1) board.style.setProperty('--crop', crop);
  else board.style.removeProperty('--crop');
  board.classList.remove('has-hud', 'is-over');
  pads?.classList.add('arcade-pads');
  let turned = false,
    tapFx = null,
    over = null,
    scale = 1;
  const isTurned = () => turnable && /^-90/.test(getComputedStyle(canvas).rotate || '');
  // Whether the field is turned and its CSS scale are read again only after something that can
  // change them (a resize, the 가로 switch, turning the phone): read every frame they would force
  // a style and layout pass each frame the HUD changed.
  let measured = false;
  const remeasure = () => (measured = false);
  if (typeof ResizeObserver === 'function') {
    const watch = new ResizeObserver(remeasure);
    watch.observe(canvas);
    const flips = new MutationObserver(remeasure);
    flips.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    addEventListener('resize', remeasure);
    ui.signal?.addEventListener('abort', () => (watch.disconnect(), flips.disconnect(), removeEventListener('resize', remeasure)), { once: true });
  }
  // Tall field: on a portrait phone (not the rotated 가로 view) a side-view table may ask for a
  // field taller than 360 units (a.tall(h)); the bitmap grows and CSS sizes it by --field.
  let tallH = 0,
    fieldH = 360,
    sized = 360;
  const upright = matchMedia('(orientation: portrait) and (max-width: 699px)');
  a.tall = (h) => {
    tallH = h;
    a.frame();
  };
  a.H = () => fieldH;
  a.keyed = false;
  a.holding = false;
  a.turned = () => turned;
  a.over = () => over !== null;
  a.calm = () => calm.matches;
  a.relayText = (v) => (Number(canvas.dataset.game) === 43 ? (v / 1000).toFixed(2) + 'kg' : v + '점');
  // 같은 기기 2인 on a face-to-face field: every finger steers the half it first touched
  // (x < 300 is 1P, the rest 2P; with across, the lower half is 1P and the upper 2P), several
  // fingers at once. hooks: { down, move, up }(side, p, from).
  // A real-time TV table (ww-live.mjs): the fingers are on the phones, each phone is one seat (e.seat), and the
  // players go by their own names.
  const live = ui?.live || null;
  a.live = live;
  a.duo = live ? live.duo : !!ui?.duo;
  a.names = live ? live.names : a.duo ? ['1P', '2P'] : ['나', '상대'];
  a.split = (hooks, across = false) => {
    const fingers = new Map();
    const at = (e) => {
      const r = canvas.getBoundingClientRect();
      const across = isTurned() ? (r.bottom - e.clientY) / r.height : (e.clientX - r.left) / r.width,
        down = isTurned() ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height;
      return { x: clamp(across * 600, 0, 600), y: clamp(down * fieldH, 0, fieldH) };
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (ui?.ended) return;
      const p = at(e), side = e.seat ?? ((across ? p.y > fieldH / 2 : p.x < 300) ? 0 : 1);
      fingers.set(e.pointerId, { side, from: p });
      hooks.down?.(side, p);
    });
    canvas.addEventListener('pointermove', (e) => {
      const f = fingers.get(e.pointerId);
      if (f && !ui?.ended) hooks.move?.(f.side, at(e));
    });
    const lift = (e) => {
      const f = fingers.get(e.pointerId);
      if (!f) return;
      fingers.delete(e.pointerId);
      if (!ui?.ended && e.type === 'pointerup') hooks.up?.(f.side, at(e), f.from);
    };
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);
    a.fingers = () => [...fingers.values()].map((f) => f.side);
  };
  // Table units for n CSS pixels on screen (the field is 600 units long in every orientation).
  a.px = (n) => n / scale;
  // The part of the 600-unit width that is visible when the field is cropped (boxing in portrait).
  a.view = () => {
    if (crop <= 1 || !canvas.clientWidth) return [0, 600];
    const half = Math.min(300, (300 * board.clientWidth) / canvas.clientWidth);
    return [300 - half, 300 + half];
  };
  // ui.reject already gives the refuse haptic; the studio's default tap haptic must not follow it.
  a.reject = (message, el) => {
    ui?.reject?.(message, el);
    a.buzz(null);
  };
  a.keys = () => [...(pads?.querySelectorAll('.studio-key') || [])];
  a.hud = (cls) => {
    const el = document.createElement('div');
    el.className = 'arcade-hud ' + cls;
    if (pads) pads.before(el);
    else board.append(el);
    board.classList.add('has-hud');
    return el;
  };
  // Draw something that should read upright on screen (labels, standing figures).
  a.upright = (g, x, y, paint) => {
    if (!turned) return paint(x, y);
    g.save();
    g.translate(x, y);
    g.rotate(Math.PI / 2);
    const drawn = paint(0, 0);
    g.restore();
    return drawn;
  };
  // A point d table units above (x, y) as seen on screen, in either orientation.
  a.above = (x, y, d) => (turned ? [x + d, y] : [x, y - d]);
  // A label on a soft pill, upright in either orientation. It never reads smaller than 13 CSS px,
  // however small the field is drawn.
  // Each pill is painted once into a small canvas at the drawing's pixel density, then stamped
  // with drawImage: re-parsing the font and filling text twice per label per frame was the
  // largest script cost of the busier tables on a slow phone.
  const tagSprites = new Map();
  const tagSprite = (g, text, size, color, back) => {
    const t = g.getTransform?.();
    const res = Math.min(4, Math.max(1, Math.round((t ? Math.hypot(t.a, t.b) : 1) * 2) / 2));
    const key = res + '|' + size + '|' + color + '|' + back + '|' + text;
    let s = tagSprites.get(key);
    if (s) return s;
    const font = '700 ' + size + 'px system-ui, sans-serif';
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = font;
    const tw = probe.measureText(text)?.width || text.length * size * 0.6;
    const w = back ? tw + size * 0.9 : tw + size * 0.2,
      h = size * 1.45 + 2;
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * res) + 2;
    c.height = Math.ceil(h * res) + 2;
    const x = c.getContext('2d');
    x.scale(res, res);
    x.translate(c.width / res / 2, c.height / res / 2);
    x.font = font;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    if (back) {
      const bh = size * 1.45;
      x.fillStyle = back;
      x.beginPath();
      x.roundRect(-w / 2, -bh / 2, w, bh, bh / 2);
      x.fill();
    }
    x.fillStyle = '#00000080';
    x.fillText(text, size * 0.03, 1 + size * 0.07);
    x.fillStyle = color;
    x.fillText(text, 0, 1);
    s = { c, w: c.width / res, h: c.height / res };
    if (tagSprites.size > 200) tagSprites.clear();
    tagSprites.set(key, s);
    return s;
  };
  a.tag = (g, text, x, y, wanted = 18, color = '#fff8dd', back = '#10241ecc') =>
    a.upright(g, x, y, (px, py) => {
      const size = Math.max(wanted, a.px(13));
      a.label(g, text, px, py, size, color, back);
    });
  // The same stamped text, already in the coordinates it should be drawn in (no turning).
  a.label = (g, text, x, y, size, color = '#fff8dd', back = null) => {
    const s = tagSprite(g, String(text), size, color, back);
    // Four long names in one line are drawn smaller rather than past the edges.
    const k = Math.min(1, 584 / s.w);
    g.drawImage(s.c, x - (s.w * k) / 2, y - (s.h * k) / 2, s.w * k, s.h * k);
  };
  // Soft breathing value for invitations; steady when the player asked for less motion.
  a.pulse = (speed = 4) => (calm.matches ? 0.6 : 0.5 + 0.5 * Math.sin(a.time * speed));
  const finish = a.finish;
  const id = Number(canvas.dataset.game),
    rounds = live ? live.people : 2,
    relayed = relayGames.has(id) && (live ? rounds > 1 : !!ui?.duo);
  if (relayed && live?.scores) {
    relay = { id, scores: live.scores, started: false };
    live.scores = null;
  }
  // A 2P round that was left unfinished (a new table started meanwhile) starts over from 1P.
  if (!relayed || relay?.id !== id || relay.started) relay = null;
  if (relay) relay.started = true;
  a.round = () => (relayed && relay ? relay.scores.length : 0);
  let absent = false;
  const recordOf = (v) => (v == null ? '빠짐' : a.relayText(v));
  if (live) {
    const mine = a.round();
    live.round = relayed ? mine : null;
    // The one whose round it is has left: it ends with what was scored so far. Without a score there is no record
    // (null), so nobody wins a round that was never played.
    live.skip = () => { absent = !Number(a.relayScore); a.finish(a.names[mine] + ' · 자리 비움'); };
  }
  a.finish = (message) => {
    if (ui?.ended) return;
    let tops = null;
    if (relayed) {
      const value = absent ? null : Number(a.relayScore) || 0;
      const scores = [...(relay?.scores || []), value], who = scores.length - 1;
      if (scores.length < rounds) {
        relay = { id, scores, started: false };
        message = a.names[who] + ' 기록 · ' + message.replace(/^[^·]*·\s*/, '') + ' · 이제 ' + a.names[who + 1] + ' 차례';
      } else {
        relay = null;
        const top = Math.max(...scores.filter((v) => v != null));
        tops = a.names.map((_, k) => k).filter((k) => scores[k] === top);
        // On a TV up to four people compare: every record carries its name, and a shared first place says whose.
        message = (!tops.length ? '기록 없음' : tops.length === rounds ? '무승부' : tops.length > 1 ? '공동 1위 ' + tops.map((k) => a.names[k]).join('·') : a.names[tops[0]] + ' 승리') +
          ' · ' + (live ? scores.map((v, k) => a.names[k] + ' ' + recordOf(v)).join(' · ') : scores.map(a.relayText).join(' : '));
      }
    }
    over = message;
    finish(message);
    live?.finished(message, relay ? { scores: relay.scores, next: relay.scores.length } : null, tops);
    // Taps after the end get the table's "game over" reason instead of nothing.
    canvas.dataset.why = '경기가 끝났어요.';
    a.keys().forEach((k) => (k.dataset.why = '경기가 끝났어요.'));
    // The spent pads step aside; the thumb pad now starts the next game.
    if (pads) {
      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'studio-key replay is-hot';
      const next = relay && a.names[relay.scores.length];
      again.textContent = next ? next + ' 시작' : '새 판 시작';
      again.setAttribute('aria-label', next ? next + ' 차례 시작하기' : '새 판 시작하기');
      again.addEventListener('click', replay);
      pads.append(again);
      board.classList.add('is-over');
    }
    const outcome = live
      ? live.outcome(message)
      : /^(나|우리 팀|1P|2P)/.test(message)
      ? 'win'
      : /^(상대|상대 팀)/.test(message)
        ? 'loss'
        : /무승부/.test(message)
          ? 'draw'
          : null;
    if (outcome && typeof cardAudio !== 'undefined') cardAudio.result(outcome);
  };
  a.frame = () => {
    if (!measured || typeof ResizeObserver !== 'function') {
      turned = isTurned();
      scale = canvas.clientWidth / 600 || 1;
      measured = true;
    }
    const want = tallH && upright.matches && !document.documentElement.classList.contains('card-landscape') ? tallH : 360;
    if (want !== fieldH || sized !== want) {
      fieldH = sized = want;
      // the studio scales the bitmap for dense screens; an older studio takes the plain size
      if (a.size) a.size(900, want * 1.5);
      else canvas.height = want * 1.5;
      board.classList.toggle('tall', want !== 360);
      board.style.setProperty('--field', String(want / 600));
    }
  };
  a.overlay = (g) => {
    if (tapFx) {
      const k = (a.time - tapFx.t) / 0.4;
      if (k >= 1 || k < 0) tapFx = null;
      else {
        g.save();
        g.globalAlpha = 1 - k;
        circle(g, tapFx.x, tapFx.y, calm.matches ? 16 : 10 + 22 * k, '#fff6dc', true);
        g.restore();
      }
    }
    if (relay?.started && !over) a.tag(g, a.names[relay.scores.length] + ' 차례 · ' + relay.scores.map((v, k) => a.names[k] + (v == null ? ' 빠짐' : ' 기록 ' + a.relayText(v))).join(' · '), 300, 22, 15, '#fff8dd', '#5a2a22e0');
    else if (relayed && !relay && !over) a.tag(g, a.names[0] + ' 차례', 300, 22, 15, '#fff8dd', '#173a31e0');
    if (over) {
      g.save();
      g.fillStyle = '#0d1d18a6';
      g.fillRect(0, 0, 600, fieldH);
      g.restore();
      a.tag(g, live && relay ? a.names[relay.scores.length - 1] + ' 끝' : '경기 종료', ...a.above(300, fieldH / 2, 30), 30, gold, null);
      a.tag(g, over, ...a.above(300, fieldH / 2, -22), 20, '#fff8dd', '#173a31e6');
    }
  };
  // Map touches on the quarter-turned field back into table coordinates. The studio
  // attaches its handlers right after setup, so wrap them on the next microtask.
  queueMicrotask(() => {
    const remap = (e) => {
      if (!isTurned() || typeof e.clientX !== 'number') return e;
      const r = canvas.getBoundingClientRect(),
        across = (r.bottom - e.clientY) / r.height,
        down = (e.clientX - r.left) / r.width;
      return {
        clientX: r.left + across * r.width,
        clientY: r.top + down * r.height,
        pointerId: e.pointerId,
        isPrimary: e.isPrimary,
      };
    };
    for (const k of ['onpointerdown', 'onpointermove', 'onpointerup']) {
      const handler = canvas[k];
      if (typeof handler !== 'function') continue;
      canvas[k] = (e) => {
        const result = handler(remap(e));
        if (k === 'onpointerdown' && !ui?.ended && e.isPrimary !== false) {
          a.holding = true;
          tapFx = { x: a.aim.x, y: a.aim.y, t: a.time };
        }
        if (k === 'onpointerup') a.holding = false;
        return result;
      };
    }
    canvas.addEventListener('pointercancel', () => (a.holding = false));
    canvas.addEventListener('lostpointercapture', () => (a.holding = false));
    const keys = canvas.onkeydown;
    if (typeof keys === 'function')
      canvas.onkeydown = (e) =>
        isTurned() && turnKeys[e.key]
          ? keys({ key: turnKeys[e.key], preventDefault: () => e.preventDefault() })
          : keys(e);
  });
  return a;
}
// Fading copies of a moving ball make its direction readable at a glance.
function trail(g, points, r, color) {
  const alpha = typeof g.globalAlpha === 'number' ? g.globalAlpha : 1;
  for (let i = 0; i < points.length; i++) {
    g.globalAlpha = alpha * ((i + 1) / (points.length + 1)) * 0.35;
    circle(g, points[i].x, points[i].y, r * (0.55 + (0.45 * i) / points.length), color);
  }
  g.globalAlpha = alpha;
}
function remember(points, b, n = 6) {
  const p = points.length >= n ? points.shift() : {};
  p.x = b.x;
  p.y = b.y;
  points.push(p);
}
// A lit round piece (puck, mallet, shot) with its contact shadow; turn follows a turned field.
function puck(g, x, y, r, color, turn = 0) {
  shadow(g, x + r * 0.16, y + r * 0.4, r * 1.2, r * 0.9, 0.42);
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  if (!sphere(g, x, y, r, turn)) {
    g.strokeStyle = '#081a254d';
    g.lineWidth = 1;
    g.stroke();
  }
}
// The same grain every time: a small generator for scenery painted once.
function dice(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function glowRing(g, x, y, r, color = gold, width = 3) {
  // a wide faint stroke under the ring stands in for a blur
  const alpha = typeof g.globalAlpha === 'number' ? g.globalAlpha : 1;
  g.save();
  g.strokeStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.globalAlpha = alpha * 0.22;
  g.lineWidth = width + 7;
  g.stroke();
  g.globalAlpha = alpha * 0.4;
  g.lineWidth = width + 3;
  g.stroke();
  g.globalAlpha = alpha;
  g.lineWidth = width;
  g.stroke();
  g.restore();
}

arcade(36, '서브 후 화면을 좌우로 끌어 선수를 이동하세요. 공이 선수 옆에 올 때 왼쪽 또는 오른쪽 스윙을 누르세요. 코트 앞쪽을 누르면 레일을 따라 전진합니다. 15·30·40점 순으로 진행되며 듀스에서는 두 점 연속 따면 승리합니다.', tennis);
for (const id of [37, 41])
  arcade(
    id,
    id === 37
      ? '화면을 터치하거나 끌어 내 선수 줄을 옮기세요(세로 화면은 아래쪽, 가로 화면은 왼쪽 팀). 시계 또는 반시계 킥을 누르거나 필드를 짧게 탭해 골을 넣으세요(탭한 쪽으로 찹니다). 골대 폭 방향으로 끌어 골키퍼를 옮기며 전후반 각 45초 동안 경기합니다.'
        : '내 쪽 절반(세로 화면은 아래, 가로 화면은 왼쪽)에서 손가락으로 말렛을 움직여 퍽을 칩니다. 말렛 이동 방향과 속도가 반사에 반영됩니다. 스매시를 누른 직후 쳐서 5골을 먼저 넣으세요.',
    (a) => {
      const hockey = id === 41,
        football = id === 37,
        score = [0, 0],
        b = ball(300, 180, football ? 8 : 7, hockey ? '#223b49' : cream);
      const me = { x: 65, y: 180 },
        ai = { x: 535, y: 180 },
        // 같은 기기 2인: each person steers a half of the field (see a.split); steer[side] is
        // where that person's finger is. 2P kicks with a short tap on the 2P half (rk).
        duo = a.duo,
        steer = [{ x: 65, y: 180 }, { x: 535, y: 180 }],
        rk = { at: -10, sign: 1, used: true },
        names = a.names;
      // Difficulty (ui.level): the rival's rod or mallet moves at 0.72x (쉬움), 1x (보통) or 1.3x
      // (어려움) speed, and its aim wobbles 26, 12 or 6 units around the ball; 어려움 also reads
      // the ball a tenth of a second ahead.
      const level = a.ui?.level,
        pace = level === 'easy' ? 0.72 : level === 'hell' ? 1.435 : level === 'hard' ? 1.3 : 1,
        wobble = level === 'easy' ? 26 : level === 'hell' ? 3.3 : level === 'hard' ? 6 : 12,
        lead = level === 'hell' ? 0.145 : level === 'hard' ? 0.1 : 0;
      let started = false,
        pause = 0,
        flash = null;
      const path = [],
        hint = hockey ? '끌어서 말렛 이동' : '끌어서 선수 줄 이동 · 탭하면 킥';
      a.aim = football ? { x:300, y:180 } : { ...me };
      // Steering releases stay silent: the hits, boards and goals carry the sound.
      a.feel.tap = null;
      a.status('터치해서 시작하세요');
      function info() {
        a.score((football ? (half === 1 ? '전반 ' : '후반 ') + Math.ceil(remaining) + '초 · ' : '') + names[0] + ' ' + score[0] + ' · ' + names[1] + ' ' + score[1]);
      }
      function serve(side) {
        Object.assign(b, { x: 300, y: 180, vx: side * 205, vy: random(140) - 70 });
        pause = 0.55;
        path.length = 0;
        info();
      }
      function start() {
        if (!started) {
          if (football) me.x = ai.x = 0;
          started = true;
          serve(-1);
          // Kick-off: the referee's whistle, or the puck dropped on the ice.
          if (hockey) a.sfx('puck', { pitch: -5, gain: 0.8 });
          else a.sfx('whistle', { gain: 0.7 });
          a.buzz('commit');
          a.status(hint);
          // the start key has done its job: it steps aside and the other pads take its room
          key.hidden = key.disabled = true;
          key.classList.remove('is-hot');
        }
      }
      const key = a.button('서브 · 시작', () =>
        started ? a.reject('경기 중 · ' + hint, key) : start(),
      );
      let kickAt = -10, kickSign = 1, kickUsed = false, keeperY = 180, kickNow = null;
      let half = 1, remaining = 45, smashUntil = -1, smashReady = 0;
      let myVelocity = {x:0,y:0}, rivalVelocity = {x:0,y:0};
      if (football) {
        key.textContent = '킥오프';
        function kick(sign) { start(); kickSign = sign; kickAt = a.time; kickUsed = false; }
        kickNow = kick;
        if (!duo) {
          a.button('↺ 반시계 킥',()=>kick(-1));
          a.button('↻ 시계 킥',()=>kick(1));
        }
      } else if (!duo) {
        a.button('스매시',()=>{
          start();
          if (a.time<smashReady) return;
          smashUntil=a.time+.22; smashReady=a.time+.65;
          a.status('스매시 · 퍽 쪽으로 말렛을 밀어 주세요');
        });
      }
      key.classList.add('is-hot');
      info();
      function goal(p) {
        score[p]++;
        flash = { p, t: a.time };
        info();
        // The net bulges: spray at the goal mouth, a freeze-frame and a shake, heavier for mine.
        const gx = p ? 4 : 596,
          y = clamp(b.y, 130, 230);
        a.burst(gx, y, { color: p ? ['#ff9a80', '#d9553f', '#fff6dc'] : [gold, '#fff6dc', '#ffd76a'], count: p ? 14 : 26,
          speed: p ? 150 : 230, life: 0.55, size: 3.5, angle: p ? 0 : Math.PI, spread: 2.4 });
        a.hitStop(p ? 0.08 : 0.14);
        a.shake(p ? 5 : 8, p ? 0.2 : 0.3);
        if (!p) a.flash('#ffe7a3', 0.22);
        a.buzz(p ? 'heavy' : 'capture');
        // The final goal is followed by the result jingle instead.
        if (football || score[p] < 5) {
          if (hockey) a.sfx('buzzer', { gain: p ? 0.6 : 0.9, pitch: p ? -3 : 0 });
          else a.sfx('whistle', { gain: 0.75, pitch: p ? -2 : 0 });
          if (p) a.sfx('miss', { gain: 0.7, delay: 0.12 });
          else {
            a.sfx('net', { gain: 0.8 });
            a.sfx('cheer', { gain: 1, delay: 0.06 });
          }
        } else a.sfx('net', { gain: 0.8 });
        if (hockey && score[p] >= 5) {
          a.finish(names[p] + ' 승리 · ' + score.join(' : '));
          return;
        }
        serve(p ? -1 : 1);
      }
      // Each outfield piece follows its own lengthwise groove. The keeper slides across goal.
      const slots = [[121, 105], [121, 255], [265, 180], [400, 52], [400, 308]];
      const players = p => {
        if (!football) return [p ? ai : me];
        const shift = p ? ai.x : me.x;
        return [{ x: p ? 575 : 25, y: p ? clamp(ai.y,118,242) : keeperY },
          ...slots.map(([x,y]) => ({x: (p ? 600-x : x) + shift, y}))];
      };
      // The table never changes, so it is painted once: the rink or pitch by code, its artwork
      // over that once loaded, then the markings and the rods.
      function field(q) {
        if (hockey) {
          q.fillStyle = '#e6eef0';
          q.fillRect(0, 0, 600, 360);
          q.fillStyle = '#9db3bb';
          for (let x = 20; x < 600; x += 20) for (let y = 20; y < 360; y += 20) q.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
          texture(q, 'ice', 0, 0, 600, 360, 0.6);
          bevel(q, 0, 0, 600, 360, 9, '#b9c3c8', '#5f6f7880', a.turned());
          q.fillStyle = '#14191c';
          q.fillRect(0, 118, 9, 124);
          q.fillRect(591, 118, 9, 124);
        } else {
          q.fillStyle = '#3f8a55';
          q.fillRect(0, 0, 600, 360);
          q.fillStyle = '#ffffff10';
          for (let k = 0; k < 6; k++) q.fillRect(10 + k * 96.7, 10, 48.3, 340);
          texture(q, 'grass', 0, 0, 600, 360);
          bevel(q, 0, 0, 600, 360, 7, '#6b4a2c', '#00000055', a.turned());
          q.fillStyle = '#10201a';
          q.fillRect(0, 118, 7, 124);
          q.fillRect(593, 118, 7, 124);
        }
        const ok = material(q, hockey ? 'hockey-rink' : 'sport-pitch', 1),
          ink = hockey ? '#60899b' : '#e7e4c9aa';
        // The painted rink already has its rounded rails and goal mouths; square guides would sit off them.
        const guides = !(hockey && ok);
        q.strokeStyle = ink;
        q.lineWidth = 2;
        if (guides) q.strokeRect(10, 10, 580, 340);
        line(q, 300, guides ? 10 : 24, 300, guides ? 350 : 336, hockey ? '#c45f5fb0' : ink, 3);
        circle(q, 300, 180, 48, ink, true);
        circle(q, 300, 180, hockey ? 5 : 3, hockey ? '#c45f5fb0' : ink);
        q.strokeStyle = ink;
        q.lineWidth = 2;
        if (guides) for (const x of [0, 556]) q.strokeRect(x, 112, 44, 136);
        if (football) {
          for (const [x,y] of slots) for (const center of [x,600-x]) {
            line(q,center-88,y+1,center+88,y+1,'#172e23',5);
            line(q,center-88,y+3,center+88,y+3,'#adc9b2',1);
          }
          for (const x of [25,575]) line(q,x,118,x,242,'#172e23',5);
        }
        vignette(q, 0, 0, 600, 360, 0.55);
        return ok;
      }
      if (duo && a.live && football)
        a.live.keys = () => ['↺ 반시계 킥', '↻ 시계 킥'].map((label, k) => ({ label, tap(side) {
          const sign = k ? 1 : -1, last = side ? rk.at : kickAt;
          if (a.time - last < 0.3) return;
          start();
          if (side) Object.assign(rk, { at: a.time, sign, used: false });
          else kickNow(sign);
          a.sfx('swoosh', { gain: 0.5, pitch: 3 });
        } }));
      if (duo)
        a.split({
          down(side, p) {
            start();
            steer[side] = p;
          },
          move(side, p) {
            steer[side] = p;
          },
          // Football: a short tap on your own half kicks, toward the side of the ball it touched.
          up(side, p, from) {
            steer[side] = p;
            if (!football || Math.hypot(p.x - from.x, p.y - from.y) >= 9) return;
            const sign = p.y > b.y ? 1 : -1;
            if (side) {
              if (a.time - rk.at < 0.3) return;
              Object.assign(rk, { at: a.time, sign, used: false });
            } else {
              if (a.time - kickAt < 0.3) return;
              kickNow(sign);
            }
            a.sfx('swoosh', { gain: 0.5, pitch: 3 });
          },
        });
      return {
        down: start,
        // Football: a short tap on the field also kicks, swinging the ball toward the tapped side.
        tap(p, from) {
          const was = started;
          start();
          if (duo) return;
          if (!kickNow || !was || !from || Math.hypot(p.x - from.x, p.y - from.y) >= 9) return;
          if (a.time - kickAt < 0.3) return a.reject('킥 준비 중');
          kickNow(p.y > b.y ? 1 : -1);
          a.sfx('swoosh', { gain: 0.5, pitch: 3 });
          a.buzz('tap');
        },
        step(dt) {
          if (!started) return;
          const move = (v, t, spd) => v + clamp(t - v, -spd * dt, spd * dt);
          const aim = duo ? steer[0] : a.aim;
          if (football) {
            keeperY = move(keeperY, clamp(aim.y, 118, 242), 640);
            me.x = move(me.x, clamp((aim.x-300)*.4,-88,88), 390);
            ai.x = duo ? move(ai.x, clamp((steer[1].x-300)*.4,-88,88), 390) : move(ai.x, clamp((b.x-300)*.35,-88,88), 150 * pace);
            if (pause <= 0) {
              const previous = Math.ceil(remaining);
              remaining = Math.max(0, remaining - dt);
              if (Math.ceil(remaining) !== previous) info();
              if (!remaining) {
                if (half === 2) {
                  a.finish((score[0] === score[1] ? '무승부' : names[score[0] > score[1] ? 0 : 1] + ' 승리') + ' · ' + score.join(' : '));
                  return;
                }
                half = 2; remaining = 45; serve(1); a.sfx('whistle');
              }
            }
          }
          const ox=me.x, oy=me.y, ax=ai.x, ay=ai.y;
          me.y = move(me.y, clamp(aim.y, 15, 345), 640);
          ai.y = duo ? move(ai.y, clamp(steer[1].y, 15, 345), 640) : move(ai.y, clamp(b.y + b.vy * lead + wobble * Math.sin(a.time * 3), 18, 342), (hockey ? 195 : 155) * pace);
          if (hockey) {
            me.x = move(me.x, clamp(aim.x, 18, 290), 650);
            ai.x = duo ? move(ai.x, clamp(steer[1].x, 310, 582), 650) : move(ai.x, clamp(b.x + 18, 330, 568), 165 * pace);
            myVelocity={x:(me.x-ox)/Math.max(.001,dt),y:(me.y-oy)/Math.max(.001,dt)};
            rivalVelocity={x:(ai.x-ax)/Math.max(.001,dt),y:(ai.y-ay)/Math.max(.001,dt)};
          }
          if (pause > 0) {
            pause -= dt;
            return;
          }
          advance(b, dt);
          if(football && (b.x<22 || b.x>578) && (b.y<22 || b.y>338)) {
            b.vx=b.x<300?200:-200; b.vy=b.y<180?195:-195;
            a.sfx('thud',{pitch:3,gain:.7});
          }
          remember(path, b);
          // Side boards: a hard clack on the rink, a dull knock on the table's wooden rail.
          const rail = () => {
            const pace = clamp(Math.hypot(b.vx, b.vy) / 460, 0.25, 1);
            if (hockey) a.sfx('puck', { pitch: -4, gain: 0.35 + 0.35 * pace });
            else a.sfx('thud', { gain: 0.3 + 0.3 * pace });
          };
          if (b.y < b.r || b.y > 360 - b.r) {
            b.y = clamp(b.y, b.r, 360 - b.r);
            b.vy *= -1;
            rail();
          }
          for (const p of [0, 1])
            for (const o of players(p)) {
              const direction = p ? -1 : 1,
                dy = b.y - o.y,
                dx = b.x - o.x;
              if(hockey) {
                const gap=Math.hypot(dx,dy);
                if(gap>=26) continue;
                const nx=gap ? dx/gap : direction, ny=gap ? dy/gap : 0;
                const velocity=p ? rivalVelocity : myVelocity;
                const closing=(velocity.x-b.vx)*nx+(velocity.y-b.vy)*ny;
                b.x=o.x+26.5*nx; b.y=o.y+26.5*ny;
                if(closing>0) {
                  const smash=!p && smashUntil>=a.time;
                  const impulse=Math.min(650,closing*(smash ? 2.4 : 1.85));
                  b.vx=clamp(b.vx+impulse*nx,-550,550);
                  b.vy=clamp(b.vy+impulse*ny,-450,450);
                  if(smash) smashUntil=-1;
                  a.sfx('puck',{gain:smash?1:.65}); if(!p)a.buzz(smash?'heavy':'commit');
                }
                continue;
              }
              const kicking = football && (p ? duo && !rk.used && a.time - rk.at < .23 : !kickUsed && a.time-kickAt < .23);
              const hits = Math.hypot(dx, dy) < (kicking ? 32 : hockey ? 26 : 21);
              if (hits && (kicking || b.vx * direction < 0)) {
                b.x = o.x + direction * 24;
                b.vx = direction * clamp(Math.abs(b.vx) * 1.08 + 12, 200, 460);
                b.vy = clamp(dy * 13, -240, 240);
                if (kicking) { b.vx = direction * 470; b.vy += (p ? rk.sign : kickSign)*110; if (p) rk.used = true; else kickUsed = true; }
                // Harder hits ring louder and higher; the far side is a little quieter.
                const pace = (Math.abs(b.vx) - 200) / 260;
                a.sfx(hockey ? 'puck' : 'kick', { gain: (p ? 0.7 : 1) * (0.7 + 0.45 * pace), pitch: pace * 3 });
                a.burst(b.x, b.y, { color: hockey ? ['#e9fbff', '#9fd0e0'] : ['#fff6dc', '#cfe8b0'], count: 3 + Math.round(pace * 7),
                  speed: 60 + pace * 120, life: 0.25, size: 2, angle: direction > 0 ? 0 : Math.PI, spread: 1.6 });
                if (pace > 0.8) a.shake(2, 0.1);
                if (!p) a.buzz(pace > 0.8 ? 'heavy' : 'commit');
              }
            }
          if (b.x < 0 || b.x > 600) {
            if (Math.abs(b.y - 180) < 62) goal(b.x < 0 ? 1 : 0);
            else {
              b.vx *= -1;
              b.x = clamp(b.x, 1, 599);
              rail();
            }
          }
        },
        draw(g) {
          still(a, g, 'field' + (a.turned() ? 't' : ''), field);
          // Inset goal mouths and brushed posts sit outside the scoring line.
          g.save();
          for(const end of [0,1]){
            g.save();if(end){g.translate(600,0);g.scale(-1,1)}
            g.fillStyle='#16151390';g.fillRect(0,118,7,124);
            for(const y of [118,242]){
              g.fillStyle='#594b36';g.fillRect(0,y-2,13,6);
              g.fillStyle=hockey?'#f0d997':'#fff8dc';g.fillRect(0,y-2,13,3)
            }
            g.restore()
          }
          g.restore();
          const turn = a.turned() ? Math.PI / 2 : 0;
          // Big faint score on each half: readable without looking up at the status rail.
          g.save();
          g.globalAlpha = hockey ? 0.22 : 0.3;
          a.tag(g, String(score[0]), 200, 180, 54, hockey ? '#24485a' : '#fff8dd', null);
          a.tag(g, String(score[1]), 400, 180, 54, hockey ? '#24485a' : '#fff8dd', null);
          g.restore();
          // Before the serve: show which half is mine and invite the first touch.
          if (!started) {
            g.save();
            g.globalAlpha = 0.16 + 0.12 * a.pulse(3);
            g.fillStyle = '#ffe7a3';
            g.fillRect(12, 12, 286, 336);
            g.restore();
            if (duo) {
              g.save();
              g.globalAlpha = 0.16 + 0.12 * a.pulse(3);
              g.fillStyle = '#ffb4a3';
              g.fillRect(302, 12, 286, 336);
              g.restore();
              a.tag(g, names[0] + ' 쪽 · ' + (a.live ? '폰을 터치해서 시작' : '터치해서 시작'), a.turned() ? 190 : 175, a.turned() ? 180 : 318, 19, '#fff8dd', '#173a31e0');
              a.tag(g, names[1] + ' 쪽', a.turned() ? 410 : 425, a.turned() ? 180 : 318, 19, '#fff8dd', '#5a2a22e0');
            } else a.tag(g, a.live ? names[0] + ' 쪽 · 폰을 터치해서 시작' : '내 쪽 · 터치해서 시작', a.turned() ? 190 : 175, a.turned() ? 180 : 318, 19, '#fff8dd', '#173a31e0');
          }
          // Where my finger is steering: a guide across my half.
          if (started && a.holding && !duo && !a.over()) {
            g.save();
            g.setLineDash([6, 6]);
            if (hockey) circle(g, clamp(a.aim.x, 18, 290), clamp(a.aim.y, 15, 345), 24, '#1d4f63aa', true);
            else line(g, 14, clamp(a.aim.y, 15, 345), 296, clamp(a.aim.y, 15, 345), '#fff3c477', 2);
            g.restore();
          }
          // Goal flash: the scoring side lights up briefly.
          // (Not on the final frame: the result veil reads alone.)
          if (flash && a.time - flash.t < 0.9 && !a.over()) {
            const k = 1 - (a.time - flash.t) / 0.9;
            g.save();
            g.globalAlpha = 0.35 * k;
            g.fillStyle = flash.p ? '#d9553f' : '#ffd76a';
            g.fillRect(flash.p ? 0 : 300, 0, 300, 360);
            g.restore();
            a.tag(g, duo ? names[flash.p] + ' 득점' : flash.p ? '실점' : '득점!', flash.p ? 150 : 450, 180, 26, '#fff8dd', flash.p ? '#8e2f22e0' : '#7a5a18e0');
          }
          for (const p of [0, 1])
            for (const o of players(p)) {
              const swing = p ? (duo ? rk.at : -10) : kickAt;
              if (football && a.time-swing < .23) {
                const angle = (p ? -rk.sign : kickSign)*(a.time-swing)*26;
                const dx=Math.cos(angle),dy=Math.sin(angle),x=o.x+30*dx,y=o.y+30*dy;
                const tint=p?'#ff9a80':gold;
                line(g,o.x,o.y,x,y,tint,5);
                for(const side of [-1,1])line(g,x,y,x-8*dx+side*5*dy,y-8*dy-side*5*dx,tint,3);
              }
              if (!p || duo) {
                g.save();
                g.globalAlpha = 0.55;
                glowRing(g, o.x, o.y, hockey ? 23 : 18, p ? '#ff9a80' : gold, 2);
                g.restore();
              }
              if (
                !a.upright(g, o.x, o.y, (x, y) =>
                  miniature(
                    g,
                    hockey ? (p ? 'red-mallet' : 'teal-mallet') : p ? 'red-player' : 'blue-player',
                    x,
                    y,
                    hockey ? 40 : 32,
                    hockey ? 40 : 44,
                  ),
                )
              ) {
                puck(g, o.x, o.y, hockey ? 20 : 14, p ? red : blue, turn);
                if (hockey) puck(g, o.x, o.y, 9, p ? '#f08a76' : '#59bcc6', turn);
                else circle(g, o.x, o.y, 5, p ? '#784b45' : '#246372');
              }
            }
          if (pause <= 0) trail(g, path, b.r, hockey ? '#223b49' : '#fff6dc');
          if (hockey) {
            // the puck rides on a cushion of light, brighter the faster it goes
            const pace = calm.matches ? 0 : clamp(Math.hypot(b.vx, b.vy) / 500, 0, 1);
            glow(g, b.x, b.y, b.r * (2.6 + pace), '#6fe6ff', 0.4 + 0.35 * pace);
            if(!globalThis.tableCast?.(g,'puck',b.x,b.y,b.r,b.color))puck(g, b.x, b.y, b.r, b.color, turn);
            g.strokeStyle = '#8fe9ff';
            g.lineWidth = 1.2;
            g.beginPath();
            g.ellipse(b.x, b.y, b.r * 0.58, b.r * 0.58, 0, 0, Math.PI * 2);
            g.stroke();
          } else if (!globalThis.tableCast?.(g,'soccer',b.x,b.y,b.r,'#ffeeca') && !miniature(g, 'football', b.x, b.y, b.r * 2, b.r * 2)) puck(g, b.x, b.y, b.r, b.color, turn);
        },
      };
    },
    true,
  );
arcade(
  39,
  '펀치로 상대를 밀고 가드를 누르고 있으면 막습니다. 상대가 뻗기 직전에 치면 카운터입니다. 링 끝까지 밀거나 30초 뒤 앞서면 승리합니다.',
  (a) => {
    const hp = [12, 12],
      gloves = ['하이', '로우'];
    let begun = false,
      guard = false,
      tell = 0,
      aiGuard = 0,
      ready = 0,
      strike = 0,
      mySwing = 0,
      aiSwing = 0,
      last = -1,
      done = false, deadline = 0;
    // 같은 기기 2인: each person boxes from a half of the field (left 1P, right 2P). A short tap
    // throws a punch (upper half high, lower half low) after a 0.3 s wind-up the other can see;
    // holding a finger guards. A punch that lands while the other is winding up is a counter.
    const duo = a.duo,
      names = a.names,
      wind = [0, 0],
      windHigh = [0, 0],
      guardOn = [false, false],
      held = [0, 0],
      lastP = [-1, -1],
      swingP = [0, 0];
    // Difficulty (ui.level). Wind-up before the rival's punch lands: 0.85 s (쉬움), 0.65 s (보통),
    // 0.48 s (어려움); the rest between punches is scaled 1.35x, 1x, 0.75x. Guard after each
    // exchange: 쉬움 1 in 4, 보통 1 in 2, 어려움 reads a flurry (3 in 4 right after my punch).
    const level = a.ui?.level,
      windup = level === 'easy' ? 0.85 : level === 'hell' ? 0.403 : level === 'hard' ? 0.48 : 0.65,
      rest = level === 'easy' ? 1.35 : level === 'hell' ? 0.637 : level === 'hard' ? 0.75 : 1,
      guardRead = () => level === 'easy' ? (random(4) ? 0 : 1)
        : (level === 'hard' || level === 'hell') ? (Math.random() < (a.time - last < 1 ? 0.75 : 0.5) ? 1 : 0)
        : random(2);
    const hud = a.hud('fight');
    hud.innerHTML =
      '<div class="hp me"><span>' + names[0] + '</span><b><i></i></b><em></em></div>' +
      '<p class="call" aria-live="off"></p>' +
      '<div class="hp them"><span>' + names[1] + '</span><b><i></i></b><em></em></div>';
    const [mine, call, theirs] = hud.children;
    function sync() {
      for (const [el, v] of [
        [mine, hp[0]],
        [theirs, hp[1]],
      ]) {
        const n = Math.max(0, v);
        el.style.setProperty('--hp', n / 24);
        el.classList.toggle('low', n <= 4);
        el.querySelector('em').textContent = n + '칸';
      }
      const text = done
        ? '경기 종료'
        : duo
        ? names.map((n, i) => n + (guardOn[i] ? ' 가드' : wind[i] ? ' ' + gloves[windHigh[i]] + '!' : '')).join(' · ')
        : strike
        ? '상대 ' + gloves[tell] + ' 펀치! ' + (guard ? '가드 중' : '가드를 누르세요')
        : (guard ? '막는 중' : '펀치 준비');
      if (call.textContent !== text) call.textContent = text;
      call.classList.toggle('hot', !done && !!strike && !guard);
      call.classList.toggle('safe', !done && !!strike && guard);
      if (guardKey) guardKey.textContent = guard ? '가드 중' : '길게 눌러 가드';
    }
    const info = () => {
      a.score((begun ? Math.max(0,Math.ceil(deadline-a.time)) : 30) + '초 · ' + names[0] + ' ' + hp[0] + '칸 · ' + names[1] + ' ' + hp[1] + '칸');
      sync();
    };
    function start() {
      if (!begun) {
        begun = true; deadline = a.time+30;
        ready = a.time + 0.7;
      }
    }
    function punch(n) {
      start();
      if (guard) return;
      if (a.time - last < 0.43) {
        a.reject('숨 고르는 중 · 잠깐 뒤에 치세요', a.keys()[n]);
        return;
      }
      last = a.time;
      mySwing = a.time + 0.25;
      cool(a.keys()[n]);
      // The glove lands as the arm reaches out (about 60 ms into the swing).
      const gy = n ? 218 : 188;
      if (!aiGuard || strike) {
        const force = strike && strike-a.time < .24 ? 3 : 2;
        hp[1] = Math.max(0,hp[1]-force); hp[0] = 24-hp[1];
        a.status(gloves[n] + ' 적중');
        const ko = hp[1] <= 0;
        a.sfx('punch', { gain: ko ? 1.3 : 1, pitch: n ? -2 : 0, delay: 0.05 });
        a.burst(345, gy, { color: ['#fff6dc', '#ffd27a', red], count: ko ? 30 : 12, speed: ko ? 240 : 150, life: 0.35, angle: 0, spread: 2 });
        a.shake(ko ? 10 : 4, ko ? 0.35 : 0.14);
        a.hitStop(ko ? 0.2 : 0.05);
        a.buzz(ko ? 'capture' : 'heavy');
        theirs.classList.remove('hurt');
        void theirs.offsetWidth;
        theirs.classList.add('hurt');
      } else {
        a.status('상대 가드');
        a.sfx('block', { delay: 0.05 });
        a.burst(335, gy, { color: '#cfe2d6', count: 5, speed: 80, life: 0.22, angle: Math.PI, spread: 1.6 });
        a.buzz('commit');
      }
      aiGuard = guardRead();
      info();
      if (hp[1] <= 0) {
        done = true;
        sync();
        knockout();
        a.finish('나 · KO 승리');
      }
    }
    // KO: the bell rings the fight off before the result jingle.
    function knockout() {
      a.sfx('thud', { gain: 1.2, pitch: -4, delay: 0.12 });
      a.seq('bell', 3, { step: 0.16, gain: 0.8, fall: 0.85, delay: 0.25 });
      a.flash('#fff6dc', 0.25);
    }
    function cool(el) {
      if (!el) return;
      el.classList.remove('cooling');
      void el.offsetWidth;
      el.classList.add('cooling');
      setTimeout(() => el.classList.remove('cooling'), 430);
    }
    // The hall and the ring, painted once: lamps, the canvas and apron by code, the ring artwork
    // over them once loaded, then the posts and ropes.
    function ringside(q) {
      const hall = q.createLinearGradient(0, 0, 0, 360);
      hall.addColorStop(0, '#3f4858');
      hall.addColorStop(1, '#1c2333');
      q.fillStyle = hall;
      q.fillRect(0, 0, 600, 360);
      for (const x of [140, 460]) glow(q, x, 18, 200, '#ffe9b8', 0.22);
      // the crowd: rows of dim heads beyond the ropes
      const r = dice(39);
      for (let row = 0; row < 3; row++)
        for (let x = 8 + row * 9; x < 600; x += 21) {
          q.fillStyle = r() < 0.5 ? '#2a3243' : '#343d50';
          q.beginPath();
          q.ellipse(x + r() * 6, 66 + row * 17 + r() * 4, 7, 8, 0, 0, Math.PI * 2);
          q.fill();
        }
      q.fillStyle = '#798aa2';
      q.fillRect(25, 155, 550, 150);
      texture(q, 'felt', 25, 155, 550, 150, 0.8);
      q.fillStyle = '#27334a';
      q.fillRect(15, 305, 570, 55);
      q.fillStyle = '#c94a3a';
      q.fillRect(15, 305, 570, 5);
      const ok = material(q, 'boxing-ring', 1);
      for (const x of [25, 575]) {
        line(q, x, 109, x, 291, '#926d48', 12);
        line(q, x - 2, 110, x - 2, 290, '#e6c294', 3);
      }
      for (const y of [125, 166, 205]) {
        line(q, 25, y + 2.5, 575, y + 2.5, '#0000003a', 3);
        line(q, 25, y, 575, y, y === 125 ? red : cream, 4);
        line(q, 25, y - 1.2, 575, y - 1.2, '#ffffff66', 1);
      }
      vignette(q, 0, 0, 600, 360, 0.7);
      return ok;
    }
    let guardKey = null;
    if (!duo) {
      a.button('펀치', () => punch(strike ? tell : 0));
      guardKey = a.button('길게 눌러 가드', () => {});
      heldButton(guardKey, pressed => {
        if (done || guard === pressed || (pressed && a.time < mySwing)) return;
        start(); guard = pressed; sync();
      });
      guardKey.classList.add('guard');
    } else {
      a.split({
        down(side) { start(); held[side] = a.time; },
        up(side, p) {
          const tap = held[side] && a.time - held[side] < 0.25;
          held[side] = 0;
          guardOn[side] = false;
          if (tap) throwPunch(side, p.y < 200 ? 0 : 1);
          sync();
        },
      });
    }
    if (duo && a.live)
      a.live.keys = () => [
        { label: '위 펀치', tap: (side) => { start(); throwPunch(side, 0); } },
        { label: '아래 펀치', tap: (side) => { start(); throwPunch(side, 1); } },
        { label: '길게 눌러 가드', hold(side, on) {
          if (done || (on && wind[side])) return;
          start();
          held[side] = 0;
          guardOn[side] = on;
          sync();
        } },
      ];
    function throwPunch(side, high) {
      if (done || guardOn[side] || wind[side]) return;
      if (a.time - lastP[side] < 0.43) return a.reject(names[side] + ' 숨 고르는 중');
      wind[side] = a.time + 0.3;
      windHigh[side] = high;
      a.sfx('swoosh', { gain: 0.45, pitch: high ? -5 : 2 });
      sync();
    }
    // A punch of the duo game lands (or meets the guard) at the end of its wind-up.
    function land(side) {
      const o = 1 - side, gy = windHigh[side] ? 218 : 188, at = side ? 255 : 345;
      wind[side] = 0;
      lastP[side] = a.time;
      swingP[side] = a.time + 0.25;
      if (guardOn[o]) {
        a.status(names[o] + ' 가드');
        a.sfx('block', { gain: 1.05, delay: 0.03 });
        a.burst(at, gy, { color: ['#8fe0b0', '#fff6dc'], count: 7, speed: 100, life: 0.25, angle: side ? 0 : Math.PI, spread: 1.6 });
        a.buzz('commit');
      } else {
        const counter = wind[o] > 0, force = counter ? 3 : 2;
        if (counter) wind[o] = 0;
        hp[o] = Math.max(0, hp[o] - force);
        hp[side] = 24 - hp[o];
        const ko = hp[o] <= 0;
        a.status(names[side] + (counter ? ' 카운터!' : ' 적중'));
        a.sfx('punch', { gain: ko ? 1.3 : 1, pitch: windHigh[side] ? -2 : 0, delay: 0.03 });
        a.burst(at, gy, { color: ['#fff6dc', '#ffd27a', side ? '#ff9a80' : red], count: ko ? 30 : 12, speed: ko ? 240 : 150, life: 0.35, angle: side ? Math.PI : 0, spread: 2 });
        a.shake(ko ? 10 : 4, ko ? 0.35 : 0.14);
        a.hitStop(ko ? 0.2 : 0.05);
        a.buzz(ko ? 'capture' : 'heavy');
        const bar = o ? theirs : mine;
        bar.classList.remove('hurt');
        void bar.offsetWidth;
        bar.classList.add('hurt');
        if (ko) {
          done = true;
          info();
          knockout();
          a.finish(names[side] + ' · KO 승리');
          return;
        }
      }
      info();
    }
    info();
    a.status(a.live ? '폰의 펀치를 눌러 시작하세요' : duo ? '왼쪽 1P · 오른쪽 2P · 짧게 눌러 펀치, 길게 눌러 가드' : '펀치를 눌러 시작하세요');
    return {
      step(dt) {
        if (!begun || done) return;
        if (a.time >= deadline) {
          done = true; info(); knockout();
          a.finish(hp[0] === hp[1] ? '무승부' : names[hp[0] > hp[1] ? 0 : 1] + ' · 판정승'); return;
        }
        if (Math.floor(a.time-dt) !== Math.floor(a.time)) info();
        if (duo) {
          for (const side of [0, 1]) {
            if (held[side] && !wind[side] && !guardOn[side] && a.time - held[side] >= 0.25) {
              guardOn[side] = true;
              sync();
            }
            if (wind[side] && a.time >= wind[side]) land(side);
            if (done) return;
          }
          return;
        }
        if (!strike && a.time > ready) {
          tell = random(2);
          strike = a.time + windup;
          a.status('상대 ' + gloves[tell] + ' 펀치 준비');
          // The wind-up is heard as well as seen: a soft rising cue, low or high.
          a.sfx('swoosh', { gain: 0.4, pitch: tell ? -5 : 2 });
          sync();
        }
        if (strike && a.time >= strike) {
          aiSwing = a.time + 0.27;
          const gy = tell ? 218 : 188;
          if (!guard || a.time - last < 0.22) {
            hp[0] = Math.max(0,hp[0]-2); hp[1] = 24-hp[0];
            a.status('상대 펀치 적중');
            const ko = hp[0] <= 0;
            a.sfx('punch', { gain: ko ? 1.2 : 0.85, pitch: -3, delay: 0.05 });
            a.burst(255, gy, { color: ['#ff9a80', '#fff6dc'], count: ko ? 26 : 10, speed: ko ? 220 : 140, life: 0.35, angle: Math.PI, spread: 2 });
            a.shake(ko ? 12 : 6, ko ? 0.4 : 0.2);
            a.hitStop(ko ? 0.2 : 0.06);
            a.flash('#c4513d', 0.16);
            a.buzz('heavy');
            mine.classList.remove('hurt');
            void mine.offsetWidth;
            mine.classList.add('hurt');
          } else {
            a.status('가드 성공 · 가드를 놓고 반격하세요');
            a.sfx('block', { gain: 1.1, delay: 0.05 });
            a.burst(268, gy, { color: ['#8fe0b0', '#fff6dc'], count: 7, speed: 100, life: 0.25, angle: 0, spread: 1.6 });
            a.shake(2, 0.1);
            a.buzz('commit');
          }
          info();
          strike = 0;
          ready = a.time + (0.55 + Math.random() * 0.55) * rest;
          aiGuard = guardRead();
          sync();
          if (hp[0] <= 0) {
            done = true;
            sync();
            knockout();
            a.finish('상대 · KO 승리');
          }
        }
      },
      draw(g) {
        still(a, g, 'ring', ringside);
        for (const p of [0, 1]) {
          const s = p ? -1 : 1,
            x = (p ? 372 : 228) + (hp[0]-12)*5,
            y = 223,
            c = p ? red : blue,
            reach = (duo ? swingP[p] : p ? aiSwing : mySwing) > a.time ? 76 : 0,
            high = duo ? guardOn[p] || (wind[p] && windHigh[p]) : p ? (strike ? tell : aiGuard) : guard;
          const lunging = reach > 0;
          // A soft contact shadow under each boxer, light from the upper left.
          if (!shadow(g, x + 8, y + 60, 54, 12, 0.6)) {
            g.save();
            g.fillStyle = '#10182466';
            g.beginPath();
            g.ellipse(x + 8, y + 60, 46, 9, 0, 0, Math.PI * 2);
            g.fill();
            g.restore();
          }
          const drawn = miniature(g, p ? 'red-boxer' : 'teal-boxer',
            x + s * (lunging ? 18 : 0), y - (high ? 12 : 8), 102, high ? 139 : 127);
          if (drawn) {
            if (lunging) {
              line(g, x + s * 26, y - 9, x + s * 84, y - (high ? 5 : 35), c, 14);
              if(!globalThis.tableCast?.(g,'glove',x+s*92,y-(high?5:35),18,p?'#cf3a2e':'#087c83'))
                  disc(g, ball(x + s * 92, y - (high ? 5 : 35), 16, c));
            }
            continue;
          }
          g.fillStyle = '#26343c';
          g.fillRect(x - 23, y + 17, 16, 33);
          g.fillRect(x + 7, y + 17, 16, 33);
          disc(g, ball(x, y - 50, 22, '#c79870'));
          disc(g, ball(x, y, 34, c));
          disc(g, ball(x + s * (30 + reach), y - (high ? 5 : 35), 18, c));
          disc(g, ball(x - s * 18, y - 28, 15, c));
        }
        if (done) return;
        // Labels stay inside the visible part of the ring when portrait crops its edges.
        const [x0, x1] = a.view();
        if (duo) {
          // Each boxer's state over its head; a winding punch shows its countdown ring.
          for (const side of [0, 1]) {
            const x = side ? Math.min(470, x1 - 34) : Math.max(130, x0 + 62);
            if (wind[side]) {
              const left = clamp((wind[side] - a.time) / 0.3, 0, 1), y = windHigh[side] ? 180 : 250;
              g.save();
              g.lineWidth = 5;
              g.strokeStyle = side ? '#ff8a6b' : '#8fd7ff';
              g.beginPath();
              g.arc(x, y, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left);
              g.stroke();
              g.restore();
            }
            a.tag(g, names[side] + (guardOn[side] ? ' 가드' : wind[side] ? ' 펀치!' : ''), x, 100, 17, '#fff8dd', side ? '#8e2f22e6' : '#1d5560dd');
          }
          return;
        }
        // My guard height, at the height it covers.
        a.tag(g, (guard ? '가드 중' : '펀치 준비'), Math.max(120, x0 + 62), guard ? 250 : 180, 17,
          '#e9fbff', '#1d5560dd');
        if (strike) {
          // The incoming punch with a countdown ring: how long until it lands.
          const left = clamp((strike - a.time) / windup, 0, 1),
            safe = guard,
            rx = Math.min(470, x1 - 34);
          g.save();
          g.lineWidth = 5;
          g.strokeStyle = '#00000055';
          g.beginPath();
          g.arc(rx, tell ? 250 : 180, 24, 0, Math.PI * 2);
          g.stroke();
          g.strokeStyle = safe ? '#8fe0b0' : '#ff8a6b';
          g.beginPath();
          g.arc(rx, tell ? 250 : 180, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left);
          g.stroke();
          g.restore();
          a.tag(g, gloves[tell] + '!', rx, tell ? 250 : 180, 15, '#fff8dd', null);
          a.tag(g, '상대 ' + gloves[tell] + ' 펀치', Math.min(375, x1 - 80), 100, 18, '#fff8dd', safe ? '#1f6047e6' : '#8e2f22e6');
        }
      },
    };
  },
  false,
  1.5,
);
arcade(
  40,
  '3이닝 동안 공격과 수비를 번갈아 합니다. 공격에서는 스윙 키 하나로 칩니다. 첫 스윙 키가 투구를 부르고, 그다음 공은 저절로 옵니다. 공이 홈플레이트에 닿을 때 스윙하세요. 타자는 좌우로 끌어 움직이고 타석을 바꿀 수 있습니다. 수비에서는 위로 밀었다 놓거나 구종 버튼으로 직구·변화구를 던집니다. 3스트라이크는 아웃이고 3아웃이면 공수가 교대됩니다.',
  (a) => {
    let pitch = -1,
      outs = 0,
      strikes = 0,
      inning = 1,
      batting = 0,
      bases = [0, 0, 0],
      speed = 1,
      note = '스윙을 누르면 첫 공이 와요',
      cpuSwing = 1,
      shout = null;
    const runs = [0, 0],
      plateTime = 1,
      // 같은 기기 2인: the side in the field pitches with the pitch keys (직구·느린 공·슬라이더·커브),
      // the side at bat swings with 스윙 or a tap on the field; they change over every three outs.
      duo = a.duo,
      names = a.names;
    if (duo) note = a.live ? names[1] + ' 차례 · 투구 키로 첫 공을 던져요' : '2P가 투구 키로 첫 공을 던져요';
    // ready: the batter has asked for a first pitch; after that pitches come on their own
    let swingPoint=null;
    let contactAt = -10, play = null, bend = 0, batterX = 0, stance = -1, pitchGrip = null, ready = false, idle = 0;
    const hud = a.hud('scoreboard');
    hud.innerHTML =
      '<p class="inning"><b></b><span></span></p>' +
      '<p class="runs"><span>' + names[0] + '</span><b></b><span>' + names[1] + '</span></p>' +
      '<p class="count"><span>S</span><i></i><i></i><span>O</span><i></i><i></i></p>' +
      '<p class="diamond" aria-hidden="true"><i></i><i></i><i></i></p>';
    const [inningEl, runsEl, countEl, diamond] = hud.children;
    const why = {
      slow: '느린 공은 투구 차례에만 던져요',
      swing: '지금은 투구 차례 · 직구나 느린 공',
    };
    function sync() {
      inningEl.querySelector('b').textContent = inning + '회' + (batting ? '말' : '초');
      inningEl.querySelector('span').textContent = duo ? names[batting] + ' 타격 · ' + names[1 - batting] + ' 투구' : batting ? '수비 · 투구' : '공격 · 타격';
      runsEl.querySelector('b').textContent = runs[0] + ' : ' + runs[1];
      const dots = countEl.querySelectorAll('i');
      dots.forEach((d, i) => d.classList.toggle('on', i < 2 ? i < strikes : i - 2 < outs));
      diamond.querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', !!bases[i]));
      const [pitchKey, slowKey, swingKey] = a.keys();
      if (!pitchKey) return;
      if (duo) {
        pitchKey.textContent = '직구';
        stanceKey.hidden = true;
        for (const key of [pitchKey, slowKey, ...curveKeys]) {
          key.hidden = false;
          if (!a.ended) key.disabled = pitch >= 0 || !!play;
        }
        swingKey.hidden = false;
        if (!a.ended) swingKey.disabled = false;
        swingKey.classList.toggle('is-hot', pitch >= 0);
        return;
      }
      pitchKey.textContent = batting ? '직구' : '투구 요청';
      for (const [key, off, reason] of [
        [slowKey, !batting, why.slow],
        [swingKey, !!batting, why.swing],
      ]) {
        if (a.ended) break;
        key.disabled = off;
        if (off) key.dataset.why = reason;
        else delete key.dataset.why;
      }
      for (const key of curveKeys) key.hidden = !batting;
      stanceKey.hidden = !!batting;
      // offense is one big 스윙 key (it also calls for the pitch); defense keeps the pitch keys
      // (a hidden key is disabled too, so it never counts as a live control)
      pitchKey.hidden = slowKey.hidden = !batting;
      swingKey.hidden = !!batting;
      if (!a.ended) {
        pitchKey.disabled = !batting;
        for (const key of curveKeys) key.disabled = !batting;
        stanceKey.disabled = !!batting;
      }
      swingKey.classList.toggle('is-hot', !batting && pitch >= 0);
    }
    function info() {
      a.score(
        inning +
          '회' +
          (batting ? '말' : '초') +
          '　' + names[0] + ' ' +
          runs[0] +
          ' : ' +
          runs[1] +
          ' ' + names[1] + '　' +
          outs +
          '아웃 · ' +
          strikes +
          '스트라이크',
      );
      a.status(note);
      sync();
    }
    function start(fast = false, curve = 0) {
      if (!batting) ready = true;
      if (play) return a.reject('타구와 주자가 이동 중이에요');
      if (pitch >= 0) return;
      pitch = 0; bend = curve;
      // Difficulty (ui.level): the rival's pitches come at 0.82x (쉬움), 1x or 1.18x (어려움)
      // speed; its swing timing spreads 1.6x, 1x or 0.7x as wide around the plate.
      const skill = a.ui?.level, quick = skill === 'easy' ? 0.82 : skill === 'hell' ? 1.261 : skill === 'hard' ? 1.18 : 1,
        spread = skill === 'easy' ? 1.6 : skill === 'hell' ? 0.565 : skill === 'hard' ? 0.7 : 1;
      speed = batting || duo ? (fast ? 1.45 : 0.78) : (0.75 + Math.random() * 0.55) * quick;
      cpuSwing = plateTime + (Math.random() - 0.5) * (fast ? 0.58 : 0.45) * spread;
      note = duo ? names[batting] + ' · 공을 보고 스윙' : batting ? '상대 타석' : '공을 보고 스윙하세요';
      // The pitcher's arm: a faster ball cuts the air higher and louder.
      a.sfx('swoosh', { gain: batting ? 0.55 + 0.25 * (speed - 0.78) : 0.45, pitch: (speed - 1) * 6 });
      if (batting) a.buzz('commit');
      info();
    }
    // looked: the batter let the ball go by without swinging.
    function swing(looked = false) {
      if (pitch < 0) {
        if (!batting) start();
        return;
      }
      const timing = pitch - plateTime;
      swingPoint=!batting&&!looked?pitchPosition(pitch,bend):null;
      const accuracy = Math.hypot(timing * 355, batting ? bend*.4 : batterX*.6);
      contactAt = a.time;
      pitch = -1;
      // The batting side's events are mine at full level; the opponent's are softer.
      const level = batting ? 0.75 : 1;
      if (accuracy > 43) {
        strikes++;
        note = '스트라이크';
        // Bat through empty air, then the ball pops into the catcher's mitt.
        if (!looked) a.sfx('swoosh', { gain: 0.7 * level, pitch: -2 });
        a.sfx('thud', { gain: 0.9 * level, pitch: 3, delay: looked ? 0 : 0.08 });
        if (strikes === 3) {
          outs++;
          strikes = 0;
          note = '삼진 아웃';
          // A strikeout of mine is a groan; striking out the opponent is a small cheer.
          if (batting) a.seq('spark', 3, { step: 0.07, rise: 4, gain: 0.6, delay: 0.16 });
          else a.sfx('miss', { gain: 0.7, delay: 0.16 });
        }
        if (!batting && !looked) a.buzz('tap');
      } else {
        const steps = accuracy < 6 ? 4 : accuracy < 15 ? 2 : 1;
        note = steps === 4 ? '홈런' : steps === 2 ? '2루타' : '안타';
        strikes = 0;
        const runners = [1, ...bases];
        play = { start: a.time, duration: .78 + steps*.17, steps, runners,
          x: clamp(300 - timing * 1540, 60, 540), y: 172 - steps*25 };
        bases = [0, 0, 0];
        let scored = 0;
        runners.forEach((v, i) => {
          if (!v) return;
          if (i + steps >= 4) {
            runs[batting]++;
            scored++;
          } else bases[i + steps - 1] = 1;
        });
        // Crack of the bat, louder for a longer hit; a home run freezes the frame and shakes it.
        const homer = steps === 4;
        a.sfx('bat', { gain: level * (homer ? 1.3 : steps === 2 ? 1.1 : 0.95), pitch: homer ? 2 : 0 });
        a.burst(300, 268, { color: ['#fff6dc', '#f9eac9', '#c19a6e'], count: homer ? 24 : 8 + steps * 3, speed: homer ? 220 : 140,
          life: 0.35, angle: -Math.PI / 2, spread: 2.2 });
        a.shake(homer ? 7 : steps * 1.5, homer ? 0.3 : 0.14);
        if (homer) {
          a.hitStop(0.14);
          a.flash('#fff6dc', 0.18);
        }
        if (!batting) {
          a.buzz(homer ? 'capture' : 'heavy');
          a.sfx('cheer', { gain: homer ? 1.1 : 0.6, delay: 0.12 });
        } else if (homer) a.sfx('miss', { gain: 0.6, delay: 0.25 });
        // Each run crosses the plate as the runners arrive: a rising chime per run.
        if (scored)
          a.seq('chime', scored, { step: 0.14, rise: 3, gain: batting ? 0.5 : 0.8, delay: play.duration * 0.9 });
      }
      const hitResult=note;
      if(!batting||duo)note+=' · '+(looked?'지켜봄':Math.abs(timing)<.025?'정타 타이밍':timing<0?'스윙 빠름':'스윙 늦음');
      shout = { text: note, good: (hitResult === '홈런' || hitResult === '2루타' || hitResult === '안타') !== !!batting, t: a.time };
      if (outs === 3) {
        if (batting && inning === 3) {
          info();
          a.finish(
            runs[0] === runs[1]
              ? '3회 무승부'
              : names[runs[0] > runs[1] ? 0 : 1] + ' 승리 · ' + runs.join(' : '),
          );
          return;
        }
        if (batting) inning++;
        batting = 1 - batting;
        outs = strikes = 0;
        bases = [0, 0, 0];
        // Side retired.
        a.sfx('buzzer', { gain: 0.6, delay: 0.35 });
        note = duo ? '공수 교대 · ' + names[batting] + ' 타격, ' + names[1 - batting] + ' 투구' : batting ? '공수 교대 · 구속을 선택하세요' : '공수 교대 · 공격 차례';
      }
      info();
    }
    const flying = () => a.reject('공이 날아가는 중 · 끝나면 다시');
    const pitchKey = a.button('투구 / 직구', () => (pitch >= 0 ? flying() : start(true)));
    a.button('느린 공', () => {
      if (!batting && !duo) a.reject(why.slow);
      else if (pitch >= 0) flying();
      else start(false);
    });
    a.button('스윙', () => {
      if (duo) pitch >= 0 ? swing() : a.reject(names[1 - batting] + '가 투구 키로 던질 차례예요');
      else if (!batting) swing();
      else a.reject(why.swing);
    }).classList.add('swing-key');
    // Two phones: the pitch keys are the pitcher's, the bat (key 2, or a tap on the field) the batter's.
    if (duo && a.live) {
      a.live.may = (side, key) => side === (key === 2 ? batting : 1 - batting);
      a.live.touch = (side) => side === batting;
    }
    const curveKeys = [['슬라이더',1],['커브',-1]].map(([name,sign]) =>
      a.button(name, () => { if (batting || duo) start(true,sign*30); }));
    const stanceKey = a.button('타석 전환', () => {
      if (!batting) stance *= -1;
    });
    pitchKey.classList.add('primary-key');
    a.ended = false;
    const finish = a.finish;
    a.finish = (m) => {
      a.ended = true;
      finish(m);
    };
    info();
    return {
      down(p) { pitchGrip = {...p}; },
      move(p) {
        if (pitchGrip && !batting) batterX = clamp((p.x-300)*.3,-36,36);
      },
      cancel() { pitchGrip = null; },
      tap: (p) => {
        const startPoint = pitchGrip; pitchGrip = null;
        if (duo) {
          if (pitch >= 0) swing();
          else if (!play) a.reject(names[1 - batting] + '가 투구 키로 던질 차례예요');
          return;
        }
        if (startPoint && Math.abs(p.x-startPoint.x) > 15 && !batting) return;
        if (batting && startPoint && startPoint.y-p.y > 16) {
          if (pitch < 0) start(true,clamp(p.x-startPoint.x,-30,30));
          return;
        }
        if (batting) {
          if (pitch < 0) start();
          else a.reject('상대가 치는 중 · 끝나면 다음 공');
        } else swing();
      },
      step(dt) {
        // on offense the next pitch comes by itself 1.4 s after the last play settles
        if (!duo && !batting && ready && pitch < 0 && !play) {
          if ((idle += dt) > 1.4) {
            idle = 0;
            start();
          }
        } else idle = 0;
        if (pitch >= 0) {
          pitch += dt * speed;
          if ((batting && !duo && pitch >= cpuSwing) || pitch > 1.48) swing(duo || !batting);
        }
        if (play && a.time - play.start >= play.duration) {
          play = null;
          // The pitch keys wait for the runners (같은 기기 2인): live again once they stop.
          sync();
        }
      },
      draw(g) {
        baseballField(g, a, bases, pitch, contactAt, play, batting, bend, batting ? 0 : batterX, batting ? -1 : stance);
        if(swingPoint&&a.time-contactAt<1.1){
          g.save();g.strokeStyle='#ffe68c';g.lineWidth=3;g.beginPath();
          g.arc(swingPoint.x,swingPoint.y-swingPoint.height,10,0,Math.PI*2);g.stroke();g.restore();
        }
        if (shout && a.time - shout.t < 1.1 && !a.over())
          a.tag(g, shout.text, 300, 92, 24, '#fff8dd', shout.good ? '#7a5a18e6' : '#3b4752e6');
      },
    };
  },
  false,
  1.2,
);
arcade(
  42,
  '가속 버튼이나 트랙을 누르고 있으면 가속하고 손을 떼면 감속합니다. 주황색 커브 구간에서 속도계가 빨간 칸에 있으면 미끄러져 시간을 잃습니다. 세 바퀴를 먼저 완주하세요.',
  (a) => {
    let go = false,
      fast = false,
      s = 0,
      cpu = 0,
      v = 0.03,
      skid = 0,
      recover = false;
    // The motor purrs faster and higher with speed; hum is the time to the next purr.
    let hum = 0,
      // curve ahead: which curve (by its centre on the lap, 0.5 or 1.0 ...) was last announced
      warned = -1,
      warnAt = -10,
      warnSide = 0,
      slips = [0,0,0], lapStart = 0,
      bestLap = 0;
    // 같은 기기 2인: 2P drives the red car by holding a finger on the other half of the field
    // (a.split); it has its own speed (v2) and skids (skid2) on the same curves.
    const duo = a.duo,
      names = a.names;
    let fast2 = false,
      v2 = 0.03,
      skid2 = 0;
    function throttle2(pressed) {
      if (a.over() || fast2 === pressed) return;
      fast2 = pressed;
      if (!go) {
        a.sfx('go', { gain: 0.8 });
        lapStart = a.time;
        go = true;
      }
      a.sfx('engine', fast2 ? { gain: 0.7, pitch: 3 } : { gain: 0.4, pitch: -6 });
    }
    // On a TV two phones read this line: it says whose car it means.
    const whose = a.live && duo ? names[0] + ' · ' : '';
    if (duo && a.live) a.live.keys = () => [{ label: '길게 눌러 가속', hold: (side, on) => (side ? throttle2(on) : throttle(on)) }];
    if (duo) a.split({ down: (side) => (side ? throttle2(true) : throttle(true)), up: (side) => (side ? throttle2(false) : throttle(false)) });
    const lap = () => Math.min(3, Math.floor(s) + 1),
      rival = () => Math.min(3, Math.floor(cpu) + 1);
    // Difficulty (ui.level): the rival car's throttle, 0.85x (쉬움, about 34 s for three laps),
    // 1x (보통, about 29 s) or 1.3x (어려움, about 22 s; a clean run of mine takes about 18 s).
    const throttleScale = { easy: 0.85, hard: 1.3, hell: 1.534 }[a.ui?.level] || 1;
    function throttle(pressed) {
      if (a.over() || fast === pressed) return;
      fast = pressed;
      // Lights out on the first press; afterwards the throttle revs up or winds down.
      if (!go) {
        a.sfx('go', { gain: 0.8 });
        lapStart = a.time;
      }
      a.sfx('engine', fast ? { gain: 0.85, pitch: 5 } : { gain: 0.5, pitch: -5 });
      a.buzz('commit');
      go = true;
      recover = false;
      a.status(whose + (fast ? '가속 중 · 커브 전에 감속' : '감속 중'));
      sync();
    }
    const key = a.button('가속', () => {});
    heldButton(key, throttle);
    key.classList.add('is-hot');
    function sync() {
      key.textContent = fast ? '가속 중' : '길게 눌러 가속';
      key.setAttribute('aria-pressed', String(fast));
      // Glows before the start and after a skid, until the throttle is pressed again.
      key.classList.toggle('is-hot', !go || (recover && !fast));
    }
    sync();
    a.status(a.live && duo ? '폰의 가속을 길게 눌러 출발' : '가속을 눌러 출발');
    const curveArc = Math.acos(0.84);
    // The circuit, painted once: grass and infield by code, the artwork over them once loaded,
    // then the slotted track, the start grid and the kerbs.
    function circuit(q) {
      const grass = q.createLinearGradient(0, 0, 600, 360);
      grass.addColorStop(0, '#62876c');
      grass.addColorStop(1, '#3b614e');
      q.fillStyle = grass;
      q.fillRect(0, 0, 600, 360);
      q.fillStyle = '#ffffff0d';
      for (let x = 0; x < 600; x += 80) q.fillRect(x, 0, 40, 360);
      texture(q, 'grass', 0, 0, 600, 360);
      const ok = material(q, 'sport-race', 1);
      const oval = (rx, ry, width, stroke, dy = 0) => {
        q.beginPath();
        q.ellipse(300, 180 + dy, rx, ry, 0, 0, Math.PI * 2);
        q.lineWidth = width;
        q.strokeStyle = stroke;
        q.stroke();
      };
      oval(234, 107, 48, '#13201b70', 5);
      oval(234, 107, 44, '#383d3e');
      for (const r of [0, 1]) {
        oval(225 + r * 18, 100 + r * 15, 23, '#384348');
        oval(225 + r * 18, 100 + r * 15, 2, '#a39f8e');
        // the slot's steel rails catch the light
        oval(225 + r * 18, 100 + r * 15, 0.6, '#e9e6d8aa', -0.8);
      }
      texture(q, 'sand', 40, 50, 520, 260, 0.25);
      for (let j=0; j<5; j++) {
        for (let k=0; k<2; k++) {
          q.fillStyle = (j+k)%2 ? '#22262a' : '#f2ecda';
          q.fillRect(517+j*7, 179+k*6, 7, 6);
        }
      }
      for (let j = 0; j < 32; j++) {
        const start = (j * Math.PI) / 16;
        q.beginPath();
        q.ellipse(300, 180, 256, 127, 0, start, start + Math.PI / 16);
        q.lineWidth = 5;
        q.strokeStyle = j % 2 ? '#ad503c' : '#ead5b1';
        q.stroke();
      }
      vignette(q, 0, 0, 600, 360, 0.6);
      return ok;
    }
    // A slot car by code (the artwork is used when it has loaded), nose toward +x.
    const paintCar = (body, dark) => (q, w, h) => {
      q.scale(w / 46, h / 29);
      q.fillStyle = '#14181b';
      for (const x of [9, 30]) for (const y of [2.5, 21.5]) q.fillRect(x, y, 8, 5);
      q.fillStyle = dark;
      q.beginPath();
      q.roundRect(4, 5.5, 39, 18, 6);
      q.fill();
      q.fillStyle = body;
      q.beginPath();
      q.roundRect(4, 5.5, 38, 16.5, 6);
      q.fill();
      q.fillStyle = '#ffffff40';
      q.fillRect(8, 7.5, 30, 2);
      q.fillStyle = '#263b43';
      q.beginPath();
      q.roundRect(20, 8.5, 11, 12, 3);
      q.fill();
      q.fillStyle = '#9fd0e055';
      q.fillRect(27, 9.5, 3, 10);
      q.fillStyle = '#fff6dc';
      q.fillRect(40, 8, 2.4, 3);
      q.fillRect(40, 18, 2.4, 3);
      q.fillStyle = dark;
      q.fillRect(2, 8, 4, 13);
    };
    const carArt = [paintCar('#f4e1ba', '#a8946a'), paintCar('#e06c57', '#8e3527')];
    return {
      down: () => duo || throttle(true), tap: () => duo || throttle(false), cancel: () => duo || throttle(false),
      step(dt) {
        if (!go) return;
        const curve = Math.abs(Math.cos(s * Math.PI * 2)) > 0.84;
        if (skid > 0) {
          skid -= dt;
          v = 0.035;
        } else {
          v = clamp(v + (fast ? 0.075 : -0.11) * dt, 0.052, 0.2);
          if (curve && v > 0.156) {
            skid = 0.55;
            fast = false;
            recover = true;
            slips[lap()-1]++;
            a.status(whose+lap()+'랩 · 커브 진입 과속 · 이탈 횟수 '+slips.join(' / '));
            // Tyres hiss off the slot, then the car knocks against the rail.
            const angle = s * Math.PI * 2,
              cx = 300 + 225 * Math.cos(angle),
              cy = 180 + 100 * Math.sin(angle);
            a.sfx('ice', { gain: 0.9, rate: 1.6 });
            a.sfx('thud', { gain: 1.1, pitch: -2, delay: 0.14 });
            a.burst(cx, cy, { color: ['#ff8a6b', '#fff6dc', '#c8c2b0'], count: 16, speed: 170, life: 0.4 });
            a.shake(7, 0.28);
            a.hitStop(0.08);
            a.buzz('heavy');
            sync();
          }
        }
        const laps = [lap(), rival()];
        // A curve less than 0.6 s ahead: its sign flashes and a blip sounds once; if the gauge is
        // in the red the hand gets a warning jolt as well.
        const centre = (Math.floor(s * 2 + 0.181) + 1) / 2,
          ahead = (centre - 0.0905 - s) / v;
        if (centre !== warned && ahead > 0 && ahead <= 0.6 && skid <= 0) {
          warned = centre;
          warnAt = a.time;
          warnSide = Math.round(centre * 2) % 2 ? -1 : 1;
          a.sfx('ac-warn', { gain: v > 0.156 ? 0.8 : 0.45, pan: warnSide * 0.4 });
          if (v > 0.156) a.buzz('heavy');
        }
        s += v * dt;
        if (duo) {
          if (skid2 > 0) {
            skid2 -= dt;
            v2 = 0.035;
          } else {
            v2 = clamp(v2 + (fast2 ? 0.075 : -0.11) * dt, 0.052, 0.2);
            if (Math.abs(Math.cos(cpu * Math.PI * 2)) > 0.84 && v2 > 0.156) {
              skid2 = 0.55;
              fast2 = false;
              const angle = cpu * Math.PI * 2;
              a.sfx('ice', { gain: 0.8, rate: 1.6 });
              a.sfx('thud', { gain: 1, pitch: -2, delay: 0.14 });
              a.burst(300 + 243 * Math.cos(angle), 180 + 115 * Math.sin(angle), { color: ['#ff8a6b', '#fff6dc', '#c8c2b0'], count: 16, speed: 170, life: 0.4 });
              a.shake(5, 0.2);
              a.status(names[1] + ' 미끄러짐 · 다시 가속하세요');
            }
          }
          cpu += v2 * dt;
        } else cpu += (0.103 - 0.018 * Math.cos(cpu * 4 * Math.PI)) * throttleScale * dt;
        if (skid <= 0 && (hum -= dt) <= 0) {
          const k = (v - 0.052) / 0.148;
          a.sfx('engine', { gain: 0.16 + 0.22 * k, pitch: -4 + 9 * k });
          hum = 0.46 - 0.2 * k;
        }
        // A lap of mine rings the bell at the line (twice for the last lap); the rival's is a quiet beep.
        if (Math.floor(s) > Math.floor(s - v * dt)) {
          const time = a.time - lapStart;
          lapStart = a.time;
          if (!bestLap || time < bestLap) bestLap = time;
        }
        if (lap() > laps[0]) {
          if (lap() === 3) a.seq('bell', 2, { step: 0.14, gain: 0.85 });
          else a.sfx('bell', { gain: 0.75 });
          a.burst(535, 185, { color: [gold, '#fff6dc', '#22262a'], count: 14, speed: 150, life: 0.45 });
          a.buzz('commit');
        }
        if (rival() > laps[1]) a.sfx('beep', { gain: 0.4, pitch: -3 });
        a.score(
          names[0] + ' ' +
            Math.min(3, Math.floor(s) + 1) +
            '/3 바퀴 · ' + names[1] + ' ' +
            Math.min(3, Math.floor(cpu) + 1) +
            '/3',
        );
        if (Math.max(s, cpu) >= 3) {
          if (!duo) best(a, '최고 랩', Math.round(bestLap * 100) / 100, 'low', bestLap.toFixed(2) + '초');
          a.finish(names[s >= 3 ? 0 : 1] + ' · 레이스 우승');
        }
      },
      draw(g) {
        still(a, g, 'circuit', circuit);
          // Chequered pennant just inside the kerb.
          line(g,503,192,503,162,'#36302a',3);
          line(g,502,192,502,162,'#f9dbad',1);
          for(let i=0;i<4;i++)for(let j=0;j<3;j++){
            const wave=calm.matches?0:Math.sin(a.time*3+i)*1.1;
            g.fillStyle=(i+j)%2?'#222327':'#fff6e1';
            g.fillRect(503+i*4,162+j*4+wave,4,4.1)
          }
        // Curve zones on my lane: too fast here means a skid.
        for (const mid of [0, Math.PI]) {
          g.beginPath();
          g.ellipse(300, 180, 225, 100, 0, mid - curveArc, mid + curveArc);
          g.lineWidth = 15;
          g.strokeStyle = fast && v > 0.13 ? '#e0603c88' : '#f0a43a66';
          g.stroke();
        }
        // The next curve's sign flashes for the 0.6 s before it (steady under reduced motion).
        const warn = a.time - warnAt < 0.75 && !a.over();
        for (const side of [1, -1]) {
          const lit = warn && side === warnSide,
            on = lit && (calm.matches || Math.sin((a.time - warnAt) * 26) > -0.3),
            hot = v > 0.156;
          a.tag(g, lit ? (hot ? '커브! 감속' : '커브 ▸') : '커브', 300 + side * 190, 180, lit ? 17 : 14,
            '#fff1d6', on ? (hot ? '#c7341cf0' : '#b8641ef0') : '#8a4a1fd0');
        }
        [s, cpu].forEach((n, i) => {
          const angle = n * Math.PI * 2,
            cx = 300 + (225 + i * 18) * Math.cos(angle),
            cy = 180 + (100 + i * 15) * Math.sin(angle);
          if (!i) {
            glowRing(g, cx, cy, 26, skid > 0 ? '#ff6b4a' : gold, skid > 0 ? 4 : 2);
          } else if (duo) glowRing(g, cx, cy, 26, skid2 > 0 ? '#ff6b4a' : '#ff9a80', skid2 > 0 ? 4 : 2);
          g.save();
          g.translate(cx, cy);
          g.rotate(Math.atan2(100 * Math.cos(angle), -225 * Math.sin(angle)));
          // Drawn larger than the slot spacing on purpose: the cars read on a phone; the lanes stay put.
          shadow(g, 1, 3, 26, 17, 0.5);
          if (!miniature(g, i ? 'red-car' : 'cream-car', 0, 0, 46, 29)) stamp(g, 'car' + i, 0, 0, 46, 29, carArt[i]);
          g.fillStyle=i?'#fff0c8':'#852839';
          for(const y of [-3,1])g.fillRect(9,y,9,2);
          g.restore();
        });
        // Speed gauge in the infield: the red end is too fast for a curve.
        a.upright(g, 300, 180, (x, y) => {
          const w = 150,
            left = x - w / 2,
            k = clamp((v - 0.052) / (0.2 - 0.052), 0, 1),
            limit = (0.156 - 0.052) / (0.2 - 0.052);
          g.save();
          g.fillStyle = '#10241ecc';
          g.beginPath();
          g.roundRect(left - 12, y - 38, w + 24, 76, 14);
          g.fill();
          g.fillStyle = '#3b4a44';
          g.fillRect(left, y + 4, w, 12);
          g.fillStyle = '#c94a32';
          g.fillRect(left + w * limit, y + 4, w * (1 - limit), 12);
          g.fillStyle = k > limit ? '#ff8a6b' : '#8fe0b0';
          g.fillRect(left, y + 6, w * k, 8);
          g.fillStyle = '#fff8dd';
          g.fillRect(left + w * k - 2, y, 4, 20);
          g.restore();
          a.label(g, Math.min(3, Math.floor(s) + 1) + ' / 3 LAPS', x, y - 18, Math.max(16, a.px(13)));
        });
      },
    };
  },
  true,
);
arcade(
  43,
  '수면을 터치해 찌를 던지세요. 찌가 잠기면 물 아무 곳이나 눌러 챔질합니다. 걸린 물고기는 탭하거나 길게 눌러 릴을 감되, 텐션이 빨간 칸에 오래 머물면 줄이 끊어집니다. 3분 동안 잡은 물고기의 무게를 합산합니다.',
  (a) => {
    let phase = 'idle',
      count = 0,
      weight = 0,
      at = { x: 320, y: 180 },
      bite = 0,
      note = '수면을 터치해 던지세요',
      catchFx = null,
      late = false,
      nibbled = false,
      hookedWeight = 0,
      timeLeft = 180,
      timerStarted = false,
      // The reel fight: line wound in (0..1), tension (red from .8), time spent in the red.
      fight = null,
      holdKey = false,
      holdField = false,
      heldSince = 0,
      hinted = false,
      biggest = 0;
    // Water drops thrown up at the float.
    const spray = (n, speed) =>
      a.burst(...a.above(at.x, at.y, 4), { color: ['#e9fbff', '#9fd6e0', '#fff6dc'], count: n, speed, life: 0.4, size: 2.2,
        angle: a.turned() ? 0 : -Math.PI / 2, spread: 2.4 });
    const RED = 0.8;
    // Difficulty (ui.level): a solo table, so the fish sets the challenge: its runs pull the line
    // 0.65x as hard on 쉬움, 1x on 보통 and 1.35x on 어려움.
    const fightScale = { easy: 0.65, hard: 1.35, hell: 1.593 }[a.ui?.level] || 1;
    function strike() {
      phase = 'fight';
      hookedWeight = 300 + random(1700);
      const k = (hookedWeight - 300) / 1700;
      // A bigger fish needs more turns of the reel, pulls harder and breaks the line sooner.
      fight = { k, need: 5 + hookedWeight / 500, line: 0, tension: 0.3 + 0.2 * k, red: 0, strain: 0, click: 0, wave: a.time * 1.7 };
      a.sfx('swoosh', { gain: 0.7, pitch: 2 });
      a.sfx('reel', { gain: 0.6, delay: 0.05 });
      spray(10, 110);
      a.shake(2 + 2 * k, 0.16);
      a.buzz(k > 0.6 ? 'heavy' : 'commit');
      a.status(k > 0.6 ? '대어! · 탭하거나 길게 눌러 감기 · 빨간 칸에선 쉬기' : '걸렸다 · 탭하거나 길게 눌러 감기 · 빨간 칸에선 쉬기');
      sync();
    }
    // One turn of the reel: line in, tension up. A click and a pull in the hand, heavier for a big fish.
    function pull(held = false) {
      const f = fight;
      if (!f) return;
      f.line += held ? 0.7 / f.need : 1 / f.need;
      f.tension += held ? 0.02 : 0.09 + 0.05 * f.k;
      a.sfx('reel', { gain: 0.45 + 0.3 * f.k, pitch: Math.round(f.tension * 5) });
      a.buzz(f.k > 0.6 ? 'heavy' : f.k > 0.25 ? 'commit' : 'tap');
      if (f.line >= 1) land();
    }
    function land() {
      const fish = hookedWeight;
      weight += fish;
      fight = null;
      holdKey = holdField = false;
      // Reel clicks, then the fish breaks the surface: bigger fish, more clicks and a bigger splash.
      const big = fish / 2000;
      a.seq('reel', 3 + Math.round(big * 4), { step: 0.06, rise: 1, gain: 0.7 });
      a.sfx('splash', { gain: 0.7 + 0.5 * big, delay: 0.28 });
      a.sfx(fish >= 1500 ? 'crown' : 'chime', { gain: 0.8, delay: 0.42 });
      spray(10 + Math.round(big * 16), 120 + big * 100);
      a.shake(2 + big * 4, 0.2);
      if (fish >= 1500) a.hitStop(0.08);
      a.buzz(fish >= 1500 ? 'capture' : 'heavy');
      if (fish > biggest) biggest = fish;
      done(fish + 'g 낚았습니다', '+' + fish + 'g', true);
    }
    function snap() {
      fight = null;
      holdKey = holdField = false;
      // The line parts with a twang and the fish is gone.
      a.sfx('ac-snap', { gain: 0.9 });
      a.sfx('splash', { gain: 0.45, pitch: 3, delay: 0.08 });
      a.sfx('miss', { gain: 0.6, delay: 0.16 });
      a.shake(3, 0.16);
      a.buzz('refuse');
      done('줄이 끊어졌어요 · 빨간 칸에선 손을 쉬세요', '끊어짐', false);
    }
    function done(text, tag, ok) {
      note = text;
      catchFx = { ...at, text: tag, ok, t: a.time };
      phase = 'idle';
      late = false;
      a.status(note);
      fishingScore();
      sync();
    }
    function cast(pt) {
      if (phase === 'fight') return pull();
      if (phase === 'idle') {
        timerStarted = true;
        at = pt;
        phase = 'wait';
        count++;
        bite = a.time + 1.3 + Math.random() * 3;
        note = '찌를 지켜보세요';
        nibbled = false;
        // The line whips out, then the float plops onto the water.
        a.sfx('swoosh', { gain: 0.8 });
        a.sfx('plop', { gain: 0.8, delay: 0.12 });
        spray(5, 70);
        a.buzz('commit');
      } else {
        if (phase === 'bite') return strike();
        if (late) {
          // The fish got away: a flick of the tail.
          a.sfx('splash', { gain: 0.4, pitch: 3 });
          a.sfx('miss', { gain: 0.6, delay: 0.1 });
        } else {
          // An early strike jerks an empty line.
          a.sfx('swoosh', { gain: 0.6, pitch: 3 });
          a.sfx('miss', { gain: 0.6, delay: 0.1 });
        }
        // A miss says whether the strike came too early or too late.
        return done(late ? '늦었어요 · 잠기면 바로 챔질' : '너무 일찍 · 찌가 잠기면 챔질', late ? '놓침' : '너무 일찍!', false);
      }
      a.status(note);
      fishingScore();
      sync();
    }
    function fishingScore() {
      a.score(Math.ceil(timeLeft) + '초 · ' + count + '회 · ' + (weight/1000).toFixed(2) + 'kg');
    }
    const key = a.button('던지기 / 챔질', () => cast(a.aim));
    heldButton(key, (on) => {
      holdKey = on && phase === 'fight';
      if (holdKey) heldSince = a.time;
    });
    function sync() {
      key.textContent = phase === 'fight' ? '릴 감기' : phase === 'idle' ? '던지기' : phase === 'bite' ? '지금 챔질!' : '기다리는 중…';
      key.classList.toggle('is-hot', phase === 'bite' || phase === 'fight');
      // Still pressable while waiting (an early strike is a rule), but it does not invite it.
      key.classList.toggle('is-idle', phase === 'wait');
    }
    sync();
    a.status(note);
    // The water, painted once: a depth gradient, wave grain and lily pads at the edges by code;
    // the harbour artwork covers it once it has loaded.
    function pond(q) {
      const depth = q.createLinearGradient(0, 0, 420, 360);
      depth.addColorStop(0, '#5fb0a8');
      depth.addColorStop(0.5, '#2f7482');
      depth.addColorStop(1, '#173c55');
      q.fillStyle = depth;
      q.fillRect(0, 0, 600, 360);
      texture(q, 'water', 0, 0, 600, 360, 1);
      glow(q, 110, 70, 230, '#d9fff2', 0.18);
      for (const [x, y, s, turn] of [[38, 44, 15, 0.4], [70, 28, 10, 2.1], [566, 52, 14, 3.4], [552, 318, 16, 5], [46, 326, 12, 1.2], [318, 14, 9, 4.2]]) {
        q.fillStyle = '#0c2a3055';
        q.beginPath();
        q.ellipse(x + 2, y + 3, s, s * 0.8, 0, 0, Math.PI * 2);
        q.fill();
        q.fillStyle = '#3f8f58';
        q.beginPath();
        q.moveTo(x, y);
        q.ellipse(x, y, s, s * 0.8, 0, turn, turn + Math.PI * 1.82);
        q.closePath();
        q.fill();
        q.strokeStyle = '#8fd08c66';
        q.lineWidth = 1;
        q.beginPath();
        q.ellipse(x, y, s * 0.55, s * 0.44, 0, turn + 0.4, turn + 2.4);
        q.stroke();
      }
      const ok = material(q, 'review-harbor', 1);
      vignette(q, 0, 0, 600, 360, 0.7);
      return ok;
    }
    // Where the fight gauge sits: low on screen, under the thumb, in either orientation.
    const gaugeAt = () => (a.turned() ? [44, 180] : [300, 326]);
    return {
      down(p) {
        if (phase !== 'fight') return;
        holdField = true;
        heldSince = a.time;
      },
      tap(p) {
        if (phase === 'fight') {
          // A press that was held already reeled; a short one is one turn of the reel.
          if (holdField && a.time - heldSince < 0.2) pull();
          holdField = false;
          return;
        }
        cast(p);
      },
      cancel() {
        holdField = false;
      },
      step(dt) {
        if (timerStarted) {
          const previous = Math.ceil(timeLeft);
          timeLeft = Math.max(0,timeLeft-dt);
          if (previous !== Math.ceil(timeLeft)) fishingScore();
          if (!timeLeft) {
            best(a, '총 무게', weight, 'high', (weight / 1000).toFixed(2) + 'kg');
            best(a, '최대어', biggest, 'high', biggest + 'g');
            a.relayScore = weight;
            a.finish('낚시 종료 · 총 ' + (weight/1000).toFixed(2) + 'kg'); return;
          }
        }
        // A fish noses the float just before it bites.
        if (phase === 'wait' && !nibbled && a.time >= bite - 0.55) {
          nibbled = true;
          a.sfx('plop', { gain: 0.3, pitch: 6 });
        }
        if (phase === 'wait' && a.time >= bite) {
          phase = 'bite';
          // The first bite of a game says once that the whole water strikes.
          a.status(hinted ? '지금 챔질!' : '지금 챔질! · 물 아무 곳이나 눌러요');
          // The float is pulled under: a deep plop and a jolt in the hand.
          a.sfx('plop', { gain: 1, pitch: -5 });
          a.sfx('splash', { gain: 0.45, delay: 0.05 });
          spray(8, 90);
          a.shake(2, 0.12);
          a.buzz('heavy');
          sync();
        }
        if (phase === 'bite' && a.time > bite + 0.92) {
          hinted = true;
          phase = 'wait';
          late = true;
          cast(at);
        }
        if (phase === 'fight' && fight) {
          const f = fight,
            reeling = (holdKey || holdField) && a.time - heldSince >= 0.2;
          hinted = true;
          // The fish runs in bursts: tension climbs and it takes a little line back.
          const surge = Math.max(0, Math.sin(a.time * (3 + 2 * f.k) + f.wave)) ** 2;
          f.tension += (0.12 + 0.35 * f.k) * surge * 2 * fightScale * dt;
          f.line = Math.max(0, f.line - 0.05 * f.k * surge * dt);
          if (reeling) {
            if ((f.click -= dt) <= 0) {
              f.click = 0.14;
              pull(true);
              if (!fight) return;
            }
            f.tension += (0.45 + 0.25 * f.k) * dt;
          }
          f.tension -= 0.9 * dt;
          f.tension = clamp(f.tension, 0, 1.05);
          if(f.tension<RED-.08&&f.warned){f.warned=false;a.status('장력 안정 · 다시 감으세요');}
          if (f.tension >= RED) {
            if(!f.warned){f.warned=true;a.buzz('heavy');a.status('장력 위험 · 손을 떼세요');}
            f.red += dt;
            // The rod creaks while the line is in the red.
            if ((f.strain -= dt) <= 0) {
              f.strain = 0.3;
              a.sfx('ac-strain', { gain: 0.5 + 0.4 * f.k });
            }
          } else {
            f.red = Math.max(0, f.red - 2 * dt);
            f.strain = 0;
          }
          if (f.red > 0.7 + 0.3 * (1 - f.k)) snap();
        }
      },
      draw(g) {
        still(a, g, 'pond', pond);
          // Tension bends the tip, and the line points at the visible float.
          const bend=phase==='fight'&&fight?Math.min(1,fight.tension):0;
          g.save();g.translate(300,360);
          if(phase!=='idle'){
            line(g,25, -65+bend*17,at.x-300,at.y-360,'#e7f6f070',.8)
          }
          for(const [dx,width,tone] of [[1,5,'#16272b88'],[0,3,'#81411e'],[-.7,1,'#f6c070']]){
            g.strokeStyle=tone;g.lineWidth=width;g.beginPath();g.moveTo(dx,0);
            g.quadraticCurveTo(11+dx,-48,25+dx,-65+bend*17);g.stroke()
          }
          line(g,0,0,4,-16,'#28232b',8);
          g.restore();
        for (const i of range(22)) {
          const x = ((i * 83 + a.time * 8) % 660) - 30,
            y = 30 + ((i * 53) % 300);
          line(g, x, y, x + 20, y, '#c3e7d32e');
        }
        if (phase !== 'idle') {
          // The approaching silhouette gives the bite a visible source.
          const biting = phase === 'bite' || phase === 'fight';
          const approach = biting ? 1 : clamp(1 - (bite - a.time)/1.5,0,1);
          if (approach>0) {
            g.save();g.globalAlpha=.32+.2*approach;
            const sign=at.x>300 ? -1 : 1,
              thrash = phase === 'fight' && !calm.matches ? Math.sin(a.time * 22) * 6 * (fight?.tension || 0) : 0;
            g.translate(at.x+sign*(1-approach)*74,at.y+12+8*(1-approach)+thrash);
            g.scale(-sign,1);miniature(g,'trout',0,0,48,19);g.restore();
          }
          for (let i = 0; i < 3; i++) {
            g.beginPath();
            g.ellipse(
              at.x,
              at.y,
              (biting ? 14 + i * 14 : 9 + i * 10) + (calm.matches ? 0 : Math.sin(a.time * (biting ? 12 : 4)) * 2),
              (biting ? 6 + i * 6 : 4 + i * 4),
              // Ripples lie flat on screen in either orientation.
              a.turned() ? Math.PI / 2 : 0,
              0,
              2 * Math.PI,
            );
            g.lineWidth = biting ? 3 : 1;
            g.strokeStyle = biting ? '#fff6dccc' : '#cae8d966';
            g.stroke();
          }
          if (phase === 'wait') {
            // A ring about 26 px across on screen keeps the small float easy to watch.
            g.save();
            g.globalAlpha = 0.45 + 0.25 * a.pulse(2.5);
            g.setLineDash([5, 4]);
            circle(g, ...a.above(at.x, at.y, 6), Math.max(16, a.px(13)), '#fff6dc', true);
            g.restore();
            // The float stands upright on screen in either orientation.
            line(g, at.x, at.y, ...a.above(at.x, at.y, 18), cream, 4);
            if (!a.upright(g, ...a.above(at.x, at.y, 8), (x, y) => miniature(g, 'float', x, y, 17, 26)))
              a.upright(g, ...a.above(at.x, at.y, 15), (x, y) => {
                // a quill float by code: white body, red tip
                g.fillStyle = '#fff6e6';
                g.beginPath();
                g.ellipse(x, y + 2, 3.6, 5.4, 0, 0, Math.PI * 2);
                g.fill();
                g.fillStyle = red;
                g.beginPath();
                g.ellipse(x, y - 1.4, 3.4, 3.2, 0, Math.PI, Math.PI * 2);
                g.fill();
                g.fillStyle = '#ffffff99';
                g.fillRect(x - 2, y - 1, 1.2, 4);
                return true;
              });
          } else if (phase === 'bite') {
            a.tag(g, '챔질!', ...a.above(at.x, at.y, 34), 20, '#fff8dd', '#b0412be6');
            // Once per game: the whole water strikes, not only the key.
            if (!hinted) a.tag(g, '물 아무 곳이나 탭', ...(a.turned() ? [70, 180] : [300, 318]), 17, '#fff8dd', '#173a31e6');
          }
          if (phase === 'fight' && fight) {
            const f = fight,
              hot = f.tension >= RED;
            a.tag(g, hot ? '쉬어요!' : '감아요 ↻', ...a.above(at.x, at.y, 34), 20, '#fff8dd', hot ? '#b0412be6' : '#1f6047e6');
            // Tension gauge with its red end, and the line still out above it.
            a.upright(g, ...gaugeAt(), (x, y) => {
              const w = 240,
                left = x - w / 2;
              g.save();
              g.fillStyle = '#10241ed9';
              g.beginPath();
              g.roundRect(left - 12, y - 40, w + 24, 62, 12);
              g.fill();
              g.fillStyle = '#3b4a44';
              g.fillRect(left, y - 2, w, 14);
              g.fillStyle = '#c94a32';
              g.fillRect(left + w * RED, y - 2, w * (1 - RED), 14);
              const k = clamp(f.tension, 0, 1),
                blink = hot && !calm.matches && Math.sin(a.time * 30) > 0;
              g.fillStyle = hot ? (blink ? '#ffd0c0' : '#ff8a6b') : '#8fe0b0';
              g.fillRect(left, y + 1, w * k, 8);
              g.fillStyle = '#fff8dd';
              g.fillRect(left + w * k - 2, y - 6, 4, 22);
              // line still out: the fish swims toward the rod as it fills
              g.fillStyle = '#1d3a33';
              g.fillRect(left, y - 26, w, 8);
              g.fillStyle = gold;
              g.fillRect(left, y - 26, w * clamp(f.line, 0, 1), 8);
              g.font = '700 ' + Math.max(13, a.px(12)) + 'px system-ui, sans-serif';
              g.textAlign = 'left';
              g.textBaseline = 'middle';
              g.fillStyle = '#fff8dd';
              g.fillText('텐션', left + 2, y - 33 + 0.5);
              g.textAlign = 'right';
              g.fillText(f.k > 0.6 ? '대어' : f.k > 0.25 ? '중간' : '작은 고기', left + w - 2, y - 33 + 0.5);
              g.restore();
            });
          }
        } else {
          g.fillStyle = '#36545c88';
          for (const i of [1, 2, 3]) {
            g.beginPath();
            const x = (i * 115 + a.time * 12) % 580,
              y = 70 + i * 60;
            if (miniature(g, 'trout', x, y, 52, 24)) continue;
            g.ellipse(x, y, 19, 6, -0.3, 0, Math.PI * 2);
            g.fill();
          }
          // Where the 던지기 button will cast: the last touched spot.
          g.save();
          g.globalAlpha = 0.5 + 0.3 * a.pulse(3);
          circle(g, a.aim.x, a.aim.y, 14, '#fff6dc', true);
          line(g, a.aim.x - 20, a.aim.y, a.aim.x - 8, a.aim.y, '#fff6dc', 2);
          line(g, a.aim.x + 8, a.aim.y, a.aim.x + 20, a.aim.y, '#fff6dc', 2);
          g.restore();
        }
        if (catchFx && a.time - catchFx.t < 1.2 && !a.over())
          a.tag(g, catchFx.text, ...a.above(catchFx.x, catchFx.y, 30 + 20 * (calm.matches ? 0 : a.time - catchFx.t)), 20,
            '#fff8dd', catchFx.ok ? '#7a5a18e6' : '#3b4752e6');
      },
    };
  },
  true,
);
for (const [id, team] of [
  [44, false],
  [45, true],
])
  arcade(
    id,
    '끌어서 전후진하고 방향을 바꾸세요. 직사는 빠르게 날고 곡사는 장애물을 넘습니다. ' +
      (team ? '상대 팀을 모두 맞히면 승리합니다.' : '60초 동안 더 많이 맞히면 승리합니다.'),
    (a) => {
      const units = [
        { x: 75, y: 180, p: 0, angle: 0 },
        { x: 500, y: 180, p: 1, angle: Math.PI },
      ];
      if (team)
        units.push({ x: 80, y: 285, p: 0, angle: 0 }, { x: 480, y: 75, p: 1, angle: Math.PI });
      const shots = [],
        scores = [0, 0],
        blocks = team ? [{x:180,y:102,r:28},{x:388,y:95,r:28},{x:215,y:256,r:32},{x:420,y:254,r:29}] : [
          { x: 220, y: 110, r: 32 },
          { x: 390, y: 250, r: 35 },
        ],
        splats = [];
      let ready = false,
        remaining = 60, last = -1;
      // Difficulty (ui.level), rival tanks only (a teammate plays as before): shot spread 80 / 45 /
      // 24 units, reload time 1.3x / 1x / 0.75x and drive speed 0.75x / 1x / 1.3x for 쉬움 / 보통 / 어려움.
      const tankLevel = a.ui?.level,
        tankAim = tankLevel === 'easy' ? 80 : tankLevel === 'hell' ? 14.55 : tankLevel === 'hard' ? 24 : 45,
        tankReload = tankLevel === 'easy' ? 1.3 : tankLevel === 'hell' ? 0.637 : tankLevel === 'hard' ? 0.75 : 1,
        tankPace = tankLevel === 'easy' ? 0.75 : tankLevel === 'hell' ? 1.435 : tankLevel === 'hard' ? 1.3 : 1;
      const me = units[0];
      let target = { ...me }, stick = null, turn = 0, drive = 0, steering = false;
      // 같은 기기 2인: 1P drives the blue lead tank from one half of the field, 2P the red one from
      // the other (a.split). Dragging drives toward the finger; a short tap fires at the nearest
      // rival tank. Teammates (팀 탱크) stay computer-driven.
      const duo = a.duo,
        names = a.names,
        aims = [{ ...units[0] }, { ...units[1] }],
        grip = [null, null],
        fired = [-1, -1];
      const tally = () => (duo ? names[0] + ' ' + scores[0] + ' · ' + names[1] + ' ' + scores[1] : scores.join(' : '));
      if (duo && a.live)
        a.live.keys = () => [{ label: '직사 발사', tap: (side) => volley(side) }, { label: '곡사 발사', tap: (side) => volley(side, true) }];
      function volley(side, loft = false) {
        const u = units[side];
        if (u.out) return;
        ready = true;
        if (a.time - fired[side] <= 0.36) return a.reject(names[side] + ' 재장전 중');
        const e = units.filter((x) => x.p !== u.p && !x.out).sort((m, n) => dist(m, u) - dist(n, u))[0];
        if (!e) return;
        fire(u, { x: e.x + random(30) - 15, y: e.y + random(30) - 15 }, loft);
        fired[side] = a.time;
      }
      if (duo)
        a.split({
          down(side, p) { ready = true; grip[side] = { from: p, moved: false }; },
          move(side, p) {
            const g = grip[side];
            if (!g || units[side].out) return;
            if (!g.moved && dist(g.from, p) < 8) return;
            g.moved = true;
            aims[side] = p;
          },
          up(side) {
            const g = grip[side];
            grip[side] = null;
            if (g && !g.moved) volley(side);
          },
        });
      function fire(u, pt, loft = false) {
        const b = ball(u.x, u.y, 5, u.p ? red : blue, { p: u.p, shotAt:a.time, loft });
        shoot(b, pt, 265);
        u.angle = Math.atan2(b.vy, b.vx);
        shots.push(b);
        // Muzzle pop: mine loudest, a teammate's softer, the opponents' softer still.
        a.sfx('shot', { gain: u === me ? 1 : u.p ? 0.5 : 0.65, pitch: u.p ? -2 : 0 });
        a.burst(u.x + Math.cos(u.angle) * 24, u.y + Math.sin(u.angle) * 24, { color: ['#fff6dc', b.color], count: 4, speed: 90,
          life: 0.18, size: 2, angle: u.angle, spread: 0.9 });
        if (u === me) a.buzz('commit');
      }
      const reloading = () => a.reject('재장전 중 · 잠깐 뒤에 쏘세요');
      function tap(pt) {
        if (me.out) return;
        ready = true;
        if (units.some((u) => !u.out && u.p && dist(u, pt) < 45)) {
          if (a.time - last > 0.36) {
            fire(me, pt);
            last = a.time;
          } else reloading();
        } else {
          target = pt;
          if (blocks.some((b) => dist(b, pt) < b.r + 13))
            a.reject('바위·타이어 위로는 못 가요 · 앞에서 멈춰요');
          // Move order: the little motor revs.
          else a.sfx('engine', { gain: 0.55, pitch: -2 });
        }
      }
      function manualShot(loft) {
        if (me.out) return;
        ready = true;
        if (a.time-last <= .36) return reloading();
        fire(me,{x:me.x+Math.cos(me.angle)*80,y:me.y+Math.sin(me.angle)*80},loft);
        last = a.time;
      }
      if (!duo) a.button('직사', () => manualShot(false));
      if (!duo) a.button('곡사', () => manualShot(true));
      if (!duo) a.button('가까운 상대에 발사', () => {
        if (me.out) return;
        ready = true;
        if (a.time - last > 0.36) {
          const e = units.filter((u) => u.p && !u.out).sort((a, b) => dist(a, me) - dist(b, me))[0];
          fire(me, e);
          last = a.time;
        } else reloading();
      });
      // The ground, painted once: packed sand, worn patches and old track marks by code; the
      // arena artwork covers it once it has loaded.
      function ground(q) {
        const sand = q.createLinearGradient(0, 0, 600, 360);
        sand.addColorStop(0, '#adb493');
        sand.addColorStop(1, '#777e69');
        q.fillStyle = sand;
        q.fillRect(0, 0, 600, 360);
        const r = dice(team ? 45 : 44);
        for (let k = 0; k < 16; k++) {
          q.fillStyle = k % 2 ? '#5f6b4f2e' : '#d3cfa42b';
          q.beginPath();
          q.ellipse(r() * 600, r() * 360, 30 + r() * 60, 14 + r() * 28, r() * 3, 0, Math.PI * 2);
          q.fill();
        }
        texture(q, 'sand', 0, 0, 600, 360, 0.9);
        // old tread marks
        q.strokeStyle = '#4c523f33';
        q.lineWidth = 3;
        q.setLineDash([2, 3]);
        for (let k = 0; k < 4; k++) {
          const x = 60 + r() * 420, y = 50 + r() * 260, bend = (r() - 0.5) * 120;
          for (const off of [0, 14]) {
            q.beginPath();
            q.moveTo(x, y + off);
            q.quadraticCurveTo(x + 70, y + off + bend, x + 150, y + off + bend * 0.4);
            q.stroke();
          }
        }
        q.setLineDash([]);
        const ok = material(q, team ? 'review-teams' : 'review-arena', 1);
        vignette(q, 0, 0, 600, 360, 0.65);
        return ok;
      }
      // A tank by code (the artwork is used when it has loaded), gun toward +x: treads, hull,
      // turret and barrel.
      const paintTank = (body, dark) => (q, w, h) => {
        q.scale(w / 61, h / 46);
        for (const y of [4, 32]) {
          q.fillStyle = '#23272a';
          q.beginPath();
          q.roundRect(7, y, 44, 10, 4);
          q.fill();
          q.fillStyle = '#4a5055';
          for (let x = 10; x < 49; x += 5) q.fillRect(x, y + 1, 1.6, 8);
        }
        q.fillStyle = dark;
        q.beginPath();
        q.roundRect(10, 10, 38, 26, 4);
        q.fill();
        q.fillStyle = body;
        q.beginPath();
        q.roundRect(10, 10, 37, 24, 4);
        q.fill();
        q.fillStyle = '#ffffff33';
        q.fillRect(13, 12, 30, 2);
        q.fillStyle = '#2b3033';
        q.fillRect(33, 20.2, 25, 5.6);
        q.fillStyle = '#585f64';
        q.fillRect(33, 20.2, 25, 1.6);
        q.fillStyle = '#15181a';
        q.fillRect(55, 19.2, 4, 7.6);
        q.fillStyle = dark;
        q.beginPath();
        q.ellipse(28, 23.6, 11, 9.6, 0, 0, Math.PI * 2);
        q.fill();
        q.fillStyle = body;
        q.beginPath();
        q.ellipse(27.4, 22.6, 10, 8.6, 0, 0, Math.PI * 2);
        q.fill();
        q.fillStyle = '#ffffff40';
        q.beginPath();
        q.ellipse(24, 19.6, 4, 2.4, -0.5, 0, Math.PI * 2);
        q.fill();
      };
      const tankArt = [paintTank('#389aa3', '#1f5d65'), paintTank('#e06c57', '#8e3527')];
      a.status('끌어서 전후진·회전 · 직사 또는 곡사');
      a.score(tally());
      return {
        down(p) { if (!duo) { stick = {...p}; steering = false; } },
        move(p) {
          if (!stick || duo) return;
          const dx = p.x-stick.x, dy = p.y-stick.y;
          if (Math.hypot(dx,dy) < 6 && !steering) return;
          steering = ready = true;
          turn = clamp((a.turned() ? dy : dx)/54,-1,1);
          drive = clamp((a.turned() ? dx : -dy)/54,-1,1);
        },
        tap(p) {
          if (duo) return;
          if (!steering) tap(p);
          else target = {...me};
          stick = null; steering = false;
        },
        cancel() { stick = null; steering = false; target = {...me}; },
        step(dt) {
          if (!ready) return;
          if (!team) {
            const previous = Math.ceil(remaining);
            remaining = Math.max(0,remaining-dt);
            if (Math.ceil(remaining)!==previous) a.score(Math.ceil(remaining)+'초 · '+tally());
            if (!remaining) {
              a.finish((scores[0] === scores[1] ? '무승부' : names[scores[0]>scores[1] ? 0 : 1] + ' 승리')+' · '+scores.join(' : '));
              return;
            }
          }
          if (steering) {
            me.angle += turn*3*dt;
            target = { x:me.x+drive*80*Math.cos(me.angle), y:me.y+drive*80*Math.sin(me.angle) };
          }
          units.forEach((u, i) => {
            if (u.out) return;
            const t =
              duo && i < 2
                ? aims[i]
                : i === 0
                ? target
                : {
                    x: (u.p ? 430 : 125) + 70 * Math.sin(a.time * 0.63 + i),
                    y: 185 + 110 * Math.sin(a.time * 0.83 + i),
                  };
            const l = dist(u, t),
              speed = Math.min(l, dt * (i && !(duo && i === 1) ? 55 * (u.p ? tankPace : 1) : 105));
            if (l > 1) {
              const next = {
                x: clamp(u.x + ((t.x - u.x) / l) * speed, 14, 586),
                y: clamp(u.y + ((t.y - u.y) / l) * speed, 14, 346),
              };
              if (!blocks.some((b) => dist(b, next) < b.r + 13)) Object.assign(u, next);
            }
            if (i && !(duo && i === 1) && a.time > (u.next ?? 1.2)) {
              const enemy = units
                .filter((e) => !e.out && e.p !== u.p)
                .sort((a, b) => dist(a, u) - dist(b, u))[0];
              const aim = u.p ? tankAim : 45;
              fire(u, { x: enemy.x + random(aim) - (aim >> 1), y: enemy.y + random(aim) - (aim >> 1) });
              u.next = a.time + (1.7 + Math.random()) * (u.p ? tankReload : 1);
            }
          });
          for (let i = shots.length - 1; i >= 0; i--) {
            const b = shots[i];
            advance(b, dt);
            const hit = (!b.loft || a.time-b.shotAt >= .65) && units.find((u) => !u.out && !(u.safeUntil>a.time) && u.p !== b.p && dist(u, b) < 15);
            if (hit) {
              splats.push({ x: hit.x, y: hit.y, c: b.color, r: 9 + random(6), t: a.time });
              if (splats.length > 24) splats.shift();
              scores[b.p]++;
              a.score(tally());
              // Paint bursts on the hit tank; being hit myself shakes the table and the hand.
              a.burst(hit.x, hit.y, { color: [b.color, '#fff6dc'], count: hit === me ? 22 : 16, speed: 170, life: 0.4, size: 3 });
              if (hit === me) {
                a.sfx('splat', { gain: 1.1, pitch: -2 });
                a.shake(6, 0.24);
                a.flash(red, 0.14);
                a.buzz('heavy');
              } else if (!b.p) {
                a.sfx('splat', { gain: 1 });
                a.seq('spark', 2, { step: 0.07, rise: 5, gain: 0.55, delay: 0.08 });
                a.shake(3, 0.14);
              } else {
                a.sfx('splat', { gain: 0.75, pitch: -1 });
                a.shake(2, 0.1);
              }
              if (team) hit.out = true;
              else Object.assign(hit, { x: hit.p ? 520 : 70, y: 70 + random(220), safeUntil:a.time+1.5 });
              if (hit === me) target = { ...me };
              if (duo && units.indexOf(hit) < 2) aims[units.indexOf(hit)] = { ...hit };
            }
            const airborne = b.loft && a.time-b.shotAt < .65;
            const cover = !airborne && !hit && blocks.some((t) => dist(t, b) < t.r);
            // A shot stopped by a rock or tyre: a dull knock and a small smear.
            if (cover) {
              a.sfx('thud', { gain: 0.4, pitch: 2 });
              a.burst(b.x, b.y, { color: b.color, count: 5, speed: 70, life: 0.25, size: 2 });
            }
            if (hit || cover || b.x < 0 || b.x > 600 || b.y < 0 || b.y > 360) shots.splice(i, 1);
            if (team && hit && units.every(u => u.p !== hit.p || u.out)) {
              a.finish(duo ? names[1 - hit.p] + ' 팀 승리' : (hit.p ? '우리 팀' : '상대 팀') + ' 승리');
              break;
            }
          }
        },
        draw(g) {
          still(a, g, 'ground', ground);
          // the lamp stays upper left on a field the page shows turned
          const lamp = a.turned() ? Math.PI / 2 : 0;
          // Paint splats stay on the ground where tanks were hit.
          for (const sp of splats) {
            g.save();
            g.globalAlpha = 0.55;
            g.fillStyle = sp.c;
            g.beginPath();
            for (let k = 0; k < 9; k++) {
              const ang = (k / 9) * Math.PI * 2,
                rr = sp.r * (k % 2 ? 0.65 : 1.1);
              g.lineTo(sp.x + Math.cos(ang) * rr, sp.y + Math.sin(ang) * rr);
            }
            g.closePath();
            g.fill();
            g.restore();
          }
          blocks.forEach((t, i) => {
            if (!a.upright(g, t.x, t.y, (x, y) => miniature(g, i % 2 ? 'rocks' : 'tire', x, y, 2 * t.r, 2 * t.r)))
              puck(g, t.x, t.y, t.r, '#778779', lamp);
          });
          // Move order: a dashed path to the destination marker.
          if (!duo && dist(me, target) > 4) {
            const blocked = blocks.some((b) => dist(b, target) < b.r + 13);
            g.save();
            g.setLineDash([7, 7]);
            line(g, me.x, me.y, target.x, target.y, blocked ? '#c94a32cc' : '#fff6dccc', 2);
            g.restore();
            const c = blocked ? '#c94a32' : '#fff6dc';
            line(g, target.x - 8, target.y - 8, target.x + 8, target.y + 8, c, 3);
            line(g, target.x - 8, target.y + 8, target.x + 8, target.y - 8, c, 3);
          }
          // Enemy tanks: the dashed ring is the area a tap fires into.
          for (const u of units)
            if (u.p && !u.out && !duo) {
              g.save();
              g.setLineDash([5, 5]);
              circle(g, u.x, u.y, 45, '#c94a3299', true);
              g.restore();
            }
          // While a finger is down (and not steering), say what letting go will do: fire at the
          // tank whose ring it is in, or drive to that spot.
          if (a.holding && stick && !steering && !me.out && !a.over()) {
            const aimed = units.find((u) => u.p && !u.out && dist(u, a.aim) < 45);
            if (aimed) {
              glowRing(g, aimed.x, aimed.y, 45, '#ff6a52', 3);
              a.tag(g, '놓으면 발사', ...a.above(aimed.x, aimed.y, 58), 15, '#fff8dd', '#b0412be6');
            } else a.tag(g, '놓으면 이동', ...a.above(a.aim.x, a.aim.y, 40), 15, '#fff8dd', '#1f6047e6');
          }
          for (const u of units) {
            if (u.out) continue;
            if (!shadow(g, u.x + 3, u.y + 5, 28, 21, 0.55)) {
              g.save();
              g.fillStyle = '#1a1d1655';
              g.beginPath();
              g.ellipse(u.x + 3, u.y + 5, 22, 15, 0, 0, Math.PI * 2);
              g.fill();
              g.restore();
            }
            if (duo && u === units[1]) glowRing(g, u.x, u.y, 27, '#ff9a80', 3);
            if (u === me) {
              glowRing(g, u.x, u.y, 27, gold, 3);
              a.tag(g,names[0],u.x,u.y<50?u.y+39:u.y-39,14,'#fff9dd','#193f39eb');
              const k = clamp((a.time - last) / 0.36, 0, 1);
              if (k < 1) {
                g.save();
                g.lineWidth = 4;
                g.strokeStyle = '#fff6dc';
                g.beginPath();
                g.arc(u.x, u.y, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
                g.stroke();
                g.restore();
              }
            }
            g.save();
            g.translate(u.x, u.y);
            g.rotate(u.angle);
            if (!miniature(g, u.p ? 'red-tank' : 'teal-tank', 0, 0, 61, 46)) stamp(g, 'tank' + u.p, 0, 0, 61, 46, tankArt[u.p]);
            g.fillStyle='#ffe4ab';
            for(const y of [-12,10])g.fillRect(-14,y,team ? 12 : 6,2);
            g.restore();
            // Brass team marker, readable without distinguishing the two body colours.
            g.save();g.translate(u.x+15,u.y-15);
            circle(g,1,2,8,'#25180f99');circle(g,0,0,8,'#f6cd79');circle(g,0,0,6.5,u.p?'#8b3736':'#175e62');
            g.fillStyle='#fff4d9';g.fillRect(-3,-1,6,2);if(!u.p)g.fillRect(-1,-3,2,6);
            g.restore();
            if (u === me) a.tag(g, a.live ? names[0] : '나', ...a.above(u.x, u.y, 38), 14, '#2a2a1f', '#f3cf7ae6');
            else if (!u.p) a.tag(g, '팀', ...a.above(u.x, u.y, 34), 13, '#e9fbff', '#1d5560dd');
          }
          for (const shot of shots) {
            const phase = clamp((a.time-shot.shotAt)/.65,0,1);
            const height = shot.loft ? 22*Math.sin(phase*Math.PI) : 0;
            if (height > 0) circle(g,shot.x,shot.y,4,'#17291d70');
            const [x,y] = a.above(shot.x,shot.y,height);
            puck(g,x,y,shot.r,shot.color,lamp);
          }
        },
      };
    },
    true,
  );
arcade(
  46,
  '움직이는 표적을 직접 터치하세요. 표적은 잠깐 나타났다 사라집니다. 풍선과 흑백 표적은 1점, 금색 표적은 3점, UFO는 5·10점, 대형 표적은 10점입니다. 검은 표적은 3점 감점입니다. 세 단계에서 총 스무 발을 쏩니다.',
  (a) => {
    let n = 0,
      points = 0,
      hit = null,
      streak = 0,
      longest = 0;
    // portrait phones get a taller 600 x 720 stage: three rows spread down it, bobbing further
    a.tall(720);
    const hud = a.hud('shots');
    hud.innerHTML =
      '<p class="tally"><b>0</b><span>점</span><small>남은 20발</small><em class="streak" hidden></em></p>' +
      '<p class="last" aria-hidden="true"><span class="ring"><i></i></span><em>첫 발</em></p>' +
      '<p class="pips"></p>';
    const tally = hud.querySelector('.tally b'),
      left = hud.querySelector('.tally small'),
      lastRing = hud.querySelector('.last'),
      lastText = hud.querySelector('.last em'),
      pips = hud.querySelector('.pips'),
      run = hud.querySelector('.streak');
    for (const i of range(20)) pips.append(document.createElement('i'));
    const hiddenUntil = Array(5).fill(-1);
    const values = { balloon:1, target:1, gold:3, silverUfo:5, goldUfo:10, giant:10, penalty:-3 };
    const waves = [['balloon','target','balloon','target','gold'],
      ['target','gold','silverUfo','penalty','balloon'],['silverUfo','penalty','goldUfo','giant','penalty']];
    const stage = () => Math.min(2, Math.floor(n/7));
    // Each target is up for 2.6 s of every 3.5 s (staggered), and hides for 0.95 s once hit.
    const UP = 2.6, CYCLE = 3.5;
    // Difficulty (ui.level): a solo table, so the targets set the challenge: they slide at 0.7x
    // (쉬움), 1x (보통) or 1.4x (어려움) speed.
    const glide = { easy: 0.7, hard: 1.4, hell: 1.652 }[a.ui?.level] || 1;
    const shown = (i) => (a.time + i * 0.7) % CYCLE;
    function targets() {
      const H = a.H(), rows = H > 360 ? [110, 300, 490] : [70, 157, 244], bob = H > 360 ? 42 : 17;
      return waves[stage()].map((kind,i) => ({
        i,kind,x:55+((i*135+a.time*(20+i*5)*(1+stage()*.35)*glide)%500),
        y:rows[i%3]+Math.sin(i+a.time)*bob,
        up:shown(i),
      })).filter(t=>hiddenUntil[t.i]<=a.time && t.up<UP);
    }
    // Touch tolerance on a small field: a tap just outside a target's rim is pulled onto the
    // outer ring (worth 1), so a near miss by a fingertip is not a lost shot. The pull is drawn.
    function steady(pt) {
      if (a.px(1) <= 1 / 0.75) return pt;
      const t = targets().sort((p,q)=>dist(p,pt)-dist(q,pt))[0];
      if (!t) return pt;
      const d = dist(t,pt);
      if (d < 30 || d >= 30 + Math.min(16, a.px(8))) return pt;
      const k = 29 / d;
      return { x: t.x + (pt.x - t.x) * k, y: t.y + (pt.y - t.y) * k, from: pt };
    }
    function fire(touch) {
      const pt = steady(touch);
      const near = targets().sort((p, q) => dist(p, pt) - dist(q, pt))[0];
      const d = near ? dist(near,pt) : Infinity;
      const got = d < (near?.kind==='giant'?36:29) ? values[near.kind] : 0;
      if(got) hiddenUntil[near.i]=a.time+.95;
      n++;
      points += got;
      hit = { ...pt, t: a.time, got };
      // Crack of the gun, then the target answers. A run of hits climbs in pitch.
      streak = got > 0 ? streak + 1 : 0;
      longest = Math.max(longest, streak);
      const climb = Math.min(6, streak - 1);
      // the run of hits, readable at a glance in the scoreboard
      run.hidden = streak < 2;
      run.textContent = '연속 ' + streak;
      if (streak >= 2) {
        run.classList.remove('bump');
        void run.offsetWidth;
        run.classList.add('bump');
      }
      a.sfx('shot', { gain: 0.9 });
      if (got === 5) {
        a.sfx('tink', { gain: 1, pitch: climb, delay: 0.04 });
        a.sfx('pop', { gain: 1, pitch: climb, delay: 0.05 });
        a.burst(near.x, near.y, { color: [gold, '#fff6dc', red], count: 20, speed: 180, life: 0.45 });
        a.hitStop(0.05);
        a.shake(3, 0.14);
        a.buzz('capture');
      } else if (got) {
        a.sfx('pop', { gain: got === 3 ? 0.95 : 0.75, pitch: climb + (got === 3 ? 0 : -3), delay: 0.04 });
        a.burst(pt.x, pt.y, { color: [cream, red], count: got === 3 ? 10 : 6, speed: 120, life: 0.3 });
        a.buzz(got === 3 ? 'heavy' : 'commit');
      } else {
        // Into the backboard.
        a.sfx('thud', { gain: 0.45, pitch: 2, delay: 0.04 });
        a.burst(pt.x, pt.y, { color: '#c8b08a', count: 4, speed: 60, life: 0.25, size: 1.8 });
      }
      const pip = pips.children[n - 1];
      if (pip) pip.className = 'p' + got;
      tally.textContent = points;
      left.textContent = '남은 ' + (20 - n) + '발';
      // The last shot on a small paper target: where it landed against the rings.
      const f = Math.min(1.18,d/30), ang=near ? Math.atan2(pt.y-near.y,pt.x-near.x) : 0;
      lastRing.style.setProperty('--dx', (Math.cos(ang) * f * 50).toFixed(1) + '%');
      lastRing.style.setProperty('--dy', (Math.sin(ang) * f * 50).toFixed(1) + '%');
      lastRing.className = 'last p' + got;
      const label=got>0?'+'+got:got<0?String(got):'빗나감';
      lastText.textContent=label;
      a.status(got<0?'검은 표적 −3':label);
      a.score((stage()+1)+'라운드 · '+points+'점 · 남은 '+(20-n)+'발');
      tally.classList.remove('bump');
      void tally.offsetWidth;
      if (got) tally.classList.add('bump');
      if (n === 20) {
        best(a, '최고 점수', points, 'high', points + '점');
        a.relayScore = points;
        a.finish('사격 종료 · ' + points + '점' + (longest >= 3 ? ' · 최대 연속 ' + longest : ''));
        // No winner here: a closing flourish instead of the result jingle.
        a.seq('chime', 4, { step: 0.09, rise: 4, gain: 0.7, delay: 0.5 });
      }
    }
    // The booth, painted once: curtain folds, the striped awning with its lamps, side posts and
    // the wooden counter by code; on the 5:3 stage the gallery artwork covers it once loaded.
    function booth(q) {
      const H = a.H(),
        top = H - 62;
      const curtain = q.createLinearGradient(0, 0, 0, H);
      curtain.addColorStop(0, '#1d4a38');
      curtain.addColorStop(1, '#0f2a20');
      q.fillStyle = curtain;
      q.fillRect(0, 0, 600, H);
      for (let x = 0; x < 600; x += 30) {
        q.fillStyle = '#ffffff0b';
        q.fillRect(x, 0, 9, H);
        q.fillStyle = '#0000001c';
        q.fillRect(x + 16, 0, 8, H);
      }
      texture(q, 'felt', 0, 0, 600, H, 0.7);
      for (let i = 0; i < 15; i++) {
        q.fillStyle = i % 2 ? '#f1e6cf' : '#c23b34';
        q.fillRect(i * 40, 12, 40, 22);
        q.beginPath();
        q.ellipse(i * 40 + 20, 34, 20, 9, 0, 0, Math.PI);
        q.fill();
      }
      q.fillStyle = '#00000026';
      q.fillRect(0, 12, 600, 5);
      q.fillStyle = '#6b3f1f';
      q.fillRect(0, 0, 600, 12);
      for (let x = 20; x < 600; x += 40) {
        glow(q, x, 6, 10, '#ffd98a', 0.9);
        q.fillStyle = '#fff3c9';
        q.beginPath();
        q.ellipse(x, 6, 2.4, 2.4, 0, 0, Math.PI * 2);
        q.fill();
      }
      for (const x of [0, 584]) {
        q.fillStyle = '#7a2a25';
        q.fillRect(x, 12, 16, top - 12);
        q.fillStyle = '#e0b860';
        q.fillRect(x + 7, 12, 2, top - 12);
      }
      const wood = q.createLinearGradient(0, top, 0, H);
      wood.addColorStop(0, '#8a5630');
      wood.addColorStop(1, '#4a2c18');
      q.fillStyle = '#00000038';
      q.fillRect(0, top - 6, 600, 6);
      q.fillStyle = wood;
      q.fillRect(0, top, 600, 62);
      texture(q, 'wood', 0, top, 600, 62, 0.9);
      q.fillStyle = '#ffffff38';
      q.fillRect(0, top, 600, 2);
      q.fillStyle = '#00000045';
      q.fillRect(0, top + 13, 600, 3);
      const ok = H === 360 ? material(q, 'gallery', 1) : true;
      vignette(q, 0, 0, 600, H, 0.7);
      return ok;
    }
    // The targets, painted once each and stamped: tin plates with their rings, a balloon on its
    // string, a saucer with a glass dome.
    const dot = (q, x, y, rx, ry, fill, turn = 0, from = 0, to = Math.PI * 2) => {
      q.fillStyle = fill;
      q.beginPath();
      q.ellipse(x, y, rx, ry, turn, from, to);
      q.fill();
    };
    const plate = (color, edge, bull, minus = false) => (q, w, h) => {
      const R = w / 2 - 3,
        cx = w / 2,
        cy = h / 2;
      shadow(q, cx + 2, cy + 3, R + 3, R + 3, 0.55);
      dot(q, cx, cy, R, R, edge);
      dot(q, cx, cy, R * 0.94, R * 0.94, color);
      dot(q, cx, cy, R * 0.73, R * 0.73, '#444c4b');
      dot(q, cx, cy, R * 0.46, R * 0.46, color);
      if (bull) dot(q, cx, cy, R * 0.15, R * 0.15, bull);
      if (minus) {
        q.fillStyle = '#fff';
        q.fillRect(cx - 9, cy - 1.5, 18, 3);
      }
      q.lineWidth = 1.4;
      q.strokeStyle = '#ffffff66';
      q.beginPath();
      q.ellipse(cx, cy, R * 0.86, R * 0.86, 0, Math.PI * 1.05, Math.PI * 1.55);
      q.stroke();
      q.strokeStyle = '#00000040';
      q.beginPath();
      q.ellipse(cx, cy, R * 0.86, R * 0.86, 0, Math.PI * 0.05, Math.PI * 0.55);
      q.stroke();
    };
    const plates = {
      target: plate(cream, '#8a7a5c', '#c8463c'),
      gold: plate(gold, '#8f6a22', '#fff6dc'),
      giant: plate(cream, '#8a7a5c', '#c8463c'),
      penalty: plate('#252830', '#0c0d10', null, true),
    };
    function paintBalloon(q, w, h) {
      const cx = w / 2,
        cy = h / 2;
      q.strokeStyle = '#d9d2c0aa';
      q.lineWidth = 1.2;
      q.beginPath();
      q.moveTo(cx, cy + 28);
      q.quadraticCurveTo(cx + 4, cy + 38, cx - 3, cy + 46);
      q.stroke();
      const skin = q.createRadialGradient(cx - 8, cy - 10, 2, cx, cy, 27);
      skin.addColorStop(0, '#ffbada');
      skin.addColorStop(0.5, '#e35491');
      skin.addColorStop(1, '#a73366');
      dot(q, cx, cy, 22, 27, skin);
      q.fillStyle = '#a73366';
      q.beginPath();
      q.moveTo(cx, cy + 26);
      q.lineTo(cx - 3.4, cy + 31);
      q.lineTo(cx + 3.4, cy + 31);
      q.closePath();
      q.fill();
      dot(q, cx - 9, cy - 12, 4.5, 7.5, '#ffffff70', 0.5);
    }
    const paintUfo = (hull, rim, dome) => (q, w, h) => {
      const cx = w / 2,
        cy = h / 2;
      shadow(q, cx + 2, cy + 8, 30, 9, 0.5);
      dot(q, cx, cy - 6, 15, 15, dome);
      dot(q, cx - 5, cy - 11, 4, 5.5, '#ffffff66', 0.5);
      dot(q, cx, cy + 4.5, 30, 10, rim);
      dot(q, cx, cy + 3, 30, 10, hull);
      dot(q, cx - 6, cy + 0.5, 15, 3, '#ffffff45');
      for (const k of [-2, -1, 0, 1, 2]) dot(q, cx + k * 11, cy + 6 - Math.abs(k) * 1.1, 1.8, 1.8, k % 2 ? '#ff8a6b' : '#fff6a8');
    };
    const ufos = { silverUfo: paintUfo('#9fb4bf', '#5d7480', '#c9dbe1'), goldUfo: paintUfo('#d6a94a', '#8f6a22', gold) };
    a.button('조준점에 발사', () => fire(a.aim));
    a.status('끌어서 조준 후 발사 · 과녁을 한 번 눌러 바로 발사');
    a.score('0점 · 20발');
    return {
      tap(end,start) { if (!start || dist(start,end) < 9) fire(end); },
      draw(g) {
        const H = a.H();
        still(a, g, 'booth' + H, booth, 0, 0, 600, H);
        for (const t of targets()) {
          const {x,y,kind}=t;
          // pops up and drops away (a quick scale), and blinks in its last half second
          const pop = calm.matches ? 1 : Math.min(1, t.up / 0.14, (UP - t.up) / 0.14);
          if (!calm.matches && UP - t.up < 0.5 && Math.sin(a.time * 30) < -0.2) continue;
          g.save(); g.translate(x, y); g.scale(1, pop); g.translate(-x, -y);
          if (kind === 'balloon') stamp(g, 'tg-balloon', x, y, 52, 100, paintBalloon);
          else if (kind.endsWith('Ufo')) stamp(g, 'tg-' + kind, x, y, 66, 46, ufos[kind]);
          else stamp(g, 'tg-' + kind, x, y, kind === 'giant' ? 78 : 62, kind === 'giant' ? 78 : 62, plates[kind]);
            if(plates[kind]){
              g.strokeStyle='#ffe3af';g.lineWidth=1.4;g.beginPath();
              g.arc(x,y,kind==='giant'?34:26,3.48,5.52);g.stroke();
            }
          g.restore();
          // about to drop: a thin warning ring (also the cue under reduced motion, where nothing blinks)
          if (UP - t.up < 0.5) circle(g, x, y, kind === 'giant' ? 40 : 32, '#e0603ccc', true);
        }
        // Crosshair: where 조준점에 발사 will shoot.
        g.save();
        g.globalAlpha = a.holding ? 0.95 : 0.55;
        circle(g, a.aim.x, a.aim.y, 12, '#fff6dc', true);
        line(g, a.aim.x - 20, a.aim.y, a.aim.x - 6, a.aim.y, '#fff6dc', 2);
        line(g, a.aim.x + 6, a.aim.y, a.aim.x + 20, a.aim.y, '#fff6dc', 2);
        line(g, a.aim.x, a.aim.y - 20, a.aim.x, a.aim.y - 6, '#fff6dc', 2);
        line(g, a.aim.x, a.aim.y + 6, a.aim.x, a.aim.y + 20, '#fff6dc', 2);
        g.restore();
        if (hit?.from && a.time - hit.t < 0.9) {
          // A fingertip near miss pulled onto the rim: show where the touch was and where it counted.
          g.save();
          g.setLineDash([3, 3]);
          line(g, hit.from.x, hit.from.y, hit.x, hit.y, '#fff6dccc', 2);
          g.restore();
          circle(g, hit.from.x, hit.from.y, 3, '#fff6dcaa');
        }
        if (hit && a.time - hit.t < 0.4)
          circle(g, hit.x, hit.y, 10 + 30 * (a.time - hit.t), '#fff', true);
        if (hit && a.time - hit.t < 0.9 && !a.over())
          a.tag(g, hit.got>0 ? '+'+hit.got : hit.got<0 ? String(hit.got) : '빗나감', hit.x, hit.y - 26, 18, '#fff8dd',
            hit.got === 5 ? '#7a5a18e6' : hit.got ? '#1f6047e6' : '#3b4752e6');
      },
    };
  },
);
