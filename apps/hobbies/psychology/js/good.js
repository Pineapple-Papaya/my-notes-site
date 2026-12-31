// 好关系看什么
import { THINGS, shrink, gain, luck, cloud } from "./pair.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "good")
const PIC = [ // 十二张卡上的小图
  (p) => { p.ink(line(16, 40, 34, 24) + line(34, 24, 52, 40) + line(24, 32, 24, 52) + line(44, 32, 44, 52), "a bold") }, (p) => { heart(p, 34, 34, 0.9, "b bold"); p.ink(line(16, 56, 52, 56), "b") }, (p) => { heart(p, 26, 34, 0.7, "b bold"); heart(p, 44, 40, 0.7, "a bold") }, (p) => p.ink(poly([38, 10], [24, 34], [36, 34], [28, 56]), "b bold"),
  (p) => { p.ink(oval(34, 34, 20), "bold"); p.ink(line(34, 34, 34, 20) + line(34, 34, 44, 38), "a bold") }, (p) => man(p, 34, 56, 30, "b bold"), (p) => { p.ink(oval(34, 34, 20), "a bold"); p.ink(curve([25, 38], [34, 47], [43, 38]) + line(27, 28, 27, 30) + line(41, 28, 41, 30), "a bold") }, (p) => { p.ink(oval(34, 34, 20), "bold"); p.ink(curve([25, 45], [34, 38], [43, 45]) + line(27, 28, 27, 30) + line(41, 28, 41, 30), "bold") },
  (p) => { p.ink(oval(34, 34, 19), "b bold"); p.ink(line(26, 24, 34, 34) + line(42, 24, 34, 34) + line(34, 34, 34, 47) + line(27, 38, 41, 38), "b") }, (p) => { p.ink(rect(12, 18, 44, 26) + poly([22, 44], [18, 55], [32, 44]), "a bold"); p.ink(line(20, 28, 48, 28) + line(20, 36, 40, 36), "a") }, (p) => { man(p, 24, 56, 44, ""); man(p, 46, 56, 44, "") }, (p) => { p.ink(rect(16, 10, 36, 48), "bold"); p.ink([20, 32, 44].map((y) => rect(22, y - 2, 7, 7) + line(34, y + 2, 47, y + 2)).join("")) },
]

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const n = THINGS.length, order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] }
  let got = []
  host.innerHTML = `<h2>想知道两个人过得好不好，先问哪三样？</h2><p class="lead">一万一千多对伴侣，填过几千道题。电脑从里面挑最有用的来猜「他们对这段关系有多满意」。你也挑三张。</p><div class="dozen" role="group" aria-label="十二张卡">${order.map((i) => `<button type="button" data-i="${i}" aria-pressed="false">${draw(68, 66, PIC[i])}<span>${THINGS[i][0]}</span></button>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" disabled>就这三张</button></div>`
  const show = () => { $$(".dozen button", host).forEach((b) => b.setAttribute("aria-pressed", got.includes(+b.dataset.i))); $("#ok", host).disabled = got.length !== 3 }
  $$(".dozen button", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i; got = got.includes(i) ? got.filter((x) => x !== i) : got.length < 3 ? [...got, i] : got; show() }))
  $("#ok", host).onclick = () => { addRun(S, save, { id: "good", at: new Date().toISOString(), got }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)?.got, k = g ? g.filter((i) => THINGS[i][1] >= 69).length : 0
  host.innerHTML = `<h2>${!g ? "最管用的，多半是「我觉得我们怎么样」" : k === 3 ? "三张都押中了常用的那几样" : k ? `三张里，有 ${k} 张是电脑常用的` : "你挑的三张，电脑都不太用"}</h2><div class="wide" id="me"></div><p class="lead">${tag("data")} 数字是「中选率」：量过这一样的数据里，有几成真的拿它来猜。它说的是有没有用，不是用处有多大。${g ? "最右边的圆点是你挑的。" : ""}</p><h3>两组各自能说清多少</h3><div class="wide" id="how"></div><p class="lead">2020 年，43 份数据合起来。两个人之间的事，比一个人自己的事管用一倍。以后会变好还是变坏，几乎猜不到。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再挑一次" : "先去挑三张"}</button></div>`
  const list = THINGS.map((x, i) => [...x, i]).sort((a, b) => b[1] - a[1])
  chart($("#me", host), ctx, (w) => { const row = 40, H = 34 + list.length * row, r = w - 52, x = (v) => 12 + (v / 100) * (r - 12); return plot(w, H, T(12, 18, "青：两人之间", "hand a", "start") + T(w - 12, 18, "橙：一个人自己", "hand b", "end") + list.map(([n, v, c, i], k) => { const y = 34 + k * row, on = g?.includes(i); return `<rect class="bar ${c ? "a" : "b"}" x="12" y="${y + 21}" width="${x(v) - 12}" height="9"/>` + T(12, y + 15, n, "hand", "start") + (on ? D(w - 14, y + 25, 6, "b") : "") + T(x(v) + 8, y + 31, v + "%", "hand " + (c ? "a" : "b"), "start") }).join(""), list.map(([n, v]) => `${n} ${v}%`).join("，")) })
  chart($("#how", host), ctx, (w) => rows(w, [{ name: "两人之间的感受", v: 0.45, c: "a", say: "45%" }, { name: "自己的性格和处境", v: 0.21, c: "b", say: "21%" }, { name: "以后会怎么变", v: 0.05, c: "soft", say: "最多 5%" }], { gap: 50, axis: "说清了几成差别", label: "45%、21%、最多 5%" }))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：挑对了人，或者两个人处得好">
  ${part("ga", (p) => { p.wash(disc(0, -48, 26, 58), "b"); p.ink([[-36, -92, -28, -84], [36, -92, 28, -84], [0, -118, 0, -108]].map((q) => line(...q)).join(""), "b bold") })}
  ${part("me", (p) => man(p, 0, 0, 104, "b bold"))}${["x0", "x1", "x2"].map((id) => part(id, (p) => man(p, 0, 0, 104, "bold"))).join("")}
  ${["h0", "h1", "h2"].map((id) => part(id, (p) => heart(p, 0, 0, 1.2, "b bold"))).join("")}
  ${part("ya", (p) => man(p, 0, 0, 104, "bold"))}${part("yb", (p) => man(p, 0, 0, 104, "bold"))}
  ${part("br", (p) => { p.ink(curve([0, 0], [60, -34], [120, 0]) + curve([0, 8], [60, -24], [120, 8]) + [20, 40, 60, 80, 100].map((x) => line(x, -34 * Math.sin((Math.PI * x) / 120) * 0.98, x, 10 - 32 * Math.sin((Math.PI * x) / 120))).join(""), "a bold") })}${part("hb", (p) => heart(p, 0, 0, 1.2, "a bold"))}
  <text class="m b" id="nA" x="240" y="286">人好，跟谁都好</text><text class="m a" id="nB" x="240" y="286">好不好，在两个人中间</text>
  <g id="bars">${[["r1", 70, "两人之间", "a"], ["r2", 146, "自己的性格和处境", "b"], ["r3", 222, "两样一起放进去", ""]].map(([id, y, n, c]) => `<text class="m" x="60" y="${y - 12}" style="text-anchor:start">${n}</text><rect id="${id}" class="bar ${c || "off"}" x="60" y="${y}" width="1" height="26"/><text class="m ${c}" id="v${id}" x="70" y="${y + 20}" style="text-anchor:start"></text>`).join("")}</g></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const A = fade(t, 0.2, 0.8, 10), B = fade(t, 10.8, 11.4, 17.6), step = mix(t, 5.4, 6.4) + mix(t, 7.4, 8.4)
  const X = 70 + 130 * step
  put(q, "me", X, 246, A); put(q, "ga", X, 246, A * fade(t, 3.6))
  for (let i = 0; i < 3; i++) { put(q, "x" + i, 124 + 130 * i, 246, A); put(q, "h" + i, 98 + 130 * i, 108, A * fade(t, [4.2, 6.4, 8.4][i])) }
  put(q, "ya", 150, 246, B); put(q, "yb", 330, 246, B); put(q, "br", 180, 196, B * mix(t, 12, 13.4)); put(q, "hb", 240, 118, B * fade(t, 13.8))
  put(q, "nA", 0, 0, A * fade(t, 3.8)); put(q, "nB", 0, 0, B * fade(t, 11.4)); put(q, "bars", 0, 0, fade(t, 18.2))
  ;[["r1", 45, 19], ["r2", 21, 21], ["r3", 46, 23.6]].forEach(([id, v, a]) => { const k = mix(t, a, a + 1.2), W = 6.6 * v * k; q("#" + id).setAttribute("width", Math.max(1, W).toFixed(1)); const n = q("#v" + id); n.setAttribute("x", (70 + W).toFixed(1)); n.textContent = k > 0.02 ? Math.round(v * k) + "%" : "" })
}
function step3(host, ctx) {
  host.innerHTML = `<h2>挑对了人，还是处得好？</h2><div id="film"></div>${fold("理想标准为什么垫底", `<p>「心里的理想标准」只中选一成。它问的是人心里那张单子，不问眼前这个人像不像。</p><p>前一题讲过，像不像单子也只有一点点用。两题对得上。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "有人过得好，有人过得不好。差在哪儿？" }, { t: 3.4, cap: "第一种解释：差在人。脾气好、过得顺的人，换谁都能过得好。" }, { t: 10.4, cap: "第二种解释：差在中间。同一个人，和不同的人能搭出不同的桥。" }, { t: 17.8, cap: "怎么分？两样各猜一次，再合在一起猜，看谁多出来的有用。" }, { t: 21, cap: "两人之间 45%，自己这边 21%。" }, { t: 23.4, cap: "合在一起也就 46% 左右。已经知道两人之间怎样，再知道性格，几乎没有多出来的。" }, { t: 28, cap: "性格不是没用，多半已经化进了相处里。可是 45% 也别全信，下一步拆开看。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let r2 = 45, stay = 80, k0 = 50
  const pts = (w) => { const v = r2 / 100, r = Math.sqrt(v), c = cloud(r, 160), H = 250, l = 26, R = w - 14, b = 214, X = (a) => l + ((a + 3) / 6) * (R - l), Y = (a) => b - ((a + 3) / 6) * (b - 14), s = Math.sqrt(1 - v), ln = (d) => [[X(-3), Y(-3 * r + d)], [X(3), Y(3 * r + d)]]; return plot(w, H, L(l, 10, l, b) + L(l, b, R, b) + P([...ln(s), ...ln(-s).reverse()], "band", true) + c.map(([x, y]) => D(X(Math.max(-3, Math.min(3, x))), Y(Math.max(-3, Math.min(3, y))), 3, "a")).join("") + P(ln(0), "b bold") + T(R, 236, "猜的", "soft", "end") + T(l + 6, 22, "真的", "soft", "start") + T(R - 4, b - 12, `误差小 ${pct(shrink(v), 0)}`, "hand b", "end"), `说清 ${r2}% 的差别，猜错的幅度小 ${pct(shrink(v), 0)}`) }
  const same = (w) => { const H = 210, l = 14, R = w - 14, x = (v) => l + (v / 0.8) * (R - l); return plot(w, H, T(l, 24, "自己填的，猜自己", "hand", "start") + `<rect class="bar a" x="${l}" y="34" width="${x(0.387) - l}" height="30"/><rect class="bar b" x="${x(0.387)}" y="34" width="${x(0.671) - x(0.387)}" height="30"/>` + T(x(0.671) + 8, 56, "0.67", "hand", "start") + T(l, 104, "对方填的，猜自己", "hand", "start") + `<rect class="bar a" x="${l}" y="114" width="${x(0.387) - l}" height="30"/>` + T(x(0.387) + 8, 136, "0.39", "hand", "start") + T(l, 184, "橙：同一个人答两边多出来的", "hand b", "start"), "自己填的相关 0.67，对方填的 0.39") }
  const delta = (w) => { const H = 232, l = 46, R = w - 16, b = 178, x = (v) => l + v * (R - l), y = (v) => 14 + (1 - v) * (b - 14), s = stay / 100, g = gain(0.9, s), list = Array.from({ length: 46 }, (_, i) => i * 0.02); return plot(w, H, L(l, 10, l, b) + L(l, b, R, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end") + T(x(v), b + 22, v, "soft", v === 1 ? "end" : "middle")).join("") + P(list.map((v) => [x(v), y(gain(0.9, v))]), "a bold") + D(x(s), y(g), 8, "b") + T(Math.min(w - 60, x(s) + 10), y(g) - 12, pct(g, 0), "hand b xl", "middle") + T(R, 224, "两次分数的相关", "soft", "end"), `两次相关 ${s.toFixed(2)}，相减以后只剩 ${pct(g, 0)} 是真的`) }
  const rote = (w) => rows(w, [{ name: "拿来编规则的那 101 人", v: luck(k0, 101), c: "b", say: pct(luck(k0, 101), 0) }, { name: "换 101 个新人", v: 0, c: "a", say: "0" }], { axis: "说清了几成差别", label: `旧人 ${pct(luck(k0, 101), 0)}，新人 0` })
  const time = (w) => rows(w, [{ name: "两人之间，猜现在", v: 0.45, c: "a", say: "45%" }, { name: "两人之间，猜最后一次", v: 0.18, c: "a", say: "18%" }, { name: "自己这边，猜现在", v: 0.21, c: "b", say: "21%" }, { name: "自己这边，猜最后一次", v: 0.12, c: "b", say: "12%" }], { gap: 50, axis: "说清了几成差别", label: "45% 到 18%，21% 到 12%" })
  const steps = [
    { f: "1 − 剩下的误差² = 0.45", s: `${tag("math")} 误差从 1 变成 √(1 − 0.45) = 0.74，只小了两成六。所以「说清 45%」听着像快一半，拿来猜一对具体的人，还是常常猜错。拖一拖。`, side: slide("r", "说清几成差别", 0, 95, 5, 45, "45%") },
    { f: "两边都是自己填的", s: `${tag("data")} 换成对方来填，只说清 15%。开个根号：0.67 对 0.39。一个人今天心情好，两道题都会往高填，自己和自己就更像。当然，自己的感受本来也只有自己最清楚。` },
    { f: `相减以后有多准 = ${frac("0.9 − 两次的相关", "1 − 两次的相关")}`, s: `${tag("math")} 要猜「变化」，得拿第二次减第一次。真东西减掉了，误差却加在一起。每次都量得很准，0.9，两次又很像，0.8，相减后只剩一半是真的。所以变化难猜，一部分是量不准。`, side: slide("s", "两次分数有多像", 0, 90, 1, 80, "0.80") },
    { f: `瞎编 k 道题，也能说清 ${frac("k", "人数 − 1")}`, s: "101 个人，拿 50 道完全无关的题来凑，也能凑出 50%。换一批人就露馅。这项研究一直拿没见过的人来考，45% 是考出来的，不是背出来的。", side: slide("k", "瞎编几道题", 0, 90, 1, 50) },
    { f: "现在还在争什么", s: `${tag("open")} 跟到最后再问，平均过了一年多，45% 掉到 18%。关系以后怎么走，是真的难料，还是问得不对，没有定。几乎全是自己填的问卷，看录像、记每天的事会不会好一些，也还不知道。样本全在西方国家。` },
  ]
  host.innerHTML = `<h2>「说清 45%」是什么意思</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => [pts, same, delta, rote, time][i](w) })
  drag(host, "r", (v) => { r2 = v; redraw() }, (v) => v + "%"); drag(host, "s", (v) => { stay = v; redraw() }, (v) => (v / 100).toFixed(2)); drag(host, "k", (v) => { k0 = v; redraw() })
  exercise($("#ex", host), { q: "说清了 36% 的差别，猜错的幅度小了百分之几？", unit: "%", ok: (v) => Math.abs(v - 20) < 0.3, right: "√(1 − 0.36) = 0.8，所以小了 20%。", wrong: "先算 1 − 0.36，开根号，再看比 1 小了多少。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>现在好不好，看得出；以后变不变，猜不到</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 43 份跟踪数据，29 个实验室，11196 对。平均跟了一年多。</p><p>合起来看，「两人之间」比「自己这边」管用一倍。</p></div></div><p class="lead">可是它只说「连在一起」，没说谁让谁变好。多感激对方，关系就会变好吗？这项研究回答不了。</p>${src(["Joel、Eastwick 等 2020，43 份数据，读了全文的大部分。中选率来自表 2 和表 3，只列了量过十次以上的项目。", "相关 0.67 和 0.39，是我从 45% 和 15% 开根号算的。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "自己说的两人之间", v: 0.45, c: "a", say: "45%" }, { name: "自己的性格和处境", v: 0.21, c: "b", say: "21%" }, { name: "对方说的两人之间", v: 0.15, c: "a", say: "15%" }, { name: "对方的性格和处境", v: 0.05, c: "b", say: "5%" }, { name: "以后的变化", v: 0.05, c: "soft", say: "最多 5%" }], { gap: 50, axis: "说清了几成差别", label: "45%、21%、15%、5%、最多 5%" }))
}

export default {
  id: "good",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "把心里的谢谢说出口", art: (p) => { man(p, 130, 206, 114, "a bold"); p.wash(disc(130, 144, 25, 57), "a"); man(p, 350, 206, 114, "b bold"); p.wash(disc(350, 144, 25, 57), "b"); p.wash(block(166, 38, 150, 62), "a"); p.ink(rect(165, 37, 152, 64) + poly([180, 101], [158, 122], [204, 101]), "a bold"); p.raw('<text class="t a" x="241" y="76">那天谢谢你</text>'); p.ink(line(30, 208, 450, 208), "soft") }, text: "想起一件对方为你做过的具体的事，今天说给他听：哪一天，做了什么，帮到了哪里。对朋友、家人也行。", note: "感激和关系好连在一起，有 43 份数据。说出口能不能让关系变好，这项研究没有试。", ask: "「说清 45% 的差别」，猜一对具体的人时，误差小了多少？", ans: "误差变成 √(1 − 0.45) = 0.74，只小了约两成六。大群人里看得清，单独一对还是常常猜错。" },
}
