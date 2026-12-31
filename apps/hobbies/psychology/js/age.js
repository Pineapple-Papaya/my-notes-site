// 从二十岁到六十岁
import { LIFE, keep, crowd, top } from "./change.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "age")
const FOUR = [["平稳", "心里越来越稳，还是越来越容易烦？"], ["条理", "越来越有条理，还是越来越随便？"], ["体谅", "越来越体谅人，还是越来越只顾自己？"], ["外向", "越来越爱热闹，还是越来越爱清静？"]]
const AGES = [20, 30, 40, 50, 60]
const box = (w, H = 230) => { const l = 40, r = w - 16, b = H - 32; return { H, l, r, b, x: (a) => l + ((a - 20) / 40) * (r - l), y: (v) => b - ((v + 1) / 2.2) * (b - 12), a: (px) => 20 + ((px - l) / (r - l)) * 40, v: (py) => ((b - py) / (b - 12)) * 2.2 - 1 } }
const frame = (g) => L(g.l, 12, g.l, g.b) + L(g.l, g.b, g.r, g.b) + L(g.l, g.y(0), g.r, g.y(0), "soft dash") + [1, 0, -1].map((v) => T(g.l - 6, g.y(v) + 5, v > 0 ? "+1" : v, "soft", "end")).join("") + AGES.map((a) => T(g.x(a), g.b + 22, a, "soft", a === 60 ? "end" : "middle")).join("")
const real = (k, g) => P(Array.from({ length: 41 }, (_, i) => [g.x(20 + i), g.y(LIFE[k](20 + i))]), "b bold")
let now = null

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= { i: 0, g: FOUR.map(() => [0, 0, 0, 0]) }
  const show = (focus) => {
    const [name, ask] = FOUR[now.i], v = now.g[now.i]
    host.innerHTML = `<div class="thin"><u style="width:${now.i * 25}%"></u></div><h2 tabindex="-1">${ask}</h2><p class="lead">从二十岁到六十岁，一般人的「${name}」会怎么走？把四个点往上或往下拖，觉得不变就别动。</p><div class="wide heave" id="c"></div><p class="mark low">往上是更${name === "条理" ? "有条理" : name === "外向" ? "外向" : name}，一格是一个标准差，大约是中间那人走到前一成半</p><div class="row mid"><button type="button" class="main" id="ok">${now.i < 3 ? "下一条" : "画好了"}</button></div>`
    const c = $("#c", host); let hold = -1
    const go = chart(c, ctx, (w) => { const g = box(w); return plot(w, g.H, frame(g) + P(AGES.map((a, i) => [g.x(a), g.y(i ? v[i - 1] : 0)]), "a bold") + D(g.x(20), g.y(0), 5, "a") + v.map((y, i) => `<circle class="pt a knob" tabindex="0" role="slider" data-i="${i}" aria-label="${AGES[i + 1]} 岁" aria-valuemin="-1" aria-valuemax="1.2" aria-valuenow="${y.toFixed(1)}" cx="${g.x(AGES[i + 1]).toFixed(1)}" cy="${g.y(y).toFixed(1)}" r="11"/>`).join(""), `你画的${name}`) })
    const set = (i, y) => { v[i] = Math.round(clamp(y, -1, 1.2) * 20) / 20; go() }
    const at = (e) => { const q = c.getBoundingClientRect(), g = box(Math.round(c.clientWidth)); if (hold < 0) hold = clamp(Math.round((g.a(e.clientX - q.left) - 30) / 10), 0, 3); set(hold, g.v(e.clientY - q.top)) }
    c.onpointerdown = (e) => { hold = -1; c.setPointerCapture(e.pointerId); at(e) }
    c.onpointermove = (e) => { if (hold >= 0) at(e) }
    c.onpointerup = c.onpointercancel = () => { hold = -1 }
    c.onkeydown = (e) => { const i = +(e.target.dataset?.i ?? -1), d = { ArrowUp: 0.1, ArrowDown: -0.1 }[e.key]; if (i < 0 || !d) return; e.preventDefault(); set(i, v[i] + d); $(`[data-i="${i}"]`, c).focus() }
    $("#ok", host).onclick = () => { if (++now.i < 4) return show(true); addRun(S, save, { id: "age", at: new Date().toISOString(), g: now.g }); now = null; ctx.go(2) }
    if (focus) { $("h2", host).focus({ preventScroll: true }); scrollTo(0, 0) }
  }
  show()
}

// ---------- 2 你的结果 ----------
export const right = (k, end) => (k === "外向" ? end < 0.3 && end > -0.7 : end > 0.2)
function step2(host, ctx) {
  const g = runs().at(-1), n = g ? FOUR.filter(([k], i) => right(k, g.g[i][3])).length : 0
  host.innerHTML = `<h2>${!g ? "三条往上走，一条慢慢往下" : n === 4 ? "四条的方向，你都猜对了" : n ? `四条里，你猜对了 ${n} 条的方向` : "四条的方向都猜反了，很多人也这么想"}</h2><div class="pairs">${FOUR.map(([k], i) => `<div><b>${k}</b><div class="wide" id="c${i}"></div></div>`).join("")}</div><p class="mark">橙线照研究描${g ? "，青线是你画的" : ""}</p><p class="lead">${tag("data")} 2022 年的汇总，276 项研究、二十四万多人。平稳一辈子都在涨；条理二十岁前后涨得最快，五十多岁以后往回落；体谅涨半个标准差左右；外向中年以后慢慢降。</p><p class="note">形状是照论文里的话描的，不是抄他们的图。外向降多少，论文的文字没有写，这里是示意。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再画一次" : "先去画一画"}</button></div>`
  FOUR.forEach(([k], i) => chart($("#c" + i, host), ctx, (w) => { const q = box(w, 190); return plot(w, q.H, frame(q) + (g ? P(AGES.map((a, j) => [q.x(a), q.y(j ? g.g[i][j - 1] : 0)]), "a dash") : "") + real(k, q), `${k}：研究里六十岁比二十岁${LIFE[k](60) > 0 ? "高" : "低"} ${Math.abs(LIFE[k](60)).toFixed(2)}${g ? `，你画的是 ${g.g[i][3]}` : ""}`) }))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const FOLK = [[110, 58], [196, 74], [282, 90], [368, 108]]
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="四个人站在高低不同的台子上，后来台子一起变高">
  ${part("gr", (p) => p.ink(line(40, 262, 440, 262), "soft"))}
  ${FOLK.map(([x, h], i) => part("s" + i, (p) => { p.wash(block(x - 32, 262 - h, 64, h + 80), i % 2 ? "a" : "b"); p.ink(rect(x - 32, 262 - h, 64, h + 80), i % 2 ? "a" : "b") }) + part("m" + i, (p) => man(p, x, 262 - h, 62, "bold"))).join("")}
  <rect x="0" y="264" width="480" height="40" fill="var(--paper)"/>
  ${FOLK.map(([x], i) => `<text class="m" id="n${i}" x="${x}" y="288">第 ${4 - i}</text>`).join("")}
  ${part("up", (p) => p.ink(arrow([440, 236], [440, 150]), "b bold"))}
  <text class="m" id="q0" x="240" y="30">「他还是老样子」</text><text class="m a" id="q1" x="240" y="30">真的一点没变</text><text class="m b" id="q2" x="240" y="30">大家一起变了</text><text class="m" id="q3" x="240" y="30">高低量一次，名次也量一次</text></svg>`
}
export function pose(t, q) {
  const Z = fade(t, -1, -0.5, 3), A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.6), C = fade(t, 17.6, 18.2), up = 46 * (fade(t, 11, 14, 17, 17.6) + fade(t, 19, 22)), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  put(q, "gr", 0, 0); FOLK.forEach((_, i) => { put(q, "s" + i, 0, -up); put(q, "m" + i, 0, -up); op("n" + i, C) }); put(q, "up", 0, 0, Math.max(B, C * fade(t, 19)))
  op("q0", Z); op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>他还是老样子，是没变，还是大家一起变了？</h2><div id="film"></div>${fold("为什么大家一起往上走", `<p>一种说法：工作、伴侣、孩子，一件件逼着人更稳、更有条理。另一种说法：身体和大脑自己在长熟，换个地方也一样。</p><p>现在两边都有证据，谁占多少还没定。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "同学会上，大家说：二十年了，他还是老样子。" }, { t: 3.4, cap: "第一种解释：他真的一点没变，别人也没变。" }, { t: 10.2, cap: "第二种解释：大家都变了，一起往上走，看着就像谁也没动。" }, { t: 17.4, cap: "怎么分？问两个问题。平均高了没有，名次换了没有。" }, { t: 22, cap: "研究里两样都是真的：平均在涨，名次大致不动。" }, { t: 27, cap: "所以「会变」和「不会变」可以同时对，说的不是同一件事。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let up = 1, mess = 0, r = 0.74
  const pair = (w) => { const q = crowd(6, 9, up, mess), H = 262, l = 60, rr = w - 60, y = (v) => 214 - ((v + 2.4) / 6.4) * 200, av = (j) => q.reduce((s, v) => s + v[j], 0) / 9, m0 = av(0), m1 = av(1), c = q.reduce((s, v) => s + (v[0] - m0) * (v[1] - m1), 0) / Math.sqrt(q.reduce((s, v) => s + (v[0] - m0) ** 2, 0) * q.reduce((s, v) => s + (v[1] - m1) ** 2, 0)); return plot(w, H, q.map(([a, b]) => L(l, y(a), rr, y(b), "a") + D(l, y(a), 5, "a") + D(rr, y(b), 5, "a")).join("") + L(l - 14, y(m0), l + 14, y(m0), "b bold") + L(rr - 14, y(m1), rr + 14, y(m1), "b bold") + T(l, 236, "二十岁", "soft") + T(rr, 236, "四十岁", "soft") + T(w / 2, 256, `平均涨 ${(m1 - m0).toFixed(2)}，名次相关 ${c.toFixed(2)}`, "hand b"), `平均涨 ${(m1 - m0).toFixed(2)}，名次相关 ${c.toFixed(2)}`) }
  const five = (w) => { const v = top(r, 0.2), k = Math.round(v * 20), c = Math.min(10, Math.floor((w - 28) / 28)), l = (w - c * 28) / 2 + 14; return plot(w, 170, Array.from({ length: 20 }, (_, i) => D(l + (i % c) * 28, 26 + Math.floor(i / c) * 30, 10, i < k ? "b" : "off")).join("") + T(w / 2, 122, `二十个人里，${k} 个还在前两成`, "hand b") + T(w / 2, 150, "瞎猜是四个", "soft"), `相关 ${r.toFixed(2)}，当年前两成还有 ${Math.round(v * 100)}% 在前两成`) }
  const firm = (w) => { const H = 236, l = 42, rr = w - 16, b = 188, x = (a) => l + (a / 70) * (rr - l), y = (v) => b - v * (b - 12), pts = [[5, 0.087], [15, 0.567], [25, 0.735], [50, 0.82]]; return plot(w, H, L(l, 12, l, b) + L(l, b, rr, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + [5, 15, 25, 50, 70].map((a) => T(x(a), b + 22, a, "soft", a === 70 ? "end" : "middle")).join("") + P(Array.from({ length: 67 }, (_, i) => [x(4 + i), y(Math.max(0, keep(4 + i)))]), "a bold") + pts.map(([a, v]) => D(x(a), y(v), 7, "b") + T(x(a) + (a < 20 ? 12 : 0), y(v) + (a < 20 ? 6 : -14), (v + 1e-9).toFixed(2), "hand b", a < 20 ? "start" : "middle")).join("") + T(rr, b + 42, "年纪", "soft", "end"), "名次稳不稳：五岁 0.09，十五岁 0.57，二十五岁 0.74，五十岁 0.82") }
  const old = (w) => rows(w, [{ name: "隔一年再量", v: 0.036, c: "a", say: "少 0.04" }, { name: "隔五年", v: 0.145, c: "a", say: "少 0.15" }, { name: "隔十年", v: 0.225, c: "a", say: "少 0.23" }, { name: "隔五十年", v: 0.319, c: "b", say: "少 0.32" }], { max: 0.5, ticks: [0, 0.25, 0.5], show: (v) => v, gap: 46, label: "隔一年少 0.04，五年 0.15，十年 0.23，五十年 0.32" })
  const figs = [pair, five, firm, old, firm]
  const steps = [
    { f: "平均变没变，名次变没变", s: `${tag("math")} 一条线是一个人。先只拖第一根：大家一起涨，平均变了，名次相关还是 1。再拖第二根：各走各的，名次才乱。两根互不相干，所以要分开量。`, side: slide("u", "大家一起涨多少", 0, 1.5, 0.1, 1, "1.0") + slide("m", "各走各的有多乱", 0, 1.5, 0.1, 0, "0.0") },
    { f: "相关 0.74，还剩多少人在前面", s: `${tag("math")} 当年最有条理的两成人，过几年再量。相关 0.74 时，约 59% 还在最前面的两成；相关 0.6 时只有一半。听着很稳，其实换了不少人。`, side: slide("r", "名次相关", 0, 0.95, 0.01, 0.74, "0.74") },
    { f: "稳 = 0.826 − 1.249 × e<sup>−0.105 × 年纪</sup>", s: `${tag("data")} 四个橙点是论文给的，189 项研究、十七万八千人。${tag("math")} 线是我照这四个点反推的。小时候名次乱跳，二十五岁以后就差不多定了，再往后几乎不再变稳。这一点和早先「越老越稳」的说法不一样。` },
    { f: "隔得越久，越不像", s: `${tag("data")} 同一群人，隔一年再量，相关少 0.04；隔十年少 0.23；隔五十年少 0.32。掉得越来越慢，像是底下还留着一截不动的。这个「底」，这一层最后一题会再碰到。` },
    { f: "现在还不清楚的", s: `${tag("open")} 这些人大多在欧洲和北美，中国人的曲线是不是也这样，我没找到同样大的汇总。只有三成左右的研究查过：二十岁和六十岁的人，对同一道题的理解一样不一样。要是理解变了，涨的就不全是性格。` },
  ]
  host.innerHTML = `<h2>人人都变和名次不变，可以同时发生</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), one = (v) => v.toFixed(1)
  drag(host, "u", (v) => { up = v; redraw() }, one); drag(host, "m", (v) => { mess = v; redraw() }, one); drag(host, "r", (v) => { r = v; redraw() }, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "五个人的分是 1、2、3、4、5。十年后每人都多了 2 分。前后两次的相关是多少？", ok: (v) => Math.abs(v - 1) < 0.001, right: "是 1。平均从 3 涨到 5，名次一个没换。", wrong: "看名次有没有换。每人加同一个数，散点还在一条直线上。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>会变，也很稳，两句都站得住</h2><div class="wide" id="ev"></div><p class="mark low">一辈子加起来最多变多少，单位是标准差</p><div class="verdict">${stamp("ok")}<div><p><b>「人长大会变得更稳、更有条理」</b></p><p>${tag("data")} 2006 年有过一次大汇总，2022 年换了方法、多了几倍的人再做，平稳和条理的方向都一样。</p></div></div><div class="verdict">${stamp("ok")}<div><p><b>「二十五岁以后，名次大致定了」</b></p><p>${tag("data")} 178,503 人，各个维度都差不多。定的是名次，不是分数。</p></div></div><p class="lead">说的是一大群人的平均。每个人自己的路可以往上，也可以往下。</p>${src(["Bleidorn 等 2022，读了大部分。各维度的曲线只在图里，我读到的是文字：平稳累积近 1.5，条理约 1，体谅和好奇约 0.5。", "条理那条线，是用「二十岁变化 0.20、七十岁 −0.10，每 4.24 年」连起来算的，加起来约 0.8，比论文说的约 1 小一点。", "一起涨的两种说法，来自教科书式的介绍，这次没有补读原文。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "平稳，一路往上", v: 1.5, c: "a", say: "近 1.5" }, { name: "条理，先涨后落", v: 1, c: "a", say: "约 1" }, { name: "体谅，成年以后涨", v: 0.5, c: "b", say: "约 0.5" }, { name: "好奇，年轻时涨，后来落", v: 0.5, c: "b", say: "约 0.5" }], { max: 1.7, ticks: [0, 0.5, 1, 1.5], show: (v) => v, gap: 48, label: "平稳近 1.5，条理约 1，体谅约 0.5，好奇约 0.5" }))
}

export default {
  id: "age",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "说「他变了没有」，先分清是分数还是名次", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); [[70, 40], [112, 60], [154, 82]].forEach(([x, h], i) => { p.wash(block(x - 18, 206 - h, 36, h), i % 2 ? "a" : "b"); p.ink(rect(x - 18, 206 - h, 36, h), i % 2 ? "a" : "b"); man(p, x, 206 - h, 44) }); p.ink(arrow([196, 120], [270, 120]), "bold"); [[312, 72], [354, 92], [396, 114]].forEach(([x, h], i) => { p.wash(block(x - 18, 206 - h, 36, h), i % 2 ? "a" : "b"); p.ink(rect(x - 18, 206 - h, 36, h), i % 2 ? "a" : "b"); man(p, x, 206 - h, 44) }) }, text: "你觉得自己几年没长进，可能只是身边的人也一起长了。换个比法：别和同学比，和两年前的自己比。翻一条两年前的日记或聊天记录，看那时候怎么处理同一件事。", note: "「和两年前的自己比」是我的建议，不是研究里的做法。", ask: "相关是 0.9，能说大家都没变吗？", ans: "不能。相关只管名次。每个人都涨一大截，相关照样可以很高。要另外看平均。" },
}
