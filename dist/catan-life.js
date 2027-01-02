"use strict";
// The small life on the shared island of a TV table: sheep that wander, corn that sways, people at work and people out
// walking by their houses. It lies over the map in a layer of its own. Every figure is one small picture that is painted
// once and then only moved, so the map is never painted again and only the graphics card is busy.
const CatanLife = (() => {
  const KEY = "catan-life", items = new Map();
  let layer = null, on = true, mood = "calm", stirred = new Set();
  try { on = localStorage.getItem(KEY) !== "off"; } catch { /* a private window */ }
  const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

  // ---- Pictures. Each draws in its own small units; the feet stand on the lower edge. ----
  const line = (x, color, width, ...points) => { x.strokeStyle = color; x.lineWidth = width; x.beginPath(); points.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); };
  const spot = (x, color, cx, cy, rx, ry = rx) => { x.fillStyle = color; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
  const INK = "#20140b";
  function body(x, cx, foot, coat, hat) {
    for (const [dark, more] of [[true, 1.3], [false, 0]]) {
      line(x, dark ? INK : "#4a3524", 1.7 + more, [cx - 1.3, foot - 4.6], [cx - 1.6, foot - .9]);
      line(x, dark ? INK : "#4a3524", 1.7 + more, [cx + 1.3, foot - 4.6], [cx + 1.6, foot - .9]);
      line(x, dark ? INK : coat, 4.2 + more, [cx, foot - 8.2], [cx, foot - 5.4]);
      spot(x, dark ? INK : "#f0c79a", cx, foot - 12, 2.3 + more / 2);
    }
    x.fillStyle = hat; x.beginPath(); x.arc(cx, foot - 12.5, 2.4, Math.PI, 0); x.fill();
  }
  const art = {
    sheep: { w: 15, h: 11, draw(x) {
      for (const lx of [4.5, 6.4, 9, 10.8]) line(x, INK, 1.3, [lx, 7], [lx, 10.3]);
      for (const [c, m] of [[INK, .8], ["#fffaf0", 0]]) for (const [a, b, r] of [[4.3, 5, 2.5], [7.4, 4, 2.9], [10, 5, 2.5], [7.3, 6.2, 2.7]]) spot(x, c, a, b, r + m);
      spot(x, "#2c231d", 12.8, 4.5, 1.8, 2.1); spot(x, "#fff", 13.2, 4, .45);
    } },
    corn: { w: 15, h: 15, draw(x) {
      // A tight sheaf of thin ears, the outer ones bending over.
      [[1.6, 6.4, -.5], [3.5, 4, -.3], [5.5, 2.9, -.12], [7.5, 2.4, 0], [9.5, 2.9, .12], [11.5, 4, .3], [13.4, 6.4, .5]].forEach(([a, b, turn], i) => {
        const foot = [6 + i * .5, 14.6], ear = (color, rx, ry) => { x.fillStyle = color; x.beginPath(); x.ellipse(a, b, rx, ry, turn, 0, 7); x.fill(); };
        line(x, "#7a5512", 1, foot, [a, b + 2]); line(x, i % 2 ? "#c9a02e" : "#8fa63a", .6, foot, [a, b + 2]);
        ear("#6b470c", 1.15, 2.9); ear(i % 2 ? "#ffdf70" : "#f3bf3c", .7, 2.3);
        line(x, "#a8741a", .35, [a - .6, b - .6], [a + .6, b - .1]); line(x, "#a8741a", .35, [a - .6, b + .7], [a + .6, b + 1.2]);
      });
    } },
    // People at work stand to the left of what they work on; the tool is a picture of its own that swings.
    woodcutter: { w: 20, h: 16, draw(x) {
      spot(x, INK, 15.4, 13, 3.6, 2.6); x.fillStyle = "#7a4a22"; x.fillRect(12.5, 11, 5.8, 3.2); spot(x, "#e3b878", 15.4, 11, 2.9, 1.4); spot(x, "#a8713a", 15.4, 11, 1.3, .6);
      body(x, 5.4, 15.5, "#c8392b", "#3c2413");
    } },
    miner: { w: 20, h: 16, draw(x) {
      x.fillStyle = INK; x.beginPath(); x.moveTo(11, 15.4); x.lineTo(12.3, 10); x.lineTo(15.6, 8.4); x.lineTo(19.6, 15.4); x.fill();
      x.fillStyle = "#98a4b3"; x.beginPath(); x.moveTo(12, 14.7); x.lineTo(13, 10.6); x.lineTo(15.3, 9.5); x.lineTo(18.4, 14.7); x.fill();
      spot(x, "#dbe8f5", 14.5, 11.6, .9); body(x, 5.4, 15.5, "#3f6ea8", "#f2c230");
    } },
    digger: { w: 20, h: 16, draw(x) {
      spot(x, INK, 15.4, 14, 4.3, 2.8); spot(x, "#c65a30", 15.4, 13.9, 3.5, 2.1); spot(x, "#ec8d5c", 14.7, 13, 1.7, .8);
      body(x, 5.4, 15.5, "#e8d9b5", "#8a5a2c");
    } },
    // Out at sea.
    fish: { w: 13, h: 8, draw(x) {
      x.fillStyle = "#12323c"; x.beginPath(); x.ellipse(7.4, 4, 5, 2.7, 0, 0, 7); x.moveTo(3.6, 4); x.lineTo(.2, .8); x.lineTo(1, 4); x.lineTo(.2, 7.2); x.fill();
      spot(x, "#8fb9c4", 7.5, 4.3, 4.2, 1.9); spot(x, "#e6f4f2", 7.8, 5.1, 3.1, .9); line(x, "#8fb9c4", 1, [3, 4], [1, 2]); line(x, "#8fb9c4", 1, [3, 4], [1, 6]); spot(x, "#0d2027", 10.3, 3.6, .55);
    } },
    dolphin: { w: 24, h: 13, draw(x) {
      const shape = (c, m) => { x.fillStyle = c; x.strokeStyle = c; x.lineWidth = m; x.beginPath(); x.moveTo(1.6, 10.6); x.quadraticCurveTo(5, 7.6, 7.2, 6); x.quadraticCurveTo(12, 1.8, 18.6, 4.6); x.quadraticCurveTo(20.4, 5.6, 22.4, 7); x.quadraticCurveTo(20, 7.9, 18, 8); x.quadraticCurveTo(12, 9.6, 7.4, 8.2); x.quadraticCurveTo(4.6, 9.4, 3.6, 12); x.closePath(); x.fill(); if (m) x.stroke(); x.beginPath(); x.moveTo(10.4, 4); x.lineTo(10, .9); x.lineTo(14, 3.3); x.fill(); if (m) x.stroke(); };
      shape("#12303d", 1.3); shape("#5f8da3", 0); x.fillStyle = "#d3e6ea"; x.beginPath(); x.moveTo(20.8, 7.1); x.quadraticCurveTo(14, 8.6, 9, 7.6); x.quadraticCurveTo(14, 6.3, 20.8, 7.1); x.fill(); spot(x, "#0c1d25", 18.3, 5.8, .55);
      line(x, "#47748a", 1.5, [13.4, 7.6], [12, 10.4]);
    } },
    gull: { w: 22, h: 10, draw(x) {
      for (const [c, w] of [["#33474d", 3.1], ["#ffffff", 1.9]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(1.5, 3.6); x.quadraticCurveTo(6.5, 1, 11, 6.2); x.quadraticCurveTo(15.5, 1, 20.5, 3.6); x.stroke(); }
      spot(x, "#33474d", 11, 6.8, 2.1, 2.5); spot(x, "#fff", 11, 6.7, 1.5, 1.9); spot(x, "#f0a63a", 11, 9, .7, .6);
      line(x, "#5d6f74", 1.5, [1.5, 3.6], [3.4, 2.8]); line(x, "#5d6f74", 1.5, [20.5, 3.6], [18.6, 2.8]);
    } },
    // Guests of a land that has grown: an animal of its own, and lights in the evening of the richest.
    deer: { w: 15, h: 15, draw(x) {
      for (const [c, m] of [[INK, 1.3], ["#b06a34", 0]]) { for (const lx of [3.6, 5.2, 9, 10.4]) line(x, c, 1.1 + m, [lx, 9], [lx, 14.2 - (m ? 0 : .5)]); line(x, c, 4 + m, [4, 8.2], [9.6, 8]); line(x, c, 2.1 + m, [10, 7.4], [11.8, 4.2]); line(x, c, 2 + m, [11.8, 4.2], [13.4, 4.8]); }
      line(x, INK, .9, [11.4, 3], [10.2, .8], [9.2, 1.4]); line(x, INK, .9, [12, 3], [13, .8], [14, 1.4]); spot(x, "#fff3dd", 2.2, 7.4, 1); for (const [a, b] of [[5, 7.4], [7, 8.6], [8.6, 7.2]]) spot(x, "#f4d9b0", a, b, .45); spot(x, "#0d0805", 12.3, 4, .45);
    } },
    fox: { w: 16, h: 10, draw(x) {
      for (const [c, m] of [[INK, 1.3], ["#e5772a", 0]]) { for (const lx of [6, 7.6, 10.4, 11.8]) line(x, c, 1 + m, [lx, 6.4], [lx, 9.2 - (m ? 0 : .4)]); line(x, c, 3.2 + m, [6.4, 5.6], [11, 5.4]); line(x, c, 2.8 + m, [1.8, 3.4], [5.6, 5.2]); spot(x, c, 12.8, 3.8, 2.1 + m / 2, 1.7 + m / 2); line(x, c, 1.1 + m, [12, 2.6], [11.8, .9]); line(x, c, 1.1 + m, [13.6, 2.6], [13.9, .9]); }
      spot(x, "#fff6e6", 1.6, 3.3, 1); spot(x, "#fff6e6", 13.8, 4.5, 1, .7); spot(x, "#0d0805", 13.2, 3.5, .4);
    } },
    dog: { w: 15, h: 10, draw(x) {
      for (const [c, m] of [[INK, 1.3], ["#f5f0e6", 0]]) { for (const lx of [4, 5.6, 9, 10.4]) line(x, c, 1.1 + m, [lx, 6], [lx, 9.2 - (m ? 0 : .4)]); line(x, c, 3.4 + m, [4.4, 5.2], [9.8, 5]); line(x, c, 1.2 + m, [3, 4.4], [1.4, 1.8]); spot(x, c, 11.9, 3.4, 2 + m / 2); }
      spot(x, "#26201c", 6.6, 4.4, 2.1, 1.3); spot(x, "#26201c", 11, 2.6, .9, 1.5); spot(x, "#0d0805", 13.4, 3.6, .5); spot(x, "#0d0805", 12.3, 3, .35);
    } },
    hen: { w: 10, h: 10, draw(x) {
      line(x, "#d98a1e", .9, [4.4, 7.6], [4.4, 9.4]); line(x, "#d98a1e", .9, [5.8, 7.6], [5.8, 9.4]);
      for (const [c, m] of [[INK, .7], ["#fffaf0", 0]]) { spot(x, c, 4.8, 5.8, 2.9 + m, 2.3 + m); spot(x, c, 7.3, 3.2, 1.5 + m); line(x, c, 1.5 + m * 2, [2.6, 5], [1.2, 2.8]); }
      spot(x, "#d3341f", 7.2, 1.6, .9, .6); spot(x, "#f0a62a", 9, 3.4, .7, .45); spot(x, "#0d0805", 7.7, 3, .32); line(x, "#d8c7a4", .6, [3.8, 5.6], [6, 6.4]);
    } },
    goat: { w: 14, h: 12, draw(x) {
      for (const [c, m] of [[INK, 1.3], ["#eceff3", 0]]) { for (const lx of [3.8, 5.4, 8.6, 10]) line(x, c, 1.2 + m, [lx, 7.4], [lx, 11.2 - (m ? 0 : .5)]); line(x, c, 4 + m, [4.2, 6.4], [9.2, 6.2]); spot(x, c, 11, 4.2, 1.8 + m / 2, 1.6 + m / 2); line(x, c, .9 + m, [11.6, 5.6], [11.4, 7.2]); }
      line(x, INK, 1.5, [10.6, 2.8], [9.4, 1], [7.8, .9]); line(x, "#8b7a5f", .7, [10.6, 2.8], [9.4, 1], [7.8, .9]); spot(x, "#0d0805", 11.5, 3.9, .4);
    } },
    crate: { w: 9, h: 7.4, draw(x, tint) { x.fillStyle = INK; x.fillRect(0, 0, 9, 7.4); x.fillStyle = tint; x.fillRect(.9, .9, 7.2, 5.6); x.fillStyle = "#ffffff59"; x.fillRect(.9, .9, 7.2, 1.5); line(x, "#3a2312aa", .8, [1, 4], [8, 4]); line(x, "#3a2312aa", .8, [4.5, 1], [4.5, 6.4]); } },
    haze: { w: 30, h: 17, draw(x) {
      for (let i = 0; i < 7; i++) { const g = x.createLinearGradient(0, 0, 0, 17), cx = 3 + i * 4; g.addColorStop(0, "#fff7e000"); g.addColorStop(.5, i % 2 ? "#fffbeed0" : "#ffe3b0a8"); g.addColorStop(1, "#fff7e000"); x.strokeStyle = g; x.lineWidth = 2.5; x.beginPath(); for (let y = 0; y <= 17; y++) x.lineTo(cx + Math.sin(y * .75 + i * 1.3) * 1.5, y); x.stroke(); }
    } },
    weed: { w: 11, h: 11, draw(x) { spot(x, "#3b291955", 5.5, 5.5, 4.6); for (let i = 0; i < 9; i++) { x.strokeStyle = i % 3 ? "#8a6a42" : "#4b341f"; x.lineWidth = .75; x.beginPath(); x.ellipse(5.5, 5.5, 4.7, 1.2 + (i % 4) * 1, i * .7, 0, 6.3); x.stroke(); } } },
    sparks: { w: 62, h: 34, draw(x) { [[6, 20], [17, 7], [27, 25], [38, 5], [47, 22], [57, 11]].forEach(([a, b], i) => { spot(x, "#ffcf4a40", a, b, 3.6); spot(x, "#ffe98a90", a, b, 1.9); spot(x, i % 2 ? "#fffbe0" : "#fff2a0", a, b, 1); }); } },
    axe: { w: 12, h: 8, draw(x) { line(x, INK, 2.3, [1.2, 5], [10, 5]); line(x, "#c08a4c", 1.2, [1.2, 5], [10, 5]); x.fillStyle = INK; x.fillRect(7.6, 3.2, 4, 4.6); x.fillStyle = "#e4ebee"; x.fillRect(8.2, 3.8, 2.8, 3.4); } },
    pick: { w: 12, h: 8, draw(x) { line(x, INK, 2.3, [1.2, 4], [9.6, 4]); line(x, "#c08a4c", 1.2, [1.2, 4], [9.6, 4]); line(x, INK, 2.5, [8.6, .8], [10.2, 4], [8.6, 7.2]); line(x, "#e4ebee", 1.3, [8.6, 1], [10.2, 4], [8.6, 7]); } },
    spade: { w: 12, h: 8, draw(x) { line(x, INK, 2.3, [1.2, 4], [8, 4]); line(x, "#c08a4c", 1.2, [1.2, 4], [8, 4]); spot(x, INK, 9.4, 4, 2.4, 1.9); spot(x, "#c9d3d8", 9.4, 4, 1.8, 1.3); } },
  };
  function picture(name, unit, coat) {
    const a = art[name] || { w: 9, h: 16, draw(x) { line(x, INK, 2.6, [2.4, 7.6], [1.6, 10.4]); line(x, INK, 2.6, [6.6, 7.6], [7.4, 10.4]); line(x, "#f0c79a", 1.4, [2.4, 7.6], [1.6, 10.4]); line(x, "#f0c79a", 1.4, [6.6, 7.6], [7.4, 10.4]); body(x, 4.5, 15.5, coat, "#5b3619"); } };
    const sharp = Math.min(3, devicePixelRatio || 1) * unit, c = Object.assign(document.createElement("canvas"), { width: Math.ceil(a.w * sharp), height: Math.ceil(a.h * sharp) }), x = c.getContext("2d");
    x.scale(sharp, sharp); x.lineCap = x.lineJoin = "round";
    a.draw(x, coat);
    c.style.width = a.w * unit + "px"; c.style.height = a.h * unit + "px";
    return { c, w: a.w * unit, h: a.h * unit };
  }

  // A set of pictures may bring a figure of its own: eight steps of its movement side by side (life-<name>.webp), each
  // square, the feet on the lower edge. tall: how many units of the map one square measures; ms: the eight steps together.
  function film(name, unit, tall, ms) {
    const src = CatanLook.picture("life-" + name);
    if (!src) return null;
    const c = document.createElement("div"), i = document.createElement("img"), side = tall * unit;
    c.className = "film"; c.style.width = c.style.height = side + "px"; i.alt = ""; i.src = src; c.append(i);
    return { c, w: side, h: side, steps: { c: i, motion: i.animate([{ transform: "translateX(0)" }, { transform: "translateX(-100%)" }], { duration: ms, iterations: Infinity, easing: "steps(8)" }) } };
  }

  // ---- Movements ----
  // at: where the feet stand, in pixels of the layer.
  function place({ c, w, h }, at, frames, duration, phase, origin) {
    const put = (dx, dy, more = "") => "translate(" + (at.x - w / 2 + dx) + "px," + (at.y - h + dy) + "px)" + more;
    if (origin) c.style.transformOrigin = origin;
    c.style.transform = put(0, 0);
    layer.append(c);
    if (!frames) return { c };
    const motion = c.animate(frames(put), { duration, iterations: Infinity });
    motion.currentTime = phase * duration;
    return { c, motion };
  }
  const graze = (u) => (put) => [
    { transform: put(-7 * u, 0, " scaleX(1)") }, { transform: put(-7 * u, 0, " scaleX(1)"), offset: .16 }, { transform: put(-2 * u, -1.6 * u, " scaleX(1)"), offset: .24 }, { transform: put(2 * u, .4 * u, " scaleX(1)"), offset: .31 }, { transform: put(4.5 * u, -1.4 * u, " scaleX(1)"), offset: .37 },
    { transform: put(7 * u, 1 * u, " scaleX(1)"), offset: .44 }, { transform: put(7 * u, 1 * u, " scaleX(1)"), offset: .6 }, { transform: put(7 * u, 1 * u, " scaleX(-1)"), offset: .62 },
    { transform: put(3 * u, -1.2 * u, " scaleX(-1)"), offset: .71 }, { transform: put(0, .6 * u, " scaleX(-1)"), offset: .78 }, { transform: put(-4 * u, -1.3 * u, " scaleX(-1)"), offset: .86 }, { transform: put(-7 * u, 0, " scaleX(-1)"), offset: .96 }, { transform: put(-7 * u, 0, " scaleX(1)") },
  ];
  // Trots across its corner, looks about, and comes back; a hop for every step.
  const trot = (u, far, high) => (put) => {
    const frames = [[-far, 1, 0], [-far, 1, .2]];
    for (let i = 1; i <= 6; i++) frames.push([-far + far * i / 3, 1, .2 + i * .035, i % 2 ? -high : 0]);
    frames.push([far, 1, .68], [far, -1, .69]);
    for (let i = 1; i <= 6; i++) frames.push([far - far * i / 3, -1, .69 + i * .035, i % 2 ? -high : 0]);
    return [...frames, [-far, -1, .97], [-far, 1, 1]].map(([x, way, offset, y = 0]) => ({ transform: put(x * u, y * u, " scaleX(" + way + ")"), offset }));
  };
  const twinkle = (u) => (put) => [[0, 0, .2], [2, -4, 1], [-1, -7, .45], [-3, -3, 1], [0, 0, .2]].map(([x, y, opacity], i) => ({ transform: put(x * u, y * u), opacity, offset: i / 4, easing: "ease-in-out" }));
  // What a grown land brings: [figure, how large a painted one is, where it stands, how far it goes].
  const guests = { 0: ["deer", 19, [-27, 28], 6], 1: ["fox", 17, [-24, 29], 8], 2: ["dog", 16, [2, 36], 12], 3: ["hen", 13, [22, 32], 7], 4: ["goat", 17, [-24, 28], 6], 8: ["goat", 17, [-24, 28], 6] };
  function onGrown(t, k, at, u) {
    const level = islandRelief.wealth(t), g = guests[t.res], made = [];
    if (!g || level < 3) return made;
    const [name, tall, [x, y], far] = g, n = level > 5 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const f = film(name, u, tall, 900), e = f || picture(name, u);
      made.push(place(e, at(i ? -x * .8 : x, y - i * 2), trot(u, far * (i ? .7 : 1), 1.5), 9000 + chance(k * 5 + i * 31) * 5000, chance(k * 7 + i)), ...(f ? [f.steps] : []));
    }
    if (level > 7) made.push(place(picture("sparks", u), at(0, 20), twinkle(u), 5200 + chance(k) * 1600, chance(k * 9)));
    return made;
  }
  const sway = (put) => [-5, 7, 1, 9, -5].map((d, i) => ({ transform: put(0, 0, " rotate(" + d + "deg)"), offset: i / 4, easing: "ease-in-out" }));
  const swing = (put) => [[-28, 0], [-102, .42], [-106, .55], [24, .64], [18, .68], [-28, 1]].map(([d, offset]) => ({ transform: put(0, 0, " rotate(" + d + "deg)"), offset, easing: offset === .55 ? "ease-in" : "ease-in-out" }));
  const stroll = (u, side) => (put) => {
    const a = -17 * side * u, frames = [[a, 0, 0], [a, 0, .14]];
    for (let i = 1; i <= 8; i++) frames.push([a + (-2 * a * i) / 8, i % 2 ? -1.3 * u : 0, .14 + i * .04]);
    frames.push([-a, 0, .62]);
    for (let i = 1; i <= 8; i++) frames.push([-a + (2 * a * i) / 8, i % 2 ? -1.3 * u : 0, .62 + i * .04]);
    return [...frames, [a, 0, 1]].map(([x, y, offset]) => ({ transform: put(x, y), offset }));
  };
  const trade = { 0: ["woodcutter", "axe"], 1: ["digger", "spade"], 4: ["miner", "pick"], 8: ["miner", "pick"] };
  // The same place always moves the same way, and no two in step.
  const chance = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  function onTile(t, k, at, u) {
    const made = [], filmed = { 0: ["woodcutter", 22, 1500], 1: ["digger", 22, 1600], 2: ["sheep", 17, 1000], 3: ["corn", 18, 2400], 4: ["miner", 22, 1500], 8: ["miner", 22, 1500] }[t.res];
    const one = () => filmed && film(filmed[0], u, filmed[1], filmed[2]), first = one();
    if (first) {
      const spots = t.res === 2 ? [[-29, 6], [25, 25]] : t.res === 3 ? [[-30, 4], [31, 5], [-20, 34]] : [[32, 7]];
      spots.forEach(([x, y], i) => { const f = i ? one() : first; f.steps.motion.currentTime = chance(k + i * 7) * filmed[2]; made.push(place(f, at(x, y), t.res === 2 ? graze(u) : null, 11000 + chance(k + i * 50) * 4000, chance(k * 3 + i)), f.steps); });
      return made;
    }
    if (t.res === 2) [[-29, 5], [25, 24]].forEach(([x, y], i) => made.push(place(picture("sheep", u), at(x, y), graze(u), 11000 + chance(k + i * 50) * 4000, chance(k * 3 + i))));
    else if (t.res === 3) [[-30, 3], [31, 4], [-20, 33]].forEach(([x, y], i) => made.push(place(picture("corn", u), at(x, y), sway, 4200 + chance(k + i * 50) * 1200, chance(k * 3 + i), "50% 100%")));
    else if (trade[t.res]) {
      const [who, tool] = trade[t.res], foot = at(32, 6), man = picture(who, u), hand = picture(tool, u);
      made.push(place(man, foot), place(hand, { x: foot.x - 3.2 * u + hand.w / 2, y: foot.y - 7.4 * u + hand.h / 2 }, swing, 3600 + chance(k) * 900, chance(k * 3), "10% 50%"));
    }
    return made;
  }
  const onNode = (v, k, at, u, coat) => (v.level > 1 ? [1, -1] : [chance(k) > .5 ? 1 : -1]).flatMap((side, i) => {
    const f = film("walker-" + v.owner, u, 15, 900);
    return [place(f || picture("walker", u * .8, coat), at(0, 12 + i * 5), stroll(u, side), 9500 + chance(k + i * 50) * 3500, chance(k * 3 + i)), ...(f ? [f.steps] : [])];
  });

  // ---- On the roads: whoever has one walks it to its end and back, and who lives at a harbour carries goods to its ship. ----
  // The longest way over the owner's own roads from a corner, past nobody else's house. not: an edge it may not begin with.
  function way(s, k, owner, not = -1) {
    let best = [];
    const go = (n, seen, edges) => {
      if (edges.length > best.length) best = edges;
      if (edges.length > 4) return;
      s.edges.forEach((e, j) => {
        if (e.owner !== owner || e.ship || (!edges.length && j === not) || (e.a !== n && e.b !== n)) return;
        const m = e.a === n ? e.b : e.a;
        if (!seen.includes(m) && !(s.nodes[m].owner >= 0 && s.nodes[m].owner !== owner)) go(m, [...seen, m], [...edges, j]);
      });
    };
    go(k, [k], []);
    let at = k;
    return { first: best[0] ?? -1, nodes: [k, ...best.map((j) => (at = s.edges[j].a === at ? s.edges[j].b : s.edges[j].a))] };
  }
  // There and back at an even pace, with a rest at both ends. points: pixels of the layer, the feet.
  function travel(e, points, unit, k) {
    const way = [...points, ...points.slice(0, -1).reverse()], turn = points.length - 1, step = way.map((p, i) => (i ? Math.hypot(p.x - way[i - 1].x, p.y - way[i - 1].y) / unit / 11 : 0)), rest = [1.1 + chance(k) * 1.5, 1.6], total = step.reduce((a, b) => a + b, 0) + rest[0] + rest[1];
    return place(e, { x: 0, y: 0 }, (put) => {
      const frames = []; let t = 0, side = 1;
      way.forEach((p, i) => {
        t += step[i];
        frames.push([p, side, t]);
        if (i === turn) { t += rest[1]; frames.push([p, side, t]); }
        const q = way[i + 1];
        if (q && Math.abs(q.x - p.x) > .5) { const s = q.x < p.x ? -1 : 1; if (s !== side) { side = s; frames.push([p, side, t + .001]); } }
      });
      frames.push([way.at(-1), side, total]);
      return frames.map(([p, side, t]) => ({ transform: put(p.x, p.y, " scaleX(" + side + ")"), offset: Math.min(1, t / total) }));
    }, total * 1000, chance(k * 3 + 1));
  }
  const walker = (v, u, coat) => film("walker-" + v.owner, u, 15, 900) || picture("walker", u * .8, coat);
  // The same with a crate of what the harbour trades on the head.
  function porter(v, u, coat, hue) {
    const e = walker(v, u, coat), box = document.createElement("div"), crate = picture("crate", u, hue);
    Object.assign(box.style, { width: e.w + "px", height: e.h + "px" });
    Object.assign(crate.c.style, { position: "absolute", left: (e.w - crate.w) / 2 + "px", top: -crate.h * .4 + "px" });
    box.append(e.c, crate.c);
    return { ...e, c: box };
  }
  const hue = (goods) => ["#3f9a4a", "#d8602c", "#eef0e4", "#f0b92e", "#9fb3c8"][goods] || "#e8cf9a";
  // spot(x, y): a point of the drawing (catan-view.js) as pixels of the layer.
  function onRoads(s, v, k, at, u, coat, spot) {
    const made = [], add = (e, points, n) => made.push(travel(e, points, u, n), ...(e.steps ? [e.steps] : []));
    const corner = (n) => at(n)(0, 5), home = at(k)(0, 10), long = way(s, k, v.owner), roads = long.nodes.length > 1 ? [long] : [];
    if (v.level > 1 && roads.length) { const other = way(s, k, v.owner, long.first); if (other.nodes.length > 1) roads.push(other); }
    roads.forEach(({ nodes }, i) => add(walker(v, u, coat), [home, ...nodes.slice(1).map(corner)], k + i * 40));
    const berth = board.berths?.find((b) => b.ends.includes(k));
    if (berth) {
      const p = (n) => { const q = s.nodes[n], x = 300 + q.x * 55, y = 277 + q.y * 55; return angled ? islandRelief.point(x, y) : [x, y]; }, { at: deck } = islandRelief.course(p(k), berth.at, p(berth.ends.find((n) => n !== k)), angled);
      add(porter(v, u, coat, hue(berth.port)), [home, ...[0, .12, .25, .38, .5, .62, .75, .88, 1].map((t) => spot(...deck(t))), spot(berth.at[0], berth.at[1] - 11)], k + 90);
    }
    return made.length ? made : onNode(v, k, at(k), u, coat);
  }
  // Beside the land the robber sits on nobody walks: one lies on the ground and wails, another stands there in tears.
  function inGrief(v, k, at, u, coat) {
    return (v.level > 1 ? [["bow", -17, 17], ["weep", 14, 15], ["bow", 3, 25]] : [["bow", -13, 18], ["weep", 14, 15]]).flatMap(([name, x, y], i) => {
      const f = film(name + "-" + v.owner, u, name === "bow" ? 27 : 21, name === "bow" ? 1700 : 1100), e = f || picture("walker", u * .8, coat);
      if (f) f.steps.motion.currentTime = chance(k + i * 9) * 1700;
      return [place(e, at(x, y)), ...(f ? [f.steps] : [])];
    });
  }
  // The desert: hot air that trembles over the ground, and a ball of dry twigs the wind drives across. Nothing else moves.
  const shimmer = (u, high) => (put) => [[0, 3, .2, 1, .6], [.9, -2, .85, 1.06, .9], [-.9, -high * .45, 1, .96, 1.1], [.8, -high * .8, .6, 1.05, 1.25], [0, -high, 0, 1, 1.35]].map(([x, y, opacity, sx, sy], i) => ({ transform: put(x * u, y * u, " scale(" + sx + "," + sy + ")"), opacity: i ? opacity : 0, offset: i / 4 }));
  const tumble = (u) => (put) => {
    const frames = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; frames.push({ transform: put((-36 + 72 * t) * u, (-8 * t - Math.abs(Math.sin(t * Math.PI * 4)) * 5 * (1 - t * .5)) * u, " rotate(" + t * 900 + "deg)"), opacity: i % 12 ? 1 : 0, offset: t * .42 }); }
    return [...frames, { ...frames.at(-1), offset: 1 }];
  };
  const onWaste = (k, at, u) => [
    ...[[-24, 8, 15], [4, -3, 19], [26, 12, 14], [-6, 25, 13]].map(([x, y, high], i) => place(picture("haze", u), at(x, y), shimmer(u, high), 3600 + chance(k + i) * 1500, chance(k * 3 + i), "50% 100%")),
    place(picture("weed", u), at(0, 26), tumble(u), 15000 + chance(k) * 4000, .55 + chance(k * 5) * .3),
  ];

  // ---- The sea: now and then a fish leaps, a dolphin rises, and gulls cross the sky. Most of the time it is empty. ----
  const leap = (u, far, high, part, turn) => (put) => {
    const frames = [{ transform: put(-far * u, 0, " rotate(" + -turn + "deg)"), opacity: 0 }];
    for (let i = 0; i <= 8; i++) { const t = i / 8; frames.push({ transform: put((t * 2 - 1) * far * u, -Math.sin(Math.PI * t) * high * u, " rotate(" + (t * 2 - 1) * turn + "deg)"), opacity: i % 8 ? 1 : 0, offset: .02 + t * part }); }
    return [...frames, { transform: put(far * u, 0, " rotate(" + turn + "deg)"), opacity: 0 }];
  };
  const soar = (W, drop, back) => (put) => {
    const frames = [], far = W / 2 + 60;
    for (let i = 0; i <= 24; i++) frames.push({ transform: put((i / 12 - 1) * far * (back ? -1 : 1), Math.sin(i / 3.2) * drop, " rotate(" + Math.cos(i / 3.2) * 5 + "deg) scaleY(" + (i % 6 < 3 ? (i % 2 ? .62 : 1) : .94) + ")"), offset: i / 24 * .62 });
    return [...frames, { ...frames.at(-1), offset: 1 }];
  };
  function atSea(s, W, H, u, px, k) {
    const land = s.tiles.filter((t) => t.res !== -2).map(px), ports = s.edges.filter((e) => e.port != null).map((e) => { const a = px(s.nodes[e.a]), b = px(s.nodes[e.b]); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; });
    const open = [], far = (p, all, d) => all.every((q) => Math.hypot(p.x - q.x, (p.y - q.y) * 1.25) > d * u);
    for (let i = 0; i < 70; i++) { const p = { x: (.05 + .9 * chance(k + i * 3.1)) * W, y: (.09 + .85 * chance(k + i * 5.7)) * H }; if (far(p, land, 86) && far(p, ports, 96) && far(p, open, 95)) open.push(p); }
    const made = [];
    open.slice(0, 5).forEach((p, i) => {
      const big = i % 3 === 0, name = big ? "dolphin" : "fish", f = film(name, u, big ? 30 : 15, big ? 1500 : 900), ms = (big ? 17000 : 11000) + chance(i + k) * 6000;
      made.push(place(f || picture(name, u), p, leap(u, big ? 24 : 11, big ? 15 : 12, big ? .13 : .1, 38), ms, .25 + chance(i * 3 + k) * .7), ...(f ? [f.steps] : []));
    });
    [[.10, 0], [.9, 1]].forEach(([y, back], i) => { const f = film("gull", u, 20, 900); made.push(place(f || picture("gull", u * .9), { x: W / 2, y: H * y }, soar(W, 9 * u, back && !f), 52000 + i * 9000, .05 + i * .5), ...(f ? [f.steps] : [])); });
    return made;
  }

  // ---- How lively it is: calm, the rolled land lively, or everything at rest while cards are shown ----
  function pace(item) {
    const lively = mood === "stir" && stirred.has(item.tile);
    for (const { motion } of item.made) {
      if (!motion) continue;
      if (mood === "rest" || (mood === "stir" && !lively)) motion.pause();
      else { motion.playbackRate = lively ? 3.2 : 1; motion.play(); }
    }
  }
  function be(next, tiles = []) { mood = next; stirred = new Set(tiles); items.forEach(pace); }
  const drop = (item) => item.made.forEach(({ c, motion }) => { motion?.cancel(); c.remove(); });
  function clear() { items.forEach(drop); items.clear(); }

  // Brings the figures up to date with the table. Only what changed is made anew. to(x, y): a place of the board as a
  // point of the window, unit: how many pixels one unit of the map has.
  // few: a small screen, which only gets the figures every land has.
  function sync({ state: s, map, unit, to, colors, salt, late = 0, few = false }) {
    if (!on || still() || !unit) return clear();
    if (!layer?.isConnected) { clear(); layer = Object.assign(document.createElement("div"), { className: "tvLife" }); layer.setAttribute("aria-hidden", "true"); map.append(layer); }
    const r = map.getBoundingClientRect(), zero = to(0, 0), one = to(1, 1), where = [salt, unit, zero.x - r.left, zero.y - r.top, one.x - zero.x, one.y - zero.y, devicePixelRatio, CatanLook.code].map((v) => (typeof v === "number" ? v.toFixed(2) : v)).join();
    // dx and dy are units of the map around the place, as it is seen on the screen.
    const around = (v) => { const p = to(v.x, v.y); return (dx, dy) => ({ x: p.x - r.left + dx * unit, y: p.y - r.top + dy * unit }); };
    const wanted = new Map();
    const spot = (x, y) => ({ x: zero.x - r.left + (x - 300) * unit, y: zero.y - r.top + (y - 277) * unit }), robbed = s.tiles[s.robber]?.res >= 0 ? s.robber : -1;
    s.tiles.forEach((t, k) => { if (t.res === -1) wanted.set("t" + k, [where, () => onWaste(k, around(t), unit), k]); if (t.res >= 0 && k !== s.robber) wanted.set("t" + k, [where + "/" + t.res, () => onTile(t, k, around(t), unit), k]); });
    // The ten richest lands have guests: more would cost frames on a weak television.
    if (!few) s.tiles.map((t, k) => [t, k, t.res >= 0 && k !== s.robber ? islandRelief.wealth(t) : 0]).filter((v) => v[2] > 2).sort((a, b) => b[2] - a[2] || a[1] - b[1]).slice(0, 10)
      .forEach(([t, k, level]) => wanted.set("g" + k, [where + "/" + t.res + "/" + (level > 7 ? 3 : level > 5 ? 2 : 1), () => onGrown(t, k, around(t), unit), k]));
    s.nodes.forEach((v, k) => {
      if (v.owner < 0) return;
      const sad = v.tiles.includes(robbed), berth = board.berths?.find((b) => b.ends.includes(k)), ways = sad ? "" : way(s, k, v.owner).nodes.join("-") + (berth ? "@" + berth.at : "");
      wanted.set("n" + k, [where + "/" + v.owner + "/" + v.level + "/" + (sad ? "sad" : ways), () => (sad ? inGrief(v, k, around(v), unit, colors[v.owner]) : onRoads(s, v, k, (n) => around(s.nodes[n]), unit, colors[v.owner], spot))]);
    });
    wanted.set("sea", [where + "/" + r.width.toFixed() + "x" + r.height.toFixed(), () => atSea(s, r.width, r.height, unit, (v) => { const p = to(v.x, v.y); return { x: p.x - r.left, y: p.y - r.top }; }, [...String(salt)].reduce((a, c) => a * 31 % 997 + c.charCodeAt(0), 7))]);
    for (const [id, item] of items) if (wanted.get(id)?.[0] !== item.key) { drop(item); items.delete(id); }
    const fresh = items.size > 0;
    for (const [id, [key, make, tile]] of wanted) {
      if (items.has(id)) continue;
      const item = { key, tile, made: make() };
      items.set(id, item);
      pace(item);
      if (fresh) for (const { c } of item.made) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: late, fill: "backwards" }); // after the house is set down
    }
  }
  return {
    sync, clear, film, art, calm: () => be("calm"), rest: () => be("rest"), stir: (tiles) => be("stir", tiles),
    get on() { return on; }, set on(v) { on = v; try { localStorage.setItem(KEY, v ? "on" : "off"); } catch { /* a private window */ } if (!v) clear(); },
    get count() { return items.size; },
  };
})();
