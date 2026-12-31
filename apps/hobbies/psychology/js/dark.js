// 性格里的暗面
import { share, keepers } from "./dig.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "dark")
// 三个编的人，一人一句话
const WHO = [["甲", "一人一半吧，拿多了我心里过不去。", "a"], ["乙", "谁分谁说了算，他也没说不行。", ""], ["丙", "他看着又不缺钱，我多拿点怎么了。", "b"]]
// Moshagen 等 2018，表 4，第二项研究 1094 人：每一样里有几成是那个共同的核
const NINE = [["冷血", 0.75], ["宁可两败俱伤", 0.7], ["爱算计人", 0.69], ["替自己找理由", 0.61], ["只顾自己", 0.59], ["以伤人为乐", 0.58], ["觉得自己该多得", 0.38], ["看重名利", 0.13], ["自恋", 0.12]]

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const got = [5, 5, 5], hit = new Set()
  host.innerHTML = `<h2>十块钱，他和一个陌生人分，会给自己留几块？</h2><p class="lead">陌生人不知道是谁分的，也不能讨价还价。三个人是我编的，照他说的那句话猜。</p><div class="ranks one keep3">${WHO.map(([n, s, c], i) => `<label><span class="bust">${draw(46, 58, (p) => man(p, 23, 56, 52, c + " bold"), { s: i * 5 + 3 })}</span><span>${n}：「${s}」</span><output>？</output><input type="range" min="0" max="10" step="1" value="5" data-i="${i}" aria-label="${n}给自己留几块"></label>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" disabled>猜好了</button></div>`
  $$(".keep3 input", host).forEach((e) => { const i = +e.dataset.i, set = () => { got[i] = +e.value; hit.add(i); e.closest("label").querySelector("output").textContent = `${got[i]} 块`; $("#ok", host).disabled = hit.size < 3 }; e.oninput = set; e.onclick = set; e.onkeydown = (k) => { if (k.key === "Enter") set() } })
  $("#ok", host).onclick = () => { addRun(S, save, { id: "dark", at: new Date().toISOString(), g: [...got] }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
const field = (r, g) => (w) => { const H = 258, l = 42, rr = w - 16, b = 206, x = (v) => l + ((clamp(v, -2.8, 2.8) + 2.8) / 5.6) * (rr - l), y = (v) => b - (v / 10) * (b - 14); return plot(w, H, L(l, 10, l, b) + L(l, b, rr, b) + [0, 5, 10].map((v) => T(l - 8, y(v) + 5, v, "soft", "end")).join("") + keepers(9, 150, r).map(([d, k]) => D(x(d), y(k), 3.6, "a")).join("") + (g ? g.map((v, i) => D(x((i - 1) * 1.6), y(v), 8, "b") + T(x((i - 1) * 1.6), y(v) + (v > 8 ? 26 : -14), WHO[i][0], "hand b")).join("") : "") + T(l, b + 24, "自认很软", "soft", "start") + T(rr, b + 24, "自认很「暗」", "soft", "end") + T(l + 8, 22, "给自己留几块", "soft", "start"), `程序照相关 ${r} 演的一百五十个人${g ? `，你给甲乙丙猜的是 ${g.join("、")}` : ""}`) }
function step2(host, ctx) {
  const g = runs().at(-1)?.g, gap = g ? g[2] - g[0] : 0
  host.innerHTML = `<h2>${!g ? "平均每人留六块左右" : gap >= 5 ? `你给甲和丙，拉开了 ${gap} 块` : gap > 0 ? `你给甲和丙，只差 ${gap} 块` : "你没让丙比甲多拿"}</h2><div class="wide" id="c"></div><p class="mark low">${g ? "橙点是你猜的三个人，" : ""}青点照研究里的相关演，一点一个人</p><p class="lead">${tag("data")} 2018 年一项研究请 1094 个人假想分钱，平均给自己留 59.5%。自认「为了自己可以不管别人」的人，平均多留一点，可是知道了这个，只解释差别的一成半。</p><p class="lead">所以一句话、一份问卷，都猜不准一个人会怎么分。这一题不量你自己，也别拿它去量身边的人。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一次" : "先去猜一猜"}</button></div>`
  chart($("#c", host), ctx, field(0.38, g))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const RING = Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + (i / 9) * 2 * Math.PI; return [240 + 118 * Math.cos(a), 160 + 90 * Math.sin(a)] })
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="九个小圆围成一圈，先连到中间一个核，再变成九张差不多的问卷，最后是两个人真的分钱">
  ${part("ray", (p) => RING.forEach(([x, y]) => p.ink(line(240 + (x - 240) * 0.24, 160 + (y - 160) * 0.3, 240 + (x - 240) * 0.83, 160 + (y - 160) * 0.8), "b")))}
  ${part("core", (p) => { p.wash(disc(240, 160, 27), "cover"); p.wash(disc(240, 160, 26), "b"); p.ink(oval(240, 160, 27), "b fat") })}
  ${part("ring", (p) => RING.forEach(([x, y]) => { p.wash(disc(x, y, 17), "a"); p.ink(oval(x, y, 18), "a bold") }))}
  ${part("same", (p) => RING.forEach(([x, y]) => { p.wash(block(x - 17, y - 20, 34, 40), "s"); p.ink(rect(x - 17, y - 20, 34, 40) + line(x - 10, y - 8, x + 10, y - 8) + line(x - 10, y + 1, x + 10, y + 1) + line(x - 10, y + 10, x + 4, y + 10), "a bold") }))}
  ${part("deal", (p) => { p.ink(line(60, 262, 420, 262), "soft"); man(p, 130, 260, 112, "b bold"); man(p, 350, 260, 112, "bold"); [0, 1, 2, 3, 4, 5].forEach((i) => { p.wash(disc(188 + (i % 3) * 22, 236 - Math.floor(i / 3) * 22, 9), "b"); p.ink(oval(188 + (i % 3) * 22, 236 - Math.floor(i / 3) * 22, 9.5), "b bold") }); [0, 1, 2, 3].forEach((i) => { p.wash(disc(282 + (i % 2) * 22, 236 - Math.floor(i / 2) * 22, 9), "a"); p.ink(oval(282 + (i % 2) * 22, 236 - Math.floor(i / 2) * 22, 9.5), "a bold") }) })}
  <text class="m b" id="n1" x="240" y="166">核</text><text class="m" id="n2" x="240" y="166">问的话差不多</text>
  <text class="m b" id="q1" x="240" y="34">背后有一个共同的核</text><text class="m a" id="q2" x="240" y="34">是问卷彼此太像</text><text class="m" id="q3" x="240" y="34">拿真钱来分，看谁猜得中</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.6, 18.2), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), first = t < 17 ? 1 : 1 - fade(t, 17, 17.5)
  put(q, "ring", 0, 0, first * (1 - B)); put(q, "ray", 0, 0, A); put(q, "core", 0, 0, A); put(q, "same", 0, 0, B); put(q, "deal", 0, 0, C); op("n1", A); op("n2", B); op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是有一个共同的核，还是问卷彼此太像？</h2><div id="film"></div>${fold("九样是哪九样", `<ul class="heaps b">${NINE.map(([n]) => `<li><b>${n}</b></li>`).join("")}</ul><p>名字是我换成大白话的。研究里各有一份问卷，这里不搬题目，也不给你打分。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "自私、算计、冷血、自恋……九样不好的特点，常常一起出现在一个人身上。" }, { t: 3.6, cap: "第一种解释：有一个共同的核。为了自己，别人吃亏也行，还总能找到理由。" }, { t: 10.2, cap: "第二种解释：九份问卷问的话本来就差不多，当然一起高、一起低。" }, { t: 17.2, cap: "怎么分？别再问话了。拿真钱来分，再看有没有人偷偷多报。" }, { t: 22, cap: "883 个人真的分了。那个核猜得中一点点，九样里剩下的几乎都没用。" }, { t: 27, cap: "所以不全是问卷的把戏。可是只有一点点，远没有问话时那么大。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let k = 9, r = 0.5
  const pie = (w) => { const v = share(k, r), l = 16, rr = w - 16, n = k, s = (rr - l) / n; return plot(w, 214, T(w / 2, 24, `一个方向装下 ${(v * 100).toFixed(1)}%`, "hand b xl") + `<rect class="bar b" x="${l}" y="44" width="${(v * (rr - l) - 1).toFixed(1)}" height="40"/><rect class="bar off" x="${(l + v * (rr - l) + 1).toFixed(1)}" y="44" width="${Math.max(0, (1 - v) * (rr - l) - 1).toFixed(1)}" height="40"/>` + Array.from({ length: n }, (_, i) => `<rect class="bar a" x="${(l + i * s + 2).toFixed(1)}" y="118" width="${(s - 4).toFixed(1)}" height="40"/>`).join("") + T(l, 184, `${n} 样，本来各占一份`, "hand a", "start") + T(l, 206, `要是互不相干，一个方向只装得下 ${(100 / n).toFixed(0)}%`, "soft", "start"), `${n} 样两两相关 ${r.toFixed(2)}，一个方向装下 ${(v * 100).toFixed(1)}%`) }
  const nine = (w) => { const l = Math.min(132, w * 0.4), rr = w - 48; return plot(w, NINE.length * 30 + 8, NINE.map(([n, v], i) => { const y = 6 + i * 30, d = v * (rr - l); return T(l - 8, y + 17, n, "soft", "end") + `<rect class="bar off" x="${l}" y="${y}" width="${(rr - l).toFixed(1)}" height="22"/><rect class="bar ${v > 0.5 ? "b" : "a"}" x="${l}" y="${y}" width="${d.toFixed(1)}" height="22"/>` + T(rr + 6, y + 17, Math.round(v * 100) + "%", "hand", "start") }).join(""), NINE.map(([n, v]) => `${n} ${Math.round(v * 100)}%`).join("；")) }
  const cash = (w) => rows(w, [{ name: "假想分钱，1094 人", v: 0.38, c: "a", say: "0.38" }, { name: "真的分钱，883 人", v: 0.17, c: "b", say: "0.17" }], { max: 0.6, ticks: [0, 0.3, 0.6], show: (v) => v, gap: 64, label: "假想分钱 0.38，真的分钱 0.17" })
  const twin = (w) => rows(w, [{ name: "体谅量得窄一点", v: 0.64, c: "a", say: "−0.64" }, { name: "体谅量得全一点", v: 0.9, c: "b", say: "−0.90" }], { ticks: [0, 0.5, 1], show: (v) => (v ? "−" + v : 0), gap: 64, label: "那个核和体谅的相关：量得窄 −0.64，量得全 −0.90" })
  const figs = [pie, nine, cash, twin, cash]
  const steps = [
    { f: `装下几成 = ${frac("1 + (k − 1) × r", "k")}`, s: `${tag("math")} 一楼数维度用过它。k 样特点两两相关 r，第一个方向能装下这么多。九样、0.5，一个方向就装下 55.6%。可是装得下不等于真的有一个东西在那里：任何一堆互相有点像的东西，都会算出一个大方向。`, side: slide("r", "两两相关 r", 0, 0.9, 0.05, 0.5, "0.50") + slide("k", "几样 k", 3, 12, 1, 9) },
    { f: "九样不是一样「黑」", s: `${tag("data")} 冷血里有 75% 是那个核，自恋只有 12%。所以「自恋的人都坏」站不住：自恋的大半，和「不管别人死活」没关系。` },
    { f: "嘴上 0.38，真钱 0.17", s: `${tag("data")} 问「假如有十块钱你怎么分」，相关 0.38；真拿钱出来分，掉到 0.17，只解释差别的 3%。${tag("math")} 自己填的问卷和自己说的答案，本来就容易一起往一边偏。换成真做的事，这层水分就挤掉了。` },
    { f: "这个核，是新东西吗", s: `${tag("open")} 上一层「坚毅」那题的老问题又来了。有人说它只是「体谅」倒过来。体谅量得窄，相关 −0.64，像两样；量得全，−0.90，几乎是同一样。提出它的人不同意，两边还在写文章吵。` },
    { f: "现在还不清楚的", s: `${tag("open")} 算一个还是算几个，看你先收进来哪几样。几乎都是人自己填的，谁会老实承认自己坏？也不知道这个核会不会变、怎么来的。「冷血的人是怎么回事」，留到犯罪心理学那一站再往下挖。` },
  ]
  host.innerHTML = `<h2>装得下，算不算真有一个核</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "r", (v) => { r = v; redraw() }, (v) => v.toFixed(2)); drag(host, "k", (v) => { k = v; redraw() })
  exercise($("#ex", host), { q: "四样特点，两两相关都是 0.4。一个方向能装下百分之几？", unit: "%", ok: (v) => Math.abs(v - 55) < 0.6 || Math.abs(v - 0.55) < 0.006, right: "(1 + 3 × 0.4) ÷ 4 = 0.55，55%。互不相干的话是 25%。", wrong: "k 是 4，r 是 0.4，代进第一条式子。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>重叠很多，算一个还是几个还在争</h2><div class="verdict">${stamp("cond")}<div><p><b>「几种坏，背后有一个共同的核」</b></p><p>${tag("data")} 四项研究约 2500 人，九样彼此相关从 0.1 到 0.8 都有，合得出一个核。它也猜得中一点真的行为。算不算新东西，没定。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「学会这几招，一眼认出坏人」</b></p><p>${tag("data")} 连正经问卷碰上真钱，也只猜中差别的 3%。凭几句话、几个表情，更没有根据。</p></div></div><p class="lead">真有人在伤害你，要看的是他做了什么，不是他算哪一型。先离远一点，找信得过的人帮忙。</p>${src(["Moshagen 等 2018，读了大部分，第四项研究和最后的讨论没读到。「一成半」是 0.38 的平方。", "「有人说只是体谅倒过来」：Vize 和 Lynam 2020 的评论，读了。−0.64 是对方的数，−0.90 是他们自己的数。", "Muris 等 2017，只读了摘要，也说几样分不太开，大多是自己填、只量一次。", "甲乙丙三句话是我编的。散点图是程序照 0.38 演的，留钱的散开程度是我设的。"])}`
}

export default {
  id: "dark",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "说那件事，别给人安一个名字", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 120, 204, 116, "a bold"); man(p, 372, 204, 116, "bold"); p.wash("M160 42H300V94H194L176 112V94H160Z", "a"); p.ink(poly([160, 42], [300, 42], [300, 94], [194, 94], [176, 112], [176, 94], [160, 94], [160, 42]), "a bold"); p.text(230, 74, "这次你多拿了", "m a"); p.ink(rect(340, 40, 64, 30), "soft dash"); p.text(372, 60, "坏人", "m soft"); p.ink(line(336, 74, 408, 36), "b fat") }, text: "有人占了你便宜，说「这次你多拿了两块，我不舒服」，别说「你这人真自私」。前一句他能改，后一句他只能吵。要是一次又一次都这样，就少跟他分东西。", note: "这是我的建议，不是研究里试过的做法。", ask: "五份问卷互相都有 0.5 的相关。能说背后一定有一个共同的东西吗？", ans: "不能。算得出一个大方向，不等于真有一个东西。可能是问的话太像，也可能是互相带着走。下一题就讲这个。" },
}
