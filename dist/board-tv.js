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
      endFlights();clearTimeout(turnTimer);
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
    if (catan) return Array.isArray(a) && Catan.legal(state, a);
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
  // Asked for cards that are not there, a player has nothing to decide: the table says no for them, and why.
  let declined = -1;
  function decline() {
    if (!live || declined === count || state?.phase !== "offer" || state.players[state.offer.to].ai || Catan.choices(state).some((a) => a[0] === "accept")) return;
    const now = (declined = count), { from, to } = state.offer;
    setTimeout(() => {
      if (!live || now !== count || !play(["reject"]) || api.fast) return;
      const map = document.querySelector(".map").getBoundingClientRect(), plate = nameplate(from, to, "자원이 없어 거절"), put = "translate(" + (map.left + (map.width - plate.offsetWidth) / 2) + "px," + (map.top + map.height * .42) + "px)";
      track(plate, [{ opacity: 0, transform: put + " scale(.8)" }, { opacity: 1, transform: put, offset: .1 }, { opacity: 1, transform: put, offset: .88 }, { opacity: 0, transform: put }], 0, Math.max(1500, GameSpeed.ms(1900)));
    }, api.fast ? 10 : 350);
  }
  if (tv && catan) setInterval(decline, 150);

  function begin(next, saved) {
    live = false;
    if (catan) { shake(false); tossed = null; }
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
    state: redact(seat), count, names: plan.names, phones: plan.phones, total: plan.total, salt: plan.salt, ...(catan ? { look: CatanLook.code, flat: !angled } : {}),
    ...(catan && actor() === seat ? { actions: Catan.choices(state) } : {}),
  }));

  // ---- One phone -------------------------------------------------------------------------------------------------------
  let shown = null, sending = false, announced = null;
  // ---- My roll in Catan: two dice over the key. They tumble here and on the shared screen for as long as the key is held;
  // let go, and both screens throw them. A short tap only sends the roll. The shared screen answers the news of a held key
  // with the same view again, and only then can the roll follow (a room takes one request at a time).
  let grip = null, rollAt = 0, inHand = null;
  const canRoll = () => catan && !grip && !sending && remote?.on && state.phase === "turn" && !state.rolled;
  function hand() {
    const keys = document.querySelector(".rollKey")?.parentNode;
    if (!keys || !remote.on) return;
    const box = Object.assign(document.createElement("div"), { className: "tvHand tvThrow pipped" });
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = dieHtml(0, 6) + dieHtml(1, 1) + "<strong></strong>";
    keys.before(box);
    const size = box.querySelector(".tvDie").offsetWidth;
    box.querySelectorAll(".tvDie").forEach((die, k) => { die.style.transform = "translate(" + spread(k, size) + "px,0)"; die.querySelector(".cube").style.transform = facing(k ? 1 : 6); });
    document.querySelector(".rollKey").append(Object.assign(document.createElement("small"), { textContent: "꾹 눌러 흔들고, 손을 떼면 굴러갑니다" }));
  }
  function tumbleHand() {
    const box = document.querySelector(".tvHand");
    if (!box || inHand?.box === box) return;
    putDown();
    const moves = tumble(box, box.querySelector(".tvDie").offsetWidth);
    const beat = setInterval(() => { if (!box.isConnected) return putDown(); if (grip) parent.TvPadOptions?.feel("tap", "tick"); }, 130);
    inHand = { box, end() { clearInterval(beat); moves.forEach((m) => m.cancel()); } };
  }
  function putDown() { inHand?.end(); inHand = null; }
  function letGo() {
    const { end, sent } = grip;
    clearTimeout(grip.late);
    grip = null;
    if (end === "roll") return remote.send(["roll"]);
    putDown();
    if (sent) deliver({ shake: 0 });
  }
  const answered = () => { if (!grip) return; grip.open = true; if (grip.end) letGo(); };
  function land({ seat, dice, ms }) {
    const box = document.querySelector(".tvHand");
    remote.on = false; // the next view brings the choices
    if (seat !== remote.me || !box) return;
    putDown();
    const size = box.querySelector(".tvDie").offsetWidth, trip = rollAt ? Math.min(600, (performance.now() - rollAt) / 2) : 100, left = quiet() ? 0 : Math.max(450, ms - trip);
    rollAt = 0;
    fallFrom(box, size, dice, left, size * .8);
    setTimeout(() => {
      if (!box.isConnected) return;
      box.classList.add("still");
      box.querySelector("strong").textContent = dice.join(" + ") + " = " + (dice[0] + dice[1]);
      $("hint").textContent = dice[0] + dice[1] === 7 ? "7이 나왔습니다. 도둑을 옮깁니다." : "TV에서 자원을 나눠 주고 있습니다.";
      parent.TvPadOptions?.feel("commit", "place");
    }, left);
  }
  if (catan && !tv) {
    document.addEventListener("pointerdown", (e) => {
      const on = e.target.closest?.(".rollKey, .tvHand");
      if (!on || e.button || !canRoll()) return;
      const mine = grip = { on, id: e.pointerId, sent: false, open: true, end: "" };
      on.classList.add("held");
      tumbleHand();
      mine.timer = setTimeout(async () => { mine.sent = true; mine.open = false; if (!(await api.send({ shake: 1 })) && grip === mine) answered(); }, 160);
    });
    const release = (e) => {
      if (!grip || grip.end || e.pointerId !== grip.id) return;
      const r = grip.on.getBoundingClientRect(), near = e.type === "pointerup" && e.clientX > r.left - 40 && e.clientX < r.right + 40 && e.clientY > r.top - 40 && e.clientY < r.bottom + 40;
      grip.on.classList.remove("held");
      clearTimeout(grip.timer);
      grip.end = near ? "roll" : "drop";
      if (grip.open) letGo();
      else grip.late = setTimeout(answered, 2500); // no answer: try all the same
    };
    addEventListener("pointerup", release);
    addEventListener("pointercancel", release);
    document.addEventListener("contextmenu", (e) => { if (e.target.closest?.(".rollKey, .tvHand")) e.preventDefault(); });
  }
  function show(view) {
    if (catan && shown && view.toss) return land(view.toss);
    if (catan && grip && shown.count === view.count) { remote.actions = view.actions; return answered(); }
    if (catan) { grip = null; putDown(); }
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
      if (view.look) CatanLook.follow(view.look); // the phone shows the pictures and the slant of the shared screen
      if (view.flat != null) angled = !view.flat;
      remote = { me: view.seat, on: actor() === view.seat && !view.toss, send: submit, actions: view.actions, drawn };
      if (moved) { selected = aim = cam = null; toldOf = "0"; }
      waiting = false;
    } else {
      g = view.state;
      online = seatOf(view.seat, view.names, view.phones, view.total, view.salt);
      staged();
      if (game === "expedition" && combo) mixTab = "cards"; // my own cards; the rest of the table is on the shared screen
    }
    shown = { count: view.count, actor: actor(), over: over() };
    openTable();
    if (over() && announced !== view.count && !catan) { announced = view.count; results(); }
  }
  async function submit(a) {
    if (sending || (catan ? !remote.on : !myTurn())) { if (!catan) game === "splendor" ? refuse(turnNote()) : refuseCenturyTurn(); return; }
    if (!catan && !quietly(() => apply(structuredClone(g), a))) return game === "splendor" ? refuse(refusal(a)) : refuseBoardMove("지금은 할 수 없는 행동입니다. 선택을 다시 확인해 주세요.");
    if (catan && a[0] === "roll") {
      if (grip) return; // the click that follows a release
      $("hint").textContent = "TV에서 주사위를 굴리고 있습니다.";
      rollAt = performance.now();
      tumbleHand();
    }
    await deliver({ a: pack(a) });
  }
  // ---- What I am busy with, for the shared screen: [kind, place or partner]. Nothing that is secret: no cards, neither
  // held nor picked for a trade, and not that a development card is being looked at. The room takes one request at a time
  // and refuses the next until the screen has read it, so a real move that follows at once is tried again for a moment.
  let toldOf = "0", tellTimer = 0, toldAt = 0, toldWait = null;
  let roomApi; // a constant of the page around this one, not a property of its window
  const link = () => { try { return (roomApi ??= parent !== window && parent.eval("typeof TvRoom === 'object' && TvRoom")) || null; } catch { return null; } };
  const quietSend = (message) => link().send(new URLSearchParams(parent.location.search).get("room"), plan.seat, plan.rev, message).then(() => true, () => false);
  function busy() {
    if (!remote?.on || over() || !live) return 0;
    if (CatanTrade.KINDS.includes(selected)) return state.phase === "turn" ? [selected, CatanTrade.partner] : 0;
    if (state.phase === "victim") { const at = CatanTrade.robbing; return at ? ["steal", ...at] : 0; }
    return locationKinds.includes(selected) ? [selected, aim ? aim[1] : -1] : 0;
  }
  function tellBusy() {
    clearTimeout(tellTimer);
    if (tv || !catan || plan?.rev == null || !link()) return;
    tellTimer = setTimeout(async () => {
      const now = JSON.stringify(busy());
      if (now === toldOf || sending || grip || !remote?.on) return;
      toldAt = performance.now();
      const was = toldOf;
      toldOf = now;
      const sent = (toldWait = quietSend({ doing: JSON.parse(now) }));
      if (!(await sent) && toldOf === now) toldOf = was;
    }, Math.max(140, 650 - (performance.now() - toldAt)));
  }
  async function pressing(message) {
    clearTimeout(tellTimer);
    if (!toldWait || performance.now() - toldAt > 4000) return false;
    await toldWait;
    toldWait = null;
    const from = plan.rev;
    for (let i = 0; i < 9 && plan.rev === from; i++) {
      if (await quietSend(message)) { parent.TvPadOptions?.feel("commit", "place"); return true; }
      await new Promise((ok) => setTimeout(ok, 130));
    }
    return false;
  }
  async function deliver(message) {
    if (JSON.stringify(message).length > 128) return game === "splendor" ? refuse("선택이 너무 깁니다.") : refuseBoardMove("항로가 너무 깁니다. 더 짧은 길을 골라 주세요.");
    sending = true;
    root.dataset.sending = "";
    if (!catan && online) online.pending = true;
    const ok = (catan && await pressing(message)) || await api.send(message);
    delete root.dataset.sending;
    if (ok || !sending) return;
    sending = false; // refused: the table had already moved on
    putDown();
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
    const seated = !tv && !catan && online?.seat >= 0; // before its first view a phone has no seat
    if (game === "expedition") { root.dataset.board = String(combo || edition); tv ? seaSeats() : seated && myStore(); }
    if (game === "spice" && seated) myCards();
    if (century) tv ? numberTable() : seated && numberKeys();
    if (game === "splendor") tv ? numberMarket() : seated && myBoard();
    if (tv && game === "splendor" && g.mode === "posts") g.players.forEach((p, i) => { $("seats").querySelector('[data-seat="' + i + '"] .seatHead small').textContent = "문장 " + p.posts.length + " · 예약 " + p.held.length; });
    if (catan) {
      root.toggleAttribute("data-place", remote.on && locationKinds.includes(selected));
      root.toggleAttribute("data-victim", !tv && remote.on && state.phase === "victim");
      const robbed = !tv && !remote.on && state.phase === "victim" && state.victims.includes(remote.me);
      root.toggleAttribute("data-robbed", robbed);
      if (!robbed) $("tvRobbed")?.remove();
      else if (!$("tvRobbed")) { const box = CatanTrade.heldOut(state, remote.me, state.turn); box.id = "tvRobbed"; document.querySelector("#game .table").append(box); }
      catanSeats();
      catanMap();
      if (tv) { catanLife(); catanMotion(); }
      if (tv) showBusy(); else { catanMine(); catanTrade(); catanNews(); hand(); tellBusy(); }
      catanEnd();
    }
    // The bar would give the numbers away while the dice still turn.
    clearTimeout(telling);
    const hold = tv && catan ? tellAt - performance.now() : 0;
    if (hold > 0) telling = setTimeout(() => api.onStatus?.(status()), hold);
    else api.onStatus?.(status());
  }
  let telling;
  // ---- Splendor: the cards of the market stay on the shared screen, each under a number; the phone has the numbers, laid
  // out like the market, and my own things. Bank, my gems and my cards share six columns, one for each colour.
  const wideRow = () => (g.mode === "orient" ? 6 : 4);
  // Every place of the market from the top row down: {no, id}. id is undefined where the deck ran out.
  const places = (t, r) => Array.from({ length: wideRow() }, (_, at) => ({ no: r * wideRow() + at + 1, id: at < 4 ? g.market[t][at] : g.market[t + 3][at - 4] }));
  function numberMarket() {
    [2, 1, 0].forEach((t, r) => places(t, r).forEach(({ no, id }) => {
      const e = id === undefined ? null : $("market").querySelector('.card[data-card="' + id + '"]');
      if (e) e.dataset.no = no;
    }));
  }
  let reserving = false, purse = null;
  // One coin for the bank, the three places of a choice and my own gems.
  const coin = (i, n) => gem(i) + "<b>" + n + "</b>";
  const part = (id, label, tag = "section") => {
    let box = $(id);
    if (!box) {
      box = Object.assign(document.createElement(tag), { id });
      box.setAttribute("aria-label", label);
      document.querySelector("main").append(box);
    }
    return box;
  };
  function myBoard() {
    const p = myPlayer(), total = sum(p.tokens);
    if (!myTurn()) reserving = false;
    $("bank").querySelectorAll("[data-bank]").forEach((b) => { const i = Number(b.dataset.bank); b.innerHTML = coin(i, g.bank[i]); b.classList.toggle("none", !g.bank[i]); });
    if (!$("tvPick")) part("tvPick", "가져올 칩").innerHTML = '<p class="tvHint"></p>';
    part("tvPurse", "내 칩").innerHTML = '<h3>내 칩<small>' + total + " / 10</small></h3>" + p.tokens.map((n, i) => '<span class="tvCoin' + (n ? "" : " none") + '" data-mine-gem="' + i + '">' + coin(i, n) + "</span>").join("");
    myPiles(p);
    myShelf(p);
    pickHint();
    marketKeys();
    handOver(p);
  }
  // My bought cards, one column a colour: every card shows its points and gem, the newest lies open on top.
  function myPiles(p) {
    const piles = Array.from({ length: 6 }, () => []);
    for (const id of p.cards) { const c = guildColor(p, id); piles[c < 0 ? 5 : c].push(id); }
    const print = (id) => { const look = tableTheme.cardLook(id); return (look ? "var(--theme-portrait-" + look.slot + ",none)," : "") + "url(" + guildCardArt(id) + ")"; };
    const layer = (html, art, j, n) => '<i style="--j:' + j + ";--m:" + Math.max(1, n - 1) + ";background-image:" + art + '">' + html + "</i>";
    const box = part("tvCards", "내 보석 카드");
    box.innerHTML = '<button data-all-mine aria-label="내 카드 모두 보기"><strong>' + score(p) + "<small>점</small></strong><small>" + p.cards.length + "장</small>" + (p.posts?.length ? "<small>문장 " + p.posts.length + "</small>" : "") + "</button>" + piles.map((ids, c) => {
      const nobles = c === 5 ? p.nobles : [], n = ids.length + nobles.length;
      const cards = nobles.map((id, j) => layer("<b>3</b>", "url(" + noblePortraitArt(id) + ")", j, n)).concat(ids.map((id, j) => layer((catalog[id].vp ? "<b>" + catalog[id].vp + "</b>" : "<span></span>") + (c < 5 ? gem(c) : ""), print(id), nobles.length + j, n))).join("");
      const label = c === 5 ? (nobles.length ? "귀족 " + nobles.length : "") + (ids.length ? " 특수 " + ids.length : "") : gemNames[c] + " 할인 " + p.bonus[c];
      return '<span class="tvPile g' + c + (n ? "" : " none") + '" aria-label="' + (label || "귀족 없음") + '"><span class="tvStack">' + cards + "</span><strong>" + (c === 5 ? label.trim() || "귀족" : tokenMark(c) + " " + p.bonus[c]) + "</strong></span>";
    }).join("");
    box.onclick = () => inventory(mySeat());
  }
  // The cards I reserved: the same printed cards, seen by me alone, until I lay them down.
  function myShelf(p) {
    const box = part("tvMine", "내 예약 카드");
    box.hidden = !p.held.length;
    box.innerHTML = "<h3>예약<small>" + p.held.length + " / 3</small></h3>" + p.held.map((id) => {
      const ready = heldPurchase(id), gold = ready?.pay?.[5], short = g.mode ? 0 : payment(p, catalog[id])[5] - p.tokens[5];
      const text = ready ? (gold ? gemNames[5] + " " + gold + "개로 내리기" : "내리기") : short > 0 ? short + "개 부족" : myTurn() ? "조건 부족" : "차례 대기";
      return '<div class="tvHeld row">' + card(id, "mine") + '<button data-buy-mine="' + id + '" ' + (ready ? 'class="primary"' : "disabled") + ">" + text + "</button></div>";
    }).join("");
    box.querySelectorAll("[data-mine]").forEach((b) => { b.onclick = () => cardMenu(Number(b.dataset.mine), true, b.getBoundingClientRect()); });
    box.querySelectorAll("[data-buy-mine]").forEach((b) => { b.onclick = () => { const a = heldPurchase(Number(b.dataset.buyMine)); if (a) prepare(a); }; });
  }
  // The line between the bank and my gems. The choice itself (takeMenu) opens in the same place.
  function pickHint() {
    const line = $("tvPick").querySelector(".tvHint");
    line.textContent = g.over ? "" : !myTurn() ? "내 차례에 칩을 가져올 수 있습니다" : reserving ? "예약할 번호를 누르세요" + (g.bank[5] ? " · " + gemNames[5] + " 1개를 받습니다" : "") : "칩을 눌러 가져오기 · " + gemNames[5] + "은 카드 예약";
    if (reserving) line.append(Object.assign(document.createElement("button"), { type: "button", textContent: "취소", onclick: () => reserve(false) }));
    $("bank").querySelector('[data-bank="5"]').classList.toggle("picked", reserving);
  }
  function reserve(on) {
    reserving = on;
    pickHint();
    marketKeys();
  }
  function marketKeys() {
    const box = part("tvKeys", "TV 번호로 카드 고르기"), mine = myTurn(), p = myPlayer(), room = p.held.length < 3;
    const affordable = (id) => mine && (g.mode ? !!guildTurn(g, { kind: "buy", i: id }, true) : payment(p, catalog[id])[5] <= p.tokens[5]);
    const key = (name, text, label, can, note, go) => {
      const b = Object.assign(document.createElement("button"), { type: "button", className: can ? "can" : "", onclick: () => go(b) });
      b.dataset.key = name;
      b.setAttribute("aria-label", label);
      b.append(Object.assign(document.createElement("b"), { textContent: text }));
      if (note) b.append(Object.assign(document.createElement("small"), { textContent: note }));
      return b;
    };
    const deck = (i) => {
      const n = g.decks[i].length, b = key("d" + i, ["Ⅰ", "Ⅱ", "Ⅲ"][i % 3], (i > 2 ? "동방 " : "") + ((i % 3) + 1) + "단계 덱 " + n + "장 · 맨 위 카드 예약", reserving && n > 0, (i > 2 ? "동방 " : "덱 ") + n, () => {
        if (!mine) return refuse(turnNote());
        if (!room) return refuse("예약은 3장까지입니다.");
        prepare({ kind: "blind", i });
      });
      b.classList.add("deckKey", "tier" + (i % 3));
      b.disabled = !n;
      return b;
    };
    const place = ({ no, id }) => {
      if (id === undefined) return Object.assign(key(String(no), "", no + "번 빈자리", false, "", () => {}), { disabled: true });
      const buy = affordable(id);
      return key(String(no), no, no + "번 카드" + (buy ? " 구매 가능" : ""), reserving || buy, "", (b) => {
        // The card rises from its number, in the shape of a card.
        const r = b.getBoundingClientRect(), h = 84, w = 60;
        picked = no;
        cardMenu(id, false, { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h });
        picked = null;
        if (!reserving) return;
        $("buy")?.remove();
        $("reserve")?.classList.add("primary");
      });
    };
    const rows = document.createElement("div");
    rows.className = "tvNos";
    rows.append(...[2, 1, 0].flatMap((t, r) => [deck(t), ...places(t, r).map(place), ...(g.mode === "orient" ? [deck(t + 3)] : [])]));
    box.classList.toggle("reserving", reserving);
    box.replaceChildren(Object.assign(document.createElement("h2"), { textContent: reserving ? "예약할 카드의 TV 번호" : "TV에 적힌 카드 번호" }), rows);
    if (!reserving) box.firstChild.append(Object.assign(document.createElement("small"), { textContent: "노란 번호는 지금 살 수 있는 카드" }));
  }
  // What the shared screen has just given or taken moves between the bank and my gems.
  function handOver(p) {
    const old = purse;
    purse = { tokens: p.tokens.slice(), cards: p.cards.length, held: p.held.length, count: plan?.count };
    if (!old || old.count === purse.count || old.cards > purse.cards || calm()) return;
    let k = 0;
    p.tokens.forEach((n, i) => {
      const bank = $("bank").querySelector('[data-bank="' + i + '"] .gem'), mine = $("tvPurse").querySelector('[data-mine-gem="' + i + '"] .gem');
      const [from, to] = (n > old.tokens[i] ? [bank, mine] : [mine, bank]).map((e) => e.getBoundingClientRect());
      for (let j = Math.abs(n - old.tokens[i]); j > 0; j--) {
        const e = Object.assign(document.createElement("span"), { className: "tvCoin tvCoinFly", innerHTML: gem(i) });
        e.setAttribute("aria-hidden", "true");
        Object.assign(e.style, { left: from.left + "px", top: from.top + "px", width: from.width + "px" });
        document.body.append(e);
        const end = "translate(" + (to.left - from.left) + "px," + (to.top - from.top) + "px)";
        const done = () => e.remove();
        e.animate([{ transform: "none" }, { transform: end }], { duration: pace(420), delay: 70 * k++, easing: "cubic-bezier(.3,.6,.25,1)", fill: "both" }).finished.then(done, done);
      }
    });
    const come = (e) => e?.animate([{ opacity: 0, transform: "translateY(26px) scale(1.1)" }, { opacity: 1, transform: "none" }], { duration: pace(380), easing: "cubic-bezier(.2,.8,.3,1)" });
    if (purse.held > old.held) come($("tvMine").lastElementChild);
    if (purse.cards > old.cards) { const c = guildColor(p, p.cards.at(-1)); come($("tvCards").querySelector(".tvPile.g" + (c < 0 ? 5 : c) + " i:last-child")); }
  }
  // The page's own steps, put into the phone's places.
  function splendorSteps() {
    const open = stage, take = takeMenu, shut = closeTray;
    stage = (spec) => open(picked === null ? spec : { ...spec, title: "TV " + picked + "번 카드" });
    const previews = (colours) => $("tvPurse")?.querySelectorAll("[data-mine-gem]").forEach((e) => {
      const n = colours.filter((c) => c === Number(e.dataset.mineGem)).length;
      if (n) e.dataset.plus = "+" + n; else delete e.dataset.plus;
    });
    takeMenu = (colours) => { if (reserving) reserve(false); take(colours); previews(colours); };
    closeTray = () => { shut(); previews([]); };
    placeTray = (t) => { const home = t.classList.contains("dock") ? $("tvPick") : document.body; if (t.parentNode !== home) home.append(t); t.removeAttribute("style"); };
    // Gold comes with a reserved card: a tap on it asks for the number.
    goldMenu = () => {
      if (myPlayer().held.length >= 3) return refuse("예약은 3장까지입니다.");
      closeTray();
      reserve(!reserving);
    };
  }
  // Century II, III and the combinations: each seat's points and posts on the shared screen ...
  const facts = (p) => [expScore(g, p) + "점", "납품 " + p.won.length + "/" + info.goal, ...(edition === 3 && !combo || combo === 13 ? [] : ["⌂ " + total(p.tracks)]), ...(edition === 2 && !combo || combo === 12 ? [] : ["♟ " + p.ready + "/" + p.crew]), ...(combo === 12 ? ["손패 " + p.hand.length] : [])];
  function seaSeats() {
    g.players.forEach((p, i) => $("seats").querySelector('[data-seat="' + i + '"]').append(Object.assign(document.createElement("span"), { className: "tvFacts", textContent: facts(p).join(" · ") })));
    $("tvNext")?.remove();
    const next = $("personal").querySelector(".nextOrder");
    if (next) { const box = Object.assign(document.createElement("div"), { id: "tvNext" }); box.append(next.cloneNode(true)); $("seats").append(box); }
  }
  // ---- Century: the shared screen numbers everything that can be taken or visited, and the phone has the numbers only. So
  // the eyes stay on the shared table, and the phone keeps its room for what is mine.
  // Every number is used once: orders 1-5 and merchants 6-11 in Century I, the place's own number in the others.
  const century = game === "spice" || game === "expedition";
  const orderCount = 5;
  const plain = (name) => name.replace(/^(\D+?) \d+(?= ·|$)/, "$1"); // the badge already says the number
  function numberTable() {
    if (game === "spice") {
      [...$("orders").children].forEach((e, i) => { e.dataset.no = i + 1; });
      [...$("merchants").children].forEach((e, i) => { e.dataset.no = orderCount + i + 1; });
      return;
    }
    // In front of the name, not over it: the tiles are small.
    document.querySelectorAll("#expBoard :is([data-site],[data-island])").forEach((e) => {
      const name = e.querySelector("strong");
      name.dataset.no = Number(e.dataset.site ?? e.dataset.island) + 1;
      if (plain(name.textContent) !== name.textContent) name.textContent = plain(name.textContent);
    });
  }
  // {title, sea, keys: [{no, can, note, name, go}]}: note is what the number costs me, name a place without a card.
  function keyGroups() {
    const mine = myTurn() && !g.over;
    if (game === "spice") {
      const p = myPlayer(), owned = sum(p.bag);
      return [
        { title: "주문 카드", keys: g.orders.map((c, i) => ({ no: i + 1, can: mine && covers(p.bag, c.cost), note: covers(p.bag, c.cost) ? "가능" : "", go: () => start("order", i) })) },
        { title: "상인 카드", keys: g.market.map((c, i) => ({ no: orderCount + i + 1, can: mine && owned >= i, note: i ? "비용 " + i : "무료", go: () => start("buy", i) })) },
      ];
    }
    const board = combo ? mixPreview() : g, p = myPlayer(), groups = new Map();
    const put = (title, key, sea) => { if (!groups.has(title)) groups.set(title, { title, sea, keys: [] }); groups.get(title).keys.push(key); };
    const can = (i) => mine && !!quietly(() => (combo ? mixOptions(board, i) : actionsAt(g, i)).length);
    const sites = combo ? mixSites({ ...board, turn: mySeat() }) : g.tiles, island = combo === 12 || (edition === 2 && !combo);
    sites.forEach((t, i) => {
      if (["reserve", "recover", "play", "route"].includes(t.special) || t.cover) return; // not open yet, or mine
      const card = t.special === "market" || t.special === "buy";
      put(t.fort ? "요새" : t.port ? "항구" : card ? "상인 카드" : t.special ? "특별 장소" : island ? "섬" : "장소", {
        no: i + 1, can: can(i), name: t.special && !card ? t.name : "",
        note: t.special === "buy" ? (t.slot ? "비용 " + t.slot : "무료") : edition === 3 ? "♟ " + workerCost(p, t) : "",
        go: () => (combo ? openMix(i) : openSite(i)),
      });
    });
    if (combo === 123) {
      const reach = new Set(mine ? board.tiles.flatMap((t, i) => (["move", "boatTrade", "postTrade"].includes(t.special) ? quietly(() => mixOptions(board, i).map((c) => c.dest)) || [] : [])) : []);
      board.islands.forEach((t, i) => put("섬 지도 · 파란 번호", { no: i + 1, can: reach.has(i), go: () => islandMenu(i) }, true));
    }
    const order = ["요새", "항구", "상인 카드", "장소", "섬", "특별 장소"];
    return [...groups.values()].sort((a, b) => (order.indexOf(a.title) + 1 || 9) - (order.indexOf(b.title) + 1 || 9));
  }
  let picked = null;
  function numberKeys() {
    let box = $("tvKeys");
    if (!box) {
      box = Object.assign(document.createElement("section"), { id: "tvKeys" });
      box.setAttribute("aria-label", "TV 번호로 고르기");
      document.querySelector("main").append(box);
    }
    const top = box.scrollTop;
    box.replaceChildren(Object.assign(document.createElement("h2"), { textContent: "TV에 적힌 번호" }), ...keyGroups().map(({ title, sea, keys }) => {
      const group = document.createElement("div"), row = document.createElement("div");
      group.className = "tvGroup" + (sea ? " sea" : "");
      row.className = "tvNos";
      row.append(...keys.map((k) => {
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.key = (sea ? "s" : "") + k.no;
        b.className = k.can ? "can" : "";
        b.setAttribute("aria-label", [title, k.no + "번", k.name, k.note, k.can ? "" : "지금은 할 수 없음"].filter(Boolean).join(" "));
        b.append(Object.assign(document.createElement("b"), { textContent: k.no }));
        for (const text of [k.name, k.note]) if (text) b.append(Object.assign(document.createElement("small"), { textContent: text }));
        b.onclick = () => {
          if (!myTurn() || g.over) return refuseCenturyTurn();
          picked = k.no;
          k.go();
          if (!$("modal").open) picked = null;
        };
        return b;
      }));
      group.append(Object.assign(document.createElement("h3"), { textContent: title }), row);
      return group;
    }));
    box.scrollTop = top;
  }
  // The dialog that follows a number says which one it was; the picture of the card stays on the shared screen.
  function nameDialogs() {
    const open = modal;
    modal = (title, body, ...rest) => {
      root.toggleAttribute("data-picked", picked !== null);
      return open(picked === null ? title : picked + "번 · " + plain(title), body, ...rest);
    };
    $("modal").addEventListener("close", () => { if (!$("modal").open) picked = null; });
  }
  const shelf = (title, html, cls) => (html ? '<section class="tvMine ' + cls + '"><h3>' + title + "</h3><div>" + html + "</div></section>" : "");
  // Century I: under my hand, the cards I have played and the orders I have won, face up.
  function myCards() {
    let box = $("tvOwn");
    if (!box) { box = Object.assign(document.createElement("div"), { id: "tvOwn" }); document.querySelector(".caravan").append(box); }
    const p = myPlayer(), small = (c) => '<div class="card">' + window.face(c, "") + "</div>";
    const coins = (p.gold ? coinToken("gold") + "×" + p.gold + " " : "") + (p.silver ? coinToken("silver") + "×" + p.silver : "");
    box.innerHTML = shelf("사용한 카드 " + p.used.length + "장 · 휴식하면 돌아옵니다", p.used.map(small).join(""), "used")
      + shelf("달성한 주문 " + p.won.length + "장 " + coins, p.won.map(small).join(""), "won");
  }
  // ... and in the others my settlers, trading posts, bonuses and delivered orders, without opening the inventory.
  function myStore() {
    const p = myPlayer(), box = $("tvStore") || Object.assign(document.createElement("div"), { id: "tvStore" });
    if (!box.isConnected) $("ledger").before(box);
    const settlers = edition === 3, sails = edition === 2 || combo === 123;
    const benefit = (c) => (!settlers ? "" : combo && c[2] === 1 ? helpNames[c[3]] + " 장소 · " + info.goods[c[4]] + " +1" : cardBenefit(c));
    const list = (ids) => ids.map((id) => '<span class="tvChip">' + cardText(id) + "</span>").join("");
    box.innerHTML = (settlers ? shelf("정착민 " + p.ready + " / " + p.crew + "명", '<span class="tvPawns" aria-hidden="true">' + "♟".repeat(p.ready) + "<i>" + "♟".repeat(Math.max(0, p.crew - p.ready)) + "</i></span>", "crew") : "")
      + (sails ? shelf("교역소 " + total(p.tracks) + "곳" + (p.boat >= 0 ? " · 배는 " + (p.boat + 1) + "번" : ""), p.tracks.map((n, t) => '<span class="tvChip"><i class="cube s' + t + '"></i>⌂ ' + n + "</span>").join(""), "posts") : "")
      + shelf("보너스", p.bonus.map((b) => '<span class="tvChip">' + (combo ? mixBonusName(b) : bonusLabel(b)) + "</span>").join(""), "bonus")
      + shelf("납품한 주문 " + p.won.length + " / " + info.goal, p.won.map((c) => '<span class="vpCard"><b>' + c[1] + "점</b>" + goods(unitBag(c[0])) + (benefit(c) ? "<small>" + benefit(c) + "</small>" : "") + "</span>").join(""), "won")
      + (combo === 12 ? shelf("사용한 카드", list(p.used), "used") + shelf("항해에 쓴 카드", list(p.discards), "used") : combo ? shelf("수집한 상인", list(p.discards), "used") : "");
    // Of the table only my own merchants stay on the phone.
    const own = (e) => combo && /^(play|route)$/.test(mixSites({ ...mixPreview(), turn: mySeat() })[Number(e.dataset.site)]?.special);
    let any = false;
    $("atlas").querySelectorAll("[data-site]").forEach((e) => { const keep = own(e); e.toggleAttribute("data-own", !!keep); any ||= keep; });
    root.toggleAttribute("data-cards", !!any);
  }
  // The island as large as its frame (catan-view.js frameMap); a folded map has no size and is left alone.
  const catanMap = () => frameMap();
  // The small life on the island. Its key, the slant and the set of pictures are in the bar above the map (tools).
  let watching = null;
  function catanLife() {
    if (!watching) {
      let later = 0;
      watching = new ResizeObserver(() => { clearTimeout(later); later = setTimeout(() => { if (live && mapSvg()) catanLife(); }, 200); });
      watching.observe($("board"));
    }
    const m = mapSvg()?.getScreenCTM();
    if (api.fast || !m) return;
    CatanLife.sync({ state, map: document.querySelector(".map"), unit: m.a, salt: plan.salt, colors, late: GameSpeed.ms(480) + 90, to: (x, y) => nodeAt({ x, y }) });
  }
  // ---- What moves on the shared island. Everything flies in a layer of its own, so that only the graphics card is busy. ----
  let island = null;
  const flying = new Set();
  const centre = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  const seatBox = (j, pile = false) => ($("scores").querySelector('[data-seat="' + j + '"]' + (pile ? " .ccPile" : "")) || $("scores")).getBoundingClientRect();
  const tileAt = (j) => {
    const t = state.tiles[j], m = mapSvg()?.getScreenCTM(), x = 300 + t.x * 55, y = 277 + t.y * 55;
    return m && new DOMPoint(...(angled ? islandRelief.point(x, y) : [x, y])).matrixTransform(m);
  };
  const nodeAt = (v) => { const m = mapSvg()?.getScreenCTM(), x = 300 + v.x * 55, y = 277 + v.y * 55; return m && new DOMPoint(...(angled ? islandRelief.point(x, y) : [x, y])).matrixTransform(m); };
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
  // A card as one flat picture: a real card (two images, blended shades, shadows) costs the frames of a whole flight.
  // It is drawn large, so that what flies only ever gets smaller. r: the resource, -1 for the back.
  const faces = new Map();
  function face(r) {
    if (faces.has(r)) return faces.get(r);
    CatanCards.sprite();
    const c = document.createElement("canvas"), x = c.getContext("2d"), W = (c.width = 192), H = (c.height = 268), f = { c, copies: [] };
    faces.set(r, f);
    const card = r < 0 ? null : CatanCards.resource(r, Catan.resources[r], null), img = new Image(), symbol = $(r < 0 ? "ccBack" : "ccRes" + r);
    const paint = (picture) => {
      x.fillStyle = r < 0 ? "#123f41" : "#fff8e6";
      x.beginPath(); x.roundRect(0, 0, W, H, 18); x.fill();
      x.save();
      x.beginPath(); x.roundRect(9, 9, W - 18, r < 0 ? H - 18 : 200, 11); x.clip();
      if (picture) { const h = r < 0 ? H - 18 : 200, w = W - 18, k = Math.max(w / picture.width, h / picture.height); x.drawImage(picture, 9 + (w - picture.width * k) / 2, 9 + (h - picture.height * k) / 2, picture.width * k, picture.height * k); }
      x.restore();
      if (r >= 0) { x.fillStyle = "#2c2114"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "800 44px system-ui,sans-serif"; x.fillText(Catan.resources[r], W / 2, 239); }
      x.strokeStyle = "#1a120b"; x.lineWidth = 4; x.beginPath(); x.roundRect(2, 2, W - 4, H - 4, 16); x.stroke();
      for (const copy of f.copies.splice(0)) copy.getContext("2d").drawImage(c, 0, 0);
      f.done = true;
    };
    img.onload = () => paint(img);
    img.onerror = () => { paint(null); faces.delete(r); }; // asked for again with the next card
    const own = r < 0 && islandRelief.pictured && CatanLook.picture("card-back") ? { src: CatanLook.picture("card-back") } : card?.querySelector("img.ccPic");
    const [, , w, h] = (symbol.getAttribute("viewBox") || "0 0 60 60").split(" ");
    img.src = own ? own.src : "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w * 4 + '" height="' + h * 4 + '"><defs>' + $("ccSprite").querySelector("defs").innerHTML + "</defs>" + symbol.innerHTML + "</svg>");
    return f;
  }
  if (tv && catan) addEventListener("load", () => setTimeout(() => { for (let r = -1; r < 5; r++) quietly(() => face(r)); }, 600));
  function flatCard(r) {
    const f = face(r), e = Object.assign(document.createElement("canvas"), { className: "tvCard", width: 192, height: 268 });
    f.done ? e.getContext("2d").drawImage(f.c, 0, 0) : f.copies.push(e);
    return e;
  }
  // What a seat received or gave up since the last roll, shown on its panel until the turn ends.
  // tellAt: the dice lie still. landAt: everything they gave has arrived, and the phones hear of it. calmAt: nothing moves.
  let marks = [], tellAt = 0, landAt = 0, calmAt = 0;
  const wait = (ms, land) => { const item = { end() { if (!flying.delete(item)) return; clearTimeout(t); land(); } }, t = setTimeout(() => item.end(), ms); flying.add(item); };
  const seatOn = (j) => $("scores").querySelector('[data-seat="' + j + '"]');
  function markOf(r, n) {
    const e = Object.assign(document.createElement("span"), { className: "tvGot" });
    e.append(flatCard(r), Object.assign(document.createElement("b"), { textContent: (n > 0 ? "+" : "−") + Math.abs(n) }));
    return e;
  }
  const paintMark = (j) => seatOn(j)?.querySelector(".tvGain").replaceChildren(...Object.entries(marks[j] || {}).filter(([, n]) => n).map(([r, n]) => markOf(+r, n)));
  const paintMarks = () => marks.forEach((_, j) => paintMark(j));
  // The count on a pile stays what it was until the card has really arrived. It belongs to this drawing of the seats.
  function counter(j, n) {
    const seat = seatOn(j), badge = seat?.querySelector(".ccPile .ccCount"), flash = seat?.querySelector(".tvFlash");
    const show = () => { if (badge) badge.textContent = n; };
    show();
    return (d, r) => {
      n += d;
      show();
      (marks[j] ??= {})[r] = (marks[j][r] || 0) + d;
      if (seat?.isConnected) paintMark(j);
      flash?.animate([{ opacity: .5 }, { opacity: 0 }], { duration: 420 });
    };
  }
  // The land the dice chose, lit while the rest of the island goes dark. Returns a function that puts the lights on again.
  function lightUp(tiles, delay) {
    const svg = mapSvg(), map = document.querySelector(".map"), r = svg.getBoundingClientRect(), m = map.getBoundingClientRect(), box = document.createElement("div");
    const hole = tiles.map((t) => islandRelief.hexagon(300 + t.x * 55, 277 + t.y * 55, 53, angled)).join("");
    box.className = "tvGlow";
    box.setAttribute("aria-hidden", "true");
    Object.assign(box.style, { left: r.left - m.left + "px", top: r.top - m.top + "px", width: r.width + "px", height: r.height + "px" });
    box.innerHTML = '<svg viewBox="' + svg.getAttribute("viewBox") + '"><path d="M-900-900H1500V1500H-900Z' + hole + '" fill="#03100e" fill-opacity=".62" fill-rule="evenodd"/><path d="' + hole + '" fill="#fff2a8" fill-opacity=".16" stroke="#3a2403" stroke-width="7" stroke-linejoin="round"/><path d="' + hole + '" fill="none" stroke="#ffe27a" stroke-width="4" stroke-linejoin="round"/></svg>';
    map.append(box);
    box.animate([{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: .55, offset: .6 }, { opacity: 1 }], { duration: GameSpeed.ms(430), delay, fill: "both" });
    return () => { const away = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" }); away.onfinish = () => box.remove(); };
  }
  // A ring around a building, in its owner's colour: it appears with the others and beats when its card leaves.
  function ring(v, delay) {
    const at = nodeAt(v), e = document.createElement("div"), m = mapSvg().getScreenCTM(), map = document.querySelector(".map"), r = map.getBoundingClientRect();
    e.className = "tvRing";
    e.setAttribute("aria-hidden", "true");
    e.style.setProperty("--d", (44 * m.a).toFixed(1));
    e.style.setProperty("--seat", colors[v.owner]);
    e.style.translate = at.x - r.left + "px " + (at.y - r.top) + "px";
    map.append(e);
    // The building itself stands in the light too.
    const copy = copyOf(document.querySelector('#board [data-node="' + state.nodes.indexOf(v) + '"]')), lit = copy?.node;
    if (lit) {
      lit.className = "tvLit";
      Object.assign(lit.style, { left: copy.r.left - 4 - r.left + "px", top: copy.r.top - 4 - r.top + "px" });
      map.append(lit);
      lit.animate([{ opacity: 0, transform: "scale(1.5)" }, { opacity: 1, transform: "scale(1.12)" }], { duration: GameSpeed.ms(230), delay, fill: "both" });
    }
    e.animate([{ opacity: 0, transform: "scale(2.2)" }, { opacity: 1, transform: "scale(.9)", offset: .6 }, { opacity: 1, transform: "none" }], { duration: GameSpeed.ms(230), delay, fill: "both" });
    const beat = (x, a, b) => x?.animate([{ transform: "scale(" + a + ")" }, { transform: "scale(" + b + ")", offset: .35 }, { transform: "scale(" + a + ")" }], { duration: GameSpeed.ms(230) });
    const people = cheer(v, m.a);
    return { beat: () => { beat(e, 1, 1.4); beat(lit, 1.12, 1.4); }, away: () => { for (const x of [e, lit, ...people]) x?.remove(); } };
  }
  // Two dice thrown onto the middle of the table: each tumbles on its own way, bounces twice and shows its number.
  const FACING = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] };
  const dieHtml = (k, value) => '<div class="tvDie ' + (k ? "white" : "red") + '"><i class="shadow"></i><div class="tilt"><div class="cube">' + [1, 2, 3, 4, 5, 6].map((n) => '<i data-n="' + n + '"' + (n === value ? " data-top" : "") + ">" + "<b></b>".repeat(n) + "</i>").join("") + "</div></div></div>";
  const facing = (n) => "rotateX(" + FACING[n][0] + "deg) rotateY(" + FACING[n][1] + "deg)", quiet = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const spread = (k, size) => (k ? 1 : -1) * size * .72;
  // The dice in a hand, on the phone that holds its key down and on the shared screen at the same time.
  function tumble(box, size) {
    if (quiet()) return [];
    return [...box.querySelectorAll(".tvDie")].flatMap((die, k) => {
      const any = (a, b) => a + Math.random() * (b - a), steps = Array.from({ length: 7 }, () => ({ transform: "translate(" + (spread(k, size) + any(-.16, .16) * size) + "px," + -any(0, .42) * size + "px) rotate(" + any(-20, 20) + "deg)" }));
      return [die.animate([...steps, steps[0]], { duration: 520 + k * 70, iterations: Infinity }),
        die.querySelector(".cube").animate([{ transform: "rotateX(0deg) rotateY(0deg)" }, { transform: "rotateX(720deg) rotateY(" + (k ? 360 : -360) + "deg)" }], { duration: 640 + k * 80, iterations: Infinity })];
    });
  }
  // From the hand: up, two bounces on the spot, and over onto the number. Both screens use it, so they end alike.
  function fallFrom(box, size, dice, ms, high) {
    return [...box.querySelectorAll(".tvDie")].flatMap((die, k) => {
      const x = spread(k, size), at = (lift, wide = 1) => "translate(" + x * wide + "px," + -lift + "px)", [a, b] = FACING[dice[k]], options = { duration: ms * (k ? 1 : .9), fill: "both" }, fall = "cubic-bezier(.4,0,1,.7)", rise = "cubic-bezier(0,.4,.6,1)";
      die.querySelectorAll(".cube > i").forEach((face) => face.toggleAttribute("data-top", +face.dataset.n === dice[k]));
      if (quiet()) { die.querySelector(".cube").style.transform = facing(dice[k]); die.style.transform = at(0); return []; }
      return [die.animate([{ transform: at(size * .2), easing: rise }, { transform: at(high, 1.3), offset: .2, easing: fall }, { transform: at(0, 1.1), offset: .42, easing: rise }, { transform: at(high * .4, 1.05), offset: .57, easing: fall }, { transform: at(0), offset: .71, easing: rise }, { transform: at(high * .12), offset: .78, easing: fall }, { transform: at(0), offset: .85 }, { transform: at(0) }], options),
        die.querySelector(".cube").animate([{ transform: "rotateX(" + (a - 1080) + "deg) rotateY(" + (b + (k ? 720 : -720)) + "deg)", easing: "linear" }, { transform: "rotateX(" + (a - 300) + "deg) rotateY(" + (b + (k ? 210 : -210)) + "deg)", offset: .55, easing: "cubic-bezier(.2,.6,.3,1)" }, { transform: facing(dice[k]), offset: .9 }, { transform: facing(dice[k]) }], options)];
    });
  }
  const overMap = (size, r) => {
    const box = document.createElement("div");
    box.className = "tvThrow tvFly pipped";
    box.setAttribute("aria-hidden", "true");
    Object.assign(box.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    box.style.setProperty("--die", size + "px");
    return box;
  };
  const seatTag = (label, who) => { label.textContent = state.players[who].name; label.style.cssText = "background:" + colors[who] + ";color:" + inks[who]; };
  // The shared screen while a phone holds its key down. tossed: a throw the phones have not heard of yet.
  let shaker = null, tossed = null;
  function shake(on) {
    shaker?.();
    shaker = null;
    if (!on || api.fast || quiet()) return;
    const r = document.querySelector(".map").getBoundingClientRect(), size = Math.min(124, r.height * .25), box = overMap(size, r);
    box.innerHTML = '<div class="tvShade"></div>' + dieHtml(0, 6) + dieHtml(1, 1) + '<p class="tvSum"><span></span></p>';
    seatTag(box.querySelector("span"), actor());
    document.body.append(box);
    const moves = tumble(box, size), rattle = () => window.dispatchEvent(new CustomEvent("island-piece", { detail: "roll" })), beat = setInterval(rattle, 270);
    rattle();
    const late = setTimeout(() => shake(false), 30000); // the phone went away with the dice in its hand
    shaker = () => { clearInterval(beat); clearTimeout(late); moves.forEach((m) => m.cancel()); box.remove(); };
  }
  function throwDice(dice, who, ms) {
    const held = !!shaker;
    shake(false);
    tossed = { seat: who, dice: [...dice], ms, at: performance.now() };
    const r = document.querySelector(".map").getBoundingClientRect(), size = Math.min(124, r.height * .25), box = overMap(size, r);
    box.innerHTML = '<div class="tvShade"></div>' + dice.map((value, k) => dieHtml(k, value)).join("") + '<p class="tvSum"><span></span><em>' + dice.join(" + ") + ' =</em><strong></strong></p>';
    const label = box.querySelector("span"), total = dice[0] + dice[1];
    seatTag(label, who);
    box.querySelector("strong").textContent = total === 7 ? "7 · 도둑" : total;
    document.body.append(box);
    const motions = [];
    const run = (node, frames, options) => motions.push(node.animate(frames, { duration: ms, fill: "both", ...options }));
    run(box.querySelector(".tvShade"), [{ opacity: held ? 1 : 0 }, { opacity: 1 }], { duration: 220 });
    if (held) motions.push(...fallFrom(box, size, dice, ms, r.height * .26));
    else box.querySelectorAll(".tvDie").forEach((die, k) => {
      const [x, y] = FACING[dice[k]], side = k ? 1 : -1, W = r.width, H = r.height, end = ms * (k ? 1 : .9);
      const at = (px, lift) => "translate(" + px + "px," + -lift + "px)", rest = side * size * .72;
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
    wait(ms, () => box.classList.add("still"));
    const hold = ms + Math.max(700, GameSpeed.ms(600));
    run(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: hold });
    wait(hold + 240, () => { motions.forEach((m) => m.cancel()); box.remove(); });
    return { still: ms + 200, gone: hold + 120 };
  }
  // Cards held up over the middle of the map until everybody has seen them, then handed over, as on a real table.
  // rows: one for each way cards go, all shown together. {from, to: a seat, -1 for the bank, title for the plate's end,
  // cards: [{r, at: where it comes from, leave(), land()}]}. Returns when the last card has arrived.
  const showPace = () => { let v = 0; try { v = +localStorage.getItem("catan-show"); } catch { /* a private window */ } return v >= .5 && v <= 2 ? v : 1; };
  const gentle = (t) => (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), settle = (t) => 1 - (1 - t) ** 3;
  // A way through the air in small even steps: an arc from a to b, its size from ka to kb.
  const glide = ([ax, ay], [bx, by], ka, kb, lift, ease, put) => Array.from({ length: 15 }, (_, i) => { const t = i / 14, k = ease(t); return { t, transform: put(ax + (bx - ax) * k, ay + (by - ay) * k - Math.sin(Math.PI * k) * lift, ka + (kb - ka) * k) }; });
  function showcase(rows, delay, brisk = 1) {
    const map = document.querySelector(".map").getBoundingClientRect(), beat = (ms) => GameSpeed.ms(ms) * showPace() * brisk, most = Math.max(...rows.map((w) => w.cards.length));
    const enter = beat(440), away = beat(600), stagger = Math.min(beat(130), beat(520) / most), stay = enter + stagger * (most - 1) + beat(620 + 150 * Math.min(5, most)), end = stay + away + stagger * (most - 1), size = Math.min(1.15, map.height * .86 / rows.length / 190);
    const bank = [map.left + map.width / 2, map.bottom - 20], spot = (j) => (j < 0 ? bank : centre(seatBox(j, true)));
    wait(delay, () => CatanLook.sound(rows.length > 1 ? "trade" : "show"));
    rows.forEach((w, n) => {
      const midX = map.left + map.width / 2, midY = map.top + map.height * (n + .5) / rows.length, y = midY + 22 * size, step = Math.min(106 * size, map.width * .84 / w.cards.length);
      const plate = Object.assign(document.createElement("div"), { className: "tvFly tvPlate" }), name = (j) => {
        const b = Object.assign(document.createElement("b"), { textContent: j < 0 ? "은행" : state.players[j].name });
        if (j >= 0) { b.style.setProperty("--seat", colors[j]); b.style.setProperty("--ink", inks[j]); }
        return b;
      };
      plate.append(...(w.title ? [name(w.to), w.title] : [name(w.from), Object.assign(document.createElement("i"), { className: "flowArrow" }), name(w.to)]));
      plate.setAttribute("aria-hidden", "true");
      document.body.append(plate);
      const px = midX - plate.offsetWidth / 2, py = y - 67 * size - plate.offsetHeight - 8, put = "translate(" + px + "px," + py + "px)";
      track(plate, [{ opacity: 0, transform: put + " translateY(12px) scale(.9)", easing: "cubic-bezier(.2,.8,.3,1)" }, { opacity: 1, transform: put, offset: Math.min(.3, enter / end) }, { opacity: 1, transform: put, offset: (stay + away * .35) / end }, { opacity: 0, transform: put, offset: Math.min(1, (stay + away) / end) }, { opacity: 0, transform: put }], delay, end);
      const to = spot(w.to);
      w.cards.forEach((c, k) => {
        const node = flatCard(c.r);
        node.classList.add("tvFly");
        node.setAttribute("aria-hidden", "true");
        document.body.append(node);
        // It rises from where it was earned, hangs in the middle with the least of a sway, and sails in a wide arc into
        // the hand of its owner. Every step is of even length, so nothing jerks.
        const at = (x, yy, z) => "translate(" + (x - 48) + "px," + (yy - 67) + "px) scale(" + z + ")", late = k * stagger, length = end - late, middle = [midX + (k - (w.cards.length - 1) / 2) * step, y], from = c.at || spot(w.from);
        const rise = glide(from, middle, .25, size, 34, settle, at), go = glide(middle, to, size, .36, 46, gentle, at);
        wait(delay + late, () => c.leave?.());
        track(node, [
          ...rise.map(({ t, transform }) => ({ transform, opacity: Math.min(1, t * 5), offset: t * enter / length })),
          { transform: at(middle[0], middle[1] - 5, size * 1.015), opacity: 1, offset: (enter + stay) / 2 / length, easing: "ease-in-out" },
          ...go.map(({ t, transform }) => ({ transform, opacity: 1, offset: (stay + t * away) / length })),
          { transform: go.at(-1).transform, opacity: 0, offset: Math.min(1, (stay + away) / length + .0001) }, { transform: go.at(-1).transform, opacity: 0 },
        ].filter((f, i, all) => !i || f.offset == null || f.offset >= (all[i - 1].offset ?? 0)), delay + late, length);
        wait(delay + late + stay + away * .97, () => { c.land?.(); CatanLook.sound("give"); });
      });
    });
    return delay + end;
  }
  // An animation that is over, or cut short, takes its node along.
  function track(node, frames, delay, duration) {
    const motion = node.animate(frames, { duration, delay, fill: "both" }), item = { end() { if (!flying.delete(item)) return; motion.cancel(); node.remove(); } };
    flying.add(item);
    motion.onfinish = item.end;
  }
  // Two names with an arrow between them, and a word on what happens.
  function nameplate(from, to, text) {
    const plate = Object.assign(document.createElement("div"), { className: "tvFly tvPlate", ariaHidden: "true" }), name = (j) => {
      const b = Object.assign(document.createElement("b"), { textContent: state.players[j].name });
      b.style.setProperty("--seat", colors[j]);
      b.style.setProperty("--ink", inks[j]);
      return b;
    };
    plate.append(name(from), Object.assign(document.createElement("i"), { className: "flowArrow" }), name(to), ...(text ? [text] : []));
    document.body.append(plate);
    return plate;
  }
  // The robber takes a card: the hand of the victim is fanned out face down in the middle. A person has drawn from it on
  // the phone (pick: which one); for a computer player a hand runs along it and stops at one. That card is pulled out of
  // the fan, turned over for everybody to see (r: what it is) and sails to the thief.
  // Returns when it is turned and when it has arrived.
  function heist(from, to, held, r, pick, { leave, land }, delay) {
    const beat = (ms) => Math.max(ms * .6, GameSpeed.ms(ms)), n = Math.min(held, 24), ready = pick >= 0 && pick < n;
    if (!ready) pick = Math.floor(Math.random() * n);
    const spread = ready ? 1 : beat(620), look = ready ? 1 : beat(950), lift = beat(460), flip = beat(420), stay = beat(1250), away = beat(620), total = spread + look + lift + flip + stay + away;
    const { k, x0, y0, at: lie } = inFan(n), seat = centre(seatBox(from, true)), goal = centre(seatBox(to, true));
    const put = (x, y, z, turn = 0, over = 0) => "translate(" + (x - 48) + "px," + (y - 67) + "px) perspective(900px) rotate(" + turn + "deg) rotateY(" + over + "deg) scale(" + z + ")", at = (ms) => Math.min(1, ms / total);
    veil(delay, delay + total, ready);
    wait(delay, () => CatanLook.sound("show"));
    const plate = nameplate(from, to, ""), px = x0 - plate.offsetWidth / 2, py = Math.max(8, y0 - 178 * k - plate.offsetHeight), where = "translate(" + px + "px," + py + "px)";
    track(plate, [{ opacity: 0, transform: where }, { opacity: 1, transform: where, offset: .1 }, { opacity: 1, transform: where, offset: .84 }, { opacity: 0, transform: where }], delay, total);
    const shown = spread + look + lift, turned = shown + flip;
    for (let i = 0; i < n; i++) {
      const [x, y, turn] = lie(i), card = flatCard(-1);
      card.classList.add("tvFly");
      card.setAttribute("aria-hidden", "true");
      document.body.append(card);
      const rest = put(x, y, k, turn), up = put(x, y - 26 * k, k * 1.06, turn), open = ready ? [{ opacity: 1, transform: i === pick ? put(x, y - 44 * k, k * 1.12, turn * .4) : rest }] : [{ opacity: 0, transform: put(...seat, .4) }, { opacity: 1, transform: put(...seat, .4), offset: at(spread * .3 * i / n + 1) }, { opacity: 1, transform: rest, offset: at(spread), easing: "ease-in-out" }];
      // The choosing hand: a wave along the fan, there and back, that stops at the one it takes.
      const pass = (t) => at(spread + look * t), hop = .04, along = .45 * (i + .5) / n, back = .5 + .42 * (n - 1 - i) / Math.max(1, n - 1 - pick);
      const hops = ready ? [] : [along, ...(i >= pick ? [back] : [])].flatMap((t) => [[t - hop, rest], [t, up], [t + hop, rest]]).map(([t, transform]) => ({ opacity: 1, transform, offset: pass(Math.max(.002, Math.min(.998, t))) })).sort((f, g) => f.offset - g.offset);
      const settled = ready ? [] : [{ opacity: 1, transform: rest, offset: pass(1), easing: "cubic-bezier(.2,.8,.3,1.1)" }];
      track(card, [...open, ...hops, ...(i === pick
        ? [...settled, { opacity: 1, transform: put(x0, y0 - 20, k * 1.75), offset: at(shown), easing: "ease-in" }, { opacity: 1, transform: put(x0, y0 - 26, k * 1.85, 0, 90), offset: at(shown + flip / 2) }, { opacity: 0, transform: put(x0, y0 - 26, k * 1.85, 0, 90), offset: at(shown + flip / 2) + .0001 }, { opacity: 0, transform: put(x0, y0 - 26, k * 1.85, 0, 90) }]
        : [...settled, { opacity: 1, transform: rest, offset: at(spread + look + lift * .7), easing: "ease-in" }, { opacity: 1, transform: put(...seat, .4), offset: at(turned) }, { opacity: 0, transform: put(...seat, .4), offset: at(turned + 30) }, { opacity: 0, transform: put(...seat, .4) }])], delay, total);
      if (i === pick) card.style.zIndex = 23;
    }
    const face = flatCard(r), edge = put(x0, y0 - 26, k * 1.85, 0, -90);
    Object.assign(face.style, { zIndex: 24 });
    face.classList.add("tvFly", "tvTaken");
    face.setAttribute("aria-hidden", "true");
    document.body.append(face);
    track(face, [{ opacity: 0, transform: edge }, { opacity: 0, transform: edge, offset: at(shown + flip / 2) }, { opacity: 1, transform: edge, offset: at(shown + flip / 2) + .0001, easing: "ease-out" }, { opacity: 1, transform: put(x0, y0 - 20, k * 1.8), offset: at(turned) }, { opacity: 1, transform: put(x0, y0 - 24, k * 1.84), offset: at(turned + stay), easing: "cubic-bezier(.5,0,.3,1)" }, { opacity: 1, transform: put(...goal, .36) }], delay, total);
    wait(delay + spread + look, () => { leave(); CatanLook.sound("trade"); });
    wait(delay + total - 20, () => { land(); CatanLook.sound("give"); });
    return [delay + shown + flip / 2, delay + total];
  }
  // A roll that does not make the land richer still counts: its name and how far it is to the next step.
  function gleam(t) {
    const piece = document.querySelector('#board [data-land="' + state.tiles.indexOf(t) + '"]'), level = islandRelief.wealth(t), { steps, works } = islandRelief;
    if (!piece || !level) return;
    const r = piece.getBoundingClientRect(), unit = r.width / 115.5, x = r.left + r.width / 2, y = r.top + unit * (angled ? 79.75 : 63.25), ms = Math.max(900, GameSpeed.ms(1250)), add = (tag, name, more = {}) => document.body.appendChild(Object.assign(document.createElement(tag), { className: "tvFly " + name, ariaHidden: "true", ...more }));
    const done = t.grown - steps[level - 1], need = steps[level] - steps[level - 1], name = add("b", "tvWorkName"), put = (dy, k = 1) => "translate(" + (x - name.offsetWidth / 2) + "px," + (y + unit * 36 + dy) + "px) scale(" + k + ")";
    name.append(Object.assign(document.createElement("i"), { textContent: need ? "●".repeat(done) + "○".repeat(need - done) : "✦ " + (done + 1) }), works[t.res === 8 ? 4 : t.res][level - 1]);
    track(name, [{ opacity: 0, transform: put(8, .7) }, { opacity: 1, transform: put(0, 1.08), offset: .15 }, { opacity: 1, transform: put(0), offset: .85 }, { opacity: 0, transform: put(-6) }], 0, ms);
    for (let i = 0; i < (need ? 6 : 14); i++) {
      const e = add("i", "tvSpark"), turn = i * 2.4, far = 20 + (i % 4) * 9, go = (up, z) => "translate(" + (x + Math.cos(turn) * unit * far) + "px," + (y + (Math.sin(turn) * far * .6 - up) * unit) + "px) scale(" + z + ")";
      track(e, [{ opacity: 0, transform: go(0, .4) }, { opacity: 1, transform: go(22, need ? .9 : 1.3), offset: .35 }, { opacity: 0, transform: go(need ? 42 : 64, .3) }], i * 45, ms * .7);
    }
  }
  // Something dark under the cards, for as long as they are shown.
  function veil(delay, until, dark = false) {
    const e = Object.assign(document.createElement("div"), { className: "tvVeil" });
    document.querySelector(".map").append(e);
    track(e, [{ opacity: +dark }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .85 }, { opacity: 0 }], delay, until - delay);
  }
  // A land that came up often enough becomes a richer one: the tile leaves the island, turns over in the air and comes
  // down new, with a wave of gold, rays and its name. Until then the island shows what was there.
  function prosper(tiles) {
    const news = tiles.flatMap((t) => {
      const level = islandRelief.wealth(t), old = { ...t, grown: t.grown - 1 }, k = state.tiles.indexOf(t), piece = document.querySelector('#board [data-land="' + k + '"]');
      if (!piece || level === islandRelief.wealth(old)) return [];
      const next = piece.getAttribute("href"), was = /href="([^"]+)"/.exec(islandRelief.tile(old, 300 + t.x * 55, 277 + t.y * 55, angled))[1];
      new Image().src = next;
      piece.setAttribute("href", was);
      const small = [...document.querySelectorAll('#board [data-grown="' + k + 'a"], #board [data-grown="' + k + 'b"]')];
      for (const e of small) e.style.visibility = "hidden";
      return [{ t, level, piece, was, next, small }];
    });
    const show = ({ piece, next, small }) => { piece.setAttribute("href", next); for (const e of small) e.style.visibility = ""; };
    return !news.length ? null : (ms) => {
      CatanLook.sound("grow");
      for (const one of news) {
        const { t, level, piece, was, next } = one, r = piece.getBoundingClientRect(), unit = r.width / 115.5, x = r.left + r.width / 2, y = r.top + unit * (angled ? 79.75 : 63.25);
        const add = (tag, name, more = {}) => document.body.appendChild(Object.assign(document.createElement(tag), { className: "tvFly " + name, ariaHidden: "true", ...more }));
        // Rays and a wave under the tile.
        const rays = add("i", "tvRays"), wave = add("i", "tvWave");
        for (const e of [rays, wave]) { const d = unit * (e === rays ? 210 : 104); e.style.width = d + "px"; e.style.height = d + "px"; }
        const mid = (e, k, turn = 0) => "translate(" + (x - parseFloat(e.style.width) / 2) + "px," + (y - parseFloat(e.style.width) / 2) + "px) scaleY(" + (angled ? islandRelief.rise : 1) + ") scale(" + k + ") rotate(" + turn + "deg)";
        track(rays, [{ opacity: 0, transform: mid(rays, .3) }, { opacity: 1, transform: mid(rays, 1, 20), offset: .3 }, { opacity: .9, transform: mid(rays, 1.1, 60), offset: .7 }, { opacity: 0, transform: mid(rays, .7, 84) }], 0, ms);
        track(wave, [{ opacity: 0, transform: mid(wave, .5), offset: 0 }, { opacity: 0, transform: mid(wave, .5), offset: .55 }, { opacity: 1, transform: mid(wave, .9), offset: .58 }, { opacity: 0, transform: mid(wave, 2.1), offset: .88 }, { opacity: 0, transform: mid(wave, 2.1) }], 0, ms);
        // The tile itself: its old face until it stands on edge, its new one from there.
        const size = { src: was, alt: "" }, a = add("img", "tvTile", size), b = add("img", "tvTile", { ...size, src: next });
        for (const e of [a, b]) { e.style.width = r.width + "px"; e.style.height = r.height + "px"; }
        const put = (up, k, side = k) => "translate(" + r.left + "px," + (r.top - up * unit) + "px) scale(" + side + "," + k + ")";
        track(a, [{ opacity: 1, transform: put(0, 1), easing: "cubic-bezier(.3,0,.3,1)" }, { opacity: 1, transform: put(26, 1.3), offset: .2, easing: "ease-in" }, { opacity: 1, transform: put(40, 1.4, .02), offset: .31 }, { opacity: 0, transform: put(40, 1.4, .02), offset: .312 }, { opacity: 0, transform: put(40, 1.4, .02) }], 0, ms);
        track(b, [{ opacity: 0, transform: put(40, 1.4, .02) }, { opacity: 0, transform: put(40, 1.4, .02), offset: .309 }, { opacity: 1, transform: put(40, 1.4, .02), offset: .311, easing: "ease-out" }, { opacity: 1, transform: put(34, 1.45), offset: .42, easing: "cubic-bezier(.6,0,.9,.5)" }, { opacity: 1, transform: put(0, 1), offset: .56 }, { opacity: 1, transform: put(0, .93, 1.07), offset: .6 }, { opacity: 1, transform: put(2, 1.05, .98), offset: .67 }, { opacity: 1, transform: put(0, 1), offset: .74 }, { opacity: 1, transform: put(0, 1), offset: .97 }, { opacity: 0, transform: put(0, 1) }], 0, ms);
        wait(ms * .62, () => show(one));
        for (let i = 0; i < 12; i++) {
          const e = add("i", "tvSpark"), turn = i / 12 * Math.PI * 2 + .2, far = 58 + (i % 3) * 16, go = (k, up, z) => "translate(" + (x + Math.cos(turn) * unit * far * k) + "px," + (y + (Math.sin(turn) * far * k * .6 - up) * unit) + "px) scale(" + z + ")";
          track(e, [{ opacity: 0, transform: go(.5, 0, .4) }, { opacity: 0, transform: go(.5, 0, .4), offset: .55 }, { opacity: 1, transform: go(.8, 20, 1.2), offset: .62 }, { opacity: 1, transform: go(1.05, 24, 1), offset: .7 }, { opacity: 0, transform: go(1.2, 2, .4), offset: .86 }, { opacity: 0, transform: go(1.2, 2, .4) }], 0, ms);
        }
        const name = add("b", "tvWorkName");
        name.append(Object.assign(document.createElement("i"), { textContent: level > 6 ? "♛".repeat(level - 6) : "★".repeat(level) + "☆".repeat(6 - level) }), islandRelief.works[t.res === 8 ? 4 : t.res][level - 1]);
        const up = (dy, k = 1) => "translate(" + (x - name.offsetWidth / 2) + "px," + (y + unit * 36 + dy) + "px) scale(" + k + ")";
        track(name, [{ opacity: 0, transform: up(8, .6) }, { opacity: 0, transform: up(8, .6), offset: .55 }, { opacity: 1, transform: up(0, 1.15), offset: .64 }, { opacity: 1, transform: up(0), offset: .7 }, { opacity: 1, transform: up(0), offset: .93 }, { opacity: 0, transform: up(-6) }], 0, ms);
      }
    };
  }
  // The people of a village that earned something come out and jump. One small drawing for each seat, moved by the
  // graphics card only.
  const folk = new Map();
  function person(j) {
    if (!folk.has(j)) {
      const c = Object.assign(document.createElement("canvas"), { width: 48, height: 72 }), x = c.getContext("2d");
      x.lineCap = "round"; x.lineJoin = "round";
      const body = (w, color) => {
        x.strokeStyle = color; x.fillStyle = color;
        x.lineWidth = w; for (const [a, b] of [[[17, 34], [8, 15]], [[31, 34], [40, 15]], [[20, 54], [17, 66]], [[28, 54], [31, 66]]]) { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
      };
      body(11, "#1a120b"); x.beginPath(); x.roundRect(13, 27, 22, 30, 8); x.fill(); x.beginPath(); x.arc(24, 17, 11, 0, 7); x.fill();
      body(6, "#f0c79a"); x.fillStyle = colors[j]; x.beginPath(); x.roundRect(16, 30, 16, 25, 6); x.fill();
      x.fillStyle = "#f0c79a"; x.beginPath(); x.arc(24, 17, 8, 0, 7); x.fill();
      x.fillStyle = "#5b3619"; x.beginPath(); x.arc(24, 14, 8, Math.PI, 0); x.fill();
      folk.set(j, c);
    }
    const e = Object.assign(document.createElement("canvas"), { className: "tvFolk", width: 48, height: 72 });
    e.getContext("2d").drawImage(folk.get(j), 0, 0);
    return e;
  }
  function cheer(v, unit) {
    const at = nodeAt(v), map = document.querySelector(".map"), r = map.getBoundingClientRect(), h0 = unit * 19;
    let h = h0, w = h0 * 2 / 3;
    return (v.level > 1 ? [-26, -13, 12, 27] : [-23, 2, 24]).map((dx, k) => {
      const f = CatanLife.film("cheer-" + v.owner, unit, 24, 800), e = f ? Object.assign(f.c, { className: "tvFolk film" }) : person(v.owner);
      if (f) { h = f.h; w = f.w; f.steps.motion.currentTime = k * 210; }
      const x = at.x - r.left + dx * unit - w / 2, y = at.y - r.top + (k % 2 ? 19 : 14) * unit - h, put = "translate(" + x + "px," + y + "px)", up = put + " translateY(" + -h * .55 + "px)";
      e.style.width = w + "px"; e.style.height = h + "px";
      map.append(e);
      e.animate([{ transform: put + " scale(1.12,.86)", easing: "cubic-bezier(.2,.7,.4,1)" }, { transform: up + " rotate(" + (k % 2 ? 9 : -9) + "deg)", offset: .5, easing: "cubic-bezier(.6,0,.8,.3)" }, { transform: put + " scale(1.12,.86)" }], { duration: 460 + k * 45, delay: -k * 130, iterations: Infinity });
      return e;
    });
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
    CatanLife.calm();
    tellAt = landAt = calmAt = 0;
    const rolled = !was.dice && !!now.dice;
    if (!rolled) shake(false);
    if (rolled || !now.dice) marks = [];
    paintMarks();
    if (api.fast || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const ms = GameSpeed.ms(480), start = performance.now();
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
      const a = tileAt(was.tile), b = tileAt(now.tile), piece = document.querySelector('#board [data-thief="' + now.tile + '"]'), copy = piece && copyOf(piece);
      if (a && b && copy) {
        const [x, y] = centre(copy.r), time = ms * 1.6;
        piece.style.visibility = "hidden";
        fly(copy.node, [x + a.x - b.x, y + a.y - b.y], [x, y], { ms: time, from: 1.15, lift: 80, land: () => { piece.style.visibility = ""; } });
        after = time + 150;
        until(after);
      }
    }
    if (rolled) {
      const corner = $("tvDice"), t = throwDice(s.dice, s.turn, Math.max(900, GameSpeed.ms(1050)));
      corner.style.visibility = "hidden";
      CatanLife.rest(); // the throw has the screen to itself
      after = t.gone;
      tellAt = start + t.still;
      wait(t.still, () => { corner.style.visibility = ""; });
      until(after);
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
    // Both sides of a trade lie in the middle together before they change hands.
    const rows = [], row = (from, to) => rows.find((w) => w.from === from && w.to === to) || rows[rows.push({ from, to, cards: [] }) - 1];
    if (passed.length === 1 && ["victim", "robber", "pirate"].includes(was.phase)) {
      const [[j, to, r]] = passed, [shown, done] = heist(j, to, size(was.hands[j]), r, pulled?.from === j ? pulled.pick : -1, { leave: () => give[j](-1, -1), land: () => give[to](1, -1) }, after);
      passed.length = 0;
      wait(after, CatanLife.rest);
      after = done;
      landAt = start + shown; // the two phones turn the card over while it is held up
      until(done);
    }
    for (const [j, to, r] of passed) row(j, to).cards.push({ r: open ? r : -1, leave: () => give[j](-1, open ? r : -1), land: () => give[to](1, open ? r : -1) });
    // What the island yields is open to everybody: the land lights up, then the buildings beside it, and then the
    // cards of one player after the other, from the seat at the top to the one at the bottom, are held up and handed over.
    const yields = [], commodity = { 0: 6, 2: 5, 4: 7 };
    const reap = (k, n, times) => {
      const t = s.tiles[k], owner = s.nodes[n].owner;
      for (let i = 0; i < times; i++) for (const r of i ? [commodity[t.res], t.res] : [t.res, commodity[t.res]]) if (r != null && gain[owner][r] > 0) { gain[owner][r] -= 1; yields.push({ n, j: owner, r }); break; }
    };
    const total = s.dice[0] + s.dice[1], chosen = rolled && total !== 7 ? s.tiles.filter((t, k) => t.num === total && k !== s.robber && t.res >= 0) : [];
    if (rolled) chosen.forEach((t) => { const k = s.tiles.indexOf(t); s.nodes.forEach((v, n) => { if (v.owner >= 0 && v.tiles.includes(k)) reap(k, n, v.level); }); });
    else if (was.phase === "setupVillage") now.nodes.forEach((v, n) => { if (v !== was.nodes[n] && s.nodes[n].owner >= 0) { s.nodes[n].tiles.forEach((k) => reap(k, n, 1)); after = ms + 90; } });
    const rings = new Map();
    let dark = null;
    const same = chosen.filter((t) => islandRelief.wealth(t) === islandRelief.wealth({ ...t, grown: t.grown - 1 })), better = rolled && chosen.length && mapSvg() ? prosper(chosen) : null;
    if (chosen.length && mapSvg()) {
      wait(after, () => { dark = lightUp(chosen, 0); CatanLook.sound("land"); for (const t of chosen) CatanLook.sound("life-" + ["wood", "brick", "wool", "grain", "ore"][t.res]); CatanLife.stir(chosen.map((t) => s.tiles.indexOf(t))); }); // made when it is needed: the throw has the first frames for itself
      after += GameSpeed.ms(560);
      wait(after - GameSpeed.ms(300), () => same.forEach(gleam));
      if (better) { const ms = Math.max(800, GameSpeed.ms(1500)); wait(after, () => better(ms)); after += ms; until(after + 60); }
      const beside = s.nodes.filter((v) => v.owner >= 0 && v.tiles.some((k) => chosen.includes(s.tiles[k])));
      wait(after, () => { beside.forEach((v) => rings.set(v, ring(v, 0))); if (beside.length) CatanLook.sound("cheer"); });
      if (beside.length) after += GameSpeed.ms(600);
    }
    yields.sort((a, b) => a.j - b.j);
    if (yields.length) wait(after + GameSpeed.ms(200), CatanLife.rest); // everybody looks at the cards now
    const takers = new Set(yields.map((y) => y.j)), brisk = [1, 1, .9, .76, .66][takers.size] || .6; // the more who earn, the shorter each is shown
    for (const j of takers) {
      const mine = yields.filter((y) => y.j === j), from = after;
      after = showcase([{ from: -1, to: j, title: "+" + mine.length + "장", cards: mine.map(({ n, r }) => {
        const v = s.nodes[n], p = nodeAt(v);
        return { r, at: p && [p.x, p.y], leave: () => rings.get(v)?.beat(), land: () => give[j](1, r) };
      }) }], after, brisk);
      if (!chosen.length) veil(from, after);
      until(after);
      after -= GameSpeed.ms(150); // the next one is already on the way
    }
    if (yields.length) after += GameSpeed.ms(150);
    // A trade with the bank, or a gift of it. What is paid for a building only shows as a number.
    gain.forEach((g, j) => {
      if (!g.some((n) => n > 0)) return;
      g.forEach((n, r) => { for (let k = 0; k < Math.abs(n); k++) n < 0 ? row(j, -1).cards.push({ r, leave: () => give[j](-1, r) }) : row(-1, j).cards.push({ r, land: () => give[j](1, r) }); g[r] = 0; });
    });
    if (rows.length) {
      const from = after;
      wait(from, CatanLife.rest);
      after = showcase(rows, after);
      veil(from, after);
      until(after);
    }
    if (chosen.length) { until(after); wait(after, () => { dark?.(); rings.forEach((v) => v.away()); }); }
    if (rolled) landAt = start + Math.max(after, end);
    // Everything else comes from the bank or goes back to it: the panel only says how many.
    gain.forEach((g, j) => g.forEach((n, r) => { if (n) wait(after, () => give[j](n, open || was.phase !== "discard" ? r : -1)); }));
    calmAt = start + end;
    if (end) wait(end, CatanLife.calm);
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
    const costs = Object.assign(document.createElement("button"), { type: "button", className: "tvCosts", textContent: "비용 카드", onclick: () => CatanTrade.showCosts(state, j) });
    box.replaceChildren(...text.map((t, i) => Object.assign(document.createElement(i ? "span" : "b"), { textContent: t })), costs);
  }
  // ---- The shared screen shows what the player whose turn it is does: a plate in the corner of the sea, a line on the
  // seat, and on the island every place that can be chosen, with the piece where the finger points. ----
  let doing = null, busyKey = "";
  // [the whole line, the short one for the seat]
  const DOING = { road: ["도로 놓을 자리를 고르는 중", "도로 놓는 중"], ship: ["배 띄울 자리를 고르는 중", "배 놓는 중"], village: ["마을 지을 자리를 고르는 중", "마을 짓는 중"], city: ["도시로 키울 마을을 고르는 중", "도시 짓는 중"], robber: ["도둑 옮길 땅을 고르는 중", "도둑 옮기는 중"], pirate: ["해적 옮길 바다를 고르는 중", "해적 옮기는 중"], sail: ["옮길 배를 고르는 중", "배 옮기는 중"], relocate: ["배의 새 항로를 고르는 중", "배 옮기는 중"], recruit: ["기사 세울 자리를 고르는 중", "기사 모집 중"], wall: ["성벽 쌓을 도시를 고르는 중", "성벽 쌓는 중"], bank: ["은행·항구와 교역하는 중", "교역 중"], offer: ["교환할 상대를 고르는 중", "교환 중"], answer: ["교환 제안을 살펴보는 중", "제안 보는 중"], discard: ["버릴 카드를 고르는 중", "카드 버리는 중"], steal: ["카드를 가져올 상대를 고르는 중", "카드 뽑는 중"] };
  const PICTURE = { road: "road1-", ship: "ship-", village: "village-", city: "city-", recruit: "knight-", relocate: "ship-", sail: "ship-" };
  const PHASE = { setupVillage: ["village", -1], setupRoad: ["road", -1], robber: ["robber", -1], victim: ["steal", -9], discard: ["discard", -9] };
  function hearBusy(seat, d) {
    if (!catan || !live || seat !== actor()) return;
    doing = Array.isArray(d) && typeof d[0] === "string" && Object.hasOwn(DOING, d[0]) && Number.isInteger(d[1]) ? { seat, count, k: d[0], n: d[1], pick: Number.isInteger(d[2]) ? d[2] : -1 } : null;
    showBusy();
  }
  function showBusy() {
    const seat = actor(), map = document.querySelector(".map"), svg = mapSvg();
    if (doing && (doing.count !== count || doing.seat !== seat)) doing = null;
    const s = state, human = seat >= 0 && seat < plan.phones && !over();
    const now = !human ? null : doing || (s.phase === "offer" && s.offer.from !== seat ? { k: "answer", n: s.offer.from } : PHASE[s.phase] ? { k: PHASE[s.phase][0], n: PHASE[s.phase][1] } : null);
    document.querySelectorAll("#scores .tvBusy").forEach((e) => e.remove());
    const box = $("tvBusy"), prey = now?.k === "steal" ? (s.victims.includes(now.n) ? now.n : s.victims.length === 1 ? s.victims[0] : -1) : -1;
    holdOut(prey, now?.pick ?? -1);
    if (!now || !svg) { box?.remove(); busyKey = ""; return; }
    const partner = ["offer", "answer"].includes(now.k) && now.n >= 0 && now.n !== seat ? s.players[now.n] : prey >= 0 ? s.players[prey] : null, other = partner ? s.players.indexOf(partner) : -1;
    const [long, short] = DOING[now.k], text = now.k === "offer" && partner ? "교환을 준비하는 중" : prey >= 0 ? "카드를 한 장 뽑는 중" : long;
    const tag = (cls, t) => Object.assign(document.createElement("span"), { className: cls, textContent: t });
    for (const j of partner ? [seat, other] : [seat]) seatOn(j)?.append(tag("tvBusy", j === seat ? short : s.players[seat].name + (prey >= 0 ? " 님이 뽑는 중" : " 님과 교환")));
    const key = [count, seat, now.k, now.n, angled, svg.getAttribute("viewBox"), svg.clientWidth, svg.clientHeight].join();
    if (box && key === busyKey) return;
    busyKey = key;
    const place = box || Object.assign(document.createElement("div"), { id: "tvBusy" });
    if (!box) { place.setAttribute("aria-hidden", "true"); map.append(place); }
    const note = document.createElement("p"), plate = (j) => { const b = document.createElement("b"); seatTag(b, j); return b; }, line = tag("tvDo", "");
    if (PICTURE[now.k]) line.append(Object.assign(document.createElement("img"), { alt: "", src: CatanLook.file(PICTURE[now.k] + seat) }));
    else if (["robber", "steal"].includes(now.k)) line.append(Object.assign(document.createElement("img"), { alt: "", src: CatanLook.file("robber") }));
    line.append(text);
    const who = tag("tvWho", "");
    who.append(plate(seat));
    if (partner) who.append(tag("tvSwap", prey >= 0 ? "←" : "⇄"), plate(other));
    note.append(who, line, document.createElement("i"));
    note.style.setProperty("--seat", colors[seat]);
    place.replaceChildren(note);
    // The places: one sheet over the map that only fades, so the island is not painted again.
    const P = (v) => (angled ? islandRelief.point(300 + v.x * 55, 277 + v.y * 55) : [300 + v.x * 55, 277 + v.y * 55]), edges = ["road", "ship", "sail", "relocate"].includes(now.k), tile = ["robber", "pirate"].includes(now.k);
    if (now.n < -1 || partner || ["offer", "bank"].includes(now.k)) return;
    const spots = [...new Set(Catan.choices(s).filter((a) => a[0] === now.k).map((a) => a[1]))], r = svg.getBoundingClientRect(), m = map.getBoundingClientRect();
    const sheet = (cls, html) => { const e = document.createElement("div"); e.className = cls; Object.assign(e.style, { left: r.left - m.left + "px", top: r.top - m.top + "px", width: r.width + "px", height: r.height + "px" }); e.innerHTML = '<svg viewBox="' + svg.getAttribute("viewBox") + '">' + html + "</svg>"; place.append(e); return e; };
    const ends = (n) => [P(s.nodes[s.edges[n].a]), P(s.nodes[s.edges[n].b])], cut = ([ax, ay], [bx, by]) => [ax + (bx - ax) * .2, ay + (by - ay) * .2, bx - (bx - ax) * .2, by - (by - ay) * .2].map((v) => v.toFixed(1));
    const mark = (n) => {
      if (edges) { const [a, b, c, d] = cut(...ends(n)); return [["#120b04", 11], ["#fff3b0", 8], [colors[seat], 4]].map(([color, w]) => '<path d="M' + a + " " + b + "L" + c + " " + d + '" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round"/>').join(""); }
      const [x, y] = P(tile ? s.tiles[n] : s.nodes[n]), size = tile ? 21 : 9;
      return '<circle cx="' + x + '" cy="' + (y + (tile ? 8 : 0)) + '" r="' + size + '" fill="' + (tile ? "none" : "#fff3b0") + '" stroke="#120b04" stroke-width="6"/><circle cx="' + x + '" cy="' + (y + (tile ? 8 : 0)) + '" r="' + size + '" fill="none" stroke="' + colors[seat] + '" stroke-width="3.4"/>';
    };
    if (now.n < 0) return void sheet("tvSpots", spots.map(mark).join(""));
    if (!spots.includes(now.n)) return;
    sheet("tvSpots few", mark(now.n));
    const [x, y] = edges ? [0, 1].map((i) => (ends(now.n)[0][i] + ends(now.n)[1][i]) / 2) : P(tile ? s.tiles[now.n] : s.nodes[now.n]);
    const ghost = now.k === "road" ? islandRelief.road(...ends(now.n), seat, colors[seat], angled) : now.k === "ship" || now.k === "relocate" ? islandRelief.ship(x, y, seat) : tile ? islandRelief.robber(x - (s.tiles[now.n].num ? 17 : 3), y + 10) : now.k === "village" || now.k === "city" ? islandRelief.building(x, y, seat, now.k === "city") : "";
    if (ghost) sheet("tvGhost", ghost);
  }
  // The hand of the one who is robbed, held out face down over the island; the card under the finger stands out of it.
  const inFan = (n) => {
    const map = document.querySelector(".map").getBoundingClientRect(), k = Math.min(1.25, map.height / 430), step = Math.min(66 * k, map.width * .7 / n);
    return { map, k, x0: map.left + map.width / 2, y0: map.top + map.height * .55, at: (i) => { const side = i - (n - 1) / 2, far = side / Math.max(1, n / 2); return [map.left + map.width / 2 + side * step, map.top + map.height * .55 + far * far * 26 * k, side * Math.min(5, 34 / n)]; } };
  };
  const sized = (j) => Math.min(24, state.players[j].hand.reduce((x, y) => x + y, 0));
  let heldOut = null, pulled = null; // pulled: the card of the fan that a phone has drawn
  function holdOut(j, pick) {
    if (j < 0) { heldOut?.box.remove(); heldOut = null; return; }
    const n = sized(j), { map, k, at } = inFan(n), key = [count, j, n, map.width, map.height].join();
    if (heldOut?.key !== key) {
      heldOut?.box.remove();
      const box = Object.assign(document.createElement("div"), { id: "tvFan", ariaHidden: "true" }), cards = Array.from({ length: n }, () => flatCard(-1));
      Object.assign(box.style, { left: map.left + "px", top: map.top + "px", width: map.width + "px", height: map.height + "px" });
      box.append(...cards);
      document.body.append(box);
      heldOut = { key, box, cards };
    }
    heldOut.cards.forEach((c, i) => { const [x, y, turn] = at(i), up = i === pick; c.style.transform = "translate(" + (x - map.left - 48) + "px," + (y - map.top - 67 - (up ? 44 * k : 0)) + "px) rotate(" + (up ? turn * .4 : turn) + "deg) scale(" + (up ? k * 1.12 : k) + ")"; c.toggleAttribute("data-up", up); });
  }
  // What came into my hand in secret: the card the robber took (the one who lost it sees it too), and a card just drawn.
  let known = null;
  function catanNews() {
    const s = state, me = remote.me, p = s.players[me], sum = (a) => a.reduce((x, y) => x + y, 0), was = known;
    known = { salt: plan.salt, me, phase: s.phase, hand: p.hand.slice(), fresh: p.fresh.slice(), progress: p.progress?.length || 0, held: s.players.map((q) => sum(q.hand)) };
    if (!was || was.salt !== known.salt || was.me !== me) return;
    if (["victim", "robber", "pirate"].includes(was.phase) && s.phase !== "victim") {
      const change = p.hand.map((n, r) => n - was.hand[r]), r = change.findIndex(Boolean), mine = s.turn === me;
      const other = mine ? known.held.findIndex((n, j) => j !== me && n < was.held[j]) : s.turn;
      if (sum(change.map(Math.abs)) === 1 && change[r] === (mine ? 1 : -1) && other >= 0) CatanTrade.peek(r, s.players[other].name + (mine ? " 님에게서 가져온 카드" : " 님이 가져간 카드"));
    }
    const k = p.fresh.findIndex((n, i) => n > was.fresh[i]);
    if (k >= 0) CatanTrade.devCard(s, me, k, "방금 뽑은 카드");
    else if (known.progress > was.progress) CatanTrade.progressCard(p.progress.at(-1), "방금 받은 진보 카드");
  }
  // Trading on the phone takes the place of everything else (catan-trade.js draws it).
  function catanTrade() {
    const incoming = state.phase === "offer" && remote.on && actions.some((a) => a[0] === "accept"), open = incoming || CatanTrade.open || (remote.on && CatanTrade.KINDS.includes(selected));
    let box = $("tvTrade");
    root.toggleAttribute("data-trade", open);
    root.toggleAttribute("data-incoming", incoming);
    if (!open) { box?.remove(); return; }
    if (!box) { box = document.createElement("section"); box.id = "tvTrade"; document.querySelector("#game .table").append(box); }
    CatanTrade.draw(box, { state, me: remote.me, actions, many: true, pick: selected, leave: () => { selected = null; render(); }, async act(a) {
      const from = shown.count;
      await submit(a);
      if (!sending && CatanTrade.waiting && shown.count === from) { CatanTrade.refused(); catanTrade(); } // refused on the way
    } });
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
      const facts = tag("tvFacts", ""), won = tag("tvPrizes", "");
      facts.append(...pieces(j).map((t) => tag("", t)), tag("", s.mode === "knights" ? "개선 " + q.tracks.join("·") : "기사 " + q.army));
      for (const [k, owner] of Object.entries(s.awards)) if (owner === j) won.append(CatanTrade.award(s, k, false));
      row.append(facts);
      if (won.firstChild) facts.append(won);
      seat.append(tag("tvFlash", ""), name, tag("tvGain", ""), tag("tvPoints", Catan.points(s, j, over()) + "점"), row);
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

  if (catan && !tv) CatanTrade.onPick = tellBusy;
  const api = window.BoardTv = {
    mode, game, fast: params.has("fast"),
    // The page has loaded. A fresh table waits behind the lobby; a phone waits for its first view.
    ready() { if (century && !tv) nameDialogs(); if (game === "splendor" && !tv) splendorSteps(); if (!catan) { online = seatOf(-1, ["", "", "", ""], 0, g.players.length, ""); quietly(render); } },
    // shared screen
    begin, views, actor, over, status, endMotion, moving,
    // The keys of the bar that belong to this game: [name, what it does].
    tools: () => (!catan || !live ? [] : [
      ["움직임 " + (CatanLife.on ? "끄기" : "켜기"), () => { CatanLife.on = !CatanLife.on; catanLife(); }],
      [angled ? "평면 보기" : "입체 보기", () => { angled = !angled; render(); api.onChange?.(); }],
      ...(CatanLook.choosing && islandRelief.pictured ? [["구성품", () => CatanLook.open()]] : []),
    ]),
    look() { faces.clear(); if (tv && live) api.onChange?.(); },
    // How long the cards are held up, beside the speed of everything.
    showPace: !catan ? null : { choices: [[.55, "짧게"], [.78, "조금 짧게"], [1, "자연스럽게 · 기본"], [1.4, "길게"], [1.9, "아주 길게"]], get value() { return showPace(); }, set value(v) { try { localStorage.setItem("catan-show", String(v)); } catch { /* a private window */ } } },
    sound() { catan ? document.querySelector("[data-bgm-toggle]").click() : openPreferences(); },
    // How long the table still keeps a roll to itself; the phones hear of it when the dice lie still.
    hold: () => (catan && !api.fast ? Math.max(0, landAt - performance.now()) : 0),
    // A phone holds the dice, or has put them down again. What has just been thrown, once, for the phones to throw along.
    shake(seat, on) { if (catan && live && seat === actor() && state.phase === "turn" && !state.rolled) shake(on); },
    doing: hearBusy,
    toss() { const t = tossed; tossed = null; return t && { seat: t.seat, dice: t.dice, ms: Math.max(0, Math.round(t.ms - (performance.now() - t.at))) }; },
    get count() { return count; },
    get plan() { return plan; },
    save: () => JSON.stringify({ plan, s: table() }),
    act(seat, text) { return quietly(() => { const a = unpack(text); if (catan && a?.[0] === "steal" && a.length === 3) pulled = { from: a[1], pick: a.pop() }; else pulled = null; return seat === actor() && legal(a) && play(a); }); },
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
