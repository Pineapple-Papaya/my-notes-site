// 从安全到危险排好 5 张牌。1 级只看一家的牌河；2 级整张桌子；3 级还要说出最硬的依据。
import { kindOf, tileOf } from "../rules/tiles.js"
import { dangerTo } from "../rules/scene.js"
import { because } from "./suji.js"
import { foesOf, scan, see, WHO } from "./deal.js"
import { T } from "./common.js"

export function make(r, level = 1, rules) {
  return scan(r, rules, { turn(g, { p: me }) {
    const who = foesOf(g, me)
    if (who.length !== 1 || g.seats[me].riichi) return
    const [w] = who, { raw, s } = see(g, me)
    if (level === 1 && s.passedBy[w].length) return
    const kinds = [...new Set([...s.hand, ...(s.drawn ? [s.drawn] : [])].map(kindOf))]
    if (kinds.length < 6) return
    for (let i = 0; i < 24; i++) {
      const five = r.shuffle(kinds.slice()).slice(0, 5).sort((a, b) => a - b), hand = five.map(tileOf)
      const scene = level === 1 ? { round: raw.round, seat: raw.seat, view: "river", who: w, river: raw.river.map((x, j) => (j === w ? x : "")), hand: hand.join("") } : { ...raw, hand: hand.join(""), drawn: undefined }
      delete scene.drawn
      const t = { ...s, hand, drawn: null, ...(level === 1 ? { river: s.river.map((x, j) => (j === w ? x : [])), dora: [], melds: [[], [], [], []], passedBy: null } : {}) }
      const rows = dangerTo(t, w).filter((x) => five.includes(x.kind)).sort((a, b) => a.rate - b.rate), gaps = rows.slice(1).map((x, j) => x.rate - rows[j].rate)
      if (gaps.filter((x) => x >= 1).length < 3 || rows[1].rate === 0 || rows[4].rate < 6 || (level === 1 && five.some((k) => k >= 27))) continue
      const item = { form: "order", kind: "正解", level, who: w, scene, ask: `${WHO[w]}立直。把这 5 张从安全到危险排好。` }
      if (level < 3) return item
      const top = rows[4], low = rows[0], river = s.river[w].map((x) => x.slice(0, 2)), suji = rows.find((x) => x.group === "筋"), honor = rows.find((x) => x.kind >= 27)
      const wrong = r.shuffle([
        suji && `${T(suji.kind)}是筋，所以一定不会点炮`, honor && `${T(honor.kind)}是字牌，没有人会听`, `他早早打了字牌，所以${T(top.kind)}安全`, `${T(low.kind)}没人打过，所以最安全`,
      ].filter(Boolean)).slice(0, 2)
      return { ...item, why: { ask: "哪一条依据最硬？", options: [`${because(top, river).text.replace(/。$/, "")}，所以${T(top.kind)}最危险`, ...wrong], right: 0 } }
    }
  } })
}
