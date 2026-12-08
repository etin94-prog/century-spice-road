// Exact play for the small solved games (15-25, 27, 28, 30, 31).
// Each game is reduced to a compact state; value() is a memoised negamax that
// returns +1 win, 0 draw, -1 loss for the player to move. kids(state) lists
// [engine move key, child state, immediate result for the mover (optional)].
import {range,around} from './second-catalog.js?v=ladder-1';
const P25=2**25,now=()=>globalThis.performance?performance.now():Date.now();
const near=range(25).map(i=>around(i,5).reduce((m,j)=>m|1<<j,0));
const cut=range(25).map(i=>range(25).reduce((m,j)=>j%5>=i%5&&(j/5|0)>=(i/5|0)?m|1<<j:m,0));
const rows=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].map(r=>r.reduce((m,i)=>m|1<<i,0));
const trio=m=>rows.some(r=>(m&r)===r);
const turns=[i=>(i%3)*3+2-(i/3|0),i=>(i/3|0)*3+2-i%3];
const images=m=>{const all=[m];for(let k=0;k<7;k++){const f=turns[k===3?1:0],last=all.at(-1);all.push(range(9).reduce((v,i)=>last>>i&1?v|1<<f(i):v,0));}return all;};
const canon=range(512).map(m=>trio(m)?511:Math.min(...images(m)));
const edges=range(6).flatMap(a=>range(6).filter(b=>a<b).map(b=>[a,b])),edgeAt=(a,b)=>edges.findIndex(e=>e[0]===Math.min(a,b)&&e[1]===Math.max(a,b));
const corners=edges.map(([a,b])=>range(6).filter(c=>c!==a&&c!==b).map(c=>1<<edgeAt(a,c)|1<<edgeAt(b,c)));
const count=m=>{let n=0;for(;m;m&=m-1)n++;return n;};
const mask=(b,test=Boolean)=>b.reduce((m,v,i)=>test(v,i)?m|1<<i:m,0);
const heapCode=h=>h.slice().sort((a,b)=>b-a).reduce((a,v,i)=>a+(v<<4*i),0);
const heaps=id=>({none:id===16?1:-1,root:s=>s.heaps.reduce((a,v,i)=>a+(v<<4*i),0),kids(st){const h=[st&15,st>>4&15,st>>8&15],out=[];
 h.forEach((v,j)=>{for(let k=1;k<=v;k++)out.push([j+','+k,heapCode(h.map((x,i)=>x-(i===j?k:0)))]);});
 if(id===17)for(let k=1;k<=Math.min(h[0],h[1]);k++)out.push(['2,'+k,heapCode([h[0]-k,h[1]-k])]);return out;}});
const pins=id=>({root:s=>mask(s.b),kids(st){const out=[];for(let i=0;i<12;i++){if(!(st>>i&1))continue;if(id===19)out.push(['c'+i+'/한 개',st&~(1<<i)]);if(st>>i+1&1)out.push(['c'+i+'/두 개',st&~(3<<i)]);}return out;}});
// Snort and Col only need the cells each side may still use.
const colouring=id=>({root(s){const free=p=>mask(s.b,(v,i)=>!v&&!around(i,5).some(j=>s.b[j]===(p?'◆':'●')));const mine=id===23?1-s.turn:s.turn;return free(mine)+free(1-mine)*P25;},
 kids(st){const a=st%P25,o=(st-a)/P25,out=[];for(let i=0;i<25;i++)if(a>>i&1){const bit=1<<i,theirs=id===23?o&~bit&~near[i]:o&~bit,mine=id===23?a&~bit:a&~bit&~near[i];out.push(['c'+i,theirs+mine*P25,undefined,count(mine)-count(theirs)]);}
  return out.sort((x,y)=>y[3]-x[3]);}});
const games={15:heaps(15),16:heaps(16),17:heaps(17),
 18:{root:s=>mask(s.b),kids(st){const out=[];for(let i=1;i<25;i++)if(st>>i&1)out.push(['c'+i,st&~cut[i]]);return out;}},
 19:pins(19),20:pins(20),
 21:{root:s=>mask(s.b,v=>!v)*2+s.turn,kids(st){const t=st&1,e=st>>>1,out=[],step=t?1:5;for(let i=0;i<25;i++)if(e>>i&1&&(t?i%5<4:i<20)&&e>>i+step&1)out.push(['c'+i+'/c'+(i+step),(e&~(1<<i|1<<i+step))*2+1-t]);return out;}},
 22:{root:s=>mask(s.b,v=>!v),kids(e){const out=[];for(let i=0;i<25;i++)if(e>>i&1)for(const step of [1,5])if((step===1?i%5<4:i<20)&&e>>i+step&1)out.push(['c'+i+'/c'+(i+step),e&~(1<<i|1<<i+step)]);return out;}},
 23:colouring(23),24:colouring(24),
 25:{root:s=>mask(s.b,v=>v===(s.turn?'◆':'●'))+mask(s.b,v=>v===(s.turn?'●':'◆'))*512,kids(st){const m=st&511,o=st>>9,out=[];for(let i=0;i<9;i++)if(!((m|o)>>i&1)){const next=m|1<<i;out.push(trio(next)?['c'+i,0,-1]:(next|o)===511?['c'+i,0,0]:['c'+i,o+next*512]);}return out;}},
 27:{none:1,root:s=>range(3).reduce((a,k)=>a+mask(s.b.slice(k*9,k*9+9))*512**k,0),kids(st){const b=[st&511,st>>9&511,st>>18&511],out=[];b.forEach((m,k)=>{if(trio(m))return;for(let i=0;i<9;i++)if(!(m>>i&1)){const c=b.map((x,j)=>canon[j===k?m|1<<i:x]).sort((x,y)=>x-y);out.push(['c'+(k*9+i),c[0]+c[1]*512+c[2]*262144]);}});return out;}},
 28:{root:s=>mask(s.b),kids(st){const out=[];for(let i=0;i<12;i++)if(!(st>>i&1)){const m=st|1<<i;out.push(m&m>>1&m>>2?['c'+i,0,1]:['c'+i,m]);}return out;}},
 30:{root:s=>mask(s.owners,v=>v===s.turn)+mask(s.owners,v=>v===1-s.turn)*32768,kids(st){const m=st&32767,o=st>>15,out=[];for(let i=0;i<15;i++)if(!((m|o)>>i&1))out.push(corners[i].some(c=>(m&c)===c)?['c'+i,0,-1]:['c'+i,o+(m|1<<i)*32768]);return out;}},
 31:{root:s=>mask(s.b,v=>v==='●')|mask(s.b,v=>v==='◆')<<9|s.turn<<18,kids(st){const t=st>>18,side=[st&511,st>>9&511],mine=side[t],theirs=side[1-t],out=[],step=t?3:-3;
  for(let i=0;i<9;i++){if(!(mine>>i&1))continue;const j=i+step;if(j<0||j>8)continue;
   for(const z of [j,...(i%3?[j-1]:[]),...(i%3<2?[j+1]:[])]){if(z===j?(mine|theirs)>>z&1:!(theirs>>z&1))continue;
    const moved=mine&~(1<<i)|1<<z,rest=theirs&~(1<<z);out.push((z/3|0)===(t?2:0)?['c'+i+'/c'+z,0,1]:['c'+i+'/c'+z,(t?rest|moved<<9:moved|rest<<9)|(1-t)<<18]);}}
  return out;}}};
// Replies to each first stone in Snort and Col, solved offline so the first answer is instant ('a' is cell 0).
const book={23:'gnrlirqrsgnnsllsshiqqghls',24:'yfuoyykgmqufyhuxabeveweae'};
const memos={};
function value(G,st,memo,clock){
 let v=memo.get(st);if(v!==undefined)return v;
 if((++clock.n&1023)===0&&now()>clock.until)throw clock;
 const kids=G.kids(st);v=kids.length?-1:G.none??-1;
 for(const k of kids){const x=k[2]??-value(G,k[1],memo,clock);if(x>v){v=x;if(v===1)break;}}
 memo.set(st,v);return v;
}
const table=id=>{const memo=memos[id]??=new Map();if(memo.size>3e6)memo.clear();return memo;};
export const solved=id=>id in games;
// Game value for the side to move, or null when the search does not finish in time.
export function exactValue(s,ms=Infinity){const G=games[s.id];if(!G||s.end)return null;try{return value(G,G.root(s),table(s.id),{n:0,until:now()+ms});}catch(e){if(e?.until===undefined)throw e;return null;}}
// Returns a proven best move, or (when the clock runs out) the options that are not proven losses.
export function perfect(s,options,{ms=budget.ms,traps=true}={}){
 const G=games[s.id];if(!G)return null;
 if(book[s.id]&&s.b.filter(Boolean).length===1){const reply=options.find(m=>m.key==='c'+(book[s.id].charCodeAt(s.b.findIndex(Boolean))-97));if(reply)return reply;}
 const memo=table(s.id),clock={n:0,until:now()+ms},kids=new Map(G.kids(G.root(s)).map(k=>[k[0],k]));
 const order=options.map(m=>({m,k:kids.get(m.key),noise:Math.random()})).sort((a,b)=>b.m.rank-a.m.rank||b.noise-a.noise),known=[],open=[];
 for(const item of order){
  if(!item.k){item.v=-1;known.push(item);continue;}
  try{item.v=item.k[2]??-value(G,item.k[1],memo,clock);}catch(e){if(e!==clock)throw e;open.push(item.m);continue;}
  if(item.v===1)return item.m;known.push(item);
 }
 const top=Math.max(...known.map(x=>x.v));
 if(open.length)return [...open,...known.filter(x=>x.v>=0).map(x=>x.m)];
 const level=known.filter(x=>x.v===top);
 // Nothing wins: prefer the reply that leaves the opponent the most ways to go wrong.
 if(traps)try{for(const x of level){const replies=x.k&&x.k[2]===undefined?G.kids(x.k[1]):[];
  x.trap=replies.length?replies.filter(r=>(r[2]??-value(G,r[1],memo,clock))<-top).length/replies.length:x.k?0:-1;}
  level.sort((a,b)=>b.trap-a.trap||b.noise-a.noise);}catch(e){if(e!==clock)throw e;}
 return level[0].m;
}
// Thinking time per move; anything unproven by then falls back to the heuristic player.
export const budget={ms:700};
// Test hook: replace the transposition tables and hand back the previous ones.
export function swapTables(next={}){const old={...memos};for(const id in memos)delete memos[id];Object.assign(memos,next);return old;}
