// The phone's own settings for the popular card games in TV mode: full screen, landscape, vibration, effects and music.
// They are kept on this phone and apart from the sound settings of the games played on it alone. Sound and music are
// the original games' (card-audio.js, game-bgm.js); the dialog keeps the names card-audio.js looks for.
// A page on a poor connection may ask for this file twice: the first one stays.
var TvPadOptions = window.TvPadOptions || (() => {
  const KEY = "tv-pad-options-v1", AUDIO = "tv-pad-audio-v1", root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const options = { full: true, wide: false, buzz: 3 };
  try { Object.assign(options, JSON.parse(localStorage.getItem(KEY))); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(options)); } catch {} };

  // ---- Vibration ------------------------------------------------------------------------------------------------------
  // A phone cannot be told how hard to vibrate, only how long, so a stronger level is a longer pulse.
  const LEVELS = [["끔", 0], ["약하게", 0.3], ["보통", 0.6], ["최대", 1]], canBuzz = typeof navigator.vibrate === "function";
  const PULSE = { tap: [35], commit: [80], refuse: [60, 50, 60], turn: [280, 90, 280, 90, 420], win: [120, 60, 120, 60, 120, 60, 520], lose: [420, 120, 420] };
  function pulse(kind) {
    const k = LEVELS[options.buzz]?.[1];
    if (canBuzz && k && PULSE[kind]) try { navigator.vibrate(PULSE[kind].map((ms, i) => (i % 2 ? ms : Math.max(12, Math.round(ms * k))))); } catch {}
  }
  const cue = (name, more) => { if (name && typeof cardAudio !== "undefined") cardAudio.cue(name, more); };
  // kind: a pulse above, or null; sound: a cue of card-audio.js.
  function feel(kind, sound) {
    if (kind) pulse(kind);
    cue(sound);
  }
  const turn = () => { pulse("turn"); cue("bell"); };
  function result(win) {
    pulse(win ? "win" : "lose");
    if (typeof cardAudio !== "undefined") cardAudio.result(win ? "win" : "loss");
  }

  // ---- Screen ---------------------------------------------------------------------------------------------------------
  const fullNow = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const canFull = !!(root.requestFullscreen || root.webkitRequestFullscreen);
  let left = false; // the player closed full screen by hand: do not take it back at the next touch
  async function setFull(on) {
    try {
      if (on && !fullNow()) await (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: "hide" });
      if (!on && fullNow()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } catch {}
    return turnScreen();
  }
  // Android turns the screen itself while full screen. Only a phone that cannot (an iPhone) gets a page that turns its
  // own contents: a Galaxy S26 painted such a page no further than the width of the phone, without its buttons.
  const canTurn = canFull && typeof screen.orientation?.lock === "function";
  const upright = () => innerHeight > innerWidth;
  async function turnScreen() {
    let done = !canTurn;
    try {
      if (options.wide && fullNow()) { await screen.orientation.lock("landscape"); done = true; }
      else screen.orientation?.unlock?.();
    } catch {}
    layout();
    return done;
  }
  function layout() {
    const rotated = options.wide && upright() && !canTurn;
    root.classList.toggle("pad-rotated", rotated);
    root.classList.toggle("pad-wide", rotated || !upright());
    paint();
  }
  addEventListener("resize", layout);
  for (const type of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(type, () => { if (!fullNow() && !document.hidden) left = true; layout(); });
  // A reloaded phone sits down again without a touch, and full screen needs one.
  const touched = () => { if (options.full && canFull && !left && !fullNow()) setFull(true); };
  document.addEventListener("click", (e) => { if (!e.target.closest("#padBar, dialog")) touched(); }, true);

  // ---- Buttons and dialog ---------------------------------------------------------------------------------------------
  const slider = (name, label, note) => '<label class="opt-slide" for="card-' + name + '"><span>' + label + (note ? "<small>" + note + "</small>" : "") + '</span><output id="card-' + name + '-value" for="card-' + name + '"></output><input name="' + name + '" id="card-' + name + '" type="range" min="0" max="100"></label>';
  function mount() {
    const bar = document.createElement("div");
    bar.id = "padBar";
    bar.innerHTML = '<button type="button" id="optFull">전체화면</button><button type="button" id="optWide">가로</button><button type="button" id="cardAudioSettings" aria-haspopup="dialog">설정</button>';
    document.querySelector("#pad > header").append(bar);
    const box = document.createElement("dialog");
    box.id = "cardAudioDialog";
    box.className = "has-game-speed"; // the table's pace is set at the shared screen, not here (game-speed.js)
    box.setAttribute("aria-labelledby", "optTitle");
    box.innerHTML = '<h2 id="optTitle">폰 설정</h2>' +
      '<div class="opt-row"><span>화면</span><div><button type="button" data-full>전체화면</button></div></div>' + '<p class="opt-note" id="optFullNote"' + (canFull ? " hidden" : "") + '>이 브라우저에서는 전체화면을 켤 수 없습니다. 카카오톡 같은 앱 안에서 열었다면 크롬이나 사파리로 여세요. 아이폰은 공유 버튼에서 "홈 화면에 추가"를 누르면 주소창 없이 열립니다.</p>' +
      '<div class="opt-row"><span>방향</span><div role="group" aria-label="화면 방향"><button type="button" data-wide="0">폰 방향대로</button><button type="button" data-wide="1">항상 가로</button></div></div>' + '<p class="opt-note" id="optWideNote" hidden>이 브라우저는 화면을 돌려 주지 않습니다. 폰의 자동 회전을 켜고 폰을 가로로 돌려 주세요.</p>' +
      '<div class="opt-row"><span>진동</span><div role="group" aria-label="진동 세기">' + LEVELS.map(([t], i) => '<button type="button" data-buzz="' + i + '">' + t + "</button>").join("") + "</div></div>" + (canBuzz ? "" : '<p class="opt-note">이 폰의 브라우저는 진동을 지원하지 않습니다. 아이폰이 그렇습니다. 대신 내 차례에 소리가 납니다.</p>') +
      slider("effects", "효과음") + slider("music", "배경음악", "TV에서도 나오므로 처음에는 꺼져 있습니다") + slider("voice", "결과 음성") +
      '<div class="opt-end"><button type="button" data-audio-preview>소리 들어 보기</button><button type="button" class="primary" data-done>완료</button></div>';
    document.body.append(box);
    $("optFull").onclick = box.querySelector("[data-full]").onclick = async () => {
      const on = !fullNow();
      options.full = on; left = !on; save();
      await setFull(on);
      // An iPhone, or a browser inside another app, has no full screen: the button says what to do instead.
      if (on && !fullNow()) { $("optFullNote").hidden = false; if (!box.open) box.showModal(); }
    };
    const wide = async (on) => {
      options.wide = on;
      if (on && canTurn) { options.full = true; left = false; } // the screen turns only while it is full
      save();
      const done = await (on && canTurn ? setFull(true) : turnScreen());
      $("optWideNote").hidden = !on || done || !upright();
      if (!$("optWideNote").hidden && !box.open) box.showModal();
    };
    // Asked for but still upright (reloaded, or full screen was left): the button turns the screen, not the wish off.
    $("optWide").onclick = () => wide(!options.wide || (canTurn && upright()));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.wide) wide(b.dataset.wide === "1");
      if (b.dataset.buzz) { options.buzz = Number(b.dataset.buzz); save(); paint(); pulse("turn"); }
      if ("done" in b.dataset) box.close();
    });
    root.dataset.audioKey = AUDIO;
    try { if (!localStorage.getItem(AUDIO)) localStorage.setItem(AUDIO, JSON.stringify({ music: 0, effects: 80, voice: 0 })); } catch {}
    root.classList.add("pad-cards");
    layout();
  }
  function paint() {
    if (!$("padBar")) return;
    const press = (e, on) => e.setAttribute("aria-pressed", String(!!on)), box = $("cardAudioDialog");
    press($("optFull"), fullNow());
    press($("optWide"), options.wide && !(canTurn && upright()));
    press(box.querySelector("[data-full]"), fullNow());
    box.querySelector("[data-full]").disabled = !canFull;
    box.querySelector("[data-full]").textContent = fullNow() ? "전체화면 끄기" : "전체화면 켜기";
    box.querySelectorAll("[data-wide]").forEach((b) => press(b, options.wide === (b.dataset.wide === "1")));
    box.querySelectorAll("[data-buzz]").forEach((b) => { press(b, options.buzz === Number(b.dataset.buzz)); b.disabled = !canBuzz; });
  }
  return { mount, touched, feel, turn, result, pulse, start() { if (options.full && canFull) setFull(true); else turnScreen(); }, get options() { return options; } };
})();
