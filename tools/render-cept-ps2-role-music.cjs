// Renders the PS2-mode screen music (title, journey map, story, book editor, archive, shop, final board, sudden death,
// medal, win, lose, ending) to stereo MP3, from the arrangements in dist/cept-music-roles.js. The voices and the room
// are those of tools/render-cept-ps2-music.cjs. Requires ffmpeg on PATH. Pass track names to render only those.
const { spawnSync } = require('node:child_process');
const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const { arrangements } = require('../dist/cept-music-roles.js');

const sampleRate = 44100;
const output = resolve(__dirname, '../dist/art');
const tau = Math.PI * 2;

function render(track) {
  const beat = 60 / track.tempo;
  const bars = track.bars;
  const tail = track.jingle ? beat * 6 : 2.1;
  const length = Math.ceil((bars * 4 * beat + tail) * sampleRate);
  const left = new Float32Array(length);
  const right = new Float32Array(length);

  function voice(note, at, seconds, amplitude, pan, kind) {
    const start = Math.round(at * sampleRate);
    const end = Math.min(length - start, Math.round(seconds * sampleRate));
    const omega = tau * 440 * 2 ** ((note - 69) / 12);
    const [attack, release] = { pad: [.29,.48], pluck: [.009,.28], lead: [.066,.22], bass: [.03,.15], drum: [.012,.15] }[kind];
    const l = amplitude * Math.sqrt((1 - pan) / 2);
    const r = amplitude * Math.sqrt((1 + pan) / 2);
    for (let i = 0; i < end; i++) {
      const t = i / sampleRate;
      const envelope = Math.min(1,t / attack) * Math.min(1,(seconds - t) / release);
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

  const pulses = {
    soft: bar => bar % 2 ? [0,2] : [0],
    march: bar => bar % 2 ? [0,1,2,2.5,3] : [0,1,2,3],
    battle: bar => bar % 2 ? [0,1.5,2.5,3] : [0,1.5,2]
  }[track.drums];
  const note = offset => track.root + offset;
  for (let bar = 0; bar < bars; bar++) {
    const chord = track.chords[bar % track.chords.length];
    const at = .135 + bar * 4 * beat;
    const swell = track.jingle ? 1 : bar < 4 ? .68 : bar < 12 ? .88 : 1;
    chord.forEach((interval, i) => voice(note(interval),at+i*.052,beat*4.37,.064*swell,(i-1.5)*.47,'pad'));
    voice(note(chord[0]-12),at,beat*2.8,.16,0,'bass');
    if (track.drums === 'battle' || track.drums === 'march') voice(note(chord[0]-12),at+beat*2.75,beat*1.14,.13,-.08,'bass');
    if (pulses) for (const pulse of pulses(bar)) {
      const loud = track.drums === 'soft' ? .12 : pulse === 0 ? .25 : .15;
      voice(28+pulse,at+pulse*beat,.39,loud,0,'drum');
    }
    if (track.pluck !== 'none') for (let i=0; i<8; i++) {
      if (track.pluck === 'sparse' ? i % 2 === 1 || (bar+i)%5===3 : (bar+i)%5===3 && !track.jingle) continue;
      const interval=chord[[0,2,1,3,2,1,3,2][i]]+12;
      voice(note(interval),at+i*beat/2,beat*.94,(track.drums==='battle'?.086:.074)*swell,i%2?.55:-.48,'pluck');
    }
    if (track.lead !== 'none' && (bar>=2 || track.jingle)) {
      const pattern = track.lead === 'long' ? [[0,2.6],[2,1.9]] : [[0,1.43],[1.5,.96],[2.75,.96]];
      for (const [i, [offset, held]] of pattern.entries()) {
        const interval=track.tune[(bar*pattern.length+i)%track.tune.length];
        voice(note(interval+12),at+offset*beat,beat*held,.068*swell,-.16,'lead');
      }
    }
  }
  if (track.jingle) {
    // The fanfare closes on its first chord, held.
    const at = .135 + bars * 4 * beat, chord = track.chords[0];
    chord.forEach((interval, i) => voice(note(interval+12),at+i*.03,beat*5.4,.075,(i-1.5)*.4,'pad'));
    voice(note(chord[0]-12),at,beat*5,.16,0,'bass');
    voice(note(track.tune[track.tune.length-1]+12),at,beat*5,.07,-.16,'lead');
  }

  const result = Buffer.allocUnsafe(length * 4);
  const roomDelay = Math.round(sampleRate*.117);
  const longDelay = Math.round(sampleRate*.239);
  for (let i=0; i<length; i++) {
    const fade = Math.min(1,i/(sampleRate*(track.jingle ? .02 : .45)),(length-i)/(sampleRate*1.1));
    const l = left[i] + (right[i-roomDelay]||0)*.17 + (left[i-longDelay]||0)*.065;
    const r = right[i] + (left[i-roomDelay]||0)*.17 + (right[i-longDelay]||0)*.065;
    result.writeInt16LE(Math.round(Math.tanh(l*1.08)*fade*32767),i*4);
    result.writeInt16LE(Math.round(Math.tanh(r*1.08)*fade*32767),i*4+2);
  }
  return result;
}

mkdirSync(output,{recursive:true});
const only = process.argv.slice(2);
for (const [name, track] of Object.entries(arrangements)) {
  if (only.length && !only.includes(name)) continue;
  const result = spawnSync('ffmpeg',[
    '-nostdin','-hide_banner','-loglevel','error','-y','-f','s16le','-ar',String(sampleRate),
    '-ac','2','-i','pipe:0','-af','highpass=f=35,alimiter=limit=0.63:level=0',
    '-c:a','libmp3lame','-b:a','128k',resolve(output,'cept-ps2-'+name+'.mp3')
  ],{input:render(track),stdio:['pipe','inherit','inherit']});
  if(result.status!==0) throw result.error || new Error('Encoding failed for '+name);
  console.log(name);
}
