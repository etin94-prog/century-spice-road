import {wythoffRank} from './second-strategy.js?v=replay-1';
import {range,around,action,end,scored} from './second-catalog.js?v=replay-1';
const edge=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
const line=(a,b,n)=> Math.floor(a/n)===Math.floor(b/n)?1:a%n===b%n?n:Math.abs(a%n-b%n)===Math.abs(Math.floor(a/n)-Math.floor(b/n))?(b-a)/(Math.abs(a%n-b%n)):0;
const own=p=>p?'◆':'●';
function board(s,n,fill=''){s.n=n;s.b=Array(n*n).fill(fill);}
export function setupBoard(s){
 const id=s.id;
 if(id<=2){board(s,7);s.walls=[];s.units=[[8,40],[12,36]];s.setup=0;return;}
 if(id<=17){s.heaps=id===17?[7,10]:[3,5,7];return;}
 if(id===18){board(s,5,'■');s.b[0]='☠';}
 else if(id<=20){s.n=6;s.b=Array(12).fill('♟');}
 else if(id===30){s.n=3;s.b=range(6).flatMap(a=>range(6).filter(b=>a<b).map(b=>'ABCDEF'[a]+'—'+'ABCDEF'[b]));s.owners=Array(15).fill(-1);}
 else {board(s,({21:5,22:5,23:5,24:5,25:3,26:6,27:3,28:6,29:5,31:3,32:6})[id]);if(id===27)s.b=Array(27).fill('');if(id===28)s.b=Array(12).fill('');if(id===31)s.b=['◆','◆','◆','','','','●','●','●'];if(id===32){[1,4].forEach(i=>s.b[i]='◆');[31,34].forEach(i=>s.b[i]='●');}}
}
function territory(s){
 const seen=new Set(), points=[0,0],largest=[0,0];let shared=false;const ownership=Array(49).fill(-1);
 for(const i of range(49)){if(seen.has(i))continue;const q=[i];seen.add(i);const owners=new Set();
 for(let j=0;j<q.length;j++){const v=q[j];s.units.forEach((a,p)=>{if(a.includes(v))owners.add(p)});for(const z of around(v,7))if(!seen.has(z)&&!s.walls.includes(edge(v,z))){seen.add(z);q.push(z);}}
 if(owners.size===2)shared=true;else if(owners.size){const [p]=owners;for(const cell of q)ownership[cell]=p;points[p]+=q.length;largest[p]=Math.max(largest[p],q.length);}
 }return {points,largest,shared,ownership};
}
const direction=(a,b)=>b===a+1?'오른쪽 벽':b===a-1?'왼쪽 벽':b>a?'아래쪽 벽':'위쪽 벽';
function wallActions(s){
 const occupied=s.units.flat(),p=s.turn, moves=[];
 if(s.setup<4)return range(49).filter(i=>!occupied.includes(i)).map(i=>action('c'+i,'배치',i,3-Math.abs(i%7-3)));
 const openings=v=>around(v,7).filter(b=>!s.walls.includes(edge(v,b)));
 function record(a,b){for(const z of openings(b)){
 const pressure=s.units[1-p].reduce((v,k)=>v+1/(1+Math.abs(k%7-z%7)+Math.abs((k/7|0)-(z/7|0))),0);
 moves.push(action('c'+a+'/c'+b+'/'+direction(b,z),direction(b,z),null,pressure+openings(b).length*.14));}}
 s.units[p].forEach((a,j)=>{const dest=new Set(s.id===1?[a]:[]);
 for(const b of openings(a).filter(x=>!occupied.includes(x))){dest.add(b);for(const c of openings(b).filter(x=>!occupied.includes(x))){const straight=b-a===c-b;if(s.id===1||(j>=2)===straight)dest.add(c);}}
 for(const b of dest)record(a,b);});
 if(!moves.length)for(const a of s.units[p])record(a,a);
 return moves;
}
function rays(s,a,extra=-1,freed=-1){const r=[];for(const b of around(a,s.n,true)){const step=b-a;let k=b,prev=a;while(k>=0&&k<s.b.length&&Math.abs(k%s.n-prev%s.n)<=1&&k!==extra&&(!s.b[k]||k===freed)){r.push(k);prev=k;k+=step;}}return r;}
function lines(b,n,k,pattern,completed,at){let count=0;for(let a=0;a<b.length;a++)for(const [x,y] of [[1,0],[0,1],[1,1],[-1,1]]){
 let ex=a%n+x*(k-1),ey=(a/n|0)+y*(k-1);if(ex<0||ex>=n||ey<0||ey>=Math.ceil(b.length/n))continue;
 if(range(k).every(i=>b[a+i*(x+y*n)]===pattern[i])){count++;if(completed){const cells=range(k).map(i=>a+i*(x+y*n));if(cells.includes(at))completed.push(cells);}}}return count;}
const trio=b=>lines(b,3,3,['●','●','●']);
export function boardMoves(s){
 const {id,n,b,turn:p}=s, out=[]; const add=(path,rank=0)=>out.push(action(path,path,null,rank));
 if(id<=2)return wallActions(s);
 if(id<=17){s.heaps.forEach((h,j)=>range(h).forEach(k=>{const left=s.heaps.map((v,i)=>v-(i===j?k+1:0));let good=left.reduce((a,v)=>a^v,0)===0;if(id===16&&left.every(v=>v<=1))good=left.filter(Boolean).length%2===1;out.push(action(j+','+(k+1),(j+1)+'더미 −'+(k+1),null,id===17?wythoffRank(left):good?3:0));}));if(id===17)range(Math.min(...s.heaps)).forEach(k=>out.push(action('2,'+(k+1),'양쪽 −'+(k+1),null,wythoffRank(s.heaps.map(v=>v-k-1)))));return out;}
 if(id===18)return b.flatMap((v,i)=>v?[action('c'+i,v,i,i===0?-99:0)]:[]);
 if(id<=20){b.forEach((v,i)=>{if(!v)return;if(id===19)add('c'+i+'/한 개');if(b[i+1])add('c'+i+'/두 개');});return out;}
 if(id===30)return b.flatMap((v,i)=>s.owners[i]===-1?[action('c'+i,v,i,triangle(s,i,p)?-10:0)]:[]);
 if(id===31){b.forEach((v,i)=>{if(v!==own(p))return;for(const j of around(i,n,true)){const dy=(j/n|0)-(i/n|0);if(dy!==(p?1:-1))continue;if(i%n===j%n?!b[j]:b[j]===own(1-p))add('c'+i+'/c'+j,(b[j]?2:0)+(j<3||j>=6?5:0));}});return out;}
 if(id===32){b.forEach((v,i)=>{if(v===own(p))for(const j of rays(s,i))for(const k of rays(s,j,-1,i))add('c'+i+'/c'+j+'/c'+k,around(k,n,true).some(a=>b[a]===own(1-p))?1:0);});return out;}
 b.forEach((v,i)=>{if(v)return;
 if(id===21||id===22){for(const j of around(i,n))if(!b[j]&&(id===22?j>i:p?j===i+1:j===i+n))add('c'+i+'/c'+j);return;}
 if((id===23||id===24)&&around(i,n).some(j=>b[j]===own(id===23?1-p:p)))return;
 if(id===27&&trio(b.slice(i-i%9,i-i%9+9)))return;
 const types=id===29?['S','O']:id===26?['●','◆']:[id===27||id===28?'●':own(p)];
 for(const t of types){const trial=b.slice();trial[i]=t;let rank=0;
 if(id===29)rank=lines(trial,n,3,'SOS')-lines(b,n,3,'SOS');
 if(id===26)rank=lines(trial,n,5,Array(5).fill(t))*(p?-20:20);
 if(id===25)rank=-lines(trial,n,3,Array(3).fill(t))*12;
 if(id===28)rank=trial.join(' ').includes('● ● ●')?10:0;
 add('c'+i+(types.length>1?'/'+t:''),rank);}
 });return out;
}
function triangle(s,i,p){const [a,b]=s.b[i].split('—');return [...'ABCDEF'].some(c=>c!==a&&c!==b&&[a,b].every(x=>s.owners[s.b.indexOf([x,c].sort().join('—'))]===p));}
export function playBoard(s,m){
 const {id,b,turn:p,n}=s; const parts=m.key.split('/'),[a,z,k]=parts.map(t=>Number(t.slice(1)));
 if(id<=2){
 if(s.setup<4){s.units[p].push(a);s.setup++;s.turn=[0,1,1,0,0][s.setup];return;}
 s.units[p][s.units[p].indexOf(a)]=z;const dest=around(z,7).find(v=>direction(z,v)===parts[2]);s.walls.push(edge(z,dest));const t=territory(s);s.score=t.points;
 s.lastWall=[z,dest];if(!t.shared){s.finalOwnership=t.ownership;const d=t.points[0]-t.points[1]||t.largest[0]-t.largest[1];end(s,d===0?-1:Number(d<0),t.points.join(' 대 ')+'칸 · 최대 영역 '+t.largest.join(' / '));}
 }else if(id<=17){const [h,t]=m.key.split(',').map(Number);s.heaps=s.heaps.map((v,i)=>v-(h===2&&id===17||h===i?t:0));if(!s.heaps.some(Boolean))end(s,id===16?1-p:p,'마지막 돌');}
 else if(id===18){for(const i of range(25))if(i%5>=a%5&&(i/5|0)>=(a/5|0))b[i]='';if(a===0)end(s,1-p,'독 조각');}
 else if(id<=20){b[a]='';if(parts[1]==='두 개')b[a+1]='';}
 else if(id<=22){b[a]=b[z]=own(p);s.dominoes??=[];s.dominoes.push([a,z,p]);}
 else if(id===30){s.owners[a]=p;if(triangle(s,a,p))end(s,1-p,'단색 삼각형');}
 else if(id===31||id===32){b[a]='';b[z]=own(p);if(id===32)b[k]='▧';else if((z/n|0)===(p?2:0))end(s,p,'끝줄 도착');}
 else {const token=parts[1]||([27,28].includes(id)?'●':own(p));b[a]=token;
 if(id===25&&lines(b,n,3,Array(3).fill(token)))end(s,1-p,'같은 돌 셋');
 if(id===26&&lines(b,n,5,Array(5).fill(token)))end(s,0,'같은 돌 다섯');
 if(id===28&&b.join(' ').includes('● ● ●'))end(s,p,'연속 세 돌');
 if(id===29){s.scoringLines=[];lines(b,n,3,'SOS',s.scoringLines,a);const gained=s.scoringLines.length;if(gained)s.scoringSeat=p;s.score[p]+=gained;if(!b.includes(''))scored(s);if(gained)return;}}
 s.turn=1-p;
 if(!s.end&&!boardMoves(s).length){if(id===25)end(s,-1,'만판');else if(id===27||id===26)end(s,id===26?1:1-p,'모든 판 종료');else end(s,p,'상대가 둘 수 없습니다');}
}
export function wallSides(s,i){
 return around(i,7).flatMap(j=>{
  const index=s.walls.indexOf(edge(i,j));
  if(index<0)return [];
  return [{side:j===i+1?'right':j===i-1?'left':j>i?'bottom':'top',owner:index%2}];
 });
}
export function wallStyle(s,i){return around(i,7).filter(j=>s.walls.includes(edge(i,j))).map(j=>'wall-'+(j===i+1?'r':j===i-1?'l':j>i?'b':'t')).join(' ');}
