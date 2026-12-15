import {wythoffRank} from './second-strategy.js?v=ladder-1';
import {range,around,action,end,scored} from './second-catalog.js?v=ladder-1';
const edge=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
const line=(a,b,n)=> Math.floor(a/n)===Math.floor(b/n)?1:a%n===b%n?n:Math.abs(a%n-b%n)===Math.abs(Math.floor(a/n)-Math.floor(b/n))?(b-a)/(Math.abs(a%n-b%n)):0;
const own=p=>p?'◆':'●';
function board(s,n,fill=''){s.n=n;s.b=Array(n*n).fill(fill);}
export function setupBoard(s){
 const id=s.id;
 if(id<=2){board(s,7);s.walls=[];s.setup=0;const n=s.players||2;
  // 3-4 players start from an empty board: each places a circle then (game 2) a square, in snake order.
  if(n>2){s.units=range(n).map(()=>[]);s.wallBy=[];s.breaks=Array(n).fill(false);s.score=Array(n).fill(0);}else s.units=[[8,40],[12,36]];return;}
 if(id<=17){s.heaps=id===17?[7,10]:[3,5,7];return;}
 if(id===18){board(s,5,'■');s.b[0]='☠';}
 else if(id<=20){s.n=6;s.b=Array(12).fill('♟');}
 else if(id===30){s.n=3;s.b=range(6).flatMap(a=>range(6).filter(b=>a<b).map(b=>'ABCDEF'[a]+'—'+'ABCDEF'[b]));s.owners=Array(15).fill(-1);}
 else {board(s,({21:5,22:5,23:5,24:5,25:3,26:6,27:3,28:6,29:5,31:3,32:6})[id]);if(id===27)s.b=Array(27).fill('');if(id===28)s.b=Array(12).fill('');if(id===31)s.b=['◆','◆','◆','','','','●','●','●'];if(id===32){[1,4].forEach(i=>s.b[i]='◆');[31,34].forEach(i=>s.b[i]='●');}}
}
function territory(s){
 const seats=s.units.length,seen=new Set(),points=Array(seats).fill(0),largest=Array(seats).fill(0);let shared=false;const ownership=Array(49).fill(-1);
 for(const i of range(49)){if(seen.has(i))continue;const q=[i];seen.add(i);const owners=new Set();
 for(let j=0;j<q.length;j++){const v=q[j];s.units.forEach((a,p)=>{if(a.includes(v))owners.add(p)});for(const z of around(v,7))if(!seen.has(z)&&!s.walls.includes(edge(v,z))){seen.add(z);q.push(z);}}
 if(owners.size>=2)shared=true;else if(owners.size){const [p]=owners;for(const cell of q)ownership[cell]=p;points[p]+=q.length;largest[p]=Math.max(largest[p],q.length);}
 }return {points,largest,shared,ownership};
}
// Wall go with 3-4 players (s.players): no preset pieces, snake placement, rotating turns and one 돌파 each.
export const wallSeats=s=>s.players||2;
export const setupCount=s=>s.players>2?s.players*2:4;
const setupTurn=(s,k)=>{const n=wallSeats(s);if(n===2)return [0,1,1,0,0][k];return k>=2*n?0:k<n?k:2*n-1-k;};
// Game 2's square pieces: the two placed ones in a duel, each player's second piece with 3-4 players.
export const squarePiece=(s,j)=>s.players>2?j===1:j>=2;
const direction=(a,b)=>b===a+1?'오른쪽 벽':b===a-1?'왼쪽 벽':b>a?'아래쪽 벽':'위쪽 벽';
function wallActions(s){
 const occupied=s.units.flat(),p=s.turn, moves=[];
 if(s.setup<setupCount(s))return range(49).filter(i=>!occupied.includes(i)).map(i=>action('c'+i,'배치',i,3-Math.abs(i%7-3)));
 const rivals=s.units.filter((_,q)=>q!==p).flat();
 const openings=(v,walls=s.walls)=>around(v,7).filter(b=>!walls.includes(edge(v,b)));
 function record(a,b,list=moves,path='c'+a+'/c'+b,walls=s.walls){for(const z of openings(b,walls)){
 const pressure=rivals.reduce((v,k)=>v+1/(1+Math.abs(k%7-z%7)+Math.abs((k/7|0)-(z/7|0))),0);
 list.push(action(path+'/'+direction(b,z),direction(b,z),null,pressure+openings(b,walls).length*.14));}}
 const shape=(s,j,a,b,c)=>s.id===1||(squarePiece(s,j))===(b-a===c-b);
 s.units[p].forEach((a,j)=>{const dest=new Set(s.id===1?[a]:[]);
 for(const b of openings(a).filter(x=>!occupied.includes(x))){dest.add(b);for(const c of openings(b).filter(x=>!occupied.includes(x))){if(shape(s,j,a,b,c))dest.add(c);}}
 for(const b of dest)record(a,b);});
 if(!moves.length)for(const a of s.units[p])record(a,a);
 // 돌파: once per game (3-4 players) a path may cross exactly one wall, which is taken away.
 // Keys name the path: c<from>/돌파/c<to>/<wall> or c<from>/돌파/c<via>/c<to>/<wall>.
 if(s.players>2&&!s.breaks[p]){const breaks=[],free=x=>!occupied.includes(x),walled=(x,y)=>s.walls.includes(edge(x,y));
 const without=e=>s.walls.filter(w=>w!==e);
 s.units[p].forEach((a,j)=>{for(const b of around(a,7).filter(free)){
 if(walled(a,b))record(a,b,breaks,'c'+a+'/돌파/c'+b,without(edge(a,b)));
 for(const c of around(b,7).filter(free)){if(c===a||!shape(s,j,a,b,c)||walled(a,b)===walled(b,c))continue;
 record(a,c,breaks,'c'+a+'/돌파/c'+b+'/c'+c,without(walled(a,b)?edge(a,b):edge(b,c)));}}});
 moves.push(...breaks);}
 return moves;
}
function rays(s,a,extra=-1,freed=-1){const r=[];for(const b of around(a,s.n,true)){const step=b-a;let k=b,prev=a;while(k>=0&&k<s.b.length&&Math.abs(k%s.n-prev%s.n)<=1&&k!==extra&&(!s.b[k]||k===freed)){r.push(k);prev=k;k+=step;}}return r;}
function lines(b,n,k,pattern,completed,at){let count=0;for(let a=0;a<b.length;a++)for(const [x,y] of [[1,0],[0,1],[1,1],[-1,1]]){
 let ex=a%n+x*(k-1),ey=(a/n|0)+y*(k-1);if(ex<0||ex>=n||ey<0||ey>=Math.ceil(b.length/n))continue;
 if(range(k).every(i=>b[a+i*(x+y*n)]===pattern[i])){count++;if(completed){const cells=range(k).map(i=>a+i*(x+y*n));if(cells.includes(at))completed.push(cells);}}}return count;}
// Only lines through the newly placed symbol can change on these two boards.
// Preserve the original scan order for SOS animations and multi-line scoring.
const windows=new Map();
function through(n,k){
 const key=n+'/'+k;
 if(!windows.has(key)){
   const rows=Array.from({length:n*n},()=>[]);
   for(let a=0;a<n*n;a++)for(const [x,y] of [[1,0],[0,1],[1,1],[-1,1]]){
     const end=a%n+x*(k-1);
     if(end<0||end>=n||Math.floor(a/n)+y*(k-1)>=n)continue;
     const line=Array.from({length:k},(_,j)=>a+j*(x+y*n));
     for(const i of line)rows[i].push(line)
   }
   windows.set(key,rows)
 }
 return windows.get(key)
}
function formed(board,paths,i,t,sos,completed){
 let count=0;
 outer:for(const line of paths[i]){
   for(let j=0;j<line.length;j++){
     const at=line[j];
     if((at===i?t:board[at])!==(sos?'SOS'[j]:t))continue outer
   }
   count++;
   if(completed)completed.push(line.slice())
 }
 return count
}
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
 const paths=id===26||id===29?through(n,id===26?5:3):null;
 b.forEach((v,i)=>{if(v)return;
 if(id===21||id===22){for(const j of around(i,n))if(!b[j]&&(id===22?j>i:p?j===i+1:j===i+n))add('c'+i+'/c'+j);return;}
 if((id===23||id===24)&&around(i,n).some(j=>b[j]===own(id===23?1-p:p)))return;
 if(id===27&&trio(b.slice(i-i%9,i-i%9+9)))return;
 const types=id===29?['S','O']:id===26?['●','◆']:[id===27||id===28?'●':own(p)];
 for(const t of types){
 if(paths){
   const count=formed(b,paths,i,t,id===29);
   add('c'+i+'/'+t,id===29?count:count*(p?-20:20));continue
 }
 const trial=b.slice();trial[i]=t;let rank=0;
 if(id===25)rank=-lines(trial,n,3,Array(3).fill(t))*12;
 if(id===28)rank=trial.join(' ').includes('● ● ●')?10:0;
 add('c'+i+(types.length>1?'/'+t:''),rank);}
 });return out;
}
function breakthrough(s,parts){
 const p=s.turn,cells=parts.filter(t=>/^c\d+$/.test(t)).map(t=>Number(t.slice(1))),[a]=cells,z=cells.at(-1),via=cells.length>2?cells[1]:null;
 const gone=via===null?edge(a,z):s.walls.includes(edge(a,via))?edge(a,via):edge(via,z),at=s.walls.indexOf(gone);
 s.walls.splice(at,1);s.wallBy.splice(at,1);s.breaks[p]=true;s.lastBreak=gone.split('-').map(Number);
 s.units[p][s.units[p].indexOf(a)]=z;const dest=around(z,7).find(v=>direction(z,v)===parts.at(-1));s.walls.push(edge(z,dest));s.wallBy.push(p);
 s.lastWall=[z,dest];wallTurn(s,territory(s),p);
}
// After a move with 3-4 players: finish once no region is shared, else pass to the next seat that can move.
function wallTurn(s,t,p){
 s.score=t.points;const n=wallSeats(s);
 if(!t.shared){
  s.finalOwnership=t.ownership;s.largest=t.largest;
  const order=range(n).sort((x,y)=>t.points[y]-t.points[x]||t.largest[y]-t.largest[x]||x-y),head=order[0];
  const winners=order.filter(q=>t.points[q]===t.points[head]&&t.largest[q]===t.largest[head]);
  s.ranking=order;s.winners=winners;s.winner=winners.length>1?-1:head;
  s.end=winners.includes(0)?(winners.length>1?'무승부':'승리'):'패배';
  s.note=order.map(q=>(q+1)+'번 '+t.points[q]+'칸').join(' · ')+' · 최대 영역 '+order.map(q=>t.largest[q]).join(' / ');
  return;
 }
 for(let k=1;k<=n;k++){s.turn=(p+k)%n;if(wallActions(s).length)return;}
}
function triangle(s,i,p){const [a,b]=s.b[i].split('—');return [...'ABCDEF'].some(c=>c!==a&&c!==b&&[a,b].every(x=>s.owners[s.b.indexOf([x,c].sort().join('—'))]===p));}
export function playBoard(s,m){
 const {id,b,turn:p,n}=s; const parts=m.key.split('/'),[a,z,k]=parts.map(t=>Number(t.slice(1)));
 if(id<=2){
 if(s.setup<setupCount(s)){s.units[p].push(a);s.setup++;s.turn=setupTurn(s,s.setup);return;}
 if(parts[1]==='돌파')return breakthrough(s,parts);
 s.units[p][s.units[p].indexOf(a)]=z;const dest=around(z,7).find(v=>direction(z,v)===parts[2]);s.walls.push(edge(z,dest));if(s.wallBy)s.wallBy.push(p);const t=territory(s);s.score=t.points;
 s.lastWall=[z,dest];delete s.lastBreak;if(s.players>2)return wallTurn(s,t,p);if(!t.shared){s.finalOwnership=t.ownership;const d=t.points[0]-t.points[1]||t.largest[0]-t.largest[1];end(s,d===0?-1:Number(d<0),t.points.join(' 대 ')+'칸 · 최대 영역 '+t.largest.join(' / '));}
 }else if(id<=17){const [h,t]=m.key.split(',').map(Number);s.heaps=s.heaps.map((v,i)=>v-(h===2&&id===17||h===i?t:0));if(!s.heaps.some(Boolean))end(s,id===16?1-p:p,'마지막 돌');}
 else if(id===18){for(const i of range(25))if(i%5>=a%5&&(i/5|0)>=(a/5|0))b[i]='';if(a===0)end(s,1-p,'독 조각');}
 else if(id<=20){b[a]='';if(parts[1]==='두 개')b[a+1]='';}
 else if(id<=22){b[a]=b[z]=own(p);s.dominoes??=[];s.dominoes.push([a,z,p]);}
 else if(id===30){s.owners[a]=p;if(triangle(s,a,p))end(s,1-p,'단색 삼각형');}
 else if(id===31||id===32){b[a]='';b[z]=own(p);if(id===32)b[k]='▧';else if((z/n|0)===(p?2:0))end(s,p,'끝줄 도착');}
 else {const token=parts[1]||([27,28].includes(id)?'●':own(p));b[a]=token;
 if(id===25&&lines(b,n,3,Array(3).fill(token)))end(s,1-p,'같은 돌 셋');
 if(id===26&&formed(b,through(n,5),a,token,false))end(s,0,'같은 돌 다섯');
 if(id===28&&b.join(' ').includes('● ● ●'))end(s,p,'연속 세 돌');
 if(id===29){s.scoringLines=[];formed(b,through(n,3),a,token,true,s.scoringLines);const gained=s.scoringLines.length;if(gained)s.scoringSeat=p;s.score[p]+=gained;if(!b.includes(''))scored(s);if(gained)return;}}
 s.turn=1-p;
 if(!s.end&&((id===26||id===29)?!b.includes(''):!boardMoves(s).length)){if(id===25)end(s,-1,'만판');else if(id===27||id===26)end(s,id===26?1:1-p,'모든 판 종료');else end(s,p,'상대가 둘 수 없습니다');}
}
export function wallSides(s,i){
 return around(i,7).flatMap(j=>{
  const index=s.walls.indexOf(edge(i,j));
  if(index<0)return [];
  return [{side:j===i+1?'right':j===i-1?'left':j>i?'bottom':'top',owner:s.wallBy?s.wallBy[index]:index%2}];
 });
}
export function wallStyle(s,i){return around(i,7).filter(j=>s.walls.includes(edge(i,j))).map(j=>'wall-'+(j===i+1?'r':j===i-1?'l':j>i?'b':'t')).join(' ');}
