// The popular board games in TV mode: does everything fit? One page holds the shared screen and a phone of five shapes,
// fed directly with the views (no Firebase), while a game is played by random choices.
//   node qa/salon-tv-layout.cjs [games|-] [choices per game]
// Each game runs with its fewest and its most seats. After every few choices: the table lies inside the shared screen in
// three screen shapes, the phone's pieces and keys lie inside the phone, and no page reports an error.
const { chromium } = require("playwright"), fs = require("node:fs"), path = require("node:path"), http = require("node:http"), { pathToFileURL } = require("node:url");
const root = path.join(__dirname, "../dist"), plies = Number(process.argv[3] || 24);
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", mp3: "audio/mpeg" };
const host = `<!doctype html><meta charset=utf-8><body><script>
const A = { pads: [] };
async function open(src, w, h) { const f = document.createElement("iframe"); f.style.cssText = "border:0;width:" + w + "px;height:" + h + "px"; document.body.append(f); await new Promise((ok) => { f.onload = ok; f.src = src; }); return f; }
window.start = async (id, phones, total, shape) => {
  const u = "/salon.html?game=" + id, t = await open(u + "&tv=1", 1000, 562);
  A.tv = t.contentWindow.BoardTv;
  const fit = () => { const h = A.tv.height; t.style.height = h + "px"; t.style.width = Math.round(h * shape) + "px"; };
  A.tv.onFit = fit; fit(); A.tv.fast = true; A.tv.onStatus = () => {};
  for (const [w, h] of [[390, 760], [360, 590], [412, 830], [844, 344], [740, 314]]) { const f = await open(u + "&pad", w, h); f.size = w + "x" + h; const a = f.contentWindow.BoardTv; a.fast = true; a.onStatus = () => {}; a.send = async () => true; A.pads.push([f.size, a]); }
  A.tv.begin({ names: Array.from({ length: total }, (_, i) => (i < phones ? "선수이름" + (i + 1) : "AI " + (i - phones + 1))), phones, total, level: "Easy", variant: "base" });
};
window.tick = () => {
  const t = A.tv;
  if (t.over()) return false;
  if (t.test.s.id === "set") { const c = t.test.findSet(t.test.s.table); return c ? t.act(0, { set: c.map((x) => t.test.s.table.indexOf(x)) }) : null; }
  for (let i = 0; i < t.plan.phones; i++) {
    const l = t.test.legal(i);
    if (!l) continue;
    if (t.views()[i].veil) return t.act(i, { roll: 1 });
    if (!l.v.moves.length) continue;
    const k = Math.floor(Math.random() * l.v.moves.length);
    return t.act(i, { i: k, l: l.v.moves[k].label.slice(0, 30) });
  }
  return null;
};
window.show = () => { A.tv.views().forEach((v, seat) => { if (seat < 2 || v.mine) A.seat = v.mine ? seat : A.seat ?? seat; }); const v = A.tv.views()[A.seat]; A.pads.forEach(([, a]) => a.show({ seat: A.seat, name: "x", rev: 1, ...structuredClone(v) })); return { seat: A.seat, over: !!A.tv.over() }; };
window.look = () => (A.tv.fits ? [] : ["TV"]).concat(A.pads.filter(([, a]) => !a.fits).map(([n]) => "폰 " + n), A.pads.filter(([, a]) => a.stuck).map(([n]) => "누를 것 없음 " + n));
</script>`;
(async () => {
  const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (name === "/host") return res.writeHead(200, { "Content-Type": types.html }).end(host);
    const file = path.join(root, name);
    if (!file.startsWith(root)) return res.writeHead(403).end();
    fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream", "Cache-Control": "max-age=900" }).end(data)));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port;
  const { games, counts } = await import(pathToFileURL(path.join(root, "salon-core.mjs")));
  const wanted = process.argv[2] && process.argv[2] !== "-" ? process.argv[2].split(",") : games.map((g) => g[0]);
  const jobs = wanted.flatMap((id) => {
    const t = id === "set" ? [2, 5] : counts[id] ?? [games.find((g) => g[0] === id)[5]], least = Math.min(...t), most = Math.max(...t);
    return [[id, Math.max(1, least), 16 / 9], ...(most > least ? [[id, most, [4 / 3, 1.95][id.length % 2]]] : [])];
  });
  const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : process.env.CI ? {} : { channel: "msedge" });
  let bad = 0, next = 0;
  await Promise.all(Array.from({ length: 2 }, async () => {
    const context = await browser.newContext({ viewport: { width: 1800, height: 1500 }, reducedMotion: "reduce" }); // one cache for all games
    while (next < jobs.length) {
      const [id, total, shape] = jobs[next++], page = await context.newPage(), wrong = new Map();
      page.on("pageerror", (e) => wrong.set("오류 " + e.message, 1));
      page.on("requestfailed", (r) => { if (/\.(m?js|css)/.test(r.url())) wrong.set("못 받음 " + r.url().split("/").at(-1) + " " + r.failure()?.errorText, 1); });
      let n = 0, looks = 0;
      try {
        await page.goto(origin + "/host");
        await page.evaluate((a) => start(...a), [id, Math.min(6, total), total, shape]);
        for (let wait = 0; n < plies && wait < 200; ) {
          const done = await page.evaluate(() => tick());
          if (done === false) break;
          if (!done) { wait++; await page.waitForTimeout(20); continue; }
          n++; wait = 0;
          if (n > 3 && n % 5) continue;
          await page.waitForTimeout(40);
          if ((await page.evaluate(() => show())).over) break;
          await page.waitForTimeout(260); // the drawn pieces
          looks++;
          // A surface drawn late can push a piece out for a frame or two before the size is found again (seen: 7 px, gone
          // within 150 ms). What is still wrong half a second later is a fault.
          if ((await page.evaluate(() => look())).length) await page.waitForTimeout(500);
          for (const where of await page.evaluate(() => look())) { wrong.set(where, (wrong.get(where) || 0) + 1); if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await page.screenshot({ path: path.join(process.env.SHOTS, id + total + ".png"), fullPage: true }); } }
        }
        if (!looks) wrong.set("한 수도 보지 못함", 1);
      } catch (e) { wrong.set("중단 " + e.message.split("\n")[0], 1); }
      if (wrong.size) { bad++; console.log(id + " " + total + "인 (" + looks + "번 확인): " + [...wrong].map(([k, v]) => k + " ×" + v).join(", ")); }
      await page.close();
    }
  }));
  await browser.close();
  server.close();
  console.log("배치 " + jobs.length + "판, 문제 " + bad + "판");
  process.exit(bad ? 1 : 0);
})();
