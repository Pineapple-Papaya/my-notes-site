// 役、番、符、点数。拆法不止一种时，自动选点数最高的。
import { isEdge, kindOf } from "./tiles.js"
import { isOrphans, isPairs, splits } from "./shape.js"

const DRAGON = { 31: "白", 32: "发", 33: "中" }
const GREEN = new Set([19, 20, 21, 23, 25, 32]) // 二三四六八条和发
const honor = (k) => k >= 27
const upTo = (n, unit) => Math.ceil(n / unit) * unit

// 宝牌指示牌的下一张才是宝牌
export function doraOf(indicator) {
  const k = kindOf(indicator)
  if (k < 27) return k % 9 === 8 ? k - 8 : k + 1
  return k < 31 ? 27 + ((k - 26) % 4) : 31 + ((k - 30) % 3)
}

// ---------- 点数 ----------
export function settle({ han, fu, times = 0, dealer, tsumo, honba = 0 }, rules) {
  let base = Math.min(fu * 2 ** (2 + han), 2000), level = ""
  if (times) (base = 8000 * times), (level = times === 1 ? "役满" : times === 2 ? "双倍役满" : `${times} 倍役满`)
  else if (han >= 13) (base = rules.counted ? 8000 : 6000), (level = rules.counted ? "累计役满" : "三倍满")
  else if (han >= 11) (base = 6000), (level = "三倍满")
  else if (han >= 8) (base = 4000), (level = "倍满")
  else if (han >= 6) (base = 3000), (level = "跳满")
  else if (han === 5 || base === 2000 || (rules.roundUp && base === 1920)) (base = 2000), (level = "满贯")
  if (!tsumo) {
    const ron = upTo(base * (dealer ? 6 : 4), 100)
    return { base, level, ron, total: ron + honba * 300 }
  }
  const big = upTo(base * 2, 100), small = upTo(base, 100)
  return dealer
    ? { base, level, each: big, total: (big + honba * 100) * 3 }
    : { base, level, dealer: big, child: small, total: big + small * 2 + honba * 300 }
}
// 自摸写成 700/1300，庄家自摸写成 1300 全员
export const payText = (p) => (p.ron ? `${p.ron}` : p.each ? `${p.each} 全员` : `${p.child}/${p.dealer}`)

// ---------- 役 ----------
// 每条是 [名字, 门清几番, 鸣牌后几番（0 表示不算）, 成立条件]
const run = (b) => b.type === "run", three = (b) => b.type !== "run"
const sameRuns = (h) => {
  const n = {}
  for (const b of h.blocks) if (run(b)) n[b.kind] = (n[b.kind] ?? 0) + 1
  return Object.values(n).reduce((a, x) => a + (x >> 1), 0)
}
const inThreeSuits = (h, test) => h.blocks.some((b) => b.kind < 9 && test(b) && [9, 18].every((d) => h.blocks.some((x) => test(x) && x.kind === b.kind + d)))
const edgeBlock = (b) => (run(b) ? b.kind % 9 === 0 || b.kind % 9 === 6 : isEdge(b.kind))
const closedThrees = (h) => h.blocks.filter((b) => three(b) && !b.open && !b.byRon).length
const suitsOf = (h) => new Set(h.kinds.filter((k) => !honor(k)).map((k) => Math.floor(k / 9))).size
export const isYakuPair = (k, seat, round) => k >= 31 || k === 27 + seat || k === 27 + round

export const YAKU = [
  ["双立直", 2, 0, (h) => h.riichi === 2],
  ["立直", 1, 0, (h) => h.riichi === 1],
  ["一发", 1, 0, (h, r) => h.riichi && h.ippatsu && r.ippatsu],
  ["门清自摸", 1, 0, (h) => h.tsumo],
  ["岭上开花", 1, 1, (h) => h.rinshan],
  ["抢杠", 1, 1, (h) => h.chankan],
  ["海底摸月", 1, 1, (h) => h.last && h.tsumo && !h.rinshan],
  ["河底捞鱼", 1, 1, (h) => h.last && !h.tsumo],
  ["平和", 1, 0, (h) => h.blocks.length === 4 && h.blocks.every(run) && h.wait === "两面" && !isYakuPair(h.pair, h.seat, h.round)],
  ["断幺", 1, 1, (h, r) => h.kinds.every((k) => !isEdge(k)) && (h.closed || r.openTanyao)],
  ["一杯口", 1, 0, (h) => sameRuns(h) === 1],
  ["自风", 1, 1, (h) => h.blocks.some((b) => b.kind === 27 + h.seat)],
  ["场风", 1, 1, (h) => h.blocks.some((b) => b.kind === 27 + h.round)],
  ["白", 1, 1, (h) => h.blocks.some((b) => b.kind === 31)],
  ["发", 1, 1, (h) => h.blocks.some((b) => b.kind === 32)],
  ["中", 1, 1, (h) => h.blocks.some((b) => b.kind === 33)],
  ["七对子", 2, 0, (h) => h.form === "pairs"],
  ["三色同顺", 2, 1, (h) => inThreeSuits(h, run)],
  ["一气通贯", 2, 1, (h) => [0, 9, 18].some((s) => [0, 3, 6].every((d) => h.blocks.some((b) => run(b) && b.kind === s + d)))],
  ["混全带幺九", 2, 1, (h) => h.blocks.length === 4 && h.blocks.some(run) && h.blocks.every(edgeBlock) && isEdge(h.pair) && h.kinds.some(honor)],
  ["对对和", 2, 2, (h) => h.blocks.length === 4 && h.blocks.every(three)],
  ["三暗刻", 2, 2, (h) => closedThrees(h) === 3],
  ["三色同刻", 2, 2, (h) => inThreeSuits(h, three)],
  ["三杠子", 2, 2, (h) => h.blocks.filter((b) => b.type === "kan").length === 3],
  ["混老头", 2, 2, (h) => h.kinds.every(isEdge)],
  ["小三元", 2, 2, (h) => h.pair >= 31 && h.blocks.filter((b) => b.kind >= 31).length === 2],
  ["二杯口", 3, 0, (h) => sameRuns(h) === 2],
  ["纯全带幺九", 3, 2, (h) => h.blocks.length === 4 && h.blocks.some(run) && h.blocks.every(edgeBlock) && isEdge(h.pair) && !h.kinds.some(honor)],
  ["混一色", 3, 2, (h) => suitsOf(h) === 1 && h.kinds.some(honor)],
  ["清一色", 6, 5, (h) => suitsOf(h) === 1 && !h.kinds.some(honor)],
]

// 役满：[名字, 倍数（双倍的在天凤规则里只算一倍）, 成立条件]。同一行里后面的更大，会盖掉前面的
const winds = (h) => h.blocks.filter((b) => b.kind >= 27 && b.kind < 31).length
const nineGates = (h) => {
  if (h.melds.length || h.form !== "sets" || suitsOf(h) !== 1 || h.kinds.some(honor)) return 0
  const s = Math.floor(h.kinds[0] / 9) * 9, need = [3, 1, 1, 1, 1, 1, 1, 1, 3], have = need.map((_, i) => h.count[s + i])
  if (!need.every((n, i) => have[i] >= n)) return 0
  return have[h.win - s] === need[h.win - s] + 1 ? 2 : 1
}
export const YAKUMAN = [
  ["天和", 1, (h) => h.first && h.tsumo && h.seat === 0],
  ["地和", 1, (h) => h.first && h.tsumo && h.seat !== 0],
  ["大三元", 1, (h) => h.blocks.filter((b) => b.kind >= 31).length === 3],
  ["四暗刻", 1, (h) => closedThrees(h) === 4 && h.wait !== "单骑"],
  ["四暗刻单骑", 2, (h) => closedThrees(h) === 4 && h.wait === "单骑"],
  ["字一色", 1, (h) => h.kinds.every(honor)],
  ["绿一色", 1, (h) => h.kinds.every((k) => GREEN.has(k))],
  ["清老头", 1, (h) => h.kinds.every((k) => isEdge(k) && !honor(k))],
  ["小四喜", 1, (h) => winds(h) === 3 && h.pair >= 27 && h.pair < 31],
  ["大四喜", 2, (h) => winds(h) === 4],
  ["四杠子", 1, (h) => h.blocks.filter((b) => b.type === "kan").length === 4],
  ["国士无双", 1, (h) => h.form === "orphans" && h.count[h.win] === 1],
  ["国士无双十三面", 2, (h) => h.form === "orphans" && h.count[h.win] === 2],
  ["九莲宝灯", 1, (h) => nineGates(h) === 1],
  ["纯正九莲宝灯", 2, (h) => nineGates(h) === 2],
]

// ---------- 符 ----------
function countFu(h, rules) {
  if (h.form === "pairs") return { fu: 25, parts: [["七对子固定", 25]] }
  if (h.form === "orphans") return { fu: 30, parts: [] }
  const flat = h.blocks.every(run) && h.wait === "两面" && !isYakuPair(h.pair, h.seat, h.round)
  const parts = [["底符", 20]]
  if (h.closed && !h.tsumo) parts.push(["门清荣和", 10])
  if (h.tsumo && !(flat && h.closed) && (!h.rinshan || rules.rinshanFu)) parts.push(["自摸", 2])
  for (const b of h.blocks) if (three(b)) {
    const closed = !b.open && !b.byRon
    parts.push([`${closed ? "暗" : "明"}${b.type === "kan" ? "杠" : "刻"}`, 2 * (isEdge(b.kind) ? 2 : 1) * (closed ? 2 : 1) * (b.type === "kan" ? 4 : 1), b.kind])
  }
  if (h.pair >= 31) parts.push(["役牌雀头", 2, h.pair])
  else if (h.pair === 27 + h.seat && h.pair === 27 + h.round) parts.push(["连风雀头", rules.doubleWindFu, h.pair])
  else if (h.pair === 27 + h.seat || h.pair === 27 + h.round) parts.push([h.pair === 27 + h.seat ? "自风雀头" : "场风雀头", 2, h.pair])
  if (["坎张", "边张", "单骑"].includes(h.wait)) parts.push([h.wait, 2])
  const sum = parts.reduce((n, p) => n + p[1], 0)
  if (sum === 20 && !h.closed) return { fu: 30, parts: [...parts, ["没有别的符，按 30 符算", 10]] }
  return { fu: upTo(sum, 10), parts }
}

// ---------- 判断一副和牌 ----------
// tiles：手里的牌，包括和的那张；melds：[{ type: "chi" | "pon" | "kan" | "ankan", tiles }]；win：和的那张
// at：{ tsumo, seat, round（0 东 1 南 2 西 3 北）, riichi（0、1，双立直是 2）, ippatsu, rinshan, chankan, last, first, dora, ura, honba }
export function judge({ tiles, melds = [], win }, at, rules) {
  const opened = melds.map((m) => {
    const kinds = m.tiles.map(kindOf).sort((a, b) => a - b)
    return m.type === "chi" ? { type: "run", kind: kinds[0], open: true } : { type: m.type === "pon" ? "tri" : "kan", kind: kinds[0], open: m.type !== "ankan" }
  })
  const count = new Array(34).fill(0)
  for (const t of tiles) count[kindOf(t)]++
  const everything = [...tiles, ...melds.flatMap((m) => m.tiles)], kinds = everything.map(kindOf)
  const common = { ...at, melds, count, kinds, closed: opened.every((b) => !b.open) }
  const forms = []
  // 庄家起手就和，没有「和的那张」，挑最有利的一张
  const wins = at.first && at.seat === 0 && rules.heavenlyBest ? [...new Set(tiles.map(kindOf))] : [kindOf(win)]
  for (const w of wins) {
    for (const { sets, pair } of splits(count)) {
      const closedSets = sets.map(([a, b]) => ({ type: a === b ? "tri" : "run", kind: a, open: false }))
      const add = (wait, i) => forms.push({ ...common, form: "sets", win: w, pair, wait, blocks: [...closedSets.map((b, j) => (j === i && b.type === "tri" && !at.tsumo ? { ...b, byRon: true } : b)), ...opened] })
      if (pair === w) add("单骑")
      const tried = new Set()
      closedSets.forEach((b, i) => {
        const key = b.type + b.kind
        if (tried.has(key)) return
        if (b.type === "tri" && b.kind === w) tried.add(key), add("双碰", i)
        if (b.type === "run" && w >= b.kind && w <= b.kind + 2) tried.add(key), add(w === b.kind + 1 ? "坎张" : (w === b.kind && b.kind % 9 === 6) || (w === b.kind + 2 && b.kind % 9 === 0) ? "边张" : "两面", i)
      })
    }
    if (!melds.length && isPairs(count)) forms.push({ ...common, form: "pairs", win: w, pair: null, wait: "单骑", blocks: [] })
    if (!melds.length && isOrphans(count)) forms.push({ ...common, form: "orphans", win: w, pair: null, wait: "", blocks: [] })
  }
  if (!forms.length) return { ok: false, reason: "牌还没有凑齐", yaku: [] }

  const dora = (list) => (list ?? []).reduce((n, t) => n + kinds.filter((k) => k === doraOf(t)).length, 0)
  const bonus = [["宝牌", dora(at.dora)], ["赤宝牌", everything.filter((t) => t[0] === "0").length], ["里宝牌", at.riichi && rules.ura ? dora(at.ura) : 0]].filter((b) => b[1]).map(([name, han]) => ({ name, han }))
  let best = null
  for (const h of forms) {
    const big = YAKUMAN.filter((y) => y[2](h, rules)).map(([name, n]) => ({ name, times: rules.doubleYakuman ? n : 1 }))
    const times = big.reduce((n, y) => n + y.times, 0)
    const yaku = times ? big : YAKU.filter(([, full, open, test]) => (h.closed ? full : open) && test(h, rules)).map(([name, full, open]) => ({ name, han: h.closed ? full : open }))
    const { fu, parts } = countFu(h, rules)
    const han = times ? 0 : yaku.reduce((n, y) => n + y.han, 0) + (yaku.length ? bonus.reduce((n, b) => n + b.han, 0) : 0)
    const pay = yaku.length ? settle({ han, fu, times, dealer: at.seat === 0, tsumo: at.tsumo, honba: at.honba ?? 0 }, rules) : null
    const one = { ok: yaku.length > 0, yaku, bonus: times ? [] : bonus, han, fu, parts, times, pay, level: pay?.level ?? "", wait: h.wait, form: h.form, blocks: h.blocks, pair: h.pair }
    if (!best || value(one) > value(best)) best = one
  }
  if (!best.ok) best.reason = "没有役"
  return best
}
const value = (x) => (x.pay ? x.pay.base * 1e4 + x.han * 200 + x.fu : -1)
