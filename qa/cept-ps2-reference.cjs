// Compares computer-only PS2 story matches with real PS2 matches recorded in the video audit.
// node qa/cept-ps2-reference.cjs [games per chapter] [engine path]   (CEPT_REF_STAGES=12,15 limits the chapters)
// Reference: reports/컬드셉트2 PS2 전편 영상 감사 보고서.md (Korean parts 1–10, English playlist videos 1, 6, 19).
// In every recorded match a person sat in seat 1 with a book built over the story; here a computer sits there with
// the starter book, so the comparison is of pace and ending, not of strength.
const path=require('node:path');
const enginePath=path.resolve(process.argv[3]||path.join(__dirname,'../dist/cept-engine.js'));
const C=require(enginePath).createEdition('ps2');
const Story=require('../dist/cept-ps2-progress.js');

// Stage (map ps2-N) → end rounds of recorded matches, all ended by a castle return with the goal.
const REFERENCE={
  1:{rounds:[29],source:'영문 Video 1'},
  3:{rounds:[33],source:'한국판 1편 1:04:00–1:24:28'},
  4:{rounds:[55,52],source:'한국판 2편 00:00–43:36 · 영문 Video 6'},
  5:{rounds:[40],source:'한국판 2편 43:36–1:38:24'},
  8:{rounds:[31],source:'한국판 5편'},
  9:{rounds:[39,45],source:'한국판 6편 00:00–32:00 · 영문 Video 19'},
  12:{rounds:[46],source:'한국판 9편 (화면 13장, 모록의 저택)'},
  15:{rounds:[29],source:'한국판 10편'}
};
const CAP=120;

function seeded(seed){let r=seed>>>0;Math.random=()=>((r=Math.imul(r,1664525)+1013904223>>>0)/4294967296);}
const archive=require('../dist/cept-archive-data');
function firstVisit(stage,seed){
  const profile=Story.begin(C,Story.initial(),archive,seed%2?'water':'fire');
  profile.cleared=Story.stages().filter(id=>id<stage);
  return profile;
}
function playStage(stage,seed){
  seeded(seed);
  const profile=firstVisit(stage,seed);
  const s=Story.start(C,profile,stage,Story.storyBook(C,profile),{},'selena');
  s.players[0].ai=true;
  for(let i=0;i<40000&&s.phase!=='over'&&s.round<=CAP;i++)if(!C.play(s,C.ai(s)))throw Error('illegal at stage '+stage);
  const over=s.phase==='over';
  return {round:s.round,goal:over&&!s.endReason,seat0:over&&C.outcome(s).winners.includes(0)};
}
const median=v=>{const a=v.slice().sort((x,y)=>x-y);return a.length%2?a[a.length>>1]:(a[a.length/2-1]+a[a.length/2])/2;};
function run(games=24,seedStart=730100){
  const rows=[];
  const only=(process.env.CEPT_REF_STAGES||'').split(',').filter(Boolean).map(Number);
  for(const [stage,ref] of Object.entries(REFERENCE)){
    if(only.length&&!only.includes(+stage))continue;
    const results=Array.from({length:games},(_,i)=>playStage(+stage,seedStart+i*31));
    const done=results.filter(r=>r.goal).map(r=>r.round);
    rows.push({stage:+stage,real:ref.rounds,source:ref.source,simMedian:done.length?median(done):null,
      simQuartiles:done.length?[median(done.filter(r=>r<=median(done))),median(done.filter(r=>r>=median(done)))]:null,
      goalShare:+(done.length/games).toFixed(2),unfinishedAtCap:games-done.length,seat0Wins:results.filter(r=>r.seat0).length});
  }
  const ratio=rows.filter(r=>r.simMedian).map(r=>r.simMedian/median(r.real));
  return {engine:path.basename(enginePath),games,cap:CAP,rows,medianRatio:+median(ratio).toFixed(2)};
}
module.exports={run,REFERENCE};
if(require.main===module){
  const out=run(Number(process.argv[2])||24);
  for(const r of out.rows)console.log('ps2-'+r.stage,'실제',r.real.join('/'),'· 시뮬 중앙값',r.simMedian,'(사분위',(r.simQuartiles||[]).join('–')+')','목표 종료',r.goalShare,'· 좌석1 승',r.seat0Wins+'/'+out.games);
  console.log('시뮬 ÷ 실제 (장별 중앙값의 중앙값):',out.medianRatio);
}
