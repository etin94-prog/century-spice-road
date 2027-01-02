'use strict';
// Dice kit, built by sync.py from vegas-dice.js. Do not edit it by hand: change the source and sync again.
// Needs dice-kit.css. The numbers are decided by the rules before a throw starts; this file only shows them.
const DiceKit=(()=>{
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const some=(a,b)=>a+Math.random()*(b-a),RAD=Math.PI/180;
  // ---- Sound: eight small resin dice ----------------------------------------------------------------------------------------
  const n=(cut,dur,gain,more)=>({src:'noise',cut,dur,gain,...more}),f=(hz,dur,gain,more)=>({f:hz,dur,gain,...more});
  const SOUNDS={
    // one die against another in the hand
    rattle:{gain:1.5,layers:[n(5200,.006,.16,{q:.7,rand:3}),f(2750,.022,.13,{to:2450,rand:3}),f(4300,.012,.05,{rand:3}),f(1480,.03,.07,{rand:2})]},
    // they leave the hand: a breath of air and the last rattle
    throw:{gain:2.6,layers:[n(700,.26,.16,{cutTo:2400,a:.09,q:.7}),n(4600,.006,.12,{rep:4,gap:.03,gapRand:.6,rand:4,fall:.8}),f(2600,.018,.08,{rep:4,gap:.03,gapRand:.6,rand:5,fall:.8})]},
    // a die falls on the felt: a soft thud of the table under a short click
    land:{gain:1.5,layers:[n(900,.03,.34,{filter:'lowpass'}),f(210,.1,.3,{to:120}),f(1650,.022,.1,{to:1400,rand:2}),n(3600,.005,.1)]},
    // it turns over onto its next side, slower and slower
    tip:{gain:1.5,layers:[n(1500,.014,.2,{filter:'lowpass'}),f(1180,.024,.11,{to:980,rand:1}),f(320,.045,.12,{to:240})]},
    chosen:{gain:1.8,layers:[f(784,.16,.1,{a:.006}),f(1174.7,.26,.1,{a:.006,at:.08}),f(2349,.14,.025,{at:.08})]},
    // put on the card of a casino
    set:{gain:1.4,layers:[n(1300,.016,.26,{filter:'lowpass'}),f(340,.09,.26,{to:270}),f(1900,.02,.1,{to:1700}),f(980,.035,.1)]},
  };
  // The phone pad plays them through the page around it, which has the phone's own volume.
  let bus=null;
  const play=(name,more)=>{
    const to=bus||(typeof cardAudio==='undefined'?synth:cardAudio);
    if(!to?.define)return;
    if(!to.voices['dice-'+name])to.define('dice-'+name,SOUNDS[name]);
    to.cue('dice-'+name,more);
  };
  const buzz=ms=>{if(typeof cardAudio!=='undefined'&&cardAudio.haptics===false)return;try{navigator.vibrate?.(ms);}catch{}};

  // ---- The sounds without card-audio.js -----------------------------------------------------------------------------------
  const synth=(()=>{
    const noises = new WeakMap();
    function noiseOf(ctx) {
      let buffer = noises.get(ctx);
      if (!buffer) {
        buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i=0; i<samples.length; i++) samples[i] = Math.random() * 2 - 1;
        noises.set(ctx, buffer);
      }
      return buffer;
    }
    const hz = value => Math.min(18000, Math.max(20, value));
    // One strike of one recipe layer: source -> optional filter -> envelope.
    function strike(ctx, out, t, L, bend, slow, level) {
      const dur = (L.dur ?? .08) * slow;
      const attack = Math.min(L.a ?? .002, dur * .5);
      const hold = Math.min((L.hold || 0) * slow, dur - attack);
      const sweep = (L.sweep ?? L.dur ?? .08) * slow;
      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(0, t);
      envelope.gain.linearRampToValueAtTime(level, t + attack);
      if (hold > 0) envelope.gain.setValueAtTime(level, t + attack + hold);
      if (L.curve === 'lin') envelope.gain.linearRampToValueAtTime(0, t + dur);
      else envelope.gain.exponentialRampToValueAtTime(Math.max(level * .004, 1e-5), t + dur);
      let source;
      if (L.src === 'noise') {
        source = ctx.createBufferSource();
        source.buffer = noiseOf(ctx);
        source.loop = true;
        source.start(t, Math.random() * .8);
      } else {
        source = ctx.createOscillator();
        source.type = L.src || 'sine';
        source.frequency.setValueAtTime(hz(L.f * bend), t);
        if (L.to) source.frequency.exponentialRampToValueAtTime(hz(L.to * bend), t + sweep);
        if (L.vib) {
          const wobble = ctx.createOscillator(), depth = ctx.createGain();
          wobble.frequency.value = L.vib[0];
          depth.gain.value = L.vib[1] * bend;
          wobble.connect(depth).connect(source.frequency);
          wobble.start(t);
          wobble.stop(t + dur + .01);
        }
        source.start(t);
      }
      source.stop(t + dur + .01);
      let node = source;
      if (L.cut) {
        const filter = ctx.createBiquadFilter();
        filter.type = L.filter || (L.src === 'noise' ? 'bandpass' : 'lowpass');
        filter.Q.value = L.q ?? .9;
        filter.frequency.setValueAtTime(hz(L.cut * bend), t);
        if (L.cutTo) filter.frequency.exponentialRampToValueAtTime(hz(L.cutTo * bend), t + sweep);
        node.connect(filter);
        node = filter;
      }
      node.connect(envelope).connect(out);
    }
    function layer(ctx, out, t, L, o, trim) {
      const bend = 2 ** (o.pitch / 12), slow = 1 / o.rate;
      let at = t + (L.at || 0) * slow, gap = (L.gap || 0) * slow, level = (L.gain ?? .2) * trim;
      for (let i = 0, count = L.rep || 1; i < count; i++) {
        const shift = (L.rand ? 2 ** ((Math.random() * 2 - 1) * L.rand / 12) : 1) * 2 ** (i * (L.step || 0) / 12);
        strike(ctx, out, at, L, bend * shift, slow, level);
        at += gap * (1 + (Math.random() * 2 - 1) * (L.gapRand || 0));
        gap *= L.gapMul ?? 1;
        level *= L.fall ?? 1;
      }
    }
    const voices={};let ctx,out;
    const open=()=>{
      if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ctx=new A();out=ctx.createDynamicsCompressor();out.connect(ctx.destination);}
      if(ctx.state==='suspended')ctx.resume();
      return ctx;
    };
    // Browsers keep silent until the first touch.
    addEventListener('pointerdown',open,{capture:true});
    return {voices,muted:false,volume:1,define(name,recipe){voices[name]=recipe;},cue(name,{gain=1,pitch=0,delay=0,pan=0}={}){
      if(this.muted||!voices[name]||!navigator.userActivation?.hasBeenActive&&navigator.userActivation||!open())return;
      const level=ctx.createGain();level.gain.value=gain*this.volume;
      if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;level.connect(p).connect(out);}else level.connect(out);
      for(const L of voices[name].layers)layer(ctx,level,ctx.currentTime+.005+delay,L,{pitch,rate:1},voices[name].gain??1);
    }};
  })();

  // ---- One die ------------------------------------------------------------------------------------------------------------
  let INKS=['#bd233a','#1759ae','#edb327','#693e9e','#2b2a33'],DOTS=['#fff5de','#fff5de','#291a12','#fff5de','#fff5de'];
  const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},SIDE=144;
  // Dice that do not count from one to six carry numerals instead of dots: for a seat, the six words on its sides.
  const MARKS=[];
  const sheets=[];let veil;
  const plate=(draw,r=.17)=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=SIDE;g.beginPath();g.roundRect(0,0,SIDE,SIDE,SIDE*r);g.clip();draw(g,SIDE);return c;};
  // The six sides of a seat's dice, painted once.
  function paint(player){
    veil??=plate((g,S)=>g.fillRect(0,0,S,S));
    return sheets[player]??={core:plate((g,S)=>{g.fillStyle=INKS[player];g.fillRect(0,0,S,S);g.fillStyle='#0005';g.fillRect(0,0,S,S);},.07),sides:[1,2,3,4,5,6].map(n=>plate((g,S)=>{
      g.fillStyle=INKS[player];g.fillRect(0,0,S,S);
      let light=g.createLinearGradient(0,0,S,S);light.addColorStop(0,'#ffffff4d');light.addColorStop(.42,'#ffffff00');light.addColorStop(1,'#00000038');g.fillStyle=light;g.fillRect(0,0,S,S);
      light=g.createRadialGradient(S/2,S/2,S*.38,S/2,S/2,S*.74);light.addColorStop(0,'#0000');light.addColorStop(1,'#0008');g.fillStyle=light;g.fillRect(0,0,S,S);
      g.strokeStyle='#ffffff60';g.lineWidth=S*.035;g.beginPath();g.roundRect(0,0,S,S,S*.17);g.stroke();
      const word=MARKS[player]?.[n-1];
      if(word!=null){
        g.fillStyle=DOTS[player]||'#fff5de';g.textAlign='center';g.textBaseline='middle';g.font='900 '+S*(String(word).length>1?.56:.7)+'px Georgia,serif';
        g.shadowColor='#0007';g.shadowBlur=S*.03;g.shadowOffsetY=S*.02;g.fillText(word,S/2,S*.53);
        if(word===6||word===9)g.fillRect(S*.36,S*.84,S*.28,S*.045); // which of the two, however it lies
        return;
      }
      for(const at of PIPS[n]){
        const x=S*(.24+.26*(at%3)),y=S*(.24+.26*Math.floor(at/3));
        g.fillStyle='#0006';g.beginPath();g.arc(x,y,S*.108,0,7);g.fill();
        g.fillStyle=DOTS[player]||'#fff5de';g.beginPath();g.arc(x,y+S*.008,S*.097,0,7);g.fill();
      }
    }))};
  }
  // Rotations as three columns (where x, y and z of the cube point to).
  const mul=(a,b)=>b.map(v=>[0,1,2].map(r=>a[0][r]*v[0]+a[1][r]*v[1]+a[2][r]*v[2]));
  const rotX=d=>{const c=Math.cos(d*RAD),s=Math.sin(d*RAD);return [[1,0,0],[0,c,s],[0,-s,c]];};
  const rotY=d=>{const c=Math.cos(d*RAD),s=Math.sin(d*RAD);return [[c,0,-s],[0,1,0],[s,0,c]];};
  const rotZ=d=>{const c=Math.cos(d*RAD),s=Math.sin(d*RAD);return [[c,s,0],[-s,c,0],[0,0,1]];};
  // How each number sits on the cube, and the turn that brings it to the front.
  const SEAT=[rotY(0),rotX(90),rotY(90),rotY(-90),rotX(-90),rotY(180)],FRONT=[[0,0],[-90,0],[0,-90],[0,90],[90,0],[0,180]],TILT=rotX(21);
  // Draws a die of the given edge with its middle at x, y. ax and ay: how far it still has to turn to show its number.
  function draw(g,k,{x,y,size,value,player,turn=0,ax=0,ay=0,lit=false}){
    const set=paint(player),[fx,fy]=FRONT[value-1],m=mul(mul(TILT,rotZ(turn)),mul(rotX(fx+ax),rotY(fy+ay))),seen=[];
    for(let n=0;n<6;n++){const f=mul(m,SEAT[n]);if(f[2][2]>.02)seen.push([n,f]);}
    const put=(image,f,edge)=>{
      const [u,v,w]=f,z=size*edge*k/SIDE,h=size/2;
      g.setTransform(u[0]*z,u[1]*z,v[0]*z,v[1]*z,(x+w[0]*h-(u[0]+v[0])*h*edge)*k,(y+w[1]*h-(u[1]+v[1])*h*edge)*k);
      g.drawImage(image,0,0);
    };
    const alpha=g.globalAlpha;
    for(const [,f] of seen)put(set.core,f,.985);
    for(const [n,f] of seen){
      if(f[2][2]<.14)continue; // a sliver: its dots would look like a broken line
      put(set.sides[n],f,1);
      const dark=Math.max(0,.5*(1-f[2][2])+.16*f[2][1]);
      if(dark>.02){g.globalAlpha=alpha*Math.min(.6,dark);put(veil,f,1);g.globalAlpha=alpha;}
    }
    if(lit){
      const [u,v,w]=mul(m,SEAT[value-1]),h=size/2;
      if(w[2]<.3)return;
      g.setTransform(u[0]*k,u[1]*k,v[0]*k,v[1]*k,(x+w[0]*h)*k,(y+w[1]*h)*k);
      g.lineWidth=size*.07;g.strokeStyle='#ffdf6e';g.beginPath();g.roundRect(-h,-h,size,size,size*.17);g.stroke();
    }
  }
  // How many dots of the screen one length of this page covers: the shared screen enlarges it.
  function density(){let k=devicePixelRatio||1;try{if(parent!==window&&frameElement)k*=frameElement.getBoundingClientRect().width/innerWidth;}catch{}return Math.max(1,Math.min(3,k));}
  // A page that is drawn turned on its side says how: box(element) and size() in its own directions, and the element
  // (home) inside which the canvas lies.
  let VIEW={box:el=>el.getBoundingClientRect(),size:()=>[innerWidth,innerHeight],home:()=>null};
  const ROOM=1.7; // the canvas of a die is this much wider than its edge: a turned one with its shine just fits
  function show(el,extra={}){
    const s=Object.assign(el.vd,extra),W=el.width,g=el.getContext('2d');
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,W);
    draw(g,1,{x:W/2,y:W/2-W*.03,size:W/ROOM,value:s.value,player:s.player,turn:s.turn,ax:s.ax,ay:s.ay,lit:s.lit});
  }
  // value 1-6, seat 0-4, size: the edge in lengths of the page
  function die(value,player,size=44,turn=0){
    const el=document.createElement('canvas');
    el.className='vd';el.dataset.player=player;el.dataset.value=value;el.setAttribute('aria-hidden','true');
    el.width=el.height=Math.round(Math.min(420,size*ROOM*density()));
    el.vd={value,player,turn,ax:0,ay:0,lit:false};show(el);
    return el;
  }

  // ---- The hand -----------------------------------------------------------------------------------------------------------
  function hand(count,player,size){
    const box=document.createElement('span');
    box.className='vdHand';box.style.setProperty('--die',size);
    for(let i=0;i<count;i++){const at=document.createElement('span');at.className='vdIn';at.append(die(i*5%6+1,player,56,i%2?8:-7));box.append(at);}
    return box;
  }
  let shaking=null;
  function shake(box,loud=true){
    if(shaking?.box===box)return;
    rest();
    const dice=[...box.querySelectorAll('.vd')].map((el,i)=>({el,ax:some(0,360),ay:some(0,360),vx:some(700,1000)*(i%2?1:-1),vy:some(500,900),p:some(0,6),q:some(0,6)}));
    const now=shaking={box,since:performance.now(),end(){
      clearTimeout(beat);cancelAnimationFrame(frame);box.classList.remove('shaking');
      dice.forEach(d=>{d.el.style.transform='';show(d.el,{ax:0,ay:0});});
    }};
    let frame=0,beat=0;box.classList.add('shaking');
    const quiet=calm(),step=t=>{
      const s=(t-now.since)/1000;
      for(const d of dice){
        d.el.style.transform='translate('+(Math.sin(s*23+d.p)*8).toFixed(1)+'px,'+(Math.sin(s*29+d.q)*11-4).toFixed(1)+'px) rotate('+(Math.sin(s*19+d.q)*20).toFixed(0)+'deg)';
        show(d.el,{ax:d.ax+s*d.vx,ay:d.ay+s*d.vy});
      }
      frame=requestAnimationFrame(step);
    };
    const tick=()=>{
      if(!box.isConnected){rest();return;}
      // Never the same twice: now a single click, now two at once.
      const level=loud===true?1:loud;
      play('rattle',{gain:some(.3,.85)*level,pan:some(-.4,.4),pitch:some(-4,4)});
      if(dice.length>2&&Math.random()<.45)play('rattle',{gain:some(.2,.5)*level,pan:some(-.5,.5),pitch:some(-7,2),delay:some(.02,.045)});
      if(loud===true&&!bus)buzz(14);
      if(quiet)dice.forEach(d=>show(d.el,{value:1+Math.floor(Math.random()*6)}));
      beat=setTimeout(tick,quiet?95:some(55,115));
    };
    tick();
    if(!quiet)frame=requestAnimationFrame(step);
    return now;
  }
  // Ends the shaking; how long it lasted, in milliseconds.
  function rest(){
    const was=shaking;shaking=null;
    if(!was)return 0;
    was.end();return performance.now()-was.since;
  }

  // ---- Where they lie -----------------------------------------------------------------------------------------------------
  // The same roll always lies the same way, so a table that is drawn again keeps its dice where they stopped.
  function seeded(text){
    let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);
    return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296;};
  }
  // Puts the dice on the felt (an element with a size): scattered, but none on another. wrap makes the element of each.
  function lay(felt,{values,player,key,max=110,wrap}){
    const n=values.length,W=felt.clientWidth||300,H=felt.clientHeight||110,rnd=seeded(key);
    let lines=1,size=0;
    for(let r=1;r<=3;r++){const fit=Math.min(max,W/(Math.ceil(n/r)*1.24),H/(r*1.36));if(fit>size+2){size=fit;lines=r;}}
    const cols=Math.ceil(n/lines),cw=Math.min(W/cols,size*1.75),ch=Math.min(H/lines,size*1.7),order=values.map((_,i)=>i);
    for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    const spots=order.map((k,i)=>{
      const r=Math.floor(i/cols),inRow=r===lines-1?n-cols*r:cols,v=values[k],spot=wrap?wrap(v):document.createElement('span');
      const x=W/2+(i%cols-(inRow-1)/2)*cw+(rnd()-.5)*Math.max(0,cw-size*1.2),y=H/2+(r-(lines-1)/2)*ch+(rnd()-.5)*Math.max(0,Math.min(ch-size*1.3,size*.5));
      spot.classList.add('vdSpot');spot.dataset.value=v;
      spot.style.left=x/W*100+'%';spot.style.top=y/H*100+'%';
      spot.append(Object.assign(document.createElement('span'),{className:'vdShadow'}),die(v,player,size,Math.round(rnd()*34-17)));
      return spot;
    });
    felt.classList.add('vdFelt');felt.style.setProperty('--die',size.toFixed(1)+'px');
    felt.replaceChildren(...spots);
    return spots;
  }
  // The dice of one number rise and shine, the others step back; without a number all lie as before.
  function mark(felt,value){
    felt.querySelectorAll('.vdSpot').forEach(e=>{
      const on=Number(e.dataset.value)===value;
      e.classList.toggle('chosen',on);e.classList.toggle('left',Boolean(value)&&!on);
      show(e.querySelector('.vd'),{lit:on});
    });
  }

  // ---- Flying -------------------------------------------------------------------------------------------------------------
  let shade;
  const shadow=()=>{
    if(shade)return shade;
    shade=document.createElement('canvas');shade.width=shade.height=64;
    const g=shade.getContext('2d'),l=g.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'#000b');l.addColorStop(.55,'#0006');l.addColorStop(1,'#0000');g.fillStyle=l;g.fillRect(0,0,64,64);
    return shade;
  };
  // A canvas over the page on which each(time) draws until it returns false. Only what was drawn is wiped again.
  function sky(each,parent){
    const box=document.createElement('canvas'),[wide,high]=VIEW.size(),k=Math.min(density(),Math.sqrt(2200000/(wide*high)));
    box.className='vdFly';box.setAttribute('aria-hidden','true');
    box.width=Math.round(wide*k);box.height=Math.round(high*k);box.style.width=wide+'px';box.style.height=high+'px';
    const g=box.getContext('2d');let frame=0,last=0,now=0,seen=0,used=[];
    const api={box,end(){cancelAnimationFrame(frame);box.remove();},
      put(d,{x=d.x,y=d.y,z=1,up=0,alpha=1,dim=1,...turn}){
        const size=d.size*z,r=size*1.05;
        g.setTransform(1,0,0,1,0,0);g.globalAlpha=alpha*dim;
        const w=size*1.24*k,sx=(x+up*.25)*k,sy=(y+size*.2+up*.3)*k;
        g.drawImage(shadow(),sx-w/2,sy-w*.36,w,w*.72);
        g.globalAlpha=alpha;draw(g,k,{x,y:y-up,size,value:d.value,player:d.player,turn:d.turn,...turn});
        used.push([(x-r)*k,(y-up-r)*k,2*r*k,2*r*k],[sx-w/2,sy-w*.36,w,w*.72]);
      }};
    const step=t=>{
      // A screen that stumbles loses time, not a piece of the way: nothing ever jumps.
      if(seen++>1)now+=Math.min(t-last,36);
      last=t;
      g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
      for(const [a,b,c,d] of used)g.clearRect(a-2,b-2,c+4,d+4);
      used=[];
      if(each(now,api)!==false&&box.isConnected)frame=requestAnimationFrame(step);
    };
    (parent||VIEW.home()||document.fullscreenElement||document.body).append(box);
    frame=requestAnimationFrame(step);
    return api;
  }
  // Where dice that lie are in the window.
  const lift=spots=>spots.map(spot=>{
    const r=VIEW.box(spot),el=spot.querySelector('.vd');
    return {...el.vd,x:r.left+r.width/2,y:r.top+r.height/2,size:parseFloat(getComputedStyle(spot).getPropertyValue('--die'))||r.width};
  });

  let live=null;
  const cut=()=>live?.end();
  // Height over the table in the course of a throw (0-1): one flight and ever smaller bounces. Then they roll.
  const HOPS=[[0,.27,1],[.27,.43,.4],[.43,.53,.15],[.53,.59,.05]],ROLLS=.5;
  const height=(u,hops)=>{for(const [a,b,h] of hops)if(u>=a&&u<b){const t=(u-a)/(b-a);return 4*h*t*(1-t);}return 0;};
  // A rolling cube hangs on its sides and falls over its edges.
  const tumble=(deg,much)=>deg-much*Math.sin(4*deg*RAD)/4/RAD;
  // spots: the dice as they will lie (lay). from: rects they leave (the hand), or one rect (a seat). area: the table, a
  // rect of the window they may cross. ms: how long they roll. landed(last): called as each one stops.
  // Returns {done, still}: done resolves when all lie; they then are exactly where the spots are.
  function roll({spots,area,from,ms=1400,parent,landed,hops=HOPS}){
    cut();rest();
    const n=spots.length,quiet=calm(),starts=Array.isArray(from)?from:[],one=Array.isArray(from)?null:from;
    const order=spots.map((_,i)=>i).sort(()=>Math.random()-.5),dice=lift(spots).map((d,k)=>{
      const r=starts[k]||one,time=ms*(n>1?.72+.28*order.indexOf(k)/(n-1):1),side=Math.random()<.5?-1:1;
      return {...d,time,ax0:r?r.left+r.width/2:area.left+area.width/2,ay0:r?r.top+r.height/2:area.top+area.height,
        big:Math.max(1.15,Math.min(2.3,area.height*some(.24,.3)/d.size)),small:starts[k]?starts[k].width/ROOM/d.size:.4,
        // Over a point in the open table, then back to where it comes to lie.
        mx:area.left+area.width*(.1+.8*(order.indexOf(k)+Math.random())/n),my:area.top+area.height*some(.25,.55),up:Math.min(area.height*.2,d.size*1.3),
        spinX:-some(1150,1500),spinY:side*some(500,820),knocks:hops.map(h=>h[1]),side:null,beat:0,down:false};
    });
    let finish;const done=new Promise(ok=>finish=ok);
    const job={end(){if(live!==job)return;live=null;clearTimeout(late);air.end();finish();}};
    const late=setTimeout(()=>job.end(),ms*2+2500);
    live=job;
    play('throw');
    let lying=0;
    const air=sky((t,to)=>{
      for(const d of dice){
        const u=Math.min(1,t/d.time),pan=(d.x/innerWidth-.5)*.8;
        if(quiet){
          // Less motion: the dice stay where they are and only their numbers run, then stop one after another.
          if(u<1&&t-d.beat>85){d.beat=t;d.face=1+Math.floor(Math.random()*6);}
          to.put(u<1?{...d,value:d.face||1}:d,{});
        }else{
          const g=1-Math.pow(1-u,2.5),h=height(u,hops),w=(1-g)*(1-g),m=2*g*(1-g),much=.72*Math.min(1,Math.max(0,(u-.3)/.3)),ax=tumble(d.spinX*Math.pow(1-u,2),much),ay=d.spinY*Math.pow(Math.max(0,1-u/.72),2);
          // On its edge a cube stands higher than on its side.
          const edge=d.size*.16*Math.abs(Math.sin(2*ax*RAD))*(much/.72);
          to.put(d,{x:w*d.ax0+m*d.mx+g*g*d.x,y:w*d.ay0+m*d.my+g*g*d.y,up:d.up*h+edge,z:(1+(d.big-1)*Math.min(1,h+m*.9))*(d.small+(1-d.small)*Math.min(1,u/.16)),dim:Math.min(1,u/.1)*(1-.6*h),ax,ay});
          if(u>=d.knocks[0]){const k=hops.length-d.knocks.length;d.knocks.shift();play('land',{gain:[.8,.45,.25,.14][k],pan,pitch:some(-3,3)});}
          const side=Math.round(ax/90);
          if(u>ROLLS&&d.side!==null&&side!==d.side)play('tip',{gain:.2+.35*u,pan,pitch:some(-2,2)});
          d.side=side;
        }
        if(u>=1&&!d.down){d.down=true;lying++;play('tip',{gain:.5,pan,pitch:some(-4,-1)});landed?.(lying===n);if(lying===n&&!landed)buzz(30);}
      }
      if(lying===n){job.end();return false;}
    },parent);
    air.box.onpointerdown=e=>{e.preventDefault();job.end();};
    return {done,still:ms};
  }

  // old: dice lifted off the felt (lift). to: the small dice they become, as many as were chosen; each is hidden until its
  // own arrives. home: where the others are collected (a rect). wait: how long all of them stay first.
  // Returns how long it takes until the last one lies.
  function carry(old,{value,to,home,wait=0,step=90,ms=620}){
    const mine=old.filter(d=>d.value===value).map((d,i)=>({...d,lit:true,el:to[i],r:to[i]?.getBoundingClientRect(),start:wait+i*step})).filter(d=>d.el),others=old.filter(d=>d.value!==value);
    const away=ms*.6,all=calm()?wait:wait+Math.max(away,(mine.length-1)*step+ms);
    let over=false;const finish=()=>{if(over)return;over=true;air.end();mine.forEach(land);};
    const land=d=>{if(d.down)return;d.down=true;d.el.style.removeProperty('visibility');};
    mine.forEach(d=>{d.el.style.visibility='hidden';});
    const air=sky((t,on)=>{
      for(const d of others){
        const u=Math.max(0,Math.min(1,(t-wait)/away)),e=u*u;
        if(u<1)on.put(d,{x:d.x+(home.left+home.width/2-d.x)*e,y:d.y+(home.top+home.height/2-d.y)*e,z:1-.75*e,alpha:.45*(1-e)});
      }
      for(const d of mine){
        if(d.down)continue;
        const u=Math.max(0,Math.min(1,(t-d.start)/(all===wait?1:ms))),e=u*u*(3-2*u),h=4*e*(1-e),x=d.r.left+d.r.width/2,y=d.r.top+d.r.height/2,end=d.r.width/d.size;
        if(u>=1){land(d);play('set',{gain:.7,pan:(x/innerWidth-.5)*.8,pitch:some(-1.5,1.5)});continue;}
        on.put(d,{x:d.x+(x-d.x)*e,y:d.y+(y-d.y)*e,up:8*(1-e)+h*Math.min(90,40+Math.hypot(x-d.x,y-d.y)*.16),z:1.14+(end-1.14)*e+h*.16,dim:1-.5*h,ay:-360*(1-e)*(u>0),turn:d.turn*(1-e),lit:u<.9});
      }
      if(t>all){finish();return false;}
    });
    air.box.classList.add('carry');
    setTimeout(finish,all*2+1500);
    return all;
  }
  // Shake the dice for as long as the button, or the dice themselves, are held; letting go throws them. A touch held this
  // long gives no click, so the release counts; the button's click stays for the keyboard. Let go elsewhere to keep them.
  function holdToShake(area,ready,hand,go,{start,drop,keys='.rollKey,.vdHand'}={}){
    let held=null;
    area.addEventListener('pointerdown',e=>{
      const on=e.target.closest(keys);
      if(!on||e.button||held||!ready())return;
      e.stopPropagation();
      held={on,id:e.pointerId,r:on.getBoundingClientRect()};on.classList.add('held');
      shake(hand(),true);start?.();
    });
    const end=e=>{
      if(!held||e.pointerId!==held.id)return;
      // Measured where the key was pressed: shaking may make the page move it.
      const {on,r}=held,near=e.type==='pointerup'&&e.clientX>r.left-40&&e.clientX<r.right+40&&e.clientY>r.top-40&&e.clientY<r.bottom+40;
      held=null;on.classList.remove('held');
      // The click that ends this press is spent: with the key gone from under the finger it would touch what lies below.
      const spent=c=>{if(c.detail>0){c.preventDefault();c.stopImmediatePropagation();}};
      addEventListener('click',spent,{capture:true,once:true});setTimeout(()=>removeEventListener('click',spent,true),350);
      if(near&&ready())go(Math.min(1,(performance.now()-((shaking?.since)||performance.now()))/1200));else{rest();drop?.();}
    };
    addEventListener('pointerup',end);addEventListener('pointercancel',end);
    area.addEventListener('contextmenu',e=>{if(e.target.closest(keys))e.preventDefault();});
  }
  // One entry for each seat: the colour of its dice, of their dots, and (marks) six words to stand on the sides instead of dots.
  function colors(list){INKS=list.map(c=>c.ink||c);DOTS=list.map(c=>c.dots||'#fff5de');MARKS.length=0;list.forEach((c,i)=>{MARKS[i]=c.marks;});sheets.length=0;}
  return {holdToShake,colors,synth,set bus(to){bus=to;},set view(to){VIEW=to;},sound:play,die,paint,hand,shake,rest,lay,mark,lift,roll,carry,sky,cut,get busy(){return !!live;},get since(){return shaking?.since||0;},get shaking(){return !!shaking;}};
})();
