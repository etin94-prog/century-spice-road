// The phone controller of a card TV table on a poor connection, without a room: tv-room.js is replaced by a stub that
// hands out one Blackjack view.   node qa/tv-pad-loading.cjs [shots folder | -] [chrome|net|safari]
//   - in all five games full screen, landscape and settings are on the phone before joining, at the table and with the
//     page scrolled to its end; the choices can be reached: upright, sideways and turned by the page, in Chrome and
//     (when installed) Safari's engine; where full screen is not supported the button says what to do,
//   - Chrome turns the phone itself (full screen and a lock) and never the page, which a Galaxy S26 cut off at the width
//     of the phone; a refused lock is said; only a browser without the lock (an iPhone) turns the page,
//   - a file that fails once, or hangs, is asked for again; sounds that never arrive hold nothing up,
//   - a table file that never arrives is said so, with a button to load again; the options stay.
const assert = require("node:assert/strict"), fs = require("node:fs"), http = require("node:http"), path = require("node:path"), { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[2] !== "-" && process.argv[2], part = process.argv[3];
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml" };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(data)));
});
if (shots) fs.mkdirSync(shots, { recursive: true });
(async () => {
  for (const [name, file] of [["CardTable", "card-table-engine"], ["Poker", "poker"], ["Hula", "hula"], ["Tichu", "tichu"], ["Blackjack", "blackjack-engine"], ["FriendRules", "friends-engine"]]) globalThis[name] = require("../dist/" + file + ".js");
  const T = await import(pathToFileURL(path.join(root, "card-tv-rules.mjs")));
  const stubFor = (game) => {
    const n = T.games[game].totals.at(-1);
    let s = T.create(game, { n, seed: 5, length: game === "tichu" ? 500 : 5 }), view;
    for (let k = 0; k < 60; k++) { view = { ...T.phoneView(s, 0, (i) => "선수" + (i + 1), true), name: "수민", seat: 0, rev: 1 }; if (view.mine) break; s = T.apply(s, T.auto(s, "Medium")); }
    assert(view.mine, game + ": no turn for the first seat");
    return "const TvRoom={validId:()=>true,connect:async()=>({database:0,db:{ref:()=>0,get:async()=>({val:()=>'cards:" + game + "'})}}),seatOf:async()=>-1,join:async()=>({seat:0,meta:{edition:'cards:" + game + "',needed:2}}),watchSeats(){},watchView(r,s,f){setTimeout(()=>f(" + JSON.stringify(view) + "),200)},send:async()=>{}}";
  };
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port;
  let bad = 0;
  async function one(browser, engine, { game = "blackjack", size = [390, 844], wide = false, lock, file, how, times = 99 }) {
    const name = [engine, game, size.join("x"), wide ? "wide" : "", lock ? "lock " + lock : "", file ? how + " " + file + (times < 99 ? " x" + times : "") : ""].filter(Boolean).join(" ");
    const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, isMobile: true, hasTouch: true }), page = await context.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    try {
      await page.route(/tv-room\.js/, (r) => r.fulfill({ contentType: "text/javascript", body: stubFor(game) }));
      let n = 0;
      if (file) await page.route((url) => url.pathname.endsWith("/" + file), (r) => (n++ < times ? (how === "hang" ? undefined : r.abort()) : r.continue()));
      await page.addInitScript((w) => localStorage.setItem("tv-pad-options-v1", JSON.stringify({ full: false, wide: w, buzz: 3 })), wide);
      if (lock) await page.addInitScript((how) => {
        if (how === "none") return void (ScreenOrientation.prototype.lock = undefined);
        ScreenOrientation.prototype.lock = async (to) => { if (how === "refused") throw new Error("refused"); window.turned = to; };
      }, lock);
      await page.goto(origin + "/tv-pad.html?room=" + "a".repeat(32), { waitUntil: "commit" });
      await page.locator("#padName").fill("수민");
      await page.waitForFunction(() => document.getElementById("padEnter").onclick);
      const buttons = async (when) => {
        const seen = await page.evaluate(() => ["#optFull", "#optWide", "#cardAudioSettings"].map((s) => {
          const b = document.querySelector(s)?.getBoundingClientRect();
          return s + (b && b.width > 20 && b.left >= -1 && b.top >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1 ? " ok" : " missing");
        }));
        assert.equal(await page.locator("#padGear").count(), 0, "two settings buttons");
        assert(!seen.some((s) => / missing/.test(s)), when + ": " + seen.join());
      };
      if (file !== "tv-pad-options.js") { await page.locator("#padBar").waitFor(); await buttons("before joining"); }
      await page.locator("#padEnter").tap();
      const lost = file === "tv-pad-cards.js" && times === 99;
      await page.locator(lost ? "#padWait button" : "#padMoves button, #padHand button").first().waitFor({ timeout: 32000 });
      if (lost) assert.match(await page.locator("#padWait").textContent(), /불러오지 못했습니다.*다시 불러오기/);
      await buttons("at the table");
      if (wide) {
        const now = () => page.evaluate(() => ({ page: document.documentElement.classList.contains("pad-rotated"), lock: typeof screen.orientation?.lock === "function" && !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen), turned: window.turned, full: !!document.fullscreenElement }));
        const before = await now();
        assert.equal(before.page, !before.lock, "the page is turned where the phone can be, or the other way round");
        if (lock === "none") assert(before.page, "nothing turns");
        if (lock === "works" || lock === "refused") {
          await page.locator("#optWide").tap();
          await page.waitForFunction((l) => (l === "works" ? window.turned : document.getElementById("optWideNote").checkVisibility()), lock);
          assert((await now()).full, "not full screen");
          if (lock === "refused") await page.locator("[data-done]").tap();
          else { await page.setViewportSize({ width: size[1] + 120, height: size[0] }); await page.waitForFunction(() => document.documentElement.classList.contains("pad-wide")); assert.equal(await page.locator("#optWide").getAttribute("aria-pressed"), "true"); }
          assert(!(await now()).page);
          await buttons("after 가로");
        }
      }
      await page.evaluate(() => { scrollTo(0, 1e5); document.getElementById("pad").scrollTop = 1e5; });
      await page.waitForTimeout(150);
      await buttons("scrolled down");
      if (await page.evaluate(() => !document.documentElement.requestFullscreen && !document.documentElement.webkitRequestFullscreen)) {
        await page.locator("#optFull").tap();
        assert(await page.locator("#optFullNote").isVisible(), "no word about full screen");
        await page.locator("[data-done]").tap();
      }
      if (!lost) {
        const go = page.locator("#padMoves button, #padHand button").last();
        await go.scrollIntoViewIfNeeded();
        assert(await go.isVisible(), "no choices");
      }
      assert.deepEqual(errors, []);
      if (shots) await page.screenshot({ path: path.join(shots, name.replace(/\W+/g, "-") + ".png") });
      console.log("ok", name);
    } catch (e) {
      bad++;
      if (shots) await page.screenshot({ path: path.join(shots, "FAIL-" + name.replace(/\W+/g, "-") + ".png") }).catch(() => {});
      console.log("FAIL", name, e.message.split("\n")[0], errors.join(" | "));
    }
    await context.close();
  }
  // The heights are what an address bar leaves.
  const sizes = Object.keys(T.games).flatMap((game) => [[390, 664], [320, 480], [740, 300]].map((size) => ({ game, size }))).concat(Object.keys(T.games).map((game) => ({ game, size: [360, 600], wide: true })));
  const locks = Object.keys(T.games).flatMap((game) => ["works", "refused", "none"].map((lock) => ({ game, size: [360, 600], wide: true, lock })));
  const all = async (list, run) => { const left = [...list]; await Promise.all(Array.from({ length: 6 }, async () => { while (left.length) await run(left.shift()); })); };
  const nets = [
    { file: "tv-pad-options.js", how: "drop", times: 1 }, { file: "tv-pad-options.js", how: "hang", times: 1 },
    { file: "tv-pad-cards.js", how: "drop", times: 2 }, { file: "tv-pad-cards.css", how: "drop", times: 1 }, { file: "worldwide-cards.js", how: "hang", times: 2 },
    { file: "card-audio.js", how: "drop" }, { file: "ww-music.js", how: "hang" }, { file: "game-bgm.js", how: "hang" }, { file: "tv-pad-cards.js", how: "drop" },
  ];
  const chrome = await chromium.launch(process.env.CI ? {} : process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: "chrome" });
  if (!part || part === "chrome") await all([...sizes, ...locks], (c) => one(chrome, "chrome", c));
  if (!part || part === "net") await Promise.all(nets.map((c) => one(chrome, "chrome", c)));
  await chrome.close();
  const safari = (!part || part === "safari") && await webkit.launch().catch(() => null);
  if (safari) { await all(sizes, (c) => one(safari, "safari", c)); await safari.close(); } else if (!part || part === "safari") console.log("Safari's engine is not installed: skipped");
  server.close();
  console.log(bad ? bad + " failed" : "all passed");
  process.exit(bad ? 1 : 0);
})();
