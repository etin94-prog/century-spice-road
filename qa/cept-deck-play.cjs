// Deck-dependent play: computers lean with their books, and expedition books are built from the whole collection.
// node qa/cept-deck-play.cjs
const assert=require('node:assert/strict');
const base=require('../dist/cept-engine');
const W=require('../dist/cept-new-world');
const books=require('../dist/cept-new-books.json');

// 1. Leanings follow the book.
const C=base.createEdition('ps2');
const ps2=books.filter(b=>b.versions.ps2).map(b=>({id:b.id,...b.versions.ps2}));
const styles=ps2.map(b=>C.deckStyle(b.deck));
for(const st of styles)for(const k of ['raid','tower','chain','spell','move','symbol'])assert(st[k]>=0&&st[k]<=1,k);
const top=k=>Math.max(...styles.map(st=>st[k])),low=k=>Math.min(...styles.map(st=>st[k]));
for(const k of ['raid','tower','chain','spell','move'])assert(top(k)===1&&low(k)===0,'the bundled books spread over '+k);
assert.equal(C.deckStyle(ps2[0].deck),C.deckStyle(ps2[0].deck),'a book\'s leaning is worked out once');
console.log('leanings spread over the '+ps2.length+' PS2 books');

// 2. Leaning makes play depend more on the deck, measured on the same seeds with leaning on and off.
const mix=require('./cept-tactics-mix.cjs');
const measure=style=>{process.env.CEPT_MIX_STYLE=style;return mix.run('ps2',200,2,551200);};
const off=measure('off'),on=measure('on');
delete process.env.CEPT_MIX_STYLE;
assert(on.deckExplains.invade-off.deckExplains.invade>=.06,'invasions depend on the deck: '+off.deckExplains.invade+' → '+on.deckExplains.invade);
assert(on.deckExplainsMean>off.deckExplainsMean,'actions overall depend more on the deck');
console.log('deck explains invasions '+off.deckExplains.invade+' → '+on.deckExplains.invade+', all actions '+off.deckExplainsMean+' → '+on.deckExplainsMean);

// 3. A collected deck lends its cards; copies outside the collection stay limited.
const store=new Map();
global.localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k),key:i=>[...store.keys()][i],get length(){return store.size;}};
const V=require('../dist/cept-new-vault');
const starter=ps2[0].deck,other=ps2.find(b=>b.deck.some(id=>!starter.includes(id)));
V.open('ps2',starter);
const fresh=other.deck.find(id=>!starter.includes(id));
assert(!V.collection('ps2',books)[fresh],'a deck not yet collected lends nothing');
assert(!V.covers('ps2',other.deck,books));
V.grantDecks([other.id]);
const pool=V.collection('ps2',books),need=other.deck.filter(id=>id===fresh).length;
assert.equal(pool[fresh],need,'a collected deck lends as many copies as it holds');
assert(V.covers('ps2',other.deck,books),'a collected deck can be played as one\'s own book');
assert(!V.covers('ps2',other.deck),'without the list of decks only won cards count');
assert.equal(W.outsideCopies(starter,other.deck,pool),0,'swapping to collected cards costs nothing');
assert(W.outsideCopies(starter,other.deck,V.owned('ps2'))>3,'the same swap from outside the collection is limited');
assert.equal(W.outsideCopies([1,1,2],[1,2,2],{}),1);
assert.equal(W.outsideCopies([1,1,2],[1,2,2],{2:2}),0);
console.log('collected decks lend their cards to the own book and to rematch swaps');
console.log('deck play OK');
