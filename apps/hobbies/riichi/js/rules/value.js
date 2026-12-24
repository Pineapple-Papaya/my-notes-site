// 一副听牌值多少：每张能和的牌，默听、立直、自摸各拿多少点，有没有役。
import { waits } from "./shape.js"
import { judge } from "./score.js"
import { countOf, tileOf } from "./tiles.js"

// tiles：13 张（可以带赤五）；melds：副露；at：场况；seen：看得见的张数
export function outcomes({ tiles, melds = [] }, at, rules, seen) {
  const c = countOf(tiles), held = c.slice()
  for (const m of melds) countOf(m.tiles).forEach((n, k) => (held[k] += n))
  const closed = melds.every((m) => m.type === "ankan"), eyes = seen ?? held
  return waits(c, melds.length, held).map((kind) => {
    const hand = { tiles: [...tiles, tileOf(kind)], melds, win: tileOf(kind) }, left = Math.max(0, 4 - eyes[kind])
    const ron = judge(hand, { ...at, riichi: 0, tsumo: false }, rules), tsumo = judge(hand, { ...at, riichi: 0, tsumo: true }, rules)
    return { kind, left, ron, tsumo, riichi: closed ? judge(hand, { ...at, riichi: 1, tsumo: false }, rules) : null, riichiTsumo: closed ? judge(hand, { ...at, riichi: 1, tsumo: true }, rules) : null }
  })
}
// 副露以后听牌，却没有一张能和：全是进张也没有用
export const deadEnd = (list) => list.length > 0 && list.every((x) => !x.ron.ok && !x.riichi)
export const totalLeft = (list) => list.reduce((n, x) => n + x.left, 0)
