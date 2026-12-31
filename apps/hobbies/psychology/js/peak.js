// 多大年纪最多
import { AGES, teen, later, like, topOf, always, teens, both, noGroups, bayes } from "./cause.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "peak" && r.v?.length === AGES.length)
const box = (w, H = 240) => { const l = 16, r = w - 16, b = H - 34; return { H, l, r, b, x: (a) => l + ((a - 10) / 50) * (r - l), y: (v) => b - v * (b - 18), a: (px) => 10 + ((px - l) / (r - l)) * 50, v: (py) => (b - py) / (b - 18) } }
const frame = (g) => L(g.l, g.b, g.r, g.b) + [10, 20, 30, 40, 50, 60].map((a) => T(g.x(a), g.b + 22, a, "soft", a === 60 ? "end" : a === 10 ? "start" : "middle")).join("")
const smooth = (f, g, c) => P(Array.from({ length: 51 }, (_, i) => [g.x(10 + i), g.y(f(10 + i))]), c)
let now = null

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= AGES.map(() => 0.35)
  const v = now
  host.innerHTML = `<h2>多大年纪的人，犯事最多？</h2><p class="lead">数的是被抓到的人。从 10 岁到 60 岁，把点往上或往下拖，画出你猜的样子。只看形状，不用管多少次。</p><div class="wide heave" id="c"></div><div class="row mid"><button type="button" class="main" id="ok">画好了</button></div>`
  const c = $("#c", host); let hold = -1
  const go = chart(c, ctx, (w) => { const g = box(w); return plot(w, g.H, frame(g) + P(AGES.map((a, i) => [g.x(a), g.y(v[i])]), "a bold") + v.map((y, i) => `<circle class="pt a knob" tabindex="0" role="slider" data-i="${i}" aria-label="${AGES[i]} 岁" aria-valuemin="0" aria-valuemax="1" aria-valuenow="${y.toFixed(2)}" cx="${g.x(AGES[i]).toFixed(1)}" cy="${g.y(y).toFixed(1)}" r="10"/>`).join("") + T(g.r, g.b - 8, "岁", "soft", "end"), "你画的线") })
  const set = (i, y) => { v[i] = Math.round(clamp(y, 0, 1) * 20) / 20; go() }
  const at = (e) => { const q = c.getBoundingClientRect(), g = box(Math.round(c.clientWidth)); if (hold < 0) { const a = g.a(e.clientX - q.left); hold = AGES.reduce((k, x, i) => (Math.abs(x - a) < Math.abs(AGES[k] - a) ? i : k), 0) } set(hold, g.v(e.clientY - q.top)) }
  c.onpointerdown = (e) => { hold = -1; c.setPointerCapture(e.pointerId); at(e) }
  c.onpointermove = (e) => { if (hold >= 0) at(e) }
  c.onpointerup = c.onpointercancel = () => { hold = -1 }
  c.onkeydown = (e) => { const i = +(e.target.dataset?.i ?? -1), d = { ArrowUp: 0.05, ArrowDown: -0.05 }[e.key]; if (i < 0 || !d) return; e.preventDefault(); set(i, v[i] + d); $(`[data-i="${i}"]`, c).focus() }
  $("#ok", host).onclick = () => { addRun(S, save, { id: "peak", at: new Date().toISOString(), v }); now = null; ctx.go(2) }
}

// ---------- 2 你的结果 ----------
const two = (v) => (w) => { const g = box(w, 270), k = v && Math.max(...v, 1e-9), up = (f) => (a) => f(a) * 0.86; return plot(w, g.H, frame(g) + smooth(up(teen), g, "b bold") + smooth(up(later), g, "a bold") + (v ? P(AGES.map((a, i) => [g.x(a), g.y((v[i] / k) * 0.86)]), "soft dash bold") : "") + T(g.x(20), 18, "美国从前", "hand b", "start") + T(g.x(35), 18, "台湾", "hand a", "start"), "美国从前在十八岁上下最高，台湾在二十大几到三十出头最高" + (v ? "；虚线是你画的" : "")) }
function step2(host, ctx) {
  const g = runs().at(-1), v = g?.v, flat = v && Math.max(...v) - Math.min(...v) < 0.1, top = v && topOf(v), near = v && (like(v, teen) < like(v, later) ? "美国从前" : "台湾")
  host.innerHTML = `<h2>${!g ? "山顶在哪儿，看你在哪儿数" : flat ? "你画的是平的，真的有一座山" : `你画的山顶在 ${top} 岁上下`}</h2><div class="wide" id="c"></div><p class="lead">${g && !flat ? `虚线是你画的，更像${near}的那一条。` : ""}${tag("data")} 美国 1985 年的男性，18 岁上下最高。台湾的大多数事，要到二十大几、三十出头才最高。</p><p class="lead">同一个地方也会变。美国到了 2019 年，男性的山顶搬到了 27 岁，因为十几岁的人被抓得少多了。</p><p class="note">两条线是照研究里说的样子画的，不是一个点一个点描的。数的是「被抓到」，没被抓到的不在里面。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再画一次" : "先去画一画"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, two(flat ? null : v))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "peak"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const hump = (p, x, c) => { p.ink(curve([x - 62, 232], [x - 30, 214], [x, 128], [x + 34, 200], [x + 96, 230]), c + " bold") }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：脑子还没长好，哪儿都一样。另一种：看这个年纪的人在那个地方过什么日子">
  ${part("hd", (p) => { p.wash(disc(130, 130, 56, 62), "b"); p.ink(oval(130, 130, 57, 63), "bold"); p.ink(curve([92, 118], [104, 92], [126, 104], [148, 88], [168, 116]) + curve([96, 134], [120, 120], [144, 134], [166, 124]), "b bold"); p.ink(line(114, 158, 146, 158)); p.text(130, 226, "还没长好", "m b") })}${part("same", (p) => { p.ink(line(236, 232, 450, 232), "bold"); hump(p, 320, "b"); p.text(343, 262, "哪儿都十几岁", "m b") })}
  ${part("l1", (p) => { man(p, 80, 214, 90, "b bold"); p.ink(rect(130, 76, 90, 46), "b bold"); p.text(175, 106, "满街跑", "m b") })}${part("l2", (p) => { man(p, 290, 214, 90, "a bold"); p.wash(block(330, 60, 116, 78), "a"); p.ink(rect(330, 60, 116, 78), "a bold"); p.text(388, 92, "上课", "m a"); p.text(388, 122, "有人看着", "m a") })}
  ${part("ax", (p) => p.ink(line(30, 232, 450, 232), "bold"))}${part("h1", (p) => { hump(p, 0, "b") })}${part("h2", (p) => { hump(p, 0, "a") })}<text class="m" id="k" x="240" y="288"></text></svg>`
function pose(t, q) {
  const A = fade(t, 0, 0.6, 8.6), B = fade(t, 9.4, 10, 17.4), C = fade(t, 18.2, 18.8)
  put(q, "hd", 0, 0, A); put(q, "same", 0, 0, A * fade(t, 2.4, 3)); put(q, "l1", 0, 0, B); put(q, "l2", 0, 0, B * fade(t, 12, 12.6)); put(q, "ax", 0, 0, C); put(q, "h1", 130, 0, C * fade(t, 18.6, 19.4)); put(q, "h2", 290, 0, fade(t, 20.4, 21.2))
  q("#k").textContent = t > 21.2 ? "山顶不在一个地方" : t > 13 && t < 17.4 ? "毕了业，才没人看着" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是脑子没长好，还是日子不一样？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>脑子怎么长，各地差不多。要是全靠脑子，山顶在哪儿都该是十几岁。所以换个地方看，换个年代看。</p><p>${tag("data")} 2025 年有一篇把各国的都看了一遍：美国以外，多数地方的山顶在十几岁以后，而且摊得更开。</p><p>${tag("open")} 这不是说脑子没关系。冲动、爱冒险，也许各地十几岁都有，只是能不能变成事，要看有没有空子。</p>`)}`
  player($("#film", host), ctx, { dur: 24, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：十几岁的脑子还没长好，管不住自己，哪儿都一样。" }, { t: 9.2, cap: "第二种解释：看这个年纪的人，每天过什么日子。" }, { t: 18, cap: "换个地方看，山顶就搬了家。只靠脑子说不通。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let s1 = 0.05, s2 = 0.3, yr = 0, base = 0.1, m = 3
  const pile = (w) => { const l = 40, r = w - 12, b = 176, x = (a) => l + ((a - 10) / 30) * (r - l), top = 2.4, y = (v) => b - (Math.min(v, top) / top) * 156, A = Array.from({ length: 61 }, (_, i) => 10 + i / 2), line1 = A.map((a) => [x(a), y(always(a, s1))]), line2 = A.map((a) => [x(a), y(both(a, s1, 10, s2, 2))]), join = (p) => p.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L"); return plot(w, 262, `<path class="area b" d="M${join(line2)}L${join([...line1].reverse())}Z"/><path class="area a2" d="M${join(line1)}L${x(40).toFixed(1)} ${b}L${x(10).toFixed(1)} ${b}Z"/>` + L(l, 14, l, b) + L(l, b, r, b) + P(line2, "bold") + P(line1, "a bold") + [0, 1, 2].map((v) => T(l - 7, y(v) + 5, v, "soft", "end")).join("") + [10, 17, 20, 30, 40].map((a) => T(x(a), b + 21, a, a === 17 || a === 30 ? "hand b" : "soft", a === 40 ? "end" : "middle")).join("") + T(r, 22, "平均每人一年几次", "soft", "end") + T(w / 2, 226, `17 岁 ${both(17, s1, 10, s2, 2).toFixed(1)} 次`, "hand b") + T(w / 2, 252, `30 岁 ${both(30, s1, 10, s2, 2).toFixed(1)} 次`, "hand b"), `17 岁 ${both(17, s1, 10, s2, 2).toFixed(2)}，30 岁 ${both(30, s1, 10, s2, 2).toFixed(2)}`) }
  const hundred = (w, a, b, foot, label) => { const s = Math.min(30, (w - 20) / 10), x0 = (w - 10 * s) / 2; return plot(w, 10 * s * 0.72 + 62, Array.from({ length: 100 }, (_, i) => `<circle class="pt ${i < a ? "a" : i < a + b ? "b" : "none9"}" cx="${(x0 + ((i % 10) + 0.5) * s).toFixed(1)}" cy="${(12 + Math.floor(i / 10) * s * 0.72).toFixed(1)}" r="${Math.min(8, s * 0.3).toFixed(1)}"/>`).join("") + T(w / 2, 10 * s * 0.72 + 34, foot, "hand"), label) }
  const who = (w) => hundred(w, 5, yr ? 0 : 30, yr ? "三十岁：还在做的，只剩绿的 5 个" : "十七岁：绿的 5 个，橙的 30 个", yr ? "三十岁：5 个" : "十七岁：35 个")
  const early = (w) => { const v = bayes(base, 0.7, 0.2), n = Math.round(v * 100); return hundred(w, n, 100 - n, `圈出来 100 个，真会一直犯的 ${n} 个`, `底子 ${pct(base, 0)}：圈出来的里头 ${pct(v, 0)} 是真的`) }
  const move = (w) => rows(w, [{ name: "偷车", v: 15, c: "b", say: "15 岁" }, { name: "抢东西", v: 16, c: "b", say: "16 岁" }, { name: "把人打伤", v: 32, c: "a", say: "32 岁" }, { name: "偷东西", v: 37, lo: 35, hi: 39, c: "a", say: "35 到 39 岁" }], { min: 10, max: 60, ticks: [10, 20, 30, 40, 50, 60], show: String, axis: "被抓最多的年纪", label: "偷车 15，抢 16，打伤 32，偷东西 35 到 39" })
  const slice = (w) => { const q = noGroups(m), l = 14, r = w - 14, b = 190, hi = Math.max(...q.lines.flat()), x = (i) => l + (i / 25) * (r - l), y = (v) => b - (v / hi) * 172, col = ["a", "b", "ink9", "a", "b"]; return plot(w, 250, q.lines.map((v) => P(v.map((p, i) => [x(i), y(p)]), "hair9")).join("") + L(l, b, r, b) + q.means.map((v, k) => P(v.map((p, i) => [x(i), y(p)]), col[k] + " fat9")).join("") + [10, 20, 30].map((a) => T(x(a - 10), b + 21, a, "soft", a === 10 ? "start" : "middle")).join("") + T(w / 2, 240, `叫它切成 ${m} 群，它就给你 ${m} 群`, "hand b"), `没有分群的 60 个人，切成 ${m} 群`) }
  const found = (w) => rows(w, [{ name: "从小到大一直有", v: 0.08, lo: 0.05, hi: 0.1, c: "a", say: "不到 10%" }, { name: "只在十几岁那几年", v: 0.25, c: "b", say: "约 25%" }, { name: "这辈子被判过一次", v: 0.35, lo: 0.3, hi: 0.4, c: "soft", say: "30% 到 40%" }], { axis: "男性里占几成", label: "一直有不到 10%，只在十几岁约 25%，被判过 30% 到 40%" })
  const figs = [pile, who, early, move, slice, found]
  const steps = [
    { f: "一座山，可以是两群人叠出来的", s: `${tag("math")} 编一个地方：5% 的人一直每年 10 次，30% 的人只在十几岁每年 2 次。绿的那层一直平平的，山是橙的那层堆出来的。拖一拖两群人各有多少。`, side: slide("s1", "一直有的人", 0, 0.1, 0.01, 0.05, "5%") + slide("s2", "只在十几岁的人", 0, 0.6, 0.05, 0.3, "30%") },
    { f: "平均掉了一半，是谁变了？", s: `${tag("math")} 十七岁 1.1 次，三十岁 0.5 次。看着像人人都收敛了一半，其实绿的 5 个人一次没少，是橙的 30 个人停了。`, side: seg("yr", "看看", ["十七岁", "三十岁"], 0) },
    { f: "那从小就能看出是谁吗？", s: `${tag("math")} 一百个孩子里 10 个会一直犯。拿一把尺去圈，圈得中七成，也会错圈两成。圈出来的里头，只有 28% 是真的。所以不该给孩子贴标签。`, side: slide("base", "真会一直犯的占几成", 0.02, 0.5, 0.01, 0.1, "10%") },
    { f: "换一件事，山顶又搬家", s: `${tag("data")} 美国 2025 年，不同的事山顶差得很远：偷车 15 岁，偷东西已经到了 35 岁往上。所以「犯事最多的年纪」不是一个数，要先问是哪一种事。` },
    { f: "两群人是真的，还是切出来的？", s: `${tag("open")} 这 60 条细线是我编的，底子一个接一个，根本没有分群。可是你要几群，算法就切出几群，还都挺像样。${tag("data")} 2010 年有人就这样试过，说光靠这种算法，证明不了真的有几群。`, side: seg("m", "切成", ["2 群", "3 群", "4 群"], 1) },
    { f: "现在还不清楚的", s: `${tag("data")} 从小跟到大的研究，大多看得到「一直有的」和「只在十几岁的」。${tag("open")} 可是他们是两种人，还是同一条线上的多一点和少一点，还在争。女孩的数，结果还对不齐。` },
  ]
  host.innerHTML = `<h2>线往下走，不一定人人都变了</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), per = (v) => pct(v, 0), press = (id, f) => $$(`[data-seg=${id}]`, host).forEach((b) => (b.onclick = () => { f(+b.dataset.i); $$(`[data-seg=${id}]`, host).forEach((x) => x.setAttribute("aria-pressed", x === b)); redraw() }))
  drag(host, "s1", (v) => { s1 = v; redraw() }, per); drag(host, "s2", (v) => { s2 = v; redraw() }, per); drag(host, "base", (v) => { base = v; redraw() }, per); press("yr", (i) => (yr = i)); press("m", (i) => (m = i + 2))
  exercise($("#ex", host), { q: "一千个孩子里 50 个会一直犯。尺子圈得中七成，错圈两成。圈出来的孩子里，百分之几是真的？", unit: "%", ok: (v) => Math.abs(v - 15.6) < 0.6, right: "圈中 50 × 0.7 = 35 个，错圈 950 × 0.2 = 190 个，35 ÷ 225 = 15.6%。", wrong: "先算圈中几个、错圈几个，再看圈中的占几成。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>有一座山，山顶会搬家</h2><div class="verdict">${stamp("ok")}<div><p><b>「年轻时多，年纪大了就少」</b></p><p>${tag("data")} 先升后降，很多地方都看得到。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「哪儿都是十几岁最多」</b></p><p>${tag("data")} 该改成：美国从前是这样。换个地方、换个年代、换一种事，山顶就不在那儿。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「从小就看得出谁会一直犯」</b></p><p>${tag("math")} 只看得出机会高一点。圈出来的多半是冤枉的，不能拿来贴在一个孩子身上。</p></div></div>${src(["Moffitt 2018，回头看两群人的说法。读了大部分。不到一成、约四分之一、三到四成，都从这篇来，只说男性。", "Steffensmeier 等 2017，台湾和美国。读的是大学的介绍。", "Steffensmeier 等 2025，各国各年代的汇总。只读了摘要。", "Tuttle 2024，美国男性 1985 到 2019。只读了摘要。2025 年各种事的山顶，来自 Tuttle 自己的网志。", "Skardhamar 2010，拿没有分群的数据去试算法。只读了摘要。", "5%、30%、七成、两成这几个数，是我编的，为了看清道理。中国大陆的数我没找到能核对的，没有写。"])}`
}

export default {
  id: "peak",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "平均线往下走，先问是谁停了", art: (p) => { p.ink(line(40, 200, 446, 200) + line(40, 200, 40, 36), "bold"); p.ink(curve([56, 176], [110, 60], [190, 84], [300, 150], [430, 172]), "b fat"); [88, 122, 156, 190].forEach((x, i) => man(p, x, 199, 58, i ? "b" : "a bold")); [350, 384, 418].forEach((x, i) => man(p, x, 199, 44, i ? "dash" : "a bold")); p.text(316, 76, "谁停了？", "m b") }, text: "班里这个月平均迟到少了一半。可能人人都早起了一点，也可能是几个人不迟到了，另外两个照旧。办法完全不一样。", note: "别拿这一题去猜哪个孩子以后会怎样。", ask: "十七岁平均 1.1 次，三十岁 0.5 次。为什么不能说每个人都收敛了一半？", ans: "平均是两群人叠出来的。5% 的人一直每年 10 次，一次没少；另外 30% 的人只在十几岁做，后来全停了。" },
}
