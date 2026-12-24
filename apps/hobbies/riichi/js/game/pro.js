// 进阶的电脑：手牌怎么打又快又值钱、该不该鸣，交给 @kobalab/majiang-ai（MIT 许可）去算；
// 它不管的四件事在这里补：点差、防副露和染手的人、听牌以后要不要默听、快流局时争一个听牌。
// 和另外两档一样，只拿得到 view.js 给的那一份，看不见别人的手牌和牌山。
import { dangers, noUse, readBoard, threats } from "./bot.js"
import { askCall, askKan, back, meldText, readDiscard, sit, Util } from "./seat.js"
import { stakes } from "./stakes.js"
import { kindOf } from "../rules/tiles.js"
import { outcomes } from "../rules/value.js"

// 分量是从一千七百多个局面里试出来的：每个局面把看不见的牌重洗一百多次，看哪种打法最后的名次好
export const KNOBS = { push: [3.5, 1.2, 0.8], ready: 800, wide: 1.3, narrow: 1.15, far: 1200, last: 150 }

export const decide = (v, opts) => ponder(v, opts).act
// 连理由一起交出来：act 该怎么做；轮到打牌时，rows 是每种打法的得失，best 是值得往前走的那一张，没有就是在弃和；
// 要不要鸣、要不要杠时，ways 是比过的每一条路。deep 为真时，把每种打法的指望再拆成「多快」和「多大」
export function ponder(v, { rules, length = "east", deep = false }) {
  const o = v.want, win = o.ron ?? o.tsumo
  if (win && !noUse(v, win, rules, length, o.ron ? o.from : null)) return { act: { type: o.ron ? "ron" : "tsumo" } }
  if (o.kind === "claim" && (o.how !== "discard" || !(o.pon.length || o.chi.length || o.kan))) return { act: { type: "pass" } }
  const cut = { type: "discard", t: v.drawn, drawn: true, riichi: false }
  if (v.riichi[0] && !o.ankan?.length) return { act: cut }
  const p = sit(v, rules), T = stakes(v, rules, length), points = p.get_defen.bind(p)
  p.get_defen = (...x) => T.gain(points(...x)) // 它只会比点数，这里先按点差折算
  const ways = deep ? [] : null
  if (o.kind === "claim") return { act: askCall(p, v, ways) ?? lastCall(p, v) ?? { type: "pass" }, ways, T }
  if (o.nine && Util.xiangting(p.shoupai) > 3) return { act: { type: "nine" }, T }
  const kan = askKan(p, v, ways)
  if (kan || v.riichi[0]) return { act: kan ?? cut, ways, T }
  const out = weigh(p, v, rules, T)
  if (deep) halves(p, out.rows.filter((r) => r.near && r.s < 3), points, T)
  return { ...out, ways, T }
}
// 把指望拆开：speed 是多快能和（只能拿来互相比，不是机会），points 是和了大约多少点（含立直，不算一发和里宝牌）
function halves(p, rows, points, T) {
  const unseen = p._suanpai.get_paishu(), run = (f) => { p._eval_cache = {}; p.get_defen = (...x) => { const n = points(...x); return n ? T.gain(n) + f(n) : 0 }; return rows.map((r) => p.eval_shoupai(r.after, unseen)) }
  const base = run(() => 0), fast = run(() => 1e-3), rich = run((n) => n * 1e-6)
  rows.forEach((r, i) => { r.speed = (fast[i] - base[i]) * 1e3; r.points = r.speed > 1e-9 ? ((rich[i] - base[i]) * 1e6) / r.speed : 0 })
}
const risk = (v, b) => { const list = threats(v, b, true); return { list, heat: list.reduce((n, x) => n + x.ready * x.loss, 0), cost: dangers(v, b, list, true).cost } }

// 打哪张：和牌的指望减去会输多少。还不如打最安全的一张时，就弃和
function weigh(p, v, rules, T) {
  const hand = p.shoupai, n = Util.xiangting(hand), b = readBoard(v), { list: threats, heat, cost } = risk(v, b), K = KNOBS
  const unseen = p._suanpai.get_paishu(), value = p._suanpai.make_paijia(hand), left = (s) => Util.tingpai(s).reduce((m, x) => m + p._suanpai._paishu[x[0]][x[1]], 0)
  const rows = p.get_dapai(hand).reverse().sort((x, y) => value(x) - value(y)).map((text) => {
    const after = hand.clone().dapai(text), s = Util.xiangting(after)
    return { text, after, s, kind: kindOf(back(text)), near: s === n && !(n > 2 && p.xiangting(after) > n), ev: 0 }
  })
  let top = 0, wide = 0, best = null
  for (const r of rows) if (r.near && (r.ev = p.eval_shoupai(r.after, unseen)) > top) (top = r.ev), (wide = left(r.after))
  // 听牌或一向听时，退一步也许更好
  if (n < 2) for (const r of rows) if (!r.near && r.s === n + 1 && left(r.after) >= wide * 6) (r.ev = p.eval_backtrack(r.after, unseen, r.text[0] + (+r.text[1] || 5), top * 2)), (r.near = r.ev > top)
  if (n > 2) { if (heat <= K.far) for (const r of rows) if (r.near && (!best || r.ev > best.ev + 1e-7)) best = r } // 离得太远：有人威胁就弃和
  else {
    // 流局时听着牌能收钱，越到后面越要紧
    const draw = K.ready * 0.88 ** b.turns, ready = (r) => (r.s === 0 ? 1 : r.s === 1 && b.turns < 8 ? 1 - (1 - Math.min(0.7, (1.5 * left(r.after)) / b.unseen)) ** Math.max(0, b.turns - 1) : 0)
    for (const r of rows) if (r.near) {
      r.push = r.ev * K.push[Math.max(0, r.s)] + draw * ready(r) - cost[r.kind] * T.fear
      if (!best || r.push > best.push + 1e-7) best = r
    }
    if (heat && best?.push < -Math.min(...rows.map((r) => cost[r.kind])) * T.fear) best = null
  }
  // 弃和：先看危险，一样安全就先打能连打两张的，再顾牌形
  if (!best) {
    const level = (r) => Math.round(cost[r.kind] / 12), [safe] = [...rows].sort((x, y) => level(x) - level(y) || b.c[y.kind] - b.c[x.kind] || x.s - y.s || y.ev - x.ev)
    return { act: { ...readDiscard(safe.text, v), riichi: false }, rows, best, threats, heat, cost, fear: T.fear }
  }
  const a = readDiscard(best.text, v), ready = best.s === 0 && v.want.riichi.includes(best.kind), wait = ready ? quiet(v, b, a.t, rules, T) : null, riichi = ready && b.turns > 2 && !wait.better
  return { act: { ...a, riichi }, rows, best, threats, heat, cost, fear: T.fear, wait }
}
// 听牌了，默听是不是更好
function quiet(v, b, t, rules, T) {
  const tiles = [...v.hand, v.drawn]
  tiles.splice(tiles.indexOf(t), 1)
  const list = outcomes({ tiles, melds: v.melds[0] }, { seat: v.seat, round: v.wind, dora: v.dora }, rules, b.seen), n = list.reduce((s, x) => s + x.left, 0), times = b.dealer ? 6 : 4
  const mean = (f) => list.reduce((s, x) => s + x.left * f(x), 0)
  const dama = mean((x) => (x.ron.ok ? T.gain(x.ron.pay.base * times) : 0)) * (n > 4 ? KNOBS.wide : KNOBS.narrow), loud = mean((x) => (x.riichi?.ok ? T.gain(x.riichi.pay.base * times * 1.15) : 0))
  return { better: dama >= loud * 0.999, dama, loud, n } // 一样大的时候（已经封顶）不必再押 1000 点
}
// 最后四巡：鸣一口就能听牌，打出去的牌又不危险，没有役也鸣
function lastCall(p, v) {
  if (v.left > 16 || Util.xiangting(p.shoupai) !== 1) return null
  const { t, from, pon, chi } = v.want, { cost } = risk(v, readBoard(v))
  let best = null
  for (const [type, list] of [["pon", pon], ["chi", chi]]) for (const use of list) {
    const after = p.shoupai.clone().fulou(meldText({ type, tiles: [t, ...use], from }))
    if (Util.xiangting(after) !== 0) continue
    for (const x of p.get_dapai(after)) {
      const now = cost[kindOf(back(x))]
      if (now < KNOBS.last && (!best || now < best.now) && Util.xiangting(after.clone().dapai(x)) === 0) best = { now, type, use }
    }
  }
  return best && { type: best.type, use: best.use }
}
