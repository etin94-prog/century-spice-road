// Original Wall Street BGM (one theme, arranged per scene) & Dynamic Trading SFX Engine
// Everything is played live with WebAudio. Lowpass filter + master DynamicsCompressor keep it soft on phones.

export function createTradingAudio(getPrefs) {
  let ctx = null;
  let master = null;
  let comp = null;
  let bgmFilter = null;
  let bgmDip = null;
  let echo = null;
  let bgmGain = null;
  let sfxGain = null;
  let bgmTimer = null;
  let bgmRunning = false;

  const isMuted = () => !!getPrefs?.()?.muted;
  const isBgmOff = () => !!getPrefs?.()?.bgmMuted;
  const bgmVol = () => {
    const v = Number(getPrefs?.()?.bgmVolume);
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v / 100)) : 0.45;
  };
  const sfxVol = () => {
    const v = Number(getPrefs?.()?.sfxVolume);
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v / 100)) : 0.70;
  };

  function applyVolumes() {
    if (!ctx) return;
    const now = ctx.currentTime;
    if (bgmGain) bgmGain.gain.setTargetAtTime(isMuted() || isBgmOff() ? 0 : bgmVol() * BGM_LEVEL, now, 0.04);
    if (sfxGain) sfxGain.gain.setTargetAtTime(isMuted() ? 0 : sfxVol() * 0.55, now, 0.03);
    const cfg = SCENES[deck?.name || scene];
    if (bgmFilter) bgmFilter.frequency.setTargetAtTime(cfg.cut, now, 0.12);
    if (bgmDip) bgmDip.gain.setTargetAtTime(cfg.dip, now, 0.05);
  }

  // 'interrupted' is iOS after a call. A hidden tab stays asleep even if an effect asks for sound.
  function wake() {
    if (ctx.state !== 'running' && ctx.state !== 'closed' && !document.hidden) ctx.resume().catch(() => {});
  }

  function ensureCtx() {
    if (ctx) {
      wake();
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    // Soft master limiter to prevent ANY speaker distortion/clipping on mobile
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 6;
    comp.attack.value = 0.008;
    comp.release.value = 0.18;

    master = ctx.createGain();
    master.gain.value = 0.72;
    comp.connect(master);
    master.connect(ctx.destination);

    // Warm lowpass filter on BGM so chords & bass sound silky, never harsh
    bgmFilter = ctx.createBiquadFilter();
    bgmFilter.type = 'lowpass';
    bgmFilter.frequency.value = 2600;
    bgmFilter.Q.value = 0.7;

    bgmGain = ctx.createGain();
    bgmGain.gain.value = 0;
    // Mid cut while the day plays out: the tick and combo effects live at 400-1300Hz
    bgmDip = ctx.createBiquadFilter();
    bgmDip.type = 'peaking';
    bgmDip.frequency.value = 900;
    bgmDip.Q.value = 0.7;
    bgmDip.gain.value = 0;
    bgmFilter.connect(bgmDip);
    bgmDip.connect(bgmGain);

    // A small room: two short echoes, darker each time round
    echo = ctx.createGain();
    [[0.171, 0.26, -0.5], [0.267, 0.3, 0.5]].forEach(([time, feedback, side]) => {
      const delay = ctx.createDelay(0.5);
      const fb = ctx.createGain();
      const damp = ctx.createBiquadFilter();
      delay.delayTime.value = time;
      fb.gain.value = feedback;
      damp.type = 'lowpass';
      damp.frequency.value = 1800;
      echo.connect(delay); delay.connect(damp); damp.connect(fb); fb.connect(delay);
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
      if (pan.pan) pan.pan.value = side;
      damp.connect(pan); pan.connect(bgmFilter);
    });

    // Shared sound material, made once
    noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.4), ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    bassWave = wave([1, 0.6, 0.38, 0.16, 0.07]);
    leadWave = wave([1, 0.32, 0.2, 0.08, 0.05]);
    padWave = wave([1, 0.45, 0.22, 0.12, 0.06]);
    bgmGain.connect(comp);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.38;
    sfxGain.connect(comp);

    applyVolumes();
    return ctx;
  }

  function unlock() {
    const c = ensureCtx();
    if (!c) return;
    wake();
    applyVolumes();
    if (!isMuted() && !isBgmOff() && !bgmRunning) startBgm();
  }

  function note(freq, dur, type = 'sine', vol = 0.12, dest = sfxGain, delay = 0, slideTo = null, attack = 0.008) {
    if (isMuted()) return;
    const c = ensureCtx();
    if (!c || !dest) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    const atk = Math.max(0.002, attack);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(atk + 0.01, dur));
    osc.connect(g);
    g.connect(dest);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  // Short crisp CRT transient click so every card trigger punches through like Balatro
  function tickTransient(freq = 1800, vol = 0.07, delay = 0) {
    if (isMuted() || !noiseBuf) return;
    const c = ensureCtx();
    if (!c || !sfxGain) return;
    const t0 = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 2.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.028);
    src.connect(bp); bp.connect(g); g.connect(sfxGain);
    src.start(t0); src.stop(t0 + 0.035);
  }

  // ── BGM: "Opening Bell" ─────────────────────────────────────────────────────
  // One original theme (16 bars: A 8 + B 8, C major / A minor, so the trading SFX stay in key),
  // re-arranged per scene. Bars are compiled into events and booked on ctx.currentTime ahead of time.
  const LOOKAHEAD = 0.32;   // seconds booked in advance
  const WAKE_MS = 60;       // how often the scheduler wakes up
  const FADE = 0.5;         // cross-fade between scenes
  const BGM_LEVEL = 0.42;

  // Melody per bar: [midi | 0 = rest, length in 8ths]
  const THEME = [
    [[67, 3], [69, 1], [72, 4]],
    [[71, 2], [72, 1], [71, 1], [67, 4]],
    [[69, 3], [67, 1], [65, 2], [64, 2]],
    [[62, 2], [65, 2], [67, 4]],
    [[67, 3], [69, 1], [71, 2], [74, 2]],
    [[76, 3], [74, 1], [72, 4]],
    [[69, 2], [72, 2], [76, 2], [77, 2]],
    [[74, 3], [71, 1], [67, 2], [0, 2]],
    [[72, 1], [0, 1], [76, 2], [72, 1], [0, 1], [69, 2]],
    [[71, 1], [0, 1], [74, 2], [71, 1], [0, 1], [67, 2]],
    [[69, 1], [0, 1], [72, 2], [77, 3], [76, 1]],
    [[74, 4], [71, 2], [0, 2]],
    [[72, 2], [76, 2], [79, 3], [77, 1]],
    [[76, 2], [72, 2], [66, 4]],
    [[65, 2], [68, 2], [72, 4]],
    [[71, 2], [74, 1], [71, 1], [67, 2], [0, 2]],
  ];
  // Chords per bar: [bass, ...voicing]. The same melody sits on a bright (major) or a dark (minor) harmony.
  const BRIGHT = [
    [36, 55, 57, 62, 64], [33, 55, 59, 60, 64], [41, 57, 60, 62, 67], [43, 53, 57, 60, 62],
    [40, 55, 59, 62, 64], [33, 55, 60, 64], [38, 53, 57, 60, 65], [43, 53, 57, 59, 64],
    [41, 57, 60, 64], [40, 55, 59, 62], [38, 53, 57, 60], [43, 53, 59, 62],
    [33, 55, 57, 60, 64], [38, 54, 57, 60, 64], [41, 53, 56, 60, 62], [43, 53, 57, 59, 64],
  ];
  const DARK = [
    [33, 55, 57, 60, 64], [41, 57, 60, 64], [38, 53, 57, 60, 65], [40, 56, 60, 62, 65],
    [40, 55, 59, 62], [41, 57, 60, 62], [38, 53, 57, 60, 65], [40, 56, 59, 62, 65],
    [38, 53, 57, 60, 64], [40, 55, 59, 62], [34, 57, 60, 62, 65], [43, 53, 59, 62],
    [33, 55, 57, 60, 64], [42, 57, 60, 64], [40, 56, 60, 62, 65], [40, 56, 59, 62, 65],
  ];
  // harmony 'mood' follows the share price. cut = lowpass, dip = mid cut that leaves room for the tick/combo SFX.
  const SCENES = {
    title:       { bpm: 84,  bars: 16, swing: 0.60, harmony: 'bright', cut: 2600, gain: 1.00, dip: 0 },
    market:      { bpm: 100, bars: 16, swing: 0.57, harmony: 'mood',   cut: 3600, gain: 1.00, dip: 0 },
    run:         { bpm: 140, bars: 16, swing: 0.50, harmony: 'mood',   cut: 3200, gain: 0.82, dip: -5 },
    aftermarket: { bpm: 76,  bars: 16, swing: 0.62, harmony: 'bright', cut: 2200, gain: 0.95, dip: 0 },
    friday:      { bpm: 118, bars: 16, swing: 0.50, harmony: 'dark',   cut: 3800, gain: 0.90, dip: 0 },
    win:         { bpm: 126, bars: 1, beats: 7, swing: 0.50, harmony: 'bright', cut: 3400, gain: 1.00, dip: 0, then: 'aftermarket' },
    lose:        { bpm: 88,  bars: 1, beats: 5, swing: 0.50, harmony: 'dark',   cut: 2000, gain: 1.00, dip: 0, then: 'aftermarket' },
  };

  let scene = 'title';      // what the game asked for
  let baseScene = 'title';  // where setIntense(false) returns to
  let mood = 'up';
  let deck = null;          // the arrangement that is playing
  let pending = null;       // { name, at } - a scene change waiting for its bar line
  let noiseBuf = null;
  let bassWave = null;
  let leadWave = null;
  let padWave = null;
  const position = {};      // bar where each scene goes on next time, so days do not all start alike

  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  // Small repeatable random numbers: a bar varies from pass to pass, never from one booking to the next
  const chance = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };

  function wave(harmonics) {
    return ctx.createPeriodicWave(new Float32Array(harmonics.length + 1), new Float32Array([0, ...harmonics]));
  }

  // Every voice is remembered by its deck and unhooked when it ends, so nothing piles up.
  function voice(d, t0, end, sources, nodes) {
    const v = { t0, sources, nodes };
    d.voices.add(v);
    sources.forEach((s) => { s.start(t0); s.stop(end); });
    sources[0].onended = () => { nodes.forEach((n) => n.disconnect()); sources.forEach((s) => s.disconnect()); d.voices.delete(v); };
  }
  function envelope(t0, vol, attack, hold, release) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.setValueAtTime(vol, t0 + Math.max(attack, hold));
    g.gain.setTargetAtTime(0.0001, t0 + Math.max(attack, hold), release / 4);
    return g;
  }
  const osc = (freq, type) => {
    const o = ctx.createOscillator();
    if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type);
    o.frequency.value = freq;
    return o;
  };

  // Electric piano / vibes: two-operator FM. ratio 1 = round Rhodes, 4 = glassy vibraphone.
  function keys(d, t0, midi, dur, vol, ratio = 1, index = 1.3, ring = 0.9, send = 0.25) {
    const f = hz(midi);
    const car = osc(f, 'sine');
    const mod = osc(f * ratio, 'sine');
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(f * ratio * index, t0);
    depth.gain.setTargetAtTime(f * ratio * index * 0.12, t0, 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.006);
    g.gain.setTargetAtTime(vol * 0.3, t0 + 0.006, ring * 0.3);
    g.gain.setTargetAtTime(0.0001, t0 + dur, 0.07);
    mod.connect(depth); depth.connect(car.frequency); car.connect(g);
    g.connect(d.out);
    const nodes = [depth, g];
    if (send) { const s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(d.send); nodes.push(s); }
    voice(d, t0, t0 + dur + 0.45, [car, mod], nodes);
  }
  function lead(d, t0, midi, dur, vol) {
    const o = osc(hz(midi), leadWave);
    const vib = osc(5.2, 'sine');
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, t0);
    depth.gain.linearRampToValueAtTime(hz(midi) * 0.005, t0 + Math.min(dur, 0.5));
    vib.connect(depth); depth.connect(o.frequency);
    const g = envelope(t0, vol, 0.018, dur * 0.85, 0.22);
    const s = ctx.createGain();
    s.gain.value = 0.35;
    o.connect(g); g.connect(d.out); g.connect(s); s.connect(d.send);
    voice(d, t0, t0 + dur + 0.35, [o, vib], [depth, g, s]);
  }
  function bass(d, t0, midi, dur, vol) {
    const o = osc(hz(midi), bassWave); // carries its own octave and twelfth, so phone speakers still show it
    const g = envelope(t0, vol, 0.008, dur * 0.8, 0.12);
    o.connect(g); g.connect(d.out);
    voice(d, t0, t0 + dur + 0.2, [o], [g]);
  }
  function pad(d, t0, midi, dur, vol, i) {
    const o = osc(hz(midi), padWave);
    o.detune.value = i % 2 ? 6 : -6;
    const g = envelope(t0, vol, Math.min(0.5, dur * 0.35), dur, 0.7);
    o.connect(g); g.connect(d.out);
    voice(d, t0, t0 + dur + 0.8, [o], [g]);
  }
  function kick(d, t0, vol) {
    const o = osc(170, 'triangle');
    o.frequency.setValueAtTime(170, t0);
    o.frequency.exponentialRampToValueAtTime(52, t0 + 0.09);
    const g = envelope(t0, vol, 0.002, 0.03, 0.2);
    o.connect(g); g.connect(d.out);
    voice(d, t0, t0 + 0.28, [o], [g]);
  }
  function noise(d, t0, vol, freq, q, dur) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.playbackRate.value = 0.9 + 0.2 * chance(t0, freq);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = q;
    const g = envelope(t0, vol, 0.002, 0.004, dur);
    src.connect(bp); bp.connect(g); g.connect(d.out);
    voice(d, t0, t0 + dur + 0.03, [src], [bp, g]);
  }
  const hat = (d, t, vol, open) => noise(d, t, vol * 2.4, 5200, 0.9, open ? 0.16 : 0.05);
  const snare = (d, t, vol) => { noise(d, t, vol * 1.7, 1900, 0.6, 0.15); };
  const brush = (d, t, vol) => { noise(d, t, vol * 1.7, 2800, 0.5, 0.2); };

  // One bar of a scene -> [{ at (seconds from the bar line), play(time) }]
  function compileBar(d) {
    const { cfg, name } = d;
    const beat = 60 / cfg.bpm;
    const events = [];
    const pos = (b) => { // beat position, with the off-beat 8ths swung
      const whole = Math.floor(b);
      const frac = b - whole;
      return (whole + (Math.abs(frac - 0.5) < 0.01 ? cfg.swing : frac)) * beat;
    };
    const on = (b, play) => events.push({ at: pos(b), play });
    if (name === 'win' || name === 'lose') { compileEnding(name, on, d, beat); return events.sort((a, b) => a.at - b.at); }

    const bar = d.bar % cfg.bars;
    const pass = Math.floor(d.bar / cfg.bars);
    const dark = cfg.harmony === 'dark' || (cfg.harmony === 'mood' && mood === 'down');
    const [root, ...chord] = (dark ? DARK : BRIGHT)[bar];
    const nextRoot = (dark ? DARK : BRIGHT)[(bar + 1) % cfg.bars][0];
    const r = (n) => chance(d.bar * 16 + n, cfg.bpm);
    const phraseEnd = bar % 8 === 7;
    const partB = bar >= 8;
    const stab = (b, len, vol, ratio) => chord.forEach((m, i) => on(b, (t) => keys(d, t + i * 0.006, m, len * beat, vol, ratio)));
    const walk = root > 40 ? root - 5 : root + 7; // the fifth, kept low

    // Melody. Later passes break long notes up with chord tones, so no two passes are the same.
    const sing = (play, ornament, shift = 0) => {
      let b = 0;
      for (const [m, len] of THEME[bar]) {
        const beats = len / 2;
        if (m) {
          if (len >= 3 && r(20 + b) < ornament) {
            const tone = [...chord, ...chord.map((c) => c + 12)].reduce((a, c) => (c !== m && Math.abs(c - m - 2) < Math.abs(a - m - 2) ? c : a), 0);
            on(b, (t) => play(t, m + shift, (beats - 1) * beat));
            on(b + beats - 1, (t) => play(t, tone + shift, 0.5 * beat));
            on(b + beats - 0.5, (t) => play(t, m + shift, 0.5 * beat));
          } else on(b, (t) => play(t, m + shift, beats * beat));
        }
        b += beats;
      }
    };
    const vibes = (vol) => (t, m, len) => keys(d, t, m, Math.max(0.3, len), vol, 4, 0.45, 1.6, 0.5);
    const tone = (vol) => (t, m, len) => lead(d, t, m, len, vol);

    if (name === 'title') {
      stab(0, 2.4, 0.055, 1);
      if (r(1) < 0.6) stab(2.5, 1.2, 0.036, 1);
      chord.slice(0, 3).forEach((m, i) => on(0, (t) => pad(d, t, m + 12, 4 * beat, 0.016, i)));
      on(0, (t) => bass(d, t, root, 2.3 * beat, 0.15));
      on(2.5, (t) => bass(d, t, r(2) < 0.5 ? root : walk, 1.2 * beat, 0.11));
      if (pass > 0 || bar >= 4) { on(1, (t) => brush(d, t, 0.05)); on(3, (t) => brush(d, t, 0.06)); }
      if (pass % 3 === 2 && !partB) chord.forEach((m, i) => on(i * 0.5 + 1, (t) => keys(d, t, m + 12, 0.4, 0.04, 4, 0.4, 1.2, 0.5)));
      else sing(pass % 2 ? tone(0.05) : vibes(0.095), pass ? 0.45 : 0);
    } else if (name === 'market') {
      const thin = pass % 4 === 2 && !partB && bar < 4; // drums step out for four bars on the third pass
      stab(0, 0.7, 0.05, 1);
      stab(r(1) < 0.5 ? 1.5 : 2.5, 0.6, 0.042, 1);
      if (partB) stab(3.5, 0.35, 0.034, 1);
      if (pass % 2) chord.slice(0, 3).forEach((m, i) => on(0, (t) => pad(d, t, m + 12, 4 * beat, 0.013, i)));
      on(0, (t) => bass(d, t, root, 0.9 * beat, 0.16));
      on(1.5, (t) => bass(d, t, root, 0.4 * beat, 0.1));
      on(2, (t) => bass(d, t, walk, 0.9 * beat, 0.14));
      if (r(3) < 0.6) on(3.5, (t) => bass(d, t, nextRoot + (nextRoot > root ? -1 : 1), 0.4 * beat, 0.11));
      if (!thin) {
        on(0, (t) => kick(d, t, 0.2));
        on(r(4) < 0.5 ? 2 : 2.5, (t) => kick(d, t, 0.16));
        on(1, (t) => snare(d, t, 0.07)); on(3, (t) => snare(d, t, 0.08));
        for (let i = 0; i < 8; i++) if (i % 2 || pass % 2 || partB) on(i / 2, (t) => hat(d, t, i % 2 ? 0.07 : 0.04, i === 7 && r(5) < 0.3));
      }
      if (pass % 4 === 3 && !partB) { // fourth pass: broken chords answer instead of the tune
        [0, 1, 2, 3, 2, 1].forEach((k, i) => on(0.5 + i * 0.5, (t) => keys(d, t, chord[k % chord.length] + 12, 0.35, 0.055, 4, 0.4, 1.0, 0.45)));
      } else sing(pass % 2 ? vibes(0.1) : tone(0.055), pass ? 0.5 : 0.15);
      if (phraseEnd) [3, 3.25, 3.5, 3.75].forEach((b, i) => { if (r(30 + i) < 0.75) on(b, (t) => snare(d, t, 0.04 + i * 0.012)); });
    } else if (name === 'run') {
      [0.5, 1.5, 2.5, 3.5].forEach((b) => stab(b, 0.25, 0.032, 1));
      for (let i = 0; i < 8; i++) on(i / 2, (t) => bass(d, t, root + (i % 2 ? 12 : 0), 0.4 * beat, i % 2 ? 0.1 : 0.17));
      [0, 1, 2, 3].forEach((b) => on(b, (t) => kick(d, t, 0.2)));
      on(1, (t) => snare(d, t, 0.09)); on(3, (t) => snare(d, t, 0.09));
      for (let i = 0; i < 16; i++) on(i / 4, (t) => hat(d, t, i % 4 === 2 ? 0.08 : 0.035, false));
      sing(tone(0.04), 0.2);
      if (bar % 4 === 3) [3.25, 3.5, 3.75].forEach((b) => on(b, (t) => snare(d, t, 0.06)));
    } else if (name === 'aftermarket') {
      chord.forEach((m, i) => on(0, (t) => pad(d, t, m, 4 * beat, 0.022, i)));
      chord.forEach((m, i) => on(i * 0.5 + (partB ? 0.5 : 0), (t) => keys(d, t, m, 1.6 * beat, 0.05, 1, 0.9, 1.4, 0.35)));
      on(0, (t) => bass(d, t, root, 3.2 * beat, 0.13));
      if (r(1) < 0.4) on(3, (t) => bass(d, t, walk, 0.9 * beat, 0.09));
      if (pass % 2 || partB) { on(1, (t) => brush(d, t, 0.035)); on(3, (t) => brush(d, t, 0.045)); }
      // The tune only every other two bars: it breathes
      if (bar % 4 < 2 || pass % 2) sing(vibes(pass % 2 ? 0.065 : 0.085), pass % 2 ? 0.3 : 0, pass % 3 === 2 ? 12 : 0);
    } else if (name === 'friday') {
      stab(0, 0.35, 0.05, 1); stab(1.5, 0.35, 0.045, 1); if (partB || r(1) < 0.5) stab(3, 0.35, 0.042, 1);
      const pedal = partB ? root : (bar < 4 ? 33 : root); // the first four bars sit on one note: the clock is running
      for (let i = 0; i < 8; i++) if (i !== 3 || partB) on(i / 2, (t) => bass(d, t, pedal + (i === 6 ? 12 : 0), 0.35 * beat, i % 2 ? 0.1 : 0.15));
      [0, 1.5, 2].forEach((b) => on(b, (t) => kick(d, t, 0.2)));
      on(1, (t) => snare(d, t, 0.08)); on(3, (t) => snare(d, t, 0.09));
      for (let i = 0; i < 16; i++) on(i / 4, (t) => hat(d, t, i % 2 ? 0.03 : 0.065, false));
      for (let i = 0; i < 4; i++) on(i, (t) => keys(d, t, i % 2 ? 76 : 81, 0.08, 0.03, 4, 0.8, 0.2, 0.2)); // tick-tock
      if (pass % 2) chord.slice(0, 3).forEach((m, i) => on(0, (t) => pad(d, t, m + 12, 4 * beat, 0.015, i)));
      sing(pass % 3 === 1 ? vibes(0.09) : tone(0.055), pass ? 0.5 : 0.2);
      if (phraseEnd) for (let i = 0; i < 4; i++) on(3 + i / 4, (t) => snare(d, t, 0.05 + i * 0.015));
    }
    return events.sort((a, b) => a.at - b.at);
  }

  // Victory / defeat: the head of the theme as a short closing phrase, then the calm scene takes over
  function compileEnding(name, on, d, beat) {
    const hit = (b, notes, len, vol) => notes.forEach((m, i) => on(b, (t) => keys(d, t + i * 0.012, m, len * beat, vol, 1, 1.4, 1.6, 0.4)));
    const say = (list, vol) => list.forEach(([b, m, len]) => on(b, (t) => { lead(d, t, m, len * beat, vol); keys(d, t, m + 12, len * beat, vol * 0.8, 4, 0.5, 1.4, 0.5); }));
    if (name === 'win') {
      hit(0, [53, 57, 60, 64], 0.9, 0.055); hit(1, [55, 59, 62, 65], 0.9, 0.06); hit(2, [55, 60, 62, 64, 67], 4, 0.07);
      on(0, (t) => bass(d, t, 41, 0.9 * beat, 0.17)); on(1, (t) => bass(d, t, 43, 0.9 * beat, 0.17)); on(2, (t) => bass(d, t, 36, 3.5 * beat, 0.19));
      say([[0, 67, 0.5], [0.5, 69, 0.5], [1, 71, 0.5], [1.5, 74, 0.5], [2, 76, 1], [3, 79, 3]], 0.06);
      [0, 1, 2].forEach((b) => on(b, (t) => kick(d, t, 0.22)));
      [1.25, 1.5, 1.75].forEach((b, i) => on(b, (t) => snare(d, t, 0.06 + i * 0.02)));
      on(2, (t) => hat(d, t, 0.12, true));
    } else {
      hit(0, [53, 57, 60, 62], 1.3, 0.05); hit(1.5, [56, 60, 62, 65], 1.3, 0.05); hit(3, [55, 59, 60, 64], 2, 0.055);
      on(0, (t) => bass(d, t, 38, 1.3 * beat, 0.16)); on(1.5, (t) => bass(d, t, 40, 1.3 * beat, 0.16)); on(3, (t) => bass(d, t, 33, 2 * beat, 0.18));
      say([[0, 72, 1], [1, 69, 0.5], [1.5, 68, 1], [2.5, 65, 0.5], [3, 64, 1.8]], 0.05);
      on(3, (t) => kick(d, t, 0.16));
    }
  }

  function openDeck(name, at) {
    const cfg = SCENES[name];
    const out = ctx.createGain();
    const send = ctx.createGain();
    out.gain.value = cfg.gain;
    send.gain.value = cfg.gain;
    out.connect(bgmFilter);
    send.connect(echo);
    deck = { name, cfg, out, send, voices: new Set(), bar: position[name] || 0, barAt: at, events: null, next: 0 };
    applyVolumes();
  }
  // Fade a deck out from `at`; notes it had booked for later are dropped, its nodes go once it is silent
  function closeDeck(d, at, fade) {
    position[d.name] = SCENES[d.name].then ? 0 : (Math.floor(d.bar / 4) + 1) * 4;
    for (const g of [d.out, d.send]) {
      g.gain.setValueAtTime(d.cfg.gain, at);
      g.gain.linearRampToValueAtTime(0, at + fade);
    }
    for (const v of d.voices) if (v.t0 >= at) v.sources.forEach((s) => s.stop(v.t0));
    d.closeAt = at + fade + 0.1;
    closing.push(d);
  }
  const closing = [];
  function sweep(now) {
    for (let i = closing.length - 1; i >= 0; i--) {
      const d = closing[i];
      if (now < d.closeAt) continue;
      for (const v of d.voices) {
        v.sources.forEach((s) => { s.onended = null; try { s.stop(); } catch {} s.disconnect(); });
        v.nodes.forEach((n) => n.disconnect());
      }
      d.voices.clear();
      d.out.disconnect();
      d.send.disconnect();
      closing.splice(i, 1);
    }
  }

  const barLength = (d) => (d.cfg.beats || 4) * 60 / d.cfg.bpm;

  function schedule() {
    if (!bgmRunning || !ctx || !deck) return;
    const now = ctx.currentTime;
    sweep(now);
    const horizon = now + LOOKAHEAD;
    for (let guard = 0; guard < 64; guard++) {
      if (pending && pending.at <= horizon) {
        // Book what is left of the old scene up to the bar line, then hand over
        book(deck, pending.at, now);
        const { name, at, fade } = pending;
        pending = null;
        closeDeck(deck, at, fade);
        openDeck(name, at);
        continue;
      }
      if (!book(deck, horizon, now)) break;
    }
  }
  // Book the deck's events before `until`. True when a bar was finished and more may follow.
  function book(d, until, now) {
    if (!d.events) {
      if (d.barAt >= until) return false;
      d.events = compileBar(d);
      d.next = 0;
    }
    const silent = bgmVol() === 0;
    while (d.next < d.events.length) {
      const e = d.events[d.next];
      const t = d.barAt + e.at;
      if (t >= until) return false;
      if (!silent && t > now - 0.03) e.play(Math.max(t, now + 0.005)); // late after a stall: skip, do not bunch up
      d.next++;
    }
    const end = d.barAt + barLength(d);
    if (end >= until) return false;
    d.barAt = end;
    d.bar++;
    d.events = null;
    if (d.cfg.then) { pending = { name: d.cfg.then, at: end, fade: FADE }; }
    return true;
  }

  // scene: 'title' | 'market' | 'run' | 'aftermarket' | 'friday' | 'win' | 'lose'. mood 'up' | 'down' picks the harmony.
  function setScene(name, opts = {}) {
    if (opts.mood) mood = opts.mood === 'down' ? 'down' : 'up';
    if (!SCENES[name] || name === scene) return;
    scene = name;
    if (name !== 'run') baseScene = name;
    if (!bgmRunning || !ctx || !deck) return;
    const now = ctx.currentTime;
    if (deck.name === name) { pending = null; return; }
    if (name === 'run') { pending = { name, at: now + 0.04, fade: 0.25 }; schedule(); return; } // a day is only seconds long
    // Next bar line; when that is far away, the next beat
    const beat = 60 / deck.cfg.bpm;
    let at = deck.barAt + barLength(deck);
    if (at - now > 1.3 || at < now + 0.05) at = deck.barAt + Math.max(0, Math.ceil((now + 0.05 - deck.barAt) / beat)) * beat;
    pending = { name, at, fade: FADE };
    schedule();
  }

  function startBgm() {
    if (bgmRunning || isMuted() || isBgmOff()) return;
    if (!ensureCtx()) return;
    applyVolumes();
    bgmRunning = true;
    pending = null;
    openDeck(scene, ctx.currentTime + 0.08);
    clearInterval(bgmTimer);
    bgmTimer = document.hidden ? null : setInterval(schedule, WAKE_MS);
    schedule();
  }

  function stopBgm() {
    if (!bgmRunning) return;
    bgmRunning = false;
    clearInterval(bgmTimer);
    bgmTimer = null;
    pending = null;
    if (deck) closeDeck(deck, ctx.currentTime, 0.08);
    deck = null;
    setTimeout(() => { if (ctx) sweep(Infinity); }, 250);
  }

  function setIntense(on) {
    setScene(on ? 'run' : baseScene);
  }

  function syncPrefs() {
    applyVolumes();
    if (isMuted() || isBgmOff()) stopBgm();
    else if (ctx && !bgmRunning) startBgm();
  }

  // Hidden tab: the audio clock itself stops, so the music goes on from the same beat afterwards
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    clearInterval(bgmTimer);
    bgmTimer = null;
    if (document.hidden) { ctx.suspend().catch(() => {}); return; }
    ctx.resume().catch(() => {});
    if (bgmRunning) bgmTimer = setInterval(schedule, WAKE_MS);
  });

  // Balatro-style ascending pentatonic/extended scale (16 steps so long combos keep climbing!)
  const BULL_SCALE = [
    392.00, 440.00, 493.88, 523.25, 587.33, 659.25, 783.99, 880.00,
    987.77, 1046.50, 1174.66, 1318.51, 1567.98, 1760.00, 1975.53, 2093.00,
  ];

  const sfx = {
    legend: (start,end,wave,delay) => note(start,.21,wave,wave==='square'||wave==='sawtooth'?.033:.09,sfxGain,delay,end,.004),
    click: () => note(620, 0.036, 'triangle', 0.11, sfxGain, 0, 520, 0.003),
    bell: () => {
      tickTransient(2400, 0.06, 0);
      note(880, 0.22, 'triangle', 0.18, sfxGain, 0, null, 0.004);
      note(1318.51, 0.26, 'sine', 0.14, sfxGain, 0.065, null, 0.004);
    },
    buy: () => {
      note(523.25, 0.06, 'square', 0.06, sfxGain, 0, 659.25, 0.003);
      note(783.99, 0.08, 'triangle', 0.12, sfxGain, 0.055, null, 0.003);
    },
    sell: (profit = 0) => {
      if (profit >= 0) {
        tickTransient(2800, 0.08, 0);
        note(150, 0.14, 'sine', 0.16, sfxGain, 0, 62, 0.003);
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          note(f, 0.20, 'triangle', 0.13, sfxGain, i * 0.042, null, 0.004)
        );
      } else {
        note(240, 0.20, 'triangle', 0.15, sfxGain, 0, 110, 0.004);
        note(180, 0.24, 'square', 0.05, sfxGain, 0.05, 88, 0.004);
      }
    },
    discard: () => {
      tickTransient(1400, 0.055, 0);
      note(420, 0.075, 'triangle', 0.06, sfxGain, 0, 180, 0.003);
    },
    interestTick: (step = 0) => {
      const f = 987.77 + Math.min(8, step) * 95;
      tickTransient(3200, 0.04, 0);
      note(f, 0.09, 'sine', 0.11, sfxGain, 0, f * 1.12, 0.003);
    },
    bullTick: (streak = 0, big = false, combo = false) => {
      const f = BULL_SCALE[Math.min(BULL_SCALE.length - 1, Math.max(0, streak))];
      // Crisp transient + bright pixel pop (Balatro card slam feel)
      tickTransient(big ? 2800 : 2100, big ? 0.09 : 0.055, 0);
      note(f, big ? 0.16 : 0.105, 'triangle', big ? 0.21 : 0.16, sfxGain, 0, f * 1.03, 0.003);
      note(f * 0.5, 0.07, 'square', 0.042, sfxGain, 0, null, 0.002);
      if (big) {
        note(f * 1.5, 0.20, 'sine', 0.15, sfxGain, 0.032, null, 0.004);
        note(145, 0.12, 'sine', 0.17, sfxGain, 0, 58, 0.003);
      }
      if (combo) {
        note(f * 2, 0.11, 'sine', 0.095, sfxGain, 0.025, null, 0.003);
      }
    },
    bearTick: (streak = 0, big = false) => {
      const base = Math.max(115, 250 - streak * 13);
      tickTransient(big ? 1100 : 950, big ? 0.09 : 0.05, 0);
      note(base, big ? 0.20 : 0.12, 'triangle', big ? 0.21 : 0.15, sfxGain, 0, base * 0.66, 0.003);
      note(base * 0.5, big ? 0.16 : 0.08, 'square', big ? 0.055 : 0.035, sfxGain, 0, base * 0.38, 0.002);
      if (big) {
        note(98, 0.18, 'sine', 0.18, sfxGain, 0.015, 48, 0.003);
      }
    },
    flatTick: () => {
      tickTransient(1500, 0.035, 0);
      note(340, 0.055, 'triangle', 0.075, sfxGain, 0, null, 0.003);
    },
    combo: () => {
      tickTransient(3200, 0.08, 0);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        note(f, 0.15, 'triangle', 0.14, sfxGain, i * 0.038, null, 0.003)
      );
    },
    token: () => {
      tickTransient(3400, 0.05, 0);
      note(987.77, 0.08, 'sine', 0.13, sfxGain, 0, null, 0.003);
      note(1318.51, 0.12, 'triangle', 0.12, sfxGain, 0.042, null, 0.003);
    },
    pill: () => note(580, 0.13, 'sine', 0.14, sfxGain, 0, 920, 0.004),
    win: () => {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => note(f, 0.22, 'triangle', 0.16, sfxGain, i * 0.08, null, 0.004));
    },
    lose: () => {
      [293.66, 261.63, 220.00, 174.61].forEach((f, i) => note(f, 0.26, 'triangle', 0.13, sfxGain, i * 0.11, null, 0.005));
    },
  };

  return { unlock, startBgm, stopBgm, setIntense, setScene, syncPrefs, applyVolumes, sfx };
}
