// Lists friend rooms that look safe to clean up. It never deletes anything.
//   node tools/stale-rooms.cjs --file tables.json [--days 30]
//   node tools/stale-rooms.cjs --emulator [--days 0]     (demo-century emulator only)
// tables.json is an export of /tables (Firebase console → Realtime Database → Export JSON).
// A room is a candidate only when nobody is connected, the last presence change is older
// than --days, and the room is in the lobby, finished, or moved to a new room.
// Rooms still in play or with a live connection are listed apart and are never candidates.
'use strict';
const fs=require('fs'),path=require('path');
const F=require(path.join(__dirname,'../dist/friends-engine.js'));
const arg=(name,fallback)=>{const i=process.argv.indexOf('--'+name);return i<0?fallback:process.argv[i+1]};
const days=Number(arg('days','30'));
if(!Number.isFinite(days)||days<0)throw Error('--days must be a number of days');

function status(key,room){
 // Century, Splendor and Culdcept rooms share /tables with another layout. Never candidates.
 const id=/^fb9[0-9a-f]{29}$/.test(key)?F.modes[parseInt(key[3],16)]:null,n=Number(key[4]);
 if(!id||!F.sizes(id).includes(n))return 'other-room';
 if(!room.config)return 'lobby';
 // Replay exactly as friends.js does.
 let s=F.start(id,n,room.seed),tick=0;
 while(room.moves?.['t'+tick]){
  const row=room.moves['t'+tick],i=tick%n,a=JSON.parse(row.action);tick++;
  if(s.scores){
   if(i===0&&typeof a?.next==='string')return 'moved';
   if(a==='again'&&i<room.config.humans&&!s.ready.includes(i))s.ready.push(i);
   if(s.ready.length===room.config.humans)s=F.start(id,n,(s.seed+2654435769)>>>0,s.round+1);
   continue
  }
  if(i!==F.actor(s)||a==='wait')continue;
  if(!F.apply(s,a))return 'broken@'+(tick-1);
 }
 return s.scores?'finished':'in-progress';
}
function survey(tables,now=Date.now()){
 const rows=[];
 for(const [key,room] of Object.entries(tables||{})){
  const seats=Object.values(room.presence||{});
  const connected=seats.some(p=>p&&p.connections&&Object.keys(p.connections).length);
  const seen=Math.max(0,...seats.map(p=>Number(p?.changed)||0))||null;
  const state=status(key,room),records=Object.keys(room.moves||{}).length;
  const age=seen?(now-seen)/864e5:null;
  const done=['lobby','finished','moved'].includes(state);
  const candidate=!connected&&age!=null&&age>=days&&done;
  rows.push({key,state,records,connected,lastSeen:seen?new Date(seen).toISOString():'unknown',ageDays:age==null?null:+age.toFixed(1),candidate});
 }
 return rows.sort((a,b)=>(b.ageDays??-1)-(a.ageDays??-1));
}
async function load(){
 const file=arg('file');
 if(file)return JSON.parse(fs.readFileSync(file,'utf8'));
 if(process.argv.includes('--emulator')){
  const res=await fetch('http://127.0.0.1:9000/tables.json?ns=demo-century-default-rtdb',{headers:{Authorization:'Bearer owner'}});
  if(!res.ok)throw Error('emulator '+res.status);
  return res.json();
 }
 throw Error('Pass --file tables.json or --emulator');
}
if(require.main===module)load().then(tables=>{
 const rows=survey(tables);
 const show=r=>[r.key,r.state,r.records+' rec',r.connected?'online':'offline',r.lastSeen,r.ageDays==null?'-':r.ageDays+'d'].join('  ');
 const pick=rows.filter(r=>r.candidate),keep=rows.filter(r=>!r.candidate);
 console.log('Cleanup candidates (older than',days,'days, nobody connected, not in play):',pick.length);
 pick.forEach(r=>console.log('  '+show(r)));
 console.log('Kept:',keep.length);
 keep.forEach(r=>console.log('  '+show(r)));
 console.log('Nothing was deleted. Deleting live data needs a separate approval.');
},e=>{console.error(e.message);process.exit(1)});
module.exports={survey,status};
