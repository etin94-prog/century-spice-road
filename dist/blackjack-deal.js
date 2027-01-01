'use strict';
// How a blackjack card leaves the shoe, slides over the felt and comes to rest. The ordinary page (blackjack-view.js)
// and the shared TV screen (card-tv-table.mjs) deal with the same hand.
//  - One card after the other: the next leaves when the one before is not quite half way.
//  - Two faint shades follow a flying card. On a large screen it covers a hand's width between two frames, and without
//    them the eye sees separate pictures instead of a glide.
//  - Nothing starts before the browser has drawn the cards. Motion and sound then share one starting moment, so the
//    slide is heard while the card slides and the tap exactly when it stops.
//  - A card comes out from under the shoe and passes over every other seat, never beneath one.
//  - Totals and results wait for the card that decides them.
const blackjackDeal=(()=>{
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rotated=()=>document.documentElement.classList.contains('card-landscape')&&matchMedia('(orientation: portrait)').matches;
  const k=()=>typeof GameSpeed!=='undefined'?GameSpeed.factor:1;
  const center=box=>[box.left+box.width/2,box.top+box.height/2];
  // flight, step: ms at speed 1. lead: real ms for drawing the cards before the first one moves.
  // Even at the quickest game speed a card is seen to travel (LEAST, real ms), or it would just pop up at its seat.
  let pace={flight:300,step:130,lead:70,mix:1150};
  const LEAST=420;
  const tune=next=>{pace={...pace,...next};};
  // Pulled out, a long glide, and a stop that is a stop: the card still moves a little when it meets its place.
  const glide='cubic-bezier(.3,.42,.6,.93)';
  // A frame is seen about one refresh after its time on the page's clock.
  const SCREEN=16,SLIDE=.4,RIFFLE=.45;
  if(typeof cardAudio!=='undefined'){
    const noise=(cut,dur,gain,more)=>({src:'noise',cut,dur,gain,...more});
    // Card on felt: a soft rush that fades as the card slows down.
    cardAudio.define('cardSlide',{gain:1.5,layers:[noise(2700,SLIDE,.075,{cutTo:1250,a:.045,q:.7,rand:1.5}),noise(5200,SLIDE*.6,.022,{a:.03,q:.6})]});
    // ... and its edge and face meeting the table.
    cardAudio.define('cardRest',{gain:1.25,layers:[noise(3600,.009,.2,{q:.7,rand:2}),noise(1300,.038,.34,{filter:'lowpass',cutTo:520}),{f:205,to:135,dur:.05,gain:.17}]});
  }
    // Two packets falling together, card by card, and the pack knocked square.
  if(typeof cardAudio!=='undefined')cardAudio.define('cardRiffle',{gain:2,layers:[{src:'noise',cut:3000,dur:.012,gain:.13,q:1.1,rep:20,gap:RIFFLE/20,gapRand:.25,rand:3},{src:'noise',cut:1500,dur:RIFFLE,gain:.025,a:.08,q:.6}]});
  const cue=(name,options)=>{if(typeof cardAudio!=='undefined')cardAudio.cue(name,options);};

  // Two drawn frames and the lead. A hidden page draws nothing, so a clock stands by.
  const drawn=lead=>new Promise(ok=>{
    const late=setTimeout(ok,lead+450);
    requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>requestAnimationFrame(()=>{clearTimeout(late);ok();}),lead)));
  });

  // nodes: the cards in dealing order, already in their places. hold(i): elements to show only when card i lies still.
  // after: a promise to wait for (the shuffle); the cards stay out of sight until then.
  // Returns {ms, begun, done}: ms runs from the moment begun resolves with (performance time); done: the last card rests.
  function deal(nodes,{from,delay=0,gain=1,hold,after}={}){
    const cards=[...nodes].filter(node=>node.getClientRects().length);
    for(const node of cards)node.classList.remove('dealIn','tableLanding');
    if(!cards.length)return {ms:0,begun:Promise.resolve(performance.now()),done:Promise.resolve()};
    const box=from?.getBoundingClientRect(),f=k(),flight=Math.max(LEAST,pace.flight*f),step=Math.max(LEAST*.42,pace.step*f);
    // Less motion is asked for: the cards still come from the shoe, straight and plain. Where a card comes from is the game.
    const calm=reduce();
    if(!cards[0].animate||!box?.width){
      const now=performance.now();
      cards.forEach((_,i)=>cue('cardRest',{at:now+30+i*70,gain}));
      return {ms:0,begun:Promise.resolve(now),done:Promise.resolve()};
    }
    // Everything is read before anything is written: one layout for the whole deal.
    const wide=rotated(),[fx,fy]=center(box),pile=(from.querySelector('.card')||from).offsetWidth;
    // Asked before any shade joins the rows, so "the last card of a hand" still is one.
    const waits=cards.map((_,i)=>hold?.(i)||[]);
    const places=cards.map(node=>{
      const [x,y]=center(node.getBoundingClientRect()),style=getComputedStyle(node),seat=node.closest('.tvSeat')||node.closest('.hand');
      return {node,seat,dx:fx-x,dy:fy-y,size:Math.min(1,pile/node.offsetWidth),translate:style.translate,rotate:style.rotate,left:node.offsetLeft,top:node.offsetTop,width:node.offsetWidth,height:node.offsetHeight};
    });
    // A seat's panel would cover a card on its way to the next one: the farther from the shoe, the higher.
    const seats=new Map();
    for(const p of places)if(p.seat)seats.set(p.seat,Math.max(seats.get(p.seat)||0,Math.hypot(p.dx,p.dy)));
    for(const other of document.querySelectorAll('.tvSeat,.players .hand'))if(!seats.has(other)&&!other.parentElement.closest('.tvSeat'))seats.set(other,0);
    const raised=[...seats].sort((a,b)=>a[1]-b[1]).map(([seat])=>seat),shoe=from.closest('#shoe');
    raised.forEach((seat,i)=>{seat.style.zIndex=i+1;});
    if(shoe)shoe.style.zIndex=raised.length+2;
    document.body.dataset.dealing='';
    const token=deal.now={},motions=[],ghosts=[],held=new Set(),still=Number.parseFloat;
    places.forEach(({node,dx,dy,size,translate,rotate,left,top,width,height},i)=>{
      const start=delay+i*step,[tx=0,ty=0]=translate==='none'?[]:translate.split(' ').map(still),lean=still(rotate)||0;
      const timing={duration:flight,delay:start,fill:'backwards'};
      // Three plain motions, each worked out by the compositor: the way, the turn, the hand's height above the felt.
      motions.push(
        node.animate({translate:[(wide?dy:dx)+'px '+(wide?-dx:dy)+'px',tx+'px '+ty+'px'],rotate:[(calm?lean:lean-9)+'deg',lean+'deg']},{...timing,easing:glide}),
        node.animate([{scale:size,easing:'cubic-bezier(.3,0,.4,1)'},{scale:calm?1:1.05,offset:.5,easing:'cubic-bezier(.5,0,.8,.6)'},{scale:1}],timing),
        // Not quite nothing while it waits: an invisible card would only be drawn once it starts.
        node.animate([{opacity:.01},{opacity:1,offset:.05},{opacity:1}],timing));
      if(!calm)for(const [lag,shade] of [[9,.3],[18,.16]]){
        const ghost=document.createElement('i');
        ghost.className='dealGhost'+(node.classList.contains('back')?' back':'');
        ghost.setAttribute('aria-hidden','true');
        Object.assign(ghost.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px',rotate});
        node.parentNode.append(ghost);
        ghosts.push(ghost);
        const late={...timing,delay:start+lag};
        motions.push(
          ghost.animate({translate:[(wide?dy:dx)+'px '+(wide?-dx:dy)+'px',tx+'px '+ty+'px'],rotate:[(lean-9)+'deg',lean+'deg']},{...late,easing:glide}),
          ghost.animate([{scale:size,easing:'cubic-bezier(.3,0,.4,1)'},{scale:1.03,offset:.5,easing:'cubic-bezier(.5,0,.8,.6)'},{scale:.98}],late),
          ghost.animate([{opacity:0},{opacity:shade,offset:.12},{opacity:shade,offset:.7},{opacity:0}],{...late,fill:'both'}));
      }
      for(const el of waits[i])if(el&&!held.has(el)){
        held.add(el);
        const shown=start+flight+120;
        motions.push(el.animate([{opacity:0},{opacity:0,offset:(start+flight)/shown},{opacity:1}],{duration:shown,fill:'backwards'}));
      }
    });
    for(const motion of motions)motion.pause();
    const ms=delay+(cards.length-1)*step+flight;
    const begun=Promise.resolve(after).then(()=>drawn(pace.lead)).then(()=>{
      // Zero on the page's clock, one frame ahead, and the same zero for the sound.
      const zero=Math.max(document.timeline.currentTime||0,performance.now()-SCREEN)+SCREEN;
      for(const motion of motions)motion.startTime=zero;
      cards.forEach((_,i)=>{
        const start=zero+SCREEN+delay+i*step;
        cue('cardSlide',{at:start,rate:SLIDE*1000/flight,gain:gain*.8});
        cue('cardRest',{at:start+flight,gain:gain*(.94+.12*Math.random())});
      });
      return zero;
    });
    const done=begun.then(zero=>new Promise(ok=>setTimeout(()=>{
      for(const ghost of ghosts)ghost.remove();
      if(deal.now===token){
        for(const seat of raised)seat.style.removeProperty('z-index');
        shoe?.style.removeProperty('z-index');
        delete document.body.dataset.dealing;
      }
      ok();
    },Math.max(0,zero+ms-performance.now())+SCREEN)));
    return {ms,begun,done};
  }

  // The pack leaves the shoe for the open felt, is split and riffled twice, squared, and goes back. Every place is worked
  // out from one continuous movement and handed over frame by frame, so there is no corner in any card's way.
  const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*u*(u*(6*u-15)+10);};
  function shuffle(from,{delay=0,stage}={}){
    const back=from?.querySelector('.card'),ms=Math.max(1300,pace.mix*k());
    if(reduce()||!back?.animate||!back.getClientRects().length){
      cue('cardRiffle',{delay:delay/1000});
      return {ms:0,done:Promise.resolve()};
    }
    const wide=rotated(),n=16,w=back.offsetWidth,h=back.offsetHeight,[x,y]=center(back.getBoundingClientRect());
    const goal=stage?.getBoundingClientRect(),[gx,gy]=goal?.width?center(goal):[innerWidth/2,y+h],lean=parseFloat(getComputedStyle(back).rotate)||0;
    const dx=wide?gy-y:gx-x,dy=wide?-(gx-x):gy-y,size=1.45;
    const pack=document.createElement('div');
    pack.setAttribute('aria-hidden','true');
    pack.className='rifflePack';
    Object.assign(pack.style,{position:'fixed',left:x-w/2+'px',top:y-h/2+'px',width:w+'px',height:h+'px',rotate:wide?'90deg':'0deg',zIndex:'20',pointerEvents:'none'});
    // One riffle from a to b: part, fall one by one from alternate hands, meet.
    const riffle=(t,i,a,b)=>{
      const u=(t-a)/(b-a),side=i%2?1:-1,fall=.34+.4*i/n;
      if(u<=0||u>=1)return [0,0,0];
      const open=ease(u/.3),shut=ease((u-fall)/.24),out=open*(1-shut);
      return [side*.6*out,-.16*Math.sin(Math.PI*Math.min(1,Math.max(0,(u-fall)/.24)))*(1-.3*shut),side*8*out];
    };
    const frames=Math.round(ms/16),motions=[];
    for(let i=0;i<n;i++){
      const copy=back.cloneNode(true);
      copy.classList.remove('dealIn','tableLanding','tt-tilt');
      copy.removeAttribute('role');copy.removeAttribute('aria-label');
      Object.assign(copy.style,{position:'absolute',inset:'0',margin:'0',width:w+'px',height:h+'px',rotate:'none',translate:'none',willChange:'transform'});
      // Sixteen soft shadows on one pile would be a black spot.
      if(i)copy.style.boxShadow='0 0 0 1px #0000002b';
      copy.style.setProperty('--card',w+'px');
      pack.append(copy);
      const way=[];
      for(let f=0;f<=frames;f++){
        const t=f/frames,out=ease(t/.17)*(1-ease((t-.84)/.16)),s=1+(size-1)*out;
        const one=riffle(t,i,.14,.5),two=riffle(t,i,.48,.86),[rx,ry,turn]=[0,1,2].map(a=>one[a]+two[a]);
        way.push({transform:'translate('+(dx*out+rx*w*s).toFixed(2)+'px,'+(dy*out+ry*h*s-i*.5*out).toFixed(2)+'px) rotate('+(lean*(1-out)+turn).toFixed(2)+'deg) scale('+s.toFixed(4)+')'});
      }
      motions.push([copy,way]);
    }
    (document.fullscreenElement||document.body).append(pack);
    const running=motions.map(([copy,way])=>{const a=copy.animate(way,{duration:ms,delay,fill:'both'});a.pause();return a;});
    const done=drawn(pace.lead).then(()=>{
      const zero=Math.max(document.timeline.currentTime||0,performance.now()-SCREEN)+SCREEN;
      for(const a of running)a.startTime=zero;
      const at=zero+SCREEN+delay;
      cue('cardSlide',{at,rate:SLIDE*1000/(ms*.17),gain:.8});
      for(const a of [.14,.48]){
        const length=a===.14?.36:.38;
        cue('cardRiffle',{at:at+ms*(a+length*.4),rate:RIFFLE*1000/(ms*length*.44),gain:.9});
        cue('cardRest',{at:at+ms*(a+length*.97),gain:.7});
      }
      return new Promise(ok=>setTimeout(()=>{pack.remove();ok();},Math.max(0,zero+delay+ms-performance.now())));
    });
    return {ms:delay+ms,done};
  }

  // Draws html into box and leaves alone what already looks like that. Building every card anew for each card dealt
  // made the whole table be painted again just when one of them should glide.
  function patch(box,html){
    const next=document.createElement('template');
    next.innerHTML=html;
    children(box,next.content);
  }
  function children(old,next){
    const now=[...old.childNodes],want=[...next.childNodes];
    want.forEach((w,i)=>{
      const n=now[i];
      if(!n)old.append(w);
      else if(n.isEqualNode(w))return;
      else if(n.nodeType!==w.nodeType||n.nodeName!==w.nodeName||n.namespaceURI!==w.namespaceURI)n.replaceWith(w);
      else if(n.nodeType!==1)n.nodeValue=w.nodeValue;
      else{
        for(const {name} of [...n.attributes])if(!w.hasAttribute(name))n.removeAttribute(name);
        for(const {name,value} of w.attributes)if(n.getAttribute(name)!==value)n.setAttribute(name,value);
        children(n,w);
      }
    });
    now.slice(want.length).forEach(n=>n.remove());
  }
  return {tune,deal,shuffle,patch};
})();
