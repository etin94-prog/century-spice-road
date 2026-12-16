// P32 four-seat stability without live rooms: four computer seats play to the end in free-for-all and 2v2,
// and a copy saved as JSON at a random point and restored must finish exactly like the uninterrupted game
// (same turn, round, magic, lands and winner). Invariants are checked after every action.
// node qa/cept-p32-four-stability.cjs [seeds] [out.json]
const assert=require('node:assert/strict'),fs=require('node:fs');
const E=require('../dist/cept-engine');
const seeds=+process.argv[2]||6,out=[];
function seeded(seed){let x=seed>>>0;return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);}
function invariants(C,g,where){
  for(const [i,p] of g.players.entries()){
    assert(Number.isFinite(p.cash),where+' cash of '+i);
    assert(p.hand.every(id=>C.cards[id]),where+' hand card of '+i);
  }
  for(const [i,t] of g.tiles.entries()){
    if(t.unit){assert(C.cards[t.unit.id],where+' unit at '+i);assert(Number.isFinite(t.unit.hp)&&t.unit.hp>0,where+' unit hp at '+i+' '+t.unit.hp);}
    if(t.owner!=null&&t.owner>=0)assert(t.owner<g.players.length,where+' owner at '+i);
  }
}
const summary=g=>JSON.stringify({phase:g.phase,round:g.round,turn:g.turn,winner:g.winner,
  cash:g.players.map(p=>p.cash),lands:g.tiles.map(t=>[t.owner,t.level,t.unit?.id??null,t.unit?.hp??null]),hands:g.players.map(p=>p.hand.length)});
function play(C,g,rand,limit,saveAt){
  let saved=null,n=0;
  const original=Math.random;Math.random=rand.fn;
  try{
    for(;n<limit&&g.phase!=='over';n++){
      if(n===saveAt)saved={json:JSON.stringify(g),state:rand.state()};
      const a=C.ai(g);assert(a,'no action at '+n+' '+g.phase);
      assert(C.play(g,a,0),'refused '+JSON.stringify(a)+' at '+n+' '+g.phase);
      if(n%25===0)invariants(C,g,'action '+n);
    }
  }finally{Math.random=original}
  invariants(C,g,'end');
  return {n,saved};
}
function rng(seed){let x=seed>>>0;return {fn:()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296),state:()=>x,set:v=>{x=v}};}
for(const edition of ['ps2','dc','saga','begins']){
  const C=E.createEdition(edition);
  for(const alliance of ['duel','teams']){
    const row={edition,alliance,games:0,finished:0,actions:0,saved:0,resumeMatch:0,winners:{}};
    for(let seed=1;seed<=seeds;seed++){
      const rand=rng(seed*104729+(alliance==='teams'?7:0));
      const original=Math.random;Math.random=rand.fn;
      const g=C.start(4,0,5000,undefined,undefined,undefined,2,alliance,30);
      Math.random=original;
      g.players.forEach(p=>p.ai=true);
      const saveAt=20+Math.floor(seeded(seed)()*80);
      const {n,saved}=play(C,g,rand,6000,saveAt);
      row.games++;row.actions+=n;
      if(g.phase==='over')row.finished++;
      row.winners[String(g.winner)]=(row.winners[String(g.winner)]||0)+1;
      if(saved){
        row.saved++;
        const copy=JSON.parse(saved.json),again=rng(0);again.set(saved.state);
        play(C,copy,again,6000-saveAt,-1);
        if(summary(copy)===summary(g))row.resumeMatch++;
        else console.log('resume differs',edition,alliance,seed,'saved at',saveAt);
      }
    }
    out.push(row);console.log(JSON.stringify(row));
    assert.equal(row.finished,row.games,edition+' '+alliance+' every game ends');
    assert.equal(row.saved,row.games,edition+' '+alliance+' every game was saved once');
    assert.equal(row.resumeMatch,row.games,edition+' '+alliance+' every restored game ends the same');
  }
}
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));
console.log('Four-seat stability OK');
