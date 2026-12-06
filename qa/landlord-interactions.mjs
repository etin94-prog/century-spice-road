import assert from 'node:assert/strict'
import {I,S} from '../dist/landlord-data.mjs'
import {fresh,add,grant,spin,choose,use,offer,distribution,rarity,pay,damageBoss,eligiblePrints,fine,printFamilies} from '../dist/landlord-run.mjs'
import {resolve} from '../dist/landlord-spin.mjs'
import {ages,active,locked} from '../dist/landlord-effects.mjs'
function game(names='',items='',ess=''){
 const g=fresh(1,72)
 g.cash=1000;g.bag=[];g.essOK=true
 for(const k of names.split(' ').filter(Boolean))add(g,k)
 for(const k of items.split(' ').filter(Boolean))grant(g,k)
 for(const k of ess.split(' ').filter(Boolean))g.ess.push({k,age:0})
 return g
}
function settle(g,positions=[]){
 const slots=Array(20).fill(null)
 g.bag.forEach((s,i)=>slots[positions[i]??i]=s)
 g.turn++
 const n=resolve(g,slots)
 assert.equal(n,g.board.reduce((v,x)=>v+(x?.pay||0),g.extra))
 return n
}
const fill=(g,k='coin')=>{while(g.bag.length<20)add(g,k);return g}
{
 // A full board must still let both coconuts release halves into vacated cells.
 const g=fill(game('coconut monkey coconut'))
 settle(g)
 assert.equal(g.lost.coconut,2);assert.equal(g.lost.half,2)
 assert.equal(g.bag.filter(x=>x.k==='half').length,2)
 assert.equal(g.replaced.filter(x=>x.k==='coconut').length,2)
 const h=fill(game('miner ore','','lemon'))
 settle(h)
 assert.equal(h.emptyPay[1],4);assert.equal(h.replaced[0].k,'ore')
 assert.notEqual(h.board[1].k,'ore')
 const soap=fill(game('soap'));soap.bag[0].age=2;settle(soap)
 assert.equal(soap.board[0].k,'bubble');assert.equal(soap.replaced[0].k,'soap')
 const e=fill(game('money money money money','','lemon'));settle(e)
 assert(!active(e,'lemon'));assert.equal(e.emptyPay.reduce((a,b)=>a+b),16)
 const t=game('thief buff','poster');settle(t);assert.equal(t.board[0].pay,-1)
 const w=game('mouse cheese wild buff');settle(w,[0,5,1,6])
 assert.equal(w.board[0].pay,42);assert.equal(w.board[1].pay,84)
 const c=game('coin wild buff','capsule','capsule');settle(c,[0,1,6])
 assert.equal(c.board[0].pay,64);assert.equal(c.board[1].pay,4096)
 const z=game('wild wild apple');settle(z)
 assert.equal(z.board[0].pay,0);assert.equal(z.board[1].pay,S.apple.v)
 const m=game('monkey banana comic');settle(m,[0,1,6])
 assert.equal(m.board[0].pay,(1+6*3)*3)
}
console.log('Settlement waves, temporary empties, copied payouts and multipliers passed')
{
 const g=game('coin')
 const expected=[[100,0,0,0],[90,10,0,0],[79,20,1,0],[74,25,1,0],[69,29,1.5,.5],[68,30,1.5,.5]]
 expected.forEach((row,i)=>{g.paid=i;assert.deepEqual(distribution(g),row);assert.deepEqual(distribution(g,0,true),row)})
 g.paid=6;g.luck=5
 assert.deepEqual(distribution(g),[0,90,7.5,2.5])
 assert.deepEqual(distribution(g,0,true),[60,35,3.5,1.5])
 assert.deepEqual(distribution(g,2),[0,0,97.5,2.5])
 for(const item of [true,false]){
  const bins=[0,0,0,0]
  for(let i=0;i<100000;i++)bins[rarity(g,0,item)]++
  distribution(g,0,item).forEach((p,i)=>assert(Math.abs(bins[i]/1000-p)<.4))
  console.log(item?'item':'symbol',bins)
 }
 g.paid=0;g.luck=Infinity;assert.deepEqual(distribution(g),[100,0,0,0])
 const a=game('coin')
 const common=Object.values(I).filter(d=>d.r===0).map(d=>d.id)
 for(const k of common.slice(3))grant(a,k)
 a.current={kind:'item'};offer(a);assert.deepEqual(new Set(a.offers),new Set(common.slice(0,3)))
 for(const k of common.slice(0,3))grant(a,k)
 offer(a);assert.equal(a.offers.length,3);assert(a.offers.every(k=>a.items.includes(k)))
}
{
 const g=game('coin','bank boxToken')
 for(let i=0;i<3;i++)settle(g)
 grant(g,'bank');grant(g,'boxToken')
 for(let i=0;i<7;i++)settle(g)
 assert.equal(g.remove,1);assert.deepEqual(ages(g,'boxToken'),[10,7])
 const h=JSON.parse(JSON.stringify(g))
 use(h,'bank');assert.equal(h.cash,1050);assert.equal(h.bank,14)
 use(h,'bank');assert.equal(h.cash,1085)
 for(let i=0;i<3;i++)settle(h)
 assert.equal(h.remove,2)
 const b=game('coin','triple triple');settle(b);assert.equal(b.board[0].pay,9)
 const a=game('coin','ramen ramen');a.phase='rent';pay(a);assert.equal(a.queue.filter(x=>x.kind==='item').length,3)
 const s=game('seven seven seven seven seven seven');settle(s);assert.equal(s.sevens,0);assert.equal(s.extra,154)
 const o=game('coin','washer');o.off=['washer'];spin(o);choose(o,null)
 assert.deepEqual(ages(o,'washer'),[0])
}
// Sample the actual growth and production paths with spread-out deterministic seeds.
for(const [symbols,items,expected] of [['seed','',.25],['seed rain','',.75],['seed','watering',1],['cow','',.15],['cow','belt',.30],['cow','belt belt',.60]]){
 let hits=0
 for(let i=1;i<=2000;i++){
  const g=game(symbols,items);g.rng=Math.imul(i,0x9e3779b1)>>>0
  settle(g)
  if(symbols==='cow'?g.bag.some(s=>s.k==='milk'):g.bag[0].k!=='seed')hits++
 }
 assert(Math.abs(hits/2000-expected)<.035,symbols+' '+items+' '+hits)
 console.log(symbols,items,hits+'/2000')
}
console.log('Duplicate pools, staggered clocks, deposits and save round trip passed')
{
 const g=fresh(20,813);g.paid=11;g.phase='rent';g.cash=9999;pay(g)
 assert.equal(g.prints.length,0);assert.equal(g.boss.hp,1500)
 damageBoss(g,149);assert.equal(g.prints.length,0)
 damageBoss(g,1);assert.equal(g.prints.length,3)
 const h=JSON.parse(JSON.stringify(g))
 damageBoss(h,450);assert.equal(h.prints.length,12)
 damageBoss(h,0);assert.equal(h.prints.length,12)
 damageBoss(h,900);assert.equal(h.boss.hp,0);assert.equal(h.prints.length,12)
 const a=game('heart heart spade safe buff','pepperPink pepperBlue')
 a.floor=14
 const pool=eligiblePrints(a)
 assert(!pool.flat().includes('vertical'));assert(!pool.flat().includes('oreStop'))
 assert.deepEqual(pool.find(x=>x.includes('penalty-heart')),['penalty-heart','penalty-spade'])
 assert.equal(pool.filter(x=>x.includes('pepperPink')).length,1)
 a.prints=['penalty-heart'];assert(!eligiblePrints(a).flat().includes('penalty-spade'))
 a.floor=15;assert(eligiblePrints(a).flat().includes('vertical'))
 for(const floor of [10,17,20]){
  const b=game('coin');b.floor=floor;b.boss={hp:1000,max:1000,steps:10,threshold:9}
  damageBoss(b,100);assert.equal(b.prints.length,floor===10?1:floor===17?2:3)
 }
 const v=game('coin buff money');v.prints=['buffStop','moneyStop'];settle(v)
 assert.equal(v.board[0].pay,1);assert.equal(v.board[2].pay,0)
 v.prints=['voidFruitLock'];assert(locked(v,'voidFruit'));assert(!locked(v,'voidGem'))
 const k=game('key safe');k.prints=['safeLock'];settle(k);assert.equal(k.bag.length,2)
 console.log(printFamilies,'clause families,',Object.keys(fine).length,'resolved targets, boss thresholds passed')
}
