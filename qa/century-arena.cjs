// node qa/century-arena.cjs output.jsonl [deals] [seed] [modes] [seats]
// Reference AI from git, rules fixed at the checkout. No production files modified.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),os=require('node:os');
const git=(...args)=>require('node:child_process').execFileSync('git',args,{encoding:'utf8'});
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
const [output,count='2',offset='48011',modes='2,3,13,123,1,12',seats='2,3,4']=process.argv.slice(2);
assert(output&&Number.isSafeInteger(+count)&&+count>0&&Number.isSafeInteger(+offset));
const version=git('rev-parse','HEAD').trim(),old='ccb1e28';
const fixed='8b97f77ee993745091392739554294cc7da7eb50';
const profiles=process.env.RIVALS?.split(',')||['race','block','engine','plan','previous'];
const signature=require('node:crypto').createHash('sha256');
for(const name of ['strategy','combination-ai','expedition-ai','game','expedition-engine','combinations','expedition-data','cards'])
  signature.update(fs.readFileSync('dist/'+name+'.js','utf8').replaceAll('\r',''));
const build=signature.digest('hex');
const hero=process.env.HERO||'live';
const policies=[...new Set(['live','incumbent',...profiles])];
assert(['live','incumbent'].includes(hero));
assert(profiles.every(p=>['race','block','engine','plan','previous','incumbent'].includes(p)&&p!==hero));
const rng=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
const cache=new Map();
function source(name,policy){
  const file='dist/'+name+'.js';
  const ref=policy!=='live'&&['strategy','combination-ai','expedition-ai'].includes(name)?(policy==='previous'?old:fixed):'';
  if(!cache.has(ref+file))cache.set(ref+file,ref?git('show',ref+':'+file):fs.readFileSync(file,'utf8'));
  return cache.get(ref+file);
}
// Compare alternate policies within the same search family. Fail loudly if a tuning hook changes.
function engine(mode,policy){
  const base=mode===1,combo=mode>10;
  const files=base?'cards game strategy':combo?'cards expedition-data expedition-engine combinations combination-ai expedition-ai':'expedition-data expedition-engine expedition-ai';
  let src=files.split(' ').map(f=>source(f,policy)).join('\n');
  function patch(a,b){assert.equal(src.split(a).length,2,a);src=src.replace(a,b);}
  if(!['live','incumbent','previous'].includes(policy)){
    if(base){
      if(policy==='race')patch('10-depth*2.6','15-depth*4.2');
      if(policy==='block'){patch('net*.6','net*1.5');patch('hell?9:2','hell?16:2');}
      if(policy==='engine')patch('+investment+hand.length*.20','+investment*1.55+hand.length*.42');
      if(policy==='plan'){patch('hell?7:5','hell?8:5');patch('10-depth*2.6','10-depth*1.9');}
    }else if(combo){
      patch('score-=repeat*(experienced?2.1:1.6);', 'score-=repeat*(experienced?2.1:1.6);score+=bias(g,i,c,bag);');
      if(policy==='plan'){patch('advanced?8:expert?5:3','advanced?12:expert?5:3');patch('item.score+.52*future','item.score+.86*future');}
      if(policy==='block')patch('contested?36:0','contested?72:0');
    }else if(mode===2){
      patch('rank:evaluate(g,x,seat)','rank:evaluate(g,x,seat)+bias(g,x.a.i,x.c,x.c.bag)');
      if(policy==='plan'){patch('x.rank+.77*future','x.rank+.97*future');patch("level==='Hell'?10:level","level==='Hell'?14:level");}
      if(policy==='block')patch('v-=42','v-=75');
    }else{
      patch('v:rate(g,x,false)','v:rate(g,x,false)+bias(g,x.a.i,x.c,x.c.bag)');
      if(policy==='plan'){patch('v+.82*future','v+.99*future');patch('ranked.slice(0,9)','ranked.slice(0,14)');}
      if(policy==='block')patch('future?-18:5','future?-38:13');
    }
  }
  function bias(g,i,c,bag){
    if(policy==='plan'||!bag)return 0;
    if(policy==='engine')return (c.build||c.prize||['buyCard','extend','bonus'].includes(c.kind)?3:0)+bag.reduce((s,n,k)=>s+n*(k+1)*.12,0);
    let best=0;
    for(const [j,t] of g.tiles.entries()){
      if(!t.order)continue;
      const cost=[0,0,0,0];for(const k of t.order[0])cost[k]++;
      const need=b=>cost.reduce((v,n,k)=>v+Math.max(0,n-b[k]),0);
      if(policy==='race')best=Math.max(best,8-need(bag)*2);
      else if(g.players.some((p,k)=>k!==g.turn&&need(p.bag)===0))
        best=Math.max(best,c.kind==='order'&&j===i?13:need(bag)===0?2:0);
    }
    return best;
  }
  const api=base?'newGame,rank:standings,playOptions,buyOptions,effect,fitBag,target':
    'rank:expRanks,newExpedition,candidates,goal:expeditionInfo'+(combo?',newMix,mixSites,mixOptions':'');
  return Function('bias',src+'\nreturn {chooseMove,apply,'+api+'}')(bias);
}
function options(e,g,mode){
  const p=g.players[g.turn];
  if(mode===1){
    const moves=[...e.playOptions(p),...e.buyOptions(p,g,true),...g.orders.map((_,i)=>({kind:'order',i}))];
    return moves.flatMap(a=>{const raw=e.effect(p,a,g);return raw?[{...a,drop:e.fitBag(raw,g).drop}]:[];});
  }
  if(mode<10)return e.candidates(g).map(x=>x.a);
  return e.mixSites(g).flatMap((_,i)=>e.mixOptions(g,i).flatMap((c,option)=>c.kind==='refresh'?[]:[{edition:g.edition,combo:mode,i,option,kind:c.kind}]));
}
function audit(e,g,mode,action){
  const i=g.turn;
  if(g.departures||i!==g.players.length-1)return;
  const goal=mode===1?e.target(g):mode===12?4:mode>10?8:e.goal[mode].goal;
  if(!g.players.some((p,k)=>p.won.length+Number(k===i)>=goal))return;
  let best=-Infinity,winning,choice,forced=true,ends=0;
  for(const a of [action,...options(e,g,mode)]){
    const q=structuredClone(g);if(!e.apply(q,a))continue;
    if(!q.over){forced=false;continue;}
    const ranks=e.rank(q),points=ranks.find(r=>r.i===i).points;
    ends++;best=Math.max(best,points);
    if(ranks[0].i===i)winning=a;
    if(a===action)choice={points,won:ranks[0].i===i};
  }
  if(ends)return {forced,best,choice,winning};
}
function play(mode,eng,roster,seed){
  const e=eng.live,random=rng(seed),roles=roster.slice(1).map(()=>'Hell');
  Math.random=random;
  const g=mode===1?e.newGame(roles,random):mode<10?e.newExpedition(mode,roles,random):e.newMix(mode,roles,random);
  const actions=[],checks=[],times=[];
  while(!g.over){
    const seat=g.turn,policy=roster[seat],k=actions.length;
    assert(k<900,JSON.stringify({mode,seed,roster}));
    Math.random=rng(seed+k*7919);
    const start=performance.now(),a=eng[policy].chooseMove(g,'Hell');
    if(policy==='live')times.push(performance.now()-start);
    const result=audit(e,g,mode,a);
    if(result)checks.push({k,seat,...result});
    Math.random=random;
    assert(e.apply(g,a),JSON.stringify({mode,seed,roster,k,a}));
    actions.push(a);
  }
  const ranks=e.rank(g).map(({i,points})=>({i,points}));
  return {version,build,mode,seed,roster,ranks,checks,actions,times};
}
function capacity(){
  const snap=()=>os.cpus().reduce(([idle,all],{times:t})=>[idle+t.idle,all+Object.values(t).reduce((x,y)=>x+y)], [0,0]);
  const wait=ms=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms);
  for(;;){
    const [i,t]=snap();wait(900);const [j,u]=snap();
    if((j-i)/(u-t)>.15&&os.freemem()>1.5*2**30)return;
    wait(6000);
  }
}
const done=new Set();
const key=r=>[r.mode,r.seed,...r.roster].join('/');
if(fs.existsSync(output))for(const line of fs.readFileSync(output,'utf8').split('\n').filter(Boolean)){
  const r=JSON.parse(line);assert(r.version);assert.equal(r.build,build,'Use a new log after changing the engine.');done.add(key(r));
}
// Review by replaying every recorded action and sampling the alternative policies on
// the exact same public positions. Only the original recorded move is actually played.
function review(){
  assert.equal(hero,'live');
  const rows=fs.readFileSync(output,'utf8').trim().split('\n').map(JSON.parse);
  assert.equal(rows.length,done.size);
  const contested=[0,0],diff={},failures=[],example=[],groups=new Map(),duels={},tactics={},positions=new Set();
  let games=0,moves=0,next=0;
  for(const mode of [1,2,3,12,13,123]){
    const eng=Object.fromEntries(policies.map(p=>[p,engine(mode,p)])),e=eng.live;
    for(const r of rows.filter(row=>row.mode===mode)){
      if(Date.now()>next){capacity();next=Date.now()+25000;}
      const {seed,roster,actions,ranks,checks}=r,n=roster.length;
      const random=rng(seed),roles=roster.slice(1).map(()=>'Hell');
      Math.random=random;
      const g=mode===1?e.newGame(roles,random):mode<10?e.newExpedition(mode,roles,random):e.newMix(mode,roles,random);
      const winner=roster[ranks[0].i],k=mode+'/'+n,live=roster.indexOf('live');
      const group=groups.get(k)||{mode,n,games:0,wins:0,profiles:{},scores:0};
      groups.set(k,group);
      group.games++;group.wins+=winner==='live';group.scores+=ranks.find(t=>t.i===live).points-Math.max(...ranks.filter(t=>t.i!==live).map(t=>t.points));
      for(const p of roster){
        const a=group.profiles[p]??={w:0,n:0};a.w+=winner===p;a.n++;
      }
      if(n===2){
        const p=roster[1-live],a=duels[p]??={w:0,n:0,byMode:{}};
        a.w+=winner==='live';a.n++;
        const b=a.byMode[mode]??=[0,0];b[0]+=winner==='live';b[1]++;
      }
      const marker=Math.floor(actions.length*.55);
      for(const [j,a] of actions.entries()){
        const seat=g.turn,policy=roster[seat];
        if(n===2&&j===marker&&positions.size<240){
          const id=mode+'/'+seed+'/'+JSON.stringify(actions.slice(0,j));
          if(!positions.has(id)){
            positions.add(id);
            for(const p of ['live',...profiles]){
              Math.random=rng(seed+j*7919);
              const move=eng[p].chooseMove(g,'Hell');
              if(p==='live'){r.reference=move;continue;}
              const d=diff[p]??=[0,0];d[0]+=JSON.stringify(move)!==JSON.stringify(r.reference);d[1]++;
            }
          }
        }
        if(policy==='block'&&!g.departures){
          const costs=mode===1?g.orders.map(o=>o.cost):g.tiles.filter(t=>t.order).map(t=>{
            const cost=[0,0,0,0];for(const k of t.order[0])cost[k]++;return cost;
          });
          if(costs.some(cost=>g.players.some((p,i)=>i!==seat&&cost.every((v,k)=>p.bag[k]>=v)))){
            Math.random=rng(seed+j*7919);
            const normal=e.chooseMove(g,'Hell');
            contested[0]+=JSON.stringify(normal)!==JSON.stringify(a);
            contested[1]++;
          }
        }
        const c=checks.find(x=>x.k===j);
        if(c){
          assert.equal(c.seat,seat);
          const m=tactics[policy]??={forced:0,suboptimal:0,winAvailable:0,misses:0};
          if(c.forced){m.forced++;m.suboptimal+=c.choice.points<c.best;}
          if(c.winning){
            m.winAvailable++;
            if(!c.choice?.won){
              m.misses++;
              const q=structuredClone(g);
              assert(e.apply(q,c.winning)&&q.over&&e.rank(q)[0].i===seat);
              failures.push({policy,mode,seed,roster,j,chosen:a,winning:c.winning,event:q.log[0].msg,wonEventually:winner===policy});
            }
          }
        }
        Math.random=random;
        assert(e.apply(g,a));moves++;
      }
      assert(g.over);
      assert.deepEqual(e.rank(g).map(({i,points})=>({i,points})),ranks);
      games++;
      if(winner!=='live'&&ranks[1].i===live&&ranks[0].points-ranks[1].points<=1&&!example.some(x=>x.mode===mode))
        example.push({mode,seed,roster,ranks,last:g.log.slice(0,n).map(t=>[roster[t.who],t.msg])});
    }
    console.log('replayed',mode,games);
  }
  assert.equal(games,rows.length);
  const report={version,build,fixed,old,contested,games,moves,results:[...groups.values()],duels,diff,tactics,failures,example};
  fs.writeFileSync(output+'.review.json',JSON.stringify(report,null,2));
  console.log({games,moves,tactics,diff,contested});
}
if(process.argv.includes('--review')){review();process.exit(0);}
let next=0;
for(const mode of modes.split(',').map(Number)){
  const eng=Object.fromEntries(policies.map(p=>[p,engine(mode,p)]));
  for(const n of seats.split(',').map(Number)){
    assert([2,3,4].includes(n));
    let wins=0,played=0;
    for(let d=0;d<+count;d++)for(let p=0;p<profiles.length;p++)for(let shift=0;shift<n;shift++){
      const list=[hero,...Array.from({length:n-1},(_,j)=>profiles[(j+p)%profiles.length])];
      const roster=list.slice(shift).concat(list.slice(0,shift)),seed=+offset+n*100000+mode*1000+d;
      if(done.has(key({mode,seed,roster})))continue;
      if(Date.now()>next){capacity();next=Date.now()+25000;}
      const r=play(mode,eng,roster,seed);done.add(key(r));
      fs.appendFileSync(output,JSON.stringify(r)+'\n');played++;wins+=roster[r.ranks[0].i]===hero;
    }
    console.log({mode,n,played,wins});
  }
}
