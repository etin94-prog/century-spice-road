// Local release evidence. Never contacts live rooms or uploads test records.
// node qa/cept-release-check.cjs [volunteer-results.json]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'../dist');
const refs=new Set();
for(const html of ['cept.html','cept-new.html']){
  const markup=fs.readFileSync(path.join(base,html),'utf8');
  for(const [,ref] of markup.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"?#]+)/g)){
    if(!ref.includes("'")&&!ref.includes(':'))refs.add(ref);
  }
}
for(const e of ['2012','begins','dc','ps1','ps2','revolt','saga','saturn'])refs.add('battle-scripts/cept-battle-script-'+e+'.js');
for(const prefix of ['cept-','cept-ps2-'])for(const role of ['battle','field'])for(let i=1;i<=3;i++)refs.add('art/'+prefix+role+'-'+i+'.mp3');
for(const f of refs)assert(fs.statSync(path.join(base,f)).size>0,f);
console.log('Unique local references including battle scripts and music:',refs.size);
const art=require('node:child_process').execFileSync('git',['ls-files','-s','--','dist/art/cept*'],{cwd:path.dirname(base),encoding:'utf8',maxBuffer:32*1024*1024}).trim().split('\n');
const groups={},objects=new Set();
for(const line of art){
  const [info,file]=line.split('\t');if(!file)continue;
  const group=path.extname(file).toLowerCase();
  groups[group]=(groups[group]||0)+1;objects.add(info.split(' ')[1]);
}
assert(objects.size>0);console.log('Tracked art by extension:',groups,'unique objects',objects.size,'repeated paths',art.length-objects.size);
console.log('File presence does not certify the right to redistribute. Review source agreements before commercial release.');
if(!process.argv[2])console.log('No human data supplied. Replay and device gates are pending.');
else{
  const samples=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
  assert(Array.isArray(samples)&&samples.length===10,'Ten distinct first-time participants required');
  const ids=new Set();
  for(const r of samples){
    assert.equal(typeof r.id,'string');assert(r.id.trim());
    const id=r.id.trim().normalize('NFC');
    assert(!ids.has(id),'Duplicate participant ID');
    ids.add(id);
    for(const k of ['unassisted','replay'])assert.equal(typeof r[k],'boolean');
  }
  const count=k=>samples.filter(r=>r[k]).length;
  console.log({unassisted:count('unassisted'),voluntaryReplay:count('replay'),replayThreshold:count('replay')>=7});
}
