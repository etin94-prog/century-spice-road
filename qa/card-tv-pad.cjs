// The blackjack phone at a TV table: keys instead of a second table, the shoe spread out and folded again, and a stake
// laid aside that goes to the table by itself when this seat is asked.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/card-tv-pad.cjs [shots folder]"
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[2];
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg" };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(data)));
});
if (shots) fs.mkdirSync(shots, { recursive: true });
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port, emulator = process.env.TV_EMULATOR || "1", errors = [];
  const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: "chrome" });
  const open = async (name, options) => { const page = await (await browser.newContext(options)).newPage(); page.setDefaultTimeout(20000); page.on("pageerror", (e) => errors.push(name + ": " + e.message)); return page; };
  const shot = async (p, name) => { if (shots) await p.screenshot({ path: path.join(shots, name + ".png") }); };
  const fits = async (p, name) => assert.deepEqual(await p.evaluate(() => { const wrong = []; if (document.documentElement.scrollWidth > innerWidth + 1) wrong.push("runs off sideways"); for (const b of document.querySelectorAll("#padPlay button")) { const r = b.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1 || r.height < 40)) wrong.push(b.textContent + " " + Math.round(r.width) + "x" + Math.round(r.height)); } return wrong; }), [], name);
  let code = 0;
  try {
    const tv = await open("tv", { viewport: { width: 1280, height: 800 }, hasTouch: true });
    await tv.addInitScript(() => localStorage.setItem("card-tv-speed", "0.5"));
    await tv.goto(origin + "/card-tv.html?game=blackjack&emulator=" + emulator);
    const pick = (label, value) => tv.locator("#tvLobby label", { hasText: label }).locator("select").selectOption(value);
    await pick("참가할 폰", "2");
    await pick("전체 인원", "2");
    await tv.getByRole("button", { name: "TV 방 만들기" }).tap();
    const invite = await tv.locator("#tvLobby button[data-url]").getAttribute("data-url"), phones = [];
    for (const [name, width, height] of [["민지", 390, 780], ["철수", 844, 390]]) {
      const p = await open(name, { viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      await p.goto(invite);
      await p.locator("#padName").fill(name);
      await p.locator("#padEnter").tap();
      phones.push(p);
    }
    const [a, b] = phones, state = () => tv.evaluate(() => cardTvQA.state);
    for (const p of phones) await p.locator("#padPlay:not([hidden])").waitFor();
    // The second phone is not asked yet: it lays 40 aside. That is this very round, as its turn to bet is still to come.
    await b.locator(".bj-planhead").tap();
    await b.locator("#padHand .pad-moves button", { hasText: "지우기" }).tap();
    for (const v of [20, 20]) await b.locator('button.pc-pile[aria-label^="' + v + '칩"]').tap();
    await shot(b, "wide-plan"); await fits(b, "wide plan");
    await b.locator("button", { hasText: "40칩 예약" }).tap();
    assert.match(await b.locator(".bj-planhead").innerText(), /예약 40칩/);
    await shot(a, "tall-bet"); await fits(a, "tall bet");
    await a.locator("#padMoves button.main").tap();
    await tv.waitForFunction(() => cardTvQA.state.g.phase !== "bet");
    assert.equal((await state()).g.seats[1].stake, 40, "the stake laid aside was bet by itself");
    const play = async (done) => {
      for (let i = 0; i < 90 && !(await done()); i++) {
        for (const p of phones) if (await p.evaluate(() => document.body.classList.contains("mine") && !document.querySelector(".pad-over"))) {
          const key = p.locator("#padMoves button", { hasText: /스탠드|보험 패스/ }).first();
          if (await key.count()) await key.tap({ timeout: 1500 }).catch(() => {});
        }
        await tv.waitForTimeout(200);
      }
    };
    await a.waitForFunction(() => document.querySelector(".bj-brief") || document.querySelector(".pad-over"));
    await a.waitForTimeout(400);
    // No second table on the phone.
    assert.equal(await a.locator("#padHand .pc .card, .pc-table, .pc-hands").count(), 0);
    await shot(a, "tall-play"); await fits(a, "tall play");
    await shot(b, "wide-wait");
    for (const [p, name] of [[a, "tall"], [b, "wide"]]) {
      await p.locator(".bj-deck").tap();
      assert.equal(await p.locator(".bj-left").count(), 52);
      const shown = await p.evaluate(() => [...document.querySelectorAll(".bj-left > b")].reduce((n, e) => n + Number(e.textContent), 0));
      const real = (await state()).g;
      assert.equal(shown, real.shoe.length + (real.holeDown ? 1 : 0), "every card still to come is counted");
      await shot(p, name + "-spread"); await fits(p, name + " spread");
      // The keys stay within reach while the shoe lies open.
      if (await p.evaluate(() => document.body.classList.contains("mine") && !document.querySelector(".pad-over"))) assert(await p.locator("#padMoves button").count());
      await p.locator(".bj-deck").tap();
      assert.equal(await p.locator(".bj-left").count(), 0);
    }
    // In the middle of the round the first phone lays the next stake aside, and takes another one back.
    await a.locator(".bj-planhead").tap();
    await a.locator("#padHand .pad-moves button", { hasText: "지우기" }).tap();
    await a.locator('button.pc-pile[aria-label^="50칩"]').tap();
    await shot(a, "tall-plan"); await fits(a, "tall plan");
    await a.locator("button", { hasText: "50칩 예약" }).tap();
    await b.locator(".bj-planhead").tap();
    await b.locator("button", { hasText: /칩 예약$/ }).tap();
    await b.locator(".bj-planhead").tap();
    await b.locator("button", { hasText: "예약 취소" }).tap();
    await play(async () => (await state()).g.phase === "result");
    await a.locator(".pad-over").waitFor();
    await shot(a, "tall-result"); await fits(a, "tall result");
    await a.locator("#padMoves button", { hasText: "다음 판" }).tap();
    await tv.waitForFunction(() => cardTvQA.state.bets?.[0] === 50);
    assert.equal((await state()).bets.length, 1, "a stake taken back is not bet");
    await b.locator("#padMoves button.main").waitFor();
    assert.deepEqual(errors, []);
    console.log("keys, spread shoe, stake laid aside: ok");
  } catch (e) { code = 1; console.log("FAILED", e.message.slice(0, 900), errors); for (const [i, c] of browser.contexts().entries()) await shot(c.pages()[0], "fail" + i).catch(() => {}); }
  await browser.close(); server.close(); process.exit(code);
})();
