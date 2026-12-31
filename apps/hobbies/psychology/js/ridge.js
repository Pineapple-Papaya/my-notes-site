// 指纹专家也会看错
import { at, pairs, heard, FP, FN, D as GAP, shift, both } from "./proof.js"
import { bayes, pdf, z } from "./kernel.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc, f as r1 } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct, person } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "ridge" && r.a?.length === 10 && r.seed)
const TALK = ["", "有人说：他已经认了。", "有人说：他那天不在这儿。"], pc = (v) => (v < 0.01 ? pct(v, 2) : v < 0.1 ? pct(v, 1) : pct(v, 0))
// 一枚编的指纹，画在 150 × 180 里。ring：给动过的记号画圈
let uid = 0
export function finger(r, { rot = 0, cut = null, rings = [], label = "" } = {}) {
  const id = `fg${uid++}`, run = (k, a, b) => { const n = Math.max(3, Math.round((b - a) * 26)), q = Array.from({ length: n + 1 }, (_, i) => at(r, k, a + ((b - a) * i) / n)); return "M" + q.map((v) => v.map(r1).join(" ")).join("L") }
  let d = ""
  for (let k = 0; k <= 9; k++) {
    const gaps = r.marks.filter((m) => m.k === k && m.kind === 0).map((m) => [m.t, m.t + 0.13]).sort((a, b) => a[0] - b[0]); let from = 0
    for (const [a, b] of gaps) { if (a > from + 0.03) d += run(k, from, a); from = Math.max(from, Math.min(1, b)) }
    if (from < 0.97) d += run(k, from, 1)
  }
  r.marks.filter((m) => m.kind === 1).forEach((m) => { const e = Math.min(1, m.t + 0.24), up = (t) => { const a = at(r, m.k, t), b = at(r, m.k - 1, t); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; const g = (t) => { const u = Math.min(1, (t - m.t) / 0.09), a = at(r, m.k, t), b = up(t); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] }; d += "M" + Array.from({ length: 9 }, (_, i) => g(m.t + ((e - m.t) * i) / 8).map(r1).join(" ")).join("L") })
  const mark = rings.map((m) => { const [x, y] = at(r, m.k, m.t + 0.05); return `<circle class="pt ring b9" cx="${r1(x)}" cy="${r1(y)}" r="9"/>` }).join("")
  return `<svg class="finger ${cut ? "faint" : ""}" viewBox="0 0 150 190" role="img" aria-label="${label}" focusable="false"><defs><clipPath id="${id}"><ellipse cx="${cut ? r1(cut[0]) : 75}" cy="${cut ? r1(cut[1]) : 95}" rx="${cut ? 52 : 64}" ry="${cut ? 66 : 86}"/></clipPath></defs>${cut ? "" : '<ellipse class="rim9" cx="75" cy="95" rx="66" ry="88"/>'}<g clip-path="url(#${id})"><g transform="rotate(${r1(rot)} 75 95)"><path d="${d}"/>${mark}</g></g></svg>`
}
const two = (x, rings) => { const moved = rings && !x.same ? x.a.marks.map((m, i) => [m, x.b.marks[i]]).filter(([a, b]) => a !== b && (a.k !== b.k || a.t !== b.t)) : []; return `<div class="pair9"><figure>${finger(x.a, { rings: moved.map((m) => m[0]), label: "按在纸上的指纹" })}<figcaption>按在纸上的</figcaption></figure><figure>${finger(x.b, { rot: x.rot, cut: x.cut, rings: moved.map((m) => m[1]), label: "饼干盒上的指纹，不太清楚" })}<figcaption>饼干盒上的</figcaption></figure></div>` }

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { seed: 1 + Math.floor(Math.random() * 1e6), a: [] }
  const Q = pairs(now.seed)
  const ask = () => {
    const i = now.a.length, x = Q[i]
    host.innerHTML = `<h2 tabindex="-1">是同一个手指吗？</h2>${two(x)}<p class="hear9">${TALK[x.talk]}</p><div class="row mid"><button type="button" data-y="1">是同一个</button><button type="button" data-y="0">不是</button></div><p class="mark">第 ${i + 1} 对，一共 10 对</p>`
    $("h2", host).focus({ preventScroll: true })
    $$("[data-y]", host).forEach((b) => (b.onclick = () => { now.a.push(+b.dataset.y); if (now.a.length < 10) return ask(); addRun(S, save, { id: "ridge", at: new Date().toISOString(), seed: now.seed, a: now.a }); now = null; ctx.go(2) }))
  }
  if (now.a.length) return ask()
  host.innerHTML = `<h2>你来当一回指纹专家</h2>${two({ ...Q[0], b: Q[0].a, same: true })}<p class="lead">别看大样子，看纹路在哪儿断、在哪儿分岔。这一对是同一个手指，右边只是歪了一点，也没印全。</p><p class="lead">一共十对。有几对旁边会有人插一句话。</p><div class="row mid"><button type="button" class="main" id="go">开始看</button></div>`
  $("#go", host).onclick = ask
}

// ---------- 2 你的结果 ----------
const talkRows = (w, H) => { const l = 14, n = ["听见「他认了」", "什么也没说", "听见「他不在」"], o = [1, 0, 2], s = Math.min(40, (w - 28) / 6); return plot(w, 218, o.map((k, i) => T(l, 24 + i * 68, n[i], "hand", "start") + T(w - 14, 24 + i * 68, `${H[k].n} 对里说了 ${H[k].yes} 次「是」`, "hand soft", "end") + Array.from({ length: H[k].n }, (_, j) => `<rect class="bar ${j < H[k].yes ? "b" : "off"}" x="${(l + j * s + 1).toFixed(1)}" y="${34 + i * 68}" width="${(s - 5).toFixed(1)}" height="24"/>`).join("")).join(""), o.map((k, i) => `${n[i]}：${H[k].n} 对说了 ${H[k].yes} 次是`).join("；")) }
const DROR = ["没变", "说不清了", "改成不是", "改成不是", "改成不是"]
const five = (w) => { const s = (w - 20) / 5; return plot(w, 122, DROR.map((t, i) => { const x = 10 + (i + 0.5) * s, c = i === 0 ? "a" : "b"; return person(x, 24, c) + T(x, 90, t.slice(0, 2), "hand " + c) + (t.length > 2 ? T(x, 111, t.slice(2), "hand " + c) : "") }).join(""), "五个专家：一个没变，一个说不清了，三个改成不是") }
function step2(host, ctx) {
  const g = runs().at(-1), Q = g && pairs(g.seed), H = g && heard(Q, g.a), ok = g && H.reduce((s, h) => s + h.ok, 0), lean = g && H[1].yes / 3 - H[2].yes / 3, miss = g && Q.findIndex((x, i) => !x.same && g.a[i]), quiet = g && H[0].ok, led = g && H[1].ok + H[2].ok
  host.innerHTML = `<h2>${g ? `十对，你看对了 ${ok} 对` : "五个专家，四个改了口"}</h2>${g ? `<div class="wide" id="me"></div><p class="lead">那些话是乱配的，还故意多半配反：说「他认了」的三对，只有一对真一样；说「他不在」的三对，两对真一样。${lean > 0.3 ? "你听见「他认了」，更爱说「是」。" : lean < -0.3 ? "你没有顺着那些话走。" : "你说「是」的次数，没怎么跟着话变。"}</p><p class="lead">没人说话的四对，你对了 ${quiet} 对；有人插话的六对，对了 ${led} 对。只有十对，差一两对说明不了什么。</p>${miss >= 0 ? `<h3>第 ${miss + 1} 对，你说是同一个，其实不是</h3>${two(Q[miss], true)}<p class="lead">圈出来的地方对不上。有的刚好没印到，就更难看出来。</p>` : ""}<h3>真的专家也试过</h3>` : ""}<div class="wide" id="f"></div><p class="lead">${tag("data")} 2006 年，把五个专家自己以前认定「是同一个」的指纹，又拿给他们看，只多说了一句：这是弄错了的那一对。四个人改了口。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再看十对" : "先去看十对"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div><p class="note">指纹是程序编的，不是真人的。</p>`
  if (g) chart($("#me", host), ctx, (w) => talkRows(w, H))
  chart($("#f", host), ctx, five)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "ridge"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const swirl = (p, x, y, c, faint) => [34, 26, 18, 10].forEach((r, i) => { if (faint && i === 1) return; p.ink(curve([x - r, y + r * 1.1], [x - r * 0.2, y - r * 1.5], [x + r * (faint && i === 2 ? 0.5 : 1), y + r * (faint && i === 2 ? -0.6 : 1.1)]), c) })
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：看不清的地方，往听到的话上靠。另一种：听了话就不细看了">
  ${part("pr", (p) => { p.ink(rect(50, 60, 130, 150), "bold"); swirl(p, 115, 138, "bold", true); p.text(115, 238, "印得不清楚", "m") })}${part("fz", (p) => { p.wash(disc(120, 118, 30, 24), "b"); p.ink(oval(120, 118, 31, 25), "b dash"); p.text(152, 96, "？", "m b") })}
  ${part("say", (p) => { p.wash(block(240, 60, 190, 52), "b"); p.ink(rect(240, 60, 190, 52) + poly([262, 112], [240, 132], [286, 112]), "b bold"); p.text(335, 94, "他已经认了", "m b") })}${part("fill", (p) => { p.ink(curve([92, 130], [118, 88], [150, 128]), "b fat") })}
  ${part("lens", (p) => { p.ink(oval(0, 0, 30), "a fat"); p.ink(line(22, 22, 50, 50), "a fat") })}${part("ck", (p) => { p.ink(oval(336, 176, 38), "bold"); p.ink(line(336, 176, 336, 150) + line(336, 176, 352, 184), "bold") })}${part("less", (p) => p.text(336, 244, "只看了几眼", "m a"))}<text class="m" id="k" x="240" y="286"></text></svg>`
function pose(t, q) {
  const C = fade(t, 10.6, 11.2), s = t < 11 ? 0 : Math.min(1, (t - 11.2) / 2.4)
  put(q, "pr", 0, 0); put(q, "say", 0, 0, fade(t, 3, 3.6)); put(q, "fz", 0, 0, fade(t, 1.4, 2, 9.8)); put(q, "fill", 0, 0, fade(t, 6, 7.4, 9.8)); put(q, "lens", 100 + 120 * s, 110 + 30 * Math.sin(s * 6), C); put(q, "ck", 0, 0, C); put(q, "less", 0, 0, fade(t, 13.8, 14.4))
  q("#k").textContent = t > 7 && t < 9.8 ? "看不清的那一块，自己补上了" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是眼睛被带走，还是懒得细看？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>换两种指纹来试。印得很清楚的，要是一样会被带走，就不是「看不清才往话上靠」，更像没有细看。</p><p>再量一量每一对看了多久。听到话以后看得明显短，是偷懒；看得一样久还是看错，是真的被带走了。</p><p>${tag("open")} 汇总里，多数研究看到了「话会带偏人」，可是很少有研究能把这两种分开。</p>`)}`
  player($("#film", host), ctx, { dur: 17, svg: film(), tick: pose, marks: [{ t: 0, cap: "饼干盒上的指纹总有一块看不清。" }, { t: 2.8, cap: "第一种解释：有人说了一句话，看不清的地方就往话上靠。" }, { t: 10.4, cap: "第二种解释：听了那句话，觉得八九不离十，就不细看了。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let s = 0, base = 0.1, r = 0
  const hills = (w) => { const l = 8, e = w - 8, b = 150, lo = -3.4, hi = GAP + 3.2, x = (v) => l + ((v - lo) / (hi - lo)) * (e - l), y = (v) => b - v * 300, c = z(1 - FP) - s, q = shift(s), g = (m, k) => P(Array.from({ length: 67 }, (_, i) => [x(m - 3.3 + i * 0.1), y(pdf(-3.3 + i * 0.1))]).filter(([a]) => a >= l && a <= e), k + " bold"), tail = (m, a0, a1) => { const n = Array.from({ length: 31 }, (_, i) => a0 + ((a1 - a0) * i) / 30); return `M${x(a0).toFixed(1)} ${b}L${n.map((v) => `${x(v).toFixed(1)} ${y(pdf(v - m)).toFixed(1)}`).join("L")}L${x(a1).toFixed(1)} ${b}Z` }; return plot(w, 256, `<path class="area b" d="${tail(0, c, 3.4)}"/><path class="area a2" d="${tail(GAP, GAP - 3.3, c)}"/>` + L(l, b, e, b) + g(0, "soft") + g(GAP, "a") + L(x(c), 12, x(c), b + 6, "bold b") + T(x(-0.9), 22, "不一样的", "hand soft") + T(x(GAP + 0.9), 22, "一样的", "hand a") + T(x(c), b + 24, "过线就说「是」", "hand b") + T(w / 2, 212, `错认 ${pct(q.wrong, 2)}`, "hand xl b") + T(w / 2, 246, `漏认 ${pct(q.miss, 1)}`, "hand xl a"), `错认 ${pct(q.wrong, 2)}，漏认 ${pct(q.miss, 2)}`) }
  const trust = (w) => { const k = (v) => { const q = shift(v); return bayes(base, 1 - q.miss, q.wrong) }, v = [k(0), k(1)], l = 14, W = w - 28; return plot(w, 206, [["线在原来的地方", v[0], "a"], ["线挪了一格", v[1], "b"]].map(([nm, x, c], i) => T(l, 24 + i * 60, nm, "hand", "start") + `<rect class="bar off" x="${l}" y="${33 + i * 60}" width="${W}" height="22"/><rect class="bar ${c}" x="${l}" y="${33 + i * 60}" width="${(W * x).toFixed(1)}" height="22"/>` + T(l + W, 24 + i * 60, pct(x, x > 0.99 ? 1 : 0), "hand " + c, "end")).join("") + T(w / 2, 176, "说「是」的里头，真一样的", "hand"), `真一样的占 ${pct(base, 0)}：原来 ${pct(v[0])}，挪一格 ${pct(v[1])}`) }
  const again = (w) => { const v = 1e6 * both(FP, FP, r), l = 14, W = w - 28, m = 1e6 * FP; return plot(w, 216, [["一个人看", m, "b"], ["两个人都看错", v, "a"]].map(([nm, x, c], i) => T(l, 24 + i * 60, nm, "hand", "start") + `<rect class="bar off" x="${l}" y="${33 + i * 60}" width="${W}" height="22"/><rect class="bar ${c}" x="${l}" y="${33 + i * 60}" width="${Math.max(1.5, (W * x) / m).toFixed(1)}" height="22"/>` + T(l + W, 24 + i * 60, `${Math.round(x)} 对`, "hand " + c, "end")).join("") + T(w / 2, 178, "一百万对不一样的里头，错认几对", "hand") + T(w / 2, 206, r > 0.6 ? "第二个人几乎白看了" : "", "hand b"), `一个人错认 ${Math.round(m)} 对，两个人都错 ${Math.round(v)} 对`) }
  const who = (w) => { const s0 = Math.min(26, (w - 28) / 13), l = (w - 13 * s0) / 2; return plot(w, 190, T(w / 2, 24, "2022 年那次考试，一共 23 次错认", "hand") + Array.from({ length: 13 }, (_, i) => D(l + (i + 0.5) * s0, 60, 8, "b")).join("") + T(w / 2, 92, "同一个人，13 次", "hand b") + Array.from({ length: 10 }, (_, i) => D(w / 2 + (i - 4.5) * s0, 126, 8, "a")).join("") + T(w / 2, 158, "另外 9 个人，一共 10 次", "hand a"), "23 次错认：同一个人 13 次，另外 9 个人 10 次") }
  const felt = (w) => rows(w, [{ name: "知道是大事，觉得自己受了影响", v: 0.52, c: "b" }, { name: "知道是小事，觉得自己受了影响", v: 0.06, c: "a" }], { axis: "专家自己说的", label: "大事 52%，小事 6%" })
  const small = (w) => rows(w, [{ name: "五个里四个改口", v: 0.8, lo: 0.284, hi: 0.995, c: "b", say: "" }], { axis: "专家会改口的占几成", label: "80%，区间 28% 到 99%" })
  const figs = [hills, trust, again, who, felt, small]
  const steps = [
    { f: "又是两座山，一条线", s: `${tag("data")} 2011 年考了 169 个专家：错认 0.15%，漏认 7.5%。${tag("math")} 换成山，隔着 ${GAP.toFixed(2)} 格，分得很开。听到「他认了」，手里的线就可能往左挪。拖到 1：漏认降到 0.7%，错认却变成十六倍。`, side: slide("s", "线往左挪几格", 0, 2, 0.1, 0, "0") },
    { f: "说「是」的里头，几成真是", s: `${tag("math")} 从大库里翻出来的几枚，看着都像，多半却不是他。真一样的只占一成时，线不挪，说「是」的 99% 对；挪一格，只剩 82%。`, side: slide("base", "真一样的占几成", 0.01, 0.9, 0.01, 0.1, "10%") },
    { f: "再请一个人看", s: `${tag("math")} 第二个人真的自己看，两个人一起看错，一百万对里只有 2 对。可要是先告诉他「上一个人说是」，他越跟着走，第二遍就越没用。${tag("data")} 2011 年那六次错认，另一个人单独再看，全抓出来了。`, side: slide("r", "第二个人有几成在跟着走", 0, 1, 0.05, 0, "0%") },
    { f: "错认多半出在谁身上", s: `${tag("data")} 2022 年又考了一次，结果 2025 年才登出来：错认 0.2%，漏认 4.2%。23 次错认里，一个人就占了 13 次，没有一次被别人再犯一遍。所以「平均 0.2%」不是说人人都一样。` },
    { f: "自己觉得被影响，和真的被影响", s: `${tag("data")} 2008 年有一项，告诉一半专家这是大事，另一半说是小事。觉得自己受了影响的差很多，最后的判断却几乎没差。感觉到了，不等于真的改了。` },
    { f: "现在还不清楚的", s: `${tag("open")} 那项出名的研究只有五个人。五个里四个改口，真的比例从 28% 到 99% 都说得通。2026 年汇总了 35 项研究、2588 个人：多数看到话会带偏人，也有几项没看到。真的工作里影响多大，还没有数。` },
  ]
  host.innerHTML = `<h2>专家很准，可是线会挪</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), per = (v) => pct(v, 0)
  drag(host, "s", (v) => { s = v; redraw() }); drag(host, "base", (v) => { base = v; redraw() }, per); drag(host, "r", (v) => { r = v; redraw() }, per)
  exercise($("#ex", host), { q: "1000 对里 100 对真一样。线挪了一格：真一样的说「是」99.3%，不一样的错认 2.4%。说「是」的里头，百分之几真一样？", unit: "%", ok: (v) => Math.abs(v - 82.1) < 1, right: "99.3 对说对了，900 × 2.4% = 21.6 对说错了，99.3 ÷ 120.9 = 82%。", wrong: "先算两边各有几对说了「是」，再看真一样的占几成。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>很准，但不是从不出错</h2><div class="verdict">${stamp("ok")}<div><p><b>「指纹专家很少认错人」</b></p><p>${tag("data")} 两次大考，错认都在千分之二上下。漏认多得多，4% 到 8%。这是考试，真的活儿可能更难。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「指纹从来不会错」</b></p><p>${tag("data")} 会错。同样两枚指纹，换一个专家，每五对大约有一对说法不一样，多半是一个说得准、一个说看不清。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「听到别的消息，判断会被带偏」</b></p><p>${tag("data")} 多数研究看到了，几项没看到。越是看不清的，越要小心。</p></div></div>${src(["Ulery 等 2011，169 个专家，744 对指纹。读了大部分。4083 次比对里错认 6 次。", "Hicklin 等 2025，156 个专家，2022 年考的。读了大部分。", "Dror、Charlton 和 Péron 2006，五个专家。读了原文。", "Nichol、Peddie 和 Curley 2026，35 项研究的汇总。读了大部分，2008 年那一项也是从这里读到的。", "两座山隔几格，是我用错认和漏认倒着算的，真的分布不一定这么整齐。", "28% 到 99% 是我按五个里四个算的区间。"])}`
}

export default {
  id: "ridge",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "请人帮你检查，先别说你觉得哪儿对", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 86, 204, 108, "a bold"); man(p, 390, 204, 108, "b bold"); p.wash(block(182, 96, 116, 86), "s"); p.ink(rect(182, 96, 116, 86), "bold"); [118, 138, 158].forEach((y, i) => p.ink(line(196, y, 282 - i * 14, y), "soft")); p.ink(rect(56, 34, 150, 42), "a bold"); p.ink(poly([84, 76], [88, 90], [104, 76]), "a bold"); p.text(131, 62, "你先看看", "m a"); p.ink(oval(338, 110, 20), "b fat"); p.ink(line(324, 124, 306, 142), "b fat") }, text: "做完一道题想请人对一对，别说「我算出来是 12」。先请他自己算，算完再把两个答案放一起。", note: "他算出来不一样，才是最有用的时候。", ask: "第二个人看过，说一样。为什么有时等于没看？", ans: "要是他先知道第一个人怎么说，就容易跟着走，两个人会错在同一处。自己单独看，两个人一起错认的机会，从千分之一点五降到百万分之二。" },
}
