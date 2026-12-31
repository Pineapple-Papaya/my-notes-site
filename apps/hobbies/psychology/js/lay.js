// 「换个摆法」这一摊的计算：两种说法、报名表、陪衬、挑花眼。不碰页面
import { rng } from "./kernel.js"
import { heavy, worth } from "./dare.js"

// ---------- 两种说法 ----------
export const HURT = 2.25 // 输的重量
export function twoWays(n = 600, sure = 200, k = HURT) { // 稳的保住 sure，拼的有 sure/n 的机会全保住
  const p = sure / n
  return { save: [worth(sure), heavy(p) * worth(n)], lose: [-k * worth(n - sure), -k * heavy(1 - p, 0.69) * worth(n)] }
}
export const bent = (a, n = 600, p = 1 / 3) => ({ save: [(n * p) ** a, p * n ** a], lose: [(n * (1 - p)) ** a, (1 - p) * n ** a] }) // 只用一条弯线，弯度 a；输的那边是疼，越大越躲
export const evens = (n = 600, sure = 200) => [sure, (sure / n) * n] // 按平均来算，两个方案一样

// ---------- 报名表 ----------
const Z = (x) => { // 正态分布的左边面积
  const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), q = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return x > 0 ? 1 - q : q
}
export const wobble = (b, d, n) => Math.sqrt((b * (1 - b) + (b + d) * (1 - b - d)) / n) // 两组各 n 人，差多少的晃动
export const bar = (b, d, n) => { const p = b + d / 2; return 1.96 * Math.sqrt((2 * p * (1 - p)) / n) } // 差到这么多才算「显著」
export const passes = (b, d, n) => 1 - Z((bar(b, d, n) - d) / wobble(b, d, n)) // 朝对的方向过线的机会
export function printed(b, d, n) { // 只看过线的，平均差多少
  const s = wobble(b, d, n), a = (bar(b, d, n) - d) / s
  return d + (s * Math.exp((-a * a) / 2)) / Math.sqrt(2 * Math.PI) / (1 - Z(a))
}
export const need = (b, d) => { const p = b + d / 2; return Math.ceil((2 * p * (1 - p) * (1.96 + 0.84) ** 2) / d ** 2) } // 有八成机会过线，每组要几人
export function trials(seed, m, b, d, n) { // m 个实验，每个的差，过没过线
  const g = rng(seed), s = wobble(b, d, n), c = bar(b, d, n)
  return Array.from({ length: m }, () => { const v = d + s * g.norm(); return [v, v > c] })
}
// 一千个程序同学填报名表。on 默认勾好，top 放第一行，word 0 没话 1 多数人都来 2 写清楚做什么
export const PULL = { base: 0.3, on: 0.27, top: 0.03, word: [0, 0.01, 0.015] }
export const chance = ({ on, top, word }) => PULL.base + (on ? PULL.on : 0) + (top ? PULL.top : 0) + PULL.word[word]
export function fill(seed, form) { // 留下的人，再过一个月真来的人。默认勾好的里头，有些只是没看见
  const g = rng(seed), p = chance(form); let stay = 0, come = 0
  for (let i = 0; i < 1000; i++) { const u = g.u(), v = g.u(); if (u < p) { stay++; if (v < (u < p - (form.on ? PULL.on : 0) ? 0.8 : 0.25)) come++ } }
  return { stay, come }
}

// ---------- 多摆一个没人要的 ----------
export const luce = (w) => { const t = w.reduce((a, b) => a + b); return w.map((v) => v / t) } // 按各自的分量分
export function menu(people, shown) { // 每人心里有个排行，挑菜单上排最前的。people: [[排行, 占几成]...]，shown: 菜单上有的
  const o = {}; for (const s of shown) o[s] = 0
  for (const [order, share] of people) o[order.find((x) => shown.includes(x))] += share
  return o
}

// ---------- 二十四种果酱 ----------
export const more = (p, k) => 1 - (1 - p) ** k // 六种能中 p，k 倍那么多种能中多少，每六种互不相干
export const JAM = { big: { pass: 242, stop: 145, buy: 4 }, small: { pass: 260, stop: 104, buy: 31 } }
export const search = (n, cost, good = 1) => { // 看 n 种，挑最合心的；每多看一种花 cost。心意 0 到 1 均匀
  return (good * n) / (n + 1) - cost * n
}
export const enough = (cost, top = 40) => { let b = 1; for (let n = 2; n <= top; n++) if (search(n, cost) > search(b, cost) + 1e-12) b = n; return b }
