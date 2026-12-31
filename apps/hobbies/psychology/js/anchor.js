// 第一个数字会拉走你
import { ASK, pull, seen, both, toward, atLeast } from "./guess.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, calm, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "anchor")
const SHORT = ["黄河", "大熊猫", "京沪高铁", "县和区"], ASKS = ["黄河全长多少公里", "野外有多少只大熊猫", "北京到上海的高铁线多少公里", "全国有多少个县、区和县级市"]
const two = (x) => { const k = 10 ** Math.floor(Math.log10(x)) / 10; return Math.round(x / k) * k }

// ---------- 1 先做 ----------
let now = null // 走开再回来，接着做
const fresh = () => { const high = [1, 1, 0, 0].sort(() => Math.random() - 0.5); return { k: 0, at: 0, high, cmp: [], est: [], turn: 0 } }
function wheel(q) { // 八格，零号格在正上方时停的就是要停的数
  const c = [q.lo, q.hi, two(q.lo * 1.7), two(q.hi * 0.8), two(q.lo * 0.7), two(q.hi * 1.3), two(q.lo * 1.3), two(q.hi * 0.6)], a = (i, r, d = 0) => { const t = ((i * 45 + d - 90) * Math.PI) / 180; return [130 + r * Math.cos(t), 130 + r * Math.sin(t)] }
  return `<svg class="sk wheel" viewBox="0 -14 260 274" aria-hidden="true"><g class="spin">${part("face", (p) => { c.forEach((v, i) => { const s = a(i, 114, -22.5), e = a(i, 114, 22.5); p.wash(`M130 130L${s.map((x) => x.toFixed(1)).join(" ")}A114 114 0 0 1 ${e.map((x) => x.toFixed(1)).join(" ")}Z`, i % 2 ? "b" : "a"); p.ink(line(130, 130, ...s)) }); p.ink(oval(130, 130, 116), "bold") })}${c.map((v, i) => `<text class="m" transform="rotate(${i * 45} 130 130)" x="130" y="46">${v}</text>`).join("")}</g>${part("pin", (p) => { p.wash("M118 -8L142 -8L130 22Z", "b"); p.ink(poly([118, -8], [142, -8], [130, 22], [118, -8]), "b bold"); p.wash(disc(130, 130, 11), "s"); p.ink(oval(130, 130, 12), "bold") })}</svg>`
}
function step1(host, ctx) {
  now ??= fresh()
  const st = now, q = ASK[st.k], stop = st.high[st.k] ? q.hi : q.lo
  host.innerHTML = `<h2>${ASKS[st.k]}？</h2><p class="lead">不用查，也不用懂。先转一下，再猜。</p><div class="spin1">${wheel(q)}<div class="act1" id="act"></div></div><p class="mark">第 ${st.k + 1} 道，一共 4 道</p>`
  const g = $(".spin", host), box = $("#act", host), rest = st.high[st.k] ? -45 : 0
  const set = (deg, slow) => { g.style.transition = slow ? "transform 1.7s cubic-bezier(.15,.7,.2,1)" : "none"; g.style.transform = `rotate(${deg}deg)` }
  const go = (n) => { st.at = n; show(true) }
  function show(focus) {
    if (st.at === 0) { set(20); box.innerHTML = '<button type="button" class="main" id="spin">转一下</button>'; $("#spin", box).onclick = (e) => { if (calm()) { set(rest); go(1) } else { e.target.disabled = true; set(rest - 1080, true); const w = setTimeout(() => go(1), 1800); ctx.end(() => clearTimeout(w)) } } }
    else if (st.at === 1) { if (calm() || !g.style.transform) set(rest); box.innerHTML = `<p class="ask1">转盘停在 ${stop}。真的数，比它大还是小？</p><div class="row mid"><button type="button" data-c="1">比它大</button><button type="button" data-c="-1">比它小</button></div>`; $$("[data-c]", box).forEach((b) => (b.onclick = () => { st.cmp[st.k] = +b.dataset.c; go(2) })) }
    else { if (!g.style.transform) set(rest); box.innerHTML = `<form><label for="est">你猜是多少</label><div class="row mid"><input id="est" inputmode="decimal" autocomplete="off" size="9"><span>${q.unit}</span><button type="submit" class="main">就猜这个</button></div><p class="out" aria-live="polite"></p></form>`; $("form", box).onsubmit = (e) => { e.preventDefault(); const v = parseFloat($("#est", box).value.replace(/[,，\s]/g, "")); if (!(v > 0) || v > 1e9) { $(".out", box).textContent = "写一个大于零的数。"; return } st.est[st.k] = v; st.at = 0; if (st.k < 3) { st.k++; step1(host, ctx); $("#spin", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "anchor", at: new Date().toISOString(), high: st.high, est: st.est, cmp: st.cmp }); now = null; ctx.go(2) } } }
    if (focus) $("button,input", box).focus({ preventScroll: true })
  }
  show()
}

// ---------- 2 你的结果 ----------
function four(w, g) {
  const l = 14, r = w - 14, m = w / 2, gap = 84, H = 4 * gap + 34, lim = Math.log(7), x = (v) => clamp(m + (Math.log(v) / lim) * (r - m), l, r)
  return plot(w, H, L(m, 6, m, H - 30, "soft dash") + ASK.map((q, i) => { const y = 46 + i * gap, stop = g.high[i] ? q.hi : q.lo, to = x(g.est[i] / q.ans), s = x(stop / q.ans), c = toward(g.est[i], q.ans, stop) > 0 ? "b" : "a", d = Math.sign(to - m), far = Math.abs(to - m) > 9; return T(l, y - 22, SHORT[i], "hand", "start") + T(r, y - 22, `真的 ${q.ans}`, "soft", "end") + L(l, y, r, y, "off") + `<circle class="halo" cx="${s.toFixed(1)}" cy="${y}" r="9"/>` + T(s, y + 26, `转盘 ${stop}`, "soft") + (far ? L(m, y, to - d * 3, y, c + " fat") + P([[to - d * 10, y - 8], [to, y], [to - d * 10, y + 8]], c + " bold") : D(m, y, 6, c)) + T(clamp(Math.abs(to - s) < 74 ? to - Math.sign(s - m) * 34 : to, l + 34, r - 34), y - 12, `猜 ${g.est[i]}`, "hand lift " + c) }).join("") + T(m, H - 8, "真的数", "soft") + T(l, H - 8, "猜小了", "soft", "start") + T(r, H - 8, "猜大了", "soft", "end"), ASK.map((q, i) => `${SHORT[i]}：真的 ${q.ans}，转盘 ${g.high[i] ? q.hi : q.lo}，你猜 ${g.est[i]}`).join("；"))
}
const DEMO = { high: [1, 0, 1, 0], est: [9000, 1100, 2100, 1600] }
function step2(host, ctx) {
  const g = runs().at(-1), k = g && ASK.filter((q, i) => toward(g.est[i], q.ans, g.high[i] ? q.hi : q.lo) > 0).length
  host.innerHTML = `<h2>${!g ? "看到的数大，猜的也跟着大" : k === 4 ? "四道全往转盘那边歪" : k === 0 ? "四道都没往转盘那边歪" : `四道里，${k} 道往转盘那边歪`}</h2><div class="wide" id="c"></div>${g ? "" : '<p class="mark low">这四个箭头是示意，不是真人的</p>'}<p class="lead">圆圈是转盘停的数，粗箭头从真的答案指向${g ? "你的" : "猜的"}答案。橙色往转盘那边歪，绿色往另一边。</p><p class="lead">转盘是假的：两道停在大约四倍，两道停在大约四分之一，抽签定的。它和题目一点关系也没有。</p>${g ? `<p class="lead">${tag("math")} 就算转盘拉不动你，光靠碰巧，四道里有三道以上歪过去的机会也有 ${Math.round(atLeast(4, 3, 0.5) * 100)}%。四道题说不准你这个人，几千人才看得出。</p>` : ""}<div class="row mid"><button type="button" class="plain" id="redo">${g ? "再转四次" : "先去转一转"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => four(w, g ?? DEMO))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "anchor"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：人从转盘的数出发往回走，走到觉得差不多就停。第二种：大数让人先想起大的东西">
  ${part("ax", (p) => { p.ink(line(30, 236, 450, 236), "bold"); [100, 380].forEach((x) => p.ink(line(x, 228, x, 244))) })}
  <text class="m" id="t0" x="100" y="268">真的</text><text class="m b" id="t1" x="380" y="268">转盘停的</text>
  ${part("ok", (p) => { p.wash(block(60, 226, 170, 20), "a"); p.ink(line(60, 220, 60, 252) + line(230, 220, 230, 252), "a") })}<text class="m a" id="t2" x="145" y="294">都觉得说得过去</text>
  ${part("me1", (p) => man(p, 0, 0, 84, "b bold"))}
  ${part("trail", (p) => p.ink(arrow([372, 128], [310, 108], [240, 128]), "b bold dash"))}
  ${part("cloud", (p) => { man(p, 70, 284, 92, "b bold"); p.ink(oval(118, 206, 5) + oval(134, 188, 8) + curve([150, 160], [128, 118], [160, 66], [240, 40], [330, 40], [410, 74], [428, 126], [390, 172], [270, 190], [150, 160]), "soft bold") })}
  ${part("small", (p) => { p.ink(curve([176, 146], [188, 138], [200, 148], [212, 140]), "a bold"); p.ink(poly([222, 152], [232, 138], [242, 152]), "a bold") })}
  ${part("bigs", (p) => { p.wash("M262 160L306 92L328 124L360 62L404 160Z", "b"); p.ink(poly([262, 160], [306, 92], [328, 124], [360, 62], [404, 160], [262, 160]), "b fat"); p.ink(curve([172, 92], [196, 78], [220, 94], [246, 78], [270, 92]) + curve([172, 108], [196, 94], [220, 110], [246, 94], [264, 104]), "b bold") })}
  ${part("dim", (p) => { p.ink(rect(70, 80, 150, 90) + rect(262, 80, 150, 90), "bold") })}
  <text class="m" id="u1" x="145" y="112">先比一比</text><text class="m" id="u2" x="145" y="146">再猜</text><text class="m" id="u3" x="337" y="112">数字碰巧</text><text class="m" id="u4" x="337" y="146">摆在旁边</text><text class="m b xl" id="u5" x="145" y="200">拉得动</text><text class="m a xl" id="u6" x="337" y="200">拉不动</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 9.4, 10), B = fade(t, 10.2, 10.8, 17.6), C = fade(t, 18.4, 19), go = clamp((t - 3.4) / 3.6, 0, 1)
  put(q, "ax", 0, 0, A); op("t0", A); op("t1", A); put(q, "ok", 0, 0, A * fade(t, 5)); op("t2", A * fade(t, 5)); put(q, "me1", 380 - 158 * go, 234, A); put(q, "trail", 0, 0, A * fade(t, 6.6))
  put(q, "cloud", 0, 0, B); put(q, "small", 0, 0, B * 0.45); put(q, "bigs", 0, 0, B * fade(t, 12.4)); put(q, "dim", 0, 0, C);["u1", "u2"].forEach((i) => op(i, C)); ["u3", "u4"].forEach((i) => op(i, C * fade(t, 20))); op("u5", C * fade(t, 21.4)); op("u6", C * fade(t, 23.6))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是从那个数走回来，还是被它带了思路？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>第一种说的是「走得不够远」。那么多花点力气、有人催着多想，就该走得更近真的数。</p><p>第二种说的是「先想起了什么」。那么换一个和题目无关的数，想不起相关的东西，就不该被拉。</p><p>${tag("open")} 两种都有实验撑着，可能一起在起作用。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "转盘停在一个很大的数上。" }, { t: 3, cap: "第一种解释：从那个数往回走，走到「说得过去」的边上就停了。" }, { t: 10, cap: "第二种解释：大数让你先想起大的东西，长江、雪山，答案就跟着大了。" }, { t: 18, cap: "两种都要先拿它比一比，那个数才进得了脑子。" }, { t: 23, cap: "要是数字只是碰巧摆在旁边，六千多人里几乎看不出影响。" }] })
}

// ---------- 4 再深一层 ----------
const HI = 1000, LO = 100, OWN = 457
function step4(host, ctx) {
  let k = 0.3, own = OWN
  const X = (w) => { const l = 20, r = w - 20; return (v) => l + (v / 1100) * (r - l) }
  const ratio = (w) => { const x = X(w), b = (y, a, c, s, cls) => L(x(a), y, x(c), y, cls + " fat") + L(x(a), y - 8, x(a), y + 8, cls) + L(x(c), y - 8, x(c), y + 8, cls) + T((x(a) + x(c)) / 2, y - 16, s, "hand " + cls); return plot(w, 230, T(20, 22, "看到的两个数", "soft", "start") + b(62, LO, HI, "差 900", "a") + T(x(LO), 90, "100", "soft") + T(x(HI), 90, "1000", "soft") + T(20, 126, "两拨人中间那个人猜的", "soft", "start") + b(166, 350, 620, "差 270", "b") + T(x(350), 194, "350", "soft") + T(x(620), 194, "620", "soft") + T(w / 2, 222, "270 ÷ 900 = 0.30", "hand xl"), "两个数差 900，猜的差 270，拉力 0.30") }
  const hills = (w) => { const x = X(w), b = 168, hill = (m, c) => { const s = 150 * (1 - k) + 6, pk = Math.min(130, (120 * 105) / s), pts = Array.from({ length: 111 }, (_, i) => [x(i * 10), b - pk * Math.exp(-0.5 * ((i * 10 - m) / s) ** 2)]); return P(pts, c + " bold") + L(x(m), b, x(m), b - pk, c + " dash") }, a = seen(OWN, k, LO), c = seen(OWN, k, HI); return plot(w, 230, L(x(0), b, x(1100), b) + hill(a, "a") + hill(c, "b") + D(x(LO), b, 6, "a") + D(x(HI), b, 6, "b") + T(x(LO), b + 22, "看到 100", "soft") + T(x(HI) - 8, b + 22, "看到 1000", "soft") + T(w / 2, 218, `中间值：${Math.round(a)} 和 ${Math.round(c)}`, "hand xl"), `拉力 ${k.toFixed(2)}，两座山的中间值 ${Math.round(a)} 和 ${Math.round(c)}`) }
  const mix = (w) => { const x = X(w), a = seen(own, 0.3, LO), c = seen(own, 0.3, HI), m = both(own, 0.3, HI, LO), y = 100; return plot(w, 230, L(x(0), y, x(1100), y) + L(x(550), 80, x(550), 150, "soft dash") + T(x(550), 166, "正中间 550", "soft") + D(x(LO), y, 6, "soft") + D(x(HI), y, 6, "soft") + D(x(a), y, 7, "a") + D(x(c), y, 7, "b") + L(x(own), y - 32, x(own), y + 10, "bold") + T(x(own), y - 40, `没人拉你 ${own}`, "hand", own > 700 ? "end" : own < 330 ? "start" : "middle") + P([[x(m), y + 12], [x(m) - 8, y + 28], [x(m) + 8, y + 28], [x(m), y + 12]], "b bold", true) + T(x(m), y + 50, `平均 ${Math.round(m)}`, "hand b") + T(w / 2, 194, `单猜一次：偏 ${Math.round(Math.abs(a - own))} 或 ${Math.round(Math.abs(c - own))}`, "hand") + T(w / 2, 224, `两次平均：偏 ${Math.round(Math.abs(m - own))}`, "hand b xl"), `本来 ${own}，从小的猜 ${Math.round(a)}，从大的猜 ${Math.round(c)}，平均 ${Math.round(m)}`) }
  const size = (w) => rows(w, [{ name: "最早那篇，1995 年", v: 0.93, c: "a", say: "0.93" }, { name: "六千多人重做，四道里最小的", v: 1.17, c: "b", say: "1.17" }, { name: "四道里最大的", v: 2.42, c: "b", say: "2.42" }, { name: "数字只是碰巧在旁边", v: 0.04, c: "a", say: "0.04" }], { min: 0, max: 2.6, ticks: [0, 1, 2], show: (v) => v, axis: "差几个标准差", label: "0.93；1.17；2.42；0.04" })
  const figs = [ratio, hills, mix, size, size]
  const steps = [
    { f: `拉力 = ${frac("两拨人猜的差多少", "两个数差多少")}`, s: `${tag("math")} 一半人看到 1000，中间那个人猜 620；一半人看到 100，中间那个人猜 350。拉力是 270 ÷ 900，0.30。0 是一点没拉，1 是照抄。数字是我举的例子。` },
    { f: "你猜的 = (1 − 拉力) × 自己的 + 拉力 × 那个数", s: `${tag("math")} 把拉力拖大：两座山往两头走，还越来越瘦。瘦，是因为大家都在抄同一个数，自己的那份变少了。这条直线是最简单的假设，真人不一定这么齐。`, side: slide("k", "拉力", 0, 1, 0.05, 0.3, "0.30") },
    { f: "从两头各猜一次再平均，剩下的偏 = 拉力 ×（正中间 − 你的）", s: `${tag("math")} 从 100 猜一次偏小，从 1000 猜一次偏大，一平均，歪掉的大半抵消。抵不干净：两个数的正中间是 550，平均会往 550 靠。拖到 550，就一点也不偏。`, side: slide("own", "没人拉你时，你会猜", 200, 900, 1, OWN) },
    { f: "先比一比，拉得很猛；碰巧看到，几乎不动", s: `${tag("data")} 三十六个地方六千多人，四道猜数题全都重做出来，比最早那篇还强。另一次 6826 人，只让数字碰巧出现在旁边，不拿它来比，差别只有 0.04。` },
    { f: "现在还不清楚的", s: `${tag("open")} 有没有「特别容易被拉走的人」？有人把 96 项研究的数据拼在一起找，还没找到像样的证据。同一个人今天被拉、明天不一定，量不稳的东西，也就说不清跟谁有关。` },
  ]
  host.innerHTML = `<h2>拉力能算成一个数，从 0 到 1</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "k", (v) => { k = v; redraw() }, (v) => v.toFixed(2)); drag(host, "own", (v) => { own = v; redraw() })
  exercise($("#ex", host), { q: "一拨人先看到 150，中间值猜 80；另一拨先看到 30，中间值猜 50。拉力是多少？", ok: (v) => Math.abs(v - 0.25) < 0.005 || Math.abs(v - 25) < 0.01, right: "30 ÷ 120 = 0.25。", wrong: "上面是 80 − 50，下面是 150 − 30。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>先拿它比一比，就真的会被拉走</h2><div class="verdict">${stamp("ok")}<div><p><b>「先听到一个数，再估，就会往那边歪」</b></p><p>${tag("data")} 三十六个地方、六千多人，四道题全重做出来。心理学里少见的稳。</p></div></div><div class="verdict">${stamp("gone")}<div><p><b>「旁边随便有个数字，也会拉走你」</b></p><p>${tag("data")} 6826 人的重做里，差别 0.04，等于没有。得先拿它比过，才拉得动。</p></div></div><p class="lead">会被拉不等于笨。平时别人报的数，常常真有点用，跟着它走一点不亏。麻烦的是，像转盘这种没用的数也拉得动。</p>${src(["Klein 等 2014，三十六个地方的重做，读了正文。四道题的差别是 1.17 到 2.42 个标准差。", "Klein 等 2018，「碰巧看到的数字」一项，6826 人。", "Röseler 等 2022，96 项研究的数据合在一起。", "黄河 5464 公里：《求是》2024 年文章。野外大熊猫近 1900 只：国家林草局 2024 年公布，2026 年的报道还是这个数。北京到上海的高铁线 1318 公里：共产党员网 2020 年。县级行政区 2843 个：民政部 2022 年公报。", "拉力的例子 620 和 350 是我编的。你转的那个转盘是我设好的。"])}`
}

export default {
  id: "anchor",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听别人开口以前，先写下自己的数", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 110, 204, 116, "a bold"); man(p, 382, 204, 116, "bold"); p.wash(block(150, 70, 96, 70), "a"); p.ink(rect(150, 70, 96, 70), "a bold"); p.text(198, 114, "我猜 40", "m a"); p.ink(line(150, 128, 132, 138), "a bold"); p.ink(curve([286, 44], [320, 22], [420, 26], [434, 54], [400, 76], [372, 78]) + curve([286, 44], [288, 70], [340, 78], [352, 96], [372, 78]), "soft bold"); p.text(360, 60, "100 吧？", "m soft") }, text: "买旧书、分工钱、估几天做完，都先在纸上写自己的数，再听别人说。已经听到了也不要紧：再从反方向想一个数，两次平均一下。", note: "「先写下来」是从上面推出来的办法，这几项研究没有直接试过。", ask: "看到 1000 的人中间猜 620，看到 100 的人中间猜 350。拉力是多少，怎么算？", ans: "（620 − 350）÷（1000 − 100）= 0.30。0 是没拉动，1 是照抄。" },
}
