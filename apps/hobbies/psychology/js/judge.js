// 「看得准吗」这一层的计算：线索、几个人一起看、机器猜人、星座。不碰页面
import { rng, Phi, z, sameSide, alphaK } from "./kernel.js"
export { sameSide, alphaK }

// ---------- 看房间，猜主人 ----------
// Gosling 等 2002，83 间卧室：看的人用了几分，真的有关几分
export const CUES = { o: [["书的种类多", 0.5, 0.44], ["杂志种类多", 0.33, 0.51], ["房间很特别", 0.35, 0.35], ["有装饰", 0.35, 0.21]], a: [["明快", 0.66, 0], ["让人想待着", 0.52, 0], ["杂志摆得齐", null, 0.38], ["唱片种类多", null, 0.26]], c: [["整洁", 0.75, 0.27], ["有条理", 0.7, 0.29], ["干净", 0.61, 0.17]] }
export const ROOM = [["好奇", 0.65, 0.58], ["平稳", 0.36, 0.08], ["条理", 0.33, 0.47], ["外向", 0.22, 0.31], ["体谅", 0.2, 0.2]] // 名字、看准几分、几个人看法像几分
export const lens = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / Math.sqrt(v.length) : 0) // 几条互不相干的线索一样重地用，和真相的相关
export const crew = (r1, c, k) => r1 * Math.sqrt(k / (1 + (k - 1) * c)) // 一个人看准 r1，彼此像 c，k 个人平均
export const single = (rk, c, k) => rk / Math.sqrt(k / (1 + (k - 1) * c))

// ---------- 谁最懂你 ----------
// Connelly 和 Ones 2010：别人打的分和自己打的分的相关，没有修正过的原始数
export const WHO = ["家人", "朋友", "室友", "同事", "点头之交", "陌生人"]
export const SEEN = { 外向: [0.48, 0.4, 0.38, 0.24, 0.34, 0.22], 条理: [0.42, 0.38, 0.38, 0.18, 0.24, 0.13], 好奇: [0.43, 0.37, 0.35, 0.2, 0.11, 0.12], 体谅: [0.37, 0.29, 0.26, 0.23, 0.17, 0.09], 平稳: [0.43, 0.33, 0.32, 0.14, 0.17, 0.08] }
export const clear = (r, a, b) => r / Math.sqrt(a * b) // 扣掉两把尺子的抖

// ---------- 机器猜你 ----------
export const both = (a, b, c) => Math.sqrt((a * a + b * b - 2 * a * b * c) / (1 - c * c)) // 两样消息合起来
export function top(r, p = 0.1) { // 机器挑出的前 p，真在前 p 的占几成
  const c = z(1 - p), e = Math.sqrt(1 - r * r); let s = 0
  for (let i = 0; i < 4000; i++) { const x = c + ((i + 0.5) / 4000) * 7; s += Math.exp((-x * x) / 2) * (1 - Phi((c - r * x) / e)) * (7 / 4000) }
  return s / Math.sqrt(2 * Math.PI) / p
}
// 编的二十样喜欢，w 是我设的「和外向有几分关系」
export const LIKES = [["唱 K", 1.3], ["跳舞", 1.2], ["音乐节", 1.1], ["狼人杀", 1], ["组织聚餐", 1.4], ["街头采访", 0.7], ["篮球", 0.5], ["脱口秀", 0.4], ["火锅", 0], ["猫", 0], ["旅行", 0.1], ["摄影", -0.1], ["烘焙", 0], ["跑步", 0], ["长篇小说", -0.9], ["编程", -0.8], ["单机游戏", -1], ["拼图", -0.9], ["凌晨的便利店", -0.6], ["老电影", -0.7]]
export function person(g, n = 5) { // 先有一个外向的位置，再由它抽出 n 样喜欢。0.4 是调到和真机器差不多准（长跑约 69%）
  const x = g.norm(), pool = LIKES.map((l, i) => [i, Math.exp(l[1] * x * 0.4)]), got = []
  while (got.length < n) { let k = g.u() * pool.reduce((s, q) => s + q[1], 0), j = 0; while (j < pool.length - 1 && (k -= pool[j][1]) > 0) j++; got.push(pool.splice(j, 1)[0][0]) }
  return { x, got, m: got.reduce((s, i) => s + LIKES[i][1], 0) }
}
export function duel(seed, n = 5) { const g = rng(seed); for (;;) { const a = person(g, n), b = person(g, n); if (Math.abs(a.m - b.m) > 0.05 && Math.abs(a.x - b.x) > 0.15) return [a, b] } }
export function longrun(n = 5, times = 4000, seed = 5) { const g = rng(seed); let k = 0, all = 0; for (let i = 0; i < times; i++) { const a = person(g, n), b = person(g, n); all++; k += a.m === b.m ? 0.5 : (a.m > b.m) === (a.x > b.x) ? 1 : 0 } return k / all }

// ---------- 星座和血型 ----------
export const LIKED = [["处女座", 15], ["狮子座", 41], ["天秤座", 46]]
export const chi = (o) => { const e = o.reduce((a, b) => a + b, 0) / o.length; return o.reduce((s, v) => s + (v - e) ** 2 / e, 0) }
export const chiP2 = (x) => Math.exp(-x / 2) // 两个自由度
export const share = (F, df, N) => (df * F) / (df * F + N - df - 1) // 分组能解释几成差别
export const lucky = (k, a = 0.05) => 1 - (1 - a) ** k
export function sixty(seed) { const g = rng(seed); return Array.from({ length: 60 }, () => g.u() < 0.05) } // 什么都没有，也各有 5% 碰巧过线
export const blur = (N, k = 12) => 1.96 / Math.sqrt(N / k) // 每组平均数的误差有多宽，单位是标准差
