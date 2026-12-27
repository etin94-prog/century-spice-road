// The five popular card games in TV mode on the Firebase emulator: one TV, two to four phones, tapped to the end.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/card-tv-room.cjs [games] [shots folder]"
// games: comma list of blackjack,poker,hula,gostop,tichu (default all). TV_EMULATOR names other ports ("9001,9199").
// Checked on the way:
//   - the TV never shows a card that is still hidden (hands, the dealer's second card) and has no choice buttons,
//   - a phone shows exactly its own hand, cannot read another seat's view, and a request with an old revision is refused,
//   - a reloaded phone takes its seat back, and a reloaded TV picks the same game up again,
//   - every phone ends on the final standings and "한 번 더" starts another game; no page error anywhere.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[3] !== "-" && process.argv[3];
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml" };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(data)));
});
const plan = { blackjack: [2, 3], poker: [3, 4], hula: [2, 3], gostop: [2, 3], tichu: [4, 4] };
const games = process.argv[2] && process.argv[2] !== "-" ? process.argv[2].split(",") : Object.keys(plan);
const sizes = [[390, 844], [360, 740], [412, 915], [844, 390]];
if (shots) fs.mkdirSync(shots, { recursive: true });
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port, emulator = process.env.TV_EMULATOR || "1";
  const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {});
  let bad = 0;
  for (const game of games) {
    const errors = [], started = Date.now(), contexts = [], [want, total] = plan[game];
    let stage = "setup", taps = 0, checks = 0;
    const open = async (name, options) => {
      const context = await browser.newContext({ reducedMotion: "reduce", ...options }), page = await context.newPage();
      contexts.push(context);
      page.setDefaultTimeout(20000);
      page.on("pageerror", (e) => errors.push(name + ": " + e.message));
      return page;
    };
    try {
      const tv = await open("tv", { viewport: { width: 1600, height: 900 } });
      const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(shots, game + "-" + name + ".png") }); };
      await tv.goto(origin + "/card-tv.html?game=" + game + "&fast=1&emulator=" + emulator);
      const pick = (label, value) => tv.locator("#tvLobby label", { hasText: label }).locator("select").selectOption(value);
      await pick("참가할 폰", String(want));
      await pick("전체 인원", String(total));
      if (game === "poker") await pick("베팅", "1");
      // The shortest table; "until the money is gone" has its own test (card-tv-screen.cjs, card-tv-rules.mjs).
      await pick(game === "tichu" ? "승부" : "판 수", game === "tichu" ? "0" : game === "gostop" ? "3" : "5");
      await shot(tv, "1-setup");
      await tv.getByRole("button", { name: "TV 방 만들기" }).click();
      const invite = await tv.locator("#tvLobby button[data-url]").getAttribute("data-url");
      stage = "join";
      const phones = [];
      for (let i = 0; i < want; i++) {
        const page = await open("phone " + (i + 1), { viewport: { width: sizes[i][0], height: sizes[i][1] }, isMobile: true, hasTouch: true });
        await page.goto(invite);
        // A name is written by a guest: it must arrive as text on every screen.
        await page.locator("#padName").fill(i ? "선수" + (i + 1) : "<b>철수");
        await page.locator("#padEnter").tap();
        if (i < want - 1) await page.locator("#padWait:not([hidden])").waitFor();
        if (!i) await shot(tv, "2-lobby");
        phones.push(page);
      }
      for (const page of phones) await page.locator("#padPlay:not([hidden])").waitFor();
      await tv.waitForFunction(() => document.querySelector("[data-seat] .tvName, #table:not([hidden]) #field > *"));
      assert.equal(await tv.evaluate(() => [...document.querySelectorAll("main b b, main span b b")].some((b) => /철수/.test(b.textContent))), false);
      stage = "rules";
      const peek = await phones[0].evaluate(() => new Promise((ok) => {
        TvRoom.watchView(new URLSearchParams(location.search).get("room"), 1, () => ok("read"), () => ok("denied"));
        setTimeout(() => ok("timeout"), 8000);
      }));
      assert.equal(peek, "denied");
      assert.equal(await phones[0].evaluate(() => TvRoom.send(new URLSearchParams(location.search).get("room"), 0, -5, { a: "x" }).then(() => "accepted", () => "refused")), "refused");
      stage = "play";
      let phoneBack = false, tvBack = false, photographed = 0;
      for (;;) {
        assert(Date.now() - started < 170000, "too slow");
        if ((await Promise.all(phones.map((p) => p.evaluate(() => /^최종/.test(document.querySelector(".pad-over strong")?.textContent || ""))))).every(Boolean)) break;
        const hidden = await tv.evaluate(() => {
          const s = cardTvQA.state, g = s.g, faces = (sel) => document.querySelectorAll(sel + " .card:not(.back)").length;
          // The picture may be one move behind the state while its motion runs: judge only what the table shows now.
          if (["result", "end"].includes(g.phase)) return "";
          if (document.querySelector(".felt button:not(#lastHand), #hand *")) return "button on the shared screen";
          if (s.id !== "blackjack" && !document.getElementById("msg")?.textContent.includes("승리") && faces("#opponents")) return "a hand is open";
          if (s.id === "blackjack" && document.body.dataset.phase === "play" && faces("#dealer") !== 1) return "the hole card is open";
          return "";
        });
        assert.equal(hidden, "");
        checks++;
        let acted = false;
        for (const [i, page] of phones.entries()) {
          if (photographed < 3 && taps > 4 && (await page.locator("body.mine #padMoves button.main, body.mine #padMoves input, body.mine #padMoves img").count())) { await shot(page, "turn" + ++photographed); await shot(tv, "3-play" + photographed); }
          const did = await turn(page, game);
          if (!did) continue;
          acted = true;
          taps++;
          if (!phoneBack && taps > 8) {
            phoneBack = true;
            await page.reload();
            await page.locator("#padPlay:not([hidden])").waitFor();
            assert.match(await page.locator("#padSeat").textContent(), new RegExp(i + 1 + "번 자리"));
          }
          break;
        }
        if (phoneBack && !tvBack && taps > 14) {
          tvBack = true;
          await tv.reload();
          await tv.getByRole("button", { name: "하던 대국 이어 하기" }).click();
          await tv.waitForFunction(() => !document.getElementById("tvLobby").open && document.querySelector("[data-seat], #field > *"));
        }
        if (!acted) await tv.waitForTimeout(60);
      }
      assert(phoneBack && tvBack, "the game ended before both reloads");
      await shot(tv, "4-end");
      await shot(phones[0], "phone-end");
      stage = "again";
      await phones[0].getByRole("button", { name: "같은 멤버로 한 번 더" }).tap();
      await phones[1].locator(".pad-over").waitFor({ state: "detached" });
      await tv.waitForFunction(() => !cardTvQA.state.scores);
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ game, phones: want, total, taps, checks, seconds: Math.round((Date.now() - started) / 1000), ok: true }));
    } catch (e) {
      bad++;
      console.log(JSON.stringify({ game, stage, taps, error: e.message.slice(0, 600), errors: errors.slice(0, 3) }));
      if (shots) for (const [k, c] of contexts.entries()) for (const p of c.pages()) await p.screenshot({ path: path.join(shots, game + "-fail" + k + ".png") }).catch(() => {});
    } finally {
      await Promise.all(contexts.map((c) => c.close().catch(() => {})));
    }
  }
  await browser.close();
  server.close();
  process.exit(bad ? 1 : 0);
})();
// One step of a player: lift cards when the choice needs them, otherwise tap one of the offered buttons.
async function turn(page, game) {
  const x = await page.evaluate(() => ({
    mine: document.body.classList.contains("mine") && !document.querySelector(".pad-sending"),
    keys: [...document.querySelectorAll("#padMoves button")].map((b) => b.textContent), cards: document.querySelectorAll(".pc-hand button").length,
    up: document.querySelectorAll('.pc-hand [aria-pressed="true"]').length, exchange: /세 장을 순서대로/.test(document.getElementById("padPrompt").textContent),
  }));
  if (!x.mine) return null;
  const press = async (text) => { await page.locator("#padMoves button", { hasText: text }).first().tap({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(40); return "send"; };
  // GoStop: every other card is pulled up to the field instead of tapped.
  const pull = async () => {
    const from = await page.locator(".pc-hand button").nth(Math.floor(Math.random() * x.cards)).boundingBox().catch(() => null), to = await page.locator(".pc-table").boundingBox().catch(() => null);
    if (!from || !to) return "lift";
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    for (const t of [0.3, 0.7, 1]) await page.mouse.move(from.x + from.width / 2 + (to.x + to.width / 2 - from.x - from.width / 2) * t, from.y + from.height / 2 + (to.y + to.height / 2 - from.y - from.height / 2) * t);
    await page.mouse.up();
    await page.waitForTimeout(40);
    return "lift";
  };
  const lift = async () => { await page.locator('.pc-hand button[aria-pressed="false"]').nth(Math.floor(Math.random() * (x.cards - x.up))).tap({ timeout: 4000 }).catch(() => {}); return "lift"; };
  const main = await page.locator("#padMoves button.main").count();
  if (main) { await page.locator("#padMoves button.main").first().tap({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(40); return "send"; }
  // GoStop: a pile that can be taken is touched on the table itself; a card with one place to go is played by the lift.
  if (await page.locator(".pc-table .aim").count()) { await page.locator(".pc-table .aim").first().tap({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(40); return "send"; }
  if (x.exchange) return lift();
  if (game === "tichu" && x.keys.includes("가능한 패 보기")) return x.keys.includes("패스") && Math.random() < 0.3 ? press("패스") : press("가능한 패 보기").then(() => "lift");
  if (x.cards && !x.keys.length) return game === "gostop" && Math.random() < 0.5 ? pull() : lift();
  if (x.keys.some((k) => /버리기/.test(k))) return press("버리기");
  if (x.cards && x.up && game === "hula" && !x.keys.some((k) => /받기|넘기기|땡큐/.test(k))) { await page.locator('.pc-hand [aria-pressed="true"]').first().tap({ timeout: 4000 }).catch(() => {}); return "lift"; }
  // Raises and folds are rarer than calls, so hands reach the showdown.
  const calm = x.keys.find((k) => /체크|콜 /.test(k));
  if (calm && Math.random() < 0.7) return press(calm);
  const list = x.keys.filter((k) => !/^(최소|½ 팟|팟|올인)$/.test(k));
  return press(list[Math.floor(Math.random() * list.length)]);
}
