const Pit = (() => {
  const D=typeof require==='function'?require('./cloverpit-data.js'):PitData
  const C=typeof require==='function'?require('./cloverpit-catalog.js'):PitCatalog
  const P=typeof require==='function'?require('./cloverpit-progress.js'):PitProgress
  const factory=typeof require==='function'?require('./cloverpit-effects.js'):pitEffects
  Object.assign(D.charms,C.items)
  D.offers.sacred='성령 부적을 하나 받고 지갑의 절반을 잃는다'
  Object.assign(D.offers,{discount:'다음 재입고까지 가격 −2',energy:'장착한 부적을 모두 충전',jack:'잭팟 가치 두 배',trait:'장착 부적 하나에 무작위 특성 부여',strong:'무늬 배율 +3',pattern:'패턴 배율 +1',again:'모든 패턴을 한 번 더 정산',long:'네 칸 이상 패턴 가치 두 배'})
  ;D.symbols.forEach((v,i)=>D.offers['weight'+i]=v+' 빈도 +1')
  D.offers.curse='사악한 부적을 하나 받고 코인이 0이 된다'
  D.offers.line='세 칸 이하 패턴 가치 두 배'
  Object.assign(D.offers,{short1:'세 칸 이하 패턴 가치 +기본값',long1:'네 칸 이상 패턴 가치 +기본값',
    tr_florid:'장착 부적 하나에 호사 특성',tr_avid:'장착 부적 하나에 열망 특성',tr_amb:'장착 부적 하나에 야망 특성',tr_repeat:'장착 부적 하나에 강박 특성',tr_bet:'장착 부적 하나에 승부사 특성',tr_spec:'장착 부적 하나에 투기 특성',
    shiny:'진열 부적 전부에 특성 부여, 장착 부적 하나에 기만',crypt:'티켓 두 배, 코인 0',free:'진열 부적 둘이 무료, 티켓 0',head:'다른 선택지를 모두 발동, 장착 부적 하나에 기만',money:'코인 두 배, 티켓 0',
    mould:'체리와 레몬 빈도 절반, 장착 부적 하나에 기만',day:'클로버와 종 빈도 절반',bet3:'다이아·보물·세븐 빈도 절반',
    fast:'충전 부적의 필요 충전량 −1 (최소 1)',heal:'진열 부적 전부에 특성 부여, 하나는 무료'})
  // Relative odds by rarity: uncommon 15%, rare 35%, legendary 75% less often than common.
  const odds={space:.85,short1:.85,long1:.85,gem:.85,seven:.85,weight2:.85,weight3:.85,weight4:.65,weight5:.65,weight6:.25,
    tr_florid:.65,tr_bet:.65,tr_avid:.25,tr_amb:.25,tr_repeat:.25,tr_spec:.25,
    shiny:.25,head:.25,mould:.25,day:.65,bet3:.85,fast:.65,heal:.85,again:.25,line:.85,long:.85}
  const limits={space:1,fast:2,again:1}
  D.endings.apocalypse=['종말','승강기의 전광판이 꺼진다. 눈을 뜨면 첫 고지서가 돌아와 있다. 이번에는 탁자 위 부적들이 그대로다.']
  const encode=s=>JSON.stringify(s,(_,v)=>typeof v==='bigint'?v+'n':v)
  const decode=s=>JSON.parse(s,(_,v)=>typeof v==='string'&&/^-?\d+n$/.test(v)?BigInt(v.slice(0,-1)):v)
  const has=(s,id)=>s.bag.includes(id)
  function rand(s){
    s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
    return s.seed/4294967296
  }
  function draw(s,list,n,weight=()=>1){
    const pool=list.slice(),out=[]
    while(pool.length&&out.length<n){
      let v=rand(s)*pool.reduce((a,x)=>a+weight(x),0)
      const i=pool.findIndex(x=>(v-=weight(x))<0)
      out.push(...pool.splice(i,1))
    }
    return out
  }
  const canEase=s=>!s.end&&s.memory==='plain'&&s.day===1&&!s.total&&!s.spins&&s.left===3&&!s.bank
  const debt=s=>(s.memory==='grand'?2n:1n)*(s.memory==='wounds'?1n:2n)*(1n<<BigInt(s.fx?.doublings||0))*BigInt(s.day===1&&s.memory==='plain'&&s.firstAid?60:s.day===2&&s.memory==='plain'&&s.firstAid&&s.secondAid?170:D.debts[Math.min(s.day,D.debts.length)-1])*1000n**BigInt(Math.max(0,s.day-D.debts.length))*BigInt(100+5*(s.tax||0)+(s.fx?.extraDebt||0))/200n
  const costAt=d=>BigInt(D.prices[d-1]??120+8*(d-16))
  const cost=s=>costAt(s.day)
  const reward=s=>3n*costAt(s.day+1)
  const payment=s=>({
    coins:reward(s)*BigInt(1+s.left),
    tickets:(4*s.left+3*X.count(s,'florid'))*(has(s,'evil')?2:1),
    nextCost:costAt(s.day+1)
  })
  const rate=s=>Math.max(0,(s.rate+(has(s,'bank')?12:0)+X.extraRate(s))*(has(s,'evil')?2:1))
  const interest=s=>s.bank*BigInt(rate(s))/100n
  const risk=s=>s.day<3?0:Math.min(30,(s.risk+X.extraRisk(s)+(s.usedNext.includes('die')?20:0))*(has(s,'evil')?2:1)*(s.memory==='recovery'?2:1)*(s.memory==='important'&&s.spins?(s.award===1?2:.5):1))
  function reroll(s){
    if(X.init(s).free)return 0n
    let c=D.restocks[s.day-1]?BigInt(D.restocks[s.day-1]):debt(s)/16n
    for(let i=0;i<s.rolls;i++)c=(c*12n+9n)/10n
    return c/(has(s,'fraud')?2n:1n)
  }
  // 666 never appears before the third deadline, so these charms do nothing until then.
  const sixGuards=['rosary','bible','beads']
  const idleNow=(s,k)=>s.day<3&&sixGuards.includes(k)
  const phoneCost=s=>Math.max(1,s.day-1)+(X.init(s).daily.phoneRolls||0)
  const extra=['cold','wounds','sacrifices','desperate','important','dunce','expensive','recovery']
  const lockNote=k=>({mint:'2기한 납부',bank:'5기한 납부',lucky:'일반 결말',grand:'일반 결말',white:'지상층 결말'})[k]||(extra.includes(k)?'서랍 두 칸 열기':'')
  const unlocked=m=>['plain',...(m.best>=2?['mint']:[]),...(m.best>=5?['bank']:[]),...(m.loop?['lucky','grand']:[]),...(m.dawn?['white']:[]),...(m.drawers>=2?extra:[])]
  const fresh=()=>({drawers:0,bones:0,best:0,runs:0,loop:false,dawn:false,seen:[],high:0n})
  const note=(s,t)=>{s.msg=t;s.log.unshift(t);s.log.length=Math.min(40,s.log.length)}
  const X=factory(C,D,{applyOffer,risk,rand,draw,has,interest,debt,matches,finish,note,P,settle,stats})
  const stock=s=>X.stock(s)
  function start(meta=fresh(),memory='plain',seed=Date.now()){
    if(!unlocked(meta).includes(memory))throw Error('잠긴 기억')
    const s={version:1,meta,memory,seed:seed>>>0,day:1,left:3,spins:0,total:0,today:0,
      cash:13n,bank:memory==='wounds'?15n:0n,pot:0n,tickets:({mint:4,cold:12,expensive:4})[memory]||0,rate:memory==='bank'?15:7,
      luck:memory==='lucky'?3:0,risk:1.5,scale:memory==='white'?3n:1n,short:1n,calendar:1,
      values:[2n,2n,3n,3n,5n,5n,7n],bag:[],slots:memory==='sacrifices'?6:7,used:[],usedNext:[],rolls:0,stash:null,
      grid:[1,3,4,0,2,6,6,6,6,6,2,0,5,3,1],hits:[],log:[],calls:[],call:null,red:false,
      refused:0,pact:false,white:false,parts:0,keys:0,opened:false,skull:false,tax:0,keyDay:0,shelves:Array.from({length:meta.bones||0},()=>"bone"),door:false,end:null,won:false,bonusAt:2,receipt:''}
    meta.bones=0;meta.drawers??=0
    s.bag=meta.carry||[];delete meta.carry;X.init(s)
    if(memory==='dunce'){s.fx.halve=Array(7).fill(0);for(const i of draw(s,[0,1,2,3,4,5,6],2))s.fx.halve[i]=1}
    if(memory==='desperate')s.fx.free=2
    s.slots=Math.max(s.slots,s.bag.length+Number(has(s,'double'))+Number(has(s,'mega')));P.prepare(s);meta.runs++;s.offset=Math.floor(rand(s)*5);stock(s);note(s,'첫 납부액은 '+fmt(debt(s))+' 코인. 스핀 묶음을 골라라.')
    return s
  }
  function restart(s,memory,seed){
    if(s.end==='apocalypse')memory=s.memory
    s.meta.bones=s.shelves.length
    return start(s.meta,memory,seed)
  }
  function piece(s){
    if(s.skull&&s.parts===4&&!s.keyDay)s.keyDay=Math.max(8,s.day+3)
  }
  function spawnBone(s){
    if(!s.meta.drawers||s.parts+s.shelves.filter(x=>x==='bone').length>=4)return
    if(s.shelves.length>=s.meta.drawers){
      const i=s.shelves.findIndex(x=>x!=='bone');if(i<0)return
      s.shelves.splice(i,1)
    }
    s.shelves.push('bone')
  }
  function stats(s){
    const h=k=>has(s,k)
    return X.modify(s,{
      weights:[13+24*h('stem'),13+24*h('peel'),10+24*h('herb'),10+24*h('bell'),8+16*h('crown'),8+16*h('crown'),5+24*h('seven')].map((w,i)=>w-[13,13,10,10,8,8,5][i]*(1-.5**(s.fx?.halve?.[i]||0))),
      values:s.values.map((v,i)=>(v+BigInt([2,2,3,3,5,5,7][i]*(s.fx?.round.mushroom||0)))*BigInt([h('jam')?3:1,h('mint')?4:1,h('stone')?5:1,h('neon')?10:1][Math.floor(i/2)])),
      luck:s.luck+3*h('horseshoe')+8*h('relic')+7*s.usedNext.includes('hand')
    })
  }
  function packages(s){
    const paid=Number(s.cash/cost(s)>7n?7n:s.cash/cost(s))
    return (paid<=3?[paid]:[3,paid]).map(n=>({price:BigInt(n)*cost(s),count:Math.max(1,Math.max(1,n)+2*has(s,'spring')+2*has(s,'food')+X.j(s,'spins')),tickets:n>0&&n<=3?2:1}))
  }
  function matches(grid){
    const all=D.patterns.filter(p=>grid[p.cells[0]]<7&&p.cells.every(i=>grid[i]===grid[p.cells[0]]))
    return all.filter(p=>!all.some(q=>q.name!=='잭팟'&&q.cells.length>p.cells.length&&p.cells.every(i=>q.cells.includes(i))))
  }
  function natural(s,luck){
    if(has(s,'sad'))return 0
    const t=s.total,roll=n=>Math.floor(rand(s)*n)
    let b=0
    if(s.day===1){
      if(t>1&&(t+(s.offset||0)+1)%(4+Math.floor(t/6))===0)b=[4,5,6,6,7,8][roll(6)]
    }else if(t>=s.bonusAt){
      b=(t%3===0?5:3)+roll(3)+(t%7===0?7+roll(3):0)
      s.bonusAt=t+4+s.day-1+roll(2)
    }
    if(s.fx.miss>=4)b+=s.fx.miss+1
    if(luck>=1&&luck<=4&&roll(2)===0)b+=1+roll(2)
    if((luck===5||luck===6)&&roll(4)===0||luck===7&&roll(6)===0)b++
    return b
  }
  function generate(s){
    X.pre(s)
    const {weights,luck}=stats(s),pick=()=>draw(s,[0,1,2,3,4,5,6],1,i=>weights[i])[0]
    const grid=Array.from({length:15},pick),indices=grid.map((_,i)=>i)
    const boost=natural(s,luck)
    const lucky=pick()
    for(const i of draw(s,indices,luck+boost))grid[i]=lucky
    X.shape(s,grid,pick)
    const forced=s.fx.force>0||has(s,'desire')&&s.left>1&&s.spins===1
    if(s.fx.force>0&&s.day>=3)s.fx.force--
    const count=s.day<3?0:forced||rand(s)*100<risk(s)?3:rand(s)<.06?2:rand(s)<.075?1:0
    for(const i of draw(s,indices,count))grid[i]=s.white?8:7
    if(count===3)X.special(s,grid,pick)
    return {grid,boost}
  }
  function score(s,grid,boost=0){
    const h=k=>has(s,k),armed=k=>s.usedNext.includes(k)
    s.grid=grid;s.hits=[];s.receipt='';X.init(s).mods=[]
    if(grid.filter(x=>x>=7).length===3){
      s.won=false
      if(s.white){P.record(s,'run:sixes');spawnBone(s);s.pot*=2n;s.red=true;return '999 · 라운드 상금 두 배'}
      if(h('rosary')){s.bag.splice(s.bag.indexOf('rosary'),1);return '666 · 묵주가 부서져 손실을 막았다.'}
      P.record(s,'loss',s.pot+(s.day>=7?s.cash:0n),true);P.record(s,'run:sixes')
      if(s.fx.lastSpin??(s.spins===1))P.record(s,'lastSix')
      s.fx.round.lost=(s.fx.round.lost||0n)+s.pot+(s.day>=7?s.cash:0n);spawnBone(s);s.red=true;s.pot=0n;if(s.day>=7)s.cash=0n
      return s.day>=7?'666 · 지갑과 상금을 잃었다.':'666 · 라운드 상금을 잃었다.'
    }
    const {values}=stats(s)
    const mult=[s.scale,s.calendar,h('mirror')?3:1,h('halo')?12:1,h('purse')?1+Math.floor(s.tickets/4):1,
      h('reel')?1+s.today:1,h('last')&&s.spins===1?5:1,h('heart')&&s.won?4:1,armed('cell')?5:1,armed('die')?6:1]
      .reduce((a,b)=>a*BigInt(b),1n)
    let sum=0n
    X.beforeScore(s,grid)
    const patterns=X.patterns(s,grid)
    for(const p of patterns){
      const id=grid[p.cells[0]],i=s.hits.length,short=p.cells.length===3
      const factor=BigInt(p.m*(h('lens')?i+1:1)*(h('echo')&&!i?3:1))*
        (short?s.short*BigInt(1+(s.fx.shortAdd||0))*(h('ruler')?3n:1n):BigInt(1+(s.fx.longAdd||0))*(h('wire')?6n:1n))
      const amount=X.payout(s,p,id,values[id]*mult*factor*(p.name==='잭팟'?s.fx.jackValue||1n:1n)*(short?1n:s.fx.long||1n),i,patterns.length)
      if(id===2&&h('press'))s.tickets++
      s.hits.push({...p,id,amount});sum+=amount
    }
    P.scored(s);sum+=X.afterScore(s,grid)
    if(s.memory==='recovery'&&s.fx.round.lost&&s.hits.some(p=>p.name==='잭팟')){sum+=s.fx.round.lost;s.fx.round.lost=0n}
    s.won=sum>0n;s.pot+=sum
    if(sum>s.meta.high)s.meta.high=sum
    return (boost?'행운 +'+boost+' · ':'')+(sum?s.hits.length+'개 패턴  +'+fmt(sum):'당첨 없음')
  }
  function fmt(n){const t=String(n);return t.length>14?t[0]+'.'+t.slice(1,4)+'e'+(t.length-1):n.toLocaleString('ko-KR')}
  function ring(s,keep=false){
    const viewed=keep&&!!s.call?.viewed
    const kind=viewed?s.call.kind:s.white?'white':s.red||[3,7].includes(s.day)?'red':'normal'
    const x=X.init(s),picked=x.picked||{}
    const pool=(kind==='white'?['strong','pattern','line','long','fast','heal','again']:
      kind==='red'?['shiny','crypt','free','head','money','mould','day','bet3']:['fruit','green','gem','seven','space','tickets','short1','long1','discount','energy','jack',...(s.bag.length?['tr_florid','tr_avid','tr_amb','tr_repeat','tr_bet','tr_spec']:[]),...D.symbols.map((_,i)=>'weight'+i)])
      .filter(k=>(picked[k]||0)<(limits[k]||Infinity)&&!(k==='again'&&s.fx.again))
    const bonus=kind==='white'?'sacred':kind==='red'?'curse':null
    const choices=draw(s,pool.filter(k=>!x.avoid.includes(k)),3+Number(has(s,'diary')),k=>odds[k]||1)
    if(bonus&&!x.avoid.includes(bonus))choices.push(bonus)
    s.call={kind,choices,viewed}
  }
  function pickup(s){
    if(!s.call)return false
    if(!s.call.viewed&&s.call.kind==='red'&&!s.pact&&s.refused>=3){
      s.white=true
      if(s.door)s.door='white'
      ring(s)
      note(s,'디스크가 뒤집혔다. 수화기가 하얗게 변하고 숫자가 999로 바뀐다.')
    }
    s.red=false;s.call.viewed=true
    return true
  }
  function answer(s,k){
    if(!s.call||k!=='skip'&&!s.call.choices.includes(k)||!pickup(s))return false
    const c=s.call
    if(!(k==='skip'||c.choices.includes(k)))return false
    if(k==='gift'&&(!['relic','halo'].some(id=>!has(s,id))||s.bag.length>=X.slots(s)))return false
    if(c.kind==='red'){if(k==='skip')s.refused++;else s.pact=true}
    if(has(s,'barathrum')&&k!=='skip'&&!s.fx.avoid.length)s.fx.avoid.push(k)
    for(let repeat=0;repeat<(has(s,'mega')?2:1);repeat++)applyOffer(s,k)
    if(k!=='skip'){s.fx.picked??={};s.fx.picked[k]=(s.fx.picked[k]||0)+1}
    if(k!=='skip')P.record(s,'answer')
    else if(c.viewed){P.record(s,'ignored');s.fx.ignored=(s.fx.ignored||0)+1}
    s.calls.push(s.day+'기한 · '+(D.offers[k]||'통화를 거절했다.'));s.call=null;note(s,s.calls.at(-1));return true
  }
  function applyOffer(s,k){
    if(k==='gift'){
      const id=['relic','halo'].find(x=>!has(s,x))
      if(!id||s.bag.length>=X.slots(s))return false
      collect(s,id);s.shop=s.shop.filter(x=>x!==id)
    }
    switch(k){
      case 'sacred':case 'curse':{
        const id=draw(s,Object.keys(C.items).filter(j=>C.items[j][5]===(k==='curse'?'사악':'성령')&&!has(s,j)),1)[0]
        if(id){X.give(s,id);if(k==='sacred')s.cash/=2n;else s.cash=0n}
        break
      }
      case 'fruit':case 'green':case 'gem':case 'seven':
        s.values=s.values.map((v,i)=>Math.floor(i/2)===['fruit','green','gem','seven'].indexOf(k)?v*(k==='seven'?3n:2n):v);break
      case 'discount':s.fx.discount=(s.fx.discount||0)+2;break
      case 'energy':X.recharge(s,99);break
      case 'jack':s.fx.jackValue=(s.fx.jackValue||1n)*2n;break
      case 'trait':if(s.bag.length)s.fx.traits[draw(s,s.bag,1)[0]]=draw(s,Object.keys(C.traits).filter(t=>t!=='devious'),1)[0];break
      case 'strong':s.fx.sm+=3n;break
      case 'short1':s.fx.shortAdd=(s.fx.shortAdd||0)+1;break
      case 'long1':s.fx.longAdd=(s.fx.longAdd||0)+1;break
      case 'tr_florid':case 'tr_avid':case 'tr_amb':case 'tr_repeat':case 'tr_bet':case 'tr_spec':if(s.bag.length)s.fx.traits[draw(s,s.bag,1)[0]]=k.slice(3);break
      case 'shiny':for(const id of s.shop)s.fx.offer[id]=draw(s,Object.keys(C.traits),1)[0];devious(s);break
      case 'heal':for(const id of s.shop)s.fx.offer[id]=draw(s,Object.keys(C.traits).filter(t=>t!=='devious'),1)[0];s.fx.gratis=draw(s,s.shop,1);break
      case 'crypt':s.tickets*=2;s.cash=0n;break
      case 'money':s.cash*=2n;s.tickets=0;break
      case 'free':s.fx.gratis=draw(s,s.shop,2);s.tickets=0;break
      case 'head':for(const o of (s.call?.choices||[]).filter(o=>o!=='head'))applyOffer(s,o);devious(s);break
      case 'mould':halve(s,[0,1]);devious(s);break
      case 'day':halve(s,[2,3]);break
      case 'bet3':halve(s,[4,5,6]);break
      case 'fast':s.fx.fast=(s.fx.fast||0)+1;break
      case 'pattern':s.fx.pm++;break
      case 'again':s.fx.again=(s.fx.again||0)+1;break
      case 'long':s.fx.long=(s.fx.long||1n)*2n;break
      default:if(k.startsWith('weight')){s.fx.weights??=Array(7).fill(0);s.fx.weights[Number(k.at(-1))]+=8}break
      case 'space':s.slots++;break
      case 'rate':s.rate+=5;break
      case 'tickets':s.tickets+=5;break
      case 'luck':s.luck+=2;break
      case 'line':s.short*=2n;break
      case 'greed':s.scale*=4n;s.risk+=5;break
      case 'blood':s.luck+=5;s.rate-=5;break
      case 'deal':s.tickets+=12;s.risk+=8;break
      case 'light':s.scale*=8n;break
      case 'sky':s.luck+=6;break
      case 'peace':s.rate+=25;break
    }
  }
  function devious(s){if(s.bag.length)s.fx.traits[draw(s,s.bag,1)[0]]='devious'}
  function halve(s,ids){s.fx.halve??=Array(7).fill(0);for(const i of ids)s.fx.halve[i]++}
  function collect(s,k){s.bag.push(k);if(!s.meta.seen.includes(k))s.meta.seen.push(k)}
  function finish(s,id){
    P.record(s,'drawers',s.meta.drawers,true)
    if(id==='fall')P.record(s,'falls')
    if(id==='dawn'){s.meta.wall=(s.meta.wall||0)+1;P.record(s,'ascent')}
    if(['loop','dawn'].includes(id)){P.record(s,'escape');if(s.memory==='grand')P.record(s,'grand')}
    s.end=id;s.scene=0;if(id!=='fall')s.meta[id]=true
    note(s,D.endings[id][0])
  }
  // Spending, instant charms and surgery can change solvency after the last spin.
  function reconcile(s,now=Date.now()){
    if(s.end)return
    if(s.expires&&now>=s.expires){finish(s,'fall');return}
    if(s.left||s.bank+s.cash>=debt(s)){delete s.expires;return}
    if(s.expires&&!has(s,'ankh'))return
    if(!X.rescue(s))s.expires??=now+15000
  }
  function settle(s){
    s.spins=0;s.usedNext=[];s.fx.certain=false
    const bonus=interest(s)*(has(s,'vault')?2n:1n),t=s.memory==='cold'?0:(s.award+Number(has(s,'stamp')))*(has(s,'evil')?2:1)
    s.receipt='정산 +'+fmt(s.pot)+' · 이자 +'+fmt(bonus)+' · 티켓 +'+t
    s.log.unshift(s.receipt);s.cash+=s.pot+bonus;s.tickets+=t;X.roundEnd(s);s.pot=0n;s.left--
    if(s.call&&!s.call.viewed&&s.call.kind!==(s.white?'white':s.red||[3,7].includes(s.day)?'red':'normal'))ring(s)

  }
  function act(s,a,k,now=Date.now()){
    P.prepare(s)
    const before=new Set(Object.keys(P.rules).filter(id=>P.open(s,id)))
    const changed=applyAction(s,a,k,now)
    if(changed){
      reconcile(s,now)
      for(const [key,n] of Object.entries({tickets:s.tickets,risk:risk(s),space:Number(X.slots(s)>7),deed:Number(has(s,'deed')),cards:Number(['plain','mint','bank','lucky','grand','white'].every(k=>unlocked(s.meta).includes(k)))}))P.record(s,key,n,true)
      for(const v of stats(s).values)P.record(s,'value',v,true)
      const opened=Object.keys(P.rules).filter(id=>!before.has(id)&&P.open(s,id))
      if(opened.length){s.unlock=opened.map(id=>C.items[id][0]).join(' · ');s.log.unshift('해금 · '+s.unlock)}else delete s.unlock
    }
    return changed
  }
  function applyAction(s,a,k,now){
    if(s.end)return false
    const x=X.init(s)
    if(s.expires&&now>=s.expires){finish(s,'fall');return true}
    if(a==='firstAid'&&canEase(s)){
      s.firstAid=!s.firstAid
      if(!s.firstAid)delete s.secondAid
      return true
    }
    if(a==='secondAid'&&s.firstAid&&canEase(s)){
      s.secondAid=!s.secondAid
      return true
    }
    if(a==='toilet'&&!s.spins&&['small','large'].includes(k)){P.record(s,k);note(s,D.charms[k][0]+' 해금 · 물이 내려간다.');return true}
    if(a==='filter'&&['혼합','원작','기존'].includes(k)){x.filter=k;return true}
    if(a==='fuse')return X.fuse(s,String(k).split(','))
    if(a==='pickup')return !s.spins&&pickup(s)
    if(a==='phoneRoll'&&!s.spins&&s.call&&s.tickets>=phoneCost(s)){s.tickets-=phoneCost(s);x.phone++;x.daily.phoneRolls=(x.daily.phoneRolls||0)+1;ring(s,true);return true}
    if(a==='activate'&&s.spins){
      let fired=false
      for(const id of [...s.bag].sort((a,b)=>Number(a==='sacrifice')-Number(b==='sacrifice'))){
        if(X.cap(id))fired=X.use(s,id)||fired
        else if(D.charms[id][4]&&!s.used.includes(id))fired=act(s,'use',id)||fired
      }
      if(fired){if(has(s,'alien'))x.doublings=(x.doublings||0)+1;P.record(s,'button');note(s,'빨간 버튼 · 충전된 부적 발동')}
      return fired
    }
    if(a==='use'&&X.cap(k)){const ok=X.use(s,k);if(ok&&has(s,'alien'))x.doublings=(x.doublings||0)+1;return ok}
    if(a==='start'&&!s.spins&&s.left){
      const p=packages(s)[Number(k)];if(!p)return false
      s.cash-=p.price;s.spins=p.count;s.award=p.tickets;s.used=[];s.won=false;s.receipt='';s.hits=[]
      note(s,'레버를 당겨라. 남은 스핀 '+s.spins)
    }else if(a==='spin'&&s.spins){
      if(!x.round.turn)s.red=false
      s.total++;s.today++;x.lastSpin=s.spins===1
      const {grid,boost}=generate(s)
      note(s,score(s,grid,boost));s.usedNext=[];x.certain=false;s.spins--
      if(!s.spins)settle(s)
    }else if(a==='use'&&s.spins&&has(s,k)&&D.charms[k][4]&&!s.used.includes(k)){
      s.used.push(k);s.usedNext.push(k);note(s,D.charms[k][0]+' 준비 완료')
    }else if(s.spins)return false
    else if(a==='deposit'){
      if(!/^\d+$/.test(String(k)))return false
      const n=BigInt(k);if(n<=0n||n>s.cash)return false
      s.cash-=n;s.bank+=n;note(s,fmt(n)+' 코인을 입금했다.')
    }else if(a==='pay'&&s.bank>=debt(s)){
      const {tickets:t,coins:b}=payment(s)
      if(s.call?.viewed){if(s.call.kind==='red')s.refused++;P.record(s,'ignored');x.ignored=(x.ignored||0)+1}
      P.record(s,'skip',s.left)
      if(s.day===1)s.bonusAt=s.total+1+Math.floor(rand(s)*5)
      s.bank-=debt(s);s.cash+=b;s.tickets+=t;X.paid(s)
      if(has(s,'clock'))s.calendar+=s.left
      if(!s.opened&&s.meta.drawers<4&&s.day>=5+s.meta.drawers)s.keys=1
      s.tax=s.parts+Number(s.skull)
      s.shelves=s.shelves.filter(x=>x!=='bone')
      if(s.skull){
        const pool=X.pool(s)
        s.shelves.push(...draw(s,pool,Math.min(s.tax,s.meta.drawers-s.shelves.length)))
      }
      s.meta.best=Math.max(s.meta.best,s.day);s.day++;s.left=3;s.today=0;s.rolls=0;s.receipt=''
      ring(s);stock(s);note(s,'납부 완료 · 보상 '+fmt(b)+' 코인, 티켓 '+t+'장. 전화가 울린다.')
    }else if(a==='buy'){return X.buy(s,k)
    }else if(a==='roll'&&s.cash>=reroll(s)){
      s.cash-=reroll(s);if(x.free)x.free--;s.rolls++;P.record(s,'run:roll');stock(s);note(s,'진열대가 돌아갔다.')
    }else if(a==='sell'&&has(s,k)){
      s.tickets+=X.sale(s,k);X.remove(s,k,'sell');note(s,'부적을 팔았다.')
    }else if(a==='store'&&has(s,k)&&s.shelves.length<s.meta.drawers&&!s.shelves.includes(k)){
      if(k.startsWith('photo'))delete x.daily[k]
      s.bag.splice(s.bag.indexOf(k),1);s.shelves.push(k);note(s,'서랍에 넣었다. 다음 판에는 조각으로 변한다.')
    }else if(a==='take'&&s.shelves.includes(k)&&k!=='bone'&&!has(s,k)&&s.bag.length<X.slots(s)){
      s.shelves.splice(s.shelves.indexOf(k),1);collect(s,k);s.shop=s.shop.filter(x=>x!==k);note(s,'보관한 부적을 꺼냈다.')
    }else if(a==='bone'&&s.shelves.includes('bone')&&s.parts<4){
      s.shelves.splice(s.shelves.indexOf('bone'),1);X.limbs(s).push([0,1,2,3].find(i=>!s.limbs.includes(i)));s.parts++;if(!s.meta.seen.includes('corpse'))s.meta.seen.push('corpse');piece(s);note(s,'조각을 장착했다. 다음 기한부터 빚 +5%.')
    }else if(a==='skull'&&!s.skull&&s.meta.drawers===4&&s.tickets>=1){
      s.tickets--;s.skull=true;if(!s.meta.seen.includes('skullPart'))s.meta.seen.push('skullPart');piece(s);note(s,'두개골을 장착했다. 다음 기한부터 빚 +5%.')
    }else if(a==='answer')return answer(s,k)
    else if(a==='drawer'&&s.keys){
      s.keys--;s.meta.drawers++;s.opened=true;note(s,'서랍 한 칸이 영구적으로 열렸다.')
    }else if(a==='key'&&s.keyDay&&s.day>s.keyDay&&!s.door){s.door=s.white?'white':'red';note(s,'해골 열쇠를 집었다.')}
    else if(a==='exit'&&s.door)finish(s,s.door==='white'?'dawn':'loop')
    else if(a==='fall'&&!s.left&&s.bank+s.cash<debt(s))finish(s,'fall')
    else return false
    return true
  }
  return {X,C,P,idleNow,natural,reconcile,start,restart,fresh,act,encode,decode,stats,matches,score,generate,canEase,debt,cost,reward,payment,rate,interest,risk,reroll,phoneCost,lockNote,packages,unlocked,fmt}
})()
if(typeof module!=='undefined')module.exports=Pit
