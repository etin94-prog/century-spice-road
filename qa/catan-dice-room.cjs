// Catan in TV mode on the Firebase emulator: a phone holds its roll key, and the dice turn on both screens together.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/catan-dice-room.cjs [shots folder]"
//   - the TV shakes within a second of the press and throws after the release; both show the same numbers,
//   - both throws end within 0.35 s of each other, and the phone learns nobody's cards before the TV has dealt them,
//   - let go beside the key nothing is rolled, and the key works again; a short tap rolls as before.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[2];
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg" };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(data)));
});
if (shots) fs.mkdirSync(shots, { recursive: true });
setTimeout(() => { console.error("too slow"); process.exit(2); }, 100000).unref();
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port, emulator = process.env.TV_EMULATOR || "1", errors = [];
  const browser = await chromium.launch(process.env.CI ? {} : { channel: "msedge" });
  const open = async (name, options) => {
    const page = await (await browser.newContext(options)).newPage();
    page.setDefaultTimeout(15000);
    page.on("pageerror", (e) => errors.push(name + ": " + e.message));
    return page;
  };
  const inner = (page) => page.frames().find((f) => /[?&](tv|pad)\b/.test(f.url()) && !/tv-pad/.test(f.url()));
  const shot = (page, name) => (shots ? page.screenshot({ path: path.join(shots, name + ".png") }) : null);
  const tv = await open("tv", { viewport: { width: 1280, height: 720 } });
  await tv.goto(origin + "/board-tv.html?game=catan&mode=classic&emulator=" + emulator);
  await tv.locator("#tvLobby label", { hasText: "참가할 폰" }).locator("select").first().selectOption("1");
  await tv.locator("#tvLobby label", { hasText: "전체 인원" }).locator("select").first().selectOption("3");
  await tv.getByRole("button", { name: "TV 방 만들기" }).click();
  const phone = await open("phone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await phone.goto(await tv.locator("#tvLobby button[data-url]").getAttribute("data-url"));
  await phone.locator("#padName").fill("민지");
  await phone.locator("#padEnter").tap();
  await phone.locator("#padPlay:not([hidden])").waitFor();
  const T = inner(tv), cdp = await phone.context().newCDPSession(phone);
  const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const until = async (what, f, ms = 15000) => { const end = Date.now() + ms; while (!(await f())) { assert(Date.now() < end, "waited for " + what); await tv.waitForTimeout(30); } };
  // The table plays itself, without its motion, up to my next roll.
  const myRoll = async () => {
    await T.evaluate(() => { BoardTv.fast = true; });
    await until("my roll", () => T.evaluate(() => { if (Catan.actor(state) === 0 && state.phase === "turn" && !state.rolled) return true; if (Catan.actor(state) === 0) BoardTv.auto(); return false; }), 25000);
    await T.evaluate(() => { BoardTv.fast = false; });
    await until("the key on the phone", () => inner(phone).evaluate(() => !!document.querySelector(".tvHand") && BoardTv.status().mine));
    await phone.waitForTimeout(300);
  };
  const key = async () => { const b = await inner(phone).locator(".rollKey").boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const shaking = () => T.evaluate(() => document.querySelectorAll(".tvThrow .tvDie").length === 2 && !document.querySelector(".tvThrow [data-top]:is(.x)") && !state.rolled);
  await myRoll();
  for (const [w, h] of [[844, 390], [667, 375], [360, 640], [390, 844]]) {
    await phone.setViewportSize({ width: w, height: h });
    await phone.waitForTimeout(250);
    await shot(phone, "1-key-" + w);
    // Both dice and the whole key are in sight, one above the other.
    const seen = await inner(phone).evaluate(() => { const box = (q) => [...document.querySelectorAll(q)].map((e) => e.getBoundingClientRect()), dice = box(".tvHand .tvDie"), key = box(".rollKey")[0]; return { in: [...dice, key].every((b) => b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight), apart: dice.every((b) => b.bottom <= key.top + 2) }; });
    assert.deepEqual(seen, { in: true, apart: true }, w + "x" + h);
  }
  // Put back: the finger leaves the key.
  let [x, y] = await key();
  await touch("touchStart", x, y);
  await until("the TV to shake", shaking, 4000);
  await touch("touchMove", x, 60);
  await touch("touchEnd");
  await until("the TV to stop", async () => !(await shaking()), 4000);
  assert.equal(await T.evaluate(() => state.rolled), false);
  await phone.waitForTimeout(700);
  // Held, then let go. Both screens note when their dice lie still.
  for (const [page, name] of [[T, "tv"], [inner(phone), "phone"]]) await page.evaluate(() => {
    window.stillAt = 0;
    new MutationObserver(() => { if (!window.stillAt && document.querySelector(".tvThrow.still")) window.stillAt = Date.now(); }).observe(document.body, { subtree: true, attributes: true, childList: true, attributeFilter: ["class"] });
  });
  [x, y] = await key();
  const pressed = Date.now();
  await touch("touchStart", x, y);
  await until("the TV to shake again", shaking, 4000);
  const delay = Date.now() - pressed;
  await phone.waitForTimeout(700);
  assert.equal(await inner(phone).evaluate(() => document.querySelector(".tvHand .cube").getAnimations().length), 1);
  await Promise.all([shot(tv, "2-shake-tv"), shot(phone, "2-shake-phone")]);
  const cards = await inner(phone).evaluate(() => JSON.stringify(state.players.map((p) => p.hand)));
  await touch("touchEnd");
  await until("both to lie still", async () => (await T.evaluate(() => window.stillAt)) && (await inner(phone).evaluate(() => window.stillAt)), 8000);
  const at = [await T.evaluate(() => window.stillAt), await inner(phone).evaluate(() => window.stillAt)];
  const dice = await T.evaluate(() => state.dice), seen = await inner(phone).evaluate(() => [[...document.querySelectorAll(".tvHand [data-top]")].map((e) => +e.dataset.n), document.querySelector(".tvHand strong")?.textContent, JSON.stringify(state.players.map((p) => p.hand))]);
  await Promise.all([shot(tv, "3-still-tv"), shot(phone, "3-still-phone")]);
  assert.deepEqual(seen[0], dice);
  assert.equal(seen[1], dice.join(" + ") + " = " + (dice[0] + dice[1]));
  assert.equal(seen[2], cards);
  await until("my turn to go on", () => inner(phone).evaluate(() => state.rolled || state.phase !== "turn"), 30000);
  // A short tap.
  await myRoll();
  const n = await T.evaluate(() => BoardTv.count);
  await inner(phone).locator(".rollKey").tap();
  await until("the tapped roll", () => T.evaluate((n) => BoardTv.count > n, n), 5000);
  await until("the phone's dice", () => inner(phone).evaluate(() => !!document.querySelector(".tvHand.still")), 6000);
  console.log(JSON.stringify({ dice, tvShakesAfter: delay, phoneMinusTv: at[1] - at[0], errors }));
  assert.deepEqual(errors, []);
  assert(Math.abs(at[1] - at[0]) < 350, "the throws end apart");
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
