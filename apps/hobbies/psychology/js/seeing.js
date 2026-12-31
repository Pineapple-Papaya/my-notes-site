// 「看人」四题要算的东西，不碰页面
import { rng, Phi } from "./kernel.js"

// ---------- 抽签决定的立场 ----------
export const after = (prior, yes, no) => (prior * yes) / (prior * yes + (1 - prior) * no) // yes、no：两种人写出这篇的可能

// ---------- 我比一般人强一点 ----------
export const above = (list) => { const m = list.reduce((a, b) => a + b, 0) / list.length; return { mean: m, n: list.filter((x) => x > m).length } }
export const shareUp = (dz) => Phi(dz) // 差值是正的人占几成
export const rankGuess = (ease, look) => 100 * Phi(0.9 * ease * (1 - look)) // ease：大家做这事有多轻松；look：想起别人的程度，1 是完全想到

// ---------- 越不懂的人越自信 ----------
// 真本事 T；成绩和自估各带噪声；shift 是人人一样的自抬。按成绩分四组，看两条线
export function quarters({ score = 0.8, guess = 0.5, shift = 0.4, n = 20000, seed = 3 } = {}) {
  const r = rng(seed), a = [], cs = Math.sqrt(1 - score ** 2), cg = Math.sqrt(1 - guess ** 2)
  for (let i = 0; i < n; i++) { const t = r.norm(); a.push([score * t + cs * r.norm(), 100 * Phi(guess * t + cg * r.norm() + shift)]) }
  a.sort((x, y) => x[0] - y[0])
  return [0, 1, 2, 3].map((q) => { const s = a.slice((q * n) / 4, ((q + 1) * n) / 4); return { real: 12.5 + 25 * q, own: s.reduce((x, y) => x + y[1], 0) / s.length } })
}

// 逻辑题。form 是形式，能不能推出用穷举检查过（tools/test-seeing.mjs）
// 三类东西 A、B、C，s 是一个人或一样东西
export const LOGIC = [
  ["所有的猫都怕水。咪咪是猫。", "咪咪怕水。", 1, "AinB sA > sB", "咪咪在猫里面，猫都怕水。"],
  ["所有的鸟都会下蛋。小黑会下蛋。", "小黑是鸟。", 0, "AinB sB > sA", "会下蛋的不只有鸟。"],
  ["下雨的话，地会湿。现在地是湿的。", "刚才下雨了。", 0, "AinB sB > sA", "也可能是洒水车。"],
  ["下雨的话，地会湿。现在地是干的。", "刚才没下雨。", 1, "AinB s!B > s!A", "要是下了雨，地就该湿了。"],
  ["考过的人都交了作业。小李没考过。", "小李没交作业。", 0, "AinB s!A > s!B", "交了作业也可能没考过。"],
  ["所有的甲都是乙。所有的乙都是丙。", "所有的甲都是丙。", 1, "AinB BinC > AinC", "一层套一层。"],
  ["所有的甲都是乙。所有的丙都是乙。", "有的甲是丙。", 0, "AinB CinB E > AxC", "两个小圈可以在大圈里各待一边。"],
  ["所有的花都会谢。有的会谢的东西很贵。", "有的花很贵。", 0, "AinB BxC E > AxC", "贵的那些不一定是花。"],
  ["没有一个甲是乙。有的丙是乙。", "有的丙不是甲。", 1, "AnoB CxB > Cx!A", "在乙里的那几个丙，肯定不是甲。"],
  ["没有一个甲是乙。所有的丙都是乙。", "没有一个丙是甲。", 1, "AnoB CinB > CnoA", "丙整个在乙里，碰不到甲。"],
  ["有的老师是左撇子。有的左撇子会弹琴。", "有的老师会弹琴。", 0, "AxB BxC > AxC", "两个「有的」说的可以是不同的人。"],
  ["所有的甲都是乙。有的丙不是乙。", "有的丙不是甲。", 1, "AinB Cx!B > Cx!A", "不在大圈里，就更不在小圈里。"],
  ["所有的甲都是乙。有的丙不是甲。", "有的丙不是乙。", 0, "AinB Cx!A > Cx!B", "不在小圈里，也可能还在大圈里。"],
  ["会员才能进。小周进去了。", "小周是会员。", 1, "BinA sB > sA", "进去的都是会员。"],
  ["会员才能进。小周是会员。", "小周进去了。", 0, "BinA sA > sB", "能进，不等于进了。"],
  ["除非带伞，不然会淋湿。小陈没淋湿。", "小陈带伞了。", 1, "!AinB s!B > sA", "没带伞就会淋湿，他没湿。"],
  ["除非带伞，不然会淋湿。小陈带伞了。", "小陈没淋湿。", 0, "!AinB sA > s!B", "只说了没带会湿，没说带了就不湿。"],
  ["每个爱笑的人都有朋友。阿明没有朋友。", "阿明不爱笑。", 1, "AinB s!B > s!A", "他要是爱笑，就该有朋友。"],
  ["有的甲不是乙。", "有的乙不是甲。", 0, "Ax!B > Bx!A", "乙可能整个在甲里面。"],
  ["有的甲是乙。", "有的乙是甲。", 1, "AxB > BxA", "重叠的那一块，两边看都一样。"],
].map(([say, so, ok, form, why]) => ({ say, so, ok, form, why }))
// 穷举：八种区域各自有没有人，再给 s 挑一个区域
export function valid(form) {
  const bit = { A: 1, B: 2, C: 4 }, set = (t) => { const neg = t[0] === "!", b = bit[t.at(-1)]; return (z) => (neg ? !(z & b) : !!(z & b)) }
  const test = (x, W, s) => {
    let m
    if (x === "E") return [1, 2, 4].every((b) => W.some((z) => z & b)) // 平常说话时，提到的东西都存在
    if ((m = x.match(/^s(!?[ABC])$/))) return set(m[1])(s)
    if ((m = x.match(/^(!?[ABC])(in|no|x)(!?[ABC])$/))) { const p = set(m[1]), q = set(m[3]); return m[2] === "in" ? W.every((z) => !p(z) || q(z)) : m[2] === "no" ? W.every((z) => !p(z) || !q(z)) : W.some((z) => p(z) && q(z)) }
    throw Error(x)
  }
  const [pre, so] = form.split(" > "), list = pre.split(" ")
  for (let k = 1; k < 256; k++) { const W = []; for (let z = 0; z < 8; z++) if (k & (1 << z)) W.push(z); for (const s of W) if (list.every((x) => test(x, W, s)) && !test(so, W, s)) return false }
  return true
}

// ---------- 你心里的「我」 ----------
export const fromCI = (d, lo, hi) => (hi - lo) / 2 / 1.959964
export const gapZ = (a, b) => { const s = Math.hypot(fromCI(...a), fromCI(...b)); return { d: a[0] - b[0], se: s, z: (a[0] - b[0]) / s } }
// 两个一样大的圆，圆心相距多少时重叠的面积占一个圆的 f
export const lens = (d) => (d >= 2 ? 0 : (2 * Math.acos(d / 2) - (d / 2) * Math.sqrt(4 - d * d)) / Math.PI)
export function apart(f) { let a = 0, b = 2; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (lens(m) > f) a = m; else b = m } return (a + b) / 2 }
