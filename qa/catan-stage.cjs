// The shared screen of Catan as a stage, without a room: how much of it the island fills, where the ships lie, who walks
// where, who weeps beside the robber, and what is heard. Needs a server: GAME_URL (default http://127.0.0.1:8097/).
//   node qa/catan-stage.cjs [shots folder]
const assert = require("node:assert/strict"), path = require("node:path"), fs = require("node:fs"), http = require("node:http");
const { chromium } = require("playwright"), shots = process.argv[2], root = path.join(__dirname, "../dist");
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg", wav: "audio/wav" };
(async () => {
  let H = process.env.GAME_URL;
  if (!H) { const server = http.createServer((q, r) => { const name = decodeURIComponent(new URL(q.url, "http://x").pathname); fs.readFile(path.join(root, name), (e, d) => (e ? r.writeHead(404).end() : r.writeHead(200, { "Content-Type": types[name.split(".").at(-1)] || "application/octet-stream" }).end(d))); }); await new Promise((ok) => server.listen(0, "127.0.0.1", ok)); server.unref(); H = "http://127.0.0.1:" + server.address().port + "/"; }
  const browser = await chromium.launch(process.env.CI ? { args: ["--autoplay-policy=no-user-gesture-required"] } : { channel: process.env.QA_CHANNEL || "msedge", args: ["--autoplay-policy=no-user-gesture-required"] });
  const errors = [], watchdog = setTimeout(() => { console.error("catan-stage: too slow", errors); process.exit(2); }, 100000);
  const page = await browser.newPage({ viewport: { width: 965, height: 520 } });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/stage-host", (r) => r.fulfill({ contentType: "text/html", body: '<body style="margin:0;overflow:hidden"><iframe id=tv style="border:0;width:965px;height:520px">' }));
  await page.goto(H + "stage-host");
  const open = async () => { await page.evaluate((u) => new Promise((ok) => { tv.onload = ok; tv.src = u; }), H + "catan.html?tv&" + Math.random()); return (await page.$("#tv")).contentFrame(); };
  let f = await open();
  // A game some rounds old, the same every time.
  const table = (mode, rolls) => f.evaluate(([mode, rolls]) => {
    let x = 77; const keep = Math.random;
    Math.random = () => { x = Math.imul(x ^ x >>> 15, 1 | x); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 2 ** 32; };
    BoardTv.begin({ names: ["민지", "철수", "AI 1", "AI 2"], phones: 2, total: 4, level: "Medium", variant: mode, salt: "t" });
    const s = Catan.start(mode, 4); s.players.forEach((p) => { p.ai = true; });
    for (let k = 0, n = 0; k < 4000 && s.phase !== "over"; k++) { const a = Catan.ai(s, "Medium"); if (a[0] === "roll" && ++n > rolls && s.turn < 2) break; Catan.play(s, a); }
    Math.random = keep;
    s.players.forEach((p, i) => { p.name = state.players[i].name; p.ai = i > 1; });
    state = s; render();
  }, [mode, rolls]);
  const look = () => f.evaluate(() => {
    const m = document.querySelector(".map").getBoundingClientRect(), lands = [...document.querySelectorAll("#board [data-land]")].map((e) => e.getBoundingClientRect()), ships = [...document.querySelectorAll('#board .signposts > image[href*="/port-"]')].map((e) => e.getBoundingClientRect());
    const inside = (r) => r.left > m.left - 1 && r.right < m.right + 1 && r.top > m.top - 1 && r.bottom < m.bottom + 1, over = (a, b, k) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > k && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > k;
    return { land: (Math.max(...lands.map((r) => r.right)) - Math.min(...lands.map((r) => r.left))) / innerWidth, ships: ships.length, out: ships.filter((r) => !inside(r)).length, clash: ships.filter((a, i) => ships.some((b, j) => j > i && over(a, b, 3))).length, dice: ships.filter((r) => over(r, document.getElementById("tvDice").getBoundingClientRect(), 2)).length, seats: [...document.querySelectorAll("#scores > section")].filter((e) => e.scrollWidth > e.clientWidth + 1 || [...e.querySelectorAll(".tvFacts, .tvPrizes, .ccPile")].some((c) => c.getBoundingClientRect().bottom > e.getBoundingClientRect().bottom + 1 || c.getBoundingClientRect().right > e.getBoundingClientRect().right + 1)).length };
  });
  for (const [mode, least] of [["classic", .59], ["friendly", .59], ["ports", .59], ["knights", .55], ["sea", .5]]) {
    await table(mode, 40); await page.waitForTimeout(300);
    const r = await look();
    console.log(mode, JSON.stringify(r));
    assert(r.land > least, mode + ": the island takes only " + r.land.toFixed(2) + " of the width");
    assert(r.ships > 5); assert.deepEqual([r.out, r.clash, r.dice, r.seats], [0, 0, 0, 0], mode);
    if (shots) await page.screenshot({ path: path.join(shots, "stage-" + mode + ".png") });
  }
  // Any island: twelve more, only reckoned.
  const worst = await f.evaluate(() => { let n = 0, most = 0; for (let i = 0; i < 12; i++) { const s = Catan.start(["classic", "ports", "knights", "sea"][i % 4], 4), P = (v) => islandRelief.point(300 + v.x * 55, 277 + v.y * 55), t = performance.now(), got = islandRelief.berths(s.edges.filter((e) => e.port != null).map((e) => [P(s.nodes[e.a]), P(s.nodes[e.b])]), s.tiles.filter((t) => t.res !== -2).map(P), true, 740, 490, [178, 58]); most = Math.max(most, performance.now() - t); if (!got) n++; } return { n, most }; });
  assert.equal(worst.n, 0, "an island without room for its ships"); console.log("berths reckoned in", Math.round(worst.most), "ms at most");

  // Who lives beside the robber weeps and walks nowhere; the others walk their roads; the desert trembles.
  await table("classic", 60);
  const people = await f.evaluate(async () => {
    const at = (k) => { state.robber = k; render(); CatanLife.clear(); render(); return new Promise((ok) => setTimeout(ok, 120)); };
    const best = state.tiles.map((t, k) => [k, t.res < 0 ? -1 : state.nodes.filter((v) => v.owner >= 0 && v.tiles.includes(k)).length]).sort((a, b) => b[1] - a[1])[0], desert = state.tiles.findIndex((t) => t.res === -1);
    const films = (name) => [...document.querySelectorAll('.tvLife img[src*="life-' + name + '-"]')];
    await at(best[0]); const sad = [films("bow").length, films("weep").length], walkers = films("walker").length, houses = state.nodes.filter((v) => v.owner >= 0).length;
    const far = Math.max(...films("walker").map((i) => { const a = [...i.closest(".tvLife > *").getAnimations()][0].effect.getKeyframes().map((k) => new DOMMatrix(k.transform)); return Math.hypot(Math.max(...a.map((m) => m.e)) - Math.min(...a.map((m) => m.e)), Math.max(...a.map((m) => m.f)) - Math.min(...a.map((m) => m.f))); }));
    await at(desert); return { beside: best[1], sad, walkers, houses, far, calm: films("bow").length + films("weep").length, unit: mapSvg().getScreenCTM().a };
  });
  console.log("people", JSON.stringify(people));
  assert(people.beside > 1 && people.sad[0] >= people.beside && people.sad[1] >= people.beside, "nobody weeps beside the robber");
  assert.equal(people.calm, 0, "a robber in the desert takes nothing from anybody");
  assert(people.walkers >= people.houses - people.beside && people.far > 40 * people.unit, "nobody walks the roads");

  // A roll: every kind of land that came up is heard, one after the other, and who earns stays in sight while it turns.
  const roll = await f.evaluate(async () => {
    CatanOptions.play(); await new Promise((ok) => setTimeout(ok, 300));
    const num = [3, 4, 5, 6, 8, 9, 10, 11].sort((a, b) => { const c = (q) => new Set(state.tiles.filter((t, k) => t.num === q && k !== state.robber && state.nodes.some((v) => v.owner >= 0 && v.tiles.includes(k))).map((t) => t.res)).size; return c(b) - c(a); })[0];
    state.tiles.forEach((t) => { if (t.num === num) t.grown = 8; }); render();
    const heard = [], start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (t) { if (this.buffer.duration > 4) heard.push(+(t - this.context.currentTime).toFixed(2)); return start.apply(this, arguments); };
    const lands = [...new Set(state.tiles.filter((t, k) => t.num === num && k !== state.robber).map((t) => t.res))].length, a = Math.min(6, num - 1), dice = [a, num - a], keep = Math.random; let k = 0;
    state.tiles.forEach((t) => 0); Math.random = () => (k < 2 ? (dice[k++] - .5) / 6 : keep());
    const ok = BoardTv.act(state.turn, BoardTv.pack(["roll"])); Math.random = keep;
    let high = 0, earn = 0, hidden = 0;
    for (const until = performance.now() + 7500; performance.now() < until;) {
      await new Promise((ok) => setTimeout(ok, 60));
      const turning = document.querySelector(".tvTile"), lit = document.querySelectorAll(".tvLit.high").length;
      if (turning) { high = Math.max(high, lit); if (!lit) hidden++; }
      earn = Math.max(earn, document.querySelectorAll(".tvEarn").length);
    }
    return { ok: !!ok, lands, heard, high, earn, hidden, state: CatanOptions.tune };
  });
  console.log("roll", JSON.stringify(roll));
  assert(roll.ok && roll.high > 0 && roll.earn > 0, "who earns is not shown"); assert(roll.hidden < 4, "a land turned over the houses beside it");
  assert.equal(roll.heard.length, roll.lands); if (roll.lands > 1) assert(roll.heard[1] > 3.5 && roll.heard[1] < 5.5, "the lands are not heard one after the other");

  // The music: twelve pieces, none twice in a round, and a page opened anew goes on with the round.
  const tunes = [];
  await f.evaluate(() => localStorage.removeItem("catan-music"));
  for (let i = 0; i < 2; i++) {
    f = await open();
    tunes.push(...await f.evaluate(async () => { const all = []; BoardTv.begin({ names: ["a", "b", "c"], phones: 2, total: 3, level: "Easy", variant: "classic", salt: "m" }); CatanOptions.play(); all.push(CatanOptions.tune); CatanOptions.open(); const key = document.querySelector(".optTune"); for (let i = 0; i < 5; i++) { key.click(); all.push(CatanOptions.tune); } return all; }));
  }
  console.log("music", tunes.join(" "));
  assert.equal(new Set(tunes).size, 12);
  assert.deepEqual(errors, []);
  clearTimeout(watchdog); console.log("catan-stage: PASS"); await browser.close();
})().catch((e) => { console.error(process.env.CI ? "::error::catan-stage " + String(e.message).slice(0, 300) : e.message); process.exit(1); });
