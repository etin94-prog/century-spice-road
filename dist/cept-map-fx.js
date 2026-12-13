let seenMapEffect=0,mapPlayback=null,freshSummon=null;

function paintMapAccent(layer,name,x,y,size){
  const src=CepterBattleArt.accents[name];
  if(!src||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const image=el('img',null,'map-painted-fx');image.alt='';image.src=src;image.dataset.accent=name;
  Object.assign(image.style,{left:x+'px',top:y+'px',width:size+'px'});
  image.addEventListener('animationend',()=>image.remove(),{once:true});layer.append(image);
}
function cancelMapEffect(){
  if(!mapPlayback)return;
  clearTimeout(mapPlayback.end);
  cancelAnimationFrame(mapPlayback.spin);
  mapPlayback.layer.summonTarget?.classList.remove('summon-reveal');
  mapPlayback.layer.remove();
  $('game').classList.remove('showing-map-effect','rolling');
  $('game').inert=false;
  mapPlayback=null;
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
  let accent={summon:'portal',invade:'arc',heal:'renew',bolt:'ice',shatter:'impact',cast:'burst'}[event.type];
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
  playEffect(rolling&&s.newVoyage?'tableRoll':sound);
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
      marker.style.left=hx+'px';marker.style.top=hy+'px';
      marker.setAttribute('aria-label',(hit.at+1)+'번 영지 '+hit.damage+' 피해'+(hit.defeated?' · 격파':''));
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
    if(event.type==='invade'||event.type==='heal'||event.type==='word'){
      const sigil=el('i',event.type==='invade'?'⚔':event.type==='heal'?'+':event.label.split(' ').at(-1),'map-sigil');
      sigil.setAttribute('aria-hidden','true');anchor.append(sigil);
    }
    const badge=el('div',null,'map-fx-badge');badge.append(title,label);
    badge.style.left='clamp(59px,'+x+'px,calc(100% - 59px))';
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
    if(!quiet&&(sx!==x||sy!==y)){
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
  else{focusMapTile(event.tile);map.append(layer);}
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
  $('game').classList.add('showing-map-effect');$('game').inert=true;
  // While the dice turn, every panel steps aside.
  if(rolling)$('game').classList.add('rolling');
  if(!quiet&&!C.isComputer(s,s.turn)&&(!room||room.seat===s.turn)&&matchMedia('(max-width:900px), (pointer:coarse)').matches)$('mapViewport').scrollIntoView({block:'nearest',inline:'nearest'});
  // What a computer does on its own, away from the reader's lands, is shown briefly.
  const brief=typeof briefOn==='function'&&briefOn(lastActor)&&!s.battle&&!(s.tiles[event.tile]?.owner>=0&&!C.isComputer(s,s.tiles[event.tile].owner));
  const end=setTimeout(()=>{cancelMapEffect();render();},quiet||stopped?420:brief?(tabletopRoll?480:440):tabletopRoll?940:typeof fastPlay!=='undefined'&&fastPlay?(rolling?1190:960):Math.round((rolling?1190:960)*(typeof paceFactor==='undefined'?1:Math.max(1,paceFactor*.9))));
  mapPlayback={layer,end,spin};
  return true;
}
