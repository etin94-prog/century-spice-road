// GoStop played by touch, at its own table: a pulled card shows an arrow and plays what the arrow points at, a tap plays
// a card with one possible place at once, two piles are chosen on the field, and pulling back plays nothing. Three
// players sit below, right and across. Real pointer input at five screen shapes; pictures with GS_SHOTS=<folder>.
const { chromium } = require("playwright"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const root = path.join(__dirname, "../dist"), types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", webp: "image/webp" };
const server = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(new URL(q.url, "http://x").pathname)), (e, d) => (e ? r.writeHead(404).end() : r.writeHead(200, { "Content-Type": types[q.url.split("?")[0].split(".").at(-1)] || "application/octet-stream" }).end(d))));
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const base = "http://127.0.0.1:" + server.address().port + "/gostop.html", browser = await chromium.launch({ channel: process.env.QA_CHANNEL || "chrome" });
  const run = async ([width, height, n, turned]) => {
    const p = await (await browser.newContext({ viewport: { width, height } })).newPage(), errors = [], tag = width + "x" + height + "-" + n + (turned ? "-turned" : "");
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(9000);
    await p.goto(base);
    // My turn with one card for an empty place, one with a single pile and one with two piles, and nothing to ask about.
    const load = (want) => p.evaluate(async ([n, want, turned]) => {
      const { start, play, ai, month, choices } = await import("./gostop-engine.mjs?v=eight-rooms-1");
      for (let seed = 1; seed < 4000; seed++) {
        let g = start(seed, n);
        for (let k = 0; k < 60 && g.phase !== "end"; k++) {
          if (!g.turn && g.phase === "play") {
            const opts = choices(g), of = (c) => opts.filter((a) => a.startsWith(c + ":")), plain = (c) => month(c) && of(c).every((a) => !a.split(":")[2]);
            const c = g.players[0].hand.find((c) => plain(c) && (want === "two" ? of(c).length === 2 && of(c).every((a) => g.board[a.split(":")[1]].length) : want === "one" ? of(c).length === 1 : of(c).length > 2));
            if (c !== undefined && g.players.every((q) => q.won.length > 3)) {
              g.level = "Medium"; g.roundId = "drag" + seed;
              localStorage["gostop.solo.v1"] = JSON.stringify(g); localStorage.gsWide = turned ? "1" : "0";
              return { c, slots: of(c).map((a) => +a.split(":")[1]) };
            }
          }
          g = play(g, ai(g, "Medium"));
        }
      }
    }, [n, want, turned]);
    const open = async (want) => { const x = await load(want); assert(x, want + " position"); await p.reload(); await p.click("[data-act=resume]"); await p.waitForFunction(() => [...document.images].every((i) => i.complete)); return x; };
    const mid = async (q) => p.locator(q).evaluate((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    const held = (c) => p.evaluate((c) => JSON.parse(localStorage["gostop.solo.v1"]).players[0].hand.includes(c), c);
    const left = (c) => p.waitForFunction((c) => !JSON.parse(localStorage["gostop.solo.v1"]).players[0].hand.includes(c), c);
    // Pull the card a share of the way to a slot.
    const pull = async (c, slot, share) => { const a = await mid('[data-act="card' + c + '"]'), b = await mid('[data-act="slot' + slot + '"]'); await p.mouse.move(...a); await p.mouse.down(); for (const t of [0.1, 0.5, 1]) await p.mouse.move(a[0] + (b[0] - a[0]) * share * t, a[1] + (b[1] - a[1]) * share * t); await p.waitForTimeout(60); return a; };
    const arrow = () => p.evaluate(() => [...document.querySelectorAll(".hwatuArrow path")].at(-1)?.getAttribute("d") || "");
    const aimed = () => p.evaluate(() => document.querySelector(".aimed")?.dataset.act || "");

    let x = await open("two");
    if (n === 3) {
      const box = async (q) => p.locator(q).evaluate((e, turned) => { const r = e.getBoundingClientRect(); return turned ? { x: r.y + r.height / 2, y: innerWidth - r.x - r.width / 2 } : { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, !!turned);
      const [field, me, right, across] = [await box("#arena"), await box(".at0"), await box(".at1"), await box(".at2")];
      assert(across.y < field.y && field.y < me.y && right.x > field.x + 50, "seats below, right and across " + JSON.stringify([field, me, right, across]));
    }
    for (const slot of x.slots) {
      await pull(x.c, slot, 0.8);
      assert.equal(await aimed(), "slot" + slot, "the arrow follows the finger");
      assert.match(await arrow(), /^M.*Q/);
      if (process.env.GS_SHOTS && slot === x.slots[0]) await p.screenshot({ path: path.join(process.env.GS_SHOTS, "drag-" + tag + ".png") });
      // Back into the hand: no arrow, nothing played.
      const home = await mid('[data-act="card' + x.c + '"]');
      await p.mouse.move(...home); await p.waitForTimeout(40);
      assert.equal(await arrow(), "");
      await p.mouse.up();
      await p.waitForTimeout(90);
      assert(await held(x.c), "pulled back");
      assert.equal(await p.locator(".hwatuGhost,.hwatuArrow,.aimed,.aimable").count(), 0);
    }
    await pull(x.c, x.slots[1], 0.8); await p.mouse.up();
    await left(x.c);
    // The pile under the arrow was taken, or grew: the other one is still there with its card.
    x = await open("two");
    const before = await p.evaluate(() => JSON.parse(localStorage["gostop.solo.v1"]).board);
    await p.click('[data-act="card' + x.c + '"]');
    assert.equal(await p.locator("#field .target").count(), 2);
    assert.equal(await p.locator("#actions button").count(), 0, "no question beside the field");
    await p.click('[data-act="slot' + x.slots[0] + '"]');
    await left(x.c);
    const after = await p.evaluate(() => JSON.parse(localStorage["gostop.solo.v1"]));
    if (after.phase === "pick") assert.deepEqual(after.board[x.slots[1]], before[x.slots[1]]);
    for (const want of ["one", "none"]) {
      x = await open(want);
      await p.click('[data-act="card' + x.c + '"]');
      await left(x.c);
      x = await open(want);
      await pull(x.c, x.slots[0], 0.55);
      assert(await aimed(), want + ": arrow");
      await p.mouse.up();
      await left(x.c);
    }
    assert.deepEqual(errors, []);
    console.log(tag, "OK");
  };
  const shapes = [[390, 844, 2], [390, 844, 3], [844, 390, 3], [390, 844, 3, true], [1280, 800, 3]], results = await Promise.allSettled(shapes.map(run));
  results.forEach((r, i) => { if (r.status === "rejected") { console.error(shapes[i].join(" "), r.reason); process.exitCode = 1; } });
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
