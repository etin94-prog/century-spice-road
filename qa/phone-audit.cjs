// A small-phone audit of every table: 360 x 640 touch screen, CPU slowed 4x (a budget phone).
// Per page: time until the table can be touched, sideways overflow, live controls under 40 css px,
// visible text under 11 px, frames per second while a canvas table runs, and page errors.
// PAGES=list overrides the page list; OUT=file writes the rows as JSON.
const { chromium } = require("playwright");
const fs = require("node:fs");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
const W = Number(process.env.W || 360), H = Number(process.env.H || 640), SLOW = Number(process.env.SLOW || 4);
const pages = (process.env.PAGES ? process.env.PAGES.split(",") : [
  "index.html",
  ...Array.from({ length: 51 }, (_, i) => "world-table.html?game=" + (i + 1)),
  "second.html", "blackjack.html", "card-table.html?game=poker", "card-table.html?game=hula", "tichu.html",
  "catan.html?mode=classic", "splendor.html?mode=base", "vegas.html", "spice.html", "salon.html?game=go",
]);
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => localStorage.setItem("lesson-seen", "1"));
  const rows = [];
  for (const path of pages) {
    const p = await ctx.newPage(), errors = [];
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
    const cdp = await ctx.newCDPSession(p);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
    const t0 = Date.now();
    let ready = -1;
    try {
      await p.goto(base + path, { waitUntil: "domcontentloaded", timeout: 60000 });
      await p.waitForFunction(() => {
        const live = [...document.querySelectorAll("button, a[href], canvas, [role=button]")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight; });
        return live.length > 2 && document.readyState !== "loading";
      }, null, { timeout: 60000 });
      ready = Date.now() - t0;
    } catch {}
    await p.waitForTimeout(1500);
    // Lesson overlays and dialogs that open by themselves are closed first.
    await p.evaluate(() => { for (const d of document.querySelectorAll("dialog[open]")) d.close(); });
    const m = await p.evaluate(async () => {
      const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && s.visibility !== "hidden" && s.opacity !== "0" && !e.closest("[inert],[hidden],[aria-hidden=true]"); };
      const controls = [...document.querySelectorAll("button:not(:disabled), a[href], input, select, [role=button]")].filter(vis);
      const small = controls.filter((e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height) < 40; })
        .map((e) => { const r = e.getBoundingClientRect(); return (e.getAttribute("aria-label") || e.textContent || e.id || e.className).trim().slice(0, 14) + " " + Math.round(r.width) + "x" + Math.round(r.height); });
      const tiny = [];
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const n = walk.currentNode, el = n.parentElement;
        if (!n.textContent.trim() || !el || !vis(el)) continue;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        // 0 px text is hidden on purpose (a glyph the board draws instead, read by screen readers)
        if (fs > 0 && fs < 11) tiny.push(n.textContent.trim().slice(0, 12) + " " + fs.toFixed(1) + "px");
      }
      let fps = null;
      if (document.querySelector("canvas.arena, canvas")) {
        let n = 0; const stop = performance.now() + 3000;
        await new Promise((done) => { const f = () => { n++; performance.now() < stop ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
        fps = Math.round(n / 3);
      }
      return { overflow: document.documentElement.scrollWidth - innerWidth, controls: controls.length, small, tiny: [...new Set(tiny)], fps };
    });
    const row = { path, ready, ...m, smallCount: m.small.length, errors };
    rows.push(row);
    console.log(path.padEnd(28), "ready", ready, "ms · overflow", m.overflow, "· small", m.small.length + "/" + m.controls, "· tiny", m.tiny.length, m.fps !== null ? "· fps " + m.fps : "", errors.length ? "· ERR " + errors[0] : "");
    await p.close();
  }
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(rows, null, 1));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
