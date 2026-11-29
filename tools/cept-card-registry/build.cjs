#!/usr/bin/env node
// One list of every card across the editions, for the combined game to be built from.
// A card is known by its key (its name without spaces or marks); each edition that prints it adds its own values.
//   node tools/cept-card-registry/build.cjs                 summary
//   node tools/cept-card-registry/build.cjs --out=file.json  the whole list as JSON
//   node tools/cept-card-registry/build.cjs --gaps           cards that still lack rules or a painted picture
'use strict';
const fs=require('fs'),path=require('path');
const editions=['ps2','dc','saturn','ps1','3ds','saga','revolt','begins'];

function registry(root=path.join(__dirname,'..','..')){
  const dist=path.join(root,'dist'),engine=require(path.join(dist,'cept-engine'));
  const painted=new Set(fs.existsSync(path.join(dist,'art','cept-cards'))?fs.readdirSync(path.join(dist,'art','cept-cards')).map(f=>f.replace(/\.webp$/,'')):[]);
  const shapes=new Function(fs.readFileSync(path.join(dist,'cept-card-paint.js'),'utf8')+';return CepterCardPaint')();
  const cards=new Map();
  for(const edition of editions){
    const C=edition==='ps2'?engine:engine.createEdition(edition);
    C.cards.forEach((c,id)=>{
      if(!c||c.unlisted)return;
      const key=C.combo.key(c)||c.name;
      if(!cards.has(key))cards.set(key,{key,name:c.catalog?.name||c.name,kind:c.kind,category:c.kind==='creature'?null:c.category||null,editions:{}});
      const card=cards.get(key);
      // A Revolt dragon is bred rather than put in a book, so it is listed but has no book entry of its own.
      const bred=edition==='revolt'&&c.catalog?.ability==='Evo';
      card.editions[edition]={id,name:c.name,...(c.kind==='creature'?{element:c.element,st:c.st,hp:c.hp}:c.kind==='item'?{st:c.st||0,hp:c.hp||0}:{}),
        cost:c.cost,rarity:c.catalog?.rarity||null,playable:!c.catalogOnly,...(bred?{bred:true}:{}),ability:c.catalog?.ability||'',
        requires:c.catalog?.additionalCost||'',placement:c.catalog?.placement||'',equipment:c.catalog?.equipment||''};
      // A catalogue picture is one of the files under art/cept-catalog. The modern editions do not use them:
      // there the face is drawn by code until the card has a painted picture of its own.
      const file=!c.editionArt&&c.hasArt!==false&&id>=13?(id>42?'art/cept-catalog/'+c.catalog.path+'.webp':'art/cept-card-'+id+'.webp'):null;
      const shown=file&&fs.existsSync(path.join(dist,file));
      if(shown)card.catalogArt=file;
      card.editions[edition].face=shown?'catalog':'drawn';
      if(!card.shape&&c.kind!=='creature')card.shape=shapes.shapeFor(c,key);
    });
  }
  for(const card of cards.values()){
    const rows=Object.values(card.editions);
    card.playableIn=Object.keys(card.editions).filter(e=>card.editions[e].playable);
    card.bred=rows.every(r=>r.bred);
    // Values that are not the same in every edition have to be settled when the editions are combined.
    card.differs=['st','hp','cost','element'].filter(field=>new Set(rows.map(r=>r[field])).size>1);
    card.drawnIn=Object.keys(card.editions).filter(e=>card.editions[e].face==='drawn');
    card.art=painted.has(card.key)?'painted':!card.drawnIn.length?'catalog':card.catalogArt?'mixed':'drawn';
  }
  return [...cards.values()];
}

function summary(list){
  const count=test=>list.filter(test).length;
  const lines=[];
  lines.push('cards '+list.length+' · creatures '+count(c=>c.kind==='creature')+' · items '+count(c=>c.kind==='item')+' · spells '+count(c=>c.kind==='spell'));
  for(const edition of editions){
    const own=list.filter(c=>c.editions[edition]);
    lines.push(edition.padEnd(7)+' listed '+String(own.length).padStart(3)+' · playable '+String(own.filter(c=>c.editions[edition].playable).length).padStart(3)+
      ' · only here '+String(own.filter(c=>Object.keys(c.editions).length===1).length).padStart(3));
  }
  lines.push('art: catalogue picture in every edition '+count(c=>c.art==='catalog')+' · painted '+count(c=>c.art==='painted')+
    ' · drawn by code in some editions '+count(c=>c.art==='mixed')+' · drawn by code everywhere '+count(c=>c.art==='drawn'));
  lines.push('values differ between editions: '+count(c=>c.differs.length)+' · in one edition only: '+count(c=>Object.keys(c.editions).length===1));
  const waiting=list.filter(c=>!c.playableIn.length&&!c.bred);
  lines.push('rules not in any edition yet: '+waiting.length+(waiting.length?' ('+waiting.map(c=>c.name).join(', ')+')':''));
  const partly=list.filter(c=>c.playableIn.length&&c.playableIn.length<Object.keys(c.editions).length);
  lines.push('rules missing in some editions: '+partly.length+(partly.length?' ('+partly.map(c=>c.name+' ['+Object.keys(c.editions).filter(e=>!c.editions[e].playable).join('/')+']').join(', ')+')':''));
  lines.push('bred forms (Revolt): '+count(c=>c.bred));
  return lines.join('\n');
}

if(require.main===module){
  const arg=name=>process.argv.find(a=>a.startsWith('--'+name+'='))?.slice(name.length+3);
  const list=registry(arg('root'));
  if(arg('out'))fs.writeFileSync(arg('out'),JSON.stringify(list,null,1));
  if(process.argv.includes('--gaps')){
    for(const c of list)if(!c.playableIn.length&&!c.bred)console.log('rules  '+c.key+'  '+Object.keys(c.editions).join('/')+'  '+Object.values(c.editions)[0].ability);
    for(const c of list)if(c.drawnIn.length&&c.art!=='painted')console.log('art    '+c.key+'  '+c.kind+'  drawn in '+c.drawnIn.join('/'));
  }else console.log(summary(list));
}
module.exports={registry,summary,editions};
