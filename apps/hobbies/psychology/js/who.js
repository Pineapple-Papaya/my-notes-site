// 「谁说了算」这一摊的计算：一群人猜、笨公式、三分之二、快想慢想。不碰页面
import { rng, ols } from "./kernel.js"
export const avg = (a) => a.reduce((s, v) => s + v, 0) / a.length
export const mid = (a) => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2 }

// ---------- 一群人猜一头牛 ----------
export function split(g, t) { // 群体的错² = 每个人的错² 平均 − 大家的不同
  const m = avg(g), each = avg(g.map((v) => (v - t) ** 2)), spread = avg(g.map((v) => (v - m) ** 2))
  return { mean: m, crowd: (m - t) ** 2, each, spread }
}
export const left = (n, r) => Math.sqrt(r + (1 - r) / n) // n 个人的平均，错还剩一个人的几成。两两相关 r
export const worth = (n, r) => n / (1 + (n - 1) * r) // 顶几个互不相干的人
export function sweets(seed, n = 100) { // 一罐糖，n 个程序邻居各猜一个。多数人猜少了
  const g = rng(seed), t = 180 + Math.floor(g.u() * 420)
  return { t, all: Array.from({ length: n }, () => Math.max(10, Math.round(t * 0.92 * Math.exp(0.5 * g.norm())))) }
}
export const beat = (all, t, m) => all.filter((v) => Math.abs(v - t) > Math.abs(m - t)).length / all.length // 群体的平均赢过几成的人

// ---------- 专家还是公式 ----------
export const W = [0.35, 0.3, 0.25, 0.2, 0.15], RHO = 0.3, R2 = 0.4 // 五样线索，真的分量，两两相关 0.3，全知道也只能说中四成
const mix = (g, k) => { const c = g.norm(); return Array.from({ length: k }, () => Math.sqrt(RHO) * c + Math.sqrt(1 - RHO) * g.norm()) }
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) s += a[i] * b[j] * (i === j ? 1 : RHO); return s }
const vary = (w) => dot(w, w), hiss = (w) => Math.sqrt((vary(w) * (1 - R2)) / R2)
export const fits = (b, w = W) => dot(b, w) / Math.sqrt(dot(b, b) * (vary(w) + hiss(w) ** 2)) // 照 b 来加，和真的结果相关多少
export const plain = (w = W) => fits(w.map(() => 1), w) // 一样一份的笨公式
export function learned(seed, n, R, w = W) { // 用 n 个人的数据学出精公式，拿到新的人身上，平均相关多少
  const g = rng(seed), h = hiss(w); let s = 0
  for (let r = 0; r < R; r++) {
    const X = [], y = []
    for (let i = 0; i < n; i++) { const x = mix(g, w.length); X.push([1, ...x]); y.push(x.reduce((q, v, j) => q + v * w[j], 0) + h * g.norm()) }
    s += fits(ols(X, y).b.slice(1), w)
  }
  return s / R
}
export const LEARN = [[8, 0.298], [10, 0.372], [15, 0.469], [20, 0.514], [30, 0.558], [50, 0.591], [100, 0.612], [200, 0.622], [500, 0.629]] // learned 跑出来的，测试里重跑核对
export function pupils(seed, n = 20) { // 编出来的学生：三样成绩和以后的平均分
  const g = rng(seed), w = [0.4, 0.3, 0.3], h = hiss(w) * 0.8
  return Array.from({ length: n }, () => { const x = mix(g, 3), y = x.reduce((q, v, j) => q + v * w[j], 0) + h * g.norm(); return { x: x.map((v) => Math.max(30, Math.min(100, Math.round(70 + 12 * v)))), y: Math.max(30, Math.min(100, Math.round(70 + 11 * y))) } })
}
export function corr(a, b) { const p = avg(a), q = avg(b); let s = 0, u = 0, v = 0; a.forEach((x, i) => { s += (x - p) * (b[i] - q); u += (x - p) ** 2; v += (b[i] - q) ** 2 }); return u && v ? s / Math.sqrt(u * v) : 0 }

// ---------- 猜大家会猜多少 ----------
export const deep = (k, p = 2 / 3, start = 50) => start * p ** k // 想 k 层
export const aim = (m, n, p = 2 / 3) => (p * (n - 1) * m) / (n - p) // 别人平均 m，连你 n 个人，该猜多少才正好
export const LEVEL = [["乱猜", 0.28], ["一层", 0.14], ["两层", 0.27], ["三层", 0.13], ["一直想到底", 0.18]]
export function field(seed, n, base = 50) { // 一轮：n 个程序对手。base 是大家以为的平均，头一轮 50，后来是上一轮的平均
  const g = rng(seed)
  return Array.from({ length: n }, () => {
    const u = g.u(); let k = 0, s = 0; for (; k < 4; k++) { s += LEVEL[k][1]; if (u < s) break }
    if (k === 0) return Math.min(100, Math.round(g.u() * Math.min(100, base * 2)))
    if (k === 4) return Math.round(g.u() * 2)
    return Math.max(0, Math.round(deep(k, 2 / 3, base) + 1.6 * g.norm()))
  })
}

// ---------- 快想和慢想 ----------
export const final = (p, fix, spoil) => p * (1 - spoil) + (1 - p) * fix // 第一下对 p，错的改对 fix，对的改错 spoil
export const early = (p, fix, spoil) => (p * (1 - spoil)) / final(p, fix, spoil) // 最后答对的人里，第一下就对的占几成
export const knew = (p, m) => Math.max(0, (p - 1 / m) / (1 - 1 / m)) // m 个选项，扣掉碰巧蒙对的
export const boxes = (a) => { const o = [0, 0, 0, 0]; a.forEach(([x, y]) => o[(x ? 0 : 2) + (y ? 0 : 1)]++); return o } // 先对后对、先对后错、先错后对、先错后错
