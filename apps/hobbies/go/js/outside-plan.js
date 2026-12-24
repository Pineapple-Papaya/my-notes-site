// 站外练习的记录怎么用：正确率、每周做题量、最常见的错因、升降级建议。只算不画，方便测试。
import { addDays } from "./review.js"

// 棋力测试的 22 关：15K 到 1K，再到 1D 到 7D。题目难度也用这套写法
export const RANKS = [...Array.from({ length: 15 }, (_, i) => `${15 - i}K`), ...Array.from({ length: 7 }, (_, i) => `${i + 1}D`)]
export const rate = (e) => e.right / (e.tried || 1)
export const monday = (day) => addDays(day, -((new Date(`${day}T12:00:00`).getDay() + 6) % 7))
const byDay = (list) => list.map((e, i) => [e, i]).sort(([a, i], [b, j]) => (a.day < b.day ? -1 : a.day > b.day ? 1 : i - j)).map(([e]) => e)

// 每种题型一条正确率曲线，最多看最近 12 次
export function curves(outside, types) {
  const list = byDay(outside)
  return types.map((type) => ({ type, points: list.filter((e) => e.type === type && e.tried).slice(-12) })).filter((c) => c.points.length)
}
// 每周做了几道，一直数到这一周
export function weeks(outside, today, n = 8) {
  const last = monday(today)
  return Array.from({ length: n }, (_, i) => {
    const from = addDays(last, (i - n + 1) * 7), to = addDays(from, 6)
    return { from, n: outside.filter((e) => e.day >= from && e.day <= to).reduce((s, e) => s + e.tried, 0) }
  })
}
// 最近 14 天最常见的错因。写了错因的记录不到 3 条，就不下结论
export function topWhy(outside, today, days = 14) {
  const from = addDays(today, 1 - days), list = outside.filter((e) => e.day >= from && e.day <= today && e.why.length), count = {}
  for (const e of list) for (const w of e.why) count[w] = (count[w] ?? 0) + 1
  const [top] = Object.entries(count).sort((a, b) => b[1] - a[1])
  return list.length < 3 ? { n: list.length } : { n: list.length, why: top[0], times: top[1] }
}
// 同一难度连续 3 次八成以上，升一级；连续 2 次低于五成，退一级；记录太少时不下结论
export function advice(outside, type) {
  const list = byDay(outside).filter((e) => e.type === type && e.tried), level = list.at(-1)?.level, run = []
  if (!RANKS.includes(level)) return { kind: "few" }
  for (let i = list.length - 1; i >= 0 && list[i].level === level; i--) run.push(list[i])
  const at = RANKS.indexOf(level), near = (n) => run.length >= n && run.slice(0, n)
  if (near(2) && near(2).every((e) => rate(e) < 0.5)) return { kind: "down", level, to: RANKS[at - 1] ?? null }
  if (!near(3)) return { kind: "few", level }
  if (near(3).every((e) => rate(e) >= 0.8)) return { kind: "up", level, to: RANKS[at + 1] ?? null }
  return { kind: "stay", level, mean: near(3).reduce((s, e) => s + rate(e), 0) / 3 }
}
// 棋力测试：每一关最好的一次，和下一个该试的
export function climb(ladder, pass) {
  const best = new Map()
  for (const e of byDay(ladder)) if (!best.has(e.rank) || e.right > best.get(e.rank).right) best.set(e.rank, e)
  const top = RANKS.findLastIndex((r) => best.get(r)?.right >= pass)
  return { best, next: RANKS[Math.min(top + 1, RANKS.length - 1)], top: RANKS[top] ?? null }
}
// 按错因或盲点挑几道站内题：先出没做过的，再出隔得最久的
export function suggest(problems, state, { types, steps = 1 }, n) {
  const list = problems.filter((p) => types.includes(p.type) && p.steps >= steps), last = (p) => state.problems[p.id]?.last ?? ""
  const order = list.toSorted((a, b) => (last(a) < last(b) ? -1 : last(a) > last(b) ? 1 : 0))
  // 几种题型轮着出，不要全是同一种
  const by = types.map((t) => order.filter((p) => p.type === t)), out = []
  for (let k = 0; out.length < n && k < order.length; k++) for (const l of by) if (l[k] && out.length < n) out.push(l[k])
  return out
}
