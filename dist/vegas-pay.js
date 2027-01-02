'use strict';
// The end of a round in Las Vegas, one casino after the other, on the ordinary table and on the shared TV screen:
//   0. everything stays as it lies for a while, so that all can see who has how many dice where,
//   1. dice of equal number rise over their casino, shake and go back to their owners,
//   2. the most dice and their bill shine where they lie, rise to the middle of the table together and stay there; lights
//      run round the winner like round a winning slot machine, slower and slower, while both glide over, and all of them
//      blink when they arrive (again for every further bill that is won here),
//   3. the dice that won nothing go home as well.
// The engine has settled everything before; this file only shows it. It uses the dice and the canvas of vegas-dice.js.
const VegasPay=(()=>{
  const LONGEST=52000; // the phones wait for the end, and nobody waits longer than this
  const smooth=u=>u<=0?0:u>=1?1:u*u*u*(u*(u*6-15)+10),part=(u,a,b)=>smooth((u-a)/(b-a)),mix=(a,b,e)=>a+(b-a)*e;
  const middle=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
  let job=null;
  const casino=f=>document.querySelectorAll('.casino')[f],seat=i=>document.querySelectorAll('#seats .seat')[i];
  const home=i=>middle((seat(i).querySelector('.reserve')||seat(i)).getBoundingClientRect());
  const groups=c=>{
    const all=c.counts.map((n,i)=>({i,n})).filter(x=>x.n),tied=all.filter(x=>all.some(y=>y!==x&&y.n===x.n));
    return {tied,rest:all.filter(x=>!tied.includes(x)&&!c.winners.includes(x.i))};
  };
  // All steps with their length, in the pace of the game.
  function plan(casinos){
    const list=[{kind:'look',ms:800}];
    casinos.forEach((c,f)=>{
      const {tied,rest}=groups(c);
      if(!c.counts.some(Boolean))return;
      list.push({kind:'open',f,ms:420});
      if(tied.length)list.push({kind:'tie',f,seats:tied,ms:1250});
      c.winners.forEach((i,j)=>list.push({kind:'win',f,i,j,n:c.counts[i],value:c.notes[j],ms:j?1550:1750,rest:j===c.winners.length-1?rest:[]}));
      list.push({kind:'close',f,ms:140});
    });
    const whole=list.reduce((t,s)=>t+GameSpeed.ms(s.ms),0),k=Math.min(1,LONGEST/Math.max(1,whole));
    for(const s of list)s.ms=GameSpeed.ms(s.ms)*k;
    return list;
  }
  // The shine of one lamp in the colour of a seat.
  const lamps={};
  const lampOf=ink=>{
    if(lamps[ink])return lamps[ink];
    const c=lamps[ink]=document.createElement('canvas');c.width=c.height=48;
    const g=c.getContext('2d'),l=g.createRadialGradient(24,24,0,24,24,24);l.addColorStop(0,'#fff6c8');l.addColorStop(.2,'#ffd75ecc');l.addColorStop(.45,ink+'66');l.addColorStop(1,ink+'00');g.fillStyle=l;g.fillRect(0,0,48,48);
    return c;
  };
  // after: milliseconds until the last dice have arrived on their casino. Returns when everything is paid, in milliseconds.
  function start(game,{after,purse,area}){
    end();
    const steps=plan(game.casinos),wait=after+200,held=game.players.map(p=>p.bills.slice()),board=document.getElementById('casinos');
    for(const c of game.casinos)for(const i of c.winners)held[i].pop();
    held.forEach((bills,i)=>purse(i,bills));
    board.classList.add('paying');
    const tell=Object.assign(document.createElement('p'),{className:'payTell'});tell.hidden=true;
    const host=document.fullscreenElement||document.body;host.append(tell);
    let at=-1,from=wait,now=null,ghost=null;
    const say=(text,x,y)=>{tell.textContent=text;tell.hidden=false;const w=tell.offsetWidth/2+6;tell.style.left=Math.max(w,Math.min(innerWidth-w,x))+'px';tell.style.top=Math.max(18,y)+'px';};
    // The dice of a seat on a casino, taken off the card.
    const take=(f,i)=>[...casino(f).querySelectorAll('[data-stack="'+i+'"] .vegas-held')].map(el=>{
      const r=el.getBoundingClientRect();el.style.visibility='hidden';
      return {...middle(r),size:r.width,value:f+1,player:i,turn:0};
    });
    const arrive=(i,n)=>{const spare=seat(i).querySelector('.reserve');for(let k=0;k<n;k++)spare.append(vegasPicture('die-p'+i+'-1','','reserve-cube'));};
    // A die on its way: a point and a size, without a jump at either end.
    const fly=(on,d,a,b,e,more={})=>on.put({...d,size:mix(a.size,b.size,e)},{x:mix(a.x,b.x,e),y:mix(a.y,b.y,e),up:Math.sin(Math.PI*e)*(more.arc||0),...more});
    // Lights round a seat. turn: how far they have run (1 is once round); blink: 0 while they run, then all go on and off.
    const lights=(on,i,turn,show,blink)=>{
      const r=seat(i).getBoundingClientRect(),grow=3,x=Math.max(5,r.left-grow),y=Math.max(5,r.top-grow),w=Math.min(innerWidth-5,r.right+grow)-x,h=Math.min(innerHeight-5,r.bottom+grow)-y,round=2*(w+h),n=Math.max(12,Math.round(round/15/4)*4),big=Math.max(2.1,Math.min(3.6,h/16)),lamp=lampOf(colors[i]);
      on.free(x-16,y-16,w+32,h+32,g=>{
        for(let k=0;k<n;k++){
          let s=k/n*round;
          const at=s<w?[x+s,y]:(s-=w)<h?[x+w,y+s]:(s-=h)<w?[x+w-s,y+h]:[x,y+h-(s-w)];
          // Four runners, each with a tail.
          const behind=((turn*4-k/n*4)%1+1)%1,on=blink?.5+.5*Math.cos(blink*Math.PI*2+(k%2)*Math.PI*(blink<1.99?1:0)):Math.pow(1-behind,2.6),size=big*(1+.5*on);
          g.globalAlpha=show*(.25+.75*on);g.fillStyle=on>.5?'#fff8dc':'#b98a35';g.beginPath();g.arc(at[0],at[1],size*.72,0,7);g.fill();
          if(on>.06){g.globalAlpha=show*on;g.drawImage(lamp,at[0]-size*3.2,at[1]-size*3.2,size*6.4,size*6.4);}
        }
      });
    };
    const back=(on,d,a,e,delay=0)=>{const u=smooth((e-delay)/(1-delay)),h=home(d.player);if(u<1)fly(on,d,a,{...h,size:15},u,{arc:34,ax:18*Math.sin(Math.PI*u),alpha:u>.96?(1-u)*25:1});};
    const scene={
      look:()=>()=>{},
      open:s=>{casino(s.f).classList.add('aim');board.classList.add('aiming');tell.hidden=true;return ()=>{};},
      close:s=>{casino(s.f).classList.remove('aim');casino(s.f).classList.add('paid');tell.hidden=true;return ()=>{};},
      tie(s){
        const mat=casino(s.f).querySelector('.night-mat').getBoundingClientRect(),c=middle(mat),most=Math.max(...s.seats.map(x=>x.n));
        const size=Math.min(area().width/16,mat.width/Math.max(2.2,most*1.12),mat.width*.34),dice=s.seats.flatMap((x,row)=>take(s.f,x.i).map((d,k)=>({...d,to:{x:c.x+(k-(x.n-1)/2)*size*1.14,y:c.y+(row-(s.seats.length-1)/2)*size*1.3+size*.3,size}})));
        const equal=[...new Set(s.seats.map(x=>x.n))].sort((a,b)=>b-a);
        say(equal.map(n=>n+'개').join(', ')+' 동수 · 돌려받습니다',c.x,mat.bottom+14);
        VegasDice.sound('rattle',{gain:.9});
        let left=false;
        return (u,on)=>{
          const e=part(u,0,.26),no=Math.sin(Math.max(0,u-.34)/.2*Math.PI*6)*(u>.34&&u<.54?size*.09:0),go=Math.max(0,(u-.6)/.4);
          if(u>.6&&!left){left=true;tell.hidden=true;VegasDice.sound('throw',{gain:.5});}
          dice.forEach((d,k)=>u<.6?fly(on,d,d,d.to,e,{up:6*e,arc:0,x:mix(d.x,d.to.x,e)+no}):back(on,d,d.to,go,(k%4)*.06));
        };
      },
      win(s){
        const room=area(),c=middle(room),slip=casino(s.f).querySelectorAll('[data-slip]')[s.j],bill=slip.querySelector('.vegas-bill').getBoundingClientRect();
        const wide=Math.min(room.width*.5,room.height*.95,300),tall=wide*bill.height/bill.width,size=Math.min(room.height*.3,room.width*.86/s.n/1.14,72);
        const mid={x:c.x,y:c.y-size*.62},row=mid.y+tall/2+size*.78;
        const dice=take(s.f,s.i).map((d,k)=>({...d,to:{x:c.x+(k-(s.n-1)/2)*size*1.14,y:row,size}})),rest=s.rest.flatMap(x=>take(s.f,x.i)),p=middle(bill);
        ghost=document.createElement('span');const card=document.createElement('span');
        ghost.className='billGhost';ghost.setAttribute('aria-hidden','true');
        // Drawn in its largest size, so that it is never blurred.
        Object.assign(ghost.style,{left:-wide/2+'px',top:-tall/2+'px',width:wide+'px',height:tall+'px','--ink':'inherit'});
        const face=slip.querySelector('.vegas-bill').cloneNode(true);face.querySelector('b').style.fontSize=wide*.13+'px';
        card.append(face,billBack());ghost.append(card);host.append(ghost);slip.style.opacity=0;
        const mine=ghost;
        say(name(s.i)+' · '+s.n+'개 · '+(s.j+1)+'위',c.x,mid.y-tall/2-16);tell.style.setProperty('--seat',colors[s.i]);tell.classList.add('winner');
        VegasDice.sound('chosen');
        let left=false,purseAt=null;
        // Parts of the step: shine where they lie, rise, stay, glide over, and lights.
        const SHINE=.17,UP=.38,GO=.5,THERE=.8;
        return (u,on)=>{
          const e=part(u,SHINE,UP),go=part(u,GO,THERE),glow=part(u,0,SHINE*.6);
          if(u>GO&&!left){left=true;tell.hidden=true;purseAt=middle(seat(s.i).querySelector('.purse').getBoundingClientRect());VegasDice.sound('throw',{gain:.6});}
          const x=go?mix(mid.x,purseAt.x,go):mix(p.x,mid.x,e),y=go?mix(mid.y,purseAt.y,go):mix(p.y,mid.y,e),z=go?mix(1,34/wide,go):mix(bill.width/wide*(1+.22*glow),1,e);
          mine.style.transform='translate('+x.toFixed(2)+'px,'+(y-Math.sin(Math.PI*go)*30).toFixed(2)+'px) scale('+z.toFixed(4)+')';
          card.style.transform='rotateY('+(180*part(u,GO+.06,THERE-.03)).toFixed(1)+'deg)';
          dice.forEach((d,k)=>{
            if(u<GO)fly(on,d,{...d,size:d.size*(1+.35*glow)},d.to,part(u,SHINE+k*.008,UP+k*.008),{lit:glow,halo:glow*(1-e)*.9,arc:26});
            else back(on,d,d.to,Math.min(1,(u-GO)/(THERE-GO)),(k%4)*.05);
          });
          rest.forEach((d,k)=>u<GO?on.put(d,{}):back(on,d,d,Math.min(1,(u-GO)/(THERE-GO)),(k%4)*.06));
          if(u>=THERE)arrived(s);
          // They start with the dice that rise, lose their speed like a wheel, and stop as the bill arrives.
          const run=Math.min(1,Math.max(0,(u-SHINE)/(THERE-SHINE)));
          if(run)lights(on,s.i,2.6*(1-Math.pow(1-run,2)),Math.min(1,run*8)*(u>.96?(1-u)*25:1),u>THERE?(u-THERE)/(1-THERE)*3:0);
        };
      },
    };
    // A bill and its dice have come home: the purse counts it.
    const arrived=s=>{
      if(s.paid)return;
      s.paid=true;ghost?.remove();ghost=null;
      held[s.i].push(s.value);purse(s.i,held[s.i]);arrive(s.i,s.n);for(const x of s.rest)arrive(x.i,x.n);
      seat(s.i).animate?.([{filter:'brightness(1.9)'},{filter:'none'}],{duration:500});
      cardAudio.cue('deal',{gain:.7});cardAudio.cue('coins',{gain:.5,delay:.05});
    };
    const leave={
      tie:s=>{for(const x of s.seats)arrive(x.i,x.n);VegasDice.sound('set',{gain:.6});},
      win:s=>{arrived(s);tell.classList.remove('winner');},
    };
    const mine=job={
      end(){
        if(job!==mine)return;
        job=null;air.end();ghost?.remove();tell.remove();board.classList.remove('paying','aiming');
        document.querySelectorAll('#casinos .casino').forEach(e=>e.classList.remove('aim'));
        document.querySelectorAll('#casinos .vegas-held').forEach(e=>{e.style.visibility='hidden';});
        document.querySelectorAll('#casinos [data-slip]').forEach(e=>{e.style.removeProperty('opacity');});
        game.players.forEach((p,i)=>{if(seat(i)){purse(i,p.bills);const spare=seat(i).querySelector('.reserve');if(!p.left)spare.replaceChildren(...Array.from({length:8},()=>vegasPicture('die-p'+i+'-1','','reserve-cube')));}});
      },
    };
    const air=VegasDice.sky((t,on)=>{
      while(t>=from+(now?now.ms:0)){
        if(now){leave[now.kind]?.(now);from+=now.ms;}
        now=steps[++at];
        if(!now){mine.end();return false;}
        now.draw=scene[now.kind](now);
      }
      if(now)now.draw((t-from)/now.ms,on);
    },null,300);
    air.box.classList.add('carry');
    return wait+steps.reduce((t,s)=>t+s.ms,0);
  }
  const end=()=>job?.end();
  return {start,end,get busy(){return !!job;}};
})();
