// The World tables that play through ww-core.js, in TV mode on the Firebase emulator: the PC opens a room without a
// seat, the phones join from its address and every choice is a tap on the picture of the table in ww-pad.html.
//   TV_EMULATOR=9001,9199 node qa/ww-tv-hall.cjs [runs] [shots folder]
// runs: comma list of game:phones or game:phones:seconds. AT_ONCE tables are played side by side (default 1: tables side by side starve each other; run two processes instead). SECONDS (default 75) is the time
// each table gets: a table that has not ended by then is reported as "open", never as finished (NEED_END=1 fails it).
// END=1: random taps seldom finish chess and its like, so the TV comes back to a position one or two moves from the
// end (written into the room as the saved position, then opened by the page's own "하던 대국 이어 하기" and its checks).
// Checked on every table:
//   - the TV cannot be tapped, and shows no card that lies in a hand; no phone is sent a card of another hand
//     (both read from the room itself: the saved position names every hand),
//   - only the seat to move has choices, and what it taps is what the table offers,
//   - a phone cannot read another seat's view, an old revision is refused,
//   - a phone reloaded mid-game has its seat again, the TV reloaded mid-game goes on from the same position,
//   - no page error anywhere; when the game ends every phone shows the result.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist");
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg", ogg: "audio/ogg", woff2: "font/woff2" };
const server = http.createServer((req, res) => {
  const full = path.join(root, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^[\\/]+/, "") || "index.html");
  if (!full.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(full, (err, data) => err ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[full.split(".").at(-1)] || "application/octet-stream" }).end(data));
});
const all = "5:2,11:4,19:2,21:4,24:4,25:4,3:2,12:3,13:4,27:2,29:2,30:2,1:2,2:2,4:2,6:2,7:2,8:2,9:2,10:2,14:2,15:2,16:2,17:2,18:2,28:2";
const runs = (process.argv[2] && process.argv[2] !== "-" ? process.argv[2] : all).split(",").map((r) => r.split(":").map(Number));
const shots = process.argv[3], common = Number(process.env.SECONDS || 75) * 1000, emulator = process.env.TV_EMULATOR || "9001,9199";
if (shots) fs.mkdirSync(shots, { recursive: true });
const sizes = [[390, 844], [360, 740], [412, 915], [844, 390]];
const db = async (id) => (await fetch("http://127.0.0.1:" + emulator.split(",")[0] + "/ceptRooms/" + id + ".json?ns=demo-century-default-rtdb", { headers: { Authorization: "Bearer owner" } })).json();
// How a card of each hidden hand is written in a picture of the table.
const deck = (c) => ["스페이드", "하트", "클로버", "다이아"][Math.floor(c / 13)] + " " + ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"][c % 13];
const last = (c) => (c >= 48 ? null : ["산호", "비취", "호박", "청옥"][Math.floor(c / 12)] + " " + ["1", "2", "3", "4", "5", "6", "7", "8", "건너뛰기", "역방향", "+2", "+3"][c % 12]);
const hands = {
  11: (s) => s.hands.map((h) => h.map(([a, b]) => 'aria-label="' + a + "-" + b + '"')),
  19: (s) => s.hand.map((h) => h.map((c) => 'data-card="' + c + '"')),
  21: (s) => s.hands.map((h) => h.map(last).filter(Boolean).map((t) => 'aria-label="' + t + '"')),
  24: (s) => s.hands.map((h) => h.map((c) => 'aria-label="' + deck(c) + '"')),
  25: (s) => s.hands.map((h) => h.map((c) => 'aria-label="' + deck(c) + '"')),
  30: (s) => s.pen.map((h) => h.map((c) => 'aria-label="' + deck(c) + '"')),
};
const secret = new Set([5, 11, 19, 21, 24, 25, 30]);

// Positions close to the end. cells: the cells of the board to tap as soon as they are offered.
const fill = (n, list) => { const b = Array(n).fill(null); for (const [i, r, p] of list) b[i] = { r, p }; return b; };
const ends = {
  5: (s) => ({ turn: 0, state: { ...s, phase: "guess", handoff: false, guess: [0, 1, 2, 3], sides: s.sides.map(() => ({ answer: [0, 1, 2, 3], log: [], history: [], memo: [] })) } }),
  6: (s) => { const b = s.b.map(() => 0); for (const i of [0, 3, 6, 45]) b[i] = 1; for (const i of [8, 40, 27]) b[i] = 2; return { turn: 0, state: { ...s, b, remaining: [0, 0], capture: true, quiet: 0 } }; },
  7: (s) => ({ turn: 0, state: { ...s, board: s.board.map((_, i) => (i === 60 ? 0 : i % 11 === 5 ? 1 : 2)), last: 5 } }),
  8: (s) => { const b = s.b.map(() => 0); b[42] = 1; b[35] = -1; return { turn: 0, state: { ...s, b, chain: null, quiet: 0 } }; },
  13: (s) => ({ turn: 0, state: { ...s, pos: s.pos.map((_, k) => (k ? [-1, -1, -1, -1] : [57, 57, 57, 54])), die: 3, again: false } }),
  14: (s) => { const points = s.points.map(() => 0); points[0] = 1; points[23] = -1; return { turn: 0, state: { ...s, points, bar: [0, 0], off: [14, 14], dice: [1, 3], rolled: [1, 3], trail: [], opening: false } }; },
  16: (s) => ({ turn: 1, state: { ...s, moves: ["f3", "e5", "g4"] }, cells: [39, 3] }),
  17: (s) => ({ turn: 0, state: { ...s, board: fill(81, [[4, "K", 1], [22, "P", 0], [76, "K", 0]]), hands: [["G"], []], last: null, seen: [] }, cells: [13] }),
  18: (s) => ({ turn: 0, state: { ...s, board: fill(25, [[2, "K", 1], [12, "P", 0], [20, "K", 0]]), hands: [["G"], []], last: null, seen: [] }, cells: [7] }),
  27: (s) => { const i = 0, j = s.cards.findIndex((c, k) => k && c % 13 === s.cards[0] % 13); return { turn: 0, state: { ...s, open: s.cards.map((_, k) => k).filter((k) => k !== i && k !== j), points: [5, 4], picks: [], streak: 0 } }; },
};

async function play(browser, origin, [game, count, own]) {
  const limit = own ? own * 1000 : common;
  const id = game + "-" + count, errors = [], started = Date.now(), contexts = [];
  const row = { id, end: "open", taps: 0, checks: 0, leaks: 0, kb: 0, reload: false, resume: false };
  const open = async (options, name) => {
    const context = await browser.newContext({ reducedMotion: "reduce", ...options });
    contexts.push(context);
    await context.addInitScript(() => localStorage.setItem("lesson-seen", "1"));
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.on("pageerror", (e) => errors.push(name + ": " + e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::|Blocked call to navigator.vibrate/.test(m.text())) errors.push(name + " console: " + m.text().slice(0, 200)); });
    return page;
  };
  const shot = async (page, name) => shots && page.screenshot({ path: path.join(shots, id + "-" + name + ".png") }).catch(() => {});
  try {
    const tv = await open({ viewport: { width: 1600, height: 900 } }, "tv");
    await tv.goto(origin + "/world-table.html?game=" + game + "&tv=1&emulator=" + emulator);
    await tv.locator(".tv-lobby select").selectOption(String(count));
    await tv.getByRole("button", { name: "TV 방 만들기" }).click();
    const invite = await tv.locator(".tv-lobby button[data-url]").getAttribute("data-url"), room = new URL(invite).searchParams.get("room");
    const phones = [];
    for (let i = 0; i < count; i++) {
      const [width, height] = sizes[i], page = await open({ viewport: { width, height }, isMobile: true, hasTouch: true }, "phone " + (i + 1));
      await page.goto(invite.replace(/^http:\/\/[^/]+/, origin));
      await page.locator("#padName").fill(["민지", "수민", "Tom", "하늘"][i]);
      await page.locator("#padEnter").tap();
      if (i < count - 1) await page.locator("#padWait:not([hidden])").waitFor();
      phones.push(page);
    }
    for (const page of phones) await page.frameLocator(".pad-frame").locator("#surface > *").first().waitFor({ state: "attached" });
    if (count > 1) assert.equal(await phones[0].evaluate(() => new Promise((ok) => { TvRoom.watchView(new URLSearchParams(location.search).get("room"), 1, () => ok("read"), () => ok("denied")); setTimeout(() => ok("timeout"), 8000); })), "denied");
    assert.equal(await phones[0].evaluate(() => TvRoom.send(new URLSearchParams(location.search).get("room"), 0, -5, { i: 0 }).then(() => "accepted", () => "refused")), "refused");

    let idle = 0, before = -1, wanted = [];
    while (Date.now() - started < limit) {
      const now = await db(room);
      if (!now) throw Error("the room is gone");
      const views = Object.values(now.views || {}).map((v) => JSON.parse(v));
      row.kb = Math.max(row.kb, Math.round(JSON.stringify(now).length / 1024));
      if (views.every((v) => v.over)) { row.end = "finished"; row.result = views[0].over.title; break; }
      // Hidden hands, from the saved position itself.
      const position = now.state && JSON.parse(now.state).state;
      if (secret.has(game) && position && now.revision !== before) {
        const held = hands[game]?.(position) || [], screen = await tv.evaluate(() => document.querySelector("#surface").innerHTML + document.querySelector(".rail").innerHTML), same = (await db(room))?.revision === now.revision;
        if (same) {
          row.checks++;
          held.forEach((cards, seat) => cards.forEach((mark) => {
            const at = [...views.map((v, k) => (k !== seat && v.page.includes(mark) ? "phone " + (k + 1) : "")), screen.includes(mark) ? "tv" : ""].filter(Boolean);
            if (at.length) { row.leaks++; if (row.leaks < 4) console.log("LEAK", id, mark, "of seat", seat, "on", at.join()); }
          }));
          if (game === 5) {
            // The code each player must crack is on neither its cracker's phone nor the TV; a code being set shows on its setter's phone only.
            const setting = position.phase === "set", turn = JSON.parse(now.state).turn;
            if (setting && (/gem[0-9]/.test(screen) || views.some((v, k) => k !== turn && /gem gem[0-9]/.test(v.page)))) { row.leaks++; console.log("LEAK", id, "code"); }
          }
        }
        before = now.revision;
      }
      assert.ok(await tv.evaluate(() => document.querySelector("#surface").inert), "the TV's table can be tapped");
      views.forEach((v, k) => { if (k !== now.actor) assert.ok(!v.moves.length && !/data-tv=/.test(v.page), "seat " + k + " has choices out of turn"); });
      if (now.actor < 0) { await tv.waitForTimeout(120); continue; }
      const page = phones[now.actor], frame = page.frameLocator(".pad-frame"), view = views[now.actor];
      if (!view.moves.length) { await tv.waitForTimeout(120); if (++idle > 150) throw Error("nobody can move: " + view.prompt); continue; }
      const ready = await page.waitForFunction((rev) => { const f = document.querySelector(".pad-frame")?.contentDocument; return f && document.body.classList.contains("mine") && f.querySelector("[data-tv]:enabled") && !f.body.classList.contains("pad-sent"); }, view.rev, { timeout: 8000 }).then(() => true, () => false);
      if (!ready) { if (++idle > 5) throw Error("the phone to move shows no choice"); continue; }
      const picks = await frame.locator("[data-tv]:enabled").evaluateAll((els) => els.filter((e) => e.offsetParent && e.getBoundingClientRect().width > 0).map((e) => ({ n: e.dataset.tv, cell: [...(e.closest(".board-grid")?.querySelectorAll(".cell") || [])].indexOf(e), held: !e.closest(".board-grid"), primary: e.matches(".primary,.target,.legal,.movable,.match") })));
      if (!picks.length) throw Error("the choices are not visible on the phone: " + view.moves.map((m) => m.label).slice(0, 5));
      const good = picks.filter((p) => p.primary), from = good.length && Math.random() < 0.85 ? good : picks, pick = from[Math.floor(Math.random() * from.length)];
      const next = wanted.length && (wanted.map((c) => picks.find((p) => p.cell === c)).find(Boolean) || picks.find((p) => p.held));
      if (next) pick.n = next.n;
      const target = frame.locator('[data-tv="' + pick.n + '"]').first();
      if (row.taps === 5) { await shot(tv, "tv"); for (const [k, p] of phones.entries()) await shot(p, "phone" + (k + 1)); }
      await target.tap({ timeout: 5000 }).catch(async (e) => { if ((await db(room))?.revision === now.revision) throw Error("a choice cannot be tapped (" + view.moves[pick.n]?.label + "): " + e.message.split("\n").slice(0, 6).join(" ")); });
      // Small stones aim first and are placed by a second tap.
      if (await frame.locator(".pad-aimed").count()) await frame.locator(".pad-aimed").tap({ timeout: 5000 }).catch(() => {});
      row.taps++;
      let moved = false;
      for (let t = 0; t < 80 && !moved; t++) { moved = (await db(room))?.revision !== now.revision; if (!moved) await tv.waitForTimeout(40); }
      if (!moved) throw Error("the table did not answer: " + view.moves[pick.n]?.label);
      idle = 0;
      if (!row.reload && row.taps >= 6) {
        row.reload = true;
        await phones[0].reload();
        await phones[0].frameLocator(".pad-frame").locator("#surface > *").first().waitFor({ state: "attached" });
        assert.match(await phones[0].locator("#padSeat").textContent(), /민지/);
      }
      if (!row.resume && row.taps >= 9) {
        await tv.waitForTimeout(500);
        const was = await db(room);
        if (was.actor >= 0 && was.state) {
          const near = process.env.END && ends[game]?.(JSON.parse(was.state).state);
          if (near) {
            wanted = near.cells || [];
            was.actor = near.turn;
            await fetch("http://127.0.0.1:" + emulator.split(",")[0] + "/ceptRooms/" + room + "/state.json?ns=demo-century-default-rtdb", { method: "PUT", headers: { Authorization: "Bearer owner" }, body: JSON.stringify(JSON.stringify({ turn: near.turn, state: near.state })) });
          }
          await tv.reload();
          await tv.getByRole("button", { name: "하던 대국 이어 하기" }).click();
          await tv.locator(".tv-bar").waitFor();
          await tv.waitForTimeout(300);
          const is = await db(room);
          assert.equal(is.actor, was.actor, "another seat is to move after the TV came back");
          row.resume = true;
        }
      }
    }
    if (row.end === "finished") {
      for (const page of phones) await page.locator(".pad-over").waitFor();
      await shot(tv, "end-tv");
      await shot(phones[0], "end-phone1");
    }
    if (errors.length) row.errors = errors.slice(0, 3);
  } catch (e) {
    row.end = "failed";
    row.error = e.message.slice(0, 500);
    row.errors = errors.slice(0, 3);
    for (const [k, c] of contexts.entries()) for (const p of c.pages()) await shot(p, "fail" + k);
  } finally {
    for (const c of contexts) await c.close().catch(() => {});
  }
  row.seconds = Math.round((Date.now() - started) / 1000);
  row.bad = row.end === "failed" || !!row.errors?.length || !!row.leaks || (process.env.NEED_END && row.end !== "finished");
  console.log((row.bad ? "BAD " : "ok  ") + JSON.stringify(row));
  return row;
}
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({ channel: process.env.CHROME_BIN ? undefined : process.env.QA_CHANNEL || "msedge", executablePath: process.env.CHROME_BIN || undefined, args: process.env.GPU === "0" ? [] : ["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--mute-audio"] });
  const queue = runs.slice(), rows = [];
  await Promise.all(Array.from({ length: Number(process.env.AT_ONCE || 1) }, async () => { while (queue.length) rows.push(await play(browser, origin, queue.shift())); }));
  await browser.close();
  server.close();
  console.log("World TV tables " + rows.length + ": finished " + rows.filter((r) => r.end === "finished").length + ", open " + rows.filter((r) => r.end === "open").length + ", problems " + rows.filter((r) => r.bad).length);
  process.exit(rows.some((r) => r.bad) ? 1 : 0);
})();
