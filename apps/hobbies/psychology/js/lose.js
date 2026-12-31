// 输一百比赢一百疼
import { once, total, bundle, below } from "./dare.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "lose"), ASK = [100, 10, 1000]
const sign = (v) => (v < 0 ? "−" : "+") + Math.abs(Math.round(v)), x1 = (v) => `${+v.toFixed(1)} 倍`

// ---------- 1 先做 ----------
let got = null
function step1(host, ctx) {
  got ??= []
  const k = got.length, lose = ASK[k]
  let win = null
  host.innerHTML = `<h2 tabindex="-1">反面输 ${lose} 点，正面赢多少你才肯玩？</h2><div class="stake"><div class="b"><i>反</i><b>−${lose}</b></div><div class="a"><i>正</i><b id="w">+？</b></div></div><div class="gauge"><label for="g">硬币是公平的，只抛一次。拖到你刚好肯玩的地方</label><input id="g" type="range" min="${lose * 0.5}" max="${lose * 6}" step="${lose / 10}" value="${lose * 3.2}"><p><span>赢 ${lose * 0.5}</span><output>拖一拖</output><span>赢 ${lose * 6}</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>赢这么多我就玩</button><button type="button" id="no">再多我也不玩</button></div><p class="mark">第 ${k + 1} 道，一共 3 道</p><p class="note">点数是假的。这里不教投资，也不教赌。没有对错，照着心里的感觉来。</p>`
  const s = $("#g", host), set = () => { win = +s.value; $("output", host).textContent = `赢 ${Math.round(win)}`; $("#w", host).textContent = "+" + Math.round(win); $("#ok", host).disabled = false }
  s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
  const next = (v) => { got.push(v); if (got.length < 3) { step1(host, ctx); $("h2", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "lose", at: new Date().toISOString(), r: got }); got = null; ctx.go(2) } }
  $("#ok", host).onclick = () => next(+(win / lose).toFixed(2)); $("#no", host).onclick = () => next(null)
}

// ---------- 2 你的结果 ----------
function lines(w, r) {
  const l = 16, e = w - 16, x = (v) => l + ((v - 0.5) / 5.5) * (e - l), H = 266, ord = [1, 0, 2]
  return plot(w, H, `<rect class="bar aw" x="${x(1.82).toFixed(1)}" y="26" width="${(x(2.1) - x(1.82)).toFixed(1)}" height="186"/>` + T(x(1.96), 16, "研究的平均 1.96", "hand a", "start") + L(x(1), 26, x(1), 212, "soft dash") + ord.map((i, n) => { const y = 66 + n * 60, v = r[i]; return T(e, y - 16, `输 ${ASK[i]}`, "hand", "end") + L(l, y, e, y, "off") + (v == null ? T(e, y + 22, "赢再多也不玩", "hand b", "end") : D(x(v), y, 8, "b") + T(clamp(x(v), l + 26, e - 26), y + 28, x1(v), "hand b")) }).join("") + L(l, 212, e, 212) + [1, 2, 4, 6].map((v) => T(x(v), 232, v + " 倍", "soft", v === 6 ? "end" : "middle")).join("") + T(l, 256, "1 倍：平均不赚不亏", "soft", "start"), ord.map((i) => `输 ${ASK[i]}：${r[i] == null ? "赢再多也不玩" : `要赢 ${x1(r[i])}`}`).join("；"))
}
function step2(host, ctx) {
  const g = runs().at(-1), r = g?.r ?? [2, 1.3, 3], same = r.every((v) => v != null) && Math.max(...r) - Math.min(...r) < 0.15, up = r.every((v) => v != null) && r[1] < r[0] - 0.05 && r[0] < r[2] - 0.05
  const word = !g ? "" : same ? "三次的倍数差不多：你像是拿着同一把尺子在量。" : up || (r[2] == null && r[1] != null) ? "输得越多，你要的倍数越高。小的随便玩玩，大的就压得重。" : "三次的倍数不一样。同一个人，数目一换，尺子也会换。"
  host.innerHTML = `<h2>${!g ? "平均要赢到输的两倍，人才肯玩" : r[0] == null ? "输 100 的那次，赢再多你也不玩" : `输 100，你要赢 ${Math.round(r[0] * 100)} 才肯玩`}</h2><div class="wide" id="c"></div>${g ? "" : '<p class="mark low">橙点是示意，不是真人的</p>'}<p class="lead">横的是「赢是输的几倍」。虚线在 1 倍，多玩几次平均不赚也不亏。绿带是 150 篇论文放在一起的平均，不是标准答案。</p><p class="lead">${word}${g ? "点数是假的，换成真的东西，你的数会变，这很平常。" : ""}</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再拖一次" : "先去拖一拖"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => lines(w, r))
  $("#redo", host).onclick = () => { got = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "lose"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const pan = (p, x, y, c, h = 40) => { p.wash(block(x - 44, y, 88, h), c); p.ink(rect(x - 44, y, 88, h), c + " bold") }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：输的那头更重。第二种：不玩就待在原地，看着最安全。最后不许不玩，两个里挑一个">
  ${part("st", (p) => p.ink(line(240, 90, 240, 250) + line(200, 250, 280, 250), "bold"))}
  ${part("lv", (p) => { p.ink(line(100, 90, 380, 90), "bold fat"); p.ink(line(110, 90, 110, 130) + line(370, 90, 370, 130)); pan(p, 110, 130, "b"); pan(p, 370, 130, "a") })}
  ${part("tl", (p) => { p.ink(line(106, 124, 374, 56), "bold fat"); p.ink(line(112, 122, 112, 162) + line(368, 58, 368, 98)); pan(p, 112, 162, "b"); pan(p, 368, 98, "a") })}
  <text class="m b" id="a1" x="110" y="158">−100</text><text class="m a" id="a2" x="370" y="158">+100</text><text class="m b" id="a3" x="112" y="190">−100</text><text class="m a" id="a4" x="368" y="126">+100</text><text class="m" id="a5" x="240" y="284">一样多的点数，输的那头沉下去</text>
  ${part("mn", (p) => { man(p, 90, 244, 100, "a bold"); p.ink(oval(90, 252, 62, 14), "a"); p.ink(line(170, 250, 300, 250), "soft dash") })}
  ${part("co", (p) => { p.wash(disc(370, 190, 44), "b"); p.ink(oval(370, 190, 45), "b bold") })}<text class="m a" id="b1" x="96" y="116">不玩</text><text class="m b" id="b2" x="370" y="198">玩？</text><text class="m" id="b3" x="240" y="60">站着不动，什么都不会发生</text>
  ${part("tw", (p) => { [[40, "a"], [260, "b"]].forEach(([x, c]) => { p.wash(block(x, 90, 180, 120), c); p.ink(rect(x, 90, 180, 120), c + " bold") }) })}<text class="m a" id="c1" x="130" y="140">赢 20</text><text class="m a" id="c2" x="130" y="180">输 20</text><text class="m b" id="c3" x="350" y="140">赢 200</text><text class="m b" id="c4" x="350" y="180">输 200</text><text class="m" id="c5" x="240" y="56">两个里一定要玩一个</text><text class="m" id="c6" x="240" y="256">这回没有「不玩」可以躲</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 10, 10.6), U = fade(t, 5, 5.6), B = fade(t, 11.2, 11.8, 17.6), C = fade(t, 18.6, 19.2)
  put(q, "st", 0, 0, A); put(q, "lv", 0, 0, A * (1 - U)); put(q, "tl", 0, 0, A * U); op("a1", A * (1 - U)); op("a2", A * (1 - U)); op("a3", A * U); op("a4", A * U); op("a5", A * fade(t, 6))
  put(q, "mn", 0, 0, B); put(q, "co", 0, 0, B); op("b1", B); op("b2", B); op("b3", B * fade(t, 13)); put(q, "tw", 0, 0, C);["c1", "c2", "c3", "c4", "c5"].forEach((i) => op(i, C)); op("c6", C * fade(t, 21))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是输的那头真的更重，还是只是不想动？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>把「不玩」拿掉，换成两个硬币挑一个：一个输赢都小，一个输赢都大。要是只因为不想动，这下就没差别了。要是输的真的更重，人还是会躲开大的。</p><p>${tag("data")} 2022 年有人用 6 点上下的小输赢比过两种问法。问「玩不玩」时，要赢到输的 1.00 倍；换成两个里挑一个，0.84 倍。所以「不想动」也有一份。</p>`)}`
  player($("#film", host), ctx, { dur: 26, svg: film(), tick: pose, marks: [{ t: 0, cap: "赢 100 和输 100，点数一样多。" }, { t: 4.8, cap: "第一种解释：放到心里称，输的那头更沉。" }, { t: 11, cap: "第二种解释：不玩就待在原地，看着最省心。" }, { t: 18.4, cap: "想分开它们，就把「不玩」拿掉，逼着挑一个。" }, { t: 22, cap: "还是躲开大输赢，才算输的那头真的更重。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let k = 2.5, win = 200, n = 2, k2 = 2.5
  const scale = (w) => { const l = 14, r = w - 14, top = 500, x = (v) => l + (v / top) * (r - l), v = once(win, 100, k); return plot(w, 238, [["赢的那半", win / 2, "a"], ["输的那半，乘上重量", (k * 100) / 2, "b"]].map(([s, u, c], i) => { const y = 30 + i * 72; return T(l, y - 8, s, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${r - l}" height="28"/><rect class="bar ${c}" x="${l}" y="${y}" width="${Math.max(2, x(u * 2) - l).toFixed(1)}" height="28"/>` + T(r - 8, y + 20, (i ? "−" : "+") + Math.round(u), "hand", "end") }).join("") + T(w / 2, 184, "心里的账", "soft") + T(w / 2, 222, `${sign(v)}，${v > 0.5 ? "肯玩" : v < -0.5 ? "不玩" : "刚好一样"}`, "hand xl " + (v < 0 ? "b" : "a")), `赢 ${win} 输 100，输的重量 ${k}，心里的账 ${sign(v)}`) }
  const pack = (w) => { const all = total(200, 100, n), l = 14, r = w - 14, b = 142, s = (r - l) / all.length, m = Math.max(...all.map((q) => q[1])), v = bundle(200, 100, n, k2), one = n * once(200, 100, k2); return plot(w, 250, L(l, b, r, b) + all.map(([x, p], i) => { const hh = (p / m) * 112; return `<rect class="bar ${x < 0 ? "b" : "a"}" x="${(l + s * i + Math.min(3, s * 0.1)).toFixed(1)}" y="${(b - Math.max(1.5, hh)).toFixed(1)}" width="${(s - Math.min(6, s * 0.2)).toFixed(1)}" height="${Math.max(1.5, hh).toFixed(1)}"/>` + (n <= 4 || i === 0 || i === all.length - 1 ? T(clamp(l + s * (i + 0.5), l + 24, r - 24), b + 20, sign(x), "soft") : "") }).join("") + T(l, 186, `橙：总账是亏的，机会 ${Math.round(below(200, 100, n) * 100)}%`, "soft", "start") + T(l, 216, `一次一次看：${sign(one)}`, "hand", "start") + T(l, 244, `攒起来看总账：${sign(v)}`, "hand xl " + (v < 0 ? "b" : "a"), "start"), `玩 ${n} 次，一次一次看 ${sign(one)}，攒起来看 ${sign(v)}，总账亏的机会 ${Math.round(below(200, 100, n) * 100)}%`) }
  const size = (w) => rows(w, [{ name: "输 2 到 7 欧元，360 人", v: 1.12, c: "a" }, { name: "输 4 到 8 美元，次序打乱，401 人", v: 0.92, c: "a" }, { name: "输 40 美元上下，400 人", v: 1.16, c: "a" }, { name: "输 100 美元上下，400 人", v: 1.64, c: "b" }, { name: "150 篇论文放在一起", v: 1.96, lo: 1.82, hi: 2.1, c: "b" }], { min: 0.5, max: 2.5, ticks: [0.5, 1, 1.5, 2, 2.5], show: (v) => +v.toFixed(2), axis: "要赢到输的几倍", label: "1.12、0.92、1.16、1.64、1.96 倍", gap: 50 })
  const frame = (w) => rows(w, [{ name: "说「玩五次」，要自己算总账，69 人", v: 0.754, c: "b" }, { name: "把五次的总账摆出来，66 人", v: 0.924, c: "a" }], { min: 0, max: 1, axis: "肯玩的人", label: "75% 和 92%" })
  const range = (w) => rows(w, [{ name: "2015 年：题里赢的多，最多赢 40 输 20", v: 1.79, c: "b" }, { name: "2015 年：题里输的多，最多赢 20 输 40", v: 0.88, c: "a" }], { min: 0.5, max: 2.5, ticks: [0.5, 1, 1.5, 2, 2.5], show: (v) => +v.toFixed(2), axis: "算出来的重量", label: "1.79 和 0.88" })
  const figs = [scale, pack, size, frame, range]
  const steps = [
    { f: `心里的账 = ${frac("赢 − 重量 × 输", "2")}`, s: `${tag("math")} 输的每一点，按「重量」加倍算。重量 2.5 的人，赢 200 输 100 玩一次，心里是 −25，不玩。账面上平均还多 50 呢，两本账不是一回事。刚好肯玩的地方，赢 = 重量 × 输。`, side: slide("k", "输的重量", 1, 4, 0.1, 2.5) + slide("win", "赢多少", 50, 500, 10, 200) },
    { f: "玩两次，只看总账，就从 −25 变成 +25", s: `${tag("math")} 两次的总账有四种：+400、+100、+100、−200。小输被大赢盖住，不用再乘重量。看账的次数少了，心里就松了。可是最糟的那种也变大了：玩 n 次，最多输 100 × n。所以前提是最糟的那种也受得起。`, side: slide("n", "一起看几次", 1, 20, 1, 2) + slide("k2", "输的重量", 1, 4, 0.1, 2.5) },
    { f: "输赢小的时候，这个重量快没了", s: `${tag("data")} 几欧元、几美元的输赢，平均只要赢到 1 倍上下。到 100 美元才明显。把题目排得一头大一头小，或者从小到大排，算出来的倍数还会被撑高。` },
    { f: "把总账摆出来，肯玩的多了", s: `${tag("data")} 2013 年重做一个老实验：同样是赢 2000 输 500 玩五次，摆出总账，92% 肯玩，不摆的 75%。可是换成「你愿意出多少钱来玩」，两边就一样了。所以这招有时灵，有时不灵。` },
    { f: "现在还不清楚的", s: `${tag("open")} 有人在 2018 年写综述，说证据撑不起「输总是比赢重」。还有人发现，题里赢的多，算出来就重；输的多，就反过来。可 2021 年重算那批数据，只看两边都做过的题，差别就没了。现在比较稳的说法是：要看输赢多大、怎么问。` },
  ]
  host.innerHTML = `<h2>一次一次看账，和攒起来看账</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), one = (v) => v.toFixed(1)
  drag(host, "k", (v) => { k = v; redraw() }, one); drag(host, "win", (v) => { win = v; redraw() }); drag(host, "n", (v) => { n = v; redraw() }, (v) => `${v} 次`); drag(host, "k2", (v) => { k2 = v; redraw() }, one)
  exercise($("#ex", host), { q: "赢 200 输 100，说好连玩三次，只看总账。输的重量是 2.5，心里的账是多少？", ok: (v) => Math.abs(v - 93.75) < 0.8, right: "+600、+300、+0、−300 的机会是 1/8、3/8、3/8、1/8。75 + 112.5 − 93.75 = 93.75。", wrong: "先写出四种总账和各自的机会，只有亏的那种要乘 2.5。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>大一点的输赢上站得住，几块钱的事不一定</h2><div class="verdict">${stamp("ok")}<div><p><b>「平均来说，输比赢压得重」</b></p><p>${tag("data")} 150 篇论文、607 个估计，平均 1.96，九成多的估计大过 1。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「谁都是两倍，什么事都是两倍」</b></p><p>${tag("data")} 每篇差得很远。几块钱的输赢接近 1 倍，学历高一点、懂行一点的人也轻一些。</p></div></div><p class="lead">不肯玩不等于胆小。输不起的时候，把输看重一点是对的。</p>${src(["Brown 等 2024，150 篇论文的汇总，读的是稿子的大部分。", "Mrkva 等 2020，五份调查，共一万七千多人，读的是稿子的大部分。360 人那份，最多只量得到 3 倍。", "Zeif 和 Yechiam 2022，六个实验，每个约 400 人。", "Klos 2013，重做 Redelmeier 和 Tversky 1992；老那篇没读。", "Gal 和 Rucker 2018，只读了摘要。", "Walasek 和 Stewart 2015；André 和 de Langhe 2021 重算它，只读了摘要。", "心里的账是我按「输的乘重量」算的，没有算上别的，比如大数目的感觉会变钝。"])}`
}

export default {
  id: "lose",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "几件小的，攒在一起看一次总账", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 90, 204, 116, "a bold");[[190, "a", "+"], [246, "b", "−"], [190, "a", "+"], [246, "a", "+"]].forEach(([x, c, s], i) => { const y = 66 + Math.floor(i / 2) * 60; p.wash(disc(x, y, 22), c); p.ink(oval(x, y, 23), c + " bold"); p.text(x, y + 10, s, "t " + c) }); p.ink(arrow([288, 96], [334, 96]), "bold"); p.wash(block(346, 56, 88, 84), "a"); p.ink(rect(346, 56, 88, 84), "a bold"); p.text(390, 108, "总账", "m a") }, text: "试一家新店、投一篇稿子、约一个不熟的人，一件一件想都舍不得。把这个月的十件放在一起，几件没成，总的还是赚。", note: "前提是每一件都输得起，最糟的那种加起来也受得住。例子是我举的。", ask: "赢 200 输 100，输的重量 2.5。玩一次不肯，说好玩两次只看总账就肯了，为什么？", ans: "玩一次是 (200 − 250) ÷ 2 = −25。两次的总账里只有四分之一是亏的，别的小输被大赢盖住，不用乘 2.5，算下来是 +25。" },
}
