// What a Catan player is busy with, from the phone to the TV through a real room on the Firebase emulator:
// choosing a road, a village or a city shows the free places and the aimed piece, trading shows with whom, and nothing of it
// says which cards. A move that follows at once still arrives. Two phones, two computer players.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/board-tv-busy.cjs [shots folder]"
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[2];
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", svg: "image/svg+xml" };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(data)));
});
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port, browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : process.env.CI ? {} : { channel: "msedge" }), errors = [];
  const open = async (name, options) => {
    const page = await (await browser.newContext({ reducedMotion: "reduce", ...options })).newPage();
    page.setDefaultTimeout(12000);
    page.on("pageerror", (e) => errors.push(name + ": " + e.message));
    return page;
  };
  const inner = (page) => page.frames().find((f) => /[?&](tv|pad)\b/.test(f.url()) && !/tv-pad/.test(f.url()));
  const shot = async (page, name) => { if (shots) { await page.waitForTimeout(400); await page.screenshot({ path: path.join(shots, "busy-" + name + ".png") }); } };
  const tv = await open("tv", { viewport: { width: 1600, height: 900 } });
  await tv.goto(origin + "/board-tv.html?game=catan&mode=classic&fast=1&emulator=" + (process.env.TV_EMULATOR || "1"));
  const pick = (text, value) => tv.locator("#tvLobby label", { hasText: text }).locator("select").first().selectOption(value);
  await pick("참가할 폰", "2"); await pick("전체 인원", "4");
  await tv.getByRole("button", { name: "TV 방 만들기" }).click();
  const invite = await tv.locator("#tvLobby button[data-url]").getAttribute("data-url"), phones = [];
  for (const name of ["민지", "철수"]) {
    const page = await open(name, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.goto(invite);
    await page.locator("#padName").fill(name);
    await page.locator("#padEnter").tap();
    if (!phones.length) await page.locator("#padWait:not([hidden])").waitFor();
    phones.push(page);
  }
  for (const page of phones) await page.locator("#padPlay:not([hidden])").waitFor();
  const T = inner(tv), box = T.locator("#tvBusy"), says = (text) => box.filter({ hasText: text }).waitFor();
  await says("마을 지을 자리를 고르는 중"); // the first settlement, before any phone has said anything
  // A table in the middle of a game, the first phone to move with a full hand.
  await T.evaluate(async () => {
    let s;
    for (let game = 0; game < 40; game++) {
      s = Catan.start("classic", 4);
      s.players.forEach((p) => { p.ai = true; });
      const ripe = () => s.turn === 0 && s.phase === "turn" && s.rolled && Catan.points(s, 0) >= 3 && Catan.points(s, 0) < 7 && s.edges.filter((e) => e.owner === 0).length < 8 && s.nodes.some((v) => v.owner === 0 && v.level === 1);
      for (let k = 0; k < 900 && !ripe() && s.phase !== "over"; k++) Catan.play(s, Catan.ai(s, "Medium"));
      if (ripe()) break;
    }
    s.players.forEach((p, i) => { p.name = state.players[i].name; p.ai = i > 1; });
    s.players[0].hand = [6, 6, 6, 6, 6]; s.players[1].hand = [2, 2, 2, 2, 2];
    s.tiles.forEach((t, i) => { if (t.res >= 0) t.grown = islandRelief.steps[i % 9]; });
    state = s;
  });
  const mode = (await T.evaluate(() => { render(); if (!BoardTv.act(0, BoardTv.pack(["road", Catan.choices(state).find((v) => v[0] === "road")[1]]))) throw Error("no road: " + state.phase + state.turn); return Catan.choices(state).map((a) => a[0]); }));
  const kinds = new Set(mode), a = inner(phones[0]);
  assert(kinds.has("road") && kinds.has("city") && kinds.has("offer"), [...kinds].join());
  await a.getByRole("button", { name: "도로 건설" }).waitFor().catch(async (e) => {
    throw Error("the phone did not get the table: " + JSON.stringify([await a.evaluate(() => [remote.on, state.phase, state.turn, selected, $("controls").textContent.slice(0, 120), BoardTv.count]), await T.evaluate(() => [state.phase, state.turn, BoardTv.count, BoardTv.hold()]), await tv.evaluate(() => boardTvQA.room.revision), errors]));
  });
  assert.equal(await box.count(), 0, "nothing is chosen yet");
  const key = (name) => a.getByRole("button", { name }).first().tap();
  await key("도로 건설");
  await says("도로 놓을 자리를 고르는 중");
  assert(await T.locator(".tvSpots path").count() > 2);
  assert.equal(await T.locator('#scores [data-seat="0"] .tvBusy').count(), 1);
  await shot(tv, "road"); await shot(phones[0], "phone-road");
  // The finger points at one place: the TV shows the piece there.
  await a.evaluate(() => { aim = actions.find((v) => v[0] === "road"); render(); });
  await T.locator(".tvGhost").waitFor();
  await shot(tv, "road-aim");
  assert.equal(await a.evaluate(() => selected), "road", "the choice stays under the finger");
  if (await a.locator("#mapBack").isVisible()) await a.locator("#mapBack").tap();
  await a.evaluate(() => { aim = null; selected = "city"; render(); });
  await says("도시로 키울 마을을 고르는 중");
  await shot(tv, "city");
  // Trading: with whom, and never what.
  await a.evaluate(() => { selected = "offer"; render(); });
  await says("교환할 상대를 고르는 중");
  await a.locator("#tvTrade .who").first().tap();
  await box.locator(".tvWho b").nth(1).waitFor();
  assert.match(await box.textContent(), /민지⇄철수/);
  await a.locator('#tvTrade [aria-label^="주는 카드 목재"]').tap();
  await a.locator('#tvTrade [aria-label^="받는 카드 광석"]').tap();
  await tv.waitForTimeout(900);
  assert.doesNotMatch(await box.textContent(), /목재|벽돌|양모|곡식|광석/);
  await shot(tv, "trade");
  // Something else is picked and the offer follows at once: both are in one slot, and the offer still arrives.
  await a.locator("#tvTrade .who").nth(1).tap();
  await a.locator("#tvTrade .who").first().tap();
  await tv.waitForTimeout(700);
  await a.getByRole("button", { name: "교환 제안" }).tap();
  await says("교환 제안을 살펴보는 중");
  await shot(tv, "answer");
  await inner(phones[1]).getByRole("button", { name: "거절" }).tap();
  await T.waitForFunction(() => state.phase === "turn" && state.turn === 0);
  // A road is laid right after the phone has said what it is busy with, five times over.
  await a.evaluate(() => { CatanTrade.close(); selected = null; render(); });
  for (let i = 0; i < 5; i++) {
    await a.waitForFunction(() => remote.on && actions.some((v) => v[0] === "road"));
    const before = await T.evaluate(() => BoardTv.count);
    await a.evaluate(() => { selected = "road"; render(); });
    await tv.waitForTimeout([150, 180, 220, 400, 700][i]);
    await a.evaluate(() => act(actions.find((v) => v[0] === "road")));
    await T.waitForFunction((n) => BoardTv.count > n, before);
  }
  await box.waitFor({ state: "detached" });
  assert.deepEqual(errors, []);
  console.log("ok busy");
  await browser.close(); server.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
