// The dice of the ordinary Las Vegas table, on a phone: shaken while held, thrown on release, and nothing to choose or
// read before they lie. node qa/vegas-dice.cjs   (GAME_URL: the site, else http://127.0.0.1:8088/)
const assert = require("node:assert/strict"), { chromium } = require("playwright");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
(async () => {
  const browser = await chromium.launch(process.env.CI ? {} : { channel: "msedge" });
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion })).newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "vegas.html");
    await page.locator("#count").selectOption("5");
    await page.locator("#start").tap();
    await page.locator("#action.rollKey").waitFor();
    assert.equal(await page.locator("#dice .vdHand .vd").count(), 8);
    const cdp = await page.context().newCDPSession(page), r = await page.locator("#action").boundingBox(), at = [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }];
    // Held: shaking, nothing rolled yet. Let go far away: the dice stay in the hand.
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at });
    await page.waitForTimeout(700);
    assert.deepEqual(await page.evaluate(() => [VegasDice.shaking, game.phase, !!document.querySelector(".craft-lens:not([hidden])")?.getClientRects().length]), [true, "roll", false]);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 100, y: 300 }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    assert.deepEqual(await page.evaluate(() => [VegasDice.shaking, game.phase]), [false, "roll"]);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at });
    await page.waitForTimeout(600);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    const thrown = await page.evaluate(() => ({ phase: game.phase, busy: VegasDice.busy, dice: [...document.querySelectorAll(".vdThrow .vd")].map((d) => d.dataset.value - 1).sort().join(), roll: game.roll.slice().sort().join(), open: document.querySelectorAll(".casino:enabled").length, told: document.getElementById("dice").getAttribute("aria-label") }));
    assert.deepEqual([thrown.phase, thrown.busy, thrown.open, thrown.told], ["place", true, 0, "주사위 굴리는 중"]);
    assert.equal(thrown.dice, thrown.roll);
    await page.waitForFunction(() => !VegasDice.busy);
    assert.equal(await page.locator("#dice .roll-pick").count(), 8);
    assert(await page.locator(".casino:enabled").count());
    // A saved table opens with the roll it had, without another throw.
    await page.reload();
    await page.locator("#dice .roll-pick").first().waitFor();
    assert.equal(await page.evaluate(() => VegasDice.busy), false);
    assert.equal(await page.evaluate(() => game.roll.slice().sort().join()), thrown.roll);
    // The rest of the game; touching a throw skips it.
    let skipped = 0;
    await page.evaluate(() => GameSpeed.set(0.5));
    const until = Date.now() + 100000;
    for (;;) {
      assert(Date.now() < until, "too slow");
      const s = await page.evaluate(() => ({ phase: game.phase, turn: game.turn, busy: VegasDice.busy }));
      if (s.phase === "over") break;
      if (s.busy) { await page.touchscreen.tap(190, 400); skipped++; }
      else if (s.phase === "settled" || (!s.turn && s.phase === "roll")) await page.locator("#action").tap();
      else if (!s.turn) await page.locator(".casino:enabled").first().tap();
      else await page.waitForTimeout(25);
    }
    assert(skipped > 20);
    await page.waitForTimeout(4000);
    assert.equal(await page.locator(".vdThrow, .billGhost").count(), 0);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll("#seats .purse")].map((e) => parseInt(e.textContent.replace(/^\$+/, ""), 10) || e.textContent)), await page.evaluate(() => game.players.map((p) => p.bills.length)).then((l) => l.map((n) => n || "0장")));
    await page.locator("#action").tap();
    assert.equal(await page.locator("#body p").count(), 5);
    assert.deepEqual(errors, []);
    console.log("dice " + reducedMotion + " OK, skipped " + skipped);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
