// 人情和面子
import { least, keep, cheat, meet, forgive, sponge, DIST, CITY, RURAL, FIT, spare } from "./pair.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const TIE = ["家人", "熟人", "生人"], WAY = ["不算账，需要就给", "记在心里，下回还", "按规矩，算清楚"], SHORT = ["不算账", "记着还", "算清楚"]
const gift = (p, x, y, k, c) => p.at(x, y, k, () => { p.wash(block(-18, -13, 36, 27), c); p.ink(rect(-19, -14, 38, 29) + line(0, -14, 0, 15) + line(-19, -4, 19, -4), c + " bold"); p.ink(curve([0, -14], [-13, -25], [-3, -26], [0, -14]) + curve([0, -14], [13, -25], [3, -26], [0, -14]), c + " bold") })
// [和你是什么人, 场面, 三个选项各怎么说]
const SCENE = [
  [0, "表弟要补考，想让你每周给他讲两次题。", ["讲，讲到他考过为止", "讲，记着，以后有事也找他", "讲可以，先说好讲几次"]],
  [1, "室友帮你搬了一下午宿舍，累得够呛。", ["谢一声就好，都是自己人", "这情记下了，找机会还他", "按搬家的价，当场转给他"]],
  [2, "卖二手书给没见过的人，他说手头紧，想再便宜三十。", ["他难就便宜给他", "便宜，就当交个朋友", "该多少是多少"]],
  [1, "老同学没干活，想在小组作业上添个名字。", ["添上，他正需要", "添，不好驳他面子", "不添，谁做的写谁"]],
  [0, "爸妈先替你垫了一笔培训的钱。", ["收下，一家人不说这个", "收下，以后在别的事上还", "写清楚，哪天还多少"]],
]
const runs = () => S().runs.filter((r) => r.id === "favor")

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const got = []
  host.innerHTML = `<h2>五件小事，你会怎么办？</h2><div class="wide">${draw(480, 170, (p) => { man(p, 130, 164, 104, "a bold"); man(p, 350, 164, 104, "b bold"); gift(p, 240, 92, 1.3, "b"); p.ink(arrow([176, 96], [206, 94]) + arrow([274, 94], [306, 96]), "bold"); p.ink(line(40, 166, 440, 166), "soft") }, { cls: "go", label: "两个人之间递着一份礼物" })}</div><p class="lead">没有标准答案，按平时会做的选。</p><div class="row mid"><button type="button" class="main" id="go">看第一件</button></div>`
  const ask = () => {
    const k = got.length, [tie, text, ways] = SCENE[k]
    host.innerHTML = `<h2 tabindex="-1">${text}</h2><p class="lead">第 ${k + 1} 件，共 5 件</p><div class="paths">${ways.map((w, i) => `<button type="button" data-i="${i}">${w}</button>`).join("")}</div>`
    $("h2", host).focus({ preventScroll: true })
    $$(".paths button", host).forEach((b) => (b.onclick = () => { got.push(+b.dataset.i); if (got.length < 5) ask(); else { addRun(S, save, { id: "favor", at: new Date().toISOString(), got }); ctx.go(2) } }))
  }
  $("#go", host).onclick = ask
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)?.got, hit = g ? g.filter((v, i) => v === SCENE[i][0]).length : 0
  host.innerHTML = `<h2>${!g ? "对家人、熟人、生人，用的是三本账" : `五件里，有 ${hit} 件和「三本账」的说法一样`}</h2><div class="wide" id="me"></div><p class="lead">1987 年，台湾的心理学家黄光国说，中国人心里有三本账：家人按需要，熟人讲人情，生人讲公平。${g ? "和它不一样，也不是错。" : ""}</p><h3>越远的人，越舍不得让</h3><div class="wide" id="far"></div><p class="lead">${tag("data")} 2015 年，98 个浙江大学的学生。让自己少拿一点，对方就能得 130 块。最亲的人，愿意让掉约 130；陌生人，城里长大的让 9 块，乡下长大的让 24 块。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再选一次" : "先去选五件"}</button></div>`
  chart($("#me", host), ctx, (w) => { const l = 62, r = w - 10, c = (r - l) / 3, H = 214, y = (i) => 62 + i * 54; return plot(w, H, SHORT.map((s, i) => T(l + c * (i + 0.5), 24, s, "hand")).join("") + TIE.map((t, i) => T(8, y(i) + 6, t, "hand", "start") + `<rect class="bar cellbox" x="${l + c * i + 4}" y="${y(i) - 22}" width="${c - 8}" height="44"/>` + L(l, y(i) + 27, r, y(i) + 27, "off")).join("") + (g ? TIE.map((_, t) => [0, 1, 2].map((v) => { const n = SCENE.filter((s, i) => s[0] === t && g[i] === v).length; return Array.from({ length: n }, (_, k) => D(l + c * (v + 0.5) + (k - (n - 1) / 2) * 22, y(t), 8, "b")).join("") }).join("")).join("") : "") + T(r, H - 2, g ? "灰格是那套说法，橙点是你" : "灰格是那套说法", "soft", "end"), g ? SCENE.map((s, i) => `${TIE[s[0]]}，${SHORT[g[i]]}`).join("；") : "家人不算账，熟人记着还，生人算清楚") })
  chart($("#far", host), ctx, (w) => curveOf(w))
  $("#redo", host).onclick = () => ctx.go(1)
}
const curveOf = (w, mark) => {
  const H = 246, l = 44, r = w - 14, b = 188, x = (d) => l + 6 + (Math.log10(d) / 2) * (r - l - 14), y = (v) => b - (v / 150) * (b - 16), ds = Array.from({ length: 41 }, (_, i) => 10 ** (i / 20))
  return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [0, 50, 100, 150].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + [1, 5, 20, 100].map((d) => T(x(d), b + 22, d === 1 ? "最亲" : d === 100 ? "生人" : d, "soft", d === 100 ? "end" : "middle")).join("") + P(ds.map((d) => [x(d), y(spare(d, ...FIT.city))]), "a bold") + P(ds.map((d) => [x(d), y(spare(d, ...FIT.rural))]), "b bold") + DIST.map((d, i) => D(x(d), y(CITY[i]), 4.5, "a") + D(x(d), y(RURAL[i]), 4.5, "b")).join("") + (mark ? L(x(mark), y(150), x(mark), b, "soft dash") + T(Math.min(w - 74, x(mark) + 8), 26, `青 ${spare(mark, ...FIT.city).toFixed(0)}，橙 ${spare(mark, ...FIT.rural).toFixed(0)}`, "hand", x(mark) > w * 0.6 ? "end" : "start") : "") + T(l, 238, "青：城里长大", "hand a", "start") + T(r, 238, "橙：乡下长大", "hand b", "end"), "愿意让掉多少，从最亲到陌生人一路下降")
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="受了人情想还，两种解释：过意不去，或者怕欠着">
  ${part("base", (p) => { man(p, 110, 270, 110, "bold"); man(p, 370, 270, 110, "a bold"); p.wash(disc(370, 210, 25, 56), "a"); p.ink(line(40, 272, 440, 272), "soft") })}
  ${part("gf", (p) => gift(p, 0, 0, 1.1, "b"))}
  ${part("bub", (p) => { p.ink(oval(110, 78, 74, 46), "bold"); p.ink(oval(112, 138, 6) + oval(110, 151, 3.4), "bold") })}
  ${part("he", (p) => heart(p, 0, 0, 1, "a bold"))}${part("ow", (p) => { p.wash(block(-22, -26, 44, 52), "b"); p.ink(rect(-23, -27, 46, 54), "b bold"); p.raw('<text class="m b" x="0" y="8">欠一</text>') })}
  <text class="m a" id="nA" x="306" y="50">他真心帮我，过意不去</text><text class="m b" id="nB" x="306" y="50">他等着我还，压得慌</text>
  <g id="cols"><text class="m" x="140" y="44">他知道你还得了</text><text class="m" x="350" y="44">他知道你还不了</text><rect id="b1" class="bar a" x="92" y="0" width="38" height="10"/><rect id="b2" class="bar b" x="150" y="0" width="38" height="10"/><rect id="b3" class="bar a" x="302" y="0" width="38" height="10"/><rect id="b4" class="bar b" x="360" y="0" width="38" height="10"/>
  <text class="m a" x="111" y="262">过意</text><text class="m a" x="111" y="284">不去</text><text class="m b" x="169" y="262">怕</text><text class="m b" x="169" y="284">欠着</text><text class="m a" x="321" y="262">过意</text><text class="m a" x="321" y="284">不去</text><text class="m b" x="379" y="262">怕</text><text class="m b" x="379" y="284">欠着</text></g></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const s = fade(t, 0.1, 0.5, 17.4), A = fade(t, 4, 4.6, 10), B = fade(t, 10.6, 11.2, 17.2)
  put(q, "base", 0, 0, s); put(q, "gf", 330 - 176 * mix(t, 1, 2.6), 214, s * fade(t, 0.4))
  put(q, "bub", 0, 0, s * fade(t, 3)); put(q, "he", 110, 80, A); put(q, "ow", 110, 78, B)
  put(q, "nA", 0, 0, A); put(q, "nB", 0, 0, B); put(q, "cols", 0, 0, fade(t, 18))
  const k = mix(t, 21, 22.6), up = (id, h) => { const r = q("#" + id); r.setAttribute("height", h.toFixed(1)); r.setAttribute("y", (238 - h).toFixed(1)) }
  up("b1", 110 - 38 * k); up("b2", 110 + 46 * k); up("b3", 110 + 38 * k); up("b4", 110 - 46 * k)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>想还人情，是过意不去，还是怕欠着？</h2><div id="film"></div>${fold("那面子呢", `<p>黄光国把面子分两种：一种靠本事和地位挣来，一种靠人品，后一种丢了更难堪。</p><p>「给面子」常常是给对方一个台阶，让他不用当场认输。下一步会算一笔账：为什么给台阶，两边都划算。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "别人帮了你一个忙。你心里总想着，得还。" }, { t: 3.8, cap: "第一种解释：他真心对我好，我不回报，过意不去。" }, { t: 10.4, cap: "第二种解释：他帮我，就是等着我还。这笔账压着，早还早轻松。" }, { t: 17.4, cap: "怎么分？只换一件事：帮忙的人，事先知不知道你有办法还。" }, { t: 20.8, cap: "一百零八个郑州的学生。他知道你还得了：怕欠着变多，过意不去变少。" }, { t: 25, cap: "两种心情都是真的，此消彼长。怕欠着越多，越想干脆别让他帮。" }, { t: 29, cap: "图上只画了谁多谁少，高矮是示意。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let d = 0.5, g0 = 0.33, D0 = 10
  const once = (w) => { const H = 214, k = (w - 20) / 4, b = 156; return plot(w, H, L(10, b, w - 10, b) + [["我赖你帮", 5, "b"], ["都帮", 3, "a"], ["都赖", 1, "off"], ["我帮你赖", 0, "off"]].map(([n, v, c], i) => `<rect class="bar ${c}" x="${10 + i * k + k * 0.2}" y="${b - v * 24}" width="${k * 0.6}" height="${Math.max(1, v * 24)}"/>` + T(10 + i * k + k / 2, b - v * 24 - 9, v, "hand " + (c === "off" ? "" : c)) + T(10 + i * k + k / 2, b + 24, n)).join("") + T(w - 10, 206, "这一回我得到几分", "soft", "end"), "我赖你帮得 5，都帮得 3，都赖得 1，我帮你赖得 0") }
  const again = (w) => { const H = 244, l = 40, r = w - 14, b = 184, M = 16, x = (v) => l + ((v - 0.1) / 0.75) * (r - l), y = (v) => b - (v / M) * (b - 14), ds = Array.from({ length: 31 }, (_, i) => 0.1 + i * 0.022).filter((v) => keep(v) <= M && cheat(v) <= M); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [0, 5, 10, 15].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + [0.2, 0.4, 0.6, 0.8].map((v) => T(x(v), b + 22, v, "soft")).join("") + P(ds.map((v) => [x(v), y(keep(v))]), "a bold") + P(ds.map((v) => [x(v), y(cheat(v))]), "b bold") + D(x(d), y(keep(d)), 7, "a") + D(x(d), y(cheat(d)), 7, "b") + T(l + 10, 30, keep(d) > cheat(d) + 1e-9 ? "一直讲情面更划算" : keep(d) < cheat(d) - 1e-9 ? "翻脸一次更划算" : "正好打平", "hand xl " + (keep(d) >= cheat(d) ? "a" : "b"), "start") + T(l, 236, "青：一直帮", "hand a", "start") + T(r, 236, "橙：赖一次，以后都散", "hand b", "end"), `下回的分量 ${d}，一直帮 ${keep(d).toFixed(1)}，赖一次 ${cheat(d).toFixed(1)}`) }
  const lab = (w) => { const H = 232, l = 46, r = w - 16, b = 176, xs = [l + 20, (l + r) / 2, r - 30], y = (v) => b - (v / 80) * (b - 14), li = (a, c) => P(a.map((v, i) => [xs[i], y(v)]), c + " bold") + a.map((v, i) => D(xs[i], y(v), 6, c) + T(xs[i], y(v) - 12, Math.round(v) + "%", "hand " + c)).join(""); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [0, 40, 80].map((v) => T(l - 6, y(v) + 5, v + "%", "soft", "end")).join("") + ["第 1 轮", "第 7 轮", "第 15 轮"].map((n, i) => T(xs[i], b + 22, n)).join("") + li([51.23, 48.83, 53.05], "a") + li([34.34, 13.86, 16.67], "b") + T(l, 226, "青：分量够重", "hand a", "start") + T(r, 226, "橙：不够重", "hand b", "end"), "分量够重 51%、49%、53%，不够重 34%、14%、17%") }
  const slip = (w) => { const H = 240, l = 40, r = w - 14, b = 182, x = (v) => l + v * (r - l), y = (v) => b - ((v - 1) / 4) * (b - 14), gs = Array.from({ length: 21 }, (_, i) => i / 20); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [1, 3, 5].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + [0, 0.5, 1].map((v) => T(x(v), b + 22, pct(v, 0), "soft", v === 1 ? "end" : "middle")).join("") + P(gs.map((g) => [x(g), y(forgive(g).pay)]), "a bold") + P(gs.map((g) => [x(g), y(sponge(g))]), "b bold") + D(x(g0), y(forgive(g0).pay), 7, "a") + D(x(g0), y(sponge(g0)), 7, "b") + T(l + 8, 26, `青 ${forgive(g0).pay.toFixed(2)}，橙 ${sponge(g0).toFixed(2)}`, "hand", "start") + T(l, 232, "青：两个讲情面的人", "hand a", "start") + T(r, 232, "橙：专占便宜的", "hand b", "end"), `有 ${pct(g0, 0)} 的机会算了，讲情面的平均 ${forgive(g0).pay.toFixed(2)}，占便宜的 ${sponge(g0).toFixed(2)}`) }
  const figs = [once, again, lab, slip, (w) => curveOf(w, D0), (w) => curveOf(w)]
  const steps = [
    { f: "只见一回：赖账得 5，互相帮得 3", s: "不管你帮不帮，我赖都比我帮多得。你也这么想，结果两边都只得 1。对一辈子只见一次的人，情面不好讲。" },
    { f: `${frac("3", "1 − w")} ≥ 5 + ${frac("w", "1 − w")}，得 w ≥ ½`, s: `${tag("math")} w 是「下回」有多重：还会不会见，在不在乎以后。一直帮，每回 3。赖一次拿 5，以后每回只剩 1。两边一比，w 到 0.5，讲情面才划算。拖一拖。`, side: slide("w", "下回有多重", 0.1, 0.8, 0.01, 0.5, "0.50") },
    { f: "真人也这样，要玩几轮才学会", s: `${tag("data")} 2018 年合起来 15 篇、2415 人、十五万多次选择。算出来够重的，第 15 轮里五成多先出手帮；不够重的，只剩不到两成。够重也不保证有人帮。` },
    { f: "人会失手，所以要留个台阶", s: `${tag("math")} 每回有 5% 的机会好心办坏事。你一次我一次地还回去，会冤冤相报，长久平均只剩 2.25。肯有三成机会算了，回到 2.86。可是算了超过一半，占便宜的就赚到 3 以上。`, side: slide("g", "有几成机会算了", 0, 1, 0.01, 0.33, "33%") },
    { f: `愿意让多少 = ${frac("V", "1 + k × 远近")}`, s: `${tag("data")} 远近从 1 到 100。k 大，掉得快。城里长大的 0.074，乡下长大的 0.044。近处一样，远处才分开。${tag("math")} 三本账更像一条滑下来的线，不是三个格子。`, side: slide("d", "这个人有多远", 1, 100, 1, 10) },
    { f: "现在还在争什么", s: `${tag("open")} 这是不是中国人特有的？2014 年比过 52 个中国学生和 49 个德国学生，曲线掉得差不多快，远处的人，中国学生反而让得多些。人少，又都是学生。三本账是一套说法，直接考它的实验我没找到像样的。` },
  ]
  host.innerHTML = `<h2>什么时候，讲情面是划算的</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "w", (v) => { d = v; redraw() }, (v) => v.toFixed(2)); drag(host, "g", (v) => { g0 = v; redraw() }, (v) => pct(v, 0)); drag(host, "d", (v) => { D0 = v; redraw() })
  exercise($("#ex", host), { q: "换一组数：赖账得 6，互相帮得 4，都赖得 1。下回至少要多重，讲情面才划算？", ok: (v) => Math.abs(v - least(6, 4, 1)) < 0.005, right: "(6 − 4) ÷ (6 − 1) = 0.4。多占的便宜，除以翻脸以后总共会差多少。", wrong: "列 4 ÷ (1 − w) = 6 + w ÷ (1 − w)，两边乘 (1 − w) 再解。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>亲疏有别，站得住；是不是中国人特有，还没定</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 2023 年，201 个大湾区的学生猜别人会不会合作：对家人 66 分，对同学 53 分，对生人 36 分。</p><p>多几个中间人也有用：朋友的朋友 51，同校的 43，全不认识的 35。</p></div></div><p class="lead">这些都是学生，钱也不多，猜的还是别人。黄光国的三本账是用来想问题的架子，不是量出来的规律。</p>${src(["黄光国 1987，只读了摘要，内容看的是他后来的一章。", "浙江大学的让钱实验，2015，98 人，读了全文，数字来自表 3。", "Strombach 等 2014，中国 52 人、德国 49 人，读了全文。", "2023 年大湾区的两个实验，201 人和 197 人，读了全文。", "受人帮忙的心情：Gao 等，预印本，第二项研究 108 人，读了大部分。", "Dal Bó 和 Fréchette 2018，读了大部分。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [["家人", 0.658, "a"], ["同学", 0.529, "a"], ["生人", 0.362, "a"], ["朋友的朋友", 0.513, "b"], ["同校不认识", 0.432, "b"], ["完全不认识", 0.347, "b"]].map(([name, v, c]) => ({ name, v, c, say: Math.round(v * 100) + "" })), { gap: 46, show: (v) => Math.round(v * 100), axis: "觉得他会合作几分", label: "家人 66，同学 53，生人 36；朋友的朋友 51，同校 43，完全不认识 35" }))
}

export default {
  id: "favor",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "真心帮忙，就说清楚不用还", art: (p) => { man(p, 120, 206, 112, "a bold"); p.wash(disc(120, 146, 25, 56), "a"); man(p, 360, 206, 112, "b bold"); gift(p, 262, 158, 1.4, "b"); p.ink(arrow([164, 160], [218, 158]), "bold"); p.wash(block(150, 30, 136, 58), "a"); p.ink(rect(149, 29, 138, 60) + poly([170, 89], [148, 108], [194, 89]), "a bold"); p.raw('<text class="t a" x="218" y="67">不用还</text>'); p.ink(line(30, 208, 450, 208), "soft") }, text: "这次是真心帮，就直说：我正好有空，不用还。要是心里其实盼着他还，也早点说清要什么，别让他猜。", note: "对方觉得你等着他还，会更有压力，这一点有实验。说一句「不用还」够不够，没有单独查。", ask: "什么时候，讲情面比赖账划算？", ans: "下回够重的时候。赖账多占的便宜，除以翻脸以后总共的差距，就是下回至少要有的分量。5、3、1 这组数里是一半。" },
}
