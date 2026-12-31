// 查出来是阳性
import { SICK, truth, heads, again } from "./odds.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "tested"), HALF = heads(1000)
const p0 = (v) => `${v < 0.1 ? +(v * 100).toFixed(1) : Math.round(v * 100)}%`

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let got = null
  host.innerHTML = `<h2>查出来是阳性，真得了的机会有几成？</h2><div class="trio facts"><div><b>1%</b><p>一百人里有一个得「蓝耳朵病」</p></div><div><b>90%</b><p>真得了的人去查，九成查得出来</p></div><div><b>9%</b><p>没得的人去查，也有 9% 会误报</p></div></div><p class="lead">阿青随便去查了一次，结果是阳性。别的什么也不知道。你猜阿青真的得了的机会有多大？</p><div class="gauge"><label for="g">真的得了的机会</label><input id="g" type="range" min="0" max="100" step="1" value="50"><p><span>不可能</span><output>拖一拖</output><span>一定是</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>猜好了</button></div><p class="note">这个病是编的，数字也是编的。这里只学怎么读一个结果，不是看病的建议。</p>`
  const s = $("#g", host), set = () => { got = +s.value; $("output", host).textContent = got + "%"; $("#ok", host).disabled = false }
  s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
  $("#ok", host).onclick = () => { addRun(S, save, { id: "tested", at: new Date().toISOString(), g: got }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
function crowd(w) { // 一千个人，一人一点。先是得了的，再是误报的
  const cols = w < 520 ? 40 : 50, s = (w - 4) / cols, rowsN = 1000 / cols, H = rowsN * s + 4, hit = HALF.found, ill = HALF.ill, wrong = HALF.wrong
  return plot(w, H, Array.from({ length: 1000 }, (_, i) => { const c = i < hit ? "b" : i < ill ? "ring b9" : i < ill + wrong ? "a" : "off"; return `<circle class="pt ${c}" cx="${(2 + ((i % cols) + 0.5) * s).toFixed(1)}" cy="${(2 + (Math.floor(i / cols) + 0.5) * s).toFixed(1)}" r="${(s * (i < ill + wrong ? 0.4 : 0.26)).toFixed(1)}"/>` }).join(""), `一千个人：${hit} 个得了也查出来，${ill - hit} 个得了没查出来，${wrong} 个没得却误报，剩下的没得也没报`)
}
const rule = (w, g) => { const l = 16, r = w - 16, x = (v) => l + (v / 100) * (r - l), y = 62; return plot(w, 116, L(l, y, r, y) + [0, 50, 100].map((v) => L(x(v), y, x(v), y + 6) + T(x(v), y + 24, v + "%", "soft", v === 0 ? "start" : v === 100 ? "end" : "middle")).join("") + D(x(9.17), y, 8, "a") + T(clamp(x(9.17), l + 30, r), 104, "算出来 9%", "hand a") + (g == null ? "" : D(x(g), y, 8, "b") + T(clamp(x(g), l + 26, r - 26), 36, `你 ${g}%`, "hand b")), `算出来 9%${g == null ? "" : `，你猜 ${g}%`}`) }
function step2(host, ctx) {
  const g = runs().at(-1)?.g, d = g == null ? null : g - 9
  host.innerHTML = `<h2>${g == null || Math.abs(d) > 3 ? "算出来只有 9%，九十八个阳性里九个是真的" : "你猜得很近，算出来是 9%"}</h2><div class="wide" id="r"></div><div class="wide" id="c"></div><p class="lead">一千个这样的人去查。<b class="b">橙色 ${HALF.found} 个</b>真得了，也查出来了，空心那个得了却没查出来。<b class="a">绿色 ${HALF.wrong} 个</b>没得，被误报了。拿到阳性的人，就是橙的加绿的。</p>${g == null ? "" : `<p class="lead">${g >= 80 && g <= 95 ? "你的数和「九成查得出来」很近，下一步看看这两个数为什么不是一回事。" : g > 12 ? "猜得比 9% 高的人很多。那九成查得出来，太显眼了。" : g < 6 ? "你猜得比算的还低。底子少你看到了，查得准这件事也要算进去。" : "底子只有一百分之一，你没忘掉它。"}</p>`}<div class="row mid"><button type="button" class="plain" id="redo">${g == null ? "先去猜一猜" : "再猜一次"}</button>${g == null ? "" : '<button type="button" class="plain" id="wipe">清掉我的回答</button>'}</div>`
  chart($("#r", host), ctx, (w) => rule(w, g)); chart($("#c", host), ctx, crowd)
  $("#redo", host).onclick = () => ctx.go(1)
  if (g != null) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "tested"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：把一句话听反了。第二种：两个百分数的底不一样，却直接拿来比">
  ${part("b1", (p) => { p.wash(block(30, 54, 160, 54), "b"); p.ink(rect(30, 54, 160, 54), "b bold"); p.wash(block(290, 54, 160, 54), "a"); p.ink(rect(290, 54, 160, 54), "a bold") })}<text class="m b" id="x1" x="110" y="88">得了病的人</text><text class="m a" id="x2" x="370" y="88">查出阳性的人</text>
  ${part("f1", (p) => p.ink(arrow([196, 70], [240, 56], [284, 70]), "b fat"))}<text class="m b" id="y1" x="240" y="40">九成</text>
  ${part("f2", (p) => p.ink(arrow([284, 98], [240, 114], [196, 98]), "a fat"))}<text class="m a" id="y2" x="240" y="142">也是九成？</text><text class="m" id="y3" x="240" y="210">这两句不是一句话</text><text class="m" id="y4" x="240" y="244">反过来的那句，算出来只有 9%</text>
  ${part("p1", (p) => { p.wash(block(96, 178, 12, 60), "b"); p.ink(rect(96, 178, 12, 60), "b bold") })}${part("p2", (p) => { p.wash(block(200, 60, 230, 178), "a"); p.ink(rect(200, 60, 230, 178), "a bold") })}
  <text class="m b" id="z1" x="102" y="266">得了 10 个</text><text class="m a" id="z2" x="315" y="266">没得 990 个</text><text class="m b" id="z3" x="102" y="164">九成是 9 个</text><text class="m a" id="z4" x="315" y="130">9% 是 89 个</text><text class="m" id="z5" x="240" y="34">九成的小堆，比不过 9% 的大堆</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 11.6, 12.2), B = fade(t, 12.8, 13.4)
  put(q, "b1", 0, 0, A); op("x1", A); op("x2", A); put(q, "f1", 0, 0, A * fade(t, 1.6)); op("y1", A * fade(t, 1.6)); put(q, "f2", 0, 0, A * fade(t, 5)); op("y2", A * fade(t, 5)); op("y3", A * fade(t, 8)); op("y4", A * fade(t, 8.8))
  put(q, "p1", 0, 0, B); put(q, "p2", 0, 0, B); op("z1", B); op("z2", B); op("z3", B * fade(t, 17)); op("z4", B * fade(t, 18.4)); op("z5", B * fade(t, 21.6))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是把话听反了，还是没看见那一大堆人？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>要是把话听反了，答案会贴着 90%，得病的人是多是少都不管。</p><p>要是没看见那一大堆没得病的人，只要把人头摆出来，就该好很多。</p><p>${tag("data")} 摆出人头以后，做对的从 4% 升到 24%。有用，可是还剩四分之三的人没做对，所以不止一个原因。</p>`)}`
  player($("#film", host), ctx, { dur: 26, svg: film(), tick: pose, marks: [{ t: 0, cap: "得了病的人里，九成查出阳性。" }, { t: 4.8, cap: "第一种解释：听成了「查出阳性的人里，九成得了病」。" }, { t: 12.4, cap: "第二种解释：两个百分数，底下的人数差了九十九倍。" }, { t: 16.8, cap: "九成乘一小堆，是 9 个；9% 乘一大堆，是 89 个。" }, { t: 21.4, cap: "写成百分数，这两堆谁大谁小就看不见了。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let base = 1, hit = 90, slip = 9, k = 1
  const tree = (w) => { const m = w / 2, a = w * 0.2, b = w * 0.78, node = (x, y, s, c) => T(x, y, s, "hand " + c); return plot(w, 250, node(m, 24, "1000 个人", "") + L(m - 14, 34, a + 10, 68) + L(m + 14, 34, b - 10, 68) + node(a, 88, "得了 10", "b") + node(b, 88, "没得 990", "a") + L(a, 98, a, 134, "b") + L(b, 98, b, 134, "a") + T(a + 8, 120, "九成", "soft", "start") + T(b + 8, 120, "9%", "soft", "start") + node(a, 156, "阳性 9", "b xl") + node(b, 156, "阳性 89", "a xl") + L(14, 178, w - 14, 178, "soft") + T(m, 212, "9 ÷ (9 + 89)", "hand xl") + T(m, 242, "约 9%", "hand b xl"), "一千个人里，得了的十个查出九个，没得的九百九十个误报八十九个") }
  const mosaic = (w) => { const l = 14, r = w - 14, W = r - l, H = 176, b = 14 + H, P1 = base / 100, x = l + W * P1, h1 = (hit / 100) * H, h2 = (slip / 100) * H, v = truth(P1, hit / 100, slip / 100); return plot(w, 252, `<rect class="bar off" x="${l}" y="14" width="${W}" height="${H}"/><rect class="bar b" x="${l}" y="${(b - h1).toFixed(1)}" width="${Math.max(2, W * P1).toFixed(1)}" height="${h1.toFixed(1)}"/><rect class="bar a" x="${x.toFixed(1)}" y="${(b - h2).toFixed(1)}" width="${(r - x).toFixed(1)}" height="${h2.toFixed(1)}"/>` + L(x, 14, x, b) + T(l, b + 20, "橙：得了，阳性", "b", "start") + T(r, b + 20, "绿：没得，阳性", "a", "end") + T(w / 2, 246, `阳性里真的占 ${p0(v)}`, "hand b xl"), `得病 ${base}%，查得出 ${hit}%，误报 ${slip}%，阳性里真的占 ${p0(v)}`) }
  const twice = (w) => { const l = 44, r = w - 20, b = 186, x = (v) => l + (v / 4) * (r - l), y = (v) => b - v * 164, v = again(k); return plot(w, 244, L(l, y(1), l, b) + L(l, b, r, b) + [0, 0.5, 1].map((u) => T(l - 6, y(u) + 5, u * 100 + "%", "soft", "end")).join("") + P([0, 1, 2, 3, 4].map((u) => [x(u), y(again(u))]), "a bold") + [0, 1, 2, 3, 4].map((u) => D(x(u), y(again(u)), u === k ? 8 : 5, u === k ? "b" : "a") + T(x(u), b + 20, u, "soft")).join("") + T(r, b + 42, "连着几次都是阳性", "soft", "end") + T(clamp(x(k) + (k > 2 ? 0 : 12), l + 8, r - 6), y(v) + (k > 2 ? 34 : -14), p0(v), "hand b xl lift", k > 2 ? "end" : "start"), `连着 ${k} 次阳性，真的得了的机会 ${p0(v)}`) }
  const proof = (w) => rows(w, [{ name: "写成百分数，汇总 2017", v: 0.04, c: "b" }, { name: "写成人头，汇总 2017", v: 0.24, c: "a" }, { name: "自己用百分数算，2018", v: 0.11, c: "b", say: "约 11%" }, { name: "自己用人头算，2018", v: 0.57, c: "a", say: "约 57%" }], { min: 0, max: 0.8, ticks: [0, 0.25, 0.5, 0.75], axis: "做对的人", label: "4%，24%，约 11%，约 57%" })
  const figs = [tree, mosaic, twice, proof, proof]
  const steps = [
    { f: `${frac("9", "9 + 89")} ≈ 9%`, s: `${tag("math")} 先不碰百分数，数人头。一千个人，10 个得了，查出 9 个；990 个没得，误报 89 个。阳性一共 98 个，真的 9 个。` },
    { f: `真的占几成 = ${frac("得病 × 查得出", "得病 × 查得出 + 没得 × 误报")}`, s: `${tag("math")} 把人头换成面积，就是贝叶斯公式。整个方块是所有人，橙的除以橙加绿。把「得病的人」从 1% 拖到 10%，检查一点没变，答案从 9% 跳到 53%。`, side: slide("b", "得病的人", 0.5, 50, 0.5, 1, "1%") + slide("h", "查得出", 10, 100, 1, 90, "90%") + slide("s", "误报", 0, 50, 1, 9, "9%") },
    { f: "新的比 = 老的比 × (查得出 ÷ 误报)", s: `${tag("math")} 换一种写法更好记：得和没得的比，先是 1 : 99。来一次阳性，乘 90 ÷ 9 = 10，变成 10 : 99。再来一次，又乘 10，变成 100 : 99，约 50%。这里假设两次误报互不相干；同一个原因让人每次都误报的话，再查也没用。`, side: slide("k", "连着几次阳性", 0, 4, 1, 1) },
    { f: "换成数人头，做对的人多好几倍", s: `${tag("data")} 2017 年的汇总：写成百分数，4% 做对；写成人头，24%。2018 年 180 个学生：题目给的明明是人头，约一半人又换回百分数去算。看他们用什么算：用人头算的，五到六成对；用百分数算的，一成上下。` },
    { f: "现在还不清楚的", s: `${tag("open")} 是「人头」这种数好用，还是题目写得更清楚？2024 年七个实验四千九百多人：话换个说法，做对的能从 1.5% 升到 27.6%；而且只有话写清楚了，人头才比百分数好。可是最好的写法，也还有七成人没做对。` },
  ]
  host.innerHTML = `<h2>先数人头，再变成式子</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), pc = (v) => v + "%"
  drag(host, "b", (v) => { base = v; redraw() }, pc); drag(host, "h", (v) => { hit = v; redraw() }, pc); drag(host, "s", (v) => { slip = v; redraw() }, pc); drag(host, "k", (v) => { k = v; redraw() })
  exercise($("#ex", host), { q: "要是一千个人里有 100 个得了，别的不变：九成查得出，9% 误报。阳性里真得了的占百分之几？", unit: "%", ok: (v) => Math.abs(v - 52.6) < 0.8 || Math.abs(v - 0.526) < 0.008, right: "90 ÷ (90 + 81) = 52.6%。检查没变准，是底子变了。", wrong: "得了的查出 90 个。没得的有 900 个，9% 是几个？" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>数人头真的有用，可还没到人人会算</h2><div class="verdict">${stamp("ok")}<div><p><b>「写成人头，做对的人多」</b></p><p>${tag("data")} 好多实验放在一起，4% 对 24%，方向很稳。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「写成人头，大家就都会了」</b></p><p>${tag("data")} 四个人里还有三个没做对。话写得清不清楚，差别一样大。</p></div></div><p class="lead">真的拿到检查单，情形和这道题不一样：有症状才去查的人，底子就不是一百分之一。该怎么办，问给你看病的医生。</p>${src(["McDowell 和 Jacobs 2017 的汇总，原文没读到，4% 和 24% 来自 Weber 等 2018 的转述。", "Weber、Binder 和 Krauss 2018，180 个学生 360 次作答，读了正文的大部分。图里的 11% 和 57% 是我取的中间：原文是约 9% 到 13%、约 53% 到 61%。", "Sirota、Navarrete 和 Juanchich 2024，七个实验 4909 人，读了大部分。", "蓝耳朵病、1%、90%、9% 都是编的，后面的数是我算的。"])}`
}

export default {
  id: "tested",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "先问：一千个这样的人里，有几个？", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 96, 204, 116, "a bold"); for (let i = 0; i < 50; i++) { const x = 180 + (i % 10) * 27, y = 62 + Math.floor(i / 10) * 27, c = i === 23 ? "b" : [4, 11, 30, 37].includes(i) ? "a" : ""; c && p.wash(disc(x, y, 9), c); p.ink(oval(x, y, 9), c ? c + " bold" : "soft") } }, text: "听到「准确率九成」「一查就中」，先把百分数放下，想一千个人：几个真的有，查出几个；几个没有，误报几个。两堆摆在一起再看。", note: "这个办法是读数字用的，不是看病的建议。", ask: "一百个人里一个得病，九成查得出，9% 误报。阳性的人里真得了的约占几成？用一千个人数一遍。", ans: "10 个得了，查出 9 个；990 个没得，误报约 89 个。9 ÷ 98，约 9%。" },
}
