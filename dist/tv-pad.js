// A phone at a TV table: it joins the room from the QR code, then shows only what the shared screen wrote for this
// seat (tv-room.js): the cards in this hand and, on this player's turn, one button per legal choice. It never sees
// another seat's view, so it knows no more than a player holding real cards would.
(() => {
  const $ = (id) => document.getElementById(id);
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const query = new URLSearchParams(location.search), more = (query.get("more") || "").split(".").filter(TvRoom.validId);
  // A table for more than four phones has a second room for the rest (board-tv.mjs): this phone is in one of the two.
  // per: how many phones sit in one room. At the tables where everybody may choose at once every phone has its own.
  const per = Number(query.get("per")) || 4;
  let roomId = query.get("room"), desk = 0;
  let seat = -1, view = null, wasMine = false, lock = null, picked = null, pickedRev = -1;
  // Sound and vibration go through the ⚙ settings (tv-pad-feel.js); without it the page still plays.
  const cue = (name) => { try { TvPadFeel.cue(name); } catch {} };
  const show = (part) => { for (const id of ["padJoin", "padWait", "padPlay"]) $(id).hidden = id !== part; };
  const fail = (e) => { $("padError").textContent = e.message || String(e); $("padEnter").disabled = false; };

  async function keepAwake() {
    try { lock = await navigator.wakeLock?.request("screen"); } catch {}
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && seat >= 0) keepAwake(); });

  async function enter(name) {
    $("padEnter").disabled = true;
    $("padError").textContent = "";
    try {
      const next = async (e) => {
        const k = more.indexOf(roomId) + 1;
        if (!more[k] || !/찼습니다/.test(e.message)) throw e;
        roomId = more[k];
        desk = per * (k + 1);
        return TvRoom.join(roomId, name).catch(next);
      };
      const joined = await TvRoom.join(roomId, name).catch(next);
      seat = joined.seat;
      try { localStorage.setItem("tv-pad-name", name); } catch {}
      $("padSeat").textContent = desk + seat + 1 + "번 자리";
      const [, cards] = /^cards:(\w+)$/.exec(joined.meta.edition) || [];
      if (cards) { cardGame = cards; seated().then(cardScripts).catch(broken); } // full screen first: the browser grants it only shortly after the tap
      const [, table] = /^board:(\w+)$/.exec(joined.meta.edition) || [];
      if (table) boardReady = seated().then(() => boardScripts(table)), boardReady.catch(broken);
      const wanted = more.length ? null : joined.meta.needed; // with two rooms the TV has the full list
      waiting(0, wanted);
      show("padWait");
      keepAwake();
      TvRoom.watchSeats(roomId, (seats) => { if (!view) waiting(Object.keys(seats).length, wanted); });
      TvRoom.watchView(roomId, seat, (next) => { if (next) draw(next); }, fail);
    } catch (e) {
      show("padJoin");
      fail(e);
    }
  }
  function waiting(count, needed) {
    if (stuck) return;
    if (latest) return void $("padWait").replaceChildren(make("h2", "", "게임 화면을 불러오는 중입니다"), make("p", "", "연결이 느리면 몇 초 걸릴 수 있습니다."));
    $("padWait").replaceChildren(
      make("h2", "", desk + seat + 1 + "번 자리에 앉았습니다"),
      make("p", "", needed == null ? "다 모이면 TV에서 시작합니다." : (count || "?") + " / " + needed + "명이 모였습니다. 다 모이면 TV에서 시작합니다."),
      make("p", "", "보드는 TV 화면에서 보고, 내 카드와 선택은 이 폰에서 합니다."),
    );
  }
  function chips(items, cls) {
    const row = make("div", "pad-chips " + (cls || ""));
    for (const item of items) row.append(make("span", "pad-chip", item));
    return row;
  }
  // The original pieces (contract: view.art, and faces beside items, one per item): a hand looks as it does on the
  // game's own page. The salon tables lend their piece painter and printed-card styles; Second cards and riichi tiles
  // need only tv-pad.css and the tile atlas. Until a kit has loaded, and for any view without faces, the text chips stay.
  const kits = new Map(), kitsReady = new Map();
  function kit(v) {
    const name = String(v.art || "").split(":")[0];
    if (!kits.has(name)) {
      let load = null;
      if (name === "salon") load = (async () => {
        const sheet = document.createElement("style");
        sheet.textContent = ["salon-components.css?v=pieces-3", "salon-component-art.css?v=art-3"].map((href) => '@import url("' + href + '") layer(pieces);').join("");
        document.head.append(sheet);
        return import("./salon-material.mjs?v=atelier1");
      })();
      else if (name === "ww-tiles") load = import("./ww-tile-art.js");
      else if (name === "second") load = Promise.resolve({});
      kits.set(name, load);
      load?.then((mod) => { kitsReady.set(name, mod); if (view?.art && String(view.art).startsWith(name)) paint(view); }, () => {});
    }
    return kitsReady.get(name);
  }
  function pieces(g) {
    const mod = g.faces?.length === g.items.length && view.art && kit(view);
    if (!mod) return chips(g.items);
    const [name, id] = String(view.art).split(":");
    if (name === "salon") document.body.dataset.game = id;
    const row = make("div", "pad-faces " + name + (name === "second" ? " cards" : " row"));
    g.faces.forEach((f, i) => {
      const text = g.items[i];
      let el;
      if (name === "salon") {
        el = make("span", "piece t" + f.t, text);
        el.dataset.value = f.v;
        mod.stylePiece(el, id, f.a, f.v, f.t);
      } else if (name === "second") {
        el = make("div", "playing" + (f.r ? " red-suit" : "") + (f.v === "?" ? " back" : ""));
        el.append(make("small", "", f.n), make("strong", "", f.v));
      } else {
        el = make("span", "mah-tile" + (f.d ? " drawn" : ""), text);
        mod.decorateTile(el, f.c);
      }
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", text);
      row.append(el);
    });
    return row;
  }
  function group(title, body, cls) {
    const box = make("section", "pad-group " + (cls || ""));
    box.append(make("h3", "", title), body);
    return box;
  }
  // The popular card games show the original game's own cards, chips and sounds, have settings of their own, and need
  // their rules to name what the lifted cards can do. The original stylesheets go into a layer, so everything
  // tv-pad.css and tv-pad-cards.css say wins over them.
  let cardsReady, cardGame;
  const STYLES = { gostop: ["card-material.css?v=2", "blackjack.css?v=smooth-1"], tichu: ["card-material.css?v=2", "blackjack.css?v=smooth-1", "card-table.css?v=cards-4"] };
  // A phone's connection drops a file now and then, or leaves it hanging: each is asked for three times before the
  // player is told. A script that has run once is not asked for again.
  const PATIENCE = 8000, arrived = new Set();
  const attempt = (tag, set) => new Promise((ok, bad) => {
    const late = setTimeout(() => { tag.remove(); bad(); }, PATIENCE);
    tag.onload = () => { clearTimeout(late); ok(); };
    tag.onerror = () => { clearTimeout(late); tag.remove(); bad(); };
    set(tag);
    document.head.append(tag);
  });
  async function loadFile(src) {
    if (arrived.has(src)) return;
    const css = /\.css(\?|$)/.test(src);
    for (let n = 0; n < 3; n++) {
      const url = n ? src + (src.includes("?") ? "&" : "?") + "again=" + n : src;
      try {
        await attempt(document.createElement(css ? "link" : "script"), (tag) => { if (css) { tag.rel = "stylesheet"; tag.href = url; } else tag.src = url; });
        arrived.add(src);
        return;
      } catch { await new Promise((ok) => setTimeout(ok, 400 * (n + 1))); }
    }
    throw Error("게임 화면을 다 받지 못했습니다. 인터넷 연결을 확인하고 다시 불러오세요.");
  }
  // Sounds and music come after the table: nobody waits for them to play a card.
  async function loadSounds(list) {
    for (const src of list) {
      // The music player picks its list by the page's address; a phone plays the card tables' music.
      // Fetched ahead, so the address is another one only for a moment.
      if (src === "game-bgm.js") try { await (await fetch(src, { signal: AbortSignal.timeout?.(PATIENCE) })).text(); } catch { continue; }
      const here = src === "game-bgm.js" && location.href;
      if (here) history.replaceState(null, "", "blackjack.html");
      try { await loadFile(src); } catch {} finally { if (here) history.replaceState(null, "", here); }
    }
    try { cardAudio.warm(); } catch {}
  }
  // The buttons at the top come first, so full screen, landscape and settings are there whatever else is still loading.
  let optionsReady, stuck = false;
  const options = () => (optionsReady ??= (async () => {
    // It comes with the page (tv-pad.html); asked for again if that one got lost on the way.
    if (typeof TvPadOptions === "undefined") await loadFile("tv-pad-options.js?v=4");
    TvPadOptions.mount();
    TvPadFeel.retire(); // the card and board tables have their own phone settings (tv-pad-options.js)
  })());
  // Joining is a tap, and full screen needs one: asked for before anything else is waited for.
  const seated = () => options().then(() => TvPadOptions.start());
  function broken(e) {
    stuck = true;
    const again = make("button", "primary", "다시 불러오기");
    again.type = "button";
    again.onclick = () => location.reload();
    $("padWait").replaceChildren(make("h2", "", "화면을 불러오지 못했습니다"), make("p", "", e?.message || String(e)), again);
    show("padWait");
  }
  const cardScripts = () => (cardsReady ??= (async () => {
    const root = document.documentElement, sheet = document.createElement("style");
    root.dataset.table = { blackjack: "blackjack", tichu: "tichu", gostop: "gostop" }[cardGame] || "card-table";
    root.dataset.kit = { blackjack: "ww-22", poker: "ww-23" }[cardGame] || "";
    sheet.textContent = (STYLES[cardGame] || ["card-material.css?v=2", "blackjack.css?v=smooth-1", "ww-materials.css", "ww-component-art.css", "editions.css?v=1"]).map((href) => '@import url("' + href + '") layer(table);').join("");
    document.head.append(sheet);
    // Scripts run in this order, so they are asked for one by one; the browser fetches them all at once ahead of that.
    const table = ["worldwide-cards.js?v=cards-world-2", "ww-component-art.js", "card-table-engine.js", "hula.js?v=tv-1", "tichu.js?v=tv-1", "gostop-drag.js?v=1", "tv-pad-cards.js?v=5"];
    for (const src of table) document.head.append(Object.assign(document.createElement("link"), { rel: "preload", as: "script", href: src }));
    await loadFile("tv-pad-cards.css?v=6");
    for (const src of table) await loadFile(src);
    loadSounds(["chamber-sampler.js", "ww-music.js", "game-bgm.js", "card-audio.js?v=tv-pad-2"]);
  })());
  // Splendor, Century and Catan bring the original game's page to the phone (tv-pad-board.js).
  let boardReady;
  const boardScripts = async (table) => {
    for (const href of ["tv-pad-cards.css?v=6", "tv-pad-board.css?v=1"]) await loadFile(href);
    $("padSeat").after($("padTurn"));
    await loadFile("tv-pad-board.js?v=4");
    loadSounds(["chamber-sampler.js", "ww-music.js", "game-bgm.js", "card-audio.js?v=tv-pad-2"]);
    await TvPadBoard.open(table, (message) => request(message));
  };
  // The World tables draw this seat's own picture of the table; ww-pad.html shows it with the game's own pieces.
  let table = null;
  function drawTable() {
    const now = view;
    table ??= new Promise((ok, bad) => {
      document.body.classList.add("pad-table");
      const frame = make("iframe", "pad-frame");
      frame.title = "내 화면";
      frame.onload = () => {
        const api = frame.contentWindow.WwPad;
        if (!api) return bad(Error("게임 화면을 열지 못했습니다. 새로고침해 주세요."));
        api.onPick = (i) => { const m = view.moves.find((x) => x.i === i); if (!m || !view.mine) return false; cue("tap"); return request({ i: m.i, l: m.l }); };
        api.onWhy = (text, aim) => { if (aim) cue("tap"); else if (view.mine) cue("refused"); $("padPrompt").textContent = view.mine || aim ? text : view.prompt; };
        ok(api);
      };
      frame.src = "ww-pad.html?game=" + Number(now.game);
      $("padPlay").append(frame);
    });
    document.body.classList.toggle("pad-ended", !!now.over);
    table.then((api) => { if (view === now) api.show(now.page, now.mine); }, broken);
  }
  // The aim tables (golf, billiards, darts, carrom, curling): this seat's own table with its own controls (ww-aim.html).
  let aimTable = null;
  function drawSport() {
    aimTable ??= new Promise((ok, bad) => {
      document.body.classList.add("pad-table", "pad-sport");
      const frame = make("iframe", "pad-frame"), late = setTimeout(() => bad(Error("게임 화면을 열지 못했습니다. 새로고침해 주세요.")), 20000);
      frame.title = "내 화면";
      const ready = () => {
        const api = frame.contentWindow?.WwAim;
        if (!api) return false;
        clearTimeout(late);
        api.onShot = (shot) => request({ aim: shot });
        const feel = () => { const o = TvPadFeel.options; api.feel({ sound: o.sound, volume: o.soundVolume, vibrate: o.vibrate }); };
        feel();
        addEventListener("pad-feel", feel);
        ok(api);
        return true;
      };
      frame.onload = () => { if (!ready()) frame.contentWindow.addEventListener("ww-aim", ready, { once: true }); };
      frame.src = "ww-aim.html?game=" + Number(view.game);
      $("padPlay").append(frame);
    });
    const now = view;
    document.body.classList.toggle("pad-ended", !!now.over);
    aimTable.then((api) => { if (view === now) api.show(now); }, broken);
  }
  // The real-time tables (tennis, air hockey, tanks, Speed …): touches go straight to the TV (tv-pad-live.js, tv-link.js).
  let liveReady = null;
  function drawLive() {
    document.body.classList.add("pad-table", "pad-live");
    liveReady ??= loadFile("tv-link.js?v=1").then(() => loadFile("tv-pad-live.js?v=1"));
    const now = view;
    liveReady.then(() => { if (view === now) TvPadLive.show(now, (action) => TvRoom.send(roomId, seat, now.rev, action).then(() => true, () => false)); }, broken);
  }
  let latest, cardsDone = false, ended = false;
  function draw(next) {
    latest = next;
    if (stuck) return;
    if (next.kind === "board") {
      return boardReady.then(() => { if (latest !== next) return; view = next; show("padPlay"); $("padTitle").textContent = next.title; TvPadBoard.show(next); }).catch(broken);
    }
    if (next.kind !== "cards" || cardsDone) return paint(next);
    // Views that arrive while the scripts load replace each other: only the newest is drawn.
    waiting();
    options().then(cardScripts).then(() => { cardsDone = true; }).then(() => paint(latest)).catch(broken);
  }
  function paint(next) {
    view = next;
    show("padPlay");
    $("padTitle").textContent = view.title;
    $("padSeat").textContent = view.name + " · " + (view.seat + 1) + "번 자리";
    const live = view.kind === "live";
    if (!live) {
      document.body.classList.toggle("mine", view.mine);
      $("padTurn").textContent = view.turn;
      $("padPrompt").textContent = view.prompt;
    }
    const cards = view.kind === "cards", over = !!view.over;
    // Being asked for the next deal is not a turn: the result has its own signal.
    if (cards) {
      if (over && !ended) TvPadOptions.result(view.over.win);
      else if (view.mine && !wasMine && !over) TvPadOptions.turn();
    } else {
      // Other tables: the phone's own settings (tv-pad-feel.js). Boards bring the original page and its own signals.
      // At a real-time table "mine" only means that the TV waits for this phone's half of the handshake.
      if (view.mine && !wasMine && !live) cue("turn");
      if (over && !ended) cue(view.over.win ? "win" : view.over.win === false ? "lose" : "end");
    }
    ended = over;
    wasMine = view.mine && !(cards && over);

    const hand = $("padHand");
    hand.replaceChildren();
    if (view.over) {
      const box = make("div", "pad-over" + (view.over.win ? " win" : ""));
      box.append(make("strong", "", view.over.title));
      for (const line of view.over.lines) box.append(make("div", "", line));
      hand.append(box);
    }
    if (view.hand?.items?.length) hand.append(group(view.hand.label, pieces(view.hand), "pad-hand"));
    for (const g of view.info.filter((g) => g.secret)) hand.append(group(g.label, pieces(g), "pad-hand"));

    document.body.classList.toggle("bj", !!view.shoe);
    if (view.kind === "cards") TvPadCards.draw(view, { hand, moves: $("padMoves") }, (a, b) => request({ a }, b));
    else if (view.kind === "aim") drawAim();
    else if (view.kind === "table") drawTable();
    else if (view.kind === "sport") drawSport();
    else if (live) drawLive();
    else drawMoves();

    const info = $("padInfo").querySelector("div");
    info.replaceChildren(...view.info.filter((g) => !g.secret).map((g) => group(g.label, chips(g.items))));
    $("padLog").replaceChildren(...view.log.map((line) => make("li", "", line)));
  }
  // Many choices in several groups (a tile, then where to put it) come in two steps: the group first, then its choices.
  // Choices named like board squares (A1, B3) are laid out as the board's grid so they match the TV.
  function drawMoves() {
    const moves = $("padMoves");
    moves.replaceChildren();
    const byGroup = new Map();
    // A "back" choice (contract: back:true) undoes a part picked on the PC; it stays out of the groups and sits below.
    const backs = view.moves.filter((m) => m.back), list = view.moves.filter((m) => !m.back);
    for (const m of list) {
      if (!byGroup.has(m.group)) byGroup.set(m.group, []);
      byGroup.get(m.group).push(m);
    }
    if (picked != null && (!byGroup.has(picked) || view.rev !== pickedRev)) picked = null;
    const steps = list.length > 12 && byGroup.size > 1;
    if (steps && picked == null) {
      const grid = make("div", "pad-moves wide");
      for (const [name, list] of byGroup) {
        const b = make("button", "pad-step", name + "  ·  " + list.length + "가지");
        b.type = "button";
        b.onclick = () => { picked = name; pickedRev = view.rev; drawMoves(); };
        grid.append(b);
      }
      moves.append(group("먼저 고르기", grid));
      return;
    }
    for (const [name, list] of byGroup) {
      if (steps && name !== picked) continue;
      moves.append(group(name === "선택" ? "고르기" : name, squares(list) || buttons(list)));
    }
    for (const m of backs) {
      const undo = make("button", "pad-back", m.label);
      undo.type = "button";
      undo.onclick = () => choose(m, undo);
      moves.append(undo);
    }
    if (steps) {
      const back = make("button", "pad-back", "← 다른 것 고르기");
      back.type = "button";
      back.onclick = () => { picked = null; drawMoves(); };
      moves.append(back);
    }
  }
  // An aim pad (bowling): the lane seen from the foul line. Put a finger on the ball's spot and push it up the lane;
  // the speed of the swipe is the power, its end the direction, a curve in it the hook. Sent as numbers for the TV to play:
  // s where the ball starts (-1..1 across), d the slope (across over along, in lane units), p power 0..1, h hook -1..1.
  function drawAim() {
    const box = $("padMoves");
    if (!view.mine || !view.aim) { box.replaceChildren(); return; }
    if (box.querySelector(".pad-aim")?.dataset.rev === String(view.rev)) return;
    const pad = make("div", "pad-aim"), ball = make("span", "pad-aim-ball"), hint = make("span", "pad-aim-hint", "↑ 밀어서 굴리기");
    pad.dataset.rev = view.rev;
    const pins = make("div", "pad-aim-pins", "핀 " + view.aim.pins + "개 · " + view.aim.ball + "구째");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), trail = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    svg.append(trail);
    pad.append(svg, pins, hint, ball);
    box.replaceChildren(pad);
    let path = null, sent = false;
    const at = (e) => { const r = pad.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, t: performance.now(), w: r.width, h: r.height }; };
    const place = (x) => { ball.style.left = x * 100 + "%"; };
    place(0.5);
    pad.addEventListener("pointerdown", (e) => {
      if (sent) return;
      const p = at(e);
      if (p.y < 0.45) return;
      pad.setPointerCapture?.(e.pointerId);
      path = [p];
      place(p.x);
      ball.style.top = p.y * 100 + "%";
    });
    pad.addEventListener("pointermove", (e) => {
      if (!path) return;
      const p = at(e);
      path.push(p);
      if (path.length > 120) path.splice(1, 1);
      trail.setAttribute("points", path.map((q) => q.x * q.w + "," + q.y * q.h).join(" "));
      ball.style.left = p.x * 100 + "%";
      ball.style.top = p.y * 100 + "%";
    });
    const cancel = () => { path = null; trail.setAttribute("points", ""); ball.style.top = ""; place(0.5); };
    pad.addEventListener("pointercancel", cancel);
    pad.addEventListener("pointerup", async (e) => {
      if (!path) return;
      const p = at(e), first = path[0], along = first.y - p.y;
      if (path[path.length - 1] !== p) path.push(p);
      if (along < 0.15) { cancel(); hint.textContent = "더 길게 위로 밀어 주세요"; return; }
      const seconds = Math.max(0.08, (p.t - first.t) / 1000), lane = (x) => (x - 0.5) * 280;
      const shot = {
        s: Math.round(Math.max(-1, Math.min(1, lane(first.x) / 90)) * 1000) / 1000,
        d: Math.round(((lane(p.x) - lane(first.x)) / (along * 640)) * 1000) / 1000,
        p: Math.round(Math.max(0.1, Math.min(1, along / seconds / 2)) * 1000) / 1000,
        h: Math.round(curl(path) * 1000) / 1000,
      };
      path = null;
      sent = true;
      hint.textContent = "굴리는 중…";
      cue("roll");
      await request({ aim: shot });
    });
  }
  // The swipe's turn, as on the table: the heading of its last third against its first third.
  function curl(path) {
    const n = path.length;
    if (n < 6) return 0;
    const k = Math.max(2, Math.floor(n / 3)), px = (q) => ({ x: q.x * q.w, y: q.y * q.h });
    const a0 = px(path[0]), a1 = px(path[k]), b0 = px(path[n - 1 - k]), b1 = px(path[n - 1]);
    const d1 = { x: a1.x - a0.x, y: a1.y - a0.y }, d2 = { x: b1.x - b0.x, y: b1.y - b0.y };
    const turn = Math.atan2(d1.x * d2.y - d1.y * d2.x, d1.x * d2.x + d1.y * d2.y);
    return Math.abs(turn) < 0.1 ? 0 : Math.max(-1, Math.min(1, turn / 0.6));
  }
  function moveButton(m) {
    const b = make("button", "", m.label);
    b.type = "button";
    b.onclick = () => choose(m, b);
    return b;
  }
  function buttons(list) {
    const grid = make("div", "pad-moves" + (list.some((m) => m.label.length > 9) ? " wide" : ""));
    grid.append(...list.map(moveButton));
    return grid;
  }
  function squares(list) {
    const at = list.map((m) => /^([A-H])([1-9])$/.exec(m.label));
    // With the board's squares known (view.cells) even one choice is shown on the board, so a later step keeps its place.
    if ((list.length < 4 && !view.cells) || at.some((x) => !x)) return null;
    // The squares named in view.cells widen the grid to the whole board (a full column has no choices left).
    const named = [...at, ...Object.keys(view.cells || {}).map((k) => /^([A-H])([1-9])$/.exec(k)).filter(Boolean)];
    let cols = Math.max(...named.map((x) => x[1].charCodeAt(0) - 64)), rows = Math.max(...named.map((x) => Number(x[2])));
    // The board's own size (contract: size {cols, rows}, optional) keeps empty edge columns and rows in place.
    if (view.size?.cols >= cols && view.size?.rows >= rows && view.size.cols <= 8 && view.size.rows <= 9) ({ cols, rows } = view.size);
    const grid = make("div", "pad-squares");
    grid.style.gridTemplateColumns = "repeat(" + cols + ",1fr)";
    const cells = new Map(list.map((m, k) => [at[k][0], m]));
    for (let r = 1; r <= rows; r++)
      for (let c = 1; c <= cols; c++) {
        const m = cells.get(String.fromCharCode(64 + c) + r);
        const name = String.fromCharCode(64 + c) + r, what = view.cells?.[name];
        const cell = m ? moveButton(m) : make("span", "pad-taken", name);
        // What stands on the square (tv-pad contract: cells {A1: text}, optional).
        if (what) { cell.classList.add("pad-cell"); cell.append(make("small", "", what)); }
        grid.append(cell);
      }
    return grid;
  }
  async function choose(m, b) {
    if (!view?.mine) return;
    picked = null;
    cue("tap");
    b.textContent = m.label + " …";
    await request({ i: m.i, l: m.l });
  }
  async function request(action) {
    if (!view?.mine) return false;
    $("padMoves").classList.add("pad-sending");
    try {
      await TvRoom.send(roomId, seat, view.rev, action);
      cue("sent");
      return true;
    } catch {
      cue("refused");
      // Refused when the table had already moved on: the fresh view replaces these buttons.
      $("padPrompt").textContent = "TV 화면이 바뀌었습니다. 다시 골라 주세요.";
      return false;
    } finally {
      $("padMoves").classList.remove("pad-sending");
    }
  }

  $("padEnter").onclick = () => enter($("padName").value);
  $("padName").addEventListener("keydown", (e) => { if (e.key === "Enter") enter($("padName").value); });
  try { $("padName").value = localStorage.getItem("tv-pad-name") || ""; } catch {}
  if (!TvRoom.validId(roomId)) { fail(Error("참가 주소가 올바르지 않습니다. TV 화면의 QR 코드를 다시 찍어 주세요.")); $("padEnter").disabled = true; return; }
  // The same phone coming back (a reload, a locked screen) takes its seat again without being asked its name.
  // The buttons at the top are there before joining too: what is played at this table says which ones it has.
  (async () => {
    const { db, database } = await TvRoom.connect();
    const edition = (await db.get(db.ref(database, "ceptRooms/" + roomId + "/meta/edition"))).val();
    if (/^(cards|board):/.test(edition)) await options();
  })().catch(() => {});
  const back = async () => {
    const mine = await TvRoom.seatOf(roomId);
    if (mine >= 0) return mine;
    let there = mine;
    for (const [k, id] of more.entries()) {
      there = await TvRoom.seatOf(id);
      if (there >= 0) { roomId = id; desk = per * (k + 1); break; }
    }
    return there;
  };
  back().then((mine) => { if (mine >= 0) enter($("padName").value); }).catch(fail);
})();
