// 现在就要，还是等等
import { steady, bend, flip } from "./later.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "now")
const ASK = [["今天", "30 天后", 50, 120], ["一年后", "一年零 30 天后", 50, 120], ["今天", "一年后", 50, 250]]

// ---------- 1 先做 ----------
let got = null
function step1(host, ctx) {
  got ??= []
  const k = got.length, [a, b, lo, hi] = ASK[k]
  host.innerHTML = `<h2 tabindex="-1">${a}拿 50 点，和${k ? "" : " "}${b}拿多少点一样好？</h2><div class="stake"><div class="a"><i>${a}</i><b>50</b></div><div class="b"><i>${b}</i><b id="w">？</b></div></div><div class="gauge"><label for="g">拖到你觉得两边都行、选哪个都可以的地方</label><input id="g" type="range" min="${lo}" max="${hi}" step="1" value="${Math.round((lo + hi) / 2)}"><p><span>${lo} 点</span><output>拖一拖</output><span>${hi} 点</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>就是这么多</button></div><p class="mark">第 ${k + 1} 道，一共 3 道</p><p class="note">点数是假的，也没有对错。手头紧的时候想先拿到手，是合理的打算。</p>`
  const s = $("#g", host), set = () => { $("output", host).textContent = `${s.value} 点`; $("#w", host).textContent = s.value; $("#ok", host).disabled = false }
  s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
  $("#ok", host).onclick = () => { got.push(+s.value); if (got.length < 3) { step1(host, ctx); $("h2", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "now", at: new Date().toISOString(), a: got }); got = null; ctx.go(2) } }
}

// ---------- 2 你的结果 ----------
function curveOf(w, a) { // 今天算 100%，往后还剩几成
  const l = 46, r = w - 20, b = 190, x = (t) => l + (t / 365) * (r - l), y = (v) => b - v * 170, d30 = 50 / a[0], d365 = 50 / a[2], rate = -Math.log(d365) / 365, k = (1 / d365 - 1) / 365, ts = Array.from({ length: 74 }, (_, i) => i * 5)
  return plot(w, 284, L(l, y(1), l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, v * 100 + "%", "soft", "end")).join("") + P(ts.map((t) => [x(t), y(steady(1, t, rate))]), "soft dash") + P(ts.map((t) => [x(t), y(bend(1, t, k))]), "b") + D(x(0), y(1), 7, "a") + D(x(30), y(d30), 7, "a") + D(x(365), y(d365), 7, "a") + T(x(30) + 12, y(d30) + 20, `30 天后剩 ${Math.round(d30 * 100)}%`, "hand a", "start") + T(r, y(d365) + 26, `一年后剩 ${Math.round(d365 * 100)}%`, "hand a", "end") + T(l, b + 22, "今天", "soft") + T(r, b + 22, "一年后", "soft", "end") + T(6, 250, "绿点：你的　虚线：每天少一样的几成", "soft", "start") + T(6, 274, "橙线：越往后，少得越慢", "soft", "start"), `30 天后剩 ${Math.round(d30 * 100)}%，一年后剩 ${Math.round(d365 * 100)}%`)
}
function step2(host, ctx) {
  const g = runs().at(-1)?.a, a = g ?? [62, 55, 90], d = a[0] - a[1]
  host.innerHTML = `<h2>${!g ? "同样等 30 天，近的和远的可以不一样" : Math.abs(d) < 2 ? "同样等 30 天，你两次要的差不多" : d > 0 ? "从今天起等，你要得更多" : "从一年后起等，你要得更多"}</h2><div class="trio facts pairs"><div><b class="b">多要 ${a[0] - 50}</b><p>从今天起，等 30 天</p></div><div><b class="a">多要 ${a[1] - 50}</b><p>从一年后起，等 30 天</p></div></div>${g ? "" : '<p class="mark low">这几个数是示意，不是真人的</p>'}<p class="lead">等的都是 30 天。${Math.abs(d) < 2 ? "两次一样，说明「今天」对你没有特别重。" : d > 0 ? "近的那次要得多，像是「今天」自己有点分量。真到了一年以后，你可能会改主意。" : "远的那次要得多，也有不少人这样，也许是觉得太远的事说不准。"}</p><div class="wide" id="c"></div><p class="lead">${tag("data")} 2022 年，61 个国家一万三千多人做过这类题，54% 的人至少有一处前后对不上。所以对不上很平常。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再拖一次" : "先去拖一拖"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => curveOf(w, a))
  $("#redo", host).onclick = () => { got = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "now"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const day = (p, x, y, w, h, c) => { p.wash(block(x, y, w, h), c); p.ink(rect(x, y, w, h), c + " bold"); p.ink(line(x, y + 14, x + w, y + 14), c) }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：今天这一下特别重。第二种：远处的日子看着挤在一起。最后把今天换成明天">
  ${part("bs", (p) => { p.ink(line(30, 232, 450, 232), "bold"); man(p, 60, 230, 96, "a bold") })}
  ${part("nw", (p) => { day(p, 116, 116, 84, 96, "b"); day(p, 262, 156, 56, 56, "a"); day(p, 368, 156, 56, 56, "a") })}<text class="m b" id="a1" x="158" y="176">今天</text><text class="m a" id="a2" x="290" y="198">50</text><text class="m a" id="a3" x="396" y="198">60</text><text class="m" id="a4" x="270" y="76">「今天」自己就大一圈</text>
  ${part("fr", (p) => { [[120, 74], [206, 58], [274, 44], [326, 32], [364, 22], [392, 15], [412, 10]].forEach(([x, h]) => p.ink(line(x, 230, x, 230 - h), "bold")) })}<text class="m" id="b1" x="164" y="264">一个月</text><text class="m" id="b2" x="396" y="264">也是一个月</text><text class="m" id="b3" x="270" y="76">越远的日子，看着越挤</text>
  ${part("tm", (p) => { day(p, 150, 130, 84, 84, "a"); day(p, 320, 130, 84, 84, "a"); p.ink(arrow([240, 172], [314, 172]), "bold") })}<text class="m a" id="c1" x="192" y="186">明天</text><text class="m a" id="c2" x="362" y="186">+30 天</text><text class="m" id="c3" x="276" y="76">把「今天」换成「明天」</text><text class="m" id="c4" x="276" y="270">多要的一下子没了，就是第一种</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = fade(t, 1.6, 2.2, 9.4), B = fade(t, 10.6, 11.2, 18), C = fade(t, 19, 19.6)
  put(q, "bs", 0, 0, 1); put(q, "nw", 0, 0, A);["a1", "a2", "a3", "a4"].forEach((i) => op(i, A)); put(q, "fr", 0, 0, B); op("b1", B * fade(t, 13)); op("b2", B * fade(t, 13)); op("b3", B); put(q, "tm", 0, 0, C);["c1", "c2", "c3"].forEach((i) => op(i, C)); op("c4", C * fade(t, 22))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是「今天」特别重，还是远的日子看着短？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>把题目里的「今天」换成「明天」。要是「今天」特别重，只差一天，多要的那些就该一下子掉下去。要是远的日子看着挤，只差一天几乎不变。</p><p>还有第三种：以后的事说不准，先拿到手稳当。那就把「以后一定给」做得可信一点，看还要不要多加。</p><p>${tag("open")} 这是照几种解释推出来的办法，几种可能同时都有一点。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "现在 50，还是等一个月拿 60？" }, { t: 1.8, cap: "第一种解释：「今天」这一下特别重。" }, { t: 10.2, cap: "第二种解释：远处的日子看着都挤在一起。" }, { t: 13.6, cap: "所以一年以后再多等一个月，好像没什么。" }, { t: 18.6, cap: "想分开它们，把「今天」换成「明天」再问一遍。" }, { t: 22.6, cap: "只挪一天，多要的就没了，才是「今天」特别重。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let left = 80, left2 = 80, k = 0.01
  const q = 0.004
  const duel = (w, t, f, tip) => { const l = 14, r = w - 14, W = r - l, A = f(50, t), B = f(60, t + 30), top = 62, row = (y, n, v, c, on) => T(l, y - 8, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="30"/><rect class="bar ${c}" x="${l}" y="${y}" width="${((v / top) * W).toFixed(1)}" height="30"/>` + T(r, y - 8, v.toFixed(1) + (on ? "　选它" : ""), "hand " + (on ? "b" : ""), "end"), same = Math.abs(A - B) < 0.05; return plot(w, 206, row(30, `50 点，还有 ${t} 天`, A, "a", !same && A > B) + row(102, `60 点，还有 ${t + 30} 天`, B, "b", !same && B > A) + T(w / 2, 172, tip(A, B), "hand") + T(w / 2, 200, same ? "一样好" : A > B ? "先拿 50" : "等到 60", "hand xl"), `还有 ${t} 天：50 点像 ${A.toFixed(1)}，60 点像 ${B.toFixed(1)}，${same ? "一样好" : A > B ? "先拿 50" : "等到 60"}`) }
  const one = (w) => duel(w, left, (x, t) => steady(x, t, q), (A, B) => `50 是 60 的 ${(A / B).toFixed(2)} 倍，哪天都一样`)
  const two = (w) => duel(w, left2, (x, t) => bend(x, t, k), () => { const f = flip(50, 60, 30, k); return f > 0 ? `还剩 ${Math.round(f)} 天时翻过来` : "从头到尾都等 60" })
  const beta = (w) => rows(w, [{ name: "选钱，28 篇论文，扣掉偏差以后", v: 0.99, lo: 0.985, hi: 0.997, c: "a" }, { name: "选干多少活，扣掉偏差以后", v: 0.904, lo: 0.873, hi: 0.935, c: "b", say: "0.90" }, { name: "抄模糊的希腊字母，72 人", v: 0.83, c: "b" }], { min: 0.7, max: 1.1, ticks: [0.7, 0.8, 0.9, 1, 1.1], show: (v) => +v.toFixed(2), axis: "1 是「今天」一点也不特别", label: "选钱 0.99；干活 0.90；抄字母 0.83" })
  const world = (w) => rows(w, [{ name: "至少有一处对不上", v: 0.54, c: "b" }, { name: "得和失打折不一样", v: 0.401, c: "a" }, { name: "数目大了打折不一样", v: 0.138, c: "a" }, { name: "分开等和一起等不一样", v: 0.107, c: "a" }], { min: 0, max: 0.8, ticks: [0, 0.2, 0.4, 0.6, 0.8], axis: "61 国 13629 人", label: "54%、40%、14%、11%" })
  const figs = [one, two, beta, world, world]
  const steps = [
    { f: "值 = 点数 × e<sup>−r × 天数</sup>", s: `${tag("math")} 每天都少同样的一成分。两边一除，只剩「相差几天」，跟还剩几天没有关系。所以这样打折的人，今天怎么选，到时候还怎么选。拖一拖看。`, side: slide("t1", "离 50 点还有几天", 0, 200, 5, 80, "80 天") },
    { f: `值 = ${frac("点数", "1 + k × 天数")}`, s: `${tag("math")} 换成越往后少得越慢，就会反悔。令 50(1 + k(t + 30)) = 60(1 + kt)，解出 t = 150 − 1/k。k 是 0.01 时，还剩 50 天翻过来：远的时候想等 60，近了又想先拿 50。`, side: slide("t2", "离 50 点还有几天", 0, 200, 5, 80, "80 天") + slide("k", "打折多狠 k", 0.007, 0.05, 0.001, 0.01, "0.010") },
    { f: "只给「今天」多加一点，加多少", s: `${tag("data")} 2021 年有人把 28 篇论文 220 个数放在一起：选钱时几乎不加，约 0.99；选干多少活时约 0.90。单独一个实验里，抄字母的人给「现在」少排一成多的活。所以这件事多半在苦差事上，不在点数上。` },
    { f: "六十一国都有", s: `${tag("data")} 每种对不上，各有一到四成的人。国家之间，经济差一点、贫富差得大一点的，更想早点拿；物价飞涨的地方尤其明显。收入低的人，前后对不上的并没有更多。` },
    { f: "现在还不清楚的", s: `${tag("open")} 多数研究是同一天问两道题。有个研究真的隔一段时间再问一次：至少一半人前后没变，而且「今天特别重」不是变的主要原因。人变主意，也可能只是日子变了。` },
  ]
  host.innerHTML = `<h2>两种打折，一种会反悔</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), dd = (v) => `${v} 天`
  drag(host, "t1", (v) => { left = v; redraw() }, dd); drag(host, "t2", (v) => { left2 = v; redraw() }, dd); drag(host, "k", (v) => { k = v; redraw() }, (v) => v.toFixed(3))
  exercise($("#ex", host), { q: "k 是 0.02，还是 50 点和晚 30 天的 60 点。还剩几天时两边一样好？", unit: "天", ok: (v) => Math.abs(v - 100) < 0.6, right: "150 − 1 ÷ 0.02 = 100 天。打折越狠，翻得越早。", wrong: "用 t = 150 − 1/k。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>苦差事上看得见，选点数时几乎没有</h2><div class="verdict">${stamp("cond")}<div><p><b>「人都太看重现在」</b></p><p>${tag("data")} 选干多少活时有，约让一成；选钱时扣掉偏差就几乎看不出。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「不肯等，就是没有耐心」</b></p><p>${tag("data")} 物价飞涨、收入差得大的地方，人更想先拿到手。手头紧、以后说不准，先拿是会算账。</p></div></div>${src(["Ruggeri 等 2022，61 国 13629 人，读了大部分。", "Imai、Rutter 和 Camerer 2021，读的是稿子，读了大部分。", "Augenblick 和 Rabin 2019，100 人参加，主要分析用了 72 人。", "Halevy 2015，只读了摘要。", "两种打折、翻过来的那天，是我照式子算的。两条线里的快慢是我挑的。"])}`
}

export default {
  id: "now",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "快要选近的那个时，把两边都往后推一个月再比", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 76, 204, 112, "a bold"); day(p, 130, 116, 56, 70, "b"); day(p, 194, 116, 56, 70, "a"); day(p, 316, 116, 56, 70, "b"); day(p, 380, 116, 56, 70, "a"); p.ink(curve([190, 100], [276, 44], [362, 98]), "soft bold dash"); p.ink(poly([352, 84], [366, 101], [345, 100]), "soft bold"); p.text(158, 164, "50", "m b"); p.text(222, 164, "60", "m a"); p.text(344, 164, "50", "m b"); p.text(408, 164, "60", "m a"); p.text(276, 40, "一起往后推", "m") }, text: "往后推了还选同一个，那就放心选。推了以后变了，多半是「就在眼前」在替你说话，再想一会儿。", note: "这个办法是从上面的式子推出来的，没有拿真人试过。", ask: "每天少同样的几成，和除以（1 + k × 天数），为什么一个不反悔、一个会反悔？", ans: "第一种两边一除，只剩相差的天数，跟还剩几天无关。第二种远的时候两边都已经打了很多折，多等 30 天不算什么；近了，30 天就显得很重。" },
}
