// 饮食计算和一周菜单。每个公式的出处见图解页「依据」。
import { FOODS, FOOD } from "./foods.js";
export const ACT = [["大多坐着", 1.5], ["坐着多，也常走动", 1.65], ["站着走着多", 1.8], ["体力活", 2.0]];
export const DGOAL = { gain: "增重", keep: "保持", cut: "慢慢减脂" };
export const COOK = { canteen: "食堂", takeout: "外卖", home: "自己做" };
export const EXC = { pork: "猪肉", beef: "牛肉", lamb: "羊肉", poultry: "鸡鸭", fish: "鱼", shell: "虾和贝类", egg: "蛋", milk: "奶制品", soy: "大豆", peanut: "花生", nut: "坚果", gluten: "麸质（面食）" };
const r5 = (x) => Math.round(x / 5) * 5, r50 = (x) => Math.round(x / 50) * 50;

// b：{age,h,w,sex,act,goal,flag}；tg：训练目标
export function calc(b, tg) {
  const miss = ["age", "h", "w", "sex", "act"].filter((k) => b?.[k] == null || b[k] === "");
  if (b?.flag) return { none: "flag" };
  if (b?.age != null && b.age !== "" && b.age < 19) return { none: "age" };
  if (miss.length) return { none: "miss", miss };
  const { age, h, w, sex } = b, bmi = w / (h / 100) ** 2;
  const rmr = 9.99 * w + 6.25 * h - 4.92 * age + (sex === "m" ? 5 : -161);
  const pal = ACT[b.act][1], keep = rmr * pal;
  const thin = bmi < 18.5, goal = b.goal === "cut" && thin ? "keep" : b.goal || "keep";
  let lo = keep * 0.93, hi = keep * 1.07, mid = keep;
  if (goal === "gain") { lo = keep * 0.95 + 350; hi = keep * 1.05 + 480; mid = keep + 400; }
  if (goal === "cut") { lo = Math.max(rmr, keep * 0.95 - 500); hi = Math.max(rmr, keep * 1.05 - 300); mid = Math.max(rmr, keep - 400); }
  // 按体重变化调过的量：减脂不低于静息要用的，也不比保持少过 500
  const adj = Math.max(-300, Math.min(400, b.adj || 0));
  if (adj) { const low = Math.max(rmr, keep - 500), f = (v) => Math.max(low, v + adj); lo = f(lo); hi = f(hi); mid = f(mid); }
  const lift = tg !== "health";
  const pLo = lift ? 1.4 * w : 0.8 * w, pHi = lift ? 2.0 * w : 1.4 * w, pMid = lift ? (goal === "cut" ? 1.8 : 1.6) * w : 1.1 * w;
  const fLo = (mid * 0.2) / 9, fHi = (mid * 0.3) / 9;
  const carb = (mid - pMid * 4 - (mid * 0.27)) / 4;
  return { rmr, keep, mid: r50(mid), lo: r50(lo), hi: r50(hi), pLo: r5(pLo), pHi: r5(pHi), pMid: r5(pMid), perLo: 20, perHi: 40, perKg: Math.round(0.25 * w), fLo: r5(fLo), fHi: r5(fHi), carb: r5(carb), bmi, thin, heavy: bmi >= 28, goal, adj, asked: b.goal, old: age >= 65, floor: mid <= rmr + 1 };
}
export const sum = (items) => items.reduce((a, [id, g]) => { const f = FOOD[id]; if (!f) return a; const k = g / 100; a.kcal += f.kcal * k; a.p += f.p * k; a.c += f.c * k; a.f += f.f * k; if (f.cat === "veg") a.veg += g; if (f.cat === "fruit") a.fruit += g; if (f.cat === "milk") a.milk += g; return a; }, { kcal: 0, p: 0, c: 0, f: 0, veg: 0, fruit: 0, milk: 0 });

export function allowed(id, d) {
  const f = FOOD[id], x = new Set(d.exc || []);
  if (!f || (d.hate || []).includes(id)) return false;
  if (d.veg && (f.tags.includes("meat") || f.tags.includes("fish") || f.tags.includes("shell"))) return false;
  if (d.lactose && f.tags.includes("milk")) return false;
  return !f.tags.some((t) => x.has(t));
}
// 差 n 克蛋白质，用哪些食物补：按家常份量凑
export function fill(n, d, k = 4) {
  if (n <= 0) return [];
  const pool = FOODS.filter((f) => !["veg", "fruit", "oil", "staple"].includes(f.cat) && allowed(f.id, d) && !["thigh-skin", "wing", "ribs", "duck", "ham"].includes(f.id));
  const one = [];
  for (const f of pool) { const per = (f.p * f.g) / 100; const q = n / per; if (q >= 0.45 && q <= (f.cat === "egg" ? 2.4 : 2.1)) one.push({ items: [[f.id, Math.round((q * f.g) / 5) * 5]], q, s: Math.abs(q - Math.round(q)) + (q > 1.6 ? 0.4 : 0) + (f.cat === "nut" ? 1 : 0) }); }
  const easy = ["milk", "yogurt", "soymilk", "egg", "tofu-dry", "chicken", "tuna", "edamame"].filter((i) => allowed(i, d)), two = [];
  for (let i = 0; i < easy.length; i++) for (let j = i; j < easy.length; j++) { const a = FOOD[easy[i]], b = FOOD[easy[j]]; for (const x of [1, 2]) { if (x === 2 && a.id !== "egg") continue; const t = (a.p * a.g * x + b.p * b.g) / 100; if (i !== j && Math.abs(t - n) <= Math.max(3, n * 0.12)) two.push({ items: [[a.id, a.g * x], [b.id, b.g]], s: Math.abs(t - n) / n }); } }
  one.sort((a, b) => a.s - b.s); two.sort((a, b) => a.s - b.s);
  const out = [], cats = {};
  for (const o of [...two.slice(0, 2), ...one]) { const c = FOOD[o.items[0][0]].cat + o.items.length; if ((cats[c] = (cats[c] || 0) + 1) > 2) continue; out.push(o); if (out.length >= k) break; }
  return out;
}

// ---------- 菜 ----------
// [名字, 主要蛋白质, 配的菜, 油克数, 哪里能吃到 h自己做 c食堂 t外卖]
const MAIN = [
  ["番茄炒蛋", "egg-fried", "tomato", 6, "hct"], ["青椒炒鸡丁", "chicken", "pepper", 10, "hct"], ["香煎鸡胸", "chicken", "broccoli", 8, "ht"], ["蘑菇炖鸡腿", "thigh", "mushroom", 6, "hct"], ["照烧鸡腿", "thigh", "carrot", 6, "hct"],
  ["清炒虾仁", "shrimp", "cucumber", 10, "hct"], ["青椒肉丝", "tenderloin", "pepper", 10, "hct"], ["洋葱炒牛肉", "beef", "onion", 10, "hct"], ["萝卜炖牛肉", "beef-stew", "carrot", 5, "hct"], ["清蒸鲈鱼", "bass", "cabbage", 6, "hc"], ["香煎三文鱼", "salmon", "broccoli", 4, "ht"], ["煎鳕鱼", "cod", "beans", 10, "h"], ["番茄鱼片", "tilapia", "tomato", 10, "hct"],
  ["肉末豆角", "pork-mince", "beans", 5, "hct"], ["家常豆腐", "tofu", "pepper", 10, "hct"], ["香干炒芹菜式家常菜", "tofu-dry", "pepper", 10, "hc"], ["毛豆炒香菇", "edamame", "mushroom", 8, "hc"], ["葱爆羊肉", "lamb", "onion", 6, "hct"], ["金枪鱼拌菜", "tuna", "lettuce", 8, "ht"], ["小扁豆炖蔬菜", "lentil", "tomato", 10, "h"], ["鹰嘴豆烩蔬菜", "chickpea", "tomato", 8, "ht"], ["煎天贝配西兰花", "tempeh", "broccoli", 8, "h"], ["番茄烩红腰豆", "kidney", "tomato", 10, "ht"], ["豌豆炖胡萝卜", "peas", "carrot", 10, "h"],
];
MAIN[15][0] = "彩椒炒豆干";
const VEG = ["bokchoy", "spinach", "broccoli", "cabbage", "lettuce", "cauli", "cucumber", "beans", "mushroom", "tomato"];
const STAPLE = { main: ["rice", "brown", "noodle", "mantou", "ricenoodle", "potato", "corn"], br: ["oat", "wwbread", "mantou", "corn", "sweet", "ricenoodle", "rice"] };
const BREAK = [["鸡蛋、牛奶和主食", ["egg", "milk"]], ["鸡蛋、豆浆和主食", ["egg", "soymilk"]], ["酸奶、鸡蛋和主食", ["egg", "yogurt"]], ["豆浆、豆腐干和主食", ["tofu-dry", "soymilk"]], ["奶酪、鸡蛋和主食", ["egg", "mozz"]], ["豆浆、毛豆和主食", ["edamame", "soymilk"]], ["鸡肉早餐", ["chicken"]], ["金枪鱼早餐", ["tuna"]], ["内酯豆腐和主食", ["tofu-soft", "pumpkin"]], ["豆子早餐", ["lentil", "pumpkin"]], ["里脊肉早餐", ["tenderloin"]], ["虾仁早餐", ["shrimp"]]];
const SNACK = [["酸奶和水果", ["yogurt"]], ["牛奶和水果", ["milk"]], ["豆浆和水果", ["soymilk"]], ["一个鸡蛋和水果", ["egg"]], ["一小把坚果和水果", ["almond"]], ["花生和水果", ["peanut"]], ["豆腐干和水果", ["tofu-dry"]], ["毛豆和水果", ["edamame"]], ["南瓜子和水果", ["pumpkin"]], ["鸡肉小份和水果", ["chicken"]], ["金枪鱼小份和水果", ["tuna"]]];
const FRUIT = ["apple", "banana", "orange", "kiwi", "strawberry", "pear", "grape", "peach", "melon"];
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), g10 = (x) => Math.round(x / 10) * 10;
// 一顿主食的上限，超过就换成再加一样
const SMAX = { rice: 350, brown: 350, noodle: 450, ricenoodle: 450, pasta: 350, mantou: 200, wwbread: 140, oat: 470, corn: 270, potato: 400, sweet: 300 };
const MAXG = (f) => ({ egg: 184, soy: f.id === "tofu" ? 400 : f.id === "soymilk" ? 514 : 160, bean: 300, nut: 30, milk: f.id.startsWith("mozz") ? 40 : 300 }[f.cat] || 220);

function buildMeal(name, prot, fixed, staples, P, E, rnd, lite) {
  // 固定部分先放好，再解主菜和主食的克数，让蛋白质和热量都接近这一顿的量
  const fx = sum(fixed), f = FOOD[prot]; let best = null;
  for (const st of staples) {
    const s = FOOD[st], a = f.p / 100, b = s.p / 100, c = f.kcal / 100, e = s.kcal / 100;
    const det = a * e - b * c; let G = ((P - fx.p) * e - b * (E - fx.kcal)) / det, S;
    G = clamp(g10(G), f.cat === "egg" ? 46 : lite && f.cat !== "bean" ? 40 : f.cat === "bean" ? 100 : f.cat === "soy" ? 80 : 60, MAXG(f)); if (f.cat === "egg") G = Math.max(1, Math.round(G / f.g)) * f.g;
    S = clamp(g10((E - fx.kcal - G * c) / e), 50, SMAX[st] || 350);
    const items = [[prot, G], ...fixed, [st, S]], t = sum(items), err = Math.abs(t.p - P) / P + Math.abs(t.kcal - E) / E + rnd() * 0.12;
    if (!best || err < best.err) best = { name, items, err };
  }
  return best;
}
export function makeMenu(d, need, seed = 1) {
  const rnd = seeded((seed * 7919) % 2147483646 + 1), ok = (id) => allowed(id, d), where = { home: "h", canteen: "c", takeout: "t" }[d.cook || "canteen"];
  const mains = MAIN.filter((m) => ok(m[1]) && m[4].includes(where)), mainsAll = MAIN.filter((m) => ok(m[1]));
  const pool = mains.length >= 4 ? mains : mainsAll;
  const veg = VEG.filter(ok), fruit = FRUIT.filter(ok), st = STAPLE.main.filter(ok), sb = STAPLE.br.filter((x) => ok(x) && !((x === "rice" || x === "ricenoodle") && ok("wwbread")));
  const brs = BREAK.filter((b) => b[1].every(ok)), sns = SNACK.filter((b) => b[1].every(ok));
  if (pool.length < 2 || !veg.length || !st.length || !sb.length || !brs.length) return { fail: 1 };
  const used = {}, take = (arr, key, w = 1) => { const k = arr.slice().sort((a, b) => (used[key(a)] || 0) - (used[key(b)] || 0) + (rnd() - 0.5) * w)[0]; used[key(k)] = (used[key(k)] || 0) + 1; return k; };
  const n = d.meals || 4, sn = sns.length ? n - 3 : 0;
  const days = [];
  for (let i = 0; i < 7; i++) {
    const train = (d.trainDays || []).includes(i), nT = (d.trainDays || []).length;
    // 训练日主食多一点、休息日少一点，一周合计不变
    const E = need.mid * (nT && nT < 7 ? (train ? 1 + 0.06 * (7 - nT) / 7 * 1.6 : 1 - 0.06 * nT / 7 * 1.6) : 1), P = clamp((E * 0.145) / 4, need.pMid, Math.max(need.pMid, need.pHi * 0.95));
    const oil = clamp(Math.round(E * 0.005), 6, 16), nut = ["almond", "peanut", "walnut", "pumpkin"].filter(ok);
    const share = sn === 0 ? [0.28, 0.37, 0.35] : sn === 1 ? [0.25, 0.33, 0.32, 0.1] : [0.23, 0.3, 0.29, 0.09, 0.09];
    const meals = [], day = { i, train, meals };
    const snacks = [];
    for (let k = 0; k < sn; k++) { const s = take(sns, (x) => "s" + x[0]), fr = take(fruit.length ? fruit : ["apple"], (x) => "f" + x); const f = FOOD[s[1][0]]; const items = [[f.id, f.g]]; if (ok(fr)) items.push([fr, FOOD[fr].g > 200 ? 200 : FOOD[fr].g]); if (E > 2800 && ok("wwbread")) items.push(["wwbread", 70]); snacks.push({ slot: k ? "加餐 2" : "加餐", name: s[0], items }); }
    const st0 = sum(snacks.flatMap((x) => x.items));
    const rP = P - st0.p, rE = E - st0.kcal, tot = share[0] + share[1] + share[2];
    { const b = take(brs, (x) => "b" + x[0]); const main = b[1][0] === "egg" && need.pMid > 95 && b[1][1] ? b[1][0] : b[1][0]; const rest = b[1].slice(1).map((id) => [id, FOOD[id].cat === "nut" ? 20 : FOOD[id].cat === "egg" ? 50 : FOOD[id].g]); const fx = [...rest]; if (sn === 0 && fruit.length) { const fr = take(fruit, (x) => "f" + x); fx.push([fr, Math.min(200, FOOD[fr].g)]); }
      meals.push({ slot: "早餐", ...buildMeal(b[0], main, fx, sb.slice().sort(() => rnd() - 0.5).slice(0, 4), (rP * share[0]) / tot, (rE * share[0]) / tot, rnd, 1) }); }
    for (const [slot, k] of [["午餐", 1], ["晚餐", 2]]) {
      let m = take(pool, (x) => "m" + x[1]); if (days[i - 1]?.meals.some((q) => q.name.startsWith(m[0])) && pool.length > 3) m = take(pool, (x) => "m" + x[1]);
      const v = take(veg.filter((x) => x !== m[2]).length ? veg.filter((x) => x !== m[2]) : veg, (x) => "v" + x);
      const fx = [...(ok(m[2]) ? [[m[2], 120]] : []), [v, 120], ["oil", oil]];
      const pick = st.slice().sort(() => rnd() - 0.5).slice(0, 4); if (ok("rice") && !pick.includes("rice")) pick.push("rice");
      meals.push({ slot, ...buildMeal(`${m[0]}，配${FOOD[v].name}`, m[1], fx, pick, (rP * share[k]) / tot, (rE * share[k]) / tot, rnd) });
    }
    // 还差的蛋白质：先加主菜，再加一杯能喝的
    const all = () => sum([...meals, ...snacks].flatMap((x) => x.items));
    let gap = P - all().p;
    if (gap > 6) for (const id of ["milk", "soymilk", "yogurt", "egg", "tofu-dry", "edamame", "chicken", "pumpkin"]) { if (gap <= 5 || !ok(id) || [...meals, ...snacks].some((q) => q.items.some((x) => x[0] === id))) continue; const f = FOOD[id]; meals[0].items.push([id, f.g]); gap -= (f.p * f.g) / 100; const s = meals[0].items.find((x) => FOOD[x[0]].cat === "staple"); if (s) s[1] = Math.max(50, g10(s[1] - (f.kcal * f.g) / FOOD[s[0]].kcal)); }
    for (let k = 0; k < 6 && all().p > Math.max(need.pHi, need.pMid * 1.2); k++) { const x = [meals[1], meals[2]].map((m) => m.items[0]).filter((q) => FOOD[q[0]].cat !== "egg" && q[1] > 60).sort((a, b) => (FOOD[b[0]].p * b[1]) - (FOOD[a[0]].p * a[1]))[0]; if (!x) break; x[1] = Math.max(50, x[1] - 30); }
    // 脂肪太少加一小把坚果，太多就少放油
    for (const [k, box] of [[0, snacks[0] || meals[0]], [1, meals[0]]]) { const t = all(); if ((t.f * 9) / E >= 0.23 || !nut.length) break; const id = nut.filter((q) => ![...meals, ...snacks].some((b) => b.items.some((x) => x[0] === q)))[0]; if (id) box.items.push([id, E > 2600 ? 30 : 20]); }
    if ((all().f * 9) / E > 0.31) for (const m of [meals[1], meals[2]]) { const o = m.items.find((x) => x[0] === "oil"); if (o) o[1] = Math.max(5, Math.round(o[1] * 0.5)); }
    // 热量还差多少，用午饭晚饭的主食找平
    for (const m of [meals[1], meals[2], meals[0]]) { const dE = E - all().kcal; if (Math.abs(dE) < 60) break; const s = m.items.find((x) => FOOD[x[0]].cat === "staple"); if (s) s[1] = clamp(g10(s[1] + (dE * 100) / FOOD[s[0]].kcal), 50, SMAX[s[0]] || 350); }
    for (const id of ["corn", "sweet", "banana", "potato", "mantou", "brown"]) { const dE = E - all().kcal; if (dE < 70) break; if (!ok(id)) continue; const m = [meals[0], meals[1], meals[2]].sort((a, b) => a.items.length - b.items.length || sum(a.items).kcal - sum(b.items).kcal).find((q) => !q.items.some((x) => x[0] === id)); if (m) m.items.push([id, id === "banana" ? 118 : clamp(g10((dE * 100) / FOOD[id].kcal), 60, id === "mantou" ? 100 : 200)]); }
    if (all().kcal - E > 80) for (const m of [meals[1], meals[2]]) { const x = m.items[0], q = all(); if (q.kcal - E < 60) break; if (FOOD[x[0]].cat !== "egg" && q.p > need.pMid) x[1] = Math.max(40, g10(x[1] - ((q.kcal - E) * 60) / FOOD[x[0]].kcal)); const o = m.items.find((y) => y[0] === "oil"); if (o) o[1] = 5; }
    // 顺序：早、加餐、午、加餐、晚
    const o = [meals[0], ...(snacks[1] ? [snacks[1]] : []), meals[1], ...(snacks[0] ? [snacks[0]] : []), meals[2]];
    if (snacks[1]) { snacks[1].slot = "上午加餐"; snacks[0].slot = "下午加餐"; }
    day.meals = o.map(({ slot, name, items }) => ({ slot, name, items })); day.sum = sum(day.meals.flatMap((x) => x.items)); day.E = E; days.push(day);
  }
  return { days, seed, need: { mid: need.mid, pMid: need.pMid }, d: { ...d }, thin: pool.length < 4 };
}
// 换一顿：保持这一顿的蛋白质和热量差不多
export function swapMeal(menu, di, mi, d, seed) {
  const m = menu.days[di].meals[mi], t = sum(m.items), rnd = seeded((seed * 104729) % 2147483646 + 1), ok = (id) => allowed(id, d), where = { home: "h", canteen: "c", takeout: "t" }[d.cook || "canteen"];
  const names = new Set(menu.days[di].meals.map((x) => x.name.split("，")[0]));
  if (m.slot.includes("加餐")) { const c = SNACK.filter((s) => s[1].every(ok) && !names.has(s[0])); if (!c.length) return null; const s = c[Math.floor(rnd() * c.length)], fr = m.items.find((x) => FOOD[x[0]].cat === "fruit"); return { ...m, name: s[0], items: [[s[1][0], FOOD[s[1][0]].g], ...(fr ? [fr] : [])] }; }
  if (m.slot === "早餐") { const c = BREAK.filter((s) => s[1].every(ok) && !names.has(s[0])); if (!c.length) return null; const b = c[Math.floor(rnd() * c.length)]; const fr = m.items.filter((x) => FOOD[x[0]].cat === "fruit"); return { slot: m.slot, name: b[0], items: buildMeal(b[0], b[1][0], [...b[1].slice(1).map((id) => [id, FOOD[id].cat === "nut" ? 20 : FOOD[id].g]), ...fr], STAPLE.br.filter((x) => ok(x) && !((x === "rice" || x === "ricenoodle") && ok("wwbread"))), t.p, t.kcal, rnd, 1).items }; }
  let c = MAIN.filter((x) => ok(x[1]) && x[4].includes(where) && !names.has(x[0])); if (!c.length) c = MAIN.filter((x) => ok(x[1]) && !names.has(x[0])); if (!c.length) return null;
  // 找几个里最接近原来那顿的
  let best = null; for (let k = 0; k < 6; k++) { const x = c[Math.floor(rnd() * c.length)], vs = VEG.filter((v) => ok(v) && v !== x[2]), v = vs[Math.floor(rnd() * vs.length)] || "lettuce"; const r = buildMeal(`${x[0]}，配${FOOD[v].name}`, x[1], [...(ok(x[2]) ? [[x[2], 120]] : []), [v, 120], ["oil", (m.items.find((q) => q[0] === "oil") || [0, 10])[1]]], STAPLE.main.filter(ok), t.p, t.kcal, rnd); if (!best || r.err < best.err) best = r; }
  return { slot: m.slot, name: best.name, items: best.items };
}
export function shopping(menu) { const o = {}; for (const d of menu.days) for (const m of d.meals) for (const [id, g] of m.items) o[id] = (o[id] || 0) + g; return Object.entries(o).map(([id, g]) => ({ id, g })).sort((a, b) => Object.keys({ meat: 1, fish: 1, egg: 1, milk: 1, soy: 1, bean: 1, nut: 1, staple: 1, veg: 1, fruit: 1, oil: 1 }).indexOf(FOOD[a.id].cat) - Object.keys({ meat: 1, fish: 1, egg: 1, milk: 1, soy: 1, bean: 1, nut: 1, staple: 1, veg: 1, fruit: 1, oil: 1 }).indexOf(FOOD[b.id].cat)); }
