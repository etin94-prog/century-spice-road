const assert = require("node:assert/strict");
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch(
    process.env.CI ? {} : { channel: "msedge" },
  );
  try {
    const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
    await Promise.all(
      ["world", "second"].map(async (collection) => {
        const p = await browser.newPage({
          viewport: { width: 844, height: 390 },
          isMobile: true,
          hasTouch: true,
        });
        const errors = [];
        p.on("pageerror", (e) => {
          errors.push(e.message);
          console.error(p.url(), e.message);
        });
        for (let id = 1; id <= 51; id++) {
          const classic = collection === "world",
            standalone = classic && [22, 23].includes(id);
          const route = !classic
            ? "second.html?game=" + id
            : id === 22
              ? "blackjack.html"
              : id === 23
                ? "card-table.html?game=poker"
                : "world-table.html?game=" + id;
          await p.goto(base + route, { waitUntil: "load" });
          if (classic && !standalone) {
            await p.locator("#guide").click();
            assert.deepEqual(
              await p.locator("[data-level]").allTextContents(),
              ["Easy", "Medium", "Hard", "Hell"],
            );
            await p.locator("[data-level=hell]").click();
          } else {
            await p
              .locator(
                standalone ? "header select option" : "#help select option",
              )
              .first()
              .waitFor({ state: "attached" });
            if (!standalone) await p.locator("#rules").click();
            const select = p
              .locator(standalone ? "header select" : "#help select")
              .first();
            assert.deepEqual(await select.locator("option").allTextContents(), [
              "Easy",
              "Medium",
              "Hard",
              "Hell",
            ]);
            await select.selectOption("Hell");
          }
        }
        assert.deepEqual(errors, []);
        console.log(collection, 51, "tables expose four selectable levels");
      }),
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
