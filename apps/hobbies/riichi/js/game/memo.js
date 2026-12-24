// 手记的一局：在别处打的牌，照着自己的记忆一张一张记下来。别人的手牌和牌山都不知道，
// 只有自己的手牌、摸到的牌和桌上看得见的。走到自己做决定的那一刻，看得见的和真的坐在桌上一样多。
// 一局的记录：{ setup, hand: 起手 13 张, dora: 指示牌, log: [一条一条的动作], done }
// log 的写法和 engine.js 一样，多三种：t 我摸到的牌　? 这一家打的没记　i 杠完翻开的指示牌
import { kindOf, tileOf } from "../rules/tiles.js"
import { decode, encode, Round } from "./engine.js"

const none = (p, kind) => ({ p, kind, discard: [], riichi: [], ankan: [], add: [], tsumo: null, nine: false, ron: null, pon: [], chi: [], kan: false, why: {} })
const isClaim = (c) => c !== undefined && "cpmw".includes(c[1]), blank = (n) => new Array(n).fill(null)
export const read = (c) => (c[1] === "t" ? { p: +c[0], type: "take", t: c.slice(2) } : c[1] === "?" ? { p: +c[0], type: "skip" } : c[1] === "i" ? { p: +c[0], type: "dora", t: c.slice(2) } : decode(c))
export const write = (p, a) => (a.type === "take" ? `${p}t${a.t}` : a.type === "skip" ? `${p}?` : a.type === "dora" ? `${p}i${a.t}` : encode(p, a))
// 一种牌的四张；有赤五的，把赤五也算上
const four = (t) => { const n = tileOf(kindOf(t)); return n[0] === "5" && n[1] !== "z" ? [`0${n[1]}`, n, n, n] : [n, n, n, n] }

class Memo extends Round {
  // 建好的时候就会先摸一张，所以自己是谁、后面记了什么，都放在 setup 里带进来
  constructor(r, rules, me) { super({ ...r.setup, me, log: r.log }, rules, { hands: [0, 1, 2, 3].map((p) => (p === me ? r.hand.slice() : [])), live: blank(70), rinshan: blank(4), dora: [r.dora, ...blank(4)], ura: blank(5) }) }
  get me() { return this.setup.me }
  get ahead() { return this.setup.log[this.at ?? 0] } // 记录里接下来的那一条
  get dora() { return super.dora.filter(Boolean) }
  get needDora() { return super.dora.includes(null) } // 杠完翻开了一张，还没记是什么
  draw(p, rinshan = false) {
    super.draw(p, rinshan)
    if (p === this.me) this.wants = [none(p, "need")] // 摸到什么，要等记录来说
  }
  take(t) { this.seats[this.me].drawn = t; this.wants = [this.turnOptions(this.me)] }
  turnOptions(p) { return p === this.me ? super.turnOptions(p) : none(p, "turn") }
  claimOptions(p, t, from, how) { return p === this.me ? super.claimOptions(p, t, from, how) : { ...none(p, "claim"), t, from, how } }
  waitsOf(p) { return p === this.me ? super.waitsOf(p) : [] }
  context(p, more) { return { ...super.context(p, more), ura: [] } } // 里宝牌不知道
  // 有人打出一张：我要得起就问我；别人鸣没鸣，看记录
  offer(from, t, how, declare = false) {
    this.pending = { from, t, how, declare }
    this.all = [1, 2, 3].map((i) => this.claimOptions((from + i) % 4, t, from, how))
    const next = this.ahead, other = isClaim(next) ? +next[0] : this.me
    this.wants = this.all.filter((o) => o.ron || o.pon.length || o.chi.length || o.kan || (o.p === other && o.p !== this.me))
    if (!this.wants.length) this.settleClaims({})
  }
  settleClaims(answers) {
    // 别人荣和：手牌和点数都不知道，记到这里为止
    const won = [0, 1, 2, 3].filter((p) => answers[p]?.type === "ron")
    if (won.length && !won.includes(this.me)) return this.stopHere(won, this.pending.from)
    super.settleClaims(answers)
  }
  act(p, a, o) {
    if (p === this.me) return super.act(p, a, o)
    const s = this.seats[p]
    if (a.type === "tsumo") return this.stopHere([p], null)
    if (a.type === "nine") return this.stop("九种九牌", [p])
    if (a.type === "skip") {
      // 打了什么没记：有没有人要也不知道，直接轮到下一家
      this.actions.push(`${p}?`), (s.ippatsu = false), (s.drawn = null)
      while (this.flips) this.flip()
      return this.left ? this.draw((p + 1) % 4) : this.exhaust()
    }
    if (a.type === "ankan" || a.type === "add") {
      s.hand = a.type === "ankan" ? four(a.t) : [a.t]
      return super.act(p, a, { ...o, [a.type]: [kindOf(a.t)] })
    }
    s.drawn = a.t
    s.hand = []
    super.act(p, { ...a, drawn: true }, { ...o, discard: [a.t], riichi: [kindOf(a.t)] })
    s.river.find((x) => x.drop).drop = false // 手切还是摸切没有记，一律不标
  }
  call(p, a, from, t) {
    if (p === this.me) return super.call(p, a, from, t)
    const s = this.seats[p], use = a.type === "kan" ? four(t) : a.use
    if (a.type === "kan") use.splice(Math.max(0, use.indexOf(t)), 1)
    s.hand = use.slice()
    this.wants = [{ ...none(p, "claim"), pon: [use], chi: [use], kan: true }]
    super.call(p, a, from, t)
    s.hand = []
  }
  tenpai(p) { return p === this.me && super.tenpai(p) }
  exhaust() { this.end({ type: "draw", reason: "荒牌流局", delta: [0, 0, 0, 0], stay: false, sticks: this.sticks, memo: true }) }
  stopHere(who, from) { this.end({ type: "win", wins: who.map((p) => ({ p, from })), delta: [0, 0, 0, 0], stay: false, sticks: this.sticks, memo: true }) }
}

// 照着记录往下走。轮到我做决定时叫一声 visit；at 是走到第几条之前停下，call 的意思和 engine.js 的 replay 一样
function drive(r, rules, me, { visit, at: upto = r.log.length, call = false } = {}) {
  const { log } = r, g = new Memo(r, rules, me), stop = upto < log.length
  let i = 0
  // 杠完翻开的指示牌写在后面，先摆好，再走这一步
  const go = (f) => { for (let j = 0; log[i]?.[1] === "i"; j++) g.deck.dora[g.deck.dora.indexOf(null, g.shown)] = read(log[i++]).t; g.at = i; f() }
  while (!g.over) {
    const [w] = g.wants, own = g.wants.find((x) => x.p === me)
    if (w.kind === "claim") {
      const from = i, map = {}
      while (i < upto && isClaim(log[i])) { const a = read(log[i++]); map[a.p] = a; if (a.type !== "ron") break }
      // 后面还没有记录：不知道我要不要，就停在这里
      if (from === i && i >= upto && (stop ? call || isClaim(log[i]) : call || !r.done)) break
      if (own) visit?.(g, from, own, map[me] ?? { type: "pass" })
      go(() => g.reply(map))
      continue
    }
    if (i >= upto || (w.kind === "need") !== (log[i][1] === "t")) break
    const a = read(log[i])
    if (own && w.kind === "turn") visit?.(g, i, own, a)
    i++
    go(() => (w.kind === "need" ? g.take(a.t) : g.reply({ [w.p]: a })))
  }
  g.at = i
  return g
}
export const walkMemo = (r, rules, me, visit) => drive(r, rules, me, { visit })
export const openMemo = (r, rules, me, at, call) => drive(r, rules, me, { at, call })
