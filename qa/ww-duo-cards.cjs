// 같은 기기 2인 on the hidden-hand tables of the first 51 (card games, hanafuda, dominoes, hit and
// blow): a curtain covers the table each time the device changes hands, both seats play by taps,
// no computer turn comes in between, and the finished table names a seat (1P / 2P) as winner.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
const only = (process.env.ONLY || "21").split(",").map(Number);
// Hidden-hand tables hand the device over behind a curtain; open tables (27 Matching, 28 War,
// 29 Takoyaki) and the face-to-face Speed table (26) never show one.
const secret = new Set((process.env.SECRET || "5,11,19,21,24,25,30").split(",").map(Number));
// VS_AI=1: the same random taps against the computer, to see the single-player table still finishes.
const vsAI = !!process.env.VS_AI;
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  await ctx.addInitScript(() => localStorage.setItem("lesson-seen", "1"));
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const id of only) {
    await p.goto(base + "world-table.html?game=" + id);
    await p.evaluate(([i, v]) => { localStorage.setItem("ww-opt-duo:" + i, String(!v)); localStorage.removeItem("ww-save-v1:" + i); }, [id, vsAI]);
    await p.reload();
    await p.waitForSelector("#surface .piece, .duo-curtain");
    const seen = new Set();
    let curtains = 0, taps = 0, result = "", lastCurtain = "", faceToFace = 0;
    const until = Date.now() + Number(process.env.MS || 120000);
    while (Date.now() < until) {
      const r = await p.evaluate(() => {
        const box = document.querySelector("#result");
        if (box && !box.hidden) return { end: box.textContent };
        const status = document.querySelector("#status").textContent;
        const cover = document.querySelector(".duo-curtain");
        if (cover) {
          const who = cover.querySelector("b").textContent;
          // Nothing of the table may be tappable behind the curtain.
          const inert = document.querySelector("#surface").inert;
          cover.querySelector(".duo-ready").click();
          return { curtain: who, inert, status };
        }
        const pick = (list) => list[Math.floor(Math.random() * list.length)];
        const live = [...document.querySelectorAll("#surface button.piece:not(:disabled)")].filter((e) => !e.closest(".ai-tray, .card-opts, .ww-optrow"));
        const good = live.filter((e) => e.matches(".movable, .primary, .legal, .target"));
        const el = good.length ? pick(good) : pick(live);
        // Speed at one device: 2P's turned hand at the top and 1P's below, both live at once.
        const top = document.querySelector("#surface .speed-rival");
        const both = !!top && getComputedStyle(top).transform !== "none" &&
          good.some((e) => e.closest(".speed-rival")) && good.some((e) => !e.closest(".speed-rival"));
        if (!el) return { idle: true, status };
        el.click();
        return { tap: el.textContent.slice(0, 12), status, both };
      });
      if (r.end) { result = r.end; break; }
      if (!vsAI) assert(!/AI|상대|(^|\s)나\s|내 /.test(r.status || ""), id + " no computer turn: " + r.status);
      if (r.both) faceToFace++;
      if (r.curtain) {
        assert(r.inert, id + " table inert behind the curtain");
        assert.notEqual(r.curtain, lastCurtain, id + " curtain alternates");
        lastCurtain = r.curtain; curtains++; seen.add(r.curtain);
      }
      if (r.tap) taps++;
      await p.waitForTimeout(r.idle ? 300 : 40);
    }
    console.log(id, vsAI ? "vs-AI" : "duo", "curtains", curtains, "taps", taps, [...seen].join("/"), id === 26 ? "both-hands-live " + faceToFace : "", result || "unfinished");
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + "/duo" + id + ".png" });
    if (vsAI) {
      assert.equal(curtains, 0, id + " no curtain against the computer");
      assert(result, id + " finished against the computer");
      continue;
    }
    if (secret.has(id)) assert(seen.size === 2, id + " both seats behind the curtain");
    else assert.equal(curtains, 0, id + " open table: no curtain");
    if (id === 26) assert(faceToFace > 0, id + " both hands tappable at once");
    assert(/1P|2P|무승부|교착|종료/.test(result), id + " finished: " + result);
    assert(!/(^|\s)나\s|AI/.test(result), id + " result " + result);
  }
  assert.deepEqual(errors, []);
  await b.close();
  console.log(vsAI ? "against the computer: finished" : "same-device: curtain on hidden hands only, both seats, finished");
})().catch((e) => { console.error(e); process.exit(1); });
