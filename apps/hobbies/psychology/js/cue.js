// 听道理，还是看来头
import { CELLS, reasonGap, nameGap } from "./sway.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

// [主张, 有道理的说法, 没道理的说法]
const ITEM = [
  ["食堂早上六点半就该开门", "第一节课七点五十开始，现在开门后要排二十多分钟，很多人空着肚子上课。早开半小时，队伍能分成两拨。", "早一点总比晚一点好。我有个朋友也说，早开门挺好的。"],
  ["教室后排也该装插座", "整天的课有一半要用电脑，电撑不到下午，插座只有前排有。后排装上，就不用抢座位。", "插座这种东西，多一些总归不会错。很多人都喜欢插座。"],
  ["宿舍楼下该放一架公用雨伞", "下雨多半是临时的，走到教学楼要十分钟。扫码借还，丢一把赔一把，花不了多少钱。", "雨伞很实用，颜色也可以做得很好看。别的地方好像也有。"],
  ["图书馆周日该开到十一点", "周日晚上离周一交作业最近，是一周里人最多的时候，九点关门时常常还坐满。只延长这一天，多排一个班就够。", "图书馆是读书的地方，读书是好事，所以开得越久越好。"],
  ["体育馆该改成按小时预约", "现在先到先占，常有人白跑一趟，也有人占着不用。按小时约，过十分钟不来就放出来。", "预约听起来就很现代。我觉得大家应该会习惯的。"],
  ["选课以前该先试听一周", "光看课名很难知道合不合适，开学后退课又空出名额。先听一周，退课的人会少，想上的人也补得进来。", "试听是一种很好的体验，体验总是重要的。"],
  ["快递点晚上该开到九点", "下午六点关门时，很多人还在上课，只能第二天再来，货架就堆满了。晚三小时，当天就能取走。", "快递大家都要拿，晚上也有晚上的气氛。"],
  ["考试周食堂该加一顿夜宵", "考试周自习到十点的人多，校门口又没有吃的。只开一个窗口，卖粥和面，两个人就忙得过来。", "吃饱了心情会好，心情好了一切都好。"],
]
const WHO = ["校园服务研究中心，做了十二年的研究员", "一个来参观的初中生"]
const runs = () => S().runs.filter((r) => r.id === "cue")
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
const mixUp = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const tie = (p, x, y, k, c) => p.at(x, y, k, () => { p.wash("M-12 -34L0 -40L12 -34L6 -24L14 18L0 34L-14 18L-6 -24Z", c); p.ink(poly([-12, -34], [0, -40], [12, -34], [6, -24], [14, 18], [0, 34], [-14, 18], [-6, -24], [-12, -34]) + line(-6, -24, 6, -24), c + " bold") })
const bookish = (p, x, y, k, c) => p.at(x, y, k, () => { p.wash(block(-42, -28, 84, 56), c); p.ink(poly([-44, -30], [0, -22], [44, -30], [44, 26], [0, 34], [-44, 26], [-44, -30]) + line(0, -22, 0, 34), c + " bold"); p.ink([-10, 2, 14].map((d) => line(-34, d - 4, -10, d) + line(10, d, 34, d - 4)).join(""), c) })

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const cells = mixUp([[0, 0], [0, 1], [1, 0], [1, 1], [0, 0], [0, 1], [1, 0], [1, 1]]), order = mixUp([0, 1, 2, 3, 4, 5, 6, 7]), got = [] // [道理弱不弱, 来头小不小]
  host.innerHTML = `<h2>八条建议，你有多同意？</h2><div class="wide">${draw(480, 170, (p) => { bookish(p, 140, 86, 1.25, "a"); tie(p, 340, 86, 1.25, "b"); p.ink(line(240, 24, 240, 148), "soft dash") }, { cls: "go", label: "左边一本书，右边一条领带" })}</div><p class="lead">校园论坛在征求意见。每条写明了是谁提的，读一遍，按自己的想法拖一下就行。</p><div class="row mid"><button type="button" class="main" id="go">开始读</button></div>`
  const ask = () => {
    const k = got.length, [weak, low] = cells[k], it = ITEM[order[k]]
    host.innerHTML = `<h2>${it[0]}</h2><blockquote class="card said"><p>${it[1 + weak]}</p><footer>提出的人：${WHO[low]}</footer></blockquote><div class="gauge"><label for="g">你同意吗？第 ${k + 1} 条，共 8 条</label><input id="g" type="range" min="0" max="100" step="1" value="50"><p><span>完全不同意</span><output>拖一拖</output><span>完全同意</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>${k < 7 ? "下一条" : "看结果"}</button></div>`
    const s = $("#g", host), set = () => { $("output", host).textContent = s.value; $("#ok", host).disabled = false }
    s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
    $("#ok", host).onclick = () => { got.push([weak, low, +s.value, order[k]]); if (got.length < 8) { ask(); $("#g", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "cue", at: new Date().toISOString(), got }); ctx.go(2) } }
  }
  $("#go", host).onclick = () => { ask(); $("#g", host).focus({ preventScroll: true }) }
}

// 两条线：横着是道理强弱，每条线一种来头
const cross = (w, strong, weak, { min, max, ticks, show = (v) => v, head = "", names = ["专家说的", "中学生说的"], H = 232 }) => {
  const l = 46, r = w - 16, b = H - 58, y = (v) => 30 + ((max - v) / (max - min)) * (b - 30), xs = [l + (r - l) * 0.22, l + (r - l) * 0.78]
  return plot(w, H, T((l + r) / 2, 16, head, "hand") + L(l, 24, l, b) + L(l, b, r, b) + ticks.map((v) => T(l - 6, y(v) + 5, show(v), "soft", "end")).join("") + T(xs[0], b + 22, "道理强") + T(xs[1], b + 22, "道理弱") + [0, 1].map((i) => { const c = i ? "b" : "a"; return P([[xs[0], y(strong[i])], [xs[1], y(weak[i])]], c + " bold") + D(xs[0], y(strong[i]), 6.5, c) + D(xs[1], y(weak[i]), 6.5, c) }).join("") + T(l, H - 8, "青：" + names[0], "hand a", "start") + T(r, H - 8, "橙：" + names[1], "hand b", "end"), `${head}，道理强 ${strong.join("、")}，道理弱 ${weak.join("、")}`)
}
const far = { min: -0.8, max: 0.8, ticks: [-0.8, 0, 0.8] }

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)?.got, at = (w, l) => mean(g.filter((x) => x[0] === w && x[1] === l).map((x) => x[2])), s = g ? [at(0, 0), at(0, 1)] : 0, k = g ? [at(1, 0), at(1, 1)] : 0
  const why = g ? (s[0] + s[1] - k[0] - k[1]) / 2 : 0, who = g ? (s[0] + k[0] - s[1] - k[1]) / 2 : 0
  const head = !g ? "事不关己，就看是谁说的" : Math.max(why, who) < 8 ? "道理和来头，都没怎么推动你" : why > who + 8 ? "你多半在听道理" : who > why + 8 ? "你多半在看是谁说的" : "道理和来头，你都看"
  host.innerHTML = `<h2>${head}</h2>${g ? `<p class="reveal">八条都是编的，没有研究员，也没有初中生，里面说的情况也不是真的。</p><div class="wide" id="me"></div><p class="lead">道理强的比弱的多同意 ${Math.round(why)} 分，来头大的比小的多 ${Math.round(who)} 分。每格只有两条，差十来分不算什么。</p>` : ""}<h3>1981 年，告诉大学生要加一场毕业大考</h3><div class="duo"><div id="a"></div><div id="b"></div></div><p class="lead">${tag("data")} 145 人。明年就考，和自己有关，理由强不强最要紧。十年后才考，和自己没关系，就看是谁说的。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再读一次" : "先去读八条"}</button></div>`
  if (g) chart($("#me", host), ctx, (w) => cross(w, s.map(Math.round), k.map(Math.round), { min: 0, max: 100, ticks: [0, 50, 100], head: "你的同意程度", names: ["研究员说的", "初中生说的"] }))
  chart($("#a", host), ctx, (w) => cross(w, CELLS.near.strong, CELLS.near.weak, { ...far, head: "明年就考" })); chart($("#b", host), ctx, (w) => cross(w, CELLS.far.strong, CELLS.far.weak, { ...far, head: "十年后才考" }))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：两条路，或者一条路">
  ${part("base", (p) => { man(p, 52, 176, 92, "bold"); p.ink(oval(420, 136, 31), "bold"); p.raw('<text class="m" x="420" y="143">同意</text>') })}
  ${part("up", (p) => p.ink(curve([84, 118], [150, 74], [250, 62], [340, 78], [386, 112]), "a fat"))}${part("low", (p) => p.ink(curve([84, 152], [150, 196], [250, 208], [340, 194], [386, 160]), "b fat"))}
  ${part("one", (p) => p.ink(line(86, 136, 384, 136), "bold"))}
  ${part("bk", (p) => bookish(p, 0, 0, 0.62, "a"))}${part("ti", (p) => tie(p, 0, 0, 0.72, "b"))}
  ${part("long", (p) => { p.wash(block(-30, -42, 60, 84), "b"); p.ink(rect(-31, -43, 62, 86) + [-30, -18, -6, 6, 18, 30].map((y) => line(-22, y, 22, y)).join(""), "b bold") })}
  ${part("dot", (p) => { p.wash(disc(0, 0, 10), "s"); p.ink(oval(0, 0, 10.6), "bold") })}
  <text class="m a" id="nU" x="236" y="36">上心：走理由这条</text><text class="m b" id="nL" x="236" y="268">不上心：走来头这条</text>
  <text class="m" id="nO" x="236" y="106">哪样好懂，就先用哪样</text><text class="m b" id="nT" x="236" y="268">来头写成满满一页</text><text class="m" id="nR" x="236" y="106">上心的人，才去读那一页</text></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const A = fade(t, 3.4, 4, 11), B = fade(t, 11.6, 12.2), test = mix(t, 18.6, 19.8)
  put(q, "base", 0, 0); put(q, "up", 0, 0, A); put(q, "low", 0, 0, A); put(q, "one", 0, 0, B)
  const u = (k) => { const x = 84 + 302 * k; return [x, 116 - 54 * Math.sin(Math.PI * k)] }, d = (k) => { const x = 84 + 302 * k; return [x, 154 + 54 * Math.sin(Math.PI * k)] }
  put(q, "bk", 236, t < 11.4 ? 62 : 100 + 74 * mix(t, 11.6, 12.4), t < 11.4 ? fade(t, 0.8) : fade(t, 11.6)); put(q, "ti", t < 11.4 ? 236 : 166, t < 11.4 ? 208 : 174, (t < 11.4 ? fade(t, 0.8) : fade(t, 11.6)) * (1 - test))
  put(q, "long", 166, 190, test)
  const k1 = mix(t, 5, 6.8), k2 = mix(t, 7.8, 9.6), k3 = mix(t, 13.6, 16), k4 = mix(t, 24, 26.6)
  const [x, y] = t < 7.3 ? u(k1) : t < 11.2 ? d(k2) : [86 + 298 * (t < 18 ? k3 : k4), 136]
  put(q, "dot", x, y, fade(t, 4.4, 4.8, 10.8) + fade(t, 13, 13.4, 17) + fade(t, 23.4, 24))
  put(q, "nU", 0, 0, fade(t, 3.8, 4.4, 10.8)); put(q, "nL", 0, 0, fade(t, 7.2, 7.8, 10.8)); put(q, "nO", 0, 0, fade(t, 12.4, 13, 22.8)); put(q, "nR", 0, 0, fade(t, 23.4)); put(q, "nT", 0, 0, fade(t, 19.2))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是两条路，还是一条路？</h2><div id="film"></div>${fold("这两种说法叫什么", `<p>第一种书上叫「精细加工可能性模型」，讲两条路：想得多走中心路，想得少走旁边的路。第二种叫「单一模型」，说只有一条路，理由和来头都是证据，差别在懂不懂、费不费力。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "打动人的有两样：说了什么道理，和是谁说的。" }, { t: 3.4, cap: "第一种解释：有两条路。和自己有关，就去想理由。" }, { t: 7.2, cap: "和自己没关系，懒得想，看一眼来头就算了。" }, { t: 11.4, cap: "第二种解释：只有一条路。不上心的时候，哪样好懂就用哪样。来头平时只有一句，所以占了便宜。" }, { t: 18.4, cap: "怎么分？把来头写成满满一页履历，变得难读。" }, { t: 23, cap: "1999 年量出来：反过来了。上心的人才看来头，不上心的看不出来。" }, { t: 27.4, cap: "这一次支持第二种。每次一百来人，两派到现在也没谈拢。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  const n = CELLS.near, f = CELLS.far
  let shift = 0
  const gaps = (w) => rows(w, [{ name: "明年就考：道理", v: reasonGap(n), c: "a", say: "1.11" }, { name: "明年就考：来头", v: nameGap(n), c: "b", say: "0.12" }, { name: "十年后：道理", v: reasonGap(f), c: "a", say: "0.34" }, { name: "十年后：来头", v: nameGap(f), c: "b", say: "0.71" }], { min: 0, max: 1.5, ticks: [0, 0.5, 1], show: (v) => v, axis: "多同意几个散布", gap: 48, label: "明年就考：道理 1.11，来头 0.12；十年后：道理 0.34，来头 0.71" })
  const lines = (w) => { const H = 236, l = 40, r = w - 16, b = 176, y = (v) => 20 + (1.3 - v) / 1.3 * (b - 20), xs = [l + (r - l) * 0.2, l + (r - l) * 0.8], a = [reasonGap(f), reasonGap(n) - shift]; return plot(w, H, L(l, 14, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + P([[xs[0], y(a[0])], [xs[1], y(a[1])]], "b bold") + P([[xs[0], y(a[0])], [xs[1], y(a[0])]], "soft dash") + D(xs[0], y(a[0]), 7, "b") + D(xs[1], y(a[1]), 7, "b") + L(xs[1] + 14, y(a[0]), xs[1] + 14, y(a[1]), "a bold") + T(xs[0], b + 22, "十年后") + T(xs[1], b + 22, "明年就考") + T((l + r) / 2, 226, `差的差 ${(a[1] - a[0]).toFixed(2)}`, "hand a xl"), `差的差 ${(a[1] - a[0]).toFixed(2)}`) }
  const four = (w) => { const H = 200, k = (w - 20) / 2, sq = (x, m, name, c) => { const s = 13, W = m * s; return Array.from({ length: m * m }, (_, i) => `<rect class="bar ${c}" x="${x + (k - W) / 2 + (i % m) * s + 1}" y="${130 - W + Math.floor(i / m) * s}" width="${s - 2}" height="${s - 2}"/>`).join("") + T(x + k / 2, 156, name, "hand") }; return plot(w, H, sq(10, 4, "看清一个差", "a") + sq(10 + k, 8, "看清差的差", "b") + T(w / 2, 190, "一样大的数，要四倍的人", "soft"), "看清差的差要四倍的人") }
  const redo = (w) => rows(w, [{ name: "1983 年，道理强弱", v: 0.59, lo: 0.47, hi: 0.67, c: "a", say: "59%" }, { name: "2016 年重做，道理强弱", v: 0.033, lo: 0.02, hi: 0.048, c: "a", say: "3.3%" }, { name: "1983 年，差的差", v: 0.17, lo: 0.06, hi: 0.29, c: "b", say: "17%" }, { name: "2016 年重做，差的差", v: 0, lo: 0, hi: 0.002, c: "b", say: "0%" }], { min: 0, max: 0.8, ticks: [0, 0.2, 0.4, 0.6, 0.8], axis: "解释了几成差别", gap: 54, label: "道理强弱从 59% 到 3.3%，差的差从 17% 到 0" })
  const figure = (w, i) => [gaps, lines, four, redo, redo][i](w)
  const steps = [
    { f: "先平均，再相减", s: `${tag("math")} 明年就考时：道理的作用 = (0.64 + 0.61) ÷ 2 − (−0.38 − 0.58) ÷ 2 = 1.11。同样算来头，只有 0.12。十年后才考，两个数换了位置：0.34 和 0.71。` },
    { f: "差的差 = 1.11 − 0.34 = 0.77", s: "道理有没有用，要看关不关自己的事。这叫交互作用。线平着，就是没有；越斜，越要看情况。拖一拖，让它平下来。", side: slide("s", "把「明年就考」压低", 0, 1.1, 0.01, 0, "0.00") },
    { f: "两个差再相减，误差也叠起来", s: "一个差用上所有人，人数各占一半。差的差先把人分成两半，每个差的误差平方翻倍，再相减又翻倍，一共四倍。所以要看清同样大的数，得要四倍的人。早年每格不到二十个人，很容易碰巧。" },
    { f: "2365 个人重做，差的差没了", s: `${tag("data")} 换一种分法：爱动脑的人更听道理，不爱动脑的不听。1983 年只有一百多人，很明显。2016 年二十来个实验室一起做，道理强弱还有用，小了很多；「爱动脑的更听道理」看不出来。` },
    { f: "现在还在争什么", s: `${tag("open")} 原来的作者说重做时文章太短，换了做法。九个地方 1219 人再试，差的差又出来了，比原来小得多。2015 年综合 134 个结果，方向大致对。另一派仍说：根本不用两条路。` },
  ]
  host.innerHTML = `<h2>什么叫「要看情况」</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "s", (v) => { shift = v; redraw() }, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "上心的人，好理由比坏理由多得 30 分；不上心的人，多得 10 分。差的差是多少？", unit: "分", ok: (v) => v === 20, right: "30 − 10。要是等于 0，两条线就平行，不用看情况。", wrong: "先各算各的差，再拿两个差相减。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>好理由有用，站得住；什么时候才有用，弱得多</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 1981 年的 145 人，画出了两条路。后来 134 个结果合起来，方向大致对。</p><p>大样本重做时：好理由比坏理由管用，每次都在；「要看上不上心」一次没有，改了做法以后有一点。</p></div></div><p class="lead">所以别说「不上心的人只看来头」。更稳的说法是：好理由对谁都有一点用。</p>${src(["Petty、Cacioppo 和 Goldman 1981，145 人，读了全文。八个平均数从表里读的，和文里的检验对得上。", "Many Labs 3，2016，2365 人，读了全文的大部分。", "Luttrell、Petty 和 Xu 2017 的后续重做，九个地方 1219 人，只读了摘要。", "Carpenter 2015，134 个结果，只读了摘要，摘要没有给效应大小。", "Kruglanski 和 Thompson 1999，读了前三个实验。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "好理由有没有用，1983 年", v: 0.59, c: "a", say: "59%" }, { name: "2016 年，2365 人", v: 0.033, c: "a", say: "3.3%" }, { name: "看不看上心，1983 年", v: 0.17, c: "b", say: "17%" }, { name: "2016 年，2365 人", v: 0, c: "b", say: "0%" }, { name: "改了做法，1219 人", v: 0.0244, lo: 0.006, hi: 0.053, c: "b", say: "2.4%" }], { min: 0, max: 0.8, ticks: [0, 0.2, 0.4, 0.6, 0.8], axis: "解释了几成差别", gap: 54, label: "好理由 59%，3.3%；上不上心 17%，0，2.4%" }))
}

export default {
  id: "cue",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "把名字遮住，再读一遍理由", art: (p) => { p.ink(rect(120, 24, 210, 176), "bold"); p.wash(block(140, 44, 110, 26), "b"); p.ink(rect(138, 42, 114, 30), "b bold"); p.ink([96, 116, 136, 156, 176].map((y, i) => line(142, y, [306, 292, 308, 280, 240][i], y)).join(""), "a bold"); man(p, 408, 206, 116, "bold"); p.ink(line(388, 130, 262, 66), "bold"); p.ink(oval(256, 62, 11, 8), "bold"); p.ink(line(30, 208, 450, 208), "soft") }, text: "要花钱、要转发、要跟着做以前，先遮住是谁说的，只读理由。换成一个陌生人这么说，我还信吗？信，就是理由站得住。", note: "好理由有用这一点有大样本支持。遮名字这个办法是从道理推出来的，没有单独查。", ask: "「差的差」是什么意思？为什么看清它要更多的人？", ans: "先在两种情况里各算一个差，再相减，看作用要不要看情况。误差会叠起来，看清同样大的数，大约要四倍的人。" },
}
