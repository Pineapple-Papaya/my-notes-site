// 小工具：转义、日期、按钮外壳、提示条、弹出纸片、会动的图
import { FIGS, frame } from "./figs.js";
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, "0");
export const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const md = (s) => { const d = parse(s); return `${d.getMonth() + 1}月${d.getDate()}日`; };
export const monday = (s) => { const d = parse(s); return addDays(s, -((d.getDay() + 6) % 7)); };
export const mmss = (s) => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
export const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

let box;
export function toast(msg, act, fn, ms = 7000) {
  box ??= $("#toast"); clearTimeout(toast.t);
  box.innerHTML = `<span></span>${act ? `<button type="button">${esc(act)}</button>` : ""}`;
  box.firstChild.textContent = msg; box.hidden = false;
  if (act) box.lastChild.onclick = () => { box.hidden = true; fn(); };
  toast.t = setTimeout(() => (box.hidden = true), ms);
}
let dlg, back;
export function sheet(title, html, on) {
  dlg ??= $("#sheet"); back = document.activeElement;
  dlg.innerHTML = `<div class="sheet-in"><div class="sheet-h"><h2></h2><button type="button" class="btn small" data-close>关上</button></div><div class="sheet-b">${html}</div></div>`;
  $("h2", dlg).textContent = title; dlg.hidden = false; document.body.classList.add("locked");
  dlg.onclick = (e) => { if (e.target === dlg || e.target.closest("[data-close]")) closeSheet(); };
  dlg.onkeydown = (e) => { if (e.key === "Escape") closeSheet(); if (e.key === "Tab") { const f = $$("button,input,select,a[href],summary,textarea", dlg).filter((x) => !x.disabled); if (!f.length) return; const a = f[0], b = f.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } } };
  on?.($(".sheet-b", dlg)); $("[data-close]", dlg).focus();
  return $(".sheet-b", dlg);
}
export function closeSheet() { if (!dlg || dlg.hidden) return; dlg.hidden = true; dlg.innerHTML = ""; document.body.classList.remove("locked"); back?.isConnected && back.focus?.(); }
export const ask = (title, text, yes, fn) => sheet(title, `<p>${esc(text)}</p><div class="row"><button type="button" class="btn main" data-yes>${esc(yes)}</button><button type="button" class="btn" data-close>先不</button></div>`, (b) => { $("[data-yes]", b).onclick = () => { closeSheet(); fn(); }; });

export const svg = (f, cls = "fig", label = "") => `<svg class="${cls}" viewBox="${f.vb.join(" ")}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'} focusable="false">${f.svg}</svg>`;

// 会动的图：一页里只有看得见的在动
const live = new Set(); let raf = 0;
const io = typeof IntersectionObserver === "function" ? new IntersectionObserver((es) => { for (const e of es) { const p = e.target._p; if (p) p.seen = e.isIntersecting; } kick(); }) : null;
function tick(now) {
  raf = 0; let any = false;
  for (const p of live) {
    if (!p.el.isConnected) { live.delete(p); io?.unobserve(p.el); continue; }
    if (!p.on || !p.seen) { p.last = 0; continue; }
    any = true;
    if (p.last) { p.t += ((now - p.last) / 1000 / p.dur) * p.speed; if (p.t >= 1) { p.t %= 1; p.loop?.(p); } }
    p.last = now; if (now - (p.shown || 0) > 28) { p.shown = now; p.draw(); }
  }
  if (any) raf = requestAnimationFrame(tick);
}
const kick = () => { if (!raf && live.size && typeof requestAnimationFrame === "function") raf = requestAnimationFrame(tick); };
export function player(el, id, o = {}) {
  const p = { el, t: o.t ?? 0, on: o.play ?? !still(), speed: o.speed ?? 1, seen: true, last: 0, ring: null, arrows: o.arrows ?? true, loop: o.loop };
  p.set = (nid) => { p.id = nid; const f = FIGS[nid]; p.dur = f.dur; el.setAttribute("viewBox", f.vb.join(" ")); p.draw(); };
  p.draw = () => { el.innerHTML = frame(p.id, p.t, { arrows: p.arrows && !p.ring, circle: p.ring }).svg; o.ontick?.(p); };
  p.play = (v) => { p.on = v; p.last = 0; if (v) p.ring = null; p.draw(); kick(); };
  p.goto = (t, ring) => { p.on = false; p.t = t; p.ring = ring; p.draw(); o.onstop?.(p); };
  el._p = p; live.add(p); io?.observe(el); p.set(id); kick(); return p;
}
// 小步进器
export const stepper = (k, v, o = {}) => `<div class="stp"><button type="button" data-step="-1" aria-label="减少${esc(o.name || "")}">−</button><input id="${k}" data-k="${k}"${o.by ? ` data-by="${o.by}"` : ""} inputmode="decimal" value="${v ?? ""}" placeholder="${o.ph ?? ""}" aria-label="${esc(o.name || "")}"><button type="button" data-step="1" aria-label="增加${esc(o.name || "")}">＋</button></div>`;
let ac;
export function beep(n = 2) { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); for (let i = 0; i < n; i++) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.28; o.frequency.value = i === n - 1 ? 880 : 660; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.24); } } catch {} }
export const wake = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); } catch {} };

// 手绘曲线：一条线，指着看数，旁边有表
export function chart(el, pts, o = {}) {
  const draw = () => {
    const W = Math.max(280, el.clientWidth || 340), H = 190, L = 44, R = 18, T = 22, B = 30;
    if (!pts.length) { el.innerHTML = ""; return; }
    const ys = pts.map((p) => p.y), lo0 = Math.min(...ys), hi0 = Math.max(...ys), padY = Math.max((hi0 - lo0) * 0.25, hi0 * 0.05, 1), lo = o.zero ? 0 : Math.max(0, lo0 - padY), hi = hi0 + padY;
    const t0 = pts[0].x, t1 = pts.at(-1).x, X = (x) => (t1 === t0 ? (L + W - R) / 2 : L + ((x - t0) / (t1 - t0)) * (W - L - R)), Y = (y) => T + (1 - (y - lo) / (hi - lo)) * (H - T - B);
    const sp = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((k) => (hi - lo) / k <= 4) || (hi - lo) / 3, tick = []; for (let v = Math.ceil(lo / sp) * sp; v <= hi; v += sp) tick.push(Math.round(v * 10) / 10);
    const P = pts.map((p) => [X(p.x), Y(p.y)]);
    let d = `M${P[0].map((n) => n.toFixed(1)).join(" ")}`;
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], k = ((i * 7) % 5) - 2; d += `Q${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2 + k * 0.7).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; }
    const step = Math.max(1, Math.ceil(pts.length / Math.floor((W - L - R) / 74)));
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(o.label)}，最近 ${o.fmt(pts.at(-1).y)}">${tick.map((v) => `<path class="grid" d="M${L} ${Y(v).toFixed(1)}H${W - R}"/><text x="${L - 8}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join("")}${pts.map((p, i) => ((pts.length - 1 - i) % step === 0 ? `<text x="${X(p.x).toFixed(1)}" y="${H - 8}" text-anchor="${i === 0 && pts.length > 1 ? "start" : i === pts.length - 1 && pts.length > 1 ? "end" : "middle"}">${esc(p.lab)}</text>` : "")).join("")}<path class="cv" d="${d}"/>${P.map((p) => `<circle class="dot" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5"/>`).join("")}<path class="cross" d=""/></svg><div class="tip" hidden></div>`;
    const s = $("svg", el), tip = $(".tip", el), cr = $(".cross", el);
    const show = (i) => { const p = P[i]; cr.setAttribute("d", `M${p[0]} ${T}V${H - B}`); tip.hidden = false; tip.textContent = ""; const b = document.createElement("b"); b.textContent = o.fmt(pts[i].y); tip.append(b, " " + pts[i].lab); tip.style.left = Math.min(W - 120, Math.max(0, p[0] - 50)) + "px"; tip.style.top = Math.max(0, p[1] - 46) + "px"; };
    s.onpointermove = (e) => { const r = s.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W; let b = 0; P.forEach((p, i) => { if (Math.abs(p[0] - x) < Math.abs(P[b][0] - x)) b = i; }); show(b); };
    s.onpointerdown = s.onpointermove; s.onpointerleave = () => { tip.hidden = true; cr.setAttribute("d", ""); };
  };
  draw(); if (typeof ResizeObserver === "function") { let w = el.clientWidth; const ro = new ResizeObserver(() => { if (!el.isConnected) return ro.disconnect(); if (Math.abs(el.clientWidth - w) > 4) { w = el.clientWidth; draw(); } }); ro.observe(el); }
}
