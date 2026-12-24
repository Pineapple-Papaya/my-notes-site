// 练的过程：一组一组记，歇的时候计时；也用来补记和修改以前的记录
import { PART } from "./moves.js";
import { ui, act, render, prof, plan, draft, hist, unit, showW, go, thumb, name, target, holdU, doseText, esc, store, BY, today, nextDay } from "./core.js";
import { $, $$, toast, sheet, closeSheet, ask, player, stepper, beep, wake, mmss, md } from "./ui.js";
import { suggest, canLoad, weightHint, stepOf, toU, fromU, nice, swaps, dose } from "./sessionlib.js";

export const cur = () => ui.edit || draft();
const live = () => !ui.edit && cur()?.mode === "live";
let saveT = 0;
export function save(now) { const d = cur(); if (!d || ui.edit) return; clearTimeout(saveT); if (now) return store.put("draft", d); store.hold("draft"); saveT = setTimeout(() => draft() && store.put("draft", draft()), 800); }
const clone = (x) => JSON.parse(JSON.stringify(x));
export function makeItem(it) {
  const s = target(it);
  return { id: it.id, lo: it.lo, hi: it.hi, rest: it.rest, why: s.why, harder: s.harder || null, sets: Array.from({ length: it.sets }, () => ({ w: s.w, r: s.r, left: null, done: false })), note: "" };
}
export function start(day, date) {
  const go2 = () => {
    const d = { mode: date && date !== today() ? "past" : "live", date: date || today(), at: Date.now(), dayId: day?.id || null, name: day?.name || "自己选着练", warm: false, open: 0, items: (day?.items || []).map((i) => makeItem(i)) };
    ui.sum = null; store.put("draft", d); go("train");
  };
  if (draft()) ask("还有一次没练完", `${draft().name}，${md(draft().date)}开始的。`, "丢掉它，开始新的", go2); else go2();
}
act.start = (id, date) => { wake(); start(plan()?.days.find((d) => d.id === id), date); };
act.free = () => { wake(); start(null); };
act.resume = () => { wake(); go("train"); };

const rowHtml = (it, i, j) => {
  const s = it.sets[j], load = canLoad(it.id, prof()) || s.w > 0, u = holdU(it.id);
  return `<div class="set ${s.done ? "done" : ""}" data-i="${i}" data-j="${j}"><span class="no">${j + 1}</span>
  ${load ? `<div class="f"><span>${unit()}</span>${stepper(`w-${i}-${j}`, s.w == null ? "" : nice(toU(s.w, unit())), { name: "重量", ph: "重量" })}</div>` : ""}
  <div class="f"><span>${u}</span>${stepper(`r-${i}-${j}`, s.r, { name: u === "秒" ? "秒数" : "次数" })}</div>
  <button type="button" class="tick" data-a="tick:${i}:${j}" aria-pressed="${s.done}" aria-label="第 ${j + 1} 组${s.done ? "已做完，再点一下取消" : "做完了"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 6L20 5"/></svg></button>
  ${!live() && s.done && !BY[it.id].hold ? `<div class="left"><span>还能再做</span>${[0, 1, 2, 3].map((n) => `<button type="button" class="chip ${s.left === n ? "on" : ""}" data-a="left:${i}:${j}:${n}">${n === 3 ? "3 次以上" : n + " 次"}</button>`).join("")}</div>` : ""}</div>`;
};
function exHtml(d, it, i) {
  const m = BY[it.id], n = it.sets.filter((s) => s.done).length, open = d.open === i;
  if (!m) return "";
  if (!open) return `<li class="ex ${n >= it.sets.length ? "all" : ""}"><button type="button" class="ex-h" data-a="exopen:${i}">${thumb(it.id)}<b>${esc(m.name)}</b><span>${n >= it.sets.length ? "做完了" : n ? `${n} / ${it.sets.length} 组` : `${it.sets.length} 组${it.sets[0]?.w > 0 ? `，${showW(it.sets[0].w)}` : ""}`}</span></button></li>`;
  return `<li class="ex open" id="ex-${i}"><div class="ex-top"><button type="button" class="figbtn" data-a="cue:${it.id}" aria-label="看${esc(m.name)}怎么做"><svg class="fig" id="pl" aria-hidden="true"></svg></button><div><h3>${esc(m.name)}</h3><p class="hand">${esc(it.why)}</p>${canLoad(it.id, prof()) ? `<p class="soft">${weightHint(it.id, prof())}</p>` : ""}${m.tip ? `<p class="care">${esc(m.tip)}</p>` : ""}${it.harder ? `<button type="button" class="btn small" data-a="swapto:${i}:${it.harder}">换成${esc(name(it.harder))}</button>` : ""}</div></div>
  <div class="sets">${it.sets.map((_, j) => rowHtml(it, i, j)).join("")}</div>
  ${m.hold && live() ? `<button type="button" class="btn" data-a="hold:${i}">开始数秒</button>` : ""}
  <div class="row tools"><button type="button" class="btn small" data-a="addset:${i}">加一组</button>${it.sets.length > 1 ? `<button type="button" class="btn small" data-a="cutset:${i}">减一组</button>` : ""}<button type="button" class="btn small" data-a="swapx:${i}">换动作</button><button type="button" class="btn small" data-a="delx:${i}">今天不做</button><button type="button" class="btn small" data-a="note:${i}">${it.note ? "改备注" : "备注"}</button></div>${it.note ? `<p class="hand">${esc(it.note)}</p>` : ""}</li>`;
}
export function view() {
  const d = cur();
  if (!d) return `<section class="wrap empty"><h1>现在没有在练的</h1><button type="button" class="btn main" data-a="nav:today">回到今天</button></section>`;
  const done = d.items.reduce((a, x) => a + x.sets.filter((s) => s.done).length, 0), all = d.items.reduce((a, x) => a + x.sets.length, 0);
  return `<section class="wrap train"><div class="t-head"><div><h1>${esc(d.name)}</h1><p class="soft" id="t-sub">${ui.edit ? `改 ${md(d.date)} 的记录` : d.mode === "past" ? `补记 ${md(d.date)}` : `做完 ${done} 组，共 ${all} 组`}</p></div><button type="button" class="btn main" data-a="finish">${ui.edit ? "保存修改" : "练完了"}</button></div>
  ${d.mode === "past" || ui.edit ? `<label class="f date">日期 <input type="date" id="t-date" value="${d.date}" max="${today()}"></label>` : ""}
  ${live() && !d.warm && !done ? `<div class="card warm"><svg class="fig" id="pw" aria-hidden="true"></svg><div><h3>先热身 5 分钟</h3><p>从轻松的动作开始，让身体热起来。</p><div class="row"><button type="button" class="btn main" data-a="warmgo">跟着做</button><button type="button" class="btn" data-a="warmskip">跳过</button></div></div></div>` : ""}
  <ol class="exs">${d.items.map((it, i) => exHtml(d, it, i)).join("")}</ol>
  <div class="row"><button type="button" class="btn" data-a="addx">加一个动作</button>${ui.edit ? `<button type="button" class="btn" data-a="editcancel">不改了</button>` : `<button type="button" class="btn" data-a="nav:today">先放着</button><button type="button" class="btn quiet" data-a="drop">丢掉这次</button>`}</div></section>`;
}
export function after() {
  const d = cur(); if (!d) return;
  const p = $("#pl"); if (p && d.items[d.open]) player(p, d.items[d.open].id, { arrows: true });
  const w = $("#pw"); if (w) player(w, "arm-circles");
  const dt = $("#t-date"); if (dt) dt.onchange = () => { if (dt.value && dt.value <= today()) { d.date = dt.value; save(1); } };
  restBar();
}
// 数字格子：边打边存，不重画
export function field(k, v) {
  const m = /^([wr])-(\d+)-(\d+)$/.exec(k); if (!m) return false;
  const d = cur(), it = d.items[+m[2]], s = it?.sets[+m[3]]; if (!s) return true;
  const n = v === "" ? null : parseFloat(String(v).replace(",", "."));
  if (n != null && !(n >= 0 && n < 2000)) return true;
  if (m[1] === "w") s.w = n == null ? null : fromU(n, unit()); else s.r = n == null ? 0 : Math.round(n);
  // 后面还没做的几组跟着一起变
  it.sets.forEach((x, j) => { if (j > +m[3] && !x.done) { if (m[1] === "w") x.w = s.w; else x.r = s.r; const el = document.getElementById(`${m[1]}-${m[2]}-${j}`); if (el) el.value = m[1] === "w" ? (s.w == null ? "" : nice(toU(s.w, unit()))) : s.r; } });
  save(); return true;
}
export const stepFor = (k) => { const m = /^([wr])-(\d+)-/.exec(k); if (!m) return null; const it = cur().items[+m[2]]; return m[1] === "w" ? stepOf(BY[it.id], prof(), unit()) : BY[it.id].hold ? 5 : 1; };

act.exopen = (i) => { const d = cur(); d.open = +i; save(); render(); document.getElementById("ex-" + i)?.scrollIntoView({ block: "nearest" }); };
act.tick = (i, j) => {
  const d = cur(), it = d.items[+i], s = it.sets[+j]; wake();
  s.done = !s.done; if (!s.done) { s.left = null; d.rest = null; save(1); return render(); }
  if (live()) {
    const last = it.sets.every((x) => x.done), any = d.items.some((x) => x.sets.some((q) => !q.done));
    d.rest = { until: Date.now() + it.rest * 1000, total: it.rest, i: +i, j: +j };
    if (!any) d.rest.until = Date.now();
    if (last) { const n = d.items.findIndex((x, k) => k > +i && x.sets.some((q) => !q.done)); d.open = n >= 0 ? n : d.items.findIndex((x) => x.sets.some((q) => !q.done)); if (d.open < 0) d.open = +i; }
  } else if (it.sets.every((x) => x.done) && d.items[+i + 1] && BY[it.id].hold) d.open = +i + 1;
  save(1); render();
};
act.left = (i, j, n) => { const d = cur(); const s = d.items[+i].sets[+j]; s.left = s.left === +n ? null : +n; save(1); if (live()) { d.rest && (d.rest.asked = true); restBar(1); } else render(); };
act.addset = (i) => { const it = cur().items[+i], l = it.sets.at(-1) || { w: null, r: it.lo }; it.sets.push({ w: l.w, r: l.r, left: null, done: false }); save(1); render(); };
act.cutset = (i) => { const d = cur(), it = d.items[+i], old = it.sets.pop(); save(1); render(); toast("去掉了最后一组", "撤回", () => { it.sets.push(old); save(1); render(); }); };
act.delx = (i) => { const d = cur(), [x] = d.items.splice(+i, 1), o = d.open; d.open = Math.min(d.open, d.items.length - 1); d.rest = null; save(1); render(); toast(`今天不做${name(x.id)}`, "撤回", () => { d.items.splice(+i, 0, x); d.open = o; save(1); render(); }); };
const replace = (i, id) => { const d = cur(), old = d.items[+i]; d.items[+i] = makeItem({ ...dose(BY[id], prof() || { exp: 0, goal: "health", eq: [] }), sets: old.sets.length || 2 }); d.items[+i].rest = old.rest; save(1); closeSheet(); render(); toast(`换成了${name(id)}`, "撤回", () => { d.items[+i] = old; save(1); render(); }); };
act.swapto = replace;
act.swapx = (i) => { const d = cur(), id = d.items[+i].id, c = swaps(id, prof() || { eq: ["db", "band", "bar", "bb", "gym"] }, d.items.map((x) => x.id)); pickSheet("换成哪个", c, (x) => replace(i, x)); };
const pgrid = (ids) => `<div class="grid pick">${ids.map((x) => `<button type="button" class="mv" data-id="${x}">${thumb(x)}<b>${esc(name(x))}</b></button>`).join("")}</div>`;
// 太多时按部位收起来
export function pickSheet(title, ids, fn) { sheet(title, ids.length ? (ids.length > 20 ? Object.entries(PART).map(([k, t]) => [t, ids.filter((x) => BY[x].part === k)]).filter(([, a]) => a.length).map(([t, a]) => `<details class="fold"><summary><span>${t}</span><span class="soft">${a.length} 个</span></summary>${pgrid(a)}</details>`).join("") : pgrid(ids)) : `<p>按你现有的器械，没有别的可换了。</p>`, (b) => (b.onclick = (e) => { const t = e.target.closest("[data-id]"); if (t) fn(t.dataset.id); })); }
act.addx = () => { const d = cur(), has = new Set(d.items.map((x) => x.id)); pickSheet("加哪个动作", Object.values(BY).filter((m) => m.pat && !has.has(m.id)).map((m) => m.id), (id) => { d.items.push(makeItem(dose(BY[id], prof() || { exp: 0, goal: "health", eq: [] }))); d.open = d.items.length - 1; save(1); closeSheet(); render(); }); };
act.note = (i) => { const it = cur().items[+i]; sheet("备注", `<textarea id="nt" rows="3" maxlength="300" aria-label="备注"></textarea><div class="row"><button type="button" class="btn main" id="nts">记下</button></div>`, (b) => { const t = $("#nt", b); t.value = it.note || ""; $("#nts", b).onclick = () => { it.note = t.value.trim(); save(1); closeSheet(); render(); }; t.focus(); }); };
act.cue = (id) => sheet(name(id), `<svg class="fig big" id="cu"></svg><ol class="cues">${BY[id].steps.map((s, i) => `<li><button type="button" data-s="${i}">${esc(s)}</button></li>`).join("")}</ol>`, (b) => { const p = player($("#cu", b), id); b.onclick = (e) => { const t = e.target.closest("[data-s]"); if (!t) return; const s = p_steps(id)[+t.dataset.s]; p.goto(s[0], s[1]); $$("[data-s]", b).forEach((x) => x.classList.toggle("on", x === t)); }; });
import { FIGS } from "./figs.js"; const p_steps = (id) => FIGS[id].steps;
act.drop = () => ask("丢掉这次？", "这次记下的组数会一起丢掉。", "丢掉", () => { const old = clone(draft()); store.del("draft"); go("today"); toast("丢掉了", "撤回", () => { store.put("draft", old); go("train"); }); });
act.editcancel = () => { ui.edit = null; go("log"); };

// ---------- 歇的计时 ----------
let bar, iv = 0, holdOn = null;
export function restBar(force) {
  bar ??= $("#rest"); const d = ui.edit ? null : draft(), r = d?.rest;
  if (holdOn) return;
  if (!r || location.hash !== "#train" || !live()) { bar.hidden = true; clearInterval(iv); iv = 0; return; }
  const it = d.items[r.i], s = it?.sets[r.j]; if (!s) { d.rest = null; bar.hidden = true; return; }
  const ho = BY[it.id].hold;
  bar.hidden = false;
  bar.innerHTML = `<div class="rest-in"><div class="clock"><b id="rt">0:00</b><div class="track"><i id="rp"></i></div></div>${ho || r.asked ? "" : `<div class="left"><span>刚才那组还能再做</span>${[0, 1, 2, 3].map((n) => `<button type="button" class="chip" data-a="left:${r.i}:${r.j}:${n}">${n === 3 ? "3 次以上" : n + " 次"}</button>`).join("")}</div>`}<div class="row"><button type="button" class="btn small" data-a="more">多歇 30 秒</button><button type="button" class="btn small" data-a="skiprest">不歇了</button></div></div>`;
  const t = () => { const d2 = draft(); if (!d2?.rest || bar.hidden) { clearInterval(iv); iv = 0; return; } const l = Math.max(0, (d2.rest.until - Date.now()) / 1000); $("#rt").textContent = l > 0 ? mmss(Math.ceil(l)) : "可以开始下一组了"; $("#rp").style.width = `${Math.min(100, (1 - l / d2.rest.total) * 100)}%`; if (l <= 0 && !d2.rest.rang) { d2.rest.rang = true; if (prof()?.sound !== false && Date.now() - d2.rest.until < 5000) beep(2); save(); } };
  t(); clearInterval(iv); iv = setInterval(t, 250);
}
act.more = () => { const r = draft().rest; r.until = Math.max(Date.now(), r.until) + 30000; r.total += 30; r.rang = false; save(1); restBar(); };
act.skiprest = () => { draft().rest = null; save(1); restBar(); };
act.hold = (i) => {
  const d = cur(), it = d.items[+i], j = it.sets.findIndex((s) => !s.done); if (j < 0) return toast("这几组都做完了");
  wake(); d.rest = null; const goal = it.sets[j].r || it.lo, t0 = Date.now() + 3000; bar ??= $("#rest"); bar.hidden = false;
  bar.innerHTML = `<div class="rest-in"><div class="clock"><b id="rt">准备</b><div class="track"><i id="rp"></i></div></div><div class="row"><button type="button" class="btn main" id="hs">停，就记到这里</button></div></div>`;
  clearInterval(iv); let rang = false;
  holdOn = setInterval(() => { const s = (Date.now() - t0) / 1000; if (!$("#rt")) return; $("#rt").textContent = s < 0 ? `准备 ${Math.ceil(-s)}` : `${Math.floor(s)} 秒`; $("#rp").style.width = `${Math.min(100, Math.max(0, (s / goal) * 100))}%`; if (s >= goal && !rang) { rang = true; if (prof()?.sound !== false) beep(2); } }, 200);
  $("#hs").onclick = () => { const s = Math.max(0, Math.round((Date.now() - t0) / 1000)); clearInterval(holdOn); holdOn = null; if (!s) { bar.hidden = true; return; } it.sets[j].r = s; act.tick(i, j); };
};

// ---------- 热身跟做 ----------
export const WARM = ["walk", "arm-circles", "cat-cow", "leg-swing", "glute-bridge"];
export function follow(ids, secs, title, end) {
  let k = 0, t0 = Date.now(), pl, pause = 0;
  const b = sheet(title, `<svg class="fig big" id="fw"></svg><h3 id="fn"></h3><p id="fc"></p><div class="clock"><b id="ft"></b><div class="track"><i id="fp"></i></div></div><div class="row"><button type="button" class="btn" id="fb">上一个</button><button type="button" class="btn main" id="fx">下一个</button><button type="button" class="btn" id="fz">停一下</button></div>`);
  pl = player($("#fw", b), ids[0]);
  const put = () => { const m = BY[ids[k]]; pl.set(ids[k]); pl.play(true); $("#fn", b).textContent = m.name; $("#fc", b).textContent = m.steps.join("。") + "。"; t0 = Date.now(); };
  const nx = (d) => { if (k + d >= ids.length) { clearInterval(iv2); closeSheet(); return end?.(); } k = Math.max(0, k + d); put(); };
  put();
  const iv2 = setInterval(() => { if (!$("#ft", b)?.isConnected) return clearInterval(iv2); if (pause) return; const s = (Date.now() - t0) / 1000; $("#ft", b).textContent = mmss(Math.max(0, Math.ceil(secs - s))); $("#fp", b).style.width = `${Math.min(100, (s / secs) * 100)}%`; if (s >= secs) { if (prof()?.sound !== false) beep(1); nx(1); } }, 250);
  $("#fx", b).onclick = () => nx(1); $("#fb", b).onclick = () => nx(-1);
  $("#fz", b).onclick = (e) => { if (!pause) { pause = Date.now(); pl.play(false); e.target.textContent = "接着做"; } else { t0 += Date.now() - pause; pause = 0; pl.play(true); e.target.textContent = "停一下"; } };
}
act.warmgo = () => { wake(); follow(WARM, 60, "热身", () => { cur().warm = true; save(1); render(); toast("热好了，开始第一个动作"); }); };
act.warmskip = () => { cur().warm = true; save(1); render(); };
act.warmup = () => { wake(); follow(WARM, 60, "五分钟热身", () => toast("热身做完了")); };
act.stretch = () => { wake(); follow(["hip-flexor", "hip-flexor", "hamstring-stretch", "hamstring-stretch", "door-stretch", "calf-stretch", "calf-stretch", "child-pose"], 30, "拉伸", () => toast("拉伸做完了")); };

// ---------- 结束 ----------
act.finish = () => {
  const d = cur(); clearTimeout(saveT);
  const items = d.items.map((x) => ({ id: x.id, lo: x.lo, hi: x.hi, n: x.sets.length, note: x.note || "", sets: x.sets.filter((s) => s.done).map(({ w, r, left }) => ({ w: w || 0, r, left })) })).filter((x) => x.sets.length);
  if (!items.length) { toast("还没有打勾的组。做完一组点一下右边的勾"); return; }
  if (ui.edit) {
    const old = clone(store.get("logs/items/" + d.lid)); store.put("logs/items/" + d.lid, { ...old, date: d.date, name: d.name, items }); ui.edit = null; go("log");
    return toast("改好了", "撤回", () => { store.put("logs/items/" + old.id, old); render(); });
  }
  const todo = d.items.reduce((a, x) => a + x.sets.filter((s) => !s.done).length, 0);
  const end = () => { const id = store.newId(), keep = clone(d), dur = d.mode === "live" ? Math.min(240, Math.max(1, Math.round((Date.now() - d.at) / 60000))) : null; store.put("logs/items/" + id, { id, kind: "lift", date: d.date, at: Date.now(), dur, name: d.name, dayId: d.dayId, items }); store.del("draft"); ui.sum = id; restBar(); go("done"); toast("记下了", "撤回", () => { store.del("logs/items/" + id); store.put("draft", keep); ui.sum = null; go("train"); }); };
  if (d.mode === "live" && todo) ask("就练到这里？", `还有 ${todo} 组没打勾，只记做完的。`, "就到这里", end); else end();
};
export function doneView() {
  const l = store.get("logs/items/" + ui.sum); if (!l) return null;
  const sets = l.items.reduce((a, x) => a + x.sets.length, 0);
  const better = l.items.map((x) => { const p = hist(x.id, l.id).filter((h) => h.date <= l.date)[0]; if (!p) return null; const w = Math.max(...x.sets.map((s) => s.w || 0)), pw = Math.max(...p.sets.map((s) => s.w || 0)), r = x.sets.reduce((a, s) => a + s.r, 0), pr = p.sets.reduce((a, s) => a + s.r, 0); if (w > pw) return `${name(x.id)}比上次重了 ${nice(toU(w - pw, unit()))} ${unit()}`; if (w === pw && r > pr) return `${name(x.id)}比上次多了 ${r - pr} ${holdU(x.id)}`; return null; }).filter(Boolean);
  const pr = prof();
  const nxt = l.items.map((x) => { const s = suggest({ id: x.id, sets: x.n || x.sets.length, lo: x.lo ?? 8, hi: x.hi ?? 12 }, hist(x.id), pr, unit()); return { id: x.id, s }; });
  return `<section class="wrap done"><div class="hero"><div><h1>练完了</h1><p class="big">${sets} 组${l.dur ? `，${l.dur} 分钟` : ""}</p>${better.length ? `<ul class="plain">${better.slice(0, 4).map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn main" data-a="stretch">做几个拉伸</button><button type="button" class="btn" data-a="nav:food">看今天吃够没有</button></div>${nextDay() ? `<p class="hand">下次练${esc(nextDay().name)}</p>` : ""}</div><svg class="fig" id="pd" aria-hidden="true"></svg></div>
  <details class="fold" open><summary>下次怎么练</summary><div class="scroll"><ul class="nx">${nxt.map(({ id, s }) => `<li>${thumb(id)}<div><b>${esc(name(id))}</b><p>${s.w ? showW(s.w) + "，" : ""}每组 ${s.r} ${holdU(id)}</p><p class="soft">${esc(s.why)}</p></div></li>`).join("")}</ul></div></details></section>`;
}
export const afterDone = () => { const e = $("#pd"); if (e) player(e, "child-pose"); };
export { doseText };
