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
  const roomId = new URLSearchParams(location.search).get("room");
  let seat = -1, view = null, wasMine = false, lock = null, picked = null, pickedRev = -1;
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
      const joined = await TvRoom.join(roomId, name);
      seat = joined.seat;
      try { localStorage.setItem("tv-pad-name", name); } catch {}
      $("padSeat").textContent = seat + 1 + "번 자리";
      const [, cards] = /^cards:(\w+)$/.exec(joined.meta.edition) || [];
      if (cards) { cardGame = cards; cardScripts().then(() => TvPadOptions.start()).catch(fail); }
      const [, table] = /^board:(\w+)$/.exec(joined.meta.edition) || [];
      if (table) boardScripts(table).then(() => TvPadOptions.start()).catch(fail);
      waiting(0, joined.meta.needed);
      show("padWait");
      keepAwake();
      TvRoom.watchSeats(roomId, (seats) => { if (!view) waiting(Object.keys(seats).length, joined.meta.needed); });
      TvRoom.watchView(roomId, seat, (next) => { if (next) draw(next); }, fail);
    } catch (e) {
      show("padJoin");
      fail(e);
    }
  }
  function waiting(count, needed) {
    $("padWait").replaceChildren(
      make("h2", "", seat + 1 + "번 자리에 앉았습니다"),
      make("p", "", (count || "?") + " / " + needed + "명이 모였습니다. 다 모이면 TV에서 시작합니다."),
      make("p", "", "보드는 TV 화면에서 보고, 내 카드와 선택은 이 폰에서 합니다."),
    );
  }
  function chips(items, cls) {
    const row = make("div", "pad-chips " + (cls || ""));
    for (const item of items) row.append(make("span", "pad-chip", item));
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
  const STYLES = { gostop: ["card-material.css?v=1", "blackjack.css?v=voice-samples-1"], tichu: ["card-material.css?v=1", "blackjack.css?v=cards-world-4", "card-table.css?v=cards-4"] };
  const loadScript = (src) => new Promise((ok, bad) => {
    const tag = document.createElement("script");
    tag.src = src;
    tag.onload = ok;
    tag.onerror = () => { cardsReady = null; bad(Error("카드 화면을 불러오지 못했습니다. 새로고침해 주세요.")); };
    document.head.append(tag);
  });
  const cardScripts = () => (cardsReady ??= (async () => {
    const root = document.documentElement, sheet = document.createElement("style"), own = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "tv-pad-cards.css?v=1" });
    const styled = new Promise((ok) => { own.onload = own.onerror = ok; });
    root.dataset.table = { blackjack: "blackjack", tichu: "tichu", gostop: "gostop" }[cardGame] || "card-table";
    root.dataset.kit = { blackjack: "ww-22", poker: "ww-23" }[cardGame] || "";
    sheet.textContent = (STYLES[cardGame] || ["card-material.css?v=1", "blackjack.css?v=voice-samples-1", "ww-materials.css", "ww-component-art.css", "editions.css?v=1"]).map((href) => '@import url("' + href + '") layer(table);').join("");
    document.head.append(sheet, own);
    await loadScript("tv-pad-options.js?v=2");
    TvPadOptions.mount();
    for (const src of ["worldwide-cards.js?v=cards-world-2", "ww-component-art.js", "chamber-sampler.js", "ww-music.js", "game-bgm.js", "card-audio.js?v=tv-pad-1", "card-table-engine.js", "hula.js?v=tv-1", "tichu.js?v=tv-1", "tv-pad-cards.js?v=2"]) {
      // The music player picks its list by the page's address; a phone plays the card tables' music.
      const here = src === "game-bgm.js" && location.href;
      if (here) history.replaceState(null, "", "blackjack.html");
      try { await loadScript(src); } finally { if (here) history.replaceState(null, "", here); }
    }
    await styled;
  })());
  // Splendor, Century and Catan bring the original game's page to the phone (tv-pad-board.js).
  let boardReady;
  const boardScripts = (table) => (boardReady ??= (async () => {
    for (const href of ["tv-pad-cards.css?v=1", "tv-pad-board.css?v=1"]) {
      const sheet = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
      const styled = new Promise((ok) => { sheet.onload = sheet.onerror = ok; });
      document.head.append(sheet);
      await styled;
    }
    await loadScript("tv-pad-options.js?v=2");
    TvPadOptions.mount();
    $("padSeat").after($("padTurn"));
    for (const src of ["chamber-sampler.js", "ww-music.js", "game-bgm.js", "card-audio.js?v=tv-pad-1", "tv-pad-board.js?v=1"]) await loadScript(src);
    await TvPadBoard.open(table, (message) => request(message));
  })());
  let latest, cardsDone = false, ended = false;
  function draw(next) {
    latest = next;
    if (next.kind === "board") {
      return boardReady.then(() => { if (latest !== next) return; view = next; show("padPlay"); $("padTitle").textContent = next.title; TvPadBoard.show(next); }).catch((e) => { show("padJoin"); fail(e); });
    }
    if (next.kind !== "cards" || cardsDone) return paint(next);
    // Views that arrive while the scripts load replace each other: only the newest is drawn.
    cardScripts().then(() => { cardsDone = true; }).then(() => paint(latest)).catch((e) => { show("padJoin"); fail(e); });
  }
  function paint(next) {
    view = next;
    show("padPlay");
    $("padTitle").textContent = view.title;
    $("padSeat").textContent = view.name + " · " + (view.seat + 1) + "번 자리";
    document.body.classList.toggle("mine", view.mine);
    $("padTurn").textContent = view.turn;
    $("padPrompt").textContent = view.prompt;
    const cards = view.kind === "cards", over = !!view.over;
    // Being asked for the next deal is not a turn: the result has its own signal.
    if (cards) {
      if (over && !ended) TvPadOptions.result(view.over.win);
      else if (view.mine && !wasMine && !over) TvPadOptions.turn();
    } else if (view.mine && !wasMine) navigator.vibrate?.([60, 40, 60]);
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
    if (view.hand?.items?.length) hand.append(group(view.hand.label, chips(view.hand.items), "pad-hand"));
    for (const g of view.info.filter((g) => g.secret)) hand.append(group(g.label, chips(g.items), "pad-hand"));

    if (view.kind === "cards") TvPadCards.draw(view, { hand, moves: $("padMoves") }, (a, b) => request({ a }, b));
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
    for (const m of view.moves) {
      if (!byGroup.has(m.group)) byGroup.set(m.group, []);
      byGroup.get(m.group).push(m);
    }
    if (picked != null && (!byGroup.has(picked) || view.rev !== pickedRev)) picked = null;
    const steps = view.moves.length > 12 && byGroup.size > 1;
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
    if (steps) {
      const back = make("button", "pad-back", "← 다른 것 고르기");
      back.type = "button";
      back.onclick = () => { picked = null; drawMoves(); };
      moves.append(back);
    }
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
    if (list.length < 4 || at.some((x) => !x)) return null;
    const cols = Math.max(...at.map((x) => x[1].charCodeAt(0) - 64)), rows = Math.max(...at.map((x) => Number(x[2])));
    const grid = make("div", "pad-squares");
    grid.style.gridTemplateColumns = "repeat(" + cols + ",1fr)";
    const cells = new Map(list.map((m, k) => [at[k][0], m]));
    for (let r = 1; r <= rows; r++)
      for (let c = 1; c <= cols; c++) {
        const m = cells.get(String.fromCharCode(64 + c) + r);
        grid.append(m ? moveButton(m) : make("span", "pad-taken", String.fromCharCode(64 + c) + r));
      }
    return grid;
  }
  async function choose(m, b) {
    if (!view?.mine) return;
    picked = null;
    b.textContent = m.label + " …";
    await request({ i: m.i, l: m.l });
  }
  async function request(action) {
    if (!view?.mine) return false;
    $("padMoves").classList.add("pad-sending");
    try {
      await TvRoom.send(roomId, seat, view.rev, action);
      return true;
    } catch {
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
  TvRoom.seatOf(roomId).then((mine) => { if (mine >= 0) enter($("padName").value); }).catch(fail);
})();
