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
    axe: { w: 12, h: 8, draw(x) { line(x, INK, 2.3, [1.2, 5], [10, 5]); line(x, "#c08a4c", 1.2, [1.2, 5], [10, 5]); x.fillStyle = INK; x.fillRect(7.6, 3.2, 4, 4.6); x.fillStyle = "#e4ebee"; x.fillRect(8.2, 3.8, 2.8, 3.4); } },
    pick: { w: 12, h: 8, draw(x) { line(x, INK, 2.3, [1.2, 4], [9.6, 4]); line(x, "#c08a4c", 1.2, [1.2, 4], [9.6, 4]); line(x, INK, 2.5, [8.6, .8], [10.2, 4], [8.6, 7.2]); line(x, "#e4ebee", 1.3, [8.6, 1], [10.2, 4], [8.6, 7]); } },
    spade: { w: 12, h: 8, draw(x) { line(x, INK, 2.3, [1.2, 4], [8, 4]); line(x, "#c08a4c", 1.2, [1.2, 4], [8, 4]); spot(x, INK, 9.4, 4, 2.4, 1.9); spot(x, "#c9d3d8", 9.4, 4, 1.8, 1.3); } },
  };
  function picture(name, unit, coat) {
    const a = art[name] || { w: 9, h: 16, draw(x) { line(x, INK, 2.6, [2.4, 7.6], [1.6, 10.4]); line(x, INK, 2.6, [6.6, 7.6], [7.4, 10.4]); line(x, "#f0c79a", 1.4, [2.4, 7.6], [1.6, 10.4]); line(x, "#f0c79a", 1.4, [6.6, 7.6], [7.4, 10.4]); body(x, 4.5, 15.5, coat, "#5b3619"); } };
    const sharp = Math.min(3, devicePixelRatio || 1) * unit, c = Object.assign(document.createElement("canvas"), { width: Math.ceil(a.w * sharp), height: Math.ceil(a.h * sharp) }), x = c.getContext("2d");
    x.scale(sharp, sharp); x.lineCap = x.lineJoin = "round";
    a.draw(x);
    c.style.width = a.w * unit + "px"; c.style.height = a.h * unit + "px";
    return { c, w: a.w * unit, h: a.h * unit };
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
    const made = [];
    if (t.res === 2) [[-29, 5], [25, 24]].forEach(([x, y], i) => made.push(place(picture("sheep", u), at(x, y), graze(u), 11000 + chance(k + i * 50) * 4000, chance(k * 3 + i))));
    else if (t.res === 3) [[-30, 3], [31, 4], [-20, 33]].forEach(([x, y], i) => made.push(place(picture("corn", u), at(x, y), sway, 4200 + chance(k + i * 50) * 1200, chance(k * 3 + i), "50% 100%")));
    else if (trade[t.res]) {
      const [who, tool] = trade[t.res], foot = at(32, 6), man = picture(who, u), hand = picture(tool, u);
      made.push(place(man, foot), place(hand, { x: foot.x - 3.2 * u + hand.w / 2, y: foot.y - 7.4 * u + hand.h / 2 }, swing, 3600 + chance(k) * 900, chance(k * 3), "10% 50%"));
    }
    return made;
  }
  const onNode = (v, k, at, u, coat) => (v.level > 1 ? [1, -1] : [chance(k) > .5 ? 1 : -1]).map((side, i) => place(picture("walker", u * .8, coat), at(0, 12 + i * 5), stroll(u, side), 9500 + chance(k + i * 50) * 3500, chance(k * 3 + i)));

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
  function sync({ state: s, map, unit, to, colors, salt, late = 0 }) {
    if (!on || still() || !unit) return clear();
    if (!layer?.isConnected) { clear(); layer = Object.assign(document.createElement("div"), { className: "tvLife" }); layer.setAttribute("aria-hidden", "true"); map.append(layer); }
    const r = map.getBoundingClientRect(), zero = to(0, 0), one = to(1, 1), where = [salt, unit, zero.x - r.left, zero.y - r.top, one.x - zero.x, one.y - zero.y, devicePixelRatio].map((v) => (typeof v === "number" ? v.toFixed(2) : v)).join();
    // dx and dy are units of the map around the place, as it is seen on the screen.
    const around = (v) => { const p = to(v.x, v.y); return (dx, dy) => ({ x: p.x - r.left + dx * unit, y: p.y - r.top + dy * unit }); };
    const wanted = new Map();
    s.tiles.forEach((t, k) => { if (t.res >= 0 && k !== s.robber) wanted.set("t" + k, [where + "/" + t.res, () => onTile(t, k, around(t), unit), k]); });
    s.nodes.forEach((v, k) => { if (v.owner >= 0) wanted.set("n" + k, [where + "/" + v.owner + "/" + v.level, () => onNode(v, k, around(v), unit, colors[v.owner])]); });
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
    sync, calm: () => be("calm"), rest: () => be("rest"), stir: (tiles) => be("stir", tiles),
    get on() { return on; }, set on(v) { on = v; try { localStorage.setItem(KEY, v ? "on" : "off"); } catch { /* a private window */ } if (!v) clear(); },
    get count() { return items.size; },
  };
})();
