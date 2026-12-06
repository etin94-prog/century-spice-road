// Convenience sample, not the publisher's random table. One row per distinct offer.
 // [video, second, badge prices, two coin slots (C coin/U upgrade), piece values].
 // A dash or zero means unreadable/sold. Negative values identify a visible modifier
 // and encode the underlying value, not the discounted price. Exclude the fixed pawn trio.
const a='1L_sxGgxX9M',b='66KrWGJyCGk',c='SKyb99NC_cc',d='mFnzxrMMzp0',e='4iwI27UhXJ4'
export const observations=[
 [a,60,[3,5],'CU',[0,1,1]],
 [a,492,[3,4],'CC',[3,3,3]],
 [a,754,[3,3],'CC',[2,6,3]],
 [a,1129,[0,3],'UU',[9,3,6]],
 [a,1328,[3,0],'CC',[4,7,1]],
 [a,1524,[4,4],'CU',[3,1,3]],
 [b,574,[6,5],'CU',[9,14,3]],
 [b,851,[5,3],'CC',[1,1,0]],
 [b,878,[3,4],'CC',[5,3,-4]],
 [b,1714,[0,5],'CU',[3,3,5]],
 [b,2193,[0,4],'UC',[-3,7,3]],
 [b,3210,[0,5],'CC',[3,3,3]],
 [b,3240,[5,5],'CC',[3,3,1]],
 [b,3868,[4,4],'CU',[3,3,3]],
 [c,1024,[0,3],'CC',[1,0,0]],
 [c,4460,[0,5],'CU',[4,14,3]],
 [c,4705,[3,3],'C-',[1,0,3]],
 [c,6945,[0,4],'CC',[1,6,4]],
 [c,7110,[3,5],'UC',[1,5,5]],
 [c,8189,[0,6],'CU',[4,1,7]],
 [c,8287,[0,5],'CC',[3,3,7]],
 [c,9542,[5,5],'CC',[2,3,7]],
 [c,9972,[5,5],'C-',[0,6,3]],
 [d,82,[5,3],'UC',[3,1,-1]],
 [d,585,[4,0],'CU',[3,5,1]],
 [d,451,[5,4],'CC',[3,6,6]],
 [d,1101,[5,6],'C-',[0,3,4]],
 [e,599,[3,5],'CC',[7,3,3]],
 [e,767,[3,4],'CU',[1,3,3]],
 [e,775,[0,5],'CC',[3,9,3]],
 [e,1180,[0,4],'CU',[6,4,4]],
 [e,2127,[0,4],'C-',[0,3,3]],
 [e,2388,[5,4],'CC',[1,1,3]]
]
export const badgeBand=price=>Math.min(6,Math.max(3,price))
export const pieceBand=value=>value<=1?1:value<=3?2:value<=6?4:7
const histogram=(values,band)=>values.reduce((out,v)=>{
 if(v){const k=band(Math.abs(v));out[k]=(out[k]||0)+1}
 return out
},{})
const values=observations.flatMap(row=>row[4]).filter(Boolean)
export const shopOdds={
 badges:histogram(observations.flatMap(row=>row[2]),badgeBand),
 pieces:histogram(values,pieceBand),
 modified:[values.filter(v=>v<0).length,values.length],
 upgrades:[0,1].map(i=>{
  const slots=observations.map(row=>row[3][i]).filter(x=>x!=='-')
  return [slots.filter(x=>x==='U').length,slots.length]
 })
}
// Redistribute unavailable bands proportionally. Each eligible item shares its
// band's mass before item-specific multipliers. Never draw a locked item.
export function weights(ids,band,hist,boost=()=>1){
 const counts=histogram(ids.map(band),x=>x)
 return ids.map(id=>hist[band(id)]/counts[band(id)]*boost(id))
}
