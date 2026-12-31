// 「以后怎么办」这一间的计算：两种公平、抓得准和罚得重、赔率、抽屉。不碰页面
import { rng, Phi, pdf } from "./kernel.js"
import { gamma } from "./cause.js"
import { lift, ten, alarm } from "./lie.js"
import { six, eight, cell } from "./saw.js"
import { pairs } from "./proof.js"
export { lift }
const sig = (x) => 1 / (1 + Math.exp(-x))
const pois = (g, m) => { const L = Math.exp(-m); let k = 0, p = 1; do { k++; p *= g.u() } while (p > L); return k - 1 }

// ---------- 能不能预测谁会再犯 ----------
export const wrong = (base, ppv, miss) => (base / (1 - base)) * ((1 - ppv) / ppv) * (1 - miss) // 冤枉率
export const level = (b1, b2, ppv, miss) => 1 - wrong(b2, ppv, miss) / wrong(b1, ppv, 0) // 要和第二群人的冤枉率一样，第一群人得漏掉几成
export const right = (base, hurt, miss) => (base * (1 - miss)) / (base * (1 - miss) + (1 - base) * hurt) // 说「会」的里头说中几成
export const DEED = ["没买票就上车", "拿走别人的伞", "在墙上乱画", "翻墙进了公园", "把车停在草地上", "撕掉了告示"]
export const chance = (age, prior) => sig(-0.35 - 0.05 * (age - 32) + 0.28 * (prior - 2)) // 只看两样：年纪、以前几次
export function twenty(seed, n = 20) {
  const g = rng(seed)
  return Array.from({ length: n }, () => { const age = Math.min(66, 18 + Math.floor(14 * gamma(g, 1.3))), prior = Math.min(14, Math.floor(3.2 * gamma(g, 0.7))), deed = g.int(DEED.length), p = chance(age, prior); return { age, prior, deed, hair: g.int(3), p, will: g.u() < p, bot: p > 0.5 } })
}
export const tally = (Q, say) => { const hit = Q.filter((x, i) => x.will && say[i]).length, will = Q.filter((x) => x.will).length, hurt = Q.filter((x, i) => !x.will && say[i]).length; return { hit, hurt, miss: will - hit, will, ok: hit + Q.length - will - hurt } }

// ---------- 抓得准，还是罚得重 ----------
export const weigh = (p, years, k = 0.8) => { let s = 0; for (let i = 0; i < years; i++) s += k ** i; return p * s } // 每远一年，只当 k 倍重
export const COINS = 10
export const rule = (sharp) => ({ p: 0.1 + 0.05 * sharp, days: 2 + 2 * (COINS - sharp) }) // sharp 枚硬币放在「抓得准」
export const back = (sharp, k = 0.8) => { const r = rule(sharp); return 1 - Math.exp(-weigh(r.p, r.days, k) / 1.5) } // 几成人还伞
export const top = (k = 0.8) => { let b = 0; for (let i = 0; i <= COINS; i++) if (back(i, k) > back(b, k)) b = i; return b }

// ---------- 吓一吓他们 ----------
export const NINE = [["第一次，1967 年", 17, 43], ["第二次", 12, 17], ["第三次", 39, 41], ["第四次，四种带法里的一种", 28, 39], ["第五次", 11, 41], ["第六次", 67, 81]] // 没去的、去了的，一百个里几个。能写成百分数的六次
export function calmer(harm = 0.3, { n = 40000, k = 1, q = 0.1, seed = 6 } = {}) { // 挑去年最糟的一成带去。harm：去了以后多几成
  const g = rng(seed), d = Array.from({ length: n }, () => { const r = 2 * gamma(g, k); return [pois(g, r), pois(g, r * (1 + harm)), pois(g, r), g.u()] }).sort((a, b) => b[0] - a[0] || a[3] - b[3]).slice(0, Math.round(n * q)), m = (i) => d.reduce((s, x) => s + x[i], 0) / d.length
  return { before: m(0), went: m(1), stay: m(2) }
}

// ---------- 怎样真的少犯 ----------
// 真的从 50% 降到 p1。看得出来的一定登出来，看不出来的只登 q。登出来的平均报多大
export function drawer(n, { or = 0.87, q = 0.2, base = 0.5 } = {}) {
  const p1 = lift(base, or), d = base - p1, se = Math.sqrt((p1 * (1 - p1) + base * (1 - base)) / n), a = 1.959964 - d / se, win = 1 - Phi(a)
  return { real: p1, told: base - d - (se * pdf(a) * (1 - q)) / (win + q * (1 - win)), win }
}
export const thin = (take, full = 0.28) => ({ each: take * full, times: (0.5 / take) ** 2 }) // 来了 take 成的人，摊到每个抽中的人身上；要看得一样清楚，人数得多几倍

// ---------- 最后一张图 ----------
const last = (runs, id, ok) => runs.filter((r) => r.id === id && ok(r)).at(-1), arr = (n) => (r) => Array.isArray(r.a) && r.a.length === n && r.seed
const count = (list) => ({ miss: [list.filter(([t, s]) => t && !s).length, list.filter(([t]) => t).length], hurt: [list.filter(([t, s]) => !t && s).length, list.filter(([t]) => !t).length] })
export function mine(runs) {
  const out = [], add = (name, id, list) => out.push({ name, id, ...count(list) })
  let r = last(runs, "certain", arr(6)); if (r) { const R = six(r.seed); add("你有多确定", "certain", R.map((x, i) => [x.there, x.there ? cell(x, r.a[i][0]) === "hit" : r.a[i][0] >= 0])) }
  r = last(runs, "lineup", arr(8)); if (r) { const R = eight(r.seed); add("一排人里挑一个", "lineup", R.map((x, i) => [x.there, x.there ? cell(x, r.a[i]) === "hit" : r.a[i] >= 0])) }
  r = last(runs, "liar", arr(10)); if (r) add("看得出谁在说谎吗", "liar", ten(r.seed).map((x, i) => [x.lie, !!r.a[i]]))
  r = last(runs, "meter", (q) => Number.isFinite(q.line)); if (r) { const q = alarm(r.line); out.push({ name: "测谎机", id: "meter", miss: [(1 - q.hit) * 10, 10], hurt: [q.fa * 10, 10], line: true }) }
  r = last(runs, "ridge", arr(10)); if (r) add("指纹专家也会看错", "ridge", pairs(r.seed).map((x, i) => [x.same, !!r.a[i]]))
  r = last(runs, "repeat", arr(20)); if (r) add("能不能预测谁会再犯", "repeat", twenty(r.seed).map((x, i) => [x.will, !!r.a[i]]))
  return out
}
