const E=require('../dist/cept-engine'),lab=require('../dist/cept-lab-core'),cool=require('./cept-capacity.cjs'),fs=require('node:fs');
const out=[];
for(const ed of ['ps2','dc','saturn','ps1','3ds','saga','revolt','begins']){
 const C=E.createEdition(ed),L=lab(C),ids=new Map(L.all.map(i=>[L.key(i),i]));
 for(const attacker of ['fighter','gremlin'])for(const left of [null,'longsword'])
 for(const right of ['counteramulet','gaseousform','chainmail',null])for(let terrain=0;terrain<4;terrain++)for(let level=1;level<=5;level++){
   cool();if(right&&!ids.has(right))continue;
   const x={...L.defaults,attacker:ids.get(attacker),defender:ids.get('fighter'),left:ids.get(left)??null,right:ids.get(right)??null,level,terrain};
   const r=L.run(x),b=r.battle;
   const guard=attacker==='gremlin'?null:right,atk=(attacker==='gremlin'?20:40)+(left?30:0);
   const expected=guard==='counteramulet'?'reflect':guard==='gaseousform'?'block':'hit';
   const before=guard==='chainmail'?70:40;
   const hp=[Math.max(0,(attacker==='gremlin'?30:40)-(expected==='reflect'?atk:0)),Math.max(0,before-(expected==='hit'?atk:0))];
   const actual=b?.strikes[0];
   const pass=!!actual&&actual.effect===expected&&actual.hp.every((v,i)=>v===hp[i])&&r.game.tiles[b.at].owner===(hp[1]===0?0:1);
   out.push({ed,x,expected,hp,actual:actual?.hp,effect:actual?.effect,pass});
 }
}
const bad=out.filter(r=>!r.pass);
console.log(out.length,bad.length,[...new Set(bad.map(t=>t.ed))],bad[0]);
fs.writeFileSync(process.argv[2],JSON.stringify(out));
if(bad.length)process.exitCode=1;
