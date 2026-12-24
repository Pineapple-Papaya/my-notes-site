// 牌形：向听数、有效牌、听牌、好形，以及把手牌拆成几组。只算形状，不管有没有役。
// 手牌一律是 34 个数，表示每种牌手里有几张；melds 是已经吃、碰、杠了几组。
// held 是自己用掉的张数（手牌加副露），第五张牌不存在就靠它判断；seen 是看得见的张数，算还剩几张用。
import { isEdge } from "./tiles.js"

// ---------- 一门花色能拆成什么 ----------
// 结果压成一个整数：每 3 位是「有没有雀头 × 5 + 面子数」对应的最多搭子数加一，0 表示拆不出来
const POW = [1, 5, 25, 125, 625, 3125, 15625, 78125, 390625]
const memo = [null, null]
const table = (runs) => (memo[+runs] ??= new Int32Array(runs ? 1953125 : 78125).fill(-1))
const slot = (h, m) => 3 * (h * 5 + m)

function solve(key, runs) {
  const known = table(runs)[key]
  if (known >= 0) return known
  let i = 0, rest = key
  while (rest && rest % 5 === 0) (rest /= 5), i++
  let best = 0
  if (!rest) best = 1 // 什么都没有：0 个面子、0 个搭子、没有雀头
  else {
    const a = rest % 5, b = runs ? Math.floor(rest / 5) % 5 : 0, c = runs ? Math.floor(rest / 25) % 5 : 0, p = POW[i]
    const take = (used, set, pair, head) => {
      const sub = solve(key - used, runs)
      for (let h = 0; h + head < 2; h++) for (let m = 0; m + set < 5; m++) {
        const t = (sub >> slot(h, m)) & 7
        if (!t) continue
        const s = slot(h + head, m + set), next = Math.min(5, t + pair)
        if (next > ((best >> s) & 7)) best = (best & ~(7 << s)) | (next << s)
      }
    }
    take(p, 0, 0, 0)
    if (a > 1) take(2 * p, 0, 0, 1), take(2 * p, 0, 1, 0)
    if (a > 2) take(3 * p, 1, 0, 0)
    if (b) take(p + POW[i + 1], 0, 1, 0)
    if (c) take(p + POW[i + 2], 0, 1, 0)
    if (b && c) take(p + POW[i + 1] + POW[i + 2], 1, 0, 0)
  }
  return (table(runs)[key] = best)
}

const suitKey = (c, s) => {
  let key = 0
  for (let i = s === 3 ? 6 : 8; i >= 0; i--) key = key * 5 + c[s * 9 + i]
  return key
}
// 低 15 位是没有雀头的，高 15 位是有雀头的；每次右移 3 位，移空了就不用再看
const HALF = 32767
function join(x, y) {
  let out = 0
  for (let h = 0; h < 2; h++) for (let a = h ? x >> 15 : x & HALF, m = 0; a; a >>= 3, m++) {
    const t = a & 7
    if (!t) continue
    for (let g = 0; g + h < 2; g++) for (let b = g ? y >> 15 : y & HALF, n = 0; b && n + m < 5; b >>= 3, n++) {
      const u = b & 7
      if (!u) continue
      const s = slot(h + g, m + n), next = t + u > 5 ? 5 : t + u - 1
      if (next > ((out >> s) & 7)) out = (out & ~(7 << s)) | (next << s)
    }
  }
  return out
}
// 四个面子一个雀头：离凑齐还差几步
function distance(x, melds) {
  let best = 8
  for (let h = 0; h < 2; h++) for (let a = h ? x >> 15 : x & HALF, m = 0; a; a >>= 3, m++) {
    const t = a & 7
    if (!t) continue
    const sets = m + melds > 4 ? 4 : m + melds, n = 8 - 2 * sets - (t - 1 > 4 - sets ? 4 - sets : t - 1) - h
    if (n < best) best = n
  }
  return best
}
// 等于 distance(join(x, y), melds)，只是不用先拼出来
function reach(x, y, melds) {
  let best = 8
  for (let h = 0; h < 2; h++) for (let a = h ? x >> 15 : x & HALF, m = 0; a; a >>= 3, m++) {
    const t = a & 7
    if (!t) continue
    for (let g = 0; g + h < 2; g++) for (let b = g ? y >> 15 : y & HALF, n = 0; b && n + m < 5; b >>= 3, n++) {
      const u = b & 7
      if (!u) continue
      const sets = m + n + melds > 4 ? 4 : m + n + melds, parts = t + u > 5 ? 4 : t + u - 2, d = 8 - 2 * sets - (parts > 4 - sets ? 4 - sets : parts) - h - g
      if (d < best) best = d
    }
  }
  return best
}

const pairsNeeded = (pairs, kinds) => 6 - pairs + Math.max(0, 7 - kinds) // 七对子
const orphansNeeded = (kinds, pair) => 13 - kinds - (pair ? 1 : 0) // 国士无双
function special(c) {
  let kinds = 0, pairs = 0, edges = 0, edgePair = false
  for (let k = 0; k < 34; k++) if (c[k]) {
    kinds++
    if (c[k] > 1) pairs++
    if (isEdge(k)) edges++, (edgePair ||= c[k] > 1)
  }
  return { kinds, pairs, edges, edgePair }
}

// 不管第五张牌存不存在，单看形状的向听数
export function rawShanten(c, melds = 0) {
  const best = reach(join(solve(suitKey(c, 0), true), solve(suitKey(c, 1), true)), join(solve(suitKey(c, 2), true), solve(suitKey(c, 3), false)), melds)
  if (melds) return best
  const s = special(c)
  return Math.min(best, pairsNeeded(s.pairs, s.kinds), orphansNeeded(s.edges, s.edgePair))
}

// 三种和牌形各差几步，讲解时用
export function shantenBy(c, melds = 0) {
  const x = join(join(solve(suitKey(c, 0), true), solve(suitKey(c, 1), true)), join(solve(suitKey(c, 2), true), solve(suitKey(c, 3), false)))
  const s = special(c)
  return { normal: distance(x, melds), pairs: melds ? 99 : pairsNeeded(s.pairs, s.kinds), orphans: melds ? 99 : orphansNeeded(s.edges, s.edgePair) }
}

// 摸进每一种牌以后的向听数（只看形状）。换一门花色时，另外三门不用重算
function afterDraw(c, melds) {
  const keys = [0, 1, 2, 3].map((s) => suitKey(c, s)), own = keys.map((k, s) => solve(k, s < 3))
  const pair01 = join(own[0], own[1]), pair23 = join(own[2], own[3])
  const others = [join(own[1], pair23), join(own[0], pair23), join(pair01, own[3]), join(pair01, own[2])]
  const s = melds ? null : special(c), out = new Array(34), still = reach(pair01, pair23, melds)
  out.now = s ? Math.min(still, pairsNeeded(s.pairs, s.kinds), orphansNeeded(s.edges, s.edgePair)) : still // 还没摸的时候
  for (let k = 0; k < 34; k++) {
    if (c[k] > 3) { out[k] = 99; continue }
    const suit = Math.floor(k / 9), n = k % 9
    // 旁边两格都没有牌的孤张，凑不成搭子，四面子一雀头这条路就没有变化
    const lone = !c[k] && (suit > 2 || !((n > 0 && c[k - 1]) || (n > 1 && c[k - 2]) || (n < 8 && c[k + 1]) || (n < 7 && c[k + 2])))
    let best = lone ? still : reach(others[suit], solve(keys[suit] + POW[n], suit < 3), melds)
    if (s) best = Math.min(best, pairsNeeded(s.pairs + (c[k] === 1), s.kinds + (c[k] === 0)),
      isEdge(k) ? orphansNeeded(s.edges + (c[k] === 0), s.edgePair || c[k] === 1) : orphansNeeded(s.edges, s.edgePair))
    out[k] = best
  }
  return out
}

const exists = (held, k) => held[k] < 4
const hasQuad = (held) => held.some((n) => n > 3)

// 听哪些牌；没听牌是空的。缺的那张已经被自己用完，不算听牌
export function waits(c, melds = 0, held = c) {
  const out = []
  for (const k of shapeWaits(c, melds)) if (exists(held, k)) out.push(k)
  return out
}
// 同样的手牌会反复问到：记住最近问过的几千副
const SIZE = 1 << 13, asked = new Float64Array(SIZE * 2).fill(-1), told = new Array(SIZE), NONE = []
function shapeWaits(c, melds) {
  const a = suitKey(c, 0) * 1953125 + suitKey(c, 1), b = (suitKey(c, 2) * 78125 + suitKey(c, 3)) * 5 + melds, i = (((a % 1000003) * 31 + (b % 1000033)) & (SIZE - 1)) >>> 0
  if (asked[2 * i] === a && asked[2 * i + 1] === b) return told[i]
  let out = NONE
  if (rawShanten(c, melds) === 0) { const after = afterDraw(c, melds); out = []; for (let k = 0; k < 34; k++) if (after[k] === -1) out.push(k) }
  asked[2 * i] = a, (asked[2 * i + 1] = b), (told[i] = out)
  return out
}

// 离听牌还差几步：0 是听牌，-1 是已经凑齐。手牌可以是 13 张，也可以是刚摸到牌的 14 张
export function shanten(c, melds = 0, held = c) {
  const raw = rawShanten(c, melds)
  if (raw !== 0 || !hasQuad(held)) return raw
  const n = c.reduce((a, b) => a + b, 0)
  if (n % 3 === 1) return waits(c, melds, held).length ? 0 : 1
  for (let k = 0; k < 34; k++) if (c[k]) {
    c[k]--
    const real = waits(c, melds, held).length > 0
    c[k]++
    if (real) return 0
  }
  return 1
}

// 进张：摸到哪些牌能更近一步，各剩几张
export function useful(c, melds = 0, { held = c, seen = held } = {}) {
  const after = afterDraw(c, melds), now = after.now !== 0 || !hasQuad(held) ? after.now : shanten(c, melds, held), kinds = []
  let total = 0
  for (let k = 0; k < 34; k++) {
    if (!exists(held, k) || after[k] > now) continue
    let next = after[k]
    if (next === 0 && (held[k] > 2 || hasQuad(held))) {
      const h = held.slice(), d = c.slice()
      h[k]++, d[k]++
      next = shanten(d, melds, h)
    }
    if (next >= now) continue
    const left = Math.max(0, 4 - seen[k])
    kinds.push({ kind: k, left })
    total += left
  }
  return { shanten: now, kinds, total }
}

export const GOOD = 6 // 听牌后至少还有这么多张可以和，叫好形

// 一向听的手牌：进张里有几张能走到好形听牌
export function goodDraws(c, melds, { held = c, seen = held } = {}, list = useful(c, melds, { held, seen }).kinds) {
  let good = 0
  for (const x of list) {
    const d = c.slice(), h = held.slice(), s = seen === held ? h : seen.slice()
    d[x.kind]++, h[x.kind]++
    if (s !== h) s[x.kind]++
    let best = 0
    for (let k = 0; k < 34; k++) if (d[k]) {
      d[k]--
      const w = waits(d, melds, h)
      if (w.length) best = Math.max(best, w.reduce((n, j) => n + Math.max(0, 4 - s[j]), 0))
      d[k]++
    }
    x.next = best
    if (best >= GOOD) good += x.left
  }
  return { good, kinds: list }
}

// 每张能打的牌：打掉以后离听牌几步、进张有哪些、其中几张通向好形。好的排在前面
export function discards(c, melds = 0, { held = c, seen = held, good = false, skip } = {}) {
  const out = []
  for (let k = 0; k < 34; k++) {
    if (!c[k] || skip?.has(k)) continue
    const d = c.slice()
    d[k]--
    // 打出去的牌自己还是看得见，所以 held 和 seen 都不减
    const u = useful(d, melds, { held, seen }), row = { discard: k, ...u }
    if (good && u.shanten === 1) {
      const g = goodDraws(d, melds, { held, seen }, u.kinds)
      row.good = g.good
      row.kinds = g.kinds
    }
    if (u.shanten === 0) row.good = u.total >= GOOD ? u.total : 0
    out.push(row)
  }
  return out.sort((a, b) => a.shanten - b.shanten || b.total - a.total || (b.good ?? 0) - (a.good ?? 0))
}

// ---------- 拆组 ----------
// 凑齐的手牌有哪几种拆法：[{ sets: [[k,k,k] 或 [k,k+1,k+2]], pair: k }]
export function splits(c) {
  const out = [], left = c.slice(), sets = []
  const go = (i, pair) => {
    while (i < 34 && !left[i]) i++
    if (i === 34) return void (pair !== null && out.push({ sets: sets.map((s) => s.slice()), pair }))
    if (left[i] > 1 && pair === null) (left[i] -= 2), go(i, i), (left[i] += 2)
    if (left[i] > 2) (left[i] -= 3), sets.push([i, i, i]), go(i, pair), sets.pop(), (left[i] += 3)
    if (i < 27 && i % 9 < 7 && left[i + 1] && left[i + 2]) {
      left[i]--, left[i + 1]--, left[i + 2]--
      sets.push([i, i + 1, i + 2])
      go(i, pair)
      sets.pop()
      left[i]++, left[i + 1]++, left[i + 2]++
    }
  }
  go(0, null)
  return out
}
export const isPairs = (c) => c.every((n) => n === 0 || n === 2) && c.filter((n) => n === 2).length === 7
export const isOrphans = (c) => c.every((n, k) => (isEdge(k) ? n > 0 && n < 3 : n === 0)) && c.reduce((a, b) => a + b, 0) === 14

// 没凑齐的手牌怎么分组：尽量多拆出面子，再留雀头，然后是搭子，剩下的是孤张
export function arrange(c, melds = 0) {
  let best = null
  const left = c.slice(), sets = [], parts = []
  const go = (i, pair) => {
    while (i < 34 && !left[i]) i++
    const room = 4 - melds - sets.length
    if (i === 34) {
      const used = parts.slice().sort((a, b) => weight(b) - weight(a)), score = sets.length * 100 + Math.min(used.length, room) * 50 + (pair === null ? 0 : 45) +
        used.slice(0, room).reduce((n, p) => n + weight(p), 0) + (room ? Math.max(0, parts.length - room) : -parts.length)
      if (!best || score > best.score) {
        const rest = c.slice()
        for (const g of [...sets, ...parts, ...(pair === null ? [] : [[pair, pair]])]) for (const k of g) rest[k]--
        best = { score, sets: sets.map((s) => s.slice()), pair, parts: parts.map((p) => p.slice()), rest: rest.flatMap((n, k) => new Array(n).fill(k)) }
      }
      return
    }
    const use = (tiles, list, next = pair) => {
      for (const k of tiles) left[k]--
      list?.push(tiles)
      go(i, next)
      list?.pop()
      for (const k of tiles) left[k]++
    }
    const near = i < 27
    if (left[i] > 2) use([i, i, i], sets)
    if (near && i % 9 < 7 && left[i + 1] && left[i + 2]) use([i, i + 1, i + 2], sets)
    if (left[i] > 1) {
      if (pair === null) use([i, i], null, i)
      use([i, i], parts)
    }
    if (near && i % 9 < 8 && left[i + 1]) use([i, i + 1], parts)
    if (near && i % 9 < 7 && left[i + 2]) use([i, i + 2], parts)
    const n = left[i]
    left[i] = 0
    go(i + 1, pair)
    left[i] = n
  }
  go(0, null)
  return best
}
// 搭子好坏：两面最好，其次对子、坎张，边张最弱
export function weight([a, b]) {
  if (a === b) return 3
  if (b - a === 2) return 2
  return a % 9 === 0 || b % 9 === 8 ? 1 : 5
}
