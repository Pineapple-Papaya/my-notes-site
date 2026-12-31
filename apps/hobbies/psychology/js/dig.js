// 「往深处」这一层的计算：装外向、脑子、暗面、根和网。不碰页面
import { rng, Phi, z, eigen1 } from "./kernel.js"
import { band } from "./change.js"
export { band }

// ---------- 内向的人装外向 ----------
export const gain = (up, down) => ({ quiet: up + down, usual: up }) // 和装安静的比、和照常过的比
export const line = (x, m = 0.3, s = 0.2) => m + s * x // 好处 = 平均 + 斜率 × 有多外向
export const catchIt = (r, n) => 1 - Phi(1.96 - Math.atanh(Math.abs(r)) * Math.sqrt(n - 3)) + Phi(-1.96 - Math.atanh(Math.abs(r)) * Math.sqrt(n - 3)) // 真有 r，n 个人看得出来的机会
export const split = (r, a, b) => { const p = catchIt(r, a), q = catchIt(r, b); return p * (1 - q) + q * (1 - p) } // 一个看见、一个没看见的机会

// ---------- 外向的脑子不一样吗 ----------
// Chen 和 Canli 2022：各项研究合起来的平均差别
export const FLAT = [["平稳", 0.0048, 17], ["外向", 0.0038, 18], ["体谅", 0.0052, 12], ["条理", 0.004, 12], ["好奇", 0.0039, 11]]
export const half = (n) => Math.tanh(1.96 / Math.sqrt(n - 3)) // 真的是零时，量出来会晃到多远
export const cut = half // 要晃过这条线才登得出来
export function filter(r, n) { // 只看过了线的那些：占几成、平均多大、几成方向反了
  const m = Math.atanh(r), s = 1 / Math.sqrt(n - 3), c = 1.96 * s; let p = 0, big = 0, flip = 0
  for (let i = 0; i < 6000; i++) { const u = m - 8 * s + ((i + 0.5) / 6000) * 16 * s; if (Math.abs(u) < c) continue; const w = (Math.exp(-0.5 * ((u - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI))) * ((16 * s) / 6000); p += w; big += w * Math.abs(Math.tanh(u)); if (u * m < 0) flip += w }
  return { p, big: big / p, flip: flip / p }
}
export const need = (r, pow = 0.8) => ((1.96 + z(pow)) / Math.atanh(r)) ** 2 + 3
export function shelf(seed, r, n, many) { const g = rng(seed), m = Math.atanh(r), s = 1 / Math.sqrt(n - 3); return Array.from({ length: many }, () => Math.tanh(m + s * g.norm())) }
export function folds(seed) { const g = rng(seed); return Array.from({ length: 7 }, () => 5 + 7 * g.u()) } // 六张脑图，同一个办法抽出来的

// ---------- 性格里的暗面 ----------
export const share = (k, r) => eigen1(k, r) / k // 第一个方向装得下几成
export function keepers(seed, n, r) { const g = rng(seed), e = Math.sqrt(1 - r * r); return Array.from({ length: n }, () => { const d = g.norm(); return [d, Math.max(0, Math.min(10, 5.95 + 2 * (r * d + e * g.norm())))] }) }

// ---------- 一个根，还是一张网 ----------
export const tied = (l) => l * l // 一个根带着，两样之间的相关
export const direct = (r, p) => r / (1 + (p - 2) * r) // 别的都按住不动，两样之间还剩多少
export const push = (b, p) => b / (1 - (p - 2) * b) // 网里推一样 1 格，别的跟着动多少
export function wire(seed, n, kind, p = 4, l = 0.7) { // 抽人对一遍：根或者网，出来的相关该一样
  const g = rng(seed), b = direct(l * l, p), X = []
  // 网：每样 = b × 别的几样 + 自己的一点，等于从同一个逆矩阵里抽。用条件一样一样地抽
  if (kind === "root") for (let i = 0; i < n; i++) { const f = g.norm(); X.push(Array.from({ length: p }, () => l * f + Math.sqrt(1 - l * l) * g.norm())) }
  else { const s = Math.sqrt(1 - (p - 1) * b * l * l); const x = Array(p).fill(0); for (let i = 0; i < n + 50; i++) { for (let k = 0; k < 4; k++) for (let j = 0; j < p; j++) x[j] = b * x.reduce((a, v, q) => a + (q === j ? 0 : v), 0) + s * g.norm(); if (i >= 50) X.push([...x]) } }
  return X
}
