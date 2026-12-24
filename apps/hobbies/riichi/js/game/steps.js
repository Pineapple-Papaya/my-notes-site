// 从头走一遍：自己的每一个决定，和进阶电脑的选择比一比，差多少、为什么差。
// 只看当时看得见的（view.js 给的那一份），不看后来的结果。在后台算，页面不会卡。
import { dangerAll, openScene, riichiOf } from "../rules/scene.js"
import { kindOf } from "../rules/tiles.js"
import { sameAct } from "./grade.js"
import { openMemo, walkMemo } from "./memo.js"
import { ponder } from "./pro.js"
import { back } from "./seat.js"
import { sceneOf, turnOf } from "./scene.js"
import { openAt, walk } from "./study.js"
import { viewOf } from "./view.js"
import { explain } from "./why.js"

// 有没有得选：立直以后只能摸什么打什么，能和、能杠的时候才算
const free = (v) => v.want.kind === "claim" || !v.riichi[0] || v.want.tsumo || v.want.ankan.length > 0
export const rowOf = (rows, t) => rows?.find((r) => back(r.text) === t) ?? rows?.find((r) => r.kind === kindOf(t))

// 一个决定：a 是我做的，best 是进阶电脑的选择。kind 说的是差在哪一类上
export function compare(v, a, { rules, length }) {
  const th = ponder(v, { rules, length, deep: true }), b = th.act, o = v.want, has = (...types) => types.includes(a.type) || types.includes(b.type)
  const kind = has("ron", "tsumo") ? "win" : o.kind === "claim" ? "call" : has("nine") ? "nine" : has("ankan", "add") ? "kan" : sameAct({ ...a, riichi: false }, { ...b, riichi: false }) ? "riichi" : "cut"
  const same = sameAct(a, b)
  return { th, best: b, same, kind: same && kind === "riichi" ? "cut" : kind }
}

// ---------- 差多少 ----------
// 还没核对以前先估一个：这一类差别平均亏多少点（按名次折算）、有多拿不准。
// 数字来自三千个局面，每个都把看不见的牌重洗 64 次打到底（怎么数的见 tools/check-steps.mjs）
export function guess(v, a, { th, best: b, kind }) {
  const g = (mean, sd) => ({ mean: Math.round(mean), sd: Math.round(sd) })
  if (kind === "nine") return null // 九种九牌：两种都说得通，不评
  if (kind === "win") return g(500, 1500)
  if (kind === "kan") return g(150, 400)
  if (kind === "riichi") return !b.riichi ? g(40, 600) : v.riichi.slice(1).some(Boolean) ? g(0, 500) : g(380, 500)
  if (kind === "call") {
    if (a.type !== "pass" && b.type !== "pass") return g(100, 250)
    if (b.type === "pass") return v.melds[0].some((m) => m.type !== "ankan") ? g(60, 200) : v.riichi.slice(1).some(Boolean) ? g(170, 270) : g(600, 650)
    const ev = (x) => th.ways?.find((w) => (x.type === "pass" ? !w.act : w.act && sameAct(w.act, x)))?.ev ?? null, more = ev(b) !== null && ev(a) !== null ? ev(b) - ev(a) : null
    return more === null ? g(230, 300) : more < 50 ? g(0, 200) : g(Math.min(1300, 150 + 2 * more), 450)
  }
  const m = rowOf(th.rows, a.t), w = rowOf(th.rows, b.t), n = Math.min(...th.rows.map((r) => r.s)), cost = (r) => th.cost[r.kind] * th.fear
  if (!th.best) { const d = cost(m) - cost(w); return d < 200 ? g(0, 150) : g(0.65 * d, 100 + 0.5 * d) }
  if (w.s > n) return n ? g(175, 270) : g(600, 600)
  if (n > 2) return !m.near ? g(135, 345) : 1 - m.ev / w.ev < 0.2 ? g(30, 60) : g(155, 200)
  const d = w.push - (m.near ? m.push : -cost(m))
  if (m.near) return d < 20 ? g(15, 60) : g(130 + 0.6 * d, Math.min(600, 250 + 0.4 * d))
  return g(120 + 0.7 * d, 300 + 0.25 * d)
}
// 一局里自己的每一个决定
export function decisions(r, rules, me, visit) {
  return (r.log ? walkMemo : walk)(r, rules, me, (g, at, o, a) => {
    if (at < (r.from ?? 0)) return
    const v = viewOf(g, me)
    if (free(v)) visit({ g, v, at, a, call: o.kind === "claim", turn: turnOf(g, me) })
  })
}
// 一步：我做了什么、该做什么、为什么、先估一个差多少。points 是两种打法和了各有多大，risk 是两张牌各有多险
function stepOf(g, v, a, { me, rules, length, call }) {
  const x = compare(v, a, { rules, length }), raw = sceneOf(g, me, { just: call }), why = explain({ raw, v, a, x, rules, length }), pair = (f) => (x.kind === "cut" && !x.same ? [a, x.best].map((y) => f(y.t) ?? null) : null)
  const s = openScene(raw), foes = riichiOf(s), all = x.kind === "cut" && foes.length ? dangerAll(s, foes) : null
  return { a, b: x.best, kind: x.kind, same: x.same, why, prior: x.same ? null : guess(v, a, x), points: x.th.rows ? pair((t) => { const r = rowOf(x.th.rows, t); return r?.points ? Math.round(r.points / 100) * 100 : null }) : null, risk: all && pair((t) => all[kindOf(t)].rate) }
}
// 一局从头到尾。why.dull 的（放过一张本来就用不上的牌）不占地方
export function stepsOf(game, i, rules) {
  const out = [], { me, length } = game
  decisions(game.rounds[i], rules, me, ({ g, v, at, a, call, turn }) => {
    const x = stepOf(g, v, a, { me, rules, length, call })
    if (!x.why.dull) out.push({ r: i, at, call, turn, ...x })
  })
  return out
}
// 重新选的时候挑了别的：那一种又怎么样
export function other(game, { r, at, call }, a, rules) {
  const rec = game.rounds[r], { me, length } = game, g = rec.log ? openMemo(rec, rules, me, at, call) : openAt(rec, rules, at, call)
  return stepOf(g, viewOf(g, me), a, { me, rules, length, call })
}
