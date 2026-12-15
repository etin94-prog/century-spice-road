const os=require('os'),assert=require('assert/strict');
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
const [game,countStr,seedStr='456701']=process.argv.slice(2),N=Number(countStr);
const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
const T=require('../dist/tichu.js'),P=require('../dist/poker.js');
function tichu(seed,h){
 Math.random=rng(seed);const g=T.start();const strength=hand=>hand.reduce((s,c)=>s+(c===T.DR?3:c===T.PH?2:T.rank(c)>=13?1:0),0);
 T.grand(g,strength(g.p[0].hand)>=6);
 if(strength(g.p[0].hand)>=8)T.small(g,0);
 T.exchange(g,T.giftsFor(g.p[0],h===0?'Hell':'Hard'),i=>i%2===h?'Hell':'Hard');
 for(let k=0;g.phase!=='result';k++){
 assert(k<500);const i=g.turn;
 if(g.phase==='dragon'){const a=(g.turn+1)%4,b=(g.turn+3)%4;assert(T.gift(g,g.p[a].hand.length>=g.p[b].hand.length?a:b));continue;}
 if(g.top){
   const seat=[1,3].map(k=>(g.leader+k)%4).find(i=>{
     const bomb=i!==g.turn&&T.legal(g,i)[0];return bomb&&(bomb.cards.length===g.p[i].hand.length||g.p[g.leader].hand.length<=2)
   });
   if(seat!=null){assert(T.play(g,seat,T.legal(g,seat)[0]));continue}
 }
 const m=T.ai(g,i,i%2===h?'Hell':'Hard');assert(m?T.play(g,i,m,m.cards.includes(T.M)?14:0):T.pass(g,i));
 }
 return Math.sign(g.delta[h]-g.delta[1-h]);
}
let chips=0;
function poker(seed,h,n){
 Math.random=rng(seed);const g=P.start(n);g.noLimit=game.startsWith('nl');
 if(g.noLimit)g.lastRaise=10;
 if(game.endsWith('mix')){
   const styles=['tight','loose','bluff'].sort(()=>Math.random()-.5);
   g.styles=g.players.map((_,i)=>i?styles[i-1]:null);
 }
 for(let k=0;g.phase==='bet';k++){assert(k<100);Math.random=rng(seed+1234567+k*463);assert(P.play(g,P.ai(g,g.turn===h?'Hell':'Hard')))}
 const w=g.players.map(p=>p.chips);chips+=w[h]-200;return share(w,h)
}
function share(w,h){const best=Math.max(...w);return w[h]===best?1/w.filter(x=>x===best).length:0}
function gostop(seed,h,n){
 let g=G.start(seed,n);
 for(let k=0;g.phase!=='end';k++){assert(k<120);g=G.play(g,G.ai(g,g.turn===h?'Hell':'Hard'))}
 return g.winner==null||g.winner<0?1/n:Number(g.winner===h)
}
let G;
const B=require('../dist/blackjack-engine.js');
function bj(seed,n,level){
 Math.random=rng(seed);
 const g=B.table(n);for(let round=0;round<16;round++){g.phase='bet';assert(B.deal(g));
 for(let k=0;g.phase!=='result';k++){
  assert(k<80,g.phase);
  if(g.phase==='insurance')assert(B.play(g,'decline'));
  else if(g.phase==='play')assert(B.play(g,B.score(g.hands[g.index].cards).total<17?'hit':'stand'));
  else B.dealerStep(g,level);
 }
 } return g.bots.reduce((s,b)=>s+(b.chips>500?1:b.chips===500?.5:0),0)/(n-1);
}
async function main(){
G=await import('../dist/gostop-engine.mjs');
if(game==='blackjack'){
 for(const n of [2,3,4]){
 let a=0,b=0,sq=0;
 for(let s=0;s<N;s++){
 const x=bj(s+(+seedStr),n,'Hell'),y=bj(s+(+seedStr),n,'Hard');a+=x;b+=y;sq+=(x-y)**2}
 const d=(a-b)/N,ci=1.96*Math.sqrt((sq-N*d*d)/N/(N-1));
 console.log(n,'positive chip sessions (even split), gap CI',...[a/N,b/N,d,d-ci,d+ci].map(x=>(100*x).toFixed(3)))
 }return;
}
const test={gostop,poker,nl:poker,pokermix:poker,nlmix:poker,tichu}[game];
for(const n of game==='tichu'?[2]:game==='gostop'?[2,3]:[2,3,4]){
 if(process.argv[5]&&+process.argv[5]!==n)continue;
 chips=0;let sum=0,sq=0;
 for(let s=0;s<N;s++){
 let v=0;
 for(let i=0;i<n;i++){const result=test(+seedStr+s,i,n);v+=game==='tichu'?(result+1)/2:result}
 const d=(v-1)/(n-1);sum+=d;sq+=d*d;
 }
 const gap=sum/N,ci=1.96*Math.sqrt(Math.max(0,sq-sum*gap)/N/(N-1)),hard=(1-gap)/n;
 console.log(game,n,N*n,...(/^(nl|poker)/.test(game)?['chips/hand',(chips/n/N).toFixed(2)]:[]),'Hell Hard gap CI',...[hard+gap,hard,gap,gap-ci,gap+ci].map(x=>(100*x).toFixed(2)))
}}
main().catch(e=>{console.error(e);process.exitCode=1})
