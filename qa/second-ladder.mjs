// Second 51 AI ladder: every table with a computer opponent, measured the way qa/wallgo-levels.mjs
// measures wall go.
//   node qa/second-ladder.mjs [ids=15-32] [games-per-cell=30] [only=levels|casual|greedy|all]
// Board tables (1-2, 15-32): level against level through computer(), each pairing playing half its
// games from each seat, plus two stand-ins for a casual person against each level:
//   random  - any legal move;
//   greedy  - takes a move that wins (or scores) at once, avoids one that hands over an immediate
//             win, otherwise plays at random (it knows no theory such as nim sums).
// Card tables (3-14) have the opponent built into the rules (s.level), so only the stand-ins play
// them, always from the human seat: random, and a simple per-table sensible player.
// Prints the first-named side's win/draw rate, average margin (points tables), plies, how often the
// seat that moves first won, and think time per move. Rough targets: a casual player beats Easy well
// over half the time, Medium 35-50%, Hard clearly less, Hell rarely; each level beats the one below
// about 60-85%. Wall go has its own, finer check in qa/wallgo-levels.mjs.
import {pathToFileURL} from 'node:url';
// DIST=<folder> measures another copy of the dist files (for example the last commit's).
const dist=process.env.DIST?pathToFileURL(process.env.DIST+'/'):new URL('../dist/',import.meta.url);
const {newGame,legal,move,computer,isCard,catalog,TABLE_LEVELS={}}=await import(new URL('second-engine.js',dist));
const {pokerValue}=await import(new URL('second-poker-duels.js',dist));

const args=process.argv.slice(2);
const ids=(args[0]||'15-32').split(',').flatMap(r=>{const [a,b]=r.split('-').map(Number);return Array.from({length:(b||a)-a+1},(_,i)=>a+i);});
const N=Number(args[1]||30),only=args[2]||'all';
const levels=['Easy','Medium','Hard','Hell'];
// SEAT=0 keeps the first-named side in the first seat (the human's seat on tables 26, 29, 32, where
// order and chaos makes it Order).
// Trying other settings: LEVELS='{"Hard":{"proof":.5}}' node qa/second-ladder.mjs 15-25
if(process.env.LEVELS)for(const [k,v] of Object.entries(JSON.parse(process.env.LEVELS)))Object.assign(TABLE_LEVELS[k],v);
const think={};
const timed=(name,f)=>(s,o)=>{const t=performance.now(),m=f(s,o),ms=performance.now()-t,k=think[name]??={ms:0,n:0,max:0};k.ms+=ms;k.n++;k.max=Math.max(k.max,ms);return m;};
const level=L=>timed(L,(s,o)=>computer(s,o,L));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const randomPlayer=(s,o)=>pick(o);
// Outcome for the player who just moved (or `me`), from the finished state.
const result=(st,me)=>st.end==='무승부'?0:(st.end==='승리')===(me===0)?1:-1;
function greedy(s,o){
 // On the wide boards (order and chaos, Amazons) it looks at 40 moves, and at replies the move list marks.
 const me=s.turn,few=list=>list.length>40?list.filter(m=>m.rank).concat(list.filter(m=>!m.rank).sort(()=>Math.random()-.5)).slice(0,40):list;
 let best=-Infinity,choice=[];
 for(const m of few(o)){const next=structuredClone(s);move(next,m);let v=Math.random()*.01;
  if(next.end)v+=result(next,me)*100;
  else{v+=(next.score[me]-next.score[1-me])*3;const replies=legal(next);
   if(next.turn!==me&&(replies.length>40?replies.filter(r=>r.rank):replies).some(r=>{const after=structuredClone(next);move(after,r);return after.end&&result(after,me)<0;}))v-=50;}
  if(v>best+.02){best=v;choice=[m];}else if(v>best-.02)choice.push(m);}
 return pick(choice);
}
function playBoard(id,p0,p1){
 const s=newGame(id,undefined,'Medium'),ps=[p0,p1];let ply=0;
 for(;!s.end&&ply<600;ply++){const o=legal(s);if(!o.length)break;move(s,ps[s.turn](s,o));}
 return {w:s.end==='승리'?0:s.end==='패배'?1:-1,margin:s.score[0]-s.score[1],ply,unfinished:!s.end};
}
function cell(id,a,b,pa,pb,n=N){
 let win=0,draw=0,margin=0,ply=0,first=0,open=0;
 for(let g=0;g<n;g++){const flip=process.env.SEAT==='0'?0:g%2,r=flip?playBoard(id,pb,pa):playBoard(id,pa,pb),seat=flip?1:0;
  if(r.w===seat)win++;else if(r.w===-1)draw++;if(r.w===0)first++;
  margin+=seat?-r.margin:r.margin;ply+=r.ply;open+=r.unfinished;}
 return `${a.padEnd(7)} vs ${b.padEnd(7)} ${a} 승 ${String(Math.round(100*win/n)).padStart(3)}%  무 ${String(Math.round(100*draw/n)).padStart(3)}%  차 ${(margin/n).toFixed(1).padStart(5)}  수 ${(ply/n).toFixed(0).padStart(3)}  선공승 ${Math.round(100*first/n)}%${open?'  미종료 '+open:''}`;
}
// ---- Card tables: sensible stand-ins that use only what the human seat can see.
const rankIn=(x,list)=>list.filter(v=>v<x).length/Math.max(1,list.length-1);
const nth=(hand,q)=>hand.slice().sort((a,b)=>a-b)[Math.min(hand.length-1,Math.max(0,Math.round(q*(hand.length-1))))];
function sensible(s,o){
 const id=s.id,key=k=>o.find(m=>m.key===String(k))||pick(o);
 if(s.phase==='reveal'||s.phase==='memorize')return o[0];
 const [a,b,c]=s.cards||[];
 if(id===3)return key(b<=3?2:b<=6?1:0);
 if(id===4){if(s.faceChoice==null)return key(Math.min(a,c)>=6?2:c>a?1:0);const mine=s.faceChoice===2?Math.min(a,c):s.faceChoice===0?a:c;return key(mine>=7?2:mine>=4?1:0);}
 if(id===5){// Remembers seven of the sixteen places, then picks the best pair among them.
  const m=s.memory;m.recall??=[...m.board.keys()].sort(()=>Math.random()-.5).slice(0,7);
  if(!m.plan){let top=-1;for(const [i,x] of m.recall.entries())for(const y of m.recall.slice(i+1)){const v=pokerValue([...m.common,m.board[x],m.board[y]]).score;if(v>top){top=v;m.plan=[x,y];}}}
  return key('c'+m.plan[m.picks.length]);}
 if(id===6){// Tries every order of its own cards like a patient person with paper.
  const e=s.equation;if(!e.lane||e.tokens.length===0&&!e.plan){const best=planEquation(s);e.plan=best;return key(best.lane);}
  const plan=e.plan,step=plan[plan.lane==='swing'?(e.played.high?'low':'high'):plan.lane][e.tokens.length];
  if(e.tokens.length===7)return key('submit');return key(/^\d$/.test(step)?'c'+step:step);}
 if(id===7)return key(a>=6?0:1);
 if(id===8){if(a===c)return key(0);const low=Math.min(a,c);if(low>=7)return key(0);return key(a<c?1:2);}
 if(id===13){const opts=s.hands[0].flatMap(v=>s.stacks.map((p,t)=>({v,t,cost:p.reduce((x,y)=>x+y,0)+v>=13?p.length:0})));
  const safe=opts.filter(x=>!x.cost);const go=(safe.length?safe.sort((x,y)=>y.v-x.v):opts.sort((x,y)=>x.cost-y.cost||y.v-x.v))[0];
  return key(go.v+'/'+['황동','은','흑철'][go.t]);}
 if(id===9){if(s.cpuBid!==undefined){const beat=s.hands[0].filter(v=>v>=(s.cpuBid%2?5:4));return key(beat.length?Math.min(...beat):Math.min(...s.hands[0]));}return key(nth(s.hands[0],.5));}
 const hand=s.hands[0],left=s.prizes.slice(s.round-1);
 if(id===11){const worth=[4,2,4,2,6,2,4,2,4][s.prize-1]/6;return key(nth(hand,worth*.9));}
 const value=v=>id===14?Math.abs(v):v+(id===12?s.carry:0);
 // A person is not exact: a quarter of the bids land one card off.
 const jitter=Math.random()<.25?(Math.random()<.5?-1:1)/Math.max(1,hand.length-1):0;
 return key(nth(hand,rankIn(value(s.prize),left.map(value))+jitter));
}
const lanesOf=(cards)=>{const vals=cards.map(c=>c%11),signs=['+','−','÷'],out={};
 const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
 for(const ns of perms(['0','1','2','3']))for(const os of perms(signs)){if(vals[ns[os.indexOf('÷')+1]]===0)continue;
  const t=[ns[0],os[0],ns[1],os[1],ns[2],os[2],ns[3]];let sum=0,term=vals[t[0]];
  for(let i=1;i<7;i+=2){const n=vals[t[i+1]];if(t[i]==='÷')term/=n;else{sum+=term;term=t[i]==='+'?n:-n;}}const v=sum+term;
  for(const [lane,goal] of [['high',20],['low',1]])if(!out[lane]||Math.abs(v-goal)<out[lane].d)out[lane]={d:Math.abs(v-goal),t};}
 return out;};
function planEquation(s){const e=s.equation,best=lanesOf(e.cards);const lane=best.high.d<.01&&best.low.d<.01?'swing':best.high.d<=best.low.d?'high':'low';return {lane,high:best.high.t,low:best.low.t};}
function playCard(id,lvl,p){const s=newGame(id,undefined,lvl);let ply=0;for(;!s.end&&ply<800;ply++){const o=legal(s);move(s,p(s,o));}return {w:s.end==='승리'?0:s.end==='패배'?1:-1,margin:s.score[0]-s.score[1]};}
function cardCell(id,name,p,lvl,n=N){let win=0,draw=0,margin=0;for(let g=0;g<n;g++){const r=playCard(id,lvl,p);if(r.w===0)win++;else if(r.w===-1)draw++;margin+=r.margin;}
 return `${name.padEnd(8)} vs ${lvl.padEnd(6)} 승 ${String(Math.round(100*win/n)).padStart(3)}%  무 ${String(Math.round(100*draw/n)).padStart(3)}%  차 ${(margin/n).toFixed(1).padStart(5)}`;}

for(const id of ids){
 const g=catalog[id-1];console.log(`\n== ${id} ${g.name} (${N}판씩) ==`);
 if(id>=33){console.log('퍼즐 · AI 없음');continue;}
 if(isCard(id)){for(const [name,p] of [['random',randomPlayer],['sensible',sensible]])for(const L of levels)console.log(cardCell(id,name,p,L));continue;}
 if(only==='all'||only==='levels'){for(const [a,b] of [['Easy','Easy'],['Medium','Easy'],['Hard','Medium'],['Hell','Hard'],['Hell','Medium']])console.log(cell(id,a,b,level(a),level(b)));}
 if(only!=='levels'){for(const [name,p] of [['random',timed('random',randomPlayer)],['greedy',timed('greedy',greedy)]])if(only!=='greedy'||name==='greedy')for(const L of levels)console.log(cell(id,name,L,p,level(L)));}
}
console.log('\n수당 평균/최대 계산 시간: '+levels.filter(l=>think[l]).map(l=>`${l} ${(think[l].ms/think[l].n).toFixed(1)}/${think[l].max.toFixed(0)}ms`).join(' · '));
