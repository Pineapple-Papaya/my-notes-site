// 见多了就顺眼
import { TIMES, parade, rToD, beat, like, peak, quad } from "./sway.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

// 十二个没有意思的图形，100 × 100
const SHAPE = [
  () => line(20, 28, 80, 24) + curve([50, 26], [40, 60], [22, 82]) + line(52, 50, 80, 78),
  () => curve([24, 22], [78, 30], [30, 54], [74, 80]) + line(20, 82, 44, 74),
  () => oval(38, 38, 17) + line(54, 48, 80, 80) + line(22, 78, 62, 70),
  () => line(30, 18, 30, 82) + curve([30, 30], [74, 26], [70, 56], [32, 58]) + line(62, 66, 80, 84),
  () => poly([20, 74], [40, 24], [58, 70], [80, 28]) + line(26, 86, 74, 84),
  () => curve([76, 24], [28, 20], [24, 74], [74, 78]) + line(46, 50, 82, 50) + line(60, 38, 60, 62),
  () => line(18, 40, 82, 34) + line(36, 18, 30, 82) + curve([60, 36], [76, 62], [54, 84]),
  () => poly([50, 16], [80, 46], [50, 60], [22, 44], [50, 16]) + line(50, 60, 44, 86),
  () => curve([20, 30], [50, 12], [80, 32]) + line(50, 22, 50, 66) + oval(50, 76, 11),
  () => line(22, 22, 76, 80) + curve([72, 20], [58, 44], [24, 56]) + line(24, 78, 46, 82),
  () => rect(26, 24, 30, 26) + line(56, 50, 78, 50) + curve([42, 50], [44, 74], [78, 82]),
  () => curve([26, 80], [18, 40], [50, 20], [80, 42], [62, 66], [44, 52]) + line(68, 74, 82, 86),
]
const glyph = (i, dot) => draw(100, 100, (p) => { p.ink(SHAPE[i](), "bold"); if (dot) p.raw('<circle class="pt b" cx="88" cy="14" r="7"/>') }, { s: i * 7 + 3 })
const runs = () => S().runs.filter((r) => r.id === "often")
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let id = 0, gone = false
  ctx.end(() => { gone = true; clearTimeout(id) })
  const start = () => {
    host.innerHTML = `<h2>橙点出现了几次？</h2><div class="glyphs demo">${[0, 4, 8].map((i) => `<i>${glyph(i, i === 4)}</i>`).join("")}</div><p class="lead">屏幕上会一个接一个闪过陌生的图形，有几次右上角带一个橙点。你只管数橙点，图形不用记。</p><div class="row mid"><button type="button" class="main" id="go">开始数，约 1 分钟</button></div>`
    $("#go", host).onclick = show
  }
  const show = () => {
    const { times, list } = parade()
    let k = -1
    host.innerHTML = `<h2>数橙点</h2><div class="glyphs one"><i id="g"></i></div><div class="clock"><u></u></div><div class="row mid"><button type="button" class="plain" id="stop">先停下</button></div>`
    const box = $("#g", host), bar = $(".clock u", host)
    $("#stop", host).onclick = () => { clearTimeout(id); start() }
    const next = () => {
      if (gone) return
      if (document.hidden) { id = setTimeout(next, 500); return } // 切走就等着
      if (++k >= list.length) return count(times)
      box.innerHTML = glyph(list[k].i, list[k].dot); bar.style.width = `${((k + 1) / list.length) * 100}%`
      id = setTimeout(() => { if (gone) return; box.innerHTML = ""; id = setTimeout(next, 150) }, 620)
    }
    id = setTimeout(next, 500)
  }
  const count = (times) => {
    host.innerHTML = `<h2>橙点出现了几次？</h2><div class="row mid" id="nums">${[7, 8, 9, 10, 11].map((n) => `<button type="button" data-n="${n}">${n}</button>`).join("")}</div>`
    $$("[data-n]", host).forEach((b) => (b.onclick = () => rate(times, +b.dataset.n)))
    $("[data-n]", host).focus({ preventScroll: true })
  }
  const rate = (times, said) => { // 十二个图形打乱，一个个打分
    const order = [...Array(12).keys()].sort(() => Math.random() - 0.5), got = Array(12).fill(0)
    let k = 0
    const ask = () => {
      host.innerHTML = `<h2>${k ? "" : "再帮个忙："}这个图形，看着顺眼吗？</h2><div class="glyphs one"><i>${glyph(order[k])}</i></div><div class="sevens" role="group" aria-label="1 很不顺眼，7 很顺眼">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button type="button" data-n="${n}">${n}</button>`).join("")}</div><p class="ends"><span>很不顺眼</span><span>第 ${k + 1} 个，共 12 个</span><span>很顺眼</span></p>`
      $$("[data-n]", host).forEach((b) => (b.onclick = () => { got[order[k]] = +b.dataset.n; if (++k < 12) ask(); else { addRun(S, save, { id: "often", at: new Date().toISOString(), times, got, said }); ctx.go(2) } }))
      $('[data-n="4"]', host).focus({ preventScroll: true })
    }
    ask()
  }
  start()
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), by = g ? TIMES.map((t) => mean(g.got.filter((_, i) => g.times[i] === t))) : null, up = by ? mean(by.slice(3)) - mean(by.slice(0, 3)) : 0
  const head = !g ? "陌生的东西，见几次就顺眼一点" : up >= 0.5 ? "见得多的图形，你看着更顺眼" : up <= -0.5 ? "见得多的，你反而看腻了" : "见得多和见得少，你给的分差不多"
  host.innerHTML = `<h2>${head}</h2>${g ? `<p class="reveal">橙点是用来分你的神的，一共 9 次，你数了 ${g.said} 次。真正在变的，是每个图形出现几次。</p><div class="wide" id="me"></div><p class="lead">见过 5 次以上的，比见过 2 次以下的，平均${up >= 0 ? "高" : "低"} ${Math.abs(up).toFixed(1)} 分。每种次数只有两个图形，一个人的线会乱跳。</p><div class="shelf" id="shelf"></div>` : ""}<h3>1968 年就有人这么试</h3><div class="wide" id="old"></div><p class="lead">${tag("data")} 不认识的词、仿汉字的图形、陌生人的照片，见得越多，打分越高。前几次涨得快，后面越来越慢。图只画形状，原文没有写出每一点的数。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再来一次" : "先去数橙点"}</button></div>`
  if (g) {
    chart($("#me", host), ctx, (w) => { const H = 236, l = 34, r = w - 14, b = 184, x = (i) => l + 16 + (i / 5) * (r - l - 32), y = (v) => 14 + ((7 - v) / 6) * (b - 14); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [1, 4, 7].map((v) => T(l - 8, y(v) + 5, v, "soft", "end")).join("") + TIMES.map((t, i) => T(x(i), b + 22, t, "soft")).join("") + T(r, 228, "见过几次", "soft", "end") + g.got.map((v, i) => D(x(TIMES.indexOf(g.times[i])), y(v), 4, "soft")).join("") + P(by.map((v, i) => [x(i), y(v)]), "b bold") + by.map((v, i) => D(x(i), y(v), 6.5, "b")).join(""), "你给不同次数的图形打的分") })
    $("#shelf", host).innerHTML = [...g.got.keys()].sort((a, b) => g.times[a] - g.times[b]).map((i) => `<i>${glyph(i)}<span>${g.times[i]} 次</span></i>`).join("")
  }
  chart($("#old", host), ctx, (w) => { const H = 176, l = 24, r = w - 16, b = 130, n = [0, 1, 2, 5, 10, 25], x = (i) => l + 14 + (i / 5) * (r - l - 28); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + n.map((v, i) => T(x(i), b + 22, v, "soft")).join("") + P(n.map((v, i) => [x(i), b - 20 - (i / 5) * 84]), "a bold") + T(l + 10, 24, "更喜欢", "a", "start") + T(r, 172, "见过几次，间隔越来越大", "soft", "end"), "见过的次数越多，打分越高，横轴间隔越来越大") })
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const face = (p, c, k) => { p.wash(disc(0, 0, 30), c); p.ink(oval(0, 0, 31) + oval(-11, -6, 2.4) + oval(11, -6, 2.4) + (k ? curve([-13, 9], [0, 19], [13, 9]) : line(-10, 12, 10, 12)), c + " bold") }
function film() {
  const lane = (k, y, c, name) => part("a" + k, (p) => { p.ink(line(110, y + 36, 440, y + 36), "soft") }) + part("g" + k, (p) => { p.at(0, 0, 0.56, () => p.ink(SHAPE[3](), "bold")) }) + part("f" + k, (p) => face(p, c, false)) + part("h" + k, (p) => face(p, c, true)) + `<text class="m ${c}" id="t${k}" x="276" y="${y + 62}">${name}</text>`
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：看着省力，或者没出过坏事">
  ${lane("A", 70, "a", "看着省力，当成了喜欢")}${lane("B", 212, "b", "见了几次都没事，放心了")}
  ${[0, 1, 2, 3].map((i) => part("w" + i, (p) => p.ink(curve([0, 0], [14, i % 2 ? 22 : -22], [30, 0], [46, i % 2 ? -18 : 18], [60, 0]), "a bold"))).join("")}
  ${part("way", (p) => p.ink(line(0, 0, 200, 0), "a fat"))}
  ${[0, 1, 2].map((i) => part("s" + i, (p) => { p.wash("M0 -20L17 -13V4Q15 18 0 24Q-15 18 -17 4V-13Z", "b"); p.ink(poly([0, -21], [18, -14], [18, 4]) + curve([18, 4], [14, 18], [0, 25]) + curve([0, 25], [-14, 18], [-18, 4]) + poly([-18, 4], [-18, -14], [0, -21]) + poly([-7, 1], [-1, 8], [9, -7]), "b bold") })).join("")}
  ${["lA", "lB"].map((id) => part(id, (p) => { p.wash(block(-50, -17, 100, 34), "s"); p.ink(rect(-51, -18, 102, 36), "bold"); p.raw('<text class="m" x="0" y="7">这个见过</text>') })).join("")}</svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const A = fade(t, 0.2), B = fade(t, 10), easy = mix(t, 5, 8.6), test = fade(t, 18.4), off = mix(t, 21, 22.4), ok = mix(t, 14.6, 15.6)
  ;[["A", 70, A, easy * (1 - off)], ["B", 212, B, ok]].forEach(([k, y, v, h]) => { put(q, "a" + k, 0, 0, v); put(q, "g" + k, 384, y - 30, v); put(q, "f" + k, 66, y, v * (1 - h)); put(q, "h" + k, 66, y, v * h) })
  q("#tA").setAttribute("opacity", fade(t, 4).toFixed(3)); q("#tB").setAttribute("opacity", B.toFixed(3))
  for (let i = 0; i < 4; i++) put(q, "w" + i, 116 + i * 62, 70, A * (1 - easy)) // 头几次，弯弯绕绕才认出来
  put(q, "way", 140, 70, A * easy)
  for (let i = 0; i < 3; i++) put(q, "s" + i, 166 + i * 66, 210, fade(t, 11.4 + i))
  put(q, "lA", 412, 30, test); put(q, "lB", 412, 172, test)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是真喜欢，还是认着省力？</h2><div id="film"></div>${fold("不知道自己看过，也行吗", `<p>1980 年有人把图形闪得极快，快到没人说得清看没看过，24 个人里多数还是更喜欢闪过的那个。这件事让这种现象出了名。</p><p>2013 年用别的办法让 1005 个学生看不见图形：看得见的变顺眼了，看不见的到底有没有用，两次实验结果不一样。</p>`)}`
  player($("#film", host), ctx, { dur: 31, svg: film(), tick: pose, marks: [{ t: 0, cap: "头一回见，脑子要绕几道弯才认得清。" }, { t: 3.8, cap: "第一种解释：见多了，一眼就认出来。省力的感觉，被当成了喜欢。" }, { t: 9.8, cap: "第二种解释：见了几次都没出坏事，警惕慢慢放下了。" }, { t: 18, cap: "怎么分？让他认出来：这个我刚才见过。" }, { t: 20.8, cap: "第一种会想：原来顺是因为见过，那要扣掉一点。第二种不受影响。" }, { t: 25.4, cap: "1989 年的综合：越容易认出来的，效应越小，偏向第一种。后来也有相反的结果，还没定。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let dull = 1, no = 0
  const one = (w) => rows(w, [{ name: "随便抽一个见得多的，更喜欢它", v: beat(rToD(0.26)), c: "a", say: "65%" }, { name: "没有这回事的时候", v: 0.5, c: "soft", say: "50%" }], { min: 0.4, max: 0.8, ticks: [0.4, 0.5, 0.6, 0.7, 0.8], label: "65% 对 50%" })
  const axes = (w, body, label, xs = [0, 10, 20, 40, 60]) => { const H = 230, l = 30, r = w - 14, b = 180, x = (n) => l + (n / 60) * (r - l), y = (v) => b - v * 150; return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + xs.map((v) => T(x(v), b + 22, v, "soft", v === 60 ? "end" : "middle")).join("") + T(l + 6, 20, "顺眼", "soft", "start") + T(r, 224, "见过几次", "soft", "end") + body(x, y), label) }
  const ns = Array.from({ length: 121 }, (_, i) => i / 2)
  const two = (w) => axes(w, (x, y) => { const d = dull / 100, p = Math.min(60, peak(d)); return P(ns.map((n) => [x(n), y(like(n, 0))]), "a dash") + P(ns.map((n) => [x(n), y(Math.max(-0.02, like(n, d)))]).filter(([, v]) => v <= 183), "b bold") + (d ? D(x(p), y(like(p, d)), 7, "b") + T(Math.max(130, Math.min(w - 70, x(p) + 24)), Math.min(176, y(like(p, d)) + 28), `第 ${p.toFixed(0)} 次最顺眼`, "hand b") : "") + T(w - 16, y(1) - 6, "只有越看越顺", "a", "end") }, `腻得${dull}，最高点在第 ${peak(dull / 100).toFixed(0)} 次`)
  const slow = (w) => axes(w, (x, y) => P(ns.map((n) => [x(n), y(like(n, 0))]), "a bold") + [[0, 1], [5, 6], [20, 21]].map(([a, b], i) => { const g = like(b, 0) - like(a, 0); return D(x(a), y(like(a, 0)), 6, "b") + T(x(a) + 14, y(like(a, 0)) + [-2, 24, 26][i], `多见一次 +${(g * 100).toFixed(1)}`, "b", "start") }).join(""), "第一次多见涨 11.8，第二十次以后只涨 1.0")
  const trap = (w) => { const top = 30, pts = Array.from({ length: top + 1 }, (_, i) => [i, like(i, no / 100)]), f = quad(pts), H = 236, l = 30, r = w - 14, b = 184, x = (n) => l + (n / 40) * (r - l), y = (v) => b - v * 150, xs = Array.from({ length: 81 }, (_, i) => i / 2); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [0, 10, 20, 30, 40].map((v) => T(x(v), b + 22, v, "soft", v === 40 ? "end" : "middle")).join("") + `<rect class="bar" x="${x(30)}" y="14" width="${x(40) - x(30)}" height="${b - 14}"/>` + T(x(35), b - 10, "没量过", "soft") + pts.filter((_, i) => i % 2 === 0).map(([n, v]) => D(x(n), y(v), 3.6, "a")).join("") + P(xs.map((n) => [x(n), y(f.at(n))]), "b bold") + L(x(f.top), y(f.at(f.top)), x(f.top), b, "b dash") + T(x(f.top) - 8, 150, `二次曲线在 ${f.top.toFixed(0)} 拐弯`, "b", "end") + T(r, 230, "青点是真的，橙线是拟合的", "soft", "end"), `真实的点一直在涨，二次曲线却在第 ${f.top.toFixed(0)} 次拐弯`) }
  const bf = (w) => rows(w, [["闪 0.1 秒", 79.35], ["闪 0.5 秒", 48.3], ["看 1 秒", 33.36], ["看 1 秒，只见 1 或 3 次", 16.41]].map(([name, v]) => ({ name, v, c: "soft", say: `${Math.round(v)} 倍` })), { min: 0, max: 100, ticks: [0, 25, 50, 75, 100], show: (v) => v, axis: "支持「没有效果」的倍数", label: "79，48，33，16 倍" })
  const figure = (w, i) => [one, slow, two, trap, bf, bf][i](w)
  const steps = [
    { f: "r = 0.26 → d = 0.54 → 65%", s: `${tag("data")} 1989 年综合了 208 个实验，相关是 0.26，平方只有 0.07，只解释了 7% 的差别。换成好懂的话：两样东西里，你更喜欢见得多的那个，机会是 65%。` },
    { f: `顺眼 = 1 − e<sup>−n ÷ 8</sup>`, s: `${tag("math")} 先只算「越看越顺」。第一次多见涨 11.8，见过二十次以后再多一次只涨 1.0。所以老实验的横轴要用 1、2、5、10、25。这里的 8 是随手挑的，只看形状。` },
    { f: `再减去腻：顺眼 = 1 − e<sup>−n ÷ 8</sup> − 腻 × n`, s: "顺来得快，会停；腻来得慢，不停。两股力相减，就先升后降。2017 年的综合拟合了 268 条曲线，图片是这个样子，声音不是。拖一拖，看最高点怎么挪。", side: slide("d", "有多容易腻", 0, 4, 0.2, 1, "1.0") },
    { f: "最高点 = −b ÷ (2c)，小心它是假的", s: `二次曲线 a + bn + cn² 只要 c 是负的，就一定有个拐弯。可是一直在涨、只是越涨越慢的点，拟合出来 c 也是负的。青点从没掉过，橙线照样拐弯。要说「看多了会腻」，得真的量到掉下来的那一段。`, side: slide("n", "真的有多腻", 0, 2, 0.2, 0, "0.0") },
    { f: "没看出效果，和有证据说没效果", s: `${tag("data")} 2022 年用陌生人的脸做了四次，每次九十多人，见 1 到 7 次，喜欢的程度没变。它用的算法能反过来算：数据支持「没有效果」是支持「有效果」的 16 到 79 倍。` },
    { f: "现在还在争什么", s: `${tag("open")} 脸为什么没重做出来？也许 7 次太少，也许脸本来就容易认，也许早年的效应算大了。到底要不要察觉得到，也没定。` },
  ]
  host.innerHTML = `<h2>越看越顺，和越看越腻</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "d", (v) => { dull = v; redraw() }, (v) => v.toFixed(1)); drag(host, "n", (v) => { no = v; redraw() }, (v) => v.toFixed(1))
  exercise($("#ex", host), { q: "拟合出来：顺眼 = 0.6 × n − 0.01 × n²。第几次最顺眼？", unit: "次", ok: (v) => v === 30, right: "0.6 ÷ (2 × 0.01) = 30。再问一句：有没有真的量到 30 次以后？", wrong: "用 −b ÷ (2c)，b 是 0.6，c 是 −0.01。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>老结果很多，脸的新结果不听话</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 1968 到 1987 年有 208 个实验，合起来是 0.26。2017 年把 81 篇文章的 268 条曲线合起来，先升后降。</p><p>2022 年用脸做的四次，都没有看到。</p></div></div><p class="lead">要写清条件：本来陌生的、简单的图形最明显；一开始就讨厌的，多见可能更讨厌。</p>${src(["Zajonc 1968，读了全文的大部分。每一点的平均数只画在图里，没有写出来。", "Bornstein 1989，看的是介绍。", "Montoya 等 2017，只读了摘要。摘要没有给最高点在第几次，有一篇引用它的论文说大约 60 次。", "Chow 等 2022，四次实验，每次 92 到 96 人，读了全文。", "Kunst-Wilson 和 Zajonc 1980、de Zilva 等 2013，看的是介绍。", "「顺」和「腻」相减的式子是这里自己写的，用来帮忙想。这个想法本身很早就有人提。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "1968 到 1987 年，208 个实验", v: 0.26, c: "a", say: "0.26" }, { name: "2022 年，四次看脸", v: 0.03, c: "b", say: "最多 0.03" }], { min: 0, max: 0.5, ticks: [0, 0.1, 0.2, 0.3, 0.4], show: (v) => v, axis: "见过几次和喜欢的相关", label: "老实验 0.26，看脸的四次最多 0.03" }))
}

export default {
  id: "often",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看着顺眼，先问是不是见多了", art: (p) => { [0, 1, 2, 3].forEach((i) => { const x = 34 + i * 84; p.wash(block(x, 40, 62, 82), i === 3 ? "b" : "s"); p.ink(rect(x, 40, 62, 82), i === 3 ? "b bold" : ""); p.at(x + 11, 50, 0.4, () => p.ink(SHAPE[i === 1 ? 5 : 3](), i === 3 ? "b bold" : "bold")) }); man(p, 420, 206, 104, "a bold"); p.ink(line(20, 210, 460, 210), "soft"); p.ink(arrow([400, 116], [370, 146], [326, 132]), "a") }, text: "买东西挑了天天刷到的牌子，选课挑了总听人提起的名字，先停一下：我说得出它好在哪吗？说不出，多半只是见得多。", note: "从实验推出来的提醒，没有单独查它有没有用。", ask: "陌生的图形为什么见几次就顺眼？为什么拟合出拐弯，还不能说看多了会腻？", ans: "一种说法是认着省力，被当成喜欢；另一种是见了几次都没事，放心了。一直涨、越涨越慢的点，二次曲线也会拐弯，要真的量到掉下来才算。" },
}
