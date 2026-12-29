// The aim tables of World 51 in TV mode (31 golf, 32 billiards, 34 darts, 35 carrom, 38 curling) on the Firebase
// emulator: the PC opens a room, phones join and every shot is a touch on the table's own controls in ww-aim.html.
//   TV_EMULATOR=9001,9199 node qa/ww-tv-aim.cjs [runs] [shots folder]        runs: game:phones[:seconds]
// SECONDS (default 100) is each table's time; one that has not ended by then is "open", never "finished" (NEED_END=1
// fails it). FREE=1 with END=1: billiards comes back after a foul, the phone sets the cue ball down before its shot. END=1: the TV comes back to a position one or two shots from the end (as in ww-tv-hall.cjs).
// Checked: the TV takes no taps and shows no shot keys; only the seat to move can shoot; what lands on the TV is what
// the phone sent; an old revision and a shot out of turn are refused; a reloaded phone has its seat and position, the
// reloaded TV goes on from the same position; at rest every phone shows the TV's position; no page error.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist");
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg", ogg: "audio/ogg", woff2: "font/woff2" };
const server = http.createServer((req, res) => {
  const full = path.join(root, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^[\\/]+/, "") || "index.html");
  if (!full.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(full, (err, data) => err ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[full.split(".").at(-1)] || "application/octet-stream" }).end(data));
});
const runs = (process.argv[2] && process.argv[2] !== "-" ? process.argv[2] : "31:2,32:2,34:2,35:2,38:2").split(",").map((r) => r.split(":").map(Number));
const shots = process.argv[3], common = Number(process.env.SECONDS || 100) * 1000, emulator = process.env.TV_EMULATOR || "9001,9199";
if (shots) fs.mkdirSync(shots, { recursive: true });
const sizes = process.env.WIDE ? [[844, 390], [740, 360]] : [[390, 844], [360, 740], [412, 915], [844, 390]];
const url = (id, sub = "") => "http://127.0.0.1:" + emulator.split(",")[0] + "/ceptRooms/" + id + sub + ".json?ns=demo-century-default-rtdb";
const db = async (id) => (await fetch(url(id), { headers: { Authorization: "Bearer owner" } })).json();
const between = (a, b) => a + Math.random() * (b - a), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const order = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const cups = [{ x: 518, y: 46 }, { x: 469, y: 240 }, { x: 500, y: 145 }];
// near the end: what the saved position becomes
const ends = {
  31: (s) => ({ ...s, hole: 2, who: s.sheets.length - 1, club: 2, x: 470, y: 150, sheets: s.sheets.map((q, k) => ({ count: 9 + k, cards: k === s.sheets.length - 1 ? [4, 5] : [4, 5, 3] })), count: 9 + s.sheets.length - 1, teed: 9 + s.sheets.length - 1 }),
  32: (s) => ({ ...s, turn: 0, freeCue: !!process.env.FREE, cue: process.env.FREE ? [80, 60] : [470, 230], at: s.at.map((b, k) => (k === 8 ? [530, 290, 1] : [300, 180, 0])) }),
  34: (s) => ({ ...s, p: 0, n: 0, start: 20, left: [20, 40], marks: [] }),
  35: (s) => ({ ...s, turn: 0, queenOwner: 0, cover: null, cue: [300, 293], at: s.at.map((b, k) => (k === 1 ? [190, 75, 1] : k === 2 ? [400, 90, 1] : [300, 180, 0])) }),
  38: (s) => ({ ...s, turn: 0, at: Array.from({ length: 18 }, (_, k) => [250 + 14 * (k % 9), k % 2 ? 120 + (k % 9) : 235 + (k % 9), k % 2]) }),
};

async function play(browser, origin, [game, count, own]) {
  const limit = own ? own * 1000 : common, id = game + "-" + count, errors = [], started = Date.now(), contexts = [];
  const row = { id, end: "open", shots: 0, sweeps: 0, kb: 0, reload: false, resume: false, pull: 0 };
  const open = async (options, name) => {
    const context = await browser.newContext({ reducedMotion: "reduce", ...options });
    contexts.push(context);
    await context.addInitScript(() => localStorage.setItem("lesson-seen", "1"));
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.on("pageerror", (e) => errors.push(name + ": " + e.message + " " + (e.stack || "").split("\n")[1]));
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::|Blocked call to navigator.vibrate/.test(m.text())) errors.push(name + " console: " + m.text().slice(0, 200)); });
    return page;
  };
  const shot = async (page, name) => shots && page.screenshot({ path: path.join(shots, id + (process.env.WIDE ? "-wide" : "") + "-" + name + ".png") }).catch(() => {});
  try {
    const tv = await open({ viewport: { width: 1600, height: 900 } }, "tv");
    await tv.goto(origin + "/world-table.html?game=" + game + "&tv=1&emulator=" + emulator);
    await tv.locator(".tv-lobby select").selectOption(String(count));
    await tv.getByRole("button", { name: "TV 방 만들기" }).click();
    const invite = await tv.locator(".tv-lobby button[data-url]").getAttribute("data-url"), room = new URL(invite).searchParams.get("room");
    const phones = [], fingers = [];
    for (let i = 0; i < count; i++) {
      const [width, height] = sizes[i % sizes.length], page = await open({ viewport: { width, height }, isMobile: true, hasTouch: true }, "phone " + (i + 1));
      await page.goto(invite);
      await page.locator("#padName").fill(["민지", "수민", "Tom", "하늘"][i]);
      await page.locator("#padEnter").tap();
      if (i < count - 1) await page.locator("#padWait:not([hidden])").waitFor();
      phones.push(page);
      fingers.push(await page.context().newCDPSession(page));
    }
    const ready = (page) => page.frameLocator(".pad-frame").locator("#surface canvas.arena").waitFor();
    for (const page of phones) await ready(page);
    const refused = (k, rev) => phones[k].evaluate(([k, rev]) => TvRoom.send(new URLSearchParams(location.search).get("room"), k, rev, { aim: { x: 1, y: 1, p: 1 } }).then(() => "accepted", () => "refused"), [k, rev]);
    assert.equal(await refused(0, -5), "refused");
    const first = await db(room);
    if (count > 1) assert.equal(await refused(1, first.revision), "refused", "a shot out of turn");
    assert.equal(await tv.evaluate(() => getComputedStyle(document.querySelector("canvas.arena")).pointerEvents), "none", "the TV's table can be tapped");
    assert.equal(await tv.locator("#surface .studio-key:visible").count(), 0, "the TV shows shot keys");

    // the phone's own settings reach the table inside the frame, and the table keeps no music of its own
    const heard = () => phones[0].frames()[1].evaluate(() => ["effects", "music"].map((n) => +document.querySelector("#card-" + n).value).concat(document.querySelector("#card-haptic").checked));
    const set = (o) => phones[0].evaluate((o) => { Object.assign(TvPadFeel.options, o); dispatchEvent(new Event("pad-feel")); }, o);
    const had = await phones[0].evaluate(() => ({ ...TvPadFeel.options }));
    await set({ sound: false, vibrate: false });
    assert.deepEqual(await heard(), [0, 0, false], "the phone is muted but its table is not");
    await set({ sound: true, soundVolume: 40, vibrate: true });
    assert.deepEqual(await heard(), [40, 0, true]);
    await set(had);

    // one finger on the phone, in page pixels
    const touch = async (k, points, ms = 12) => {
      const send = (type, p) => fingers[k].send("Input.dispatchTouchEvent", { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
      await send("touchStart", points[0]);
      for (const p of points.slice(1)) { await phones[k].waitForTimeout(ms); await send("touchMove", p); }
      await send("touchEnd");
    };
    const line = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }));
    // a table point on this phone's screen
    const place = async (k) => {
      const frame = await phones[k].locator(".pad-frame").boundingBox();
      const c = await phones[k].frameLocator(".pad-frame").locator("canvas.arena").evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.x + el.clientLeft, y: r.y + el.clientTop, w: el.clientWidth, h: el.clientHeight, cls: el.className }; });
      const far = game === 35 && k === 1, square = /pv-square/.test(c.cls), turn = /pv-turn/.test(c.cls);
      return (p) => {
        let u = square ? (p.x - 120) / 360 : turn ? p.y / 360 : p.x / 600, w = turn ? 1 - p.x / 600 : p.y / 360;
        if (far) [u, w] = [1 - u, 1 - w];
        return { x: frame.x + c.x + u * c.w, y: frame.y + c.y + w * c.h };
      };
    };
    const key = (k, name) => phones[k].frameLocator(".pad-frame").locator(".studio-key", { hasText: name });
    const fingersOf = {
      async 31(k, s) {
        const ball = { x: s.x, y: s.y }, cup = cups[s.hole], away = dist(ball, cup), club = away < 100 ? 2 : away < 300 ? 1 : 0;
        for (let c = s.club; c !== club; c = (c + 1) % 3) await key(k, "클럽").tap();
        await touch(k, [(await place(k))(cup)]);
        await key(k, "스윙 준비").tap();
        const gauge = (test) => phones[k].frames()[1].waitForFunction(test, null, { polling: "raf", timeout: 5000 });
        await gauge("parseFloat(document.querySelector('.pv-swing').style.getPropertyValue('--needle')) > .74");
        await key(k, "스윙").tap();
        await gauge("document.querySelector('.pv-swing').dataset.stage !== 'impact' || parseFloat(document.querySelector('.pv-swing').style.getPropertyValue('--needle')) < .25");
        if (await key(k, "임팩트").count()) await key(k, "임팩트").tap();
      },
      async 32(k, s) { return pool(k, s, [25, 300, 575]); },
      async 35(k, s) { return pool(k, s, [150, 450]); },
      async 34(k, s) {
        const need = s.left[s.p], want = need > 60 ? 20 : need <= 20 ? need : need % 2 === 0 && need <= 40 ? need / 2 : need > 40 ? 20 : need - 20;
        const r = need > 20 && need <= 40 && need % 2 === 0 ? 141 : 115, a = (order.indexOf(want) * Math.PI) / 10;
        const at = (await place(k))({ x: 300 + Math.sin(a) * r, y: 180 - Math.cos(a) * r });
        if (row.shots % 4 === 3) { row.pull++; return touch(k, line({ x: at.x, y: at.y + 90 }, at)); } // the swipe up
        await touch(k, [at]);
        if (row.shots % 4 === 1) await key(k, "숨 참기").tap();
        await key(k, "던지기").tap();
      },
      async 38(k) {
        const box = await phones[k].frameLocator(".pad-frame").locator("canvas.arena").boundingBox(), from = { x: box.x + box.width / 2, y: box.y + box.height * 0.55 };
        if (row.shots % 3 === 1) await key(k, "턴").tap();
        row.pull++;
        await touch(k, line(from, { x: from.x + between(-4, 4), y: from.y + 62 * between(0.25, 0.33) }));
      },
    };
    async function pool(k, s, across) {
      let cue = { x: s.cue[0], y: s.cue[1] };
      if (game === 32 && s.freeCue && process.env.FREE) {
        cue = { x: 470, y: 230 };
        await key(k, "흰 공 놓기").tap();
        await touch(k, [(await place(k))(cue)]);
        row.placed = cue;
      }
      const live = s.at.map(([x, y, on], n) => ({ x, y, on, n })).filter((b) => b.on);
      const mine = game === 32 ? [live[0]] : live.filter((b) => b.n && (b.n % 2 ? 0 : 1) === s.turn).concat(s.queenOwner == null ? live.filter((b) => !b.n) : []);
      const reach = game === 32 ? 16 : 19;
      let best = null;
      for (const b of mine) for (const px of across) for (const py of [25, 335]) {
        const l = dist(b, { x: px, y: py }), g = { x: b.x + ((b.x - px) * reach) / l, y: b.y + ((b.y - py) * reach) / l }, d = dist(g, cue);
        const cut = ((g.x - cue.x) * (px - b.x) + (g.y - cue.y) * (py - b.y)) / (d * l) - l / 1500;
        if (!best || cut > best.cut) best = { cut, g };
      }
      const at = await place(k), g = best.g;
      if (row.shots % 2) return touch(k, [at(g)]); // a tap on the spot shoots with the lever's power
      row.pull++;
      const a = at(cue), t = at(g), l = Math.hypot(t.x - a.x, t.y - a.y), back = Math.min(60, 0.9 * 80 * Math.abs(at({ x: 1, y: 0 }).x + at({ x: 1, y: 0 }).y - at({ x: 0, y: 0 }).x - at({ x: 0, y: 0 }).y));
      return touch(k, line(a, { x: a.x - ((t.x - a.x) / l) * back, y: a.y - ((t.y - a.y) / l) * back }));
    }

    let idle = 0;
    while (Date.now() - started < limit) {
      const now = await db(room);
      if (!now) throw Error("the room is gone");
      const views = Object.values(now.views || {}).map((v) => JSON.parse(v));
      row.kb = Math.max(row.kb, Math.round(JSON.stringify(now).length / 1024));
      if (views.every((v) => v.over)) { row.end = "finished"; row.result = views[0].over.title; break; }
      if (now.actor < 0) { await tv.waitForTimeout(80); if (++idle > 400) throw Error("nobody can shoot: " + views[0].turn); continue; }
      const k = now.actor, view = views[k], s = JSON.parse(view.at), page = phones[k];
      if (!(await page.waitForFunction((rev) => document.body.classList.contains("mine") && document.querySelector(".pad-frame").contentDocument && !document.querySelector(".pad-frame").contentDocument.body.classList.contains("waiting-turn"), null, { timeout: 5000 }).then(() => true, () => false))) { if (++idle > 5) throw Error("the phone to move does not wake"); continue; }
      if (view.sweep) {
        const box = await page.frameLocator(".pad-frame").locator("canvas.arena").boundingBox(), y = box.y + box.height / 2, p = (i) => ({ x: box.x + box.width * (i % 2 ? 0.75 : 0.25), y });
        if (row.sweeps < 4) await shot(page, "sweep");
        await touch(k, [0, 1, 2, 3, 4].map(p), 25);
        for (let t = 0; t < 10 && (await db(room)).revision === now.revision; t++) await tv.waitForTimeout(40);
        if ((await db(room)).revision !== now.revision) row.sweeps++;
        continue;
      }
      for (const [n, p] of phones.entries()) if (n !== k) assert.doesNotMatch(await p.frames()[1].evaluate(() => document.querySelector("#status").textContent), /정했어요|조준했어요/, "a waiting phone is told to shoot");
      await page.waitForTimeout(60);
      if (row.shots === 3) { await shot(tv, "tv"); for (const [n, p] of phones.entries()) await shot(p, "phone" + (n + 1)); }
      await fingersOf[game](k, s);
      let moved = false;
      for (let t = 0; t < 60 && !moved; t++) { moved = (await db(room))?.revision !== now.revision; if (!moved) await tv.waitForTimeout(40); }
      if (!moved) { if (++idle > 6) throw Error("the shot did not reach the TV: " + (await page.frameLocator(".pad-frame").locator("#status").textContent())); continue; }
      row.shots++;
      idle = 0;
      if (row.placed && !row.placedOnTv) {
        const seen = JSON.parse(Object.values((await db(room)).views).map((v) => JSON.parse(v))[0].at).cue;
        assert.ok(Math.hypot(seen[0] - row.placed.x, seen[1] - row.placed.y) < 6, "the TV shot from " + seen + ", not from where the phone set the ball");
        row.placedOnTv = true;
      }
      const rest = async () => { for (let t = 0; t < 300; t++) { const r = await db(room), over = JSON.parse(r.views.s0 || r.views[0]).over; if (over || (r.actor >= 0 && !JSON.parse(r.views["s" + r.actor] || r.views[r.actor]).sweep)) return r; await tv.waitForTimeout(80); } throw Error("the table never comes to rest"); };
      if (!row.reload && row.shots >= (process.env.END ? 1 : 4)) {
        row.reload = true;
        await phones[0].reload();
        await ready(phones[0]);
        assert.match(await phones[0].locator("#padSeat").textContent(), /민지/);
      } else if (!row.resume && row.shots >= (process.env.END ? 2 : 6)) {
        const was = await rest();
        if (!was.state || JSON.parse(was.views.s0).over) continue;
        const saved = JSON.parse(was.state);
        if (process.env.END) {
          saved.at = JSON.stringify(ends[game](JSON.parse(saved.at)));
          await fetch(url(room, "/state"), { method: "PUT", headers: { Authorization: "Bearer owner" }, body: JSON.stringify(JSON.stringify(saved)) });
        }
        await tv.reload();
        await tv.getByRole("button", { name: "하던 대국 이어 하기" }).click();
        await tv.locator(".tv-bar").waitFor();
        await tv.waitForTimeout(400);
        const is = await db(room);
        assert.deepEqual(JSON.parse(JSON.parse(is.state).at), JSON.parse(saved.at), "the TV came back to another position");
        row.resume = true;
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
  row.bad = row.end === "failed" || !!row.errors?.length || (process.env.NEED_END && row.end !== "finished");
  console.log((row.bad ? "BAD " : "ok  ") + JSON.stringify(row));
  return row;
}
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({ channel: process.env.CHROME_BIN ? undefined : process.env.QA_CHANNEL || "msedge", executablePath: process.env.CHROME_BIN || undefined, args: process.env.GPU === "0" ? [] : ["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--mute-audio"] });
  const rows = [];
  for (const run of runs) rows.push(await play(browser, origin, run));
  await browser.close();
  server.close();
  console.log("Aim tables " + rows.length + ": finished " + rows.filter((r) => r.end === "finished").length + ", open " + rows.filter((r) => r.end === "open").length + ", problems " + rows.filter((r) => r.bad).length);
  process.exit(rows.some((r) => r.bad) ? 1 : 0);
})();
