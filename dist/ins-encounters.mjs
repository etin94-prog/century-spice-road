// Each slash advances one queue turn, including empty turns.
// id:min-max>upgrade@level. Bounds default to 0 and infinity.
// Reference and limits: docs/ins-parity.md
const rows=[
 ['ants','곤충','개미 무리','ant worm>bee@10 ant:8/ant:0-9 bee:2>mantis@9 mantis:7/ant:3 pine:10/ant:8/ant:11 ant:4-7>mantis@5//god:15 ant:12>god@14/god:13','bat lizard bull skunk flyingAnt'],
 ['bees','곤충','벌떼','bee>mantis@10 bee:6/bee/bee:2>mantis@7 bee hive:11>bee@12 bee:11/hive:8>bee@13/bee:3 bee:8/bee:4>ant@5/bee:9>god@14/bee:9>god@14 bee:15','bull flyingAnt tad cuckoo'],
 ['flock','조류','새 떼','sparrow>raven@4 sparrow/sparrow:2-6/sparrow:3-6 pine:7 sparrow:6>raven@10 sparrow:7>coyote@11/sparrow:12>coyote@14 pine:9 stoat:7/sparrow:12>raven@15','skunk coyote pine cuckoo'],
 ['coyotes','개','코요테 무리','coyote pine rabbit:4/pine:2>coyote@4 coyote:10 coyote:13>wolf@15/sparrow:3/coyote:7>alpha@11 coyote:6>alpha@9/pine:8 coyote:12','otter pup pine sparrow'],
 ['elk','사슴','엘크 무리','fawn fawn rabbit:3-10>pine@6/fawn:8>elk@11 fawn:14/elk:12/fawn:5/pine:4/pine:2-11 prong:11>elkKing@13','mole pine egg rabbit alpha wolverine'],
 ['moose','사슴','무스','elkKing:9 fawn:0-8>elk@4 mole>man@14/fawn:14 mole:13 sparrow:2-5>fawn@3/fawn:6>elk@13/sparrow:7-11/fawn:5>elk@13//sparrow:8-10>raven@10/mole:11','raven dog skunk prong alpha wild direPup hart mud'],
 ['prong','사슴','가지뿔영양','prong mole:3/fawn:4/fawn:2 stoat:11>prong@13 stoat:7>fawn@8/stoat:9>fawn@13/fawn:14>prong@15','fawn pine alpha wolverine'],
 ['nest','조류','까마귀 둥지','egg egg:8 egg:13/egg egg:14/egg:2>sparrow@12/egg:6/egg:5>raven@15 egg:3>raven@11/fawn:4>raven@13//egg:4>raven@11','pine alpha fawn pup wolverine cuckoo'],
 ['reptiles','파충류','파충류','bull>rattler@10 bull:9/adder:2 adder:4/bull>rattler@6 geck:12/adder:3 rattler:8/geck:14/adder:8 geck:14/bull:7 geck:15','coyote alpha wolverine'],
 ['skinks','파충류','도마뱀 무리','lizard>rattler@8 hive:9/lizard:4>adder@5 lizard>adder@2/rattler:6 lizard:11>adder@12/adder:3 hive:10>lizard@12/lizard:14 tail:12>rattler@15','lizard skunk bull alpha wolverine tad'],
 ['dive','조류','잠수','fish fish hive:3>coyote@8/sparrow:9>raven@14/otter:2>raven@10/otter:6>coyote@7/otter:4 egg:12/shark:13 sparrow:14//pine','bull sparrow egg bat tad wolverine'],
 ['vulture','조류','독수리','egg:0-9>raven@4 buzz:10 mole/egg:6>raven@14 egg:12-12/fawn:13/pine:9>alpha@11/egg:3>pine@8/egg>buzz@11/sparrow:14 mole:5/sparrow:2>raven@13','wolf elk skunk prong alpha wild wolverine hart'],
 ['wolves','개','늑대 무리','pup>wolf@14 pine:4/alpha>wolf@3/pup:2>alpha@6 pup:10/pup:7>wolf@12 pup:13/mole:8','mole pine bones sparrow'],
 ['turtles','곤충','개미와 거북','flyingAnt lizard:7>mud@10/flyingAnt lizard:6>mud@8/flyingAnt/pine:12 flyingAnt/flyingAnt:2 lizard:13>mud@15/ant:3 tail:13/ant:4 pine:5/flyingAnt:9','bat lizard bull skunk alpha wolverine'],
 ['dire','개','다이어울프','direPup:0-11 rabbit>pine@7 rabbit>pine@13/dire:12/pup:2>wolf@5/direPup:14/pine:3 direPup:8/pup:4>alpha@6 rabbit:9>pine@15 rabbit:10>pine@15','mole pine bones alpha wolverine'],
 ['bulls','사슴','들소','wild rabbit>pine@8 rabbit:5/rabbit:2>pine@7/elk:12/elk:6/pine:4>wild@9 rabbit:10>fawn@14/fawn:3>wild@13 skunk:15','prong elk alpha wolverine hart'],
 ['miner','','광부','mule coyote>wolf@12/coyote>pup@6/coyote:5>wolf@10 pup:14/coyote>wolf@6/wolf:15>bear@16/mole>pup@5/coyote:7>wolf@12'],
 ['gold','','광부 · 금맥','dog/coyote:14/adder>pup@10/coyote:16 coyote:15/pup>coyote@11/coyote:10/coyote:9/coyote:10'],
 ['angler','','낚시꾼','fish>raven@15/fish>shark@14/bull:10>fish@14/fish:16//fish:11>shark@14'],
 ['bait','','낚시꾼 · 미끼','shark:15/bait>shark@14/fish:16/bait>shark@11//bait:9>shark@10'],
 ['trapper','','덫사냥꾼','bull>frog@9/rabbit>bull@15//raven:9//bull>adder@16//raven:14'],
 ['leshy','','레쉬','amalgam/mantis>god@19/amalgam amalgam/mantis:20//urayuli'],
 ['royal','','로열','sailor/sailor/parrot/sailor/parrot'],
 ['rats','','로열 · 두 번째 촛불','bones/stoat/mole bones/sailor/parrot/bones stoat']
]
function parse(s){
 const m=/^(\w+)(?::(\d+)(?:-(\d+))?)?(?:>(\w+)@(\d+))?$/.exec(s)
 if(!m)throw Error('Bad encounter '+s)
 return {id:m[1],min:+m[2]||0,max:+m[3]||Infinity,next:m[4],level:+m[5]}
}
export const scripts=Object.fromEntries(rows.map(([id,tribe,name,s,alts])=>[id,{tribe,name,turns:s.split('/').map(t=>t?t.split(' ').map(parse):[]),alts:alts?.split(' ')||[]}]))
// Percent by original turn and slot, before filtering for difficulty.
const swaps={
 flock:[[0,1,35],[1,0,75],[2,0,25],[2,1,50],[3,1,50]],
 coyotes:[[0,1,25],[1,1,75]],wolves:[[0,1,100],[1,0,15]],prong:[[1,0,25],[2,0,25]],
 dire:[[4,0,100]],miner:[[1,0,30],[2,0,30]],gold:[[1,0,100],[3,0,100],[3,1,100],[4,0,30],[5,0,100],[6,0,100]],
 skinks:[[1,1,25]],dive:[[0,1,25],[0,2,25],[4,0,25],[4,1,25]],reptiles:[[1,0,25],[1,1,75],[5,0,75]],
 turtles:[[3,0,100],[6,1,100]],elk:[[0,1,10],[1,0,10],[1,1,20],[2,0,15],[4,0,100],[5,0,100]],
 moose:[[1,1,10],[2,0,25],[7,0,100]],vulture:[[2,0,25],[6,1,100]],nest:[[0,1,100],[1,0,100]],
 bulls:[[2,0,100],[3,0,100]],trapper:[[3,0,100],[7,0,100]]
}
scripts.miner.alts=['adder','mole','wolverine']
scripts.gold.alts=['pup','adder','wolverine']
scripts.trapper.alts=['raven','wolf','elk','adder','hart','wolverine','direPup']
for(const [id,slots] of Object.entries(swaps))for(const [t,i,p] of slots)scripts[id].turns[t][i].chance=p
export function waves(id,d,roll,pool=scripts[id].alts){
 return scripts[id].turns.map(turn=>turn.filter(c=>d>=c.min&&d<=c.max).map(c=>{
  if(roll&&pool.length&&c.chance&&roll(100)<c.chance)return pool[roll(pool.length)]
  return d>=c.level?c.next:c.id
 }))
}

export function rating(g,boss=false){
 const extra=['hard','hard2'].filter(k=>g.challenges?.includes(k)).length
 if(g.zone===3)return g.challenges?.includes('royal')?20:18+extra
 if(g.mod){
  // Use the published per-map examples for the three standard Kaycee maps.
  // Count combat rows once even when the path forks into two battle nodes.
  const previous=g.rows.slice(0,boss?g.rows.length:g.step).filter(row=>row.some(k=>k==='fight'||k==='elite')).length
  return Math.min(20,6*g.zone+previous+extra)
 }
 // The entry marker is row zero. The first selectable node is row one.
 // Use progression tier, never the shuffled biome ID. See docs/ins-parity.md.
 const y=1+(boss?(g.rows?.length??11)-1:g.step??0)
 return Math.min(20,6*g.zone+Math.floor((y+1)/3)+1+extra)
}
const regions=[['flock','coyotes','wolves','prong'],['skinks','ants','bees','dive','reptiles'],['elk','moose','vulture','nest']]
export function regionalPool(g){
 const z=g.order?.[g.zone]??g.zone
 const ids=regions[z].slice()
 if(g.mod)ids.push(['dire','turtles','bulls'][z])
 return ids
}
export function candidates(g){
 return regionalPool(g).filter(id=>!g.seenBattles?.[g.zone]?.includes(id))
}
// No verified multiplier distinguishes blueprints within a biome. One ticket
// per eligible script. Freeze a random preference order for each map node.
export function planNodes(g,shuffle){
 const pool=regionalPool(g)
 return g.rows.map(row=>row.map(kind=>['fight','elite'].includes(kind)?shuffle(g,pool):null))
}
export function drawEncounter(g,pick){
 const history=(g.seenBattles??={})[g.zone]??=[]
 if(!candidates(g).length)history.length=0
 const pool=candidates(g)
 const order=g.nodes?.[g.step]?.[g.path?.[g.step]??0]
 const id=order?.find(x=>pool.includes(x))??pick(g,pool)
 history.push(id)
 return id
}
