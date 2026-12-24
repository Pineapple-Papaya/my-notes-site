// 14 张里每一种打法：几向听、几张进张。吃碰以后听牌却没有役的，标上 dead。界面、出题和测试都用它。
import { counts } from "./scene.js"
import { discards } from "./shape.js"
import { kindOf } from "./tiles.js"
import { deadEnd, outcomes } from "./value.js"

export function rowsOf(s, rules) {
  const { c, n, held, seen } = counts(s), rows = discards(c, n, { held, seen, good: true }), melds = s.melds?.[0] ?? []
  if (melds.some((m) => m.type !== "ankan")) for (const r of rows) if (r.shanten === 0) {
    const tiles = [...s.hand, ...(s.drawn ? [s.drawn] : [])]
    tiles.splice(tiles.findIndex((t) => kindOf(t) === r.discard), 1)
    r.dead = deadEnd(outcomes({ tiles, melds }, { seat: s.seat ?? 1, round: s.wind ?? 0, dora: s.dora ?? [] }, rules, seen))
  }
  return rows
}
export const bestOf = (rows, goal) => {
  const near = rows.filter((r) => r.shanten === rows[0].shanten && !r.dead), key = goal === "good" ? "good" : "total", top = Math.max(...near.map((r) => r[key] ?? 0))
  return near.filter((r) => (r[key] ?? 0) === top)
}
