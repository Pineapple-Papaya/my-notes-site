// 二选一：两张牌各有好处，一边更快，一边听得更好。
import { drawnFrom, printOf, rowsOf, round, someHand, T, tableOf, textOf } from "./common.js"
import { tileOf } from "../rules/tiles.js"

export function make(r, level = 1) {
  const c = someHand(r, 14, { sets: 2, honors: 0.03, pair: 0.8 }), rows = rowsOf(c)
  if (rows[0].shanten !== 1) return null
  // 只拿「全场最快」和「全场听得最好」来比，免得两张都不是该打的
  const near = rows.filter((x) => x.shanten === 1), a = [...near].sort((x, y) => y.total - x.total || y.good - x.good)[0], b = [...near].sort((x, y) => y.good - x.good || y.total - x.total)[0]
  if (a.total - b.total < (level === 1 ? 4 : 2) || b.good - a.good < (level === 1 ? 6 : 3)) return null
  // 3 级：听得好的那边少得太多，反而该选快的
  const lose = a.total - b.total, win = b.good - a.good, slow = b.total < a.total * 0.55
  if (level === 3 ? !slow : slow) return null
  const { hand, drawn } = drawnFrom(c, r, [a.discard, b.discard]), pair = r.shuffle([tileOf(a.discard), tileOf(b.discard)]), pick = slow ? a : b
  return {
    form: "two", kind: "参考", level, scene: { round: round(r), seat: r.int(4), turn: 4 + r.int(6), hand, drawn }, pair, table: tableOf(near), print: printOf(textOf(c)) + [a.discard, b.discard].map((k) => k % 9).join(), ask: "两种打法，各有各的好处。",
    sum: slow ? `打${T(b.discard)}听得好，可是进张少了 ${lose} 张，太慢。平时打${T(a.discard)}。` : `打${T(a.discard)}只快 ${lose} 张，打${T(b.discard)}多出 ${win} 张通向好形。平时打${T(b.discard)}。`,
    flip: slow ? `如果手里有两张以上宝牌，慢一点换好形也值得，就打${T(b.discard)}。` : `如果已经第 12 巡以后，或者这副牌只想快点和，就打${T(a.discard)}。`, pick: tileOf(pick.discard),
  }
}
