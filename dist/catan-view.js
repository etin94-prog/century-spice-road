
"use strict";
const $=id=>document.getElementById(id);
const {resources:R,modes,cards}=Catan;
const description={sea:'본섬과 세 외딴섬 지도입니다. 목재와 양모 각 1장으로 배를 건조하고 새 섬마다 첫 정착 보너스 2점을 얻으세요. 열린 항로의 끝 배는 차례당 한 번 이동할 수 있습니다. 목표는 14점입니다.',knights:'마을 하나와 도시 하나로 시작합니다. 도시에서 얻은 직물·종이·화폐로 도시를 개선하고, 기사를 활성화해 야만인의 습격을 막으세요. 목표는 13점입니다.',classic:'자원을 교역하고 마을과 도시를 세워 먼저 10점을 달성하세요.',friendly:'공개 승점이 2점인 플레이어의 건물 주변에는 도둑을 놓을 수 없습니다. 목표는 10점입니다.',ports:'항구 건물 점수 3점부터 항구왕에 도전합니다. 단독으로 앞서면 보너스 2점을 얻으며, 목표는 11점입니다.'};
// Four seats, four colours that stay apart on a far screen; ink is what reads on top of each.
const colors=['#e5202b','#1c6dff','#ffc914','#0fa958'],inks=['#fff','#fff','#2a1c00','#fff'];
const label={takeProgress:'가져올 진보 카드',dropProgress:'진보 카드 반납',pillage:'약탈당할 도시',reward:'수호 보상',returnProgress:'반납할 진보 카드',gold:'금광 자원 선택',loot:'가져올 카드',smith:'무료 기사 승급',harborTrade:'상업항 교환',ship:'배 건조',sail:'이동할 배',relocate:'새 항로 선택',cancel:'돌아가기',undo:'마을 다시 놓기',pirate:'해적 이동',recruit:'기사 모집',activate:'기사 활성화',promote:'기사 승급',march:'기사 이동',moveKnight:'이동할 곳',chase:'도둑 추방',wall:'성벽 건설',improve:'도시 개선',progress:'진보 카드 사용',water:'수로 자원 선택',alchemy:'연금술',retreat:'기사 후퇴',dismissKnight:'기사 반환',placeKnight:'기사 배치',gift:'자원 전달',road:'도로 건설',village:'마을 건설',city:'도시 건설',buy:'발전 카드 구입',roll:'주사위 굴리기',end:'차례 종료',robber:'도둑 이동',card:'발전 카드 사용',bank:'은행·항구 교역',offer:'플레이어 교환',accept:'수락',reject:'거절',gain:'자원 받기',take:'독점할 자원',discard:'자원 버리기',steal:'가져올 상대'};
const locationKinds=['pillage','village','road','city','robber','pirate','ship','sail','relocate','recruit','activate','promote','march','moveKnight','chase','wall','retreat','dismissKnight','placeKnight'];
const key='catan-table-v1';
let state=null,timer,selected=null,actions=[],waiting=false,saveFailed=false;
let loadNotice='';
if(!window.BoardTv)try{
  const saved=Catan.readSave(localStorage.getItem(key));
  if(saved.kind==='ready')state=saved.game;
  if(saved.kind==='invalid')loadNotice='저장된 대국을 불러올 수 없습니다. 새 게임을 시작할 수 있습니다.';
}catch{loadNotice='기기 저장 공간을 읽을 수 없습니다.';}
function lobby(){
  clearTimeout(timer);window.CatanRoll?.stop();if(!window.BoardTv)CatanShow.end();$('game').hidden=true;$('settings').hidden=true;$('lobby').hidden=false;$('resume').hidden=!state||state.phase==='over';
  $('summary').textContent=[description[$('edition').value],loadNotice].filter(Boolean).join(' ');
  if(state)$('resume').textContent=modes[state.mode]+' 이어하기';
}
function showDifficulty(){$('difficultyRow').hidden=$('humans').value===$('count').value;}
$('humans').onchange=showDifficulty;
function seats(){const prior=$('humans').value;$('humans').replaceChildren();for(let i=1;i<=+$('count').value;i++)$('humans').add(new Option(i+'명 · AI '+(+$('count').value-i)+'명',i));if(prior&&+prior<=+$('count').value)$('humans').value=prior;showDifficulty();}
function enter(){aim=null;waiting=state.phase!=='over'&&!state.players[Catan.actor(state)].ai&&state.players.filter(p=>!p.ai).length>1;$('lobby').hidden=true;$('game').hidden=false;$('settings').hidden=false;render();}
$('settings').onclick=lobby;$('edition').onchange=lobby;$('count').onchange=seats;
$('config').onsubmit=e=>{e.preventDefault();if(state&&state.phase!=='over'&&!confirm('저장한 대국을 새 게임으로 교체할까요?'))return;state=Catan.start($('edition').value,+$('count').value,+$('humans').value);state.difficulty=$('difficulty').value;loadNotice='';save();enter();};
const requestedMode=new URLSearchParams(location.search).get('mode');
if(Object.hasOwn(modes,requestedMode))$('edition').value=requestedMode;
$('resume').onclick=enter;seats();lobby();
let lastTable=null;
try{lastTable=localStorage.getItem(key)}catch{}
function currentTable(){
  if(remote)return true;
  try{if(localStorage.getItem(key)===lastTable)return true;}catch{return true}
  clearTimeout(timer);location.reload();return false;
}
addEventListener('storage',e=>{if(e.key===key)currentTable()});
addEventListener('pageshow',e=>{if(e.persisted)currentTable()});
function save(){if(remote){remote.changed?.();return;}if(!currentTable())return;window.MatchHistory?.ensure(state);try{const value=JSON.stringify(state);localStorage.setItem(key,value);lastTable=value;saveFailed=false;}catch{saveFailed=true;}}
let remote=null;
if(parent!==window&&new URLSearchParams(location.search).has('remote')){
 const tables=[];let tableTimer=0;
 const showTable=(g,me,on,send)=>{
  const before=remote&&state,held=before&&CatanShow.hands();remote={me,on,send};state=g;selected=aim=cam=null;waiting=false;
  $('lobby').hidden=true;$('game').hidden=false;$('settings').hidden=true;
  if(before&&!before.dice.length&&state.dice.length)throwDice(held);else{render();if(before)firstCards(before.nodes,before.phase,held);}
 };
 // The others move on while the dice roll and the cards are shown: their tables wait for the end of it. My own move never
 // waits, and a long row of tables is caught up with at once.
 const nextTable=()=>{
  clearTimeout(tableTimer);
  while(tables.length){
   const [g,me,on,send]=tables[0],showing=window.CatanRoll?.on||CatanShow.flying.size>0;
   if(remote&&showing&&tables.length<9){
    const same=JSON.stringify(g)===JSON.stringify(state);
    if(same)remote={me,on,send};
    if(same||window.CatanRoll?.on||Catan.actor(state)!==me){tableTimer=setTimeout(nextTable,120);return;}
   }
   tables.shift();
   if(tables.length>7)CatanRoll?.stop();
   showTable(g,me,on,send);
  }
 };
 window.showFriendTable=(g,me,on,send)=>{tables.push([structuredClone(g),me,on,send]);nextTable();}
}
// A computer player with one neighbour to rob has nothing to choose; people draw the card themselves.
const onlyVictim=()=>state.phase==='victim'&&state.players[state.turn].ai&&state.victims.length===1?['steal',state.victims[0]]:null;
// The dice of a throw roll over the screen first; what they brought shows when they lie still.
function throwDice(held){
  const by=state.turn;
  CatanRoll.show(state.dice,by,state.players[by].name,!state.players[by].ai).then(done=>{if(!done||$('game').hidden)return;render();showGains(held,{rolled:true});});
}
// What a move brought is held up over the island before the next one is made (catan-show.js).
function showGains(held,what){
  const ms=CatanShow.gains(held,{...what,holder});
  if(ms&&thinking)think(ms+GameSpeed.ms(300));
}
// The second village brings its first cards. nodes, phase: as they were before it.
function firstCards(nodes,phase,held){
  if(phase!=='setupVillage')return;
  const settled=state.nodes.flatMap((v,n)=>v.owner>=0&&nodes[n].owner<0?[n]:[]);
  if(settled.length)showGains(held,{settled});
}
// A computer player takes its time before it moves.
let thinking=false,holder=-1;
function think(ms){clearTimeout(timer);thinking=true;timer=setTimeout(()=>act(Catan.ai(state)),ms);}
function act(a){
  if(window.CatanRoll?.on)return;
  // The shared screen of TV mode (remote.tv) plays the moves itself; every other remote table sends them.
  if(remote&&!remote.tv){if(remote.on)remote.send(a);return}
  if(!currentTable())return;
  const fresh=!state.dice.length,prior=Catan.actor(state),held=a[0]==='steal'&&!remote&&!state.players[prior].ai?[...state.players[prior].hand]:null;
  const own=!window.BoardTv,hands=own&&CatanShow.hands(),nodes=own&&state.phase==='setupVillage'?state.nodes.map(v=>({owner:v.owner})):null;
  state.takeBack=true;
  if(!Catan.play(state,a))return;
  if(onlyVictim())Catan.play(state,onlyVictim());
  if(held){const r=state.players[prior].hand.findIndex((n,j)=>n>held[j]);if(r>=0)CatanTrade.peek(r,state.players[a[1]].name+' 님에게서 가져온 카드');}
  if(a[0]==='robber')CatanLook.sound('robber');
  const thrown=window.CatanRoll&&fresh&&state.dice.length>0;
  if(!thrown&&['village','road','city','ship','roll','recruit','activate'].includes(a[0])&&!CatanLook.sound(a[0]==='roll'?'dice':a[0]))
    window.dispatchEvent(new CustomEvent('island-piece',{detail:a[0]}));
  selected=aim=cam=null;save();
  const next=Catan.actor(state);waiting=!remote&&state.phase!=='over'&&next!==prior&&!state.players[next].ai&&state.players.filter(p=>!p.ai).length>1;if(thrown)throwDice(hands);else{render();if(nodes)firstCards(nodes,'setupVillage',hands);}
}
function button(txt,fn,cls=''){const b=document.createElement('button');b.type='button';b.textContent=txt;b.className=cls;b.onclick=fn;return b;}
const keyArt={road:'road2',village:'village',city:'city',ship:'ship',recruit:'knight',activate:'knight',promote:'knight'},keySign={roll:'🎲',end:'🏁',buy:'🃏',offer:'🤝',bank:'⚓',card:'✨',improve:'🏛️',wall:'🧱',undo:'↩',cancel:'↩'};
function actionKey(k,seat,fn,cls){
  const b=button(label[k],fn,'actKey '+cls),art=document.createElement('i');art.setAttribute('aria-hidden','true');
  if(keyArt[k]){const i=new Image();i.src=CatanLook.file(keyArt[k]+'-'+seat);i.alt='';art.append(i);}else art.textContent=keySign[k]||'▸';
  b.prepend(art);return b;
}
function roadless(s,i){
  const open=Catan.openings(s,i),way=s.mode==='sea'?'도로나 배를':'도로를';
  return way+(open.length?' '+open[0].edges.length+'칸':'')+' 더 놓으세요 · 마을끼리는 도로 두 칸 이상 떨어져야 해요';
}
function unbuildable(s,i,kinds){
  const h=s.players[i].hand,built=n=>s.nodes.filter(v=>v.owner===i&&v.level===n).length,out=[];
  if(!kinds.includes('village')&&h[0]&&h[1]&&h[2]&&h[3])out.push(['village',built(1)>=5?'마을 5개를 모두 지었습니다':roadless(s,i)]);
  if(!kinds.includes('city')&&h[3]>1&&h[4]>2)out.push(['city',built(2)>=4?'도시 4개를 모두 지었습니다':'도시로 바꿀 마을이 없습니다']);
  return out;
}
function optionText([k,x,y,z]){
  switch(k){
    case 'bank':return `${R[x]} ${z}장 → ${R[y]} 1장`;
    case 'offer':return `${state.players[z].name}에게 ${R[x]} → ${R[y]}`;
    case 'dropProgress':return CatanCities.names[state.players[state.turn].progress[x].card];
    case 'reward':return CatanCities.tracks[x];
    case 'returnProgress':return CatanCities.names[state.players[state.respondent].progress[x].card];
    case 'takeProgress':return CatanCities.names[state.players[state.spyTarget].progress[x].card];
    case 'card':return cards[x];
    case 'harborTrade':return state.players[x].name+' · '+R[y];
    case 'placeKnight':return (x+1)+'번 · '+y+'급 기사';
    case 'smith':return (x+1)+'번 기사';
    case 'gold':case 'loot':case 'gift':case 'water':return R[x];
    case 'alchemy':return '빨간 주사위 '+y+' · 흰 주사위 '+z;
    case 'improve':return CatanCities.tracks[x]+' '+(state.players[state.turn].tracks[x]+1)+'단계'+(y!=null?' · 대도시 '+(y+1)+'번':'');
    case 'progress':return CatanCities.cardLabel(state,x,y,z,R);
    case 'gain':case 'take':case 'discard':return R[x];
    case 'steal':return state.players[x].name;
    default:return locationKinds.includes(k)?`${label[k]} · ${x+1}번`:label[k];
  }
}
const compactMap=matchMedia('(max-width:600px), (orientation:landscape) and (max-height:600px)');
// Choosing a place on the island takes two taps: the first moves the map close to the place, the second one there settles it.
// aim is that place, as the action it stands for. The place stays where it was touched while the map comes closer
// (aimSpot: where in the frame, and how much of the island is in sight), so the same touch again means the same place.
let aim=null, aimedAt=0, aimSpot=null, touchedAt=null, angled=!CatanOptions.table.flat;
const same=(a,b)=>!!a&&!!b&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const careful=()=>compactMap.matches||window.BoardTv?.mode==='pad'||state.phase==='setupVillage'||state.phase==='setupRoad';
// The three free corners whose numbers come up most, for the first settlements; ties go to the more varied land.
function richest(){
  if(state.phase!=='setupVillage')return new Set();
  const worth=n=>{const land=state.nodes[n].tiles.map(j=>state.tiles[j]).filter(t=>t.res>=0&&t.num);
    return land.reduce((v,t)=>v+6-Math.abs(7-t.num),0)+new Set(land.map(t=>t.res)).size/10+(state.nodes[n].port!=null?.05:0);};
  return new Set(actions.filter(a=>a[0]==='village').map(a=>a[1]).sort((a,b)=>worth(b)-worth(a)).slice(0,3));
}
const mapAngle=$('mapAngle');
mapAngle.setAttribute('aria-pressed',String(angled));
mapAngle.onclick=()=>{
  cam=null;
  angled=!angled;
  CatanOptions.set('flat',!angled);
  mapAngle.setAttribute('aria-pressed',String(angled));
  render();
};
// The berths of the shared screen, reckoned once for an island and the shape of its window.
function sharedBerths(ports,homes){
  const box=$('board'),W=box.clientWidth,H=box.clientHeight;
  if(!W||!H||!islandRelief.pictured)return null;
  const key=[W,H,angled,ports,homes.length].join();
  if(sharedBerths.key!==key){sharedBerths.key=key;sharedBerths.found=islandRelief.berths(ports,homes,angled,W,H,[178,58]);}
  return sharedBerths.found;
}
function board(interactive){
  const s=state,P=v=>angled?islandRelief.point(300+v.x*55,277+v.y*55):[300+v.x*55,277+v.y*55];
  const placing=interactive&&locationKinds.includes(selected);
  if(aim&&!(placing&&actions.some(a=>same(a,aim))))aim=null;
  const mid=e=>({x:(s.nodes[e.a].x+s.nodes[e.b].x)/2,y:(s.nodes[e.a].y+s.nodes[e.b].y)/2});
  const spotOf=([k,n])=>['road','ship','sail','relocate'].includes(k)?mid(s.edges[n]):['robber','pirate'].includes(k)?s.tiles[n]:s.nodes[n];
  board.places=placing?actions.flatMap((a,index)=>a[0]===selected?[{a,index,at:P(spotOf(a))}]:[]):[];
  board.placing=placing;
  const choosing=placing&&!['robber','pirate'].includes(selected);
  // The ground: it only changes with the slant and the merchant, so it is not painted again for every piece.
  const flat=v=>[300+v.x*55,277+v.y*55],tiles=[...s.tiles.entries()].sort(([,a],[,b])=>a.y-b.y||a.x-b.x),land=tiles.filter(([,t])=>t.res!==-2);
  const ground=[],signposts=[];
  ground.push(islandRelief.coast(land.map(([,t])=>flat(t)),tiles.filter(([,t])=>t.res===-2).map(([,t])=>flat(t)),angled));
  const signs=[],piers=[],ports=s.edges.filter(e=>e.port!=null),homes=land.map(([,t])=>P(t)),shared=window.BoardTv?.mode==='tv'?sharedBerths(ports.map(e=>[P(s.nodes[e.a]),P(s.nodes[e.b])]),homes):null;
  board.berths=[]; // where the ships lie, for those who walk there (catan-life.js)
  for(const [i,e] of ports.entries()){
    const a=P(s.nodes[e.a]),b=P(s.nodes[e.b]);
    // Away from the land tile the harbour belongs to.
    const at=shared?.at[i]||islandRelief.berth(a,b,P(s.tiles[e.adjacent.find(j=>s.tiles[j].res!==-2)]),homes);
    signs.push(at);board.berths.push({at,port:e.port,ends:[e.a,e.b]});
    piers.push(islandRelief.quay(a,b,at,e.port));
    // Both corners trade here. The bridge nearer to the eye is drawn last.
    for(const [n,p,q] of [[e.a,a,b],[e.b,b,a]].sort((p,q)=>p[1][1]-q[1][1]))piers.push(islandRelief.pier(p,at,q,colors[s.nodes[n].owner],angled,e.port));
  }
  for(const [j,t] of land)ground.push(islandRelief.tile(t,...flat(t),angled,j));
  for(const [j,t] of land)ground.push(islandRelief.rim(t,...flat(t),angled,j));
  let sign=0;
  for(const e of ports){const [x,y]=signs[sign++];
signposts.push(islandRelief.harbour(x,y,e.port,e.port<0?'일반 3:1':R[e.port]+' 2:1'));}
  for(const [j,t] of land)signposts.push(islandRelief.token(t,...flat(t),(s.merchant?.tile===j?'상인 · ':'')+(t.res===8?'금광':R[t.res]||'사막'),s.robber===j,angled,j));
  // Everything that stands on it, from the back to the front.
  // How rich the lands around a corner have become: the nine steps of up to three lands together.
  const fine=v=>{const n=v.tiles.reduce((a,j)=>a+islandRelief.wealth(s.tiles[j]),0);return n>=17?3:n>=11?2:n>=6?1:0;};
  const standing=[],stand=(y,text)=>standing.push([y,text]),roads=[];
  // Roads lie on the ground, between the lands and what stands tall on the land in front of them. While a corner or an edge
  // is chosen they come to the front, as the whole net of roads matters then.
  for(const [k,e] of s.edges.entries())if(e.owner>=0){
    const a=P(s.nodes[e.a]),b=P(s.nodes[e.b]),y=(a[1]+b[1])/2;
    const text=`<g data-edge="${k}">`+(e.ship?islandRelief.ship((a[0]+b[0])/2,y,e.owner):islandRelief.road(a,b,e.owner,colors[e.owner],angled))+'</g>';
    if(e.ship||choosing)stand(y-9999,text);else roads.push([y,text]);
  }
  for(const [k,v] of s.nodes.entries()){
    const [x,y]=P(v);
    if(v.owner>=0)stand(y,`<g data-node="${k}">`+islandRelief.building(x,y,v.owner,v.level>1,fine(v))+'</g>');
    if(v.knight)stand(y,islandRelief.knight(x,y,v.knight.owner,v.knight.level,v.knight.active));
    if(v.wall||v.metro!=null)stand(y+.1,`<text x="${x}" y="${y-31}" fill="white" stroke="#203733" paint-order="stroke" stroke-width="3" font-size="10.5">${[v.wall?'성벽':'',v.metro!=null?'대도시':''].filter(Boolean).join('·')}</text>`);
  }
  for(const [j,t] of s.tiles.entries())if(j===s.robber||j===s.pirate){
    const [x,y]=P(t);
    stand(y+4,`<g data-thief="${j}">`+islandRelief.robber(x-(t.num?17:3),y+10)+(j===s.pirate?`<text x="${x}" y="${y+22}" fill="white" stroke="#203733" paint-order="stroke" stroke-width="3" font-size="10">해적</text>`:'')+'</g>');
  }
  const bits=standing.sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
  // Corners next to a village or a city stay empty for the whole game.
  if(s.phase!=='over')for(const n of Catan.closed(s)){const [x,y]=P(s.nodes[n]);bits.push(`<g class="closed" data-closed="${n}"><circle cx="${x}" cy="${y}" r="5.6"/><path d="M${x-2.3} ${y-2.3}l4.6 4.6m0-4.6l-4.6 4.6"/></g>`);}
  // Nowhere to settle yet: the corners that one or two more roads would open, as faint houses at the end of dotted roads.
  const who=Catan.actor(s),open=s.phase==='turn'&&s.rolled&&!s.players[who].ai&&(interactive||window.BoardTv?.mode==='tv')&&(!placing||selected==='road'||selected==='ship')&&s.nodes.filter(v=>v.owner===who&&v.level===1).length<5?Catan.openings(s,who):[];
  for(const j of new Set(open.flatMap(o=>o.edges))){const a=P(s.nodes[s.edges[j].a]),b=P(s.nodes[s.edges[j].b]);for(const [c,w] of [['#14211e',7],[colors[who],4]])bits.push(`<path class="soon" d="M${a} L${b}" stroke="${c}" stroke-width="${w}"/>`);}
  for(const {node} of open){const [x,y]=P(s.nodes[node]);bits.push(`<g class="soon" data-soon="${node}"><circle cx="${x}" cy="${y}" r="15" stroke="${colors[who]}"/>`+islandRelief.building(x,y,who,false)+'</g>');}
  if(open.length)$('hint').append((window.BoardTv?.mode==='pad'&&!placing?' TV의':'')+' 흐린 집은 점선을 따라 '+(s.mode==='sea'?'도로나 배를':'도로를')+' 놓으면 마을을 지을 수 있는 자리입니다.');
  // While a corner or an edge is chosen the lands step back: the pieces and the free places stand in the light.
  if(choosing)bits.unshift('<path class="dusk" d="'+land.map(([,t])=>islandRelief.hexagon(...flat(t),58,angled)).join('')+'"/>');
  if(placing){
    const best=richest(),number=!careful()||aim;
    for(const {a,index,at:[x,y]} of board.places){
      const [k,n]=a,aimed=same(a,aim),good=best.has(n);
      if(aimed&&(k==='village'||k==='city'))bits.push('<g class="ghost">'+islandRelief.building(x,y,Catan.actor(s),k==='city'||s.mode==='knights'&&s.phase==='setupVillage'&&s.step>=s.players.length)+'</g>');
      if(aimed&&k==='road'){const e=s.edges[n];bits.unshift('<g class="ghost">'+islandRelief.road(P(s.nodes[e.a]),P(s.nodes[e.b]),Catan.actor(s),colors[Catan.actor(s)],angled)+'</g>');}
      if(aimed&&(k==='robber'||k==='pirate'))bits.push('<g class="ghost">'+islandRelief.robber(x-(s.tiles[n].num?17:3),y+10)+'</g>');
      bits.push(`<g role="button" tabindex="0" data-index="${index}"${aimed?' data-aimed':''}${good?' data-good':''} aria-label="${label[k]} ${n+1}번${good?' · 자원이 잘 나오는 자리':''}${aimed?' · 다시 누르면 확정':''}"><circle cx="${x}" cy="${y}" r="15" fill="transparent"/>${aimed?'':`<circle class="halo" cx="${x}" cy="${y}" r="12.5"/>`}<circle class="spot" cx="${x}" cy="${y}" r="${aimed?15:9}"/>${number&&!aimed?`<text x="${x}" y="${y}" font-size="9">${n+1}</text>`:''}</g>`);
    }
    if(careful())$('hint').append(aim?' 같은 자리를 한 번 더 누르면 확정합니다.':(best.size?' 빨간 자리는 자원이 잘 나오는 곳입니다.':'')+' 지도에서 자리를 두 번 누르면 놓입니다.');
  }
  // The whole island with its harbours and the water around it.
  const edge=s.nodes.map(P),xs=[...edge.map(p=>p[0]),...signs.flatMap(p=>[p[0]-18,p[0]+18])],ys=[...edge.map(p=>p[1]),...signs.flatMap(p=>islandRelief.pictured?[p[1]-12,p[1]-4]:[p[1]])],x0=Math.min(...xs)-14,y0=Math.min(...ys)-26;
  cameraHome=[x0,y0,Math.max(...xs)+14-x0,Math.max(...ys)+22-y0].map(Math.round);
  if(shared)cameraHome=shared.view.map(v=>Math.round(v*10)/10);
  cameraAim=null;
  if(aim&&aimSpot){const [x,y]=P(spotOf(aim)),{fx,fy,w,h}=aimSpot;cameraAim=[x-fx*w,y-fy*h,w,h];}
  // Only the part that changed is drawn again: painting the island would cost the frames of whatever moves over it.
  const tall=!angled?[]:land.map(([j,t])=>islandRelief.cover(t,...flat(t),j,choosing?[]:s.edges.flatMap(e=>{
    const a=s.nodes[e.a],b=s.nodes[e.b];return e.owner>=0&&!e.ship&&e.adjacent.includes(j)&&Math.abs(a.x-b.x)>.1&&(a.y+b.y)/2<t.y?[[P(a),P(b),colors[e.owner]]]:[];})));
  let svg=mapSvg();
  if(!svg){$('board').innerHTML='<svg viewBox="'+cameraHome.join(' ')+'" aria-label="카탄 섬 지도">'+islandRelief.defs+'<g class="ground"></g><g class="piers"></g><g class="roads"></g><g class="tall"></g><g class="signposts"></g><g class="grown"></g><g class="things"></g></svg>';svg=mapSvg();board.drawn={};}
  // At the start, when the first places are chosen, the numbers stand on their full discs (catan-options.js).
  svg.setAttribute('class',(angled?'angledMap':'')+(/^setup/.test(s.phase)?' starting':''));
  for(const [part,text] of [['ground',ground.join('')],['piers',piers.join('')],['roads',roads.sort((a,b)=>a[0]-b[0]).map(v=>v[1]).join('')],['tall',tall.join('')],['signposts',signposts.join('')],['grown',land.map(([j,t])=>islandRelief.grown(t,j,...flat(t),angled)).join('')],['things',bits.join('')]])if(board.drawn[part]!==text){svg.querySelector('.'+part).innerHTML=text;board.drawn[part]=text;}
  mapKeys(placing);
}
// The keys over the map: settle or leave the aimed place, take the last settlement back, or see the whole island.
let leaveMap=null;
function mapKeys(placing){
  const many=new Set(actions.map(a=>a[0])).size>1&&state.phase!=='setupRoad';
  leaveMap=aim?()=>{aim=cam=null;}:cam?()=>{cam=null;}:placing&&many?()=>{selected=null;}:null;
  $('mapBack').hidden=!leaveMap;$('mapBack').textContent=cam&&!aim?'지도 전체 보기':'취소';
  $('mapSet').hidden=!aim;
  $('mapUndo').hidden=!!aim||!actions.some(a=>a[0]==='undo');
  $('mapNavigation').hidden=[...$('mapNavigation').children].every(b=>b.hidden);
}
$('mapBack').onclick=()=>{leaveMap?.();render();};
$('mapSet').onclick=()=>{if(aim&&performance.now()-aimedAt>300)act(aim);}; // the key has only just come under the finger
$('mapUndo').onclick=()=>act(['undo']);

// ---- The camera over the island ----
// A viewBox says what is in sight: the whole island, the aimed place, or what two fingers chose (cam). Going from one to
// the other is played as one movement of the finished drawing, so only the graphics card is busy.
let cam=null,cameraHome=null,cameraAim=null,inSight=null,gestureEnd=0;
const mapSvg=()=>$('board').querySelector('svg');
// How a viewBox lies in the element: pixel = point * k + offset.
function lay([x,y,w,h],W,H){const k=Math.min(W/w,H/h);return {k,x:W/2-(x+w/2)*k,y:H/2-(y+h/2)*k};}
function frameMap(){
  const svg=mapSvg(),W=svg?.clientWidth,H=svg?.clientHeight;
  if(!W||!H){inSight=null;return;}
  const view=cam||cameraAim||cameraHome,was=inSight,now=view.join(' ');
  if(svg.getAttribute('viewBox')!==now)svg.setAttribute('viewBox',now);
  $('board').parentElement.classList.toggle('zoomed',!!(cam||cameraAim));
  inSight={view,now,W,H,angled};
  if(!was||was.now===now||was.angled!==angled||Math.abs(was.W-W)>1||Math.abs(was.H-H)>1||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const a=lay(was.view,W,H),b=lay(view,W,H),k=a.k/b.k;
  svg.animate([{transform:`translate(${a.x-k*b.x}px,${a.y-k*b.y}px) scale(${k})`},{transform:'none'}],{duration:290,easing:'cubic-bezier(.3,.1,.2,1)'});
}
// The small life on the whole island; closer up, or while a place is chosen, nothing moves over the map.
let lifeTimer=0;
function islandLife(){
  if(window.BoardTv||!islandRelief.pictured)return;
  clearTimeout(lifeTimer);
  const svg=mapSvg(),m=svg?.getScreenCTM();
  if(!m||cam||cameraAim||board.placing||$('game').hidden)return CatanLife.clear();
  CatanLife.sync({state,map:$('board').parentElement,unit:m.a,salt:1,colors,few:innerWidth<700,to:(x,y)=>new DOMPoint(...(angled?islandRelief.point(300+x*55,277+y*55):[300+x*55,277+y*55])).matrixTransform(mapSvg().getScreenCTM())});
}
addEventListener('resize',()=>{clearTimeout(lifeTimer);lifeTimer=setTimeout(()=>{if(state&&!$('game').hidden)islandLife();},250);});
const fingers=new Map();
let gesture=null,crowd=false; // crowd: two fingers were down, so the last one to leave is not a tap
const middle=()=>{const p=[...fingers.values()],x=p.reduce((a,q)=>a+q.x,0)/p.length,y=p.reduce((a,q)=>a+q.y,0)/p.length;
  return {x,y,spread:p.length>1?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0};};
function startGesture(){
  const svg=mapSvg();
  if(!svg||!inSight)return;
  const r=$('board').getBoundingClientRect(),whole=cameraHome;
  gesture={from:middle(),left:r.left,top:r.top,view:inSight.view,whole,home:lay(whole,inSight.W,inSight.H).k,two:fingers.size>1,k:1,x:0,y:0,on:false,trail:[]};
}
function moveGesture(){
  const g=gesture,now=middle(),svg=mapSvg();
  if(!g||!svg||(!g.two&&!cam&&!aim))return;
  if(!g.on&&!g.two&&Math.hypot(now.x-g.from.x,now.y-g.from.y)<12)return;
  const {W,H}=inSight,{home}=g,from=lay(g.view,W,H).k;
  // While it moves the finished drawing is one picture of its own, which only the graphics card pushes around.
  if(!g.on){for(const m of svg.getAnimations())m.finish();svg.classList.add('moving');}
  if(!g.on&&!window.BoardTv)CatanLife.clear();
  g.on=true;
  g.trail.push({x:now.x,y:now.y,t:performance.now()});if(g.trail.length>12)g.trail.shift();
  g.k=g.two&&g.from.spread>20?Math.min(home*5/from,Math.max(home*.85/from,now.spread/g.from.spread)):1;
  // The point under the fingers stays under them.
  g.x=now.x-g.left-g.k*(g.from.x-g.left);g.y=now.y-g.top-g.k*(g.from.y-g.top);
  svg.style.transformOrigin='0 0';svg.style.transform=`translate(${g.x}px,${g.y}px) scale(${g.k})`;
}
function endGesture(){
  const g=gesture,svg=mapSvg();gesture=null;
  if(!g?.on||!svg)return;
  gestureEnd=performance.now();svg.style.transform='';svg.classList.remove('moving');
  const {W,H}=inSight,a=lay(g.view,W,H),whole=g.whole||cameraHome,home=g.home||lay(whole,W,H).k,k=a.k*g.k,w=W/k,h=H/k;
  const keep=(v,low,size)=>Math.min(low+size,Math.max(low,v));
  const view=[-(a.x*g.k+g.x)/k,-(a.y*g.k+g.y)/k,w,h];
  inSight={...inSight,view,now:view.join(' ')};
  if(k<=home*1.05){cam=null;if(aim){aim=null;render();return;}}
  else{
    // A push glides on a little in the direction the finger had.
    const late=g.two?[]:(g.trail||[]).filter(p=>gestureEnd-p.t<90),first=late[0],last=late.at(-1),glide=late.length>1&&last.t>first.t?Math.min(150,260/Math.max(1,Math.hypot(last.x-first.x,last.y-first.y)/(last.t-first.t)))/(last.t-first.t):0;
    const cx=keep(view[0]+w/2-(glide?(last.x-first.x)*glide/k:0),whole[0],whole[2]),cy=keep(view[1]+h/2-(glide?(last.y-first.y)*glide/k:0),whole[1],whole[3]);
    cam=[cx-w/2,cy-h/2,w,h];
  }
  // Nothing was chosen: the drawing stays, only the frame and its keys change.
  mapKeys(board.placing);frameMap();islandLife();
}
// A picture that did not arrive is asked for again: the island is not drawn anew for a long time.
$('board').addEventListener('error',e=>{
  const i=e.target,n=+(i.dataset?.again||0);
  if(i.localName!=='image'||n>3)return;
  i.dataset.again=n+1;
  setTimeout(()=>i.setAttribute('href',i.getAttribute('href').split('?')[0]+'?again='+(n+1)),400*(n+1));
},true);
$('board').addEventListener('pointerdown',e=>{
  if(window.BoardTv?.mode==='tv'||e.button>0)return;
  endGesture();
  // The first finger to touch means that no other one is down. The end of an earlier touch can get lost, when what it
  // touched was drawn anew under it; remembered for good, that finger would turn every later tap into a pinch.
  if(e.isPrimary&&fingers.size){fingers.clear();crowd=false;gestureEnd=0;}
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});crowd=crowd&&fingers.size>1||fingers.size>1;startGesture();
});
addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});moveGesture();});
for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>{if(!fingers.has(e.pointerId))return;endGesture();fingers.delete(e.pointerId);if(fingers.size)startGesture();else if(crowd){crowd=false;gestureEnd=performance.now();}});
$('board').addEventListener('wheel',e=>{
  if(!e.ctrlKey||!inSight||window.BoardTv?.mode==='tv')return;
  e.preventDefault();
  const r=$('board').getBoundingClientRect(),k=Math.exp(-e.deltaY/200),x=e.clientX-r.left,y=e.clientY-r.top;
  gesture={view:inSight.view,on:true,k,x:x-k*x,y:y-k*y};endGesture();
},{passive:false});
compactMap.addEventListener('change',()=>{
  aim=cam=null;
  if(state&&!$('game').hidden)render();
});
// place: one of board.places; touch: where the finger was, in the frame of the board.
function pickSpot(place,touch){
  const a=place.a;
  if(!careful()||same(a,aim))return act(a);
  const first=!aim;
  aim=a;aimedAt=performance.now();touchedAt=touch||null;
  // Once two fingers, or a first tap, have brought the map close it stays where it is.
  if(inSight&&(first||!cameraAim)&&(!cam||cam[2]>cameraHome[2]*.75)){
    const {view,W,H}=inSight,was=lay(view,W,H),w=Math.min(view[2],compactMap.matches?230:300),h=w*H/W;
    let x=place.at[0]*was.k+was.x,y=place.at[1]*was.k+was.y;
    x=Math.min(W-28,Math.max(28,x));y=Math.min(H-28,Math.max(28,y));
    // Clear of the keys that lie over the corner of the map.
    if(y<64&&(x<250||x>W-110))y=Math.min(H/2,64);
    aimSpot={fx:x/W,fy:y/H,w,h};cam=null;
  }
  render();
}
$('board').onclick=e=>{
  if(performance.now()-gestureEnd<250||!inSight||!board.places?.length)return;
  const r=$('board').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,{k,x:ox,y:oy}=lay(inSight.view,inSight.W,inSight.H);
  const aimed=aim&&board.places.find(p=>same(p.a,aim));
  // The same touch once more settles the place, however the map has moved since.
  if(aimed&&touchedAt&&Math.hypot(x-touchedAt.x,y-touchedAt.y)<=22)return pickSpot(aimed);
  // A finger is wider than a corner of the island: the nearest open place counts, where the map will come to rest.
  let place=null,near=careful()?Math.min(56,Math.max(34,r.width/9)):15*k;
  for(const p of board.places){const d=Math.hypot(p.at[0]*k+ox-x,p.at[1]*k+oy-y);if(d<near){near=d;place=p;}}
  // While the map still travels only the aimed place is sure to be where it was seen.
  if(place&&!same(place.a,aim)&&mapSvg().getAnimations().length)return;
  if(place)pickSpot(place,{x,y});
};
$('board').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){const t=e.target.closest('[data-index]');const place=t&&board.places.find(p=>p.index===+t.dataset.index);if(place){e.preventDefault();pickSpot(place);$('board').querySelector('[data-aimed]')?.focus();}}};
// Printed cards: the visible seat's hand, its development or progress cards,
// and card faces for choices that name a resource.
function ccNote(text){const p=document.createElement('p');p.className='ccLabel';p.textContent=text;return p;}
function ccRow(cls,...cardsIn){const d=document.createElement('div');d.className='ccRow'+(cls?' '+cls:'');d.append(...cardsIn);return d;}
// A held card opens large with what it does, and is played from there.
let heldCard=null;
function openDev(s,seat,k){
  const move=()=>actions.find(a=>a[0]==='card'&&a[1]===k);
  CatanTrade.devCard(s,seat,k,'',move()?()=>{const a=move();if(a)act(a);}:null);
}
function openProgress(c,idx){
  const moves=()=>actions.filter(a=>['progress','alchemy'].includes(a[0])&&a[1]===idx);
  CatanTrade.progressCard(c,'',moves().length?()=>{const all=moves();if(all.length===1)act(all[0]);else if(all.length){selected=all[0][0];heldCard=idx;aim=cam=null;render();}}:null);
}
// Development cards that cannot be played now, and why.
function unplayable(s,i,kinds){
  const p=s.players[i],held=n=>n.some((v,k)=>v&&k!==1);
  if(s.mode==='knights'||kinds.includes('card')||!held(p.dev)&&!held(p.fresh))return '';
  return s.played?'한 차례에 한 장만 쓸 수 있습니다':held(p.dev)?'지금은 놓을 자리나 받을 자원이 없습니다':'이번 차례에 산 카드는 다음 내 차례부터 쓸 수 있습니다';
}
function showHand(s,visible,actor,ck){
  const box=$('hand'),dev=$('dev');
  if(visible<0){
    CatanCards.forget();
    const total=s.players[actor].hand.reduce((a,n)=>a+n,0);
    const msg=document.createElement('p');msg.className='ccHidden';msg.textContent='차례를 확인하면 표시됩니다.';
    box.setAttribute('aria-label','보유 자원 · 차례를 확인하면 표시됩니다.');
    box.replaceChildren(CatanCards.pile(total,s.players[actor].name+' 손패',null,'손패'),msg);dev.replaceChildren();return;
  }
  const q=s.players[visible];
  CatanCards.hand(box,q.hand,R,visible);
  if(ck){
    const tracks=document.createElement('div');tracks.className='ccTracks';
    q.tracks.forEach((n,k)=>{
      const t=document.createElement('span');t.className='ccTrack';t.dataset.track=CatanCards.trackKinds[k];
      t.textContent=CatanCities.tracks[k]+' '+n+'단계';
      const pips=document.createElement('i');pips.setAttribute('aria-hidden','true');
      for(let l=1;l<=5;l++){const d=document.createElement('b');if(l<=n)d.className='on';pips.append(d);}
      t.append(pips);tracks.append(t);
    });
    const tints=['#d6a83c','#4e9a52','#3f6fb0'];
    const held=q.progress.map((c,idx)=>CatanTrade.telling(CatanCards.emblemCard(CatanCards.trackKinds[c.track],CatanCities.names[c.card],null,{label:CatanCities.tracks[c.track]+' 진보 카드 '+CatanCities.names[c.card]}),()=>openProgress(c,idx)));
    const piles=s.progressDecks.map((d,k)=>CatanCards.pile(d.length,CatanCities.tracks[k]+' 진보 카드 더미',tints[k]));
    // The three draw decks get their own row; the held progress cards form a hand below them.
    dev.replaceChildren(ccNote('도시 개선'),tracks,ccNote('진보 카드'+(held.length?' '+held.length+'장 · 누르면 설명':' · 없음')),ccRow('ccPiles',...piles),...(held.length?[ccRow('',...held)]:[]));
    return;
  }
  const won=CatanTrade.awards(s).filter(k=>s.awards[k]===visible).map(k=>CatanTrade.award(s,k,false));
  const owned=cards.map((c,k)=>{
    const fresh=q.fresh[k],n=q.dev[k]+fresh;
    return n?CatanTrade.telling(CatanCards.emblemCard(CatanCards.devKinds[k],c,n,{fresh,label:c+' '+n+'장'+(fresh?' · 이번 차례 구입 '+fresh+'장':'')}),()=>openDev(s,visible,k)):null;
  }).filter(Boolean);
  dev.replaceChildren(ccNote('발전 카드'+(owned.length?' · 누르면 설명':' · 없음')),ccRow('',CatanCards.pile(s.deck.length,'발전 카드 더미'),...owned,...won));
}
const resourceChoices=['discard','gain','take','gold','loot','gift','water'];
function cardChoices(select,p){
  const sync=[],paint=()=>sync.forEach(f=>f());
  select.addEventListener('change',paint);
  if(resourceChoices.includes(selected)){
    const pick=document.createElement('div');pick.className='ccPick';
    for(const o of select.options){
      const a=actions[+o.value],r=a[1];
      const b=CatanCards.resource(r,R[r],selected==='discard'?p.hand[r]:null,'button');
      b.type='button';b.setAttribute('aria-label',o.text+(selected==='discard'?' · 보유 '+p.hand[r]+'장':''));
      b.onclick=()=>{select.value=o.value;paint();};
      sync.push(()=>b.setAttribute('aria-pressed',String(select.value===o.value)));pick.append(b);
    }
    paint();return pick;
  }
  return null;
}
function tradePanel(box){
  // A room of friends checks every move against the list of single-card offers (friends-engine.js).
  CatanTrade.draw(box,{state,me:Catan.actor(state),actions,act,many:!remote||!!window.BoardTv,pick:selected,leave:()=>{selected=null;render();}});
}
function render(){
  if(window.CatanRoll?.on)return;
  if(!window.BoardTv)CatanShow.end();
  thinking=false;
  clearTimeout(timer);
  const s=state,i=Catan.actor(s),p=s.players[i],over=s.phase==='over',interactive=!over&&(remote?remote.on:!p.ai&&!waiting);
  const visible=remote?remote.me:over?i:interactive?i:s.players.filter(q=>!q.ai).length===1?0:-1;holder=visible;
  const solo=s.players.filter(q=>!q.ai).length===1;
  if(!remote)window.TableNotes?.update('catan',s.mode+(solo?'':'-shared'),s.players.map((_,j)=>Catan.points(s,j,false)).join(' · ')+'점 / 목표 '+Catan.target(s)+'점',
    s.mode==='knights'&&s.invaders>=4?'침략이 가까워요. 도시 수와 활성 기사 방어력을 비교하세요.':s.mode==='sea'?'새 섬 도착 보너스와 선박 비용을 비교하세요.':s.mode==='ports'?'항구의 마을을 도시로 올리면 항구 경쟁에도 유리해요.':'자주 나오는 숫자를 분산해 자원 수급을 안정시키세요.',
    over?(s.winner===0?'win':'loss'):null,s.players.some(q=>q.ai)?s.difficulty||'Medium':'사람',
    {game:s,n:s.players.length,points:over?Catan.points(s,0):null,friend:!solo,peers:solo?[]:['같은 기기']});
  $('title').textContent=modes[s.mode];$('target').textContent='목표 '+Catan.target(s)+'점';$('variant').textContent=description[s.mode];
  const ck=s.mode==='knights';
  $('expansion').textContent=ck?'야만인 접근 '+s.invaders+'/7　·　'+(s.eventName||'첫 항해 전')+'　·　기사 방어력 '+s.nodes.reduce((a,n)=>a+(n.knight?.active?n.knight.level:0),0)+' / 도시 '+s.nodes.filter(n=>n.level===2).length:s.mode==='sea'?'본섬과 세 외딴섬　·　새 섬 첫 정착 +2점':'';
  const rules=$('variant').parentElement.querySelectorAll('p');
  rules[2].hidden=ck;
  rules[1].hidden=ck;
  rules[0].textContent='도로는 목재·벽돌 각 1장, 마을은 목재·벽돌·양모·곡식 각 1장, 도시는 곡식 2장과 광석 3장이 필요합니다.'+(ck?'':' 발전 카드는 양모·곡식·광석 각 1장입니다.');
  document.querySelector('.legend').replaceChildren(...['낮은 집은 마을, 탑이 있는 건물은 도시',...(ck?['▲ 활성 기사','△ 대기 기사']:s.mode==='sea'?['배 모양 표식은 항로']:[]),'점선 원은 선택 가능'].flatMap((t,k,all)=>{const e=document.createElement('span');e.textContent=t+(k<all.length-1?' ·':'');return k?[' ',e]:[e];}));
  $('variant').textContent=description[s.mode]+(ck?' 기사 모집과 승급은 양모·광석 각 1장, 활성화는 곡식 1장입니다. 성벽은 벽돌 2장이며 손패 한도를 2장 늘립니다. 야만인이 7칸 전진하면 활성 기사 전력과 전체 도시 수를 비교합니다. 개선 4단계부터 대도시를 세워 2점을 얻습니다.':'');
  const prizes={road:'최장 도로',army:'최대 기사단',port:'항구왕'};
  $('scores').replaceChildren(...s.players.map((q,j)=>{
    const seat=document.createElement('span'),name=document.createElement('b');
    if(i===j)seat.className='current';seat.dataset.seat=j;seat.style.setProperty('--seat',colors[j]);
    name.style.cssText=`background:${colors[j]};color:${inks[j]};padding:0 7px;border-radius:5px`;const no=document.createElement('span');no.className='seatNo';no.textContent=(j+1)+' · ';name.append(no,q.name);
const awards=Object.entries(s.awards).filter(([,owner])=>owner===j).map(([k])=>prizes[k]);
    // What lies before a player for all to see: how many cards, face down, the knights that were played, and the prizes.
    const sum=h=>h.reduce((a,n)=>a+n,0),won=q.dev[1]+q.fresh[1],tag=(cls,text,n)=>{const e=document.createElement('span'),b=document.createElement('b');e.className='seatCount '+cls;b.textContent=n;e.append(text+' ',b);return e;};
    const points=document.createElement('strong'),cards=document.createElement('span');points.className='seatPoints';points.textContent=Catan.points(s,j,visible===j||over)+'점';cards.className='seatCards';
    cards.append(tag('res','자원',sum(q.hand)),tag('dev',ck?'진보':'발전',ck?q.progress.length:sum(q.dev)+sum(q.fresh)),tag('army','기사',ck?s.nodes.filter(n=>n.knight?.owner===j).length:q.army));
    // Cards with a point stay hidden until the end; I know my own.
    if(won&&!ck&&(over||visible===j))cards.append(tag('vp','승점',won));
    cards.append(...awards.map(t=>{const e=document.createElement('span');e.className='seatCount prize';e.textContent=t;return e;}));
    seat.append(name,points,cards);return seat;
  }));
  $('who').textContent=over?p.name+' 승리':p.name+' 차례';
  const o=s.offer,bags=s.phase==='offer'?Catan.offerBags(o,p.hand.length):null;
  const hints={spy:'확인한 상대의 진보 카드 중 한 장을 고르세요.',pillage:'마을로 강등할 도시를 고르세요.',reward:'공동 방어 보상으로 받을 진보 카드 계열을 고르세요.',returnProgress:'보유 한도를 넘어 반납할 진보 카드를 고르세요.',gold:'금광에서 받을 자원을 고르세요.',smith:'무료로 승급할 기사를 고르세요.',loot:'상대에게서 가져올 카드를 고르세요.',sail:'배를 옮길 항로를 고르세요.',march:'기사를 보낼 교차점을 고르세요.',aqueduct:'수로로 받을 자원 한 장을 고르세요.',retreat:'밀려난 기사의 후퇴 지점을 고르세요.',dismiss:'반환할 기사를 고르세요.',place:'기사를 배치할 지점을 고르세요.',gift:'전달할 카드를 고르세요.',setupVillage:'첫 정착지를 지을 꼭짓점을 고르세요.',setupRoad:'방금 세운 마을에 연결할 도로를 고르세요.',turn:s.rolled?'건설·교역을 하거나 차례를 마치세요.':'주사위를 굴려 자원을 생산하세요.',robber:'도둑을 옮길 땅을 고르세요.',victim:s.victims?.length===1?'도둑이 카드 1장을 가져옵니다.':'무작위 자원 1장을 가져올 상대를 고르세요.',discard:'버릴 자원 '+(s.discard[0]?.n||0)+'장을 고르세요.',freeRoad:'무료 도로를 놓을 위치를 고르세요.',monopoly:'상대에게서 모두 가져올 자원을 고르세요.',plenty:'은행에서 받을 자원을 고르세요.',offer:bags?`${s.players[o.from].name}의 제안 · ${CatanTrade.say(bags.gives)}을(를) 받고 ${CatanTrade.say(bags.wants)}을(를) 줍니다.`:''};
  $('hint').textContent=(saveFailed?'자동 저장 불가 · ':'')+(over?'목표 승점에 도달했습니다.':waiting?'기기를 건네고 아래 버튼을 누르세요.':p.ai?'AI가 수를 고르고 있습니다.':(s.dice.length?'주사위 '+s.dice.join(' + ')+' · ':'')+hints[s.phase]);
  showHand(s,visible,i,ck);
  if(ck&&s.phase==='setupVillage'&&s.step>=s.players.length&&!waiting&&!p.ai)$('hint').textContent='두 번째 정착지에 도시를 세우세요.';
  const costs=$('costs');
  if(costs&&!window.BoardTv)costs.replaceChildren(CatanTrade.costs(s,visible));
  $('log').replaceChildren(...s.log.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
  const bar=$('controls');bar.replaceChildren();actions=interactive?remote?.actions??Catan.choices(s):[];
  const kinds=[...new Set(actions.map(a=>a[0]))],choosable=kinds.filter(k=>k!=='undo'&&k!=='cancel');
  const answered=CatanTrade.news(s,visible,interactive&&i===visible);
  if(!kinds.includes(selected))selected=answered&&kinds.includes(answered)?answered:choosable.length===1?choosable[0]:null;
  if(selected&&!CatanTrade.KINDS.includes(selected))CatanTrade.close();
  const incoming=interactive&&s.phase==='offer';
  if(waiting)bar.append(button('내 차례 확인',()=>{waiting=false;render();},'primary'));
  if(over&&!window.BoardTv)bar.append(button('다시 플레이',lobby,'primary'));
  // The choices of a turn as large keys with a picture; the one that ends the turn stands apart as the last.
  const keys=document.createElement('div');keys.className='actKeys';
  for(const k of [...kinds].sort((a,b)=>(a==='end')-(b==='end'))){
    const group=actions.filter(a=>a[0]===k),add=(fn,cls='')=>keys.append(actionKey(k,i,fn,cls));
    if(incoming)continue;
    if(group[0].length===1){add(()=>act(group[0]),k==='roll'?'primary rollKey':k==='end'?'endKey':'');continue;}
    if(k==='card'&&group.length===1){add(()=>openDev(s,i,group[0][1]));continue;}
    if(choosable.length>1)add(()=>{selected=k;heldCard=aim=cam=null;render();},selected===k?'active':'');
  }
  // The cards for it are there, but the rules do not allow it: a key that says why, instead of none at all.
  if(interactive&&s.phase==='turn'&&kinds.includes('end'))for(const [k,why] of unbuildable(s,i,kinds)){
    const b=actionKey(k,i,null,'');b.disabled=true;b.append(Object.assign(document.createElement('small'),{textContent:why}));
    keys.insertBefore(b,keys.querySelector('.endKey'));
  }
  if(window.CatanRoll){CatanRoll.corner(s.dice);keys.querySelector('.rollKey')?.append(Object.assign(document.createElement('small'),{textContent:'꾹 눌러 흔들고, 떼면 굴러갑니다'}));}
  const idle=interactive&&s.phase==='turn'?unplayable(s,i,kinds):'';
  if(idle){const b=actionKey('card',i,null,'');b.disabled=true;b.append(Object.assign(document.createElement('small'),{textContent:idle}));keys.insertBefore(b,keys.querySelector('.endKey'));}
  if(keys.firstChild)bar.append(keys);
  // Trading has a panel of its own; a phone at a TV table gives it the place of the map (board-tv.js).
  const trading=incoming||interactive&&CatanTrade.KINDS.includes(selected);
  if(trading&&window.BoardTv?.mode!=='pad'){const panel=document.createElement('section');bar.append(panel);tradePanel(panel);}
  const robbed=actions.filter(a=>a[0]==='steal');
  if(robbed.length)bar.append(CatanTrade.robbery(s,robbed.map(a=>a[1]),(j,pick)=>act(window.BoardTv?.mode==='pad'?['steal',j,pick]:['steal',j]),()=>render()));
  else if(selected==='card'){
    const pick=ccRow('ccPick',...actions.filter(a=>a[0]==='card').map(([,k])=>CatanTrade.telling(CatanCards.emblemCard(CatanCards.devKinds[k],cards[k],null,{label:cards[k]}),()=>openDev(s,i,k))));
    pick.prepend(ccNote('사용할 카드를 누르세요'));bar.append(pick);
  }else if(!trading&&selected&&actions.some(a=>a[0]===selected&&a.length>1)){
    const group=document.createElement('div'),select=document.createElement('select');group.className='group';select.setAttribute('aria-label',label[selected]);
    if(!actions.some(a=>a[0]===selected&&a[1]===heldCard))heldCard=null;
    actions.forEach((a,j)=>{if(a[0]===selected&&(heldCard==null||!['progress','alchemy'].includes(selected)||a[1]===heldCard))select.add(new Option(optionText(a),j));});
    group.append(select,button('선택 확정',()=>act(actions[+select.value])));
    const faces=cardChoices(select,p);if(faces)bar.append(faces);
    // On the island itself the list is only a second way in.
    if(locationKinds.includes(selected)&&careful()){
      const more=document.createElement('details'),name=document.createElement('summary');more.className='spotList';name.textContent='번호 목록에서 고르기';more.append(name,group);bar.append(more);
    }else bar.append(group);
  }
  board(interactive);
  // TV mode frames the map itself, once it has decided whether the phone shows one.
  if(window.BoardTv)remote?.drawn?.();else{frameMap();islandLife();}
  if(!over&&p.ai&&(!window.BoardTv||remote.tv))think(remote?.tv?remote.pace():GameSpeed.ms(480));
}
islandRelief.preload();
window.CatanRoll?.connect($('controls'),()=>!CatanRoll.on&&!waiting&&actions.some(a=>a[0]==='roll')&&(!remote||remote.on),()=>{const i=Catan.actor(state);return [i,state.players[i].name];},()=>act(['roll']));
// The set of pictures: chosen on any screen but a phone at a TV table, which follows the shared one.
CatanLook.dress();
CatanLook.onChange=()=>{board.drawn={};islandRelief.preload();CatanShow.faces.clear();window.BoardTv?.look?.();if(state&&!$('game').hidden)render();};
window.BoardTv?.ready();
