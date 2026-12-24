// 每天自动配 10 题：6 题当前关卡、3 题复习、1 题稍难。同一天打开几次都是同一份。
import { again, deal, DRILLS } from "./drills/index.js"
import { rng, hashOf } from "./rules/random.js"
import { dueCards, mastery, today } from "./store.js"

export const DAILY = "ten-"
export function tenOf(s, rules, day = today()) {
  const r = rng(hashOf(`ten${day}`)), m = mastery(s), keys = Object.keys(DRILLS).filter((k) => k !== "hold" && k !== "read")
  const level = (k) => Math.min(DRILLS[k].levels, s.drill[k]?.level ?? 1), used = (k) => new Set(s.drill[k]?.used ?? [])
  // 越弱的一项出得越多；还没练过的当成中等
  const weight = (k) => 1.35 - (m[DRILLS[k].g].value ?? 0.55), pick = () => { const all = keys.reduce((n, k) => n + weight(k), 0); let x = r.next() * all; for (const k of keys) if ((x -= weight(k)) <= 0) return k; return keys[0] }
  const cards = dueCards(s).filter((c) => DRILLS[c.k]).slice(0, 3).map((c) => ({ ...again(c.item, rng(r.int(2 ** 31))), k: c.k, card: c.id }))
  const make = (k, l) => { const seed = r.int(2 ** 31); return () => deal(k, l, { rules, used: used(k), seed }) }
  const now = Array.from({ length: 9 - cards.length }, pick).map((k) => make(k, level(k))), hard = pick()
  // 复习的插在中间，稍难的一题放最后
  const list = now.slice()
  cards.forEach((c, i) => list.splice(2 + i * 3, 0, c))
  return [...list, make(hard, Math.min(DRILLS[hard].levels, level(hard) + 1))]
}
