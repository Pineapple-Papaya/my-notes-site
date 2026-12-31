// 「有什么用」这一层的计算：场合、预测、成绩、坚毅。不碰页面
import { rng, Phi, sameSide, alphaK } from "./kernel.js"
import { clear } from "./judge.js"
import { band } from "./change.js"
export { sameSide, alphaK, clear, band }

// ---------- 是性格，还是场合 ----------
// Fleeson 和 Gallagher 2009：每样性格有几成起伏在同一个人身上；问卷和一次、和平均的相关
export const SWING = [["外向", 0.78, 0.18, 0.42], ["条理", 0.75, 0.24, 0.48], ["体谅", 0.63, 0.34, 0.55], ["平稳", 0.62, 0.31, 0.53], ["好奇", 0.49, 0.37, 0.56]]
export const ONCE = 0.22 // 只看一刻，外向有几成说的是「这个人」
export const order = (k, one = ONCE) => sameSide(Math.sqrt(alphaK(k, one))) // 各看 k 次比平均，排对谁更闹的机会
export const upset = (one = ONCE, gap = 2) => Phi((-gap * Math.sqrt(one)) / Math.sqrt(2 * (1 - one))) // 两人平均差 gap 个标准差，随便一刻反过来的机会
export const climb = (r1, k, one = ONCE) => r1 * Math.sqrt(alphaK(k, one) / one) // 和一次相关 r1，和 k 次的平均该相关多少
export function moments(seed, at, n, one = ONCE) { const g = rng(seed), b = Math.sqrt(one), w = Math.sqrt(1 - one); return Array.from({ length: n }, () => at * b + w * g.norm()) }
export const SCENES = [["早上刚起床", 1.6], ["上课或开会", 2.4], ["和最好的朋友吃饭", 5.6], ["一桌不认识的人", 2.8], ["给爸妈打电话", 3.9], ["同学过生日", 5.8], ["在图书馆", 1.3], ["一起打球或打游戏", 5.2]]
const hold = (v) => Math.max(1, Math.min(7, Math.round(v * 10) / 10))
export const ACTORS = [["程序甲", -1, 5], ["程序乙", 0, 23], ["程序丙", 1.1, 2]].map(([n, d, s]) => { const g = rng(s); return [n, SCENES.map(([, b]) => hold(b + d + 0.55 * g.norm()))] })
export const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length

// ---------- 性格能预测什么 ----------
// Soto 2019：原来的相关、重做的相关、原来多少人、重做多少人
export const CLAIMS = [["爱热闹的人，更常当带头的", 0.22, 0.45, 169, 747], ["不容易心烦的人，活得更开心", 0.22, 0.52, 7869, 1559], ["体谅人的人，更常去做义工", 0.23, 0.17], ["不体谅人的人，心脏更容易出毛病", 0.15, 0.04, 1108, 1235], ["认真的人，挣得多、位子高", 0.5, -0.07, 194, 481], ["容易心烦的人，和恋人吵得更多", 0.32, 0.01, 712, 1154]]
export const HELD = [1, 1, 1, 0, 0, 0]
// 表里能读到两个数的每一条：原来的，重做的
export const PAIRS = "18 37,22 52,28 18,24 14,35 18,32 35,66 60,32 37,41 54,58 48,20 39,43 35,15 4,26 8,16 17,16 21,19 18,25 6,18 2,34 31,42 13,46 31,43 30,44 42,41 30,38 31,30 23,50 33,22 47,27 21,20 18,35 10,28 12,11 -7,10 17,41 35,17 12,24 33,41 39,43 31,28 15,32 20,35 18,35 16,32 1,25 9,21 10,25 15,30 41,16 15,11 8,16 18,11 3,18 19,23 17,17 32,19 26,24 15,50 -7,34 10,20 24,26 31,19 -2,18 17,22 33,35 29,24 14,34 17,14 20,23 17,22 45,27 27,28 26,28 6,20 23,31 18".split(",").map((s) => s.split(" ").map((v) => v / 100))
export const upper = (r) => sameSide(r) // 高的那一半里，结果也在上半的
export const book = (r) => 0.5 + r / 2 // 教科书的换法：如愿、不如愿本来就只有两档
export const cut = (r) => (2 / Math.PI) * Math.asin(r) // 两样都从中间切成两档以后，还剩多少相关
export const miss = (r) => Math.sqrt(1 - r * r) // 知道了性格，猜一个人的误差还剩几成

// ---------- 认真的人成绩好吗 ----------
// Mammadov 2022，扣掉误差以后的相关
export const FIVE = [["聪明", 0.42], ["认真", 0.27], ["好奇", 0.16], ["爱热闹", 0.01], ["容易紧张", -0.02]]
export const two = (a, b, c) => (a * a + b * b - 2 * a * b * c) / (1 - c * c) // 两样一起猜，解释几成
export const parts = (a, b, c) => { const R = two(a, b, c); return { a: R - b * b, b: R - a * a, both: a * a + b * b - R, R } }
export const WHOLE = 0.278, SHARE = [["聪明", 0.6359], ["认真", 0.2793], ["另外四样", 0.0394 + 0.0184 + 0.0188 + 0.0081]]
export function fill(total = WHOLE) { const n = SHARE.map(([, s]) => Math.round(s * total * 100)); return [...n, 100 - n.reduce((x, y) => x + y, 0)] }

// ---------- 坚毅是新东西吗 ----------
export const chance = (p, or) => { const o = (p / (1 - p)) * or; return o / (1 + o) } // 本来有 p 的机会，几率乘 or 以后
export const ratio = (p, q) => q / (1 - q) / (p / (1 - p))
export function cloud(seed, n, r) { const g = rng(seed), e = Math.sqrt(1 - r * r); return Array.from({ length: n }, () => { const a = g.norm(), b = g.norm(); return [a, b] }).map(([a, b]) => [a, r * a + e * b]) }
