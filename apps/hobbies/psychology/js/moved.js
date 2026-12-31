// 会不会搬去隔壁
import { ledger, notice, chance } from "./place.js"
import { part, line, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "moved" && r.g != null)
// 五乘五的小镇：中间加了人，四边挨着的是隔壁
const NEAR = [7, 11, 13, 17]
const map = (w, side, { corner = 70, far = 90, was = false } = {}) => { const s = Math.min(62, (w - 8) / 5), x0 = (w - 5 * s) / 2, num = (i) => (was ? 100 : i === 12 ? corner : NEAR.includes(i) ? side : far); return plot(w, 5 * s + 8, Array.from({ length: 25 }, (_, i) => { const x = x0 + (i % 5) * s, y = 4 + Math.floor(i / 5) * s, on = i === 12 ? "a" : NEAR.includes(i) ? "b" : "off"; return `<rect class="bar ${on}" x="${(x + 2).toFixed(1)}" y="${(y + 2).toFixed(1)}" width="${(s - 4).toFixed(1)}" height="${(s - 4).toFixed(1)}"/>` + T(x + s / 2, y + s / 2 + 7, num(i), on === "off" ? "hand" : "hand paper") }).join(""), was ? "每个街角原来都是 100 件" : `中间 ${corner}，隔壁四格各 ${side}，别处 ${far}`) }
const say = (g) => { const v = ledger(70, 90, g); return Math.abs(v) < 0.005 ? "一件也没搬，也没多赚" : v > 0 ? `搬走了 ${pct(v, 0)}` : `隔壁跟着多少了 ${pct(-v, 0)}` }

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= 90
  host.innerHTML = `<h2>给中间的街角加了巡逻，隔壁会怎样？</h2><p class="lead">编的小镇，每格原来都是 100 件事。一个月以后，加了巡逻的街角剩 70，离得远的地方自己也降到 90。猜一猜橙的四格。</p><div class="wide" id="c"></div><div class="gauge"><label for="g">隔壁每格变成多少件</label><input id="g" type="range" min="70" max="130" step="5" value="${now}"><p><span>也少了</span><output>${now} 件</output><span>都跑过来了</span></p></div><div class="row mid"><button type="button" class="main" id="ok">就这样</button></div>`
  const go = chart($("#c", host), ctx, (w) => map(w, now)), s = $("#g", host)
  s.oninput = () => { now = +s.value; $(".gauge output", host).textContent = s.value + " 件"; go() }
  $("#ok", host).onclick = () => { addRun(S, save, { id: "moved", at: new Date().toISOString(), g: now }); now = null; ctx.go(2) }
}

// ---------- 2 你的结果 ----------
const TWO = [{ name: "加了人的地方，少了多少", v: 0.12, lo: 0.077, hi: 0.162, c: "a", say: "0.12" }, { name: "隔壁，也少了多少", v: 0.033, lo: -0.008, hi: 0.074, c: "b", say: "0.03" }]
function step2(host, ctx) {
  const g = runs().at(-1)
  host.innerHTML = `<h2>${g ? `照你猜的，${say(g.g)}` : "平均来看，没有搬去隔壁"}</h2>${g ? '<div class="wide" id="m"></div>' : ""}<h3>真的研究里</h3><div class="wide" id="c"></div><p class="lead">${tag("data")} 53 项研究合起来，加了人的地方少了一点。其中 26 次也数了隔壁：隔壁没有变多，反倒像是也少了一点点，只是那条线盖住了 0，说不准。</p><p class="lead">所以平均来看，不是「赶走了，又去隔壁」。</p><p class="note">横着的数是「差多少个标准差」，0 是没差别，越靠右少得越多。小镇的数是我编的。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一次" : "先去猜一次"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  if (g) chart($("#m", host), ctx, (w) => map(w, g.g))
  chart($("#c", host), ctx, (w) => rows(w, TWO, { min: -0.05, max: 0.25, ticks: [0, 0.1, 0.2], show: String, axis: "少了多少", label: "街角 0.12，区间 0.077 到 0.162；隔壁 0.033，区间 −0.008 到 0.074" }))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "moved"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const brolly = (p, x, y, c) => { p.wash(`M${x - 24} ${y}Q${x} ${y - 38} ${x + 24} ${y}Z`, c); p.ink(curve([x - 24, y], [x, y - 24], [x + 24, y]) + line(x - 24, y, x + 24, y) + line(x, y - 24, x, y + 26) + curve([x, y + 26], [x + 5, y + 32], [x + 10, y + 26]), c + " bold") }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：想做的人换个地方照做。另一种：很多事只是顺手，不顺手就算了">
  ${part("st", (p) => { p.ink(line(24, 226, 456, 226), "bold"); p.wash(block(56, 130, 104, 94), "a"); p.ink(rect(56, 130, 104, 94), "a bold"); p.text(108, 116, "街角", "m a"); p.wash(block(320, 130, 104, 94), "b"); p.ink(rect(320, 130, 104, 94), "b bold"); p.text(372, 116, "隔壁", "m b") })}${part("go", (p) => man(p, 0, 224, 84, "bold"))}${part("ar", (p) => p.ink(arrow([176, 96], [240, 66], [304, 96]), "bold dash"))}
  ${part("door", (p) => { p.ink(line(24, 226, 456, 226), "bold"); p.ink(rect(250, 84, 90, 140), "bold"); p.ink(oval(326, 156, 4), "bold") })}${part("um", (p) => brolly(p, 208, 176, "b"))}${part("by", (p) => man(p, 0, 224, 92, "bold"))}
  ${part("sum", (p) => { p.wash(block(200, 104, 80, 80), "a"); p.ink(rect(200, 104, 80, 80), "a bold"); p.ink(rect(154, 58, 172, 172), "b bold"); p.ink(rect(108, 14, 264, 256), "dash"); p.text(240, 152, "街角", "m a"); p.text(240, 92, "隔壁", "m b") })}${part("far", (p) => p.text(240, 254, "别处", "m"))}<text class="m" id="k" x="240" y="274"></text></svg>`
function pose(t, q) {
  const A = fade(t, 0, 0.6, 8), B = fade(t, 8.8, 9.4, 17), C = fade(t, 17.8, 18.4), m = Math.min(1, Math.max(0, (t - 3) / 3)), n = Math.min(1, Math.max(0, (t - 10) / 4))
  put(q, "st", 0, 0, A); put(q, "ar", 0, 0, A * fade(t, 2.2, 2.8)); put(q, "go", 108 + 264 * m, -Math.sin(m * Math.PI) * 14, A); put(q, "door", 0, 0, B); put(q, "um", 0, 0, B * (1 - fade(t, 11, 11.6))); put(q, "by", 70 + 330 * n, 0, B); put(q, "sum", 0, 0, C); put(q, "far", 0, 0, C)
  q("#k").textContent = t > 5.4 && t < 8 ? "换个地方，照做" : t > 13 && t < 17 ? "伞收进屋了，就走过去了" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是换个地方照做，还是不顺手就算了？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>画三圈：街角、隔壁、离得远的别处。别处用来看「什么都不做，自己会变多少」。</p><p>要是人人都换个地方照做，隔壁就该比别处多。要是多半只是顺手，隔壁就和别处一样，甚至也少一点。</p><p>${tag("data")} 泽西城专门挑了两处很乱的地方去数，站在街上看了六千多次。结果更像是隔壁也跟着好了，不是搬走了。</p><p>${tag("open")} 不同的事可能不一样。为了钱的，也许更会换地方；一时上火的，换不了。</p>`)}`
  player($("#film", host), ctx, { dur: 23, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：想做的人总会去做，换个地方而已。" }, { t: 8.6, cap: "第二种解释：很多事只是顺手，不顺手就算了。" }, { t: 17.6, cap: "怎么分？画三圈，拿隔壁和离得远的别处比。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let side = 100, far = 90, k = 4
  const bill = (w) => { const v = ledger(70, 90, side), l = 20, r = w - 20, mid = (l + r) / 2, u = (r - l) / 4; return plot(w, 232, T(w / 2, 24, `街角：该是 90，剩 70，少了 20`, "hand a") + T(w / 2, 54, `隔壁：该是 90，成了 ${side}，${side >= 90 ? "多" : "少"}了 ${Math.abs(side - 90)}`, "hand b") + L(l, 118, r, 118) + L(mid, 86, mid, 126, "dash") + [-1, 0, 1].map((x) => T(mid + x * u, 146, x ? (x > 0 ? "全搬走" : "多赚一份") : "刚好", "soft")).join("") + `<rect class="bar ${v > 0 ? "b" : "a"}" x="${Math.min(mid, mid + v * u).toFixed(1)}" y="94" width="${Math.max(2, Math.abs(v) * u).toFixed(1)}" height="22"/>` + T(w / 2, 194, v > 0 ? `搬走 ${pct(v, 0)}` : v < 0 ? `多赚 ${pct(-v, 0)}` : "没有搬", "hand xl " + (v > 0 ? "b" : "a")), `隔壁 ${side}：${v > 0 ? "搬走" : "多赚"} ${pct(Math.abs(v), 0)}`) }
  const base = (w) => { const d = far - 70, l = 14, W = w - 60, bar = (y, v, c) => `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="22"/><rect class="bar ${c}" x="${l}" y="${y}" width="${((W * v) / 120).toFixed(1)}" height="22"/>` + T(l + W + 8, y + 17, v, "hand " + c, "start"); return plot(w, 252, T(l, 22, "街角原来", "hand", "start") + bar(30, 100, "a") + T(l, 78, "别处现在，什么也没做", "hand", "start") + bar(86, far, "b") + T(l, 134, "街角现在", "hand", "start") + bar(142, 70, "a") + T(w / 2, 206, `真的少了 ${d}`, "hand xl a") + T(w / 2, 240, far < 100 ? `不减别处，会说成少了 30` : far > 100 ? "别处涨了，功劳比 30 还大" : "别处没动，正好是 30", "hand"), `别处 ${far}：真的少了 ${d}`) }
  const see = (w) => { const l = 44, r = w - 16, b = 170, x = (v) => l + ((v - 1) / 11) * (r - l), y = (v) => b - (v / 0.5) * 146; return plot(w, 258, L(l, 16, l, b) + L(l, b, r, b) + [0, 0.25, 0.5].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end")).join("") + [1, 4, 8, 12].map((v) => T(x(v), b + 21, v, "soft", v === 12 ? "end" : "middle")).join("") + P(Array.from({ length: 45 }, (_, i) => [x(1 + i / 4), y(notice(1 + i / 4))]), "a bold") + D(x(k), y(notice(k)), 8, "b") + T(w / 2, 226, `看得出来：${pct(notice(k), 0)}`, "hand xl b") + T(w / 2, 252, `隔壁有街角的 ${k} 倍大，20 件全搬过去`, "soft"), `隔壁 ${k} 倍：看得出来 ${pct(notice(k), 0)}`) }
  const tape = (w) => rows(w, [{ name: "一把尺：标准差换过来", v: 0.081, c: "a", say: "少 8%" }, { name: "另一把：直接比件数", v: 0.16, c: "b", say: "少 16%" }, { name: "同一把，只算抽签的", v: 0.12, c: "b", say: "少 12%" }, { name: "同一把，没抽签的", v: 0.21, c: "b", say: "少 21%" }], { max: 0.3, ticks: [0, 0.1, 0.2, 0.3], axis: "平均少了几成", label: "8%、16%；抽签的 12%，没抽签的 21%" })
  const bogota = (w) => { const l = 24, r = w - 24, x = (v) => l + ((v + 1000) / 4000) * (r - l), row = (y, n, v, c, s) => T(l - 10, y - 12, n, "hand", "start") + `<rect class="bar ${c}" x="${Math.min(x(0), x(v)).toFixed(1)}" y="${y}" width="${Math.abs(x(v) - x(0)).toFixed(1)}" height="20"/>` + T(v > 0 ? x(v) + 8 : x(0) + 8, y + 16, s, "hand " + c, "start"); return plot(w, 226, L(x(0), 24, x(0), 110, "dash") + L(x(0), 140, x(0), 184, "dash") + row(30, "为了钱的", 1384, "b", "多约 1400 件") + row(86, "动手的", -369, "a", "少约 370 件") + T(l - 10, 130, "全城加起来，说不准", "hand", "start") + L(x(-739), 152, x(2584), 152, "soft bold") + D(x(1000), 152, 6.5, "soft") + L(l, 184, r, 184) + [0, 1000, 2000].map((v) => T(x(v), 206, v, "soft")).join(""), "为了钱的多约 1400 件，动手的少约 370 件，全城约多 1000 件，区间 −739 到 2584") }
  const overlap = (w) => { const l = 10, e = w - 10, b = 150, d = 0.12, x = (v) => l + ((v + 3.2) / 6.6) * (e - l), y = (v) => b - v * 290, f = (v) => Math.exp((-v * v) / 2) / 2.5066, g = (m, c) => P(Array.from({ length: 65 }, (_, i) => [x(m - 3.2 + i * 0.1), y(f(-3.2 + i * 0.1))]), c + " bold"); return plot(w, 232, L(l, b, e, b) + g(0, "soft") + g(d, "a") + T(x(-1.9), 44, "没加人的", "hand") + T(x(1.9), 44, "加了人的", "hand a") + T(w / 2, 190, `${pct(chance(d), 0)} 对 ${pct(1 - chance(d), 0)}`, "hand xl") + T(w / 2, 222, "各抽一个地方，加了人的更好的机会", "hand"), "加了人的更好的机会 53%") }
  const figs = [bill, base, see, tape, bogota, overlap]
  const steps = [
    { f: "一笔搬家账", s: `${tag("math")} 搬走几成 = ${frac("隔壁多出来的", "街角少掉的")}。两边都先减掉「自己会变多少」。隔壁停在 90，就是没搬。`, side: slide("side", "隔壁现在", 60, 120, 2, 100, "100 件") },
    { f: "忘了看别处，账就错了", s: `${tag("math")} 街角从 100 降到 70，别急着说少了 30。别处什么也没做，也从 100 变成 90，所以真的只少了 20。拖一拖别处。`, side: slide("far", "别处现在", 70, 120, 5, 90, "90 件") },
    { f: "没看见搬走，不等于没有搬", s: `${tag("math")} 街角少掉的 20 件，就算一件不落全搬去隔壁，隔壁要是有街角的四倍大，本来就有三百多件，上下晃一晃就把它盖住了。看得出来的机会只有 12%。`, side: slide("k", "隔壁有几个街角大", 1, 12, 1, 4, "4 倍") },
    { f: "同一批研究，8% 还是 16%？", s: `${tag("data")} 60 次比较，先换成标准差再换回来，是少 8%；直接比件数，是少 16%。只看抽过签的，12%。没抽签的，21%。数不一样，不是谁在骗人，是尺子不一样。` },
    { f: "也有搬走的：波哥大", s: `${tag("data")} 1919 条街抽签，巡逻多了八成。为了钱的事，连隔壁一起算，反而多了约 1400 件；动手的事，像是少了。全城加起来没看到变好。${tag("open")} 所以「平均没搬」不等于「哪儿都不搬」。` },
    { f: "现在还不清楚的", s: `${tag("open")} 平均是有用的，可是小：两边各抽一个地方，加了人的更好的机会只有 53%。每次差得很远。住在那儿的人怎么看、信不信得过，也是一笔账，数过的研究还不多。` },
  ]
  host.innerHTML = `<h2>搬没搬走，要算三圈的账</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), one = (v) => v + " 件"
  drag(host, "side", (v) => { side = v; redraw() }, one); drag(host, "far", (v) => { far = v; redraw() }, one); drag(host, "k", (v) => { k = v; redraw() }, (v) => v + " 倍")
  exercise($("#ex", host), { q: "街角从 200 件降到 150。别处什么也没做，都降了 5%。隔壁从 100 件变成 105。街角少掉的，有百分之几搬去了隔壁？", unit: "%", ok: (v) => Math.abs(v - 25) < 0.6, right: "街角该是 190，少了 40。隔壁该是 95，多了 10。10 ÷ 40 = 25%。", wrong: "先算两边「什么都不做」该是多少：200 和 100 各降 5%。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>多半没搬走，也不是绝对不搬</h2><div class="verdict">${stamp("ok")}<div><p><b>「盯住事情最多的几个地方，能少一点」</b></p><p>${tag("data")} 抽过签的研究里，平均少一成多。每次差得很远。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「赶走了，还不是去了隔壁」</b></p><p>${tag("data")} 该改成：查过 26 次，平均没看到搬走。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「一点也不会搬」</b></p><p>${tag("data")} 波哥大那次，为了钱的事像是搬了。隔壁一大，搬了也难看出来。</p></div></div>${src(["Braga 和 Weisburd 2020，53 项研究、60 次比较，两把尺都算了。读了大部分。", "Braga 等 2019，65 项研究，51 项在美国。读了大部分。", "Weisburd 等 2006，泽西城。只读了摘要。", "Blattman 等，波哥大，1919 条街。读的是 2017 年的工作稿，后来的版本数可能改过。为了钱的那一条，原文说把握是九成。", "搬家账和「看得出来的机会」是我算的，数是编的。"])}`
}

export default {
  id: "moved",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "说「搬走了」以前，先看隔壁和别处", art: (p) => { p.wash(block(206, 76, 68, 68), "a"); p.ink(rect(206, 76, 68, 68), "a bold"); p.ink(rect(160, 34, 160, 152), "b bold"); p.ink(rect(70, 10, 340, 196), "dash"); p.text(240, 118, "这儿", "m a"); p.text(240, 62, "隔壁", "m b"); p.text(114, 118, "别处", "m") }, text: "你删掉一个老刷的软件，时间真省下来了吗？看两样：隔壁那个软件有没有多刷，还有这一周你本来是不是就忙，什么都刷得少。", note: "少掉的、隔壁多出来的、本来就会变的，三个数缺一个都说不准。", ask: "隔壁的事没有变多，为什么还不能马上说「没有搬走」？", ans: "两个原因。一是要减掉「自己会变多少」：别处都降了，隔壁没降，其实就是多了。二是隔壁比街角大得多，搬过去的那点会被平常的晃动盖住。" },
}
