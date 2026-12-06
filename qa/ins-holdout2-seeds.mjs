// Draw 1,000 fresh 32-bit seeds from the OS CSPRNG, disjoint from every seed
// list already used for tuning, unlocking or earlier measurement.
// node qa/ins-holdout2-seeds.mjs   (refuses to overwrite an existing list)
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {randomInt,createHash} from 'node:crypto'
const file=p=>new URL(p,import.meta.url)
const read=p=>JSON.parse(readFileSync(file(p)))
const out='ins-holdout2.json'
if(existsSync(file(out)))throw Error(out+' already fixed; delete it deliberately to redraw')
const used=new Set([
 ...read('ins-fixed-sample.json'),...read('ins-holdout.json'),...read('ins-random-seeds.json'),
 ...read('ins-unlocks.json').map(x=>x.seed),...read('ins-victories.json').map(x=>x.seed),
 ...[read('ins-original-winner.json'),read('ins-prepared-winner.json')].flat().map(x=>x?.seed).filter(Number.isInteger)
])
const seeds=new Set()
while(seeds.size<1000){const s=randomInt(0,2**32);if(!used.has(s))seeds.add(s)}
const list=[...seeds]
writeFileSync(file(out),JSON.stringify(list)+'\n')
console.log(out,list.length,'excluded',used.size,'sha256',createHash('sha256').update(readFileSync(file(out))).digest('hex'))
