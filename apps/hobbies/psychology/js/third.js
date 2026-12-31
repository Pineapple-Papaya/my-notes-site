// 猜大家会猜多少
import { deep, aim, field, avg } from "./who.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "third"), n1 = (v) => (+v.toFixed(1)).toString(), CN = ["一", "二", "三", "四"]

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { seed: 1 + Math.floor(Math.random() * 1e6), log: [], show: false }
  const k = now.log.length, z = now.log.at(-1), end = now.show && k === 4
  host.innerHTML = now.show
    ? `<h2 tabindex="-1">${z[3] ? `你猜 ${z[0]}，一百个人里最近` : `平均 ${n1(z[1])}，三分之二是 ${n1(z[2])}`}</h2><div class="wide" id="c"></div><div class="row mid"><button type="button" class="main" id="next">${end ? "看四轮" : "下一轮"}</button></div><p class="mark">第 ${k} 轮，一共 4 轮。你猜 ${z[0]}</p>`
    : `<h2 tabindex="-1">${k ? "再来一轮，还是猜平均数的三分之二" : "猜一个数，要最接近大家平均数的三分之二"}</h2><form class="row mid" id="f"><label for="n">0 到 100，你猜</label><input id="n" class="num" inputmode="numeric" autocomplete="off"><button type="submit" class="main">就猜这个</button></form><p class="mark" id="say" aria-live="polite">第 ${k + 1} 轮，一共 4 轮${z ? `。上一轮平均 ${n1(z[1])}` : ""}</p><p class="note">一百个人一起猜，九十九个是程序，照报纸上真人的样子编的。你也算在平均里。</p>`
  const focus = () => $("h2", host).focus({ preventScroll: true })
  if (now.show) {
    chart($("#c", host), ctx, (w) => hist(w, now.last, z))
    $("#next", host).onclick = () => { if (end) { addRun(S, save, { id: "third", at: new Date().toISOString(), log: now.log }); now = null; return ctx.go(2) } now.show = false; step1(host, ctx); focus() }
  } else $("#f", host).onsubmit = (e) => {
    e.preventDefault(); const raw = $("#n", host).value.trim(), v = Math.round(parseFloat(raw))
    if (raw === "" || !(v >= 0 && v <= 100)) return ($("#say", host).textContent = "写一个 0 到 100 的数。")
    const them = field(now.seed + k * 101, 99, z ? z[1] : 50), m = avg([...them, v]), t = (2 / 3) * m, near = Math.min(...them.map((x) => Math.abs(x - t)))
    now.log.push([v, +m.toFixed(2), +t.toFixed(2), Math.abs(v - t) <= near + 1e-9 ? 1 : 0]); now.last = them; now.show = true; step1(host, ctx); focus()
  }
}
function hist(w, them, z) { // 大家都猜了多少
  const l = 14, r = w - 14, b = 140, bins = 34, h = Array(bins).fill(0); them.forEach((v) => h[Math.min(bins - 1, Math.floor(v / 3))]++)
  const m = Math.max(...h), s = (r - l) / bins, x = (v) => l + (v / 102) * (r - l)
  return plot(w, 228, h.map((c, i) => c ? `<rect class="bar aw" x="${(l + i * s + 0.8).toFixed(1)}" y="${(b - (c / m) * 118).toFixed(1)}" width="${(s - 1.6).toFixed(1)}" height="${((c / m) * 118).toFixed(1)}"/>` : "").join("") + L(l, b, r, b) + L(x(z[2]), 12, x(z[2]), b + 6, "a bold") + L(x(z[0]), 12, x(z[0]), b + 34, "b bold") + [50, 100].map((v) => T(x(v), b + 20, v, "soft", v === 100 ? "end" : "middle")).join("") + T(clamp(x(z[2]), l + 60, r - 60), b + 28, `该猜 ${n1(z[2])}`, "hand a") + T(clamp(x(z[0]), l + 40, r - 40), b + 58, `你 ${z[0]}`, "hand b") + T(l, b + 84, "柱子：别人猜的", "soft", "start"), `别人平均约 ${n1(avg(them))}，该猜 ${n1(z[2])}，你猜 ${z[0]}`)
}

// ---------- 2 你的结果 ----------
function track(w, log) {
  const l = 44, r = w - 20, b = 176, top = Math.max(60, ...log.map((z) => z[0])) * 1.05, x = (i) => l + 14 + (i / 3) * (r - l - 28), y = (v) => b - (v / top) * 160
  return plot(w, 250, L(l, 10, l, b) + L(l, b, r, b) + [0, 20, 40, 60].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + P(log.map((z, i) => [x(i), y(z[1])]), "soft dash") + P(log.map((z, i) => [x(i), y(z[2])]), "a bold") + P(log.map((z, i) => [x(i), y(z[0])]), "b bold") + log.map((z, i) => D(x(i), y(z[2]), 5, "a") + D(x(i), y(z[0]), 7, "b") + T(x(i), b + 22, `第${CN[i]}轮`, "soft")).join("") + T(l, 222, "橙：你　绿：该猜的", "soft", "start") + T(l, 244, "虚线：大家的平均", "soft", "start"), log.map((z, i) => `第${CN[i]}轮你 ${z[0]}，该猜 ${n1(z[2])}`).join("；"))
}
const DEMO = [[33, 26.1, 17.4, 0], [15, 14.2, 9.5, 0], [8, 7.6, 5.1, 0], [3, 4.2, 2.8, 1]]
function step2(host, ctx) {
  const g = runs().at(-1)?.log, u = g ?? DEMO, z = u[0], won = u.filter((q) => q[3]).length
  host.innerHTML = `<h2>${!g ? "一轮一轮往下掉，谁也不会一步到底" : z[0] > z[2] + 3 ? `头一轮你猜 ${z[0]}，比该猜的高` : z[0] < z[2] - 3 ? `头一轮你猜 ${z[0]}，比该猜的低` : `头一轮你猜 ${z[0]}，差不多正好`}</h2><div class="wide" id="c"></div>${g ? "" : '<p class="mark low">橙线是示意，不是真人的</p>'}<p class="lead">${g ? (won ? `四轮里你有 ${won} 轮离得最近。` : "四轮里你都不是最近的，一百个人抢一个最近，本来就难。") : ""}${z[0] < z[2] - 3 && g ? "猜低了，多半是想得比大家深。想得太深，也会输。" : "每一轮大家都比上一轮低，因为都看见了上一轮。"}</p><div class="wide" id="d"></div><p class="lead">${tag("data")} 三家报纸请读者猜过，一共 7900 人。平均是 18.9、25.5 和 22.1，赢的数是 13、17 和 14.7。猜 0 的人没有赢。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再玩四轮" : "先去玩四轮"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => track(w, u))
  chart($("#d", host), ctx, (w) => rows(w, [{ name: "英国的报纸，1476 人，平均 18.9", v: 18.91, lo: 13, hi: 18.91, c: "a", say: "赢的 13" }, { name: "西班牙的报纸，3696 人，平均 25.5", v: 25.47, lo: 17, hi: 25.47, c: "a", say: "赢的 17" }, { name: "德国的杂志，2728 人，平均 22.1", v: 22.08, lo: 14.7, hi: 22.08, c: "a", say: "赢的 14.7" }], { min: 0, max: 60, ticks: [0, 20, 40, 60], show: (v) => v, axis: "猜的数", label: "平均 18.9、25.5、22.1，赢的 13、17、14.7" }))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "third"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const think = (p, x, y, w, c) => { p.wash(block(x - w / 2, y - 24, w, 36), c); p.ink(rect(x - w / 2, y - 24, w, 36), c + " bold") }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：只往下想了一两层。第二种：想到底了，可是不信别人也想到底。最后告诉他对手都是会想到底的机器">
  ${part("mn", (p) => { man(p, 90, 250, 110, "a bold"); p.ink(line(30, 252, 450, 252), "soft") })}
  ${part("s1", (p) => { think(p, 220, 110, 64, "a"); think(p, 310, 150, 64, "a"); p.ink(arrow([256, 112], [276, 134]), "a bold") })}<text class="m a" id="a1" x="220" y="112">33</text><text class="m a" id="a2" x="310" y="152">22</text>
  ${part("s3", (p) => { think(p, 392, 190, 64, "soft") })}<text class="m" id="a3" x="392" y="192">？</text><text class="m" id="a4" x="280" y="60">往下想两层，就停了</text>
  ${part("ot", (p) => { [270, 330, 390].forEach((x) => man(p, x, 250, 84, "b")); think(p, 220, 110, 60, "a") })}<text class="m a" id="b1" x="220" y="112">0</text><text class="m b" id="b2" x="330" y="144">他们会猜 20 吧</text><text class="m" id="b3" x="280" y="60">想到底了，可是不信别人也这样</text>
  ${part("rb", (p) => { [270, 330, 390].forEach((x) => { p.wash(block(x - 20, 170, 40, 42), "s"); p.ink(rect(x - 20, 170, 40, 42) + line(x, 170, x, 156) + line(x - 12, 212, x - 12, 250) + line(x + 12, 212, x + 12, 250), "bold"); p.ink(oval(x - 8, 188, 3) + oval(x + 8, 188, 3), "bold") }) })}<text class="m" id="c1" x="280" y="60">告诉他：对手全是想到底的机器</text><text class="m" id="c2" x="330" y="134">这下就猜 0，是第二种</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = fade(t, 2, 2.6, 9.4), B = fade(t, 10.6, 11.2, 18), C = fade(t, 19, 19.6)
  put(q, "mn", 0, 0, 1); put(q, "s1", 0, 0, A); op("a1", A); op("a2", A); put(q, "s3", 0, 0, A * fade(t, 5)); op("a3", A * fade(t, 5)); op("a4", A); put(q, "ot", 0, 0, B); op("b1", B); op("b2", B * fade(t, 13)); op("b3", B); put(q, "rb", 0, 0, C); op("c1", C); op("c2", C * fade(t, 22))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是没想到底，还是不信别人想到底？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>让他和一群机器玩，先说清楚机器都会想到底。要是马上猜 0，说明他会想，只是不信别人会。还是猜 22，说明他自己就停在那儿。</p><p>${tag("data")} 有一条旁证：换成研究这类问题的学者互相猜，猜 0 的有两到四成；报纸读者里，猜 0 或 1 的约 13%。学者之间更信对方会想到底。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "大家要是乱猜，平均 50，那我猜 33。" }, { t: 2, cap: "第一种解释：别人也这么想，那我猜 22。想到这儿就停了。" }, { t: 10.2, cap: "第二种解释：一直想下去是 0，可我不信别人也会这么想。" }, { t: 18.6, cap: "想分开它们，就把对手换成会想到底的机器。" }, { t: 22.6, cap: "这时肯猜 0，就不是不会想，是不信人。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let k = 2, p = 2 / 3, a = 40, b2 = 10, n = 3
  const stairs = (w) => { const l = 40, r = w - 14, b = 158, x = (i) => l + (i / 10) * (r - l), y = (v) => b - (v / 60) * 146, v = deep(k, p); return plot(w, 232, L(l, y(60), l, b) + L(l, b, r, b) + [0, 20, 40, 60].map((q) => T(l - 6, y(q) + 5, q, "soft", "end")).join("") + Array.from({ length: 11 }, (_, i) => `<rect class="bar ${i === k ? "b" : "aw"}" x="${(x(i) - (r - l) / 26).toFixed(1)}" y="${y(deep(i, p)).toFixed(1)}" width="${((r - l) / 13).toFixed(1)}" height="${Math.max(1, b - y(deep(i, p))).toFixed(1)}"/>`).join("") + [0, 2, 4, 6, 8, 10].map((i) => T(x(i), b + 20, i, "soft", i === 10 ? "end" : "middle")).join("") + T(r, b + 40, "往下想几层", "soft", "end") + T(w / 2, 226, `想 ${k} 层，猜 ${n1(v)}`, "hand b xl"), `想 ${k} 层猜 ${n1(v)}`) }
  const duel = (w) => { const l = 16, r = w - 16, x = (v) => l + (v / 100) * (r - l), t = (a + b2) / 3, lo = Math.min(a, b2); return plot(w, 190, L(l, 80, r, 80) + [0, 50, 100].map((v) => T(x(v), 104, v, "soft", v === 0 ? "start" : v === 100 ? "end" : "middle")).join("") + L(x(t), 44, x(t), 88, "bold") + D(x(a), 80, 9, "a") + D(x(b2), 80, 9, "b") + T(clamp(x(t), l + 60, r - 60), 32, `该猜 ${n1(t)}`, "hand") + T(w / 2, 136, `离得 ${n1(Math.abs(a - t))} 和 ${n1(Math.abs(b2 - t))}`, "soft") + T(w / 2, 176, a === b2 ? "一样，平手" : `猜 ${lo} 的赢`, "hand xl"), `甲 ${a}，乙 ${b2}，该猜 ${n1(t)}，${a === b2 ? "平手" : `猜 ${lo} 的赢`}`) }
  const self = (w) => { const v = aim(30, n), l = 40, r = w - 16, b = 150, x = (i) => l + (Math.log(i / 2) / Math.log(50)) * (r - l), y = (q) => b - (q / 24) * 134, ns = Array.from({ length: 99 }, (_, i) => i + 2); return plot(w, 230, L(l, y(24), l, b) + L(l, b, r, b) + [0, 10, 20].map((q) => T(l - 6, y(q) + 5, q, "soft", "end")).join("") + L(l, y(20), r, y(20), "soft dash") + P(ns.map((i) => [x(i), y(aim(30, i))]), "a bold") + D(x(n), y(v), 8, "b") + [2, 5, 20, 100].map((i) => T(x(i), b + 20, i, "soft", i === 100 ? "end" : "middle")).join("") + T(r, b + 42, "一共几个人", "soft", "end") + T(l, b + 42, "虚线：人很多时", "soft", "start") + T(w / 2, 224, `连你 ${n} 个人，猜 ${n1(v)}`, "hand b xl"), `别人平均 30，连你 ${n} 个人，猜 ${n1(v)}`) }
  const learn = (w) => rows(w, [{ name: "第二轮", v: 0.313, c: "a", say: "31%" }, { name: "第三轮", v: 0.462, c: "a", say: "46%" }, { name: "第四轮", v: 0.478, c: "b", say: "48%" }], { min: 0, max: 1, axis: "比上一轮正好多想两层的人", label: "31%、46%、48%" })
  const figs = [stairs, duel, self, learn, learn]
  const steps = [
    { f: `想 k 层 = 50 × (${frac("2", "3")})<sup>k</sup>`, s: `${tag("math")} 没人想，平均 50。想一层 33，两层 22，三层 15，一直想下去是 0。只有大家都猜 0 时，谁也不想改，这叫一个「站得住的点」。把三分之二拖到别的数看看：等于 1 时，猜什么都站得住。`, side: slide("dk", "往下想几层", 0, 10, 1, 2, "2 层") + slide("p", "乘几分之几", 0.3, 1, 0.01, 0.67, "0.67") },
    { f: "只有两个人时，猜小的一定赢", s: `${tag("math")} 两个人猜 a 和 b，平均的三分之二是 (a + b) ÷ 3，总在两个数的正中间偏小的那边。所以不管对方猜几，猜 0 都不会输。人一多，这条就不成立了：0 离得太远。`, side: slide("a", "甲猜", 0, 100, 1, 40, "40") + slide("b", "乙猜", 0, 100, 1, 10, "10") },
    { f: `你自己也算在里面：猜 = ${frac("2(n − 1) × 别人的平均", "3n − 2")}`, s: `${tag("math")} 令 x = ⅔ × ((n − 1)m + x) ÷ n，把 x 解出来就是这条。你一开口，平均就被你拉了一下。人少的时候要多让一点，人多了就等于直接乘三分之二。`, side: slide("m", "连你一共几个人", 2, 100, 1, 3, "3 人") },
    { f: "玩几轮，人是不是越想越深", s: `${tag("data")} 1995 年，67 个人连玩四轮。数一轮比一轮小，可是每轮最多的人还是「比上一轮多想两层」。数变小，是因为起点低了，不是因为想得更深了。` },
    { f: "现在还不清楚的", s: `${tag("open")} 「想几层」是人心里真有的，还是我们事后配上去的？2015 年有人让同一批人玩两类游戏，一类里想得深的，到另一类里并不更深。报纸上那些数能拆成几层来解释，可是拆法不只一种。` },
  ]
  host.innerHTML = `<h2>赢的不是想得最深的</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "dk", (v) => { k = v; redraw() }, (v) => `${v} 层`); drag(host, "p", (v) => { p = Math.abs(v - 0.67) < 0.004 ? 2 / 3 : v; redraw() }, (v) => v.toFixed(2)); drag(host, "a", (v) => { a = v; redraw() }); drag(host, "b", (v) => { b2 = v; redraw() }); drag(host, "m", (v) => { n = v; redraw() }, (v) => `${v} 人`)
  exercise($("#ex", host), { q: "连你一共三个人，另外两个平均猜 30。你该猜多少才正好？", ok: (v) => Math.abs(v - 17.14) < 0.16, right: "2 × 2 × 30 ÷ (9 − 2) = 17.1。直接乘三分之二是 20，忘了自己也在里面。", wrong: "用第三条式子，n = 3。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>站得住，三家报纸都看得到</h2><div class="verdict">${stamp("ok")}<div><p><b>「大多数人只往下想一两层」</b></p><p>${tag("data")} 7900 个读者、67 个学生，平均都停在 19 到 37 之间，离 0 很远。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「聪明人就该猜 0」</b></p><p>${tag("math")} 只有相信别人也都猜 0 时才对。三次报纸比赛，猜 0 都没赢。最好的数，是只比大家多想一步的那个。</p></div></div>${src(["Bosch-Domènech 等，三家报刊 7900 人，还有学者互相猜的几次，读的是稿子。", "Nagel 1995，三分之二的那四场，67 人，头一轮平均 36.7。", "Georganas、Healy 和 Weber 2015，同一批人玩两类游戏，只读了摘要。", "九十九个对手是程序，几成人想几层是我参考那篇稿子编的。两个人、连你自己算的那两条，是我推的。"])}`
}

export default {
  id: "third",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "先猜别人想了几层，再多走一步", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); [[60, 50, "s"], [150, 88, "s"], [240, 126, "a"], [330, 164, "b"]].forEach(([x, y, c], i) => { p.wash(block(x, y, 90, 206 - y), c); p.ink(rect(x, y, 90, 206 - y), c === "s" ? "bold" : c + " bold"); p.text(x + 45, y + 30, ["50", "33", "22", "15"][i], "m " + (c === "s" ? "" : c)) }); man(p, 285, 122, 74, "a bold"); p.ink(arrow([310, 96], [366, 146]), "b bold") }, text: "排队挑哪一列、几点出门避开人、报名抢哪个时段，都是在猜别人怎么猜。先想大多数人会怎么做，只比他们多想一步，多了又会扑空。", note: "例子是我举的，不讲怎么炒东西。", ask: "一直想下去是 0，为什么真的去猜 0 往往不会赢？", ans: "要赢就得接近平均数的三分之二。别人多半只想了一两层，平均在二十上下，该猜的是十几。猜 0，要等别人也都想到底才对。" },
}
