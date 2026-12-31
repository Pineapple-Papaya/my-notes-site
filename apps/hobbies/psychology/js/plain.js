// 专家还是公式
import { W, LEARN, plain, fits, pupils, corr, avg } from "./who.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "plain"), CUE = ["考试", "作业", "平时小测"], LV = ["很低", "偏低", "中间", "偏高", "很高"], f2 = (v) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(2)

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { seed: 1 + Math.floor(Math.random() * 1e6), a: [] }
  const all = pupils(now.seed), k = now.a.length, p = all[k]
  host.innerHTML = `<h2 tabindex="-1">看三样成绩，猜以后的平均分</h2><div class="card pupil"><p><b>第 ${k + 1} 个学生</b></p>${CUE.map((c, i) => `<div><span>${c}</span><i><u style="width:${p.x[i]}%"></u></i><b>${p.x[i]}</b></div>`).join("")}</div><div class="row mid five9" role="group" aria-label="以后的平均分在这二十个人里">${LV.map((s, i) => `<button type="button" data-i="${i}">${s}</button>`).join("")}</div><p class="mark">第 ${k + 1} 个，一共 20 个</p><p class="note">学生是编的。凭感觉点，不用算。一条笨公式也在猜，它只会把三样加起来。</p>`
  $$("[data-i]", host).forEach((b) => (b.onclick = () => { now.a.push(+b.dataset.i); if (now.a.length < 20) { step1(host, ctx); $(`[data-i="${b.dataset.i}"]`, host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "plain", at: new Date().toISOString(), seed: now.seed, a: now.a }); now = null; ctx.go(2) } }))
}

// ---------- 2 你的结果 ----------
export const score = (g) => { const p = pupils(g.seed), y = p.map((q) => q.y); return [corr(g.a, y), corr(p.map((q) => avg(q.x)), y)] }
function cloud(w, xs, ys, c, name, r) { // 横着是猜的，竖着是真的
  const l = 14, e = w - 14, b = 190, lo = Math.min(...xs), hi = Math.max(...xs), x = (v) => l + 12 + ((v - lo) / (hi - lo || 1)) * (e - l - 24), y = (v) => b - 10 - ((v - 30) / 70) * (b - 24)
  return plot(w, 244, L(l, 8, l, b) + L(l, b, e, b) + xs.map((v, i) => D(x(v), y(ys[i]), 6, c)).join("") + T(e, b + 20, "猜得高", "soft", "end") + T(l, b + 20, "猜得低", "soft", "start") + T(w / 2, 236, `${name}：相关 ${f2(r)}`, "hand " + c), `${name}，相关 ${f2(r)}`)
}
function step2(host, ctx) {
  const g = runs().at(-1), use = g ?? { seed: 5, a: pupils(5).map((q) => clamp(Math.round((q.x[0] - 50) / 10), 0, 4)) }, p = pupils(use.seed), y = p.map((q) => q.y), [a, b] = score(use), flat = new Set(use.a).size === 1
  host.innerHTML = `<h2>${!g ? "三样加起来，就很难赢" : flat ? "你二十个都点了同一个，比不出来" : a > b + 0.02 ? "这二十个里，你比笨公式准" : a < b - 0.02 ? "这二十个里，笨公式比你准" : "你和笨公式差不多准"}</h2><div class="two2"><div class="wide" id="a"></div><div class="wide" id="b"></div></div>${g ? "" : '<p class="mark low">橙的一边是示意，不是真人的</p>'}<p class="lead">竖着是真的平均分。点越像排成一条往上的线，猜得越准，相关就越靠近 1。只有二十个学生，运气会帮忙，也会捣乱，再来一批可能就换过来。</p><div class="wide" id="c"></div><p class="lead">${tag("data")} 2000 年有人把 136 项研究放在一起，比人的判断和公式：63 项公式明显更准，65 项差不多，8 项人更准。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一批" : "先去猜一批"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#a", host), ctx, (w) => cloud(w, use.a, y, "b", g ? "你" : "示意", a)); chart($("#b", host), ctx, (w) => cloud(w, p.map((q) => avg(q.x)), y, "a", "笨公式", b))
  chart($("#c", host), ctx, (w) => { const l = 14, W = w - 28, seg = [[63, "a", "公式准 63"], [65, "off", "差不多 65"], [8, "b", "人准 8"]]; let x = l; return plot(w, 92, seg.map(([n, c, s], i) => { const ww = (n / 136) * W, o = `<rect class="bar ${c}" x="${x.toFixed(1)}" y="10" width="${(ww - 2).toFixed(1)}" height="36"/>` + T(i === 2 ? w - 14 : x + 2, 72, s, "hand " + (c === "off" ? "" : c), i === 2 ? "end" : "start"); x += ww; return o }).join(""), "公式准 63，差不多 65，人准 8") })
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "plain"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const scale = (p, x, y, tip) => { p.ink(line(x, y, x, y + 70) + line(x - 26, y + 70, x + 26, y + 70), "bold"); p.ink(line(x - 46, y + tip, x + 46, y - tip), "a bold"); p.ink(oval(x - 46, y + tip + 12, 12) + oval(x + 46, y - tip + 12, 12), "a") }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：同样的成绩，今天和明天称得不一样。第二种：多听了一个动人的故事。最后把他自己的打分办法写成公式">
  ${part("mn", (p) => { man(p, 66, 246, 108, "a bold"); p.ink(line(30, 248, 450, 248), "soft") })}
  ${part("s1", (p) => scale(p, 200, 140, 12))}${part("s2", (p) => scale(p, 370, 140, -10))}<text class="m" id="a1" x="200" y="238">周一</text><text class="m" id="a2" x="370" y="238">周四</text><text class="m" id="a3" x="280" y="76">一样的成绩，称出两个数</text>
  ${part("st", (p) => { man(p, 390, 246, 100, "b bold"); p.ink(curve([170, 120], [182, 92], [330, 92], [344, 120], [328, 152], [190, 152], [170, 120]) + curve([336, 142], [350, 152], [364, 158]), "b bold") })}<text class="m b" id="b1" x="257" y="128">「那年我特别难…」</text><text class="m" id="b2" x="270" y="60">一个动人的故事，压过了三样成绩</text>
  ${part("fx", (p) => { p.wash(block(180, 118, 230, 74), "a"); p.ink(rect(180, 118, 230, 74), "a bold") })}<text class="m a" id="c1" x="295" y="150">考试 × 4 + 作业 × 3</text><text class="m a" id="c2" x="295" y="178">+ 小测 × 2</text><text class="m" id="c3" x="280" y="76">把他自己的打分办法写下来</text><text class="m" id="c4" x="295" y="224">照着算，比他本人还准</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = fade(t, 2, 2.6, 9.4), B = fade(t, 10.6, 11.2, 18), C = fade(t, 19, 19.6)
  put(q, "mn", 0, 0, 1); put(q, "s1", 0, 0, A); put(q, "s2", 0, 0, A * fade(t, 4)); op("a1", A); op("a2", A * fade(t, 4)); op("a3", A * fade(t, 5)); put(q, "st", 0, 0, B); op("b1", B); op("b2", B * fade(t, 13)); put(q, "fx", 0, 0, C);["c1", "c2", "c3"].forEach((i) => op(i, C)); op("c4", C * fade(t, 22))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是人每次称得不一样，还是听进了别的？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>照一个人以前打的分，倒推出他自己的公式，再让公式替他打。公式用的还是他的想法，只是每次都一样。变准了，就说明第一种有份。</p><p>${tag("data")} 八十个研究生猜九十个新生以后的平均分：本人猜，相关 0.33；换成他自己的公式，0.50。</p><p>再看多听一次面谈会怎样。变差了，就说明第二种有份。</p><p>${tag("data")} 136 项里，人手里有面谈材料的那些，公式赢得更多：差 0.22，没有面谈的差 0.07。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "人看得懂成绩，为什么输给只会加的公式？" }, { t: 2, cap: "第一种解释：人每次称得不一样，公式每次都一样。" }, { t: 10.2, cap: "第二种解释：人听进了不相干的东西。" }, { t: 18.6, cap: "想分开它们，就把他自己的办法写成公式。" }, { t: 22.6, cap: "还是他的想法，只是不晃了，就更准。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let one = 0.35, k = 2
  const equal = (w) => { const v = [one, ...W.slice(1)], l = 14, e = w - 14, W0 = (e - l) / 5, top = 2; return plot(w, 232, v.map((q, i) => { const h = (q / top) * 116, x = l + i * W0; return `<rect class="bar a" x="${(x + 6).toFixed(1)}" y="${(132 - h).toFixed(1)}" width="${(W0 / 2 - 8).toFixed(1)}" height="${h.toFixed(1)}"/><rect class="bar bw9" x="${(x + W0 / 2).toFixed(1)}" y="${132 - 46}" width="${(W0 / 2 - 8).toFixed(1)}" height="46"/>` }).join("") + L(l, 132, e, 132) + T(l, 156, "绿：真的分量　浅橙：一样一份", "soft", "start") + T(l, 192, `分量全对：${fits(v, v).toFixed(2)}`, "hand a", "start") + T(l, 222, `一样一份：${plain(v).toFixed(2)}`, "hand b xl", "start"), `第一样分量 ${one.toFixed(2)}：全对 ${fits(v, v).toFixed(2)}，一样一份 ${plain(v).toFixed(2)}`) }
  const curve2 = (w) => { const l = 46, e = w - 16, b = 160, x = (n) => l + (Math.log(n / 8) / Math.log(500 / 8)) * (e - l), y = (v) => b - ((v - 0.2) / 0.5) * 146, [n, v] = LEARN[k]; return plot(w, 236, L(l, 10, l, b) + L(l, b, e, b) + [0.2, 0.4, 0.6].map((q) => T(l - 6, y(q) + 5, q, "soft", "end")).join("") + L(l, y(plain()), e, y(plain()), "b bold") + P(LEARN.map(([m, q]) => [x(m), y(q)]), "a bold") + LEARN.map(([m, q]) => D(x(m), y(q), 3.6, "a")).join("") + D(x(n), y(v), 8, "a") + T(l + 8, y(plain()) - 10, `笨公式 ${plain().toFixed(2)}`, "hand b", "start") + [8, 30, 100, 500].map((q) => T(x(q), b + 20, q, "soft", q === 500 ? "end" : "middle")).join("") + T(e, b + 42, "用几个人的数据来学", "soft", "end") + T(w / 2, 230, `精公式 ${v.toFixed(2)}`, "hand a xl"), `${n} 个人的数据：精公式 ${v.toFixed(2)}，笨公式 ${plain().toFixed(2)}`) }
  const dawes = (w) => rows(w, [{ name: "人自己猜", v: 0.33, c: "b" }, { name: "照他自己的公式", v: 0.5, c: "a" }, { name: "一样一份", v: 0.6, c: "a" }, { name: "精公式，拿到新的人身上", v: 0.57, c: "a" }], { min: 0, max: 1, show: (v) => +v.toFixed(2), axis: "和真的平均分的相关", label: "0.33、0.50、0.60、0.57" })
  const pairUp = (w) => rows(w, [{ name: "全部 106 个实验", v: -0.23, lo: -0.39, hi: -0.07, c: "b", say: "−0.23" }, { name: "本来人更强的", v: 0.46, lo: 0.28, hi: 0.66, c: "a", say: "0.46" }, { name: "本来机器更强的", v: -0.54, lo: -0.71, hi: -0.37, c: "b", say: "−0.54" }], { min: -1, max: 1, ticks: [-1, -0.5, 0, 0.5, 1], show: (v) => (v < 0 ? "−" : "") + Math.abs(v), axis: "一起做，比两个里更好的那个", label: "全部 −0.23；人更强 0.46；机器更强 −0.54" })
  const figs = [equal, curve2, dawes, pairUp, pairUp]
  const steps = [
    { f: "分量差不多对，就已经够好", s: `${tag("math")} 五样线索，方向都对，只是分量不同。一样一份地加，相关 0.63；把真的分量一个不差地告诉你，也才 0.63 多一点点。因为几样线索本来就一起高一起低。把第一样拖到特别重，笨公式才开始吃亏。`, side: slide("one", "第一样的真分量", 0.35, 2, 0.05, 0.35, "0.35") },
    { f: "精公式要学分量，学的时候会把碰巧也学进去", s: `${tag("math")} 只有 15 个人的数据，学出来的分量东倒西歪，拿到新的人身上只有 0.47。到五百人才追平。笨公式有一点偏，可是一点不晃；精公式不偏，却晃得厉害。人少的时候，不晃更要紧。这就是偏差和方差。`, side: slide("k", "用几个人的数据", 0, 8, 1, 2, "15 人") },
    { f: "真的学生，也是这样", s: `${tag("data")} 九十个新生，十样线索。研究生来猜，相关 0.33；一样一份地加，0.60，比仔细学出来的精公式还高一点。` },
    { f: "人加机器，会不会更好", s: `${tag("data")} 2024 年的汇总，106 个实验：一起做，平均比「两个里更好的那个」差 0.23 个标准差。本来人更强时，加上机器才更好；本来机器更强时，人一插手反而拖累。` },
    { f: "现在还不清楚的", s: `${tag("open")} 公式只认得过去。过去不公平，它也不公平，而且每次都一样地不公平。还有，人到底信不信公式，两边都有证据：看它错过一次就不肯用了；可是也有实验里，同一句建议说是机器给的，人反而听得多一些（0.45 对 0.30）。` },
  ]
  host.innerHTML = `<h2>数据少的时候，笨公式赢过精公式</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "one", (v) => { one = v; redraw() }, (v) => v.toFixed(2)); drag(host, "k", (v) => { k = v; redraw() }, (v) => `${LEARN[v][0]} 人`)
  exercise($("#ex", host), { q: "相关平方以后，是说中了几成的变化。0.60 说中的，是 0.33 的几倍？", unit: "倍", ok: (v) => Math.abs(v - 3.31) < 0.06, right: "0.36 ÷ 0.109 = 3.3 倍。看着差一倍，其实差三倍多。", wrong: "两个都先平方，再除。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>站得住，公式很少输</h2><div class="verdict">${stamp("ok")}<div><p><b>「同样的材料，公式不比人差」</b></p><p>${tag("data")} 136 项里，人明显更准的只有 8 项。公式平均好得不多，约一成。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「人加上机器，一定更好」</b></p><p>${tag("data")} 人本来就更强的事上是。机器更强的事上，人插手平均会变差。</p></div></div><p class="lead">公式帮忙还是坑人，看它用的是哪几样、对谁不公平，能不能让人看见、能不能申诉。看哪几样，还是要人来定。</p>${src(["Grove 等 2000，136 项研究。", "Dawes 1979，九十个新生和八十个研究生。", "Vaccaro、Almaatouq 和 Malone 2024，106 个实验。", "Logg、Minson 和 Moore 2019，更听机器的那组数。看它错过就不肯用，是这篇里转述别人的。", "学生和五样线索是编的，几条线是程序跑出来的，每个点几百到几千遍。"])}`
}

export default {
  id: "plain",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "先写下看哪几样、各占几成，再看人", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 76, 204, 112, "a bold"); p.wash(block(150, 40, 140, 150), "s"); p.ink(rect(150, 40, 140, 150), "bold"); [["作品", 76], ["面谈", 116], ["守时", 156]].forEach(([s, y], i) => { p.text(188, y, s, "m"); p.text(256, y, ["5 成", "3 成", "2 成"][i], "m a") }); p.ink(arrow([302, 114], [348, 114]), "bold"); man(p, 396, 204, 100, "b bold") }, text: "招人、选课题、挑合租的人，先列三五样要看的，每样定好几成，再一个一个打分。打完了再听故事。", note: "三样和几成是我举的例子。", ask: "精公式分量学得更准，为什么人少的时候反倒输给一样一份的笨公式？", ans: "人少，学出来的分量里混进了碰巧，换一批人就不对了。笨公式有点偏，可是不晃。人多了，碰巧变小，精公式才追上来。" },
}
