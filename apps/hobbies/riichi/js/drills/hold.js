// 守到底：从别人立直开始，一巡一巡打到流局。牌局由种子和前面的动作重放出来。
import { firstSetup, replay, Round } from "../game/engine.js"
import { answer, runRound } from "../game/run.js"
import { sceneOf } from "../game/scene.js"
import { dangerAll, openScene, riichiOf } from "../rules/scene.js"
import { shanten } from "../rules/shape.js"
import { countOf, kindOf } from "../rules/tiles.js"

// 另外三家怎么走。练的是自己弃和，所以别人不再吃碰杠，摸牌的顺序就不会乱
export const others = (g, me, rules) => Object.fromEntries(g.wants.filter((o) => o.p !== me).map((o) => {
  const a = answer(g, o.p, "normal", rules, "east")
  return [o.p, (o.kind === "claim" && a.type !== "ron") || a.type === "ankan" || a.type === "add" ? (o.kind === "claim" ? { type: "pass" } : { type: "discard", t: o.discard.includes(g.seats[o.p].drawn) ? g.seats[o.p].drawn : o.discard[0], drawn: true }) : a]
}))
// 当时手里每张牌对所有立直的人有多危险，从安全到危险
export function judgeStep(g, me) {
  const s = openScene(sceneOf(g, me)), who = riichiOf(s), all = dangerAll(s, who), c = countOf([...s.hand, ...(s.drawn ? [s.drawn] : [])])
  const rows = c.flatMap((n, k) => (n ? [{ kind: k, n, rate: all[k].rate, each: all[k].each }] : [])).sort((a, b) => a.rate - b.rate || b.n - a.n)
  return { s, who, rows, low: rows[0].rate }
}
// 照着最安全的打：一样安全就先打有两张以上的
export function safeMove(g, me) {
  const { s, rows, low } = judgeStep(g, me), top = rows.filter((r) => r.rate - low < 0.5).sort((a, b) => b.n - a.n)[0]
  const t = s.drawn && kindOf(s.drawn) === top.kind ? s.drawn : s.hand.find((x) => kindOf(x) === top.kind)
  return { type: "discard", t, drawn: t === s.drawn }
}
export function make(r, level = 1, rules) {
  const seed = r.int(2 ** 31), setup = { ...firstSetup(seed, rules), kyoku: r.int(4) }
  const g = runRound(new Round(setup, rules), ["normal", "normal", "normal", "normal"], rules, "east", (x) => x.wants[0].kind === "turn" && x.seats.some((s) => s.riichi))
  if (g.over || g.seats.some((s) => s.melds.length)) return null
  const at = g.seats.findIndex((s) => s.riichi), turn = g.seats[at].river.length
  if (turn < 5 || turn > 10) return null
  // 从立直的下一家算起，挑一个手里还没听牌、又有现物的人来守
  const me = [1, 2, 3].map((i) => (at + i) % 4).find((p) => { const s = g.seats[p], c = countOf(s.hand); return shanten(c, 0, c.slice()) > 0 && s.hand.some((t) => g.seats[at].river.some((x) => kindOf(x.t) === kindOf(t))) })
  if (me === undefined) return null
  const start = g.actions.slice(), t = replay(setup, rules, start)
  let steps = 0, hard = 0
  while (!t.over) {
    if (t.wants[0].kind === "turn" && t.wants[0].p === me) { const { low } = judgeStep(t, me); hard += low > 1.5; steps++; t.reply({ [me]: safeMove(t, me) }) }
    else t.reply(others(t, me, rules))
  }
  // 1 级一直有安全牌；2 级会有安全牌用完的时候
  if (t.over.type !== "draw" || steps < 7 || (level === 1 ? hard > 0 : hard < 1 || hard > 4)) return null
  return { form: "hold", kind: "正解", level, play: { setup, actions: start, me }, ask: `${["", "下家", "对家", "上家"][(at - me + 4) % 4]}立直了，你不打算进攻。一直守到流局。`, print: `hold-${seed}`, steps }
}
