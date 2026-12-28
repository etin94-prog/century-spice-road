// The battle stage. Two cards face each other on the land they fight over; items turn face up, the numbers settle,
// each blow is played out with the effect of the creature or its weapon, and a beaten card is destroyed by what killed it.
// Fast play shortens every beat.
// battlePace stretches or tightens the whole replay; 1 is the normal pace.
let battlePace=1;
const battleVisualPaces=CepterBattleMotion.systems.pacePresets;
const battlePaceControl=document.getElementById('battlePaceChoice');
try{
  const stored=localStorage.getItem('cept-battle-pace');
  if(Object.hasOwn(battleVisualPaces,stored))battlePaceControl.value=stored;
}catch{/* Storage is optional in embed mode. */}
battlePaceControl.addEventListener('change',()=>{
  try{localStorage.setItem('cept-battle-pace',battlePaceControl.value);}catch{}
});
const battleSpeed=()=>battlePace*(battleVisualPaces[battlePaceControl.value]??1)*(typeof fastPlay!=='undefined'&&fastPlay?.6:1)*(typeof briefBattle==='function'&&briefBattle()?.55:1);
// What strikes the card: a weapon or a limb drawn upright, grip at the bottom and point at the top.
// A picture listed in CepterBattleArt.props under the same name replaces the drawn one.
const battlePropShapes={
  sword:'<path d="M50 4 62 30 58 132H42L38 30Z" fill="#e9eef6"/><path d="M50 4 62 30 58 132H50Z" fill="#aab4c6"/><path d="M22 132h56v12H22z" fill="#d7b25a"/><path d="M44 144h12v40H44z" fill="#6a4426"/><circle cx="50" cy="190" r="9" fill="#d7b25a"/>',
  greatsword:'<path d="M50 2 70 30 64 126H36L30 30Z" fill="#e9eef6"/><path d="M50 2 70 30 64 126H50Z" fill="#9aa5ba"/><path d="M12 124 50 134 88 124v14L50 148 12 138Z" fill="#c9a24a"/><path d="M43 146h14v40H43z" fill="#4a2f1c"/><circle cx="50" cy="191" r="8" fill="#c9a24a"/>',
  dagger:'<path d="M50 60 60 84 56 138H44L40 84Z" fill="#e9eef6"/><path d="M50 60 60 84 56 138H50Z" fill="#aab4c6"/><path d="M30 138h40v9H30z" fill="#8a93a6"/><path d="M44 147h12v36H44z" fill="#3a2a22"/><circle cx="50" cy="188" r="7" fill="#8a93a6"/>',
  axe:'<path d="M45 20h10v172H45z" fill="#7a4e2a"/><path d="M55 20h4v172h-4z" fill="#56361c"/><path d="M55 22C86 20 98 44 96 70 84 60 70 58 55 62Z" fill="#dfe5ee"/><path d="M55 42C74 42 88 52 96 70 84 60 70 58 55 62Z" fill="#a3adbf"/><path d="M45 26C28 28 18 40 18 54c9-6 18-8 27-6Z" fill="#c4ccd9"/>',
  club:'<path d="M38 8C52 0 68 4 70 22L60 150H42L30 30C29 20 32 12 38 8Z" fill="#a8733c"/><path d="M52 4c10 0 17 6 18 18L60 150H52Z" fill="#7a4f26"/><path d="M42 150h18l-3 42H45Z" fill="#5a3a1c"/><g fill="#e4e0d2"><circle cx="36" cy="34" r="5"/><circle cx="62" cy="48" r="5"/><circle cx="40" cy="70" r="4.5"/><circle cx="60" cy="88" r="4.5"/><circle cx="50" cy="20" r="5"/></g>',
  mace:'<path d="M45 60h10v132H45z" fill="#7d8698"/><path d="M55 60h4v132h-4z" fill="#566070"/><circle cx="50" cy="38" r="26" fill="#c9d0dc"/><path d="M50 12a26 26 0 0 1 0 52Z" fill="#8f99ab"/><g fill="#eef2f8"><path d="M50 0 56 14H44Z"/><path d="M88 38 74 44V32Z"/><path d="M12 38 26 32V44Z"/><path d="M77 11 70 25 63 18Z"/><path d="M23 11 37 18 30 25Z"/><path d="M50 76 44 62H56Z"/></g>',
  hammer:'<path d="M44 50h12v142H44z" fill="#7a4e2a"/><path d="M56 50h4v142h-4z" fill="#56361c"/><path d="M12 10h76v48H12z" fill="#c2c9d6"/><path d="M12 34h76v24H12z" fill="#8a94a8"/><path d="M12 10h10v48H12zM78 10h10v48H78z" fill="#e6ebf2"/>',
  spear:'<path d="M46 50h8v144h-8z" fill="#8a5a30"/><path d="M54 50h3v144h-3z" fill="#5f3d1f"/><path d="M50 0 64 36 54 56H46L36 36Z" fill="#e9eef6"/><path d="M50 0 64 36 54 56H50Z" fill="#a3adbf"/><path d="M40 56h20v8H40z" fill="#d7b25a"/>',
  fist:'<path d="M30 96h42v100H30z" fill="#b98a66"/><path d="M58 96h14v100H58z" fill="#946a4c"/><path d="M18 30c0-10 8-16 16-14 3-8 14-9 18-2 5-6 15-4 17 4 8-2 15 4 15 13v40c0 16-12 28-30 28H44C28 99 18 88 18 72Z" fill="#d6a680"/><path d="M69 18c8-2 15 4 15 13v40c0 16-12 28-30 28 12-8 16-18 16-30Z" fill="#a97f5e"/><g stroke="#7a573c" stroke-width="3" fill="none"><path d="M34 16v26M52 14v28M69 18v26"/></g>',
  hand:'<path d="M34 120h36v76H34z" fill="#f0cdb2"/><path d="M58 120h12v76H58z" fill="#cfa98c"/><path d="M26 72V34a6 6 0 0 1 12 0v30h3V18a6 6 0 0 1 12 0v46h3V22a6 6 0 0 1 12 0v44h3V38a6 6 0 0 1 12 0v52c0 22-12 36-32 36-12 0-21-6-27-18L10 82a7 7 0 0 1 12-7Z" fill="#f6d9c2"/><path d="M71 66h3V38a6 6 0 0 1 9-5v57c0 22-12 36-32 36 14-8 20-22 20-38Z" fill="#d7b196"/>',
  claw:'<path d="M32 110h40v86H32z" fill="#6f5a48"/><path d="M58 110h14v86H58z" fill="#4f3f32"/><path d="M22 60c0-14 12-22 28-22s30 8 30 22v34c0 14-12 24-30 24S22 108 22 94Z" fill="#8a705a"/><path d="M50 38c16 0 30 8 30 22v34c0 14-12 24-30 24Z" fill="#6a5544"/><g fill="#f2efe4"><path d="M26 56 20 8 40 46Z"/><path d="M43 44 46 0 58 42Z"/><path d="M62 46 78 6 76 56Z"/></g>'
};
Object.assign(battlePropShapes,{
  spectral_hand:'<path d="M21 199 17 128 9 95q-4-19 9-13l19 29L27 48q-3-15 10-13l16 58-3-72q1-14 12-10l8 83 10-60q4-13 14-8l-5 79q-1 25-11 43L70 199Z" fill="#593283" stroke="#ecb7fa" stroke-width="4"/><path d="M30 164Q56 127 88 121M28 187Q57 149 77 151" fill="none" stroke="#ff8bdf" opacity=".65" stroke-width="5"/>',
  katana:'<path d="M75 4Q74 41 55 133l-15 1Q61 49 61 20Z" fill="#e6f2f5" stroke="#5b6b94" stroke-width="3"/><path d="M32 132h39v10H32z" fill="#c8a35a"/><path d="M43 142h13v48H43z" fill="#25303f"/><path d="m43 146 13 10-13 10 13 10-13 10" fill="none" stroke="#b68e59" stroke-width="4"/>',
  trident:'<path d="M50 193V45m0 39q29 0 29-32m-29 32q-29 0-29-32M50 14 42 52h16ZM21 21l-8 34h16zM79 21l-8 34h16z" fill="#b9edfb" stroke="#447984" stroke-width="5" stroke-linejoin="round"/>',
  jaws:'<path fill="#540f23" stroke="#ffa374" stroke-width="4" d="M9 68 Q50 19 91 68 L84 105 Q50 79 16 105Z"/><path fill="#fff4cc" stroke="#932a2e" stroke-width="2" d="M15 88l11 0-4 31-9-15zm20-9 12-2-7 24zm18-2 12 2-6 22zm21 11h11l2 16-9 15z"/>',
  bow:'<path d="M62 14Q0 100 62 188" fill="none" stroke="#301a16" stroke-width="11"/><path d="M62 14Q0 100 62 188" fill="none" stroke="#eab56d" stroke-width="5"/><path d="M62 14 58 101 62 188" fill="none" stroke="#f6e9bb" stroke-width="2"/>',
  staff:'<path d="M49 187 53 62" stroke="#6d4426" stroke-width="12"/><path d="M41 69 24 39 42 12h23l15 28-15 26z" fill="#522f8c" stroke="#e3c582" stroke-width="5"/><path d="M53 19 43 46l10 14 11-14z" fill="#dec7ff"/>',
  tentacle:'<path d="M45 189Q83 149 52 109T63 18Q18 57 33 98T22 164Z" fill="#36617e" stroke="#87e6dc" stroke-width="3"/><path d="M36 161Q65 139 44 109T53 48" fill="none" stroke="#d8f8d7" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 12"/>',
  shield:'<path d="M15 52 50 27 85 52v52q0 28-35 60-35-32-35-60Z" fill="#28455f" stroke="#ebcb87" stroke-width="6"/><path d="M50 46v100m-22-43 22-34 22 34-22 20Z" fill="none" stroke="#a9eaff" stroke-width="3"/>',
  scythe:'<path d="M46 187 62 49" stroke="#483456" stroke-width="12"/><path d="M62 53Q29 7 5 59Q28 42 52 72Z" fill="#d9b3f6" stroke="#652b8f" stroke-width="4"/>',
  bomb:'<path d="M58 62q-4-24 16-32" fill="none" stroke="#cfab65" stroke-width="7"/><circle cx="50" cy="105" r="36" fill="#2d2027" stroke="#f78b55" stroke-width="4"/><path d="m76 14 2 10 11-1-9 6 5 10-10-6-8 8 3-10-10-4 11-2Z" fill="#ffe7a8"/>',
  scroll:'<path d="M25 55q9-15 22-5l22 10q13 5 8 16L74 144 27 141Z" fill="#e8d6a4" stroke="#b3804c" stroke-width="4"/><path d="M24 56q5-10 17-6h29q9 1 8 10-1 7-9 7H39q2-9-5-11zm-4 80q6-9 17-7h40q10 2 7 10-1 7-12 8H29q4-9-6-11z" fill="#f6e4bb" stroke="#b3804c" stroke-width="3"/><path d="m50 78 14 20-14 19-14-19z" fill="none" stroke="#7858aa" stroke-width="3"/>'
});
// An arrow leaves the bow, flies tip first and stays in the card it hits; one that misses flies on past it.
function animateBattleArrow(stage,target,from,to,effect,speed){
  const dx=to.x-from.x,dy=to.y-from.y,angle=Math.atan2(dy,dx),length=Math.min(to.w*.62,stage.clientWidth*.24),missed=effect==='miss';
  const arrow=el('i',null,'duel-arrow');arrow.setAttribute('aria-hidden','true');
  arrow.innerHTML='<svg viewBox="0 0 200 30" xmlns="http://www.w3.org/2000/svg"><path d="M14 13h152v4H14z" fill="#8a5a30"/><path d="M14 13h152v1.5H14z" fill="#d9a566"/><path d="M4 2h22l16 11H18zM4 28h22l16-11H18z" fill="#f3ead2" stroke="#7b3f2b" stroke-width="1.5"/><path d="M160 4 198 15 160 26l8-11z" fill="#eef3fa" stroke="#5f6b80" stroke-width="1.5"/></svg>';
  Object.assign(arrow.style,{width:length+'px',height:length*.15+'px',left:from.x+'px',top:from.y+'px'});
  stage.append(arrow);
  // The tip, not the middle, is what reaches the card.
  const pose=(t,bend)=>'translate(-100%,-50%) translate('+dx*t+'px,'+(dy*t-Math.sin(Math.PI*Math.min(1,t))*to.h*.07)+'px) rotate('+(angle+bend)+'rad)';
  const lean=Math.sign(dx||1),flight=arrow.animate([{transform:pose(.16,-.07*lean),opacity:0},{transform:pose(.24,-.06*lean),opacity:1,offset:.12},{transform:pose(missed?1.9:1,.07*lean),opacity:1}],{duration:300*speed,easing:'cubic-bezier(.4,.1,.8,.7)',fill:'forwards'});
  flight.oncancel=()=>arrow.remove();
  flight.onfinish=()=>{
    if(effect!=='hit'||!stage.isConnected||!target.isConnected){arrow.remove();return;}
    // It now belongs to the card and is knocked about with it.
    arrow.classList.add('stuck');Object.assign(arrow.style,{left:'50%',top:'50%'});target.append(arrow);
    const still=turn=>'translate(-100%,-50%) rotate('+(angle+turn)+'rad)';
    const quiver=arrow.animate([{transform:still(.07*lean)},{transform:still(-.05),offset:.06},{transform:still(.05),offset:.12},{transform:still(0),offset:.2},{transform:still(0),opacity:1,offset:.8},{transform:still(0),opacity:0}],{duration:1050*speed});
    quiver.onfinish=quiver.oncancel=()=>arrow.remove();
    flight.oncancel=null;flight.cancel();
  };
}
// Weapons that are thrown or hurled fly as themselves: no creature draws a bow it does not hold.
const battleShots={
  boomerang:{size:.42,turns:-2.5,back:true,art:'<path d="M8 22Q50 4 92 22 72 26 58 40 52 62 50 92 34 60 8 22Z" fill="#b9793c" stroke="#5a3214" stroke-width="4"/><path d="M20 24Q50 13 78 23" fill="none" stroke="#f0cd8d" stroke-width="4"/>'},
  sling:{size:.16,turns:1.2,art:'<path d="M50 8 84 26 92 60 66 92 28 86 8 54 22 20Z" fill="#9aa0a8" stroke="#434850" stroke-width="6"/><path d="M30 28 56 20 74 34" fill="none" stroke="#e1e5ea" stroke-width="6"/>'},
  catapult:{size:.36,turns:.8,arc:.3,art:'<path d="M50 6 80 18 95 50 82 82 48 95 16 80 5 46 20 16Z" fill="#84796b" stroke="#39332c" stroke-width="5"/><path d="M24 30 46 20 66 28M22 60 40 72M62 50 78 58" fill="none" stroke="#c9bda9" stroke-width="5"/>'},
  dynamite:{size:.3,turns:1.5,arc:.2,art:'<path d="M54 24q2-16 22-16" fill="none" stroke="#d8c08a" stroke-width="5"/><circle cx="79" cy="9" r="8" fill="#ffd36a"/><path d="M22 28h18v64H22zM41 24h18v68H41zM60 28h18v64H60z" fill="#c23a2c" stroke="#5e130c" stroke-width="4"/><path d="M18 50h64v14H18z" fill="#e8d3a0" stroke="#5e130c" stroke-width="3"/>'}
};
function animateBattleThrow(stage,from,to,shape,effect,speed){
  const dx=to.x-from.x,dy=to.y-from.y,lean=Math.sign(dx||1),size=Math.max(34,to.w*shape.size),far=effect==='miss'?1.7:1,lift=to.h*(shape.arc||.1);
  const shot=el('i',null,'duel-throw');shot.setAttribute('aria-hidden','true');
  shot.innerHTML='<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">'+shape.art+'</svg>';
  Object.assign(shot.style,{width:size+'px',height:size+'px',left:from.x+'px',top:from.y+'px'});stage.append(shot);
  const pose=(t,turn,opacity,offset)=>({transform:'translate(-50%,-50%) translate('+dx*t+'px,'+(dy*t-Math.sin(Math.PI*Math.min(1,t))*lift)+'px) rotate('+360*turn*lean+'deg)',opacity,offset});
  const steps=[0,.25,.5,.75,1],back=shape.back&&effect!=='miss',out=back?.55:.9;
  const frames=steps.map(t=>pose(.1+(far-.1)*t,shape.turns*t,t?1:.4,t*out));
  if(back)frames.push(pose(.5,shape.turns*1.6,1,.8),pose(.05,shape.turns*2,0,1));else frames.push(pose(far,shape.turns,0,1));
  const flight=shot.animate(frames,{duration:(back?640:390)*speed,fill:'backwards'});
  flight.onfinish=flight.oncancel=()=>shot.remove();
}
function animateBattleProp(stage,choreo,from,to,speed){
  const {prop:name,propStyle:style}=choreo;
  if(!name||!battlePropShapes[name])return;
  const lean=Math.sign(to.x-from.x||1),tall=Math.min(to.h*1.18,stage.clientHeight*.78);
  const launch=['shoot','cast'].includes(style);
  function place(part,spot,w,h,x=0,y=0){
    const prop=battleProp(name);
    part&&prop.classList.add(part);
    Object.assign(prop.style,{width:w+'px',height:h+'px',left:spot.x+x-w/2+'px',top:spot.y+y-h/2+'px'});
    prop.style.setProperty('--duel-aura',CepterBattleMotion.palette(choreo.fx,choreo.signature)[2]);
    stage.append(prop);return prop;
  }
  function play(prop,keyframes,ms){
    const animation=prop.animate(keyframes,{duration:ms*speed,easing:'cubic-bezier(.3,.1,.3,1)'});
    animation.onfinish=animation.oncancel=()=>prop.remove();
  }
  if(style==='chomp'){
    for(const jaw of [-1,1]){
      const prop=place(jaw<0?'upper':'lower',to,to.w*.98,to.w*1.4);
      const pose=(open,tilt)=>'perspective(480px) translateY('+jaw*open+'%) rotateX('+jaw*tilt+'deg) scaleY('+(-jaw)+')';
      play(prop,[{transform:pose(38,44),opacity:0},{transform:pose(26,24),opacity:1,offset:.28},{transform:pose(7,0),opacity:1,offset:.58},{transform:pose(8,0),opacity:0}],670);
    }
    return;
  }
  if(name==='spectral_hand'){
    const prop=place('choreographed',to,to.w*1.2,to.h*1.15);
    play(prop,[{transform:'translateY(55%) scale(.62)',opacity:0},{transform:'translateY(-8%) scale(1.12)',opacity:1,offset:.48},
      {transform:'translateY(3%) scale(.9)',opacity:1,offset:.7},{transform:'translateY(12%) scale(.65)',opacity:0}],760);
    return;
  }
  const spot=launch?from:to;
  if(style==='guard'){
    const shield=place('choreographed',spot,spot.w,spot.h);
    play(shield,[{transform:'rotateY(72deg) scale(.6)',opacity:0},{transform:'rotateY(0) scale(1.08)',opacity:1,offset:.35},{transform:'scale(.88)',opacity:0}],560);
    return;
  }
  const thrust=style==='thrust',swing=style==='swing';
  const prop=place('choreographed',spot,tall/2,tall,lean*(launch?.40:-.72)*spot.w,launch?-spot.h*.05:-tall*.26);
  // A bow is drawn towards the right, so the side that shoots left holds it mirrored.
  const flip=name==='bow'&&lean<0?' scaleX(-1)':'';
  const turn=(angle,x=0,scale=1)=>'translateX('+lean*x+'px) rotate('+lean*angle+'deg) scale('+scale+')'+flip;
  const poses=thrust?[turn(85,-to.w*.45,.76),turn(92,0),turn(86,to.w*.7,1.12),turn(100,to.w*.18,.62)]:
    swing?[turn(-75,0,.72),turn(-110),turn(40,to.w*.16,1.06),turn(67,0,.63)]:
    [turn(-28,0,.72),turn(0,0,1),turn(20,0,1.12),turn(34,0,.75)];
  play(prop,poses.map((transform,i)=>({transform,opacity:i===0||i===3?0:1,offset:[0,.27,.61,1][i]})),700);
}
function battleProp(name){
  const prop=el('div',null,'duel-prop '+name),listed=typeof CepterBattleArt==='undefined'?null:CepterBattleArt.props?.[name];
  prop.setAttribute('aria-hidden','true');
  if(listed){const image=new Image();image.src=listed;image.alt='';prop.append(image);}
  else prop.innerHTML='<svg viewBox="0 0 100 200" xmlns="http://www.w3.org/2000/svg">'+battlePropShapes[name]+'</svg>';
  return prop;
}
const motionOK=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
// A battle over a land of level 3 or more, or one fought when a cepter nears the goal, decides much.
const weighed=new WeakMap();
function decisiveBattle(b){
  if(weighed.has(b))return weighed.get(b);
  const game=typeof s==='object'&&s?.newVoyage?s:null,land=game?.tiles[b.at];
  const heavy=!!land&&(land.level>=3||game.players.some((_,seat)=>C.total(game,seat)>=game.target*.8));
  if(game?.battle===b)weighed.set(b,heavy);
  return heavy;
}
// When each beat of the replay happens, in milliseconds from the start.
function battlePlan(b){
  const k=battleSpeed(),strikes=b.strikes||[],geared=b.atkItem!=null||b.defItem!=null;
  let t=(150+(geared?1150:320))*k;
  const plan={reveal:150*k,stats:t,strikes:[],end:0};
  t+=760*k;
  strikes.forEach((strike,index)=>{
    const before=strikes[index-1]?.hp??b.startHP;
    const kills=strike.hp.map((hp,side)=>hp===0&&before[side]>0);
    const length=(1320+(strike.critical?260:0)+(kills.some(Boolean)?600+(decisiveBattle(b)?420:0):0))*k;
    plan.strikes.push({start:t,impact:t+620*k,length,kills,before});t+=length;
  });
  const phases=CepterBattleMotion.phases;
  const hasEnd=!!b.presentation&&b.lines.length>b.presentation.endLines+1;
  const retreat=!!phases&&(b.presentation?.retreat??(!b.won&&b.finalHP?.[0]>0));
  plan.hasRetreat=retreat;
  plan.endEffects=t;
  const revives=C.edition==='ps2'&&strikes.at(-1)?.hp.some((hp,i)=>hp===0&&b.finalHP[i]>0);
  plan.retreat=t+((revives?740:hasEnd?480:0)*k);
  plan.end=plan.retreat+(retreat?phases.defeat_or_retreat.durationMs*k:260*k);
  return plan;
}
// Nothing is left to wait for once the replay on screen has been skipped or has finished.
function battleReplayDuration(b){
  if(!b.strikes||!motionOK()||document.querySelector('.battle-stage')?.dataset.phase==='complete')return 0;
  return battlePlan(b).end;
}
function battleCount(node,from,to,ms,prefix){
  if(!motionOK()||from===to||ms<=0){node.textContent=prefix+to;return;}
  const start=performance.now();
  node.classList.add(to>from?'rising':'falling');
  (function step(now){
    if(node.dataset.settled)return;
    const t=Math.min(1,(now-start)/ms),value=Math.round(from+(to-from)*(1-(1-t)*(1-t)));
    node.textContent=prefix+value;
    if(t<1&&node.isConnected)requestAnimationFrame(step);else node.classList.remove('rising','falling');
  })(start);
}
// Marks a blow leaves on a card that survives it.
function battleScar(canvas,kind,weight){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,rand=(a,b)=>a+Math.random()*(b-a);
  const x=rand(w*.3,w*.7),y=rand(h*.3,h*.65),size=w*(.22+.1*weight);
  const line=(points,width,color)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.stroke();};
  const cut=(ax,ay,bx,by)=>{line([[ax,ay],[bx,by]],w*.022,'#120a0ccc');line([[ax+1,ay-1],[bx+1,by-1]],w*.006,'#fff3d8aa');};
  if(kind==='slash'||kind==='leap'){const a=kind==='leap'?rand(1.2,1.9):rand(-.5,.5);cut(x-Math.cos(a)*size*1.5,y-Math.sin(a)*size*1.5,x+Math.cos(a)*size*1.5,y+Math.sin(a)*size*1.5);}
  else if(kind==='claw')for(let i=-1;i<=1;i++)cut(x+i*size*.42-size*.3,y-size,x+i*size*.42+size*.3,y+size);
  else if(kind==='fang'){for(const side of [-1,1])for(let i=0;i<5;i++){ctx.fillStyle='#140a10cc';ctx.beginPath();ctx.arc(x-size+size*.5*i,y+side*size*.5-side*Math.sin(Math.PI*i/4)*size*.22,w*.022,0,7);ctx.fill();}}
  else if(kind==='volley')for(let i=0;i<3;i++){const px=x+rand(-size,size),py=y+rand(-size,size);ctx.fillStyle='#0c0a0ccc';ctx.beginPath();ctx.arc(px,py,w*.02,0,7);ctx.fill();line([[px,py],[px-w*.07,py+w*.04]],w*.008,'#d9c38a');}
  else if(['ember','magic','bolt','death'].includes(kind)){
    const g=ctx.createRadialGradient(x,y,0,x,y,size*1.5);g.addColorStop(0,kind==='ember'?'#1a0c06e6':'#1a1030d9');g.addColorStop(.6,kind==='ember'?'#3a1608aa':'#30205088');g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,size*1.5,0,7);ctx.fill();
  }else{
    for(let i=0;i<6;i++){const a=i/6*6.283+rand(-.3,.3),len=size*rand(.7,1.4),mid=[x+Math.cos(a+.3)*len*.5,y+Math.sin(a+.3)*len*.5];
      line([[x,y],mid,[x+Math.cos(a)*len,y+Math.sin(a)*len]],w*.012,'#140c0ccc');line([[x+1,y],[mid[0]+1,mid[1]]],w*.004,'#fff3d888');}
  }
}
// Breaks a beaten card apart in the way its ending calls for.
function battleDestroy(fighter,ending,away,speed){
  const {face,art}=fighter,pieces=el('div',null,'duel-pieces'),ms=780*speed;
  pieces.style.width=art.offsetWidth+'px';pieces.style.height=art.offsetHeight+'px';
  pieces.style.left=art.offsetLeft+'px';pieces.style.top=art.offsetTop+'px';
  const piece=(clip,frames,options={})=>{
    const copy=art.cloneNode(true);copy.removeAttribute('id');copy.alt='';copy.className='duel-piece';
    if(clip)copy.style.clipPath='polygon('+clip.map(([px,py])=>px+'% '+py+'%').join(',')+')';
    pieces.append(copy);
    copy.animate(frames,{duration:ms*(options.length||1),delay:ms*(options.delay||0),easing:options.easing||'cubic-bezier(.4,0,.9,.6)',fill:'both'});
  };
  const spin=()=>(Math.random()-.5)*50;
  if(ending==='halves'){
    piece([[0,0],[100,0],[100,46],[0,54]],[{transform:'none',opacity:1},{transform:'translate('+away*-5+'%,-4%) rotate('+away*-2+'deg)',opacity:1,offset:.25},{transform:'translate('+away*-34+'%,-70%) rotate('+away*-24+'deg)',opacity:0}]);
    piece([[0,54],[100,46],[100,100],[0,100]],[{transform:'none',opacity:1},{transform:'translate('+away*4+'%,3%)',opacity:1,offset:.25},{transform:'translate('+away*22+'%,90%) rotate('+away*18+'deg)',opacity:0}]);
  }else if(ending==='split'){
    piece([[0,0],[54,0],[46,100],[0,100]],[{transform:'none',opacity:1},{transform:'translate(-5%,1%) rotate(-2deg)',opacity:1,offset:.25},{transform:'translate(-60%,70%) rotate(-32deg)',opacity:0}]);
    piece([[54,0],[100,0],[100,100],[46,100]],[{transform:'none',opacity:1},{transform:'translate(5%,1%) rotate(2deg)',opacity:1,offset:.25},{transform:'translate(60%,70%) rotate(32deg)',opacity:0}]);
  }else if(ending==='strips'){
    const count=7;
    for(let i=0;i<count;i++){
      const a=100*i/count,b=100*(i+1)/count;
      piece([[a,0],[b,0],[b,100],[a,100]],[{transform:'none',opacity:1},{transform:'translate('+(i-count/2)*4+'%,'+(8+Math.random()*8)+'%) rotate('+spin()*.2+'deg)',opacity:1,offset:.3},
        {transform:'translate('+(i-count/2)*9+'%,'+(110+Math.random()*40)+'%) rotate('+spin()+'deg)',opacity:0}],{delay:i*.05});
    }
  }else if(ending==='launch')piece(null,[{transform:'none',opacity:1},{transform:'translate('+away*14+'%,-12%) rotate('+away*14+'deg) scale(.96)',opacity:1,offset:.18},{transform:'translate('+away*150+'%,-120%) rotate('+away*400+'deg) scale(.3)',opacity:0}],{easing:'cubic-bezier(.2,.6,.6,1)'});
  else if(ending==='topple')piece(null,[{transform:'perspective(600px) rotateX(0)',opacity:1},{transform:'perspective(600px) rotateX(-18deg) translateY(-3%)',opacity:1,offset:.25},{transform:'perspective(600px) rotateX(86deg) translateY(30%)',opacity:0}],{easing:'cubic-bezier(.5,0,.9,.5)'});
  else if(ending==='wilt')piece(null,[{transform:'none',opacity:1,filter:'none'},{transform:'skewX('+away*-8+'deg) scaleY(.94) translateY(4%)',opacity:1,filter:'saturate(.6) brightness(.9)',offset:.4},{transform:'skewX('+away*-28+'deg) scaleY(.3) translateY(140%)',opacity:0,filter:'saturate(.2) brightness(.6)'}]);
  else if(ending==='burn'){
    // The card chars from the bottom up.
    const rows=8;
    for(let i=0;i<rows;i++){
      const a=100*i/rows,b=100*(i+1)/rows;
      piece([[0,a],[100,a],[100,b],[0,b]],[{filter:'none',opacity:1,transform:'none'},{filter:'sepia(1) saturate(4) hue-rotate(-18deg) brightness(1.5)',opacity:1,transform:'none',offset:.45},{filter:'brightness(.15)',opacity:0,transform:'translateY(-16%) scaleX(.9)'}],{delay:(rows-1-i)*.085,length:.55,easing:'ease-in'});
    }
  }else if(ending==='fade'){
    for(const [shift,delay] of [[0,0],[away*9,.08],[away*18,.16]])
      piece(null,[{transform:'none',opacity:shift?.55:1,filter:'none'},{transform:'translateX('+shift+'%) scale(1.03)',opacity:shift?.4:.8,filter:'brightness(1.8) blur(1px)',offset:.4},{transform:'translateX('+shift*2.2+'%) scale(1.1)',opacity:0,filter:'brightness(3) blur(5px)'}],{delay,easing:'ease-out'});
  }else if(ending==='void')piece(null,[{transform:'none',opacity:1,filter:'none'},{transform:'scale(.9) rotate('+away*12+'deg)',opacity:1,filter:'brightness(.7) hue-rotate(40deg)',offset:.3},{transform:'scale(.02) rotate('+away*540+'deg)',opacity:0,filter:'brightness(.2) hue-rotate(90deg)'}],{easing:'cubic-bezier(.6,0,.9,.4)'});
  else if(ending==='ripple')piece(null,[{transform:'none',opacity:1,filter:'none'},{transform:'skewX(6deg) scaleY(1.03)',opacity:.9,filter:'hue-rotate(60deg)',offset:.2},{transform:'skewX(-7deg) scaleY(.97)',opacity:.8,offset:.4},{transform:'skewX(6deg) scaleY(1.04)',opacity:.55,offset:.6},{transform:'skewX(-5deg) scale(1.08)',opacity:0,filter:'hue-rotate(120deg) blur(3px)'}],{easing:'linear'});
  else{
    // Shatter: a jittered grid of triangles thrown outward.
    const cols=3,rows=4,grid=[];
    for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++)grid.push([c===0?0:c===cols?100:100*c/cols+(Math.random()-.5)*14,r===0?0:r===rows?100:100*r/rows+(Math.random()-.5)*12]);
    const at=(c,r)=>grid[r*(cols+1)+c];
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)for(const tri of [[at(c,r),at(c+1,r),at(c,r+1)],[at(c+1,r),at(c+1,r+1),at(c,r+1)]]){
      const cx=(tri[0][0]+tri[1][0]+tri[2][0])/3-50,cy=(tri[0][1]+tri[1][1]+tri[2][1])/3-50,reach=1.6+Math.random()*1.6;
      piece(tri,[{transform:'none',opacity:1},{transform:'translate('+cx*.25+'%,'+cy*.2+'%) rotate('+spin()*.3+'deg)',opacity:1,offset:.18},
        {transform:'translate('+(cx*reach+away*30)+'%,'+(cy*reach+70)+'%) rotate('+spin()*6+'deg) scale(.7)',opacity:0}],{delay:Math.random()*.08});
    }
  }
  face.append(pieces);art.classList.add('broken');
  setTimeout(()=>{pieces.remove();art.classList.remove('broken');face.classList.add('defeated');},ms*1.08+40);
}
function battleForecastPanel(state,gear=null){
  const panel=el('section',null,'duel-forecast');
  panel.setAttribute('aria-live','polite');
  paintBattleForecast(panel,state,gear);
  return panel;
}
function paintBattleForecast(panel,state,gear=null){
  const estimate=C.battleForecast(state,gear);
  if(!estimate){panel.hidden=true;return;}
  panel.hidden=false;
  panel.dataset.gear=gear==null?'bare':C.combo.key(C.cards[gear]);
  const title=el('small',gear==null?'전술 예측 · 기본':'전술 예측 · '+C.cards[gear].name,'forecast-title');
  const sides=el('div',null,'forecast-sides');
  for(let side=0;side<2;side++){
    const entry=el('div',null,'forecast-side '+(side?'defense':'offense'));
    const loss=estimate.startHP[side]-estimate.finalHP[side];
    const outcome=(estimate.finalHP[side]>0?'생존 예상':'격파 위험')+(loss>0?' −'+loss:'');
    entry.append(el('strong',C.cards[estimate.forms[side]].name),
      el('span',outcome,'forecast-badge '+(estimate.finalHP[side]>0?'safe':'lethal')));
    sides.append(entry);
  }
  const st=el('div',null,'forecast-row'),hp=el('div',null,'forecast-row');
  const draw=(row,a,label,b)=>row.append(el('b',a),el('span',label),el('b',b));
  draw(st,estimate.attackST,'ST',estimate.defendST);
  draw(hp,estimate.startHP[0]+' → '+estimate.finalHP[0],'HP',estimate.startHP[1]+' → '+estimate.finalHP[1]);
  const badges=el('div',null,'forecast-flags');
  const notes=estimate.lines.join(' ');
  const flags=new Set();
  if(estimate.strikes[0])flags.add(estimate.strikes[0].side?'수비 선공':'침략 선공');
  if(estimate.strikes.some(strike=>strike.effect==='block'))flags.add('공격 무효');
  if(estimate.strikes.some(strike=>strike.effect==='reflect'))flags.add('공격 반사');
  for(const [rule,name] of [[/즉사/,'즉사'],[/관통/,'지형 관통'],[/장비 파괴/,'장비 파괴'],[/장비 탈취/,'장비 탈취'],[/변신|합체/,'형태 변경']])
    if(rule.test(notes))flags.add(name);
  const warning={instant_death:'즉사 가능',penetrate:'관통 가능',reflect:'반사 가능',neutralize:'무효화 가능',
    destroy_item:'장비 파괴 가능',steal_item:'장비 탈취 가능',transform:'변신 가능'};
  const own=state.phase==='defend'?1:0;
  (estimate.presentation?.initialForms??estimate.forms).forEach((form,side)=>{
    const item=side===own?gear:null;
    for(const trigger of CepterBattleMotion.resolve(C,form,item).triggers){
      const label=warning[trigger.type];
      if(label&&!flags.has(trigger.callout)&&!flags.has(label.replace(' 가능','')))flags.add(label);
    }
  });
  for(const flag of flags)badges.append(el('span',flag));
  panel.replaceChildren(title,sides,st,hp,badges,el('small','공개 정보 기준 · 상대 장비와 난수에 따라 달라집니다.','forecast-note'));
}
function previewBattleEquipment(gear){
  const panel=document.querySelector('.battle-stage .duel-forecast');
  if(panel&&s?.battle&&['attack','defend'].includes(s.phase))paintBattleForecast(panel,s,gear);
}

function ps2StrikeStyle(strike,choreo,projectile){
  const movement=choreo.motionName;
  if(strike.scroll||projectile||choreo.motion.ranged&&!['defensive_guard','swarm_buzz'].includes(movement))return 'cast';
  if(/chomp|bite|fang/.test(movement))return 'bite';
  if(/stomp|smash|press/.test(movement))return 'slam';
  if(/pounce|leap|dive|ram|swarm/.test(movement))return 'pounce';
  return 'lunge';
}
function animatePs2Creature(stage,id,style,from,to,strike,choreo,speed){
  const model=creatureFigure(id),direction=to.x>=from.x?1:-1;
  model.classList.add('duel-embodied');model.dataset.attack=style;model.alt='';
  const size=Math.min(from.h*.85,stage.clientHeight*.42,stage.clientWidth*.34);
  if(size<=0)return;
  model.style.setProperty('--creature-edge',(choreo.palette||CepterBattleMotion.palette(choreo.fx,choreo.signature))[1]);
  Object.assign(model.style,{width:size+'px',height:size+'px',left:from.x+'px',top:from.y+'px'});
  stage.append(model);
  const dx=to.x-from.x,dy=to.y-from.y,reach=strike.effect==='miss'?.46:.84;
  const pose=(t,lift,angle,scale)=>'translate('+dx*t+'px,'+(dy*t+lift*size)+'px) rotate('+direction*angle+'deg) scale('+direction*scale+','+scale+')';
  const rise={transform:pose(0,.17,0,.32),opacity:0};
  const duration=840,hit=400/duration;
  const frame=(offset,t,lift,angle,scale,opacity=1,easing='ease-in-out')=>({offset,transform:pose(t,lift,angle,scale),opacity,easing});
  const close=frame(1,0,.10,0,.47,0);
  const contact=(lift,angle,scale)=>frame(hit,reach,lift,angle,scale,1,'ease-out');
  const poses={
    lunge:[frame(.14,0,.03,-6,.78),frame(.28,-.07,-.03,-18,.96),frame(.40,reach*.27,-.045,-5,1,1,'ease-in'),contact(-.02,12,1.08),
      frame(.62,reach*.81,-.025,8,1.02),frame(.77,reach*.39,.02,-4,.86,.8)],
    pounce:[frame(.14,.02,.07,-15,.79),frame(.29,.21,-.53,-10,.98),frame(.38,reach*.56,-.41,5,1.07),contact(.065,19,1.18),
      frame(.58,reach*.86,.12,-7,.98),frame(.76,reach*.50,-.10,-8,.89,.82)],
    bite:[frame(.13,-.015,.07,9,.82),frame(.29,reach*.16,-.05,-24,1.02),frame(.41,reach*.62,-.07,-13,1.17,1,'ease-in'),contact(.02,10,1.22),
      frame(.59,reach*.93,.06,-4,1.05),frame(.76,reach*.47,.08,8,.87,.78)],
    slam:[frame(.13,.02,.08,3,.83),frame(.29,reach*.30,-.49,-17,1.08),frame(.39,reach*.71,-.64,-8,1.18,1,'ease-in'),contact(.08,15,1.31),
      frame(.61,reach*.92,.14,2,1.07),frame(.78,reach*.52,.08,-6,.88,.80)],
    cast:[frame(.13,0,.06,-6,.80),frame(.27,.06,-.21,-12,.93),frame(.40,.12,-.27,-4,1.06),frame(hit,.19,-.23,11,1.17),
      frame(.62,.11,-.20,4,1.02),frame(.79,.06,-.05,-2,.84,.78)]
  };
  const animation=model.animate([{...rise,offset:0},...poses[style],close],{duration:duration*speed,fill:'both'});
  animation.oncancel=animation.onfinish=()=>model.remove();
  return animation;
}
function ps2CriticalBadge(stage,at,speed){
  const badge=el('span','크리티컬','duel-critical-badge');
  badge.setAttribute('aria-hidden','true');
  badge.style.left=100*at.x/stage.clientWidth+'%';
  badge.style.top=Math.min(70,Math.max(18,100*at.y/stage.clientHeight-15))+'%';
  stage.append(badge);
  const animation=badge.animate([{opacity:0,transform:'translateY(8px) scale(1.32)'},
    {opacity:1,transform:'translateY(0) scale(1)',offset:.19},{opacity:1,offset:.70},{opacity:0,transform:'translateY(-12px)'}],
    {duration:720*speed,fill:'both'});
  animation.oncancel=animation.onfinish=()=>badge.remove();
}
function battleEntryFrames(motion,style,from){
  const rest='perspective(920px) rotateY(var(--tarot-angle))';
  const poses={
    slide_fade_snap:['translateX('+from*65+'%)','translateX('+from*-4+'%)'],
    flip_slide_ps1:['perspective(500px) translateX('+from*55+'%) rotateY('+from*85+'deg)','perspective(650px) rotateY('+from*-12+'deg)'],
    stereo_pop_flip:['perspective(600px) translateX('+from*29+'%) translateZ(-180px) rotateY('+from*120+'deg)','perspective(650px) translateZ(58px)'],
    arcane_portal_flip:['perspective(550px) rotateY('+from*196+'deg) rotateZ('+from*20+'deg) scale(.2)','perspective(650px) rotateZ('+from*-7+'deg) scale(1.15)'],
    tarot_float_tilt:['perspective(650px) translateY(-55%) rotateX(44deg) rotateY('+from*65+'deg) scale(.68)','perspective(680px) translateY(5%) rotateX(-12deg) scale(1.06)']
  }[style];
  const flip=motion.frames(motion.phases.card_entry,{from});
  if(style==='rotateY_3d_flip_bloom')return flip.map((frame,i)=>({...frame,filter:i===2?'brightness(2.2) saturate(1.18)':'none'}));
  if(!poses)return flip;
  return [{transform:poses[0],opacity:0},{transform:poses[1],opacity:1,offset:.68},{transform:rest,opacity:1}];
}
function battleVersusFrames(phase,style){
  const open={
    parchment_banner:'translateX(-26%) scale(.9)',
    metallic_frame_fold:'perspective(500px) rotateY(-88deg)',
    hd_crest_unfold:'perspective(500px) translateY(-24px) rotateX(-65deg) scale(.75)',
    clean_slide_cutin:'translateY(25px)',
    diagonal_slash_cutin:'translateX(-30%) skewX(-24deg)',
    center_mirror_clash:'perspective(650px) translateZ(110px) rotateX(24deg)'
  }[style];
  return open?[{transform:open,opacity:0},{transform:'none',opacity:1,offset:.18},{transform:'none',opacity:1,offset:.78},{transform:'scale(1.04)',opacity:0}]:phase.keyframes;
}
// Keep only the selected encounter's recent images decoded while choices are open.
const voyageEncounterImages=new Map();
function warmVoyageEncounter(state,invader){
  const tile=state.tiles[state.towerAt??state.players[state.turn].pos];
  if(!tile?.unit)return;
  function warm(key,make){
    if(!key||voyageEncounterImages.has(key))return;
    const image=make();voyageEncounterImages.set(key,image);
    if(voyageEncounterImages.size>6)voyageEncounterImages.delete(voyageEncounterImages.keys().next().value);
    image.decode().catch(()=>{if(voyageEncounterImages.get(key)===image)voyageEncounterImages.delete(key);});
  }
  for(const id of [invader,tile.unit.id]){
    warm('face-'+id,()=>cardSeal(id));
    const model=creatureMiniature(C.cards[id]);
    if(model.source==='voyage-sd')warm(model.src,()=>creatureFigure(id));
  }
  const url=(C.edition==='ps2'&&CepterBattleArt.ps2Backdrops?.[tile.type])||CepterBattleArt.backdrops?.[tile.type];
  warm(url,()=>{const image=new Image();image.src=url;return image;});
}
function strikeSignal(t,impact='hit'){
  const special={block:['무효','block'],reflect:['반사','reflect'],heal:['흡수','heal'],miss:['빗나감','step']}[t.effect];
  if(special)return {kind:t.effect,label:special[0],cue:special[1]};
  if(t.critical)return {kind:'critical',label:'강타',cue:'critical'};
  return {kind:'hit',label:'공격',cue:impact};
}
function renderBattle(center,state){
  const b=state.battle,tile=state.tiles[b.at],result=state.phase==='result';
  const motion=CepterBattleMotion,phases=motion.phases,record=result?b.presentation:null;
  const edition=CepterBattleRouter.normalizeEdition(state.edition||C.edition);
  const theme=motion.profile(edition)?.visualTheme;
  const guard=b.guard??tile.unit.id,ids=result&&b.forms?b.forms:[b.inv,guard],items=[b.atkItem,b.defItem];
  const initialIds=record?.initialForms??ids;
  const styles=motion?initialIds.map((id,i)=>motion.resolve(C,id,items[i])):[];
  const key=[state.round,state.turn,b.at,...ids,state.phase,result?b.finalHP.join():null].join('/');
  if(center.firstElementChild?.dataset.battleKey===key)return;
  center.firstElementChild?.battleFx?.stop();
  const stage=el('section',null,'battle-stage arena');
  stage.dataset.battleKey=key;stage.dataset.terrain=tile.type;
  stage.classList.add('card-choreography');
  stage.dataset.edition=edition;
  if(theme){
    stage.dataset.theme=theme.paletteMode;
    stage.dataset.hud=theme.hudStyle;
    stage.dataset.versus=theme.vsPlateStyle;
  }
  const entering=state.phase==='attack',animated=motionOK(),speed=battleSpeed();
  stage.classList.toggle('battle-entry',entering);
  if(entering)playEffect('battleStart');
  const art=typeof CepterBattleArt==='undefined'?null:CepterBattleArt;
  const backdrop=el('div',null,'duel-backdrop');
  if(theme?.backdropTint)backdrop.style.filter=theme.backdropTint;
  const terrainArt=(edition==='ps2'?art?.ps2Backdrops?.[tile.type]:null)||art?.backdrops?.[tile.type];
  if(terrainArt)backdrop.style.backgroundImage='url("'+terrainArt+'")';
  backdrop.append(el('i',null,'duel-horizon'),el('i',null,'duel-ground'));
  const land=el('small',(b.at+1)+'번 영지 · '+(C.elements[tile.type]||tile.type)+' Lv.'+tile.level,'duel-land');
  const field=el('div',null,'duel-field'),status=el('div',null,'battle-caption');
  status.setAttribute('role','status');
  const fx=animated&&typeof CepterBattleFx!=='undefined'?CepterBattleFx.mount(stage):null;
  stage.battleFx=fx;
  const seats=[b.attackerSeat??state.turn,b.defenderSeat??tile.owner];
  const base=[b.invHP??b.invUnit?.hp??C.cards[b.inv].hp,b.guardHP??tile.unit.hp];
  const fighters=initialIds.map((id,i)=>{
    const side=el('div',null,'duel-side '+(i?'defender':'attacker')),face=el('div',null,'duel-card');
    face.style.setProperty('--tarot-angle',(i?-1:1)*(theme?.cardIdleAngleDeg??motion.systems.cameraRig.idleTarotAngleDeg)+'deg');
    side.style.setProperty('--seat',typeof colors==='undefined'?'#e0b454':colors[seats[i]]||'#e0b454');
    const illustration=cardSeal(id);
    const scar=el('canvas',null,'duel-scar');scar.width=200;scar.height=250;scar.setAttribute('aria-hidden','true');
    const pocket=el('div',null,'duel-item');pocket.setAttribute('aria-label','아이템 선택 대기');
    const cover=el('i',null,'duel-item-back');
    if(art?.itemBack)cover.style.background='url("'+art.itemBack+'") center/cover';
    pocket.append(cover);
    face.append(illustration,scar);
    const plate=el('div',null,'duel-plate'),title=el('strong',null,'duel-name');
    const name=el('span',C.cards[id].name);
    title.append(el('i',i?'수비':'침략','duel-role'),name);
    const meter=el('meter');meter.min=0;meter.max=Math.max(1,base[i],b.startHP?.[i]||0);
    const unit=i?tile.unit:state.tiles[b.from]?.unit??b.invUnit;
    const stats=el('div',null,'duel-stats'),chips=el('div',null,'duel-chips');
    // A gauge shows the creature's own value in its colour and what support, land and items add in another,
    // and writes the two apart ("30+10") until a blow changes the figure.
    const gauge=(kind,start)=>{
      const row=el('div',null,'duel-gauge '+kind),bar=el('div',null,'duel-bar'),lag=el('i',null,'lag'),fill=el('i',null,'own'),extra=el('i',null,'extra'),number=el('span',null,'duel-number');
      bar.append(lag,fill,extra);bar.setAttribute('aria-hidden','true');row.append(el('i',kind.toUpperCase(),'duel-tag'),bar,number);
      let value=start,own=start;
      const text=()=>value>own?own+'+'+(value-own):String(value);
      const paint=()=>{
        const scale=Math.max(100,value,own),kept=Math.min(value,own);
        fill.style.width=100*kept/scale+'%';extra.style.left=100*kept/scale+'%';extra.style.width=100*Math.max(0,value-own)/scale+'%';lag.style.width=100*value/scale+'%';
        bar.classList.toggle('low',kind==='hp'&&value<=Math.max(1,own)*.3);
      };
      number.setAttribute('aria-label',kind.toUpperCase()+' '+start);
      return {row,value:()=>value,
        set(next,ms=0){
          const from=value;value=next;paint();number.setAttribute('aria-label',kind.toUpperCase()+' '+next);
          if(ms>0&&from!==next&&motionOK()){battleCount(number,from,next,ms,'');setTimeout(()=>{if(value===next&&number.isConnected&&!number.dataset.settled)number.textContent=text();},ms+40);}
          else number.textContent=text();
        },
        settle(){
          number.dataset.settled='1';number.classList.remove('rising','falling');number.textContent=text();
          requestAnimationFrame(()=>{delete number.dataset.settled;});
        }};
    };
    const power=gauge('st',result?C.cards[id].st:unit?.st??C.cards[id].st),life=gauge('hp',base[i]);
    const dualShades=['#ff8458','#53ddff','#d8b553','#8dee8b'];
    const syncElements=card=>{
      const a=face.querySelector('.duel-resonance');
      const colors=edition==='saga'?(card.elements||[]).map(n=>dualShades[n]).filter(Boolean):[];
      if(colors.length!==2){a?.remove();return;}
      const aura=a||el('i',null,'duel-resonance');
      aura.setAttribute('aria-hidden','true');
      aura.style.setProperty('--dual-a',colors[0]);aura.style.setProperty('--dual-b',colors[1]);
      if(!a)face.prepend(aura);
    };
    syncElements(C.cards[id]);
    const fighter={side,face,pocket,name,chips,art:illustration,scar,
      form:id,
      show(next){
        if(next==null||next===this.form)return;
        const art=cardSeal(next);this.art.replaceWith(art);this.art=art;this.form=next;
        name.textContent=C.cards[next].name;syncElements(C.cards[next]);
      },
      strength:power.value,vitality:life.value,
      setST(next,ms=0){power.set(next,ms);},
      setHP(next,ms=0){meter.max=Math.max(meter.max,next);meter.value=next;life.set(next,ms);},
      // Stops any number still counting and shows where it ends.
      settle(){power.settle();life.settle();},
      chip(text,kind){const chip=el('span',text,'duel-chip '+(kind||''));chips.append(chip);return chip;},
      say(text,kind){
        if(!animated)return;
        const word=el('b',text,'duel-callout '+(kind||''));
        if(edition==='ps2'){
          let callouts=side.querySelector(':scope > .duel-callouts');
          if(!callouts){callouts=el('div',null,'duel-callouts');side.append(callouts);}
          if(callouts.lastElementChild?.textContent===text)return;
          if(callouts.childElementCount===2)callouts.firstElementChild.remove();
          callouts.append(word);
        }else{
          side.querySelector(':scope > .duel-callout')?.remove();
          side.append(word);
        }
        setTimeout(()=>word.remove(),1150);
      }};
    fighter.setST(power.value());fighter.setHP(base[i]);
    stats.append(life.row,power.row);plate.append(title,stats,chips);
    side.append(face,pocket,plate,meter);field.append(side);
    return fighter;
  });
  const mirror=edition==='begins'?el('div',null,'duel-clash'):null;
  const updateClash=()=>{
    if(!mirror)return;
    mirror.replaceChildren(...[['ST','⚔','strength'],['HP','♥','vitality']].map(([stat,icon,read])=>{
      const row=el('div',null,'duel-clash-row');
      const [left,right]=fighters.map(f=>f[read]());
      row.setAttribute('aria-label',stat+' 침략 '+left+' 수비 '+right);
      row.append(el('b',left),el('span',icon),el('b',right));
      return row;
    }));
  };
  if(mirror){mirror.setAttribute('aria-label','전투 능력치');field.append(mirror);updateClash();}
  const banners=el('div',null,'duel-banners');banners.setAttribute('aria-hidden','true');
  stage.append(backdrop);
  if(fx)stage.append(fx.layers[0]);
  stage.append(land,field);
  if(fx)stage.append(fx.layers[1]);
  stage.append(banners,status);center.replaceChildren(stage);
  if(state.newVoyage&&result)window.ceptBattleTiming?.mark('replayReady');
  if(state.newVoyage&&entering){window.ceptBattleTiming?.frame('feedbackFrame');window.ceptBattleTiming?.mark('stageMounted');window.ceptBattleTiming?.cards(stage);}
  // Flourishes over the stage: they add to what is shown and decide nothing.
  const flair=animated&&typeof CepterBattleFlair!=='undefined'?CepterBattleFlair:null;
  const seatTint=i=>typeof colors==='undefined'?'#e0b454':colors[seats[i]]||'#e0b454';
  flair?.mount(stage,tile.type);
  if(fx){
    // The canvases take the stage's size with its first frame; asking for it here would lay the page out once more.
    fx.ambient(tile.type);
    if(entering&&phases){
      const camera=phases.backdrop_cut.camera;
      backdrop.animate([{transform:'scale('+camera.zoom+')'},{transform:'scale('+camera.toZoom+')'}],{duration:phases.backdrop_cut.durationMs*speed,easing:camera.easing});
    }
  }
  if(!result){
    const ground=C.battleGround(state,b);
    status.textContent='장비 선택 전 · 수비 지형 HP +'+ground.hp;
    status.append(el('small','인접 지원 ST · 침략 +'+ground.attack+' / 수비 +'+ground.defense,'battle-support'));
    fighters[0].setST(fighters[0].strength()+ground.attack);fighters[1].setST(fighters[1].strength()+ground.defense);fighters[1].setHP(base[1]+ground.hp);
    if(ground.hp)fighters[1].chip('지형 HP +'+ground.hp,'land');
    if(ground.attack)fighters[0].chip('지원 ST +'+ground.attack,'support');
    status.append(battleForecastPanel(state));updateClash();
    if(ground.defense)fighters[1].chip('지원 ST +'+ground.defense,'support');
    if(state.phase==='defend')fighters[0].pocket.classList.add('set');
    if(entering){
      const versus=el('div',null,'battle-versus');
      const corner=i=>{const side=el('span',null,'versus-side');side.append(el('i',state.players[seats[i]]?.name||''),el('em',C.cards[ids[i]].name));return side;};
      versus.append(el('small','Battle'),corner(0),el('b','VS'),corner(1));
      versus.setAttribute('aria-hidden','true');stage.append(versus);
      if(fx){
        fighters.forEach((f,i)=>{
          const from=i?1:-1;
          if(phases){
            const entry=phases.card_entry,back=el('i',null,'duel-entry-back');
            if(art?.itemBack)back.style.backgroundImage='url("'+art.itemBack+'")';
            if(edition!=='saturn')f.face.append(back);
            const flip=f.face.animate(battleEntryFrames(motion,theme?.entryStyle,from),{duration:entry.durationMs*speed,delay:i*entry.staggerMs*speed,fill:'backwards',easing:'ease-out'});
            flip.onfinish=flip.oncancel=()=>back.remove();
            if(flair&&fx)setTimeout(()=>{if(stage.isConnected)flair.land(stage,fx.spot(f.face),seatTint(i));},(entry.durationMs+i*entry.staggerMs)*speed*.82);
          }else f.side.animate([{transform:'translate('+from*90+'%,'+from*-14+'%) rotate('+from*16+'deg) scale(.6)',opacity:0},
            {transform:'translate('+from*-5+'%,0) rotate('+from*-3+'deg) scale(1.05)',opacity:1,offset:.68},{transform:'translate('+from*2+'%,0) rotate('+from*1+'deg)',offset:.84},{transform:'none',opacity:1}],
            {duration:680,delay:i*140,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
          setTimeout(()=>{
            if(!stage.isConnected)return;
            const at=fx.spot(f.face);
            const colors=styles[i]?.palette||CepterBattleFx.palettes.gold;
            fx.ring(at.x,at.y+at.h*.42,at.w*.9,colors[0],{squash:.3,width:5,life:.5,front:false});
            if(edition==='revolt')fx.ring(at.x,at.y,at.w*.83,colors[1],{width:5,life:.4});
            fx.particles(at.x,at.y+at.h*.45,{count:14,speed:[60,220],angle:[Math.PI,Math.PI*2],gravity:300,colors:['#fff1c8','#d8b878','#8a7450'],life:[.3,.7],front:false});
            field.animate([{transform:'none'},{transform:'translateY(3px)'},{transform:'translateY(-2px)'},{transform:'none'}],{duration:200});
          },(470+i*140)*speed);
        });
        if(phases)versus.animate(battleVersusFrames(phases.versus_plate,theme?.vsPlateStyle),{duration:phases.versus_plate.durationMs*speed,delay:520*speed,fill:'both'});
        setTimeout(()=>{
          if(!stage.isConnected)return;
          const middle=fx.spot(versus);
          fx.star(middle.x,middle.y,stage.clientWidth*.42,['#ffffff','#ffd98a'],{rays:14,life:.5,front:false});
          fx.ring(middle.x,middle.y,stage.clientWidth*.55,'#ffe2a0',{width:8,life:.6});
          fx.particles(middle.x,middle.y,{count:30,speed:[160,520],shape:'streak',colors:['#ffffff','#ffe2a0','#ff9440'],life:[.3,.7]});
        },840*speed);
      }
    }
    return;
  }
  const plan=battlePlan(b);
  const later=(ms,fn)=>setTimeout(()=>{if(stage.isConnected&&!stage.dataset.skipped&&stage.dataset.phase!=='complete')fn();},ms);
  const signal=(strike,index,impact,instant=false)=>{
    const info=strikeSignal(strike,impact);
    const target=strike.effect==='reflect'?strike.side:1-strike.side;
    const delta=strike.hp[target]-plan.strikes[index].before[target];
    playEffect(info.cue);
    stage.dispatchEvent(new CustomEvent('cept-impact',{bubbles:true,detail:{...info,index,target,delta,instant}}));
    if(instant)return;
    const face=fighters[target].face;
    const glow={critical:'#ffae4d',block:'#85ebff',reflect:'#eba0ff',heal:'#72ffbb'}[info.kind];
    if(glow&&!document.documentElement.classList.contains('cept-lite')){
      face.animate([{filter:'brightness(1)'},{filter:'brightness(1.35) drop-shadow(0 0 9px '+glow+')',offset:.2},{filter:'brightness(1)'}],{duration:Math.max(145,360*speed)});
    }
  };
  const reveal=instant=>fighters.forEach((f,i)=>{
    const item=C.cards[items[i]];
    if(item){
      const shown=cardSeal(items[i]);shown.alt='';
      f.pocket.replaceChildren(shown);f.pocket.classList.add('revealed');f.pocket.title=item.name;f.pocket.setAttribute('aria-label',item.name);
      if(!instant){
        // The item flies to the middle of the stage, turns face up there, and returns to its card.
        const from=fx.spot(f.pocket),big=Math.min(2.6,stage.clientWidth*.3/from.w),dx=stage.clientWidth*(i?.66:.34)-from.x,dy=stage.clientHeight*.42-from.y;
        const held='translate('+dx+'px,'+dy+'px) scale('+big+')',wait=i*170*speed;
        f.side.classList.add('revealing');setTimeout(()=>f.side.classList.remove('revealing'),1100*speed+wait);
        if(phases){
          const back=el('i',null,'duel-item-back gear-flip-back');
          if(art?.itemBack)back.style.backgroundImage='url("'+art.itemBack+'")';
          f.pocket.append(back);f.pocket.classList.add('duel-gear-flip');
          const reveal=motion.frames(phases.item_reveal,{dx:dx+'px',dy:dy+'px'}).map(frame=>({...frame,transform:frame.transform.replace(/scale\(2\.[45]\d*\)/g,value=>'scale('+Math.min(big,Number(value.slice(6,-1)))+')')}));
          const flip=f.pocket.animate(reveal,{duration:phases.item_reveal.durationMs*speed,delay:wait,easing:'ease-in-out',fill:'backwards'});
          const cleanup=()=>{back.remove();f.pocket.classList.remove('duel-gear-flip');};
          flip.onfinish=flip.oncancel=cleanup;
        }else f.pocket.animate([{transform:'rotateY(180deg)'},{transform:held+' rotateY(180deg)',offset:.26},{transform:held+' rotateY(0)',offset:.42},{transform:held+' rotateY(0)',offset:.76},{transform:'none'}],
          {duration:1000*speed,delay:wait,easing:'cubic-bezier(.3,.7,.3,1)',fill:'backwards'});
        later(wait+400*speed,()=>{
          const x=stage.clientWidth*(i?.66:.34),y=stage.clientHeight*.42;
          fx.star(x,y,from.w*big*.9,CepterBattleFx.palettes.gold,{rays:10,life:.4,front:false});fx.ring(x,y,from.w*big,'#ffe2a0',{width:5,life:.5,front:false});
          fx.particles(x,y,{count:14,speed:[80,260],colors:CepterBattleFx.palettes.gold,life:[.3,.7],shape:'plus',size:[2,4]});
          f.say(item.name,'gear');playEffect('card');
        });
      }
      f.chip(item.name,'gear');
    }else f.pocket.hidden=true;
  });
  const settle=instant=>fighters.forEach((f,i)=>{
    const st=[b.attackST,b.defendST][i],hp=(b.startHP||base)[i],change=[[st-f.strength(),'ST'],[hp-f.vitality(),'HP']].filter(([delta])=>delta);
    const formChanged=f.form!==ids[i];
    f.show(ids[i]);
    const wave=styles[i]?.equipWave;
    const startNotes=b.lines.slice(0,record?.startLines??0).filter(line=>line.startsWith(C.cards[initialIds[i]].name)||line.startsWith(C.cards[items[i]]?.name??'\0'));
    if(!instant&&phases&&(change.length||wave||formChanged||startNotes.length)){
      const sweep=el('i',null,'duel-stat-wave');
      sweep.dataset.wave=wave||'terrain';f.face.append(sweep);
      const pass=sweep.animate([{transform:'translateY(-105%) skewY(-8deg)',opacity:0},{opacity:.95,offset:.25},{transform:'translateY(110%) skewY(-8deg)',opacity:0}],{duration:phases.battle_start_triggers.statWave.durationMs*speed});
      pass.onfinish=pass.oncancel=()=>sweep.remove();
      if(formChanged){
        f.say('변신','stat');
        if(edition==='saga'){
          const at=fx.spot(f.face);
          for(let n=0;n<3;n++)fx.ring(at.x,at.y,at.w*(.6+n*.18),n%2?'#a88cfa':'#ffe9aa',{squash:.44,width:4,life:.48,delay:n*.08});
        }
      }
      motion.cues(fx,f,styles[i],'battle_start',{stats:change.length>0,support:C.cards[items[i]]?.kind==='creature',notes:startNotes});
    }
    if(edition==='ps2'&&!instant){
      const tag=startNotes.find(note=>/장비 탈취|장비 파괴|장비.*무효/.test(note))?.split(' · ')[1];
      if(tag)later(220*speed,()=>f.say(tag,'gear'));
    }
    if(!instant&&change.length){
      const labels=change.map(([delta,name])=>name+' '+(delta>0?'+':'−')+Math.abs(delta));
      if(edition==='saga')labels.forEach((label,n)=>later(((formChanged?170:0)+n*190)*speed,()=>f.say(label,'stat')));
      else f.say(labels.join(' · '),'stat');
      f.face.classList.add('changing');setTimeout(()=>f.face.classList.remove('changing'),900*speed);
    }
    f.setST(st,instant?0:520*speed);f.setHP(hp,instant?0:520*speed);
    if(i&&b.landHP)f.chip('지형 HP +'+b.landHP,'land');
    // A Boost from a creature elsewhere on the board is named by its source, as the original names it.
    for(const cheer of (b.cheers||[]).filter(c=>c.side===i)){
      f.chip(cheer.name+'의 응원','support');
      if(!instant)later(240*speed,()=>f.say(cheer.name+'의 응원','stat'));
    }
    const support=record?.ground?.[i?'defense':'attack']??0;
    if(support)f.chip('인접 지원 ST +'+support,'support');
    if(!instant&&(support||i&&b.landHP||C.cards[items[i]]?.kind==='creature')){
      const from=fx.spot(C.cards[items[i]]?.kind==='creature'?f.pocket:f.chips),to=fx.spot(f.face);
      const colors=CepterBattleFx.palettes.gold;
      fx.lightning([from.x,from.y],[to.x,to.y],colors,{life:.52,width:2,branches:2});
      fx.ring(to.x,to.y,to.w*.68,colors[1],{life:.48,width:3,front:false});
    }
  });
  const finish=()=>{
    if(stage.dataset.phase==='complete')return;
    fighters.forEach((f,i)=>{
      const final=b.settled?.forms?.[i]??b.finalForms?.[i];
      if(final!=null&&final!==f.form){f.show(final);f.setST(C.cards[final].st);}
      if(b.settled?.st?.[i]!=null)f.setST(b.settled.st[i]);
      f.setHP(b.settled?.hp?.[i]??b.finalHP[i]);f.settle();
      if(b.finalHP[i]===0&&!f.face.querySelector('.duel-pieces'))f.face.classList.add('defeated');
    });
    updateClash();status.textContent=b.lines.at(-1);stage.dataset.phase='complete';stage.querySelector('.battle-skip')?.remove();
    const draw=b.finalHP.every(hp=>hp===0);
    const empty=!b.won&&!draw&&b.finalHP[1]===0;
    const outcome=draw?'양측 격파':b.won?'침략 승리':empty?'영지 비움':'수비 성공';
    const victorySeat=b.won||empty?(b.attackerSeat??state.turn):b.defenderSeat;
    const viewer=room?room.seat:state.players.filter(p=>!p.ai).length===1?state.players.findIndex(p=>!p.ai):-1;
    const involved=viewer===(b.attackerSeat??state.turn)||viewer===b.defenderSeat;
    const victory=involved&&C.allied(state,victorySeat,viewer);
    const title=involved&&!draw?(victory?'승리':'패배')+' · '+outcome:outcome;
    const kind=draw?'draw':b.won?'conquest':'defended';
    status.prepend(el('strong',title,'battle-outcome '+kind));
    if(b.strikes.length){
      const recap=el('details',null,'voyage-battle-recap');
      recap.append(el('summary','공방 기록 · '+b.strikes.length+'회'));
      const steps=el('ol');
      b.strikes.forEach((strike,j)=>{
        const target=1-strike.side,prior=plan.strikes[j].before;
        const name=C.cards[strike.form??ids[strike.side]].name;
        const item=C.cards[Object.hasOwn(strike,'item')?strike.item:items[strike.side]];
        const effect=(item?item.name+' · ':'')+strikeSignal(strike).label;
        const reflected=strike.effect==='reflect'?' · 공격자 HP '+prior[strike.side]+' → '+strike.hp[strike.side]:'';
        const step=el('li',(strike.side?'수비측 ':'침략측 ')+name+' · '+effect+' · 상대 HP '+prior[target]+' → '+strike.hp[target]+reflected);
        const meter=document.createElement('meter');meter.min=0;meter.max=Math.max(1,b.startHP[target],prior[target],strike.hp[target]);meter.value=Math.max(0,strike.hp[target]);meter.setAttribute('aria-label','타격 후 상대 체력');step.append(meter);steps.append(step);
      });
      const settled=b.settled?.hp??b.finalHP;
      const detail=el('p','전투 후 HP · 침략 '+settled[0]+' / 수비 '+settled[1],'duel-settlement');
      if(b.presentation?.retreat)detail.append(el('span',b.from==null?'침략 생존 · 손패 복귀':'침략 생존 · 원래 영지 복귀'));
      recap.append(steps,detail);status.append(recap);
    }
    fighters.forEach((f,i)=>{
      const sideWon=i===(b.won||empty?0:1);
      const label=draw?'격파':empty?(i?'격파':'영지 비움'):sideWon?'승리':i===0&&b.presentation?.retreat?'생존 · 후퇴':'패배';
      const hp=b.settled?.hp?.[i]??b.finalHP[i];
      const verdict=el('span',label,'duel-verdict '+(sideWon&&!draw&&!empty?'won':''));
      verdict.append(el('small','HP '+hp,'actual-hp'));
      f.side.prepend(verdict);
      if(edition==='begins'&&sideWon&&!draw)f.face.append(el('span','WIN','duel-win-emblem'));
      f.side.classList.toggle('victor',sideWon&&!draw);f.side.classList.toggle('vanquished',draw||!sideWon);
      if(sideWon&&!draw)flair?.victory(stage,f.face,seatTint(i));
      f.side.classList.remove('striking');
    });
    if(fx){
      const banner=el('div',null,'duel-result '+kind+(involved&&!victory&&!draw?' lost':''));
      banner.append(el('b',outcome),el('span',draw?'영지가 비었습니다':b.won?'영지 점령':empty?'수비 크리처 격파':'영지를 지켜냈습니다'));
      banners.append(banner);setTimeout(()=>banner.remove(),2300);
      if(phases)banner.animate([{transform:'perspective(700px) rotateX(-78deg) translateY(22px)',opacity:0},{transform:'perspective(700px) rotateX(8deg)',opacity:1,offset:.58},{transform:'none',opacity:1}],{duration:phases.result_plate.durationMs*speed,easing:'ease-out'});
      const winner=fighters.find(f=>f.side.classList.contains('victor'));
      if(winner)requestAnimationFrame(()=>{if(stage.isConnected)fx.triumph(fx.spot(winner.face),involved&&!victory?'#9ad0ff':'#ffd45c');});
    }
    playEffect(draw?'battleDraw':involved&&!victory?'battleLoss':'battleWin');
    const details=el('details',null,'battle-log');details.append(el('summary','전투 내역'));
    const list=el('ol');for(const line of b.lines.slice(0,-1))list.append(el('li',line));
    if(list.children.length){details.append(list);status.append(details);}
  };
  if(!fx||!battleReplayDuration(b)){if(state.newVoyage)window.ceptBattleTiming?.mark('impactCue');if(b.strikes.length)signal(b.strikes.at(-1),b.strikes.length-1,'hit',true);reveal(true);settle(true);finish();return;}
  stage.dataset.phase='replay';status.textContent='전투 준비';
  // A tap on the stage jumps to the result.
  const skip=el('button','결과 보기','battle-skip');skip.type='button';stage.append(skip);
  stage.addEventListener('click',()=>{
    if(stage.dataset.phase!=='replay')return;
    stage.dataset.skipped='1';skip.remove();fx.clear();fx.setRate(1);
    for(const animation of stage.getAnimations({subtree:true}))animation.cancel();
    for(const node of stage.querySelectorAll('.duel-damage,.duel-callout,.duel-callouts,.duel-pieces,.duel-flash,.duel-focus,.duel-prop,.duel-arrow,.duel-spirit,.finisher-speedlines,.duel-color-split,.duel-forbidden-art,.duel-embodied,.duel-critical-badge'))node.remove();
    for(const f of fighters){f.art.classList.remove('broken');f.chips.replaceChildren();f.side.classList.remove('striking');f.face.classList.remove('retreated','defeated');f.settle();}
    stage.classList.remove('finisher');
    reveal(true);settle(true);finish();
    // Whoever acts next, a computer or fast play, no longer waits for the replay.
    render();
  });
  later(plan.reveal,()=>{
    reveal(false);playEffect('card');
    status.textContent=[...items.map(id=>C.cards[id]?.name),b.landHP?'지형 보너스 +'+b.landHP+' HP':''].filter(Boolean).join(' · ')||'아이템 없이 전투';
  });
  later(plan.stats,()=>{
    settle(false);updateClash();playEffect('gain');
    for(const f of fighters){const at=fx.spot(f.face);fx.ring(at.x,at.y+at.h*.5,at.w*.7,'#ffe2a0',{squash:.3,width:3,life:.5,front:false});}
    const first=b.strikes[0]?.side;
    if(first!=null&&(record?.priorities?.[first]>0||!record?.priorities&&first===1)){
      later((edition==='saga'?410:260)*speed,()=>fighters[first].say('선제 공격','first'));
    }
  });
  const shake=(strength,ms)=>field.animate([{transform:'none'},{transform:'translate('+strength+'px,'+-strength*.7+'px)'},{transform:'translate('+-strength*.9+'px,'+strength*.6+'px)'},
    {transform:'translate('+strength*.5+'px,'+strength*.3+'px)'},{transform:'none'}],{duration:ms,easing:'ease-out'});
  // One soft swell of light, kept for a critical or finishing blow. An ordinary hit is told by the card's recoil and its
  // number: a white screen at every blow is hard on the eyes, above all on a large television.
  let lit=-1e9;const flash=()=>{const now=performance.now();if(now-lit<900)return;lit=now;const light=el('i',null,'duel-flash');stage.append(light);setTimeout(()=>light.remove(),620);};
  const number=(f,text,kind)=>{const digit=el('i',text,'duel-damage '+(kind||''));f.face.append(digit);setTimeout(()=>digit.remove(),1150);};
  b.strikes.forEach((strike,index)=>{
    const beat=plan.strikes[index],attacker=fighters[strike.side],defender=fighters[1-strike.side];
    const previous=b.strikes[index-1],before=beat.before;
    const fatal=strike.notes.some(note=>note.includes('즉사'));
    const strikeForm=strike.form??ids[strike.side],strikeItem=Object.hasOwn(strike,'item')?strike.item:items[strike.side];
    const choreo=motion.resolve(C,strikeForm,strikeItem,strike,fatal);
    const thrown=choreo.item?.overrideMotion?battleShots[C.combo.key(C.cards[strikeItem])]:null;
    const kind=choreo.fx,ranged=choreo.motion.ranged,stopped=['block','reflect','heal','miss'].includes(strike.effect);
    const projectile=choreo.item?.overrideMotion?(choreo.propStyle==='shoot'?{type:'arrow',arc:.12,speedMs:240}:null):choreo.projectile;
    const embodiment=(edition==='ps2'||state.newVoyage&&animated&&!document.documentElement.classList.contains('cept-lite'))?ps2StrikeStyle(strike,choreo,projectile):null;
    // In Culdcept II the cards face each other and only the weapon, the limb or the shot crosses over.
    // An expedition sends its own small figures.
    const figure=!!embodiment&&!!state.newVoyage;
    const actionLabel=!previous?'선공':previous.side===strike.side?'연속 공격':'반격';
    later(beat.start,()=>{
      attacker.show(strikeForm);
      status.textContent=actionLabel+' · '+C.cards[strikeForm].name;
      if(choreo){
        stage.dataset.motion=choreo.motionName;
        stage.dataset.strikeCard=cardArtKey(C.cards[strikeForm]);
        if(embodiment)stage.dataset.attack=embodiment;
        motion.cues(fx,attacker,choreo,'pre_strike',{first:index===0&&record?.priorities?.[strike.side]>0,
          last:b.strikes[0]?.side!==strike.side&&record?.priorities?.[strike.side]===-1});
        motion.cues(fx,attacker,choreo,'strike',{scroll:strike.scroll});
        const at=fx.spot(attacker.face);
        fx.ring(at.x,at.y,at.w*.65,motion.palette(kind,choreo.signature)[2],{width:2,life:.38,front:false});
      }
      attacker.side.classList.add('striking');later(beat.length-80,()=>attacker.side.classList.remove('striking'));
      if(flair&&strike.effect==='hit'){
        const ends=beat.kills.some((kill,i)=>kill&&b.finalHP[i]===0),tint=(choreo.palette||motion.palette(kind,choreo.signature))[1];
        if(strike.critical||fatal)flair.cutIn(stage,{src:attacker.art.currentSrc||attacker.art.src,name:C.cards[strikeForm].name,label:fatal?'즉사':'강타',right:strike.side===1,color:tint},speed);
        else if(ends)flair.cutIn(stage,{name:C.cards[strikeForm].name,label:'마무리 일격',right:strike.side===1,color:tint,finish:true},speed);
      }
      attacker.say(actionLabel,'turn');
      const at=fx.spot(attacker.face);
      fx.charge(at,kind,.34*speed);
      if(embodiment&&strike.critical){
        fx.star(at.x,at.y,at.w*.72,['#fff9d8','#ffc355','#fb713b'],{rays:4,life:.28*speed,front:false});
        fx.ring(at.x,at.y,at.w*.58,'#ffc355',{width:3,life:.32*speed,front:false,from:1.5});
      }
      if(edition==='begins'&&strike.innateScroll&&choreo.triggers.some(trigger=>trigger.type==='forbidden_art')){
        const seal=el('i',null,'duel-forbidden-art');seal.setAttribute('aria-hidden','true');
        const sigil=el('span','금술 발동');sigil.style.left=at.x+'px';sigil.style.top=at.y+'px';seal.append(sigil);stage.append(seal);
        const flash=seal.animate([{opacity:0},{opacity:1,offset:.24},{opacity:0}],{duration:690*speed});
        flash.onfinish=flash.oncancel=()=>seal.remove();
        playEffect('cast');
      }
      playEffect(choreo.sound.charge);
    });
    later(beat.start+220*speed,()=>{
      const from=fx.spot(attacker.face),to=fx.spot(defender.face);
      beat.animation=figure?animatePs2Creature(stage,strikeForm,embodiment,from,to,strike,choreo,speed):null;
      const cardMotion=motion.runCardMotion(stage,attacker,choreo,from,to,speed,!!embodiment);
      if(!beat.animation)beat.animation=cardMotion;
      playEffect(choreo.sound.cast||'slash');
      // An archer's picture already holds the bow; a bow that is equipped is shown.
      if(choreo.propStyle==='shoot'&&choreo.prop==='bow'&&!choreo.item?.overrideMotion);
      else if(!thrown&&(!figure||choreo.item?.overrideMotion))animateBattleProp(stage,choreo,from,to,speed);
      // A body without a weapon of its own (slimes, shape-shifters) throws its stuff rather than itself.
      const shot=projectile||(embodiment==='cast'&&(figure||!choreo.prop)||!!embodiment&&!figure&&!choreo.prop?{type:'orb',arc:.06,speedMs:245}:null);
      if(thrown)later(60*speed,()=>animateBattleThrow(stage,from,to,thrown,strike.effect||'hit',speed));
      else if(shot?.type==='arrow')later(100*speed,()=>animateBattleArrow(stage,defender.face,from,to,strike.effect||'hit',speed));
      else if(shot||choreo.propStyle==='shoot'){
        const duration=shot?.speedMs||260;
        const origin=figure&&embodiment==='cast'?{...from,x:from.x+(to.x-from.x)*.12,y:from.y+(to.y-from.y)*.12-from.h*.10}:from;
        later((400-duration)*speed,()=>fx.shot(origin,to,kind,duration*speed/1000,shot,choreo.palette));
      }else if(!ranged)later(150*speed,()=>fx.rush(from,to,kind));
      if(flair&&!ranged)later(120*speed,()=>flair.rush(stage,from,to,(choreo.palette||motion.palette(kind,choreo.signature))[1],speed));
    });
    later(beat.impact,()=>{
      const at=fx.spot(defender.face),source=fx.spot(attacker.face),direction=Math.sign(at.x-source.x||1);
      const hitSide=strike.effect==='reflect'?strike.side:1-strike.side;
      const damage=beat.before[hitSide]-strike.hp[hitSide];
      const effect={block:'무효',reflect:'반사',miss:'회피',heal:'흡수'}[strike.effect]||(strike.critical?'강타':actionLabel);
      const beatTag=el('strong',(index+1)+'/'+b.strikes.length+' '+effect+(damage?' · HP '+(damage>0?'−':'+')+Math.abs(damage):''),'strike-count');
      beatTag.dataset.kind=strikeSignal(strike).kind;
      status.replaceChildren(beatTag,document.createTextNode(strike.notes.join(' · ')));
      const impactCue=embodiment==='bite'?'bite':embodiment==='slam'?'crush':choreo.sound.impact||'hit';
      if(state.newVoyage)window.ceptBattleTiming?.mark('impactCue');
      signal(strike,index,impactCue);
      if(state.newVoyage&&animated&&!document.documentElement.classList.contains('cept-lite')){
        const focus=strike.effect==='reflect'?attacker.face:defender.face;
        if(strike.critical&&!stopped){
          field.style.transformOrigin=(strike.side?'32%':'68%')+' 50%';
          field.animate([{scale:'1'},{scale:'1.065',offset:.24},{scale:'1'}],{duration:350*speed,easing:'ease-out'});
        }else if(strike.effect==='reflect'||strike.effect==='block'){
          const tint=strike.effect==='reflect'?'#f4a7ff':'#77e4ff';
          focus.animate([{boxShadow:'0 0 0 transparent'},{boxShadow:'0 0 16px 3px '+tint,offset:.25},{boxShadow:'0 0 0 transparent'}],{duration:360*speed});
        }
      }
      if(strike.effect==='block'){
        fx.ward(at);defender.say('무효화','ward');
        if(edition==='ps2')fx.ring(at.x,at.y,at.w*.75,'#a0eaff',{life:.40*speed,width:3,from:.64});
      }
      else if(strike.effect==='reflect'){fx.reflect(at,source);defender.say('반사','ward');}
      else if(strike.effect==='heal'){fx.mend(at);defender.say('흡수','mend');}
      else if(strike.effect==='miss')attacker.say('빗나감','miss');
      else fx.strike(kind,at,direction,{palette:choreo.palette,secondaryFx:choreo.secondaryFx});
      if(!stopped||edition==='ps1'&&strike.effect==='reflect'||edition==='revolt'&&strike.scroll&&strike.effect!=='miss'){
        fx.editionImpact(edition,source,at,direction,strike);
      }
      if(choreo){
        if(beat.animation?.playState==='running'&&strike.effect!=='miss'){
          beat.animation.pause();
          later(Math.min(160,(choreo.hitStopMs??choreo.motion.hitStopMs)+(beat.kills.some(Boolean)?35:0))*speed,()=>beat.animation.play());
        }
        motion.cues(fx,attacker,choreo,'on_hit',strike,later,speed);
        motion.cues(fx,defender,styles[1-strike.side],'on_defend',strike,later,speed);
        if(!stopped)for(const [n,delay] of choreo.hitRhythmMs.entries())if(delay>0)later(delay*speed,()=>{
          const target=fx.spot(defender.face);
          fx.star(target.x+(n%2-.5)*target.w*.42,target.y+(n-1)*9,target.w*.27,choreo.palette||motion.palette(kind,choreo.signature),{rays:7,life:.20});
          playEffect(choreo.sound.impact||'hit');
        });
      }
      if(strike.effect!=='miss')motion.applyCameraBeat(stage,field,choreo.camera,direction,speed,strike.critical);
      const finisherMs=beat.kills.some((kill,i)=>kill&&b.finalHP[i]===0)?motion.slowFinisher(stage,fx,speed,later,decisiveBattle(b)?{...theme?.finisherSlowMo,enabled:true,durationMs:(theme?.finisherSlowMo?.durationMs??motion.systems.cameraRig.finisherSlowMo.durationMs)+420,radialSpeedlines:true}:theme?.finisherSlowMo):0;
      if(finisherMs)stage.classList.toggle('decisive',decisiveBattle(b));
      if(strike.critical){
        fx.critical(at,embodiment,direction);
        if(embodiment)ps2CriticalBadge(stage,at,speed);
        attacker.say('강타!','critical');
      }
      if(fatal)attacker.say('즉사','fatal');
      if(strike.notes.some(note=>note.includes('관통')))attacker.say('관통','pierce');
      // Why a strike did not go as its card says: the defender's nullify was got past, or the effect found nothing.
      if(strike.notes.includes('무효화 할 수 없었다'))fighters[1-strike.side].say('무효화 할 수 없었다','verdict');
      if(strike.notes.includes('효과가 없었다'))attacker.say('효과가 없었다','verdict');
      fighters.forEach((f,i)=>{
        const lost=before[i]-strike.hp[i],target=i===1-strike.side;
        if(lost>0){
          const dies=beat.kills[i],mass={light:-.14,medium:0,heavy:.18}[choreo?.weight]||0;
          const weight=Math.max(.15,Math.min(2,lost/30)+mass)+(strike.critical?.5:0)+(dies?.4:0),heavy=weight>=1||dies,spot=fx.spot(f.face);
          f.setHP(strike.hp[i],(dies?240:420)*speed);
          const push=target?direction:-direction;
          f.face.animate([{transform:'none'},{transform:'translate('+push*(6+weight*5)+'%,'+-weight*2+'%) rotate('+push*(3+weight*3)+'deg)',offset:.22},
            {transform:'translate('+push*-3+'%,0) rotate('+push*-2+'deg)',offset:.55},{transform:'none'}],{duration:(360+weight*90)*speed,easing:'ease-out'});
          fx.impact(spot,target&&!stopped?kind:'reflect',weight);
          flair?.impact(stage,spot,{heavy,critical:!!strike.critical&&target,direction:push,color:(choreo.palette||motion.palette(kind,choreo.signature))[1]},speed);
          if(strike.critical&&target)flash();
          number(f,'−'+lost,(heavy?'heavy ':'')+(strike.critical&&target?'critical':''));
          if(!dies){f.scar.classList.add('shown');battleScar(f.scar,target&&!stopped?kind:'crush',Math.min(1,weight));}
        }else if(lost<0){number(f,'+'+-lost,'heal');fx.mend(fx.spot(f.face));f.setHP(strike.hp[i],420*speed);}
        if(edition==='ps2'&&beat.kills[i]&&b.finalHP[i]>0){
          f.face.classList.add('defeated');
          fx.shatter(fx.spot(f.face),CepterBattleFx.palettes.ash);
          playEffect('shatter');
          f.say('격파','fallen');
        }
        if(beat.kills[i]&&(!choreo||b.finalHP[i]===0)){
          // The stage holds its breath on the blow that ends the fight.
          const ending=target&&!stopped?choreo.ending||'shatter':strike.notes.some(note=>note.includes('독'))?'ripple':'shatter';
          stage.classList.add('finisher');
          const focus=el('i',null,'duel-focus');stage.append(focus);
          later(finisherMs*speed,()=>{
            stage.classList.remove('finisher');focus.remove();
            const spot=fx.spot(f.face),palettes=CepterBattleFx.palettes;
            f.face.animate(motion.frames({keyframes:phases.defeat_or_retreat.ps2TumbleKeyframes},{away:i?1:-1}),{duration:phases.defeat_or_retreat.durationMs*speed,easing:'ease-in'});
            battleDestroy(f,ending,i?1:-1,speed);
            if(target)flair?.finisher(stage,spot,C.cards[strikeForm].element,speed);
            if(edition==='ps1')fx.particles(spot.x,spot.y,{count:24,shape:'shard',colors:['#fff','#8cfbff','#b797ff'],gravity:540,speed:[90,340],size:[3,8]});
            fx.shatter(spot,ending==='burn'?palettes.ember:ending==='void'?palettes.death:ending==='fade'?palettes.magic:palettes.ash);
            playEffect('shatter');shake(7,420);flash();
            f.say('격파','fallen');
          });
        }
      });
      updateClash();
    });
  });
  if(motion&&record)later(plan.endEffects,()=>{
    const notes=b.lines.slice(record.endLines,-1);
    if(notes.length)status.textContent=notes.join(' · ');
    fighters.forEach((fighter,i)=>{
      const name=C.cards[initialIds[i]].name, gear=C.cards[items[i]]?.name;
      const personal=notes.filter(note=>note.startsWith(name)||gear&&note.startsWith(gear)||note.startsWith('재생')&&b.finalHP[i]>(b.strikes.at(-1)?.hp[i]??b.startHP[i]));
      const event={notes:personal};
      if(edition==='ps2'){
        const event=personal.find(note=>/강제 이동|전투 후 약화|자괴|자폭|동반 파괴|장비 탈취|장비 파괴/.test(note));
        if(event)fighter.say(event.split(' · ').at(-1),'verdict');
      }
      motion.cues(fx,fighter,styles[i],'battle_end',event,later,speed);
      motion.cues(fx,fighter,styles[i],'on_death',event,later,speed);
      const prior=b.strikes.at(-1)?.hp[i]??b.startHP[i];
      if(prior===0&&b.finalHP[i]>0){
        fighter.show(b.settled?.forms?.[i]??b.finalForms?.[i]);
        fighter.face.classList.remove('defeated');
        fighter.setHP(b.finalHP[i],340*speed);
        fx.mend(fx.spot(fighter.face));
        fighter.say('부활','mend');
        playEffect('revive');
      }
      if(prior>0&&b.finalHP[i]===0){
        const at=fx.spot(fighter.face);
        battleDestroy(fighter,personal.some(note=>/자괴|자폭|폭발/.test(note))?'burn':'shatter',i?1:-1,speed);
        fx.shatter(at,CepterBattleFx.palettes.ash);
      }
    });
  });
  if(plan.hasRetreat)later(plan.retreat,()=>{
    const f=fighters[0];
    f.say(edition==='ps2'?(b.from==null?'손패로 복귀':'출발 영지로 복귀'):'후퇴','stat');
    const retreat=f.face.animate(phases.defeat_or_retreat.retreatKeyframes,{duration:phases.defeat_or_retreat.durationMs*speed,easing:'ease-in',fill:'forwards'});
    retreat.onfinish=()=>{f.face.classList.add('retreated');retreat.cancel();};
  });
  later(plan.end,finish);
}
// The battle's pictures are fetched when a match opens (see enter), not with the page.
