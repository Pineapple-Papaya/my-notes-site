// 「你和我」四题要算的东西，不碰页面
import { rng, Phi } from "./kernel.js"
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length
const Z = 1.959964, B = 0.841621
export function corr(x, y) { const a = avg(x), b = avg(y); let p = 0, q = 0, r = 0; x.forEach((v, i) => { p += (v - a) * (y[i] - b); q += (v - a) ** 2; r += (y[i] - b) ** 2 }); return p / Math.sqrt(q * r) }
export const need = (r) => Math.ceil(((Z + B) / Math.atanh(r)) ** 2 + 3) // 八成把握看见相关 r，要几个人
export const see = (r, n) => Phi(Math.atanh(r) * Math.sqrt(n - 3) - Z)
export const sameWay = (r) => 0.5 + Math.asin(r) / Math.PI // 随便抽两个人，这头高的那头也高的机会
export function cloud(r, n = 200, seed = 7) { // 一团点，相关正好是 r
  const g = rng(seed), x = Array.from({ length: n }, () => g.norm()), e = Array.from({ length: n }, () => g.norm())
  const std = (a) => { const m = avg(a), s = Math.sqrt(avg(a.map((v) => (v - m) ** 2))); return a.map((v) => (v - m) / s) }
  const u = std(x), k = avg(u.map((v, i) => v * e[i])), w = std(e.map((v, i) => v - k * u[i]))
  return u.map((v, i) => [v, r * v + Math.sqrt(1 - r * r) * w[i]])
}

// ---------- 理想型准不准 ----------
// Eastwick 等 2024 表 5：[说法, 嘴上打几分（1 到 11）, 实际和喜欢程度的关系]
export const TRAITS = [["好看", 8.86, 0.42], ["聪明", 9.39, 0.38], ["幽默", 9.34, 0.36], ["体贴", 9.59, 0.4], ["诚实", 10.08, 0.43], ["懂我", 9.84, 0.42], ["有上进心", 8.13, 0.22], ["爱运动", 7.16, 0.1], ["有趣", 9.43, 0.38], ["敏感细腻", 8.1, 0.28], ["亲密时合拍", 9.26, 0.56], ["身材好", 8.02, 0.32], ["自信", 8.77, 0.18], ["性感", 8.39, 0.42], ["经济稳当", 8.38, 0.2], ["支持我", 9.92, 0.49], ["会打扮", 8.19, 0.24], ["会听我说", 9.69, 0.35], ["忠诚", 10.1, 0.51], ["成功", 8.22, 0.29], ["爱冒险", 7.89, 0.16], ["工作好", 8.3, 0.24], ["信教", 4.83, 0.04], ["有耐心", 9.35, 0.29], ["外向", 7.7, 0.13], ["爱挑剔", 3.41, -0.04], ["靠得住", 9.26, 0.33], ["容易焦虑", 3.1, 0.02], ["乐意尝新", 8.64, 0.23], ["安静", 5.53, 0.07], ["热心", 9.61, 0.4], ["丢三落四", 2.8, -0.05], ["情绪稳定", 9.26, 0.26], ["古板", 4.02, -0.07], ["身上好闻", 9.1, 0.45]]
export const CARDS = ["忠诚", "诚实", "支持我", "懂我", "会听我说", "聪明", "有耐心", "幽默", "情绪稳定", "亲密时合拍", "身上好闻", "好看", "自信", "性感", "经济稳当"]
export function ranks(names = CARDS) { // 只在这几条里重新排
  const t = names.map((n) => TRAITS.find((x) => x[0] === n)), place = (k) => { const s = names.map((n, i) => i).sort((a, b) => t[b][k] - t[a][k] || a - b); return names.map((_, i) => s.indexOf(i) + 1) }
  return { say: place(1), real: place(2) }
}
// 一个小例子：七条，[我想要几分, 大家平均想要几分, 他有几分, 一般人有几分]
export const SAMPLE = [["忠诚", 10, 9.6, 9, 8.8], ["幽默", 9, 8.4, 9, 7.4], ["好看", 6, 7.4, 6, 6.8], ["聪明", 8, 8.4, 7, 7.6], ["爱运动", 7, 5.4, 6, 5.2], ["安静", 3, 4.4, 5, 4.6], ["信教", 1, 2.2, 3, 2.4]]
export const sampleFit = () => ({ raw: corr(SAMPLE.map((r) => r[1]), SAMPLE.map((r) => r[3])), own: corr(SAMPLE.map((r) => r[1] - r[2]), SAMPLE.map((r) => r[3] - r[4])) })
// 很多对：common 对方像不像「大家都想要的样子」，own 对方像不像「我特别想要的」，rosy 喜欢上以后把对方看得更像
export function couples({ own = 0, rosy = 0, n = 1500, seed = 9 } = {}) {
  const g = rng(seed), J = 20, c = Array.from({ length: J }, () => 1.2 * g.norm()), I = [], R = [], like = []
  for (let i = 0; i < n; i++) {
    const mine = Array.from({ length: J }, () => g.norm()), good = g.norm(), fit = g.norm(), love = 0.45 * good + own * fit + g.norm()
    I.push(mine.map((v, j) => c[j] + v)); like.push(love)
    R.push(mine.map((v, j) => (0.6 + 0.4 * good) * c[j] + (0.45 * fit + rosy * love) * v + 1.3 * g.norm()))
  }
  const mi = c.map((_, j) => avg(I.map((r) => r[j]))), mr = c.map((_, j) => avg(R.map((r) => r[j])))
  return { raw: corr(I.map((r, i) => Math.atanh(corr(r, R[i]))), like), own: corr(I.map((r, i) => Math.atanh(corr(r.map((v, j) => v - mi[j]), R[i].map((v, j) => v - mr[j])))), like) }
}

// ---------- 好关系看什么 ----------
// Joel 等 2020 表 2、表 3：[说法, 中选率, 两人之间 1 还是一个人自己 0]
export const THINGS = [["觉得对方认真对待这段关系", 85, 1], ["心里感激对方", 72, 1], ["亲密生活满意", 71, 1], ["吵得多不多", 69, 1], ["在一起多久", 57, 1], ["有没有孩子", 10, 1], ["对自己的生活满意", 88, 0], ["常常情绪低落", 73, 0], ["收入", 43, 0], ["性格外向", 28, 0], ["父母感情好不好", 13, 0], ["心里的理想标准", 10, 0]]
export const shrink = (r2) => 1 - Math.sqrt(1 - r2) // 猜错的幅度小了几成
export const gain = (rel, stay) => Math.max(0, (rel - stay) / (1 - stay)) // 两次都量得有 rel 那么准、两次相关 stay，相减以后还剩多准
export const luck = (k, n) => k / (n - 1) // k 个全是瞎编的问题，也能「解释」几成

// ---------- 人情和面子 ----------
export const least = (T, R, P) => (T - R) / (T - P) // 下一次的分量至少要多重
export const keep = (d, R = 3) => R / (1 - d)
export const cheat = (d, T = 5, P = 1) => T + (d * P) / (1 - d)
export const meet = (d) => 1 / (1 - d)
export function forgive(g, e = 0.05, [T, R, P, S] = [5, 3, 1, 0]) { // 两个人都照着上一回来，对方亏待我时有 g 的机会算了；每次有 e 的机会失手
  let s = [1, 0, 0, 0] // 都好、我好他坏、我坏他好、都坏
  const act = (good) => { const p = good ? 1 : g; return p * (1 - e) + (1 - p) * e }
  for (let k = 0; k < 4000; k++) { const n = [0, 0, 0, 0]; s.forEach((w, i) => { const me = i < 2, he = i % 2 === 0, a = act(he), b = act(me); n[0] += w * a * b; n[1] += w * a * (1 - b); n[2] += w * (1 - a) * b; n[3] += w * (1 - a) * (1 - b) }); s = n }
  return { pay: s[0] * R + s[1] * S + s[2] * T + s[3] * P, both: s[0] }
}
export const sponge = (g, [T, , P] = [5, 3, 1]) => g * T + (1 - g) * P // 专占便宜的人，碰上肯算了的人，平均拿多少
export const DIST = [1, 2, 5, 10, 20, 50, 100], CITY = [130.62, 127.45, 104.92, 88.38, 61.17, 23.6, 9.19], RURAL = [127.56, 120.53, 110.64, 88.96, 66.49, 47.31, 24]
export const spare = (D, V, k) => V / (1 + k * D)
export const FIT = { city: [144.2071, 0.0741], rural: [132.0377, 0.0439] }

// ---------- 玩暴力游戏会变坏吗 ----------
export const halves = (r) => [0.5 - r / 2, 0.5 + r / 2]
export const left = (rel, a = 0.3, b = 0.5) => (a * b * (1 - rel)) / Math.sqrt((1 - a * a * rel) * (1 - b * b * rel)) // 真作用是零，脾气量得有 rel 那么准，扣掉以后还剩多少相关
export const over = (line, m = 0.102, s = 0.05) => Phi((m - line) / s)
