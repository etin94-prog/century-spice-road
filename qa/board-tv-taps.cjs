// TV mode of Splendor, Century and Catan without Firebase: the shared screen and two phones as frames of one test page,
// every choice tapped on a phone. node qa/board-tv-taps.cjs [shots folder or -] [part of a table name, e.g. spice]
//   - my reserved card lies face up on my phone only, and is bought there,
//   - taking gems, playing a merchant card, sailing, placing a settler, the staged market refresh and building in Catan,
//   - the shared screen answers no tap that would choose, both screens fit without scrolling sideways, and nothing errors.
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const { chromium } = require("playwright");
const root = path.join(__dirname, "../dist"), shots = process.argv[2] === "-" ? "" : process.argv[2], only = process.argv[3];
const types = { mjs: "text/javascript", js: "text/javascript", css: "text/css", html: "text/html; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml" };
const server = http.createServer((q, r) => {
  const name = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (name === "/host") return r.writeHead(200, { "Content-Type": "text/html" }).end('<body style="margin:0;overflow:hidden;background:#000">');
  const file = path.join(root, name);
  if (!file.startsWith(root)) return r.writeHead(403).end();
  fs.readFile(file, (e, d) => (e ? r.writeHead(404).end() : r.writeHead(200, { "Content-Type": types[name.split(".").at(-1)] || "application/octet-stream" }).end(d)));
});
if (shots) fs.mkdirSync(shots, { recursive: true });
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch(process.env.CI ? {} : { channel: process.env.QA_CHANNEL || "msedge" });
  const errors = [];
  let done = 0;
  // One table: [width, height] is the phone's screen.
  async function table(name, page, variant, total, [w, h], play, motion) {
    if (only && !name.includes(only)) return;
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: true, isMobile: false, reducedMotion: motion ? "no-preference" : "reduce" }), p = await context.newPage();
    p.setDefaultTimeout(8000);
    p.on("pageerror", (e) => errors.push(name + ": " + e.message));
    p.on("console", (m) => m.type() === "error" && !/Failed to load/.test(m.text()) && errors.push(name + ": " + m.text().slice(0, 200)));
    await p.goto(origin + "/host");
    await p.evaluate(async ({ page, variant, total, w, h }) => {
      const make = (mode, id) => new Promise((ok) => { const f = document.createElement("iframe"); f.id = id; f.style.cssText = "position:absolute;left:0;top:0;border:0;width:" + w + "px;height:" + h + "px;visibility:hidden"; f.onload = () => ok(f); f.src = "/" + page + (page.includes("?") ? "&" : "?") + mode; document.body.append(f); });
      const tv = await make("tv", "tv"), pads = [await make("pad", "pad0"), await make("pad", "pad1")], api = tv.contentWindow.BoardTv;
      tv.style.width = "889px"; tv.style.height = "500px";
      const push = () => api.views().forEach((v, seat) => pads[seat].contentWindow.BoardTv.show(JSON.parse(JSON.stringify({ seat, ...v }))));
      window.sent = [];
      pads.forEach((f, seat) => { f.contentWindow.BoardTv.send = async (m) => { sent.push(m); const now = api.count; const ok = m.refresh ? api.refresh(seat, m.refresh) : api.act(seat, m.a); return !!ok && api.count > now; }; });
      api.fast = true;
      api.onChange = push;
      window.tv = api; window.push = push; window.pads = pads;
      api.begin({ names: ["민지", "철수", "AI 1", "AI 2"].slice(0, total), phones: 2, total, level: "Medium", variant, salt: "t" });
      push();
    }, { page, variant, total, w, h });
    const show = (id) => p.evaluate((id) => { for (const f of document.querySelectorAll("iframe")) f.style.visibility = f.id === id ? "visible" : "hidden"; }, id);
    const frame = async (id) => (await p.$("#" + id)).contentFrame();
    const x = {
      p, show, tv: await frame("tv"), pads: [await frame("pad0"), await frame("pad1")],
      shot: async (label, id) => { await show(id); await p.waitForTimeout(250); if (shots) await p.screenshot({ path: path.join(shots, name + "-" + label + ".png"), clip: id === "tv" ? { x: 0, y: 0, width: 889, height: 500 } : { x: 0, y: 0, width: w, height: h } }); },
      actor: () => p.evaluate(() => tv.actor()),
      count: () => p.evaluate(() => tv.count),
      moved: (n) => p.waitForFunction((n) => tv.count > n, n),
      // The other seats move by the computer until it is this phone's turn.
      until: async (seat) => { for (let i = 0; i < 80 && (await x.actor()) !== seat; i++) { await p.evaluate(() => (tv.actor() < tv.plan.phones ? tv.auto() : 0)); await p.waitForTimeout(20); } assert.equal(await x.actor(), seat); },
    };
    await play(x);
    for (const id of ["tv", "pad0", "pad1"]) {
      await show(id);
      const wide = await (await frame(id)).evaluate(() => { const W = innerWidth; return [document.documentElement.scrollWidth - W, ...[...document.querySelectorAll("main button")].filter((e) => e.getClientRects().length && !e.closest("svg, #hand, #rival, #patrons, dialog") && e.getBoundingClientRect().right > W + 2).map((e) => e.id || e.className)].filter((v) => v); });
      assert.deepEqual(wide, [], name + " " + id + " is wider than its screen");
    }
    await context.close();
    done++;
    console.log("ok " + name);
  }
  // Catan: an offer made with cards, answered on the other phone, and a robber with one neighbour who needs no choice.
  const trade = async (x) => {
    const [a, b] = x.pads;
    await x.p.waitForTimeout(900);
    await x.tv.evaluate(() => { state.phase = "turn"; state.rolled = true; state.turn = 0; state.played = false; state.players.forEach((q, i) => [[3, 0, 0, 0, 0], [0, 0, 0, 0, 2]][i]?.forEach((n, r) => { state.bank[r] += q.hand[r] - n; q.hand[r] = n; })); });
    await x.p.evaluate(() => push());
    await x.show("pad0");
    assert.equal(await a.locator(".map").isVisible(), false, "the island is folded away");
    // Every development card is played by taps alone, before and after the roll; when none can be, the key says why.
    const hold = (dev, fresh, rolled, played = false) => x.tv.evaluate((v) => { Object.assign(state, { phase: "turn", turn: 0, rolled: v.rolled, dice: v.rolled ? [3, 3] : [], played: v.played }); Object.assign(state.players[0], { dev: v.dev, fresh: v.fresh }); }, { dev, fresh, rolled, played }).then(() => x.p.evaluate(() => push()));
    const none = [0, 0, 0, 0, 0], useKey = a.getByRole("button", { name: /^발전 카드 사용/ }), use = () => a.locator(".cardDialog").getByRole("button", { name: "사용하기" }).tap();
    const before = await x.tv.evaluate(() => structuredClone(state));
    for (const [n, [k, phase]] of [[0, "robber"], [2, "freeRoad"], [3, "plenty"], [4, "monopoly"]].entries()) for (const rolled of [true, false]) {
      await hold(none.map((_, r) => +(r === k)), none, rolled);
      await (n % 2 ? a.locator("#dev .tells").first() : useKey).tap(); // from the key, or from the card itself
      if (!n && rolled) await x.shot("use", "pad0");
      await use();
      await x.p.waitForFunction((phase) => tv.test.table().phase === phase && tv.test.table().played, phase);
    }
    await hold([1, 1, 0, 0, 1], none, true);
    await useKey.tap();
    assert.equal(await a.locator("#controls .ccPick .ccCard").count(), 2);
    await x.shot("use-many", "pad0");
    await a.locator('#controls .ccPick [aria-label^="독점"]').tap();
    await use();
    await x.p.waitForFunction(() => tv.test.table().phase === "monopoly");
    for (const [dev, fresh, played, why] of [[none, [1, 0, 0, 0, 0], false, /다음 내 차례부터/], [[1, 0, 0, 0, 0], none, true, /한 차례에 한 장만/]]) {
      await hold(dev, fresh, true, played);
      assert(await useKey.isDisabled());
      assert.match(await useKey.textContent(), why);
      if (played) await a.locator("#dev .tells").first().tap(); // a card that has just come is open already
      assert.equal(await a.locator(".cardDialog").getByRole("button", { name: "사용하기" }).count(), 0);
      await x.shot("use-not", "pad0");
      await a.locator(".cardDialog").getByRole("button", { name: "닫기" }).tap();
    }
    await x.tv.evaluate((s) => { state.players[0].army = s.players[0].army; state.awards = s.awards; }, before);
    await hold(before.players[0].dev, before.players[0].fresh, true);
    await a.getByRole("button", { name: "플레이어 교환" }).tap();
    await a.locator("#tvTrade .who").first().tap();
    await a.locator('#tvTrade [aria-label^="주는 카드 목재"]').tap();
    await a.locator('#tvTrade [aria-label^="받는 카드 광석"]').tap();
    for (const answer of ["거절", "수락"]) {
      await x.show("pad0");
      await a.getByRole("button", { name: "교환 제안" }).tap();
      await a.locator('.tradeStatus[data-state="wait"]').waitFor();
      await x.show("pad1");
      await b.locator("#tvTrade").getByRole("button", { name: answer }).tap();
      await a.locator('.tradeStatus[data-state="' + (answer === "수락" ? "yes" : "no") + '"]').waitFor({ state: "attached" });
    }
    assert.deepEqual(await x.tv.evaluate(() => [state.players[0].hand[0], state.players[0].hand[4], state.players[1].hand[0]]), [2, 1, 1]);
    // Asked for what is not there, the table says no at once: nobody has to touch the other phone.
    await x.show("pad0");
    await a.locator('#tvTrade [aria-label^="주는 카드 목재"]').tap();
    await a.locator('#tvTrade [aria-label^="받는 카드 양모"]').tap();
    await a.getByRole("button", { name: "교환 제안" }).tap();
    await a.locator('.tradeStatus[data-state="no"]').waitFor({ state: "attached", timeout: 4000 });
    assert.match(await a.locator(".tradeStatus").textContent(), /그 자원이 없어 바로 거절/);
    for (const name of ["목재", "양모"]) await a.getByRole("button", { name: name + " 하나 빼기" }).tap();
    // Two lumber for one ore and a brick; a card too many is taken back. Cards keep the size they have in the hand.
    await x.tv.evaluate(() => { state.players[1].hand[1]++; state.bank[1]--; });
    await x.p.evaluate(() => push());
    await x.show("pad0");
    const held = await a.evaluate(() => { const box = document.getElementById("tvTrade"); box.style.display = "none"; document.documentElement.removeAttribute("data-trade"); const w = document.querySelector("#hand .ccCard").offsetWidth; box.style.display = ""; document.documentElement.setAttribute("data-trade", ""); return w; });
    const pick = (side, name) => a.locator('#tvTrade [aria-label^="' + side + " " + name + '"]').tap();
    if (!(await a.locator("#tvTrade").count())) { await a.getByRole("button", { name: "플레이어 교환" }).tap(); await a.locator("#tvTrade .who").first().tap(); }
    for (const [side, name] of [["주는 카드", "목재"], ["주는 카드", "목재"], ["받는 카드", "광석"], ["받는 카드", "벽돌"], ["받는 카드", "벽돌"]]) await pick(side, name);
    await a.getByRole("button", { name: "벽돌 하나 빼기" }).tap();
    const sizes = await a.locator("#tvTrade .tradeSlot .ccCard").evaluateAll((all) => all.map((e) => e.offsetWidth));
    assert(Math.min(...sizes) >= Math.min(held, 58), "trade cards are smaller than the hand: " + sizes + " / " + held);
    await x.shot("trade-many", "pad0");
    await a.getByRole("button", { name: "교환 제안" }).tap();
    await x.shot("trade-many-in", "pad1");
    await b.locator("#tvTrade").getByRole("button", { name: "수락" }).tap();
    await a.locator('.tradeStatus[data-state="yes"]').waitFor({ state: "attached" });
    assert.deepEqual(await x.tv.evaluate(() => [...state.players[0].hand, ...state.players[1].hand]), [0, 1, 0, 0, 2, 3, 0, 0, 0, 0]);
    const tile = await x.tv.evaluate(() => { state.phase = "robber"; const k = state.tiles.findIndex((t, k) => k !== state.robber && t.res >= 0 && t.ns.every((n) => state.nodes[n].owner < 0)); for (const n of state.tiles[k].ns) state.nodes[n].owner = -1; state.nodes[state.tiles[k].ns[0]].owner = 1; state.nodes[state.tiles[k].ns[0]].level = 1; return k; });
    await x.p.evaluate((k) => tv.act(0, "[robber," + k), tile);
    // One neighbour: his hand is held out face down on the phone and on the TV, face up on his own phone, and a card is
    // pulled out of it upwards. The TV shows which one is being looked at.
    await x.show("pad0");
    assert.equal(await x.tv.evaluate(() => state.phase), "victim");
    assert.deepEqual([await a.locator(".robFan .robCard").count(), await a.locator(".robFan .ccPile").count(), await b.locator("#tvRobbed .robCard .ccCard[data-res]").count(), await x.tv.locator("#tvFan .tvCard").count()], [3, 3, 3, 3]);
    await x.shot("robbed", "pad1");
    await x.show("pad0");
    const card = await a.locator(".robCard").nth(2).boundingBox(), cx = card.x + card.width * .8, cy = card.y + card.height / 2;
    await x.p.mouse.move(cx, cy); await x.p.mouse.down(); await x.p.mouse.move(cx, cy - 20, { steps: 3 });
    assert.equal(await a.locator('.robCard[aria-pressed="true"]').getAttribute("aria-label"), "3번째 카드");
    await x.p.mouse.move(cx, cy - card.height * .5, { steps: 4 });
    await x.p.waitForTimeout(150);
    await x.shot("pulling", "pad0");
    await x.p.evaluate(() => tv.doing(0, ["steal", 1, 2]));
    assert.equal(await x.tv.locator("#tvFan .tvCard[data-up]").count(), 1);
    await x.shot("robbery", "tv");
    await x.show("pad0");
    await x.p.mouse.move(cx, cy - card.height * 1.1, { steps: 3 }); await x.p.mouse.up();
    await x.p.waitForFunction(() => tv.test.table().phase === "turn");
    assert.equal(await x.tv.evaluate(() => state.players[1].hand.reduce((p, n) => p + n)), 2);
    assert.equal(await x.tv.locator("#tvFan").count(), 0);
    assert.match(await b.locator(".tvPeek").textContent(), /님이 가져간 카드/);
    for (const f of [a, b]) await f.evaluate(() => document.querySelector(".tvPeek").click());
    assert.equal(await b.locator("#tvRobbed").count(), 0);
    // Two neighbours: first whom, side by side, then the card; a small pull leaves it where it is.
    const k = await x.tv.evaluate(() => { const s = state; s.phase = "robber"; const k = s.tiles.findIndex((t, k) => k !== s.robber && t.res >= 0 && t.ns.every((n) => s.nodes[n].owner < 0)); [1, 2].forEach((o, i) => Object.assign(s.nodes[s.tiles[k].ns[i * 2]], { owner: o, level: 1 })); if (!s.players[2].hand.some(Boolean)) { s.players[2].hand[2] = 1; s.bank[2]--; } return k; });
    await x.p.evaluate((k) => tv.act(0, "[robber," + k), k);
    await x.show("pad0");
    assert.equal(await a.locator(".people .who").count(), 2);
    await x.shot("victim", "pad0");
    await a.getByRole("button", { name: "AI 1에게서 가져오기" }).tap();
    await a.getByRole("button", { name: "다른 사람 고르기" }).tap();
    await a.getByRole("button", { name: "AI 1에게서 가져오기" }).tap();
    assert(await a.getByRole("button", { name: "이 카드 뽑기" }).isDisabled());
    await a.locator(".robCard").last().tap();
    assert.equal(await x.tv.evaluate(() => state.phase), "victim");
    await a.getByRole("button", { name: "이 카드 뽑기" }).tap();
    await x.p.waitForFunction(() => tv.test.table().phase === "turn");
    assert.match(await a.locator(".tvPeek").textContent(), /AI 1 님에게서 가져온 카드/);
    assert.equal(await b.locator(".tvPeek").count(), 0, "the third one learns nothing");
    await a.locator(".tvPeek").tap();
    await a.getByRole("button", { name: "비용 카드" }).tap();
    assert.equal(await a.locator(".costDialog .prize").count(), 2);
    await x.shot("costs", "pad0");
    await a.locator(".costDialog").getByRole("button", { name: "닫기" }).tap();
    // A card just bought is explained on the buyer's phone alone, and again whenever it is touched.
    await x.tv.evaluate(() => { [0, 0, 1, 1, 1].forEach((n, r) => { state.bank[r] += state.players[0].hand[r] - n; state.players[0].hand[r] = n; }); state.deck.push(4); });
    await x.p.evaluate(() => push());
    await x.p.evaluate(() => tv.act(0, "[buy"));
    await a.locator(".cardDialog h2", { hasText: "독점" }).waitFor();
    assert.equal(await b.locator(".cardDialog").count(), 0);
    await x.shot("card", "pad0");
    await a.locator(".cardDialog").getByRole("button", { name: "닫기" }).tap();
    await a.locator('#dev [aria-label^="독점"]').tap();
    assert.match(await a.locator(".cardDialog .cardWords").textContent(), /전부 가져옵니다.*다음 내 차례부터/);
    await a.locator(".cardDialog").getByRole("button", { name: "닫기" }).tap();
    assert(await x.tv.evaluate(() => document.querySelectorAll("#board .closed").length === Catan.closed(state).length && Catan.closed(state).length > 0));
  };
  // The small life on the shared island: it is there, rests during a throw, goes with its key and follows the slant.
  const progress = async (x) => {
    // Progress cards are played from the card itself: at once, or with only the choices of that card.
    const [a] = x.pads;
    for (const [card, track] of [["mining", 1], ["resourceMonopoly", 0], ["alchemy", 1]]) {
      await x.tv.evaluate(([card, track]) => { Object.assign(state, { phase: "turn", turn: 0, rolled: card !== "alchemy", dice: card === "alchemy" ? [] : [3, 3], log: ["-"] }); state.players[0].progress = [{ track: 0, card: "merchantFleet" }, { track, card }]; }, [card, track]);
      await x.p.evaluate(() => push());
      await x.show("pad0");
      const open = a.locator(".cardDialog");
      if (await open.count()) await open.getByRole("button", { name: "닫기" }).tap(); // it has just come
      await a.locator("#dev .tells").last().tap();
      await open.getByRole("button", { name: "사용하기" }).tap();
      if (card !== "mining") {
        const many = await a.locator("#controls select option").count();
        assert.equal(many, card === "alchemy" ? 36 : 5, card + ": " + many);
        await a.getByRole("button", { name: "선택 확정" }).tap();
      }
      await x.p.waitForFunction(() => tv.test.table().players[0].progress.every((c) => c.card === "merchantFleet"));
    }
  };
  const life = async (x) => {
    const T = x.tv, figures = () => T.locator(".tvLife :is(canvas, .film)").count(), tools = () => T.evaluate(() => BoardTv.tools().map((t) => t[0])), press = (name) => T.evaluate((name) => BoardTv.tools().find((t) => t[0] === name)[1](), name);
    // Nothing to press lies over the map: these keys are in the bar above it.
    assert.equal(await T.locator(".map button:visible").count(), 0);
    assert.deepEqual(await tools(), ["⚙ 옵션"]);
    for (let i = 0; i < 80 && !(await T.evaluate(() => Catan.choices(state).some((c) => c[0] === "roll"))); i++) await x.p.evaluate(() => (tv.actor() < tv.plan.phones ? tv.auto() : 0)), await x.p.waitForTimeout(20);
    await x.show("tv");
    await T.evaluate(() => { BoardTv.fast = false; render(); });
    const many = await figures(), moods = () => T.evaluate(() => [...new Set([...document.querySelectorAll(".tvLife :is(canvas, .film)")].flatMap((c) => c.getAnimations()).filter((a) => a.effect.getTiming().iterations === Infinity).map((a) => a.playState))]);
    assert(many > 15 && many < 130, "figures on the island: " + many);
    await x.p.waitForFunction(() => tv.hold() === 0);
    const turn = async (name, on) => { await press("⚙ 옵션"); await T.locator(".optDialog [name=" + name + "]").setChecked(on); await T.locator(".optDialog > .primary").click(); };
    await turn("life", false);
    assert.equal(await figures(), 0);
    await turn("life", true);
    assert.equal(await figures(), many);
    await x.shot("life", "tv");
    const spot = () => T.locator(".tvLife :is(canvas, .film)").last().evaluate((c) => c.style.transform), before = await spot();
    await turn("flat", true);
    assert.notEqual(await spot(), before);
    // Seen flat the sea has other empty places: up to five fish and dolphins may come or go, nobody on land.
    assert(Math.abs(await figures() - many) <= 5, "figures seen flat: " + await figures() + " of " + many);
    await x.shot("life-flat", "tv");
    await turn("flat", false);
    // Nine steps to the end of a long game, each with a picture of its own, and the next one is there before it is needed.
    const steps = await T.evaluate(async () => {
      const out = [], full = state.tiles.filter((t) => t.res >= 0 && t.num).length;
      for (const n of islandRelief.steps) {
        state.tiles.forEach((t) => { t.grown = n; }); render();
        const level = islandRelief.wealth(state.tiles.find((t) => t.res >= 0 && t.num)), now = [...document.querySelectorAll('.ground [href*="/up-"]')].map((e) => e.getAttribute("href"));
        await Promise.all([...new Set(now)].map((src) => Object.assign(new Image(), { src }).decode()));
        out.push(level === out.length + 1 && now.length === full && now.every((h) => h.includes("-" + level + "-")));
      }
      return out;
    });
    assert.deepEqual(steps, Array(9).fill(true));
    await x.shot("life-nine", "tv");
    const early = await T.evaluate(async () => { state.tiles.forEach((t) => { t.grown = 0; }); render(); await new Promise((k) => setTimeout(k, 300)); return performance.getEntriesByType("resource").filter((e) => /up-\w+-1-/.test(e.name)).length; });
    assert(early >= 4, "the first step is not fetched ahead: " + early);
    // A land the dice chose prospers: the island shows the old one until the tile has turned over, then the new one stays.
    const grown = await T.evaluate(() => { state.tiles.forEach((t) => { t.grown = 3; }); render(); return document.querySelectorAll('.ground [href*="/up-"][href*="-2-"]').length; });
    assert.equal(grown, await T.evaluate(() => state.tiles.filter((t) => t.res >= 0 && t.num).length));
    const seat = await x.actor();
    if (seat < 2) { await x.p.evaluate((seat) => tv.act(seat, "[roll"), seat); assert.deepEqual(await moods(), ["paused"]);
      await x.p.waitForFunction(() => tv.hold() === 0, null, { timeout: 45000 });
      // A slow machine paints the end of it a moment late; but nothing of it may stay.
      await T.waitForFunction(() => !document.querySelector(".tvTile, .tvRays, .tvWave, .tvSpark, .tvWorkName"), null, { timeout: 3000 });
      const after = await T.evaluate(() => { const n = state.dice[0] + state.dice[1], lit = state.tiles.filter((t, k) => t.num === n && k !== state.robber && t.res >= 0); return { want: lit.length, three: state.tiles.filter((t) => t.grown === 4).length, big: document.querySelectorAll('.ground [href*="/up-"][href*="-3-"]').length, left: document.querySelectorAll(".tvTile, .tvRays, .tvWave, .tvSpark, .tvWorkName").length }; });
      assert.deepEqual(after, { want: after.want, three: after.want, big: after.want, left: 0 });
    }
  };
  const splendor = async (x) => {
    const pad = x.pads[0];
    // An expansion may ask for more (where a fort goes, which gem comes along) before the move is made.
    const finish = async (n) => { for (let i = 0; i < 5 && (await x.count()) === n && (await pad.locator("#modal[open]").count()); i++) await pad.locator("#modal #confirm, #modal [data-choice]").first().tap(); await x.moved(n); };
    await x.until(0);
    await x.show("pad0");
    // Three gems by tapping the bank.
    let n = await x.count();
    await pad.locator("#bank button").nth(0).tap();
    for (const k of [1, 2]) await pad.locator("#bank button").nth(k).tap();
    await x.shot("gems", "pad0");
    await pad.locator("#gemTray #take").tap();
    if (await pad.evaluate(() => !!g.mode)) await pad.locator("#gemTray #confirm").tap(); // an expansion asks once more
    await x.moved(n);
    // Reserve the top card of a deck: only my phone may know which it is.
    await x.until(0);
    n = await x.count();
    await pad.evaluate(() => commit({ kind: "blind", i: 0 }));
    await x.moved(n);
    const id = await x.tv.evaluate(() => g.players[0].held[0]);
    assert.equal(await pad.locator('#tvMine [data-mine="' + id + '"]').count(), 1);
    assert.equal(await x.pads[1].evaluate(() => g.players[0].held[0]) === id && id !== await x.pads[1].evaluate(() => catalog.find((c) => c.tier === 0).id), false);
    assert.equal(await x.tv.evaluate((id) => document.querySelectorAll('[data-card="' + id + '"],[data-mine="' + id + '"],[data-held="' + id + '"]').length, id), 0);
    // Rich enough to buy it with one tap.
    await x.until(0);
    await x.p.evaluate(() => { document.getElementById("tv").contentWindow.eval("g.players[0].tokens=[...catalog[g.players[0].held[0]].cost.slice(0,5),0];render()"); push(); });
    await x.shot("held", "pad0");
    n = await x.count();
    await pad.locator('[data-buy-mine="' + id + '"]').tap();
    await finish(n);
    assert.equal(await x.tv.evaluate((id) => g.players[0].cards.some((c) => (c.id ?? c) === id) || !g.players[0].held.includes(id), id), true);
    // Reserving an open card: the shared screen turns it face down and its record does not name it.
    await x.until(0);
    await x.tv.evaluate(() => { window.faces = 0; window.backs = 0; new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((e) => { if (e.matches?.(".card.flying, .shownCard")) faces++; if (e.matches?.(".keptCard")) backs++; }))).observe(document.body, { childList: true }); });
    n = await x.count();
    await pad.evaluate(() => commit({ kind: "reserve", i: g.market[0][0] }));
    await x.moved(n);
    const kept = await x.tv.evaluate(() => { const at = g.log.findIndex((r) => r.actor === 0), id = g.players[0].held.at(-1); return { faces, backs, msg: g.log[at].msg, shown: document.querySelectorAll('[data-card="' + id + '"]').length }; });
    assert.deepEqual([kept.faces, kept.backs, kept.shown, kept.msg], [0, await x.tv.evaluate(() => (matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 1)), 0, "공개 카드 예약"], JSON.stringify(kept));
    // The phone has the numbers of the market and no card of it; each number means the card that carries it on the TV.
    await x.until(0);
    const onTv = await x.tv.evaluate(() => [...document.querySelectorAll("#market .card[data-no]")].map((e) => [e.dataset.no, Number(e.dataset.card)]));
    assert.equal(onTv.length, await x.tv.evaluate(() => g.market.flat().length));
    assert.equal(new Set(onTv.map(([no]) => no)).size, onTv.length);
    assert.equal(await pad.locator("#market .card:visible").count(), 0);
    await x.show("pad0");
    for (const [no, id] of onTv) {
      await pad.locator('#tvKeys [data-key="' + no + '"]').tap();
      assert.equal(await pad.evaluate(() => stageState.spec.id), id, "number " + no);
      await pad.locator("#stageCancel").tap();
      await pad.waitForFunction(() => !document.getElementById("stage"));
    }
    // The bank and my gems are the same coins, in the same columns.
    const coins = await pad.evaluate(() => ["#bank [data-bank] .gem", "#tvPurse .gem"].map((q) => [...document.querySelectorAll(q)].map((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [Math.round(r.left), Math.round(r.width), c.backgroundImage]; })));
    assert.equal(coins[0].length, 6);
    assert.deepEqual(coins[0], coins[1]);
    // Gold, then a number: the card comes to my reserved cards with the gold.
    await x.p.evaluate(() => { const w = document.getElementById("tv").contentWindow; w.eval("g.players[0].held=[];g.players[0].tokens=[1,0,2,0,0,0];g.bank[5]=5;g.market.flat();render()"); push(); });
    await pad.locator('#bank [data-bank="5"]').tap();
    await x.shot("gold", "pad0");
    n = await x.count();
    const [no, want] = onTv[5];
    await pad.locator('#tvKeys [data-key="' + no + '"]').tap();
    assert.equal(await pad.locator("#buy").count(), 0);
    await x.shot("gold-card", "pad0");
    await pad.locator("#reserve").tap();
    if (await pad.evaluate(() => !!g.mode)) await pad.locator("#confirm").tap();
    await x.moved(n);
    assert.deepEqual(await x.tv.evaluate(() => [g.players[0].held, g.players[0].tokens[5]]), [[want], 1]);
    await pad.locator('#tvMine [data-mine="' + want + '"]').waitFor();
    // A card that can be paid is bought from its number.
    await x.until(0);
    const [cheap, bought] = await x.tv.evaluate(() => { const e = [...document.querySelectorAll("#market .row:last-child .card[data-no]")].find((e) => !(g.forts?.[e.dataset.card]?.seat > 0)), c = catalog[Number(e.dataset.card)]; g.players[0].tokens = [...c.cost.slice(0, 5), 0]; return [e.dataset.no, c.id]; });
    await x.p.evaluate(() => push());
    n = await x.count();
    await pad.locator('#tvKeys .can[data-key="' + cheap + '"]').tap();
    await pad.locator("#buy").tap();
    await finish(n);
    assert.equal(await x.tv.evaluate((id) => g.players[0].cards.includes(id), bought), true);
    if (!(await pad.evaluate(() => g.mode))) {
      // Two nobles would come: both show their picture, though the nobles themselves lie on the shared screen only.
      await x.until(0);
      await x.show("pad0");
      const first = await x.tv.evaluate(() => { const p = g.players[0], id = g.market[0][0]; p.bonus = [5, 5, 5, 5, 5]; p.tokens = [0, 0, 0, 0, 0, 0]; return [id, g.nobles[0], g.nobles[1]]; });
      await x.p.evaluate(() => push());
      n = await x.count();
      await pad.evaluate((id) => prepare({ kind: "buy", i: id, pay: [0, 0, 0, 0, 0, 0] }), first[0]);
      const faces = await pad.locator("#stage .lift").evaluateAll((all) => all.map((e) => Math.min(e.offsetWidth, e.offsetHeight)));
      assert(faces.length > 1 && Math.min(...faces) > 40, "nobles to choose from: " + faces);
      assert.deepEqual(await pad.locator("[data-noble]").evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().left < 0 || e.getBoundingClientRect().right > innerWidth).length), 0);
      await x.shot("nobles", "pad0");
      await pad.locator('[data-noble="' + first[2] + '"]').tap();
      await x.moved(n);
      assert.equal(await x.tv.evaluate(() => g.players[0].nobles.at(-1)), first[2]);
      // Eleven gems: one goes back before the choice is sent.
      await x.until(0);
      await x.tv.evaluate(() => { Object.assign(g.players[0], { tokens: [2, 2, 2, 2, 1, 0], bonus: [0, 0, 0, 0, 0] }); g.bank = [4, 4, 4, 4, 4, 5]; });
      await x.p.evaluate(() => push());
      n = await x.count();
      for (const k of [0, 1, 2]) await pad.locator("#bank button").nth(k).tap();
      await pad.locator("#take").tap();
      for (const k of [3, 3]) await pad.locator('#gemTray [data-drop="' + k + '"]').tap();
      await x.shot("drop", "pad0");
      await pad.locator("#gemTray #confirm").tap();
      await x.moved(n);
      assert.deepEqual(await x.tv.evaluate(() => g.players[0].tokens), [3, 3, 3, 0, 1, 0]);
    }
    // A long game: many cards over each other, three reserved, and nothing leaves its panel.
    await x.tv.evaluate(() => { const p = g.players[0]; p.cards = []; p.bonus = [0, 0, 0, 0, 0]; for (const [c, n] of [[0, 2], [1, 7], [2, 4], [3, 1]]) for (const k of catalog.filter((k) => k.color === c && !k.ability).slice(4, 4 + n)) { p.cards.push(k.id); p.bonus[c]++; } p.held = [30, 60, 80]; p.nobles = [1]; p.tokens = [3, 1, 0, 2, 1, 2]; });
    await x.p.evaluate(() => push());
    await x.shot("full", "pad0");
    assert.equal(await pad.evaluate(() => { const e = Object.assign(document.createElement("span"), { className: "tvCoin tvCoinFly" }); document.body.append(e); const at = getComputedStyle(e).position; e.remove(); return at; }), "fixed");
    const out = await pad.evaluate(() => { const bad = []; for (const i of document.querySelectorAll(".tvStack i")) { const a = i.getBoundingClientRect(), b = i.parentNode.getBoundingClientRect(); if (a.bottom > b.bottom + 1 || a.top < b.top - 1) bad.push("card"); } const m = document.querySelector("main"); if (m.scrollHeight > m.clientHeight + 1) bad.push("scroll " + (m.scrollHeight - m.clientHeight)); document.querySelectorAll("#bank button, .tvHeld button.primary, #tvKeys button").forEach((e) => { const r = e.getBoundingClientRect(); if (r.width < 38 || r.height < 34 || r.bottom > innerHeight + 1) bad.push((e.dataset.key || e.className) + " " + Math.round(r.width) + "x" + Math.round(r.height)); }); return bad; });
    assert.deepEqual(out, []);
    await x.shot("tv", "tv");
    // A tap on the shared screen shows a card but never buys, reserves or takes.
    await x.show("tv");
    n = await x.count();
    const mine = await x.tv.evaluate(() => JSON.stringify(g.players.map((p) => p.tokens)));
    await x.tv.locator("#market .card").first().tap();
    assert.equal(await x.tv.locator("#stage button.primary:visible, #modal[open] button.primary:visible").count(), 0);
    await x.shot("tv-card", "tv");
    assert.equal(await x.tv.evaluate(() => JSON.stringify(g.players.map((p) => p.tokens))) === mine || (await x.count()) > n, true);
  };
  // Century: the phone shows no card of the table, only its number, and every number is on the shared screen once.
  const numbers = async (x) => {
    const on = await x.tv.evaluate(() => [...document.querySelectorAll("[data-no]")].map((e) => (e.closest("[data-island]") ? "s" : "") + e.dataset.no));
    assert.equal(new Set(on).size, on.length, "a number appears twice");
    for (const pad of x.pads) {
      const keys = await pad.evaluate(() => ({ nos: [...document.querySelectorAll("#tvKeys [data-key]")].map((e) => e.dataset.key), seen: [...document.querySelectorAll("#orders .card, #merchants .card, #atlas [data-site]:not([data-own])")].filter((e) => e.getClientRects().length).length, flat: [...document.querySelectorAll("#tvKeys button")].filter((e) => e.offsetHeight < 44 || e.offsetWidth < 44).length }));
      assert(keys.nos.length > 5);
      assert.deepEqual(keys.nos.filter((n) => !on.includes(n)), [], "a key without its number on the TV");
      assert.deepEqual([keys.seen, keys.flat], [0, 0]);
    }
  };
  const refused = async (x) => {
    // Another seat's turn: the phone sends nothing.
    const before = await x.p.evaluate(() => sent.length), other = 1 - (await x.actor());
    await x.pads[other].evaluate(() => (BoardTv.game === "catan" ? act(["end"]) : 0));
    assert.equal(await x.p.evaluate(() => sent.length), before);
  };
  const jobs = [
    () => table("splendor-portrait", "splendor.html", "base", 4, [390, 760], splendor),
    () => table("splendor-landscape", "splendor.html", "base", 2, [844, 340], splendor, true),
    () => table("splendor-short", "splendor.html", "forts", 2, [360, 590], splendor),
    () => table("splendor-low", "splendor.html", "posts", 2, [740, 286], splendor),
    () => table("splendor-orient", "splendor.html", "orient", 3, [360, 690], splendor),
    ...[[390, 760], [740, 310]].map((size, k) => () => table("spice-" + size[0], "spice.html", "1", 3, size, async (x) => {
      await x.until(0);
      await x.show("pad0");
      const n = await x.count(), bag = await x.tv.evaluate(() => g.players[0].bag.join());
      const produce = await x.pads[0].evaluate(() => g.players[0].hand.findIndex((c) => !c.up && !c.cost.some(Boolean)));
      assert(produce >= 0);
      await x.pads[0].locator("#hand .card").nth(produce).tap();
      await x.moved(n);
      assert.notEqual(await x.tv.evaluate(() => g.players[0].bag.join()), bag);
      if (k) await x.p.waitForTimeout(700);
      await x.shot("tv", "tv");
      await numbers(x);
      // Number 6 is the free merchant: what the TV shows under it joins my hand, face up on my phone only.
      await x.until(0);
      await x.show("pad0");
      const first = await x.tv.evaluate(() => { const i = [...document.querySelectorAll("#merchants .card")].findIndex((e) => e.dataset.no === "6"); return JSON.stringify([g.market[i].cost, g.market[i].gain, g.market[i].up]); });
      let m = await x.count();
      await x.pads[0].locator('#tvKeys [data-key="6"]').tap();
      await x.moved(m);
      assert.equal(await x.tv.evaluate(() => { const c = g.players[0].hand.at(-1); return JSON.stringify([c.cost, c.gain, c.up]); }), first);
      // Number 2 is the second order; one I cannot pay is refused, one I can pay is delivered and lies in my shelf.
      await x.until(0);
      await x.tv.evaluate(() => { g.players[0].bag = [0, 0, 0, 0]; });
      await x.p.evaluate(() => push());
      m = await x.count();
      await x.pads[0].locator('#tvKeys [data-key="2"]').tap();
      await x.p.waitForTimeout(150);
      assert.equal(await x.count(), m);
      const points = await x.tv.evaluate(() => { g.players[0].bag = g.orders[1].cost.slice(); render(); return g.orders[1].vp; });
      await x.p.evaluate(() => push());
      assert(await x.pads[0].locator('#tvKeys [data-key="2"].can').count());
      await x.pads[0].locator('#tvKeys [data-key="2"]').tap();
      await x.moved(m);
      assert.equal(await x.tv.evaluate(() => g.players[0].won.at(-1).vp), points);
      await x.pads[0].locator("#tvOwn .won .card").waitFor();
      // A price to choose: the dialog names the number and does not repeat the card's picture.
      await x.until(0);
      await x.tv.evaluate(() => { g.players[0].bag = [2, 2, 2, 0]; render(); });
      await x.p.evaluate(() => push());
      await x.shot("mine", "pad0");
      await x.pads[0].locator('#tvKeys [data-key="8"]').tap();
      assert.match(await x.pads[0].locator("#modal[open] #title").textContent(), /^8번 · /);
      assert.equal(await x.pads[0].locator("#modal .detailFace").isVisible(), false);
      await x.shot("pay", "pad0");
      m = await x.count();
      for (let i = 0; i < 2; i++) await x.pads[0].locator('#modal [data-pick="pay"]:enabled').first().tap();
      await x.pads[0].locator("#modal #confirm:enabled").tap();
      await x.moved(m);
      // A long game: many cards in every pile still fit across the phone.
      await x.until(0);
      await x.tv.evaluate(() => { const c = (n) => MERCHANTS.slice(n, n + 5).map((m) => structuredClone(m)), p = g.players[0]; p.hand = c(0).concat(c(9)); p.used = c(20); p.won = POINTS.slice(0, 4).map((o) => structuredClone(o)); p.gold = 1; p.silver = 2; p.bag = [3, 2, 1, 4]; });
      await x.p.evaluate(() => push());
      await x.shot("late", "pad0");
      // The merchants under this hand stay unknown to the other phone.
      assert.equal(await x.pads[1].evaluate(() => new Set(g.players[0].hand.map((c) => JSON.stringify(c))).size <= 1), true);
      await refused(x);
    }, !!k)),
    // Dragging a hand card upwards plays it, back down it stays; a merchant is shown to everybody before it goes to its seat.
    () => table("spice-motion", "spice.html", "1", 3, [390, 760], async (x) => {
      const pad = x.pads[0], hold = async (dy, shot) => {
        const r = await pad.locator("#hand .card").first().boundingBox(), px = r.x + r.width / 2, py = r.y + r.height / 2;
        await x.p.mouse.move(px, py); await x.p.mouse.down(); await x.p.waitForTimeout(380);
        await x.p.mouse.move(px, py + dy / 2); await x.p.mouse.move(px, py + dy);
        const strip = await pad.evaluate(() => { const z = document.querySelector(".dropzone"); return { tall: z.offsetHeight, wide: z.offsetWidth, armed: z.classList.contains("armed") }; });
        if (shot) await x.shot(shot, "pad0");
        await x.p.mouse.up();
        return strip;
      };
      await x.until(0);
      await x.show("pad0");
      let n = await x.count();
      assert.equal((await hold(30)).armed, false);
      await x.p.waitForTimeout(400);
      assert.equal(await x.count(), n);
      const strip = await hold(-70, "drag");
      assert(strip.armed && strip.tall < 44 && strip.wide > 360, JSON.stringify(strip));
      await x.moved(n);
      await x.until(0);
      await x.p.evaluate(() => { tv.fast = false; });
      await x.show("tv");
      await x.p.waitForTimeout(300);
      n = await x.count();
      await pad.evaluate(() => advance({ kind: "buy", i: 0, pay: [], steps: [], n: 1, drop: [0, 0, 0, 0] }));
      await x.moved(n);
      await x.p.waitForTimeout(1000);
      const at = () => x.tv.evaluate(() => { const c = document.querySelector("#flightLayer .flying"), r = c?.getBoundingClientRect(); return r && { x: r.left + r.width / 2 - innerWidth / 2, y: r.top + r.height / 2 - innerHeight / 2, h: r.height / innerHeight, tag: document.querySelector(".flightTag")?.textContent }; });
      const middle = await at();
      assert(Math.abs(middle.x) < 4 && Math.abs(middle.y) < 4 && middle.h > .5, JSON.stringify(middle));
      assert.equal(middle.tag, "민지 · 상인 영입");
      await x.shot("reveal", "tv");
      await x.tv.waitForFunction(() => !document.querySelector("#flightLayer .flying"));
      // The next move while a card is still in the middle sends that card home at once.
      await x.p.evaluate(() => { const go = (i) => tv.act(tv.actor(), tv.pack({ kind: "buy", i: 0, pay: [], steps: [], n: 1, drop: [0, 0, 0, 0] })); go(); go(); });
      assert.equal(await x.tv.locator("#flightLayer .flying").count(), 1);
    }, true),
    ...["2", "3"].map((v) => () => table("century-" + v, "expedition.html?edition=" + v, v, 3, v === "2" ? [390, 760] : [844, 340], async (x) => {
      await x.until(0);
      await x.show("pad0");
      const n = await x.count(), site = await x.pads[0].evaluate(() => chooseMove(g).i);
      await numbers(x);
      await x.shot("start", "pad0");
      await x.pads[0].locator('#tvKeys [data-key="' + (site + 1) + '"]').tap();
      assert((await x.pads[0].locator("#modal[open] #title").textContent()).startsWith(site + 1 + "번 · "));
      await x.shot("choice", "pad0");
      assert.equal(await x.pads[0].locator("#modal[open] #body button, #modal[open] #body input").count() > 0, true);
      await x.pads[0].evaluate(() => { el("modal").close(); const { value, ...m } = chooseMove(g); advance(m); });
      await x.moved(n);
      await x.p.waitForTimeout(v === "2" ? 3500 : 0);
      await x.shot("tv", "tv");
      await x.tv.evaluate((v) => { const p = g.players[0]; p.won = (v === "2" ? portOrders : colonyOrders).slice(0, v === "2" ? 3 : 7); p.bonus = v === "2" ? ["move", "cargo"] : ["icon0", "crew"]; p.bag = [4, 3, 2, 1]; }, v);
      await x.p.evaluate(() => push());
      await x.shot("late", "pad0");
      await x.show("tv");
      const now = await x.count();
      await x.tv.locator("#atlas .site").first().dispatchEvent("click");
      assert.equal(await x.tv.locator("#modal[open]").count(), 0);
      assert.equal(await x.count() >= now, true);
    }, v === "2")),
    // My own merchants stay on the phone as cards and are played there.
    ...[[390, 760], [844, 340]].map((size) => () => table("hand-12-" + size[0], "expedition.html?combo=12", "12", 2, size, async (x) => {
      const pad = x.pads[0];
      for (let i = 0; i < 12 && !(await x.tv.evaluate(() => !g.departures && g.turn === 0)); i++) { await x.p.evaluate(() => tv.auto()); await x.p.waitForTimeout(20); }
      await x.show("pad0");
      await numbers(x);
      await x.shot("tv", "tv");
      await x.shot("mine", "pad0");
      await x.show("pad0");
      assert.equal(await pad.locator("#atlas [data-own]:visible").count(), await pad.evaluate(() => myPlayer().hand.length));
      const n = await x.count();
      await pad.locator("#atlas [data-own]").first().tap();
      assert.doesNotMatch(await pad.locator("#modal[open] #title").textContent(), /번 · /);
      await pad.locator("#modal[open] [data-option]").first().tap();
      await x.moved(n);
    })),
    ...["13", "123"].map((v) => () => table("refresh-" + v, "expedition.html?combo=" + v, v, 2, v === "13" ? [390, 760] : [844, 340], async (x) => {
      const pad = x.pads[0];
      for (let i = 0; i < 12 && !(await x.tv.evaluate(() => !g.departures && g.turn === 0 && mixSites(g).some((t, k) => t.special === "refresh" && mixOptions(g, k).length))); i++) { await x.p.evaluate(() => tv.auto()); await x.p.waitForTimeout(20); }
      await x.show("pad0");
      const cards = await x.tv.evaluate(() => g.market.join());
      await numbers(x);
      const site = await pad.evaluate(() => mixSites(g).findIndex((t) => t.special === "refresh"));
      let n = await x.count();
      await pad.locator('#tvKeys [data-key="' + (site + 1) + '"]').tap();
      await pad.locator("#modal[open] #body button").first().tap();
      await x.moved(n);
      assert(await pad.evaluate(() => mixRefresh && !!g.stagedRefresh && myTurn()));
      assert.notEqual(await pad.evaluate(() => mixPreview().market.join()), cards);
      await x.shot("fresh", "pad0");
      await x.shot("fresh-tv", "tv");
      await numbers(x);
      await x.show("pad0");
      // The added turn still belongs to the same phone, and uses the refreshed market.
      n = await x.count();
      await pad.evaluate(() => { const b = structuredClone(g), d = b.stagedRefresh; delete b.stagedRefresh; refreshMarket(b, d); const { value, ...m } = chooseMove(b); advance({ ...m, refresh: true, refreshDiscard: d }); });
      await x.moved(n);
      assert.equal(await x.tv.evaluate(() => !g.stagedRefresh && !mixRefresh && /시장 교체/.test(g.log.map((l) => l.msg).join())), true);
    })),
    ...[["classic", [390, 760]], ["sea", [844, 340]], ["knights", [360, 690]]].map(([mode, size]) => () => table("catan-" + mode, "catan.html", mode, 3, size, async (x) => {
      // The first settlement: the map leads, and a place on it is tapped.
      await x.until(0);
      await x.show("pad0");
      const pad = x.pads[0], n = await x.count();
      await x.shot("place", "pad0");
      // One tap on a rich corner comes closer, the second settles there.
      const spot = pad.locator("#board [data-good]");
      assert.equal(await spot.count(), 3);
      // A touch whose end never arrived must not make the map deaf.
      await pad.evaluate(() => $("board").dispatchEvent(new PointerEvent("pointerdown", { pointerId: 99, clientX: 90, clientY: 200, bubbles: true })));
      await spot.first().tap();
      await x.p.waitForTimeout(350);
      assert.equal(await x.count(), n);
      await x.shot("aim", "pad0");
      await pad.locator("#board [data-aimed]").tap();
      await x.moved(n);
      for (let i = 0; i < 160 && !(await x.tv.evaluate(() => state.turn === 0 && Catan.choices(state).some((c) => c[0] === "roll"))); i++) { await x.p.evaluate(() => tv.auto()); await x.p.waitForTimeout(8); }
      const roll = await x.count();
      await pad.getByRole("button", { name: "주사위 굴리기" }).tap();
      await x.moved(roll);
      await x.shot("turn", "pad0");
      await x.shot("tv", "tv");
      assert.equal(await x.tv.locator("#tvDice i").count(), 2);
      assert.equal(await pad.locator("#hand .ccCard").count(), mode === "knights" ? 8 : 5);
      await refused(x);
      if (mode === "classic") await trade(x);
    }, mode === "classic")),
    ...["classic", "sea", "knights"].map((mode) => () => table("life-" + mode, "catan.html", mode, 4, [390, 760], life, true)),
    () => table("progress", "catan.html", "knights", 3, [390, 760], async (x) => { await x.until(0); await progress(x); }),
  ];
  // The gems printed on Splendor's cards: five sizes from the screen's own keys, remembered, and never cut off by a card.
  if (!only || "gem sizes".includes(only)) jobs.push(async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" }), p = await context.newPage();
    p.setDefaultTimeout(8000);
    p.on("pageerror", (e) => errors.push("pips: " + e.message));
    const measure = async () => {
      await p.waitForFunction(() => document.querySelector("#stage iframe")?.contentWindow.BoardTv && document.querySelector("#stage iframe").contentDocument.querySelectorAll("#market .card .cost .gem").length > 11);
      return p.evaluate(() => {
        const d = document.querySelector("#stage iframe").contentDocument, cut = [];
        for (const e of d.querySelectorAll("#market .card .gem, #patrons .patron .gem")) {
          const a = e.getBoundingClientRect(), b = e.closest(".card,.patron").getBoundingClientRect();
          if (a.left < b.left - 1 || a.right > b.right + 1 || a.top < b.top - 1 || a.bottom > b.bottom + 1) cut.push(e.getAttribute("aria-label"));
        }
        const size = (q) => parseFloat(getComputedStyle(d.querySelector(q)).fontSize);
        return { cut, card: size("#market .card .cost .gem"), noble: size("#patrons .patron .gem") };
      });
    };
    for (const mode of ["base", "orient", "cities"]) for (const [width, height] of [[1280, 800], [1024, 768], [800, 1280]]) {
      await p.setViewportSize({ width, height });
      await p.goto(origin + "/board-tv.html?game=splendor&mode=" + mode);
      await measure();
      const less = p.getByRole("button", { name: "카드 보석 작게" }), more = p.getByRole("button", { name: "카드 보석 크게" }), seen = [];
      while (await less.isEnabled()) await less.click();
      for (;;) { seen.push(await measure()); if (!(await more.isEnabled())) break; await more.click(); }
      assert.equal(seen.length, 5);
      assert.deepEqual(seen.flatMap((m) => m.cut), [], mode + " " + width);
      for (let i = 1; i < 5; i++) assert.ok(seen[i].card > seen[i - 1].card && seen[i].noble >= seen[i - 1].noble, mode + " " + width + " step " + (i + 1) + JSON.stringify(seen));
    }
    await p.reload();
    assert.match(await p.locator(".pips output").innerText(), /5\/5/);
    const kept = await measure();
    await p.getByRole("button", { name: "카드 보석 작게" }).click();
    assert.ok((await measure()).card < kept.card);
    await context.close();
    done++;
    console.log("ok gem sizes");
  });
  let bad = 0;
  // Two tables at a time.
  await Promise.all([0, 1].map(async () => { for (let job; (job = jobs.shift()); ) await job().catch((e) => { bad++; console.log("FAIL " + e.stack.slice(0, 900)); if (process.env.CI) console.log("::error title=board-tv-taps::" + e.stack.slice(0, 900).replace(/\r?\n/g, "%0A")); }); }));
  await browser.close();
  server.close();
  console.log(JSON.stringify({ done, bad, errors: [...new Set(errors)].slice(0, 6) }));
  process.exit(bad || errors.length ? 1 : 0);
})();
