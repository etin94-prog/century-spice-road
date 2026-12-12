import {range,pick,shuffle,action,scored} from './second-catalog.js?v=ladder-1';
import {dealDuel,duelScene,duelMoves,playDuel} from './second-poker-duels.js?v=ladder-1';
import {puzzleRandom as rnd} from './second-challenge.js?v=replay-1';
const accuracy=s=>({Easy:.28,Medium:.75,Hard:.91,Hell:.99}[s.level]??.75);
const tileColour=n=>n%2?'백':'흑';
const card=s=>1+Math.floor(rnd(s)*10);
// Forehead poker: how often the opponent opens the betting while my card (the only one it sees) is high.
const bluff=s=>({Easy:.05,Medium:.15,Hard:.25,Hell:.33}[s.level]??.15);
const bestPair=h=>(h[0]===h[1]?1000:0)+Math.max(...h)*11+Math.min(...h);
const ops=['+','−','×'];
const calc=(a,o,b)=>o==='+'?a+b:o==='−'?a-b:a*b;
const operations=(a,b,target)=>ops.map(o=>[o,Math.abs(calc(a,o,b)-target)]).sort((x,y)=>x[1]-y[1]);
export const rounds=id=>id===13?7:id>=9?9:7;
const bingoLines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const platforms=['황동','은','흑철'];
export function setupCards(s){
 s.round=1;s.score=[10,10];s.phase='choose';s.carry=0;
 if(s.id>=9){s.score=[0,0];s.hands=[range(9),range(9)];s.prizes=shuffle(range(9).map(i=>s.id===14?i-4:i+1),()=>rnd(s));}
 if(s.id===11)s.fields=Array(9).fill(-1);
 if(s.id===13){s.hands=[range(7),range(7)];s.stacks=[[],[],[]];}
 deal(s);
}
function deal(s){
 s.phase='choose';s.cards=range(4).map(()=>card(s));s.target=4+Math.floor(rnd(s)*18);s.common=card(s);s.side=rnd(s)<.5?0:1;
 if(s.id===3){// It bets first on a low card it can see, and now and then on a high one.
 const seen=s.cards[0],sharp=rnd(s)<accuracy(s);s.cpuBet=rnd(s)<(!sharp?.3:seen<=4?.85:seen>=8?bluff(s):.2);if(s.cpuBet)s.note='상대가 먼저 걸었습니다 · 콜 3칩 · 레이즈 4칩';}
 if(s.id===4){s.faceRules=true;s.showBack=false;s.faceChoice=null;for(let i=0;i<2;i++)s.cards[i+2]=2*Math.floor(rnd(s)*5)+(s.cards[i]%2?2:1);}
 if(s.id===7)s.cpuLow=rnd(s)<accuracy(s)?s.cards[1]<5.5:rnd(s)<.5;
 if(s.id===5||s.id===6)dealDuel(s);
 if(s.id>=9){s.prize=s.prizes[s.round-1];s.cpuBid=undefined;
 if(s.id===13){const choices=s.hands[1].flatMap(num=>range(3).map(stand=>{const pile=s.stacks[stand],sum=pile.reduce((a,b)=>a+b,0)+num;return {num,stand,priority:rnd(s)*Math.max(.03,1-accuracy(s))*12+(sum>=13?-pile.length:sum/10)};}));s.cpuRock=choices.sort((a,b)=>b.priority-a.priority)[0];}
 if(s.id===9){s.leader??=rnd(s)<.5?0:1;if(s.leader===1)s.cpuBid=[...s.hands[1]].map(x=>({x,
  value:rnd(s)*(1.05-accuracy(s))+(x/8)*accuracy(s)*(s.score[1]<=s.score[0]?.55:.2)
 })).sort((a,b)=>b.value-a.value)[0].x;}}
}
export function cardScene(s){
 if(s.memory||s.equation)return duelScene(s);
 const [a,b,c,d]=s.cards,id=s.id,reveal=s.phase==='reveal',face=(name,value)=>({name,value:String(value)});
 if(id===3)return [face('내 이마',reveal?a:'?'),face('상대 이마',b)];
 if(id===4&&s.faceRules)return [face('내 앞면',a),face('내 뒷면',c),face('상대 앞면',b),face('상대 뒷면',reveal&&s.showBack?d:'?')];
 if(id===4)return [face('내 앞면',reveal?a:'?'),face('내 뒷면',c),face('상대 앞면',b),face('상대 뒷면',reveal?d:'?')];
 if(id===5)return [face('왼쪽',s.phase==='choose'?'?':a),face('오른쪽',s.phase==='choose'?'?':b),face('상대 자리',s.phase==='memorize'?'?':s.side?'오른쪽':'왼쪽')];
 if(id===6)return [face('내 숫자',a),face('공통 숫자',s.common),face('표적',s.target),face('상대 숫자',reveal?b:'?')];
 if(id===7)return [face('내 숫자',a),face('공통 숫자',s.common),face('상대 숫자',reveal?b:'?')];
 if(id===8)return [face('내 패 A',a),face('내 패 B',c),face('상대 패 A',reveal?b:'?'),face('상대 패 B',reveal?d:'?')];
 if(id===11)return [face('경매 칸',s.prize)];
 if(id===13)return s.stacks.map((rocks,i)=>face(platforms[i]+' · '+rocks.length+'개',rocks.reduce((a,b)=>a+b,0)));
 if(id===9)return [face('상대 패',s.cpuBid===undefined?'후공':tileColour(s.cpuBid)),face('내 패',reveal?s.bid:'선택')];
 return [face('이번 상금',s.prize),face('상대 입찰',reveal?s.cpuBid+1:'?'),...(id===12?[face('이월',s.carry)]:[])];
}
export function cardMoves(s){
 if(s.phase==='reveal')return [action('next',s.round===rounds(s.id)?'최종 결과':'다음 라운드')];
 if(s.phase==='memorize')return [action('hide','기억했어요 · 덮기')];
 if(s.memory||s.equation)return duelMoves(s);
 if(s.id===4&&s.faceRules&&s.faceChoice==null)return ['앞면','뒷면','양면'].map((label,i)=>action(i,label));
 if(s.id===13)return s.hands[0].flatMap(v=>platforms.map(t=>action(v+'/'+t,v+' · '+t)));
 if(s.id>=9)return s.hands[0].map(i=>action(i,s.id===9?i:i+1));
 const labels=s.id===6?ops:s.id===7?['높다','낮다']:s.id===8?['유지','A 교체','B 교체']:['포기','콜','레이즈'];
 return labels.map((name,i)=>action(i,name));
}
export function playCards(s,m){
 if(s.phase==='reveal'){if(s.round===rounds(s.id)){scored(s);return;}s.round++;s.note='';deal(s);return;}
 if(s.phase==='memorize'){s.phase='choose';return;}
 if(s.memory||s.equation){playDuel(s,m.key);return;}
 const id=s.id,v=Number(m.key);let [a,b,c,d]=s.cards;let delta=0,detail='';
 if(id===4&&s.faceRules){
 if(s.faceChoice==null){s.faceChoice=v;return;}
 const theirBack=rnd(s)<accuracy(s)?d>b:rnd(s)<.5,other=theirBack?d:b,mine=s.faceChoice===2?Math.min(a,c):s.faceChoice===0?a:c;
 const fold=v===2&&other<a&&rnd(s)<accuracy(s);s.showBack=!!(theirBack&&v!==0&&!fold);
 delta=v===0?-1:fold?1:(s.faceChoice===2?(mine>other?1:-1):Math.sign(mine-other))*(s.faceChoice===2?4:v===2?3:2);
 detail=v===0?'내 포기':fold?'상대 포기':['앞면','뒷면','양면'][s.faceChoice]+' '+mine+' 대 상대 '+(theirBack?'뒷면 ':'앞면 ')+other;
 s.score[0]+=delta;s.score[1]-=delta;s.note=detail+' · 내 칩 '+(delta>0?'+':'')+delta;s.phase='reveal';return;
 }
 if(id===13){const [num,label]=m.key.split('/'),mine={num:Number(num),stand:platforms.indexOf(label),seat:0},other={...s.cpuRock,seat:1};
 const order=[mine,other].sort((a,b)=>b.num-a.num||(s.round%2?a.seat-b.seat:b.seat-a.seat));
 const text=[];for(const r of order){const pile=s.stacks[r.stand],bad=pile.reduce((a,b)=>a+b,0)+r.num>=13,cost=bad?pile.length:0;if(bad)pile.length=0;pile.push(r.num);s.score[r.seat]-=cost;s.hands[r.seat]=s.hands[r.seat].filter(n=>n!==r.num);text.push((r.seat?'상대':'나')+' '+platforms[r.stand]+'에 '+r.num+(cost?' (−'+cost+'점)':''));}
 s.note=text.join(' · ');s.phase='reveal';return;
 }
 if(id>=9){
 const cpu=s.hands[1],prize=s.prize;
 const contested=id===11?bingoLines.filter(line=>line.includes(prize-1)):[];const completesLine=contested.some(line=>[0,1].some(seat=>line.filter(i=>s.fields[i]===seat).length===2));
 if(s.cpuBid===undefined){// Bid by the prize's size (debts count by size too); Hard half and Hell fully rank it among the prizes still to come.
 const worth=Math.abs(prize+(id===12?s.carry:0)),later=s.prizes.slice(s.round).map(Math.abs),plain=Math.min(.95,worth/(id===14?5:10)),ranked=later.filter(x=>x<worth).length/Math.max(1,later.length);
 const weight=id===9?(v%2?.6:.45):id===11?(completesLine ? .99 : contested.filter(line=>!line.some(i=>s.fields[i]===0)).length*.16+.18):plain+(ranked-plain)*({Hard:.5,Hell:1}[s.level]??0);
 const ordered=cpu.slice().sort((a,b)=>a-b);s.cpuBid=rnd(s)>accuracy(s)?pick(cpu,()=>rnd(s)):ordered[Math.min(cpu.length-1,Math.floor(weight*cpu.length))];}
 const ai=s.cpuBid;s.bid=v;s.hands[0]=s.hands[0].filter(x=>x!==v);s.hands[1]=cpu.filter(x=>x!==ai);
 if(id===11){if(ai!==v)s.fields[s.prize-1]=Number(ai>v);s.score=[0,1].map(p=>s.fields.filter(v=>v===p).length+10*bingoLines.filter(line=>line.every(k=>s.fields[k]===p)).length);
 s.note=s.prize+'번 칸 · 내 입찰 '+(v+1)+' / 상대 '+(ai+1)+(ai===v?' · 유찰':v>ai?' · 내 낙찰':' · 상대 낙찰');s.phase='reveal';return;}
 let reward=id===9?1:s.prize;
 if(id===12)reward+=s.carry;
 if(v!==ai){let winner=Number(ai>v);if(id===14&&reward<0)winner=1-winner;s.score[winner]+=reward;s.carry=0;detail=(winner?'상대':'나')+' '+reward+'점';}
 else {if(id===12)s.carry=reward;detail='동률';}
 if(id===9){if(v!==ai)s.leader=Number(ai>v);s.note='나 '+v+' · 상대 '+tileColour(ai)+' · '+detail;}
 else s.note='나 '+(v+1)+' · 상대 '+(ai+1)+' · '+detail;
 }else{
 if(id<=5){const me=id===3?a:id===4?a+c:s.side?a:b,them=id===3?b:id===4?b+d:s.side?b:a;
 const cpuEstimate=id===3?5.5-a:id===4?d-a:them-me;
 // The opponent sees our front and its own reverse in double-sided play.
 const fold=v===2&&cpuEstimate<-2&&rnd(s)<accuracy(s);
 // When the opponent opened, the pot is already raised: a call plays for 3 and a re-raise for 4.
 const opened=id===3&&s.cpuBet?1:0;
 delta=v===0?-1:fold?1+opened:Math.sign(me-them)*((v===2?3:2)+opened);detail=v===0?(opened?'상대 선베팅 · ':'')+'내 포기':fold?'상대 포기':(opened?'상대 선베팅 · ':'')+me+' 대 '+them;
 }else if(id===6){const best=operations(b,s.common,s.target);const ai=rnd(s)<accuracy(s)?best[0][0]:pick(ops,()=>rnd(s));const mine=calc(a,ops[v],s.common),theirs=calc(b,ai,s.common);delta=Math.sign(Math.abs(theirs-s.target)-Math.abs(mine-s.target))*2;detail=mine+' 대 '+theirs+' · 목표 '+s.target;
 }else if(id===7){const own=Math.sign(a-b)*(v?-1:1),cpu=Math.sign(b-a)*(s.cpuLow?-1:1);delta=Math.sign(own-cpu)*2;detail='합계 '+(a+s.common)+' 대 '+(b+s.common)+' · 상대 선언 '+(s.cpuLow?'낮다':'높다');
 }else {if(v===1)s.cards[0]=a=card(s);if(v===2)s.cards[2]=c=card(s);if(s.rival!==undefined){if(s.rival===1)s.cards[1]=b=card(s);if(s.rival===2)s.cards[3]=d=card(s);}else if(b!==d&&rnd(s)<accuracy(s)){if(b<d)s.cards[1]=b=card(s);else s.cards[3]=d=card(s);}delta=Math.sign(bestPair([a,c])-bestPair([b,d]))*2;detail='나 '+a+'·'+c+' / 상대 '+b+'·'+d;}
 s.score[0]+=delta;s.score[1]-=delta;s.note=detail+' · 내 칩 '+(delta>0?'+':'')+delta;
 }
 s.phase='reveal';
}
