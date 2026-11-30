// Engine simulation: whole AI matches on every edition and map, with invariants checked after every action.
// usage: node qa/sim/cept-engine-sim.cjs [root=.] [matchesPerMap=1] [editions]
const path=require('path');
const [root='.',perMap='1',only]=process.argv.slice(2);
const E=require(path.resolve(root,'dist/cept-engine'));
const editions=(only||'ps2,dc,saturn,ps1,3ds,saga,revolt,begins').split(',');
const STEP_CAP=20000;
const problems=[],stats={};
const add=(kind,ed,map,detail)=>{problems.push({kind,ed,map,detail});};
for(const ed of editions){
  const C=ed==='ps2'?E:E.createEdition(ed);
  const maps=Object.keys(C.maps).filter(k=>ed!=='ps2'||/^ps2-\d+$/.test(k));
  const st=stats[ed]={games:0,over:0,rounds:[],steps:[],ends:{},errors:0,stuck:0,cap:0,bankrupt:0,battles:0,ms:0};
  const deck=C.presets.fire||Object.values(C.presets)[0];
  for(const mapId of maps)for(let g=0;g<+perMap;g++){
    const players=2+((g+mapId.length)%3);
    let s;
    const began=Date.now();
    try{s=C.start(players,0,0,mapId,deck,deck,(g%3),'auto',40);}catch(e){add('start',ed,mapId,e.message);continue;}
    st.games++;
    let step=0,lastRound=s.round,sameRoundSteps=0,battleSeen=0;
    try{
      for(;step<STEP_CAP&&s.phase!=='over';step++){
        const choices=C.choices(s);
        if(!choices.length){add('no-choice',ed,mapId,'phase '+s.phase+' turn '+s.turn+' round '+s.round);st.stuck++;break;}
        const a=C.ai(s);
        if(!a||!choices.some(c=>c.length===a.length&&c.every((v,i)=>v===a[i]))){add('ai-illegal',ed,mapId,'phase '+s.phase+' action '+JSON.stringify(a));st.stuck++;break;}
        C.play(s,a);
        if(s.battle&&!battleSeen){battleSeen=1;}else if(!s.battle&&battleSeen){st.battles++;battleSeen=0;}
        // invariants
        for(const [i,p] of s.players.entries()){
          if(!Number.isFinite(p.cash))add('cash-nan',ed,mapId,'seat '+i+' '+p.cash);
          if(p.hand.some(id=>C.cards[id]==null))add('hand-bad',ed,mapId,'seat '+i);
          if(p.symbols?.some(n=>n<0||!Number.isInteger(n)))add('symbol-bad',ed,mapId,'seat '+i+' '+p.symbols);
        }
        for(const [n,t] of s.tiles.entries()){
          if(t.unit&&t.owner<0)add('unit-no-owner',ed,mapId,'tile '+n);
          if(t.unit&&!(t.unit.hp>0))add('unit-dead',ed,mapId,'tile '+n+' hp '+t.unit.hp+' phase '+s.phase);
          if(t.level<1||t.level>5)add('level-bad',ed,mapId,'tile '+n+' '+t.level);
        }
        if(s.prices?.some(p=>!Number.isFinite(p)||p<0))add('price-bad',ed,mapId,JSON.stringify(s.prices));
        if(s.round===lastRound){if(++sameRoundSteps>3000){add('round-stall',ed,mapId,'round '+s.round+' phase '+s.phase);st.stuck++;break;}}else{lastRound=s.round;sameRoundSteps=0;}
        if(problems.length>400)break;
      }
    }catch(e){add('throw',ed,mapId,'step '+step+' phase '+s?.phase+' '+String(e.stack).split('\n').slice(0,3).join(' | '));st.errors++;}
    st.ms+=Date.now()-began;
    if(s.phase==='over'){st.over++;st.rounds.push(s.round);st.steps.push(step);st.ends[s.endReason||'goal']=(st.ends[s.endReason||'goal']||0)+1;
      if(s.players.some(p=>p.cash<0))st.bankrupt++;}
    else if(step>=STEP_CAP){st.cap++;add('step-cap',ed,mapId,'round '+s.round+' phase '+s.phase);}
  }
}
const median=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]:0;
for(const [ed,st] of Object.entries(stats))console.log(ed.padEnd(7),'games',st.games,'over',st.over,'stuck',st.stuck,'cap',st.cap,'errors',st.errors,
  'rounds med',median(st.rounds),'max',Math.max(0,...st.rounds),'ends',JSON.stringify(st.ends),'neg-cash',st.bankrupt,'avg ms',Math.round(st.ms/Math.max(1,st.games)));
const byKind={};for(const p of problems){const k=p.kind+' '+p.ed;(byKind[k]=byKind[k]||[]).push(p);}
for(const [k,list] of Object.entries(byKind))console.log('PROBLEM',k,list.length,'e.g.',list[0].map,list[0].detail.slice(0,240));
