// Room Set is a race: both seats hunt at once and the quicker set scores, whoever's turn it is to write.
// Needs the Firebase emulators, like salon-room.cjs.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch(
    process.env.CI ? {} : { channel: "msedge" },
  );
  try {
    const phones = [];
    const errors = [];
    for (let i = 0; i < 2; i++) {
      const page = await browser.newPage({
        viewport: { width: 844, height: 390 },
        isMobile: true,
        hasTouch: true,
      });
      page.on("pageerror", (e) => errors.push(e.message));
      phones.push(page);
    }
    const [host, guest] = phones;
    await host.goto(
      (process.env.GAME_URL || "http://127.0.0.1:8088/") +
        "salon.html?game=set&emulator=1",
    );
    await host.locator("#setupTop").click();
    await guest.goto(await host.locator("#invite").inputValue());
    await host.waitForFunction(() => online.people === 2);
    await host.locator("#beginTable").click();
    await Promise.all(
      phones.map((p) => p.waitForFunction(() => online?.ready && online.connected)),
    );
    // The set on the table, as button labels in table order.
    const find = (p, good = true) =>
      p.evaluate(async (good) => {
        const { findSet, isSet } = await import("./salon-risk.mjs");
        const t = g.board.table,
          set = findSet(t);
        if (good) return set.map((x) => t.indexOf(x));
        for (let i = 2; i < t.length; i++)
          if (!isSet([t[0], t[1], t[i]])) return [0, 1, i];
      }, good);
    const pick = async (p, at) => {
      const labels = await p.locator("#actions button.move").evaluateAll((b) =>
        b.map((x) => x.getAttribute("aria-label")),
      );
      for (const i of at)
        await p
          .locator("#actions button.move")
          .and(p.locator('[aria-label="' + labels[i] + '"]'))
          .first()
          .tap();
    };
    const settled = (n) =>
      Promise.all(
        phones.map((p) => p.waitForFunction((n) => online.count >= n, n, { timeout: 15000 })),
      ).catch(async (e) => {
        for (const p of phones)
          console.error(await p.evaluate(() => JSON.stringify({ n: online.count, turn: g.turn, pending: online.pending, connected: online.connected, sealed: g.board.sealed, pick: g.board.pick, round: g.board.round, score: g.board.score, presence: online.presence, prompt: document.getElementById('prompt').textContent, modal: document.getElementById('roomPanel').open && document.getElementById('roomBody').textContent })));
        throw e;
      });
    // The guest writes second, yet a faster guest wins and the host need not run out the clock.
    await pick(guest, await find(guest));
    await settled(2);
    assert.deepEqual(await host.evaluate(() => g.board.score), [0, 1]);
    // The host is quicker this time.
    await pick(host, await find(host));
    await settled(4);
    assert.deepEqual(await guest.evaluate(() => g.board.score), [1, 1]);
    // A wrong call costs a point; the other seat still takes its set.
    await pick(host, await find(host, false));
    if (process.env.SHOT) await host.screenshot({ path: process.env.SHOT });
    await pick(guest, await find(guest));
    await settled(6);
    assert.deepEqual(await guest.evaluate(() => g.board.score), [0, 2]);
    await guest.reload();
    await guest.waitForFunction(() => online?.ready && online.count >= 6);
    const read = (p) =>
      p.evaluate(() => ({ t: g.board.table, s: g.board.score, d: g.board.deck }));
    assert.deepEqual(await read(host), await read(guest));
    if (process.env.SHOT) await guest.screenshot({ path: process.env.SHOT.replace(".png", "2.png") });
    assert.deepEqual(errors, []);
    console.log("room Set race: quicker seat scores, wrong call costs, replay matches");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
