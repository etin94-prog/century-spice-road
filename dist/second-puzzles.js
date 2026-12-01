import {puzzleRandom} from './second-challenge.js';
import {shuffle as shuffled, pick as picked} from './second-catalog.js';
import {range,around,action} from './second-catalog.js';
const hues=['🟠','🟢','🔵','🟣'], sign=['●','▲','■'];
const win=(s,msg)=>{s.end='성공';s.note=msg;}, lose=(s,msg)=>{s.end='종료';s.note=msg;};
function toggled(s,i){for(const j of [i,...around(i,s.n)])s.b[j]=s.b[j]?0:1;}
function region(s,i){const q=[i],seen=new Set(q);for(let k=0;k<q.length;k++)for(const j of around(q[k],s.n))if(!seen.has(j)&&s.b[i]===s.b[j]){seen.add(j);q.push(j);}return q;}
function setRound(s){
 const all=shuffle(s,range(27));s.b=all.slice(0,9);
 if(!triples(s.b).length)setRound(s);
}
function triples(b){const found=[];for(const a of range(b.length))for(let c=a+1;c<b.length;c++)for(let d=c+1;d<b.length;d++)if([1,3,9].every(f=>[a,c,d].reduce((v,i)=>v+Math.floor(b[i]/f)%3,0)%3===0))found.push([a,c,d]);return found;}
const visible=a=>a.filter((v,i)=>v>Math.max(0,...a.slice(0,i))).length;
function matrix(s,n){const seq=shuffle(s,range(n).map(i=>i+1)),sudoku=n===4?[0,2,1,3]:range(n);return range(n*n).map(i=>seq[(sudoku[Math.floor(i/n)]+i%n)%n]);}
function seqRound(s){s.pattern=range(s.round+2).map(()=>1+Math.floor(puzzleRandom(s)*6));s.entered=[];s.phase='show';}
export function setupPuzzle(s){const id=s.id;s.steps=0;s.round=1;
 if(id===33){s.n=5;s.b=Array(25).fill(0);s.pos=0;s.b[0]=1;}
 if(id===34){s.n=5;// Build by undoing legal jumps so every deal has a solution.
 do {
 s.b=range(25).map(i=>[0,4,20,24].includes(i)?-1:0);s.b[12]=1;
 for(let t=0;t<12;t++){const reverse=[];
 s.b.forEach((v,i)=>{if(v!==1)return;for(const j of around(i,5)){const k=j*2-i;if(s.b[j]===0&&around(j,5).includes(k)&&s.b[k]===0)reverse.push([i,j,k]);}});
 if(!reverse.length)break;const [i,j,k]=pick(s,reverse);s.b[i]=0;s.b[j]=s.b[k]=1;
 }
 }while(s.b.filter(v=>v===1).length<8);}
 if(id===35){s.n=4;s.b=[...range(15).map(i=>i+1),0];let last=-1;for(let t=0;t<65;t++){const a=s.b.indexOf(0),b=pick(s,around(a,4).filter(k=>k!==last));[s.b[a],s.b[b]]=[s.b[b],0];last=a;}}
 if(id===36)s.rods=[[4,3,2,1],[],[]];
 if(id===37){s.n=7;s.b=['▶','▶','▶','','◀','◀','◀'];}
 if(id===38)s.water=[0,0];
 if(id===39)s.bank=[0,0,0,0];
 if(id===40){s.n=5;s.b=Array(25).fill(0);for(const i of shuffle(s,range(25)).slice(0,8))toggled(s,i);}
 if(id===41||id===42){s.n=6;s.b=range(36).map(()=>Math.floor(puzzleRandom(s)*4));if(id===42)s.b[1]=s.b[0];}
 if(id===43){s.n=3;setRound(s);}
 if(id===44)seqRound(s);
 if([45,48,50].includes(id)){s.n=4;s.answer=matrix(s,4);s.fixed=id===45?[0,2,5,7,8,10,13,15]:id===48?[0,6,13]:[2,8];s.b=s.answer.map((v,i)=>s.fixed.includes(i)?v:0);}
 if(id===46){s.n=5;s.answer=pick(s,['0111010001101011000101110','0010001110111110010000100','1000111011101011000110001']).split('').map(Number);s.b=Array(25).fill(0);}
 if(id===47){s.n=3;s.b=Array(9).fill('');s.heavy=pick(s,range(9));s.weighs=0;s.mode='왼팔';s.last='';}
 if(id===49){s.n=3;const base=[8,1,6,3,5,7,4,9,2];s.answer=puzzleRandom(s)<.5?base:base.slice().reverse();s.fixed=[0,4];s.b=s.answer.map((v,i)=>s.fixed.includes(i)?v:0);}
 if(id===51){s.b=shuffle(s,[2,3,4,1+Math.floor(puzzleRandom(s)*6)]);s.n=4;s.target=s.b[0]*s.b[1]+s.b[2]+s.b[3];}
}
function clues(s){const rows=[],cols=[];for(let i=0;i<s.n;i++){rows.push(s.answer.slice(i*s.n,(i+1)*s.n));cols.push(range(s.n).map(j=>s.answer[j*s.n+i]));}return [rows,cols];}
const runs=a=>a.join('').split('0').filter(Boolean).map(t=>t.length).join('·')||'0';
export function puzzleHint(s){const id=s.id;
 if(id===33)return '방문 '+s.b.filter(Boolean).length+' / 25칸';
 if(id===34)return '남은 말 '+s.b.filter(v=>v===1).length+'개';
 if(id===35)return '제자리 타일 '+s.b.filter((v,i)=>v&&v===i+1).length+' / 15';
 if(id===36)return '도착한 원판 '+s.rods[2].length+' / 4';
 if(id===40)return '남은 불빛 '+s.b.filter(Boolean).length+'개';
 if(id===42)return '남은 타일 '+s.b.filter(v=>v!==-1).length+'개 · '+s.score[0]+'점';
 if(id===45||id===49)return '빈칸 '+s.b.filter(v=>!v).length+'개';
 if(id===38)return s.water[0]+' / 3 L　　 '+s.water[1]+' / 5 L';
 if(id===39)return ['농부','늑대','염소','양배추'].map((x,i)=>x+(s.bank[i]?' →':' ←')).join('　');
 if(id===44)return s.phase==='show'?s.pattern.join('　'):s.entered.join('　')+'　?';
 if(id===46||id===48){const [r,c]=clues(s),f=id===46?runs:visible;return '위　'+c.map(f).join(' / ')+'　　왼쪽　'+r.map(f).join(' / ');}
 if(id===47)return '남은 계량 '+(2-s.weighs)+'회 · '+s.mode+' 선택　'+s.last;
 if(id===50)return range(8).map(i=>String.fromCharCode(65+i)+' '+(s.answer[i*2]+s.answer[i*2+1])).join('　');
 if(id===51)return '목표 '+s.target;
 if(id===41)return '남은 수 '+(14-s.steps);
 if(id===43||id===44)return s.round+' / 5';
 return '';
}
export function puzzleFace(s,i){const v=s.b[i],id=s.id;
 if(id===33)return i===s.pos?'♞':v?'·':'';
 if(id===34)return v===1?'●':v===0?'○':'';
 if(id===40)return v?'✹':'·';
 if(id===41||id===42)return hues[v]||'';
 if(id===43)return sign[v%3].repeat(1+Math.floor(v/3)%3);
 if(id===46)return v?'■':'·';
 if(id===47)return (i+1)+(v?' '+v:'');
 if(id===50)return String.fromCharCode(65+(i/2|0))+' '+(v||'·');
 return v||'';
}
const calc=(a,op,b)=>op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:b!==0&&a%b===0?a/b:NaN;
export function puzzleMoves(s){const {id,n,b}=s,out=[];const add=(key,label=key)=>out.push(action(key,label));const cell=i=>add('c'+i);
 if(id===33){range(25).filter(i=>!b[i]&&Math.abs(i%5-s.pos%5)*Math.abs((i/5|0)-(s.pos/5|0))===2).forEach(cell);}
 if(id===34)b.forEach((v,a)=>{if(v!==1)return;for(const mid of around(a,n)){const z=mid*2-a;if(b[mid]===1&&around(mid,n).includes(z)&&b[z]===0)add('c'+a+'/c'+z);}});
 if(id===35)around(b.indexOf(0),n).forEach(cell);
 if(id===36)s.rods.forEach((r,i)=>{if(r.length)s.rods.forEach((t,j)=>{if(i!==j&&(!t.length||t.at(-1)>r.at(-1)))add('c'+i+'/c'+j);});});
 if(id===37){const z=b.indexOf('');b.forEach((v,i)=>{const d=(z-i)*(v==='▶'?1:-1);if(v&&(d===1||d===2))cell(i);});}
 if(id===38){['3L 채우기','5L 채우기','3L 비우기','5L 비우기','3L → 5L','5L → 3L'].forEach((v,i)=>{const [a,b]=s.water;if([a<3,b<5,a>0,b>0,a>0&&b<5,b>0&&a<3][i])add(i,v);});}
 if(id===39)['혼자','늑대','염소','양배추'].forEach((v,i)=>{if(!i||s.bank[i]===s.bank[0])add(i,v);});
 if(id===40||id===46)b.forEach((_,i)=>cell(i));
 if(id===41)hues.forEach((v,i)=>{if(i!==b[0])add(i,v);});
 if(id===42)b.forEach((v,i)=>{if(v!==-1&&region(s,i).length>1)cell(i);});
 if(id===43){for(let a=0;a<9;a++)for(let j=0;j<9;j++)if(j!==a)for(let k=0;k<9;k++)if(k!==a&&k!==j)add('c'+a+'/c'+j+'/c'+k);}
 if(id===44){if(s.phase==='show')add('hide','가리고 시작');else range(6).forEach(i=>add(i+1,i+1));}
 if([45,48,49,50].includes(id))b.forEach((_,i)=>{if(!s.fixed.includes(i))range(id===49?9:4).forEach(j=>add('c'+i+'/'+(j+1)));});
 if(id===47){range(9).forEach(cell);for(const cmd of ['왼팔','오른팔','지목'])add(cmd);if(s.weighs<2&&b.includes('L')&&b.filter(v=>v==='L').length===b.filter(v=>v==='R').length)add('계량');}
 if(id===51){b.forEach((v,i)=>b.forEach((w,j)=>{if(i!==j)for(const op of ['+','−','×','÷'])if(Number.isFinite(calc(v,op,w)))add('c'+i+'/'+op+'/c'+j);}));}
 return out;
}
function validGrid(s){
 const {id,b,n}=s;if(b.includes(0))return false;
 if(id===49)return new Set(b).size===9&&[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].every(row=>row.reduce((a,i)=>a+b[i],0)===15);
 const unique=a=>new Set(a).size===n;
 const [r,c]=clues({...s,answer:b});if(!r.every(unique)||!c.every(unique))return false;
 if(id===45)return [0,2,8,10].every(i=>unique([b[i],b[i+1],b[i+4],b[i+5]]));
 if(id===50)return range(8).every(i=>b[i*2]+b[i*2+1]===s.answer[i*2]+s.answer[i*2+1]);
 const [rr,cc]=clues(s);return r.every((v,i)=>visible(v)===visible(rr[i]))&&c.every((v,i)=>visible(v)===visible(cc[i]));
}
export function playPuzzle(s,m){const {id,b,n}=s,key=m.key,seg=key.split('/'),[a,z,k]=seg.map(v=>Number(v.slice(1)));s.steps++;
 if(id===33){s.pos=a;b[a]=1;if(b.every(Boolean))win(s,'25칸 완주');}
 if(id===34){b[a]=b[(a+z)/2]=0;b[z]=1;if(b.filter(x=>x===1).length===1)win(s,'한 알 남았습니다');}
 if(id===35){b[b.indexOf(0)]=b[a];b[a]=0;if(b.every((v,i)=>v===(i+1)%16))win(s,'정렬 완료');}
 if(id===36){s.rods[z].push(s.rods[a].pop());if(s.rods[2].length===4)win(s,'원판 이동 완료');}
 if(id===37){b[b.indexOf('')]=b[a];b[a]='';if(b.join('|')==='◀|◀|◀||▶|▶|▶')win(s,'교차 완료');}
 if(id===38){let [x,y]=s.water;const t=Number(key);if(t===0)x=3;if(t===1)y=5;if(t===2)x=0;if(t===3)y=0;if(t===4){const d=Math.min(x,5-y);x-=d;y+=d;}if(t===5){const d=Math.min(y,3-x);y-=d;x+=d;}s.water=[x,y];if(y===4)win(s,'정확히 4 L');}
 if(id===39){const i=Number(key);s.bank[0]^=1;if(i)s.bank[i]^=1;const [f,w,g,c]=s.bank;if(f!==g&&(w===g||g===c))lose(s,'강가에 남은 짝을 지킬 수 없습니다');else if(s.bank.every(Boolean))win(s,'모두 건넜습니다');}
 if(id===40){toggled(s,a);if(!b.some(Boolean))win(s,'모두 껐습니다');}
 if(id===41){for(const j of region(s,0))b[j]=Number(key);if(b.every(x=>x===b[0]))win(s,'모든 칸 흡수');else if(s.steps>=14)lose(s,'14수 소진');}
 if(id===42){const cluster=region(s,a);s.score[0]+=(cluster.length-1)**2;s.note='누적 '+s.score[0]+'점';cluster.forEach(j=>b[j]=-1);const cols=range(n).map(x=>range(n).map(y=>b[x+y*n]).filter(v=>v!==-1)).filter(c=>c.length);b.fill(-1);cols.forEach((col,x)=>col.forEach((v,y)=>b[x+(n-col.length+y)*n]=v));if(b.every(x=>x===-1))win(s,'전부 제거');}
 if(id===43){if(triples(b).some(t=>[a,z,k].every(v=>t.includes(v)))){if(++s.round>5)win(s,'다섯 결합 발견');else {setRound(s);s.note='결합 성공';}}else s.note='모양·개수·색을 다시 비교하세요';}
 if(id===44){if(key==='hide')s.phase='input';else {s.entered.push(Number(key));if(s.entered.at(-1)!==s.pattern[s.entered.length-1])lose(s,'정답 '+s.pattern.join(' '));else if(s.entered.length===s.pattern.length){if(++s.round>5)win(s,'다섯 수열 완성');else seqRound(s);}}}
 if([45,48,49,50].includes(id)){b[a]=Number(seg[1]);if(validGrid(s))win(s,'모든 단서 일치');}
 if(id===46){b[a]^=1;const [r,c]=clues({...s,answer:b}),[rr,cc]=clues(s);if(r.every((v,i)=>runs(v)===runs(rr[i]))&&c.every((v,i)=>runs(v)===runs(cc[i])))win(s,'그림 완성');}
 if(id===47){if(key==='계량'){s.weighs++;s.last=b[s.heavy]==='L'?'왼쪽이 무겁습니다':b[s.heavy]==='R'?'오른쪽이 무겁습니다':'균형입니다';b.fill('');if(s.weighs===2)s.mode='지목';}
 else if(key[0]!=='c')s.mode=key;else if(s.mode==='지목'){if(a===s.heavy)win(s,'무거운 동전 발견');else lose(s,'무거운 동전은 '+(s.heavy+1)+'번');}
 else {const v=s.mode==='왼팔'?'L':'R';b[a]=b[a]===v?'':v;}}
 if(id===51){const val=calc(b[a],seg[1],b[k]);s.b=b.filter((_,i)=>i!==a&&i!==k);s.b.push(val);if(s.b.length===1){if(val===s.target)win(s,'표적 도달');else lose(s,'결과 '+val+' · 목표 '+s.target);}}
 if([33,34,37,42].includes(id)&&!s.end&&!puzzleMoves(s).length)lose(s,id===42?'남은 타일 '+b.filter(v=>v!==-1).length+'개 · '+s.score[0]+'점':'가능한 이동이 없습니다');
}

function pick(s,values){return picked(values,()=>puzzleRandom(s));}
function shuffle(s,values){return shuffled(values,()=>puzzleRandom(s));}
