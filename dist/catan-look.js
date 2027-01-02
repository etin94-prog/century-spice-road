"use strict";
// Which pictures and sounds the table is made of. A set is a folder, art/catan-<id>/, with the same file names as
// art/catan/; catan-sets.js lists what each one holds (written by tools/catan-art.py). Whatever a set does not have yet
// comes from the first one, so a half-finished set can be played with. Land, pieces, cards ... may come from different sets.
const CatanLook = (() => {
  const KEY = "catan-look-2", sets = (window.CATAN_SETS || []).map((s) => ({ ...s, has: new Set(s.files) }));
  if (!sets.length) sets.push({ id: "now", name: "입체 구성품", files: [], has: new Set() });
  const base = sets[0], groups = { land: "땅과 바다", piece: "말과 건물", port: "항구", card: "카드", life: "움직이는 것들", sound: "효과음" };
  const groupOf = (name) => (/^(land-|up-|grow-|sea$|token$)/.test(name) ? "land" : /^port-/.test(name) ? "port" : /^(card-|dev-|prize-)/.test(name) ? "card" : /^life-/.test(name) ? "life" : /^snd-/.test(name) ? "sound" : "piece");
  // Two to choose from: the painted set and the sculpted one. The others, and mixing them, are there to compare pictures
  // with (catan.html?sets).
  const every = new URLSearchParams(location.search).has("sets"), offered = every ? sets : sets.filter((s) => s === base || s.id === "codex"), choosing = offered.length > 1;
  const find = (id) => offered.find((s) => s.id === id && (s === base || s.files.length));
  let choice;
  // The set a table starts with until somebody chooses: the painted one, as soon as it is complete.
  const first = (find("codex") || base).id;
  const clean = (c) => { const out = { all: find(c?.all) ? c.all : first }; if (every) for (const g in groups) if (find(c?.[g])) out[g] = c[g]; return out; };
  const read = (text) => { try { return clean(JSON.parse(text)); } catch { return clean(); } };
  choice = clean();
  try { choice = read(localStorage.getItem(KEY)); } catch { /* a private window */ }
  const setFor = (name) => find(choice[groupOf(name)] || choice.all) || base;
  const path = (s, file) => "art/catan" + (s === base ? "" : "-" + s.id) + "/" + file;
  // The picture that is always there, and one that a set may or may not bring (null: the table draws it itself).
  const own = (name, file) => { const s = setFor(name); return s.has.has(file) ? path(s, file) : base.has.has(file) ? path(base, file) : null; };
  const file = (name) => own(name, name + ".webp") || path(base, name + ".webp");
  const picture = (name) => own(name, name + ".webp");

  // ---- Sounds: a file of the set, or else a small voice made here ----
  let context = null, out = null;
  const audible = () => CatanOptions.effects > 0 && !document.hidden;
  const loaded = new Map();
  const note = (at, from, to, length, loud, type = "sine") => {
    const o = context.createOscillator(), g = context.createGain();
    o.type = type; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + length);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(loud, at + Math.min(.02, length / 4)); g.gain.exponentialRampToValueAtTime(.0001, at + length);
    o.connect(g).connect(out); o.start(at); o.stop(at + length + .02);
  };
  const air = (at, length, loud, from, to) => {
    const n = Math.ceil(context.sampleRate * length), b = context.createBuffer(1, n, context.sampleRate), d = b.getChannelData(0), s = context.createBufferSource(), f = context.createBiquadFilter(), g = context.createGain();
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    f.type = "bandpass"; f.Q.value = .8; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + length);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(loud, at + length * .4); g.gain.exponentialRampToValueAtTime(.0001, at + length);
    s.buffer = b; s.connect(f).connect(g).connect(out); s.start(at);
  };
  const voices = {
    land: (t) => [392, 523, 659].forEach((f, i) => note(t + i * .07, f, f, .5, .05)),
    cheer: (t) => [520, 620, 560, 700].forEach((f, i) => note(t + i * .09, f, f * 1.25, .16, .03, "triangle")),
    grow: (t) => { [0, .11, .22].forEach((d) => air(t + d, .07, .09, 1500, 700)); note(t + .36, 784, 1047, .28, .05, "triangle"); },
    show: (t) => air(t, .32, .05, 700, 2400),
    give: (t) => { note(t, 660, 880, .12, .05); note(t + .07, 990, 990, .2, .035); },
    trade: (t) => { air(t, .3, .05, 900, 2200); note(t + .1, 440, 660, .2, .04, "triangle"); },
    robber: (t) => { note(t, 180, 90, .5, .09, "triangle"); note(t + .12, 140, 70, .5, .07, "triangle"); },
  };
  function ready() {
    if (!context) { context = new (window.AudioContext || window.webkitAudioContext)(); out = context.createGain(); out.connect(context.destination); }
    out.gain.value = CatanOptions.effects;
    if (context.state !== "running") context.resume().catch(() => {});
    return context.state === "running";
  }
  function fetched(src) {
    if (!loaded.has(src)) loaded.set(src, fetch(src).then((r) => r.arrayBuffer()).then((b) => context.decodeAudioData(b)).catch(() => null));
    return loaded.get(src);
  }
  // True when the set brought a sound of its own for it.
  function sound(name) {
    const s = setFor("snd-" + name), kinds = [".mp3", ".ogg", ".wav"].map((e) => "snd-" + name + e), src = kinds.map((f) => (s.has.has(f) ? path(s, f) : base.has.has(f) ? path(base, f) : null)).find(Boolean);
    if (!audible()) return !!src;
    try {
      if (!ready()) return !!src;
      if (!src) { voices[name]?.(context.currentTime + .01); return false; }
      fetched(src).then((b) => { if (!b) return; const n = context.createBufferSource(), g = context.createGain(); g.gain.value = .5; n.buffer = b; n.connect(g).connect(out); n.start(); });
    } catch { /* no sound on this device */ }
    return !!src;
  }

  // What the lands of a roll sound like while they work, one after the other, each for some seconds: who listens knows
  // what the island yields without looking. list: [{land, seconds, loud}]; the next roll takes over from the last.
  let working = [];
  function work(list) {
    const quiet = () => { for (const { n, g } of working.splice(0)) { const t = context.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .12); try { n.stop(t + .6); } catch { /* it had not begun */ } } };
    if (context) quiet();
    const files = list.map((w) => ({ ...w, src: own("snd-work-" + w.land, "snd-work-" + w.land + ".mp3") })).filter((w) => w.src);
    if (!files.length || !audible()) return;
    try {
      if (!ready()) return;
      const begin = context.currentTime, turn = (work.turn = {});
      Promise.all(files.map((w) => fetched(w.src))).then((all) => {
        if (work.turn !== turn || context.currentTime - begin > 2) return;
        let at = context.currentTime + .05;
        files.forEach(({ seconds, loud }, i) => {
          const b = all[i]; if (!b) return;
          const n = context.createBufferSource(), g = context.createGain(), length = Math.min(seconds, b.duration), fade = Math.min(.9, length * .3);
          n.buffer = b; g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(loud, at + .06); g.gain.setValueAtTime(loud, at + length - fade); g.gain.linearRampToValueAtTime(.0001, at + length);
          n.connect(g).connect(out); n.start(at); n.stop(at + length + .05); working.push({ n, g });
          at += length - fade * .5;
        });
        CatanOptions.duck(at - context.currentTime);
      });
    } catch { /* no sound on this device */ }
  }

  // ---- Choosing ----
  function apply(next, keep = true) {
    const now = clean(next), same = JSON.stringify(now) === JSON.stringify(choice);
    choice = now;
    if (keep) try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch { /* a private window */ }
    if (!same) { dress(); api.onChange?.(); }
  }
  // The sea is a background of the map.
  function dress() {
    const map = document.querySelector(".map"), sea = picture("sea");
    map?.classList.toggle("seaPicture", !!sea);
    map?.style.setProperty("--sea", sea ? 'url("' + new URL(sea, location.href).href + '")' : "none");
  }
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  // The sets to choose from, for the window of options (catan-options.js).
  function panel() {
    const box = make("div", "lookPanel");
    const paint = () => {
      const grid = make("div", "lookGrid"), mix = make("details", "lookMix");
      for (const s of [...offered].sort((a, b) => (b.id === first) - (a.id === first))) {
        const ready = s === base || s.files.length > 0, b = make("button", "lookCard"), scene = make("span", "lookScene");
        for (const name of ["up-wood-5-tilt", "village-0", "robber"]) { const i = make("img"); i.alt = ""; i.src = path(s.has.has(name + ".webp") ? s : base, name + ".webp"); scene.append(i); }
        b.type = "button"; b.disabled = !ready; b.dataset.look = s.id;
        b.setAttribute("aria-pressed", String(choice.all === s.id && !Object.keys(groups).some((g) => choice[g])));
        b.append(scene, make("b", "", s.name), make("small", "", ready ? s.note || "" : "그림 준비 중"));
        b.onclick = () => { apply({ all: s.id }); paint(); };
        grid.append(b);
      }
      mix.append(make("summary", "", "종류별로 따로 고르기")); mix.open = Object.keys(groups).some((g) => choice[g]);
      for (const [g, name] of Object.entries(groups)) {
        const l = make("label", "", name), sel = make("select");
        sel.append(new Option("위에서 고른 것", ""), ...sets.filter((s) => s === base || s.files.some((f) => groupOf(f.replace(/\.\w+$/, "")) === g)).map((s) => new Option(s.name, s.id)));
        sel.value = choice[g] || "";
        sel.onchange = () => { const c = { ...choice }; if (sel.value) c[g] = sel.value; else delete c[g]; apply(c); paint(); box.querySelector(".lookMix").open = true; };
        l.append(sel); mix.append(l);
      }
      box.replaceChildren(grid, ...(every ? [mix] : []));
    };
    paint();
    return box;
  }
  const api = { choosing, file, picture, sound, work, panel, dress, sets, groupOf, onChange: null, apply, get code() { return JSON.stringify(choice); }, follow: (text) => apply(read(text), false) };
  return api;
})();
