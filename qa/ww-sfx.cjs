// Game-feel foundation of the world tables: the sound palette (rendered offline), the cue log,
// the automatic sounds and haptics of ui.button, refusals, one-shot motion and reduced motion.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.GAME_URL || 'http://127.0.0.1:8088/';
const phone = { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, locale: 'ko-KR' };
// The original voices of the card tables keep their sound, bass and all.
const legacy = ['deal', 'land', 'chip', 'racket', 'bounce', 'bat', 'putt', 'iron', 'cup'];
const motions = ['land', 'pop', 'flip', 'slide', 'shake', 'bump', 'reveal'];

// A tiny table served in place of ww-puzzles.js, so the runtime is checked against known rules
// whatever the real modules map their sounds to.
const probe = `
import { register } from './ww-core.js';
register(48, 'probe', (ui) => {
  const cells = Array(12).fill(0);
  let picked = null, replies = 0, taps = 0;
  window.probeUi = ui;
  return () => {
    const grid = ui.grid(4, 'board-grid probe-grid');
    cells.forEach((v, i) => {
      const open = !v && (ui.turn !== 0 || picked !== null);
      ui.button(grid, v ? (v === 1 ? '●' : '○') : '', open ? () => {
        cells[i] = ui.turn === 0 ? 1 : 2;
        if (ui.turn === 0) { picked = null; replies = window.probeReplies || 1; ui.hold(window.probeHold); ui.paint(1); }
        else ui.paint(--replies > 0 ? 1 : 0);
      } : null, 'cell ' + (v ? 'occupied tone' + v : 'empty') + (open && ui.turn === 0 ? ' target' : ''), Math.random());
    });
    if (ui.turn !== 0) return;
    const row = ui.row();
    for (const k of [0, 1]) ui.button(row, 'T' + k, () => { picked = picked === k ? null : k; ui.paint(); },
      'token' + (picked === k ? ' selected' : '')).id = 'token' + k;
    ui.button(row, 'own', () => { taps++; ui.score('taps ' + taps); ui.paint(); }, 'counter n' + taps).dataset.sfx = 'coins';
    ui.button(row, 'said', () => { taps++; ui.sfx('chime'); ui.paint(); }, 'said n' + taps);
    ui.button(row, 'mute', () => { taps++; ui.sfx(null); ui.buzz(null); ui.paint(); }, 'mute n' + taps);
    const nope = ui.button(row, 'nope', () => ui.reject('지금은 안 돼요.', nope), 'nope');
    ui.button(row, 'win', () => ui.victor(0), 'win');
    ui.why(ui.button(row, 'wall', null, 'wall'), '벽은 움직일 수 없어요.');
  };
}, { move: 'stone' });
`;
// The same for the canvas tables, served in place of ww-precision.js.
const arenaProbe = `
import { sport, W, H } from './ww-studio.js';
sport(32, 'probe', (A) => {
  window.probeA = A;
  window.probeSteps = 0;
  A.button('loud', () => A.sfx('pins'));
  A.button('plain', () => {});
  return {
    tap(p) { if (p.x > W / 2) A.sfx('cue', { gain: 0.5 }); },
    step() { window.probeSteps++; },
    draw(g) { g.fillStyle = '#204030'; g.fillRect(0, 0, W, H); },
  };
});
`;

async function open(browser, id, { probe: probed, ...options } = {}) {
  const context = await browser.newContext({ ...phone, ...options });
  await context.addInitScript(() => {
    window.pulses = [];
    navigator.vibrate = (pattern) => { window.pulses.push(pattern); return true; };
    // Short-lived classes (fx-land, refused, fx-reveal) come off on a timer that a loaded CPU may
    // reach before the test looks. Record each element as the class goes on, with its animation,
    // one batch per task: batch 0 is what the next action did.
    window.watchClass = (name) => {
      const batches = [];
      new MutationObserver((records) => {
        const hits = new Set();
        for (const r of records) {
          if (r.type === 'attributes' && r.target.classList.contains(name)) hits.add(r.target);
          for (const node of r.addedNodes || []) if (node.classList?.contains(name)) hits.add(node);
        }
        if (hits.size) batches.push([...hits].map((el) => ({
          id: el.id, cls: el.className, hidden: el.hidden,
          index: [...document.querySelectorAll('.probe-grid .cell')].indexOf(el),
          name: getComputedStyle(el).animationName, before: getComputedStyle(el, '::before').animationName,
        })));
      }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
      return batches;
    };
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  if (probed) await page.route('**/ww-puzzles.js', (route) => route.fulfill({ contentType: 'text/javascript', body: probe }));
  if (probed) await page.route('**/ww-precision.js', (route) => route.fulfill({ contentType: 'text/javascript', body: arenaProbe }));
  await page.goto(base + 'world-table.html?game=' + id);
  await page.waitForFunction(() => document.readyState === 'complete' && typeof cardAudio !== 'undefined' && document.querySelector('#surface > *'),
    null, { timeout: 30000 });
  return { context, page, errors };
}
// Cue kinds logged since the mark, as [kind, gain] pairs.
const since = (page, mark) => page.evaluate((mark) => cardAudio.log.slice(mark).map((e) => [e.kind, e.gain]), mark);
const logged = (page) => page.evaluate(() => cardAudio.log.length);
const settle = (page, ms = 120) => page.waitForTimeout(ms);
// The first batch of elements that took the class since watch(page, name) was called.
const watch = (page, name) => page.evaluate((name) => { window.watched = window.watchClass(name); }, name);
const watched = async (page) => {
  await page.waitForFunction(() => window.watched.length > 0, null, { timeout: 15000 });
  return page.evaluate(() => window.watched[0]);
};
// The first element that took the class, by '#id' or '.class', waiting for it.
const watchedFor = async (page, key) => {
  const found = (key) => window.watched.flat().find((x) => (key[0] === '#' ? x.id === key.slice(1) : x.cls.split(' ').includes(key.slice(1))));
  await page.waitForFunction(found, key, { timeout: 15000 });
  return page.evaluate(found, key);
};

async function palette(browser) {
  const { context, page, errors } = await open(browser, 16);
  const rows = await page.evaluate(async () => {
    function spectrum(samples) {
      const N = 32768, re = new Float64Array(N), im = new Float64Array(N);
      for (let i = 0; i < Math.min(N, samples.length); i++) re[i] = samples[i];
      for (let i = 1, j = 0; i < N; i++) {
        let bit = N >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
      }
      for (let len = 2; len <= N; len <<= 1) {
        const step = -2 * Math.PI / len;
        for (let i = 0; i < N; i += len) for (let k = 0; k < len / 2; k++) {
          const c = Math.cos(step * k), s = Math.sin(step * k), a = i + k, b = a + len / 2;
          const xr = re[b] * c - im[b] * s, xi = re[b] * s + im[b] * c;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        }
      }
      let mid = 0, total = 0, centre = 0;
      for (let k = 1; k < N / 2; k++) {
        const f = k * 44100 / N, p = re[k] * re[k] + im[k] * im[k];
        total += p; centre += p * f;
        if (f >= 300 && f <= 5000) mid += p;
      }
      return { mid: mid / total, centre: centre / total };
    }
    function measure(samples, len) {
      let peak = 0, bad = 0, tail = 0, loud = 0, sum = 0, last = 0;
      const window = 2205, after = Math.floor((0.01 + len + 0.04) * 44100);
      for (let i = 0; i < samples.length; i++) {
        const v = Math.abs(samples[i]);
        if (!(v >= 0) || v === Infinity) bad++;
        if (v > peak) peak = v;
        if (i >= after && v > tail) tail = v;
        if (v > 0.002) last = i;
        sum += v * v;
        if (i >= window) sum -= samples[i - window] * samples[i - window];
        if (sum > loud) loud = sum;
      }
      return { peak, bad, tail, loud: Math.sqrt(loud / window), end: last / 44100 - 0.01 };
    }
    const out = [];
    for (const kind of cardAudio.kinds) {
      const len = cardAudio.voices[kind].len, samples = await cardAudio.render(kind);
      out.push({ kind, len, ...measure(samples, len), ...spectrum(samples) });
    }
    // Twelve of the loudest cues at once, each at double gain, still stay under the ceiling.
    const stack = await cardAudio.render(['thock', 'clack', 'ball', 'pins', 'boom', 'punch', 'crown', 'bell', 'cheer', 'buzzer', 'stone', 'cue']
      .map((kind) => [kind, { gain: 2 }]));
    const extra = { stack: measure(stack, 0.8) };
    // Paired renders draw the same noise (noise layers start at a random offset), so a ratio
    // compares the option and nothing else.
    const same = async (kind, opts) => {
      const keep = Math.random;
      let seed = 4242;
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      try { return await cardAudio.render(kind, opts); } finally { Math.random = keep; }
    };
    const plain = measure(await same('knock'), 0.06), plainTone = spectrum(await same('knock'));
    extra.half = measure(await same('knock', { gain: 0.5 }), 0.06).peak / plain.peak;
    extra.up = spectrum(await same('knock', { pitch: 12 })).centre / plainTone.centre;
    extra.slow = measure(await same('drop', { rate: 0.5 }), 0.4).end / measure(await same('drop'), 0.2).end;
    // Recipes: layers of data, and an alias of an existing voice.
    extra.defined = [
      cardAudio.define('qa-bell', { gain: 0.9, layers: [{ f: 1200, dur: 0.2, gain: 0.15 }, { src: 'noise', cut: 3000, dur: 0.01, gain: 0.1 }] }),
      cardAudio.define('qa-low-knock', { use: 'knock', pitch: -5, gain: 0.8 }),
      cardAudio.define('qa-bad', { layers: [] }), cardAudio.define('qa-none', null), cardAudio.define('qa-ghost', { use: 'no-such-voice' }),
    ];
    extra.custom = measure(await cardAudio.render('qa-bell'), 0.2);
    extra.alias = measure(await cardAudio.render('qa-low-knock'), 0.06);
    extra.kinds = cardAudio.kinds;
    // Nothing a caller passes may throw.
    const mark = cardAudio.log.length;
    extra.threw = null;
    try {
      cardAudio.cue('no-such-cue'); cardAudio.cue(); cardAudio.cue(null, { gain: 2 }); cardAudio.cue('knock', 'loud');
      cardAudio.cue('knock', { gain: NaN, pitch: 'x', delay: -1, pan: 9, rate: 0 }); cardAudio.cue('deal', 3);
      cardAudio.seq('no-such-cue', 3); cardAudio.seq('seed', 5, { step: 0.05, rise: 2 }); cardAudio.seq('seed', -2); cardAudio.seq();
      cardAudio.buzz('no-such-pattern'); cardAudio.buzz(); cardAudio.result('draw'); cardAudio.stopVoice();
    } catch (error) { extra.threw = String(error); }
    extra.entries = cardAudio.log.slice(mark).map((e) => ({ kind: e.kind, unknown: !!e.unknown, played: e.played, t: typeof e.t, gain: e.gain }));
    for (let i = 0; i < 260; i++) cardAudio.cue('tick');
    extra.ring = cardAudio.log.length;
    return { out, extra };
  });
  const names = rows.out.map((r) => r.kind);
  for (const kind of ['tick', 'untick', 'deny', 'confirm', 'turn', 'knock', 'snap', 'thock', 'stone', 'bead', 'seed', 'drop', 'flip', 'glide',
    'shake', 'die', 'deal', 'land', 'flick', 'slap', 'riffle', 'slide', 'clack', 'pair', 'chip', 'coins', 'chime', 'spark', 'crown', 'line',
    'check', 'bell', 'whistle', 'buzzer', 'cue', 'ball', 'cushion', 'pocket', 'roll', 'pins', 'dart', 'ice', 'rock', 'splash', 'reel', 'pop',
    'shot', 'boom', 'splat', 'punch', 'block', 'swoosh', 'puck', 'engine', 'cheer', ...legacy]) assert(names.includes(kind), 'palette has ' + kind);
  for (const r of rows.out) {
    const tag = r.kind + ' ' + JSON.stringify({ peak: +r.peak.toFixed(3), loud: +r.loud.toFixed(3), end: +r.end.toFixed(3), len: +r.len.toFixed(3), mid: +r.mid.toFixed(2) });
    assert.equal(r.bad, 0, 'no NaN: ' + tag);
    assert(r.peak <= 0.9, 'does not clip: ' + tag);
    assert(r.peak >= 0.05 && r.loud >= 0.015, 'audible: ' + tag);
    assert(r.tail < 0.002, 'ends within its length: ' + tag);
    assert(r.len > 0 && r.len <= 0.8, 'short: ' + tag);
    if (!legacy.includes(r.kind)) assert(r.mid >= 0.45, 'most energy between 300 Hz and 5 kHz: ' + tag);
    // Move cues sit under the result jingle (three notes at 0.15); alerts may match it.
    if (!legacy.includes(r.kind)) assert(r.loud <= 0.1 && r.peak <= 0.7, 'level: ' + tag);
  }
  const e = rows.extra;
  assert.equal(e.stack.bad, 0, 'stack has no NaN');
  assert(e.stack.peak <= 0.9 && e.stack.peak > 0.5, 'stacked cues are limited, not clipped: ' + e.stack.peak);
  assert(Math.abs(e.half - 0.5) < 0.06, 'gain scales the level: ' + e.half);
  assert(e.up > 1.6, 'pitch moves the sound: ' + e.up);
  assert(e.slow > 1.5, 'rate stretches the gesture: ' + e.slow);
  assert.deepEqual(e.defined, [true, true, false, false, false], 'define accepts recipes and aliases, refuses nonsense');
  assert(e.custom.peak > 0.05 && e.custom.bad === 0 && e.alias.peak > 0.05, 'defined cues render');
  assert(e.kinds.includes('qa-bell') && e.kinds.includes('qa-low-knock') && !e.kinds.includes('qa-bad'));
  assert.equal(e.threw, null, 'odd arguments never throw');
  assert(e.entries.some((x) => x.kind === 'no-such-cue' && x.unknown), 'an unknown kind is logged as unknown');
  assert(e.entries.every((x) => x.t === 'number' && typeof x.played === 'boolean'), 'log entries carry t and played');
  assert(e.entries.filter((x) => x.kind === 'seed').length === 5, 'seq logs one entry per step');
  assert(e.entries.some((x) => x.kind === 'result:draw'), 'results are logged');
  assert.equal(e.ring, 200, 'the log is a ring of 200');
  assert.deepEqual(errors, []);
  await context.close();
  console.log('palette: ' + rows.out.length + ' voices render audible, unclipped, in band and on time; limiter, options, define and odd arguments OK');
}

async function runtime(browser) {
  const { context, page, errors } = await open(browser, 48, { probe: true });
  const tap = async (selector) => {
    const mark = await logged(page);
    await page.locator(selector).first().tap();
    await settle(page);
    return since(page, mark);
  };
  const kinds = (list) => list.map((x) => x[0]);
  // Selecting is a tick, putting it back an untick, and neither is the move sound.
  assert.deepEqual(await tap('#token0'), [['tick', 1]], 'select');
  assert.deepEqual(kinds(await tap('#token0')), ['untick'], 'deselect');
  assert.deepEqual(kinds(await tap('#token1')), ['tick'], 'select again');
  assert.deepEqual(kinds(await tap('#token0')), ['tick'], 'moving the selection is still a tick');
  // The first tap already made sound: the context unlocked on that gesture.
  await page.waitForFunction(() => cardAudio.log.some((e) => e.played), null, { timeout: 15000 });
  // With the context running, odd options still play and never throw into the game.
  const odd = await page.evaluate(() => {
    const mark = cardAudio.log.length;
    try {
      cardAudio.cue('knock', { pitch: 'x', rate: -1, pan: NaN, delay: 'soon', gain: Infinity });
      cardAudio.cue('bell', { pitch: 400, rate: 1e9, pan: -7 });
      cardAudio.cue('no-such-cue', { pitch: {} });
      cardAudio.seq('seed', 4, { step: 'x', rise: NaN, fall: -3 });
      const offline = new OfflineAudioContext(1, 4410, 44100);
      cardAudio.voices.knock(offline, offline.destination, 0, { gain: 'x', pitch: null });
    } catch (error) { return [String(error)]; }
    return cardAudio.log.slice(mark).map((e) => e.played);
  });
  assert.deepEqual(odd.slice(0, 3), [true, true, true], 'odd options play at their defaults: ' + odd);
  assert.deepEqual(await page.evaluate(() => [probeUi.cell(5) === document.querySelectorAll('.probe-grid .cell')[5], probeUi.cell(99), probeUi.cell(0, 3)]),
    [true, null, null], 'ui.cell finds a cell of the painted board');
  await settle(page, 300);
  // A committed move plays the game's own cue, lands the piece once, and the reply is softer.
  let mark = await logged(page);
  const spot = await page.locator('.probe-grid .cell.target').nth(5).evaluate((el) => [...document.querySelectorAll('.probe-grid .cell')].indexOf(el));
  await watch(page, 'fx-land');
  await page.locator('.probe-grid .cell.target').nth(5).tap();
  const landed = await watched(page);
  assert.deepEqual(landed.map((x) => x.index), [spot], 'the placed piece lands, and only it');
  assert.equal(landed[0].before + '/' + landed[0].name, 'ww-fx-land/none', 'on a board the piece moves, not its square');
  await page.waitForFunction(() => document.querySelector('#surface').getAttribute('aria-busy') === 'false', null, { timeout: 15000 });
  await settle(page);
  assert.deepEqual(await since(page, mark), [['stone', 1], ['stone', 0.7]], 'move, then the softer reply');
  await page.waitForFunction(() => !document.querySelector('.fx-land'), null, { timeout: 15000 })
    .catch(() => assert.fail('the landing class is taken off again'));
  await page.waitForTimeout(350);
  assert.equal((await since(page, mark)).length, 2, 'a quick reply needs no turn ping');
  const gap = (mark) => page.evaluate((mark) => { const [a, b] = cardAudio.log.slice(mark); return b.t - a.t; }, mark);
  const quick = await gap(mark);
  assert(quick >= 440, 'the reply keeps its 480 ms pause: ' + quick);
  // ui.hold gives a cascade room before the reply, for that one paint.
  await page.evaluate(() => { window.probeHold = 600; });
  await tap('#token0');
  mark = await logged(page);
  await page.locator('.probe-grid .cell.target').first().tap();
  await page.evaluate(() => { window.probeHold = 0; });
  await page.waitForFunction((mark) => cardAudio.log.length >= mark + 2, mark, { timeout: 15000 });
  assert((await gap(mark)) >= 1040, 'ui.hold(600) delays the reply');
  await page.waitForFunction(() => document.querySelector('#surface').getAttribute('aria-busy') === 'false');
  await settle(page, 300);
  assert.deepEqual(await page.evaluate(() => {
    const mark = cardAudio.log.length;
    probeUi.seq('seed', 3, { step: 0.05, rise: 2 });
    return cardAudio.log.slice(mark).map((e) => e.kind + e.gain);
  }), ['seed1', 'seed1', 'seed1'], 'ui.seq logs one cue per step');
  // Per-button cue, a cue chosen inside the action, and a silenced action.
  assert.deepEqual(kinds(await tap('.counter')), ['coins'], 'data-sfx names the cue of one button');
  assert.deepEqual(kinds(await tap('.said')), ['chime'], 'ui.sfx inside the action replaces the default');
  assert.deepEqual(kinds(await tap('.mute')), [], 'ui.sfx(null) keeps the action silent');
  // Refusals: an action that rejects, and a piece that cannot act.
  await watch(page, 'refused');
  assert.deepEqual(kinds(await tap('.nope')), ['deny'], 'a rejected action plays only the deny cue');
  const refused = await watchedFor(page, '.nope');
  assert(refused.cls.split(' ').includes('refused'), 'the refused piece is marked');
  assert.equal(refused.name, 'ww-nudge', 'and shakes');
  assert(await page.locator('#status.is-rejected').count(), 'the reason shows in #status');
  await page.waitForTimeout(500);
  assert.deepEqual(kinds(await tap('.wall')), ['deny'], 'a piece with a reason refuses with the deny cue');
  const pulses = await page.evaluate(() => window.pulses.map((p) => [].concat(p).join('-')));
  assert(pulses.includes('8') && pulses.includes('14') && pulses.includes('10-50-10'), 'tap, commit and refuse haptics: ' + pulses);
  assert.equal(pulses.filter((p) => p === '14').length, 4, 'only committed moves get the commit pulse (two moves, counter, said): ' + pulses);
  // A long wait for the opponents ends with one soft ping.
  await page.evaluate(() => { window.probeReplies = 4; });
  await tap('#token0');
  mark = await logged(page);
  await page.locator('.probe-grid .cell.target').first().tap();
  await page.waitForFunction((mark) => cardAudio.log.slice(mark).some((e) => e.kind === 'turn'), mark, { timeout: 15000 });
  assert.deepEqual(kinds(await since(page, mark)), ['stone', 'stone', 'stone', 'stone', 'stone', 'turn'], 'four replies, then the ping');
  // One-shot motion through ui.fx, with a ring drawn over the target for capture and glow.
  const motion = await page.evaluate(async (motions) => {
    const core = await import('./ww-core.js'), out = {};
    const piece = document.querySelector('#token0'), cell = document.querySelector('.probe-grid .cell.occupied');
    for (const name of motions) {
      core.fx(piece, name);
      const style = getComputedStyle(piece);
      out[name] = [style.animationName, parseFloat(style.animationDuration)];
      piece.classList.remove('fx-' + name);
    }
    for (const name of ['land', 'pop', 'flip', 'slide']) {
      core.fx(cell, name);
      out['cell-' + name] = [getComputedStyle(cell, '::before').animationName, getComputedStyle(cell).animationName];
      cell.classList.remove('fx-' + name);
    }
    core.fx('.probe-grid .cell.occupied', 'capture', { color: '#f00' });
    core.fx(cell, 'glow', { delay: 40 });
    out.ghosts = [...document.querySelectorAll('body > .fx-ghost')].map((g) => {
      const s = getComputedStyle(g), r = g.getBoundingClientRect(), c = cell.getBoundingClientRect();
      return [s.animationName, parseFloat(s.animationDuration), s.pointerEvents, s.position, Math.abs(r.x + r.width / 2 - c.x - c.width / 2) < 80];
    });
    core.fx(null, 'pop'); core.fx('.no-such-thing', 'pop'); core.fx(piece, 'no-such-motion'); core.fx(piece);
    piece.classList.remove('fx-no-such-motion');
    core.fx(piece, 'pop');
    const clean = () => !piece.classList.contains('fx-pop') && !document.querySelector('.fx-ghost');
    for (let waited = 0; waited < 5000 && (waited < 600 || !clean()); waited += 100) await new Promise((done) => setTimeout(done, 100));
    out.cleaned = clean();
    return out;
  }, motions);
  for (const name of motions) {
    assert.equal(motion[name][0], 'ww-fx-' + name, 'fx ' + name + ' plays');
    assert(motion[name][1] > 0 && motion[name][1] <= 0.24, 'fx ' + name + ' stays under 240 ms');
  }
  for (const name of ['land', 'pop', 'flip', 'slide']) assert.deepEqual(motion['cell-' + name], ['ww-fx-' + name, 'none'], 'board piece ' + name);
  assert(motion.ghosts.length >= 2, 'capture and glow draw rings');
  assert(motion.ghosts.some((g) => g[0] === 'ww-fx-burst') && motion.ghosts.some((g) => g[0] === 'ww-fx-glow'));
  for (const g of motion.ghosts) assert(g[1] <= 0.24 && g[2] === 'none' && g[3] === 'fixed', 'rings never take input: ' + g);
  assert(motion.cleaned, 'fx classes and rings are removed');
  // The result: jingle, win pulse and a reveal on #result.
  mark = await logged(page);
  await watch(page, 'fx-reveal');
  await page.locator('.win').first().tap();
  const shown = await watchedFor(page, '#result');
  assert.equal(!shown.hidden && shown.name, 'ww-fx-reveal', 'result reveal');
  assert((await since(page, mark)).some((x) => x[0] === 'result:win'), 'result jingle is logged');
  assert((await page.evaluate(() => window.pulses.map((p) => [].concat(p).join('-')))).includes('16-60-16-60-40'), 'win haptic');
  // The 진동 switch turns haptics off and is remembered; muted effects are still logged.
  await page.locator('#cardAudioSettings').tap();
  assert(await page.locator('#card-haptic').isChecked(), 'haptics start on');
  await page.locator('#card-haptic').tap();
  const box = await page.locator('label[for="card-haptic"]').boundingBox();
  assert(box.height >= 44, 'the 진동 row is a full touch target');
  await page.locator('#card-effects').evaluate((el) => { el.value = 0; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.locator('#cardAudioDialog form button').tap();
  assert.deepEqual(await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('worldwide-card-audio-v1')); return [s.haptic, s.effects, s.music]; }), [false, 0, 22]);
  await page.reload();
  await page.waitForFunction(() => document.readyState === 'complete' && typeof cardAudio !== 'undefined' && document.querySelector('#token0'),
    null, { timeout: 30000 });
  await page.evaluate(() => { window.pulses.length = 0; });
  mark = await logged(page);
  await page.locator('#token0').tap();
  await settle(page);
  assert.deepEqual(await page.evaluate((mark) => cardAudio.log.slice(mark).map((e) => [e.kind, e.played]), mark), [['tick', false]], 'muted cues are logged, not played');
  assert.deepEqual(await page.evaluate(() => [window.pulses.length, cardAudio.haptics, document.querySelector('#card-haptic').checked]), [0, false, false], 'haptics stay off');
  assert.deepEqual(errors, []);
  await context.close();
  console.log('runtime: select/deselect/move/reply cues, overrides, refusals, haptics, turn ping, fx, result and settings OK');
}

async function calm(browser) {
  const { context, page, errors } = await open(browser, 48, { probe: true, reducedMotion: 'reduce' });
  await page.locator('#token0').tap();
  await page.locator('.probe-grid .cell.target').first().tap();
  assert.equal(await page.locator('.fx-land').count(), 0, 'no landing class under reduced motion');
  await page.locator('.nope').first().tap();
  const still = await page.evaluate(async (motions) => {
    const core = await import('./ww-core.js'), out = [];
    const piece = document.querySelector('.nope'), cell = document.querySelector('.probe-grid .cell.occupied');
    out.push(['refused', getComputedStyle(piece).animationName, piece.classList.contains('refused')]);
    for (const name of motions) {
      core.fx(piece, name);
      out.push(['fx() ' + name, piece.classList.contains('fx-' + name) ? 'added' : 'none']);
      for (const el of [piece, cell]) {
        el.classList.add('fx-' + name);
        out.push([name, getComputedStyle(el).animationName], [name + '::before', getComputedStyle(el, '::before').animationName]);
        el.classList.remove('fx-' + name);
      }
    }
    core.fx(cell, 'capture'); core.fx(cell, 'glow');
    out.push(['rings', document.querySelector('.fx-ghost') ? 'added' : 'none']);
    for (const name of ['capture', 'glow']) {
      const ring = document.createElement('i');
      ring.className = 'fx-ghost fx-' + name;
      document.body.append(ring);
      out.push(['ring ' + name, getComputedStyle(ring).animationName], ['ring opacity ' + name, getComputedStyle(ring).opacity === '0' ? 'none' : 'visible']);
      ring.remove();
    }
    const result = document.querySelector('#result');
    result.classList.add('fx-reveal');
    out.push(['result', getComputedStyle(result).animationName]);
    return out;
  }, motions);
  for (const [name, value, marked] of still) {
    assert.equal(value, 'none', 'reduced motion: ' + name);
    if (name === 'refused') assert(marked, 'a refusal is still marked without motion');
  }
  assert.deepEqual(await page.evaluate(() => window.pulses), [], 'no haptics under reduced motion');
  assert(await page.evaluate(() => cardAudio.log.some((e) => e.kind === 'deny')), 'sound still answers under reduced motion');
  assert.deepEqual(errors, []);
  await context.close();
  console.log('reduced motion: every fx class and ring has animationName none, no haptics, sound stays');
}

// Canvas tables: default tap and key sounds, and the studio's impact helpers.
async function arena(browser) {
  // A bitmap pixel after a few animation frames. With want(rgba) it retries frame by frame until
  // the pixel matches (30 frames by default), so a slow frame never fails a check.
  const pixel = (page, x, y, want, frames = 30) => page.evaluate(async ([x, y, want, frames]) => {
    const canvas = document.querySelector('canvas.arena'), ok = want && new Function('return ' + want)();
    let p = null;
    for (let i = 0; i < frames; i++) {
      await new Promise((done) => requestAnimationFrame(done));
      p = [...canvas.getContext('2d').getImageData(x, y, 1, 1).data];
      if (i >= 2 && (!ok || ok(p))) break;
    }
    return p;
  }, [x, y, want ? String(want) : null, frames]);
  const sample = (page, x, y, want) => pixel(page, x * 1.5, y * 1.5, want);
  const red = (p) => p[0] > 150 && p[1] < 120;
  for (const reduced of [false, true]) {
    const { context, page, errors } = await open(browser, 32, { probe: true, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const box = await page.locator('canvas.arena').boundingBox();
    const touch = async (across) => {
      const mark = await logged(page);
      await page.touchscreen.tap(box.x + box.width * across, box.y + box.height / 2);
      await settle(page);
      return since(page, mark);
    };
    const key = async (name) => {
      const mark = await logged(page);
      await page.locator('#surface .studio-key', { hasText: name }).tap();
      await settle(page);
      return since(page, mark);
    };
    assert.deepEqual(await touch(0.25), [['tick', 0.8]], 'a canvas tap that made no sound gets the default tick');
    assert.deepEqual(await touch(0.75), [['cue', 0.5]], 'a tap that made its own sound gets no default');
    assert.deepEqual(await key('loud'), [['pins', 1]], 'a key with its own sound');
    assert.deepEqual(await key('plain'), [['tick', 1]], 'a silent key gets the default tick');
    const pulses = await page.evaluate(() => window.pulses.length);
    assert.equal(pulses > 0, !reduced, 'taps pulse unless motion is reduced');
    assert.deepEqual((await sample(page, 100, 100, (p) => p[0] === 32 && p[1] === 64 && p[2] === 48)).slice(0, 3), [32, 64, 48], 'the plain table');
    assert.equal(await page.evaluate(() => ['sfx', 'seq', 'buzz', 'shake', 'burst', 'hitStop', 'flash'].every((name) => typeof probeA[name] === 'function')), true);
    await page.evaluate(() => { probeA.burst(100, 100, { color: '#ff0000', count: 30, speed: 0, life: 2, size: 9 }); probeA.shake(6, 0.2); probeA.seq('ball', 3, { step: 0.05 }); probeA.buzz('heavy'); });
    const spark = await sample(page, 100, 100, reduced ? null : red);
    assert.equal(red(spark), !reduced, 'burst draws particles, not under reduced motion: ' + spark);
    await page.evaluate(() => probeA.flash('#ffffff', 2));
    const lit = await sample(page, 500, 300, reduced ? null : (p) => p[0] > 80);
    assert.equal(lit[0] > 80, !reduced, 'flash lights the table, not under reduced motion: ' + lit);
    // hitStop holds the simulation, with or without motion.
    // Frames, not wall time: a 0.2 s stop lasts at least 6 frames (a frame step is capped at 33 ms).
    const held = await page.evaluate(async () => {
      const frame = () => new Promise((done) => requestAnimationFrame(done));
      await frame();
      probeA.hitStop(0.2);
      const before = window.probeSteps;
      for (let i = 0; i < 4; i++) await frame();
      const during = window.probeSteps - before;
      for (let i = 0; i < 120 && window.probeSteps - before <= 3; i++) await frame();
      return [during, window.probeSteps - before];
    });
    assert(held[0] <= 1 && held[1] > 3, 'hitStop pauses the step and lets it go on: ' + held);
    // A table that turns its bitmap registers the view; the effects then land in table space.
    await page.evaluate(() => { const c = probeA.canvas; [c.width, c.height] = [540, 900]; probeA.view([0, -1.5, 1.5, 0, 0, 900]); });
    const turnedPlain = await pixel(page, 90, 750, (p) => p[0] === 32 && p[1] === 64 && p[2] === 48, 400);
    assert.deepEqual(turnedPlain.slice(0, 3), [32, 64, 48], 'the turned table, the flash gone');
    await page.evaluate(() => probeA.burst(100, 60, { color: '#ff0000', count: 30, speed: 0, life: 2, size: 9 }));
    const turned = await pixel(page, 90, 750, reduced ? null : red);
    assert.equal(red(turned), !reduced, 'a burst lands on its table point in a turned view: ' + turned);
    assert(!red(await pixel(page, 150, 90)), 'and not where the wide view would put it');
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log('arena: default tap and key cues, own cues, burst, flash, shake, hitStop and a turned view OK; effects stay off under reduced motion');
}

// Real tables: whatever a module maps its sounds to, a real tap is answered by a known cue.
async function tables(browser) {
  const known = (page, mark) => page.evaluate((mark) => {
    const names = new Set(cardAudio.kinds);
    return cardAudio.log.slice(mark).map((e) => ({ kind: e.kind, ok: names.has(e.kind) || e.kind.startsWith('result:'), unknown: !!e.unknown }));
  }, mark);
  const answered = async (page, mark, what) => {
    await settle(page, 200);
    const list = await known(page, mark);
    assert(list.length > 0, what + ' makes a sound');
    for (const entry of list) assert(entry.ok && !entry.unknown, what + ' uses a known cue: ' + entry.kind);
    return list.map((entry) => entry.kind);
  };
  {
    const { context, page, errors } = await open(browser, 4);
    const mark = await logged(page);
    await page.locator('#surface .board-grid button.cell:enabled').nth(3).tap();
    assert(!(await answered(page, mark, 'four-in-a-row drop')).includes('deny'));
    await page.waitForFunction(() => document.querySelector('#surface').getAttribute('aria-busy') === 'false' && document.querySelectorAll('#surface .cell.occupied').length >= 2);
    assert((await answered(page, mark, 'four-in-a-row reply')).length >= 2, 'the reply is heard too');
    assert.deepEqual(errors, []);
    await context.close();
  }
  {
    const { context, page, errors } = await open(browser, 16);
    let mark = await logged(page);
    await page.locator('#surface .board-grid .cell.movable').first().tap();
    const picked = await answered(page, mark, 'chess select');
    assert(!picked.includes('deny'));
    mark = await logged(page);
    await page.locator('#surface .board-grid .cell.target').first().tap();
    assert(!(await answered(page, mark, 'chess move')).includes('deny'));
    await page.waitForFunction(() => document.querySelector('#surface').getAttribute('aria-busy') === 'false');
    await settle(page, 300);
    mark = await logged(page);
    await page.locator('#surface .board-grid span.cell[data-why]').first().tap();
    assert((await answered(page, mark, 'chess refused tap')).includes('deny'), 'a refused tap plays the deny cue');
    assert(await page.locator('#status.is-rejected').count(), 'and explains itself');
    assert.deepEqual(errors, []);
    await context.close();
  }
  {
    const { context, page, errors } = await open(browser, 27);
    const mark = await logged(page);
    await page.locator('#surface button.piece:enabled').first().tap();
    assert(!(await answered(page, mark, 'matching card flip')).includes('deny'));
    assert.deepEqual(errors, []);
    await context.close();
  }
  {
    const { context, page, errors } = await open(browser, 32);
    const mark = await logged(page);
    const arena = await page.locator('canvas.arena').boundingBox();
    await page.touchscreen.tap(arena.x + arena.width * 0.5, arena.y + arena.height * 0.4);
    await settle(page, 200);
    for (const key of await page.locator('#surface .studio-key:enabled').all()) await key.tap().catch(() => {});
    await answered(page, mark, 'billiards tap and keys');
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log('tables 4, 16, 27, 32: real taps log known cues, a refused tap logs deny');
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.QA_CHANNEL || 'msedge' });
  try {
    await palette(browser);
    await runtime(browser);
    await calm(browser);
    await arena(browser);
    await tables(browser);
    console.log('World table sound, haptic and motion foundation OK');
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
