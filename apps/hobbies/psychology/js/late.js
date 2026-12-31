// 计划总是拖
import { mean, hump, plans, at, by } from "./later.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "late"), n1 = (v) => +v.toFixed(1)
const JOB = ["写一份作业", "读完一章书", "收拾房间", "修一样东西", "别的事"], ASK = ["最顺的话", "多半", "最糟的话"]

// ---------- 1 先做 ----------
let form = null
function step1(host, ctx) {
  form ??= { job: 0, v: ["", "", ""] }
  host.innerHTML = `<h2>挑一件这几天要做完的事，猜要几天</h2><div class="jobs">${seg("job", "哪件事", JOB, form.job)}</div><div class="days3">${ASK.map((s, i) => `<label><span>${s}</span><input id="d${i}" inputmode="decimal" autocomplete="off" value="${form.v[i]}"><span>天</span></label>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok">记下来</button></div><p class="mark" id="say" aria-live="polite"></p><p class="note">挑真的要做的事。做完以后回来，写一个真的天数，才看得出准不准。记录只留在这个浏览器里。</p>`
  $$("[data-seg]", host).forEach((b) => (b.onclick = () => { form.job = +b.dataset.i; $$("[data-seg]", host).forEach((x) => x.setAttribute("aria-pressed", x === b)) }))
  ASK.forEach((_, i) => { $("#d" + i, host).oninput = (e) => { form.v[i] = e.target.value } })
  $("#ok", host).onclick = () => {
    const v = form.v.map((x) => parseFloat(String(x).replace("，", "."))), say = $("#say", host)
    if (v.some((x) => !(x > 0) || x > 999)) return (say.textContent = "三个都写上，要大于 0。")
    if (v[0] > v[1] || v[1] > v[2]) return (say.textContent = "从小到大：最顺的最少，最糟的最多。")
    addRun(S, save, { id: "late", at: new Date().toISOString(), job: form.job, a: v, done: null }); form = null; ctx.go(2)
  }
}

// ---------- 2 你的结果 ----------
function thesis(w) {
  return rows(w, [{ name: "最顺的话", v: 27.4, c: "a", say: "27.4 天" }, { name: "多半", v: 33.9, c: "a", say: "33.9 天" }, { name: "最糟的话", v: 48.6, c: "a", say: "48.6 天" }, { name: "真的用了", v: 55.5, c: "b", say: "55.5 天" }], { min: 0, max: 80, ticks: [0, 20, 40, 60, 80], show: (v) => v, axis: "天", label: "最顺 27.4，多半 33.9，最糟 48.6，真的 55.5 天" })
}
function mine(w, list) { // 每件事：猜的一段和真的那天
  const top = Math.max(...list.flatMap((r) => [r.a[2], r.done])) * 1.15, l = 14, r = w - 14, x = (v) => l + (v / top) * (r - l)
  return plot(w, list.length * 62 + 26, list.map((q, i) => { const y = 44 + i * 62; return T(l, y - 18, JOB[q.job], "hand", "start") + L(l, y, r, y, "off") + L(x(q.a[0]), y, x(q.a[2]), y, "a fat") + D(x(q.a[1]), y, 6, "a") + D(x(q.done), y, 8, "b") + T(clamp(x(q.done), l + 40, r - 40), y - 14, `真的 ${n1(q.done)} 天`, "hand b") }).join("") + T(l, list.length * 62 + 20, "绿：你猜的一段　橙：真的", "soft", "start"), list.map((q) => `${JOB[q.job]}：多半 ${q.a[1]} 天，真的 ${q.done} 天`).join("；"))
}
function step2(host, ctx) {
  const all = runs(), wait = all.filter((r) => r.done == null), done = all.filter((r) => r.done != null).slice(-6), last = done.at(-1)
  host.innerHTML = `<h2>${last ? (last.done > last.a[1] ? `你猜 ${n1(last.a[1])} 天，真的用了 ${n1(last.done)} 天` : `你猜 ${n1(last.a[1])} 天，${n1(last.done)} 天就做完了`) : "他们猜 34 天，真的用了 56 天"}</h2>${wait.length ? `<form class="card owe"><p>${wait.length > 1 ? "有几件事在等你记一笔" : "这件事在等你记一笔"}</p>${wait.slice(-4).map((r) => `<div class="row"><b>${JOB[r.job]}</b><span>猜 ${n1(r.a[1])} 天</span><input data-at="${r.at}" inputmode="decimal" autocomplete="off" aria-label="${JOB[r.job]}真的用了几天"><span>天做完</span></div>`).join("")}<button type="submit">记下</button><p class="out" aria-live="polite"></p></form>` : ""}${done.length ? '<div class="wide" id="m"></div>' : ""}${done.length ? `<p class="lead">${done.length < 3 ? "才一两件，看不出习惯。多记几件再看。" : `${done.length} 件里，${done.filter((r) => r.done > r.a[1]).length} 件比「多半」的晚。`}</p>` : ""}<div class="wide" id="c"></div><p class="lead">${tag("data")} 1994 年，33 个学生猜自己的毕业论文几天写完。三成的人按「多半」的那个数做完；连「最糟」的数，也只有一半人赶上。</p><div class="row mid"><button type="button" class="plain" id="redo">${all.length ? "再猜一件" : "先去猜一件"}</button>${all.length ? '<button type="button" class="plain" id="wipe">清掉我的记录</button>' : ""}</div>`
  chart($("#c", host), ctx, thesis); if (done.length) chart($("#m", host), ctx, (w) => mine(w, done))
  if (wait.length) $("form", host).onsubmit = (e) => {
    e.preventDefault(); let k = 0
    $$("[data-at]", host).forEach((i) => { const v = parseFloat(i.value.replace("，", ".")); if (v > 0 && v < 9999) { k++; save((s) => { s.runs.find((r) => r.id === "late" && r.at === i.dataset.at).done = v }) } })
    k ? step2(host, ctx) : ($(".out", host).textContent = "写一个大于 0 的天数。没做完就先空着。")
  }
  $("#redo", host).onclick = () => { form = null; ctx.go(1) }
  if (all.length) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "late"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：只想着顺的那条路。第二种：说得短一点，大家都高兴。最后让旁边的人来猜">
  ${part("mn", (p) => man(p, 70, 240, 104, "a bold"))}
  ${part("rd", (p) => { p.ink(line(110, 238, 430, 238), "a fat"); p.ink(line(430, 238, 430, 176) + poly([430, 176], [462, 188], [430, 200]), "a bold") })}
  ${part("bp", (p) => { p.ink(curve([110, 252], [150, 262], [176, 206], [216, 262], [250, 268], [282, 200], [322, 262], [360, 268], [392, 214], [424, 254]), "b bold") })}<text class="m a" id="a1" x="260" y="130">想到的：一条直路</text><text class="m b" id="a2" x="260" y="288">上次走的路，没想起来</text>
  ${part("tw", (p) => { man(p, 330, 240, 104, "b bold"); p.ink(line(30, 242, 440, 242), "soft") })}<text class="m a" id="b1" x="130" y="112">「三天就好」</text><text class="m b" id="b2" x="336" y="112">「太好了」</text><text class="m" id="b3" x="240" y="60">说得短，两边都高兴</text>
  ${part("ob", (p) => { man(p, 200, 240, 104, "bold"); p.wash(block(280, 120, 150, 100), "s"); p.ink(rect(280, 120, 150, 100) + line(296, 146, 412, 146) + line(296, 172, 412, 172) + line(296, 198, 370, 198), "bold"); p.ink(line(30, 242, 440, 242), "soft") })}<text class="m" id="c1" x="240" y="60">请旁边的人来猜</text><text class="m" id="c2" x="240" y="282">他先问：你上次用了几天？</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = fade(t, 1.6, 2.2, 9.6), B = fade(t, 10.8, 11.4, 18), C = fade(t, 19, 19.6)
  put(q, "mn", 0, 0, 1); put(q, "rd", 0, 0, A); op("a1", A); put(q, "bp", 0, 0, A * fade(t, 5)); op("a2", A * fade(t, 5)); put(q, "tw", 0, 0, B);["b1", "b2"].forEach((i) => op(i, B)); op("b3", B * fade(t, 13)); put(q, "ob", 0, 0, C); op("c1", C); op("c2", C * fade(t, 22))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是只想着顺的，还是说短一点大家高兴？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>让人悄悄写在纸上，不给任何人看。要是为了让别人高兴，这下就该说长了。要是只想着顺的，还是会短。</p><p>${tag("data")} 让人边想边说出来：想的七成多是「接下来怎么做」，说到以前的不到一成。</p><p>${tag("data")} 请旁观的人猜同一份作业：自己猜 5.5 天，旁观的人猜 8 天多；提到这人以前的，旁观的近一半，自己几乎没有。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "这件事，几天做得完？" }, { t: 1.8, cap: "第一种解释：脑子里只有一条顺的路。" }, { t: 5, cap: "上次绕的弯，没有想起来。" }, { t: 10.4, cap: "第二种解释：说得短一点，别人和自己都高兴。" }, { t: 18.6, cap: "请旁边的人来猜，他没有这份计划。" }, { t: 22.6, cap: "他会问上次用了几天，猜得就长一些。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let tail = 0.6, n = 5, tail2 = 0.6, memo = {}
  const sims = () => (memo[n + "," + tail2] ??= plans(7, 20000, n, 4, tail2))
  const shape = (w) => { const l = 14, r = w - 14, b = 164, top = 16, x = (v) => l + (v / top) * (r - l), pts = Array.from({ length: 161 }, (_, i) => [i / 10, hump(i / 10, 4, tail)]), m = Math.max(...pts.map((q) => q[1])), y = (v) => b - (v / m) * 134, a = mean(4, tail); return plot(w, 236, P(pts.map(([u, v]) => [x(u), y(v)]), "a bold") + L(l, b, r, b) + L(x(4), 24, x(4), b, "soft dash") + L(x(a), 24, x(a), b, "b bold") + [0, 4, 8, 12, 16].map((v) => T(x(v), b + 20, v, "soft", v === 0 ? "start" : v === 16 ? "end" : "middle")).join("") + T(l, b + 42, "虚线：中间值 4", "soft", "start") + T(r, b + 42, "几天", "soft", "end") + T(w / 2, 232, `平均 ${a.toFixed(1)} 天`, "hand b xl"), `中间值 4 天，平均 ${a.toFixed(1)} 天`) }
  const sum = (w) => { const o = sims(), plan = 4 * n, l = 14, r = w - 14, b = 164, top = at(o, 0.985), bins = 30, h = Array(bins).fill(0); o.forEach((v) => { const i = Math.floor((v / top) * bins); if (i < bins) h[i]++ }); const m = Math.max(...h), s = (r - l) / bins, x = (v) => l + (v / top) * (r - l), q = by(o, plan), e = at(o, 0.8); return plot(w, 252, h.map((c, i) => { const mid = ((i + 0.5) / bins) * top; return `<rect class="bar ${mid <= plan ? "a" : "bw9"}" x="${(l + i * s + 0.8).toFixed(1)}" y="${(b - (c / m) * 128).toFixed(1)}" width="${(s - 1.6).toFixed(1)}" height="${((c / m) * 128).toFixed(1)}"/>` }).join("") + L(l, b, r, b) + L(x(plan), 22, x(plan), b + 4, "bold") + T(x(plan) - 6, 18, `说好 ${plan} 天`, "hand", x(plan) > w / 2 ? "end" : "middle") + L(x(e), 60, x(e), b + 4, "b bold") + T(clamp(x(e) + 8, 0, r - 96), 56, `八成 ${Math.round(e)} 天`, "hand b", "start") + T(l, b + 22, "0", "soft", "start") + T(r, b + 22, "几天", "soft", "end") + T(w / 2, 222, `按时的机会 ${Math.round(q * 100)}%`, "hand xl") + T(w / 2, 246, "绿：按时　浅橙：晚了", "soft"), `${n} 步，说好 ${plan} 天，按时 ${Math.round(q * 100)}%，八成把握要 ${Math.round(e)} 天`) }
  const memoFig = (w) => rows(w, [{ name: "照平常那样猜，41 人", v: 0.293, c: "a" }, { name: "先想以前，再猜，42 人", v: 0.381, c: "a" }, { name: "想以前，还要说这次会怎样，40 人", v: 0.6, c: "b" }], { min: 0, max: 1, axis: "按自己猜的做完", label: "29%、38%、60%" })
  const dead = (w) => { const l = 14, r = w - 14, W = (r - l - 24) / 2, box = (x, c, y, a, b1, b2) => `<rect class="bar ${c}" x="${x}" y="44" width="${W}" height="96"/>` + T(x + W / 2, 32, y, "hand") + T(x + W / 2, 84, a, "hand") + T(x + W / 2, 114, b1, "hand") + T(x + W / 2, 166, b2, "soft"); return plot(w, 190, box(l, "aw", "2002 年", "60 人", "均匀的期限最好", "") + box(l + W + 24, "bw9", "2026 年重做", "124 人", "三组差不多", ""), "2002 年 60 人，均匀的期限最好；2026 年 124 人，三组差不多") }
  const figs = [shape, sum, memoFig, dead, dead]
  const steps = [
    { f: `平均 = 中间值 × e<sup>尾巴² ÷ 2</sup>`, s: `${tag("math")} 一步活，快也快不过零天，慢却能慢很久。所以长尾巴只往一边伸。中间值是「一半机会做完」的那天，平均数被尾巴拉到右边去。拖一拖尾巴。`, side: slide("tail", "尾巴多长", 0.1, 1, 0.05, 0.6, "0.60") },
    { f: "每步都估得准，加起来还是晚", s: `${tag("math")} 五步，每步中间值都是 4 天，你老老实实说 20 天。按时的机会只有三成多，不是一半。因为拖长的那一步，别的步补不回来：五个中间值加起来，不等于总数的中间值。想有八成把握，要说 29 天。`, side: slide("n", "分几步", 1, 12, 1, 5, "5 步") + slide("tail2", "尾巴多长", 0.1, 1, 0.05, 0.6, "0.60") },
    { f: "想起以前还不够，要和这次连起来", s: `${tag("data")} 一份电脑作业，123 个学生。平常那样猜，29% 按时；先回想以前，38%；回想完还要说「照以前那样，这次会怎样」，60%。他们不是做得快了，是把天数说长了一天半。` },
    { f: "给自己多定几个期限，管不管用", s: `${tag("data")} 2002 年有个常被讲起的实验：三篇稿子，期限均匀排开的做得最好，自己定的其次。2026 年照着重做，人数多一倍，三种期限没看出差别。` },
    { f: "现在还不清楚的", s: `${tag("open")} 短的事正好相反：几分钟就做完的，人常常说多了；十来分钟往上才开始说少。为什么会在中间翻过来，还没有说定。论文那个实验只有 33 人，可是后来同一批作者用日常的事又看到了。` },
  ]
  host.innerHTML = `<h2>尾巴只往一边伸</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), f2 = (v) => v.toFixed(2)
  drag(host, "tail", (v) => { tail = v; redraw() }, f2); drag(host, "tail2", (v) => { tail2 = v; redraw() }, f2); drag(host, "n", (v) => { n = v; redraw() }, (v) => `${v} 步`)
  exercise($("#ex", host), { q: "三步，每步中间值 5 天，尾巴 0.6。平均一共要几天？e<sup>0.18</sup> 约 1.197。", unit: "天", ok: (v) => Math.abs(v - 17.96) < 0.15, right: "3 × 5 × 1.197 = 18.0 天，比 15 天多三天。", wrong: "每步的平均是 5 × 1.197，再乘三步。平均数是可以加的。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>说短了很常见，定期限不一定治得好</h2><div class="verdict">${stamp("ok")}<div><p><b>「自己的事，天数总说短了」</b></p><p>${tag("data")} 论文按时的三成，日常的事按时的约四成，作业也是三成。都是大学生，离期限近的事。</p></div></div><div class="verdict">${stamp("gone")}<div><p><b>「把大期限拆成几个小期限，就做得更好」</b></p><p>${tag("data")} 2002 年 60 人里有，2026 年 124 人里没有做出来。拆开也许有别的好处，这个实验没看到。</p></div></div>${src(["Buehler、Griffin 和 Ross 1994，五个研究，读了大部分。论文那个 33 人，日常的事 101 人，作业 123 人。", "Hyndman 和 Bisin 2026，124 人，重做 Ariely 和 Wertenbroch 2002，读了大部分。", "König 等，短的事常常说多，读的是稿子里转述别人的话。", "五步、中间值 4 天、尾巴 0.6 是我编的例子。按时的机会是用程序跑出来的，每次两万遍。"])}`
}

export default {
  id: "late",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "不问要几天，问上次类似的用了几天", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 76, 204, 112, "a bold"); p.ink(curve([116, 60], [130, 34], [276, 34], [292, 60], [276, 88], [146, 88]) + curve([116, 60], [116, 78], [134, 86], [108, 106], [146, 88]), "a bold"); p.text(204, 68, "上次用了几天？", "m a"); [[320, 60], [360, 84], [400, 72]].forEach(([x, h]) => { p.wash(block(x, 206 - h, 28, h), "s"); p.ink(rect(x, 206 - h, 28, h), "bold") }); p.ink(rect(438, 96, 0.1, 110), "b fat") }, text: "先写下上次类似的事真的用了几天，再说这次凭什么会不一样。说不出来，就照上次的写。", note: "只有一次也算数，三次更好。", ask: "每一步的天数都估在正中间，为什么加起来按时的机会还不到一半？", ans: "慢能慢很久，快却快不过零天，尾巴只往一边伸。平均数比中间值大，好几步一加，总数的中间就跑到「中间值的和」后面去了。" },
}
