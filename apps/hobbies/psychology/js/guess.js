// 「猜个数」这一摊的计算：拉力、几成把握、连着几次、哪种更常见。不碰页面
import { rng, Phi, z } from "./kernel.js"

// ---------- 第一个数字会拉走你 ----------
// 真答案都能在官方页面查到；lo、hi 是转盘上的数，大约是真答案的四分之一和四倍
export const ASK = [
  { q: "黄河全长", unit: "公里", ans: 5464, lo: 1400, hi: 22000 },
  { q: "野外的大熊猫", unit: "只", ans: 1900, lo: 480, hi: 7600 },
  { q: "北京到上海的高铁线", unit: "公里", ans: 1318, lo: 330, hi: 5300 },
  { q: "全国的县、区和县级市", unit: "个", ans: 2843, lo: 700, hi: 11000 },
]
export const pull = (hm, lm, hi, lo) => (hm - lm) / (hi - lo) // 两拨人的中间值差多少 ÷ 两个数差多少
export const seen = (own, k, wheel) => (1 - k) * own + k * wheel // 心里本来的数，被拉过去 k
export const own = (hm, lm, hi, lo) => { const k = pull(hm, lm, hi, lo); return (hm - k * hi) / (1 - k) }
export const both = (o, k, hi, lo) => (seen(o, k, hi) + seen(o, k, lo)) / 2
export const toward = (est, ans, wheel) => Math.sign(est - ans) * Math.sign(wheel - ans) // 1 往转盘那边歪
export const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r }
export const binom = (n, k, p) => choose(n, k) * p ** k * (1 - p) ** (n - k)
export const atLeast = (n, k, p) => { let s = 0; for (let i = k; i <= n; i++) s += binom(n, i, p); return s }

// ---------- 你有几成把握 ----------
export const TEN = [
  ["港珠澳大桥全长", "公里", 55], ["莫高窟现存的洞窟", "个", 735], ["三峡大坝的坝顶有多长", "米", 2309], ["西宁到拉萨的铁路", "公里", 1956], ["中国第一颗人造卫星多重", "公斤", 173],
  ["水星绕太阳一圈", "天", 88], ["地球到月亮，平均", "万公里", 38.44], ["木星自己转一圈", "小时", 9.9], ["《本草纲目》收的药", "种", 1892], ["2020 年，平均一户", "人", 2.62],
]
export const inside = ([lo, hi], v) => lo <= v && v <= hi
export const wide = (hit) => z((1 + hit) / 2) / z(0.95) // 段宽是九成该有的几分之几，按钟形算
export const loosen = (hit, k) => 2 * Phi(z((1 + hit) / 2) * k) - 1 // 段放宽 k 倍以后打中几成
export const fine = (say, real) => real * (1 - say) ** 2 + (1 - real) * say ** 2 // 平均扣多少分

// ---------- 连出六次正面 ----------
export const longest = (s) => { let m = 0, c = 0; for (let i = 0; i < s.length; i++) { c = i && s[i] === s[i - 1] ? c + 1 : 1; m = Math.max(m, c) } return m }
export const flips = (s) => { let n = 0; for (let i = 1; i < s.length; i++) n += s[i] !== s[i - 1]; return n }
export const where = (s) => { let m = 0, at = 0, c = 0; for (let i = 0; i < s.length; i++) { c = i && s[i] === s[i - 1] ? c + 1 : 1; if (c > m) { m = c; at = i - c + 1 } } return [at, at + m] }
export function streak(n, k) { // 抛 n 次，正面或反面连着 k 次以上的机会
  if (k <= 1) return 1
  let st = Array(k + 1).fill(0); st[1] = 1
  for (let i = 1; i < n; i++) { const t = Array(k + 1).fill(0); t[k] = st[k]; for (let l = 1; l < k; l++) { t[l + 1] += st[l] / 2; t[1] += st[l] / 2 } st = t }
  return st[k]
}
export const toss = (seed, n) => { const g = rng(seed); return Array.from({ length: n }, () => (g.u() < 0.5 ? "正" : "反")).join("") }
export function fake(seed, n) { // 像人编的：老想换，连着最多三次
  const g = rng(seed); let s = g.u() < 0.5 ? "正" : "反"
  while (s.length < n) { const a = s.at(-1), three = s.length > 2 && s.slice(-3) === a.repeat(3); s += three || g.u() < 0.63 ? (a === "正" ? "反" : "正") : a }
  return s
}
export const all = (n) => Array.from({ length: 2 ** n }, (_, i) => Array.from({ length: n }, (_, j) => ((i >> (n - 1 - j)) & 1 ? "反" : "正")).join(""))
export function next(s, k = 1) { // 连着 k 次正面以后，下一次又是正面的有几个、一共几个
  let a = 0, b = 0
  for (let i = k; i < s.length; i++) if (s.slice(i - k, i) === "正".repeat(k)) { b++; a += s[i] === "正" }
  return [a, b]
}
export const mean = (n, k = 1) => { const l = all(n).map((s) => next(s, k)).filter((x) => x[1]); return l.reduce((s, [a, b]) => s + a / b, 0) / l.length }
export const LATE = [0.495, 0.485, 0.46, 0.411] // 抛 100 次，连着 1 到 4 次正面以后，按串平均。由测试里的模拟核对
export function lateBy(seed, n, k, R) { const g = rng(seed); let s = 0, m = 0; for (let r = 0; r < R; r++) { let run = 0, a = 0, b = 0; for (let i = 0; i < n; i++) { const h = g.u() < 0.5; if (run >= k) { b++; a += h } run = h ? run + 1 : 0 } if (b) { s += a / b; m++ } } return s / m }
export function shows(n, w) { // 抛 n 次，里面出现过 w 这一段的机会；一个字一个字往前配
  const L = w.length, to = (st, c) => { let s = w.slice(0, st) + c; while (s && !w.startsWith(s)) s = s.slice(1); return s.length }
  let p = Array(L + 1).fill(0); p[0] = 1
  for (let i = 0; i < n; i++) { const q = Array(L + 1).fill(0); q[L] = p[L]; for (let s = 0; s < L; s++) for (const c of "正反") q[to(s, c)] += p[s] / 2; p = q }
  return p[L]
}

// ---------- 哪种更常见 ----------
// 两边都是官方数字；第三项是单位，第四项是出处
export const PAIR = [
  [["医生", 508.2], ["护士", 585.5], "万人", "医生按执业（助理）医师，护士按注册护士，2024 年底"],
  [["小学", 13.63], ["幼儿园", 25.33], "万所", "2024 年"],
  [["城市里的公交车", 65.81], ["路边能招的出租车", 135.2], "万辆", "2024 年底，出租车是巡游的，不算网约车"],
  [["博物馆", 7046], ["公共图书馆", 3248], "个", "2024 年"],
  [["读本科的大学", 1257], ["高职和专科学校", 1562], "所", "2024 年，本科只算普通本科学校"],
  [["北京人", 2189], ["云南人", 4721], "万人", "常住人口，2020 年人口普查"],
  [["坐公交", 386.7], ["坐地铁和轻轨", 322.09], "亿次", "2024 年一整年"],
  [["坐飞机", 7.3], ["坐火车", 43.12], "亿人次", "2024 年一整年"],
  [["海南人", 1008], ["青海人", 592], "万人", "常住人口，2020 年人口普查"],
  [["姓张", 3], ["姓王", 1], "", "公安部 2020 年的姓名报告只给了名次：王第一，张第三"],
]
export const more = ([a, b, unit]) => (unit ? (a[1] > b[1] ? 0 : 1) : a[1] < b[1] ? 0 : 1)
export const know = (p, n) => 1 - (1 - p) ** n
export function luck(n, N, a, b) { // 只认得 N 个里的 n 个，每次比两个：认得一个就选它
  const k = (n * (n - 1)) / (N * (N - 1)), u = ((N - n) * (N - n - 1)) / (N * (N - 1)), one = 1 - k - u
  return one * a + u * 0.5 + k * b
}
