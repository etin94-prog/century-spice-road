// TV mode when a player leaves (tv-away.mjs), on the Firebase emulator: phones join, then the TV's own keys hand the
// seats to the computer and give them back. Nobody taps a phone: every move in the log is the computer's.
//   TV_EMULATOR=9001,9199 node qa/tv-away.cjs [runs] [shots folder]     runs: [s]game:phones[:seconds], s = Second 51
// Checked at every table:
//   - the screen lock is asked for when the game starts,
//   - the key names the phone seat the table waits for; after it that seat is played by the computer and its phone is
//     told so and offers nothing; the other phone still has its turn,
//   - with every phone seat away the game goes on by itself (MOVES positions, or the end),
//   - a TV reloaded and resumed still knows who is away,
//   - "돌아옴" gives the seat back: its phone is asked again,
//   - no page error. LATE=1 also waits a minute for the key to ask by itself.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist");
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml" };
const server = http.createServer((req, res) => {
  const full = path.join(root, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^[\\/]+/, "") || "index.html");
  if (!full.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(full, (err, data) => err ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[full.split(".").at(-1)] || "application/octet-stream" }).end(data));
});
const turns = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 24, 25, 27, 28, 29, 30, 31, 32, 33, 34, 35, 38];
const all = [...turns.map((n) => n + ":2"), ...Array.from({ length: 30 }, (_, k) => "s" + (k + 3) + ":2")].join();
const runs = (process.argv[2] && process.argv[2] !== "-" ? process.argv[2] : all).split(",").map((r) => { const [g, n, t] = r.split(":"); return { second: g[0] === "s", game: Number(g.replace("s", "")), count: Number(n || 2), own: Number(t) }; });
const shots = process.argv[3], common = Number(process.env.SECONDS || 40) * 1000, emulator = process.env.TV_EMULATOR || "9001,9199", MOVES = Number(process.env.MOVES || 16);
if (shots) fs.mkdirSync(shots, { recursive: true });
const db = async (id) => (await fetch("http://127.0.0.1:" + emulator.split(",")[0] + "/ceptRooms/" + id + ".json?ns=demo-century-default-rtdb", { headers: { Authorization: "Bearer owner" } })).json();
const names = ["민지", "수민", "Tom", "하늘"], rest = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function play(browser, origin, { second, game, count, own }) {
  const limit = own ? own * 1000 : common, id = (second ? "s" : "") + game + "-" + count, errors = [], lost = [], contexts = [], started = Date.now();
  const row = { id, end: "open", moves: 0, turns: {}, resume: false, back: false };
  const open = async (options, name) => {
    const context = await browser.newContext({ reducedMotion: "reduce", ...options });
    contexts.push(context);
    await context.addInitScript(() => {
      localStorage.setItem("lesson-seen", "1");
      window.locks = 0;
      Object.defineProperty(navigator, "wakeLock", { value: { request: async () => { window.locks++; return {}; } } });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.on("pageerror", (e) => errors.push(name + ": " + e.message + " " + (e.stack || "").split("\n")[1]));
    page.on("requestfailed", (r) => { if (!/ERR_ABORTED/.test(r.failure()?.errorText)) lost.push(name + " " + r.url().split("?")[0].slice(-60) + " " + r.failure()?.errorText); });
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::|Blocked call to navigator.vibrate/.test(m.text())) errors.push(name + " console: " + m.text().slice(0, 200)); });
    return page;
  };
  const shot = async (page, name) => shots && page.screenshot({ path: path.join(shots, id + "-" + name + ".png") }).catch(() => {});
  let doing = "start", bell;
  const hung = new Promise((_, no) => { bell = setTimeout(() => no(Error("hung while: " + doing)), limit + 150000); });
  const table = async () => {
    const tv = await open({ viewport: { width: 1600, height: 900 } }, "tv");
    await tv.goto(origin + (second ? "/second.html?game=" : "/world-table.html?game=") + game + "&tv=1&emulator=" + emulator);
    if (!second) await tv.locator(".tv-lobby select").selectOption(String(count));
    await tv.getByRole("button", { name: "TV 방 만들기" }).click();
    const invite = await tv.locator(".tv-lobby button[data-url]").getAttribute("data-url"), room = new URL(invite).searchParams.get("room"), phones = [];
    for (let i = 0; i < count; i++) {
      const page = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, "phone " + (i + 1));
      await page.goto(invite);
      await page.locator("#padName").fill(names[i]);
      await page.locator("#padEnter").tap();
      if (i < count - 1) await page.locator("#padWait:not([hidden])").waitFor();
      phones.push(page);
    }
    await tv.locator(".tv-bar").waitFor();
    assert.ok(await tv.evaluate(() => window.locks) > 0, "no screen lock was asked for");
    const views = (now) => Object.values(now.views || {}).map((v) => JSON.parse(v));
    const over = (now) => views(now).length > 0 && views(now).every((v) => v.over);
    const until = async (test, ms, what) => { const end = Date.now() + ms; for (;;) { const now = await db(room); if (now && test(now)) return now; if (Date.now() > end) throw Error("waited in vain: " + what + " (actor " + now?.actor + ", " + (await tv.locator("#status, #stage").first().textContent().catch(() => "")) + ")"); await rest(80); } };
    if (process.env.LATE) { await tv.locator(".tv-gone.late").waitFor({ timeout: 75000 }); await shot(tv, "late"); }
    // one seat after the other goes to the computer
    const away = new Set();
    while (away.size < count) {
      const now = await until((n) => n.actor >= 0 || over(n), 30000, "a phone seat to move");
      if (over(now)) break;
      assert.ok(!away.has(now.actor), "a seat that is away was asked");
      const key = tv.locator(".tv-gone");
      await tv.waitForFunction((s) => document.querySelector(".tv-gone")?.dataset.seat === String(s), now.actor);
      assert.match(await key.textContent(), new RegExp(names[now.actor]));
      if (!away.size) await shot(tv, "asked");
      await key.click();
      away.add(now.actor);
      const then = await until((n) => over(n) || /AI가 대신/.test(JSON.parse(n.views["s" + now.actor]).turn), 5000, "the phone to be told");
      if (over(then)) break;
      const mine = JSON.parse(then.views["s" + now.actor]);
      assert.ok(!mine.mine && !mine.moves.length && !mine.aim, "the phone of a seat that is away still has choices");
      if (away.size === 1) { await rest(700); await shot(phones[now.actor], "phone-away"); }
    }
    // the computer plays them all
    const begun = Date.now(); // the time given is for the computer's moves, not for joining
    let last = "", quiet = Date.now(), resumed = false;
    while (Date.now() - begun < limit) {
      const now = await db(room);
      if (over(now)) { row.end = "finished"; row.result = views(now)[0].over.title; break; }
      if (now.actor >= 0) throw Error("a seat that is away was asked: " + now.actor);
      const at = second ? now.state : now.state || JSON.stringify(now.views);
      if (at !== last) { last = at; quiet = Date.now(); row.moves++; try { const t = JSON.parse(now.state); const q = t.turn ?? JSON.parse(t.at || "{}").turn ?? t.who; if (q !== undefined) row.turns[q] = (row.turns[q] || 0) + 1; } catch {} }
      if (Date.now() - quiet > 24000) throw Error("the computer does not move: " + (await tv.locator("#status, #stage").first().textContent()));
      if (!resumed && row.moves >= 5) {
        resumed = true;
        await shot(tv, "away");
        doing = "reload";
        await tv.reload();
        doing = "resume";
        await tv.getByRole("button", { name: "하던 대국 이어 하기" }).click();
        await tv.locator(".tv-bar").waitFor();
        doing = "after the resume";
        if (!over(await db(room))) { assert.equal(await tv.locator(".tv-back").count(), count, "the TV forgot who is away"); row.resume = true; }
        quiet = Date.now();
      }
      if (row.moves >= MOVES && !process.env.NEED_END) break;
      await rest(60);
    }
    if (row.end === "open") {
      const q = [...away][0];
      await tv.locator('.tv-back[data-seat="' + q + '"]').click();
      const now = await until((n) => n.actor === q || over(n), 30000, names[q] + " to be asked again");
      if (!over(now)) {
        const mine = JSON.parse(now.views["s" + q]);
        assert.ok(mine.mine && !/AI가 대신/.test(mine.turn), "the phone that came back is not asked");
        await phones[q].waitForFunction(() => document.body.classList.contains("mine"));
        row.back = true;
      }
    }
    doing = "last picture";
    await shot(tv, "last");
    if (errors.length) row.errors = errors.slice(0, 3);
  };
  try { await Promise.race([table(), hung]); } catch (e) {
    row.end = "failed"; row.error = e.message.slice(0, 400); row.lost = lost.slice(0, 4); row.errors = errors.slice(0, 3);
    for (const [k, c] of contexts.entries()) for (const p of c.pages()) await shot(p, "fail" + k);
  } finally { clearTimeout(bell); for (const c of contexts) await Promise.race([c.close().catch(() => {}), new Promise((ok) => setTimeout(ok, 8000))]); }
  row.seconds = Math.round((Date.now() - started) / 1000);
  row.bad = row.end === "failed" || !!row.errors?.length || (process.env.NEED_END && row.end !== "finished") || (row.end === "open" && row.moves < 5);
  console.log((row.bad ? "BAD " : "ok  ") + JSON.stringify(row));
  return row;
}
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port, browser = await chromium.launch({ channel: process.env.CHROME_BIN ? undefined : process.env.QA_CHANNEL || "msedge", executablePath: process.env.CHROME_BIN || undefined });
  const rows = [];
  for (const run of runs) rows.push(await play(browser, origin, run));
  await browser.close();
  server.close();
  console.log("TV away " + rows.length + ": problems " + rows.filter((r) => r.bad).length);
  process.exit(rows.some((r) => r.bad) ? 1 : 0);
})();
