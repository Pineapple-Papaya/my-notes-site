// 你有几成把握
import { TEN, inside, atLeast, binom, wide, loosen, fine } from "./guess.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "range")
const SHORT = ["港珠澳大桥", "莫高窟洞窟", "三峡坝顶", "西宁到拉萨", "第一颗卫星", "水星一圈", "到月亮", "木星自转", "本草纲目", "一户几人"]
const ASKS = ["港珠澳大桥全长多少公里", "莫高窟现存多少个洞窟", "三峡大坝的坝顶有多少米长", "西宁到拉萨的铁路有多少公里", "中国第一颗人造卫星重多少公斤", "水星绕太阳一圈要多少天", "地球到月亮，平均多少万公里", "木星自己转一圈要多少小时", "《本草纲目》里收了多少种药", "2020 年，平均一户多少人"]
const num = (s) => parseFloat(String(s).replace(/[,，\s]/g, "")), hitsOf = (g) => TEN.filter((q, i) => inside(g.box[i], q[2])).length

// ---------- 1 先做 ----------
let box = null
function step1(host, ctx) {
  box ??= []
  const k = box.length, q = TEN[k]
  host.innerHTML = `<h2>${ASKS[k]}？</h2><p class="lead">不用猜准。写一小一大两个数，让你有九成把握：真的答案在中间。</p><form class="span1"><div class="ends"><label>从<input id="lo" inputmode="decimal" autocomplete="off" size="7"></label><label>到<input id="hi" inputmode="decimal" autocomplete="off" size="7"></label><span>${q[1]}</span></div><p class="out" aria-live="polite"></p><div class="row mid"><button type="submit" class="main">${k < 9 ? "九成把握，下一个" : "九成把握，看结果"}</button></div></form><div class="thin"><u style="width:${k * 10}%"></u></div><p class="mark">第 ${k + 1} 个，一共 10 个。宽一点、窄一点都随你</p>`
  $("form", host).onsubmit = (e) => {
    e.preventDefault()
    const a = num($("#lo", host).value), b = num($("#hi", host).value)
    if (!(a >= 0) || !(b >= 0) || b > 1e12) { $(".out", host).textContent = "两头都要写一个数。"; return }
    box.push([Math.min(a, b), Math.max(a, b)])
    if (box.length < 10) { step1(host, ctx); $("#lo", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "range", at: new Date().toISOString(), box }); box = null; ctx.go(2) }
  }
}

// ---------- 2 你的结果 ----------
const DEMO = [[30, 60], [100, 400], [1500, 3000], [800, 1500], [50, 300], [200, 400], [30, 50], [10, 30], [300, 1000], [3, 4]]
function ten(w, g) {
  const l = 14, r = w - 14, m = w / 2, gap = 50, H = 10 * gap + 34, lim = Math.log(6), x = (v) => clamp(m + (Math.log(Math.max(v, 1e-9)) / lim) * (r - m), l, r)
  return plot(w, H, L(m, 6, m, H - 28, "soft dash") + TEN.map((q, i) => { const y = 38 + i * gap, [a, b] = g[i], c = inside(g[i], q[2]) ? "a" : "b", s = x(a / q[2]), e = Math.max(x(b / q[2]), s + 3), nm = i === 6 ? "38.44 万" : q[2]; return T(l, y - 14, SHORT[i], "hand", "start") + T(r, y - 14, `真的 ${nm}`, "soft", "end") + L(s, y, e, y, c + " fat") + L(s, y - 7, s, y + 7, c + " bold") + L(e, y - 7, e, y + 7, c + " bold") + D(m, y, 4.5, c === "a" ? "a" : "") }).join("") + T(m, H - 8, "真的答案", "soft"), TEN.map((q, i) => `${SHORT[i]} ${inside(g[i], q[2]) ? "打中" : "没打中"}`).join("；"))
}
function bars(w, k) { // 真有九成时，打中几段的机会
  const l = 12, r = w - 12, b = 150, s = (r - l) / 11
  return plot(w, 190, L(l, b, r, b) + Array.from({ length: 11 }, (_, i) => { const v = binom(10, i, 0.9), hh = v * 290, x = l + s * (i + 0.5); return `<rect class="bar ${i === k ? "b" : "a"}" x="${(x - s * 0.36).toFixed(1)}" y="${(b - Math.max(1.5, hh)).toFixed(1)}" width="${(s * 0.72).toFixed(1)}" height="${Math.max(1.5, hh).toFixed(1)}"/>` + T(x, b + 20, i, i === k ? "hand b" : "soft") + (i >= 8 ? T(x, b - hh - 8, `${Math.round(v * 100)}%`, "soft") : "") }).join("") + (k == null ? "" : T(l + s * (k + 0.5), k >= 8 ? 14 : b - Math.max(8, binom(10, k, 0.9) * 290) - 10, "你", "hand b")) + T(l, b + 38, "打中几段", "soft", "start"), `真有九成把握时，打中九段以上的机会 74%${k == null ? "" : `，你打中 ${k} 段`}`)
}
function step2(host, ctx) {
  const g = runs().at(-1), k = g ? hitsOf(g) : null, less = k == null ? 0 : 1 - atLeast(10, k + 1, 0.9)
  const say = k == null ? "" : k >= 9 ? "九成把握，差不多就该打中九段。你画的宽度正合适，或者还宽了一点。" : k === 8 ? "八段也不奇怪：真有九成把握的人，约四次里有一次只打中八段或更少。" : `要是每段真有九成把握，只打中 ${k} 段或更少的机会${less < 0.001 ? "不到千分之一" : less < 0.01 ? "不到百分之一" : `是 ${(less * 100).toFixed(less < 0.1 ? 1 : 0)}%`}。段画窄了。`
  host.innerHTML = `<h2>${!g ? "十段里常常只打中三到七段" : `十段里，打中 ${k} 段`}</h2><div class="wide" id="c"></div>${g ? "" : '<p class="mark low">这十段是示意，不是真人的</p>'}<p class="lead">虚线是真的答案，每一段是${g ? "你" : "一个人"}画的范围。绿的盖住了答案，橙的没盖住。</p><div class="wide" id="b"></div><p class="lead">${tag("math")} 每段真有九成把握时，打中九段以上的机会是 74%，只打中六段以下的只有 1.3%。${say}</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再画十段" : "先去画一画"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => ten(w, g?.box ?? DEMO)); chart($("#b", host), ctx, (w) => bars(w, k))
  $("#redo", host).onclick = () => { box = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "range"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：只想起最顺的那条路。第二种：写太宽像没说一样。最后换成给每一格分机会">
  ${part("p1", (p) => { man(p, 60, 250, 84, "a bold"); p.ink(line(96, 206, 210, 206) + curve([210, 206], [300, 190], [420, 196]), "a fat"); p.wash(disc(434, 196, 14), "a"); p.ink(oval(434, 196, 15), "a bold") })}
  ${part("p2", (p) => { p.ink(curve([210, 206], [270, 120], [400, 78]) + curve([210, 206], [290, 262], [420, 270]) + curve([250, 150], [300, 70], [330, 50]), "soft bold dash");[[414, 74], [434, 270], [340, 42]].forEach(([x, y]) => p.ink(oval(x, y, 13), "soft")) })}
  <text class="m a" id="a1" x="330" y="180">最顺的那条</text><text class="m" id="a2" x="200" y="80">还有别的路</text>
  ${part("q1", (p) => { man(p, 80, 262, 96, "b bold"); man(p, 400, 262, 96, "bold"); p.ink(rect(44, 60, 240, 78), "b bold"); p.ink(line(90, 138, 84, 162), "b bold") })}
  <text class="m b" id="b1" x="164" y="98">1 公里到 10 万公里</text><text class="m b" id="b2" x="164" y="128">肯定在里面</text><text class="m" id="b3" x="396" y="148">这不等于没说吗</text>
  ${part("r0", (p) => p.ink(line(40, 236, 440, 236), "bold"))}
  ${[14, 40, 96, 128, 84, 34, 12].map((v, i) => part("r" + (i + 1), (p) => { p.wash(block(50 + i * 56, 236 - v, 46, v), i > 1 && i < 5 ? "b" : "a"); p.ink(rect(50 + i * 56, 236 - v, 46, v), i > 1 && i < 5 ? "b bold" : "a bold") })).join("")}
  <text class="m" id="c1" x="240" y="272">每一格都要问到，机会加起来一百</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 9, 9.6), B = fade(t, 10, 10.6, 16.8), C = fade(t, 17.8, 18.4)
  put(q, "p1", 0, 0, A); op("a1", A); put(q, "p2", 0, 0, A * fade(t, 5)); op("a2", A * fade(t, 5.4)); put(q, "q1", 0, 0, B); op("b1", B); op("b2", B); op("b3", B * fade(t, 13)); put(q, "r0", 0, 0, C); op("c1", C)
  for (let i = 1; i <= 7; i++) put(q, "r" + i, 0, 0, C * fade(t, 18.2 + i * 0.45))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是想得太顺，还是不想说得太宽？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>要是「想得太顺」，逼着人把别的可能一个个看过，段就该变宽，打中的也该变多。</p><p>要是「不想说得太宽」，那么自己心里其实知道没把握，只是写出来的那段窄。换成押注或者打分，把握就该降下来。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：脑子里先冒出最顺的那个答案。" }, { t: 4.6, cap: "别的可能没去想，就当成没有，段自然画窄了。" }, { t: 9.8, cap: "第二种解释：段画得很宽，虽然对，可是像没说一样。" }, { t: 13, cap: "人想说点有用的，宁可窄一点，冒一点错的险。" }, { t: 17.6, cap: "换个问法：把范围切成小格，每格分一点机会。" }, { t: 23, cap: "每一格都得看一眼，拼出来的范围就变宽了。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let hit = 0.54, k = 1, say = 0.9, real = 0.6
  const bell = (w) => { const f = wide(hit), l = 14, r = w - 14, b = 160, x = (z) => l + ((z + 3) / 6) * (r - l), y = (z) => b - 130 * Math.exp((-z * z) / 2), arc = (z, c) => `<path class="area ${c}" d="M${x(-z).toFixed(1)} ${b}${Array.from({ length: 61 }, (_, i) => { const u = -z + (i / 60) * 2 * z; return `L${x(u).toFixed(1)} ${y(u).toFixed(1)}` }).join("")}L${x(z).toFixed(1)} ${b}Z"/>`; return plot(w, 240, arc(1.645 * f, "b") + P(Array.from({ length: 121 }, (_, i) => { const u = -3 + i / 20; return [x(u), y(u)] }), "bold") + L(l, b, r, b) + L(x(-1.645), b + 16, x(1.645), b + 16, "a fat") + T(w / 2, b + 38, "九成该有这么宽", "hand a") + L(x(-1.645 * f), b - 6, x(1.645 * f), b - 6, "b fat") + T(w / 2, 232, `画的只有 ${Math.round(f * 100)}% 那么宽`, "hand b xl"), `打中 ${Math.round(hit * 100)}% 的段，宽度是该有的 ${Math.round(f * 100)}%`) }
  const grow = (w) => { const l = 44, r = w - 20, b = 184, x = (v) => l + ((v - 1) / 4) * (r - l), y = (v) => b - v * 160, p = loosen(hit, k); return plot(w, 240, L(l, y(1), l, b) + L(l, b, r, b) + [0, 0.5, 0.9].map((v) => T(l - 6, y(v) + 5, Math.round(v * 100) + "%", "soft", "end")).join("") + L(l, y(0.9), r, y(0.9), "soft dash") + P(Array.from({ length: 81 }, (_, i) => [x(1 + i / 20), y(loosen(hit, 1 + i / 20))]), "a bold") + D(x(k), y(p), 8, "b") + [1, 2, 3, 4, 5].map((v) => T(x(v), b + 20, v, "soft")).join("") + T(r, b + 42, "放宽几倍", "soft", "end") + T(clamp(x(k), l + 44, r - 44), y(p) + 34, `${Math.round(p * 100)}%`, "hand b xl"), `放宽 ${k.toFixed(1)} 倍，打中 ${Math.round(p * 100)}%`) }
  const score = (w) => { const l = 44, r = w - 20, b = 184, x = (v) => l + v * (r - l), y = (v) => b - v * 160, v = fine(say, real), best = fine(real, real); return plot(w, 240, L(l, y(1), l, b) + L(l, b, r, b) + [0, 0.5, 1].map((u) => T(l - 6, y(u) + 5, u, "soft", "end")).join("") + P(Array.from({ length: 101 }, (_, i) => [x(i / 100), y(fine(i / 100, real))]), "a bold") + D(x(real), y(best), 6, "a") + D(x(say), y(v), 8, "b") + [0, 0.5, 1].map((u) => T(x(u), b + 20, u * 100 + "%", "soft", u === 1 ? "end" : u ? "middle" : "start")).join("") + T(r, b + 42, "嘴上说几成", "soft", "end") + T(clamp(x(say), l + 60, r - 50), Math.max(20, y(v) - 18), `扣 ${v.toFixed(2)}`, "hand b xl") + T(l + 6, b + 42, `最少扣 ${best.toFixed(2)}`, "hand a", "start"), `真的 ${Math.round(real * 100)}%，说 ${Math.round(say * 100)}%，平均扣 ${v.toFixed(2)}，最少扣 ${best.toFixed(2)}`) }
  const forms = (w) => { const l = 14, r = w - 48, gap = 72, list = [["一个月后的气温，103 人", 0.7379, 0.8835], ["另一个城市的气温，116 人", 0.2917, 0.7391], ["总统哪年当选，334 人", 0.5434, 0.7691]], x = (v) => l + v * (r - l); return plot(w, 252, L(x(0.9), 8, x(0.9), 226, "soft dash") + T(x(0.9), 246, "九成", "soft") + list.map(([n, a, c], i) => { const y = 24 + i * gap; return T(l, y, n, "hand", "start") + `<rect class="bar b" x="${l}" y="${y + 8}" width="${(x(a) - l).toFixed(1)}" height="15"/><rect class="bar a" x="${l}" y="${y + 26}" width="${(x(c) - l).toFixed(1)}" height="15"/>` + T(x(a) + 6, y + 21, `${Math.round(a * 100)}%`, "b", "start") + T(x(c) + 6, y + 39, `${Math.round(c * 100)}%`, "a", "start") }).join("") + T(l, 246, "橙：画一段　绿：分机会", "soft", "start"), "画一段打中 74%、29%、54%；分机会打中 88%、74%、77%") }
  const figs = [bell, grow, score, forms, forms]
  const steps = [
    { f: `窄了多少 = ${frac("你那段的宽", "九成该有的宽")}`, s: `${tag("math")} 假设心里的答案是一座钟形的山，九成要盖住左右各 1.645 格。打中 54% 的人只盖住 0.74 格，宽度是该有的 45%；打中 29% 的，只有 23%。真人的山不一定是钟形，看个大小就好。`, side: slide("hit", "说九成，真打中", 0.1, 0.9, 0.01, 0.54, "54%") },
    { f: "放宽两倍，打中的涨不到两倍", s: `${tag("math")} 从 54% 出发，放宽两倍到 86%，放宽 2.2 倍才到九成。越往两头，山越矮，多盖一截多不了几成。`, side: slide("k", "放宽几倍", 1, 5, 0.1, 1, "1.0 倍") },
    { f: "扣分 = 真 × (1 − 说)² + (1 − 真) × 说²", s: `${tag("math")} 天气预报就能这样打分。真的机会六成，说九成平均扣 0.33，老实说六成扣 0.24。对「说」求导：2 × (说 − 真) = 0，所以最低点永远在「说 = 真」。往两边夸大，都多扣。`, side: slide("say", "嘴上说", 0, 1, 0.05, 0.9, "90%") + slide("real", "真的机会", 0, 1, 0.05, 0.6, "60%") },
    { f: "换个问法，打中的多了", s: `${tag("data")} 三个实验，都要「九成」。直接画一段，打中 74%、29%、54%。把范围切成格、每格分一点机会，再拼成九成的段，打中 88%、74%、77%。` },
    { f: "现在还不清楚的", s: `${tag("open")} 分机会的人真的没那么自信了，还是格子把段撑宽了？有人做了十个实验，说是后一种：人会顺手给「不可能」的格子也分一点，段就宽了；拿别的办法量，把握并没有降下来。` },
  ]
  host.innerHTML = `<h2>窄了几倍，能算出来</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), p100 = (v) => `${Math.round(v * 100)}%`
  drag(host, "hit", (v) => { hit = v; redraw() }, p100); drag(host, "k", (v) => { k = v; redraw() }, (v) => `${v.toFixed(1)} 倍`); drag(host, "say", (v) => { say = v; redraw() }, p100); drag(host, "real", (v) => { real = v; redraw() }, p100)
  exercise($("#ex", host), { q: "真的机会七成，你说「肯定」，也就是十成。平均扣多少分？", ok: (v) => Math.abs(v - 0.3) < 0.005, right: "0.7 × 0 + 0.3 × 1 = 0.30。老实说七成，只扣 0.21。", wrong: "说 = 1，真 = 0.7，代进第三条式子。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>段画窄了，站得住；窄多少，看怎么问</h2><div class="verdict">${stamp("ok")}<div><p><b>「让人画九成的段，常常盖不住九成」</b></p><p>${tag("data")} 三个实验打中 74%、29%、54%，没有一个到九成。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「人都太自信」</b></p><p>${tag("data")} 同样的事，换个问法就从 54% 变成 77%。题目难不难、怎么问，都会改答案。画窄了，不等于这个人自大。</p></div></div><p class="lead">十段只能看个大概。想知道自己准不准，平时说「七成」的事记下来，攒到几十件再数。</p>${src(["Haran、Moore 和 Morewedge 2010，三个实验，103、116、334 人，读了正文的大部分。", "Hu 和 Simmons 2022，十个实验，读的是稿子的大部分。", "宽度和放宽几倍是我按钟形算的。", "十个答案：港珠澳大桥 55 公里，新闻报道；莫高窟 735 个洞窟，《人民日报》2024；三峡大坝 2309 米，国家网信办网站 2026；西宁到拉萨 1956 公里，新华社 2026；东方红一号约 173 公斤，中新网 2020；水星 88 天、木星 9.9 小时、月亮 38.44 万公里，美国航天局；《本草纲目》1892 种，中国非物质文化遗产网；平均一户 2.62 人，2020 年人口普查。"])}`
}

export default {
  id: "range",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "下次想说「肯定」，先说几成", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 100, 204, 116, "a bold"); p.ink(curve([160, 50], [180, 28], [300, 30], [312, 60], [290, 88], [190, 92]) + curve([160, 50], [160, 76], [176, 90], [140, 112], [190, 92]), "a bold"); p.text(236, 70, "七成吧", "t a"); [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((i) => { const x = 210 + (i % 5) * 46, y = 128 + Math.floor(i / 5) * 42; i < 7 && p.wash(disc(x, y, 15), "a"); p.ink(oval(x, y, 15), i < 7 ? "a bold" : "soft") }) }, text: "「肯定来得及」换成「七成来得及」，自己和别人就都知道要不要留后手。记下你说过的七成，过一阵数一数，十件里是不是真成了七件。", note: "把握打分的算法和天气预报用的是同一种。", ask: "真的机会六成。说九成和老实说六成，平均各扣多少分？为什么老实说扣得最少？", ans: "0.33 和 0.24。扣分是「说」的一条开口向上的曲线，最低点正好在「说 = 真」。" },
}
