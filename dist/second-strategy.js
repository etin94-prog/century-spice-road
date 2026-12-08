// In Wall Go an open region can still be contested. Estimate who can reach
// each square first without treating that estimate as a territorial score.
export function wallInfluence(state, player) {
  const exits=Array.from({length:49},()=>[]);
  const walls=new Set(state.walls);
  for(let i=0;i<49;i++){
    for(const j of [i%7<6?i+1:-1,i+7]){
      if(j>=0&&j<49&&!walls.has(i+'-'+j)){exits[i].push(j);exits[j].push(i);}
    }
  }
  // Distances from one side's pieces, through open edges, around every other piece.
  function distance(p){
    const queue=state.units[p].slice(), dist=Array(49).fill(50);
    const occupied=new Set(state.units.flatMap((u,q)=>q===p?[]:u));queue.forEach(i=>dist[i]=0);
    for(let k=0;k<queue.length;k++){
      const i=queue[k];for(const j of exits[i])if(dist[j]===50&&!occupied.has(j)){
        dist[j]=dist[i]+1;queue.push(j);
      }
    }
    return dist;
  }
  // +1 for each square this side reaches first, -1 for each a rival reaches first (any number of sides).
  const mine=distance(player), rivals=state.units.map((u,q)=>q===player?null:distance(q)).filter(Boolean);
  return mine.reduce((sum,d,i)=>sum+Math.sign(Math.min(...rivals.map(r=>r[i]))-d),0);
}
export function wythoffRank(heaps) {
  const [small,large]=heaps.slice().sort((a,b)=>a-b);
  return small===Math.floor((large-small)*(1+Math.sqrt(5))/2)?4:0;
}// Amazons (32): squares my amazons reach in fewer queen moves than the rival's, minus the reverse.
export function amazonTerritory(n,b,player){
  const lines=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  function distance(mark){
    const dist=b.map(()=>99),queue=[];b.forEach((v,i)=>{if(v===mark){dist[i]=0;queue.push(i);}});
    for(let k=0;k<queue.length;k++){const i=queue[k];
      for(const [dx,dy] of lines)for(let x=i%n+dx,y=(i/n|0)+dy;x>=0&&y>=0&&x<n&&y<n&&!b[x+y*n];x+=dx,y+=dy){
        const j=x+y*n;if(dist[j]===99){dist[j]=dist[i]+1;queue.push(j);}}}
    return dist;
  }
  const mine=distance(player?'◆':'●'),theirs=distance(player?'●':'◆');
  return b.reduce((sum,v,i)=>v?sum:sum+Math.sign(theirs[i]-mine[i]),0);
}
// Order and chaos (26): open five-cell windows weighted by how full they are. Order (seat 0) wants it high.
const OPEN=[0,.1,.4,1.5,6,100];
export function orderPotential(b,n){
  let total=0;
  for(let a=0;a<b.length;a++)for(const [x,y] of [[1,0],[0,1],[1,1],[-1,1]]){
    const ex=a%n+x*4,ey=(a/n|0)+y*4;if(ex<0||ex>=n||ey>=n)continue;
    let o=0,c=0;for(let i=0;i<5;i++){const v=b[a+i*(x+y*n)];if(v==='●')o++;else if(v==='◆')c++;}
    if(!c)total+=OPEN[o];if(!o)total+=OPEN[c];
  }
  return total;
}
// Seen from the side to move after a placement; with reply, the other side's best answer is assumed.
export function orderValue(b,n,side,reply){
  const sign=side?-1:1;if(!reply)return sign*orderPotential(b,n);
  let answer=side?-Infinity:Infinity;
  b.forEach((v,i)=>{if(v)return;for(const t of ['●','◆']){b[i]=t;const p=orderPotential(b,n);answer=side?Math.max(answer,p):Math.min(answer,p);}b[i]='';});
  return sign*(answer===Infinity||answer===-Infinity?orderPotential(b,n):answer);
}
