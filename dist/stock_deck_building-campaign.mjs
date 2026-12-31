// Per-run mastery and week-scoped boss. No clock, random draws or account bonuses.
export const paths = [["주도","같은 성향 기세 3 이상"],["방패","방어 카드 드로우 또는 곰 기세 2 이상"],["설계","족보·수급 2회·옵션·청약 중 하나"]];
export const bosses = ["세력 대장","폭락의 곰","회로 감시자"];
export const legends = ["큰손의 귀환","반등 신화","전광석화","철벽 매집","겨울 왕좌","무적 헤지","시세 분출","하락의 기술","설계의 정점"];
export const rank = xp => xp>=6 ? 3 : xp>=3 ? 2 : xp>=1 ? 1 : 0;
export function dailyQuest(date) {
  const index = Math.floor(Date.parse(date.slice(0,4)+'-'+date.slice(4,6)+'-'+date.slice(6,8))/86400000)%3;
  return [['수익 마감',2],['경로 성장',3],['보스 피해',5]][index] ?? ['수익 마감',2];
}
export function weekBoss(run) {
  const id = (run.week-1)%3;
  const hp = Math.min(8,5+id+Math.floor((run.week-1)/3));
  return { id, hp, hit:run.campaign?.week===run.week ? run.campaign.hit : 0 };
}
export function resolveCampaign(run, active, gain, rare) {
  const p = run.campaign ??= {xp:[0,0,0],week:0,hit:0,daily:0};
  const {id,hp} = weekBoss(run);
  if (p.week!==run.week) { p.week=run.week; p.hit=0; p.legend=false; }
  // Focus breaks ties without wasting days that only qualify for another path.
  const route = active[run.focusPath] ? run.focusPath : active.reduce((best,on,i)=>
    on && (best<0 || p.xp[i]<p.xp[best]) ? i : best,-1);
  const before = rank(p.xp[route]);
  if (route>=0) p.xp[route]++;
  const level = rank(p.xp[route]);
  const power = level>=2 ? level-1 : 0;
  const damage = Math.min(hp-p.hit, Number(gain>0) + (active[id]?2:0) + (rare?1:0) + (route===2 && power?1:0));
  p.hit += damage;
  const kill = damage>0 && p.hit===hp;
  const legend = rare && power && !p.legend ? route*3+id : null;
  if (legend!==null) p.legend=true;
  const win = Math.max(0,gain);
  const boost = route===0 ? win*power*.005 : route===1 ? Math.max(0,-gain)*power*.01 : 0;
  const bonus = Math.round(boost + (legend!==null ? Math.min(win*.30,run.startCash*.008) : 0));
  let stamp = false;
  if (run.daily) {
    const [goal,target] = dailyQuest(run.daily);
    const add = goal==='수익 마감' ? Number(gain>0) : goal==='경로 성장' ? Number(route>=0) : damage;
    stamp = p.daily<target && p.daily+add>=target;
    p.daily=Math.min(target,p.daily+add);
  }
  return {id,route,level,up:level>before,damage,hit:p.hit,hp,kill,legend,bonus,stamp};
}

export function keepTrophies(meta,run,result) {
  if (!result) return;
  const a = meta.trophies ??= { bosses:{}, legends:{}, days:{}, mastery:{} };
  if(result.kill) a.bosses[result.id]=(a.bosses[result.id]||0)+1;
  if(result.legend!==null) a.legends[result.legend]=1;
  if(result.level===3) a.mastery[result.route]=1;
  if (result.stamp) {
    if (a.days[run.daily]) result.stamp=false;
    else a.days[run.daily]=1;
  }
}
