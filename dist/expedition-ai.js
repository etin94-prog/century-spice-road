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
  // A player still to act may finish before our next turn. Compare the
  // points we can seal now instead of spending this turn on future output.
  const threat=g.players.some((q,j)=>j>seat&&q.won.length===expeditionInfo[3].goal-1&&
    g.tiles.slice(0,4).some(t=>t.order&&t.occupant?.seat!==j&&q.ready>=workerCost(q,t)&&fits(q.bag,unitBag(t.order[0]))));
  const recent=g.log.filter(r=>r.who===seat).slice(0,5);
  const rivals=g.players.filter(q=>q!==p);
  const pressure=tablePressure(g);
  const remaining=expeditionInfo[3].goal-Math.max(...g.players.map(q=>q.won.length));
  // Actions replace bags and occupants. Copy just the lists that are
  // mutated in place; hidden refills and old log messages have no utility.
  function previewColony(board,a){
    const trial={...board,log:[],deck:[],
      tiles:board.tiles.map(t=>t.stacks?{...t,stacks:t.stacks.map(row=>row.slice())}:{...t}),
      players:board.players.map(q=>({...q,bonus:q.bonus.slice(),won:q.won.slice(),explored:q.explored.slice()}))};
    apply(trial,a);
    return trial;
  }
  function rate(board,x,future){
    const {a,c}=x,t=board.tiles[a.i],q=board.players[seat];
    // Keep the ingredients of a reachable contract when over capacity.
    // Discarding the cheapest cubes blindly can loop forever at ten cubes.
    const limit=capacity(q);
    let bag=trimBag(c.bag,limit);
    if(total(c.bag)>limit&&a.kind!=='order'){
      let best=-Infinity;
      for(const fort of board.tiles.slice(0,4)){
        if(!fort.order)continue;
        const cost=unitBag(fort.order[0]),discard=[];
        for(let i=0;i<4;i++)for(let n=cost[i];n<c.bag[i]&&discard.length<total(c.bag)-limit;n++)discard.push(i);
        const kept=trimBag(c.bag,limit,discard);
        if(!kept)continue;
        const lack=cost.reduce((s,n,i)=>s+Math.max(0,n-kept[i])*(1+i*.45),0);
        const v=fort.order[1]-lack*4+value(kept)*.25;
        if(v>best){best=v;bag=kept;a.discard=discard;}
      }
    }
    const workers=a.kind==='rest'?q.crew:q.ready-workerCost(q,t);
    const ready=Math.min(workers,4)*.55;
    const repeat=recent.filter(r=>r.site===a.i&&r.kind===a.kind).length;
    if(a.kind==='order'||a.kind==='bonus'||last||threat){
      const trial=previewColony(board,a);
      const gain=expScore(trial,trial.players[seat])-initial;
      if(last||threat)return gain*100;
      if(a.kind==='order'){
        const finish=trial.players[seat].won.length>=expeditionInfo[3].goal;
        if(finish&&expRanks(trial)[0].i===seat)return 1000;
        const risk=rivals.some(r=>fits(r.bag,unitBag(t.order[0])));
        const growth=trial.players[seat].crew-q.crew+(t.order[2]===1?1:0);
        // A delivery can fund the next order via permanent production.
        const earned=trial.players[seat];
        const chain=board.tiles.slice(0,4).some((f,j)=>j!==a.i&&f.order&&
          fits(earned.bag,unitBag(f.order[0]))&&earned.ready>=workerCost(earned,f));
        const returns=t.occupant?.n||0;
        const sustain=total(bag)+value(bag)*.25;
        // Include resources consumed by a delivery in its opportunity cost.
        // Reward an early explorer who can replenish the next shipment.
        const refill=c.explore>=0&&/^\d+$/.test(board.tiles[c.explore].cover)?4:0;
        return 22+refill+gain*3.3+ready+growth*Math.min(3,remaining*.6)+(chain?4:0)
          +sustain*.65+Number(t.order[2]===1)*Math.min(5,remaining)*.8
          +(risk?(future?-17-2*pressure:5+pressure):0)+(finish&&board.round<60?-25:0)-returns*.45;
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
      best=Math.max(best,fort.order[1]*1.1-lack*2.1-Math.min(3,short)*.8-(contested?2:0));
    }
    return best+ready+value(bag)*.72+total(bag)*.94-repeat*.65;
  }
  const ranked=candidates(g).map(x=>({x,v:rate(g,x,false)})).sort((a,b)=>b.v-a.v);
  if(last||threat||ranked[0].x.a.kind==='order')return ranked[0].x.a;
  let best=-Infinity,move=ranked[0].x.a;
  for(const {x,v} of ranked.slice(0,13)){
    const next=previewColony(g,x.a);next.turn=seat;
    const future=Math.max(...candidates(next).map(y=>rate(next,y,true)));
    const score=v+.97*future;
    if(score>best){best=score;move=x.a;}
  }
  return move;
}
// Search only visible contracts. Replan on each turn, since other ships may
// take the contract or the cargo we intended to collect.
function voyagePlan(g,depthLimit=3,width=8){
  const seat=g.turn,me=g.players[seat],mixed=g.combo===12;
  const rivals=g.players.filter(q=>q!==me),pressure=tablePressure(g);
  const closing=g.players.some(q=>q.won.length>=4);
  const fleet=mixed&&depthLimit>=3&&g.players.length!==3;
  const routes=new Map();
  function path(from,to){
    if(!routes.has(from)){
      const paths=[],queue=[from];paths[from]=[];
      for(const i of queue)for(let j=0;j<g.tiles.length;j++){
        if(paths[j]||!neighbors(g,i,j))continue;
        paths[j]=paths[i].concat(j);queue.push(j);
      }
      routes.set(from,paths);
    }
    return routes.get(from)[to];
  }
  const orders=g.ports.flatMap(i=>{
    const order=g.tiles[i].order;if(!order)return [];
    const cost=unitBag(order[0]);
    const contested=rivals.some(q=>{
      const d=path(q.boat,i).length-q.bonus.filter(b=>b==='move').length;
      return fits(q.bag,cost)&&(mixed?q.hand.length+q.used.length>=d:total(q.bag)-total(cost)>=d-1);
    });
    return [{i,cost,vp:order[1],contested}];
  });
  const cardPower=id=>{
    const c=mixCards[id];
    if(!total(c.cost))return c.up?c.up*1.1:1+value(c.gain);
    return Math.min(3,(value(c.gain)-value(c.cost))*.65);
  };
  const history=g.log.filter(r=>r.who===seat).slice(0,6);
  const points=[0,0,1,3,5,8],maxRival=Math.max(...rivals.map(p=>expScore(g,p)));
  const initial=expScore(g,me)-total(me.bag.slice(1));
  const root={...g,deck:[],merchantDeck:[],log:[]};
  // Score after the move without simulating the unseen refill. Expand only
  // the best distinct positions rather than cloning a board for every option.
  function expand(node,depth){
    const b=node.board,p=b.players[seat],sites=mixed?mixSites(b):b.tiles;
    const free=p.bonus.filter(x=>x==='move').length;
    const fuel=mixed?[...p.used,...p.hand.slice().sort((a,b)=>cardPower(a)-cardPower(b))]:[];
    const permanent=expScore(b,p)-total(p.bag.slice(1))-initial;
    const ready=mixed?p.hand.reduce((v,id)=>v+cardPower(id),0):0;
    const development=mixed?p.hand.concat(p.used,p.discards).reduce((v,id)=>v+cardPower(id),0):
      p.bonus.reduce((v,t)=>v+(t==='harvest'?6:t==='move'?5:t==='upgrade'?2:0),0);
    const turnsLeft=4-Math.max(...g.players.map(q=>q.won.length));
    const early=Math.min(1,turnsLeft/2);
    const moves=[];
    for(const [i,t] of sites.entries()){
      const route=t.special?[]:path(p.boat,i),boat=t.special?p.boat:i;
      const args={path:route};
      if(mixed&&!t.special)args.fuel=fuel.slice(0,Math.max(0,route.length-free));
      // Keep the exact payment for a contract, even when the cheapest cube
      // is itself part of that contract.
      if(!mixed&&t.order){
        const left=combine(p.bag,unitBag(t.order[0]),-1);
        args.pay=left.flatMap((n,k)=>Array(Math.max(0,n)).fill(k)).slice(0,Math.max(0,route.length-1-free));
      }
      // If the ordinary toll would spend an ingredient needed on arrival,
      // pay surplus colours first. Only do this when it unlocks a trade.
      if(!mixed&&t.recipe&&route.length){
        const fee=Math.max(0,route.length-1-free)+rivals.filter(q=>q.boat===i).length;
        const build=t.owners.includes(seat)?0:t.owners.length*(g.players.length===2?2:1);
        if(fee+build){
          const need=unitBag(t.recipe.split('/')[0]);
          const left=combine(p.bag,need,-1);
          if(left.every(n=>n>=0)&&total(left)>=fee+build){
            const pay=left.flatMap((n,k)=>Array(n).fill(k));
            args.pay=pay.slice(0,fee);
            args.buildPay=pay.slice(fee,fee+build);
          }
        }
      }
      const choices=actionsAt(b,i,args);
      for(const [option,c] of choices.entries()){
        if(c.kind==='sail'&&!closing)continue;
        const a={edition:2,i,kind:c.kind,option};
        if(mixed)a.combo=12;
        if(args.fuel?.length)a.fuel=args.fuel;
        if(args.pay?.length)a.pay=args.pay;
        if(args.buildPay?.length)a.buildPay=args.buildPay;
        const first=node.first||a;
        if(closing){
          const q=structuredClone(b);
          if(apply(q,a))moves.push({first,a,rank:expScore(q,q.players[seat]),end:true});
          continue;
        }
        const bag=trimBag(c.bag,capacity(p)+(c.prize==='cargo'?3:0));
        const count=total(bag),delivered=c.kind==='order';
        let earned=permanent,assets=development,hand=ready;
        let range=fuel.length-(c.fuel?.length||0);
        if(mixed){
          for(const id of c.fuel||[])if(p.hand.includes(id))hand-=cardPower(id);
          if(c.kind==='playCard')hand-=cardPower(p.hand[t.slot]);
          if(c.kind==='recover'){range+=p.discards.length;hand=assets;}
          const card=c.kind==='buyCard'?b.market[t.slot]:c.prize?.startsWith('card')?b.market[+c.prize.at(-1)]:null;
          if(card!=null){range++;assets+=cardPower(card);hand+=cardPower(card);}
        }
        if(c.build){
          const n=p.tracks[t.suit];
          earned+=mixed?[1,2,2,3][n]:points[n+1]-points[n];
          if(c.prize==='points')earned+=2+b.stocks[4];
          if(c.prize==='harvest'){assets+=6;earned++;}
          if(c.prize==='move')assets+=5;
          if(c.prize==='upgrade'){assets+=2;earned+=2;}
        }
        const repeat=history.filter(r=>r.site===i&&r.kind===c.kind).length;
        let plan=-12;
        for(const o of orders){
          if(delivered&&o.i===i)continue;
          const d=Math.max(0,path(boat,o.i).length-free-Number(c.prize==='move'));
          let lack=0,extra=0;
          for(let j=0;j<4;j++){lack+=Math.max(0,o.cost[j]-bag[j])*(1+j*.48);extra+=Math.max(0,bag[j]-o.cost[j]);}
          const short=mixed?Math.max(0,d-range):Math.max(0,d-1-extra);
          plan=Math.max(plan,o.vp*.28-lack*1.6-short*1.7-d*.48+(lack+short===0?5:0)-(o.contested?2+pressure:0));
        }
        let rank=earned*1.55+plan+value(bag)*.53+count*.5+(mixed?Math.min(18,assets)*1.16:assets)*early+
          (mixed?Math.min(4,range)*.71+Math.min(18,hand)*.22:0)-repeat*1.3;
        // Keep moves that build a flexible cargo and avoid stranding a full boat
        // with no way to pay the next port.
        if(!mixed&&!delivered){
          // The first matching set unlocks a permanent conversion.
          // Before then value the missing suit more than duplicate posts.
          rank+=count*.27;
          if(c.build&&p.tracks[t.suit]===0)rank+=early*4;
          if(c.prize==='upgrade')rank+=early*6;
        }
        if(mixed&&!delivered&&c.build&&p.tracks[t.suit]===0)rank+=early*3;
        if(fleet&&!delivered&&c.build&&c.prize)rank+=2;
        if(delivered){
          const order=orders.find(o=>o.i===i);
          const net=initial+earned+order.vp+count-bag[0];
          rank=18+earned*1.5+order.vp*1.8+value(bag)*.45+count*.35+(mixed?Math.min(18,assets):assets)*early*.5;
          if(!mixed)rank+=count*.5+value(bag)*.2;
          if(mixed)rank+=order.vp*.45+count*.55+Math.min(range,4)*.5;
          if(fleet&&order.contested&&depth===0)rank+=4;
          if(order.contested)rank+=depth===0?6+pressure:-20;
          if(me.won.length===3){
            const wins=rivals.every(q=>net>expScore(g,q)||net===expScore(g,q)&&g.players.indexOf(q)<seat);
            rank+=wins?85:Math.min(-30,net-maxRival-25);
          }
        }
        // A large fleet of merchants is never worth more than repeated
        // deliveries. If both players hoard cards, cash in a reachable order.
        if(mixed&&g.round>=35&&delivered)rank+=100;
        moves.push({a,first,rank,end:delivered,position:[boat,...bag,c.build?t.suit:'',c.prize||'',range,c.kind,c.kind==='buyCard'||c.kind==='playCard'?i:''].join('/')});
      }
    }
    return moves;
  }
  let frontier=[{board:root}],best=null,top=-Infinity;
  for(let depth=0;depth<depthLimit;depth++){
    const pool=[];
    for(const node of frontier)for(const m of expand(node,depth)){
      const score=m.rank-depth*(m.end?6:3.5)+(node.carry||0);
      if(score>top){top=score;best=m.first;}
      if(!m.end&&depth+1<depthLimit)pool.push({...m,node,score});
    }
    if(closing||top>95||!pool.length)break;
    frontier=[];
    const seen=new Set();
    for(const m of pool.sort((a,b)=>b.score-a.score)){
      if(seen.has(m.position))continue;
      seen.add(m.position);
      const parent=m.node.board;
      const next=fleet?{
        ...parent,log:[],stocks:parent.stocks.slice(),market:parent.market.slice(),
        marketPiles:parent.marketPiles.map(r=>r.slice()),merchantDeck:[],
        players:parent.players.map(q=>({...q,bag:q.bag.slice(),tracks:q.tracks.slice(),bonus:q.bonus.slice(),
          hand:q.hand.slice(),used:q.used.slice(),discards:q.discards.slice()})),
        tiles:parent.tiles.map(t=>({...t,owners:t.owners.slice()}))
      }:mixed?structuredClone(parent):{...parent,log:[],stocks:parent.stocks.slice(),
        players:parent.players.map(q=>({...q,bag:q.bag.slice(),tracks:q.tracks.slice(),bonus:q.bonus.slice()})),
        tiles:parent.tiles.map(t=>({...t,pile:t.pile.slice(),owners:t.owners.slice()}))};
      if(!apply(next,m.a))continue;
      next.turn=seat;
      frontier.push({board:next,first:m.first,carry:(m.node.carry||0)+m.rank*.08});
      if(frontier.length>=width)break;
    }
  }
  return best;
}
function tablePressure(g){
  const recent=g.log.filter(r=>r.who!==g.turn).slice(0,12);
  return Math.min(3,recent.filter(r=>r.kind==='order').length+
    Number(g.players.some((p,i)=>i!==g.turn&&p.won.length>g.players[g.turn].won.length)));
}

function chooseMove(g,level=g.players[g.turn].level||'Medium'){
  if(level==='Hell'&&g.edition===2&&g.departures&&(!g.combo||g.combo===12&&g.players.length!==3)){
    // Select cargo and a matching conversion together. Compare the next
    // adjacent recipes, including how much cargo is left after a second trade.
    let high=-Infinity,move;
    for(const [option,pack] of g.departures.entries()){
      const bag=unitBag(cargoes[pack]);
      for(const [i,t] of g.tiles.entries()){
        if(!t.recipe)continue;
        const [cost,gain]=t.recipe.split('/').map(unitBag);
        if(!fits(bag,cost))continue;
        let rest=bag;
        while(fits(rest,cost))rest=combine(combine(rest,cost,-1),gain);
        let next=0;
        for(const [j,tile] of g.tiles.entries()){
          if(!tile.recipe||!neighbors(g,i,j))continue;
          const [a,b]=tile.recipe.split('/').map(unitBag);
          if(fits(rest,a))next=Math.max(next,value(b)-value(a)+total(b)-total(a));
        }
        const v=value(rest)+total(rest)+next*.65-(g.combo&&g.players.some(q=>q.boat===i)?10:0);
        if(v>high){high=v;move={edition:2,kind:'depart',i,option,...(g.combo?{combo:g.combo}:{})};}
      }
    }
    if(move)return move;
  }
  if(level==='Hell'&&g.edition===2&&!g.departures){
    const wide=g.combo===12&&g.players.length!==3;
    const move=wide?voyagePlan(g,4,10):voyagePlan(g);if(move)return move;
  }
  if(g.combo===12&&level==='Hard'&&!g.departures){
    const move=voyagePlan(g,2,4);if(move)return move;
  }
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
