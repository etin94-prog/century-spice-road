const assert=require('node:assert/strict')
const review=require('../dist/rogue-lesson.js')
const cases=[
 ['balatro',{steps:[{c:10,m:2},{c:13,m:2,label:'pair'},{c:13,m:4,label:'<J>'}]},/&lt;J&gt; .*26/],
 ['balatro',{steps:[]},/^$/],
 ['landlord',{paid:[{k:1,pay:4},{k:2,pay:7},{k:1,pay:5}],names:{1:{name:'벌'},2:{name:'꽃'}}},/벌 합계 9/],
 ['landlord',{paid:[]},/^$/],
 ['cloverpit',{bank:20n,cash:4n,goal:25n},/1 부족/],
 ['cloverpit',{bank:20n,cash:5n,goal:25n},/일치/],
 ['gambonanza',{captures:4,interest:2,extra:3,golden:1},/수입 .10 · 포획 4회/],
 ['passant',{result:'체크메이트',score:-2,goal:10,turn:4},/12점/],
 ['passant',{result:'체크메이트',score:2,goal:10,turn:4,mate:true},/^체크메이트 · 4턴$/],
 ['inscryption',{me:[{},null,{}],foe:[null,{},{}]},/배치 · 1열 .*배치 · 2열/],
 ['gamblers',{sum:25,limit:21},/4점 초과/],
 ['gamblers',{sum:21,limit:21},/정확히/],
 ['roguehanafuda',{history:[{go:0,nagari:true},{go:1,nagari:true,forfeited:8},{go:3}]},/2판 중 나가리 1판 · 몰수 8냥/],
 ['guseulbi',{hits:0,earned:0},/미발동/],
 ['guseulbi',{hits:4,earned:9},/2.3냥/]
]
for(const [name,data,pattern] of cases){
 const before=structuredClone(data)
 assert.match(review(name,data),pattern,name)
 assert.deepEqual(data,before)
}
console.log(cases.length,'read-only reviews passed')
