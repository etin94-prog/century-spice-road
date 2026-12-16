import {duelInstruction} from './second-poker-duels.js?v=ladder-1';
import {wallInfluence,amazonTerritory,orderValue} from './second-strategy.js?v=ladder-1';
import {solved,perfect} from './second-solve.js?v=ladder-1';
import {catalog,range,pick} from './second-catalog.js?v=ladder-1';
import {boardMoves,playBoard,setupBoard,wallStyle,setupCount,squarePiece} from './second-board.js?v=p4d';
import {cardMoves,playCards,setupCards,cardScene} from './second-cards.js?v=ladder-1';
import {puzzleMoves,playPuzzle,setupPuzzle,puzzleHint,puzzleFace} from './second-puzzles.js?v=ladder-1';
export {catalog,cardScene,puzzleHint};
export const isCard=id=>id>=3&&id<=14;
export function newGame(id,seed,level="Medium",options={}){if(!catalog[id-1])throw Error('Unknown game');const s={id,level,turn:0,score:[0,0],end:'',note:''};if(id<=2&&options.players>2)s.players=Math.min(4,options.players);if(seed!==undefined&&(id>=33||isCard(id)))s.rng=seed; (isCard(id)?setupCards:id>=33?setupPuzzle:setupBoard)(s);return s;}
export const legal=s=>s.end?[]:(isCard(s.id)?cardMoves:s.id>=33?puzzleMoves:boardMoves)(s);
export function move(s,m){(isCard(s.id)?playCards:s.id>=33?playPuzzle:playBoard)(s,m);}
// Wall Go levels, measured with qa/wallgo-levels.mjs so each step beats the one below about
// three to nine games in ten (Hell is meant to be a clear step up): a share of random moves, how many candidate moves are weighed, noise on
// their values, and how far ahead the side looks (none, the strongest few replies, or every reply).
export const WALL_LEVELS={Easy:{random:.62,width:8,noise:9,replies:0},Medium:{random:.36,width:10,noise:5,replies:0},Hard:{random:.12,width:14,noise:3,replies:0},Hell:{random:0,width:18,noise:.3,replies:6,influence:.5}};
const wallOutcome=(st,p)=>st.winners?(st.winners.includes(p)?(st.winners.length>1?0:1):-1):st.winner!==undefined?(st.winner===p?1:st.winner===-1?0:-1):st.end==='무승부'?0:(st.end==='승리')===(p===0)?1:-1;
function wallValue(st,p,influence=.4){
 if(st.end)return wallOutcome(st,p)*1000;
 const rival=Math.max(...st.score.filter((_,q)=>q!==p));
 return (st.score[p]-rival)*2+wallInfluence(st,p)*influence;
}
// 돌파 is spent only when it clearly pays: it must beat the best ordinary move by this much.
const BREAK_MARGIN=6;
const isBreak=m=>m.key.includes('/돌파/');
function wallComputer(s,options,level){
 const cfg=WALL_LEVELS[level]||WALL_LEVELS.Medium,me=s.turn;
 if(options.length===1)return options[0];
 const plain=options.filter(m=>!isBreak(m)),breaks=options.filter(isBreak);
 if(Math.random()<cfg.random)return pick(plain.length?plain:options);
 const byRank=list=>list.slice().sort((a,b)=>b.rank-a.rank||Math.random()-.5);
 const candidates=byRank(plain.length?plain:options).slice(0,cfg.width);
 if(plain.length&&breaks.length)candidates.push(...byRank(breaks).slice(0,Math.max(3,cfg.width>>2)));
 let best=-Infinity,choice=candidates[0];
 for(const m of candidates){
 const next=structuredClone(s);move(next,m);let value=wallValue(next,me,cfg.influence);
 if(cfg.replies&&!next.end&&next.turn!==me){
 const replies=legal(next).sort((a,b)=>b.rank-a.rank).slice(0,cfg.replies);
 for(const r of replies){const after=structuredClone(next);move(after,r);value=Math.min(value,wallValue(after,me,cfg.influence));}
 }
 if(isBreak(m)&&plain.length)value-=BREAK_MARGIN;
 value+=Math.random()*cfg.noise;
 if(value>best){best=value;choice=m;}
 }
 return choice;
}
// Tables 15-32, measured with qa/second-ladder.mjs: a share of random moves, how often a solved table
// plays the proven move (Hell always, and it sets traps when lost), how many candidates are weighed
// and how many of the strongest replies are checked (SOS takes a smaller random share: a random letter
// there usually hands over a line); look is the share of moves on tables 26 and 32 chosen by
// scoring the whole board (2: every move, also assuming the best reply on 26).
export const TABLE_LEVELS={Easy:{random:.7,proof:0,width:12,replies:0,look:{26:0,32:0}},Medium:{random:.3,proof:0,width:12,replies:0,look:{26:.5,32:.2}},Hard:{random:.1,proof:.75,width:18,replies:3,look:{26:.7,32:.68}},Hell:{random:0,proof:1,width:28,replies:8,look:{26:2,32:1}}};
// Exact margin over the remaining SOS moves. Scoring keeps the turn.
// The memo stores future points, independent of the current score and seat.
function sosFinish(s,options){
 const board=s.b.slice(),n=s.n,free=[];
 board.forEach((v,i)=>{if(!v)free.push(i)});
 if(!free.length||free.length>7)return;
 const groups=board.map(()=>[]);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
   if(x+2*dx>=n||x+2*dx<0||y+2*dy>=n)continue;
   const i=y*n+x,j=i+dx+dy*n,k=j+dx+dy*n,triplet=[i,j,k];
   for(const pos of triplet)groups[pos].push(triplet);
 }
 const memo=new Map();
 function take(i,letter){
   board[i]=letter;
   let earned=0;
   for(const [a,b,c] of groups[i])if(board[a]==='S'&&board[b]==='O'&&board[c]==='S')earned++;
   const rest=best();
   board[i]='';
   return earned?earned+rest:-rest
 }
 function best(){
   let key=0;
   for(const i of free)key=key*3+(board[i]==='S'?1:board[i]==='O'?2:0);
   if(memo.has(key))return memo.get(key);
   let value=-Infinity;
   for(const i of free)if(!board[i])value=Math.max(value,take(i,'S'),take(i,'O'));
   if(value===-Infinity)value=0;
   memo.set(key,value);return value
 }
 let chosen,score=-Infinity;
 for(const option of options){
   const [cell,letter]=option.key.split('/');
   const value=take(+cell.slice(1),letter);
   if(value>score||(value===score&&option.rank>chosen.rank)){chosen=option;score=value}
 }
 return chosen
}
// Order wins as soon as either mark connects five. Chaos needs a full
// board with no such line. Solve only small public endgames, without mutating s.
function orderFinish(s,options){
 const board=s.b.slice(),n=s.n,free=[],windows=board.map(()=>[]);
 board.forEach((v,i)=>{if(!v)free.push(i)});
 if(!free.length||free.length>6)return;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
   if(x+4*dx<0||x+4*dx>=n||y+4*dy>=n)continue;
   const line=Array.from({length:5},(_,k)=>x+y*n+k*(dx+n*dy));
   for(const pos of line)windows[pos].push(line)
 }
 const memo=new Map();
 function after(pos,t,player,left){
   const blank=board[pos];board[pos]=t;
   const win=windows[pos].some(line=>line.every(k=>board[k]===t));
   const result=win?0:left===1?1:solve(1-player,left-1);
   board[pos]=blank;return result
 }
 function solve(player,left){
   let key=0;
   for(const i of free)key=key*3+(!board[i]?0:board[i]==='●'?1:2);
   if(memo.has(key))return memo.get(key);
   for(const i of free)if(!board[i])for(const t of ['●','◆']){
     if(after(i,t,player,left)===player){memo.set(key,player);return player}
   }
   memo.set(key,1-player);return 1-player
 }
 const ordered=options.slice().sort((a,b)=>b.rank-a.rank);
 return ordered.find(m=>{
   const [cell,t]=m.key.split('/');
   return after(+cell.slice(1),t,s.turn,free.length)===s.turn
 })||ordered[0]
}
// Order and Chaos has asymmetric seats. A single missed block can end a
// long round. Teach line awareness sooner, keeping endgame search for Hell.
const orderLevels=Object.fromEntries(Object.entries(TABLE_LEVELS).map(([name,base])=>{
 const [random,vision]=({Easy:[.32,.40],Medium:[.12,.74],Hard:[.055,.90],Hell:[0,2]})[name];
 return [name,{...base,random,look:{...base.look,26:vision}}];
}));
export function computer(s,options,level="Medium"){if(s.id<=2)return wallComputer(s,options,level);const levels=s.id===26?orderLevels:TABLE_LEVELS;const cfg=levels[level]||levels.Medium;if(Math.random()<cfg.random*(s.id===29?.4:1))return pick(options);if(options.length===1)return options[0];
 if(s.id===26&&level==='Hell'&&s.b.filter(x=>!x).length<=6)return orderFinish(s,options);
 if(s.id===29&&s.b.filter(x=>!x).length<=({Medium:2,Hard:4,Hell:7}[level]||0))return sosFinish(s,options);
 // On the two pin rows, mobility alone misses splits into losing subgames.
 const proof=level==='Medium'?([15,16,17].includes(s.id)?.32:[19,20].includes(s.id)?.38:0):cfg.proof;
 if(solved(s.id)&&Math.random()<proof){const proven=perfect(s,options,{traps:level==="Hell"});if(proven&&!Array.isArray(proven))return proven;if(proven?.length)options=proven;if(options.length===1)return options[0];}
 const top=Math.max(...options.map(m=>m.rank));if(isCard(s.id)||s.id>=33)return pick(options.filter(m=>m.rank===top));
 // The two open boards are scored as a whole: Amazons by the territory a move leaves (arrow included),
 // order and chaos by the open windows.
 // Col: taking a shared square costs the opponent a move. Prefer edges
 // where the adjacent squares are already inaccessible to our colour.
 if(s.id===24&&level!=='Easy'&&(level!=='Medium'||Math.random()<.66)){
   const own=new Set(options.map(m=>Number(m.key.slice(1))));
   const rival=s.turn?'●':'◆',n=s.n;
   const scores=options.map(m=>{
     const i=Number(m.key.slice(1));
     const adjacent=[i-n,i+n];
     if(i%n)adjacent.push(i-1);
     if(i%n<n-1)adjacent.push(i+1);
     const shared=!adjacent.some(j=>s.b[j]===rival);
     return (shared?1.5:0)-adjacent.filter(j=>own.has(j)).length;
   });
   const best=Math.max(...scores);
   return pick(options.filter((_,i)=>scores[i]===best));
 }
 const after=m=>{const b=s.b.slice(),[a,z,k]=m.key.split('/');if(s.id===26)b[Number(a.slice(1))]=z;else{b[Number(a.slice(1))]='';b[Number(z.slice(1))]=s.turn?'◆':'●';b[Number(k.slice(1))]='▧';}return b;};
 const look=cfg.look?.[s.id]||0,judged=Math.random()<look,bonus=new Map(),rank=m=>{if(!judged)return m.rank;if(!bonus.has(m.key))bonus.set(m.key,s.id===32?amazonTerritory(s.n,after(m),s.turn)*.5:orderValue(after(m),s.n,s.turn,look>1)*.3);return m.rank+bonus.get(m.key);};
 const candidates=options.map(m=>({m,noise:Math.random()})).sort((a,b)=>rank(b.m)-rank(a.m)||b.noise-a.noise).slice(0,s.id===32&&!cfg.replies?5:cfg.width);
 const utility=(state,player)=>state.end==='무승부'?0:(state.end==='승리')===(player===0)?100:-100;
 // In SOS every level at least looks at the best line it would hand over.
 const watch=cfg.replies||(s.id===29?1:0);
 let best=-Infinity,choice=candidates[0].m;
 for(const {m,noise} of candidates){
 const next=structuredClone(s);move(next,m);let value=rank(m)+noise*.12;
 if(next.end)value+=utility(next,s.turn);
 else if(s.id>=18&&s.id!==32){
 const replies=legal(next);value+=Math.min(20,replies.length)*(next.turn===s.turn?.08:-.08);
 // (the eight strongest replies; skipped when the reply check below already covers them)
 if(next.turn!==s.turn&&watch<8){for(const r of replies.slice().sort((a,b)=>b.rank-a.rank).slice(0,8)){
 const after=structuredClone(next);move(after,r);if(after.end&&utility(after,s.turn)<0){value-=60;break;}}}
 }
 if(watch&&!next.end&&next.turn!==s.turn){
 const replies=legal(next).sort((a,b)=>b.rank-a.rank).slice(0,watch);
 // In SOS a line handed over is a point, and the rival keeps moving: Hell adds up every cell that scores.
 let threat=0,chain=0;const cells=new Set();for(const reply of replies){const after=structuredClone(next);move(after,reply);
 threat=Math.max(threat,after.end?-utility(after,s.turn):reply.rank*(s.id===29?1:.2));
 const cell=reply.key.split('/')[0];if(s.id===29&&level==='Hell'&&reply.rank>0&&!cells.has(cell)){cells.add(cell);chain+=reply.rank;}}value-=Math.max(threat,chain);
 }
 if(value>best){best=value;choice=m;}
 }
 return choice;}
export function faces(s){const id=s.id;if(id<=2)return range(49).map(i=>{let p=s.units.findIndex(u=>u.includes(i));return {text:p<0?'':(id===2&&squarePiece(s,s.units[p].indexOf(i))?'■':'●'),cls:wallStyle(s,i)+(p<0?'':' side'+p)};});
 if(id===36)return s.rods.map(r=>({text:r.join(' · ')||'│',cls:'rod'}));
 return (s.b||[]).map((v,i)=>({text:id>=33?puzzleFace(s,i):v,cls:(id===43?'set'+Math.floor(v/9):id===30?'side'+s.owners[i]:id>=33?'':v==='●'?'side0':v==='◆'?'side1':'')+(s.fixed?.includes(i)?' fixed':'')+(id===45?' box'+(((i/s.n|0)>>1)+(i%s.n/(s.n===6?3:2)|0))%2:'')+(id===27?' sub'+Math.floor(i/9):'')}));
}
export function instruction(s,depth,prefix=[]){
 if(s.end)return s.end;if((s.memory||s.equation)&&s.phase!=="reveal")return duelInstruction(s);if(isCard(s.id))return s.phase==='reveal'?'패 공개':s.phase==='memorize'?'카드 위치를 기억하세요':s.id===4&&s.faceRules&&s.faceChoice==null?'승부할 카드 면을 고르세요':s.id===13?(depth?'받침대를 고르세요':'놓을 바위를 고르세요'):s.id>=9?'입찰패를 고르세요':s.id===6?'표적에 맞는 연산을 고르세요':s.id===7?'높거나 낮을지 선언하세요':s.id===8?'유지하거나 교체하세요':s.id===3&&s.cpuBet?'상대가 먼저 걸었습니다 · 받거나 포기하세요':'포기하거나 승부를 거세요';
 if(s.id<=2)return s.setup<setupCount(s)?(s.id===2&&s.players>2?(s.units[s.turn].length?'사각 말':'원형 말')+'을 빈칸에 배치하세요':'빈칸에 말을 배치하세요'):prefix[1]==='돌파'?(depth<3?'벽을 넘어 지나갈 칸을 고르세요':depth===3?'세울 벽을 고르거나 한 칸 더 가세요':'세울 벽의 방향을 고르세요'):['움직일 말을 고르세요','도착 칸을 고르세요'+(s.players>2&&!s.breaks[s.turn]?' · 돌파 가능':''),'세울 벽의 방향을 고르세요'][depth];
 if(s.id===32)return ['이동할 말을 고르세요','도착 칸을 고르세요','화살을 놓을 칸을 고르세요'][depth];
 if(s.id===43)return (depth+1)+'번째 타일을 고르세요';
 if(s.id===51)return ['첫 숫자를 고르세요','연산을 고르세요','두 번째 숫자를 고르세요'][depth];
 const prompts={
  15:'한 더미에서 돌을 가져가세요',16:'마지막 돌은 상대에게 남기세요',17:'한 더미 또는 두 더미에서 가져가세요',
  18:'떼어 낼 초콜릿을 고르세요',19:depth?'넘어뜨릴 개수를 고르세요':'시작 핀을 고르세요',20:'나란한 핀의 첫 핀을 고르세요',
  21:depth?'도미노의 끝 칸을 고르세요':'세로 도미노를 놓으세요',22:depth?'이웃한 끝 칸을 고르세요':'도미노의 첫 칸을 고르세요',
  23:'상대 돌에 접하지 않게 놓으세요',24:'내 돌에 접하지 않게 놓으세요',25:'내 돌 세 개가 이어지지 않게 두세요',
  26:depth?'놓을 돌 모양을 고르세요':'다섯 돌의 줄을 만드세요',27:'끝내지 않을 판을 고르세요',28:'연속 세 돌을 만드세요',
  29:depth?'S 또는 O를 고르세요':'SOS를 만들 칸을 고르세요',30:'칠할 선을 고르세요',31:depth?'도착 칸을 고르세요':'전진할 폰을 고르세요',
  33:'기사의 다음 착지점을 고르세요',34:depth?'뛰어넘어 착지하세요':'뛰어넘을 말을 고르세요',35:'빈칸 옆 타일을 미세요',
  36:depth?'받을 기둥을 고르세요':'옮길 원판의 기둥을 고르세요',37:'앞으로 건널 개구리를 고르세요',38:s.jug?'어느 통이든 정확히 '+s.goal+'L를 담으세요':'5L 통에 4L를 만드세요',
  39:'함께 건널 짐을 고르세요',40:'모든 불빛을 끄세요',41:'흡수할 이웃 색을 고르세요',42:'붙어 있는 같은 색을 고르세요',
  44:s.phase==='show'?'수열을 기억하세요':'기억한 순서로 눌러주세요',46:'단서를 보고 칸을 칠하세요',47:'동전을 놓고 무게를 비교하세요'};
 return prompts[s.id]||(depth?'칸에 넣을 숫자를 고르세요':'채울 칸을 고르세요');
}