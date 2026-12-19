// Offline check for tools/stale-rooms.cjs on rooms built from simulated games.
'use strict';
const assert=require('node:assert/strict'),F=require('../dist/friends-engine.js'),{survey}=require('../tools/stale-rooms.cjs');
const day=864e5,now=Date.UTC(2026,11,17);
function room(mode,n,seed,{finish=true,again=false,next=null,online=false,age=40}={}){
 const s=F.start(mode,n,seed),moves={};let tick=0;
 const put=a=>{moves['t'+tick]={n:tick,action:JSON.stringify(a)};tick++};
 while(!s.scores&&tick<20000){
  if(!finish&&s.steps>4)break;
  const i=tick%n;
  if(i===F.actor(s)){const a=F.auto(s,'Hard');assert(F.apply(s,a));put(a)}else put('wait');
 }
 if(next){while(tick%n)put('wait');put({next})}
 if(again)for(let k=0;k<n;k++)put(k<2?'again':'wait');
 const presence={0:{changed:now-age*day,...(online?{connections:{x:true}}:{})},1:{changed:now-age*day}};
 return {host:'h',seed,format:2,seats:{1:'f'},config:{humans:2,total:n,substitutes:['Medium','Medium']},moves,presence};
}
const key=(mode,n,tail)=>'fb9'+F.modes.indexOf(mode).toString(16)+n+tail.padEnd(27,'0');
const tables={
 [key('poker',3,'a')]:room('poker',3,11),
 [key('hula',2,'b')]:room('hula',2,12,{finish:false}),
 [key('poker',2,'c')]:room('poker',2,13,{online:true}),
 [key('blackjack',2,'d')]:room('blackjack',2,14,{age:3}),
 [key('poker',2,'e')]:room('poker',2,15,{next:key('poker',2,'f')}),
 [key('poker',2,'9')]:room('poker',2,16,{again:true}),
 [key('tichu',4,'8')]:{host:'h',seed:1,format:2,presence:{0:{changed:now-90*day}}},
 ['ce000002'+'i'.padEnd(24,'0')]:{host:'h',seed:1,format:2,presence:{0:{changed:now-90*day}}}
};
const rows=Object.fromEntries(survey(tables,now).map(r=>[r.key[5],r]));
assert.equal(rows.a.state,'finished');assert.equal(rows.a.candidate,true);
assert.equal(rows.b.state,'in-progress');assert.equal(rows.b.candidate,false);
assert.equal(rows.c.connected,true);assert.equal(rows.c.candidate,false);
assert.equal(rows.d.candidate,false,'recent rooms stay');
assert.equal(rows.e.state,'moved');assert.equal(rows.e.candidate,true);
assert.equal(rows[9].state,'in-progress','a started rematch is in play');assert.equal(rows[9].candidate,false);
assert.equal(rows[8].state,'lobby');assert.equal(rows[8].candidate,true);
const other=survey(tables,now).find(r=>r.key.startsWith('ce'));
assert.equal(other.state,'other-room');assert.equal(other.candidate,false,'other room layouts are never candidates');
console.log('stale room survey ok',Object.values(rows).map(r=>r.key[5]+':'+r.state+(r.candidate?'*':'')).join(' '));
