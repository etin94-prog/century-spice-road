// Serial, deterministic checks against the P21 evidence captured before this change.
const E=require('../dist/cept-engine'),lab=require('../dist/cept-lab-core'),cool=require('./cept-capacity.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict'),root=process.env.CEPT_REPORTS||'../reports/';
const read=s=>JSON.parse(fs.readFileSync(root+'cept-p21'+s+'.json'));
const rows=read('a'),old=new Map(read('b').map(c=>[c.uid,c])),spells=new Map(read('c').map(c=>[c.ed+'/'+c.id,c]));
const stage=process.argv[2],report={};
for(const ed of ({24:['ps2'],25:['saturn','ps1','dc'],26:['saga','3ds'],27:['revolt','begins']})[stage]){
 const C=E.createEdition(ed),L=lab(C),checks=[],errors=[],maps=[];
 const lookup=new Map(rows.filter(c=>c.ed===ed).map(c=>[c.id,c]));
 function check(uid,label,a,b){
  if(!require('node:util').isDeepStrictEqual(JSON.parse(JSON.stringify([a])),JSON.parse(JSON.stringify([b]))))errors.push({uid,label,a,b});
 }
 for(const id of L.all){
  cool();
  const {uid,kind,key,ability}=lookup.get(id),c=C.cards[id],rules=[];
  const test=(label,a,b)=>{check(uid,label,a,b);rules.push(label)};
  test('identity',L.key(id),key);
  const p=L.profile(id);
  for(const probe of p.probes)for(let n=0;n<probe.tests.length;n++)test(probe.label,L.inspect(probe,n).status,'pass');
  if(kind==='spell'){
   const prior=spells.get(uid),r=L.run(prior.x,true),ev=r.events[0];
   const changes=[];
   function diff(a,b,path){
    if(a===b)return;
    if(a&&b&&typeof a==='object'&&typeof b==='object'){
     for(const k of new Set([...Object.keys(a),...Object.keys(b)]))diff(a[k],b[k],path+'.'+k);
    }else changes.push([path,a,b]);
   }
   diff(ev.before,ev.after,'');
   test('spell state',changes,prior.diffs);
   test('spell targets',r.actions,prior.actions);
   const g=r.game,seat=r.actions.find(a=>a[0]==='targetPlayer')?.[1],tile=r.actions.find(a=>a[0]==='targetLand')?.[1];
   if(/^holyword\d+$/.test(key)&&seat!=null)test('die',g.players[seat].word,Number(key.slice(8)));
   if(key==='magicbolt')test('bolt',ev.before.tiles[tile].unit.hp-g.tiles[tile].unit.hp,20);
   if(key==='manna'&&/50/.test(ability))test('lap income',g.players[0].cash,9050-c.cost);
   if(key==='shatter')test('discard',g.players[1].hand.length,ev.before.players[1].hand.length-1);
   if(key==='fly')test('extra die',g.players[0].fly||g.fly,true);
  }else{
   for(const prior of old.get(uid)?.battle||[]){
    const b=L.run(prior.config).battle;
    test('battle stats',[b.attackST,b.defendST],prior.stats);
    test('strikes',b.strikes.map(t=>[t.effect,t.side,t.hp]),prior.strikes);
    test('settled',b.settled,prior.settled);
   }
   if(kind==='creature'){
    const b=L.run({...L.defaults,defender:id,terrain:c.element===0?1:0}).battle;
    test('defense',b.presentation.initialForms[1],id);
    if(/Attacks First/i.test(ability)&&!/(if |when |loses|remove|boost|neutralizes|gains|all |opponent|during|while|only)/i.test(ability)&&c.st>0)test('first strike',b.strikes[0]?.side,1);
    if(key==='gascloud')test('half damage',b.startHP[1]-b.strikes[0].hp[1],20);
   }else{
    for(const slot of ['left','right']){
     const b=L.run({...L.defaults,defender:L.defaults.attacker,[slot]:id}).battle;
     test('equipment '+slot,slot==='left'?b.atkItem:b.defItem,id);
    }
   }
  }
  checks.push({uid,key,rules});
 }
 console.log(ed,checks.length,'cards',errors.length,'differences',JSON.stringify(errors.slice(0,3)).slice(0,440));
 report[ed]={checks,errors,maps};
 const save=()=>fs.writeFileSync(root+'cept-p'+stage+'.json',JSON.stringify(report));
 save();
 if(errors.length){process.exitCode=1;continue}
 const random=Math.random;
 for(const mapId of Object.keys(C.maps).filter(k=>k.startsWith(ed+'-'))){
  for(const seats of ed==='saga'?[2,3,4]:[2])for(const seed of ed==='saga'?[1,2,3,910300+Object.keys(C.maps).indexOf(mapId)*17+seats]:[1])for(const limit of ed==='saga'?[40,60]:[ed==='begins'?25:60]){
   cool();
   let state=seed,steps=0,moves=0,invest=0,trades=0;
   Math.random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
   const reference=seed>3,deck=reference?(C.presets.fire||Object.values(C.presets)[0]):undefined;
   let s=C.start(seats,0,0,mapId,deck,deck,1,reference?'auto':'duel',limit);
   assert.equal(s.mapId,mapId);
   assert.ok(s.players.every(p=>p.template.every(i=>C.cards[i]&&!C.cards[i].catalogOnly)));
   const start=Date.now(),books=s.players.map(p=>p.template.join(','));
   let reached=null;
   if(ed==='saga'&&limit===60)assert.deepEqual(books,maps.at(-1).books);
   while(s.phase!=='over'){
    if(++steps%60===0){cool();s=JSON.parse(JSON.stringify(s))}
    const a=C.ai(s);
    if(a[0]==='roll'){
     moves++;
     if(!reached&&s.players.some((_,i)=>C.total(s,i)>=s.target))reached=s.round;
    }
    if(/level/i.test(a[0]))invest++;
    if(/symbol|gem/i.test(a[0]))trades++;
    assert.ok(steps<7000&&C.play(s,a),mapId+' '+steps+' '+JSON.stringify(a));
   }
   Math.random=random;
   const total=s.players.map((_,i)=>C.total(s,i));
   assert.ok(total.every(Number.isFinite));
   maps.push({mapId,seats,books,reached,cash:s.players.map(p=>p.cash),seed,limit,round:s.round,reason:s.endReason||'goal',winner:s.winner,target:s.target,total,moves,invest,trades,steps,ms:Date.now()-start});
  }
  save();
 }
 console.log(ed,maps.length,'matches',maps.filter(x=>x.reason==='goal').length,'goal');
}
