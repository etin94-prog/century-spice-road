// Every table opens its lesson on a phone. Salon lessons are played through by tapping the asked
// move; the coach is walked to its end, its try-it step answers a real tap, and nothing stays behind.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const base = process.env.GAME_URL || "http://127.0.0.1:8088/";
const shots = process.env.LESSON_SHOTS;
const salon = "azul lost stop lucky six santorini sale thanks schotten coloretto quarto society lama red worms thegame quixo gobble inca set go".split(" ");
const nums = (n, skip = []) => Array.from({ length: n }, (_, i) => i + 1).filter((i) => !skip.includes(i));
const coach = [
  ...nums(51, [22, 23]).map((i) => ["ww-" + i, "world-table.html?game=" + i, "#guide"]),
  ...nums(51).map((i) => ["second-" + i, "second.html?game=" + i, "#rules"]),
  ["blackjack", "blackjack.html", "#rules"],
  ["poker", "card-table.html?game=poker", "#guide"],
  ["hula", "card-table.html?game=hula", "#guide"],
  ["tichu", "tichu.html", "#guide"],
  ["vegas", "vegas.html", "#guide"],
  ["spice", "spice.html", "#guide"],
  ...["base", "cities", "posts", "orient", "forts"].map((m) => ["splendor-" + m, "splendor.html?mode=" + m, "#guide"]),
  ...["classic", "friendly", "ports", "sea", "knights"].map((m) => ["catan-" + m, "catan.html?mode=" + m, null]),
  ["expedition-2", "expedition.html?edition=2", "#guide"],
  ["expedition-3", "expedition.html?edition=3", "#guide"],
  ...["12", "13", "123"].map((m) => ["combo-" + m, "expedition.html?combo=" + m, "#guide"]),
];
const only = process.env.ONLY && new RegExp(process.env.ONLY);
(async () => {
  const browser = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const bad = [];
  const silent = [];
  // Play like a newcomer: press what can be pressed, then drag, until the coach says it saw it.
  const tryIt = async (p) => {
    const seen = async () => (await p.locator(".lesson-say").textContent()).startsWith("좋아요");
    const pressed = {};
    for (let n = 0; n < 24; n++) {
      if (await seen()) return true;
      if (!(await p.locator("dialog[open]").count())) await p.evaluate((n) => (n % 4 === 3 ? scrollTo(0, 0) : document.querySelector("[data-lesson-target]")?.scrollIntoView({ block: n % 2 ? "end" : "start" })), n);
      const spots = await p.evaluate(() => {
        const card = document.querySelector(".lesson-card"),
          modal = document.querySelector("dialog[open]"),
          root = modal ?? document.querySelector("[data-lesson-target]"),
          near = modal ? [root] : [root, document.querySelector("main, #game") ?? document.body];
        const out = [];
        for (const [far, area] of near.entries())
          for (const el of area.querySelectorAll(".legal, .playable, .movable, button:not([disabled]):not([aria-disabled=true]), .piece, [role=button], [data-i], canvas, svg *")) {
            if (el.closest("header, .dock, .lesson-open")) continue;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) continue;
            const x = r.left + r.width / 2,
              y = r.top + r.height / 2,
              hit = document.elementFromPoint(x, y);
            if (!hit || card.contains(hit) || !(el === hit || el.contains(hit) || hit.contains(el))) continue;
            out.push({ x, y, key: (el.id || el.className?.baseVal || el.className || el.tagName) + "|" + (el.getAttribute("aria-label") || el.textContent).slice(0, 40) + "|" + out.length, rank: (el.matches("svg [role=button]") || /legal|playable|movable|target|hint/.test(el.getAttribute("class") || "") ? 0 : 1) + far * 2, canvas: el.tagName === "CANVAS" });
          }
        return out;
      });
      const fresh = spots.sort((a, b) => (pressed[a.key] || 0) - (pressed[b.key] || 0) || a.rank - b.rank)[0];
      if (fresh) {
        pressed[fresh.key] = (pressed[fresh.key] || 0) + 1;
        await p.touchscreen.tap(fresh.x, fresh.y);
        await p.waitForTimeout(400);
        if (await seen()) return true;
      }
      if (n % 3 === 2) {
        // Aim-and-release tables: pull back on the board, hold, let go.
        const box = await p.evaluate(() => {
          const r = document.querySelector("[data-lesson-target]").getBoundingClientRect(),
            c = document.querySelector(".lesson-card").getBoundingClientRect();
          const x = r.left + r.width / 2;
          for (const k of [0.75, 0.6, 0.45, 0.3]) {
            const y = Math.min(innerHeight, r.bottom) * k + Math.max(0, r.top) * (1 - k);
            if (!(x > c.left && x < c.right && y > c.top && y < c.bottom)) return { x, y };
          }
          return { x: r.left + 20, y: r.top + 20 };
        });
        const cdp = await p.context().newCDPSession(p);
        const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x == null ? [] : [{ x, y }] });
        const sign = n % 2 ? 1 : -1;
        await touch("touchStart", box.x, box.y);
        for (let k = 1; k <= 6; k++) {
          await touch("touchMove", box.x + k * 2, Math.max(2, Math.min(box.y + sign * k * 14, p.viewportSize().height - 2)));
          await p.waitForTimeout(40);
        }
        await touch("touchEnd");
        await cdp.detach();
        await p.waitForTimeout(700);
      }
    }
    return seen();
  };
  let passed = 0,
    tried = 0;
  for (const [width, height] of [[390, 844], [844, 390]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    const shot = (p, name) => shots && p.screenshot({ path: path.join(shots, name + "-" + width + ".png") });
    if (process.env.WIDTH && process.env.WIDTH != width) continue;
    const run = async (name, fn) => {
      if (only && !only.test(name)) return;
      const p = await ctx.newPage(),
        errors = [];
      p.setDefaultTimeout(8000);
      p.on("pageerror", (e) => (errors.push(e.message), process.env.ONLY && console.log(e.stack)));
      try {
        await fn(p);
        assert.equal(errors.join("; "), "");
        passed++;
      } catch (e) {
        bad.push(name + " " + width + ": " + e.message.split("\n")[0]);
        await shot(p, "FAIL-" + name);
      }
      await p.close();
    };
    for (const id of salon)
      await run(id, async (p) => {
        await p.goto(base + "salon.html?game=" + id);
        await p.waitForTimeout(250);
        const saved = await p.evaluate((k) => localStorage.getItem(k), "salon-v1-" + id);
        await p.locator("#help").tap();
        await p.locator("#learn").tap();
        for (let k = 0; ; k++) {
          assert(k < 12, "too long");
          await p.locator("#lesson[data-state=ask]").waitFor();
          if (k === 0) {
            const wrong = p.locator("#board button:not([data-goal]), #actions button.move:not([data-goal])").first();
            if (await wrong.count()) {
              await wrong.tap();
              await p.locator("#lesson[data-state=wrong]").waitFor();
            }
          }
          await p.getByText("어디인가요?").tap();
          const goal = p.locator(".lesson-goal").first();
          await goal.scrollIntoViewIfNeeded();
          if (k === 0) await shot(p, id);
          await goal.tap();
          await p.locator("#lesson[data-state=right]").waitFor();
          const next = p.locator(".lesson-next"),
            last = (await next.textContent()) === "배우기 마침";
          assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "no sideways scroll");
          await next.tap();
          if (last) break;
        }
        assert(await p.locator("#lesson").isHidden());
        // A table that was mine to move on is exactly as it was.
        if (JSON.parse(saved).p === 0)
          assert.equal(await p.evaluate((k) => localStorage.getItem(k), "salon-v1-" + id), saved, "game kept");
      });
    for (const [name, url, opener] of coach)
      await run(name, async (p) => {
        await p.goto(base + url);
        if (!opener) {
          // Editions share one saved game.
          await p.evaluate(() => localStorage.clear());
          await p.reload();
        }
        await p.waitForTimeout(name.startsWith("ww-") ? 700 : 350);
        if (!opener) await p.locator("#config .primary").tap();
        else {
          // A set-up sheet some tables open first is closed the way a player would.
          await p.evaluate(() => [...document.querySelectorAll("dialog[open] button")].find((b) => b.textContent.includes("대국 시작"))?.click());
          await p.waitForTimeout(400);
          if (await p.locator("dialog[open]").count()) await p.evaluate(() => document.querySelectorAll("dialog[open]").forEach((d) => d.close()));
          await p.evaluate((o) => document.querySelector(o).click(), opener);
        }
        const open = p.locator(".lesson-open");
        await open.waitFor();
        if (opener) await open.tap();
        else await open.evaluate((b) => b.click());
        await p.locator(".lesson-card").waitFor();
        const total = Number((await p.locator(".lesson-step").textContent()).match(/\/ (\d+)/)[1]);
        for (let k = 1; k <= total; k++) {
          assert((await p.locator(".lesson-step").textContent()).includes("배우기 " + k + " / "), "step " + k);
          await p.locator(".lesson-card").waitFor();
          const fit = await p.evaluate(() => {
            const c = document.querySelector(".lesson-card").getBoundingClientRect();
            return c.left >= 0 && c.top >= 0 && c.right <= innerWidth + 1 && c.bottom <= innerHeight + 1 && c.height < innerHeight * (innerHeight < 580 ? 0.8 : 0.55) && Boolean(document.querySelector("[data-lesson-target]"));
          });
          assert(fit, "card fits with a target at step " + k);
          if (k === 2) {
            await shot(p, name);
            if (await tryIt(p)) tried++;
            else {
              silent.push(name + " " + width);
              await shot(p, "SILENT-" + name);
            }
            await p.evaluate(() => document.querySelectorAll("dialog[open]").forEach((d) => d.close()));
          }
          await p.locator(".lesson-keys button").last().tap();
        }
        assert.equal(await p.locator(".lesson-card, [data-lesson-target]").count(), 0, "nothing left behind");
      });
    await ctx.close();
  }
  await browser.close();
  console.log(passed + " lessons passed, " + tried + " try-it steps answered real presses");
  if (silent.length) console.log("SILENT", silent.join(", "));
  for (const b of bad) console.log("FAIL", b);
  process.exit(bad.length || silent.length ? 1 : 0);
})();
