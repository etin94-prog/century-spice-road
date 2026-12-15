// B1/B2: task-limited visual heuristics. The policy receives only screen labels,
// hit-test geometry and displayed highlights. Save access stays in the test oracle.
const tasks={
 rh:['.hand .tile','.field-empty.open'],
 dng:['[data-a=hit],[data-a=stand]'],
 ins:['[data-a^="hand "]','[data-a^="slot me "]'],
 cloverpit:['[data-a=spin]'],landlord:['[data-a=spin]'],
 guseulbi:['[data-pick]'],
 balatro:['[data-a^="select "]','[data-a=play],[data-a=discard]'],
 gambonanza:['.cell[aria-label*="아군"]','.cell.legal,.cell.take'],
 passant:['.sq[aria-label*="아군"]','.sq.move,.sq.take']
}
function choose(id,bot,items,hint){
 const careful=bot==='B2'
 const risk=hint.match(/초과\s*(\d+)\s*\/\s*(\d+)/)
 const rate=risk?+risk[1]/+risk[2]:0
 const rank=x=>{
  let n=x.area/(1+x.distance)
  if(!careful)return n
  if(x.ready)n+=50
  if(x.match)n+=20
  if(x.take)n+=10
  if(x.risk)n-=40
  if(id==='ins'&&/다람쥐|놓기/.test(x.text))n+=40
  if(id==='dng'&&(rate>.33?/스탠드/:/히트/).test(x.text))n+=40
  if(id==='balatro'&&/버리기/.test(x.text))n+=40
  if(id==='guseulbi'&&/매번|통과|닿으면/.test(x.text))n+=10
  if(/폰|졸/.test(x.text))n+=5
  return n
 }
 return items.filter(x=>x.area>0).sort((a,b)=>rank(b)-rank(a))[0]
}
async function attempt(p,id,bot){
 const trace=[]
 for(const selector of tasks[id]){
  await p.waitForTimeout(300)
  const list=p.locator(selector)
  const visible=await list.evaluateAll(nodes=>nodes.flatMap((el,i)=>{
   if(el.disabled||!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))return []
   const r=el.getBoundingClientRect(),w=innerWidth,h=innerHeight
   const l=Math.max(0,r.left),t=Math.max(0,r.top),b=Math.min(h,r.bottom),a=Math.min(w,r.right)
   if(a<=l||b<=t)return []
   const x=(a+l)/2,y=(b+t)/2
   if(!el.contains(document.elementFromPoint(x,y)))return []
   return [{i,text:(el.getAttribute('aria-label')||el.innerText).replace(/\s+/g,' ').slice(0,75),
    area:(a-l)*(b-t)/(w*h),distance:Math.hypot(x/w-.5,y/h-.5),
    ready:el.matches('.ready'),match:el.matches('.match'),take:el.matches('.take'),risk:el.matches('.warning,.risk,.danger')}]
  }))
  const hint=id==='dng'?await p.locator('.controls .hint').innerText():''
  const chosen=choose(id,bot,visible,hint)
  if(!chosen&&id==='ins'&&trace.length){
   const advice=await p.locator('.commands [aria-live]').innerText()
   const match=advice.match(/손에서 (.+?) 카드를 골라/)
   if(match){
    const card=p.locator(tasks.ins[0]).filter({hasText:match[1]}).first()
    await card.tap()
    const slot=p.locator(selector+':enabled').first()
    await slot.tap()
    trace.push('안내 후 '+match[1],'놓기')
    break
   }
  }
  if(!chosen){if(!trace.length)throw Error('No visible task controls '+selector);break}
  trace.push(chosen.text||selector)
  await list.nth(chosen.i).tap({timeout:8000})
 }
 return trace
}
module.exports={attempt,choose}
