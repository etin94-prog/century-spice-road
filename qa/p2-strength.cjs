// Paired seat rotations vs the exact pre-P2 revision. Run from repository root.
// node qa/p2-strength.cjs 2,12,13,123 20 53951 2,3,4
'use strict';
const os=require('os'),fs=require('fs'),assert=require('assert/strict');
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
const ref=process.env.P2_REF||'1a4bd29e',cache=new Map(),rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
const [games,N='10',seed0='9393',seats='2,3,4']=process.argv.slice(2);
assert(Number.isSafeInteger(+N)&&+N>1&&Number.isSafeInteger(+seed0));
assert(seats.split(',').every(n=>['2','3','4'].includes(n)));
function read(file,old){
 const path='dist/'+file+(file.endsWith('mjs')?'':'.js'),key=old+path;
 if(!cache.has(key))cache.set(key,old&&!process.env.AGAINST?require('child_process').execFileSync('git',['show',ref+':'+path],{encoding:'utf8'}):fs.readFileSync(path,'utf8'));
 return cache.get(key);
}
function load(game,old){
 if(+game||game==='splendor'){
  const files=game==='splendor'?'splendor-data splendor-engine':game==='1'?'cards game strategy':+game>10?'cards expedition-data expedition-engine combinations combination-ai expedition-ai':'expedition-data expedition-engine expedition-ai';
  const api=game==='splendor'?'newGame,rank:rankings'+(old?'':',forcedPass'):game==='1'?'newGame,rank:standings':(+game>10?'newGame:newMix':'newGame:newExpedition')+',rank:expRanks';
  return Function(files.split(' ').map(f=>read(f,old&&/strategy|ai$|splendor-engine/.test(f))).join('\n')+'\nreturn {apply,chooseMove,'+api+'}')();
 }
 const file=({nl:'poker',blackjack:'blackjack-engine',catan:'catan-engine',gostop:'gostop-engine.mjs'})[game]||game;
 let src=read(file,old);
 // Optional acceleration for long runs. Share only the seven-card score
 // function after checking it against the reference showdown evaluator.
 if(old&&process.env.P2_FAST==='1'&&file==='poker'){
   const now=read('poker',false);
   const fast=now.slice(now.indexOf('  function runHigh('),now.indexOf('  const streets='));
   assert(fast.includes('function trialScore'));
   src=src.replace('  const streets=',fast+'  const streets=')
     .replace('const own=evaluate([...p.cards,...board]).score','const own=trialScore(p.cards[0],p.cards[1],board)')
     .replace('const score=evaluate([take(),take(),...board]).score','const score=trialScore(take(),take(),board)');
 }
 // Route all four exchanges through the correct team's policy.
 if(game==='tichu'&&!old){
   const hook='return giftsFor(p,lv)',call="if(!p.call&&lv!=='Hell'&&";
   assert(src.includes(hook)&&src.includes(call));
   src=src.replace(hook,'return (j+1)%2===match.team?giftsFor(p,lv):match.oldGift(p,lv)')
     // Only a policy with callSmall defers Hell's declaration to its first turn.
     .replace(call,"if(!p.call&&(((j+1)%2===match.team||match.baseNew)?lv!=='Hell':true)&&");
 }
 if(game==='gostop')return Function(src.replace(/export /g,'')+'\nreturn {start,ai,play}')();
 const m={exports:{}};
 Function('module','require','match',src)(m,require('module').createRequire(require('path').resolve('dist/'+file+'.js')),match);
 return m.exports;
}
const levels=['Easy','Medium','Hard','Hell'];
const grade=process.env.GRADE||'Hell',base=process.env.AGAINST||'Hell';
assert(levels.includes(grade)&&levels.includes(base));
const match={grade};
if(process.env.AGAINST)console.log(grade,'vs',base);
let game,A,B,times,chips,oldChips,sessionA,sessionB;
// Compare combo 13's deterministic decisions once per identical move history.
// Each rotation replays every action through apply. No cache across seeds.
let tree;
function route(seed,h,n){
 const random=Math.random=rng(seed);
 const g=A.newGame(13,Array(n-1).fill('Hell'),random);
 if(h===0)tree={};
 let node=tree;
 for(let j=0;j<3000;j++){
  if(g.over)return +(A.rank(g)[0].i===h);
  const hero=g.turn===h,key=hero?'candidate':'reference';
  Math.random=rng(seed+j*7919);
  if(!node[key]){
   const start=performance.now();
   node[key]=(hero?A:B).chooseMove(g,'Hell');
   if(hero)times.push(performance.now()-start);
  }
  Math.random=random;
  const a=node[key],path=JSON.stringify(a);
  assert(A.apply(g,structuredClone(a)),path);
  node=node[path]??={};
 }
 throw Error([seed,h,n].join('/'));
}
function board(seed,h,n){
 if(game==="13"&&process.env.P2_TREE==="1"&&!process.env.P2_HARD)return route(seed,h,n);
 const random=Math.random=rng(seed),roles=Array(n-1).fill('Hell');
 const g=game==='catan'?A.start(process.env.ISLAND||'classic',n):+game>1?A.newGame(+game,roles,random):A.newGame(roles,random);
 for(let j=0;j<3000;j++){
  if(game==='catan'){if(g.phase==='over')return +(g.winner===h)}
  else if(g.over){const rows=A.rank(g),w=rows.filter((r,i)=>!i||r.rank===1);return w.some(r=>r.i===h)?1/w.length:0}
  const hero=(game==='catan'?A.actor(g):g.turn)===h,e=hero?A:B;
  Math.random=rng(seed+j*7919);
  const start=performance.now();
  // Same mandatory pass for both versions. The original bot can return null.
  const a=A.forcedPass?.(g)?{kind:'take',take:[],i:0}:(e.ai||e.chooseMove)(g,hero?grade:process.env.P2_HARD?'Hard':base);
  if(hero)times.push(performance.now()-start);
  Math.random=random;
  assert((A.play||A.apply)(g,a),JSON.stringify({game,seed,h,j,a}));
 }
 throw Error([game,seed,h,n].join('/'));
}
function hula(seed,h,n){
 Math.random=rng(seed);
 const g=A.start(n);
 for(let j=0;g.phase!=='result';j++){
  assert(j<400);
  let a=(g.turn===h?A:B).ai(g,g.turn===h?grade:base);
  if(a.kind==='draw')for(let k=1;k<n;k++){
   const i=(g.turn+k)%n,call=(i===h?A:B).callMove(g,i,i===h?grade:base);
   if(call){a={...call,seat:i};break}
  }
  assert(A.play(g,a));
 }
 return g.winners.includes(h)?1/g.winners.length:0;
}
const full=process.env.P2_FULL==='1';
function tichu(seed,h){
 let g;
 for(let round=0;round<200;round++){
 Math.random=rng(seed+Math.imul(round,0x9e3779b9));
 if(!round)g=A.start();else A.deal(g);
 const strength=hand=>hand.reduce((s,c)=>s+(c===A.DR?3:c===A.PH?2:A.rank(c)>=13?1:0),0);
 match.team=h;match.oldGift=B.giftsFor;match.baseNew=!!B.callSmall;
 const own=h===0?A:B,lv0=h===0?grade:base;
 // Each team declares with its own policy. The reference bot always used strength 6.
 const call=j=>j%2===h||match.baseNew?(j%2===h?grade:base):'Medium';
 A.grand(g,own.callGrand?own.callGrand(g.p[0].hand,lv0):strength(g.p[0].hand)>=6,call);
 if(!(own.callSmall&&lv0==='Hell')&&strength(g.p[0].hand)>=8)A.small(g,0);
 A.exchange(g,own.giftsFor(g.p[0],lv0),j=>j%2===h?grade:base);
 for(let k=0;g.phase!=='result';k++){
 assert(k<500);const i=g.turn;
 if(g.phase==='dragon'){const a=(g.turn+1)%4,b=(g.turn+3)%4;assert(A.gift(g,g.p[a].hand.length>=g.p[b].hand.length?a:b));continue;}
 if(g.top){
   const seat=[1,3].map(k=>(g.leader+k)%4).find(i=>{
     const bomb=i!==g.turn&&A.legal(g,i)[0];return bomb&&(bomb.cards.length===g.p[i].hand.length||g.p[g.leader].hand.length<=2)
   });
   if(seat!=null){assert(A.play(g,seat,A.legal(g,seat)[0]));continue}
 }
 if((i%2===h?A:B).callSmall?.(g,i,i%2===h?grade:base))assert(A.small(g,i));
 const m=(i%2===h?A:B).ai(g,i,i%2===h?grade:base);assert(m?A.play(g,i,m,m.cards.includes(A.M)?14:0):A.pass(g,i));
 }
 if(!full){chips+=g.delta[h]-g.delta[1-h];return (1+Math.sign(g.delta[h]-g.delta[1-h]))/2}
 if(Math.max(...g.totals)>=1000&&g.totals[0]!==g.totals[1]){chips+=(g.totals[h]-g.totals[1-h])/g.round;return Number(g.totals[h]>g.totals[1-h])}
 }
 throw Error('match timeout '+seed);
}

// P2_SESSION=5 replays the friend room: five hands at most, no rebuys,
// and the session ends early once a single seat holds chips.
const session=Number(process.env.P2_SESSION)||0;
function poker(seed,h,n){
 Math.random=rng(seed);const g=A.start(n,200,full?0:5);g.noLimit=game.startsWith('nl');
 if(g.noLimit)g.lastRaise=10;
 for(let round=0;round<(session||(full?25:1));round++){
  const order=seed+Math.imul(round,0x9e3779b9);
  if(round){
   if(session&&g.players.filter(p=>p.chips>0).length<2)break;
   Math.random=rng(order);
   if(!session&&!g.players[0].chips){g.players[0].chips=200;g.players[0].buyin+=200;}
   A.deal(g);
  }
  for(let k=0;g.phase==='bet';k++){assert(k<100);Math.random=rng(order+1234567+k*463);assert(A.play(g,(g.turn===h?A:B).ai(g,g.turn===h?grade:base)))}
  assert.equal(g.phase,'result');
 }
 const w=g.players.map(p=>p.chips-p.buyin);assert.equal(w.reduce((x,y)=>x+y),0);
 chips+=w[h]/g.round;return share(w,h)
}
function share(w,h){const best=Math.max(...w);return w[h]===best?1/w.filter(x=>x===best).length:0}
function gostop(seed,h,n){
 Math.random=rng(seed);let g=A.start(seed,n);
 for(let k=0;g.phase!=='end';k++){assert(k<120);g=A.play(g,(g.turn===h?A:B).ai(g,g.turn===h?grade:base))}
 return g.winner==null||g.winner<0?1/n:Number(g.winner===h)
}
function bj(seed,n,B){
 Math.random=rng(seed);
 const g=B.table(n,500,full?0:20),funds=g.bots.map(()=>500);
 for(let round=0;round<(full?1000:20);round++){
 if(full){
  if(g.chips<10)g.chips=500;
  g.bots.forEach((bot,i)=>{if(bot.chips<2)funds[i]+=500-bot.chips});
 }
 g.phase='bet';assert(B.deal(g,Number(process.env.CUT)||g.cut,B===A?grade:base));
 for(let k=0;g.phase!=='result';k++){
  assert(k<80,g.phase);
  if(g.phase==='insurance')assert(B.play(g,'decline'));
  else if(g.phase==='play')assert(B.play(g,B.score(g.hands[g.index].cards).total<17?'hit':'stand'));
  else B.dealerStep(g,B===A?grade:base);
 }
 } if(full){
   assert.equal(g.round,1000);assert(g.shuffleCount>1);
   g.bots.forEach((b,i)=>{b.chips-=funds[i]-500});
 }
 const gain=g.bots.reduce((s,b)=>s+b.chips-500,0)/(n-1);
 if(B===A)chips+=gain;else oldChips+=gain;
 return g.bots.reduce((s,b)=>s+(b.chips>500?1:b.chips===500?.5:0),0)/(n-1);
}

if(process.env.P2_FAST==='1')console.log('Using equivalent seven-card evaluator in both bots');
if(full)console.log('1000-point Tichu / 25-hand poker / 1000-hand blackjack');
if(session)console.log('poker friend-room session of',session,'hands, no rebuy');
for(game of games.split(',')){
 if(process.env.P2_HARD){assert(+game);console.log('vs Hard')}
 A=load(game,false);B=process.env.P2_HARD?A:load(game,true);
 const pooled=Array(+N).fill(0);let groups=0;
 const test={hula,tichu,gostop,poker,nl:poker}[game]||board;
 for(const n of (game==='tichu'?[2]:seats.split(',').map(Number))){
  if(game==='gostop'&&n===4||game==='catan'&&n===2)continue;
  groups++;let sum=0,sq=0,cs=0,css=0;
  chips=oldChips=sessionA=sessionB=0;times=[];
  for(let j=0;j<+N;j++){
   const seed=+seed0+j;
   let x=0;const before=chips-oldChips;
   if(game==='blackjack'){
    const a=bj(seed,n,A),b=bj(seed,n,B);
    sessionA+=a;sessionB+=b;x=a-b;
   }
   else{
    for(let h=0;h<n;h++)x+=test(seed,h,n);
    x=(x-1)/(n-1);
   }
   pooled[j]+=x;sum+=x;sq+=x*x;const profit=(chips-oldChips-before)/(game==='blackjack'?1:n);cs+=profit;css+=profit*profit;
  }
  // Rotation cancels seat advantage. Use the seed, not each seat, as the sampling unit.
  const d=sum/N,ci=1.96*Math.sqrt(Math.max(0,sq-N*d*d)/N/(N-1)),old=(1-d)/n;
  if(['poker','nl','blackjack','tichu'].includes(game)){
    const avg=cs/N,err=1.96*Math.sqrt(Math.max(0,css-N*avg*avg)/N/(N-1));
    console.log('chip mean and 95% CI',...[avg,avg-err,avg+err].map(x=>x.toFixed(3)));
  }
  times.sort((a,b)=>a-b);
  console.log(game,game==='tichu'?'2v2':n,N,seed0,game==='blackjack'?[sessionA,sessionB].map(v=>(v*100/N).toFixed(2)).join('/'): [(old+d)*100,old*100].map(x=>x.toFixed(1)).join('/'),'pp',...[d,d-ci,d+ci].map(x=>(x*100).toFixed(2)),times.length?'p95='+times[Math.floor(times.length*.95)].toFixed(2):game==='blackjack'?'chipDiff='+((chips-oldChips)/N).toFixed(3):['poker','nl'].includes(game)?'chips='+(chips/n/N).toFixed(3):'');
 }

 if(groups>1){
  // Give the requested table sizes equal weight and cluster by deal seed.
  const avg=pooled.reduce((s,v)=>s+v,0)/N/groups;
  const spread=1.96*Math.sqrt(pooled.reduce((s,v)=>s+(v/groups-avg)**2,0)/N/(N-1));
  console.log(game,'equal table weights pp',...[avg,avg-spread,avg+spread].map(x=>(x*100).toFixed(2)));
 }
}
