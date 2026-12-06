import {perform,duration} from './gambonanza-performance.mjs'
import {figurine,relic} from './gambonanza-art.mjs'
import {gambits,names,tiles} from './gambonanza-data.mjs'

const find=(root,a)=>root.querySelector('[data-act="'+a+'"]')
// In the turned landscape mode the body is rotated 90° clockwise, so overlays
// placed inside it need body coordinates rather than screen coordinates.
export function toLocal(x,y){
 if(!document.documentElement.classList.contains('turned'))return {x,y}
 const b=document.body.getBoundingClientRect()
 return {x:y-b.top,y:b.right-x}
}
export function localRect(el){
 const r=el.getBoundingClientRect(),a=toLocal(r.left,r.top),c=toLocal(r.right,r.bottom)
 const left=Math.min(a.x,c.x),top=Math.min(a.y,c.y),width=Math.abs(c.x-a.x),height=Math.abs(c.y-a.y)
 return {left,top,width,height,right:left+width,bottom:top+height,x:left,y:top}
}
const center=el=>{
 const r=localRect(el)
 return {x:r.x+r.width/2,y:r.y+r.height/2,size:Math.min(r.width,r.height)}
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const node=(host,cls,html='')=>{
 const el=document.createElement('div')
 el.className=cls;el.innerHTML=html;host.append(el)
 return el
}
function at(el,p){
 el.style.left=p.x+'px';el.style.top=p.y+'px'
 return el
}
const ease='cubic-bezier(.18,.78,.23,1)'
// The site-wide game speed (game-speed.js) stretches every motion and the waits that follow it.
const slow=ms=>globalThis.GameSpeed?GameSpeed.ms(ms):ms
const play=(el,frames,duration,delay=0)=>el?.animate(frames,{duration:slow(duration),delay:slow(delay),easing:ease,fill:'backwards'})
const punch=[{transform:'scale(1)'},{transform:'scale(1.28) rotate(-6deg)',filter:'brightness(1.9)'},{transform:'scale(1)'}]
// Short white puffs linger behind the captured piece, then drift apart.
function dust(layer,p,speed){
 for(let i=0;i<7;i++){
  const el=at(node(layer,'captureDust'),p),r=p.size*(.12+i%3*.055)
  el.style.width=el.style.height=r+'px'
  const x=(i%2?1:-1)*p.size*(.16+i*.046),y=-p.size*(.1+i%3*.16)
  play(el,[{opacity:.9,transform:'scale(.5)'},{opacity:1,transform:'translate('+x*.6+'px,'+y*.45+'px) scale(1.35)',offset:.32},{opacity:0,transform:'translate('+x+'px,'+y+'px) scale(.22)'}],(210+i*16)/speed).finished.then(()=>el.remove(),()=>el.remove())
 }
}
function burst(layer,p,color='#fff5bd',count=12){
 for(let j=0;j<count;j++){
  const a=j*2.4,r=p.size*(.28+.065*(j%7))
  const dot=at(node(layer,'spark'),p)
  dot.style.background=j%3?color:'#fff'
  play(dot,[{opacity:1,transform:'scale(1.4)'},{opacity:0,transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) rotate(150deg) scale(.2)'}],380+j%4*46).finished.then(()=>dot.remove(),()=>{})
 }
}
function float(layer,p,html,cls='',duration=620){
 const el=at(node(layer,'float '+cls,html),p)
 play(el,[{opacity:0,transform:'translate(-50%,-25%) scale(.55)'},{opacity:1,transform:'translate(-50%,-92%) scale(1.1)',offset:.23},{opacity:1,transform:'translate(-50%,-112%)',offset:.66},{opacity:0,transform:'translate(-50%,-158%)'}],duration).finished.then(()=>el.remove(),()=>{})
}
function fly(layer,html,from,to,ms,arc=28){
 const el=at(node(layer,'flight',html),from)
 el.style.width=el.style.height=Math.max(24,from.size)+'px'
 const dx=to.x-from.x,dy=to.y-from.y
 const motion=play(el,[{transform:'translate(-50%,-50%)'},{transform:'translate(calc(-50% + '+dx*.5+'px),calc(-50% + '+(dy*.5-arc)+'px)) scale(1.14)',offset:.5},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale('+to.size/from.size+')'}],ms)
 motion.finished.then(()=>el.remove(),()=>{})
 return el
}
export function spinReels(host,results,sound,signal){
 const reels=host.querySelectorAll('.reels>*')
 let longest=0
 reels.forEach((box,i)=>{
  const t=results[i]
  if(!t||box.dataset.act==='cycle')return
  const end=slow(470+i*180)
  longest=end
  const strip=node(box,'strip')
  for(const type of [...'PNBRQKPNBRQK',t])strip.insertAdjacentHTML('beforeend','<span>'+figurine({t:type,s:1})+'</span>')
  const motion=strip.animate([{transform:'translateY(0)'},{transform:'translateY(-1206%)',offset:.94},{transform:'translateY(-1200%)'}],{duration:end,easing:'cubic-bezier(.16,.2,.26,1)',fill:'forwards'})
  motion.finished.then(()=>{
   if(signal.aborted)return
   strip.remove();box.innerHTML=figurine({t,s:1})+'<small>'+names[t]+'</small>'
   play(box,punch,170);sound(380+i*110)
  },()=>{})
  signal.addEventListener('abort',()=>{motion.cancel();strip.remove()},{once:true})
 })
 return longest+slow(210)
}
export function reveal(dialog,a,sound){
 if(reduced())return
 if(a.kind==='choose'){
  const egg=node(dialog,'capsuleShow '+a.rarity,'<div></div><div></div><b>✦</b>')
  for(const [i,half] of [...egg.children].slice(0,2).entries()){
   half.animate([{transform:'rotate(-8deg)'},{transform:'rotate(9deg)',offset:.2},{transform:'rotate(-6deg)',offset:.36},{transform:'none',offset:.54},{transform:'translateY('+(i?110:-110)+'px) rotate('+(i?18:-18)+'deg)',opacity:0}],{duration:slow(730),fill:'forwards'})
  }
  play(egg.lastChild,[{opacity:0,transform:'scale(.1)'},{opacity:1,transform:'scale(2.6)'},{opacity:0}],400,325)
  egg.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],slow(740)).finished.then(()=>{if(egg.isConnected)sound(790);egg.remove()},()=>{})
  dialog.querySelectorAll('.card').forEach((c,i)=>play(c,[{opacity:0,transform:'translateY(28px) rotateY(85deg)'},{opacity:1,transform:'none'}],330,430+i*95))
 }
 if(a.kind==='promote')dialog.querySelectorAll('.choice').forEach((c,i)=>play(c,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],190,i*38))
}
export function enter(root,action,old,sound){
 if(reduced())return
 const q=s=>root.querySelector(s)
 if(action==='shop'||action==='reroll'){
  if(action==='shop')play(q('.shop'),[{transform:'translateY(32px)',opacity:.15},{transform:'none',opacity:1}],260)
  root.querySelectorAll(action==='shop'?'.listing':'.mainGoods .listing:not(.held)').forEach((el,i)=>play(el,[{opacity:0,transform:'translateY(-18px) rotateY(75deg)'},{opacity:1,transform:'none'}],230,50*i))
 }
 if(['start','leave','spin','tutorial'].includes(action)){
  root.querySelectorAll('.board .piece').forEach((el,i)=>{
   const enemy=el.classList.contains('enemy'),delay=i*25
   if(enemy&&action==='start'){
    const beam=node(el.parentElement,'arrival')
    play(beam,[{transform:'scaleY(0)'},{transform:'scaleY(1)',opacity:.95,offset:.4},{transform:'scaleY(.1)',opacity:0}],280,delay).finished.then(()=>beam.remove(),()=>{})
   }
   play(el,[{opacity:0,transform:'translateY(-34px)'},{opacity:1,transform:'scale(1.09,.91)',offset:.76},{transform:'none'}],245,delay)
  })
 }
 if(action==='upgrade'||action==='buy'||action==='revive')play(q('.top .money'),punch,250)
 if(old?.item){
  const dest=q(old.dest)
  if(dest){
   const layer=node(document.body,'fxLayer')
   fly(layer,old.item,old.from,center(dest),350,52)
   burst(layer,center(dest),'#ffdf72')
   setTimeout(()=>layer.remove(),slow(530))
  }
 }
 if(q('.receipt')&&action!=='resume'){
  q('.receipt').querySelectorAll('dt,dd').forEach((el,i)=>play(el,[{opacity:0,transform:'translateX(-13px)'},{opacity:1,transform:'none'}],180,Math.floor(i/2)*90))
  sound(620)
 }
}
export function purchaseOrigin(button,offer,pending){
 const icon=button.querySelector('svg')
 if(!icon)return null
 const card=offer?.kind==='card'?offer.id:pending?.kind==='choose'?button.dataset.act.split(':')[1]:null
 if(!card&&offer?.kind!=='piece'&&pending?.kind!=='pieceChoice'&&!button.dataset.act.startsWith('revive:'))return null
 return {item:icon.outerHTML,from:center(icon),dest:card?'[data-act="card:'+card+'"]':'.reserve .pocket:last-of-type'}
}

// Run against the previous DOM. The resolved state is already saved, including
// a pending promotion or token. Skipping only shortens presentation time.
export async function replay(root,events,{signal,sound,audio,win,loss,speed=1}){
 const layer=node(document.body,'fxLayer')
 const board=root.querySelector('.board')
 const cell=i=>find(root,'cell:'+i)
 let focus=board?center(board):{x:document.body.clientWidth/2,y:document.body.clientHeight/2,size:64}
 focus.size=66
 const count=events.filter(e=>e.kind==='gambit').length
 const tempo=speed*Math.min(2.4,1+Math.max(0,count-3)*.16)
 const wait=ms=>new Promise(resolve=>{
  if(signal.aborted)return resolve()
  const id=setTimeout(done,slow(ms/speed))
  function done(){clearTimeout(id);signal.removeEventListener('abort',done);resolve()}
  signal.addEventListener('abort',done,{once:true})
 })
 try{
  for(const [index,e] of events.entries()){
   if(signal.aborted)return
   if(e.kind==='move'||e.kind==='place'){
    const from=e.from==null?find(root,'unit:'+e.id):cell(e.from),to=cell(e.to)
    if(!to)continue
    const start=from?.querySelector('.piece'),victim=to.querySelector('.piece')
    const html=start?.innerHTML||(from?.querySelector('strong')?'?':figurine({t:e.t,s:e.enemy?-1:1}))
    focus=center(to)
    const origin=from?center(from):focus,ms=(e.t==='N'?240:178)/speed
    if(start)start.style.visibility='hidden'
    if(e.kind==='place'&&victim&&from){fly(layer,victim.innerHTML,focus,origin,ms);victim.style.visibility='hidden'}
    const actor=fly(layer,html,origin,focus,ms,e.t==='N'?focus.size*.65:focus.size*.2)
    actor.classList.add(e.enemy?'blackMove':'whiteMove')
    if(e.enemy)play(to,[{boxShadow:'inset 0 0 0 5px #fa7468'},{boxShadow:'none'}],370)
    sound(e.enemy?168:255);await wait(ms*speed)
    if(signal.aborted)return
    if(victim){
     if(e.kind==='place'&&from){victim.style.visibility='';from.append(victim)}
     else{dust(layer,focus,speed);burst(layer,focus,'#fff1d5',6);victim.remove();sound(102);play(board,[{transform:'translateX(3px)'},{transform:'translateX(-2px)'},{transform:'none'}],115)}
    }
    const arrived=start||node(to,'piece'+(e.enemy?' enemy':''),html)
    arrived.style.visibility='';to.append(arrived)
    play(arrived,[{transform:'scale(1.14,.83)'},{transform:'none'}],120)
    await wait(85)
   }else if(e.kind==='gambit'){
    const card=find(root,'card:'+e.id),c=gambits[e.id]
    if(!c)continue
    const next=events[index+1]
    const square=cell(e.to??(['status','tile','paint','promote'].includes(next?.kind)?next.to:null))
    const money=next?.kind==='money'&&root.querySelector('.top .money')
    const visible=card&&card.getBoundingClientRect().height
    const target=square?center(square):money?{...center(money),y:center(money).y+60,size:46}:focus
    if(visible)play(card,punch,Math.min(320,duration(e.id,tempo)))
    perform(layer,visible?center(card):target,target,e.id,{audio,signal,speed:tempo,label:c.name})
    await wait(duration(e.id,tempo)*speed)
   }else if(e.kind==='money'){
    const money=root.querySelector('.top .money')
    if(money){money.textContent='$'+e.cash;play(money,punch,220);float(layer,{...center(money),y:center(money).y+75},(e.delta>0?'+':'−')+'$'+Math.abs(e.delta),'cashFx')}
   }else if(e.kind==='paint'){
    const square=cell(e.to)
    if(square)play(square,[{filter:'brightness(1.7)'},{filter:'none'}],180/speed)
   }else if(e.kind==='promote'||e.kind==='tile'){
    const square=cell(e.to)
    if(!square)continue
    focus=center(square);burst(layer,focus,'#84ffc6')
    if(e.kind==='promote'&&square.querySelector('.piece'))square.querySelector('.piece').innerHTML=figurine({t:e.t,s:1})
    float(layer,focus,e.kind==='promote'?names[e.t]+' 승급':tiles[e.t][0],'tileFx')
    sound(690);await wait(170)
   }else if(e.kind==='status'){
    const square=cell(e.to)
    if(!square)continue
    const colors={gold:'#ffd941',protect:'#74b9ff',bless:'#8df59c',trap:'#ff7559'}
    const hue=colors[e.t]
    burst(layer,center(square),hue,9)
    play(square,[{boxShadow:'inset 0 0 0 6px '+hue,filter:'brightness(1.6)'},{filter:'none'}],320)
   }else if(e.kind==='fall'){
    const square=cell(e.to)
    if(!square)continue
    burst(layer,center(square),'#be8266',8)
    square.animate([{transform:'scale(1)'},{transform:'translateY(28%) scale(.42) rotate(12deg)',opacity:0}],{duration:slow(250/speed),fill:'forwards'})
    sound(75);await wait(90)
   }else if(e.kind==='skip'){
    float(layer,{...focus,y:focus.y+48},'상대 차례 생략','skipFx');await wait(220)
   }else if(e.kind==='piece'||e.kind==='card'){
    const target=root.querySelector(e.kind==='piece'?'.reserve':'.cards')
    if(target)fly(layer,e.kind==='piece'?figurine({t:e.t,s:1}):relic(e.id),focus,{...center(target),size:42},280/speed)
   }
  }
  if((win||loss)&&!signal.aborted){
   const ribbon=node(layer,'ribbon',win?'승리':'패배')
   play(ribbon,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],190)
   sound(win?784:110);await wait(570)
  }else await wait(100)
 }finally{layer.remove()}
}
