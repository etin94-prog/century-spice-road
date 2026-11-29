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
function creatureFigure(id){
  const card=Cepter.cards[id];
  if(id<8)return figure(18+id,card.name);
  if(id>=13&&id<=26)return figure(4+id-13,card.name);
  const image=document.createElement('img');
  image.className='cept-figure standing-model generated-model';
  image.src=originalCreatureImage(Cepter.combo.key(card)||card.name,card.element);
  image.alt=card.name;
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
function cardFrame(id,appearance,painting){
  const cacheKey=id+(painting?':painted':'');
  if(cardFrameCache.has(cacheKey))return cardFrameCache.get(cacheKey);
  const {name,type,stats,colors:[dark,tone,trim]}=appearance,card=Cepter.cards[id];
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=400;
  const ctx=canvas.getContext('2d');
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
  }else CepterCardPaint.paint(ctx,card,cardArtKey(card),x,y,w,h);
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
  const src=canvas.toDataURL('image/jpeg',.84);cardFrameCache.set(cacheKey,src);return src;
}
const cardArtKey=card=>Cepter.combo.key(card)||card.name;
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
  const fallback=()=>{
    img.onerror=null;img.dataset.cardArt='frame';
    const key=cardArtKey(card);
    if(cardFrameCache.has(id+':painted')){img.dataset.cardArt='painted';img.src=cardFrameCache.get(id+':painted');return;}
    drawCardFace(img,id,appearance);
    // Painted art made for the card replaces the drawn picture once it has loaded.
    if(typeof CepterCardArt==='undefined'||!CepterCardArt.has(key))return;
    if(!cardPortraits.has(key)){
      const painting=new Image();painting.src='art/cept-cards/'+key+'.webp';
      cardPortraits.set(key,painting.decode().then(()=>painting).catch(()=>null));
    }
    cardPortraits.get(key).then(painting=>{
      if(painting){img.dataset.cardArt='painted';img.src=cardFrame(id,appearance,painting);}
    });
  };
  // Modern faces use the edition's own printed values in an original local frame.
  if(card.editionArt||card.hasArt===false||id<13)fallback();
  else{
    img.dataset.cardArt='local';img.onerror=fallback;
    img.src=id>42?'art/cept-catalog/'+card.catalog.path+'.webp':'art/cept-card-'+id+'.webp';
  }
  return img;
}
