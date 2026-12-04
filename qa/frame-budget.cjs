// Frame budget of the action tables on a budget phone: 360 x 640 touch screen, CPU slowed 4x.
// A finger keeps moving on the field while each table plays for a few seconds; every
// requestAnimationFrame callback is timed, so the figure is the script work per frame, not
// only the frame count (which stays at 60 whenever the work fits). A frame over 16.7 ms of
// script is a dropped frame on a 60 Hz phone.
const { chromium } = require("playwright");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
const SLOW = Number(process.env.SLOW || 4), MS = Number(process.env.MS || 5000);
const ids = (process.env.ONLY || "31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,48").split(",");
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const ctx = await b.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => {
    localStorage.setItem("lesson-seen", "1");
    const raf = window.requestAnimationFrame.bind(window);
    window.__frames = [];
    window.requestAnimationFrame = (f) => raf((t) => {
      const s = performance.now();
      try { f(t); } finally { if (window.__on) window.__frames.push([t, performance.now() - s]); }
    });
  });
  const rows = [];
  for (const id of ids) {
    const page = /^\d+$/.test(id) ? "world-table.html?game=" + id : id;
    const p = await ctx.newPage(), errors = [];
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 100)));
    const cdp = await ctx.newCDPSession(p);
    await p.goto(base + page);
    await p.waitForTimeout(1200);
    await p.evaluate(() => { for (const d of document.querySelectorAll("dialog[open]")) d.close(); });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
    const r = await p.evaluate(() => { const c = document.querySelector("canvas.arena, canvas"); if (!c) return null; const q = c.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; });
    if (!r) { console.log(id.padEnd(4), "no canvas"); await p.close(); continue; }
    const at = (u, v) => ({ x: r.x + r.w * u, y: r.y + r.h * v, id: 1 });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at(0.5, 0.75)] });
    await p.evaluate(() => { window.__frames = []; window.__on = true; });
    const until = Date.now() + MS;
    for (let t = 0; Date.now() < until; t++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [at(0.5 + 0.35 * Math.sin(t * 0.3), 0.7 + 0.2 * Math.sin(t * 0.17))] });
      if (t % 15 === 14) {
        // a short tap now and then (a swing, a shot, a throw)
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at(0.5, 0.75)] });
      }
      await p.waitForTimeout(30);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    const f = await p.evaluate(() => { window.__on = false; return window.__frames; });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    // Frames: group callbacks by their frame time stamp.
    const per = new Map();
    for (const [t, d] of f) per.set(t, (per.get(t) || 0) + d);
    const work = [...per.values()].sort((a, c) => a - c);
    const stamps = [...per.keys()].sort((a, c) => a - c);
    const gaps = stamps.slice(1).map((t, i) => t - stamps[i]).sort((a, c) => a - c);
    const q = (list, k) => (list.length ? list[Math.min(list.length - 1, Math.floor(list.length * k))] : 0);
    const row = {
      id,
      fps: Math.round((stamps.length / MS) * 1000),
      workAvg: +(work.reduce((a, c) => a + c, 0) / (work.length || 1)).toFixed(1),
      workP95: +q(work, 0.95).toFixed(1),
      over16: work.filter((d) => d > 16.7).length,
      gapP95: +q(gaps, 0.95).toFixed(1),
      errors,
    };
    rows.push(row);
    console.log(String(id).padEnd(4), "fps", row.fps, "· script/frame avg", row.workAvg, "ms · p95", row.workP95, "ms · over 16.7ms", row.over16 + "/" + work.length, "· frame gap p95", row.gapP95, "ms", errors.length ? "· ERR " + errors[0] : "");
    await p.close();
  }
  if (process.env.JSON) require("node:fs").writeFileSync(process.env.JSON, JSON.stringify(rows, null, 1));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
