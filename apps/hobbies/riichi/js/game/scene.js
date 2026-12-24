// 把打到一半的牌局写成题目用的那种场景（和 data/ 里手写的一样），牌桌能画、内核能算、也能存进文件。
import { sortTiles } from "../rules/tiles.js"
import { roundName } from "./engine.js"
import { viewOf } from "./view.js"

const short = (tiles) => { let out = "", suit = ""; for (const t of sortTiles(tiles)) { if (suit && t[1] !== suit) out += suit; out += t[0]; suit = t[1] } return out + suit }
export { short }
const token = (x) => `${x.t}${x.drop ? "_" : ""}${x.riichi ? "r" : ""}${x.gone ? "x" : ""}`

// 第几巡：轮到自己打，是要打的第几张；别人在打、或者等着要不要鸣，是自己打过几张
export const turnOf = (g, me) => { const n = g.seats[me].river.length, [w] = g.wants; return w?.kind === "turn" && w.p === me ? n + 1 : w?.kind === "claim" ? Math.max(1, n) : n }
export function sceneOf(g, me, { just = false } = {}) {
  const v = viewOf(g, me), out = { view: "full", round: roundName(g.setup), seat: v.seat, dora: short(v.dora), hand: short(v.hand) }
  if (v.drawn) out.drawn = v.drawn
  out.river = v.river.map((r, pos) => r.map((x, i) => token(x) + (just && !x.gone && pos === (g.pending.from - me + 4) % 4 && i === r.length - 1 ? "*" : "")).join(" "))
  if (v.melds.some((m) => m.length)) out.melds = v.melds.map((list) => list.map((m) => ({ type: m.type, t: m.tiles.reduce((s, t, i) => s + (i && m.tiles[i - 1][1] === t[1] ? t[0] : (i ? m.tiles[i - 1][1] : "") + t[0]), "") + m.tiles.at(-1)[1], from: m.from })))
  if (v.riichi.some(Boolean)) (out.riichi = v.riichi.map((x) => (x ? 1 : 0))), (out.passedBy = v.passed.map((x) => x.join("")))
  Object.assign(out, { scores: v.scores, left: v.left, turn: turnOf(g, me), now: v.now })
  if (v.honba) out.honba = v.honba
  if (v.sticks) out.sticks = v.sticks
  return out
}
