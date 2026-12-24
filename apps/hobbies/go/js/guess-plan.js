// 预判训练：哪一级开了、下一组题怎么配、容易看漏什么。只算不画，方便测试。
import { MISSES, addDays } from "./review.js"

export const STEADY = { last: 10, mean: 2.2 } // 最近 10 道平均 2.2 分以上，算做稳了
const mean = (list) => list.reduce((s, e) => s + e.got, 0) / (list.length || 1)

// 某一级最近 10 道做得怎么样
export function recent(log, level) {
  const list = log.filter((e) => e.level === level).slice(-STEADY.last)
  return { count: list.length, mean: mean(list), steady: list.length >= STEADY.last && mean(list) >= STEADY.mean }
}
// 开过的级别不会再关上
export const mastered = (guess, level) => level < guess.level || recent(guess.log, level).steady
// 记下一道题。最高的那一级做稳了，就开下一级
export function record(guess, entry, top = 5) {
  guess.log.push(entry)
  guess.log.splice(0, guess.log.length - 600)
  const opened = entry.level === guess.level && guess.level < top && recent(guess.log, entry.level).steady
  if (opened) guess.level++
  return opened
}

// 最近几天，每种盲点各有几次，算错多在第几步
export function blindspots(log, today, days = 14) {
  const from = addDays(today, 1 - days), list = log.filter((e) => e.day >= from && e.day <= today)
  const count = Object.fromEntries(MISSES.map((m) => [m, list.filter((e) => e.miss === m).length])), steps = {}
  for (const e of list) if (e.miss === "deep" && e.step) steps[e.step] = (steps[e.step] ?? 0) + 1
  const top = MISSES.reduce((a, b) => (count[b] > count[a] ? b : a))
  return { n: list.length, count, top: count[top] ? top : null, peeked: list.filter((e) => !e.got && !e.miss).length, step: Number(Object.entries(steps).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0) }
}
// 每周一句具体的话。做得太少时不下结论
export function weekly(log, today, words) {
  const b = blindspots(log, today, 7)
  if (b.n < 6) return words.few.replace("{n}", b.n)
  if (!b.top) return b.peeked ? words.peeked.replace("{n}", b.peeked) : words.none.replace("{n}", b.n)
  return words[b.top === "deep" && !b.step ? "weak" : b.top].replace("{n}", b.count[b.top]).replace("{step}", b.step)
}

// 配下一组题。一半练最近的盲点，其余在开了的几级里混着来，多出当前这一级。
// only 只做某一级。先出没做过的，再出隔得最久的；19 路的局部要等这一级做稳
export function draw({ sets, guess, n, today, train, only, random = Math.random }) {
  const seen = new Map(guess.log.map((e, i) => [e.id, i])), spot = blindspots(guess.log, today), out = []
  const weak = spot.top && spot.count[spot.top] >= 3 ? (train[spot.top].find((l) => l <= guess.level) ?? guess.level) : null
  const pick = (level) => {
    const list = sets[level].filter((q) => !out.some((o) => o.id === q.id) && ((q.size ?? 9) === 9 || mastered(guess, level)))
    const fresh = list.filter((q) => !seen.has(q.id)), old = list.toSorted((a, b) => seen.get(a.id) - seen.get(b.id)).slice(0, 8), from = fresh.length ? fresh : old
    const q = from[Math.floor(random() * from.length)]
    if (q) out.push({ id: q.id, q, level, turn: Math.floor(random() * 16), why: level === weak ? "盲点" : "" })
  }
  for (let i = 0; i < n; i++) {
    const half = (guess.log.length + i) % 2 === 0
    pick(only ?? (weak && half ? weak : random() < 0.6 ? guess.level : 1 + Math.floor(random() * guess.level)))
  }
  return out
}
