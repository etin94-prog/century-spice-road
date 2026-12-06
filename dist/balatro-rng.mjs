// Balatro's named seed progression and the four-component Tausworthe
// distribution used by LuaJIT. See BALATRO.md for references and limits.
// Only the decimal stream positions are persisted, never BigInts.
const bits=new DataView(new ArrayBuffer(8)),mask=(1n<<64n)-1n
const components=[[63n,31n,18n],[58n,19n,28n],[55n,24n,7n],[47n,21n,8n]]
export function sequence(seed){
 const state=components.map(([k])=>{
  seed=seed*Math.PI+Math.E
  bits.setFloat64(0,seed)
  const word=bits.getBigUint64(0),min=1n<<(64n-k)
  return word<min?word+min:word
 })
 function next(){
  let word=0n
  for(let i=0;i<4;i++){
   const [k,q,r]=components[i],z=state[i]
   const feedback=(((z<<q)^z)&mask)>>(k-r)
   const shifted=((z&(-1n<<(64n-k)))<<r)&mask
   state[i]=feedback^shifted
   word^=state[i]
  }
  return Number(word&0xfffffffffffffn)/4503599627370496
 }
 for(let i=0;i<10;i++)next()
 return next
}
export function hash(text){
 const bytes=new TextEncoder().encode(text)
 let h=1
 for(let i=bytes.length;i>0;i--)h=(1.1239285023/h*bytes[i-1]*Math.PI+Math.PI*i)%1
 return h
}
export function stream(s,key){
 const old=s.streams[key]??hash(key+s.seed)
 const next=Number(((2.134453429141+old*1.72431234)%1).toFixed(13))
 s.streams[key]=next
 return sequence((next+(s.seedHash??=hash(s.seed)))/2)
}
export function rand(s,key='misc'){
 if(s.streams)return stream(s,key)()
 // Continue saves created before named streams existed.
 s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0
 return s.rng/4294967296
}
