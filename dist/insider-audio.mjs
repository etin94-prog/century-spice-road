// Procedural Web Audio BGM & Dynamic Balatro-style Trading SFX Engine
// Zero external audio files — crisp retro Wall Street synth loop + dynamic resolution audio.

export function createTradingAudio(getPrefs) {
  let ctx = null;
  let master = null;
  let bgmGain = null;
  let sfxGain = null;
  let bgmTimer = null;
  let stepIdx = 0;
  let bgmRunning = false;
  let intenseMode = false;

  const isMuted = () => !!getPrefs?.()?.muted;
  const isBgmOff = () => !!getPrefs?.()?.bgmMuted;

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);

    bgmGain = ctx.createGain();
    bgmGain.gain.value = 0.16;
    bgmGain.connect(master);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.42;
    sfxGain.connect(master);
    return ctx;
  }

  function unlock() {
    const c = ensureCtx();
    if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    if (!isMuted() && !isBgmOff() && !bgmRunning) startBgm();
  }

  function note(freq, dur, type = 'triangle', vol = 0.14, dest = sfxGain, delay = 0, slideTo = null) {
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
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur = 0.04, vol = 0.06, cutoff = 4200, dest = bgmGain) {
    if (isMuted()) return;
    const c = ensureCtx();
    if (!c || !dest) return;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = cutoff;
    const g = c.createGain();
    const t0 = c.currentTime;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(t0);
  }

  // Upbeat Wall Street lounge-funk progression (Fm9 -> Bb13 -> EbMaj9 -> C7alt)
  const BASS = [87.31, 0, 87.31, 103.83, 116.54, 0, 116.54, 130.81, 77.78, 0, 77.78, 98.00, 65.41, 0, 98.00, 77.78];
  const CHORDS = [
    [261.63, 311.13, 392.00], // Fm9-ish
    [233.08, 349.23, 415.30], // Bb
    [233.08, 293.66, 392.00], // EbMaj
    [246.94, 311.13, 392.00], // C7
  ];
  const ARP = [523.25, 622.25, 698.46, 783.99, 698.46, 622.25, 523.25, 466.16];

  function bgmTick() {
    if (!bgmRunning || isMuted() || isBgmOff()) return;
    const s = stepIdx % 16;
    const b = BASS[s];
    if (b > 0) note(b, intenseMode ? 0.16 : 0.21, 'sawtooth', intenseMode ? 0.14 : 0.10, bgmGain);
    // Warm Rhodes chord on beats 0, 4, 8, 12
    if (s % 4 === 0) {
      const ch = CHORDS[Math.floor(s / 4) % 4];
      ch.forEach(f => note(f, 0.55, 'triangle', 0.055, bgmGain));
    }
    // Crisp hi-hat tick
    if (s % 2 === 1 || intenseMode) {
      noiseBurst(0.028, intenseMode ? 0.055 : 0.032, 5200, bgmGain);
    }
    // Kick thump on 0, 4, 8, 12
    if (s % 4 === 0) {
      note(125, 0.09, 'sine', 0.22, bgmGain, 0, 48);
    }
    // Shimmer arpeggio during live trading playback
    if (intenseMode && s % 2 === 0) {
      note(ARP[(stepIdx >> 1) % ARP.length], 0.12, 'square', 0.04, bgmGain);
    }
    stepIdx++;
    const bpmMs = intenseMode ? 145 : 210;
    bgmTimer = setTimeout(bgmTick, bpmMs);
  }

  function startBgm() {
    if (bgmRunning) return;
    ensureCtx();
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
  }

  function syncPrefs() {
    if (isMuted() || isBgmOff()) {
      stopBgm();
    } else if (ctx && ctx.state === 'running' && !bgmRunning) {
      startBgm();
    }
  }

  // Scale notes for ascending bull streaks (pentatonic C major feels great like Balatro)
  const BULL_SCALE = [392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];

  const sfx = {
    click: () => note(560, 0.045, 'square', 0.10),
    bell: () => {
      note(1046.5, 0.26, 'sine', 0.22, sfxGain, 0);
      note(1318.5, 0.30, 'sine', 0.18, sfxGain, 0.09);
    },
    bullTick: (streak = 0, big = false, combo = false) => {
      const f = BULL_SCALE[Math.min(BULL_SCALE.length - 1, Math.max(0, streak))];
      note(f, big ? 0.18 : 0.11, combo ? 'square' : 'triangle', big ? 0.24 : 0.18);
      if (big) {
        note(f * 1.5, 0.22, 'triangle', 0.18, sfxGain, 0.04);
        note(150, 0.14, 'sine', 0.20, sfxGain, 0, 68);
      }
      if (combo) {
        note(f * 2, 0.14, 'sine', 0.14, sfxGain, 0.05);
      }
    },
    bearTick: (streak = 0, big = false) => {
      const base = Math.max(110, 240 - streak * 14);
      note(base, big ? 0.22 : 0.13, 'sawtooth', big ? 0.22 : 0.16, sfxGain, 0, base * 0.72);
      if (big) {
        note(98, 0.22, 'square', 0.18, sfxGain, 0.02, 52);
      }
    },
    flatTick: () => note(330, 0.06, 'triangle', 0.09),
    combo: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, 0.14, 'triangle', 0.18, sfxGain, i * 0.055));
    },
    token: () => {
      note(880, 0.08, 'sine', 0.18, sfxGain, 0);
      note(1174.66, 0.12, 'sine', 0.16, sfxGain, 0.05);
    },
    pill: () => note(620, 0.12, 'sine', 0.18, sfxGain, 0, 980),
    win: () => {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => note(f, 0.22, 'triangle', 0.22, sfxGain, i * 0.08));
    },
    lose: () => {
      [293.66, 261.63, 220.00, 174.61].forEach((f, i) => note(f, 0.26, 'sawtooth', 0.16, sfxGain, i * 0.11));
    },
  };

  return { unlock, startBgm, stopBgm, setIntense, syncPrefs, sfx };
}
