// 「算机会」这一摊的计算：阳性、加条件、三扇门、藏着的规律。不碰页面
import { rng } from "./kernel.js"

// ---------- 查出来是阳性 ----------
export const SICK = { base: 0.01, hit: 0.9, slip: 0.09 }
export const truth = (base, hit, slip) => (base * hit) / (base * hit + (1 - base) * slip || 1)
export const heads = (n, { base, hit, slip } = SICK) => { const ill = Math.round(n * base), ok = n - ill; return { ill, ok, found: Math.round(ill * hit), wrong: Math.round(ok * slip) } }
export function again(k, { base, hit, slip } = SICK) { // 连着 k 次都是阳性，两次误报互不相干
  const r = (base / (1 - base)) * (hit / slip) ** k
  return r / (1 + r)
}

// ---------- 故事越细，越不可能 ----------
export const chain = (p, n) => p ** n // 每步 p，n 步全成
export const slipOnce = (p, n) => 1 - p ** n // n 样各有 p 不出错，至少一样出错

// ---------- 三扇门 ----------
export const swap = (n, open = n - 2) => (n - 1) / (n * (n - 1 - open)) // n 扇门，主持人知道答案，开掉 open 扇空的，再换一扇
export function swapIf(when) { // 三扇门。when = [你选对时他开出空门的机会, 你选错时的]
  const a = when[0] / 3, b = (2 * when[1]) / 3
  return b / (a + b)
}
export const HOST = [["知道答案，专挑空的开", [1, 1]], ["不知道，碰巧开到空的", [1, 0.5]], ["只在你选对时才开", [1, 0]]]
export const open = (g, prize, pick, n = 3) => { const can = Array.from({ length: n }, (_, i) => i).filter((i) => i !== prize && i !== pick); return can[g.int(can.length)] }
export function play(seed, times, knows = true) { // 换的赢了几成；不知道答案时，只算碰巧开到空的那些局
  const g = rng(seed); let win = 0, all = 0
  for (let i = 0; i < times; i++) { const prize = g.int(3), pick = g.int(3), o = knows ? open(g, prize, pick) : [0, 1, 2].filter((x) => x !== pick)[g.int(2)]; if (o === prize) continue; all++; win += pick !== prize }
  return win / all
}

// ---------- 二、四、六 ----------
export const RULES = [
  ["每次加 2", ([a, b, c]) => b - a === 2 && c - b === 2],
  ["三个都是双数", (t) => t.every((x) => x % 2 === 0)],
  ["一个比一个大", ([a, b, c]) => a < b && b < c],
  ["中间那个正好在正中", ([a, b, c]) => a + c === 2 * b],
  ["最后那个最大", ([a, b, c]) => c > a && c > b],
  ["三个数都不一样", ([a, b, c]) => a !== b && b !== c && a !== c],
]
export const REAL = 4
export const fits = (t, k = REAL) => RULES[k][1](t)
export const left = (tests) => RULES.map((_, k) => k).filter((k) => tests.every(([t, yes]) => fits(t, k) === yes)) // 还说得通的有哪几条
export const alive = (tests) => tests.map((_, i) => left(tests.slice(0, i + 1)).length)
// 你想的占 h，真的占 t，重叠 o。问「我觉得对」的，听到「不对」的机会；问「我觉得不对」的，听到「对」的机会
export const shock = (h, t, o) => [1 - o / h, (t - o) / (1 - h)]
export const rare = (p, s) => shock(p, p, p * s) // 两个一样大、重叠 s 成
export const need = (n) => Math.ceil(Math.log2(n))
