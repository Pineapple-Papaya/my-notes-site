// 开机、换页、点击
import { ui, act, render, setRender, store, esc, plan, draft, go, today } from "./core.js";
import { $, $$, toast, closeSheet } from "./ui.js";
import { navArt } from "./art.js";
import * as home from "./home.js"; import * as start from "./start.js"; import * as planv from "./planv.js"; import * as movesv from "./movesv.js"; import * as food from "./food.js"; import * as log from "./log.js"; import * as learn from "./learn.js"; import * as ses from "./session.js";
import { BY } from "./moves.js";
const NAV = [["today", "今天"], ["plan", "计划"], ["moves", "动作"], ["food", "饮食"], ["log", "记录"], ["learn", "图解"]];
const app = $("#app"), nav = $("#nav");
nav.innerHTML = NAV.map(([k, t]) => `<a href="#${k}" data-n="${k}">${navArt(k)}<span>${t}</span></a>`).join("");
const route = () => { const h = location.hash.slice(1); if (/^m-/.test(h) && BY[h.slice(2)]) return ["m", h.slice(2)]; if (/^l-/.test(h) && learn.TOPICS.some((t) => t[0] === h.slice(2))) return ["l", h.slice(2)]; return [["plan", "moves", "food", "log", "learn", "start", "train", "done"].includes(h) ? h : "today", ""]; };
const VIEWS = { today: [home.view, home.after], start: [start.view], plan: [planv.view], moves: [movesv.list, movesv.afterList], m: [movesv.detail, movesv.afterDetail], food: [food.view, food.after], log: [log.view, log.after], learn: [learn.list], l: [learn.detail, learn.after], train: [ses.view, ses.after], done: [() => ses.doneView() || home.view(), () => (ui.sum ? ses.afterDone() : home.after())] };
let last = "", day = today();
function draw() {
  const [k, a] = route(), v = VIEWS[k], key = k + a, y = scrollY, keep = key === last;
  // 滑动窗口里滑到哪儿，重画后还在哪儿
  const pos = keep ? $$("#app .scroll, #app .tabs, #app .strip").map((e) => [e.scrollTop, e.scrollLeft]) : [];
  const f = document.activeElement?.id;
  try { app.innerHTML = v[0](a); v[1]?.(a); } catch (e) { console.error(e); app.innerHTML = `<section class="wrap empty"><h1>这一页没画出来</h1><p>你的记录没有动。换一页，或者刷新一下。</p></section>`; }
  const sec = { m: "moves", l: "learn", train: "today", done: "today", start: "plan" }[k] || k;
  $$("a", nav).forEach((x) => (x.dataset.n === sec ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current")));
  if (keep) { $$("#app .scroll, #app .tabs, #app .strip").forEach((e, i) => { if (pos[i]) { e.scrollTop = pos[i][0]; e.scrollLeft = pos[i][1]; } }); scrollTo(0, y); if (f) document.getElementById(f)?.focus({ preventScroll: true }); } else { scrollTo(0, 0); if (last) app.focus({ preventScroll: true }); }
  last = key; ses.restBar(); saveLine();
}
setRender(draw);
function saveLine() { const s = store.status.s, el = $("#save"); const show = (["offline", "local", "error"].includes(s) && !(s === "local" && store.alone && !store.status.nolocal)) || (s === "saving" && location.hash === "#train"); el.hidden = !show; el.textContent = !show ? "" : store.alone ? "这个浏览器不让存东西，关掉网页记录就没了" : store.statusText(); const p = $("#savest"); if (p) p.textContent = store.statusText(); }
act.nav = (h) => go(h);
document.addEventListener("click", (e) => {
  const st = e.target.closest("[data-step]");
  if (st) { const i = st.parentElement.querySelector("input"), k = i.dataset.k, s = +i.dataset.by || ses.stepFor(k) || { "d-rest": 15, "c-min": 5, "a-min": 5, "p-g": 10, "w-kg": 0.1 }[k] || 1, v = parseFloat(i.value) || 0; i.value = Math.round(Math.max(0, v + s * +st.dataset.step) * 10) / 10; ses.field(k, i.value); i.dispatchEvent(new Event("stepped", { bubbles: true })); return; }
  const t = e.target.closest("[data-a]"); if (!t || t.disabled) return;
  const [n, ...a] = t.dataset.a.split(":"); if (!act[n]) return; e.preventDefault(); act[n](...a);
});
document.addEventListener("input", (e) => { const k = e.target.dataset?.k; if (k) ses.field(k, e.target.value); });
addEventListener("hashchange", () => { closeSheet(); draw(); });
addEventListener("visibilitychange", () => { if (document.hidden) return ses.save(1); if (day !== today()) { day = today(); draw(); } });
addEventListener("pagehide", () => ses.save(1));
store.onChange((kind, p) => {
  if (kind === "status") { if (last === "today" && !plan()) draw(); return saveLine(); }
  if (kind === "conflict") { const v = store.takeConflict(p); if (p === "plan") toast("找到你以前的计划，先用以前的", "用刚才新排的", () => { store.put("plan", v); draw(); }, 12000); return; }
  if (kind === "remote" || kind === "synced") { const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName) && a.type !== "range" || !$("#sheet").hidden) return; if (kind === "synced" && last !== "today") return; draw(); }
});
function begin(d) { if (d?.open) Object.assign(ui.open, d.open); if (d?.q) ui.q = d.q; if (d?.edit) ui.edit = d.edit; store.boot(); draw(); document.body.classList.add("ready"); }
// 深浅色：只有放在笔记网站上才有这个按钮，和笔记共用一个开关
const th = $("#theme"); if (th) { const root = document.documentElement, put = () => th.setAttribute("aria-label", root.dataset.theme === "dark" ? "换成浅色" : "换成深色"); put(); th.onclick = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("theme", root.dataset.theme); } catch {} put(); }; }
const hot = globalThis.claude?.hot; hot?.snapshot?.(() => ({ open: ui.open, q: ui.q, edit: ui.edit }));
hot?.ready ? hot.ready(begin) : begin(hot?.data ?? {});
