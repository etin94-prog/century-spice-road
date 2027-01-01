'use strict';

const cardAudio = (() => {
  // A TV-mode phone (tv-pad-options.js) keeps its own levels, apart from the games played on that phone.
  const key = document.documentElement.dataset.audioKey || 'worldwide-card-audio-v1';
  window.deskVolume=()=>volume.effects/100;
  const volume = {music:22, effects:65, voice:85};
  let haptic = true;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const name of Object.keys(volume)) {
      if (Number.isFinite(saved?.[name])) volume[name] = Math.min(100, Math.max(0, saved[name]));
    }
    if (saved?.haptic === false) haptic = false;
  } catch {}
  function save() {
    try { localStorage.setItem(key, JSON.stringify({...volume, haptic})); } catch {}
  }
  const results = {win:[72,76,79], loss:[67,63,60], draw:[65,69,65]};
  const clips = {};
  let context, backgroundMusic, ready, voiceSource, resultId = 0;
  let buses;

  // ---- Voices -------------------------------------------------------------------------------
  // Every sound is a pure function (context, destination, time, opts): it only creates nodes on
  // the context it is given, so the same code plays live and renders in an OfflineAudioContext.
  const noises = new WeakMap();
  function noiseOf(ctx) {
    let buffer = noises.get(ctx);
    if (!buffer) {
      buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i=0; i<samples.length; i++) samples[i] = Math.random() * 2 - 1;
      noises.set(ctx, buffer);
    }
    return buffer;
  }
  function tone(ctx, bus, pitch, time, duration, level, type = 'sine') {
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    envelope.gain.setValueAtTime(.001, time);
    envelope.gain.linearRampToValueAtTime(level, time + .012);
    envelope.gain.exponentialRampToValueAtTime(.001, time + duration);
    oscillator.connect(envelope).connect(bus);
    oscillator.start(time);
    oscillator.stop(time + duration);
  }
  function paper(ctx, out, time, land) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const envelope = ctx.createGain();
    source.buffer = noiseOf(ctx);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(land ? 1750 : 3400, time);
    filter.frequency.exponentialRampToValueAtTime(land ? 660 : 1400, time + .055);
    envelope.gain.setValueAtTime(land ? .45 : .26, time);
    envelope.gain.exponentialRampToValueAtTime(.001, time + (land ? .065 : .105));
    source.connect(filter).connect(envelope).connect(out);
    source.start(time);
    source.stop(time + .12);
    if (land) tone(ctx, out, 43, time, .085, .22);
  }
  const hz = value => Math.min(18000, Math.max(20, value));
  // One strike of one recipe layer: source -> optional filter -> envelope.
  function strike(ctx, out, t, L, bend, slow, level) {
    const dur = (L.dur ?? .08) * slow;
    const attack = Math.min(L.a ?? .002, dur * .5);
    const hold = Math.min((L.hold || 0) * slow, dur - attack);
    const sweep = (L.sweep ?? L.dur ?? .08) * slow;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, t);
    envelope.gain.linearRampToValueAtTime(level, t + attack);
    if (hold > 0) envelope.gain.setValueAtTime(level, t + attack + hold);
    if (L.curve === 'lin') envelope.gain.linearRampToValueAtTime(0, t + dur);
    else envelope.gain.exponentialRampToValueAtTime(Math.max(level * .004, 1e-5), t + dur);
    let source;
    if (L.src === 'noise') {
      source = ctx.createBufferSource();
      source.buffer = noiseOf(ctx);
      source.loop = true;
      source.start(t, Math.random() * .8);
    } else {
      source = ctx.createOscillator();
      source.type = L.src || 'sine';
      source.frequency.setValueAtTime(hz(L.f * bend), t);
      if (L.to) source.frequency.exponentialRampToValueAtTime(hz(L.to * bend), t + sweep);
      if (L.vib) {
        const wobble = ctx.createOscillator(), depth = ctx.createGain();
        wobble.frequency.value = L.vib[0];
        depth.gain.value = L.vib[1] * bend;
        wobble.connect(depth).connect(source.frequency);
        wobble.start(t);
        wobble.stop(t + dur + .01);
      }
      source.start(t);
    }
    source.stop(t + dur + .01);
    let node = source;
    if (L.cut) {
      const filter = ctx.createBiquadFilter();
      filter.type = L.filter || (L.src === 'noise' ? 'bandpass' : 'lowpass');
      filter.Q.value = L.q ?? .9;
      filter.frequency.setValueAtTime(hz(L.cut * bend), t);
      if (L.cutTo) filter.frequency.exponentialRampToValueAtTime(hz(L.cutTo * bend), t + sweep);
      node.connect(filter);
      node = filter;
    }
    node.connect(envelope).connect(out);
  }
  function layer(ctx, out, t, L, o, trim) {
    const bend = 2 ** (o.pitch / 12), slow = 1 / o.rate;
    let at = t + (L.at || 0) * slow, gap = (L.gap || 0) * slow, level = (L.gain ?? .2) * trim;
    for (let i = 0, count = L.rep || 1; i < count; i++) {
      const shift = (L.rand ? 2 ** ((Math.random() * 2 - 1) * L.rand / 12) : 1) * 2 ** (i * (L.step || 0) / 12);
      strike(ctx, out, at, L, bend * shift, slow, level);
      at += gap * (1 + (Math.random() * 2 - 1) * (L.gapRand || 0));
      gap *= L.gapMul ?? 1;
      level *= L.fall ?? 1;
    }
  }
  function span(L) {
    let total = L.at || 0, gap = L.gap || 0;
    for (let i = 1; i < (L.rep || 1); i++) {
      total += gap * (1 + (L.gapRand || 0));
      gap *= L.gapMul ?? 1;
    }
    return total + (L.dur ?? .08);
  }
  const voices = Object.create(null);
  // Whatever a caller passes becomes plain finite numbers, so no option can make a node throw.
  const within = (value, low, high, fallback) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : fallback;
  function tidy(opts) {
    const o = typeof opts === 'number' ? {count: opts} : opts && typeof opts === 'object' ? opts : {};
    return {gain: within(o.gain, 0, 2, 1), pitch: within(o.pitch, -36, 36, 0), delay: within(o.delay, 0, 4, 0),
      pan: within(o.pan, -1, 1, 0), rate: within(o.rate, .25, 4, 1), count: within(o.count, 1, 4, 1) | 0,
      at: within(o.at, 0, Number.MAX_SAFE_INTEGER, 0)};
  }
  // opts.gain and opts.pan are applied here, so a voice called directly behaves like cue().
  function stage(ctx, out, o) {
    if (o.gain === 1 && !o.pan) return out;
    const level = ctx.createGain();
    level.gain.value = o.gain;
    if (o.pan && ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = o.pan;
      level.connect(panner).connect(out);
    } else level.connect(out);
    return level;
  }
  function define(name, recipe) {
    let play, len;
    if (typeof recipe === 'function') {
      play = recipe;
      len = recipe.len || 1;
    } else if (typeof recipe === 'string' || recipe?.use) {
      const base = voices[recipe.use || recipe];
      if (!base) return false;
      const shift = recipe.pitch || 0, speed = recipe.rate || 1, trim = recipe.gain ?? 1;
      play = (ctx, out, t, o) => base(ctx, out, t,
        {gain: trim, pitch: o.pitch + shift, rate: o.rate * speed});
      len = base.len / speed;
    } else {
      const layers = Array.isArray(recipe) ? recipe : recipe?.layers;
      if (!Array.isArray(layers) || !layers.length) return false;
      const trim = recipe.gain ?? 1;
      play = (ctx, out, t, o) => { for (const L of layers) layer(ctx, out, t, L, o, trim); };
      len = recipe.len || Math.max(...layers.map(span));
    }
    const voice = (ctx, out, t = ctx.currentTime, opts) => {
      const o = tidy(opts);
      play(ctx, stage(ctx, out, o), t, o);
    };
    voice.len = len;
    voices[name] = voice;
    return true;
  }
  const s = (f, dur, gain, more) => ({f, dur, gain, ...more});
  const n = (cut, dur, gain, more) => ({src:'noise', cut, dur, gain, ...more});
  const bounce = {rep:3, gap:.085, gapMul:.55, fall:.45};
  const tumble = {rep:3, gap:.1, gapMul:.6, fall:.5};
  const palette = {
    // interface
    tick: {gain:.8, layers:[s(1850,.028,.16,{to:1500}), n(4200,.006,.1,{q:.8})]},
    untick: {gain:.8, layers:[s(1250,.034,.14,{to:980})]},
    deny: {gain:.9, layers:[s(415,.075,.2,{src:'triangle',to:330,cut:1800}), s(830,.05,.05,{to:660}),
      s(330,.11,.2,{src:'triangle',to:247,cut:1600,at:.085}), s(660,.07,.05,{to:494,at:.085})]},
    confirm: {gain:1, layers:[s(880,.07,.13,{src:'triangle',cut:4000}), s(1318.5,.12,.14,{src:'triangle',cut:5000,at:.06})]},
    turn: {gain:.7, layers:[s(1318.5,.26,.1,{a:.008}), s(2637,.12,.024,{a:.008}), s(1975.5,.2,.035,{a:.01,at:.02})]},
    // wood
    knock: {gain:1, layers:[n(2600,.008,.16,{q:.7}), s(640,.06,.22,{to:600}), s(1210,.035,.1), s(1890,.02,.05)]},
    snap: {gain:1.1, layers:[n(3200,.006,.2), s(1480,.028,.2,{to:1320}), s(2450,.02,.1), s(820,.035,.1)]},
    thock: {gain:.8, layers:[n(1500,.014,.26,{filter:'lowpass'}), s(360,.1,.28,{to:300}), s(620,.07,.2,{to:560}), s(1100,.035,.1)]},
    // stone and glass
    stone: {gain:1, layers:[n(4200,.005,.2), s(2150,.03,.14), s(980,.045,.2,{to:930}), s(460,.05,.12)]},
    bead: {gain:1.1, layers:[n(6000,.004,.08,{filter:'highpass'}), s(3150,.05,.16), s(4720,.03,.08), s(1980,.02,.05)]},
    seed: {gain:1.1, layers:[n(1900,.012,.14,{q:1.2,rand:2}), s(720,.05,.2,{to:560,rand:1.5}), s(1400,.02,.05,{rand:2})]},
    // discs
    drop: {gain:1, layers:[n(2200,.008,.2,{q:.8,...bounce}), s(880,.045,.22,{to:800,...bounce}), s(1650,.02,.08,bounce)]},
    flip: {gain:1.4, layers:[n(2600,.035,.1,{cutTo:4200,a:.012,q:1.2}), s(1250,.03,.18,{to:1150,at:.035}), n(3000,.005,.12,{at:.035})]},
    glide: {gain:1.4, layers:[n(1400,.09,.07,{cutTo:2300,a:.03,q:1.5}), s(980,.03,.16,{at:.085}), n(2500,.006,.12,{at:.085})]},
    // dice
    shake: {gain:2.4, layers:[n(2600,.012,.16,{q:1.4,rep:7,gap:.05,gapRand:.5,rand:5}), s(1700,.012,.06,{rep:7,gap:.05,gapRand:.5,rand:6})]},
    die: {gain:1.3, layers:[n(2400,.008,.2,tumble), s(1350,.03,.16,{to:1200,...tumble}), s(620,.04,.1,tumble)]},
    // cards (deal and land are the original paper voices, defined below)
    flick: {gain:1.8, layers:[n(2200,.04,.2,{cutTo:3800,a:.008}), n(1800,.008,.12,{at:.036})]},
    slap: {gain:1.1, layers:[n(2200,.03,.3,{filter:'lowpass'}), s(410,.05,.16,{to:330}), n(3800,.006,.12)]},
    riffle: {gain:2.4, layers:[n(2800,.01,.14,{q:1.2,rep:14,gap:.022,gapRand:.3,rand:3}), n(1500,.3,.03,{a:.05,q:.6})]},
    slide: {gain:2.2, layers:[n(2000,.12,.12,{cutTo:1200,a:.03})]},
    // tiles
    clack: {gain:1.1, layers:[n(4000,.005,.22,{filter:'highpass'}), s(1720,.028,.2), s(2680,.016,.1), s(1060,.04,.12)]},
    pair: {gain:1, layers:[n(4000,.005,.2,{filter:'highpass',rep:2,gap:.07}), s(1720,.028,.18,{rep:2,gap:.07,step:2}),
      s(1060,.04,.1,{rep:2,gap:.07,step:2}), s(1400,.1,.09,{to:2100,at:.13})]},
    // chips and coins (chip is the original voice, defined below)
    coins: {gain:1.5, layers:[n(5200,.004,.1,{filter:'highpass',rep:3,gap:.055}), s(3100,.05,.1,{rep:3,gap:.055,rand:1.5,fall:.8}),
      s(4380,.035,.06,{rep:3,gap:.055,rand:1.5,fall:.8})]},
    // reward
    chime: {gain:.85, layers:[s(1568,.3,.14,{a:.004}), s(3136,.16,.05), s(4704,.08,.02)]},
    spark: {gain:1, layers:[s(1760,.1,.13,{to:2093,sweep:.03}), s(3520,.05,.04), n(6000,.02,.03,{filter:'highpass'})]},
    crown: {gain:1, layers:[s(784,.2,.11), s(987.8,.2,.11,{at:.07}), s(1174.7,.2,.11,{at:.14}), s(1568,.34,.13,{at:.21}),
      s(3136,.3,.04,{at:.21}), n(6000,.12,.02,{filter:'highpass',at:.21,a:.02})]},
    line: {gain:1, layers:[n(1500,.16,.07,{cutTo:5000,a:.05,q:1.5}), s(1046.5,.2,.1,{at:.05}), s(1318.5,.2,.1,{at:.05}),
      s(1568,.28,.12,{at:.13}), s(2093,.2,.05,{at:.13})]},
    // alert
    check: {gain:1.1, layers:[s(987.8,.1,.13,{src:'triangle',cut:3200}), s(784,.17,.13,{src:'triangle',cut:3200,at:.11})]},
    bell: {gain:.85, layers:[n(3000,.004,.06), s(1046.5,.7,.13), s(2093,.4,.06), s(2890,.28,.04), s(4400,.15,.02)]},
    whistle: {gain:.9, layers:[s(2400,.32,.11,{a:.012,hold:.22,vib:[38,170]}), n(2400,.32,.04,{a:.012,hold:.22,q:3})]},
    buzzer: {gain:.9, layers:[s(293.7,.42,.13,{src:'sawtooth',cut:1700,a:.01,hold:.3}), s(349.2,.42,.1,{src:'sawtooth',cut:1700,a:.01,hold:.3})]},
    beep: {gain:.7, layers:[s(880,.09,.13,{a:.004,hold:.05,curve:'lin'})]},
    go: {gain:.7, layers:[s(1318.5,.24,.14,{a:.004,hold:.1}), s(2637,.14,.03)]},
    miss: {gain:1.1, layers:[s(523.3,.12,.12,{src:'triangle',cut:2400}), s(392,.2,.12,{src:'triangle',cut:2000,at:.11})]},
    // physical play
    cue: {gain:1.3, layers:[n(3200,.005,.24,{q:.8}), s(1900,.022,.16,{to:1500}), s(760,.035,.12)]},
    ball: {gain:1.3, layers:[n(5000,.004,.16,{filter:'highpass'}), s(3700,.014,.18), s(2450,.022,.14)]},
    cushion: {gain:.9, layers:[n(900,.035,.3,{filter:'lowpass'}), s(330,.09,.22,{to:240}), s(540,.05,.18,{to:440})]},
    pocket: {gain:.9, layers:[n(900,.03,.2,{filter:'lowpass'}), s(360,.1,.24,{to:230}),
      s(700,.03,.1,{at:.09,rep:3,gap:.06,gapMul:.7,fall:.6,rand:2}), n(1800,.008,.08,{at:.09,rep:3,gap:.06,gapMul:.7,fall:.6})]},
    roll: {gain:1.7, layers:[n(480,.4,.2,{cutTo:380,a:.06,q:.8}), n(900,.4,.05,{a:.06,q:1}), n(1200,.01,.03,{rep:8,gap:.045,gapRand:.4})]},
    pins: {gain:1.3, layers:[n(1800,.3,.16,{cutTo:900,a:.004,q:.5}), s(900,.045,.16,{rep:8,gap:.035,gapRand:.7,rand:9,fall:.88}),
      s(1500,.03,.1,{rep:7,gap:.04,gapRand:.7,rand:9,fall:.88}), n(3000,.008,.12,{rep:8,gap:.036,gapRand:.6,fall:.85})]},
    dart: {gain:.9, layers:[n(1500,.012,.22,{q:.8}), s(430,.06,.24,{to:300}), s(900,.025,.1)]},
    ice: {gain:1.7, layers:[n(3000,.5,.07,{cutTo:2000,a:.12,q:2.2}), n(1200,.5,.04,{a:.12,q:.8})]},
    sweep: {gain:2.2, layers:[n(2600,.07,.1,{a:.02,q:1.2,rep:2,gap:.09})]},
    rock: {gain:.9, layers:[n(2200,.008,.24,{q:.7}), s(1260,.04,.18), s(770,.06,.2,{to:720}), s(390,.06,.1)]},
    splash: {gain:1.2, layers:[n(700,.3,.2,{cutTo:2000,sweep:.08,a:.01,q:.7}), n(2200,.22,.07,{a:.03,q:.6}),
      s(520,.05,.06,{to:1100,at:.06,rep:3,gap:.06,rand:5})]},
    plop: {gain:1, layers:[s(380,.06,.2,{to:900,sweep:.05}), n(1600,.02,.05)]},
    reel: {gain:1.6, layers:[n(3800,.004,.16,{q:1.5}), s(2600,.012,.1), s(1500,.012,.06)]},
    pop: {gain:1.2, layers:[s(520,.04,.2,{to:1500,sweep:.03}), n(2500,.01,.12)]},
    shot: {gain:1.3, layers:[n(4500,.006,.14,{filter:'highpass'}), n(1900,.07,.26,{cutTo:600,q:.7}), s(900,.05,.14,{to:300})]},
    boom: {gain:.9, layers:[n(1400,.36,.3,{filter:'lowpass',cutTo:300,a:.004}), s(460,.2,.16,{to:180}), n(2600,.05,.1)]},
    splat: {gain:1.4, layers:[n(1300,.1,.24,{cutTo:480,q:1.4}), s(700,.07,.12,{to:280}), n(3200,.03,.06,{filter:'highpass',at:.01})]},
    punch: {gain:.85, layers:[n(1400,.04,.34,{filter:'lowpass'}), s(320,.09,.22,{to:200}), s(640,.045,.18,{to:420})]},
    block: {gain:1, layers:[n(800,.03,.24,{q:.8}), s(410,.055,.2,{to:330}), s(980,.02,.06)]},
    swoosh: {gain:1.9, layers:[n(900,.17,.16,{cutTo:3200,sweep:.1,a:.06,q:1.6})]},
    puck: {gain:1.3, layers:[n(3400,.005,.18), s(2100,.016,.16), s(1320,.028,.16), s(660,.03,.06)]},
    kick: {gain:.9, layers:[n(1100,.03,.22,{filter:'lowpass'}), s(340,.08,.2,{to:230}), s(680,.04,.16,{to:560})]},
    thud: {gain:1, layers:[n(900,.04,.24,{filter:'lowpass'}), s(340,.07,.16,{to:250}), s(680,.035,.16,{to:560})]},
    net: {gain:2, layers:[n(1800,.14,.12,{cutTo:1100,a:.02,q:.6})]},
    tink: {gain:1, layers:[s(2637,.18,.12), s(3951,.1,.05), s(5274,.05,.02)]},
    lock: {gain:1, layers:[n(2000,.008,.18), s(540,.05,.2,{to:480}), s(1100,.02,.08), s(1500,.012,.08,{at:.03})]},
    chip: {gain:1, layers:[n(3800,.009,.16),s(1450,.025,.19),s(2190,.035,.12,{at:.009}),s(730,.045,.1,{at:.021})]},
    silkFan: {gain:1, layers:[n(2900,.035,.19,{rep:2,gap:.035}),s(720,.065,.16),s(1380,.045,.08,{at:.04})]},
    bamboo: {gain:1, layers:[s(650,.095,.21),n(3100,.012,.13),s(1275,.065,.13,{at:.022})]},
    chipStack: {gain:1, layers:[s(1350,.04,.18,{rep:3,gap:.038}),n(4000,.013,.14,{rep:3,gap:.038}),s(2100,.05,.11,{at:.088})]},
    peg: {gain:1.2, layers:[n(3000,.005,.14), s(1500,.02,.14), s(820,.035,.14,{to:760})]},
    engine: {gain:1.1, layers:[s(190,.16,.14,{src:'sawtooth',to:340,sweep:.09,cut:2200,a:.01}), s(380,.16,.05,{src:'square',to:680,sweep:.09,cut:1800,a:.01})]},
    cheer: {gain:1.3, layers:[n(1500,.75,.12,{a:.14,hold:.1,q:.5}), n(2500,.7,.06,{a:.2,q:.8}), n(800,.7,.05,{a:.12,q:.7})]},
  };
  for (const [name, recipe] of Object.entries(palette)) define(name, recipe);
  // The original voices, kept as they were for the card tables and the sports tables.
  const legacy = {
    deal: [(ctx, out, t) => paper(ctx, out, t, false), .11],
    land: [(ctx, out, t) => paper(ctx, out, t, true), .09],

  };
  // A short friction transient, material resonance, and a softer secondary contact.
  // The very short envelopes keep ball trajectories and fast rallies readable.
  const sportsImpacts={
    racket:{layers:[n(3400,.013,.22),s(510,.052,.21,{to:390}),s(1030,.035,.13)]},
    bounce:{layers:[n(1700,.01,.14),s(340,.068,.22,{to:150}),s(780,.027,.12)]},
    bat:{layers:[n(4600,.009,.24),s(680,.07,.24,{to:520}),s(1320,.04,.14),n(1900,.014,.09,{at:.019})]},
    putt:{layers:[n(2500,.007,.13),s(1200,.043,.22),s(1920,.027,.09)]},
    iron:{layers:[n(4800,.022,.21),s(1970,.075,.20,{to:1760}),s(2970,.04,.11),n(1500,.036,.1,{at:.02})]},
    cup:{layers:[s(860,.049,.20),n(2700,.012,.15),s(1150,.067,.16,{at:.044}),s(590,.08,.12,{at:.093})]}
  };
  for(const [name,recipe] of Object.entries(sportsImpacts))define(name,recipe);
  for (const [name, [play, len]] of Object.entries(legacy)) define(name, Object.assign(play, {len}));

  // ---- Mixing -------------------------------------------------------------------------------
  // Effects pass a soft limiter: level is untouched up to 0.6 and bends toward 0.85 above it, so
  // stacked cues never clip and a single cue keeps its own level. It is a static curve, with no
  // attack or release to pump, and it behaves the same live and in an offline render.
  const ceiling = new Float32Array(2049);
  for (let i = 0; i < ceiling.length; i++) {
    const x = i / 1024 - 1, size = Math.abs(x);
    ceiling[i] = Math.sign(x) * (size <= .6 ? size : .6 + .28 * Math.tanh((size - .6) / .28));
  }
  function limiter(ctx, out) {
    const clip = ctx.createWaveShaper();
    clip.curve = ceiling;
    clip.connect(out);
    return clip;
  }
  function mix() {
    if (!context) return;
    for (const name of Object.keys(volume)) {
      buses[name].gain.setTargetAtTime(volume[name]/100, context.currentTime, .02);
    }
  }
  function voiceClip(path) {
    if (!clips[path]) {
      clips[path] = fetch(path).then(response => {
        if (!response.ok) throw Error('Voice clip unavailable');
        return response.arrayBuffer();
      }).then(bytes => context.decodeAudioData(bytes)).catch(() => {
        delete clips[path];
        return null;
      });
    }
    return clips[path];
  }

  async function loadVoice(result) {
    const { table, dealerVoice } = document.documentElement.dataset;
    if (table === 'blackjack' && ['casino', 'anime', 'male'].includes(dealerVoice)) {
      const suffix = result === 'win' ? '' : '-' + result;
      const clip = await voiceClip('audio/blackjack-dealer-' + dealerVoice + suffix + '.mp3');
      if (clip) return clip;
    }
    return voiceClip('audio/card-' + result + '.mp3');
  }
  // Cues asked for before the context runs (a first tap, or a press that comes before its
  // pointerup) wait here briefly and play as soon as the gesture has unlocked audio.
  let waiting = [];
  function flush() {
    if (context?.state !== 'running' || document.hidden || !waiting.length) return;
    const now = performance.now(), list = waiting;
    waiting = [];
    for (const item of list) if (now - item.at < 700) item.play();
  }
  // Opening the sound device holds the page still for a tenth of a second or more. A phone at a TV table does it
  // while nothing moves yet (tv-pad.js); the first touch then only has to resume the context.
  function openDevice() {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) return false;
    if (!context) {
      context = new AudioEngine();
      const master = limiter(context, context.destination);
      let effectsOut=master;
      if(typeof worldwideMusic!=='undefined'&&worldwideMusic){
        // The same move on wood, felt, or an outdoor field has a different body and reflection.
        const game=worldwideMusic.id;
        const felt=(game>=19&&game<=30)||game>=50;
        const field=game>=31&&game<=46;
        const surface=context.createBiquadFilter();surface.type='peaking';
        surface.frequency.value=felt?1800:field?960:740;surface.Q.value=.75;
        surface.gain.value=felt?-2.4:field?1.3:2.1;surface.connect(master);
        const reflection=context.createDelay(),returnGain=context.createGain();
        reflection.delayTime.value=field?.072:felt?.021:.036;
        returnGain.gain.value=field?.067:felt?.038:.092;
        surface.connect(reflection).connect(returnGain).connect(master);effectsOut=surface;
      }
      buses = Object.fromEntries(Object.keys(volume).map(name => {
        const bus = context.createGain();
        bus.gain.value = volume[name]/100;
        bus.connect(name === 'effects' ? effectsOut : context.destination);
        return [name, bus];
      }));
      backgroundMusic = gameBgm.connect(context, buses.music);
      context.onstatechange = flush;
      if (volume.voice) Object.keys(results).forEach(loadVoice);
    }
    return true;
  }
  function unlock(event) {
    if (!event.isTrusted || document.hidden || !openDevice()) return;
    backgroundMusic.setEnabled(volume.music > 0);
    if (context.state === 'running') return flush();
    if (ready) return;
    ready = context.resume().catch(() => {}).finally(() => { ready = null; flush(); });
  }
  // opts.at asks for a sound at a moment of the page's clock (performance.now), for sounds that belong to a motion.
  // The two clocks drift apart and the output runs late; the browser knows by how much.
  function clockOf(at) {
    const now = performance.now(), out = context.getOutputTimestamp?.();
    return out?.performanceTime > 0 && Math.abs(now - out.performanceTime) < 300
      ? out.contextTime + (at - out.performanceTime) / 1000
      : context.currentTime + (at - now) / 1000;
  }
  function whenReady(play) {
    if (document.hidden) return;
    if (context?.state === 'running') return play();
    waiting.push({play, at: performance.now()});
    if (waiting.length > 48) waiting.shift();
  }

  // ---- Cues ---------------------------------------------------------------------------------
  const log = [];
  const recent = new Map();
  let sounding = [], asked = 0;
  function note(kind, gain) {
    const entry = {kind, t: performance.now(), gain, played: false};
    asked++;
    if (log.push(entry) > 200) log.shift();
    return entry;
  }
  function cue(kind, opts) {
    const o = tidy(opts);
    const known = typeof kind === 'string' && kind in voices;
    const entry = note(String(kind), o.gain);
    if (!known) entry.unknown = true;
    if (!volume.effects || !o.gain) return false;
    const due = (o.at || entry.t) + o.delay * 1000, id = kind + '|' + o.pitch;
    if (Math.abs(due - recent.get(id)) < 25) return false;
    recent.set(id, due);
    if (recent.size > 400) recent.clear();
    whenReady(() => {
      // An unknown kind still answers, with a quiet tick.
      const voice = voices[known ? kind : 'tick'];
      // Too late to belong to what is seen: better not heard at all.
      if (o.at && performance.now() - due > 120) return;
      const start = o.at ? Math.max(context.currentTime + .004, clockOf(due)) : context.currentTime + .008 + o.delay;
      sounding = sounding.filter(span => span[1] > context.currentTime);
      const active = sounding.filter(span => span[0] <= start && span[1] > start);
      if (active.length >= 12) return;
      const tactile = /^(seat|settle|pickup|travel|skid|contact|return)-/.test(kind);
      const voicesAtHit = tactile ? active.filter(span => span[2]).length : 0;
      // Keep the first attack clear and attenuate overlapping tails, never the melody.
      const factor = 1 / Math.sqrt(1 + .52 * voicesAtHit);
      const play = {...o, gain: o.gain * (known ? 1 : .6) * factor};
      if (tactile) entry.mixGain = play.gain;
      try {
        for (let i = 0; i < o.count; i++) voice(context, buses.effects, start + i*.054, play);
      } catch { return; }
      sounding.push([start, start + voice.len / o.rate + (o.count - 1)*.054, tactile]);
      entry.played = true;
    });
    return true;
  }
  function seq(kind, count, opts) {
    const o = opts && typeof opts === 'object' ? opts : {}, base = tidy(o);
    const total = within(count, 0, 24, 0) | 0, step = within(o.step, .03, 1, .06);
    const rise = within(o.rise, -12, 12, 0), fall = within(o.fall, .5, 1, 1);
    for (let i = 0; i < total; i++) {
      cue(kind, {gain: base.gain * fall ** i, pitch: base.pitch + i * rise, delay: base.delay + i * step,
        pan: base.pan, rate: base.rate});
    }
  }
  // Offline render through the same limiter, for tests: resolves to mono samples at 44.1 kHz.
  // kind may be a list of [kind, opts] pairs to render a stack.
  function render(kind, opts = {}) {
    const list = Array.isArray(kind) ? kind : [[kind, opts]];
    const rate = 44100, lead = .01;
    const length = Math.max(...list.map(([name, o]) => (voices[name]?.len || .1) / tidy(o).rate + tidy(o).delay));
    const offline = new OfflineAudioContext(1, Math.ceil((lead + length + .2) * rate), rate);
    const out = opts.dry ? offline.destination : limiter(offline, offline.destination);
    for (const [name, o] of list) voices[name]?.(offline, out, lead + tidy(o).delay, o);
    return offline.startRendering().then(buffer => buffer.getChannelData(0));
  }
  function stopVoice() {
    if (voiceSource) voiceSource.stop();
    voiceSource = null;
    resultId++;
  }
  function result(outcome) {
    stopVoice();
    const id = resultId;
    const entry = note('result:' + outcome, 1);
    whenReady(() => {
      if (id !== resultId) return;
      const now = context.currentTime;
      if (volume.effects) {
        results[outcome].forEach((pitch,i) => {
          tone(context, buses.effects, pitch, now + .24 + i*.095, .21, .15, 'triangle');
        });
        entry.played = true;
      }
      if (!volume.voice) return;
      loadVoice(outcome).then(buffer => {
        if (!buffer || id !== resultId || document.hidden || !volume.voice || context.state !== 'running') return;
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(buses.voice);
        voiceSource = source;
        source.onended = () => { if (voiceSource === source) voiceSource = null; };
        source.start(Math.max(context.currentTime, now + .57));
      });
    });
  }

  // ---- Haptics ------------------------------------------------------------------------------
  const pulses = {tap:8, commit:14, heavy:26, capture:[14,30,24], refuse:[10,50,10], win:[16,60,16,60,40], lose:[50,80,30]};
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const buzzLog = [];
  let touched = false, lastBuzz = 0;
  document.addEventListener('pointerdown', event => {
    if (event.isTrusted && event.pointerType === 'touch') touched = true;
  }, {capture:true, passive:true});
  function buzz(name) {
    const pattern = Object.hasOwn(pulses, name) ? pulses[name] : null;
    const now = performance.now();
    const fired = !!pattern && haptic && touched && !calm.matches && now - lastBuzz > 40 &&
      typeof navigator.vibrate === 'function';
    if (buzzLog.push({name: String(name), t: now, fired}) > 60) buzzLog.shift();
    if (!fired) return false;
    lastBuzz = now;
    try { navigator.vibrate(pattern); } catch {}
    return true;
  }

  const settings = document.getElementById('cardAudioSettings');
  const panel = document.getElementById('cardAudioDialog');
  settings.onclick = () => panel.showModal();
  panel.addEventListener('input', event => {
    const name = event.target.name;
    if (name === 'haptic') {
      haptic = event.target.checked;
      save();
      buzz('commit');
      return;
    }
    if (!Object.hasOwn(volume,name)) return;
    volume[name] = Number(event.target.value);
    panel.querySelector('#card-' + name + '-value').value = volume[name] + '%';
    if (!volume.voice) stopVoice();
    save();
    mix();
    if (name === 'music') backgroundMusic?.setEnabled(volume.music > 0);
  });
  // Let the player hear the level they just set.
  panel.addEventListener('change', event => {
    if (event.target.name === 'effects') cue('knock');
  });
  for (const name of Object.keys(volume)) {
    panel.querySelector('[name="' + name + '"]').value = volume[name];
    panel.querySelector('#card-' + name + '-value').value = volume[name] + '%';
  }
  const hapticBox = panel.querySelector('[name="haptic"]');
  if (hapticBox) {
    hapticBox.checked = haptic;
    if (typeof navigator.vibrate !== 'function') hapticBox.closest('label').hidden = true;
  }
  panel.querySelector('[data-audio-preview]').onclick = () => result('win');
  document.addEventListener('pointerup', unlock, true);
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('click', unlock, true);
  document.addEventListener('visibilitychange', () => {
    if (!context) return;
    if (document.hidden) {
      stopVoice();
      context.suspend().catch(() => {});
    } else {
      context.resume().catch(() => {});
    }
  });
  return {
    cue, seq, define, result, stopVoice, buzz, render, log, buzzLog, voices, warm: openDevice,
    get kinds() { return Object.keys(voices); },
    get count() { return asked; },
    get haptics() { return haptic; },
  };
})();
