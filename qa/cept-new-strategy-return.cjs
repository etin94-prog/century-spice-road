const W=require('../dist/cept-new-world'),C=require('../dist/cept-engine').createEdition('ps2'),assert=require('node:assert/strict'),cool=require('./cept-capacity.cjs');
W.install(C);
const pool=require('../dist/cept-new-books.json').filter(b=>b.versions.ps2||b.compatible?.ps2).map(b=>({id:b.id,...(b.versions.ps2||b.compatible.ps2)}));
const random=Math.random;
for(const stage of [0,6,13])for(const id of ['9a8c52d09390e328','e9b4f662d28b4cc6']){
 const b=pool.find(b=>b.id===id),map='new-'+(stage+1),rivals=W.rivals(pool,b,C.maps[map],stage,1,1+(stage>=4)+(stage>=9));
 let won=false;
 for(let attempt=0;attempt<50&&!won;attempt++){
  cool();let seed=29100+attempt;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const g=C.start(1+rivals.length,1,0,map,b.deck,rivals[0].deck,1,'duel',W.rounds(stage));
  rivals.forEach((r,i)=>assert(C.setOpeningBook(g,i+1,r.deck,true)));
  W.provision(C,g,1);g.players[0].ai=true;
  g.newVoyage={stage,level:1,book:id,roles:[null,...rivals.map(W.intent)]};
  for(let n=0;n<16&&g.phase!=='over';n++)assert(C.play(g,C.ai(g)));
  const snapshot=JSON.stringify(g),checkpoint=seed;
  const finish=s=>{
   seed=checkpoint;
   for(let n=0;n<10000&&s.phase!=='over';n++)assert(C.play(s,C.ai(s)));
   assert.equal(s.phase,'over');
   return [C.outcome(s).winners,s.round,s.players.map((p,i)=>C.total(s,i)),W.reviewLines(s)];
  };
  const result=finish(g);assert.deepEqual(finish(JSON.parse(snapshot)),result);
  won=result[0].length===1&&result[0][0]===0;
  if(won)console.log(stage+1,b.name,'win in round',result[1],'seed',29100+attempt);
 }
 assert(won);
}
Math.random=random;
const g={winner:1,newVoyage:{review:{early:0,defense:0,raids:0,symbols:0,moves:0,failedAttack:{round:9,at:4,hp:20}}},players:[{cash:140,name:'P1'},{name:'P2'}],round:8};
W.tollEvent(g,350,2,0,1,[400,100],[50,450]);
W.tollEvent(g,700,6,1,0,[50,450],[750,0]);
const lines=W.reviewLines(g).join(' ');
for(const msg of ['140G','3번 영지 통행료 350G','상대 잔여 HP 20'])assert(lines.includes(msg));
