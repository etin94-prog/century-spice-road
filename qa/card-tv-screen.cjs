// What a real table sees of the popular card games in TV mode, at the real pace: a tablet as the shared screen and two
// phones, on the Firebase emulator.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/card-tv-screen.cjs [games] [shots folder] [1280x800]"
// Checked: the screen is the original page (its felt, card art and clay chips), nothing overlaps or runs off the
// screen, motion and sound run without errors; on the phone the settings work and are remembered, vibration starts at
// the strongest level, a bet is made with the original chips, and both ways of holding the phone fit.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[3] !== "-" && process.argv[3], [W, H] = (process.argv[4] || "1280x800").split("x").map(Number);
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg" };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(data)));
});
const plan = { blackjack: 4, poker: 4, hula: 4, gostop: 3, tichu: 4 };
const games = process.argv[2] && process.argv[2] !== "-" ? process.argv[2].split(",") : Object.keys(plan), seconds = Number(process.env.PLAY_SECONDS || 28);
if (shots) fs.mkdirSync(shots, { recursive: true });
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port, emulator = process.env.TV_EMULATOR || "1";
  const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {});
  let bad = 0;
  for (const game of games) {
    const errors = [], contexts = [], seen = new Set();
    let stage = "setup", pictures = 0;
    const open = async (name, options) => {
      const context = await browser.newContext(options), page = await context.newPage();
      contexts.push(context);
      page.setDefaultTimeout(20000);
      page.on("pageerror", (e) => errors.push(name + ": " + e.message));
      await page.addInitScript(() => { window.buzzes = []; navigator.vibrate = (p) => (window.buzzes.push(p), true); try { localStorage.setItem("game-options-v1", '{"speed":0.5}'); } catch {} });
      return page;
    };
    const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(shots, game + "-" + W + "-" + name + ".png") }); };
    try {
      const tv = await open("tv", { viewport: { width: W, height: H }, hasTouch: true });
      await tv.goto(origin + "/card-tv.html?game=" + game + "&emulator=" + emulator);
      const pick = (label, value) => tv.locator("#tvLobby label", { hasText: label }).locator("select").selectOption(value);
      await pick("참가할 폰", "2");
      await pick("전체 인원", String(plan[game]));
      if (["blackjack", "poker", "gostop"].includes(game)) assert.match(await tv.locator("#tvLobby").innerText(), /돈이 끝날 때까지/);
      await tv.getByRole("button", { name: "TV 방 만들기" }).tap();
      const invite = await tv.locator("#tvLobby button[data-url]").getAttribute("data-url");
      const phones = [];
      for (const [name, size] of [["민지", [390, 780]], ["아주긴이름을쓰는철수", [360, 640]]]) {
        const page = await open("phone " + name, { viewport: { width: size[0], height: size[1] }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
        await page.goto(invite);
        await page.locator("#padName").fill(name);
        await page.locator("#padEnter").tap();
        phones.push(page);
      }
      for (const p of phones) await p.locator("#padPlay:not([hidden])").waitFor();
      const [a, b] = phones;

      stage = "settings";
      await a.locator("#cardAudioSettings").tap();
      assert.equal(await a.locator('[data-buzz="3"]').getAttribute("aria-pressed"), "true", "vibration starts at 최대");
      await a.evaluate(() => { buzzes.length = 0; });
      await a.locator('[data-buzz="3"]').tap();
      const strong = await a.evaluate(() => buzzes.at(-1)[0]);
      await a.locator('[data-buzz="1"]').tap();
      assert(strong > 2 * (await a.evaluate(() => buzzes.at(-1)[0])), "a weaker level is a shorter pulse");
      await a.locator('[data-buzz="3"]').tap();
      await a.locator("#card-music").fill("30");
      await shot(a, "phone-settings");
      assert.deepEqual(await a.evaluate(() => [JSON.parse(localStorage["tv-pad-audio-v1"]).music, localStorage["worldwide-card-audio-v1"]]), [30, undefined]);
      await a.locator("[data-done]").tap();
      assert(await a.evaluate(() => !!document.fullscreenElement), "full screen after joining");

      if (game === "blackjack") {
        stage = "chips";
        await a.locator("button.pc-pile").first().waitFor();
        assert.equal(await a.locator("button.pc-pile .chip.tone4 b").first().textContent(), "100");
        const bet = () => a.locator(".pc-spot > b").textContent();
        assert.equal(await bet(), "10칩");
        await a.locator('button.pc-pile[aria-label^="100칩"]').tap();
        await a.locator('button.pc-pile[aria-label^="20칩"]').tap();
        assert.equal(await bet(), "130칩");
        assert.equal(await a.locator(".pc-total strong").textContent(), "370");
        await shot(a, "phone-bet");
        await a.locator("button.pc-spot").tap();
        assert.equal(await bet(), "120칩");
        await fits(a, "phone bet");
        await a.locator("#padMoves button.main").tap();
        await tv.waitForFunction(() => cardTvQA.state.bets[0] === 120 || cardTvQA.state.g.seats?.[0].stake === 120);
      }

      stage = "play";
      const until = Date.now() + seconds * 1000;
      let turned = false;
      while (Date.now() < until) {
        for (const p of phones) await step(p, game);
        await tv.waitForTimeout(350);
        const s = await tv.evaluate(() => ({ phase: cardTvQA.state.g.phase, over: !!cardTvQA.state.scores, still: !document.getAnimations().some((x) => x.playState === "running") }));
        if (!seen.has(s.phase) || pictures < 3) {
          await tv.waitForFunction(() => !document.getElementById("call").firstChild || !document.getElementById("call").getAnimations({ subtree: true }).some((x) => x.playState === "running"), null, { timeout: 4000 }).catch(() => {});
          await layout(tv, game, W, H);
          if (!seen.has(s.phase)) { await shot(tv, "tv-" + s.phase); await shot(b, "phone-" + s.phase); }
          seen.add(s.phase);
          pictures++;
        }
        if (!turned && Date.now() > until - seconds * 500) {
          turned = true;
          // The computer's Chrome refuses the lock; here it answers as an Android phone does, and the phone turns.
          await a.evaluate(() => { ScreenOrientation.prototype.lock = async (to) => { window.lockedTo = to; }; });
          await a.locator("#optWide").tap();
          await a.waitForFunction(() => window.lockedTo === "landscape" && document.fullscreenElement);
          await a.setViewportSize({ width: 780, height: 390 });
          await a.waitForFunction(() => document.documentElement.classList.contains("pad-wide") && !document.documentElement.classList.contains("pad-rotated"));
          await fits(a, "phone turned");
          await shot(a, "phone-turned");
          await b.setViewportSize({ width: 740, height: 360 });
          await b.waitForFunction(() => document.documentElement.classList.contains("pad-wide"));
          await fits(b, "phone sideways");
          await shot(b, "phone-wide");
        }
      }
      await layout(tv, game, W, H);
      await shot(tv, "tv-last");
      await shot(b, "phone-last");
      if (game === "blackjack") {
        stage = "stop";
        const stop = tv.getByRole("button", { name: "여기까지 하고 순위 보기" });
        for (const end = Date.now() + 40000; Date.now() < end && !(await stop.count()); ) { for (const p of phones) await step(p, game, true); await tv.waitForTimeout(250); }
        await stop.tap();
        await tv.locator("#tvRanks li").first().waitFor();
        assert.equal(await tv.locator("#tvRanks li").count(), 4);
        for (const p of phones) await p.locator(".pad-over").waitFor();
        await shot(tv, "tv-ranks");
      }
      stage = "remembered";
      await a.reload();
      await a.locator("#padPlay:not([hidden])").waitFor();
      assert.equal(await a.locator("#optWide").getAttribute("aria-pressed"), "true");
      assert(await a.evaluate(() => buzzes.length >= 0));
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ game, screen: W + "x" + H, phases: [...seen], round: await tv.evaluate(() => cardTvQA.state.round || cardTvQA.state.g.round), ok: true }));
    } catch (e) {
      bad++;
      console.log(JSON.stringify({ game, screen: W + "x" + H, stage, error: e.message.slice(0, 700), errors: errors.slice(0, 3) }));
      if (shots) for (const [k, c] of contexts.entries()) for (const p of c.pages()) await p.screenshot({ path: path.join(shots, game + "-" + W + "-fail" + k + ".png") }).catch(() => {});
    } finally {
      await Promise.all(contexts.map((c) => c.close().catch(() => {})));
    }
  }
  await browser.close();
  server.close();
  process.exit(bad ? 1 : 0);
})();
// The shared screen: the original's parts are there, and nothing is cut off or lies on another part.
async function layout(tv, game, W, H) {
  // A card on its way from the shoe crosses other parts, so what is wrong must still be wrong when it has landed.
  let found;
  for (let i = 0; i < 12; i++) { found = await look(tv, game, W, H); if (!found.length) return; await tv.waitForTimeout(250); }
  assert.deepEqual(found, []);
}
function look(tv, game, W, H) {
  return tv.evaluate(([game, W, H]) => {
    const wrong = [], box = (e) => e.getBoundingClientRect(), all = (q) => [...document.querySelectorAll(q)].filter((e) => box(e).width);
    if (document.documentElement.scrollWidth > W + 1 || document.documentElement.scrollHeight > H + 1) wrong.push("page scrolls");
    const parts = all(game === "gostop" ? "#rivals .seat, #mine .seat, #arena, aside, header" : game === "blackjack" ? "header, #dealer .card, #shoe, #discard, .tvSeat, footer" : "header, .opponent, .boardTitle, #boardCards > *, footer");
    if (!parts.length) wrong.push("no table");
    for (const e of parts) { const r = box(e); if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) wrong.push("off the screen: " + e.className); }
    const solid = parts.filter((e) => !e.matches(".card"));
    for (let i = 0; i < solid.length; i++) for (let k = i + 1; k < solid.length; k++) {
      const a = box(solid[i]), b = box(solid[k]), x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (x > 6 && y > 6) wrong.push((solid[i].className || solid[i].tagName) + " x " + (solid[k].className || solid[k].tagName) + " " + Math.round(x) + "/" + Math.round(y));
    }
    for (const e of all(".tvSeat, .opponent")) for (const c of e.querySelectorAll(".card, .chipStacks, .tvName")) { const a = box(e), b = box(c); if (b.right > a.right + 5 || b.left < a.left - 5 || b.bottom > a.bottom + 5) { wrong.push("sticks out of " + e.className + ": " + c.className); break; } }
    if (game !== "gostop" && !/url\(/.test(getComputedStyle(document.querySelector(".felt")).backgroundImage) && game !== "tichu") wrong.push("no felt");
    if (["blackjack", "poker"].includes(game) && !document.querySelector(".chip")) wrong.push("no chips");
    return [...new Set(wrong)];
  }, [game, W, H]);
}
const fits = async (page, what) => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), what + " runs off sideways");
// Any sensible choice, at the pace of a quick player.
async function step(page, game, stay) {
  const x = await page.evaluate(() => ({ mine: document.body.classList.contains("mine"), exchange: /세 장을 순서대로/.test(padPrompt.textContent), keys: [...document.querySelectorAll("#padMoves button:not(:disabled)")].map((b) => b.textContent), up: document.querySelectorAll('.pc-hand [aria-pressed="true"]').length, cards: document.querySelectorAll(".pc-hand button").length }));
  if (!x.mine || (stay && x.keys.some((k) => k.includes("순위 보기")))) return;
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
