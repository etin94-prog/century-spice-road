// Flourishes laid over the battle stage. None of them decides anything or changes a beat: a ring and a cut of light
// mark where a blow lands, a band cuts in for a critical or finishing blow, and rays stand behind the victor.
// The land itself stands still. A picture that drifts under moving light redraws the whole screen at every frame,
// which stutters on a weak graphics chip and, sent to a television over the air, shows as flicker.
// Pictures listed under CepterBattleArt.flair take the place of the drawn ones (see cept-battle-art.js).
const CepterBattleFlair=(()=>{
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art=()=>typeof CepterBattleArt==='undefined'?null:CepterBattleArt.flair||null;
  const node=(tag,name)=>{const n=document.createElement(tag);n.className=name;n.setAttribute('aria-hidden','true');return n;};
  const gone=(n,animation)=>{animation.onfinish=animation.oncancel=()=>n.remove();return animation;};
  // A sheet of frames played once at a point: {src, frames, cols, fps, scale}.
  function sheet(stage,spec,x,y,size,speed=1){
    const cols=spec.cols||spec.frames,rows=Math.ceil(spec.frames/cols),box=node('i','flair-sheet'),side=size*(spec.scale||1);
    Object.assign(box.style,{left:x+'px',top:y+'px',width:side+'px',height:side+'px',backgroundImage:'url("'+spec.src+'")',backgroundSize:cols*100+'% '+rows*100+'%'});
    if(spec.blend)box.style.mixBlendMode=spec.blend==='lighter'?'screen':spec.blend;
    stage.append(box);
    const frames=Array.from({length:spec.frames},(_,i)=>({backgroundPosition:(cols>1?i%cols/(cols-1)*100:0)+'% '+(rows>1?Math.floor(i/cols)/(rows-1)*100:0)+'%'}));
    return gone(box,box.animate(frames,{duration:spec.frames/(spec.fps||20)*1000*speed,easing:'steps('+spec.frames+',jump-none)'}));
  }
  // Marks the stage, and sets the nearest scenery before the cards where there is a picture for it.
  function mount(stage,terrain){
    if(calm()||stage.classList.contains('flair'))return;
    stage.classList.add('flair');
    const front=art()?.fronts?.[terrain];
    if(front){const near=node('div','flair-front');near.style.backgroundImage='url("'+front+'")';stage.append(near);}
  }
  // A card that lands raises a ring of dust at its foot.
  function land(stage,at,color){
    if(calm())return;
    const dust=art()?.sheets?.dust;
    if(dust){sheet(stage,dust,at.x,at.y+at.h*.46,at.w*1.5);return;}
    const ring=node('i','flair-ring ground');
    Object.assign(ring.style,{left:at.x+'px',top:at.y+at.h*.48+'px',width:at.w*1.5+'px',height:at.w*1.5+'px'});ring.style.setProperty('--tint',color||'#f3e2b8');
    stage.append(ring);
    gone(ring,ring.animate([{transform:'translate(-50%,-50%) scale(.2,.07)',opacity:.95},{transform:'translate(-50%,-50%) scale(1,.3)',opacity:0}],{duration:520,easing:'cubic-bezier(.1,.7,.3,1)'}));
  }
  // Where a blow lands: a ring that widens and a cut of light across the card. A heavy blow rings twice.
  function impact(stage,at,{heavy=false,critical=false,direction=1,color='#fff'}={},speed=1){
    if(calm())return;
    const shock=art()?.sheets?.shock;
    const ring=delay=>{
      const r=node('i','flair-ring'+(heavy?' heavy':'')),size=at.w*(heavy?1.9:1.35);
      Object.assign(r.style,{left:at.x+'px',top:at.y+'px',width:size+'px',height:size+'px'});r.style.setProperty('--tint',color);
      stage.append(r);
      gone(r,r.animate([{transform:'translate(-50%,-50%) scale(.12)',opacity:1},{transform:'translate(-50%,-50%) scale(1)',opacity:0}],
        {duration:(heavy?540:400)*speed,delay,easing:'cubic-bezier(.1,.7,.3,1)',fill:'backwards'}));
    };
    if(shock)sheet(stage,shock,at.x,at.y,at.w*(heavy?2.2:1.6),speed);else{ring(0);if(heavy)ring(110*speed);}
    const cut=node('i','flair-cut'+(critical?' critical':'')),turn=direction*(critical?-32:-20),place='translate(-50%,-50%) rotate('+turn+'deg) ';
    Object.assign(cut.style,{left:at.x+'px',top:at.y+'px',width:at.w*(heavy?2.5:1.8)+'px'});cut.style.setProperty('--tint',color);
    stage.append(cut);
    gone(cut,cut.animate([{transform:place+'scale(0,1)',opacity:1},{transform:place+'scale(1,1)',opacity:1,offset:.36},{transform:place+'scale(1.12,.15)',opacity:0}],
      {duration:(heavy?320:240)*speed,easing:'ease-out'}));
  }
  // A band cuts across the stage with the striking card's picture and what the blow is called.
  function cutIn(stage,{src,name,label,right=false,color='#ffd98a',finish=false},speed=1){
    if(calm()||stage.querySelector('.flair-cutin'))return 0;
    const band=node('div','flair-cutin'+(right?' right':'')+(finish?' finish':'')),lines=node('i','flair-cutin-lines'),text=node('span','flair-cutin-text');
    band.style.setProperty('--tint',color);
    const frame=art()?.cutin;if(frame)band.style.setProperty('--band-art','url("'+frame+'")');
    const title=document.createElement('b'),who=document.createElement('small');title.textContent=label;who.textContent=name||'';text.append(title,who);
    band.append(lines);
    const way=right?1:-1,ms=(finish?560:720)*speed,ease='cubic-bezier(.16,.84,.3,1)';
    if(src&&!finish){
      const face=node('i','flair-cutin-face');face.style.backgroundImage='url("'+src+'")';band.append(face);
      face.animate([{transform:'translateX('+way*60+'%) scale(1.25)',opacity:0},{transform:'translateX(0) scale(1.08)',opacity:1,offset:.22},{transform:'translateX('+-way*5+'%) scale(1.02)',opacity:1,offset:.8},{transform:'translateX('+-way*30+'%) scale(1)',opacity:0}],{duration:ms,easing:ease});
    }
    band.append(text);stage.append(band);
    text.animate([{transform:'translateX('+-way*50+'%) skewX(-12deg)',opacity:0},{transform:'translateX(0) skewX(-12deg)',opacity:1,offset:.24},{transform:'translateX('+way*4+'%) skewX(-12deg)',opacity:1,offset:.8},{transform:'translateX('+way*30+'%) skewX(-12deg)',opacity:0}],{duration:ms,easing:ease});
    lines.animate([{transform:'translateX(0)'},{transform:'translateX('+way*-30+'%)'}],{duration:ms,easing:'linear'});
    gone(band,band.animate([{transform:'scaleY(0)',opacity:1},{transform:'none',opacity:1,offset:.14},{transform:'none',opacity:1,offset:.82},{transform:'scaleY(0)',opacity:1}],{duration:ms,easing:ease}));
    return ms;
  }
  // Rays turn behind the card that won, and it stands in its cepter's colour.
  function victory(stage,face,color){
    if(calm()||face.querySelector('.flair-victory'))return;
    const rays=node('i','flair-victory');rays.style.setProperty('--tint',color||'#ffd98a');
    face.prepend(rays);
    rays.animate([{opacity:0},{opacity:1}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'});
    const burst=art()?.sheets?.victory;
    if(burst){const box=face.getBoundingClientRect(),root=stage.getBoundingClientRect();sheet(stage,burst,box.left-root.left+box.width/2,box.top-root.top+box.height/2,box.width*2.2);}
  }
  // The blow that ends the fight takes the shape of the striking card's element, where there is a picture for it.
  function finisher(stage,at,element,speed=1){
    const spec=art()?.sheets?.['finish'+element];
    if(calm()||!spec)return false;
    sheet(stage,spec,at.x,at.y-at.h*.1,at.w*2.4,speed);return true;
  }
  return {mount,land,impact,cutIn,victory,finisher,sheet};
})();
