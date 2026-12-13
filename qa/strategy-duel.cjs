// node qa/strategy-duel.cjs splendor|century|catan [deals] [seed] [mode] [players]
const fs=require('node:fs'),assert=require('node:assert/strict');
const [group,count='5',offset='12001',only,players]=process.argv.slice(2);
const modes={splendor:['base','posts','cities','forts','orient'],century:[1,2,3,12,13,123],catan:['classic','friendly','ports','sea','knights']};
function engine(names,fields){
  const src=names.split(' ').map(f=>fs.readFileSync('dist/'+f+'.js','utf8')).join('\n');
  return Function(src+'\nreturn {apply,chooseMove,'+fields+'}')();
}
function rng(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);}
const island=group==='catan',gem=group==='splendor';
assert(modes[group]&&Number.isInteger(+count)&&+count>0&&Number.isSafeInteger(+offset));
let total=0,diff=0;
for(const mode of modes[group]){
  if(only&&String(mode)!==only)continue;
  const e=island?require('../dist/catan-engine.js'):gem?engine('splendor-data splendor-engine splendor-expansions','newGame,rankings'):
    mode===1?engine('cards game strategy','newGame,standings'):mode<10?engine('expedition-data expedition-engine expedition-ai','newExpedition,expRanks'):
    engine('cards expedition-data expedition-engine combinations combination-ai expedition-ai','newMix,expRanks');
  let games=0,steps=0,peak=0,win=0,hard=0;
  for(const n of island?[3,4]:[2,3,4]){
    if(players&&+players!==n)continue;
    let share=0,variance=0,mean=0;
    for(let s=0;s<+count;s++){
      const previous=share;
      for(let hero=0;hero<n;hero++){
        const seed=+offset+s+n*100000,level=i=>i===hero?'Hell':'Hard';
        const bots=Array.from({length:n-1},(_,i)=>level(i+1));
        const random=rng(seed);
        Math.random=random;
        const g=island?e.start(mode,n,1):gem||mode===1?e.newGame(bots,random,mode):mode<10?e.newExpedition(mode,bots,random):e.newMix(mode,bots,random);
        const noise=rng(seed+123456);
        for(let k=0;island?g.phase!=='over':!g.over;k++){
          assert(k<(island?8000:900),JSON.stringify({mode,n,seed,hero,k}));
          const t=performance.now();
          const seat=island?e.actor(g):g.turn;
          if(process.env.QA_MASK==='1'&&hero===seat&&k%3===0){
            // Identical public state and decision randomness, different hidden contents.
            const masked=structuredClone(g);
            for(const pile of [masked.deck,masked.merchants,masked.merchantDeck,...masked.decks||[],...masked.progressDecks||[]])pile?.reverse();
            masked.players.forEach((p,j)=>{
              if(j===seat)return;
              if(gem)p.held=p.held.map(id=>(id+1)%90);
              if(island){p.dev.reverse();p.fresh.reverse();}
            });
            const pick=s=>{Math.random=rng(seed+k);return island?e.ai(s,'Hell'):e.chooseMove(s,'Hell');};
            assert.deepEqual(pick(masked),pick(g),JSON.stringify({mode,n,seed,k,seat}));
          }
          Math.random=noise;
          const move=island?e.ai(g,level(e.actor(g))):e.chooseMove(g,level(g.turn));
          peak=Math.max(peak,performance.now()-t);
          Math.random=random;
          assert(island?e.play(g,move):e.apply(g,move),JSON.stringify({mode,n,seed,hero,k,move}));steps++;
        }
        const winners=island?[g.winner]:gem?e.rankings(g).filter(x=>x.rank===1).map(x=>x.i):[(mode===1?e.standings(g):e.expRanks(g))[0].i];
        if(winners.includes(hero))share+=1/winners.length;
      }
      // Seats sharing the same deal are paired, not independent samples.
      const gap=(share-previous-1)/(n-1);
      const delta=gap-mean;
      mean+=delta/(s+1);
      variance+=delta*(gap-mean);
    }
    const hands=n*count;
    games+=hands;win+=share;hard+=(hands-share)/(n-1);
    const margin=1.96*Math.sqrt(variance/(count*(count-1)));
    const pct=x=>(x*100).toFixed(2);
    console.log(mode,n,hands,share.toFixed(2),((hands-share)/(n-1)).toFixed(2),
      'gap pp',pct(mean),count>=30&&margin>0?'approx. 95% CI '+pct(Math.max(-1/(n-1),mean-margin))+'..'+pct(Math.min(1,mean+margin)):'');
  }
  console.log(mode,'games',games,'Hell',win.toFixed(2),'Hard/seat',hard.toFixed(2),'steps',steps,'peak ms',peak.toFixed(1));
  total+=games;diff+=win-hard;
}
assert(total>0);console.log(group,total,'gap pp',(diff*100/total).toFixed(2));