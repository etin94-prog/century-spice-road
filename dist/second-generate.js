// Seeded puzzle instances. Every generator takes rand() so a daily seed
// always rebuilds the same puzzle; grids are kept only when a solver finds
// exactly one answer.
import {range,shuffle,pick} from './second-catalog.js?v=ladder-1';
const seen=a=>{let top=0,n=0;for(const v of a)if(v>top){top=v;n++;}return n;};
const runs=a=>{const out=[];let k=0;for(const v of a){if(v)k++;else if(k){out.push(k);k=0;}}if(k)out.push(k);return out;};
// Completions of a partial Latin square (0 = empty), counted up to limit.
// rule(g,i) is asked after cell i is filled and may reject the grid so far.
export function latinCount(grid,n,rule=()=>true,limit=2,order=v=>v){
 const g=grid.slice();let found=0,last=null;
 const fits=(i,v)=>{const r=i-i%n,c=i%n;for(let k=0;k<n;k++)if(g[r+k]===v||g[k*n+c]===v)return false;return true;};
 (function fill(){
  let at=-1,opts;for(let i=0;i<n*n;i++)if(!g[i]){const o=[];for(let v=1;v<=n;v++)if(fits(i,v))o.push(v);if(at<0||o.length<opts.length){at=i;opts=o;if(o.length<2)break;}}
  if(at<0){found++;last=g.slice();return;}
  for(const v of order(opts)){g[at]=v;if(rule(g,at))fill();g[at]=0;if(found>=limit)return;}
 })();
 return limit===1?last:found;
}
export const boxRule=n=>{const w=n===6?3:2,h=2;return (g,i)=>{const r=(i/n|0),c=i%n,r0=r-r%h,c0=c-c%w;for(let y=r0;y<r0+h;y++)for(let x=c0;x<c0+w;x++){const j=y*n+x;if(j!==i&&g[j]===g[i])return false;}return true;};};
export const towerRule=(n,left,top)=>(g,i)=>{const r=i-i%n,c=i%n,row=g.slice(r,r+n);if(!row.includes(0)&&seen(row)!==left[r/n])return false;const col=range(n).map(k=>g[k*n+c]);return col.includes(0)||seen(col)===top[c];};
export const cageRule=(cage,sums)=>(g,i)=>{let total=0;for(let j=0;j<g.length;j++)if(cage[j]===cage[i]){if(!g[j])return true;total+=g[j];}return total===sums[cage[i]];};
export const towerClues=(answer,n)=>[range(n).map(r=>seen(answer.slice(r*n,r*n+n))),range(n).map(c=>seen(range(n).map(r=>answer[r*n+c])))];
export const cageSums=(answer,cage)=>cage.reduce((sums,k,i)=>{sums[k]=(sums[k]||0)+answer[i];return sums;},[]);
export const latinRandom=(n,rand,rule)=>latinCount(Array(n*n).fill(0),n,rule,1,opts=>shuffle(opts,rand));
// Remove givens in random order while the answer stays unique; never go below keep.
export function carve(answer,n,rule,rand,keep=0){
 const g=answer.slice();let left=n*n;
 for(const i of shuffle(range(n*n),rand)){if(left<=keep)break;const v=g[i];g[i]=0;if(latinCount(g,n,rule)===1)left--;else g[i]=v;}
 return range(n*n).filter(i=>g[i]);
}
export function dominoCages(n,rand){
 const cage=Array(n*n).fill(-1);let k=0;
 (function lay(){const i=cage.indexOf(-1);if(i<0)return true;
  for(const j of shuffle([i+1,i+n],rand)){if(j>=n*n||cage[j]!==-1||(j===i+1&&j%n===0))continue;cage[i]=cage[j]=k++;if(lay())return true;k--;cage[i]=cage[j]=-1;}
  return false;})();
 return cage;
}
// Nonogram answers with the given row and column clues, counted up to limit.
export function pictureCount(rowClues,colClues,limit=2){
 const n=colClues.length,choices=rowClues.map(clue=>range(1<<n).filter(m=>runs(range(n).map(c=>m>>c&1)).join()===clue.join()));
 const cols=range(n).map(()=>[]);let found=0;
 const fine=(col,clue,done)=>{const r=runs(col),open=col.at(-1)&&!done?1:0;if(r.length>clue.length)return false;for(let k=0;k<r.length-open;k++)if(r[k]!==clue[k])return false;return done?r.length===clue.length:!open||r.at(-1)<=clue[r.length-1];};
 (function place(y){if(y===rowClues.length){found++;return;}
  for(const m of choices[y]){for(let c=0;c<n;c++)cols[c].push(m>>c&1);
   if(cols.every((col,c)=>fine(col,colClues[c],y===rowClues.length-1)))place(y+1);
   for(let c=0;c<n;c++)cols[c].pop();if(found>=limit)return;}})(0);
 return found;
}
export const pictureClues=(answer,n)=>[range(n).map(r=>runs(answer.slice(r*n,r*n+n))),range(n).map(c=>runs(range(n).map(r=>answer[r*n+c])))];
export function picture(n,rand,density=.56){
 for(;;){const mirror=rand()<.5,g=range(n*n).map(()=>rand()<density?1:0);
  if(mirror)for(let i=0;i<n*n;i++)if(i%n>=n/2)g[i]=g[i-i%n+n-1-i%n];
  const [rowClues,colClues]=pictureClues(g,n),filled=g.filter(Boolean).length;
  if([...rowClues,...colClues].some(c=>!c.length)||filled<n*n*.4||filled>n*n*.78)continue;
  if(pictureCount(rowClues,colClues)===1)return g;}
}
const loShu=[8,1,6,3,5,7,4,9,2],spins=[i=>i,i=>(i%3)*3+2-(i/3|0),i=>8-i,i=>(2-i%3)*3+(i/3|0),i=>(i/3|0)*3+2-i%3,i=>(i%3)*3+(i/3|0),i=>(2-(i/3|0))*3+i%3,i=>8-((i%3)*3+(i/3|0))];
export const magicSquares=spins.map(f=>range(9).map(i=>loShu[f(i)]));
// A magic square and the fewest-possible set of `givens` cells that pins it down.
export function magic(rand,givens){
 const answer=pick(magicSquares,rand);
 for(;;){const fixed=shuffle(range(9),rand).slice(0,givens).sort((a,b)=>a-b);
  if(magicSquares.filter(sq=>fixed.every(i=>sq[i]===answer[i])).length===1)return {answer,fixed};}
}
// Tower of Hanoi: fewest moves to bring every disk to rod `target` (rods as stacks, largest first).
export function hanoiPar(rods,target=2){
 const at=[];rods.forEach((rod,r)=>rod.forEach(d=>at[d]=r));let moves=0;
 for(let d=at.length-1;d>=1;d--)if(at[d]!==target){moves+=2**(d-1);target=3-at[d]-target;}
 return moves;
}
export function hanoi(disks,rand,scatter){
 for(;;){const rods=[[],[],[]];for(let d=disks;d>=1;d--)rods[scatter?Math.floor(rand()*3):0].push(d);
  if(hanoiPar(rods)>=2**(disks-1))return rods;}
}
const pours=(a,b,A,B)=>[[A,b],[a,B],[0,b],[a,0],[a-Math.min(a,B-b),b+Math.min(a,B-b)],[a+Math.min(b,A-a),b-Math.min(b,A-a)]];
// Fewest steps until either jug holds exactly goal, or 0 when it cannot be done.
export function jugPar(A,B,goal){
 const dist=new Map([['0,0',0]]),queue=[[0,0]];
 for(const [a,b] of queue){const d=dist.get(a+','+b);if(a===goal||b===goal)return d;for(const [x,y] of pours(a,b,A,B))if(!dist.has(x+','+y)){dist.set(x+','+y,d+1);queue.push([x,y]);}}
 return 0;
}
const jugShelf=[];
export function jugs(rand,tier){
 if(!jugShelf.length)for(let B=3;B<=13;B++)for(let A=2;A<B;A++)for(let goal=1;goal<B;goal++){const par=jugPar(A,B,goal);if(par>1&&goal!==A&&goal!==B-A)jugShelf.push({jug:[A,B],goal,par});}
 const [low,high,cap]=[[2,4,7],[5,8,9],[8,12,11],[12,99,13]][tier];
 return pick(jugShelf.filter(j=>j.par>=low&&j.par<=high&&j.jug[1]<=cap),rand);
}
// Squares from which a 5x5 knight's tour exists.
export const tourStarts=[0,2,4,6,8,10,12,14,16,18,20,22,24];
