let seenMapEffect=0,mapPlayback=null,freshSummon=null;

function paintMapAccent(layer,name,x,y,size){
  const src=CepterBattleArt.accents[name];
  if(!src||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const image=el('img',null,'map-painted-fx');image.alt='';image.src=src;image.dataset.accent=name;
  Object.assign(image.style,{left:x+'px',top:y+'px',width:size+'px'});
  image.addEventListener('animationend',()=>image.remove(),{once:true});layer.append(image);
}
function marchMs(event){
  const tiles=$('map').querySelectorAll('.tile'),a=tiles[event.source],b=tiles[event.tile];
  const span=Math.hypot(b.offsetLeft-a.offsetLeft,b.offsetTop-a.offsetTop)/(b.offsetWidth||1);
  return Math.round(Math.min(1900,700+span*230)*(typeof fastPlay!=='undefined'&&fastPlay?.6:1));
}
function cancelMapEffect(){
  if(!mapPlayback)return;
  clearTimeout(mapPlayback.end);
  cancelAnimationFrame(mapPlayback.spin);
  mapPlayback.layer.summonTarget?.classList.remove('summon-reveal');
  mapPlayback.layer.remove();mapPlayback.layer.marcher?.classList.remove('marching');
  mapPlayback.layer.breaking?.remove();clearTimeout(mapPlayback.layer.crack);
  $('game').classList.remove('showing-map-effect','rolling');
  $('game').inert=false;
  mapPlayback=null;
}

// The card destroyed comes to the middle of the board, is seen for a moment, cracks and falls apart.
const breakMs=2300;
function breakCard(layer,event,quiet){
  const card=C.cards[event.card],box=el('div',null,'card-break'),face=el('div',null,'card-break-face');box.setAttribute('role','status');
  const seal=cardSeal(event.card);face.append(seal);
  if(!quiet){
    // Eight splinters that meet in one point off the middle; together they are the whole card.
    const rim=[[0,0],[48,0],[100,0],[100,42],[100,100],[56,100],[0,100],[0,58]],heart=[46,44];
    rim.forEach((a,i)=>{
      const z=rim[(i+1)%rim.length],part=el('i',null,'card-shard'),picture=cardSeal(event.card);picture.alt='';part.setAttribute('aria-hidden','true');
      part.style.clipPath='polygon('+[heart,a,z].map(q=>q[0]+'% '+q[1]+'%').join()+')';
      const x=(a[0]+z[0])/2-heart[0],y=(a[1]+z[1])/2-heart[1];
      part.style.setProperty('--dx',x*1.7+'%');part.style.setProperty('--dy',y*1.1+'%');part.style.setProperty('--turn',(i%2?-1:1)*(35+i*9)+'deg');
      part.append(picture);face.append(part);
    });
  }
  box.append(face,el('strong',(event.title?event.title+' · ':'')+card.name+' 파괴'));
  $('mapViewport').append(box);layer.breaking=box;layer.classList.add('breaking');
  layer.crack=setTimeout(()=>playEffect('shatter'),quiet?0:1150);
}
// Damage, healing and the name of what was cast are written where they hide no creature and no cepter: over the heads of
// whoever stands on the land, under the land, or beside it, whichever covers the least.
function placeMapLabels(layer,tiles,event){
  const figures=[],board=$('map');
  // Measured against the board itself, so a camera still on its way changes nothing.
  const ground=board.getBoundingClientRect(),size=ground.width/board.offsetWidth||1;
  const stand=(node,at)=>{const r=node.getBoundingClientRect();if(r.width)figures.push({left:(r.left-ground.left)/size,right:(r.right-ground.left)/size,top:(r.top-ground.top)/size,bottom:(r.bottom-ground.top)/size,at});};
  tiles.forEach((tile,at)=>{const unit=tile.querySelector('.summoned');if(unit)stand(unit,at);});
  for(const pawn of board.querySelectorAll('.pawn'))stand(pawn.querySelector('.standing-model')||pawn,s.players[pawn.dataset.seat]?.pos);
  const taken=[];
  // The part of the board in sight once the camera has come to rest, below the turn strip and above the hand.
  const view=$('mapViewport'),camera=new DOMMatrixReadOnly(board.style.transform||'none'),zoom=camera.a||1,hand=$('handPeek');
  const floor=hand?.offsetHeight?Math.min(view.clientHeight,hand.getBoundingClientRect().top-view.getBoundingClientRect().top):view.clientHeight;
  const sight={left:-(board.offsetLeft+camera.e)/zoom+4,right:(view.clientWidth-board.offsetLeft-camera.e)/zoom-4,
    top:((matchHud.offsetHeight||0)+48-board.offsetTop-camera.f)/zoom,bottom:(floor-6-board.offsetTop-camera.f)/zoom};
  const shared=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
  const place=(node,at)=>{
    const tile=tiles[at],w=node.offsetWidth,h=node.offsetHeight;if(!tile||!w)return;
    const x=tile.offsetLeft,y=tile.offsetTop+tile.offsetHeight*.5,half=tile.offsetWidth/2,own=figures.filter(f=>f.at===at);
    const head=Math.min(y-12,...own.map(f=>f.top))-4,foot=y+tile.offsetHeight*.5+2;
    const left=Math.min(x-half,...own.map(f=>f.left))-w/2-4,right=Math.max(x+half,...own.map(f=>f.right))+w/2+4;
    let best=null;
    for(const [cx,top] of [[x,head-h],[x,foot],[left,y-h/2],[right,y-h/2],[x,head-h*2],[x,foot+h],[left,foot],[right,foot],[left,head],[right,head]]){
      const mid=Math.max(sight.left+w/2,Math.min(sight.right-w/2,cx)),up=Math.max(sight.top,Math.min(sight.bottom-h,top));
      const box={left:mid-w/2,right:mid+w/2,top:up,bottom:up+h};
      const cost=figures.reduce((sum,f)=>sum+shared(box,f),0)+taken.reduce((sum,b)=>sum+shared(box,b)*3,0)
        +Math.hypot(mid-x,up+h/2-y)*h*.12;
      if(!best||cost<best.cost-w*h*.03)best={cost,box};
    }
    taken.push(best.box);
    Object.assign(node.style,{left:best.box.left+'px',top:best.box.top+'px',translate:'0 0'});
    if(node.classList.contains('map-damage'))node.style.transform='none';
  };
  const badge=layer.querySelector('.map-fx-badge.aside');
  if(badge)place(badge,event.tile);
  layer.querySelectorAll('.map-damage').forEach(node=>place(node,+node.dataset.at));
}
function presentMapEffect(event){
  if(!event||event.sequence===seenMapEffect)return !!mapPlayback;
  cancelMapEffect();
  stopWalk();
  seenMapEffect=event.sequence;
  const map=$('map'),tiles=map.querySelectorAll('.tile'),target=tiles[event.tile];
  if(!target)return false;
  let sound=event.type;
  if(event.type==='summon')announceCreatures([s.tiles[event.tile]?.unit?.id]);
  if(event.type==='invade'&&s.battle)announceCreatures([s.battle.inv,s.tiles[s.battle.at]?.unit?.id]);
  const rolling=event.type==='roll',quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A die the player stopped by hand has been seen already: the board shows where it stopped without a second spin.
  const stopped=rolling&&typeof rollAlreadyShown!=='undefined'&&rollAlreadyShown;
  if(rolling&&typeof rollAlreadyShown!=='undefined')rollAlreadyShown=false;
  const layer=el('div',null,'map-effect '+event.type),fx=el('div',null,'map-burst');
  layer.setAttribute('role','status');
  // The isometric tile is translated left by half its width; offsetLeft is its center.
  const point=t=>[t.offsetLeft,t.offsetTop+t.offsetHeight*.50];
  const [x,y]=point(target),[sx,sy]=point(tiles[event.source]||target);
  const anchor=el('div',null,'map-fx-anchor');
  anchor.style.left=x+'px';anchor.style.top=y+'px';
  const title=el('small',event.title||''),label=el('strong',event.label,'map-fx-label');
  const artCard=C.cards[event.abilityId];
  const signatures=[event.synthesis?'synthesis':null,artCard?'secret-art':null,event.battleCue].filter(Boolean);
  for(const signature of signatures){
    const mark=el('i',null,'map-edition-cue');mark.dataset.cue=signature;mark.setAttribute('aria-hidden','true');
    if(!quiet)anchor.append(mark);
    layer.dataset.editionCue=(layer.dataset.editionCue||'')+' '+signature;
  }
  const cueLabels={synthesis:'합성',evo:'에보',vigorous:'불굴'};
  const caption=signatures.map(signature=>cueLabels[signature]).filter(word=>word&&!event.label.includes(word)).join(' · ');
  if(caption)label.append(el('small',' · '+caption,'map-cue-text'));
  const spell=event.spellId!=null?(CepterBattleMotion.spellFor(C,event.spellId)||(s.newVoyage&&C.cards[event.spellId]?{
    key:C.combo.key(C.cards[event.spellId]),number:event.spellId,pattern:'sigil_pillar',fx:'magic',durationMs:680
  }:null)):artCard?{
    key:C.combo.key(artCard),number:artCard.catalog?.number??event.abilityId,pattern:'sigil_pillar',fx:'magic',category:'sflash',durationMs:680
  }:null;
  const radius=Math.max(66,Math.min(138,target.offsetWidth*1.45));
  let accent={summon:'portal',invade:'arc',heal:'renew',bolt:'ice',shatter:'impact',cast:'burst',march:'portal'}[event.type];
  if(spell){
    title.textContent=artCard?artCard.name+' · 비술':C.cards[event.spellId].name;
    layer.dataset.spell=spell.key;
    const damage=event.hits?.some(h=>h.damage>0)||/^[−-]\d+ HP/.test(event.label);
    const [pattern,light]=CepterBattleMotion.spellVisual(spell,event,damage);
    if(s.newVoyage){
      sound=({ash:'shatter',death:'death',magic:'cast',gale:'gale',wave:'wave',ember:'ember',bolt:'bolt',heal:'heal'})[light]||event.type;
      const palette=CepterBattleFx.palettes[light]||CepterBattleFx.palettes.magic;
      anchor.style.setProperty('--voyage-light',palette[1]);
      const halo=el('i',null,'voyage-spell-ground');halo.setAttribute('aria-hidden','true');anchor.append(halo);
      if(!quiet){
        const crest=cardSeal(event.spellId??event.abilityId);crest.alt='';crest.classList.add('voyage-spell-crest');anchor.append(crest);
      }
    }
    accent={heal:'renew',ember:'impact',bolt:'ice',wave:'ice',ash:'impact',gale:'portal'}[light]||'burst';
    if(!quiet){
      const seal=el('i',null,'map-spell-seal');seal.dataset.pattern=pattern;seal.setAttribute('aria-hidden','true');
      seal.style.setProperty('--spell-hue',((spell.number*137)%360)+'deg');
      seal.style.setProperty('--spell-duration',spell.durationMs+'ms');
      seal.style.setProperty('--spell-angle',((spell.number*29)%90-45)+'deg');
      const colors=light===spell.fx&&spell.palette?spell.palette:CepterBattleFx.palettes[light]||CepterBattleFx.palettes.magic;
      seal.style.setProperty('--spell-light',colors[1]);
      for(let i=0;i<5;i++){
        const spark=el('i');spark.style.setProperty('--spell-ray',((spell.number*17+i*72)%360)+'deg');
        spark.style.setProperty('--spell-step',i);seal.append(spark);
      }
      anchor.append(seal);
    }
  }
  const breaks=C.cards[event.card]?.name!=null;
  if(breaks)breakCard(layer,event,quiet);
  else playEffect(rolling&&s.newVoyage?'tableRoll':sound==='march'?'step':sound);
  let spin;
  const tabletopRoll=rolling&&s.newVoyage;
  if(tabletopRoll){
    layer.className='map-effect voyage-roll';
    const group=el('div',null,'voyage-dice-group');group.setAttribute('aria-hidden','true');
    for(const [index,value] of event.faces.entries()){
      const cube=el('span',null,'voyage-die');
      const sides=event.sides||6;
      for(let face=0;face<6;face++){
        const shown=face?(value+face-(event.zeroBased?0:1))%sides+(event.zeroBased?0:1):value;
        cube.append(el('b',String(shown)));
      }
      cube.style.setProperty('--cant',index%2?'10deg':'-12deg');group.append(cube);
    }
    const result=el('strong','이동 '+event.label+'칸','voyage-roll-result');
    anchor.classList.add('voyage-throw');anchor.append(group,result);layer.append(anchor);
  }else if(rolling){
    const dice=el('div',null,'map-dice');
    const faces=event.faces.map(value=>{const face=el('b',value,'map-die');const rim=el('span',null,'dice-setting');rim.append(face);dice.append(rim);return face;});
    dice.setAttribute('aria-hidden','true');
    layer.append(dice,el('span','이동 '+event.label+'칸','roll-result'));
    if(!quiet&&!stopped){
      const started=performance.now(),length=585;
      let previous=-1;
      const rollFrame=now=>{
        const tick=Math.min(9,Math.floor((now-started)/length*9));
        if(tick!==previous){
          faces.forEach((face,i)=>{face.textContent=tick<9?(event.zeroBased?0:1)+(tick+i)%event.sides:event.faces[i];});
          previous=tick;
        }
        if(tick===9){layer.classList.add('settled');return;}
        mapPlayback.spin=requestAnimationFrame(rollFrame);
      };
      spin=requestAnimationFrame(rollFrame);
    }else layer.classList.add('settled');
  }else{
    anchor.append(fx);layer.append(anchor);
    if(!event.hits?.length)paintMapAccent(layer,accent,x,y,radius);
    const summoned=event.type==='summon'?s.tiles[event.tile]?.unit?.id:null;
    if(summoned!=null)freshSummon={tile:event.tile,id:summoned};
    if(summoned!=null&&!quiet){
      const card=cardSeal(summoned),model=creatureFigure(summoned);
      card.alt='';model.alt='';
      card.classList.add('map-fx-card');model.classList.add('map-fx-figure');
      // The creature comes out of the card at the size and on the spot it will stand at, and stays so.
      const stands=target.querySelector('.summoned');
      if(stands?.offsetHeight)Object.assign(model.style,{left:target.offsetLeft-target.offsetWidth/2+stands.offsetLeft-x+'px',top:target.offsetTop+stands.offsetTop-y+'px',
        height:stands.offsetHeight+'px',maxWidth:target.offsetWidth*.84+'px'});
      if(s.newVoyage&&!document.documentElement.classList.contains('cept-lite')){
        const e=C.cards[summoned].element,style=['fire','water','earth','wind'][e]||'star';
        anchor.dataset.affinity=style;
        anchor.style.setProperty('--crest-tint',['#ff803b','#79eaff','#bcf476','#edbeff'][e]||'#fff1c1');
        for(let i=0;i<8;i++){
          const spark=el('i',null,'crest-spark '+style),a=i*Math.PI/4;
          spark.setAttribute('aria-hidden','true');
          spark.style.setProperty('--dx',Math.cos(a)*radius*(style==='wind'?.8:.53)+'px');
          spark.style.setProperty('--dy',radius*(Math.sin(a)*.38-(style==='fire'?.85:.45))+'px');
          spark.style.setProperty('--twist',(i*45+(style==='earth'?135:0))+'deg');
          spark.style.animationDelay=(.18+(i%3)*.052)+'s';anchor.prepend(spark);
        }
      }
      anchor.append(card,model);
      target.classList.add('summon-reveal');
      layer.summonTarget=target;
    }
    for(const [index,hit] of (event.hits||[]).entries()){
      if(!tiles[hit.at])continue;
      const [hx,hy]=point(tiles[hit.at]),marker=el('strong','−'+hit.damage,'map-damage');
      marker.style.left=hx+'px';marker.style.top=hy+tiles[hit.at].offsetHeight*.3+'px';
      marker.dataset.at=hit.at;marker.setAttribute('aria-label',(hit.at+1)+'번 영지 '+hit.damage+' 피해'+(hit.defeated?' · 격파':''));
      if(hit.defeated){marker.classList.add('defeated');marker.append(el('small','격파'));}
      layer.append(marker);
      if(index<8)paintMapAccent(layer,accent||'impact',hx,hy,radius*.82);
      if(!quiet&&(!s.newVoyage||index<6)){
        const pulse=el('i',null,'map-hit-pulse');
        Object.assign(pulse.style,{left:hx+'px',top:hy+'px'});
        pulse.classList.toggle('defeated',!!hit.defeated);
        pulse.setAttribute('aria-hidden','true');
        layer.append(pulse);
      }
    }
    if(event.type==='invade'){
      const sigil=el('i','⚔','map-sigil');sigil.style.top=target.offsetHeight*.36+'px';
      sigil.setAttribute('aria-hidden','true');anchor.append(sigil);
      // The scenery of the coming battle is made ready out of sight, so the stage does not open on black.
      const scene=typeof battleBackdrop==='function'&&battleBackdrop(s.tiles[event.tile]?.type,C.edition);
      if(scene){const next=el('img',null,'map-next-scene');next.alt='';next.src=scene;next.setAttribute('aria-hidden','true');layer.append(next);}
    }
    const badge=el('div',null,'map-fx-badge');badge.append(title,label);
    badge.style.left='clamp(59px,'+x+'px,calc(100% - 59px))';
    // Placed beside the figures once it is on the board and has a size. A summon and a march have their own rule.
    if(!['summon','march'].includes(event.type))badge.classList.add('aside');
    badge.style.top='max(36px,'+(y-12)+'px)';layer.append(badge);
    // The badge stays above the hand at the foot of the screen, frame by frame while the camera may still be gliding.
    {
      const hand=document.getElementById('handPeek');let seen=false,waited=0,checks=0;
      const keep=()=>{
        // The effect's layer is put on the board after the badge is made; wait for it, and stop once it has gone.
        if(!badge.isConnected){if(!seen&&waited++<30)requestAnimationFrame(keep);return;}
        seen=true;
        const foot=hand?.offsetHeight?hand.getBoundingClientRect().top-6:Infinity;
        const was=parseFloat(badge.style.marginTop)||0,box=badge.getBoundingClientRect(),scale=box.height/(badge.offsetHeight||box.height)||1;
        const natural=box.bottom-was*scale;
        badge.style.marginTop=natural>foot?(-(natural-foot)/scale)+'px':'';
        // Looked at again once the camera has settled, not on every frame: each look asks for a layout.
        if(checks++<2)setTimeout(()=>requestAnimationFrame(keep),340);
      };
      keep();
    }
    // A creature sent to another land walks there; it does not vanish here and appear there.
    const walker=event.unit!=null&&!quiet&&event.source!==event.tile?tiles[event.source]?.querySelector('.summoned'):null;
    if(walker){
      const figure=walker.cloneNode(false),span=Math.hypot(x-sx,y-sy)/(target.offsetWidth||1),box=tiles[event.source],ms=marchMs(event);
      figure.className='marching-creature';figure.alt='';figure.removeAttribute('style');
      figure.style.left=box.offsetLeft-box.offsetWidth/2+walker.offsetLeft+'px';figure.style.top=box.offsetTop+walker.offsetTop+'px';
      figure.style.height=walker.offsetHeight+'px';layer.append(figure);
      box.classList.add('marching');layer.marcher=box;
      const steps=Math.max(2,Math.min(8,Math.round(span*2))),face=x<sx?' scaleX(-1)':'',reach=event.type==='invade'?.72:1,frames=[];
      for(let k=0;k<=steps*2;k++){
        const t=k/(steps*2),up=k%2,lean=up?(k%4===1?-5:5):0;
        frames.push({transform:'translate('+(x-sx)*reach*t+'px,'+((y-sy)*reach*t-(up?walker.offsetHeight*.09:0))+'px) rotate('+lean+'deg)'+face});
      }
      figure.animate(frames,{duration:ms,fill:'forwards',easing:'linear'});
      if(event.type==='march')for(let k=1;k<steps;k++)setTimeout(()=>{if(layer.isConnected)playEffect('step');},ms*k/steps);
    }else if(!quiet&&(sx!==x||sy!==y)){
      const spark=el('i',null,'map-projectile');layer.append(spark);
      // Carried by a transform from where it is thrown, so the board is not repainted while it flies.
      spark.style.left=sx+'px';spark.style.top=sy+'px';
      spark.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+(x-sx)+'px,'+(y-sy)+'px)',opacity:1}],{duration:320,easing:'ease-in'});
    }
  }
  // The card played leaves its place in the hand and flies to the land, where the card of the effect takes over.
  const played=quiet||typeof handSlotOf!=='function'||tableTurned()?null:event.type==='summon'?[s.tiles[event.tile]?.unit?.id,s.tiles[event.tile]?.owner]:
    event.type==='invade'&&s.battle?[s.battle.inv,s.battle.attackerSeat??s.turn]:null;
  const slot=played&&played[0]!=null?handSlotOf(...played):null;
  if(rolling&&!tabletopRoll)$('mapViewport').append(layer);
  else{focusMapTile(event.tile);map.append(layer);if(!rolling)placeMapLabels(layer,tiles,event);}
  if(s.newVoyage&&event.type==='invade')window.ceptBattleTiming?.frame('feedbackFrame');
  if(slot){
    const view=$('mapViewport'),frame=view.getBoundingClientRect(),camera=new DOMMatrixReadOnly(map.style.transform||'none');
    const landing=layer.querySelector('.map-fx-card'),zoom=camera.a,width=(landing?.offsetWidth||target.offsetWidth*.5)*zoom,height=width*1.25;
    // Where the land will be once the camera has come to rest on it.
    const px=map.offsetLeft+camera.e+x*zoom,py=map.offsetTop+camera.f+y*zoom;
    const flight=el('i',null,'card-flight'),from=slot.box,ms=(typeof fastPlay!=='undefined'&&fastPlay?360:460);
    Object.assign(flight.style,{left:from.left-frame.left+'px',top:from.top-frame.top+'px',width:from.width+'px',height:from.height+'px'});
    if(slot.src)flight.style.backgroundImage='url("'+slot.src+'")';
    // Its place in the hand is empty from the moment it leaves.
    view.append(flight);handFlown.add(slot.key);slot.node.style.visibility='hidden';
    const dx=px-(from.left-frame.left+from.width/2),dy=py-height/2-(from.top-frame.top+from.height/2),scale=width/from.width;
    const lift=Math.min(90,40+Math.abs(dx)*.15);
    const motion=flight.animate([
      {transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1},
      {transform:'translate('+dx*.4+'px,'+(dy*.45-lift)+'px) scale('+(1+(scale-1)*.5)*1.12+') rotate('+(dx<0?-10:10)+'deg)',opacity:1,offset:.45},
      {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+') rotate(0deg)',opacity:1}
    ],{duration:ms,easing:'cubic-bezier(.45,0,.25,1)',fill:'forwards'});
    motion.onfinish=motion.oncancel=()=>flight.remove();
    // The card of the effect is already at the land when the flight ends, and settles into it from there.
    if(landing){landing.classList.add('flown');landing.style.animationDelay=ms+'ms';}
    // The creature rises out of the card once the card has landed.
    const rising=layer.querySelector('.map-fx-figure');if(rising)rising.style.animationDelay=(ms+120)+'ms';
    layer.dataset.flight=String(ms);
  }
  $('game').classList.add('showing-map-effect');holdGame();
  // While the dice turn, every panel steps aside.
  if(rolling)$('game').classList.add('rolling');
  if(!quiet&&!C.isComputer(s,s.turn)&&(!room||room.seat===s.turn)&&matchMedia('(max-width:900px), (pointer:coarse)').matches)$('mapViewport').scrollIntoView({block:'nearest',inline:'nearest'});
  // What a computer does on its own, away from the reader's lands, is shown briefly.
  const brief=typeof briefOn==='function'&&briefOn(lastActor)&&!s.battle&&!(s.tiles[event.tile]?.owner>=0&&!C.isComputer(s,s.tiles[event.tile].owner));
  const long=breaks?(quiet?1300:breakMs):layer.marcher?marchMs(event)+140:0;
  const end=setTimeout(()=>{cancelMapEffect();render();},long?long:quiet||stopped?420:brief?(tabletopRoll?480:440):tabletopRoll?940:typeof fastPlay!=='undefined'&&fastPlay?(rolling?1190:960):Math.round((rolling?1190:960)*(typeof paceFactor==='undefined'?1:Math.max(1,paceFactor*.9))));
  mapPlayback={layer,end,spin};
  return true;
}
