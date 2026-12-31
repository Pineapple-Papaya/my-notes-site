// 把决策市场里选过的放在一起：你和式子差多少。不打分，不排名
import { TEN, inside } from "./guess.js"
import { sweets, pupils, corr, avg } from "./who.js"
import { plot, T, L, D, clamp } from "./ui.js"

const n0 = (v) => Math.round(v), n1 = (v) => +v.toFixed(1)
// 每条：名字、怎么从记录里取出你的数、式子的数、横线两头、怎么说
const MAKE = {
  range: ["几成把握", (r) => { const me = TEN.filter((q, i) => inside(r.box[i], q[2])).length; return [me, 9, 0, 10, `说好九成，十段该中九段，你中了 ${me} 段`] }],
  tested: ["查出来是阳性", (r) => [r.g, 9, 0, 100, `式子说 9%，你猜 ${n0(r.g)}%`]],
  door: ["三扇门", (r) => { const h = r.log.filter((x) => !x[2]); if (!h.length) return null; const me = (h.filter((x) => x[0]).length / h.length) * 100; return [me, 100, 0, 100, `每次都换最好，你自己点的里头换了 ${n0(me)}%`] }],
  lose: ["输 100 要赢多少", (r) => r.r[0] == null ? null : [r.r[0] * 100, 100, 50, 600, `赢 100 就不赚不亏，你要 ${n0(r.r[0] * 100)}`]],
  now: ["今天值几点", (r) => [r.a[0] - r.a[1], 0, -70, 70, r.a[0] === r.a[1] ? "同样等 30 天，两次要的一样" : `同样等 30 天，从今天起比从一年后起${r.a[0] > r.a[1] ? "多" : "少"}要 ${Math.abs(r.a[0] - r.a[1])} 点`]],
  late: ["几天做完", (r) => r.done == null ? null : [r.a[1], r.done, 0, Math.max(r.a[1], r.done) * 1.2, `你猜 ${n1(r.a[1])} 天，绿的是真的，${n1(r.done)} 天`]],
  stop: ["停在第几张", (r) => { const me = avg(r.g.map((x) => x[0])); return [me, 14.7, 1, 20, `照办法平均停在 14.7，你平均停在 ${n1(me)}`] }],
  ox: ["一罐糖", (r) => { const t = sweets(r.seed).t; return [r.g[0], t, 0, Math.max(t * 2, r.g[0] * 1.1), `真的 ${t} 颗，你先猜 ${r.g[0]}`] }],
  plain: ["猜二十个学生", (r) => { if (new Set(r.a).size < 2) return null; const p = pupils(r.seed), y = p.map((q) => q.y), a = corr(r.a, y), b = corr(p.map((q) => avg(q.x)), y); return [a, b, -0.4, 1, `和真的相关，笨公式 ${b.toFixed(2)}，你 ${a.toFixed(2)}`] }],
  third: ["三分之二", (r) => [r.log[0][0], r.log[0][2], 0, 100, `头一轮该猜 ${n1(r.log[0][2])}，你猜 ${r.log[0][0]}`]],
}
export function gaps(runs) { // 每题只看最近一次能比的
  return Object.entries(MAKE).flatMap(([id, [name, get]]) => {
    for (const r of runs.filter((q) => q.id === id).reverse()) { try { const g = get(r); if (g && g.slice(0, 4).every(Number.isFinite)) return [{ id, name, me: g[0], rule: g[1], lo: g[2], hi: g[3], say: g[4] }] } catch {} }
    return []
  })
}
export function picture(w, g) {
  const l = 14, r = w - 14, H = g.length * 50 + 16
  return plot(w, H, g.map((q, i) => { const y = 38 + i * 50, x = (v) => l + 8 + clamp((v - q.lo) / (q.hi - q.lo), 0, 1) * (r - l - 16); return T(l, y - 14, q.name, "hand", "start") + L(l, y, r, y, "off") + L(x(q.rule), y, x(q.me), y, "soft") + D(x(q.rule), y, 7, "a") + D(x(q.me), y, 7, "b") }).join(""), g.map((q) => `${q.name}：${q.say}`).join("；"))
}
