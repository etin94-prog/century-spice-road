import assert from 'node:assert/strict'
import {I,E,S} from '../dist/landlord-data.mjs'
import {fresh,spin,add,grant,choose,reroll,remove,rest,use,pay,swap,respin,endless,freeRent,offer,rank,removable,fine} from '../dist/landlord-run.mjs'
import {resolve} from '../dist/landlord-spin.mjs'
import {active,fire} from '../dist/landlord-effects.mjs'
assert.deepEqual([0,1,2,3].map(r=>Object.values(I).filter(d=>d.r===r).length),[50,30,23,10])
assert.deepEqual(Object.keys(I),Object.keys(E))
for(const db of [I,E,S])assert.equal(new Set(Object.values(db).map(d=>d.en)).size,Object.keys(db).length)
function game(symbols='',items='',ess='',seed=458){
 const g=fresh(1,seed);g.bag=[];g.cash=500;g.essOK=true
 for(const k of symbols.split(' ').filter(Boolean)){assert(S[k],k);add(g,k)}
 for(const k of items.split(' ').filter(Boolean)){assert(I[k],k);grant(g,k)}
 for(const k of ess.split(' ').filter(Boolean)){assert(E[k],k);g.ess.push({k,age:0})}
 return g
}
function settle(g,positions){
 const slots=Array(20).fill(null)
 g.bag.slice(0,20).forEach((s,i)=>slots[positions?.[i]??i]=s)
 g.turn++
 const total=resolve(g,slots)
 assert.equal(total,g.board.reduce((n,x)=>n+(x?.pay||0),g.extra))
 assert(Number.isFinite(total))
 return total
}
const covered=new Set()
function spent(g,k){assert(!active(g,k),'not triggered: '+k);covered.add(k)}
const repeat=(s,n)=>Array(n).fill(s).join(' ')
for(const [k,s] of Object.entries({
 ace:'heart club spade heart',blackSuits:repeat('club',4),redSuits:repeat('heart',4),bird:'chick owl crow',
 kyle:'pebble ore bigOre',nori:repeat('rabbit',4),blackCat:repeat('cat',13),cloth:repeat('pearl',5),
 katana:'ninja ninja',fruitBasket:repeat('apple',5),bears:repeat('bear',3),ritual:repeat('cult',6),
 triple:repeat('coin',3),anthro:repeat('miner',9),holy:repeat('dull',6),undertaker:repeat('spirit',4),
 ricky:'peel peel banana',luckyCat:'cat cat cat',ninjaMouse:'ninja mouse',race:'rabbit turtle',
 rainCloud:'rain flower',clear:'sun moon',quigley:'wolf dog wolf',catCopy:repeat('cat',5),
 anvil:'dwarf beer',pan:'egg cheese',happy:'dwarf beer wine dwarf beer',jack:'kid candy',maxwell:'bear honey',
 oswald:'monkey banana',pizzaCat:'cat milk',humor:'comic peel',robber:'punk urn',poster:'hunter thief',
 belt:repeat('cow',20),mobius:repeat('money',7),voidParty:repeat('voidGem',20)
})){
 const g=game(s,k==='belt'?'belt':'',k)
 for(let i=0;i<15&&active(g,k);i++)settle(g)
 spent(g,k);assert(g.perks.includes(k),k)
}
for(const [k,n,v] of [['ball',60,1],['bowling',20,3],['horseshoe',30,2],['clover',15,4]]){
 const g=game('','',k)
 for(let j=0;j<n;j++){spin(g);assert.equal(g.last,v);g.phase='spin';g.left=3}
 spent(g,k);spin(g);assert.equal(g.last,0)
}
for(const [k,n,check] of [
 ['boxToken',12,g=>g.remove===3],['washer',18,g=>g.tokens===3],['map',33,g=>g.bag.some(s=>s.k==='mega')],
 ['pack',12,g=>g.current.tier===1&&g.queue[1].tier===3],['carrots',7,g=>S[g.offers[0]].r===3],
 ['luckyCarrot',15,g=>S[g.offers[0]].r===3],['luckySeven',7,g=>rank(g,'seven')===0],
 ['bank',25,g=>g.last===150],['telescope',3,g=>g.last===11],['protractor',4,g=>g.last===11]
]){
 const g=game(['telescope','protractor'].includes(k)?'cat milk':'','',k)
 g.ess[0].age=n-1
 if(g.bag.length){grant(g,'swap');spin(g);const cells=g.board.filter(Boolean);g.board=Array(20).fill(null);g.board[0]=cells[0];g.board[19]=cells[1];swap(g)}
 else spin(g)
 spent(g,k);assert(check(g),k)
}
for(const [k,s] of Object.entries({
 pepperBlack:'money',pepperBlue:'cat',cyan:'cat',pepperGreen:'cat cat cat',pepperPurple:'cat cat cat',
 pepperRed:'cat',pepperWhite:'apple',pepperYellow:repeat('coin',20),jar:'cat',taxFree:'thief',
 blade:'coin',gear:'cat cat cat',lemon:'cat',lefty:repeat('rabbit',6),comfy:'rabbit',
 glove:'key box',lockpick:'box box box',contract:'hunter thief',capsule:'money',portal:'money',
 xray:'miner ore',machine:'coal coal',quiver:'bronze',pick:'miner ore ore miner ore ore miner ore',
 oil:repeat('snail',7),dice:repeat('die',10),grave:'spirit spirit spirit spirit',
 compost:'money money money',fertile:'seed',watering:'seed',rerollDice:repeat('die',20)
})){
 const g=game(s,['watering','fertile'].includes(k)?'watering':'',k)
 if(k==='grave')g.bag.forEach(s=>s.age=3)
 settle(g)
 spent(g,k)
 if(k==='xray')assert(g.bag.some(s=>s.k==='gem'))
 if(k==='capsule')assert.equal(g.board[0].pay,30)
 if(k==='gear')assert(g.bag.every(s=>s.mult===1.5))
 if(k==='machine')assert(g.bag.every(s=>s.k==='gem'))
 if(k==='fertile')assert(g.bag.some(s=>s.k==='melon'))
}
for(const [k,s,n] of [['carton','egg',12],['tank','fish',10],['coinString','coin',10],['barrel','dwarf',7],['lint','fluff',6],['flush','heart',5]]){
 const g=game(repeat(s,n),'',k);spin(g);spent(g,k);assert.equal(g.bag.length,0)
}
for(const [k,n] of [['bomb1',2],['bomb2',4],['bomb3',8],['mirror',7],['quantum',3],['frozen',5],['papers',7],['lunchbox',7],['brown',1]]){
 const g=game('','',k)
 for(let j=0;j<n;j++){g.current={kind:'symbol',group:k==='papers'?'animals':'fruit'};offer(g);choose(g,g.offers[0])}
 spent(g,k)
 if(k.startsWith('bomb'))assert.equal(g.remove,n/2)
}
{
 const g=game('coin','','credit recycling gray lime pepperPink glasses')
 g.remove=3;spin(g);assert.equal(g.offers.length,30);assert.equal(g.remove,8);assert.equal(g.reroll,5)
 reroll(g);remove(g,g.bag[0].id);choose(g,null)
 for(const k of 'credit recycling gray lime pepperPink glasses'.split(' '))spent(g,k)
}
{
 const g=game('coin','','coffee deal chili ramen')
 g.left=1;spin(g);spent(g,'coffee');assert.equal(g.left,2)
 choose(g,null);g.cash=2;g.left=1;spin(g);spent(g,'deal');pay(g);spent(g,'chili')
 choose(g,null);choose(g,null);spent(g,'ramen');assert.equal(g.phase,'item')
}
{
 const g=game('coin','','pillow');g.left=2;rest(g,true);spent(g,'pillow');pay(g);choose(g,null);assert.equal(I[g.offers[0]].r,3)
}
{
 const g=game(repeat('coin',24),'','oilCan swap')
 g.ess.forEach(e=>e.n=6);spin(g);assert.equal(g.phase,'swap');respin(g,0);swap(g,1);swap(g,2)
 spent(g,'oilCan');spent(g,'swap');assert.equal(g.last,26)
}
{
 const g=game('coin','','popsicle blade');spin(g);spent(g,'popsicle');assert(active(g,'blade'));choose(g,null);spin(g);spent(g,'blade')
}
{
 const g=game('coin','','guillotine');g.cash=1e9;spin(g);assert.equal(g.phase,'lost');covered.add('guillotine')
}
{
 let triggered=false
 for(let i=1;i<100&&!triggered;i++){
  const g=game(repeat('egg chick',10),'coop','coop',i);settle(g)
  if(g.perks.includes('coop')){spent(g,'coop');triggered=true}
 }
 assert(triggered)
}
assert.deepEqual(Object.keys(E).filter(k=>!covered.has(k)),[])
console.log(covered.size,'essence activation paths passed')
// Regression cases where the first implementation diverged from the game.
{
 const g=game('mouse cheese');settle(g);assert.equal(g.board[0].pay,21)
 const p=game('pirate orange pearl');settle(p,[0,1,5]);assert.equal(p.bag[0].plus,1);assert(p.bag.some(s=>s.k==='pearl'))
 const d=game('diver bubble jelly puffer');settle(d,[6,0,1,2]);assert.equal(d.remove,1);assert.equal(d.reroll,1);assert(d.bag.some(s=>s.k==='bubble'))
 const m=game('mine');settle(m);assert(m.bag.some(s=>s.k==='ore'))
 const v=game('voidGem');settle(v,[6]);assert.equal(v.extra,8);assert.equal(v.board[6].pay,0)
 const z=game('bomb dud');settle(z);assert.equal(z.lost.dud,1)
 const c=game('heart spade','ace');settle(c);assert.equal(c.board[0].pay,2)
 const t=game('coin','','telescope');t.off.push('e:telescope');spin(t);assert.equal(t.ess[0].age,0)
 const f=game('coin','pillow');f.left=1;rest(f);pay(f);choose(f,null);assert(I[f.offers[0]].r>=2)
 const q=game('coin','quantum');q.missed=['apple','pearl'];use(q,'quantum');assert(q.offers.every(k=>q.missed.includes(k)))
 const b=game('coin');b.cash=1;b.bag=[];spin(b);choose(b,null);assert.equal(b.phase,'lost')
 const x=game('coin');x.prints=['removeCost','rerollCost'];x.remove=1;assert(!removable(x,x.bag[0]))
 const e=game('coin');e.phase='won';e.defeated=true;e.left=1;e.paid=12;e.cash=2;endless(e);assert(freeRent(e));spin(e);assert.equal(e.cash,2);assert.equal(e.phase,'symbol')
}
assert.equal(new Set(Object.values(fine)).size,Object.keys(fine).length)
{
 const g=game('seed','watering','watering');g.prints=['penalty-seed'];settle(g)
 assert.equal(g.board[0].k,'seed');assert.equal(g.board[0].pay,33);assert(active(g,'watering'))
 const t=game('magic box');settle(t);assert.equal(t.board[1].pay,48)
 const u=game('key mega');u.prints=['penalty-mega'];settle(u);assert.equal(u.board[1].pay,S.mega.v+90)
 const v=game('punk bigUrn');v.prints=['penalty-bigUrn'];settle(v);assert.equal(v.bag.filter(x=>x.k==='spirit').length,1)
 const d=game('five','dice');d.prints=['penalty-five'];settle(d);assert.equal(d.board[0].pay,3)
 const m=game('key box','','mobius');m.ess[0].n=6;settle(m);assert(m.perks.includes('mobius'))
 const p=game('coin','popsicle','popsicle blade')
 for(let i=1;i<=3;i++){assert(fire(p,'blade'));assert.equal(!!active(p,'blade'),i<3)}
 const c=game('cherry','fruitBasket fruitBasket horseshoe horseshoe');settle(c)
 assert.equal(c.board[0].pay,3);assert.equal(c.extra,4)
 const a=game('beast sand');settle(a);assert.equal(a.board[1].pay,S.sand.v*2)
 const l=game('coin','','recycler');spin(l);assert.equal(l.reroll,5)
}
console.log('Rule regressions passed')
