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
}