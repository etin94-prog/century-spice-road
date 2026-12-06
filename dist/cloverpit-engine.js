const Pit = (() => {
  const D=typeof require==='function'?require('./cloverpit-data.js'):PitData
  const C=typeof require==='function'?require('./cloverpit-catalog.js'):PitCatalog
  const factory=typeof require==='function'?require('./cloverpit-effects.js'):pitEffects
  Object.assign(D.charms,C.items)
  D.offers.sacred='성령 부적을 하나 받는다'
  D.offers.curse='사악한 부적을 하나 받는다'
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
  const debt=s=>BigInt(D.debts[Math.min(s.day,D.debts.length)-1])*1000n**BigInt(Math.max(0,s.day-D.debts.length))*BigInt(100+5*(s.tax||0)+(s.fx?.extraDebt||0))/100n
  const cost=s=>BigInt(D.prices[s.day-1]??215+50*(s.day-13))
  const reward=s=>D.rewards[s.day-1]?BigInt(D.rewards[s.day-1]):debt(s)/20n
  const rate=s=>Math.max(0,(s.rate+(has(s,'bank')?12:0)+X.extraRate(s))*(has(s,'evil')?2:1))
  const interest=s=>s.bank*BigInt(rate(s))/100n
  const risk=s=>s.day<3?0:Math.min(30,(s.risk+X.extraRisk(s)+(s.usedNext.includes('die')?20:0))*(has(s,'evil')?2:1))
  const reroll=s=>X.init(s).free?0n:cost(s)*BigInt(2+s.rolls)/(has(s,'fraud')?2n:1n)
  const unlocked=m=>['plain',...(m.best>=2?['mint']:[]),...(m.best>=5?['bank']:[]),...(m.loop?['lucky']:[]),...(m.dawn?['white']:[])]
  const fresh=()=>({drawers:0,bones:0,best:0,runs:0,loop:false,dawn:false,seen:[],high:0n})
  const note=(s,t)=>{s.msg=t;s.log.unshift(t);s.log.length=Math.min(40,s.log.length)}
  const X=factory(C,D,{rand,draw,has,interest,debt,matches,finish,note})
  const stock=s=>X.stock(s)
  function start(meta=fresh(),memory='plain',seed=Date.now()){
    if(!unlocked(meta).includes(memory))throw Error('잠긴 기억')
    const s={version:1,meta,memory,seed:seed>>>0,day:1,left:3,spins:0,total:0,today:0,
      cash:13n,bank:0n,pot:0n,tickets:memory==='mint'?4:0,rate:memory==='bank'?15:7,
      luck:memory==='lucky'?3:0,risk:1.5,scale:memory==='white'?3n:1n,short:1n,calendar:1,
      values:[2n,2n,3n,3n,5n,5n,7n],bag:[],slots:7,used:[],usedNext:[],rolls:0,stash:null,
      grid:[1,3,4,0,2,6,6,6,6,6,2,0,5,3,1],hits:[],log:[],calls:[],call:null,red:false,
      refused:0,pact:false,white:false,parts:0,keys:0,opened:false,skull:false,tax:0,keyDay:0,shelves:Array.from({length:meta.bones||0},()=>"bone"),door:false,end:null,won:false,bonusAt:2,receipt:''}
    meta.bones=0;meta.drawers??=0
    s.bag=meta.carry||[];delete meta.carry;X.init(s);meta.runs++;stock(s);note(s,'첫 납부액은 75 코인. 스핀 묶음을 골라라.')
    return s
  }
  function restart(s,memory,seed){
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
      weights:[13+24*h('stem'),13+24*h('peel'),10+24*h('herb'),10+24*h('bell'),8+16*h('crown'),8+16*h('crown'),5+24*h('seven')],
      values:s.values.map((v,i)=>(v+BigInt([2,2,3,3,5,5,7][i]*(s.fx?.round.mushroom||0)))*BigInt([h('jam')?3:1,h('mint')?4:1,h('stone')?5:1,h('neon')?10:1][Math.floor(i/2)])),
      luck:s.luck+3*h('horseshoe')+8*h('relic')+7*s.usedNext.includes('hand')
    })
  }
  function packages(s){
    const paid=Number(s.cash/cost(s)>7n?7n:s.cash/cost(s))
    return (paid<=3?[paid]:[3,paid]).map(n=>({price:BigInt(n)*cost(s),count:Math.max(1,n)+2*has(s,'spring')+2*has(s,'food'),tickets:n>0&&n<=3?2:1}))
  }
  function matches(grid){
    const all=D.patterns.filter(p=>grid[p.cells[0]]<7&&p.cells.every(i=>grid[i]===grid[p.cells[0]]))
    return all.filter(p=>!all.some(q=>q.name!=='잭팟'&&q.cells.length>p.cells.length&&p.cells.every(i=>q.cells.includes(i))))
  }
  function generate(s){
    X.pre(s)
    const {weights,luck}=stats(s),pick=()=>draw(s,[0,1,2,3,4,5,6],1,i=>weights[i])[0]
    const grid=Array.from({length:15},pick),indices=grid.map((_,i)=>i)
    let boost=0
    if(s.total>=s.bonusAt){
      boost=4+Math.floor(rand(s)*5);s.bonusAt=s.total+4+Math.min(8,s.day)+Math.floor(rand(s)*2)
    }
    if(has(s,'sad'))boost=0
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
      if(s.white){spawnBone(s);s.pot*=2n;s.red=true;return '999 · 라운드 상금 두 배'}
      if(h('rosary')){s.bag.splice(s.bag.indexOf('rosary'),1);return '666 · 묵주가 부서져 손실을 막았다.'}
      spawnBone(s);s.red=true;s.pot=0n;if(s.day>=7)s.cash=0n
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
      const factor=BigInt(p.m*p.cells.length*(h('lens')?i+1:1)*(h('echo')&&!i?3:1))*
        (short?s.short*(h('ruler')?3n:1n):h('wire')?6n:1n)
      const amount=X.payout(s,p,id,values[id]*mult*factor,i,patterns.length)
      if(id===2&&h('press'))s.tickets++
      s.hits.push({...p,id,amount});sum+=amount
    }
    sum+=X.afterScore(s,grid)
    s.won=sum>0n;s.pot+=sum
    if(sum>s.meta.high)s.meta.high=sum
    return (boost?'행운 +'+boost+' · ':'')+(sum?s.hits.length+'개 패턴  +'+fmt(sum):'당첨 없음')
  }
  function fmt(n){const t=String(n);return t.length>14?t[0]+'.'+t.slice(1,4)+'e'+(t.length-1):n.toLocaleString('ko-KR')}
  function ring(s){
    const kind=s.white?'white':s.red||[3,7].includes(s.day)?'red':'normal'
    const pool=kind==='white'?['light','sky','peace',...(s.bag.length<s.slots&&['halo','relic'].some(k=>!has(s,k))?['gift']:[])]:
      kind==='red'?['greed','blood','deal']:['fruit','green','gem','seven','space','rate','tickets','luck','line']
    const x=X.init(s)
    const bonus=kind==='white'?'sacred':kind==='red'?'curse':null
    const choices=draw(s,pool.filter(k=>!x.avoid.includes(k)),3+Number(has(s,'diary')))
    if(bonus)choices.push(bonus)
    s.call={kind,choices}
  }
  function answer(s,k){
    const c=s.call
    if(!c||!(k==='skip'||c.choices.includes(k)))return false
    if(k==='gift'){
      const id=['relic','halo'].find(x=>!has(s,x))
      if(!id||s.bag.length>=s.slots)return false
      collect(s,id);s.shop=s.shop.filter(x=>x!==id)
    }
    if(c.kind==='red'){if(k==='skip')s.refused++;else s.pact=true}
    if(has(s,'barathrum')&&k!=='skip')s.fx.avoid.push(k)
    for(let repeat=0;repeat<(has(s,'mega')?2:1);repeat++)switch(k){
      case 'sacred':case 'curse':{
        const id=draw(s,Object.keys(C.items).filter(j=>C.items[j][5]===(k==='curse'?'사악':'성령')&&!has(s,j)),1)[0]
        if(id)X.give(s,id)
        break
      }
      case 'fruit':case 'green':case 'gem':case 'seven':
        s.values=s.values.map((v,i)=>Math.floor(i/2)===['fruit','green','gem','seven'].indexOf(k)?v*(k==='seven'?3n:2n):v);break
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
    s.calls.push(s.day+'기한 · '+(D.offers[k]||'통화를 거절했다.'));s.call=null;note(s,s.calls.at(-1));return true
  }
  function collect(s,k){s.bag.push(k);if(!s.meta.seen.includes(k))s.meta.seen.push(k)}
  function finish(s,id){
    s.end=id;if(id!=='fall')s.meta[id]=true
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
  function act(s,a,k,now=Date.now()){
    const changed=applyAction(s,a,k,now)
    if(changed)reconcile(s,now)
    return changed
  }
  function applyAction(s,a,k,now){
    if(s.end)return false
    const x=X.init(s)
    if(s.expires&&now>=s.expires){finish(s,'fall');return true}
    if(a==='filter'&&['혼합','원작','기존'].includes(k)){x.filter=k;return true}
    if(a==='fuse')return X.fuse(s,String(k).split(','))
    if(a==='phoneRoll'&&!s.spins&&s.call&&s.tickets>0){s.tickets--;x.phone++;ring(s);return true}
    if(a==='activate'&&s.spins){
      let fired=false
      for(const id of [...s.bag]){
        if(X.cap(id))fired=X.use(s,id)||fired
        else if(D.charms[id][4]&&!s.used.includes(id))fired=act(s,'use',id)||fired
      }
      if(fired)note(s,'빨간 버튼 · 충전된 부적 발동')
      return fired
    }
    if(a==='use'&&X.cap(k))return X.use(s,k)
    if(a==='start'&&!s.spins&&s.left){
      const p=packages(s)[Number(k)];if(!p)return false
      s.cash-=p.price;s.spins=p.count;s.award=p.tickets;s.used=[];s.won=false;s.receipt='';s.hits=[]
      note(s,'레버를 당겨라. 남은 스핀 '+s.spins)
    }else if(a==='spin'&&s.spins){
      s.total++;s.today++
      const {grid,boost}=generate(s)
      note(s,score(s,grid,boost));s.usedNext=[];x.certain=false;s.spins--
      if(!s.spins){
        const bonus=interest(s)*(has(s,'vault')?2n:1n),t=(s.award+Number(has(s,'stamp')))*(has(s,'evil')?2:1)
        s.receipt='정산 +'+fmt(s.pot)+' · 이자 +'+fmt(bonus)+' · 티켓 +'+t
        s.log.unshift(s.receipt);s.cash+=s.pot+bonus;s.tickets+=t;X.roundEnd(s);s.pot=0n;s.left--
        if(s.red&&s.call&&s.call.kind==='normal')ring(s)

      }
    }else if(a==='use'&&s.spins&&has(s,k)&&D.charms[k][4]&&!s.used.includes(k)){
      s.used.push(k);s.usedNext.push(k);note(s,D.charms[k][0]+' 준비 완료')
    }else if(s.spins)return false
    else if(a==='deposit'){
      if(!/^\d+$/.test(String(k)))return false
      const n=BigInt(k);if(n<=0n||n>s.cash)return false
      s.cash-=n;s.bank+=n;note(s,fmt(n)+' 코인을 입금했다.')
    }else if(a==='pay'&&s.bank>=debt(s)){
      const t=(4*s.left+3*X.count(s,'florid'))*(has(s,'evil')?2:1),b=reward(s)*BigInt(1+s.left)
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
      s.white=s.meta.loop&&!s.pact&&s.refused>=3
      ring(s);s.red=false;stock(s);note(s,'납부 완료 · 보상 '+fmt(b)+' 코인, 티켓 '+t+'장. 전화가 울린다.')
    }else if(a==='buy'){return X.buy(s,k)
    }else if(a==='roll'&&s.cash>=reroll(s)){
      s.cash-=reroll(s);if(x.free)x.free--;s.rolls++;stock(s);note(s,'진열대가 돌아갔다.')
    }else if(a==='sell'&&has(s,k)){
      s.tickets+=X.sale(s,k);X.remove(s,k,'sell');note(s,'부적을 팔았다.')
    }else if(a==='store'&&has(s,k)&&s.shelves.length<s.meta.drawers&&!s.shelves.includes(k)){
      s.bag.splice(s.bag.indexOf(k),1);s.shelves.push(k);note(s,'서랍에 넣었다. 다음 판에는 조각으로 변한다.')
    }else if(a==='take'&&s.shelves.includes(k)&&k!=='bone'&&!has(s,k)&&s.bag.length<X.slots(s)){
      s.shelves.splice(s.shelves.indexOf(k),1);collect(s,k);s.shop=s.shop.filter(x=>x!==k);note(s,'보관한 부적을 꺼냈다.')
    }else if(a==='bone'&&s.shelves.includes('bone')&&s.parts<4){
      s.shelves.splice(s.shelves.indexOf('bone'),1);s.parts++;if(!s.meta.seen.includes('corpse'))s.meta.seen.push('corpse');piece(s);note(s,'조각을 장착했다. 다음 기한부터 빚 +5%.')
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
  return {X,C,reconcile,start,restart,fresh,act,encode,decode,stats,matches,score,generate,debt,cost,reward,rate,interest,risk,reroll,packages,unlocked,fmt}
})()
if(typeof module!=='undefined')module.exports=Pit
