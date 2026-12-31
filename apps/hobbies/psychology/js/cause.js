// 「为什么会犯」这一间的计算：年纪、一小撮人、家里的钱、冷血的线。不碰页面
import { rng, Phi, pdf, z, bayes } from "./kernel.js"
export { bayes }

// ---------- 多大年纪 ----------
export const AGES = [10, 15, 20, 25, 30, 40, 50, 60]
const bump = (a, top, up, down) => Math.exp(-((a - top) ** 2) / (2 * (a < top ? up : down) ** 2))
// 两种样子，最高处都是 1。照研究里说的形状画的，不是描的：美国的老样子，十几岁后半段最高，掉得快；台湾的，二十大几到三十出头最高，掉得慢
export const teen = (a) => bump(a, 18, 2.6, 7) * 0.88 + 0.12 * bump(a, 25, 6, 20)
export const later = (a) => bump(a, 30, 7, 14)
export const like = (v, f) => { const m = Math.max(...v, 1e-9), t = AGES.map(f), k = Math.max(...t); return AGES.reduce((s, _, i) => s + Math.abs(v[i] / m - t[i] / k), 0) / AGES.length } // 平均差多少
export const topOf = (v) => AGES[v.indexOf(Math.max(...v))]
// 两群人叠出来。每人每年几次，按全体人平均
export const always = (a, share = 0.05, n = 10) => share * n * Math.min(1, Math.max(0, (a - 8) / 5))
export const teens = (a, share = 0.3, n = 2) => share * n * Math.min(1, Math.max(0, (a - 12) / 2)) * Math.min(1, Math.max(0, (24 - a) / 5))
export const both = (a, s1, n1, s2, n2) => always(a, s1, n1) + teens(a, s2, n2)

// 一群其实没有分群的人：底子一个接一个，连成一片。照高低切成 m 份，每份取平均
export function noGroups(m, n = 60, seed = 12) {
  const g = rng(seed), who = Array.from({ length: n }, () => ({ h: gamma(g, 2.2), at: 18 + 1.6 * g.norm() })).sort((a, b) => a.h - b.h), f = (q, a) => q.h * bump(a, q.at, 3.4, 9), X = Array.from({ length: 26 }, (_, i) => 10 + i)
  const lines = who.map((q) => X.map((a) => f(q, a)))
  return { X, lines, means: Array.from({ length: m }, (_, k) => { const L = lines.slice(Math.round((k * n) / m), Math.round(((k + 1) * n) / m)); return X.map((_, i) => L.reduce((s, l) => s + l[i], 0) / L.length) }) }
}

// ---------- 一小撮人 ----------
export const gamma = (g, k) => { // 形状 k、平均 1
  let boost = 1, a = k; if (a < 1) { boost = Math.pow(g.u() || 1e-12, 1 / a); a += 1 }
  const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d)
  for (;;) { const x = g.norm(), v = (1 + c * x) ** 3; if (v <= 0) continue; const u = g.u(); if (Math.log(u || 1e-12) < 0.5 * x * x + d - d * v + d * Math.log(v)) return (d * v * boost) / k }
}
const pois = (g, m) => { if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * g.norm())); const L = Math.exp(-m); let k = 0, p = 1; do { k++; p *= g.u() } while (p > L); return k - 1 }
export const scatter = (seed, people = 100, things = 100) => { const g = rng(seed), a = Array(people).fill(0); for (let i = 0; i < things; i++) a[g.int(people)]++; return a } // 随便落
export const snow = (seed, w = 1, people = 100, things = 100) => { const g = rng(seed), a = Array(people).fill(0); let sum = people; for (let i = 0; i < things; i++) { let t = g.u() * sum, k = 0; while ((t -= 1 + w * a[k]) > 0 && k < people - 1) k++; a[k]++; sum += w } return a } // 做过一次，下一次更容易落在他头上
export const share = (a, q) => { const s = [...a].sort((x, y) => y - x), n = Math.round(s.length * q), t = s.reduce((x, y) => x + y, 0); return t ? s.slice(0, n).reduce((x, y) => x + y, 0) / t : 0 }
// 很多人、平均每人一件。k = null 是人人机会一样
export function crowd(k, { n = 40000, m = 1, seed = 3 } = {}) { const g = rng(seed); return Array.from({ length: n }, () => pois(g, k == null ? m : m * gamma(g, k))) }
// 底子不同（形状 k）的一百个人分一百件事。和 snow(1 / k) 是同一个分布
export const uneven = (seed, k, people = 100, things = 100) => { const g = rng(seed), r = Array.from({ length: people }, () => gamma(g, k)), t = r.reduce((x, y) => x + y, 0), a = Array(people).fill(0); for (let i = 0; i < things; i++) { let u = g.u() * t, j = 0; while ((u -= r[j]) > 0 && j < people - 1) j++; a[j]++ } return a }
export const often = (make, q = 0.05, n = 400) => { let s = 0; for (let i = 1; i <= n; i++) s += share(make(i), q); return s / n } // 重来 n 次的平均
// 今年最多的那 q，明年还占多少
export function nextYear(k, { n = 40000, m = 1, q = 0.05, seed = 9 } = {}) { const g = rng(seed), d = Array.from({ length: n }, () => { const r = k == null ? m : m * gamma(g, k); return [pois(g, r), pois(g, r), g.u()] }).sort((a, b) => b[0] - a[0] || a[2] - b[2]), c = Math.round(n * q), sum = (i, a) => a.reduce((s, x) => s + x[i], 0), top = d.slice(0, c); return { now: sum(0, top) / sum(0, d), next: sum(1, top) / sum(1, d) } }
export const curve = (a, qs = [0.05, 0.1, 0.2, 0.3, 0.5, 1]) => qs.map((q) => share(a, q))
export const REAL = { 0.05: 0.5, 0.1: 0.66, 0.2: 0.82 }

// ---------- 家里的钱 ----------
export const HR = [ // Sariaslan 等 2014：最穷的五分之一比最富的
  { name: "什么都没扣掉", v: 6.78, lo: 6.23, hi: 7.38 }, { name: "扣掉父母读书、年纪和生病", v: 3.93, lo: 3.59, hi: 4.3 }, { name: "只在表兄弟姐妹里比", v: 1.89, lo: 1.4, hi: 2.56 }, { name: "只在亲兄弟姐妹里比", v: 0.95, lo: 0.44, hi: 2.03 }]
// 编的世界：家里共有的一样东西 u 既让家里手头紧（load），也让事情变多（push）；钱自己的作用是 cash；fam 是钱先改了全家住哪儿，再一起落到两个孩子头上。每家两个孩子，钱有起伏
export function homes({ cash = 0, fam = 0, push = 0.8, load = 0.8, n = 30000, seed = 4 } = {}) {
  const g = rng(seed), d = []
  for (let i = 0; i < n; i++) { const u = g.norm(), poor = [0, 0].map(() => load * u + 0.6 * g.norm()), home = (poor[0] + poor[1]) / 2; for (const x of poor) d.push([i, x, push * u + cash * x + fam * home + g.norm()]) }
  return d
}
const slopeOf = (xy) => { const n = xy.length, a = xy.reduce((s, [x]) => s + x, 0) / n, b = xy.reduce((s, [, y]) => s + y, 0) / n; let p = 0, q = 0; for (const [x, y] of xy) { p += (x - a) * (y - b); q += (x - a) ** 2 } return p / q }
export const across = (d) => slopeOf(d.map(([, x, y]) => [x, y])) // 全体人一起比
export const within = (d) => { const o = []; for (let i = 0; i < d.length; i += 2) o.push([d[i][1] - d[i + 1][1], d[i][2] - d[i + 1][2]]); return slopeOf(o) } // 只比一家里的两个
export const biasOf = (push, load) => (push * load) / (load * load + 0.36) // 公式：多算了多少
export const seOf = (lo, hi) => (Math.log(hi) - Math.log(lo)) / (2 * 1.96)
export const wide = (se, times) => [Math.exp(-1.96 * se / Math.sqrt(times)), Math.exp(1.96 * se / Math.sqrt(times))] // 人多几倍，区间缩成多宽（中间放在 1）

// ---------- 冷血 ----------
export const cut = (p) => z(1 - p) // 线右边占 p，线在哪儿
export const over = (c) => 1 - Phi(c)
export const near = (c, w = 0.5) => (Phi(c) - Phi(c - w)) / over(c) // 线左边半格里的人，是线右边的几倍
// 尺子会抖。第一次过线的人，第二次还过线的占几成。r 是两次量出来有多一致
export function stay(c, r) { let s = 0; const h = 0.01, k = Math.sqrt(1 - r * r); if (r >= 1) return 1; for (let x = c + h / 2; x < c + 7; x += h) s += pdf(x) * (1 - Phi((c - r * x) / k)) * h; return s / over(c) }
export const rToD = (r) => (2 * r) / Math.sqrt(1 - r * r) // 相关换成两座山隔几格
export const lap = (d) => 2 * Phi(-Math.abs(d) / 2) // 两座山叠在一起的部分
export { rng, pdf, z, Phi }
