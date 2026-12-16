import {S} from './landlord-data.mjs'
const name=k=>S[k]?.name||''
const gone=e=>e.type==='break'||e.type==='remove'
export function describe(e){
 const from=name(e.source),to=name(e.k)
 const pair=e.from!==e.i||e.source!==e.k
 return (pair?from+' → ':'')+to+' · '+e.label+(e.value?' '+e.value:'')
}
export function formula(x){
 if(x.zero)return '지급 무효 → 0'
 const sum=x.bonus?'('+x.base+' + '+x.bonus+')':String(x.base)
 return sum+(x.m!==1?' × '+Number(x.m.toPrecision(6)):'')+' = '+x.pay.toLocaleString('ko-KR')
}
// Playback only reads the completed spin. Each frame can be visited in either
// direction, including the moment before a destroyed cell is filled again.
export const bigPay=(sum,rent)=>rent?sum>=rent/3:sum>=100
export function framesFor(f){
 const board=f.start.map(k=>k?{k}:null),frames=[]
 const frame=(kind,more)=>frames.push({kind,board:board.slice(),sum:0,...more})
 frame('land',{title:'릴 정지',caption:'심볼 배치 완료'})
 for(const e of f.events){
  const prev=frames.at(-1),first=prev.events?.[0]
  board[e.i]={k:e.k,gone:gone(e)||(!['spawn','transform'].includes(e.type)&&board[e.i]?.gone)}
  if(first&&first.from===e.from&&first.type===e.type&&first.label===e.label&&first.value===e.value&&first.source===e.source&&e.i!==first.i){
   prev.events.push(e);prev.board=board.slice()
   prev.caption=name(e.source)+' · '+prev.events.length+'칸 '+e.label+' '+e.value
  }else frame('effect',{title:e.label,caption:describe(e),events:[e]})
 }
 let sum=0
 for(let col=0;col<5;col++){
  const cells=[]
  for(let i=col;i<20;i+=5){
   const payments=f.paid.filter(x=>x.i===i)
   if(!payments.length&&!f.empty[i])continue
   const n=payments.reduce((a,b)=>a+b.pay,f.empty[i])
   board[i]={...board[i],pay:n};cells.push({i,n});sum+=n
  }
  if(cells.length)frame('coins',{sum,cells,col,title:(col+1)+'열 정산',delta:cells.reduce((n,x)=>n+x.n,0)})
 }
 if(f.misc||f.other.length){sum+=f.misc;frame('extra',{sum,delta:f.misc,title:'추가 정산',caption:f.other.map(x=>x.name).slice(0,3).join(' · ')})}
 frame('total',{sum,title:'정산 완료',caption:'스핀 비용 −1'})
 return frames
}

// Small, quantized colour fields keep the felt texture crisp on a large display.
export function felt(){
 const c=document.createElement('canvas');c.className='felt';c.setAttribute('aria-hidden','true')
 c.width=400;c.height=250
 const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height)
 const palette=[[9,35,43],[10,44,49],[12,54,55],[12,62,59],[17,71,64],[20,77,68],[25,83,72]]
 for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){
  let x=(i-200)/80,y=(j-125)/80
  for(const [u,v,s] of [[-1.95,-.83,4.7],[1.84,.68,-5.4],[.78,-1.6,3.2],[-.95,1.7,-3.6]]){
   const a=x-u,b=y-v,t=s*Math.exp(-(a*a+b*b)*.57)
   x=u+a*Math.cos(t)-b*Math.sin(t);y=v+a*Math.sin(t)+b*Math.cos(t)
  }
  const w=Math.sin(4*y+1.8*x+2*Math.sin(2*x-y))+.45*Math.sin(9*y+4*x+Math.sin(3*y))+.18*Math.cos(17*x+9*y)
  const p=palette[Math.max(0,Math.min(6,Math.floor(3.55+2*w)))],d=(j*400+i)*4
  const grain=((i*173+j*379+i*j*17)%11)-5
  for(let k=0;k<3;k++)img.data[d+k]=p[k]+grain
  img.data[d+3]=255
 }
 ctx.putImageData(img,0,0);document.body.prepend(c)
}

export function playback({root,film,landing,columns,settle,icon,sign,fmt,tone,finish,manual,reduced,speed=1,rent}){
 const q=s=>root.querySelector(s),grid=q('.grid'),counter=q('.payout strong'),cash=q('.cash strong')
 const frames=settle?framesFor(film):[],effects=frames.filter(x=>x.kind==='effect').length
 const start=landing.map(k=>k?{k}:null)
 const timers=new Set(),motion=new Set(),lights=[...q('.reelLights').children]
 // The site-wide game speed (game-speed.js) multiplies on top of this table's own 연출 속도.
 const duration=ms=>(globalThis.GameSpeed?GameSpeed.ms(ms):ms)/speed
 let index=-1,paused=manual,done=false,rolling=columns.length>0&&!reduced
 const later=(fn,ms)=>{const id=setTimeout(()=>{timers.delete(id);if(!done)fn()},ms);timers.add(id)}
 function animate(el,keys,options){
  if(reduced||!el)return
  const a=el.animate(keys,typeof options==='number'?duration(options):{...options,duration:duration(options.duration)});motion.add(a);a.onfinish=a.oncancel=()=>motion.delete(a)
 }
 function clear(){
  for(const id of timers)clearTimeout(id)
  timers.clear();for(const a of motion)a.cancel();motion.clear()
  root.querySelectorAll('.flight,.spark,.links,.drum').forEach(el=>el.remove())
 }
 function countUp(el,from,to,format){
  if(reduced||paused||from===to)return
  const steps=12
  el.textContent=format(from)
  for(let j=1;j<=steps;j++)later(()=>{el.textContent=format(j===steps?to:Math.round(from+(to-from)*(1-(1-j/steps)**2)))},duration(65+225*j/steps))
 }
 function end(){if(done)return;done=true;clear();finish()}
 const art=k=>k?icon(S[k].icon):'<i class="pip"></i>'
 const money=n=>icon(0)+'<span>'+fmt(n)+'</span>'
 function paint(board){
  grid.innerHTML=board.map(x=>'<span class="cell stage'+(x?.gone?' gone':'')+'">'+art(x?.k)+(x?.pay!=null?'<b>'+sign(x.pay)+'</b>':'')+'</span>').join('')
 }
 const cell=i=>grid.children[i]
 const rect=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}}
 function fly(from,to,negative=false){
  if(reduced)return
  const a=rect(from),b=rect(to),el=document.createElement('span')
  el.className='flight'+(negative?' debit':'');el.innerHTML=negative?'−':icon(0)
  el.style.left=a.x+'px';el.style.top=a.y+'px';root.append(el)
  const x=b.x-a.x,y=b.y-a.y
  animate(el,[{transform:'translate(-50%,-50%) scale(.7)',opacity:0},{transform:'translate('+(x*.38-14)+'px,'+(y*.35-39)+'px) scale(1.25)',opacity:1,offset:.42},{transform:'translate('+(x-14)+'px,'+(y-14)+'px) scale(.55)',opacity:0}],{duration:340,easing:'ease-in',fill:'forwards'})
 }
 function sparks(target,color){
  if(reduced)return
  for(let i=0;i<8;i++){
   const el=document.createElement('i');el.className='spark';el.style.background=color;target.append(el)
   const t=i*Math.PI/4,r=18+i%3*9
   animate(el,[{transform:'scale(1.6)'},{transform:'translate('+Math.round(r*Math.cos(t))+'px,'+Math.round(r*Math.sin(t))+'px) rotate(90deg)',opacity:0}],{duration:340,fill:'forwards'})
  }
 }
 function link(a,b,color){
  if(a===b)return
  const r=rect(grid),u=rect(a),v=rect(b),dx=v.x-u.x,dy=v.y-u.y,d=Math.hypot(dx,dy)||1,pad=Math.min(u.w,u.h)*.34
  const el=document.createElement('i');el.className='links'
  Object.assign(el.style,{left:(u.x-r.x+dx/d*pad+grid.clientWidth/2)+'px',top:(u.y-r.y+dy/d*pad+grid.clientHeight/2)+'px',width:Math.max(4,d-2*pad)+'px',transform:'rotate('+Math.atan2(dy,dx)+'rad)',color})
  grid.append(el)
 }
 function label(target,value,color){
  const b=document.createElement('b');b.className='pop';b.style.background=color;b.textContent=value;target.append(b)
  animate(b,[{transform:'translateY(8px) scale(.6)'},{transform:'translateY(-3px) scale(1.18)',offset:.58},{transform:'none'}],220)
 }
 function controls(){
  for(const b of root.querySelectorAll('[data-a=hold]')){b.textContent=paused?'▶ 계속':'Ⅱ 멈춤';b.disabled=rolling}
  for(const b of root.querySelectorAll('[data-a=backFrame]'))b.disabled=rolling||index<=0
  for(const b of root.querySelectorAll('[data-a=nextFrame]'))b.disabled=rolling||index>=frames.length-1
 }
 function display(title,caption,artwork,step){
  q('.ticker').textContent=caption
  q('.stageTitle').textContent=title;q('.stageCaption').textContent=caption
  q('.stageArt').innerHTML=artwork;q('.stageStep').textContent=step
  q('.track i').style.transform='scaleX('+(rolling?0:(index+1)/frames.length)+')'
  controls()
 }
 const punch=el=>animate(el,[{transform:'scale(.91)'},{transform:'scale(1.14) rotate(-3deg)',offset:.45},{transform:'none'}],245)
 function draw(i){
  if(i>=frames.length)return end()
  clear();index=Math.max(0,i)
  const f=frames[index],last=f.kind==='total'
  paint(f.board)
  counter.innerHTML=icon(0)+'<span>'+sign(f.sum)+'</span>'
  cash.innerHTML=money(film.cash-1+(last?f.sum:0))
  if(rent){
   const balance=film.cash-1+(last?f.sum:0)
   q('.meter i').style.width=Math.max(0,Math.min(100,balance/rent*100))+'%'
   q('.due>span').textContent=balance>=rent?'납부 가능':fmt(rent-balance)+'코인 부족'
  }
  lights.forEach((light,j)=>light.classList.toggle('lit',last||f.col===j))
  let caption=f.caption,artwork=icon(0),delay=210
  if(f.kind==='effect'){
   const e=f.events[0],color=gone(e)||e.type==='loss'?'#ff7669':e.type==='multiply'||e.type==='copy'?'#c49bff':e.type==='spawn'||e.type==='transform'?'#65f8bb':'#ffcf54'
   if(!manual&&!reduced){
    const soundKind={break:'break',remove:'sacrifice',spawn:'place',transform:'rare',multiply:'combo',copy:'shield'}[e.type]
    if(soundKind)window.RogueStage?.cue(soundKind,'',cell(e.i))
   }
   grid.classList.add('spotlight')
   cell(e.from).classList.add('origin')
   artwork=art(e.source)+(e.source!==e.k||e.from!==e.i?'<span>➜</span>'+art(e.k):'')+(e.value?'<strong>'+e.value+'</strong>':'')
   for(const hit of f.events){
    const target=cell(hit.i)
    target.classList.add('hit');target.style.setProperty('--hit',color)
    link(cell(hit.from),target,color);label(target,hit.value||hit.label,color)
    const sprite=target.querySelector('.sprite')
    sparks(target,color)
    if(gone(hit))animate(sprite,[{opacity:1,transform:'scale(1.16)'},{opacity:1,transform:'rotate(-9deg)'},{opacity:.35,transform:'scale(.6) rotate(12deg)'}],{duration:320,fill:'forwards'})
    else if(['spawn','transform'].includes(hit.type))animate(sprite,[{transform:'scale(.2) rotate(-18deg)'},{transform:'scale(1.22)',offset:.7},{transform:'none'}],320)
    else punch(sprite)
   }
   tone(gone(e)?145:e.type==='multiply'?660:494,.12,0,gone(e)?'sawtooth':'triangle')
   delay=Math.max(390,Math.min(740,5200/Math.max(1,effects)))
  }else if(f.kind==='coins'||f.kind==='extra'){
   caption=(caption?caption+' · ':'')+f.title+' '+sign(f.delta)
   artwork=icon(0)+'<strong>'+sign(f.delta)+'</strong>'
   for(const x of f.cells||[]){
    const target=cell(x.i);target.classList.add('paying')
    if(x.n){fly(target,counter,x.n<0);punch(target.querySelector('b'))}
   }
   countUp(counter.querySelector('span'),f.sum-f.delta,f.sum,sign)
   punch(counter);tone([392,440,494,587,659,784][f.col??5],.13,0,'triangle');delay=370
  }else if(last){
   // E2: a big payout (a third of the current rent; 100+ without rent) gets its own rising chord and label.
   const big=bigPay(f.sum,rent)
   caption=(big?'고액 지급 · ':'')+'총 지급 '+sign(f.sum)+'   ·   순수익 '+sign(f.sum-1)
   artwork=icon(0)+'<strong>'+sign(f.sum)+'</strong>'
   if(f.sum)fly(counter,cash,f.sum<0)
   countUp(cash.querySelector('span'),film.cash-1,film.cash-1+f.sum,fmt)
   punch(cash);punch(counter);tone(784,.17,0,'triangle');tone(988,.22,.075,'triangle')
   if(big){tone(1175,.24,.15,'triangle');tone(1568,.3,.23,'triangle');counter.classList.add('bigPay');later(()=>counter.classList.remove('bigPay'),900)}
   delay=big?820:580
  }
  if(f.kind!=='effect')grid.classList.remove('spotlight')
  display(f.title,caption,artwork,(index+1)+' / '+frames.length)
  if(!paused)later(()=>draw(index+1),duration(delay))
 }
 function land(){rolling=false;if(settle)draw(0);else end()}
 function roll(){
  paint(start);display('릴 회전','릴을 돌리는 중',art('cherry')+art('coin')+art('cat'),'SPIN')
  if(settle)cash.innerHTML=money(film.cash-1)
  const symbols=Object.keys(S).filter(k=>S[k].r<4),r=grid.getBoundingClientRect()
  columns.forEach((col,j)=>{
   const top=cell(col).getBoundingClientRect(),pitch=cell(col+5).getBoundingClientRect().top-top.top
   const box=document.createElement('div');box.className='drum'
   Object.assign(box.style,{left:(top.left-r.left-grid.clientLeft)+'px',top:(top.top-r.top-grid.clientTop)+'px',width:top.width+'px',height:(pitch*3+top.height)+'px'})
   const n=9+j*2,ms=545+j*124
   const strip=document.createElement('div')
   for(let row=-1;row<n+5;row++){
    const k=row>=0&&row<4?landing[col+row*5]:symbols[(col*31+(row+2)*17+(film?.turn||1)*13)%symbols.length]
    strip.insertAdjacentHTML('beforeend','<span style="height:'+pitch+'px"><i class="face" style="height:'+top.height+'px">'+art(k)+'</i></span>')
   }
   box.append(strip);grid.append(box);lights[col].classList.add('turning')
   const y=n=>'translateY('+n+'px)'
   animate(strip,[{transform:y(-(n+1)*pitch),easing:'cubic-bezier(.21,.04,.46,.97)'},{transform:y(-pitch*.88),offset:.86},{transform:y(-pitch*1.04),offset:.94},{transform:y(-pitch)}],{duration:ms,fill:'forwards'})
   later(()=>{box.remove();lights[col].classList.remove('turning');lights[col].classList.add('lit');tone(135+j*36,.07);tone(640+j*65,.035,0,'triangle')
    for(let row=0;row<4;row++)cell(col+row*5).classList.add('landed')
    if(j===columns.length-1)later(land,duration(130))
   },duration(ms))
  })
 }
 if(rolling)roll();else draw(0)
 return action=>{
  if(action==='finishFX')return end()
  if(rolling||done)return
  if(action==='hold'){paused=!paused;draw(index)}
  if(action==='nextFrame'||action==='backFrame'){paused=true;draw(Math.min(frames.length-1,index+(action==='nextFrame'?1:-1)))}
 }
}
