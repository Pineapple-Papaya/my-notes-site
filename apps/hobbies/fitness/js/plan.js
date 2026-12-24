// 生成一周训练安排、估时间、按上次的表现给下一次的建议。规则出处写在图解页的「依据」里。
import { MOVES, BY, MUS } from "./moves.js";
export const GOALS = { muscle: "长肌肉", strength: "练力量", health: "健康体能" };
export const EXPS = ["刚开始", "几个月", "一年以上"];
export const AVOID = { knee: "膝盖", low: "腰", shoulder: "肩膀", wrist: "手腕" };
// 最想先练的部位（只对长肌肉的计划有用）
export const FOCUS = { chest: "胸", back: "背", shoulder: "肩膀", biceps: "肱二头", triceps: "肱三头", abs: "腹肌" };
const FM = { chest: ["chest"], back: ["back", "upper"], shoulder: ["shoulder"], biceps: ["biceps"], triceps: ["triceps"], abs: ["abs", "oblique"] };
export const focused = (m, prof) => prof?.goal === "muscle" && (prof.focus || []).some((f) => FM[f].some((k) => m.main.includes(k)));
export const DOW = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
export const STRESS = {
  knee: ["squat", "goblet-squat", "back-squat", "split-squat", "bulgarian", "step-up", "leg-press", "jog", "jump-rope", "hack-squat", "smith-squat", "leg-ext", "stairs"],
  low: ["back-squat", "deadlift", "db-rdl", "bent-row", "goblet-squat", "farmer-carry", "barbell-row", "barbell-ohp", "reverse-fly", "kickback", "leg-raise", "russian-twist", "cable-crunch", "bicycle", "hanging-knee", "smith-squat", "tbar-row", "back-ext", "cable-chop", "ab-machine", "captain", "rower"],
  shoulder: ["pike-pushup", "db-press", "pullup", "negative-pullup", "barbell-bench", "db-bench", "lateral-raise", "pushup", "lat-pulldown", "side-plank", "incline-db-press", "db-fly", "cable-fly", "pec-deck", "dips", "chin-up", "close-pulldown", "straight-arm", "barbell-ohp", "arnold", "front-raise", "cable-lateral", "face-pull", "overhead-ext", "close-bench", "close-pushup", "hanging-knee", "incline-curl", "incline-machine", "smith-incline", "assisted-pullup", "high-row", "shoulder-machine", "reverse-deck", "lateral-machine", "dip-machine", "captain", "cable-chop"],
  wrist: ["incline-pushup", "knee-pushup", "pushup", "pike-pushup", "bird-dog", "barbell-bench", "back-squat", "dips", "barbell-ohp", "close-bench", "close-pushup", "barbell-curl", "smith-incline", "dip-machine"],
};
// 每天的位置，按重要程度排：时间不够先去掉后面的
const T = {
  fullA: ["squat", "hpush", "hpull", "core", "hinge", "vpush", "arm:biceps"],
  fullB: ["hinge", "vpull", "vpush", "core", "lunge", "hpush", "small:calf"],
  fullC: ["lunge", "hpush", "hpull", "core", "hinge", "small:shoulder", "arm:triceps"],
  upper: ["hpush", "hpull", "vpush", "vpull", "hpush", "arm:biceps", "core", "arm:triceps"],
  lower: ["squat", "hinge", "lunge", "core", "hamiso", "small:calf"],
  push: ["hpush", "vpush", "hpush", "core", "small:shoulder", "arm:triceps"],
  pull: ["vpull", "hpull", "hpull", "core", "arm:biceps"],
  legs: ["hinge", "squat", "lunge", "core", "hamiso", "small:calf"],
};
const SPLIT = { 2: ["fullA", "fullB"], 3: ["fullA", "fullB", "fullC"], 4: ["upper", "lower", "upper", "lower"], 5: ["upper", "lower", "push", "pull", "legs"] };
// 先练上半身和腹的排法。每个位置按喜好列出动作，用第一个能做、这周用得少的。
const KIND = {
  cpress: ["barbell-bench", "db-bench", "machine-press", "floor-press", "pushup", "knee-pushup", "incline-pushup"],
  cinc: ["incline-db-press", "incline-machine", "smith-incline", "db-bench", "machine-press", "floor-press", "dips", "pushup", "knee-pushup", "incline-pushup"],
  cfly: ["cable-fly", "pec-deck", "db-fly"],
  vert: ["lat-pulldown", "pullup", "close-pulldown", "assisted-pullup", "high-row", "chin-up", "negative-pullup", "straight-arm"],
  row: ["seated-row", "barbell-row", "machine-row", "tbar-row", "chest-row", "bent-row", "db-row", "inverted-row", "band-row", "prone-w"],
  lat: ["straight-arm", "close-pulldown", "lat-pulldown", "chin-up", "negative-pullup", "chest-row", "db-row", "band-row"],
  spress: ["db-press", "shoulder-machine", "barbell-ohp", "arnold", "pike-pushup"],
  side: ["lateral-raise", "cable-lateral", "lateral-machine"],
  rear: ["reverse-fly", "reverse-deck", "face-pull", "prone-w"],
  bi: ["barbell-curl", "incline-curl", "hammer-curl", "preacher", "curl", "cable-curl", "concentration"],
  tri: ["pushdown", "overhead-ext", "dip-machine", "triceps-ext", "close-bench", "kickback", "close-pushup"],
  ab: ["cable-crunch", "hanging-knee", "ab-machine", "captain", "reverse-crunch", "crunch", "leg-raise", "bicycle", "russian-twist", "dead-bug", "plank"],
};
// 每天的位置，重要的在前。第六个起，时间还够才加
const FT = {
  a5: ["胸和手臂", ["cpress", "cinc", "tri", "bi", "ab", "cfly", "tri"]],
  b5: ["背和肩后侧", ["vert", "row", "bi", "rear", "ab", "bi", "row"]],
  c5: ["腿和腹", ["squat", "hinge", "ab", "hamiso", "lunge", "small:calf", "ab"]],
  d5: ["肩和胸", ["spress", "side", "cinc", "cfly", "ab", "tri", "rear"]],
  e5: ["背和手臂", ["row", "lat", "bi", "tri", "ab", "rear", "vert"]],
  a4: ["胸和三头", ["cpress", "cinc", "tri", "side", "ab", "cfly", "tri"]],
  b4: ["背和二头", ["vert", "row", "bi", "rear", "ab", "bi", "lat"]],
  c4: ["腿和腹", ["squat", "hinge", "ab", "hamiso", "lunge", "small:calf", "ab"]],
  d4: ["肩背和手臂", ["spress", "row", "cfly", "bi", "tri", "cinc", "ab"]],
  a3: ["胸肩和三头", ["cpress", "spress", "squat", "tri", "ab", "cinc", "side"]],
  b3: ["背和二头", ["vert", "row", "hinge", "bi", "ab", "rear", "bi"]],
  c3: ["上半身", ["cinc", "lat", "side", "bi", "tri", "row", "ab"]],
  a2: ["上半身 A", ["cpress", "row", "squat", "side", "tri", "bi", "ab"]],
  b2: ["上半身 B", ["vert", "cinc", "hinge", "spress", "bi", "tri", "ab"]],
};
const FS = { 2: ["a2", "b2"], 3: ["a3", "b3", "c3"], 4: ["a4", "b4", "c4", "d4"], 5: ["b5", "a5", "c5", "e5", "d5"] };
const NAME = { fullA: "全身 A", fullB: "全身 B", fullC: "全身 C", upper: "上半身", lower: "下半身", push: "推的一天", pull: "拉的一天", legs: "腿的一天" };
const FALL = { vpull: ["hpull"], hpull: ["vpull"], vpush: ["hpush", "small:shoulder"], lunge: ["squat"], squat: ["lunge"], hamiso: ["hinge"], hpush: ["vpush"] };

export function usable(m, prof) {
  const eq = new Set(["body", ...(prof.eq || [])]);
  if (!m.eq.some((e) => eq.has(e))) return false;
  if (m.needBench && !eq.has("bb")) return false;
  if (m.id === "bulgarian" && !eq.has("bb")) return false;
  if (m.need === "low" && !(eq.has("bar") && (eq.has("bb") || eq.has("gym")))) return false;
  if ((prof.avoid || []).some((a) => STRESS[a].includes(m.id))) return false;
  return true;
}
const loaded = (m, eq) => m.eq.some((e) => e !== "body" && e !== "bar" && eq.has(e));
function score(m, prof, used, i) {
  const eq = new Set(prof.eq || []), x = prof.exp;
  let s = 0;
  if (x === 0) s += m.lv === 1 ? 6 : m.lv === 2 ? 0 : -20;
  if (x === 1) s += m.lv === 2 ? 4 : m.lv === 1 ? 3 : prof.goal === "strength" && m.heavy ? 2 : -4;
  if (x === 2) s += [0, 0, 4, 5][m.lv];
  if (loaded(m, eq)) s += prof.goal === "health" ? 1.5 : 4;
  if (m.heavy && prof.goal === "strength" && x > 0) s += 6;
  s -= (used[m.id] || 0) * 3.5;
  return s - i * 0.01;
}
function pick(slot, prof, used, today) {
  const [pat, mus] = slot.split(":");
  const c = MOVES.map((m, i) => [m, i]).filter(([m]) => m.pat === pat && (!mus || m.main.includes(mus)) && !today.has(m.id) && usable(m, prof))
    .filter(([m]) => !(prof.exp === 0 && (m.lv === 3 || m.id === "pike-pushup")));
  if (!c.length) return null;
  return c.sort((a, b) => score(b[0], prof, used, b[1]) - score(a[0], prof, used, a[1]))[0][0];
}
function pickKind(k, prof, used, today) {
  if (!KIND[k]) { for (const s of [k, ...(FALL[k] || [])]) { const m = pick(s, prof, used, today); if (m) return m; } return null; }
  const c = KIND[k].map((id, i) => [BY[id], i]).filter(([m]) => !today.has(m.id) && usable(m, prof) && !(prof.exp === 0 && (m.lv === 3 || m.id === "pike-pushup" || (m.heavy && m.lv > 1))));
  const cost = ([m, i]) => i + (used[m.id] || 0) * 3.2 + (m.lv === 3 && prof.exp < 2 ? 5 : 0) + (prof.exp === 0 && m.lv === 2 ? 2.5 : 0);
  return c.sort((a, b) => cost(a) - cost(b))[0]?.[0] || null;
}
export function dose(m, prof, first) {
  const x = prof.exp, g = prof.goal;
  let sets = x === 0 ? 2 : 3, lo = 8, hi = 12, rest = 90;
  if (g === "health") { rest = 60; if (x) { sets = 2; lo = 10; hi = 15; } }
  if (g === "muscle" && x === 2) sets = first ? 4 : 3;
  if (x === 0) rest = 75;
  const body = m.eq.length === 1 && m.eq[0] === "body" || m.eq.includes("body") && !(prof.eq || []).includes("db");
  if (g === "strength" && x > 0) { if (m.heavy || (first && !body)) { sets = 3; lo = m.heavy ? 4 : 6; hi = m.heavy ? 6 : 8; rest = 180; } else { sets = x === 2 ? 3 : 2; } }
  if (body && !m.hold) { lo = 8; hi = 15; if (g !== "strength") rest = Math.min(rest, 75); }
  if (m.pat === "small") { lo = 12; hi = 15; rest = 60; }
  if (m.pat === "arm") rest = 60;
  if (m.id === "negative-pullup") { lo = 3; hi = 5; rest = 120; }
  if (m.id === "pullup") { lo = 3; hi = 8; rest = 120; }
  if (["dead-bug", "bird-dog"].includes(m.id)) { lo = 6; hi = 10; rest = 45; }
  if (m.id === "prone-w") { lo = 6; hi = 10; rest = 45; }
  if (m.pat === "fly") { lo = 10; hi = 15; rest = 75; }
  // 想先练的部位：每个动作 4 组，当天第一个 5 组。刚开始练的人先 3 组
  if (focused(m, prof)) { sets = x === 0 ? 3 : first ? 5 : 4; if (first && !body && x) rest = 120; if (m.pat === "core" && !m.hold && !["dead-bug", "bird-dog"].includes(m.id)) { lo = 10; hi = 15; rest = 60; } }
  if (m.hold) { lo = x === 0 ? 20 : 30; hi = x === 0 ? 30 : 45; rest = 45; sets = Math.min(sets, focused(m, prof) ? 4 : 3); }
  return { id: m.id, sets, lo, hi, rest };
}
export function estMin(items, warm = true) {
  let s = warm ? 300 : 0;
  for (const it of items) { const m = BY[it.id]; if (!m) continue; const work = m.hold ? it.hi : it.hi * 3.2; s += it.sets * work * (m.side ? 2 : 1) + (it.sets - 1) * it.rest + 60; }
  return Math.round(s / 60);
}
export function trim(items, mins) {
  const o = items.slice();
  while (estMin(o) > mins + 2 && o.length > 4) o.pop();
  while (estMin(o) > mins + 2 && o.some((x) => x.sets > 2)) { const i = o.map((x) => x.sets).lastIndexOf(Math.max(...o.map((x) => x.sets))); o[i] = { ...o[i], sets: o[i].sets - 1 }; }
  while (estMin(o) > mins + 2 && o.some((x) => x.rest > 60)) { const i = o.map((x) => x.rest).lastIndexOf(Math.max(...o.map((x) => x.rest))); o[i] = { ...o[i], rest: Math.max(60, o[i].rest - 30) }; }
  return o;
}
// 先练上半身的一周：先放最要紧的五个，时间还够、那块肌肉还没练太多，再加两个
function buildFocus(prof, lean) {
  const used = {}, n = prof.days, x = prof.exp, notes = [], CAP = ["chest", "back", "shoulder", "biceps", "triceps", "abs"];
  const list = FS[n].map(() => []), week = () => weekSets(list.map((items) => ({ items }))), one = (items) => weekSets([{ items }]);
  const add = (k, slot, i, extra) => {
    const m = pickKind(slot, prof, used, new Set(list[k].map((q) => q.id))); if (!m) return;
    const it = dose(m, prof, i === 0), w = week(), s = one([...list[k], it]), top = extra ? 20 : 21;
    if (extra && estMin([...list[k], it]) > prof.mins + 2) return;
    if ((extra || list[k].length >= 3) && m.main.some((q) => CAP.includes(q) && ((w[q] || 0) + it.sets > top || s[q] > 12.5))) return;
    used[m.id] = (used[m.id] || 0) + 1; list[k].push(it);
  };
  FS[n].forEach((key, k) => FT[key][1].slice(0, 5).forEach((slot, i) => add(k, slot, i, false)));
  // 只选了几个部位：没选的少排一点，省下的时间给选了的
  const some = prof.focus.length < Object.keys(FOCUS).length, isF = (q) => focused(BY[q.id], prof), upper = (q) => BY[q.id].main.some((k) => CAP.includes(k) || k === "upper");
  if (lean) list.forEach((o, k) => { list[k] = o.map((q) => (upper(q) && !isF(q) && q.sets > 3 ? { ...q, sets: 3 } : q)); });
  for (const i of [5, 6]) FS[n].forEach((key, k) => { if (!FT[key][1][i]) return; const c = list[k].length; add(k, FT[key][1][i], i, true); const q = list[k][c]; if (lean && q && upper(q) && !isF(q) && BY[q.id].main.every((m) => !CAP.includes(m) || week()[m] - q.sets >= 9)) { list[k].pop(); used[q.id]--; } });
  const days = FS[n].map((key, k) => {
    let o = list[k];
    while (estMin(o) > prof.mins + 2 && o.length > 3) o = o.slice(0, -1);
    const cut = (f, v) => { while (estMin(o) > prof.mins + 2 && o.some(f)) { const i = o.length - 1 - [...o].reverse().findIndex(f); o[i] = v(o[i]); } };
    o = o.slice();
    cut((q) => q.rest > 60, (q) => ({ ...q, rest: Math.max(60, q.rest - 30) }));
    cut((q) => q.sets > (x ? 4 : 2) || (q.sets > 2 && !focused(BY[q.id], prof)), (q) => ({ ...q, sets: q.sets - 1 }));
    cut((q) => q.sets > 2, (q) => ({ ...q, sets: q.sets - 1 }));
    o.sort((a, b) => (BY[a.id].pat === "core") - (BY[b.id].pat === "core"));
    return { id: "d" + k, name: FT[key][0], items: o };
  });
  if (n > 3) notes.push("legs");
  if (lean && x) {
    const parts = prof.focus.flatMap((f) => FM[f]).filter((k) => CAP.includes(k) || k === "upper");
    for (let more = true; more;) {
      more = false;
      for (const d of days) d.items.forEach((q, i) => {
        if (!isF(q) || q.sets > 4 || BY[q.id].hold) return;
        const o = d.items.with(i, { ...q, sets: q.sets + 1 }); if (estMin(o) > prof.mins + 2) return;
        const w = weekSets(days.map((e) => (e === d ? { items: o } : e))), t = one(o); if (parts.some((k) => w[k] > 20 || t[k] > 12.5)) return;
        d.items = o; more = true;
      });
    }
  }
  // 从最想先练的那次开始，后面的顺序不变
  if (some) {
    const amount = days.map((d) => d.items.reduce((a, q) => a + (isF(q) ? q.sets : 0), 0)), at = amount.indexOf(Math.max(...amount));
    days.push(...days.splice(0, at)); days.forEach((d, k) => { d.id = "d" + k; });
  }
  return finish(prof, days, notes);
}
// 只选了几个部位时排两种，偏向选了的那种没有把它们排少、也没有排过头，才用它
function bestFocus(prof) {
  const a = buildFocus(prof, false); if (prof.focus.length === Object.keys(FOCUS).length) return a;
  const b = buildFocus(prof, true), of = (days) => prof.focus.map((f) => Math.max(...FM[f].map((k) => weekSets(days)[k] || 0))), peak = (p) => Math.max(...p.days.flatMap((d) => of([d]))), va = of(a.days), vb = of(b.days);
  return vb.every((v, i) => v >= va[i] && v <= Math.max(22, va[i])) && peak(b) <= Math.max(13, peak(a)) && b.days.every((d) => d.items.length > 2) ? b : a;
}
export function makePlan(prof) {
  if (prof.goal === "muscle" && prof.focus?.length) { const f = bestFocus(prof); if (f.days.every((d) => d.items.length >= 3) && ["chest", "upper", "abs"].every((k) => weekSets(f.days)[k])) return f; }
  const a = build(prof, SPLIT[prof.days]);
  // 器械太少或要避开的太多，分开练凑不够动作：改成每次都练全身
  if (prof.days > 3 && a.days.some((d) => d.items.length < 4)) { const b = build(prof, ["fullA", "fullB", "fullC", "fullA", "fullB"].slice(0, prof.days)); b.notes.push("full"); return b; }
  return a;
}
function build(prof, types) {
  const n = prof.days, used = {}, notes = new Set();
  const days = types.map((type, k) => {
    const today = new Set(), items = [];
    T[type].forEach((slot, i) => {
      let m = null; const chain = [slot, ...(FALL[slot] || [])];
      for (const s of chain) { m = pick(s, prof, used, today); if (m) break; }
      if (!m) { if (i < 4 || type !== "fullA") { const p = slot.split(":")[0]; if (/push/.test(p)) notes.add("push"); if (/pull/.test(p) && !items.some((x) => /pull/.test(BY[x.id].pat))) notes.add("pull"); } return; }
      today.add(m.id); used[m.id] = (used[m.id] || 0) + 1;
      items.push(dose(m, prof, i === 0 || (i === 1 && type === "upper")));
    });
    const it = trim(items, prof.mins);
    // 力量动作在前，核心放最后
    it.sort((a, b) => (BY[a.id].pat === "core") - (BY[b.id].pat === "core"));
    return { id: "d" + k, name: NAME[type], items: it };
  });
  if (n === 4 && types[0] === "upper") { days[0].name = "上半身 A"; days[1].name = "下半身 A"; days[2].name = "上半身 B"; days[3].name = "下半身 B"; }
  return finish(prof, days, [...notes]);
}
function finish(prof, days, notes0) {
  const notes = new Set(notes0);
  if (!weekSets(days).back) notes.add("back");
  const av = prof.avoid || [];
  // 计划只有先后顺序，不定在周几；有氧放在不练力量的日子，几条就是一周几次
  const cardio = Array.from({ length: prof.goal === "health" ? 3 : 2 }, () => ({ id: av.includes("knee") && (prof.eq || []).includes("gym") ? "cycling" : "walk", min: prof.goal === "health" ? 40 : 30 }));
  return { v: 1, days, cardio, notes: [...notes], prof: { ...prof }, made: Date.now() };
}
// 每块肌肉一周几组：主练算 1 组，辅助算半组
export function weekSets(days) {
  const o = {}; for (const d of days) for (const it of d.items) { const m = BY[it.id]; if (!m) continue; for (const k of m.main) o[k] = (o[k] || 0) + it.sets; for (const k of m.sub) o[k] = (o[k] || 0) + it.sets * 0.5; }
  return o;
}
export const MAJOR = ["quad", "ham", "glute", "chest", "back", "upper", "shoulder", "biceps", "triceps", "abs"];
// 可以换成的动作：同一类里能用的，再加更容易、更难的
export function swaps(id, prof, exclude = []) {
  const m = BY[id], out = [];
  const share = (x) => x.main.some((k) => m.main.includes(k)), iso = ["arm", "small", "fly"].includes(m.pat);
  const same = MOVES.filter((x) => x.id !== id && !exclude.includes(x.id) && x.pat && (iso ? share(x) : x.pat === m.pat || (FALL[m.pat] || []).includes(x.pat) || (x.pat === "fly" && share(x))) && usable(x, prof));
  same.sort((a, b) => share(b) - share(a) || (a.pat !== m.pat) - (b.pat !== m.pat) || Math.abs(a.lv - m.lv) - Math.abs(b.lv - m.lv));
  for (const x of same) out.push(x.id);
  return out;
}

// ---------- 下一次用多重 ----------
export const isLoaded = (id, prof) => { const m = BY[id]; if (!m) return false; if (m.bw || m.eq.every((e) => e === "body" || e === "bar")) return false; if (m.id === "band-row") return false; const eq = prof?.eq || []; return m.eq.some((e) => ["db", "bb", "gym"].includes(e) && eq.includes(e)) || !m.eq.includes("body"); };
// 能不能写重量：器械、哑铃、杠铃都能，靠体重的几个可以另外加
export const canLoad = (id, prof) => !!BY[id] && (isLoaded(id, prof) || !!BY[id].bw);
// 重量怎么记，免得这次记一只、下次记两只
export function weightHint(id, prof) {
  const m = BY[id], eq = prof?.eq || [];
  if (m.assist) return "记机器上的助力数字，越小越难";
  if (m.bw) return "记身上另外加的重量，没加就空着";
  if (/^smith/.test(id)) return "记两边加的片子，轨道杆先不算";
  if (id === "tbar-row") return "记加上去的片子";
  if (m.eq.includes("db") && (eq.includes("db") || !m.eq.some((e) => eq.includes(e)))) return "记一只哑铃的重量";
  if (m.eq.includes("bb") && !m.heavyGym) return "连杆一起记，标准长杆 20 公斤";
  return "记机器上选的数字";
}
export const stepOf = (m, prof, unit) => { const heavy = !m.eq.includes("db") || (m.heavy); return unit === "lb" ? (heavy ? 5 : 5) : heavy ? 2.5 : 1; };
export const KG = 0.45359237;
export const toU = (kg, unit) => (unit === "lb" ? kg / KG : kg);
export const fromU = (v, unit) => (unit === "lb" ? v * KG : v);
export const nice = (v) => Math.round(v * 10) / 10;
// hist：这个动作以前的记录，新的在前 [{sets:[{w,r,left}]}]
export function suggest(item, hist, prof, unit = "kg") {
  const m = BY[item.id], load = isLoaded(item.id, prof), u = m.hold ? "秒" : "次";
  const last = hist.find((h) => h.sets?.length);
  if (!last) return { w: null, r: item.lo, why: load ? `第一次做：${m.assist ? "助力" : "重量"}挑到能标准做完 ${item.lo} ${u}、感觉还剩 2 次左右` : `第一次做：先做到 ${item.lo} ${u}` };
  const S = last.sets, rs = S.map((s) => s.r), w = (m.assist ? Math.min : Math.max)(...S.map((s) => s.w || 0)), top = S.filter((s) => (s.w || 0) === w), lastLeft = S[S.length - 1].left;
  const allTop = S.length >= item.sets && S.every((s) => s.r >= item.hi) && (lastLeft == null || lastLeft >= 1);
  const low = (h) => h && h.sets?.length && h.sets.filter((s) => s.r < item.lo).length >= Math.ceil(h.sets.length / 2);
  const maxR = Math.max(...top.map((s) => s.r));
  if (!load || !w) {
    if (allTop) return { w: load ? null : 0, r: item.hi, harder: m.harder && BY[m.harder] ? m.harder : null, why: `上次每组都做到 ${item.hi} ${u}了${m.harder ? "，可以试更难的一种" : "，放慢一点，或多加一组"}` };
    return { w: 0, r: Math.min(item.hi, Math.max(item.lo, Math.min(...rs) + (m.hold ? 5 : 1))), why: `上次最少的一组 ${Math.min(...rs)} ${u}，这次多一点点` };
  }
  const wu = toU(w, unit), step = stepOf(m, prof, unit);
  // 助力器械反着来：做到了就少帮一点
  if (m.assist) {
    if (allTop) { const nw = nice(wu - Math.max(step, Math.round((wu * 0.08) / step) * step)); return nw > 0 ? { w: fromU(nw, unit), r: item.lo, up: 1, why: `上次每组都做到 ${item.hi} 次，助力减到 ${nw} ${unit}` } : { w, r: item.hi, harder: m.harder, why: "助力已经很小了，可以试试自己拉" }; }
    if (low(last) && low(hist.filter((h) => h.sets?.length)[1])) { const nw = nice(wu + step * 2); return { w: fromU(nw, unit), r: item.lo, down: 1, why: `连着两次没做到 ${item.lo} 次，助力加到 ${nw} ${unit}` }; }
    return { w, r: Math.min(item.hi, Math.max(item.lo, Math.min(...rs) + 1)), why: `助力不变，每组争取多 1 次，做到 ${item.hi} 次再减助力` };
  }
  if (allTop) {
    const add = Math.max(step, Math.round((wu * 0.05) / step) * step);
    if (add / wu > 0.1 && Math.min(...rs) < item.hi + 3) return { w, r: Math.min(...rs) + 1, why: `上次都做到了，但再加一档会超过 10%，先把次数加到 ${item.hi + 3}` };
    return { w: fromU(nice(wu + add), unit), r: item.lo, up: 1, why: `上次每组都做到 ${item.hi} 次，加 ${nice(add)} ${unit}，次数回到 ${item.lo}` };
  }
  if (low(last) && low(hist.filter((h) => h.sets?.length)[1])) { const nw = Math.max(step, Math.round((wu * 0.9) / step) * step); return { w: fromU(nw, unit), r: item.lo, down: 1, why: `连着两次没做到 ${item.lo} 次，先减一成，把动作做标准` }; }
  return { w, r: Math.min(item.hi, Math.max(item.lo, Math.min(...rs) + 1)), why: `重量不变，每组争取多 1 次，做到 ${item.hi} 次再加重` };
}
