// 一方水土
import { worth, fooled, farms, toD, ahead, band, RICE } from "./origin.js"
import { pdf } from "./kernel.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "soil")
const hand = (p) => p.ink(curve([38, 92], [34, 70], [24, 54], [30, 48], [42, 62], [40, 26], [49, 26], [52, 56], [54, 18], [63, 18], [64, 56], [70, 24], [78, 27], [75, 60], [86, 40], [92, 45], [82, 74], [76, 92], [38, 92]), "a bold")
const ART = {
  火车: (p) => { p.wash(block(12, 34, 96, 42), "a"); p.ink(rect(12, 34, 96, 42) + rect(20, 42, 18, 16) + rect(46, 42, 18, 16) + rect(72, 42, 18, 16) + oval(30, 82, 7) + oval(60, 82, 7) + oval(90, 82, 7), "a bold") },
  公交车: (p) => { p.wash(block(16, 24, 88, 52), "b"); p.ink(rect(16, 24, 88, 52) + rect(24, 34, 20, 18) + rect(50, 34, 20, 18) + rect(78, 34, 18, 40) + oval(34, 80, 8) + oval(84, 80, 8), "b bold") },
  铁轨: (p) => { p.ink(line(44, 14, 14, 92) + line(76, 14, 106, 92), "b bold"); [22, 38, 56, 76].forEach((y, i) => p.ink(line(38 - i * 8, y, 82 + i * 8, y), "bold")) },
  手: hand,
  脚: (p) => p.ink(curve([44, 12], [46, 50], [30, 74], [26, 88], [56, 92], [98, 90], [98, 78], [76, 66], [70, 44], [70, 12]) + line(88, 78, 90, 86), "b bold"),
  手套: (p) => { p.wash("M36 92V60L22 44L34 40L42 50V22H80V92Z", "b"); p.ink(curve([38, 78], [36, 60], [22, 46], [32, 38], [44, 52], [42, 24], [60, 14], [80, 26], [78, 78]) + rect(36, 78, 44, 14), "b bold") },
  碗: (p) => { p.wash("M16 40H104Q98 82 72 86H48Q22 82 16 40Z", "a"); p.ink(line(14, 40, 106, 40) + curve([16, 40], [28, 76], [48, 86]) + curve([104, 40], [92, 76], [72, 86]) + line(46, 87, 74, 87), "a bold") },
  杯子: (p) => { p.wash(block(32, 26, 46, 62), "b"); p.ink(poly([30, 24], [36, 90], [76, 90], [82, 24], [30, 24]) + curve([80, 40], [102, 44], [96, 68], [77, 72]), "b bold") },
  筷子: (p) => p.ink(line(24, 92, 78, 12) + line(42, 94, 92, 16), "b fat"),
  鱼: (p) => { p.wash("M14 52Q44 18 82 50L106 32V74L82 56Q44 88 14 52Z", "a"); p.ink(curve([14, 52], [46, 26], [84, 50]) + curve([14, 52], [46, 80], [84, 54]) + poly([82, 52], [106, 32], [104, 74], [82, 52]) + oval(32, 48, 2.5) + curve([48, 40], [54, 52], [48, 64]), "a bold") },
  兔子: (p) => { p.ink(oval(60, 66, 24, 22) + curve([48, 46], [40, 20], [48, 8], [55, 24], [56, 44]) + curve([64, 44], [66, 22], [76, 8], [80, 24], [72, 46]) + oval(52, 62, 2) + oval(68, 62, 2) + curve([54, 74], [60, 78], [66, 74]), "b bold") },
  鱼缸: (p) => { p.wash("M22 46H98Q100 88 60 90Q20 88 22 46Z", "a"); p.ink(curve([40, 18], [14, 46], [30, 86], [60, 91], [90, 86], [106, 46], [80, 18]) + line(36, 18, 84, 18) + curve([22, 46], [42, 42], [60, 47], [80, 42], [98, 46]), "b bold") },
  铅笔: (p) => { p.wash("M20 78L78 20L92 34L34 92Z", "a"); p.ink(poly([18, 94], [20, 76], [78, 18], [94, 34], [36, 92], [18, 94]) + line(20, 76, 36, 92) + line(68, 28, 84, 44), "a bold") },
  毛笔: (p) => { p.ink(line(92, 12, 52, 60) + line(98, 18, 60, 66) + line(92, 12, 98, 18), "b bold"); p.wash("M50 58L62 68Q50 90 24 94Q34 74 50 58Z", "b"); p.ink(curve([50, 58], [34, 76], [24, 94], [50, 86], [62, 68]) + line(50, 58, 62, 68), "b bold") },
  本子: (p) => { p.wash(block(28, 14, 66, 78), "a"); p.ink(rect(28, 14, 66, 78) + line(42, 14, 42, 92) + line(52, 34, 84, 34) + line(52, 48, 84, 48) + line(52, 62, 76, 62), "b bold") },
  牙刷: (p) => { p.ink(line(12, 78, 96, 40) + line(15, 85, 98, 47) + line(12, 78, 15, 85), "a bold"); [0, 1, 2, 3, 4].forEach((i) => p.ink(line(68 + i * 7, 52 - i * 3, 62 + i * 7, 36 - i * 3), "a")) },
  梳子: (p) => { p.wash(block(14, 28, 92, 18), "b"); p.ink(rect(14, 28, 92, 18), "b bold"); for (let i = 0; i < 10; i++) p.ink(line(18 + i * 9, 46, 18 + i * 9, 78), "b") },
  牙膏: (p) => { p.wash("M20 24L30 78H78L88 24Z", "a"); p.ink(poly([18, 24], [90, 24], [78, 76], [30, 76], [18, 24]) + rect(44, 76, 20, 14) + line(34, 44, 74, 44), "b bold") },
}
const icon = (n) => draw(120, 104, ART[n], { s: n.charCodeAt(0) % 97 + 2 })
// 中间那样东西、同类的、有关系的；swap 决定左右
const SIX = [["火车", "公交车", "铁轨", 0], ["手", "脚", "手套", 1], ["碗", "杯子", "筷子", 0], ["鱼", "兔子", "鱼缸", 1], ["铅笔", "毛笔", "本子", 1], ["牙刷", "梳子", "牙膏", 0]]
let now = null

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= { i: 0, g: [] }
  const show = (focus) => {
    const [a, kin, use, swap] = SIX[now.i], two = swap ? [[use, 1], [kin, 0]] : [[kin, 0], [use, 1]]
    host.innerHTML = `<div class="thin"><u style="width:${(now.i / 6) * 100}%"></u></div><h2 tabindex="-1">${a}和哪个是一伙的？</h2><p class="lead">没有对错，凭第一感觉点一个。</p><div class="who1">${icon(a)}<b>${a}</b></div><div class="either tri">${two.map(([n, v]) => `<button type="button" data-v="${v}">${icon(n)}<span>${n}</span></button>`).join("")}</div>`
    $$(".tri button", host).forEach((b) => (b.onclick = () => { now.g.push(+b.dataset.v); if (++now.i < 6) return show(true); addRun(S, save, { id: "soil", at: new Date().toISOString(), g: now.g }); now = null; ctx.go(2) }))
    if (focus) { $("h2", host).focus({ preventScroll: true }); scrollTo(0, 0) }
  }
  show()
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), k = g ? g.g.reduce((a, v) => a + v, 0) : 0
  host.innerHTML = `<h2>${g ? `六次里，你有 ${k} 次按「有关系」来分` : "有人按同类分，有人按关系分"}</h2><div class="duo"><div class="who2">${icon("火车")}${icon("公交车")}<p><b>同类</b>都是车</p></div><div class="who2">${icon("火车")}${icon("铁轨")}<p><b class="b">有关系</b>车在轨上跑</p></div></div><div class="wide" id="c"></div><p class="mark low">别的研究里，选「有关系」的占几成</p><p class="lead">${tag("data")} 平均起来，各地的人不太一样。这六道题是我另编的，只有六次，所以别拿你的数去和上面比。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再分一次" : "先去分一分"}</button></div>`
  chart($("#c", host), ctx, (w) => rows(w, [{ name: "美国大学生", v: 0.6, c: "b" }, { name: "土耳其农民", v: 0.68, c: "b" }, { name: "中国大学生", v: 0.75, c: "a" }, { name: "宁夏两个农场的农民", v: 0.89, c: "a", say: "近 90%" }], { gap: 48, label: "美国大学生约 60%，土耳其农民 68%，中国大学生约 75%，宁夏农民接近 90%" }))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const rice = (p, x) => { p.wash(block(x - 78, 176, 156, 50), "a"); p.ink(rect(x - 78, 176, 156, 50), "a bold"); for (let i = 0; i < 7; i++) p.ink(curve([x - 64 + i * 21, 218], [x - 66 + i * 21, 200], [x - 72 + i * 21, 190]) + curve([x - 64 + i * 21, 218], [x - 62 + i * 21, 200], [x - 56 + i * 21, 190]), "a") }
  const wheat = (p, x) => { p.wash(block(x - 78, 176, 156, 50), "b"); p.ink(rect(x - 78, 176, 156, 50), "b bold"); for (let i = 0; i < 7; i++) p.ink(line(x - 64 + i * 21, 220, x - 64 + i * 21, 192) + line(x - 64 + i * 21, 200, x - 69 + i * 21, 193) + line(x - 64 + i * 21, 200, x - 59 + i * 21, 193), "b") }
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="左边是稻田，右边是麦田，田边站着人">
  ${part("rf", (p) => rice(p, 110))}${part("wf", (p) => wheat(p, 370))}
  ${part("rm", (p) => [62, 110, 158].forEach((x) => man(p, x, 172, 66, "a bold")))}${part("wm", (p) => [322, 370, 418].forEach((x) => man(p, x, 172, 66, "b bold")))}
  ${part("ditch", (p) => { p.ink(curve([20, 238], [60, 230], [110, 240], [160, 231], [204, 238]), "a fat"); p.ink(line(74, 140, 98, 140) + line(122, 140, 146, 140), "a bold") })}
  ${part("far", (p) => { p.ink(line(240, 60, 240, 244), "soft dash"); p.wash(disc(60, 62, 15), "b"); p.ink(oval(60, 62, 16), "b bold"); p.ink(line(404, 48, 404, 76) + line(390, 55, 418, 69) + line(390, 69, 418, 55), "bold") })}
  ${part("lot", (p) => { man(p, 240, 118, 60, "bold"); p.ink(arrow([222, 104], [196, 120], [182, 146]) + arrow([258, 104], [284, 120], [298, 146]), "bold dash") })}
  <text class="m" x="110" y="268">种稻</text><text class="m" x="370" y="268">种麦</text>
  <text class="m a" id="q1" x="240" y="32">种地的办法</text><text class="m b" id="q2" x="240" y="32">南方北方，别的也不一样</text><text class="m" id="q3" x="240" y="32">同一个地方，人是分配去的</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 4, 4.6, 10.4), B = fade(t, 11.2, 11.8, 17.4), C = fade(t, 18.2, 18.8), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), M = C * (1 - fade(t, 20.4, 22))
  for (const k of ["rf", "wf"]) put(q, k, 0, 0)
  put(q, "rm", 0, 0, 1 - M); put(q, "wm", 0, 0, 1 - M); put(q, "ditch", 0, 0, A * fade(t, 5)); put(q, "far", 0, 0, B); put(q, "lot", 0, 0, C * (1 - fade(t, 23.4)))
  op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是种地的办法，还是南北本来就不一样？</h2><div id="film"></div>${fold("那两个农场是怎么回事", `<p>在宁夏，黄河边，相隔 56 公里。一个地势低一点，能引水种稻；一个种麦。几十年前，去哪个农场多半由上面分配，不是自己挑的。</p><p>所以两边的人，出发时差不多。这比拿广东人比山东人干净得多。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "有人发现，种稻地方的人更爱按关系分，种麦地方的人更爱按同类分。" }, { t: 3.8, cap: "第一种解释：种稻要一起修渠、轮着放水，离不开邻居。种麦各干各的。" }, { t: 11, cap: "第二种解释：南方和北方，天气、方言、做买卖的历史都不一样，不只差在稻和麦。" }, { t: 18, cap: "怎么分？找同一个地方的两个农场，去哪边是分配的。" }, { t: 23, cap: "2024 年量了 234 个农民：几样差别还在，方向也对，只是都不大。" }, { t: 28, cap: "作者说像是种稻带来的。可是一边只有一个农场，这一点下一格细算。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let n = 100, rho = 0.05, k = 1, seed = 4
  const PER = [1, 2, 5, 10, 20]
  const eff = (w) => { const H = 246, l = 44, r = w - 14, b = 196, x = (v) => l + (v / 200) * (r - l), y = (v) => b - (v / 100) * (b - 14), v = worth(n, rho), pts = Array.from({ length: 50 }, (_, i) => [1 + i * 4.06, worth(1 + i * 4.06, rho)]).filter((p) => p[1] <= 100); return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [0, 50, 100].map((a) => T(l - 6, y(a) + 5, a, "soft", "end")).join("") + [0, 100, 200].map((a) => T(x(a), b + 22, a, "soft", a === 200 ? "end" : "middle")).join("") + L(x(0), y(0), x(100), y(100), "soft dash") + P(pts.map(([a, c]) => [x(a), y(c)]), "a bold") + (v <= 100 ? D(x(n), y(v), 8, "b") : "") + T(clamp(x(n), l + 60, r - 50), Math.max(24, y(Math.min(v, 100)) - 16), `顶 ${v < 10 ? v.toFixed(1) : Math.round(v)} 人`, "hand b xl") + T(r, b + 44, "一个农场里问了多少人", "soft", "end"), `${n} 人，彼此像 ${rho.toFixed(2)}，只顶 ${v.toFixed(1)} 人`) }
  const strips = (w) => { const q = farms(seed, k, 100 / k, rho), H = 226, l = 14, r = w - 14, x = (v) => l + ((clamp(v, -3.2, 3.2) + 3.2) / 6.4) * (r - l), hit = Math.abs(q.z) > 1.96; return plot(w, H, [[q.a, q.ma, "a", "种稻"], [q.b, q.mb, "b", "种麦"]].map(([v, m, c, s], j) => { const y = 34 + j * 84; return T(l, y - 12, s, "hand " + c, "start") + v.map((a, i) => D(x(a), y + 6 + ((i * 37) % 34), 3, c + " thin1")).join("") + L(x(m), y - 4, x(m), y + 48, "bold") }).join("") + T(w / 2, 208, hit ? "算出来「有差别」，其实没有" : "这回没被骗", "hand " + (hit ? "b" : "")), `每边 ${k} 个农场，共一百人，${hit ? "被骗了" : "没被骗"}`) }
  const hills = (w) => { const d = toD(0.15), H = 220, l = 14, r = w - 14, x = (v) => l + ((v + 3.2) / 6.7) * (r - l), y = (v) => 170 - v * 370, g = (m) => Array.from({ length: 81 }, (_, i) => { const v = -3.2 + (i * 6.7) / 80; return [x(v), y(pdf(v - m))] }); return plot(w, H, `<path class="area b" d="M${g(0).map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}Z"/><path class="area a2" d="M${g(d).map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}Z"/>` + P(g(0), "b bold") + P(g(d), "a bold") + L(l, 170, r, 170) + T(x(-1.5), y(0.13) - 24, "种麦", "hand b") + T(x(d + 1.6), y(0.13) - 24, "种稻", "hand a") + T(w / 2, 204, "多爱按关系分", "soft"), `两座山错开 ${d.toFixed(2)} 个标准差，绝大部分叠在一起`) }
  const ctrl = (w) => { const H = 176, l = 14, r = w - 14, x = (v) => l + ((v + 0.2) / 0.8) * (r - l); return plot(w, H, L(x(0), 14, x(0), 136, "soft dash") + [["什么都不扣", 0.07, -0.14, 0.28, "b"], ["扣掉性别、年龄、收入等", 0.28, 0.04, 0.53, "a"]].map(([s, v, lo, hi, c], i) => { const y = 24 + i * 58; return T(l, y, s, "hand", "start") + L(x(lo), y + 22, x(hi), y + 22, c + " bold") + D(x(v), y + 22, 7, c) }).join("") + T(x(0), 158, "没差别", "soft") + T(r, 158, "种稻的更爱按关系分", "soft", "end"), "不扣是 0.07，范围 −0.14 到 0.28，碰到零；扣了是 0.28，范围 0.04 到 0.53") }
  const figs = [eff, strips, hills, ctrl, strips]
  const steps = [
    { f: `顶几个人 = ${frac("n", "1 + (n − 1)ρ")}`, s: `${tag("math")} 一个农场里的人，吃一样的饭、听一样的广播，彼此像一点，记作 ρ。一百个人只要像 0.05，就只顶约 17 个互不相干的人。再多问也有个顶，是 1 ÷ ρ。`, side: slide("n", "一个农场问多少人", 5, 200, 5, 100) + slide("r", "彼此像几分 ρ", 0, 0.3, 0.01, 0.05, "0.05") },
    { f: "一边一个农场，十回有四回被骗", s: `${tag("math")} 程序里稻和麦一点差别都没有，只是每个农场有自己的脾气，ρ 是 0.05。每边都问一百人，按平常的算法算。一边一个农场，被骗的机会是 ${Math.round(fooled(100, 0.05) * 100)}%；分到二十个农场，降到 ${Math.round(fooled(5, 0.05) * 100)}%。要紧的是农场多，不是人多。`, side: `${slide("k", "每边几个农场", 0, 4, 1, 0, "1")}<div class="row"><button type="button" id="again">再抽一回</button><button type="button" class="plain" id="many">抽一千回</button></div><p class="note" id="msay" aria-live="polite"></p>` },
    { f: "相关 0.15，长什么样", s: `${tag("math")} 换成两座山，只错开 ${toD(0.15).toFixed(2)} 个标准差。各抽一个人，种稻的那个更爱按关系分的机会是 ${Math.round(ahead(toD(0.15)) * 100)}%。种什么只解释约 2% 的差别，剩下的 98%，是同一个农场里人和人的差别。` },
    { f: "扣不扣别的因素，结论会变", s: `${tag("data")} 归类那一样，什么都不扣就看不出差别；扣掉性别、年龄、收入、母亲读书多少，才过线。这不等于错，可是要更小心。这项研究也没有事先登记要怎么算。${tag("math")} 第一行的范围是我从 P 值倒推的。` },
    { f: "现在还不清楚的", s: `${tag("open")} 这项研究没有把「两个农场」这件事算进误差里，要等更多农场。另外有人指出，北方的玉米和小麦差不多一样重要，该分成「稻和不是稻」，不是「稻和麦」。照这么分，世界上很多不种稻的地方，也很看重关系，对不上。` },
  ]
  host.innerHTML = `<h2>两个农场的两百人，算两百份证据吗</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "n", (v) => { n = v; redraw() }); drag(host, "r", (v) => { rho = v; redraw() }, (v) => v.toFixed(2)); drag(host, "k", (v) => { k = PER[v]; $("#msay", host).textContent = ""; redraw() }, (v) => PER[v])
  $("#again", host).onclick = () => { seed++; redraw() }
  $("#many", host).onclick = () => { let c = 0; for (let i = 0; i < 1000; i++) if (Math.abs(farms(seed + 11 + i * 5, k, 100 / k, rho).z) > 1.96) c++; seed += 5003; $("#msay", host).textContent = `一千回里，被骗了 ${c} 回。算出来该是约 ${Math.round(fooled(100 / k, rho) * 1000)} 回。` }
  exercise($("#ex", host), { q: "一个班 30 个人，彼此像 0.1。他们顶几个互不相干的人？", unit: "人", ok: (v) => Math.abs(v - 7.7) < 0.3, right: "30 ÷ (1 + 29 × 0.1) = 30 ÷ 3.9，约 7.7。", wrong: "分母是 1 + 29 × 0.1。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>种稻种麦有一点差别，小，也还没定</h2><div class="wide" id="ev"></div><p class="mark low">点是相关，横线是误差范围，虚线是没差别</p><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 两个农场 234 人，四样过了线，一样没过。都在 0.2 以下。人差不多是分配去的，这一点很难得。</p><p>没过线的那样，作者说农民不太会用圆圈画朋友。另有一份问卷不可靠，他们没有用。</p></div></div><p class="lead">说的是两群人的平均。它没有说种稻的人就怎样，更没有说哪一种更好。</p>${src(["Talhelm 和 Dong 2024，读了大部分。文中没给两边各自的百分数，也没讨论「一边只有一个农场」。", "上一格四个百分数也来自这篇，前三个是作者引自己早先的研究。", "2014 年最早那项量了 1162 个大学生，读的是同一期杂志上 Henrich 写的介绍。", "Hu 和 Yuan 2015 的评论，说玉米那一点，读了大部分。", "误差范围是我用相关和人数算的，和论文里的算法不完全一样。每个农场的脾气有多大，没有真数据，0.05 是举例。"])}`
  chart($("#ev", host), ctx, (w) => { const l = 14, r = w - 60, gap = 50, x = (v) => l + ((v + 0.1) / 0.46) * (r - l), H = RICE.length * gap + 44; return plot(w, H, L(x(0), 10, x(0), H - 34, "soft dash") + RICE.map(([s, v, n], i) => { const y = 24 + i * gap, [lo, hi] = band(v, n), c = lo > 0 ? "a" : "b"; return T(l, y, s, "hand", "start") + L(x(lo), y + 18, x(hi), y + 18, c + " bold") + D(x(v), y + 18, 6.5, c) + T(x(hi) + 10, y + 24, v.toFixed(2), "hand " + c, "start") }).join("") + [0, 0.1, 0.2, 0.3].map((a) => T(x(a), H - 12, a, "soft")).join(""), RICE.map(([s, v]) => `${s} ${v}`).join("，")) })
}

export default {
  id: "soil",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "别拿地方猜人，同一个地方里人和人差得更多", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); p.ink(oval(130, 140, 96, 72), "a bold"); p.ink(oval(350, 140, 96, 72), "b bold"); [[72, 84], [104, 62], [136, 96], [168, 52], [196, 76]].forEach(([x, h], i) => man(p, x, 200, h, "a")); [[292, 58], [322, 92], [354, 70], [384, 98], [412, 54]].forEach(([x, h]) => man(p, x, 200, h, "b")); p.text(130, 48, "南", "m a"); p.text(350, 48, "北", "m b") }, text: "听到「你们那儿的人都这样」，想想你们班上、你们楼里，有多少人不这样。地方的差别是真有一点，可是拿它猜一个人，比抛硬币强不了多少。", note: "「比抛硬币强不了多少」是从相关 0.15 换算来的，58% 对 50%。", ask: "一边只有一个农场，每个农场问一千人，能不能证明是稻和麦的差别？", ans: "不能。问再多人，也还是两个农场。每个农场有自己的脾气，要多找几个农场才分得开。" },
}
