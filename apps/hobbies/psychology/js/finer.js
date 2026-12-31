// 故事越细，越不可能
import { chain, slipOnce } from "./odds.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "finer")
const SAY = ["在银行上班", "在银行上班，还常去看鸟", "常去看鸟", "开出租车", "在学校教地理", "会弹吉他"]
const SHOW = [3, 1, 4, 5, 0, 2] // 摆出来的次序
const at = (g, i) => g.order.indexOf(i)

// ---------- 1 先做 ----------
let order = null
function step1(host, ctx) {
  order ??= []
  host.innerHTML = `<h2>哪句最可能是真的？排个队</h2><div class="who3"><svg class="sk" viewBox="0 0 120 130" aria-hidden="true">${part("w", (p) => { man(p, 44, 124, 104, "a bold"); p.wash("M70 60Q84 34 104 44L114 40L108 50Q106 70 84 72Z", "b"); p.ink(curve([70, 60], [84, 40], [104, 44], [108, 56], [84, 72], [70, 60]) + line(108, 48, 116, 46) + oval(100, 50, 1), "b bold") })}</svg><p>小禾，三十一岁，大学学的是环境科学。周末常去江边捡垃圾，手机壳上贴着一只白鹭，背包里总有一副望远镜。</p></div><p class="lead">六句话，从你觉得最可能的开始点，一直点到最不可能的。点错了再点一下就取消。</p><ol class="rank6" role="group" aria-label="六句话">${SHOW.map((i) => `<li><button type="button" data-i="${i}"><i></i><span>${SAY[i]}</span></button></li>`).join("")}</ol><div class="row mid"><button type="button" class="main" id="ok">排好了</button></div>`
  const show = () => { $$("[data-i]", host).forEach((b) => { const k = order.indexOf(+b.dataset.i); $("i", b).textContent = k < 0 ? "" : k + 1; b.setAttribute("aria-pressed", k >= 0); b.setAttribute("aria-label", SAY[b.dataset.i] + (k < 0 ? "" : `，排第 ${k + 1}`)) }); $("#ok", host).disabled = order.length < 6 }
  $$("[data-i]", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i, k = order.indexOf(i); k < 0 ? order.push(i) : order.splice(k, 1); show() }))
  $("#ok", host).onclick = () => { addRun(S, save, { id: "finer", at: new Date().toISOString(), order }); order = null; ctx.go(2) }
  show()
}

// ---------- 2 你的结果 ----------
function rings(w, note) { // 两个圈，重叠的那块
  const m = w / 2, r = Math.min(86, w * 0.235), a = m - r * 0.68, b = m + r * 0.68, y = 100, h = Math.sqrt(r * r - (r * 0.68) ** 2)
  return plot(w, 232, `<circle class="area a2" cx="${a.toFixed(1)}" cy="${y}" r="${r.toFixed(1)}"/><circle class="area b" cx="${b.toFixed(1)}" cy="${y}" r="${r.toFixed(1)}"/><path class="lens" d="M${m.toFixed(1)} ${(y - h).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${m.toFixed(1)} ${(y + h).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${m.toFixed(1)} ${(y - h).toFixed(1)}Z"/><circle class="ln a bold" cx="${a.toFixed(1)}" cy="${y}" r="${r.toFixed(1)}"/><circle class="ln b bold" cx="${b.toFixed(1)}" cy="${y}" r="${r.toFixed(1)}"/>` + T(a - r * 0.42, y - 2, "在银行", "hand a") + T(a - r * 0.42, y + 18, "上班", "hand a") + T(b + r * 0.42, y - 2, "常去", "hand b") + T(b + r * 0.42, y + 18, "看鸟", "hand b") + T(m, y + 6, "都是", "hand") + T(m, 222, note, "hand"), "两个圈，重叠的那块同时在两个圈里，不会比任何一个圈大")
}
function step2(host, ctx) {
  const g = runs().at(-1), up = g && at(g, 1) < at(g, 0), up2 = g && at(g, 1) < at(g, 2)
  host.innerHTML = `<h2>${!g ? "「又这样又那样」，不会比「这样」更可能" : up || up2 ? `你把「${SAY[1]}」排在了「${up ? SAY[0] : SAY[2]}」前面` : "「在银行上班，还常去看鸟」，你排在了两句单的后面"}</h2><div class="wide" id="c"></div><p class="lead">${tag("math")} 小禾要是「在银行上班，还常去看鸟」，就一定也「在银行上班」。重叠的那块装在圈里，只会更小，最多一样大。</p>${g ? `<ol class="mine6">${g.order.map((i) => `<li class="${i < 2 ? (i ? "b" : "a") : ""}">${SAY[i]}</li>`).join("")}</ol>` : ""}<p class="lead">${tag("data")} 1983 年第一次问这类题，只摆出两句，142 个学生里 85% 把两样都有的那句排在前面。${up ? "所以你和大多数人一样。先别急着说自己错，看看是哪一步让人这样排。" : g ? "你没有这样排，是少的那一边。" : ""}</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再排一次" : "先去排一排"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => rings(w, "重叠的，永远在圈里面"))
  $("#redo", host).onclick = () => { order = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "finer"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：把像不像当成可不可能。第二种解释：把在银行上班听成了在银行上班但不看鸟">
  ${part("who", (p) => { man(p, 70, 250, 110, "a bold"); p.wash("M96 118Q110 92 130 102L140 98L134 108Q132 128 110 130Z", "b"); p.ink(curve([96, 118], [110, 98], [130, 102], [134, 114], [110, 130], [96, 118]) + line(134, 106, 142, 104), "b bold") })}
  ${part("c1", (p) => { p.ink(rect(190, 60, 250, 64), "bold"); p.ink(rect(190, 160, 250, 64), "b bold"); p.wash(block(190, 160, 250, 64), "b") })}<text class="m" id="a1" x="315" y="99">在银行上班</text><text class="m b" id="a2" x="315" y="199">在银行上班，常看鸟</text>
  <text class="m soft" id="a3" x="315" y="146">不太像小禾</text><text class="m b" id="a4" x="315" y="252">这就像小禾了</text>
  ${part("r1", (p) => { p.wash(disc(170, 140, 84), "a"); p.ink(oval(170, 140, 85), "a bold"); p.wash(disc(214, 140, 38), "cover"); p.wash(disc(214, 140, 38), "b"); p.ink(oval(214, 140, 39), "b bold") })}
  <text class="m a" id="b1" x="130" y="128">不看鸟</text><text class="m b" id="b2" x="214" y="147">看鸟</text><text class="m" id="b3" x="372" y="110">他说的是</text><text class="m a" id="b4" x="372" y="142">整个大圈</text><text class="m" id="b5" x="372" y="190">你听成了</text><text class="m a" id="b6" x="372" y="222">「不看鸟」那半边</text><text class="m" id="b7" x="170" y="268">在银行上班的人</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 11.4, 12), B = fade(t, 12.6, 13.2)
  put(q, "who", 0, 0, A); put(q, "c1", 0, 0, A * fade(t, 2)); op("a1", A * fade(t, 2)); op("a2", A * fade(t, 2)); op("a3", A * fade(t, 5)); op("a4", A * fade(t, 7)); put(q, "r1", 0, 0, B);["b1", "b2", "b7"].forEach((i) => op(i, B)); op("b3", B * fade(t, 15)); op("b4", B * fade(t, 15)); op("b5", B * fade(t, 18)); op("b6", B * fade(t, 18))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是拿「像不像」当「可不可能」，还是听成了另一句？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>把话说死：「在银行上班，看不看鸟都算」。要是只因为听岔了，这样一说就该没事了。</p><p>${tag("data")} 1983 年就试过：75 个人，还有 57% 把细的那句排在前面。比 85% 少，但没消失。后来 1032 人的重做，换了两种更难听岔的说法，也没看出差别。</p>`)}`
  player($("#film", host), ctx, { dur: 26, svg: film(), tick: pose, marks: [{ t: 0, cap: "小禾，捡垃圾，贴白鹭，带望远镜。" }, { t: 4.8, cap: "第一种解释：哪句更像小禾，就觉得哪句更可能。" }, { t: 12.4, cap: "第二种解释：两句摆在一起，前一句被听成了「不看鸟」的那种。" }, { t: 17.8, cap: "要真是这个意思，排在后面就没有什么不对。" }, { t: 22, cap: "两种都有份，可是把话说死以后，还有一半多的人这样排。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let share = 0.4, p = 0.8, n = 5, q = 0.95, m = 7
  const inside = (w) => { const l = 14, r = w - 14, W = r - l, a = 0.62; return plot(w, 236, `<rect class="bar off" x="${l}" y="20" width="${W}" height="120"/><rect class="bar a" x="${l}" y="20" width="${(W * a).toFixed(1)}" height="120"/><rect class="bar b" x="${l}" y="${(140 - 120 * share).toFixed(1)}" width="${(W * a).toFixed(1)}" height="${(120 * share).toFixed(1)}"/>` + T(l, 164, "绿加橙：在银行上班", "a", "start") + T(l, 186, "橙：还常去看鸟", "b", "start") + T(w / 2, 224, `橙的是它的 ${Math.round(share * 100)}%`, "hand b xl"), `在银行上班的人里，还常去看鸟的占 ${Math.round(share * 100)}%，总不超过全部`) }
  const steps1 = (w) => { const l = 44, r = w - 20, b = 186, N = 10, s = (r - l) / N, y = (v) => b - v * 164; return plot(w, 244, L(l, y(1), l, b) + L(l, b, r, b) + [0, 0.5, 1].map((u) => T(l - 6, y(u) + 5, u * 100 + "%", "soft", "end")).join("") + Array.from({ length: N }, (_, i) => { const v = chain(p, i + 1), on = i + 1 === n; return `<rect class="bar ${on ? "b" : "a"}" x="${(l + s * i + 2).toFixed(1)}" y="${y(v).toFixed(1)}" width="${(s - 4).toFixed(1)}" height="${Math.max(1.5, b - y(v)).toFixed(1)}"/>` + T(l + s * (i + 0.5), b + 20, i + 1, on ? "hand b" : "soft") }).join("") + T((l + r) / 2, 238, `${n} 步全成：${Math.round(chain(p, n) * 100)}%`, "hand b xl"), `每步 ${Math.round(p * 100)}%，${n} 步全成 ${Math.round(chain(p, n) * 100)}%`) }
  const fail = (w) => { const cols = 7, s = Math.min(46, (w - 28) / cols), x0 = (w - s * cols) / 2, v = slipOnce(q, m); return plot(w, 236, Array.from({ length: 21 }, (_, i) => { const x = x0 + ((i % cols) + 0.5) * s, y = 30 + Math.floor(i / cols) * s; return `<circle class="pt ${i < m ? "a" : "off"}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(s * 0.32).toFixed(1)}"/>` }).join("") + T(w / 2, 188, `每样都有 ${+((1 - q) * 100).toFixed(1)}% 会坏`, "soft") + T(w / 2, 224, `至少坏一样：${Math.round(v * 100)}%`, "hand b xl"), `${m} 样，每样 ${Math.round(q * 100)}% 不出错，至少坏一样 ${Math.round(v * 100)}%`) }
  const ask = (w) => rows(w, [{ name: "问占百分之几，115 人", v: 0.58, c: "b" }, { name: "问一百个人里几个，117 人", v: 0.25, c: "a" }, { name: "先问单样有几个，再问两样，360 人", v: 0.11, c: "a" }], { min: 0, max: 0.8, ticks: [0, 0.25, 0.5, 0.75], axis: "把两样的排得更多", label: "58%，25%，11%" })
  const redo = (w) => rows(w, [{ name: "第一个人物：只说一样", v: 9.9, c: "a", say: "10 个" }, { name: "第一个人物：两样都说", v: 18.8, c: "b", say: "19 个" }, { name: "第二个人物：只说一样", v: 18.4, c: "a", say: "18 个" }, { name: "第二个人物：两样都说", v: 15.2, c: "b", say: "15 个" }], { min: 0, max: 40, ticks: [0, 10, 20, 30], show: (v) => v, axis: "一百个这样的人里有几个", label: "第一个人物 10 对 19，第二个人物 18 对 15" })
  const figs = [inside, steps1, fail, ask, redo]
  const steps = [
    { f: "甲又乙 = 甲 × 甲里头乙占几成", s: `${tag("math")} 几成最多是十成，所以乘完只会变小，不会变大。拖一拖：就算在银行上班的人十个有九个看鸟，两样都有的也还是少一点。`, side: slide("sh", "在银行上班的人里，看鸟的占", 0, 1, 0.05, 0.4, "40%") },
    { f: "一个计划 = 一步 × 一步 × 一步", s: `${tag("math")} 五步，每步八成把握，听着很稳。全成的机会是 0.8 的 5 次方，只有 33%。计划写得越细，环节越多，听起来越像真的，其实越难全中。（这里当每步互不相干。）`, side: slide("p", "每步有几成", 0.5, 0.99, 0.01, 0.8, "80%") + slide("n", "几步", 1, 10, 1, 5) },
    { f: "至少坏一样 = 1 − 全都不坏", s: `${tag("math")} 反过来也一样。七样东西，每样 95% 不出错，至少坏一样的机会是 30%。一样一样看都很小，合起来就不小了。`, side: slide("q", "每样不出错", 0.8, 0.999, 0.001, 0.95, "95.0%") + slide("m", "几样", 1, 21, 1, 7) },
    { f: "问「一百个人里有几个」，排反的少了", s: `${tag("data")} 1983 年的另一题：一群做体检的人，得过心脏病的多，还是得过心脏病又过了五十五岁的多？问百分之几，58% 的人把后一种填得更多；问一百个人里有几个，25%；先问单样的人数再问两样的，只剩 11%。` },
    { f: "现在还不清楚的", s: `${tag("open")} 数人头是不是一定能救？后来 1032 人分组重做，都问「一百个里有几个」。第一个人物：只说一样，平均填 10 个；两样都说，反而填 19 个，数人头没救过来。换一个人物，18 对 15，没有反。为什么有的人物行、有的不行，还没说清。` },
  ]
  host.innerHTML = `<h2>加一个条件，就是再乘一个不到一的数</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), pc = (v) => `${Math.round(v * 100)}%`
  drag(host, "sh", (v) => { share = v; redraw() }, pc); drag(host, "p", (v) => { p = v; redraw() }, pc); drag(host, "n", (v) => { n = v; redraw() }); drag(host, "q", (v) => { q = v; redraw() }, (v) => `${(v * 100).toFixed(1)}%`); drag(host, "m", (v) => { m = v; redraw() })
  exercise($("#ex", host), { q: "周末要成行，得三件事都成：不下雨、买到票、朋友有空，每件九成。全成的机会是百分之几？", unit: "%", ok: (v) => Math.abs(v - 72.9) < 0.6 || Math.abs(v - 0.729) < 0.006, right: "0.9 × 0.9 × 0.9 = 72.9%。每件都很有把握，四次里还是会黄一次多。", wrong: "三个九成乘在一起。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>最有名的那道站得住，换个人物就不一定</h2><div class="verdict">${stamp("ok")}<div><p><b>「说得更细，反而觉得更可能」</b></p><p>${tag("data")} 1983 年那个人物，事先登记过的 1032 人重做里又看到了：两样都说的，填得比只说一样的还多。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「不管说谁都会这样」</b></p><p>${tag("data")} 同一次重做里，另一个人物没做出来。拿点数打赌时，排反的也少一些，60 人里 56%。</p></div></div><p class="lead">细的故事不是没用。细，才查得出真假。只是查以前，它比粗的那句更容易错。</p>${src(["Tversky 和 Kahneman 1983，读了大部分。85%、57%、56% 是同一个人物的不同问法，58%、25%、11% 是体检那题。", "Mellers、Hertwig 和 Kahneman 2001，两派合做的实验，只读了介绍。", "事先登记的 1032 人重做，发表在 Meta-Psychology，读了结果部分。每人只答一句，各组平均来比。", "小禾和六句话是我编的，没有拿它做过实验。"])}`
}

export default {
  id: "finer",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听到特别细、特别顺的预测，先减分", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 86, 204, 116, "a bold");[[160, 150, "b"], [226, 118, "b"], [292, 86, "b"], [358, 60, "b"]].forEach(([x, h, c], i) => { const k = [1, 0.8, 0.64, 0.51][i]; p.wash(block(x, 204 - 140 * k, 48, 140 * k), i ? "b" : "a"); p.ink(rect(x, 204 - 140 * k, 48, 140 * k), (i ? "b" : "a") + " bold") }); p.ink(arrow([190, 44], [290, 60], [392, 112]), "bold dash") }, text: "「他先涨价，对手跟着涨，三个月后退出，然后我们接手」，听着很顺，其实是四件事都得成。一句一句拆开，各给几成，再乘起来。", note: "这个例子是我编的。拆开再乘，要假设几步互不相干；互相牵连的话，数会变，但全成还是不会比单步更可能。", ask: "五步的计划，每步八成把握。全成的机会约是多少？为什么越细越难全中？", ans: "0.8 的 5 次方，约 33%。每加一步，就再乘一个不到一的数。" },
}
