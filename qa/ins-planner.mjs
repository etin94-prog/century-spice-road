// A deterministic simulation policy. It can inspect simulated draws and RNG.
// Only the selected legal action sequence is committed to the real run.
import * as G from '../dist/ins-game.mjs'
import * as B from '../dist/ins-battle.mjs'
const {has}=B
const best=(a,f)=>a.reduce((x,y)=>x===undefined||f(y)>f(x)?y:x,undefined)
const ids=a=>a.map((_,i)=>i)
const cut=x=>x==='cut'||x==='skin'
const tool=x=>cut(x)?50:({skip:34,goat:8,bones:5,sq:4,tooth:4,fan:5,ice:2,rock:1}[x]||0)
const multi=c=>1+2*has(c,'tri')+has(c,'twice')+has(c,'split')
export const priority=c=>!c?0:c.p*multi(c)*4+c.h+
 ({dire:85,direPup:82,hand:64,magpie:58,rat:52,goat:36,cuckoo:32,geck:40,tad:29,larva:31,lammer:22,rabbit:20,roach:24,adder:18,mantis:30}[c.id]||0)
 +45*has(c,'tri')+24*has(c,'twice')+18*has(c,'undying')+10*has(c,'treasure')
const main=g=>g.modDeck===1?'goat':'god'
const junk=(g,c)=>c.cost==='b1'&&c.id!==main(g)&&!['hand','cuckoo'].includes(c.id)
function value(g,k){
 const d=g.deck,room=g.items.length<2,need=!g.items.some(cut)
 const strong=d.some(c=>has(c,'twice')||has(c,'tri'))
 return ({bag:room&&need?105:room?52:24,shop:room&&need&&!g.boughtSkin&&g.money>=7?145:0,
  altar:d.some(c=>junk(g,c)&&!c.infused)?98:68,fire:(strong?98:57)+(d.some(c=>c.id===main(g)&&c.p<5)?40:0),bone:d.some(c=>junk(g,c))?95:48,
  paint:strong?84:40,merge:strong?73:35,wood:5,trade:G.tradeTier(g)>=0?65:17,
  pick:32,trial:28,cost:18,tribe:12,prospect:10,fight:5})[k]||0
}
export function route(g){
 const future=(r,i)=>value(g,g.rows[r][i])+(r+1===g.rows.length?0:.65*Math.max(...ids(g.rows[r+1]).filter(j=>G.connected(g,r,i,j)).map(j=>future(r+1,j))))
 return best(ids(g.rows[g.step]).filter(i=>G.accessible(g,i)),i=>future(g.step,i))
}
// Campfire. The 6725ba9 planner left most second heats to the generic event
// handler, which heated an attack card again in every region. Measured on the
// tuning seeds, that risk (half the time the card is eaten) pays: a mantis god
// at attack 3 clears region two about three times as often as one at attack 1.
// Spending fires on a ring worm to make later fires safe measured worse.
function fire(g,choose,carry){
 const e=g.event,d=g.deck,a=G.candidates(g)
 if(e.source!==undefined){
  const c=d[e.source]
  if(g.safeFire||junk(g,c)||c.id==='worm'||e.stat==='p'&&c.p<6)return choose(e.source)
  return choose.leave()
 }
 return choose(best(a,i=>e.stat==='h'&&junk(g,d[i])?300:carry(d[i])+50*(multi(d[i])-1)))
}
export function decide(g,click){
 const e=g.event,d=g.deck,a=G.candidates(g),o=e.options
 const choose=i=>{click('choose '+i);G.choose(g,i);return true}
 choose.leave=()=>{click('leave');G.leave(g);return true}
 const pick=c=>priority(c)-(junk(g,c)?65:0)+(has(c,'split')&&d.some(x=>has(x,'twice'))?45:0)
  +(c.id==='hand'?56:0)+(has(c,'twice')&&d.some(x=>x.id==='hand')?90:0)
 const carry=c=>priority(c)+c.p*multi(c)*6
 if(e.kind==='trade'&&G.tradeTier(g)>=0){
  const offers=G.trading(g)
  if(offers.length)return choose(best(ids(offers),i=>pick(offers[i])))
 }
 if(['pick','rare'].includes(e.kind))return choose(best(ids(o),i=>pick(o[i])))
 if(e.kind==='bag')return choose(best(ids(o),i=>tool(o[i])))
 if(e.kind==='cost')return choose(best(ids(o),i=>({b3:5,b2:4,n:2,b1:0})[o[i]]))
 if(e.kind==='tribe')return choose(best(ids(o),i=>o[i]==='개'?5:o[i]==='조류'?3:0))
 if(e.kind==='trial'){
  const counts=o.map(()=>0)
  for(let i=0;i<d.length;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++)
   o.forEach((s,t)=>{if(G.passed(g,s,[d[i],d[j],d[k]]))counts[t]++})
  return choose(best(ids(o),i=>counts[i]))
 }
 if(!a.length)return false
 if(e.kind==='bone'&&d.length>1)return choose(best(a,i=>100*junk(g,d[i])-priority(d[i])))
 if(['paint','merge'].includes(e.kind))return choose(best(a,i=>carry(d[i])))
 if(e.kind==='fire')return fire(g,choose,carry)
 if(e.kind==='altar'){
  if(e.source!==undefined){
   const donor=d[e.source]
   return choose(best(a,i=>{
    const c=d[i]
    if(has(donor,'twice')&&c.id==='hand')return 900
    if(junk(g,donor)&&has(donor,'annoy'))return c.id==='elkKing'?20:-priority(c)
    if(has(donor,'treasure')||has(donor,'undying')||donor.id==='magpie')return c.id===main(g)?500:carry(c)
    return carry(c)+50*multi(c)-100*(c.id==='goat')
   }))
  }
  const rank=c=>has(c,'twice')&&d.some(x=>x.id==='hand'&&!x.infused)?200:c.id===main(g)?-500:junk(g,c)&&has(c,'annoy')?120:
   has(c,'treasure')?90:c.id==='magpie'?86:has(c,'undying')?72:has(c,'split')?65:has(c,'lethal')?60:0
  const i=best(a,j=>rank(d[j]))
  if(rank(d[i])>0&&d.some((c,j)=>j!==i&&!c.infused&&!B.pelts.includes(c.id)))return choose(i)
  click('leave');G.leave(g);return true
 }
 return false
}

// Map, profile and encounter tables are immutable during combat.
function copy(g){
 return {...g,...structuredClone({b:{...g.b,log:[]},deck:g.deck,meta:g.meta,items:g.items})}
}
function evaluate(g){
 const b=g.b,wall=b.boss&&!b.royal&&b.phase===2
 const stock=g.items.reduce((n,x)=>n+(!b.boss&&['sq','tooth'].includes(x)?-1:tool(x)),0)
 if(b.result)return b.result==='win'?1e5+stock+Math.min(15,b.scale)*3:-1e5
 let n=b.scale*9+stock*(wall||g.zone===3 ? .2 : 1)+b.bones*.25+b.hand.length*1.2
 for(const [i,c] of b.me.entries())if(c){
  n+=B.power(b,'me',i)*multi(c)*9+Math.min(8,c.hp)*2+7*has(c,'grow')+3*B.blood(c)
 }
 for(const [i,c] of b.foe.entries())if(c)n-=B.giant(c)?c.hp*4:B.power(b,'foe',i)*4+c.hp
 for(const c of b.hand)n+=Math.min(100,priority(c))*.08
 if(b.royal)n+=b.phase*700
 if(wall)n+=40
 if(B.pending(b)==='search')n+=38
 return n
}
function turns(g,width,moves,settle){
 let layer=[{g,actions:[]}],ends=[],seen=new Set()
 if(g.b.stage==='draw'){
  layer=[]
  for(const from of ['deck','side']){
   const h=copy(g),apply=x=>B.draw(x,from)
   if(apply(h))layer.push({g:h,actions:[[apply,['draw '+from]]]})
  }
 }
 const assess=node=>{
  const h=copy(node.g),b=h.b
  if(!b.result&&!B.pending(b)&&!b.trade)settle(h)
  node.after=h;node.rank=evaluate(h)-node.actions.length*.04
  ends.push(node)
 }
 layer.forEach(assess)
 for(let depth=0;depth<7&&layer.length;depth++){
  const pool=[]
  for(const node of layer){
   const b=node.g.b
   if(b.result||B.pending(b)||b.trade)continue
   for(const [apply,buttons] of moves(node.g,true)){
    const h=copy(node.g)
    if(!apply(h))continue
    const {log,...state}=h.b,key=JSON.stringify([state,h.items,h.seed])
    if(seen.has(key))continue
    seen.add(key)
    const child={g:h,actions:[...node.actions,[apply,buttons]]}
    assess(child)
    child.beam=child.rank+.25*evaluate(h)
    pool.push(child)
   }
  }
  layer=pool.sort((a,b)=>b.beam-a.beam).slice(0,width)
 }
 return ends.sort((a,b)=>b.rank-a.rank)
}
// Greedy rollout: best reply turn, repeated depth times.
function rollout(node,depth,width,moves,settle){
 const h=node.after
 if(!depth||h.b.result||B.pending(h.b)||h.b.trade)return node.rank
 const next=turns(h,width,moves,settle)[0]
 return .25*node.rank+.75*rollout(next,depth-1,width,moves,settle)
}
export function tactics(g,width,moves,settle){
 const options=turns(g,width+1,moves,settle),top=options[0],b=g.b
 if(top.after.b.result)return top.actions
 // Look ahead in every battle. A move that looks best now can spend the only
 // blood source or skip the side deck and lose the next turn. In boss fights
 // this also compares postponing the wall with surviving it.
 const choices=[...new Set([...options.slice(0,5),options.find(x=>x.after.b.phase>b.phase),options.find(x=>x.after.b.phase===b.phase)])].filter(Boolean)
 const forecast=new Map(choices.map(x=>[x,rollout(x,1,width,moves,settle)]))
 return best(choices,x=>forecast.get(x)).actions
}
