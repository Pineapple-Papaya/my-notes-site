// 「一群人」四题要算的东西，不碰页面
import { rng, Phi } from "./kernel.js"
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length
const Z = 1.959964 + 0.841621 // 双侧 5%，八成把握

// ---------- 一枚硬币分出的两队 ----------
// 每题五种分法 [自己队, 对面]。D：越往左，自己队拿得越少，可是赢得越多；Z：总数不变
export const SPLITS = [
  { kind: "Z", list: [[18, 2], [14, 6], [10, 10], [6, 14], [2, 18]] },
  { kind: "D", list: [[7, 1], [10, 7], [13, 13], [16, 19], [19, 25]] },
  { kind: "same", list: [[18, 4], [15, 7], [11, 11], [7, 15], [4, 18]] },
  { kind: "D", list: [[9, 3], [11, 8], [13, 13], [15, 18], [17, 23]] },
  { kind: "Z", list: [[20, 4], [16, 8], [12, 12], [8, 16], [4, 20]] },
  { kind: "far", list: [[19, 3], [15, 7], [11, 11], [7, 15], [3, 19]] },
  { kind: "D", list: [[8, 2], [10, 7], [12, 12], [14, 17], [16, 22]] },
  { kind: "Z", list: [[19, 3], [15, 7], [11, 11], [7, 15], [3, 19]] },
  { kind: "same", list: [[7, 1], [10, 7], [13, 13], [16, 19], [19, 25]] },
  { kind: "far", list: [[16, 4], [13, 7], [10, 10], [7, 13], [4, 16]] },
]
export function lean(picks) { // picks[i] 是第几列
  const by = (k) => SPLITS.map((s, i) => [s.kind, s.list[picks[i]]]).filter(([x]) => x === k).map(([, v]) => v)
  return { more: avg(by("Z").map(([a, b]) => a - b)), spite: SPLITS.filter((s, i) => s.kind === "D" && picks[i] < 2).length, pairs: SPLITS.map((s, i) => [s, picks[i]]).filter(([s]) => s.kind === "D" || s.kind === "Z").map(([s, k]) => s.list[k]) }
}
export const beat = (d) => Phi(d / Math.SQRT2) // 随便各抽一个，高的那组赢的机会
export const overlap = (d) => 2 * Phi(-Math.abs(d) / 2) // 两座钟重叠多少
export const perGroup = (d) => Math.ceil((2 * Z * Z) / (d * d)) // 每组要几个人
export const inside = (d, share) => d / share // 只有一部分人偏心时，这些人偏多少

// ---------- 偏见改得了吗 ----------
// 反应测验的分数：两种搭配平均差多少，除以全部反应时的散布。按错的换成那一段的平均再加 600 毫秒
export function iat(list) { // [毫秒, 对不对, 顺手 0 还是别扭 1]
  const use = list.filter(([ms]) => ms < 10000), sd = (a) => Math.sqrt(a.reduce((s, x) => s + (x - avg(a)) ** 2, 0) / (a.length - 1))
  const part = (k) => { const a = use.filter((t) => t[2] === k), good = a.filter((t) => t[1]).map((t) => t[0]), m = good.length ? avg(good) : avg(a.map((t) => t[0])); return a.map(([ms, ok]) => (ok ? ms : m + 600)) }
  const a = part(0), b = part(1)
  return { easy: avg(a), hard: avg(b), d: (avg(b) - avg(a)) / sd(use.map((t) => t[0])), quick: list.filter(([ms]) => ms < 300).length / list.length, wrong: list.filter((t) => !t[1]).length / list.length }
}
export const guessTrue = (x, r) => ({ mid: r * x, sd: Math.sqrt(r * (1 - r)) }) // 单位是分数的标准差
export const manyTimes = (r, k) => (k * r) / (1 + (k - 1) * r)
export const seen = (rho, r1, r2) => rho * Math.sqrt(r1 * r2)
export function twice(r, n = 150, seed = 8) { const g = rng(seed), a = Math.sqrt(r), b = Math.sqrt(1 - r); return Array.from({ length: n }, () => { const t = a * g.norm(); return [t + b * g.norm(), t + b * g.norm()] }) }
export const corr = (p) => { const x = avg(p.map((q) => q[0])), y = avg(p.map((q) => q[1])); let a = 0, b = 0, c = 0; p.forEach(([u, v]) => { a += (u - x) * (v - y); b += (u - x) ** 2; c += (v - y) ** 2 }); return a / Math.sqrt(b * c) }

// ---------- 人一多就偷懒 ----------
// 出一份力疼 e²/2，好处里有 w 不管几个人都算自己的，其余的被 n 个人平分。最划算的力气就是它
export const effort = (n, w) => w + (1 - w) / n
export const fitCare = (n, e) => (e - 1 / n) / (1 - 1 / n)
export const split = (believed, real) => ({ lazy: 1 - believed, mess: believed - real, share: (1 - believed) / (1 - real) })

// ---------- 大家都想搭便车 ----------
export const pay = (mine, others, { have = 20, m = 1.6, n = 4 } = {}) => have - mine + (m * (mine + others)) / n
export const fineFor = (hold, { m = 1.6, n = 4, hit = 3 } = {}) => (hold * (1 - m / n)) / hit // 少放 hold 块，要罚几点才不划算
export const drift = (start, k, riders, rounds = 10) => Array.from({ length: rounds }, (_, t) => start * (k * (1 - riders)) ** t)
export const perRound = (a, b, steps) => (b / a) ** (1 / steps)
// 三个程序。甲跟着大家走，乙也跟着走、还肯花钱罚人，丙想搭便车
export const BOTS = ["甲", "乙", "丙"]
export function nextPut(last, hurt) { // last：上一轮四个人放的，第 0 个是你；hurt：上一轮每人被罚几点
  if (!last) return [11, 13, 5]
  const m = (i) => (last.reduce((a, b) => a + b, 0) - last[i]) / 3, cap = (x) => Math.max(0, Math.min(20, Math.round(x))), mean = avg(last)
  const up = (i, base) => cap(hurt?.[i] && last[i] <= mean ? Math.max(base, last[i] + 2 + 2 * hurt[i]) : base)
  return [up(1, 0.95 * m(1)), up(2, Math.max(m(2), 0.88 * last[2])), up(3, hurt ? last[3] : last[3] - 1.4)]
}
export function botFines(put) { // 返回 [谁][罚谁]，都是 4×4
  const f = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  put.forEach((x, i) => { if (i !== 2 && put[2] - x >= 2) f[2][i] = Math.min(4, Math.ceil((put[2] - x) / 3)); if (i !== 1 && put[1] - x >= 6) f[1][i] = 1 })
  return f
}
export const settle = (put, fines) => put.map((x, i) => Math.max(0, pay(x, put.reduce((a, b) => a + b, 0) - x) - 3 * fines.reduce((a, r) => a + r[i], 0)) - fines[i].reduce((a, b) => a + b, 0))
// Herrmann、Thöni 和 Gächter 2008，十六个地方，每人 20 块里平均放几块：不能罚，能罚
export const PLACES = [["波士顿", 9.3, 18], ["哥本哈根", 11.5, 17.7], ["圣加仑", 10.1, 16.7], ["苏黎世", 9.3, 16.2], ["诺丁汉", 6.9, 15], ["首尔", 7.9, 14.7], ["波恩", 9.2, 14.5], ["墨尔本", 4.9, 14.1], ["成都", 8, 13.9], ["明斯克", 10.5, 12.9], ["萨马拉", 9.7, 11.7], ["第聂伯", 10.6, 10.9], ["马斯喀特", 10, 9.9], ["伊斯坦布尔", 5.4, 7.1], ["利雅得", 7.6, 6.9], ["雅典", 6.4, 5.7]]
