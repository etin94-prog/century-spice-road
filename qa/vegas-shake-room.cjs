// Las Vegas in TV mode on the Firebase emulator, at the pace people get: a held key, the throw, the choice, the way to
// the casino. firebase emulators:exec --only auth,database --project demo-century "node qa/vegas-shake-room.cjs [shots folder]"
//   - the TV shakes its dice while the phone holds the key; let go beside the key nothing is rolled, and it works again,
//   - the throw is long enough to be watched, ends on both screens together and shows the same numbers,
//   - a chosen number shines for a while before its dice leave, and they take their time; a short tap rolls as well.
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
    const context = await browser.newContext(options), page = await context.newPage();
    // Automated browsers keep another pace; this is the one people start with.
    await context.addInitScript(() => localStorage.setItem("game-options-v1", JSON.stringify({ speed: 2 })));
    page.setDefaultTimeout(15000);
    page.on("pageerror", (e) => errors.push(name + ": " + e.message));
    return page;
  };
  const inner = (page) => page.frames().find((f) => /vegas\.html/.test(f.url()));
  const shot = (page, name) => (shots ? page.screenshot({ path: path.join(shots, name + ".png") }) : null);
  const tv = await open("tv", { viewport: { width: 1280, height: 720 } });
  await tv.goto(origin + "/board-tv.html?game=vegas&emulator=" + emulator);
  await tv.locator("#tvLobby label", { hasText: "참가할 폰" }).locator("select").first().selectOption("1");
  await tv.locator("#tvLobby label", { hasText: "전체 인원" }).locator("select").first().selectOption("2");
  await tv.getByRole("button", { name: "TV 방 만들기" }).click();
  const phone = await open("phone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await phone.goto(await tv.locator("#tvLobby button[data-url]").getAttribute("data-url"));
  await phone.locator("#padName").fill("민지");
  await phone.locator("#padEnter").tap();
  await phone.locator("#padPlay:not([hidden])").waitFor();
  const T = inner(tv), cdp = await phone.context().newCDPSession(phone);
  const P = () => inner(phone), touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const until = async (what, f, ms = 15000) => { const end = Date.now() + ms; while (!(await f())) { assert(Date.now() < end, "waited for " + what); await tv.waitForTimeout(25); } };
  const key = async () => { await P().locator(".padRoll.rollKey").waitFor(); const b = await P().locator(".padRoll.rollKey").boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const shaking = () => T.evaluate(() => VegasDice.shaking && game.phase === "roll");
  // When each screen starts and ends a throw, and what the TV shows after the choice.
  for (const page of [T, P()]) await page.evaluate(() => {
    window.T = {};
    const watch = () => {
      const t = Date.now();
      if (VegasDice.busy) { T.from ??= t; T.to = t; }
      if (document.querySelector(".vdSpot.chosen")) { T.lit ??= t; T.dark = t; }
      if (document.querySelector(".vdFly.carry")) { T.up ??= t; T.down = t; }
      requestAnimationFrame(watch);
    };
    watch();
  });
  // The finger leaves the key.
  let [x, y] = await key();
  await touch("touchStart", x, y);
  await until("the TV to shake", shaking, 4000);
  await touch("touchMove", x, 60);
  await touch("touchEnd");
  await until("the TV to stop", async () => !(await shaking()), 4000);
  assert.equal(await T.evaluate(() => game.phase), "roll");
  await phone.waitForTimeout(600);
  // Held, then let go.
  [x, y] = await key();
  const pressed = Date.now();
  await touch("touchStart", x, y);
  await until("the TV to shake again", shaking, 4000);
  const delay = Date.now() - pressed;
  await phone.waitForTimeout(700);
  assert(await P().evaluate(() => VegasDice.shaking));
  await Promise.all([shot(tv, "1-shake-tv"), shot(phone, "1-shake-phone")]);
  await touch("touchEnd");
  const gone = Date.now();
  await until("the throw", () => T.evaluate(() => VegasDice.busy), 4000);
  const answer = Date.now() - gone;
  for (let i = 0; shots && i < 7; i++) { await shot(tv, "2-throw-" + i); await tv.waitForTimeout(260); }
  await P().locator(".padChoose").waitFor();
  await until("the TV's dice to lie", () => T.evaluate(() => !VegasDice.busy), 8000);
  const [a, b] = [await T.evaluate(() => T), await P().evaluate(() => T)];
  const numbers = (f) => f.evaluate(() => [...document.querySelectorAll(".vdSpot")].map((e) => e.dataset.value).sort().join());
  assert.equal(await numbers(T), await numbers(P()));
  await P().locator(".padChoose").tap();
  await P().locator(".padPick").first().tap();
  for (let i = 0; shots && i < 9; i++) { await tv.waitForTimeout(260); await shot(tv, "3-choice-" + i); }
  await until("the dice to arrive", () => T.evaluate(() => T.down && !document.querySelector(".vdFly.carry")), 12000);
  const c = await T.evaluate(() => T);
  const sounds = await T.evaluate(() => [...new Set(cardAudio.log.map?.((e) => e.kind) || [])].filter((k) => /^dice-/.test(k)).sort().join());
  // A short tap, when the other player has had its turn.
  await key();
  const n = await T.evaluate(() => BoardTv.count);
  await P().locator(".padRoll.rollKey").tap();
  await until("the tapped roll", () => T.evaluate((n) => BoardTv.count > n, n), 5000);
  const told = { shakesAfter: delay, throwsAfter: answer, throwTv: a.to - a.from, throwPhone: b.to - b.from, phoneMinusTv: b.to - a.to, shines: c.dark - c.lit, flies: c.down - c.up, sounds, errors };
  console.log(JSON.stringify(told));
  assert.deepEqual(errors, []);
  assert(told.throwTv > 2800 && told.throwTv < 5500, "the throw");
  assert(Math.abs(told.phoneMinusTv) < 500, "the throws end apart");
  assert(told.shines > 1300, "the choice is gone too soon");
  assert(told.flies > 1200, "the dice rush to the casino");
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
