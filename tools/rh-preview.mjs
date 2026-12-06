import {writeFileSync} from 'node:fs'
import {strike} from '../dist/rh-sound.mjs'
const rate=48000,mix=new Float32Array(rate*8*2)
let seed=17
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
// Alternating positions mirror the board. The first sequence is a normal turn,
 // followed by a double tap, a bright capture, a bust and a four-card sweep.
for(const [time,k,pan] of [
 [.04,'lift',-.28],[.18,'pair',-.28],[.46,'flip',.25],[.57,'sweep',0],[1.12,'fall',.18],[1.44,'fall',-.22],
 [1.98,'lift',.24],[2.12,'pair',.24],[2.40,'doubleTap',.24],[2.54,'sweep',.16],
 [3.28,'lift',-.32],[3.42,'bright',-.32],[3.70,'kiss',-.32],[3.81,'sweep',-.15],
 [4.62,'lift',.26],[4.76,'pair',.26],[5.04,'bust',.26],
 [5.99,'lift',-.24],[6.13,'bomb',-.24],[6.25,'sweep',-.17],[6.85,'four',.22],[6.96,'sweep',.22]
]){
 const a=strike(k,1,random,rate)
 for(let i=0;i<a.length;i++)for(let ch=0;ch<2;ch++)mix[(Math.round(time*rate)+i)*2+ch]+=a[i]*Math.sqrt(1+(ch?pan:-pan))
}
const peak=mix.reduce((v,x)=>Math.max(v,Math.abs(x)),0)
const pcm=Int16Array.from(mix,x=>Math.round(x*29100/peak))
const h=Buffer.alloc(44)
h.write('RIFF');h.writeUInt32LE(36+pcm.byteLength,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16)
h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(rate,24);h.writeUInt32LE(rate*4,28)
h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.byteLength,40)
writeFileSync(new URL('../docs/roguehanafuda-sound.wav',import.meta.url),Buffer.concat([h,Buffer.from(pcm.buffer)]))
