// The dice of the ordinary Catan page: a press, a long hold with a finger and the keyboard all throw them; they are seen
// rolling, their sum is shown, and then the turn goes on. GAME_URL=http://127.0.0.1:8097/ node qa/catan-roll.cjs [folder for pictures]
const { chromium } = require("playwright"), assert = require("node:assert/strict"), path = require("node:path");
(async () => {
  const browser = await chromium.launch({ channel: process.env.QA_CHANNEL || undefined }), base = process.env.GAME_URL || "http://127.0.0.1:8080/";
  const run = async (mode, kind, width, height, how) => {
    const phone = kind === "phone", context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone }), page = await context.newPage(), errors = [], label = [mode, kind, how].join(" ");
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "catan.html?mode=" + mode);
    await page.locator("#config .primary").click();
    const mine = () => page.evaluate(() => {
      let s;
      do { s = Catan.start(state.mode, 3, 1); for (let k = 0; k < 400 && !(s.phase === "turn" && s.turn === 0 && !s.rolled); k++) Catan.play(s, Catan.ai(s)); } while (s.phase !== "turn" || s.turn || s.rolled);
      state = s; render();
    });
    await mine();
    const key = page.locator(".rollKey");
    await key.scrollIntoViewIfNeeded();
    const r = await key.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    if (how === "key") { await key.focus(); await page.keyboard.press("Enter"); }
    else if (how === "press") phone ? await key.tap() : await key.click();
    else {
      const touch = phone && await context.newCDPSession(page), to = (type) => touch.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
      if (phone) await to("touchStart"); else { await page.mouse.move(x, y); await page.mouse.down(); }
      await page.waitForTimeout(600);
      assert.equal(await page.locator("#rollStage .vdHand.shaking .vd").count(), 2, label + ": the dice shake in the hand");
      assert.equal(await page.evaluate(() => state.rolled), false);
      if (process.argv[2]) await page.screenshot({ path: path.join(process.argv[2], "roll-" + kind + "-hold.png") });
      if (phone) await to("touchEnd"); else await page.mouse.up();
    }
    await page.locator(".vdFly").waitFor();
    const box = await page.locator("#rollStage").boundingBox();
    assert(box.x >= 0 && box.y >= 0 && box.x + box.width <= width + 1 && box.y + box.height <= height, label + ": the dice are on the screen");
    await page.waitForTimeout(500);
    if (process.argv[2] && how === "hold") await page.screenshot({ path: path.join(process.argv[2], "roll-" + kind + "-fly.png") });
    await page.locator("#rollStage .sum").waitFor();
    const dice = await page.evaluate(() => state.dice);
    assert.match(await page.locator("#rollStage .sum").textContent(), new RegExp(dice[0] + " \\+ " + dice[1] + " = " + (dice[0] + dice[1])));
    assert.deepEqual((await page.locator("#rollStage .vdSpot").evaluateAll((all) => all.map((e) => +e.dataset.value))).sort(), [...dice].sort());
    if (process.argv[2] && how === "hold") await page.screenshot({ path: path.join(process.argv[2], "roll-" + kind + "-sum.png") });
    await page.locator("#rollStage").waitFor({ state: "detached" });
    assert.match(await page.locator("#hint").textContent(), new RegExp("주사위 " + dice[0] + " \\+ " + dice[1]));
    assert.equal(await key.count(), 0);
    assert.equal(await page.locator("#mapDice strong").textContent(), String(dice[0] + dice[1]));
    if (how === "hold") {
      if (process.argv[2]) await page.screenshot({ path: path.join(process.argv[2], "roll-" + kind + "-after.png") });
      // Let go away from the key: nothing is thrown. And leaving the table in the middle of a throw does not hold it up.
      await mine(); await key.scrollIntoViewIfNeeded();
      const q = await key.boundingBox();
      await page.mouse.move(q.x + 40, q.y + 20); await page.mouse.down(); await page.waitForTimeout(150); await page.mouse.move(q.x + 40, q.y - 150); await page.mouse.up();
      assert.deepEqual([await page.evaluate(() => state.rolled), await page.locator("#rollStage").count()], [false, 0], label + ": kept");
      await key.click(); await page.locator(".vdFly").waitFor();
      await page.evaluate(() => $("settings").click());
      assert.equal(await page.locator("#rollStage, .vdFly").count(), 0);
      await page.locator("#resume").click();
      // The computer players roll too, and the turn comes back to me.
      await page.evaluate(() => { while (state.turn === 0 && state.phase !== "turn") act(Catan.ai(state)); if (state.turn === 0) act(["end"]); });
      await page.locator("#rollStage .who", { hasText: "AI" }).waitFor();
      await page.locator("#rollStage .sum").waitFor();
      await page.waitForFunction(() => state.turn !== 1, null, { timeout: 25000 });
    }
    assert.deepEqual(errors, [], label);
    await context.close();
    console.log("ok " + label);
  };
  try {
    await Promise.all([run("classic", "phone", 390, 844, "hold"), run("classic", "desktop", 1280, 800, "hold")]);
    await Promise.all([run("sea", "phone", 740, 360, "press"), run("knights", "desktop", 1280, 800, "key"), run("knights", "phone", 360, 740, "press")]);
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
