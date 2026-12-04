// 같은 기기 2인 on the face-to-face action tables: two fingers at once, one on each half of the
// field, steer the two sides; no computer side moves; the finished table names 1P or 2P.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
const only = (process.env.ONLY || "41,37,36,39,42,44,45,40,43,46").split(",").map(Number);
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  await ctx.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => raf(() => f((window.__t = (window.__t || 1000) + 33)));
    const native = performance.now.bind(performance);
    performance.now = () => Math.max(native(), window.__t || 0);
    localStorage.setItem("lesson-seen", "1");
  });
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y], i) => ({ x, y, id: i + 1 })) });
  for (const id of only) {
    await p.goto(base + "world-table.html?game=" + id);
    await p.evaluate((i) => localStorage.setItem("ww-opt-duo:" + i, "true"), id);
    await p.reload();
    await p.waitForSelector("canvas.arena");
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const q = document.querySelector("canvas.arena").getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; });
    const keys = await p.evaluate(() => [...document.querySelectorAll("#surface .studio-key")].filter((k) => !k.hidden).map((k) => k.textContent));
    // Portrait: the field is turned, 1P's half at the bottom, 2P's at the top.
    const one = (u, v) => [r.x + r.w * u, r.y + r.h * (0.55 + 0.4 * v)], two = (u, v) => [r.x + r.w * u, r.y + r.h * (0.05 + 0.4 * v)];
    let result = "", t = 0, scores = new Set(), relayed = "";
    if (id !== 40) await touch("touchStart", [one(0.5, 0.5), two(0.5, 0.5)]);
    const until = Date.now() + Number(process.env.MS || 150000);
    while (Date.now() < until) {
      t += 1;
      if (id !== 40) await touch("touchMove", [one(0.5 + 0.4 * Math.sin(t * 0.7), 0.5 + 0.45 * Math.sin(t * 0.31)), two(0.5 + 0.4 * Math.cos(t * 0.53), 0.5 + 0.45 * Math.cos(t * 0.23))]);
      if (id !== 40 && t % (id === 39 ? 2 + (t % 7 === 0 ? 9 : 0) : 8) === 0) {
        // a short tap by both hands where the fingers are (tennis swings and serves)
        const here = [one(0.5 + 0.4 * Math.sin(t * 0.7), 0.5 + 0.45 * Math.sin(t * 0.31)), two(0.5 + 0.4 * Math.cos(t * 0.53), 0.5 + 0.45 * Math.cos(t * 0.23))];
        await touch("touchEnd", []);
        await touch("touchStart", here);
      }
      if (id !== 40 && t % 25 === 0) {
        // short taps (football kicks) by both hands
        await touch("touchEnd", []);
        await touch("touchStart", [one(0.3 + Math.random() * 0.4, 0.5), two(0.3 + Math.random() * 0.4, 0.5)]);
      }
      if (id === 40)
        // baseball: the side in the field throws as soon as the pitch keys are live
        await p.evaluate(() => {
          const keys = [...document.querySelectorAll("#surface .studio-key")].filter((k) => !k.hidden && !k.disabled && /직구|느린 공|슬라이더|커브/.test(k.textContent));
          if (keys.length) keys[Math.floor(Math.random() * keys.length)].click();
          else if (Math.random() < 0.3) [...document.querySelectorAll("#surface .studio-key")].find((k) => k.textContent === "스윙")?.click();
        });
      if ([44, 45].includes(id) && t % 6 === 0) {
        // tanks: a short tap by each hand fires at the nearest rival tank
        const here = [one(0.5 + 0.4 * Math.sin(t * 0.7), 0.5 + 0.45 * Math.sin(t * 0.31)), two(0.5 + 0.4 * Math.cos(t * 0.53), 0.5 + 0.45 * Math.cos(t * 0.23))];
        await touch("touchEnd", []);
        await touch("touchStart", here);
        await touch("touchEnd", []);
        await touch("touchStart", here);
      }
      if (t % 5 === 0 && id !== 40)
        // the table's own keys (baseball pitches and swings, the slot car throttle), pressed at random
        await p.evaluate(() => {
          const keys = [...document.querySelectorAll("#surface .studio-key")].filter((k) => !k.hidden && !k.disabled && !k.classList.contains("replay"));
          if (keys.length && Math.random() < 0.6) keys[Math.floor(Math.random() * keys.length)].click();
        });
      if (t % 10 === 0) {
        const s = await p.evaluate(() => ({ score: document.querySelector("#score").textContent, status: document.querySelector("#status").textContent, over: document.querySelector("#surface").classList.contains("is-over") }));
        // score attack tables: 1P's round ends, 2P starts from the replay key
        if (s.over && /이제 2P 차례/.test(s.status)) {
          relayed = s.status;
          await touch("touchEnd", []);
          await p.evaluate(() => document.querySelector("#surface .studio-key.replay").click());
          await p.waitForSelector("canvas.arena");
          await p.waitForTimeout(400);
          await touch("touchStart", [one(0.5, 0.5), two(0.5, 0.5)]);
          continue;
        }
        if (process.env.DEBUG && s.score.slice(0, 4) !== (globalThis.__inn || "")) { globalThis.__inn = s.score.slice(0, 4); console.log("  t", t, s.score, "|", s.status, s.over); }
        if (/1P|듀스/.test(s.score)) scores.add(s.score.replace(/^.*?·\s(?=1P)/, ""));
        assert(!/나 |상대/.test(s.score), id + " duo names: " + s.score);
        if (s.over) { result = s.status; break; }
      }
      await p.waitForTimeout(id === 40 ? 140 : 20);
    }
    if (id !== 40) await touch("touchEnd", []);
    const last = [...scores].pop();
    if (process.env.DEBUG) console.log(await p.evaluate(() => document.querySelector("#status").textContent + " | " + document.querySelector("#score").textContent));
    console.log(id, "keys", keys.join("/"), "moves", t, "score", last, "result", result || "unfinished");
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + "/arcade" + id + ".png" });
    if ([43, 46].includes(id)) {
      assert(relayed, id + " 1P round handed over to 2P");
      assert(/^(1P|2P) 승리|^무승부/.test(result), id + " relay result: " + result);
      console.log(id, "relay", relayed, "→", result);
      continue;
    }
    const named = [...scores].filter((x) => /1P .*2P/.test(x));
    assert(named.length, id + " score names both seats");
    assert([...scores].some((x) => /1P \d*[1-9]|2P \d*[1-9]|1P (AD|15|30|40)|2P (AD|15|30|40)|듀스|[2-3]회|[12]아웃/.test(x)), id + " points were scored: " + last);
    assert(!result || /^(1P|2P) |무승부/.test(result), id + " result names a seat: " + result);
  }
  assert.deepEqual(errors, []);
  await b.close();
  console.log("same-device action tables: both halves steered");
})().catch((e) => { console.error(e); process.exit(1); });
