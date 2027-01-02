'use strict';
// Las Vegas dice: a hand that can be shaken, a throw over the table, and the way to a casino. The numbers are decided by
// the engine before a throw starts; this file only shows them. Used by the ordinary table, the shared TV screen and the
// phone pad. Every die is drawn on a canvas, whatever flies on one over the page: cubes made of page elements (fifty
// layers for a throw) made a television stumble.
const VegasDice=(()=>{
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
    const to=bus||(typeof cardAudio==='undefined'?null:cardAudio);
    if(!to?.define)return;
    if(!to.voices['dice-'+name])to.define('dice-'+name,SOUNDS[name]);
    to.cue('dice-'+name,more);
  };
  const buzz=ms=>{if(typeof cardAudio!=='undefined'&&cardAudio.haptics===false)return;try{navigator.vibrate?.(ms);}catch{}};

  // ---- One die ------------------------------------------------------------------------------------------------------------
  const INKS=['#bd233a','#1759ae','#edb327','#693e9e','#2b2a33'],PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},SIDE=144;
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
        g.fillStyle=player===2?'#291a12':'#fff5de';g.textAlign='center';g.textBaseline='middle';g.font='900 '+S*(String(word).length>1?.56:.7)+'px Georgia,serif';
        g.shadowColor='#0007';g.shadowBlur=S*.03;g.shadowOffsetY=S*.02;g.fillText(word,S/2,S*.53);
        if(word===6||word===9)g.fillRect(S*.36,S*.84,S*.28,S*.045); // which of the two, however it lies
        return;
      }
      for(const at of PIPS[n]){
        const x=S*(.24+.26*(at%3)),y=S*(.24+.26*Math.floor(at/3));
        g.fillStyle='#0006';g.beginPath();g.arc(x,y,S*.108,0,7);g.fill();
        g.fillStyle=player===2?'#291a12':'#fff5de';g.beginPath();g.arc(x,y+S*.008,S*.097,0,7);g.fill();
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
  // tip: the same over its edges, in the direction head (0 up, then clockwise). lit: how bright its rim shines, 0-1.
  function draw(g,k,{x,y,size,value,player,turn=0,ax=0,ay=0,tip=0,head=0,lit=0}){
    const set=paint(player),[fx,fy]=FRONT[value-1],lean=mul(TILT,rotZ(turn)),over=tip?mul(mul(rotZ(head),rotX(tip)),rotZ(-head)):null,m=mul(over?mul(lean,over):lean,mul(rotX(fx+ax),rotY(fy+ay))),seen=[];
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
      g.globalAlpha=alpha*Math.min(1,+lit);g.lineWidth=size*.07;g.strokeStyle='#ffdf6e';g.beginPath();g.roundRect(-h,-h,size,size,size*.17);g.stroke();g.globalAlpha=alpha;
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
  let halo;
  const glow=()=>{
    if(halo)return halo;
    halo=document.createElement('canvas');halo.width=halo.height=64;
    const g=halo.getContext('2d'),l=g.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'#ffd75e');l.addColorStop(.5,'#ffd75e88');l.addColorStop(1,'#ffd75e00');g.fillStyle=l;g.fillRect(0,0,64,64);
    return halo;
  };
  // A canvas over the page on which each(time) draws until it returns false. Only what was drawn is wiped again.
  // settle: whatever starts to move has often just changed the page, and the browser is late with its next pictures. So
  // the clock stands, with everything drawn where it is, until the pictures come evenly (at most this long).
  function sky(each,parent,settle=0){
    const box=document.createElement('canvas'),[wide,high]=VIEW.size(),k=Math.min(density(),Math.sqrt(2200000/(wide*high)));
    box.className='vdFly';box.setAttribute('aria-hidden','true');
    box.width=Math.round(wide*k);box.height=Math.round(high*k);box.style.width=wide+'px';box.style.height=high+'px';
    const g=box.getContext('2d');let frame=0,last=0,now=0,seen=0,used=[],even=0,born=0;
    const api={box,end(){cancelAnimationFrame(frame);box.remove();},
      // Anything else: paint(g) draws in lengths of the page inside this rect.
      free(x,y,w,h,paint){g.setTransform(k,0,0,k,0,0);g.globalAlpha=1;paint(g);used.push([x*k,y*k,w*k,h*k]);},
      put(d,{x=d.x,y=d.y,z=1,up=0,alpha=1,dim=1,halo=0,...turn}){
        const size=d.size*z,r=size*1.05;
        g.setTransform(1,0,0,1,0,0);g.globalAlpha=alpha*dim;
        const w=size*1.24*k,sx=(x+up*.25)*k,sy=(y+size*.2+up*.3)*k;
        g.drawImage(shadow(),sx-w/2,sy-w*.36,w,w*.72);
        if(halo>.01){const l=size*2*k;g.globalAlpha=alpha*halo;g.drawImage(glow(),x*k-l/2,(y-up)*k-l/2,l,l);used.push([x*k-l/2,(y-up)*k-l/2,l,l]);}
        g.globalAlpha=alpha;draw(g,k,{x,y:y-up,size,value:d.value,player:d.player,turn:d.turn,...turn});
        used.push([(x-r)*k,(y-up-r)*k,2*r*k,2*r*k],[sx-w/2,sy-w*.36,w,w*.72]);
      }};
    const step=t=>{
      // A screen that stumbles loses time, not a piece of the way: nothing ever jumps.
      const gap=t-last;
      if(!seen++)born=t;
      else if(settle){even=gap<24?even+1:0;if(even>2||t-born>settle)settle=0;}
      else now+=Math.min(gap,36);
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
  // A throw, in parts of its time (0-1): one flight and a small bounce, then from AIR on they roll.
  const AIR=.38,HOPS=[[0,.25,1],[.25,AIR,.2]];
  const height=u=>{for(const [a,b,h] of HOPS)if(u>=a&&u<b){const t=(u-a)/(b-a);return 4*h*t*(1-t);}return 0;};
  // How a cube rolls to its end, reckoned once: it slows down climbing over an edge and falls onto the next side, loses
  // some of its swing with every side it lands on, and when that no longer carries it over, it rocks back and lies.
  // at: how far it still has to turn, for every part of the time; hits: when a side meets the table, and how hard.
  const STEPS=240,PULL=9000;
  let ways;
  function way(swing){
    const dt=1/3000,path=[],hits=[];let a=0,w=swing,t=0,rocks=0;
    const fall=(x,v)=>v-PULL*(Math.cos(x*RAD)-Math.sin(x*RAD))*dt;
    while(t<3){
      const side=Math.floor(a/90+1e-9)*90;
      if(!rocks){
        w=fall(a-side,w);const b=a+w*dt;t+=dt;
        if(b<side+90){a=b;path.push(a);continue;}
        a=side+90;hits.push([t,Math.min(1,w/swing)]);w*=.72;path.push(a);
        if(w*w/2<PULL*(Math.SQRT2-1)/RAD){rocks=-1;w*=.82;}
      }else{
        // On its last side: up on one edge, back, a little less on the other edge, and still.
        if(w<45)break;
        let x=0,v=w;rocks=-rocks;
        do{v=fall(x,v);x+=v*dt;t+=dt;path.push(a+rocks*Math.max(0,x));}while(x>0);
        hits.push([t,Math.min(.35,-v/swing)]);w=-v*.5;
      }
    }
    const roll=1-AIR,fly=swing*t/roll,at=Float32Array.from({length:STEPS+1},(_,i)=>{
      const u=i/STEPS;
      return (u<AIR?(u-AIR)*fly:path[Math.min(path.length-1,Math.floor((u-AIR)/roll*path.length))]||0)-a;
    });
    at[STEPS]=0;
    return {at,hits:hits.map(([x,hard])=>[AIR+x/t*roll,hard])};
  }
  const along=(at,u)=>{const x=Math.min(1,Math.max(0,u))*STEPS,i=Math.min(STEPS-1,Math.floor(x));return at[i]+(at[i+1]-at[i])*(x-i);};
  // A turn of the cube in lengths of its edge: without slipping at the end, skidding a little when it has just landed.
  const travel=deg=>Math.sign(deg)*3.9*(1-Math.exp(-Math.abs(deg)/420));
  // spots: the dice as they will lie (lay). from: rects they leave (the hand), or one rect (a seat). area: the table, a
  // rect of the window they may cross. ms: how long they roll. landed(last): called as each one stops.
  // Returns {done, still}: done resolves when all lie; they then are exactly where the spots are.
  function roll({spots,area,from,ms=1400,parent,landed}){
    cut();rest();
    const n=spots.length,quiet=calm(),starts=Array.isArray(from)?from:[],one=Array.isArray(from)?null:from;
    ways??=[1840,1900,1960,2020,2080,2140].map(way);
    const order=spots.map((_,i)=>i).sort(()=>Math.random()-.5),lying0=lift(spots),cx=lying0.reduce((t,d)=>t+d.x,0)/n,cy=lying0.reduce((t,d)=>t+d.y,0)/n,dice=lying0.map((d,k)=>{
      const r=starts[k]||one,time=ms*(n>1?.76+.24*order.indexOf(k)/(n-1):1),side=Math.random()<.5?-1:1,{at,hits}=ways[Math.floor(Math.random()*ways.length)];
      const ax0=r?r.left+r.width/2:area.left+area.width/2,ay0=r?r.top+r.height/2:area.top+area.height,far=Math.hypot(d.x-ax0,d.y-ay0)||1;
      // They roll apart: each in the one of its four directions that leads away from the others and from the hand, and
      // for which there is table enough.
      const length=-travel(along(at,AIR))*d.size,edge=d.size*.6;let best=null;
      for(const head of [0,90,180,270]){
        const a=(head+d.turn)*RAD,dx=Math.sin(a),dy=-Math.cos(a),x=d.x-dx*length,y=d.y-dy*length;
        const out=Math.max(0,area.left+edge-x,x-area.left-area.width+edge)+Math.max(0,area.top+edge-y,y-area.top-area.height+edge);
        const good=((d.x-cx)*dx+(d.y-cy)*dy)/d.size+((d.x-ax0)*dx+(d.y-ay0)*dy)/far+Math.random()*.6-out/d.size*3;
        if(!best||good>best.good)best={good,head,dx,dy,x,y};
      }
      const reach=Math.hypot(best.x-ax0,best.y-ay0),push=Math.min(reach*1.4,(travel(along(at,AIR+.02))-travel(along(at,AIR)))/.02*AIR*d.size);
      return {...d,...best,time,at,hits:hits.slice(),ax0,ay0,push,
        big:Math.max(1.15,Math.min(2.3,area.height*some(.24,.3)/d.size)),small:starts[k]?starts[k].width/ROOM/d.size:.4,
        up:Math.min(area.height*.2,d.size*1.3),spinX:-some(200,420),spinY:side*some(260,520),knocks:HOPS.map(h=>h[1]),beat:0,down:false,endX:d.x,endY:d.y};
    }).sort((a,b)=>a.time-b.time); // those that lie are drawn below those that still roll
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
          to.put({...d,x:d.endX,y:d.endY,value:u<1?d.face||1:d.value},{});
        }else{
          const tip=along(d.at,u),h=height(u),spin=Math.pow(Math.max(0,1-u/(AIR+.04)),2);let x,y;
          if(u<AIR){
            // A bow from the hand to where it starts to roll, already in that direction and as fast.
            const s=u/AIR,s2=s*s,s3=s2*s,p=2*s3-3*s2+1,q=s3-2*s2+s,r=3*s2-2*s3,o=s3-s2;
            x=p*d.ax0+q*(d.x-d.ax0)*1.5+r*d.x+o*d.push*d.dx;y=p*d.ay0+q*(d.y-d.ay0)*1.5+r*d.y+o*d.push*d.dy;
          }else{const left=travel(tip)*d.size;x=d.endX+d.dx*left;y=d.endY+d.dy*left;}
          // On its edge a cube stands higher than on its side.
          const on=((tip%90)+90)%90*RAD,edge=u<AIR?0:d.size*.38*(Math.sin(on)+Math.cos(on)-1);
          to.put(d,{x,y,up:d.up*h+edge,z:(1+(d.big-1)*h)*(d.small+(1-d.small)*Math.min(1,u/.16)),dim:Math.min(1,u/.1)*(1-.6*h),tip,head:d.head,ax:d.spinX*spin,ay:d.spinY*spin});
          if(u>=d.knocks[0]){const k=HOPS.length-d.knocks.length;d.knocks.shift();play('land',{gain:[.8,.35][k],pan,pitch:some(-3,3)});}
          // Every side that meets the table is heard as hard as it falls.
          if(d.hits.length&&u>=d.hits[0][0]){const [,hard]=d.hits.shift();play('tip',{gain:.12+.6*hard,pan,pitch:some(-2,2)});}
        }
        if(u>=1&&!d.down){d.down=true;lying++;if(quiet)play('tip',{gain:.5,pan,pitch:some(-4,-1)});landed?.(lying===n);if(lying===n&&!landed)buzz(30);}
      }
      if(lying===n){job.end();return false;}
    },parent);
    air.box.onpointerdown=e=>{e.preventDefault();job.end();};
    return {done,still:ms};
  }

  // old: dice lifted off the felt (lift), chosen ones as mark shows them. to: the small dice they become, as many as were
  // chosen; each is hidden until its own arrives. home: where the others are collected (a rect). wait: how long all of
  // them stay first. done: called when the last one lies. Returns about how long that takes.
  const SETTLE=300,MELT=150;
  function carry(old,{value,to,home,wait=0,step=90,ms=620,done}){
    const mine=old.filter(d=>d.value===value).map((d,i)=>({...d,el:to[i],r:to[i]?.getBoundingClientRect(),start:wait+i*step})).filter(d=>d.el),others=old.filter(d=>d.value!==value);
    const away=ms*.6,all=calm()?wait:wait+Math.max(away,(mine.length-1)*step+ms+MELT);
    let over=false;const finish=()=>{if(over)return;over=true;air.end();mine.forEach(land);done?.();};
    const land=d=>{d.el.style.removeProperty('visibility');};
    // No start, no stop and no change of speed that could be seen as one.
    const glide=u=>u*u*u*(u*(u*6-15)+10);
    mine.forEach(d=>{d.el.style.visibility='hidden';});
    const air=sky((t,on)=>{
      for(const d of others){
        const u=Math.max(0,Math.min(1,(t-wait)/away)),e=u*u;
        if(u<1)on.put(d,{x:d.x+(home.left+home.width/2-d.x)*e,y:d.y+(home.top+home.height/2-d.y)*e,z:1-.75*e,alpha:.45*(1-e)});
      }
      for(const d of mine){
        const past=t-d.start-ms;
        if(past>=MELT)continue;
        const u=Math.max(0,Math.min(1,(t-d.start)/(all===wait?1:ms))),e=glide(u),h=Math.sin(Math.PI*e),x=d.r.left+d.r.width/2,y=d.r.top+d.r.height/2,end=d.r.width/d.size;
        if(u>=1&&!d.down){d.down=true;land(d);play('set',{gain:.7,pan:(x/innerWidth-.5)*.8,pitch:some(-1.5,1.5)});}
        // It leans into its way, and melts into the small die that lies on the card.
        on.put(d,{x:d.x+(x-d.x)*e,y:d.y+(y-d.y)*e,up:8*(1-e)+h*Math.min(70,24+Math.hypot(x-d.x,y-d.y)*.12),z:1.14+(end-1.14)*e+h*.1,dim:1-.5*h,ax:16*h,turn:d.turn*(1-e),lit:1-e*e,halo:Math.max(0,1-e*3),alpha:past>0?1-past/MELT:1});
      }
      if(t>all){finish();return false;}
    },null,calm()?0:SETTLE);
    air.box.classList.add('carry');
    setTimeout(finish,all*2+1500);
    return all+(all===wait?0:60);
  }
  return {set bus(to){bus=to;},set view(to){VIEW=to;},sound:play,die,paint,hand,shake,rest,lay,mark,lift,roll,carry,sky,cut,get busy(){return !!live;},get since(){return shaking?.since||0;},get shaking(){return !!shaking;}};
})();
