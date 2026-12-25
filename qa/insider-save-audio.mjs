// Mock-environment verification for insider-save.mjs and insider-audio.mjs
import assert from 'node:assert/strict';

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log('  [PASS]', name);
}

console.log('=== Insider Save & Audio Mock Tests ===');

// --- Mock localStorage & minimal globals for insider-save.mjs ---
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};
globalThis.location = { protocol: 'file:' };

const { createInsiderSave } = await import('../dist/insider-save.mjs');

await test('Save: empty storage returns defaults and run=null', () => {
  store.clear();
  const api = createInsiderSave(() => {});
  const data = api.load();
  assert.equal(data.run, null);
  assert.equal(data.lang, 'ko');
  assert.equal(data.bgmVolume, 45);
  assert.equal(data.sfxVolume, 70);
  assert.deepEqual(data.seenCards, []);
});

await test('Save: save() persists meta + valid run and roundtrips cleanly', () => {
  store.clear();
  const api = createInsiderSave(() => {});
  const sampleRun = { seed: 'SAVE_TEST', deck: [{ uid: 'c1', cardId: 'bull_1' }], phase: 'market' };
  api.save({ wins: 2, runsPlayed: 5, bestWeek: 6, lang: 'en', run: sampleRun });
  const loaded = api.load();
  assert.equal(loaded.wins, 2);
  assert.equal(loaded.runsPlayed, 5);
  assert.equal(loaded.bestWeek, 6);
  assert.equal(loaded.lang, 'en');
  assert.equal(loaded.run.seed, 'SAVE_TEST');
  assert.equal(loaded.run.deck.length, 1);
  api.stop();
});

await test('Save: corrupt JSON or invalid run safely falls back to defaults', () => {
  store.clear();
  localStorage.setItem('insider-trading-save-v1', '{not-valid-json');
  const api = createInsiderSave(() => {});
  assert.equal(api.load().run, null);

  localStorage.setItem('insider-trading-save-v1', JSON.stringify({ wins: 9, run: { seed: 123, deck: 'bad' } }));
  const fallback = api.load();
  assert.equal(fallback.run, null);
  assert.equal(fallback.wins, 0);
});

// --- Mock Web Audio API for insider-audio.mjs ---
function makeParam(initial = 0) {
  let val = initial;
  return {
    get value() { return val; },
    set value(v) {
      assert.ok(Number.isFinite(v), `Non-finite AudioParam value: ${v}`);
      val = v;
    },
    setValueAtTime(v) { assert.ok(Number.isFinite(v), `Non-finite setValueAtTime: ${v}`); val = v; },
    linearRampToValueAtTime(v) { assert.ok(Number.isFinite(v), `Non-finite linearRamp: ${v}`); val = v; },
    exponentialRampToValueAtTime(v) { assert.ok(Number.isFinite(v) && v > 0, `Invalid expRamp: ${v}`); val = v; },
    setTargetAtTime(v) { assert.ok(Number.isFinite(v), `Non-finite setTarget: ${v}`); val = v; },
    cancelScheduledValues() {},
  };
}
function makeNode() {
  return {
    gain: makeParam(1),
    frequency: makeParam(440),
    Q: makeParam(1),
    detune: makeParam(0),
    playbackRate: makeParam(1),
    type: 'sine',
    buffer: null,
    loop: false,
    connect() { return this; },
    disconnect() {},
    setPeriodicWave() {},
    start() {},
    stop() {},
  };
}

let mockCtxCreated = 0;
class MockAudioContext {
  constructor() {
    mockCtxCreated++;
    this.currentTime = 0;
    this.sampleRate = 44100;
    this.state = 'running';
    this.destination = makeNode();
  }
  resume() { this.state = 'running'; return Promise.resolve(); }
  createGain() { return makeNode(); }
  createOscillator() { return makeNode(); }
  createBiquadFilter() { return makeNode(); }
  createDynamicsCompressor() {
    return {
      threshold: makeParam(-12),
      knee: makeParam(20),
      ratio: makeParam(4),
      attack: makeParam(0.005),
      release: makeParam(0.1),
      connect() { return this; },
      disconnect() {},
    };
  }
  createStereoPanner() { return { pan: makeParam(0), connect() { return this; }, disconnect() {} }; }
  createDelay() { return { delayTime: makeParam(0), connect() { return this; }, disconnect() {} }; }
  createPeriodicWave(r, i) { return { real: r, imag: i }; }
  createBuffer(ch, len, sr) {
    const data = new Float32Array(len);
    return { getChannelData: () => data, length: len, sampleRate: sr, numberOfChannels: ch };
  }
  createBufferSource() { return makeNode(); }
}

globalThis.window = { AudioContext: MockAudioContext };
globalThis.AudioContext = MockAudioContext;
globalThis.document = { hidden: false, addEventListener() {} };

const { createTradingAudio } = await import('../dist/insider-audio.mjs');

await test('Audio: unlock, startBgm, all scenes up/down, setIntense, stopBgm run cleanly', () => {
  const prefs = { muted: false, bgmMuted: false, bgmVolume: 45, sfxVolume: 70 };
  const audio = createTradingAudio(() => prefs);
  audio.unlock();
  assert.ok(mockCtxCreated >= 1, 'Expected AudioContext to be created');
  audio.startBgm();
  for (const sc of ['title', 'market', 'run', 'aftermarket', 'friday', 'win', 'lose']) {
    audio.setScene(sc, { mood: 'up' });
    audio.setScene(sc, { mood: 'down' });
  }
  audio.setIntense(true);
  audio.setIntense(false);
  audio.applyVolumes();
  audio.stopBgm();
});

await test('Audio: muted/volume edge cases and all sfx helpers produce finite params', () => {
  const prefs = { muted: false, bgmMuted: false, bgmVolume: 0, sfxVolume: 100 };
  const audio = createTradingAudio(() => prefs);
  audio.unlock();
  audio.applyVolumes();
  for (const [k, fn] of Object.entries(audio.sfx)) {
    if (typeof fn === 'function') {
      fn(5);
      fn(-5);
    }
  }
  prefs.muted = true;
  prefs.bgmMuted = true;
  audio.applyVolumes();
  audio.stopBgm();
});

console.log(`\nALL ${passed} SAVE & AUDIO MOCK TESTS PASSED!`);
process.exit(0);
