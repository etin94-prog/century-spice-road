// A phone at a real-time TV table (view.kind "live", ww-live.mjs on the TV): the live picture of the table under the
// finger, the player's own keys and the status line. Touches and keys go to the TV over a direct line (tv-link.js);
// nothing is played here. Speed (26) has no picture: its hand comes as markup and is shown by ww-pad.html.
const TvPadLive = (() => {
  const $ = (id) => document.getElementById(id);
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const cue = (name) => { try { TvPadFeel.cue(name); } catch {} };
  // Upright, the two tables whose player stays in one half show that half larger.
  const halves = new Set([37, 41]);
  let view = null, line = null, turn = 0, busy = 0, signal = null, root = null, film = null, field = null, keys = null, end = null, hand = null, state = null;
  let count = 0, beat = 0, slow = 0, rtt = [];
  const upright = matchMedia("(orientation: portrait)");
  const game = () => view?.game;

  function build() {
    if (root) return;
    document.body.classList.add("pad-table", "pad-live");
    root = make("div", "live");
    field = make("div", "live-field");
    keys = make("div", "live-keys");
    end = make("div", "live-end");
    end.hidden = true;
    if (game() === 26) {
      const frame = make("iframe", "pad-frame");
      frame.title = "내 손패";
      hand = new Promise((ok) => { frame.onload = () => { frame.contentWindow.WwPad.onPick = async (i) => { cue("tap"); return !!line?.send(["t", i]); }; frame.contentWindow.WwPad.onWhy = (text) => { cue("refused"); $("padPrompt").textContent = text; }; ok(frame.contentWindow.WwPad); }; });
      frame.src = "ww-pad.html?game=26";
      field.append(frame);
      field.classList.add("cards");
    } else {
      film = make("video");
      film.muted = film.playsInline = film.autoplay = true;
      film.setAttribute("playsinline", "");
      field.append(film, make("p", "live-hint", "그림은 TV에서 옵니다. 여기를 끌고 눌러 조작하세요."));
      touch();
    }
    root.append(field, keys, end);
    $("padPlay").append(root);
    upright.addEventListener("change", shape);
    shape();
  }
  // Which part of the 600 x 360 table the picture shows: [from, width].
  let part = [0, 600];
  function shape() {
    if (!film) return;
    part = halves.has(game()) && upright.matches ? [view.seat ? 240 : 0, 360] : [0, 600];
    field.style.setProperty("--shape", part[1] / 360);
    film.style.width = (600 / part[1]) * 100 + "%";
    film.style.left = (-part[0] / part[1]) * 100 + "%";
  }

  // ── fingers ──
  function touch() {
    const fingers = new Map();
    const at = (e) => {
      const r = field.getBoundingClientRect(), fit = (v, top) => Math.round(Math.max(0, Math.min(top, v)) * 10) / 10;
      return [fit(part[0] + ((e.clientX - r.left - field.clientLeft) / field.clientWidth) * part[1], 600), fit(((e.clientY - r.top - field.clientTop) / field.clientHeight) * 360, 360)];
    };
    const send = (what, e) => { const p = fingers.get(e.pointerId); if (p !== undefined) line?.send([what, p, ...at(e), ++count], what === "m"); };
    field.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { field.setPointerCapture(e.pointerId); } catch {}
      const used = new Set(fingers.values()), free = [0, 1, 2, 3].find((n) => !used.has(n));
      if (free === undefined) return;
      fingers.set(e.pointerId, free);
      if (state?.touch) cue("tap"); else if (state && !state.over) $("padPrompt").textContent = "지금은 내 차례가 아니에요";
      send("d", e);
    });
    field.addEventListener("pointermove", (e) => {
      // At most one move per few milliseconds: a phone can report 240 a second.
      if (!fingers.has(e.pointerId) || performance.now() - slow < 7) return;
      slow = performance.now();
      send("m", e);
    });
    const up = (e) => { send("u", e); fingers.delete(e.pointerId); };
    field.addEventListener("pointerup", up);
    field.addEventListener("pointercancel", (e) => { if (fingers.has(e.pointerId)) { fingers.clear(); line?.send(["c"]); } });
    field.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  function drawKeys(list) {
    const now = list.map((k) => k.i).join();
    if (keys.dataset.now !== now) {
      keys.dataset.now = now;
      keys.replaceChildren(...list.map((k) => {
        const b = make("button", "live-key");
        b.type = "button";
        b.dataset.key = k.i;
        let down = false;
        const press = (on) => {
          if (on === down) return;
          down = on;
          b.classList.toggle("down", on);
          line?.send(["k", k.i, on ? 1 : 0]);
          if (on) cue("tap");
        };
        b.addEventListener("pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} press(true); });
        for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(type, () => press(false));
        b.addEventListener("contextmenu", (e) => e.preventDefault());
        return b;
      }));
    }
    list.forEach((k, n) => {
      const b = keys.children[n];
      if (b.textContent !== k.t) b.textContent = k.t;
      b.classList.toggle("hot", !!k.hot);
      b.classList.toggle("on", !!k.on);
      b.classList.toggle("off", !!k.off);
    });
    keys.hidden = !list.length;
  }

  // ── what the TV says ──
  function hear(m) {
    if (m.h) { rtt.push(performance.now() - m.h); if (rtt.length > 100) rtt.shift(); }
    if (typeof m.hand === "string") hand?.then((api) => api.show(m.hand, true));
    if (!m.st) return;
    const was = state;
    state = m.st;
    document.body.classList.toggle("mine", state.mine && !state.over);
    $("padTurn").textContent = state.over ? state.over.turn || "게임이 끝났습니다" : state.status || "TV를 보세요";
    $("padPrompt").textContent = state.score;
    root.classList.toggle("away", !state.touch && !state.over);
    drawKeys(state.keys);
    if (state.mine && !state.over && was && !was.mine) cue("turn");
    end.hidden = !state.over;
    if (state.over && JSON.stringify(state.over) !== JSON.stringify(was?.over)) {
      const again = make("button", "primary", state.over.again);
      again.type = "button";
      again.onclick = () => { cue("tap"); line?.send(["a"]); };
      end.classList.toggle("win", !!state.over.win);
      end.replaceChildren(make("strong", "", state.over.title), ...(state.over.again ? [again] : [make("p", "", "다음 사람이 시작하면 이어집니다")]));
    }
  }

  // ── the line ──
  async function answer(offer) {
    turn = offer.n;
    line?.close();
    line = null;
    const mine = offer.n;
    try {
      const got = await TvLink.answer(offer.o, {
        open() { if (turn !== mine) return; clearInterval(beat); beat = setInterval(pulse, 1000); pulse(); root.classList.add("up"); },
        message: hear,
        track(stream) { if (film) { film.srcObject = stream; film.play?.().catch(() => {}); } },
        closed() { if (turn !== mine) return; clearInterval(beat); root.classList.remove("up"); state = null; $("padTurn").textContent = "TV와 다시 연결하는 중…"; document.body.classList.remove("mine"); },
      });
      if (turn !== mine) return got.close();
      line = got;
      push();
    } catch (e) {
      console.warn("TV line", e);
      $("padPrompt").textContent = "이 브라우저로는 TV와 직접 연결하지 못했습니다. 크롬이나 사파리 최신판으로 열어 주세요.";
    }
  }
  function pulse() {
    const now = performance.now();
    if (line?.open && now - line.heard > 6000) return line.lost();
    line?.send(["h", now]);
  }
  // The phone's half of the handshake, a piece for each request the room takes from this seat.
  async function push() {
    const offer = view?.line;
    if (!line || line.open || !offer || offer.n !== turn || !view.mine || busy === view.rev) return;
    const size = 90, of = Math.ceil(line.text.length / size);
    if (offer.got >= of || of > 9) return;
    busy = view.rev;
    if (!(await signal({ r: turn + "." + offer.got + "." + of + "." + line.text.slice(offer.got * size, (offer.got + 1) * size) }))) busy = 0;
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) line?.send(["c"]); else film?.play?.().catch(() => {}); });
  addEventListener("pagehide", () => line?.close());

  return {
    show(next, send) {
      view = next;
      signal = send;
      build();
      if (!TvLink.supported) { $("padPrompt").textContent = "이 브라우저는 TV와 직접 연결할 수 없습니다. 크롬이나 사파리로 열어 주세요."; return; }
      if (line?.open) { if (state) hear({ st: state }); }
      else $("padTurn").textContent = next.turn;
      if (next.line?.o && next.line.n !== turn) answer(next.line);
      else push();
    },
    // For checks: the last round trips to the TV in milliseconds.
    get rtt() { return rtt.slice(); },
  };
})();
if (typeof window !== "undefined") window.TvPadLive = TvPadLive;
