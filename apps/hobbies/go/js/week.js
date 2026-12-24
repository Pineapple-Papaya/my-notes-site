// 最近 7 天做了什么：站内题、预判、站外练习、下棋，还有自己写下的话。只算不画，没有记录的不列。
import { weekly } from "./guess-plan.js"
import { topWhy } from "./outside-plan.js"
import { guessed, mine, won } from "./record.js"
import { addDays } from "./review.js"

const most = (list) => { const n = new Map(); for (const v of list) n.set(v, (n.get(v) ?? 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0] }

// words 是 data/guess/levels.json 里的 week，预判那一行的话从那里来
export function weekOf(state, day, words) {
  const from = addDays(day, -6), within = (e) => e.day >= from && e.day <= day, rows = [], add = (href, name, text) => rows.push({ href, name, text })
  const log = state.log.filter(within), slips = log.filter((e) => e.step).map((e) => e.step)
  if (log.length) add("#/practice", "站内练习", `做了 ${log.length} 道，一次做对 ${log.filter((e) => e.right && !e.helps).length} 道。${slips.length > 2 ? `算错多在第 ${most(slips)[0]} 步。` : ""}`)
  if (state.guess.log.some(within)) add("#/guess", "预判训练", weekly(state.guess.log, day, words))
  const out = state.outside.filter(within), sum = (k) => out.reduce((n, e) => n + e[k], 0)
  if (out.length) { const { why } = topWhy(state.outside, day); add("#/outside", "站外练习", `做了 ${sum("tried")} 道，做对 ${sum("right")} 道。${why ? `最近两周最常见的错因：「${why}」。` : ""}`) }
  const games = state.games.filter((g) => within(g) && mine(g) && (g.resign || g.lead !== undefined)), asked = games.map(guessed), all = (k) => asked.reduce((n, g) => n + g[k], 0)
  if (games.length) add("#/play", "下棋", `下完 ${games.length} 盘，赢 ${games.filter(won).length} 盘。${all("asked") ? `陪练猜了 ${all("asked")} 手，猜中 ${all("hit")} 手。` : ""}`)
  return { rows, notes: Object.entries(state.notes).filter(([d, text]) => text && d >= from && d <= day).sort(([a], [b]) => (a < b ? 1 : -1)).map(([d, text]) => ({ day: d, text })) }
}
