import {catalog,range,pick} from './second-catalog.js';
import {boardMoves,playBoard,setupBoard,wallStyle} from './second-board.js';
import {cardMoves,playCards,setupCards,cardScene} from './second-cards.js';
import {puzzleMoves,playPuzzle,setupPuzzle,puzzleHint,puzzleFace} from './second-puzzles.js';
export {catalog,cardScene,puzzleHint};
export const isCard=id=>id>=3&&id<=14;
export function newGame(id){if(!catalog[id-1])throw Error('Unknown game');const s={id,turn:0,score:[0,0],end:'',note:''};(isCard(id)?setupCards:id>=33?setupPuzzle:setupBoard)(s);return s;}
export const legal=s=>s.end?[]:(isCard(s.id)?cardMoves:s.id>=33?puzzleMoves:boardMoves)(s);
export function move(s,m){(isCard(s.id)?playCards:s.id>=33?playPuzzle:playBoard)(s,m);}
export function computer(s,options){if(options.length===1)return options[0];const top=Math.max(...options.map(m=>m.rank));if(isCard(s.id)||s.id>=33)return pick(options.filter(m=>m.rank===top));
 const candidates=options.map(m=>({m,noise:Math.random()})).sort((a,b)=>b.m.rank-a.m.rank||b.noise-a.noise).slice(0,s.id===32?5:12);
 const utility=(state,player)=>state.end==='무승부'?0:(state.end==='승리')===(player===0)?100:-100;
 let best=-Infinity,choice=candidates[0].m;
 for(const {m,noise} of candidates){
 const next=structuredClone(s);move(next,m);let value=m.rank+noise*.12;
 if(next.end)value+=utility(next,s.turn);
 else if(s.id<=2){value+=(next.score[s.turn]-next.score[1-s.turn])*2;}
 else if(s.id>=18&&s.id!==32){
 const replies=legal(next);value+=Math.min(20,replies.length)*(next.turn===s.turn?.08:-.08);
 if(next.turn!==s.turn){for(const r of replies.slice().sort((a,b)=>b.rank-a.rank).slice(0,8)){
 const after=structuredClone(next);move(after,r);if(after.end&&utility(after,s.turn)<0){value-=60;break;}}}
 }
 if(value>best){best=value;choice=m;}
 }
 return choice;}
export function faces(s){const id=s.id;if(id<=2)return range(49).map(i=>{let p=s.units.findIndex(u=>u.includes(i));return {text:p<0?'':(id===2&&s.units[p].indexOf(i)>=2?'■':'●'),cls:wallStyle(s,i)+(p<0?'':' side'+p)};});
 if(id===36)return s.rods.map(r=>({text:r.join(' · ')||'│',cls:'rod'}));
 return (s.b||[]).map((v,i)=>({text:id>=33?puzzleFace(s,i):v,cls:(id===43?'set'+Math.floor(v/9):id===30?'side'+s.owners[i]:id>=33?'':v==='●'?'side0':v==='◆'?'side1':'')+(s.fixed?.includes(i)?' fixed':'')+(id===27?' sub'+Math.floor(i/9):'')}));
}
export function instruction(s,depth){
 if(s.end)return s.end;if(isCard(s.id))return s.phase==='reveal'?'패 공개':s.phase==='memorize'?'카드 위치를 기억하세요':s.id>=9?'입찰패를 고르세요':'이번 선택';
 if(s.id<=2)return s.setup<4?'빈칸에 말을 배치하세요':['움직일 말을 고르세요','도착 칸을 고르세요','세울 벽의 방향을 고르세요'][depth];
 if(s.id===32)return ['이동할 말을 고르세요','도착 칸을 고르세요','화살을 놓을 칸을 고르세요'][depth];
 if(s.id===43)return (depth+1)+'번째 타일을 고르세요';
 if(s.id===51)return ['첫 숫자를 고르세요','연산을 고르세요','두 번째 숫자를 고르세요'][depth];
 return depth?'다음 위치나 값을 고르세요':s.id>=33?'퍼즐을 풀어보세요':'내 차례';
}