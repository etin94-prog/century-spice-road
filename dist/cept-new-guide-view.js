// The page side of cept-new-guide.js: called at the end of every full redraw of an expedition match.
const VoyageGuide=(()=>{
  const seenKey='cept-new-tips',offKey='cept-new-tips-off';
  let seen={},off=false;
  try{seen=JSON.parse(localStorage.getItem(seenKey)||'{}')||{};off=localStorage.getItem(offKey)==='1';}catch{/* Every tip is new. */}
  const keep=()=>{try{localStorage.setItem(seenKey,JSON.stringify(seen));localStorage.setItem(offKey,off?'1':'0');}catch{/* Shown again next time. */}};
  const bubble=el('div',null,'voyage-tip'),words=el('span'),close=btn('알겠어요',()=>{if(current)read(current);current=null;bubble.hidden=true;});
  bubble.setAttribute('role','status');bubble.hidden=true;bubble.append(words,close);
  const mini=btn('',()=>{inspect=-1;document.querySelector('#mapViews [data-zoom="1"]').click();},'mini-map');
  mini.id='miniMap';mini.hidden=true;mini.setAttribute('aria-label','작은 지도 · 누르면 전체 지도를 봅니다');
  const track=el('div',null,'race-track');track.setAttribute('role','img');track.hidden=true;
  viewport.append(track,mini,bubble);
  let current=null,shownAt=0,miniKey='',raceKey='',leader={game:null,seat:-1,late:new Set()};
  const read=key=>{seen[key]=1;keep();};
  const toggle=btn('',()=>{off=!off;if(!off)seen={};keep();paintToggle();$('matchMenu').open=false;if(off){bubble.hidden=true;current=null;}else render();});
  function paintToggle(){toggle.replaceChildren(el('span','?'),' '+(off?'처음 안내 켜기':'처음 안내 끄기'));toggle.firstChild.setAttribute('aria-hidden','true');}
  paintToggle();document.querySelector('#matchMenu .match-menu-items')?.prepend(toggle);
  const hit=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  const box=node=>{if(!node||node.hidden||!node.offsetWidth||getComputedStyle(node).visibility==='hidden')return null;return node.getBoundingClientRect();};
  function paintTip(choices,local){
    const game=s,seat=C.actor(s),kinds=new Set(choices.map(a=>a[0]));
    const usable=local&&!off&&!s.newVoyage.practice&&seat===0;
    const me=s.players[0],found=usable&&kinds.has('roll')?NewGuide.risk(s,C):null;
    const next=usable?NewGuide.tip({state:game,phase:s.phase,me,total:C.total(s,0),has:k=>kinds.has(k),worst:found,wait:NewWorld.waiting(s),
      chain:kinds.has('roll')?Math.max(0,...s.tiles.filter(t=>t.owner===0).map(t=>C.chain(s,t))):0},seen):null;
    const key=next?.[0]??null;
    // A tip whose moment passes after it could be read is not shown again.
    if(current&&current!==key&&Date.now()-shownAt>1500)read(current);
    if(key!==current){current=key;shownAt=Date.now();if(next)words.textContent=next[2];}
    bubble.hidden=!key;
  }
  function paintRace(){
    const rows=NewGuide.race(s,C),key=rows.map(r=>r.seat+':'+r.total).join()+s.target;
    track.hidden=s.phase==='over';
    if(key!==raceKey){
      raceKey=key;track.style.setProperty('--late','80%');
      track.replaceChildren(el('i',null,'race-late'),...rows.slice().reverse().map(({seat,total})=>{
        const mark=el('b');mark.style.setProperty('--seat',colors[seat]);mark.style.left=Math.max(0,Math.min(100,100*total/s.target))+'%';return mark;
      }));
      track.setAttribute('aria-label',rows.map((r,k)=>(k+1)+'위 '+s.players[r.seat].name.split(' · ')[0]+' · '+(r.total>=s.target?'목표 달성':'목표까지 '+(s.target-r.total)+'G')).join(', '));
    }
    const first=rows[0],ahead=first.total>rows[1].total?first.seat:-1;
    if(leader.game!==s)leader={game:s,seat:ahead,late:new Set(rows.filter(r=>r.total>=s.target*.8).map(r=>r.seat))};
    else if(!s.battle&&!pending&&s.phase!=='over'){
      const name=seat=>s.players[seat].name.split(' · ')[0],left=r=>r.total>=s.target?'':' · 목표까지 '+(s.target-r.total)+'G';
      const late=rows.find(r=>r.total>=s.target*.8&&!leader.late.has(r.seat));
      // The last stretch is said once for each cepter; a new leader only from the fourth round, when it means something.
      if(late){leader.late.add(late.seat);leader.seat=ahead;if(late.total<s.target)say('막판 · '+name(late.seat)+left(late));}
      else if(ahead>=0&&ahead!==leader.seat){if(leader.seat>=0&&s.round>=4)say('선두 교체 · '+name(ahead)+left(first));leader.seat=ahead;}
    }
    $('game').classList.toggle('last-stretch',s.phase!=='over'&&first.total>=s.target*.8);
  }
  function say(line){if(typeof queueStoryBark==='function'&&talkGame===s)queueStoryBark(null,line);}
  function paintMini(){
    const m=C.board(s),key=[s.mapId,s.turn,s.players.map(p=>p.pos),s.tiles.map(t=>t.owner+'.'+t.level+'.'+t.type)].join('|');
    if(key===miniKey)return;miniKey=key;
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),xs=m.position.map(([r,c])=>c-r),ys=m.position.map(([r,c])=>c+r);
    const x0=Math.min(...xs)-1.4,y0=Math.min(...ys)-1.4,w=Math.max(...xs)-x0+1.4,h=Math.max(...ys)-y0+1.4;
    svg.setAttribute('viewBox',[x0,y0/2,w,h/2].join(' '));svg.setAttribute('aria-hidden','true');
    const add=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);svg.append(n);};
    const ground={0:'#a5523f',1:'#3f6f9b',2:'#5b7a44',3:'#7d6698'};
    s.tiles.forEach((t,i)=>{
      const x=xs[i],y=ys[i]/2,d='M'+x+' '+(y-.47)+'L'+(x+.94)+' '+y+'L'+x+' '+(y+.47)+'L'+(x-.94)+' '+y+'Z';
      add('path',{d,fill:t.owner>=0?colors[t.owner]:ground[t.type]||'#c9b991',opacity:t.owner>=0?1:.6,stroke:'#0b0e15','stroke-width':.08});
      for(let k=1;k<t.level;k++)add('circle',{cx:x+(k-t.level/2)*.34,cy:y,r:.13,fill:'#10141c'});
    });
    s.players.forEach((p,i)=>{
      const same=s.players.slice(0,i).filter(q=>q.pos===p.pos).length,x=xs[p.pos]+same*.5,y=ys[p.pos]/2-.35;
      add('circle',{cx:x,cy:y,r:i===s.turn?.52:.4,fill:colors[i],stroke:'#fff','stroke-width':i===0?.16:.07});
    });
    mini.replaceChildren(svg);
  }
  // The bubble and the small map stand above the hand, and give way to whatever is there to be pressed.
  let placing=0;
  function place(){
    placing=0;if(!s?.newVoyage||$('game').hidden)return;
    const frame=viewport.getBoundingClientRect(),peek=box(handPeek),busy=[mapRoll,actionMenuShown()?actionMenu:actionToggle,pickBanner,handPanel.open?handPanel:null,handRail,
      $('center').classList.contains('turn-status')?null:$('center'),$('detail').classList.contains('card-popup')?$('detail'):null,...viewport.querySelectorAll('.lap-bonus,.goal-reached,.price-notice')].map(box).filter(Boolean);
    const floor=peek&&peek.left<frame.left+110?frame.bottom-peek.top+6:8;
    mini.style.bottom=Math.round(floor)+'px';mini.style.visibility='';
    const m=box(mini);if(m&&busy.some(b=>hit(m,b)))mini.style.visibility='hidden';
    if(bubble.hidden)return;
    bubble.style.visibility='';bubble.style.top='';bubble.style.bottom='';
    const spots=[()=>{bubble.style.top='auto';bubble.style.bottom=Math.round((peek?frame.bottom-peek.top:0)+(m&&mini.style.visibility===''?Math.max(10,m.height+14):10))+'px';},
      ()=>{bubble.style.top='calc(var(--hud-height) + 54px)';bubble.style.bottom='auto';},
      // Over whatever stands lowest (the roll, the menu under it), clear of it.
      ()=>{const top=Math.min(...busy.filter(o=>o.bottom>frame.top+frame.height*.6&&o.width<frame.width*.9).map(o=>o.top),frame.bottom);bubble.style.top='auto';bubble.style.bottom=Math.round(frame.bottom-top+8)+'px';}];
    for(const spot of spots){spot();const b=bubble.getBoundingClientRect();if(!busy.some(o=>hit(b,o))&&b.top>frame.top)return;}
    bubble.style.visibility='hidden';
  }
  function after(choices,local){
    if(!s?.newVoyage){for(const node of [bubble,mini,track])node.hidden=true;return;}
    const still=!s.battle&&!pending&&s.phase!=='over';
    paintTip(choices,local);paintRace();
    mini.hidden=!still;if(still)paintMini();
    if(!placing)placing=requestAnimationFrame(place);
  }
  return {after};
})();
