// 题目里的牌局：把简写展开成牌桌能画、内核能算的样子。不碰界面，测试也用它。
// 手牌写成 "123m55z"；牌河写成 "1z 9m_ 8pr"（记号见 js/table.js）；副露写成 { type, t: "567p", from }
import { classify, together } from "./safety.js"
import { countOf, kindOf, parse, sortTiles, tileOf } from "./tiles.js"

const river = (text) => (typeof text === "string" ? text.split(/\s+/).filter(Boolean) : text ?? [])
const meld = (m) => (m.tiles ? m : { type: m.type, from: m.from ?? 3, tiles: parse(m.t) })
export function openScene(raw) {
  const s = { ...raw }
  if (typeof s.hand === "string") s.hand = sortTiles(parse(s.hand))
  s.wind ??= Math.max(0, "东南西北".indexOf(s.round?.[0]))
  if (typeof s.dora === "string") s.dora = parse(s.dora)
  if (s.river) s.river = [0, 1, 2, 3].map((i) => river(raw.river[i]))
  if (s.melds) s.melds = [0, 1, 2, 3].map((i) => (raw.melds[i] ?? []).map(meld))
  if (typeof s.passed === "string") s.passed = parse(s.passed)
  if (s.passedBy) s.passedBy = s.passedBy.map((x) => (typeof x === "string" ? parse(x) : x))
  if (s.river && s.view !== "river" && (s.seat !== undefined)) fillIn(s)
  return s
}
// 牌河写全了，就能数出打到第几巡、牌山还剩几张、谁立直以后别人又打过什么
function fillIn(s) {
  const melds = (s.melds ?? []).flat(), called = melds.filter((m) => m.type === "chi" || m.type === "pon").length, kans = melds.filter((m) => m.type === "ankan" || m.type === "add").length
  const draws = s.river.reduce((n, r) => n + r.length, 0) - called + kans + (s.drawn ? 1 : 0)
  s.left ??= 70 - draws
  s.turn ??= s.river[0].length + (s.drawn ? 1 : 0)
  if (s.passed === undefined && !s.passedBy && !melds.length) {
    const when = (pos, i) => i * 4 + ((s.seat + pos) % 4)
    s.passedBy = s.river.map((r, pos) => {
      const at = r.findIndex((t) => t.includes("r"))
      return at < 0 ? [] : s.river.flatMap((x, q) => (q === pos ? [] : x.flatMap((t, i) => (when(q, i) > when(pos, at) ? [t.slice(0, 2)] : []))))
    })
  }
}
const bare = (t) => t.slice(0, 2)
const add = (into, tiles) => { for (const t of tiles) into[kindOf(t)]++ }

// c 手牌、held 手牌加自己的副露、seen 全部看得见的牌、board 桌面上的牌（不算自己手里）
export function counts(s) {
  const hand = [...(s.hand ?? []), ...(s.drawn ? [s.drawn] : [])], c = countOf(hand), held = c.slice(), board = new Array(34).fill(0)
  for (const m of s.melds?.[0] ?? []) add(held, m.tiles)
  add(board, s.dora ?? [])
  for (const r of s.river ?? []) add(board, r.filter((t) => !t.includes("x")).map(bare))
  for (const list of s.melds ?? []) for (const m of list) add(board, m.tiles)
  if (s.known) add(board, parse(s.known)) // 题目里额外说明已经看见的牌
  return { c, n: s.melds?.[0]?.length ?? 0, held, board, seen: board.map((n, k) => Math.min(4, n + c[k])) }
}
// 对某一家来说，每张牌有多危险。passed 是他立直以后别家打过、没被和的牌
export function dangerTo(s, who) {
  const { c, board } = counts(s), list = s.river[who], at = list.findIndex((t) => t.includes("r"))
  return classify({ river: list.map(bare), passed: at >= 0 || s.riichi?.[who] ? s.passedBy?.[who] ?? s.passed ?? [] : [], board, own: c })
}
export const dangerAll = (s, who) => together(who.map((w) => dangerTo(s, w)))
export const riichiOf = (s) => [1, 2, 3].filter((w) => s.riichi?.[w] || s.river?.[w]?.some((t) => t.includes("r")))
export const sameKind = (a, b) => kindOf(a) === kindOf(b)
export const plain = (t) => tileOf(kindOf(t))
