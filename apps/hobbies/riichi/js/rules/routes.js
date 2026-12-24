// 做役路线：离某个役还差几张。把这副牌和「能凑出这个役的 14 张」一一比，缺得最少的那种就是距离。
import { isYakuPair } from "./score.js"

const SUIT = [0, 1, 2].map((s) => s * 9)
// 一门花色（或字牌）里放 m 组面子、p 个雀头，最多能用上手里几张。need 是已经定好非要不可的牌
function part(c, need, runs, trip, pair, max) {
  const n = c.length, best = Array.from({ length: max + 1 }, () => [-99, -99])
  const go = (i, a, b, m, p, got) => {
    if (i === n) { if (!a && !b && got > best[m][p]) best[m][p] = got; return }
    for (let r = 0; r <= (runs(i) && i < n - 2 ? max - m : 0); r++) for (let t = 0; t <= (trip(i) && m + r < max ? 1 : 0); t++) for (let h = 0; h <= (pair(i) && !p ? 1 : 0); h++) {
      const want = need[i] + a + b + r + 3 * t + 2 * h
      if (want <= 4) go(i + 1, b, r, m + r + t, p + h, got + Math.min(c[i], want))
    }
  }
  go(0, 0, 0, 0, 0, 0)
  return best
}
// 全部放在一起：一共 sets 组面子和一个雀头，最多用上几张
function most(c, { sets = 4, need = new Array(34).fill(0), run = () => true, trip = () => true, pair = () => true, pairs = true }) {
  let all = [[0, -99]]
  for (const at of [...SUIT, 27]) {
    const size = at === 27 ? 7 : 9, one = part(c.slice(at, at + size), need.slice(at, at + size), (i) => at < 27 && run(at + i), (i) => trip(at + i), (i) => pairs && pair(at + i), sets)
    const next = Array.from({ length: sets + 1 }, () => [-99, -99])
    all.forEach((x, m) => x.forEach((v, p) => { if (v >= 0) one.forEach((y, k) => y.forEach((w, q) => { if (w >= 0 && m + k <= sets && p + q < 2) next[m + k][p + q] = Math.max(next[m + k][p + q], v + w) })) }))
    all = next
  }
  return all[sets][pairs ? 1 : 0]
}
const force = (...ks) => { const need = new Array(34).fill(0); for (const k of ks) need[k]++; return need }
const simple = (k) => k < 27 && k % 9 > 0 && k % 9 < 8

// 每个役：怎么算最多用上几张、吃碰以后还算不算、几番
export const ROUTES = {
  "断幺": { han: 1, open: 1, most: (c) => most(c, { run: (k) => k % 9 > 0 && k % 9 < 6, trip: simple, pair: simple }) },
  "役牌": { han: 1, open: 1, most: (c, at) => Math.max(...[27, 28, 29, 30, 31, 32, 33].filter((k) => isYakuPair(k, at.seat, at.wind)).map((k) => most(c, { sets: 3, need: force(k, k, k) }))) },
  "平和": { han: 1, open: 0, most: (c, at) => most(c, { trip: () => false, pair: (k) => k < 27 || !isYakuPair(k, at.seat, at.wind) }) },
  "七对子": { han: 2, open: 0, most: (c) => { const kinds = c.map((n) => Math.min(2, n)).sort((a, b) => b - a).slice(0, 7); return kinds.reduce((a, b) => a + b, 0) } },
  "对对和": { han: 2, open: 2, most: (c) => most(c, { run: () => false }) },
  "混一色": { han: 3, open: 2, most: (c) => Math.max(...SUIT.map((s) => most(c, { run: (k) => k >= s && k < s + 9, trip: (k) => k >= 27 || (k >= s && k < s + 9), pair: (k) => k >= 27 || (k >= s && k < s + 9) }))) },
  "一气通贯": { han: 2, open: 1, most: (c) => Math.max(...SUIT.map((s) => most(c, { sets: 1, need: force(...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => s + i)) }))) },
  "三色同顺": { han: 2, open: 1, most: (c) => Math.max(...[0, 1, 2, 3, 4, 5, 6].map((i) => most(c, { sets: 1, need: force(...SUIT.flatMap((s) => [s + i, s + i + 1, s + i + 2])) }))) },
}
// 还差几张能做成（听牌是 1）
export const lacks = (c, name, at) => 14 - ROUTES[name].most(c, at)
