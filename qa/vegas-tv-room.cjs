// Las Vegas in TV mode on the Firebase emulator: one TV, one to five phones, four rounds to the final standings.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/vegas-tv-room.cjs [phones/total,...] [shots folder]"
// TV_EMULATOR names other ports ("9001,9199"). Every phone taps its own buttons.
// Checked on the way:
//   - the TV offers no choice and shows won bills only from the back; a phone gets nobody else's bills and no coming bills,
//   - the phone's choices are exactly the numbers rolled, its bills are the ones the TV holds for that seat,
//   - a phone shows its own dice only; they stop, lie, and the numbers to choose from come with "선택하기",
//   - another seat's view cannot be read and an old revision is refused,
//   - a reloaded phone sits down again (also the fifth one, which has a room of its own), a reloaded TV goes on,
//   - every phone ends on the standings, "한 번 더" starts again, no page reports an error.
// With a shots folder the dice really roll (otherwise ?fast) and only the first round is played.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[3];
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg" };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(data)));
});
const plans = (process.argv[2] && process.argv[2] !== "-" ? process.argv[2] : "5/5,2/4,1/2").split(",").map((x) => x.split("/").map(Number));
const sizes = [[390, 844], [844, 390], [360, 740], [740, 360], [412, 915]];
if (shots) fs.mkdirSync(shots, { recursive: true });

(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port, emulator = process.env.TV_EMULATOR || "1";
  const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : process.env.CI ? {} : { channel: "msedge" });
  let bad = 0;
  for (const [want, total] of plans) {
    const label = want + "of" + total, errors = [], contexts = [], started = Date.now();
    let stage = "setup", moves = 0;
    const open = async (name, options) => {
      const context = await browser.newContext({ reducedMotion: shots ? "no-preference" : "reduce", ...options }), page = await context.newPage();
      contexts.push(context);
      if (!shots) await context.route(/\.(webp|png|jpe?g|mp3)(\?|$)/, (r) => r.abort());
      page.setDefaultTimeout(20000);
      page.on("pageerror", (e) => errors.push(name + ": " + e.message));
      page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|PERMISSION_DENIED|permission_denied/i.test(m.text())) errors.push(name + ": " + m.text().slice(0, 200)); });
      return page;
    };
    const inner = (page) => page.frames().find((f) => /vegas\.html/.test(f.url()));
    const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(shots, label + "-" + name + ".png") }); };
    try {
      const tv = await open("tv", { viewport: { width: 1600, height: 900 } });
      await tv.goto(origin + "/board-tv.html?game=vegas" + (shots ? "" : "&fast=1") + "&emulator=" + emulator);
      const pick = (text, value) => tv.locator("#tvLobby label", { hasText: text }).locator("select").first().selectOption(value);
      await pick("참가할 폰", String(want));
      await pick("전체 인원", String(total));
      await shot(tv, "0-setup");
      await tv.getByRole("button", { name: "TV 방 만들기" }).click();
      const invite = await tv.locator("#tvLobby button[data-url]").getAttribute("data-url");
      assert.equal(new URL(invite).searchParams.has("more"), want > 4);
      stage = "join";
      const phones = [];
      for (let i = 0; i < want; i++) {
        const page = await open("phone " + (i + 1), { viewport: { width: sizes[i][0], height: sizes[i][1] }, isMobile: true, hasTouch: true });
        await page.goto(invite);
        await page.locator("#padName").fill(i ? "선수" + (i + 1) : "<b>철수");
        await page.locator("#padEnter").tap();
        if (i < want - 1) await page.locator("#padWait:not([hidden])").waitFor();
        phones.push(page);
      }
      for (const page of phones) await page.locator("#padPlay:not([hidden])").waitFor();
      for (const [i, page] of phones.entries()) { await page.waitForFunction(() => document.querySelector("#padPlay iframe")?.contentWindow.BoardTv?.plan); assert.equal(await inner(page).evaluate(() => BoardTv.plan.seat), i); }
      assert.equal(await inner(tv).evaluate(() => document.querySelectorAll("#seats b b").length), 0);
      stage = "rules";
      if (want > 1) {
        const peek = await phones[0].evaluate(() => new Promise((ok) => {
          TvRoom.watchView(new URLSearchParams(location.search).get("room"), 1, () => ok("read"), () => ok("denied"));
          setTimeout(() => ok("timeout"), 8000);
        }));
        assert.equal(peek, "denied");
      }
      assert.equal(await phones[0].evaluate(() => TvRoom.send(new URLSearchParams(location.search).get("room"), 0, -5, { a: "r" }).then(() => "accepted", () => "refused")), "refused");
      stage = "play";
      let phoneBack = false, tvBack = false, settledShot = false, lastPhase = "";
      for (;;) {
        assert(Date.now() - started < (shots ? 150000 : 110000), "too slow");
        const now = await tv.evaluate(() => { const t = boardTvQA.table, g = t.test.game; return { actor: t.actor(), over: t.over(), count: t.count, phase: g.phase, roll: [...new Set(g.roll)].sort().join(), round: g.round, rolling: t.test.rolling, bills: g.players.map((p) => p.bills) }; });
        if (now.over) break;
        const shown = await inner(tv).evaluate(() => {
          const seen = (sel) => [...document.querySelectorAll(sel)].some((e) => e.getClientRects().length);
          return (seen("#action, .casino:enabled, .roll-pick, .padBill") ? "a choice or an open bill" : "") + [...document.querySelectorAll("#seats .purse")].filter((e) => /\d,\d{3}/.test(e.textContent)).map((e) => e.textContent).join();
        });
        assert.equal(shown, "");
        if (shots && now.phase === "settled" && lastPhase !== "settled") {
          await tv.waitForTimeout(700); await shot(tv, "5-pay");
          await tv.waitForTimeout(3000); await shot(tv, "6-settled");
          for (const [i, p] of phones.entries()) await shot(p, "6-settled-phone" + (i + 1));
          settledShot = true;
        }
        lastPhase = now.phase;
        if (settledShot) break;
        if (now.actor < 0 || now.actor >= want) { await tv.waitForTimeout(15); continue; }
        const page = phones[now.actor], pad = inner(page);
        const ready = pad && await pad.evaluate((n) => BoardTv.status().mine && BoardTv.plan?.count === n && !document.documentElement.hasAttribute("data-sending"), now.count).catch(() => false);
        if (!ready) { await page.waitForTimeout(15); continue; }
        if (now.phase === "place") {
          // The dice lie as they stopped, and nothing is asked until the player wants to choose.
          await pad.locator(".padChoose").waitFor();
          const lie = await pad.evaluate(() => ({ dice: [...document.querySelectorAll(".padDice .vdSpot")].map((e) => e.dataset.value - 1).sort().join(), roll: game.roll.slice().sort().join(), picks: document.querySelectorAll(".padPick").length, others: document.querySelectorAll(".padSeats").length }));
          assert.deepEqual([lie.dice, lie.picks, lie.others], [lie.roll, 0, 0]);
          if (shots && moves < 4) { await shot(page, moves + "-lie-phone" + (now.actor + 1)); await shot(tv, moves + "-lie"); }
          await pad.locator(".padChoose").tap();
        }
        const given = await pad.evaluate(() => ({ bills: BoardTv.test.game.players.map((p) => p.bills), deck: BoardTv.test.game.deck.length, shown: [...document.querySelectorAll(".padBills .padBill")].map((e) => e.getAttribute("aria-label")).length, picks: [...document.querySelectorAll(".padPick")].map((e) => e.dataset.face).join() }));
        assert.equal(given.deck, 0);
        given.bills.forEach((b, i) => assert.deepEqual(b, i === now.actor ? now.bills[i] : now.bills[i].map(() => 0)));
        assert.equal(given.shown, now.bills[now.actor].length);
        assert.equal(given.picks, now.phase === "place" ? now.roll : "");
        if (shots && moves === 0) {
          await shot(tv, "1-turn"); await shot(page, "1-roll-phone");
          for (const [i, p] of phones.entries()) if (i) await shot(p, "1-wait-phone" + (i + 1));
        }
        const filming = shots && moves < 2;
        if (now.phase === "roll") await pad.locator(".padRoll").tap();
        else {
          if (filming || (shots && moves === 3)) { await shot(tv, moves + "-choose"); await shot(page, moves + "-choose-phone" + (now.actor + 1)); }
          await pad.locator(".padPick").nth(moves % Math.max(1, given.picks.split(",").length)).tap();
          if (shots && moves < 4) for (const ms of [350, 350, 250, 200, 200]) { await tv.waitForTimeout(ms); await shot(tv, moves + "-place" + Date.now()); }
        }
        moves++;
        if (filming && now.phase === "roll") for (const ms of [350, 350, 500, 500]) { await tv.waitForTimeout(ms); await shot(tv, "2-throw" + Date.now()); await shot(page, "2-throw-phone" + Date.now()); }
        await tv.waitForFunction((n) => boardTvQA.table.count > n, now.count, { polling: 15, timeout: 8000 });
        if (!shots && !phoneBack && moves > 6 && (want < 5 || now.actor === 4)) {
          phoneBack = true;
          await page.reload();
          await page.locator("#padPlay:not([hidden])").waitFor();
          await page.waitForFunction(() => document.querySelector("#padPlay iframe")?.contentWindow.BoardTv?.plan);
          assert.equal(await inner(page).evaluate(() => BoardTv.plan.seat), now.actor);
        }
        if (phoneBack && !tvBack && moves > 9) {
          tvBack = true;
          await tv.waitForTimeout(250);
          const before = await tv.evaluate(() => JSON.parse(boardTvQA.table.save()).s.game);
          await tv.reload();
          await tv.getByRole("button", { name: "하던 대국 이어 하기" }).click();
          await tv.waitForFunction(() => !document.getElementById("tvLobby").open && boardTvQA.table?.plan);
          const after = await tv.evaluate(() => JSON.parse(boardTvQA.table.save()).s.game);
          assert(after.round >= before.round);
          assert.deepEqual(after.players.map((p) => p.bills.length >= 0), before.players.map(() => true));
        }
      }
      if (!shots) {
        assert(phoneBack && tvBack, "the game ended before both reloads");
        stage = "result";
        for (const page of phones) { await page.locator("#padTurn", { hasText: "대국 종료" }).waitFor(); await inner(page).locator("#again").waitFor(); }
        await inner(tv).locator("#again").waitFor();
        const ends = await Promise.all([tv, ...phones].map((p) => inner(p).evaluate(() => [...document.querySelectorAll("#finale li")].map((e) => e.textContent).join("|"))));
        assert.equal(new Set(ends).size, 1);
        if (want > 1) assert.equal(await inner(phones[1]).locator("#again").isDisabled(), true);
        stage = "again";
        await inner(phones[0]).locator("#again").tap();
        await tv.waitForFunction(() => !boardTvQA.table.over());
        for (const page of phones) await inner(page).waitForFunction(() => !BoardTv.over() && !document.getElementById("finale"));
      } else {
        // The end, without playing three more rounds.
        await inner(tv).evaluate(() => { clearTimeout(timer); game.round = 4; game.phase = "over"; render(); BoardTv.onChange(); });
        await tv.waitForTimeout(2500); await shot(tv, "9-end"); for (const [i, p] of phones.entries()) if (i < 2) await shot(p, "9-end-phone" + (i + 1));
      }
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ phones: want, total, moves, seconds: Math.round((Date.now() - started) / 1000), ok: true }));
    } catch (e) {
      bad++;
      console.log(JSON.stringify({ phones: want, total, stage, moves, error: e.message.slice(0, 700), errors: errors.slice(0, 4) }));
      for (const c of contexts) for (const p of c.pages()) console.log("  " + (await p.evaluate(() => document.body.innerText.replace(/\s+/g, " ").slice(0, 160)).catch((e) => e.message)));
      if (shots) for (const [k, c] of contexts.entries()) for (const p of c.pages()) await p.screenshot({ path: path.join(shots, label + "-fail" + k + ".png") }).catch(() => {});
    } finally {
      await Promise.all(contexts.map((c) => c.close().catch(() => {})));
    }
  }
  await browser.close();
  server.close();
  process.exit(bad ? 1 : 0);
})();
