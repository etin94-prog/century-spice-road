import { unlock as enable, prepareStrike } from './rh-sound.mjs'
export { sound } from './rh-sound.mjs'
// A short rising air stroke, cut off just before the two plastic edges hit.
export function air(rate, random = Math.random) {
  const out = new Float32Array(Math.ceil(rate * 0.147))
  let low = 0,
    high = 0
  for (let i = 0; i < out.length; i++) {
    const t = i / out.length,
      noise = 2 * random() - 1
    low += (0.025 + 0.115 * t * t) * (noise - low)
    high += 0.022 * (low - high)
    out[i] = (low - high) * Math.sin(Math.PI * t ** 2.4) * 0.7
  }
  return out
}
let ctx, gain, buffer
export function unlock(volume) {
  enable(volume)
  if (!globalThis.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: 'interactive' })
    gain = ctx.createGain()
    gain.connect(ctx.destination)
    const data = air(ctx.sampleRate)
    buffer = ctx.createBuffer(1, data.length, ctx.sampleRate)
    buffer.copyToChannel(data, 0)
  }
  gain.gain.value = volume / 100
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
}
export function throwSound(kind, pan = 0) {
  const contact = prepareStrike(kind, 1, pan)
  if (ctx && gain.gain.value) {
    const src = ctx.createBufferSource(),
      p = ctx.createStereoPanner()
    src.buffer = buffer
    p.pan.value = pan * 0.45
    src.connect(p).connect(gain)
    src.start(ctx.currentTime)
  }
  contact(0.15)
}
