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
  g.save();
  g.shadowColor = '#06191899';
  g.shadowBlur = r * 0.45;
  g.shadowOffsetY = r * 0.35;
  const fill = g.createRadialGradient(x - r * 0.35, y - r * 0.45, 0, x, y, r);
  fill.addColorStop(0, '#fff9dd');
  fill.addColorStop(0.3, color);
  fill.addColorStop(0.72, color);
  fill.addColorStop(1, '#233031');
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = '#081a254d';
  g.lineWidth = 1;
  g.stroke();
  g.restore();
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
  const shade = g.createLinearGradient(0, 0, 600, 360);
  shade.addColorStop(0, light);
  shade.addColorStop(1, dark);
  g.fillStyle = shade;
  g.fillRect(0, 0, W, H);
  const texture = surfaces[g.canvas?.dataset?.game];
  if (texture) material(g, texture, 0.59);
  else if (grain) for (let x = 0; x < 600; x += 24) line(g, x, 0, x - 25, H, '#fff2ca20', 1);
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
        quake = null,
        glare = null,
        freeze = 0,
        gesture = 0,
        buzzed = false,
        // table units to bitmap pixels; a table that turns or crops its bitmap registers its own
        view = [1.5, 0, 0, 1.5, 0, 0],
        jolt = { x: 0, y: 0 },
        // effects draw from a private generator: the replay QA seeds Math.random for the rules
        seed = id * 7919 + 17;
      const rand = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
      const tone = { tap: quietTaps.has(id) ? null : 'tick', key: 'tick', ...feel };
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
            sparks.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, age: 0, life: life * (0.6 + rand() * 0.4),
              size: o.size ?? 3, gravity: o.gravity || 0, color: colors[i % colors.length] });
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
          if (m) view = m.slice(0, 6);
          return view.slice();
        },
        // Set this frame's table transform, shake included, for a draw that resets the transform.
        place(g) {
          const [a, b, c, d, e, f] = view;
          g.setTransform(a, b, c, d, e + a * jolt.x + c * jolt.y, f + b * jolt.x + d * jolt.y);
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
      function draw(now) {
        if (ui.signal.aborted) return;
        if (document.hidden || document.querySelector('dialog[open]')) {
          last = 0;
          frame = requestAnimationFrame(draw);
          return;
        }
        const dt = last ? Math.min(0.033, (now - last) / 1000) : 0;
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
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, canvas.width, canvas.height);
        g.save();
        A.place(g);
        game.draw(g);
        g.restore();
        // the effects follow the view the table drew with (it may change it while drawing), unshaken
        g.setTransform(...view);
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
          sparks = sparks.filter((p) => p.age < p.life);
        }
        if (glare) {
          g.save();
          g.globalAlpha = (0.45 * glare.left) / glare.time;
          g.fillStyle = glare.color;
          g.fillRect(0, 0, W, H);
          g.restore();
          if ((glare.left -= dt) <= 0) glare = null;
        }
        if (!ui.ended || busy || sparks.length || quake || glare) frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
      ui.signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true });
    };
  }, feel);
}
