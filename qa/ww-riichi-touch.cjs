// Riichi mahjong (game 20) by touch. On a phone held upright the 14 hand tiles wrap.
// The first tap lifts a tile, a tap on another tile lifts that one instead, and a second tap
// on the lifted tile discards it. On a wide screen one tap discards. Several discards in a row
// keep the round going without page errors.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const errors = [];
  for (const [w, h] of [[360, 640], [900, 700]]) {
    const narrow = w < 500;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: narrow, hasTouch: true });
    await ctx.addInitScript(() => localStorage.setItem("lesson-seen", "1"));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(w + ": " + e.message));
    await p.goto(base + "world-table.html?game=20");
    // My discard, or a call (pon, chi, kan) offered to me, or the end of a hand.
    const myTurn = () => p.waitForFunction(() => document.querySelector(".mj-hand .hand-tile:enabled") || [...document.querySelectorAll(".mj-actions button")].some((b) => /넘기기|계속/.test(b.textContent)), null, { timeout: 60000 });
    const river = () => p.evaluate(() => document.querySelectorAll("[class*=river] .mah-tile").length);
    const lifted = () => p.evaluate(() => [...document.querySelectorAll(".mj-hand .hand-tile")].findIndex((e) => e.classList.contains("lifted")));
    let discards = 0;
    for (let turn = 0; turn < 4; turn++) {
      await myTurn();
      // A call (pon, chi, kan) may be offered first: pass it.
      const pass = await p.$(".mj-actions button:has-text('넘기기'), .mj-actions button:has-text('계속')");
      if (pass && !(await p.$(".mj-hand .hand-tile:enabled"))) { await pass.tap(); await p.waitForTimeout(300); turn--; continue; }
      // The drawn tile scales in. Measure after the deal finishes.
      await p.waitForFunction(() => [...document.querySelectorAll('.mj-hand .hand-tile')].every(
        el => !el.getAnimations().some(a => a.playState === 'running' && Number.isFinite(a.effect.getComputedTiming().endTime))
      ), null, {timeout:5000});
      const width = await p.evaluate(() => document.querySelector(".mj-hand .hand-tile:enabled").getBoundingClientRect().width);
      const before = await river();
      const tiles = await p.$$(".mj-hand .hand-tile:enabled");
      // The other tile is of another kind: a tap on a tile of the lifted kind discards that kind.
      const kinds = await p.$$eval(".mj-hand .hand-tile:enabled", (l) => l.map((e) => e.getAttribute("aria-label").split(" ")[0]));
      let pick = kinds.findIndex((k, i) => i > turn && k !== kinds[0]);
      if (pick < 0) pick = kinds.findIndex((k) => k !== kinds[0]);
      if (narrow) {
        assert(width >= 44, "portrait tile target is at least 44px: " + width);
        const rects = await p.$$eval(".mj-hand .hand-tile", els => els.map(el => el.getBoundingClientRect().toJSON()));
        assert(rects.every(r => r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= w), "all hand tiles fit within the viewport");
        if (rects.length === 14) assert(new Set(rects.map(r=>Math.round(r.top))).size >= 2, "the full hand wraps");
        await tiles[0].tap();
        assert.equal(await lifted(), (await p.$$eval(".mj-hand .hand-tile", (l) => l.findIndex((e) => !e.disabled))), "first tap lifts the tile");
        assert.equal(await river(), before, "a first tap discards nothing");
        assert.match(await p.textContent("#status"), /한 번 더 누르면 버려요/);
        await tiles[pick].tap();
        assert.equal(await river(), before, "a tap on another tile only moves the lift");
        // The second tap goes to whichever tile is lifted now (the hand may have re-rendered).
        const up = await p.$(".mj-hand .hand-tile.lifted:enabled");
        assert(up, "a tile stays lifted after the move");
        await up.tap();
      } else {
        assert(width >= 36, "wide-screen hand tiles: " + width);
        await tiles[pick].tap();
      }
      await p.waitForFunction((n) => document.querySelectorAll("[class*=river] .mah-tile").length > n, before, { timeout: 10000 });
      assert.equal(await lifted(), -1, "nothing stays lifted after the discard");
      discards++;
    }
    console.log(w + "x" + h, narrow ? "lift then discard" : "one tap discards", "·", discards, "discards");
    await ctx.close();
  }
  assert.deepEqual(errors, []);
  await b.close();
  console.log("riichi: hand tiles by touch OK");
})().catch((e) => { console.error(e); process.exit(1); });
