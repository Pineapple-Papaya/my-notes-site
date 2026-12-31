// 看不见里面的罐子
import { guess, same, known } from "./dare.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "urn"), WHO = ["看得见的", "看不见的", "都行"]
const neck = (p, x, y, w, h, c) => { p.ink(rect(x, y, w, h), c + " bold"); p.ink(rect(x + 8, y - 16, w - 16, 16), c + " bold") }
const jar = (kind) => draw(150, 170, (p) => { // half 一半一半  ten 十种颜色  dark 看不见
  if (kind === "dark") { p.wash(block(15, 30, 120, 130), "s"); neck(p, 15, 30, 120, 130, ""); p.text(75, 112, "？", "big9") } else {
    neck(p, 15, 30, 120, 130, "a")
    for (let i = 0; i < 20; i++) { const x = 32 + (i % 5) * 21.5, y = 146 - Math.floor(i / 5) * 24, on = kind === "half" ? (i + Math.floor(i / 5)) % 2 : i % 10 === 3; if (on) p.wash(disc(x, y, 8), "b"); p.ink(oval(x, y, 8.5), on ? "b" : kind === "half" ? "a" : "soft") }
  }
}, { s: 7 })
const ASK = [
  ["抽到红的算赢，从哪罐抽？", "half", "红蓝一样多，各 50 颗", "红蓝一共 100 颗，各几颗不知道"],
  ["还是这两罐。这回抽到蓝的算赢呢？", "half", "红蓝一样多，各 50 颗", "红蓝一共 100 颗，各几颗不知道"],
  ["换两罐：十种颜色，抽到红的才算赢", "ten", "十种颜色，每种 10 颗", "十种颜色一共 100 颗，各几颗不知道"],
]

// ---------- 1 先做 ----------
let a = null
function step1(host, ctx) {
  a ??= []
  const k = a.length, [q, kind, s0, s1] = ASK[k]
  host.innerHTML = `<h2 tabindex="-1">${q}</h2><div class="lots jars">${[[kind, s0], ["dark", s1]].map(([p, s], i) => `<button type="button" data-i="${i}">${jar(p)}<b>${WHO[i]}</b><span>${s}</span></button>`).join("")}</div><div class="row mid"><button type="button" data-i="2">两罐都行</button></div><p class="mark">第 ${k + 1} 道，一共 3 道</p><p class="note">点数是假的。这里不教赌。罐子是程序装的，它不知道你会选什么。</p>`
  $$("[data-i]", host).forEach((b) => (b.onclick = () => { a.push(+b.dataset.i); if (a.length < 3) { step1(host, ctx); $("h2", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "urn", at: new Date().toISOString(), a, red: Math.floor(Math.random() * 101) }); a = null; ctx.go(2) } }))
}

// ---------- 2 你的结果 ----------
function gap(w, g) { // 两次选择，各说了罐子二的什么
  const l = 14, r = w - 14, W = r - l, x = (v) => l + v * W, y = 58, both = g[0] === 0 && g[1] === 0, over = g[0] === 1 && g[1] === 1
  if (over) return plot(w, 158, `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="34"/><rect class="bar b" x="${l}" y="${y - 16}" width="${(W * 0.56).toFixed(1)}" height="32"/><rect class="bar a" x="${x(0.44).toFixed(1)}" y="${y + 20}" width="${(W * 0.56).toFixed(1)}" height="32"/>` + T(l + 8, y + 6, "红，过一半", "hand paper", "start") + T(r - 8, y + 42, "蓝，过一半", "hand paper", "end") + T(w / 2, 22, "加起来超过 100 颗", "hand") + T(l, 144, "0 颗", "soft", "start") + T(r, 144, "100 颗", "soft", "end"), "红过一半，蓝也过一半，加起来超过 100 颗")
  return plot(w, 158, `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="38"/>` + (both ? `<rect class="bar b" x="${l}" y="${y}" width="${(W * 0.42).toFixed(1)}" height="38"/><rect class="bar a" x="${x(0.58).toFixed(1)}" y="${y}" width="${(W * 0.42).toFixed(1)}" height="38"/>` + T(l + 8, y + 26, "红，不到一半", "hand paper", "start") + T(r - 8, y + 26, "蓝，不到一半", "hand paper", "end") + T(w / 2, 24, "中间这几颗，是什么颜色？", "hand") + L(w / 2, 32, w / 2, y - 4, "bold") : `<rect class="bar b" x="${l}" y="${y}" width="${(W * 0.5 - 1).toFixed(1)}" height="38"/><rect class="bar a" x="${x(0.5).toFixed(1)}" y="${y}" width="${(W * 0.5).toFixed(1)}" height="38"/>` + T(x(0.25), y + 26, "红", "hand paper") + T(x(0.75), y + 26, "蓝", "hand paper") + T(w / 2, 24, "有一种装法说得通", "hand")) + T(l, 134, "0 颗", "soft", "start") + T(r, 134, "100 颗", "soft", "end"), both ? "红不到一半，蓝也不到一半，中间空出一截" : "有一种装法能让两次选择都说得通")
}
function step2(host, ctx) {
  const run = runs().at(-1), g = run?.a, use = g ?? [0, 0, 1], both = use[0] === 0 && use[1] === 0, over = use[0] === 1 && use[1] === 1
  host.innerHTML = `<h2>${both ? "红不到一半，蓝也不到一半，那是什么颜色？" : over ? "红过一半，蓝也过一半，装不下" : "你前两次的选择，合得起来"}</h2><div class="wide" id="c"></div>${g ? "" : '<p class="mark low">这是示意：前两次都选了看得见的</p>'}<p class="lead">${tag("math")} ${both ? "第一次选看得见的，等于说另一罐的红不到 50 颗。第二次又选看得见的，等于说它的蓝也不到 50 颗。可是红加蓝正好 100 颗，没有哪种装法能让两句都对。" : over ? "第一次选看不见的，等于说它的红多过 50 颗；第二次又选它，等于说蓝也多过 50 颗。加起来就超了。你可能就是喜欢不知道，这也是一种口味。" : use[0] === 2 || use[1] === 2 ? "「都行」就是把看不见的那罐当成一半一半。这样想，前两次怎么选都合得起来。" : "一次选看得见的，一次选看不见的，像是心里猜了它哪种颜色多。照这个猜法，两次都对得上。"}</p><div class="wide" id="d"></div><p class="lead">${tag("data")} 赢面一半时，72 个人里 61% 选看得见的；赢面只有一成时，另外 71 个人里只剩 42%，倒是选看不见的多。${g ? `你第三次选了${WHO[g[2]]}。` : ""}</p>${run ? `<p class="lead">前两次那罐看不见的，这回程序装了 <b class="b">${run.red} 颗红</b>、<b class="a">${100 - run.red} 颗蓝</b>。每次装的都不一样。</p>` : ""}<div class="row mid"><button type="button" class="plain" id="redo">${g ? "再选一次" : "先去选一选"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => gap(w, use))
  chart($("#d", host), ctx, (w) => rows(w, [{ name: "赢面一半，选看得见的", v: 0.611, c: "a" }, { name: "赢面一成，选看得见的", v: 0.423, c: "b" }], { min: 0, max: 1, label: "61% 和 42%" }))
  $("#redo", host).onclick = () => { a = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "urn"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：不知道本身就让人不舒服。第二种：怕装罐子的人比我知道得多。最后一次只看一罐">
  ${part("me", (p) => { man(p, 80, 250, 110, "a bold"); p.ink(line(30, 252, 450, 252), "soft") })}
  ${part("dk", (p) => { p.wash(block(220, 120, 110, 130), "s"); neck(p, 220, 120, 110, 130, "") })}<text class="t" id="q0" x="275" y="200">？</text>
  <text class="m a" id="a1" x="96" y="108">三成？七成？</text><text class="m" id="a2" x="275" y="80">想不出一个数</text>
  ${part("ot", (p) => man(p, 402, 250, 110, "b bold"))}<text class="m b" id="b1" x="398" y="90">我知道装了几颗</text><text class="m a" id="b2" x="112" y="104">那我不就吃亏了</text>
  ${part("al", (p) => { p.wash(block(185, 110, 110, 130), "s"); neck(p, 185, 110, 110, 130, "") })}<text class="t" id="c0" x="240" y="190">？</text><text class="m" id="c1" x="240" y="60">旁边没有看得见的那罐</text><text class="m" id="c2" x="240" y="278">单看这一罐，你愿意出几点？</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), E = 1 - fade(t, 17.4, 18), A = 1 - fade(t, 10, 10.6), B = fade(t, 11, 11.6), C = fade(t, 18.8, 19.4)
  put(q, "me", 0, 0, E); put(q, "dk", 0, 0, E); op("q0", E); op("a1", A * fade(t, 2)); op("a2", A * fade(t, 5)); put(q, "ot", 0, 0, E * B); op("b1", E * B); op("b2", E * fade(t, 14)); put(q, "al", 0, 0, C); op("c0", C); op("c1", C); op("c2", C * fade(t, 22))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>讨厌的是「不知道」，还是怕别人知道得多？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>让你自己定哪种颜色算赢，装罐子的人就没法对着你来。要是只怕吃亏，这下就该没事了。</p><p>${tag("data")} 2018 年的那个实验正是让人自己定颜色，还是有 61% 选看得见的。所以不全是怕吃亏。</p><p>要是「不知道」本身就难受，那么旁边摆不摆另一罐都该一样。${tag("data")} 2019 年有人试过：单看一罐时，两罐的价差是小了一些，可是小得不太确定。</p>`)}`
  player($("#film", host), ctx, { dur: 27, svg: film(), tick: pose, marks: [{ t: 0, cap: "看不见里面，心里没有一个能用的数。" }, { t: 4.6, cap: "第一种解释：没有数，本身就让人不舒服。" }, { t: 10.8, cap: "第二种解释：总觉得有人知道，只有我不知道。" }, { t: 18.4, cap: "换个办法：旁边不摆看得见的那罐，只看这一罐。" }, { t: 22.4, cap: "没得比了，出的价还低不低？低，就是第一种。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let q = 0.4, q2 = 0.7, n = 2
  const p0 = (v) => `${Math.round(v * 100)}%`
  const either = (w) => { const l = 14, r = w - 14, W = r - l, [x1, x2] = guess(q), bar = (y, s, v, c) => T(l, y - 8, s, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="30"/><rect class="bar ${c}" x="${l}" y="${y}" width="${Math.max(1, v * W).toFixed(1)}" height="30"/>` + T(r - 8, y + 21, p0(v), "hand", "end"); return plot(w, 212, bar(34, "押红的赢面", x1, "b") + bar(112, "押蓝的赢面", x2, "a") + L(l + W / 2, 28, l + W / 2, 148, "bold") + T(l + W / 2, 168, "看得见的：一半", "soft") + T(w / 2, 202, x1 === x2 ? "两边都是一半" : `押${x1 > x2 ? "红" : "蓝"}比一半多`, "hand xl"), `猜红占 ${p0(q)}：押红 ${p0(x1)}，押蓝 ${p0(x2)}，总有一边不低于一半`) }
  const coin = (w) => { const l = 14, r = w - 14, W = r - l, y = 60; return plot(w, 218, T(l, 26, "硬币正面，押红", "hand b", "start") + T(r, 26, "硬币反面，押蓝", "hand a", "end") + `<rect class="bar off" x="${l}" y="${y - 20}" width="${(W / 2 - 3).toFixed(1)}" height="62"/><rect class="bar off" x="${(l + W / 2 + 3).toFixed(1)}" y="${y - 20}" width="${(W / 2 - 3).toFixed(1)}" height="62"/><rect class="bar b" x="${l}" y="${y - 20}" width="${((W / 2 - 3) * q2).toFixed(1)}" height="62"/><rect class="bar a" x="${(l + W / 2 + 3).toFixed(1)}" y="${y - 20}" width="${((W / 2 - 3) * (1 - q2)).toFixed(1)}" height="62"/>` + T(l + W / 4, 126, `赢 ${p0(q2)}`, "hand b") + T(l + W * 0.75, 126, `赢 ${p0(1 - q2)}`, "hand a") + T(w / 2, 168, `½ × ${p0(q2)} + ½ × ${p0(1 - q2)}`, "hand") + T(w / 2, 206, "合起来 50%", "hand b xl"), `红占 ${p0(q2)}，先抛硬币再押，合起来的赢面 50%`) }
  const runsOf = (w) => { const l = 44, r = w - 20, b = 176, x = (v) => l + ((v - 1) / 7) * (r - l), y = (v) => b - v * 156, u = same(n), k = known(n); return plot(w, 240, L(l, y(1), l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, v * 100 + "%", "soft", "end")).join("") + P(Array.from({ length: 8 }, (_, i) => [x(i + 1), y(same(i + 1))]), "b bold") + P(Array.from({ length: 8 }, (_, i) => [x(i + 1), y(known(i + 1))]), "a bold") + Array.from({ length: 8 }, (_, i) => T(x(i + 1), b + 20, i + 1, i + 1 === n ? "hand b" : "soft")).join("") + D(x(n), y(u), 8, "b") + D(x(n), y(k), 6, "a") + T(l, 232, `看得见的 ${k < 0.1 ? (k * 100).toFixed(1) + "%" : p0(k)}`, "hand a", "start") + T(r, 232, `看不见的 ${p0(u)}`, "hand b", "end"), `连抽 ${n} 次全是一个颜色：看得见的 ${p0(k)}，看不见的 ${p0(u)}`) }
  const four = (w) => rows(w, [{ name: "赢，机会一半，72 人", v: 0.611, c: "a" }, { name: "赢，机会一成，71 人", v: 0.423, c: "b" }, { name: "输，机会一半，73 人", v: 0.521, c: "a" }, { name: "输，机会一成，73 人", v: 0.37, c: "b" }], { min: 0, max: 1, axis: "选看得见的", label: "61%、42%、52%、37%" })
  const advice = (w) => rows(w, [{ name: "没人讲，54 人", v: 14 / 54, c: "a" }, { name: "看一段讲解这个办法的视频，48 人", v: 32 / 48, c: "b" }], { min: 0, max: 1, axis: "用抛硬币的办法", label: "26% 和 67%" })
  const figs = [either, coin, runsOf, four, advice]
  const steps = [
    { f: "押红的赢面 + 押蓝的赢面 = 1", s: `${tag("math")} 随你怎么猜它装了几颗红，押红和押蓝总有一边不低于一半。两次都不要它，等于说两边都低于一半，加起来不到 1。拖一拖，找不到这样的猜法。`, side: slide("q", "你猜红的占几成", 0, 1, 0.05, 0.4, "40%") },
    { f: `先抛硬币再押：${frac("红 + 蓝", "2")} = ½`, s: `${tag("math")} 用一枚公平的硬币定押哪种颜色。不管里面怎么装，赢面都正好一半，和看得见的那罐一样。所以「不知道」这件事，自己就能抹平。`, side: slide("q2", "其实红的占几成", 0, 1, 0.05, 0.7, "70%") },
    { f: "只抽一次没差别，抽几次就有了", s: `${tag("math")} 假设 0 到 100 颗红，每种装法一样可能。抽一次，赢面还是一半。可是放回去连抽 n 次，全是一个颜色的机会约是 2 ÷ (n + 1)，看得见的那罐只有 2 ÷ 2ⁿ。因为看不见的那罐可能装得很偏，抽到的每一颗都在告诉你它偏哪边。`, side: slide("n", "连抽几次", 1, 8, 1, 2, "2 次") },
    { f: "机会很小，或者会输，就不一样了", s: `${tag("data")} 2018 年 501 个人，抽真的钱。赢面一半时多数人要看得见的；赢面只有一成，或者抽到会输，就没有这么回事，甚至反过来。再细问，每组都有六到八成的人，其实两罐都行。` },
    { f: "现在还不清楚的", s: `${tag("open")} 能抛硬币时，还有 37% 的人要看得见的那罐，照理没有必要。是没想到，还是想到了也不愿意？2024 年的实验里，看过讲解的人，用这个办法的从 26% 升到 67%，像是好多人只是没想到。可是也还有人照样不用。` },
  ]
  host.innerHTML = `<h2>没有一种猜法，能让两次都说得通</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "q", (v) => { q = v; redraw() }, p0); drag(host, "q2", (v) => { q2 = v; redraw() }, p0); drag(host, "n", (v) => { n = v; redraw() }, (v) => `${v} 次`)
  exercise($("#ex", host), { q: "看不见的那罐，每种装法一样可能。放回去连抽四次，全是一个颜色的机会，约是百分之几？", unit: "%", ok: (v) => Math.abs(v - 40) <= 1.2 || Math.abs(v - 0.4) < 0.012, right: "2 ÷ (4 + 1) = 40%。看得见的那罐只有 12.5%。", wrong: "用第三条式子，n = 4。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>要看机会大小，也要看是赢还是输</h2><div class="verdict">${stamp("cond")}<div><p><b>「人都怕不知道」</b></p><p>${tag("data")} 赢面一半时，61% 选看得见的。赢面一成时只有 42%，机会小的输只有 37%。</p></div></div><div class="verdict">${stamp("ok")}<div><p><b>「两次都躲开它，没有一种猜法说得通」</b></p><p>${tag("math")} 这是算出来的：红加蓝只能是 100 颗。</p></div></div><p class="lead">说不通，不等于做错了。不想碰说不清的东西，平时常常是对的：真的事里，装罐子的人也许真的比你清楚。</p>${src(["Kocher、Lahno 和 Trautmann 2018，501 人，读的是 2015 年的稿子。赢面一半的那组，按稿子里的检验刚好没到常用的线（p = 0.076），细问的那一步才明显。", "Güney 和 Newell 2019，三个实验，约 350、310 和 300 人，单看一罐的部分。", "Kuzmics、Rogers 和 Zhang 2024，读的是稿子。", "两种罐子的题，最早是 Ellsberg 1961 提出来的，原文没读。", "连抽几次的机会是我算的，假设每种装法一样可能。"])}`
}

export default {
  id: "urn",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "不踏实的时候，分清是「不知道」还是「怕吃亏」", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 90, 204, 116, "a bold"); p.wash(block(214, 90, 92, 114), "s"); neck(p, 214, 90, 92, 114, ""); p.text(260, 162, "？", "t"); man(p, 392, 204, 116, "b"); p.ink(arrow([150, 60], [220, 66]), "a bold"); p.ink(arrow([340, 60], [306, 66]), "b dash"); p.text(110, 60, "不知道", "m a"); p.text(392, 60, "他知道？", "m b") }, text: "新工作、二手东西、没去过的地方，都有看不见的部分。要是谁都不知道，那就当成一次试试，机会未必更差。要是有人知道却没告诉你，先去问。", note: "三个例子是我举的。", ask: "看不见的那罐，红蓝各几颗都不知道。怎么押，赢面正好一半？", ans: "先抛一枚硬币，正面押红，反面押蓝。不管里面怎么装，½ × 红 + ½ × 蓝 都是一半。" },
}
