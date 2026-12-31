// 「等一等」这一摊的计算：往后打折、花掉的钱、计划总是拖、什么时候该停。不碰页面
import { rng } from "./kernel.js"

// ---------- 现在就要，还是等等 ----------
export const steady = (x, t, r) => x * Math.exp(-r * t) // 每天少同样的一成分，永远不反悔
export const bend = (x, t, k) => x / (1 + k * t) // 越往后打得越轻
export const flip = (a, b, gap, k) => (a * gap) / (b - a) - 1 / k // 还剩几天时，两个一样好：a(1+k(t+gap)) = b(1+kt)
export const jump = (x, t, b, r) => (t > 0 ? b : 1) * x * Math.exp(-r * t) // 只有「现在」特别重

// ---------- 已经花掉的钱 ----------
export const tree = (spent, more, back, p = 1) => { const go = -spent - more + p * back, stop = -spent; return { go, stop, gap: go - stop } }
export function peek(cost, p, good, bad) { // 先花 cost 看一眼再定，还是现在就一口气定下来
  return { all: p * good - (1 - p) * bad, look: -cost + p * good, stop: 0 }
}

// ---------- 计划总是拖 ----------
export const mean = (mid, tail) => mid * Math.exp((tail * tail) / 2) // 一步的平均，中间值 mid，尾巴 tail
export const hump = (x, mid, tail) => (x <= 0 ? 0 : Math.exp(-((Math.log(x / mid) / tail) ** 2) / 2) / (x * tail * Math.sqrt(2 * Math.PI)))
export function plans(seed, m, n, mid, tail) { // m 次，每次 n 步加起来几天，从小到大
  const g = rng(seed), o = new Float64Array(m)
  for (let i = 0; i < m; i++) { let s = 0; for (let j = 0; j < n; j++) s += mid * Math.exp(tail * g.norm()); o[i] = s }
  return o.sort()
}
export const at = (o, q) => o[Math.min(o.length - 1, Math.floor(q * o.length))]
export const by = (o, d) => { let a = 0, b = o.length; while (a < b) { const c = (a + b) >> 1; o[c] <= d ? (a = c + 1) : (b = c) } return a / o.length }

// ---------- 什么时候该停 ----------
export const win = (n, r) => { if (r === 0) return 1 / n; let s = 0; for (let k = r + 1; k <= n; k++) s += 1 / (k - 1); return (r / n) * s } // 先看 r 个不选，再遇到更好的就停
const pick = (n, k) => { if (k < 0 || k > n) return 0; let v = 1; for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i; return v }
export const near = (n, r, want = 3) => { // 同一个办法，挑中前 want 名的机会；到最后没得挑，就拿最后一个
  if (r === 0) return want / n // 第一张就停，和闭着眼挑一样
  let s = (r / n) * ((want - 1) / (n - 1))
  for (let j = r + 1; j <= n; j++) { let c = 0; for (let k = 1; k <= want; k++) c += pick(n - k, j - 1) / pick(n, j); s += (r / ((j - 1) * j)) * c }
  return s
}
export const best = (n) => { let b = 0; for (let r = 1; r < n; r++) if (win(n, r) > win(n, b)) b = r; return b }
export function line(m) { // 后面还有 m 个，眼前这个要比几成的数大才停（知道数是怎么来的）
  if (m === 0) return 0
  let a = 0.01, b = 1
  for (let i = 0; i < 60; i++) { const c = (a + b) / 2; let s = 0; for (let j = 1; j <= m; j++) s += (c ** -j - 1) / j; s > 1 ? (a = c) : (b = c) }
  return (a + b) / 2
}
export function races(seed, m, n, r, known = false) { // 真的玩 m 局：挑中第一名、前三名的机会
  const g = rng(seed), cut = Array.from({ length: n }, (_, i) => line(n - 1 - i)); let one = 0, three = 0
  for (let i = 0; i < m; i++) {
    const v = Array.from({ length: n }, () => g.u()); let top = 0, pick = n - 1
    for (let j = 0; j < n; j++) { if (v[j] > top) { top = v[j]; if (known ? v[j] >= cut[j] : j >= r) { pick = j; break } } }
    const rank = v.filter((x) => x > v[pick]).length; one += rank === 0; three += rank < 3
  }
  return { one: one / m, three: three / m }
}
export function deal(seed, n = 20) { // 一局的数：每局大小差很远，看第一个猜不出多大算大
  const g = rng(seed), s = 10 ** (1.5 + g.u() * 2.5), o = new Set()
  while (o.size < n) o.add(Math.max(1, Math.round(s * Math.exp(0.6 * g.norm()))))
  return [...o]
}
