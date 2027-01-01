// The end of a round in Las Vegas (vegas-pay.js): the casinos are paid one after the other, on the ordinary table and on
// the shared TV screen. node qa/vegas-pay.cjs   (GAME_URL: the site, else http://127.0.0.1:8088/)
//   - dice of equal number go home before anybody is paid, then the winners in their order, each with the own bill,
//   - a purse grows only when its bill has arrived; at the end all eight dice are back and nothing is left in the air,
//   - the next round may start in the middle of it; with less motion there is no show at all.
const assert = require("node:assert/strict"), { chromium } = require("playwright");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
const counts = [[2, 2, 0, 3, 1], [1, 0, 0, 0, 0], [0, 3, 3, 0, 0], [3, 1, 2, 0, 4], [0, 2, 0, 2, 0], [0, 0, 3, 3, 3]], notes = [[7, 2], [5], [6], [5, 4, 1], [9], [6]];
// Seat 0 puts its last two dice on the fourth casino. What people read while it is settled, in this order:
const story = ["2개 동수 · 돌려받습니다", "3:1위", "4:2위", "0:1위", "3개 동수 · 돌려받습니다", "0:1위", "4:2위", "2:3위", "2개 동수 · 돌려받습니다", "3개 동수 · 돌려받습니다"], won = [[5, 5], [], [1], [7], [2, 4]];
(async () => {
  const browser = await chromium.launch(process.env.CI ? {} : { channel: "msedge" });
  const last = async (kind, reducedMotion = "no-preference") => {
    const phone = kind !== "tv", context = await browser.newContext({ viewport: { tv: { width: 1054, height: 560 }, upright: { width: 390, height: 844 }, wide: { width: 844, height: 390 } }[kind], isMobile: phone, hasTouch: phone, reducedMotion });
    await context.addInitScript(() => localStorage.setItem("game-options-v1", JSON.stringify({ speed: 0.5 })));
    const page = await context.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    let game = page;
    if (phone) {
      await page.goto(base + "vegas.html");
      await page.locator("#count").selectOption("5");
      await page.locator("#start").tap();
    } else {
      await page.route("**/frame.html", (r) => r.fulfill({ contentType: "text/html", body: '<body style="margin:0"><iframe src="vegas.html?tv=1" style="border:0;width:1054px;height:560px">' }));
      await page.goto(base + "frame.html");
      game = page.frames().find((f) => /vegas\.html/.test(f.url()));
      await game.waitForFunction(() => window.BoardTv?.begin);
      await game.evaluate(() => BoardTv.begin({ names: ["가", "나", "다", "라", "마"], phones: 5, total: 5, level: "Medium" }));
    }
    await game.evaluate(([counts, notes]) => {
      game.casinos.forEach((c, f) => { c.counts = counts[f].slice(); c.notes = notes[f].slice(); });
      game.players.forEach((p, i) => { p.left = i ? 0 : 2; });
      game.turn = 0; game.phase = "place"; game.roll = [3, 3];
      render();
    }, [counts, notes]);
    await game.waitForFunction(() => !rolling && !VegasDice.busy);
    await game.evaluate((tv) => {
      window.told = []; window.early = 0;
      const names = game.players.map((_, i) => name(i)), sizes = () => [...document.querySelectorAll("#seats .purse")].map((e) => parseInt(e.textContent, 10) || 0), paid = [0, 0, 0, 0, 0];
      const look = () => {
        const t = document.querySelector(".payTell:not([hidden])")?.textContent;
        if (t && t !== window.was) { window.was = t; const i = names.findIndex((n) => t.startsWith(n + " · ")); told.push(i < 0 ? t : i + ":" + t.split(" · ").at(-1)); if (i >= 0) paid[i]++; }
        if (!t) window.was = "";
        if (VegasPay.busy && sizes().some((n, i) => n > paid[i])) early++;
        requestAnimationFrame(look);
      };
      look();
      if (tv) BoardTv.act(0, "p3"); else { Vegas.place(game, 3); changed(); }
    }, !phone);
    return { page, game, errors };
  };
  for (const kind of ["tv", "upright", "wide"]) {
    const { page, game, errors } = await last(kind);
    await game.waitForFunction(() => VegasPay.busy);
    await game.waitForFunction(() => !VegasPay.busy, null, { timeout: 25000 });
    const end = await game.evaluate(() => ({ told, early, bills: game.players.map((p) => p.bills), purses: [...document.querySelectorAll("#seats .purse")].map((e) => parseInt(e.textContent, 10)), home: [...document.querySelectorAll("#seats .reserve")].map((e) => e.children.length), air: document.querySelectorAll(".vdFly, .billGhost, .payTell").length, held: [...document.querySelectorAll(".vegas-held")].filter((e) => getComputedStyle(e).visibility !== "hidden").length, wide: document.documentElement.scrollWidth - innerWidth }));
    assert.deepEqual(end.told, story, kind);
    assert.deepEqual(end.bills.map((b) => b.slice().sort()), won.map((b) => b.slice().sort()));
    assert.deepEqual([end.early, end.purses, end.home, end.air, end.held, end.wide], [0, won.map((b) => b.length), [8, 8, 8, 8, 8], 0, 0, 0], kind);
    assert.deepEqual(errors, []);
    await page.context().close();
  }
  // On with the game in the middle of it.
  {
    const { page, game, errors } = await last("upright");
    await game.waitForFunction(() => document.querySelector(".billGhost"));
    await page.locator("#action").tap();
    await page.waitForTimeout(200);
    assert.deepEqual(await game.evaluate(() => [VegasPay.busy, game.round, document.querySelectorAll(".billGhost, .payTell").length, document.querySelectorAll("#casinos.paying, .casino.paid").length, [...document.querySelectorAll("#seats .purse")].map((e) => parseInt(e.textContent, 10))]), [false, 2, 0, 0, won.map((b) => b.length)]);
    assert.deepEqual(errors, []);
    await page.context().close();
  }
  {
    const { game, errors } = await last("upright", "reduce");
    await game.waitForFunction(() => game.phase === "settled");
    assert.equal(await game.evaluate(() => VegasPay.busy), false);
    assert.deepEqual(errors, []);
  }
  console.log("settlement OK");
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
