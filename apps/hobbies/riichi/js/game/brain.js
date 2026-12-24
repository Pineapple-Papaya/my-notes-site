// 界面和后台之间的一根电话线。后台起不来时（很旧的浏览器），就在页面里算。
import { decide } from "./bot.js"
import { study } from "./study.js"
import { viewOf } from "./view.js"
import { deepen, onward } from "./what-if.js"

export class Line {
  constructor() {
    this.calls = new Map()
    this.count = 0
    try {
      this.worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" })
      this.worker.onmessage = ({ data }) => { const c = this.calls.get(data.id); if (!c) return; if (data.step) return c.step?.(data.sum); this.calls.delete(data.id); data.error ? c.no(new Error(data.error)) : c.ok(data.out) }
      // 后台出错：手上的事改在页面里算完，以后也不再用它
      this.worker.onerror = (e) => { console.warn("后台没有起来，改在页面里算", e.message); this.close(); for (const [id, c] of this.calls) { this.calls.delete(id); c.ok(c.here()) } }
    } catch { this.worker = null }
  }
  ask(message, here, step) {
    return new Promise((ok, no) => {
      if (!this.worker) return ok(here())
      const id = ++this.count
      this.calls.set(id, { ok, no, here, step })
      this.worker.postMessage({ id, ...message })
    })
  }
  close() { this.worker?.terminate(); this.worker = null }
}
let main = null
const line = () => (main ??= new Line())
export const hangUp = () => { main?.close(); main = null }

// 几家电脑一起想：返回 { 玩家: 动作 }
export async function think(g, players, levels, rules, length) {
  if (!players.length) return {}
  const jobs = players.map((p) => ({ view: viewOf(g, p), level: levels[p], rules, length })), out = await line().ask({ jobs }, () => jobs.map((j) => decide(j.view, j)))
  return Object.fromEntries(players.map((p, i) => [p, out[i]]))
}
// 从那一手换一张接着打，返回新的一局记录
export const playOn = (on) => line().ask({ on }, () => onward(on))
export const review = (game, rules, pace) => line().ask({ look: { game, rules, pace } }, () => study(game, rules, pace))

// 重新洗很多次：分给几个后台一起算。step 会不断收到目前的合计；返回 stop 可以中途停下
export function explore(deep, step) {
  const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency ?? 2) - 1)), lines = Array.from({ length: n }, () => new Line()), parts = []
  const total = () => deep.choices.map((_, j) => parts.reduce((a, x) => { for (const k in x?.[j]) a[k] = (a[k] ?? 0) + x[j][k]; return a }, {}))
  const all = Promise.all(lines.map((l, i) => { const mine = { ...deep, from: i, step: n }; return l.ask({ deep: mine }, () => deepen(mine), (sum) => { parts[i] = sum; step?.(total()) }).then((sum) => { parts[i] = sum; l.close(); step?.(total()) }) })).then(total)
  return { done: all, stop: () => lines.forEach((l) => l.close()) }
}
