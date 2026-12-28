// Does the TV draw the table with the same parts as the ordinary (phone) page? Two uses:
//   node -r ./qa/tv-assets.cjs qa/salon-tv-room.cjs azul    - every TV-mode test page prints, when it closes,
//       ASSETS {"page":"tv salon.html?game=azul…","art":["salon-azul.webp",…],"blurry":[…],"canvas":1,…}
//   node qa/tv-assets.cjs normal [ids]                       - the ordinary page of each game on a phone (390 x 844,
//       3x), after a few taps, prints the same line with "page":"normal …".
// art: picture files the page loaded (webp, png, jpg, svg, gif); blurry: pictures drawn bigger than their own pixels
// (shown width x screen density over 1.15 x natural width), which look soft; canvas: drawn surfaces on screen.
const Module = require("node:module"), path = require("node:path"), fs = require("node:fs"), http = require("node:http");
const probe = () => {
  const art = [...new Set(performance.getEntriesByType("resource").map((e) => e.name).filter((n) => /\.(webp|png|jpe?g|svg|gif|avif)(\?|$)/i.test(n)).map((n) => n.split("?")[0].split("/").pop()))].sort();
  const dpr = devicePixelRatio || 1, blurry = [];
  for (const img of document.images) {
    const r = img.getBoundingClientRect();
    if (!img.naturalWidth || r.width < 24 || r.bottom < 0 || r.top > innerHeight) continue;
    if (r.width * dpr > img.naturalWidth * 1.15) blurry.push(img.src.split("?")[0].split("/").pop() + " " + Math.round(r.width * dpr) + ">" + img.naturalWidth);
  }
  const canvas = [...document.querySelectorAll("canvas")].filter((c) => { const r = c.getBoundingClientRect(); return r.width > 40 && r.height > 40; });
  const soft = canvas.filter((c) => c.width < c.getBoundingClientRect().width * dpr * 0.85).length;
  const res = performance.getEntriesByType("resource"), scripts = res.filter((e) => /\.(m?js)(\?|$)/.test(e.name));
  const kb = Math.round(res.reduce((n, e) => n + (e.encodedBodySize || 0), 0) / 1024);
  // controller only: what a phone shows besides its own pad
  const gear = !!document.querySelector("#padGear, #cardAudioSettings, #optFull");
  const wide = document.documentElement.scrollWidth > innerWidth + 2;
  return { art, blurry: [...new Set(blurry)].slice(0, 12), canvas: canvas.length, softCanvas: soft, dpr, w: innerWidth, h: innerHeight, scripts: scripts.length, kb, gear, wide };
};
// The page and every frame in it (the board TV and the board phone show the original page in a frame).
const line = async (kind, page) => {
  const all = [];
  for (const f of page.frames()) { const one = await f.evaluate(probe).catch(() => null); if (one) all.push(one); }
  if (!all.length) return;
  const got = all[0];
  for (const one of all.slice(1)) {
    got.art = [...new Set([...got.art, ...one.art])].sort();
    got.blurry = [...got.blurry, ...one.blurry].slice(0, 12);
    got.canvas += one.canvas; got.softCanvas += one.softCanvas; got.scripts += one.scripts; got.kb += one.kb; got.gear ||= one.gear;
  }
  got.frames = all.length;
  let where = "";
  try { const u = new URL(page.url()); where = u.pathname.split("/").pop() + u.search.replace(/&?emulator=[^&]*/, "").slice(0, 50); } catch {}
  console.log("ASSETS " + JSON.stringify({ page: kind + " " + where, ...got }));
};
module.exports = { probe, line };

if (require.main === module && process.argv[2] === "normal") {
  // The ordinary pages, one per TV game.
  const { chromium } = require("playwright");
  const salon = ["lost", "six", "sale", "society", "lama", "red", "inca", "thegame", "schotten", "museum-auction", "signal-court", "monsoon-regatta", "azul", "lucky", "thanks", "coloretto", "stop", "worms", "tidal-garden", "lantern-blocks", "ceramic-echo", "coral-terraces", "copper-lines", "postal-loop", "glacier-link", "tidal-bridges", "herb-consortium", "clockwork-bazaar", "cloud-kitchen", "paper-embassy", "comet-vault", "tea-train", "wind-pearl", "volcano-post", "santorini", "quarto", "quixo", "gobble"];
  const all = [...salon.map((g) => "salon.html?game=" + g), ...Array.from({ length: 30 }, (_, i) => "second.html?game=" + (i + 3)), "world-table.html?game=20", "world-table.html?game=33", "splendor.html", "spice.html", "catan.html", "blackjack.html", "tichu.html", "gostop.html", "card-table.html?game=hula", "card-table.html?game=poker"];
  const want = process.argv[3] ? process.argv[3].split(",") : null;
  const list = want ? all.filter((u) => want.some((w) => u.includes(w))) : all;
  const root = path.join(__dirname, "../dist"), types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg", jpg: "image/jpeg" };
  const server = http.createServer((q, r) => {
    const file = path.join(root, decodeURIComponent(new URL(q.url, "http://x").pathname));
    if (!file.startsWith(root)) return r.writeHead(403).end();
    fs.readFile(file, (e, d) => (e ? r.writeHead(404).end() : r.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream" }).end(d)));
  });
  (async () => {
    await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
    const origin = "http://127.0.0.1:" + server.address().port;
    const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: "msedge" });
    for (const u of list) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
      const page = await context.newPage();
      try {
        await page.goto(origin + "/" + u, { waitUntil: "load" });
        await page.waitForTimeout(1500);
        // a start button, if the page opens on a menu
        const start = page.locator("button:visible", { hasText: /시작|새 게임|게임 시작|플레이/ }).first();
        if (await start.count()) { await start.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(1500); }
        await line("normal", page);
      } catch (e) { console.log("ASSETS " + JSON.stringify({ page: "normal " + u, error: e.message.split("\n")[0] })); }
      await context.close();
    }
    await browser.close();
    server.close();
  })();
} else if (require.main !== module) {
  // Preloaded into a TV test: report every page when its context closes.
  const load = Module._load;
  let patched = false;
  Module._load = function (request, ...rest) {
    const out = load.call(this, request, ...rest);
    if (patched || !/^playwright(-core)?$/.test(request) || !out.chromium) return out;
    patched = true;
    const launch = out.chromium.launch.bind(out.chromium);
    out.chromium.launch = async (...a) => {
      const browser = await launch(...a), newContext = browser.newContext.bind(browser);
      browser.newContext = async (o) => {
        const context = await newContext(o), close = context.close.bind(context);
        context.close = async (...b) => { for (const p of context.pages()) await line(/tv-pad/.test(p.url()) ? "phone" : "tv", p); return close(...b); };
        return context;
      };
      return browser;
    };
    return out;
  };
}
