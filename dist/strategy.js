"use strict";
const worth = bag=>bag.reduce((total,n,t)=>total+n*(t+1),0);
const coinPoints=(g,i)=>({gold:3,silver:1}[bonus(g,i)]||0);

// Acquisitions, plays and rests are public, so available opponent cards
// can be reconstructed without sampling the unrevealed decks.
function raceTimes(g,hell){
  const times=g.orders.map(()=>Infinity);
  g.players.forEach((r,seat)=>{
    if(seat===g.turn)return;
    const bags=[r.bag];
    if(hell)for(const a of playOptions(r)){
      if(a.kind==='play')bags.push(effect(r,a,g));
    }
    g.orders.forEach((c,i)=>{
      if(covers(r.bag,c.cost))times[i]=0;
      else if(bags.some(b=>covers(b,c.cost)))times[i]=Math.min(times[i],1);
    });
  });
  return times;
}
function engineStrength(c){
  if(c.up)return c.up*.9;
  if(!sum(c.cost))return worth(c.gain)*1.35;
  return 1.5+(worth(c.gain)-worth(c.cost))*.7+2/sum(c.cost);
}
function buyOptions(q,g,hell){
  const moves=[];
  g.market.forEach((c,i)=>{
    if(i>sum(q.bag))return;
    const orders=[null,...(hell?g.orders:[])],seen=new Set();
    for(const order of orders){
      const pay=[],left=q.bag.slice();
      while(pay.length<i){
        let choice=-1,lowest=Infinity;
        for(let t=0;t<4;t++)if(left[t]){
          const cost=t+(order&&left[t]<=order.cost[t]?5:0);
          if(cost<lowest){lowest=cost;choice=t;}
        }
        pay.push(choice);left[choice]--;
      }
      const key=left.join();if(seen.has(key))continue;
      seen.add(key);moves.push({kind:'buy',i,pay});
    }
  });
  return moves;
}
// Value repeatable conversions by the inputs this caravan can actually
// generate. Productive cycles still matter after a single order is gone.
function engineFit(card,cards){
  const supply=[0,0,0,0];
  for(const c of cards){
    for(let t=0;t<4;t++)supply[t]=Math.max(supply[t],c.gain[t]*(sum(c.cost)?0.46:1));
  }
  if(card.up)return card.up*1.4;
  if(!sum(card.cost)){
    let diversity=0;
    for(let t=0;t<4;t++)if(card.gain[t])diversity+=card.gain[t]*(t+1)/(1+supply[t]);
    return worth(card.gain)*1.9+diversity;
  }
  const batches=Math.min(...card.cost.map((n,t)=>n?(supply[t]+.3)/n:Infinity));
  return 1+Math.min(2.5,batches)*(2+worth(card.gain)-worth(card.cost));
}
function expert(g,hell){
  const p=g.players[g.turn],rivals=g.players.filter(x=>x!==p);
  const finish=target(g),remaining=finish-Math.max(...g.players.map(x=>x.won.length));
  // On the final seat a winning delivery is certain. Never trade it for
  // a higher projected score on a later turn that may never happen.
  if(hell&&g.turn===g.players.length-1&&p.won.length+1===finish){
    const threshold=Math.max(...rivals.map(score));
    let pick=null,top=threshold;
    g.orders.forEach((c,i)=>{
      if(!covers(p.bag,c.cost))return;
      const points=score(p)+c.vp+coinPoints(g,i)-sum(c.cost.slice(1));
      if(points>=top){top=points;pick={kind:'order',i};}
    });
    if(pick)return pick;
  }
  const race=raceTimes(g,hell),locked=remaining===0;
  const likelyLast=hell&&rivals.some(r=>r.won.length===finish-1&&g.orders.some(c=>covers(r.bag,c.cost)));
  const last=locked||likelyLast;
  // A rival still to play can cash in before the round ends. Estimate their best public score.
  const closingScore=(r,index)=>{
    if(!hell||(!last&&p.won.length+1!==finish)||index<=g.turn)return score(r);
    let best=score(r);
    g.orders.forEach((o,j)=>{
      if(covers(r.bag,o.cost))best=Math.max(best,score(r)+o.vp+coinPoints(g,j)-sum(o.cost.slice(1)));
    });
    return best;
  };
  const rivalScore=Math.max(...rivals.map(r=>closingScore(r,g.players.indexOf(r))));
  let frontier=[{p,first:null,investment:0}],best=null,bestValue=-Infinity;
  const remember=(value,first)=>{if(value>bestValue){bestValue=value;best=first;}};
  // Extend the horizon only for endgame races where no one can cash in now.
  const chase=hell&&!last&&remaining===1&&rivals.some(r=>score(r)>score(p));
  // Cache per decision only. Branches often reach identical bags and
  // hands in a different play order, especially after upgrades.
  const keys=new Map([...p.hand,...p.used,...g.market].map(c=>[c,c.cost.join('')+c.gain.join('')+c.up]));
  const overflow=new Map();
  function fit(raw){
    if(sum(raw)<=10)return {bag:raw,drop:zeros()};
    const key=raw.join();
    if(!overflow.has(key))overflow.set(key,fitBag(raw,g));
    return overflow.get(key);
  }
  const duel=hell&&g.players.length===2;
  const horizon=last?1:hell?(chase?8:7):5;
  for(let depth=0;depth<horizon;depth++){
    const next=new Map();
    for(const node of frontier){
      const q=node.p;
      g.orders.forEach((c,i)=>{
        if(!covers(q.bag,c.cost))return;
        const net=c.vp+coinPoints(g,i),after=add(q.bag,c.cost,-1);
        const terminal=last||p.won.length+1===finish;
        const lead=score(p)-sum(p.bag.slice(1))+net+sum(after.slice(1))-rivalScore;
        const risk=depth>race[i]?(hell?14:4):0;
        let value=net+worth(after)*.38+node.investment+10-depth*2.6-risk;
        if(hell){
          // An opponent who can deliver now may remove this order before our next turn.
          if(depth===0&&race[i]===0)value+=net*(duel?1:.6);
          // Adjust close choices by seat, never the winning or final move.
          if(!duel&&!terminal){
            if(g.turn===1)value+=net/(depth+1)*.08;
            if(g.turn===2)value+=sum(after)*.13;
            if(g.turn===3&&race[i]===depth)value+=.85;
          }
          // Keeping a productive card ready can save an entire rest after delivery.
          const readyPower=q.hand.reduce((v,c)=>v+(!sum(c.cost)?worth(c.gain):c.up||Math.min(4,worth(c.gain)-worth(c.cost))),0);
          value+=Math.min(12,readyPower)*.27;
          // A nearby delivery frees the caravan and starts the next scoring cycle sooner.
          value+=net/(depth+1)*.35+worth(after)*.64;
          if(duel&&!terminal){
            // Do not exhaust high-value stock on a cheap early delivery.
            value+=net*.55+worth(after)*.56+sum(after)*.6-depth*.3;
          }
        }
        if(hell&&!terminal){
          // Keep surplus aimed at a second distinct contract. Never assume a refill.
          let follow=0;
          for(let j=0;j<g.orders.length;j++){
            if(j===i||race[j]<=depth)continue;
            const order=g.orders[j];
            const deficit=order.cost.reduce((n,v,t)=>n+Math.max(0,v-after[t])*(1+t*.45),0);
            follow=Math.max(follow,Math.min(8,order.vp*.45)/(1+deficit));
          }
          value+=follow+Math.min(3,net/(depth+1)*.4);
          // Points per turn matter more than nominal order size early on.
          value-=depth*.35;
          if(depth>0&&race[i]<depth)value-=4;
        }
        if(terminal){
          const winning=lead>0||lead===0&&g.players.every((r,i)=>i<=g.turn||score(r)<rivalScore);
          value+=hell?(winning?80:-14):(lead>=0?14:-5);
        }
        if(last){
          value=net+sum(after.slice(1));
          // Removing the leader's only scoring option can win the last round
          // even when another order is worth more on its own.
          if(hell){
            const denied=Math.max(0,...rivals.map(r=>{
              const seat=g.players.indexOf(r);
              if((locked&&seat<g.turn)||!covers(r.bag,c.cost))return 0;
              const alternative=Math.max(0,...g.orders.map((o,j)=>i!==j&&covers(r.bag,o.cost)?
                o.vp+coinPoints(g,j)-sum(o.cost.slice(1)):0));
              return Math.max(0,score(r)+net-sum(c.cost.slice(1))-Math.max(score(p),score(r)+alternative));
            }));
            value+=denied;
          }
        }
        remember(value,node.first||{kind:'order',i});
      });
      const moves=playOptions(q);
      if(!depth&&(last||q.hand.length+q.used.length<9))moves.push(...buyOptions(q,g,hell));
      for(const a of moves){
        const {bag,drop}=fit(effect(q,a,g));
        const first=node.first||{...a,drop};
        if(last){remember(sum(bag.slice(1)),first);continue;}
        const hand=q.hand.slice(),used=q.used.slice();
        let investment=node.investment;
        if(a.kind==='rest')hand.push(...used.splice(0));
        else if(a.kind==='play')used.push(hand.splice(a.i,1)[0]);
        else{
          const card=g.market[a.i],owned=hand.length+used.length;
          const sameOutput=[...hand,...used].some(c=>c.gain.join()===card.gain.join()&&c.up===card.up);
          investment=((hell?engineFit(card,[...hand,...used]):engineStrength(card))-(sameOutput?2:0)-Math.max(0,owned-4)*1.6)*Math.min(1,remaining/3);
          if(hell){
            // Discount late engine building and reward a usable multi-batch trade.
            const lift=worth(card.gain)-worth(card.cost);
            const batches=sum(card.cost)?Math.min(...card.cost.map((n,t)=>n?Math.floor(bag[t]/n):Infinity)):0;
            const repeatable=!sum(card.cost)?worth(card.gain):Math.min(6,lift*batches);
            // Prioritize reusable engines before the first two deliveries.
            // Free production and high-yield repeatable conversions compound.
            const early=p.won.length<2&&remaining>=3;
            investment=Math.min(early?12:6,investment*(early?1:.5))+Math.min(4,repeatable)*Math.min(1,remaining/3)-Math.max(0,owned-4);
            if(early&&owned<5&&sum(card.cost)&&lift>=3)investment+=4;
            if(duel&&remaining>=3&&owned<7&&sum(card.cost)){
              const efficient=lift/sum(card.cost);
              if(efficient>=1.5)investment+=efficient*2;
            }
            if(sum(card.cost)&&covers(bag,card.cost))investment+=Math.min(2,remaining);
            // A second dependable producer accelerates every subsequent
            // cycle. In a five-order sprint there is less time to recoup it.
            if(!sum(card.cost)&&!card.up&&remaining>=3&&finish===6){
              const sources=[...hand,...used].filter(c=>!sum(c.cost)&&!c.up);
              const unique=card.gain.some((n,t)=>n&&!sources.some(c=>c.gain[t]));
              if(sources.length<=2&&unique)investment+=Math.min(5,worth(card.gain));
            }
          }
          hand.push(card);
        }
        let pursuit=-Infinity;
        g.orders.forEach((c,i)=>{
          let missing=0,surplus=0;
          for(let t=0;t<4;t++){
            const delta=bag[t]-c.cost[t];
            missing+=Math.max(0,-delta)*(1+t*.55);
            surplus+=Math.max(0,delta)*(t+1);
          }
          const risk=depth>=race[i]?(hell?9:2):0;
          pursuit=Math.max(pursuit,(c.vp+coinPoints(g,i))*.64-1.55*missing+surplus*.26-risk);
        });
        const position=pursuit+worth(bag)*(hell?.53:.21)+investment+hand.length*.20;
        const value=position-depth*1.65;
        remember(value,first);
        const key=bag.join()+'/'+hand.map(c=>keys.get(c)).sort().join('.');
        if(!next.has(key)||next.get(key).position<position)
          next.set(key,{p:{bag,hand,used},first,investment,position});
      }
    }
    frontier=[...next.values()].sort((a,b)=>b.position-a.position).slice(0,hell?24:10);
  }
  return best;
}
function chooseMove(g,level=g.players[g.turn].level||'Medium'){
  if(level==='Easy')return medium(g,1,1);
  if(level==='Hard'||level==='Hell')return expert(g,level==='Hell');
  return medium(g);
}
