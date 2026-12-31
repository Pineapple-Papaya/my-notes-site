// 「从哪儿来」这一层的计算：双胞胎、很多小基因、排行、两个农场。不碰页面
import { rng, Phi, z, sameSide } from "./kernel.js"
export { sameSide }

// ---------- 天生还是后天 ----------
export const split = (mz, dz) => ({ a: 2 * (mz - dz), c: 2 * dz - mz, e: 1 - mz }) // 两行式子相减
export const portion = (a, c, e, k = 1) => a / (a + (c + e) * k) // 环境差别乘 k 以后，遗传占几成
export const TWINS = { mz: 0.54, dz: 0.11, kid: 0.15, A: 0.22, D: 0.32 } // Rettew 等 2008，荷兰 1625 对，外向；A、D 是作者模型估的中间值
export const mix = (A, D) => ({ mz: A + D, dz: A / 2 + D / 4, kid: A / 2 }) // D 是要凑齐一对才有的那部分
export const PAIRS = { mz: 0.5, dz: 0.3 } // 猜的那两团用的数，也是例子
export function pairs(r, n, seed) { // n 对双胞胎，样本相关调到正好等于 r
  const g = rng(seed), x = Array.from({ length: n }, () => g.norm()), y = x.map(() => g.norm())
  const std = (a) => { const m = a.reduce((s, v) => s + v, 0) / n, c = a.map((v) => v - m), s = Math.sqrt(c.reduce((q, v) => q + v * v, 0) / n); return c.map((v) => v / s) }
  const a = std(x), b = y.map((v) => v), m = std(b), p = a.reduce((s, v, i) => s + v * m[i], 0) / n, w = std(m.map((v, i) => v - p * a[i]))
  return a.map((v, i) => [v, r * v + Math.sqrt(1 - r * r) * w[i]])
}
export const corr = (q) => { const n = q.length, mx = q.reduce((s, v) => s + v[0], 0) / n, my = q.reduce((s, v) => s + v[1], 0) / n; let a = 0, b = 0, c = 0; q.forEach(([x, y]) => { a += (x - mx) * (y - my); b += (x - mx) ** 2; c += (y - my) ** 2 }); return a / Math.sqrt(b * c) }

// ---------- 找得到「外向基因」吗 ----------
export const STRICT = 5e-8 // 这一行常用的严格线
export const need = (q2, alpha = STRICT, pow = 0.8) => (z(1 - alpha / 2) + z(pow)) ** 2 / q2 // 一个位置解释 q2 的差别，要多少人
export const seen = (q2, n, alpha = STRICT) => 1 - Phi(z(1 - alpha / 2) - Math.sqrt(q2 * n))
export const HUNT = [50, 500, 5000, 50000, 1000000]
// 一百张卡。真的作用按研究里的大小给（多数不到 0.006），人越多，晃动 1/√N 越小
export function cards(seed) { const g = rng(seed), real = Array.from({ length: 100 }, () => (g.u() < 0.4 ? 0.0035 * g.norm() : 0)), noise = HUNT.map(() => real.map(() => g.norm())); return { real, at: HUNT.map((n, j) => real.map((r, i) => Math.max(-0.95, Math.min(0.95, r + noise[j][i] / Math.sqrt(n))))) } }
export const topOf = (k, n) => z(1 - 0.5 / (2 * k)) / Math.sqrt(n) // k 张全没用的卡里，最深那张的 |r| 大约多大（中位数的近似）
export const SHARE = [["双胞胎算出来", 0.47], ["家人和收养算出来", 0.22], ["数位置，扣掉尺子的抖", 0.133], ["数位置，直接加", 0.093], ["用分数去猜一个新人", 0.036]]

// ---------- 老大、老二和独生 ----------
export const HOMES = [0.2, 0.4, 0.25, 0.15] // 一到四个孩子的家庭各占几成，编的
export function byRank(b, homes = HOMES) { // 只有「家里几个孩子」有作用，每多一个加 b；按排行平均
  return homes.map((_, k) => { let s = 0, w = 0; homes.forEach((p, j) => { if (j >= k) { s += p * b * (j + 1); w += p } }); return s / w })
}
export const ORDER = [["外向", 0.62, 0.6], ["平稳", 0.57, 0.638], ["体谅", 0.26, 0.858], ["条理", 0.25, 0.863]] // Rohrer 等 2015，F 和 P

// ---------- 一方水土 ----------
export const worth = (n, rho) => n / (1 + (n - 1) * rho) // 彼此像 rho 的 n 个人，顶几个互不相干的人
export const fooled = (perFarm, rho, line = 1.96) => 2 * (1 - Phi(line / Math.sqrt(1 + (perFarm - 1) * rho))) // 什么差别都没有，照平常算法却说「有差别」的机会
export function farms(seed, k, per, rho) { // 每边 k 个农场，每个 per 人，稻麦没有差别
  const g = rng(seed), side = () => Array.from({ length: k }, () => { const m = Math.sqrt(rho) * g.norm(); return Array.from({ length: per }, () => m + Math.sqrt(1 - rho) * g.norm()) }).flat(), a = side(), b = side(), av = (q) => q.reduce((s, v) => s + v, 0) / q.length, va = (q, m) => q.reduce((s, v) => s + (v - m) ** 2, 0) / (q.length - 1), ma = av(a), mb = av(b)
  return { a, b, ma, mb, z: (ma - mb) / Math.sqrt(va(a, ma) / a.length + va(b, mb) / b.length) }
}
export const toD = (r) => (2 * r) / Math.sqrt(1 - r * r) // 两组一样多时
export const ahead = (d) => Phi(d / Math.SQRT2) // 各抽一个人，高的那组赢的机会
export const band = (r, n) => { const f = Math.atanh(r), e = 1.96 / Math.sqrt(n - 3); return [Math.tanh(f - e), Math.tanh(f + e)] }
export const RICE = [["罚陌生人更重", 0.19, 196], ["没把自己画得比家人大", 0.18, 196], ["更偏心自己人", 0.18, 196], ["更爱按关系归类", 0.15, 188], ["没把自己画得比朋友大", 0.07, 190]]
