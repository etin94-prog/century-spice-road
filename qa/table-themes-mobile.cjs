const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const http = require("node:http");
const { chromium } = require("playwright");

const catalog = [
  ["century", ".illustration"],
  ["catan", ".rel-terrain"],
  ["splendor", "#stage .card"],
];
const mime = {
  ".html": "text/html", ".js": "application/javascript", ".mjs": "application/javascript",
  ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml",
};
async function test() {
  const root = path.join(__dirname, "../dist");
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    const file = path.join(root, pathname === "/" ? "index.html" : pathname);
    if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
    res.setHeader("Content-Type", mime[path.extname(file)] || "application/octet-stream");
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port + "/";
  try {
    const browser = await chromium.launch(process.env.QA_CHANNEL ? { channel: process.env.QA_CHANNEL } : {});
    const errors = [];
    const newPage = async (viewport) => {
      const page = await browser.newPage({ viewport, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
      page.setDefaultTimeout(10000);
      page.on("pageerror", e => errors.push(e.message));
      page.on("response", r => {
        if (r.status() >= 400 && r.url().includes("/art/table-themes/")) errors.push(r.url() + " returned " + r.status());
      });
      return page;
    };
    try {
      const shelf = await newPage({width:740,height:360});
      await shelf.emulateMedia({reducedMotion:"no-preference"});
      await shelf.addInitScript(() => {
        window.movesSeen=[];
        const animate=Element.prototype.animate;
        Element.prototype.animate=function (...args) {
          const part=this.closest("[data-part]");
          if (part) window.movesSeen.push([part.dataset.part,args[1]?.duration]);
          return animate.apply(this,args);
        };
      });
      await shelf.goto(base + "#salon");
      const links = shelf.locator("#salon nav a");
      await links.nth(39).waitFor();
      const urls = await links.evaluateAll(items => items.map(item => item.href));
      assert.equal(urls.length, 40);
      assert.equal(urls[7], base + "vegas.html");
      for (const url of urls.slice(21)) {
        await shelf.goto(url);
        await shelf.locator("#board .boardgroup").first().waitFor();
        await shelf.locator("#help").tap();
        assert((await shelf.locator("#rule").innerText()).length > 35, url);
        await shelf.keyboard.press("Escape");
        const family = await shelf.locator("body").getAttribute("data-original-format");
        if (family==="tiles") {
          await shelf.locator("#board [data-pick]").last().tap();
          assert.equal(await shelf.locator("#board [data-pick]").last().getAttribute("aria-pressed"),"true");
        }
        const tap = shelf.locator("#board button.piece:not([data-pick]), #actions button.move").first();
        await tap.tap();
        assert(await shelf.locator("#record li").count(), url);
        await shelf.waitForFunction(() => window.movesSeen.some(([,duration]) => duration >= 180));
        await shelf.locator(".tableFlight").first().waitFor({state:"detached"});
        assert.equal(await shelf.locator(".tableFlight").count(),0,url);
      }
      await shelf.close();
      for (const theme of ["original", "arcane", "woodland", "occult", "ember"]) {
        const page = await newPage({ width: 740, height: 360 });
        for (const [game, selector] of catalog) {
          await page.goto(base + "#" + game);
          await page.locator("#" + game + " input[value=" + theme + "]").check();
          const href = await page.locator("#" + game + " nav a").first().getAttribute("href");
          const url = new URL(href, base);
          assert.equal(url.searchParams.get("theme"), theme === "original" ? null : theme);
          await page.goto(url.href);
          assert.equal(await page.locator("html").getAttribute("data-board-theme"), theme);
          if (game === "catan") await page.locator("#config .primary").tap();
          if (game === "splendor") {
            await page.locator("#new").tap();
            await page.locator("#market .card").first().tap();
          }
          const art = await page.locator(selector).first().getAttribute(game === "catan" ? "href" : "style");
          assert.match(art, new RegExp(theme === "original" ? "art/" : theme === "arcane" && game !== "catan" ? "cept-card-" : theme + "-"), game);
          if (game === "catan") await page.locator("#mapAngle").tap();
          if (game === "splendor") await page.locator("#stageCancel").tap();
        }
        await page.goto(base + "expedition.html?combo=123&theme=" + theme);
        assert.match(await page.locator("#atlas .site").first().getAttribute("style"), new RegExp(theme === "original" ? "terrain-" : theme + "-"));
        await page.close();
        console.log("Mobile themes:", theme);
      }
      assert.deepEqual(errors, []);
    } finally { await browser.close(); }
  } finally { server.close(); }
}
test().catch(e => { console.error(e); process.exitCode = 1; });
