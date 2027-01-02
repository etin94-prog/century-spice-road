// The window of options on the ordinary Catan page: speed of the cards, music, sounds, pace of the game and the pieces.
// GAME_URL=http://127.0.0.1:8097/ node qa/catan-options.cjs [folder for pictures]
const { chromium } = require("playwright"), assert = require("node:assert/strict"), path = require("node:path");
(async () => {
  const browser = await chromium.launch({ channel: process.env.QA_CHANNEL || undefined }), base = process.env.GAME_URL || "http://127.0.0.1:8080/";
  const run = async (width, height, was) => {
    const phone = Math.min(width, height) < 700, context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone }), page = await context.newPage(), errors = [], label = width + "×" + height;
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript((was) => {
      if (was && !localStorage.getItem("catan-options")) localStorage.setItem("board-bgm:catan.html", was);
      // Every volume the page makes, and every track it starts.
      window.gains = []; window.tracks = [];
      const gain = AudioContext.prototype.createGain; AudioContext.prototype.createGain = function () { const g = gain.call(this); gains.push(g); return g; };
      const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { tracks.push(this); return play.call(this); };
    }, was);
    await page.goto(base + "catan.html?mode=classic");
    await page.locator("#config .primary").click();
    const open = async () => { await page.locator("#optionsKey").click(); await page.locator(".optDialog[open]").waitFor(); }, close = () => page.locator(".optDialog > .primary").click();
    // A small screen shows one page of the window at a time: everything on it is in sight without scrolling.
    const tab = async (i) => {
      const b = page.locator(".optTabs button").nth(i);
      if (!(await b.isVisible())) return;
      await b.click();
      const low = await page.evaluate(() => { const end = document.querySelector(".optDialog > .primary").getBoundingClientRect().top; return [...document.querySelectorAll(".optColumn.on .optRow, .optColumn.on .lookCard")].filter((e) => e.getBoundingClientRect().bottom > end + 1).map((e) => e.textContent.slice(0, 20)); });
      assert.deepEqual(low, [], label + ": hidden below on page " + i);
      if (process.argv[2]) await page.screenshot({ path: path.join(process.argv[2], "options-" + width + "-" + i + ".png") });
    };
    const slide = (name, v) => page.locator('.optDialog [name="' + name + '"]').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); }, v);
    const level = () => page.evaluate(() => ({ ...CatanOptions.level, effects2: CatanOptions.effects }));
    await open();
    for (const i of [1, 2, 0]) await tab(i);
    if (was === "off") {
      assert.deepEqual(await level(), { music: 0, effects: 0, effects2: 0 }, label + ": who had it off keeps it off");
      assert.equal(await page.evaluate(() => tracks.length), 0);
      await slide("music", 50); await slide("effects", 50);
    }
    assert.deepEqual(await level(), { music: 50, effects: 50, effects2: 1 });
    // All of it can be read and reached: nothing is wider than the window, and the last key comes into sight.
    assert(await page.locator(".optDialog").evaluate((d) => d.scrollWidth <= d.clientWidth + 1 && d.getBoundingClientRect().left >= 0 && d.getBoundingClientRect().right <= innerWidth), label);
    assert(await page.locator(".optDialog > .primary").evaluate((b) => { const r = b.getBoundingClientRect(); return r.bottom <= innerHeight && b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), label + ": the way out is always in sight");
    if (process.argv[2]) await page.screenshot({ path: path.join(process.argv[2], "options-" + width + ".png") });
    // Seven steps of speed; the usual one is a step quicker than the cards were at first.
    const steps = page.locator(".optSteps button");
    assert.equal(await steps.count(), 7);
    assert.equal(await page.locator('.optSteps [aria-pressed="true"]').textContent(), "4");
    const lasts = [];
    for (const i of [0, 3, 6]) {
      await steps.nth(i).click();
      lasts.push(await page.evaluate(() => { const ms = CatanShow.showcase([{ from: -1, to: 0, title: "+1장", cards: [{ r: 0 }] }], 0); CatanShow.end(); return ms; }));
    }
    assert(lasts[0] > lasts[1] * 1.8 && lasts[1] > lasts[2] * 1.8, label + " " + lasts);
    // The music follows its slider, and nothing else does.
    await close();
    await page.waitForFunction(() => tracks.length > 0);
    const music = () => page.evaluate(() => +gains[0].gain.value.toFixed(3));
    assert.equal(await music(), .22);
    await open(); await slide("music", 100); assert.equal(await music(), .44);
    await slide("music", 0); assert.equal(await music(), 0); assert.equal(await page.evaluate(() => tracks[0].paused), true);
    assert.equal((await level()).effects, 50);
    await slide("effects", 100); assert.equal((await level()).effects2, 2);
    await page.evaluate(() => CatanLook.sound("give")); // its volume is the one that was set
    assert(await page.evaluate(() => gains.some((g) => g.gain.value === 2)), label);
    await slide("effects", 0);
    const made = await page.evaluate(() => gains.length);
    await page.evaluate(() => { CatanLook.sound("give"); CatanLook.sound("robber"); dispatchEvent(new CustomEvent("island-piece", { detail: "village" })); });
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => gains.length), made, label + ": silent");
    await slide("effects", 30); await slide("music", 70);
    await tab(2);
    await page.locator('.optDialog [data-look="now"]').click();
    assert.match(await page.evaluate(() => CatanLook.file("village-0")), /art\/catan\//);
    await tab(1);
    await page.locator('.optDialog [name="life"]').setChecked(false);
    assert.equal(await page.locator(".tvLife > *").count(), 0);
    await tab(0);
    await page.locator('.optDialog select[name="gameSpeed"]').selectOption("3");
    assert.equal(await page.evaluate(() => GameSpeed.factor), 3);
    // The map: the discs under the numbers are solid while the first places are chosen and let the land through afterwards;
    // the names of the lands are only there when somebody wants them; the slant is in this window too.
    const disc = () => page.evaluate(() => [".rel-disc", ".rel-digit"].map((q) => +getComputedStyle(document.querySelector("#board " + q)).opacity)), names = () => page.evaluate(() => [...document.querySelectorAll("#board .rel-ribbon")].filter((e) => getComputedStyle(e).display !== "none").length);
    const phase = (to) => page.evaluate((to) => { const was = state.phase; state.phase = to; render(); return was; }, to), first = await phase("setupVillage");
    assert.deepEqual(await disc(), [1, 1]);
    await phase("turn"); assert.deepEqual(await disc(), [.5, .85]); assert.equal(await names(), 0);
    await slide("clear", 100); assert.deepEqual(await disc(), [0, .7]);
    await slide("clear", 30);
    await tab(1);
    await page.locator('.optDialog [name="names"]').setChecked(true); assert.equal(await names(), 19);
    await page.locator('.optDialog [name="flat"]').setChecked(true); assert.equal(await page.locator("#board .angledMap").count(), 0);
    await phase(first);
    // A harbour: two bridges that leave its corners and end at a ship off the shore; who built there sees it on the bridge.
    const ports = await page.evaluate(() => { const was = state.nodes.map((v) => v.owner), n = state.edges.find((e) => e.port != null).a; state.nodes[n].owner = 0; render(); const out = [document.querySelectorAll(".rel-pier").length, state.edges.filter((e) => e.port != null).length, document.querySelectorAll(".rel-pier[data-own]").length]; state.nodes.forEach((v, i) => { v.owner = was[i]; }); render(); return [...out, was.filter((o, i) => o >= 0 && state.nodes[i].port != null).length]; });
    assert.equal(await page.locator("#board .rel-quay").count(), ports[1]); // one piece of coloured water for the two bridges of one harbour
    assert.equal(ports[0], ports[1] * 2); assert.equal(ports[2], ports[3] + 1);
    // Everything is still so the next time.
    await page.reload(); await page.locator("#resume").click(); await open();
    assert.deepEqual(await page.evaluate(() => [CatanOptions.level.music, CatanOptions.level.effects, CatanShow.showPace(), CatanLife.on, GameSpeed.factor]), [70, 30, .34, false, 3]);
    assert.deepEqual(await page.evaluate(() => [angled, CatanOptions.table.clear, CatanOptions.table.names, mapAngle.getAttribute('aria-pressed')]), [false, 30, true, "false"]);
    await close();
    assert.deepEqual(errors, [], label);
    await context.close();
    console.log("ok " + label);
  };
  const all = [[800, 369], [390, 844, "off"], [1280, 800], [667, 375]].filter(([w]) => !process.env.ONLY || process.env.ONLY.split(",").includes(String(w)));
  try { for (const a of all) await run(...a); } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
