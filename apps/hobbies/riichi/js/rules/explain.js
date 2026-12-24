// 讲解用的拆法：听的牌补在哪里，手牌分成哪几块。只算，不画。
import { arrange, isPairs, splits, waits } from "./shape.js"
import { tileOf } from "./tiles.js"

// 和的时候每组牌怎么分：[["234p","面子"], …]
export function shapeOf(c, melds, win) {
  const d = c.slice()
  d[win]++
  const [best] = splits(d).sort((a, b) => b.sets.filter((s) => s[0] !== s[1]).length - a.sets.filter((s) => s[0] !== s[1]).length)
  if (best) return [...best.sets.map((s) => s.map(tileOf)), [tileOf(best.pair), tileOf(best.pair)]]
  // 七对子分成七组；国士无双十四张放在一起
  const all = d.flatMap((n, k) => Array(n).fill(tileOf(k)))
  return isPairs(d) ? all.filter((_, i) => i % 2 === 0).map((t) => [t, t]) : [all]
}
// 听的每张牌各补在哪里
export function waitShapes(c, melds = 0) {
  return waits(c, melds).map((k) => ({ kind: k, groups: shapeOf(c, melds, k) }))
}
// 把手牌分成几块，讲「五块」时用。返回 table.group 能画的样子
export function blocksOf(c, melds = 0) {
  const a = arrange(c, melds), name = (p) => (p[0] === p[1] ? "对子" : p[1] - p[0] === 2 ? "坎张" : p[0] % 9 === 0 || p[1] % 9 === 8 ? "边张" : "两面")
  return [
    ...a.sets.map((s) => ({ tiles: s.map(tileOf), label: "面子", at: s[0], kind: "set" })),
    ...a.parts.map((s) => ({ tiles: s.map(tileOf), label: name(s), at: s[0], kind: "part" })),
    ...(a.pair === null ? [] : [{ tiles: [tileOf(a.pair), tileOf(a.pair)], label: "雀头", at: a.pair, kind: "pair" }]),
    ...a.rest.map((k) => ({ tiles: [tileOf(k)], label: "孤张", at: k, kind: "lone" })),
  ].sort((x, y) => x.at - y.at)
}
