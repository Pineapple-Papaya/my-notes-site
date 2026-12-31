// 用公开题目量一量自己
import { alphaK, truth, half, turned, MINI } from "./trait.js"
import { rng, pdf } from "./kernel.js"
import { part, line, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, clamp, pct, ease } from "./ui.js"
import { S, save } from "./store.js"

// 公开题库 IPIP 的二十题短卷，自己翻的中文。第三项：同意是不是算往右
const Q = [
  ["e", "聚会上，我是带动气氛的人", 1], ["a", "我体谅别人的感受", 1], ["c", "该做的家务，我马上就做完", 1], ["n", "我的情绪常常起伏", 1], ["o", "我的想象力很生动", 1],
  ["e", "我话不多", 0], ["a", "我对别人的难处不感兴趣", 0], ["c", "用过的东西，我常忘了放回原处", 0], ["n", "大多数时候，我很放松", 0], ["o", "我对抽象的想法不感兴趣", 0],
  ["e", "聚会上，我会和很多不同的人聊天", 1], ["a", "我能感觉到别人的情绪", 1], ["c", "我喜欢有条理", 1], ["n", "我容易心烦", 1], ["o", "抽象的想法，我理解起来很吃力", 0],
  ["e", "我习惯待在不起眼的地方", 0], ["a", "我对别人其实没什么兴趣", 0], ["c", "我常把事情弄得一团糟", 0], ["n", "我很少心情低落", 0], ["o", "我的想象力不太好", 0],
]
const AGAIN = [[3, "我的心情一会儿好，一会儿坏"], [5, "和大家在一起，我说得少"], [7, "东西用完，我常随手一放"], [14, "太抽象的东西，我听着费劲"]] // 换个说法再问一遍
const ORDER = [...Array(15).keys(), "r0", 15, 16, "r1", 17, "r2", 18, 19, "r3"]
const FIVE = ["不符合", "不太符合", "说不准", "有点符合", "很符合"]
const LINES = { e: ["外向", "待在后面", "带动气氛"], a: ["体谅", "先顾自己的事", "常留意别人"], c: ["条理", "随手一放", "马上收好"], n: ["起伏", "平稳", "起起落落"], o: ["好奇", "爱实在的", "爱想象"] }
const runs = () => S().runs.filter((r) => r.id === "ruler")
const mean4 = (a, k) => { const v = Q.flatMap((q, i) => (q[0] === k ? [turned(a[i], q[2])] : [])); return v.reduce((x, y) => x + y, 0) / v.length }
let now = null

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= { i: 0, got: {} }
  const show = (focus) => {
    const id = ORDER[now.i], text = typeof id === "string" ? AGAIN[+id[1]][1] : Q[id][1]
    host.innerHTML = `<h2>平常的你，这句话像不像？</h2><div class="thin" role="img" aria-label="第 ${now.i + 1} 句，一共 ${ORDER.length} 句"><u style="width:${(now.i / ORDER.length) * 100}%"></u></div><p class="ask1" id="line" tabindex="-1">${text}</p><div class="fives" role="group" aria-label="像不像">${FIVE.map((s, k) => `<button type="button" data-v="${k + 1}" ${now.got[id] === k + 1 ? 'aria-pressed="true"' : ""}><i style="--z:${10 + Math.abs(k - 2) * 7}px"></i>${s}</button>`).join("")}</div><div class="row mid">${now.i ? '<button type="button" class="plain" id="prev">上一句</button>' : ""}</div><p class="note">题目来自一套谁都能用的公开题库，中文是我翻的。翻译没有验证过，拿来体验，不当测评。回答只留在你这台设备的浏览器里，下一步就能一键清掉。</p>`
    $$(".fives button", host).forEach((b) => (b.onclick = () => {
      now.got[id] = +b.dataset.v
      if (++now.i < ORDER.length) return show(true)
      addRun(S, save, { id: "ruler", at: new Date().toISOString(), a: Q.map((_, i) => now.got[i]), r: AGAIN.map((_, i) => now.got["r" + i]) })
      now = null; ctx.go(2)
    }))
    const prev = $("#prev", host); if (prev) prev.onclick = () => { now.i--; show(true) }
    if (focus) $("#line", host).focus({ preventScroll: true })
  }
  show()
}

// ---------- 2 你的结果 ----------
const bands = (w, a) => {
  const l = 14, r = w - 14, x = (v) => l + ((v - 1) / 4) * (r - l), gap = 74, H = 5 * gap + 6
  return plot(w, H, Object.entries(LINES).map(([k, [name, lo, hi]], i) => { const y = 34 + i * gap, v = mean4(a, k), q = half(k), A = x(clamp(v - q, 1, 5)), B = x(clamp(v + q, 1, 5)); return T(w / 2, y - 14, name, "hand") + T(l, y + 30, lo, "soft", "start") + T(r, y + 30, hi, "soft", "end") + L(l, y, r, y, "off") + [1, 2, 3, 4, 5].map((u) => L(x(u), y - 4, x(u), y + 4, "soft")).join("") + `<rect class="band5" x="${A.toFixed(1)}" y="${y - 9}" width="${(B - A).toFixed(1)}" height="18" rx="9"/>` }).join(""), Object.entries(LINES).map(([k, [n]]) => { const v = mean4(a, k), q = half(k); return `${n}：从 ${clamp(v - q, 1, 5).toFixed(1)} 到 ${clamp(v + q, 1, 5).toFixed(1)}` }).join("；"))
}
function step2(host, ctx) {
  const g = runs().at(-1)
  if (!g) {
    host.innerHTML = `<h2>五条线，每条上是一段，不是一个点</h2><p class="lead">先去答完二十四句，这里会画出你这次的五段。</p><div class="row mid"><button type="button" class="main" id="redo">先去答题</button></div>`
    $("#redo", host).onclick = () => ctx.go(1)
    return
  }
  const pairs = AGAIN.map(([i, s], k) => [Q[i][1], s, g.a[i], g.r[k]]), moved = pairs.filter((p) => p[2] !== p[3]).length
  host.innerHTML = `<h2>每条线上是一段，不是一个点</h2><div class="wide" id="bd"></div><p class="lead">真实的你，多半在这一段里的某处。段有多宽，看的是尺子抖得多厉害。左右两头没有好坏，只是不同。</p><h3>${moved ? `同一个意思问了两遍，有 ${moved} 处你答得不一样` : "同一个意思问了两遍，这次你都答得一样"}</h3><ul class="twice">${pairs.map(([a, b, u, v]) => `<li class="${u === v ? "" : "off"}"><p>${a}<i>${FIVE[u - 1]}</i></p><p>${b}<i>${FIVE[v - 1]}</i></p></li>`).join("")}</ul><p class="lead">${moved ? "隔了几分钟，你没有变，答案先变了。这就是尺子在抖。" : "隔几周再来一次，多半会有几处不同。"}</p><p class="note">段的宽度，借的是 2019 年一份中文研究里 256 个大学生答同一套题的数，那边用的不是我这版翻译。没有拿你和别人比，因为没找到能放心用的对照。</p><div class="row mid"><button type="button" class="plain" id="redo">再量一次</button><button type="button" id="wipe">清掉我的回答</button></div><p class="out" id="gone" aria-live="polite"></p>`
  chart($("#bd", host), ctx, (w) => bands(w, g.a))
  $("#redo", host).onclick = () => ctx.go(1)
  $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((r) => r.id !== "ruler"))); step2(host, ctx); host.append(Object.assign(document.createElement("p"), { className: "lead", id: "gone", textContent: "这一题的回答都清掉了。" })) }
}

// ---------- 3 怎么回事 ----------
const N = 42, SPOT = (() => { const g = rng(6), bin = {}; return Array.from({ length: N }, () => { const k = clamp(Math.round(g.norm() * 2.1), -6, 6); bin[k] = (bin[k] ?? 0) + 1; return [k * 17, bin[k]] }) })()
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一个人站在一把尺子上，一次次量出来的点落在不同的地方">
  ${part("ax", (p) => { p.ink(line(24, 236, 456, 236), "bold"); for (let i = 0; i < 13; i++) p.ink(line(36 + i * 34, 236, 36 + i * 34, i % 3 ? 244 : 250)) })}
  ${part("me1", (p) => man(p, 0, 0, 78, "a bold"))}${part("d1", (p) => { p.wash(disc(0, 0, 9), "b"); p.ink(oval(0, 0, 9.4), "b bold") })}${part("d2", (p) => { p.wash(disc(0, 0, 9), "b"); p.ink(oval(0, 0, 9.4), "b bold") })}
  <text class="m b" id="l1" x="0" y="0">今天</text><text class="m b" id="l2" x="0" y="0">下周</text>
  ${SPOT.map((_, i) => `<circle class="pt b" id="s${i}" r="7"/>`).join("")}
  <text class="m a" id="q1" x="240" y="40">人变了</text><text class="m b" id="q2" x="240" y="40">尺子在抖</text><text class="m" id="q3" x="240" y="40">隔一会儿就再量</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 5, 5.6, 10.6), B = fade(t, 11.4, 12, 18.4), C = fade(t, 19.2, 19.8), walk = ease((t - 6) / 2) * (1 - ease((t - 10.4) / 0.8))
  put(q, "ax", 0, 0); put(q, "me1", 206 + 102 * walk, 232, 1)
  const lab = (id, x, y, v) => { const e = q("#" + id); e.setAttribute("x", x); e.setAttribute("y", y); e.setAttribute("opacity", v.toFixed(3)) }
  const late = t >= 24, two = 1 - B, one = fade(t, 0.8) * two, next = C > 0 ? C * (late ? fade(t, 24, 24.6) : fade(t, 20.4)) : fade(t, 2.6) * two, x2 = C > 0 ? (late ? 330 : 236) : 308
  put(q, "d1", C > 0 ? 150 : 182, 262, one); lab("l1", C > 0 ? 150 : 182, 292, one); put(q, "d2", x2, 262, next); lab("l2", x2 + (C > 0 && !late ? 14 : 0), 292, next)
  q("#l1").textContent = C > 0 ? "刚才" : "今天"; q("#l2").textContent = C > 0 ? (late ? "一年后" : "十分钟后") : "下周"
  SPOT.forEach(([x, h], i) => { const a = 12.2 + i * 0.12, f = ease((t - a) / 0.5), e = q("#s" + i); e.setAttribute("cx", 206 + x * 1.15); e.setAttribute("cy", (40 + (226 - 14 * h - 40) * f + 6).toFixed(1)); e.setAttribute("opacity", (f * B * 0.6).toFixed(3)) })
  q("#me1").setAttribute("opacity", (1 - 0.7 * B * fade(t, 12.2)).toFixed(3))
  lab("q1", 240, 40, A); lab("q2", 240, 40, B); lab("q3", 240, 40, C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>今天和下周答得不一样，是人变了吗？</h2><div id="film"></div>${fold("为什么不把题出得更准一点", `<p>再好的一句话，每人也会想起不同的场合。「聚会上」，有人想到寝室四个人，有人想到一百人的晚会。</p><p>所以一道题总会抖。办法是多问几道，让抖的方向互相抵掉。下一步就算这个。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "今天量在这儿，下周量在那儿。差出来的这一截，是什么？" }, { t: 4.8, cap: "第一种解释：人变了。这一周里，你真的往右走了一段。" }, { t: 11.2, cap: "第二种解释：人没动，是尺子在抖。量几十次，点会堆成一座小山。" }, { t: 19, cap: "怎么分？隔十分钟就再量。这么短，人来不及变，差出来的都是抖。" }, { t: 24, cap: "再隔一年量。要是差得比十分钟那次多，多出来的才可能是人变了。" }, { t: 28, cap: "一份中文研究里，91 个人隔五六周再答，五个维度两次的相关是 0.69 到 0.77。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let k = 4, r1 = 0.2, rel = 0.8, at = 70, dif = 0.6
  const split = (w) => { const H = 210, l = 14, r = w - 14, W = r - l, bar = (y, a, name, b2) => T(l, y - 12, name, "hand", "start") + `<rect class="bar a" x="${l}" y="${y}" width="${(W * a).toFixed(1)}" height="30"/><rect class="bar b" style="opacity:.55" x="${(l + W * a).toFixed(1)}" y="${y}" width="${(W * b2).toFixed(1)}" height="30"/>`; return plot(w, H, bar(40, 0.2, "一道题", 0.8) + bar(124, 0.2, "四道题平均", 0.2) + T(l, 184, "青色是真的差别，橙色是抖", "soft", "start"), "一道题里真的占两成；四道平均，真的没变，抖只剩四分之一") }
  const curveK = (w) => { const H = 250, l = 42, r = w - 14, b = 206, x = (v) => l + ((v - 1) / 29) * (r - l), y = (v) => b - v * (b - 14), v = alphaK(k, r1); return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((u) => T(l - 6, y(u) + 5, u, "soft", "end")).join("") + [1, 10, 20, 30].map((u) => T(x(u), b + 22, u, "soft", u === 30 ? "end" : "middle")).join("") + P(Array.from({ length: 30 }, (_, i) => [x(i + 1), y(alphaK(i + 1, r1))]), "a bold") + D(x(k), y(v), 8, "b") + T(Math.min(w - 70, x(k) + 12), y(v) + 28, v.toFixed(2), "hand b xl", "start") + T(r, 246, "几道题", "soft", "end"), `${k} 道题，可靠 ${v.toFixed(2)}`) }
  const band = (w) => { const H = 236, l = 14, r = w - 14, b = 170, x = (z) => l + ((z + 3.2) / 6.4) * (r - l), y = (z) => b - pdf(z) * 330, xs = Array.from({ length: 81 }, (_, i) => -3.2 + i * 0.08), [lo, hi] = truth(at / 100, rel), zz = (p) => { let a = -6, c = 6; for (let i = 0; i < 50; i++) { const m = (a + c) / 2; (0.5 * (1 + erf(m / Math.SQRT2)) < p) ? (a = m) : (c = m) } return a }, A = Math.max(-3.2, zz(lo)), B = Math.min(3.2, zz(hi)), I = xs.filter((v) => v >= A && v <= B); return plot(w, H, `<path class="area b" d="M${x(A).toFixed(1)} ${b}${[A, ...I, B].map((v) => `L${x(v).toFixed(1)} ${y(v).toFixed(1)}`).join("")}L${x(B).toFixed(1)} ${b}Z"/>` + P(xs.map((v) => [x(v), y(v)]), "bold") + L(l, b, r, b) + L(x(A), b + 12, x(B), b + 12, "b fat") + L(x(zz(at / 100)), b + 20, x(zz(at / 100)), y(zz(at / 100)) - 10, "a bold") + T(clamp(x(zz(at / 100)), 60, w - 60), y(zz(at / 100)) - 18, `量在 ${at}`, "hand a") + T(w / 2, 222, `真实位置：第 ${Math.round(lo * 100)} 到第 ${Math.round(hi * 100)}`, "hand b"), `可靠 ${rel.toFixed(2)}，量在第 ${at}，真实位置在第 ${Math.round(lo * 100)} 到第 ${Math.round(hi * 100)}`) }
  const erf = (v) => { const t = 1 / (1 + 0.3275911 * Math.abs(v)), s = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-v * v); return v < 0 ? -s : s }
  const gapE = half("e") * Math.SQRT2
  const change = (w) => { const H = 190, l = 14, r = w - 14, x = (v) => l + ((v - 1) / 4) * (r - l), y = 92, out = dif > gapE; return plot(w, H, L(l, y, r, y, "bold") + [1, 2, 3, 4, 5].map((v) => L(x(v), y - 5, x(v), y + 5) + T(x(v), y + 28, v, "soft")).join("") + `<rect class="band5" x="${x(2.5).toFixed(1)}" y="${y - 9}" width="${(x(1 + gapE) - x(1)).toFixed(1)}" height="18" rx="9"/>` + D(x(2.5), y, 8, "a") + D(x(Math.min(5, 2.5 + dif)), y, 8, "b") + T(x(2.5), y - 24, "上次", "hand a") + T(Math.max(x(2.5) + 44, x(Math.min(5, 2.5 + dif))), y - 24, "这次", "hand b") + T(w / 2, 160, out ? "出了抖的范围，像是真的变了" : "还在抖的范围里，说不准", "hand " + (out ? "b" : "")), `差 ${dif.toFixed(1)} 分，${out ? "超出" : "没超出"}抖的范围 ${gapE.toFixed(1)}`) }
  const both = (w) => rows(w, [{ name: "题和题合不合拍", v: 0.593, lo: 0.593, hi: 0.752, c: "a", say: "0.59 到 0.75" }, { name: "隔几周再答，像不像", v: 0.803, lo: 0.803, hi: 0.873, c: "b", say: "0.80 到 0.87" }], { gap: 66, show: (v) => v.toFixed(2), axis: "只有两道题的外向尺子", label: "两道题的外向尺子：合拍程度 0.59 到 0.75，隔几周再答 0.80 到 0.87" })
  const figs = [split, curveK, band, change, both]
  const steps = [
    { f: "一道题 = 真的 + 抖", s: `${tag("math")} 设一道题里，真的差别占 r，抖占 1 − r。四道题平均，真的那份原样留着，四次抖互不相干，平均以后只剩四分之一。` },
    { f: `可靠 = ${frac("k·r", "1 + (k − 1)·r")}`, s: `${tag("math")} 真的占 r，抖剩下 (1 − r) / k，真的占全部的几成，整理一下就是上面这条。每道题只有两成是真的时，4 道 0.50，8 道 0.67，16 道 0.80。`, side: slide("k", "几道题", 1, 30, 1, 4) + slide("r", "一道题里真的占", 0.1, 0.6, 0.05, 0.2, "0.20") },
    { f: "量出来第 70，真的在哪", s: `${tag("math")} 假设是一座钟形的山，把一百个人从左排到右。尺子可靠 0.8，量出来排第 70 的人，真实位置九成五落在第 34 到第 91。拖到 0.95，还是有一截。`, side: slide("p", "尺子可靠", 0.5, 0.95, 0.05, 0.8, "0.80") + slide("a", "量出来排第", 5, 95, 5, 70) },
    { f: "两次之差，要过 1.96 × √2 × 误差", s: `${tag("math")} 两次量都在抖，差的抖是 √2 倍。照那 256 个大学生的数，外向这条要差过 ${gapE.toFixed(1)} 分，才不像是抖。五分的尺子上，这可不小。`, side: slide("d", "两次差几分", 0, 2, 0.1, 0.6, "0.6") },
    { f: "短尺子就一定不好吗", s: `${tag("open")} 不一定。一套只有两道题的中文外向尺子，两道题之间合拍得一般，隔几周再答却很像。合拍不合拍，和稳不稳，是两回事。该看哪个，还在争。` },
  ]
  host.innerHTML = `<h2>多问几道，抖就互相抵掉</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "k", (v) => { k = v; redraw() }); drag(host, "r", (v) => { r1 = v; redraw() }, (v) => v.toFixed(2)); drag(host, "p", (v) => { rel = v; redraw() }, (v) => v.toFixed(2)); drag(host, "a", (v) => { at = v; redraw() }); drag(host, "d", (v) => { dif = v; redraw() }, (v) => v.toFixed(1))
  exercise($("#ex", host), { q: "一道题里真的占一半。两道题平均，可靠到多少？写成小数。", ok: (v) => Math.abs(v - 2 / 3) < 0.012, right: "2 × 0.5 ÷ 1.5，约 0.67。多一道题，抖就少一半。", wrong: "把 k = 2、r = 0.5 放进那条式子。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>看一群人够用，看一个人要带着宽度</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("ok")}<div><p>${tag("data")} 这套二十题的短尺子，在 256 个中国大学生身上，可靠程度是 0.60 到 0.73。</p><p>拿来比一群人和另一群人，够用。拿来说「你是什么样」，那一段宽到几乎占了线的四成。</p></div></div><p class="lead">长一些的尺子会窄不少。44 题的中文版，可靠程度大多在 0.70 到 0.81。想认真了解自己，找长的，隔一阵再答一次。</p>${src(["二十道题：公开题库 IPIP 的短卷，Donnellan 等 2006 编的，只读了摘要；中文是我翻的，没有验证。", "Zhang 等 2019，256 个大学生答了同一套题的中文版，读了大部分。", "Carciofo 等 2016，44 题和 10 题的中文版，隔五六周再答的是 91 人，读了大部分。", "段的宽度 = 1.96 × 标准差 × √(1 − 可靠程度)。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [["外向", "e"], ["体谅", "a"], ["条理", "c"], ["起伏", "n"], ["好奇", "o"]].map(([name, k]) => ({ name, v: MINI[k][1], c: "a", say: MINI[k][1].toFixed(2) })), { gap: 46, show: (v) => v.toFixed(2), axis: "可靠程度", label: "外向 0.73，体谅 0.61，条理 0.60，起伏 0.71，好奇 0.71" }))
}

export default {
  id: "ruler",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看任何测试结果，先问误差有多宽", art: (p) => { p.ink(line(30, 150, 450, 150), "bold"); for (let i = 0; i < 11; i++) p.ink(line(50 + i * 38, 150, 50 + i * 38, i % 5 ? 160 : 168)); p.wash(block(170, 128, 170, 42), "b"); p.ink(line(170, 122, 170, 178) + line(340, 122, 340, 178), "b bold"); man(p, 255, 120, 92, "a bold"); p.ink(arrow([238, 196], [176, 196]) + arrow([272, 196], [334, 196]), "b bold") }, text: "体检报告、排名、网上的测试，给你一个数的时候，多问一句：再量一次会差多少？说不出来的，就当它只是个大概。", note: "这条是从误差的算式推出来的。", ask: "一个分数为什么要画成一段？怎么让这一段变窄？", ans: "一道题里有真的差别，也有抖。多问几道，抖互相抵掉，段就变窄。只问一两道，或者只量一次，别太当真。" },
}
