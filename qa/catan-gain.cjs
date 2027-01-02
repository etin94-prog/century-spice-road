// The ordinary Catan page after a roll: the land that was rolled lights up and grows, its cards are held up over the map and
// sail to the seats that earned them; the next move cuts it short. GAME_URL=http://127.0.0.1:8097/ node qa/catan-gain.cjs [folder for pictures]
const { chromium } = require("playwright"), assert = require("node:assert/strict"), path = require("node:path");
(async () => {
  const browser = await chromium.launch({ channel: process.env.QA_CHANNEL || undefined }), base = process.env.GAME_URL || "http://127.0.0.1:8080/";
  const run = async (mode, width, height) => {
    const phone = Math.min(width, height) < 700, context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone }), page = await context.newPage(), errors = [], label = mode + " " + width + "×" + height;
    page.setDefaultTimeout(12000);
    page.on("pageerror", (e) => errors.push(e.message));
    const shot = (name) => process.argv[2] && page.screenshot({ path: path.join(process.argv[2], "gain-" + [mode, width, name].join("-") + ".png") });
    await page.goto(base + "catan.html?mode=" + mode);
    await page.locator("#config .primary").click();
    // My turn, and a number whose lands feed me; the next time it is rolled they become richer.
    const number = () => page.evaluate(() => {
      for (;;) {
        const s = Catan.start(state.mode, 3, 1);
        for (let k = 0; k < 400 && !(s.phase === "turn" && s.turn === 0 && !s.rolled); k++) Catan.play(s, Catan.ai(s));
        const t = s.tiles.find((t, k) => t.num && t.res >= 0 && t.res < 5 && k !== s.robber && s.nodes.some((v) => v.owner === 0 && v.tiles.includes(k)));
        if (s.phase !== "turn" || s.turn || s.rolled || !t) continue;
        state = s; window.before = s.players.map((p) => p.hand.reduce((a, n) => a + n)); window.seen = { flying: 0, tile: 0, rings: 0 };
        render();
        // The dice are chosen here: everything else is the page's own.
        const a = Math.max(1, t.num - 6), dice = [a, t.num - a], random = Math.random;
        let n = 0; Math.random = () => (n < 2 ? (dice[n++] - .5) / 6 : random());
        window.watching = setInterval(() => { for (const [k, q] of [["flying", ".tvCard.tvFly"], ["tile", ".tvTile"], ["rings", ".tvRing"]]) seen[k] = Math.max(seen[k], document.querySelectorAll(q).length); }, 40);
        act(["roll"]);
        Math.random = random;
        return { wanted: t.num, sum: state.dice[0] + state.dice[1], tile: s.tiles.indexOf(t) };
      }
    });
    const clean = () => page.evaluate(() => [...document.querySelectorAll(".tvFly,.tvGlow,.tvRing,.tvVeil,.tvLit,.tvFolk")].map((e) => e.className));
    const { wanted, sum, tile } = await number();
    assert.equal(sum, wanted, label);
    await page.locator(".tvGlow").waitFor({ state: "attached" });
    await page.waitForTimeout(1150); await shot("land");
    await page.locator(".tvCard.tvFly").first().waitFor({ state: "attached" });
    await page.waitForTimeout(650); await shot("cards");
    const middle = await page.locator(".tvCard.tvFly").first().boundingBox();
    assert(middle.x >= -1 && middle.y >= -1 && middle.x + middle.width <= width + 1 && middle.y + middle.height <= height + 1, label + ": the card is in sight " + JSON.stringify(middle));
    await page.locator("#scores .gained").first().waitFor({ state: "attached" }); await shot("seat");
    await page.waitForFunction(() => !CatanShow.flying.size);
    await page.waitForTimeout(400); // the lights come on again
    const after = await page.evaluate((k) => {
      clearInterval(watching);
      const more = state.players.map((p, j) => p.hand.reduce((a, n) => a + n) - before[j]), land = state.tiles[k];
      return { seen, more, told: state.players.map((_, j) => +(document.querySelector('#scores [data-seat="' + j + '"] .gained')?.textContent || 0)), grown: land.grown, level: islandRelief.wealth(land), href: document.querySelector('#board [data-land="' + k + '"]').getAttribute("href"),
        hand: [...document.querySelectorAll("#hand .ccCard[data-res] .ccCount")].map((e) => +e.textContent), held: state.players[0].hand };
    }, tile);
    assert(after.more[0] > 0 && after.seen.flying > 0 && after.seen.rings > 0, label + JSON.stringify(after));
    assert.deepEqual(after.told, after.more, label + ": every seat shows what it got");
    if (after.grown === 1) { assert(after.seen.tile >= 2, label + ": the land turns over"); assert.match(after.href, /up-\w+-1/, label); }
    assert.deepEqual(after.hand, after.held.filter((_, r) => r < after.hand.length), label + ": the hand is right again");
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll("#scores .res b")].map((e) => +e.textContent)), await page.evaluate(() => state.players.map((p) => p.hand.reduce((a, n) => a + n))), label + ": the seats have counted up");
    assert.deepEqual(await clean(), [], label);
    // The next move does not wait: a tap ends the show, and the island is as it should be.
    await number();
    await page.locator(".tvGlow").waitFor({ state: "attached" });
    await page.evaluate(() => act(["end"]));
    assert.deepEqual(await clean(), [], label + ": cut short");
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll("#board [data-grown]")].filter((e) => e.style.visibility).length), 0);
    await page.evaluate(() => clearInterval(watching));
    // Another table altogether takes its place at once.
    await number();
    await page.locator(".tvGlow").waitFor({ state: "attached" });
    await page.evaluate(() => { clearInterval(watching); state = Catan.start(state.mode, 3, 1); render(); });
    assert.deepEqual(await clean(), [], label + ": another table");
    await number();
    await page.evaluate(() => clearInterval(watching));
    await page.waitForFunction(() => !CatanRoll.on);
    await page.evaluate(() => act(["end"]));
    // A computer player waits until everybody has seen it: no move while cards are in the air.
    await page.evaluate(() => { window.early = 0; const play = Catan.play; Catan.play = (s, a) => { if (s === state && CatanShow.flying.size) early++; return play(s, a); }; });
    await page.waitForFunction(() => state.turn === 0 || !state.players[Catan.actor(state)].ai, null, { timeout: 60000 });
    assert.equal(await page.evaluate(() => early), 0, label + ": nobody moves during the show");
    assert.deepEqual(errors, [], label);
    await context.close();
    console.log("ok " + label);
  };
  // A friend's table: the next views wait for the show, and all of them arrive.
  const friends = async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } }), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "catan.html?mode=classic");
    await page.setContent('<iframe style="width:380px;height:820px" src="' + base + 'catan.html?remote=1"></iframe>');
    const frame = await (await page.locator("iframe").elementHandle()).contentFrame();
    await frame.waitForFunction(() => window.showFriendTable);
    const out = await frame.evaluate(async () => {
      let s, t;
      do { s = Catan.start("classic", 3, 1); for (let k = 0; k < 400 && !(s.phase === "turn" && s.turn === 1 && !s.rolled); k++) Catan.play(s, Catan.ai(s)); t = s.tiles.find((t, k) => t.num && t.num !== 7 && k !== s.robber && s.nodes.some((v) => v.owner >= 0 && v.tiles.includes(k))); } while (s.phase !== "turn" || s.turn !== 1 || !t);
      const give = () => showFriendTable(s, 0, s.turn === 0, () => {}), a = Math.max(1, t.num - 6), dice = [a, t.num - a], random = Math.random;
      give();
      let n = 0; Math.random = () => (n < 2 ? (dice[n++] - .5) / 6 : random()); Catan.play(s, ["roll"]); Math.random = random; give();
      Catan.play(s, ["end"]); give();
      const kept = state.turn; let cards = 0;
      const t0 = performance.now();
      while (state.turn === kept && performance.now() - t0 < 15000) { cards = Math.max(cards, document.querySelectorAll(".tvCard.tvFly").length); await new Promise((ok) => setTimeout(ok, 50)); }
      return { kept, now: state.turn, cards, want: s.turn };
    });
    assert(out.kept === 1 && out.now === out.want && out.cards > 0, "friends " + JSON.stringify(out));
    assert.deepEqual(errors, []);
    await page.close();
    console.log("ok friends");
  };
  const all = [["classic", 390, 844], ["classic", 1280, 800], ["sea", 740, 360], ["knights", 360, 740]].filter(([m, w]) => !process.env.ONLY || process.env.ONLY.split(",").includes(m + w));
  try { if (!process.env.ONLY || process.env.ONLY.includes("friends")) await friends(); for (let i = 0; i < all.length; i += 2) await Promise.all(all.slice(i, i + 2).map((a) => run(...a))); } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
