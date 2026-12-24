// 从牌河和副露猜方向。bucketOf 只看得见的部分；trendOf 看真正的手牌，用来核对和统计。
import { rawShanten } from "./shape.js"
import { countOf, kindOf } from "./tiles.js"

export const TRENDS = ["普通手", "染手", "对对和", "七对子"]
export const SIGNS = {
  flush2: "两组以上副露都是同一门花色或字牌，那门花色他又几乎没打",
  flush1: "鸣了一组，另有一门花色几乎没打出来",
  flush0: "没有副露，可是有一门花色一张都没打",
  pons: "两组以上副露全是碰，花色不一样",
  mixed: "吃了牌，花色也不一样",
}
const suitOf = (k) => (k < 27 ? Math.floor(k / 9) : 3)
export function bucketOf(river, melds) {
  const open = melds.filter((m) => m.type !== "ankan"), kinds = open.flatMap((m) => m.tiles.map(kindOf)), suits = [...new Set(kinds.map(suitOf).filter((s) => s < 3))], out = [0, 0, 0]
  for (const t of river) if (suitOf(kindOf(t)) < 3) out[suitOf(kindOf(t))]++
  const few = Math.min(...out), which = out.indexOf(few)
  if (open.length >= 2) return suits.length <= 1 && out[suits[0] ?? which] <= 1 ? "flush2" : open.every((m) => m.type !== "chi") ? "pons" : "mixed"
  if (open.length === 1) return suits.length <= 1 && few === 0 && (!suits.length || suits[0] === which) ? "flush1" : "plain"
  return few === 0 && river.length > 8 ? "flush0" : "plain"
}
export function trendOf(hand, melds) {
  const all = [...hand, ...melds.flatMap((m) => m.tiles)], n = [0, 0, 0, 0], c = countOf(hand), open = melds.filter((m) => m.type !== "ankan")
  for (const t of all) n[suitOf(kindOf(t))]++
  if (Math.max(n[0], n[1], n[2]) + n[3] >= all.length - 2) return "染手"
  const pairs = c.filter((x) => x > 1).length, trips = c.filter((x) => x > 2).length
  if (!melds.length && pairs >= 5 && 6 - pairs <= rawShanten(c.slice(), 0)) return "七对子"
  // 只用刻子和对子来凑，离听牌不比平常的凑法远，就算在做对对和
  const sets = melds.length + trips, twos = pairs - trips, steps = 8 - 2 * sets - Math.min(4 - sets, Math.max(0, twos - 1)) - (twos ? 1 : 0)
  if (open.every((m) => m.type !== "chi") && sets >= 2 && steps <= rawShanten(c.slice(), melds.length)) return "对对和"
  return "普通手"
}
