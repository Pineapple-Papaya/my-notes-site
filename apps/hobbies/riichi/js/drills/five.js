// 五块牌：把 14 张圈成五块，剩下的就是多余的。
import { drawnFrom, gapOf, names, printOf, rowsOf, round, sixBlocks, someHand, tableOf, textOf } from "./common.js"
import { blocksOf } from "../rules/explain.js"

export function make(r, level = 1) {
  const c = level > 1 || r.int(2) ? sixBlocks(r) : someHand(r, 14, { sets: 2, honors: 0.05, pair: 1 })
  if (!c) return null
  const rows = rowsOf(c), { best, gap, near, top } = gapOf(rows), blocks = blocksOf(c), real = blocks.filter((b) => b.kind !== "lone"), lone = blocks.filter((b) => b.kind === "lone")
  if (rows[0].shanten > 2 || rows[0].shanten < 1 || near.length < 3 || top < 8) return null
  if (level === 1 ? real.length !== 5 || lone.length < 1 || gap < 6 : real.length !== 6 || lone.length || gap < (level === 2 ? 4 : 3)) return null
  // 多余的那一块要正好装得下最该打的牌
  const extra = level === 1 ? lone : real.filter((b) => b.tiles.some((t) => best.some((x) => t === "" + ((x.discard % 9) + 1) + "mpsz"[Math.floor(x.discard / 9)])))
  if (!extra.length || (level > 1 && extra.length !== 1)) return null
  const { hand, drawn } = drawnFrom(c, r)
  return {
    form: "blocks", kind: "正解", scene: { round: round(r), seat: r.int(4), turn: 3 + r.int(6), hand, drawn }, ask: "圈出五块。圈不进去的，就是多余的。", table: tableOf(near), print: printOf(textOf(c)), level,
    sum: `五块以外，最该打的是${names(best.map((x) => x.discard), "或")}，打掉以后进张 ${top} 张。`,
  }
}
