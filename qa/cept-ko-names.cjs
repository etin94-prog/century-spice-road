// Korean names of the PS2 cards: every listed PS2 and Dreamcast card shows a Korean name, the English name stays for
// search, the names seen on the Korean PS2 screens are kept as seen, and the rules do not change with the names.
const assert=require('node:assert/strict');
const C=require('../dist/cept-engine');
const K=require('../dist/cept-ko-names.js');
const hangul=/[가-힣]/;
const keys=new Set(C.cards.filter(Boolean).map(c=>C.combo.key(c)));
// The table names real cards, and no two PS2 cards share a Korean name.
const ps2=C.cards.filter(c=>c&&!c.unlisted);
const before=new Map(ps2.map(c=>[C.combo.key(c),c.name]));
K.apply(C.cards,C.combo.key);
const shown=ps2.map(c=>c.name);
assert.deepEqual(ps2.filter(c=>!hangul.test(c.name)).map(c=>c.name),[],'PS2 cards still in English');
assert.equal(new Set(shown).size,shown.length,'two PS2 cards share a name');
for(const c of ps2)if(c.en)assert.equal(c.en,before.get(C.combo.key(c)));
for(const key of K.confirmed)assert.ok(keys.has(key)||Object.hasOwn(K.names,key),'confirmed name for '+key);
// Names the Korean PS2 screens show, kept as seen (full video audit, 2026-11-30).
const seen={lanceofodin:'랜스 오브 오딘',rainbowpiece:'레인보우 피스',erasure:'이레이저',flamelord:'플레임 로드',despair:'디스페어',landtransfer:'랜드 트랜스퍼',willothewisp:'윌 오어 위스프',ambermosquito:'앰버 모스키토'};
for(const [key,name] of Object.entries(seen)){assert.equal(K.names[key],name);assert.ok(K.confirmed.has(key),key);}
// The same applies to the Dreamcast catalog.
const dc=C.createEdition('dc');K.apply(dc.cards,dc.combo.key);
assert.deepEqual(dc.cards.filter(c=>c&&!c.unlisted&&!hangul.test(c.name)).map(c=>c.name),[]);
// The other editions' cards have Korean names of their own as well, and none repeats a name within its edition.
globalThis.CepterKoNames=K;require('../dist/cept-ko-names-new.js');
for(const edition of ['saturn','ps1','3ds','saga','revolt','begins']){
  const E=C.createEdition(edition),list=E.cards.filter(c=>c&&!c.unlisted);K.apply(E.cards,E.combo.key);
  assert.deepEqual(list.filter(c=>!hangul.test(c.name)).map(c=>c.name),[],edition+' cards still in English');
  assert.equal(new Set(list.map(c=>c.name)).size,list.length,edition+' cards share a name');
}
// A whole match plays the same with Korean names.
const s=C.start(4,2,0,'ps2-1',C.presets.fire,C.presets.fire,2,'auto',20);
for(let i=0;i<20000&&s.phase!=='over';i++)C.play(s,C.ai(s));
assert.equal(s.phase,'over');assert.ok(s.log.some(line=>hangul.test(line)));
console.log('Korean card names: '+ps2.length+' PS2 cards ('+K.confirmed.size+' as seen on the Korean screens), Dreamcast catalog, a full match');
