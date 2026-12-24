// 从电脑打的牌局里找题：随机开一局，每走一步都看一眼，合适的场面收起来，最后随机挑一个。
import { firstSetup, Round } from "../game/engine.js"
import { answer } from "../game/run.js"
import { sceneOf } from "../game/scene.js"
import { openScene } from "../rules/scene.js"

export const WHO = ["你", "下家", "对家", "上家"]
// 四家的点数随便错开一些，加起来还是 100000
export function someScores(r, wide = 6) {
  const d = [0, 1, 2].map(() => (r.int(2 * wide + 1) - wide) * 900 + r.int(5) * 100)
  return [...d.map((x) => 25000 + x), 25000 - d.reduce((a, b) => a + b, 0)]
}
class Peek extends Round {
  // 有人打出牌、还没人回答之前，先给出题的人看一眼（包括和不了的人和原因）
  settleClaims(answers) { this.onOffer?.(this); super.settleClaims(answers) }
}
export function scan(r, rules, { turn, offer, over, setup = {}, levels, pass = 0, deal }) {
  const seed = r.int(2 ** 31), g = new Peek({ ...firstSetup(seed, rules), kyoku: r.int(3), wind: r.int(2), scores: someScores(r), ...setup }, rules, ...(deal ? [deal(seed, rules)] : [])), found = [], skip = r.next()
  if (offer) g.onOffer = (x) => found.push(...[offer(x)].flat().filter(Boolean))
  while (!g.over) {
    if (turn && g.wants[0].kind === "turn") found.push(...[turn(g, g.wants[0])].flat().filter(Boolean))
    // pass：有时故意放过能和的牌，好出振听的题
    g.reply(Object.fromEntries(g.wants.map((o) => [o.p, o.ron && pass && (skip * 997 * (g.left + 1)) % 1 < pass ? { type: "pass" } : answer(g, o.p, levels?.[o.p] ?? "normal", rules, "east")])))
  }
  if (over) found.push(...[over(g)].flat().filter(Boolean))
  return found.length ? { ...r.pick(found), print: `deal-${seed}-${found.length}` } : null
}
export const foesOf = (g, me) => [1, 2, 3].filter((pos) => g.seats[(me + pos) % 4].riichi)
export const see = (g, me, opts) => { const raw = sceneOf(g, me, opts); return { raw, s: openScene(raw) } }
export const listWho = (who) => who.map((w) => WHO[w]).join("和")
