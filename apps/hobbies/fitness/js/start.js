// 第一次打开：几步选出适合的计划。重新排也走这里。
import { ui, act, render, prof, plan, go, thumb, esc, store, change } from "./core.js";
import { ask, toast } from "./ui.js";
import { GOALS, EXPS, AVOID, FOCUS, makePlan } from "./plan.js";
import { EQ } from "./moves.js";
const Q = [
  { k: "goal", t: "想练出什么？", o: Object.entries(GOALS), pic: { muscle: "curl", strength: "deadlift", health: "jog" } },
  { k: "focus", t: "最想先练哪里？", multi: 1, when: (a) => a.goal === "muscle", sub: "选了的部位排得多，每个动作 4 到 5 组，刚开始练的先 3 组。都不选就全身平均练。", o: Object.entries(FOCUS), pic: { chest: "barbell-bench", back: "lat-pulldown", shoulder: "arnold", biceps: "hammer-curl", triceps: "overhead-ext", abs: "crunch" } },
  { k: "exp", t: "力量训练练了多久？", o: EXPS.map((x, i) => [i, x]), pic: { 0: "chair-squat", 1: "goblet-squat", 2: "back-squat" } },
  { k: "days", t: "一周大概练几次？", sub: "不用定在周几，按顺序接着练就行。", o: [2, 3, 4, 5].map((n) => [n, n + " 次"]) },
  { k: "mins", t: "一次练多久？", o: [30, 45, 60].map((n) => [n, n + " 分钟"]) },
  { k: "eq", t: "手边有什么？", multi: 1, sub: "可以选好几个。什么都没有就直接下一步。", o: Object.entries(EQ).filter(([k]) => k !== "body"), pic: { band: "band-row", db: "db-press", bar: "pullup", bb: "back-squat", gym: "lat-pulldown" } },
  { k: "avoid", t: "有哪里要少用力？", multi: 1, sub: "没有就直接排计划。选了的地方会换成负担小的动作。", o: Object.entries(AVOID), pic: { knee: "glute-bridge", low: "bird-dog", shoulder: "seated-row", wrist: "plank" } },
];
const qs = () => Q.filter((q) => !q.when || q.when(ui.q.a));
export function begin() { const p = prof(); ui.q = { i: 0, a: { goal: p?.goal, exp: p?.exp, days: p?.days, mins: p?.mins, focus: [...(p?.focus || [])], eq: [...(p?.eq || [])], avoid: [...(p?.avoid || [])] } }; go("start"); }
act.begin = begin;
export function view() {
  if (!ui.q) ui.q = { i: 0, a: { focus: [], eq: [], avoid: [], ...(prof() || {}) } };
  const { i, a } = ui.q, L = qs(), q = L[i], on = (v) => (q.multi ? a[q.k].includes(v) : a[q.k] === v);
  return `<section class="wrap ask"><div class="dots" role="img" aria-label="第 ${i + 1} 步，共 ${L.length} 步">${L.map((_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div><h1>${q.t}</h1>${q.sub ? `<p>${q.sub}</p>` : ""}
  <div class="opts ${q.pic ? "pic" : "num"}">${q.o.map(([v, t]) => `<button type="button" class="opt ${on(v) ? "on" : ""}" aria-pressed="${on(v)}" data-a="pick:${v}">${q.pic ? thumb(q.pic[v]) : ""}<b>${esc(t)}</b></button>`).join("")}</div>
  ${q.k === "avoid" && a.avoid.length ? `<p class="care">如果一直疼，先问医生或物理治疗师再练。</p>` : ""}
  <div class="row">${i ? `<button type="button" class="btn" data-a="qback">上一步</button>` : `<button type="button" class="btn" data-a="nav:${plan() ? "plan" : "moves"}">${plan() ? "不改了" : "先看看动作"}</button>`}${q.multi ? `<button type="button" class="btn main" data-a="qnext">${i === L.length - 1 ? "排计划" : "下一步"}</button>` : ""}</div></section>`;
}
act.pick = (v) => { const { i, a } = ui.q, q = qs()[i], x = q.o.find(([k]) => String(k) === v)[0]; if (q.multi) { a[q.k] = a[q.k].includes(x) ? a[q.k].filter((z) => z !== x) : [...a[q.k], x]; render(); } else { a[q.k] = x; next(); } };
act.qback = () => { ui.q.i--; render(); };
act.qnext = () => next();
function next() {
  const L = qs(); if (ui.q.i < L.length - 1) { ui.q.i++; render(); scrollTo(0, 0); return; }
  const a = ui.q.a, miss = L.findIndex((q) => !q.multi && a[q.k] == null); if (miss >= 0) { ui.q.i = miss; return render(); }
  const save = () => { const old = prof(); const np = { ...(old || {}), goal: a.goal, focus: a.goal === "muscle" ? a.focus : [], exp: a.exp, days: a.days, mins: a.mins, eq: a.eq, avoid: a.avoid }; const oldPlan = plan(); store.put("profile", np); ui.q = null; if (oldPlan) { const { prev, ...was } = oldPlan; store.put("plan", { ...makePlan(np), prev: was }); go("plan"); toast("新计划排好了，以前练的记录都在", "用回原来的", () => { store.put("plan", oldPlan); old && store.put("profile", old); render(); }); } else { store.put("plan", makePlan(np)); go("plan"); } };
  if (plan()) ask("换成新的计划？", "现在的计划会被替换，练过的记录不动。", "换成新的", save); else save();
}
