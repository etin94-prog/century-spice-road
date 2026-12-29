// The real-time World tables in TV mode (Speed 26, tennis 36, soccer 37, boxing 39, baseball 40, air hockey 41, slot
// cars 42, fishing 43, tanks 44 and 45, shooting gallery 46) on the Firebase emulator: the PC opens a room, phones join,
// a direct line is made through the room, and every move is a real touch on the phone.
//   TV_EMULATOR=9001,9199 node qa/ww-tv-live.cjs [game:phones[:seconds],...] [shots folder]
// A table that has not ended by its time is "open", never "finished" (NEED_END=1 fails it). AGAIN=1 plays a rematch key. TIE=1 forces a shared first place.
// Checked: the TV takes no taps and shows no keys; a finger and a key arrive on the TV as this seat's; the wrong seat's
// touches do nothing (baseball, rounds); the phone shows the live picture; a reloaded phone gets its line back and the
// game waits for it; a reloaded TV gets both phones back; no page error; both phones see the result.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist");
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg", ogg: "audio/ogg", woff2: "font/woff2" };
const server = http.createServer((req, res) => {
  const full = path.join(root, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^[\\/]+/, "") || "index.html");
  if (!full.startsWith(root)) return res.writeHead(403).end();
  // TIE=1: the rounds end 5, 5, 3, 3, so that two of three or four people share the first place
  const tie = (data) => (process.env.TIE && full.endsWith("ww-arcade.js") ? data.toString().replace("Number(a.relayScore) || 0", "[5, 5, 3, 3][relay?.scores.length || 0]") : data);
  fs.readFile(full, (err, raw) => { const data = err ? raw : tie(raw); return err ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[full.split(".").at(-1)] || "application/octet-stream" }).end(data); });
});
const runs = (process.argv[2] && process.argv[2] !== "-" ? process.argv[2] : "26:2,36:2,37:2,39:2,40:2,41:2,42:2,43:2,44:2,45:2,46:2").split(",").map((r) => r.split(":").map(Number));
const shots = process.argv[3], emulator = process.env.TV_EMULATOR || "9001,9199";
if (shots) fs.mkdirSync(shots, { recursive: true });
const sizes = process.env.WIDE ? [[844, 390], [740, 360]] : [[390, 844], [844, 390], [360, 740], [412, 915]];
const between = (a, b) => a + Math.random() * (b - a), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];

async function play(browser, origin, [game, count, own]) {
  const id = game + "-" + count, limit = (own || 60) * 1000, errors = [], contexts = [], started = Date.now();
  const row = { id, end: "open", touches: 0, reload: false, resume: false };
  const open = async (options, name) => {
    const context = await browser.newContext(options);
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
    const invite = await tv.locator(".tv-lobby button[data-url]").getAttribute("data-url");
    const phones = [], fingers = [];
    for (let i = 0; i < count; i++) {
      const [width, height] = sizes[i % sizes.length], page = await open({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, "phone " + (i + 1));
      await page.goto(invite);
      await page.locator("#padName").fill(["민지", "수민", "Tom", "하늘"][i]);
      await page.locator("#padEnter").tap();
      if (i < count - 1) await page.locator("#padWait:not([hidden])").waitFor();
      phones.push(page);
      fingers.push(await page.context().newCDPSession(page));
    }
    const up = (page) => page.locator(".live.up").waitFor({ timeout: 40000 });
    const t0 = Date.now();
    for (const page of phones) await up(page);
    row.lineMs = Date.now() - t0;
    await tv.locator(game === 26 ? "#surface .speed-table" : "#surface canvas.arena").waitFor();
    await tv.waitForFunction(() => !document.querySelector("dialog[open]"));
    // what reaches the TV, and when
    const listen = () => tv.evaluate(() => {
      window.heard = window.heard || [];
      for (const type of ["pointerdown", "pointermove", "pointerup"]) addEventListener(type, (e) => { if (e.seat !== undefined) { const c = document.querySelector("#surface canvas.arena"), r = c?.getBoundingClientRect(); heard.push({ type, seat: e.seat, at: performance.timeOrigin + performance.now(), x: c && ((e.clientX - r.left - c.clientLeft) / c.clientWidth) * 600, y: c && ((e.clientY - r.top - c.clientTop) / c.clientHeight) * 360 }); } }, true);
    });
    await listen();
    const touches = (k, points) => fingers[k].send("Input.dispatchTouchEvent", points);
    const down = (k, p, n = 0) => (row.touches++, touches(k, { type: "touchStart", touchPoints: [{ ...p, id: n }] }));
    const move = (k, p, n = 0) => touches(k, { type: "touchMove", touchPoints: [{ ...p, id: n }] });
    const lift = (k) => touches(k, { type: "touchEnd", touchPoints: [] });
    const box = (k) => phones[k].locator(".live-field").boundingBox();
    // a table point on that phone's picture
    const place = async (k) => {
      const b = await box(k), [w, h] = sizes[k % sizes.length], half = (game === 37 || game === 41) && h > w;
      const from = half ? (k ? 240 : 0) : 0, wide = half ? 360 : 600;
      return (x, y) => ({ x: b.x + 3 + ((x - from) / wide) * (b.width - 6), y: b.y + 3 + (y / 360) * (b.height - 6) });
    };
    const key = async (k, name, ms = 0) => {
      const b = await phones[k].locator(".live-key", { hasText: name }).first().boundingBox({ timeout: 1000 }).catch(() => null);
      if (!b) return false;
      await down(k, { x: b.x + b.width / 2, y: b.y + b.height / 2 });
      await wait(ms || 30);
      await lift(k);
      return true;
    };

    // the TV is watched, not touched
    assert.equal(await tv.locator("#surface .studio-key:visible").count(), 0, "the TV shows keys");
    const before = await tv.locator("#score").textContent();
    await tv.mouse.click(500, 450);
    await wait(150);
    assert.equal(await tv.locator("#score").textContent(), before, "a click on the TV did something");

    if (game !== 26) {
      // a finger arrives as this seat's, and quickly
      const seat = 0, at = await place(seat), lag = [];
      if (![43, 46, 40].includes(game)) {
        await down(seat, at(120, 180));
        for (let i = 0; i < 40; i++) {
          await phones[seat].evaluate(() => { window.sentAt = 0; addEventListener("pointermove", () => { window.sentAt = performance.timeOrigin + performance.now(); }, { capture: true, once: true }); });
          await tv.evaluate(() => { heard.length = 0; });
          await move(seat, at(120 + (i % 2) * 20, 150 + i));
          const b = await tv.waitForFunction(() => heard[0], null, { timeout: 400, polling: 4 }).then((h) => h.jsonValue(), () => null), a = await phones[seat].evaluate(() => sentAt);
          if (!b) row.lostMoves = (row.lostMoves || 0) + 1;
          if (a && b) { assert.equal(b.seat, seat); lag.push(b.at - a); }
        }
        await lift(seat);
        assert.ok(lag.length > 20, "moves do not reach the TV: " + lag.length);
        row.inputMs = Math.round(median(lag) * 10) / 10;
      }
      await phones[0].waitForFunction(() => document.querySelector(".live-field video").videoWidth > 0, null, { timeout: 15000 });
      if (game === 43 || game === 46 || game === 40) {
        // the seat that is not to play
        if (count > 1) {
          const idle = 1, p = (await place(idle))(300, 180);
          if (game !== 40) {
            await tv.evaluate(() => { heard.length = 0; });
            await down(idle, p); await wait(60); await lift(idle); await wait(60);
            assert.equal(await tv.evaluate(() => heard.length), 0, "a phone that must wait can play");
            assert.equal(await phones[idle].locator(".live-key").count(), 0, "a phone that must wait has keys");
          } else {
            assert.equal(await phones[0].locator(".live-key", { hasText: "직구" }).count(), 0, "the batter can pitch");
            assert.equal(await phones[1].locator(".live-key", { hasText: "스윙" }).count(), 0, "the pitcher can bat");
          }
        }
      }
    }
    const over = () => tv.evaluate(() => { const r = document.querySelector("#result"); return r && !r.hidden ? (r.querySelector(".result-text") || r).textContent.trim() : ""; });

    // ── the players ──
    let stop = false, pause = false;
    const quiet = async () => { pause = true; await wait(900); };
    const bots = {
      async 26(k) {
        const cards = await phones[k].frames()[1]?.evaluate(() => [...document.querySelectorAll(".speed-hand [data-tv]:enabled, [data-tv='200']:enabled")].map((e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })).catch(() => []);
        if (!cards?.length) return wait(60);
        const f = await phones[k].locator(".pad-frame").boundingBox(), c = cards[Math.floor(Math.random() * cards.length)];
        await down(k, { x: f.x + c.x, y: f.y + c.y }); await wait(25); await lift(k); await wait(90);
        const pile = await phones[k].frames()[1]?.evaluate(() => { const e = document.querySelector(".speed-pile .target[data-tv]"); if (!e || !document.querySelector(".speed-hand .selected")) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }).catch(() => null);
        if (pile) { row.picks = (row.picks || 0) + 1; await down(k, { x: f.x + pile.x, y: f.y + pile.y }); await wait(25); await lift(k); await wait(90); }
      },
      async 36(k) {
        const at = await place(k);
        await down(k, at(300, 300)); await move(k, at(300 + between(-160, 160), 300)); await wait(120); await lift(k);
        await key(k, count === 1 ? (Math.random() < 0.5 ? "왼쪽 스윙" : "오른쪽 스윙") : Math.random() < 0.8 ? "스윙" : "로브"); await wait(60);
      },
      async 37(k) {
        const at = await place(k), x = k ? 450 : 150;
        await down(k, at(x, 180)); for (let i = 0; i < 6; i++) { await move(k, at(x + between(-90, 90), between(60, 300))); await wait(40); } await lift(k);
        await key(k, "킥", 20);
      },
      async 39(k) {
        const r = Math.random();
        if (r < 0.35) await key(k, "가드", 500); else await key(k, count === 1 ? "펀치" : r < 0.7 ? "위 펀치" : "아래 펀치");
        await wait(between(80, 350));
      },
      async 40(k) {
        const names = await phones[k].locator(".live-key").allTextContents();
        if (names.some((n) => /직구/.test(n)) && (count > 1 || Math.random() < 0.6)) await key(k, ["직구", "느린 공", "커브", "슬라이더"][Math.floor(Math.random() * 4)]);
        else { await wait(between(100, 700)); await key(k, "스윙"); }
        await wait(120);
      },
      async 41(k) {
        const at = await place(k), x = k ? 470 : 130;
        await down(k, at(x, 180));
        for (let i = 0; i < 10; i++) { await move(k, at(k ? between(330, 560) : between(40, 270), between(60, 300))); await wait(60); }
        await lift(k);
        if (count === 1) await key(k, "스매시");
      },
      async 42(k) { await key(k, "가속", between(700, k ? 1500 : 1200)); await wait(between(450, 600)); },
      async 43(k) {
        const t = await phones[k].locator(".live-key").first().textContent({ timeout: 500 }).catch(() => null);
        if (t === null) return wait(200);
        if (/챔질!|던지기/.test(t)) { const p = (await place(k))(between(200, 400), between(120, 240)); await down(k, p); await wait(25); await lift(k); await wait(150); }
        else if (/감기/.test(t)) { await key(k, "감기", 25); await wait(170); }
        else await wait(60);
      },
      async 44(k) {
        const at = await place(k), x = k ? 480 : 120;
        await down(k, at(x, 180)); for (let i = 0; i < 5; i++) { await move(k, at(x + between(-60, 60), between(60, 300))); await wait(80); } await lift(k);
        for (let i = 0; i < 3; i++) { await key(k, count === 1 ? "가까운" : i < 2 ? "직사" : "곡사"); await wait(300); }
      },
      async 45(k) { return bots[44](k); },
      async 46(k) {
        const x = between(60, 540), y = [70, 157, 244][Math.floor(Math.random() * 3)], p = (await place(k))(x, y);
        if (!(await phones[k].locator(".live-key").count())) return wait(200);
        await tv.evaluate(() => { heard.length = 0; });
        await down(k, p); await wait(25); await lift(k); await wait(200);
        // the shot lands on the TV where the finger was on this phone, in every round and after every reload
        const got = await tv.evaluate(() => heard.find((h) => h.type === "pointerdown"));
        if (got) { const off = Math.hypot(got.x - x, got.y - y); (row.aim ||= {})[k] = Math.round(10 * Math.max(row.aim[k] || 0, off)) / 10; }
      },
    };
    const player = async (k) => { while (!stop) { if (pause) { await wait(50); continue; } try { await bots[game](k); } catch (e) { if (!stop && !pause) { row.bot = e.message.slice(0, 200); await wait(300); } } } };
    const hands = phones.map((_, k) => player(k));
    if (game === 26) { await wait(1500); await shot(tv, "tv0"); for (const [n, p] of phones.entries()) await shot(p, "phone0" + (n + 1)); }
    await wait(game === 26 ? 1500 : 5000);
    // how smoothly each screen runs while everybody plays
    const frames = (page, ms) => page.evaluate((ms) => new Promise((ok) => { const t = []; let end = performance.now() + ms; const f = (n) => { t.push(n); if (n < end) requestAnimationFrame(f); else { const d = t.slice(1).map((v, i) => v - t[i]); ok({ fps: Math.round((10000 * d.length) / (t.at(-1) - t[0])) / 10, worst: Math.round(Math.max(...d)) }); } }; requestAnimationFrame(f); }), ms);
    const film = () => phones[0].evaluate(() => { const v = document.querySelector(".live-field video"); return v ? v.getVideoPlaybackQuality().totalVideoFrames : 0; });
    const f0 = await film();
    [row.tv, row.phone] = await Promise.all([frames(tv, 5000), frames(phones[0], 5000)]);
    if (game !== 26) row.film = Math.round((await film() - f0) / 5);
    await shot(tv, "tv");
    for (const [n, p] of phones.entries()) await shot(p, "phone" + (n + 1));
    let rounds = 0;
    while (Date.now() - started < limit) {
      const said = await over();
      if (said) {
        const more = await phones.at(-1).evaluate(() => document.querySelector(".live-end:not([hidden]) button")?.textContent || "").catch(() => "");
        const next = /이제 .* 차례/.test(said);
        if (!next) { row.end = "finished"; row.result = said; break; }
        rounds++;
        await quiet();
        const who = rounds;
        await shot(tv, "round" + rounds);
        if (rounds === 1 && !row.resume) {
          // the first score must live through a reloaded TV
          await tv.reload();
          await tv.getByRole("button", { name: "하던 대국 이어 하기" }).click();
          for (const p of phones) await p.waitForFunction(() => !document.querySelector(".live.up") || true);
          await wait(1500);
          for (const p of phones) await up(p);
          await tv.waitForFunction(() => document.querySelector("canvas.arena") && !document.querySelector("dialog[open]"), null, { timeout: 40000 });
          await listen();
          row.resume = true;
        } else await phones[who].locator(".live-end button").tap();
        await phones[who].locator(".live-key").first().waitFor();
        await phones[0].waitForFunction(() => !document.querySelectorAll(".live-key").length);
        pause = false;
        continue;
      }
      if (!row.reload && Date.now() - started > 14000) {
        // a phone goes and comes back; the table waits for it
        row.reload = true;
        await quiet();
        const k = count - 1;
        const was = await tv.locator("#score").textContent();
        // The line can be back within half a second, before the reload has returned: the TV itself notes that it asked.
        await tv.evaluate(() => { window.asked = 0; const show = HTMLDialogElement.prototype.showModal; HTMLDialogElement.prototype.showModal = function () { if (this.classList.contains("tv-line")) asked = performance.now(); return show.call(this); }; });
        const asked = tv.waitForFunction(() => window.asked, null, { timeout: 15000 }).then(() => shot(tv, "waiting"));
        await phones[k].reload();
        await asked;
        await up(phones[k]);
        await tv.waitForFunction(() => !document.querySelector("dialog[open]"));
        const now = await tv.locator("#score").textContent();
        row.kept = was.slice(0, 40) + " → " + now.slice(0, 40);
        pause = false;
      }
      const said2 = await tv.locator("#score").textContent();
      if (said2 !== row.seen) { row.seen = said2; row.still = Math.max(row.still || 0, Date.now() - (row.at || Date.now())); row.at = Date.now(); }
      await wait(150);
    }
    stop = true;
    await Promise.all(hands);
    row.last = (await tv.locator("#score").textContent()).slice(0, 60);
    if (row.end === "finished") {
      for (const [k, page] of phones.entries()) { await page.locator(".live-end:not([hidden]) strong").waitFor(); assert.equal(await page.locator(".live-end strong").textContent(), row.result.replace(/\s*한 판 더$/, "")); await shot(page, "end-phone" + (k + 1)); }
      await shot(tv, "end-tv");
      if (process.env.AGAIN) {
        await phones[0].locator(".live-end button").tap();
        await tv.waitForFunction(() => document.querySelector("#result").hidden);
        for (const page of phones) await page.locator(".live-end").waitFor({ state: "hidden" });
        row.again = true;
      }
    } else if (!row.resume) {
      // a table without an end in time: the TV comes back and both phones are on the line again
      await tv.reload();
      await tv.getByRole("button", { name: "하던 대국 이어 하기" }).click();
      await wait(1500);
      for (const p of phones) await up(p);
      await tv.waitForFunction(() => document.querySelector("#surface").children.length && !document.querySelector("dialog[open]"), null, { timeout: 40000 });
      row.resume = true;
    }
    if (row.aim) for (const [k, off] of Object.entries(row.aim)) assert.ok(off < 6, "phone " + (Number(k) + 1) + " hits " + off + " units beside its finger");
    if (row.end === "finished" && [43, 46].includes(game) && count > 1) {
      // a shared first place is for those who hold it only, and every record carries its name
      const top = /^공동 1위 (.*?) · /.exec(row.result)?.[1].split("·") || [/^(.*?) 승리/.exec(row.result)?.[1]], names = ["민지", "수민", "Tom", "하늘"].slice(0, count);
      for (const n of names) assert.match(row.result, new RegExp("· " + n + " [-\\d.]+(kg|점)"));
      row.won = [];
      if (!process.env.AGAIN) for (const [k, p] of phones.entries()) { row.won[k] = await p.locator(".live-end.win").count(); assert.equal(row.won[k], top.includes(names[k]) ? 1 : 0, names[k] + " win mark"); }
    }
    row.rtt = Math.round(median(await phones[0].evaluate(() => TvPadLive.rtt)) * 10) / 10;
    delete row.seen; delete row.at;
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
  row.bad = row.end === "failed" || !!row.errors?.length || !!(process.env.NEED_END && row.end !== "finished");
  console.log((row.bad ? "BAD " : "ok  ") + JSON.stringify(row));
  return row;
}
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({ channel: process.env.CHROME_BIN ? undefined : process.env.QA_CHANNEL || "msedge", executablePath: process.env.CHROME_BIN || undefined, args: process.env.GPU === "0" ? [] : ["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });
  const rows = [];
  for (const run of runs) rows.push(await play(browser, origin, run));
  await browser.close();
  server.close();
  console.log("Live tables " + rows.length + ": finished " + rows.filter((r) => r.end === "finished").length + ", open " + rows.filter((r) => r.end === "open").length + ", problems " + rows.filter((r) => r.bad).length);
  process.exit(rows.some((r) => r.bad) ? 1 : 0);
})();
