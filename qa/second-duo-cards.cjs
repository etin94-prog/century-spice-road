// 같은 기기 2인 on the hidden-hand tables 3-14: a curtain before each seat, the seat sees only its
// own cards, a reload closes the curtain again, and every match is played to its end by taps.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (let id = 3; id <= 14; id++) {
    await p.goto(base + "second.html?game=" + id);
    await p.locator("#rules").tap();
    await p.waitForTimeout(50);
    await Promise.all([p.waitForNavigation(), p.locator("#rival").selectOption("1")]);
    const read = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k))?.state, "second-table-v1-" + id + "-duo");
    const curtains = new Set();
    let reloaded = false, ended = false, total = 0;
    for (let n = 0; n < 900 && !ended; n++) {
      const s = await read();
      if (s && id >= 3 && id <= 8 && id !== 5 && id !== 6) assert.equal(s.score[0] + s.score[1], 20, id + " chips stay 20");
      if (s?.pair?.veil) {
        curtains.add(s.turn);
        assert.equal(await p.locator("#surface .playing, #moves .hand-card").count(), 0, id + " curtain hides everything");
        assert((await p.locator("#moves").textContent()).includes(s.turn ? "2P" : "1P"), id + " curtain names seat");
        if (process.env.SHOTS && n < 12) await p.screenshot({ path: process.env.SHOTS + "/duo" + id + "-veil.png" });
      } else if (s?.phase === "choose") {
        const names = await p.evaluate(() => [...document.querySelectorAll("#surface .playing")].map((e) => [e.querySelector("small").textContent, e.querySelector("strong").textContent]));
        if (process.env.SHOTS && n < 12) await p.screenshot({ path: process.env.SHOTS + "/duo" + id + "-seat.png" });
        const at = (name) => names.find(([k]) => k === name)?.[1];
        if (id === 3) { assert.equal(at("내 이마"), "?"); assert.equal(at("상대 이마"), String(s.cards[1 - s.turn])); }
        if (id === 7) { assert.equal(at("내 숫자"), String(s.cards[s.turn])); assert.equal(at("상대 숫자"), "?"); }
        if (id === 8) { assert.equal(at("내 패 A"), String(s.cards[s.turn])); assert.equal(at("상대 패 A"), "?"); }
        if (id === 4) { assert.equal(at("내 뒷면"), String(s.cards[s.turn + 2])); assert.equal(at("상대 뒷면"), "?"); }
        if (id === 6) assert.equal(at("상대 비공개"), "?");
        if (id === 10) assert(!names.some(([k, v]) => k === "상대 입찰" && v !== "?"));
        if (!reloaded && s.turn === s.pair.order[1]) {
          reloaded = true;
          await p.reload();
          const c = await p.evaluate(() => document.querySelector("#surface").className);
          assert(c.includes("curtain"), id + " reload closes the curtain");
          continue;
        }
      }
      ended = Boolean(s?.end);
      if (ended) break;
      const before = JSON.stringify(s);
      const got = await p.evaluate((n) => {
        const keys = [...document.querySelectorAll("#moves button:not([hidden]), .bet-rail button, .pick-pop button, #surface button.playing")].filter((e) => !e.disabled);
        const ok = keys.find((e) => /수식 확정/.test(e.textContent)) || (n % 9 === 8 ? keys.find((e) => /되돌리기|다시 배열/.test(e.textContent)) : null);
        const list = keys.filter((e) => !/되돌리기|취소/.test(e.textContent));
        const el = ok || list[(n * 5 + 1) % list.length] || keys[0];
        if (!el) return "";
        const r = el.getBoundingClientRect();
        el.click();
        if (el.isConnected && el.classList.contains("lifted")) el.click();
        return el.textContent || "?" + r.width;
      }, n);
      assert(got, id + " has a key: " + before);
      total++;
      await p.waitForTimeout(8);
    }
    assert(ended, id + " ended");
    assert(curtains.size === 2, id + " both curtains");
    const s = await read(), all = await p.locator("main").innerText();
    assert(s.end === "무승부" ? all.includes("무승부") : all.includes((s.end === "승리" ? "1P" : "2P") + " 승리"), id + " winner named");
    const ledger = await p.locator("#ledger").evaluate((e) => e.textContent);
    assert(!/상대|나 \d|내 /.test(ledger), id + " ledger " + ledger);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), id + " no overflow");
    console.log(id, "ended in", total, "presses", s.score.join(":"));
  }
  assert.deepEqual(errors, []);
  await b.close();
  console.log("12 hidden-hand tables played to the end behind the curtain");
})().catch((e) => { console.error(e); process.exit(1); });
