// 四个字母的测试
import { FOUR, sameSide, allSame, stay, pairs } from "./trait.js"
import { z, pdf } from "./kernel.js"
import { draw, part, line, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, slide, drag, src, rows, addRun, clamp, pct, ease } from "./ui.js"
import { S, save } from "./store.js"

// 八个生活里的选择，自己写的，两个一组
const Q = [
  ["周末空出来一天，更想", "约几个人出门", "自己待着"],
  ["装一个新柜子", "照说明书一步步来", "看一眼成品图，自己琢磨"],
  ["朋友拿新点子来问你", "先说哪里行不通", "先说哪里好"],
  ["出门玩三天", "每天排好", "到了再说"],
  ["开学第一天，旁边坐着生人", "先开口", "等对方先说"],
  ["听朋友讲一趟旅行，更想听", "吃了什么、花了多少", "这趟让人想通了什么"],
  ["小组里两个人吵起来", "先弄清谁说得对", "先让两个人都消消气"],
  ["两周后要交的作业", "早早动手，一点点做", "最后几天一口气做完"],
]
const TEN = ["就是左边", "偏左边", "正中间", "偏右边", "就是右边"]
const runs = () => S().runs.filter((r) => r.id === "letters")
let now = null

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= { i: 0, two: [], five: [] }
  const show = (focus) => {
    const second = now.i >= 8, [q, a, b] = Q[now.i % 8]
    host.innerHTML = `<h2>${second ? "同样的事，这回可以站在中间" : "两个里面，只能选一个"}</h2><div class="thin" role="img" aria-label="第 ${now.i + 1} 个，一共 16 个"><u style="width:${(now.i / 16) * 100}%"></u></div><p class="ask1" id="line" tabindex="-1">${q}</p>${second ? `<div class="sway"><b>${a}</b><b>${b}</b></div><div class="fives" role="group" aria-label="更靠近哪边">${TEN.map((s, k) => `<button type="button" data-v="${k + 1}"><i style="--z:${10 + Math.abs(k - 2) * 7}px"></i>${s}</button>`).join("")}</div>` : `<div class="either"><button type="button" data-v="0">${a}</button><button type="button" data-v="1">${b}</button></div>`}<p class="note">${second ? "刚才逼你选了一边。现在照实说，你离哪边近。" : "难选也选一个。没有哪边更好。"}</p>`
    $$("[data-v]", host).forEach((e) => (e.onclick = () => {
      ;(second ? now.five : now.two)[now.i % 8] = +e.dataset.v
      if (++now.i < 16) return show(true)
      addRun(S, save, { id: "letters", at: new Date().toISOString(), two: now.two, five: now.five }); now = null; ctx.go(2)
    }))
    if (focus) $("#line", host).focus({ preventScroll: true })
  }
  show()
}

// ---------- 2 你的结果 ----------
const board = (w, g, mode) => { const gap = 40, H = 8 * gap + 8, c = w / 2, r = Math.min(150, w / 2 - 20); return plot(w, H, L(c, 4, c, H - 4, "soft dash") + Q.map((_, i) => { const y = 24 + i * gap, v = g.five[i]; return mode ? L(c - r, y, c + r, y, "off") + [1, 2, 3, 4, 5].map((u) => L(c + ((u - 3) / 2) * r, y - 4, c + ((u - 3) / 2) * r, y + 4, "soft")).join("") + D(c + ((v - 3) / 2) * r, y, 8, v === 3 ? "b" : "a") : `<rect class="bar a" x="${(g.two[i] ? c + 3 : c - r).toFixed(1)}" y="${y - 11}" width="${(r - 3).toFixed(1)}" height="22"/>` }).join(""), mode ? `八件事的位置：${g.five.join("、")}` : `八件事选的边：${g.two.map((v) => (v ? "右" : "左")).join("、")}`) }
function step2(host, ctx) {
  const g = runs().at(-1)
  if (!g) { host.innerHTML = `<h2>同一个人，画成两张图</h2><p class="lead">先去把八件事选两遍，这里会把两张图摆在一起。</p><div class="row mid"><button type="button" class="main" id="redo">先去选</button></div>`; $("#redo", host).onclick = () => ctx.go(1); return }
  const mid = g.five.filter((v) => v === 3).length, near = g.five.filter((v) => v === 2 || v === 4).length, flip = g.five.filter((v, i) => (v < 3 && g.two[i]) || (v > 3 && !g.two[i])).length
  host.innerHTML = `<h2>${mid ? `八件事里，有 ${mid} 件你其实站在正中间` : near ? `没有一件在正中间，可是有 ${near} 件只偏一点点` : "八件事，你都站得很靠边"}</h2><div class="pairs"><div><b>逼你选一边</b><div class="wide" id="c0"></div></div><div><b>让你照实说</b><div class="wide" id="c1"></div></div></div><p class="lead">逼你选的那张，每件事都是满满一条，看着很肯定。照实说的那张才看得出，哪几件你本来就两可。${flip ? `还有 ${flip} 件，两次站了不同的边。` : ""}</p>${fold("八件事是哪八件", `<ol class="eight">${Q.map(([q, a, b], i) => `<li><b>${q}</b><span>${g.two[i] ? b : a}</span><i>${TEN[g.five[i] - 1]}</i></li>`).join("")}</ol>`)}<p class="note">八件事是我写的，只用来看「切成两半」会丢掉什么。这里不给你四个字母，也不说你是哪一种人。</p><div class="row mid"><button type="button" class="plain" id="redo">再选一次</button><button type="button" id="wipe">清掉我的回答</button></div>`
  chart($("#c0", host), ctx, (w) => board(w, g, 0)); chart($("#c1", host), ctx, (w) => board(w, g, 1))
  $("#redo", host).onclick = () => ctx.go(1)
  $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((r) => r.id !== "letters"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const N = 96
const heap = (f) => { const bin = {}; return Array.from({ length: N }, (_, i) => { const k = clamp(Math.floor(f((i + 0.5) / N) / 0.27), -12, 11); bin[k] = (bin[k] ?? 0) + 1; return [240 + (k + 0.5) * 17.500, 236 - bin[k] * 13] }) }
const TWO = heap((u) => (u < 0.5 ? -1.62 + 0.46 * z(2 * u) : 1.62 + 0.46 * z(2 * u - 1))), ONE = heap((u) => 0.98 * z(u))
const near2 = [-1, 1].map((d) => ONE.findLastIndex((p, i) => (d < 0 ? p[0] > 230 && p[0] < 240 && ONE[i][1] === 236 - 65 : p[0] > 240 && p[0] < 250 && ONE[i][1] === 236 - 65)))
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="九十多个小点，每点一个人，先堆成两座山，再堆成一座山">
  ${part("ax", (p) => p.ink(line(20, 242, 460, 242), "bold"))}${ONE.map((_, i) => `<circle class="pt a" id="p${i}" r="5.6"/>`).join("")}
  ${part("cut", (p) => p.ink(line(0, 40, 0, 262), "b bold dash"))}${part("r0", (p) => p.ink(oval(0, 0, 11), "b bold"))}${part("r1", (p) => p.ink(oval(0, 0, 11), "b bold"))}
  <text class="m" x="60" y="276">自己待着</text><text class="m" x="420" y="276">约人出门</text><text class="m a" id="q1" x="240" y="34">两类人</text><text class="m a" id="q2" x="240" y="34">多一点，少一点</text><text class="m b" id="q3" x="150" y="80">一个字母</text><text class="m b" id="q4" x="330" y="80">另一个字母</text></svg>`
}
export function pose(t, q) {
  const k = ease((t - 10.6) / 2), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  ONE.forEach((o, i) => { const s = ease((t - 0.4 - (i % 24) * 0.09) / 0.7), x = TWO[i][0] + (o[0] - TWO[i][0]) * k, y = TWO[i][1] + (o[1] - TWO[i][1]) * k, e = q("#p" + i); e.setAttribute("cx", x.toFixed(1)); e.setAttribute("cy", (y - 180 * (1 - s)).toFixed(1)); e.setAttribute("opacity", s.toFixed(3)) })
  const c = fade(t, 24.6)
  op("q1", fade(t, 3.6, 4.2, 10)); op("q2", fade(t, 11.4, 12, 23.6)); op("q3", c); op("q4", c)
  const cut = q("#cut"); cut.setAttribute("transform", `translate(240 ${(-40 * (1 - c)).toFixed(1)})`); op("cut", c)
  near2.forEach((i, j) => { const e = q("#r" + j); e.setAttribute("transform", `translate(${ONE[i][0].toFixed(1)} ${ONE[i][1].toFixed(1)})`); op("r" + j, fade(t, 27)) })
  op("ax", 1)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>人真的分成两种，还是我们切了一刀？</h2><div id="film"></div>${fold("那这套测试量的是空的吗", `<p>不是。1989 年有人让 468 个人同时答两套题，四把字母尺子，和五个维度里的四个对得上。</p><p>它量到了一点真东西，错在最后一步：把长长的一条线，剪成了两截。</p>`)}`
  player($("#film", host), ctx, { dur: 33, svg: film(), tick: pose, marks: [{ t: 0, cap: "一个点是一个人。越靠右，越爱约人出门。" }, { t: 3.4, cap: "第一种解释：真有两种人。那点会堆成两座山，中间空着。" }, { t: 10.4, cap: "第二种解释：只有多一点、少一点。那点会堆成一座山，中间人最多。" }, { t: 17, cap: "怎么分？量很多人，看中间空不空。" }, { t: 20.4, cap: "量出来：中间不空。1958 年查了一大批大学生，四把尺子都没找到两座山的证据。" }, { t: 24.4, cap: "可是字母要一刀切。切在中间，正好切在人最多的地方。" }, { t: 28, cap: "这两个人几乎一样，却拿到了不同的字母。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let r = 0.76, at = 0.3
  const hill = (w) => { const H = 210, l = 14, rr = w - 14, b = 170, x = (z) => l + ((z + 3.2) / 6.4) * (rr - l), y = (z) => b - pdf(z) * 350, xs = Array.from({ length: 81 }, (_, i) => -3.2 + i * 0.08), I = xs.filter((v) => Math.abs(v) <= 0.5001); return plot(w, H, `<path class="area b" d="M${x(-0.5)} ${b}${[-0.5, ...I, 0.5].map((v) => `L${x(v).toFixed(1)} ${y(v).toFixed(1)}`).join("")}L${x(0.5)} ${b}Z"/>` + P(xs.map((v) => [x(v), y(v)]), "bold") + L(l, b, rr, b) + L(x(0), 14, x(0), b + 10, "b bold dash") + T(x(0), 200, "离刀口不到半个标准差的，占 38%", "hand b"), "一座山从中间切开，刀口两边人最多") }
  const pts = pairs(260, 1, 4), extra = pairs(260, 0, 9)
  const cloud = (shade) => (w) => { const H = Math.min(300, w), c = w / 2, m = H / 2, k = H / 6.8, s = Math.sqrt(1 - r * r); let same = 0; const dots = pts.map(([a], i) => { const b = r * a + s * extra[i][1], ok = a * b > 0; same += ok; return D(c + a * k, m - b * k, 3, ok ? "a half" : "b") }).join(""); return plot(w, H, (shade ? `<rect class="wash" x="${c}" y="0" width="${m}" height="${m}"/><rect class="wash" x="${c - m}" y="${m}" width="${m}" height="${m}"/>` : "") + L(c - m, m, c + m, m) + L(c, 2, c, H - 2) + dots + T(c + m, m - 8, "第一次", "soft", "end") + T(c + 8, 16, "第二次", "soft", "start") + T(c - m + 6, 20, `还在同一边 ${pct(sameSide(r), 0)}`, "hand a", "start"), `相关 ${r.toFixed(2)}，还在同一边 ${pct(sameSide(r), 0)}`) }
  const round = (w) => { const H = Math.min(280, w), c = w / 2, m = H / 2, R = H * 0.4, al = Math.asin(r), arc = (a, b) => { const p = Array.from({ length: 41 }, (_, i) => { const t = a + ((b - a) * i) / 40; return [c + R * Math.cos(t), m - R * Math.sin(t)] }); return `<path class="area a2" d="M${c} ${m}${p.map((q) => `L${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("")}Z"/>` }, el = Array.from({ length: 61 }, (_, i) => { const t = (i / 60) * 2 * Math.PI; return [c + R * Math.cos(t), m - R * Math.sin(t)] }); return plot(w, H, arc(-al, Math.PI / 2) + arc(Math.PI - al, 1.5 * Math.PI) + P(el, "bold") + L(c, m - R - 8, c, m + R + 8, "soft") + L(c - (R + 8) * Math.cos(al), m - (R + 8) * Math.sin(al), c + (R + 8) * Math.cos(al), m + (R + 8) * Math.sin(al), "b bold") + T(c + R * 0.42, m - R * 0.32, "都在右", "hand a") + T(c - R * 0.42, m + R * 0.42, "都在左", "hand a") + T(c + R * 0.62, m + R * 0.24, "多出来", "hand b"), `青色占整个圆的 ${pct(sameSide(r), 0)}`) }
  const edge = (w) => { const H = 240, l = 44, rr = w - 14, b = 192, x = (v) => l + (v / 2.5) * (rr - l), y = (v) => b - ((v - 0.4) / 0.6) * (b - 14), v = stay(at, 0.764); return plot(w, H, L(l, 8, l, b) + L(l, b, rr, b) + [0.5, 0.75, 1].map((u) => T(l - 6, y(u) + 5, pct(u, 0), "soft", "end")).join("") + [0, 1, 2].map((u) => T(x(u), b + 22, u, "soft")).join("") + P(Array.from({ length: 51 }, (_, i) => [x(i / 20), y(stay(i / 20, 0.764))]), "a bold") + D(x(at), y(v), 8, "b") + T(Math.min(w - 74, x(at) + 14), y(v) + 26, pct(v, 0), "hand b xl", "start") + T(rr, 234, "第一次离刀口几个标准差", "soft", "end"), `离刀口 ${at.toFixed(1)}，下次还在同一边 ${pct(v, 0)}`) }
  const four = (w) => rows(w, [...FOUR.map((v, i) => ({ name: ["第一把", "第二把", "第三把", "第四把"][i] + `，两次相关 ${v.toFixed(2)}`, v: sameSide(v), c: "a" })), { name: "四个字母全没变", v: allSame(FOUR), c: "b" }], { gap: 48, axis: "下次还一样的机会", label: "四把尺子 78%、77%、71%、78%，四个全没变 33%" })
  const figs = [hill, cloud(true), round, four, edge, four]
  const steps = [
    { f: "一刀切在平均数上", s: `${tag("math")} 把山从中间切开，左边一个字母，右边一个字母。离刀口不到半个标准差的人，占了三成八。他们下次很容易换边。` },
    { f: "隔一阵再量，画成一团点", s: `${tag("math")} 横着是第一次，竖着是第二次，一个点一个人。青点两次在同一边，橙点换了边。相关越高，团越细，换边的越少。`, side: slide("r", "两次相关", 0, 0.95, 0.01, 0.76, "0.76") },
    { f: `P = ${frac("1", "2")} + ${frac("arcsin r", "π")}`, s: `${tag("math")} 第二次 = r × 第一次 + √(1 − r²) × 别的。两样互不相干，朝哪个角度都一样可能，画成一个圆。两次都在右边，是从正上方转到橙线那一段：90 度，再多 arcsin r。左边也一样，合起来就是这条式子。` },
    { f: "0.78 × 0.77 × 0.71 × 0.78 = 0.33", s: `${tag("math")} 四把尺子的 r，来自三项隔期再测合起来的 314 人，隔了七周到两年。假设都从中间切、四把互不相干，四个字母全没变的只有三分之一。就算每把都稳到 0.90，也只有 54%。` },
    { f: `P = Φ( ${frac("r · z", '√(1 − r²)')} )`, s: `${tag("math")} 换不换边，看你离刀口多远。站在刀口上，就是抛硬币。离开一个标准差，八成八还在原来那边。所以「我每次测都不一样」和「我每次都一样」，两种人都有。`, side: slide("z", "离刀口多远", 0, 2.5, 0.1, 0.3, "0.3") },
    { f: "那它到底有没有用", s: `${tag("open")} 上面那篇合起来的研究，作者的结论比较宽，说四把尺子的分数大体上站得住。批评的人不争分数，争的是把分数换成类型。33% 是算出来的，没有哪篇直接数过这三项研究里有几成人四个字母全没变。` },
  ]
  host.innerHTML = `<h2>尺子够稳，一切成两半就不稳了</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "r", (v) => { r = v; redraw() }, (v) => v.toFixed(2)); drag(host, "z", (v) => { at = v; redraw() }, (v) => v.toFixed(1))
  exercise($("#ex", host), { q: "两次相关只有 0.5，从中间切。下次还在同一边的机会是百分之几？（arcsin 0.5 = π/6）", unit: "%", ok: (v) => Math.abs(v - 66.7) < 0.8, right: "1/2 + 1/6 = 2/3，约 67%。比抛硬币只多了一点。", wrong: "π/6 除以 π 是 1/6，再加上一半。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>分数还算稳，「类型」站不住</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 上面是四把尺子隔七周到两年再量，两次的相关。横线是九成五的范围。</p><p>${tag("data")} 468 人的一项、一大批大学生的一项、比三套题的一项，都没找到「两种人」。它们更像一条连着的线。</p></div></div><p class="lead">拿来开个话头，聊聊各自的习惯，挺好。拿来挑人、分组、看合不合适，就不行：照刚才那笔账，过一阵再测，约三分之二的人至少换一个字母。</p>${src(["McCrae 和 Costa 1989，468 人，只读了摘要。", "Randall 等 2017，三项隔期再测合起来 314 人，读了全文。", "Lord 1958，四把尺子有没有两座山，只读了摘要。", "Arnau 等，比了三套题，都像连着的线，只读了摘要。", "「三分之二会换」是算出来的，假设从中间切、四把互不相干。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [["约人还是独处", 0.764, 0.68, 0.828], ["看细节还是看大意", 0.753, 0.668, 0.819], ["讲道理还是顾感受", 0.612, 0.456, 0.732], ["先排好还是到时再说", 0.775, 0.675, 0.847]].map(([name, v, lo, hi]) => ({ name, v, lo, hi, c: "a", say: v.toFixed(2) })), { gap: 56, show: (v) => v.toFixed(2), axis: "两次的相关", label: "四把尺子的再测相关：0.76、0.75、0.61、0.78" }))
}

export default {
  id: "letters",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "不说「我是某型」，说「我偏外向一点」", art: (p) => { p.wash("M60 190Q150 186 190 110Q240 20 290 110Q330 186 420 190Z", "a"); p.ink(curve([60, 190], [140, 178], [190, 112], [240, 62], [290, 112], [340, 178], [420, 190]), "a bold"); p.ink(line(40, 192, 440, 192), "bold"); p.ink(line(240, 40, 240, 206), "soft dash"); man(p, 268, 190, 62, "b bold"); p.ink(arrow([332, 60], [300, 84], [280, 112]), "b bold") }, text: "别人问你是哪一型，可以这样答：我在这条线上偏右一点，见熟人时更靠右。说位置，不说种类，别人也更容易听懂你。", note: "这是从「一座山、一刀切」推出来的说法。", ask: "四个字母的测试，分数隔一阵再量还算像，为什么类型常常变？", ans: "人大多挤在中间，刀也切在中间。分数只晃一点，就能晃过刀口。四个字母都要不变，机会要乘四次，就只剩三分之一左右。" },
}
