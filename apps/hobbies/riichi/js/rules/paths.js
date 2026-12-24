// 鸣和不鸣，两条路各是什么样。只算，不画，也不下结论。
import { classify } from "./safety.js"
import { doraOf, isYakuPair } from "./score.js"
import { discards, shanten, useful } from "./shape.js"
import { countOf, isEdge, kindOf, tileOf } from "./tiles.js"
import { riichiOf } from "./scene.js"

const minus = (tiles, list) => { const d = tiles.slice(); for (const t of list) d.splice(d.indexOf(t), 1); return d }
// 已经定下来的番：副露里的役牌、手里已经三张的役牌、全是中张的断幺、一门花色的染手；宝牌另外数
export function sureHan(tiles, melds, s, rules) {
  const all = [...tiles, ...melds.flatMap((m) => m.tiles)], c = countOf(all), kinds = all.map(kindOf), wind = s.wind ?? 0, closed = !melds.some((m) => m.type !== "ankan")
  const list = []
  for (let k = 27; k < 34; k++) if (c[k] >= 3 && isYakuPair(k, s.seat ?? 1, wind)) list.push(["役牌", k === 27 + (s.seat ?? 1) && k === 27 + wind ? 2 : 1])
  if ((closed || rules.openTanyao) && !kinds.some(isEdge)) list.push(["断幺", 1])
  const suits = new Set(kinds.filter((k) => k < 27).map((k) => Math.floor(k / 9)))
  if (suits.size === 1) list.push(kinds.some((k) => k >= 27) ? ["混一色", closed ? 3 : 2] : ["清一色", closed ? 6 : 5])
  if (closed) list.push(["立直", 1])
  const doras = (s.dora ?? []).map(doraOf), dora = all.reduce((n, t) => n + (t[0] === "0" ? 1 : 0) + doras.filter((k) => k === kindOf(t)).length, 0)
  return { list, yaku: list.length > 0, han: list.reduce((n, [, x]) => n + x, 0) + dora, dora }
}
// take：{ type, t, use }，s 是展开以后的场景（轮到自己决定要不要鸣，手里 13 张）
export function paths(s, take, rules, { c, n, held, seen, board }) {
  const threat = riichiOf(s), safeIn = (tiles) => threat.length ? tiles.filter((t) => threat.every((w) => { const own = countOf(tiles); return classify({ river: s.river[w].map((x) => x.slice(0, 2)), passed: s.passedBy?.[w] ?? [], board, own })[kindOf(t)].rate === 0 })).length : null
  const melds = s.melds?.[0] ?? [], base = shanten(c.slice(), n, held), u = useful(c.slice(), n, { held, seen }), mine = sureHan(s.hand, melds, s, rules)
  const stay = { shanten: base, total: u.total, han: mine.han, yaku: mine.yaku, safe: safeIn(s.hand) }
  const tiles = minus(s.hand, take.use), open = [...melds, { type: take.type, tiles: [take.t, ...take.use], from: take.from }], ban = new Set([kindOf(take.t)]), k = kindOf(take.t), [x, y] = take.use.map(kindOf).sort((a, b) => a - b)
  if (take.type === "chi") { if (x === k + 1 && y === k + 2 && k % 9 < 6) ban.add(k + 3); if (x === k - 2 && y === k - 1 && k % 9 > 2) ban.add(k - 3) }
  const hc = countOf(tiles), hh = countOf([...tiles, ...open.flatMap((m) => m.tiles)]), rows = discards(hc, open.length, { held: hh, seen, good: true, skip: ban })
  // 鸣完打哪张：先看向听和进张，一样时留住役
  const top = rows.filter((r) => r.shanten === rows[0].shanten).map((r) => ({ ...r, sure: sureHan(minus(tiles, [tiles.find((t) => kindOf(t) === r.discard)]), open, s, rules) })).sort((a, b) => b.total + (b.sure.yaku ? 12 : 0) - a.total - (a.sure.yaku ? 12 : 0))[0]
  const rest = minus(tiles, [tiles.find((t) => kindOf(t) === top.discard)])
  return { stay, call: { t: tileOf(top.discard), shanten: top.shanten, total: top.total, good: top.good, han: top.sure.han, yaku: top.sure.yaku, list: top.sure.list, safe: safeIn(rest) } }
}
