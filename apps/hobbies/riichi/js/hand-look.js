// 自己摆出来的一手交给内核。进张是算出来的；安全牌查危险度表，攻守照起点表，这两样都写「参考」。
import { facts, table } from "./drills/push.js"
import { bestOf, rowsOf } from "./rules/rows.js"
import { counts, dangerAll, openScene, riichiOf } from "./rules/scene.js"
import { shanten, useful } from "./rules/shape.js"
import { kindOf, tileOf } from "./rules/tiles.js"

export function analyse(raw, rules) {
  const s = openScene(raw), all = [...s.hand, ...(s.drawn ? [s.drawn] : [])], { c, n, held, seen } = counts(s), need = 14 - 3 * n, out = { s, lack: Math.max(0, need - 1 - all.length) }
  if (out.lack) return out
  if (all.length === need) {
    out.won = shanten(c.slice(), n, held) < 0
    out.rows = rowsOf(s, rules)
    out.best = bestOf(out.rows, "total")
    out.mine = raw.cut ? out.rows.find((r) => r.discard === kindOf(raw.cut)) : undefined
  } else out.wait = { shanten: shanten(c.slice(), n, held), ...useful(c.slice(), n, { held, seen }) }
  out.foes = riichiOf(s)
  if (out.foes.length) {
    const d = dangerAll(s, out.foes)
    out.safe = [...new Set(all.map(kindOf))].map((k) => ({ tile: tileOf(k), rate: d[k].rate, group: [...new Set(d[k].each.map((x) => x.group))].join("、") })).sort((a, b) => a.rate - b.rate)
  }
  // 起点表只管一种情况：只有一家立直，自己是闲家，轮到自己打
  if (out.rows && !out.won && out.foes.length === 1 && s.seat !== 0) { const f = facts(raw, out.foes[0], rules); out.way = { f, ...table(f) } }
  return out
}
