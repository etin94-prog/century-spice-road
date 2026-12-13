// Fullscreen and landscape play.
// A phone held upright can still play in landscape: where the browser allows it (Android in fullscreen)
// the screen orientation is locked; otherwise the page is turned 90° with CSS and every size-based rule of
// passant.css is re-evaluated against the turned page, so the landscape layout applies.
const doc=document.documentElement,KEY='passant-wide'
const portrait=matchMedia('(orientation: portrait)')
const fsElement=()=>document.fullscreenElement||document.webkitFullscreenElement
let wide=false,locked=false,ownFull=false,busy=false,notify=()=>{}
try{wide=localStorage.getItem(KEY)==='1'}catch{}

export const canFull=()=>!!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
export const isFull=()=>!!fsElement()
export const isWide=()=>wide
// The landscape button matters only while the device is upright, or to turn the mode off again.
export const showWide=()=>wide||portrait.matches
export const rotated=()=>wide&&!locked&&portrait.matches

async function enterFull(){
 const el=doc,req=el.requestFullscreen||el.webkitRequestFullscreen
 await req.call(el,{navigationUI:'hide'})
}
async function exitFull(){
 const exit=document.exitFullscreen||document.webkitExitFullscreen
 if(fsElement())await exit.call(document)
}

export async function toggleFull(){
 if(busy)return;busy=true
 try{if(isFull())await exitFull();else{await enterFull();ownFull=false}}catch{}
 busy=false;apply()
}

export async function toggleWide(){
 if(busy)return;busy=true
 try{
  if(wide){
   wide=false
   if(locked){try{screen.orientation.unlock()}catch{}locked=false;if(ownFull)await exitFull().catch(()=>{})}
   ownFull=false
  }else{
   wide=true
   if(portrait.matches&&canFull()&&screen.orientation?.lock){
    const was=isFull()
    try{
     if(!was){await enterFull();ownFull=true}
     await screen.orientation.lock('landscape');locked=true
    }catch{
     locked=false
     if(ownFull){await exitFull().catch(()=>{});ownFull=false}
    }
   }
  }
  try{wide?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY)}catch{}
 }finally{busy=false;apply()}
}

// Media queries are answered for the turned page (width and height swapped) while rotated.
const sizeFeature=/\(\s*(min-|max-)?(width|height|orientation)\s*:\s*([^)]+)\)/
function answer(text,w,h){
 return text.split(',').some(query=>{
  let q=query.trim(),negate=false
  if(/^not\s/i.test(q)){negate=true;q=q.replace(/^not\s+/i,'')}
  const ok=(q.match(/\([^)]*\)/g)||[]).every(f=>{
   const m=f.match(sizeFeature)
   if(!m)return matchMedia(f).matches
   const [,range,name,raw]=m,value=raw.trim()
   if(name==='orientation')return (h>=w?'portrait':'landscape')===value
   const size=parseFloat(value)*(value.endsWith('em')?16:1),actual=name==='width'?w:h
   return range==='min-'?actual>=size:range==='max-'?actual<=size:actual===size
  })
  return negate?!ok:ok
 })
}
const original=new WeakMap()
const viewportUnit=/(-?\d*\.?\d+)(?:s|d|l)?v(h|w)\b/g
function sheets(){return [...document.styleSheets].filter(s=>{try{return (/passant\.css/.test(s.href||'')||s.ownerNode?.hasAttribute('data-passant-css'))&&s.cssRules}catch{return false}})}
function remap(on){
 const w=innerHeight,h=innerWidth
 const walk=rules=>{
  for(const rule of rules){
   if(rule instanceof CSSMediaRule){
    if(!original.has(rule))original.set(rule,rule.media.mediaText)
    const text=original.get(rule)
    if(sizeFeature.test(text)){
     const next=on?(answer(text,w,h)?'all':'not all'):text
     if(rule.media.mediaText!==next)rule.media.mediaText=next
    }
    walk(rule.cssRules)
   }else if(rule instanceof CSSStyleRule){
    // Rules written for the turned page already speak in physical units.
    if(rule.selectorText.includes('pz-rotated'))continue
    if(!original.has(rule)){
     const css=rule.style.cssText
     if(!/\d(?:s|d|l)?v[hw]\b/.test(css)){original.set(rule,null);continue}
     original.set(rule,css)
    }
    const css=original.get(rule)
    if(css==null)continue
    const next=on?css.replace(viewportUnit,(_,n,axis)=>'calc('+n+' * var(--pz-v'+axis+'))'):css
    if(rule.style.cssText!==next)rule.style.cssText=next
   }
  }
 }
 for(const s of sheets())walk(s.cssRules)
}

let last=null
export function apply(){
 const turn=rotated()
 doc.classList.toggle('pz-rotated',turn)
 doc.classList.toggle('pz-full',isFull())
 const key=turn+':'+innerWidth+'x'+innerHeight
 if(turn||last?.startsWith('true'))if(key!==last)remap(turn)
 last=key
 notify()
}

export function init(onChange){
 notify=onChange
 addEventListener('resize',apply)
 portrait.addEventListener('change',apply)
 for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{
  if(!isFull()){locked=false;ownFull=false}
  apply()
 })
 apply()
}
