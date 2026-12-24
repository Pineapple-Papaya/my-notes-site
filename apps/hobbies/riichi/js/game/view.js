// 从某一家的座位看过去，桌上能看见什么。电脑只拿得到这一份，看不见别人的手牌和牌山。
// 位置都换成相对的：0 自己、1 下家、2 对家、3 上家
import { sortTiles } from "../rules/tiles.js"

export function viewOf(g, me) {
  const at = (pos) => g.seats[(me + pos) % 4], own = at(0), all = [0, 1, 2, 3]
  const want = g.wants.find((o) => o.p === me)
  return {
    wind: g.setup.wind, kyoku: g.setup.kyoku, honba: g.honba, sticks: g.sticks, seat: g.windOf(me), left: g.left, dora: g.dora, quiet: g.quiet,
    now: (g.turn - me + 4) % 4,
    scores: all.map((pos) => g.scores[(me + pos) % 4]),
    hand: sortTiles(own.hand), drawn: own.drawn,
    melds: all.map((pos) => at(pos).melds.map((m) => ({ type: m.type, tiles: m.tiles.slice(), from: m.from }))),
    river: all.map((pos) => at(pos).river.map((x) => ({ ...x }))),
    riichi: all.map((pos) => at(pos).riichi), riichiAt: all.map((pos) => at(pos).riichiAt),
    // 每一家立直以后，别人打过、没被和的牌
    passed: all.map((pos) => passedOf(g, (me + pos) % 4)),
    missed: { turn: own.missTurn.slice(), riichi: own.missRiichi.slice() },
    order: (me - 0 + 4) % 4, // 自己是第几位玩家，同点时比谁离起家近
    want: want ? optionsOf(want, me) : null,
  }
}
function passedOf(g, p) {
  const s = g.seats[p]
  if (!s.riichi) return []
  const out = []
  let on = false
  for (const e of g.events) {
    if (e.type === "discard" && e.p === p && e.riichi) on = true
    else if (on && e.type === "discard" && e.p !== p) out.push(e)
  }
  // 刚打出来、还没人决定要不要的那张，先不算
  if (g.wants[0]?.kind === "claim" && out.at(-1) && g.pending?.how === "discard" && out.at(-1).t === g.pending.t && out.at(-1).p === g.pending.from) out.pop()
  return out.map((e) => e.t)
}
function optionsOf(o, me) {
  if (o.kind === "turn") return { kind: "turn", discard: o.discard, riichi: o.riichi, ankan: o.ankan, add: o.add, tsumo: brief(o.tsumo), nine: o.nine }
  return { kind: "claim", t: o.t, from: (o.from - me + 4) % 4, how: o.how, ron: brief(o.ron), pon: o.pon, chi: o.chi, kan: o.kan }
}
// 自己这手牌值多少，自己当然算得出来
const brief = (r) => r && { han: r.han, fu: r.fu, times: r.times, base: r.pay.base, total: r.pay.total, yaku: r.yaku.map((y) => y.name) }
