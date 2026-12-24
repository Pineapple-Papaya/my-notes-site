// 吃的跟着练的走：练一次多用多少热量、练的那天和不练的那天怎么分、体重变化说明该加还是该减。
import { BY } from "./moves.js";
import { estMin, weekSets } from "./plan.js";
import { MUS } from "./moves.js";
// 力量训练的强度倍数，取自 2024 成人身体活动汇编：8 到 15 次一组的力量训练 3.5，深蹲硬拉这类 5.0
const met = (id) => (["squat", "hinge", "lunge"].includes(BY[id]?.pat) ? 5 : 3.5);
// 比坐着多用的热量：倍数减 1，乘体重，乘小时
const net = (m, kg, min) => ((m - 1) * kg * min) / 60;
const count = (x) => (Array.isArray(x.sets) ? x.sets.length : x.sets);
export function liftKcal(items, kg, min) {
  const n = items.reduce((a, x) => a + count(x), 0); if (!n) return 0;
  const m = items.reduce((a, x) => a + met(x.id) * count(x), 0) / n;
  return net(m, kg, min || 45);
}
// 有氧按当时能不能说话分：能唱歌 3，能说话 5，只能说几个词 7.5
export const cardioKcal = (min, inten, kg) => net([3, 5, 7.5][inten ?? 1], kg, min);
export const planKcal = (day, kg) => liftKcal(day.items, kg, estMin(day.items, false));

// 一周的总量不变：平时动得多不多已经算进热量里了，这里只是把它往练的那几天挪
export function split(n, days, kg) {
  if (!days?.length || !n || n.none) return null;
  const N = Math.min(7, days.length), x = days.reduce((a, d) => a + planKcal(d, kg), 0) / days.length;
  const low = Math.max(n.rmr, n.goal === "cut" ? n.keep - 500 : 0);
  const rest = Math.max(low, n.mid - (x * N) / 7), on = rest + x;
  const r10 = (v) => Math.round(v / 10) * 10, carb = (k) => Math.round((n.carb + (k - n.mid) / 4) / 5) * 5;
  return { x: r10(x), on: r10(on), rest: r10(rest), cOn: carb(on), cRest: carb(rest), rice: Math.round((x / 1.16) / 10) * 10, N };
}
// 今天这次练得多不多：一块肌肉超过 10 组，练前更值得吃主食
export function load(items) {
  const w = weekSets([{ items: items.map((x) => ({ id: x.id, sets: count(x) })) }]);
  const [k, v] = Object.entries(w).sort((a, b) => b[1] - a[1])[0] || [];
  return { mus: MUS[k] || "", sets: Math.round(v || 0), total: items.reduce((a, x) => a + count(x), 0), big: v > 10 };
}

// 体重这几周怎么变：至少 4 次、跨 14 天才看，用最近 28 天连一条线
export function trend(list, now = Date.now()) {
  const day = 864e5, a = list.map((b) => ({ t: Date.parse(b.date + "T12:00:00") / day, w: b.w })).filter((b) => now / day - b.t <= 29);
  if (a.length < 4 || a.at(-1).t - a[0].t < 13.5) return null;
  const mt = a.reduce((s, b) => s + b.t, 0) / a.length, mw = a.reduce((s, b) => s + b.w, 0) / a.length;
  const up = a.reduce((s, b) => s + (b.t - mt) * (b.w - mw), 0), dn = a.reduce((s, b) => s + (b.t - mt) ** 2, 0);
  const kg = (up / dn) * 7; return { kg, pct: (kg / mw) * 100, n: a.length, days: Math.round(a.at(-1).t - a[0].t) };
}
// 该加还是该减。增重每周 0.25% 到 0.5%，减脂每周 0.5% 到 1% 为宜；一次只动一点
export function advise(t, goal) {
  if (!t) return null;
  const p = t.pct;
  if (goal === "gain") return p < 0.15 ? { d: 150, why: "涨得比想要的慢，每天多吃约 150 千卡" } : p > 0.6 ? { d: -150, why: "涨得偏快，多出来的多半是脂肪，每天少吃约 150 千卡" } : { d: 0, why: "涨得刚好，就这样吃" };
  if (goal === "cut") return p < -1.05 ? { d: 200, why: "掉得太快，容易把肌肉也掉了，每天多吃约 200 千卡" } : p > -0.2 ? { d: -100, why: "掉得慢，每天少吃约 100 千卡，或者多走走" } : { d: 0, why: "掉得刚好，就这样吃" };
  return p > 0.3 ? { d: -150, why: "体重在慢慢往上，每天少吃约 150 千卡" } : p < -0.3 ? { d: 150, why: "体重在慢慢往下，每天多吃约 150 千卡" } : { d: 0, why: "体重很稳，就这样吃" };
}
