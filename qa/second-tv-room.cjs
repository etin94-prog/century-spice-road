// Second 51 hidden-hand duels (3-14) in TV mode, on the Firebase emulator: the PC opens a room without a seat, two
// phones join from its QR address, every choice is a tap on a phone, and the match is played to its end.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/second-tv-room.cjs [games] [shots folder]"
// games: comma list of numbers (default 3-14; the open boards 15-32 by name). Checked on the way:
//   - the TV has no choice button, and while a round is being chosen every hidden card on it is face down
//     (foreheads, backs, hands, bids, the hidden equation card, the memory squares),
//   - a phone cannot read the other seat's view, and a tap sent with an old revision is refused by the rules,
//   - a phone reloaded mid-game takes its seat back, the TV reloaded mid-game picks the match up again,
//   - no page error on the TV or a phone; both phones end on the result.
//   - open boards (15-32): what the phone's grid shows on each square is what the TV board shows there, and
//     "← 다시 고르기" takes back the parts picked so far.
const assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { chromium } = require("playwright");
const http = require("node:http");
const root = path.join(__dirname, "../dist");
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg", ogg: "audio/ogg", woff2: "font/woff2" };
const createServer = () => http.createServer((req, res) => {
  const file = path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^[\\/]+/, "") || "index.html";
  const full = path.join(root, file);
  if (!full.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(full, (err, data) => {
    if (err) return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(data);
  });
});
const all = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(String);
const games = process.argv[2] && process.argv[2] !== "-" ? process.argv[2].split(",") : all;
const shots = process.argv[3] || null;
if (shots) fs.mkdirSync(shots, { recursive: true });
// Tiles that must be face down while the round is being chosen: anything a player holds or bids.
const hiddenName = /이마|뒷면|숫자|패|입찰|비공개|^[A-P]$/;
// 양날의 경매 renames a negative prize tile "▼ 손실 입찰" (second-ui.js): that is the open prize, not a bid.
const openName = /공통|공용|앞면|상금|이월|경매 칸|손실 입찰/;
const sizes = [[390, 844], [360, 740], [412, 915], [844, 390]];
(async () => {
  const server = createServer();
  const browser = await chromium.launch({ channel: process.env.CHROME_BIN ? undefined : "msedge", executablePath: process.env.CHROME_BIN || undefined });
  const results = [];
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port;
  for (const id of games) {
    const errors = [], started = Date.now();
    const watch = (page, name) => { page.setDefaultTimeout(30000); page.on("pageerror", (e) => errors.push(name + ": " + e.message)); };
    const phonesWanted = 2, total = 2;
    const contexts = [];
    let stage = "open";
    try {
      const tvContext = await browser.newContext({ viewport: { width: 1600, height: 900 }, reducedMotion: "reduce" });
      contexts.push(tvContext);
      const tv = await tvContext.newPage(); watch(tv, "tv");
      await tv.goto(origin + "/second.html?game=" + id + "&tv=1&emulator=" + (process.env.TV_EMULATOR || "1") + "");
      await tv.getByRole("button", { name: "TV 방 만들기" }).waitFor();
      if (shots) await tv.screenshot({ path: path.join(shots, id + "-tv-setup.png") });
      stage = "create";
      await tv.getByRole("button", { name: "TV 방 만들기" }).click();
      const invite = await tv.locator(".tv-lobby button[data-url]").getAttribute("data-url");
      assert.match(invite, /tv-pad\.html\?room=[a-f0-9]{32}&emulator=/);
      if (shots) await tv.screenshot({ path: path.join(shots, id + "-tv-lobby.png") });
      stage = "join";
      const phones = [];
      for (let i = 0; i < phonesWanted; i++) {
        const [width, height] = sizes[i];
        const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
        contexts.push(context);
        const page = await context.newPage(); watch(page, "phone " + (i + 1));
        await page.goto(invite.replace(/^http:\/\/[^/]+/, origin));
        await page.locator("#padName").fill("선수" + (i + 1));
        await page.locator("#padEnter").tap();
        if (i < phonesWanted - 1) await page.locator("#padWait:not([hidden])").waitFor();
        phones.push(page);
      }
      stage = "start";
      for (const page of phones) await page.locator("#padPlay:not([hidden])").waitFor();
      await tv.locator(".tv-lobby").waitFor({ state: "hidden" });
      // A phone may read its own view only, and a stale revision is refused.
      const peek = await phones[0].evaluate((other) => new Promise((resolve) => {
        const room = new URLSearchParams(location.search).get("room");
        TvRoom.watchView(room, other, () => resolve("read"), () => resolve("denied"));
        setTimeout(() => resolve("timeout"), 8000);
      }), 1);
      assert.equal(peek, "denied", "phone 1 read seat 2's view");
      const stale = await phones[0].evaluate(() => {
        const room = new URLSearchParams(location.search).get("room");
        return TvRoom.send(room, 0, -5, { i: 0 }).then(() => "accepted", () => "refused");
      });
      assert.equal(stale, "refused", "a stale request was accepted");
      let taps = 0, reloaded = false, resumed = false, leaks = 0, rounds = 0, gridMismatch = 0, gridChecks = 0, backChecked = false;
      const board = Number(id) >= 15;
      while (Date.now() - started < 12 * 60 * 1000) {
        rounds++;
        const over = await Promise.all(phones.map((p) => p.locator(".pad-over").count()));
        if (over.every(Boolean)) break;
        const tvState = await tv.evaluate(([hidden, open, game]) => {
          const choosing = /고르는 중/.test(document.getElementById("stage").textContent);
          const tiles = [...document.querySelectorAll("#surface .playing")].map((e) => [e.querySelector("small")?.textContent || "", e.querySelector("strong")?.textContent || ""]);
          const shown = choosing ? tiles.filter(([n, v]) => new RegExp(hidden).test(n) && !new RegExp(open).test(n) && v !== "?" && !(game === "9" && /^(흑|백|대기|고르는 중)$/.test(v))) : [];
          return { buttons: [...document.querySelectorAll("#moves button, #surface button.legal")].filter((b) => b.offsetParent).length, shown: shown.map((x) => x.join("=")), tiles: tiles.length };
        }, [hiddenName.source, openName.source, id]);
        if (tvState.buttons || tvState.shown.length) { leaks++; if (leaks < 3) console.log("LEAK", id, JSON.stringify(tvState)); }
        let tapped = false;
        for (const page of phones) {
          if (!(await page.evaluate(() => document.body.classList.contains("mine")))) continue;
          if (board) {
            // The phone's squares against the TV board: same square, same piece.
            // Right after a move the TV has redrawn and the phone's next view may still be on its way: a square that
            // differs is read again after a short wait, and only a difference that stays counts.
            const compare = async () => {
              const phoneCells = await page.evaluate(() => {
                const grid = document.querySelector(".pad-squares");
                if (!grid) return null;
                return [...grid.children].map((e, k) => ({ k, text: e.querySelector("small")?.textContent || "" }));
              });
              if (!phoneCells) return null;
              const tvCells = await tv.evaluate(() => [...document.querySelectorAll("#surface .cell")].map((e) => e.getAttribute("aria-label") || e.textContent.trim()));
              const shown = phoneCells.filter((c) => c.text);
              return { shown, off: shown.filter((c) => !(tvCells[c.k] || "").includes(c.text)).map((c) => [c.k, c.text, tvCells[c.k]]) };
            };
            // Compare only when the TV also says it is this phone's turn: then both show the same move.
            const who = (await page.locator("#padSeat").textContent()).split(" · ")[0];
            const sameTurn = async () => (await tv.locator("#stage").textContent()).startsWith(who + "님이 폰에서");
            let seen = (await sameTurn()) ? await compare() : null;
            if (seen?.off.length) { await page.waitForTimeout(900); seen = (await sameTurn()) ? await compare() : null; }
            if (seen) {
              gridChecks += seen.shown.length;
              gridMismatch += seen.off.length;
              for (const [k, text, there] of seen.off.slice(0, 2)) console.log("GRID", id, k, JSON.stringify(text), JSON.stringify(there));
            }
            const back = page.locator("#padMoves .pad-back", { hasText: "다시 고르기" });
            if (!backChecked && (await back.count())) {
              backChecked = true;
              const rev = await page.evaluate(() => document.getElementById("padPrompt").textContent);
              await back.first().tap();
              await page.waitForFunction((before) => document.getElementById("padPrompt").textContent !== before && !/고른 것/.test(document.getElementById("padPrompt").textContent), rev, { timeout: 8000 });
              taps++; tapped = true;
              break;
            }
          }
          const buttons = page.locator("#padMoves button");
          const n = await buttons.count();
          if (!n) continue;
          // Random taps, but not the undo buttons of the equation table, so a match ends in reasonable time.
          const labels = await buttons.allTextContents();
          const useful = labels.map((l, k) => (/되돌리기|다시 배열|다른 것 고르기|다시 고르기/.test(l) ? -1 : k)).filter((k) => k >= 0);
          if (shots && taps === 2) await page.screenshot({ path: path.join(shots, id + "-phone-turn.png") });
          if (shots && taps === 3) await page.screenshot({ path: path.join(shots, id + "-phone-turn2.png") });
          const pickIndex = useful.length ? useful[Math.floor(Math.random() * useful.length)] : Math.floor(Math.random() * n);
          await buttons.nth(pickIndex).tap().catch(() => {});
          taps++; tapped = true;
          await page.waitForTimeout(150);
          if (!reloaded && taps === 6) {
            reloaded = true;
            await page.reload();
            await page.locator("#padPlay:not([hidden])").waitFor();
            assert.match(await page.locator("#padSeat").textContent(), /선수/);
          }
          break;
        }
        if (!resumed && taps >= 10) {
          resumed = true;
          const before = await phones[0].locator(board ? "#padInfo .pad-chip" : "#padHand :is(.pad-chip, .pad-faces > [aria-label])").allTextContents();
          await tv.reload();
          await tv.getByRole("button", { name: "하던 대국 이어 하기" }).click();
          await tv.locator(".tv-lobby").waitFor({ state: "hidden" });
          await tv.locator(".tv-bar").waitFor();
          assert.ok(before.length, "no cards on phone 1 before the TV reload");
        }
        if (shots && taps === 4) {
          await tv.screenshot({ path: path.join(shots, id + "-tv-play.png") });
          await phones[0].screenshot({ path: path.join(shots, id + "-phone-1.png") });
        }
        if (!tapped) await tv.waitForTimeout(250);
      }
      const finished = (await Promise.all(phones.map((p) => p.locator(".pad-over").count()))).every(Boolean);
      if (shots) {
        await tv.screenshot({ path: path.join(shots, id + "-tv-end.png") });
        await phones[0].screenshot({ path: path.join(shots, id + "-phone-end.png") });
      }
      const row = { id, phones: phonesWanted, total, finished, taps, resumed, leaks, errors: errors.length, seconds: Math.round((Date.now() - started) / 1000) };
      if (board) Object.assign(row, { gridChecks, gridMismatch, backChecked });
      results.push(row);
      console.log(JSON.stringify(row) + (errors.length ? " " + errors.slice(0, 3).join(" | ") : ""));
    } catch (e) {
      results.push({ id, finished: false, error: e.message, errors: errors.length });
      console.log(JSON.stringify({ id, stage, error: e.message.split("\n")[0], errors: errors.slice(0, 3) }));
      if (stage === "join" && process.env.TV_DEBUG) {
        const tvPage = contexts[0]?.pages()[0];
        const dump = await tvPage?.evaluate(async () => {
          const url = document.querySelector(".tv-lobby button[data-url]")?.dataset.url;
          const id = url && new URL(url).searchParams.get("room");
          const { db, database } = await TvRoom.connect();
          const v = (await db.get(db.ref(database, "ceptRooms/" + id))).val();
          return JSON.stringify({ keys: Object.keys(v || {}), seats: v?.seats, names: v?.names, meta: v?.meta, revision: v?.revision, views: v?.views && Object.keys(v.views) });
        }).catch((x) => "dump failed " + x.message);
        console.log("ROOM", dump);
        for (const c of contexts.slice(1)) for (const p of c.pages()) console.log("PHONE", await p.evaluate(async () => {
          const id = new URLSearchParams(location.search).get("room");
          const { db, database, uid } = await TvRoom.connect();
          const R = (c) => db.ref(database, "ceptRooms/" + id + "/" + c);
          const out = { uid: uid.slice(0, 6), emu: TvRoom.emulator, err: document.getElementById("padError")?.textContent };
          try { out.meta = (await db.get(R("meta"))).val()?.host?.slice(0, 6); } catch (e) { out.meta = e.message; }
          for (const k of ["s0", "s1", "s2"]) { try { await db.update(db.ref(database, "ceptRooms/" + id), { ["seats/" + k]: uid, ["names/" + k]: "재시도" }); out[k] = "ok"; break; } catch (e) { out[k] = "denied"; } }
          try { await db.set(R("seats/s2"), uid); out.seatOnly = "ok"; } catch (e) { out.seatOnly = e.message; }
          return JSON.stringify(out);
        }).catch((x) => "phone eval failed " + x.message));
      }
      if (shots) for (const [k, c] of contexts.entries()) for (const p of c.pages()) await p.screenshot({ path: path.join(shots, id + "-fail-" + k + ".png") }).catch(() => {});
    } finally {
      for (const c of contexts) await c.close().catch(() => {});
    }
  }
  await browser.close();
  server.close();
  const bad = results.filter((r) => !r.finished || r.leaks || r.errors || r.gridMismatch);
  console.log("Second TV games " + results.length + ", finished " + results.filter((r) => r.finished).length + ", problems " + bad.length);
  process.exit(bad.length ? 1 : 0);
})();
