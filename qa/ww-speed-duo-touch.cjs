// The cards must fit different piles so 2P's move cannot invalidate 1P's ongoing swipe.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";

async function check(browser, center, cards, expectedNotes) {
  const ctx = await browser.newContext({
    viewport: { width: 360, height: 640 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    await ctx.addInitScript(({ center, cards }) => {
      localStorage.setItem("lesson-seen", "1");
      localStorage.setItem("ww-opt-duo:26", "true");
      localStorage.setItem("ww-save-v1:26", JSON.stringify({
        v: 1, level: "normal", t: Date.now(), duo: true, turn: 0,
        state: {
          cards: [], stocks: [[20], [26]], h: [[cards[0], 15], [cards[1], 29]],
          center, by: [-1, -1], best: 0, picker: 0,
        },
      }));
    }, { center, cards });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const cdp = await ctx.newCDPSession(page);
    const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: points.map(([x, y, id]) => ({ x, y, id })),
    });
    await page.goto(base + "world-table.html?game=26");
    const handCard = (seat, card) => page.locator(
      '.speed-hand[data-seat="' + seat + '"] button.movable[data-card="' + card + '"]'
    );
    const location = async target => {
      await target.waitFor();
      const rect = await target.boundingBox();
      return [rect.x + rect.width / 2, rect.y + rect.height / 2];
    };
    const [ax, ay] = await location(handCard(0, cards[0]));
    const [bx, by] = await location(handCard(1, cards[1]));
    await touch("touchStart", [[ax, ay, 1], [bx, by, 2]]);
    for (let k = 1; k <= 5; k++) {
      await touch("touchMove", [[ax, ay - 3 * k, 1], [bx, by + 12 * k, 2]]);
    }
    // Lift 2P while 1P's finger is still down. Verify the repaint happened before releasing 1P.
    await touch("touchEnd", [[bx, by + 60, 2]]);
    const notes = page.locator(".speed-pile .last-note");
    await notes.filter({ hasText: "2P가 냄" }).waitFor();
    assert.equal(await notes.filter({ hasText: "1P가 냄" }).count(), 0);
    for (let k = 6; k <= 9; k++) await touch("touchMove", [[ax, ay - 8 * k, 1]]);
    await touch("touchEnd", [[ax, ay - 72, 1]]);
    await notes.filter({ hasText: "1P가 냄" }).waitFor();
    assert.deepEqual(await notes.allTextContents(), expectedNotes);
    assert.deepEqual(errors, []);
  } finally {
    await ctx.close();
  }
}

(async () => {
  const browser = await chromium.launch(process.env.CI ? {} : {
    channel: process.env.QA_CHANNEL || "msedge",
  });
  try {
    await check(browser, [4, 9], [3, 8], ["1P가 냄", "2P가 냄"]);
    await check(browser, [9, 4], [3, 8], ["2P가 냄", "1P가 냄"]);
    console.log("speed: both simultaneous swipes landed on either pile layout");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
