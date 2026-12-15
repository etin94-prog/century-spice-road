// Shared by the browser lab and the serial QA runner. Only trial states are mutated.
function createCeptLab(C,expedition=false){
  const all=C.cards.flatMap((c,id)=>c&&!c.unlisted&&!c.catalogOnly?[id]:[]);
  const ids=kind=>all.filter(i=>C.cards[i].kind===kind);
  const creatures=ids('creature'),items=ids('item'),spells=ids('spell');
  const key=i=>C.combo.key(C.cards[i]);
  const find=(k,fallback)=>all.find(i=>key(i)===k)??fallback;
  const defaults={attacker:find('fighter',creatures[0]),defender:find('wallofstone',creatures[1]),
    left:null,right:null,spell:null,second:null,terrain:0,level:1,seed:42};
  const map=expedition?'new-1':Object.keys(C.maps)[0];
  const blocked=reason=>({status:'blocked',reason});
  function run(config={},capture=false){
    const snapshot=g=>structuredClone({players:g.players.map(({book,template,...p})=>({...p,bookSize:book?.length})),tiles:g.tiles,prices:g.prices,weather:g.weather});
    const x={...defaults,...config},original=Math.random;
    let seed=x.seed>>>0;
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    try{
      const spell=x.spell!=null;
      for(const [k,list] of [['attacker',creatures],['defender',creatures],['left',items],['right',items],['spell',spells],['second',spells]]){
        if(x[k]==null&&k!=='attacker'&&k!=='defender')continue;
        if(!list.includes(x[k]))return blocked('판본에 없는 카드 · '+k);
      }
      const g=C.start(2,2,12000,map,undefined,undefined,1,'duel');
      if(expedition)g.newVoyage={stage:0,level:1,roles:[null,null]};
      const lands=g.tiles.flatMap((t,i)=>C.territoryType(t.type)?[i]:[]);
      const at=lands[0],place=(i,id,owner)=>{
        const c=C.cards[id];Object.assign(g.tiles[i],{owner,type:x.terrain,level:x.level,unit:{id,hp:c.hp}});
      };
      place(at,x.defender,1);
      for(const [i,p] of g.players.entries()){
        p.cash=9000;p.pos=i?lands[1]:at;
        const gear=i?x.right:x.left;
        p.hand=gear==null?[]:[gear];
      }
      const actions=[];
      const act=a=>{if(!a||!C.play(g,a))throw Error('행동 거부 '+g.phase+' '+JSON.stringify(a));actions.push(a)};
      if(spell){
        place(lands[1],x.attacker,0);
        const onward=new Set(['sacrifice','spellTarget','teleMove','squeeze','shatter','suppression','mindseeker',...Object.keys(C.spellActions||{})]);
        const events=[];
        for(const id of [x.spell,x.second]){
          if(id==null)continue;
          if(events.length&&g.phase!=='roll')return blocked('첫 주문 종료 상태 · '+g.phase);
          g.phase='spell';g.players[0].hand.unshift(id);
          const cast=C.choices(g).find(a=>a[0]==='cast'&&a[1]===0);
          if(!cast)return blocked(C.cards[id].name+' · 대상 또는 사용 조건 미충족');
          const before=g.mapEffect?.sequence,initial=capture?snapshot(g):null;
          act(cast);
          for(let n=0;onward.has(g.phase);n++){
            if(n>=16)throw Error('주문 선택 반복');
            const choices=C.choices(g);
            const a=choices.find(([k,i])=>k==='targetLand'&&i===at||k==='targetPlayer'&&i===1)||choices[0];
            if(!a)return blocked('선택할 대상 없음 · '+g.phase);
            act(a);
          }
          events.push({id,...(capture?{before:initial,after:snapshot(g)}:{}),event:g.mapEffect?.sequence!==before?g.mapEffect:null,scene:x.second==null?g:structuredClone(g)});
        }
        return {status:events.every(e=>e.event)?'resolved':'no-cue',game:g,actions,events};
      }
      g.phase='attack';g.battle={at,inv:x.attacker,atkItem:null,defItem:null};
      for(const [side,id] of [x.left,x.right].entries()){
        const a=C.choices(g).find(a=>id==null?a[0]==='bare':a[0]==='equip'&&a[1]===0);
        if(!a)return blocked((side?'수비':'침략')+' · '+(id==null?'장비 미사용 불가':C.cards[id].name+' 장비 제한'));
        act(a);
      }
      const b=g.battle;
      if(g.phase!=='result'||!b||![...b.startHP,...b.finalHP,...(b.settled?.hp||[])].every(n=>Number.isFinite(n)&&n>=0)||
        b.strikes.some(a=>![0,1].includes(a.side)||!a.hp.every(n=>Number.isFinite(n)&&n>=0)))throw Error('전투 결과 이상');
      return {status:'resolved',game:g,actions,battle:b};
    }catch(e){return {status:'error',reason:e.message}}
    finally{Math.random=original}
  }
  function* cases(mode,base=defaults){
    if(mode==='all'){
      for(const attacker of creatures)yield {...base,attacker,spell:null,second:null};
      for(const left of items)yield {...base,left,spell:null,second:null};
      for(const right of items)yield {...base,right,spell:null,second:null};
      for(const spell of spells)yield {...base,spell,second:null};
    }else if(mode==='duel'){
      for(const attacker of creatures)for(const defender of creatures)yield {...base,attacker,defender,spell:null,second:null};
    }else if(mode==='gear'){
      for(const attacker of creatures)for(const left of items){
        yield {...base,attacker,left,spell:null,second:null};
        yield {...base,defender:attacker,right:left,spell:null,second:null};
      }
    }else if(mode==='items'){
      for(const left of items)for(const right of items)yield {...base,left,right,spell:null,second:null};
    }else if(mode==='magic'){
      for(const spell of spells)for(const defender of creatures)yield {...base,spell,defender,second:null};
    }else if(mode==='pair'){
      for(const spell of spells)for(const second of spells)yield {...base,spell,second};
    }else if(mode==='tools'){
      for(const spell of spells)for(const right of items)yield {...base,spell,right,second:null};
    }else throw Error('검사 범위 오류');
  }
  // Expectations come from the printed stat or an explicit rule, never from the result.
  const fighter=find('fighter'),gear=find('chainmail');
  function probes(id){
    const c=C.cards[id],k=key(id),out=[];
    const base={...defaults,attacker:fighter,defender:fighter,terrain:1};
    function add(label,on,off,read,yes,no){
      if([on,off].some(o=>Object.values(o).includes(undefined)))return;
      out.push({id,label,read,tests:[{x:{...base,...on},expected:yes},{x:{...base,...off},expected:no}]});
    }
    const text=c.catalog?.ability||'';
    if(c.kind==='spell'){
      const control=find(k==='manna'?'holyword6':'manna');
      add('주문 연출 ID (효과 수치 별도)',{spell:id,left:gear,right:gear,level:5},{spell:control},r=>r.events[0].event.spellId,id,control);
      const setup={left:gear,right:gear,level:5};
      const contrast=(label,read,yes,no)=>add(label,{...setup,spell:id},{...setup,spell:control},read,yes,no);
      const onBoard=r=>r.game.tiles.filter(t=>t.unit);
      const guard=r=>onBoard(r).find(t=>t.owner===1);
      if(k==='drainmagic')contrast('상대 마력 30% 흡수',r=>r.game.players[1].cash,6300,9000);
      if(k==='fly')contrast('추가 주사위',r=>!!r.game.fly,true,false);
      if(k==='shatter')contrast('상대 장비 파괴',r=>r.game.players[1].hand.length,0,1);
      if(/^holyword\d+$/.test(k))contrast('고정 이동 수',r=>r.game.players[1].word??0,Number(k.slice(8)),0);
      if(k==='magicbolt'||k==='evilblast')contrast('대상 HP 감소',r=>C.cards[fighter].hp-guard(r).unit.hp,k==='magicbolt'?20:30,0);
      if(k==='growthbody'||k==='mutation'||k==='massgrowth'){
        const amount={growthbody:10,mutation:20,massgrowth:5}[k];
        contrast('최대 HP 상승',r=>Math.max(...onBoard(r).map(t=>(t.unit.mhp??C.cards[fighter].hp)-C.cards[fighter].hp)),amount,0);
      }
      if(k==='meteor')contrast('5레벨 영지 하락',r=>r.game.tiles[r.actions.find(a=>a[0]==='targetLand')?.[1]]?.level??guard(r).level,1,5);
      if('barrier bind blackout fairylight haste haunt mistletoe silence slow soulsteal torture triumph waste magicdie aetherflash magicbooster uniformity conspiracy holdcurse innocence'.split(' ').includes(k))
        contrast('셉터 상태 부여',r=>r.game.players.some(p=>p.status===k),true,false);
      const enchant=({bindingmist:'paralysis',paralyzer:'paralysis',illness:'disease',massphantasm:'phantasm',mimicry:'camouflage',fistfight:'vortex',diselement:'antielement'})[k]||k;
      if('antielement barricade paralysis camouflage disease dullness fog greed landprotection peace phantasm quicksand regeneration senility simulacrum soulhunt spiritwalk vitality vortex wing solitude reflection hustle liquidform blasttrap bountyhunt dominantgrowth energyfield hyperactive immobilize magicshelter metalform'.split(' ').includes(enchant))
        contrast('영지 상태 부여',r=>onBoard(r).some(t=>t.unit.enchant===enchant),true,false);
    }
    if(c.kind==='creature'&&c.last&&!c.first)add('후공 순서',{attacker:id},{},r=>r.battle.strikes[0]?.side,1,0);
    if(c.kind==='creature'&&c.support){
      const aid=creatures.find(i=>!C.cards[i].itemCreature&&C.canEquip(c,C.cards[i])&&!C.canEquip(C.cards[fighter],C.cards[i]));
      if(aid!=null)add('원호 가능 · '+C.cards[aid].name,{attacker:id},{},r=>C.canEquip(C.cards[r.battle.presentation.initialForms[0]],C.cards[aid]),true,false);
    }
    if(c.kind==='creature'&&c.stationary)add('방어형 침략 제한',{attacker:id},{},r=>{
      const g=structuredClone(r.game),unit=r.battle.presentation.initialForms[0];
      g.players[0].cash=9000;g.players[0].status='aetherflash';g.players[0].hand=[unit,gear];
      for(const t of g.tiles){t.owner=-1;t.unit=null}
      return [0,1,2,3].some(type=>C.creatureProblem(g,0,unit,{...g.tiles[0],type},'invade').includes('방어형'));
    },true,false);
    if(k==='gascloud')add('물리 피해 절반',{defender:id},{},r=>r.battle.startHP[1]-r.battle.strikes[0].hp[1],20,40);
    if(k==='cornfolk')add('격파 후 마력 유산',{defender:id},{},r=>r.game.players[1].cash,9200,9000);
    const forbidden=text.match(/Forbidden Art: (\d+) damage/);
    if(forbidden)add('금술 피해',{attacker:id},{},r=>r.battle.strikes.find(t=>t.side===0)?.innateScroll?r.battle.attackST:0,Number(forbidden[1]),0);
    if(k==='prismaticwand'&&/different/i.test(text))add('속성 차이 HP',{attacker:find('phoenix'),right:id},{right:id},r=>r.battle.startHP[1],C.cards[fighter].hp+40,C.cards[fighter].hp);
    for(const stats of c.kind==='item'&&k!=='prismaticwand'?text.matchAll(/(?:^|[;/])\s*(ST|AT|HP)\s*\+\s*(\d+)(?=\s*(?:[;/]|\.?$))/gi):[]){
      const st=stats[1].toUpperCase()!=='HP',v=C.cards[fighter][st?'st':'hp'];
      add(stats[0],st?{left:id}:{right:id},{},r=>st?r.battle.attackST:r.battle.startHP[1],v+Number(stats[2]),v);
    }
    if(k==='counteramulet'||k==='gaseousform')add(k==='counteramulet'?'반사':'무효',{right:id},{},r=>r.battle.strikes[0]?.effect,k==='counteramulet'?'reflect':'block','hit');
    if(k==='gremlin')add('방어구 파괴',{attacker:id,right:gear},{right:gear},r=>r.battle.startHP[1],C.cards[fighter].hp,C.cards[fighter].hp+C.cards[gear].hp);
    if(k==='mothman'&&C.edition==='saga')add('중립 0마리 · 공격 전 격파',{defender:id},{},r=>r.battle.startHP[1],0,C.cards[fighter].hp);
    else if(c.kind==='creature'&&c.first&&c.st>0)add('선제권',{defender:id},{},r=>r.battle.strikes[0]?.side,1,0);
    if(k==='phoenix'&&/hand/i.test(c.catalog?.ability))add('격파 시 손패 복귀',{defender:id},{defender:id,attacker:find('wallofstone')},r=>r.game.players[1].hand.includes(id),true,false);
    return out;
  }
  function inspect(probe,i){
    const {x,expected}=probe.tests[i],r=run(x);
    const actual=r.status==='resolved'?probe.read(r):null;
    return {config:x,expected,actual,status:r.status!=='resolved'?r.status:expected===actual?'pass':'fail',reason:r.reason,actions:r.actions};
  }
  function profile(id){
    const c=C.cards[id];
    return {id,key:key(id),name:c.name,kind:c.kind,ability:c.catalog?.ability||c.ability||c.effect||'',probes:probes(id)};
  }
  return {profile,inspect,all,creatures,items,spells,key,defaults,run,cases};
}
if(typeof module!=='undefined')module.exports=createCeptLab;
