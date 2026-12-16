// What helps a reader of the expedition see the match: where a roll can lead, one-line tips shown once, the small map
// and the race to the goal. `reach` and `totals` are plain functions of the match, so they can be tried without a page.
const NewGuide=(()=>{
  // The totals a roll can show now. An unusual roll (two dice and the like) gives every total it may make.
  function totals(state,engine){
    const p=state.players[state.turn],edition=state.edition||engine.edition,span=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,k)=>a+k);
    if(p.status==='bind')return [];
    if(p.status==='sagafloat')return [5];
    const fixed=p.word??(state.fixed||null),sides=state.dieSides||engine.board(state).die||6;
    if(edition==='revolt'){
      if(fixed!=null)return state.fly?span(fixed,fixed+5):[fixed];
      if(p.diceLimitRolls>0&&p.status==='slow')return span(1,3);
      if(p.hasteRolls>0&&p.status==='haste')return span(6,8);
      if(p.hasteRolls>0&&p.status==='chargingstep')return span(2,4);
      return state.fly?[...span(1,15)]:[...span(1,10),12];
    }
    if(fixed!=null)return [edition==='begins'&&state.fly&&p.word!=null?fixed*2:fixed];
    const handheld=['3ds','begins'].includes(edition);
    const [low,high]=p.status==='haste'?(handheld?[5,7]:[6,8]):p.status==='slow'?[1,3]:p.status==='magicdie'?[5,6]:[1,sides];
    return state.fly?span(2*low,2*high):span(low,high);
  }
  // Every land a roll can stop on, and the totals that stop there. A cepter never turns straight back unless the gust
  // turns it or the road ends.
  function reach(state,engine){
    const m=engine.board(state),p=state.players[state.turn],wanted=new Set(totals(state,engine)),found=new Map();
    if(!wanted.size)return found;
    const far=Math.max(...wanted),back=p.reverse&&p.previous!=null&&m.links[p.pos].includes(p.previous);
    const exits=(at,from)=>{const list=m.links[at];return list.length===1?list:list.filter(n=>n!==from);};
    let edge=(p.chooseDirection?m.links[p.pos]:back?[p.previous]:exits(p.pos,p.previous)).map(n=>[n,p.pos]);
    for(let step=1;step<=far&&edge.length;step++){
      const next=new Map();
      for(const [at,from] of edge){
        if(wanted.has(step)){
          const to=state.tiles[at].type==='전송진'&&m.transit?.[at]!=null?m.transit[at]:at;
          if(!found.has(to))found.set(to,[]);
          if(!found.get(to).includes(step))found.get(to).push(step);
        }
        const forced=state.tiles[at].type==='강제 전송진'&&m.transit?.[at]!=null?m.transit[at]:at;
        for(const n of exits(forced,forced===at?from:at))next.set(n+':'+forced,[n,forced]);
      }
      edge=[...next.values()];
    }
    return found;
  }
  // The dearest toll a roll can meet.
  function risk(state,engine,found=reach(state,engine)){
    let worst=null;
    for(const [at,steps] of found){
      const t=state.tiles[at];
      if(!t.unit||t.owner<0||engine.allied(state,t.owner,state.turn))continue;
      const toll=(engine.tollRange(state,t,state.turn)||[engine.owedToll(state,t,state.turn)]).at(-1);
      if(toll>0&&(!worst||toll>worst.toll))worst={at,toll,steps};
    }
    return worst;
  }
  // What to say to a reader meeting something for the first time: the first tip that holds and was not read yet.
  const tips=[
    ['goal',x=>x.total>=x.state.target,'목표 총마력에 닿았습니다. 성(1번 칸)으로 돌아가면 승리합니다.'],
    ['sell',x=>x.phase==='sell','마력이 모자랍니다. 영지를 팔아 갚으면 계속할 수 있습니다.'],
    ['attack',x=>x.phase==='attack','무기는 공격력, 방어구는 생존에 유리합니다. 장비 전후의 예상 HP를 비교하세요.'],
    ['defend',x=>x.phase==='defend','수비할 때는 장비 효과와 전투 후 남을 HP를 확인하세요.'],
    ['discard',x=>x.phase==='discard','손패는 여섯 장까지입니다. 버릴 카드를 한 장 누르세요.'],
    ['fork',x=>['fork','direction'].includes(x.phase),'갈림길입니다. 도착 칸과 통행료를 비교한 뒤 화살표로 방향을 고르세요.'],
    ['toll',x=>x.has('pay'),'상대 영지입니다. 통행료를 내거나, 크리처로 침략해 빼앗을 수 있습니다.'],
    ['summon',x=>x.has('summon'),'빈 영지입니다. 크리처를 소환하면 내 땅이 되어 통행료를 받습니다.'],
    ['level',x=>x.has('level'),'영지 레벨을 올리면 통행료와 총마력이 함께 커집니다.'],
    ['temple',x=>x.phase==='temple','신전입니다. 호부는 그 속성의 땅값이 오르면 함께 비싸집니다.'],
    ['roll',x=>x.has('roll')&&x.state.round===1,'주사위를 굴려 이동합니다. 칸의 숫자는 그 눈이 나오면 멈추는 곳입니다.'],
    ['spell',x=>x.has('cast')&&x.has('roll')&&x.state.round>1,'빛나는 주문 카드는 굴리기 전에 한 장 쓸 수 있습니다.'],
    ['gate',x=>x.me.flags?.length>0&&x.has('roll'),'요새를 지났습니다. N과 S를 모두 지나 성에 닿으면 주회 보너스를 받습니다.'],
    ['chain',x=>x.has('roll')&&x.chain>1,'같은 속성의 내 땅이 이어졌습니다. 연쇄가 길수록 땅값이 오릅니다.'],
    ['device',x=>x.has('roll')&&x.wait<=2,'이 장의 장치가 곧 작동합니다. 위쪽 라운드 줄에서 남은 라운드를 봅니다.'],
    ['risk',x=>x.has('roll')&&x.worst&&x.worst.toll>=x.me.cash*.5,'비싼 칸이 사정거리에 있습니다. 붉은 숫자가 통행료를 내는 칸입니다.']
  ];
  function tip(situation,seen){return tips.find(([key,when])=>!seen[key]&&when(situation))||null;}
  // Seats by total, the leader first.
  function race(state,engine){
    return state.players.map((_,seat)=>({seat,total:engine.total(state,seat)})).sort((a,b)=>b.total-a.total||a.seat-b.seat);
  }
  return {totals,reach,risk,tips,tip,race};
})();
if(typeof module!=='undefined')module.exports=NewGuide;
