// E8-P4b: bomb, bright and a finished set (or Go) arriving together. The highest cue keeps full volume;
// lesser chords inside 0.45 s are skipped and lesser tile strikes play at 35%. Node-only fake audio graph.
import assert from 'node:assert/strict'
let now=0
const made=[]
class Node{constructor(){this.gain={value:1,setValueAtTime(){},exponentialRampToValueAtTime(){}};this.frequency={value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}};this.pan={value:0}}connect(n){this.next=n;return n}start(t){this.at=t}stop(){}copyToChannel(){}}
globalThis.AudioContext=class{constructor(){this.sampleRate=8000;this.state='running'}get currentTime(){return now}createGain(){const n=new Node();n.kind='gain';return n}createDynamicsCompressor(){const n=new Node();n.threshold={};n.ratio={};n.attack={};n.release={};return n}
 createOscillator(){const n=new Node();n.kind='osc';made.push(n);return n}createBufferSource(){const n=new Node();n.kind='src';made.push(n);return n}createBuffer(){return new Node()}createStereoPanner(){return new Node()}get destination(){return new Node()}resume(){return Promise.resolve()}}
globalThis.localStorage={getItem:()=>null,setItem(){}}
const S=await import('../dist/rh-sound.mjs')
S.unlock(80)
const level=n=>n.next?.gain?.value
const play=(kind,t)=>{now=t;const before=made.length;S.sound(kind);return made.slice(before)}
// Together: bomb strike, bright strike, set chord.
const bomb=play('bomb',10),bright=play('bright',10.1),set=play('combo',10.2)
assert.equal(level(bomb[0]),1,'bomb full');assert.equal(level(bright[0]),.35,'bright yields to bomb');assert.equal(set.length,3,'finished set outranks the bomb strike');const tail=play('bright',10.3);assert.equal(level(tail[0]),.35,'bright under set chord')
// After the hold, the next cue is full again; a Go chord outranks a bright strike.
const later=play('bright',11);assert.equal(level(later[0]),1,'bright alone is full')
const go=play('go',11.1);assert.equal(go.length,3,'go chord plays over a bright');const after=play('bright',11.2);assert.equal(level(after[0]),.35,'bright under go')
// Ordinary taps are never silenced.
const hit=play('hit',11.3);assert.equal(level(hit[0]),.35);const hit2=play('hit',13);assert.equal(level(hit2[0]),1)
// Equal rank does not suppress (two bombs in a row both full).
assert.equal(level(play('bomb',20)[0]),1);assert.equal(level(play('bomb',20.1)[0]),1)
console.log('rh sound priority: set chord > bomb > bright, go > bright, quiet strikes 35%, chords skipped OK')
