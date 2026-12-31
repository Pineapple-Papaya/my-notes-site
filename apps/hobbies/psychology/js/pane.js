// 破了一扇窗
import { rest, mood } from "./place.js"
import { gap } from "./saw.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, root, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "pane" && r.g != null && r.s != null)
const SAY = ["多出很多", "差不多", "反而更少"]
// 一面墙，乱的那面有涂鸦和破窗
const wall = (p, x, bad) => { p.ink(rect(x, 30, 180, 120), "bold"); p.ink(rect(x + 104, 50, 54, 50), "bold"); p.ink(line(x + 131, 50, x + 131, 100)); p.ink(line(x - 8, 170, x + 188, 170), "bold"); if (bad) { p.wash(`M${x + 136} 56L${x + 156} 56L${x + 156} 82L${x + 146} 74L${x + 138} 80Z`, "b"); p.ink(poly([x + 136, 78], [x + 144, 66], [x + 150, 76], [x + 156, 60]), "b bold"); p.ink(curve([x + 14, 96], [x + 30, 60], [x + 48, 100], [x + 66, 58], [x + 84, 96]), "b fat"); [[26, 160], [64, 163], [150, 160]].forEach(([a, b]) => p.ink(poly([x + a, b], [x + a + 12, b - 7], [x + a + 18, b + 3], [x + a + 5, b + 6], [x + a, b]), "b")) } else p.ink(line(x + 14, 80, x + 84, 80) + line(x + 14, 110, x + 84, 110), "soft") }

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { at: 0, g: 33 }
  const two = () => {
    host.innerHTML = `<h2 tabindex="-1">换一座城：信封里露着钱，有人拿走吗？</h2>${draw(480, 184, (p) => { wall(p, 24, false); wall(p, 276, true); p.text(114, 22, "干净", "m a"); p.text(366, 22, "很乱", "m b") }, { cls: "go", label: "一面干净的墙，一面很乱的墙" })}<p class="lead">西雅图，把一个露着五块钱的信封放在信箱旁边，前后 2786 个人走过。干净的时候，一百个人里不到两个拿走。弄乱以后呢？</p><div class="row mid tall">${SAY.map((x, i) => `<button type="button" data-s="${i}">${x}</button>`).join("")}</div>`
    $$("[data-s]", host).forEach((b) => (b.onclick = () => { addRun(S, save, { id: "pane", at: new Date().toISOString(), g: now.g, s: +b.dataset.s }); now = null; ctx.go(2) }))
    $("h2", host).focus({ preventScroll: true }); scrollTo(0, 0)
  }
  if (now.at) return two()
  host.innerHTML = `<h2>墙上乱涂了，人会更爱丢垃圾吗？</h2>${draw(480, 184, (p) => { wall(p, 24, false); wall(p, 276, true); p.text(114, 22, "干净", "m a"); p.text(366, 22, "很乱", "m b") }, { cls: "go", label: "一面干净的墙，一面很乱的墙" })}<p class="lead">荷兰一条停自行车的小巷，每辆车把手上都夹了一张传单，旁边没有垃圾桶。墙干净的时候，一百个人里 33 个把传单丢在地上。</p><div class="gauge"><label for="g">墙涂乱以后，一百个人里几个会丢？</label><input id="g" type="range" min="0" max="100" step="1" value="${now.g}"><p><span>没人丢</span><output>${now.g} 个</output><span>人人都丢</span></p></div><div class="row mid"><button type="button" class="main" id="ok">就这样</button></div>`
  const s = $("#g", host); s.oninput = () => { now.g = +s.value; $(".gauge output", host).textContent = s.value + " 个" }
  $("#ok", host).onclick = () => { now.at = 1; two() }
}

// ---------- 2 你的结果 ----------
const bars = (list, m, foot) => (w) => { const l = 14, W = w - 78; return plot(w, list.length * 58 + 34, list.map(([n, v, c, s], i) => T(l, 22 + i * 58, n, "hand", "start") + `<rect class="bar ${c}" x="${l}" y="${30 + i * 58}" width="${Math.max(2, (W * v) / m).toFixed(1)}" height="20"/>` + T(l + Math.max(2, (W * v) / m) + 8, 46 + i * 58, s, "hand" + (c === "off" ? "" : " " + c), "start")).join("") + T(w - 14, list.length * 58 + 26, foot, "soft", "end"), list.map(([n, , , s]) => `${n} ${s}`).join("；")) }
function step2(host, ctx) {
  const g = runs().at(-1)
  host.innerHTML = `<h2>${g ? `荷兰那次：你猜 ${g.g} 个，实际 69 个` : "荷兰做出来了，西雅图没做出来"}</h2><div class="wide" id="a"></div><p class="lead">${tag("data")} 2008 年，荷兰，每边数了 77 个人。墙一乱，丢传单的从 33% 变成 69%。很有名。</p><h3>西雅图：信封被拿走的</h3><div class="wide" id="b"></div><p class="lead">${tag("data")} 2786 个人走过。拿走的从 1.6% 到 1.8%，等于没变。${g ? (g.s === 1 ? "你猜对了：差不多。" : `你猜的是「${SAY[g.s]}」。`) : ""}变的是另一样：把信寄出去的，从 10.0% 掉到 6.2%。</p><p class="note">两座城做的不是同一件事：一个是丢传单，一个是拿信封。荷兰也做过信封，在再深一层里比。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一次" : "先去猜两次"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#a", host), ctx, bars([["墙干净", 33, "a", "33"], ["墙涂乱了", 69, "b", "69"], ...(g ? [["你猜的", g.g, "off", String(g.g)]] : [])], 100, "一百个人里，丢传单的"))
  chart($("#b", host), ctx, bars([["干净，拿走", 1.6, "a", "1.6"], ["弄乱，拿走", 1.8, "b", "1.8"], ["干净，帮忙寄了", 10, "a", "10.0"], ["弄乱，帮忙寄了", 6.2, "b", "6.2"]], 12, "一百个人里几个"))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "pane"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const pill = (p, x, y, w, s, c) => { p.wash(block(x - w / 2, y - 24, w, 46), c); p.ink(rect(x - w / 2, y - 24, w, 46), c + " bold"); p.text(x, y + 8, s, "m " + c) }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：乱是一个信号，说这儿没人管。另一种：乱和犯罪都是第三件事带来的">
  ${part("win", (p) => { p.ink(rect(46, 96, 104, 104), "bold"); p.ink(line(98, 96, 98, 200) + line(46, 148, 150, 148)); p.wash("M102 100L148 100L148 144L128 128L112 140L102 118Z", "b"); p.ink(poly([102, 118], [112, 140], [128, 128], [148, 144]) + line(122, 124, 134, 104), "b bold") })}${part("sig", (p) => { p.ink(arrow([164, 148], [204, 148]), "bold"); p.wash(block(214, 118, 128, 56), "b"); p.ink(rect(214, 118, 128, 56), "b bold"); p.text(278, 154, "没人管", "m b") })}${part("more", (p) => { p.ink(arrow([352, 148], [386, 148]), "bold"); man(p, 420, 200, 90, "b bold") })}
  ${part("a", (p) => pill(p, 120, 184, 130, "乱", "a"))}${part("b", (p) => pill(p, 360, 184, 130, "犯罪", "b"))}${part("ab", (p) => p.ink(arrow([192, 184], [286, 184]), "b fat"))}${part("c", (p) => pill(p, 240, 66, 220, "没钱、没人修", "s"))}${part("ca", (p) => p.ink(arrow([190, 94], [134, 152]), "bold"))}${part("cb", (p) => p.ink(arrow([290, 94], [346, 152]), "bold"))}<text class="m" id="k" x="240" y="270"></text></svg>`
function pose(t, q) {
  const A = fade(t, 0, 0.6, 8.6), B = fade(t, 9.4, 10)
  put(q, "win", 0, 0, A); put(q, "sig", 0, 0, A * fade(t, 2, 2.6)); put(q, "more", 0, 0, A * fade(t, 4.2, 4.8)); put(q, "a", 0, 0, B); put(q, "b", 0, 0, B); put(q, "ab", 0, 0, fade(t, 11, 11.6, 16)); put(q, "c", 0, 0, fade(t, 12.6, 13.2)); put(q, "ca", 0, 0, fade(t, 13.8, 14.4)); put(q, "cb", 0, 0, fade(t, 14.8, 15.4))
  q("#k").textContent = t > 5 && t < 8.6 ? "那我也可以乱来" : t > 17 ? "中间那支箭，可能不在" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>乱是信号，还是两样都跟着别的走？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>在同一面墙上做实验：只把墙弄乱，别的都不动，看人变不变。要是乱自己就是信号，人该变坏。</p><p>${tag("data")} 荷兰看到了，西雅图和别的几次多半没看到。</p><p>再看那些不做实验、只去数的研究：把「这一带有没有钱」算进去，关系就变弱。</p><p>${tag("data")} 2019 年把近三百项研究放在一起：没有一致的证据说，乱会让人更凶、更爱犯事。</p>`)}`
  player($("#film", host), ctx, { dur: 21, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：乱是一个信号，告诉人「这儿没人管」。" }, { t: 9.2, cap: "第二种解释：乱和犯罪，都是第三件事带来的。" }] })
}

// ---------- 4 再深一层 ----------
const G = gap(16, 60, 9, 71), U = gap(22, 1249, 25, 1537), M = gap(77, 1249, 154, 1537)
function step4(host, ctx) {
  let r = 0.3, a = 0.5, b = 0.6, m = 0.5
  const tri = (w) => { const v = rest(r, a, b), x1 = 62, x2 = w - 62, xm = w / 2; return plot(w, 262, L(x1 + 36, 134, x2 - 36, 134, "b bold") + L(x1 + (xm - x1) * 0.2, 114, xm - (xm - x1) * 0.22, 57, "bold") + L(x2 - (xm - x1) * 0.2, 114, xm + (xm - x1) * 0.22, 57, "bold") + [[x1, 134, "乱"], [x2, 134, "犯罪"], [xm, 36, "没钱"]].map(([x, y, s]) => `<rect class="bar off" x="${x - 34}" y="${y - 18}" width="68" height="36"/>` + T(x, y + 7, s, "hand")).join("") + T((x1 + xm) / 2 - 26, 82, a.toFixed(2), "hand") + T((x2 + xm) / 2 + 26, 82, b.toFixed(2), "hand") + T(xm, 126, r.toFixed(2), "hand b") + T(xm, 206, Math.abs(v) < 0.005 ? "剩下 0" : `剩下 ${v.toFixed(2)}`, "hand xl b") + T(xm, 240, "把「没钱」拿掉以后，乱和犯罪", "hand"), `三条线 ${r.toFixed(2)}、${a.toFixed(2)}、${b.toFixed(2)}，剩下 ${(Math.abs(v) < 0.005 ? 0 : v).toFixed(2)}`) }
  const feel = (w) => { const v = mood(m), l = 14, W = w - 28; return plot(w, 210, T(w / 2, 26, "街上其实和害怕没关系", "hand") + `<rect class="bar off" x="${l}" y="52" width="${W}" height="28"/><rect class="bar b" x="${l}" y="52" width="${Math.max(2, W * v).toFixed(1)}" height="28"/>` + T(l, 102, "0", "soft", "start") + T(l + W, 102, "1", "soft", "end") + T(w / 2, 150, `量出来的相关 ${v.toFixed(2)}`, "hand xl b") + T(w / 2, 188, m ? "全是心情掺进去的" : "心情没掺进来，就是 0", "hand"), `心情掺 ${m.toFixed(1)} 份：相关 ${v.toFixed(2)}`) }
  const twice = (w) => rows(w, [{ name: "荷兰：131 个人", v: G.d, lo: G.lo, hi: G.hi, c: "b", say: "多 14 点" }, { name: "西雅图：2786 个人", v: U.d, lo: U.lo, hi: U.hi, c: "a", say: "约 0" }], { min: -0.05, max: 0.45, ticks: [0, 0.2, 0.4], axis: "弄乱以后，拿走的多几点", label: "荷兰多 14 点，区间 0 到 28；西雅图多 0.1 点，区间 −0.8 到 1.1" })
  const kind = (w) => rows(w, [{ name: "拿走的", v: U.d, lo: U.lo, hi: U.hi, c: "a", say: "没变" }, { name: "帮忙寄出去的", v: M.d, lo: M.lo, hi: M.hi, c: "b", say: "少 4 点" }], { min: -0.08, max: 0.04, ticks: [-0.06, -0.03, 0, 0.03], show: (v) => String(Math.round(v * 100)), axis: "弄乱以后，差几点", label: "拿走的没变，帮忙寄的少 4 点，区间 −5.9 到 −1.8" })
  const fix = (w) => plot(w, 220, [["和住的人一起修、一起改", "a", "有用一点"], ["见小事就抓", "b", "没看出用"]].map(([n, c, s], i) => { const y = 18 + i * 98; return `<rect class="bar ${c}" x="14" y="${y}" width="8" height="70"/>` + T(36, y + 28, n, "hand", "start") + T(36, y + 60, s, "hand xl " + c, "start") }).join(""), "一起修有用一点，见小事就抓没看出用")
  const sad = (w) => plot(w, 240, [["更凶、更爱犯事", "没看到"], ["更怕、更嫌弃这一带", "不一致"], ["心里更难受", "看到了"], ["喝酒、用药更多", "看到了"]].map(([n, s], i) => { const y = 28 + i * 54, on = i > 1; return T(14, y, n, "hand", "start") + T(w - 14, y, s, "hand " + (on ? "b" : "soft"), "end") + L(14, y + 16, w - 14, y + 16, "off") }).join(""), "更凶没看到，更怕不一致，心里更难受看到了，喝酒用药看到了")
  const figs = [tri, feel, twice, kind, fix, sad]
  const steps = [
    { f: "把第三件事拿掉，还剩多少？", s: `${tag("math")} 剩下的 = ${frac("r − ab", root("(1 − a²)(1 − b²)"))}。r 是乱和犯罪，a、b 是它们各自和「没钱」。0.30、0.50、0.60 放进去，0.50 × 0.60 正好是 0.30，剩下 0。数是我编的，道理是真的。`, side: slide("r", "乱和犯罪", 0, 0.8, 0.05, 0.3, "0.30") + slide("a", "乱和没钱", 0, 0.8, 0.05, 0.5, "0.50") },
    { f: "同一个人，两头都答", s: `${tag("math")} 很多研究这样问：你家门口乱不乱？你怕不怕？心情差的人，两样都往重里说。心情占真话的一半大，相关就凭空有 0.20；一样大，就是 0.50。`, side: slide("m", "心情掺了多少", 0, 1.5, 0.1, 0.5, "0.5") },
    { f: "同样的信封，做了两回", s: `${tag("data")} 荷兰：干净时 71 人拿走 13%，涂乱后 60 人拿走 27%，区间几乎碰到 0。西雅图人多二十倍，差别缩成 0.1 点。小研究第一次报出来的数，常常偏大。` },
    { f: "坏事没变多，好事变少了", s: `${tag("data")} 西雅图：弄乱以后，拿走信封的没多，顺手帮忙寄掉的从 10.0% 降到 6.2%。所以乱也许不让人变坏，只让人少管闲事。${tag("open")} 只有这一次看得这么清楚，还要再做。` },
    { f: "那「从小事抓起」有用吗？", s: `${tag("data")} 28 项研究合起来：和住的人一起找问题、修地方、改环境，后来的事少了一点。见小事就抓，没看出用处。两种都叫「管乱」，结果不一样。` },
    { f: "现在还不清楚的", s: `${tag("data")} 觉得住处乱的人，心里更难受，喝酒用药也更多，这一条倒是一直看得到。${tag("open")} 乱是原因，还是难受的人更容易觉得乱，还没分开。` },
  ]
  host.innerHTML = `<h2>两样一起出现，先找第三样</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), dec = (v) => v.toFixed(2)
  drag(host, "r", (v) => { r = v; redraw() }, dec); drag(host, "a", (v) => { a = v; redraw() }, dec); drag(host, "m", (v) => { m = v; redraw() }, (v) => v.toFixed(1))
  exercise($("#ex", host), { q: "乱和犯罪的相关是 0.40，它们和「没钱」各是 0.50 和 0.60。把「没钱」拿掉以后，还剩多少？", ok: (v) => Math.abs(v - 0.144) < 0.008, right: "上面是 0.40 − 0.30 = 0.10，下面是 √(0.75 × 0.64) = 0.693，得 0.14。", wrong: "上面：0.40 减去 0.50 × 0.60。下面：0.75 乘 0.64，再开方。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>窗子该修，不过理由要换</h2><div class="verdict">${stamp("redo")}<div><p><b>「一扇破窗不修，坏人就来了」</b></p><p>${tag("data")} 该改成：乱和犯罪常在一起，多半都跟着别的事走。近三百项研究，没有一致的证据说乱会让人更爱犯事。</p></div></div><div class="verdict">${stamp("gone")}<div><p><b>「墙一乱，人就会拿走钱」</b></p><p>${tag("data")} 131 个人里看到了，2786 个人里没看到。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「管好小事，大事就少」</b></p><p>${tag("data")} 看怎么管。一起修，有用一点；见小事就抓，没看出用。</p></div></div>${src(["Keizer、Lindenberg 和 Steg 2008，荷兰，六个街头实验。读了原文。", "Wicherts 和 Bakker 2014，挑这组实验的毛病：看的人知道是哪一边、边做边看结果。只读了摘要。", "Lanfear 2017，西雅图，2786 人。读的是学位论文，还没在别处看到再做一次。", "O'Brien、Farrell 和 Welsh 2019，近三百项研究。读的是学校和作者自己写的介绍。", "Lanfear、Matsueda 和 Beach 2020，回头看这些研究分不分得清原因。读了大部分。", "Braga 等 2019，「管乱」的 28 项研究，多数在美国。两种做法的结果读到了，具体多大没读到，所以没写数。", "信封的区间是我算的。"])}`
}

export default {
  id: "pane",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "两件事一起出现，先找第三件", art: (p) => { pill(p, 110, 160, 130, "图书馆挤", "a"); pill(p, 370, 160, 130, "咖啡卖光", "b"); pill(p, 240, 56, 130, "考试周", "s"); p.ink(arrow([196, 84], [132, 130]), "bold"); p.ink(arrow([284, 84], [348, 130]), "bold") }, text: "图书馆挤的那几周，楼下的咖啡也卖得多。是图书馆让人爱喝咖啡吗？先看日历：那几周是考试周。", note: "窗子还是该修。住得舒服，本来就是个好理由。", ask: "乱和犯罪的相关是 0.30，为什么把「没钱」拿掉以后，可能一点也不剩？", ans: "乱和没钱相关 0.50，犯罪和没钱相关 0.60，光是这两条，就能带出 0.50 × 0.60 = 0.30。所以那 0.30 可以全是第三件事带来的。" },
}
