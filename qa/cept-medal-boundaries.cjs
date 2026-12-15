const C=require('../dist/cept-engine'),P=require('../dist/cept-ps2-progress'),assert=require('node:assert/strict'),cool=require('./cept-capacity.cjs');
const copy=x=>JSON.parse(JSON.stringify(x)),out=[],find=f=>C.cards.findIndex(f),fighter=find(c=>C.combo.key(c)==='fighter');
let profile=P.initial();
for(const replay of [false,true])for(const stage of P.stages()){
 cool();
 const g=P.start(C,profile,stage),names=g.players.map(p=>p.name);
 Object.assign(g,{phase:'over',winner:1,reward:[fighter]});
 const lost=P.finish(C,profile,g);
 assert.deepEqual(lost.cleared,profile.cleared);
 assert.equal(lost.wins,profile.wins);
 const retry=P.start(C,copy(lost),stage,undefined,{},g.ps2Story.ally,copy(g.ps2Story));
 assert.deepEqual(retry.players.map(p=>[p.name,p.template]),g.players.map(p=>[p.name,p.template]));
 Object.assign(retry,{phase:'over',winner:0,reward:[fighter]});
 profile=copy(P.finish(C,lost,retry));
 assert.equal(profile.recent.first,!replay);
 assert.equal(profile.cards.fighter,(lost.cards.fighter||0)+1);
 assert.equal(P.finish(C,profile,copy(retry)),null);
 out.push({stage,replay,names,retry:retry.players.map(p=>p.name),extra:profile.recent.extra,received:profile.cards.fighter});
 if(profile.awaitingCompanion)profile=P.chooseCompanion(profile,'leo');
}
assert.equal(profile.cleared.length,16);
const limits={15:['allIdols'],22:['quakeLevels',4],23:['powderDragon'],24:['bundleGears',3],25:['exiled'],26:['allGooba'],27:['allPowder'],36:['largestToll',3000],37:['paid',3000],38:['receipts',20],39:['payments',20],43:['tollBankruptedRival'],44:['tollBankruptedPlayer'],45:['captures',20],46:['defenses',20],47:['massDefeat',10],48:['threeOnes'],49:['peakST',200],50:['peakHP',200]};
for(let i=1;i<=50;i++)for(const pass of [false,true]){
 cool();
 const p=P.initial(),g=P.start(C,p,1),s=g.ps2Story,a=s.stats,h=g.players[0],b=g.players[1],t=g.tiles[0],below=pass?0:1;
 p.starterSaved=true;
 Object.assign(g,{phase:'over',winner:0,reward:[]});
 if(limits[i]){
   const [k,v]=limits[i];a[k]=v?v-below:pass;
 }else if(i===1)p.cleared=P.stages().slice(1,16-below);
 else if(i<=3)p.cards.fighter=(i-1)*500-below;
 else if(i<=6){
   const all=C.cards.filter(c=>c.catalog&&!c.unlisted&&c.catalog.rarity!=='E'&&c.kind===['creature','item','spell'][i-4]);
   for(const c of all.slice(below))p.cards[C.combo.key(c)]=1;
 }else if(i<=10){
   s.trial=['two','three','friendship','sudden'][i-7];
   if(i===7)a.usedSymbols=!pass;
   if(i===8)g.winner=below;
   if(i===9)a.allyPaid=!pass;
   if(i===10)g.endReason=pass?'suddenDeath':'goal';
 }else if(i===11){b.name='Zeneth · Ruedo';h.cash=b.cash+5000-below}
 else if(i<=13)p.wins=(i===12?49:99)-below;
 else if(i===14)h.cash=90000-below;
 else if(i===16){p.cleared=[1];s.stage=3;g.winner=1;h.cash=99+below}
 else if(i<=19){
   const kind=['creature','item','spell'][i-17];
   h.template=Array(50).fill(find(c=>c.kind!==kind));
   if(!pass&&i!==18)h.template[0]=find(c=>c.kind===kind);
   a.received=10000-below;
 }else if(i===20){h.template=Array.from({length:50},(_,j)=>j+13);if(!pass)h.template[0]=14}
 else if(i===21){h.template=[fighter];if(!pass)h.template.push(find(c=>c.kind==='creature'&&c.element===0))}
 else if(i<=30){h.cash=10000-below;h.template=Array(50).fill(find(c=>c.catalog?.rarity===['N','S','R'][i-28]))}
 else if(i===31)t.level=1+below;
 else if(i===32)h.symbols[0]=below;
 else if(i===33)t.owner=pass?-1:1;
 else if(i===34)for(const land of g.tiles.slice(0,10-below))Object.assign(land,{type:0,area:0,owner:0});
 else if(i===35)Object.assign(t,{owner:0,level:5-below});
 else if(i===40)a.payments=below;
 else if(i===41)g.round=20+below;
 else if(i===42){h.symbols[0]=30;g.prices[0]=100-below}
 else throw Error(i);
 const result=copy(P.finish(C,p,g));
 assert.equal(result.medals.includes(i),pass,'medal '+i+' pass='+pass);
 assert.equal(P.finish(C,result,copy(g)),null);
 if(pass){
   s.id+='next';
   const again=P.finish(C,result,copy(g));
   assert.equal(again.medals.filter(x=>x===i).length,1);
   assert.ok(!again.recent.medals.includes(i));
 }
}
require('fs').writeFileSync(process.argv[2],JSON.stringify(out,null,2));
console.log('32 routes, 50 medals below/earned/reload/repeat OK');
// The final milestone must count at the same settlement.
{
 const p=P.initial(),g=P.start(C,p,1);
 p.medals=Array.from({length:44},(_,j)=>j+1);
 for(const c of C.cards)if(c.catalog&&!c.unlisted&&c.catalog.rarity!=='E')p.cards[C.combo.key(c)]=1;
 Object.assign(g,{phase:'over',winner:0,reward:[]});
 g.ps2Story.stats.captures=20;
 assert.ok(P.finish(C,p,g).extra.includes('soltis'),'Soltis at 45th medal');
}
