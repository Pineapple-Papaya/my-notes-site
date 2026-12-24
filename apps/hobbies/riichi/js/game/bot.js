// 三档电脑。只吃 view.js 给的那一份（自己的手牌和桌上看得见的），不碰牌局本身，所以没法偷看。
// 练习：只看进张，会弃和，偶尔漏看安全牌　普通：比较好形和打点，有人立直按攻守表走　进阶：再看点差、染手和副露，算得失
// 对局里的进阶由 pro.js 来想，那边慢一些、强一些；这里的进阶是轻便的一版：出题、重新洗几百次来比较、引擎取不到的时候用
import { hashOf, rng } from "../rules/random.js"
import { classify } from "../rules/safety.js"
import { doraOf, isYakuPair } from "../rules/score.js"
import { discards, shanten, useful } from "../rules/shape.js"
import { countOf, isEdge, kindOf, tileOf } from "../rules/tiles.js"
import { outcomes } from "../rules/value.js"

export const LEVELS = { easy: "练习", normal: "普通", sharp: "进阶" }
const sum = (list) => list.reduce((a, b) => a + b, 0)
const POINTS = [0, 1100, 2000, 3900, 7700, 8000, 12000, 12000, 16000, 16000, 16000, 24000, 24000, 32000]
// 番数可以带小数：两档之间取中间
export const pointsOf = (han, dealer) => {
  const h = Math.max(0, Math.min(13, han)), i = Math.floor(h), a = POINTS[i], b = POINTS[Math.min(13, i + 1)]
  return (a + (b - a) * (h - i)) * (dealer ? 1.5 : 1)
}

// ---------- 看清桌面 ----------
export function readBoard(v) {
  const hand = [...v.hand, ...(v.drawn ? [v.drawn] : [])], c = countOf(hand), held = c.slice(), table = new Array(34).fill(0)
  for (const t of v.dora) table[kindOf(t)]++
  for (const r of v.river) for (const x of r) if (!x.gone) table[kindOf(x.t)]++
  v.melds.forEach((list, pos) => { for (const m of list) for (const t of m.tiles) { table[kindOf(t)]++; if (!pos) held[kindOf(t)]++ } })
  const seen = table.map((n, k) => Math.min(4, n + c[k]))
  return { hand, c, held, table, seen, unseen: 136 - sum(seen), doras: v.dora.map(doraOf), turns: Math.ceil(v.left / 4), turn: Math.max(...v.river.map((r) => r.length)) + 1, open: v.melds[0].length, closed: v.melds[0].every((m) => m.type === "ankan"), dealer: v.seat === 0 }
}
const doraCount = (tiles, doras) => tiles.reduce((n, t) => n + (t[0] === "0" ? 1 : 0) + doras.filter((k) => k === kindOf(t)).length, 0)

// 谁危险：立直的一定听牌；副露的按几组、第几巡估一个听牌的可能
export function threats(v, b, careful) {
  return [1, 2, 3].flatMap((pos) => {
    const dealer = (v.seat + pos) % 4 === 0
    if (v.riichi[pos]) return [{ pos, ready: 1, loss: dealer ? 8600 : 5900, riichi: true, dealer }]
    const melds = v.melds[pos].filter((m) => m.type !== "ankan")
    if (!careful || melds.length < 2) return []
    const tiles = v.melds[pos].flatMap((m) => m.tiles), kinds = tiles.map(kindOf), suits = [...new Set(kinds.filter((k) => k < 27).map((k) => Math.floor(k / 9)))]
    const seat = (v.seat + pos) % 4, honors = v.melds[pos].filter((m) => m.type !== "chi" && isYakuPair(kindOf(m.tiles[0]), seat, v.wind)).length
    const river = v.river[pos].map((x) => kindOf(x.t)), same = suits.length <= 1 ? suits[0] ?? null : null
    const flush = same !== null && river.length > 5 && river.filter((k) => k < 27 && Math.floor(k / 9) === same).length <= river.length * 0.12 ? same : null
    const han = honors + doraCount(tiles, b.doras) + (flush !== null ? 2 : 0) + (melds.every((m) => m.type !== "chi") && melds.length > 2 ? 2 : 0) + 0.6
    const ready = KNOBS.ready * Math.min(0.92, melds.length === 2 ? 0.08 + b.turn * 0.028 : 0.3 + b.turn * 0.038)
    return [{ pos, ready, loss: pointsOf(Math.max(1, han), dealer), flush, dealer, riichi: false }]
  })
}
// 每一种牌有多容易点炮（%），按能输多少加权
export function dangers(v, b, list, careful) {
  const out = new Array(34).fill(0), each = []
  for (const th of list) {
    const rows = classify({ river: v.river[th.pos].map((x) => x.t), passed: v.passed[th.pos], board: b.table, own: b.c })
    // 通过的筋越多，剩下没通过的就越危险
    const lines = careful ? rows.filter((r) => r.kind < 27 && r.kind % 9 < 6 && r.ways.some((w) => w.other === r.kind + 3 && w.open)).length : 13
    const scale = careful ? Math.max(0.8, Math.min(2, 13 / Math.max(5, lines))) : 1
    const mine = rows.map((r) => {
      let rate = r.rate * (r.group === "无筋" || r.group === "半筋" ? scale : 1)
      if (careful && b.doras.includes(r.kind)) rate *= 1.25
      if (th.flush !== null && th.flush !== undefined) rate *= r.kind >= 27 || Math.floor(r.kind / 9) === th.flush ? 1.7 : 0.35
      return rate * th.ready
    })
    each.push(mine)
    mine.forEach((n, k) => (out[k] += (n * th.loss) / 100))
  }
  return { cost: out, each }
}

// ---------- 这手牌值多少 ----------
// 不求精确，只求大小排得对：宝牌、断幺、役牌、染手、对对和，门清再加立直
export function worth(v, b, tiles, rules) {
  const melds = v.melds[0], all = [...tiles, ...melds.flatMap((m) => m.tiles)], kinds = all.map(kindOf), c = countOf(all), closed = b.closed
  let han = doraCount(all, b.doras), yaku = 0
  const edges = kinds.filter(isEdge).length, fixed = melds.flatMap((m) => m.tiles).map(kindOf)
  if ((closed || rules.openTanyao) && !fixed.some(isEdge)) yaku += edges === 0 ? 1 : edges === 1 ? 0.5 : edges === 2 ? 0.15 : 0
  for (let k = 27; k < 34; k++) if (isYakuPair(k, v.seat, v.wind)) {
    const n = k === 27 + v.seat && k === 27 + v.wind ? 2 : 1
    if (c[k] >= 3) yaku += n
    else if (c[k] === 2 && 4 - b.seen[k] > 0) yaku += n * (4 - b.seen[k] > 1 ? 0.5 : 0.25)
  }
  for (let s = 0; s < 3; s++) if (fixed.every((k) => k >= 27 || Math.floor(k / 9) === s)) {
    const mine = kinds.filter((k) => k >= 27 || Math.floor(k / 9) === s).length
    if (mine >= all.length - 1) yaku += closed ? 3 : 2
    else if (mine >= all.length - 3) yaku += closed ? 1 : 0.8
  }
  const pairs = c.filter((n) => n > 1).length
  if (melds.every((m) => m.type !== "chi") && pairs >= 5) yaku += melds.length ? 1.6 : 0.5
  if (closed) han += 1.35 // 立直，再算上一发、里宝牌和自摸的零头
  return { han: han + yaku, yaku: closed ? 1 : yaku }
}

// 从现在起能和的可能：一巡一巡往后推，每一步能走的机会是「有用的牌 ÷ 看不见的牌」
const USUAL = [5, 18, 36, 52, 64, 70, 74] // 离听牌 0、1、2……步时，平常有几张有用的牌
function chance(b, row, calls = 1) {
  const n = Math.max(24, b.unseen), s = row.shanten, good = s === 1 && row.total ? (row.good ?? row.total * 0.4) / row.total : 0.42
  const use = USUAL.slice(0, s + 1)
  use[s] = row.total
  if (s > 0) use[0] = 3.6 + 3.4 * good
  // 听牌以后，别人打出来的也能和；没听牌时靠自己摸，鸣牌能快一点
  const rate = use.map((u, i) => Math.min(0.85, (u / n) * (i ? calls : 2.1)))
  let at = new Array(s + 1).fill(0), won = 0
  at[s] = 1
  for (let i = 0; i < b.turns; i++) {
    const next = at.map((p, j) => p * (1 - rate[j]))
    for (let j = 1; j <= s; j++) next[j - 1] += at[j] * rate[j]
    won += at[0] * rate[0]
    at = next
  }
  return won * 0.9 // 途中会被别人先和
}

// ---------- 打哪张 ----------
const tileFor = (v, k, b) => {
  const same = b.hand.filter((t) => kindOf(t) === k), plain = same.find((t) => t[0] !== "0") ?? same[0]
  return { t: plain, drawn: plain === v.drawn }
}
const without = (tiles, t) => { const d = tiles.slice(); d.splice(d.indexOf(t), 1); return d }

function rowsOf(v, b, rules, deep) {
  const allowed = new Set(v.want.discard.map(kindOf)), skip = new Set(b.c.flatMap((n, k) => (n && !allowed.has(k) ? [k] : [])))
  const rows = discards(b.c, b.open, { held: b.held, seen: b.seen, good: deep, skip })
  const best = rows[0].shanten
  for (const r of rows) {
    const { t, drawn } = tileFor(v, r.discard, b)
    Object.assign(r, { t, drawn })
    if (!deep || r.shanten > best + 1) { r.gain = 0; continue }
    const rest = without(b.hand, t), w = worth(v, b, rest, rules)
    let han = w.han, p = chance(b, r)
    if (r.shanten === 0) {
      const list = outcomes({ tiles: rest, melds: v.melds[0] }, { seat: v.seat, round: v.wind, dora: v.dora }, rules, b.seen), n = Math.max(1, sum(list.map((x) => x.left)))
      const avg = (pick) => sum(list.map((x) => x.left * (pick(x) ?? 0))) / n
      r.dama = avg((x) => (x.ron.ok ? x.ron.pay.base * (b.dealer ? 6 : 4) : x.tsumo.ok ? x.tsumo.pay.base * 1.5 : 0))
      r.value = b.closed ? avg((x) => (x.riichi?.ok ? x.riichi.pay.base * (b.dealer ? 6 : 4) * 1.18 : 0)) : r.dama
      r.canRon = list.some((x) => x.ron.ok && x.left)
      r.wait = r.total
      if (!r.value) p = 0
      r.gain = p * r.value
      continue
    }
    if (!w.yaku) p *= 0.12 // 鸣过牌又看不到役
    else if (w.yaku < 0.4) p *= 0.4
    r.value = pointsOf(han, b.dealer)
    r.gain = p * r.value
  }
  return rows
}
// 一样有用时先打谁：客风、一九、二八，越靠中间越晚；自己的风和三元牌多留一会儿
const loose = (v, b, k) => {
  if (k >= 27) return isYakuPair(k, v.seat, v.wind) ? (b.seen[k] > 2 ? 0.2 : 2.4) : 0
  const n = (k % 9) + 1
  return n === 1 || n === 9 ? 1 : n === 2 || n === 8 ? 2 : 3 + (n > 3 && n < 7 ? 1 : 0)
}
// 弃和：先看危险，一样安全就先打能连打两张的，再顾牌形
function retreat(v, b, rows, cost) {
  return [...rows].sort((x, y) => Math.round(cost[x.discard] / 12) - Math.round(cost[y.discard] / 12) || b.c[y.discard] - b.c[x.discard] || x.shanten - y.shanten || y.total - x.total)[0]
}

function chooseEasy(v, b, r, rules) {
  const rows = rowsOf(v, b, rules, false), best = rows.filter((x) => x.shanten === rows[0].shanten && x.total === rows[0].total)
  const pick = best.sort((x, y) => loose(v, b, x.discard) - loose(v, b, y.discard))[0], list = threats(v, b, false)
  if (!list.length || rows[0].shanten === 0) return pick
  const slip = r.next() < 0.3, seen = slip ? { ...v, passed: [[], [], [], []] } : v
  const cost = dangers(seen, b, list, false).cost
  if (slip) return [...rows].sort((x, y) => cost[x.discard] - cost[y.discard])[Math.min(rows.length - 1, 1 + r.int(2))]
  return retreat(v, b, rows, cost)
}

// 攻守表：听牌两面以上进攻；听得窄，对闲家 2000 点、对庄家 5200 点起才攻；一向听好又贵时最多冲一张；再远就弃和
export function tableSays({ shanten: s, wait, value, dealer, wide, pushed = 0 }) {
  if (s === 0) return wait > 4 ? "攻" : value >= (dealer ? 5200 : 2000) ? "攻" : "守"
  if (s === 1) return wide && value >= 5200 && !pushed ? "冲一张" : "守"
  return "守"
}
function chooseNormal(v, b, rules) {
  const rows = rowsOf(v, b, rules, true), near = rows.filter((x) => x.shanten === rows[0].shanten)
  const best = [...near].sort((x, y) => y.gain - x.gain || y.total - x.total || loose(v, b, x.discard) - loose(v, b, y.discard))
  const top = best[0], pick = best.filter((x) => x.gain >= top.gain * 0.985).sort((x, y) => loose(v, b, x.discard) - loose(v, b, y.discard))[0]
  const list = threats(v, b, false)
  if (!list.length) return pick
  const { cost, each } = dangers(v, b, list, false), rate = Math.max(...each.map((e) => e[pick.discard]))
  const says = tableSays({ shanten: pick.shanten, wait: pick.total, value: pick.shanten === 0 ? pick.value : pick.value, dealer: list.some((x) => x.dealer), wide: (pick.good ?? 0) >= 12 })
  if (rate < 1 || says === "攻" || (says === "冲一张" && rate < 9)) return pick
  return retreat(v, b, rows, cost)
}

// 顺位：最后两局里，领先就稳，落后就搏；最后一局够不着的小牌不值钱
export function mood(v, rules, length) {
  const at = v.wind * 4 + v.kyoku, last = length === "east" ? 3 : 7, mine = v.scores[0]
  const ahead = (s, pos) => s > mine || (s === mine && (v.order + pos) % 4 < v.order)
  const rank = 1 + v.scores.slice(1).filter((s, i) => ahead(s, i + 1)).length, sorted = [...v.scores].sort((x, y) => y - x)
  if (at < last - 1) return { rank, attack: 1, fear: 1, final: false, need: 0 }
  const lead = rank === 1 ? mine - sorted[1] : 0, need = rank === 1 ? 0 : sorted[rank - 2] - mine, final = at >= last
  if (rank === 1) return { rank, attack: lead > 8000 ? 0.75 : 0.95, fear: lead > 8000 ? 1.35 : 1.1, final, need }
  if (rank === 4) return { rank, attack: final ? 1.35 : 1.15, fear: final ? 0.7 : 0.9, final, need }
  return { rank, attack: 1, fear: rank === 3 ? 1.12 : 1, final, need }
}
// 进阶档的几个分量，用 tools/bot-league.mjs 试出来的
export const KNOBS = { pow: 0.6, back: 0, later: 0.02, fold: 0.012, ready: 1, call: 0.75, loss: 1, early: 1 }
function chooseSharp(v, b, rules, length) {
  const rows = rowsOf(v, b, rules, true), list = threats(v, b, true), m = mood(v, rules, length), { cost } = dangers(v, b, list, true)
  const K = KNOBS, heat = list.reduce((n, x) => n + x.ready * x.loss, 0) * K.loss, t = b.turns
  const safe = b.hand.filter((x) => cost[kindOf(x)] < 90).length
  let best = null
  for (const r of rows) {
    if (r.shanten > rows[0].shanten + 1) { r.push = -1e9 }
    let gain = r.gain * m.attack * (r.value ? (r.value / 3000) ** (K.pow - 1) : 1) * (r.shanten > rows[0].shanten ? K.back : 1)
    // 最后一局：和了也追不上的牌，几乎不值钱
    if (m.final && m.need && r.value < m.need * 0.6) gain *= 0.45
    if (m.final && m.rank === 1 && r.shanten < 2) gain = Math.max(gain, chance(b, r) * 3000)
    const now = cost[r.discard] * m.fear * K.loss
    const later = heat ? Math.min(t, r.shanten === 0 ? 6 : 4) * heat * K.later * m.fear * (r.shanten === 0 ? 0.75 : 1) : 0
    const lack = Math.max(0, Math.min(t, 8) - safe - 1)
    r.push = gain - now - later
    r.fold = -now - (heat ? lack * heat * K.fold * m.fear : 1e6)
    const early = b.turn < 7 ? -loose(v, b, r.discard) : heat ? 0 : 0.3 * loose(v, b, r.discard)
    r.score = Math.max(r.push, r.fold) + early * K.early + (r.shanten === rows[0].shanten ? 6 : 0)
    if (!best || r.score > best.score) best = r
  }
  if (best.fold > best.push && heat) return Object.assign(retreat(v, b, rows, cost), { flee: true })
  return best
}

// ---------- 立直还是默听 ----------
function riichiOr(v, b, row, level, rules, length) {
  if (!v.want.riichi.includes(row.discard)) return false
  if (level === "easy") return true
  const list = threats(v, b, level === "sharp")
  if (!row.total) return false
  if (level === "normal") return !(row.canRon && row.dama >= 7700) && b.turns > 2
  const m = mood(v, rules, length)
  if (b.turns < 3) return false
  if (m.final && m.rank === 1 && row.canRon) return false
  if (m.final && row.canRon && m.need && row.dama > m.need + 300) return false
  if (row.canRon && row.dama >= (row.total > 4 ? 7700 : 5200) && b.turn > 5) return false
  // 坎张又便宜，前面还有人立直：不去追
  if (list.some((x) => x.riichi) && row.total <= 4 && row.value < 3900) return false
  return true
}

// ---------- 鸣牌 ----------
function afterCall(v, b, use, t, type, rules, deep) {
  const tiles = v.hand.slice()
  for (const u of use) tiles.splice(tiles.indexOf(u), 1)
  const melds = [[...v.melds[0], { type, tiles: [t, ...use], from: 3 }], ...v.melds.slice(1)], ban = new Set([kindOf(t)])
  if (type === "chi") { const k = kindOf(t), [x, y] = use.map(kindOf); if (x === k + 1 && y === k + 2) ban.add(k + 3); if (x === k - 2 && y === k - 1) ban.add(k - 3) }
  const w = { ...v, hand: tiles, drawn: null, melds, want: { kind: "turn", discard: tiles.filter((x) => !ban.has(kindOf(x))), riichi: [], ankan: [], add: [] } }, d = readBoard(w)
  if (!w.want.discard.length) return null
  const rows = rowsOf(w, d, rules, deep).filter((r) => r.t), top = [...rows].sort((x, y) => x.shanten - y.shanten || y.gain - x.gain || y.total - x.total)[0]
  return { row: top, worth: worth(w, d, without(tiles, top.t), rules), view: w, board: d }
}
function chooseCall(v, level, rules, length) {
  const o = v.want, b = readBoard(v), before = shanten(countOf(v.hand), b.open, b.held), options = [...o.pon.map((use) => ({ type: "pon", use })), ...o.chi.map((use) => ({ type: "chi", use }))]
  if (!options.length) return { type: "pass" }
  const riichi = v.riichi.slice(1).some(Boolean), k = kindOf(o.t), value = isYakuPair(k, v.seat, v.wind)
  let best = null
  for (const x of options) {
    const a = afterCall(v, b, x.use, o.t, x.type, rules, level !== "easy")
    if (!a || a.row.shanten >= before) continue
    const sure = a.worth.yaku
    if (level === "easy") { if (value && x.type === "pon" && !riichi) best ??= { ...x, score: 1 }; continue }
    if (sure < 0.5) continue
    if (level === "normal") {
      if (riichi && a.row.shanten > 0) continue
      const good = value || a.row.shanten === 0 || (sure >= 1 && (a.worth.han >= 2 || b.turn > 8 || before > 2 === false && b.open > 0))
      if (good && (!best || a.row.gain > best.score)) best = { ...x, score: a.row.gain }
      continue
    }
    const u = useful(countOf(v.hand), b.open, { held: b.held, seen: b.seen }), stay = { shanten: before, total: u.total, good: u.total * 0.5 }
    const w = worth(v, b, v.hand, rules), m = mood(v, rules, length)
    const keepOn = before === 0 ? Infinity : chance(b, stay) * pointsOf(w.han, b.dealer) * (w.yaku ? 1 : 0.12)
    const speed = m.final && m.rank === 1 ? 1.4 : m.final && m.need && a.row.value < m.need * 0.6 ? 0.5 : b.dealer ? 1.12 : 1
    // 已经有人立直：鸣完还没听牌，手牌又变少，不划算
    const cost = riichi ? (a.row.shanten > 0 ? 0.35 : 0.9) : 1
    const score = a.row.gain * speed * cost
    if (score > keepOn * KNOBS.call && (!best || score > best.score)) best = { ...x, score }
  }
  return best ? { type: best.type, use: best.use } : { type: "pass" }
}

// ---------- 总入口 ----------
// 同样的局面，每次都给同样的回答
export function decide(v, { level = "normal", rules, length = "east" }) {
  const o = v.want, r = rng(hashOf(`${v.left}|${v.hand.join("")}|${v.drawn}|${v.river.map((x) => x.length).join()}`))
  if (o.kind === "claim") {
    if (o.ron) return level === "sharp" && noUse(v, o.ron, rules, length, o.from) ? { type: "pass" } : { type: "ron" }
    return chooseCall(v, level, rules, length)
  }
  if (o.tsumo && !(level === "sharp" && noUse(v, o.tsumo, rules, length, null))) return { type: "tsumo" }
  const b = readBoard(v)
  if (o.nine && b.c.filter((n, k) => n && isEdge(k)).length < 11) return { type: "nine" }
  if (v.riichi[0]) return o.ankan.length && level !== "easy" && !v.riichi.slice(1).some(Boolean) ? { type: "ankan", t: tileOf(o.ankan[0]) } : { type: "discard", t: v.drawn, drawn: true }
  // 杠：没有人立直，杠完不会离听牌更远
  if ((o.ankan.length || o.add.length) && !v.riichi.slice(1).some(Boolean)) {
    const now = shanten(b.c.slice(), b.open, b.held)
    for (const [type, list] of [["ankan", o.ankan], ["add", o.add]]) for (const k of list) {
      const c = b.c.slice()
      c[k] = 0
      if (shanten(c, b.open + (type === "ankan" ? 1 : 0), b.held) <= now && (type === "ankan" || now < 2)) return { type, t: tileOf(k) }
    }
  }
  const row = level === "easy" ? chooseEasy(v, b, r, rules) : level === "normal" ? chooseNormal(v, b, rules) : chooseSharp(v, b, rules, length)
  const riichi = row.shanten === 0 && !row.flee && riichiOr(v, b, row, level, rules, length)
  return { type: "discard", t: row.t, drawn: row.drawn, riichi }
}
// 最后一局：和了还是第四，后面又还有机会，就先不和
export function noUse(v, win, rules, length, from) {
  const last = length === "east" ? 3 : 7
  if (v.wind * 4 + v.kyoku !== last || v.left < 16 || v.seat === 0) return false
  const got = win.total + v.sticks * 1000 + v.honba * 300, after = v.scores.map((s, pos) => (pos === 0 ? s + got : pos === from ? s - win.total - v.honba * 300 : from === null ? s - win.total / 3 : s))
  const rank = (list) => 1 + list.slice(1).filter((s) => s >= list[0]).length
  if (rank(after) < 4) return false
  return Math.max(...after) >= rules.goal || !rules.extra
}
