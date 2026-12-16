// E9 paired policy comparison per board and level. node qa/guseulbi-e9-compare.mjs <first> <count> "centre>lane,centre>thrift"
import {play,policies} from './guseulbi-p3.mjs'
const [first,count]=[+process.argv[2],+process.argv[3]]
const pairs=process.argv[4].split(',')  // a>b
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1]}
for(const board of ['yard','hill','glass','canal'])for(const level of ['normal','support']){
 for(const pr of pairs){const [a,b]=pr.split('>')
  const A=[],B=[];let better=0,worse=0,tie=0
  for(let seed=first;seed<first+count;seed++){
   const x=play(seed,board,{...policies[a],level}),y=play(seed,board,{...policies[b],level})
   A.push(x);B.push(y);const d=y.cleared-x.cleared;if(d>0)better++;else if(d<0)worse++;else tie++
  }
  const f=R=>['sum',R.reduce((n,r)=>n+r.cleared,0),'med',med(R.map(r=>r.cleared)),'win',R.filter(r=>r.won).length,'early',R.filter(r=>r.cleared<=1).length,'total',R.reduce((n,r)=>n+r.total,0)].join(' ')
  console.log(board,level,pr,'|',f(A),'>',f(B),'| b/w/t',better,worse,tie)
 }
}
