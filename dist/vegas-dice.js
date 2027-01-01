'use strict';
// Las Vegas dice: a hand that can be shaken, and a throw over the table. The numbers are decided by the engine before a
// throw starts; this file only shows them. Used by the ordinary table, the shared TV screen and the phone pad.
const VegasDice=(()=>{
  // The turn of a cube that brings each number to the front.
  const FACING={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const facing=(n,x=0,y=0)=>'rotateX('+(FACING[n][0]+x)+'deg) rotateY('+(FACING[n][1]+y)+'deg)';
  const some=(a,b)=>a+Math.random()*(b-a);
  const knock=(gain,pan=0,rate=1)=>{if(typeof cardAudio!=='undefined'&&cardAudio.voices?.['contact-110'])cardAudio.cue('contact-110',{gain,pan,rate});};
  const buzz=ms=>{if(typeof cardAudio!=='undefined'&&cardAudio.haptics===false)return;try{navigator.vibrate?.(ms);}catch{}};
  // value 1-6, seat 0-4
  function die(value,player,size){
    const el=document.createElement('span');
    el.className='vd';el.dataset.player=player;el.dataset.value=value;el.setAttribute('aria-hidden','true');
    if(size)el.style.setProperty('--die',size+'px');
    el.innerHTML='<span class="tilt"><span class="cube">'+[1,2,3,4,5,6].map(n=>'<i data-n="'+n+'"'+(n===value?' data-top':'')+'>'+'<b></b>'.repeat(n)+'</i>').join('')+'</span></span>';
    el.querySelector('.cube').style.transform=facing(value);
    return el;
  }

  // ---- The hand ---------------------------------------------------------------------------------------------------------
  function hand(count,player,size){
    const box=document.createElement('span');
    box.className='vdHand';
    box.style.setProperty('--die',size);
    for(let i=0;i<count;i++){const d=die(i*5%6+1,player);d.style.setProperty('--turn',(i%2?8:-7)+'deg');box.append(d);}
    return box;
  }
  let shaking=null;
  function shake(box,loud=true){
    if(shaking?.box===box)return;
    rest();
    const dice=[...box.querySelectorAll('.vd')],moves=[];
    const now=shaking={box,since:performance.now(),end(){clearInterval(beat);moves.forEach(m=>m.cancel());}};
    if(!calm())dice.forEach((d,i)=>{
      const steps=Array.from({length:7},()=>({transform:'translate('+some(-9,9)+'px,'+some(-13,5)+'px) rotate('+some(-25,25)+'deg)'}));
      moves.push(d.animate([...steps,steps[0]],{duration:470+i*23,iterations:Infinity}));
      const a=Math.random()*360;
      moves.push(d.querySelector('.cube').animate([{transform:'rotateX('+a+'deg) rotateY(0deg)'},{transform:'rotateX('+(a+720)+'deg) rotateY('+(i%2?360:-360)+'deg)'}],{duration:620+i*31,iterations:Infinity}));
    });
    const tick=()=>{
      if(!box.isConnected){rest();return;}
      if(loud){knock(some(.1,.24),some(-.4,.4),some(.85,1.25));buzz(14);}
      if(calm())dice.forEach(d=>{d.querySelector('.cube').style.transform=facing(1+Math.floor(Math.random()*6));});
    };
    const beat=setInterval(tick,95);tick();
    return now;
  }
  // Ends the shaking; how long it lasted, in milliseconds.
  function rest(){
    const was=shaking;shaking=null;
    if(!was)return 0;
    was.end();return performance.now()-was.since;
  }

  // ---- The throw --------------------------------------------------------------------------------------------------------
  // Where the dice come to lie at the end: in rows, those of one number together, as large as the table allows.
  function rows(values,W,H,most){
    const groups=[...new Set(values)].sort((a,b)=>a-b).map(v=>({v,n:values.filter(x=>x===v).length}));
    for(let size=most;;size-=2){
      const gap=size*.16,between=size*.62,wide=g=>Math.max(size*1.25,g.n*size+(g.n-1)*gap),lines=[[]];
      let x=0;
      for(const g of groups){
        if(x&&x+between+wide(g)>W){lines.push([]);x=0;}
        x+=(x?between:0)+wide(g);lines.at(-1).push(g);
      }
      const tall=lines.length*size*1.95;
      if(size>22&&(tall>H||groups.some(g=>wide(g)>W)))continue;
      const spots=new Map(),labels=[];
      lines.forEach((line,r)=>{
        let left=(W-line.reduce((a,g)=>a+wide(g),0)-between*(line.length-1))/2;
        const y=(H-tall)/2+size*.62+r*size*1.95;
        for(const g of line){
          const from=left+(wide(g)-(g.n*size+(g.n-1)*gap))/2+size/2;
          spots.set(g.v,Array.from({length:g.n},(_,i)=>[from+i*(size+gap),y]));
          labels.push({v:g.v,n:g.n,x:left+wide(g)/2,y:y+size*.72});
          left+=wide(g)+between;
        }
      });
      return {size,spots,labels};
    }
  }
  let live=null;
  const cut=()=>live?.end();
  // values: 1-6 each. area: the table (a rect of the window). from: rects the dice leave (the hand), or one rect (a seat).
  // ms: how long they roll. hold: how long the sorted result stays. into: gives the rects they end on; without it they fade.
  // Returns {done, still}: done resolves when the throw has left the screen, still is the time until every die lies.
  function roll({values,player,area,from,into,ms=1400,hold=650,name='',seat='',parent}){
    cut();rest();
    const n=values.length,W=area.width,H=area.height,quiet=calm();
    const box=document.createElement('div');
    box.className='vdThrow';box.setAttribute('aria-hidden','true');
    Object.assign(box.style,{left:area.left+'px',top:area.top+'px',width:W+'px',height:H+'px'});
    const top=name?46:8,plan=rows(values,W*.95,H-top-8,Math.min(170,H*.3,W*.24)),size=plan.size;
    box.style.setProperty('--die',size+'px');box.style.setProperty('--seat',seat);
    box.innerHTML='<div class="shade"></div>';
    if(name)box.append(Object.assign(document.createElement('p'),{className:'who',textContent:name}));
    const timers=[],later=(t,f)=>timers.push(setTimeout(f,t));
    let finish;const job={end(){if(live!==job)return;live=null;timers.forEach(clearTimeout);box.remove();finish();}};
    const done=new Promise(ok=>finish=ok);
    live=job;
    box.onpointerdown=e=>{e.preventDefault();job.end();};
    // Scattered over the table, one die to a cell, so none comes to lie on another.
    const cols=Math.max(1,Math.min(n,Math.floor(W*.94/(size*1.3)),Math.ceil(Math.sqrt(n*W/(H-top))))),lines=Math.ceil(n/cols);
    const stepX=Math.min(W*.92/cols,size*2.2),stepY=Math.min((H-top)*.94/lines,size*1.9);
    const cells=Array.from({length:n},(_,i)=>{const r=Math.floor(i/cols),inRow=r===lines-1?n-cols*r:cols;return [W/2+(i%cols-(inRow-1)/2)*stepX,top+(H-top)/2+(r-(lines-1)/2)*stepY];});
    for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
    const starts=Array.isArray(from)?from:[],one=Array.isArray(from)?null:from;
    const used=new Map(),dice=values.map((v,i)=>{
      const k=used.get(v)||0;used.set(v,k+1);
      const el=die(v,player),shadow=document.createElement('span'),end=plan.spots.get(v)[k];
      shadow.className='vdShadow';el.style.setProperty('--turn',some(-10,10)+'deg');
      const r=starts[i]||one,at=r?[r.left+r.width/2-area.left,r.top+r.height/2-area.top]:[W/2,H+size];
      return {el,shadow,v,at,small:starts[i]?r.width/size:.3,cell:[cells[i][0]+some(-.09,.09)*size,cells[i][1]+some(-.09,.09)*size],end:[end[0]+W*.025,end[1]+top]};
    });
    box.append(...dice.map(d=>d.shadow),...dice.map(d=>d.el));
    (parent||document.fullscreenElement||document.body).append(box);
    const put=([x,y],z=1,up=0)=>'translate('+(x-size/2)+'px,'+(y-size/2-up)+'px) scale('+z+')';
    const order=dice.map((_,i)=>i).sort(()=>Math.random()-.5);
    const lie=(d,i)=>{
      d.el.classList.add('still');
      knock(.34,(d.cell[0]/W-.5)*.8,some(.9,1.1));
      if(i===n-1)buzz(30);
    };
    if(typeof cardAudio!=='undefined')cardAudio.cue('roll');
    if(quiet){
      // Less motion: the dice stay where they are and only their numbers run, then stop one after another.
      dice.forEach((d,i)=>{
        const cube=d.el.querySelector('.cube'),stop=ms*(.5+.5*(i+1)/n);
        d.el.style.transform=put(d.end);d.shadow.style.opacity=0;
        const spin=setInterval(()=>{if(!box.isConnected)return clearInterval(spin);cube.style.transform=facing(1+Math.floor(Math.random()*6));},85);
        later(stop,()=>{clearInterval(spin);cube.style.transform=facing(d.v);lie(d,i);});
      });
    }else{
      box.querySelector('.shade').animate([{opacity:0},{opacity:1}],{duration:200});
      order.forEach((k,i)=>{
        const d=dice[k],time=ms*(.66+.34*(i+1)/n),[ax,ay]=d.at,[bx,by]=d.cell,way=t=>[ax+(bx-ax)*t,ay+(by-ay)*t];
        const high=Math.min(H*.3,size*1.7)*some(.8,1.15),side=Math.random()<.5?-1:1,fall='cubic-bezier(.45,0,1,.75)',rise='cubic-bezier(0,.35,.55,1)';
        d.el.animate([
          {transform:put(way(0),d.small),easing:rise},
          {transform:put(way(.34),1.3,high),offset:.2,easing:fall},
          {transform:put(way(.62),1),offset:.38,easing:rise},
          {transform:put(way(.8),1.13,high*.42),offset:.52,easing:fall},
          {transform:put(way(.92),1),offset:.66,easing:rise},
          {transform:put(way(.97),1.03,high*.1),offset:.74,easing:fall},
          {transform:put(way(1),1),offset:.84},{transform:put(way(1),1)},
        ],{duration:time,fill:'both'});
        const under=(t,z,o)=>({transform:put([way(t)[0],way(t)[1]+size*.3],z),opacity:o});
        d.shadow.animate([under(0,.3,0),{...under(.34,1.5,.35),offset:.2},{...under(.62,1.15,.9),offset:.38},{...under(.8,1.35,.5),offset:.52},{...under(.92,1.15,.9),offset:.66},{...under(1,1.15,.9),offset:.84},under(1,1.15,.9)],{duration:time,fill:'both'});
        // It keeps turning after the last bounce and tips over onto its number.
        const turn=d.el.querySelector('.cube').animate([
          {transform:facing(d.v,-1170,side*990),easing:'linear'},
          {transform:facing(d.v,-430,side*300),offset:.52,easing:'cubic-bezier(.2,.5,.45,1)'},
          {transform:facing(d.v,-62,side*26),offset:.84,easing:'cubic-bezier(.5,0,.4,1)'},
          {transform:facing(d.v,7,0),offset:.95},{transform:facing(d.v)},
        ],{duration:time,fill:'both'});
        for(const [t,g] of [[.38,.5],[.66,.3]])later(time*t,()=>knock(g,(bx/W-.5)*.8,some(.85,1.15)));
        turn.onfinish=()=>{if(live===job)lie(d,i);};
      });
    }
    const sort=quiet?0:Math.min(340,ms*.25),pause=quiet?60:Math.min(260,ms*.18),sorted=ms+pause+sort;
    if(!quiet)later(ms+pause,()=>dice.forEach(d=>{
      const move={duration:sort,fill:'both',easing:'cubic-bezier(.3,0,.2,1)'};
      d.el.animate([{transform:put(d.cell)},{transform:put(d.end)}],move);
      d.shadow.animate([{transform:put([d.cell[0],d.cell[1]+size*.3],1.15)},{transform:put([d.end[0],d.end[1]+size*.3],1.15)}],move);
    }));
    later(sorted,()=>{
      for(const g of plan.labels){
        const p=document.createElement('p');
        p.className='sum';p.innerHTML='<b>'+g.v+'</b>번 × '+g.n;
        box.append(p);
        const at='translate('+(g.x+W*.025-p.offsetWidth/2)+'px,'+(g.y+top)+'px)';
        p.style.transform=at;
        if(!quiet)p.animate([{opacity:0,transform:at+' scale(.5)'},{opacity:1,transform:at+' scale(1.15)',offset:.7},{opacity:1,transform:at}],{duration:220});
      }
    });
    const out=quiet?0:260;
    later(sorted+hold,()=>{
      if(quiet)return;
      const spots=into?.()||[],usedSpots=new Set();
      box.querySelectorAll('.sum,.who,.shade').forEach(e=>e.animate([{opacity:1},{opacity:0}],{duration:out*.8,fill:'both'}));
      dice.forEach(d=>{
        d.shadow.animate([{opacity:.9},{opacity:0}],{duration:90,fill:'both'});
        const k=spots.findIndex((s,j)=>s.value===d.v&&!usedSpots.has(j)&&s.rect.width),s=spots[k];
        usedSpots.add(k);
        if(s)d.el.animate([{transform:put(d.end)},{transform:put([s.rect.left+s.rect.width/2-area.left,s.rect.top+s.rect.height/2-area.top],s.rect.width/size)}],{duration:out,fill:'both',easing:'cubic-bezier(.4,0,.3,1)'});
        else d.el.animate([{opacity:1},{opacity:0}],{duration:out*.8,fill:'both'});
      });
      box.style.overflow='visible';
    });
    later(sorted+hold+out,()=>job.end());
    return {done,still:sorted};
  }
  return {die,hand,shake,rest,roll,cut,facing,get busy(){return !!live;},get since(){return shaking?.since||0;},get shaking(){return !!shaking;}};
})();
