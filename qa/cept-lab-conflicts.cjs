// PS2 legal pairings of printed stat gear with protection or armor.
const assert=require('node:assert/strict'),C=require('../dist/cept-engine'),L=require('../dist/cept-lab-core')(C);
const id=k=>L.all.find(i=>L.key(i)===k),rows=[];
for(const a of ['fighter','gremlin'])for(const left of [null,...L.items.filter(i=>/^ST\+\d+$/.test(C.cards[i].catalog?.ability))]){
 for(const right of ['counteramulet','gaseousform','chainmail',null]){
  for(const level of [1,5]){
   const x={...L.defaults,attacker:id(a),defender:id('fighter'),left,right:right?id(right):null,level};
   const r=L.run(x),b=r.battle;
   assert.equal(r.status,'resolved',JSON.stringify(x));
   const broken=a==='gremlin'&&!!right,guard=broken?null:right;
   const atk=(a==='gremlin'?20:40)+(left==null?0:Number(C.cards[left].catalog.ability.slice(3)));
   const effect=guard==='counteramulet'?'reflect':guard==='gaseousform'?'block':'hit';
   const hp=guard==='chainmail'?70:40;
   const expected=[Math.max(0,(a==='gremlin'?30:40)-(effect==='reflect'?atk:0)),Math.max(0,hp-(effect==='hit'?atk:0))];
   assert.equal(b.strikes[0].effect,effect);
   assert.deepEqual(b.strikes[0].hp,expected);
   assert.equal(r.game.tiles[b.at].owner,expected[1]===0?0:1);
   assert.deepEqual(r.game.players.map(p=>p.cash),[left,x.right].map(i=>9000-(C.cards[i]?.cost||0)));
   assert.deepEqual(r.game.players.map(p=>p.hand),[effect==='block'?[x.attacker]:[],[]]);
   if(broken)assert.ok(b.lines.some(t=>t.startsWith(C.cards[x.attacker].name+' · 장비 파괴')),b.lines.join('/'));
   rows.push({x,effect,expected,broken});
  }
 }
}
console.log(rows.length,'battle checks passed');
if(process.argv[2])require('fs').writeFileSync(process.argv[2],JSON.stringify(rows));
