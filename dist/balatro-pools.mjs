// Pool positions are part of the seed format. Unavailable entries keep their
// position and cause a draw on a separate stream. See docs/balatro-replay.md.
import {rand} from './balatro-rng.mjs?v=replay-1'
const words=s=>s.split(' ')
export const poolOrder={
 joker:[
 words('joker diamond heart spade club m0 m1 m2 m3 m4 c0 c1 c2 c3 c4 half credit banner summit eight misprint fist chaos face abstract delay banana even odd scholar business supernova ride egg runner ice splash blue faceless green superposition todo cav redcard square riff photo parking mail hallucination fortune juggler drunk gold popcorn walkie smile ticket swash chad queen'),
 words('stencil four mime dagger marble loyal dusk fib steel hack pareidolia space burglar blackboard sixth constellation hiker cardsharp madness seance vampire shortcut holo cloud rocket midas lucha gift bean erosion moon stone cat bull cola trading flash pants ramen seltzer castle bones acrobat sock troubadour certificate smeared throwback rough blood arrow onyx glass showman flower andy oops idol seeing matador satellite cartomancer astronomer boots'),
 words('dna vagabond baron obelisk baseball ancient fire blueprint wee road x0 x1 x2 x3 x4 stunt invisible brain driver burnt'),
 words('canio triboulet yorick chicot perkeo')],
 voucher:words('stock sale shine roll crystal scope hand discard tarot planet interest blank card down boss size').flatMap(k=>[k,k+'2']),
 tag:words('uncommon rare negative foil holo poly cash voucher boss standard arcana celestial buffoon money discard spectral free twice hand reroll top speed planet double'),
 pack:words('arcana celestial standard buffoon spectral'),
 planet:[1,3,6,7,5,4,2,8,0,9,10,11],
 tarot:words('fool lucky priest empress emperor hier lovers chariot justice hermit wheel strength hang death temper devil tower star moon sun judge world'),
 spectral:[...words('familiar grim incant talisman aura wraith sigil ouija ectoplasm immolate ankh deja hex trance medium crypt'),null,null]
}
export const fronts=[2,3,1,0].flatMap(s=>[2,3,4,5,6,7,8,9,14,11,13,12,10].map(r=>({s,r})))
export function sample(s,order,available,key){
 const valid=new Set(available),fallback=order.filter(x=>valid.has(x))
 if(!fallback.length)return undefined
 if(!s.replayVersion)return available[Math.floor(rand(s,key)*available.length)]
 for(let i=1;i<=1024;i++){
  const k=order[Math.floor(rand(s,i===1?key:key+'_resample'+i)*order.length)]
  if(valid.has(k))return k
 }
 return fallback[0]
}
