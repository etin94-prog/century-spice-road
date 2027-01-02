"use strict";
// What moves on the island when the dice have chosen a land, the same on the shared screen of TV mode (board-tv.js) and on
// the ordinary page (at the end of this file): the land lights up and may grow richer, the people beside it cheer, and the
// cards are held up in the middle before they sail to those who earned them. Everything flies in a layer of its own, so
// that only the graphics card is busy. The state, the map and the colours are those of catan-view.js.
window.CatanShow = (() => {
  const flying = new Set();
  const $ = (id) => document.getElementById(id);
  let hushed = false;
  const sound = (name) => hushed || CatanLook.sound(name);
  const centre = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  const nodeAt = (v) => { const m = mapSvg()?.getScreenCTM(), x = 300 + v.x * 55, y = 277 + v.y * 55; return m && new DOMPoint(...(angled ? islandRelief.point(x, y) : [x, y])).matrixTransform(m); };
  // A copy of a drawn piece with the very slant it has on the island.
  function copyOf(piece) {
    const r = piece.getBoundingClientRect(), m = piece.getScreenCTM(), node = document.createElement("div");
    if (!r.width || !m) return null;
    const pad = 4;
    node.style.width = r.width + pad * 2 + "px";
    node.style.height = r.height + pad * 2 + "px";
    node.innerHTML = '<svg width="100%" height="100%"><g transform="matrix(' + [m.a, m.b, m.c, m.d, m.e - r.left + pad, m.f - r.top + pad].join(" ") + ')">' + piece.outerHTML + "</g></svg>";
    return { node, r };
  }
  // A card as one flat picture: a real card (two images, blended shades, shadows) costs the frames of a whole flight.
  // It is drawn large, so that what flies only ever gets smaller. r: the resource, -1 for the back.
  const faces = new Map();
  function face(r) {
    if (faces.has(r)) return faces.get(r);
    CatanCards.sprite();
    const c = document.createElement("canvas"), x = c.getContext("2d"), W = (c.width = 192), H = (c.height = 268), f = { c, copies: [] };
    faces.set(r, f);
    const card = r < 0 ? null : CatanCards.resource(r, Catan.resources[r], null), img = new Image(), symbol = $(r < 0 ? "ccBack" : "ccRes" + r);
    const paint = (picture) => {
      x.fillStyle = r < 0 ? "#123f41" : "#fff8e6";
      x.beginPath(); x.roundRect(0, 0, W, H, 18); x.fill();
      x.save();
      x.beginPath(); x.roundRect(9, 9, W - 18, r < 0 ? H - 18 : 200, 11); x.clip();
      if (picture) { const h = r < 0 ? H - 18 : 200, w = W - 18, k = Math.max(w / picture.width, h / picture.height); x.drawImage(picture, 9 + (w - picture.width * k) / 2, 9 + (h - picture.height * k) / 2, picture.width * k, picture.height * k); }
      x.restore();
      if (r >= 0) { x.fillStyle = "#2c2114"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "800 44px system-ui,sans-serif"; x.fillText(Catan.resources[r], W / 2, 239); }
      x.strokeStyle = "#1a120b"; x.lineWidth = 4; x.beginPath(); x.roundRect(2, 2, W - 4, H - 4, 16); x.stroke();
      for (const copy of f.copies.splice(0)) copy.getContext("2d").drawImage(c, 0, 0);
      f.done = true;
    };
    img.onload = () => paint(img);
    img.onerror = () => { paint(null); faces.delete(r); }; // asked for again with the next card
    const own = r < 0 && islandRelief.pictured && CatanLook.picture("card-back") ? { src: CatanLook.picture("card-back") } : card?.querySelector("img.ccPic");
    const [, , w, h] = (symbol.getAttribute("viewBox") || "0 0 60 60").split(" ");
    img.src = own ? own.src : "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w * 4 + '" height="' + h * 4 + '"><defs>' + $("ccSprite").querySelector("defs").innerHTML + "</defs>" + symbol.innerHTML + "</svg>");
    return f;
  }
  function flatCard(r) {
    const f = face(r), e = Object.assign(document.createElement("canvas"), { className: "tvCard", width: 192, height: 268 });
    f.done ? e.getContext("2d").drawImage(f.c, 0, 0) : f.copies.push(e);
    return e;
  }
  const wait = (ms, land) => { const item = { end() { if (!flying.delete(item)) return; clearTimeout(t); land(); } }, t = setTimeout(() => item.end(), ms); flying.add(item); };
  // An animation that is over, or cut short, takes its node along.
  function track(node, frames, delay, duration) {
    const motion = node.animate(frames, { duration, delay, fill: "both" }), item = { end() { if (!flying.delete(item)) return; motion.cancel(); node.remove(); } };
    flying.add(item);
    motion.onfinish = item.end;
  }
  // Something dark under the cards, for as long as they are shown.
  function veil(delay, until, dark = false) {
    const e = Object.assign(document.createElement("div"), { className: "tvVeil" });
    document.querySelector(".map").append(e);
    track(e, [{ opacity: +dark }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .85 }, { opacity: 0 }], delay, until - delay);
  }
  // Cards held up over the middle of the map until everybody has seen them, then handed over, as on a real table.
  // rows: one for each way cards go, all shown together. {from, to: a seat, -1 for the bank, title for the plate's end,
  // cards: [{r, at: where it comes from, leave(), land()}]}. Returns when the last card has arrived.
  const paces = [1.9, 1.4, 1, .78, .6, .46, .34], usual = 3; // from slow to fast
  const showPace = () => { let v = 0; try { v = +localStorage.getItem("catan-show"); } catch { /* a private window */ } return v > 0 ? paces.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)) : paces[usual]; };
  const setPace = (v) => { try { localStorage.setItem("catan-show", String(v)); } catch { /* a private window */ } };
  const gentle = (t) => (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), settle = (t) => 1 - (1 - t) ** 3;
  // A way through the air in small even steps: an arc from a to b, its size from ka to kb.
  const glide = ([ax, ay], [bx, by], ka, kb, lift, ease, put) => Array.from({ length: 15 }, (_, i) => { const t = i / 14, k = ease(t); return { t, transform: put(ax + (bx - ax) * k, ay + (by - ay) * k - Math.sin(Math.PI * k) * lift, ka + (kb - ka) * k) }; });
  function showcase(rows, delay, brisk = 1) {
    const map = stage(), beat = (ms) => GameSpeed.ms(ms) * showPace() * brisk, most = Math.max(...rows.map((w) => w.cards.length));
    const enter = beat(440), away = beat(600), stagger = Math.min(beat(130), beat(520) / most), stay = enter + stagger * (most - 1) + beat(620 + 150 * Math.min(5, most)), end = stay + away + stagger * (most - 1), size = Math.min(1.15, map.height * .86 / rows.length / 190);
    const bank = [map.left + map.width / 2, map.bottom - 20], spot = (j) => (j < 0 ? bank : centre(seatBox(j, true)));
    wait(delay, () => sound(rows.length > 1 ? "trade" : "show"));
    rows.forEach((w, n) => {
      const midX = map.left + map.width / 2, midY = map.top + map.height * (n + .5) / rows.length, y = midY + 22 * size, step = Math.min(106 * size, map.width * .84 / w.cards.length);
      const plate = Object.assign(document.createElement("div"), { className: "tvFly tvPlate" }), name = (j) => {
        const b = Object.assign(document.createElement("b"), { textContent: j < 0 ? "은행" : state.players[j].name });
        if (j >= 0) { b.style.setProperty("--seat", colors[j]); b.style.setProperty("--ink", inks[j]); }
        return b;
      };
      plate.append(...(w.title ? [name(w.to), w.title] : [name(w.from), Object.assign(document.createElement("i"), { className: "flowArrow" }), name(w.to)]));
      plate.setAttribute("aria-hidden", "true");
      document.body.append(plate);
      const px = midX - plate.offsetWidth / 2, py = y - 67 * size - plate.offsetHeight - 8, put = "translate(" + px + "px," + py + "px)";
      track(plate, [{ opacity: 0, transform: put + " translateY(12px) scale(.9)", easing: "cubic-bezier(.2,.8,.3,1)" }, { opacity: 1, transform: put, offset: Math.min(.3, enter / end) }, { opacity: 1, transform: put, offset: (stay + away * .35) / end }, { opacity: 0, transform: put, offset: Math.min(1, (stay + away) / end) }, { opacity: 0, transform: put }], delay, end);
      const to = spot(w.to);
      w.cards.forEach((c, k) => {
        const node = flatCard(c.r);
        node.classList.add("tvFly");
        node.setAttribute("aria-hidden", "true");
        document.body.append(node);
        // It rises from where it was earned, hangs in the middle with the least of a sway, and sails in a wide arc into
        // the hand of its owner. Every step is of even length, so nothing jerks.
        const at = (x, yy, z) => "translate(" + (x - 48) + "px," + (yy - 67) + "px) scale(" + z + ")", late = k * stagger, length = end - late, middle = [midX + (k - (w.cards.length - 1) / 2) * step, y], from = c.at || spot(w.from);
        const rise = glide(from, middle, .25, size, 34, settle, at), go = glide(middle, to, size, .36, 46, gentle, at);
        wait(delay + late, () => c.leave?.());
        track(node, [
          ...rise.map(({ t, transform }) => ({ transform, opacity: Math.min(1, t * 5), offset: t * enter / length })),
          { transform: at(middle[0], middle[1] - 5, size * 1.015), opacity: 1, offset: (enter + stay) / 2 / length, easing: "ease-in-out" },
          ...go.map(({ t, transform }) => ({ transform, opacity: 1, offset: (stay + t * away) / length })),
          { transform: go.at(-1).transform, opacity: 0, offset: Math.min(1, (stay + away) / length + .0001) }, { transform: go.at(-1).transform, opacity: 0 },
        ].filter((f, i, all) => !i || f.offset == null || f.offset >= (all[i - 1].offset ?? 0)), delay + late, length);
        wait(delay + late + stay + away * .97, () => { c.land?.(); sound("give"); });
      });
    });
    return delay + end;
  }
  // A roll that does not make the land richer still counts: its name and how far it is to the next step.
  function gleam(t) {
    const piece = document.querySelector('#board [data-land="' + state.tiles.indexOf(t) + '"]'), level = islandRelief.wealth(t), { steps, works } = islandRelief;
    if (!piece || !level) return;
    const r = piece.getBoundingClientRect(), unit = r.width / 115.5, x = r.left + r.width / 2, y = r.top + unit * (angled ? 79.75 : 63.25), ms = Math.max(900, GameSpeed.ms(1250)), add = (tag, name, more = {}) => document.body.appendChild(Object.assign(document.createElement(tag), { className: "tvFly " + name, ariaHidden: "true", ...more }));
    const done = t.grown - steps[level - 1], need = steps[level] - steps[level - 1], name = add("b", "tvWorkName"), put = (dy, k = 1) => "translate(" + (x - name.offsetWidth / 2) + "px," + (y + unit * 36 + dy) + "px) scale(" + k + ")";
    name.append(Object.assign(document.createElement("i"), { textContent: need ? "●".repeat(done) + "○".repeat(need - done) : "✦ " + (done + 1) }), works[t.res === 8 ? 4 : t.res][level - 1]);
    track(name, [{ opacity: 0, transform: put(8, .7) }, { opacity: 1, transform: put(0, 1.08), offset: .15 }, { opacity: 1, transform: put(0), offset: .85 }, { opacity: 0, transform: put(-6) }], 0, ms);
    for (let i = 0; i < (need ? 6 : 14); i++) {
      const e = add("i", "tvSpark"), turn = i * 2.4, far = 20 + (i % 4) * 9, go = (up, z) => "translate(" + (x + Math.cos(turn) * unit * far) + "px," + (y + (Math.sin(turn) * far * .6 - up) * unit) + "px) scale(" + z + ")";
      track(e, [{ opacity: 0, transform: go(0, .4) }, { opacity: 1, transform: go(22, need ? .9 : 1.3), offset: .35 }, { opacity: 0, transform: go(need ? 42 : 64, .3) }], i * 45, ms * .7);
    }
  }
  // A land that came up often enough becomes a richer one: the tile leaves the island, turns over in the air and comes
  // down new, with a wave of gold, rays and its name. Until then the island shows what was there.
  function prosper(tiles) {
    const news = tiles.flatMap((t) => {
      const level = islandRelief.wealth(t), old = { ...t, grown: t.grown - 1 }, k = state.tiles.indexOf(t), piece = document.querySelector('#board [data-land="' + k + '"]');
      if (!piece || level === islandRelief.wealth(old)) return [];
      const next = piece.getAttribute("href"), was = /href="([^"]+)"/.exec(islandRelief.tile(old, 300 + t.x * 55, 277 + t.y * 55, angled))[1];
      new Image().src = next;
      piece.setAttribute("href", was);
      const small = [...document.querySelectorAll('#board [data-grown="' + k + 'a"], #board [data-grown="' + k + 'b"]')];
      for (const e of small) e.style.visibility = "hidden";
      return [{ t, level, piece, was, next, small }];
    });
    const show = ({ piece, next, small }) => { piece.setAttribute("href", next); for (const e of small) e.style.visibility = ""; };
    return !news.length ? null : (ms) => {
      if (hushed) return news.forEach(show);
      sound("grow");
      for (const one of news) {
        const { t, level, piece, was, next } = one, r = piece.getBoundingClientRect(), unit = r.width / 115.5, x = r.left + r.width / 2, y = r.top + unit * (angled ? 79.75 : 63.25);
        const add = (tag, name, more = {}) => document.body.appendChild(Object.assign(document.createElement(tag), { className: "tvFly " + name, ariaHidden: "true", ...more }));
        // Rays and a wave under the tile.
        const rays = add("i", "tvRays"), wave = add("i", "tvWave");
        for (const e of [rays, wave]) { const d = unit * (e === rays ? 210 : 104); e.style.width = d + "px"; e.style.height = d + "px"; }
        const mid = (e, k, turn = 0) => "translate(" + (x - parseFloat(e.style.width) / 2) + "px," + (y - parseFloat(e.style.width) / 2) + "px) scaleY(" + (angled ? islandRelief.rise : 1) + ") scale(" + k + ") rotate(" + turn + "deg)";
        track(rays, [{ opacity: 0, transform: mid(rays, .3) }, { opacity: 1, transform: mid(rays, 1, 20), offset: .3 }, { opacity: .9, transform: mid(rays, 1.1, 60), offset: .7 }, { opacity: 0, transform: mid(rays, .7, 84) }], 0, ms);
        track(wave, [{ opacity: 0, transform: mid(wave, .5), offset: 0 }, { opacity: 0, transform: mid(wave, .5), offset: .55 }, { opacity: 1, transform: mid(wave, .9), offset: .58 }, { opacity: 0, transform: mid(wave, 2.1), offset: .88 }, { opacity: 0, transform: mid(wave, 2.1) }], 0, ms);
        // The tile itself: its old face until it stands on edge, its new one from there.
        const size = { src: was, alt: "" }, a = add("img", "tvTile", size), b = add("img", "tvTile", { ...size, src: next });
        for (const e of [a, b]) { e.style.width = r.width + "px"; e.style.height = r.height + "px"; }
        const put = (up, k, side = k) => "translate(" + r.left + "px," + (r.top - up * unit) + "px) scale(" + side + "," + k + ")";
        track(a, [{ opacity: 1, transform: put(0, 1), easing: "cubic-bezier(.3,0,.3,1)" }, { opacity: 1, transform: put(26, 1.3), offset: .2, easing: "ease-in" }, { opacity: 1, transform: put(40, 1.4, .02), offset: .31 }, { opacity: 0, transform: put(40, 1.4, .02), offset: .312 }, { opacity: 0, transform: put(40, 1.4, .02) }], 0, ms);
        track(b, [{ opacity: 0, transform: put(40, 1.4, .02) }, { opacity: 0, transform: put(40, 1.4, .02), offset: .309 }, { opacity: 1, transform: put(40, 1.4, .02), offset: .311, easing: "ease-out" }, { opacity: 1, transform: put(34, 1.45), offset: .42, easing: "cubic-bezier(.6,0,.9,.5)" }, { opacity: 1, transform: put(0, 1), offset: .56 }, { opacity: 1, transform: put(0, .93, 1.07), offset: .6 }, { opacity: 1, transform: put(2, 1.05, .98), offset: .67 }, { opacity: 1, transform: put(0, 1), offset: .74 }, { opacity: 1, transform: put(0, 1), offset: .97 }, { opacity: 0, transform: put(0, 1) }], 0, ms);
        wait(ms * .62, () => show(one));
        for (let i = 0; i < 12; i++) {
          const e = add("i", "tvSpark"), turn = i / 12 * Math.PI * 2 + .2, far = 58 + (i % 3) * 16, go = (k, up, z) => "translate(" + (x + Math.cos(turn) * unit * far * k) + "px," + (y + (Math.sin(turn) * far * k * .6 - up) * unit) + "px) scale(" + z + ")";
          track(e, [{ opacity: 0, transform: go(.5, 0, .4) }, { opacity: 0, transform: go(.5, 0, .4), offset: .55 }, { opacity: 1, transform: go(.8, 20, 1.2), offset: .62 }, { opacity: 1, transform: go(1.05, 24, 1), offset: .7 }, { opacity: 0, transform: go(1.2, 2, .4), offset: .86 }, { opacity: 0, transform: go(1.2, 2, .4) }], 0, ms);
        }
        const name = add("b", "tvWorkName");
        name.append(Object.assign(document.createElement("i"), { textContent: level > 6 ? "♛".repeat(level - 6) : "★".repeat(level) + "☆".repeat(6 - level) }), islandRelief.works[t.res === 8 ? 4 : t.res][level - 1]);
        const up = (dy, k = 1) => "translate(" + (x - name.offsetWidth / 2) + "px," + (y + unit * 36 + dy) + "px) scale(" + k + ")";
        track(name, [{ opacity: 0, transform: up(8, .6) }, { opacity: 0, transform: up(8, .6), offset: .55 }, { opacity: 1, transform: up(0, 1.15), offset: .64 }, { opacity: 1, transform: up(0), offset: .7 }, { opacity: 1, transform: up(0), offset: .93 }, { opacity: 0, transform: up(-6) }], 0, ms);
      }
    };
  }
  // The land the dice chose, lit while the rest of the island goes dark. Returns a function that puts the lights on again.
  function lightUp(tiles, delay) {
    const svg = mapSvg(), map = document.querySelector(".map"), r = svg.getBoundingClientRect(), m = map.getBoundingClientRect(), box = document.createElement("div");
    const hole = tiles.map((t) => islandRelief.hexagon(300 + t.x * 55, 277 + t.y * 55, 53, angled)).join("");
    box.className = "tvGlow";
    box.setAttribute("aria-hidden", "true");
    Object.assign(box.style, { left: r.left - m.left + "px", top: r.top - m.top + "px", width: r.width + "px", height: r.height + "px" });
    box.innerHTML = '<svg viewBox="' + svg.getAttribute("viewBox") + '"><path d="M-900-900H1500V1500H-900Z' + hole + '" fill="#03100e" fill-opacity=".62" fill-rule="evenodd"/><path d="' + hole + '" fill="#fff2a8" fill-opacity=".16" stroke="#3a2403" stroke-width="7" stroke-linejoin="round"/><path d="' + hole + '" fill="none" stroke="#ffe27a" stroke-width="4" stroke-linejoin="round"/></svg>';
    map.append(box);
    box.animate([{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: .55, offset: .6 }, { opacity: 1 }], { duration: GameSpeed.ms(430), delay, fill: "both" });
    return () => { if (hushed) return box.remove(); const away = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" }); away.onfinish = () => box.remove(); };
  }
  // The people of a village that earned something come out and jump. One small drawing for each seat, moved by the
  // graphics card only.
  const folk = new Map();
  function person(j) {
    if (!folk.has(j)) {
      const c = Object.assign(document.createElement("canvas"), { width: 48, height: 72 }), x = c.getContext("2d");
      x.lineCap = "round"; x.lineJoin = "round";
      const body = (w, color) => {
        x.strokeStyle = color; x.fillStyle = color;
        x.lineWidth = w; for (const [a, b] of [[[17, 34], [8, 15]], [[31, 34], [40, 15]], [[20, 54], [17, 66]], [[28, 54], [31, 66]]]) { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
      };
      body(11, "#1a120b"); x.beginPath(); x.roundRect(13, 27, 22, 30, 8); x.fill(); x.beginPath(); x.arc(24, 17, 11, 0, 7); x.fill();
      body(6, "#f0c79a"); x.fillStyle = colors[j]; x.beginPath(); x.roundRect(16, 30, 16, 25, 6); x.fill();
      x.fillStyle = "#f0c79a"; x.beginPath(); x.arc(24, 17, 8, 0, 7); x.fill();
      x.fillStyle = "#5b3619"; x.beginPath(); x.arc(24, 14, 8, Math.PI, 0); x.fill();
      folk.set(j, c);
    }
    const e = Object.assign(document.createElement("canvas"), { className: "tvFolk", width: 48, height: 72 });
    e.getContext("2d").drawImage(folk.get(j), 0, 0);
    return e;
  }
  function cheer(v, unit) {
    const at = nodeAt(v), map = document.querySelector(".map"), r = map.getBoundingClientRect(), h0 = unit * 19;
    let h = h0, w = h0 * 2 / 3;
    return (v.level > 1 ? [-26, -13, 12, 27] : [-23, 2, 24]).map((dx, k) => {
      const f = CatanLife.film("cheer-" + v.owner, unit, 24, 800), e = f ? Object.assign(f.c, { className: "tvFolk film" }) : person(v.owner);
      if (f) { h = f.h; w = f.w; f.steps.motion.currentTime = k * 210; }
      const x = at.x - r.left + dx * unit - w / 2, y = at.y - r.top + (k % 2 ? 19 : 14) * unit - h, put = "translate(" + x + "px," + y + "px)", up = put + " translateY(" + -h * .55 + "px)";
      e.style.width = w + "px"; e.style.height = h + "px";
      map.append(e);
      e.animate([{ transform: put + " scale(1.12,.86)", easing: "cubic-bezier(.2,.7,.4,1)" }, { transform: up + " rotate(" + (k % 2 ? 9 : -9) + "deg)", offset: .5, easing: "cubic-bezier(.6,0,.8,.3)" }, { transform: put + " scale(1.12,.86)" }], { duration: 460 + k * 45, delay: -k * 130, iterations: Infinity });
      return e;
    });
  }
  // A ring around a building, in its owner's colour: it appears with the others and beats when its card leaves.
  function ring(v, delay) {
    const at = nodeAt(v), e = document.createElement("div"), m = mapSvg().getScreenCTM(), map = document.querySelector(".map"), r = map.getBoundingClientRect();
    e.className = "tvRing";
    e.setAttribute("aria-hidden", "true");
    e.style.setProperty("--d", (44 * m.a).toFixed(1));
    e.style.setProperty("--seat", colors[v.owner]);
    e.style.translate = at.x - r.left + "px " + (at.y - r.top) + "px";
    map.append(e);
    // The building itself stands in the light too.
    const copy = copyOf(document.querySelector('#board [data-node="' + state.nodes.indexOf(v) + '"]')), lit = copy?.node;
    if (lit) {
      lit.className = "tvLit";
      Object.assign(lit.style, { left: copy.r.left - 4 - r.left + "px", top: copy.r.top - 4 - r.top + "px" });
      map.append(lit);
      lit.animate([{ opacity: 0, transform: "scale(1.5)" }, { opacity: 1, transform: "scale(1.12)" }], { duration: GameSpeed.ms(230), delay, fill: "both" });
    }
    e.animate([{ opacity: 0, transform: "scale(2.2)" }, { opacity: 1, transform: "scale(.9)", offset: .6 }, { opacity: 1, transform: "none" }], { duration: GameSpeed.ms(230), delay, fill: "both" });
    const beat = (x, a, b) => x?.animate([{ transform: "scale(" + a + ")" }, { transform: "scale(" + b + ")", offset: .35 }, { transform: "scale(" + a + ")" }], { duration: GameSpeed.ms(230) });
    let people = [];
    // high: over the land while it turns in the air, so that it never hides who lives there.
    return { high: (on) => { for (const x of [e, lit]) x?.classList.toggle("high", on); }, cheer: () => { people = cheer(v, m.a); }, keep: (x) => { if (x) people.push(x); }, beat: () => { beat(e, 1, 1.4); beat(lit, 1.12, 1.4); }, away: () => { for (const x of [e, lit, ...people]) x?.remove(); } };
  }
  // What a building earns runs to it from the land in small lights, and how many cards it gets stands over its roof.
  function earn(t, v, count, total) {
    const a = nodeAt(t), b = nodeAt(v), unit = mapSvg().getScreenCTM().a, ms = Math.max(520, GameSpeed.ms(620)), add = (tag, name, more = {}) => document.body.appendChild(Object.assign(document.createElement(tag), { className: "tvFly " + name, ariaHidden: "true", ...more }));
    for (let i = 0; i < 5; i++) {
      const e = add("i", "tvSpark tvFlow"), at = (k, z) => "translate(" + (a.x + (b.x - a.x) * k) + "px," + (a.y + (b.y - a.y) * k - Math.sin(Math.PI * k) * unit * 9) + "px) scale(" + z + ")";
      e.style.setProperty("--seat", colors[v.owner]);
      track(e, [{ opacity: 0, transform: at(0, .5) }, { opacity: 1, transform: at(.3, 1.5), offset: .3 }, { opacity: 1, transform: at(.75, 1.3), offset: .75 }, { opacity: 0, transform: at(1, .6) }], i * 70, ms);
    }
    if (!count) return;
    const badge = add("b", "tvEarn", { textContent: "+" + total });
    badge.style.setProperty("--seat", colors[v.owner]); badge.style.setProperty("--ink", inks[v.owner]);
    const put = (dy, k) => "translate(" + (b.x - badge.offsetWidth / 2) + "px," + (b.y - unit * 38 + dy) + "px) scale(" + k + ")";
    badge.animate([{ opacity: 0, transform: put(10, .4) }, { opacity: 1, transform: put(0, 1.25), offset: .6 }, { opacity: 1, transform: put(0, 1) }], { delay: ms * .75, duration: 320, fill: "both" });
    return badge; // it stays until the lights go on again
  }
  // The seat of a player; pile: the cards on it. Where it is scrolled away: the nearest edge of the screen.
  function seatBox(j, pile = false) {
    const seat = $("scores").querySelector('[data-seat="' + j + '"]') || $("scores"), r = (pile && seat.querySelector(".ccPile") || seat).getBoundingClientRect();
    return new DOMRect(r.left, Math.min(innerHeight - 12, Math.max(12 - r.height, r.top)), r.width, r.height);
  }
  // The part of the map that is in sight; where that is too little, the middle of the screen.
  function stage() {
    const r = document.querySelector(".map").getBoundingClientRect(), top = Math.max(0, r.top), bottom = Math.min(innerHeight, r.bottom);
    return bottom - top >= Math.min(r.height, 200) ? new DOMRect(r.left, top, r.width, bottom - top) : new DOMRect(0, innerHeight / 2 - 150, innerWidth, 300);
  }
  // What the island yields is open to everybody: the land lights up, then the buildings beside it, and then the
  // cards of one player after the other, from the seat at the top to the one at the bottom, are held up and handed over.
  // rolled: the dice were thrown just now; settled: the villages that bring their first cards. gain: for every seat what it
  // has more of; what is shown is taken off it. land(seat, r): a card has arrived. rate: how long the cards are shown.
  // Returns when it is over, and away(ms), which puts the lights on again.
  function harvest({ rolled, settled = [], gain, after, until = () => {}, land, rate = 1 }) {
    const yields = [], commodity = { 0: 6, 2: 5, 4: 7 };
    const reap = (k, n, times) => {
      const t = state.tiles[k], owner = state.nodes[n].owner;
      for (let i = 0; i < times; i++) for (const r of i ? [commodity[t.res], t.res] : [t.res, commodity[t.res]]) if (r != null && gain[owner][r] > 0) { gain[owner][r] -= 1; yields.push({ n, j: owner, r }); break; }
    };
    const total = state.dice[0] + state.dice[1], chosen = rolled && total !== 7 ? state.tiles.filter((t, k) => t.num === total && k !== state.robber && t.res >= 0) : [];
    if (rolled) chosen.forEach((t) => { const k = state.tiles.indexOf(t); state.nodes.forEach((v, n) => { if (v.owner >= 0 && v.tiles.includes(k)) reap(k, n, v.level); }); });
    settled.forEach((n) => state.nodes[n].tiles.forEach((k) => reap(k, n, 1)));
    const beside = state.nodes.filter((v) => v.owner >= 0 && v.tiles.some((k) => chosen.includes(state.tiles[k])));
    // Each kind of land once, those that feed somebody first and for five seconds, the others only in passing.
    const fed = (t) => beside.some((v) => v.tiles.includes(state.tiles.indexOf(t))), five = Math.min(5, Math.max(2.5, GameSpeed.ms(5000) / 1000)), heard = [];
    for (const t of [...chosen].sort((a, b) => fed(b) - fed(a))) { const land = ["wood", "brick", "wool", "grain", "ore"][t.res === 8 ? 4 : t.res]; if (heard.length < 3 && !heard.some((w) => w.land === land)) heard.push(fed(t) ? { land, seconds: five, loud: .62 } : { land, seconds: five / 2, loud: .34 }); }
    const rings = new Map(), during = (ms, f) => wait(ms, () => { if (!hushed) f(); }); // cut short, nothing new appears
    let dark = null;
    const same = chosen.filter((t) => islandRelief.wealth(t) === islandRelief.wealth({ ...t, grown: t.grown - 1 })), better = rolled && chosen.length && mapSvg() ? prosper(chosen) : null;
    if (chosen.length && mapSvg()) {
      during(after, () => { dark = lightUp(chosen, 0); sound("land"); if (!hushed) CatanLook.work(heard); CatanLife.stir(chosen.map((t) => state.tiles.indexOf(t))); }); // made when it is needed: the throw has the first frames for itself
      after += GameSpeed.ms(360);
      // Who lives there is lit before anything moves, and stays in sight over a land that turns.
      during(after, () => beside.forEach((v) => { const r = ring(v, 0); r.high(true); rings.set(v, r); }));
      after += GameSpeed.ms(beside.length ? 420 : 200);
      during(after - GameSpeed.ms(300), () => same.forEach(gleam));
      if (better) { const ms = Math.max(800, GameSpeed.ms(1500)); wait(after, () => better(ms)); after += ms; until(after + 60); }
      during(after, () => { for (const [v, r] of rings) { r.high(false); r.cheer(); r.beat(); const n = state.nodes.indexOf(v), total = yields.filter((y) => y.n === n).length; chosen.filter((t) => v.tiles.includes(state.tiles.indexOf(t))).forEach((t, i) => r.keep(earn(t, v, !i && total, total))); } if (beside.length) sound("cheer"); });
      if (beside.length) after += GameSpeed.ms(900);
    }
    yields.sort((a, b) => a.j - b.j);
    if (yields.length) wait(after + GameSpeed.ms(200), CatanLife.rest); // everybody looks at the cards now
    const takers = new Set(yields.map((y) => y.j)), brisk = ([1, 1, .9, .76, .66][takers.size] || .6) * rate; // the more who earn, the shorter each is shown
    for (const j of takers) {
      const mine = yields.filter((y) => y.j === j), from = after;
      after = showcase([{ from: -1, to: j, title: "+" + mine.length + "장", cards: mine.map(({ n, r }) => {
        const v = state.nodes[n], p = nodeAt(v);
        return { r, at: p && [p.x, p.y], leave: () => rings.get(v)?.beat(), land: () => land(j, r) };
      }) }], after, brisk);
      if (!chosen.length) veil(from, after);
      until(after);
      after -= GameSpeed.ms(150); // the next one is already on the way
    }
    if (yields.length) after += GameSpeed.ms(150);
    return { after, shown: yields.length > 0 || chosen.length > 0, away(ms) { if (chosen.length) { until(ms); wait(ms, () => { dark?.(); rings.forEach((v) => v.away()); }); } } };
  }

  // ---- The ordinary page ------------------------------------------------------------------------------------------------
  // Cut short by the next move: everything is where it belongs at once, and nothing of the rest is heard.
  const end = () => { hushed = true; for (let k = 0; flying.size && k < 9; k++) for (const item of [...flying]) item.end(); hushed = false; };
  // What everybody holds before a move, to see afterwards what it brought.
  const hands = () => state.players.map((p) => [...p.hand]);
  // A number jumps up on the seat that a card has reached, and the count of a hand in sight goes up with it.
  function arrive(j, n) {
    const seat = $("scores").querySelector('[data-seat="' + j + '"]');
    if (!seat) return;
    let e = seat.querySelector(".gained");
    const count = seat.querySelector(".res b");
    if (count) count.textContent = +count.textContent + 1;
    if (!e) { e = Object.assign(document.createElement("i"), { className: "gained", ariaHidden: "true" }); (seat.querySelector(".res") || seat).append(e); }
    e.textContent = "+" + n;
    e.animate([{ transform: "scale(1.7)" }, { transform: "none" }], { duration: 260, easing: "ease-out" });
    e.animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: GameSpeed.ms(3200), fill: "forwards" });
    seat.animate([{ filter: "brightness(1.7)" }, { filter: "none" }], { duration: 420 });
  }
  // Shows what the last move brought, over the island as it is drawn now. Returns how long it takes.
  function gains(before, { rolled = false, settled = [], holder = -1 }) {
    end();
    if (!mapSvg() || $("game").hidden || matchMedia("(prefers-reduced-motion:reduce)").matches) return 0;
    const gain = state.players.map((p, j) => p.hand.map((n, r) => Math.max(0, n - before[j][r]))), coming = gain.map((g) => g.reduce((a, n) => a + n, 0)), got = gain.map(() => 0), held = [];
    for (const card of holder < 0 ? [] : $("hand").querySelectorAll(".ccCard[data-res]")) {
      const r = +card.dataset.res, count = card.querySelector(".ccCount");
      if (count && gain[holder][r]) { held[r] = { count, n: state.players[holder].hand[r] - gain[holder][r] }; count.textContent = held[r].n; }
    }
    const crop = harvest({ rolled, settled, gain, after: 60, rate: .8, land(j, r) {
      arrive(j, ++got[j]);
      if (j === holder && held[r]) held[r].count.textContent = ++held[r].n;
    } });
    if (!crop.shown) return 0;
    // The seats count up as the cards arrive.
    coming.forEach((n, j) => { const b = $("scores").querySelector('[data-seat="' + j + '"] .res b'); if (b) b.textContent -= n; });
    crop.away(crop.after);
    wait(crop.after + 60, CatanLife.calm);
    return crop.after + 120;
  }
  return { flying, centre, nodeAt, copyOf, faces, face, flatCard, wait, track, veil, paces, usual, showPace, setPace, showcase, harvest, seatBox, hands, gains, end };
})();
