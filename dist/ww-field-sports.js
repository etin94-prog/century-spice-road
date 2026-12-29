import { clamp, disc, ball, line } from './ww-studio.js';
import { miniature, material } from './ww-scenery.js';
import * as studio from './ww-studio.js';
// The studio's lighting kit. A studio cached from before the kit has none of it: the tables
// then fall back to flat paint and draw their static parts every frame.
const none = () => false,
  { shadow = none, vignette = none, texture = none } = studio,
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

function oval(g, x, y, rx, ry, fill) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
}

function figure(g, x, y, scale, side, swing = 0, tool = '', view = 'front') {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  const figureArt=window.WWComponentArt?.image('shared/toy-' + (side ? 'red' : 'blue') + '-' + view);
  if (figureArt) g.drawImage(figureArt, -17, -43, 34, 50);
  else {
    if (!shadow(g, 4, 1, 15, 5, .5)) oval(g, 4, 1, 13, 4, '#231c2352');
    const dark = side ? '#7c2535' : '#164864';
    const cloth = side ? '#dc5450' : '#48a5b5';
    for (const dx of [-5, 5]) {
      line(g, dx * .7, -12, dx, -3, '#eee1c7', 5);
      oval(g, dx, -2, 4.3, 2.6, '#38363c');
    }
    const enamel = gradient(g, 'figure' + side, () => {
      const paint = g.createLinearGradient(-9, -15, 9, -12);
      paint.addColorStop(0, dark);
      paint.addColorStop(.44, cloth);
      paint.addColorStop(1, dark);
      return paint;
    });
    oval(g, 0, -15, 8, 10, enamel);
    // a gloss on the lit shoulder, like a painted tin figurine
    oval(g, -3.4, -19, 2, 3.4, '#ffffff38');
    oval(g, -1, -29, 6.6, 7.5, '#eebd8a');
    oval(g, -1, -34, 7.5, 4.2, cloth);
    line(g, -2, -33, 8, -32, dark, 2.6);
  }
  // The painted toy has its left arm and only a pin at the right shoulder: the swinging arm hangs
  // from that pin (mirrored for a figure facing us), painted as a sleeve so it reads as the toy's own.
  const front = figureArt && view === 'front';
  if (figureArt) {
    g.translate(front ? -5.4 : 5, -28.4);
    if (front) g.scale(-1, 1);
  } else g.translate(5, -20);
  // A racket arm rests lower than the old drawing's (racket angle unchanged); an empty hand hangs.
  const drop = figureArt && tool === 'racket' ? .55 : 0;
  g.rotate(tool || !figureArt ? swing + drop : .95 + swing * .8);
  g.lineCap = 'round';
  if (figureArt) {
    const sleeve = side ? ['#5a1d10', '#8e2f25'] : ['#163a3c', '#2b6670'];
    line(g, 0, 0, 10.4, 4.6, sleeve[0], 3.5);
    line(g, 0, 0, 10.4, 4.6, sleeve[1], 2.5);
    line(g, 7.1, 3.1, 7.5, 3.3, '#cdb27e', 2.5);
    oval(g, 11.3, 5, 1.6, 1.5, '#cf9a6a');
  } else line(g, 0, 0, 9, 4, '#e8b785', 4);
  const racket=tool === 'racket' && window.WWComponentArt?.image('36-tennis/racket');
  const bat=tool === 'bat' && window.WWComponentArt?.image('40-baseball/bat');
  // The new cuts fill their canvas with the grip at the bottom centre: the hand holds that end.
  if (racket) {
    g.translate(11.3, 5);g.rotate(.9 - drop);if(!globalThis.tableMiniature?.(g,'court-racket',racket,0,-8.5,11,22))g.drawImage(racket,-5.5,-19.5,11,22);
    if (figureArt) oval(g, 0, 0, 1.6, 1.5, '#cf9a6a');
  } else if (bat) {
    g.translate(11.3, 5);g.rotate(1.03);if(!globalThis.tableMiniature?.(g,'batter-bat',bat,0,-9.5,6,24))g.drawImage(bat,-3,-21.5,6,24);
    if (figureArt) oval(g, 0, 0, 1.6, 1.5, '#cf9a6a');
  } else if (tool === 'racket') {
    line(g, 9, 4, 18, -1, '#ede2cc', 3);
    g.translate(23, -5);
    g.rotate(.65);
    oval(g, 0, 0, 6.3, 9.5, '#ddd8ba');
    oval(g, 0, 0, 4.6, 7.5, '#485951');
    for (const n of [-3, 0, 3]) {
      line(g, n, -5, n, 5, '#e5e8ca', .7);
      line(g, -3.5, n, 3.5, n, '#e5e8ca', .7);
    }
  } else if (tool === 'bat') {
    line(g, 8, 4, 22, -4, '#c19a6e', 3.2);
    line(g, 19, -2, 36, -13, '#f5ca87', 6.4);
  }
  g.restore();
}

// Position on the court is lateral (-1..1) and depth (0 near baseline, 1 far).
// Two cameras: the 5:3 court, and on a portrait phone a tall 600 x 720 court seen from higher up,
// whose ball arcs and figures are drawn larger (lift, size).
const flatCourt = { front: 317, depth: 325, lift: 1, size: 1 },
  tallCourt = { front: 690, depth: 826, lift: 1.7, size: 1.45 };
let cam = flatCourt;
function court(x, z, h = 0) {
  const scale = 1 / (1 + .93 * z);
  return { x: 300 + 236 * x * scale, y: cam.front - cam.depth * z * scale - h * cam.lift * scale, scale };
}

function courtLine(g, x, z, xx, zz, color, width) {
  const from = court(x, z), to = court(xx, zz);
  line(g, from.x, from.y, to.x, to.y, color, width);
}

export function tennis(a) {
  a.tall?.(720);
  const view = () => (cam = a.H?.() > 360 ? tallCourt : flatCourt);
  view();
  const score = [0, 0], players = [0, 0], swingAt = [-10, -10];
  let active = false, flight = null, wait = 0, receiver = 0, rallies = 0, lob = false;
  let nearDepth = 0, targetDepth = 0;
  // Difficulty (a.ui.level), the rival player only. It starts for the ball at 33% / 23% / 15% of
  // the flight and runs at 1.0 / 1.32 / 1.7 court units a second (쉬움 / 보통 / 어려움). Its
  // returns land within ±0.7 / ±0.93 / ±0.98 of the centre; 어려움 sends them to the side away from me.
  const level = a.ui?.level,
    react = level === 'easy' ? .33 : level === 'hell' ? 0.114 : level === 'hard' ? .15 : .23,
    rivalSpeed = level === 'easy' ? 1 : level === 'hell' ? 1.871 : level === 'hard' ? 1.7 : 1.32,
    reach = level === 'easy' ? .7 : level === 'hell' ? 1.002 : level === 'hard' ? .98 : .93;
  // 같은 기기 2인: 2P plays the far player from the upper half of the screen (a.split across):
  // a finger there moves the far player, a short tap swings or serves.
  const duo = !!a.duo, names = a.names || (duo ? ['1P', '2P'] : ['나', '상대']);
  let farLob = false;
  let farTo = 0;
  let destination = 0, lastPoint = '', bounceAt = -10, bounce = court(0, .5);
  function status() {
    const label = i => score[i] < 3 ? [0,15,30][score[i]] :
      score[i] > 3 && score[i] > score[1-i] ? 'AD' : 40;
    a.score(score[0] >= 3 && score[0] === score[1] ? '듀스' : names[0] + ' ' + label(0) + ' · ' + names[1] + ' ' + label(1));
  }
  function send(from, to, high = false) {
    const z = from ? 1 : nearDepth;
    flight = { from, x: players[from], z, endZ: from ? 0 : 1, to, age: 0,
      duration: high ? 1.36 : !from && flight && a.time-swingAt[0] < .095 ? .67 : Math.max(.78, 1.09 - rallies * .025), high };
    // A faster rally rings harder off the strings; a lob is a softer, lower pop. The far player is quieter.
    const pace = clamp(1.09 - flight.duration, 0, .31) / .31;
    a.sfx('racket', { gain: (from ? .7 : 1) * (high ? .75 : .85 + .35 * pace), pitch: high ? -3 : pace * 3 });
    const at = court(players[from], z, 30);
    a.burst(at.x, at.y, { color: ['#eaf644', '#fff8dd'], count: 4 + Math.round(pace * 6), speed: 70 + pace * 80, life: .25, size: 2 * at.scale + 1 });
    if (!from) a.buzz(pace > .6 ? 'heavy' : 'commit');
    receiver = 1 - from;
    swingAt[from] = a.time;
    rallies++;
  }
  function point(winner) {
    score[winner]++;
    status();
    lastPoint = duo ? names[winner] + ' 득점' : winner ? '상대 득점' : '내 득점';
    flight = null;
    if (score[winner] >= 4 && score[winner] - score[1 - winner] >= 2) {
      // The result jingle speaks for the last point.
      a.finish(names[winner] + ' 승리 · ' + score.join(' : '));
      return;
    }
    if (winner) {
      a.sfx('miss', { gain: .7 });
      a.shake(3, .16);
    } else {
      a.sfx('cheer', { gain: .5 });
      a.seq('spark', 3, { step: .07, rise: 4, gain: .6, delay: .08 });
      const sky = court(0, 1.12);
      a.burst(300, sky.y, { color: ['#ffe3a4', '#eaf644', '#fff8dd'], count: 14, speed: 160, life: .5 });
    }
    wait = .9;
    a.status(lastPoint + ' · 다음 서브');
  }
  function start() {
    if (active) return;
    active = true;
    // Disabled as well as hidden, so it never reads as an enabled key once play has begun.
    serveKey.hidden = serveKey.disabled = true;
    a.status('공이 라켓 옆에 올 때 왼쪽 또는 오른쪽 스윙');
  }
  const serveKey = a.button('서브 · 시작', start);
  let direction = 1;
  function servingPlayer() {
    const n = score[0] + score[1];
    return n < 12 ? Math.floor((n + 1) / 2) % 2 : (n + 1) % 2;
  }
  function swing(side) {
    start(); direction = side; swingAt[0] = a.time;
    if (!flight && wait <= 0 && servingPlayer() === 0) send(0,side*.7,lob);
  }
  // The far player's swing (2P): its side follows the ball; it also serves.
  function swingFar() {
    start(); swingAt[1] = a.time;
    if (!flight && wait <= 0 && servingPlayer() === 1) send(1, (score[0] + score[1]) % 2 ? -.7 : .7, farLob);
  }
  // Where the ball is across the court now (or where it will be served from).
  const ballX = () => (flight ? flight.x + (flight.to - flight.x) * Math.min(1, flight.age / flight.duration) : players[0] + .1);
  // Two phones (ww-live.mjs): the same two strokes for both players, the side follows the ball as with a tap.
  if (duo && a.live)
    a.live.keys = () => [['스윙', false], ['로브 스윙', true]].map(([label, high]) => ({ label, tap(side) {
      if (side) { farLob = high; swingFar(); }
      else { pick(high); swing(ballX() >= players[0] ? 1 : -1); }
    } }));
  if (duo) {
    const near = (p) => p.y > court(0, .5).y;
    a.split({
      down(side, p) { start(); if (side) farTo = clamp((p.x - 300) / (court(1, 1).x - 300), -1.05, 1.05); else steer(p); },
      move(side, p) { if (side) farTo = clamp((p.x - 300) / (court(1, 1).x - 300), -1.05, 1.05); else steer(p); },
      up(side, p, from) {
        if (Math.hypot(p.x - from.x, p.y - from.y) >= 9) return;
        if (side) swingFar();
        else swing(ballX() >= players[0] ? 1 : -1);
      },
    }, true);
  }
  a.button('왼쪽 스윙',()=>swing(-1));
  a.button('오른쪽 스윙',()=>swing(1));
  // Drive | lob as one two-way control: both choices show, the one in use is lit.
  const kinds = [['드라이브', false], ['로브', true]].map(([name, high]) => {
    const key = a.button(name, () => pick(high));
    key.classList.add('seg');
    return key;
  });
  const seg = document.createElement('div');
  seg.className = 'tennis-seg';
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', '샷 종류');
  kinds[0].before(seg);
  seg.append(...kinds);
  function pick(high) {
    if (lob !== high) a.sfx('tick', { pitch: high ? 4 : 0 });
    lob = high;
    kinds.forEach((k, i) => k.setAttribute('aria-pressed', String(!!i === lob)));
  }
  pick(false);
  // Keep the ball visible on a small upright phone while the thumb moves below the court.
  const pad = document.createElement('label');
  pad.className = 'tennis-steer';
  pad.textContent = '선수 이동';
  const slider = document.createElement('input');
  slider.type = 'range'; slider.min = '-105'; slider.max = '105'; slider.value = '0';
  slider.addEventListener('input', () => { start(); targetDepth = 0; destination = Number(slider.value)/100; });
  pad.append(slider);
  a.canvas.after(pad);
  function steer(p) {
    destination = clamp((p.x - 300) / 236, -1.05, 1.05);
    targetDepth = p.y < court(0,.16).y ? .32 : 0;
    slider.value = String(Math.round(destination*100));
  }
  function sample(t) {
    const f = flight, q = t / .71;
    const h = t < .71 ? 17 * (1 - q) + (f.high ? 119 : 66) * 4 * q * (1 - q)
      : 28 * Math.sin(Math.PI * Math.min(1, (t - .71) / .44));
    return court(f.x + (f.to - f.x) * t, f.z + (f.endZ-f.z) * t, h);
  }
  function player(g, i) {
    const p = court(players[i], i ? 1.04 : nearDepth-.025);
    const t = clamp((a.time - swingAt[i]) / .34, 0, 1);
    figure(g, p.x - 11 * p.scale * cam.size, p.y, p.scale * 1.32 * cam.size, i,
      (i ? 1 : direction) * (-.45 + 2.2 * Math.sin(Math.PI * t)), 'racket', i ? 'front' : 'back');
  }
  function net(g) {
    const left = court(-1.14, .5), right = court(1.14, .5);
    const y = left.y, k = cam.size;
    // Painted shadow anchors the net to the court without changing the hit plane.
    g.fillStyle='#1020163a';g.beginPath();g.moveTo(left.x,y);g.lineTo(right.x,y);
    g.lineTo(right.x+6*k,y+6*k);g.lineTo(left.x+6*k,y+6*k);g.fill();
    g.fillStyle = '#1b302c78';
    g.fillRect(left.x, y - 13 * k, right.x - left.x, 13 * k);
    for (let x = left.x; x < right.x; x += 5) line(g, x, y, x, y - 13 * k, '#dae2d477', .6);
    for (const h of [3, 7, 11]) line(g, left.x, y-h*k, right.x, y-h*k, '#dae2d488', .7);
    line(g, left.x, y-14*k, right.x, y-14*k, '#fff6dd', 2.4);
    for (const x of [left.x, right.x]) line(g, x, y+1, x, y-17*k, '#234a43', 3);
  }
  status();
  a.status('좌우로 이동하고 공이 오는 쪽 스윙을 누르세요');
  return {
    down(p) { start(); if (!duo) steer(p); }, move(p) { if (!duo) steer(p); }, tap(p) { start(); if (!duo) steer(p); },
    step(dt) {
      view();
      const move = (x, target, speed) => x + clamp(target-x, -speed*dt, speed*dt);
      if (nearDepth !== targetDepth) {
        const lane = (destination >= 0 ? 1 : -1) * .45;
        players[0] = move(players[0],lane,3.2);
        if (players[0] === lane) nearDepth = move(nearDepth,targetDepth,1.5);
      } else players[0] = move(players[0], destination, 3.2);
      if (duo) players[1] = move(players[1], farTo, 3.2);
      if (!active) return;
      if (!flight) {
        wait -= dt;
        if (wait <= 0) {
          rallies = 0;
          const n = score[0] + score[1];
          const server = servingPlayer();
          receiver = server;
          if (server === 0) { a.status(a.live && duo ? names[0] + ' · 폰의 스윙을 눌러 서브' : duo ? '1P · 스윙을 누르거나 아래쪽을 짧게 눌러 서브' : '스윙을 눌러 서브하세요'); return; }
          if (duo) { a.status(a.live ? names[1] + ' · 폰의 스윙을 눌러 서브' : '2P · 위쪽을 짧게 눌러 서브'); return; }
          send(server, (n % 2 ? -.7 : .7));
          a.status('공의 그림자가 닿는 쪽으로 이동하세요');
        }
        return;
      }
      const f = flight;
      const prev = f.age / f.duration;
      f.age += dt;
      const t = f.age / f.duration;
      if (!duo && receiver === 1 && t > react)
        players[1] = move(players[1], f.to + .13 * Math.sin(a.time*3), rivalSpeed);
      if (prev < .71 && t >= .71) {
        bounce = sample(.71);
        bounceAt = a.time;
        // The far court is further from the listener.
        a.sfx('bounce', { gain: f.from ? .9 : .65 });
        a.burst(bounce.x, bounce.y, { color: '#e9c9a0', count: 5, speed: 40, life: .3, size: 1.6, angle: -Math.PI / 2, spread: 2.2 });
      }
      if (t >= 1.15) {
        bounce=sample(1.15); bounceAt=a.time;
        a.sfx('bounce',{gain:.5});
        return point(f.from);
      }
      const contact = receiver === 0 ? 1-nearDepth : 1;
      if (t<contact-.045 || t>contact+.065) return;
      const offset = f.x+(f.to-f.x)*t-players[receiver];
      if (receiver===0 && (a.time-swingAt[0]>.26 || offset*direction<-.09)) return;
      if (receiver===1 && duo && a.time-swingAt[1]>.26) return;
      if (Math.abs(offset)>.255) return;
      let away = reach * Math.sin(rallies * 2.26 + score[0] * .9);
      if ((level === 'hard' || level === 'hell') && Math.abs(away - players[0]) < .6) away = players[0] > 0 ? -Math.abs(away) - .3 : Math.abs(away) + .3;
      const target = receiver ? clamp(duo ? offset * 4.4 - players[1] * .42 : away, -.98, .98) :
        clamp(offset * 4.4 - players[0] * .42, -.98, .98);
      send(receiver, target, receiver === 0 ? lob : duo && farLob);
    },
    draw(g) {
      view();
      const deep = a.H?.() || 360;
      still(a, g, 'court' + deep, (q) => {
        const quad = (pts, fill) => {
          q.beginPath();
          pts.forEach(([x, z], i) => {
            const p = court(x, z);
            if (i) q.lineTo(p.x, p.y);
            else q.moveTo(p.x, p.y);
          });
          q.closePath();
          q.fillStyle = fill;
          q.fill();
        };
        // clay surround, the lawn and its mown bands by code; the court artwork over them
        q.fillStyle = '#a76442'; q.fillRect(0, 0, 600, deep);
        texture(q, 'sand', 0, 0, 600, deep, .8);
        quad([[-1.5, -.07], [1.5, -.07], [1.5, 1.1], [-1.5, 1.1]], '#35704d');
        quad([[-1.13, 0], [1.13, 0], [1.13, 1], [-1.13, 1]], '#3f8559');
        for (let i = 0; i < 8; i += 2) quad([[-1.13, i / 8], [1.13, i / 8], [1.13, (i + 1) / 8], [-1.13, (i + 1) / 8]], '#ffffff12');
        texture(q, 'grass', 0, 0, 600, deep, .8);
        // the tall court shows the middle of the picture, scaled to its height
        const ok = deep > 360 ? material(q, 'sport-court', 1, 300 - deep * 5 / 6, 0, deep * 5 / 3, deep)
          : material(q, 'sport-court', 1);
        for (const x of [-1.13, -1, 1, 1.13]) courtLine(q, x, 0, x, 1, '#fdf1d9', 1.8);
        for (const z of [0, 1]) courtLine(q, -1.13, z, 1.13, z, '#fff4df', 2);
        for (const z of [.22, .78]) courtLine(q, -1, z, 1, z, '#fff4df', 1.6);
        courtLine(q, 0, .22, 0, .78, '#fff4df', 1.5);
        // The players' rails were heavy dark lines just off the service lines, so the court read as
        // two overlapping sets of lines. Drawn as a faint track they stay a guide, not a second court.
        for (const [back,front] of [[0,.32],[1,.68]]) {
          for (const z of [back,front]) courtLine(q,-1.05,z,1.05,z,'#253a3238',2);
          for (const x of [-.45,.45]) courtLine(q,x,back,x,front,'#253a3238',2);
        }
        vignette(q, 0, 0, 600, deep, .6);
        return ok;
      }, 0, 0, 600, deep);
      player(g, 1);
      let pos, floor, depth;
      if (flight) {
        const f = flight, t = Math.min(1.15, f.age / f.duration);
        depth = f.z + (f.endZ-f.z) * t;
        if(receiver===0&&!duo&&t>1-nearDepth-.24&&t<=1-nearDepth+.065){
          const dx=f.x+(f.to-f.x)*t-players[0];
          const ready=Math.abs(dx)<=.255;
          a.tag(g,(dx<0?'← ':'→ ')+(ready?'스윙':'이동'),300,court(0,1.12).y,17,'#fff9dd',ready?'#125643ed':'#603718ed');
        }
        floor = court(f.x + (f.to - f.x) * t, depth);
        pos = sample(t);
        oval(g, floor.x+2, floor.y+1, 7*floor.scale, 2.5*floor.scale, '#36232077');
      }
      const age = a.time - bounceAt;
      if (age < .25) oval(g, bounce.x, bounce.y, 7+age*24, 2, '#fce0a9aa');
      const paintBall = () => globalThis.tableCast?.(g,'tennis',pos.x,pos.y,(4.3+2*pos.scale)*cam.size,'#eaf644') || disc(g, ball(pos.x, pos.y, (4.3+2*pos.scale) * cam.size, '#eaf644'));
      if (pos && depth > .5) paintBall();
      net(g);
      player(g, 0);
      if (pos && depth <= .5) paintBall();
      if (!flight && !a.over()) {
        const server = servingPlayer();
        const at = court(players[server]+.14,server ? 1 : nearDepth,12);
        if(!globalThis.tableCast?.(g,'tennis',at.x,at.y,5*at.scale*cam.size,'#eaf644'))disc(g,ball(at.x,at.y,5*at.scale*cam.size,'#eaf644'));
        if (active) a.tag(g,wait>0 ? lastPoint : '서브',300,court(0,1.12).y,18);
      }
    },
  };
}

const basesXY = [[300, 294], [464, 200], [300, 152], [135, 200]];
// The ballpark by code, painted once: mown outfield, the dirt diamond and its base paths, mound,
// plate and foul lines; the park artwork covers it once it has loaded.
function park(q) {
  const [home, first, second, third] = basesXY,
    path = (pts, fill, stroke, width) => {
      q.beginPath();
      pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
      q.closePath();
      if (fill) { q.fillStyle = fill; q.fill(); }
      if (stroke) { q.strokeStyle = stroke; q.lineWidth = width; q.stroke(); }
    },
    grow = (k) => basesXY.map(([x, y]) => [300 + (x - 300) * k, 221 + (y - 221) * k]),
    round = (x, y, rx, ry, fill) => {
      q.fillStyle = fill;
      q.beginPath();
      q.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      q.fill();
    };
  q.fillStyle = '#3f7a4c'; q.fillRect(0, 0, 600, 360);
  // mowing rings around the plate
  for (let r = 60; r < 520; r += 80) {
    q.strokeStyle = '#ffffff0d';
    q.lineWidth = 40;
    q.beginPath();
    q.ellipse(home[0], home[1], r, r * .62, 0, 0, Math.PI * 2);
    q.stroke();
  }
  texture(q, 'grass', 0, 0, 600, 360);
  // the wall and the warning track
  q.fillStyle = '#1f3a2c'; q.fillRect(0, 0, 600, 26);
  q.fillStyle = '#b08a5c88'; q.fillRect(0, 26, 600, 9);
  // foul lines run from the plate through first and third
  for (const [x, y] of [first, third])
    path([home, [home[0] + (x - home[0]) * 3, home[1] + (y - home[1]) * 3]], null, '#f4efe0cc', 2);
  path(grow(1.2), '#b98a5a');
  path(grow(.76), '#4a8a56');
  path(basesXY, null, '#f4efe0aa', 1.6);
  round(home[0], home[1], 36, 15, '#b98a5a');
  round(300, 209, 17, 8, '#b98a5a');
  round(300, 208, 5, 1.6, '#f4efe0');
  texture(q, 'sand', 100, 120, 400, 200, .35);
  for (const [x, y] of [first, second, third]) path([[x, y - 4], [x + 7, y], [x, y + 4], [x - 7, y]], '#fbf6e6', '#0000003a', .8);
  path([[home[0] - 6, home[1] - 3], [home[0] + 6, home[1] - 3], [home[0] + 6, home[1]], [home[0], home[1] + 4], [home[0] - 6, home[1]]], '#fbf6e6', '#0000003a', .8);
  const ok = material(q, 'sport-park', 1);
  vignette(q, 0, 0, 600, 360, .6);
  return ok;
}
export function pitchPosition(pitch,bend){
  return {x:306-6*pitch+bend*pitch*pitch,y:209+85*pitch,height:16*(1-Math.min(pitch,1))+10*Math.sin(Math.min(1,pitch)*Math.PI)+8};
}
export function baseballField(g, a, bases, pitch, contactAt, play, batting, bend, batterX, stance) {
  still(a, g, 'park', park);
  const home = basesXY[0], mound = [300, 209];
  for(const [x,y] of basesXY.slice(1,4)){
    g.save();g.translate(x,y);g.scale(1,.58);g.rotate(Math.PI/4);
    g.fillStyle='#683f24';g.fillRect(-3,-3,10,10);
    g.fillStyle='#fff0d5';g.fillRect(-5,-5,10,10);
    g.fillStyle='#c9ae81';g.fillRect(-5,4,10,1);g.restore()
  }
  const elapsed = a.time - contactAt;
  for (const [x,y] of [[192,170],[400,172],[286,118],[118,134],[486,138]])
    figure(g, x, y, .53, 1-batting);
  figure(g, mound[0], mound[1], .73, 1-batting, pitch >= 0 ? -.9 + Math.min(pitch*6,1)*2 : 0);
  const progress = play ? clamp((a.time-play.start)/play.duration,0,1) : 0;
  if (play && progress < 1) {
    play.runners.forEach((on, i) => {
      if (!on) return;
      const distance = Math.min(4-i, play.steps);
      const travel = Math.min(distance, progress * play.steps);
      if (i + travel >= 4) return;
      const j = Math.floor(i + travel), k = i + travel - j;
      const p = basesXY[j], q = basesXY[(j+1)%4];
      figure(g, p[0]+(q[0]-p[0])*k, p[1]+(q[1]-p[1])*k, .72, batting);
    });
  } else bases.forEach((on,i) => { if(on) figure(g, ...basesXY[i+1], .72, batting); });
  const near = pitch >= 0 ? clamp(1-Math.abs(pitch-1)/.23,0,1) : 0;
  oval(g, home[0],home[1],17+4*near,5,near>.4?'#ffe38fc9':'#ffefcb66');
  g.save(); g.translate(home[0]+batterX,0); g.scale(-stance,1);
  figure(g, -21, home[1]+2, 1.05, batting, -1.42 + 2.85 * (elapsed < .34 ? Math.sin(Math.PI*elapsed/.34) : 0), 'bat', 'back');
  g.restore();
  let x,y,height,size;
  if (play && progress < 1) {
    x = home[0] + (play.x-home[0])*progress;
    y = home[1] + (play.y-home[1])*progress;
    height = Math.sin(progress*Math.PI) * (27+play.steps*13);
    size = 6-2*progress;
  } else if (pitch >= 0) {
    ({x,y,height}=pitchPosition(pitch,bend));
    size = 4+2.9*pitch;
  } else return;
  oval(g,x+2,y+1,size+1,2.5,'#192f2f77');
  if (!globalThis.tableCast?.(g,'baseball',x,y-height,size,'#f9eac9') && !miniature(g,'baseball',x,y-height,size*2.4,size*2.4)) disc(g,ball(x,y-height,size,'#f9eac9'));
}
