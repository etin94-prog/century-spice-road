// The 가로 key on an upright phone turns the page: the lesson turns with it and stays on screen.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const [url, opener] of [["world-table.html?game=10", "#guide"], ["second.html?game=21", "#rules"], ["tichu.html", "#guide"], ["card-table.html?game=hula", "#guide"], ["salon.html?game=azul", "#help"]]) {
    await p.goto(base + url);
    await p.waitForTimeout(600);
    await p.evaluate(() => {
      [...document.querySelectorAll("dialog[open] button")].find((x) => x.textContent.includes("대국 시작"))?.click();
      document.querySelectorAll("dialog[open]").forEach((d) => d.close());
      document.querySelector("#cardWide").click();
    });
    await p.waitForFunction(() => document.documentElement.classList.contains("card-landscape"));
    await p.evaluate((o) => document.querySelector(o).click(), opener);
    await p.waitForTimeout(150);
    await p.evaluate(() => (document.querySelector("#learn:not([hidden])") ?? document.querySelector(".lesson-open")).click());
    for (let k = 0; k < 3; k++) {
      await p.waitForTimeout(400);
      const r = await p.evaluate(() => document.querySelector(".lesson-card, .lesson-strip:not([hidden])").getBoundingClientRect().toJSON());
      assert(r.height > r.width, url + " turned with the page " + JSON.stringify(r));
      assert(r.left >= 0 && r.top >= 0 && r.right <= 391 && r.bottom <= 845, url + " on screen " + JSON.stringify(r));
      if (!(await p.locator(".lesson-card").count())) break;
      await p.locator(".lesson-keys button").last().tap();
    }
  }
  assert.deepEqual(errors, []);
  await b.close();
  console.log("lessons turn with the 가로 key");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
