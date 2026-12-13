// Sprite positions follow the six-column, five-row figure atlas.
const standingFigures=[
  'cepter','mage','knight','ranger',
  'rat','wolf','goblin','fighter','gas','kobold','dragonfly','flame',
  'minotaur','woodfolk','wall','beetle','dwarf','pan',
  'ash-hound','furnace','otter','tide','root','bear','falcon','lion'
];
function figure(index,label){
  const model = standingFigures[index];
  if(model){
    const image = document.createElement('img');
    image.className = 'cept-figure standing-model';
    image.src = 'art/cept-standing-'+model+'.webp';
    image.alt = label || '';
    return image;
  }
  const node=document.createElement('span');
  node.className='cept-figure';
  node.style.backgroundPosition=(index%6)*20+'% '+Math.floor(index/6)*25+'%';
  if(label){node.setAttribute('role','img');node.setAttribute('aria-label',label);}
  else node.setAttribute('aria-hidden','true');
  return node;
}
// The seat panel shows a cepter's face: the story rivals by name, everyone else by seat figure. A face not yet
// drawn (art/cept-faces/, see codex-cept-face-handoff.cjs) falls back to the standing figure, cropped to the head.
const cepterFaces={'하란':'haran','미렐':'mirel','도르크':'dork','세린':'serin','카일':'kyle','베스':'bess'};
// Faces that exist as files. Add a name here together with its art/cept-faces/<name>.webp, so a missing face
// is never requested.
const seatFaceFiles=new Set(['seat-cepter','seat-mage','seat-knight','seat-ranger','haran','mirel','dork','serin','kyle','bess']);
const missingFaces=new Set();
function seatFace(index,label){
  const model=standingFigures[index],key=cepterFaces[label]||(model&&'seat-'+model);
  if(!key||!seatFaceFiles.has(key)||missingFaces.has(key))return figure(index,label);
  const image=document.createElement('img');
  image.className='cept-figure standing-model seat-face';
  image.alt=label||'';
  image.onerror=()=>{
    image.onerror=null;missingFaces.add(key);image.classList.remove('seat-face');
    image.src='art/cept-standing-'+(model||'cepter')+'.webp';
  };
  image.src='art/cept-faces/'+key+'.webp';
  return image;
}
const redrawnCreatures=new Set([
  'fighter','goblin','wolf','minotaur','wallofstone','woodfolk','pillarofflame','dragonfly','gascloud',
  'kobold','dwarf','pan','tigerbeetle','giantrat','blueogre','redogre','greenogre','yellowogre',
  'skeleton','zombie','gargoyle','hydra','barometz','mermecoleo','golem','cerberus','creepingflame',
  'firegiant','dragon','phoenix','behemoth','kraken','lizardman','ninja','banshee','wallofice',
  'medusa','salamander','yeti','efreet','darkelf','valkyria','bandit','werewolf','pegasus'
]);
const practiceMiniatures={
  '잿빛 사냥개':'ash-hound','화로 파수꾼':'furnace','안개 수달':'otter','조수의 거인':'tide',
  '뿌리 병사':'root','산등성이 곰':'bear','바람 송골매':'falcon','구름 사자':'lion'
};
const voyageMinis=new Set('clockworkowl cleric archbishop brassidol basaltidol berserker caitsith catoblepas lavaworm pyrodrake gladiator battlegearalpha decoy willothewisp gremlin lilith wereboar harpy powdereater succubus dryad centaur hurricane wyvern'.split(' '));
const voyagePracticeFiles={"잿빛 사냥개": "ash-hound", "화로 파수꾼": "furnace-sentinel", "안개 수달": "mist-otter", "조수의 거인": "tidal-giant", "뿌리 병사": "root-knight", "산등성이 곰": "mountain-bear", "바람 송골매": "wind-falcon", "구름 사자": "cloud-lion"};
const voyageDetailIdle=new Set(['dragonfly','hellpyron','kraken','hydra','mantrap','willothewisp']);
const voyageRedrawnModels=new Set(['alp','homunculus','deathworm','nezha','pyroculus','manes']);
function voyageIdleFile(key){
  const slug=voyagePracticeFiles[key]||(voyageDetailIdle.has(key)?key:null);
  return slug?'art/cept-idle-'+slug+'.webp':null;
}
function voyageMotion(game){
  return !!game.newVoyage&&!document.documentElement.classList.contains('cept-lite')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function cepterWalkImage(game,seat){
  if(!game.newVoyage)return 'art/cept-walk-'+seat+'.webp';
  return voyageMotion(game)?'art/cept-voyage-walk-'+seat+'.webp':'art/cept-standing-'+standingFigures[seat]+'.webp';
}
const saturnExclusiveFigures=new Set(['bandersnatch','stranglevine','livinglegend','giantleech']);
function voyageMiniature(key,saturnFigure){
  const practiceFile=voyagePracticeFiles[key];
  const revision=saturnFigure?'saturn1':practiceFile?'practice2':key==='hellpyron'?'voyage2':voyageRedrawnModels.has(key)?'voyage3':'';
  return {key,src:'art/cept-voyage/'+encodeURIComponent(practiceFile||key)+'.webp'+(revision?'?v='+revision:''),source:'voyage-sd'};
}
function creatureMiniature(card){
  const key=cardArtKey(card);
  const saturnFigure=Cepter.edition==='saturn' && saturnExclusiveFigures.has(key);
  if((typeof NewWorld!=='undefined'||saturnFigure) && card.kind==='creature'){
    return voyageMiniature(key,saturnFigure);
  }
  // A figure drawn for this edition's own card comes first (cept-edition-figures.js).
  if(card.kind==='creature'&&typeof CepterEditionFigures!=='undefined'){
    const own=CepterEditionFigures[Cepter.edition]?.has(key)?Cepter.edition:CepterEditionFigures.shared.has(key)&&!beginsPrint()?'shared':null;
    if(own)return {key,src:'art/cept-figures/'+own+'/'+encodeURIComponent(key)+'.webp',source:'edition'};
  }
  if(redrawnCreatures.has(key))return {key,src:'art/cept-standing-'+key+'-sd.webp',source:'redrawn'};
  // Every catalogued creature has a miniature of its own; a file that fails to load falls back to a drawn figure.
  if(Object.hasOwn(practiceMiniatures,key))return {key,src:'art/cept-standing-'+practiceMiniatures[key]+'.webp',source:'practice'};
  return card.kind==='creature'&&card.catalog?voyageMiniature(key,false):{key,source:'procedural'};
}
// Sample the illustration window of the local print once per creature.
const voyagePortraitModels=new Map(),voyageModelURLs=new Map();
function voyagePortraitModel(id,card,key){
  if(voyagePortraitModels.has(id))return voyagePortraitModels.get(id);
  const build=async()=>{
    let palette;
    if(!card.editionArt&&card.hasArt!==false&&id>=13){
      const img=new Image();
      img.src=id>42?'art/cept-catalog/'+card.catalog.path+'.webp':'art/cept-card-'+id+'.webp';
      await img.decode();
      const sample=document.createElement('canvas');sample.width=sample.height=12;
      const ctx=sample.getContext('2d');
      ctx.drawImage(img,img.width*.28,img.height*.22,img.width*.44,img.height*.38,0,0,12,12);
      const pixels=ctx.getImageData(0,0,12,12).data,bins=new Map();
      for(let i=0;i<pixels.length;i+=4){
        const [r,g,b]=pixels.subarray(i,i+3),hi=Math.max(r,g,b);
        if(hi<48||hi-Math.min(r,g,b)<25)continue;
        const bin=[r>>6,g>>6,b>>6].join(','),entry=bins.get(bin)||[0,0,0,0];
        entry[0]++;entry[1]+=r;entry[2]+=g;entry[3]+=b;bins.set(bin,entry);
      }
      const peak=[...bins.values()].sort((a,b)=>b[0]-a[0])[0];
      if(peak)palette=[[.46,0],[.92,12],[.54,112]].map(([gain,base])=>'rgb('+peak.slice(1).map(sum=>Math.min(255,Math.round(sum/peak[0]*gain+base))).join(',')+')');
    }
    const canvas=originalCreatureCanvas(key,card,2,palette);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve));
    return URL.createObjectURL(blob);
  };
  const result=build().catch(()=>originalCreatureImage(key,card)).then(src=>{voyageModelURLs.set(id,src);return src;});
  voyagePortraitModels.set(id,result);return result;
}
function creatureFigure(id){
  const card=Cepter.cards[id],model=creatureMiniature(card);
  const image=document.createElement('img');
  image.className='cept-figure standing-model';
  image.dataset.creature=model.key;image.dataset.model=model.source;
  image.decoding='async';image.alt=card.name;
  const fallback=()=>{
    image.onerror=null;image.dataset.model='procedural';image.classList.add('generated-model');
    if(voyageModelURLs.has(id)){image.src=voyageModelURLs.get(id);return;}
    image.src=originalCreatureImage(model.key,card);
    if(typeof NewWorld!=='undefined')voyagePortraitModel(id,card,model.key).then(src=>{image.src=src;});
  };
  if(model.src){image.onerror=fallback;image.src=model.src;}
  else fallback();
  return image;
}
const cardFrameCache=new Map(),cardPortraits=new Map();
const cardElementNames={fire:'화',water:'수',earth:'지',air:'풍',neutral:'무속성',dual:'이중 속성'};
const cardColors={
  fire:['#2d1721','#a33b3b','#ffc27d'],water:['#14263e','#256d89','#aee9f4'],
  earth:['#1c2c24','#567142','#e7eca2'],air:['#282039','#755295','#e8ccff'],
  neutral:['#2b2830','#6d6378','#eedab8'],dual:['#25303a','#605c89','#fbce99'],
  item:['#302518','#896537','#ffe0a1'],spell:['#1c2941','#435589','#d4dafa']
};
function cardAppearance(card){
  const category=card.kind==='creature'?(card.catalog?.category||['fire','water','earth','air'][card.element]||'neutral'):card.kind;
  const type=card.kind==='creature'?(cardElementNames[category]||'무속성'):card.kind==='item'?'아이템':'주문';
  const stats=card.kind==='creature'?'ST '+card.st+'  /  HP '+card.hp:'';
  return {name:card.name,type,stats,colors:cardColors[category]||cardColors.neutral};
}
// A card without a painted face gets one drawn here: the edition's own printed values in an original frame,
// around a picture of the card. The picture is painted art when the card has some, and is drawn otherwise.
function cardFrame(id,appearance,painting,miniature,illustration=false){
  const cacheKey=id+(illustration?':illustration':miniature?':miniature':painting?':painted':'');
  if(cardFrameCache.has(cacheKey))return cardFrameCache.get(cacheKey);
  const {name,type,stats,colors:[dark,tone,trim]}=appearance,card=Cepter.cards[id];
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=400;
  const ctx=canvas.getContext('2d');
  if(beginsPrint()){
    const src=beginsCardFrame(ctx,card,appearance,painting,miniature);
    cardFrameCache.set(cacheKey,src);
    if(typeof keepCardFrame==='function')keepCardFrame(cacheKey);
    return src;
  }
  const fill=ctx.createLinearGradient(0,0,320,400);
  fill.addColorStop(0,tone);fill.addColorStop(.65,dark);
  ctx.fillStyle=fill;ctx.fillRect(0,0,320,400);
  const [x,y,w,h]=[14,40,292,254];
  if(painting){
    // Painted art fills the window and is cropped evenly where its shape differs.
    const scale=Math.max(w/painting.naturalWidth,h/painting.naturalHeight);
    const pw=painting.naturalWidth*scale,ph=painting.naturalHeight*scale;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    ctx.drawImage(painting,x+(w-pw)/2,y+(h-ph)/2,pw,ph);ctx.restore();
  }else CepterCardPaint.paint(ctx,card,cardArtKey(card),x,y,w,h,miniature);
  ctx.strokeStyle='#0b0a12';ctx.lineWidth=5;ctx.strokeRect(x,y,w,h);
  ctx.strokeStyle=trim;ctx.lineWidth=2;ctx.strokeRect(x-1,y-1,w+2,h+2);
  ctx.lineWidth=3;ctx.strokeRect(5,5,310,390);
  ctx.globalAlpha=.4;ctx.lineWidth=1.5;ctx.strokeRect(10,10,300,380);ctx.globalAlpha=1;
  // A small stud at each corner of the picture.
  ctx.fillStyle=trim;
  for(const [cx,cy] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){
    ctx.beginPath();ctx.moveTo(cx,cy-7);ctx.lineTo(cx+7,cy);ctx.lineTo(cx,cy+7);ctx.lineTo(cx-7,cy);ctx.closePath();ctx.fill();
  }
  ctx.textBaseline='middle';
  function text(label,at,line,size,width,color,align='center'){
    ctx.textAlign=align;ctx.font='700 '+size+'px system-ui,sans-serif';
    while(ctx.measureText(label).width>width&&size>14){size--;ctx.font='700 '+size+'px system-ui,sans-serif';}
    ctx.fillStyle=color;ctx.fillText(label,at,line,width);
  }
  text(type,160,23,21,190,trim);
  const rarity=card.catalog?.rarity;
  if(rarity)text(rarity,298,23,19,26,'#fff4dc','right');
  ctx.fillStyle='#0b0a12b8';ctx.fillRect(x,y+h+8,w,40);
  text(name,160,y+h+29,27,w-12,'#fff4dc');
  text(stats||type,160,361,23,w,trim);
  text(card.cost+' G',160,384,19,w,'#fff4dc');
  const src=canvas.toDataURL('image/jpeg',.84);cardFrameCache.set(cacheKey,src);
  // A served page keeps the drawn face on the device for the next match (cept-preload.js).
  if(typeof keepCardFrame==='function')keepCardFrame(cacheKey);
  return src;
}
const cardArtKey=card=>Cepter.combo.key(card)||card.name;
// Begins prints its cards on light parchment: dark ink, a thin rule round the picture, the element as a small
// coloured seal. The parchment is a drawn texture once art/cept-begins/frame.webp exists (cept-begins-art.js).
const beginsPrint=()=>Cepter.edition==='begins'&&typeof CepterBeginsArt!=='undefined'&&typeof NewWorld==='undefined';
let beginsParchment=null;
// A file URL can show the texture, but drawing it into a canvas would block the export.
if(typeof CepterBeginsArt!=='undefined'&&CepterBeginsArt.frame&&Cepter.edition==='begins'&&location.protocol!=='file:'){
  beginsParchment=new Image();beginsParchment.src='art/cept-begins/frame.webp';
}
function beginsCardFrame(ctx,card,{name,type,stats,colors:[,tone]},painting,miniature){
  const ink='#2b2118',faded='#6b5a43';
  if(beginsParchment?.complete&&beginsParchment.naturalWidth)ctx.drawImage(beginsParchment,0,0,320,400);
  else{
    const paper=ctx.createRadialGradient(160,180,40,160,200,280);
    paper.addColorStop(0,'#f3ead3');paper.addColorStop(.7,'#e6d7b6');paper.addColorStop(1,'#c9b48c');
    ctx.fillStyle=paper;ctx.fillRect(0,0,320,400);
    // A few fibres, the same on every card so the faces stay steady.
    ctx.globalAlpha=.08;ctx.strokeStyle=ink;ctx.lineWidth=1;
    for(let i=0;i<18;i++){const y0=(i*53)%400;ctx.beginPath();ctx.moveTo(0,y0);ctx.bezierCurveTo(110,y0+9,210,y0-7,320,y0+4);ctx.stroke();}
    ctx.globalAlpha=1;
  }
  const [x,y,w,h]=[22,48,276,236];
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  if(painting){
    const scale=Math.max(w/painting.naturalWidth,h/painting.naturalHeight);
    const pw=painting.naturalWidth*scale,ph=painting.naturalHeight*scale;
    ctx.drawImage(painting,x+(w-pw)/2,y+(h-ph)/2,pw,ph);
  }else{ctx.fillStyle='#d8c8a4';ctx.fillRect(x,y,w,h);CepterCardPaint.paint(ctx,card,cardArtKey(card),x,y,w,h,miniature);}
  ctx.restore();
  // The element reads at a glance, even at hand size: a band of its ink across the top, a frame of it round the
  // picture and the card's edge, a tint under the name, and a seal with the element's letter. Begins' own inks
  // are brighter than the shared card colours so fire, water, earth and wind never blur together.
  const category=card.kind==='creature'?(card.catalog?.category||['fire','water','earth','air'][card.element]||'neutral'):card.kind;
  const ink2={fire:'#c2412d',water:'#2468b0',earth:'#4d8a2e',air:'#8250b8',neutral:'#8a8f96',dual:'#a0527a',item:'#b8861c',spell:'#1f7a68'}[category]||tone;
  const letter={fire:'화',water:'수',earth:'지',air:'풍',neutral:'무',dual:'복',item:'도',spell:'주'}[category]||'무';
  ctx.fillStyle=ink2;ctx.globalAlpha=.92;ctx.fillRect(0,0,320,40);ctx.globalAlpha=.16;ctx.fillRect(14,y+h+8,292,104);ctx.globalAlpha=1;
  ctx.strokeStyle=ink2;ctx.lineWidth=10;ctx.strokeRect(5,5,310,390);
  ctx.lineWidth=7;ctx.strokeRect(x-4,y-4,w+8,h+8);
  ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
  ctx.globalAlpha=.55;ctx.lineWidth=1;ctx.strokeRect(x-8,y-8,w+16,h+16);ctx.strokeRect(11,11,298,378);ctx.globalAlpha=1;
  ctx.fillStyle=ink2;ctx.strokeStyle='#f6ecd2';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(160,y-24);ctx.lineTo(184,y);ctx.lineTo(160,y+24);ctx.lineTo(136,y);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.stroke();
  ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='900 21px "Noto Serif KR",serif';ctx.fillStyle='#fffaf0';ctx.fillText(letter,160,y+1);
  const text=(label,at,line,size,width,color,align='center',weight=700)=>{
    ctx.textAlign=align;ctx.font=weight+' '+size+'px "Noto Serif KR",serif';
    while(ctx.measureText(label).width>width&&size>13){size--;ctx.font=weight+' '+size+'px "Noto Serif KR",serif';}
    ctx.fillStyle=color;ctx.fillText(label,at,line,width);
  };
  text(type,30,21,18,110,'#fffaf0','left',700);
  const rarity=card.catalog?.rarity;
  if(rarity)text(rarity,290,21,18,40,'#fffaf0','right',700);
  text(name,160,y+h+30,27,w-10,ink);
  ctx.globalAlpha=.5;ctx.fillStyle=ink;ctx.fillRect(70,y+h+50,180,1);ctx.globalAlpha=1;
  text(stats||type,160,350,21,w,ink,'center',600);
  text(card.cost+' G',160,377,19,w,faded);
  return ctx.canvas.toDataURL('image/jpeg',.86);
}
// A plain face of the card's colour stands in while its picture waits to be drawn.
const cardBlanks=new Map();
function cardBlank([dark,tone,trim]){
  if(!cardBlanks.has(tone)){
    const canvas=document.createElement('canvas');canvas.width=32;canvas.height=40;
    const ctx=canvas.getContext('2d'),fill=ctx.createLinearGradient(0,0,32,40);
    fill.addColorStop(0,tone);fill.addColorStop(.65,dark);ctx.fillStyle=fill;ctx.fillRect(0,0,32,40);
    ctx.strokeStyle=trim;ctx.strokeRect(.5,.5,31,39);
    cardBlanks.set(tone,canvas.toDataURL());
  }
  return cardBlanks.get(tone);
}
// A few faces are drawn at once; a long list, such as the card library, is drawn over the following frames.
const cardFaceQueue=[];let cardFaceTime=16,cardFaceFrame=0;
function drawQueuedCardFaces(){
  cardFaceFrame=0;cardFaceTime=16;
  const until=performance.now()+8;
  while(cardFaceQueue.length&&performance.now()<until){
    const [img,id,appearance]=cardFaceQueue.shift();
    if(img.dataset.cardArt==='frame')img.src=cardFrame(id,appearance);
  }
  if(cardFaceQueue.length)cardFaceFrame=requestAnimationFrame(drawQueuedCardFaces);
}
function drawCardFace(img,id,appearance){
  if(cardFrameCache.has(String(id))||cardFaceTime>0&&!cardFaceQueue.length){
    const began=performance.now();
    img.src=cardFrame(id,appearance);
    cardFaceTime-=performance.now()-began;
  }else{
    img.src=cardBlank(appearance.colors);cardFaceQueue.push([img,id,appearance]);
  }
  if(!cardFaceFrame)cardFaceFrame=requestAnimationFrame(drawQueuedCardFaces);
}
function cardSeal(id){
  const card=Cepter.cards[id],appearance=cardAppearance(card);
  const img=document.createElement('img');img.className='card-face';img.width=400;img.height=500;img.decoding='async';
  img.alt=[appearance.name,appearance.type,appearance.stats].filter(Boolean).join(' · ');
  const cardKey=cardArtKey(card);
  const saturnFace=Cepter.edition==='saturn' && saturnExclusiveFigures.has(cardKey);
  // The face drawn around the card's own illustration. Outside the expedition it stands in where no print is kept.
  const illustrated=(src,missing)=>{
    const cached=cardFrameCache.get(id+':illustration');
    img.dataset.cardArt='illustration';
    if(cached){img.src=cached;return img;}
    img.src=cardBlank(appearance.colors);
    if(!src)return img;
    if(location.protocol==='file:'){img.src=src;return img;}
    if(!cardPortraits.has(src)){
      const painting=new Image();painting.src=src;
      cardPortraits.set(src,painting.decode().then(()=>painting).catch(()=>{cardPortraits.delete(src);return null;}));
    }
    cardPortraits.get(src).then(painting=>{
      if(painting)img.src=cardFrame(id,appearance,painting,null,true);
      else missing?.();
    });
    return img;
  };
  // Begins' own woodblock pictures, where drawn, stand in for the shared art.
  if(beginsPrint()&&CepterBeginsArt.cards.has(cardKey))return illustrated('art/cept-begins/cards/'+cardKey+'.webp');
  if(typeof NewWorld!=='undefined'||saturnFace)
    return illustrated(saturnFace?'art/cept-voyage-faces/'+cardKey+'.webp?v=saturn1':voyageCardIllustrations[cardKey]);
  const drawnFace=()=>{
    img.onerror=null;img.dataset.cardArt='frame';
    const key=cardArtKey(card);
    const model=card.kind==='creature'?creatureMiniature(card):null;
    const localPortrait=typeof CepterCardArt!=='undefined'&&CepterCardArt.has(key);
    // File URLs can display the sprites, but drawing one into a canvas would block export.
    const miniatureSrc=localPortrait||location.protocol==='file:'?null:model?.src;
    const style=miniatureSrc?'miniature':'painted',cached=cardFrameCache.get(id+':'+style);
    if(cached){img.dataset.cardArt=style;img.src=cached;return;}
    drawCardFace(img,id,appearance);
    if(!miniatureSrc&&!localPortrait)return;
    const portraitKey=miniatureSrc||key;
    if(!cardPortraits.has(portraitKey)){
      const painting=new Image();painting.src=miniatureSrc||'art/cept-cards/'+key+'.webp';
      cardPortraits.set(portraitKey,painting.decode().then(()=>painting).catch(()=>null));
    }
    cardPortraits.get(portraitKey).then(painting=>{
      if(!painting)return;
      img.dataset.cardArt=style;
      img.src=miniatureSrc?cardFrame(id,appearance,null,painting):cardFrame(id,appearance,painting);
    });
  };
  const fallback=()=>{
    img.onerror=null;
    const src=location.protocol==='file:'||typeof CepterCardArt!=='undefined'&&CepterCardArt.has(cardKey)||typeof voyageCardIllustrations==='undefined'?null:voyageCardIllustrations[cardKey];
    if(src)illustrated(src,drawnFace);else drawnFace();
  };
  // Modern faces use the edition's own printed values in an original local frame.
  if(card.editionArt||card.hasArt===false||id<13)fallback();
  else{
    img.dataset.cardArt='local';img.onerror=fallback;
    img.src=id>42?'art/cept-catalog/'+card.catalog.path+'.webp':'art/cept-card-'+id+'.webp';
  }
  return img;
}
