// Paired deals. Rotate the sole Hell player across every seat, with the
// same initial pack each time. Each seed, not each seat, is one sample.
const H=require('../dist/hula.js');
const assert=require('node:assert/strict');
const count=Number(process.argv[2]||3000);
const start=Number(process.argv[3]||910001);
assert(Number.isSafeInteger(count)&&count>=2&&Number.isSafeInteger(start));
function deal(n,seed){
  const random=Math.random;
  try{
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    return H.start(n);
  }finally{Math.random=random;}
}
let passed=true;
for(const n of [2,3,4]){
  let sum=0,squares=0,solo=0,ties=0,steps=0;
  for(let seed=start;seed<start+count;seed++){
    let share=0;
    for(let hero=0;hero<n;hero++){
      const level=k=>k===hero?'Hell':'Hard';
      const g=deal(n,seed);
      for(let i=0;g.phase!=='result';i++){
        assert(i<400);
        let a=H.ai(g,level(g.turn));
        // Same priority as the UI, with all seats (including zero) automated.
        if(a.kind==='draw')for(let j=1;j<n;j++){
          const k=(g.turn+j)%n;
          const call=H.callMove(g,k,level(k));
          if(call){a={...call,seat:k};break;}
        }
        assert(H.play(g,a));steps++;
      }
      assert.equal(new Set([...g.deck,...g.discard,...g.groups.flatMap(m=>m.cards),...g.players.flatMap(p=>p.cards)]).size,52);
      if(g.winners.length>1)ties++;
      if(g.winners.includes(hero)){
        share+=1/g.winners.length;
        if(g.winners.length===1)solo++;
      }
    }
    const diff=(share-1)/(n-1);
    sum+=diff;squares+=diff*diff;
  }
  const gap=sum/count;
  const margin=1.96*Math.sqrt((squares-sum*gap)/(count*(count-1)));
  const hard=(1-gap)/n,hell=hard+gap;
  const pct=x=>(100*x).toFixed(2);
  console.log({n,start,count,games:n*count,steps,solo,ties,hell:pct(hell),hardPerSeat:pct(hard),
    gap:pct(gap),ci95:[pct(gap-margin),pct(gap+margin)]});
  if(gap-margin<=0)passed=false;
}
if(!passed)process.exitCode=1;
