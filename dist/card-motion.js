'use strict';

// Shared card motion keeps the real cards in the layout and only animates their presentation.
const cardMotion=(()=>{
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rotated=()=>document.documentElement.classList.contains('card-landscape')&&matchMedia('(orientation: portrait)').matches;
  function cue(name,options){
    if(typeof cardAudio!=='undefined')cardAudio.cue(name,options);
    else if(typeof actionSound==='function')actionSound(name,options);
  }
  const center=box=>[box.left+box.width/2,box.top+box.height/2];
  const ease='cubic-bezier(.18,.72,.28,1)';
  // The shared game speed (game-speed.js) stretches every motion; delays passed in are already real ms.
  const k=()=>typeof GameSpeed!=='undefined'?GameSpeed.factor:1;
  // A shared TV screen deals large cards across a wide table: it asks for a longer, evener flight, and for a moment
  // (lead, real ms) in which the browser draws the cards before the first one moves.
  // mix (ms) turns the short shake of a pile into a riffle of its own cards.
  let pace={lead:0,step:50,many:26,flight:250,ease,show:.27,mix:0};
  const tune=next=>{pace={...pace,...next};};

  function deal(nodes,{from,delay=0,gain=.85,sound=true}={}){
    const cards=[...nodes].filter(node=>node.getClientRects().length);
    const origin=from?.getBoundingClientRect();
    const quiet=reduce(),step=(cards.length>10?pace.many:pace.step)*k(),duration=pace.flight*k(),wide=rotated();
    if(!quiet)delay+=pace.lead;
    // Every place is read before the first card moves: reading and moving in turns lays the page out for each card.
    const boxes=quiet?[]:cards.map(node=>center(node.getBoundingClientRect()));
    for(const [i,node] of cards.entries()){
      const start=quiet?0:delay+i*step;
      if(sound&&i<10)cue('deal',{delay:(quiet?i*35:start+duration*.72)/1000,gain:gain*Math.pow(.96,i)});
      node.classList.remove('dealIn','tableLanding');
      if(quiet||!node.animate)continue;
      const [x,y]=boxes[i];
      const [sx,sy]=origin?.width?center(origin):[x+24,y-27];
      const dx=sx-x,dy=sy-y;
      node.animate([
        {translate:(wide?dy:dx)+'px '+(wide?-dx:dy)+'px',rotate:'-6deg',opacity:pace.lead?.01:0},
        {opacity:1,offset:pace.show},
        {translate:'0 0',rotate:'0deg',opacity:1},
      ],{duration,delay:start,fill:'backwards',easing:pace.ease});
    }
    return quiet||!cards.length?0:delay+(cards.length-1)*step+duration;
  }

  function shuffle(anchor,delay=0){
    const quiet=reduce(),length=360*k();
    // On the short Second deals the shuffle and both card impacts overlap.
    const quickDeal=document.documentElement.dataset.shelf==='second'&&document.querySelector('#surface.cards');
    cue('riffle',{delay:quiet?0:delay/1000,gain:quickDeal?.59:.88});
    if(quiet||!Element.prototype.animate)return 0;
    if(!anchor?.getClientRects().length)return shuffleStack(delay);
    const cards=anchor.querySelectorAll('.card');
    delay+=pace.lead;
    const back=pace.mix&&(anchor.matches('.card')?anchor:cards[0]);
    if(back)return pace.lead+riffle(anchor,back,delay);
    anchor.animate([
      {transform:'translateX(0) rotate(0)'},
      {transform:'translateX(-12px) rotate(-9deg)',offset:.28},
      {transform:'translateX(10px) rotate(7deg)',offset:.62},
      {transform:'translateX(0) rotate(0)'},
    ],{duration:length,delay,easing:ease});
    for(const card of cards)card.animate([
      {translate:'0 0',rotate:'0deg'},
      {translate:'20px -9px',rotate:'12deg',offset:.42},
      {translate:'0 0',rotate:'0deg'},
    ],{duration:length,delay,easing:ease});
    return pace.lead+length;
  }

  // Two packets part, then fall together card by card. Copies of the pile's own back move over it, each on a layer of its
  // own and by transform alone; they start and end exactly on the pile, so nothing jumps.
  function riffle(anchor,back,delay){
    const length=pace.mix*k(),n=10,width=back.offsetWidth,height=back.offsetHeight,[x,y]=center(back.getBoundingClientRect());
    const lean=[...new Set([anchor,back])].reduce((sum,node)=>sum+(parseFloat(getComputedStyle(node).rotate)||0),rotated()?90:0);
    const pack=document.createElement('div');
    pack.setAttribute('aria-hidden','true');
    pack.className='rifflePack';
    Object.assign(pack.style,{position:'fixed',left:x-width/2+'px',top:y-height/2+'px',width:width+'px',height:height+'px',
      rotate:lean+'deg',zIndex:'20',pointerEvents:'none'});
    const at=(side,lift,turn)=>'translate('+side*width+'px,'+lift*height+'px) rotate('+turn+'deg)';
    const moves=[];
    for(let i=0;i<n;i++){
      const copy=back.cloneNode(true),side=i%2?1:-1,fall=.34+i*.045;
      copy.classList.remove('dealIn','tableLanding','tt-tilt');
      copy.removeAttribute('role');copy.removeAttribute('aria-label');
      Object.assign(copy.style,{position:'absolute',inset:'0',margin:'0',width:width+'px',height:height+'px',rotate:'none',
        translate:'none',willChange:'transform'});
      copy.style.setProperty('--card',width+'px');
      pack.append(copy);
      const open=at(side*.62,-.02*(i>>1),side*7),lifted=at(side*.5,-.16,side*3);
      moves.push([copy,[
        {transform:at(0,0,0),easing:'cubic-bezier(.45,.05,.35,1)'},
        {transform:open,offset:.26,easing:'linear'},
        {transform:open,offset:fall,easing:'cubic-bezier(.4,0,.7,.6)'},
        {transform:lifted,offset:fall+.07,easing:'cubic-bezier(.3,.4,.35,1)'},
        {transform:at(0,0,0),offset:fall+.21},
        {transform:at(0,0,0)},
      ]]);
    }
    (document.fullscreenElement||document.body).append(pack);
    for(const [copy,frames] of moves)copy.animate(frames,{duration:length,delay,fill:'both'});
    setTimeout(()=>pack.remove(),delay+length+30);
    return length;
  }

  function shuffleStack(delay){
    const stack=document.createElement('span');
    stack.setAttribute('aria-hidden','true');
    Object.assign(stack.style,{position:'fixed',left:'50%',top:'28%',zIndex:'14',pointerEvents:'none',
      width:'36px',height:'48px',transform:'translate(-50%,-50%)'});
    for(let i=0;i<3;i++){
      const back=document.createElement('i');
      Object.assign(back.style,{position:'absolute',inset:'0',border:'2px solid #d7b581',borderRadius:'5px',
        background:'repeating-linear-gradient(45deg,#ffffff18 0 1px,transparent 1px 4px),linear-gradient(#664235,#2d191b)',
        boxShadow:'0 3px 5px #0006'});
      stack.append(back);
    }
    (document.fullscreenElement||document.body).append(stack);
    const duration=360*k();
    [...stack.children].forEach((back,i)=>back.animate([
      {opacity:0,transform:'translateX(0) rotate(0)'},
      {opacity:1,transform:'translateX('+((i-1)*22)+'px) rotate('+((i-1)*17)+'deg)',offset:.37},
      {opacity:1,transform:'translateX('+((1-i)*8)+'px) rotate('+((1-i)*5)+'deg)',offset:.76},
      {opacity:0,transform:'translateX(0) rotate(0)'},
    ],{duration,delay,fill:'both',easing:ease}).finished.then(()=>back.remove(),()=>back.remove()));
    setTimeout(()=>stack.remove(),delay+duration+50);
    return duration;
  }

  function capture(nodes){
    if(reduce())return [];
    return [...nodes].filter(node=>node.getClientRects().length).slice(0,12).map(node=>({
      copy:node.cloneNode(true),box:node.getBoundingClientRect(),width:node.offsetWidth,height:node.offsetHeight,
    }));
  }

  function collect(cards,target,fallback){
    if(!cards.length||reduce())return 0;
    const destination=(target&&!target.hidden?target:fallback)?.getBoundingClientRect();
    if(!destination?.width)return 0;
    const [x,y]=center(destination),wide=rotated(),f=k();
    cue('slide',{gain:.68,count:2});
    cards.forEach(({copy,box,width,height},i)=>{
      const [sx,sy]=center(box);
      copy.classList.remove('dealIn','tableLanding','tt-tilt');
      copy.removeAttribute('role');copy.removeAttribute('aria-label');copy.setAttribute('aria-hidden','true');
      Object.assign(copy.style,{position:'fixed',left:(sx-width/2)+'px',top:(sy-height/2)+'px',width:width+'px',
        height:height+'px',margin:'0',pointerEvents:'none',zIndex:'20',transformOrigin:'center',rotate:wide?'90deg':'0deg'});
      (document.fullscreenElement||document.body).append(copy);
      const flight=copy.animate([
        {transform:'translate(0,0) scale(1)',opacity:1},
        {transform:'translate('+(x-sx)+'px,'+(y-sy)+'px) scale(.45)',opacity:.85,offset:.85},
        {transform:'translate('+(x-sx)+'px,'+(y-sy)+'px) scale(.42)',opacity:0},
      ],{duration:270*f,delay:pace.lead+i*19*f,fill:'backwards',easing:ease});
      flight.finished.then(()=>copy.remove(),()=>copy.remove());
    });
    return pace.lead+(270+(cards.length-1)*19)*f;
  }
  function reveal(node){
    if(!reduce())node?.animate?.([{scale:'.05 1',filter:'brightness(.65)'},{scale:'1 1',filter:'brightness(1)'}],
      {duration:190*k(),easing:ease});
  }

  return {tune,deal,shuffle,capture,collect,reveal};
})();
