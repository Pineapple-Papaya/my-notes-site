// 「谁在说谎」这一间的计算：真话假话、测谎的线、认罪、什么时候亮证据。不碰页面
import { rng, Phi, pdf, z, bayes } from "./kernel.js"
export { bayes }
const pick = (g, a) => a[g.int(a.length)]
const shuffle = (g, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = g.int(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }

// ---------- 看得出谁在说谎吗 ----------
export const TRUE_HIT = 0.61, LIE_HIT = 0.47 // 24483 个人：说真话的 61% 被认对，说谎的 47% 被认出
export const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r }
export const binom = (n, k, p = 0.5) => choose(n, k) * p ** k * (1 - p) ** (n - k)
export const atLeast = (n, k, p = 0.5) => { let s = 0; for (let i = k; i <= n; i++) s += binom(n, i, p); return s }
export const best = (people, n, p) => { let s = 0; for (let k = 1; k <= n; k++) s += 1 - (1 - atLeast(n, k, p)) ** people; return s } // 一群人各猜 n 道，最好的那个平均对几道
export const acc = (base, t = TRUE_HIT, l = LIE_HIT) => (1 - base) * t + base * l // base：说谎的占几成
export const byCue = (d) => Phi(d / 2) // 只看一样线索，线画在两座山正中间
export const lens = (cue, steady, match) => cue * steady * match
export const THIN = 0.3 // 编的话平均少一点点细节，照真研究的淡法
// 十个人，五真五假。细节多少跟着真假差一点点；眼睛往哪儿看是配平的：看别处的四个里正好两个说谎
export function ten(seed) {
  const g = rng(seed), who = shuffle(g, [[1, 1], [1, 1], [1, 0], [1, 0], [1, 0], [0, 1], [0, 1], [0, 0], [0, 0], [0, 0]]), at = shuffle(g, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  return who.map(([lie, away], i) => ({ story: at[i], lie: !!lie, away: !!away, side: g.u() < 0.5 ? -1 : 1, hair: g.int(6), more: Math.max(0, Math.min(4, Math.round(2 + 1.1 * (g.norm() + (lie ? -THIN / 2 : THIN / 2))))) }))
}
export const score = (T, a) => ({ ok: T.filter((x, i) => x.lie === !!a[i]).length, away: T.filter((x, i) => x.away && a[i]).length, face: T.filter((x, i) => !x.away && a[i]).length, thin: T.filter((x, i) => x.more < 2 && a[i]).length, few: T.filter((x) => x.more < 2).length })

// ---------- 测谎机 ----------
export const gapOf = (A) => Math.SQRT2 * z(A) // 准头 A：随便拿一个拿了的和一个没拿的，拿了的读数更高的机会
export function alarm(line, { d = gapOf(0.9), n = 10000, bad = 10 } = {}) { const hit = 1 - Phi(line - d), fa = 1 - Phi(line), got = bad * hit, hurt = (n - bad) * fa; return { hit, fa, got, hurt, called: got + hurt, right: got / (got + hurt) } }
export const lineFor = (hit, d) => d - z(hit)
export function twice(line, r, n = 400) { // 两次都响：两次读数相关 r。对第一次的读数做积分
  if (r > 0.999) return 1 - Phi(line)
  const h = 8 / n; let s = 0
  for (let i = 0; i < n; i++) { const x = line + (i + 0.5) * h; s += pdf(x) * (1 - Phi((line - r * x) / Math.sqrt(1 - r * r))) }
  return s * h
}
export const seenAs = (hit, ratio) => (hit * ratio) / (hit * ratio + 1 - hit) // 响了的更容易被问到认：只数认了的，看起来有多准

// ---------- 没做却认了 ----------
export const WAYS = [["平平地问", 0.46, 0.06], ["说没什么大不了", 0.81, 0.18], ["说签了就早点结束", 0.72, 0.14], ["两样一起来", 0.87, 0.43]] // Russano 等 2005：做了的，没做的
export const apart = (h, f) => z(h) - z(f)
export const lean = (h, f) => -z(f) // 没做的人站在 0，签字的线在哪儿
export const sign = (line, d) => ({ hit: 1 - Phi(line - d), wrong: 1 - Phi(line) })
export const lift = (p, or) => (p * or) / (1 - p + p * or) // 赔率乘 or 以后的机会

// ---------- 什么时候亮证据 ----------
// 拿了的那个对不上的机会 p，没拿的那个 q。两个人里挑一个：只有一个对不上就挑他，不然抛硬币
export const duel = (p, q) => 0.5 + (p - q) / 2
export const sup = (g) => Phi(g / Math.SQRT2) // 隔 g 格的两座山，随便各抽一个，靠右那座更大的机会
export const HIDE = { first: [0.15, 0.1], later: [0.75, 0.15] } // 我设的：先亮、后亮，拿了的和没拿的对不上的机会
export const three = (seed) => { const g = rng(seed), at = shuffle(g, [0, 1, 2]); return at.map((c) => ({ c, taker: g.int(2), u: [g.u(), g.u()] })) }
export const talk = (r, how) => [0, 1].map((i) => r.u[i] < HIDE[how][i === r.taker ? 0 : 1]) // 这两个人，谁的说法和截图对不上
