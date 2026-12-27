const { chromium } = require("playwright");
const { createServer } = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "../dist");
const server = createServer((req, res) => {
  const url = new URL(req.url, "http://localhost"),
    file = path.join(root, url.pathname === "/" ? "index.html" : url.pathname);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  const type = {
    ".mjs": "text/javascript",
    ".js": "text/javascript",
    ".css": "text/css",
    ".html": "text/html",
    ".webp": "image/webp",
    ".mp3": "audio/mpeg",
  }[path.extname(file)];
  res.setHeader("Content-Type", type || "application/octet-stream");
  fs.createReadStream(file).pipe(res);
});
(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    for (const [width, height] of [
      [390, 844],
      [844, 390],
    ]) {
      const ctx = await browser.newContext({
          viewport: { width, height },
          isMobile: true,
          hasTouch: true,
        }),
        p = await ctx.newPage(),
        errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(base + "index.html#salon");
      const links = p.locator("#salon nav a");
      await links.first().waitFor();
      assert.equal(await links.count(), 40);
      const routes = await links.evaluateAll((nodes) =>
        nodes.map((n) => n.href),
      );
      for (const url of routes) {
        await p.goto(url);
        if (new URL(url).pathname.endsWith("/vegas.html")) {
          await p.locator("#start").tap();
          await p.locator("#guide").tap();
          assert(await p.locator("dialog[open]").count());
          continue;
        }
        await p.locator("#gameName").waitFor();
        await p.waitForFunction(
          () =>
            document.querySelector("#gameName").textContent &&
            document.querySelector("#art").naturalWidth > 0,
        );
        await p.locator("#help").tap();
        assert(await p.locator("#guide").isVisible());
        await p.locator("#guide form button").tap();
        await p.locator("#cardAudioSettings").tap();
        assert(await p.locator("#cardAudioDialog").isVisible());
        await p.locator("#cardAudioDialog form button").tap();
        await p.locator("#restart").tap();
        await p.locator("#confirm").tap();
        const button = p.locator("#actions .move,#board button.piece:not([data-pick])").first();
        await button.waitFor();
        await button.tap();
        await p.waitForFunction(() => document.querySelector("#record li"));
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          "overflow " + url,
        );
        await p.reload();
        await p.locator("details:has(#record) > summary").tap();
        await p.locator("#record li").first().waitFor();
      }
      assert.deepEqual(errors, []);
      await ctx.close();
      console.log(
        width + "x" + height,
        routes.length,
        "games: art, rules, sound, restart, touch, resume",
      );
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  server.close();
  process.exitCode = 1;
});
