// Renders the original PS2-mode arrangements to stereo MP3. Requires ffmpeg on PATH.
const { spawnSync } = require('node:child_process');
const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');

const sampleRate = 44100;
const output = resolve(__dirname, '../dist/art');
const tau = Math.PI * 2;
const tracks = [
  { name: 'field-1', tempo: 89, root: 50, chords: [[0,3,7,14],[-2,2,5,9],[-5,0,3,7],[-7,-3,0,7]], tune: [14,10,7,9,10,5,7,12] },
  { name: 'field-2', tempo: 97, root: 48, chords: [[0,4,7,11],[5,9,12,16],[2,5,9,12],[-2,2,5,9]], tune: [12,16,14,11,9,7,5,9] },
  { name: 'field-3', tempo: 78, root: 53, chords: [[0,3,7,10],[-3,0,4,7],[5,8,12,15],[2,5,8,14]], tune: [10,15,12,7,5,3,8,7] },
  { name: 'battle-1', tempo: 120, root: 45, chords: [[0,3,7,10],[-4,0,3,7],[-2,2,5,9],[-5,-1,2,5]], tune: [12,15,19,17,15,14,10,11], battle: true },
  { name: 'battle-2', tempo: 126, root: 47, chords: [[0,3,7,14],[3,7,10,14],[-2,2,5,9],[-5,-1,2,7]], tune: [19,14,15,12,10,14,11,7], battle: true },
  { name: 'battle-3', tempo: 113, root: 43, chords: [[0,3,7,14],[5,8,12,15],[-2,2,5,9],[-5,-1,2,8]], tune: [12,17,15,14,10,12,8,11], battle: true }
];

function render(track) {
  const beat = 60 / track.tempo;
  const bars = track.battle ? 20 : 16;
  const length = Math.ceil((bars * 4 * beat + 2.1) * sampleRate);
  const left = new Float32Array(length);
  const right = new Float32Array(length);

  function voice(note, at, seconds, amplitude, pan, kind) {
    const start = Math.round(at * sampleRate);
    const end = Math.min(length - start, Math.round(seconds * sampleRate));
    const omega = tau * 440 * 2 ** ((note - 69) / 12);
    const [attack, tail] = { pad: [.29,.48], pluck: [.009,.28], lead: [.066,.22], bass: [.03,.15], drum: [.012,.15] }[kind];
    const l = amplitude * Math.sqrt((1 - pan) / 2);
    const r = amplitude * Math.sqrt((1 + pan) / 2);
    for (let i = 0; i < end; i++) {
      const t = i / sampleRate;
      const envelope = Math.min(1,t / attack) * Math.min(1,(seconds - t) / tail);
      const phase = omega * t;
      let tone;
      if (kind === 'pad') tone = .48*Math.sin(phase) + .29*Math.sin(phase*1.004) + .13*Math.sin(phase*2.003) + .04*Math.sin(phase*3.008);
      else if (kind === 'pluck') tone = (.63*Math.sin(phase)+.23*Math.sin(phase*2)*Math.exp(-t*9)+.08*Math.sin(phase*3.01))*Math.exp(-t*3.8);
      else if (kind === 'lead') tone = .68*Math.sin(phase+.06*Math.sin(tau*5*t))+.19*Math.sin(phase*2)+.055*Math.sin(phase*3);
      else if (kind === 'bass') tone = .76*Math.sin(phase)+.18*Math.sin(phase*2);
      else tone = (.78*Math.sin(phase+2.4*(1-Math.exp(-t*38)))+.15*Math.sin(phase*2.7))*Math.exp(-t*9);
      const sample = tone * envelope;
      left[start+i] += l*sample;
      right[start+i] += r*sample;
    }
  }

  for (let bar = 0; bar < bars; bar++) {
    const chord = track.chords[bar % track.chords.length];
    const at = .135 + bar * 4 * beat;
    const swell = bar < 4 ? .68 : bar < 12 ? .88 : 1;
    const note = offset => track.root + offset;
    chord.forEach((interval, i) => voice(note(interval),at+i*.052,beat*4.37,.064*swell,(i-1.5)*.47,'pad'));
    voice(note(chord[0]-12),at,beat*2.8,.16,0,'bass');
    if (track.battle) {
      voice(note(chord[0]-12),at+beat*2.75,beat*1.14,.13,-.08,'bass');
      for (const pulse of (bar % 2 ? [0,1.5,2.5,3] : [0,1.5,2])) voice(28+pulse,at+pulse*beat,.39,pulse===0?.25:.15,0,'drum');
    }
    for (let i=0; i<8; i++) {
      if (!track.battle && (bar+i)%5===3) continue;
      const interval=chord[[0,2,1,3,2,1,3,2][i]]+12;
      voice(note(interval),at+i*beat/2,beat*.94,(track.battle?.086:.074)*swell,i%2?.55:-.48,'pluck');
    }
    if (bar>=2) {
      for (const [i, offset] of [0,1.5,2.75].entries()) {
        const interval=track.tune[(bar*3+i)%track.tune.length];
        voice(note(interval+12),at+offset*beat,beat*(i===0?1.43:.96),.068*swell,-.16,'lead');
      }
    }
  }

  const result = Buffer.allocUnsafe(length * 4);
  const roomDelay = Math.round(sampleRate*.117);
  const longDelay = Math.round(sampleRate*.239);
  for (let i=0; i<length; i++) {
    const fade = Math.min(1,i/(sampleRate*.45),(length-i)/(sampleRate*1.1));
    const l = left[i] + (right[i-roomDelay]||0)*.17 + (left[i-longDelay]||0)*.065;
    const r = right[i] + (left[i-roomDelay]||0)*.17 + (right[i-longDelay]||0)*.065;
    result.writeInt16LE(Math.round(Math.tanh(l*1.08)*fade*32767),i*4);
    result.writeInt16LE(Math.round(Math.tanh(r*1.08)*fade*32767),i*4+2);
  }
  return result;
}

mkdirSync(output,{recursive:true});
for (const track of tracks) {
  const result = spawnSync('ffmpeg',[
    '-nostdin','-hide_banner','-loglevel','error','-y','-f','s16le','-ar',String(sampleRate),
    '-ac','2','-i','pipe:0','-af','highpass=f=35,alimiter=limit=0.63:level=0',
    '-c:a','libmp3lame','-b:a','160k',resolve(output,'cept-ps2-'+track.name+'.mp3')
  ],{input:render(track),stdio:['pipe','inherit','inherit']});
  if(result.status!==0) throw result.error || new Error('Encoding failed for '+track.name);
  console.log(track.name);
}
