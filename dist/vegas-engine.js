'use strict';
const Vegas=(()=>{
  const denominations=[6,8,8,6,6,5,5,5,5];
  const total=values=>values.reduce((a,b)=>a+b,0);
  function start(levels,random=Math.random){
    const deck=denominations.flatMap((count,i)=>Array(count).fill(i+1));
    for(let i=deck.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
    const g={players:[null,...levels].map(level=>({level,bills:[],left:8})),deck,round:0,starter:0};
    next(g);return g;
  }
  function next(g){
    if(g.round&&g.phase!=='settled')return;
    if(g.round)g.starter=(g.starter+1)%g.players.length;
    g.round++;g.turn=g.starter;g.phase='roll';g.roll=[];g.message='';g.players.forEach(p=>p.left=8);
    g.casinos=Array.from({length:6},()=>{
      const notes=[];while(total(notes)<5)notes.push(g.deck.shift());
      return {notes:notes.sort((a,b)=>b-a),counts:g.players.map(()=>0),winners:[]};
    });
  }
  function roll(g,random=Math.random){
    if(g.phase!=='roll')return;
    g.roll=Array.from({length:g.players[g.turn].left},()=>Math.floor(random()*6));
    g.phase='place';
  }
  function order(counts){
    return counts.map((n,i)=>i).filter(i=>counts[i]&&counts.indexOf(counts[i])===counts.lastIndexOf(counts[i])).sort((a,b)=>counts[b]-counts[a]);
  }
  function place(g,face){
    if(g.phase!=='place'||!g.roll.includes(face))return;
    const n=g.roll.filter(x=>x===face).length;
    g.casinos[face].counts[g.turn]+=n;g.players[g.turn].left-=n;
    g.message=(g.turn?'AI '+(g.turn+1):'나')+' · 카지노 '+(face+1)+'에 '+n+'개 배치';
    g.roll=[];
    if(g.players.every(p=>!p.left)){
      for(const c of g.casinos){
        c.winners=order(c.counts).slice(0,c.notes.length);
        c.winners.forEach((seat,i)=>g.players[seat].bills.push(c.notes[i]));
        g.deck.push(...c.notes.slice(c.winners.length));
      }
      g.phase=g.round===4?'over':'settled';return;
    }
    do{g.turn=(g.turn+1)%g.players.length;}while(!g.players[g.turn].left);
    g.phase='roll';
  }
  // Sample legal groups from the next rolls. A simulated player must commit
  // every die of one face and keep the others for a later turn.
  function forecast(g,faces,expert){
    const me=g.turn,n=g.players.length,rolls=Array(6).fill(0),value=faces.map(()=>0);
    for(const f of g.roll)rolls[f]++;
    const base=g.casinos.map(c=>c.counts.slice());
    const worth=(counts,k,seat)=>{
      const notes=g.casinos[k].notes;
      if(n===2){
        const a=counts[seat],b=counts[1-seat];
        if(a===b)return 0;
        return (a>b?1:-1)*(notes[0]-(a&&b?notes[1]||0:0))
      }
      let score=0;
      const winners=order(counts);
      for(let i=0;i<notes.length&&i<winners.length;i++)
        score+=notes[i]*(winners[i]===seat?1:-1/(n-1));
      return score
    };
    const budget=expert?(n===2?56:14):(n===2?12:5);
    const left=g.players.map(p=>p.left);
    const state=base.map(row=>row.slice()),remaining=left.slice(),groups=new Uint8Array(6);
    const depth=expert?Math.min(12,total(left)):Math.min(n,3);
    const tape=new Uint8Array(depth*8);
    for(let sample=0;sample<budget;sample++){
      for(let t=0;t<tape.length;t++)tape[t]=Math.floor(Math.random()*6);
      for(let j=0;j<faces.length;j++){
        const f=faces[j];
        for(let k=0;k<6;k++)for(let i=0;i<n;i++)state[k][i]=base[k][i];
        for(let i=0;i<n;i++)remaining[i]=left[i];
        state[f][me]+=rolls[f];remaining[me]-=rolls[f];
        let seat=me;
        for(let step=0;step<depth;step++){
          let skip=0;
          do{seat=(seat+1)%n;skip++}while(!remaining[seat]&&skip<n);
          if(!remaining[seat])break;
          groups.fill(0);
          for(let i=0;i<remaining[seat];i++)groups[tape[step*8+i]]++;
          let best=-Infinity,choice=0;
          for(let k=0;k<6;k++)if(groups[k]){
            const row=state[k],was=worth(row,k,seat);
            row[seat]+=groups[k];
            const delta=worth(row,k,seat)-was-.53*groups[k]+(row[seat]===2?.34:0);
            row[seat]-=groups[k];
            if(delta>best){choice=k;best=delta}
          }
          state[choice][seat]+=groups[choice];remaining[seat]-=groups[choice]
        }
        let result=0;
        for(let k=0;k<6;k++)result+=worth(state[k],k,me);
        for(let i=0;i<n;i++)result+=remaining[i]*(i===me?1.3:-1.3/(n-1));
        value[j]+=result
      }
    }
    return faces[value.indexOf(Math.max(...value))]
  }
  function choose(g){
    const faces=[...new Set(g.roll)],level=g.players[g.turn].level;
    if(level==='Easy')return faces[Math.floor(Math.random()*faces.length)];
    if(faces.length<2)return faces[0];
    if(level==='Hard'||level==='Hell')return forecast(g,faces,level==='Hell');
    const values=faces.map(face=>{
      const c=g.casinos[face],counts=c.counts.slice(),n=g.roll.filter(v=>v===face).length;
      const value=()=>order(counts).reduce((v,i,r)=>v+(c.notes[r]||0)*(i===g.turn?1:-.3),0);
      const before=value();counts[g.turn]+=n;
      return value()-before+.25*Math.min(3,n)-.12*n
    });
    return faces[values.indexOf(Math.max(...values))];
  }
  function ranking(g){return g.players.map((p,i)=>({i,cash:total(p.bills),notes:p.bills.length})).sort((a,b)=>b.cash-a.cash||b.notes-a.notes);}
  return {start,next,roll,place,choose,ranking,total};
})();
if(typeof module!=='undefined')module.exports=Vegas;
