// 「敢不敢」这一摊的计算：输的重量、越滚越大、心里的分量、看不见的罐子。不碰页面
import { rng } from "./kernel.js"
import { binom } from "./guess.js"

// ---------- 输一百比赢一百疼 ----------
export const felt = (x, k) => (x < 0 ? k * x : x) // 输的重量是 k
export const once = (win, lose, k) => (win - k * lose) / 2 // 抛一次硬币，心里的账
export const total = (win, lose, n) => Array.from({ length: n + 1 }, (_, i) => [i * win - (n - i) * lose, binom(n, i, 0.5)]) // 玩 n 次的总账，和每种的机会
export const bundle = (win, lose, n, k) => total(win, lose, n).reduce((s, [x, p]) => s + p * felt(x, k), 0)
export const below = (win, lose, n) => total(win, lose, n).reduce((s, [x, p]) => s + (x < 0 ? p : 0), 0) // 总账是亏的机会

// ---------- 平均在涨，多数人在亏 ----------
export const UP = 1.5, DOWN = 0.6
export const end = (n, k, up = UP, down = DOWN) => up ** k * down ** (n - k) // n 次里赢 k 次，剩几倍
export const mean = (n, up = UP, down = DOWN) => ((up + down) / 2) ** n
export const mid = (n, up = UP, down = DOWN) => (up * down) ** (n / 2)
export const poorer = (n, up = UP, down = DOWN) => Array.from({ length: n + 1 }, (_, k) => k).reduce((s, k) => s + (end(n, k, up, down) < 1 - 1e-9 ? binom(n, k, 0.5) : 0), 0)
export function lucky(n, k) { // 赢 k 次以上的人占几成，手里拿着几成的点数
  let a = 0, b = 0
  for (let i = k; i <= n; i++) { a += binom(n, i, 0.5); b += binom(n, i, 0.5) * end(n, i) }
  return [a, b / mean(n)]
}
export const grow = (f, up = UP, down = DOWN) => Math.sqrt((1 + f * (up - 1)) * (1 - f * (1 - down))) // 每次只押 f，正中间的人每次乘多少
export const best = (up = UP, down = DOWN) => { const a = up - 1, b = 1 - down; return Math.max(0, Math.min(1, (a - b) / (2 * a * b))) }
export const path = (bits, up = UP, down = DOWN) => bits.reduce((a, x) => (a.push(a.at(-1) * (x ? up : down)), a), [100])
export function crowd(seed, m = 100, n = 20) { const g = rng(seed); return Array.from({ length: m }, () => path(Array.from({ length: n }, () => g.int(2)))) }

// ---------- 最后那百分之一 ----------
export const heavy = (p, c = 0.61) => (p <= 0 ? 0 : p >= 1 ? 1 : p ** c / (p ** c + (1 - p) ** c) ** (1 / c)) // 心里的分量，c 越小弯得越狠
export const worth = (x) => x ** 0.88
export const two = (c = 0.61, a = 240, b = 250) => ({ // 两道题，稳的一边和大的一边各是多少
  one: [worth(a), heavy(0.33, c) * worth(b) + (heavy(0.99, c) - heavy(0.33, c)) * worth(a)],
  two: [heavy(0.34, c) * worth(a), heavy(0.33, c) * worth(b)],
})
export const plain = (r) => ({ one: [r, 0.33 + 0.66 * r], two: [0.34 * r, 0.33] }) // 240 在心里值 250 的 r 成，按老实的平均算

// ---------- 看不见里面的罐子 ----------
export const guess = (q) => [q, 1 - q] // 觉得罐子二的红占 q，押红和押蓝的赢面
export const flip = (q) => (q + 1 - q) / 2 // 先抛硬币决定押哪边
export const same = (n) => { let s = 0; for (let r = 0; r <= 100; r++) s += (r / 100) ** n + (1 - r / 100) ** n; return s / 101 } // 0 到 100 个红，每种一样可能，放回连抽 n 次全同色
export const known = (n) => 2 ** (1 - n) // 红蓝各半的罐子
