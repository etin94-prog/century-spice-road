// 같은 기기 2인: every open-information Second 51 table is played to its end by taps on both seats,
// keeps its own save beside the AI game, undoes either seat's move and names the winner by seat.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const id of [1, 2, ...Array.from({ length: 18 }, (_, i) => i + 15)]) {
    await p.goto(base + "second.html?game=" + id);
    const other = await p.evaluate((k) => localStorage.getItem(k), "second-table-v1-" + id);
    await p.locator("#rules").tap();
    await p.waitForTimeout(50);
    await Promise.all([p.waitForNavigation(), p.locator("#rival").selectOption("1")]);
    const saved = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), "second-table-v1-" + id + "-duo");
    const seen = new Set();
    let undone = false, presses = 0;
    for (; presses < 900; presses++) {
      const s = await saved();
      if (s?.state.end) break;
      seen.add(await p.evaluate(() => document.body.dataset.seat));
      if (s && !undone && s.history.length >= 3) {
        undone = true;
        await p.locator("#undo").evaluate((el) => el.click());
        assert.equal((await saved()).history.length, s.history.length - 1, id + " undo");
      }
      const pressed = await p.evaluate(([n, poison]) => {
        const all = [...document.querySelectorAll("#moves button:not(.quiet):not([disabled]), .pick-pop button, #surface .legal:not([disabled]), .sim-board .legal")].filter((el, i, list) => !poison || list.length === 1 || el.parentElement.firstElementChild !== el);
        const pile = all.filter((el) => /가져가기/.test(el.textContent));
        const el = pile[0] ?? all[(n * 7) % all.length];
        el?.click();
        return Boolean(el);
      }, [presses, id === 18]);
      assert(pressed, id + " has something to press: " + (await p.locator("#stage").textContent()));
      await p.waitForTimeout(15);
    }
    const s = await saved();
    assert(s.state.end, id + " ended");
    assert(seen.has("0") && seen.has("1"), id + " both seats played");
    const text = await p.locator("#moves").textContent();
    assert(s.state.end === "무승부" ? text.includes("무승부") : text.includes(s.state.end === "승리" ? "1P 승리" : "2P 승리"), id + " result " + text);
    assert(!/상대|나의/.test((await p.locator("#notice").textContent()) + (await p.locator("#last").textContent())), id + " names seats");
    assert.equal(await p.evaluate((k) => localStorage.getItem(k), "second-table-v1-" + id), other, id + " AI game kept");
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), id + " no overflow");
  }
  assert.deepEqual(errors, []);
  await b.close();
  console.log("20 same-device tables played to the end by both seats");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
