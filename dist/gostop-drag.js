// Playing a hwatu card by pulling it forward, the same at the GoStop table (gostop.mjs) and on the phone of TV mode
// (tv-pad-cards.js). While the card is pulled, an arrow runs from its place in the hand to the pile it would take, or
// to the empty place it would go to; letting go plays exactly that. With two piles to choose from the arrow takes the
// one the card is pulled towards. Pulling the card back into the hand plays nothing.
const hwatuDrag = (() => {
  const NS = "http://www.w3.org/2000/svg", centre = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  let live = null;
  // e: the pointerdown on tile. src: the card's picture. turned: the page is shown turned by 90 degrees.
  // aims(): the legal targets [{ el, value }], asked for once when the card starts to move.
  // done(value): called after a pull; value is undefined when the card went back to the hand.
  function start(e, { tile, src, turned, aims, done }) {
    if (live || !e.isPrimary || e.button !== 0) return;
    const id = e.pointerId, from = [e.clientX, e.clientY], box = tile.getBoundingClientRect(), root = document.body;
    const width = turned ? box.height : box.width, height = turned ? box.width : box.height;
    let ghost, svg, line, targets = [], aim = null, frame = 0, at = from;
    live = true;
    function lift() {
      targets = aims().filter((t) => t.el).map((t) => ({ ...t, box: t.el.getBoundingClientRect() }));
      ghost = new Image();
      ghost.src = src;
      ghost.className = "hwatuGhost";
      Object.assign(ghost.style, { position: "fixed", left: -width / 2 + "px", top: -height / 2 + "px", width: width + "px", height: height + "px", zIndex: 70, pointerEvents: "none", borderRadius: "5px", opacity: ".92", willChange: "transform", boxShadow: "0 10px 18px #000a" });
      svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "hwatuArrow");
      svg.setAttribute("aria-hidden", "true");
      Object.assign(svg.style, { position: "fixed", inset: "0", width: "100vw", height: "100dvh", zIndex: 71, pointerEvents: "none", overflow: "visible" });
      svg.innerHTML = '<path fill="none" stroke="#3b1d05" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path fill="none" stroke="#ffd84d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
      line = [...svg.children];
      root.append(svg, ghost);
      tile.style.opacity = ".35";
      for (const t of targets) t.el.classList.add("aimable");
    }
    // Forward means nearer to a target than the hand was; so it works for any place of the hand and any turn of the page.
    function draw() {
      frame = 0;
      const [x, y] = at, far = (t, p) => { const c = centre(t.box); return Math.hypot(c[0] - p[0], c[1] - p[1]); };
      ghost.style.transform = "translate(" + x + "px," + y + "px) rotate(" + (turned ? 96 : 6) + "deg)";
      // The pull's direction chooses, unless the finger already lies on a target.
      const pull = Math.atan2(y - from[1], x - from[0]), off = (t) => { const c = centre(t.box), d = Math.abs(Math.atan2(c[1] - from[1], c[0] - from[0]) - pull); return Math.min(d, 2 * Math.PI - d); };
      const over = targets.find((t) => x >= t.box.left && x <= t.box.right && y >= t.box.top && y <= t.box.bottom);
      const near = targets.reduce((a, t) => (!a || off(t) < off(a) ? t : a), null);
      const hit = over || (near && far(near, from) - far(near, at) > Math.min(44, height * 0.45) ? near : null);
      if (hit !== aim) { aim?.el.classList.remove("aimed"); hit?.el.classList.add("aimed"); aim = hit; }
      if (!aim) return line.forEach((p) => p.setAttribute("d", ""));
      const [sx, sy] = centre(box), [tx, ty] = centre(aim.box), length = Math.hypot(tx - sx, ty - sy) || 1, bend = Math.min(40, length * 0.16);
      const mx = (sx + tx) / 2 + ((ty - sy) / length) * bend, my = (sy + ty) / 2 - ((tx - sx) / length) * bend, a = Math.atan2(ty - my, tx - mx), head = 20;
      const wing = (d) => (tx - head * Math.cos(a + d)).toFixed(1) + " " + (ty - head * Math.sin(a + d)).toFixed(1);
      const d = "M" + sx + " " + sy + "Q" + mx + " " + my + " " + tx + " " + ty + "M" + wing(0.6) + "L" + tx + " " + ty + "L" + wing(-0.6);
      line.forEach((p) => p.setAttribute("d", d));
    }
    function move(m) {
      if (m.pointerId !== id) return;
      at = [m.clientX, m.clientY];
      if (!ghost) { if (Math.hypot(at[0] - from[0], at[1] - from[1]) < 9) return; lift(); }
      frame ||= requestAnimationFrame(draw);
    }
    function end(m) {
      if (m.pointerId !== id) return;
      for (const [type, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]]) removeEventListener(type, f, true);
      live = null;
      if (!ghost) return;
      cancelAnimationFrame(frame);
      if (m.type === "pointerup") { at = [m.clientX, m.clientY]; draw(); }
      const value = m.type === "pointerup" ? aim?.value : undefined;
      ghost.remove();
      svg.remove();
      tile.style.opacity = "";
      for (const t of targets) t.el.classList.remove("aimable", "aimed");
      // The browser may still send a click for the same touch; it must not count as a tap on the card.
      const stop = (c) => { c.stopPropagation(); c.preventDefault(); };
      addEventListener("click", stop, true);
      setTimeout(() => removeEventListener("click", stop, true), 60);
      done(value);
    }
    for (const [type, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]]) addEventListener(type, f, true);
  }
  return { start };
})();
