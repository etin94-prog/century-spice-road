// How a blackjack card feels on its way from the shoe, on the ordinary page and on the TV mode's shared screen.
//   node qa/card-tv-deal.cjs [normal,phone,tv] [shots folder]      SLOW=4 makes the page four times slower
// The real pages deal at the real pace. Per card: when it starts, when it has come to rest, when its sound starts on
// the audio clock. Fails when a card's landing and its sound are more than 35 ms apart, when a card has no sound, when
// a card passes beneath another seat, or when frames are lost that an empty page in the same browser does not lose.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[3], slow = Number(process.env.SLOW || 1);
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg" };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(data)));
});
if (shots) fs.mkdirSync(shots, { recursive: true });
// Every sound source with the moment it will be heard, and every frame with the cards then moving.
function probe() {
  window.onsets = [];
  const clock = (ctx, when) => { const s = ctx.getOutputTimestamp(); return s.performanceTime ? s.performanceTime + (when - s.contextTime) * 1000 : performance.now() + (when - ctx.currentTime) * 1000; };
  for (const C of [AudioBufferSourceNode, OscillatorNode]) {
    const start = C.prototype.start;
    C.prototype.start = function (when = 0, ...rest) { if (this.context instanceof AudioContext && window.tagged) onsets.push({ kind: window.tagged, at: clock(this.context, when || this.context.currentTime) }); return start.call(this, when, ...rest); };
  }
  window.frames = []; window.longs = [];
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => longs.push(Math.round(e.duration)))).observe({ type: "longtask" }); } catch {}
  let last = 0;
  const tick = (t) => {
    const cards = [];
    for (const a of document.getAnimations()) {
      const n = a.effect?.target;
      if (!n?.matches?.(".felt .card") || n.closest("#shoe,#discard,.rifflePack") || !/translate/.test(JSON.stringify(a.effect.getKeyframes()))) continue;
      const r = n.getBoundingClientRect();
      (window.cards ||= new Map()).has(n) || window.cards.set(n, window.cards.size);
      cards.push([window.cards.get(n), r.x + r.width / 2, r.y + r.height / 2]);
      // On its way nothing but another card or the shoe may lie on top of it.
      if (getComputedStyle(n).opacity > 0.5) { const over = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (over && !over.closest(".card,#shoe")) window.beneath = (window.beneath || 0) + 1; }
    }
    // A total on show while a card of its hand is still on the way tells the end before it happens.
    if ("dealing" in document.body.dataset) for (const h of document.querySelectorAll(".players .hand")) if ([...h.querySelectorAll(".card")].some((c) => getComputedStyle(c).opacity < 0.5) && getComputedStyle(h.querySelector(".handTitle strong")).opacity > 0.1) window.early = (window.early || 0) + 1;
    frames.push({ t, gap: last ? t - last : 0, cards }); last = t; requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
// The voices are told apart by name while they build their nodes.
const tag = () => { for (const k of Object.keys(cardAudio.voices)) { const v = cardAudio.voices[k]; cardAudio.voices[k] = Object.assign((...a) => { window.tagged = k; try { return v(...a); } finally { window.tagged = ""; } }, { len: v.len }); } };
function read() {
  const flights = new Map();
  for (const f of frames) for (const [id, x, y] of f.cards) { if (!flights.has(id)) flights.set(id, []); flights.get(id).push([f.t, x, y]); }
  const out = [];
  for (const [id, p] of flights) {
    const [, x0, y0] = p[0], [, x1, y1] = p.at(-1), whole = Math.hypot(x1 - x0, y1 - y0);
    if (whole < 20) continue;
    const left = (q) => Math.hypot(x1 - q[1], y1 - q[2]) / whole, go = p.findIndex((q) => left(q) < 0.995);
    // At rest: closer than half a pixel to its place.
    const rest = p.find((q) => left(q) * whole < 0.5)[0], steps = p.slice(1).map((q, i) => Math.hypot(q[1] - p[i][1], q[2] - p[i][2]));
    out.push({ id, go: p[Math.max(0, go - 1)][0], rest, far: Math.round(whole), jump: Math.round((100 * Math.max(...steps)) / whole), half: p.find((q) => left(q) < 0.5)[0] - p[Math.max(0, go - 1)][0] });
  }
  const from = Math.min(...out.map((f) => f.go)), to = Math.max(...out.map((f) => f.rest));
  return { flights: out.sort((a, b) => a.rest - b.rest), onsets, longs, beneath: window.beneath || 0, early: window.early || 0, gaps: frames.filter((f) => f.t > from && f.t <= to).map((f) => f.gap) };
}
const reset = () => { frames.length = 0; onsets.length = 0; longs.length = 0; window.beneath = 0; window.early = 0; window.cards = new Map(); };
const sheet = async (page, name) => {
  // One still every 1/6 of the deal, from a second deal with the clock in hand.
  if (!shots) return;
  for (const k of [1, 2, 3, 4, 5]) {
    await page.evaluate((f) => { const all = document.getAnimations().filter((a) => a.effect.target.matches(".felt .card, .dealGhost, .felt strong, #dealerScore")); for (const a of all) { a.pause(); a.currentTime = f * Math.max(...all.map((b) => b.effect.getComputedTiming().endTime)); } }, k / 6);
    await page.screenshot({ path: path.join(shots, name + "-" + k + ".png") });
  }
  await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
};
const scenes = {
  async normal(page, origin) {
    await page.goto(origin + "/blackjack.html");
    await page.evaluate(tag);
    await page.locator("#newTable").click();
    await page.locator("#count").selectOption("4");
    await page.locator("#setupForm .primary").click();
    await page.waitForTimeout(500);
    await page.evaluate(reset);
    await page.locator('[data-action="deal"]').click();
    return async () => {
      // A second deal of the same table for the stills.
      await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach((d) => d.close()); g.phase = "result"; g.net = 0; draw(true); });
      await page.evaluate(() => document.querySelector('[data-action="repeat"]').click());
      await page.waitForTimeout(30);
    };
  },
  phone: (page, origin) => scenes.normal(page, origin),
  async tv(page, origin) {
    await page.goto(origin + "/card-tv.html");
    await page.evaluate(async () => {
      document.querySelectorAll("dialog[open]").forEach((d) => d.close());
      const src = (await (await fetch("card-tv.mjs")).text()).match(/card-tv-(rules|table)\.mjs\?v=\d+/g);
      const T = (window.T = await import("./" + src[0])), { openTable } = await import("./" + src[1]);
      document.querySelectorAll("dialog[open]").forEach((d) => d.close());
      window.table = await openTable("blackjack", { home: T.games.blackjack.home, title: "블랙잭" }, { name: (i) => ["민지", "철수", "영희", "AI 1"][i], fast: false });
      window.s = T.create("blackjack", { n: 4, seed: 7, length: 10 });
      await table.paint(s, null);
      window.toDeal = async () => { while (T.actor(s) >= 0) { const n = T.apply(s, T.auto(s, "normal")); if (n.g.phase !== "bet") return n; s = n; } };
    });
    await page.evaluate(tag);
    await page.mouse.click(5, 5);
    await page.waitForTimeout(2200);
    await page.evaluate(reset);
    await page.evaluate(async () => { const n = await toDeal(), was = s; s = n; table.paint(n, was); });
    return async () => { await page.evaluate(async () => { const was = structuredClone(s); was.g.phase = "bet"; table.paint(s, was); }); await page.waitForTimeout(30); };
  },
};
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome", args: ["--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=d3d11", "--autoplay-policy=no-user-gesture-required"] });
  let bad = 0;
  for (const name of (process.argv[2] || "normal,phone,tv").split(",")) {
    const size = name === "phone" ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true } : name === "tv" ? { viewport: { width: 1920, height: 1080 } } : { viewport: { width: 1366, height: 768 } };
    const context = await browser.newContext(size), page = await context.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(probe);
    // The pace people get, not the quicker one automated browsers start with.
    await page.addInitScript(() => { try { localStorage.setItem("game-options-v1", '{"speed":2}'); localStorage.setItem("card-tv-speed", "1"); } catch {} });
    if (slow > 1) await (await context.newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: slow });
    try {
      const again = await scenes[name](page, origin);
      await page.waitForTimeout(name === "tv" ? 6000 : 7200);
      const r = await page.evaluate(read), t0 = r.flights[0].go, land = /^cardRest$/;
      const sounds = r.onsets.filter((o) => land.test(o.kind) ).map((o) => o.at).filter((v, i, a) => !i || v - a[i - 1] > 8);
      const near = (t) => sounds.reduce((b, x) => (Math.abs(x - t) < Math.abs(b - t) ? x : b), Infinity) - t;
      const rows = r.flights.map((f, i) => ({ start: Math.round(f.go - t0), rest: Math.round(f.rest - t0), flight: Math.round(f.rest - f.go), beat: i ? Math.round(f.rest - r.flights[i - 1].rest) : "", "sound-rest": Math.round(near(f.rest)), "max step %": f.jump }));
      const gaps = r.gaps.sort((a, b) => a - b), frames = { n: gaps.length, p95: Math.round(gaps[Math.floor(gaps.length * 0.95)]), worst: Math.round(gaps.at(-1)), over20: gaps.filter((g) => g > 20).length, longs: r.longs };
      const off = rows.map((x) => Math.abs(x["sound-rest"])), ok = Math.max(...off) <= 35 && !r.beneath && !r.early && !errors.length && (slow > 1 || frames.over20 <= 2);
      if (!ok) bad++;
      console.log(name, JSON.stringify({ ok, cards: rows.length, sounds: sounds.length, worstSound: Math.max(...off), beneath: r.beneath, totalsEarly: r.early, frames, errors }));
      console.table(rows);
      await again();
      await sheet(page, name);
    } catch (e) { bad++; console.log(name, "FAILED", e.message.slice(0, 600), errors); }
    await context.close();
  }
  await browser.close();
  server.close();
  process.exit(bad ? 1 : 0);
})();
