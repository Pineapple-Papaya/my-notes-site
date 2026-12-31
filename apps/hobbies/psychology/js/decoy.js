// 多摆一个没人要的
import { menu, luce } from "./lay.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "decoy")
const cup = (p, x, y, h, c) => { const w = h * 0.62; p.wash(`M${x - w / 2} ${y - h}L${x + w / 2} ${y - h}L${x + w * 0.36} ${y}L${x - w * 0.36} ${y}Z`, c); p.ink(poly([x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.36, y], [x - w * 0.36, y], [x - w / 2, y - h]) + line(x - w * 0.62, y - h, x + w * 0.62, y - h) + line(x + 2, y - h, x + 10, y - h - h * 0.3), c + " bold") }
const pic = (h, c) => draw(110, 120, (p) => cup(p, 55, 112, h, c), { s: h })
const TEA = [["小杯", "400 毫升", "10 点", 52, "a"], ["大杯", "700 毫升", "16 点", 84, "b"], ["中杯", "550 毫升", "17 点", 66, "s"]]
const SHOW2 = [0, 1], SHOW3 = [0, 2, 1]
const MID = [["换一件。借台灯，借哪盏？", [["暖光的", "亮一点", "底座大"], ["白光的", "暗一点", "能夹在床头"]]], ["再换一件。周末练什么？", [["游泳", "一次一小时", "要带衣服"], ["跳绳", "一次二十分钟", "楼下就行"]]]]

// ---------- 1 先做 ----------
let a = null
function step1(host, ctx) {
  a ??= []
  const k = a.length, tea = k === 0 || k === 3, show = k === 0 ? SHOW2 : SHOW3
  host.innerHTML = tea
    ? `<h2 tabindex="-1">${k ? "又到奶茶店，这回有三种杯，要哪杯？" : "奶茶只有两种杯，要哪杯？"}</h2><div class="cups c${show.length}">${show.map((i) => { const [n, ml, pt, h, c] = TEA[i]; return `<button type="button" data-i="${i}">${pic(h, c)}<b>${n}</b><span>${ml}</span><span>${pt}</span></button>` }).join("")}</div><p class="mark">第 ${k + 1} 道，一共 4 道</p><p class="note">味道都一样。点数是假的。</p>`
    : `<h2 tabindex="-1">${MID[k - 1][0]}</h2><div class="lots plans">${MID[k - 1][1].map((s, i) => `<button type="button" data-i="${i}"><b>${s[0]}</b><span>${s[1]}</span><span>${s[2]}</span></button>`).join("")}</div><p class="mark">第 ${k + 1} 道，一共 4 道</p><p class="note">没有对错，想要哪个点哪个。</p>`
  $$("[data-i]", host).forEach((b) => (b.onclick = () => { a.push(+b.dataset.i); if (a.length < 4) { step1(host, ctx); $("h2", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "decoy", at: new Date().toISOString(), a }); a = null; ctx.go(2) } }))
}

// ---------- 2 你的结果 ----------
function plane(w) { // 横着是点数，竖着是多少
  const l = 52, r = w - 20, b = 204, x = (v) => l + ((v - 8) / 11) * (r - l), y = (v) => b - ((v - 300) / 480) * (b - 16)
  return plot(w, 252, `<rect class="bar bw9" x="${x(16).toFixed(1)}" y="${y(700).toFixed(1)}" width="${(r - x(16)).toFixed(1)}" height="${(b - y(700)).toFixed(1)}"/>` + L(l, 10, l, b) + L(l, b, r, b) + [400, 550, 700].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + [10, 16].map((v) => T(x(v), b + 20, v, "soft")).join("") + T(r, b + 42, "几点", "soft", "end") + T(4, 252 - 6, "竖着：多少毫升", "soft", "start") + TEA.map(([n, ml, pt, h, c]) => { const X = x(parseInt(pt)), Y = y(parseInt(ml)); return D(X, Y, 8, c === "s" ? "" : c) + T(X + (c === "a" ? 14 : -14), Y + 6, n, "hand " + (c === "s" ? "" : c), c === "a" ? "start" : "end") }).join(""), "小杯 400 毫升 10 点；大杯 700 毫升 16 点；中杯 550 毫升 17 点，又少又贵，落在大杯的影子里")
}
function step2(host, ctx) {
  const g = runs().at(-1)?.a, p = g && g[0], q = g && g[3], nm = (i) => TEA[i][0]
  host.innerHTML = `<h2>${!g ? "中杯比大杯少，还比大杯贵" : q === 2 ? "你挑了中杯，那个本来是陪衬" : p === q ? `两次你都要${nm(p)}` : `多了一个中杯，你从${nm(p)}换成了${nm(q)}`}</h2><div class="wide" id="c"></div><p class="lead">中杯落在大杯的影子里：大杯又多又便宜，中杯哪样都比不过它。照理它摆不摆，都不该影响你在小杯和大杯里挑哪个。</p><p class="lead">${!g ? "" : q === 2 ? "挑它不算错，也许你就想要那个量。只是店家摆它的时候，没指望有人买。" : p === q ? "一个人的两次，看不出陪衬有没有用。要两大群人，一群看两种，一群看三种，才比得出来。" : "一个人换了主意，可能是陪衬，也可能就是换换口味。要两大群人才比得出来。"}</p><div class="wide" id="d"></div><p class="lead">${tag("data")} 2014 年有人比过两种摆法。同一种抽奖，写成数字，加了陪衬以后，挑被陪衬那个的从 14% 升到 28%。画成转盘给人看，24% 对 26%，几乎没动。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再挑一次" : "先去挑一挑"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, plane)
  chart($("#d", host), ctx, (w) => rows(w, [{ name: "写成数字，没有陪衬", v: 0.14, c: "a" }, { name: "写成数字，加了陪衬", v: 0.28, c: "b" }, { name: "画成转盘，没有陪衬", v: 0.24, c: "a" }, { name: "画成转盘，加了陪衬", v: 0.26, c: "b" }], { min: 0, max: 0.5, ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], axis: "挑它的人", label: "14% 到 28%；24% 到 26%" }))
  $("#redo", host).onclick = () => { a = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((z) => z.id !== "decoy"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：陪衬给了一个好说的理由。第二种：陪衬把价钱的尺子拉长了。最后换成看得见的杯子">
  ${part("cs", (p) => { cup(p, 90, 220, 70, "a"); cup(p, 230, 220, 88, "s"); cup(p, 370, 220, 116, "b"); p.ink(line(30, 222, 450, 222), "soft") })}
  <text class="m a" id="n1" x="90" y="250">10 点</text><text class="m" id="n2" x="230" y="250">17 点</text><text class="m b" id="n3" x="370" y="250">16 点</text>
  ${part("ar", (p) => p.ink(arrow([262, 92], [320, 78]), "b bold"))}<text class="m b" id="a1" x="240" y="46">「起码它比中杯划算」</text><text class="m" id="a2" x="200" y="286">有了一句能说出口的理由</text>
  ${part("ru", (p) => { p.ink(line(60, 130, 420, 130), "bold"); [[90, "a"], [330, "b"]].forEach(([x, c]) => p.ink(oval(x, 130, 9), c + " bold")) })}${part("r2", (p) => { p.ink(oval(396, 130, 9), "bold") })}<text class="m a" id="b1" x="90" y="106">10</text><text class="m b" id="b2" x="330" y="106">16</text><text class="m" id="b3" x="396" y="106">17</text><text class="m" id="b4" x="240" y="56">最贵的不是它了</text><text class="m" id="b5" x="240" y="196">16 点看着就没那么贵</text>
  ${part("ey", (p) => { man(p, 80, 250, 104, "a bold"); cup(p, 220, 236, 74, "a"); cup(p, 310, 236, 92, "s"); cup(p, 408, 236, 118, "b"); p.ink(line(150, 238, 450, 238), "soft") })}<text class="m" id="c1" x="290" y="66">把数字拿走，只看杯子</text><text class="m" id="c2" x="290" y="272">不再一项一项比</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 10, 10.6), B = fade(t, 11.2, 11.8, 18), C = fade(t, 19, 19.6)
  put(q, "cs", 0, 0, A);["n1", "n2", "n3"].forEach((i) => op(i, A)); put(q, "ar", 0, 0, A * fade(t, 4.6)); op("a1", A * fade(t, 4.6)); op("a2", A * fade(t, 7)); put(q, "ru", 0, 0, B); op("b1", B); op("b2", B); put(q, "r2", 0, 0, B * fade(t, 13)); op("b3", B * fade(t, 13)); op("b4", B * fade(t, 13.6)); op("b5", B * fade(t, 15.4)); put(q, "ey", 0, 0, C); op("c1", C); op("c2", C * fade(t, 22.6))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是多了一句理由，还是把尺子拉长了？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>让人把理由说给别人听。要是因为多了一句理由，说得越多，陪衬就该越管用。</p><p>另摆一个很贵、可是并不比谁差的杯子。尺子一样拉长了，却没有「起码比它划算」这句话。人要是还换，就是尺子的缘故。</p><p>${tag("open")} 这是照两种解释推出来的办法，那几篇论文没有专门把它们分开。他们看出来的是另一件事：换成看图、尝味道，两种都没了。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "中杯夹在里头：比大杯少，还比大杯贵。" }, { t: 4.6, cap: "第一种解释：大杯赢过了中杯，挑它就有话可说。" }, { t: 11, cap: "第二种解释：来了个更贵的，价钱的尺子变长了。" }, { t: 15.2, cap: "16 点从最贵变成中间，看着顺眼了。" }, { t: 18.8, cap: "可这两种都要一项一项去比。" }, { t: 22.4, cap: "换成看得见、尝得到的，人整个地挑，陪衬就不灵了。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let big = 0.4, mid = 0, how = 0
  const share = () => { // 两种算法下，加中杯前后
    if (how) { const w = [1 - big, big, mid], b = luce(w); return [[1 - big, big, 0], b] }
    const m = Math.min(mid, 0.4), P0 = [[[0, 1, 2], (1 - big) * (1 - m)], [[1, 0, 2], big * (1 - m)], [[2, 1, 0], m * big], [[2, 0, 1], m * (1 - big)]], x = menu(P0, [0, 1]), y = menu(P0, [0, 1, 2]); return [[x[0], x[1], 0], [y[0], y[1], y[2]]]
  }
  const pct = (v) => `${Math.round(v * 100)}%`
  const law = (w) => { const [x, y] = share(), l = 14, r = w - 14, W = r - l, row = (Y, name, v) => { let X = l; return T(l, Y - 8, name, "hand", "start") + [["a", v[0]], ["b", v[1]], ["off", v[2]]].map(([c, u], i) => { const ww = u * W, o = ww > 0.5 ? `<rect class="bar ${c}" x="${X.toFixed(1)}" y="${Y}" width="${Math.max(1, ww - 2).toFixed(1)}" height="40"/>` + (ww > 40 ? T(X + ww / 2, Y + 26, pct(u), "hand " + (c === "off" ? "" : "paper")) : "") : ""; X += ww; return o }).join("") }; return plot(w, 232, row(34, "只有两种杯", x) + row(116, "多了中杯", y) + T(l, 186, "绿：小杯　橙：大杯　灰：中杯", "soft", "start") + T(w / 2, 222, y[1] > x[1] + 1e-9 ? "大杯变多了" : Math.abs(y[1] - x[1]) < 1e-9 ? "大杯没变" : `大杯从 ${pct(x[1])} 到 ${pct(y[1])}`, "hand xl"), `大杯从 ${pct(x[1])} 到 ${pct(y[1])}，中杯 ${pct(y[2])}`) }
  const broke = (w) => rows(w, [{ name: "写成数字，第一批 507 人", v: 0.28, lo: 0.14, hi: 0.28, c: "b", say: "14% 到 28%" }, { name: "写成数字，第二批 791 人", v: 0.37, lo: 0.21, hi: 0.37, c: "b", say: "21% 到 37%" }, { name: "写成数字，第三批 240 人", v: 0.57, lo: 0.33, hi: 0.57, c: "b", say: "33% 到 57%" }, { name: "挑水，不给数字", v: 0.52, lo: 0.52, hi: 0.7, c: "a", say: "70% 到 52%" }], { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], axis: "加陪衬前后，挑它的人", label: "写成数字：14% 到 28%，21% 到 37%，33% 到 57%；挑水不给数字：70% 到 52%" })
  const tally = (w) => { const l = 14, r = w - 14, bar = (y, name, k, n) => { const s = Math.min(24, (r - l) / Math.max(n, 14)); return T(l, y - 10, name, "hand", "start") + Array.from({ length: n }, (_, i) => `<circle class="pt ${i < k ? "b" : "off"}" cx="${(l + s * ((i % 14) + 0.5)).toFixed(1)}" cy="${(y + 8 + Math.floor(i / 14) * 24).toFixed(1)}" r="${(s * 0.36).toFixed(1)}"/>`).join("") }; return plot(w, 230, bar(30, "写成数字：5 次里 4 次有", 4, 5) + bar(94, "数字再加图或话：5 次里 2 次有", 2, 5) + bar(158, "只看图、尝味道：27 次里 0 次有", 0, 27), "写成数字 5 次里 4 次，数字加图 5 次里 2 次，看图尝味道 27 次里 0 次") }
  const wine = (w) => { const l = 14, r = w - 14, x = (v) => l + ((v - 0.4) / 0.2) * (r - l); return plot(w, 190, L(l, 90, r, 90) + L(x(0.5), 30, x(0.5), 96, "soft dash") + [0.4, 0.5, 0.6].map((v) => T(x(v), 114, v * 100 + "%", "soft", v === 0.4 ? "start" : v === 0.6 ? "end" : "middle")).join("") + D(x(0.51), 90, 9, "b") + T(x(0.51) + 14, 74, "约 51%", "hand b", "start") + T(x(0.5) - 8, 24, "没有陪衬", "soft", "end") + T(w / 2, 170, "三百六十万次买酒，只推动约一个百分点", "hand"), "没有陪衬 50%，有陪衬约 51%") }
  const figs = [law, law, broke, tally, wine, wine]
  const steps = [
    { f: "每个人心里有个排行，加一个选项，别的只会少", s: `${tag("math")} 你挑的是菜单上排得最靠前的。来了个新的：没人把它排第一，谁也不动；有人最爱它，别的就让出一些。不管排行长什么样，大杯的份额都不会变大。`, side: slide("big", "爱大杯的", 0.1, 0.9, 0.05, 0.4, "40%") + slide("mid", "最爱中杯的", 0, 0.4, 0.05, 0, "0%") },
    { f: "换一种算法，也一样", s: `${tag("math")} 有的模型不讲排行，讲分量：每样按自己的分量去分。来一个新的，大家按比例让。还是只会少。心理学和经济学里常用的好几种模型，都逃不出这一条。`, side: seg("how", "怎么算", ["按排行", "按分量"], 0) },
    { f: "所以真的变多了，就是大事", s: `${tag("data")} 写成数字时，三批人都变多了，上面两种算法都对不上。可是同一批作者让人挑水，不给数字，被陪衬的那个反倒从 70% 掉到 52%。` },
    { f: "什么时候有，什么时候没有", s: `${tag("data")} 2014 年一篇论文一口气做了 38 个研究。写成纯数字，5 次里 4 次有；数字再加图或话，5 次里 2 次；只看图、尝味道的，27 次一次也没有。2021 年另一批人用零食和电影来试，结果正好是零。` },
    { f: "现在还不清楚的", s: `${tag("open")} 2025 年有人翻了英国超市 75 万人、三百六十万次买酒的记录：陪衬是有一点用，约一个百分点；常买酒的人身上几乎没有。到底是真的有一点，还是别的原因像它，只看记录分不清。` },
  ]
  host.innerHTML = `<h2>多一个选项，不该让别的变多</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => { how = i === 0 ? 0 : how; return figs[i](w) } })
  drag(host, "big", (v) => { big = v; redraw() }, pct); drag(host, "mid", (v) => { mid = v; redraw() }, pct)
  $$('[data-seg="how"]', host).forEach((x) => (x.onclick = () => { how = +x.dataset.i; if (how && !mid) { mid = 0.2; $("#s-mid", host).value = 0.2; $("#o-mid", host).textContent = "20%" } $$('[data-seg="how"]', host).forEach((y) => y.setAttribute("aria-pressed", y === x)); redraw() }))
  exercise($("#ex", host), { q: "按分量来分：小杯 6 份，大杯 4 份，来了个中杯 2 份。大杯现在占百分之几？", unit: "%", ok: (v) => Math.abs(v - 33.33) < 0.5 || Math.abs(v - 0.3333) < 0.005, right: "4 ÷ (6 + 4 + 2) = 33%，本来是 40%。", wrong: "把三样的份数加起来当底。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>写成数字才有，摆在眼前就没了</h2><div class="verdict">${stamp("cond")}<div><p><b>「加个陪衬，旁边那个更好卖」</b></p><p>${tag("data")} 写成纯数字、一项一项比的时候常有。看得见、尝得到的东西上，27 次一次也没做出来。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「商家放一个陪衬，就能让你多花钱」</b></p><p>${tag("data")} 三百六十万次真的买酒，约一个百分点。网上说得神乎其神，对不上这个数。</p></div></div><p class="lead">帮忙还是坑人，看陪衬是不是真能买：摆一个真有人要的中杯是多给一条路；摆一个存心没人买的，只为让大杯好看，就是在做样子。</p>${src(["Frederick、Lee 和 Baskin 2014，38 个研究，读了大部分。人数和百分数都来自这篇。", "Trendl、Stewart 和 Mullett 2021，只读了摘要。", "Devine 等 2025，755158 个顾客，读了大部分。", "奶茶、点数是编的。两种算法是我照常见模型写的。"])}`
}

export default {
  id: "decoy",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "先想好要哪个，再看菜单", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 90, 204, 116, "a bold"); p.ink(curve([140, 48], [158, 26], [232, 28], [244, 52], [226, 74], [164, 76]) + curve([140, 48], [140, 68], [152, 78], [126, 98], [164, 76]), "a bold"); p.text(194, 60, "我要小杯", "m a"); p.ink(rect(290, 34, 140, 164), "bold"); [[320, 40, "a"], [360, 50, "s"], [402, 62, "b"]].forEach(([x, h, c]) => cup(p, x, 126, h, c)); p.ink(line(306, 150, 414, 150) + line(306, 172, 388, 172), "soft") }, text: "进店以前想一句：我大概要多少，愿意花多少。然后再看有几种。菜单怎么摆是店家的事，要多少是你的事。", note: "例子是我举的。", ask: "多摆一个没人要的，按每个人心里都有排行来推，别的份额会怎样？真的变多了说明什么？", ans: "没人把它排第一，别的就不动；有人最爱它，别的只会少。要是谁变多了，「每人心里有个固定排行」这类说法就不够用。" },
}
