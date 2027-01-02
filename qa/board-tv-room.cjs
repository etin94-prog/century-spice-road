// Splendor, Century and Catan in TV mode on the Firebase emulator: one TV, two to four phones, played to the end.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/board-tv-room.cjs [game:mode,...] [shots folder]"
// TV_EMULATOR names other ports ("9001,9199"). Each phone's choice comes from the game's own computer player, or is
// tapped on the phone's screen when the test asks for it; both go through the phone's own send.
// Checked on the way:
//   - the TV shows no choice, no hand and no face of a reserved card, and what a phone receives hides every other hand and deck,
//   - a phone cannot read another seat's view, and a request with an old revision is refused,
//   - a reloaded phone takes its seat back, and a reloaded TV picks the same game up again,
//   - every phone ends on the final standings, "한 번 더" starts another game, and no page reports an error.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[3];
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg" };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(data)));
});
// phones and seats of each table
const plan = {
  "splendor:base": [4, 4], "splendor:cities": [2, 3], "splendor:posts": [2, 2], "splendor:orient": [2, 3], "splendor:forts": [2, 2],
  "century:1": [3, 4], "century:2": [2, 3], "century:3": [2, 3], "century:12": [2, 2], "century:13": [2, 3], "century:123": [2, 4],
  "catan:classic": [4, 4], "catan:friendly": [2, 3], "catan:ports": [2, 3], "catan:sea": [2, 4], "catan:knights": [3, 3],
};
const games = process.argv[2] && process.argv[2] !== "-" ? process.argv[2].split(",") : Object.keys(plan);
const sizes = [[390, 844], [844, 390], [360, 740], [740, 360]];
if (shots) fs.mkdirSync(shots, { recursive: true });

// Runs inside a phone's game frame: choose as the computer would and hand it to the page's own submit.
const think = () => {
  if (BoardTv.game === "catan") return state.phase === "loot" ? actions[0] : Catan.ai(state); // the hand that is looted is covered here; the TV sends what can be taken
  const board = structuredClone(g), staged = board.stagedRefresh;
  if (staged) { delete board.stagedRefresh; refreshMarket(board, staged); }
  const { value, ...move } = chooseMove(board); // value: how the computer rates its choice
  return { ...move, i: move.i ?? 0, ...(staged ? { refresh: true, refreshDiscard: staged } : {}) };
};
// What a phone was given, held against what it may know.
const secrets = (seat) => {
  const bad = [], same = (list, what) => { if (new Set(list.map((x) => JSON.stringify(x))).size > 1) bad.push(what); };
  if (BoardTv.game === "catan") {
    if (state.phase === "over") return bad;
    same(state.deck, "deck");
    (state.progressDecks || []).forEach((d) => same(d, "progress deck"));
    state.players.forEach((p, i) => {
      if (i === seat) return;
      if (p.hand.slice(1).some(Boolean) || p.dev.slice(1).some(Boolean) || p.fresh.slice(1).some(Boolean)) bad.push("hand " + i);
      if (p.progress && state.phase !== "spy") same(p.progress.map((c) => c.card), "progress " + i);
    });
    return bad;
  }
  if (g.over) return bad;
  if (g.merchants) same(g.merchants, "merchants");
  if (g.decks) g.decks.forEach((d) => same(d, "deck"));
  else same(BoardTv.game === "expedition" && edition === 3 && !combo ? g.deck.slice(0, -1) : g.deck, "deck");
  if (g.merchantDeck) same(g.merchantDeck.slice(g.stagedRefresh ? 4 : 0), "merchant deck");
  g.players.forEach((p, i) => {
    if (i === seat) return;
    if (p.held) for (const tier of [0, 1, 2]) same(p.held.filter((id) => catalog[id].tier === tier), "reserved " + i);
    if (p.hand) same(p.hand, "hand " + i);
  });
  return bad;
};

(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port, emulator = process.env.TV_EMULATOR || "1";
  const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : process.env.CI ? {} : { channel: "msedge", args: ["--disable-gpu"] }); // a busy graphics card stops the frames, and every wait with them
  let bad = 0;
  for (const id of games) {
    const [game, mode] = id.split(":"), label = id.replace(":", "-"), errors = [], started = Date.now(), contexts = [], [want, total] = plan[id];
    let stage = "setup", moves = 0, longest = 0;
    const open = async (name, options) => {
      const context = await browser.newContext({ reducedMotion: "reduce", ...options }), page = await context.newPage();
      contexts.push(context);
      // Without a shots folder nobody looks at the pictures: leave them out, so five pages fit an ordinary PC.
      if (!shots) await context.route(/\.(webp|png|jpe?g|mp3)(\?|$)/, (r) => r.abort());
      page.setDefaultTimeout(20000);
      page.on("pageerror", (e) => errors.push(name + ": " + e.message));
      page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|PERMISSION_DENIED|permission_denied/i.test(m.text())) errors.push(name + ": " + m.text().slice(0, 200)); });
      return page;
    };
    const inner = (page) => page.frames().find((f) => /[?&](tv|pad)\b/.test(f.url()) && !/tv-pad/.test(f.url()));
    const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(shots, label + "-" + name + ".png") }); };
    try {
      const tv = await open("tv", { viewport: { width: 1600, height: 900 } });
      await tv.goto(origin + "/board-tv.html?game=" + game + "&mode=" + mode + "&fast=1&emulator=" + emulator);
      const pick = (text, value) => tv.locator("#tvLobby label", { hasText: text }).locator("select").first().selectOption(value);
      await pick("참가할 폰", String(want));
      await pick("전체 인원", String(total));
      if (id === "splendor:base") await shot(tv, "1-setup");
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
        phones.push(page);
      }
      for (const page of phones) await page.locator("#padPlay:not([hidden])").waitFor();
      assert.equal(await inner(tv).evaluate(() => [...document.querySelectorAll("b b")].some((b) => /철수/.test(b.textContent))), false);
      await phones[0].locator("#padTurn").filter({ hasText: /차례/ }).waitFor();
      if (game === "catan") {
        stage = "bar";
        // The keys of the island are in the bar above it; two sets of pictures can be chosen there.
        const key = (name) => tv.getByRole("button", { name, exact: true });
        await key("⚙ 옵션").click();
        for (const on of [true, false]) {
          await inner(tv).locator(".optDialog [name=flat]").setChecked(on);
          await inner(phones[0]).waitForFunction((on) => angled !== on, on);
        }
        await inner(tv).locator(".optDialog [name=names]").setChecked(true);
        await inner(phones[0]).waitForFunction(() => document.documentElement.classList.contains("landNames"));
        await inner(tv).locator(".optDialog [name=names]").setChecked(false);
        assert.deepEqual(await inner(tv).locator(".lookCard").evaluateAll((all) => all.map((e) => e.dataset.look)), ["codex", "now"]);
        await inner(tv).locator('[data-look="now"]').click();
        await inner(phones[0]).waitForFunction(() => /art\/catan\//.test(CatanLook.file("village-0"))); // every phone follows
        await inner(tv).locator('[data-look="codex"]').click();
        await shot(tv, "2-bar");
        // How fast the cards are shown, and both volumes, for everybody in the room.
        await inner(tv).locator(".optSteps button").nth(1).click();
        assert.equal(await inner(tv).evaluate(() => CatanShow.showPace()), 1.4);
        assert.equal(await inner(tv).locator(".optDialog input[type=range]").count(), 3);
        await shot(tv, "2-options");
        await inner(tv).locator(".optDialog > .primary").click();
      }
      stage = "rules";
      const peek = await phones[0].evaluate(() => new Promise((ok) => {
        TvRoom.watchView(new URLSearchParams(location.search).get("room"), 1, () => ok("read"), () => ok("denied"));
        setTimeout(() => ok("timeout"), 8000);
      }));
      assert.equal(peek, "denied");
      assert.equal(await phones[0].evaluate(() => TvRoom.send(new URLSearchParams(location.search).get("room"), 0, -5, { a: "x" }).then(() => "accepted", () => "refused")), "refused");
      stage = "play";
      let phoneBack = false, tvBack = false, pictures = 0;
      for (;;) {
        assert(Date.now() - started < 165000, "too slow");
        const now = await tv.evaluate(() => { const t = boardTvQA.table; return { actor: t.actor(), over: t.over(), count: t.count }; });
        if (now.over) break;
        // The shared screen: nothing to press for a move, nothing that belongs to one hand.
        const shown = await inner(tv).evaluate(() => {
          const seen = (sel) => [...document.querySelectorAll(sel)].some((e) => e.getClientRects().length);
          if (BoardTv.game === "splendor" && seen("#reserved, #passTurn:not([hidden]), #tvMine")) return "a private part is open";
          if (BoardTv.game === "spice" && seen(".caravan")) return "a hand is open";
          if (BoardTv.game === "expedition" && (seen("#manifest") || [...document.querySelectorAll(".cardTile:not(.merchant)")].length)) return "a hand is open";
          if (BoardTv.game === "catan" && seen("#controls, #hand, #dev")) return "a hand is open";
          return "";
        });
        assert.equal(shown, "");
        if (now.actor < 0 || now.actor >= want) { await tv.waitForTimeout(15); continue; }
        // Catan can last 500 moves. Past 160 the TV finishes by its own "AI가 대신 두기", which is what an absent player gets.
        if (moves >= 160) { await tv.evaluate(async () => { for (let i = 0; i < 25 && !boardTvQA.table.over(); i++) { const n = boardTvQA.table.count; await boardTvQA.table.auto(); if (n === boardTvQA.table.count) await new Promise((ok) => setTimeout(ok, 20)); } }); continue; }
        const page = phones[now.actor], pad = inner(page);
        const ready = await pad.evaluate((n) => BoardTv.status().mine && BoardTv.plan?.count === n && !document.documentElement.hasAttribute("data-sending"), now.count).catch(() => false);
        if (!ready) { await page.waitForTimeout(15); continue; }
        assert.deepEqual(await pad.evaluate(secrets, now.actor), []);
        if (moves === 12 || moves === 30) { pictures++; await shot(tv, "3-play" + pictures); for (const [i, p] of phones.entries()) await shot(p, "phone" + (i + 1) + "-" + pictures); }
        const move = await pad.evaluate(think), size = await pad.evaluate((m) => JSON.stringify({ a: BoardTv.pack(m) }).length, move);
        longest = Math.max(longest, size);
        await pad.evaluate((m) => (BoardTv.game === "catan" ? act(m) : BoardTv.game === "splendor" ? commit(m) : advance(m)), move);
        moves++;
        await tv.waitForFunction((n) => boardTvQA.table.count > n, now.count, { polling: 15, timeout: 8000 }).catch(async () => { throw Error("the TV did not take " + JSON.stringify(move) + " · phone: " + await page.locator("#padTurn").textContent()); });
        if (!phoneBack && moves > 6) {
          phoneBack = true;
          await page.reload();
          await page.locator("#padPlay:not([hidden])").waitFor();
          await page.waitForFunction(() => document.querySelector("#padPlay iframe")?.contentWindow.BoardTv?.plan);
          assert.equal(await inner(page).evaluate(() => BoardTv.plan.seat), now.actor);
        }
        if (phoneBack && !tvBack && moves > 9) {
          tvBack = true;
          await tv.waitForTimeout(250);
          const before = await tv.evaluate(() => JSON.parse(boardTvQA.table.save()).s);
          await tv.reload();
          await tv.getByRole("button", { name: "하던 대국 이어 하기" }).click();
          await tv.waitForFunction(() => !document.getElementById("tvLobby").open && boardTvQA.table?.plan);
          const after = await tv.evaluate(() => JSON.parse(boardTvQA.table.save()).s);
          assert.equal((after.log || []).length >= (before.log || []).length, true);
        }
      }
      assert(phoneBack && tvBack, "the game ended before both reloads");
      stage = "result";
      for (const page of phones) await page.locator("#padTurn", { hasText: "대국 종료" }).waitFor();
      for (const page of [tv, ...phones]) await inner(page).locator("#again").waitFor();
      await tv.waitForTimeout(400);
      await shot(tv, "4-end");
      for (const [i, p] of phones.entries()) if (i < 2) await shot(p, "end-phone" + (i + 1));
      assert.equal(await inner(phones[1]).locator("#again").isDisabled(), true);
      stage = "again";
      await inner(phones[0]).locator("#again").tap();
      await tv.waitForFunction(() => !boardTvQA.table.over());
      for (const page of phones) await inner(page).waitForFunction(() => !BoardTv.over());
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ id, phones: want, total, moves, longest, seconds: Math.round((Date.now() - started) / 1000), ok: true }));
    } catch (e) {
      bad++;
      console.log(JSON.stringify({ id, stage, moves, error: e.message.slice(0, 700), errors: errors.slice(0, 4) }));
      if (shots) for (const [k, c] of contexts.entries()) for (const p of c.pages()) await p.screenshot({ path: path.join(shots, label + "-fail" + k + ".png") }).catch(() => {});
    } finally {
      await Promise.all(contexts.map((c) => c.close().catch(() => {})));
    }
  }
  await browser.close();
  server.close();
  process.exit(bad ? 1 : 0);
})();
