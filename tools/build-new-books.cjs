const fs=require('node:fs');
const path=require('node:path');
const base=require('../dist/cept-engine');
const archive=require('../dist/cept-archive-data');
const adapt=require('../dist/cept-books');
const {profiles}=require('../dist/cept-new-world');
const all=new Map();
for(const edition of ['ps2','dc','saturn','ps1','saga','3ds','revolt','begins']){
  const engine=base.createEdition(edition);
  const noPath=c=>c.kind+'/'+c.name;
  const identity=c=>c.catalog?.path?.split('/').pop()||noPath(c);
  const input=Object.entries(engine.presets);
  if(['ps2','dc'].includes(edition))for(const row of archive.books){
    const {deck}=adapt(engine,row);if(engine.validBook(deck))input.push([row.name,deck]);
  }
  const combos=engine.battleCombos||(['ps2','dc'].includes(edition)?engine.combo.recipes:[]);
  combos.forEach((entry,i)=>{
    const deck=engine.practiceBook(i);
    if(deck&&engine.validBook(deck))input.push(['콤보 '+(i+1)+' · '+(entry.groups||entry).map(group=>group[0]).join(' + '),deck]);
  });
  for(const [name,deck] of input){
    const cards=deck.map(i=>engine.cards[i]);
    if(!engine.validBook(deck))throw Error(edition+' '+name);
    const key=JSON.stringify(cards.map(identity).sort());
    const id=require('node:crypto').createHash('sha256').update(key).digest('hex').slice(0,16);
    const counts=['creature','item','spell'].map(k=>cards.filter(c=>c.kind===k).length);
    const elements=[0,1,2,3].map(e=>cards.filter(c=>c.kind==='creature'&&c.element===e).length);
    const early=cards.filter(c=>c.kind==='creature'&&c.cost<=60&&!c.catalog?.additionalCost).length;
    const power=cards.reduce((n,c)=>n+Math.max(c.st||0,c.hp||0),0);
    const style=counts[2]/deck.length>.42?'주문 운용':counts[1]/deck.length>.21?'장비 침략':['화염','물','대지','바람'][elements.indexOf(Math.max(...elements))]+' 연쇄';
    if(!all.has(key))all.set(key,{id,versions:{}});
    const versions=all.get(key).versions;
    const labels={intro:'개척자의 균형 덱',fire:'화염 선봉',stronghold:'요새 수비대'};
    const display=labels[name]||name.replace(/^(?:begins|saga|revolt|3ds)-\d+-/,'').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-#]/g,' ');
    if(!versions[edition])versions[edition]={profile:profiles(cards),name:display,deck,counts,elements,early,power,style,handbook:[...new Set(deck)].map(id=>engine.cards[id].name+' ×'+deck.filter(x=>x===id).length)};
  }
}
// Translate only complete recipes that satisfy the receiving edition's rules.
for(const edition of ['ps2','dc','saturn','ps1','saga','3ds','revolt','begins']){
  const c=base.createEdition(edition),ids=new Map();
  c.cards.forEach((card,i)=>{if(!card.unlisted&&!card.catalogOnly&&!card.generatedOnly)ids.set(card.catalog?.path?.split('/').pop()||card.kind+'/'+card.name,i);});
  for(const [key,row] of all){
    if(row.versions[edition])continue;
    const deck=JSON.parse(key).map(k=>ids.get(k));
    if(deck.includes(undefined)||!c.validBook(deck))continue;
    const cards=deck.map(id=>c.cards[id]),v=Object.values(row.versions)[0];
    const elements=[0,1,2,3].map(e=>cards.filter(c=>c.kind==='creature'&&c.element===e).length);
    (row.compatible??={})[edition]={profile:profiles(cards),name:v.name,style:v.style,counts:v.counts,deck,elements,early:cards.filter(c=>c.kind==='creature'&&c.cost<=60&&!c.catalog?.additionalCost).length,power:cards.reduce((n,c)=>n+Math.max(c.st||0,c.hp||0),0)};
  }
}
const result=Array.from(all.values());
fs.writeFileSync(path.join(__dirname,'../dist/cept-new-books.json'),JSON.stringify(result));
console.log(result.length+' unique books');