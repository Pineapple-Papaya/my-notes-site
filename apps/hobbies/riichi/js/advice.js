// 这一周练什么：看最近的站外记录，或者站内答题最弱的一项，推荐一课和十题，并说清楚是因为哪条记录。
import { weekOf } from "./habits.js"
import { addDays, GROUPS, keep, mastery, state, today } from "./store.js"

export const CAUSES = {
  漏看进张: { lesson: "e2-3", keys: ["cut", "five"] },
  听得太差: { lesson: "e3-1", keys: ["pairoff", "waits"] },
  没有役: { lesson: "e1-5", keys: ["yaku", "path", "win"] },
  没看安全牌: { lesson: "s1-1", keys: ["find", "order", "suji"] },
  该停没停: { lesson: "s2-2", keys: ["push", "order"] },
  鸣太多: { lesson: "s3-3", keys: ["call"] },
  没算点差: { lesson: "s4-1", keys: ["place"] },
  心急: { lesson: "s2-1", keys: ["push", "cut"] },
}
const WEAK = { hand: { lesson: "e2-1", keys: ["cut", "five", "waits"] }, guard: { lesson: "s1-1", keys: ["find", "suji", "order"] }, mind: { lesson: "s2-1", keys: ["push", "call", "read"] }, count: { lesson: "e4-3", keys: ["yaku", "points", "place", "riichi"] } }
export const SITES = { soul: "雀魂", tenhou: "天凤", other: "别处" }
export const md = (day) => { const [, m, d] = day.split("-").map(Number); return `${m} 月 ${d} 日` }
// 站外最近 20 场，早的在前
export const recent = (s, n = 20) => s.outside.slice().sort((a, b) => (a.day === b.day ? (a.id < b.id ? -1 : 1) : a.day < b.day ? -1 : 1)).slice(-n)
// 次数一样时，近的排前面
export const causesOf = (list) => Object.entries(list.slice().reverse().flatMap((x) => x.why ?? []).reduce((m, w) => ((m[w] = (m[w] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1])
export const FEW = 5 // 一项里不到这么多题，又没摸过底，就不拿来比
// 四项里最弱的一项
export function weakest(s) {
  const m = mastery(s), list = Object.keys(GROUPS).filter((g) => m[g].n >= FEW || (s.start?.[g] ?? null) !== null).sort((a, b) => m[a].value - m[b].value)
  return list.length ? { g: list[0], ...m[list[0]] } : null
}
// 这一周的推荐定下来就不变；只有原来没有记录可依据、现在有了，才换
export function weekKept(s = state(), day = today()) {
  const old = s.plan?.week
  if (old?.from === weekOf(day) && (old.done || old.id || !recent(s, 5).some((x) => x.why?.length))) return old
  const week = weekPlan(s, day)
  keep((x) => (x.plan = { ...x.plan, week }))
  return week
}
// 要紧的基础课里，第一节还没看完的；都看完了就没有
export const nextBasic = (basics, s = state()) => basics?.quick.find((id) => !s.lessons[id]?.done) ?? null
// 推荐的那一课在哪儿。没有记录、不认识役、算不清点数，都是基础的事：要紧的基础课没看完，就先指到那边
const BASE = ["e1-1", "e1-5", "e4-3"]
export function lessonOf(week, basics, s = state()) {
  const id = BASE.includes(week.lesson) ? nextBasic(basics, s) : null
  return id ? { id, basic: true, href: `#/learn/${id}` } : { id: week.lesson, basic: false, href: `#/lesson/${week.lesson}` }
}
export function weekPlan(s = state(), day = today()) {
  const from = weekOf(day), last = recent(s, 5).filter((x) => x.day >= addDays(day, -21)), top = causesOf(last).filter(([w]) => CAUSES[w])[0]
  if (top) {
    const [cause, n] = top, one = last.filter((x) => x.why?.includes(cause)).at(-1)
    return { from, ...CAUSES[cause], cause, id: one.id, why: `${md(one.day)}在${SITES[one.site] ?? "别处"}打的那场，你记了「${cause}」。${n > 1 ? `最近 ${last.length} 场里有 ${n} 场都是它。` : ""}` }
  }
  const weak = weakest(s)
  if (weak) return { from, ...WEAK[weak.g], cause: null, why: `站外还没有记错因。按站内的答题看，${GROUPS[weak.g]}最短，对了 ${Math.round(weak.value * 100)}%。` }
  return { from, lesson: "e1-1", keys: ["cut", "find", "push"], cause: null, why: "还没有记录，先从第一课开始。" }
}
