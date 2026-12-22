// Warm Lo-Fi Wall Street Synth BGM & Dynamic Trading SFX Engine
// Uses lowpass filter + master DynamicsCompressor so it NEVER clips or sounds harsh on phones.

export function createTradingAudio(getPrefs) {
  let ctx = null;
  let master = null;
  let comp = null;
  let bgmFilter = null;
  let bgmGain = null;
  let sfxGain = null;
  let bgmTimer = null;
  let stepIdx = 0;
  let bgmRunning = false;
  let intenseMode = false;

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
    if (bgmGain) bgmGain.gain.setTargetAtTime(isMuted() || isBgmOff() ? 0 : bgmVol() * 0.42, now, 0.04);
    if (sfxGain) sfxGain.gain.setTargetAtTime(isMuted() ? 0 : sfxVol() * 0.55, now, 0.03);
    if (bgmFilter) bgmFilter.frequency.setTargetAtTime(intenseMode ? 1250 : 780, now, 0.12);
  }

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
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
    bgmFilter.frequency.value = 780;
    bgmFilter.Q.value = 0.7;

    bgmGain = ctx.createGain();
    bgmGain.gain.value = 0.2;
    bgmFilter.connect(bgmGain);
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
    if (c.state === 'suspended') c.resume().catch(() => {});
    applyVolumes();
    if (!isMuted() && !isBgmOff() && !bgmRunning) startBgm();
  }

  function note(freq, dur, type = 'sine', vol = 0.12, dest = sfxGain, delay = 0, slideTo = null) {
    if (isMuted()) return;
    const c = ensureCtx();
    if (!c || !dest) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function softHat(dur = 0.025, vol = 0.022) {
    if (isMuted() || isBgmOff()) return;
    const c = ensureCtx();
    if (!c || !bgmFilter) return;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 3400;
    hp.Q.value = 1.2;
    const g = c.createGain();
    const t0 = c.currentTime;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(bgmFilter);
    src.start(t0);
  }

  // Smooth lo-fi Wall Street lounge progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
  const BASS = [87.31, 0, 0, 87.31, 82.41, 0, 0, 82.41, 73.42, 0, 0, 73.42, 65.41, 0, 98.00, 0];
  const CHORDS = [
    [220.00, 261.63, 329.63], // Fmaj7 upper
    [196.00, 246.94, 293.66], // Em7 upper
    [174.61, 220.00, 261.63], // Dm7 upper
    [196.00, 246.94, 329.63], // Cmaj7 upper
  ];
  const MELODY = [523.25, 0, 440.00, 0, 392.00, 0, 329.63, 0, 392.00, 0, 440.00, 0, 523.25, 0, 587.33, 0];

  function bgmTick() {
    if (!bgmRunning || isMuted() || isBgmOff()) return;
    const s = stepIdx % 16;
    const b = BASS[s];
    // Warm sine/triangle bass (zero harsh sawtooth fuzz!)
    if (b > 0) {
      note(b, intenseMode ? 0.24 : 0.30, 'triangle', intenseMode ? 0.16 : 0.13, bgmFilter);
      note(b / 2, intenseMode ? 0.24 : 0.30, 'sine', 0.12, bgmFilter);
    }
    // Soft Rhodes-like chord pad on beats 0, 4, 8, 12
    if (s % 4 === 0) {
      const ch = CHORDS[Math.floor(s / 4) % 4];
      ch.forEach(f => note(f, 0.72, 'sine', 0.048, bgmFilter));
    }
    // Gentle soft brushed hi-hat
    if (s % 2 === 1) softHat(0.022, intenseMode ? 0.032 : 0.018);
    // Warm sub kick on 0 and 8
    if (s === 0 || s === 8) {
      note(110, 0.11, 'sine', 0.18, bgmFilter, 0, 48);
    }
    // Subtle plucked synth melody during live trading
    if (intenseMode && MELODY[s] > 0) {
      note(MELODY[s], 0.14, 'triangle', 0.055, bgmFilter);
    }
    stepIdx++;
    bgmTimer = setTimeout(bgmTick, intenseMode ? 175 : 240);
  }

  function startBgm() {
    if (bgmRunning) return;
    ensureCtx();
    applyVolumes();
    bgmRunning = true;
    clearTimeout(bgmTimer);
    bgmTick();
  }

  function stopBgm() {
    bgmRunning = false;
    clearTimeout(bgmTimer);
    bgmTimer = null;
  }

  function setIntense(on) {
    intenseMode = !!on;
    applyVolumes();
  }

  function syncPrefs() {
    applyVolumes();
    if (isMuted() || isBgmOff()) {
      stopBgm();
    } else if (ctx && ctx.state === 'running' && !bgmRunning) {
      startBgm();
    }
  }

  // Smooth ascending pentatonic scale for Balatro-style bull streaks
  const BULL_SCALE = [392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];

  const sfx = {
    click: () => note(520, 0.045, 'triangle', 0.10),
    bell: () => {
      note(880, 0.24, 'sine', 0.18, sfxGain, 0);
      note(1174.66, 0.28, 'sine', 0.14, sfxGain, 0.08);
    },
    bullTick: (streak = 0, big = false, combo = false) => {
      const f = BULL_SCALE[Math.min(BULL_SCALE.length - 1, Math.max(0, streak))];
      note(f, big ? 0.18 : 0.12, 'triangle', big ? 0.20 : 0.15);
      if (big) {
        note(f * 1.5, 0.22, 'sine', 0.15, sfxGain, 0.04);
        note(135, 0.13, 'sine', 0.16, sfxGain, 0, 62);
      }
      if (combo) {
        note(f * 2, 0.14, 'sine', 0.10, sfxGain, 0.04);
      }
    },
    bearTick: (streak = 0, big = false) => {
      const base = Math.max(120, 230 - streak * 12);
      note(base, big ? 0.22 : 0.14, 'triangle', big ? 0.20 : 0.14, sfxGain, 0, base * 0.72);
      if (big) {
        note(96, 0.20, 'sine', 0.16, sfxGain, 0.02, 50);
      }
    },
    flatTick: () => note(330, 0.06, 'sine', 0.07),
    combo: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, 0.14, 'triangle', 0.14, sfxGain, i * 0.055));
    },
    token: () => {
      note(880, 0.09, 'sine', 0.14, sfxGain, 0);
      note(1174.66, 0.12, 'sine', 0.12, sfxGain, 0.05);
    },
    pill: () => note(580, 0.13, 'sine', 0.14, sfxGain, 0, 920),
    win: () => {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => note(f, 0.22, 'triangle', 0.16, sfxGain, i * 0.08));
    },
    lose: () => {
      [293.66, 261.63, 220.00, 174.61].forEach((f, i) => note(f, 0.26, 'triangle', 0.13, sfxGain, i * 0.11));
    },
  };

  return { unlock, startBgm, stopBgm, setIntense, syncPrefs, applyVolumes, sfx };
}
