// Data-driven battle presentation. Combat stays authoritative in the engine.
const CepterBattleMotion=(()=>{
  const data=CepterAllBattleScripts;
  const phases={
    backdrop_cut:{"durationMs":220,"camera":{"zoom":1.04,"toZoom":1,"easing":"ease-out"}},
    card_entry:{"durationMs":680,"staggerMs":160,"keyframes":[{"offset":0,"transform":"perspective(900px) translateX(calc(var(--from) * 95%)) translateY(-8%) rotateY(calc(var(--from) * 180deg)) scale(0.55)","opacity":0},{"offset":0.45,"transform":"perspective(900px) translateX(calc(var(--from) * 22%)) translateY(-4%) rotateY(calc(var(--from) * 75deg)) scale(0.92)","opacity":1},{"offset":0.78,"transform":"perspective(900px) translateX(calc(var(--from) * -3%)) translateY(0%) rotateY(calc(var(--from) * -8deg)) scale(1.04)","opacity":1},{"offset":1,"transform":"perspective(900px) translateX(0%) translateY(0%) rotateY(0deg) scale(1)","opacity":1}]},
    versus_plate:{"durationMs":620,"keyframes":[{"offset":0,"transform":"perspective(700px) rotateX(-88deg) scale(0.85)","opacity":0},{"offset":0.3,"transform":"perspective(700px) rotateX(6deg) scale(1.03)","opacity":1},{"offset":0.8,"transform":"perspective(700px) rotateX(0deg) scale(1)","opacity":1},{"offset":1,"transform":"perspective(700px) rotateX(85deg) scale(0.9)","opacity":0}]},
    item_reveal:{"durationMs":920,"staggerMs":170,"keyframes":[{"offset":0,"transform":"perspective(800px) rotateY(180deg) scale(1)"},{"offset":0.25,"transform":"perspective(800px) translate(var(--dx), var(--dy)) rotateY(180deg) scale(2.4)"},{"offset":0.44,"transform":"perspective(800px) translate(var(--dx), var(--dy)) rotateY(0deg) scale(2.55)"},{"offset":0.76,"transform":"perspective(800px) translate(var(--dx), var(--dy)) rotateY(0deg) scale(2.4)"},{"offset":1,"transform":"perspective(800px) translate(0, 0) rotateY(0deg) scale(1)"}]},
    battle_start_triggers:{"durationMs":780,"statWave":{"durationMs":560,"bands":7,"skewDeg":-8,"caption":"능력치 변화","dualBar":{"hpBaseColor":"#6cc85c","hpBonusColor":"#f6d258","stBaseColor":"#4c94e8","stBonusColor":"#8ae8ff"}}},
    defeat_or_retreat:{"durationMs":820,"retreatKeyframes":[{"offset":0,"transform":"perspective(900px) translateZ(0px) scale(1)","opacity":1},{"offset":0.4,"transform":"perspective(900px) translateY(-4%) scale(0.76)","opacity":0.9},{"offset":1,"transform":"perspective(900px) translateY(-10%) scale(0.35)","opacity":0}],"ps2TumbleKeyframes":[{"offset":0,"transform":"perspective(900px) rotateY(0deg) rotateX(0deg) scale(1)","opacity":1},{"offset":0.35,"transform":"perspective(900px) translateY(-8%) rotateY(calc(var(--away) * 140deg)) rotateX(18deg) scale(0.88)","opacity":0.9},{"offset":1,"transform":"perspective(900px) translateY(36%) rotateY(calc(var(--away) * 340deg)) rotateX(55deg) scale(0.35)","opacity":0}]},
    result_plate:{"durationMs":900}
  };
  const palette=(kind,number)=>{
    const colors=CepterBattleFx.palettes[kind]||CepterBattleFx.palettes.magic;
    return [colors[0],colors[1],'hsl('+((number||0)*137%360)+' 78% 70%)'];
  };
  const router=typeof CepterBattleRouter==='undefined'?null:CepterBattleRouter;
  const profile=edition=>router?.getScript(edition)?.EDITION_PROFILE;
  function resolve(engine,id,item,strike={},fatal=false){
    const card=engine.cards[id],gear=engine.cards[item],key=engine.combo.key(card);
    const gearKey=gear?.kind==='item'?engine.combo.key(gear):null;
    const flags={scroll:strike.scroll,fatal,critical:strike.critical};
    const shared=data.resolveBattleChoreography(key,gearKey,flags);
    const selected=router?.resolve(engine.edition,key,gearKey,flags);
    const choreography=selected?{...shared,...selected,creature:selected.creature??shared.creature,
      item:selected.item??shared.item,hitRhythmMs:selected.hitRhythmMs??shared.hitRhythmMs}:shared;
    if(!(selected?.creature??data.CREATURE_SCRIPTS[key])&&!fatal&&!choreography.item?.overrideMotion&&!strike.scroll){
      // Bistair and Selenear are creatures in the early editions. Trained Evo forms also have their own element.
      const element=card?.element??-1,variant=['beam_breath','beam_breath','quake_stomp','spin_gale'][element]||'lunge_slash';
      const motion=data.MOTION_PRESETS[variant],fx=['ember','wave','crush','gale'][element]||'slash';
      const theme=profile(engine.edition)?.visualTheme;
      const hitStopMs=Math.round(motion.hitStopMs*(theme?.hitStopScale??1));
      const camera={...motion.camera,zoom:1+(motion.camera.zoom-1)*(theme?.cameraZoomScale??1)};
      Object.assign(choreography,{motionName:variant,motion,fx,camera,hitStopMs,
        prop:element<0?'sword':null,propStyle:element<0?'swing':'shoot',
        palette:data.PALETTES[['fire','water','earth','air'][element]||'neutral']});
    }
    // Preserve the edition's impact clock and equipment overrides. Shape the wind-up and follow-through by role.
    if(key&&!fatal&&!strike.scroll&&!choreography.item?.overrideMotion){
      const small=/^(giantrat|roadrunner|lunatichare|gremlin|heatimp|goblin|coati|gnome|cat|caitsith)$/;
      const air=/^(dragonfly|chonchon|harpy|gargoyle|clockworkowl|phoenix|pegasus|sphinx|griffon)$/;
      const shade=/^(vampire|dhampir|banshee|manes|ghost|spectre|willofthewisp|gascloud)$/;
      const brute=/^(cyclops|.*giant|yeti|steamgear|golem|trojanhorse|tyrannosaurus|leveler|grendel)$/;
      const role=small.test(key)?'dart':air.test(key)?'swoop':shade.test(key)?'float':brute.test(key)?'weight':
        card.stationary?'brace':card.first?'quick':card.hp>=50?'heavy':card.hp<=20?'light':null;
      if(role){
        const presets={dart:'beast_pounce',swoop:'dive_bomb',weight:'heavy_smash'};
        const chosen=!choreography.motion.ranged&&presets[role]||choreography.motionName;
        const source=chosen===choreography.motionName?choreography.motion:data.MOTION_PRESETS[chosen];
        const [rise,tilt,reach]=({dart:[6,.65,1.08],swoop:[-11,1.15,1],float:[-9,.35,.8],
          weight:[7,.6,.93],brace:[3,.4,.66],quick:[-4,1.1,1.05],heavy:[4,.78,.96],light:[-6,.9,1]})[role];
        const keyframes=source.keyframes.map(f=>({...f,dx:f.dx*reach,rot:f.rot*tilt,
          tyPct:f.tyPct+(f.offset>0&&f.offset<1?rise*Math.sin(Math.PI*f.offset):0)}));
        choreography.motion={...choreography.motion,keyframes};
        choreography.motionName=chosen;
        choreography.role=role;
      }
    }
    const visual=choreography.item?.overrideMotion?choreography.item:choreography.creature;
    return {...choreography,signature:(visual?.number||item||0)*492+(choreography.creature?.number||id||0)};
  }
  function spellFor(engine,id){
    const card=engine.cards[id],key=engine.combo.key(card);
    if(card?.kind!=='spell')return null;
    if(!key&&['cash','one','six'].includes(card.effect)){
      const gain=card.effect==='cash';
      return {key:gain?'manna':'holyword'+(card.effect==='one'?1:6),number:id,pattern:gain?'coin_stream':'wind_rings',
        fx:gain?'gold':'gale',durationMs:680,category:card.category};
    }
    const native=router?.getScript(engine.edition)?.SPELL_SCRIPTS[key];
    if(native||data.SPELL_SCRIPTS[key])return native||data.SPELL_SCRIPTS[key];
    // The Second-era catalogs put these names on equipment; Saga and Begins use them for spells.
    if(key==='iksear'||key==='terrair')return {key,number:card.catalog?.number||id,pattern:'rising_aura',
      fx:key==='iksear'?'wave':'heal',durationMs:680,category:card.category};
    return null;
  }
  function runCardMotion(stage,fighter,choreo,from,to,speed,releasingCreature=false){
    const {motion}=choreo,dx=to.x-from.x,dy=to.y-from.y,lean=Math.sign(dx||1);
    const travel=releasingCreature?.23:1,tilt=releasingCreature?.54:1;
    const frames=motion.keyframes.map(k=>({
      offset:k.offset,
      transform:'perspective(900px) translate('+(dx*k.dx*travel)+'px,'+(dy*k.dy*travel)+'px) translate('+(lean*(k.txPct??0)*travel)+'%,'+((k.tyPct??0)*travel)+'%) rotate('+lean*k.rot*tilt+'deg) rotateY('+lean*k.rotY*tilt+'deg) scale('+(1+(k.sx-1)*tilt)+','+(1+(k.sy-1)*tilt)+')'
    }));
    const animation=fighter.face.animate(frames,{duration:motion.durationMs*speed,easing:motion.easing});
    const trail=motion.spiritTrail;
    if(releasingCreature||!trail?.count)return animation;
    const box=stage.getBoundingClientRect(),own=fighter.art.getBoundingClientRect();
    for(let i=0;i<trail.count;i++){
      const ghost=fighter.art.cloneNode(true);
      ghost.alt='';ghost.className='duel-spirit';
      Object.assign(ghost.style,{left:own.left-box.left+'px',top:own.top-box.top+'px',width:own.width+'px',height:own.height+'px'});
      ghost.style.setProperty('--duel-aura',palette(choreo.fx,choreo.signature)[2]);
      stage.append(ghost);
      const echo=frames.map(({offset,transform})=>({offset,transform:transform+' scale('+Math.pow(trail.spreadScale,offset)+')',
        opacity:Math.sin(Math.PI*offset)*trail.opacity/(1+i*.4)}));
      const afterimage=ghost.animate(echo,{duration:motion.durationMs*speed,delay:(i+1)*(trail.intervalMs??45)*speed,easing:motion.easing});
      afterimage.onfinish=afterimage.oncancel=()=>ghost.remove();
    }
    return animation;
  }
  // Card annotations describe possible abilities. Only confirmed combat events are shown.
  const notePatterns={
    transform:/변신|합체|모방/,steal_item:/장비 탈취/,destroy_item:/장비 파괴/,
    steal_gold:/탈취|빼앗/,inflict_confusion:/혼란/,instant_death:/즉사/,
    knock_vacant:/빈 영지|강제 이동/,swap_stats:/교환/,regenerate:/재생/,
    return_hand:/손패.*복귀|손패로 돌아/,penetrate:/관통/,morph_enemy:/변신|석화/,
    self_destruct:/자괴|자폭|폭발/,inflict_sleep:/수면/,drain_hp:/흡수|HP.*회복/,
    after_damage:/독|추가 피해/,inflict_paralysis:/마비/,
    recycle_book:/북.*복귀/,legacy_gold:/유산|획득/,revive_zombie:/좀비.*부활|좀비.*변신/
  };
  function activeTrigger(trigger,event){
    const {type}=trigger;
    if(type==='first_strike')return event.first;
    if(type==='last_strike')return event.last;
    if(type==='scroll_attack')return event.scroll;
    if(type==='neutralize')return event.effect==='block';
    if(type==='reflect')return event.effect==='reflect';
    if(type==='critical_cond')return event.critical;
    if(type==='stat_wave')return event.stats;
    if(type==='support_capable')return event.support;
    return notePatterns[type]?.test((event.notes||[]).join(' '));
  }
  function cues(fx,fighter,choreo,phase,event,schedule=(_,fn)=>fn(),speed=1){
    const seen=new Set();
    for(const trigger of choreo?.triggers||[]){
      if(trigger.phase!==phase||seen.has(trigger.type)||!activeTrigger(trigger,event))continue;
      seen.add(trigger.type);
      schedule((seen.size-1)*145*speed,()=>{
        const at=fx.spot(fighter.face),colors=choreo.palette||palette(trigger.fx,choreo.signature);
      fighter.say(trigger.callout,trigger.fx==='heal'?'mend':trigger.fx==='ward'||trigger.fx==='reflect'?'ward':'stat');
      if(trigger.fx==='heal')fx.mend(at);
      else if(trigger.fx==='ward')fx.ward(at);
      else if(trigger.fx==='shatter')fx.shatter(at,colors);
      else{
        fx.ring(at.x,at.y,at.w*.62,colors[1],{width:3,life:.38});
        fx.particles(at.x,at.y,{count:12,colors,shape:trigger.fx==='gold'?'plus':'streak',life:[.24,.5],speed:[55,185]});
      }
      });
    }
    return seen.size;
  }
  const spellStyles={
    terrain_break:['meteor earthshaker avalanche subsidence locust desertstorm', 'ember'],
    terrain_shift:['camouflage dreamterrain elementalrage influence quintessence sink upheaval weathering wildgrowth', 'gale'],
    teleport:['aports chariot dimensiondoor escape exile forestleap lakeleap mountainleap plainleap permission relief spiritwalk telekinesis teleport wordofrecall', 'gale'],
    card_fan:['changeling echo find foresight goblinslair mesmerize mindseeker prophecy raisedead reincarnation replace revival sculpture spartoi telegnosis windofhope wizardeye', 'magic'],
    coin_stream:['aurora bistair corruption demonictrade drainmagic feast grace incineration judgment landtransfer magicfountain manna mine mistletoe scourge shine soulhunt soulsteal triumph waste', 'gold'],
    hex_seal:['antimagic barrier bind bindingmist blackout cramp despair dispelmagic drought dullness eclipse fog haunt invisibility landprotection lifeforce massphantasm parasite peace phantasm plague polymorph quicksand removecurse senility silence turntothewall vortex weakness', 'death'],
    wind_rings:['backward chaospanic fly gravity haste holyword0 holyword1 holyword2 holyword3 holyword6 holywordx slow wing', 'gale']
  };
  const spellVisuals=new Map(Object.entries(spellStyles).flatMap(([pattern,[names,fx]])=>names.split(' ').map(name=>[name,[pattern,fx]])));
  function spellVisual(spell,event,hurts){
    if(hurts)return [event.hits?.length>1?'board_wave':'target_strike',
      ['ember','wave','bolt','death'].includes(spell.fx)?spell.fx:'bolt'];
    if(event.type==='heal')return ['rising_aura','heal'];
    if(event.type==='word'||event.type==='fly')return ['wind_rings','gale'];
    if(event.type==='shatter')return ['target_strike','ash'];
    return spellVisuals.get(spell.key)||
      (spell.pattern==='coin_stream'?(spell.category?.endsWith('enchant')?['hex_seal','magic']:['sigil_pillar','magic']):[spell.pattern,spell.fx]);
  }
  function applyCameraBeat(stage,field,camera,direction,speed,critical){
    if(!camera)return;
    const {zoom,tiltDeg,shakePx,shakeMs,chromaticPx}=camera;
    const scale=critical?Math.max(zoom,data.BEYOND_ORIGINAL_SYSTEMS.cameraRig.criticalZoom):zoom;
    field.animate([{transform:'none'},
      {transform:'translate('+shakePx*direction+'px,'+-shakePx*.65+'px) rotate('+tiltDeg*direction+'deg) scale('+scale+')',offset:.24},
      {transform:'translate('+-shakePx*direction*.46+'px,2px) rotate('+-tiltDeg*direction*.44+'deg) scale('+(1+(scale-1)*.48)+')',offset:.55},
      {transform:'none'}],{duration:shakeMs*speed,easing:'ease-out'});
    if(chromaticPx>=2){
      const split=el('i',null,'duel-color-split');
      split.style.setProperty('--color-split',chromaticPx+'px');stage.append(split);
      const flicker=split.animate([{opacity:0},{opacity:.66,offset:.23},{opacity:0}],{duration:220*speed});
      flicker.oncancel=flicker.onfinish=()=>split.remove();
    }
  }
  function slowFinisher(stage,fx,speed,later,variant){
    const {enabled=true,factor,durationMs,radialSpeedlines,vignetteAlpha}={...data.BEYOND_ORIGINAL_SYSTEMS.cameraRig.finisherSlowMo,...variant};
    if(!enabled)return 0;
    const animations=stage.getAnimations({subtree:true}).filter(a=>['running','paused'].includes(a.playState));
    const original=animations.map(a=>a.playbackRate);
    animations.forEach(animation=>animation.updatePlaybackRate(animation.playbackRate*factor));
    fx.setRate(factor);
    const lines=el('i',null,'finisher-speedlines');
    lines.classList.toggle('radial',radialSpeedlines);
    lines.style.setProperty('--finisher-shade',vignetteAlpha);
    stage.append(lines);
    later(durationMs*speed,()=>{
      animations.forEach((animation,i)=>animation.updatePlaybackRate(original[i]));
      lines.remove();fx.setRate(1);
    });
    return durationMs;
  }
  const frames=(phase,values)=>phase.keyframes.map(frame=>({...frame,transform:frame.transform.replace(/var\(--([a-z]+)\)/g,(_,key)=>values[key])}));
  return {phases,palette,resolve,runCardMotion,cues,frames,spellVisual,spellFor,applyCameraBeat,slowFinisher,profile,systems:data.BEYOND_ORIGINAL_SYSTEMS};
})();
