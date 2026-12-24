// 动作：图和名字在外面，点开看怎么做
import { ui, act, render, prof, plan, go, thumb, esc, name, change, BY, MOVES, hist, showW, holdU } from "./core.js";
import { $, $$, svg, player, sheet, closeSheet, toast, still, md } from "./ui.js";
import { mistake, FIGS } from "./figs.js";
import { EQ, PART, MUS, LV } from "./moves.js";
import { bodyMap } from "./art.js";
import { dose, usable } from "./plan.js";
const F = (ui.mf = { eq: "", lv: 0, q: "", mine: false });
const hit = (m) => (!F.eq || m.eq.includes(F.eq)) && (!F.lv || m.lv === F.lv) && (!F.mine || usable(m, prof() || { eq: [] })) && (!F.q || (m.name + [...m.main, ...m.sub].map((k) => MUS[k]).join("") + PART[m.part]).toLowerCase().includes(F.q.toLowerCase()));
const groups = () => { const on = F.eq || F.lv || F.q || F.mine; return Object.entries(PART).map(([k, t], i) => { const a = MOVES.filter((m) => m.part === k && hit(m)); if (!a.length) return ""; const open = on || (ui.open["g-" + k] ?? i === 0); return `<details class="fold grp" data-g="${k}" ${open ? "open" : ""}><summary><span>${t}</span><span class="soft">${a.length} 个</span><span class="minis">${a.slice(0, 4).map((m) => thumb(m.id)).join("")}</span></summary><div class="scroll"><div class="grid">${a.map((m) => `<a class="mv" href="#m-${m.id}">${thumb(m.id)}<b>${esc(m.name)}</b></a>`).join("")}</div></div></details>`; }).join("") || `<p class="pad">没有找到。换个词，或者把筛选去掉。</p>`; };
export function list() {
  const ch = (k, v, t) => `<button type="button" class="chip ${F[k] === v ? "on" : ""}" aria-pressed="${F[k] === v}" data-a="mf:${k}:${v}">${t}</button>`;
  return `<section class="wrap"><div class="t-head"><h1>动作</h1><input type="search" id="mq" value="${esc(F.q)}" placeholder="搜动作或肌肉" aria-label="搜动作或肌肉"></div>
  <details class="fold filt" data-g="filt" ${ui.open["g-filt"] ? "open" : ""}><summary><span>按器械和难度挑</span></summary><div class="chips">${prof() ? ch("mine", true, "我能做的") : ""}${Object.entries(EQ).map(([k, t]) => ch("eq", k, t)).join("")}</div><div class="chips">${[1, 2, 3].map((n) => ch("lv", n, LV[n])).join("")}</div></details>
  <div id="mlist">${groups()}</div></section>`;
}
export function afterList() { const q = $("#mq"); if (q) q.oninput = () => { F.q = q.value.trim(); $("#mlist").innerHTML = groups(); folds(); }; folds(); }
const folds = () => $$("details[data-g]").forEach((d) => (d.ontoggle = () => { ui.open["g-" + d.dataset.g] = d.open; }));
act.mf = (k, v) => { const x = k === "lv" ? +v : k === "mine" ? true : v; F[k] = F[k] === x ? (k === "lv" ? 0 : k === "mine" ? false : "") : x; ui.open["g-filt"] = true; render(); };

export function detail(id) {
  const m = BY[id], f = FIGS[id]; if (!m) return list();
  const lvl = {}; m.main.forEach((k) => (lvl[k] = 1)); m.sub.forEach((k) => (lvl[k] = 0.25)); const h = hist(id)[0];
  return `<section class="wrap mdet"><p><button type="button" class="lnk" data-a="nav:moves">回到全部动作</button></p>
  <div class="md-top"><div class="stage"><svg class="fig big" id="pl" role="img" aria-label="${esc(m.name)}的动作演示"></svg><div class="ctl"><button type="button" class="btn small" id="pp">停住</button><input type="range" id="ps" min="0" max="999" value="0" aria-label="拖着看动作"><button type="button" class="btn small" id="pv" aria-pressed="false">放慢</button></div></div>
  <div><h1>${esc(m.name)}</h1><p class="soft">${m.eq.map((e) => EQ[e]).join("、")}${m.pat ? `，${LV[m.lv]}` : ""}${m.side ? "，左右都做" : ""}</p><ol class="cues">${m.steps.map((s, i) => `<li><button type="button" data-s="${i}">${esc(s)}</button></li>`).join("")}</ol>${m.tip ? `<p class="care">${esc(m.tip)}</p>` : ""}<div class="row">${m.pat && plan() ? `<button type="button" class="btn" data-a="toplan:${id}">加到计划</button>` : ""}${m.cardio ? `<button type="button" class="btn" data-a="cardio:${id}">记一笔</button>` : ""}${m.v ? `<a class="btn" href="${m.v}" target="_blank" rel="noopener">看真人视频（英文）</a>` : ""}</div>${h ? `<p class="hand">上次 ${md(h.date)}：${h.sets.map((s) => (s.w ? showW(s.w) + "×" : "") + s.r).join("，")} ${holdU(id)}</p>` : ""}</div></div></section>
  ${m.bad ? `<section class="band"><div class="wrap"><h2>容易做错的地方</h2><div class="bad">${m.bad.map(([t, fix], i) => `<article><div class="pair"><figure class="no">${svg(mistake(id, i, true), "fig", "错误：" + t)}<figcaption><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>${esc(t)}</figcaption></figure><figure class="yes">${svg(mistake(id, i, false), "fig", "正确的样子")}<figcaption><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 6L20 5"/></svg>${esc(fix)}</figcaption></figure></div></article>`).join("")}</div></div></section>` : ""}
  <section class="wrap two"><div>${m.main.length ? `<h2>练到哪里</h2>${bodyMap(lvl, "主要练" + m.main.map((k) => MUS[k]).join("、"))}<p>${m.main.map((k) => MUS[k]).join("、")}${m.sub.length ? `，顺带${m.sub.map((k) => MUS[k]).join("、")}` : ""}</p>` : `<h2>做的时候</h2><p>${esc(m.feel)}</p>`}</div>
  <div>${m.main.length ? `<h2>该有的感觉</h2><p>${esc(m.feel)}</p>` : ""}<p class="care">刺痛、越做越疼、发麻，就停下来。</p>${m.easier || m.harder ? `<div class="grid two-up">${m.easier ? `<a class="mv" href="#m-${m.easier}">${thumb(m.easier)}<b>容易一点：${esc(name(m.easier))}</b></a>` : ""}${m.harder ? `<a class="mv" href="#m-${m.harder}">${thumb(m.harder)}<b>难一点：${esc(name(m.harder))}</b></a>` : ""}</div>` : ""}<details class="fold small"><summary>要领参考了哪里</summary><p>${m.src.map(esc).join("、")}</p></details></div></section>`;
}
export function afterDetail(id) {
  const el = $("#pl"); if (!el) return; const f = FIGS[id], sl = $("#ps"), pp = $("#pp"), pv = $("#pv");
  const cues = $$(".cues [data-s]"); let hold = -1;
  const lab = () => (pp.textContent = p.on ? "停住" : "动起来");
  const mark = (t) => { let k = 0; f.steps.forEach((s, i) => { if (t >= s[0]) k = i; }); cues.forEach((c, i) => c.classList.toggle("on", hold >= 0 ? i === hold : i === k)); };
  const p = player(el, id, { ontick: (q) => { sl.value = Math.round(q.t * 999); mark(q.t); } }); lab(); mark(p.t);
  pp.onclick = () => { hold = -1; p.play(!p.on); lab(); };
  sl.oninput = () => { hold = -1; p.goto(sl.value / 1000, null); lab(); mark(p.t); };
  pv.onclick = () => { p.speed = p.speed === 1 ? 0.45 : 1; pv.setAttribute("aria-pressed", p.speed !== 1); pv.classList.toggle("on", p.speed !== 1); };
  cues.forEach((c, i) => (c.onclick = () => { hold = i; p.goto(f.steps[i][0], f.steps[i][1]); lab(); mark(p.t); }));
}
act.toplan = (id) => { const p = JSON.parse(JSON.stringify(plan())); sheet("加到哪一次", `<div class="days">${p.days.map((d) => `<button type="button" class="btn" data-k="${d.id}" ${d.items.some((x) => x.id === id) ? "disabled" : ""}>${esc(d.name)}${d.items.some((x) => x.id === id) ? "（已经有了）" : ""}</button>`).join("")}</div>`, (b) => (b.onclick = (e) => { const t = e.target.closest("[data-k]"); if (!t || t.disabled) return; const d = p.days.find((x) => x.id === t.dataset.k); d.items.push(dose(BY[id], prof())); closeSheet(); change("plan", p, `加到了${d.name}`); })); };
