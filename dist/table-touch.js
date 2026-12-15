// Physical feedback uses the site's effects bus, including its limiter, mute and gain.
// This layer never captures pointers or changes a game's model.
(() => {
  const page = location.pathname.split('/').pop().replace(/\.html$/, '');
  const id = new URLSearchParams(location.search).get('game');
  if (page === 'card-table' && id === 'hula') return;
  const kit = page === 'salon' ? 'salon-' + id : page === 'second' ? 'second-' + id :
    'ww-' + (page === 'blackjack' ? 22 : page === 'card-table' ? 23 : Number(id));
  document.documentElement.dataset.kit = kit;
  const salon = {
    ceramic:'azul tidal-garden lantern-blocks ceramic-echo coral-terraces',
    stock:'lost six sale thanks schotten coloretto society lama red thegame set museum-auction signal-court monsoon-regatta',
    die:'stop worms comet-vault tea-train wind-pearl volcano-post',
    wood:'santorini quarto quixo gobble',
    glass:'lucky inca herb-consortium clockwork-bazaar cloud-kitchen paper-embassy',
    brass:'copper-lines postal-loop glacier-link tidal-bridges',
    slate:'go'
  };
  // Indexed by the original 1-based shelf number, including the two separate card pages.
  const worldwide = [
    'glass pencil die wood glass wood slate wood wood slate',
    'ceramic glass die die slate wood wood wood stock ceramic',
    'stock stock stock stock stock stock stock stock stock stock',
    'turf felt lane cork felt rubber rubber ice leather leather',
    'ice rubber water rubber rubber cork glass wood ceramic stock stock'
  ].join(' ').split(' ');
  const second = [
    'wood wood stock stock stock stock stock stock stock stock',
    'brass stock slate stock glass glass glass wood wood wood',
    'ceramic ceramic slate slate wood wood wood wood wood pencil',
    'wood wood wood glass ceramic wood wood water water brass',
    'glass glass ceramic brass ceramic pencil brass wood ceramic ceramic ceramic'
  ].join(' ').split(' ');
  const material = page === 'salon' ? Object.keys(salon).find(k=>salon[k].split(' ').includes(id)) :
    page === 'second' ? second[Number(id)-1] : page === 'world-table' ? worldwide[Number(id)-1] : 'stock';
  if (!material || typeof cardAudio === 'undefined') return;
  const root = document.documentElement;
  root.dataset.material = material;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const noise = (cut,dur,gain,more) => ({src:'noise',cut,dur,gain,...more});
  const mode = (f,dur,gain,more) => ({f,dur,gain,...more});
  // Main body, inharmonic partial, decay, surface friction, travel, settling time.
  // Friction and impact have separate envelopes so a slow slide has no premature knock.
  const materials = {
    stock:   [285,  880,.047,4900,5,185],
    wood:    [422, 1153,.098,1740,3,150],
    ceramic: [936, 3010,.142,3100,3,170],
    glass:   [1570,3910,.174,5100,4,198],
    brass:   [1140,2890,.226,3600,3,210],
    slate:   [669, 1860,.076,2450,2,123],
    die:     [820, 2070,.071,2830,4,215],
    pencil:  [475, 1270,.035,4100,1,115],
    turf:    [185,  630,.078,1350,2,184],
    felt:    [534, 1460,.056,1280,2,160],
    lane:    [161,  412,.169, 870,2,240],
    cork:    [310,  723,.054,1550,2,124],
    rubber:  [245,  586,.089,1830,3,200],
    ice:     [769, 2060,.112,4170,2,192],
    leather: [193,  488,.097, 970,2,163],
    water:   [505, 1180,.127,1710,2,214]
  };
  for (const [name,[f,h,d,cut]] of Object.entries(materials)) {
    const flexible = ['stock','pencil','felt','turf'].includes(name);
    const slip = [
      noise(cut, flexible?.096:.048,.24,{a:.005,cutTo:cut*.36,rand:1.8,q:.67}),
      noise(cut*.54,.042,.13,{at:.009,cutTo:cut*.91,rand:.7}),
      mode(f,.036,flexible?.024:.056,{to:f*.84,rand:.45})
    ];
    const land = [
      noise(cut*1.25,.012,.19,{q:.74,rand:1}),
      mode(f,d,flexible?.08:.135,{to:f*(name==='water'?1.67:.94),rand:.22}),
      mode(h,d*.62,flexible?.022:.052,{at:.002,rand:.33}),
      mode(191,.073,.055,{to:137,at:.005})
    ];
    if (name==='die'||name==='glass'||name==='brass')
      land.push(mode(h*.72,.038,.044,{at:.041,rep:2,gap:.029,fall:.4,rand:.8}));
    if (name==='stock') land.push(noise(2210,.072,.18,{at:.016,cutTo:5810,q:.55}));
    cardAudio.define('brush-'+name,slip);
    cardAudio.define('seat-'+name,land);
  }
  const materialOf = node => {
    if (node.closest('.die,[data-pips],[data-part="die"],[data-object="worm-die"]')) return 'die';
    if (node.closest('.chip,.bet-chip,.coin-relief,[data-part="rail"],.bid-coin')) return 'brass';
    if (node.closest('[data-part="glaze"],[data-object="ceramic"],[data-glaze]')) return 'ceramic';
    if (node.closest('.card,.hand-card,.playing,[data-part="card-face"],[data-object="printed-card"]')) return 'stock';
    if (node.closest('[data-part="goods"],.cut-gem,.marble')) return 'glass';
    return material;
  };
  let active, lastTouch=-Infinity, lastRub=-Infinity, pan=0, unlocked=false;
  const pitch = () => (Math.random()-.5)*1.1;
  // Add only a short resonance under the existing engine hit. The engine keeps
  // its timing, result cues, AI volume and one-cue accounting.
  const overrides={die:'die',roll:material==='lane'?'lane':'die',coins:'brass',chip:'brass',
    chipStack:'brass',splash:'water',puck:'ice',racket:'rubber',deal:'stock',land:'stock'};
  for (const key of ('knock thock stone clack snap peg bead seed drop flip lock slap deal land chip chipStack die roll coins rock pop tink ball cushion puck kick bounce racket dart pins net punch splash plop thud').split(' ')) {
    const base=cardAudio.voices[key];
    if (!base) continue;
    const body=cardAudio.voices['seat-'+(overrides[key]||material)];
    const mix=(ctx,out,t,o)=>{
      const near=performance.now()-lastTouch<420;
      base(ctx,out,t,{gain:.93,rate:o.rate,pitch:o.pitch});
      body(ctx,out,t+.003,{gain:.48,rate:o.rate,pitch:o.pitch*.35+pitch(),pan:near?pan:0});
    };
    mix.len=Math.max(base.len,body.len+.003);
    cardAudio.define(key,mix);
  }
  const on=(event,handler)=>window.addEventListener(event,handler,{passive:true,capture:true});
  // The first touch may be held longer than the audio engine's warm-up queue.
  // Listen on document *after* cardAudio's unlock handler. Creating the audio
  // device itself can outlast the pending sound queue on a cold browser.
  function brush(name){
    cardAudio.cue('brush-'+name,{pan,pitch:pitch(),gain:.58});
  }
  for(const type of ['pointerup','keydown','click'])document.addEventListener(type,e=>{
    if(!e.isTrusted||document.hidden)return;
    if(type==='pointerup' && !unlocked && active?.pointer===e.pointerId)brush(active.name);
    unlocked=true;
  },{capture:true,passive:true});
  function reflection(e){
    const mark=document.createElement('i');
    mark.className='surface-reflection';
    mark.setAttribute('aria-hidden','true');
    mark.style.left=e.clientX+'px';
    mark.style.top=e.clientY+'px';
    document.body.append(mark);
    const gleam=mark.animate([
      {opacity:0,transform:'scale(.42)'},
      {opacity:.8,transform:'scale(.92)',offset:.26},
      {opacity:0,transform:'scale(1.48)'}
    ],{duration:245,easing:'ease-out'});
    gleam.onfinish=gleam.oncancel=()=>mark.remove();
  }
  const controls=':is(#board,#surface,#actions,#moves,.felt,#controls,#hands,#wager,.film-board) :is(button,.card,.piece,.chip,.tile,.cell,[role=button],canvas,.hand-card,.playing,.stone,.die)';
  function release(e) {
    if(e?.type==='blur'&&e.target!==window)return;
    if(!active || (e?.pointerId!=null && e.pointerId!==active.pointer))return;
    const {node,art,anim,name,lean}=active;
    const momentum=(active.speed||0)*Math.exp(-(performance.now()-active.sample)/85);
    lean?.cancel();
    active=null;
    node.removeAttribute('data-pushed');
    if (!anim) return;
    const progress=anim.effect.getComputedTiming().progress||0;
    anim.cancel();
    if (!art.isConnected || calm.matches || e?.type!=='pointerup') return;
    const [, , , ,lift,ms]=materials[name];
    const rebound=art===node?0:Math.min(1.3,lift*.18*momentum);
    art.animate([
      {translate:'0 '+(-lift*progress)+'px',scale:String(1+.044*progress)},
      {translate:'0 '+(1+rebound)+'px',scale:String(.985-.007*rebound),offset:.56},
      {translate:'0 '+(-.4-.45*rebound)+'px',scale:'1.006',offset:.78},
      {translate:'0 0',scale:'1'}
    ],{duration:ms,easing:'ease-out'});
  }
  on('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    release();
    const node=e.target.closest?.(controls);
    if(!node||node.closest(':disabled,[aria-disabled=true],[inert],.unplayable,[data-why]'))return;
    const name=materialOf(node), now=performance.now();
    const r=node.getBoundingClientRect();
    pan=Math.max(-.55,Math.min(.55,(e.clientX/innerWidth-.5)*1.1));
    if(unlocked && now-lastTouch>58)brush(name);
    lastTouch=now;
    const art=node.querySelector('.model,.pawnModel,.sculpt,.piece-art,.cut-gem,.worker,.card-rank,.salon-accessory,.stone')||node;
    const surface=node.matches('canvas');
    if(surface && !calm.matches && node.animate)reflection(e);
    let anim;
    if(!calm.matches && !surface && art.animate){
      const lift=art===node&&node.matches('.cell')?0:materials[name][4];
      const tilt=(Math.min(1,Math.max(0,(e.clientX-r.left)/Math.max(1,r.width)))-.5)*(name==='stock'?4:1.6);
      anim=art.animate([{translate:'0 0',rotate:'0deg',scale:'1'},
        {translate:'0 '+(-lift)+'px',rotate:tilt+'deg',scale:'1.044'}],
        {duration:104,fill:'forwards',easing:'ease-out'});
    }
    if(!surface)node.dataset.pushed='';
    active={node,art,name,anim,pointer:e.pointerId,sample:now,sx:e.clientX,sy:e.clientY,speed:0,x:e.clientX,y:e.clientY,surface};
  });
  on('pointermove',e=>{
    if(!active||e.pointerId!==active.pointer)return;
    const clock=performance.now(),elapsed=Math.max(4,clock-active.sample);
    const step=Math.hypot(e.clientX-active.sx,e.clientY-active.sy);
    const inertia=Math.exp(-elapsed/45);
    active.speed=active.speed*inertia+Math.min(2.5,step/elapsed)*(1-inertia);
    active.sx=e.clientX;active.sy=e.clientY;active.sample=clock;
    const profile=window.tableRelief;
    if(profile&&active.anim&&!calm.matches&&active.art!==active.node){
      // Add rotation to the art only. Stable hit rectangles keep clicks and grid drags aligned.
      const r=active.node.getBoundingClientRect();
      const tilt=(a,b,size)=>Math.max(-1,Math.min(1,2*(a-b)/Math.max(size,1)-1))*profile.flex;
      const ry=tilt(e.clientX,r.left,r.width),rx=-tilt(e.clientY,r.top,r.height);
      const frame='perspective(360px) rotateX('+rx+'deg) rotateY('+ry+'deg)';
      active.lean?.cancel();
      active.lean=active.art.animate([{transform:active.frame||'perspective(360px) rotateX(0deg) rotateY(0deg)'},{transform:frame}],
        {duration:52,fill:'forwards',composite:'add',easing:'ease-out'});
      active.frame=frame;
    }
    const dist=Math.hypot(e.clientX-active.x,e.clientY-active.y);
    if(dist<12)return;
    const now=performance.now();
    const direct=active.surface||active.node.closest('[draggable=true],.slide,.hand-card,.movable,.heap-picker');
    if(!direct){
      if(!active.node.contains(document.elementFromPoint(e.clientX,e.clientY)))release(e);
      return;
    }
    pan=Math.max(-.55,Math.min(.55,(e.clientX/innerWidth-.5)*1.1));
    const force=Math.min(1,active.speed/1.4);
    if(unlocked && now-lastRub>130-48*force && dist>=20){
      lastRub=now;
      cardAudio.cue('brush-'+active.name,{pan,gain:.11+.28*force,pitch:pitch(),rate:.88+.34*force});
      active.x=e.clientX;active.y=e.clientY;
    }
  });
  document.addEventListener('pointerup',release,{capture:true,passive:true});
  for(const type of ['pointercancel','scroll','visibilitychange','resize','blur'])on(type,release);
  window.addEventListener('blur',release);
  // Miniature steps have no engine of their own. Use the same sound bus for
  // their contacts, but avoid vibration in automatic demonstrations.
  window.tableStepSound=(correct,travel,demo=false)=>{
    cardAudio.cue(correct?'seat-'+material:'deny',{gain:demo?.38:correct?.82:.44,pan,pitch:pitch(),delay:travel&&!calm.matches?.24:0});
    if(!demo)cardAudio.buzz(correct?'commit':'refuse');
  };
})();
