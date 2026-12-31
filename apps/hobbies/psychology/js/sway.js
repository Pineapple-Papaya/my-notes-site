// 「变心」四题要算的东西，不碰页面
import { rng, Phi } from "./kernel.js"
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length
const Z = 1.959964, B = 0.841621

// ---------- 见多了就顺眼 ----------
export const TIMES = [0, 1, 2, 5, 10, 20]
export function parade(dots = 9, r = Math.random) { // 十二个图形，每种次数两个；同一个不连着出现；其中几次带一个小点
  const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
  const times = mix(TIMES.flatMap((t) => [t, t])), left = [...times], list = []
  let last = -1
  for (let n = times.reduce((a, b) => a + b, 0); n > 0; n--) { // 剩得多的先走，才不会最后挤在一起
    const open = left.map((v, i) => [i, v]).filter(([i, v]) => v && i !== last), top = Math.max(...open.map(([, v]) => v))
    let pool = top * 2 >= n + 1 ? open.filter(([, v]) => v === top) : open, k = r() * pool.reduce((a, [, v]) => a + v, 0), pick = pool[0][0]
    for (const [i, v] of pool) { k -= v; if (k <= 0) { pick = i; break } }
    if (!pool.length) break
    left[pick]--; list.push({ i: pick, dot: false }); last = pick
  }
  mix(list.map((_, i) => i)).slice(0, dots).forEach((i) => (list[i].dot = true))
  return { times, list }
}
export const rToD = (r) => (2 * r) / Math.sqrt(1 - r * r)
export const beat = (d) => Phi(d / Math.SQRT2)
export const like = (n, dull, tau = 8) => 1 - Math.exp(-n / tau) - dull * n // 越看越顺，也越看越腻
export const peak = (dull, tau = 8) => (dull * tau >= 1 ? 0 : -tau * Math.log(dull * tau))
export function quad(pts) { // 最小二乘的二次曲线
  const s = Array(5).fill(0), t = [0, 0, 0]
  pts.forEach(([x, y]) => { for (let k = 0; k < 5; k++) s[k] += x ** k; for (let k = 0; k < 3; k++) t[k] += y * x ** k })
  const M = [0, 1, 2].map((i) => [s[i], s[i + 1], s[i + 2], t[i]])
  for (let i = 0; i < 3; i++) { const p = M[i][i]; for (let c = i; c < 4; c++) M[i][c] /= p; for (let j = 0; j < 3; j++) if (j !== i) { const f = M[j][i]; for (let c = i; c < 4; c++) M[j][c] -= f * M[i][c] } }
  const [a, b, c] = M.map((r) => r[3])
  return { a, b, c, top: -b / (2 * c), at: (x) => a + b * x + c * x * x }
}

// ---------- 做了以后才相信 ----------
// Vaidis 等 2024：写之前、写之后（1 到 9 分）、变了多少、散布。三组合计 2724 人有前后两次，这里按平均分到三组
export const LABS = { free: { pre: 1.6, post: 2.6, move: 1.0, sd: 1.81 }, told: { pre: 1.66, post: 2.66, move: 0.97, sd: 1.8 }, other: { pre: 1.62, post: 2.14, move: 0.47, sd: 1.49 }, n: 908 }
export function contrast(a, b, n) { const diff = a.move - b.move, se = Math.sqrt((a.sd ** 2 + b.sd ** 2) / n), sp = Math.sqrt((a.sd ** 2 + b.sd ** 2) / 2); return { diff, se, lo: diff - Z * se, hi: diff + Z * se, z: diff / se, d: diff / sp, dlo: (diff - Z * se) / sp, dhi: (diff + Z * se) / sp } }
export const power = (d, n) => Phi(d * Math.sqrt(n / 2) - Z) + Phi(-d * Math.sqrt(n / 2) - Z)
export const perGroup = (d) => Math.ceil((2 * (Z + B) ** 2) / (d * d))
export function floorRise(noise, n = 20000, seed = 5) { // 真心一点没变，只是每次打分有起伏，而且最低只能打 1 分。挑出第一次打 1 到 3 分的人
  const g = rng(seed), put = (v) => Math.max(1, Math.min(9, Math.round(v))), a = [], b = []
  for (let i = 0; i < n; i++) { const t = 3.4 + 1.6 * g.norm(), x = put(t + noise * g.norm()); if (x > 3) continue; a.push(x); b.push(put(t + noise * g.norm())) }
  return { pre: avg(a), post: avg(b), up: avg(b) - avg(a) }
}
export function selfPick(k, n = 6000, seed = 4) { // 随和的人既觉得自己是自愿的，又容易改口。自愿本身没有作用
  const g = rng(seed), hi = [], lo = []
  for (let i = 0; i < n; i++) { const easy = g.norm(), free = k * easy + Math.sqrt(1 - k * k) * g.norm(), move = 1 + 0.8 * easy + 1.4 * g.norm(); (free > 0 ? hi : lo).push(move) }
  return { hi: avg(hi), lo: avg(lo) }
}

// ---------- 听道理，还是看来头 ----------
// Petty、Cacioppo 和 Goldman 1981，标准化的赞成程度 [专家, 中学生]
export const CELLS = { near: { strong: [0.64, 0.61], weak: [-0.38, -0.58] }, far: { strong: [0.4, -0.12], weak: [0.25, -0.64] } }
export const reasonGap = (c) => avg(c.strong) - avg(c.weak)
export const nameGap = (c) => (c.strong[0] + c.weak[0]) / 2 - (c.strong[1] + c.weak[1]) / 2

// ---------- 先提一个大的要求 ----------
// [只提小的 %, 先大后小 %, 每组人数]
export const DOORS = [["1975 年，第一次", 16.7, 50, 24], ["1975 年，第二次", 31.5, 55, 20], ["1975 年，第三次", 33.3, 54.1, 24], ["2021 年，德国重做", 34, 51, 195]]
export function gap(p, q, n) { const se = Math.sqrt((p * (1 - p) + q * (1 - q)) / n); return { diff: q - p, se, lo: q - p - Z * se, hi: q - p + Z * se, ratio: q / p, odds: q / (1 - q) / (p / (1 - p)) } }
export const needTwo = (p, q) => Math.ceil(((Z + B) ** 2 * (p * (1 - p) + q * (1 - q))) / (q - p) ** 2)
export const catchTwo = (p, q, n) => Phi(Math.abs(q - p) / gap(p, q, n).se - Z)
export const halves = (r) => [0.5 - r / 2, 0.5 + r / 2] // 把相关换成两组各有几成答应
