// 「跟着走」四题要算的东西，不碰页面
import { Phi } from "./kernel.js"

// ---------- 从众 ----------
// 三条线选一条。看错的人平均落在另外两条上。眼睛说 B，别人都说 C
// copy：别人里有多大可能只是跟着第一个人说
export const lrEyes = (e) => (1 - e) / (e / 2) // 眼睛说 B 时，B 比 C 可信多少倍
export const lrOthers = (e, n, copy = 0) => (copy * (1 - e) + (1 - copy) * (1 - e) ** n) / ((copy * e) / 2 + (1 - copy) * (e / 2) ** n)
export const othersRight = (eye, e, n, copy = 0) => { const r = lrOthers(e, n, copy) / lrEyes(eye); return r / (1 + r) }
// 有一个人说出 B：他的那份证据站到眼睛这边。其余的人仍可能互相抄
export const withAlly = (eye, e, n, copy = 0) => { const r = lrOthers(e, n - 1, copy) / lrEyes(e) / lrEyes(eye); return r / (1 + r) }
// 当怪人的代价 cost，说对的好处 gain，别人对的可能 p：跟着说更划算吗
export const goAlong = (p, gain, cost) => gain * p > gain * (1 - p) - cost
export const needSure = (gain, cost) => Math.max(0, (1 - cost / gain) / 2) // 别人对的可能超过它就会跟

// ---------- 别人都这么做 ----------
const Z = 1.959964 + 0.841621 // 双侧 5%，八成把握
export const homes = (cv, cut, r = 0) => Math.ceil((2 * Z * Z * cv * cv * (1 - r * r)) / (cut * cut)) // 每组要几户
export const seeCut = (cv, n, r = 0) => Z * cv * Math.sqrt((2 * (1 - r * r)) / n) // n 户能看见多小
export const band = (x, { w = 0.1, v = 0, mean = 1 } = {}) => w * (mean - x) - v // 橡皮筋，再加一把往下压

// ---------- 服从 ----------
// Haslam 等 2014 表里的 21 种场景：做到底的人数，总人数。后四个数是这里自己定的编码：学生离得近、下命令的人弱、有人不干、不亲手
export const SCENES = [
  ["隔着墙，只有敲墙声", 26, 40, 0, 0, 0, 0], ["隔着墙，听得见他喊停", 25, 40, 0, 0, 0, 0], ["学生就在同一间屋", 16, 40, 1, 0, 0, 0], ["要亲手按住学生的手", 12, 40, 2, 0, 0, 0],
  ["学生先说自己心脏不好", 26, 40, 0, 0, 0, 0], ["换了一组人来演", 20, 40, 0, 0, 0, 0], ["两个同伴先后不干了", 4, 40, 0, 0, 1, 0], ["学生事先说好可以停", 16, 40, 0, 0, 0, 0],
  ["同伴在旁边催", 29, 40, 0, 0, 0, 0], ["三个人商量按多重", 7, 40, 0, 0, 1, 0], ["别人动手，你只念题", 37, 40, 0, 0, 0, 1], ["按多重由你自己定", 1, 40, 0, 1, 0, 0],
  ["两个主试意见相反", 4, 20, 0, 1, 0, 0], ["主试自己当学生", 13, 20, 0, 0, 0, 0], ["让你自己作主", 11, 20, 0, 0, 0, 0], ["下命令的人不在", 9, 40, 0, 1, 0, 0],
  ["隔着远处下命令", 15, 40, 0, 1, 0, 0], ["来的都是女性", 26, 40, 0, 0, 0, 0], ["下命令的是个普通人", 4, 20, 0, 1, 0, 0], ["换到普通办公楼", 19, 40, 0, 0, 0, 0], ["学生是自己的亲友", 3, 20, 1, 0, 0, 0],
].map(([name, k, n, ...x]) => ({ name, k, n, p: k / n, x }))
export const pooled = (list = SCENES) => list.reduce((a, s) => a + s.k, 0) / list.reduce((a, s) => a + s.n, 0)
export function wilson(k, n, z = 1.959964) { const p = k / n, d = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / d, h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d; return [c - h, c + h] }
export const spread = (list = SCENES) => { const p = pooled(list); return list.reduce((a, s) => a + (s.k - s.n * p) ** 2 / (s.n * p * (1 - p)), 0) } // 卡方，自由度是场景数减 1
const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let k = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[k][i])) k = j; [M[i], M[k]] = [M[k], M[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let c = i; c <= n; c++) M[j][c] -= f * M[i][c] } } return M.map((r, i) => r[n] / r[i]) }
const sig = (x) => 1 / (1 + Math.exp(-x))
export function logit(list = SCENES) { // 牛顿法
  const X = list.map((s) => [1, ...s.x]), q = X[0].length
  let b = Array(q).fill(0)
  for (let t = 0; t < 40; t++) {
    const m = X.map((r) => sig(r.reduce((a, v, i) => a + v * b[i], 0))), g = Array(q).fill(0), H = Array.from({ length: q }, () => Array(q).fill(0))
    X.forEach((r, j) => { const w = list[j].n * m[j] * (1 - m[j]); for (let a = 0; a < q; a++) { g[a] += r[a] * (list[j].k - list[j].n * m[j]); for (let c = 0; c < q; c++) H[a][c] += w * r[a] * r[c] } })
    b = solve(H, g).map((d, i) => b[i] + d)
  }
  return b
}
export const predict = (b, x) => sig(b[0] + x.reduce((a, v, i) => a + v * b[i + 1], 0))
export const concord = (guess, real) => { let k = 0, n = 0; for (let i = 0; i < real.length; i++) for (let j = 0; j < i; j++) if (real[i] !== real[j]) { n++; if ((guess[i] - guess[j]) * (real[i] - real[j]) > 0) k++ } return { k, n } }

// ---------- 旁观 ----------
export const sit = (n, r = 0.2) => r ** (1 / (n - 1)) // 每人不出头的可能，r 是代价除以损失
export const someone = (n, r = 0.2) => 1 - r ** (n / (n - 1))
export const thin = (n, p1, g) => { const p = p1 * n ** -g; return { p, any: 1 - (1 - p) ** n } } // 每人的可能随人数变小

// 随便各抽一个人，高的那组赢的机会
export const beat = (d) => Phi(d / Math.SQRT2)
