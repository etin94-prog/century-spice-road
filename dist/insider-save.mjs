// Account-sync + localStorage Save/Resume for Insider Trading
// Implements full balatro-save.mjs contract (migrate, legacy, encode, decode, valid)
const LOCAL_KEY = 'insider-trading-save-v1';

const defaultMeta = () => ({
  seenCards: [],
  seenPerks: [],
  seenPills: [],
  seenEvents: [],
  runsPlayed: 0,
  wins: 0,
  bestWeek: 0,
  bestBalance: 0,
  tutorialDone: false,
  muted: false,
  bgmMuted: false,
  bgmVolume: 45,
  sfxVolume: 70,
  popupSize: 'large',
  lang: 'ko',
  speed: 1,
  landscape: false,
});

const valid = (d) => !!(d && typeof d === 'object' && (!d.run || (typeof d.run.seed === 'string' && Array.isArray(d.run.deck))));

let connectFn = null;
try {
  const src = document.querySelector('script[data-balatro-lobby]')?.src || './balatro-save.mjs?v=sync-limit-1';
  const mod = await import(src);
  connectFn = typeof mod.connect === 'function' ? mod.connect : null;
} catch {
  connectFn = null;
}

const record = 'insider-v1';
const guest = '__' + record + ':';
const game = {
  id: 'insider',
  record,
  valid,
  legacyRecord: 'sync-insider-run',
  async encode(entry) { return entry; },
  async decode(entry) {
    if (!valid(entry?.data)) throw Error('invalid insider save');
    return entry;
  },
  legacy(keys) {
    const raw = keys?.[LOCAL_KEY]?.v;
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      return valid(data) ? data : null;
    } catch {
      return null;
    }
  },
  migrate(owner, key, fresh) {
    try {
      const get = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
      const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
      if (!get(key)) {
        const local = get(LOCAL_KEY);
        if (valid(local)) put(key, fresh(local));
      }
      if (owner && !get(key) && get(guest)) {
        put(key, get(guest));
        localStorage.removeItem(guest);
      }
    } catch {}
  },
};

export function createInsiderSave(onRemote) {
  const loadLocal = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null');
      if (valid(raw)) return { ...defaultMeta(), ...raw };
    } catch {}
    return { ...defaultMeta(), run: null };
  };

  let handle = null;
  // Never force-reload mid-play from background sync
  if (connectFn && location.protocol !== 'file:') {
    try {
      handle = connectFn({
        game,
        notify() {},
        reload() {
          const fresh = loadLocal();
          if (valid(fresh)) onRemote?.(fresh);
        },
      });
      handle.start?.();
    } catch {
      handle = null;
    }
  }

  return {
    load: loadLocal,
    save(payload) {
      const clean = { ...defaultMeta(), ...payload };
      try { localStorage.setItem(LOCAL_KEY, JSON.stringify(clean)); } catch {}
      try { handle?.save?.(clean); } catch {}
    },
    stop() { handle?.stop?.(); },
  };
}

// Lobby background flush hook (matches landlord-save.mjs pattern)
if (typeof document !== 'undefined' && document.querySelector('script[data-insider-lobby]') && typeof Wallet !== 'undefined' && connectFn) {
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
