// What a cepter keeps between expedition matches: the cards won, the book built from them, and the day's route.
// One localStorage entry, read and written here only, so the hub and the match page agree. Every access is guarded:
// a device that keeps nothing still plays, with the starter book.
const NewVault = (() => {
  const key = 'cept-new-vault';
  const blank = () => ({ v: 1, editions: {}, daily: {}, decks: {}, keys: 0 });
  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(key) || 'null');
      if (data && data.v === 1 && data.editions && typeof data.editions === 'object') {
        data.daily ??= {}; data.decks ??= {}; data.keys = Number.isInteger(data.keys) && data.keys > 0 ? data.keys : 0; return data;
      }
    } catch { /* A damaged entry starts over. */ }
    return blank();
  }
  function save(data) { try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch { return false; } }
  const shelf = (data, edition) => data.editions[edition] ??= { cards: {}, book: null, info: null, own: [] };
  // The starter book's cards are owned from the first visit, so a book is always built from owned cards only.
  function open(edition, starter) {
    const data = load(), row = shelf(data, edition);
    if (!row.started && Array.isArray(starter) && starter.length) {
      for (const id of starter) row.cards[id] = (row.cards[id] || 0) + 1;
      row.started = true; row.starter = starter.slice(); save(data);
    }
    return row;
  }
  function owned(edition) { return { ...shelf(load(), edition).cards }; }
  function grant(edition, ids) {
    const data = load(), row = shelf(data, edition);
    for (const id of ids) row.cards[id] = (row.cards[id] || 0) + 1;
    row.won = (row.won || 0) + ids.length;
    return save(data);
  }
  // The cepter's own book; until one is built it is the starter book.
  function book(edition) { const row = shelf(load(), edition), deck = Array.isArray(row.book) ? row.book : row.starter; return Array.isArray(deck) ? deck.slice() : null; }
  function setBook(edition, deck, info) {
    const data = load(), row = shelf(data, edition);
    row.book = deck.slice(); row.info = info || null;
    return save(data);
  }
  function summary(edition) {
    const row = shelf(load(), edition);
    return { started: !!row.started, hasBook: Array.isArray(row.book), info: row.info, won: row.won || 0, kinds: Object.keys(row.cards).length };
  }
  // A book is playable from the vault when every card in it is owned in at least that many copies.
  function covers(edition, deck) {
    const have = owned(edition), need = new Map();
    for (const id of deck) need.set(id, (need.get(id) || 0) + 1);
    return [...need].every(([id, n]) => (have[id] || 0) >= n);
  }
  // The day's route: the same chapter, deck and dice for everyone who sails that day (local date).
  function today(now = new Date()) {
    return String(now.getFullYear()) + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0');
  }
  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function dailyPlan(date = today()) {
    const n = hash('route ' + date);
    return { date, stage: n % 14, level: 1, edition: 'ps2', pick: (n >>> 8) % 3, seed: hash('dice ' + date) };
  }
  function dailyResult(date = today()) { return load().daily[date] || null; }
  function recordDaily(date, result) {
    const data = load(), prior = data.daily[date];
    // The first sailing of the day is the record that counts; later ones only improve the best.
    data.daily[date] = prior
      ? { ...prior, tries: (prior.tries || 1) + 1, bestRounds: result.won ? Math.min(prior.bestRounds || Infinity, result.rounds) : prior.bestRounds || null, everWon: prior.everWon || result.won }
      : { ...result, tries: 1, bestRounds: result.won ? result.rounds : null, everWon: result.won };
    const dates = Object.keys(data.daily).sort();
    while (dates.length > 60) delete data.daily[dates.shift()];
    return save(data);
  }
  // Sample decks are a collection: one is owned once its cepter was beaten, or opened with a key. A win gives a key.
  // Decks a cepter already won with or last sailed with before the collection began are theirs from the start.
  function decks() {
    const data = load();
    if (!data.adopted) {
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const name = localStorage.key(i);
          if (name.startsWith('cept-new-seals-')) for (const id of Object.keys(JSON.parse(localStorage.getItem(name)) || {})) if (id !== 'own') data.decks[id] = 1;
          if (name === 'cept-new-hub') for (const entry of Object.values(JSON.parse(localStorage.getItem(name))?.decks || {})) if (typeof entry?.id === 'string') data.decks[entry.id] = 1;
        }
      } catch { /* What cannot be read is not adopted. */ }
      data.adopted = true; save(data);
    }
    return data;
  }
  function hasDeck(id) { return !!decks().decks[id]; }
  function deckCount() { return Object.keys(decks().decks).length; }
  function keys() { return decks().keys; }
  function grantDecks(ids) {
    const data = decks(), fresh = ids.filter(id => typeof id === 'string' && id !== 'own' && !data.decks[id]);
    for (const id of fresh) data.decks[id] = 1;
    if (fresh.length) save(data);
    return fresh;
  }
  function addKeys(n) { const data = decks(); data.keys += n; save(data); return data.keys; }
  function unlockWithKey(id) {
    const data = decks();
    if (data.decks[id]) return true;
    if (data.keys < 1) return false;
    data.keys--; data.decks[id] = 1;
    return save(data);
  }
  return { open, owned, grant, book, setBook, summary, covers, today, hash, dailyPlan, dailyResult, recordDaily, hasDeck, deckCount, keys, grantDecks, addKeys, unlockWithKey };
})();
if (typeof module !== 'undefined') module.exports = NewVault;
