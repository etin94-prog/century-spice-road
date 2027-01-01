// Per-run mastery and week-scoped boss. No clock, random draws or account bonuses.
export const paths = [["추세","상승으로 거래 수익"],["역발상","건너뛰기 또는 공매도"],["연쇄","콤보 1개 이상"]];
export const bosses = ["황금 황소","공매도왕","회로 파괴자"];
export const legends = ["황금 질주","역풍 돌파","광속 체결","반전의 뿔","검은 장막","정지 명령","황소 행진","곰의 역습","무한 회로"];
export const rank = xp => xp>=6 ? 3 : xp>=3 ? 2 : xp>=1 ? 1 : 0;
export function dailyQuest(date) {
  const index = Math.floor(Date.parse(date.slice(0,4)+'-'+date.slice(4,6)+'-'+date.slice(6,8))/86400000)%3;
  return [['수익 마감',2],['경로 성장',3],['보스 피해',5]][index] ?? ['수익 마감',2];
}
export function encounter(run) {
  const final = run.week === run.totalWeeks;
  const required = !run.endless && (final || run.week===3 || run.week===6);
  const hard = required && !['trainee','intern',undefined].includes(run.difficultyId);
  const hp = (final ? 8 : run.week===3 ? 6 : 7) + Number(hard && run.difficultyId!=='junior');
  const current = run.campaign?.week===run.week;
  const hit = current ? Math.min(hp,run.campaign.hit) : 0;
  const lastDay=run.dayInWeek===5;
  const stage = required && final && hit>=4 ? (run.arc && (hit>=hp-2 || lastDay) ? 3 : 2)
    : required && !final && run.arc && hit>=Math.ceil(hp/2) ? 2 : 1;
  const cards = required && hit<hp && (final ? stage===1 : run.week===3);
  const pact = hard && run.pactWeek===run.week;
  const fee = required && hit<hp ? (cards ? 0 : stage===3 ? 12 : 8) + (pact ? 12 : 0) : 0;
  const name = final ? '월가의 심판자' : run.week===3 ? '편집 감시관' : '징세관';
  return {required,final,hard,hp,hit,stage,cards,pact,fee,name,
    canPact:hard && !pact && run.dayInWeek===1 && !current};
}
export function acceptPact(run) {
  if (!encounter(run).canPact) return false;
  run.pactWeek=run.week;
  return true;
}
export function encounterRule(run) {
  const b=encounter(run);
  if (b.hit===b.hp) return '격파 완료 · 금요일 자산 목표를 지키세요';
  const rule = b.stage===3?'수익 수수료 12%':b.cards ? '유료 이동·버리기·강화 +1T' : '수익 수수료 8%';
  return rule+' · 수익 +1, 경로 발동 +1, '+(b.cards?'전날과 다른 경로 +1':'경로 둘 이상 +1')+' · 희귀 +1'
    +(b.final && b.stage===1?' · 4피해 후 Ⅱ단계(수수료 8%), 초과 피해 소멸':'')
    +(b.hard?' · 침묵 저주 · 무수익 시 역발상만 1피해':'');
}
// Only the slice above the threshold is discounted.
export function rareBasis(gain,limit) {
  return Math.min(gain,limit)+Math.max(0,gain-limit)*.5;
}
export function pattern(run) {
  if (encounter(run).required) return encounterRule(run);
  const {id} = weekBoss(run);
  const last = run.campaign?.week===run.week ? run.campaign : {};
  return [
    last.green ? '돌진 · 오늘도 수익이면 피해 +1, 실패 시 최대 1' : '철갑 · 피해 최대 1. 연속 수익 둘째 날부터 해제 및 +1',
    last.open ? '빈틈 · 오늘은 약점 없이도 정상 피해' : '방벽 · 약점 없으면 피해 최대 1. 약점으로 오늘과 내일 해제',
    last.route>=0 ? '복제 · '+paths[last.route][0]+' 경로를 반복하면 피해 0' : '복제 · 전날과 같은 성장 경로는 피해 0'
  ][id];
}
export function weekBoss(run) {
  const id = (run.week-1)%3;
  const b = encounter(run);
  if (b.required) return {id, hp:b.hp, hit:b.hit};
  const hp = [10,7,9][id] + Math.min(2,Math.floor((run.week-1)/3)) +
    (['trainee','intern',undefined].includes(run.difficultyId) ? 0 : 1);
  return { id, hp, hit:run.campaign?.week===run.week ? run.campaign.hit : 0 };
}
export const techniques = ["이틀 연속 수익 → 오늘 수익 +6%","첫 진입·경로 교체 → +3T","경로 2개 이상 → 피해 +1 (침묵 시 제외)"];
export function tactics(run) {
  const b=encounter(run), day=run.dayInWeek;
  const p=run.campaign?.week===run.week ? run.campaign : {};
  const live=b.required && b.hit<b.hp;
  const guard=live && (day===3 || day===5);
  const rule=day===3 ? '경로 교체' : '두 경로 동시 발동';
  const left=6-day;
  const urgent=live && (left===1 || b.hp-b.hit>=left*2);
  return {guard,day,left,urgent,rule,last:p.route,spent:p.spent||0};
}
export function settlePact(run, result, paid) {
  if(run.pactWeek!==run.week || !result.required)return;
  const p=run.campaign;
  p.premium=(p.premium||0)+paid;
  if(result.reward){
    const rate=result.day<=3 ? .8 : result.day===4 ? .5 : 0;
    result.refund=Math.round(p.premium*rate);
    result.bonus+=result.refund;
    p.premium=0;
  }
}
export const destinies={
  "insider": [
    "종가의 달인",
    "상승 거래로 수익을 낸 날",
    24
  ],
  "black_swan": [
    "검은 백조의 서명",
    "표식 카드 선택",
    15
  ],
  "falling_knife": [
    "칼날 위의 거래",
    "강화 카드 발동 후 흑자 마감한 날",
    29
  ],
  "ape": [
    "유인원의 반란",
    "원숭이 카드가 발동한 날",
    16
  ],
  "plutocrat": [
    "하락장의 왕",
    "공매도 수익일",
    1
  ],
  "crowd": [
    "거리의 혁명",
    "카드 이동 후 콤보를 낸 날",
    17
  ],
  "flies": [
    "부패의 군주",
    "부패로 삭제한 서로 다른 타입",
    5
  ],
  "hand": [
    "보이지 않는 설계자",
    "투자자 카드가 2회 이상 발동한 날",
    9
  ],
  "big_pharma": [
    "임상 성공",
    "알약 사용",
    2
  ],
  "computer": [
    "자동 거래소",
    "시스템 카드가 콤보로 발동한 날",
    2
  ],
  "limitless": [
    "경계 너머",
    "한 런에서 발동한 서로 다른 카드 타입",
    6
  ]
};
// Runs saved before season 2 keep their original targets and qualification.
const legacyTargets={"insider":24,"black_swan":16,"falling_knife":28,"ape":16,"plutocrat":1,"crowd":14,"flies":5,"hand":9,"big_pharma":3,"computer":4,"limitless":7};
export const signatures={
  insider: [0, 15, 8],
  black_swan: [2, 10, 6],
  falling_knife: [2, 10, 9],
  ape: [2, 15, 9],
  plutocrat: [2, 6, 6],
  crowd: [2, 15, 12],
  flies: [1, 7, 6],
  hand: [2, 13, 11],
  big_pharma: [0, 16, 8],
  computer: [2, 8, 11],
  limitless: [2, 14, 10],
};
export const finishers=['연승 · 연속 흑자 시 수익 +5%','재정비 · 경로 교체 시 토큰 +2','협공 · 복합 발동 시 추가 피해 +1'];
// Silver contracts are separate from the bronze and gold records.
export const silver={
  ape: [18],
  flies: [5, 1, 4],
  limitless: [6, 2, 9],
  black_swan: [14],
  hand: [8],
};
export function silverText(id){
  const [target,route,days]=silver[id]||[destinies[id][2]];
  const task=destinies[id][1];
  const unit=task.endsWith('날')||task.endsWith('금요일')?'일':task.endsWith('타입')?'종':'회';
  return task+' '+target+unit+(days?' · '+paths[route][0]+' '+days+'일'+(id==='income'?' (금요일 8회면 면제)':''):'');
}
export function objective(run) {
  const [title,task,current]=destinies[run.characterId]||['','',1];
  const id=run.characterId;
  const modern=run.arc?.season===2;
  const [target,side,quota]=run.arc?.relay && run.arc.mode===1 && silver[id]
    ? silver[id] : [modern?current:legacyTargets[id]??current];
  const earned=run.campaign?.xp?.[side]||0;
  const exempt=id==='income' && run.arc?.count>=8;
  const sideText=quota?paths[side][0]+' '+earned+'/'+quota+'일'+(id==='income'?(exempt?' · 면제':' · 금요일 8회면 면제'):''):'';
  const count=run.arc?.count||0;
  const trained=(run.campaign?.xp||[]).filter(x=>x>=3).length;
  const mode=run.arc?.mode||0;
  const evolved=!!run.arc?.evolved;
  const [route,days,support]=signatures[id]||[0,0,0];
  const progress=(run.campaign?.xp?.[route]||0)+Number(evolved);
  const other=Math.max(0,...(run.campaign?.xp||[]).filter((_,n)=>n!==route));
  const needMain=Math.max(0,days-progress);
  const needOther=Math.max(0,support-other);
  const hint=needMain+needOther===0?'경로 완성':!needMain?'주력 완료 · 다른 경로로 전환':!needOther?'보조 완료 · '+paths[route][0]+' 집중':'주력 '+needMain+'일 · 보조 '+needOther+'일 남음';
  const qualified=modern ? other>=support && progress>=days : trained===3 || (trained>=2 && evolved);
  return {title,task,target,count,paths:trained,mode,evolved,route,days,support,other,progress,modern,hint,sideText,sideMissing:!!quota && earned<quota && !exempt,done:(!quota || earned>=quota || exempt) && count>=target && (mode!==2 || qualified)};
}
export function chronicle(run,result,event){
  const arc=run.arc;
  if(!arc || run.endless)return;
  if(result.evolved?.length)arc.evolved=true;
  const {ticks,mode,profit}=event;
  const c=run.characterId;
  if(c==='black_swan')arc.count=run.markedSelected||0;
  else if(c==='limitless'){
    arc.types=[...new Set([...(arc.types||[]),...ticks.map(t=>t.type)])];
    arc.count=arc.types.length;
  }else{
    const earned={
      insider:mode==='trade' && profit>0 && event.closePrice>event.startPrice,
      falling_knife:profit>0 && ticks.some(t=>t.enhanced),
      ape:ticks.some(t=>t.type==='monkey'), plutocrat:mode==='short' && profit>0,
      crowd:arc.moved && event.comboCount>0,
      hand:ticks.filter(t=>t.type==='investor').length>=2,
      computer:ticks.some(t=>t.combo && t.type==='system')
    };
    if(earned[c])arc.count++;
    arc.moved=false;
  }
  result.achieved=!arc.announced && objective(run).done;
  if(result.achieved)arc.announced=true;
}
export function awardCrown(meta,run){
  if(!run.arc || run.endless || !objective(run).done || run.phase!=='victory')return;
  if(run.arc.seal!=null){
    const seals=meta.seals??={};
    seals[run.characterId]=(seals[run.characterId]||0)|(1<<run.arc.seal);
  }
  const book=meta.crowns??={};
  book[run.characterId]=Math.max(book[run.characterId]||0,1+objective(run).mode);
}
export const evolutions=[
  '연속 수익 → 수익 +8%', '경로 교체 → 수익 +10%', '복합 수익 → 수익 +12%',
  '전날 흑자 후 적자 → 손실 15% 복구', '경로 교체로 적자 → 손실 20% 복구','복합 발동으로 적자 → 손실 25% 복구',
  '연속 수익 → 피해 +1', '경로 교체 → 피해 +1', '복합 발동 → 피해 +1'
];
// A legend learned today can first fire at the next close. One use per legend per week.
function evolve(run,active,gain,switchPath,multi,canStrike) {
  const p=run.campaign;
  const effects=[];
  let bonus=0, strike=false;
  for(const [key,last] of Object.entries(p.forms||{})){
    const n=Number(key), row=Math.floor(n/3);
    if(!Number.isInteger(n)||n<0||n>8||last===run.week || !active[row])continue;
    if(![p.green && (row===1 || gain>0),switchPath,multi][n%3])continue;
    if(row===2){
      if(!canStrike || strike)continue;
      strike=true;
    }else{
      const rate=(row===0?[.08,.1,.12]:[.15,.2,.25])[n%3];
      const sum=Math.round(Math.max(0,row===0?gain:-gain)*rate);
      if(!sum)continue;
      bonus+=sum;
    }
    p.forms[key]=run.week;
    effects.push(n);
  }
  return {effects,bonus,strike};
}
export function phaseInfo(run) {
  const b=encounter(run), {id,hit,hp}=weekBoss(run);
  const index=!b.required?id:b.final?5:run.week===3?3:4;
  const stage=b.required?b.stage:run.arc && hit>=Math.ceil(hp/2)?2:1;
  const rules=['연속 수익에 약점 공략까지 해야 돌진 보너스','방벽 재생 · 둘째 경로 없으면 최대 1피해','다른 경로로 복합 발동 시 피해 +1','단일 경로 반복 시 피해 −1 (전술·희귀 제외)','흑자 복합 발동 시 추가 피해 +1','흑자 경로 교체 시 피해 +1 · 수수료 12%'];
  return {stage,index,rule:rules[index],active:!!run.arc && hit<hp && stage===(index===5?3:2)};
}
export const finishWeek=run=>run.arc?.relay && run.totalWeeks<=5 ? run.totalWeeks-1 : 5;
export function veteran(run){
  return run.arc?.veteran && !['trainee','intern',undefined].includes(run.difficultyId);
}
export const twists=[
  ['회전문','경로 교체 1회 · 같은 경로 연속 시 피해 −1',1],
  ['합동 작전','복합 발동 또는 희귀 조합 1일 · 단독 발동 시 피해 −1',1],
  ['긴축 장세','흑자 3일 · 그 주 첫 흑자 전에는 교대 손실 복구 봉인',3]
];
export function mandate(run){
  const id=run.endless?0:run.arc?.twist;
  if(!twists[id-1])return null;
  const [name,rule,goal]=twists[id-1];
  const count=run.campaign?.week===run.week ? run.campaign.quota||0 : 0;
  return {id,name,rule,goal,count,done:count>=goal};
}
export function resolveCampaign(run, active, gain, rare) {
  const p = run.campaign ??= {xp:[0,0,0],week:0,hit:0,daily:0};
  const b = encounter(run);
  const {id,hp} = weekBoss(run);
  if (p.week!==run.week) { p.week=run.week; p.hit=0; p.legend=false; p.green=false; p.open=false; p.route=-1; p.spent=0; p.premium=0; p.quota=0; }
  // Focus breaks ties without wasting days that only qualify for another path.
  const relay=run.arc?.relay && run.week>=finishWeek(run) && run.focusPath===3;
  const alternate=relay && active.some((on,n)=>on && n!==p.route);
  const route = active[run.focusPath] ? run.focusPath : active.reduce((best,on,i)=>
    on && (!alternate || i!==p.route) && (best<0 || p.xp[i]<p.xp[best]) ? i : best,-1);
  const before = rank(p.xp[route]);
  if (route>=0) p.xp[route]++;
  const level = rank(p.xp[route]);
  const power = level>=2 ? level-1 : 0;
  const complete = before<3 && level===3;
  let attack = Number(gain>0) + (active[id]?2:0) + (rare?1:0) + (route===2 && power?1:0);
  if (id===0) attack = gain>0 && p.green ? attack+1 : Math.min(1,attack);
  if (id===1 && !active[1] && !p.open) attack = Math.min(1,attack);
  if (id===2 && route>=0 && route===p.route) attack = 0;
  const phase=phaseInfo(run);
  const {day,guard}=tactics(run);
  const multi=active.filter(Boolean).length>=2;
  const switchPath=route>=0 && p.route>=0 && route!==p.route;
  // A focused route has one technique per week. Passive auto-leveling stays available.
  const ready=route>=0 && run.focusPath===route && level>=2 && !(p.spent & (1<<route));
  let skill=ready && p.hit<hp && [p.green && gain>0, p.route!==1, multi && (!b.hard || gain>0)][route];
  let block=false, pierce=false;
  if (b.required) {
    p.hit = b.hit;
    const extra = b.cards ? switchPath : multi;
    attack = Number(gain>0) + Number(route>=0) + Number(extra) + Number(!!rare);
    if (b.hard && gain<=0) attack=Number(active[1]);
    const guarded=guard && attack>0 && !rare && !(day===3 ? switchPath : multi);
    pierce=guarded && skill;
    if (guarded && !skill) {
      block=true;
      attack--;
    }
  }
  if(phase.active){
    switch(phase.index){
      case 0: if(p.green && gain>0 && !active[0])attack--;break;
      case 1: if(!active[1])attack=Math.min(1,attack);break;
      case 2: if(multi && switchPath)attack++;break;
      case 3: if(route>=0 && route===p.route && !multi && !skill && !rare && !block)attack=Math.max(0,attack-1);break;
      case 4: if(multi && gain>0)attack++;break;
      case 5: if(switchPath && gain>0)attack++;break;
    }
  }
  const task=mandate(run);
  if(task){
    if((task.id===1 && route>=0 && route===p.route) || (task.id===2 && !multi && route>=0))attack=Math.max(0,attack-1);
    if([switchPath,multi||rare,gain>0][task.id-1])p.quota=Math.min(task.goal,task.count+1);
  }
  const boundary=b.required && b.final && b.stage===1 ? 4 :
    b.required && b.final && b.stage===2 && run.arc ? hp-2 : hp;
  // Avoid consuming the extra hit on an exact kill or on the phase boundary.
  if(skill && !pierce && route===2 && attack>=boundary-p.hit) skill=false;
  if(skill){
    p.spent=(p.spent||0)|(1<<route);
    if(route===2 && attack<hp-p.hit) attack++;
  }
  // One finisher per week across all paths. Only the first one defines this run's seal.
  let finisher=null;
  if(run.arc?.season===2 && run.week>=finishWeek(run) && p.finishWeek!==run.week && level===3 && run.focusPath===route){
    if([p.green && gain>0, switchPath, multi && attack<boundary-p.hit && (!b.hard || gain>0)][route]){
      finisher=route;
      p.finishWeek=run.week;
      run.arc.seal??=route;
      if(route===2)attack++;
    }
  }
  // Relay trades focused techniques for a weekly rescue or a phase-safe strike.
  let relayBonus=0, relayHit=false;
  if(relay && switchPath && level>=2 && p.finishWeek!==run.week){
    relayBonus=task?.id===3 && !task.count ? 0 : Math.round(Math.max(0,-gain)*.2);
    relayHit=gain>0 && (multi || (veteran(run) && b.required && !block)) && attack<boundary-p.hit;
    if(relayBonus || relayHit){
      if(relayHit)attack++;
      p.finishWeek=run.week;
      run.arc.seal??=route;
    }
  }
  const rotation=relay && switchPath && level>=2 && veteran(run) ? Math.round(Math.max(0,gain)*.03) : 0;
  const form=evolve(run,active,gain,switchPath,multi,attack<boundary-p.hit && (!b.hard || gain>0));
  attack=Math.min(attack+Number(form.strike),boundary-p.hit);
  p.green = gain>0;
  p.open = !!active[1];
  p.route = route;
  const damage = Math.min(hp-p.hit,attack);
  p.hit += damage;
  const kill = damage>0 && p.hit===hp;
  const legend = kill && rare && (!b.required || (active.filter(Boolean).length>=2 && damage===attack)) && level===3 && !p.legend ? route*3+id : null;
  if (legend!==null) {
    p.legend=true;
    const forms=p.forms??={};
    forms[legend]??=0;
  }
  const after=phaseInfo(run);
  const advance=after.stage>phase.stage && !kill ? after.stage : 0;
  const win = Math.max(0,gain);
  const boost = route===0 ? win*power*.01 : route===1 ? Math.max(0,-gain)*power*.02 : 0;
  const transition = b.required && b.final && b.stage===1 && p.hit===4;
  const reward = kill && b.pact;
  const bonus = rotation+relayBonus+form.bonus+Math.round((finisher===0 ? win*.05 : 0) + (skill && route===0 ? win*.06 : 0) + boost + (legend!==null ? win*.15 : 0));
  let stamp = false;
  if (run.daily) {
    const [goal,target] = dailyQuest(run.daily);
    const add = goal==='수익 마감' ? Number(gain>0) : goal==='경로 성장' ? Number(route>=0) : damage;
    stamp = p.daily<target && p.daily+add>=target;
    p.daily=Math.min(target,p.daily+add);
  }
  return {id,rotation,relayBonus,relayHit,finisher,advance,evolved:form.effects,day,block,skill:!!skill,route,level,complete,required:b.required,stage:b.stage,transition,reward,name:b.required?b.name:bosses[id],up:level>before,damage,hit:p.hit,hp,kill,legend,bonus,stamp};
}

export function keepTrophies(meta,run,result) {
  if (!result) return;
  const a = meta.trophies ??= { bosses:{}, legends:{}, days:{}, mastery:{} };
  if(result.kill && result.required && result.route>=0 && result.level>=2){
    const key=run.characterId+'_'+result.route;
    const marks=a.marks??={};
    const tier=result.reward?3:result.day<=4?2:1;
    if((marks[key]||0)<tier){
      marks[key]=tier;
      result.mark=tier;
    }
  }
  if(result.kill) a.bosses[result.id]=(a.bosses[result.id]||0)+1;
  if(result.legend!==null) a.legends[result.legend]=1;
  for(const id of result.evolved||[]) (a.evolved??={})[id]=1;
  if(result.level===3) a.mastery[result.route]=1;
  if (result.stamp) {
    if (a.days[run.daily]) result.stamp=false;
    else a.days[run.daily]=1;
  }
}
