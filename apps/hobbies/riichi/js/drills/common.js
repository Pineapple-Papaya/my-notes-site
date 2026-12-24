// 出题用的公共零件。不碰界面：浏览器里随机出题、工具里成批出题、测试里核对，用的是同一份。
import { discards } from "../rules/shape.js"
import { countOf, kindOf, parse, tileOf } from "../rules/tiles.js"

export const textOf = (c) => [0, 1, 2, 3].map((s) => { let d = ""; for (let i = 0; i < (s === 3 ? 7 : 9); i++) d += String(i + 1).repeat(c[s * 9 + i]); return d && d + "mpsz"[s] }).join("")
// 只换花色的算同一题：三门花色排个序，当作这副牌的指纹
export const printOf = (hand) => { const c = countOf(typeof hand === "string" ? parse(hand) : hand), suit = (s) => c.slice(s * 9, s * 9 + 9).join(""); return [suit(0), suit(1), suit(2)].sort().join("|") + "|" + c.slice(27).join("") }
export const LEFT = (n) => new Array(34).fill(n)

// 随机拼一副「像样」的手牌：先放几组面子，再从附近补牌
export function someHand(r, n, { sets = 2, honors = 0.08, pair = 0.5 } = {}) {
  const c = LEFT(0)
  let size = 0
  const put = (ks) => { const d = c.slice(); for (const k of ks) d[k]++; if (d.some((x) => x > 4)) return; ks.forEach((k) => c[k]++); size += ks.length }
  while (size < sets * 3) { const s = r.int(3) * 9, a = r.int(7); put(r.int(6) ? [s + a, s + a + 1, s + a + 2] : [s + a, s + a, s + a]) }
  if (n - size > 1 && r.next() < pair) { const k = r.next() < honors ? 27 + r.int(7) : r.int(27); put([k, k]) }
  while (size < n) {
    // 一半的牌挑在已有的牌旁边，凑出来的手牌才像真的
    let k = r.next() < honors ? 27 + r.int(7) : r.int(27)
    if (r.int(2)) { const near = c.flatMap((x, i) => (x && i < 27 ? [i] : [])), b = r.pick(near) + r.int(5) - 2; if (b >= 0 && b < 27 && Math.floor(b / 9) === Math.floor(near.find((x) => Math.abs(x - b) < 3) / 9)) k = b }
    if (c[k] < 3) put([k])
  }
  return c
}
// 六块：两个面子、一对、三个搭子
export function sixBlocks(r) {
  const c = LEFT(0), add = (ks) => ks.forEach((k) => c[k]++), s = () => r.int(3) * 9
  for (let i = 0; i < 2; i++) { const a = s() + r.int(7); add([a, a + 1, a + 2]) }
  const p = r.int(8) ? r.int(27) : 27 + r.int(7)
  add([p, p])
  for (let i = 0; i < 3; i++) { const t = r.int(5), a = s(); if (t < 2) { const x = a + r.int(8); add([x, x + 1]) } else if (t < 4) { const x = a + r.int(7); add([x, x + 2]) } else { const x = a + r.int(9); add([x, x]) } }
  return c.every((n) => n < 4) ? c : null
}

// 最好的一档和下一档
export function gapOf(rows, key = "total") {
  const near = rows.filter((x) => x.shanten === rows[0].shanten), top = Math.max(...near.map((x) => x[key])), next = near.filter((x) => x[key] < top).map((x) => x[key])
  return { near, top, best: near.filter((x) => x[key] === top), gap: next.length ? top - Math.max(...next) : 99 }
}
// 存进题目里的一张表：打哪张、几向听、几张进张、几张通向好形
export const tableOf = (rows) => Object.fromEntries(rows.map((x) => [tileOf(x.discard), [x.shanten, x.total, x.good ?? null]]))
export const rowsOf = (c, opts) => discards(c, 0, { good: true, ...opts })

// 从 14 张里抽出一张当作刚摸到的
export function drawnFrom(c, r, avoid = []) {
  const kinds = c.flatMap((n, k) => (n ? [k] : [])), pool = kinds.filter((k) => !avoid.includes(k)), k = r.pick(pool.length ? pool : kinds), d = c.slice()
  d[k]--
  return { hand: textOf(d), drawn: tileOf(k) }
}
export const T = (k) => `<${typeof k === "number" ? tileOf(k) : k}>`
export const names = (kinds, join = "、") => kinds.map(T).join(join)
export const WINDS = ["东", "南", "西", "北"]
export const round = (r) => `${r.pick(["东", "南"])}${r.pick(["一", "二", "三", "四"])}局`

// 换花色：题目里所有的牌一起换，字牌不动。错题再出现时用它，免得只记住样子
export function recolor(item, r) {
  const suits = r.shuffle(["m", "p", "s"]), map = { m: suits[0], p: suits[1], s: suits[2] }
  const { id, ...rest } = item
  return { id, ...JSON.parse(JSON.stringify(rest).replace(/(\d+)([mps])/g, (_, d, s) => d + map[s])) }
}
export const same = (a, b) => kindOf(a) === kindOf(b)
