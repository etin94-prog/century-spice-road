// Speed at one device, both people swiping at once: 2P's card lands while 1P's finger is still on
// its own card; the repaint must not drop 1P's swipe, so both cards reach the middle.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const ctx = await b.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  await ctx.addInitScript(() => localStorage.setItem("lesson-seen", "1"));
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  let tried = 0, both = 0;
  for (let round = 0; round < 20 && both < 3; round++) {
    await p.goto(base + "world-table.html?game=26");
    await p.evaluate(() => { localStorage.setItem("ww-opt-duo:26", "true"); localStorage.removeItem("ww-save-v1:26"); });
    await p.reload();
    await p.waitForSelector('.speed-hand[data-seat="1"] .piece');
    await p.waitForTimeout(500);
    // A playable card in each hand, onto different piles so neither blocks the other.
    const plan = await p.evaluate(() => {
      const rank = (c) => c % 13;
      const tops = [...document.querySelectorAll(".speed-pile .piece")].map((e) => Number(e.dataset.card ?? -1));
      const live = (s) => [...document.querySelectorAll('.speed-hand[data-seat="' + s + '"] .piece:not(.unplayable)')]
        .filter((e) => e.dataset.card !== undefined && !e.disabled);
      const box = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      return { one: live(0).map(box), two: live(1).map(box), tops };
    });
    if (!plan.one.length || !plan.two.length) continue;
    tried++;
    const before = await p.evaluate(() => [...document.querySelectorAll(".speed-pile .last-note")].map((e) => e.textContent).join("|"));
    const [ax, ay] = plan.one[0], [bx, by] = plan.two[0];
    await touch("touchStart", [[ax, ay, 1], [bx, by, 2]]);
    for (let k = 1; k <= 5; k++) await touch("touchMove", [[ax, ay - 3 * k, 1], [bx, by + 12 * k, 2]]);
    // 2P lets go first: its card is played and the table repaints under 1P's finger.
    // (CDP lifts the points a touchEnd lists; finger 1 stays down)
    await touch("touchEnd", [[bx, by + 60, 2]]);
    await p.waitForTimeout(150);
    if (process.env.DEBUG) console.log("  after 2P:", await p.evaluate(() => document.querySelector("#status").textContent + " | " + [...document.querySelectorAll(".speed-pile .last-note")].map((e) => e.textContent).join("|")), plan.two[0], plan.one[0]);
    for (let k = 6; k <= 9; k++) await touch("touchMove", [[ax, ay - 8 * k, 1]]);
    await touch("touchEnd", [[ax, ay - 72, 1]]);
    await p.waitForTimeout(300);
    const notes = await p.evaluate(() => [...document.querySelectorAll(".speed-pile .last-note")].map((e) => e.textContent));
    const hands = await p.evaluate(() => document.querySelector("#status").textContent);
    console.log("round", round, before, "→", notes.join("|"), "·", hands);
    if (notes.some((n) => /1P/.test(n)) && notes.some((n) => /2P/.test(n))) both++;
  }
  assert(tried >= 3, "found playable cards in both hands");
  assert(both >= 2, "both swipes landed in " + both + " of " + tried);
  assert.deepEqual(errors, []);
  await b.close();
  console.log("speed: two fingers at once, both cards played (" + both + "/" + tried + ")");
})().catch((e) => { console.error(e); process.exit(1); });
