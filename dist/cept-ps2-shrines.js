/* Korean PS2 shrine stops. The older three area events share the same draw pool. */
const CepterPS2Shrines=(()=>{
  const names=['불행','생명의 조류','금색의 힘','풍작','카드도난','적색의 힘','희망','보수','축하연','호부획득','투옥','주문해제','장벽','추수감사제','침묵',
    '숲의 결속','마력 분담','재기의 지원','대지의 조정','호부 반납','통행 감면','이질의 파동','물의 안식','길잡이의 통로'];
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  function rules(cards,{combo,fx,draw,note,total,shortWarp}){
    function curse(p,status){fx.clearCepter(p);p.status=status;}
    function arrive(s){
      const roll=Math.floor(Math.random()*(names.length+3));
      // Let the shared engine resolve its original area-damage and healing events.
      if(roll>=names.length)return roll-names.length;
      const name=names[roll],p=s.players[s.turn],lands=s.tiles.filter(t=>t.unit);
      const area=()=>pick([...new Set(s.tiles.map(t=>t.area))]);
      let detail='';
      switch(name){
        case '불행':
          curse(p,'ps2Misfortune');p.shrineTurn=combo.turnTick(s);
          detail='다음 이동에서 적에게 낼 통행료 +30%';break;
        case '생명의 조류':{
          const region=area(),own=lands.filter(t=>t.area===region&&t.owner===s.turn&&!fx.immuneHP(t));
          for(const t of own)t.unit.hp=fx.max(t.unit);
          detail=(region+1)+'지역 · 내 크리처 '+own.length+'체 HP 전부 회복';break;
        }
        case '풍작':{
          const k=area()*4+2,prior=s.prices[k];s.prices[k]=Math.min(99,Math.floor(prior*1.1));
          detail=(1+Math.floor(k/4))+'지역 지 호부 · '+prior+' → '+s.prices[k]+'G';break;
        }
        case '카드도난':{
          const q=pick(s.players),indices=q.hand.flatMap((id,i)=>cards[id].kind==='creature'?[]:[i]);
          detail=q.name+' · 대상 없음';
          if(indices.length){const [id]=q.hand.splice(pick(indices),1);detail=q.name+' · '+cards[id].name+' 분실';}
          break;
        }
        case '금색의 힘':case '적색의 힘':{
          const targets=name==='금색의 힘'?lands:lands.filter(t=>combo.hasElement(cards[t.unit.id],0));
          for(const t of targets)t.unit.st=fx.strength(t.unit)+5;
          detail=(name==='금색의 힘'?'모든':'불')+' 크리처 '+targets.length+'체 · ST +5';break;
        }
        case '희망':{
          const before=p.hand.length;draw(p,s);draw(p,s);detail='북에서 '+(p.hand.length-before)+'장 뽑음';break;
        }
        case '보수':{
          const reward=(p.lap+1)*50;p.cash+=reward;detail=(p.lap+1)+'주째 · +'+reward+'G';break;
        }
        case '축하연':for(const q of s.players)q.cash+=100;detail='모든 셉터 +100G';break;
        case '호부획득':{
          const k=area()*4+pick([0,1,2,3]);p.symbols[k]+=10;
          detail=(1+Math.floor(k/4))+'지역 '+['화','수','지','풍'][k%4]+' 호부 +10장';break;
        }
        case '투옥':{
          // A release needs another cepter who can still roll. Reuse a detained target if only one roller remains.
          const free=s.players.filter(q=>q.status!=='ps2Prison');
          const q=pick(free.length===1?s.players.filter(q=>q.status==='ps2Prison'):s.players);
          curse(q,'ps2Prison');detail=q.name+' · 다른 셉터가 짝수를 굴릴 때까지 행동 불가';break;
        }
        case '주문해제':
          for(const t of s.tiles){delete t.enchant;if(t.unit)combo.clear(t.unit);}
          detail='모든 영지·크리처의 저주 해제';break;
        case '장벽':
          curse(p,'ps2Wall');detail='한 라운드 동안 내 영지 통행료 +30%';break;
        case '추수감사제':{
          const gains=s.players.map((q,i)=>{const g=lands.filter(t=>t.owner===i).length*20;q.cash+=g;return q.name+' +'+g+'G';});
          detail=gains.join(' · ');break;
        }
        case '숲의 결속':{
          const allies=lands.filter(t=>t.owner===s.turn&&combo.hasElement(cards[t.unit.id],2));
          for(const t of allies)t.unit.st=fx.strength(t.unit)+10;
          detail='내 땅 속성 크리처 '+allies.length+'체 · ST +10';break;
        }
        case '마력 분담':{
          const rivals=s.players.filter((q,seat)=>!combo.allied(s,s.turn,seat)&&q.cash>0);
          const rival=rivals.reduce((richest,q)=>!richest||q.cash>richest.cash?q:richest,null);
          if(!rival){detail='대상 없음';break;}
          const amount=Math.min(100,Math.floor(rival.cash*.2));
          rival.cash-=amount;p.cash+=amount;detail=rival.name+'에게서 '+amount+'G 획득';break;
        }
        case '재기의 지원':{
          const ownTotal=total(s,s.turn),ahead=new Set();
          for(const [seat] of s.players.entries()){
            if(!combo.allied(s,s.turn,seat)&&total(s,seat)>ownTotal)ahead.add(s.teams?.[seat]??seat);
          }
          const amount=ahead.size*75;
          p.cash+=amount;detail='앞선 상대 수에 따라 '+amount+'G 획득';break;
        }
        case '대지의 조정':{
          const region=area(),k=region*4+2,prior=s.prices[k];
          s.prices[k]=Math.max(1,Math.floor(prior*.9));
          detail=(region+1)+'지역 지 호부 · '+prior+' → '+s.prices[k]+'G';break;
        }
        case '호부 반납':{
          const count=Math.max(...p.symbols),k=p.symbols.indexOf(count),loss=Math.min(count,5);
          p.symbols[k]-=loss;detail='가장 많은 종류의 내 호부 '+loss+'장 반납';break;
        }
        case '통행 감면':
          curse(p,'ps2Relief');p.shrineTurn=combo.turnTick(s);
          detail='다음 이동에서 적에게 낼 통행료 −25%';break;
        case '이질의 파동':{
          const region=area(),targets=lands.filter(t=>t.area===region&&typeof t.type==='number'&&!combo.matchesTerrain(cards[t.unit.id],t.type));
          for(const t of targets)fx.harm(s,t,10);
          detail=(region+1)+'지역 · 토지와 속성이 다른 크리처 '+targets.length+'체에 10 피해';break;
        }
        case '물의 안식':{
          const targets=lands.filter(t=>combo.hasElement(cards[t.unit.id],1)&&!fx.immuneHP(t));
          for(const t of targets)t.unit.hp=Math.min(fx.max(t.unit),t.unit.hp+15);
          detail='물 크리처 '+targets.length+'체 · HP 최대 15 회복';break;
        }
        case '길잡이의 통로':{
          const destination=shortWarp(s);
          detail=destination==null?'세 칸 안에 빈 영지가 없습니다.':(destination+1)+'번 빈 영지로 이동';
          break;
        }
        case '침묵':
          curse(p,'silence');p.shrineTurn=combo.turnTick(s);detail='두 라운드 동안 크리처 카드 사용 불가';break;
      }
      s.shrineNotice='사당 · '+name+' · '+detail;note(s,s.shrineNotice);
      if(p.hand.length>6){s.discardReturn='land';s.phase='discard';}
      return null;
    }
    function afterRoll(s,total){
      if(total<=0||total%2)return;
      for(const [seat,q] of s.players.entries())if(seat!==s.turn&&q.status==='ps2Prison'){
        fx.clearCepter(q);note(s,q.name+' · 짝수 주사위로 투옥 해제');
      }
    }
    function endTurn(s){
      const p=s.players[s.turn],elapsed=combo.turnTick(s)-p.shrineTurn;
      if(['ps2Misfortune','ps2Relief'].includes(p.status)&&elapsed>0||p.status==='silence'&&elapsed>=2*s.players.length)fx.clearCepter(p);
    }
    return {arrive,afterRoll,endTurn};
  }
  return {names,rules};
})();
if(typeof module!=='undefined')module.exports=CepterPS2Shrines;
