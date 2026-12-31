// 「证据值多少」这一间的计算：画像、DNA、指纹、法官。不碰页面
import { rng, Phi, pdf, z } from "./kernel.js"
import { binom, atLeast } from "./lie.js"
export { binom, atLeast }
const shuffle = (g, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = g.int(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }
export { shuffle }

// ---------- 画像 ----------
export const needed = (n, p, a = 0.05) => { for (let k = 0; k <= n; k++) if (atLeast(n, k, p) < a) return k; return n + 1 } // 中到几句，靠碰巧的机会才小于 a
export const lr = (own, others) => own / others // 一句话在他身上成立的机会，比在别人身上
export const chain = (own, others, n) => (own / others) ** n
export const rToWin = (r) => Phi((2 * r) / Math.sqrt(1 - r * r) / Math.SQRT2) // 相关换成「随便各抽一个，会画像的更准」的机会

// ---------- DNA ----------
export const RARE = 1 / 1.1e6
export const source = (others, p) => ({ more: others * p, he: 1 / (1 + others * p) }) // 没有别的线索，他就是那个人的机会
export const trawl = (n, p) => 1 - (1 - p) ** n // 那个人不在库里，也碰巧对上一个的机会
export const value = (p, slip) => 1 / (p + slip * (1 - p)) // 一次「对上了」值多少倍。slip：化验室弄错也报「对上」的机会
export const after = (prior, times) => { const o = (prior / (1 - prior)) * times; return o / (1 + o) }

// ---------- 指纹 ----------
export const FP = 6 / 4083, FN = 0.075
export const D = z(1 - FP) + z(1 - FN) // 两座山隔几格
export const shift = (s) => ({ wrong: 1 - Phi(z(1 - FP) - s), miss: Phi(-z(1 - FN) - s) }) // 线往左挪 s 格：错认、漏认
export const both = (a, b, r) => r * Math.min(a, b) + (1 - r) * a * b // 两个人一起错。r 是第二个人有几成在照抄
// 一枚编的指纹：每条线是一条起伏的弧，再加几个断口和分叉
export function ridges(g) { return { bend: 0.8 + 0.7 * g.u(), lean: (g.u() - 0.5) * 16, wave: Array.from({ length: 4 }, () => [(g.u() - 0.5) * 7, 1 + g.u() * 2.4, g.u() * 6.28]), marks: Array.from({ length: 6 }, () => ({ k: 1 + g.int(8), t: 0.16 + 0.68 * g.u(), kind: g.int(2) })) } }
export function close(g, r) { // 很像的另一枚：大样子一样，六处记号动了三处
  const m = r.marks.map((x) => ({ ...x })), at = shuffle(g, [0, 1, 2, 3, 4, 5]).slice(0, 3)
  at.forEach((i) => { const t = m[i].t + (m[i].t < 0.5 ? 0.3 : -0.3) * (0.8 + 0.4 * g.u()); m[i] = { k: 1 + ((m[i].k + 2 + g.int(3)) % 8), t, kind: 1 - m[i].kind } })
  return { ...r, marks: m, lean: r.lean + (g.u() - 0.5) * 2 }
}
// 一条纹上的一点，画在 150 × 180 里
export const at = (r, k, t) => [14 + 122 * t, 40 + k * 14 - r.bend * 46 * Math.exp(-(((t - 0.5 + r.lean / 100) / 0.24) ** 2)) * (1 - k * 0.075) + r.wave.reduce((s, [a, b, c], i) => s + (a / (i + 1)) * Math.sin(b * t * 4 + c + k * 0.12), 0)]
// 动过的六处里，右边那枚印得到几处。少于三处就看不出来，重画一枚
export const seen = (a, b, cut) => a.marks.flatMap((m, i) => (m.k === b.marks[i].k && m.t === b.marks[i].t ? [] : [m, b.marks[i]])).filter((m) => { const [x, y] = at(b, m.k, m.t + 0.06); return ((x - cut[0]) / 44) ** 2 + ((y - cut[1]) / 57) ** 2 < 1 }).length
// 十对：五对一样五对不一样；四对什么也不说，三对说「他认了」，三对说「他那天不在」。话和答案配平到差不多
export function pairs(seed) {
  const g = rng(seed), plan = shuffle(g, [[1, 0], [1, 0], [0, 0], [0, 0], [1, 1], [0, 1], [0, 1], [1, 2], [1, 2], [0, 2]])
  return plan.map(([same, talk]) => { const a = ridges(g), cut = [63 + g.u() * 24, 84 + g.u() * 26]; let b = a; if (!same) do b = close(g, a); while (seen(a, b, cut) < 3); return { same: !!same, talk, a, b, rot: (g.u() - 0.5) * 12, cut } })
}
export const heard = (P, a) => [0, 1, 2].map((k) => { const q = P.map((x, i) => [x, a[i]]).filter(([x]) => x.talk === k); return { n: q.length, yes: q.filter(([, y]) => y).length, ok: q.filter(([x, y]) => x.same === !!y).length } })

// ---------- 法官 ----------
export const YES = 0.36
// 从不饿的程序法官：每件放不放都一样是 yes；放的平均 long 分钟，不放 short 分钟；一段 L 分钟，装不下的留到下一段。last：没请律师的有多爱排最后
export function court({ days = 6000, yes = YES, long = 8.2, short = 5.8, L = 60, look = true, last = 0, seed = 5 } = {}) {
  const g = rng(seed), tot = Array(14).fill(0), ok = Array(14).fill(0); let keep = null
  for (let d = 0; d < days; d++) {
    let t = 0, k = 0
    while (k < 14) {
      let c = keep; keep = null
      if (!c) { const alone = last > 0 && g.u() < Math.min(1, (1 / 3) * (1 + last * (k - 3.5) / 3.5)), p = last > 0 ? (alone ? 0.15 : 0.35) : yes, y = g.u() < p; c = [y, Math.max(0.5, (y ? long : short) + 2 * g.norm())] }
      if (look && t + c[1] > L) { keep = c; break }
      tot[k]++; ok[k] += c[0] ? 1 : 0; t += c[1]; k++
      if (!look && t >= L) break
    }
  }
  return tot.map((n, i) => ({ n, p: n ? ok[i] / n : null, se: n ? Math.sqrt((ok[i] / n) * (1 - ok[i] / n) / n) : null })).filter((x) => x.n > days / 60)
}
export const oddsRatio = (a, b) => a / (1 - a) / (b / (1 - b))
export const toD = (or) => (Math.log(or) * Math.sqrt(3)) / Math.PI // 赔率换成隔几格
