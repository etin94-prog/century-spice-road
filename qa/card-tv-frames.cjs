// The popular card games in TV mode the way a family plays them: a tablet and up to four phones held differently, all
// connected to one room on the Firebase emulator, at the real pace. Two things are measured on every screen:
//   look   - nothing cut off, no button too small for a finger, no text wider than its box, pictures of every phase;
//   frames - requestAnimationFrame gaps while playing, beside an empty page in the same browser: what the empty page
//            loses as well is the computer's fault. SLOW=4 makes the shared screen and phone 1 four times slower.
//   TV_EMULATOR="9001,9199" node qa/card-tv-frames.cjs [games] [shots folder] [1280x800]
// PLAY_SECONDS (24). Fails on look problems, page errors, or a screen under 55 frames where the empty page holds 58.
const fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[3] === "-" ? "" : process.argv[3], [W, H] = (process.argv[4] || "1280x800").split("x").map(Number);
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg" };
// The control: a page with nothing but one card-sized square sliding about, so the browser has to draw every frame.
const control = '<!doctype html><title>control</title><style>body{background:#134}i{position:absolute;width:80px;height:120px;background:#eee;animation:m 1s infinite alternate}@keyframes m{to{transform:translate(260px,150px)}}</style><i></i>';
const server = http.createServer((req, res) => {
  if (req.url === "/control") return res.writeHead(200, { "Content-Type": "text/html" }).end(control);
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(data)));
});
const plan = { blackjack: 4, poker: 4, hula: 4, gostop: 3, tichu: 4 };
const games = process.argv[2] && process.argv[2] !== "-" ? process.argv[2].split(",") : Object.keys(plan);
const seconds = Number(process.env.PLAY_SECONDS || 24), slow = Number(process.env.SLOW || 1);
const guests = [["민지", 412, 915], ["아주긴이름을쓰는철수", 360, 640], ["가로", 844, 390], ["영희", 390, 664]];
if (shots) fs.mkdirSync(shots, { recursive: true });
// The gap before each frame, and whether something was moving then.
const recorder = () => {
  window.frames_ = [];
  let last = 0;
  const tick = (t) => { if (last) frames_.push([t - last, document.getAnimations?.().some((a) => a.playState === "running") ? 1 : 0]); last = t; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  window.long_ = [];
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => long_.push(Math.round(e.duration)))).observe({ type: "longtask" }); } catch {}
};
const sum = (list) => {
  const time = list.reduce((n, [g]) => n + g, 0), sorted = list.map(([g]) => g).sort((a, b) => a - b);
  return { fps: time ? +((1000 * list.length) / time).toFixed(1) : 0, p95: +(sorted[Math.floor(sorted.length * 0.95)] || 0).toFixed(1), worst: Math.round(sorted.at(-1) || 0), over33: list.filter(([g]) => g > 33.4).length };
};
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port, emulator = process.env.TV_EMULATOR || "1";
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome", args: ["--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=d3d11"] });
  let bad = 0;
  for (const game of games) {
    const errors = [], problems = new Set(), contexts = [], seen = new Set();
    let stage = "setup";
    const open = async (name, options) => {
      const context = await browser.newContext(options), page = await context.newPage();
      contexts.push(context);
      page.setDefaultTimeout(25000);
      page.on("pageerror", (e) => errors.push(name + ": " + e.message));
      page.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(origin) && !/favicon/.test(r.url())) errors.push(name + ": " + r.status() + " " + r.url()); });
      await page.addInitScript(recorder);
      return page;
    };
    const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(shots, game + "-" + W + "-" + name + ".png") }); };
    try {
      const empty = await open("empty", { viewport: { width: 400, height: 300 } });
      await empty.goto(origin + "/control");
      const gpu = await empty.evaluate(() => { const g = document.createElement("canvas").getContext("webgl"), x = g?.getExtension("WEBGL_debug_renderer_info"); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : "none"; });
      const tv = await open("tv", { viewport: { width: W, height: H }, hasTouch: true, deviceScaleFactor: 1.5 });
      await tv.goto(origin + "/card-tv.html?game=" + game + "&emulator=" + emulator);
      const n = plan[game], pick = (label, value) => tv.locator("#tvLobby label", { hasText: label }).locator("select").selectOption(value);
      await pick("참가할 폰", String(n));
      await pick("전체 인원", String(n));
      await shot(tv, "tv-0setup");
      await tv.getByRole("button", { name: "TV 방 만들기" }).tap();
      const invite = await tv.locator("#tvLobby button[data-url]").getAttribute("data-url");
      stage = "join";
      const phones = [];
      for (const [i, [name, w, h]] of guests.slice(0, n).entries()) {
        const page = await open("phone " + (i + 1), { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
        await page.goto(invite);
        if (!i || w > h) await shot(page, "phone" + (i + 1) + "-0join");
        await page.locator("#padName").fill(name);
        await page.locator("#padEnter").tap();
        if (i === n - 2) { await page.locator("#padWait:not([hidden])").waitFor(); await tv.waitForFunction((k) => document.querySelectorAll("#tvLobby li.joined").length === k, n - 1); await shot(tv, "tv-1lobby"); await shot(page, "phone" + (i + 1) + "-1wait"); }
        phones.push(page);
      }
      for (const p of phones) await p.locator("#padPlay:not([hidden])").waitFor();
      const screens = [["tv", tv], ...phones.map((p, i) => ["phone" + (i + 1), p])];
      if (slow > 1) for (const [, p] of screens.slice(0, 2)) await (await p.context().newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: slow });
      const drain = async () => Object.fromEntries(await Promise.all([["empty", empty], ...screens].map(async ([k, p]) => [k, await p.evaluate(() => ({ f: frames_.splice(0), l: long_.splice(0) }))])));
      stage = "play";
      await tv.waitForTimeout(700);
      if (process.env.TRACE) await browser.startTracing(tv, { path: process.env.TRACE + "-" + game + ".json", categories: ["toplevel", "devtools.timeline", "disabled-by-default-devtools.timeline", "gpu", "cc", "blink.user_timing"] });
      await drain();
      const all = Object.fromEntries(["empty", ...screens.map(([k]) => k)].map((k) => [k, { f: [], l: [] }]));
      const keep = async () => { for (const [k, v] of Object.entries(await drain())) { all[k].f.push(...v.f); all[k].l.push(...v.l); } };
      for (const until = Date.now() + seconds * 1000; Date.now() < until; ) {
        for (const p of phones) await step(p, game);
        await tv.waitForTimeout(300);
        const s = await tv.evaluate(() => cardTvQA.state.g.phase + (cardTvQA.state.g.street ?? ""));
        const mine = (await Promise.all(phones.map((p) => p.evaluate(() => document.body.classList.contains("mine"))))).indexOf(true), key = s + mine;
        if (shots || slow === 1) if (!seen.has(key) && seen.size < 14) {
          // A picture or a check costs frames of its own, so the clock stands still for it.
          await keep();
          seen.add(key);
          await tv.waitForTimeout(500);
          await shot(tv, "tv-" + seen.size + key);
          for (const [i, p] of phones.entries()) {
            for (const x of await p.evaluate(look)) problems.add("phone" + (i + 1) + " " + s + ": " + x);
            if (i === mine || seen.size < 3) await shot(p, "phone" + (i + 1) + "-" + seen.size + key);
          }
          for (const x of await tv.evaluate(look)) problems.add("tv " + s + ": " + x);
          await drain();
        }
      }
      await keep();
      if (process.env.TRACE) await browser.stopTracing();
      const report = {};
      for (const [k, v] of Object.entries(all)) {
        const moving = v.f.filter(([, m]) => m);
        report[k] = { ...sum(v.f), moving: moving.length > 30 ? sum(moving).fps : null, longTasks: v.l.length, longest: Math.max(0, ...v.l) };
        if (k !== "empty" && slow === 1 && report.empty.fps > 58 && report[k].fps < 55) problems.add(k + " runs at " + report[k].fps);
      }
      if (problems.size || errors.length) bad++;
      console.log(JSON.stringify({ game, screen: W + "x" + H, slow, gpu, ok: !problems.size && !errors.length, problems: [...problems], errors: errors.slice(0, 4) }));
      console.table(report);
    } catch (e) {
      bad++;
      console.log(JSON.stringify({ game, stage, error: e.message.slice(0, 500), errors: errors.slice(0, 3), problems: [...problems] }));
      if (shots) for (const [k, c] of contexts.entries()) for (const p of c.pages()) await p.screenshot({ path: path.join(shots, game + "-" + W + "-fail" + k + ".png") }).catch(() => {});
    } finally {
      await Promise.all(contexts.map((c) => c.close().catch(() => {})));
    }
  }
  await browser.close();
  server.close();
  process.exit(bad ? 1 : 0);
})();
// Runs in the page: what a player could not read or not press.
function look() {
  const wrong = [], phone = !!document.getElementById("padPlay"), name = (e) => (e.id || e.className || e.tagName) + " '" + (e.textContent || "").trim().slice(0, 18) + "'";
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== "hidden" && e.checkVisibility({ opacityProperty: true }); };
  const turned = document.documentElement.classList.contains("pad-rotated");
  if (!turned && document.documentElement.scrollWidth > innerWidth + 1) wrong.push("runs off sideways");
  for (const e of document.querySelectorAll("button, select, summary")) if (shown(e)) {
    const r = e.getBoundingClientRect(), card = e.matches(".pc");
    if (Math.min(r.width, r.height) < (phone ? 40 : 34) && !card) wrong.push("small " + Math.round(r.width) + "x" + Math.round(r.height) + " " + name(e));
    if (!turned && (r.left < -1 || r.right > innerWidth + 1)) wrong.push("cut off " + name(e));
    if (!card && !e.matches(".tile") && e.scrollWidth > e.clientWidth + 2) wrong.push("text wider than its button " + name(e));
  }
  for (const e of document.querySelectorAll("#padPrompt, #padTitle, #padSeat, .pc-total strong, .tvName > span, .tvMoney strong, #message, #msg, #street, #pot, #tvRound, h1")) if (shown(e) && getComputedStyle(e).display !== "inline" && getComputedStyle(e).textOverflow !== "ellipsis" && e.scrollWidth > e.clientWidth + 2) wrong.push("text cut " + name(e));
  // On your turn the first thing to press or lift should be on the screen without scrolling.
  if (phone && document.body.classList.contains("mine")) {
    const first = document.querySelector(".pc-hand button, #padMoves button, .pc-pile");
    if (first && first.getBoundingClientRect().top > innerHeight - 30) wrong.push("first choice below the screen " + name(first));
  }
  for (const i of document.images) if (i.complete && !i.naturalWidth && shown(i)) wrong.push("missing picture " + i.src);
  return wrong;
}
// Any sensible choice, at the pace of a quick player.
async function step(page, game) {
  const x = await page.evaluate(() => ({ mine: document.body.classList.contains("mine"), exchange: /세 장을 순서대로/.test(padPrompt.textContent), keys: [...document.querySelectorAll("#padMoves button:not(:disabled)")].map((b) => b.textContent), up: document.querySelectorAll('.pc-hand [aria-pressed="true"]').length, cards: document.querySelectorAll(".pc-hand button").length }));
  if (!x.mine) return;
  const tap = (q) => page.locator(q).first().tap({ timeout: 1500 }).catch(() => {});
  if (await page.locator("#padMoves button.main:not(:disabled)").count()) return tap("#padMoves button.main:not(:disabled)");
  // GoStop: a pile that can be taken is touched on the table itself.
  if (await page.locator(".pc-table .aim").count()) return tap(".pc-table .aim");
  if (x.exchange) return tap('.pc-hand button[aria-pressed="false"]');
  const key = (t) => page.locator("#padMoves button", { hasText: t }).first().tap({ timeout: 1500 }).catch(() => {});
  for (const t of ["버리기", "가능한 패", "6장 더", "스탠드", "콜", "체크", "보험 패스", "넘기기", "한 장 받기"]) if (x.keys.some((k) => k.includes(t)) && !(t === "스탠드" && Math.random() < 0.5)) return key(t);
  if (x.cards && !x.up && ["hula", "gostop"].includes(game)) return tap('.pc-hand button[aria-pressed="false"]');
  if (x.keys.length) return key(x.keys[0]);
  if (x.cards) return tap('.pc-hand button[aria-pressed="false"]');
}
