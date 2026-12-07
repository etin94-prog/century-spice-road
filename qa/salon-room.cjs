const assert = require("node:assert/strict");
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch(
    process.env.CI ? {} : { channel: "msedge" },
  );
  try {
    const phones = await Promise.all(
      [667, 844].map((width) =>
        browser.newPage({
          viewport: { width, height: 390 },
          isMobile: true,
          hasTouch: true,
        }),
      ),
    );
    const errors = [];
    for (const p of phones) {
      p.on("pageerror", (e) => errors.push(e.message));
      await p.addInitScript(() => {
        const native = setTimeout;
        window.setTimeout = (fn, ms, ...args) =>
          native(fn, ms === 950 || ms === 1300 ? 20 : ms, ...args);
      });
    }
    const [host, guest] = phones;
    await host.goto(
      (process.env.GAME_URL || "http://127.0.0.1:8088/") +
        "salon.html?game=thanks&emulator=1",
    );
    await host.locator("#setupTop").click();
    await guest.goto(await host.locator("#invite").inputValue());
    await host.waitForFunction(() => online.people === 2);
    await host.locator("#roomLevel2").selectOption("Easy");
    await host.locator("#roomLevel3").selectOption("Hell");
    await host.locator("#beginTable").click();
    await Promise.all(
      phones.map((p) =>
        p.waitForFunction(() => online?.ready && online.connected),
      ),
    );
    let restored = false;
    const aiSeats = new Set();
    async function recordAiMoves() {
      const actors = await host.evaluate(() => g.board.log.flatMap(entry => {
        const actor = /^AI ([23]) · /.exec(entry);
        return actor ? [Number(actor[1])] : [];
      }));
      for (const actor of actors) aiSeats.add(actor);
    }
    for (let step = 0; step < 190; step++) {
      await host.waitForFunction(
        () => g.over || (g.turn < 2 && g.turn === g.board.p && !online.pending),
      );
      const { turn, count, over } = await host.evaluate(() => ({
        turn: g.turn,
        count: online.count,
        over: g.over,
      }));
      await recordAiMoves();
      if (over) break;
      const p = phones[turn];
      await p.waitForFunction((n) => online.count === n, count);
      if (count > 5 && !restored) {
        await guest.reload();
        await guest.waitForFunction(
          (n) => online?.ready && online.connected && online.count >= n,
          count,
        );
        restored = true;
      }
      const pass = p.getByRole("button", { name: "칩 1개 내기" });
      if (await pass.count()) await pass.click();
      else await p.locator("#actions button.move").first().click();
      await host.waitForFunction((n) => online.count > n, count);
    }
    await Promise.all(phones.map((p) => p.waitForFunction(() => g.over)));
    const read = (p) =>
      p.evaluate(() => ({
        board: g.board,
        levels: g.players.map((p) => p.level),
      }));
    const a = await read(host);
    assert.deepEqual(a, await read(guest));
    assert.deepEqual(a.levels, [null, "친구", "Easy", "Hell"]);
    await recordAiMoves();
    assert.deepEqual([...aiSeats].sort(), [2, 3], "both AI seats must make a legal move");
    assert(restored);
    assert.deepEqual(errors, []);
    console.log(
      "Two human seats, two AI levels, replay after reload and identical final scores",
      a.board.values,
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
