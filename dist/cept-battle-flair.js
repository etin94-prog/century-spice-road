// Flourishes laid over the battle stage. None of them decides anything or changes a beat: the land drifts and
// light moves across it, lines streak past a rush, a ring and a cut of light mark where a blow lands, a band
// cuts in for a critical or finishing blow, and rays turn behind the victor.
// Pictures listed under CepterBattleArt.flair take the place of the drawn ones (see cept-battle-art.js).
const CepterBattleFlair=(()=>{
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art=()=>typeof CepterBattleArt==='undefined'?null:CepterBattleArt.flair||null;
  const node=(tag,name)=>{const n=document.createElement(tag);n.className=name;n.setAttribute('aria-hidden','true');return n;};
  const gone=(n,animation)=>{animation.onfinish=animation.oncancel=()=>n.remove();return animation;};
  // The widest flourishes are painted small and stretched. Left to CSS, the lines of a rush alone would be a layer of
  // nearly three screens, drawn anew at every blow: on a large TV that costs the graphics chip the blow itself.
  function canvas(width,height,paint){
    const c=document.createElement('canvas');c.className='flair-paint';c.width=Math.max(1,Math.round(width));c.height=Math.max(1,Math.round(height));
    const ctx=c.getContext('2d');if(ctx)paint(ctx,c.width,c.height);
    return c;
  }
  // A colour as red, green and blue, moved towards white by a share.
  function rgb(ctx,color,white=0){
    ctx.fillStyle='#fff';ctx.fillStyle=color;
    const parsed=ctx.fillStyle,parts=parsed[0]==='#'?[1,3,5].map(i=>parseInt(parsed.slice(i,i+2),16)):(parsed.match(/[\d.]+/g)||[255,255,255]).slice(0,3).map(Number);
    return parts.map(v=>Math.round(v+(255-v)*white)).join();
  }
  const beam=tint=>canvas(64,1,(ctx,w,h)=>{
    const c=rgb(ctx,tint),light=ctx.createLinearGradient(0,0,w,0);
    for(const [at,alpha] of [[0,0],[.45,.42],[.62,.2],[1,0]])light.addColorStop(at,'rgba('+c+','+alpha+')');
    ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  });
  // Lines along the rush, broken into lengths and left out around the middle, where the cards are.
  const streaks=(tint,width,height)=>canvas(width,height,(ctx,w,h)=>{
    const near=rgb(ctx,tint,.55),far=rgb(ctx,tint,.2);
    for(let y=0;y<h;y+=83)for(const [at,thick,c] of [[13,1.5,'rgb('+near+')'],[31,1,'#ffffffb0'],[57,2,'rgb('+far+')']]){ctx.fillStyle=c;ctx.fillRect(0,y+at,w,thick);}
    for(let x=0;x<w;x+=400){ctx.clearRect(x+110,0,60,h);ctx.clearRect(x+330,0,70,h);}
    ctx.globalCompositeOperation='destination-in';ctx.setTransform(w*.5,0,0,h*.46,w/2,h/2);
    const hole=ctx.createRadialGradient(0,0,0,0,0,1);hole.addColorStop(.22,'transparent');hole.addColorStop(.7,'#000');
    ctx.fillStyle=hole;ctx.fillRect(-2,-2,4,4);
  });
  const tints={0:'#ffb36b',1:'#8fd8ff',2:'#c9f08a',3:'#e6d2ff'};
  // A sheet of frames played once at a point: {src, frames, cols, fps, scale}.
  function sheet(stage,spec,x,y,size,speed=1){
    const cols=spec.cols||spec.frames,rows=Math.ceil(spec.frames/cols),box=node('i','flair-sheet'),side=size*(spec.scale||1);
    Object.assign(box.style,{left:x+'px',top:y+'px',width:side+'px',height:side+'px',backgroundImage:'url("'+spec.src+'")',backgroundSize:cols*100+'% '+rows*100+'%'});
    if(spec.blend)box.style.mixBlendMode=spec.blend==='lighter'?'screen':spec.blend;
    stage.append(box);
    const frames=Array.from({length:spec.frames},(_,i)=>({backgroundPosition:(cols>1?i%cols/(cols-1)*100:0)+'% '+(rows>1?Math.floor(i/cols)/(rows-1)*100:0)+'%'}));
    return gone(box,box.animate(frames,{duration:spec.frames/(spec.fps||20)*1000*speed,easing:'steps('+spec.frames+',jump-none)'}));
  }
  // The land behind the fight drifts slowly, and bands of light cross it.
  function mount(stage,terrain){
    if(calm()||stage.querySelector('.flair-land'))return;
    const backdrop=stage.querySelector('.duel-backdrop');
    stage.classList.add('flair');
    stage.style.setProperty('--flair-tint',tints[terrain]||'#f3e2b8');
    if(backdrop?.style.backgroundImage){
      const land=node('div','flair-land'),picture=node('i','');
      picture.style.backgroundImage=backdrop.style.backgroundImage;
      if(backdrop.style.filter)land.style.filter=backdrop.style.filter;
      land.append(picture);backdrop.after(land);
    }
    const light=node('div','flair-light');for(let i=0;i<3;i++){const band=node('i','');band.append(beam(tints[terrain]||'#f3e2b8'));light.append(band);}
    (stage.querySelector('.flair-land')||backdrop)?.after(light);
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
  // Lines streak along the way a card rushes.
  function rush(stage,from,to,color,speed=1){
    if(calm())return;
    const lines=node('i','flair-speed'),angle=Math.atan2(to.y-from.y,to.x-from.x);
    const size=Math.min(1,1400/(stage.clientWidth*1.7||1400));
    lines.append(streaks(color||'#fff',stage.clientWidth*1.7*size,stage.clientHeight*1.7*size));lines.style.rotate=angle+'rad';
    stage.append(lines);
    gone(lines,lines.animate([{transform:'translateX(12%)',opacity:0},{opacity:.95,offset:.2},{opacity:.8,offset:.7},{transform:'translateX(-12%)',opacity:0}],{duration:380*speed,easing:'linear'}));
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
    gone(band,band.animate([{clipPath:'polygon(0 50%,100% 46%,100% 46%,0 50%)'},{clipPath:'polygon(0 10%,100% 0,100% 90%,0 100%)',offset:.14},{clipPath:'polygon(0 10%,100% 0,100% 90%,0 100%)',offset:.82},{clipPath:'polygon(0 54%,100% 50%,100% 50%,0 54%)'}],{duration:ms,easing:ease}));
    return ms;
  }
  // Rays turn behind the card that won, and it stands in its cepter's colour.
  function victory(stage,face,color){
    if(calm()||face.querySelector('.flair-victory'))return;
    const rays=node('i','flair-victory');rays.style.setProperty('--tint',color||'#ffd98a');
    face.prepend(rays);
    rays.animate([{opacity:0,scale:.4},{opacity:1,scale:1}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'});
    const burst=art()?.sheets?.victory;
    if(burst){const box=face.getBoundingClientRect(),root=stage.getBoundingClientRect();sheet(stage,burst,box.left-root.left+box.width/2,box.top-root.top+box.height/2,box.width*2.2);}
  }
  // The blow that ends the fight takes the shape of the striking card's element, where there is a picture for it.
  function finisher(stage,at,element,speed=1){
    const spec=art()?.sheets?.['finish'+element];
    if(calm()||!spec)return false;
    sheet(stage,spec,at.x,at.y-at.h*.1,at.w*2.4,speed);return true;
  }
  return {mount,land,rush,impact,cutIn,victory,finisher,sheet};
})();
