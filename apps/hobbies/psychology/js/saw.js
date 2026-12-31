// 「看见了什么」这一间的计算：把握、一排人、问法、两个村子。不碰页面
import { rng, Phi, pdf, z } from "./kernel.js"
const odds = (p) => p / (1 - p)
export const worth = (acc, base) => { const o = odds(acc) * odds(base); return o / (1 + o) } // acc 是底子一半一半时的准头，换个底子还剩多少

// ---------- 一排六个人 ----------
const area = (g, a, b, n = 700) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += g(a + (i + 0.5) * h); return s * h }
// m：这个人有多像；foil：另外五个有多像；c：过了这条线才开口
export const picked = (m, foil, c) => area((x) => pdf(x - m) * Phi(x - foil) ** 5, c, Math.max(c, m, foil) + 7)
export const lineup = (d, foil, c) => { const hit = picked(d, foil, c), wrong = picked(0, foil, c); return { hit, wrong, right: hit / (hit + wrong) } } // d：真的那个比别人像多少
export const nod = (h, s, d = 1.8, c = 1.2) => { const a = picked(d, 0, h), b = picked(0, 0, Math.max(c, h - s)); return a / (a + b) } // 说「非常确定」的线在 h。有人点头以后，认错的人把握抬高 s

// ---------- 一百个人里几个 ----------
export function gap(a, n, b, m) { const p = a / n, q = b / m, se = Math.sqrt((p * (1 - p)) / n + (q * (1 - q)) / m); return { d: p - q, lo: p - q - 1.959964 * se, hi: p - q + 1.959964 * se } }
const se2 = (p, q, n) => Math.sqrt((p * (1 - p) + q * (1 - q)) / n)
export const seen = (p, q, n) => Phi((p - q) / se2(p, q, n) - 1.959964) // 每组 n 个人，看得出来的机会
export const need = (p, q, w = 0.8) => { let n = 4; while (seen(p, q, n) < w) n++; return n }
export const boast = (p, q, n) => { const s = se2(p, q, n), a = 1.959964 - (p - q) / s; return p - q + (s * pdf(a)) / (1 - Phi(a)) } // 看得出来的那几次，平均量出多大

// ---------- 认脸 ----------
export const apart = (hit, wrong) => z(hit) - z(wrong)
export const lean = (hit, wrong) => -(z(hit) + z(wrong)) / 2
export const tally = (a) => { const o = a.filter((x) => x.old), n = a.filter((x) => !x.old), h = o.filter((x) => x.say).length, f = n.filter((x) => x.say).length; return { h, f, o: o.length, n: n.length, d: z((h + 0.5) / (o.length + 1)) - z((f + 0.5) / (n.length + 1)) } }
export const more = (seenShare, all) => odds(seenShare) / odds(all) // 认错的里头占几成，比上所有认人里占几成

// ---------- 编的脸 ----------
// 十样：脸宽、下巴、眼距、眼睛大小、眉毛斜、眉毛高、鼻子、嘴宽、嘴角、额头
export const DIM = 10
const far = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0))
const cut = (x) => Math.max(-1.9, Math.min(1.9, x))
export const jot = (g, w) => Array.from({ length: DIM }, (_, i) => cut((w?.[i] ?? 1) * g.norm()))
export const near = (g, v, r, w) => v.map((x, i) => cut(r * x + Math.sqrt(1 - r * r) * (w?.[i] ?? 1) * g.norm()))
export const again = (g, v) => v.map((x) => cut(x + 0.12 * g.norm())) // 同一个人，换一张照片
export function crowd(g, n, { like, r = 0.35, w, gap: q = 2.2 } = {}) { // n 张互相分得开的脸，和 like 有点像
  const out = []
  for (let k = 0; out.length < n && k < 9000; k++) { const v = like ? near(g, like, r, w) : jot(g, w), t = q * (k > 4000 ? 0.7 : 1); if (out.every((x) => far(x, v) > t) && (!like || far(like, v) > t)) out.push(v) }
  return out
}
export { far }
const shuffle = (g, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = g.int(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }
export { shuffle }
export const HAIR = 6
// 一场：那个人的脸，和后来的六张。there 他在不在；fair 六个人头发一样，不公平时只有一个和他一样
export function round(seed, there, fair) {
  const g = rng(seed), he = { v: jot(g), hair: g.int(HAIR) }, rest = crowd(g, 6, { like: he.v }), at = g.int(6)
  const six = rest.map((v, i) => ({ v, hair: fair || i === at ? he.hair : (he.hair + 1 + ((i * 2 + g.int(2)) % (HAIR - 1))) % HAIR }))
  if (there) six[at] = { v: again(g, he.v), hair: he.hair }
  return { he, six, at, there, fair }
}
export const six = (seed) => shuffle(rng(seed), [1, 1, 1, 0, 0, 0]).map((t, i) => round(seed * 31 + i * 7 + 1, !!t, true))
export const eight = (seed) => shuffle(rng(seed), [0, 1, 2, 3, 0, 1, 2, 3]).map((k, i) => round(seed * 37 + i * 11 + 5, k % 2 === 0, k < 2))
// 一次认人是哪一格：认对、认了别人、没认、说得对不在、冤枉
export const cell = (r, pick) => (r.there ? (pick === r.at ? "hit" : pick < 0 ? "miss" : "other") : pick < 0 ? "no" : "wrong")

// 两个村子。圆耳朵村的人差在眼睛和眉毛，尖耳朵村的人差在鼻子、嘴和下巴
const ROUND = [0.35, 0.35, 1.5, 1.5, 1.5, 1.5, 0.3, 0.3, 0.3, 0.35], SHARP = [0.35, 1.5, 0.3, 0.3, 0.3, 0.3, 1.5, 1.5, 1.5, 0.35]
export function towns(seed) {
  const g = rng(seed), A = crowd(g, 22, { w: ROUND, gap: 1.5 }), B = crowd(g, 14, { w: SHARP, gap: 1.5 }), of = (t) => (v) => ({ v, t })
  const a = A.map(of(0)), b = B.map(of(1)), learn = shuffle(g, [...a.slice(0, 5), ...b.slice(0, 5)])
  const test = shuffle(g, [...a.slice(0, 10).map((x, i) => ({ ...x, old: i < 5 })), ...b.slice(0, 10).map((x, i) => ({ ...x, old: i < 5 }))])
  const drill = Array.from({ length: 5 }, (_, k) => { const t = k === 3, pool = t ? b.slice(10, 14) : a.slice([10, 13, 16, 0, 18][k], [14, 17, 20, 0, 22][k]), key = g.int(4); return { t: t ? 1 : 0, pool, key } }) // 先熟悉：找出一样的那张。四回圆耳朵，一回尖耳朵
  return { learn, test, drill }
}

// ---------- 两辆玩具车 ----------
export const CAR = 4.5 // 一辆真车大概四米半
export const kmh = (carLengths, seconds) => (carLengths * CAR * 3.6) / seconds
export const WORDS = [["撞碎", 40.8], ["相撞", 39.3], ["磕到", 38.1], ["撞到", 34.0], ["碰到", 31.8]] // 1974 年第一个实验，每小时几英里
export const GLASS = { yes: [16, 7, 6], n: 50, bin: [[0.09, 0.27, 0.41, 0.62], [0.06, 0.09, 0.25, 0.5]] }
