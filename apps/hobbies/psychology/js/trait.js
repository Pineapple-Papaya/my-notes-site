// 「量一量」这一层的计算：数维度、误差、四个字母、说得真准。不碰页面
import { rng, Phi, z, sameSide, alphaK } from "./kernel.js"
export { sameSide, alphaK }

// ---------- 性格有几个维度 ----------
// Zhou 等 2009 七个因素里的词，g 是它落在第几堆
export const HEAPS = ["活泼还是安静", "勤快还是懒", "让人还是顾自己", "坏心肠", "温和还是急", "特别还是平常", "娇不娇"]
export const WORDS = [["外向", 0], ["勤奋", 1], ["急性子", 4], ["宽厚", 2], ["独特", 5], ["懒散", 1], ["天真", 6], ["活跃", 0], ["自私", 2], ["斯文", 4], ["邪恶", 3], ["普通", 5], ["一丝不苟", 1], ["开朗", 0], ["纯朴", 2], ["娇气", 6], ["冲动", 4], ["多才多艺", 5], ["沉默寡言", 0], ["下贱", 3]]
export function match(piles, real = WORDS.map((w) => w[1])) { // 真数据放在一起的词对，读者也放在一起的有几对
  let all = 0, hit = 0, extra = 0
  for (let i = 0; i < real.length; i++) for (let j = 0; j < i; j++) { const a = real[i] === real[j], b = piles[i] === piles[j]; if (a) all++; if (a && b) hit++; if (!a && b) extra++ }
  return { all, hit, extra }
}
export function corr(X) { // 每行一个人
  const n = X.length, p = X[0].length, m = Array(p).fill(0), s = Array(p).fill(0)
  for (const r of X) for (let j = 0; j < p; j++) m[j] += r[j] / n
  for (const r of X) for (let j = 0; j < p; j++) s[j] += (r[j] - m[j]) ** 2
  const Z = X.map((r) => r.map((v, j) => (v - m[j]) / Math.sqrt(s[j]))), R = Array.from({ length: p }, () => Array(p).fill(0))
  for (const r of Z) for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) R[i][j] += r[i] * r[j]
  for (let i = 0; i < p; i++) for (let j = 0; j < i; j++) R[j][i] = R[i][j]
  return R
}
export function eigen(M) { // 对称矩阵，雅可比转法，从大到小
  const p = M.length, A = M.map((r) => [...r])
  for (let round = 0; round < 60; round++) {
    let off = 0
    for (let i = 0; i < p; i++) for (let j = 0; j < i; j++) off += A[i][j] ** 2
    if (off < 1e-16) break
    for (let i = 1; i < p; i++) for (let j = 0; j < i; j++) {
      if (Math.abs(A[i][j]) < 1e-15) continue
      const th = (A[i][i] - A[j][j]) / (2 * A[i][j]), t = (th < 0 ? -1 : 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c
      for (let k = 0; k < p; k++) { const a = A[k][i], b = A[k][j]; A[k][i] = c * a + s * b; A[k][j] = c * b - s * a }
      for (let k = 0; k < p; k++) { const a = A[i][k], b = A[j][k]; A[i][k] = c * a + s * b; A[j][k] = c * b - s * a }
    }
  }
  return A.map((r, i) => r[i]).sort((a, b) => b - a)
}
export function people(n, seed, { k = 5, m = 4, l = 0.7 } = {}) { // 程序演的：k 阵风，每阵吹 m 个词，负荷 l
  const g = rng(seed), e = Math.sqrt(1 - l * l)
  return Array.from({ length: n }, () => { const f = Array.from({ length: k }, g.norm); return Array.from({ length: k * m }, (_, j) => l * f[Math.floor(j / m)] + e * g.norm()) })
}
export const noise = (n, seed, p = 20) => { const g = rng(seed); return Array.from({ length: n }, () => Array.from({ length: p }, g.norm)) }
const kept = {}
export function chance(n, times = 60) { // 完全随机的数据，每个方向平均装下多少
  if (kept[n]) return kept[n]
  const s = Array(20).fill(0)
  for (let t = 0; t < times; t++) eigen(corr(noise(n, 900 + t * 17 + n))).forEach((v, i) => (s[i] += v / times))
  return (kept[n] = s)
}
export const count = (e, par) => { const i = e.findIndex((v, k) => v <= par[k]); return i < 0 ? e.length : i }

// ---------- 量一量自己 ----------
// 2019 年一份中文研究里 256 个大学生答同一套短题：标准差、可靠程度（α）
export const MINI = { e: [0.78, 0.734], a: [0.56, 0.609], c: [0.64, 0.598], n: [0.75, 0.712], o: [0.68, 0.707] }
export const sem = (sd, rel) => sd * Math.sqrt(1 - rel)
export const half = (k) => 1.96 * sem(...MINI[k])
export const turned = (v, up) => (up ? v : 6 - v)
export function truth(p, rel) { // 量出来排在第 p，真实位置九成五在哪
  const m = rel * z(p), s = Math.sqrt(rel * (1 - rel)), q = Math.sqrt(rel)
  return [Phi((m - 1.96 * s) / q), Phi((m + 1.96 * s) / q)]
}

// ---------- 四个字母 ----------
export const FOUR = [0.764, 0.753, 0.612, 0.775]
export const allSame = (rs) => rs.reduce((a, r) => a * sameSide(r), 1)
export const stay = (zz, r) => Phi((r * Math.abs(zz)) / Math.sqrt(1 - r * r)) // 第一次量在离刀口 zz 的地方，第二次还在同一边
export function pairs(n, r, seed) { const g = rng(seed), e = Math.sqrt(1 - r * r); return Array.from({ length: n }, () => { const a = g.norm(); return [a, r * a + e * g.norm()] }) }

// ---------- 说得真准 ----------
export const pmf = (n, p, k) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return c * p ** k * (1 - p) ** (n - k) }
export const atLeast = (n, p, k) => { let s = 0; for (let i = k; i <= n; i++) s += pmf(n, p, i); return s }
export const factor = (you, others) => you / others // 看见「说中了」，是你的可能翻几倍
export const need = (f, crowd = 100) => (f <= 1 ? Infinity : Math.ceil(Math.log(crowd) / Math.log(f) - 1e-9))
