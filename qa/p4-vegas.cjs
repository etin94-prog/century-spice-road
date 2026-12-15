const fs=require('fs'),assert=require('assert/strict'),path=require('path'),vm=require('vm');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const save=path.join(__dirname,'../qa-results/p4b');
fs.mkdirSync(save,{recursive:true});
const engine=read('vegas-engine.js');
let seed=0;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const math=Object.create(Math);math.random=rand;
const vegas=vm.runInNewContext(engine+'\nVegas',{Math:math});
function check(g){
 assert.equal(g.players.length*8,g.players.reduce((n,p)=>n+p.left,0)+g.casinos.reduce((n,c)=>n+vegas.total(c.counts),0));
 const inHand=g.players.flatMap(p=>p.bills),pool=[...inHand,...g.deck];
 if(!['over','settled'].includes(g.phase))pool.push(...g.casinos.flatMap(c=>c.notes));
 assert.equal(pool.length,54);assert.equal(vegas.total(pool),250);
 for(const c of g.casinos)assert(vegas.total(c.notes)>=5)
}
function play(a,b,swap,start){
 seed=start;
 let gameSeed=start;
 const roll=()=>{gameSeed=(Math.imul(gameSeed,1664525)+1013904223)>>>0;return gameSeed/4294967296};
 const g=vegas.start([swap?a:b],roll);
 g.players[0].level=swap?b:a;
 let steps=0;
 while(g.phase!=='over'){
   assert(++steps<=68);
   if(g.phase==='settled'){vegas.next(g);continue}
   assert.equal(g.phase,'roll');check(g);vegas.roll(g,roll);
   const f=vegas.choose(g),who=g.turn,n=g.players[who].left,amount=g.roll.filter(z=>z===f).length;
   assert(amount>0);vegas.place(g,f);assert.equal(g.players[who].left,n-amount);check(g);
   if(g.phase==='settled'||g.phase==='over')for(const c of g.casinos){
     const tied=c.counts[0]===c.counts[1];
     if(tied)assert(!c.winners.length);
     else assert.equal(c.winners[0],Number(c.counts[0]<c.counts[1]))
   }
 }
 assert.equal(g.round,4);
 const [x,y]=vegas.ranking(g);return x.cash===y.cash&&x.notes===y.notes ? .5 : Number(x.i===Number(swap))
}
const rows=[];
for(const [upper,lower] of [['Medium','Easy'],['Hard','Medium'],['Hell','Hard']]){
 const tally=[0,0,0];
 for(let i=0;i<100;i++)tally[play(upper,lower,i%2,Number(process.argv[3]||9271354)+Math.floor(i/2)*12347)*2]++;
 const [loss,draw,win]=tally;rows.push({upper,lower,win,draw,loss});console.log(rows.at(-1))
}
const ray=read('ww-boards.js').split('function reversiMoves')[1].split('register(')[0];
const moves=Function('rays','return function reversiMoves'+ray)([-1,0,1].flatMap(x=>[-1,0,1].map(y=>[x,y])).filter(([x,y])=>x||y));
const b=Array(64).fill(0);b[27]=b[36]=2;b[28]=b[35]=1;
assert.deepEqual([...moves(b,1).keys()],[19,26,37,44]);
b.fill(0);for(const d of [-9,-8,-7,-1,1,7,8,9]){b[27+d]=2;b[27+2*d]=1}
assert.equal(moves(b,1).get(27).length,8);
b.fill(0);b[8]=2;b[9]=1;assert(!moves(b,1).has(7));
fs.writeFileSync(path.join(save,'vegas'+(process.argv[2]||'')+'.json'),JSON.stringify({rows,othello:'initial, eight rays, no wrap'},null,2));
