const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: "msedge" });
  try {
    const p = await b.newPage({
        viewport: { width: 844, height: 390 },
        isMobile: true,
        hasTouch: true,
      }),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
    await p.goto(base + "world-table.html?game=16");
    await p.locator("#guide").click();
    assert.equal(
      await p.locator('[data-level="normal"]').getAttribute("aria-checked"),
      "true",
    );
    await p.locator('[data-level="hell"]').click();
    await p.getByRole("button", { name: "흑으로 두기" }).click();
    await p.waitForFunction(
      () => window.wwChessLast?.engine === "Stockfish 19",
    );
    const best = await p.evaluate(async () => {
      const { stockfishMove } = await import("./ww-stockfish.js");
      return stockfishMove(
        ["f2f3", "e7e5", "g2g4"],
        "hell",
        new AbortController().signal,
      );
    });
    assert.equal(best.from + best.to, "d8h4");
    for (const level of ["Hard", "Hell"]) {
      const point = await p.evaluate(
        (level) =>
          new Promise((resolve, reject) => {
            const w = new Worker("./go-analysis-worker.mjs", {
              type: "module",
            });
            const timer = setTimeout(() => {
              w.terminate();
              reject(Error("GNU Go timeout"));
            }, 16000);
            w.onmessage = (e) => {
              clearTimeout(timer);
              w.terminate();
              resolve(e.data);
            };
            w.postMessage({ moves: [40], level, side: 1 });
          }),
        level,
      );
      assert(
        Number.isInteger(point) && point >= 0 && point < 81 && point !== 40,
      );
    }
    for (const [route, selector] of [
      ["second.html?game=1", "#help select"],
      ["blackjack.html", "header select"],
      ["card-table.html?game=poker", "header select"],
      ["card-table.html?game=hula", "header select"],
      ["tichu.html", "header select"],
      ["salon.html?game=go", "#guide select"],
    ]) {
      await p.goto(base + route);
      const select = p.locator(selector).first();
      if (route.startsWith("second")) await p.locator("#rules").click();
      if (route.includes("game=go")) await p.locator("#help").click();
      assert.equal(await select.inputValue(), "Medium");
      await select.selectOption("Hell");
      await p.reload();
      assert.equal(await select.inputValue(), "Hell");
    }
    assert.deepEqual(errors, []);
    console.log(
      "Mobile difficulty selection, persistence, Stockfish live opponent and mate in one OK",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
