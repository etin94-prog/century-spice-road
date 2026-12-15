const E=require('../dist/cept-engine'),lab=require('../dist/cept-lab-core'),assert=require('node:assert/strict');
const pairs={};
for(const ed of ['saturn','ps1','dc','ps2']){
 const C=E.createEdition(ed),L=lab(C);
 for(const i of L.all){
  const k=L.key(i);if(!k)continue;
  const c=C.cards[i];
  (pairs[k]??={})[ed]=[c.cost,c.st,c.hp,c.catalog?.ability];
 }
 if(['saturn','ps1'].includes(ed)){
  const banned=C.cards.flatMap((c,i)=>!c.unlisted&&c.catalogOnly?[i]:[]);
  assert.equal(banned.length,ed==='saturn'?3:2);
  for(const id of banned){
   const book=C.presets.intro.slice();assert.ok(C.validBook(book));
   book[0]=id;assert.ok(!C.validBook(book));
  }
 }else{
  const id=k=>L.all.find(i=>L.key(i)===k);
  for(const right of [null,id('necroscarab')]){
   const r=L.run({...L.defaults,defender:id('cornfolk'),right},true);
   assert.equal(r.game.players[1].cash,9000+(right==null||ed==='dc'?200:0)-(C.cards[right]?.cost||0));
   assert.equal(L.key(r.battle.finalForms[1]),right==null?'cornfolk':'zombie');
  }
  if(ed==='dc')for(let i=1;i<=39;i++){
   const s=C.start(2,2,0,'dc-'+i);
   assert.deepEqual(s.prices,C.maps[s.mapId].initialSymbolPrices||s.prices.map(()=>10));
  }
 }
}
const changes=Object.fromEntries(Object.entries(pairs).filter(([k,v])=>new Set(Object.values(v).map(x=>JSON.stringify(x))).size>1));
require('fs').writeFileSync(process.argv[2],JSON.stringify(changes,null,2));
console.log('Book exclusions, opening symbols, revival and inheritance OK.',Object.keys(changes).length,'different entries');
