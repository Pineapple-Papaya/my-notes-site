// 「传开来」四题要算的东西，不碰页面
import { rng, Phi } from "./kernel.js"
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length
const Z = 1.959964

// ---------- 一首歌怎么红的 ----------
const deal = (w, r) => { let k = r * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { k -= w[i]; if (k <= 0) return i } return w.length - 1 }
export function market({ songs = 48, worlds = 8, picks = 1000, herd = 0, seed = 21, gap = 0.45 } = {}) { // 被选中的机会 = 本身好坏 ×（1 + 跟风 × 已有下载数）
  const g = rng(seed), q = Array.from({ length: songs }, () => Math.exp(gap * g.norm())).sort((a, b) => b - a)
  const all = Array.from({ length: worlds }, () => { const d = Array(songs).fill(0); for (let t = 0; t < picks; t++) d[deal(q.map((v, i) => v * (1 + herd * d[i])), g.u())]++; return d.map((v) => v / picks) })
  return { q, all }
}
export const gini = (s) => { let a = 0; for (const x of s) for (const y of s) a += Math.abs(x - y); return a / (2 * s.length * s.reduce((x, y) => x + y, 0)) }
export const wild = (all) => avg(all[0].map((_, i) => { let a = 0, n = 0; for (let j = 0; j < all.length; j++) for (let k = 0; k < j; k++) { a += Math.abs(all[j][i] - all[k][i]); n++ } return a / n })) // 同一首歌，换个世界，份额平均差多少
export const place = (s) => { const o = s.map((v, i) => i).sort((a, b) => s[b] - s[a] || a - b), r = Array(s.length); o.forEach((i, k) => (r[i] = k + 1)); return r }
export function urn(seed, steps = 400) { // 两首一模一样的歌，谁多一个下载，谁就多一分机会
  const g = rng(seed); let a = 1, b = 1; const out = [0.5]
  for (let t = 0; t < steps; t++) { if (g.u() < a / (a + b)) a++; else b++; out.push(a / (a + b)) }
  return out
}
export const nextShare = (s, c, own = 0.35) => (1 - c) * own + c * s // 跟风占 c，自己的口味占剩下的
export const drift = (c, n = 8, s = 0.93, own = 0.35) => { const out = [s]; for (let i = 0; i < n; i++) out.push(nextShare(out.at(-1), c, own)); return out }

// ---------- 一个人改变一场起哄 ----------
export function cascade(th) { const s = [...th].sort((a, b) => a - b), waves = [0]; for (;;) { const now = waves.at(-1), n = s.filter((v) => v <= now).length; if (n === now) return { n, waves }; waves.push(n) } }
export const LINE = Array.from({ length: 100 }, (_, i) => i), SWAP = LINE.map((v) => (v === 1 ? 2 : v))
export const settle = (sd, mean = 25) => { let r = 0; for (let k = 0; k < 20000; k++) { const n = 100 * Phi((r - mean) / sd); if (Math.abs(n - r) < 1e-7) return n; r = n } return r }
export function crowds(sd, times = 300, seed = 4, mean = 25) { const g = rng(seed); return Array.from({ length: times }, () => cascade(Array.from({ length: 100 }, () => mean + sd * g.norm())).n) }
export const glance = (n, { m = 0.66, T = 7, k = 1.38 } = {}) => (m * n ** k) / (T ** k + n ** k) // 街上 n 个人抬头看，过路人几成跟着看

// ---------- 胖会传染吗 ----------
export const toOdds = (p) => p / (1 - p), toP = (o) => o / (1 + o)
export const lift = (p, or) => toP(toOdds(p) * or)
export const seOf = (lo, hi) => (Math.log(hi) - Math.log(lo)) / (2 * Z)
export function apart(a, b) { const d = Math.log(a[0]) - Math.log(b[0]), se = Math.hypot(seOf(a[1], a[2]), seOf(b[1], b[2])); return { d, se, z: d / se } } // 两个赔率比差得清不清
export const hidden = (g, p1 = 0.7, p0 = 0.3) => (1 + (g - 1) * p1) / (1 + (g - 1) * p0) // 藏着的原因能造出多大的赔率比
export function alike(like, { n = 6000, seed = 12 } = {}) { // 完全没有传染：朋友只是在「生活习惯」上相像，每个人各按自己的习惯长胖
  const g = rng(seed), P = (x) => toP(Math.exp(-1.1 + 1.1 * x)); let a = 0, b = 0, c = 0, d = 0
  for (let i = 0; i < n; i++) { const x = g.norm(), y = like * x + Math.sqrt(1 - like * like) * g.norm(), me = g.u() < P(x), he = g.u() < P(y); if (he) { a++; if (me) b++ } else { c++; if (me) d++ } }
  return { yes: b / a, no: d / c }
}
export function town(kind, r = Math.random, N = 22, fill = 8) { // 两种来历，画出来都是一团一团的
  const pts = []
  for (let t = 0; pts.length < N && t < 4000; t++) { const p = [24 + r() * 252, 22 + r() * 146]; if (pts.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 32)) pts.push(p) }
  const n = pts.length, dist = (i, j) => Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]), key = new Set()
  pts.forEach((_, i) => pts.map((_, j) => j).filter((j) => j !== i).sort((a, b) => dist(i, a) - dist(i, b)).slice(0, 3).forEach((j) => key.add(i < j ? `${i}-${j}` : `${j}-${i}`)))
  const edges = [...key].map((s) => s.split("-").map(Number)), near = pts.map((_, i) => edges.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : []))), on = new Set()
  const s1 = Math.floor(r() * n), s2 = pts.map((_, j) => j).sort((a, b) => dist(s1, b) - dist(s1, a))[Math.floor(r() * 4)]
  if (kind) { on.add(s1); on.add(s2); for (let t = 0; on.size < fill && t < 500; t++) { const edge = [...on].flatMap((i) => near[i]).filter((j) => !on.has(j)); on.add(edge.length ? edge[Math.floor(r() * edge.length)] : Math.floor(r() * n)) } }
  else pts.map((_, j) => [j, Math.min(dist(s1, j), dist(s2, j)) + 26 * r()]).sort((a, b) => a[1] - b[1]).slice(0, fill).forEach(([j]) => on.add(j))
  return { pts, edges, on: [...on] }
}

// ---------- 机器劝得动你吗 ----------
export const ODDS = { botKnow: [1.812, 1.26, 2.607], bot: [1.219, 0.838, 1.773], manKnow: [0.843, 0.578, 1.23], gain: [1.487, 0.971, 2.276] }
export const beat = (g) => Phi(g / Math.SQRT2)
