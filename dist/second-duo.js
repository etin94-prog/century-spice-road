// 같은 기기 2인 for the hidden-hand tables (3-14). Each person is asked in turn behind a curtain
// and sees the table from their own seat; the choices are opened together at the reveal.
//   state.pair = { order, at, veil, picks: [p0, p1], eq, face, bet }
import {action} from './second-catalog.js?v=ladder-1';
import {cardScene,cardMoves,playCards} from './second-cards.js?v=ladder-1';
import {playDuel} from './second-poker-duels.js?v=ladder-1';
const betting=s=>s.id===3||s.id===4;
const stakes={call:2,raise:3};
export function begin(s){
 const first=s.id===9?s.leader:s.round%2?0:1;
 s.pair={order:[first,1-first],at:0,veil:s.phase==='choose',picks:[undefined,undefined],face:[null,null],bet:'open'};
 s.cpuBid=undefined;s.cpuBet=false;s.cpuRock=null;s.note='';s.turn=first;
 if(s.memory){s.memory.ai=[];s.memory.picks=[];}
 if(s.equation){s.pair.eq=[0,1].map(()=>({lane:null,tokens:[],played:{}}));s.equation.declaration=null;s.equation.best={};}
 return s;
}
const swap=list=>[list[1],list[0]];
// The table as the person holding the device sees it.
export function view(s){
 const p=s.pair,v={...s},me=s.turn;
 if(s.phase==='reveal'||s.phase==='memorize')return v;
 v.cpuBid=s.id===9&&p.at===1?p.picks[1-me]:undefined;
 if(s.memory)v.memory={...s.memory,picks:p.picks[me]||[],ai:[]};
 if(s.equation)v.equation={...s.equation,...p.eq[me]};
 if(s.faceRules)v.faceChoice=p.face[me];
 if(me===1){
  const [a,b,c,d]=s.cards;v.cards=[b,a,d,c];
  if(s.hands)v.hands=swap(s.hands);
  if(s.fields)v.fields=s.fields.map(f=>f<0?f:1-f);
  if(s.equation){v.equation.cards=s.equation.ai;v.equation.ai=s.equation.cards;}
 }
 return v;
}
export const scene=s=>{
 const list=cardScene(view(s));
 if(s.phase!=='reveal')return list;
 if(s.id===9)return [['1P',s.bid],['2P',s.cpuBid]].map(([name,n])=>({name,value:n%2?'백':'흑'}));
 return list.map(c=>({...c,name:seatText(c.name)}));
};
export const seatText=t=>(t||'').replace(/(^|[\s·(])(내|나)(?=$|[\s·)])/g,'$11P').replace(/상대/g,'2P');
export function moves(s){
 const p=s.pair;
 if(p.veil)return [action('ready',['1P','2P'][s.turn]+' · 내 차례 열기')];
 if(s.phase!=='choose')return cardMoves(s);
 if(betting(s)&&(s.id===3||p.face[s.turn]!=null)){
  if(p.bet==='raised')return [action('0','포기'),action('1','받기')];
  return ['포기','콜','레이즈'].map((n,i)=>action(i,n));
 }
 return cardMoves(view(s));
}
export function prompt(s){
 const p=s.pair;
 if(p.veil)return '다른 사람은 화면을 보지 마세요';
 if(s.phase==='choose'&&betting(s)&&(s.id===3||p.face[s.turn]!=null))
  return p.bet==='raised'?'상대가 레이즈했습니다 · 받거나 포기하세요':p.bet==='called'?'상대가 콜했습니다':'먼저 거세요';
 if(s.memory&&s.phase==='memorize')return '두 사람이 함께 16장을 기억하세요';
 return '';
}
const pass=s=>{const p=s.pair;if(p.at===0){p.at=1;s.turn=p.order[1];}else s.turn=1-s.turn;p.veil=true;};
const names=['1P','2P'];
function settleBet(s,delta,detail){
 s.score[0]+=delta;s.score[1]-=delta;
 s.note=detail+' · 1P 칩 '+(delta>0?'+':'')+delta;s.phase='reveal';
}
function showdown(s,stake){
 const p=s.pair,[a,b,c,d]=s.cards;
 if(s.id===3)return settleBet(s,Math.sign(a-b)*stake,a+' 대 '+b);
 const worth=seat=>p.face[seat]===2?Math.min(s.cards[seat],s.cards[seat+2]):s.cards[seat+2*p.face[seat]];
 const both=[0,1].map(i=>p.face[i]===2),mine=worth(0),theirs=worth(1);
 // A bet on both faces has to beat the other number outright.
 const cmp=mine===theirs&&both[0]!==both[1]?(both[0]?-1:1):Math.sign(mine-theirs);
 s.faceChoice=p.face[0];s.showBack=p.face[1]>0;
 settleBet(s,cmp*(both[0]||both[1]?4:stake),names.map((n,i)=>n+' '+['앞면','뒷면','양면'][p.face[i]]+' '+worth(i)).join(' / '));
}
function bet(s,key){
 const p=s.pair,me=s.turn,v=Number(key),lost=me?1:-1;
 if(v===0){s.showBack=false;settleBet(s,lost*(p.bet==='raised'&&p.at===2?stakes.call:1),names[me]+' 포기');return;}
 if(p.bet==='raised')return showdown(s,stakes.raise);
 if(v===2){p.bet='raised';const again=p.at===1;pass(s);if(again)p.at=2;return;}
 if(p.bet==='called')return showdown(s,stakes.call);
 p.bet='called';pass(s);
}
function resolve(s){
 const p=s.pair,[mine,theirs]=p.picks;
 if(s.memory){s.memory.ai=theirs;s.memory.picks=mine.slice(0,1);playDuel(s,'c'+mine[1]);}
 else if(s.equation){
  const e=s.equation,[x,y]=p.eq;
  e.declaration=y.lane;e.best=Object.fromEntries(Object.entries(y.played).map(([k,tokens])=>[k,{tokens}]));
  const last=x.lane==='high'?'high':'low',played={...x.played};
  Object.assign(e,{lane:x.lane,tokens:played[last],played});delete played[last];
  playDuel(s,'submit');
 }else if(s.id===7){s.cpuLow=Number(theirs)===1;playCards(s,{key:mine});}
 else if(s.id===8){s.rival=Number(theirs);playCards(s,{key:mine});delete s.rival;}
 else if(s.id===13){const [num,stand]=theirs.split('/');s.cpuRock={num:Number(num),stand:['황동','은','흑철'].indexOf(stand)};playCards(s,{key:mine});}
 else{s.cpuBid=Number(theirs);if(s.id===9)s.bid=Number(mine);playCards(s,{key:mine});}
 s.note=seatText(s.note);
 // 흑과 백 keeps both numbers secret for the whole match: only colours are ever opened.
 if(s.id===9)s.note=s.note.replace(/^1P (\d+) · 2P [^·]+/,(_,n)=>'1P '+(n%2?'백':'흑')+' · 2P '+(theirs%2?'백':'흑'));
}
export function play(s,m){
 const p=s.pair,me=s.turn;
 if(p.veil){p.veil=false;return;}
 if(s.phase==='reveal'){playCards(s,m);if(!s.end)begin(s);return;}
 if(s.phase==='memorize'){playCards(s,m);p.veil=true;return;}
 if(betting(s)){
  if(s.id===4&&p.face[me]==null){p.face[me]=Number(m.key);return;}
  bet(s,m.key);return;
 }
 if(s.memory){(p.picks[me]??=[]).push(Number(m.key.slice(1)));if(p.picks[me].length<2)return;}
 else if(s.equation){
  const e=p.eq[me],done=m.key==='submit'&&(e.lane!=='swing'||e.played.high);
  if(!done){const tmp={equation:{...s.equation,...e}};if(me===1){tmp.equation.cards=s.equation.ai;tmp.equation.ai=s.equation.cards;}
   tmp.score=[0,0];playDuel(tmp,m.key);for(const k of ['lane','tokens','played'])e[k]=tmp.equation[k];return;}
  e.played[e.lane==='high'?'high':'low']=e.tokens;e.tokens=[];
 }else p.picks[me]=m.key;
 if(p.at===0)pass(s);else resolve(s);
}
export const rule=id=>' · 같은 기기 2인: 커튼이 열리면 자기 차례인 사람만 화면을 보고 고른 뒤 기기를 넘깁니다. 선택은 함께 공개됩니다.'+(id===3||id===4?' 먼저 하는 사람은 라운드마다 바뀝니다. 콜끼리는 2칩, 레이즈를 받으면 3칩'+(id===4?', 양면이 걸리면 4칩':'')+' 승부이고 포기는 1칩(콜한 뒤 레이즈에 포기하면 2칩)을 잃습니다.':'')+(id===9?' 숫자는 끝까지 비밀이고 흑·백만 공개됩니다.':'');
