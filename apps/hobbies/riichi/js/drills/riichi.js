// 立直还是默听。场面来自电脑牌局，打点由内核算；理由清楚的才拿来出题，写「参考」。
import { discards } from "../rules/shape.js"
import { counts } from "../rules/scene.js"
import { kindOf, tileOf } from "../rules/tiles.js"
import { outcomes } from "../rules/value.js"
import { foesOf, scan, see } from "./deal.js"
import { T } from "./common.js"

const avg = (list, f) => { const n = list.reduce((a, x) => a + x.left, 0); return n ? list.reduce((a, x) => a + x.left * f(x), 0) / n : 0 }
export function tenpai(s, k, rules) {
  const { c, n, held, seen } = counts(s), row = discards(c, n, { held, seen }).find((r) => r.discard === k), tiles = [...s.hand, ...(s.drawn ? [s.drawn] : [])]
  tiles.splice(tiles.findIndex((t) => kindOf(t) === k), 1)
  const list = outcomes({ tiles, melds: s.melds?.[0] ?? [] }, { seat: s.seat, round: s.wind, dora: s.dora }, rules, seen).filter((x) => x.left)
  return { total: row.total, kinds: row.kinds, ready: list.length > 0 && list.every((x) => x.ron.ok), some: list.some((x) => x.ron.ok), dama: avg(list, (x) => (x.ron.ok ? x.ron.pay.total : 0)), riichi: avg(list, (x) => x.riichi?.pay?.total ?? 0), low: Math.min(...list.map((x) => (x.ron.ok ? x.ron.pay.total : 0))), high: Math.min(...list.map((x) => x.riichi?.pay?.total ?? 0)) }
}
// 每一类：该怎么选、最关键的理由、讲解、条件变成什么就反过来
export function judgeReady({ total, ready, some, low, high }, { left, rank, last, foes, gap, mine }) {
  if (left < 8) return null
  // 和完要有人到 30000 点，牌局才结束；还差一点的场面不拿来说「和了就结束」
  if (last && rank === 1 && mine + low < 30000) return null
  if (last && rank === 1) return ready ? { why: "ahead", right: 1, key: "你已经第一，和什么都行，不用再押 1000 点", text: `最后一局领先 ${gap} 点。默听 ${low} 点就能结束，立直反而要押 1000 点，还不能再躲。`, flip: "如果默听没有役，和不了，那就只好立直或者先不听。" } : null
  if (ready && low >= 7700) return { why: "rich", right: 1, key: `默听就有 ${low} 点，已经够大`, text: `不立直也有 ${low} 点。不出声，别人更容易打出来。`, flip: "如果默听只有两三千点，立直能多出一倍，就该立直。" }
  if (foes) return null
  if (left < 14 && ready) return { why: "late", right: 1, key: "只剩两三巡，立直多半来不及自摸", text: `牌山只剩 ${left} 张。这时立直，1000 点多半收不回来，默听还能随时停。`, flip: "如果还有七八巡，就立直。" }
  if (!some && total > 4) return { why: "must", right: 0, key: "默听没有役，别人打出来也和不了", text: `没有役，默听时荣和不了。立直以后还能和 ${total} 张，至少 ${high} 点。`, flip: "如果最后一局你已经领先，就不必押上 1000 点，可以换一种听法。" }
  if (ready && total > 4 && low <= 3900 && high >= low * 1.5) return { why: "raise", right: 0, key: `听得好，立直从 ${low} 点变成 ${high} 点`, text: `还能和 ${total} 张，又才 ${low} 点。立直多一番，还有一发和里宝牌，值得押 1000 点。`, flip: `如果默听就有 7700 点以上，或者最后一局已经够了，就默听。` }
  return null
}
// 最后一局的四家点数：有一家刚过 30000，加起来正好十万
function closing(r) {
  const a = r.int(12) * 100, b = r.int(10) * 100
  return r.shuffle([29500 + a, 26500 - a + b, 22800 - b, 21200])
}
export function make(r, level = 1, rules) {
  const want = level === 1 ? r.pick(["must", "rich", "raise"]) : r.pick(["ahead", "late", "rich", "raise", "must"]), end = want === "ahead"
  // 最后一局、自己领先的场面，点数直接设好
  const setup = end ? { wind: 1, kyoku: 3, scores: closing(r) } : {}
  return scan(r, rules, { setup, levels: ["easy", "normal", "easy", "normal"], turn(g, { p: me, riichi }) {
    if (!riichi.length) return
    const { raw, s } = see(g, me), mine = s.scores[0], rest = s.scores.slice(1), rank = 1 + rest.filter((x) => x >= mine).length, last = s.wind === 1 && g.setup.kyoku === 3
    return riichi.flatMap((k) => {
      const w = tenpai(s, k, rules), a = w.total && judgeReady(w, { left: g.left, rank, last, foes: foesOf(g, me).length, gap: mine - Math.max(...rest), mine })
      if (!a || a.why !== want || riichi.some((x) => x !== k && tenpai(s, x, rules).total > w.total)) return []
      const decoys = { must: ["听得好，可以慢慢等", "怕别人看出来你听牌了"], raise: ["不立直，别人更容易打出来", "立直以后不能换牌，所以都别立直"], rich: ["立直一定更大，多一番是一番", "听牌了就该让大家知道"], ahead: ["最后一局，立直能吓住别人", "领先了，还想再多拿一点"], late: ["快流局了，立直能多一番", "反正没人立直，押 1000 点没关系"] }[a.why]
      return [{ form: "choice", kind: "参考", level, scene: raw, ask: `打${T(k)}就听牌，还能和${w.kinds.filter((x) => x.left).map((x) => T(x.kind)).join("")}，一共 ${w.total} 张。立直，还是默听？`, options: ["立直", "默听"], right: a.right, why: { ask: "最关键的理由是？", options: [a.key, ...decoys], right: 0 }, say: { "*": a.text }, flip: a.flip, tag: a.right ? "没算点差" : "忘了役", reason: a.why, cut: tileOf(k) }]
    })
  } })
}
