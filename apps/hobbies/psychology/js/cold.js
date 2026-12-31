// 冷血的人是怎么回事
import { cut, over, stay, rToD, lap, bayes, pdf } from "./cause.js"
import { gap } from "./saw.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "cold" && r.c != null), many = (c) => { const v = over(c) * 1000; return v >= 10 ? Math.round(v) : +v.toFixed(1) }, share = (c) => pct(over(c), over(c) < 0.1 ? 1 : 0)
const WARN = '<p class="note warn9">这里不能拿来判断自己，也不能拿来判断身边的人。没有自测，图里的人全是编的。</p>'
// 一座山，几条线
function hill(w, lines, { fill = null, H = 210 } = {}) {
  const l = 10, r = w - 10, b = H - 44, x = (v) => l + ((v + 3.2) / 6.6) * (r - l), y = (v) => b - v * (b - 34) * 2.5
  const tail = fill == null ? "" : `<path class="area b" d="M${x(fill).toFixed(1)} ${b}L${Array.from({ length: 31 }, (_, i) => { const v = fill + ((3.4 - fill) * i) / 30; return `${x(v).toFixed(1)} ${y(pdf(v)).toFixed(1)}` }).join("L")}L${x(3.4).toFixed(1)} ${b}Z"/>`
  return tail + L(l, b, r, b) + P(Array.from({ length: 67 }, (_, i) => [x(-3.2 + i * 0.1), y(pdf(-3.2 + i * 0.1))]), "a bold") + lines.map(({ c, c2 = "b", say, up = 0 }) => L(x(c), 30 + up, x(c), b + 5, "bold " + c2) + (say ? T(x(c) + (c > 2.4 ? 4 : 0), 24 + up, say, "hand " + c2, c > 2.4 ? "end" : "middle") : "")).join("") + T(l + 4, b + 22, "很在意别人", "soft", "start") + T(r - 4, b + 22, "一点不在意", "soft", "end")
}

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= 1
  host.innerHTML = `<h2>线画在哪儿，才算「冷血」？</h2>${WARN}<div class="wide" id="c"></div><p class="lead">编一千个人，按「在不在意别人疼不疼」排成一座山。多数人在中间。你来画一条线，线右边的都叫「冷血」。</p><p class="lead" id="n" aria-live="polite"></p><div class="gauge"><label for="g">往右拖更严，往左拖更松</label><input id="g" type="range" min="-1" max="3" step="0.05" value="${now}"></div><div class="row mid"><button type="button" class="main" id="ok">就画在这儿</button></div>`
  const go = chart($("#c", host), ctx, (w) => plot(w, 210, hill(w, [{ c: now }], { fill: now }), `线右边 ${share(now)}`)), tell = () => { $("#n", host).innerHTML = `一千个人里，<b class="b">${many(now)}</b> 个成了「冷血」。` }
  tell(); $("#g", host).oninput = (e) => { now = +e.target.value; go(); tell() }
  $("#ok", host).onclick = () => { addRun(S, save, { id: "cold", at: new Date().toISOString(), c: now }); now = null; ctx.go(2) }
}

// ---------- 2 你的结果 ----------
const RULES = [{ name: "很严的尺：专家面谈，再查记录", v: 0.012, lo: 0, hi: 0.037, c: "b", say: "1.2%" }, { name: "自己填的问卷", v: 0.054, lo: 0.019, hi: 0.095, c: "a", say: "5.4%" }, { name: "合起来", v: 0.045, lo: 0.016, hi: 0.079, c: "soft", say: "4.5%" }]
function step2(host, ctx) {
  const g = runs().at(-1)
  host.innerHTML = `<h2>${g ? `你这条线，圈进了 ${share(g.c)} 的人` : "百分之几的人冷血，看用哪把尺"}</h2><div class="wide" id="c"></div><h3>研究里的几把尺</h3><div class="wide" id="r"></div><p class="lead">${tag("data")} 15 项研究，一万一千多个成年人。人没有变，换一把尺，就从 1.2% 变成 5.4%。每一条线也都很长。</p><p class="lead">一千个人里，严的圈进 12 个，松的圈进 54 个。${g ? `你圈进了 ${many(g.c)} 个。` : ""}谁也没有画错，这座山上本来就没有一道天然的沟。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再画一次" : "先去画一条线"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => plot(w, 236, hill(w, [{ c: cut(0.012), say: "严的" , up: 34 }, { c: cut(0.054), say: "松的", c2: "a", up: 58 }, ...(g ? [{ c: g.c, say: "你的", c2: "ink9" }] : [])], { H: 236 }), `严的线右边 1.2%，松的 5.4%${g ? `，你的 ${share(g.c)}` : ""}`))
  chart($("#r", host), ctx, (w) => rows(w, RULES, { min: 0, max: 0.12, ticks: [0, 0.05, 0.1], axis: "占几成", label: "严的 1.2%，问卷 5.4%，合起来 4.5%" }))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "cold"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const humpy = (p, m, h, s, c) => p.ink(poly(...Array.from({ length: 29 }, (_, i) => { const v = -3 + i * 0.215; return [m + v * s, 220 - h * Math.exp((-v * v) / 2)] })), c + " bold")
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：他们是另一类人，两座山中间有一道沟。另一种：一座山，人人都在上面，只是有人很靠边">
  ${part("ax", (p) => p.ink(line(24, 220, 456, 220), "bold"))}${part("h1", (p) => { humpy(p, 160, 120, 38, "a"); p.text(160, 72, "一般人", "m a") })}${part("h2", (p) => { humpy(p, 382, 44, 20, "b"); p.text(382, 150, "另一类", "m b") })}${part("ditch", (p) => { p.ink(arrow([300, 120], [300, 206]), "bold"); p.text(300, 108, "一道沟", "m") })}
  ${part("one", (p) => { humpy(p, 220, 130, 66, "a"); p.text(220, 62, "一座山", "m a") })}${part("edge", (p) => { p.wash(disc(396, 200, 26, 18), "b"); p.ink(oval(396, 200, 27, 19), "b bold"); p.text(388, 160, "很靠边", "m b") })}<text class="m" id="k" x="240" y="270"></text></svg>`
function pose(t, q) {
  const A = fade(t, 0, 0.6, 9.4), B = fade(t, 10.2, 10.8)
  put(q, "ax", 0, 0); put(q, "h1", 0, 0, A); put(q, "h2", 0, 0, A * fade(t, 1.8, 2.4)); put(q, "ditch", 0, 0, A * fade(t, 4.6, 5.2)); put(q, "one", 0, 0, B); put(q, "edge", 0, 0, fade(t, 12.4, 13))
  q("#k").textContent = t > 5.2 && t < 9.4 ? "要是两类人，中间该很少有人" : t > 14.6 ? "数一数，中间没有沟" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是另一类人，还是山的一头？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>数一数中间有没有人。真有两类人，两座山中间会有一道沟，站在沟里的人很少。只有一座山，从这头到那头是慢慢变少的。</p><p>${tag("data")} 2011 年一篇很长的回顾说，这样去数的研究，多半没找到沟。说找到沟的那几项，做法有毛病。</p><p>${tag("open")} 用脑子和身体的反应来数，做得还不多。</p>`)}`
  player($("#film", host), ctx, { dur: 19, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：他们是另一类人，和一般人不在一座山上。" }, { t: 10, cap: "第二种解释：只有一座山，人人都在上面，有的人很靠边。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let p = 0.012, r = 0.9, a = 0.21
  const slip = (w) => { const c = cut(p); return plot(w, 272, hill(w, [{ c: cut(0.012), c2: "soft" }, { c }], { fill: c }) + T(w / 2, 234, `圈进 ${pct(p, 1)}`, "hand xl b") + T(w / 2, 264, `比 1.2% 那条线，挪了 ${(cut(0.012) - c).toFixed(2)} 格`, "hand"), `圈进 ${pct(p, 1)}，挪了 ${(cut(0.012) - c).toFixed(2)} 格`) }
  const again = (w) => { const v = stay(cut(0.012), r), n = Math.round(v * 12), s = Math.min(48, (w - 20) / 6), x0 = (w - 6 * s) / 2; return plot(w, 236, T(w / 2, 24, "第一次过线的 12 个人，第二次再量", "hand") + Array.from({ length: 12 }, (_, i) => `<circle class="pt ${i < n ? "b" : "none9"}" cx="${(x0 + ((i % 6) + 0.5) * s).toFixed(1)}" cy="${62 + Math.floor(i / 6) * 46}" r="16"/>`).join("") + T(w / 2, 172, `还过线的 ${n} 个`, "hand xl b") + T(w / 2, 210, `两次的合拍程度 ${r.toFixed(2)}`, "hand"), `合拍 ${r.toFixed(2)}：12 个里还过线 ${n} 个，${pct(v, 0)}`) }
  const fear = (w) => rows(w, [{ name: "身体对危险的反应慢一点", v: 0.21, lo: 0.09, hi: 0.32, c: "b", say: "0.21" }, { name: "自己觉得没那么害怕", v: 0.1, lo: -0.07, hi: 0.26, c: "a", say: "0.10" }], { min: -0.5, max: 1, ticks: [0, 0.5, 1], show: String, axis: "和「冷血」的相关", label: "反应 0.21，自己觉得 0.10，区间盖住 0" })
  const lapse = (w) => { const d = rToD(a), l = 10, e = w - 10, b = 150, x = (v) => l + ((v + 3.2) / (6.4 + 2)) * (e - l), y = (v) => b - v * 290, g = (m, c) => P(Array.from({ length: 65 }, (_, i) => [x(m - 3.2 + i * 0.1), y(pdf(-3.2 + i * 0.1))]).filter(([q]) => q <= e), c + " bold"); return plot(w, 238, L(l, b, e, b) + g(0, "a") + g(d, "b") + T(x(-1.5), 40, "一般人", "hand a") + T(Math.min(e - 30, x(d + 1.6)), 40, "分数高的", "hand b") + T(w / 2, 194, `叠在一起的：${pct(lap(d), 0)}`, "hand xl") + T(w / 2, 228, `两座山隔 ${d.toFixed(2)} 格`, "hand"), `相关 ${a.toFixed(2)}：隔 ${d.toFixed(2)} 格，叠 ${pct(lap(d), 0)}`) }
  const cure = (w) => { const g = gap(35, 46, 25, 46), lo = Array.isArray(g) ? g[1] : g.lo, hi = Array.isArray(g) ? g[2] : g.hi; return rows(w, [{ name: "上过那个课的 46 个人", v: 0.77, c: "b" }, { name: "没上过的 46 个人", v: 0.55, c: "a" }, { name: "差多少", v: 0.22, lo, hi, c: "soft", say: `${Math.round(lo * 100)} 到 ${Math.round(hi * 100)} 点` }], { axis: "后来又动手伤人的", label: `上过 77%，没上过 55%，差 ${Math.round(lo * 100)} 到 ${Math.round(hi * 100)} 点` }) }
  const spin = (w) => rows(w, [{ name: "38 项研究里，真的没看到差别的", v: 0.641, c: "b" }, { name: "45 篇综述里，说没看到差别的", v: 0.09, c: "a" }], { axis: "占几成", label: "真的 64%，综述里 9%" })
  const figs = [slip, again, fear, lapse, cure, spin]
  const steps = [
    { f: "从 1.2% 到 4.5%，只挪了半格多", s: `${tag("math")} 把人排成一座钟形的山。圈进 1.2%，线在 2.26；圈进 4.5%，线在 1.70，只差 0.56 格。山边上人本来就少，线动一点，圈进来的人就翻几倍。`, side: slide("p", "圈进百分之几", 0.005, 0.2, 0.001, 0.012, "1.2%") },
    { f: "同一把尺，再量一次呢？", s: `${tag("math")} 尺子会抖。就算两次量得很合拍，0.90，第一次过线的人，第二次也只有一半多还过线。越靠边的线，越经不起抖。所以别用一次的分数，给一个人下定论。`, side: slide("r", "两次有多合拍", 0.5, 0.99, 0.01, 0.9, "0.90") },
    { f: "「他们天生没有害怕」？", s: `${tag("data")} 2016 年的汇总把害怕拆成两样。身体对危险的反应，是弱一点，0.21。可是自己觉得怕不怕，几乎没差，区间盖住了 0。所以是「没那么快看见危险」，不是「没有害怕」。` },
    { f: "0.21 到底有多大？", s: `${tag("math")} 换成两座山，只隔 0.43 格，83% 叠在一起。平均真的差一点，可是从一个人的反应，看不出他是哪一边的。`, side: slide("a", "相关", 0, 0.8, 0.01, 0.21, "0.21") },
    { f: "「治不好，越治越坏」？", s: `${tag("data")} 这话多半来自 1992 年的一项研究，每边只有 46 个人。那个课强迫人参加，后来法院说它像折磨。${tag("data")} 2019 年一项 302 个人的研究里，分数高的人上了课，得到的好处和别人差不多。` },
    { f: "现在还不清楚的", s: `${tag("open")} 「他们的脑子不一样」听得很多。有人把 38 项量脑子形状的研究翻出来重数：64% 的结果没看到差别。可是综述里只提到 9%。没看到的那些，多半没人讲。` },
  ]
  host.innerHTML = `<h2>先问哪把尺，再问哪条线</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "p", (v) => { p = v; redraw() }, (v) => pct(v, 1)); drag(host, "r", (v) => { r = v; redraw() }, (v) => v.toFixed(2)); drag(host, "a", (v) => { a = v; redraw() }, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "一万个人里 120 个真的过了严的那条线。你凭感觉去猜：真的里头猜中八成，别人里头错怪 5%。被你说「冷血」的人里，百分之几真的是？", unit: "%", ok: (v) => Math.abs(v - 16.3) < 0.6, right: "猜中 96 个，错怪 9880 × 5% = 494 个，96 ÷ 590 = 16%。六个里有五个是冤枉的。", wrong: "先算猜中几个，再算另外 9880 个人里错怪了几个。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>有这回事，电影里说得太满</h2>${WARN}<div class="verdict">${stamp("ok")}<div><p><b>「有的人，真的比别人难体会到别人的疼」</b></p><p>${tag("data")} 量得出来，认别人的表情和声音也差一些。是多一点少一点，不像是另一类人。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「他们天生没有害怕」</b></p><p>${tag("data")} 该改成：对危险的反应慢一点。自己觉得怕不怕，没看出差别。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「治不好，越治越坏」</b></p><p>${tag("data")} 没有别的研究重做出「越治越坏」。能帮到多少，好的研究还太少。</p></div></div>${src(["Sanz-García 等 2021，15 项研究，11497 人。读了大部分。各项从 0% 到 21%，差得很远。", "Hoppenbrouwers、Bulten 和 Brazil 2016，害怕拆成两样。读了大部分。", "Dawel 等 2012，26 项研究，1376 人，认表情和声音，不只是害怕和难过。只读了摘要。", "Skeem 等 2011，那篇很长的回顾。读了大部分。", "1992 年那一项和 2019 年那一项，是从 Larsen 2019 讲治疗的文章里读到的。区间是我算的。", "量脑子的那两个数：Jalava 等人，读的是作者写的介绍。", "多数研究的对象是坐过牢的男性，别的人不一定一样。这不是看病的建议。"])}`
}

export default {
  id: "cold",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "别说「他就是这种人」，说他那天做了什么", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 120, 204, 112, "bold"); p.wash(block(76, 34, 100, 38), "b"); p.ink(rect(76, 34, 100, 38), "b bold"); p.text(126, 61, "冷血", "m b"); p.ink(line(66, 26, 188, 82) + line(188, 26, 66, 82), "bold"); p.ink(arrow([196, 130], [250, 130]), "bold"); p.wash(block(268, 60, 172, 122), "a"); p.ink(rect(268, 60, 172, 122), "a bold"); p.text(354, 102, "周二他笑了", "m a"); p.text(354, 132, "没道歉", "m a"); p.ink(line(296, 156, 412, 156), "a") }, text: "「他这个人冷血」，没法核对，也没法改。「周二我摔了，他笑了，没道歉」，可以核对，也可以跟他说。", note: "要是有人一直让你害怕或者受伤，不用先弄清他是哪种人，先离远一点，找信得过的人帮忙。", ask: "「1.2% 的人冷血」和「4.5% 的人冷血」，为什么可以都没说错？", ans: "人是一座山，没有天然的沟。换一把尺、把线挪半格多一点，圈进来的人就从 1.2% 变成 4.5%。所以先问是哪把尺、哪条线。" },
}
