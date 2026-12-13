/* Original card effects shared by human turns, CPU turns and match simulations. */
const CepterCombos = (() => {
  const worlds={
    brightworld:{name:'브라이트 월드',description:'크리처를 배치할 때 영지 보유와 카드 제물 비용을 무시합니다.'},
    jointworld:{name:'조인트 월드',description:'화·지 영지는 서로 연쇄하고, 수·풍 영지도 서로 연쇄합니다.'},
    mercifulworld:{name:'머시풀 월드',description:'순위가 낮은 셉터의 영지를 침략할 수 없습니다.'},
    mirrorworld:{name:'미러 월드',description:'전투 시작 시 지도에 같은 카드가 2장 이상 배치된 전투 크리처를 파괴합니다.'},
    solidworld:{name:'솔리드 월드',description:'주문이나 능력으로 영지 레벨이 내려가거나 속성이 바뀌지 않습니다.'},
    naturalworld:{name:'내추럴 월드',description:'크리처의 비술, 전투 종료, 파괴 시 능력이 발동하지 않습니다.'},
    darkworld:{name:'다크 월드',description:'저주가 걸린 크리처는 주문·비술의 대상으로 지정할 수 없습니다.'},
    mistyworld:{name:'미스티 월드',description:'셉터는 주문의 대상으로 지정할 수 없습니다.'},
    wasteworld:{name:'웨이스트 월드',description:'카드 비용이 S는 1.5배, R·E는 2배가 됩니다.'}
  };
  const turnSlot=s=>s.turnOrder?.indexOf(s.turn)??s.turn;
  const turnTick=s=>(s.round-1)*s.players.length+turnSlot(s);
  const activeWorld=s=>s?.edition==='revolt'&&s.world?.until>s.round?s.world.effect:null;
  const groups = {
    land: 'barricade greed regeneration vitality disease hustle bulimia fatbody peace landprotection mine vortex energyfield magicshelter soulhunt antielement mutation weakness temperance senility fog exile landtransfer relief quicksand telekinesis drought shrink growthbody evilblast camouflage',
    area: 'refresh holyblight cramp reinforce insectswarm exorcism massphantasm sculpture desertstorm',
    player: 'holyword0 grace pain silence haste despair antimagic changeling wizardeye mindseeker waste wordofrecall suppression drainmagic slow holyword3 holywordx echo dimensiondoor squeeze',
    global: 'catastrophe tempest punisher icestorm fireexplosion thunderstorm deathcloud sonicwave demonictrade aurora pressure gravity scourge permission windofhope disbelief dreamterrain invisibility chaospanic raisedead shine goblinslair earthshaker feast '+Object.keys(worlds).join(' ')
  };
  const stormElement={icestorm:0,fireexplosion:1,thunderstorm:2,deathcloud:3};
  const damageSpells=new Set(['catastrophe','tempest','punisher','sonicwave',...Object.keys(stormElement)]);
  function takesAreaDamage(effect,tile,cards){
    if(tile.unit.enchant==='phantasm')return false;
    if(Object.hasOwn(stormElement,effect))return hasElement(cards[tile.unit.id],stormElement[effect]);
    if(effect==='sonicwave')return !!cards[tile.unit.id].first;
    return effect==='tempest'||effect==='punisher'&&enchanted(tile.unit);
  }
  const type = Object.fromEntries(Object.entries(groups).flatMap(([group,names]) => names.split(' ').map(name => [name,group])));
  const key=c=>c?.catalog?.path.split('/').pop();
  const hasElement=(card,element)=>card?.elements?.includes(element)??(card?.element===element);
  const sameElements=(a,b)=>a.elements&&b.elements?a.elements.length===b.elements.length&&a.elements.every(e=>hasElement(b,e))
    :!a.elements&&!b.elements&&a.element===b.element;
  const territoryType=type=>typeof type==='number'||['복합','무속성','모프'].includes(type);
  const matchesTerrain=(card,type)=>typeof type==='number'?hasElement(card,type):type==='복합'&&(!!card.elements||card.element>=0);
  const enchanted=u=>!!(u?.enchant||u?.poisoned||u?.confused);
  const levelLocked=t=>['drought','desertstorm'].includes(t.unit?.enchant);
  function clear(u){delete u.enchant;delete u.poisoned;delete u.confused;delete u.expires;delete u.enchantDeadline;delete u.caster;}
  const allied=(s,a,b)=>a>=0&&b>=0&&(a===b||!!s?.teams&&s.teams[a]===s.teams[b]);
  function rules(cards,{board,draw,value,vacate,note,claim,canInvade,canOccupy,hasHandSpace=p=>p.hand.length<6,returnToBook}){
    const names=cards.map(key);
    const standardForms=cards.flatMap((card,id)=>card.kind==='creature'&&!card.unlisted&&!card.catalogOnly&&
      !card.generatedOnly&&['N','S','R'].includes(card.catalog?.rarity)?[id]:[]);
    const standardFormChoices=id=>standardForms.filter(form=>form!==id);
    const ids=new Map(names.map((n,id)=>[n,id]));
    const max=u=>u.mhp??cards[u.id].hp;
    const strength=u=>u.st??cards[u.id].st;
    const name=u=>names[u?.id]??key(cards[u?.id]);
    const idol=(s,n)=>s.tiles.some(t=>name(t.unit)===n&&(s.edition!=='saga'||t.unit.enchant!=='paralysis'));
    const immuneHP=t=>['phantasm','holyasylum'].includes(t.unit?.enchant)||name(t.unit)==='odradek'||!!cards[t.unit?.id]?.immutableHP;
    const landLevelLocked=(t,s)=>levelLocked(t)||name(t.unit)==='trampleweed'||s?.players[t.owner]?.status==='sagadrought';
    const terrainLocked=(s,t,fromSpell=false)=>(s.edition==='begins'||['revolt','3ds'].includes(s.edition)&&fromSpell)&&name(t.unit)==='barong'&&t.unit.enchant!=='paralysis';
    const blockedLevel=(s,t,lower=true)=>lower&&t.unit?.enchant==='holyasylum'||landLevelLocked(t,s)||terrainLocked(s,t,s.edition==='3ds'&&lower)||idol(s,'jadeidol')||activeWorld(s)==='solidworld';
    const isDefensive=u=>cards[u.id].stationary||u.enchant==='magicshelter';
    function targetable(s,t,category='sflash',dispel=false){
      if(!t.unit)return false;
      const n=name(t.unit);
      const ward=!(s.edition==='begins'&&t.unit.enchant==='paralysis')&&
        (cards[t.unit.id].spellWard||['peri','caitsith','pegasus','grimalkin','blynx','battlegearalpha','bundlegear'].includes(n));
      return (dispel||!['landprotection','magicshelter'].includes(t.unit.enchant)&&!s.players[t.owner].invisible&&
        !(activeWorld(s)==='darkworld'&&enchanted(t.unit))&&
        !(s.players[t.owner].status==='holdcurse'&&category==='senchant'&&enchanted(t.unit)))&&
        !(s.edition==='saga'&&n==='warlock')&&!ward&&!(n==='colossus'&&s.edition!=='begins'&&category==='senchant');
    }
    function death(s,id,count=true){
      if(count)s.destroyedCount=(s.destroyedCount||0)+1;
      s.lastDestroyed=id;
      for(const p of s.players)if(p.status==='soulsteal')p.cash+=50;
    }
    function destroy(s,t,caster=s.turn,fromSpell=false){
      const u=t.unit;
      if(u.enchant==='soulhunt')s.players[u.caster].cash+=max(u)*(s.edition==='dc'?10:5);
      if(activeWorld(s)!=='naturalworld'){
        if(name(u)==='cornfolk'&&(s.edition!=='begins'||fromSpell))s.players[t.owner].cash+=200;
        if(s.edition==='revolt'&&name(u)==='creepingcoin')s.players[t.owner].cash+=100;
        if(name(u)==='boggart')s.players[t.owner].hand.push(u.id);
        if(name(u)==='mephistopheles'&&caster!=null)s.players[caster].cash-=200;
      }
      if(s.edition==='saga'&&caster!=null&&name(u)==='coaloid'&&u.enchant!=='paralysis'){
        const reward=50*s.tiles.filter(v=>v.owner===t.owner&&v.type===0).length;
        s.players[t.owner].cash+=reward;
        if(reward)note(s,cards[u.id].name+' · +'+reward+'G');
      }
      death(s,u.id,s.edition!=='saga'||caster!=null);
      if(['begins','3ds','revolt'].includes(s.edition)&&fromSpell&&name(u)==='jackalope'){
        t.unit=morph(u,s.edition==='revolt'?'greattusker':'humbaba');
        note(s,cards[u.id].name+' · '+cards[t.unit.id].name+'로 부활');
      }else vacate(t);
    }
    function returnToHand(s,t){
      const owner=s.players[t.owner];
      if(!hasHandSpace(owner)){if(s.edition==='revolt')destroy(s,t);else vacate(t);return;}
      owner.hand.push(t.unit.id);vacate(t);
    }
    function damageAmount(s,t,n){
      return immuneHP(t)?0:Math.min(t.unit.hp,Math.max(0,n-(idol(s,['dc','saga','3ds'].includes(s.edition)?'clayidol':'crayidol')?10:0)));
    }
    function damage(s,t,n,caster=s.turn,fromSpell=false){
      t.unit.hp-=damageAmount(s,t,n);
      if(t.unit.hp<=0)destroy(s,t,caster,fromSpell);
    }
    const spellHarm=(s,t,n)=>damage(s,t,n,s.turn,true);
    const spellDestroy=(s,t)=>destroy(s,t,s.turn,true);
    function shrinkHealth(s,t,loss){
      if(immuneHP(t))return;
      const u=t.unit;
      u.mhp=Math.max(0,max(u)-loss);u.hp=Math.min(u.hp,u.mhp);
      if(!u.hp)spellDestroy(s,t);
    }
    function morph(u,n){return {id:ids.get(n),hp:cards[ids.get(n)].hp};}
    function telekinesisExits(s,from){
      const source=s.tiles[from];
      return board(s).links[from].filter(at=>{
        const dest=s.tiles[at];
        return territoryType(dest.type)&&!allied(s,dest.owner,source.owner)&&canInvade(s,source.owner,dest.owner)&&
          dest.unit?.enchant!=='peace'&&(s.edition!=='begins'||canOccupy(cards[source.unit.id],dest));
      });
    }
    function targets(s,e){
      const i=s.turn;
      if(type[e]==='area')return [...new Set(s.tiles.map(t=>t.area))].map(a=>['comboArea',a]);
      if(type[e]==='player'){
        if(idol(s,'graniteidol')&&['pain','grace','wordofrecall','changeling','wizardeye','mindseeker','suppression','drainmagic','echo','dimensiondoor','squeeze'].includes(e))return [];
        if(e==='squeeze')return s.players.flatMap((q,n)=>q.hand.length?[['targetPlayer',n]]:[]);
        return s.players.flatMap((q,n)=>allied(s,i,n)&&(['pain','silence','despair','changeling','mindseeker','waste','drainmagic','echo'].includes(e)||s.edition==='saturn'&&e==='dimensiondoor')||e==='mindseeker'&&!(q.book?.length??q.bookCount)?[]:[['targetPlayer',n]]);
      }
      return s.tiles.flatMap((t,n)=>{
        if(!targetable(s,t,cards[ids.get(e)]?.catalog?.category))return [];
        if(['evilblast','shrink'].includes(e)&&!(s.edition==='saturn'&&e==='evilblast')&&allied(s,i,t.owner))return [];
        if(e==='growthbody'&&['ps1','saturn'].includes(s.edition)&&t.owner!==i)return [];
        if(e==='telekinesis'&&!telekinesisExits(s,n).length)return [];
        if(e==='exile'&&(!enchanted(t.unit)||cards[t.unit.id].catalog?.additionalCost))return [];
        if(['landtransfer','relief'].includes(e)&&t.owner!==i)return [];
        if(e==='relief'&&(s.reliefFrom===n||!s.tiles.some((v,j)=>j!==n&&v.owner===i&&targetable(s,v))))return [];
        return [['targetLand',n]];
      });
    }
    function apply(s,e,x){
      if(s.edition==='revolt'&&worlds[e]){
        s.world={effect:e,until:s.round+6};
        return 'roll';
      }
      const i=s.turn,p=s.players[i],t=s.tiles[x],u=t?.unit,q=s.players[x];
      const tiles=s.tiles.filter(v=>v.unit&&(type[e]!=='area'||v.area===x));
      if(type[e]==='land'){
        if(e==='telekinesis'){s.teleFrom=x;return 'teleMove';}
        if(e==='landtransfer'){p.cash+=value(s,t);vacate(t,true);if(!['3ds','ps1','saturn'].includes(s.edition))p.book.unshift(ids.get(e));}
        else if(e==='exile')returnToHand(s,t);
        else if(e==='relief'){
          if(s.reliefFrom==null){s.reliefFrom=x;return 'spellTarget';}
          const src=s.tiles[s.reliefFrom];[src.unit,t.unit]=[u,src.unit];clear(src.unit);clear(t.unit);delete s.reliefFrom;returnToBook(s,i,ids.get(e));
        }else if(e==='evilblast')spellHarm(s,t,30);
        else if(immuneHP(t)&&['shrink','growthbody','temperance'].includes(e)){
          if(e==='shrink'&&['saga','begins'].includes(s.edition))u.st=Math.max(0,strength(u)-10);
          return 'roll';
        }
        else if(e==='shrink'){
          if(['saga','begins'].includes(s.edition))u.st=Math.max(0,strength(u)-10);
          if(s.edition==='begins')u.hp=Math.max(0,u.hp-10);
          shrinkHealth(s,t,10);
        }
        else if(e==='growthbody'){
          const gain=['revolt','begins','3ds'].includes(s.edition)?Math.max(0,Math.min(10,100-max(u))):10;
          u.mhp=max(u)+gain;u.hp=s.edition==='begins'?Math.min(u.mhp,u.hp+10):u.hp+gain;
        }
        else if(e==='weakness')u.st=s.edition==='saturn'?Math.floor(strength(u)/2):0;
        else if(e==='fatbody'){
          u.st=Math.max(0,strength(u)-20);
          if(!immuneHP(t)){const increase=Math.max(0,Math.min(20,100-max(u)));u.mhp=max(u)+increase;u.hp+=increase;}
        }
        else if(e==='temperance'){u.mhp=30;u.hp=Math.min(30,u.hp);}
        else if(e==='mutation'){
          const begins=s.edition==='begins',locked=begins&&immuneHP(t);
          clear(u);
          if(!locked&&!immuneHP(t)){
            const next=Math.max(max(u),Math.min(['begins','saga','3ds'].includes(s.edition)?100:80,max(u)+20));
            if(!begins)u.hp+=next-max(u);
            u.mhp=next;
          }
          u.poisoned=true;
        }else{clear(u);u.enchant=e;u.caster=i;if(e==='barricade'||e==='quicksand')u.expires=s.round+(e==='barricade'?3:2);}
        if(['begins','3ds'].includes(s.edition)&&e==='camouflage')returnToBook(s,i,ids.get(e));
        if(['revolt','3ds'].includes(s.edition)&&['greed','vitality','disease'].includes(e)||
          s.edition==='3ds'&&['antielement','drought','fog','weakness'].includes(e)||s.edition==='revolt'&&e==='vortex'||
          s.edition==='begins'&&['antielement','disease','drought','fog','greed','vitality','weakness'].includes(e))draw(p,s);
      }else if(type[e]==='area'){
        for(const v of tiles){
          const a=v.unit;
          if(e==='refresh'&&!immuneHP(v))a.hp=max(a);
          if(e==='holyblight'&&hasElement(cards[a.id],-1))spellHarm(s,v,20);
          if(e==='cramp')a.st=Math.max(0,strength(a)-20);
          if(e==='reinforce')a.st=Math.max(strength(a),Math.min(s.edition==='saga'?100:80,strength(a)+10));
          if(e==='insectswarm'&&a.hp<max(a))spellHarm(s,v,20);
          if(e==='massphantasm'||e==='desertstorm'){clear(a);a.enchant=e==='massphantasm'?'phantasm':e;if(e==='desertstorm')a.expires=s.round+2;}
          if(e==='exorcism'&&enchanted(a)){
            clear(a);
            if(!immuneHP(v)){const gain=s.edition==='3ds'?Math.min(10,100-max(a)):10;a.mhp=max(a)+gain;a.hp+=gain;}
          }
          if(e==='sculpture'&&max(a)<=30)v.unit=morph(a,'statue');
        }
      }else if(type[e]==='player'){
        if(['holyword0','holyword3','holywordx','antimagic','waste','silence','haste','despair','slow'].includes(e))clearCepter(q);
        if(['holyword0','holyword3','holywordx'].includes(e)){q.word=e==='holywordx'?10:e==='holyword3'?3:0;delete q.status;}
        if(e==='squeeze'){s.spellTarget=x;return 'squeeze';}
        if(e==='suppression'){if(q.hand.some(id=>cards[id].kind==='spell')){s.spellTarget=x;return 'suppression';}return 'roll';}
        if(e==='antimagic')q.antiMagic=true;
        if(e==='waste')q.status=e;
        if(e==='wizardeye'){p.peek={seat:x,ids:q.book.slice(-6).reverse()};if(!['ps1','saturn'].includes(s.edition))p.hand.push(ids.get(s.edition==='dc'?'wizardseye':e));}
        if(e==='mindseeker'){
          if(['saga','revolt'].includes(s.edition))p.peek={seat:x,ids:q.book.slice(-6).reverse()};
          s.spellTarget=x;return 'mindseeker';
        }
        if(e==='changeling'){
          for(const watcher of s.players)if(watcher.peek?.seat===x)delete watcher.peek;
          const slots=q.book.map((_,i)=>i);
          const goblin=ids.get('goblin');
          if(s.edition==='ps2')q.recycleTemplate??=q.template.slice();
          const count=['ps1','saturn'].includes(s.edition)?3:2;
          for(let j=0;j<count&&slots.length;j++){
            const index=slots.splice(Math.floor(Math.random()*slots.length),1)[0];
            const prior=q.book[index];
            q.book[index]=goblin;
            if(prior!==goblin&&q.recycleTemplate){
              const copy=q.recycleTemplate.indexOf(prior);
              if(copy>=0)q.recycleTemplate[copy]=goblin;
            }
          }
        }
        if(e==='dimensiondoor'){
          const dest=s.tiles.flatMap((v,j)=>j!==q.pos&&territoryType(v.type)?[j]:[]);
          if(dest.length){q.pos=dest[Math.floor(Math.random()*dest.length)];q.previous=null;q.dir=0;if(x===i)s.spellArrival=true;}
          s.visited=[];s.remaining=0;s.die=0;return 'land';
        }
        if(e==='wordofrecall'){if(x===i&&q.pos!==0)s.spellArrival=true;q.pos=0;q.dir=0;q.previous=null;s.die=0;return 'land';}
        if(e==='grace')p.cash+=Math.floor(q.symbols.reduce((a,n,j)=>a+n*s.prices[j],0)*(s.edition==='dc'?.2:.15));
        if(e==='echo')p.cash=Math.floor(q.cash/2);
        if(e==='drainmagic'){const amount=Math.floor(Math.max(0,q.cash)*.3);q.cash-=amount;p.cash+=amount;}
        if(e==='pain')q.cash=Math.max(0,q.cash-100);
        if(['silence','haste','despair','slow'].includes(e)){
          q.status=e;
          if(s.edition==='ps2')q.enchantDeadline=(s.round+1)*s.players.length+s.turn;
          else if(['ps1','saturn'].includes(s.edition))q.enchantDeadline=turnTick(s)+(e==='silence'?2:3)*s.players.length;
          else if(s.edition==='revolt'&&e==='haste')q.hasteRolls=2;
          else if(s.edition==='begins'){
            if(e==='haste'||e==='slow')q.diceLimitRolls=2;
            else q.enchantDeadline=(s.round+1)*s.players.length+s.turn;
          }else q.statusUntil=s.round+2;
        }
      }else{
        if(e==='feast')for(const [j,player] of s.players.entries())player.cash+=50*s.tiles.filter(v=>v.owner===j).length;
        if(e==='earthshaker')for(const v of s.tiles){
          if(!blockedLevel(s,v)&&(s.edition!=='3ds'||v.unit&&max(v.unit)>=40))v.level=Math.max(1,v.level-1);
        }
        if(e==='shine'){if(!s.shineUntil)s.prices=s.prices.map(v=>Math.floor(v*1.5));s.shineUntil=s.round+2;}
        if(e==='goblinslair'){const v=s.tiles[p.pos];if(!v.unit&&territoryType(v.type))claim(v,i,morph(null,'goblin'));p.hand.push(ids.get(e));}
        if(e==='permission')p.flags=[...(board(s).checkpoints||board(s).forts)];
        if(e==='windofhope'){draw(p,s);draw(p,s);}
        if(e==='invisibility'){
          clearCepter(p);p.invisible=true;
          if(s.edition==='3ds')p.enchantDeadline=(s.round-1+6)*s.players.length+s.turn;
        }
        if(e==='dreamterrain'){
          clearCepter(p);p.dream=true;
          if(['revolt','begins','3ds'].includes(s.edition))p.enchantDeadline=(s.round-1+5)*s.players.length+s.turn;
        }
        if(e==='raisedead'){if(s.lastDestroyed!=null)p.hand.push(s.lastDestroyed);if(!['dc','ps1','saturn'].includes(s.edition))p.book.unshift(ids.get(e));}
        if(e==='aurora'||e==='pressure')s.prices=s.prices.map(n=>Math.max(1,Math.floor(n*(e==='aurora'?1.2:s.edition==='dc'?.8:.7))));
        for(const a of s.players){
          if(e==='gravity'){clearCepter(a);a.word=1;}
          if(e==='scourge'&&(a.word!=null||a.status||a.dream||a.invisible||s.edition==='3ds'&&(a.antiMagic||a.reverse||a.chooseDirection)))
            a.cash-=Math.floor(a.cash*(s.edition==='3ds'?.4:.3));
          if(e==='disbelief')a.cash=Math.max(0,a.cash-5*a.symbols.reduce((sum,n)=>sum+n,0));
          if(e==='chaospanic'){clearCepter(a);a.reverse=true;}
        }
        for(const v of tiles){
          if(takesAreaDamage(e,v,cards))spellHarm(s,v,20);
          if(e==='catastrophe')spellHarm(s,v,Math.ceil(max(v.unit)/2));
          if(e==='demonictrade'&&v.owner===i)v.unit=morph(v.unit,'goblin');
        }
        if(e==='demonictrade')p.cash+=100*s.tiles.filter(v=>name(v.unit)==='goblin').length;
      }
      return 'roll';
    }
    const territoryCosts={domovikha:70,spittingcobra:0,conjurer:80,goobaqueen:20,tetramorph:50,heatimp:50,windimp:50,witch:30,
      archbishop:50,astralqueen:60,clockworkowl:30,dancingdoll:70,domovoi:30,fanatic:60,sharazad:30,
      algasphere:30,banshee:60,bookworm:40,fate:40,hyde:50,barometz:0,healer:20,quakebeast:60,archer:30,holyllama:30};
    const dreamcastTerritory={domovikha:60,bookworm:30,fate:10};
    const sagaTerritory={shapeshifter:50,nil:100,hivequeen:20,peluda:100,assassin:80,cloudgizmo:20,sleipnir:60,dragonsegg:100,dragonewt:120,hardrockdragon:80,lightningdragon:80,aquahorn:30,mistwing:30,spriggan:80,armoreddragon:70,heraldspirit:50,swampspawn:50,venomouspore:100,swordprincess:100,
      possession:80,lordofbane:60,bonegolem:60,ahuizotl:80,nobleshaman:50,brancharmy:50,quicksilver:60,necromancer:30,deathscythe:50,fontaciel:50,gogma:200,warlock:60,clockworkowl:30,fay:60,tokebi:0,hypnosloth:40,lichenoid:40,rockshell:40,sakuya:80,creepingflame:30,fortress:30,helltic:60,hellpyron:30,burnacle:50,lamia:40,sylph:100,spudfolk:0,spinyagama:80,seismodon:120};
    const handheldTerritory={
      metalbug:80,sakuya:120,barometz:0,heatimp:50,archbishop:30,clockworkowl:30,dancingdoll:70,domovikha:80,domovoi:30,
      fanatic:50,sharazad:30,algasphere:60,banshee:60,bookworm:40,hyde:50,healer:10,spittingcobra:10,archer:20,holyllama:30,witch:30,
      fate:40,mystic:30,necromancer:30,conjurer:80,goobaqueen:20,sleipnir:60
    };
    const beginsTerritory={sakuya:120,fay:50,algasphere:60,healer:10,archbishop:30,domovikha:80,archer:20,
      burnacle:50,sanguivore:50,amabie:40,swampspawn:50,landurchin:40,beacontower:50};
    const selfAbilities=new Set(['astralqueen','dancingdoll','sharazad','algasphere','banshee','fate','necromancer','barometz','quakebeast']);
    function quicksilverForms(s){
      const units=s.tiles.flatMap(t=>t.unit?[t.unit]:[]);
      const highest=Math.max(0,...units.map(max));
      return units.filter(u=>max(u)===highest).map(u=>u.id);
    }
    const sagaDragons='armoreddragon volcanicdragon deepseadragon hardrockdragon lightningdragon'.split(' ');
    const sagaDragonTargets={armoreddragon:[-1],hardrockdragon:[0,3],lightningdragon:[1,2]};
    const sagaEvolution={dragonewt:'dragonlord',aquahorn:'mistwing',mistwing:'aquahorn',spriggan:'grendel',swordprincess:'armedprincess',brancharmy:'mudman',sylph:'garuda',spinyagama:'seismodon',seismodon:'brontides',deathscythe:'mummy'};
    const cepterAbilities=new Set(['heatimp','windimp','witch','bookworm','holyllama','clockworkowl','swampspawn']);
    const enchantAbilities=new Set(['domovikha','domovoi','spittingcobra','hyde','holyllama','clockworkowl','burnacle','swampspawn','landurchin']);
    function canUseAbility(s,t){return !!t.unit&&t.unit.enchant!=='paralysis'&&!idol(s,'ebonyidol');}
    function territoryMoveExits(s,from,adjacentOnly=false){
      const links=board(s).links,adjacent=links[from],src=s.tiles[from];
      if(adjacentOnly&&['thornfetter','magicshelter'].includes(src.unit.enchant))return [];
      const twoSteps=adjacent.flatMap(i=>links[i]);
      const exits=adjacentOnly?adjacent:[...new Set(s.edition==='saga'?twoSteps:[...adjacent,...twoSteps])];
      return exits.filter(i=>{
        const dst=s.tiles[i];
        return i!==from&&territoryType(dst.type)&&!allied(s,src.owner,dst.owner)&&dst.unit?.enchant!=='peace'&&
          (!adjacentOnly&&s.edition!=='saga'||canOccupy(cards[src.unit.id],dst));
      });
    }
    function territoryTargets(s,from,borrowed=false){
      const tile=s.tiles[from],n=name(tile.unit),cost=territoryCost(s,n);
      if(borrowed&&n==='goldentotem')return [['abilitySelf',from]];
      if(cost==null||(!borrowed&&(s.players[s.turn].cash<cost||!canUseAbility(s,tile))))return [];
      if(s.edition==='saga'){
        if(n==='quicksilver'){
          const forms=quicksilverForms(s);
          return forms.some(id=>id!==tile.unit.id)&&forms.every(id=>!cards[id].catalogOnly)?[['abilitySelf',from]]:[];
        }
        if(n==='shapeshifter')return standardFormChoices(tile.unit.id).length?[['abilitySelf',from]]:[];
        if(n==='nil'||n==='peluda')return [['abilitySelf',from]];
        if(n==='hivequeen')return hasHandSpace(s.players[s.turn])?[['abilitySelf',from]]:[];
        if(n==='cloudgizmo')return idol(s,'graniteidol')?[]:s.players.flatMap((q,j)=>q.hand.length&&q.status!=='barrier'?[['abilityPlayer',j]]:[]);
        if(n==='assassin')return s.tiles.flatMap((v,j)=>j!==from&&v.unit&&max(v.unit)-v.unit.hp>=20&&targetable(s,v)?[['abilityLand',j]]:[]);
        if(n==='sleipnir')return s.tiles.flatMap((v,j)=>v.owner===s.turn&&targetable(s,v)&&!isDefensive(v.unit)&&v.unit.enchant!=='thornfetter'&&territoryMoveExits(s,j).length?[['abilityLand',j]]:[]);
        if(n==='heraldspirit'||n==='nobleshaman'||n==='dragonsegg')return [['abilitySelf',from]];
        if(n==='lordofbane')return idol(s,'graniteidol')?[]:s.players.flatMap((q,j)=>!allied(s,j,s.turn)&&q.status!=='barrier'?[['abilityPlayer',j]]:[]);
        if(n==='swampspawn')return s.players.flatMap((q,j)=>q.status!=='barrier'?[['abilityPlayer',j]]:[]);
        if(n==='venomouspore')return s.tiles.flatMap((v,j)=>v.unit?[['abilityLand',j]]:[]);
        if(sagaDragonTargets[n]||n==='bonegolem'||n==='possession'||n==='ahuizotl')return s.tiles.flatMap((v,j)=>{
          if(!targetable(s,v))return [];
          const legal=sagaDragonTargets[n]?sagaDragonTargets[n].some(e=>hasElement(cards[v.unit.id],e)):
            n==='bonegolem'?name(v.unit)==='skeleton':
            n==='possession'?v.level===1&&!allied(s,s.turn,v.owner):v.owner===s.turn&&v.type!==1&&!idol(s,'jadeidol');
          return legal?[['abilityLand',j]]:[];
        });
        if(n==='creepingflame')return territoryMoveExits(s,from,true).length?[['abilitySelf',from]]:[];
        if(n==='fontaciel'||n==='rockshell'||n==='hellpyron'||n==='spudfolk'||Object.hasOwn(sagaEvolution,n))return [['abilitySelf',from]];
        if(n==='hypnosloth')return s.players.flatMap((q,j)=>q.status!=='barrier'?[['abilityPlayer',j]]:[]);
        if(n==='tokebi'||n==='sakuya')return s.tiles.flatMap((v,j)=>v.owner===s.turn&&targetable(s,v)&&
          (n==='tokebi'||v.type!==2&&!idol(s,'jadeidol'))?[['abilityLand',j]]:[]);
        if(n==='fay'||n==='lichenoid')return s.tiles.flatMap((v,j)=>targetable(s,v)&&
          (n==='fay'?strength(v.unit)<100:!immuneHP(v)&&max(v.unit)<100)?[['abilityLand',j]]:[]);
        if(n==='lamia')return s.tiles.flatMap((v,j)=>targetable(s,v,'senchant')?[['abilityLand',j]]:[]);
        if(n==='gogma')return s.tiles.flatMap((v,j)=>v.level===1&&targetable(s,v)&&!blockedLevel(s,v,false)?[['abilityLand',j]]:[]);
        if(n==='warlock')return s.players.flatMap((q,j)=>q.status!=='barrier'?[['abilityPlayer',j]]:[]);
      }
      if(s.edition==='begins'){
        if(n==='beacontower')return [['abilitySelf',from]];
        if(n==='sakuya')return idol(s,'jadeidol')?[]:s.tiles.flatMap((v,j)=>
          v.owner===s.turn&&v.type!==2&&!terrainLocked(s,v)&&targetable(s,v)?[['abilityLand',j]]:[]);
        if(n==='fay')return s.tiles.flatMap((v,j)=>targetable(s,v)&&strength(v.unit)<100?[['abilityLand',j]]:[]);
        if(n==='algasphere'&&(immuneHP(tile)||max(tile.unit)>=100))return [];
        if(n==='healer'||n==='sanguivore'||n==='amabie')return s.tiles.flatMap((v,j)=>targetable(s,v)&&!immuneHP(v)&&
          (n==='sanguivore'||(n==='healer'?v.unit.hp<max(v.unit):max(v.unit)<100))?[['abilityLand',j]]:[]);
      }
      if((s.edition==='3ds'||s.edition==='saga')&&n==='necromancer'&&s.lastDestroyed==null)return [];
      if(s.edition==='3ds'){
        if(n==='mystic')return s.tiles.flatMap((v,j)=>targetable(s,v)&&!immuneHP(v)&&max(v.unit)<100?[['abilityLand',j]]:[]);
        if(n==='sleipnir')return s.tiles.flatMap((v,j)=>v.owner===s.turn&&targetable(s,v)&&!cards[v.unit.id].stationary&&v.unit.enchant!=='thornfetter'&&territoryMoveExits(s,j).length?[['abilityLand',j]]:[]);
        if(n==='metalbug')return s.tiles.flatMap((v,j)=>j!==from&&targetable(s,v)&&v.unit.hp<max(v.unit)?[['abilityLand',j]]:[]);
        if(n==='sakuya')return s.tiles.flatMap((v,j)=>v.owner===s.turn&&v.unit&&territoryType(v.type)&&v.type!==2&&v.level<=3&&!blockedLevel(s,v)?[['abilityLand',j]]:[]);
      }
      if(s.edition==='dc'&&n==='fate')return idol(s,'graniteidol')?[]:s.players.flatMap((q,j)=>(q.book?.length??q.bookCount)&&q.status!=='barrier'?[['abilityPlayer',j]]:[]);
      if(selfAbilities.has(n))return [['abilitySelf',from]];
      if(cepterAbilities.has(n)){
        if(!enchantAbilities.has(n)&&idol(s,'graniteidol'))return [];
        return s.players.flatMap((q,j)=>q.status==='barrier'||!enchantAbilities.has(n)&&allied(s,j,s.turn)||n==='bookworm'&&!q.hand.length?[]:[['abilityPlayer',j]]);
      }
      return s.tiles.flatMap((v,j)=>{
        if(['conjurer','goobaqueen'].includes(n))return !v.unit&&territoryType(v.type)?[['abilityLand',j]]:[];
        if(!targetable(s,v,enchantAbilities.has(n)?'senchant':'sflash',n==='archbishop'))return [];
        if(n==='archer'&&s.edition!=='begins'&&allied(s,v.owner,s.turn))return [];
        if(n==='tetramorph'&&(allied(s,v.owner,s.turn)||hasElement(cards[v.unit.id],v.type)))return [];
        return [['abilityLand',j]];
      });
    }
    const territoryCost=(s,n)=>s.edition==='3ds'?handheldTerritory[n]:
      (s.edition==='begins'?beginsTerritory[n]:s.edition==='saga'?sagaTerritory[n]:s.edition==='dc'?dreamcastTerritory[n]:undefined)??territoryCosts[n];
    function territoryEffect(s,from,x,borrowed=false){
      const src=s.tiles[from],n=name(src.unit),p=s.players[s.turn],q=s.players[x],v=s.tiles[x];
      if(!borrowed)p.cash-=territoryCost(s,n);
      if(s.edition==='begins'){
        if(n==='goldentotem'){p.cash+=400;destroy(s,src);return;}
        if(n==='beacontower'){
          clearCepter(p);p.status='enlightenment';p.enchantDeadline=(s.round+1)*s.players.length+s.turn;
          return;
        }
        if(n==='sakuya'){v.type=2;return;}
        if(n==='fay'){v.unit.st=Math.min(100,strength(v.unit)+20);return;}
        if(n==='sanguivore'){shrinkHealth(s,v,10);return;}
        if(n==='amabie'){
          const gain=Math.min(10,100-max(v.unit));
          v.unit.mhp=max(v.unit)+gain;v.unit.hp+=gain;return;
        }
        if(n==='swampspawn'){clearCepter(q);q.status='slow';q.diceLimitRolls=2;return;}
        if(n==='burnacle'||n==='landurchin'){clear(v.unit);v.unit.enchant=n==='burnacle'?'fog':'immobilize';return;}
        if(n==='algasphere'){
          const gain=Math.min(20,100-max(src.unit));
          src.unit.mhp=max(src.unit)+gain;src.unit.hp+=gain;return;
        }
      }
      if(n==='necromancer'){p.hand.push(s.lastDestroyed);return;}
      if(s.edition==='3ds'){
        if(n==='metalbug'){destroy(s,v);destroy(s,src);return;}
        if(n==='sakuya'){v.type=2;return;}
        if(n==='mystic'){
          const old=max(v.unit),gain=Math.min(10,100-old);
          v.unit.mhp=old+gain;v.unit.hp+=gain;return;
        }
        if(n==='sleipnir'){s.teleFrom=x;s.territoryMove=true;return 'teleMove';}
      }
      if(s.edition==='saga'){
        if(n==='quicksilver'){
          const forms=quicksilverForms(s),id=forms[Math.floor(Math.random()*forms.length)];
          src.unit={id,hp:cards[id].hp};return;
        }
        if(n==='shapeshifter'){
          const pool=standardFormChoices(src.unit.id),id=pool[Math.floor(Math.random()*pool.length)];
          src.unit={id,hp:cards[id].hp};return;
        }
        if(n==='nil'){
          for(const t of s.tiles)if(t.unit)damage(s,t,Math.floor(max(t.unit)/2));
          if(src.unit)destroy(s,src);
          return;
        }
        if(n==='peluda'){
          for(const t of s.tiles)if(t.unit&&[-1,1,2,3].some(e=>hasElement(cards[t.unit.id],e)))damage(s,t,10);
          return;
        }
        if(n==='hivequeen'){p.hand.push(ids.get('hiveworker'));return;}
        if(n==='assassin'){destroy(s,v);returnToHand(s,src);return;}
        if(n==='cloudgizmo'){
          if(q.antiMagic){delete q.antiMagic;return;}
          s.spellTarget=x;s.cloudGizmo=true;return 'bookWorm';
        }
        if(n==='sleipnir'){s.teleFrom=x;s.territoryMove=true;return 'teleMove';}
        if(n==='heraldspirit'){
          clearCepter(p);p.status='enlightenment';p.enchantDeadline=(s.round+1)*s.players.length+s.turn;
          return;
        }
        if(n==='swampspawn'){
          if(q.antiMagic)delete q.antiMagic;else{clearCepter(q);q.word=0;}
          return;
        }
        if(n==='lordofbane'){
          if(q.antiMagic)delete q.antiMagic;else q.cash-=5*q.symbols.reduce((sum,count)=>sum+count,0);
          return;
        }
        if(n==='nobleshaman'){
          for(const t of s.tiles)if(t.unit){clear(t.unit);delete t.enchant;}
          return;
        }
        if(n==='venomouspore'){
          for(const t of s.tiles)if(t.area===v.area&&t.unit){clear(t.unit);t.unit.poisoned=true;}
          return;
        }
        if(sagaDragonTargets[n]){damage(s,v,30);return;}
        if(n==='dragonsegg'){src.unit=morph(src.unit,sagaDragons[Math.floor(Math.random()*sagaDragons.length)]);return;}
        if(n==='bonegolem'){v.unit=morph(v.unit,'bonegolem');return;}
        if(n==='possession'){v.owner=s.turn;destroy(s,src);return;}
        if(n==='ahuizotl'){v.type=1;return;}
        if(n==='creepingflame'){s.teleFrom=from;s.territoryMove='adjacent';return 'teleMove';}
        if(n==='fontaciel'){
          for(const t of s.tiles){
            if(t.owner!==s.turn||!t.unit||immuneHP(t))continue;
            const prior=max(t.unit),gain=Math.max(0,Math.min(5,100-prior));
            t.unit.mhp=prior+gain;t.unit.hp+=gain;
          }
          return;
        }
        if(n==='spudfolk'){
          const reward=20*s.tiles.filter(t=>t.unit&&hasElement(cards[t.unit.id],2)).length;
          p.cash+=reward;note(s,cards[src.unit.id].name+' · +'+reward+'G');return;
        }
        if(Object.hasOwn(sagaEvolution,n)){src.unit=morph(src.unit,sagaEvolution[n]);return;}
        if(n==='lamia'){v.unit.st=Math.max(0,strength(v.unit)-20);return;}
        if(n==='hellpyron'){
          const reward=50*(s.destroyedCount||0);
          p.cash+=reward;s.destroyedCount=0;
          note(s,cards[src.unit.id].name+' · +'+reward+'G');
          return;
        }
        if(n==='fortress'||n==='helltic'){damage(s,v,n==='fortress'?10:20);return;}
        if(n==='burnacle'){clear(v.unit);v.unit.enchant='fog';return;}
        if(n==='rockshell'){clear(src.unit);src.unit.enchant='peace';return;}
        if(n==='hypnosloth'){if(q.antiMagic)delete q.antiMagic;else{clearCepter(q);q.word=1;}return;}
        if(n==='tokebi'){p.cash+=value(s,v);vacate(v,true);return;}
        if(n==='sakuya'){v.type=2;return;}
        if(n==='fay'){v.unit.st=Math.min(100,strength(v.unit)+20);return;}
        if(n==='lichenoid'){const gain=Math.min(10,100-max(v.unit));v.unit.mhp=max(v.unit)+gain;v.unit.hp+=gain;return;}
        if(n==='gogma'){v.level=3;return;}
        if(n==='warlock'){
          if(q.antiMagic)delete q.antiMagic;
          else{clearCepter(q);q.antiMagic=true;}
          return;
        }
      }
      if((cepterAbilities.has(n)||s.edition==='dc'&&n==='fate')&&q.antiMagic){delete q.antiMagic;}
      else if(n==='archbishop')clear(v.unit);
      else if(n==='astralqueen'){for(const t of s.tiles)if(t.unit){clear(t.unit);t.unit.enchant='camouflage';}}
      else if(n==='clockworkowl'){if(s.edition==='saga')clearCepter(q);q.chooseDirection=true;}
      else if(n==='dancingdoll'){s.prices=s.prices.map(price=>Math.max(1,Math.floor(price*.8)));}
      else if(n==='domovoi'||n==='hyde'){clear(v.unit);v.unit.enchant=n==='domovoi'?'phantasm':'paralysis';}
      else if(n==='fanatic'){damage(s,v,20);if(src.unit)damage(s,src,s.edition==='3ds'?10:20);}
      else if(n==='sharazad'){for(const who of s.players)clearCepter(who);}
      else if(n==='algasphere'&&!immuneHP(src)){
        const handheld=s.edition==='3ds',gain=Math.max(0,Math.min(handheld?20:10,(handheld?100:80)-max(src.unit)));
        src.unit.mhp=max(src.unit)+gain;src.unit.hp+=gain;
      }
      else if(n==='banshee'){for(const t of s.tiles)if(t.unit)damage(s,t,Math.floor(max(t.unit)/4));}
      else if(n==='bookworm'){
        if(s.edition==='dc')q.hand.splice(Math.floor(Math.random()*q.hand.length),1);
        else{s.spellTarget=x;return 'bookWorm';}
      }
      else if(n==='fate'){
        if(s.edition==='dc'){
          p.peek={seat:x,ids:q.book.slice(-3).reverse(),source:'fate'};
          return 'fatePeek';
        }
        draw(p,s);
      }
      else if(n==='barometz')p.cash+=(p.lap+1)*30;
      else if(n==='healer'){if(!immuneHP(v))v.unit.hp=Math.min(max(v.unit),v.unit.hp+30);}
      else if(n==='quakebeast'){for(const j of board(s).links[from]){const t=s.tiles[j];if(!blockedLevel(s,t))t.level=Math.max(1,t.level-1);}destroy(s,src);}
      else if(n==='archer')damage(s,v,10);
      else if(n==='holyllama'){clearCepter(q);q.word=6;}
      else if(n==='windimp')q.cash-=Math.floor(q.cash/2);
      else if(n==='heatimp'){const j=q.symbols.indexOf(Math.max(...q.symbols));q.symbols[j]-=Math.floor(q.symbols[j]*(s.edition==='dc'?.3:.4));}
      else if(n==='witch'){const amount=Math.min(q.cash,q.hand.filter(id=>cards[id].kind!=='creature').length*(['3ds','begins'].includes(s.edition)?30:20));if(s.edition!=='dc')p.cash+=amount;q.cash-=amount;}
      else if(n==='domovikha'){clear(v.unit);v.unit.enchant='landprotection';}
      else if(n==='tetramorph')damage(s,v,20);
      else if(n==='spittingcobra'){clear(v.unit);v.unit.poisoned=true;}
      else if(n==='conjurer'||n==='goobaqueen')claim(v,s.turn,morph(null,n==='conjurer'?'baal':'gooba'));
      if(['conjurer','heatimp','windimp'].includes(n))destroy(s,src);
    }
    const arts={
      purgeCepters:{cost:30,label:'모든 셉터 인챈트 해제',self:true},
      damageEnchanted:{cost:100,label:'인챈트가 있는 모든 크리처에게 피해 20',self:true},
      copyForm:{cost:70,label:'자신을 고른 크리처와 같은 종류로 변신'},
      landToMulti:{cost:100,label:'고른 영지를 복합 속성으로 바꾸고 자신 파괴'},
      distantMove:{cost:50,label:'내 크리처에게 원거리 이동 부여',enchant:'spiritwalk',own:true,beneficial:true},
      toKelpie:{cost:60,label:'켈피로 진화',form:'kelpie',self:true},
      ownWaterShift:{cost:100,label:'자신의 영지를 수 속성으로 바꿈',self:true},
      shrinkBoth:{cost:50,label:'적 크리처의 HP와 최대 HP −10',shrink:10,subtractHP:true,enemy:true},
      replaceHand:{cost:20,label:'고른 셉터의 손패 한 장 교체',player:true},
      discardBookTop:{cost:50,label:'고른 셉터의 북 맨 위 카드 한 장 파괴',player:true},
      shortDice:{cost:50,label:'고른 셉터의 다음 주사위 합을 1~3으로 제한',player:true},
      carryCreature:{cost:60,label:'내 크리처를 한두 칸 이동',carry:true},
      leechCapture:{cost:80,label:'피로한 부상 크리처를 격파하고 해당 영지로 이동'},
      tradeStrength:{cost:0,label:'최대 HP의 두 배만큼 마력 획득 · 기본 ST와 최대 HP −10',self:true},
      useInstant:{cost:100,label:'내 손패의 단일 즉시 주문 효과 사용 · 카드는 유지',self:true},
      exchangeEnemyCreature:{cost:50,label:'적 손패 크리처와 레무레스를 교환',player:true,enemy:true},
      playerBarrier:{cost:50,label:'고른 셉터에게 안티 스펠 부여',player:true},
      toArmedPrincess:{cost:60,label:'아머드 프린세스로 진화',form:'armedprincess',self:true},
      toGaruda:{cost:60,label:'가루다로 진화',form:'garuda',self:true},
      toMudman:{cost:50,label:'머드맨으로 진화',form:'mudman',self:true},
      dispel:{cost:30,label:'크리처 저주 제거'},
      offering:{cost:0,label:'토템 파괴 · 200G'},
      draw:{cost:40,label:'카드 1장 뽑기'},
      heal:{cost:10,label:'HP 30 회복'},
      arrow:{cost:20,label:'적 크리처 HP −10',damage:10,enemy:true},
      lapGain:{cost:0,label:'완주한 주 수 × 30G'},
      dice6:{cost:50,label:'다음 주사위를 6으로 고정'},
      neutralBlast:{cost:80,label:'무속성 크리처 HP −30',damage:30,elements:[-1]},
      fireAirBlast:{cost:60,label:'화·풍 크리처 HP −20',damage:20,elements:[0,3]},
      waterEarthBlast:{cost:60,label:'수·지 크리처 HP −20',damage:20,elements:[1,2]},
      strength:{cost:50,label:'기본 ST +20 · 최대 100'},
      blind:{cost:50,label:'적 영지 통행료 절반',enchant:'fog',enemy:true},
      boost:{cost:40,label:'전투 ST·HP +20',enchant:'vitality',beneficial:true},
      weaken:{cost:40,label:'전투 ST·HP −20',enchant:'disease'},
      worldDispel:{cost:50,label:'전장 전체 저주 제거'},
      fatigue:{cost:50,label:'적 크리처에 피로 부여',setFatigue:true,enemy:true},
      recover:{cost:60,label:'내 크리처의 피로 제거',setFatigue:false,own:true,beneficial:true},
      protect:{cost:80,label:'내 크리처에 주문 대상 보호',enchant:'landprotection',own:true,beneficial:true},
      paralyze:{cost:50,label:'크리처를 마비',enchant:'paralysis'},
      peace:{cost:50,label:'자기 영지 침략 금지 · 통행료 0G',enchant:'peace',self:true,beneficial:true},
      disableTerrain:{cost:40,label:'적 크리처의 지형 효과 무효',enchant:'antielement',enemy:true},
      immobilize:{cost:30,label:'적 크리처의 영지 이동 금지',enchant:'thornfetter',enemy:true},
      camouflage:{cost:40,label:'내 크리처에 지형 효과',enchant:'camouflage',own:true,beneficial:true},
      loseStrength:{cost:30,label:'기본 ST −10',strength:-10},
      poison:{cost:30,label:'크리처에 독 부여'},
      earthShift:{cost:120,label:'내 영지를 지 속성으로 변경',own:true},
      stealSpellMagic:{cost:30,label:'적의 손패 주문 1장당 40G 탈취',player:true,enemy:true},
      shrinkSigil:{cost:50,label:'크리처의 최대 HP −10',shrink:10},
      drainSigil:{cost:20,label:'적의 보유 마력 10% 탈취',player:true,enemy:true},
      floatSigil:{cost:50,label:'셉터의 다음 주사위를 5로 고정',player:true,word:5},
      drawItem:{cost:50,label:'북에서 장비 한 장 뽑기'},
      toMistwing:{cost:30,label:'미스트윙으로 변신',form:'mistwing',self:true},
      toAquahorn:{cost:30,label:'아쿠아혼으로 변신',form:'aquahorn',self:true},
      toMummy:{cost:50,label:'머미로 변신',form:'mummy',self:true},
      toOldWillow:{cost:50,label:'올드 윌로우로 변신',form:'oldwillow',self:true},
      conjureBaal:{cost:80,label:'빈 영지에 바알 소환 후 자신 파괴',summon:'baal',consume:true},
      conjureGooba:{cost:20,label:'빈 영지에 구바 소환',summon:'gooba'},
      giveHiveWorker:{cost:20,label:'하이브 워커를 손패에 추가',grant:'hiveworker',self:true},
      buildStatues:{cost:80,label:'인접한 빈 영지에 스태추 소환',adjacent:'statue',self:true},
      stepMove:{cost:30,label:'한 칸 이동 또는 이동 침략',move:true},
      growMHP:{cost:30,label:'최대 HP +10 · 최대 100',grow:10},
      chooseDirection:{cost:40,label:'다음 이동 방향을 선택',player:true,chooseDirection:true},
      destructionReward:{cost:30,label:'파괴된 크리처 한 마리당 30G 획득 후 파괴 수 초기화',self:true},
      balanceStrength:{cost:60,label:'지도 전체 기본 ST 30 이하는 +20, 50 이상은 −20',self:true}
    };
    const grantedArts={sigiloffloat:'floatSigil',sigilofdrain:'drainSigil',sigilofshrink:'shrinkSigil'};
    const secretKey=(card,unit)=>card?.secretArt||grantedArts[unit?.enchant];
    const secretArt=(card,unit)=>arts[secretKey(card,unit)];
    const vacantLand=t=>!t.unit&&territoryType(t.type);
    const vacantNeighbors=(s,from)=>board(s).links[from].filter(at=>vacantLand(s.tiles[at]));
    function secretMoveExits(s,from){
      const src=s.tiles[from];
      if(!src?.unit||isDefensive(src.unit)||src.unit.enchant==='thornfetter')return [];
      return territoryMoveExits(s,from).filter(at=>canOccupy(cards[src.unit.id],s.tiles[at])&&canInvade(s,src.owner,s.tiles[at].owner));
    }
    function secretHandChoices(s){
      const rune=s.phase==='runeHand',hand=s.players[rune?s.turn:s.spellTarget].hand;
      return hand.flatMap((id,j)=>{
        const c=cards[id];
        return (rune?c.kind==='spell'&&c.category==='sflash'&&!c.catalogOnly:c.kind==='creature')?[[rune?'runeCard':'lemuresCard',j,id]]:[];
      });
    }
    function secretTargets(s,from,borrowed=false){
      const src=s.tiles[from];
      const key=secretKey(cards[src?.unit?.id],src?.unit),p=s.players[s.turn],art=arts[key];
      if(s.edition!=='revolt'||!art||activeWorld(s)==='naturalworld'||src.unit.enchant==='paralysis'||!borrowed&&(src.unit.fatigued||!allied(s,src.owner,s.turn)||p.cash<art.cost))return [];
      if(art.player)return activeWorld(s)==='mistyworld'?[]:s.players.flatMap((q,i)=>
        (!art.enemy||!allied(s,i,s.turn))&&q.status!=='barrier'&&(!art.chooseDirection||!q.chooseDirection)&&
        (key!=='replaceHand'||q.hand.length)&&(key!=='discardBookTop'||q.book.length)&&
        (key!=='exchangeEnemyCreature'||hasHandSpace(p)&&q.hand.some(id=>cards[id].kind==='creature'))?[['secretPlayer',i]]:[]);
      if(key==='useInstant')return secretHandChoices({...s,phase:'runeHand'}).length?[['secretSelf',from]]:[];
      if(key==='ownWaterShift')return src.type!==1&&activeWorld(s)!=='solidworld'?[['secretSelf',from]]:[];
      if(key==='drawItem')return p.book.some(id=>cards[id].kind==='item')?[['secretSelf',from]]:[];
      if(art.move)return territoryMoveExits(s,from,true).map(at=>['secretLand',at]);
      if(art.summon)return s.tiles.flatMap((t,at)=>vacantLand(t)?[['secretLand',at]]:[]);
      if(art.adjacent)return vacantNeighbors(s,from).length?[['secretSelf',from]]:[];
      if(art.form||art.grant)return [['secretSelf',from]];
      if(key==='worldDispel')return activeWorld(s)?[['secretSelf',from]]:[];
      if(['offering','draw','lapGain','dice6'].includes(key)||art.self&&(!art.enchant||src.unit.enchant!==art.enchant))return [['secretSelf',from]];
      if(art.self)return [];
      return s.tiles.flatMap((t,at)=>{
        if(!t.unit)return [];
        if(key==='dispel')return enchanted(t.unit)?[['secretLand',at]]:[];
        if(!targetable(s,t))return [];
        if(key==='heal'&&t.owner===s.turn&&!immuneHP(t)&&t.unit.hp<max(t.unit))return [['secretLand',at]];
        if(key==='strength'&&strength(t.unit)<100)return [['secretLand',at]];
        if(art.grow&&!immuneHP(t)&&max(t.unit)<100)return [['secretLand',at]];
        if(art.shrink&&!immuneHP(t)&&(!art.enemy||!allied(s,t.owner,s.turn)))return [['secretLand',at]];
        if(key==='copyForm'&&t.unit.id!==src.unit.id)return [['secretLand',at]];
        if(art.carry&&t.owner===s.turn&&secretMoveExits(s,at).length)return [['secretLand',at]];
        if(key==='leechCapture'&&at!==from&&t.unit.fatigued&&t.unit.hp<max(t.unit)&&canOccupy(cards[src.unit.id],t))return [['secretLand',at]];
        if(key==='landToMulti'&&t.type!=='복합'&&activeWorld(s)!=='solidworld'&&!terrainLocked(s,t,true))return [['secretLand',at]];
        if(art.enemy&&allied(s,t.owner,s.turn)||art.own&&t.owner!==s.turn)return [];
        if(key==='poison'&&!t.unit.poisoned)return [['secretLand',at]];
        if(key==='earthShift'&&t.type!==2&&activeWorld(s)!=='solidworld')return [['secretLand',at]];
        if(art.setFatigue!=null&&!!t.unit.fatigued!==art.setFatigue)return [['secretLand',at]];
        if(art.strength<0&&strength(t.unit)>0)return [['secretLand',at]];
        if(art.enchant&&t.unit.enchant!==art.enchant)return [['secretLand',at]];
        if(art.damage&&!immuneHP(t)&&
          (!art.elements||art.elements.includes(cards[t.unit.id].element)))return [['secretLand',at]];
        return [];
      });
    }
    function applySecret(s,from,at,borrowed=false){
      const p=s.players[s.turn],target=s.tiles[at],src=s.tiles[from];
      const card=cards[src.unit.id],key=secretKey(card,src.unit),art=arts[key];
      if(!borrowed)p.cash-=art.cost;
      if(art.player){
        const q=s.players[at];
        if(q.antiMagic){
          delete q.antiMagic;
          note(s,q.name+' · 안티 매직으로 비술 방어');
          return '안티 매직';
        }
        if(key==='replaceHand'){
          s.spellTarget=at;s.cloudGizmo='secret';return art.label;
        }
        if(key==='exchangeEnemyCreature'){
          s.spellTarget=at;s.lemuresFrom=from;s.phase='lemuresHand';return art.label;
        }
        if(key==='playerBarrier'){clearCepter(q);q.status='barrier';return art.label;}
        if(key==='shortDice'){clearCepter(q);q.status='slow';q.diceLimitRolls=1;return art.label;}
        if(key==='discardBookTop'){
          q.book.pop();
          for(const who of s.players)if(who.peek?.seat===at)delete who.peek;
          return art.label;
        }
        if(art.word||art.chooseDirection){
          clearCepter(q);
          if(art.word)q.word=art.word;else q.chooseDirection=true;
          note(s,q.name+' · '+art.label);
          return art.label;
        }
        const amount=key==='drainSigil'?Math.floor(Math.max(0,q.cash)*.1):
          40*q.hand.filter(id=>cards[id]?.kind==='spell').length;
        p.cash+=amount;q.cash-=amount;
        note(s,p.name+' · '+card.name+' 비술 · '+q.name+'에게서 '+amount+'G 탈취');
        return amount+'G 탈취';
      }
      if(key==='useInstant'){s.phase='runeHand';return art.label;}
      if(key==='purgeCepters')s.players.forEach(clearCepter);
      if(key==='damageEnchanted')for(const tile of s.tiles){
        if(enchanted(tile.unit))spellHarm(s,tile,20);
      }
      if(key==='copyForm'){
        const fatigued=src.unit.fatigued;
        const id=target.unit.id;
        src.unit={id,hp:cards[id].hp};
        if(fatigued)src.unit.fatigued=true;
      }
      if(key==='landToMulti'){target.type='복합';destroy(s,src);return art.label;}
      if(key==='ownWaterShift')src.type=1;
      if(art.carry){s.teleFrom=at;s.secretTravel=true;return art.label;}
      if(key==='leechCapture'){
        spellDestroy(s,target);
        if(!target.unit){claim(target,src.owner,src.unit);vacate(src);clear(target.unit);}
        return art.label;
      }
      if(key==='tradeStrength'){
        const unit=src.unit,amount=2*max(unit);
        p.cash+=amount;unit.st=Math.max(0,strength(unit)-10);
        shrinkHealth(s,src,10);
        return amount+'G 획득 · 기본 ST와 최대 HP −10';
      }
      if(art.summon){claim(target,s.turn,morph(null,art.summon));delete target.enchant;}
      if(art.consume)destroy(s,src);
      if(art.grant)p.hand.push(ids.get(art.grant));
      if(art.adjacent)for(const at of vacantNeighbors(s,from)){
        claim(s.tiles[at],s.turn,morph(null,art.adjacent));delete s.tiles[at].enchant;
      }
      if(key==='offering'){p.cash+=200;destroy(s,src);}
      if(key==='draw')draw(p,s);
      if(key==='drawItem'){
        const j=p.book.findLastIndex(id=>cards[id].kind==='item');
        p.hand.push(p.book.splice(j,1)[0]);
        for(const q of s.players)if(q.peek?.seat===s.turn)delete q.peek;
      }
      if(art.form){
        const fatigued=src.unit.fatigued;
        src.unit=morph(src.unit,art.form);
        if(fatigued)src.unit.fatigued=true;
      }
      if(key==='dispel')clear(target.unit);
      if(key==='heal')target.unit.hp=Math.min(max(target.unit),target.unit.hp+30);
      if(key==='lapGain')p.cash+=30*p.lap;
      if(key==='destructionReward'){
        const reward=30*(s.destroyedCount||0);
        p.cash+=reward;s.destroyedCount=0;
        note(s,p.name+' · '+card.name+' 비술 · '+reward+'G 획득');
        return reward+'G 획득';
      }
      if(key==='balanceStrength')for(const t of s.tiles){
        if(!t.unit)continue;
        const prior=strength(t.unit);
        if(prior<=30)t.unit.st=prior+20;
        if(prior>=50)t.unit.st=prior-20;
      }
      if(key==='dice6'){clearCepter(p);p.word=6;}
      if(key==='worldDispel')delete s.world;
      if(key==='poison'){clear(target.unit);target.unit.poisoned=true;}
      if(key==='earthShift')target.type=2;
      if(art.grow){
        const prior=max(target.unit),gain=Math.min(art.grow,100-prior);
        target.unit.mhp=prior+gain;target.unit.hp+=gain;
      }
      if(key==='strength')target.unit.st=Math.min(100,strength(target.unit)+20);
      if(art.setFatigue===true)target.unit.fatigued=true;
      if(art.setFatigue===false)delete target.unit.fatigued;
      if(art.strength<0)target.unit.st=Math.max(0,strength(target.unit)+art.strength);
      if(art.enchant){clear(target.unit);target.unit.enchant=art.enchant;target.unit.caster=s.turn;}
      if(art.shrink&&!immuneHP(target)){
        if(art.subtractHP)target.unit.hp=Math.max(0,target.unit.hp-art.shrink);
        shrinkHealth(s,target,art.shrink);
      }
      if(art.damage)damage(s,target,art.damage);
      note(s,p.name+' · '+card.name+' 비술 · '+art.label);
      return art.label;
    }
    function secretValue(s,from,at,borrowed=false){
      const source=s.tiles[from].unit,t=s.tiles[at],p=s.players[s.turn],card=cards[source.id];
      const art=secretKey(card,source),spec=arts[art];
      if(spec.player){
        const q=s.players[at];
        if(q.antiMagic)return -20;
        if(art==='replaceHand')return allied(s,at,s.turn)?q.hand.length>2?10:0:Math.max(0,...q.hand.map(id=>cards[id].cost*.2))-(borrowed?0:4);
        if(art==='playerBarrier')return allied(s,at,s.turn)?16:-20;
        if(art==='exchangeEnemyCreature')return s.tiles[from].level>1?0:(q.hand.some(id=>cards[id].kind==='creature'&&cards[id].cost>=75)?14:4);
        if(art==='discardBookTop')return allied(s,at,s.turn)?-60:Math.min(24,36/Math.max(1,q.book.length))-(borrowed?0:8);
        if(art==='shortDice')return allied(s,at,s.turn)?-12:q.word!=null?10:0;
        if(spec.word||spec.chooseDirection)return allied(s,at,s.turn)&&q.word==null?5:-20;
        const value=art==='drainSigil'?Math.floor(Math.max(0,q.cash)*.1)/5:
          q.hand.filter(id=>cards[id]?.kind==='spell').length*9;
        return value-(borrowed?0:spec.cost*.25+(card.vigorous?0:4));
      }
      const friendly=allied(s,s.turn,t.owner);
      let utility=0;
      if(art==='offering')utility=200-value(s,t)-(t.level-1)*35;
      if(art==='draw')utility=p.hand.length<5?35:4;
      if(art==='drawItem')utility=p.hand.filter(id=>cards[id]?.kind==='item').length<2?28:0;
      if(art==='leechCapture')utility=friendly?-20:(value(s,t)-value(s,s.tiles[from]))*.15+20+t.level*4;
      if(art==='tradeStrength')utility=max(source)*.3+(p.cash<120?20:0)-(t.level-1)*10-(max(source)<=10?30:0);
      if(spec.summon){
        const creature=cards[ids.get(spec.summon)];
        utility=20+(matchesTerrain(creature,t.type)?12:0)+creature.hp*.3-(spec.consume?value(s,s.tiles[from])/6:0);
      }
      if(spec.grant)utility=p.hand.length<6?14:0;
      if(art==='purgeCepters')utility=s.players.reduce((sum,q)=>sum+(q.status?10:0),0);
      if(art==='damageEnchanted')utility=s.tiles.reduce((sum,t)=>sum+(enchanted(t.unit)?(allied(s,t.owner,s.turn)?-1:1)*damageAmount(s,t,20):0),0);
      if(art==='copyForm')utility=(cards[t.unit.id].hp+strength(t.unit)-card.hp-strength(source))/2;
      if(art==='landToMulti')utility=!friendly?value(s,t)*.16-value(s,s.tiles[from])*.08:-20;
      if(art==='ownWaterShift')utility=(1+s.tiles.filter(tile=>tile.owner===t.owner&&tile.area===t.area&&tile.type===1).length)*t.level*12;
      if(spec.grow)utility=(friendly?1:-1)*(12+t.level*4);
      if(spec.shrink)utility=(friendly?-1:1)*(max(t.unit)<=spec.shrink?47+t.level*10:15+t.level*2);
      if(spec.adjacent)utility=vacantNeighbors(s,from).length*22;
      if(spec.form){
        const enemyColors=s.tiles.filter(v=>v.unit&&!allied(s,v.owner,s.turn)).map(v=>cards[v.unit.id].element);
        const count=(colors=[])=>enemyColors.filter(e=>colors.includes(e)).length;
        const next=cards[ids.get(spec.form)];
        utility=6*(count(next.neutralizes)-count(card.neutralizes))+(next.hp-source.hp)/2;
      }
      if(art==='dispel')utility=(friendly?1:-1)*(['peace','landprotection','regeneration','soulhunt','abilityplus'].includes(t.unit.enchant)?-16:14);
      if(art==='heal')utility=Math.min(30,max(t.unit)-t.unit.hp)+(t.level-1)*4;
      if(art==='lapGain')utility=p.lap*30;
      if(art==='destructionReward')utility=15*(s.destroyedCount||0)-spec.cost*.75;
      if(art==='balanceStrength')utility=s.tiles.reduce((sum,v)=>{
        if(!v.unit)return sum;
        const prior=strength(v.unit),change=prior<=30?20:prior>=50?-20:0;
        return sum+change*(allied(s,s.turn,v.owner)?1:-1)*(.5+v.level*.1);
      },0);
      if(art==='dice6')utility=p.word==null?13:-10;
      if(art==='worldDispel')utility=Object.hasOwn(worlds,activeWorld(s))?(s.world.until-s.round)*4:0;
      if(art==='strength')utility=(friendly?1:-1)*Math.min(20,100-strength(t.unit));
      if(spec.enchant)utility=(friendly===!!spec.beneficial?1:-1)*(15+(t.level-1)*8);
      if(art==='peace')utility=t.level>=3?-15:8;
      if(art==='poison')utility=(friendly?-1:1)*(16+t.level*6);
      if(art==='immobilize'&&isDefensive(t.unit))utility=0;
      if(art==='earthShift'){
        const earth=s.tiles.filter(v=>v.owner===s.turn&&v.type===2&&v.area===t.area).length;
        const current=s.tiles.filter(v=>v.owner===s.turn&&v.type===t.type&&v.area===t.area).length;
        utility=(earth-current+1)*t.level*12+(hasElement(cards[t.unit.id],2)?t.level*18:0);
      }
      if(spec.setFatigue!=null)utility=18+t.level*3;
      if(spec.strength<0)utility=(friendly?-1:1)*Math.min(-spec.strength,strength(t.unit));
      if(spec.damage)utility=(friendly?-1:1)*(t.unit.hp<=spec.damage?50+(t.level-1)*10:spec.damage);
      return utility-(borrowed?0:spec.cost*.25+(card.vigorous?0:4));
    }
    function clearCepter(q){
      for(const field of ['word','status','statusUntil','enchantDeadline','antiMagic','reverse','dream','invisible','chooseDirection','hasteRolls','diceLimitRolls','shrineTurn','sagaClemency','sagaService','sagaFeast'])delete q[field];
    }
    return {targets,targetable,apply,max,strength,name,destroy,returnToHand,death,harm:damage,spellHarm,spellDestroy,damageAmount,immuneHP,shrinkHealth,isDefensive,idol,territoryCosts,territoryCost,levelLocked:landLevelLocked,
      blockedLevel,terrainLocked,clearCepter,telekinesisExits,quicksilverForms,standardFormChoices,canUseAbility,territoryTargets,territoryEffect,territoryMoveExits,secretArt,secretTargets,secretMoveExits,secretHandChoices,applySecret,secretValue};
  }
  const recipes=[
    [["antimagic"],["goblinslair"]],
    [["boggart","gnome"],["barricade"]],
    [["oldwillow","kelpie"],["barricade"]],
    [["oldwillow","kelpie"],["holyword1"]],
    [["boggart","gnome"],["greed"]],
    [["cornfolk"],["soulhunt"]],
    [["dryad"],["landprotection"]],
    [["gascloud"],["regeneration"]],
    [["gascloud"],["vitality"]],
    [["goldentotem"],["soulhunt"]],
    [["kelpie"],["peace"]],
    [["manes"],["greed","vitality"]],
    [["mermecoleo"],["landprotection"]],
    [["oldwillow","kelpie"],["greed"]],
    [["oldwillow","kelpie"],["mine"]],
    [["oldwillow","kelpie"],["vortex"]],
    [["sage"],["landprotection"]],
    [["seabonze"],["greed"]],
    [["sphinx"],["disease"]],
    [["spittingcobra"],["exile"]],
    [["giantrat","dragonfly","ninja","sanctumguard","silveridol","baal","chimera","valkyria","lilith","lizardman","vodyanoi","darkelf","gargoyle","vampire","carbunfly","centaur","elf","harpy","hurricane","mastermonk","nightfiend","pegasus","roadrunner","wyvern"],["clawoftheghoul"]],
    [["skeleton","hydra","ghoul","greenmold","healer","troll","paladin"],["spikeshield"]],
    [["bandit"],["executor"]],
    [["bloodypudding"],["behemoth"]],
    [["caitsith"],["buckler"]],
    [["centaur"],["stormcauser"]],
    [["cerberus"],["rathunter"]],
    [["cornfolk"],["goldengoose"]],
    [["deathgaze"],["death"]],
    [["decoy","sulfurousballoon","drool","nightmare"],["dynamite"]],
    [["decoy"],["wateramulet"]],
    [["drool"],["blackorb","gremlinamulet"]],
    [["drool"],["wateramulet"]],
    [["drool"],["watershield"]],
    [["gascloud"],["fireamulet"]],
    [["gascloud"],["ringofthevampire"]],
    [["gascloud"],["livingshield"]],
    [["gouda"],["banditsglove"]],
    [["gremlin"],["terrair"]],
    [["hurricane"],["changingsalve"]],
    [["leprechaun"],["changingsalve"]],
    [["leprechaun"],["dynamite"]],
    [["leshy"],["silverplow"]],
    [["lunatichare"],["ringofthesuccubus"]],
    [["mandrake"],["phoenixamulet"]],
    [["migoal"],["dragonhelm"]],
    [["mujina"],["mujinamask"]],
    [["mummy"],["goldengoose"]],
    [["nike"],["hourglass"]],
    [["phoenix"],["dynamite"]],
    [["remora"],["belloflaw"]],
    [["sonascetic"],["decoy"]],
    [["spectre"],["stormcauser"]],
    [["sprite"],["gemoflife"]],
    [["succubus"],["lunastone"]],
    [["sulfurousballoon"],["necroscarab"]],
    [["undine"],["terrair"]],
    [["wraith"],["phoenixamulet"]],
    [["zombie"],["necroscarab"]],
    [["pan","bandit","berserker","cleric","littlegray","samurai","werewolf","wraith","barrowwight","willothewisp","amazon","medusa","nymph","vodyanoi","yeti","angostura","basilisk","cockatrice","ghoul","hugespider","hunbaba","vampire","dhampir","hornet","igneousfatui","nike","sphinx","succubus"],["silveridol"]],
    [["borgess"],["gascloud"],["neutralamulet"]],
    [["tetramorph"],["virus"]],
    [["tempest","catastrophe","punisher","tetramorph"],["insectswarm"]],
    [["massphantasm","desertstorm","plague"],["exorcism"]],
    [["dynamite","mandrake","gemoflife"],["goblinslair"]],
    [["windofhope"],["peri"]],
    [["antielement"],["nightfiend"]],
    [["aurora"],["grace"]],
    [["brassidol"],["despair"]],
    [["brassidol"],["exile"]],
    [["catastrophe"],["catastrophe"]],
    [["catastrophe"],["tempest"],["insectswarm"]],
    [["conjurer"],["raisedead"]],
    [["demonictrade"],["demonictrade"]],
    [["desertstorm"],["punisher"]],
    [["dreamterrain"],["fog"]],
    [["goblinslair"],["demonictrade"]],
    [["goldentotem"],["raisedead"]],
    [["goobaqueen"],["landtransfer"]],
    [["graniteidol"],["disbelief"]],
    [["gravity"],["scourge"]],
    [["haste"],["fly"]],
    [["heatimp","windimp"],["raisedead"]],
    [["leshy"],["telekinesis"],["silverplow"]],
    [["lung"],["pressure"]],
    [["marbleidol"],["changeling"]],
    [["massphantasm"],["invisibility"]],
    [["mutation"],["exorcism"]],
    [["mutation"],["vitality"]],
    [["permission"],["chaospanic"]],
    [["powdereater"],["demonictrade"]],
    [["powdereater"],["relief"]],
    [["shine"],["grace"]],
    [["waste"],["wordofrecall"]],
    [["wizardeye"],["despair"]],
    [["wizardeye"],["mindseeker"]],
    [["boggart","gnome"],["holyword0"]],
    [["cramp"],["grendel"]],
    [["disease"],["lunatichare"]],
    [["oldwillow"],["kelpie"],["relief"]],
    [["pain"],["banditsglove"]],
    [["pain"],["witch"]],
    [["reinforce"],["decoy"]],
    [["senility"],["powdereater"]],
    [["silence"],["oldwillow","kelpie","quicksand"]],
    [["sphinx"],["disease"]],
    [["temperance"],["sculpture"]],
    [["weakness"],["lunatichare"]]
  ];
  function matches(groups,names){
    if(!groups.length)return true;
    const [first,...rest]=groups;
    return names.some((n,j)=>first.includes(n)&&matches(rest,names.filter((_,k)=>j!==k)));
  }
  function planner(s,seat,cards,fx,deckGroups){
    const p=s.players[seat],names=p.hand.map(id=>key(cards[id])),tiles=s.tiles.filter(t=>t.unit);
    const friend=j=>allied(s,seat,j),friendly=tiles.filter(t=>friend(t.owner));
    const available=names.concat(friendly.map(t=>fx.name(t.unit)),friendly.map(t=>t.unit.enchant));
    const pair=(a,b)=>deckGroups.some(g=>g.some(row=>row.includes(a))&&g.some(row=>row.includes(b)&&!row.includes(a)));
    const ready=n=>deckGroups.some(g=>g.some(row=>row.includes(n))&&matches(g,available));
    const hostile=new Set('bulimia disease weakness senility antielement evilblast shrink slow exile temperance silence despair waste pain wizardeye mindseeker changeling'.split(' '));
    const advantage=t=>friend(t.owner)?1:-1;
    function scoreTarget(e,x){
      if(type[e]==='area'){
        return tiles.filter(t=>t.area===x).reduce((v,t)=>{
          const u=t.unit,amount=e==='refresh'?Math.min(15,fx.max(u)-u.hp):e==='holyblight'?(hasElement(cards[u.id],-1)?-12:0):e==='insectswarm'?(u.hp<fx.max(u)?(u.hp<=20?-18:-7):0):e==='exorcism'?(enchanted(u)?10:0):
            e==='sculpture'?(fx.max(u)<=30?-9:0):e==='cramp'?-6:e==='reinforce'?6:e==='massphantasm'?4:e==='desertstorm'?-3:0;
          return v+advantage(t)*amount;
        },0);
      }
      if(type[e]==='player'){
        const q=s.players[x];
        if(e==='drainmagic')return q.antiMagic?-10:(Math.floor(q.cash*.3)-80)/6;
        if(e==='antimagic'&&s.edition==='begins')return friend(x)&&!q.antiMagic&&!q.status?6:-12;
        if(s.edition==='begins'&&['haste','slow','silence'].includes(e)){
          if(q.antiMagic||q.status===e)return -12;
          if(e==='haste')return friend(x)&&!q.status?(x===seat?10:5):-12;
          return friend(x)?-12:e==='silence'?4+q.hand.length*2:6;
        }
        if(e==='squeeze')return q.antiMagic?-20:friend(x)?12-Math.min(...q.hand.map(id=>cards[id].cost))/10:Math.max(...q.hand.map(id=>cards[id].cost))/10-12;
        if(e==='suppression')return friend(x)?-20:5;
        if(e==='holyword0'){const tile=s.tiles[q.pos];return !friend(x)&&friend(tile.owner)?25+tile.level*5:-5;}
        if(e==='grace')return q.symbols.reduce((v,n,j)=>v+n*s.prices[j],0)*.15/5;
        if(e==='wordofrecall')return q.status==='waste'&&!friend(x)?20:x===seat&&q.flags.length?5:1;
        if(e==='mindseeker'||e==='despair')return !friend(x)?(p.peek?.seat===x?13:6): -10;
        return (hostile.has(e)?!friend(x):friend(x))?8:-12;
      }
      const t=s.tiles[x],n=fx.name(t.unit);
      if(e==='magicshelter')return friend(t.owner)&&t.unit.enchant!==e?3+t.level*2+(fx.isDefensive(t.unit)?4:0):-12;
      if(e==='energyfield'){
        if(t.unit.enchant===e)return -20;
        const threat=s.players.some((q,i)=>!allied(s,t.owner,i)&&q.pos===x);
        return friend(t.owner)?threat&&t.level>=3&&p.cash>=160?9+t.level:0:
          !threat&&s.players[t.owner].cash<160?7:-8;
      }
      if(e==='evilblast')return (t.unit.hp<=30?20*t.level:3)-Number(t.unit.enchant==='phantasm')*100;
      if(e==='camouflage')return friend(t.owner)&&t.unit.enchant!==e&&typeof t.type==='number'&&!hasElement(cards[t.unit.id],t.type)?6+t.level*2:-10;
      if(e==='drought')return !friend(t.owner)&&t.level<5&&!levelLocked(t)?12-t.level:-10;
      if(e==='relief'){
        const other=s.tiles[s.reliefFrom];if(!other)return friendly.some(v=>v!==t&&pair(n,fx.name(v.unit)))?12:friendly.length>=2?1:-12;
        return pair(n,fx.name(other.unit))?15:0;
      }
      if(e==='landtransfer')return t.owner===seat&&(n==='gooba'||p.cash<75)?10:-8;
      if(['disease','antielement','senility','weakness'].includes(e)&&!friend(t.owner)){const attacker=names.some(card=>pair(e,card))||friendly.some(v=>pair(e,fx.name(v.unit)));return 5+(attacker?10:0)+(p.pos===x?2:0)+t.level;}
      if(e==='telekinesis')return n==='leshy'&&t.owner===seat?12:1;
      const beneficial=!hostile.has(e)&&e!=='fog',sign=beneficial?advantage(t):-advantage(t);
      if(t.unit.enchant===e)return -8;
      const tactical=pair(e,n)?12:0;
      return sign*(6+Math.min(t.level,4)+tactical)+(e==='temperance'&&fx.max(t.unit)<=30?-12:0);
    }
    function cast(e){
      if(worlds[e]){
        if(activeWorld(s)===e&&s.world.until-s.round>2)return -10;
        if(e==='darkworld')return tiles.reduce((score,t)=>score+(enchanted(t.unit)?advantage(t)*(2+t.level):0),0);
        if(e==='mistyworld')return s.players.reduce((score,q,i)=>score+(friend(i)?1:-1)*(q.cash>=1000?12:0),0);
        if(e==='naturalworld')return tiles.reduce((score,t)=>score+(cards[t.unit.id].secretArt||cards[t.unit.id].regenerate||cards[t.unit.id].evoLegacy? -advantage(t)*8:0),0);
        if(e==='mercifulworld')return s.players.some((q,i)=>!friend(i)&&q.cash>p.cash)?9:0;
        if(e==='mirrorworld')return tiles.reduce((score,t)=>score+(tiles.some(v=>v!==t&&v.unit.id===t.unit.id)?-advantage(t)*6:0),0);
        if(e==='solidworld')return friendly.reduce((score,t)=>score+Math.max(0,t.level-2)*5,0);
        if(e==='brightworld'){
          const reserved=p.hand.map(id=>cards[id]).filter(c=>c.kind==='creature'&&c.catalog?.additionalCost&&c.cost+70<=p.cash);
          return reserved.length*16-4;
        }
        if(e==='jointworld')return tiles.reduce((score,t)=>score+(typeof t.type==='number'&&tiles.some(v=>t!==v&&t.area===v.area&&allied(s,v.owner,t.owner)&&typeof v.type==='number'&&Math.abs(v.type-t.type)===2)?advantage(t)*9:0),0);
        return s.players.reduce((score,q,i)=>score+(friend(i)?-1:1)*q.hand.reduce((tax,id)=>tax+(cards[id].catalog?.rarity==='S'?1:['R','E'].includes(cards[id].catalog?.rarity)?2:0),0),0);
      }
      if(type[e]!=='global'){
        const opts=fx.targets(s,e);return opts.length?Math.max(...opts.map(a=>scoreTarget(e,a[1]))):-30;
      }
      if(damageSpells.has(e)){
        return tiles.reduce((sum,t)=>{
          const affected=e==='catastrophe'?t.unit.enchant!=='phantasm':takesAreaDamage(e,t,cards);
          const damage=e==='catastrophe'?Math.ceil(fx.max(t.unit)/2):20;
          return affected?sum-advantage(t)*(t.unit.hp<=damage?12+t.level*3:5):sum;
        },0);
      }
      if(e==='feast')return tiles.reduce((v,t)=>v+advantage(t)*5,0);
      if(e==='earthshaker')return tiles.reduce((net,t)=>net-(t.level>1&&!levelLocked(t)?advantage(t)*(t.base||80)*2**(t.level-2):0),-300)/10;
      if(e==='raisedead')return s.lastDestroyed==null?-10:10;
      if(e==='permission')return p.flags.length?2:12;
      if(e==='goblinslair'){const t=s.tiles[p.pos];return !t.unit&&territoryType(t.type)?20:-10;}
      if(e==='demonictrade')return friendly.length?friendly.reduce((v,t)=>v+(['goblin','powdereater','gooba'].includes(fx.name(t.unit))?12:2),0):-10;
      if(e==='gravity')return names.includes('scourge')?12:2;
      if(e==='scourge')return s.players.reduce((v,q,i)=>{
        const affected=q.status||q.word!=null||q.dream||q.invisible||s.edition==='3ds'&&(q.antiMagic||q.reverse||q.chooseDirection);
        return v+(friend(i)?-1:1)*(affected?q.cash*(s.edition==='3ds'?.047:.035):0);
      },0);
      if(['aurora','shine','pressure','disbelief'].includes(e)){
        const own=p.symbols.reduce((a,b)=>a+b,0),op=Math.max(...s.players.filter(q=>q!==p).map(q=>q.symbols.reduce((a,b)=>a+b,0)));
        return (['pressure','disbelief'].includes(e)?op-own:own-op)+(names.includes('grace')&&Math.max(own,op)>0?8:0);
      }
      if(e==='invisibility')return !p.invisible&&friendly.length?6:-5;
      if(e==='windofhope')return p.hand.length<5?10:1;
      if(e==='dreamterrain'){
        if(p.dream)return -5;
        if(s.edition==='begins')return Math.min(12,s.tiles.reduce((score,t)=>score+(t.unit&&t.owner!==seat?t.level/2:0),0));
        return 4;
      }
      return ready(e)?7:2;
    }
    function sequence(n){
      // Consider successive spell turns only while the second spell has a useful target.
      if(cast(n)<=0)return 0;
      const sequences=[['catastrophe','catastrophe'],['catastrophe','tempest','insectswarm'],
        ['massphantasm','exorcism'],['plague','exorcism'],['gravity','scourge'],
        ['desertstorm','punisher'],['mutation','exorcism'],['mutation','vitality'],
        ['temperance','sculpture'],['haste','fly'],['demonictrade','demonictrade'],
        ['goblinslair','demonictrade'],['aurora','grace'],['shine','grace'],
        ['waste','wordofrecall'],['wizardeye','despair'],['wizardeye','mindseeker'],
        ['antimagic','goblinslair'],['permission','chaospanic'],['massphantasm','invisibility']];
      let bonus=0;
      for(const path of sequences){
        for(let j=1;j<path.length;j++){
          if(path[j]===n&&p.lastCast?.name===path[j-1]&&p.lastCast.round>=s.round-1)bonus=Math.max(bonus,18);
          if(path[j-1]===n&&names.includes(path[j])&&pair(n,path[j]))bonus=Math.max(bonus,10);
        }
      }
      return bonus;
    }
    // Reserve a unique piece of a long recipe even before the last piece arrives.
    function reserve(n){
      const remaining=available.slice(),at=remaining.indexOf(n);
      if(at<0)return 0;
      remaining.splice(at,1);
      let keep=0;
      for(const g of deckGroups){
        if(!g.some(row=>row.includes(n)))continue;
        keep=Math.max(keep,8);
        if(matches(g,remaining))continue;
        if(matches(g,available))return g.length>=3?34:25;
        if(g.length>=3&&g.some((_,i)=>{
          const partial=g.filter((_,j)=>i!==j);
          return matches(partial,available)&&!matches(partial,remaining);
        }))keep=Math.max(keep,18);
      }
      return keep;
    }
    return {pair,ready,reserve,scoreTarget,cast,sequence};
  }
  function beginsCombos(cards,canEquip){
    const usable=cards.filter(c=>!c.unlisted&&!c.catalogOnly&&!c.generatedOnly),byName=new Map(usable.map(card=>[key(card),card]));
    const compatible=(check,item)=>usable.filter(c=>c.kind==='creature'&&check(c)&&canEquip(c,byName.get(item))).map(key);
    return [
      {groups:[compatible(c=>c.first&&key(c)!=='nike','bindingwhip'),['bindingwhip']],hint:'선제 공격이 통하면 상대가 마비되어 반격할 수 없습니다.'},
      {groups:[compatible(c=>c.regenerate||key(c)==='hydra','spikedshield'),['spikedshield']],hint:'일반 공격 피해의 절반을 돌려주고, 재생이 발동하는 전투에서 생존하면 HP를 회복합니다.'},
      {groups:[compatible(c=>c.neutralizeScroll,'gaseousform'),['gaseousform','countershield']],hint:'크리처가 두루마리를 막고 장비가 일반 공격을 막습니다. 카운터 실드는 방어구를 쓸 수 있는 크리처에만 장착합니다.'},
      {groups:[['bandit'],['executor']],hint:'지원으로 공격력을 90까지 올립니다. 명중하면 피해량의 두 배를 빼앗고 상대 마력이 모자라면 부채가 생깁니다.'},
      {groups:[['bandit'],['tonfa']],hint:'상대가 첫 타를 버티면 두 번째 타격으로도 마력을 빼앗을 수 있습니다.'},
      {groups:[['caitsith'],['buckler']],hint:'기본 ST 40 이상인 일반 공격은 캣 시스가, ST 30 이하인 일반 공격은 버클러가 막습니다.'},
      {groups:[['centaur'],['stormcauser']],hint:'선제로 강하게 공격합니다. 켄타우로스가 생존하면 사용한 장비가 북으로 돌아갑니다.'},
      {groups:[['cockatrice','medusa'],['batteringram']],hint:'일반 공격으로 상대를 방어형으로 바꾸고, 같은 타격의 공성추 효과로 즉사시킵니다.'},
      {groups:[['decoy'],['holygrail','smoketorch']],hint:'디코이는 일반 공격을 반사합니다. 홀리 그레일 또는 스모크 토치로 두루마리에도 대비할 수 있습니다.'},
      {groups:[['gelatinouswall'],['diamondarmor']],hint:'HP를 60 올려 큰 타격을 버팁니다. 전투에서 생존하면 받은 피해 1당 5G를 얻습니다.'}
    ];
  }
  function sagaCombos(cards,canEquip){
    const usable=cards.filter(c=>!c.unlisted&&!c.catalogOnly&&!c.generatedOnly),byName=new Map(usable.map(c=>[key(c),c]));
    const group=(predicate,item)=>usable.filter(c=>c.kind==='creature'&&predicate(c)&&canEquip(c,byName.get(item))).map(key);
    return [
      {groups:[group(c=>c.first&&key(c)!=='nike','livingclaw'),['livingclaw']],hint:'장비 크리처의 마비 효과를 선제 공격에 붙입니다. 명중하면 상대가 반격할 수 없습니다.'},
      {groups:[group(c=>c.elements?.length===2,'prismaticwand'),['prismaticwand']],hint:'상대와 속성 조합이 다르면 이중 속성 크리처가 전투 ST와 HP를 각각 40 얻습니다.'},
      {groups:[group(c=>c.elements?.length===2,'magmaarmor'),['magmaarmor']],hint:'지도에 배치된 화 크리처마다 ST, 지 크리처마다 HP를 10 얻습니다. 화·지 크리처는 양쪽에 더해집니다.'},
      {groups:[group(c=>c.elements?.length===2,'stormarmor'),['stormarmor']],hint:'지도에 배치된 풍 크리처마다 ST, 수 크리처마다 HP를 10 얻습니다. 수·풍 크리처는 양쪽에 더해집니다.'},
      {groups:[['bandit'],['deathscythe']],hint:'데스 사이드의 기본 ST 70을 지원에 더합니다. 밴디트가 명중하면 실제 피해량의 두 배를 빼앗습니다.'},
      {groups:[['bandit'],['tonfa']],hint:'상대가 첫 공격을 버티면, 두 번째 공격의 피해만큼 추가로 마력을 빼앗을 수 있습니다.'},
      {groups:[['bloodypudding'],['behemoth']],hint:'지원 크리처의 최대 HP 60만큼 블러디 푸딩의 최대 HP가 오릅니다. 최대 100입니다.'},
      {groups:[['caitsith'],['buckler']],hint:'캣 시스가 기본 ST 40 이상인 상대를, 버클러가 30 이하인 상대의 일반 공격을 무효화합니다.'},
      {groups:[['centaur'],['stormcauser']],hint:'켄타우로스가 높은 공격력으로 선제 공격하고 생존하면 장비가 북으로 돌아갑니다.'},
      {groups:[['cerberus','tetrarm'],['rathunter']],hint:'첫 일반 공격에서 상대가 생존하면 자이언트 랫으로 바꾸고 한 번 더 공격합니다.'},
      {groups:[['cockatrice','medusa'],['batteringram']],hint:'명중한 상대를 방어형 크리처로 바꿔 같은 타격의 공성추 즉사를 적용합니다.'},
      {groups:[['deathquito'],['tonfa']],hint:'일반 공격을 연속으로 두 번 합니다. 피해를 줄 때마다 상대 손패에서 한 장을 파괴합니다.'},
      {groups:[['frostbeast'],['livingmirror','smoketorch']],hint:'크리처의 속성 방어에 두루마리 반사 또는 무효화를 더합니다.'},
      {groups:[['gascloud','spinyagama'],['livingmirror']],hint:'일반 공격을 견디면서 장비 크리처로 두루마리 공격을 반사합니다.'},
      {groups:[['gremlin'],['livingscroll']],hint:'그렘린이 상대 장비를 파괴합니다. 리빙 스크롤의 두루마리 피해 20은 방어 지형 HP를 건너뜁니다.'},
      {groups:[['leshy'],['silverplow']],hint:'전투 후 크리처와 장비의 영지 성장 효과가 각각 적용됩니다. 영지는 최대 5레벨입니다.'},
      {groups:[['lunatichare'],['abyssaltome']],hint:'적중한 상대를 기본 ST 0인 스태추로 바꿉니다. 루나틱 헤어가 전투 종료에 적의 ST와 HP를 바꾼 뒤 스태추로 남습니다.'},
      {groups:[['raksas'],['godlesspike']],hint:'전투에서 이기면 상대가 가장 많이 가진 호부 수량을 30% 줄이고, 상대 크리처 속성의 호부 가격도 절반으로 내립니다.'},
      {groups:[['tetrarm'],['nuclearfusion']],hint:'짧은 전투에서 두루마리 공격 50을 최대 두 번 사용합니다.'},
      {groups:[['tengu'],['nuclearfusion']],hint:'텐구가 선제 두루마리 강타로 지형 HP를 건너뛰고 75 피해를 줍니다.'},
      {groups:[['tengu'],['soulray']],hint:'텐구가 선제 두루마리 강타로 45 피해를 줍니다. 생존하고 손패에 빈자리가 있으면 소울 레이가 돌아옵니다.'},
      {groups:[['spectre'],['spectresrobe']],hint:'스펙터의 전투 ST와 HP에 로브가 독립적으로 10~70을 추가합니다.'},
      {groups:[['spectre'],['stormcauser']],hint:'스펙터의 무작위 ST에 60을 더하고 HP를 30 줄입니다.'},
      {groups:[['flyingpuffer'],['stormcauser']],hint:'플라잉 퍼퍼의 화력을 높입니다. 상대를 격파하거나 상대 공격에 격파되면 양쪽 크리처가 함께 파괴됩니다.'},
      {groups:[group(c=>c.regenerate,'spikedshield'),['spikedshield']],hint:'스파이크드 실드로 일반 공격의 절반을 반사합니다. 재생 크리처가 살아남으면 HP를 모두 회복합니다.'},
      {groups:[['unnameable'],['livingrapier','ringofthesuccubus','sling']],hint:'선제 장비로 지연 공격을 상쇄합니다. 일반 공격을 명중시키면 70% 즉사가 발동할 수 있습니다.'},
      {groups:[['skeleton'],['necroscarab']],hint:'상대에게 격파되면 네크로 스캐럽이 스켈레톤으로 되살립니다.'}
    ].concat(siteCombos('saga',cards,canEquip));
  }
  // Culdcept Central combo lists (Revolt In-Battle, Saga All Combos) not already covered above: [site number, groups, hint].
  // A group lists alternatives; @name stands for a category of cards resolved in siteCombos.
  const siteComboData={
    revolt:[
      [1,[["@first"],["bindingwhip"]],"선제 공격 크리처가 바인딩 휩을 들면 먼저 때려 마비 효과를 걸고, ST도 30 올라갑니다."],
      [2,[["@regenerate"],["spikedshield"]],"재생 능력 크리처가 스파이크 실드를 들면 일반 공격 피해의 절반을 되돌려주면서 회복까지 합니다."],
      [3,[["@scrollWard"],["sphereshield"]],"스피어 실드로 일반 공격을 무효화하고, 주문을 무효화하거나 반사하는 크리처와 함께 양쪽 공격을 모두 막습니다."],
      [4,[["angrymob"],["petrifystone"]],"앵그리 몹이 ST 100을 넘기면 10으로 떨어지는데, 페트리파이 스톤으로 ST를 0으로 고정해 이 위험을 피하고 HP 80을 얻습니다."],
      [5,[["baldanders"],["burningheart"]],"발단더스가 무작위 크리처로 변신하고, 버닝 하트로 ST와 HP를 20씩 올리며 패배 시 상대까지 파괴합니다."],
      [6,[["baldanders"],["dragonorb"]],"발단더스가 변신하는 동안 드래곤 오브가 무작위 속성 드래곤으로 바꿔, 약한 카드가 강력한 용으로 탈바꿈합니다."],
      [7,[["bandit"],["deathscythe"]],"밴디트의 도적질 공격과 ST 70인 데스 사이스의 강한 일격이 만나, 피해량의 두 배 골드를 빼앗습니다."],
      [8,[["bandit"],["tonfa"]],"밴디트에게 톤파를 들리면 두 번 공격하므로, 명중할 때마다 피해량의 두 배 골드를 두 번 빼앗습니다."],
      [9,[["burningtitan"],["warlocksdisk"]],"워록의 디스크가 먼저 발동해 모든 능력을 끄므로, 버닝 타이탄의 5영지 이상 능력치 감소가 사라집니다."],
      [11,[["centaur"],["stormcauser"]],"선제 공격을 가진 켄타우로스에게 스톰 코저로 ST를 60 올려 먼저 강타하고, 전투 후 아이템은 책으로 돌아옵니다."],
      [12,[["cockatrice"],["argentkey"]],"코카트리스의 석화 효과에 아젠트 키의 선제 공격이 더해져, 먼저 스톤 월로 바꾸고 못 쓰러뜨리면 이동합니다."],
      [14,[["cockatrice"],["turquoiseamulet"]],"코카트리스의 석화 공격에 터콰이즈 아뮬렛의 즉사 효과가 더해지고, 물과 땅 속성 상대의 공격은 무효화됩니다."],
      [15,[["deathscythe"],["warlocksdisk"]],"워록의 디스크가 먼저 발동해 상대 능력을 끄고, ST 70인 데스 사이스는 방해 없이 강한 공격을 합니다."],
      [16,[["decoy"],["gremlinseye"]],"디코이는 일반 공격을 반사하고, 그렘린의 눈은 전투 시작 때 상대의 일반이 아닌 아이템을 파괴합니다."],
      [17,[["decoy"],["livingbomb"]],"디코이가 일반 공격을 반사하는 동안 리빙 밤의 HP가 20 이하로 줄면 전투 후 상대와 함께 폭발합니다."],
      [18,[["decoy"],["magussmirror"]],"디코이는 일반 공격을, 메이거스 미러는 주문 공격을 반사해 양쪽 공격을 모두 되돌려 보냅니다."],
      [19,[["gascloud","knighterrant"],["magussmirror"]],"일반 공격을 절반으로 줄이거나 반사하는 크리처에 메이거스 미러를 더해 주문 공격까지 반사합니다."],
      [20,[["gelatinouswall"],["diamondarmor","stormarmor"]],"젤라티너스 월은 일반 공격 피해의 다섯 배 골드를 얻고, 방어 아이템으로 HP를 키워 더 오래 버티며 골드를 모읍니다."],
      [21,[["gelatinouswall"],["gelatinousarmor"]],"젤라티너스 월과 젤라티너스 아머가 함께 일반 공격 피해량에 비례해 골드를 얻어 수입이 두 배로 늘어납니다."],
      [22,[["gooba"],["ragdoll"]],"구바에게 래그 돌을 쥐여주면 주문 공격과 자기보다 ST가 높은 크리처의 공격을 무효화합니다."],
      [23,[["gremlin"],["livingamulet"]],"그렘린이 상대 아이템을 파괴하고, 리빙 아뮬렛은 상대가 무기를 쓰지 않았다면 쓰러져도 되살아납니다."],
      [24,[["gremlin"],["mirrorhoplon"]],"그렘린이 상대의 아이템을 먼저 파괴하면 미러 호플론이 모든 공격을 반사해 상대는 속수무책입니다."],
      [25,[["gremlin"],["stormhalberd"]],"그렘린이 상대의 아이템을 파괴하는 동안 스톰 할버드는 ST를 높이고 불과 땅 속성 상대에게 치명타를 입힙니다."],
      [26,[["hellgrammite"],["livingbomb"]],"헬그라마이트는 쓰러지면 서펜트 플라이로 진화하고, 리빙 밤은 HP가 20 이하일 때 상대와 함께 쓰러집니다."],
      [27,[["kaiserpenguin","sylvanduchess"],["reactivearmor"]],"상대의 도구와 주문 등을 파괴하는 크리처에 리액티브 아머가 더해져, 상대 무기까지 파괴하고 HP도 30 늘어납니다."],
      [28,[["leshy"],["silverplow"]],"레시와 실버 플라우가 함께 전투가 끝날 때 영지 레벨을 1씩 올려, 한 번에 2레벨이 오릅니다."],
      [29,[["livingamulet"],["burningheart"]],"리빙 아뮬렛은 무기 없는 상대에게 쓰러져도 부활하고, 버닝 하트는 패배 시 상대를 파괴해 쉽게 지지 않습니다."],
      [30,[["livingamulet"],["reactivearmor"]],"리액티브 아머가 상대 무기를 파괴하면 리빙 아뮬렛의 부활 조건이 충족되어, 쓰러져도 되살아납니다."],
      [31,[["livingglove"],["clawofshade"]],"리빙 글러브는 속성이 다른 크리처 수에 비례해 강해지고, 클로 오브 셰이드는 상대와 같은 속성의 수만큼 ST가 오릅니다."],
      [32,[["lunatichare"],["angrymask"]],"루나틱 헤어는 전투 후 상대의 ST와 HP를 바꾸고, 앵그리 마스크는 받은 피해만큼 상대의 HP를 깎습니다."],
      [33,[["lunatichare"],["ringofthesuccubus"]],"링 오브 서큐버스로 먼저 공격해 상대의 기본 ST를 0으로 만들고, 루나틱 헤어가 ST와 HP를 뒤바꿔 약화시킵니다."],
      [34,[["migoal"],["drilllance"]],"미골은 물과 땅 속성에 치명타를 주고, 드릴 랜스는 ST를 20 올리고 방어를 관통해 공격을 확실히 꽂아 넣습니다."],
      [35,[["nebiros"],["argentkey"]],"네비로스는 공격 성공 시 손패를 5장까지 채우고, 아젠트 키의 선제 공격으로 먼저 때려 드로우 기회를 높입니다."],
      [36,[["nightmare"],["stormspear"]],"나이트메어의 관통 공격에 스톰 스피어가 ST를 20 올리고, 물이나 공기 속성이면 치명타까지 터집니다."],
      [37,[["oldwillow","kelpie"],["gelatinousarmor"]],"방어형 크리처가 젤라티너스 아머로 HP를 40 늘리고, 일반 공격으로 받은 피해의 다섯 배 골드를 법니다."],
      [38,[["powdereater"],["twinspike"]],"트윈 스파이크는 상대를 장비한 크리처와 같은 종류로 바꿔, 파우더 이터가 되면 이동으로 복제되는 약체가 됩니다."],
      [39,[["samhain"],["angrymask"]],"샘헤인은 전투 후 상대의 최대 HP를 자신의 기본 ST만큼 깎고, 앵그리 마스크는 받은 피해만큼 HP를 깎습니다."],
      [40,[["samhain"],["twinspike"]],"샘헤인의 기본 ST만큼 상대 최대 HP를 깎는 능력에, 트윈 스파이크의 ST 20 증가와 상대 변신 효과가 더해집니다."],
      [41,[["samurai","sigurd"],["vorpalsword"]],"ST가 높은 상대에게 즉사 효과가 있는 크리처가 보팔 소드로 ST 30을 올리고 MHP 높은 상대에게 치명타를 노립니다."],
      [42,[["scylla"],["@armor"]],"스킬라는 상대의 공격 보너스를 무효화하고 전투 후 수면 상태를 걸어, 확실한 방어 아이템을 쓰는 상대를 봉쇄합니다."],
      [43,[["shadowgeist"],["murasame"]],"섀도가이스트의 선제 공격이 상대 ST를 0으로 만들고, 무라마사가 상대의 무효화와 반사 능력을 꺼서 확실하게 통하게 합니다."],
      [44,[["skeleton"],["necroscarab"]],"스켈레톤은 재생 능력이 있고, 네크로 스카라브는 쓰러지면 장비한 크리처를 스켈레톤으로 바꿔 다시 일으킵니다."],
      [45,[["spectre"],["spectresrobe"]],"스펙터가 전투 중 ST와 HP를 10~70 무작위로 정하고, 스펙터의 로브가 같은 범위의 값을 더해 크게 강해질 수 있습니다."],
      [46,[["spectre"],["stormcauser"]],"스펙터의 ST와 HP가 10~70 무작위로 정해지는 동안 스톰 코저가 ST를 60 올려 큰 피해를 노립니다."],
      [53,[["unnameable"],["@firstItem"]],"후공인 언네이머블은 즉사 효과가 있고, 선제 공격 아이템을 들면 먼저 때려 승리 시 같은 카드를 책과 손에서 제거합니다."]
    ],
    saga:[
      [1,[["antimagic"],["goblinslair"]],"안티 매직으로 내게 향하는 다음 주문·영지 능력을 막아 두고, 고블린스 레어로 빈 땅에 고블린을 놓으며 레어를 손에 되돌립니다."],
      [2,[["conspiracy"],["goldidol"]],"콘스피러시로 더 비싼 크리처가 있으면 소환 비용을 0으로 만들고, 골드 아이돌로 마법 비용 외의 소환 조건까지 무시해 아무 크리처나 공짜로 놓습니다."],
      [3,[["gascloud","spinyagama"],["sinkingsong"]],"가스 클라우드와 스피니 아가마가 두루마리 외 피해를 절반으로 줄이는데, 싱킹 송으로 3라운드간 모든 피해를 절반으로 만들어 한층 단단해집니다."],
      [4,[["gremlin","leprechaun","thief"],["mesozoicsong"]],"메조조익 송으로 3라운드간 티라노사우루스로 변신한 상태에서, 그렘린·레프리콘·시프의 전투 시작 아이템 파괴·강탈 효과를 곁들입니다."],
      [5,[["holdcurse"],["leadidol"]],"홀드 커스로 8라운드간 내 인챈트 땅을 인챈트 주문의 대상에서 제외하고, 리드 아이돌로 이동·교환 명령까지 막아 땅을 지킵니다."],
      [6,[["hunterssong"],["intrusion"]],"헌터스 송으로 4라운드간 크리처를 쓰러뜨릴 때마다 200G를 얻는데, 인트루전으로 적 땅을 직접 침공해 전투 기회를 만듭니다."],
      [7,[["saint"],["mesozoicsong"]],"세인트는 중립 크리처의 공격을 무효로 하고 80% 즉사를 노립니다. 메조조익 송으로 3라운드간 티라노사우루스로 변신해 방어 수단을 더합니다."],
      [8,[["@critical"],["simulacrum"]],"시뮬라크럼으로 일반 공격 피해를 전부 무효로 만들고 피해량 x3G를 지불합니다. 치명타를 가진 크리처의 공격도 막아 낼 수 있습니다."],
      [9,[["@scrollWard"],["reflection"]],"리플렉션으로 일반 공격 피해를 모두 되돌려 보냅니다. 두루마리 무효·반사 크리처가 상대일 때 두루마리 외의 공격으로 응징합니다."],
      [10,[["armedprincess","odradek"],["landprotection"]],"암드 프린세스·오드라덱은 HP가 주문에 변하지 않고, 랜드 프로텍션은 땅을 주문 대상에서 제외해 이중으로 막아 줍니다."],
      [11,[["dryad"],["landprotection"]],"랜드 프로텍션으로 땅을 주문·영지 능력의 대상에서 제외하고, 드라이어드가 지원 크리처로 힘을 보태 땅을 지킵니다."],
      [12,[["gascloud","spinyagama"],["hustle"]],"가스 클라우드와 스피니 아가마가 두루마리 외 피해를 절반으로 줄이고 반사하는데, 허슬로 ST와 HP를 30씩 올려 한층 강해집니다."],
      [13,[["gelatinouswall"],["hustle"]],"젤라티너스 월은 받은 피해 x5G를 얻는 방어형 크리처입니다. 허슬로 ST와 HP를 30 올려 더 오래 버티며 더 많은 마력을 법니다."],
      [14,[["gemoid"],["peace"]],"젬오이드는 HP를 바꿀 수 없고 통행료도 받지 않으며, 피스로 땅의 침공을 막고 통행료를 0으로 만들어 완전한 요새가 됩니다."],
      [15,[["gremlin"],["reflection"]],"그렘린이 전투 시작에 상대 아이템을 파괴하고, 리플렉션이 일반 공격 피해를 반사해 상대의 공격을 그대로 돌려줍니다."],
      [16,[["kasha"],["greed","hustle"]],"카샤는 인챈트된 땅에서 ST와 HP가 20 오릅니다. 그리드로 통행료를 높이면서 허슬로 ST·HP 30을 더해 전투력을 끌어올립니다."],
      [17,[["kelpie"],["greed"]],"켈피가 물 땅에서 지나가는 상대를 멈춰 세우고, 그리드로 통행료를 1.5배로 높여 멈춘 상대에게 더 큰 통행료를 받습니다."],
      [18,[["kelpie"],["peace"]],"켈피가 물 땅에서 지나가는 상대를 멈춰 세우지만 피스로 통행료가 0이 되어, 정지시킨 뒤에도 수입 없이 이동만 방해합니다."],
      [19,[["leadidol"],["paralyzer"]],"리드 아이돌로 이동·교환 명령을 막고, 패럴라이저로 상대 크리처를 마비시켜 땅을 옮기거나 빠져나가지 못하게 묶어 둡니다."],
      [20,[["leprechaun"],["reflection"]],"레프리콘이 자기 아이템을 상대에게 억지로 쓰게 하고, 리플렉션이 일반 공격 피해를 반사해 상대가 스스로를 때리게 만듭니다."],
      [21,[["opalidol"],["mutation"]],"뮤테이션으로 MHP를 20 올리되 독을 부여하고, 오팔 아이돌이 전투 중 모든 크리처에게 재생을 줘 독 피해를 회복으로 상쇄합니다."],
      [22,[["revenant"],["greed"]],"레버넌트는 마비 공격을 지니고 인챈트된 땅에서 뱀파이어로 변합니다. 그리드로 땅에 인챈트를 걸어 변신 조건을 만듭니다."],
      [23,[["revenant"],["hustle"]],"레버넌트는 인챈트된 땅에서 뱀파이어로 변신하는데, 허슬로 ST·HP 30을 더해 변신 전투를 한결 유리하게 이끕니다."],
      [24,[["sage"],["landprotection"]],"세이지는 아이템 파괴·강탈에 면역이며 지원 효과를 줍니다. 랜드 프로텍션으로 땅 자체를 주문 대상에서 제외해 이중 방어를 이룹니다."],
      [25,[["seabonze"],["greed"]],"시 본즈는 전투 중 효과와 능력을 모두 봉쇄하는 방어 크리처이고, 그리드로 통행료를 올려 방어 땅의 수입도 늘립니다."],
      [26,[["sphinx"],["illness"]],"스핑크스는 혼란 공격을 하고 땅 크리처에게 HP를 깎는 효과가 있습니다. 일니스로 상대 ST·HP를 20 낮춰 쉽게 이깁니다."],
      [27,[["thief"],["reflection"]],"시프는 내가 아이템이 없을 때 상대 아이템을 훔치고, 리플렉션은 일반 공격 피해를 반사해 훔친 뒤의 전투도 안전하게 합니다."],
      [28,[["tokebi"],["spiritwalk"]],"토케비의 영지 능력으로 땅을 마력으로 되돌리고, 스피릿 워크로 이동 범위를 넓혀 원하는 빈 땅으로 크리처를 옮깁니다."],
      [29,[["debility"],["lunaticlight"]],"디빌리티로 대상의 ST를 0으로 만든 뒤, 루나틱 라이트로 ST와 HP를 맞바꿔 HP를 0으로 떨어뜨리는 식의 약화 연계입니다."],
      [30,[["fistfight"],["intrusion"],["colossus"]],"인트루전·피스트파이트로 효과를 봉쇄한 채 침공하거나 콜로서스를 활용해, 주문 대상이 되지 않는 강한 크리처로 전투를 밀어붙입니다."],
      [31,[["paralyzer"],["chariot"]],"패럴라이저로 크리처에 마비를 걸고, 채리엇으로 내 크리처를 2칸 옮겨 마비된 상대의 땅 근처로 이동시킵니다."],
      [32,[["paralyzer"],["intrusion"]],"패럴라이저로 상대 크리처를 마비시킨 뒤, 인트루전으로 그 땅을 침공해 마비된 크리처와 전투를 벌입니다."],
      [33,[["reincarnation"],["gift"]],"리인카네이션으로 손패를 모두 버리고 새로 뽑으며, 기프트로 100G와 카드 1장을 얻어 손패를 불립니다."],
      [34,[["reincarnation"],["windofhope"]],"리인카네이션으로 손패를 전부 교체하고, 윈드 오브 호프로 책에서 2장을 더 뽑아 손패를 풍부하게 채웁니다."],
      [35,[["zap"],["magicbolt"]],"잽으로 10 피해를 두 번 주고 매직 볼트로 20 피해를 더해, 더블캐스트로 한 턴에 여러 번 적 크리처를 공격합니다."],
      [36,[["zap"],["insectswarm"]],"잽을 더블캐스트로 거듭 써서 크리처에게 피해를 입힌 뒤, 인섹트 스웜이 피해 입은 크리처 전체에 20 피해를 줍니다."],
      [41,[["@scrollWard"],["counteramulet","gaseousform"]],"카운터 아뮬렛·가시어스 폼은 ST를 0으로 하고 일반 공격을 반사하거나 무효로 합니다. 두루마리 무효·반사 크리처를 상대할 수 있습니다."],
      [47,[["centaur"],["stormarmor","stormcauser"]],"켄타우로스는 선공이며 전투 후 장비를 책으로 돌려줍니다. 스톰 아머와 스톰 코저를 써도 아이템이 돌아와 거듭 사용할 수 있습니다."],
      [51,[["drool"],["gremlintooth"]],"드룰은 물 땅 수 x10의 ST로 싸우는 관통 크리처입니다. 그렘린 투스로 상대 방어구·도구·지원 크리처를 전투 시작에 부숩니다."],
      [52,[["flammefleur"],["gaseousform","petrifystone"]],"플람플뢰르는 데미지를 못 주면 상대를 파괴합니다. 가시어스 폼이나 페트리파이 스톤으로 ST를 0으로 만들어 이 조건을 노립니다."],
      [56,[["gelatinouswall"],["diamondarmor","stormarmor"]],"젤라티너스 월은 받은 피해 x5G를 법니다. 다이아몬드 아머와 스톰 아머로 HP를 높여 마력을 더 쌓으며 버팁니다."],
      [57,[["grassstrider"],["blasterray"]],"그래스 스트라이더는 상대 손패 수 x10만큼 ST가 오르고, 블래스터 레이는 두루마리 공격으로 상대를 50% 확률로 무작위 빈 땅으로 보냅니다."],
      [59,[["gremlin"],["stormarmor"]],"그렘린이 전투 시작에 상대 아이템을 파괴해 두고, 스톰 아머를 장비해 ST와 HP를 올린 채 유리하게 싸웁니다."],
      [60,[["jackolantern"],["tonfa"]],"잭 오 랜턴은 후공이고 공격 성공 시 남은 HP x2G를 빼앗습니다. 통파로 두 번 공격해 마력을 두 배로 가로챕니다."],
      [61,[["leprechaun"],["deathchoker"]],"레프리콘이 데스 초커를 상대에게 억지로 쥐여 주면, 상대 크리처가 전투 끝에 스스로 파괴됩니다."],
      [62,[["leprechaun"],["gemoflife"]],"레프리콘이 젬 오브 라이프를 상대에게 쥐여 주면, HP 20 이하일 때 전투 후 양쪽 크리처가 함께 파괴됩니다."],
      [65,[["lunatichare"],["ringofthesuccubus"]],"링 오브 서큐버스가 선공으로 상대 기본 ST를 0으로 만들고, 루나틱 헤어가 전투 후 상대의 ST와 HP를 맞바꿔 약화시킵니다."],
      [66,[["magmaavatar","stormavatar"],["magmaarmor","stormarmor"]],"마그마·스톰 아바타는 땅 수에 비례해 ST와 HP가 정해지고, 마그마·스톰 아머가 크리처 수에 비례한 추가 능력치를 더합니다."],
      [67,[["migoal"],["amethystring","berylring"]],"미골은 물·땅에 치명타를, 불·바람에 무효를 지닙니다. 아메시스트·베릴 링의 ST+20과 관통으로 상대 속성을 가리지 않고 공략합니다."],
      [68,[["nightmare"],["stormspear"]],"나이트메어는 관통 크리처이고, 스톰 스피어는 ST+20에 물·바람 크리처일 때 치명타를 줍니다. 수·풍 크리처에게 유용합니다."],
      [69,[["phoenix"],["deathchoker"]],"피닉스는 패배하면 손으로 돌아옵니다. 데스 초커로 ST+30 관통의 일격을 날리고 전투 끝에 파괴돼도 다시 쓸 수 있습니다."],
      [74,[["spinyagama"],["rathunter"]],"스피니 아가마가 두루마리 외 피해를 반사하고, 랫 헌터가 공격 성공 시 상대를 자이언트 랫으로 바꿔 무력화합니다."],
      [75,[["sulfurousballoon"],["cursedseal"]],"설퍼러스 벌룬은 패배 시 상대 기본 HP를 30 깎고, 저주의 인장은 패배 시 상대 기본 HP의 50% 피해를 더해 큰 타격을 줍니다."],
      [76,[["sulfurousballoon"],["deathchoker"]],"설퍼러스 벌룬은 졌을 때 상대 기본 HP를 30 깎습니다. 데스 초커로 ST+30 관통 일격을 가하고 스스로 파괴돼 이를 발동시킵니다."],
      [77,[["sulfurousballoon"],["necroscarab"]],"설퍼러스 벌룬은 패배 시 상대 기본 HP를 30 깎고, 네크로 스카라브는 패배 시 해골로 변해 약해진 상대를 마무리합니다."],
      [78,[["sylph"],["gemoflife"]],"실프는 MHP 40 이상의 공격을 무효로 하고, 젬 오브 라이프는 HP 20 이하일 때 상대 크리처와 함께 파괴됩니다."],
      [83,[["wraith"],["necroscarab"]],"레이스는 즉사 50% 확률로 상대를 쓰러뜨리고 전투 후 파괴됩니다. 네크로 스카라브 덕에 해골로 변신해 살아남을 수 있습니다."],
      [84,[["wraith"],["tombstone"]],"레이스는 전투 후 파괴되는 크리처이고, 묘비는 패배 시 손패가 6장이 될 때까지 카드를 뽑게 해 손해를 메웁니다."],
      [86,[["ahuizotl","sakuya"],["stormavatar","magmaavatar"]],"아후이조틀과 사쿠야로 땅 속성을 물이나 땅으로 바꿔 두고, 스톰·마그마 아바타의 ST와 HP를 땅 수에 맞춰 키웁니다."],
      [87,[["basaltidol"],["dragonlord"]],"바솔트 아이돌은 전투 종료·패배 시 능력을 모두 막고, 드래곤 로드의 전투 후 진화를 상대 앞에서도 막지 않도록 조합을 활용합니다."],
      [88,[["ebonyidol"],["graniteidol"],["leadidol"],["marbleidol"]],"에보니·그래나이트·리드·마블 아이돌 같은 방어형 아이돌로 영지 능력, 플래시 주문, 이동·교환, 동종 소환을 봉쇄하는 조합입니다."],
      [89,[["cockatrice"],["spudfolk"]],"코카트리스는 공격 성공 시 상대를 돌 벽으로 바꾸고, 스퍼드폴크는 땅 크리처 수에 비례해 마력을 얻어 수입을 쌓습니다."],
      [90,[["gelatinouswall"],["opalidol"]],"젤라티너스 월이 받은 피해 x5G를 벌고, 오팔 아이돌이 모든 크리처에게 재생을 줘 피해를 입고도 회복하면서 마력을 계속 법니다."],
      [91,[["goblin"],["borgess"],["redcap"],["poseidon"]],"고블린을 중심으로 레드캡이 고블린 수에 비례해 강해지고, 보제스·포세이돈이 중립·수비 크리처의 HP를 올려 줍니다."],
      [92,[["@scrollWard"],["reflection"],["holdcurse"]],"홀드 커스로 인챈트 땅을 보호하고, 리플렉션으로 일반 공격을 반사해 두루마리 무효·반사 크리처가 있는 땅을 지킵니다."],
      [93,[["@immediate"],["chariot"]],"채리엇으로 내 크리처를 2칸 옮기고 책으로 돌려보낸 뒤 다시 뽑아 쓰며, 즉시 크리처를 연속 배치하는 데 쓸 수 있습니다."],
      [94,[["@immediate"],["goblinslair"]],"고블린스 레어로 빈 땅에 고블린을 놓고 레어를 손에 되돌려, 즉시 소환 크리처와 함께 여러 땅을 연달아 확보합니다."],
      [95,[["@massDamage"],["insectswarm"]],"인섹트 스웜은 이미 피해 입은 크리처에게 20 피해를 줍니다. 피해가 누적된 크리처가 많을수록 효과가 커집니다."],
      [96,[["goblinslair"],["@mutual"]],"고블린스 레어로 고블린을 반복 소환해 상호 파괴 콤보에 필요한 땅과 크리처 수를 빠르게 확보합니다."],
      [97,[["@first"],["reinforce"]],"리인포스로 영역 내 모든 크리처의 ST를 10 올리고, 선공 크리처가 상대를 먼저 쓰러뜨리도록 상한 100까지 강화합니다."],
      [98,[["@compress"],["peri"]],"페리는 책이 상대보다 3장 적을 때 ST와 HP가 20 오릅니다. 덱 압축 주문으로 책을 줄여 조건을 맞춥니다."],
      [99,[["antielement"],["nightfiend"]],"안티 엘리먼트로 땅 효과를 받지 않게 하고, 나이트 피엔드는 땅 레벨 x20의 ST를 얻어 레벨 높은 땅에서 강해집니다."],
      [100,[["aurora"],["grace"]],"오로라로 모든 심볼 가치를 20% 올리고, 그레이스로 상대 심볼 총 가치의 15%를 마력으로 얻어 큰 이득을 챙깁니다."],
      [101,[["blynx"],["@immediate"]],"블링크스는 범위 내 빈 땅으로 이동할 수 있고 주문 대상이 되지 않아, 즉시 크리처와 함께 유연한 이동과 방어를 합니다."],
      [102,[["bonegolem"],["spartoi"]],"스파르토이로 무작위 빈 땅에 해골을 놓고, 본 골렘의 영지 능력으로 해골을 본 골렘으로 바꿔 재생 크리처를 얻습니다."],
      [103,[["brassidol"],["exile","fear"]],"브라스 아이돌로 모두가 두 장씩 뽑게 한 뒤, 엑자일과 피어로 인챈트 걸린 크리처나 MHP 최저 크리처를 손으로 돌려보냅니다."],
      [104,[["capture"],["intrusion"]],"캡처로 상대 손패의 아이템 카드를 훔치고, 인트루전으로 적 땅을 침공해 훔친 아이템을 곧바로 전투에 사용합니다."],
      [105,[["changeling"],["unnameable"]],"체인질링으로 상대 책의 카드 2장을 고블린으로 바꾸고, 이름 없는 자가 이긴 뒤 같은 카드를 책과 손패에서 제거합니다."],
      [106,[["chariot"],["influence"]],"채리엇으로 크리처를 2칸 옮기고, 인플루언스로 땅을 소유자의 가장 많은 속성으로 바꿔 속성 일치 효과를 얻습니다."],
      [107,[["clayidol"],["massgrowth"]],"클레이 아이돌이 주문과 영지 능력의 피해를 10 줄이고, 매스 그로스로 모든 크리처의 MHP를 5 올려 더 버티게 합니다."],
      [108,[["comet"],["possession"]],"혜성으로 적 땅의 레벨을 2 내린 뒤, 빙의의 영지 능력으로 레벨 1이 된 땅을 훔치고 빙의는 파괴됩니다."],
      [109,[["conspiracy"],["goldidol"]],"콘스피러시로 더 비싼 크리처가 있으면 소환 비용을 0으로 하고, 골드 아이돌로 소환 조건을 무시해 크리처를 공짜로 놓습니다."],
      [110,[["deathscythe"],["lunaticlight"]],"데스 사이드는 ST 70, HP 10인 크리처이고, 루나틱 라이트로 ST와 HP를 맞바꿔 HP 70의 단단한 크리처로 바꿉니다."],
      [111,[["desertstorm"],["punisher"]],"데저트 스톰으로 2라운드간 땅 레벨 변경을 막고, 퍼니셔로 인챈트된 땅의 크리처 전체에 20 피해를 줍니다."],
      [112,[["desertstorm"],["revolt"]],"데저트 스톰으로 땅 레벨 변경을 막고, 리볼트로 인챈트된 MHP 30 이하 크리처를 MHP 40으로 정리합니다."],
      [113,[["disaster"],["elementalrage"],["nil"]],"디재스터·엘리멘탈 레이지로 크리처 HP를 절반으로 줄이고, 닐의 영지 능력으로 모든 크리처에 MHP 50% 피해를 줍니다."],
      [114,[["dreamterrain"],["fog"]],"드림 테레인으로 다른 사람이 낸 통행료의 50%를 얻고, 포그로 대상 땅의 통행료를 절반으로 낮춰 상대 수입을 줄입니다."],
      [115,[["gargoyle"],["fatbody"]],"가고일은 방어 시 ST가 50이 됩니다. 팻 바디로 MHP를 20 올리고 ST를 20 낮춰도 방어 ST는 그대로 유지됩니다."],
      [116,[["gearion"],["quicksilver"]],"기어리온은 주문 대상이 되지 않고 두루마리를 무효로 하며, 퀵실버는 현재 MHP가 가장 높은 크리처로 진화합니다."],
      [117,[["goblinslair"],["walltransform"]],"고블린스 레어로 고블린을 소환한 뒤, 월 트랜스폼으로 같은 속성의 방어형 크리처로 바꿔 단단한 수비 땅을 만듭니다."],
      [118,[["gogma"],["goblinslair"],["tokebi"]],"고그마는 레벨 1 땅을 레벨 3으로 올리고, 고블린스 레어와 토케비로 땅을 확보·반환하며 레벨 올리기 연계를 이룹니다."],
      [119,[["graniteidol"],["disbelief"]],"그래나이트 아이돌로 플래시 주문과 영지 능력을 막은 채, 디스빌리프로 모든 Cepter의 마력을 심볼 수 x5G만큼 깎습니다."],
      [120,[["graniteidol"],["erosion"]],"그래나이트 아이돌로 플래시 효과를 막고, 이로전으로 모든 손패에 중복된 카드를 파괴해 상대 손패를 줄입니다."],
      [121,[["grassstrider"],["necromancer"]],"그래스 스트라이더는 상대 손패 수 x10만큼 ST가 오르고, 네크로맨서가 마지막으로 파괴된 크리처를 손으로 되돌립니다."],
      [122,[["gravity"],["scourge"]],"그래비티로 모두의 다음 주사위를 1로 만들고, 스커지로 인챈트된 Cepter의 마력을 30% 깎아 느리게 움직이는 상대를 압박합니다."],
      [123,[["helltic","hardrockdragon","lightningdragon"],["relief"]],"헬틱·하드락 드래곤·라이트닝 드래곤의 영지 능력으로 피해를 주고, 릴리프로 두 땅의 크리처를 맞바꿔 능력을 재사용합니다."],
      [124,[["hivequeen","necromancer"],["reincarnation"]],"하이브 퀸은 영지 능력으로 일벌 카드를 손에 넣고, 네크로맨서와 리인카네이션으로 손패를 갈아 필요한 카드를 마련합니다."],
      [125,[["holdcurse"],["leadidol"]],"홀드 커스로 인챈트 땅을 주문에서 보호하고, 리드 아이돌로 이동과 교환을 막아 땅을 고정시킵니다."],
      [126,[["leadidol"],["telekinesis"]],"리드 아이돌은 이동·교환 명령을 막는 전역 능력이고, 텔레키네시스는 크리처를 1칸 옮기는 주문으로 이 제한을 우회하는 방법입니다."],
      [127,[["leshy"],["telekinesis"],["silverplow"]],"레시와 실버 플라우는 전투 후 땅 레벨을 1 올리고, 텔레키네시스로 크리처를 1칸 옮겨 전투 후 레벨 상승을 거듭 노립니다."],
      [128,[["lung"],["pressure"]],"룽은 물 심볼 수만큼 ST와 HP를 얻고, 프레셔는 모든 심볼 가치를 30% 낮춰 이 수치를 줄이므로 상대 룽에게 쓰면 약해집니다."],
      [129,[["marbleidol"],["changeling"]],"마블 아이돌로 이미 있는 크리처와 같은 종류의 소환을 막고, 체인질링으로 상대 책에 고블린을 섞어 고블린 소환마저 방해합니다."],
      [130,[["mutation"],["hustle"]],"뮤테이션으로 MHP를 20 올리고 독을 걸고, 허슬로 ST와 HP를 30 더해 최대 100까지 한꺼번에 강하게 만듭니다."],
      [131,[["phantasm"],["lunaticlight"]],"팬태즘으로 HP와 MHP를 주문에 바뀌지 않게 하고, 루나틱 라이트의 ST·HP 교환 주문을 막아 상대 방해를 차단합니다."],
      [132,[["possession"],["chariot"]],"채리엇으로 내 크리처를 2칸 옮기고, 빙의로 레벨 1 적 땅을 훔친 뒤 빙의는 파괴되며 채리엇은 책으로 돌아옵니다."],
      [133,[["powdereater"],["fatbody"],["spiritwalk"],["aurablade"]],"파우더 이터는 이동하며 복제되고, 팻 바디·스피릿 워크로 MHP를 키우며 오러 블레이드가 MHP만큼 ST를 더해 최대 4배까지 쌓입니다."],
      [134,[["powdereater"],["relief"]],"파우더 이터는 이동하며 앞뒤 땅에 복제를 남기고, 릴리프로 두 땅의 크리처를 맞바꿔 복제를 퍼뜨립니다."],
      [135,[["seabonze"],["fay"],["relief"],["chariot"]],"시 본즈·페이 같은 크리처를 릴리프와 채리엇으로 옮기며, 페이의 영지 능력으로 ST를 20씩 올려 최대 100까지 키웁니다."],
      [136,[["telekinesis"],["trade"]],"텔레키네시스로 크리처를 1칸 옮기고, 트레이드로 같은 레벨의 땅을 상대와 맞교환해 원하는 땅을 얻습니다."],
      [137,[["waste"],["wordofrecall"]],"웨이스트로 상대의 크리처·아이템 카드 비용을 두 배로 만들고, 워드 오브 리콜로 성으로 보내 비싼 비용 아래 두게 합니다."],
      [138,[["@directDamage"],["assassin"]],"어쌔신은 20 이상 피해를 입은 크리처를 영지 능력으로 파괴하고 손으로 돌아옵니다. 피해 누적 후 확실히 정리하는 악랄한 콤보입니다."],
      [139,[["boggart","wolverine"],["holyword0"]],"보거트는 통행료 두 배, 울버린은 통행료 1.5배를 받고, 홀리 워드 0으로 상대 주사위를 0으로 묶어 같은 땅에서 오래 머물게 합니다."],
      [140,[["brassidol"],["fairylight"],["refuge"]],"브라스 아이돌로 두 장씩 뽑게 하고, 페어리 라이트로 매 라운드 손패 수 x10G를 얻으며, 리퓨지로 80G를 얻어 마력을 쌓습니다."],
      [141,[["bulimia","paralyzer"],["deathquito"],["tonfa"]],"데스키토 등으로 상대 손패를 무작위로 파괴하고, 통파로 두 번 공격하며, 패럴라이저와 불리미아로 손패 파괴를 전투 끝에 반복합니다."],
      [142,[["dragonlord","armedprincess"],["conspiracy"]],"드래곤 로드·암드 프린세스 같은 250G 고비용 크리처를 콘스피러시로 공짜 소환해 막대한 비용을 절약합니다."],
      [143,[["cramp"],["grendel"]],"크램프로 영역 내 모든 크리처의 ST를 20 낮추고, 그렌델의 치명타가 ST 20 이하 크리처에게 통해 쉽게 쓰러뜨립니다."],
      [144,[["forfeit"],["drainmagic"]],"드레인 매직으로 상대 마력의 30%를 빼앗고, 포피트로 선택한 속성과 지역의 심볼을 마력으로 돌려 상대 땅을 약화시킵니다."],
      [145,[["gemoid","leadidol"],["trade"]],"젬오이드는 HP가 변하지 않는 방어형 크리처이고, 리드 아이돌로 교환을 막으며 트레이드로 땅을 바꿔 가치 있는 땅을 얻습니다."],
      [146,[["illness"],["lunatichare"]],"일니스로 상대 ST와 HP를 20 낮추고, 루나틱 헤어가 전투 후 ST와 HP를 맞바꿔 약해진 상대를 더 무력하게 만듭니다."],
      [147,[["intrusion"],["leshy"]],"인트루전으로 적 땅을 침공하며 소환 조건 없는 레시를 보내고, 레시가 전투 후 땅 레벨을 1 올립니다."],
      [148,[["intrusion"],["tokebi"]],"인트루전으로 적 땅을 침공하며 소환 조건 없는 토케비를 보내고, 토케비의 영지 능력으로 땅을 마력으로 되돌립니다."],
      [149,[["kelpie"],["holyword1"]],"홀리 워드 1로 상대의 다음 주사위를 1로 만들고, 켈피가 물 땅에서 지나가는 상대를 멈춰 세워 짧은 이동으로 함정에 가둡니다."],
      [150,[["kelpie"],["relief"]],"켈피가 물 땅에서 지나가는 상대를 멈춰 세우고, 릴리프로 두 땅의 크리처를 맞바꿔 정지 함정을 다른 땅에 옮깁니다."],
      [151,[["opalidol"],["angrymask"]],"앵그리 마스크는 받은 피해만큼 상대 기본 HP를 깎습니다. 오팔 아이돌의 재생 덕에 피해를 받아도 회복해 지속적으로 압박합니다."],
      [152,[["opalidol"],["corrosiveknife"]],"오팔 아이돌이 전투 중 모든 크리처에게 재생을 줘 부식성 나이프가 재생한 상대를 파괴합니다."],
      [153,[["reinforce"],["frostbeast"]],"프로스트 비스트는 불·물·땅·바람 공격을 모두 반사하고, 리인포스로 ST를 10 올려 반사 피해를 더 크게 만듭니다. 최대 100입니다."],
      [154,[["senility"],["powdereater"]],"세닐리티로 대상을 전투 끝에 파괴되게 만들고, 파우더 이터의 복제를 이용해 많은 땅의 크리처를 손쉽게 정리합니다."],
      [155,[["silence"],["kelpie","doodlebeetle","quicksand"]],"사일런스로 상대의 크리처 카드 사용을 막고, 켈피와 두들 비틀의 퀵샌드로 상대를 멈춰 세워 땅에 가둡니다."],
      [156,[["sphinx"],["illness"]],"스핑크스는 혼란 공격을 지닌 크리처이고, 일니스로 상대 ST·HP를 20 낮춰 땅 크리처를 상대로 한층 유리하게 싸웁니다."],
      [157,[["temperance"],["sculpture"]],"템퍼런스로 크리처의 MHP를 30으로 맞추고, 스컬프처가 MHP 30 이하의 영역 내 모든 크리처를 조각상으로 바꿉니다."],
      [158,[["trade"],["banishingray"]],"트레이드로 같은 레벨의 땅을 상대와 교환하고, 배니싱 레이로 중립 크리처를 파괴해 교환한 땅을 비웁니다."],
      [159,[["walltransform"],["batteringram"]],"월 트랜스폼으로 크리처를 같은 속성 방어형 크리처로 바꾸고, 배터링 램의 방어형 100% 즉사로 바로 쓰러뜨립니다."]
    ]
  };
  // Resolves siteComboData for one edition. Card-category groups keep only creatures that can hold the combo's items.
  function siteCombos(edition,cards,canEquip){
    const usable=cards.filter(c=>!c.unlisted&&!c.catalogOnly&&!c.generatedOnly),byName=new Map(usable.map(c=>[key(c),c]));
    const text=c=>c.catalog?.ability||'',creature=c=>c.kind==='creature';
    // A form that only appears by evolving or transforming is reached through the cards that name it.
    const generated=new Map(cards.filter(c=>!c.unlisted&&c.generatedOnly&&c.catalog).map(c=>[key(c),c]));
    const names=n=>cards.filter(c=>!c.unlisted&&c.catalog&&text(c).toLowerCase().includes(generated.get(n).catalog.name.toLowerCase()));
    const sources=(n,seen=new Set([n]))=>names(n).flatMap(c=>byName.has(key(c))?[key(c)]:generated.has(key(c))&&!seen.has(key(c))?sources(key(c),seen.add(key(c))):[]);
    const directDamage=c=>c.kind==='spell'&&Number((text(c).match(/Deals (\d+) damage to target/i)||[])[1])>=20;
    const is={
      first:c=>creature(c)&&c.first&&key(c)!=='nike',
      regenerate:c=>creature(c)&&c.regenerate,
      scrollWard:c=>creature(c)&&(c.neutralizeScroll||/(Neutralizes|Reflects)[^/]*Scroll/i.test(text(c))),
      critical:c=>creature(c)&&/Critical Hit/i.test(text(c)),
      deadly:c=>creature(c)&&/Instant Death|Attack Bonus/i.test(text(c)),
      immediate:c=>creature(c)&&(c.immediate||/Can move to any/i.test(text(c))),
      armor:c=>c.kind==='item'&&c.category==='armor',
      firstItem:c=>c.kind==='item'&&(c.first||/Attacks First/i.test(text(c))),
      massDamage:c=>c.kind==='spell'&&key(c)!=='insectswarm'&&/damage to all/i.test(text(c)),
      directDamage,
      compress:c=>['find','windofhope'].includes(key(c)),
      mutual:c=>['livingbomb','sulfurousballoon','flyingpuffer'].includes(key(c))
    };
    return (siteComboData[edition]||[]).flatMap(([site,raw,hint])=>{
      const items=raw.flat().map(n=>byName.get(n)).filter(c=>c?.kind==='item');
      const fits=c=>!creature(c)||!items.length||items.some(item=>canEquip(c,item));
      const groups=raw.map(group=>[...new Set(group.flatMap(n=>n[0]==='@'?usable.filter(c=>is[n.slice(1)](c)&&fits(c)).map(key):byName.has(n)?[n]:generated.has(n)?sources(n):[]))]);
      return groups.every(group=>group.length)?[{groups,hint,site}]:[];
    });
  }
  const revoltCombos=[
    {cards:['cockatrice','batteringram'],hint:'일반 공격이 명중하면 상대를 스톤 월로 바꾸고, 방어형 즉사 효과가 이어집니다.'},
    {cards:['tetrarm','chillingblast'],hint:'보유한 수·풍 영지로 두루마리 ST를 만들고 연속 두 번 공격합니다.'},
    {cards:['tetrarm','spectresrobe'],hint:'로브가 높인 전투 ST를 같은 전투의 두 타격에 모두 적용합니다.'},
    {cards:['tetrarm','twinspike'],hint:'첫 타격에 살아남은 상대를 테트라암으로 바꾸고 변신한 상대에게 한 번 더 공격합니다.'},
    {cards:['triton','soulray'],hint:'두루마리 강타로 공격합니다. 살아남으면 소울 레이가 돌아오고 카드도 한 장 뽑습니다.'},
    {cards:['wonderwall','magussmirror'],hint:'네 속성의 일반 공격을 막고 두루마리 공격을 상대에게 반사합니다.'},
    {cards:['sulfurousballoon','necroscarab'],hint:'격파되면 상대에게 HP 40 피해를 주고 스켈레톤으로 살아납니다.'},
    {cards:['sulfurousballoon','stormcauser'],hint:'전투 ST를 크게 높입니다. 약해진 벌룬이 격파되면 상대에게 HP 40 피해를 줍니다.'},
    {cards:['caitsith','buckler'],hint:'기본 ST가 40 이상인 상대는 캣 시스가, 30 이하인 상대는 버클러가 일반 공격을 막습니다.'}
  ];
  return {rules,type,worlds,activeWorld,turnSlot,turnTick,key,hasElement,sameElements,matchesTerrain,territoryType,damageSpells,allied,clear,enchanted,levelLocked,recipes,revoltCombos,beginsCombos,sagaCombos,siteCombos,matches,planner};
})();
if(typeof module!=='undefined')module.exports=CepterCombos;
