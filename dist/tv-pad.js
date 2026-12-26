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
  let seat = -1, view = null, wasMine = false, lock = null;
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
  function draw(next) {
    view = next;
    show("padPlay");
    $("padTitle").textContent = view.title;
    $("padSeat").textContent = view.name + " · " + (view.seat + 1) + "번 자리";
    document.body.classList.toggle("mine", view.mine);
    $("padTurn").textContent = view.turn;
    $("padPrompt").textContent = view.prompt;
    if (view.mine && !wasMine) navigator.vibrate?.([60, 40, 60]);
    wasMine = view.mine;

    const hand = $("padHand");
    hand.replaceChildren();
    if (view.over) {
      const box = make("div", "pad-over" + (view.over.win ? " win" : ""));
      box.append(make("strong", "", view.over.title));
      for (const line of view.over.lines) box.append(make("div", "", line));
      hand.append(box);
    }
    if (view.hand?.items.length) hand.append(group(view.hand.label, chips(view.hand.items), "pad-hand"));
    for (const g of view.info.filter((g) => g.secret)) hand.append(group(g.label, chips(g.items), "pad-hand"));

    const moves = $("padMoves");
    moves.replaceChildren();
    const byGroup = new Map();
    for (const m of view.moves) {
      if (!byGroup.has(m.group)) byGroup.set(m.group, []);
      byGroup.get(m.group).push(m);
    }
    for (const [name, list] of byGroup) {
      const grid = make("div", "pad-moves" + (list.some((m) => m.label.length > 9) ? " wide" : ""));
      for (const m of list) {
        const b = make("button", "", m.label);
        b.type = "button";
        b.onclick = () => choose(m, b);
        grid.append(b);
      }
      moves.append(group(name === "선택" ? "고르기" : name, grid));
    }

    const info = $("padInfo").querySelector("div");
    info.replaceChildren(...view.info.filter((g) => !g.secret).map((g) => group(g.label, chips(g.items))));
    $("padLog").replaceChildren(...view.log.map((line) => make("li", "", line)));
  }
  async function choose(m, b) {
    if (!view?.mine) return;
    $("padMoves").classList.add("pad-sending");
    b.textContent = m.label + " …";
    try {
      await TvRoom.send(roomId, seat, view.rev, { i: m.i, l: m.l });
    } catch {
      // Refused when the table had already moved on: the fresh view replaces these buttons.
      $("padPrompt").textContent = "TV 화면이 바뀌었습니다. 다시 골라 주세요.";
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
