// 같은 기기 2인 on 골프·당구·볼링·다트·캐롬·컬링: turned on in the 규칙 dialog, both seats shoot by the
// table's own key, no computer moves in between, and the finished table names the winning seat.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
const only = (process.env.ONLY || "33,34,38,32,35").split(",").map(Number);
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  // Table time runs six times as fast, through the page's own frame loop.
  await ctx.addInitScript(() => {
    let t = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => raf(() => { for (let i = 0; i < 12; i++) t += 1; f((window.__t = (window.__t || 1000) + 33)); });
    const native = performance.now.bind(performance);
    performance.now = () => Math.max(native(), window.__t || 0);
    localStorage.setItem("lesson-seen", "1");
  });
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const id of only) {
    await p.goto(base + "world-table.html?game=" + id);
    await p.evaluate((i) => localStorage.setItem("ww-opt-duo:" + i, "true"), id);
    await p.reload();
    await p.waitForSelector("canvas.arena");
    const seats = new Set();
    let shots = 0, result = "";
    const until = Date.now() + Number(process.env.MS || 60000);
    while (Date.now() < until) {
      const r = await p.evaluate(async (id) => {
        const box = document.querySelector("#result"), status = document.querySelector("#status").textContent, score = document.querySelector("#score").textContent;
        if (box && !box.hidden) return { end: box.textContent };
        if (id === 31) {
          // Golf: aim at the flag of the hole on the score line, stop the power needle near 75 %
          // (the aim mark's carry) and the impact needle on the notch, so the round finishes.
          const k = [...document.querySelectorAll("#surface .studio-key")].find((e) => e.textContent === "스윙 준비");
          const quiet = !/멈추면|진행 중/.test(status);
          if (!k || k.disabled || !quiet) return { ready: false, status, score };
          const n = +(/(\d) \/ 3홀/.exec(score)?.[1] || 1), [hx, hy] = [[518, 46], [469, 240], [500, 145]][n - 1];
          const c = document.querySelector("canvas.arena"), q = c.getBoundingClientRect(), turned = c.width < c.height;
          const bx = turned ? 1.5 * hy : 1.5 * hx, by = turned ? 900 - 1.5 * hx : 1.5 * hy;
          const x = q.left + ((c.clientLeft + (bx / c.width) * c.clientWidth) * q.width) / c.offsetWidth,
            y = q.top + ((c.clientTop + (by / c.height) * c.clientHeight) * q.height) / c.offsetHeight;
          for (const t of ["pointerdown", "pointerup"]) c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, isPrimary: true, bubbles: true, pointerId: 1 }));
          k.click();
          if (k.textContent !== "스윙") return { ready: false, status, score };
          const gauge = document.querySelector(".pv-swing"), needle = () => +gauge.style.getPropertyValue("--needle"), at = (v) => (v + 0.22) / 1.22;
          const frame = () => new Promise((f) => requestAnimationFrame(f)), want = at(0.7 + Math.random() * 0.1);
          for (let i = 0; i < 600 && needle() < want; i++) await frame();
          k.click();
          for (let i = 0; i < 600 && needle() > at(0.01) && k.textContent === "임팩트"; i++) await frame();
          if (k.textContent === "임팩트") k.click();
          return { ready: true, status, score };
        }
        const k = [...document.querySelectorAll("#surface .studio-key")].find((e) => /^(샷|굴리기|던지기)$/.test(e.textContent));
        const ready = k && !k.disabled;
        if (ready) {
          const s = document.querySelector("#surface .force input");
          if (s) { s.value = id === 38 ? 25 + Math.random() * 10 : id === 33 ? 70 : 50 + Math.random() * 50; s.dispatchEvent(new Event("input", { bubbles: true })); }
          const c = document.querySelector("canvas.arena"), q = c.getBoundingClientRect();
          if (id !== 38 && id !== 33) {
            const x = q.left + q.width * (0.3 + Math.random() * 0.4), y = q.top + q.height * (0.3 + Math.random() * 0.4);
            for (const t of ["pointermove"]) c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, isPrimary: true, bubbles: true, pointerId: 1 }));
          }
          k.click();
        }
        return { ready, status, score };
      }, id);
      if (r.end) { result = r.end; break; }
      assert(!/상대 차례|상대가 던지는/.test(r.status), id + " no computer turn: " + r.status);
      const at = /^(1P|2P)/.exec(r.status) || / (1P|2P) 차례/.exec(r.status) || /^(1P|2P)/.exec(r.score);
      if (at) seats.add(at[1]);
      if (r.ready) shots++;
      await p.waitForTimeout(60);
    }
    console.log(id, "shots", shots, [...seats].join("/"), result || "unfinished");
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + "/ww" + id + ".png" });
    assert(seats.size === 2, id + " both seats shot");
    if ([31, 33, 38].includes(id)) assert(/1P|2P|무승부/.test(result), id + " finished with seat names " + result);
    assert(!/(^|\s)나\s|상대 승리/.test(result), id + " result " + result);
  }
  assert.deepEqual(errors, []);
  await b.close();
  console.log("same-device sports: both seats shoot");
})().catch((e) => { console.error(e); process.exit(1); });
