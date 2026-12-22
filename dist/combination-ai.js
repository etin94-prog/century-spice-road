"use strict";
function mixAI(g,level='Medium',considerRefresh=true){
  const actor=g.turn,p=g.players[actor];
  const sites=mixSites(g),orders=g.tiles.map((t,i)=>t.order?{cost:unitBag(t.order[0]),vp:t.order[1],i}:null).filter(Boolean);
  if(g.departures){
    if(level==='Hell'){
      const option=g.departures.indexOf(2),i=g.tiles.findIndex(t=>t.recipe==='00/11'||t.recipe==='000/12');
      if(i>=0&&option>=0)return {edition:g.edition,combo:g.combo,kind:'depart',i,option};
    }
    const i=g.tiles.findIndex(t=>t.recipe&&(t.recipe.startsWith('00/')||t.recipe.startsWith('01/')));
    return {edition:g.edition,combo:g.combo,i:i<0?g.tiles.findIndex(t=>t.recipe):i,kind:'depart',option:(actor+1)%g.departures.length};
  }
  const experienced=level==='Hard'||level==='Hell',expert=level==='Hell';
  // Hard plans worker cycles on the route map. Hell also prices
  // opponent pressure, delivery chains and bonuses.
  const sea=g.combo===12,advanced=expert||(level==='Hard'&&g.combo===13);
  const goal=sea?4:8;
  const inland=expert&&g.combo===13&&g.players.length>2;
  const combined=expert&&g.combo===123&&g.players.length!==3;
  const deep=inland||combined;
  const remaining=goal-Math.max(...g.players.map(q=>q.won.length));
  const pressure=expert?tablePressure(g):0;
  const rivals=g.players.filter(q=>q!==p);
  const finalRound=advanced&&g.players.some(q=>q.won.length>=goal);
  // In a worker race, once a later seat can end the round, take the
  // largest secure score. A speculative follow-up may never happen.
  const closing=inland&&remaining===1&&g.players.some((q,s)=>s>actor&&q.won.length===goal-1&&
    orders.some(o=>{
      const t=g.tiles[o.i];
      if(t.occupant?.seat===s||q.ready<workerCost(q,t))return false;
      const stock=q.bag.slice();
      for(const card of q.won)if(card[2]===1&&card[3]===t.help)stock[card[4]]++;
      return fits(stock,o.cost);
    }));
  const merchantValue=id=>{
    const card=mixCards[id];
    if(!total(card.cost))return card.up||value(card.gain);
    return fits(p.bag,card.cost)?Math.min(3,value(card.gain)-value(card.cost)):0;
  };
  function tempo(t,c){
    if(sea){
      // Price sailing in playable cards. Used cards can pay before fresh ones.
      let utility=-.7*Math.max(0,(c.fuel?.length||0)-p.used.length);
      if(c.kind==='buyCard')utility+=merchantValue(g.market[t.slot])*2.3-4;
      if(c.kind==='recover')utility+=p.hand.length?0:1.6;
      if(c.prize?.startsWith('card'))utility+=merchantValue(g.market[+c.prize.at(-1)]);
      if(c.build)utility+=p.tracks[t.suit]>=2?1:0;
      return utility;
    }
    const workers=c.kind==='recover'?p.crew:p.ready-workerCost(p,t);
    let utility=Math.min(4,workers)*.6;
    if(c.build)utility+=2.5;
    if(c.reward>=0){
      const pile=g.prizes[t.special==='market'?'market':'outpost'][c.reward];
      const earned={...p,bonus:p.bonus.concat(pile.at(-1))};
      utility+=2*(mixScore(g,earned)-mixScore(g,p));
    }
    if(c.kind==='useMerchant')utility+=1.5;
    return utility;
  }
  // Board geometry is constant during a decision. Use the same neighbor
  // order as seaPath, once per origin instead of once per destination.
  const routes=new Map();
  function pathsFrom(board,from){
    if(!routes.has(from)){
      const paths=[],queue=[from];paths[from]=[];
      for(const at of queue){
        for(let j=0;j<board.tiles.length;j++){
          if(paths[j]||!neighbors(board,at,j))continue;
          paths[j]=paths[at].concat(j);queue.push(j);
        }
      }
      routes.set(from,paths);
    }
    return routes.get(from);
  }
  function options(board,i){
    if(!sea||!expert||i>=board.tiles.length)return mixOptions(board,i);
    return mixOptions(board,i,{path:pathsFrom(board,board.players[actor].boat)[i]});
  }
  const recent=g.log.filter(x=>x.who===actor).slice(0,expert?8:5);
  const evaluate=(bag,boat)=>{
    let best=-100;for(const o of orders){
      const missing=total(o.cost.map((n,j)=>Math.max(0,n-bag[j])*(1+j*.48)));
      const distance=sea&&expert?pathsFrom(g,boat)[o.i].length:g.combo===12?Math.max(Math.abs(g.tiles[boat].col-g.tiles[o.i].col),Math.abs(g.tiles[boat].y-g.tiles[o.i].y)/2):0;
      best=Math.max(best,(missing===0?10:0)-missing*3-distance*(missing===0?2:.25)+o.vp*.12);
    }return best+value(bag)*.28;
  };
  const ranked=[];
  for(const [i,t] of sites.entries())for(const [option,c] of options(g,i).entries()){
    if(c.kind==='refresh')continue;
    const boat=g.combo===12&&!t.special?i:p.boat,bag=trimBag(c.bag,capacity(p));
    let score=evaluate(bag,boat);
    if(advanced)score+=tempo(t,c)+value(bag)*(sea ? .6 : .35)+total(bag)*(sea ? .7 : .55);
    if(finalRound||closing){
      const a={edition:g.edition,combo:g.combo,i,kind:c.kind,option};
      const trial=structuredClone(g);
      if(mixApply(trial,a))ranked.push({a,score:mixScore(trial,trial.players[actor])});
      continue;
    }
    if(c.kind==='order')score+=150+g.tiles[i].order[1]*.7;
    // Hard recognises an available bonus and printed points. Hell prices
    // the bonus against its actual icon collection and next delivery.
    if(advanced&&!expert&&c.kind==='order'&&c.stack>=0){
      const bonus=t.stacks[c.stack].at(-1);
      score+=2+(bonus==='fixed'||bonus==='crew'?2:0);
    }
    if(expert&&c.kind==='order'){
      const trial=structuredClone(g);
      mixApply(trial,{edition:g.edition,combo:g.combo,i,kind:c.kind,option});
      score+=(mixScore(trial,trial.players[actor])-mixScore(g,p))*2;
      if(rivals.some(q=>fits(q.bag,unitBag(t.order[0]))))score+=5+pressure;
      if(!sea){
        const earned=trial.players[actor];
        // Keep useful resources for the next delivery when two orders score alike.
        score+=total(earned.bag)*.7+value(earned.bag)*.26;
        if(orders.some(o=>o.i!==i&&fits(earned.bag,o.cost)&&earned.ready>=workerCost(earned,g.tiles[o.i])))score+=4;
        if(t.order[2]===1)score+=Math.min(6,goal-p.won.length)*2;
        if(c.explore>=0&&/^\d+$/.test(g.tiles[c.explore].cover))score+=5;
      }
      if(deep){
        const earned=trial.players[actor];
        if(combined)score+=3*(mixScore(trial,earned)-mixScore(g,p));
        // Avoid ending behind. Bound deferral so a stalled race can finish.
        if(earned.won.length===goal&&expRanks(trial)[0].i!==actor&&g.round<48)score-=200;
      }
      if(trial.players[actor].won.length>=(g.combo===12?4:8)&&expRanks(trial)[0].i===actor)score+=200;
    }
    if(advanced&&!sea&&t.need&&c.kind!=='recover'){
      const spare=p.ready-workerCost(p,t);
      if(orders.some(o=>fits(bag,o.cost)&&spare>=workerCost(p,g.tiles[o.i])))score+=3;
      if(spare===0&&c.kind!=='order')score-=1;
    }
    if(combined&&c.kind!=='order'){
      score+=value(bag)*.7+total(bag)*1.2;
      if(g.players.length===2&&c.build)score+=c.n?5:2;
      if(c.kind==='recover')score+=p.ready===0?3:0;
      if(c.kind==='useMerchant')score+=p.bonus.filter(x=>x==='cards').length*3;
    }
    if(c.build)score+=2.2+(c.prize?4:0)+(expert&&actor%3===2?.6:0);
    if(c.kind==='recover')score+=g.combo===12?(p.used.length+p.discards.length)*1.2-p.hand.length:2-p.ready*.6;
    if(c.kind==='buyCard')score+=Math.max(-4,5-(p.hand.length+p.used.length+p.discards.length)*.6);
    if(c.kind==='extend'){
      score+=p.route.length<2?3:0;
      if(advanced&&p.route.length<2&&!pressure)score+=Math.min(4,merchantValue(g.market[t.slot]));
    }
    if(c.reward>=0||c.kind==='bonus')score+=2;
    if(expert&&g.combo===13){
      // Favour conversions that leave a full second shipment. Workers
      // spent bumping a rival also return workers to that rival.
      score+=total(bag)*1.2+value(bag)*.6;
      if(t.occupant)score-=Math.min(3,t.occupant.n);
      if(c.kind==='extend')score-=6;
    }
    if(expert&&g.combo===123){
      // A combined sail/build/trade keeps pace with deliveries and
      // scores permanent points. A fourth merchant opens a bonus.
      if(c.build&&c.n)score+=9;
      if(c.kind==='useMerchant')score+=p.discards.length%4===3?6:3;
      if(c.reward>=0)score+=4;
    }
    if(expert&&g.combo===123&&c.build){
      // Use the marginal score of the actual outpost, not a flat premium.
      const tracks=p.tracks.slice();tracks[g.islands[c.dest].suit]++;
      const gain=mixScore(g,{...p,tracks})-mixScore(g,p);
      score+=(gain-1)*2-(c.n?0:2);
    }
    if(expert&&!sea&&c.kind==='bonus'&&c.stack>=0){
      const bonus=t.stacks?.[c.stack]?.at(-1);
      if(bonus!=null)score+=2*(mixScore(g,{...p,bonus:p.bonus.concat(bonus)})-mixScore(g,p));
    }
    if(experienced&&g.combo!==12&&t.need)score-=workerCost(p,t)*.25;
    const repeat=recent.filter(x=>x.kind===c.kind&&x.site===i).length;
    score-=repeat*(experienced?2.1:1.6);
    // Vary equally useful actions across rounds without using wall time in replay.
    score+=((Math.sin((g.round*3+actor*11+i)*78.21)*3197)%1)*(level==='Easy'?1.8:.45);
    ranked.push({a:{edition:g.edition,combo:g.combo,i,kind:c.kind,option},score});
  }
  ranked.sort((a,b)=>b.score-a.score);
  if(!ranked.length)throw Error('선택할 수 있는 행동이 없습니다.');
  // The refresh prompt needs a second action. Hell must not inspect the
  // face-down refill to decide whether to take it.
  if(considerRefresh&&!experienced&&g.combo!==12&&level!=='Easy'&&ranked[0].a.kind!=='order'&&p.ready>=3){
    const preview=structuredClone(g);
    if(refreshMarket(preview)){
      const after=mixAI(preview,level,false),trial=structuredClone(preview);
      if(mixApply(trial,after)){
        const net=evaluate(trial.players[actor].bag,p.boat);
        if(after.kind==='order'||after.kind==='useMerchant'&&net>ranked[0].score+2)return {...after,refresh:true};
      }
    }
  }
  if(finalRound||closing||!experienced||ranked[0].a.kind==='order')return ranked[0].a;
  let best=ranked[0].a,max=-Infinity;
  for(const item of ranked.slice(0,expert?12:advanced?7:3)){
    const next=deep?structuredClone({...g,log:[],deck:[],merchantDeck:[]}):structuredClone(g);
    // Do not score unrevealed merchant refills as next-turn options.
    next.merchantDeck=[];
    mixApply(next,item.a);next.turn=actor;
    let future=-Infinity;
    for(const [i,t] of mixSites(next).entries())for(const c of options(next,i)){
      if(c.kind==='refresh')continue;
      const contested=advanced&&c.kind==='order'&&g.players.some((q,j)=>j!==actor&&fits(q.bag,unitBag(t.order[0])));
      let reward=advanced&&c.kind==='order'?85+t.order[1]*1.5-(contested?36+pressure*5:0):90;
      if(expert&&!sea&&c.kind==='order'){
        const card=t.order;
        if(combined){
          reward+=card[1]*2.4+value(c.bag)*.55+total(c.bag)*.8;
          if(card[2]===1)reward+=Math.min(remaining,5)*2;
          if(c.explore>=0&&/^\d+$/.test(next.tiles[c.explore].cover))reward+=6;
        }
        reward+=Math.min(goal-p.won.length,4)*(card[2]===1?1.8:card[2]===2?.7:0);
        reward+=value(c.bag)*(g.combo===13?1.35:.4)+total(c.bag)*(g.combo===13?1.85:.6);
        if(g.combo===13&&card[2]===1)reward+=Math.min(6,goal-p.won.length)*1.5;
        const earned={...next.players[actor],won:next.players[actor].won.concat([card])};
        reward+=3*(mixScore(next,earned)-mixScore(next,next.players[actor])-card[1]);
        if(c.stack>=0){
          const bonus=t.stacks[c.stack].at(-1);
          reward+=2*(mixScore(next,{...earned,bonus:earned.bonus.concat(bonus)})-mixScore(next,earned));
        }
      }
      const bag=trimBag(c.bag,capacity(p));
      const potential=evaluate(bag,sea&&!t.special?i:next.players[actor].boat);
      const extra=advanced?value(bag)*(expert&&g.combo===13?.95:.45)+total(bag)*(expert&&g.combo===13?1.25:.5)+(c.build?3:0)+(c.reward>=0?4:0):0;
      future=Math.max(future,c.kind==='order'?reward:potential+extra);
    }
    const score=item.score+(expert?.86:advanced?.65:.52)*future;if(score>max){max=score;best=item.a;}
  }
  return best;
}

