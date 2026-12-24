// 记一局的规矩：记到哪里了、现在该记什么、哪些牌还点得动、刚打出的那张谁能要。不碰界面。
// 记录的写法见 memo.js。别人的手牌不知道，所以别人只要牌还够就都算能鸣。
import { kindOf, tileOf } from "../rules/tiles.js"
import { fullSet } from "./engine.js"
import { openMemo, read, write } from "./memo.js"
import { unseen } from "./what-if.js"

export const blank = (setup) => ({ setup, hand: [], dora: null, log: [], done: false })
const minus = (pool, tiles) => { const left = pool.slice(); for (const t of tiles) { const i = left.indexOf(t); if (i >= 0) left.splice(i, 1) } return left }

// ask：hand 起手 dora 指示牌 flip 杠完新翻的指示牌 draw 我摸到什么 cut 我打什么 foe 别人打什么 end 这一局完了
export function stage(rec, rules, me) {
  if (rec.hand.length < 13) return { ask: "hand", pool: minus(fullSet(rules), rec.hand) }
  if (!rec.dora) return { ask: "dora", pool: minus(fullSet(rules), rec.hand) }
  const g = openMemo({ ...rec, done: true }, rules, me, rec.log.length), pool = unseen(g, me)
  if (g.needDora) return { ask: "flip", g, pool }
  if (g.over || rec.done) return { ask: "end", g, pool, claims: [] }
  const [w] = g.wants, claims = claimsOn(rec, rules, me, pool)
  if (w.kind === "need") return { ask: "draw", g, pool, claims, who: 0 }
  return w.p === me ? { ask: "cut", g, pool, claims, who: 0, o: w } : { ask: "foe", g, pool, claims, who: (w.p - me + 4) % 4, p: w.p }
}
// 刚打出来的那张，谁能怎么要：[{ p, who, list: [{ type, use }] }]
function claimsOn(rec, rules, me, pool) {
  const last = rec.log.findLast((c) => c[1] !== "i"), a = last && read(last)
  if (!a || !(a.type === "discard" || a.type === "add")) return []
  const k = kindOf(a.t), has = (tiles) => minus(pool, tiles).length === pool.length - tiles.length, red = (n) => (n < 27 && n % 9 === 4 && rules.red ? [tileOf(n), `0${tileOf(n)[1]}`] : [tileOf(n)])
  return [1, 2, 3].map((i) => (a.p + i) % 4).map((p) => {
    if (p === me) {
      const g = openMemo({ ...rec, done: false }, rules, me, rec.log.length), o = g.wants.find((x) => x.p === me && x.kind === "claim")
      return { p, who: 0, list: o ? [...o.pon.map((use) => ({ type: "pon", use })), ...o.chi.map((use) => ({ type: "chi", use })), ...(o.kan ? [{ type: "kan" }] : []), ...(o.ron ? [{ type: "ron" }] : [])] : [] }
    }
    const list = []
    if (a.type === "discard" && g4(rec, me, p) < 4) {
      const same = red(k)
      for (const use of [[same[0], same[0]], ...(same[1] ? [[same[1], same[0]]] : [])]) if (has(use)) list.push({ type: "pon", use })
      if ((a.p + 1) % 4 === p && k < 27) for (const [x, y] of [[-2, -1], [-1, 1], [1, 2]]) {
        if (Math.min(k + x, k + y) < k - (k % 9) || Math.max(k + x, k + y) > k - (k % 9) + 8) continue
        for (const u of red(k + x)) for (const v of red(k + y)) if (has([u, v])) list.push({ type: "chi", use: [u, v] })
      }
      if (pool.filter((t) => kindOf(t) === k).length === 3) list.push({ type: "kan" })
    }
    list.push({ type: "ron" })
    return { p, who: (p - me + 4) % 4, list }
  }).filter((x) => x.list.length)
}
// 这一家已经有几组副露
const g4 = (rec, me, p) => rec.log.filter((c) => +c[0] === p && "cpmk".includes(c[1])).length

// 点了一张牌：放到该放的地方。立直以后自己摸什么打什么，不用再点
export function put(rec, t, rules, me, { riichi = false, kan = null } = {}) {
  const out = { ...rec, hand: rec.hand.slice(), log: rec.log.slice() }, s = stage(rec, rules, me)
  if (s.ask === "hand") out.hand.push(t)
  else if (s.ask === "dora") out.dora = t
  else if (s.ask === "flip") out.log.push(write(0, { type: "dora", t }))
  else if (s.ask === "draw") {
    out.log.push(write(me, { type: "take", t }))
    const next = stage(out, rules, me)
    if (next.ask === "cut" && next.g.seats[me].riichi && !next.o.tsumo && !next.o.ankan.length) out.log.push(write(me, { type: "discard", t, drawn: true, riichi: false }))
  } else if (s.ask === "cut") out.log.push(write(me, kan ? { type: kan, t } : { type: "discard", t, drawn: t === s.g.seats[me].drawn, riichi }))
  else if (s.ask === "foe") out.log.push(write(s.p, kan ? { type: kan, t } : { type: "discard", t, drawn: false, riichi }))
  return finish(out, rules, me)
}
// 不是点牌的动作：跳过、自摸、九种九牌，或者有人要了刚打出的那张
export const act = (rec, p, a, rules, me) => finish({ ...rec, log: [...rec.log, write(p, a)] }, rules, me)
const finish = (rec, rules, me) => (rec.hand.length === 13 && rec.dora && stage(rec, rules, me).ask === "end" ? { ...rec, done: true } : rec)

// 下一局先猜一个：换庄，点数照旧，记的人再改
export function guessNext(setup) {
  const kyoku = (setup.kyoku + 1) % 4, wind = setup.wind + (kyoku ? 0 : 1)
  return { ...setup, kyoku, wind: Math.min(2, wind), honba: 0, sticks: 0, scores: setup.scores.slice() }
}
