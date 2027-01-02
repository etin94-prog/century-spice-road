// The phone's part of the popular card games (card-tv.mjs): the hand in the original game's own cards, and the player's
// money in its clay chips. A tap lifts a card and the buttons under the hand say what the lifted cards can do. GoStop
// plays as at its own table: a tap or a pull forward (gostop-drag.js) plays the card, and a choice between two piles is
// made on the piles themselves; only a shake, a bomb, go and stop are asked with buttons. The table checks every request again; the rules used here (hula.js,
// tichu.js) only decide which buttons to show. The shared screen uses TvPadCards.chips for its stacks.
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
  let view, send, handBox, moveBox, picked = [], raise = null, raiseRev = -1, wish = 0, held = new Set(), bet = null, betRev = -1, lastBet = null;
  const feel = (kind, sound) => { if (typeof TvPadOptions !== "undefined") TvPadOptions.feel(kind, sound); };

  // ---- Chips ----------------------------------------------------------------------------------------------------------
  // The original table's chips (blackjack.css): its five values keep their colours.
  const VALUES = [100, 50, 20, 10, 2], TONE = { 2: 0, 10: 1, 20: 2, 50: 3, 100: 4 };
  const chip = (v, tag = "span") => {
    const e = make(tag, "chip tone" + TONE[v] + (v > 99 ? " wide" : ""));
    if (tag === "button") e.type = "button";
    e.append(make("b", "", String(v)));
    return e;
  };
  const stack = (v, count) => {
    const e = make("span", "chipStack");
    for (let i = 0; i < count; i++) e.append(chip(v));
    return e;
  };
  // An amount as the fewest chips, in stacks of at most five; cap: how many stacks fit.
  function chips(amount, cap = 9) {
    const box = make("span", "chipStacks");
    box.setAttribute("aria-hidden", "true");
    let left = amount;
    for (const v of VALUES) {
      for (let count = Math.floor(left / v); count > 0 && box.children.length < cap; count -= 5) box.append(stack(v, Math.min(5, count)));
      left %= v;
    }
    return box;
  }
  // The same money as a player would keep it: small change first, the rest in large chips.
  function purse(amount) {
    const count = { 2: 0, 10: 0, 20: 0, 50: 0, 100: 0 };
    let left = Math.floor(amount / 2) * 2;
    for (const [v, want] of [[2, 5], [10, 4], [20, 5], [50, 3]]) { count[v] = Math.min(want, Math.floor(left / v)); left -= count[v] * v; }
    for (const v of VALUES) { const n = Math.floor(left / v); count[v] += n; left -= n * v; }
    return count;
  }
  // What this player owns: one pile per value with its count. onTap(v) makes the piles spendable.
  function rack(amount, onTap) {
    const box = make("div", "pc-rack" + (onTap ? "" : " still")), count = purse(amount);
    for (const v of VALUES) {
      const pile = make(onTap ? "button" : "div", "pc-pile"), show = Math.min(onTap ? 8 : 5, count[v]);
      if (onTap) {
        pile.type = "button";
        pile.disabled = v > amount;
        pile.setAttribute("aria-label", v + "칩 올리기");
        pile.onclick = () => onTap(v);
      }
      const s = stack(v, Math.max(1, show));
      if (!count[v]) s.classList.add(v > amount || !onTap ? "none" : "change");
      pile.append(s, make("small", "", count[v] ? "×" + count[v] : v > amount || !onTap ? "–" : "바꾸기"));
      box.append(pile);
    }
    return box;
  }
  function moneyBox() {
    if (view.chips == null) return null;
    const betting = view.bet && view.mine, box = make("section", "pc-money" + (betting ? "" : " still")), head = make("div", "pc-total");
    const rest = betting ? view.chips - bet : view.chips;
    head.append(make("span", "", betting ? "남는 칩" : "내 칩"), make("strong", "", rest.toLocaleString("ko-KR")));
    if (betting) {
      const spot = make("button", "pc-spot" + (bet ? "" : " empty"));
      spot.type = "button";
      spot.setAttribute("aria-label", "건 칩 " + bet + ". 누르면 한 개 내려놓습니다.");
      spot.append(bet ? chips(bet, 6) : make("span", "", "칩을 눌러 거세요"), make("b", "", bet + "칩"));
      spot.onclick = () => {
        let left = bet, smallest = 0;
        for (const v of VALUES) { if (left >= v) smallest = v; left %= v; }
        setBet(bet - smallest);
      };
      box.append(spot);
    } else if (view.stake) {
      const spot = make("div", "pc-spot still");
      spot.append(chips(view.stake, 6), make("b", "", "건 칩 " + view.stake));
      box.append(spot);
    }
    box.append(head, rack(rest, betting ? (v) => setBet(bet + v) : null));
    return box;
  }
  function setBet(to) {
    const next = Math.max(0, Math.min(view.bet.max, to));
    if (next === bet) return feel("refuse", "deny");
    feel("tap", "chip");
    bet = next;
    paint();
  }
  function bettingKeys() {
    const grid = make("div", "pad-moves"), half = 2 * Math.floor(view.bet.max / 4);
    const go = key(bet >= view.bet.max ? "올인 " + bet + "칩" : bet + "칩 베팅", () => { lastBet = bet; return bet; }, undefined, true);
    go.disabled = bet < view.bet.min;
    go.classList.add("full");
    const set = (label, to) => { const b = make("button", "", label); b.type = "button"; b.onclick = () => setBet(to); b.disabled = to === bet; return b; };
    grid.append(set("지우기", 0), set("절반 " + half, half), set("올인 " + view.bet.max, view.bet.max), go);
    moveBox.append(grid);
  }

  // ---- Blackjack ------------------------------------------------------------------------------------------------------
  // The table is on the TV. Here are the keys, the totals in words, the shoe to look into, and the next stake.
  let spread = false, planning = false, plan = null, aside = 0;
  function blackjackPad() {
    const deck = make("button", "bj-deck" + (spread ? " on" : "")), count = [...view.shoe.left].map(Number), total = count.reduce((a, b) => a + b, 0), words = make("span");
    deck.type = "button";
    deck.setAttribute("aria-expanded", String(spread));
    deck.innerHTML = cardPile(total, "남은 카드");
    words.append(make("b", "", "남은 카드 " + total + "장"), make("small", "", spread ? "다시 누르면 돌아갑니다" : view.shoe.cut ? "눌러서 펼쳐 보기 · 셔플까지 " + view.shoe.cut + "장" : "눌러서 펼쳐 보기 · 다음 판에 새로 섞습니다"));
    deck.append(words);
    deck.onclick = () => { spread = !spread; feel("tap", spread ? "silkFan" : "slide"); paint(); };
    handBox.append(deck);
    if (spread) return void handBox.append(shoeCards(count, total));
    if (view.brief) {
      const box = make("section", "bj-brief k" + view.brief.hands.length);
      for (const h of view.brief.hands) {
        const one = make("div", (h.on ? "on" : "") + (/승리|블랙잭/.test(h.result) ? " win" : ""));
        one.append(make("small", "", h.result || (h.soft ? "내 합계 · 소프트" : "내 합계")), make("strong", "", String(h.total)), make("span", "", h.bet + "칩"));
        box.append(one);
      }
      const house = make("div", "house");
      house.append(make("small", "", "딜러"), make("strong", "", view.brief.dealer.replace("소프트 ", "")));
      box.append(house);
      handBox.append(box);
    }
    if (view.bet && view.mine) return void handBox.append(moneyBox());
    if (view.plan?.max >= view.plan?.min) handBox.append(planBox());
    else handBox.append(moneyBox());
  }
  // The cards still to come, one row a suit, each with how many of its six are left.
  function shoeCards(count, total) {
    const box = make("section", "bj-spread"), share = (ranks) => { const n = count.reduce((sum, v, c) => sum + (ranks(c % 13) ? v : 0), 0); return n + "장 (" + Math.round((100 * n) / Math.max(1, total)) + "%)"; };
    for (let suit = 0; suit < 4; suit++) {
      const row = make("div", "bj-row");
      for (let r = 0; r < 13; r++) {
        const c = suit * 13 + r, one = make("span", "bj-left" + (count[c] ? "" : " gone"));
        one.innerHTML = card(c);
        one.append(make("b", "", String(count[c])));
        row.append(one);
      }
      box.append(row);
    }
    box.append(make("p", "", "10·J·Q·K " + share((r) => r >= 9) + "  ·  A " + share((r) => !r)));
    return box;
  }
  function planBox() {
    const box = make("section", "bj-plan" + (planning ? " open" : "")), max = view.plan.max, head = make("button", "bj-planhead");
    head.type = "button";
    head.setAttribute("aria-expanded", String(planning));
    head.append(make("span", "", "내 칩 " + view.chips.toLocaleString("ko-KR")), make("b", "", plan ? "베팅 예약 " + plan + "칩 ✓" : "다음 베팅 미리 정하기"));
    head.onclick = () => {
      planning = !planning;
      if (planning) aside = Math.min(max, plan || 2 * Math.floor((lastBet || view.plan.last) / 2));
      feel("tap", "flick");
      paint();
    };
    box.append(head);
    if (!planning) return box;
    aside = Math.min(aside, max);
    const set = (to) => { const next = Math.max(0, Math.min(max, to)); if (next === aside) return feel("refuse", "deny"); feel("tap", "chip"); aside = next; paint(); };
    const spot = make("div", "pc-spot still"), grid = make("div", "pad-moves"), half = 2 * Math.floor(max / 4);
    spot.append(chips(aside, 6), make("b", "", aside + "칩"));
    const button = (label, act, cls = "") => { const b = make("button", cls, label); b.type = "button"; b.onclick = act; return b; };
    const keep = button(aside + "칩 예약", () => { plan = lastBet = aside; planning = false; feel("commit", "chipStack"); paint(); }, "main full");
    keep.disabled = aside < view.plan.min;
    grid.append(button("지우기", () => set(0)), button("절반 " + half, () => set(half)), button("올인 " + max, () => set(max)), keep);
    if (plan) grid.append(button("예약 취소", () => { plan = null; planning = false; feel("tap", "slide"); paint(); }, "full off"));
    box.append(spot, rack(max - aside, (v) => set(aside + v)), grid, make("p", "", "내 베팅 차례가 되면 자동으로 겁니다. 칩이 모자라면 가진 만큼 겁니다."));
    return box;
  }
  // My turn to bet and a stake laid aside: it goes to the table by itself, once.
  function keepPlan() {
    if (!plan || !view.bet || !view.mine) return;
    const amount = Math.max(view.bet.min, Math.min(view.bet.max, plan)), from = view;
    plan = null;
    planning = false;
    bet = lastBet = amount;
    paint();
    setTimeout(() => { if (view !== from) return; feel("commit", "chipStack"); sent(send(amount)); }, 350);
  }

  // ---- Cards ----------------------------------------------------------------------------------------------------------
  function face(c, tap) {
    const e = make(tap ? "button" : "span", "pc");
    if (tap) e.type = "button";
    if (view.deck === "hwatu") {
      e.classList.add("hw");
      const img = new Image();
      img.src = hwatu(c);
      img.alt = month(c) ? month(c) + "월" : c < 0 ? "뒤집기" : "보너스";
      e.append(img, make("small", "", img.alt));
      if (view.marks?.includes(c)) e.classList.add("match");
    } else if (c != null && c >= 52) {
      const s = make("span", "card tSpecial s" + c);
      s.append(make("b", "", SPECIAL[c - 52][0]), make("small", "", SPECIAL[c - 52][1]));
      s.setAttribute("role", "img");
      s.setAttribute("aria-label", SPECIAL[c - 52][1]);
      e.append(s);
    } else e.innerHTML = card(c, false, "덮인 카드");
    return e;
  }
  // A card that was not here a moment ago is dealt in, one after another.
  function land(e, id, order) {
    if (held.has(id)) return order.n;
    e.classList.add("deal");
    e.style.animationDelay = Math.min(order.n, 13) * 60 + "ms";
    return order.n + 1;
  }
  // The next view comes when the table has shown the move. Until then the choices stay dim, so nobody taps twice.
  let waiting = 0;
  function sent(reply) {
    const from = view, box = moveBox;
    Promise.resolve(reply).then((ok) => {
      if (!ok || view !== from) return;
      Object.assign(box.style, { opacity: ".5", pointerEvents: "none" });
      waiting = setTimeout(awake, 9000);
    });
  }
  function awake() {
    clearTimeout(waiting);
    if (moveBox) Object.assign(moveBox.style, { opacity: "", pointerEvents: "" });
  }
  function draw(next, boxes, onSend) {
    awake();
    if (view?.rev !== next.rev) playing = false;
    view = next;
    send = onSend;
    [handBox, moveBox] = [boxes.hand, boxes.moves];
    // A lifted card stays lifted while others play, until it leaves the hand.
    picked = view.select ? picked.filter((c) => view.hand.includes(c)) : [];
    if (view.rev !== raiseRev) raise = null;
    if (view.bet && betRev !== view.rev) { betRev = view.rev; bet = Math.min(view.bet.max, 2 * Math.floor((lastBet || view.bet.last) / 2)); }
    const now = new Set(ids()), fresh = [...now].filter((x) => !held.has(x)).length;
    paint(true);
    if (view.shoe) keepPlan();
    if (fresh) feel(null, fresh > 3 ? "riffle" : "deal");
    held = now;
  }
  const ids = () => [...(view.hands || [{ cards: view.hand }]).flatMap((h, i) => h.cards.map((c, k) => "h" + (view.hands ? i + "-" + k + "-" : "") + c)), ...(view.table?.cards || []).map((c, k) => "t" + k + "-" + c)];
  function paint(arriving) {
    handBox.querySelectorAll(".pc-table,.pc-hand,.pc-hands,.pc-money,.bj-deck,.bj-spread,.bj-brief,.bj-plan").forEach((e) => e.remove());
    const order = { n: 0 }, put = (e, id) => { if (arriving) order.n = land(e, id, order); return e; };
    if (view.table) {
      const strip = make("section", "pc-table"), row = make("div", "pc-row");
      const cards = view.table.cards, aims = floorAims();
      cards.forEach((c, k) => {
        const to = aims.find((m) => m.on.includes(c)), e = face(c, !!to);
        e.dataset.c = c;
        if (to) { e.classList.add("aim"); e.onclick = () => playHwatu(to.a, e); }
        row.append(put(e, "t" + k + "-" + c));
      });
      if (view.deck === "hwatu") strip.classList.add("floor");
      if (view.table.flip !== undefined) {
        const flip = make("div", "pc-flip");
        flip.append(make("small", "", "뒤집은 패"), face(view.table.flip));
        strip.append(flip);
      }
      for (let k = cards.length; k < (view.table.slots || 0); k++) row.append(make("span", "slot"));
      if (cards.length > 7) row.classList.add("many");
      strip.append(make("h3", "", view.table.label), row);
      handBox.append(strip);
    }
    if (view.hands?.length) {
      const all = make("div", "pc-hands k" + view.hands.length);
      view.hands.forEach((h, i) => {
        const box = make("section", "pc-one" + (h.on && view.hands.length > 1 ? " on" : "") + (/승리|블랙잭/.test(h.result) ? " win" : "")), row = make("div", "pc-row n" + Math.min(6, h.cards.length));
        h.cards.forEach((c, k) => row.append(put(face(c), "h" + i + "-" + k + "-" + c)));
        const foot = make("div", "pc-foot");
        foot.append(make("strong", "", h.total + "점"), chips(h.bet, 4), make("span", "", h.bet + "칩"));
        if (h.result) foot.append(make("b", "", h.result));
        box.append(row, foot);
        all.append(box);
      });
      handBox.append(all);
    } else if (view.hand.length) {
      const n = view.hand.length, row = make("div", "pc-hand" + (n > 8 ? " many" : n > 5 ? " some" : n > 2 ? " few" : " pair"));
      view.hand.forEach((c) => {
        const at = picked.indexOf(c), e = face(c, !!view.select);
        put(e, "h" + c);
        if (view.select) {
          e.setAttribute("aria-pressed", String(at >= 0));
          if (at >= 0 && view.select.game === "exchange") e.append(make("em", "", String(at + 1)));
          e.onclick = () => tap(c, e);
          if (view.select.game === "hwatu" && view.select.on) e.onpointerdown = (down) => pull(down, c, e);
        }
        row.append(e);
      });
      handBox.append(row);
    }
    if (view.shoe) blackjackPad();
    else { const purseBox = moneyBox(); if (purseBox) handBox.append(purseBox); }
    moveBox.replaceChildren();
    if (view.bet && view.mine) bettingKeys();
    moveBox.classList.toggle("bj-keys", !!view.shoe && !view.bet);
    if (view.select) selection();
    if (view.range) sizer();
    const groups = new Map();
    // Choices that are piles on the table are taken there, not from a list of buttons.
    for (const m of view.moves) if (!m.on) groups.set(m.group, [...(groups.get(m.group) || []), m]);
    for (const [name, list] of groups) {
      const box = make("section", "pad-group"), grid = make("div", "pad-moves" + (list.some((m) => m.label.length > 11) ? " wide" : ""));
      if (!["선택", "베팅", "진행"].includes(name)) box.append(make("h3", "", name));
      list.forEach((m) => { const b = key(m.label, m.a, m.img, m.main); if (m.lead) b.classList.add("lead"); grid.append(b); });
      box.append(grid);
      moveBox.append(box);
    }
  }
  // ---- GoStop: play by touch ---------------------------------------------------------------------------------------------
  let playing = false; // one card at a time: the next touch counts when the table has answered
  const asks = (list) => list.length > 1 && list.some((m) => !m.on);
  function playHwatu(a, e) {
    if (playing) return;
    playing = true;
    picked = [];
    feel("commit", "knock");
    const reply = send(a, e);
    sent(reply);
    Promise.resolve(reply).then((ok) => { if (!ok) playing = false; });
  }
  // The piles that can be touched now: for the turned-up card, or for the lifted card that fits two of them.
  function floorAims() {
    if (view.deck !== "hwatu" || !view.mine) return [];
    const list = view.moves.filter((m) => m.on);
    return list.length ? list : (view.select?.on && view.select.options[picked[0]] || []).filter((m) => m.on);
  }
  function pull(down, c, tile) {
    const list = view.select.options[c] || [], floor = handBox.querySelector(".pc-table");
    if (playing || !list.length) return;
    const img = tile.querySelector("img");
    hwatuDrag.start(down, {
      tile: img, src: img.src, turned: document.documentElement.classList.contains("pad-rotated"),
      // A card without a partner is laid on the table as a whole; the TV shows the place it gets.
      aims: () => (asks(list) ? list.slice(0, 1) : list).map((m) => ({ el: m.on ? floor.querySelector('[data-c="' + m.on[0] + '"]') : floor, value: m.a })),
      done(a) {
        if (a === undefined) return;
        if (!asks(list)) return playHwatu(a, tile);
        picked = [c];
        paint();
      },
    });
  }
  function tap(c, e) {
    const game = view.select.game, list = game === "hwatu" && view.select.on && view.select.options[c];
    if (list && list.length === 1) return playHwatu(list[0].a, e);
    if (picked.includes(c)) picked = picked.filter((x) => x !== c);
    else if (game === "hwatu") picked = [c];
    else if (game !== "exchange" || picked.length < 3) picked = [...picked, c];
    feel("tap", "flick");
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
    b.onclick = () => { feel("commit", "knock"); sent(send(typeof action === "function" ? action() : action, b)); };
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
      if (s.on && asks(list)) list.forEach((m, i) => keys.push(key(m.label, m.a, m.img, !i)));
      else if (s.on && list.length) note.textContent = "먹을 바닥 패를 누르세요. 끌어서 화살표로 골라도 됩니다.";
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
  return { draw, chips };
})();
