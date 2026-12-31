// 一件大事以后
import { EVENTS, grow, atLeast } from "./change.js"
import { rng } from "./kernel.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, put, slide, drag, src, addRun } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "event")
const SAY = { 条理: ["更有条理", "更随便"], 好奇: ["更好奇", "没那么好奇"], 平稳: ["更平稳", "更不稳"], 外向: ["更外向", "没那么外向"] }
const way = (e) => SAY[e[2]][e[3] > 0 ? 0 : 1]
// 按 EVENTS 的次序画，坐标 70 × 60
const ART = [
  (p) => { p.wash(block(10, 22, 50, 32), "b"); p.ink(rect(10, 22, 50, 32) + curve([26, 22], [35, 8], [44, 22]) + line(10, 36, 60, 36), "b bold") },
  (p) => p.ink(oval(26, 34, 17) + oval(44, 34, 17), "b bold"),
  (p) => { p.wash("M8 26L35 14L62 26L35 38Z", "a"); p.ink(poly([8, 26], [35, 14], [62, 26], [35, 38], [8, 26]) + curve([20, 32], [35, 52], [50, 32]) + line(62, 26, 62, 46), "a bold") },
  (p) => heart(p, 35, 32, 1.4, "b bold"),
  (p) => { p.ink(curve([10, 28], [16, 50], [54, 50], [60, 28], [10, 28]) + oval(22, 54, 5) + oval(48, 54, 5) + curve([60, 28], [58, 12], [44, 8]), "a bold") },
  (p) => { p.ink(oval(20, 34, 15) + oval(52, 34, 15), "bold"); p.ink(line(36, 10, 36, 56), "soft dash") },
  (p) => { p.ink(rect(12, 14, 46, 38) + line(22, 26, 48, 26) + line(22, 36, 42, 36), "bold"); p.ink(line(10, 54, 60, 12), "b fat") },
  (p) => { heart(p, 35, 32, 1.4, "bold"); p.ink(poly([36, 14], [28, 28], [40, 34], [32, 54]), "b bold") },
  (p) => { p.ink(line(12, 30, 48, 30) + line(12, 30, 12, 56) + line(48, 30, 48, 56) + line(48, 30, 54, 8) + line(12, 42, 48, 42), "a bold") },
  (p) => { p.wash(block(31, 26, 9, 28), "s"); p.ink(rect(31, 26, 9, 28) + curve([35, 24], [28, 16], [35, 6], [42, 16], [35, 24]), "bold") },
]
const pic = (i) => draw(70, 60, ART[i], { s: i * 7 + 4 })
const MIX = [3, 0, 8, 5, 2, 9, 4, 6, 1, 7] // 摆出来的次序，打乱过

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const got = []
  host.innerHTML = `<h2>十件大事，挑出最改变性格的三件</h2><p class="lead">说的是大多数人平均。先点你觉得改变最大的，再点第二、第三。</p><div class="dozen tens">${MIX.map((i) => `<button type="button" data-i="${i}" aria-pressed="false">${pic(i)}<span>${EVENTS[i][0]}</span><em></em></button>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" disabled>挑好了</button></div>`
  const mark = () => { $$(".tens button", host).forEach((b) => { const k = got.indexOf(+b.dataset.i); b.setAttribute("aria-pressed", k >= 0); $("em", b).textContent = k >= 0 ? `第 ${k + 1}` : "" }); $("#ok", host).disabled = got.length < 3 }
  $$(".tens button", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i, k = got.indexOf(i); k >= 0 ? got.splice(k, 1) : got.length < 3 && got.push(i); mark() }))
  $("#ok", host).onclick = () => { addRun(S, save, { id: "event", at: new Date().toISOString(), g: got }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
const board = (g) => (w) => { const l = 16, r = w - 118, gap = 46; return plot(w, EVENTS.length * gap + 10, EVENTS.map((e, i) => { const y = 20 + i * gap, k = g ? g.g.indexOf(i) : -1, wd = e[1] ? (e[1] / 0.3) * (r - l) : 0; return T(l, y, e[0] + (k >= 0 ? `，你挑的第 ${k + 1}` : ""), "hand" + (k >= 0 ? " b" : ""), "start") + (wd ? `<rect class="bar ${k >= 0 ? "b" : "a"}" x="${l}" y="${y + 6}" width="${wd.toFixed(1)}" height="14"/>` + T(l + wd + 8, y + 19, `${(e[1] + 1e-9).toFixed(2)}，${way(e)}`, "soft", "start") : T(l, y + 19, "没看出稳定的变化", "soft", "start")) }).join(""), EVENTS.map((e) => (e[1] ? `${e[0]} ${e[1]} ${way(e)}` : `${e[0]} 没看出稳定的变化`)).join("；")) }
function step2(host, ctx) {
  const g = runs().at(-1), hit = g ? g.g.filter((i) => i < 3).length : 0
  host.innerHTML = `<h2>${g?.g[0] === 0 ? "你押中了头名：第一份工作" : "头名是第一份工作，也只有 0.28"}</h2><div class="wide" id="c"></div><p class="mark low">五样性格里变得最多的那一样，单位是标准差</p><p class="lead">${g ? `你挑的三件，有 ${hit} 件在前三。` : ""}${tag("data")} 2023 年有人汇总了 44 项研究、十二万多人。十件大事里，七件找得到一点变化，都不到 0.3；三件没看出稳定的变化。</p><p class="lead">没看出变化，说的是性格的平均分。它不是说这件事不难过，也不是说该多久走出来。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再挑一次" : "先去挑一挑"}</button></div>`
  chart($("#c", host), ctx, board(g))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一条往上走的路，中间有一扇门，写着第一份工作">
  ${part("gr", (p) => p.ink(line(30, 254, 450, 254), "soft"))}
  ${part("path", (p) => p.ink(line(50, 214, 430, 130), "bold"))}
  ${part("bump", (p) => p.ink(curve([50, 214], [150, 192], [236, 173], [260, 128], [340, 104], [430, 84]), "b fat"))}
  ${part("door", (p) => { p.wash(block(222, 90, 40, 84), "b"); p.ink(rect(222, 90, 40, 84) + oval(254, 134, 2), "b bold") })}
  ${part("me", (p) => man(p, 0, 0, 58, "a bold"))}${part("he", (p) => man(p, 0, 0, 58, "bold"))}
  ${part("gap", (p) => p.ink(arrow([444, 128], [444, 88]) , "b bold"))}
  <text class="m b" id="d" x="242" y="78">第一份工作</text><text class="m" x="60" y="280">二十二岁</text><text class="m" x="420" y="280">二十五岁</text>
  <text class="m b" id="q1" x="240" y="34">这件事改变了人</text><text class="m a" id="q2" x="240" y="34">这个年纪本来就在变</text><text class="m" id="q3" x="240" y="34">找一样大、还没上班的人</text>
  <text class="m" id="n1" x="330" y="184">还没上班的</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.4, 18), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), run = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)))
  const k = t < 10 ? run(4, 9) : t < 17 ? run(10.8, 16) : run(18, 22), x = 60 + 350 * k, low = 212 - (x - 60) * 0.221, hop = 44 * Math.max(0, Math.min(1, (x - 225) / 60)), high = low - (t >= 10 && t < 17 ? 0 : hop)
  put(q, "gr", 0, 0); put(q, "path", 0, 0, Math.max(B, C, 0.25)); put(q, "bump", 0, 0, Math.max(A, C)); put(q, "door", 0, 0, 1 - B * 0.8); op("d", 1 - B * 0.8); put(q, "me", x, high); put(q, "he", x - 34, low + 7.5, C); put(q, "gap", 0, 0, C * fade(t, 22)); op("n1", C)
  op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是这件事改变了人，还是本来就在变？</h2><div id="film"></div>${fold("还有第三种：人先变了，事才来", `<p>有条理的人更容易找到工作，心里稳的人更容易谈成恋爱。事情还没发生，两群人就不一样了。</p><p>所以好的研究会在事情发生以前就量一次，再找一群起点差不多的人来比。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "上班三年，人比毕业那会儿有条理多了。" }, { t: 3.6, cap: "第一种解释：上班逼出来的。要准时，要交差，慢慢就成了习惯。" }, { t: 10.2, cap: "第二种解释：二十出头，条理本来就涨得最快。不上班也在涨。" }, { t: 17.2, cap: "怎么分？找一样大、还没上班的人，一起量两次。" }, { t: 22, cap: "两条线都在涨。中间多出来的那截，才算上班的。" }, { t: 27, cap: "可惜那 44 项研究里，三分之二没有找这样一群人。" }] })
}

// ---------- 4 再深一层 ----------
const SIG = new Set(["谈恋爱条理", "结婚好奇", "生孩子外向", "离婚条理", "毕业平稳", "第一份工作条理", "失业平稳", "失业条理"])
function step4(host, ctx) {
  let own = 0.1, ev = 0.15, wide = 0.6
  const did = (w) => { const H = 236, l = 44, r = w - 70, b = 196, y = (v) => b - 40 - (v / 0.7) * 140, a = own + ev; return plot(w, H, L(l, 12, l, b) + L(l, b, r + 14, b) + L(l, y(0), r, y(own), "bold") + L(l, y(0), r, y(a), "b bold") + L(l, y(0), r, y(0), "soft dash") + D(l, y(0), 5) + D(r, y(own), 6) + D(r, y(a), 7, "b") + (a - own > 0.04 ? T(r + 12, y(a) + 5, `+${a.toFixed(2)}`, "hand b", "start") : "") + T(r + 12, y(own) + (a - own > 0.04 ? 7 : 5), `+${own.toFixed(2)}`, "hand", "start") + T(l, 218, "事前", "soft") + T(r, 218, "事后", "soft") + T((l + r) / 2, 26, `两边相减：${ev.toFixed(2)}`, "hand b"), `有这件事的涨 ${a.toFixed(2)}，没这件事的涨 ${own.toFixed(2)}，相减 ${ev.toFixed(2)}`) }
  const job = (w) => { const l = 16, r = w - 16, k = (r - l) / 0.3, g = grow(22, 24.45); return plot(w, 176, T(l, 24, "第一份工作前后，条理涨了 0.28", "hand", "start") + `<rect class="bar off" x="${l}" y="36" width="${(0.276 * k).toFixed(1)}" height="30"/>` + `<rect class="bar a" x="${l}" y="92" width="${(g * k).toFixed(1)}" height="30"/><rect class="bar b" x="${(l + g * k + 2).toFixed(1)}" y="92" width="${((0.276 - g) * k - 2).toFixed(1)}" height="30"/>` + T(l + (g * k) / 2, 113, g.toFixed(2), "paper") + T(l + ((0.276 + g) / 2) * k, 113, (0.276 - g).toFixed(2), "paper") + T(l, 146, "本来就会涨的", "hand a", "start") + T(l + 0.276 * k, 146, "剩下的，才轮到上班", "hand b", "end"), `涨了 0.28，其中约 ${g.toFixed(2)} 是这个年纪本来就会涨的`) }
  const cells = (w) => { const cols = ["平稳", "体谅", "外向", "条理", "好奇"], l = 84, cw = (w - l - 8) / 5, ch = 24; return plot(w, 10 * ch + 62, cols.map((c, j) => T(l + (j + 0.5) * cw, 18, c, "soft")).join("") + EVENTS.map(([n], i) => T(l - 8, 26 + i * ch + 17, n, "soft", "end") + cols.map((c, j) => `<rect class="bar ${SIG.has(n + c) ? "b" : "off"}" x="${(l + j * cw + 1.5).toFixed(1)}" y="${26 + i * ch + 1.5}" width="${(cw - 3).toFixed(1)}" height="${ch - 3}"/>`).join("")).join("") + T(w / 2, 10 * ch + 52, "五十格，八格过了线", "hand b"), "十件事乘五样性格，五十格里八格过线") }
  const mixd = (w) => { const g = rng(9), v = Array.from({ length: 40 }, () => g.norm()), m = v.reduce((a, b) => a + b, 0) / 40, l = 20, s = (w - 40) / 40; return plot(w, 210, L(l, 96, w - l, 96, "soft") + v.map((a, i) => { const d = (a - m) * wide * 34, x = l + (i + 0.5) * s; return L(x, 96, x, 96 - d, d > 0 ? "a bold" : "b bold") + D(x, 96 - d, 3.5, d > 0 ? "a" : "b") }).join("") + T(w / 2, 200, "四十个人，平均正好是零", "hand"), `四十个人，各人差别 ${wide.toFixed(1)}，平均是零`) }
  const figs = [did, job, cells, mixd, did]
  const steps = [
    { f: "事情的作用 = 有这事的变化 − 没这事的变化", s: `${tag("math")} 两群人都在往上走，光看事前事后，会把本来就有的那截也算进来。两次都量，两群都量，变化再相减。两根都拖一拖：橙线看着涨很多，可能大半不归这件事。`, side: slide("o", "本来就会涨多少", 0, 0.4, 0.02, 0.1, "0.10") + slide("e", "这件事另外加多少", 0, 0.4, 0.01, 0.15, "0.15") },
    { f: "0.28 里，有多少是年纪", s: `${tag("math")} 上一题算过，二十出头条理涨得最快。那些研究前后平均隔 2.45 年，从 22 岁算起，本来就会涨约 ${grow(22, 24.45).toFixed(2)}。剩下 ${(0.276 - grow(22, 24.45)).toFixed(2)} 才轮到上班。这是我拿两篇汇总拼着算的，粗略看个大小。` },
    { f: "查了五十格，碰巧也会中两三格", s: `${tag("math")} 十件事乘五样性格，每格都有 5% 碰巧过线，平均 2.5 格。真的过了 8 格，全靠碰巧的机会不到${Math.ceil(atLeast(8, 50, 0.05) * 1000) / 10}%。所以里面有真东西，可是说不准哪两三格是碰巧的。` },
    { f: "平均是零，不等于谁都没变", s: `${tag("math")} 比方说，离开一段坏关系的人松了口气，离开好关系的人难过很久，加起来就抵掉了。拖大一点，平均还是零。${tag("open")} 所以「没看出变化」要小心听：说的是平均，说不了你认识的那个人。`, side: slide("w", "各人差多少", 0, 1, 0.1, 0.6, "0.6") },
    { f: "现在还不清楚的", s: `${tag("open")} 三分之二的研究没有对照的人，有对照的算出来平均小一点，0.09 比 0.10。九成六的样本在西方国家，将近一半是德国。全是自己给自己打分。哪些人会因为一件事变很多，还没找到好用的线索。` },
  ]
  host.innerHTML = `<h2>有没有对照的人，结论差多少</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), two = (v) => v.toFixed(2)
  drag(host, "o", (v) => { own = v; redraw() }, two); drag(host, "e", (v) => { ev = v; redraw() }, two); drag(host, "w", (v) => { wide = v; redraw() }, (v) => v.toFixed(1))
  exercise($("#ex", host), { q: "搬去外地上学的人，独立这项涨了 0.30。留在本地上学的同龄人也涨了 0.12。搬家的作用是多少？", ok: (v) => Math.abs(v - 0.18) < 0.005, right: "0.30 − 0.12 = 0.18。前提是两群人起点差不多。", wrong: "两群人的变化相减。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>变化有，都很小；工作的事比感情的事稳一点</h2><div class="wide" id="ev"></div><p class="mark low">每一类里，多少格过了线</p><div class="verdict">${stamp("redo")}<div><p><b>「经历过大事，人就变了」</b></p><p>${tag("data")} 平均有一点变化，最大的 0.28。毕业、上班这类「往前走」的事，比失去更看得出来，和很多人想的相反。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「上班让人更有条理」</b></p><p>${tag("data")} 0.28，范围 0.09 到 0.46。方向稳，大小说不准，还没扣掉年纪那一份。</p></div></div><p class="lead">同一批研究里，心情和对生活满不满意动得更多，比如谈恋爱以后满意多 0.34。动的是日子的感觉，性格慢得多。</p>${src(["Bühler 等 2023，44 项研究、121,187 人，读了大部分。每件事的数字是事前事后相比，对照组的逐条数字在附录里，没读到。", "图上每件事只画了变得最多的那一样性格。结婚、生孩子的那一条是往下的。", "年纪那一份，是用 Bleidorn 等 2022 的文字拼着算的。", "过线的比例算上了自尊和对生活满不满意两样。"])}`
  chart($("#ev", host), ctx, (w) => { const l = 16, r = w - 60; return plot(w, 150, [["毕业、上班、失业、退休", 0.29, "b"], ["恋爱、结婚、生孩子、分开、去世", 0.19, "a"]].map(([n, v, c], i) => { const y = 26 + i * 64, k = (v / 0.35) * (r - l); return T(l, y, n, "hand", "start") + `<rect class="bar ${c}" x="${l}" y="${y + 10}" width="${k.toFixed(1)}" height="22"/>` + T(l + k + 8, y + 27, `${Math.round(v * 100)}%`, "hand", "start") }).join(""), "工作的事 29%，感情的事 19%") })
}

export default {
  id: "event",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "说「那件事改变了我」以前，先看看同龄人", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); p.ink(line(60, 186, 420, 116), "bold"); p.ink(curve([60, 186], [200, 158], [250, 112], [420, 66]), "b fat"); man(p, 420, 66 + 0, 50, "b bold"); man(p, 384, 124, 50, "bold"); p.wash(block(212, 96, 34, 60), "b"); p.ink(rect(212, 96, 34, 60), "b bold"); p.ink(arrow([444, 116], [444, 76]), "b bold") }, text: "找两三个和你一样大、没经历那件事的人，问问他们这两年变了什么。他们也变了的那部分，多半是年纪。剩下的，才是那件事给你的。", note: "两三个人只够提个醒，算不出数字。这是把「两边相减」搬到生活里，是我的建议。", ask: "一件事以后，平均分没变。能不能说它对谁都没影响？", ans: "不能。有人往上，有人往下，加起来可以正好是零。平均只说得了一群人。" },
}
