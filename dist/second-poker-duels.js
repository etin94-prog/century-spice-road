import {action, range, shuffle as mixed} from './second-catalog.js?v=replay-1';
import {puzzleRandom} from './second-challenge.js?v=replay-1';

const rank = card => card % 13 + 2;
const suit = card => Math.floor(card / 13);
const label = card => ('23456789TJQKA'[rank(card)-2].replace('T','10') + '♣♦♥♠'[suit(card)]);
const slot = i => String.fromCharCode(65+i);
const hands = ['하이 카드','원 페어','투 페어','트리플','스트레이트','플러시','풀 하우스','포 카드','스트레이트 플러시'];
export function pokerValue(cards){
 const values=cards.map(rank).sort((a,b)=>b-a);
 const unique=[...new Set(values)];
 const straight=unique.length===5 && (unique[0]-unique[4]===4?unique[0]:unique.join()==='14,5,4,3,2'?5:0);
 const flush=cards.every(c=>suit(c)===suit(cards[0]));
 const groups=unique.map(n=>[values.filter(x=>x===n).length,n]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
 const [first,second]=groups.map(g=>g[0]);
 const category=straight&&flush?8:first===4?7:first===3&&second===2?6:flush?5:straight?4:first===3?3:first===2&&second===2?2:first===2?1:0;
 const kickers=straight?[straight]:groups.map(g=>g[1]);
 let score=category;
 for(let i=0;i<5;i++)score=score*15+(kickers[i]||0);
 return {score,name:hands[category]};
}
function finish(s,delta,detail){
 s.score[0]+=delta;s.score[1]-=delta;s.phase='reveal';
 s.note=detail+' · '+(delta===0?'무승부':delta>0?'내 승리':'상대 승리');
}
const valueOf = card => card%11;
const metal = card => ['흑','동','은','금'][Math.floor(card/11)];
const signs=['+','−','÷'];
const targets={high:20,low:1};
const lanes={high:'하이',low:'로우',swing:'스윙'};
function value(tokens,cards){
 let sum=0,term=valueOf(cards[Number(tokens[0])]);
 for(let i=1;i<tokens.length;i+=2){
  const n=valueOf(cards[Number(tokens[i+1])]);
  if(tokens[i]==='÷')term/=n;
  else {sum+=term;term=tokens[i]==='+'?n:-n;}
 }
 return sum+term;
}
const formula=(tokens,cards)=>tokens.map(t=>signs.includes(t)?t:valueOf(cards[Number(t)])).join(' ');
function options(tokens,cards){
 const numbers=range(4).map(String).filter(i=>!tokens.includes(i));
 if(tokens.length===7)return [];
 if(tokens.length%2)return signs.filter(op=>!tokens.includes(op)&&(op!=='÷'||numbers.some(i=>valueOf(cards[i])!==0)));
 return numbers.filter(i=>{
  if(tokens.at(-1)==='÷')return valueOf(cards[i])!==0;
  return tokens.includes('÷')||numbers.some(j=>j!==i&&valueOf(cards[j])!==0);
 });
}
function strategies(cards,level){
 const best={};
 function search(tokens){
  if(tokens.length<7){const opts=options(tokens,cards);const limit=({Easy:1,Medium:2,Hard:3,Hell:4}[level]??4);for(const t of opts.slice(0,limit))search([...tokens,t]);return;}
  for(const lane of Object.keys(targets)){
   const diff=Math.abs(value(tokens,cards)-targets[lane]);
   if(!best[lane]||best[lane].diff>diff)best[lane]={tokens,diff};
  }
 }
 search([]);return best;
}
export function dealDuel(s){
 const shuffle=list=>mixed(list,()=>puzzleRandom(s));
 if(s.id===5){
  const deck=shuffle(range(52));
  s.memory={board:deck.slice(0,16),common:deck.slice(16,19),deadline:Date.now()+20000,picks:[],ai:[]};
  const m=s.memory, recall=shuffle(range(16)).slice(0,({Easy:5,Medium:10,Hard:13,Hell:16}[s.level]??10));
  let best=-1;
  for(const [i,a] of recall.entries())for(const b of recall.slice(i+1)){
   const {score}=pokerValue([...m.common,m.board[a],m.board[b]]);
   if(score>best){best=score;m.ai=[a,b];}
  }
  s.phase='memorize';
 }else{
  let deck;
  do{deck=shuffle(range(44)).slice(0,8);}while([deck.slice(0,4),deck.slice(4)].some(cards=>cards.every(c=>valueOf(c)===0)));
  const ai=deck.slice(4),best=strategies(ai,s.level);
  const declaration=best.high.diff<.01&&best.low.diff<.01?'swing':best.high.diff<best.low.diff?'high':'low';
  s.equation={cards:deck.slice(0,4),ai,best,declaration,lane:null,tokens:[],played:{}};
 }
}
export function duelScene(s){
 if(s.memory){
  const m=s.memory,open=s.phase==='reveal',visible=open||s.phase==='memorize';
  return [...m.board.map((card,i)=>({name:slot(i)+(m.picks.includes(i)?' 나':'')+(open&&m.ai.includes(i)?' 상대':''),value:visible?label(card):'?',red:visible&&[1,2].includes(suit(card)),key:'c'+i})),
   ...m.common.map(card=>({name:'공용',value:s.phase==='memorize'?'?':label(card),red:s.phase!=='memorize'&&[1,2].includes(suit(card))}))];
 }
 const e=s.equation;
 return [...e.cards,...e.ai].map((card,i)=>({name:(i<4?'나':'상대')+(i===4&&s.phase!=='reveal'?' 비공개':' · '+metal(card)),value:i===4&&s.phase!=='reveal'?'?':String(valueOf(card)),key:i<4?'c'+i:null}));
}
export function duelMoves(s){
 if(s.memory)return range(16).filter(i=>!s.memory.picks.includes(i)).map(i=>action('c'+i,slot(i)));
 const e=s.equation;
 if(!e.lane)return Object.entries(lanes).map(([k,v])=>action(k,v+(k==='swing'?' 20과 1':k==='high'?' 20':' 1')));
 const moves=options(e.tokens,e.cards).map(t=>signs.includes(t)?action(t,t):action('c'+t,valueOf(e.cards[t])));
 if(e.tokens.length===7&&!(e.lane==='swing'&&e.played.high?.join()===e.tokens.join()))moves.push(action('submit','수식 확정'));
 if(e.tokens.length===7&&moves.length===0)moves.push(action('clear','로우 식 다시 배열'));
 if(e.tokens.length)moves.push(action('undo','한 장 되돌리기',null,-100));
 return moves;
}
const currentLane=e=>e.lane!=='swing'?e.lane:e.played.high?'low':'high';
export function duelInstruction(s){
 if(s.memory)return s.phase==='memorize'?'16장의 숫자와 무늬를 기억하세요':'덮인 두 자리를 고르세요 · '+s.memory.picks.length+'/2';
 const e=s.equation;
 if(!e.lane)return '목표를 선언하세요';
 if(e.lane==='swing'&&e.played.high?.join()===e.tokens.join())return '로우는 다른 배열로 완성하세요 · 한 장 되돌리기';
 return lanes[currentLane(e)]+' '+targets[currentLane(e)]+' · '+(formula(e.tokens,e.cards)||'첫 숫자를 누르세요');
}
export function playDuel(s,key){
 if(s.memory){
  const m=s.memory;m.picks.push(Number(key.slice(1)));
  if(m.picks.length===2){
   const result=[m.picks,m.ai].map(indices=>pokerValue([...m.common,...indices.map(i=>m.board[i])]));
   finish(s,Math.sign(result[0].score-result[1].score),[m.picks,m.ai].map((indices,i)=>(i?'상대 ':'나 ')+indices.map(slot).join('·')+' '+result[i].name).join(' / '));
  }
  return;
 }
 const e=s.equation;
 if(!e.lane){e.lane=key;return;}
 if(key==='clear'){e.tokens=[];return;}
 if(key==='undo'){e.tokens.pop();return;}
 if(key!=='submit'){e.tokens.push(key.startsWith('c')?key.slice(1):key);return;}
 e.played[currentLane(e)]=e.tokens;e.tokens=[];
 if(e.lane==='swing'&&!e.played.low)return;
 const notes=[],wins=[0,0],entered=[e.lane,e.declaration];
 for(const lane of Object.keys(targets)){
  const entries=[e.played[lane],entered[1]===lane||entered[1]==='swing'?e.best[lane].tokens:null];
  const ranks=entries.map((tokens,i)=>{
   if(!tokens)return null;
   const cards=i?e.ai:e.cards,n=value(tokens,cards);
   notes.push((i?'상대 ':'나 ')+lanes[lane]+' '+formula(tokens,cards)+' = '+Number(n.toFixed(3)));
   const ties=cards.map(c=>valueOf(c)*4+Math.floor(c/11));
   return {diff:Math.abs(n-targets[lane]),tie:lane==='high'?Math.max(...ties):-Math.min(...ties)};
  });
  if(!ranks[0]&&!ranks[1])continue;
  if(!ranks[0]||!ranks[1]){wins[ranks[0]?0:1]++;continue;}
  const diff=ranks[1].diff-ranks[0].diff;
  const cmp=Math.abs(diff)>1e-9?diff:ranks[0].tie-ranks[1].tie;
  if(cmp)wins[cmp>0?0:1]++;
 }
 const success=wins.map((w,i)=>entered[i]==='swing'?Number(w===2):w);
 const failed=entered.map((l,i)=>l==='swing'&&!success[i]);
 const delta=failed[0]!==failed[1]?(failed[0]?-1:1):Math.sign(success[0]-success[1]);
 finish(s,delta,notes.join(' / '));
}