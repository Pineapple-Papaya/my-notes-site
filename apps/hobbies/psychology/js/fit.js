// 心理画像有用吗
import { atLeast, binom, needed, chain, rToWin } from "./proof.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "fit" && r.fit?.length === 10 && r.who != null && r.g != null)
// 前八句故意写得含糊，后两句说得死
const SAYS = ["他看着好相处，心里却有自己的主意。", "他平时守规矩，偶尔也会破一次例。", "他对自己要求不低，有时会怀疑做得对不对。", "他熟悉这栋楼，知道什么时候人少。", "他最近有件烦心事，没怎么跟人说。", "他有几个说得来的人，又觉得不是谁都懂他。", "他不是一时冲动，可也没有想得很周全。", "他还有些本事没用出来。", "他用左手。", "他住得比三楼高。"]
const SHORT = ["好相处，有主意", "守规矩，偶尔破例", "要求高，会怀疑", "熟悉这栋楼", "有件烦心事", "不是谁都懂他", "没想得很周全", "本事没用出来", "用左手", "住得比三楼高"]
const FOLK = [
  { name: "修自行车的", short: "修车", hat: 0, left: 0, high: 0, says: "用右手，住一楼。手艺好，话不多。上个月和房东吵过一架，没跟别人提。中午常在楼道里打个盹。" },
  { name: "教钢琴的", short: "钢琴", hat: 1, left: 1, high: 1, says: "用左手，住五楼。人人都说他脾气好。最近走了两个学生。每晚十点下楼倒垃圾。" },
  { name: "看大门的", short: "看门", hat: 2, left: 0, high: 0, says: "用右手，住一楼。每天按点巡楼，有一次睡过了头。想去学做菜，一直没去。" },
  { name: "画插画的", short: "画画", hat: 3, left: 0, high: 1, says: "用右手，住四楼。邻居都认得他。一张画改了七遍还不满意。夜里常下楼买水。" },
]
const holds = (i, f) => (i < 8 ? 1 : i === 8 ? f.left : f.high)
const mug = (i, s = 5) => draw(130, 140, (p) => { p.wash(disc(65, 72, 38, 44), i % 2 ? "b" : "a"); p.ink(oval(65, 72, 38, 45), "bold"); p.ink(oval(51, 70, 3) + oval(79, 70, 3) + line(65, 76, 63, 86) + curve([52, 98], [65, 104], [78, 98])); p.ink([line(26, 46, 104, 46) + curve([30, 46], [40, 18], [66, 16], [94, 20], [100, 46]), curve([26, 60], [34, 24], [66, 16], [98, 26], [104, 60]) + oval(51, 70, 11) + oval(79, 70, 11) + line(62, 70, 68, 70), rect(36, 20, 58, 22) + line(24, 42, 106, 42) + oval(65, 31, 5), curve([28, 50], [46, 16], [70, 30], [86, 12], [104, 52]) + line(96, 18, 116, 6)][i], "bold") }, { cls: "go", s: s + i, label: FOLK[i].name })

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { at: 0, who: Math.floor(Math.random() * 4), fit: Array(10).fill(0), g: 5 }
  const f = FOLK[now.who]
  const rate = () => {
    host.innerHTML = `<h2 tabindex="-1">这份画像，像不像他？</h2><div class="tale9">${mug(now.who)}<p>${f.says}</p></div><p class="lead">十句里你点了 ${now.fit.filter(Boolean).length} 句。</p><div class="gauge"><label for="g">总的来说，写得准不准？</label><input id="g" type="range" min="0" max="10" step="1" value="${now.g}"><p><span>一点不像</span><output>${now.g} 分</output><span>就是他</span></p></div><div class="row mid"><button type="button" class="main" id="ok">就给这个分</button></div>`
    const s = $("#g", host); s.oninput = () => { now.g = +s.value; $(".gauge output", host).textContent = s.value + " 分" }
    $("#ok", host).onclick = () => { addRun(S, save, { id: "fit", at: new Date().toISOString(), who: now.who, fit: now.fit, g: now.g }); now = null; ctx.go(2) }
    $("h2", host).focus({ preventScroll: true })
  }
  const pick = () => {
    host.innerHTML = `<h2 tabindex="-1">后来知道了，是${f.name}</h2><div class="tale9">${mug(now.who)}<p>${f.says}</p></div><p class="lead">画像里哪几句，在他身上对得上？点一点。</p><div class="says9">${SAYS.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${!!now.fit[i]}">${x}</button>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok">点好了</button></div>`
    $$("[data-i]", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i; now.fit[i] = 1 - now.fit[i]; b.setAttribute("aria-pressed", !!now.fit[i]) }))
    $("#ok", host).onclick = () => { now.at = 2; rate() }
    $("h2", host).focus({ preventScroll: true })
  }
  if (now.at === 2) return rate()
  if (now.at === 1) return pick()
  host.innerHTML = `<h2>谁拿走了饼干？先看看画像</h2><p class="lead">饼干不见了，还不知道是谁。有人先写了一份画像：</p><div class="sheet9">${draw(60, 60, (p) => { p.ink(oval(26, 26, 17), "b fat"); p.ink(line(38, 38, 54, 54), "b fat") }, { cls: "go" })}<p>${SAYS.join("")}</p></div><div class="row mid"><button type="button" class="main" id="go">看看后来是谁</button></div>`
  $("#go", host).onclick = () => { now.at = 1; pick() }
}

// ---------- 2 你的结果 ----------
const grid = (w, who, fit) => { const cw = Math.min(64, (w - 158) / 4), l = Math.max(154, Math.min(w - 4 * cw - 2, w / 2 - 50)), rh = 28, y0 = 46; return plot(w, y0 + 10 * rh + 34, FOLK.map((f, j) => T(l + (j + 0.5) * cw, 20, f.short, "hand " + (j === who ? "b" : "soft")) + (j === who ? T(l + (j + 0.5) * cw, 38, "你看的", "sm b") : "")).join("") + SHORT.map((s, i) => T(l - 10, y0 + i * rh + 19, s, "hand" + (i > 7 ? " b" : ""), "end") + FOLK.map((f, j) => `<rect class="bar ${holds(i, f) ? (j === who ? "b" : "a") : "off"}" x="${(l + j * cw + 2).toFixed(1)}" y="${y0 + i * rh + 2}" width="${(cw - 4).toFixed(1)}" height="${rh - 4}"/>` + (j === who && fit?.[i] ? T(l + (j + 0.5) * cw, y0 + i * rh + 20, "点", "hand paper") : "")).join("")).join("") + T(l + 4 * cw, y0 + 10 * rh + 26, "涂了颜色的，就是对得上", "soft", "end"), "前八句四个人都对得上，后两句只对得上一部分人") }
const pair = (w) => rows(w, [{ name: "看真的那个人，22 个", v: 5.3, c: "a", say: "5.3" }, { name: "看编出来的人，24 个", v: 5.3, c: "b", say: "5.3" }], { min: 1, max: 7, ticks: [1, 4, 7], show: String, axis: "觉得准不准，1 到 7", label: "看真人的打 5.3，看编的人的也打 5.3" })
function step2(host, ctx) {
  const g = runs().at(-1), n = g && g.fit.slice(0, 8).filter(Boolean).length
  host.innerHTML = `<h2>${g ? `你给了 ${g.g} 分。换三个人，也差不多` : "同一份画像，四个人都像"}</h2><div class="wide" id="c"></div><p class="lead">${g ? `前八句含糊的，你点了 ${n} 句。` : ""}前八句换成谁，都能找到一件事对上。真把人分开的，只有最后两句。</p><p class="lead">画像和四个人都是我编的，没有什么专家。哪句算对得上，也是我定的。</p><h3>让做过调查的人来打分</h3><div class="wide" id="d"></div><p class="lead">${tag("data")} 2003 年，两组人看同一份真案子的画像。一组配上真的那个人，一组配上编的人。两组都觉得挺准。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再看一个人" : "先去看一份画像"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => grid(w, g ? g.who : -1, g?.fit)); chart($("#d", host), ctx, pair)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "fit"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const coat = (p, x, c) => { p.wash(`M${x - 46} 150Q${x} 112 ${x + 46} 150L${x + 62} 252L${x - 62} 252Z`, c); p.ink(curve([x - 46, 150], [x, 116], [x + 46, 150]) + line(x - 46, 150, x - 62, 252) + line(x + 46, 150, x + 62, 252) + line(x - 62, 252, x + 62, 252) + line(x, 132, x, 252), c + " bold") }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：画像像一件宽大衣，谁都穿得下。另一种：知道是谁以后，再回头去找像的地方">
  ${part("m1", (p) => man(p, 90, 256, 118, "bold"))}${part("m2", (p) => man(p, 240, 256, 148, "bold"))}${part("m3", (p) => man(p, 390, 256, 100, "bold"))}${part("coat", (p) => { coat(p, 0, "a") })}
  ${part("ans", (p) => { p.wash(disc(384, 140, 58), "b"); man(p, 384, 190, 104, "b bold"); p.text(384, 226, "是他", "m b") })}${part("sh", (p) => { p.ink(rect(50, 54, 170, 190), "bold"); [84, 112, 140, 168, 196, 222].forEach((y, i) => p.ink(line(68, y, 200 - (i % 3) * 20, y), "soft")) })}
  ${part("back", (p) => { p.ink(arrow([326, 120], [280, 92], [226, 100]), "b bold"); p.text(276, 70, "回头找", "m b") })}${part("hits", (p) => { [84, 140, 196].forEach((y) => p.ink(oval(130, y - 2, 72, 13), "b bold")) })}<text class="m" id="k" x="240" y="288"></text></svg>`
function pose(t, q) {
  const A = fade(t, 0, 0.6, 9.4), B = fade(t, 10.2, 10.8), x = t < 4 ? 90 : t < 6.4 ? 90 + 150 * fade(t, 4, 5) : 240 + 150 * fade(t, 6.4, 7.4)
  ;["m1", "m2", "m3"].forEach((i) => put(q, i, 0, 0, A)); put(q, "coat", x, 0, A * fade(t, 2, 2.6)); put(q, "sh", 0, 0, B); put(q, "ans", 0, 0, fade(t, 12, 12.6)); put(q, "back", 0, 0, fade(t, 14, 14.6)); put(q, "hits", 0, 0, fade(t, 15.4, 16.4))
  q("#k").textContent = t > 2.6 && t < 9.4 ? "换谁都穿得下" : t > 16 ? "先有答案，再觉得像" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是写得准，还是谁都穿得下？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>还没揭晓的时候，先给四个人，让你凭画像挑一个。挑得中，说明画像里真有东西。挑不中，可是一揭晓就觉得像，那是回头找出来的。</p><p>要看是不是「谁都穿得下」，就换一个人配上去，看分数掉不掉。</p><p>${tag("data")} 59 个警察看同一份画像，以为是专家写的，就觉得更准。可见还有第三样：谁写的。</p>`)}`
  player($("#film", host), ctx, { dur: 20, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：画像写得宽，像一件大衣。" }, { t: 3.8, cap: "换一个人穿，也合身。" }, { t: 10, cap: "第二种解释：画像本来就放在那儿，没人说得清它像谁。" }, { t: 13.6, cap: "知道是他以后，再回头一句一句去找，越看越像。" }] })
}

// ---------- 4 再深一层 ----------
const SKILL = [["总的来说", 0.24], ["长什么样", 0.1], ["怎么下手", 0], ["心里怎么想", -0.06], ["过去的经历", -0.09]]
function step4(host, ctx) {
  let q = 0.85, one = 0.1, p0 = 0.7
  const share = (w) => { const l = 14, W = w - 28, v = chain(0.9, q, 10); return plot(w, 234, [["在他身上对得上", 0.9, "b"], ["在别人身上对得上", q, "a"]].map(([n, x, c], i) => T(l, 24 + i * 60, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${33 + i * 60}" width="${W}" height="22"/><rect class="bar ${c}" x="${l}" y="${33 + i * 60}" width="${(W * x).toFixed(1)}" height="22"/>` + T(l + W, 24 + i * 60, pct(x, 0), "hand " + c, "end")).join("") + T(w / 2, 172, `一句值 ${(0.9 / q).toFixed(2)} 倍`, "hand xl") + T(w / 2, 212, `十句这样的话，一共 ${v.toFixed(1)} 倍`, "hand"), `一句值 ${(0.9 / q).toFixed(2)} 倍，十句 ${v.toFixed(1)} 倍`) }
  const hard = (w) => { const l = 14, W = w - 28, a = chain(0.9, 0.85, 10), b = 1 / one, m = 20; return plot(w, 206, [["十句含糊的，全说中", a, "a"], ["一句说死的，说中了", b, "b"]].map(([n, x, c], i) => T(l, 24 + i * 60, n, "hand", "start") + `<rect class="bar ${c}" x="${l}" y="${33 + i * 60}" width="${Math.max(3, (W * x) / m).toFixed(1)}" height="22"/>` + T(l + W, 24 + i * 60, `${x.toFixed(1)} 倍`, "hand " + c, "end")).join("") + T(w / 2, 174, b > a + 0.05 ? "一句顶十句" : "差不多", "hand xl"), `十句含糊的 ${a.toFixed(1)} 倍，一句说死的 ${b.toFixed(1)} 倍`) }
  const luck = (w) => { const l = 14, r = w - 14, b = 164, s = (r - l) / 11, v = Array.from({ length: 11 }, (_, i) => binom(10, i, p0)), top = Math.max(...v), k = needed(10, p0); return plot(w, 270, L(l, b, r, b) + v.map((x, i) => { const h = (x / top) * 120; return `<rect class="bar ${i >= 8 ? "b" : "a"}" x="${(l + i * s + 3).toFixed(1)}" y="${(b - h).toFixed(1)}" width="${(s - 6).toFixed(1)}" height="${h.toFixed(1)}"/>` + T(l + (i + 0.5) * s, b + 20, i, "soft") }).join("") + T(r, b + 42, "碰巧中几句", "soft", "end") + T(w / 2, 236, `碰巧中八句以上：${pct(atLeast(10, 8, p0), 0)}`, "hand b xl") + T(w / 2, 263, k > 10 ? "十句全中也不算本事" : `中到 ${k} 句，才算有点本事`, "hand"), `底子 ${pct(p0, 0)}：碰巧中八句以上 ${pct(atLeast(10, 8, p0), 1)}，${k > 10 ? "十句全中也不算本事" : `要中 ${k} 句`}`) }
  const five = (w) => rows(w, SKILL.map(([name, v]) => ({ name, v, c: v > 0.2 ? "a" : "soft", say: v.toFixed(2).replace("-", "−") })), { min: -0.5, max: 1, ticks: [0, 0.5, 1], show: String, gap: 50, axis: "比一般人好多少", label: "总的 0.24，长相 0.10，怎么下手 0，怎么想 −0.06，经历 −0.09" })
  const map = (w) => rows(w, [{ name: "没教过", v: 67.3, c: "soft", say: "67" }, { name: "教了一句话以后", v: 55.4, c: "a", say: "55" }, { name: "电脑程序", v: 55.9, c: "b", say: "56" }], { min: 0, max: 100, ticks: [0, 50, 100], show: String, axis: "地图上差了几毫米", label: "没教 67，教了 55，程序 56" })
  const still = (w) => rows(w, [{ name: "画像师和老探员，一起比", v: 0.24, c: "a", say: "0.24" }, { name: "只比自称画像师的", v: 0.32, lo: 0.1, hi: 0.54, c: "b", say: "0.32" }], { min: -0.5, max: 1, ticks: [0, 0.5, 1], show: String, axis: "比一般人好多少", label: "0.24；只比画像师 0.32，区间 0.10 到 0.54" })
  const figs = [share, hard, luck, five, map, still]
  const steps = [
    { f: `一句话值多少 = ${frac("在他身上对得上", "在别人身上也对得上")}`, s: `${tag("math")} 「有件烦心事」在他身上九成对得上，在别人身上也有八成五。说中了，只多信 1.06 倍。把别人那一边往下拖，这句话才开始值钱。十句连着乘，是当它们互不相干。`, side: slide("q", "在别人身上对得上", 0.1, 0.9, 0.05, 0.85, "85%") },
    { f: "说死的一句，顶含糊的十句", s: `${tag("math")} 「他用左手」，十个人里只有一个这样，说中了就值 10 倍。说死的话也容易错，所以写的人常常不敢写。`, side: slide("one", "别人里有几成也这样", 0.05, 1, 0.05, 0.1, "10%") },
    { f: "中了八句，先减掉碰巧的", s: `${tag("math")} 一句话随便猜就有七成中，十句里碰巧中八句以上，有 38%。没看过案子的人能猜中几句，才是起跑线。`, side: slide("p0", "随便猜也中的机会", 0.1, 0.95, 0.05, 0.7, "70%") },
    { f: "画像师比一般人好多少", s: `${tag("data")} 2007 年把几项比试合起来：自称画像师的和有经验的探员，总的只好一点点，相关 0.24。${tag("math")} 换成两个人比一场，大约 ${pct(rToWin(0.24), 0)} 的机会赢。拆成四类来看，几乎都是 0，而且每个数都很没把握。` },
    { f: "换一条路：不猜人，只看地图", s: `${tag("data")} 给 215 个人看地图上的几个点，猜那个人住哪儿。只教一句「住处多半离这些点不远」，误差从 67 毫米降到 55，追平了电脑程序。它不说性格，只说往哪儿先找。` },
    { f: "现在还不清楚的", s: `${tag("open")} 把老探员挪走，只比自称画像师的，相关是 0.32，可是区间从 0.10 到 0.54。试过的人太少。有人说画像没用，有人说还没好好试过。2018 年的综述看了 426 篇，发现真去检查有没有用的很少。` },
  ]
  host.innerHTML = `<h2>说中了不稀奇，别人说不中才稀奇</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), per = (v) => pct(v, 0)
  drag(host, "q", (v) => { q = v; redraw() }, per); drag(host, "one", (v) => { one = v; redraw() }, per); drag(host, "p0", (v) => { p0 = v; redraw() }, per)
  exercise($("#ex", host), { q: "一份画像十句，每句随便猜都有六成机会中。碰巧中八句以上，有百分之几的机会？", unit: "%", ok: (v) => Math.abs(v - 16.7) < 0.6, right: "45 × 0.6<sup>8</sup> × 0.4² + 10 × 0.6<sup>9</sup> × 0.4 + 0.6<sup>10</sup> = 0.121 + 0.040 + 0.006 = 16.7%。", wrong: "分三种算：正好中八句、正好中九句、十句全中，再加起来。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>听着准，还没证明有用</h2><div class="verdict">${stamp("none")}<div><p><b>「画像师一看案子，就知道是什么样的人」</b></p><p>${tag("data")} 比一般人只好一点，拆开来看几乎没差。没有一个大家认的「准几成」。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「读着像，就是写得准」</b></p><p>${tag("data")} 换成编出来的人，分数一点没掉。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「用数字看几件事是不是同一个人做的」</b></p><p>${tag("data")} 这是另一条路，中等到不错。能不能帮上真的调查，查过的还少。</p></div></div>${src(["Snook 等 2007，画像研究的汇总。那五个数，我是从同一批作者后来的文章里读到的。", "Alison、Smith 和 Morgan 2003，两组打 5.3 的那一项。我读的是别人的转述，不是原文。", "59 个警察：Kocsis 等人的研究，也是从别的文章里读到的。", "Snook、Taylor 和 Bennell 2004，215 个人猜地图。读了原文。", "Fox 和 Farrington 2018，426 篇的综述。只读到摘要和介绍。", "九成、八成五、一成这几个数，是我编的，为了看清道理。"])}`
}

export default {
  id: "fit",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听到「说得真准」，换个人再听一遍", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); p.wash(block(36, 40, 132, 120), "a"); p.ink(rect(36, 40, 132, 120), "a bold"); [66, 88, 110, 132].forEach((y, i) => p.ink(line(52, y, 150 - (i % 2) * 24, y), "a")); [240, 316, 392].forEach((x, i) => { man(p, x, 204, [92, 112, 80][i], i === 1 ? "b bold" : "bold"); p.ink(poly([x - 12, 60], [x - 3, 70], [x + 14, 46]), "b fat") }); p.ink(arrow([176, 100], [212, 100]), "bold") }, text: "说他「外表开朗，其实心里敏感」，你会觉得真准。先把这句话说给另外三个人听，都点头，这句话就没告诉你什么。", note: "星座、算命、性格测验的结果，都可以这样试一遍。", ask: "画像十句说中了八句，为什么还不能说写得准？", ans: "要先看每句随便猜就有几成中。每句七成的话，碰巧中八句以上就有 38%。别人身上也对得上的话，说中了几乎不加分。" },
}
