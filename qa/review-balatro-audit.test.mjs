import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import rows from './balatro-audit-cases.mjs'
const tool=fileURLToPath(new URL('../tools/balatro-audit.mjs',import.meta.url))
test('catalog has separate rows for each Joker, challenge and planet',()=>{
 for(const [area,count] of [['JOKER',150],['CHALLENGE',20],['PLANET',12]]){
  assert.equal(rows.filter(r=>r.area===area).length,count)
 }
 assert.ok(rows.every(r=>r.id&&typeof r.name==='string'&&r.name.length))
})
test('compare catches disagreement, missing evidence, missing original features and mismatched builds',t=>{
 const dir=mkdtempSync(join(tmpdir(),'balatro-review-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const make=reviewer=>({reviewer,reference:'test',build:'fixture',cases:rows.map(r=>({...r,status:'미검증'}))})
 const a=make('Codex'),b=make('Gemini')
 function compare(){
  const files=[a,b].map((v,i)=>{const path=join(dir,i+'.json');writeFileSync(path,JSON.stringify(v));return path})
  return spawnSync(process.execPath,[tool,'--compare',...files],{encoding:'utf8'})
 }
 const evidence={steps:'1',source:'ref',actual:'1',expected:'1',evidence:'capture'}
 Object.assign(a.cases[0],evidence,{status:'일치'})
 Object.assign(b.cases[0],evidence,{status:'차이',severity:'P1'})
 a.cases[1].status='일치'
 a.cases.push({id:'MISSING-test',name:'test',status:'차이'})
 const r=compare()
 assert.equal(r.status,0,r.stderr)
 assert.match(r.stdout,/판정 재검토 \(1\)/)
 assert.match(r.stdout,/근거 보완 \(1\)/)
 assert.match(r.stdout,/한쪽 목록에만 있음 \(1\)/)
 b.build='different'
 assert.notEqual(compare().status,0)
 b.build=a.build;b.cases.pop()
 assert.notEqual(compare().status,0)
})
