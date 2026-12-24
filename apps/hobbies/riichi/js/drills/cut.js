// 何切：14 张选一张。1 级差得多，2 级差得少或更远，3 级最快和最好不是同一张，4 级加上看得见的牌。
import { gapOf, names, printOf, rowsOf, round, sixBlocks, someHand, drawnFrom, tableOf, T, textOf } from "./common.js"
import { kindOf, tileOf } from "../rules/tiles.js"
import { counts } from "../rules/scene.js"
import { doraOf } from "../rules/score.js"
import { discards } from "../rules/shape.js"
import { bestOf, rowsOf as readRows } from "../rules/rows.js"
import { foesOf, scan, see } from "./deal.js"

const STEP = ["听牌", "一向听", "两向听", "三向听"]
export function make(r, level = 1, rules) {
  if (level === 4) return inPlay(r, rules)
  const c = level === 1 && r.int(2) ? sixBlocks(r) : someHand(r, 14, { sets: level === 2 ? 1 + r.int(2) : 2, honors: 0.06 })
  if (!c) return null
  const rows = rowsOf(c), first = rows[0].shanten
  if (level === 3) return split(c, rows, r)
  const { best, gap, top, near } = gapOf(rows)
  if (best.length > 2 || near.length < 3 || top < 8) return null
  if (level === 1 ? first !== 1 || gap < 6 : !((first === 2 && gap >= 3) || (first === 1 && gap >= 3 && gap <= 5))) return null
  const { hand, drawn } = drawnFrom(c, r), second = near.find((x) => x.total < top)
  return {
    form: "discard", kind: "正解", scene: { round: round(r), seat: r.int(4), turn: 4 + r.int(7), hand, drawn }, ask: "打哪张，进张最多？", table: tableOf(near), print: printOf(textOf(c)), level,
    sum: `打${names(best.map((x) => x.discard), "或")}还是${STEP[first]}，进张 ${top} 张；第二好的${T(second.discard)}是 ${second.total} 张。`,
  }
}
// 3 级：两问，先选最快，再选听得最好
function split(c, rows, r) {
  if (rows[0].shanten !== 1) return null
  const fast = gapOf(rows), good = gapOf(rows, "good")
  if (fast.best.some((x) => good.best.includes(x)) || fast.gap < 3 || good.gap < 3 || good.top - fast.best[0].good < 5 || fast.best.length > 2 || good.best.length > 2) return null
  const { hand, drawn } = drawnFrom(c, r), f = fast.best[0], g = good.best[0]
  return {
    form: "both", kind: "正解", scene: { round: round(r), seat: r.int(4), turn: 5 + r.int(5), hand, drawn }, ask: "先选：打哪张，听牌最快？", table: tableOf(fast.near), print: printOf(textOf(c)), level: 3,
    sum: `打${names(fast.best.map((x) => x.discard), "或")}最快，${f.total} 张进张里有 ${f.good} 张通向好形；打${names(good.best.map((x) => x.discard), "或")}有 ${g.total} 张，${g.good === g.total ? "全都" : `其中 ${g.good} 张`}通向好形。`,
  }
}
// 4 级：真的坐在桌上。看得见的牌会改变答案；差不多快的时候留宝牌；吃碰以后别听一副没有役的牌
function inPlay(r, rules) {
  const want = r.pick(["seen", "seen", "dora", "yaku"])
  return scan(r, rules, { turn(g, { p: me }) {
    if (g.seats[me].riichi || foesOf(g, me).length || g.seats[me].river.length < 5) return
    const { raw, s } = see(g, me), rows = readRows(s, rules), near = rows.filter((x) => x.shanten === rows[0].shanten), best = bestOf(rows), [b] = best, base = { form: "discard", kind: "正解", level: 4, scene: raw, reason: want }
    if (!b || best.length > 2 || b.shanten > 2) return
    if (want === "yaku") {
      const dead = near.filter((x) => x.dead).sort((x, y) => y.total - x.total)[0]
      if (b.shanten || !dead || dead.total < b.total) return
      return { ...base, ask: "你已经鸣过牌。打哪张，听牌以后真的能和？", tag: "忘了役", sum: `打${T(dead.discard)}看着有 ${dead.total} 张，可是一张都没有役。打${names(best.map((x) => x.discard), "或")}才和得了，${b.total} 张。` }
    }
    if (b.shanten < 1 || s.melds?.[0]?.length) return
    if (want === "seen") {
      const { c, held, seen } = counts(s), blind = discards(c, 0, { held }), top = gapOf(blind).best, next = Math.max(...near.filter((x) => !best.includes(x)).map((x) => x.total))
      if (top.length > 2 || top.some((x) => best.some((y) => y.discard === x.discard)) || b.total - next < 2) return
      const was = top[0], now = near.find((x) => x.discard === was.discard), gone = now?.kinds.map((x) => [x.kind, seen[x.kind] - held[x.kind]]).filter(([, n]) => n > 1).sort((x, y) => y[1] - x[1]).slice(0, 2)
      if (!gone?.length || b.total - now.total < 3) return
      return { ...base, ask: "看一眼桌面。打哪张，进张最多？", sum: `光看手牌，打${T(was.discard)}最多。可是桌上已经有 ${gone.map(([k, n]) => `${n} 张${T(k)}`).join("、")}，它只剩 ${now.total} 张；打${names(best.map((x) => x.discard), "或")}有 ${b.total} 张。` }
    }
    // 宝牌：最快的那张正好是宝牌或红五，第二快的只差两张以内
    const dora = s.dora.map(doraOf), all = [...s.hand, ...(s.drawn ? [s.drawn] : [])], rich = (k) => dora.includes(k) || (all.some((t) => t[0] === "0" && kindOf(t) === k) && all.filter((t) => kindOf(t) === k).length === 1)
    const keep = near.filter((x) => !rich(x.discard)).sort((x, y) => y.total - x.total)[0]
    if (!best.every((x) => rich(x.discard)) || !keep || b.total - keep.total > 2 || all.filter((t) => rich(kindOf(t))).length > 2) return
    const fine = near.filter((x) => !rich(x.discard) && x.total === keep.total)
    return fine.length > 2 ? null : { ...base, kind: "参考", ask: "几种打法差不多快。打哪张？", right: fine.map((x) => tileOf(x.discard)), tag: "忘了宝牌", sum: `打${T(b.discard)}只多 ${b.total - keep.total} 张，可它是${dora.includes(b.discard) ? "宝牌" : "红五"}，留着多一番。打${names(fine.map((x) => x.discard), "或")}，速度几乎一样。`, flip: "如果留着它要少 8 张以上，就先求快，宝牌也打掉。" }
  } })
}
export const answerOf = (item, rows) => ({ total: gapOf(rows).best.map((x) => tileOf(x.discard)), good: gapOf(rows, "good").best.map((x) => tileOf(x.discard)) })
