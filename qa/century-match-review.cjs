// Usage: node qa/century-match-review.cjs control.jsonl treatment.jsonl
// One independent unit is a layout (mode,seed) with both starting seats.
const fs=require('node:fs'),assert=require('node:assert/strict');
const [control,trial]=process.argv.slice(2);
const matches=new Map(),styles=['plan','incumbent'];
let hash;
for(const file of [control,trial]){
  for(const line of fs.readFileSync(file,'utf8').trim().split('\n')){
    const r=JSON.parse(line);
    assert(r.build);hash??=r.build;assert.equal(r.build,hash);
    const hero=file===control?'incumbent':'live',seat=r.roster.indexOf(hero);
    assert.equal(r.roster.length,2);assert(seat>=0);
    const rival=r.roster[1-seat];
    assert(file===control?rival==='plan':styles.includes(rival));
    const key=r.mode+'/'+r.seed;
    if(!matches.has(key))matches.set(key,{mode:r.mode,control:[],plan:[],incumbent:[]});
    const pair=matches.get(key)[file===control?'control':rival];
    assert.equal(pair[seat],undefined,'duplicate seat');
    pair[seat]=Number(r.ranks[0].i===seat);
  }
}
const sum=a=>a.reduce((s,n)=>s+n,0);
const rows=[...matches.values()];
for(const row of rows)for(const p of ['control',...styles]){
  assert([0,1].every(i=>Number.isInteger(row[p][i])),'missing seat');
  row[p]=sum(row[p]);
}
const modes=[1,2,3,12,13,123];
const sample=modes.map(m=>rows.filter(r=>r.mode===m));
assert(sample.every(group=>group.length>1&&group.length===sample[0].length));
function report(groups,opponent){
  const entries=groups.flat(),games=entries.length*2;
  const wins=sum(entries.map(r=>r[opponent]));
  // An incumbent mirror gets exactly one win per two starting seats.
  const prior=r=>opponent==='plan'?r.control:1;
  const base=sum(entries.map(prior)),gap=(wins-base)/games;
  const variance=sum(groups.map(group=>{
    const changes=group.map(r=>(r[opponent]-prior(r))/2);
    const n=changes.length,mean=sum(changes)/n;
    return sum(changes.map(x=>(x-mean)**2))/(n*(n-1));
  }))/groups.length**2;
  const margin=1.96*Math.sqrt(variance);
  const pp=x=>Number((x*100).toFixed(2));
  return {games,wins,base,delta:pp(gap),low:pp(gap-margin),high:pp(gap+margin)};
}
const table=Object.fromEntries(styles.map(p=>[p,{overall:report(sample,p),byMode:Object.fromEntries(sample.map(g=>[g[0].mode,report([g],p)]))}]));
console.log(JSON.stringify(table));
if(styles.some(p=>table[p].overall.low<=0))process.exitCode=1;
