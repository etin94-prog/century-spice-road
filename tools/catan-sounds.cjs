// What a land sounds like while it is at work: five seconds each, made here from noise and sines, so they belong to nobody.
//   node tools/catan-sounds.cjs <folder>        writes snd-work-wood.mp3, -brick, -wool, -grain and -ore (needs ffmpeg)
const fs = require("node:fs"), path = require("node:path"), { execFileSync } = require("node:child_process");
const R = 32000, LONG = 5, TAU = Math.PI * 2, out = process.argv[2];
let seed = 7;
const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 1 | seed); seed = seed + Math.imul(seed ^ seed >>> 7, 61 | seed) ^ seed; return ((seed ^ seed >>> 14) >>> 0) / 2 ** 32; }, hiss = () => rnd() * 2 - 1;
function track() {
  const d = new Float32Array(R * (LONG + 1));
  const add = (at, length, f) => { const a = Math.floor(at * R), n = Math.floor(length * R); for (let i = 0; i < n && a + i < d.length; i++) d[a + i] += f(i / R, i / n); };
  // Noise through a band that may move; from, to: its middle in Hz, q: how narrow.
  const wind = (at, length, from, to, q, loud) => { let lo = 0, ba = 0; add(at, length, (t, u) => { const f = 2 * Math.sin(Math.PI * Math.min(.14, (from + (to - from) * u) / R)), hi = hiss() - lo - ba / q; ba += f * hi; lo += f * ba; return ba * loud(u, t); }); };
  const ring = (at, parts, length, loud) => { for (const [f, k, fade] of parts) { const p = rnd() * TAU; add(at, length, (t) => Math.sin(TAU * f * t + p) * Math.exp(-t / fade) * k * loud * Math.min(1, t * 2500)); } };
  const thud = (at, from, to, fade, loud) => { let p = 0; add(at, fade * 6, (t) => { p += TAU * (to + (from - to) * Math.exp(-t / .025)) / R; return Math.sin(p) * Math.exp(-t / fade) * loud * Math.min(1, t * 1500); }); };
  const echo = (gap, k) => { const g = Math.floor(gap * R); for (let i = g; i < d.length; i++) d[i] += d[i - g] * k; };
  return { d, add, wind, ring, thud, echo };
}
const hump = (k) => (u) => Math.sin(Math.PI * u) ** 2 * k, decay = (k, fade) => (u, t) => Math.exp(-t / fade) * k;
const chirp = (s, at, f, loud) => { for (let i = 0; i < 4; i++) { let p = 0; s.add(at + i * .1, .07, (t, u) => { p += TAU * (f + 900 * Math.sin(u * Math.PI)) / R; return Math.sin(p) * Math.sin(Math.PI * u) * loud; }); } };
const lands = {
  // An axe in a trunk, the trunk groans, and the tree comes down.
  wood(s) {
    for (const [i, at] of [.1, .72, 1.34, 1.96, 2.52].entries()) { s.thud(at, 300, 105 + i * 6, .055, .8); s.wind(at, .09, 1700, 700, 1.2, decay(1.1, .016)); s.ring(at, [[410, .5, .05], [655, .35, .04], [980, .2, .03]], .3, .5); for (let c = 0; c < 3; c++) s.wind(at + .09 + rnd() * .14, .02, 2600, 1900, 3, decay(.25, .006)); }
    let p = 0; s.add(2.85, .8, (t, u) => { p += (58 + 70 * u + 16 * Math.sin(t * 31)) / R; return ((p % 1) < .12 ? 1 : -.13) * Math.sin(Math.PI * u) * .2 * (rnd() < .9); });
    s.wind(3.3, .75, 500, 2300, .9, (u) => u * u * .5); s.thud(4.02, 150, 48, .16, 1.1); s.wind(4.0, .8, 1500, 380, .8, decay(.9, .17)); s.wind(4.1, .7, 3600, 2400, 1, decay(.25, .25));
    chirp(s, .42, 3300, .05); chirp(s, 1.6, 3900, .04);
  },
  // Bricks set on bricks, mortar scraped on, and the kiln burning behind.
  brick(s) {
    s.wind(0, 5, 260, 300, .8, (u, t) => .10 + .04 * Math.sin(t * 5)); for (let i = 0; i < 42; i++) s.wind(rnd() * 4.8, .015, 1500 + rnd() * 2500, 1200, 2, decay(.1 + rnd() * .35, .004));
    for (const at of [.15, 1.0, 1.85, 2.7, 3.55, 4.25]) { s.ring(at, [[1240, .5, .045], [1985, .4, .035], [3120, .3, .022], [620, .4, .03]], .3, .55); s.thud(at, 210, 140, .035, .5); s.ring(at + .09, [[1410, .4, .03], [2230, .3, .025]], .2, .32); if (at < 4) s.wind(at + .3, .36, 2100, 3600, 1.4, hump(.34)); }
  },
  // Three sheep of different size and the bell of the one in front.
  wool(s) {
    const baa = (at, length, pitch, loud) => {
      let p = 0; const f = [[760, 90], [1250, 120], [2650, 220]].map(([c, w]) => ({ c, r: Math.exp(-Math.PI * w / R), y: 0, z: 0 }));
      s.add(at, length, (t, u) => { const shake = Math.sin(TAU * 7.4 * t); p += pitch * (1 + .035 * shake - .12 * u) / R; if (p >= 1) p -= 1; const x = (p < .18 ? 1 - p / .18 : 0) * .9 - .08 + hiss() * .05; let v = 0;
        for (const [i, k] of f.entries()) { const y = x * (1 - k.r) + 2 * k.r * Math.cos(TAU * k.c * (.82 + .18 * Math.min(1, t * 9)) / R) * k.y - k.r * k.r * k.z; k.z = k.y; k.y = y; v += y * [1, .8, .35][i]; }
        return v * loud * (.62 + .38 * shake) * Math.min(1, t * 22) * Math.min(1, (1 - u) * 5); });
    };
    baa(.25, .85, 205, 1); baa(1.5, .7, 292, .75); baa(2.5, 1.0, 172, 1); baa(3.85, .75, 262, .8);
    for (const at of [.05, .5, 1.25, 1.42, 2.3, 3.4, 3.62, 4.5]) s.ring(at, [[1130, .5, .22], [2270, .28, .14], [3390, .14, .08]], .9, .13);
    s.wind(0, 5, 900, 1100, .6, () => .025);
  },
  // Wind over the ears and a scythe that goes through them.
  grain(s) {
    s.wind(0, 5, 520, 760, .7, (u, t) => .10 + .07 * Math.sin(t * 1.7)); s.wind(0, 5, 5200, 6400, .8, (u, t) => (.05 + .05 * Math.sin(t * 1.7)) * (.6 + .4 * rnd()));
    for (const at of [.3, 1.35, 2.4, 3.45]) { s.wind(at, .42, 1500, 5200, 1.1, (u) => u ** 1.6 * (1 - u) * 3.4); s.wind(at + .3, .4, 4200, 2600, .9, decay(.5, .11)); s.ring(at + .3, [[3550, .3, .12], [5230, .2, .08]], .5, .1); for (let c = 0; c < 9; c++) s.wind(at + .3 + rnd() * .35, .012, 3000 + rnd() * 2500, 2500, 2, decay(.3, .004)); }
    chirp(s, 1.0, 4300, .045); chirp(s, 3.05, 3700, .045); chirp(s, 4.3, 4300, .04);
  },
  // A pick on rock in a gallery, stones that roll away, and a cart on its rails.
  ore(s) {
    for (const [i, at] of [.12, .86, 1.6, 2.34, 3.05].entries()) { const k = 1 + (i % 2) * .05; s.ring(at, [[1870 * k, .5, .16], [2762 * k, .42, .12], [4130 * k, .3, .08], [5320 * k, .2, .05]], .9, .4); s.thud(at, 260, 120, .04, .7); s.wind(at, .08, 3200, 1500, 1, decay(.9, .014)); for (let c = 0; c < 5; c++) { const t = at + .12 + rnd() * .35; s.wind(t, .03, 900 + rnd() * 1200, 600, 2, decay(.4, .008)); } }
    s.wind(3.3, 1.7, 150, 210, .9, hump(.9)); for (let t = 3.4; t < 4.8; t += .17) { s.ring(t, [[1480, .3, .03], [2310, .2, .02]], .15, .22); s.thud(t, 130, 80, .03, .25); }
    s.echo(.19, .24);
  },
};
for (const [name, play] of Object.entries(lands)) {
  const s = track(); play(s);
  const n = R * LONG, d = s.d.subarray(0, n); let sum = 0;
  if (d.some((v) => !Number.isFinite(v))) throw Error(name + " ran away");
  for (let i = 0; i < n; i++) { d[i] *= Math.min(1, i / R * 30) * Math.min(1, (n - i) / R * 2.5); sum += d[i] * d[i]; }
  // The same loudness for all, the peaks bent instead of cut.
  const k = .13 / Math.sqrt(sum / n), b = Buffer.alloc(44 + n * 2);
  b.write("RIFF"); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.tanh(d[i] * k) * 31000), 44 + i * 2);
  const wav = path.join(out, name + ".tmp.wav"); fs.writeFileSync(wav, b);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", wav, "-c:a", "libmp3lame", "-b:a", "64k", path.join(out, "snd-work-" + name + ".mp3")]); fs.unlinkSync(wav);
}
