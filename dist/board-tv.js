"use strict";
// TV mode of Splendor, Century and Catan, inside the original game's own page. The page runs in a frame of
//   board-tv.html (?tv)  - the shared screen: it plays every move, takes no seat and shows no hand, or
//   tv-pad.html   (?pad) - one player's phone: it draws the state the shared screen wrote for that seat and sends choices.
// The rules, the cards, the dialogs and the motion are the page's own. Without ?tv or ?pad this file does nothing.
(() => {
  const params = new URLSearchParams(location.search), mode = params.has("tv") ? "tv" : params.has("pad") ? "pad" : null;
  if (!mode || parent === window) return;
  const root = document.documentElement, game = root.dataset.table, tv = mode === "tv", catan = game === "catan";
  root.dataset[mode] = "";
  const $ = (id) => document.getElementById(id);
  const quietly = (f) => { try { return f(); } catch (e) { console.error(e); return false; } };

  // ---- A choice in at most 128 characters (the room's rule), so names are one letter and lists of small numbers one
  // digit each.
  const SHORT = { kind: "k", i: "i", option: "o", path: "p", pay: "y", buildPay: "b", collect: "c", discard: "d", priority: "r", refresh: "f", refreshDiscard: "h", fuel: "u", steps: "s", n: "n", drop: "x", noble: "v", take: "t", choices: "q", dest: "e" };
  const LONG = Object.fromEntries(Object.entries(SHORT).map(([k, v]) => [v, k]));
  function pack(a) {
    if (Array.isArray(a)) return "[" + a.join(",");
    return Object.entries(a).flatMap(([key, v]) => {
      if (v == null || key === "edition" || key === "combo") return []; // the room already says which game it is
      if (!SHORT[key]) throw Error("unknown field " + key);
      const text = typeof v === "number" ? "#" + v : typeof v === "boolean" ? (v ? "+" : "-") : !Array.isArray(v) ? "'" + v
        : v.every((x) => Number.isInteger(x) && x >= 0 && x < 36) ? "=" + v.map((x) => x.toString(36)).join("") : "~" + v.join(".");
      return SHORT[key] + text;
    }).join(";");
  }
  function unpack(text) {
    if (typeof text !== "string" || text.length > 128) return null;
    if (text[0] === "[") return text.slice(1).split(",").map((x, i) => (i ? Number(x) : x));
    const a = {};
    for (const part of text.split(";")) {
      const key = LONG[part[0]], v = part.slice(2);
      if (!key) return null;
      a[key] = { "#": () => Number(v), "+": () => true, "-": () => false, "'": () => v, "=": () => [...v].map((x) => parseInt(x, 36)), "~": () => v.split(".").map(Number) }[part[1]]?.();
    }
    if (game === "expedition") { a.edition = edition; if (combo) a.combo = combo; }
    return a;
  }

  // ---- The table, whichever game it is ---------------------------------------------------------------------------------
  const table = () => (catan ? state : g);
  const over = () => (catan ? state.phase === "over" : g.over);
  const actor = () => (over() ? -1 : catan ? Catan.actor(state) : g.turn);
  let live = false, count = 0, plan = null, job = -1;
  const human = (i) => i >= 0 && i < plan.phones;

  // What a seat may know. Face-down cards keep their number, never their identity: every one becomes the same card.
  function redact(seat) {
    const s = structuredClone(table()), open = over(), mine = (i) => i === seat || open, fill = (list, v) => list.map(() => structuredClone(v));
    if (game === "splendor") {
      const blank = (tier) => catalog.find((c) => c.tier === tier).id;
      s.decks = s.decks.map((d, t) => fill(d, (g.mode && t > 2 ? catalog.find((c) => c.ability && c.tier === t - 3) : catalog[blank(t)]).id));
      s.players.forEach((p, i) => { if (!mine(i)) p.held = p.held.map((id) => blank(catalog[id].tier)); });
    } else if (game === "spice") {
      s.merchants = fill(s.merchants, { ...MERCHANTS[0], pile: zeros() });
      s.deck = fill(s.deck, POINTS[0]);
      s.players.forEach((p, i) => { if (!mine(i)) p.hand = fill(p.hand, { cost: zeros(), gain: zeros(), up: 1 }); });
    } else if (game === "expedition") {
      const top = s.deck.at(-1), covered = (stack) => stack.map((b, i) => (i === stack.length - 1 ? b : null));
      s.deck = fill(s.deck, (edition === 2 ? portOrders : colonyOrders)[0]);
      if (edition === 3 && !combo && s.deck.length) s.deck[s.deck.length - 1] = top; // the next order lies face up
      if (s.merchantDeck) s.merchantDeck = s.merchantDeck.map((c, i) => (s.stagedRefresh && i < 4 ? c : 0)); // a refreshed market lies open
      for (const t of s.tiles) if (t.stacks) t.stacks = t.stacks.map(covered);
      if (s.prizes) for (const k of Object.keys(s.prizes)) s.prizes[k] = s.prizes[k].map(covered);
      s.players.forEach((p, i) => { if (!mine(i) && p.hand) p.hand = fill(p.hand, starter); });
    } else {
      s.deck = fill(s.deck, 0);
      if (s.progressDecks) s.progressDecks = s.progressDecks.map((d) => fill(d, "crane"));
      // A spy looks at the other hand of progress cards; nobody else does.
      const spied = s.phase === "spy" && s.turn === seat ? s.spyTarget : -1;
      s.players.forEach((p, i) => {
        if (mine(i)) return;
        p.hand = p.hand.map((_, r) => (r ? 0 : p.hand.reduce((a, n) => a + n, 0)));
        for (const k of ["dev", "fresh"]) p[k] = p[k].map((_, r) => (r ? 0 : p[k].reduce((a, n) => a + n, 0)));
        if (p.progress && i !== spied) p.progress = p.progress.map((c) => ({ card: "crane", track: c.track }));
      });
    }
    return s;
  }

  // ---- The shared screen -----------------------------------------------------------------------------------------------
  function endMotion() {
    if (catan) return;
    if (game === "spice") {
      reviewQueue.length = 0;
      if (review.open) dismissPlayedCard();
      clearTimeout(turnTimer);
      flightActor = null;
    } else if (game === "splendor") {
      pendingVisit = null;
      if (flightActor !== null) finish();
      if (stageState) closeStage(true);
    } else if (flightActor !== null) finishMotion();
    if ($("modal").open) $("modal").close();
  }
  const moving = () => !catan && (review.open || flightActor !== null || (game === "splendor" && stageState?.spec.kind === "visit"));
  function play(a, substitute = false) {
    endMotion();
    const before = count;
    if (catan) act(a); else advance(a, true, substitute);
    return count > before;
  }
  function legal(a) {
    if (catan) return Array.isArray(a) && Catan.choices(state).some((c) => c.length === a.length && c.every((v, i) => v === a[i]));
    if (!a || typeof a.kind !== "string" || (a.i != null && (!Number.isInteger(a.i) || a.i < 0))) return false;
    // A market already refreshed this turn stays refreshed, and a refresh is seen before anything else is chosen.
    if (game === "expedition" && (!!a.refresh !== !!g.stagedRefresh || (a.refresh && String(a.refreshDiscard || []) !== String(g.stagedRefresh)))) return false;
    return apply(structuredClone(g), a) === true;
  }
  function refreshStaged(discard) {
    if (!combo || combo === 12 || g.stagedRefresh || !refreshMarket(structuredClone(g), discard)) return false;
    endMotion();
    g.stagedRefresh = discard;
    staged();
    changed();
    render();
    return true;
  }
  const staged = () => { if (game === "expedition" && combo) { mixRefresh = !!g.stagedRefresh; mixRefreshDiscard = g.stagedRefresh; } };
  async function think() {
    const level = human(g.turn) ? "Medium" : g.players[g.turn].level;
    const players = g.players.map((p, i) => (i === g.turn ? { ...p, level } : p));
    const board = game === "spice" ? { players, turn: g.turn, orders: g.orders, market: g.market, gold: g.gold, silver: g.silver } : structuredClone({ ...g, players });
    const refresh = game === "expedition" && g.stagedRefresh;
    if (refresh) { delete board.stagedRefresh; refreshMarket(board, refresh); }
    let move;
    try {
      move = await new Promise((ok, bad) => {
        const ai = new Worker({ spice: "ai-worker.js", splendor: "splendor-worker.js", expedition: "expedition-worker.js" }[game] + "?v=eight-rooms-1");
        ai.onmessage = (e) => { ai.terminate(); ok(e.data); };
        ai.onerror = (e) => { ai.terminate(); bad(e); };
        ai.postMessage(board);
      });
    } catch { move = chooseMove(board); }
    return { ...move, i: move.i ?? 0, ...(refresh ? { refresh: true, refreshDiscard: refresh } : {}) };
  }
  function schedule() {
    if (!tv || !live || catan || job === count || over() || human(g.turn) || (moving() && !api.fast)) return;
    const now = (job = count);
    setTimeout(async () => {
      if (!live || now !== count) return;
      const move = await think();
      if (live && now === count) play(move);
    }, api.fast ? 10 : pace(950));
  }
  const changed = () => { count += 1; if (live) api.onChange?.(); };
  // Every pause of the table ends here again, whatever ended it.
  if (tv) setInterval(schedule, 300);

  function begin(next, saved) {
    live = false;
    job = -1;
    plan = next;
    if (!catan) endMotion();
    else clearTimeout(timer);
    const { names, phones, total, level } = plan, roles = Array.from({ length: total - 1 }, (_, i) => (i + 1 < phones ? "Medium" : level));
    $("tvEnd")?.remove();
    if (catan) {
      state = saved || Catan.start(plan.variant, total, phones);
      state.difficulty = level;
      state.players.forEach((p, i) => { p.name = names[i]; });
      remote = { me: -1, on: false, tv: true, changed, drawn, pace: () => (api.fast ? 10 : Math.max(GameSpeed.ms(900), calmAt - performance.now() + 250)) };
      selected = aim = cam = null;
      waiting = false;
    } else {
      g = saved || (game === "splendor" ? newGame(roles, Math.random, plan.variant || "base") : newGame(roles));
      online = seatOf(-1, names, phones, total, plan.salt);
      staged();
    }
    live = true;
    openTable();
    if (game === "expedition") rehearse();
    if (!saved && !catan) quietly(() => {
      const deck = game === "splendor" ? document.querySelector("#market .deck") : game === "spice" ? $("merchantDeck").querySelector(".deckPile") : null;
      if (deck) cardMotion.deal(document.querySelectorAll(game === "splendor" ? "#market .card" : "#orders .card,#merchants .card"), { from: deck, delay: cardMotion.shuffle(deck) });
    });
    if (over() && !catan) results();
    schedule();
  }
  const seatOf = (seat, names, phones, total, salt) => ({ driver, seat, names, salt, ready: true, connected: true, pending: false, config: { humans: phones, total } });
  function openTable() {
    if (catan) { $("lobby").hidden = true; $("game").hidden = false; $("settings").hidden = true; }
    render();
  }
  const views = () => Array.from({ length: plan.phones }, (_, seat) => ({
    state: redact(seat), count, names: plan.names, phones: plan.phones, total: plan.total, salt: plan.salt,
    ...(catan && actor() === seat ? { actions: Catan.choices(state) } : {}),
  }));

  // ---- One phone -------------------------------------------------------------------------------------------------------
  let shown = null, sending = false, announced = null;
  function show(view) {
    const first = !shown, moved = shown?.count !== view.count, wasMine = shown && !shown.over && shown.actor === view.seat;
    plan = view;
    live = true;
    if (!catan && !first && moved && (sending || wasMine)) {
      if (game === "splendor") { closeTray(); closeStage(true); }
      if ($("modal").open) $("modal").close();
    }
    sending = false;
    if (catan) {
      state = view.state;
      remote = { me: view.seat, on: actor() === view.seat, send: submit, actions: view.actions, drawn };
      if (moved) selected = aim = cam = null;
      waiting = false;
      tradeNews(moved);
    } else {
      g = view.state;
      online = seatOf(view.seat, view.names, view.phones, view.total, view.salt);
      staged();
      if (g.stagedRefresh && moved) mixTab = "cards";
    }
    shown = { count: view.count, actor: actor(), over: over() };
    openTable();
    if (over() && announced !== view.count && !catan) { announced = view.count; results(); }
  }
  async function submit(a) {
    if (sending || (catan ? !remote.on : !myTurn())) { if (!catan) game === "splendor" ? refuse(turnNote()) : refuseCenturyTurn(); return; }
    if (!catan && !quietly(() => apply(structuredClone(g), a))) return game === "splendor" ? refuse(refusal(a)) : refuseBoardMove("지금은 할 수 없는 행동입니다. 선택을 다시 확인해 주세요.");
    if (catan && a[0] === "roll") $("hint").textContent = "TV에서 주사위를 굴리고 있습니다.";
    await deliver({ a: pack(a) });
  }
  async function deliver(message) {
    if (JSON.stringify(message).length > 128) return game === "splendor" ? refuse("선택이 너무 깁니다.") : refuseBoardMove("항로가 너무 깁니다. 더 짧은 길을 골라 주세요.");
    sending = true;
    root.dataset.sending = "";
    if (!catan && online) online.pending = true;
    const ok = await api.send(message);
    delete root.dataset.sending;
    if (ok || !sending) return;
    sending = false; // refused: the table had already moved on
    if (!catan && online) online.pending = false;
  }

  // ---- What the original page calls ------------------------------------------------------------------------------------
  const driver = {
    submit, schedule, changed, drawn: () => drawn(),
    refresh: (discard) => deliver({ refresh: discard }),
    again: () => (tv ? api.onAgain?.() : online.seat === 0 ? deliver({ again: true }) : undefined),
    results() {
      const b = $("again");
      if (!b) return;
      const mine = tv || online.seat === 0;
      b.textContent = mine ? "같은 멤버로 한 번 더" : plan.names[0] + " 님이 다시 시작할 수 있습니다";
      b.disabled = !mine;
    },
    // Combined Century editions: the shared screen shows the board, the merchants and the islands side by side.
    parts(tabs) {
      if (!tv) return null;
      return tabs.map((tab, i) => {
        if (!i) return [tab, $("atlas")];
        const id = "atlas-" + tab;
        if (!$(id)) { const box = Object.assign(document.createElement("section"), { id }); box.dataset.atlas = tab; $(i > 1 ? "atlas-" + tabs[i - 1] : "atlas").after(box); }
        return [tab, $(id)];
      });
    },
  };
  function drawn() {
    root.dataset.seats = String(table().players.length);
    if (game === "expedition") { root.dataset.board = String(combo || edition); tv ? seaSeats() : myStore(); }
    if (!tv && game === "splendor") myShelf();
    if (tv && game === "splendor" && g.mode === "posts") g.players.forEach((p, i) => { $("seats").querySelector('[data-seat="' + i + '"] .seatHead small').textContent = "문장 " + p.posts.length + " · 예약 " + p.held.length; });
    if (catan) {
      root.toggleAttribute("data-place", remote.on && locationKinds.includes(selected));
      catanSeats();
      catanMap();
      if (tv) catanMotion();
      if (!tv) { catanMine(); catanTrade(); }
      catanEnd();
    }
    // The bar would give the numbers away while the dice still turn.
    clearTimeout(telling);
    const hold = tv && catan ? landAt - performance.now() : 0;
    if (hold > 0) telling = setTimeout(() => api.onStatus?.(status()), hold);
    else api.onStatus?.(status());
  }
  let telling;
  // Splendor on the phone: my bought cards lead, in my seat. The cards I reserved lie face up below them and nowhere else,
  // and take no room before there are any.
  function myShelf() {
    let box = $("tvMine");
    if (!box) {
      box = document.createElement("section");
      box.id = "tvMine";
      box.setAttribute("aria-label", "내 예약 카드");
      document.querySelector("main").prepend(box);
    }
    const p = myPlayer(), head = $("seats").querySelector(".mySeat .seatHead");
    box.hidden = !p.held.length;
    box.className = "tvShelf held" + p.held.length;
    box.innerHTML = p.held.map((id) => {
      const ready = heldPurchase(id), gold = ready?.pay?.[5];
      return '<div class="tvHeld row">' + card(id, "mine") + '<button data-buy-mine="' + id + '" ' + (ready ? 'class="primary"' : "disabled") + ">" + (ready ? "구매" + (gold ? " · " + gemNames[5] + " " + gold : "") : myTurn() ? "자원 부족" : "차례 대기") + "</button></div>";
    }).join("");
    if (head) {
      const nobles = p.nobles.map((n) => '<i title="귀족 3점" style="background-image:url(' + noblePortraitArt(n) + ')"></i>').join("");
      head.querySelector("small").textContent = "카드 " + p.cards.length + "장 · 모두 보기";
      if (nobles) head.querySelector("b").insertAdjacentHTML("afterend", '<span class="tvNobles">' + nobles + "</span>");
    }
    bind("mine", (id) => cardMenu(id, true, box.querySelector('[data-mine="' + id + '"]').getBoundingClientRect()));
    bind("buy-mine", (id) => { const a = heldPurchase(id); if (a) prepare(a); });
  }
  // Century II, III and the combinations: each seat's points and posts on the shared screen ...
  const facts = (p) => [expScore(g, p) + "점", "납품 " + p.won.length + "/" + info.goal, ...(edition === 3 && !combo || combo === 13 ? [] : ["⌂ " + total(p.tracks)]), ...(edition === 2 && !combo || combo === 12 ? [] : ["♟ " + p.ready + "/" + p.crew]), ...(combo === 12 ? ["손패 " + p.hand.length] : [])];
  function seaSeats() {
    g.players.forEach((p, i) => $("seats").querySelector('[data-seat="' + i + '"]').append(Object.assign(document.createElement("span"), { className: "tvFacts", textContent: facts(p).join(" · ") })));
    $("tvNext")?.remove();
    const next = $("personal").querySelector(".nextOrder");
    if (next) { const box = Object.assign(document.createElement("div"), { id: "tvNext" }); box.append(next.cloneNode(true)); $("seats").append(box); }
  }
  // ... and on the phone what I have won, without opening the inventory.
  function myStore() {
    const p = myPlayer(), box = $("tvStore") || Object.assign(document.createElement("div"), { id: "tvStore" });
    if (!box.isConnected) $("ledger").before(box);
    const bonuses = p.bonus.map((b) => (combo ? mixBonusName(b) : bonusLabel(b)));
    box.replaceChildren(...[...(combo ? ["교역소 " + total(p.tracks) + "곳 · 납품 " + p.won.length + "/" + info.goal] : []), ...(bonuses.length ? ["보너스 " + bonuses.join(" · ")] : [])].map((t) => Object.assign(document.createElement("span"), { textContent: t })));
  }
  // The island as large as its frame (catan-view.js frameMap); a folded map has no size and is left alone.
  const catanMap = () => frameMap();
  // ---- What moves on the shared island. Everything flies in a layer of its own, so that only the graphics card is busy. ----
  let island = null;
  const flying = new Set();
  const centre = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  const seatBox = (j, pile = false) => ($("scores").querySelector('[data-seat="' + j + '"]' + (pile ? " .ccPile" : "")) || $("scores")).getBoundingClientRect();
  const tileAt = (j) => {
    const t = state.tiles[j], svg = document.querySelector("#board svg"), group = svg?.querySelector(":scope > g:last-of-type");
    const m = group?.getScreenCTM();
    return m && new DOMPoint(300 + t.x * 55, 277 + t.y * 55 + 14).matrixTransform(m);
  };
  function fly(node, [x, y], [tx, ty], { delay = 0, ms = 620, from = 1, to = 1, lift = 40, rise = false, land } = {}) {
    node.classList.add("tvFly");
    node.setAttribute("aria-hidden", "true");
    document.body.append(node);
    const w = node.offsetWidth / 2, h = node.offsetHeight / 2, at = (px, py, k) => "translate(" + (px - w) + "px," + (py - h) + "px) scale(" + k + ")";
    const steps = [0, .15, .3, .45, .6, .75, .9, 1], ease = (t) => (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
    const frames = steps.map((t) => { const k = ease(t); return { offset: t, transform: at(x + (tx - x) * k, y + (ty - y) * k - Math.sin(Math.PI * k) * lift, from + (to - from) * k), opacity: rise && !t ? 0 : 1 }; });
    const motion = node.animate(frames, { duration: ms, delay: delay + 90, fill: "both" });
    const item = { end() { if (!flying.delete(item)) return; motion.cancel(); node.remove(); land?.(); } };
    flying.add(item);
    motion.onfinish = item.end;
  }
  // A copy of a drawn piece with the very slant it has on the island.
  function copyOf(piece) {
    const r = piece.getBoundingClientRect(), m = piece.getScreenCTM(), node = document.createElement("div");
    if (!r.width || !m) return null;
    const pad = 4;
    node.style.width = r.width + pad * 2 + "px";
    node.style.height = r.height + pad * 2 + "px";
    node.innerHTML = '<svg width="100%" height="100%"><g transform="matrix(' + [m.a, m.b, m.c, m.d, m.e - r.left + pad, m.f - r.top + pad].join(" ") + ')">' + piece.outerHTML + "</g></svg>";
    return { node, r };
  }
  // What a seat received or gave up since the last roll, shown on its panel until the turn ends.
  let marks = [], landAt = 0, calmAt = 0;
  const wait = (ms, land) => { const item = { end() { if (!flying.delete(item)) return; clearTimeout(t); land(); } }, t = setTimeout(() => item.end(), ms); flying.add(item); };
  function markOf(r, n) {
    const e = Object.assign(document.createElement("span"), { className: "tvGot" });
    e.append(r < 0 ? CatanCards.pile(1, "카드") : CatanCards.resource(r, Catan.resources[r], null), Object.assign(document.createElement("b"), { textContent: (n > 0 ? "+" : "−") + Math.abs(n) }));
    return e;
  }
  function paintMarks() {
    marks.forEach((m, j) => $("scores").querySelector('[data-seat="' + j + '"] .tvGain')?.replaceChildren(...Object.entries(m).filter(([, n]) => n).map(([r, n]) => markOf(+r, n))));
  }
  // The count on a pile stays what it was until the card has really arrived. It belongs to this drawing of the seats.
  function counter(j, n) {
    const badge = $("scores").querySelector('[data-seat="' + j + '"] .ccPile .ccCount'), seat = $("scores").querySelector('[data-seat="' + j + '"]');
    const show = () => { if (badge) badge.textContent = n; };
    show();
    return (d, r) => {
      n += d;
      show();
      (marks[j] ??= {})[r] = (marks[j][r] || 0) + d;
      if (seat?.isConnected) paintMarks();
      seat?.animate([{ filter: "brightness(1.55)" }, { filter: "none" }], { duration: 420 });
    };
  }
  // Two dice thrown onto the middle of the table: each tumbles on its own way, bounces twice and shows its number.
  const FACING = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] };
  function throwDice(dice, who, ms) {
    const box = document.createElement("div"), r = document.querySelector(".map").getBoundingClientRect(), size = Math.min(104, r.height * .21);
    box.className = "tvThrow tvFly pipped";
    box.setAttribute("aria-hidden", "true");
    Object.assign(box.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    box.style.setProperty("--die", size + "px");
    const pips = (n) => "<b></b>".repeat(n);
    box.innerHTML = '<div class="tvShade"></div>' + dice.map((_, k) => '<div class="tvDie ' + (k ? "white" : "red") + '"><i class="shadow"></i><div class="tilt"><div class="cube">' + [1, 2, 3, 4, 5, 6].map((n) => '<i data-n="' + n + '">' + pips(n) + "</i>").join("") + "</div></div></div>").join("") + '<p class="tvSum"><span></span><strong></strong></p>';
    const label = box.querySelector("span"), total = dice[0] + dice[1];
    label.textContent = state.players[who].name;
    label.style.cssText = "background:" + colors[who] + ";color:" + inks[who];
    box.querySelector("strong").textContent = total === 7 ? "7 · 도둑" : total;
    document.body.append(box);
    const motions = [];
    const run = (node, frames, options) => motions.push(node.animate(frames, { duration: ms, fill: "both", ...options }));
    run(box.querySelector(".tvShade"), [{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
    box.querySelectorAll(".tvDie").forEach((die, k) => {
      const [x, y] = FACING[dice[k]], side = k ? 1 : -1, W = r.width, H = r.height, end = ms * (k ? 1 : .9);
      const at = (px, lift) => "translate(" + px + "px," + -lift + "px)", rest = side * size * .8;
      const start = -W * .62 + rest * .6, way = (t) => start + (rest - start) * t;
      run(die, [
        { transform: at(start, H * .3), easing: "cubic-bezier(.4,0,1,.7)" },
        { transform: at(way(.5), 0), offset: .3, easing: "cubic-bezier(0,.4,.6,1)" },
        { transform: at(way(.72), H * .2), offset: .46, easing: "cubic-bezier(.4,0,1,.7)" },
        { transform: at(way(.88), 0), offset: .62, easing: "cubic-bezier(0,.4,.6,1)" },
        { transform: at(way(.95), H * .07), offset: .72, easing: "cubic-bezier(.4,0,1,.7)" },
        { transform: at(way(1), 0), offset: .83 }, { transform: at(rest, 0) },
      ], { duration: end });
      run(die.querySelector(".cube"), [
        { transform: "rotateX(" + (x - 1080) + "deg) rotateY(" + (y + side * 900) + "deg)", easing: "linear" },
        { transform: "rotateX(" + (x - 300) + "deg) rotateY(" + (y + side * 260) + "deg)", offset: .55, easing: "cubic-bezier(.2,.6,.3,1)" },
        { transform: "rotateX(" + x + "deg) rotateY(" + y + "deg)", offset: .9 }, { transform: "rotateX(" + x + "deg) rotateY(" + y + "deg)" },
      ], { duration: end });
    });
    run(box.querySelector(".tvSum"), [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1.15)", offset: .7 }, { opacity: 1, transform: "none" }], { duration: 300, delay: ms });
    const hold = ms + Math.max(700, ms * .5);
    run(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: hold });
    wait(hold + 240, () => { motions.forEach((m) => m.cancel()); box.remove(); });
    return ms + 420;
  }
  // A card pulled out of one hand, held up for everybody over the map, and put into the top of another.
  function carry(j, to, r, lane, delay, ms, done) {
    const a = seatBox(j, true), b = seatBox(to, true), node = Object.assign(document.createElement("div"), { className: "tvFly tvCarry" });
    node.append(r < 0 ? CatanCards.pile(1, "카드") : CatanCards.resource(r, Catan.resources[r], null), Object.assign(document.createElement("small"), { textContent: state.players[j].name + " → " + state.players[to].name }));
    node.style.setProperty("--seat", colors[j]);
    document.body.append(node);
    const w = node.offsetWidth / 2, h = node.offsetHeight / 2, [ax, ay] = centre(a), [bx, by] = centre(b), map = document.querySelector(".map").getBoundingClientRect();
    const beside = map.right <= a.left + 4, out = (x, y) => (beside ? [map.right - w * (2.6 + lane * 4.6), Math.min(innerHeight - h * 2.2, Math.max(h * 2.2, y))] : [x, map.bottom - h * 2.4]);
    const at = ([x, y], k) => "translate(" + (x - w) + "px," + (y - h) + "px) scale(" + k + ")", [ox, oy] = out(ax, ay), [tx, ty] = out(bx, by);
    const motion = node.animate([
      { transform: at([ax, ay], .7), opacity: 0 }, { transform: at([ax, ay - a.height * .55], .9), opacity: 1, offset: .12, easing: "ease-in-out" },
      { transform: at([ox, oy], 2), offset: .32 }, { transform: at([ox, oy], 2), offset: .48, easing: "ease-in-out" },
      { transform: at([tx, ty], 2), offset: .74, easing: "ease-in-out" }, { transform: at([bx, by - b.height * .75], 1), offset: .9 }, { transform: at([bx, by], .7) },
    ], { duration: ms, delay, fill: "both" });
    const item = { end() { if (!flying.delete(item)) return; motion.cancel(); node.remove(); done?.(); } };
    flying.add(item);
    motion.onfinish = item.end;
  }
  function catanMotion() {
    const s = state, size = (h) => h.reduce((x, y) => x + y, 0), now = {
      salt: plan.salt, tile: s.robber, moves: count, dice: s.dice.join(), phase: s.phase,
      nodes: s.nodes.map((n) => n.owner + "/" + n.level), edges: s.edges.map((e) => e.owner + "/" + !!e.ship), hands: s.players.map((p) => p.hand.slice()),
    };
    const was = island;
    island = now;
    if (!was || was.salt !== now.salt || was.moves === now.moves) { if (was?.salt !== now.salt) marks = []; else paintMarks(); return; }
    for (const item of [...flying]) item.end();
    landAt = calmAt = 0;
    const rolled = !was.dice && !!now.dice;
    if (rolled || !now.dice) marks = [];
    paintMarks();
    if (api.fast || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const ms = Math.min(1100, GameSpeed.ms(560)), start = performance.now();
    let end = 0;
    const until = (t) => { end = Math.max(end, t); };
    // A new piece leaves its owner's seat and is set down on the island.
    const place = (kind, before, after) => after.forEach((v, k) => {
      if (v === before[k] || +v.split("/")[0] < 0) return;
      const piece = document.querySelector("#board [data-" + kind + '="' + k + '"]'), copy = piece && copyOf(piece);
      if (!copy) return;
      piece.style.visibility = "hidden";
      const seat = seatBox(+v.split("/")[0]);
      fly(copy.node, [seat.left + 30, seat.top + seat.height / 2], centre(copy.r), { ms, from: 1.9, lift: 46, land: () => { piece.style.visibility = ""; } });
      until(ms + 90);
    });
    place("edge", was.edges, now.edges);
    place("node", was.nodes, now.nodes);
    let after = 0;
    if (was.tile !== now.tile && was.tile >= 0 && now.tile >= 0) {
      const a = tileAt(was.tile), b = tileAt(now.tile);
      if (a && b) { fly(Object.assign(document.createElement("div"), { className: "tvThief", textContent: "도둑" }), [a.x, a.y], [b.x, b.y], { ms: ms * 1.2, from: 1.25, to: 1.25, lift: 60 }); after = ms * 1.2 + 150; until(after); }
    }
    if (rolled) {
      const corner = $("tvDice");
      corner.style.visibility = "hidden";
      after = throwDice(s.dice, s.turn, Math.min(1900, Math.max(1000, GameSpeed.ms(900))));
      landAt = start + after;
      wait(after, () => { corner.style.visibility = ""; });
      until(after + 500);
    }
    const gain = now.hands.map((h, j) => h.map((n, r) => n - was.hands[j][r]));
    const give = gain.map((_, j) => (gain[j].some(Boolean) ? counter(j, size(was.hands[j])) : null));
    // Cards that go from hand to hand. What a robber takes stays face down; a trade and a monopoly are public.
    const open = ["offer", "monopoly"].includes(was.phase), passed = [];
    now.hands[0].forEach((_, r) => {
      const from = gain.findIndex((g) => g[r] < 0), to = gain.findIndex((g) => g[r] > 0);
      if (from < 0 || to < 0) return;
      gain.forEach((g, j) => { for (const sign = Math.sign(g[r]); g[r] && j !== (sign < 0 ? to : from); g[r] -= sign) { if (sign < 0) { passed.push([j, to, r]); gain[to][r] -= 1; } else { passed.push([from, j, r]); gain[from][r] += 1; } } });
    });
    const long = Math.min(2600, Math.max(1700, GameSpeed.ms(1150))), step = Math.min(420, 2400 / (passed.length || 1));
    passed.forEach(([j, to, r], k) => {
      const delay = after + k * step, mark = open ? r : -1;
      wait(delay + long * .12, () => give[j](-1, mark));
      carry(j, to, mark, k % 2, delay, long, () => give[to](1, mark));
      until(delay + long);
    });
    // What the island yields is open to everybody: each card comes from the land that gave it, one player after the other.
    const yields = [], commodity = { 0: 6, 2: 5, 4: 7 };
    const reap = (k, owner, times) => {
      const t = s.tiles[k];
      for (let n = 0; n < times; n++) for (const r of n ? [commodity[t.res], t.res] : [t.res, commodity[t.res]]) if (r != null && gain[owner][r] > 0) { gain[owner][r] -= 1; yields.push({ k, j: owner, r }); break; }
    };
    if (rolled) s.tiles.forEach((t, k) => { if (t.num === s.dice[0] + s.dice[1] && k !== s.robber && t.res >= 0) s.nodes.forEach((v) => { if (v.owner >= 0 && v.tiles.includes(k)) reap(k, v.owner, v.level); }); });
    else if (was.phase === "setupVillage") now.nodes.forEach((v, n) => { if (v !== was.nodes[n] && s.nodes[n].owner >= 0) s.nodes[n].tiles.forEach((k) => reap(k, s.nodes[n].owner, 1)); });
    const order = (j) => (j - s.turn + s.players.length) % s.players.length, pause = Math.min(GameSpeed.ms(110), 2200 / (yields.length || 1));
    yields.sort((a, b) => order(a.j) - order(b.j)).forEach(({ k, j, r }, n) => {
      const at = tileAt(k);
      if (!at) return give[j](1, r);
      const token = Object.assign(document.createElement("div"), { className: "tvYield" }), delay = after + n * pause + order(j) * 120;
      token.style.setProperty("--seat", colors[j]);
      token.append(CatanCards.resource(r, Catan.resources[r], null));
      fly(token, [at.x, at.y], centre(seatBox(j, true)), { delay, ms: ms * 1.5, from: 1.5, to: .8, lift: 44, rise: true, land: () => give[j](1, r) });
      until(delay + ms * 1.5 + 200);
    });
    // Everything else comes from the bank or goes back to it: the panel only says how many.
    gain.forEach((g, j) => g.forEach((n, r) => { if (n) wait(after, () => give[j](n, open || was.phase !== "discard" ? r : -1)); }));
    calmAt = start + end;
  }
  // My points and pieces on the phone; the hand and the cards are the page's own.
  const pieces = (j) => {
    const built = (level) => state.nodes.filter((n) => n.owner === j && n.level === level).length, roads = (ship) => state.edges.filter((e) => e.owner === j && !!e.ship === ship).length;
    return ["마을 " + built(1), "도시 " + built(2), "도로 " + roads(false), ...(state.mode === "sea" ? ["배 " + roads(true)] : [])];
  };
  const prizes = { road: "최장 도로", army: "최대 기사단", port: "항구왕" };
  function catanMine() {
    const j = remote.me, p = state.players[j], box = $("tvMine") || Object.assign(document.createElement("div"), { id: "tvMine" });
    if (!box.isConnected) $("hint").before(box);
    const text = [Catan.points(state, j) + "점", ...pieces(j), state.mode === "knights" ? "개선 " + p.tracks.join("·") : "기사 " + p.army, ...Object.entries(prizes).filter(([k]) => state.awards[k] === j).map(([, t]) => t)];
    if (!remote.on && !over()) $("hint").textContent = status().turn + "입니다. 내 차례가 되면 선택이 나타납니다."; // the page's hint speaks to whoever acts
    box.style.setProperty("--seat", colors[j]);
    box.style.setProperty("--ink", inks[j]);
    box.replaceChildren(...text.map((t, i) => Object.assign(document.createElement(i ? "span" : "b"), { textContent: t })));
  }
  // Trading on the phone, in the place of the map: with whom, which cards, and the key with what became of the offer.
  // trade: {to: seat or -1 for the bank, give, want, sent, result}
  let trade = null;
  const TRADES = ["offer", "bank"];
  // My offer came back: the panel stays open with the answer, ready for the next one.
  function tradeNews(moved) {
    const mine = remote.on && state.phase === "turn";
    if (!mine && !(state.phase === "offer" && state.offer.from === remote.me)) { trade = null; return; }
    if (!trade || !mine) return;
    if (trade.sent) trade.result = !moved ? null : trade.to < 0 ? "done" : /교환 수락$/.test(state.log[0] || "") ? "yes" : "no";
    trade.sent = false;
  }
  function catanTrade() {
    const s = state, me = remote.me, incoming = s.phase === "offer" && remote.on, el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text ?? "" });
    if (TRADES.includes(selected)) {
      const bank = selected === "bank";
      if (!trade || trade.kind !== selected) trade = { kind: selected, to: bank ? -1 : trade?.to >= 0 ? trade.to : null, give: null, want: null };
    } else if (selected) trade = null;
    let box = $("tvTrade");
    root.toggleAttribute("data-trade", !!trade || incoming);
    root.toggleAttribute("data-incoming", incoming);
    if (!trade && !incoming) { box?.remove(); return; }
    if (!box) { box = el("section", ""); box.id = "tvTrade"; box.setAttribute("aria-label", "교환"); document.querySelector("#game .table").append(box); }
    const person = (j) => { const b = el("button", "who", j < 0 ? "은행·항구" : s.players[j].name); b.type = "button"; if (j >= 0) { b.style.setProperty("--seat", colors[j]); b.style.setProperty("--ink", inks[j]); } return b; };
    const names = Catan.resources, last = el("div", "tradeDo"), status = el("p", "tradeStatus");
    status.setAttribute("role", "status");
    if (incoming) {
      const o = s.offer, can = actions.some((a) => a[0] === "accept"), who = person(o.from), row = el("div", "tradeCards incoming");
      who.disabled = true;
      who.setAttribute("aria-pressed", "true");
      const side = (title, r, n) => { const d = el("div", "tradeSide"), pick = el("div", "tradePick"); pick.append(CatanCards.resource(r, names[r], n)); d.append(el("h3", "", title), pick); return d; };
      row.append(side("내가 받는 카드", o.give, 1), el("b", "tradeArrow", "⇄"), side("내가 주는 카드", o.want, 1));
      const yes = el("button", "primary", "수락"), no = el("button", "", "거절");
      yes.disabled = !can;
      yes.onclick = () => act(["accept"]);
      no.onclick = () => act(["reject"]);
      status.textContent = can ? names[o.want] + " " + s.players[me].hand[o.want] + "장을 가지고 있습니다." : names[o.want] + " 카드가 없어 수락할 수 없습니다.";
      last.append(yes, no, status);
      const top = el("div", "tradeWho");
      top.append(who, el("span", "", "님의 교환 제안"));
      box.replaceChildren(top, row, last);
      return;
    }
    const t = trade, mine = actions.filter((a) => TRADES.includes(a[0])), locked = !!t.sent, hand = s.players[me].hand;
    const fits = (a, skip) => (t.to < 0 ? a[0] === "bank" : a[0] === "offer" && (t.to == null || a[3] === t.to)) && (skip === "give" || t.give == null || a[1] === t.give) && (skip === "want" || t.want == null || a[2] === t.want);
    const change = (f) => () => { if (locked) return; f(); t.result = null; catanTrade(); };
    const top = el("div", "tradeWho");
    for (const j of [...s.players.keys()].filter((j) => j !== me).concat(-1)) {
      const b = person(j);
      b.disabled = locked || !mine.some((a) => (j < 0 ? a[0] === "bank" : a[3] === j && a[0] === "offer"));
      b.setAttribute("aria-pressed", String(t.to === j));
      b.onclick = change(() => { selected = t.kind = j < 0 ? "bank" : "offer"; t.to = j; if (!mine.some((a) => fits(a))) t.give = t.want = null; });
      top.append(b);
    }
    const close = el("button", "tradeClose", "✕ 닫기");
    close.onclick = () => { trade = null; selected = null; render(); };
    close.disabled = locked;
    top.append(close);
    const side = (title, key) => {
      const d = el("div", "tradeSide"), pick = el("div", "tradePick");
      names.slice(0, hand.length).forEach((name, r) => {
        const b = CatanCards.resource(r, name, key === "give" ? hand[r] : null, "button"), at = key === "give" ? 1 : 2;
        b.type = "button";
        // Any card I can give may be picked, even the one I wished for; the wish then makes way.
        b.disabled = locked || !mine.some((a) => a[at] === r && (key === "want" ? fits(a, "want") : a[0] === (t.to < 0 ? "bank" : "offer")));
        b.setAttribute("aria-label", title + " " + name + (key === "give" ? " · 보유 " + hand[r] + "장" : ""));
        b.setAttribute("aria-pressed", String(t[key] === r));
        b.onclick = change(() => { t[key] = r; if (key === "give" && t.want === r) t.want = null; });
        pick.append(b);
      });
      const rate = key === "give" && t.to < 0 && mine.find((a) => a[0] === "bank" && a[1] === t.give)?.[3];
      d.append(el("h3", "", title + (rate ? " · " + rate + "장" : t.to < 0 && key === "give" ? "" : " · 1장")), pick);
      return d;
    };
    const row = el("div", "tradeCards");
    row.append(side("주는 카드", "give"), el("b", "tradeArrow", "→"), side("받는 카드", "want"));
    const ready = t.to != null && t.give != null && t.want != null && mine.find((a) => fits(a)), go = el("button", "primary", t.to < 0 ? "교환하기" : "교환 제안");
    go.disabled = locked || !ready;
    go.onclick = async () => {
      t.sent = true;
      t.result = null;
      catanTrade();
      const from = shown.count;
      await submit(ready);
      if (!sending && trade === t && shown.count === from) { t.sent = false; catanTrade(); } // refused on the way
    };
    const name = t.to >= 0 && t.to != null ? s.players[t.to].name : "";
    status.dataset.state = locked ? "wait" : t.result || "";
    status.textContent = locked ? (t.to < 0 ? "교환하는 중…" : name + " 님의 답을 기다리는 중…") : t.result === "yes" ? "✓ " + name + " 님이 수락했습니다." : t.result === "no" ? "✕ " + name + " 님이 거절했습니다." : t.result === "done" ? "✓ 은행과 교환했습니다."
      : t.to == null ? "상대를 고르세요." : t.give == null ? "줄 카드를 고르세요." : t.want == null ? "받을 카드를 고르세요." : ready ? "" : "이 조합은 교환할 수 없습니다.";
    last.append(go, status);
    box.replaceChildren(top, row, last);
  }
  // Catan has no table seats of its own beyond a line of points; the shared screen needs what lies before each player.
  function catanSeats() {
    if (!tv) return;
    const s = state, now = actor(), sum = (a) => a.reduce((x, y) => x + y, 0);
    const tag = (cls, text) => Object.assign(document.createElement("span"), { className: cls, textContent: text });
    $("scores").replaceChildren(...s.players.map((q, j) => {
      const seat = document.createElement("section"), name = document.createElement("b"), row = tag("tvRow", "");
      seat.className = j === now ? "current" : "";
      seat.dataset.seat = j;
      seat.style.setProperty("--seat", colors[j]);
      seat.style.setProperty("--ink", inks[j]);
      name.textContent = q.name;
      const held = q.progress ? q.progress.length : sum(q.dev) + sum(q.fresh), secret = q.progress ? "진보" : "발전";
      row.append(CatanCards.pile(sum(q.hand), q.name + " 자원", null, "자원"), CatanCards.pile(held, q.name + " " + secret + " 카드", "#7a5a2c", secret));
      const facts = tag("tvFacts", "");
      facts.append(...pieces(j).map((t) => tag("", t)), tag("", s.mode === "knights" ? "개선 " + q.tracks.join("·") : "기사 " + q.army));
      for (const [k, owner] of Object.entries(s.awards)) if (owner === j) facts.append(tag("tvPrize", prizes[k]));
      row.append(facts);
      seat.append(name, tag("tvGain", ""), tag("tvPoints", Catan.points(s, j, over()) + "점"), row);
      return seat;
    }));
    const dice = $("tvDice") || Object.assign(document.createElement("div"), { id: "tvDice", className: "pipped" });
    if (!dice.isConnected) document.querySelector(".map").append(dice);
    const text = s.dice.join();
    if (dice.dataset.now !== text + s.log.length && s.dice.length) {
      dice.innerHTML = s.dice.map((n, k) => '<i class="' + (k ? "white" : "red")  + '" data-n="' + n + '">' + "<b></b>".repeat(n) + "</i>").join("") + "<strong>" + sum(s.dice) + "</strong>";
      dice.dataset.now = text + s.log.length;
    }
    dice.hidden = !s.dice.length;
  }
  function catanEnd() {
    let box = $("tvEnd");
    if (!over()) { box?.remove(); return; }
    if (box) return;
    const rows = state.players.map((p, i) => ({ p, i, points: Catan.points(state, i) })).sort((a, b) => (b.i === state.winner) - (a.i === state.winner) || b.points - a.points);
    box = document.createElement("dialog");
    box.id = "tvEnd";
    const title = document.createElement("h2"), list = document.createElement("ol"), again = document.createElement("button");
    title.textContent = remote.me === state.winner ? "나의 승리" : rows[0].p.name + " 승리";
    for (const { p, i, points } of rows) {
      const li = document.createElement("li");
      li.style.setProperty("--seat", colors[i]);
      li.append(p.name, Object.assign(document.createElement("b"), { textContent: points + "점" }));
      list.append(li);
    }
    const mine = tv || remote.me === 0;
    again.className = "primary";
    again.textContent = mine ? "같은 멤버로 한 번 더" : plan.names[0] + " 님이 다시 시작할 수 있습니다";
    again.disabled = !mine;
    again.id = "again";
    again.onclick = () => (tv ? api.onAgain?.() : deliver({ again: true }));
    const close = Object.assign(document.createElement("button"), { textContent: "섬 보기", onclick: () => box.close() });
    box.append(title, list, again, close);
    document.body.append(box);
    box.showModal();
  }

  // ---- One line for the bar outside -----------------------------------------------------------------------------------
  function status() {
    const s = table(), at = actor(), names = plan?.names || [], me = catan ? remote?.me : online?.seat;
    const round = catan ? (at < 0 ? "" : $("hint").textContent) : g.departures ? "출항" : g.last ? "마지막 라운드" : g.round + "라운드";
    const last = s.log[0], latest = !last ? "" : typeof last === "string" ? last : names[last.actor ?? last.who] + " · " + last.msg;
    return { actor: at, over: at < 0, mine: at >= 0 && at === me, turn: at < 0 ? "대국 종료" : at === me ? "내 차례" : names[at] + " 차례", round, latest };
  }
  // A refused tap answers in the page's own status line, which TV mode does not show.
  const line = $("status");
  if (line) new MutationObserver(() => {
    const said = line.matches("[data-refused],[data-board-refused]") ? line : line.querySelector("[data-board-refused]");
    if (said) api.onRefuse?.(said.textContent);
  }).observe(line, { attributes: true, subtree: true, attributeFilter: ["data-refused", "data-board-refused"], childList: true });

  // The shared screen has nothing to choose: only cards to look at and dialogs react to a touch.
  if (tv) document.addEventListener("click", (e) => {
    if (e.target.closest("dialog, #stage, #gemTray")) return;
    if (moving() || !live || (over() && !catan) || (catan && !e.target.closest("#mapAngle")) || (game === "expedition" && !e.target.closest("[data-seat]")) || e.target.closest("[data-bank], [data-deck]")) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  const api = window.BoardTv = {
    mode, game, fast: params.has("fast"),
    // The page has loaded. A fresh table waits behind the lobby; a phone waits for its first view.
    ready() { if (!catan) { online = seatOf(-1, ["", "", "", ""], 0, g.players.length, ""); quietly(render); } },
    // shared screen
    begin, views, actor, over, status, endMotion, moving,
    sound() { catan ? document.querySelector("[data-bgm-toggle]").click() : openPreferences(); },
    // How long the table still keeps a roll to itself; the phones hear of it when the dice lie still.
    hold: () => (catan && !api.fast ? Math.max(0, landAt - performance.now()) : 0),
    get count() { return count; },
    get plan() { return plan; },
    save: () => JSON.stringify({ plan, s: table() }),
    act(seat, text) { return quietly(() => { const a = unpack(text); return seat === actor() && legal(a) && play(a); }); },
    refresh(seat, discard) { return quietly(() => seat === actor() && game === "expedition" && Array.isArray(discard) && refreshStaged(discard)); },
    async auto() {
      const now = count;
      if (over()) return;
      const a = catan ? Catan.ai(state) : await think();
      if (now === count) play(a, true);
    },
    stop() { live = false; if (catan) clearTimeout(timer); },
    // phone
    show, pack, unpack,
    won(seat) { return catan ? state.winner === seat : game === "splendor" ? rankings(g).some((r) => r.i === seat && r.rank === 1) : (game === "spice" ? standings(g) : expRanks(g))[0].i === seat; },
    // the button that opened the table was pressed outside this frame
    unlock() { if (typeof unlockAudio === "function") unlockAudio(); },
    get test() { return { table, legal, redact }; },
  };
  // The shared screen plays the sound; a phone has its own signals (tv-pad-options.js).
  if (!tv && typeof preferences !== "undefined") preferences.music = preferences.sound = 0;
})();
