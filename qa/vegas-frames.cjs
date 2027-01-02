// How smoothly the dice of Las Vegas move: every frame of a throw, of the way to a casino, and of the settlement, on the
// shared TV screen and on a phone. node qa/vegas-frames.cjs [tv|phone] [folder for a CPU profile]
//   GAME_URL: the site, else http://127.0.0.1:8088/   SLOW: how many times slower the processor is made (phone 4, tv 2)
// Prints, per movement: frames per second, the longest gap and gaps over 25 ms. The dice stand until three pictures came
// evenly (vegas-dice.js, settle); "way" is the longest gap after that, while they really move.
const { chromium } = require("playwright"), fs = require("node:fs");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/", only = process.argv[2], folder = process.argv[3];
(async () => {
  const browser = await chromium.launch(process.env.CI ? {} : { channel: "msedge" });
  for (const kind of only ? [only] : ["tv", "phone"]) {
    const phone = kind === "phone", context = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1600, height: 850 }, deviceScaleFactor: phone ? 2.6 : 1, isMobile: phone, hasTouch: phone });
    await context.addInitScript(() => localStorage.setItem("game-options-v1", JSON.stringify({ speed: 2 })));
    const page = await context.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    let game = page;
    if (phone) {
      await page.goto(base + "vegas.html");
      await page.locator("#count").selectOption("4");
      await page.locator("#start").tap();
    } else {
      await page.route("**/frame.html", (r) => r.fulfill({ contentType: "text/html", body: '<body style="margin:0;overflow:hidden"><iframe src="vegas.html?tv=1" style="border:0;width:1054px;height:560px;transform:scale(1.518);transform-origin:0 0">' }));
      await page.goto(base + "frame.html");
      game = page.frames().find((f) => /vegas\.html/.test(f.url()));
      await game.waitForFunction(() => window.BoardTv?.begin);
      await game.evaluate(() => BoardTv.begin({ names: ["가", "나", "다", "라"], phones: 4, total: 4, level: "Medium" }));
    }
    await page.waitForTimeout(2500);
    const cdp = await context.newCDPSession(page), slow = Number(process.env.SLOW) || (phone ? 4 : 2);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
    await game.evaluate((tv) => {
      window.film = { on: "", gaps: {}, ways: [] };
      let last = 0;
      const look = (t) => { const f = window.film; if (f.on && last) { (f.gaps[f.on] ??= []).push(t - last); if (f.on === "carry") f.ways.at(-1).push(t - last); } last = f.on ? t : 0; requestAnimationFrame(look); };
      requestAnimationFrame(look);
      window.put = (face) => (tv ? BoardTv.act(game.turn, "p" + face) : (Vegas.place(game, face), changed()));
    }, !phone);
    if (folder) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.start"); }
    for (let n = 0; n < 4; n++) {
      await game.evaluate((n) => { game.turn = n % 4; game.phase = "roll"; game.roll = []; game.players[n % 4].left = 8; clearTimeout(timer); render(); clearTimeout(timer); }, n);
      await page.waitForTimeout(500);
      await game.evaluate(() => { film.on = "roll"; Vegas.roll(game); game.roll = [0, 0, 1, 1, 2, 3, 4, 5].map((v) => (v + game.turn) % 6); render(); });
      await game.waitForFunction(() => !rolling, null, { timeout: 15000 });
      await game.evaluate((n) => { film.on = ""; clearTimeout(timer); }, n);
      await page.waitForTimeout(300);
      // The choice is shown first; what counts is the way itself.
      await game.evaluate(() => {
        const was = VegasDice.carry;
        VegasDice.carry = (...a) => { film.on = "carry"; film.ways.push([]); const ms = was(...a); window.carried = performance.now() + ms; return ms; };
        put(game.roll[0]); window.undo = () => (VegasDice.carry = was);
      });
      await game.waitForFunction(() => window.carried && performance.now() > carried + 80, null, { timeout: 15000 });
      await game.evaluate(() => { film.on = ""; carried = 0; undo(); clearTimeout(timer); });
    }
    const counts = [[2, 2, 0, 1], [0, 0, 0, 0], [0, 3, 1, 0], [0, 1, 2, 4], [0, 0, 0, 0], [0, 0, 0, 0]], notes = [[7, 2], [5], [6], [5, 4, 1], [9], [6]];
    await game.evaluate(([counts, notes]) => {
      game.casinos.forEach((c, f) => { c.counts = counts[f].slice(); c.notes = notes[f].slice(); });
      game.players.forEach((p, i) => { p.left = i ? 0 : 2; });
      game.turn = 0; game.phase = "place"; game.roll = [3, 3]; render();
    }, [counts, notes]);
    await page.waitForTimeout(500);
    await game.waitForFunction(() => !rolling, null, { timeout: 15000 });
    await game.evaluate(() => put(3));
    await game.waitForFunction(() => VegasPay.busy, null, { timeout: 15000 });
    await game.evaluate(() => { film.on = "pay"; window.paid = performance.now(); });
    await game.waitForFunction(() => !VegasPay.busy, null, { timeout: 90000 });
    const r = await game.evaluate(() => { film.on = ""; return { gaps: film.gaps, ways: film.ways, pay: performance.now() - paid }; });
    if (folder) { fs.mkdirSync(folder, { recursive: true }); fs.writeFileSync(folder + "/" + kind + ".cpuprofile", JSON.stringify((await cdp.send("Profiler.stop")).profile)); }
    for (const [name, g] of Object.entries(r.gaps)) {
      const time = g.reduce((a, b) => a + b, 0);
      console.log(kind, name, "fps " + ((1000 * g.length) / time).toFixed(1), "worst " + Math.round(Math.max(...g)), "over25 " + g.filter((x) => x > 25).length + "/" + g.length, name === "carry" ? "way " + r.ways.map((w) => { let even = 0, i = 0; while (i < w.length && even < 3) even = w[i++] < 24 ? even + 1 : 0; return Math.round(Math.max(...w.slice(i))) + " (stood " + Math.round(w.slice(0, i).reduce((a, b) => a + b, 0)) + ")"; }).join(", ") : "");
    }
    console.log(kind, "settlement " + (r.pay / 1000).toFixed(1) + " s, errors " + errors.length, errors.slice(0, 2).join(" | "));
    await context.close();
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
