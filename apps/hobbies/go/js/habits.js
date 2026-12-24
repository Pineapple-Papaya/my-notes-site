// 把几盘复盘放在一起看：哪种毛病总在犯，哪种最近没再犯，下一盘只盯哪一件事；下错的地方隔几天再考。只算不画。
import { mine } from "./record.js"
import { nextCard, packLook } from "./review.js"

export const LAST = 10, ENOUGH = 3 // 看最近几盘；复盘过的不到几盘，就不下结论
export const reviewed = (games) => games.filter((g) => g.look && mine(g))

// 每一行是一种毛病，at 是它出现在第几盘（从 0 数），times 是一共几处
export function habits(games) {
  const seen = reviewed(games).slice(-LAST), by = new Map()
  seen.forEach((g, i) => g.look.bad.forEach((b) => {
    const r = by.get(b.kind) ?? { kind: b.kind, at: [], times: 0, value: 0 }
    if (r.at.at(-1) !== i) r.at.push(i)
    r.times++
    r.value += b.value
    by.set(b.kind, r)
  }))
  const rows = [...by.values()].sort((a, b) => b.at.length - a.at.length || b.value - a.value), enough = seen.length >= ENOUGH
  // 出现过两盘以上，才算总在犯；最近 3 盘都没有了，就是改掉了
  const often = rows.filter((r) => r.at.length > 1), late = seen.length - 3
  return { seen, rows, enough, top: enough ? often.find((r) => r.at.some((i) => i >= late)) ?? null : null, mended: seen.length > ENOUGH ? often.filter((r) => r.at.every((i) => i < late)) : [] }
}
// 下一盘只盯哪一件事：总在犯的那种；还看不出来时，先盯最近这一盘里最要紧的一处
export function focus(games) {
  const { top, seen } = habits(games), last = seen.at(-1)?.look.bad ?? []
  return top?.kind ?? last.toSorted((a, b) => b.value - a.value)[0]?.kind ?? null
}

// 哪些地方能再考：下在哪里算对，程序当场判得出来的
const TRY = ["atari", "run", "live", "miss", "cut", "chase"]
export const testable = (b) => TRY.includes(b.kind) || (b.kind === "lost" && b.better !== null)
// 复盘的结果存进这一盘。能再考的，明天开始出现
export const store = (result, today) => packLook({ v: 1, good: result.good, bad: result.bad.map((b) => (testable(b) ? { ...b, card: nextCard(null, { right: false }, today) } : b)) })
// 到日子该再考的，先到的在前。一次最多几处
export const MOST = 5
export const dueSpots = (games, today) => reviewed(games).flatMap((g) => g.look.bad.filter((b) => b.card && b.card.due <= today).map((b) => ({ id: g.id, k: b.k, due: b.card.due }))).sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0)).slice(0, MOST)
// 还没到日子的：下一次是哪天，几处
export function nextDue(games, today) {
  const days = reviewed(games).flatMap((g) => g.look.bad.filter((b) => b.card && b.card.due > today).map((b) => b.card.due)).sort()
  return days.length ? { day: days[0], n: days.filter((d) => d === days[0]).length } : null
}
// 考完一处：对了往后推，连对 3 次就拿走
export function mark(state, { id, k }, result, today) {
  const b = state.games.find((g) => g.id === id)?.look?.bad.find((x) => x.k === k)
  if (!b?.card) return
  const card = nextCard(b.card, result, today)
  if (card) b.card = card
  else delete b.card
}
