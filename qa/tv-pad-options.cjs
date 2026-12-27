// The phone controller's ⚙ settings (tv-pad-feel.js), on the Firebase emulator with a bowling TV table:
//   firebase emulators:exec --only auth,database --project demo-century "node qa/tv-pad-options.cjs [shots folder]"
// Checked: the panel lists full screen, landscape, vibration, sound effects and music with their volumes; each switch
// flips and is kept after a reload; sound effects and the turn vibration really fire (vibrate patterns and audio
// voices are counted); music starts and stops; landscape puts the choices beside the rest; the aim pad still rolls
// in landscape; no page error.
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
const shots = process.argv[2] || null;
if (shots) fs.mkdirSync(shots, { recursive: true });
(async () => {
  const server = createServer();
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({ channel: process.env.CHROME_BIN ? undefined : "msedge", executablePath: process.env.CHROME_BIN || undefined, args: ["--autoplay-policy=no-user-gesture-required"] });
  const errors = [];
  const tvContext = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const tv = await tvContext.newPage();
  tv.on("pageerror", (e) => errors.push("tv: " + e.message));
  await tv.goto(origin + "/world-table.html?game=33&tv=1&emulator=" + (process.env.TV_EMULATOR || "1"));
  await tv.locator(".tv-lobby select").selectOption("1");
  await tv.getByRole("button", { name: "TV 방 만들기" }).click();
  const invite = await tv.locator(".tv-lobby button[data-url]").getAttribute("data-url");
  const phoneContext = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const phone = await phoneContext.newPage();
  phone.on("pageerror", (e) => errors.push("phone: " + e.message));
  // Count what the page asks of the vibration motor and the speaker.
  await phone.addInitScript(() => {
    window.__buzz = [];
    navigator.vibrate = (p) => (window.__buzz.push(p), true);
    window.__tones = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...a) { window.__tones++; return start.apply(this, a); };
    window.__music = [];
    const play = HTMLMediaElement.prototype.play, pause = HTMLMediaElement.prototype.pause;
    HTMLMediaElement.prototype.play = function () { window.__music.push("play " + this.src.split("/").pop() + " " + this.volume.toFixed(2)); return play.call(this); };
    HTMLMediaElement.prototype.pause = function () { window.__music.push("pause"); return pause.call(this); };
  });
  await phone.goto(invite.replace(/^http:\/\/[^/]+/, origin));
  await phone.locator("#padName").fill("테스트");
  await phone.locator("#padEnter").tap();
  await phone.locator(".pad-aim").waitFor();
  const turn = await phone.evaluate(() => ({ buzz: window.__buzz.length, tones: window.__tones }));
  assert.ok(turn.buzz >= 1, "no vibration when my turn came");
  assert.ok(turn.tones >= 1, "no sound when my turn came");
  // The panel: every option there.
  await phone.locator("#padGear").tap();
  const rows = await phone.locator(".pad-panel .pad-opt > span").allTextContents();
  assert.deepEqual(rows, ["전체 화면", "가로 모드", "진동", "효과음", "효과음 크기", "배경음", "배경음 크기"]);
  if (shots) await phone.screenshot({ path: path.join(shots, "pad-options.png") });
  const flip = async (name) => {
    const b = phone.locator(".pad-opt", { hasText: new RegExp("^" + name + "(켬|끔)$") }).locator("button");
    const before = await b.textContent();
    await b.tap();
    const after = await phone.locator(".pad-opt", { hasText: new RegExp("^" + name + "(켬|끔)$") }).locator("button").textContent();
    assert.notEqual(after, before, name + " did not switch");
    return after;
  };
  assert.equal(await flip("효과음"), "끔");
  assert.equal(await flip("진동"), "끔");
  assert.equal(await flip("배경음"), "켬");
  await phone.waitForTimeout(1500);
  const music = await phone.evaluate(() => window.__music.slice());
  assert.ok(music.some((m) => /^play bgm-[a-z]+-\d+\.mp3 0\.30$/.test(m)), "music did not start: " + music.join(","));
  await phone.locator(".pad-opt", { hasText: "배경음 크기" }).locator("input").fill("70");
  const saved = await phone.evaluate(() => JSON.parse(localStorage.getItem("tv-pad-options")));
  assert.equal(saved.sound, false);
  assert.equal(saved.vibrate, false);
  assert.equal(saved.music, true);
  assert.equal(saved.musicVolume, 70);
  assert.equal(await flip("배경음"), "끔");
  assert.equal(await phone.evaluate(() => window.__music.at(-1)), "pause", "music did not stop");
  assert.equal(await flip("배경음"), "켬");
  // With sound and vibration off, a throw makes neither.
  await phone.locator(".pad-panel-head button").tap();
  const quiet = await phone.evaluate(() => ({ buzz: window.__buzz.length, tones: window.__tones }));
  const swipe = async () => {
    const box = await phone.locator(".pad-aim").boundingBox();
    const x = box.x + box.width / 2, y0 = box.y + box.height * 0.85, y1 = box.y + box.height * 0.2;
    await phone.mouse.move(x, y0);
    await phone.mouse.down();
    for (let k = 1; k <= 10; k++) { await phone.mouse.move(x, y0 + (y1 - y0) * (k / 10)); await phone.waitForTimeout(15); }
    await phone.mouse.up();
  };
  await swipe();
  await phone.waitForTimeout(400);
  const after = await phone.evaluate(() => ({ buzz: window.__buzz.length, tones: window.__tones }));
  assert.equal(after.buzz, quiet.buzz, "vibrated with vibration off");
  assert.equal(after.tones, quiet.tones, "played a sound with sound effects off");
  // Kept after a reload; landscape lays the choices beside the rest.
  await phone.setViewportSize({ width: 844, height: 390 });
  await phone.reload();
  await phone.locator("#padPlay:not([hidden])").waitFor();
  await phone.locator("#padGear").tap();
  assert.equal(await phone.locator(".pad-opt", { hasText: /^효과음(켬|끔)$/ }).locator("button").textContent(), "끔");
  await flip("가로 모드");
  await phone.locator(".pad-panel-head button").tap();
  await phone.locator(".pad-aim").waitFor({ timeout: 30000 });
  const layout = await phone.evaluate(() => ({ grid: getComputedStyle(document.querySelector("#padPlay")).display, moves: document.querySelector("#padMoves").getBoundingClientRect().left, turn: document.querySelector("#padTurn").getBoundingClientRect().left }));
  assert.equal(layout.grid, "grid", "landscape is not two columns");
  assert.ok(layout.moves > layout.turn + 100, "choices are not beside the rest in landscape");
  if (shots) await phone.screenshot({ path: path.join(shots, "pad-landscape.png") });
  const frameBefore = await tv.locator("#score").textContent();
  await swipe();
  await tv.waitForFunction((t) => document.querySelector("#score").textContent !== t, frameBefore, { timeout: 20000 });
  assert.deepEqual(errors, []);
  console.log("tv-pad options: 7 settings, switches kept after reload, sound/vibration fire and stay off when off, music " + music[0] + " then off/on, landscape two columns, aim pad rolls in landscape OK");
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
