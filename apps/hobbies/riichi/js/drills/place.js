// 抢顺位：最后一局，差几点、要多少点。所有能拿到的点数都由内核列出来，再挑最小的那个。
import { payText, settle } from "../rules/score.js"

const RULES = { counted: true }
const RANK = ["第一", "第二", "第三", "第四"]
// 平常能见到的荣和点数（1 番到满贯以上），从小到大。wide 为真时连少见的高符也算
export function ronValues(dealer, wide = true) {
  const out = new Set()
  for (let han = 1; han < 14; han++) for (const fu of wide ? [25, 30, 40, 50, 60, 70, 80, 90, 100, 110] : [25, 30, 40, 50]) {
    if ((fu === 25 && han < 2) || (fu === 110 && han < 2)) continue
    out.add(settle({ han, fu, dealer, tsumo: false }, RULES).ron)
  }
  return [...out].sort((a, b) => a - b)
}
export function tsumoValues(dealer) {
  const seen = new Map()
  for (let han = 1; han < 14; han++) for (const fu of [20, 25, 30, 40, 50, 60, 70]) {
    if ((fu === 20 && han < 2) || (fu === 25 && han < 3)) continue
    const p = settle({ han, fu, dealer, tsumo: true }, RULES)
    seen.set(payText(p), p)
  }
  return [...seen.values()].sort((a, b) => a.total - b.total)
}
// 位置都相对自己：0 自己、1 下家、2 对家、3 上家；order 是自己的座位号（0 起家），同点时离起家近的在前
const ranks = (scores, order) => [0, 1, 2, 3].map((p) => 1 + [0, 1, 2, 3].filter((q) => q !== p && (scores[q] > scores[p] || (scores[q] === scores[p] && (order + q) % 4 < (order + p) % 4))).length)
export function after({ scores, honba = 0, sticks = 0, seat }, how) {
  const s = scores.slice(), dealer = (4 - seat) % 4
  if (how.type === "ron") { const v = how.value + honba * 300; s[0] += v + sticks * 1000; s[how.from] -= v }
  if (how.type === "tsumo") {
    const { pay } = how
    let got = 0
    for (const p of [1, 2, 3]) { const x = (seat === 0 ? pay.each : p === dealer ? pay.dealer : pay.child) + honba * 100; s[p] -= x; got += x }
    s[0] += got + sticks * 1000
  }
  if (how.type === "draw") { const n = how.ready.filter(Boolean).length; if (n > 0 && n < 4) how.ready.forEach((x, p) => (s[p] += x ? 3000 / n : -3000 / (4 - n))) }
  return s
}
export const rankOf = (scores, order) => ranks(scores, order)[0]
// 要升到第 goal 名，各种和法至少要多少
export function needs(at, goal, order) {
  const ok = (how) => rankOf(after(at, how), order) <= goal, dealer = at.seat === 0
  return {
    ron: Object.fromEntries([1, 2, 3].map((from) => [from, ronValues(dealer).find((value) => ok({ type: "ron", from, value })) ?? null])),
    tsumo: tsumoValues(dealer).find((pay) => ok({ type: "tsumo", pay })) ?? null,
  }
}
// 要超过某一家，至少要多少：荣别家时他的点数不动，直击时他也掉，自摸时他也要付。
// 和「升一位」不一样：荣第一名打的牌，可能把第一名打到自己后面，那时超过的不是眼前这一家
export function toPass(at, target, order) {
  const dealer = at.seat === 0, ahead = (how) => { const s = after(at, how); return s[0] > s[target] || (s[0] === s[target] && order % 4 < (order + target) % 4) }, ron = (from) => ronValues(dealer).find((value) => ahead({ type: "ron", from, value })) ?? null
  return { other: ron([1, 2, 3].find((p) => p !== target)), direct: ron(target), tsumo: tsumoValues(dealer).find((pay) => ahead({ type: "tsumo", pay })) ?? null }
}
const nth = (r, n) => r.int(n)
// 最后一局的一问：荣别家（或直击）至少要多少点才能升一位。陪练和复盘用真的点数来问
export function goalAsk(at, order) {
  const rank = rankOf(at.scores, order)
  if (rank === 1) return null
  const target = [1, 2, 3].find((p) => ranks(at.scores, order)[p] === rank - 1), from = [1, 2, 3].find((p) => p !== target), { other: value, direct } = toPass(at, target, order), all = ronValues(at.seat === 0, false), i = all.indexOf(value), gap = at.scores[target] - at.scores[0]
  if (!value || i < 0) return null
  const list = (i ? [all[i - 1], value, all[i + 1]] : [value, all[1], all[2]]).filter(Boolean), a = after(at, { type: "ron", from, value })
  return { rank, ask: `最后一局，你${RANK[rank - 1]}，差${["", "下家", "对家", "上家"][target]} ${gap} 点。荣别家，至少要多少点才能超过他？`, options: list.map(String), right: list.indexOf(value), text: `荣别家 ${value} 点：你变 ${a[0]}，他还是 ${a[target]}${a[0] === a[target] ? "，同点时你离起家近，排在前面" : ""}。${direct && direct < value ? `直击他的话，${direct} 点就够。` : ""}` }
}
export function make(r, level = 1) {
  // 最后一局：南四局的庄家坐 3 号位。自己不是庄家时更常见
  const seat = level === 1 ? 1 + nth(r, 3) : nth(r, 4), order = (3 + seat) % 4, honba = level > 1 ? nth(r, 3) : 0, sticks = level > 1 ? nth(r, 3) : 0
  // 四家咬得很紧时，领先的和一次小的也到不了 30000 点
  const tight = level === 3 && nth(r, 5) === 0, base = [0, 0, 0].map(() => (tight ? 25000 + (nth(r, 41) - 28) * 100 : 25000 + (nth(r, 25) - 12) * 900 + nth(r, 5) * 100)), scores = [...base, 100000 - sticks * 1000 - base.reduce((a, b) => a + b, 0)]
  if (scores.some((x) => x < 3000 || x > 52000)) return null
  const at = { scores, honba, sticks, seat }, rank = rankOf(scores, order)
  if (rank === 1) return level < 3 ? null : lead(r, at, order)
  const goal = rank - 1, target = [1, 2, 3].find((p) => ranks(scores, order)[p] === goal), gap = scores[target] - scores[0]
  if (gap < 700 || gap > 11000) return null
  const need = toPass(at, target, order), foe = ["", "下家", "对家", "上家"][target], dealer = seat === 0
  const scene = { view: "score", round: "南四局", seat, wind: 1, scores, ...(honba ? { honba } : {}), ...(sticks ? { sticks } : {}) }
  const extra = [honba && `${honba} 本场 ${honba * 300}`, sticks && `供托 ${sticks * 1000}`].filter(Boolean).join("、")
  const kind = level === 1 ? r.pick(["ron", "direct"]) : level === 2 ? r.pick(["ron", "direct", "tsumo"]) : r.pick(["tsumo", "draw", "ron"])
  const intro = `最后一局，你${RANK[rank - 1]}，差${foe} ${gap} 点。`
  if (kind === "draw") return drawn(r, at, order, scene, intro)
  const reason = kind
  if (kind === "tsumo") {
    const list = tsumoValues(dealer), i = list.findIndex((p) => payText(p) === payText(need.tsumo ?? list[0]))
    if (!need.tsumo || i < 1 || need.tsumo.total > 12000) return null
    // 自摸时四家都动：确认「超过他」和「升一位」是同一个数，不是的就不出这一题
    if (payText(needs(at, goal, order).tsumo) !== payText(need.tsumo)) return null
    const pick = [...new Set([i - 1, i, i + 1])].filter((x) => list[x]).slice(0, 3), a = after(at, { type: "tsumo", pay: list[i] }), b = after(at, { type: "tsumo", pay: list[i - 1] })
    return { form: "choice", kind: "正解", level, scene, tag: "没算点差", reason, ask: `${intro}自摸至少要多少，才能升一位？`, options: pick.map((x) => payText(list[x])), right: pick.indexOf(i), print: `t${scores.join()}${seat}`,
      say: { "*": { text: `自摸时他也要付${extra ? `，${extra} 也归你` : ""}。`, scores: [[payText(list[i]), a[0], a[target]], [payText(list[i - 1]), b[0], b[target]]] } } }
  }
  // 只用 30、40 符和满贯这些常见的点数出题；少见的高符正好卡在中间时，就不出这一题
  const direct = kind === "direct", from = direct ? target : [1, 2, 3].find((p) => p !== target), value = direct ? need.direct : need.other, all = ronValues(dealer, false), i = all.indexOf(value)
  if (!value || i < 1 || value > 12000) return null
  const list = [all[i - 1], value, all[i + 1]].filter((x) => x !== undefined), a = after(at, { type: "ron", from, value }), tie = a[0] === a[target] ? "同点，你离起家近，排在前面" : "够了"
  return { form: "choice", kind: "正解", level, scene, tag: "没算点差", reason, ask: `${intro}${direct ? `直击${foe}` : `荣别家`}，至少要多少点才能超过他？`, options: list.map(String), right: list.indexOf(value), print: `r${from}${scores.join()}${seat}`,
    say: { "*": `${direct ? `直击时他少、你多，差距一次缩小两份。` : `荣别家，${foe}的点数不动，全靠你自己追。`}和 ${value}${extra ? `，再加${honba ? " " : ""}${extra}` : ""}：你变 ${a[0]}，他${direct ? "变" : "还是"} ${a[target]}，${tie}。` } }
}
// 流局以后谁升谁降
function drawn(r, at, order, scene, intro) {
  const ready = [r.int(2) === 1, r.int(2) === 1, r.int(2) === 1, r.int(2) === 1], n = ready.filter(Boolean).length
  if (!n || n === 4) return null
  const next = after(at, { type: "draw", ready }), was = rankOf(at.scores, order), now = rankOf(next, order), who = ["你", "下家", "对家", "上家"]
  if (was === now && r.int(3)) return null
  return { form: "choice", kind: "正解", level: 3, scene, tag: "没算点差", reason: "draw", print: `d${at.scores.join()}${ready.join()}`, ask: `${intro}这局流局，听牌的是${ready.flatMap((x, p) => (x ? [who[p]] : [])).join("、").replace(/、(?=[^、]*$)/, "和")}。算完听牌料，你第几？`, options: RANK, right: now - 1,
    say: { "*": `没听牌的一共付 3000，听牌的平分：听牌各得 ${3000 / n}，没听各付 ${3000 / (4 - n)}。你变成 ${next[0]}，${RANK[now - 1]}。` } }
}
// 领先时：和一次小的能不能结束。第一名不到 30000 点会西入
function lead(r, at, order) {
  const value = r.pick(ronValues(at.seat === 0, false).filter((x) => x < 4000)), from = 1 + r.int(3), next = after(at, { type: "ron", from, value }), top = Math.max(...next), first = rankOf(next, order) === 1
  if (at.seat === 0 || (top >= 30000 && r.int(3)) || !first) return null
  const over = top >= 30000
  return { form: "choice", kind: "正解", level: 3, scene: { view: "score", round: "南四局", seat: at.seat, wind: 1, scores: at.scores, ...(at.honba ? { honba: at.honba } : {}), ...(at.sticks ? { sticks: at.sticks } : {}) }, tag: "没算点差", reason: "lead", bucket: over ? "end" : "west", print: `l${at.scores.join()}${value}`,
    ask: `最后一局，你第一。荣和${["", "下家", "对家", "上家"][from]} ${value} 点，牌局就结束了吗？`, options: ["结束", "还要西入"], right: over ? 0 : 1, say: { "*": `和完你有 ${next[0]} 点。${over ? "到了 30000，直接结束，你第一。" : "没有人到 30000 点，还要接着打西场。"}` } }
}
