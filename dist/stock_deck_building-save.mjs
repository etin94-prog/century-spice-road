// 주식 대난투 저장: localStorage + 계정 동기화(balatro-save.mjs의 connect 규격).
const LOCAL_KEY = 'stock-deck-building-save-v1';
const defaults = () => ({ run: null, runs: 0, wins: 0, bestWeek: 0, bestTotal: 0, muted: false, helpSeen: false, character: 'ant', difficulty: 'normal', volume: 1, bgm: true, clears: {}, seen: { cards: {}, relics: {} }, daily: null });
const valid = (d) => !!(d && typeof d === 'object' && (!d.run || (typeof d.run.seed === 'string' && Array.isArray(d.run.deck))));

let connectFn = null;
try {
  if (typeof document !== 'undefined' && location.protocol !== 'file:') {
    const src = document.querySelector('script[data-balatro-lobby]')?.src || './balatro-save.mjs?v=sync-limit-1';
    const mod = await import(src);
    connectFn = typeof mod.connect === 'function' ? mod.connect : null;
  }
} catch { connectFn = null; }

const record = 'stockdeck-v1';
const guest = '__' + record + ':';
const game = {
  id: 'stockdeck', record, valid,
  async encode(entry) { return entry; },
  async decode(entry) { if (!valid(entry?.data)) throw Error('invalid stockdeck save'); return entry; },
  legacy() { return null; },
  migrate(owner, key, fresh) {
    try {
      const get = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
      const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
      if (!get(key)) { const local = get(LOCAL_KEY); if (valid(local)) put(key, fresh(local)); }
      if (owner && !get(key) && get(guest)) { put(key, get(guest)); localStorage.removeItem(guest); }
    } catch {}
  },
};

export function createSave(onRemote) {
  const load = () => {
    try { const raw = JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null'); if (valid(raw)) return { ...defaults(), ...raw }; } catch {}
    return defaults();
  };
  let handle = null;
  if (connectFn) {
    try {
      handle = connectFn({ game, notify() {}, reload() { onRemote?.(load()); } });
      handle.start?.();
    } catch { handle = null; }
  }
  return {
    load,
    save(data) {
      const clean = { ...defaults(), ...data };
      try { localStorage.setItem(LOCAL_KEY, JSON.stringify(clean)); } catch {}
      try { handle?.save?.(clean); } catch {}
    },
  };
}

// 로비에서 불렸을 때: 계정이 바뀌면 저장을 이어 받는다.
if (typeof document !== 'undefined' && document.querySelector('script[data-stockdeck-lobby]') && typeof Wallet !== 'undefined' && connectFn) {
  let current, name;
  const resume = () => {
    current?.stop?.();
    name = Wallet.name;
    if (!name) return;
    current = connectFn({ lobby: true, game });
    current.start?.();
  };
  Wallet.onChange(() => { if (Wallet.name !== name) resume(); });
  addEventListener('online', resume);
  addEventListener('pageshow', (e) => { if (e.persisted) resume(); });
  resume();
}
