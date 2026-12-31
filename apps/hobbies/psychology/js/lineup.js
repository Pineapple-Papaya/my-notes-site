// 一排人里挑一个
import { lineup, eight, cell, HAIR } from "./saw.js"
import { pdf } from "./kernel.js"
import { face, head } from "./faces.js"
import { scene, row6, press } from "./parade.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "lineup" && r.a?.length === 8), r0 = (v) => Math.round(v)

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { seed: 1 + Math.floor(Math.random() * 1e6), a: [], at: "see" }
  const k = now.a.length, r = eight(now.seed)[k], top = `<p class="mark">第 ${k + 1} 段，一共 8 段</p>`
  const look = () => { host.innerHTML = `<h2 tabindex="-1">看清楚他的脸</h2><div id="box"></div>${top}`; $("h2", host).focus({ preventScroll: true }); scene($("#box", host), ctx, r.he, () => { now.at = "pick"; pick() }, 4.4) }
  const pick = () => {
    let v = null
    host.innerHTML = `<h2 tabindex="-1">是哪一个？他也可能不在里面</h2>${row6(r.six)}<div class="row mid"><button type="button" class="main" id="ok" disabled>就这样</button></div>${top}`
    press(host, (i) => { v = i; $("#ok", host).disabled = false })
    $("#ok", host).onclick = () => { now.a.push(v); now.at = "see"; if (now.a.length < 8) return step1(host, ctx); addRun(S, save, { id: "lineup", at: new Date().toISOString(), seed: now.seed, a: now.a }); now = null; ctx.go(2) }
    $("h2", host).focus({ preventScroll: true })
  }
  if (now.at === "pick") pick()
  else if (k) look()
  else { host.innerHTML = `<h2>饼干又不见了，这次有八段</h2><div class="solo9">${face({ v: Array(10).fill(0), hair: 4 }, {}, "go")}</div><p class="lead">每段看一眼拿饼干的人，马上从六张脸里挑。有时候他根本不在里面。</p><div class="row mid"><button type="button" class="main" id="go">我看着</button></div>`; $("#go", host).onclick = look }
}

// ---------- 2 你的结果 ----------
const real = (w) => rows(w, [{ name: "六个人都像：他在，认出他", v: 0.308, c: "a", say: "31%" }, { name: "六个人都像：他不在，冤枉那一个", v: 0.092, c: "b", say: "9%" }, { name: "只有一个像：他在，认出他", v: 0.567, c: "a", say: "57%" }, { name: "只有一个像：他不在，冤枉那一个", v: 0.358, c: "b", say: "36%" }], { min: 0, max: 0.8, ticks: [0, 0.2, 0.4, 0.6, 0.8], label: "都像：认出 31%，冤枉 9%；只有一个像：认出 57%，冤枉 36%" })
function step2(host, ctx) {
  const g = runs().at(-1), R = g && eight(g.seed), c = g?.a.map((p, i) => ({ r: R[i], p, k: cell(R[i], p) })), n = (fair, there, ok) => c.filter((x) => x.r.fair === fair && x.r.there === there && ok(x)).length
  const hit = (f) => n(f, true, (x) => x.k === "hit"), hurt = (f) => n(f, false, (x) => x.k === "wrong"), him = g ? c.filter((x) => !x.r.fair && x.k === "wrong" && x.p === x.r.at).length : 0
  const box = (f, name) => `<div><b>${name}</b><p class="a">他在里面，两段认对 ${hit(f)} 段</p><p class="b">他不在，两段冤枉了 ${hurt(f)} 次</p></div>`
  host.innerHTML = `<h2>${g ? `他不在的那四段，你认了 ${hurt(true) + hurt(false)} 个没拿饼干的人` : "只有一个人像的时候，冤枉多了三倍"}</h2>${g ? `<div class="vill">${box(true, "六个人头发都一样")}${box(false, "只有一个人头发一样")}</div><p class="lead">八段里有四段，只有一个人和他头发一样。这是我故意排的，刚才没有告诉你。${him ? `他不在时，你有 ${him} 次就认了头发一样的那一个。` : ""}每种只有两段，看个样子，不算数。</p>` : ""}<h3>8925 个人做的时候</h3><div class="wide" id="r"></div><p class="lead">${tag("data")} 只有一个人像，认出来的变多了，冤枉的也从 9% 到了 36%。两个数要一起看。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再挑八次" : "先去挑八次"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#r", host), ctx, real)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "lineup"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const V = [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [1.2, -1, 1, 1, -1, 0, 1, 1, 0, 0], [-1, 1, -1, -1, 1, 1, -1, -1, 0, 0], [0.3, 0.2, 0.4, 0.2, 0.3, 0, 0.4, 0.2, 0, 0]]
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种人把每张脸和记忆比，另一种人把这几张脸互相比。真的那个走开以后，第二种人还是会挑一个">
  ${part("mem", (p) => { p.ink(oval(240, 62, 62, 52), "dash"); p.at(203, 14, 0.62, () => head(p, V[0], { hair: 1 })) })}
  ${part("f1", (p) => p.at(26, 158, 0.72, () => head(p, V[1], { hair: 1 })))}${part("f0", (p) => p.at(134, 158, 0.72, () => head(p, V[0], { hair: 1, c: "b" })))}${part("f3", (p) => p.at(242, 158, 0.72, () => head(p, V[3], { hair: 1 })))}${part("f2", (p) => p.at(350, 158, 0.72, () => head(p, V[2], { hair: 1 })))}
  ${part("up", (p) => [[70, 154, 198, 98], [178, 152, 218, 112], [286, 152, 262, 112], [394, 154, 282, 98]].forEach((a) => p.ink(arrow([a[0], a[1]], [a[2], a[3]]), "a bold")))}
  ${part("side", (p) => [[86, 150, 162, 150], [194, 150, 270, 150], [302, 150, 378, 150]].forEach((a) => p.ink(arrow([a[0], 148], [(a[0] + a[2]) / 2, 128], [a[2], 148]), "b bold")))}
  ${part("ring", (p) => p.ink(oval(285, 212, 46, 58), "b fat"))}<text class="m" id="k" x="240" y="288"></text></svg>`
function pose(t, q) {
  const A = fade(t, 2.2, 2.8, 8.4), B = fade(t, 10, 10.6, 17.4), gone = fade(t, 18.4, 19.4)
  put(q, "mem", 0, 0, 1 - 0.8 * B); ["f1", "f2", "f3"].forEach((x) => put(q, x, 0, 0, 1)); put(q, "f0", 0, -150 * 0 + 40 * gone, 1 - gone); put(q, "up", 0, 0, A); put(q, "side", 0, 0, B); put(q, "ring", 0, 0, fade(t, 21, 21.6))
  q("#k").textContent = t > 21 ? "剩下的里头，总有一个「最像」" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>你在和记忆比，还是在拿他们互相比？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>先给一排人看，真的那个在里面。再给另一批人看同一排，只是把真的那个拿走。</p><p>和记忆比的人会说「不在里面」。拿他们互相比的人，会改认剩下的最像的那一个。</p><p>${tag("open")} 真人两样都做，谁也说不准各占几成。先说一句「他可能不在里面」，就是在帮人回到第一种。</p>`)}`
  player($("#film", host), ctx, { dur: 26, svg: film(), tick: pose, marks: [{ t: 0, cap: "上面是你记住的那张脸，下面排着几个人。" }, { t: 2.2, cap: "第一种挑法：一张一张和记忆比，够像才开口。" }, { t: 9.6, cap: "第二种挑法：把他们互相比，挑这一排里最像的。" }, { t: 18, cap: "现在把真的那个拿走。" }, { t: 21, cap: "第一种人会说「不在」。第二种人还是能挑出一个。" }] })
}

// ---------- 4 再深一层 ----------
function hills(w, d, foil, c, note = "") {
  const l = 10, r = w - 10, b = 150, x = (v) => l + ((v + 4) / 9.5) * (r - l), y = (v) => b - v * 300, q = lineup(d, foil, c), hill = (m, k, cls) => { const pts = Array.from({ length: 61 }, (_, i) => { const v = m - 3.2 + i * 0.1067; return [x(v), y(k * pdf(v - m))] }); return P(pts, cls) }
  const over = Array.from({ length: 31 }, (_, i) => c + (i * (5.4 - c)) / 30)
  return plot(w, 258, `<path class="area b" d="M${over.map((v) => `${x(v).toFixed(1)} ${y(pdf(v)).toFixed(1)}`).join("L")}L${x(5.4).toFixed(1)} ${b}L${x(c).toFixed(1)} ${b}Z"/>` + L(l, b, r, b) + hill(foil, 1, "bold soft") + hill(d, 1, "bold a") + (foil < -0.05 ? hill(0, 1, "bold b dash") : "") + L(x(c), 12, x(c), b + 6, "bold b") + T(x(foil), 24, foil < -0.05 ? "另外五个" : "别人", "hand soft") + T(x(d) + 14, 24, "真的那个", "hand a") + (foil < -0.05 ? T(x(0), 172, "像他的那个", "hand b") : T(x(c), 172, "过线才开口", "hand b")) + T(w / 2, 210, `认对 ${pct(q.hit, 0)}，冤枉 ${pct(q.wrong, 0)}`, "hand xl") + T(w / 2, 244, note || `认对是冤枉的 ${(q.hit / q.wrong).toFixed(1)} 倍`, "hand soft"), `像的差 ${d.toFixed(1)}，别人在 ${foil.toFixed(1)}，线在 ${c.toFixed(1)}：认对 ${pct(q.hit, 0)}，冤枉 ${pct(q.wrong, 0)}`)
}
function step4(host, ctx) {
  let d = 1.8, c = 1.2, f = -1.5, c2 = 0.6
  const half = (w) => rows(w, [{ name: "都像：分得清多少", v: 0.016, lo: 0.013, hi: 0.019, c: "a", say: "16" }, { name: "只有一个像：分得清多少", v: 0.008, lo: 0.006, hi: 0.01, c: "b", say: "8" }], { min: 0, max: 0.024, ticks: [0, 0.008, 0.016, 0.024], show: (v) => r0(v * 1000), axis: "越大越分得清，千分之几", label: "都像 16，只有一个像 8" })
  const same = (w) => rows(w, [{ name: "一起看比一张一张看多隔开几格，平均", v: 0.09, c: "a", say: "0.09" }, { name: "36 次比较，正中间那一次", v: 0.03, c: "b", say: "0.03" }], { min: 0, max: 1, ticks: [0, 0.5, 1], show: (v) => v, axis: "两座山隔开几格", label: "平均多 0.09，正中间 0.03" })
  const figs = [(w) => hills(w, d, 0, c), (w) => hills(w, 1.8, f, c2), half, same, real]
  const steps = [
    { f: "两座山，一条线", s: `${tag("math")} 每张脸在你心里都有个「像不像」的数。别人的在左边，真的那个在右边。六个里头最大的过了线，你就开口。线往左挪，认对变多，冤枉也跟着变多，因为用的是同一条线。`, side: slide("d", "真的那个有多突出", 0.4, 3, 0.1, 1.8, "1.8") + slide("c", "开口的线", 0, 2.5, 0.1, 1.2, "1.2") },
    { f: "只有一个人像，山就挪走了", s: `${tag("math")} 另外五个不像的，往左退 1.5。他们再也争不过那个像的，你也更敢开口，线放到 0.6。认对 88%，看着更好了；冤枉也到了 27%。两个数的比，从 7 倍掉到 3 倍。`, side: slide("f", "另外五个有多像他", -3, 0, 0.1, -1.5, "−1.5") + slide("c2", "开口的线", 0, 2.5, 0.1, 0.6, "0.6") },
    { f: "真的分不清了，不只是爱开口", s: `${tag("data")} 8925 人的那次，把每条线都试一遍，画出认对和冤枉的曲线，再比曲线底下的面积。只有一个像的，剩一半。说自己非常确定的人，都像时八成多对，只有一个像时约六成。` },
    { f: "一起看，还是一张一张看？", s: `${tag("data")} 早年只看「认对 ÷ 冤枉」，一张一张看赢了。后来看整条曲线，又说一起看赢。2020 年把 36 次比较、10913 人放在一起，两座山隔开的距离只差 0.09，差不多是零。一张一张看，人只是更不肯开口。` },
    { f: "现在还不清楚的", s: `${tag("open")} 挪线和分得清，是两件事。可是「该把线放在哪」没有正确答案：多放过几个，还是多冤枉几个，得有人来定。这一条，程序和实验都替不了。` },
  ]
  host.innerHTML = `<h2>认对变多，不等于做法变好</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), one = (v) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(1)
  drag(host, "d", (v) => { d = v; redraw() }, one); drag(host, "c", (v) => { c = v; redraw() }, one); drag(host, "f", (v) => { f = v; redraw() }, one); drag(host, "c2", (v) => { c2 = v; redraw() }, one)
  exercise($("#ex", host), { q: "只有一个人像时，他在，57% 的人认他；他不在，36% 的人也认那一个。两种场次一样多。有人认了他，他真的是的机会有百分之几？", unit: "%", ok: (v) => Math.abs(v - 61.3) < 1.3, right: "57 ÷ (57 + 36) = 61%。都像的时候是 31 ÷ (31 + 9) = 77%。", wrong: "认了他的人里，一部分来自「他在」，一部分来自「他不在」。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>站得住：别让一个人显眼</h2><div class="verdict">${stamp("ok")}<div><p><b>「只有一个人像，就更容易冤枉人」</b></p><p>${tag("data")} 8925 人，三种让大家都差不多的办法，结果都一样好。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「一张一张看，更不容易认错」</b></p><p>${tag("data")} 人是少开口了，不是看得更清楚了。</p></div></div>${src(["Colloff、Wade 和 Strange 2016，8925 人，四段不伤人的小录像。31% 和 57% 是所有把握合在一起的。冤枉的数，都像的那几种是把认错的人平分给六个人算的。", "Kaesler、Dunn、Ransom 和 Semmler 2020，一起看和一张一张看。读了大部分。", "两座山隔 1.8、线在 1.2 和 0.6、退 1.5，是我设的，为了看清道理。真的数字在第二步。", "研究多半来自美国和英国，各地认人的规矩不同。"])}`
}

export default {
  id: "lineup",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "让人认东西以前，先说一句「可能不在里面」", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 70, 204, 100, "a bold"); p.ink(rect(104, 38, 178, 46), "a bold"); p.ink(poly([116, 84], [98, 102], [134, 84]), "a bold"); p.text(193, 70, "可能不在里面", "m a"); [[214, "s"], [272, "b"], [330, "a"], [388, "s"]].forEach(([x, c], i) => { p.wash(`M${x} 150Q${x + 20} 122 ${x + 40} 150L${x + 40} 158H${x}Z`, c); p.ink(curve([x, 156], [x + 20, 126], [x + 40, 156]) + line(x, 156, x + 40, 156) + line(x + 20, 156, x + 20, 192) + curve([x + 20, 192], [x + 26, 200], [x + 32, 192]), c === "s" ? "bold" : c + " bold") }) }, text: "请朋友认哪把伞是你的，请孩子认是哪个同学，先说这一句。也别只摆一把像的。这样他才会和记忆比，不会硬挑一个。", note: "这不是法律上的建议。", ask: "认出来的人变多了，为什么还不能说办法变好了？", ans: "把开口的线放松，认对和冤枉会一起变多。要两个数一起看，或者看两座山隔得远不远。只有一个人像时，认对从 31% 到 57%，冤枉也从 9% 到 36%。" },
}
