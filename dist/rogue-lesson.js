// Read-only summaries of public results. No lookahead or changes to save formats.
;(()=>{
 const methods={
  balatro({steps,shortened}){
   let best=0,step=0
   for(let i=1;i<steps.length;i++){
    const diff=steps[i].c*steps[i].m-steps[i-1].c*steps[i-1].m
    if(Number.isFinite(diff)&&diff>best){step=i;best=diff}
   }
   if(!step)return ''
   return (shortened?'표시 구간 중 ':'')+'칩 × 배수가 가장 많이 오른 단계 · '+steps[step].label+' (+'+Number(best.toPrecision(6)).toLocaleString('ko-KR')+') · 덧셈과 곱셈 순서를 확인하세요.'
  },
  landlord({paid,names}){
   const totals=new Map()
   for(const {k,pay} of paid)totals.set(k,(totals.get(k)||0)+pay)
   const first=[...totals].sort((a,b)=>b[1]-a[1])[0]
   return first&&first[1]>0?'이번 스핀 최다 지급 · '+names[first[0]].name+' 합계 '+first[1]+'코인 · 제거 전 연계 조건도 확인하세요.':''
  },
  cloverpit({bank,cash,goal}){
   const balance=bank+cash-goal
   if(balance===0n)return '지갑과 예금 합계가 목표와 일치 · 지갑 잔액을 모두 입금해야 합니다.'
   return balance<0n?'지갑과 예금을 합쳐도 '+(-balance).toLocaleString('ko-KR')+' 부족 · 다음에는 지출 전에 부족액부터 확인하세요.':'지갑과 예금 합계가 목표보다 '+balance.toLocaleString('ko-KR')+' 많음 · 납부 전에 예금 잔액을 확인하세요.'
  },
  gambonanza({captures=0,interest=0,golden=0,extra=0}){
   const amount=captures+interest+golden+extra
   return '기본 수당 외 수입 $'+amount+(captures>0?' · 포획 '+captures+'회':'')+' · 다음 포획 전 붕괴 예고 칸을 확인하세요.'
  },
  passant({result,score,goal,turn,mate}){
   return result+' · '+turn+'턴'+(mate?'':score>=goal?' · 목표 대비 +'+(score-goal)+'점':' · 점수 목표까지 '+(goal-score)+'점')+(mate?'':score>=goal?' · 목표 유지 턴을 확인하세요.':' · 교환 후 점수를 먼저 계산하세요.')
  },
  inscryption({me,foe}){
   const open=[],exposed=[]
   for(let i=0;i<me.length;i++){
    if(me[i]&&!foe[i])open.push(i+1)
    if(!me[i]&&foe[i])exposed.push(i+1)
   }
   const lanes=a=>a.length?a.join('·')+'열':'없음'
   return '아군만 배치 · '+lanes(open)+' / 적만 배치 · '+lanes(exposed)+(exposed.length?' · 적만 있는 열의 직접 피해를 확인하세요.':'')
  },
  gamblers({sum,limit}){
   return sum>limit?'한도보다 '+(sum-limit)+'점 초과 · 직전 히트의 위험을 확인하세요.':sum===limit?'한도에 정확히 도달':'한도까지 '+(limit-sum)+'점 · 남은 여유와 히트 위험을 비교하세요.'
  },
  roguehanafuda({history}){
   const go=history.filter(h=>h.go>0)
   return go.length?'고를 선언한 '+go.length+'판 중 나가리 '+go.filter(h=>h.nagari).length+'판 · 몰수 '+go.reduce((s,h)=>s+(h.forfeited||0),0)+'냥 · 다음 고 전에 스톱 점수를 확인하세요.':''
  },
  guseulbi({hits,earned=0}){
   return hits>0?'발동당 '+(earned/hits).toLocaleString('ko-KR',{maximumFractionDigits:1})+'냥':'미발동 · 배치 위치 확인'
  }
 }
 const review=(game,data)=>methods[game](data).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 if(typeof module!=='undefined'&&module.exports)module.exports=review
 else window.rogueReview=review
})()
// Static exercises. Never call game actions or write a campaign save.
;(()=>{
 if(typeof document==='undefined')return
 const accessible=document.createElement('style')
 accessible.textContent=`
  :where(button,a[href],input,select,summary,[tabindex]):focus-visible{
   outline:3px solid #ffe189;outline-offset:-3px;box-shadow:0 0 0 2px #182630
  }
  @media(pointer:coarse){button:where([data-a="help"],[data-act="guide"],[data-a="guide"],[data-act="help"],[data-a="close"],[data-act="close"]){touch-action:manipulation}}
  @media(forced-colors:active){:focus-visible{outline:3px solid Highlight!important}}
 `
 document.head.append(accessible)
 let context
 function feedback(ok){
  const volume=(window.lessonVolume||window.deskVolume)?.()??0
  if(!(volume>0)||!window.AudioContext)return
  try{
   context??=window.sharedAudio??=new AudioContext()
   if(context.state==='suspended')context.resume().catch(()=>{})
   const start=context.currentTime
   const notes=ok?[523.25,783.99]:[329.63]
   notes.forEach((pitch,i)=>{
    const osc=context.createOscillator(),gain=context.createGain(),t=start+i*.085
    osc.frequency.value=pitch
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(.045*Math.min(volume,1),t+.009)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.15)
    osc.connect(gain).connect(context.destination)
    osc.onended=()=>{osc.disconnect();gain.disconnect()}
    osc.start(t);osc.stop(t+.16)
   })
  }catch{/* Visual feedback stays available on devices without audio. */}
 }
 const lessons={
  balatro:["기본 배수가 4입니다. 조커를 어느 순서로 두면 배수가 더 높을까요?","+6 다음 ×2","×2 다음 +6",0,"왼쪽부터 적용합니다. (4+6)×2는 20배, 4×2+6은 14배입니다."],
  landlord:["월세까지 10코인이 부족하고 2스핀이 남았습니다. 한 번에 1코인을 내면 스핀당 평균 지급액은 얼마가 필요할까요?","5코인","6코인",1,"두 번에 총 12코인을 받아야 비용 2코인을 빼고 10코인이 남습니다."],
  cloverpit:["목표 25, 예금 15, 지갑 14입니다. 목표를 채우고 지갑에 최대한 남기려면?","10 입금","14 입금",0,"10을 입금하면 예금이 25가 되고 지갑에는 4가 남습니다. 입금한 돈은 인출할 수 없습니다."],
  gambonanza:["붕괴 예정인 칸에 아군이 있습니다. 이번 수에 그 기물을 구하려면?","대기하기","안전한 칸으로 이동",1,"느낌표는 붕괴 예고입니다. 적의 이동 범위도 살핀 뒤 위험 칸을 벗어나세요."],
  passant:["기본 대국에서 목표 점수를 처음 채웠습니다. 점수로 승리하려면?","한 턴 더 유지","즉시 승리",0,"목표 이상을 2턴 연속 유지해야 합니다. 다음 교환으로 점수가 떨어지지 않는지 보세요."],
  inscryption:["저울이 +2이고 상대 앞줄이 비어 있습니다. 한 번에 +5에 닿으려면 직접 피해가 얼마나 필요할까요?","2점","3점",1,"+2에 직접 피해 3점을 더하면 +5입니다. 앞에 적이 있으면 먼저 그 생물과 싸웁니다."],
  gamblers:["한도 21에서 내 합계가 18입니다. 특수 효과 없이 숫자 4를 더 받으면?","버스트","21점으로 고정",0,"18+4는 22입니다. 한도를 넘으면 버스트로 이번 라운드 점수는 0이 됩니다."],
  roguehanafuda:["집세가 20점이고 현재 22점입니다. 지금 납부를 확정하려면?","고","스톱",1,"스톱은 지금 점수를 확정합니다. 고를 고르고 추가 득점이 없으면 나가리가 됩니다."],
  guseulbi:["일반 장날 목표를 달성했고 낙하가 2번 남았습니다. 태엽 2개를 확보하려면?","즉시 정산","한 번 더 낙하",0,"정산할 때 남은 낙하 횟수만큼 태엽을 받습니다. 태엽은 장치 이동과 다시 뽑기에 씁니다."]
 }
 const followups={
  balatro:["기본 배수 5에 ×3 다음 +4를 적용했습니다. 두 조커의 순서를 바꾸면 배수는 얼마나 더 커질까요?","4 증가","8 증가",1,"5×3+4는 19, (5+4)×3은 27입니다. 차이는 8입니다."],
  landlord:["벌 두 마리가 4코인씩, 꽃 한 송이가 7코인을 냈습니다. 종류별 합계가 큰 쪽은?","벌","꽃",0,"벌 합계는 8코인입니다. 제거 전에는 꽃이 벌의 발동 조건인지도 확인하세요."],
  cloverpit:["기한 직전 목표 200, 예금 165, 지갑 40입니다. 10을 쓰고 남은 돈을 모두 입금하면?","목표 달성","5 부족",1,"165+30은 195입니다. 먼저 35를 입금하면 목표를 채우고 5가 남습니다."],
  gambonanza:["붕괴 예고 칸에 아군이 있습니다. 다른 효과 없이 대기하면 붕괴 전에 이 기물은 어디로 갈까요?","예고 칸에 그대로","안전 칸으로 이동",0,"대기로는 기물이 움직이지 않습니다. 먼저 안전한 칸을 찾으세요."],
  passant:["조기 승진 배지를 장착했습니다. 아군 폰이 6행에서 빈 7행으로 합법적으로 전진하면?","8행까지 기다림","7행에서 승진",1,"조기 승진은 아군 승진 행을 8행에서 7행으로 바꿉니다."],
  inscryption:["저울이 −3입니다. 특수 효과 없이 2열의 적만 공격력 2로 공격합니다. 패배를 피하려면 어디를 막을까요?","2열","빈 1열",0,"2열을 비워 두면 직접 피해 2로 −5가 됩니다."],
  gamblers:["기본 피해 7, 실드 6입니다. 상대가 실드를 관통하면 다른 효과 없이 체력은 얼마나 줄까요?","1","7",1,"관통 공격은 실드로 줄어들지 않습니다. 히트 전 예상 피해와 남은 체력을 비교하세요."],
  roguehanafuda:["스톱하면 24점입니다. 고 이후 추가 득점 없이 나가리가 됐습니다. 보험 없이 스톱보다 몇 점을 잃었을까요?","24점","4점",0,"나가리는 0점입니다. 스톱으로 확정할 수 있었던 24점 전부를 잃었습니다."],
  guseulbi:["이전 장치는 3회 발동에 15냥, 새 장치는 6회에 24냥을 벌었습니다. 발동당 수익이 높은 쪽은?","새 장치","이전 장치",1,"이전은 5냥, 새 장치는 4냥입니다. 다음 배치에서는 발동 횟수와 총수익도 비교하세요."]
 }
 const scenarios={
  balatro:["시작 배수",1,12,4,"배수 덧셈 먼저","배수 곱셈 먼저",n=>[(n+6)*2+"배",n*2+6+"배"],"두 조커가 모두 발동할 때의 배수입니다. 한쪽이 무효라면 순서에 따른 차이가 사라집니다."],
  landlord:["월세 부족액",0,24,10,"2스핀 남음","4스핀 남음",n=>[2,4].map(k=>"평균 "+(n/k+1)+"코인"),"스핀 비용 1을 포함한 회당 최소 평균 지급액입니다. 월세가 임박하면 다음 스핀 수입부터 확인하세요."],
  cloverpit:["현재 지갑",0,24,14,"부족분만 입금","전액 입금",n=>["지갑 "+Math.max(0,n-10)+" · 예금 "+(15+Math.min(n,10)),"지갑 0 · 예금 "+(15+n)],"예금 15, 목표 25 기준입니다. 전액 입금하면 예금이 늘지만 다음 스핀 비용을 지갑에 남길 수 없습니다."],
  gambonanza:["남은 기본 대기",1,3,2,"이동하기","대기하기",n=>["대기 "+n+"회 유지","대기 "+(n-1)+"회 남음"],"추가 효과가 없는 대국입니다. 이동은 기물 위치를 바꾸고, 대기는 위치를 유지한 채 상대에게 차례를 넘깁니다."],
  passant:["목표를 초과한 점수",0,6,2,"3점 기물 잃기","교환 없이 유지",n=>[n<3?"유지 중단 · "+(3-n)+"점 부족":"점수 조건 유지","점수 조건 유지"],"목표 점수를 채운 첫 턴을 가정합니다. 연속 체크나 체크메이트와 별도로 점수 차를 지킬 수 있는지 보세요."],
  inscryption:["현재 저울",-4,4,2,"직접 피해 3점","이번 공격 방어",n=>[n+3>=5?"+5 도달":"반격 후 "+(n+1)+"점","저울 "+n+"점 유지"],"상대가 다음에 2점을 공격합니다. 공격하면 3점을 먼저 주고, 방어하면 두 공격을 모두 막는 예시입니다."],
  gamblers:["현재 합계",13,21,18,"숫자 4 히트","스탠드",n=>[n+4>21?"버스트 · 0점":n+4+"점",n+"점"],"한도 21, 특수 카드와 에이스가 없는 예시입니다. 실제 히트에서는 다음 카드가 달라질 수 있습니다."],
  roguehanafuda:["현재 점수",10,30,22,"스톱","고 이후 나가리",n=>[n>=20?"집세 납부":(20-n)+"점 부족","0점 · 미납"],"집세 20점, 보험과 면제권이 없는 상황입니다. 고는 추가 득점에 성공해야 보상이 커집니다."],
  guseulbi:["남은 낙하",1,6,2,"즉시 정산","한 번 더 낙하 후 정산",n=>["태엽 +"+n,"태엽 +"+(n-1)],"목표를 이미 달성한 일반 장날입니다. 추가 수익이 필요한지, 다음 장날 장치 이동이 중요한지 비교하세요."]
 }
 class Lesson extends HTMLElement{
  connectedCallback(){
   if(this.shadowRoot)return
   const game=this.dataset.game
   let [question,a,b,right,reason]=lessons[game]
   const [label,min,max,value,left,rightLabel,compare,tip]=scenarios[this.dataset.game]
   const root=this.attachShadow({mode:'open'})
   root.innerHTML=`<style>
    :host{display:block;min-width:0;margin:10px 0;color:#fff7de;text-align:left;font:normal 15px/1.55 system-ui,sans-serif;letter-spacing:normal;white-space:normal;overflow-wrap:anywhere}
    details{background:#142630;border:1px solid #56727b;border-radius:10px;padding:0 12px}
    summary{cursor:pointer;padding:11px 0;color:#ffda90;font-weight:750}
    p{margin:0 0 10px}
    section{display:flex;gap:7px;flex-wrap:wrap}
    button{flex:1 1 90px;padding:8px;min-height:44px;border:1px solid #81949b;border-radius:7px;background:#273f4b;font:inherit;color:inherit;cursor:pointer}
    button:focus-visible,summary:focus-visible{outline:3px solid #fff;outline-offset:2px}
    button[aria-pressed=true]{background:#ffe2a6;color:#162330}
    output{display:block;padding:9px 0;color:#ffe1a6}
    output[data-ok=true]{color:#a2f3cf}
    details+details{margin-top:6px}
    input{display:block;width:100%;height:44px;accent-color:#ffda90;margin:0}
    article{flex:1 1 95px;background:#233e49;border-radius:6px;padding:9px;font-size:13px}
    strong{display:block;font-size:16px;color:#a2f3cf}
    small{display:block;padding:10px 0;font-size:13px}
    button,summary{touch-action:manipulation}
    button:active{border-color:#fff;background:#355463}
    @media(prefers-reduced-motion:no-preference){
     :host-context(body:not(.quiet):not(.quietMotion)) button{transition:background-color .12s,color .12s}
    }
   </style><details><summary>한 수 연습</summary><p>${question}</p>
   <section><button type="button">${a}</button><button type="button">${b}</button></section>
   <output aria-live="polite">선택해도 실제 게임에는 영향을 주지 않습니다.</output>
   <button type="button" class="next" hidden>다른 조건으로 연습</button></details>
   <details><summary>조건을 바꿔 비교하기</summary>
    <label>${label} <b></b><input type="range" min="${min}" max="${max}" value="${value}"></label>
    <section aria-live="polite"><article>${left}<strong></strong></article><article>${rightLabel}<strong></strong></article></section>
    <small>${tip}</small>
   </details>`
   window.RogueStage?.settings(root)
   const slider=root.querySelector('input')
   slider.oninput=()=>{
    root.querySelector('b').textContent=slider.value
    const values=compare(Number(slider.value))
    root.querySelectorAll('article strong').forEach((el,i)=>el.textContent=values[i])
   }
   slider.oninput()
   const options=[...root.querySelectorAll('section button')],result=root.querySelector('output')
   const next=root.querySelector('.next')
   let second=false
   next.onclick=()=>{
    second=!second
    ;[question,a,b,right,reason]=(second?followups:lessons)[game]
    root.querySelector('p').textContent=question
    options.forEach((btn,i)=>{btn.textContent=i?b:a;btn.removeAttribute('aria-pressed')})
    result.removeAttribute('data-ok')
    result.textContent='결과를 예상하고 선택하세요.'
    next.textContent=second?'처음 문제로 돌아가기':'다른 조건으로 연습'
    next.hidden=true
    options[0].focus()
   }
   options.forEach((btn,i)=>btn.onclick=()=>{
    next.hidden=false
    options.forEach(item=>item.setAttribute('aria-pressed',String(item===btn)))
    feedback(i===right)
    result.dataset.ok=String(i===right)
    result.textContent=(i===right?'정답입니다. ':'다시 골라 보세요. ')+reason
   })
   // Keep practice controls out of the host game's input and drag handlers.
   for(const type of ['click','input','change','pointerdown','pointerup','keyup']){
    root.addEventListener(type,e=>e.stopPropagation())
   }
   root.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()})
  }
 }
 customElements.define('rogue-lesson',Lesson)
})()
