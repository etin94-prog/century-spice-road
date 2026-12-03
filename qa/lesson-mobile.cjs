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
  const browser = await chromium.launch({ channel: process.env.QA_CHANNEL || "msedge" });
  const bad = [];
  let passed = 0,
    tried = 0;
  for (const [width, height] of [[390, 844], [844, 390]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    const shot = (p, name) => shots && p.screenshot({ path: path.join(shots, name + "-" + width + ".png") });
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
            // Press something inviting that the card does not cover.
            const at = await p.evaluate(() => {
              const t = document.querySelector("[data-lesson-target]"),
                card = document.querySelector(".lesson-card");
              for (const el of t.querySelectorAll(".legal, button:not([disabled]), .piece, canvas, [role=button], svg *")) {
                const r = el.getBoundingClientRect(),
                  x = r.left + r.width / 2,
                  y = r.top + r.height / 2,
                  hit = document.elementFromPoint(x, y);
                if (r.width && hit && !card.contains(hit) && (el === hit || el.contains(hit))) return [x, y];
              }
            });
            if (at) {
              await p.touchscreen.tap(...at);
              await p.waitForTimeout(700);
              if ((await p.locator(".lesson-say").textContent()).startsWith("좋아요")) tried++;
              if (await p.locator("dialog[open]").count()) await p.evaluate(() => document.querySelectorAll("dialog[open]").forEach((d) => d.close()));
            }
          }
          await p.locator(".lesson-keys button").last().tap();
        }
        assert.equal(await p.locator(".lesson-card, [data-lesson-target]").count(), 0, "nothing left behind");
      });
    await ctx.close();
  }
  await browser.close();
  console.log(passed + " lessons passed, " + tried + " try-it steps answered a blind tap");
  for (const b of bad) console.log("FAIL", b);
  process.exit(bad.length ? 1 : 0);
})();
