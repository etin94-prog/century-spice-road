// Match pacing, AI-only: how often the goal is reached, and how often a match ends on the round limit with the goal
// already in hand. usage: node qa/sim/cept-pacing-sim.cjs [root=.] [gamesPerMap=3] [editions]
const path=require('path');const [root='.',per='3',eds='ps2,ps1,saga,dc']=process.argv.slice(2);
const E=require(path.resolve(root,'dist/cept-engine'));
for(const ed of eds.split(',')){
  const C=ed==='ps2'?E:E.createEdition(ed);const maps=Object.keys(C.maps).filter(k=>ed!=='ps2'||/^ps2-\d+$/.test(k));
  const deck=C.presets.fire||Object.values(C.presets)[0];let games=0,held=0,heldLimit=0,goal=0,rounds=[],late=[];
  for(const mapId of maps)for(let g=0;g<+per;g++){
    let s;try{s=C.start(2+((g+mapId.length)%3),0,0,mapId,deck,deck,2,'auto',40);}catch(e){continue;}
    games++;let firstHeld=null;
    for(let step=0;step<20000&&s.phase!=='over';step++){C.play(s,C.ai(s));if(firstHeld==null&&s.players.some((_,i)=>C.total(s,i)>=s.target))firstHeld=s.round;}
    rounds.push(s.round);
    if(firstHeld!=null){held++;late.push(s.round-firstHeld);if(s.endReason==='roundLimit')heldLimit++;}
    if(s.phase==='over'&&!s.endReason)goal++;
  }
  const med=a=>a.length?a.slice().sort((x,y)=>x-y)[a.length>>1]:0;
  console.log(ed.padEnd(5),'games',games,'goal wins',goal,'goal held',held,'held→round limit',heldLimit,'rounds from goal to end (median)',med(late),'rounds median',med(rounds));
}
