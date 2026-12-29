// The phone's own feel at a TV table (tv-pad.html): full screen, landscape, vibration, sound effects and music, with
// a ⚙ panel to switch each one. Settings stay on the phone (localStorage). tv-pad.js calls TvPadFeel.cue(name) for a
// sound and a vibration together: "tap", "turn" (my turn came), "sent", "refused", "roll", "win", "lose", "end".
// The TV plays the table's own sounds; music on the phone is off unless the player turns it on.
// The popular card games and the boards (cards:, board: rooms) bring settings of their own (tv-pad-options.js): there
// tv-pad.js calls retire(), and this module removes its ⚙ and stays silent.
const TvPadFeel = (() => {
  const key = "tv-pad-options";
  const options = { vibrate: true, sound: true, soundVolume: 60, music: false, musicVolume: 30, landscape: false };
  try { Object.assign(options, JSON.parse(localStorage.getItem(key)) || {}); } catch {}
  const save = () => { try { localStorage.setItem(key, JSON.stringify(options)); } catch {} dispatchEvent(new Event("pad-feel")); };

  // ── vibration ──
  const canVibrate = typeof navigator.vibrate === "function";
  const patterns = { tap: 12, turn: [60, 40, 60], sent: 25, refused: [30, 40, 30], roll: [40, 30, 80], win: [80, 50, 80, 50, 160], lose: 200, end: 120 };
  function buzz(name) {
    if (!options.vibrate || !canVibrate) return;
    try { navigator.vibrate(patterns[name] ?? name); } catch {}
  }

  // ── sound effects: short synthesized voices, nothing to download ──
  let context = null, master = null;
  function audio() {
    if (!context) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return null;
      context = new Engine();
      master = context.createGain();
      master.connect(context.destination);
    }
    if (context.state === "suspended") context.resume().catch(() => {});
    master.gain.value = options.soundVolume / 100;
    return context;
  }
  function tone(freq, start, length, type = "sine", gain = 0.3, slide = 0) {
    const ctx = audio();
    if (!ctx) return;
    const t = ctx.currentTime + start, osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + length);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(amp).connect(master);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }
  const voices = {
    tap: () => tone(880, 0, 0.06, "triangle", 0.18),
    turn: () => { tone(659, 0, 0.14, "sine", 0.3); tone(988, 0.12, 0.22, "sine", 0.3); },
    sent: () => tone(523, 0, 0.09, "triangle", 0.22, 1.5),
    refused: () => { tone(220, 0, 0.12, "square", 0.12); tone(196, 0.12, 0.16, "square", 0.12); },
    roll: () => tone(110, 0, 0.5, "sawtooth", 0.12, 0.6),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, "triangle", 0.25)),
    lose: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.34, "sine", 0.25)),
    end: () => { tone(523, 0, 0.2, "sine", 0.25); tone(784, 0.16, 0.3, "sine", 0.25); },
  };
  let retired = false;
  function cue(name) {
    if (retired) return;
    buzz(name);
    if (options.sound && voices[name]) try { voices[name](); } catch {}
  }

  // ── background music: the site's own quiet tracks, one after another ──
  const tracks = ["guild-01", "court-01", "village-02", "guild-03", "court-03", "village-04"].map((n) => "audio/bgm-" + n + ".mp3");
  let music = null, track = Math.floor(Math.random() * tracks.length);
  function syncMusic() {
    if (!options.music || document.hidden) { music?.pause(); return; }
    if (!music) {
      music = new Audio();
      music.preload = "none";
      music.addEventListener("ended", () => { track = (track + 1) % tracks.length; music.src = tracks[track]; syncMusic(); });
      music.src = tracks[track];
    }
    music.volume = options.musicVolume / 100;
    music.play().catch(() => {});
  }
  document.addEventListener("visibilitychange", syncMusic);

  // ── full screen and landscape ──
  const root = document.documentElement;
  const canFull = !!(root.requestFullscreen || root.webkitRequestFullscreen);
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  async function full(on) {
    try {
      if (on && !isFull()) await (root.requestFullscreen?.({ navigationUI: "hide" }) ?? root.webkitRequestFullscreen?.());
      else if (!on && isFull()) await (document.exitFullscreen?.() ?? document.webkitExitFullscreen?.());
    } catch {}
    paintPanel();
  }
  // A locked landscape needs full screen on most phones; where the lock is refused (an iPhone) the layout still
  // switches to two columns and the player is asked to turn the phone.
  async function landscape(on) {
    options.landscape = on;
    save();
    document.body.classList.toggle("pad-landscape", on);
    let locked = false;
    if (on) {
      if (canFull && !isFull()) await full(true);
      try { await screen.orientation?.lock?.("landscape"); locked = true; } catch {}
    } else {
      try { screen.orientation?.unlock?.(); } catch {}
    }
    note(on && !locked && !matchMedia("(orientation: landscape)").matches ? "폰을 가로로 돌려 주세요" : "");
    paintPanel();
  }

  // ── the ⚙ panel ──
  let panel = null, noteLine = null;
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function note(text) { if (noteLine) noteLine.textContent = text; }
  function row(label, control) { const r = make("div", "pad-opt"); r.append(make("span", "", label), control); return r; }
  function toggle(on, onchange, disabled) {
    const b = make("button", "pad-switch" + (on ? " on" : ""), on ? "켬" : "끔");
    b.type = "button";
    b.setAttribute("aria-pressed", on);
    b.disabled = !!disabled;
    b.onclick = () => onchange(!on);
    return b;
  }
  function slider(value, onchange, disabled) {
    const s = make("input");
    s.type = "range";
    s.min = 0;
    s.max = 100;
    s.value = value;
    s.disabled = !!disabled;
    s.oninput = () => onchange(Number(s.value));
    return s;
  }
  function paintPanel() {
    if (!panel?.open) return;
    const body = panel.querySelector(".pad-opts");
    body.replaceChildren(
      row("전체 화면", toggle(isFull(), full, !canFull)),
      row("가로 모드", toggle(options.landscape, landscape)),
      row("진동", toggle(options.vibrate && canVibrate, (on) => { options.vibrate = on; save(); if (on) buzz("turn"); paintPanel(); }, !canVibrate)),
      row("효과음", toggle(options.sound, (on) => { options.sound = on; save(); if (on) voices.turn(); paintPanel(); })),
      row("효과음 크기", slider(options.soundVolume, (v) => { options.soundVolume = v; save(); }, !options.sound)),
      row("배경음", toggle(options.music, (on) => { options.music = on; save(); syncMusic(); paintPanel(); })),
      row("배경음 크기", slider(options.musicVolume, (v) => { options.musicVolume = v; save(); if (music) music.volume = v / 100; }, !options.music)),
    );
    if (!canFull) body.append(make("p", "pad-opt-note", "이 폰의 브라우저는 전체 화면을 지원하지 않습니다. 공유 메뉴의 '홈 화면에 추가'로 열면 주소창 없이 볼 수 있습니다."));
    if (!canVibrate) body.append(make("p", "pad-opt-note", "이 폰의 브라우저는 진동을 지원하지 않습니다."));
  }
  function open() {
    audio();
    if (!panel) {
      panel = make("dialog", "pad-panel");
      const head = make("div", "pad-panel-head"), close = make("button", "", "닫기");
      close.type = "button";
      close.onclick = () => panel.close();
      head.append(make("strong", "", "컨트롤러 설정"), close);
      noteLine = make("p", "pad-opt-note");
      panel.append(head, make("div", "pad-opts"), noteLine);
      panel.addEventListener("click", (e) => { if (e.target === panel) panel.close(); });
      document.body.append(panel);
    }
    panel.showModal();
    paintPanel();
  }
  function install() {
    if (retired) return;
    const header = document.querySelector("#pad header");
    if (header && !document.getElementById("padGear")) {
      const gear = make("button", "pad-gear", "⚙");
      gear.id = "padGear";
      gear.type = "button";
      gear.title = "컨트롤러 설정";
      gear.setAttribute("aria-label", "컨트롤러 설정");
      gear.onclick = open;
      header.append(gear);
    }
    document.body.classList.toggle("pad-landscape", options.landscape);
    document.addEventListener("fullscreenchange", paintPanel);
  }
  // The first tap on the page (joining) unlocks sound on phones, and brings back full screen and the landscape lock.
  let started = false;
  function start() {
    if (started || retired) return;
    started = true;
    audio();
    syncMusic();
    if (options.landscape) landscape(true);
  }
  document.addEventListener("pointerdown", start, { capture: true, once: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
  else install();
  function retire() {
    retired = true;
    music?.pause();
    panel?.close();
    document.getElementById("padGear")?.remove();
    document.body.classList.remove("pad-landscape");
    note("");
  }
  return { cue, buzz, open, options, start, retire };
})();
