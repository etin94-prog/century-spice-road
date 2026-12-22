// P36 seat balance and endings, counted the way the result screen counts them: in 2v2 a win belongs to the team
// (seats 0+2 or 1+3), not to the one seat the engine lists first. Seat 0 always moves first.
// For every edition: 2-seat duels, 4-seat free-for-all and 2v2, computer seats at one AI level, a round limit.
// Reports first-seat share with a 95% interval, team shares, end reasons (goal / roundLimit / suddenDeath / other)
// and rounds (median, max).
// node qa/cept-p36-seat-balance.cjs [games-per-cell=200] [out.json] [--level=1] [--limit=40] [--editions=ps2,dc]
const fs=require('node:fs'),assert=require('node:assert/strict');
const E=require('../dist/cept-engine');
const arg=name=>process.argv.find(a=>a.startsWith('--'+name+'='))?.split('=')[1];
const plain=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const games=+plain[0]||200,out=plain[1],level=+(arg('level')??1),limit=+(arg('limit')??40);
const editions=(arg('editions')||'ps2,dc,saturn,ps1,3ds,saga,revolt,begins').split(',');
const rng=seed=>{let x=seed>>>0;return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);};
const median=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:null;};
const share=(k,n)=>({wins:k,games:n,pct:+(100*k/n).toFixed(1),ci95:+(196*Math.sqrt(.25/n)).toFixed(1)});
const rows=[];
for(const edition of editions){
  const C=E.createEdition(edition);
  for(const [mode,count,alliance] of [['duel',2,'duel'],['ffa',4,'duel'],['2v2',4,'teams']]){
    const seatWins=Array(count).fill(0),teamWins=[0,0],ends={},rounds=[];let draws=0,stalls=0;
    for(let n=0;n<games;n++){
      const original=Math.random;Math.random=rng(91000+n*7919+count*31+(alliance==='teams'?5:0));
      try{
        const s=C.start(count,0,undefined,undefined,undefined,undefined,level,alliance,limit);
        s.players.forEach(p=>p.ai=true);
        let i=0;for(;i<20000&&s.phase!=='over';i++){const a=C.ai(s);assert(a&&C.play(s,a),edition+' '+mode+' refused at '+i);}
        if(s.phase!=='over'){stalls++;continue;}
        const o=C.outcome(s),w=o.winners||[];
        ends[s.endReason||'goal']=(ends[s.endReason||'goal']||0)+1;rounds.push(s.round);
        if(mode==='2v2'){const team=new Set(w.map(seat=>s.teams?.[seat]??seat%2));if(team.size===1)teamWins[[...team][0]]++;else draws++;}
        else if(w.length===1)seatWins[w[0]]++;else draws++;
      }finally{Math.random=original;}
    }
    const decided=mode==='2v2'?teamWins[0]+teamWins[1]:seatWins.reduce((a,b)=>a+b,0);
    const row={edition,mode,games,level,limit,stalls,draws,ends,rounds:{median:median(rounds),max:Math.max(...rounds)},
      ...(mode==='2v2'?{teamA:share(teamWins[0],decided),teamB:share(teamWins[1],decided)}:{seats:seatWins.map(k=>share(k,decided))})};
    rows.push(row);
    const head=mode==='2v2'?'A(0+2) '+row.teamA.pct+'% B(1+3) '+row.teamB.pct+'%':'seats '+row.seats.map(x=>x.pct+'%').join(' / ');
    console.log(edition,mode,head,'±'+(mode==='2v2'?row.teamA.ci95:row.seats[0].ci95),'· ends',JSON.stringify(ends),'· rounds med',row.rounds.median,'max',row.rounds.max,'· draws',draws,'stalls',stalls);
    if(out)fs.writeFileSync(out,JSON.stringify(rows,null,1));
  }
}
