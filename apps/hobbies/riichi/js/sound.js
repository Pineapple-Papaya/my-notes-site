// 两种很轻的声音：牌落下、点棒放下。都是现场合成的，没有用任何录音。默认关着。
import { setting } from "./store.js"

let ctx = null
const noise = (secs) => { const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * secs), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; return b }
// 一下敲击：一小段沙沙声加一个很快消失的低音
function knock(at, { pitch, bright, loud, long }) {
  const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), g = ctx.createGain(), tone = ctx.createOscillator(), h = ctx.createGain()
  src.buffer = noise(long)
  band.type = "bandpass"
  band.frequency.value = bright
  band.Q.value = 1.2
  g.gain.setValueAtTime(loud, at)
  src.connect(band).connect(g).connect(ctx.destination)
  tone.frequency.setValueAtTime(pitch, at)
  tone.frequency.exponentialRampToValueAtTime(pitch * 0.7, at + long)
  h.gain.setValueAtTime(loud * 0.5, at)
  h.gain.exponentialRampToValueAtTime(0.0001, at + long)
  tone.connect(h).connect(ctx.destination)
  src.start(at)
  tone.start(at)
  tone.stop(at + long)
}
export function play(name) {
  if (!setting("sound")) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === "suspended") void ctx.resume()
    const t = ctx.currentTime + 0.01
    if (name === "tile") knock(t, { pitch: 210, bright: 1900, loud: 0.16, long: 0.06 })
    if (name === "stick") knock(t, { pitch: 620, bright: 3200, loud: 0.12, long: 0.05 }), knock(t + 0.09, { pitch: 560, bright: 2900, loud: 0.07, long: 0.05 })
  } catch {}
}
