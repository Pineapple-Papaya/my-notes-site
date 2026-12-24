// 每天三十分钟：哪几件、各几分钟，可以自己调。做完一件就画上一道。
import { daysBetween, dueCards, keep, state, today } from "./store.js"
import { DRILLS } from "./drills/index.js"
import { nextBasic } from "./advice.js"

export const MINUTES = { cards: 5, drill: 10, mind: 5, look: 10 }
export const minutesOf = (s = state()) => ({ ...MINUTES, ...(s.plan?.minutes ?? {}) })
export const setMinutes = (key, n) => keep((s) => { s.plan = { ...s.plan, minutes: { ...minutesOf(s), [key]: n } } })
export const did = (s = state(), day = today()) => (s.plan?.did?.day === day ? s.plan.did.list : [])
export const markDid = (key) => keep((s) => { s.plan = { ...s.plan, did: { day: today(), list: [...new Set([...did(s), key])] } } })
// 做牌和防守隔天换；里面挑目前级别最低、最近错得多的那一种
export function drillOf(s = state(), day = today()) {
  const g = Math.abs(daysBetween("2026-12-22", day)) % 2 ? "guard" : "hand", keys = Object.keys(DRILLS).filter((k) => DRILLS[k].g === g && k !== "hold")
  const score = (k) => { const last = s.drill[k]?.last ?? ""; return (s.drill[k]?.level ?? 1) / DRILLS[k].levels + (last ? [...last].filter((x) => x === "1").length / last.length : 0.6) }
  return keys.sort((a, b) => score(a) - score(b))[0]
}
// 没有错题到期时，那几分钟拿来看一课要紧的基础课；今天看过一课，就算做过
function cardsOf(s, day, min, due, list, basics) {
  if (due) return { key: "cards", min, name: `${Math.min(due, 12)} 道到期的错题`, href: "#/set/due", done: list.includes("due") }
  if (list.includes("due")) return { key: "cards", min, name: "到期的错题做完了", href: "", done: true }
  const seen = basics?.quick.find((id) => s.lessons[id]?.done === day), id = seen ?? nextBasic(basics, s)
  if (!id) return { key: "cards", min, name: "没有到期的错题", href: "", done: true }
  return { key: "cards", min, name: `基础课：${basics.parts.flatMap((p) => p.lessons).find((l) => l.id === id).title}`, href: `#/learn/${id}`, done: !!seen }
}
export function planOf(s = state(), day = today(), basics = null) {
  const min = minutesOf(s), due = dueCards(s).filter((c) => DRILLS[c.k]).length, k = drillOf(s, day), game = s.games.filter((g) => !g.seen).at(-1), list = did(s, day), weekend = [0, 6].includes(new Date(`${day}T12:00:00`).getDay()), played = s.ledger.some((g) => g.day === day)
  return [
    cardsOf(s, day, min.cards, due, list, basics),
    { key: "drill", min: min.drill, name: `${DRILLS[k].g === "hand" ? "做牌" : "防守"}：${DRILLS[k].name}`, href: `#/set/drill-${k}`, done: list.includes("drill") },
    { key: "mind", min: min.mind, name: "三道博弈题", href: "#/set/mind", done: list.includes("mind") },
    { key: "look", min: min.look, name: game ? "把没看完的那场复盘完" : "和电脑打几局", href: game ? `#/review/${game.id}` : "#/play", done: list.includes("look") || (!game && played) },
    ...(weekend ? [{ key: "out", min: 0, name: "周末：站外打两场半庄，各复盘三手", href: "#/outside", done: s.outside.filter((x) => x.day === day).length >= 2 }] : []),
  ].filter((x) => x.min || x.key === "out")
}
