// 能不能和：别人打出一张能凑成的牌，看有没有役、是不是振听。
import { scan, see, WHO } from "./deal.js"
import { T } from "./common.js"

const OPTIONS = ["能和", "不能，没有役", "不能，振听"]
export function make(r, level = 1, rules) {
  const want = r.pick([0, 0, 1, 1, 2, 2])
  return scan(r, rules, { pass: want === 2 ? 0.7 : 0, offer: (g) => g.all.map((o) => {
    const why = o.why.ron, kind = o.ron ? 0 : !why ? -1 : why === "没有役" ? 1 : 2
    if (kind !== want || o.how !== "discard") return null
    const { raw } = see(g, o.p, { just: true }), s = g.seats[o.p], open = !g.closed(o.p), from = WHO[(o.from - o.p + 4) % 4], doras = o.ron?.bonus.length
    // 1 级不出「只有一发、河底」这种要看时机的役
    if (kind === 0 && level === 1 && o.ron.yaku.every((y) => ["一发", "河底", "海底", "岭上开花", "抢杠"].includes(y.name))) return null
    const names = o.ron?.yaku.map((y) => y.name).join("、")
    const text = kind === 0 ? `能和，有${names}。${doras ? "宝牌只加番。" : ""}`
      : kind === 1 ? (open ? "吃碰以后，立直和平和都不算了，剩下的牌里又没有别的役。" : "没有立直，牌里也没有别的役，凑齐了也不能荣和。自摸可以。")
        : why.includes("自己打过") ? `振听。你听的${o.why.kinds.map(T).join("")}，自己打过，所以听的牌一张都不能荣和，只能自摸。` : why.includes("立直后") ? `你立直以后，已经有人打过${o.why.kinds.map(T).join("")}，你没有和。从那时起只能自摸。` : `同一巡里刚放过${o.why.kinds.map(T).join("")}。要等自己再摸一张，才能荣和。`
    const melds = s.melds.length
    return { form: "choice", kind: "正解", level, scene: { ...raw, note: s.riichi ? "你已经立直" : melds ? "" : "你没有立直" }, ask: `${s.riichi ? "你已经立直。" : ""}${from}打出${T(o.t)}，你能和吗？`, options: OPTIONS, right: kind, tag: kind === 1 ? "忘了役" : "忘了振听", say: { "*": text }, want: { ok: kind === 0 } }
  }) })
}
