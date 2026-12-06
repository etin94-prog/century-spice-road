import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const bytes=p=>readFileSync(new URL(p,import.meta.url))
const read=p=>JSON.parse(bytes(p))
const sha=p=>createHash('sha256').update(bytes(p)).digest('hex')
function interval(w,n){
 const z=1.959964,p=w/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d
 return [c-h,c+h].map(x=>(100*x).toFixed(3))
}
for(const name of ['random','original-fixed','mantis-fixed','mantis-holdout']){
 const log=read('../docs/ins-storm-proof/'+name+'.json'),a=log.attempts
 const sample=name.endsWith('holdout')?'ins-holdout.json':'ins-fixed-sample.json'
 assert.equal(a.length,1000,name+' incomplete')
 assert.deepEqual(a.map(x=>x.seed),read(sample))
 assert.equal(log.seedList,sha(sample))
 if(name!=='random'){
  assert.equal(log.bundle,sha('../inscryption-local.html'))
  assert.equal(log.strategy,sha('ins-storm.mjs'))
  assert.equal(log.planner,sha('ins-planner.mjs'))
 }
 assert.ok(a.every(x=>['challengeLost','challengeWon'].includes(x.screen)))
 const wins=a.filter(x=>x.screen==='challengeWon')
 const count=f=>a.filter(f).length
 const pass=f=>[count(f),count(x=>f(x)&&x.zone>0)]
 const cut=x=>x.first?.wall?.some(t=>['skin','cut'].includes(t))
 console.log(name,{n:a.length,wins:wins.map(x=>x.seed),wilson95:interval(wins.length,a.length),
  regions:[1,2,3].map(i=>count(x=>x.zone>=i)),normalLosses:[1,2,3].map(i=>count(x=>x.fights===i)),
  bossLosses:[1,2].map(i=>count(x=>x.fights===4&&x.phase===i)),
  core:pass(x=>x.first?.core),cut:pass(cut),empty:pass(x=>x.first?.wall?.length===0)})
}
