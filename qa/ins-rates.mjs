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
 // These four logs were measured at 6725ba9. Later strategy and rule changes
 // are measured on the second sample below, so only report what changed.
 const archived=name!=='random'&&[log.bundle!==sha('../inscryption-local.html'),log.strategy!==sha('ins-storm.mjs'),log.planner!==sha('ins-planner.mjs')].some(Boolean)
 assert.ok(a.every(x=>['challengeLost','challengeWon'].includes(x.screen)))
 const wins=a.filter(x=>x.screen==='challengeWon')
 const count=f=>a.filter(f).length
 const pass=f=>[count(f),count(x=>f(x)&&x.zone>0)]
 const cut=x=>x.first?.wall?.some(t=>['skin','cut'].includes(t))
 console.log(name+(archived?' (archived, measured at 6725ba9)':''),{n:a.length,wins:wins.map(x=>x.seed),wilson95:interval(wins.length,a.length),
  regions:[1,2,3].map(i=>count(x=>x.zone>=i)),normalLosses:[1,2,3].map(i=>count(x=>x.fights===i)),
  bossLosses:[1,2].map(i=>count(x=>x.fights===4&&x.phase===i)),
  core:pass(x=>x.first?.core),cut:pass(cut),empty:pass(x=>x.first?.wall?.length===0)})
}
// Second independent sample (qa/ins-holdout2.mjs). The current strategy and
// rules must match the new-* log; base logs use the frozen 6725ba9 strategy.
const seeds2=read('ins-holdout2.json')
for(const name of ['old-base','rules-base','new']){
 const log=read('../docs/ins-storm-proof/'+name+'-holdout2.json'),a=log.attempts
 assert.deepEqual(a.map(x=>x.seed),seeds2)
 assert.equal(log.seedList,sha('ins-holdout2.json'))
 assert.equal(log.strategy,sha(name==='new'?'ins-storm.mjs':'ins-storm-6725ba9.mjs'))
 assert.equal(log.planner,sha(name==='new'?'ins-planner.mjs':'ins-planner-6725ba9.mjs'))
 if(name!=='old-base')assert.deepEqual(log.rules,['ins-battle.mjs','ins-game.mjs','ins-cards.mjs','ins-encounters.mjs'].map(f=>sha('../dist/'+f)))
 assert.ok(a.every(x=>['challengeLost','challengeWon'].includes(x.screen)))
 const wins=a.filter(x=>x.screen==='challengeWon').length,count=f=>a.filter(f).length
 const z1=count(x=>x.zone>=1),z2=count(x=>x.zone>=2)
 console.log(name+'-holdout2',{n:a.length,wins,wilson95:interval(wins,a.length),regions:[z1,z2,count(x=>x.zone>=3)],
  region2Rate:(100*z2/z1).toFixed(2)+'%',region2Losses:[5,6,7].map(f=>count(x=>x.zone===1&&x.fights===f)).concat([1,2].map(p=>count(x=>x.zone===1&&x.fights===8&&x.phase===p)))})
}
