// 「在哪儿发生」这一间的计算：挤不挤、搬家账、第三件事、抽签。不碰页面
import { rng, Phi } from "./kernel.js"
import { gamma } from "./cause.js"
export { Phi, rng }
const sum = (a) => a.reduce((x, y) => x + y, 0), avg = (a) => sum(a) / a.length
const pois = (g, m) => { const L = Math.exp(-m); let k = 0, p = 1; do { k++; p *= g.u() } while (p > L); return k - 1 }

// ---------- 挤在几条街上 ----------
export const beans = (seed, n, streets = 1000) => { const g = rng(seed), a = Array(streets).fill(0); for (let i = 0; i < n; i++) a[g.int(streets)]++; return a }
export const holds = (a, q = 0.5) => { const s = [...a].sort((x, y) => y - x), all = sum(s) * q; let t = 0, k = 0; while (t < all - 1e-9) t += s[k++]; return k / a.length } // 装下 q 那么多事，要用几成街
export const loose = (n, streets = 1000, times = 24) => { let s = 0; for (let i = 1; i <= times; i++) s += holds(beans(i, n, streets)); return s / times }
export const CITY = [["几座小城", 0.028, 0.021, 0.035], ["几座大城", 0.051, 0.042, 0.06]] // Weisburd 2015，装下一半的事要几成街
export const KIND = [["所有的事", 0.045, 0.347], ["顺手拿走东西", 0.028, 0.237], ["动手打人", 0.032, 0.184], ["抢东西", 0.025, 0.072], ["最少见、最重的", 0.003, 0.003]] // Chalfin 等 2020，纽约：真的、随便撒的
export const LAST = [["抢东西", 0.964, 0.393], ["所有的事", 0.598, 0.483]] // Hipp 和 Kim，最多的 5% 街：今年挑今年量、去年挑今年量
// 一片 40 × 40 的格子：大片有大片的底子，小格有小格的底子
export function field(seed = 5, n = 5000) {
  const g = rng(seed), big = Array.from({ length: 16 }, () => gamma(g, 1.5)), r = Array.from({ length: 1600 }, (_, i) => big[Math.floor((i % 40) / 10) + 4 * Math.floor(i / 400)] * gamma(g, 0.25)), t = sum(r), a = Array(1600).fill(0), c = []
  let s = 0; for (const v of r) c.push((s += v / t))
  for (let i = 0; i < n; i++) { const u = g.u(); let lo = 0, hi = 1599; while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < u) lo = m + 1; else hi = m } a[lo]++ }
  return a
}
export const merge = (a, k) => { const n = 40 / k, b = Array(n * n).fill(0); a.forEach((v, i) => (b[Math.floor((i % 40) / k) + n * Math.floor(i / 40 / k)] += v)); return b }

// ---------- 会不会搬去隔壁 ----------
export const ledger = (corner, other, side) => (side - other) / (other - corner) // 正的是搬走几成，负的是多赚几成
export const chance = (d) => Phi(d / Math.SQRT2) // 两边随便各抽一个，好的那边真的更好的机会
// 街角少掉的 20 件全搬去了隔壁。隔壁原来有街角的 k 倍，看不看得出来
export const notice = (k) => { const z = 20 / Math.sqrt(90 * k + 20 + 81 * k); return Phi(z - 1.959964) + Phi(-z - 1.959964) }

// ---------- 破了一扇窗 ----------
export const rest = (r, a, b) => (r - a * b) / Math.sqrt((1 - a * a) * (1 - b * b)) // 把第三件事拿掉以后还剩多少
export const mood = (m) => (m * m) / (1 + m * m) // 两个答案本来没关系，只是都掺了同一份心情

// ---------- 多装一盏灯 ----------
export const TEN = 10
export function month(seed, k = 40) { // 十个小区，灯一点用也没有。k 越大，小区之间越像
  const g = rng(seed), mu = Array.from({ length: TEN }, () => 10 * (k === Infinity ? 1 : gamma(g, k)))
  const order = Array.from({ length: TEN }, (_, i) => [g.u(), i])
  return { before: mu.map((m) => pois(g, m)), after: mu.map((m) => pois(g, m)), coin: order.sort((a, b) => a[0] - b[0]).slice(0, 5).map((q) => q[1]).sort((a, b) => a - b) }
}
export const worst = (a) => a.map((v, i) => [v, i]).sort((p, q) => q[0] - p[0] || p[1] - q[1]).slice(0, 5).map((q) => q[1]).sort((a, b) => a - b)
export const drop = (q, pick) => { const f = (on) => { const I = Array.from({ length: TEN }, (_, i) => i).filter((i) => pick.includes(i) === on); return [avg(I.map((i) => q.before[i])), avg(I.map((i) => q.after[i]))] }; return { on: f(true), off: f(false) } }
export const replay = (k, times = 1500) => { let w = 0, c = 0, b = 0; for (let s = 1; s <= times; s++) { const q = month(s, k), x = drop(q, worst(q.before)).on, y = drop(q, q.coin).on; w += x[1] - x[0]; b += x[0]; c += y[1] - y[0] } return { worst: w / times, coin: c / times, start: b / times } }
export const LIT = [9, 11, 8, 12, 10], DARK = [11, 9, 13, 8, 12]
export function draws(cut = 0) { // 十个里抽五个，252 种抽法全走一遍
  const x = [...LIT.map((v) => v - cut), ...DARK], all = sum(x), out = []
  const go = (i, n, s) => { if (n === 5) { out.push(s / 5 - (all - s) / 5); return } if (i >= 10) return; go(i + 1, n + 1, s + x[i]); go(i + 1, n, s) }
  go(0, 0, 0); const now = avg(x.slice(0, 5)) - avg(x.slice(5)); return { out, now, p: out.filter((v) => v <= now + 1e-9).length / out.length }
}
export const choose = (n, k) => { let v = 1; for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i; return v }
export const enough = (n, cut = 0.36, mean = 10, sd = 5) => Phi(((cut * mean) / sd) * Math.sqrt(n / 4) - 1.959964) // 一共 n 个小区，一半装灯
export const less = (b, se) => [1 - Math.exp(b), 1 - Math.exp(b + 1.959964 * se), 1 - Math.exp(b - 1.959964 * se)] // 少了几成，和它的两头
