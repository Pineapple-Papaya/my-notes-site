// 「会变吗」这一层的计算：年龄、想改、大事、依恋。不碰页面
import { rng, Phi, pdf, z, sameSide } from "./kernel.js"
import { top } from "./judge.js"
export { top, sameSide }

// ---------- 从二十岁到六十岁 ----------
// 形状照 Bleidorn 等 2022 的文字描的，二十岁当零，单位是标准差
export const LAG = 4.24 // 论文里的「变化」都按隔 4.24 年算
const tidy = (a) => (a <= 20 ? 0.2 : 0.2 - (0.3 * (a - 20)) / 50) // 条理的变化快慢：二十岁 0.20，七十岁 −0.10
export const speed = (a) => tidy(a) / LAG // 每年
export const LIFE = {
  平稳: (a) => ((a - 20) * 1.5) / 80,
  条理: (a) => ((0.2 * (a - 20) - (0.003 * (a - 20) ** 2)) / LAG),
  体谅: (a) => 0.5 * Math.sin((Math.min(1, (a - 20) / 33) * Math.PI) / 2) - Math.max(0, a - 53) * 0.004,
  外向: (a) => (a <= 30 ? 0 : -0.005 * (a - 30)),
}
export const keep = (a) => 0.826 - 1.249 * Math.exp(-0.1049 * a) // 名次稳不稳，照论文给的 5、15、25、50 岁四个点反推的式子
export function crowd(seed, n, up, mess) { // n 个人，大家一起涨 up，各走各的 mess
  const g = rng(seed), a = Array.from({ length: n }, (_, i) => -1.7 + (3.4 * i) / (n - 1)), s = Math.sqrt(a.reduce((q, v) => q + v * v, 0) / n)
  return a.map((v) => [v / s, v / s + up + mess * g.norm()])
}

// ---------- 想改就能改吗 ----------
export const tail = (p) => pdf(z(p)) / p // 最低的那 p 成，平均低多少个标准差
export const rebound = (rel, p = 1 / 3) => (1 - rel) * tail(p) // 什么都不做，下次平均涨多少
export function lowest(seed, n, rel) { // 抽人对一遍
  const g = rng(seed), q = Array.from({ length: n }, () => { const t = Math.sqrt(rel) * g.norm(), e = Math.sqrt(1 - rel); return [t + e * g.norm(), t + e * g.norm()] }).sort((x, y) => x[0] - y[0])
  return q
}
export const rank = (d) => Phi(d) * 100 // 原来在正中间的人，涨 d 以后排到第几

// ---------- 一件大事以后 ----------
// Bühler 等 2023：大五里过了线、最大的那一样；null 是一样都没过线
export const EVENTS = [["第一份工作", 0.276, "条理", 1], ["结婚", 0.175, "好奇", -1], ["毕业", 0.164, "平稳", 1], ["谈恋爱", 0.154, "条理", 1], ["生孩子", 0.098, "外向", -1], ["离婚", 0.096, "条理", 1], ["失业", 0.095, "平稳", 1], ["分手", null], ["退休", null], ["伴侣去世", null]]
export function atLeast(k, n, p) { let c = (1 - p) ** n, s = 0; for (let i = 0; i < k; i++) { s += c; c *= ((n - i) / (i + 1)) * (p / (1 - p)) } return 1 - s }
export const grow = (from, to) => LIFE.条理(to) - LIFE.条理(from)

// ---------- 小时候的依恋 ----------
export const fadeAway = (t, k = 0.9) => k ** t
export const rootLeft = (t, b = 0.3, k = 0.7) => b + (1 - b) * k ** t
export const BABY = [[1, 0.32], [3, 0.35], [5, 0.67], [18, 0.27]] // Fraley 2002：离一岁几年，合起来的相关
export const band = (r, n) => { const f = Math.atanh(r), e = 1.96 / Math.sqrt(n - 3); return [Math.tanh(f - e), Math.tanh(f + e)] }
export const tell = (a, b, pow = 0.8) => ((1.96 + z(pow)) / (Math.atanh(a) - Math.atanh(b))) ** 2 + 3 // 要多少人才分得开两个相关
