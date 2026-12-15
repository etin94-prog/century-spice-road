import { register, element, sfx, buzz } from './ww-core.js';
import { material } from './ww-scenery.js';
const surfaces = {31:'grass',32:'walnut',33:'walnut',34:'walnut',35:'walnut',36:'felt',37:'grass',38:'ice',39:'felt',40:'grass',41:'ice',42:'grass',43:'water',44:'terrain',45:'terrain',46:'walnut'};
export const W = 600,
  H = 360,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function ball(x, y, r, color, extra = {}) {
  return { x, y, r, color, vx: 0, vy: 0, ...extra };
}
export function disc(g, o) {
  const { x, y, r, color } = o;
  shadow(g, x + r * 0.16, y + r * 0.4, r * 1.2, r * 0.85, 0.42);
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  if (!sphere(g, x, y, r, o.turn || 0)) {
    g.strokeStyle = '#081a254d';
    g.lineWidth = 1;
    g.stroke();
  }
}
export function line(g, x, y, xx, yy, color, width = 2) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(xx, yy);
  g.stroke();
}
export function circle(g, x, y, r, color, stroke = false) {
  g.beginPath();
  g.arc(x, y, r, 0, 2 * Math.PI);
  if (stroke) {
    g.lineWidth = 2;
    g.strokeStyle = color;
    g.stroke();
  } else {
    g.fillStyle = color;
    g.fill();
  }
}
export function label(g, str, x, y, size = 15, color = '#fff8dd') {
  g.fillStyle = color;
  g.font = '600 ' + size + 'px system-ui';
  g.textAlign = 'center';
  g.fillText(str, x, y);
}
export function surface(g, light, dark, grain = false) {
  g.fillStyle = gradient(g, 'surface' + light + dark, () => {
    const shade = g.createLinearGradient(0, 0, 600, 360);
    shade.addColorStop(0, light);
    shade.addColorStop(1, dark);
    return shade;
  });
  g.fillRect(0, 0, W, H);
  const texture = surfaces[g.canvas?.dataset?.game];
  if (texture) material(g, texture, 0.59);
  else if (grain) for (let x = 0; x < 600; x += 24) line(g, x, 0, x - 25, H, '#fff2ca20', 1);
}
/* ---------------------------------------------------------------------------------------------
   Lighting and material kit shared by the sport tables. Everything here is drawn by code and
   cached: sprites and tiles are painted once into offscreen bitmaps (deterministic, no
   Math.random), so a frame only stamps them. Light comes from the upper left.
   The helpers never call arc(): the arcade QA reads ball positions from the tables' own arcs.
   --------------------------------------------------------------------------------------------- */
export const kit = { painted: 0, reused: 0, sprites: 0 };
const TAU = Math.PI * 2;
// bitmap pixels per table unit of the table being drawn (the studio sets it every frame)
let res = 1.5;
function setRes(v) {
  if (v > 0 && Number.isFinite(v)) res = v;
}
export function sheet(w, h) {
  if (typeof document === 'undefined' || !document.createElement) return null;
  const c = document.createElement('canvas');
  if (!c || typeof c.getContext !== 'function') return null;
  c.width = w;
  c.height = h;
  return c;
}
// A generator for textures: the same seed paints the same grain every time.
export function dice(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
// One gradient per context and key: coordinates that never change need no new gradient per frame.
const gradients = new WeakMap();
export function gradient(g, key, build) {
  let own = gradients.get(g);
  if (!own) gradients.set(g, (own = new Map()));
  let fill = own.get(key);
  if (!fill) {
    fill = build();
    if (fill) own.set(key, fill);
  }
  return fill;
}
const sprites = new Map();
function keep(key, make) {
  if (sprites.has(key)) return sprites.get(key);
  const c = make();
  if (sprites.size > 96) sprites.delete(sprites.keys().next().value);
  sprites.set(key, c);
  if (c) kit.sprites++;
  return c;
}
const steps = [16, 24, 32, 48, 64, 96, 128, 192, 256];
const bucket = (px) => steps.find((s) => s >= px) || 256;
const oval = (g, x, y, rx, ry, turn = 0) => {
  g.beginPath();
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), turn, 0, TAU);
};
// sphere(g, x, y, r, turn): shading for a ball or puck whose flat body is already painted:
// a soft highlight, a specular dot, the dark side and a rim light. turn rotates the light for a
// bitmap the page shows turned. Returns false when no sprite could be made.
export function sphere(g, x, y, r, turn = 0) {
  if (!(r > 0)) return true;
  const px = bucket(2 * r * res),
    c = keep('sphere' + px, () => {
      const c = sheet(px, px),
        q = c?.getContext('2d');
      if (!q) return null;
      const R = px / 2;
      q.save();
      oval(q, R, R, R, R);
      q.clip();
      const dark = q.createRadialGradient(R * 0.72, R * 0.62, R * 0.25, R, R, R * 1.02);
      dark.addColorStop(0, 'rgba(6,14,18,0)');
      dark.addColorStop(0.55, 'rgba(6,14,18,0.08)');
      dark.addColorStop(0.86, 'rgba(6,14,18,0.42)');
      dark.addColorStop(1, 'rgba(6,14,18,0.66)');
      q.fillStyle = dark;
      q.fillRect(0, 0, px, px);
      const lit = q.createRadialGradient(R * 0.64, R * 0.56, 0, R * 0.64, R * 0.56, R * 0.95);
      lit.addColorStop(0, 'rgba(255,255,255,0.5)');
      lit.addColorStop(0.45, 'rgba(255,255,255,0.14)');
      lit.addColorStop(1, 'rgba(255,255,255,0)');
      q.fillStyle = lit;
      q.fillRect(0, 0, px, px);
      // rim light opposite the lamp
      q.strokeStyle = 'rgba(255,255,255,0.2)';
      q.lineWidth = Math.max(1, R * 0.09);
      q.beginPath();
      q.ellipse(R, R, R * 0.9, R * 0.9, 0, 0.25, 1.35);
      q.stroke();
      q.restore();
      // specular dot
      q.fillStyle = 'rgba(255,255,255,0.86)';
      oval(q, R * 0.62, R * 0.5, R * 0.2, R * 0.12, -0.7);
      q.fill();
      // a hairline edge keeps a pale ball readable on a pale table
      q.strokeStyle = 'rgba(6,14,18,0.35)';
      q.lineWidth = Math.max(1, px / 48);
      oval(q, R, R, R - q.lineWidth / 2, R - q.lineWidth / 2);
      q.stroke();
      // Bake seams and the reflected strip light once per resolution.
      const game = Number(g.canvas?.dataset?.game || globalThis.document?.body?.dataset?.game);
      q.save();
      q.translate(R,R);
      q.scale(R,R);
      if (game === 36) {
        q.strokeStyle='#fffde8';
        q.lineWidth=.135;
        for(let i=0;i<2;i++){
          q.beginPath();q.arc(0,-1.06,.71,.36,Math.PI-.36);q.stroke();
          q.rotate(Math.PI);
        }
      } else if (game === 41) {
        q.strokeStyle='#fceabd9c';q.lineWidth=.065;
        for(const a of [.64,.79]){q.beginPath();q.arc(0,0,a,0,2*Math.PI);q.stroke()}
      } else if (game === 32 || game === 33) {
        q.strokeStyle='#ffffffad';q.lineWidth=.105;q.lineCap='round';
        q.beginPath();q.arc(0,0,.76,4.54,5.4);q.stroke();
      }
      q.restore();
      return c;
    });
  if (!c) return false;
  if (turn) {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.drawImage(c, -r, -r, 2 * r, 2 * r);
    g.restore();
  } else g.drawImage(c, x - r, y - r, 2 * r, 2 * r);
  return true;
}
function blob(key, stops) {
  return keep(key, () => {
    const c = sheet(64, 64),
      q = c?.getContext('2d');
    if (!q) return null;
    const fill = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [at, color] of stops) fill.addColorStop(at, color);
    q.fillStyle = fill;
    q.fillRect(0, 0, 64, 64);
    return c;
  });
}
function stampAlpha(g, c, x, y, w, h, alpha) {
  if (!c || !(w > 0) || !(h > 0)) return false;
  const before = g.globalAlpha;
  g.globalAlpha = (typeof before === 'number' ? before : 1) * alpha;
  g.drawImage(c, x, y, w, h);
  g.globalAlpha = before;
  return true;
}
// shadow(g, x, y, rx, ry, alpha): a soft contact shadow, centred on (x, y).
export function shadow(g, x, y, rx, ry = rx * 0.5, alpha = 0.4) {
  return stampAlpha(g, blob('shadow', [[0, 'rgba(4,10,8,1)'], [0.45, 'rgba(4,10,8,0.62)'], [1, 'rgba(4,10,8,0)']]),
    x - rx, y - ry, rx * 2, ry * 2, alpha);
}
// glow(g, x, y, r, color, alpha): a soft light of one colour (#rrggbb), centred on (x, y).
export function glow(g, x, y, r, color = '#ffffff', alpha = 1) {
  return stampAlpha(g, blob('glow' + color, [[0, color + 'ff'], [0.35, color + '88'], [1, color + '00']]),
    x - r, y - r, r * 2, r * 2, alpha);
}
// vignette(g, x, y, w, h, alpha): corners fall off into shade; the lit upper left stays open.
export function vignette(g, x = 0, y = 0, w = W, h = H, alpha = 1) {
  const c = keep('vignette', () => {
    const c = sheet(128, 128),
      q = c?.getContext('2d');
    if (!q) return null;
    const edge = q.createRadialGradient(56, 52, 30, 64, 64, 92);
    edge.addColorStop(0, 'rgba(0,0,0,0)');
    edge.addColorStop(0.6, 'rgba(0,0,0,0.05)');
    edge.addColorStop(1, 'rgba(0,0,0,0.5)');
    q.fillStyle = edge;
    q.fillRect(0, 0, 128, 128);
    const lamp = q.createLinearGradient(0, 0, 128, 128);
    lamp.addColorStop(0, 'rgba(255,244,214,0.14)');
    lamp.addColorStop(0.4, 'rgba(255,244,214,0)');
    q.fillStyle = lamp;
    q.fillRect(0, 0, 128, 128);
    return c;
  });
  return stampAlpha(g, c, x, y, w, h, alpha);
}
// Grain tiles (128 px, 2 px per table unit), painted once.
const grains = {
  felt(q, r) {
    for (let i = 0; i < 1500; i++) {
      q.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.08)';
      q.fillRect(r() * 128, r() * 128, 1 + r() * 2.2, 1);
    }
  },
  wood(q, r) {
    for (let i = 0; i < 64; i++) {
      q.fillStyle = r() < 0.62 ? 'rgba(40,18,6,' + (0.05 + r() * 0.12).toFixed(3) + ')' : 'rgba(255,226,170,' + (0.04 + r() * 0.07).toFixed(3) + ')';
      q.fillRect(0, r() * 128, 128, 0.6 + r() * 1.8);
    }
    for (let i = 0; i < 90; i++) {
      q.fillStyle = 'rgba(40,18,6,0.09)';
      q.fillRect(r() * 128, r() * 128, 6 + r() * 26, 0.8);
    }
  },
  ice(q, r) {
    q.strokeStyle = 'rgba(255,255,255,0.16)';
    q.lineWidth = 0.7;
    for (let i = 0; i < 46; i++) {
      const x = r() * 128, y = r() * 128, a = r() * TAU, l = 6 + r() * 22;
      q.beginPath();
      q.moveTo(x, y);
      q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      q.stroke();
    }
    for (let i = 0; i < 420; i++) {
      q.fillStyle = r() < 0.7 ? 'rgba(255,255,255,0.13)' : 'rgba(60,110,130,0.07)';
      q.fillRect(r() * 128, r() * 128, 1.2, 1.2);
    }
  },
  grass(q, r) {
    for (let i = 0; i < 1700; i++) {
      q.fillStyle = r() < 0.5 ? 'rgba(210,240,150,0.07)' : 'rgba(8,40,16,0.1)';
      q.fillRect(r() * 128, r() * 128, 1, 1.5 + r() * 2.5);
    }
  },
  sand(q, r) {
    for (let i = 0; i < 1300; i++) {
      q.fillStyle = r() < 0.5 ? 'rgba(255,246,214,0.12)' : 'rgba(90,60,20,0.12)';
      q.fillRect(r() * 128, r() * 128, 1.3, 1.3);
    }
  },
  cork(q, r) {
    for (let i = 0; i < 900; i++) {
      q.fillStyle = r() < 0.4 ? 'rgba(255,240,205,0.1)' : 'rgba(30,18,8,0.13)';
      q.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
  },
  water(q, r) {
    q.lineWidth = 1;
    for (let i = 0; i < 40; i++) {
      const x = r() * 128, y = r() * 128, l = 8 + r() * 20;
      q.strokeStyle = r() < 0.6 ? 'rgba(220,250,255,0.1)' : 'rgba(0,30,50,0.1)';
      q.beginPath();
      q.moveTo(x, y);
      q.quadraticCurveTo(x + l / 2, y - 2.5, x + l, y);
      q.stroke();
    }
  },
};
// texture(g, kind, x, y, w, h, alpha): fill a rectangle with a procedural grain. For static
// layers: it builds a pattern, so it does not belong in a per-frame draw.
export function texture(g, kind, x, y, w, h, alpha = 1) {
  const t = keep('grain' + kind, () => {
    const c = sheet(128, 128),
      q = c?.getContext('2d');
    if (!q || !grains[kind]) return null;
    grains[kind](q, dice(kind.length * 7919 + kind.charCodeAt(0)));
    return c;
  });
  const fill = t && typeof g.createPattern === 'function' ? g.createPattern(t, 'repeat') : null;
  if (!fill) return false;
  g.save();
  g.globalAlpha *= alpha;
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.scale(0.5, 0.5);
  g.fillStyle = fill;
  g.fillRect(x * 2 - 128, y * 2 - 128, w * 2 + 256, h * 2 + 256);
  g.restore();
  return true;
}
// bevel(g, x, y, w, h, t, face): a raised frame t units wide around the box: lit top and left
// faces, shaded bottom and right, and a dark lip where it meets the playing surface.
export function bevel(g, x, y, w, h, t, face, lip = '#00000066', turned = false) {
  const quad = (pts, fill) => {
    g.fillStyle = fill;
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.fill();
  };
  const x1 = x + w, y1 = y + h;
  g.fillStyle = face;
  g.fillRect(x, y, w, t);
  g.fillRect(x, y1 - t, w, t);
  g.fillRect(x, y, t, h);
  g.fillRect(x1 - t, y, t, h);
  quad([[x, y], [x1, y], [x1 - t, y + t], [x + t, y + t]], '#ffffff2e');
  // a table shown a quarter turn has the lamp over its far right corner
  quad([[x, y], [x + t, y + t], [x + t, y1 - t], [x, y1]], turned ? '#00000030' : '#ffffff17');
  quad([[x1, y], [x1, y1], [x1 - t, y1 - t], [x1 - t, y + t]], turned ? '#ffffff17' : '#00000030');
  quad([[x, y1], [x + t, y1 - t], [x1 - t, y1 - t], [x1, y1]], '#00000047');
  g.strokeStyle = lip;
  g.lineWidth = 1.5;
  g.strokeRect(x + t, y + t, w - 2 * t, h - 2 * t);
  g.strokeStyle = '#ffffff30';
  g.lineWidth = 1;
  g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
// stamp(g, key, x, y, w, h, paint, turn): a small picture painted once by paint(ctx, w, h) in a
// w x h box of table units, then stamped centred on (x, y). For pins, stones, targets, cars.
export function stamp(g, key, x, y, w, h, paint, turn = 0) {
  const px = bucket(Math.max(w, h) * res),
    s = px / Math.max(w, h),
    c = keep(key + '@' + px, () => {
      const c = sheet(Math.max(1, Math.ceil(w * s)), Math.max(1, Math.ceil(h * s))),
        q = c?.getContext('2d');
      if (!q) return null;
      q.setTransform(s, 0, 0, s, 0, 0);
      paint(q, w, h);
      return c;
    });
  if (!c) {
    g.save();
    g.translate(x, y);
    if (turn) g.rotate(turn);
    g.translate(-w / 2, -h / 2);
    paint(g, w, h);
    g.restore();
    return false;
  }
  if (!turn && key.startsWith('tg-') && globalThis.tableMiniature?.(g,key,c,x,y,w,h)) return true;
  if (turn) {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.drawImage(c, -w / 2, -h / 2, w, h);
    g.restore();
  } else g.drawImage(c, x - w / 2, y - h / 2, w, h);
  return true;
}
export function advance(o, dt, drag = 1) {
  o.x += o.vx * dt;
  o.y += o.vy * dt;
  const friction = drag ** (dt * 60);
  o.vx *= friction;
  o.vy *= friction;
  if (Math.hypot(o.vx, o.vy) < 2) o.vx = o.vy = 0;
}
export function bounds(o, x0 = 0, y0 = 0, x1 = W, y1 = H, elasticity = 0.85) {
  if ((o.x < x0 + o.r && o.vx < 0) || (o.x > x1 - o.r && o.vx > 0)) o.vx *= -elasticity;
  if ((o.y < y0 + o.r && o.vy < 0) || (o.y > y1 - o.r && o.vy > 0)) o.vy *= -elasticity;
  o.x = clamp(o.x, x0 + o.r, x1 - o.r);
  o.y = clamp(o.y, y0 + o.r, y1 - o.r);
}
export function collide(a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    d = Math.hypot(dx, dy) || 0.001,
    min = a.r + b.r;
  if (d >= min) return false;
  const nx = dx / d,
    ny = dy / d,
    shift = (min - d) / 2;
  a.x -= nx * shift;
  a.y -= ny * shift;
  b.x += nx * shift;
  b.y += ny * shift;
  const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (v > 0) {
    a.vx -= v * nx;
    a.vy -= v * ny;
    b.vx += v * nx;
    b.vy += v * ny;
  }
  return true;
}
export function shoot(o, to, speed) {
  const angle = Math.atan2(to.y - o.y, to.x - o.x);
  o.vx = Math.cos(angle) * speed;
  o.vy = Math.sin(angle) * speed;
}
// Tables whose taps steer or aim all the time: a tick on every release would only be noise.
const quietTaps = new Set([31, 36, 40]);
const calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: true };
const asked = () => (typeof cardAudio === 'undefined' ? 0 : cardAudio.count || 0);
// feel (optional): { tap, key } names the cue for a canvas tap and for a pad key that made no
// sound of its own; null turns that default off.
export function sport(id, rules, setup, feel) {
  register(id, rules, (ui) => {
    let mounted = false;
    return () => {
      if (mounted) return;
      mounted = true;
      const canvas = element('canvas', 'arena');
      canvas.dataset.game = id;
      canvas.width = 900;
      canvas.height = 540;
      canvas.tabIndex = 0;
      canvas.setAttribute('aria-label', rules);
      ui.board.append(canvas);
      const g = canvas.getContext('2d'),
        controls = ui.row();
      let frame = 0,
        last = 0,
        elapsed = 0,
        pressed = null,
        scheduled = null,
        sparks = [],
        spent = [],
        quake = null,
        glare = null,
        freeze = 0,
        gesture = 0,
        buzzed = false,
        // table units to bitmap pixels; a table that turns or crops its bitmap registers its own
        view = [1.5, 0, 0, 1.5, 0, 0],
        // the bitmap the table asked for, and how many real pixels each of its pixels gets (1..2)
        base = { w: 900, h: 540 },
        dense = 1,
        jolt = { x: 0, y: 0 },
        // effects draw from a private generator: the replay QA seeds Math.random for the rules
        seed = id * 7919 + 17;
      const rand = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
      const tone = { tap: quietTaps.has(id) ? null : 'tick', key: 'tick', ...feel };
      const layers = new Map();
      // Crisp on dense screens: the backing store follows the CSS size times devicePixelRatio
      // (capped at 2), in quarter steps and never below the table's own bitmap. Table units,
      // the view matrix and touch mapping do not change.
      // The canvas's CSS width, kept from a ResizeObserver: reading clientWidth every frame would
      // force a layout each frame the HUD text changed (a third of the frame on a slow phone).
      let shownWidth = -1;
      if (typeof ResizeObserver === 'function') {
        const watch = new ResizeObserver(() => (shownWidth = canvas.clientWidth || 0));
        watch.observe(canvas);
        ui.signal?.addEventListener('abort', () => watch.disconnect(), { once: true });
      }
      function fit() {
        const shown = shownWidth >= 0 ? shownWidth : canvas.clientWidth || 0,
          ratio = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1),
          want = shown ? clamp(Math.ceil(((shown * ratio) / base.w) * 4 - 0.05) / 4, 1, 2) : 1,
          w = Math.round(base.w * want),
          h = Math.round(base.h * want);
        if (canvas.width !== w) canvas.width = w;
        if (canvas.height !== h) canvas.height = h;
        dense = want;
      }
      const unit = () => dense * Math.sqrt(Math.abs(view[0] * view[3] - view[1] * view[2]) || 1);
      const A = {
        g,
        canvas,
        ui,
        feel: tone,
        sfx,
        seq(kind, count, opts) {
          if (kind && typeof cardAudio !== 'undefined') cardAudio.seq?.(kind, count, opts);
        },
        buzz(name) {
          buzzed = true;
          if (name) buzz(name);
        },
        // Screen shake, in table units, fading out over the given time; a weak shake never cuts a strong one short.
        shake(strength = 4, seconds = 0.18) {
          if (calm.matches || !(seconds > 0)) return;
          const size = clamp(strength, 0, 14);
          if (!quake || size >= (quake.size * quake.left) / quake.time) quake = { size, time: seconds, left: seconds };
        },
        // A small spray of particles at a table point.
        burst(x, y, o = {}) {
          if (calm.matches) return;
          const colors = [].concat(o.color || '#fff6dc'),
            count = clamp(o.count ?? 10, 1, 40),
            speed = o.speed ?? 140,
            life = o.life ?? 0.4,
            spread = o.spread ?? Math.PI * 2;
          for (let i = 0; i < count && sparks.length < 160; i++) {
            const angle = (o.angle || 0) + (rand() - 0.5) * spread,
              v = speed * (0.4 + rand() * 0.6);
            const p = spent.pop() || {};
            p.x = x;
            p.y = y;
            p.vx = Math.cos(angle) * v;
            p.vy = Math.sin(angle) * v;
            p.age = 0;
            p.life = life * (0.6 + rand() * 0.4);
            p.size = o.size ?? 3;
            p.gravity = o.gravity || 0;
            p.color = colors[i % colors.length];
            sparks.push(p);
          }
        },
        // Hold the simulation for a moment on a big impact; drawing and input go on.
        hitStop(seconds = 0.06) {
          freeze = Math.max(freeze, clamp(seconds, 0, 0.2));
        },
        // A full-field colour flash that fades out.
        flash(color = '#fff', seconds = 0.12) {
          if (!calm.matches && seconds > 0) glare = { color, time: seconds, left: seconds };
        },
        // view(m): register the table-to-bitmap matrix [a, b, c, d, e, f] the table draws with
        // (a quarter-turned or cropped bitmap), so shake, burst and flash land in table space.
        view(m) {
          if (m) {
            view = m.slice(0, 6);
            setRes(unit());
          }
          return view.slice();
        },
        // Set this frame's table transform, shake included, for a draw that resets the transform.
        place(g) {
          const [a, b, c, d, e, f] = view,
            k = dense;
          g.setTransform(a * k, b * k, c * k, d * k, (e + a * jolt.x + c * jolt.y) * k, (f + b * jolt.x + d * jolt.y) * k);
        },
        // size(w, h): the bitmap this table draws on, before the screen's pixel density.
        size(w, h) {
          base.w = w;
          base.h = h;
          fit();
        },
        get density() {
          return dense;
        },
        // layer(name, paint, x, y, w, h): a static part of the table (cloth, rails, markings), painted
        // once in table units into an offscreen bitmap at the current pixel scale and stamped every
        // frame after that. paint(ctx) may return false while its artwork is still loading: the
        // layer is then painted again a little later (never every frame).
        layer(name, paint, x = 0, y = 0, w = W, h = H) {
          const s = unit();
          let l = layers.get(name);
          if (!l || l.s !== s || l.w !== w || l.h !== h || (l.retry && elapsed >= l.retry)) {
            const c = l?.c || sheet(1, 1),
              cx = c?.getContext?.('2d');
            if (!cx) {
              // no offscreen bitmap here: paint straight onto the table
              g.save();
              paint(g);
              g.restore();
              return;
            }
            c.width = Math.max(1, Math.ceil(w * s));
            c.height = Math.max(1, Math.ceil(h * s));
            cx.setTransform(s, 0, 0, s, -x * s, -y * s);
            const tries = (l?.tries || 0) + 1,
              done = paint(cx) !== false;
            // artwork still on its way: look again twice a second, then every three seconds
            l = { c, s, w, h, tries: done ? 0 : tries, retry: done ? 0 : elapsed + (tries > 40 ? 3 : 0.5) };
            layers.set(name, l);
            kit.painted++;
            if (layers.size > 8) layers.delete(layers.keys().next().value);
          } else kit.reused++;
          g.drawImage(l.c, x, y, w, h);
        },
        aim: { x: 405, y: 180 },
        power: 0.7,
        get time() {
          return elapsed;
        },
        status: ui.status,
        score: ui.score,
        finish: ui.finish,
        button(name, fn) {
          const b = element('button', 'studio-key', name);
          b.onclick = () => {
            if (ui.ended) return;
            const before = asked();
            buzzed = false;
            fn();
            if (asked() === before) sfx(tone.key);
            if (!buzzed) buzz('tap');
          };
          controls.append(b);
          return b;
        },
        force() {
          const field = element('label', 'force', '힘 '),
            slider = element('input');
          slider.type = 'range';
          slider.min = '15';
          slider.max = '100';
          slider.value = '70';
          slider.oninput = () => (A.power = +slider.value / 100);
          field.append(slider);
          controls.append(field);
        },
        after(seconds, fn) {
          scheduled = { time: elapsed + seconds, fn };
        },
      };
      const game = setup(A);
      function point(e) {
        const r = canvas.getBoundingClientRect();
        const rotated = document.documentElement.classList.contains('card-landscape') &&
          matchMedia('(orientation: portrait)').matches;
        const across = rotated ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
        const down = rotated ? (r.right - e.clientX) / r.width : (e.clientY - r.top) / r.height;
        // The bitmap fills the content box. The bounding rectangle includes the wooden rim.
        return {
          x: clamp((across * canvas.offsetWidth - canvas.clientLeft) / canvas.clientWidth * W, 0, W),
          y: clamp((down * canvas.offsetHeight - canvas.clientTop) / canvas.clientHeight * H, 0, H),
        };
      }
      canvas.onpointerdown = (e) => {
        if (ui.ended || e.isPrimary === false) return;
        canvas.setPointerCapture(e.pointerId);
        gesture = asked();
        buzzed = false;
        pressed = point(e);
        A.aim = pressed;
        game.down?.(pressed);
      };
      canvas.onpointermove = (e) => {
        if (!pressed || ui.ended || e.isPrimary === false) return;
        A.aim = point(e);
        game.move?.(A.aim);
      };
      canvas.onpointerup = (e) => {
        if (!pressed || ui.ended || e.isPrimary === false) return;
        const end = point(e);
        A.aim = end;
        game.tap?.(end, pressed);
        // A press that made no sound of its own still answers the finger.
        if (asked() === gesture) sfx(tone.tap, { gain: 0.8 });
        if (!buzzed && tone.tap) buzz('tap');
        pressed = null;
      };
      canvas.onpointercancel = (e) => {
        if (e.isPrimary === false) return;
        pressed = null;
        game.cancel?.();
      };
      canvas.onkeydown = (e) => {
        if (ui.ended) return;
        const offsets = {
          ArrowLeft: [-10, 0],
          ArrowRight: [10, 0],
          ArrowUp: [0, -10],
          ArrowDown: [0, 10],
        };
        if (offsets[e.key]) {
          e.preventDefault();
          const [dx, dy] = offsets[e.key];
          A.aim = { x: clamp(A.aim.x + dx, 0, W), y: clamp(A.aim.y + dy, 0, H) };
          game.move?.(A.aim);
        }
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          const before = asked();
          game.tap?.(A.aim, A.aim);
          if (asked() === before) sfx(tone.tap, { gain: 0.8 });
        }
      };
      // A table waiting for the next shot (game.quiet) is redrawn gently until a finger or key comes.
      let doze = 0, touched = performance.now(), dozed = false;
      const wake = () => {
        touched = performance.now();
        if (!doze) return;
        clearTimeout(doze);
        doze = 0;
        frame = requestAnimationFrame(draw);
      };
      const rest = (ms) => {
        doze = setTimeout(() => {
          doze = 0;
          frame = requestAnimationFrame(draw);
        }, ms);
      };
      for (const type of ['pointerdown', 'pointermove', 'keydown'])
        addEventListener(type, wake, { capture: true, passive: true, signal: ui.signal });
      function draw(now) {
        if (ui.signal.aborted) return;
        if (document.hidden || document.querySelector('dialog[open]')) {
          last = 0;
          rest(150);
          return;
        }
        const dt = last ? Math.min(dozed ? 0.1 : 0.033, (now - last) / 1000) : 0;
        last = now;
        elapsed += dt;
        if (scheduled && scheduled.time <= elapsed) {
          const cb = scheduled.fn;
          scheduled = null;
          cb();
        }
        // Effects live at the start of this frame; after the end one more clean frame follows them.
        const busy = sparks.length || quake || glare;
        if (freeze > 0) freeze -= dt;
        else if (!ui.ended) game.step?.(dt);
        if (quake) {
          const reach = (quake.size * quake.left) / quake.time;
          jolt.x = (rand() * 2 - 1) * reach;
          jolt.y = (rand() * 2 - 1) * reach;
          if ((quake.left -= dt) <= 0) quake = null;
        } else jolt.x = jolt.y = 0;
        fit();
        setRes(unit());
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, canvas.width, canvas.height);
        g.save();
        A.place(g);
        game.draw(g);
        g.restore();
        // the effects follow the view the table drew with (it may change it while drawing), unshaken
        g.setTransform(view[0] * dense, view[1] * dense, view[2] * dense, view[3] * dense, view[4] * dense, view[5] * dense);
        if (sparks.length) {
          g.save();
          for (const p of sparks) {
            p.age += dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += p.gravity * dt;
            const k = 1 - p.age / p.life;
            if (k <= 0) continue;
            g.globalAlpha = k;
            g.fillStyle = p.color;
            g.beginPath();
            g.arc(p.x, p.y, p.size * (0.5 + 0.5 * k), 0, Math.PI * 2);
            g.fill();
          }
          g.restore();
          let kept = 0;
          for (let i = 0; i < sparks.length; i++) {
            if (sparks[i].age < sparks[i].life) sparks[kept++] = sparks[i];
            else spent.push(sparks[i]);
          }
          sparks.length = kept;
        }
        if (glare) {
          g.save();
          g.globalAlpha = (0.45 * glare.left) / glare.time;
          g.fillStyle = glare.color;
          g.fillRect(0, 0, W, H);
          g.restore();
          if ((glare.left -= dt) <= 0) glare = null;
        }
        dozed = !ui.ended && !busy && !sparks.length && !scheduled && !pressed && now - touched > 1500 && Boolean(game.quiet?.());
        if (dozed) rest(50);
        else if (!ui.ended || busy || sparks.length || quake || glare) frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
      ui.signal.addEventListener('abort', () => {
        cancelAnimationFrame(frame);
        clearTimeout(doze);
      }, { once: true });
    };
  }, feel);
}
