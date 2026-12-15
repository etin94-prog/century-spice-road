"use strict";
function candidates(g){
  const p=g.players[g.turn],out=[];
  g.tiles.forEach((t,i)=>actionsAt(g,i).forEach((c,option)=>out.push({a:{edition:g.edition,kind:c.kind,i,option},c})));
  if(g.edition===3&&p.ready<p.crew)out.push({a:{edition:3,kind:'rest',i:0},c:{bag:p.bag}});
  return out;
}
function prospect(g,item,seat){
  const p=g.players[seat],{a,c}=item,bag=trimBag(c.bag,capacity(p));
  if(a.kind==='order')return 125+g.tiles[a.i].order[1]+(c.stack>=0?3:0)+value(bag)*.15;
  let best=-Infinity;
  for(const [i,t] of g.tiles.entries())if(t.order){
    const cost=unitBag(t.order[0]);
    let deficit=0;for(let j=0;j<4;j++)deficit+=Math.max(0,cost[j]-bag[j])*(1+j*.55);
    const distance=g.edition===2?Math.max(Math.abs(g.tiles[a.i].col-t.col),Math.abs(g.tiles[a.i].y-t.y)/2):0;
    best=Math.max(best,16-deficit*3.2-distance*.45+t.order[1]*.16);
  }
  if(a.kind==='rest')best+=p.ready<=1?5:-(p.ready+1);
  if(c.build)best+=2.8+(c.prize?3:0);
  if(a.kind==='bonus')best+=1.5;
  const repeat=g.log.filter(x=>x.who===seat).slice(0,4).filter(x=>x.kind===a.kind&&x.site===a.i).length;
  return best+value(bag)*.34+total(bag)*.14-repeat*.65;
}
function expertValue(g,item,seat,distances=new Map()){
  const {a,c}=item,p=g.players[seat],t=g.tiles[a.i];
  const last=g.players.some(q=>q.won.length>=expeditionInfo[g.edition].goal);
  if(last||a.kind==='order'){
    const next=structuredClone(g);apply(next,a);
    const gain=expScore(next,next.players[seat])-expScore(g,p);
    if(last)return 200+gain;
    if(a.kind==='order'){
      const rivals=next.players.filter((_,i)=>i!==seat);
      const lead=expScore(next,next.players[seat])-Math.max(...rivals.map(q=>expScore(next,q)));
      if(next.players[seat].won.length>=expeditionInfo[g.edition].goal){
        const wins=expRanks(next)[0].i===seat;
        return wins?250+gain:lead-10;
      }
      const rush=g.players.some((q,j)=>j!==seat&&fits(q.bag,unitBag(t.order[0])));
      return 96+gain*2.5+value(c.bag)*.23+(rush?4:0);
    }
  }
  let quality=prospect(g,item,seat);
  if(c.build){
    quality+=([0,1,2,2,3][p.tracks[t.suit]]||0)*.6;
    if(c.prize==='points')quality+=seat%3===1?2.6:2;
    if(seat%3===2&&p.won.length<2)quality+=.6;
    if(c.prize==='harvest')quality+=p.won.length<3?6:1;
    if(c.prize==='move')quality+=p.won.length<3?4:1;
  }
  // Prefer a route to a valuable contract another player cannot already fill.
  const safe=g.tiles.filter(x=>x.order&&fits(c.bag,unitBag(x.order[0]))&&
    !g.players.some((q,j)=>j!==seat&&fits(q.bag,unitBag(x.order[0]))));
  if(safe.length){
    // Compare the shortest routes that can actually be paid after this move.
    quality+=Math.max(...safe.map(x=>{
      const to=g.tiles.indexOf(x),key=a.i*g.tiles.length+to;
      if(!distances.has(key))distances.set(key,seaPath(g,a.i,to).length);
      const distance=distances.get(key),toll=Math.max(0,distance-1);
      const surplus=total(c.bag)-total(unitBag(x.order[0]));
      return x.order[1]*.25-Math.max(0,toll-surplus)*1.6-distance*.32;
    }));
  }
  return quality;
}
// Compare complete worker cycles. Collecting, resting and claiming are
// evaluated in the same units, including the cost of displacing a rival.
function colonyPlan(g){
  const seat=g.turn,p=g.players[seat],initial=expScore(g,p);
  const last=g.players.some(q=>q.won.length>=expeditionInfo[3].goal);
  const recent=g.log.filter(r=>r.who===seat).slice(0,5);
  const rivals=g.players.filter(q=>q!==p);
  function rate(board,x,future){
    const {a,c}=x,t=board.tiles[a.i],q=board.players[seat];
    const bag=trimBag(c.bag,capacity(q));
    const workers=a.kind==='rest'?q.crew:q.ready-workerCost(q,t);
    const ready=Math.min(workers,4)*.55;
    const repeat=recent.filter(r=>r.site===a.i&&r.kind===a.kind).length;
    if(a.kind==='order'||a.kind==='bonus'||last){
      const trial=structuredClone(board);apply(trial,a);
      const gain=expScore(trial,trial.players[seat])-initial;
      if(last)return gain*100;
      if(a.kind==='order'){
        const finish=trial.players[seat].won.length>=expeditionInfo[3].goal;
        if(finish&&expRanks(trial)[0].i===seat)return 1000;
        const risk=rivals.some(r=>fits(r.bag,unitBag(t.order[0])));
        const growth=trial.players[seat].crew-q.crew+(t.order[2]===1?1:0);
        return 24+gain*2.1+ready+growth*1.7+(risk?(future?-18:5):0)+(finish?-25:0);
      }
      return gain*1.5+ready;
    }
    let best=-Infinity;
    for(const fort of board.tiles.slice(0,4)){
      if(!fort.order)continue;
      const cost=unitBag(fort.order[0]);
      const lack=cost.reduce((v,n,i)=>v+Math.max(0,n-bag[i])*(1+i*.45),0);
      const short=Math.max(0,workerCost(q,fort)-workers);
      const contested=rivals.some(r=>r.ready>=workerCost(r,fort)&&fits(r.bag,cost));
      best=Math.max(best,fort.order[1]*.47-lack*2.1-Math.min(3,short)*.8-(contested?2:0));
    }
    return best+ready+value(bag)*(seat%3===1?.57:.52)+total(bag)*(seat%3===2?.58:.52)-repeat*.65;
  }
  const ranked=candidates(g).map(x=>({x,v:rate(g,x,false)})).sort((a,b)=>b.v-a.v);
  if(last||ranked[0].x.a.kind==='order')return ranked[0].x.a;
  let best=-Infinity,move=ranked[0].x.a;
  for(const {x,v} of ranked.slice(0,9)){
    const next=structuredClone(g);apply(next,x.a);next.turn=seat;
    const future=Math.max(...candidates(next).map(y=>rate(next,y,true)));
    const score=v+.82*future;
    if(score>best){best=score;move=x.a;}
  }
  return move;
}
function chooseMove(g,level=g.players[g.turn].level||'Medium'){
  if(g.combo)return mixAI(g,level);
  if(level==='Hell'&&g.edition===3)return colonyPlan(g);
  if(g.departures){
    if(level==='Hell'){
      // Prefer a full starting cargo next to a conversion that can use it twice.
      const option=g.departures.indexOf(2);
      const site=g.tiles.findIndex(t=>t.recipe==='00/11');
      if(site>=0&&option>=0)return {edition:2,kind:'depart',i:site,option};
    }
    const i=g.tiles.findIndex(t=>!t.port&&t.recipe==='00/2');
    return {edition:2,kind:'depart',i:i>=0?i:g.tiles.findIndex(t=>!t.port),option:(g.turn+1)%g.departures.length};
  }
  const seat=g.turn,distances=new Map();
  const evaluate=level==='Hell'?(state,item,i)=>expertValue(state,item,i,distances):prospect;
  const ranked=candidates(g).map(x=>({...x,rank:evaluate(g,x,seat)})).sort((a,b)=>b.rank-a.rank);
  if(!ranked.length)throw Error('진행할 행동이 없습니다.');
  if(ranked[0].a.kind==='order'||level==='Easy'||(level==='Hell'&&g.players.some(q=>q.won.length>=expeditionInfo[g.edition].goal)))return ranked[0].a;
  const width=level==='Hell'?10:level==='Hard'?5:2;
  let best=ranked[0].a,highest=-Infinity;
  for(const x of ranked.slice(0,width)){
    const next=structuredClone(g);apply(next,x.a);next.turn=seat;
    const future=candidates(next).reduce((max,item)=>{
      let v=evaluate(next,item,seat);
      if(level==='Hell'&&item.a.kind==='order'){
        const cost=unitBag(next.tiles[item.a.i].order[0]);
        if(g.players.some((q,j)=>j!==seat&&fits(q.bag,cost)))v-=42;
      }
      return Math.max(max,v);
    },-Infinity);
    let rating=x.rank+.77*future;
    if(level==='Hell'&&future<80){
      // Repeated actions without deliveries signal a stalled route.
      const recent=g.log.filter(r=>r.who===seat).slice(0,6);
      rating-=recent.filter(r=>r.kind===x.a.kind&&r.site===x.a.i).length*2.2;
      rating+=total(x.c.bag)*.55;
    }
    if(rating>highest){best=x.a;highest=rating;}
  }
  return best;
}
