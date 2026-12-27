// The phone's part of the popular card games (card-tv.mjs): the hand as real cards. A tap lifts a card and the buttons
// under the hand say what the lifted cards can do, so nothing is played by a single stray tap. The table checks every
// request again; the rules used here (hula.js, tichu.js) only decide which buttons to show.
const TvPadCards = (() => {
  const SUITS = ["♠", "♥", "♣", "♦"], RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const SPECIAL = [["雀", "마작"], ["犬", "개"], ["鳳", "봉황"], ["龍", "용"]];
  const rankWord = (n) => ({ 11: "J", 12: "Q", 13: "K", 14: "A" })[n] || String(n);
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const month = (c) => (c < 0 || c >= 48 ? 0 : c >= 44 ? 11 : c >= 40 ? 12 : 1 + (c >> 2));
  const hwatu = (c) => (c < 0 ? "art/worldwide/hwatu-classic/57.webp" : c >= 48 ? "art/worldwide/hwatu-classic/" + (c === 50 ? 48 : c) + ".webp" : "rh-hwatu-korean/" + c + ".webp?v=sheet-1");
  let view, send, handBox, moveBox, picked = [], raise = null, raiseRev = -1, wish = 0;

  function face(c, cls) {
    const tap = cls === "tap", e = make(tap ? "button" : "span", "pc");
    if (tap) e.type = "button";
    if (view.deck === "hwatu") {
      e.classList.add("hw");
      const img = new Image();
      img.src = hwatu(c);
      img.alt = month(c) ? month(c) + "월" : c < 0 ? "뒤집기" : "보너스";
      e.append(img, make("small", "", img.alt));
      if (view.marks?.includes(c)) e.classList.add("match");
    } else if (c >= 52) {
      e.classList.add("sp", "s" + c);
      e.append(make("b", "", SPECIAL[c - 52][0]), make("small", "", SPECIAL[c - 52][1]));
    } else {
      if (Math.floor(c / 13) % 2) e.classList.add("red");
      e.append(make("b", "", RANKS[c % 13]), make("i", "", SUITS[Math.floor(c / 13)]));
    }
    return e;
  }
  function draw(next, boxes, onSend) {
    view = next;
    send = onSend;
    [handBox, moveBox] = [boxes.hand, boxes.moves];
    // A lifted card stays lifted while others play, until it leaves the hand.
    picked = view.select ? picked.filter((c) => view.hand.includes(c)) : [];
    if (view.rev !== raiseRev) raise = null;
    paint();
  }
  function paint() {
    handBox.querySelector(".pc-hand")?.remove();
    if (view.hand.length) {
      const row = make("div", "pc-hand" + (view.hand.length > 8 ? " many" : ""));
      view.hand.forEach((c) => {
        const at = picked.indexOf(c), e = face(c, view.select ? "tap" : "");
        if (view.select) {
          e.setAttribute("aria-pressed", String(at >= 0));
          if (at >= 0 && view.select.game === "exchange") e.append(make("em", "", String(at + 1)));
          e.onclick = () => tap(c);
        }
        row.append(e);
      });
      handBox.append(row);
    }
    moveBox.replaceChildren();
    if (view.select) selection();
    if (view.range) sizer();
    const groups = new Map();
    for (const m of view.moves) groups.set(m.group, [...(groups.get(m.group) || []), m]);
    for (const [name, list] of groups) {
      const box = make("section", "pad-group"), grid = make("div", "pad-moves" + (list.some((m) => m.label.length > 9) ? " wide" : ""));
      if (name !== "선택") box.append(make("h3", "", name));
      list.forEach((m) => grid.append(key(m.label, m.a, m.img)));
      box.append(grid);
      moveBox.append(box);
    }
  }
  function tap(c) {
    const game = view.select.game;
    if (picked.includes(c)) picked = picked.filter((x) => x !== c);
    else if (game === "hwatu") picked = [c];
    else if (game !== "exchange" || picked.length < 3) picked = [...picked, c];
    navigator.vibrate?.(10);
    paint();
  }
  function key(label, action, img, primary) {
    const b = make("button", primary ? "main" : "");
    b.type = "button";
    if (img !== undefined) {
      const i = new Image();
      i.src = hwatu(img);
      i.alt = "";
      b.append(i);
    }
    b.append(make("span", "", label));
    b.onclick = () => send(typeof action === "function" ? action() : action, b);
    return b;
  }
  function selection() {
    const s = view.select, keys = [], note = make("p", "pc-note");
    const same = (cards) => cards.length === picked.length && cards.every((c) => picked.includes(c));
    if (s.game === "exchange") {
      note.textContent = s.to.map((name, i) => i + 1 + " " + name + (picked[i] === undefined ? "" : " ✓")).join("  →  ");
      if (s.on && picked.length === 3) keys.push(key("이 세 장 건네기", picked.slice(), undefined, true));
    }
    if (s.game === "hwatu") {
      const list = s.options[picked[0]] || [];
      if (s.on && !picked.length) note.textContent = "패를 누르면 낼 수 있는 방법이 나옵니다.";
      if (s.on) list.forEach((m, i) => keys.push(key(m.label, m.a, m.img, !i)));
    }
    if (s.game === "hula" && s.on) {
      if (!picked.length) note.textContent = "카드를 눌러 고르세요. 여러 장도 고를 수 있습니다.";
      else {
        if (Hula.meld(picked)) keys.push(key("등록 · " + picked.length + "장", { kind: "meld", cards: picked.slice() }, undefined, true));
        if (picked.length === 1) {
          if (s.open) s.groups.forEach((m, group) => { if (Hula.fits(m.cards, picked[0])) keys.push(key(m.label + "에 붙이기", { kind: "attach", group, cards: picked.slice() })); });
          keys.push(key("이 카드 버리기", { kind: "discard", cards: picked.slice() }));
        }
        if (!keys.length) note.textContent = "등록은 같은 숫자 3장 이상, 같은 무늬 연속 3장 이상, 또는 7 한 장입니다.";
      }
    }
    if (s.game === "tichu" && s.on) {
      const table = { phase: "play", turn: s.turn ? 0 : 1, top: s.top, wish: s.wish, p: [{ hand: view.hand }] };
      const legal = Tichu.legal(table, 0), found = legal.filter((m) => same(m.cards));
      if (found.length && picked.includes(Tichu.M)) {
        const label = make("label", "pc-wish", "소원 숫자 "), list = make("select");
        list.add(new Option("없음", 0));
        for (let n = 2; n <= 14; n++) list.add(new Option(rankWord(n), n));
        list.value = String(wish);
        list.onchange = () => { wish = Number(list.value); };
        label.append(list);
        moveBox.append(label);
      }
      for (const m of found) keys.push(key((s.turn ? "" : "폭탄 · ") + Tichu.labels[m.type] + (found.length > 1 ? " " + rankWord(Math.floor(m.high)) : "") + " 내기",
        () => ({ c: m.cards, t: m.type, h: m.high, w: m.cards.includes(Tichu.M) ? wish : 0 }), undefined, true));
      if (legal.length) {
        const hint = make("button", "", "가능한 패 보기");
        hint.type = "button";
        hint.onclick = () => { picked = legal[(legal.findIndex((m) => same(m.cards)) + 1) % legal.length].cards.slice(); paint(); };
        keys.push(hint);
      }
      note.textContent = !legal.length ? "낼 수 있는 패가 없습니다." : picked.length && !found.length ? "고른 " + picked.length + "장은 지금 낼 수 없습니다." : "";
    }
    if (note.textContent) moveBox.append(note);
    if (keys.length) {
      const grid = make("div", "pad-moves wide");
      grid.append(...keys);
      moveBox.append(grid);
    }
  }
  // No-limit poker: the slider and its presets only set the amount; the button under them names it and sends it.
  function sizer() {
    const r = view.range, box = make("section", "pad-group"), slider = make("input"), presets = make("div", "pc-presets");
    raise ??= r.min;
    raiseRev = view.rev;
    Object.assign(slider, { type: "range", min: r.min, max: r.max, step: 1 });
    slider.value = raise;
    slider.setAttribute("aria-label", "베팅 금액");
    const go = key("", () => ({ act: "raise", to: raise }));
    const label = () => { go.querySelector("span").textContent = raise >= r.max ? "올인 " + raise + "칩" : r.act + " " + raise + "칩"; };
    slider.oninput = () => { const v = Number(slider.value); raise = v <= r.min || v >= r.max ? v : 5 * Math.round(v / 5); raise = Math.min(r.max, Math.max(r.min, raise)); label(); };
    for (const [name, to] of r.presets) {
      const b = make("button", "", name);
      b.type = "button";
      b.onclick = () => { raise = to; slider.value = to; label(); };
      presets.append(b);
    }
    label();
    const grid = make("div", "pad-moves wide");
    grid.append(go);
    box.append(make("h3", "", "금액 정하기"), slider, presets, grid);
    moveBox.append(box);
  }
  return { draw };
})();
