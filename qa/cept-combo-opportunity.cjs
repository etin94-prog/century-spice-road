// Classify opportunities separately from selections and actual effects.
const C=require('../dist/cept-engine'),cool=require('./cept-capacity.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const id=n=>C.cards.findIndex(c=>c?.catalog&&C.combo.key(c)===n);
const name=i=>C.combo.key(C.cards[i]);
const [mode,path]=process.argv.slice(2),forced=mode==='forced';
const rows=[];
const save=()=>fs.writeFileSync(path,JSON.stringify(rows));
let seed=0;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(const [i,g] of C.combo.recipes.entries()){
 const book=C.practiceBook(i);
 const materials=g.map(group=>group.find(n=>book.includes(id(n))));
 assert.ok(materials.every(Boolean));
 const row={recipe:i+1,materials,trials:0,handReady:0,candidate:0,selected:0,equipped:0,blocked:0,finished:0,levels:[],negative:0,poorAction:0,richAction:0,poorChance:0,richChance:0,invalid:0};rows.push(row);
 for(let trial=0;trial<(mode==='cross'?10:30);trial++){
  cool();seed=(forced?720000:mode==='cross'?740000:730000)+100*i+trial;
  const level=mode==='cross'?trial%4:2;
  const s=C.start(2,0,3000,'market',book,C.practiceBook((i+trial+1)%108),level);
  assert.ok(C.setOpeningBook(s,0,book,true));assert.deepEqual(s.players[0].template,book);
  row.trials++;
  let held=false,op=false,chosen=false,worn=false;
  if(forced){
    const p=s.players[0],ids=materials.map(id),cre=ids.filter(n=>C.cards[n].kind==='creature'),item=ids.find(n=>C.cards[n].kind==='item'),spell=ids.find(n=>C.cards[n].kind==='spell');
    const places=s.tiles.flatMap((t,n)=>C.territoryType(t.type)?[n]:[]);
    function land(at,owner,n){Object.assign(s.tiles[at],{owner,type:trial%4,level:1+trial%5,unit:{id:n,hp:C.cards[n].hp}})}
    p.hand=[...ids,id('fighter')];p.cash=trial<20?9000:0;
    s.players[1].hand=[];p.pos=places[0];land(p.pos,1,id(trial%2?'fighter':'goblin'));
    cre.forEach((n,j)=>land(places[1+j],0,n));
    if(!spell&&item!=null&&cre.length){
      s.phase='attack';s.battle={at:p.pos,inv:cre.at(-1),atkItem:null,defItem:null};
      p.hand=[item];
    }else if(!spell)s.phase='land';
    if(trial>=20)row.negative++;
  }
  for(let step=0;step<(forced?1:12000)&&s.phase!=='over';step++){
    const actor=C.actor(s),p=s.players[actor],a=C.ai(s);
    assert.ok(a);
    if(actor===0&&['spell','land','attack','defend'].includes(s.phase)){
      const hand=p.hand.map(name);
      held ||= C.combo.matches(g,hand);
      const present=hand.concat(s.tiles.filter(t=>t.owner===0&&t.unit).map(t=>name(t.unit.id)));
      const b=s.battle;
      const unit=s.phase==='attack'?b.inv:s.phase==='defend'?b.guard:null;
      if(unit!=null)present.push(name(unit));
      if(C.combo.matches(g,present)){
        const match=([k,j])=>['cast','equip','summon','invade'].includes(k)&&materials.includes(hand[j]);
        const choices=C.choices(s);
        if(choices.some(match)){op=true;if(match(a))chosen=true}
        if(a[0]==='equip'&&unit!=null&&C.combo.matches(g,[name(unit),hand[a[1]]]))worn=true;
      }
    }
    if(!C.play(s,a)){row.invalid++;throw Error(i+' '+a)}
  }
  row.handReady+=+held;row.candidate+=+op;row.selected+=+chosen;row.equipped+=+worn;
  if(forced){
    if(!op)row.blocked++;
    row[trial<20?'richAction':'poorAction']+=+chosen;
    row[trial<20?'richChance':'poorChance']+=+op;
  }
  if(!forced){assert.equal(s.phase,'over');row.finished++;row.levels.push([level,s.winner,s.round]);}
 }
 if(i%10===9)save();
}
save();
console.log(mode,Object.fromEntries(['trials','handReady','candidate','selected','equipped','blocked','finished','invalid'].map(k=>[k,rows.reduce((a,b)=>a+b[k],0)])));
