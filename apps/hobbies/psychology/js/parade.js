// 目击者的两件道具：有人拿走一块饼干的小动画，和后来的六张脸
import { draw, part, line, poly, rect, oval, curve, block, disc } from "./pen.js"
import { head, face } from "./faces.js"
import { rng } from "./kernel.js"
import { $, $$, calm, ease, put } from "./ui.js"

const stage = (he) => `<svg class="sk" viewBox="0 0 560 330" role="img" aria-label="一个人走到桌边，拿走一块饼干">
  ${part("table9", (p) => { p.wash(block(352, 214, 180, 16), "a"); p.ink(rect(352, 214, 180, 16) + line(372, 230, 372, 322) + line(512, 230, 512, 322), "bold"); p.ink(oval(440, 208, 58, 7)); p.ink(line(14, 323, 546, 323), "soft") })}
  ${part("cookie9", (p) => { p.wash(disc(0, 0, 17, 13), "b"); p.ink(oval(0, 0, 17, 13), "b bold"); [[-6, -3], [5, -4], [0, 5]].forEach(([x, y]) => p.dot(x, y, 2, "b")) })}
  ${part("man9", (p) => { p.wash("M24 148Q60 132 96 148L104 236H16Z", "s"); p.ink(curve([22, 150], [40, 138], [60, 136], [80, 138], [98, 150]) + line(22, 150, 16, 240) + line(98, 150, 104, 240) + line(16, 240, 104, 240), "bold"); head(p, he.v, { hair: he.hair }) })}
  ${part("legs9", (p) => p.ink(line(44, 240, 40, 300) + line(76, 240, 80, 300), "bold"))}${part("arm9", (p) => p.ink(line(0, 0, 58, 26), "fat"))}</svg>`
export function scene(host, ctx, he, done, len = 6) { // 走进来，拿走，走出去。放完叫 done
  host.innerHTML = `<div class="scene9">${stage(he)}</div>`
  const q = (s) => host.querySelector(s); let id = 0, t0 = 0, off = false
  const pose = (t) => {
    const u = t / len, x = u < 0.3 ? -130 + 370 * ease(u / 0.3) : u < 0.76 ? 240 : 240 + 350 * ease((u - 0.76) / 0.24), step = u < 0.3 || u > 0.76 ? Math.abs(Math.sin(t * 7)) * 5 : 0, got = u > 0.46
    put(q, "man9", x, 18 - step); put(q, "legs9", x, 18 - step); put(q, "arm9", x + 98, 176 - step, u > 0.34 ? 1 : 0); put(q, "table9", 0, 0); put(q, "cookie9", got ? x + 160 : 440, got ? 198 - step : 196)
  }
  ctx.end(() => { off = true; cancelAnimationFrame(id); clearTimeout(id) })
  if (calm()) { pose(len * 0.6); id = setTimeout(() => !off && done(), len * 1000 * 0.75); return }
  const go = (now) => { if (off) return; t0 ||= now; const t = (now - t0) / 1000; pose(Math.min(len, t)); if (t < len) id = requestAnimationFrame(go); else done() }
  pose(0); id = requestAnimationFrame(go)
}
export function sums(host, seed, n, done) { // 插几道小算术，好让脸凉一凉
  const g = rng(seed); let k = 0
  const ask = () => {
    const a = 3 + g.int(16), b = 4 + g.int(15), off = g.u() < 0.5 ? 0 : [-2, -1, 1, 2][g.int(4)]
    host.innerHTML = `<h2 tabindex="-1">先算几道小题</h2><p class="sum9">${a} + ${b} = ${a + b + off}</p><div class="row mid"><button type="button" data-y="1">对</button><button type="button" data-y="0">不对</button></div><p class="mark" aria-live="polite">第 ${k + 1} 道，一共 ${n} 道</p>`
    $$("[data-y]", host).forEach((x) => (x.onclick = () => (++k < n ? ask() : done())))
    $("h2", host).focus({ preventScroll: true })
  }
  ask()
}
export const row6 = (six) => `<div class="parade" role="group" aria-label="六张脸">${six.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="false" aria-label="第 ${i + 1} 张脸">${face(x, {}, "", 3 + i)}</button>`).join("")}</div><div class="row mid"><button type="button" class="not9" data-i="-1" aria-pressed="false">他不在里面</button></div>`
export const press = (host, on) => $$("[data-i]", host).forEach((b) => (b.onclick = () => { $$("[data-i]", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); on(+b.dataset.i) }))
