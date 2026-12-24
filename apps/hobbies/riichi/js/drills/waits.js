// 认听牌：13 张，点出所有能和的牌。1 级两面、坎张、边张；2 级双碰、单骑、两头单骑；3 级 3334、23456 这样的复合形；4 级清一色。
import { LEFT, names, printOf, round, textOf } from "./common.js"
import { waits } from "../rules/shape.js"
import { splits } from "../rules/shape.js"

const kindsOfWait = (c, w) => new Set(w.flatMap((k) => { const d = c.slice(); d[k]++; return splits(d).map(({ sets, pair }) => (pair === k && !sets.some((s) => s.includes(k)) ? "单骑" : sets.some((s) => s.includes(k) && s[0] === s[1]) ? "双碰" : "顺子")) }))
export function make(r, level = 1) {
  const c = LEFT(0), one = level === 4 ? r.int(3) * 9 : null
  const base = () => (one !== null ? one : r.int(3) * 9)
  for (let i = 0; i < 4; i++) { const a = base() + r.int(7); (r.int(level > 2 ? 3 : 5) ? [0, 1, 2] : [0, 0, 0]).forEach((d) => c[a + d]++) }
  const p = one !== null ? one + r.int(9) : r.int(6) ? r.int(27) : 27 + r.int(7)
  c[p] += 2
  if (c.some((n) => n > 4)) return null
  // 拿走一张，变成听牌
  const from = c.flatMap((n, k) => (n ? [k] : []))
  c[r.pick(from)]--
  if (c.some((n) => n > 3)) return null
  const w = waits(c)
  if (!w.length) return null
  const total = w.reduce((n, k) => n + 4 - c[k], 0), how = kindsOfWait(c, w)
  const ok = level === 1 ? w.length < 3 && how.size === 1 && how.has("顺子") : level === 2 ? w.length < 3 && (how.has("单骑") || how.has("双碰")) : level === 3 ? w.length > 2 : w.length > 1
  if (!ok) return null
  const suits = [...new Set(w.map((k) => Math.floor(k / 9)))]
  if (level < 4 && level > 2 && suits.length > 2) return null
  return {
    form: "waits", kind: "正解", scene: { round: round(r), seat: r.int(4), turn: 6 + r.int(8), hand: textOf(c) }, ask: "这 13 张已经听牌。点出所有能和的牌。", answer: w.map((k) => `${(k % 9) + 1}${"mpsz"[Math.floor(k / 9)]}`).join(""),
    // 听的牌在哪几门花色里，就给哪几门；再混进一门，免得一眼看穿
    palette: paletteOf(c, suits, r), print: printOf(textOf(c)), level, sum: `能和的是${names(w, "")}，一共 ${total} 张。`,
  }
}
function paletteOf(c, suits, r) {
  const more = [0, 1, 2].filter((s) => !suits.includes(s) && c.slice(s * 9, s * 9 + 9).some(Boolean)), all = suits.length < 2 && more.length ? [...suits, r.pick(more)] : suits
  return all.sort().map((s) => "mpsz"[s]).join("")
}
