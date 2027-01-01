'use strict';
// How a blackjack card leaves the shoe, slides over the felt and comes to rest. The ordinary page (blackjack-view.js)
// and the shared TV screen (card-tv-table.mjs) deal with the same hand.
//  - One card after the other: the next leaves when the one before is a little past half way.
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
  let pace={flight:230,step:125,lead:70};
  const tune=next=>{pace={...pace,...next};};
  // Pulled out, a long glide, and a stop that is a stop: the card still moves a little when it meets its place.
  const glide='cubic-bezier(.3,.42,.6,.93)';
  // A frame is seen about one refresh after its time on the page's clock.
  const SCREEN=16,SLIDE=.4;
  if(typeof cardAudio!=='undefined'){
    const noise=(cut,dur,gain,more)=>({src:'noise',cut,dur,gain,...more});
    // Card on felt: a soft rush that fades as the card slows down.
    cardAudio.define('cardSlide',{gain:1.5,layers:[noise(2700,SLIDE,.075,{cutTo:1250,a:.045,q:.7,rand:1.5}),noise(5200,SLIDE*.6,.022,{a:.03,q:.6})]});
    // ... and its edge and face meeting the table.
    cardAudio.define('cardRest',{gain:1.25,layers:[noise(3600,.009,.2,{q:.7,rand:2}),noise(1300,.038,.34,{filter:'lowpass',cutTo:520}),{f:205,to:135,dur:.05,gain:.17}]});
  }
  const cue=(name,options)=>{if(typeof cardAudio!=='undefined')cardAudio.cue(name,options);};

  // Two drawn frames and the lead. A hidden page draws nothing, so a clock stands by.
  const drawn=lead=>new Promise(ok=>{
    const late=setTimeout(ok,lead+450);
    requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>requestAnimationFrame(()=>{clearTimeout(late);ok();}),lead)));
  });

  // nodes: the cards in dealing order, already in their places. hold(i): elements to show only when card i lies still.
  // Returns {ms, begun, done}: ms runs from the moment begun resolves with (performance time); done: the last card rests.
  function deal(nodes,{from,delay=0,gain=1,hold}={}){
    const cards=[...nodes].filter(node=>node.getClientRects().length);
    for(const node of cards)node.classList.remove('dealIn','tableLanding');
    if(!cards.length)return {ms:0,begun:Promise.resolve(performance.now()),done:Promise.resolve()};
    const box=from?.getBoundingClientRect(),f=k(),flight=pace.flight*f,step=pace.step*f;
    if(reduce()||!cards[0].animate||!box?.width){
      const now=performance.now();
      cards.forEach((_,i)=>cue('cardRest',{at:now+30+i*70,gain}));
      return {ms:0,begun:Promise.resolve(now),done:Promise.resolve()};
    }
    // Everything is read before anything is written: one layout for the whole deal.
    const wide=rotated(),[fx,fy]=center(box),pile=(from.querySelector('.card')||from).offsetWidth;
    const places=cards.map(node=>{
      const [x,y]=center(node.getBoundingClientRect()),style=getComputedStyle(node),seat=node.closest('.tvSeat')||node.closest('.hand');
      return {node,seat,dx:fx-x,dy:fy-y,size:Math.min(1,pile/node.offsetWidth),translate:style.translate,rotate:style.rotate};
    });
    // A seat's panel would cover a card on its way to the next one: the farther from the shoe, the higher.
    const seats=new Map();
    for(const p of places)if(p.seat)seats.set(p.seat,Math.max(seats.get(p.seat)||0,Math.hypot(p.dx,p.dy)));
    for(const other of document.querySelectorAll('.tvSeat,.players .hand'))if(!seats.has(other)&&!other.parentElement.closest('.tvSeat'))seats.set(other,0);
    const raised=[...seats].sort((a,b)=>a[1]-b[1]).map(([seat])=>seat),shoe=from.closest('#shoe');
    raised.forEach((seat,i)=>{seat.style.zIndex=i+1;});
    if(shoe)shoe.style.zIndex=raised.length+2;
    document.body.dataset.dealing='';
    const token=deal.now={},motions=[],held=new Set(),still=Number.parseFloat;
    places.forEach(({node,dx,dy,size,translate,rotate},i)=>{
      const start=delay+i*step,[tx=0,ty=0]=translate==='none'?[]:translate.split(' ').map(still),lean=still(rotate)||0;
      const timing={duration:flight,delay:start,fill:'backwards'};
      // Three plain motions, each worked out by the compositor: the way, the turn, the hand's height above the felt.
      motions.push(
        node.animate({translate:[(wide?dy:dx)+'px '+(wide?-dx:dy)+'px',tx+'px '+ty+'px'],rotate:[(lean-9)+'deg',lean+'deg']},{...timing,easing:glide}),
        node.animate([{scale:size,easing:'cubic-bezier(.3,0,.4,1)'},{scale:1.05,offset:.5,easing:'cubic-bezier(.5,0,.8,.6)'},{scale:1}],timing),
        // Not quite nothing while it waits: an invisible card would only be drawn once it starts.
        node.animate([{opacity:.01},{opacity:1,offset:.05},{opacity:1}],timing));
      for(const el of hold?.(i)||[])if(el&&!held.has(el)){
        held.add(el);
        motions.push(el.animate([{opacity:0,scale:1},{opacity:0,scale:1}],{duration:start+flight}),
          el.animate([{scale:1.22},{scale:1}],{duration:150,delay:start+flight,easing:'ease-out'}));
      }
    });
    for(const motion of motions)motion.pause();
    const ms=delay+(cards.length-1)*step+flight;
    const begun=drawn(pace.lead).then(()=>{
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
      if(deal.now===token){
        for(const seat of raised)seat.style.removeProperty('z-index');
        shoe?.style.removeProperty('z-index');
        delete document.body.dataset.dealing;
      }
      ok();
    },Math.max(0,zero+ms-performance.now())+SCREEN)));
    return {ms,begun,done};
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
  return {tune,deal,patch};
})();
