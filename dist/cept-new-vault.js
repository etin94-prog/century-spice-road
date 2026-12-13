// What a cepter keeps between expedition matches: the cards won, the book built from them, and the day's route.
// One localStorage entry, read and written here only, so the hub and the match page agree. Every access is guarded:
// a device that keeps nothing still plays, with the starter book.
const NewVault = (() => {
  const key = 'cept-new-vault';
  const blank = () => ({ v: 1, editions: {}, daily: {}, decks: {}, keys: 0, paid: {} });
  const plain = value => !!value && typeof value === 'object' && !Array.isArray(value);
  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(key) || 'null');
      if (data && data.v === 1 && data.editions && typeof data.editions === 'object') {
        for (const part of ['daily', 'decks', 'paid']) if (!plain(data[part])) data[part] = {};
        data.keys = Number.isInteger(data.keys) && data.keys > 0 ? data.keys : 0; return data;
      }
    } catch { /* Read as damaged below. */ }
    // A damaged entry, or one a newer version wrote, is set aside before a fresh one takes its place.
    try { const raw = localStorage.getItem(key); if (raw && raw !== 'null') localStorage.setItem(key + '-backup', raw); } catch { /* Nothing more can be kept. */ }
    return blank();
  }
  function save(data) { try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch { return false; } }
  const shelf = (data, edition) => {
    const row = plain(data.editions[edition]) ? data.editions[edition] : data.editions[edition] = { cards: {}, book: null, info: null, own: [] };
    if (!plain(row.cards)) row.cards = {};
    return row;
  };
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
  // The cards a book may be built from: the cards won, and the cards of every sample deck collected (by beating its
  // cepter or with a key), as many copies of each as that deck holds. A collected deck's copies are shared, not added.
  function collection(edition, books) {
    const have = owned(edition);
    if (!Array.isArray(books)) return have;
    const data = decks();
    for (const b of books) {
      const deck = data.decks[b?.id] ? b.versions?.[edition]?.deck : null;
      if (!Array.isArray(deck)) continue;
      const copies = new Map(); for (const id of deck) copies.set(id, (copies.get(id) || 0) + 1);
      for (const [id, n] of copies) if ((have[id] || 0) < n) have[id] = n;
    }
    return have;
  }
  // A book is playable from the vault when every card in it is owned in at least that many copies.
  function covers(edition, deck, books) {
    const have = collection(edition, books), need = new Map();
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
  // The first match that sails a day's route is the one whose result counts, even when it is given up.
  function startDaily(date, run) {
    const data = load();
    if (!data.daily[date]) { data.daily[date] = { run, sailing: true }; save(data); }
  }
  function recordDaily(date, result, run) {
    const data = load(), begun = data.daily[date];
    const prior = !begun || begun.sailing && begun.run === run ? null : begun.sailing ? { won: false, abandoned: true, tries: 1, bestRounds: null, everWon: false } : begun;
    // The first sailing of the day is the record that counts; later ones only improve the best.
    data.daily[date] = prior
      ? { ...prior, tries: (prior.tries || 1) + 1, bestRounds: result.won ? Math.min(prior.bestRounds || Infinity, result.rounds) : prior.bestRounds || null, everWon: prior.everWon || result.won }
      : { ...result, tries: 1, bestRounds: result.won ? result.rounds : null, everWon: result.won };
    const dates = Object.keys(data.daily).sort();
    while (dates.length > 60) delete data.daily[dates.shift()];
    return save(data);
  }
  function readJSON(name) {
    try { return JSON.parse(localStorage.getItem(name)); } catch { return null; }
  }
  // Sample decks are a collection: one is owned once its cepter was beaten, or opened with a key. A win gives a key.
  // Decks a cepter already won with or last sailed with before the collection began are theirs from the start.
  function decks() {
    const data = load();
    if (data.adopted && data.adoptedLast) return data;
    if (!data.adopted) {
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const name = localStorage.key(i);
          if (!name?.startsWith('cept-new-seals-') && name !== 'cept-new-hub') continue;
          const prior = readJSON(name);
          const ids = name === 'cept-new-hub' ? Object.values(prior?.decks || {}).map(entry=>entry?.id) : Object.keys(prior || {});
          for (const id of ids) if (typeof id === 'string' && /^[a-f0-9]{16}$/.test(id)) data.decks[id] = 1;
        }
      } catch { /* The storage itself cannot be read. */ }
      data.adopted = true;
    }
    if (!data.adoptedLast) {
      try {
        const edition = localStorage.getItem('cept-new-last');
        if (['ps2','dc','saturn','ps1','saga','3ds','revolt','begins'].includes(edition)) {
          const match = readJSON('cept-new-match-' + edition);
          const voyage = match?.newVoyage;
          // Matches before collection locks had no chart revision. Later loaned decks stay loans.
          if (match?.version === 1 && voyage?.chart == null && /^[a-f0-9]{16}$/.test(voyage?.book || '')) {
            data.decks[voyage.book] = 1;
          }
        }
      } catch { /* An unreadable match has no deck to adopt. */ }
      data.adoptedLast = true;
    }
    save(data);
    return data;
  }
  function migrateDecks() { decks(); }
  function hasDeck(id) { return !!decks().decks[id]; }
  function deckCount() { return Object.keys(decks().decks).length; }
  function keys() { return decks().keys; }
  function grantDecks(ids) {
    const data = decks(), fresh = ids.filter(id => typeof id === 'string' && id !== 'own' && !data.decks[id]);
    for (const id of fresh) data.decks[id] = 1;
    if (fresh.length) save(data);
    return fresh;
  }
  function addKeys(n) { const data = decks(); data.keys += n; return save(data) ? data.keys : 0; }
  // What a finished match gave is kept with the collection itself, under the match's own name, so it is given once
  // however often the result is shown, in however many tabs. Null when the device could not keep it.
  function payment(run) { return load().paid[run] || null; }
  function pay(run, { deckIds, keyCount }) {
    const data = decks(); if (data.paid[run]?.spoils) return data.paid[run].spoils;
    const fresh = deckIds.filter(id => typeof id === 'string' && id !== 'own' && !data.decks[id]);
    for (const id of fresh) data.decks[id] = 1;
    data.keys += keyCount;
    data.paid[run] = { ...data.paid[run], spoils: { decks: fresh, keys: keyCount }, at: Date.now() };
    trim(data);
    return save(data) ? data.paid[run].spoils : null;
  }
  // One card of the offer, unless as many as may be chosen were chosen already.
  function take(run, edition, id, picks) {
    const data = decks(), row = shelf(data, edition), entry = data.paid[run] ??= { at: Date.now() }, taken = entry.taken ??= [];
    if (taken.length >= picks || taken.includes(id)) return taken;
    taken.push(id); row.cards[id] = (row.cards[id] || 0) + 1; row.won = (row.won || 0) + 1; trim(data);
    return save(data) ? taken : null;
  }
  function trim(data) {
    const runs = Object.entries(data.paid).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
    while (runs.length > 60) delete data.paid[runs.shift()[0]];
  }
  // Everything the expedition keeps on this device, as text to carry to another one.
  const travels = name => /^cept-new-(vault|hub|last|tips|clear-\d|seals-\d-\d+|stamps-\d-\d+|best-\d-\d+)$/.test(name);
  function exportText() {
    const entries = {};
    for (let i = 0; i < localStorage.length; i++) { const name = localStorage.key(i); if (travels(name)) entries[name] = localStorage.getItem(name); }
    return JSON.stringify({ game: 'new-culdcept', v: 1, entries });
  }
  // Takes such a text in place of what is kept here; nothing is changed unless all of it can be read.
  function importText(text) {
    let data; try { data = JSON.parse(text); } catch { return false; }
    if (data?.game !== 'new-culdcept' || data.v !== 1 || !plain(data.entries)) return false;
    const entries = Object.entries(data.entries);
    if (!entries.length || entries.length > 400 || entries.some(([name, value]) => !travels(name) || typeof value !== 'string' || value.length > 300000)) return false;
    try { const kept = JSON.parse(data.entries['cept-new-vault'] || 'null'); if (kept && (kept.v !== 1 || !plain(kept.editions))) return false; } catch { return false; }
    const before = JSON.parse(exportText()).entries;
    try {
      for (const name of Object.keys(before)) localStorage.removeItem(name);
      for (const [name, value] of entries) localStorage.setItem(name, value);
      return true;
    } catch {
      try { for (const [name] of entries) localStorage.removeItem(name); for (const [name, value] of Object.entries(before)) localStorage.setItem(name, value); } catch { /* The device keeps nothing. */ }
      return false;
    }
  }
  // Store the summary alongside the existing per-run receipt. A remounted result
  // panel or a second visit to the same save cannot count as a new victory.
  function career() {
    const c=load().career;
    return plain(c)&&plain(c.books)&&plain(c.marks)&&plain(c.rivals)&&Array.isArray(c.styles)&&c.styles.length===5&&c.styles.every(Number.isSafeInteger)&&Number.isSafeInteger(c.best)&&Number.isSafeInteger(c.streak)?c:
      {books:{},marks:{},rivals:{},streak:0,best:0,styles:[0,0,0,0,0]};
  }
  const trials=['6라운드 이내 두 곳 선점','레벨 3 영지 달성','침략 성공','이동 주문 두 번','호부 5개 확보','수비 성공','레벨 4 영지 달성','이동 주문 세 번','침략 두 번','호부 10개 확보','레벨 5 영지 달성','침략 후 수비 성공','두 곳 선점과 이동 주문 두 번','침략과 레벨 4 영지 달성'];
  function recordMatch(run,v,edition,won,winner,signals){
    if(!run||v.practice||!trials[v.stage])return null;
    const data=load(),entry=data.paid[run]??={at:Date.now()};
    if(entry.result)return entry.result;
    const c=data.career=career(),r=v.review||{},f=v.feats||{};
    const id=edition+'/'+v.book,route=edition+'/'+v.level+'/'+v.stage;
    const book=c.books[id]??={wins:0,games:0};
    const enemies=v.rivalBooks||[],rival=c.rivals[route];
    const revenge=!!(won&&rival&&enemies.some(b=>b.id===rival.id));
    if(revenge)delete c.rivals[route];
    if(!won&&enemies[winner-1])c.rivals[route]=enemies[winner-1];
    book.games++;if(won)book.wins++;
    c.streak=won?c.streak+1:0;c.best=Math.max(c.best,c.streak);
    const feats=signals.map((hit,i)=>{if(hit)c.styles[i]++;return !!hit;});
    const [early,hold,raid,trade]=feats;
    const meet=[early,r.defense>=3,raid,f.travel>=2,trade,hold,r.defense>=4,f.travel>=3,r.raids>=2,r.symbols>=10,r.defense>=5,raid&&hold,early&&f.travel>=2,raid&&r.defense>=4][v.stage];
    const badges=[];
    function earn(key,label,ok){if(ok&&!c.marks[key]){badges.push(label);c.marks[key]=true;}}
    earn('trial/'+v.stage,trials[v.stage],won&&meet);
    earn('revenge','설욕',revenge);
    earn('streak','3연승',c.streak>=3);
    earn('master/'+id,'덱 숙련',book.wins>=5);
    earn('elite/'+v.stage,'등대지기 '+(v.stage+1)+'장',won&&v.elite&&meet&&v.claimed?.[0]);
    c.last={won,stage:v.stage,book:v.book,prefer:!early?0:r.break?1:2};
    const result=entry.result={games:book.games,wins:book.wins,streak:c.streak,best:c.best,badges,revenge,met:!!meet,feats};
    trim(data);return save(data)?result:null;
  }
  function unlockWithKey(id) {
    const data = decks();
    if (data.decks[id]) return true;
    if (data.keys < 1) return false;
    data.keys--; data.decks[id] = 1;
    return save(data);
  }
  return { trials, career, recordMatch, open, owned, collection, grant, book, setBook, summary, covers, today, hash, dailyPlan, dailyResult, startDaily, recordDaily, payment, pay, take, exportText, importText, migrateDecks, hasDeck, deckCount, keys, grantDecks, addKeys, unlockWithKey };
})();
if (typeof module !== 'undefined') module.exports = NewVault;
