"use strict";
// Everything about the Catan table that is a matter of taste, in one window: how fast the cards are shown, the music, the
// sounds, the pace of the game and what the table is made of. The ordinary page opens it from its header, the shared screen
// of TV mode from its bar. This file also plays the music (the player is game-bgm.js) and keeps both volumes.
const CatanOptions = (() => {
  const KEY = "catan-options", params = new URLSearchParams(location.search);
  // A phone in TV mode stays quiet: the shared screen plays the table's sound.
  const silent = parent !== window && params.has("pad");
  // 50 is how loud the table was built; 0 is off.
  const level = { music: 50, effects: 50 }, loud = (v) => Number.isFinite(v) && v >= 0 && v <= 100;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) for (const k in level) { if (loud(saved[k])) level[k] = saved[k]; }
    else if (localStorage.getItem("board-bgm:catan.html") === "off") level.music = level.effects = 0; // the one switch there was before
  } catch { /* a private window */ }
  // How the map looks: seen flat, the names of the lands beside their numbers, and how clear the discs under the numbers are
  // (0: solid, 100: the number alone). At the start of a game they are always solid.
  const LOOK = "catan-map", table = { flat: false, names: false, clear: 50 };
  try { const saved = JSON.parse(localStorage.getItem(LOOK)) || {}; for (const k in table) if (typeof saved[k] === typeof table[k] && (k !== "clear" || loud(saved[k]))) table[k] = saved[k]; } catch { /* a private window */ }
  const dress = ({ names, clear }) => {
    const root = document.documentElement;
    root.classList.toggle("landNames", !!names);
    root.style.setProperty("--disc", String(1 - clear / 100)); root.style.setProperty("--digit", String(1 - clear * .003));
  };
  const set = (k, v) => { table[k] = v; try { localStorage.setItem(LOOK, JSON.stringify(table)); } catch { /* a private window */ } dress(table); };
  const told = () => window.BoardTv?.onChange?.(); // the phones of a TV room show the same map
  dress(table);
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(level)); } catch { /* a private window */ } };
  const effects = () => (silent ? 0 : level.effects / 50);

  // ---- The music, and a wooden knock for what has no sound of its own ----
  let context = null, output = null, player = null, hushedUntil = 0;
  const loudness = () => level.music / 100 * .44;
  // The music steps back for as long as a land is heard (CatanLook.work).
  function duck(seconds) {
    if (!output || seconds <= 0) return;
    const t = context.currentTime; hushedUntil = t + seconds;
    output.gain.cancelScheduledValues(t); output.gain.setTargetAtTime(loudness() * .42, t, .15); output.gain.setTargetAtTime(loudness(), t + seconds, .5);
  }
  // Twelve pieces in a random order, every one once before any comes again. What is left of the round is kept, so that
  // another evening, or a page opened anew, goes on with a piece that was not heard yet.
  const tunes = ["village", "settlers", "guild"].flatMap((name) => ["01", "02", "03", "04"].map((n) => name + "-" + n)), ROUND = "catan-music";
  function jukebox() {
    const audio = new Audio(); let on = false, failed = 0, again = 0, now = null;
    audio.preload = "none";
    context.createMediaElementSource(audio).connect(output);
    function next() {
      let round = [];
      try { round = JSON.parse(localStorage.getItem(ROUND)).filter((v) => tunes.includes(v)); } catch { /* the first time */ }
      if (!round.length) { round = [...tunes]; for (let i = round.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [round[i], round[j]] = [round[j], round[i]]; } if (round[0] === now) round.push(round.shift()); }
      now = round.shift(); audio.src = "audio/bgm-" + now + ".mp3";
      try { localStorage.setItem(ROUND, JSON.stringify(round)); } catch { /* a private window */ }
      onTune();
    }
    function go() {
      if (!on || document.hidden) return audio.pause();
      if (Date.now() < again) return;
      if (!now || audio.ended || audio.error) next();
      if (audio.paused) audio.play().catch(() => {});
    }
    audio.addEventListener("ended", go);
    audio.addEventListener("playing", () => { failed = 0; });
    audio.addEventListener("error", () => { if (++failed >= tunes.length) { failed = 0; again = Date.now() + 15000; } go(); });
    document.addEventListener("visibilitychange", go); addEventListener("pageshow", go); addEventListener("pagehide", () => audio.pause());
    return { setEnabled(v) { on = v; go(); }, skip() { next(); go(); }, get now() { return now; } };
  }
  let onTune = () => {};
  function play() {
    if (silent || document.hidden) return;
    const on = level.music > 0;
    if (!context && (on || effects())) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return;
      context = new Engine(); output = context.createGain(); output.connect(context.destination);
    }
    if (output) { output.gain.cancelScheduledValues(0); output.gain.value = loudness(); }
    if (context?.state === "suspended") context.resume().catch(() => {});
    if (on && !player) player = tableTheme.theme === "original" ? jukebox() : gameBgm.connect(context, output); // a board theme has music of its own
    player?.setEnabled(on);
  }
  for (const type of ["click", "keydown", "pointerup"]) document.addEventListener(type, (e) => { if (e.isTrusted) play(); }, true);
  addEventListener("island-piece", ({ detail }) => {
    const k = effects() * .22;
    if (!k || context?.state !== "running" || document.hidden) return;
    const roll = detail === "roll";
    (roll ? [480, 340, 515, 310] : detail === "city" ? [250, 420] : [370, 570]).forEach((f, i) => {
      const t = context.currentTime + i * (roll ? .064 : .028), tone = context.createOscillator(), amp = context.createGain();
      tone.frequency.setValueAtTime(f, t); tone.frequency.exponentialRampToValueAtTime(f * .62, t + .06);
      amp.gain.setValueAtTime(.0001, t); amp.gain.exponentialRampToValueAtTime(k * (i ? .24 : .39), t + .003); amp.gain.exponentialRampToValueAtTime(.0001, t + .08);
      tone.connect(amp).connect(context.destination); tone.start(t); tone.stop(t + .09);
    });
  });

  // ---- The window ----
  const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text || "" });
  function slider(name, k, said, more = "") {
    const row = make("label", "optRow"), head = make("span", "optHead", name), value = make("output", ""), range = make("input", "");
    const tell = () => { value.textContent = level[k] ? level[k] : "끔"; };
    Object.assign(range, { type: "range", min: 0, max: 100, step: 5, value: level[k], name: k });
    range.setAttribute("aria-label", name);
    range.oninput = () => { level[k] = +range.value; tell(); play(); onTune(); };
    range.onchange = () => { keep(); said?.(); };
    tell(); head.append(more, value); row.append(head, range);
    return row;
  }
  // Which piece is playing, and a key for the next one.
  function tune() {
    const key = make("button", "optTune"), names = { village: "마을", settlers: "개척자", guild: "길드" };
    onTune = () => { const [who, n] = (player?.now || "").split("-"); key.textContent = (names[who] ? "♪ " + names[who] + " " + +n + "번 · " : "♪ ") + "다음 곡"; key.disabled = !player?.skip || !level.music; };
    key.type = "button"; key.title = tunes.length + "곡을 무작위로 이어서 들려줍니다"; key.onclick = (e) => { e.preventDefault(); player?.skip(); }; onTune();
    return key;
  }
  function speed() {
    const row = make("div", "optRow"), head = make("span", "optHead", "카드 이동 속도"), value = make("output", ""), steps = make("div", "optSteps"), ends = make("span", "optEnds"), { paces, usual } = CatanShow;
    const paint = () => { const at = paces.indexOf(CatanShow.showPace()); value.textContent = at + 1 + "단계" + (at === usual ? " · 기본" : ""); [...steps.children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === at))); };
    steps.append(...paces.map((v, i) => { const b = make("button", "", String(i + 1)); b.type = "button"; b.setAttribute("aria-label", "카드 속도 " + (i + 1) + "단계"); b.onclick = () => { CatanShow.setPace(v); paint(); }; return b; }));
    ends.append(make("small", "", "느리게"), make("small", "", "빠르게"));
    head.append(value); row.append(head, steps, ends); paint();
    return row;
  }
  function clear() {
    const row = make("label", "optRow"), head = make("span", "optHead", "숫자 카드 투명도"), value = make("output", ""), range = make("input", ""), tell = () => { value.textContent = table.clear + "%"; };
    Object.assign(range, { type: "range", min: 0, max: 100, step: 10, value: table.clear, name: "clear" });
    range.setAttribute("aria-label", "숫자 카드 투명도");
    range.oninput = () => { set("clear", +range.value); tell(); };
    range.onchange = told;
    tell(); head.append(value); row.append(head, range, make("small", "", "100%면 숫자만 보입니다. 처음 마을을 놓을 때는 항상 진하게 보입니다."));
    return row;
  }
  function toggle(text, name, checked, change) {
    const row = make("label", "optRow optSwitch", text), on = make("input", "");
    Object.assign(on, { type: "checkbox", checked, name });
    on.onchange = () => change(on.checked);
    row.append(on);
    return row;
  }
  let box = null, shown = 1; // the page a small screen opens with: the map and its numbers
  function open() {
    box ??= document.body.appendChild(make("dialog", "lookDialog optDialog"));
    const pace = make("div", "optRow"), close = make("button", "primary", "닫기");
    GameSpeed.mount(pace, { label: "전체 게임 속도", note: "주사위, 말, AI 속도. 모든 게임에 적용됩니다." });
    close.type = "button"; close.onclick = () => box.close();
    const left = make("div", "optColumn"), right = make("div", "optColumn"), last = make("div", "optColumn");
    left.append(speed(), slider("배경 음악", "music", null, tune()), slider("효과음", "effects", () => CatanLook.sound("give")));
    const map = [clear(),
      toggle("숫자에 자원 이름 보이기", "names", table.names, (v) => { set("names", v); told(); }),
      toggle("평면으로 보기", "flat", !angled, () => { mapAngle.onclick(); told(); }),
      toggle("섬의 동물과 사람 움직임", "life", CatanLife.on, (v) => { CatanLife.on = v; render(); }),
    ];
    right.append(...(CatanLook.choosing && islandRelief.pictured ? [make("h3", "", "구성품"), CatanLook.panel()] : []));
    last.append(...map);
    (matchMedia("(min-width: 870px) and (min-height: 481px)").matches ? right : left).append(pace); // beside each other there is more room under the pieces
    // A small screen shows one of the three at a time, so that nothing hides below the edge; a wide one shows them side by side.
    const pages = [left, last, right], tabs = make("div", "optTabs"), turn = (at) => { shown = at; pages.forEach((p, i) => { p.classList.toggle("on", i === at); tabs.children[i].setAttribute("aria-pressed", String(i === at)); }); };
    tabs.append(...["소리·속도", "지도·숫자", "구성품"].map((name, i) => { const b = make("button", "", name); b.type = "button"; b.onclick = () => { turn(i); box.scrollTop = 0; }; return b; }));
    turn(shown);
    box.replaceChildren(make("h2", "", "옵션"), tabs, left, right, last, close);
    if (!box.open) box.showModal();
  }
  const key = document.getElementById("optionsKey");
  if (key) key.onclick = open;
  return { open, play, duck, get tune() { return player?.now || null; }, level, table, set, follow: dress, get effects() { return effects(); } };
})();
