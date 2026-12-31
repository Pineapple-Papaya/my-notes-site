// 胖会传染吗
import { town, alike, lift, hidden, apart } from "./flow.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "caught")
const net = ({ pts, edges, on }, s = 9) => draw(300, 190, (p) => { edges.forEach(([a, b]) => p.ink(line(...pts[a], ...pts[b]), "soft")); pts.forEach(([x, y], i) => { const f = on.includes(i); p.wash(disc(x, y, 9), "cover"); if (f) p.wash(disc(x, y, 9), "b deep"); p.ink(oval(x, y, 9.6), f ? "b bold" : "") }) }, { label: "一张朋友网，涂了色的是体重涨了的人", s })

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const got = []
  host.innerHTML = `<h2>哪一张，是「传染」传出来的？</h2><div class="wide">${draw(480, 170, (p) => { const n = [[80, 60], [150, 110], [230, 50], [250, 130], [330, 80], [400, 130], [410, 40]]; [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [4, 5], [4, 6]].forEach(([a, b]) => p.ink(line(...n[a], ...n[b]), "soft bold")); n.forEach(([x, y], i) => { if (i < 3) p.wash(disc(x, y, 17), "b"); p.ink(oval(x, y, 18), i < 3 ? "b bold" : "bold") }) }, { cls: "go", label: "几个圆圈用线连着，有三个涂了色" })}</div><p class="lead">圆圈是人，线是朋友。涂了色的，这几年体重涨了。两张图里都是一团一团的，可是来历不一样：一张是朋友带着朋友，一张没有谁带谁，只是住得近、过得像的人本来就聚在一块儿。猜三回。</p><div class="row mid"><button type="button" class="main" id="go">开始猜</button></div>`
  const ask = () => {
    const k = got.length, left = Math.random() < 0.5 ? 1 : 0, nets = [town(left), town(1 - left)]
    host.innerHTML = `<h2 tabindex="-1">哪一张是朋友带朋友？</h2><p class="lead">第 ${k + 1} 回，共 3 回。点一张。</p><div class="duo nets">${nets.map((n, i) => `<button type="button" data-i="${i}" aria-label="${i ? "右边" : "左边"}这张">${net(n, 9 + k * 2 + i)}</button>`).join("")}</div>`
    $("h2", host).focus({ preventScroll: true })
    $$(".nets button", host).forEach((b) => (b.onclick = () => { got.push((+b.dataset.i === 0 ? left : 1 - left) ? 1 : 0); if (got.length < 3) ask(); else { addRun(S, save, { id: "caught", at: new Date().toISOString(), got }); ctx.go(2) } }))
  }
  $("#go", host).onclick = ask
}

// ---------- 2 你的结果 ----------
const TIES = [["互相认的朋友", 171, 59, 326, "b"], ["你认他当朋友", 57, 6, 123, "b"], ["兄弟姐妹", 40, 21, 60, "a"], ["夫妻", 37, 7, 73, "a"]]
function step2(host, ctx) {
  const g = runs().at(-1)?.got, k = g ? g.reduce((a, b) => a + b, 0) : 0
  host.innerHTML = `<h2>${!g ? "光看一团一团的，分不出来" : `三回里猜对 ${k} 回，和抛硬币差不多`}</h2>${g ? `<p class="reveal">图是程序现画的，三回的答案都是抽签定的。${k === 3 ? "全对也不稀奇，乱猜八次就有一次。" : ""}</p>` : ""}<p class="lead">两种来历，画出来都是一团一团。所以看见「胖的人和胖的人是朋友」，还说不清是谁带了谁。</p><h3>2007 年，这个说法上了新闻</h3><div class="wide" id="old"></div><p class="lead">${tag("data")} 美国一个镇，12067 人，跟了 32 年。朋友变胖了，自己变胖的赔率高 57%。隔壁邻居变胖，却没有关系。从此有了「胖会传染」。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜三回" : "先去猜三回"}</button></div>`
  chart($("#old", host), ctx, (w) => rows(w, TIES.map(([name, v, lo, hi, c]) => ({ name, v, lo, hi, c, say: `+${v}%` })), { min: 0, max: 450, ticks: [0, 100, 200, 300, 400], show: (v) => v + "%", axis: "变胖的赔率高多少", label: TIES.map(([n, v]) => `${n} 高 ${v}%`).join("，") }))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="三种解释：朋友带的，本来就像，或者待在同一个地方">
  ${part("base", (p) => { man(p, 150, 232, 100, "bold"); man(p, 330, 232, 100, "bold"); p.ink(line(172, 190, 308, 190), "soft bold"); p.ink(line(60, 234, 420, 234), "soft") })}
  ${part("w1", (p) => { p.wash(disc(150, 176, 27, 50), "b") })}${part("w2", (p) => { p.wash(disc(330, 176, 27, 50), "b") })}
  ${part("go", (p) => p.ink(arrow([176, 150], [240, 126], [302, 150]), "b fat"))}
  ${part("same", (p) => { [150, 330].forEach((x) => { p.wash(block(x - 16, 64, 32, 24), "a"); p.ink(rect(x - 17, 63, 34, 26) + line(x - 10, 72, x + 10, 72) + line(x - 10, 80, x + 6, 80), "a bold"); p.ink(line(x, 94, x, 116), "a") }) })}
  ${part("shop", (p) => { p.wash(block(204, 40, 72, 44), "a"); p.ink(rect(203, 39, 74, 46) + poly([196, 40], [240, 18], [284, 40]) + rect(230, 60, 20, 25), "a bold"); p.ink(arrow([206, 92], [180, 118]) + arrow([274, 92], [300, 118]), "a bold") })}
  <text class="m b" id="nA" x="240" y="276">朋友带着朋友</text><text class="m a" id="nB" x="240" y="276">习惯像，才成了朋友</text><text class="m a" id="nC" x="240" y="276">待在同一个地方</text>
  <g id="bars">${[["痘痘", 80], ["头疼", 150], ["身高", 220]].map(([n, y], i) => `<text class="m" x="60" y="${y + 6}" style="text-anchor:start">${n}</text><rect id="k${i}" class="bar b" x="120" y="${y - 22}" width="1" height="18"/><rect id="j${i}" class="bar a" x="120" y="${y}" width="1" height="18"/><text class="m b" id="u${i}" x="130" y="${y - 7}" style="text-anchor:start"></text><text class="m a" id="v${i}" x="130" y="${y + 16}" style="text-anchor:start"></text>`).join("")}<text class="m b" x="150" y="272">橙：老办法</text><text class="m a" x="330" y="272">青：扣掉同一所学校</text></g></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const one = fade(t, 0.1, 0.5, 18), A = fade(t, 3.8, 4.4, 8.6), B = fade(t, 9.2, 9.8, 13), C = fade(t, 13.6, 14.2, 17.8)
  put(q, "base", 0, 0, one); put(q, "w1", 0, 0, one * Math.max(fade(t, 1.4, 2, 9), fade(t, 10.8, 11.6, 13), fade(t, 15, 15.8))); put(q, "w2", 0, 0, one * Math.max(fade(t, 6, 6.8, 9), fade(t, 10.8, 11.6, 13), fade(t, 15, 15.8), t < 3.6 ? fade(t, 2.2) : 0))
  put(q, "go", 0, 0, A * fade(t, 4.8)); put(q, "same", 0, 0, B); put(q, "shop", 0, 0, C); put(q, "nA", 0, 0, A); put(q, "nB", 0, 0, B); put(q, "nC", 0, 0, C); put(q, "bars", 0, 0, fade(t, 18.6))
  ;[[62, 23, "+62%", "+23%"], [47, 14, "+47%", "+14%"], [54, 3, "0.18", "0.01"]].forEach(([a, b, sa, sb], i) => { const k = mix(t, 20.6 + i * 0.5, 21.8 + i * 0.5), m = mix(t, 25 + i * 0.4, 26.2 + i * 0.4); q("#k" + i).setAttribute("width", Math.max(1, a * 4 * k).toFixed(1)); q("#j" + i).setAttribute("width", Math.max(1, b * 4 * m).toFixed(1)); const u = q("#u" + i), v = q("#v" + i); u.setAttribute("x", (128 + a * 4 * k).toFixed(1)); v.setAttribute("x", (128 + b * 4 * m).toFixed(1)); u.textContent = k > 0.9 ? sa : ""; v.textContent = m > 0.9 ? sb : "" })
}
function step3(host, ctx) {
  host.innerHTML = `<h2>朋友带的，还是本来就像？</h2><div id="film"></div>${fold("他们当时怎么说服大家的", `<p>作者想到过「本来就像」。他们说：要是两个人只是像，那谁认谁当朋友都该一样。可是我认你、你不认我的时候，只有你影响我，反过来没有。所以是传染。</p><p>听着很妙。下一步会看到，两边的差别其实没有大到能下结论。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "两个朋友，几年里先后都胖了。是怎么回事？" }, { t: 3.6, cap: "第一种解释：传染。看他多吃，我也觉得多吃没什么。" }, { t: 9, cap: "第二种解释：本来就像。习惯差不多，才玩到一块儿；各自长胖，谁也没带谁。" }, { t: 13.4, cap: "第三种解释：待在同一个地方。楼下新开了炸鸡店，两个人都去。" }, { t: 18.2, cap: "怎么分？拿一样绝不可能传染的东西来试，比如身高。" }, { t: 21.4, cap: "2008 年，用同一套老办法，四五千个中学生：痘痘、头疼、身高，全都「会传染」。" }, { t: 24.8, cap: "把同一所学校扣掉，都小了，和零分不开。" }, { t: 28.4, cap: "这不是说胖一定不传染，是说老办法分不出来。身高那条是另一种单位。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let base = 10, like = 60, g0 = 10
  const odds = (w) => { const p = base / 100, q2 = lift(p, 1.57); return rows(w, [{ name: "朋友没变胖", v: p, c: "a", say: pct(p, 0) }, { name: "朋友变胖了", v: q2, c: "b", say: pct(q2, 0) }], { axis: "自己变胖的可能", label: `${pct(p, 0)} 变成 ${pct(q2, 0)}` }) }
  const none = (w) => { const a = alike(like / 100); return rows(w, [{ name: "朋友没变胖的人里", v: a.no, c: "a", say: pct(a.no, 0) }, { name: "朋友变胖了的人里", v: a.yes, c: "b", say: pct(a.yes, 0) }], { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], axis: "自己也变胖的", label: `${pct(a.no, 0)} 和 ${pct(a.yes, 0)}，没有传染` }) }
  const A = [1.57, 1.06, 2.23], B = [1.13, 0.72, 1.68], d = apart(A, B)
  const way = (w) => rows(w, [{ name: "我认他，他没认我", v: 57, lo: 6, hi: 123, c: "b", say: "+57%" }, { name: "他认我，我没认他", v: 13, lo: -28, hi: 68, c: "a", say: "+13%" }], { min: -50, max: 200, ticks: [-50, 0, 50, 100, 150], show: (v) => v + "%", axis: "变胖的赔率高多少", label: "57%，从 6 到 123；13%，从 −28 到 68" })
  const deep = (w) => { const g = g0 / 10, k = hidden(g), H = 246, l = 50, r = w - 14, b = 190, x = (v) => l + ((v - 1) / 3) * (r - l), y = (v) => b - ((v + 60) / 200) * (b - 14), gs = Array.from({ length: 31 }, (_, i) => 1 + i / 10), at = (v, m) => (v / hidden(m) - 1) * 100; return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [-50, 0, 50, 100].map((v) => T(l - 6, y(v) + 5, v + "%", "soft", "end")).join("") + [1, 2, 3, 4].map((v) => T(x(v), b + 22, v, "soft", v === 4 ? "end" : "middle")).join("") + L(l, y(0), r, y(0), "soft dash") + P([...gs.map((m) => [x(m), y(at(2.23, m))]), ...gs.map((m) => [x(m), y(at(1.06, m))]).reverse()], "band", true) + P(gs.map((m) => [x(m), y(at(1.57, m))]), "b bold") + D(x(g), y(at(1.57, g)), 8, "b") + T(r, 22, `剩 ${Math.round((1.57 / k - 1) * 100)}%，${Math.round((1.06 / k - 1) * 100)}% 到 ${Math.round((2.23 / k - 1) * 100)}%`, "hand b", "end") + T(r, 240, "藏着的原因有多厉害", "soft", "end"), `藏着的原因 ${g} 倍，剩 ${Math.round((1.57 / k - 1) * 100)}%`) }
  const figs = [odds, none, way, deep, deep]
  const steps = [
    { f: "赔率高 57%，不是多 57% 的人", s: `${tag("math")} 赔率是「变胖的」除以「没变胖的」。本来十个人里一个会变胖，赔率是 1 比 9。乘 1.57，变成约 15%。拖一拖本来的可能，看差别怎么跟着变。`, side: slide("p", "本来有几成会变胖", 2, 80, 1, 10, "10%") },
    { f: "一点传染都没有，也能算出「传染」", s: `${tag("math")} 程序里谁也不影响谁。朋友只是生活习惯有点像，每人各按自己的习惯长胖。照样是「朋友胖了的人，自己也更容易胖」。拖到零，朋友和路人一样，才没了。`, side: slide("k", "朋友之间有多像", 0, 100, 5, 60, "60%") },
    { f: `两边差多少 ÷ 误差 = ${d.z.toFixed(2)}`, s: `${tag("math")} 老论文靠「我认他」和「他认我」不一样来说明是传染。取对数，算出误差，再相减：差 0.33，误差 0.29。要到 1.96 才算分得开。一个过了线、一个没过线，不等于两个不一样。` },
    { f: `真作用 = ${frac("1.57", "藏着的原因造出来的")}`, s: `${tag("math")} 假如有个没量到的原因，胖朋友那边七成人有，另一边三成人有。它让变胖的赔率翻 1.8 倍，57% 就剩 25%，范围碰到零。要把 57% 全抹掉，得厉害到三倍半。`, side: slide("g", "藏着的原因让赔率翻几倍", 1, 4, 0.1, 1, "1.0") },
    { f: "现在还在争什么", s: `${tag("open")} 有人算过，要全抹掉不容易，所以还是信有一点传染。有人说方法从根上就不行。军队把一千五百多个家庭派到各地，等于替人抽了签：住进胖人多的县，大人孩子也更容易胖一点。可是到底是人带的还是地方带的，还是分不清。` },
  ]
  host.innerHTML = `<h2>没有传染，也能算出「传染」</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "p", (v) => { base = v; redraw() }, (v) => v + "%"); drag(host, "k", (v) => { like = v; redraw() }, (v) => v + "%"); drag(host, "g", (v) => { g0 = Math.round(v * 10); redraw() }, (v) => v.toFixed(1))
  exercise($("#ex", host), { q: "本来有两成人会这样。赔率高了 50%，现在是百分之几？", unit: "%", ok: (v) => Math.abs(v - lift(0.2, 1.5) * 100) < 0.5, right: "0.2 ÷ 0.8 = 0.25，乘 1.5 是 0.375，再除以 1.375，约 27%。只多了 7 个点。", wrong: "先把两成换成赔率 0.25，乘 1.5，再用 赔率 ÷ (1 + 赔率) 换回来。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>朋友之间确实像，「传染」还没证明</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("redo")}<div><p>${tag("data")} 2007 年的数据是真的：朋友变胖，自己也更容易变胖。争的是为什么。</p><p>2011 年有人证明，只靠这种旁观来的数据，「本来就像」和「传染」一般拆不开。</p></div></div><p class="lead">更稳的说法是：身边的人、住的地方、过日子的习惯，都和体重连着。这不是谁的错，更不是躲开胖朋友的理由。</p>${src(["Christakis 和 Fowler 2007，读了全文。", "Cohen-Cole 和 Fletcher 2008，痘痘、头疼和身高，读了全文。", "Shalizi 和 Thomas 2011，读了全文的大部分。", "Lyons 2011，读了公开稿。", "VanderWeele 2011，藏着的原因要多厉害，读了全文。", "Datar 和 Nicosia 2018，1519 个军人家庭，读了全文。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "2007 年，你认他当朋友", v: 57, lo: 6, hi: 123, c: "b", say: "+57%" }, { name: "他认你，你没认他", v: 13, lo: -28, hi: 68, c: "soft", say: "+13%" }, { name: "假如藏着一个 1.8 倍的原因", v: 25, lo: -16, hi: 77, c: "a", say: "+25%" }], { min: -50, max: 200, ticks: [-50, 0, 50, 100, 150], show: (v) => v + "%", axis: "变胖的赔率高多少", label: "57%、13%、25%，后两个碰到零" }))
}

export default {
  id: "caught",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听说「会传染」，多想两种可能", art: (p) => { man(p, 110, 206, 100, "bold"); man(p, 200, 206, 100, "bold"); p.ink(line(130, 164, 180, 164), "soft bold"); p.wash(block(290, 34, 130, 46), "b"); p.ink(rect(289, 33, 132, 48), "b bold"); p.raw('<text class="t b" x="355" y="65">传染</text>'); p.wash(block(290, 92, 130, 46), "a"); p.ink(rect(289, 91, 132, 48), "a bold"); p.raw('<text class="t a" x="355" y="123">本来就像</text>'); p.wash(block(290, 150, 130, 46), "a"); p.ink(rect(289, 149, 132, 48), "a bold"); p.raw('<text class="t a" x="355" y="181">同一个地方</text>'); p.ink(line(30, 208, 270, 208), "soft") }, text: "看到「情绪会传染」「成绩会传染」，先问两句：他们是不是本来就像，才凑到一起？是不是待在同一个地方，碰上了同一件事？", note: "这是读新闻的习惯，道理来自几篇方法的文章，不是测过的办法。", ask: "怎么看出「朋友会传染」的老办法有毛病？", ans: "拿不可能传染的东西去试。身高、痘痘用同一套办法也算出了「传染」，说明它分不开传染和「本来就像、待在一处」。" },
}
