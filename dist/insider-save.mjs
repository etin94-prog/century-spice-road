// Account-sync + localStorage Save/Resume for Insider Trading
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
  speed: 1,
});

const valid = (d) => d && typeof d === 'object' && (!d.run || (d.run.seed && Array.isArray(d.run.deck)));

let connectFn = null;
try {
  const mod = await import(document.querySelector('script[data-balatro-lobby]')?.src || './balatro-save.mjs?v=sync-limit-1');
  connectFn = mod.connect || null;
} catch {
  connectFn = null;
}

const game = {
  id: 'insider',
  record: 'insider-v1',
  valid,
  async encode(entry) { return entry; },
  async decode(entry) {
    if (!valid(entry?.data)) throw Error('invalid insider save');
    return entry;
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
  if (connectFn) {
    try {
      handle = connectFn({
        game,
        onData(data) {
          if (valid(data)) {
            try { localStorage.setItem(LOCAL_KEY, JSON.stringify(data)); } catch {}
            onRemote?.({ ...defaultMeta(), ...data });
          }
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
