// Independent checks on the saved paired sample and a small clean replay.
// node qa/rogue-verify.mjs [output-directory] from the repository root.
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import eyes from './rogue-eyes.cjs'
const here=path.dirname(fileURLToPath(import.meta.url))
const dir=path.resolve(process.argv[2]||path.join(here,'../.rogue-qa'))
const read=f=>readFileSync(f,'utf8').trim()
const rows=f=>read(f).split('\n').map(JSON.parse)
const run=(...args)=>{
 const p=spawnSync(process.execPath,[path.join(here,'rogue-bots.mjs'),...args],{windowsHide:true,encoding:'utf8'})
 assert.equal(p.status,0,p.stderr||p.error?.message)
 return p.stdout.match(/^P3 ([0-9a-f]+) /m)[1]
}
const sample=mkdtempSync(path.join(dir,'replay-'))
const version=run('--out='+sample)
const report=JSON.parse(read(path.join(dir,'comparison-'+version+'-16804.json')))
const expected={rh:3000,dng:3000,ins:304,cloverpit:3000,gambonanza:1000,passant:500,balatro:2000,guseulbi:2000,landlord:2000}
assert.equal(Object.keys(report).length,9)
let total=0,checked=0
for(const [id,n] of Object.entries(expected)){
 const name=id+'-'+version+'.jsonl',all=rows(path.join(dir,name)),x=report[id]
 // A shared cache can also contain longer exploratory runs.
 const limit=n/(['rh','ins','cloverpit'].includes(id)?8:4)
 const selected=all.filter(t=>t.seed-(id==='ins'?(t.block?101:42):t.block?1001:1)<(t.block?Math.floor(limit/2):Math.ceil(limit/2)))
 const byKey=new Map(selected.map(t=>[t.key,t]))
 assert.equal(byKey.size,n,id)
 assert.equal(x.count,n)
 assert(x.ui.novice.every(t=>t.advanced)&&x.ui.scenes.length===3)
 for(const t of rows(path.join(sample,name))){
  assert.deepEqual(t,byKey.get(t.key),id+' '+t.key)
  checked++
 }
 for(const [bot,s] of Object.entries(x.detail)){
  const group=selected.filter(t=>t.block===1&&!t.assist&&t.bot===bot)
  assert.equal(group.filter(t=>t.success).length,s.test.ok)
  assert.equal(group.filter(t=>t.milestone).length,s.test.milestone)
 }
 const first=selected.filter(t=>t.block===1&&t.bot==='B3'&&!t.assist&&!t.milestone)
 const recovered=first.filter(t=>byKey.get([1,t.seed,x.winner,0].join('/')).milestone)
 assert.equal(first.length,x.retry.attempts);assert.equal(recovered.length,x.retry.recovered)
 assert(!selected.some(t=>String(t.reason).startsWith('limit/')),id+' censored runs require review')
 total+=n
}
const buttons=[{text:'히트',distance:0,area:.3},{text:'스탠드',distance:0,area:.1}]
assert.equal(eyes.choose('dng','B2',buttons,'초과 8/10장').text,'스탠드')
assert.equal(eyes.choose('dng','B2',buttons,'초과 1/10장').text,'히트')
assert.equal(eyes.choose('dng','B1',buttons,'초과 8/10장').text,'히트')
assert.equal(checked,760)
console.log('Verified',total,'runs and',checked,'independent replays',version)
