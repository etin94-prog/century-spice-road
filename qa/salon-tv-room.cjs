// Popular board games in TV mode, on the Firebase emulator: the PC opens a room without a seat, phones join from the
// address in its QR code, every choice is a tap on a phone, and the game is played to its end.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/salon-tv-room.cjs [games] [shots folder]"
// games: comma list (default: all twelve). Checked on the way:
//   - the TV never shows a choice button or a hand section ("내 패" …),
//   - a phone cannot read another seat's view, and a tap sent with an old revision is refused by the rules,
//   - a phone reloaded mid-game takes its seat back without retyping its name,
//   - the TV reloaded mid-game picks the same game up again ("하던 대국 이어 하기") and the phones keep playing,
//   - no page error on the TV or a phone; every phone ends on the result.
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
// Step 1: hidden hands and secret choices. Step 2: open 2-4 player tables.
const hidden = ["lost", "six", "sale", "society", "lama", "red", "inca", "thegame", "schotten", "museum-auction", "signal-court", "monsoon-regatta"];
const open = ["azul", "lucky", "thanks", "coloretto", "stop", "worms", "tidal-garden", "lantern-blocks", "ceramic-echo", "coral-terraces", "copper-lines", "postal-loop", "glacier-link", "tidal-bridges", "herb-consortium", "clockwork-bazaar", "cloud-kitchen", "paper-embassy", "comet-vault", "tea-train", "wind-pearl", "volcano-post"];
// Step 6: open two-player boards, a phone picks squares on a grid.
const boards = ["santorini", "quarto", "quixo", "gobble"];
const all = [...hidden, ...open, ...boards];
const games = process.argv[2] && process.argv[2] !== "-" ? process.argv[2].split(",") : all;
const shots = process.argv[3] || null;
if (shots) fs.mkdirSync(shots, { recursive: true });
// Phones and total seats for each game: as many phones as the room allows (four at most), and one computer seat
// where the table seats more, so both kinds of turn are played.
const plan = { lost: [2, 2], schotten: [2, 2], six: [3, 4], sale: [3, 4], society: [3, 4], lama: [3, 4], red: [3, 4], inca: [3, 4], thegame: [3, 4], "museum-auction": [3, 4], "signal-court": [2, 3], "monsoon-regatta": [4, 4] };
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
    let [phonesWanted, total] = plan[id] || [];
    const contexts = [];
    let stage = "open";
    try {
      const tvContext = await browser.newContext({ viewport: { width: 1600, height: 900 }, reducedMotion: "reduce" });
      contexts.push(tvContext);
      const tv = await tvContext.newPage(); watch(tv, "tv");
      await tv.goto(origin + "/salon.html?game=" + id + "&tv=1&emulator=" + (process.env.TV_EMULATOR || "1") + "");
      await tv.locator(".tv-lobby select").first().waitFor();
      const [phoneSelect, totalSelect, levelSelect] = await tv.locator(".tv-lobby select").all();
      if (!plan[id]) {
        // Not listed: the largest table the lobby offers (four at most), all phones but one computer seat when it seats
        // three or more, so both kinds of turn are played.
        const most = Math.max(...(await phoneSelect.locator("option").evaluateAll((o) => o.map((x) => Number(x.value)))));
        await phoneSelect.selectOption(String(most));
        const totals = await totalSelect.locator("option").evaluateAll((o) => o.map((x) => Number(x.value)));
        total = Math.max(...totals.filter((n) => n <= 4));
        phonesWanted = total >= 3 ? total - 1 : total;
      }
      await phoneSelect.selectOption(String(phonesWanted));
      await totalSelect.selectOption(String(total));
      await levelSelect.selectOption({ index: 0 });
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
      let taps = 0, reloaded = false, resumed = false, leaks = 0, rounds = 0;
      while (Date.now() - started < 8 * 60 * 1000) {
        rounds++;
        const over = await Promise.all(phones.map((p) => p.locator(".pad-over").count()));
        if (over.every(Boolean)) break;
        const tvState = await tv.evaluate(() => ({
          buttons: document.querySelectorAll("#actions button").length,
          secret: [...document.querySelectorAll("#board [data-label]")].map((e) => e.dataset.label).filter((l) => ["내 패", "내 카드", "선택한 카드", "내 보유 카드"].includes(l) || (/ · 칩 \d/.test(l) && document.body.innerText.includes("의 차례"))).length,
        }));
        if (tvState.buttons || tvState.secret) leaks++;
        // A phone sees only its own secret counts ("나 · 칩 7"), never another player's.
        for (const page of phones)
          if (await page.evaluate(() => [...document.querySelectorAll("#padPlay h3")].some((h) => / · 칩 \d/.test(h.textContent) && !h.textContent.startsWith("나 ")))) leaks++;
        let tapped = false;
        for (const page of phones) {
          if (!(await page.evaluate(() => document.body.classList.contains("mine")))) continue;
          const buttons = page.locator("#padMoves button");
          const n = await buttons.count();
          if (!n) continue;
          if (shots && taps === 2) await page.screenshot({ path: path.join(shots, id + "-phone-turn.png") });
          if (shots && taps === 3) await page.screenshot({ path: path.join(shots, id + "-phone-turn2.png") });
          await buttons.nth(Math.floor(Math.random() * n)).tap().catch(() => {});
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
          const before = await phones[0].locator("#padLog li").allTextContents();
          await tv.reload();
          await tv.getByRole("button", { name: "하던 대국 이어 하기" }).click();
          await tv.locator(".tv-lobby").waitFor({ state: "hidden" });
          await tv.locator(".tv-bar").waitFor();
          assert.ok(before.length, "no log before the TV reload");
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
  const bad = results.filter((r) => !r.finished || r.leaks || r.errors);
  console.log("TV games " + results.length + ", finished " + results.filter((r) => r.finished).length + ", problems " + bad.length);
  process.exit(bad.length ? 1 : 0);
})();
