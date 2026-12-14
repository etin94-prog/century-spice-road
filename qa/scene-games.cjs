// Shared description of the nine games for the fixed test scenes (qa/scene-*.cjs) and the P4 input checks (qa/rogue-p4.cjs).
// Each entry says how to reach the first real decision, how to come back after a reload, and which input is the first action.
const web=(key,pick)=>({read:new Function('return (()=>{const v=JSON.parse(localStorage.getItem('+JSON.stringify(key)+')||"null");const d=v&&v.data?v.data:v;return d?('+pick+')(d):null})()')})
const a=name=>'[data-a="'+name+'"]:visible',act=name=>'[data-act="'+name+'"]:visible'
const tap=async(p,sel,timeout=30000)=>p.locator(sel).first().click({timeout})
const maybe=async(p,sel,timeout=1500)=>{try{await p.locator(sel).first().click({timeout});return true}catch{return false}}
const state=(p,g)=>p.evaluate(g.read)
const until=(p,g,test,arg,timeout=60000)=>p.waitForFunction(([read,test,arg])=>{const s=(0,eval)('('+read+')')();return s&&(0,eval)('('+test+')')(s,arg)},[g.read.toString(),test.toString(),arg],{timeout})
const games={
 rh:{name:'로그 화투',page:'roguehanafuda.html',...web('__roguehanafuda-v2:','d=>d.run'),
  task:'첫 달입니다. 이번 달 집세를 내려면 무엇을 해야 하는지, 지금 낼 패를 고르고 이유를 말해 주세요.',
  start:async p=>{await tap(p,a('setup'));await tap(p,a('start'));await maybe(p,a('close'),4000);await p.waitForSelector('.hand .tile')},
  resume:async p=>{await p.waitForSelector('.hand .tile')},
  first:async(p,g,click)=>{await click(p.locator('.hand .tile').first());await until(p,g,s=>s.phase!=='resolve')},
  mute:a('mute')},
 dng:{name:'블랙잭 던전',page:'gamblers.html',...web('__dng-v2:','d=>d.run'),
  task:'첫 전투입니다. 히트할지 스탠드할지 고르고, 한도를 넘으면 어떻게 되는지 말해 주세요.',
  start:async p=>{await tap(p,a('new'));await tap(p,a('begin'));await tap(p,a('pick'));await p.waitForSelector('[data-a=hit]:enabled')},
  resume:async p=>{await tap(p,a('resume'));await p.waitForSelector('[data-a=hit]:enabled')},
  first:async(p,g,click)=>{const n=(await state(p,g)).b.sides[0].table.length;await click(p.locator('[data-a=hit]:enabled').first());await until(p,g,(s,n)=>s.b.sides[0].table.length>n||!!s.b.result||s.phase!=='battle',n)},
  mute:a('sound')},
 ins:{name:'인스크립션',page:'inscryption.html',...web('__inscryption-v2:','d=>d.g'),
  task:'첫 전투입니다. 카드를 한 장 내려놓고, 종을 치면 저울이 어떻게 움직일지 말해 주세요.',
  start:async(p,g)=>{
   await tap(p,'[data-a="start"]:enabled')
   for(let n=0;n<12;n++){
    const s=await state(p,g);if(s?.screen==='battle')break
    if(!(await maybe(p,'[data-a="visit 0"]:enabled'))&&!(await maybe(p,'[data-a="choose 0"]:enabled'))&&!(await maybe(p,'[data-a="leave"]:enabled')))await p.waitForTimeout(300)
   }
   await until(p,g,s=>s.screen==='battle'&&s.b.hand.length>0)},
  resume:async(p,g)=>{await tap(p,'[data-a="resume"]:enabled');await until(p,g,s=>s.screen==='battle')},
  first:async(p,g,click)=>{const s=await state(p,g),i=Math.max(0,s.b.hand.findIndex(c=>c.id==='sq')),n=s.b.hand.length;await tap(p,'[data-a="hand '+i+'"]:enabled');await click(p.locator('[data-a="slot me 0"]:enabled').first());await until(p,g,(s,n)=>s.b.hand.length<n,n)},
  mute:a('sound')},
 cloverpit:{name:'클로버핏',page:'cloverpit.html',read:new Function('return localStorage.getItem("board.cloverpit.v1")'),
  task:'첫 기한입니다. 스핀을 돌리기 전에, 기한을 넘기려면 돈을 어디에 얼마나 넣어야 하는지 말해 주세요.',
  start:async p=>{await tap(p,'button:visible[data-a="start"][data-k="1"]');await p.waitForSelector('button:visible[data-a="spin"]')},
  resume:async p=>{await p.waitForSelector('button:visible[data-a="spin"]')},
  first:async(p,g,click)=>{const before=await state(p,g);await click(p.locator('button:visible[data-a="spin"]').first());await p.waitForFunction(b=>localStorage.getItem('board.cloverpit.v1')!==b,before);await p.waitForSelector('.reels:not(.rolling)')},
  mute:'button:visible[data-a="sound"]'},
 landlord:{name:'집주인이 너무해',page:'landlord.html',...web('__landlord-v2:','d=>d.run'),
  task:'첫 월세 전입니다. 남은 스핀 안에 월세를 낼 수 있을지, 무엇을 고를지 말해 주세요.',
  start:async p=>{await tap(p,a('new'));await tap(p,a('start'));await p.waitForSelector('[data-a=spin]:visible')},
  resume:async p=>{await tap(p,a('resume'));await p.waitForSelector('[data-a=spin]:visible')},
  back:async p=>{await tap(p,a('resume'))},
  first:async(p,g,click)=>{const n=(await state(p,g)).turn??0;await click(p.locator('[data-a=spin]:visible').first());await p.waitForSelector('[data-a=choose],[data-a=skip]',{state:'attached'})},
  mute:a('mute')},
 guseulbi:{name:'구슬비 공방',page:'guseulbi.html',...web('guseulbi-v1','d=>d.run'),
  task:'첫 장날입니다. 제안된 장치 중 하나를 골라 어디에 놓을지, 왜 그 자리인지 말해 주세요.',
  start:async(p,g)=>{await tap(p,'[data-board="glass"]');await tap(p,'[data-act="new"]');await maybe(p,'dialog [data-act="close"]',6000);await p.waitForSelector('[data-pick="0"]')},
  resume:async p=>{await maybe(p,act('resume'),6000);await maybe(p,'dialog [data-act="close"]',1500);await p.waitForSelector('[data-pick="0"]')},
  back:async p=>{await maybe(p,act('resume'),6000);await maybe(p,'dialog [data-act="close"]',1500)},
  first:async(p,g,click)=>{await click(p.locator('[data-pick="0"]').first());await until(p,g,s=>s.phase!=='offer'&&s.phase!=='pick'||!!s.held||!!s.hand,null,15000).catch(()=>{})},
  mute:act('mute')},
 balatro:{name:'발라트로',page:'balatro.html',...web('__balatro-v2:','d=>d.run'),
  task:'첫 블라인드입니다. 낼 카드를 고르고, 칩과 배수가 어떻게 계산될지 말해 주세요.',
  start:async p=>{await tap(p,'[data-a="setup"]:enabled');await p.fill('#seed','SCENE1');await tap(p,'[data-a="new"]:enabled');await tap(p,'[data-a="begin"]:enabled');await p.waitForSelector('[data-a^="select "]')},
  resume:async p=>{await tap(p,'[data-a="setup"]:enabled');await tap(p,'[data-a="resume"]:enabled');await p.waitForSelector('[data-a^="select "]')},
  first:async(p,g,click)=>{const s=await state(p,g);await tap(p,'[data-a="select '+s.hand[0]+'"]:enabled');await click(p.locator('[data-a="discard"]:enabled').first());await until(p,g,(s,n)=>s.dis<n,s.dis)}},
 gambonanza:{name:'감보난자',page:'gambonanza.html',...web('__gambonanza-v1:','d=>d.run'),
  task:'첫 대국입니다. 기물 하나를 움직이고, 다음에 어느 칸이 무너질지 말해 주세요.',
  start:async p=>{await p.waitForSelector('[data-act="tutorial"]');await tap(p,act('tutorial'));await tap(p,act('start'));await p.waitForSelector('[data-act="cell:17"]')},
  resume:async p=>{await tap(p,act('resume'));await p.waitForSelector('[data-act="cell:17"]')},
  first:async(p,g,click)=>{await tap(p,act('cell:17'));await click(p.locator(act('cell:12')).last());await until(p,g,s=>s.turn>=1)}},
 passant:{name:'Passant',page:'passant.html',clock:['started'],...web('__passant-v2:','d=>d.run'),
  task:'첫 판입니다. 한 수를 두고, 이 판을 이기는 방법이 무엇인지 말해 주세요.',
  start:async p=>{await tap(p,a('new'));await tap(p,'summary:visible');await p.fill('#seed','42');await tap(p,a('begin'));await maybe(p,a('close'),4000);await tap(p,a('path:standard'));await p.waitForSelector('[data-a="sq:12"]')},
  resume:async p=>{await tap(p,a('resume'));await p.waitForSelector('[data-a="sq:12"]')},
  first:async(p,g,click)=>{await tap(p,a('sq:12'));await click(p.locator(a('sq:28')).last());await until(p,g,s=>s.b.side===1&&s.b.turn>=2)}}
}
module.exports={games,tap,maybe,state,until}
