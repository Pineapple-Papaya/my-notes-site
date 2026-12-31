// 计算内核：不碰页面。所有数字和图都从这里来，标准答案见 tools/test-kernel.mjs

// ---------- 随机数（固定种子） ----------
export function rng(seed) {
  let a = seed >>> 0
  const u = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  let spare = null
  const norm = () => {
    if (spare !== null) { const s = spare; spare = null; return s }
    let x, y, r
    do { x = 2 * u() - 1; y = 2 * u() - 1; r = x * x + y * y } while (r >= 1 || r === 0)
    const k = Math.sqrt((-2 * Math.log(r)) / r)
    spare = y * k
    return x * k
  }
  return { u, norm, exp: () => -Math.log(1 - u()), int: (n) => Math.floor(u() * n) }
}

// ---------- 分布 ----------
function erfc(x) {
  // 连分式和级数两段，误差小于 1e-12
  const z = Math.abs(x)
  let r
  if (z < 2.5) {
    let s = z, t = z
    for (let n = 1; n < 80; n++) { t *= (-z * z) / n; s += t / (2 * n + 1) }
    r = 1 - (2 / Math.sqrt(Math.PI)) * s
  } else {
    let f = 0
    for (let k = 60; k > 0; k--) f = k / 2 / (z + f)
    r = Math.exp(-z * z) / Math.sqrt(Math.PI) / (z + f)
  }
  return x < 0 ? 2 - r : r
}
export const Phi = (x) => 0.5 * erfc(-x / Math.SQRT2)
export const pdf = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)
export function z(p) {
  let lo = -9, hi = 9
  for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; Phi(m) < p ? (lo = m) : (hi = m) }
  return (lo + hi) / 2
}
function lgamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]
  let y = x, t = x + 5.5, s = 1.000000000190015
  t -= (x + 0.5) * Math.log(t)
  for (const k of c) s += k / ++y
  return -t + Math.log((2.5066282746310005 * s) / x)
}
function betacf(a, b, x) {
  let c = 1, d = 1 - ((a + b) * x) / (a + 1)
  d = 1 / (Math.abs(d) < 1e-300 ? 1e-300 : d)
  let h = d
  for (let m = 1; m < 300; m++) {
    const m2 = 2 * m
    let e = (m * (b - m) * x) / ((a - 1 + m2) * (a + m2))
    d = 1 / (1 + e * d); c = 1 + e / c; h *= d * c
    e = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + 1 + m2))
    d = 1 / (1 + e * d); c = 1 + e / c
    const g = d * c
    h *= g
    if (Math.abs(g - 1) < 1e-13) break
  }
  return h
}
const ibeta = (a, b, x) => {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const k = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x))
  return x < (a + 1) / (a + b + 2) ? (k * betacf(a, b, x)) / a : 1 - (k * betacf(b, a, 1 - x)) / b
}
// 双侧 p
export const tP = (t, df) => ibeta(df / 2, 0.5, df / (df + t * t))
export function tCrit(df, alpha = 0.05) {
  let lo = 0, hi = 60
  for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; tP(m, df) > alpha ? (lo = m) : (hi = m) }
  return (lo + hi) / 2
}
// 双样本 t 检验的功效：对样本标准差积分
export function power(d, n, alpha = 0.05) {
  const df = 2 * n - 2, nc = d * Math.sqrt(n / 2), tc = tCrit(df, alpha)
  const lf = (s) => Math.log(2) + (df / 2) * Math.log(df / 2) - lgamma(df / 2) + (df - 1) * Math.log(s) - (df * s * s) / 2
  const N = 2000, a = 1e-6, b = 1 + 12 / Math.sqrt(2 * df), h = (b - a) / N
  let sum = 0
  for (let i = 0; i <= N; i++) {
    const s = a + i * h, g = Math.exp(lf(s)) * (1 - Phi(tc * s - nc) + Phi(-tc * s - nc))
    sum += g * (i === 0 || i === N ? 1 : i % 2 ? 4 : 2)
  }
  return (sum * h) / 3
}

// ---------- 基本统计 ----------
export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length
export const variance = (a) => { const m = mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1) }
export const sd = (a) => Math.sqrt(variance(a))
export const quantile = (a, q) => { const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, k = Math.floor(i); return s[k] + (i - k) * ((s[k + 1] ?? s[k]) - s[k]) }
export const median = (a) => quantile(a, 0.5)
// 两组平均数之差的 95% 区间：各自重抽 2000 次
export function bootDiff(a, b, times = 2000, seed = 11) {
  const r = rng(seed), out = []
  const pick = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[r.int(x.length)]; return s / x.length }
  for (let i = 0; i < times; i++) out.push(pick(b) - pick(a))
  return { diff: mean(b) - mean(a), lo: quantile(out, 0.025), hi: quantile(out, 0.975) }
}

// ---------- 反应时：哪些题算数 ----------
export const FAST = 200, SLOW = 3000
export function scoreRT(trials) {
  const g = { same: [], diff: [] }, wrong = { same: 0, diff: 0 }
  let fast = 0, slow = 0
  for (const t of trials) {
    if (t.ms < FAST) { fast++; continue }
    if (t.ms > SLOW) { slow++; continue }
    if (!t.ok) { wrong[t.kind]++; continue }
    g[t.kind].push(t.ms)
  }
  if (g.same.length < 5 || g.diff.length < 5) return { bad: true, wrong, fast, slow, a: g.same, b: g.diff, total: trials.length }
  const b = bootDiff(g.same, g.diff)
  const total = trials.length, err = wrong.same + wrong.diff
  return {
    a: g.same, b: g.diff, wrong, fast, slow, total, gap: b.diff, lo: b.lo, hi: b.hi,
    mSame: mean(g.same), mDiff: mean(g.diff), medSame: median(g.same), medDiff: median(g.diff),
    sSame: sd(g.same), sDiff: sd(g.diff),
    clear: b.lo > 0 ? 1 : b.hi < 0 ? -1 : 0,
    random: err / total > 0.4 || (fast + err) / total > 0.5, // 四个键乱按会错七成多
  }
}
export const seDiff = (s1, n1, s2, n2) => Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2)

// ---------- 信号检测 ----------
export const sdt = (h, s, f, n, fix = false) => {
  const H = fix ? (h + 0.5) / (s + 1) : h / s, F = fix ? (f + 0.5) / (n + 1) : f / n
  return { d: z(H) - z(F), c: -(z(H) + z(F)) / 2 }
}
export const capacityK = (N, H, F) => N * (H - F)

// ---------- 连对两次变难：模拟和最大似然 ----------
export function staircase(sigma, trials, r, { start = 20, step = 1.25 } = {}) {
  let x = start, run = 0, last = 0
  const turns = [], log = []
  for (let i = 0; i < trials; i++) {
    const ok = r.u() < Phi(x / sigma)
    log.push([x, ok])
    if (ok) { if (++run === 2) { run = 0; if (last === 1) turns.push(x); last = -1; x /= step } }
    else { run = 0; if (last === -1) turns.push(x); last = 1; x *= step }
  }
  return { log, turns }
}
export function fitSigma(log) {
  const ll = (ls) => { const s = Math.exp(ls); return log.reduce((a, [x, ok]) => { const p = Math.min(1 - 1e-9, Phi(x / s)); return a + Math.log(ok ? p : 1 - p) }, 0) }
  let lo = -2, hi = 5
  const g = (Math.sqrt(5) - 1) / 2
  for (let i = 0; i < 60; i++) { const a = hi - g * (hi - lo), b = lo + g * (hi - lo); ll(a) > ll(b) ? (hi = b) : (lo = a) }
  return Math.exp((lo + hi) / 2)
}

// ---------- 回归 ----------
// y 对 X（每行一个数组）做最小二乘，返回每个系数的估计、t 和双侧 p
export function ols(X, y) {
  const n = X.length, k = X[0].length, A = Array.from({ length: k }, () => new Float64Array(2 * k)), v = new Float64Array(k)
  for (let i = 0; i < n; i++) for (let a = 0; a < k; a++) { v[a] += X[i][a] * y[i]; for (let b = 0; b < k; b++) A[a][b] += X[i][a] * X[i][b] }
  for (let a = 0; a < k; a++) A[a][k + a] = 1
  for (let c = 0; c < k; c++) {
    let p = c
    for (let r = c + 1; r < k; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r
    if (Math.abs(A[p][c]) < 1e-10) return null
    ;[A[c], A[p]] = [A[p], A[c]]
    const q = A[c][c]
    for (let j = 0; j < 2 * k; j++) A[c][j] /= q
    for (let r = 0; r < k; r++) if (r !== c) { const m = A[r][c]; if (m) for (let j = 0; j < 2 * k; j++) A[r][j] -= m * A[c][j] }
  }
  const b = [], df = n - k
  for (let a = 0; a < k; a++) { let s = 0; for (let j = 0; j < k; j++) s += A[a][k + j] * v[j]; b.push(s) }
  let sse = 0
  for (let i = 0; i < n; i++) { let f = 0; for (let a = 0; a < k; a++) f += X[i][a] * b[a]; sse += (y[i] - f) ** 2 }
  const s2 = sse / df
  return { b, df, t: b.map((x, a) => x / Math.sqrt(s2 * A[a][k + a])), p: b.map((x, a) => tP(x / Math.sqrt(s2 * A[a][k + a]), df)) }
}
export const slope = (x, y) => { const f = ols(x.map((v) => [1, v]), y); return { b: f.b[1], p: f.p[1] } }
export function tTest(a, b) {
  const n = a.length, m = b.length, s2 = ((n - 1) * variance(a) + (m - 1) * variance(b)) / (n + m - 2)
  const d = mean(b) - mean(a), t = d / Math.sqrt(s2 * (1 / n + 1 / m))
  return { d, t, p: tP(t, n + m - 2), es: d / Math.sqrt(s2) }
}

// ---------- 遗忘曲线 ----------
export const EBB = [[1 / 3, 58.2], [1, 44.2], [8.8, 35.8], [24, 33.7], [48, 27.8], [144, 25.4], [744, 21.1]].map(([t, q]) => [t, q / 100])
export function fitForget(data, kind) {
  const g = (t, b) => (kind === "power" ? t ** -b : Math.exp(-b * t)), my = mean(data.map((d) => d[1])), sst = data.reduce((s, d) => s + (d[1] - my) ** 2, 0)
  const at = (b) => { let u = 0, w = 0; for (const [t, q] of data) { const k = g(t, b); u += k * q; w += k * k } const a = u / w; return { a, sse: data.reduce((s, [t, q]) => s + (q - a * g(t, b)) ** 2, 0) } }
  let best = null
  for (let i = 0; i <= 4000; i++) { const b = kind === "power" ? i / 4000 : 10 ** (-5 + (i / 4000) * 6), f = at(b); if (!best || f.sse < best.sse) best = { ...f, b } }
  return { a: best.a, b: best.b, r2: 1 - best.sse / sst }
}

// ---------- 预测误差 ----------
// plan：每次出现哪些线索，如 [["A"], ["A","B"]]
export function learn(plan, rate = 0.3, reward = 1) {
  const V = {}, log = []
  for (const cues of plan) { const e = reward - cues.reduce((s, c) => s + (V[c] ?? 0), 0); for (const c of cues) V[c] = (V[c] ?? 0) + rate * e; log.push({ ...V }) }
  return log
}

// ---------- 赌局 ----------
export const value = (x, a = 0.88, lam = 2.25) => (x >= 0 ? x ** a : -lam * (-x) ** a)
export const weight = (p, g) => p ** g / (p ** g + (1 - p) ** g) ** (1 / g)
export const needToWin = (loss, { a = 0.88, lam = 2.25, w = false } = {}) => loss * (lam * (w ? weight(0.5, 0.69) / weight(0.5, 0.61) : 1)) ** (1 / a)

// ---------- 其他几条公式 ----------
export const bayes = (base, hit, fa) => (base * hit) / (base * hit + (1 - base) * fa)
export const volunteer = (n, cost = 0.25) => ({ each: 1 - cost ** (1 / (n - 1)), any: 1 - cost ** (n / (n - 1)) })
export const sameSide = (r) => 0.5 + Math.asin(r) / Math.PI
export const alphaK = (k, r) => (k * r) / (1 + (k - 1) * r)
export const eigen1 = (k, r) => 1 + (k - 1) * r
export const falconer = (mz, dz) => ({ h: 2 * (mz - dz), c: 2 * dz - mz, e: 1 - mz })
export const atLeastOne = (k, a = 0.05) => 1 - (1 - a) ** k

// 赢家诅咒：只看显著的，平均效应变成多少
export function curse(d, n, times, seed = 5) {
  const r = rng(seed), tc = tCrit(2 * n - 2)
  let s = 0, k = 0, back = 0
  for (let i = 0; i < times; i++) {
    let a = 0, a2 = 0, b = 0, b2 = 0
    for (let j = 0; j < n; j++) { const x = r.norm(), y = d + r.norm(); a += x; a2 += x * x; b += y; b2 += y * y }
    const sp = Math.sqrt((a2 - (a * a) / n + b2 - (b * b) / n) / (2 * n - 2)), es = (b - a) / n / sp
    if (Math.abs(es * Math.sqrt(n / 2)) > tc) { s += es; k++; if (es < 0) back++ }
  }
  return { mean: s / k, back: back / k, rate: k / times }
}

// ---------- 一直试 ----------
// 三组人（0 白水、1 半杯、2 一杯），每人两个成绩和性别；一开始每组 20 人，还能各加 10 人。什么效果都没有。
export const START = 20, MORE = 10
export function study(seed) {
  const r = rng(seed), h = Math.SQRT1_2, people = []
  for (let g = 0; g < 3; g++) for (let i = 0; i < START + MORE; i++) { const c = r.norm(); people.push({ g, i, sex: r.u() < 0.5 ? 1 : 0, y: [h * c + h * r.norm(), h * c + h * r.norm()] }) }
  return people
}
export const OPT = { dv: ["词", "图", "平均"], more: [false, true], sex: ["不管", "控制", "分开"], cmp: ["02", "01", "12", "线"] }
export function analyse(people, { dv = 0, more = false, sex = 0, cmp = 0 } = {}) {
  const n = START + (more ? MORE : 0), key = OPT.cmp[cmp]
  const use = people.filter((q) => q.i < n && (key === "线" || key.includes(String(q.g))))
  const y = use.map((q) => (dv === 2 ? (q.y[0] + q.y[1]) / 2 : q.y[dv]))
  const c = use.map((q) => (key === "线" ? q.g - 1 : q.g === +key[1] ? 0.5 : -0.5))
  const X = use.map((q, i) => (sex === 0 ? [1, c[i]] : sex === 1 ? [1, c[i], q.sex - 0.5] : [1, c[i], q.sex, c[i] * q.sex]))
  const f = ols(X, y)
  if (!f) return { p: 1, use, y, what: "main" }
  const inter = sex === 2 && f.p[3] < f.p[1]
  return { p: inter ? f.p[3] : f.p[1], b: inter ? f.b[3] : f.b[1], use, y, what: inter ? "inter" : "main" }
}
// 每招开或不开，列出能用的全部算法
export function ways({ A = true, B = true, C = true, D = true } = {}) {
  const out = []
  for (const dv of A ? [0, 1, 2] : [0]) for (const more of B ? [false, true] : [false]) for (const sex of C ? [0, 1, 2] : [0]) for (const cmp of D ? [0, 1, 2, 3] : [0]) out.push({ dv, more, sex, cmp })
  return out
}
export const falseRate = (opts, times, seed0 = 1000) => { const w = ways(opts); let k = 0; for (let i = 0; i < times; i++) { const s = study(seed0 + i); if (w.some((o) => analyse(s, o).p < 0.05)) k++ } return k / times }
// 没有效果时，每组从 n0 人起，每加 step 人看一次，看到 n1 人
export function peek(times, { n0 = 20, step = 10, n1 = 100, seed = 3, d = 0 } = {}) {
  const r = rng(seed), crit = {}
  for (let n = n0; n <= n1; n += step) crit[n] = tCrit(2 * n - 2)
  let hit = 0
  for (let i = 0; i < times; i++) {
    let a = 0, a2 = 0, b = 0, b2 = 0, yes = false
    for (let n = 1; n <= n1; n++) {
      const x = r.norm(), y = d + r.norm()
      a += x; a2 += x * x; b += y; b2 += y * y
      if (crit[n]) { const sp = Math.sqrt((a2 - (a * a) / n + b2 - (b * b) / n) / (2 * n - 2)); if (Math.abs(((b - a) / n / sp) * Math.sqrt(n / 2)) > crit[n]) { yes = true; break } }
    }
    if (yes) hit++
  }
  return hit / times
}
