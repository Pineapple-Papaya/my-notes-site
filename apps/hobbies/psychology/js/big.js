// 先提一个大的要求
import { DOORS, gap, needTwo, catchTwo, halves } from "./sway.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const BIG = "每周两小时，陪问题少年谈心，至少做满两年", SMALL = "只去一次，两小时，陪他们逛动物园"
const WAY = ["直接提小的", "先讲一遍大的，再提小的", "先提大的，被拒了再提小的"], REAL = [16.7, 25, 50]
const runs = () => S().runs.filter((r) => r.id === "big")
const ask2 = (p, x, y, k, c, big) => p.at(x, y, k, () => { p.wash(block(-40, -26, 80, 46), c); p.ink(rect(-41, -27, 82, 48) + poly([-20, 21], [-28, 36], [-4, 21]), c + " bold"); p.raw(`<text class="t ${c}" x="0" y="5">${big ? "大" : "小"}</text>`) })

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const first = Math.random() < 0.5, me = [] // 一半人先被问大的
  const scene = (big) => draw(480, 190, (p) => { man(p, 130, 184, 104, "b bold"); p.wash(disc(130, 128, 23, 52), "b"); man(p, 350, 184, 104, "a bold"); ask2(p, 206, 52, big ? 1.35 : 0.9, "b", big); p.ink(line(40, 186, 440, 186), "soft") }, { label: "一个陌生人来问你" })
  const ask = (big) => {
    host.innerHTML = `<h2>${big ? "校门口，有人拦住你" : first ? "他想了想，又说" : "校门口，有人拦住你"}</h2><div class="wide">${scene(big)}</div><blockquote class="card said" tabindex="-1">${big ? `「你好，我们在找义工。${BIG}，没有报酬。你愿意吗？」` : first ? `「没关系。那，${SMALL}，可以吗？」` : `「你好，我们在找义工，陪一群问题少年。${SMALL}，没有报酬。你愿意吗？」`}</blockquote><div class="row mid"><button type="button" id="yes">愿意</button><button type="button" id="no">不了</button></div>`
    const done = (v) => { me.push([big ? 1 : 0, v]); big && !v ? ask(false) : bet() }
    $("#yes", host).onclick = () => done(1); $("#no", host).onclick = () => done(0)
    $(".said", host).focus({ preventScroll: true })
  }
  const bet = () => {
    const got = Array(3).fill(null)
    host.innerHTML = `<h2>换你去找义工，三种说法各有几成人答应？</h2><p class="lead">最后问的都是同一件小事：${SMALL}。猜猜一百个学生里，有几个会答应。</p><div class="ranks one">${WAY.map((n, i) => `<label><span>${n}</span><output>？</output><input type="range" min="0" max="100" step="1" value="30" data-i="${i}" aria-label="${n}，一百个人里几个答应"></label>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" disabled>就这么猜</button></div>`
    $$(".ranks input", host).forEach((s) => { const set = () => { got[+s.dataset.i] = +s.value; $("output", s.parentElement).textContent = s.value; $("#ok", host).disabled = got.includes(null) }; s.oninput = set; s.onclick = set })
    $("#ok", host).onclick = () => { addRun(S, save, { id: "big", at: new Date().toISOString(), first: first ? 1 : 0, me, got }); ctx.go(2) }
  }
  host.innerHTML = `<h2>有人来找你帮个忙</h2><div class="wide">${draw(480, 190, (p) => { man(p, 130, 184, 104, "b bold"); p.wash(disc(130, 128, 23, 52), "b"); man(p, 350, 184, 104, "a bold"); p.ink(arrow([176, 120], [240, 104], [304, 120]), "b"); p.ink(line(40, 186, 440, 186), "soft") }, { cls: "go", label: "一个陌生人朝你走来" })}</div><p class="lead">想象真的在校门口，按自己平时会说的来答。</p><div class="row mid"><button type="button" class="main" id="go">走过去</button></div>`
  $("#go", host).onclick = () => ask(first)
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), best = g ? g.got.indexOf(Math.max(...g.got)) : 0, off = g ? g.got.reduce((a, v, i) => a + Math.abs(v - REAL[i]), 0) / 3 : 0
  const head = !g ? "先被拒一次，答应的人反而更多" : best === 2 ? "你猜对了：先被拒一次，反而更好办" : "最管用的，是先被拒一次再退一步"
  const small = g?.me.find((x) => !x[0])
  host.innerHTML = `<h2>${head}</h2>${g ? `<p class="reveal">没有人真的在找义工。你这边是抽签决定的：${g.first ? "先问大的，再问小的" : "直接问小的"}。${small ? `那件小事，你${small[1] ? "答应了" : "没答应"}。` : "大的你一口答应了，小的就没再问。"}</p>` : ""}<div class="wide" id="me"></div><p class="lead">${tag("data")} 1975 年，美国的大学校园里，每种说法问 24 个人。${g ? `你平均差了 ${Math.round(off)} 个百分点。` : ""}</p><h3>隔了四十多年，在德国照做一遍</h3><div class="wide" id="now"></div><p class="lead">${tag("data")} 2021 年发表，391 人。直接问，34% 答应；先提大的再退，51%。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再来一次" : "先去校门口"}</button></div>`
  chart($("#me", host), ctx, (w) => { const l = 16, r = w - 20, x = (v) => l + (v / 100) * (r - l), H = 216; return plot(w, H, REAL.map((v, i) => { const y = 40 + i * 50; return T(l, y - 12, WAY[i], "hand", "start") + L(l, y + 6, r, y + 6, "off") + (g ? L(x(g.got[i]), y + 6, x(v), y + 6, "soft bold") + D(x(g.got[i]), y + 6, 5.5, "ring soft") : "") + D(x(v), y + 6, 7, i === 2 ? "b" : "a") + T(x(v) + (g && g.got[i] > v ? -12 : 12), y + 12, `${Math.round(v)}%`, "hand " + (i === 2 ? "b" : "a"), g && g.got[i] > v ? "end" : "start") }).join("") + L(l, 172, r, 172) + [0, 50, 100].map((v) => T(x(v), 192, v + "%", "soft", v === 100 ? "end" : v ? "middle" : "start")).join("") + (g ? T(r, 212, "空心圈是你猜的", "soft", "end") : ""), "直接提小的 17%，先讲一遍大的 25%，被拒了再提小的 50%") })
  chart($("#now", host), ctx, (w) => rows(w, [{ name: "直接提小的", v: 0.34, c: "a", say: "34%" }, { name: "先提大的，被拒了再提小的", v: 0.51, c: "b", say: "51%" }], { gap: 50, label: "34% 对 51%" }))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const lane = (k, y, c, name) => part("g" + k, (p) => { p.wash(disc(0, -36, 17, 42), c); man(p, 0, 0, 82, c + " bold"); }) + part("y" + k, (p) => man(p, 0, 0, 82)) + part("l" + k, (p) => p.ink(line(60, y + 2, 440, y + 2), "soft")) + `<text class="m ${c}" id="t${k}" x="250" y="${y + 28}">${name}</text>` + part("n" + k, (p) => { p.wash(disc(0, -36, 17, 42), "s"); man(p, 0, 0, 82, "soft") }) + part("b" + k, (p) => ask2(p, 0, 0, 0.86, c, true)) + part("s" + k, (p) => ask2(p, 0, 0, 0.52, c, false)) + part("ok" + k, (p) => p.ink(poly([-14, 0], [-4, 11], [16, -12]), c + " fat"))
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：你退我也退，或者小的显得更小">${lane("A", 112, "a", "你退一步，我也该退一步")}${lane("B", 254, "b", "和大的一比，小的不算什么")}</svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const A = fade(t, 0.2), B = fade(t, 10), swap = mix(t, 18.4, 19.6)
  ;[["A", 112, A, 1.4, 4.4], ["B", 254, B, 11, 13.4]].forEach(([k, y, v, t1, t2]) => {
    const back = k === "A" ? mix(t, 4.2, 5.4) : 0, near = k === "A" ? mix(t, 6, 7.2) : 0
    put(q, "l" + k, 0, 0, v); put(q, "g" + k, 150 - 34 * back * (1 - swap) - 40 * swap, y, v * (1 - swap)); put(q, "n" + k, 60 + 60 * swap, y, v * swap)
    put(q, "y" + k, 366 - 30 * near * (1 - swap), y, v)
    const again = 20.4, bigOn = fade(t, t1, t1 + 0.5, 18), smallOn = fade(t, t2, t2 + 0.5, 18) + fade(t, again)
    put(q, "b" + k, 206, y - 78, v * bigOn * (1 - 0.72 * fade(t, t2))); put(q, "s" + k, 280 - 60 * swap, y - 56, v * smallOn)
    const real = mix(t, 26, 27)
    put(q, "ok" + k, 404, y - 70, k === "A" ? fade(t, 7.4, 8, 18) : fade(t, 15.4, 16, 18) + fade(t, 22.6) * (1 - real))
  })
  q("#tA").setAttribute("opacity", fade(t, 4).toFixed(3)); q("#tB").setAttribute("opacity", B.toFixed(3))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是他让了步，还是小的显得小？</h2><div id="film"></div>${fold("那只讲一遍大的呢", `<p>第一次实验里还有一组：把大的讲给你听，但不要你答应，再请你帮小的。要是「一比就显得小」，这组也该很好办。实际是 25%，比直接问的 17% 高一点，差得不多，每组只有 24 人，说不准。</p><p>后来还有人提第三种解释：拒绝了别人心里过意不去，或者不想显得冷漠。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "先提一件很大的，被拒绝了，再提一件小的。" }, { t: 3.8, cap: "第一种解释：他让了一步，按平时的规矩，我也该让一步。" }, { t: 9.8, cap: "第二种解释：和刚才那件大的一比，这件小得不值一提。" }, { t: 18, cap: "怎么分？大的照提，被拒以后换一个人来提小的。" }, { t: 21, cap: "换了人，就没有谁让过步，第一种会失灵。小的还是显得小，第二种照样管用。" }, { t: 25.8, cap: "1975 年量出来：同一个人提，约 55%；换个人提，只有 11%。偏向第一种。每组只有二十来人。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let base = 34, per = 24
  const old = gap(1 / 6, 0.5, 24), now = gap(0.34, 0.51, 195)
  const span = (w) => rows(w, [{ name: "1975 年，每组 24 人", v: old.diff, lo: old.lo, hi: old.hi, c: "a", say: "33 点" }, { name: "2021 年，每组约 195 人", v: now.diff, lo: now.lo, hi: now.hi, c: "b", say: "17 点" }], { min: 0, max: 0.8, ticks: [0, 0.2, 0.4, 0.6], show: (v) => Math.round(v * 100), axis: "多答应几个百分点", label: "1975 年 33 点，2021 年 17 点" })
  const ways = (w) => { const p = base / 100, o = (p / (1 - p)) * 2.02, q2 = o / (1 + o), H = 232, l = 16, r = w - 20, x = (v) => l + v * (r - l); return plot(w, H, `<rect class="bar a" x="${l}" y="24" width="${x(p) - l}" height="26"/><rect class="bar b" x="${l}" y="60" width="${x(q2) - l}" height="26"/>` + T(x(p) + 8, 43, pct(p, 0), "hand a", "start") + T(x(q2) + 8, 79, pct(q2, 0), "hand b", "start") + [["多几个百分点", `${((q2 - p) * 100).toFixed(0)}`], ["是原来的几倍", (q2 / p).toFixed(2)], ["赔率是几倍", "2.02"]].map(([n, v], i) => T(l, 126 + i * 36, n, "hand", "start") + T(r, 126 + i * 36, v, "hand b xl", "end")).join(""), `${pct(p, 0)} 到 ${pct(q2, 0)}`) }
  const see = (w) => { const H = 236, l = 46, r = w - 16, b = 182, x = (n) => l + (n / 200) * (r - l), y = (v) => 14 + (1 - v) * (b - 14), ns = Array.from({ length: 66 }, (_, i) => 5 + i * 3), v = catchTwo(0.34, 0.51, per); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((a) => T(l - 6, y(a) + 5, pct(a, 0), "soft", "end")).join("") + [0, 50, 100, 150, 200].map((n) => T(x(n), b + 22, n, "soft", n === 200 ? "end" : "middle")).join("") + T(r, 228, "每组几个人", "soft", "end") + L(l, y(0.8), r, y(0.8), "soft dash") + P(ns.map((n) => [x(n), y(catchTwo(0.34, 0.51, n))]), "a bold") + D(x(per), y(v), 8, "b") + T(Math.min(w - 80, x(per) + 12), y(v) + 26, pct(v, 0), "hand b xl", "start"), `每组 ${per} 人，看得见的机会 ${pct(v, 0)}`) }
  const act = (w) => { const H = 216, l = 16, r = w - 20, x = (v) => l + ((v - 0.4) / 0.2) * (r - l), row = (y, n, rr, c) => { const [a, b] = halves(rr); return T(l, y - 12, n, "hand", "start") + L(l, y + 6, r, y + 6, "off") + L(x(a), y + 6, x(b), y + 6, c + " bold") + D(x(a), y + 6, 5.5, "ring soft") + D(x(b), y + 6, 7, c) + T(x(a), y + 30, pct(a, 0), "soft") + T(x(b), y + 30, pct(b, 0), c) }; return plot(w, H, row(42, "嘴上答应", 0.126, "a") + row(118, "真的去做", 0.052, "b") + T(l, 206, "○ 直接提", "hand soft", "start") + T(r, 206, "● 先大后小", "hand", "end"), "嘴上答应 44% 对 56%，真的去做 47% 对 53%") }
  const figure = (w, i) => [span, ways, see, act, act][i](w)
  const steps = [
    { f: `误差 = √(${frac("p₁q₁ + p₂q₂", "每组人数")})`, s: `${tag("math")} 1975 年差 33 点，误差 13 点，真值从 8 点到 58 点都说得通。2021 年差 17 点，从 7 点到 27 点。两次不矛盾，后一次准得多。p 是答应的比例，q 是没答应的。` },
    { f: "同一个结果，三种说法", s: "34% 变 51%，可以说「多了 17 点」，也可以说「多了一半」，还可以说「赔率翻倍」。哪个听着吓人，就有人用哪个。保持赔率翻倍，拖一拖原来的比例，看另外两个怎么变。", side: slide("b", "直接提时，几成答应", 2, 95, 1, 34, "34%") },
    { f: "每组要 129 人", s: "真差要是 17 点，每组 24 人，只有两成多的机会看得出来。1975 年三次的差都在 20 点以上，多少带点运气：小样本能看见的，常常是碰巧偏大的那次。", side: slide("n", "每组几个人", 5, 200, 1, 24) },
    { f: "说好和真来，是两回事", s: `${tag("data")} 2012 年的综合：嘴上答应，78 项研究，相关 0.126，换算成 44% 对 56%。真的去做，39 项，0.052，44 变成 47、56 变成 53，已经分不出和零的差别。` },
    { f: "现在还在争什么", s: `${tag("open")} 是互相让步，是过意不去，还是不想显得没良心？三种都有人支持。公益的事管用，换成捐钱、买东西就弱。为什么答应了却没去做，也还没说清。` },
  ]
  host.innerHTML = `<h2>多了 17 点，还是翻了一倍？</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "b", (v) => { base = v; redraw() }, (v) => v + "%"); drag(host, "n", (v) => { per = v; redraw() })
  exercise($("#ex", host), { q: "原来 20% 的人答应，现在 40%。赔率变成原来的几倍？赔率是答应的除以没答应的。", unit: "倍", ok: (v) => Math.abs(v - 2.667) < 0.08, right: "40 ÷ 60 是 0.67，20 ÷ 80 是 0.25，除一下约 2.67。人数只多了一倍，赔率却多了一倍半还多。", wrong: "先算两个赔率：40 ÷ 60，和 20 ÷ 80，再相除。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>嘴上答应，站得住</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("ok")}<div><p>${tag("data")} 1975 年做了三次，每次都是先大后小更好办。2021 年换了国家，照原样再做，还在。</p><p>可是综合研究说，真的去做的人没有多多少。</p></div></div><p class="lead">要写清条件：同一个人提，中间别隔太久，大的那件别离谱到像开玩笑，最好是帮人的事。</p>${src(["Cialdini 等 1975，读了全文，第二次实验的表扫描不清，约 55% 和 31.5% 是认出来的。", "Genschow 等 2021，没读到全文，34%、51% 和 391 人来自一篇介绍。另一篇介绍写的是 410 人。", "Feeley、Anker 和 Aloe 2012，只读了摘要。", "那几个条件，看的是介绍。"])}`
  chart($("#ev", host), ctx, (w) => { const l = 16, r = w - 20, x = (v) => l + (v / 80) * (r - l), gp = 50, base2 = 40 + 4 * gp; return plot(w, base2 + 34, T(l, 18, "○ 直接提小的", "hand soft", "start") + T(r, 18, "● 先大后小", "hand b", "end") + DOORS.map(([n, a, b], i) => { const y = 56 + i * gp; return T(l, y - 10, n, "hand", "start") + L(l, y + 6, r, y + 6, "off") + L(x(a), y + 6, x(b), y + 6, "b bold") + D(x(b), y + 6, 6.5, "b") + D(x(a), y + 6, 5, "ring soft") + T(x(b) + 12, y + 12, Math.round(b) + "%", "hand b", "start") + T(x(a) - 12, y + 12, Math.round(a) + "%", "hand soft", "end") }).join("") + L(l, base2, r, base2) + [0, 20, 40, 60, 80].map((v) => T(x(v), base2 + 22, v + "%", "soft", v === 80 ? "end" : v ? "middle" : "start")).join(""), "四次结果：17 到 50，32 到 55，33 到 54，34 到 51") })
}

export default {
  id: "big",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "他退了一步，不等于你欠他一步", art: (p) => { man(p, 90, 206, 112, "b bold"); p.wash(disc(90, 146, 25, 56), "b"); ask2(p, 184, 54, 1.2, "b", true); p.ink(line(136, 92, 232, 16), "bold"); ask2(p, 262, 118, 0.72, "b", false); man(p, 392, 206, 112, "a bold"); p.wash(disc(392, 146, 25, 56), "a"); p.ink(oval(410, 46, 26, 20), "a"); p.ink(oval(396, 76, 4), "a"); p.raw('<text class="t a" x="410" y="54">？</text>'); p.ink(line(30, 210, 450, 210), "soft") }, text: "别人先提一个离谱的，再说「那就这个小的吧」，先停一下，把大的那件忘掉，只问：他要是一上来就提这个，我会答应吗？", note: "从实验里「直接提小的」那一组推出来的问法，没有单独查它有没有用。", ask: "怎么知道靠的是互相让步，而不是小的显得更小？", ans: "换一个人来提小的。小的还是一样显得小，可是没有谁让过步，答应的人就从约 55% 掉到约 11%。" },
}
