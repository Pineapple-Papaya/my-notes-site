// 刚点完炮，马上看看那一手：当时手里还有什么更安全的。
import { decode } from "./game/engine.js"
import { sceneOf } from "./game/scene.js"
import { openAt } from "./game/study.js"
import { dangerAll, openScene, riichiOf } from "./rules/scene.js"
import { kindOf, tileOf } from "./rules/tiles.js"
import { dangerBars } from "./show.js"
import { rich } from "./text.js"

const T = (k) => `<${tileOf(k)}>`
export function lookBack(game, i, rules) {
  const r = game.rounds[i], { me } = game, at = r.actions.findLastIndex((x) => { const a = decode(x); return a.p === me && a.type === "discard" })
  if (at < 0) return ""
  const g = openAt(r, rules, at), a = decode(r.actions[at]), k = kindOf(a.t), s = openScene(sceneOf(g, me)), foes = riichiOf(s)
  if (g.seats[me].riichi) return `<p>${rich("你已经立直，摸到什么就得打什么。这一次躲不开。")}</p>`
  if (!foes.length) return `<p>${rich(`打出${T(k)}的时候，没有人立直。他没出声，这一张从牌河里看不出来。`)}</p>`
  const all = dangerAll(s, foes), rows = [...new Set([...s.hand, ...(s.drawn ? [s.drawn] : [])].map(kindOf))].map((x) => ({ tile: tileOf(x), rate: all[x].rate, group: [...new Set(all[x].each.map((e) => e.group))].join("、") })).sort((x, y) => x.rate - y.rate), shown = rows.slice(0, 4), mine = rows.find((x) => kindOf(x.tile) === k), sure = rows.filter((x) => x.rate === 0)
  if (!shown.includes(mine)) shown.push(mine)
  return `<p>${rich(sure.length && mine.rate ? `你打了${T(k)}，是${mine.group}。手里还有现物${sure.slice(0, 3).map((x) => `<${x.tile}>`).join("")}。` : mine.rate <= rows[0].rate + 1 ? `${T(k)}已经是手里最安全的一档，选得没错，这次只是没躲过。` : `你打了${T(k)}，是${mine.group}。<${rows[0].tile}>更安全一些。`)}</p>${dangerBars(shown, { picked: [tileOf(k)] })}`
}
