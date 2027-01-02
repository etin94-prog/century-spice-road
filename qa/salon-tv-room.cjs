// Popular board games in TV mode on the Firebase emulator: one TV, one to six phones, each in a room of its own, played
// to the end by taps on the phones.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/salon-tv-room.cjs [games|-] [shots folder]"
// TV_EMULATOR names other ports ("9001,9199"). A game may be written id:phones/total. Without ":" the phones are all the
// seats but one computer player (three phones of four seats), so both kinds of turn are played.
// Checked on the way:
//   - the TV offers no choice and shows nobody's hand; a phone gets its own cards only and nothing that is face down,
//   - a phone shows none of the ordinary page's buttons and no other player's choice,
//   - another player's room cannot be read and an old revision is refused,
//   - where everybody chooses at once, the phones are asked at the same time,
//   - a reloaded phone takes its seat back without typing the name, a reloaded TV goes on with the game,
//   - every phone ends on the standings of the TV, "한 번 더" starts again, and no page reports an error.
// A folder for shots: the pieces really move (otherwise ?fast) and only the first choices are played.
// NO_SHOT=1 with a folder: the same without taking pictures, which stop the page - for qa/tv-frames-hook.cjs.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http"), { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[3];
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg" };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream", "Cache-Control": "max-age=900" }).end(data)));
});
const sizes = [[390, 760], [844, 344], [360, 640], [740, 314], [412, 830], [390, 760]];
const LIMIT = shots ? 150000 : 170000;
if (shots) fs.mkdirSync(shots, { recursive: true });

(async () => {
  const { games: list, counts } = await import(pathToFileURL(path.join(root, "salon-core.mjs")));
  const wanted = process.argv[2] && process.argv[2] !== "-" ? process.argv[2].split(",") : list.map((g) => g[0]);
  const plans = wanted.map((text) => {
    const [id, seats] = text.split(":");
    if (seats) return [id, ...seats.split("/").map(Number)];
    const t = id === "set" ? [2, 3, 4, 5] : counts[id] ?? [list.find((g) => g[0] === id)[5]], total = Math.max(...t.filter((n) => n <= 4));
    if (id === "set") return [id, 3, 3]; // a computer that takes every set at once leaves the phones nothing to do
    return [id, total >= 3 ? total - 1 : total, total];
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port, emulator = process.env.TV_EMULATOR || "1";
  const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : process.env.CI ? {} : { channel: "msedge" });
  let bad = 0;
  for (const [id, want, total] of plans) {
    const errors = [], contexts = [], started = Date.now();
    let stage = "setup", taps = 0, both = 0;
    const open = async (name, options) => {
      const context = await browser.newContext({ reducedMotion: shots ? "no-preference" : "reduce", ...options }), page = await context.newPage();
      contexts.push(context);
      if (!shots) await context.route(/\.(webp|png|jpe?g|mp3)(\?|$)/, (r) => r.abort());
      page.setDefaultTimeout(20000);
      page.on("pageerror", (e) => errors.push(name + ": " + e.message));
      page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|PERMISSION_DENIED|permission_denied/i.test(m.text())) errors.push(name + ": " + m.text().slice(0, 200)); });
      return page;
    };
    const inner = (page) => page.frames().find((f) => /salon\.html/.test(f.url()));
    const shot = async (page, name) => { if (shots && !process.env.NO_SHOT) await page.screenshot({ path: path.join(shots, id + "-" + name + ".png") }); };
    const seated = async (page, seat) => {
      await page.locator("#padPlay:not([hidden])").waitFor();
      await page.waitForFunction(() => document.querySelector("#padPlay iframe")?.contentWindow.BoardTv?.plan);
      assert.equal(await inner(page).evaluate(() => BoardTv.plan.seat), seat);
    };
    try {
      const tv = await open("tv", { viewport: { width: 1600, height: 900 } });
      await tv.goto(origin + "/board-tv.html?game=salon-" + id + (shots ? "" : "&fast=1") + "&emulator=" + emulator);
      const pick = (text, value) => tv.locator("#tvLobby label", { hasText: text }).locator("select").first().selectOption(value);
      await pick("참가할 폰", String(want));
      await pick("전체 인원", String(total));
      await pick("AI 수준", "Easy");
      await shot(tv, "0-setup");
      await tv.getByRole("button", { name: "TV 방 만들기" }).click();
      const invite = await tv.locator("#tvLobby button[data-url]").getAttribute("data-url"), rooms = new URL(invite).searchParams;
      assert.equal((rooms.get("more") || "").split(".").filter(Boolean).length, want - 1);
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
      for (const [i, page] of phones.entries()) await seated(page, i);
      stage = "rules";
      const ids = [rooms.get("room"), ...(rooms.get("more") || "").split(".").filter(Boolean)];
      if (want > 1) {
        const peek = await phones[0].evaluate((other) => new Promise((ok) => {
          TvRoom.watchView(other, 0, () => ok("read"), () => ok("denied"));
          setTimeout(() => ok("timeout"), 8000);
        }), ids[1]);
        assert.equal(peek, "denied", "a phone read another player's room");
      }
      assert.equal(await phones[0].evaluate((room) => TvRoom.send(room, 0, -5, { a: { i: 0 } }).then(() => "accepted", () => "refused"), ids[0]), "refused");
      stage = "play";
      let phoneBack = false, tvBack = false, idle = 0, seen = -1;
      for (;;) {
        assert(Date.now() - started < LIMIT, "too slow");
        const now = await tv.evaluate(() => { const t = boardTvQA.table, s = t.test.s; return { over: !!t.over(), count: t.count, hands: (s.hands || []).map((h) => (Array.isArray(h) ? h.map(String) : null)), set: s.id === "set" && !s.called ? t.test.findSet(s.table)?.map((c) => s.table.indexOf(c)) : null }; });
        if (now.over || (shots && taps >= 6)) break;
        if (now.count !== seen) {
          seen = now.count;
          assert.deepEqual(await inner(tv).evaluate(() => {
            const shown = (q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length);
            return [shown("#actions button, .pad-hand, header button, aside button").length, shown("#board [data-label]").map((e) => e.dataset.label).filter((l) => ["내 패", "내 카드", "선택한 카드", "내 보유 카드"].includes(l) || / · 칩 \d/.test(l))];
          }), [0, []], "a choice or a hand on the TV");
        }
        const asked = await Promise.all(phones.map((p, seat) => inner(p)?.evaluate((seat) => {
          const v = BoardTv.view, s = v?.s || {};
          const shown = (q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length);
          const secret = ["hands", "deck", "houses", "checks", "secret", "choices", "decisions", "offers", "bids", "picks", "submitted"].filter((k) => s[k] !== undefined && s[k] !== null);
          return { seat: BoardTv.plan?.seat, mine: !!v?.mine && !v.over && !document.documentElement.hasAttribute("data-sending"), secret, hand: v?.hand?.map((x) => String(x.v)), extra: shown("main>header button, aside button, #lesson button").length,
            chips: shown("#board h3").map((e) => e.textContent).filter((t) => / · 칩 \d/.test(t) && !t.startsWith("나 ")) };
        }, seat).catch(() => null)));
        asked.forEach((a, i) => {
          if (!a || a.seat == null) return;
          assert.equal(a.seat, i);
          assert.deepEqual([a.secret, a.extra, a.chips], [[], 0, []], "phone " + (i + 1) + " shows or holds what is not its own");
        });
        if (asked.filter((a) => a?.mine).length > 1) both++;
        const turn = asked.map((a, i) => (a?.mine ? i : -1)).filter((i) => i >= 0);
        if (!turn.length) { await tv.waitForTimeout(12); continue; }
        if (shots && taps < 6) { await shot(tv, taps + "-tv"); for (const i of turn.slice(0, 2)) await shot(phones[i], taps + "-phone" + (i + 1)); }
        // Everybody who is asked answers together.
        const did = await Promise.all((id === "set" ? turn.slice(0, 1) : turn).map(async (i) => {
          const pad = inner(phones[i]);
          if (id === "set") {
            if (!now.set) return 0;
            for (const k of now.set) await pad.locator(".pad-set .piece").nth(k).tap({ timeout: 3000 }).catch(() => {});
            return 1;
          }
          const sure = pad.locator("#padSure .yes"), ready = await sure.count();
          const keys = ready ? sure : pad.locator("button.pad-roll:visible, .pad-hand button.piece:visible, #board button:visible, #board [role=button]:visible, .pad-target:visible, #actions .move:visible, #actions .tabs button:visible");
          const n = await keys.count();
          if (!n) return 0;
          // Lost Cities ends with its deck: take the new card there and not for ever from the discards.
          const deck = id === "lost" ? pad.locator("#actions .move:visible", { hasText: "탐험 덱" }) : null;
          if (!ready && deck && await deck.count()) return deck.first().tap({ timeout: 2500 }).then(() => 1, () => 0);
          return keys.nth(Math.floor(Math.random() * n)).tap({ timeout: 2500 }).then(() => 1, () => 0);
        }));
        if (did.some(Boolean)) { taps++; idle = 0; } else if (++idle > 400) assert.fail("a phone is asked and has nothing to tap");
        if (shots) { await tv.waitForTimeout(450); await shot(tv, taps + "-move"); await tv.waitForTimeout(1500); }
        if (!shots && !phoneBack && taps >= 4) {
          phoneBack = true;
          const last = phones.length - 1;
          await phones[last].reload();
          await seated(phones[last], last);
        }
        if (phoneBack && !tvBack && taps >= 7 && !(await tv.evaluate(() => boardTvQA.table.over()))) {
          tvBack = true;
          await tv.waitForTimeout(150);
          await tv.reload();
          const go = tv.getByRole("button", { name: "하던 대국 이어 하기" });
          if (await go.count()) await go.click();
          else { assert.fail("no game to go on with"); }
          await tv.waitForFunction(() => !document.getElementById("tvLobby").open && boardTvQA.table?.plan);
          seen = -1;
        }
      }
      if (!shots) {
        stage = "result";
        for (const page of phones) await inner(page).locator("#again").waitFor();
        await inner(tv).locator("#again").waitFor();
        const ends = await Promise.all([tv, ...phones].map((p) => inner(p).evaluate(() => [...document.querySelectorAll("#finale li")].map((e) => e.textContent).join("|"))));
        assert(ends[0].length, "no standings");
        assert.equal(new Set(ends).size, 1, "the phones show other standings: " + ends.join(" / "));
        if (want > 1) assert.equal(await inner(phones[1]).locator("#again").isDisabled(), true);
        stage = "again";
        await inner(phones[0]).locator("#again").tap();
        await tv.waitForFunction(() => !boardTvQA.table.over());
        for (const page of phones) await inner(page).waitForFunction(() => !BoardTv.over() && !document.getElementById("finale"));
      }
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ id, phones: want, total, taps, together: both, phoneBack, tvBack, seconds: Math.round((Date.now() - started) / 1000), ok: true }));
    } catch (e) {
      bad++;
      console.log(JSON.stringify({ id, phones: want, total, stage, taps, error: e.message.slice(0, 600), errors: errors.slice(0, 4) }));
      for (const c of contexts) for (const p of c.pages()) console.log("  " + (await p.evaluate(() => (document.querySelector("#padPlay iframe, #stage iframe")?.contentDocument.body ?? document.body).innerText.replace(/\s+/g, " ").slice(0, 200)).catch((e) => e.message)));
      if (shots) for (const [k, c] of contexts.entries()) for (const p of c.pages()) await p.screenshot({ path: path.join(shots, id + "-fail" + k + ".png") }).catch(() => {});
    } finally {
      await Promise.all(contexts.map((c) => c.close().catch(() => {})));
    }
  }
  await browser.close();
  server.close();
  console.log("TV 대국 " + plans.length + "판, 문제 " + bad + "판");
  process.exit(bad ? 1 : 0);
})();
