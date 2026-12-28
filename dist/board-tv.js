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
      remote = { me: -1, on: false, tv: true, changed, drawn, pace: () => (api.fast ? 10 : GameSpeed.ms(900)) };
      selected = aim = null;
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
      if (moved) { selected = aim = null; }
      waiting = false;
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
      catanMap();
      catanSeats();
      if (tv) catanMotion();
      if (!tv) catanMine();
      catanEnd();
    }
    api.onStatus?.(status());
  }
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
  // The island as large as its frame: the drawing leaves wide water around it, which a small or far screen cannot spare.
  function catanMap() {
    const svg = document.querySelector("#board svg");
    if (!svg || aim || !svg.getClientRects().length) return;
    const b = svg.getBBox();
    if (b.width > 100) svg.setAttribute("viewBox", [b.x - 8, b.y - 8, b.width + 16, b.height + 16].map(Math.round).join(" "));
  }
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
  function fly(node, [x, y], [tx, ty], { delay = 0, ms = 620, from = 1, to = 1, lift = 40, land } = {}) {
    node.classList.add("tvFly");
    node.setAttribute("aria-hidden", "true");
    document.body.append(node);
    const w = node.offsetWidth / 2, h = node.offsetHeight / 2, at = (px, py, k) => "translate(" + (px - w) + "px," + (py - h) + "px) scale(" + k + ")";
    const steps = [0, .15, .3, .45, .6, .75, .9, 1], ease = (t) => (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
    const frames = steps.map((t) => { const k = ease(t); return { offset: t, transform: at(x + (tx - x) * k, y + (ty - y) * k - Math.sin(Math.PI * k) * lift, from + (to - from) * k), opacity: 1 }; });
    const motion = node.animate(frames, { duration: ms, delay: delay + 90, fill: "both" });
    const item = { end() { flying.delete(item); motion.cancel(); node.remove(); land?.(); } };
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
  function catanMotion() {
    const s = state, now = {
      salt: plan.salt, tile: s.robber, moves: count, rolled: s.dice.join() + "/" + s.log.length,
      nodes: s.nodes.map((n) => n.owner + "/" + n.level), edges: s.edges.map((e) => e.owner + "/" + !!e.ship), hands: s.players.map((p) => p.hand.slice()),
    };
    const was = island;
    island = now;
    if (!was || was.salt !== now.salt || (was.moves === now.moves && was.rolled === now.rolled) || api.fast || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    for (const item of [...flying]) item.end();
    const ms = Math.min(1100, GameSpeed.ms(560));
    // A new piece leaves its owner's seat and is set down on the island.
    const place = (kind, before, after) => after.forEach((v, k) => {
      if (v === before[k] || +v.split("/")[0] < 0) return;
      const piece = document.querySelector("#board [data-" + kind + '="' + k + '"]'), copy = piece && copyOf(piece);
      if (!copy) return;
      piece.style.visibility = "hidden";
      const seat = seatBox(+v.split("/")[0]);
      fly(copy.node, [seat.left + 30, seat.top + seat.height / 2], centre(copy.r), { ms, from: 1.9, lift: 46, land: () => { piece.style.visibility = ""; } });
    });
    place("edge", was.edges, now.edges);
    place("node", was.nodes, now.nodes);
    if (was.tile !== now.tile && was.tile >= 0 && now.tile >= 0) {
      const a = tileAt(was.tile), b = tileAt(now.tile);
      if (a && b) fly(Object.assign(document.createElement("div"), { className: "tvThief", textContent: "도둑" }), [a.x, a.y], [b.x, b.y], { ms: ms * 1.2, from: 1.25, to: 1.25, lift: 60 });
    }
    const gain = now.hands.map((h, j) => h.map((n, r) => n - was.hands[j][r])), size = (j) => gain[j].reduce((x, y) => x + y, 0);
    // What a roll yields is open to everybody: each card comes from the land that gave it.
    if (was.rolled !== now.rolled && /주사위/.test(s.log[0] || "") && s.dice.length) {
      const sum = s.dice[0] + s.dice[1];
      let n = 0;
      s.tiles.forEach((t, k) => {
        if (t.num !== sum || k === s.robber || t.res < 0 || t.res > 4) return;
        const at = tileAt(k);
        s.nodes.forEach((v) => {
          if (v.owner < 0 || !v.tiles.includes(k) || gain[v.owner][t.res] <= 0 || n >= 10 || !at) return;
          gain[v.owner][t.res] -= 1;
          const seat = centre(seatBox(v.owner, true)), token = document.createElement("div");
          token.className = "tvYield";
          token.append(CatanCards.resource(t.res, Catan.resources[t.res], null));
          fly(token, [at.x, at.y], seat, { delay: 450 + n++ * 90, ms: ms * 1.25, from: 1.15, to: .8, lift: 34 });
        });
      });
      return;
    }
    // A card that changes hands (robber, trade) goes over face down.
    const giver = gain.findIndex((_, j) => size(j) < 0), taker = gain.findIndex((_, j) => size(j) > 0);
    if (giver >= 0 && taker >= 0) {
      const back = $("scores").querySelector('[data-seat="' + taker + '"] .ccPile');
      if (back) {
        const node = Object.assign(document.createElement("div"), { className: "tvYield" });
        node.append(back.querySelector(".ccCard")?.cloneNode(true) || back.cloneNode(true));
        fly(node, centre(seatBox(giver, true)), centre(seatBox(taker, true)), { ms, lift: 20 });
      }
    }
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
    box.replaceChildren(...text.map((t, i) => Object.assign(document.createElement(i ? "span" : "b"), { textContent: t })));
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
      name.textContent = q.name;
      const held = q.progress ? q.progress.length : sum(q.dev) + sum(q.fresh), secret = q.progress ? "진보" : "발전";
      row.append(CatanCards.pile(sum(q.hand), q.name + " 자원", null, "자원"), CatanCards.pile(held, q.name + " " + secret + " 카드", "#7a5a2c", secret));
      const facts = tag("tvFacts", "");
      facts.append(...pieces(j).map((t) => tag("", t)), tag("", s.mode === "knights" ? "개선 " + q.tracks.join("·") : "기사 " + q.army));
      for (const [k, owner] of Object.entries(s.awards)) if (owner === j) facts.append(tag("tvPrize", prizes[k]));
      row.append(facts);
      seat.append(name, tag("tvPoints", Catan.points(s, j, over()) + "점"), row);
      return seat;
    }));
    const dice = $("tvDice") || Object.assign(document.createElement("div"), { id: "tvDice" });
    if (!dice.isConnected) document.querySelector(".map").append(dice);
    const text = s.dice.join();
    if (dice.dataset.now !== text + s.log.length && s.dice.length) {
      const rolled = /주사위/.test(s.log[0] || "");
      dice.innerHTML = s.dice.map((n, k) => '<i class="' + (k ? "white" : "red") + (rolled ? " roll" : "") + '" data-n="' + n + '">' + "<b></b>".repeat(n) + "</i>").join("") + "<strong>" + sum(s.dice) + "</strong>";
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
