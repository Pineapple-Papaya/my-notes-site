// 各题共用的小零件
import { draw, line, poly, rect, oval, curve, arrow, block, esc } from "./pen.js"
export const $ = (s, r = document) => r.querySelector(s)
export const $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild }
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x) }
export const pct = (x, d = 1) => `${(x * 100).toFixed(d)}%`

// 准确的图：按容器宽度画，宽度变了重画
export function chart(host, ctx, make) {
  let last = 0
  const go = () => { const w = Math.round(host.clientWidth); if (w > 20) { last = w; host.innerHTML = make(w) } }
  const ro = new ResizeObserver(() => { if (Math.round(host.clientWidth) !== last) go() })
  ro.observe(host)
  ctx.end(() => ro.disconnect())
  go()
  return go
}
export const plot = (w, hh, body, label = "") => `<svg class="plot" viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}" role="img" aria-label="${esc(label)}" focusable="false">${body}</svg>`
export const T = (x, y, s, c = "", a = "middle") => `<text class="${c}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}">${esc(s)}</text>`
export const L = (x1, y1, x2, y2, c = "") => `<path class="ln ${c}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`
export const D = (x, y, r, c = "") => `<circle class="pt ${c}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`
export const P = (pts, c = "", shut = false) => `<path class="ln ${c}" d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}${shut ? "Z" : ""}"/>`

// 算式
export const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`
export const root = (x) => `<span class="root"><span>${x}</span></span>`

// 三种话，三个记号
const TAGS = {
  data: ["量出来的", (p) => { p.ink(rect(2, 7, 20, 10) + line(7, 7, 7, 12) + line(12, 7, 12, 13) + line(17, 7, 17, 12)) }],
  math: ["推出来的", (p) => { p.ink(poly([4, 20], [6, 14], [17, 3], [21, 7], [10, 18], [4, 20])) }],
  open: ["还在争论", (p) => { p.ink(curve([7, 8], [8, 3], [13, 2], [17, 6], [15, 11], [12, 13], [12, 16])); p.ink(oval(12, 21, 0.9)) }],
}
export const tag = (k) => `<span class="tag ${k}">${draw(24, 24, TAGS[k][1])}${TAGS[k][0]}</span>`

// 五个章，形状都不一样
const STAMPS = {
  ok: ["站得住", (p) => { p.wash(block(16, 24, 128, 50), "a"); p.ink(rect(14, 22, 132, 54) + line(8, 84, 152, 84) + line(22, 76, 22, 84) + line(138, 76, 138, 84), "a bold") }],
  cond: ["要看条件", (p) => { p.wash("M80 10L156 50L80 90L4 50Z", "b"); p.ink(poly([80, 8], [157, 50], [80, 92], [3, 50], [80, 8]), "b bold") }],
  redo: ["说法被改写", (p) => { p.wash(block(8, 18, 144, 48), "b"); p.ink(poly([6, 16], [154, 16], [154, 68], [60, 68], [44, 88], [42, 68], [6, 68], [6, 16]), "b bold") }],
  gone: ["没重做出来", (p) => { p.ink(oval(80, 50, 76, 38), "soft bold dash") }],
  none: ["没有像样的证据", (p) => { p.ink(line(6, 24, 154, 20) + line(6, 80, 154, 76), "soft bold"); p.ink(line(6, 24, 6, 80) + line(154, 20, 154, 76), "soft dash") }],
}
export const stamp = (k) => draw(160, 100, (p) => { STAMPS[k][1](p); p.text(80, 58, STAMPS[k][0], (k === "none" ? "long " : "") + "seal m " + (k === "ok" ? "a" : k === "gone" || k === "none" ? "soft" : "b")) }, { cls: "stamp", label: "章：" + STAMPS[k][0] })

export const fold = (name, body, cls = "") => `<details class="fold ${cls}"><summary>${name}</summary><div class="window" tabindex="0">${body}</div></details>`
export const seg = (id, label, list, on) => `<div class="seg" role="group" aria-label="${label}"><b>${label}</b><span>${list.map((x, i) => `<button type="button" data-seg="${id}" data-i="${i}" aria-pressed="${i === on}">${x}</button>`).join("")}</span></div>`

const ICON = { play: (p) => { p.wash("M8 5L21 13L8 21Z", "a"); p.ink(poly([8, 4], [22, 13], [8, 22], [8, 4]), "a") }, pause: (p) => p.ink(line(9, 5, 9, 21) + line(17, 5, 17, 21), "a fat"), back: (p) => p.ink(arrow([23, 14], [5, 14]), "bold") }
export const icon = (k) => draw(26, 26, ICON[k])

// 能播放、暂停、拖动的动画。marks: [{t, cap}]，tick(t, q) 按时刻摆好每样东西
export function player(host, ctx, { dur, marks, svg, tick }) {
  host.innerHTML = `<div class="film">${svg}</div><p class="cap" aria-live="polite"></p><div class="deck"><button type="button" class="round" id="play" aria-label="播放">${icon("play")}</button><div class="rail"><input id="film-t" type="range" min="0" max="${dur}" step="0.1" value="0" aria-label="动画进度"><i>${marks.slice(1).map((m) => `<u style="left:${(m.t / dur) * 100}%"></u>`).join("")}</i></div></div>`
  const film = $(".film", host), cap = $(".cap", host), rail = $("#film-t", host), btn = $("#play", host), q = (s) => film.querySelector(s)
  let t = 0, on = false, prev = 0, id = 0, shown = -1
  const put = () => { const i = marks.findLastIndex((m) => t >= m.t); if (i !== shown) { shown = i; cap.textContent = marks[i].cap } rail.value = t; tick(t, q) }
  const set = (v) => { if (on === v) return; on = v; btn.innerHTML = icon(on ? "pause" : "play"); btn.setAttribute("aria-label", on ? "暂停" : "播放"); if (on) { if (t >= dur) t = 0; prev = 0; id = requestAnimationFrame(step) } else cancelAnimationFrame(id) }
  const step = (now) => { if (!on) return; if (prev) t = Math.min(dur, t + Math.min(400, now - prev) / 1000); prev = now; put(); if (t >= dur) set(false); else id = requestAnimationFrame(step) }
  const ends = marks.map((m, i) => marks[i + 1] ? marks[i + 1].t - 0.85 : dur) // 停在这一段的话还在画面上的时候
  btn.onclick = () => { if (calm()) { t = Math.min(dur, ends.find((e) => e > t + 0.05) ?? ends[0]); put() } else set(!on) } // 减少动态时一次走一个画面
  rail.oninput = () => { set(false); t = +rail.value; put() }
  ctx.end(() => set(false))
  if (calm()) { t = Math.min(dur, ends[0]); put() } else { put(); const w = setTimeout(() => set(true), 500); ctx.end(() => clearTimeout(w)) }
}

// 一步一步推。steps: [{f 式子, s 一句话, side 附加控件}]，paint(i) 重画图
export function derive(host, ctx, steps, { figure, paint, start = 0 }) {
  host.innerHTML = `<div class="two"><div class="fig" id="dfig"></div><ol class="lines">${steps.map((s, i) => `<li data-i="${i}"><button type="button" class="f" id="dl-${i}"><span>${s.f}</span></button><div class="s"><p>${s.s}</p>${s.side ?? ""}</div></li>`).join("")}</ol></div><button type="button" class="next-line" id="dnext">下一步</button>`
  let i = start
  const go = chart($("#dfig", host), ctx, (w) => figure(w, i))
  const show = (n, focus) => { i = n; $$(".lines li", host).forEach((li, k) => { li.className = k < i ? "past" : k === i ? "now" : "later"; $(".f", li).setAttribute("aria-expanded", k === i) }); $("#dnext", host).hidden = i === steps.length - 1; go(); paint?.(i); if (focus) $(`#dl-${i}`, host).focus({ preventScroll: true }) }
  $$(".lines .f", host).forEach((b) => (b.onclick = () => show(+b.closest("li").dataset.i)))
  $("#dnext", host).onclick = () => show(i + 1)
  show(i)
  return go
}

// 写完才给答案的一道题
export function exercise(host, { q, unit = "", ok, right, wrong }) {
  host.innerHTML = `<form class="card ask"><p><b>动笔算</b> ${q}</p><div class="row"><input id="calc" inputmode="decimal" autocomplete="off" aria-label="你的答案"><span>${unit}</span><button type="submit">对答案</button></div><p class="out" aria-live="polite"></p></form>`
  const f = $("form", host), out = $(".out", host)
  f.onsubmit = (e) => { e.preventDefault(); const v = parseFloat($("input", f).value.replace("，", ".")); if (Number.isNaN(v)) { out.textContent = "先写一个数。"; return } out.innerHTML = (ok(v) ? "对。" : "再看看。") + (ok(v) ? right : wrong) }
}

// 时刻表：让一样东西在 a 到 b 之间显出来，c 到 d 之间隐去
export const fade = (t, a, b = a + 0.6, c = 1e9, d = c + 0.6) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)))
export const put = (q, id, x, y, v = 1) => { const g = q("#" + id); g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.setAttribute("opacity", v.toFixed(3)) }
export const slide = (id, name, min, max, step, value, text) => `<label class="slide">${name} <output id="o-${id}">${text ?? value}</output><input id="s-${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`
export const drag = (host, id, on, show = (v) => v) => { const s = $("#s-" + id, host), o = $("#o-" + id, host); s.oninput = () => { o.textContent = show(+s.value); on(+s.value) } }
export const src = (list) => fold("来源", `<ul class="src">${list.map((x) => `<li>${x}</li>`).join("")}</ul>`)
export const when = (iso) => { const d = new Date(iso); return `${d.getMonth() + 1} 月 ${d.getDate()} 日 ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}` }
// 横着排的几行点，每行一个研究
export function rows(w, list, { min = 0, max = 1, ticks = [0, 0.25, 0.5, 0.75, 1], show = (v) => pct(v, 0), axis = "", label = "", gap = 56 } = {}) {
  const l = 16, r = w - 22, x = (v) => l + ((v - min) / (max - min)) * (r - l), H = 22 + list.length * gap + 44, base = H - 40
  return plot(w, H, L(l, base, r, base) + ticks.map((v) => L(x(v), base, x(v), base + 5) + T(x(v), base + 22, show(v), "soft")).join("") + (axis ? T(r, base - 8, axis, "soft", "end") : "") + list.map(({ name, v, lo, hi, c = "a", say }, i) => { const y = 38 + i * gap, right = x(hi ?? v) + 12, word = say ?? show(v), out = right + word.length * 15 > w; return T(l, y - 14, name, "hand", "start") + L(l, y + 8, r, y + 8, "off") + (lo != null ? L(x(lo), y + 8, x(hi), y + 8, c + " bold") : "") + D(x(v), y + 8, 6.5, c) + T(out ? x(lo ?? v) - 12 : right, y + 14, word, "hand " + c, out ? "end" : "start") }).join(""), label)
}
export const addRun = (S, save, run) => save((s) => { s.runs.push(run); if (s.runs.length > 60) s.runs.splice(0, s.runs.length - 60) })
// 图里的一个小人，头在 (x, y)，高 46
export const person = (x, y, c) => `<circle class="pt ${c}" cx="${x.toFixed(1)}" cy="${y}" r="8"/><path class="ln ${c} bold" d="M${x.toFixed(1)} ${y + 9}V${y + 24}M${(x - 9).toFixed(1)} ${y + 16}H${(x + 9).toFixed(1)}M${(x - 7).toFixed(1)} ${y + 38}L${x.toFixed(1)} ${y + 24}L${(x + 7).toFixed(1)} ${y + 38}"/>`
