// The real-time World tables in TV mode: Speed (26), tennis, soccer, boxing, baseball, air hockey, slot cars, tanks
// (36, 37, 39-42, 44, 45) and the two round-by-round tables, fishing (43) and the shooting gallery (46).
// The TV runs the table exactly as the same-device game for two (or against the computer with one phone). A phone is
// the player's finger: its touches and keys come over a direct line (tv-link.js) and are played on the TV's table; it
// shows the live picture of the table, its own keys and the status line. Speed sends each phone its own hand instead.
// The table module sees ui.live (= link below): { people, duo, names, round, keys, may, touch, look, play, ... }.
export const lives = new Set([26, 36, 37, 39, 40, 41, 42, 43, 44, 45, 46]);
const relays = new Set([43, 46]);
const LOST = 20000; // a phone without a line for this long may be left out
const PART = 100; // of the 128 characters a request may have
const styles = `
  body[data-live] #surface{pointer-events:none}
  body[data-live] #surface>.arcade-pads,body[data-live] #surface>.tennis-steer,body[data-live] #surface .speed-hand,body[data-live] #surface .hand-label{display:none!important}
  html[data-table="world"] body[data-live] main{max-width:min(98vw,calc((100dvh - 190px)*1.72 + 60px))}
  html[data-table="world"] body[data-live] #surface{padding-block:8px!important;min-height:0}
  html[data-table="world"] body[data-live] #surface>.arena{width:min(100%,calc((100dvh - 218px)*1.667))!important;max-width:none!important;max-height:none!important;height:auto!important;aspect-ratio:5/3;align-self:center}
  html[data-table="world"] body[data-live] #surface.has-hud>.arena{width:min(100%,calc((100dvh - 320px)*1.667))!important}
  html[data-table="world"] body[data-live] #status{font-size:24px!important}html[data-table="world"] body[data-live] #score{font-size:20px!important}
  body[data-live][data-game="26"] #surface{justify-content:center;gap:40px}
  body[data-live][data-game="26"] .speed-table{zoom:1.7}body[data-live][data-game="26"] .seat-strip{zoom:1.3}
  @media (min-height:850px){body[data-live][data-game="26"] .speed-table{zoom:2.3}}@media (min-height:1040px){body[data-live][data-game="26"] .speed-table{zoom:3}body[data-live][data-game="26"] .seat-strip{zoom:1.6}}@media (min-height:1400px){body[data-live][data-game="26"] .speed-table{zoom:4}body[data-live][data-game="26"] .seat-strip{zoom:2.2}}
  html[data-table="world"] body[data-live] #result{top:auto!important;bottom:24px!important;font-size:26px!important;line-height:1.35;padding:10px 24px 12px 20px!important}
  .tv-line{max-width:min(620px,92vw)}.tv-line li{font-size:20px}`;

export function live(id, name, run, room) {
  const relay = relays.has(id);
  let link = null, seats = [], ran = false, mirror = null, box = null, table = null, tick = 0, scores = null, kept = [], dead = false;
  const phones = () => seats.filter(Boolean);
  // Seats: q.slot is the phone's place in the room, q.seat its player at the table (-1: left out, see leave()).
  // A phone is needed while its player plays: at a round-by-round table only in its own round.
  const playing = () => (link.over ? link.next : link.round);
  const needed = (q) => !q.gone && (!relay || !ran || link.people < 2 || q.seat === playing());
  const ready = () => phones().some((q) => q.line?.open) && seats.every((q) => !needed(q) || q.line?.open);

  // ── the lines ──
  async function dial(q) {
    clearTimeout(q.late);
    q.line?.close();
    letGo(q);
    q.lost ||= performance.now();
    const turn = (q.turn = Math.floor(performance.timeOrigin + performance.now()) % 1e9);
    q.offer = null;
    q.parts = [];
    try {
      const line = await TvLink.offer({
        open() {
          if (q.turn !== turn) return;
          clearTimeout(q.late);
          q.tries = 0;
          q.sent = q.hand = "";
          q.lost = 0;
          if (relay) q.gone = false;
          if (id !== 26) line.picture(film().track, film().stream).catch((e) => console.warn("picture", e));
          settle();
        },
        message: (m) => hear(q, m),
        closed() { if (q.turn === turn && !dead) redial(q); },
      });
      if (q.turn !== turn) return line.close();
      q.line = line;
      q.offer = line.text;
    } catch (e) {
      console.warn("TV line", e);
      q.late = setTimeout(() => redial(q), 3000);
    }
    settle();
  }
  function redial(q) {
    q.tries++;
    dial(q);
  }
  // The rules let one phone write at a time: the first one without a line. If its handshake does not get through, the
  // next one is served and this one gets a new try.
  let serving = null;
  function next() {
    const waiting = seats.filter((q) => !q.line?.open && q.offer);
    if (waiting.includes(serving)) return serving;
    serving = waiting.sort((a, b) => a.tries - b.tries || a.seat - b.seat)[0] || null;
    if (serving) {
      const q = serving, turn = q.turn;
      q.late = setTimeout(() => { if (q.turn === turn && !q.line?.open) { serving = null; redial(q); } }, 14000);
    }
    return serving;
  }
  function settle() {
    if (dead) return;
    next();
    if (!ran && ready()) { ran = true; start(); }
    pass();
    wait();
    room.changed();
  }
  // The others go on without a phone that stays lost. A round-by-round table ends that player's round and keeps the
  // score; the phone joins in again by itself when its line is back. At a table for two the one who is left starts a
  // new game against the computer, and the other can come back from the bar.
  const late = (q) => needed(q) && !q.line?.open && performance.now() - q.lost > LOST;
  const mayLeave = (q) => late(q) && seats.some((o) => o !== q && !o.gone && o.line?.open);
  function leave(q) {
    q.gone = true;
    if (!relay) { seating(); if (ran) start(); }
    settle();
  }
  function comeBack() {
    for (const q of seats) if (q.line?.open) q.gone = false;
    seating();
    start();
    settle();
  }
  function seating() {
    if (relay) return;
    let n = 0;
    for (const q of seats) { letGo(q); q.seat = q.gone ? -1 : n++; }
    link.people = n;
    link.duo = n > 1;
    link.names = seats.filter((q) => !q.gone).map((q) => q.name);
    if (n < 2) link.names.push("AI");
  }
  // Rounds of players who have left are passed over, one after the other.
  function pass() {
    if (!relay || !ran || link.people < 2 || playing() == null) return;
    const q = seats[playing()];
    if (!q.gone || q.line?.open || !seats.some((o) => o.line?.open)) return;
    if (link.over) start();
    link.skip();
  }
  // Some phone has no line: a dialog says whose, and the studio's clock stands still while a dialog is open.
  let shownLate = "";
  function wait() {
    back();
    if (ready() || dead) { if (box?.open) box.close(); return; }
    if (!box) {
      box = document.createElement("dialog");
      box.className = "tv-lobby tv-line";
      box.addEventListener("cancel", (e) => e.preventDefault());
      document.body.append(box);
    }
    const add = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };
    const list = document.createElement("ol");
    for (const q of seats) { const li = add("li", q.name + (q.line?.open ? " · 연결됨" : q.gone ? " · 빠짐" : " · 연결하는 중…")); if (q.line?.open) li.className = "joined"; list.append(li); }
    const again = add("button", "QR 다시 보기");
    again.type = "button";
    again.onclick = room.showQR;
    const row = document.createElement("div");
    row.className = "tv-row";
    row.append(again);
    shownLate = seats.filter(mayLeave).map((q) => q.slot).join();
    for (const q of seats.filter(mayLeave)) {
      const b = add("button", relay ? q.name + " 차례 건너뛰기" : ran ? q.name + " 빼고 AI와 새로 하기" : q.name + " 빼고 AI와 시작");
      b.type = "button";
      b.className = "primary tv-leave";
      b.onclick = () => leave(q);
      row.append(b);
    }
    box.replaceChildren(add("h2", ran ? "폰을 다시 연결하는 중" : "폰과 직접 연결하는 중"), list,
      add("p", seats.some((q) => q.tries > 1 && !q.line?.open) ? "연결이 되지 않으면 폰을 이 PC와 같은 와이파이에 연결하고, 폰 화면을 켜 둔 채 새로고침해 주세요." : "폰 화면을 켜 두세요. 몇 초 걸립니다."), row);
    if (!box.open) box.showModal();
  }

  // The bar's key for a player who was left out at a table for two and whose phone is connected again.
  let backKey = null;
  function back() {
    const q = !relay && !dead && seats.find((o) => o.gone && o.line?.open), bar = document.querySelector(".tv-bar");
    if (!q || !bar) { backKey?.remove(); backKey = null; return; }
    if (backKey) return;
    backKey = document.createElement("button");
    backKey.type = "button";
    backKey.className = "tv-back";
    backKey.textContent = q.name + " 돌아옴 · 둘이 새 판 시작";
    backKey.onclick = comeBack;
    bar.prepend(backKey);
  }

  // ── what a phone may do ──
  const arena = () => document.querySelector("#surface canvas.arena");
  const domKeys = () => [...document.querySelectorAll("#surface>.arcade-pads .studio-key")];
  const mayTouch = (seat) => seat >= 0 && (link.round != null ? seat === link.round : link.touch ? link.touch(seat) : seat < link.people);
  const mayPress = (seat, k) => (link.round != null ? seat === link.round : link.may ? link.may(seat, k) : true);
  // The keys of a seat: its own ones when two people play at once, otherwise the table's.
  function keysOf(seat) {
    if (link.over || seat < 0) return [];
    if (link.keys) return link.keys().map((k, i) => ({ i, t: k.label, own: k }));
    if (link.round != null && link.round !== seat) return [];
    return domKeys().map((el, i) => ({ i, t: el.textContent, el, hot: el.classList.contains("is-hot"), on: el.getAttribute("aria-pressed") === "true", off: el.disabled }))
      .filter((k) => !k.el.hidden && !k.el.classList.contains("replay") && mayPress(seat, k.i));
  }
  function press(q, i, down) {
    const k = keysOf(q.seat).find((x) => x.i === i);
    if (!k) { q.held.delete(i); return; }
    if (k.own) {
      if (k.own.hold) { if (down !== q.held.has(i)) k.own.hold(q.seat, down); }
      else if (down) k.own.tap(q.seat);
    } else if ("held" in k.el.dataset) {
      if (down !== q.held.has(i)) k.el.dispatchEvent(new PointerEvent(down ? "pointerdown" : "pointerup", { pointerId: 900 + q.seat, isPrimary: true, bubbles: true }));
      if (!down && q.held.has(i)) k.el.click();
    } else if (down) k.el.click();
    if (down) q.held.add(i); else q.held.delete(i);
  }
  // A finger on the phone's picture is a finger on the TV's table. x, y are table units (600 x 360).
  function finger(q, type, pid, x, y) {
    const el = arena();
    if (!el || !(x >= 0 && x <= 600 && y >= 0 && y <= 360)) return;
    if (type === "pointerdown") { if (!mayTouch(q.seat)) return; q.fingers.set(pid, { x, y }); }
    else if (!q.fingers.has(pid)) return;
    else if (type === "pointermove") q.fingers.set(pid, { x, y });
    else q.fingers.delete(pid);
    const r = el.getBoundingClientRect(), split = link.duo && !link.touch && link.round == null;
    const e = new PointerEvent(type, {
      pointerId: 1000 + q.seat * 20 + pid, isPrimary: !split && pid === 0, bubbles: false, cancelable: true, pointerType: "touch",
      clientX: r.left + el.clientLeft + (x / 600) * el.clientWidth, clientY: r.top + el.clientTop + (y / 360) * el.clientHeight,
    });
    e.seat = q.seat;
    // It stays on the canvas: the page around it answers taps on a finished board, and this one may just have ended it.
    el.dispatchEvent(e);
  }
  function letGo(q) {
    for (const [pid, p] of [...q.fingers]) finger(q, "pointercancel", pid, p.x, p.y);
    for (const i of [...q.held]) press(q, i, false);
    q.fingers.clear();
    q.held.clear();
  }
  function hear(q, m) {
    if (!Array.isArray(m) || dead) return;
    const [what, a, b, c, n] = m;
    if (what === "h") return void q.line.send({ h: a });
    if (q.seat < 0) return;
    if (what === "a") { if (link?.over && (!link.next || link.next === q.seat)) again(); return; }
    if (!link || !ran || link.over || !ready()) { if (what === "u" || what === "c") q.fingers.delete(a); return; }
    if (what === "t") { if (Number.isInteger(a)) link.play?.(q.seat, a); q.hand = ""; return tell(); }
    if (what === "k") { if (Number.isInteger(a)) press(q, a, !!b); return tell(); }
    if (what === "c") return letGo(q);
    const type = { d: "pointerdown", m: "pointermove", u: "pointerup" }[what];
    if (!type || !Number.isInteger(a) || a < 0 || a > 9) return;
    // A move that lost its way behind a newer one is dropped.
    if (what === "m" && n <= (q.last[a] || 0)) return;
    q.last[a] = n;
    finger(q, type, a, Number(b), Number(c));
  }

  // ── what a phone sees ──
  function film() {
    if (mirror) return mirror;
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 432;
    const g = canvas.getContext("2d", { alpha: false }), stream = canvas.captureStream(30);
    mirror = { stream, track: stream.getVideoTracks()[0] };
    try { mirror.track.contentHint = "motion"; } catch {}
    let last = 0;
    const paint = (now) => {
      if (dead) return;
      requestAnimationFrame(paint);
      if (now - last < 30) return;
      last = now;
      const from = arena();
      if (from?.width && phones().some((q) => q.line?.open)) g.drawImage(from, 0, 0, canvas.width, canvas.height);
    };
    requestAnimationFrame(paint);
    return mirror;
  }
  const wonBy = (seat) => {
    const { winner, tops } = link.over;
    return tops ? tops.includes(seat) : winner == null || winner < 0 ? null : winner === seat;
  };
  const text = (sel) => document.querySelector(sel)?.textContent.trim() || "";
  function tell() {
    if (!link || dead) return;
    for (const q of seats) {
      if (!q.line?.open) continue;
      if (q.seat < 0) {
        const now = JSON.stringify({ status: "지금은 AI가 대신하는 중 · TV 화면의 ‘돌아옴’을 누르면 새 판을 시작합니다", score: "", mine: false, touch: false, alone: false, keys: [], over: null });
        if (now !== q.sent && q.line.send({ st: JSON.parse(now) })) q.sent = now;
        continue;
      }
      const mine = link.over ? (link.next != null ? link.next === q.seat : true) : ran && mayTouch(q.seat);
      // The table's advice ("strike now") is for the one who plays; the others read whose round it is.
      const watching = ran && !link.over && link.round != null && link.round !== q.seat;
      const state = {
        status: watching ? link.names[link.round] + " 차례 · TV를 보세요" : text("#status"), score: text("#score") || text("#surface>.arcade-hud"), mine, touch: ran && !link.over && mayTouch(q.seat), alone: !link.duo,
        keys: ran ? keysOf(q.seat).map(({ i, t, hot, on, off }) => ({ i, t, hot: hot ? 1 : 0, on: on ? 1 : 0, off: off ? 1 : 0 })) : [],
        over: link.over ? { title: link.over.title, win: wonBy(q.seat), turn: link.next == null ? "" : mine ? "내 차례입니다" : link.names[link.next] + " 차례를 기다리는 중", again: mine ? (link.next != null ? "내 차례 시작" : "한 판 더") : "" } : null,
      };
      const now = JSON.stringify(state);
      if (now !== q.sent && q.line.send({ st: state })) q.sent = now;
      if (link.look) {
        const hand = link.look(q.seat);
        if (hand !== q.hand && q.line.send({ hand })) q.hand = hand;
      }
    }
  }
  function watch() {
    clearInterval(tick);
    tick = setInterval(() => {
      tell();
      const now = performance.now();
      for (const q of seats) if (q.line?.open && now - q.line.heard > 6000) q.line.lost();
      if (box?.open && shownLate !== seats.filter(mayLeave).map((q) => q.slot).join()) wait();
    }, 80);
  }

  // ── the game ──
  function start() {
    link.over = null;
    link.next = null;
    link.keys = link.may = link.touch = link.look = link.play = null;
    link.round = null;
    link.scores = scores; // rounds from before the TV was reloaded; from then on the table keeps them itself
    scores = null;
    for (const q of seats) { q.fingers.clear(); q.held.clear(); q.hand = ""; }
    table = run(link);
    tell();
  }
  function again() {
    // A new game: a player who was left out and is connected again sits down with the others.
    if (!relay && seats.some((q) => q.gone && q.line?.open)) return comeBack();
    start();
    settle();
  }
  function open(people, names) {
    // Two players of one name must stay apart in every sentence.
    const list = names.slice(0, people).map((n, k, all) => (all.indexOf(n) !== k ? n + (k + 1) : n));
    const duo = people > 1;
    dead = ran = false;
    kept = [];
    link = {
      people, duo, names: people > 1 ? list : [list[0], "AI"], round: null, over: null, next: null, scores: null,
      changed: () => queueMicrotask(tell),
      // The winner is told by name at the head of the sentence; the computer's side has its own words.
      outcome(message) {
        const won = this.winner(message);
        return won < 0 ? "draw" : won == null ? null : this.duo || won === 0 ? "win" : "loss";
      },
      winner(message) {
        if (/^(무승부|공동 1위 )/.test(message)) return -1;
        if (/^우리 팀/.test(message)) return 0;
        if (/^상대 팀/.test(message)) return 1;
        const k = this.names.map((n, i) => [n, i]).sort((a, b) => b[0].length - a[0].length).find(([n]) => message.startsWith(n + " "))?.[1];
        return k ?? null;
      },
      // tops: the seats that share or hold the best record of the rounds
      finished(message, more, tops) {
        for (const q of seats) { q.fingers.clear(); q.held.clear(); }
        this.over = { title: message, winner: more ? null : relay && !this.duo ? null : this.winner(message), tops: tops?.length < this.people ? tops : null };
        this.next = more ? more.next : null;
        kept = more ? more.scores : [];
        queueMicrotask(tell);
        // The next player's phone may be missing, or that player left out.
        queueMicrotask(settle);
      },
    };
    seats = list.map((n, seat) => ({ seat, slot: seat, name: n, gone: false, lost: 0, line: null, offer: null, parts: [], fingers: new Map(), held: new Set(), last: {}, tries: 0, sent: "", hand: "" }));
    document.body.dataset.live = "";
    // The page's own canvas code takes the pointer with setPointerCapture, which a finger on another device has not.
    const capture = Element.prototype.setPointerCapture;
    if (!capture.live) {
      Element.prototype.setPointerCapture = function (n) { try { capture.call(this, n); } catch {} };
      Element.prototype.setPointerCapture.live = true;
    }
    // The table on the TV is watched, not touched: no key press reaches it either.
    addEventListener("keydown", (e) => { if (e.isTrusted && e.target?.closest?.("#surface")) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    addEventListener("pagehide", () => { dead = true; for (const q of seats) q.line?.close(); }, { once: true });
    watch();
    // One after the other: the numbers of the handshakes must differ.
    (async () => { for (const q of seats) { await dial(q); await new Promise((ok) => setTimeout(ok, 5)); } })();
    settle();
  }
  // Speed ends through the table's own result, not through a.finish.
  const speedOver = () => {
    if (id !== 26 || !table?.ended || link.over) return;
    link.finished(text("#result .result-text") || text("#result"), null);
  };
  setInterval(() => { if (link) speedOver(); }, 100);

  return {
    id, name, least: 1, most: relay ? 4 : 2, computers: !relay, live: true, total: (n) => (relay ? n : 2),
    about: relay
      ? "이 화면은 TV에 띄워 두는 테이블입니다. 폰을 든 사람이 한 명씩 번갈아 하고 기록을 겨룹니다. 폰은 이 PC와 같은 와이파이에 연결해 주세요."
      : "이 화면은 TV에 띄워 두는 테이블입니다. 폰 화면을 끌고 눌러 실시간으로 조작합니다. 폰은 이 PC와 같은 와이파이에 연결해 주세요.",
    begin: (people, names) => open(people, names),
    // A rally cannot be picked up again: the same players start a new game; rounds already played are kept.
    resume(state, people, names) {
      const saved = JSON.parse(state);
      open(people, names);
      if (relay && Array.isArray(saved.scores) && saved.scores.length < people && saved.scores.length && saved.scores.every((v) => v === null || Number.isFinite(v))) scores = kept = saved.scores;
      return true;
    },
    actor: () => (link ? next()?.slot ?? -1 : -1),
    view(seat) {
      const q = seats[seat];
      return {
        kind: "live", game: id, people: link.people, prompt: "", moves: [], info: [],
        turn: link.over ? "게임이 끝났습니다" : q.line?.open ? "TV를 보며 조작하세요" : "TV와 직접 연결하는 중…",
        line: q.line?.open ? null : { n: q.turn, o: q.offer, got: q.parts.length },
        over: link.over && link.next == null ? { title: link.over.title, win: q.seat < 0 ? null : wonBy(q.seat), lines: [] } : undefined,
      };
    },
    answer() {},
    // One piece of the phone's half of the handshake: turn.piece.of.text
    signal(seat, sent) {
      const q = seats[seat], [, turn, k, of, part] = /^(\d+)\.(\d)\.(\d)\.(.+)$/.exec(String(sent)) || [];
      if (!q?.line || Number(turn) !== q.turn || Number(k) !== q.parts.length || part.length > PART) return;
      q.parts.push(part);
      if (q.parts.length === Number(of)) q.line.answer(q.parts.join("")).catch(() => redial(q));
    },
    state: () => JSON.stringify({ live: 1, scores: kept }),
    done: () => !!link?.over && link.next == null,
    styles,
  };
}
