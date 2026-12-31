// 三扇门
import { swap, HOST, swapIf, open as show } from "./odds.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "door"), TIMES = 20
const g0 = { int: (n) => Math.floor(Math.random() * n) }, N3 = "一二三"
const star = (p, x, y, k = 1) => { const q = Array.from({ length: 11 }, (_, i) => { const r = (i % 2 ? 10 : 24) * k, a = (i * Math.PI) / 5 - Math.PI / 2; return [x + r * Math.cos(a), y + r * Math.sin(a)] }); p.wash("M" + q.map((v) => v.map((u) => u.toFixed(1)).join(" ")).join("L") + "Z", "b"); p.ink(poly(...q), "b bold") }
const pic = (i, st) => draw(110, 160, (p) => { // st: shut picked empty prize
  const c = i === 1 ? "b" : "a"
  if (st === "empty" || st === "prize") { p.wash(block(10, 8, 90, 144), "s"); p.ink(rect(10, 8, 90, 144), "bold"); p.ink(line(10, 8, 0, 20) + line(0, 20, 0, 160) + line(0, 160, 10, 152), "soft"); if (st === "prize") star(p, 55, 86); else p.ink(line(40, 116, 70, 116) + line(46, 126, 64, 126), "soft") }
  else { p.wash(block(10, 8, 90, 144), c); p.ink(rect(10, 8, 90, 144), c + " bold"); p.ink(oval(86, 84, 4), c + " bold"); p.text(55, 66, String(i + 1), "t " + c); if (st === "picked") p.ink(oval(55, 58, 22), "bold") }
}, { s: 5 + i })

// ---------- 1 先做 ----------
let log = null
function step1(host, ctx) {
  log ??= []
  const k = log.length, prize = g0.int(3)
  let pick = -1, gone = -1
  host.innerHTML = `<h2 tabindex="-1">三扇门，一扇后面有星星</h2><p class="lead" id="say" aria-live="polite">先点一扇。</p><div class="doors">${[0, 1, 2].map((i) => `<button type="button" data-i="${i}" aria-label="第${N3[i]}扇门">${pic(i, "shut")}</button>`).join("")}</div><div class="row mid" id="act"></div><p class="mark">第 ${k + 1} 局，一共 ${TIMES} 局</p>${k >= 3 ? `<div class="card ask"><p>剩下的 ${TIMES - k} 局，让程序替你玩：</p><div class="row"><button type="button" data-auto="1">每局都换</button><button type="button" data-auto="0">每局都不换</button><button type="button" data-auto="2">抛硬币定</button></div></div>` : ""}<p class="note">星星是画的，点数也是假的。这里不教赌。</p>`
  const doors = $$(".doors button", host), say = $("#say", host), act = $("#act", host), finish = () => { addRun(S, save, { id: "door", at: new Date().toISOString(), log }); log = null; ctx.go(2) }
  const end = (sw) => { const last = sw ? 3 - pick - gone : pick, win = last === prize; log.push([sw ? 1 : 0, win ? 1 : 0]); doors.forEach((b, i) => { b.innerHTML = pic(i, i === prize ? "prize" : "empty") }); say.textContent = `${sw ? "换到" : "留在"}第${N3[last]}扇，${win ? "有星星。" : `空的，星星在第${N3[prize]}扇。`}`; act.innerHTML = `<button type="button" class="main" id="more">${log.length < TIMES ? "下一局" : "看结果"}</button>`; $("#more", act).onclick = () => { if (log.length < TIMES) { step1(host, ctx); $("[data-i]", host).focus({ preventScroll: true }) } else finish() }; $("#more", act).focus({ preventScroll: true }) }
  doors.forEach((b, i) => (b.onclick = () => {
    if (pick >= 0) return
    pick = i; gone = show(g0, prize, pick)
    doors.forEach((x, j) => { x.disabled = true; x.innerHTML = pic(j, j === pick ? "picked" : j === gone ? "empty" : "shut") })
    say.textContent = `你点了第${N3[pick]}扇。主持人知道星星在哪儿，打开了第${N3[gone]}扇，空的。换到第${N3[3 - pick - gone]}扇吗？`
    act.innerHTML = '<button type="button" data-sw="1">换</button><button type="button" data-sw="0">不换</button>'
    $$("[data-sw]", act).forEach((x) => (x.onclick = () => end(+x.dataset.sw))); $("[data-sw]", act).focus({ preventScroll: true })
  }))
  $$("[data-auto]", host).forEach((b) => (b.onclick = () => { while (log.length < TIMES) { const m = +b.dataset.auto, sw = m === 2 ? g0.int(2) : m, right = g0.int(3) === g0.int(3); log.push([sw, sw ? +!right : +right, 1]) } finish() }))
}

// ---------- 2 你的结果 ----------
const tally = (g) => [1, 0].map((s) => { const a = g.log.filter((x) => x[0] === s); return [a.length, a.filter((x) => x[1]).length] })
function pair(w, t) {
  const l = 14, r = w - 60, x = (v) => l + v * (r - l)
  return plot(w, 218, [["换的", 2 / 3, "b"], ["不换的", 1 / 3, "a"]].map(([s, th, c], i) => { const y = 30 + i * 92, [n, k] = t ? t[i] : [0, 0]; return T(l, y - 8, n ? `${s}：${n} 局赢 ${k} 局` : `${s}：你没这样玩过`, "hand", "start") + `<rect class="bar off" x="${l}" y="${y + 4}" width="${r - l}" height="26"/>` + (n ? `<rect class="bar ${c}" x="${l}" y="${y + 4}" width="${Math.max(2, (k / n) * (r - l)).toFixed(1)}" height="26"/>` + T(k / n > 0.22 ? l + 10 : x(k / n) + 8, y + 23, `${Math.round((k / n) * 100)}%`, "hand " + (k / n > 0.22 ? "paper" : c), "start") : "") + L(x(th), y - 2, x(th), y + 38, "bold") + T(x(th), y + 54, `算出来 ${i ? "1/3" : "2/3"}`, "soft") }).join(""), `算出来换的赢三分之二，不换的赢三分之一${t ? `；你换了 ${t[0][0]} 局赢 ${t[0][1]} 局，不换 ${t[1][0]} 局赢 ${t[1][1]} 局` : ""}`)
}
function step2(host, ctx) {
  const g = runs().at(-1), t = g && tally(g), hand = g ? g.log.filter((x) => !x[2]) : [], sw = hand.filter((x) => x[0]).length
  host.innerHTML = `<h2>${!g ? "换的赢三分之二，不换的赢三分之一" : `自己玩的 ${hand.length} 局里，换了 ${sw} 局`}</h2><div class="wide" id="c"></div><p class="lead">粗竖线是算出来的赢面。${g ? "你的柱子和它差一截很正常，每边只有几局，晃得厉害。" : ""}</p><div class="wide" id="b"></div><p class="lead">${tag("math")} 想看准一点，就让程序各玩一千局，柱子会贴到线上。</p><div class="row mid"><button type="button" id="run">各玩一千局</button></div><p class="lead">${tag("data")} 几个国家的实验里，第一次碰上这道题，79% 到 87% 的人不换。${g && hand.length ? (hand[0][0] ? "你第一局就换了，是少的那一边。" : "你第一局也没换。") : ""}</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再玩一遍" : "先去玩一玩"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的记录</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => pair(w, t))
  let big = null
  const b = $("#b", host), many = chart(b, ctx, (w) => (big ? pair(w, big).replace("你换了", "程序换了") : plot(w, 4, ""))) 
  $("#run", host).onclick = (e) => { const one = (s) => { let k = 0; for (let i = 0; i < 1000; i++) k += (g0.int(3) === g0.int(3)) !== !!s; return [1000, k] }; big = [one(1), one(0)]; many(); e.target.textContent = "再各玩一千局" }
  $("#redo", host).onclick = () => { log = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "door"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：剩两扇就当成一半一半。第二种：换了要是输会更难受。最后看主持人为什么开那扇">
  ${[0, 1, 2].map((i) => part("d" + i, (p) => { const c = i === 1 ? "b" : "a"; p.wash(block(70 + i * 126, 70, 88, 132), c); p.ink(rect(70 + i * 126, 70, 88, 132), c + " bold"); p.ink(oval(146 + i * 126, 138, 4), c + " bold") })).join("")}
  ${part("e2", (p) => { p.wash(block(322, 70, 88, 132), "cover"); p.wash(block(322, 70, 88, 132), "s"); p.ink(rect(322, 70, 88, 132), "soft bold"); p.ink(line(350, 170, 382, 170), "soft") })}
  ${part("my", (p) => p.ink(oval(114, 136, 30), "bold"))}<text class="m" id="t0" x="114" y="40">你点的</text>
  <text class="t" id="h1" x="114" y="146">一半？</text><text class="t" id="h2" x="240" y="146">一半？</text>
  <text class="m b" id="s1" x="240" y="244">换了又输：早知道就不动了</text><text class="m" id="s2" x="240" y="276">没换也输：反正本来就是它</text>
  ${part("br", (p) => { p.ink(line(196, 214, 196, 224) + line(196, 224, 410, 224) + line(410, 214, 410, 224), "b bold") })}<text class="t b" id="v2" x="303" y="256">这两扇一共 2/3</text><text class="t a" id="v1" x="114" y="246">1/3</text><text class="m" id="v3" x="240" y="288">他替你把空的那扇挑走了</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = fade(t, 5, 5.6, 10.6), B = fade(t, 11.6, 12.2, 17), C = fade(t, 18)
  put(q, "d0", 0, 0); put(q, "d1", 0, 0); put(q, "d2", 0, 0); put(q, "e2", 0, 0, fade(t, 3, 3.5, 17.4) + C * fade(t, 21.6) * 1); put(q, "my", 0, 0, fade(t, 1) * (1 - A)); op("t0", fade(t, 1)); op("h1", A); op("h2", A); op("s1", B); op("s2", B * fade(t, 14)); put(q, "br", 0, 0, C); op("v2", C); op("v1", C); op("v3", C * fade(t, 22))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是觉得一半一半，还是舍不得手里那扇？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>要是只觉得一半一半，换不换就无所谓，该有差不多一半人换。可是八成人不换。</p><p>所以两件事都有：觉得机会一样，再加上换了又输会更难受，就留在原地了。</p><p>${tag("data")} 门一多，换的人就多：十扇门开掉八扇，剩下那扇显得很特别，「一半一半」就站不稳了。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "你点一扇，主持人打开另一扇空的。" }, { t: 4.8, cap: "第一种解释：剩两扇，那就一半一半，换不换都行。" }, { t: 11.2, cap: "第二种解释：机会一样的话，换了又输最难受，不如不动。" }, { t: 17.6, cap: "换个看法：点的那刻，你手里是 1/3，另外两扇一共 2/3。" }, { t: 21.6, cap: "主持人知道答案，专挑空的开，那 2/3 就全落到剩下的一扇上。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let n = 3, h = 0
  const cases = (w) => { const s = Math.min(44, (w - 150) / 3), x = (j) => 16 + j * (s + 8), row = (i) => { const y = 34 + i * 56, win = i > 0; return Array.from({ length: 3 }, (_, j) => `<rect class="bar ${j === i ? "b" : "off"}" x="${x(j).toFixed(1)}" y="${y}" width="${s.toFixed(1)}" height="38"/>` + (j === 0 ? `<rect class="ln bold" x="${(x(j) - 3).toFixed(1)}" y="${y - 3}" width="${(s + 6).toFixed(1)}" height="44" fill="none"/>` : "")).join("") + T(x(2) + s + 12, y + 25, win ? "换就赢" : "换就输", "hand " + (win ? "b" : "a"), "start") }; return plot(w, 238, T(16, 20, "橙的有星星，框的是你点的", "soft", "start") + [0, 1, 2].map(row).join("") + T(w / 2, 230, "三种里两种，换就赢", "hand b xl"), "星星在三扇门的机会一样大：点对了一种，换就输；点错了两种，换就赢") }
  const many = (w) => { const l = 44, r = w - 20, b = 186, x = (v) => l + ((v - 3) / 17) * (r - l), y = (v) => b - v * 164, v = swap(n); return plot(w, 244, L(l, y(1), l, b) + L(l, b, r, b) + [0, 0.5, 1].map((u) => T(l - 6, y(u) + 5, u * 100 + "%", "soft", "end")).join("") + P(Array.from({ length: 18 }, (_, i) => [x(i + 3), y(swap(i + 3))]), "b bold") + P(Array.from({ length: 18 }, (_, i) => [x(i + 3), y(1 / (i + 3))]), "a bold") + D(x(n), y(v), 8, "b") + D(x(n), y(1 / n), 6, "a") + [3, 10, 20].map((u) => T(x(u), b + 20, u, "soft", u === 20 ? "end" : "middle")).join("") + T(r, b + 42, "几扇门", "soft", "end") + T(l + 6, b + 46, `换 ${Math.round(v * 100)}%`, "hand b xl", "start") + T(l + 130, b + 44, `不换 ${Math.round(100 / n)}%`, "hand a", "start"), `${n} 扇门，主持人开掉 ${n - 2} 扇空的，换的赢 ${Math.round(v * 100)}%，不换的赢 ${Math.round(100 / n)}%`) }
  const host3 = (w) => { const l = 14, r = w - 60, x = (v) => l + v * (r - l), W = HOST[h][1], a = W[0] / 3, b = (2 * W[1]) / 3, v = swapIf(W); return plot(w, 244, [["你选对了，他又开出空的", a, "a"], ["你选错了，他又开出空的", b, "b"]].map(([s, u, c], i) => T(l, 24 + i * 70, s, "hand", "start") + `<rect class="bar off" x="${l}" y="${34 + i * 70}" width="${r - l}" height="22"/><rect class="bar ${c}" x="${l}" y="${34 + i * 70}" width="${Math.max(2, x(u) - l).toFixed(1)}" height="22"/>` + T(x(u) + 8, 51 + i * 70, u < 0.01 ? "0" : u > 0.6 ? "2/3" : "1/3", "hand lift " + c, "start")).join("") + T(w / 2, 186, "看见空门以后，换的赢面", "soft") + T(w / 2, 224, v === 0.5 ? "一半" : v === 0 ? "0" : "2/3", "hand b xl"), `${HOST[h][0]}，换的赢面 ${v === 0.5 ? "一半" : v === 0 ? "0" : "2/3"}`) }
  const real = (w) => rows(w, [{ name: "第一次就不换的人，几个国家", v: 0.83, lo: 0.79, hi: 0.87, c: "a", say: "79% 到 87%" }], { min: 0, max: 1, axis: "不换的人", label: "79% 到 87% 的人不换" })
  const figs = [cases, many, host3, real, real]
  const steps = [
    { f: `换的赢面 = 一开始点错的机会 = ${frac("2", "3")}`, s: `${tag("math")} 点对了，换就输；点错了，剩下没开的那扇一定是星星，换就赢。一开始点错的机会是三分之二，所以换的赢面也是三分之二。` },
    { f: `门多了：换的赢面 = ${frac("n − 1", "n")}`, s: `${tag("math")} n 扇门，你点一扇，他开掉 n − 2 扇空的，只留一扇。十扇门时，你手里的只有一成，剩下那扇有九成。`, side: slide("n", "几扇门", 3, 20, 1, 3) },
    { f: "同一个画面，三个不同的数", s: `${tag("math")} 看见的都是「他开了一扇，是空的」。可是他怎么挑的，答案就怎么变。他要是也不知道、碰巧开到空的，你选错时他有一半会开到星星，这些局作废，剩下就是一半一半。`, side: seg("h", "主持人", HOST.map((x) => x[0]), 0) },
    { f: "第一次碰上，八成人不换", s: `${tag("data")} 2018 年的一篇综述读了 26 篇实验。几个国家都是 79% 到 87% 的人不换。多玩几十局，换的会慢慢变多，可是没有一项研究里的人最后每次都换。` },
    { f: "现在还不清楚的", s: `${tag("open")} 玩多了换得多，是想明白了，还是只记住了「换比较好」？好些实验里，人换得多了，再问赢面，还是说一半一半。会做和会说，好像是两件事。` },
  ]
  host.innerHTML = `<h2>先问他是怎么挑那扇门的</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "n", (v) => { n = v; redraw() })
  $$('[data-seg="h"]', host).forEach((x) => (x.onclick = () => { h = +x.dataset.i; $$('[data-seg="h"]', host).forEach((y) => y.setAttribute("aria-pressed", y === x)); redraw() }))
  exercise($("#ex", host), { q: "五扇门。你点一扇，知道答案的主持人开掉三扇空的，只剩一扇。换的赢面是百分之几？", unit: "%", ok: (v) => Math.abs(v - 80) < 0.6 || Math.abs(v - 0.8) < 0.006, right: "一开始点错的机会是 4/5，80%。", wrong: "先想一开始点错的机会。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>算式站得住，前提是主持人知道答案</h2><div class="verdict">${stamp("ok")}<div><p><b>「多数人不肯换」</b></p><p>${tag("data")} 几个国家的实验都是这样，八成上下。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「换，永远是三分之二」</b></p><p>${tag("math")} 要主持人知道答案，每次都开，专挑空的开。规矩没讲清，说一半一半也不算错。</p></div></div><p class="lead">所以有人和你争这道题，先别比谁聪明，先对一遍：主持人的规矩，两个人想的是不是同一个。</p>${src(["Saenen 等 2018 的综述，26 篇实验，读了大部分。不换的比例、门多了换得多、玩多了换得多，都来自这篇。", "2/3、9/10、一半，是我算的，也用程序各玩了二十万局对过。"])}`
}

export default {
  id: "door",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "拿到一条消息，先问它是怎么挑出来的", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 96, 204, 116, "a bold"); [0, 1, 2, 3, 4, 5].forEach((i) => { const x = 200 + (i % 3) * 78, y = 40 + Math.floor(i / 3) * 78, on = i === 4; p.wash(block(x, y, 60, 60), on ? "b" : "s"); p.ink(rect(x, y, 60, 60) + (on ? line(x + 10, y + 18, x + 50, y + 18) + line(x + 10, y + 32, x + 50, y + 32) + line(x + 10, y + 46, x + 36, y + 46) : ""), on ? "b bold" : "soft dash") }); p.ink(arrow([274, 150], [196, 162], [132, 142]), "b bold") }, text: "店里贴出来的好评、朋友圈里晒的假期、介绍人说「有一家正合适」，都是有人替你挑过的。问一句：没给我看的那些，是什么样？", note: "三个例子是我举的，道理和三扇门一样：怎么挑的，会改变它说明什么。", ask: "三扇门，换的赢面为什么是 2/3？主持人要是不知道答案、碰巧开到空的，又是多少？", ans: "一开始点错的机会是 2/3，点错了换就赢。他要是碰巧开到空的，换不换都是一半。" },
}
