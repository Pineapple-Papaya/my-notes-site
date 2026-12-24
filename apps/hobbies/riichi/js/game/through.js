// 从头走一遍的后台活：先把每一局的每一步比一遍（几秒），再把拿不准的几步重新洗牌打到底。
// 眼前在看的那一步、那一局先算。算过的结果交给页面存起来，下次打开不用重算。
import { Line } from "./brain.js"
import { BLOCKS, gradeOf, settle, settled } from "./grade.js"
import { deepen } from "./what-if.js"

export const keyOf = (x) => `${x.r}.${x.at}${x.call ? "c" : ""}`
const code = (a) => `${a.type}${a.use?.join("") ?? a.t ?? ""}${a.riichi ? "!" : ""}`
// 存下来的一条：电脑的选择变了（换过版本），旧的就不算数
const packed = (x) => [code(x.b), x.got.loss, x.got.sd, x.got.n, ...(x.sim ? [...x.sim.win, ...x.sim.deal, ...x.sim.pts, ...x.sim.rank] : [])]
export class Through {
  // have：以前算好的 { 键: [...] }。tell(x) 每有一步算完叫一次，x 为空就是又比完了一局
  constructor(game, rules, pace, { have = {}, tell }) {
    Object.assign(this, { game, rules, pace, have, tell, rounds: game.rounds.map(() => null), focus: { r: 0 }, live: true, busy: null })
    const cores = navigator.hardwareConcurrency ?? 2
    this.lines = Array.from({ length: Math.max(1, Math.min(6, Math.floor(cores / 2))) }, () => new Line())
    this.done = this.run()
  }
  get steps() { return this.rounds.flatMap((x) => x ?? []) }
  get waiting() { return this.steps.filter((x) => !x.got) }
  async run() {
    // 一局一局分给几个后台，眼前那一局先比
    const todo = this.rounds.map((_, r) => r), next = () => { const i = Math.max(0, todo.indexOf(this.focus.r)); return todo.splice(i, 1)[0] }
    await Promise.all(this.lines.map(async (line) => {
      while (this.live && todo.length) {
        const r = next(), list = await line.ask({ steps: { game: { ...this.game, rounds: this.game.rounds.map((x, i) => (i === r ? x : null)) }, r, rules: this.rules } }, () => import("./steps.js").then((m) => m.stepsOf(this.game, r, this.rules)))
        if (!this.live) return
        this.rounds[r] = list.map((x) => this.begin(x))
        this.tell?.()
      }
    }))
    while (this.live) {
      const list = this.waiting, { r, at } = this.focus, x = list.find((y) => y.r === r && y.at === at) ?? list.find((y) => y.r === r && y.at > (at ?? 0)) ?? list.find((y) => y.r === r) ?? list[0]
      if (!x) break
      await this.weigh(x)
    }
    if (this.live) this.stop()
  }
  // 一样的、说不上谁好的、以前算过的，不用再洗
  begin(x) {
    const old = this.have[keyOf(x)]
    if (x.same) x.grade = 0
    else if (!x.prior) x.got = { loss: 0, sd: 0, n: 0 }, (x.grade = 1)
    else if (old?.[0] === code(x.b)) {
      const [, loss, sd, n, ...s] = old
      x.got = { loss, sd, n }
      if (s.length) x.sim = { win: s.slice(0, 2), deal: s.slice(2, 4), pts: s.slice(4, 6), rank: s.slice(6, 8) }
      // 以前洗得不够的（评分的规矩改过），重新算
      if (settled(x.got)) x.grade = gradeOf(x.got)
      else delete x.got, delete x.sim
    } else { const got = settle(x.prior, null); if (settled(got)) (x.got = got), (x.grade = gradeOf(got)) }
    if (x.same) x.got = { loss: 0, sd: 0, n: 0 }
    return x
  }
  // 我的打法和电脑的打法，用同一批洗过的牌各打到底
  async weigh(x) {
    const { game, rules, pace } = this, rec = game.rounds[x.r], sum = [{}, {}], on = { ...(rec.log ? { memo: rec } : { setup: rec.setup, actions: rec.actions }), at: x.at, call: x.call, me: game.me, rules, levels: game.levels, length: game.length, choices: [x.a, x.b], pace }
    let got = settle(x.prior, null)
    this.busy = x
    for (const n of BLOCKS) {
      if (settled(got)) break
      const parts = await Promise.all(this.lines.map((line, i) => { const deep = { ...on, n, seed: x.at + 1 + 1000 * (sum[1].n ?? 0), from: i, step: this.lines.length }; return line.ask({ deep }, () => deepen(deep)) }))
      if (!this.live) return
      for (const part of parts) part.forEach((y, j) => { for (const k in y) sum[j][k] = (sum[j][k] ?? 0) + y[k] })
      got = settle(x.prior, sum[1])
      x.sim = { win: sum.map((y) => Math.round((100 * y.win) / y.n)), deal: sum.map((y) => Math.round((100 * y.deal) / y.n)), pts: sum.map((y) => Math.round(y.pts / y.n)), rank: sum.map((y) => Math.round((100 * y.rank) / y.n) / 100) }
    }
    this.busy = null
    x.got = got
    x.grade = gradeOf(got)
    this.have[keyOf(x)] = packed(x)
    this.tell?.(x)
  }
  // 重新选的时候挑了第三种：问一问它怎么样
  ask(x, act) {
    const at = { r: x.r, at: x.at, call: x.call }, line = new Line()
    return line.ask({ steps: { game: this.game, ask: at, act, rules: this.rules } }, () => import("./steps.js").then((m) => m.other(this.game, at, act, this.rules))).finally(() => line.close())
  }
  stop() { this.live = false; this.lines.forEach((l) => l.close()) }
}
