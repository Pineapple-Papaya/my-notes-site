// 两家夹击。1 级手里有对两家都是现物的牌；2 级没有，要比哪张加起来最小；3 级一家立直、一家染手。
import { dangerAll } from "../rules/scene.js"
import { kindOf, tileOf } from "../rules/tiles.js"
import { foesOf, listWho, scan, see, WHO } from "./deal.js"
import { T } from "./common.js"

export function make(r, level = 1, rules) {
  return scan(r, rules, { turn(g, { p: me }) {
    const who = foesOf(g, me)
    if (g.seats[me].riichi) return
    const { raw, s } = see(g, me), mine = [...new Set([...s.hand, ...(s.drawn ? [s.drawn] : [])].map(kindOf))]
    if (level < 3) {
      if (who.length !== 2) return
      const all = dangerAll(s, who), rows = mine.map((k) => all[k]).sort((a, b) => a.rate - b.rate), half = rows.filter((x) => x.rate > 1 && x.each.some((y) => y.rate === 0))
      const top = rows.filter((x) => x.rate - rows[0].rate < 1)
      if (top.length > 3 || !half.length || (level === 1 ? rows[0].rate > 0 : rows[0].rate === 0)) return
      return { form: "safest", kind: level === 1 ? "正解" : "参考", level, scene: raw, who, ask: `${listWho(who)}都立直了。打哪张最安全？`, flip: level === 2 ? "按统计表算的整体危险。要是有一家明显更贵，就先防贵的那一家。" : undefined }
    }
    // 染手：两组以上副露都是同一门花色或字牌，那门花色又几乎没打出来
    if (who.length !== 1) return
    for (const w of [1, 2, 3]) {
      const melds = s.melds?.[w] ?? [], suits = new Set(melds.flatMap((m) => m.tiles.map(kindOf)).filter((k) => k < 27).map((k) => Math.floor(k / 9)))
      if (w === who[0] || melds.length < 2 || suits.size !== 1) continue
      const [suit] = suits, river = s.river[w].map((t) => kindOf(t))
      if (river.length < 6 || river.filter((k) => k < 27 && Math.floor(k / 9) === suit).length > 1) continue
      const all = dangerAll(s, who), hot = (k) => (k >= 27 && !river.includes(k)) || Math.floor(k / 9) === suit, good = mine.filter((k) => all[k].rate === 0 && !hot(k)), trap = mine.filter((k) => all[k].rate === 0 && hot(k) && !river.includes(k))
      if (!good.length || good.length > 3 || !trap.length) continue
      return { form: "safest", kind: "参考", level, scene: raw, who: who[0], right: good.map(tileOf), hot: { who: w, tiles: mine.filter((k) => hot(k) && !river.includes(k)).map(tileOf), text: `${WHO[w]}可能在等` }, ask: `${WHO[who[0]]}立直，${WHO[w]}像在做${"万筒条"[suit]}子的染手。打哪张？`,
        sum: `${WHO[who[0]]}和不了它，又不是${"万筒条"[suit]}子，两边都放心。`, say: Object.fromEntries(trap.map((k) => [tileOf(k), `${T(k)}是${WHO[who[0]]}的现物，可是${WHO[w]}正缺${k >= 27 ? "字牌" : `${"万筒条"[suit]}子`}。`])), flip: "要是他的牌河里后来开始打这门花色，染手的可能就小了。" }
    }
  } })
}
