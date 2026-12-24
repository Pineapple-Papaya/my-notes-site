// 三秒找现物。1 级只看他的牌河；2 级要算上立直以后别家打过的；3 级两家立直，找对两家都安全的。
import { dangerAll } from "../rules/scene.js"
import { kindOf, tileOf } from "../rules/tiles.js"
import { foesOf, listWho, scan, see, WHO } from "./deal.js"

export function make(r, level = 1, rules) {
  return scan(r, rules, { turn(g, { p: me }) {
    const who = foesOf(g, me)
    if (who.length !== (level === 3 ? 2 : 1) || g.seats[me].riichi || g.seats[me].melds.length) return
    const { raw, s } = see(g, me), all = dangerAll(s, who), mine = new Set([...s.hand, s.drawn].map(kindOf)), safe = [...mine].filter((k) => all[k].rate === 0)
    if (safe.length < 2 || safe.length > 6) return
    const base = { form: "pick", kind: "正解", level, who, right: safe.map(tileOf).join("") }
    if (level === 1) return s.passedBy[who[0]].length || s.river[who[0]].length < 6 ? null : { ...base, scene: { ...raw, view: "river", who: who[0] }, ask: `${WHO[who[0]]}刚刚立直。点出手里所有的现物。` }
    const late = safe.filter((k) => who.some((w) => !s.river[w].some((t) => kindOf(t) === k)))
    if (!late.length) return
    return { ...base, scene: raw, ask: level === 2 ? `${WHO[who[0]]}立直了。点出所有现物，他立直以后别家打过的也算。` : `${listWho(who)}都立直了。哪些牌对两家都是现物？` }
  } })
}
