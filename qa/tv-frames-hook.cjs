// Frame rate of every screen in a TV-mode test, without touching the test: preload this file and every Playwright
// page records its requestAnimationFrame gaps and long tasks, with motion turned back on (the tests ask for reduced
// motion to run fast; a family's TV does not). When a context closes, one line per page:
//   FRAMES {"page":"tv salon.html?game=azul…","fps":59.8,"p95":17.1,"worst":120,"over33":2,"long":1,"control":60}
// "control" is an empty page sliding one square in the same browser over the same time: when it drops too, the
// computer was busy, not the game.
//   node -r ./qa/tv-frames-hook.cjs qa/salon-tv-room.cjs azul
// Frames of the first 1.5 s after each page load are left out (loading is not play).
const Module = require("node:module");
const load = Module._load;
const recorder = () => {
  window.__frames = [];
  window.__long = [];
  const born = performance.now();
  let last = 0;
  const tick = (t) => {
    if (last && t - born > 1500 && document.visibilityState === "visible") window.__frames.push(t - last);
    last = t;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(Math.round(e.duration)))).observe({ type: "longtask" }); } catch {}
};
const sum = (gaps) => {
  const time = gaps.reduce((n, g) => n + g, 0), sorted = [...gaps].sort((a, b) => a - b);
  return { fps: time ? +((1000 * gaps.length) / time).toFixed(1) : 0, p95: +(sorted[Math.floor(sorted.length * 0.95)] || 0).toFixed(1), worst: Math.round(sorted.at(-1) || 0), over33: gaps.filter((g) => g > 33.4).length, n: gaps.length };
};
const control = '<!doctype html><style>body{background:#134}i{position:absolute;width:80px;height:120px;background:#eee;animation:m 1s infinite alternate}@keyframes m{to{transform:translate(260px,150px)}}</style><i></i>';
const drain = (page) => page.evaluate(() => ({ f: (window.__frames || []).splice(0), l: (window.__long || []).splice(0) })).catch(() => null);
let patched = false;
Module._load = function (request, ...rest) {
  const out = load.call(this, request, ...rest);
  if (patched || !/^playwright(-core)?$/.test(request) || !out.chromium) return out;
  patched = true;
  const launch = out.chromium.launch.bind(out.chromium);
  out.chromium.launch = async (...a) => {
    const browser = await launch(...a);
    const empty = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
    await empty.setContent(control);
    await empty.addInitScript(recorder);
    await empty.evaluate(recorder);
    const pages = new Set();
    const report = async (list) => {
      const ctl = await drain(empty);
      const controlFps = ctl ? sum(ctl.f).fps : null;
      for (const page of list) {
        if (!pages.delete(page)) continue;
        const got = await drain(page);
        if (!got || got.f.length < 30) continue;
        let where = "";
        try { const u = new URL(page.url()); where = u.pathname.split("/").pop() + u.search.slice(0, 60); } catch {}
        const vp = page.viewportSize() || {};
        const kind = /tv-pad/.test(where) ? "phone" : "tv";
        console.log("FRAMES " + JSON.stringify({ page: kind + " " + where, size: vp.width + "x" + vp.height, ...sum(got.f), long: got.l.length, longest: Math.max(0, ...got.l), control: controlFps }));
      }
    };
    const newContext = browser.newContext.bind(browser);
    browser.newContext = async (options = {}) => {
      const context = await newContext({ ...options, reducedMotion: "no-preference" });
      await context.addInitScript(recorder);
      context.on("page", (p) => pages.add(p));
      const newPage = context.newPage.bind(context);
      // PHONE_SLOW=4: phones (mobile contexts) run four times slower, like a budget phone. TV_SLOW likewise for the TV.
      const slow = Number((options.isMobile ? process.env.PHONE_SLOW : process.env.TV_SLOW) || 1);
      context.newPage = async (...b) => {
        const p = await newPage(...b);
        pages.add(p);
        if (slow > 1) await (await context.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: slow }).catch(() => {});
        return p;
      };
      const close = context.close.bind(context);
      context.close = async (...b) => { await report(context.pages()); return close(...b); };
      return context;
    };
    const closeAll = browser.close.bind(browser);
    browser.close = async (...b) => { await report([...pages]); return closeAll(...b); };
    return browser;
  };
  return out;
};
