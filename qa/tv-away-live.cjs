// The real-time TV tables when a phone is lost (ww-live.mjs leave/comeBack/pass), on the Firebase emulator.
//   TV_EMULATOR=9001,9199 node qa/tv-away-live.cjs [games] [shots folder]     games: 26,36,37,39,40,41,42,44,45 (two
// players) and 43,46 (round by round, three phones)
// Two players: the second phone's page is closed; after 20 s the TV offers to go on without it; the one who is left
// plays the computer; the phone comes back by its address, the bar's key starts a new game for both.
// Round by round: the first player is gone before its round and is passed over; its phone comes back; the last one is
// gone when its round comes; the series ends with a result for everybody.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist");
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml" };
const server = http.createServer((req, res) => {
  const full = path.join(root, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^[\\/]+/, "") || "index.html");
  if (!full.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(full, (err, data) => err ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[full.split(".").at(-1)] || "application/octet-stream" }).end(data));
});
const games = (process.argv[2] && process.argv[2] !== "-" ? process.argv[2] : "41,26,46").split(",").map(Number), shots = process.argv[3], emulator = process.env.TV_EMULATOR || "9001,9199";
if (shots) fs.mkdirSync(shots, { recursive: true });
const names = ["민지", "수민", "Tom"];
async function play(browser, origin, game) {
  const relay = game === 43 || game === 46, count = relay ? 3 : 2, errors = [], lost = [], contexts = [], started = Date.now(), row = { game, steps: [] };
  const open = async (options) => { const c = await browser.newContext({ reducedMotion: "reduce", ...options }); contexts.push(c); await c.addInitScript(() => localStorage.setItem("lesson-seen", "1")); return c; };
  const page = async (context, name) => {
    const p = await context.newPage();
    p.setDefaultTimeout(40000);
    p.on("pageerror", (e) => errors.push(name + ": " + e.message + " " + (e.stack || "").split("\n")[1]));
    p.on("requestfailed", (r) => { if (!/ERR_ABORTED/.test(r.failure()?.errorText)) lost.push(name + " " + r.url().split("?")[0].slice(-60) + " " + r.failure()?.errorText); });
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::|navigator.vibrate/.test(m.text())) errors.push(name + " console: " + m.text().slice(0, 200)); });
    return p;
  };
  let tv;
  const step = (s) => row.steps.push(s + " " + Math.round((Date.now() - started) / 1000) + "s");
  const shot = (p, n) => shots && p.screenshot({ path: path.join(shots, "live" + game + "-" + n + ".png") }).catch(() => {});
  try {
    tv = await page(await open({ viewport: { width: 1600, height: 900 } }), "tv");
    await tv.goto(origin + "/world-table.html?game=" + game + "&tv=1&emulator=" + emulator);
    await tv.locator(".tv-lobby select").selectOption(String(count));
    await tv.getByRole("button", { name: "TV 방 만들기" }).click();
    const invite = await tv.locator(".tv-lobby button[data-url]").getAttribute("data-url"), phones = [];
    for (let i = 0; i < count; i++) {
      const context = await open({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }), p = await page(context, "phone " + (i + 1));
      await p.goto(invite);
      await p.locator("#padName").fill(names[i]);
      await p.locator("#padEnter").tap();
      if (i < count - 1) await p.locator("#padWait:not([hidden])").waitFor();
      phones.push({ context, p });
    }
    const closed = () => tv.waitForFunction(() => !document.querySelector("dialog.tv-line[open]") && document.querySelector("#surface > *"), null, { timeout: 60000 });
    const gone = async (i) => { await phones[i].p.close(); await tv.locator("dialog.tv-line[open]").waitFor(); };
    const without = async (i) => { const key = tv.locator(".tv-leave", { hasText: names[i] }); await key.waitFor({ timeout: 45000 }); await shot(tv, "ask" + i); await key.click(); };
    const back = async (i) => { const p = (phones[i].p = await page(phones[i].context, "phone " + (i + 1) + " again")); await p.goto(invite); await p.locator("#padPlay:not([hidden])").waitFor(); };
    await tv.locator(".tv-bar").waitFor();
    await tv.waitForTimeout(500);
    await closed();
    step("connected");
    const score = () => tv.evaluate(() => document.querySelector("#score").textContent + " " + document.querySelector("#status").textContent + " " + (document.querySelector("#result")?.hidden ? "" : document.querySelector("#result")?.textContent));
    if (!relay) {
      await gone(1);
      await without(1);
      await closed();
      step("alone");
      row.alone = (await score()).slice(0, 90);
      await tv.waitForTimeout(1500);
      await shot(tv, "alone");
      assert.equal(await tv.locator("#result").isVisible(), false, "the game against the computer did not start");
      await back(1);
      const key = tv.locator(".tv-bar .tv-back");
      await key.waitFor({ timeout: 60000 });
      await phones[1].p.waitForFunction(() => /AI가 대신/.test(document.querySelector("#padPlay").textContent), null, { timeout: 20000 });
      await shot(tv, "back"); await shot(phones[1].p, "phone-out");
      await key.click();
      await closed();
      await phones[1].p.waitForFunction(() => !/AI가 대신/.test(document.querySelector("#padPlay").textContent));
      assert.equal(await tv.locator(".tv-bar .tv-back").count(), 0);
      row.both = (await score()).slice(0, 90);
      step("both again");
    } else {
      await gone(0);
      await without(0);
      await tv.waitForFunction(() => /자리 비움/.test(document.querySelector("#result").textContent));
      step("first passed over");
      row.first = (await score()).slice(0, 120);
      await closed();
      await back(0);
      await phones[1].p.locator(".live-end button").waitFor();
      await phones[1].p.locator(".live-end button").tap();
      step("second plays");
      await phones[2].p.close();
      // the round ends by its own clock; a few touches so that there is a score
      const end = Date.now() + (game === 43 ? 420000 : 200000), field = phones[1].p.locator(".live-field");
      let n = 0;
      while (Date.now() < end && !(await tv.locator(".tv-leave", { hasText: names[2] }).count())) {
        const box = await field.boundingBox();
        if (box) await phones[1].p.touchscreen.tap(box.x + box.width * (0.2 + 0.6 * ((n * 7) % 10) / 10), box.y + box.height * (0.3 + 0.4 * ((n * 3) % 10) / 10)).catch(() => {});
        n++;
        await tv.waitForTimeout(600);
      }
      step("third is missing");
      await without(2);
      for (const k of [0, 1]) await phones[k].p.waitForFunction(() => { const e = document.querySelector(".live-end strong"); return e?.offsetParent && /승리|무승부|공동 1위/.test(e.textContent); });
      await tv.waitForFunction(() => /승리|무승부|공동 1위/.test(document.querySelector("#result").textContent));
      row.result = (await score()).slice(-140);
      // whoever never played has no record and cannot win, whatever the one who played scored
      assert.match(row.result, /수민 승리 · 민지 빠짐 · 수민 [^·]+ · Tom 빠짐/);
      await shot(tv, "result"); await shot(phones[0].p, "phone-result");
      step("result");
    }
    if (errors.length) row.errors = errors.slice(0, 3);
  } catch (e) {
    row.error = e.message.slice(0, 400); row.lost = lost.slice(0, 4); row.errors = errors.slice(0, 3);
    if (tv) { row.at = (await tv.evaluate(() => document.body.innerText.slice(0, 300)).catch(() => "")).replace(/\s+/g, " "); await shot(tv, "fail"); }
  } finally { for (const c of contexts) await Promise.race([c.close().catch(() => {}), new Promise((ok) => setTimeout(ok, 8000))]); }
  row.bad = !!(row.error || row.errors?.length);
  console.log((row.bad ? "BAD " : "ok  ") + JSON.stringify(row));
  return row;
}
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port, browser = await chromium.launch({ channel: process.env.CHROME_BIN ? undefined : process.env.QA_CHANNEL || "msedge", executablePath: process.env.CHROME_BIN || undefined });
  const rows = [];
  for (const g of games) rows.push(await Promise.race([play(browser, origin, g), new Promise((ok) => setTimeout(() => { const r = { game: g, error: "hung", bad: true }; console.log("BAD " + JSON.stringify(r)); ok(r); }, 900000).unref())]));
  await browser.close();
  server.close();
  console.log("TV away, real time " + rows.length + ": problems " + rows.filter((r) => r.bad).length);
  process.exit(rows.some((r) => r.bad) ? 1 : 0);
})();
