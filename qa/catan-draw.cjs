// Ordinary Catan: a card is pulled from the hand of the one who is robbed, tall lands stand before the roads behind them,
// and two whole sets of pictures can be chosen. GAME_URL=http://127.0.0.1:8097/ node qa/catan-draw.cjs
const { chromium } = require("playwright"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
(async () => {
  const browser = await chromium.launch({ channel: process.env.QA_CHANNEL || undefined }), errors = [];
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" })).newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto((process.env.GAME_URL || "http://127.0.0.1:8080/") + "catan.html?mode=classic");
    page.setDefaultTimeout(8000);
    await page.locator("#config .primary").click();
    // A game in which the robber stands between one neighbour and me.
    await page.evaluate(() => {
      let s;
      do { s = Catan.start("classic", 4); for (let k = 0; k < 300 && !(s.phase === "turn" && s.turn === 0 && s.rolled); k++) Catan.play(s, Catan.ai(s)); } while (s.phase !== "turn" || s.turn);
      s.players.forEach((p, i) => { p.ai = i > 0; p.hand = [0, 0, 0, 0, 0]; });
      s.players[1].hand = [0, 2, 0, 1, 2];
      s.tiles.forEach((t) => { if (t.res >= 0) t.grown = islandRelief.steps[6]; });
      s.phase = "victim"; s.victims = [1];
      state = s;
      render();
    });
    const cards = page.locator(".robCard"), held = () => page.evaluate(() => [state.phase, ...state.players.slice(0, 2).map((p) => p.hand.reduce((a, b) => a + b))]);
    await page.waitForTimeout(400);
    assert.deepEqual(await held(), ["victim", 0, 5]); // nothing is taken by itself
    assert.equal(await cards.count(), 5);
    assert.equal(await cards.locator("[data-res]").count(), 0); // face down
    await cards.first().scrollIntoViewIfNeeded();
    const fan = await page.locator(".robFan").boundingBox(), card = await cards.nth(2).boundingBox(), x = fan.x + fan.width / 2, y = card.y + card.height / 2;
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y - 15, { steps: 2 }); await page.mouse.up();
    assert.equal((await held())[0], "victim"); // a small pull only lifts it
    assert.equal(await page.locator('.robCard[aria-pressed="true"]').getAttribute("aria-label"), "3번째 카드");
    if (process.argv[2]) await page.screenshot({ path: path.join(process.argv[2], "catan-draw.png") });
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y - card.height * 1.1, { steps: 5 }); await page.mouse.up();
    assert.deepEqual(await held(), ["turn", 1, 4]);
    assert.match(await page.locator(".tvPeek").textContent(), /가져온 카드/);
    await page.locator(".tvPeek").click();
    // Roads lie on the land, and what is tall in the land before them stands over them.
    const order = await page.evaluate(() => {
      const all = [...document.querySelectorAll("#board *")], first = (f) => all.findIndex(f), last = (f) => all.findLastIndex(f);
      return [last((e) => /land-|up-/.test(e.getAttribute("href") || "") && !e.hasAttribute("clip-path") && !e.closest("[clip-path]")), first((e) => e.matches("[data-edge]")), last((e) => e.hasAttribute("clip-path")), first((e) => e.matches("[data-node]"))];
    });
    assert(order.every((n) => n >= 0) && order[0] < order[1] && order[1] < order[2] && order[2] < order[3], "layers " + order);
    // Two sets, each whole from the first step to the ninth, each picture on the disk.
    const sets = await page.evaluate(() => CATAN_SETS.filter((s) => ["codex", "now"].includes(s.id)));
    assert.equal(sets.length, 2);
    for (const s of sets) {
      const dir = path.join(__dirname, "../dist/art/catan" + (s.id === "now" ? "" : "-" + s.id));
      for (const r of ["wood", "brick", "wool", "grain", "ore"]) for (let n = 1; n < 10; n++) for (const v of ["tilt", "top"]) assert(s.files.includes(`up-${r}-${n}-${v}.webp`), s.id + " " + r + n + v);
      for (const f of s.files) assert(fs.existsSync(path.join(dir, f)), s.id + " " + f);
    }
    await page.locator("#optionsKey").click();
    await page.getByRole("button", { name: "구성품", exact: true }).click();
    assert.deepEqual(await page.locator(".lookCard").evaluateAll((all) => all.map((e) => e.dataset.look)), ["codex", "now"]);
    await page.locator('[data-look="now"]').click();
    assert.match(await page.evaluate(() => CatanLook.file("village-0")), /art\/catan\//);
    await page.reload();
    assert.match(await page.evaluate(() => CatanLook.file("village-0")), /art\/catan\//); // it stays chosen
    assert.deepEqual(errors, []);
    console.log("catan draw, road order and two sets passed");
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
