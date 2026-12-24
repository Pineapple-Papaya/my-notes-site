// 让电脑把牌打下去：谁该做决定，就把他看得见的那一份交给他。
import { firstSetup, finals, nextRound, Round } from "./engine.js"
import { decide } from "./bot.js"
import { viewOf } from "./view.js"

export const answer = (g, p, level, rules, length) => decide(viewOf(g, p), { level, rules, length })
// 所有人都由电脑来打；levels[p] 是每个人的档次。until 返回真就停；ask 可以换成别的脑子
export function runRound(g, levels, rules, length, until, ask = answer) {
  while (!g.over && !until?.(g)) g.reply(Object.fromEntries(g.wants.map((o) => [o.p, ask(g, o.p, levels[o.p], rules, length)])))
  return g
}
export function runGame(seed, levels, rules, length = "east", ask) {
  const rounds = []
  let setup = firstSetup(seed, rules)
  for (;;) {
    const g = runRound(new Round(setup, rules), levels, rules, length, null, ask)
    rounds.push(g)
    const next = nextRound(setup, g.over, rules, length)
    if (next.end) return { rounds, final: finals(g.over.scores, g.over.sticks, rules), end: next.end }
    setup = next.setup
  }
}
