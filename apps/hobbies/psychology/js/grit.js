// 坚毅是新东西吗
import { clear, chance, cloud } from "./use.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "grit")
// 八句都是自己写的。0 仿「坚毅」那类问卷，1 仿「认真」那类
const Q = [["书看到一半变难了，我也会看完", 0], ["活儿没干完，我不会先去玩", 1], ["去年迷上的东西，今年我还在弄", 0], ["交上去以前，我会从头查一遍", 1], ["说好几点到，我就几点到", 1], ["考砸了一次，第二天我照样接着练", 0], ["开了头的事，我会做到底", 1], ["要好几个月的目标，我很少中途换", 0]]
const TWO = ["坚毅", "认真"]
const dots = (w, r, H = 250, n = 170) => { const s = Math.min(w - 20, 300), l = (w - s) / 2, x = (v) => l + ((v + 3) / 6) * s, y = (v) => 8 + (1 - (v + 3) / 6) * (H - 40); return L(l, 8, l, H - 32) + L(l, H - 32, l + s, H - 32) + cloud(6, n, r).map(([a, b]) => D(x(clamp(a, -2.9, 2.9)), y(clamp(b, -2.9, 2.9)), 3.6, "a")).join("") + T(l + s, H - 10, "坚毅的分", "soft", "end") + T(l + 8, 22, "认真的分", "soft", "start") }
let now = null

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= { g: [], done: false }
  const show = (focus) => {
    const i = now.g.length
    if (i < 8) {
      host.innerHTML = `<h2>这句话在量「坚毅」，还是「认真」？</h2><div class="thin" role="img" aria-label="第 ${i + 1} 句，一共 9 步"><u style="width:${(i / 9) * 100}%"></u></div><p class="ask1" id="line" tabindex="-1">${Q[i][0]}</p><div class="either">${TWO.map((n, k) => `<button type="button" data-v="${k}">${n}</button>`).join("")}</div><p class="note">不是问你像不像，是猜这句话来自哪一把尺子。</p>`
      $$("[data-v]", host).forEach((b) => (b.onclick = () => { now.g.push(+b.dataset.v); show(true) }))
    } else {
      host.innerHTML = `<h2 id="line" tabindex="-1">一百多个人，两把尺子都量，会排成哪种样子？</h2><div class="wide" id="c"></div><div class="gauge"><label for="g">一个点是一个人。拖一拖，拖到你觉得像的样子。</label><input id="g" type="range" min="0" max="0.98" step="0.02" value="0"><p><span>毫不相干</span><output>拖一拖</output><span>一模一样</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>就是这样</button></div>`
      let r = 0; const s = $("#g", host), go = chart($("#c", host), ctx, (w) => plot(w, 250, dots(w, r), `两把尺子的分，相关 ${r.toFixed(2)}`)), set = () => { r = +s.value; $("output", host).textContent = r.toFixed(2); $("#ok", host).disabled = false; go() }
      s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
      $("#ok", host).onclick = () => { addRun(S, save, { id: "grit", at: new Date().toISOString(), g: now.g, r }); now = null; ctx.go(2) }
    }
    if (focus) { $("#line", host).focus({ preventScroll: true }); scrollTo(0, 0) }
  }
  show()
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), n = g ? Q.filter(([, k], i) => g.g[i] === k).length : 0
  host.innerHTML = `<h2>${!g ? "两把尺子，量出来几乎是同一批人" : g.r < 0.55 ? "比你想的像得多：相关约 0.66，扣掉误差 0.84" : g.r > 0.92 ? "很像，还没像到一模一样：扣掉误差 0.84" : "你猜得不远：量出来约 0.66，扣掉误差 0.84"}</h2><div class="${g ? "pairs" : "wide"}">${g ? `<div><b>你拖的，${g.r.toFixed(2)}</b><div class="wide" id="c0"></div></div>` : ""}<div>${g ? "<b>扣掉误差，0.84</b>" : ""}<div class="wide" id="c1"></div></div></div><p class="lead">${g ? `八句话，你分对了 ${n} 句，瞎猜是 4 句。${n < 7 ? "分不开很正常，" : "字面上你分得出，"}` : ""}${n < 7 ? "" : "可是"}「开了头的事，我会做到底」是我照认真那类写的，「书看到一半变难了，我也会看完」是照坚毅那类写的。</p><p class="lead">${tag("data")} 2017 年的汇总，66,807 人。回答这一句「很像我」的人，回答那一句也多半「很像我」。</p>${fold("八句话各仿哪一把尺子", `<ol class="eight">${Q.map(([s, k], i) => `<li><b>${s}</b><span>仿${TWO[k]}</span>${g ? `<i>你说${TWO[g.g[i]]}</i>` : ""}</li>`).join("")}</ol>`)}<div class="row mid"><button type="button" class="plain" id="redo">${g ? "再分一次" : "先去分一分"}</button></div>`
  if (g) chart($("#c0", host), ctx, (w) => plot(w, 250, dots(w, g.r), `你拖的样子，相关 ${g.r}`))
  chart($("#c1", host), ctx, (w) => plot(w, 250, dots(w, 0.84), "研究里扣掉误差的样子，相关 0.84"))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const label = (p, x, y, s, c) => { p.wash(block(x - 36, y - 18, 72, 30), c); p.ink(rect(x - 36, y - 18, 72, 30), c + " bold"); p.text(x, y + 4, s, "m " + c) }
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一个练琴的人，先有两个箱子，再变成一个箱子贴两张标签，最后比两条柱子">
  ${part("gr", (p) => p.ink(line(20, 262, 460, 262), "soft"))}
  ${part("me", (p) => { man(p, 84, 260, 118, "a bold"); p.wash(block(112, 200, 62, 14), "s"); p.ink(rect(112, 200, 62, 14) + line(120, 214, 120, 260) + line(166, 214, 166, 260), "bold"); [122, 132, 142, 152, 162].forEach((x) => p.ink(line(x, 200, x, 208))) })}
  ${part("sep", (p) => { p.wash(block(232, 170, 84, 84), "a"); p.ink(rect(232, 170, 84, 84), "a bold"); p.wash(block(350, 170, 84, 84), "b"); p.ink(rect(350, 170, 84, 84), "b bold"); label(p, 274, 146, "认真", "a"); label(p, 392, 146, "坚毅", "b"); p.ink(line(318, 212, 348, 212), "soft bold dash") })}
  ${part("same", (p) => { p.wash(block(270, 160, 124, 94), "a"); p.ink(rect(270, 160, 124, 94), "a bold"); label(p, 296, 134, "认真", "a"); label(p, 376, 134, "坚毅", "b") })}
  ${part("bar", (p) => { p.ink(line(60, 262, 430, 262), "bold"); p.wash(block(120, 126, 80, 136), "a"); p.ink(rect(120, 126, 80, 136), "a bold"); p.wash(block(290, 126, 80, 136), "a"); p.ink(rect(290, 126, 80, 136), "a bold") })}
  ${part("bit", (p) => { p.wash(block(290, 113, 80, 12), "b"); p.ink(rect(290, 113, 80, 12), "b bold") })}
  <text class="m" id="n1" x="160" y="286">只用大五</text><text class="m b" id="n2" x="330" y="286">再加坚毅</text><text class="m a" id="n3" x="160" y="112">约 5.6%</text><text class="m b" id="n4" x="330" y="100">多了 0.5%</text>
  <text class="m b" id="q1" x="240" y="34">两样本事，常常一起长</text><text class="m a" id="q2" x="240" y="34">一样本事，贴了两张标签</text><text class="m" id="q3" x="240" y="34">加上它，成绩猜得更准吗</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.6, 18.2), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), first = t < 17 ? 1 : 1 - fade(t, 17, 17.5)
  put(q, "gr", 0, 0, first); put(q, "me", 0, 0, first); put(q, "sep", 0, 0, A); put(q, "same", 0, 0, B); put(q, "bar", 0, 0, C); put(q, "bit", 0, 0, C * fade(t, 22)); op("n1", C); op("n2", C); op("n3", C); op("n4", C * fade(t, 22)); op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是两样本事，还是一样本事贴了两张标签？</h2><div id="film"></div>${fold("给同一样东西起新名字，常见吗", `<p>常见。心理学里专门有个说法，叫「叮当错误」：叮和当听着不一样，其实是同一只铃铛。</p><p>反过来也有，两样不同的东西用了同一个名字。看到一个新词，先问它和老词差在哪。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "天天练琴、一练好几年的人，作业往往也按时交。" }, { t: 3.6, cap: "第一种解释：坚毅和认真是两样本事，常常一起长。" }, { t: 10.2, cap: "第二种解释：本来就是一样，后来又贴了一张新标签。" }, { t: 17.2, cap: "怎么分？先用老尺子猜成绩，再加上新尺子，看准了多少。" }, { t: 22, cap: "英国 4642 个十六岁的双胞胎：老尺子猜中约 5.6%，加上坚毅只多 0.5%。" }, { t: 27, cap: "要是真有新东西，加进去该多出一大截。只多这么点，更像第二种。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let rel = 0.79, p = 0.95
  const blur = (w) => { const v = Math.min(1, clear(0.66, rel, rel)), l = 16, r = w - 62; return plot(w, 178, [["量出来的相关", 0.66, "a"], ["扣掉两把尺子的抖", v, "b"]].map(([n, q, c], i) => { const y = 26 + i * 72, d = q * (r - l); return T(l, y, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${y + 10}" width="${r - l}" height="28"/><rect class="bar ${c}" x="${l}" y="${y + 10}" width="${d.toFixed(1)}" height="28"/>` + T(r + 8, y + 31, q.toFixed(2), "hand " + c, "start") }).join("") + T(r, 166, "1 就是同一样东西", "soft", "end"), `两把尺子可靠 ${rel.toFixed(2)}，量出来 0.66，扣掉误差 ${v.toFixed(2)}`) }
  const halves = (w) => rows(w, [{ name: "坚毅和认真", v: 0.84, c: "b", say: "0.84" }, { name: "坚毅自己的两半：能使力、不换兴趣", v: 0.6, c: "a", say: "0.60" }], { ticks: [0, 0.5, 1], show: (v) => v, gap: 64, label: "坚毅和认真 0.84，坚毅的两半之间 0.60" })
  const use = (w) => rows(w, [{ name: "认真", v: 0.27, c: "a", say: "0.27" }, { name: "坚毅，合起来算", v: 0.18, c: "b", say: "0.18" }, { name: "其中，能坚持使力", v: 0.26, c: "b", say: "0.26" }, { name: "其中，兴趣一直不变", v: 0.1, c: "b", say: "0.10" }], { max: 0.5, ticks: [0, 0.25, 0.5], show: (v) => v, gap: 50, label: "和成绩的相关：认真 0.27，坚毅 0.18，能坚持使力 0.26，兴趣不变 0.10" })
  const odds = (w) => { const q = chance(p, 2), n = Math.min(20, Math.floor((w - 16) / 15)), s = (w - 16) / n, rowsN = Math.ceil(100 / n), H = rowsN * s, a = Math.round(p * 100), b = Math.round(q * 100); return plot(w, H * 2 + 92, [[a, "平常的人", "a"], [b, "坚毅高一格的人", "b"]].map(([k, name, c], j) => { const y = 24 + j * (H + 42); return T(8, y, `${name}：一百个里 ${k} 个`, "hand " + c, "start") + Array.from({ length: 100 }, (_, i) => D(8 + s / 2 + (i % n) * s, y + 14 + Math.floor(i / n) * s, Math.min(6, s * 0.36), i < k ? c : "off")).join("") }).join(""), `本来 ${a}%，几率翻倍以后 ${(q * 100).toFixed(1)}%`) }
  const teach = (w) => rows(w, [{ name: "数学，四个月以后", v: 0.28, c: "b", say: "0.28" }, { name: "数学，两年半以后", v: 0.18, c: "b", say: "0.18" }, { name: "语文，四个月以后", v: 0.13, c: "a", say: "0.13" }], { max: 0.5, ticks: [0, 0.25, 0.5], show: (v) => v, gap: 50, label: "上过课的班：数学四个月后 0.28，两年半后 0.18；语文四个月后 0.13" })
  const figs = [blur, halves, use, odds, teach]
  const steps = [
    { f: `真的相关 = ${frac("量出来的", "√( 可靠 × 可靠 )")}`, s: `${tag("math")} 两把尺子都在抖，抖会把相关压低。量出来 0.66，两把尺子的可靠都是 0.79，除一下是 0.84。尺子越不可靠，压得越狠。拖到 1，就是量出来多少算多少。`, side: slide("rel", "两把尺子有多可靠", 0.66, 1, 0.01, 0.79, "0.79") },
    { f: "坚毅自己的两半，还没这么像", s: `${tag("data")} 坚毅这把尺子由两半拼成：能坚持使力，兴趣一直不变。这两半之间只有 0.60，比坚毅和认真的 0.84 还低。自己的两半都凑不拢，却和别人家的尺子贴在一起，这就是「它是不是一样新东西」最大的疑点。` },
    { f: "拆开看，管用的是使力那一半", s: `${tag("data")} 和成绩的相关，合起来 0.18，使力 0.26，不换兴趣只有 0.10。已经知道一个人认不认真以后，整把坚毅再加进去几乎没用；只加使力那一半，还能多出一点点。` },
    { f: "「高 99%」，说的是几率", s: `${tag("data")} 有篇有名的论文说，坚毅高一格的军校新生，留下来的可能高 99%。${tag("math")} 那是几率翻倍，不是机会翻倍。几率 = 留下 ÷ 走掉。本来就有 95% 的人留下，几率翻倍也才 97.4%。本来只有五成的话，才会到 67%。`, side: slide("p", "本来有几成人留下", 0.05, 0.95, 0.05, 0.95, "95%") },
    { f: "现在还不清楚的", s: `${tag("open")} 坚持能不能教？土耳其有五十多所小学抽签试过，老师教孩子怎么看待失败，孩子更愿意挑难题，失败了也更肯再来。数学涨了 0.28，两年半以后还剩 0.18。可是教进去的到底是坚毅，还是学习的办法，还没有拆开。` },
  ]
  host.innerHTML = `<h2>两把尺子相关 0.84，还算两样吗</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "rel", (v) => { rel = v; redraw() }, (v) => v.toFixed(2)); drag(host, "p", (v) => { p = v; redraw() }, (v) => Math.round(v * 100) + "%")
  exercise($("#ex", host), { q: "两把尺子的可靠是 0.64 和 0.81，量出来相关 0.54。扣掉误差是多少？", ok: (v) => Math.abs(v - 0.75) < 0.006, right: "√(0.64 × 0.81) = 0.72，0.54 ÷ 0.72 = 0.75。", wrong: "先算两个可靠相乘再开根号，再用 0.54 去除。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>名字是新的，东西大半是老的</h2><div class="verdict">${stamp("redo")}<div><p><b>「坚毅是一样新本事」</b></p><p>${tag("data")} 和认真 0.84。2020 年 1246 个美国高中生里，使力那一半和认真是 0.87，作者说这就是换了个名字。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「能坚持的人走得更远」</b></p><p>${tag("data")} 11,258 个军校新生，头一个夏天很苦，坚毅高的更少退出，聪明和体力反而看不出。可是到了课堂成绩，聪明 0.41，坚毅只有 0.07。看是哪一种「远」。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「半路换兴趣的人没出息」</b></p><p>${tag("data")} 不换兴趣和成绩只有 0.10，一碰到认真就没了。</p></div></div>${src(["Credé 等 2017，读了大部分。88 批人，66,807 人，584 个数。0.95 变 0.975 的例子也是他们举的。", "Rimfeld 等 2016，英国双胞胎，读了大部分。「老尺子」是大五全部五样。", "Ponnock 等 2020，读了大部分。", "Duckworth 等 2019，军校九届新生，读了大部分。没有同时量大五，所以比不出坚毅和认真谁更管用。", "土耳其的教学研究，Alan 等，只读了摘要和一篇介绍。", "认真的 0.27 来自另一篇汇总，Mammadov 2022。"])}`
}

export default {
  id: "grit",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "换兴趣不丢人，手上这件使力就好", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); p.ink(curve([60, 204], [120, 160], [170, 176], [236, 116], [300, 132]), "soft bold dash"); [[60, 204, "bold"], [150, 172, "bold"]].forEach(([x, y, c]) => man(p, x, y, 48, c)); p.wash("M250 206L330 92L372 140L410 206Z", "b"); p.ink(poly([250, 206], [330, 92], [372, 140], [410, 206]), "b bold"); man(p, 306, 124, 62, "a bold"); p.ink(line(330, 92, 330, 56) + poly([330, 56], [360, 64], [330, 74]), "b bold"); p.ink(curve([276, 96], [268, 84], [272, 74]) + curve([290, 80], [286, 70], [292, 60]), "a") }, text: "正在做的事里挑一件，今天遇到第一个卡住的地方，再多试一次才停。至于去年喜欢画画、今年喜欢下棋，不用觉得自己没长性。", note: "「使力管用、不换兴趣没多大用」来自那次汇总，「再多试一次」是我的建议。", ask: "一家公司卖「抗压力」测试，和「情绪平稳」的老测试相关 0.85。该问它什么？", ans: "问它：已经用了老测试以后，加上你的，能多猜中多少？多不出来，就是贴了张新标签。" },
}
