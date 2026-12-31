// 谁最懂你
import { SEEN, WHO, clear, crew, alphaK } from "./judge.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "knows")
const ASK = [["外向", 0, "家人"], ["外向", 1, "朋友"], ["外向", 5, "刚认识的人"], ["平稳", 0, "家人"], ["平稳", 1, "朋友"], ["平稳", 5, "刚认识的人"]]

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const got = ASK.map(() => null)
  host.innerHTML = `<h2>你自己给自己打分，别人也给你打分，会有多像？</h2><p class="lead">0 是完全对不上，100 是一模一样。照感觉拖，每条都动一动。</p><div class="pairs">${[0, 3].map((k) => `<div><b>${k ? "你容不容易心烦" : "你外不外向"}</b><div class="ranks one">${[0, 1, 2].map((j) => `<label>${ASK[k + j][2]}<output id="o${k + j}">拖一拖</output><input id="g${k + j}" type="range" min="0" max="100" step="5" value="50" aria-label="${k ? "容不容易心烦" : "外不外向"}，${ASK[k + j][2]}和你有多像"></label>`).join("")}</div></div>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" disabled>猜好了</button></div>`
  ASK.forEach((_, i) => { const s = $("#g" + i, host), set = () => { got[i] = +s.value; $("#o" + i, host).textContent = got[i]; $("#ok", host).disabled = got.some((v) => v == null) }; s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() } })
  $("#ok", host).onclick = () => { addRun(S, save, { id: "knows", at: new Date().toISOString(), g: got }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
const twoRows = (w, g, k) => { const l = 14, r = w - 14, x = (v) => l + v * (r - l), gap = 62; return plot(w, 3 * gap + 30, [0, 1, 2].map((j) => { const [d, c, name] = ASK[k + j], y = 40 + j * gap, v = SEEN[d][c], m = g ? g.g[k + j] / 100 : null; return T(l, y - 14, name, "hand", "start") + L(l, y + 6, r, y + 6, "off") + (m != null ? L(x(Math.min(v, m)), y + 6, x(Math.max(v, m)), y + 6, "soft") + `<circle class="pt ring" cx="${x(m).toFixed(1)}" cy="${y + 6}" r="7"/>` : "") + D(x(v), y + 6, 7, "b") + T(x(v), y + 32, Math.round(v * 100), "hand b") }).join(""), [0, 1, 2].map((j) => `${ASK[k + j][2]}：研究 ${Math.round(SEEN[ASK[k + j][0]][ASK[k + j][1]] * 100)}${g ? `，你猜 ${g.g[k + j]}` : ""}`).join("；")) }
function step2(host, ctx) {
  const g = runs().at(-1), over = g ? g.g.filter((v, i) => v / 100 > SEEN[ASK[i][0]][ASK[i][1]] + 0.05).length : 0
  host.innerHTML = `<h2>${!g ? "连家人，也只对上一半" : over >= 4 ? "你猜高了：连家人，也只对上一半" : over <= 1 ? "你猜得很保守，和研究差不多" : "有几条你猜高了，连家人也只对上一半"}</h2><div class="pairs"><div><b>外不外向</b><div class="wide" id="c0"></div></div><div><b>容不容易心烦</b><div class="wide" id="c1"></div></div></div><p class="mark">橙点是研究里的相关乘 100${g ? "，空心圈是你猜的" : ""}</p><p class="lead">${tag("data")} 2010 年有人把 263 批人合在一起，四万多人既给自己打分，也请别人打分。刚认识的人看外向还能看出一点，看心里平不平稳，几乎是瞎猜。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一次" : "先去猜一猜"}</button></div>`
  chart($("#c0", host), ctx, (w) => twoRows(w, g, 0)); chart($("#c1", host), ctx, (w) => twoRows(w, g, 3))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const grid = (p) => { p.ink(rect(-44, -36, 88, 70), "bold"); p.ink(line(-44, -18, 44, -18)); for (let i = 0; i < 15; i++) { const x = -34 + (i % 5) * 17, y = -8 + Math.floor(i / 5) * 14; p.wash(block(x - 5, y - 4, 10, 9), "b"); p.ink(rect(x - 5, y - 4, 10, 9), "b") } }
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="中间是你，左边是天天见的同事，右边是亲近的朋友">
  ${part("gr", (p) => p.ink(line(20, 252, 460, 252), "soft"))}${part("me", (p) => man(p, 240, 250, 100, "a bold"))}${part("mate", (p) => man(p, 92, 250, 92))}${part("pal", (p) => man(p, 388, 250, 92, "b bold"))}
  <text class="m" x="240" y="282">你</text><text class="m" id="t1" x="92" y="282">同事</text><text class="m" id="t2" x="388" y="282">朋友</text>
  ${part("cal", grid)}${part("few", (p) => { p.ink(rect(-44, -36, 88, 70), "bold"); p.ink(line(-44, -18, 44, -18)); for (let i = 0; i < 15; i++) { const x = -34 + (i % 5) * 17, y = -8 + Math.floor(i / 5) * 14; if (i === 4 || i === 11) p.wash(block(x - 5, y - 4, 10, 9), "b"); p.ink(rect(x - 5, y - 4, 10, 9), i === 4 || i === 11 ? "b" : "soft") } })}
  ${part("in", (p) => { p.wash("M-34 6Q-40 -18 -14 -20Q0 -34 18 -22Q40 -18 32 4Q26 22 0 18Q-26 22 -34 6Z", "a"); p.ink(curve([-34, 6], [-32, -16], [-14, -21], [2, -28], [20, -22], [35, -8], [30, 10], [4, 18], [-24, 17], [-34, 6]), "a bold"); p.ink(curve([-18, 2], [-8, -10], [0, 2], [8, 12], [18, -2]), "b bold") })}
  ${part("see1", (p) => p.ink(line(118, 178, 190, 178), "soft dash"))}${part("see2", (p) => p.ink(arrow([364, 168], [322, 130], [284, 116]), "b bold"))}
  <text class="t" id="n1" x="92" y="140">0.14</text><text class="t b" id="n2" x="388" y="140">0.33</text>
  <text class="m" id="q1" x="240" y="34">见得多</text><text class="m b" id="q2" x="240" y="34">你肯给对方看</text><text class="m a" id="q3" x="240" y="34">找天天见、却不亲近的人</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.6), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.2, 17.8), E = fade(t, 21.4), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  put(q, "gr", 0, 0); put(q, "me", 0, 0); put(q, "mate", 0, 0, Math.max(1 - B, C)); put(q, "pal", 0, 0, 1); op("t1", Math.max(1 - B, C)); op("t2", 1)
  put(q, "cal", t < 10 ? 388 : 92, t < 10 ? 96 : 84, Math.max(A, C * (1 - E))); put(q, "few", t < 10 ? 92 : 388, t < 10 ? 96 : 84, Math.max(A, C * (1 - E)))
  put(q, "in", 240, 102, Math.max(B, C)); put(q, "see2", 0, 0, Math.max(B * fade(t, 11.6), C)); put(q, "see1", 0, 0, C)
  op("n1", E); op("n2", E); op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是见得多就懂，还是你肯给谁看？</h2><div id="film"></div>${fold("那为什么外向，陌生人也看得出一点", `<p>外向露在外面：说多少话、声音多大、坐在哪儿，几分钟就看得见。</p><p>心烦藏在里面。你不说，同事天天坐旁边也不知道。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "朋友比同事懂你。凭什么？" }, { t: 3.6, cap: "第一种解释：见得多。日子攒够了，自然就懂。" }, { t: 10.2, cap: "第二种解释：亲近。你心里那一块，肯不肯给对方看。" }, { t: 17, cap: "怎么分？找天天见、却不亲近的人。同事正好就是。" }, { t: 21.2, cap: "看心里平不平稳：同事 0.14，朋友 0.33，陌生人 0.08。" }, { t: 26, cap: "天天见，没比陌生人强多少。起作用的，多半是亲近，不是天数。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let rel = 0.79, k = 1, m = 5, c = 0.45
  const heat = (w) => { const names = Object.keys(SEEN), l = 44, cw = (w - l - 4) / 6, ch = 42, H = 5 * ch + 50; return plot(w, H, names.map((n, i) => T(l - 6, 40 + i * ch + ch / 2 + 5, n, "soft", "end") + SEEN[n].map((v, j) => `<rect class="bar a" style="opacity:${(0.06 + v * 1.7).toFixed(2)}" x="${(l + j * cw + 1).toFixed(1)}" y="${40 + i * ch + 1}" width="${(cw - 2).toFixed(1)}" height="${ch - 2}"/>` + T(l + (j + 0.5) * cw, 40 + i * ch + ch / 2 + 5, Math.round(v * 100), v > 0.3 ? "paper" : "")).join("")).join("") + ["家人", "朋友", "室友", "同事", "点头", "生人"].map((n, j) => T(l + (j + 0.5) * cw, 26, n, "soft")).join(""), "五个维度乘六种人的相关表，家人最深，陌生人最浅") }
  const lift = (w) => { const H = 210, l = 14, r = w - 14, x = (v) => l + v * (r - l), v = Math.min(1, clear(0.48, rel, rel)); return plot(w, H, L(l, 90, r, 90, "bold") + [0, 0.5, 1].map((a) => L(x(a), 85, x(a), 95) + T(x(a), 116, a, "soft", a === 0 ? "start" : a === 1 ? "end" : "middle")).join("") + D(x(0.48), 90, 7, "soft") + T(x(0.48), 66, "0.48", "hand", "end") + L(x(0.48) + 9, 90, x(v) - 9, 90, "b bold") + D(x(v), 90, 9, "b") + T(x(v) + 4, 62, v.toFixed(2), "hand b xl", v > 0.85 ? "end" : "start") + T(w / 2, 170, "家人看外向，扣掉尺子的抖以后", "hand"), `两把尺子各可靠 ${rel.toFixed(2)}，扣掉抖以后 ${v.toFixed(2)}`) }
  const more = (kind) => (w) => { const H = 246, l = 42, r = w - 14, b = 196, x = (v) => l + ((v - 1) / 14) * (r - l), y = (v) => b - v * (b - 14), k0 = kind ? m : k, F = kind ? (n) => crew(0.4, c, n) : (n) => alphaK(n, 0.45), v = F(k0), cap = kind ? 0.4 / Math.sqrt(c) : 1; return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((a) => T(l - 6, y(a) + 5, a, "soft", "end")).join("") + [1, 5, 10, 15].map((a) => T(x(a), b + 22, a, "soft", a === 15 ? "end" : "middle")).join("") + (kind ? L(l, y(Math.min(1, cap)), r, y(Math.min(1, cap)), "soft dash") + T(r, y(Math.min(1, cap)) - 10, "再多人也过不去", "soft", "end") : "") + P(Array.from({ length: 15 }, (_, i) => [x(i + 1), y(F(i + 1))]), "a bold") + D(x(k0), y(v), 8, "b") + T(Math.min(w - 74, x(k0) + 10), y(v) + 32, v.toFixed(2), "hand b xl", "start") + T(r, 240, "请几个人打分", "soft", "end"), kind ? `${k0} 个朋友平均，和你自己打的分相关 ${v.toFixed(2)}` : `${k} 个人平均，可靠 ${v.toFixed(2)}`) }
  const figs = [heat, lift, more(0), more(1), heat]
  const steps = [
    { f: "五样 × 六种人", s: `${tag("data")} 每格是相关乘 100，没有修过的原始数。横着看，越往右越浅。竖着看，外向那行最深，体谅和平稳到了生人那里几乎没颜色。同事那一列，比点头之交好不了多少。` },
    { f: `真的 = ${frac("量出来的", "√(可靠₁ × 可靠₂)")}`, s: `${tag("math")} 一楼说过，尺子自己会抖。两把抖的尺子对着量，相关一定会被压低。扣掉抖，家人看外向从 0.48 变成约 0.61。所以「只对上一半」里，有一截是尺子的错，不是家人的错。`, side: slide("r", "两把尺子各可靠", 0.5, 1, 0.01, 0.79, "0.79") },
    { f: `可靠 = ${frac("k·r", "1 + (k − 1)·r")}`, s: `${tag("math")} 还是一楼那条式子，把「几道题」换成「几个人」。一个人打分可靠约 0.45，两个人平均 0.62，五个人就到 0.80。一个人的偏见，会被另一个人抵掉。`, side: slide("k", "请几个人", 1, 15, 1, 1) },
    { f: `准<sub>k</sub> = 准₁ × √( ${frac("k", "1 + (k − 1)c")} )`, s: `${tag("math")} 可靠不等于准。一个朋友看外向是 0.40。朋友之间越像，c 越大，多请几个就越没用：他们看见的是同一面的你。想看全，请不同场合认识你的人。`, side: slide("m", "请几个朋友", 1, 15, 1, 5) + slide("c", "他们看法像几分", 0.1, 0.9, 0.05, 0.45, "0.45") },
    { f: "对不上的时候，谁是对的", s: `${tag("open")} 不能默认是自己。那篇汇总里，猜成绩和工作表现，别人打的分比自己打的分更管用。可是心里的事，你自己有别人看不到的那部分。哪样该信谁，还在一样一样地查。` },
  ]
  host.innerHTML = `<h2>一个人看不准，几个人合起来就稳了</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "r", (v) => { rel = v; redraw() }, (v) => v.toFixed(2)); drag(host, "k", (v) => { k = v; redraw() }); drag(host, "m", (v) => { m = v; redraw() }); drag(host, "c", (v) => { c = v; redraw() }, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "一个人打分可靠 0.5。请三个人，平均以后可靠到多少？", ok: (v) => Math.abs(v - 0.75) < 0.01, right: "3 × 0.5 ÷ 2 = 0.75。", wrong: "把 k = 3、r = 0.5 放进那条式子，分母是 1 + 2 × 0.5。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>越亲近看得越准，这条很稳</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("ok")}<div><p>${tag("data")} 263 批人，四万四千多个被看的人，五个维度都是同一个样子：家人最像，陌生人最不像。</p><p>图上是「容不容易心烦」那一行，差得最开。</p></div></div><p class="lead">要留个心眼：这里的「准」，是和你自己打的分对。你自己也可能看错自己。另外，肯帮忙打分的家人和朋友，多半本来就和你要好。</p>${src(["Connelly 和 Ones 2010，三个汇总，263 批人，读了大部分；成绩和工作那一节只读到摘要。", "图上全是没有修正过的相关。论文里修正以后会高一截，外向：家人 0.61，朋友 0.51，陌生人 0.27。", "大多是英语国家的研究，没找到同样大的中文汇总。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, WHO.map((name, i) => ({ name, v: SEEN["平稳"][i], c: i < 3 ? "a" : "b", say: SEEN["平稳"][i].toFixed(2) })), { gap: 46, show: (v) => v.toFixed(2), label: "看平稳：家人 0.43，朋友 0.33，室友 0.32，同事 0.14，点头之交 0.17，陌生人 0.08" }))
}

export default {
  id: "knows",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "想知道自己什么样，问三五个不同场合的人", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 240, 204, 118, "a bold"); [[70, "b bold"], [140, ""], [340, "b bold"], [410, ""]].forEach(([x, c]) => man(p, x, 204, 78, c)); p.ink(arrow([84, 134], [140, 84], [206, 104]) + arrow([396, 134], [340, 84], [274, 104]), "b bold"); p.ink(arrow([152, 140], [180, 122], [208, 130]) + arrow([328, 140], [300, 122], [272, 130]), "bold") }, text: "挑一件具体的事去问，比如：我着急的时候，你看得出来吗。家里、寝室、社团各找一个。三个人都提到的，比一个人说的可信；只有一个人提的，也许只是那一面。", note: "「几个人平均更稳」是算出来也量过的，具体怎么问是我的建议。", ask: "同事天天见你，为什么看你并不比陌生人准多少？", ans: "天数不顶用，亲近才顶用。心里的事你没给同事看过。看得见的外向，陌生人也能看出一点。" },
}
