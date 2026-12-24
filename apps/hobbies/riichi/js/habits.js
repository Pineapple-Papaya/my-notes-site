// 从答题和牌局里数出自己的习惯：每周只说一件事，说得具体，再配五道题。
import { hashOf } from "./rules/random.js"
import { addDays, state, today } from "./store.js"

// 这一周从星期一算起
export const weekOf = (day = today()) => { const d = new Date(`${day}T12:00:00`), back = (d.getDay() + 6) % 7; return addDays(day, -back) }
export const GUARD = {
  漏看现物: { k: "find", text: (n) => `这一周有 ${n} 次没看见手里的现物。`, advice: "有人立直时，先从他的牌河左上角开始，一张张对照手牌。" },
  把筋当成绝对安全: { k: "suji", text: (n) => `这一周有 ${n} 次把筋当成现物来打。`, advice: "筋只防得住两面。手里还有现物，就先打现物。" },
  忘了另外两家: { k: "both", text: (n) => `这一周有 ${n} 次只防了一家。`, advice: "两家立直时，先找两边都打过的牌。" },
  安全牌用得太早: { k: "hold", text: (n) => `这一周有 ${n} 次把对谁都安全的牌先打掉了。`, advice: "只对立直那家安全的先打，对大家都安全的留到后面。" },
}
export const MIND = {
  太早弃和: { k: "push", advice: "已经听牌、又还有五张以上能和，就可以继续。" },
  该停不停: { k: "push", advice: "还没听牌，又没有够贵的牌，先退回现物。" },
  只看自己手牌: { k: "read", advice: "每次鸣牌和立直前，先看一眼三家的牌河。" },
  鸣完守不住: { k: "call", advice: "鸣第二组以前，先数手里还剩几张能躲的牌。" },
  没算点差: { k: "place", advice: "最后两局，配牌时就先算好要多少点。" },
}
const count = (list, key) => list.reduce((m, x) => { const k = key(x); if (k) m[k] = (m[k] ?? 0) + 1; return m }, {})
const top = (map) => Object.entries(map).sort((a, b) => b[1] - a[1])[0]
const pool = (s, from) => [
  ...s.log.filter((x) => x.d >= from && !x.r).flatMap((x) => (x.t ?? []).map((what) => ({ what, note: x.n }))),
  ...s.habit.filter((x) => x.d >= from).map((x) => ({ what: x.what, note: x.note })),
]
// 防守小结：这一周哪种漏最多
export function guardWeek(s = state(), day = today()) {
  const from = weekOf(day), all = count(pool(s, from).filter((x) => GUARD[x.what]), (x) => x.what), first = top(all), done = s.log.filter((x) => x.d >= from && x.g === "guard").length
  if (!first) return { done, tag: null }
  const { k, text, advice } = GUARD[first[0]]
  return { done, tag: first[0], n: first[1], k, text: text(first[1]), advice, all }
}
// 打过的局数（和电脑打的），少于 20 局时不下结论
export const handsOf = (s = state()) => s.ledger.reduce((n, g) => n + g.rounds, 0)
// 最近四周里最常见的一个习惯，说成一句具体的话
export function habitWeek(s = state(), day = today()) {
  const hands = handsOf(s), from = addDays(day, -28), list = pool(s, from).filter((x) => MIND[x.what]), first = top(count(list, (x) => x.what))
  if (hands < 20) return { hands, enough: false }
  if (!first) return { hands, enough: true, tag: null }
  const [tag, n] = first, notes = top(count(list.filter((x) => x.what === tag), (x) => x.note)), { k, advice } = MIND[tag]
  // 同样的话出现过两次以上，就用那句具体的；不然只报总数
  const text = notes && notes[1] > 1 ? sentence(notes[0], notes[1]) : `最近 ${n} 次属于「${tag}」。`
  return { hands, enough: true, tag, n, k, text, advice }
}
// 「对手庄家立直时，用坎张 1000 点往前冲」→「对手庄家立直时，你有 6 次用坎张 1000 点往前冲。」
const sentence = (note, n) => { const [head, ...rest] = note.split("，"); return rest.length ? `${head}，你有 ${n} 次${rest.join("，")}。` : `你有 ${n} 次${note}。` }
export const seedOf = (what, day = today()) => hashOf(`${what}${weekOf(day)}`)
