// 偏见改得了吗
import { iat, guessTrue, manyTimes, seen, twice } from "./crowd.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { bench, shuffle, mixed } from "./bench.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, root, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const WORDS = { flower: ["玫瑰", "牡丹", "百合", "茉莉", "海棠", "水仙"], bug: ["蟑螂", "苍蝇", "蚊子", "蜈蚣", "虱子", "跳蚤"], good: ["快乐", "温暖", "平安", "微笑", "礼物", "阳光"], bad: ["难过", "腐烂", "灾祸", "疼痛", "垃圾", "害怕"] }
const LEFT = { easy: ["flower", "good"], hard: ["bug", "good"] } // 左边放哪两类
const SAY = { flower: "花", bug: "虫", good: "好词", bad: "坏词" }
const runs = () => S().runs.filter((r) => r.id === "bias")
const KEYS = [{ codes: ["KeyF", "ArrowLeft"], letter: "F", name: "左边", face: '<span class="lr">左</span>' }, { codes: ["KeyJ", "ArrowRight"], letter: "J", name: "右边", face: '<span class="lr">右</span>' }]
const makeSet = (mode, each = 6) => shuffle(Object.entries(WORDS).flatMap(([kind, list]) => shuffle(list).slice(0, each).map((word) => ({ word, kind, mode, ans: LEFT[mode].includes(kind) ? 0 : 1 }))), mixed)
const side = (mode, k) => Object.keys(WORDS).filter((x) => LEFT[mode].includes(x) === !k).map((x) => `<b class="${x === "flower" || x === "bug" ? "a" : ""}">${SAY[x]}</b>`).join("<i>或</i>")
const head = (t) => `<p>${side(t.mode, 0)}</p><p>${side(t.mode, 1)}</p>`
const show = (t) => `<b class="hanzi ${t.kind === "flower" || t.kind === "bug" ? "a" : ""}">${t.word}</b>`

// ---------- 1 先做 ----------
function step1(host, ctx) {
  host.innerHTML = `<h2>花和好词放一边，还是虫和好词放一边？</h2><div class="wide">${draw(480, 190, (p) => { p.wash(block(26, 40, 176, 100), "a"); p.ink(rect(24, 38, 180, 104), "a bold"); p.wash(block(278, 40, 176, 100), "s"); p.ink(rect(276, 38, 180, 104), "bold"); [0, 1, 2, 3, 4].forEach((i) => { const a = (i / 5) * 6.283; p.ink(oval(72 + 15 * Math.cos(a), 82 + 15 * Math.sin(a), 9), "a") }); p.ink(oval(72, 82, 6), "b bold"); p.ink(line(72, 104, 72, 130), "a"); p.text(150, 98, "好词", "t a"); p.ink(oval(324, 90, 22, 14) + line(324, 77, 324, 103) + [-12, 0, 12].map((d) => line(324 + d, 103, 322 + d * 1.6, 118) + line(324 + d, 77, 322 + d * 1.6, 63)).join(""), "bold"); p.text(404, 98, "坏词", "t"); p.text(114, 174, "左键 F", "m soft"); p.text(366, 174, "右键 J", "m soft") }, { cls: "go", label: "左边是花和好词，右边是虫和坏词" })}</div><p class="lead">屏幕中间出现一个词，看它归哪边，就按哪个键，越快越好。一共四段，左右的搭配会换。</p><p class="lead">真的测验把花和虫换成两群人。这里不拿你对人的看法开玩笑，只看这把尺子准不准。</p><div class="row mid"><button type="button" class="main" id="go">开始做，约 3 分钟</button></div>`
  $("#go", host).onclick = async () => {
    const order = ["easy", "hard", "hard", "easy"]
    const r = await bench(ctx, { practice: makeSet("easy", 2), blocks: order.map((m) => makeSet(m)), keys: KEYS, show, head, gap: 260, brief: (b) => b === 1 ? "换了：现在「虫」和「好词」在左边，「花」和「坏词」在右边。看一眼上面再开始。" : b === 2 ? "同一个测验，再做第二遍。这一段搭配不变。" : b === 3 ? "最后一段，换回来：「花」和「好词」在左边。" : "" })
    if (!r) return
    // 每段头四题当热身，不算
    const t = r.trials.map((x, i) => [Math.round(x.ms), x.ok ? 1 : 0, order[Math.floor(i / 24)] === "hard" ? 1 : 0, i]).filter((x) => x[3] % 24 > 3)
    addRun(S, save, { id: "bias", at: new Date().toISOString(), by: r.by, one: t.filter((x) => x[3] < 48).map((x) => x.slice(0, 3)), two: t.filter((x) => x[3] >= 48).map((x) => x.slice(0, 3)) })
    ctx.go(2)
  }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), a = g ? iat(g.one) : null, b = g ? iat(g.two) : null, off = g && [a, b].some((s) => s.quick > 0.1 || s.wrong > 0.35), gap = g ? Math.abs(a.d - b.d) : 0
  const h2 = !g ? "分数当场能推动，过几天就回来了" : off ? "这次按得太快或者错得多，分数先不看" : gap >= 0.25 ? "同一个你，两遍分数差了一截" : "两遍差得不多，不过也别急着信"
  host.innerHTML = `<h2>${h2}</h2>${g ? `<div class="wide" id="me"></div><p class="lead">第一遍 ${a.d.toFixed(2)}，第二遍 ${b.d.toFixed(2)}，中间没隔多久。往右是「花配好词」更顺手，单位是反应时的散布。真的测验隔一段时间再做，也会这样动。</p>` : ""}<h3>有人试过八种办法去推它</h3><div class="wide" id="eight"></div><p class="lead">${tag("data")} 2016 年，6321 人。对种族的反应测验，八种办法当场都让分数变小了。过了几小时到几天再测，一种都没剩下。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再做一次" : "先去做一遍"}</button></div>`
  if (g) chart($("#me", host), ctx, (w) => { const l = 20, r = w - 20, x = (v) => l + ((Math.max(-1.5, Math.min(2, v)) + 1.5) / 3.5) * (r - l), H = 150; return plot(w, H, L(l, 90, r, 90) + L(x(0), 24, x(0), 96, "soft dash") + T(x(0), 16, "一样顺手", "soft") + [-1, 0, 1, 2].map((v) => L(x(v), 90, x(v), 95) + T(x(v), 114, v, "soft")).join("") + T(l, 142, "虫配好词更顺", "soft", "start") + T(r, 142, "花配好词更顺", "soft", "end") + L(x(a.d), 66, x(b.d), 66, "b bold") + D(x(a.d), 66, 8, "a") + D(x(b.d), 66, 8, "b") + T(x(a.d), 46, "一", "hand a") + T(x(b.d) + (Math.abs(x(a.d) - x(b.d)) < 20 ? 20 : 0), 46, "二", "hand b"), `第一遍 ${a.d.toFixed(2)}，第二遍 ${b.d.toFixed(2)}`) })
  chart($("#eight", host), ctx, (w) => { const k = Math.min(46, (w - 30) / 8), x0 = (w - 8 * k) / 2, row = (y, on, n) => T(x0, y - 8, n, "hand", "start") + Array.from({ length: 8 }, (_, i) => `<rect class="bar ${on ? "b" : "off"}" x="${x0 + i * k + 3}" y="${y}" width="${k - 6}" height="26"/>`).join(""); return plot(w, 150, row(28, true, "当场：八种都有效"), "八种办法当场都有效，几天后都没了").replace("</svg>", row(102, false, "几小时到几天后：零种") + "</svg>") })
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const lane = (k, y, c, name) => part("g" + k, (p) => { p.wash(disc(110, y, 40), c); p.ink(oval(110, y, 41), c + " bold"); p.ink(line(110, y - 40, 110, y - 32) + line(76, y - 20, 82, y - 16) + line(144, y - 20, 138, y - 16), "soft"); p.raw(`<text class="m" x="110" y="${y + 66}">念头</text><text class="m" x="360" y="${y + 66}">做法</text>`); p.ink(line(320, y + 36, 440, y + 36), "soft") }) + part("n" + k, (p) => p.ink(line(0, 0, 0, -30), c + " fat")) + part("m" + k, (p) => { p.wash(disc(0, -32, 16, 38), c); man(p, 0, 0, 72, c + " bold") }) + `<text class="m ${c}" id="t${k}" x="236" y="${y - 34}">${name}</text>`
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：念头拉着做法走，或者两样各走各的">
  ${lane("A", 74, "a", "念头拉着做法")}${lane("B", 220, "b", "各走各的")}
  ${part("rod", (p) => p.ink(line(0, 0, 178, 0), "a bold"))}${part("cut", (p) => p.ink(line(152, 220, 210, 220) + line(270, 220, 330, 220) + line(226, 208, 220, 232) + line(256, 208, 250, 232), "b dash"))}
  ${["pA", "pB"].map((id) => part(id, (p) => p.ink(arrow([-44, 0], [0, 0]), "fat"))).join("")}</svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const A = fade(t, 0), B = fade(t, 0), turn = (id, x, y, deg, v) => { const g = q("#" + id); g.setAttribute("transform", `translate(${x} ${y}) rotate(${deg.toFixed(1)})`); g.setAttribute("opacity", v.toFixed(3)) }
  put(q, "gA", 0, 0, A); put(q, "gB", 0, 0, B); q("#tA").setAttribute("opacity", fade(t, 3.6).toFixed(3)); q("#tB").setAttribute("opacity", fade(t, 10.4).toFixed(3)); const pull = 56 * (mix(t, 5, 6.4) - mix(t, 8.4, 9.4)) + 56 * mix(t, 20.2, 21.6) * (1 - 0.94 * mix(t, 24, 25.4)), rod = q("#rod"); rod.setAttribute("transform", `translate(152 74) scale(${(1 + pull / 178).toFixed(3)} 1)`); rod.setAttribute("opacity", fade(t, 3.6).toFixed(3)); put(q, "cut", 0, 0, fade(t, 10.4))
  const show1 = mix(t, 5, 6.4) - mix(t, 8.4, 9.4), wave = 14 * Math.sin((t - 12) * 3) * fade(t, 12, 12.4, 16), push = mix(t, 19.2, 20.2), back = mix(t, 28, 29.4)
  turn("nA", 110, 74, 46 * show1 + 46 * push * (1 - 0.6 * mix(t, 24, 25)) * (1 - back), A); turn("nB", 110, 220, wave + 46 * push * (1 - 0.6 * mix(t, 24, 25)) * (1 - back), B)
  put(q, "mA", 350 + 56 * show1 + 56 * mix(t, 20.2, 21.6) * (1 - 0.94 * mix(t, 24, 25.4)), 110, A); put(q, "mB", 350, 256, B)
  put(q, "pA", 52 + 8 * push, 50, fade(t, 18.4, 19, 23.4)); put(q, "pB", 52 + 8 * push, 196, fade(t, 18.4, 19, 23.4))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>推一把念头，手会不会跟着动</h2><div id="film"></div>${fold("那换个方向：先一起做事", `<p>2020 年，在打过仗的伊拉克，有人办了业余足球联赛。42 支基督徒球队，一半队里加进三四个穆斯林，另一半加进的还是基督徒，加谁由抽签定。</p><p>有穆斯林队友的人，半年后更愿意和穆斯林一起训练，评奖时也更愿意投给他们。可是对球场外不认识的穆斯林，没看出变化。</p><p>做法先动了，动的范围只到一起踢球的人。</p>`)}`
  player($("#film", host), ctx, { dur: 31, svg: film(), tick: pose, marks: [{ t: 0, cap: "左边是心里一闪而过的念头，右边是真的做出来的事。" }, { t: 3.4, cap: "第一种解释：念头拉着做法走。念头改了，人就改了。" }, { t: 10.2, cap: "第二种解释：测出来的念头像水面，刚看过什么就晃一晃。做法另有来头。" }, { t: 18.2, cap: "怎么分？推一把念头，再看手动不动。" }, { t: 20.4, cap: "第一种的手会跟着走，第二种的不会。" }, { t: 23.8, cap: "492 项研究推过：念头动了一点，做法几乎没动。" }, { t: 27.8, cap: "再过几天，念头也回去了。目前的证据偏向第二种。" }] })
}

// ---------- 4 再深一层 ----------
const SIZE = [["25 人以下", 0.606], ["26 到 34 人", 0.421], ["35 到 48 人", 0.371], ["49 到 77 人", 0.341], ["78 人以上", 0.187]]
function step4(host, ctx) {
  let r = 0.5, k = 1, rho = 0.3
  const cloud = (w) => { const H = Math.min(w, 330), s = (H - 50) / 6.4, cx = w / 2, cy = (H - 30) / 2, c = (v) => Math.max(-3.1, Math.min(3.1, v)); return plot(w, H, L(cx - 3.2 * s, cy + 3.2 * s, cx + 3.2 * s, cy + 3.2 * s) + L(cx - 3.2 * s, cy - 3.2 * s, cx - 3.2 * s, cy + 3.2 * s) + L(cx - 3 * s, cy + 3 * s, cx + 3 * s, cy - 3 * s, "soft dash") + twice(r).map(([a, b]) => D(cx + c(a) * s, cy - c(b) * s, 3.4, "a half")).join("") + T(cx + 3.2 * s, cy + 3.2 * s + 22, "第一次", "soft", "end") + T(cx - 3.2 * s + 6, cy - 3.2 * s + 12, "第二次", "soft", "start") + T(cx, cy + 3.2 * s + 22, `重测相关 ${r.toFixed(2)}`, "hand b", "end"), `两次分数的散点，相关 ${r.toFixed(2)}`) }
  const span = (w) => { const g = guessTrue(1, 0.5), l = 20, rr = w - 20, x = (v) => l + ((v + 2) / 5) * (rr - l), H = 180; return plot(w, H, L(l, 110, rr, 110) + [-2, -1, 0, 1, 2, 3].map((v) => L(x(v), 110, x(v), 115) + T(x(v), 134, v, "soft")).join("") + L(x(0), 26, x(0), 110, "soft dash") + T(x(0) - 6, 34, "一般人", "soft", "end") + D(x(1), 52, 7, "a") + T(x(1) + 12, 58, "测出来 1", "hand a", "start") + L(x(g.mid - 1.96 * g.sd), 86, x(g.mid + 1.96 * g.sd), 86, "b bold") + D(x(g.mid), 86, 6, "b") + T(w / 2, 166, "真正的你：−0.48 到 1.48", "hand b"), "测出来 1，真正的分数在负 0.48 到 1.48 之间") }
  const many = (w) => { const H = 220, l = 44, rr = w - 16, b = 170, x = (n) => l + ((n - 1) / 15) * (rr - l), y = (v) => 16 + (1 - v) * (b - 16), ns = Array.from({ length: 16 }, (_, i) => i + 1); return plot(w, H, L(l, 12, l, b) + L(l, b, rr, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + [1, 4, 8, 12, 16].map((n) => T(x(n), b + 22, n, "soft")).join("") + T(rr, b + 44, "做几遍再平均", "soft", "end") + P(ns.map((n) => [x(n), y(manyTimes(0.5, n))]), "a bold") + D(x(k), y(manyTimes(0.5, k)), 8, "b") + T(Math.min(x(k) + 12, rr - 60), y(manyTimes(0.5, k)) + 26, manyTimes(0.5, k).toFixed(2), "hand b xl", "start"), `做 ${k} 遍，准到 ${manyTimes(0.5, k).toFixed(2)}`) }
  const lid = (w) => rows(w, [{ name: "真的关系", v: rho, c: "a", say: rho.toFixed(2) }, { name: "量出来的关系", v: seen(rho, 0.5, 0.5), c: "b", say: seen(rho, 0.5, 0.5).toFixed(2) }], { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], show: (v) => v, label: `真的 ${rho.toFixed(2)}，量出来 ${seen(rho, 0.5, 0.5).toFixed(2)}` })
  const small = (w) => { const H = 236, k2 = (w - 20) / 5, b = 176; return plot(w, H, L(10, b, w - 10, b) + SIZE.map(([, v], i) => `<rect class="bar ${i === 4 ? "b" : "off"}" x="${10 + i * k2 + 6}" y="${b - v * 240}" width="${k2 - 12}" height="${v * 240}"/>` + T(10 + i * k2 + k2 / 2, b - v * 240 - 8, v.toFixed(2), "hand" + (i === 4 ? " b" : ""))).join("") + T(14, b + 26, "实验组人最少", "soft", "start") + T(w - 14, b + 26, "人最多", "soft", "end") + T(w / 2, b + 54, "减少偏见的效果", "hand"), "人最少的五分之一 0.61，人最多的五分之一 0.19") }
  const figure = (w, i) => [cloud, span, many, lid, small, small][i](w)
  const steps = [
    { f: "分数 = 真正的你 + 今天的运气", s: `${tag("data")} 58 个结果合起来，这种反应测验隔一段时间再做，相关只有 0.50。一半是人，一半是运气。拖一拖，看两次对得多齐。`, side: slide("r", "重测相关", 0, 0.98, 0.02, 0.5, "0.50") },
    { f: `真分 ≈ 0.5 × 分数，上下 1.96 × ${root("r(1 − r)")}`, s: "测出来比一般人高 1，真正的你最可能只高 0.5，范围从 −0.48 到 1.48，连比一般人高还是低都说不准。所以一次的分数不能拿来给人下判决。" },
    { f: `做 k 遍取平均：${frac("k × 0.5", "1 + (k − 1) × 0.5")}`, s: "运气会互相抵掉。4 遍到 0.8，9 遍到 0.9。一大群人的平均也一样，单个人看不清，一群人看得清。", side: slide("k", "做几遍", 1, 16, 1, 1) },
    { f: `量出来 = 真的关系 × ${root("r₁ × r₂")}`, s: "念头量不准，做法也量不准，关系就被压低。假定两边都是 0.5，真有 0.3 也只看见 0.15。综合研究里看见的是 0.10 到 0.27，看你收进哪些实验。", side: slide("p", "真的关系", 0, 1, 0.05, 0.3, "0.30") },
    { f: "越小的实验，效果越大", s: `${tag("data")} 418 个减少偏见的实验，按人数排队分成五份。人最少的一份 0.61，人最多的一份 0.19。作者怀疑，没效果的小实验没发表，剩下的看着就特别好。` },
    { f: "现在还在争什么", s: `${tag("open")} 改了念头，做法没动，是两者真的没关系，还是两边都量得太糙？一派要换更准的尺子，一派说别盯着念头了，直接改做事的规矩。接触的好处能不能传到不认识的人身上，也还没定。` },
  ]
  host.innerHTML = `<h2>先看尺子，再看人</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "r", (v) => { r = v; redraw() }, (v) => v.toFixed(2)); drag(host, "k", (v) => { k = v; redraw() }); drag(host, "p", (v) => { rho = v; redraw() }, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "重测相关是 0.5。他测出来比一般人高 2，真正的他，最可能比一般人高多少？", ok: (v) => v === 1, right: "0.5 × 2 = 1。越不准的尺子，越要往中间拉。", wrong: "用重测相关去乘测出来的分数。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>能改，比宣传的小得多</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 2019 年综合 492 项研究、8 万 7 千多人。反应测验的分数能动，多半不到 0.30；做法几乎没跟着动。97% 的样本只见了一面，八成是大学生。</p><p>面对面接触，28 个随机实验合起来 0.28。只靠想象接触，大实验里只剩 0.12。</p></div></div><p class="lead">要写清条件：当场有效的，过几天不一定在；针对种族的，比针对别的弱。</p>${src(["Forscher 等 2019，读了全文的大部分。", "Greenwald 和 Lai 2020，重测相关 0.50 来自 58 个结果。三次综合研究里，它和做法的相关是 0.27、0.14、0.10。", "Lai 等 2016，6321 人，只读了摘要。九种里有一种是假的办法，当场也有效。", "Paluck 等 2021，418 个实验，读了全文的大部分。", "Paluck 等 2019，27 个接触的随机实验，只读了摘要。", "Mousa 2020，足球联赛，看的是研究机构写的介绍，529 名球员。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "所有办法合起来，418 个实验", v: 0.357, lo: 0.357 - 0.039, hi: 0.357 + 0.039, c: "soft", say: "0.36" }, { name: "其中人最多的五分之一", v: 0.187, lo: 0.187 - 0.043, hi: 0.187 + 0.043, c: "b", say: "0.19" }, { name: "面对面接触", v: 0.28, lo: 0.28 - 0.098, hi: 0.28 + 0.098, c: "a", say: "0.28" }, { name: "想象接触，人多的实验", v: 0.12, c: "soft", say: "0.12" }], { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], show: (v) => v, axis: "偏见减少多少", label: "合起来 0.36，人最多的 0.19，面对面接触 0.28，想象接触 0.12" }))
}

export default {
  id: "bias",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "别光想着改念头，找件事一起做", art: (p) => { p.wash(disc(98, 140, 24, 58), "a"); man(p, 98, 206, 116, "a bold"); p.wash(disc(382, 140, 24, 58), "b"); man(p, 382, 206, 116, "b bold"); p.wash(disc(240, 176, 28), "s"); p.ink(oval(240, 176, 29), "bold"); p.ink(poly([240, 162], [253, 172], [248, 187], [232, 187], [227, 172], [240, 162]) + line(240, 162, 240, 148) + line(253, 172, 267, 168) + line(248, 187, 256, 199) + line(232, 187, 224, 199) + line(227, 172, 213, 168)); p.ink(arrow([128, 150], [160, 134], [198, 160]), "a"); p.ink(arrow([352, 150], [320, 134], [282, 160]), "b"); p.ink(line(36, 210, 444, 210), "soft") }, text: "对哪一类人有点别扭，光提醒自己「不要有偏见」多半留不住。找一件要一起做成的事，同一队踢球、同一组作业，从认识的那几个人开始。", note: "足球联赛那样的随机实验支持这一条，不过好处多半停在认识的人身上。", ask: "反应测验的分数当场变小了，为什么还不能说偏见减少了？", ans: "一次的分数一半是运气；当场的变化过几天就没了；而且分数变了，做法几乎没跟着变。" },
}
