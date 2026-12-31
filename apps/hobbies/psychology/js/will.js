// 想改就能改吗
import { rebound, lowest, rank, tail } from "./change.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "will")
const WISH = [["更不容易心烦", 26.7], ["更有条理", 26.1], ["更外向", 24.6], ["更好奇", 7.4], ["更体谅人", 4.1]]
const line100 = (w, marks, say) => { const l = 16, r = w - 16, x = (v) => l + ((v - 50) / 50) * (r - l); return plot(w, marks.length * 48 + 46, marks.map(([n, v, c], i) => { const y = 22 + i * 48; return T(l, y, n, "hand", "start") + L(l, y + 16, r, y + 16, "off") + L(x(50), y + 16, x(v), y + 16, c + " bold") + D(x(v), y + 16, 7, c) + T(x(v) + (v > 90 ? -14 : 14), y + 22, Math.round(v), "hand " + c, v > 90 ? "end" : "start") }).join("") + [50, 75, 100].map((v, i) => T(x(v), marks.length * 48 + 36, v, "soft", ["start", "middle", "end"][i])).join(""), say) }

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let pick = -1, got = null
  host.innerHTML = `<h2>挑一样想改的，猜三个月能改多少</h2><p class="lead">1523 个大人装了一个应用，每天在手机上练，练三个月。你会挑哪一样？</p><div class="chips" role="group" aria-label="想改哪一样">${WISH.map(([n], i) => `<button type="button" data-i="${i}" aria-pressed="false">${n}</button>`).join("")}</div><div class="gauge"><label for="g">一百个人排队，一个人原来正好排第 50。练三个月，能排到第几？</label><input id="g" type="range" min="50" max="100" step="1" value="50"><p><span>没动</span><output>拖一拖</output><span>最前面</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>猜好了</button></div>`
  const s = $("#g", host), ready = () => ($("#ok", host).disabled = pick < 0 || got == null), set = () => { got = +s.value; $("output", host).textContent = `第 ${got}`; ready() }
  s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
  $$(".chips button", host).forEach((b) => (b.onclick = () => { pick = +b.dataset.i; $$(".chips button", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); ready() }))
  $("#ok", host).onclick = () => { addRun(S, save, { id: "will", at: new Date().toISOString(), pick, g: got }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), v = g?.g, say = !g ? "练三个月，从第 50 走到第 67" : v > 75 ? "你猜多了：练三个月，大约到第 67" : v < 58 ? "你猜少了：练三个月，大约到第 67" : "你猜得很近：练三个月，大约到第 67"
  host.innerHTML = `<h2>${say}</h2><div class="wide" id="c"></div><p class="mark low">原来排第 50 的人，三个月以后排第几</p><p class="lead">${tag("data")} 光有「想改」，几乎不动；每天有人推着做小事，才挪得动一截。${g ? `你挑的「${WISH[g.pick][0]}」，那次报名的人里有 ${WISH[g.pick][1]}% 也挑了它。` : ""}</p><p class="lead">可是第 67 这个数，里面还掺着别的东西。下一格先问：真的是练出来的吗？</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一次" : "先去猜一猜"}</button></div>`
  const list = [["没想改的人", rank(0.04), "a"], ["光想改，没人推", rank(0.14), "a"], ["用应用练三个月", rank(0.44), "b"], ...(g ? [["你猜的", v, "soft"]] : [])]
  chart($("#c", host), ctx, (w) => line100(w, list, list.map(([n, a]) => `${n} 第 ${Math.round(a)}`).join("，")))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一个人拿着手机，旁边一条往上的线">
  ${part("gr", (p) => p.ink(line(20, 262, 460, 262), "soft"))}
  ${part("ax", (p) => p.ink(line(200, 72, 200, 236) + line(200, 236, 440, 236), "bold"))}
  ${part("up", (p) => p.ink(curve([212, 206], [290, 180], [360, 130], [428, 104]), "b fat"))}
  ${part("me", (p) => { man(p, 90, 260, 120, "a bold"); p.wash(block(118, 176, 24, 40), "b"); p.ink(rect(118, 176, 24, 40), "b bold") })}
  ${part("do", (p) => [0, 1, 2, 3].forEach((i) => p.ink(rect(222 + i * 52, 246, 20, 14) + poly([226 + i * 52, 252], [231 + i * 52, 257], [241 + i * 52, 245]), "b")))}
  ${part("dip", (p) => { p.ink(line(204, 150, 436, 150), "soft dash"); p.ink(curve([212, 150], [262, 216], [330, 156], [428, 150]), "a fat") })}
  ${part("two", (p) => { man(p, 52, 260, 96, "a bold"); man(p, 128, 260, 96, "bold"); p.ink(line(112, 214, 144, 238) + line(112, 238, 144, 214), "soft bold") })}
  ${part("flat", (p) => p.ink(curve([212, 206], [300, 200], [360, 208], [428, 212]), "bold"))}
  <text class="m b" id="q1" x="240" y="34">小事做多了，真的变了</text><text class="m a" id="q2" x="240" y="34">最低谷的时候才来报名</text><text class="m" id="q3" x="240" y="34">找一群先等着、不练的人</text>
  <text class="m b" id="n1" x="404" y="90">练的</text><text class="m" id="n2" x="404" y="196">先等着的</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.4, 18), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  put(q, "gr", 0, 0); put(q, "ax", 0, 0); put(q, "me", 0, 0, 1 - C); put(q, "two", 0, 0, C); put(q, "up", 0, 0, Math.max(t < 10 ? 1 : 0, C * fade(t, 19))); put(q, "do", 0, 0, A); put(q, "dip", 0, 0, B); put(q, "flat", 0, 0, C * fade(t, 20)); op("n1", C * fade(t, 19)); op("n2", C * fade(t, 20))
  op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是练出来的，还是本来就要回升？</h2><div id="film"></div>${fold("还有一种可能：只是嘴上说变了", `<p>花了三个月，谁都想觉得没白花，打分时就给自己高一点。</p><p>所以那项研究还去问了家人和朋友，他们不知道该往哪边打。想往上改的，旁人也看出来了，约 0.35；想往下改的，旁人没看出来。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "练了三个月，分数真的上去了。" }, { t: 3.6, cap: "第一种解释：练出来的。每天一件小事，做着做着就成了习惯。" }, { t: 10.2, cap: "第二种解释：人在最不顺的时候才想改。过一阵，不练也会回升。" }, { t: 17.2, cap: "怎么分？抽签留一群人先等着，只打分，不练。" }, { t: 22.4, cap: "2021 年这么做了：练的涨 0.44，先等着的没涨。" }, { t: 27, cap: "可是先等着的只等了一个月，练的练了三个月。还不算完全公平。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let rel = 0.8, k = 2
  const Q = {}
  const dip = (w) => { const q = (Q[rel] ??= lowest(5, 300, rel)), low = q.slice(0, 100), H = 236, l = 20, r = w - 20, x = (v) => l + ((clamp(v, -3, 3) + 3) / 6) * (r - l), av = (a, j) => a.reduce((s, v) => s + v[j], 0) / a.length, up = rebound(rel), m = -tail(1 / 3); return plot(w, H, [["第一次量", 0], ["什么都不做，再量一次", 1]].map(([n, j]) => { const y = 34 + j * 92; return T(l, y - 12, n, "hand", "start") + q.map((v, i) => D(x(v[j]), y + 4 + ((i * 7919) % 101) * 0.38, 3, (i < 100 ? "b" : "soft") + " thin1")).join("") + L(x(m + j * up), y - 4, x(m + j * up), y + 50, "b bold") }).join("") + T(w / 2, 222, `最低那三分之一，自己涨了 ${up.toFixed(2)}`, "hand b"), `尺子可靠 ${rel.toFixed(2)}，最低三分之一什么都不做，涨 ${up.toFixed(2)}`) }
  const two = (w) => { const l = 16, r = w - 16, c = l + (r - l) * 0.24, x = (v) => c + (v / 0.6) * (r - c - 40); return plot(w, 226, L(c, 14, c, 196, "bold") + [["自己打分，练的人", 0.44, "b"], ["自己打分，先等着的人", -0.12, "a"], ["旁人打分，练的人", 0.35, "b"]].map(([n, v, k], i) => { const y = 34 + i * 62; return `<rect class="bar ${k}" x="${Math.min(c, x(v)).toFixed(1)}" y="${y}" width="${Math.abs(x(v) - c).toFixed(1)}" height="24"/>` + T(c + 8, y - 7, n, "hand", "start") + T(v > 0 ? x(v) + 8 : c + 8, y + 18, v > 0 ? `+${v}` : `−${-v}`, "hand", "start") }).join("") + T(r, 218, "想往上改的人，变了几个标准差", "soft", "end"), "练的人自评涨 0.44，先等着的人降 0.12，旁人看练的人涨 0.35") }
  const pool = (w) => rows(w, [{ name: "七项研究合起来", v: 0.22, lo: 0.005, hi: 0.433, c: "b", say: "0.22" }, { name: "什么都不做的回弹，尺子可靠 0.8", v: 0.218, c: "a", say: "0.22" }], { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], show: (v) => v, gap: 58, label: "合起来 0.22，范围 0.005 到 0.433；最低三分之一的回弹也是 0.22" })
  const chore = (w) => { const H = 236, l = 48, r = w - 16, x = (v) => l + (v / 2) * (r - l), y = (v) => 104 - (v / 0.27) * 92, m = -0.04 + 0.045 * k; return plot(w, H, L(l, 12, l, 196) + L(l, y(0), r, y(0), "soft dash") + [0.2, 0, -0.2].map((v) => T(l - 6, y(v) + 5, v > 0 ? "+0.2" : v, "soft", "end")).join("") + P([[x(0), y(-0.14)], [x(2), y(0.175)]], "a bold") + D(x(k), y(m * 3.5), 8, "b") + T(clamp(x(k) - 6, l + 44, r - 30), y(m * 3.5) - 18, `${m < 0 ? "−" : "+"}${Math.abs(m * 3.5).toFixed(2)}`, "hand b xl") + [0, 1, 2].map((v) => T(x(v), 218, v, "soft", v === 2 ? "end" : "middle")).join(""), `一周做 ${k} 件，一学期外向${m < 0 ? "降" : "涨"} ${Math.abs(m * 3.5).toFixed(2)}`) + '<p class="mark low">横着是一周真的做完几件，竖着是一学期变了多少</p>' }
  const figs = [dip, two, pool, chore, two]
  const steps = [
    { f: "回弹 = (1 − 可靠) × 1.09", s: `${tag("math")} 尺子会抖。第一次量得最低的人，有一部分是那天刚好抖到了低处，下次多半会高一点。最低三分之一平均低 1.09 个标准差，抖掉的那份会还回来。什么都没练，照样「进步」。`, side: slide("q", "尺子有多可靠", 0.5, 1, 0.02, 0.8, "0.80") },
    { f: "所以要一群先等着的人", s: `${tag("data")} 抽签分组，两边的回弹应该一样多，相减就扣掉了。练的涨 0.44，等的反而降 0.12。旁人看出来的小一点，0.35，而且平均每人还不到一个旁人。漏洞也在：等的那群只等了一个月。` },
    { f: "0.22 里，有多少是回弹", s: `${tag("data")} 2024 年有人汇总了 30 项研究，能合起来算的只有七项，平均 0.22，范围的下头差点碰到零。${tag("math")} 它比的是练前和练后，没有扣先等着的人。要是来的全是最低的三分之一，光回弹就有 0.22。真来的人没这么极端，可是这笔账得记着。` },
    { f: "只答应不做，反而往下掉", s: `${tag("data")} 377 个大学生，每周自己挑几件小事去做。一件没做的，外向一学期还降了一点；一周做两件的，涨 0.17。答应得多、做得少的，几乎每样都往下走。拖一拖。这不是抽签分的组，也可能是本来就在变好的人才做得完。`, side: slide("k", "一周真的做完几件", 0, 2, 0.5, 2) },
    { f: "现在还不清楚的", s: `${tag("open")} 大多只跟了三个月，一年以后还在不在，不知道。参加的人年轻、自愿、在欧美。每样性格单独看，只有外向和条理的范围没碰到零。最省事、最管用的练法是哪种，也还没比出来。` },
  ]
  host.innerHTML = `<h2>最低的那群人，不管也会涨</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "q", (v) => { rel = v; redraw() }, (v) => v.toFixed(2)); drag(host, "k", (v) => { k = v; redraw() })
  exercise($("#ex", host), { q: "尺子可靠 0.7，挑出最低的三分之一，什么都不做。下次平均会涨多少个标准差？", ok: (v) => Math.abs(v - 0.327) < 0.012, right: "0.3 × 1.09 ≈ 0.33。", wrong: "先算 1 − 0.7，再乘 1.09。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>有计划地练能动一点，光想几乎没用</h2><div class="wide" id="ev"></div><p class="mark low">有计划地练，每样变多少；横线碰到零，就还说不准</p><div class="verdict">${stamp("cond")}<div><p><b>「有计划地练，性格能动一点」</b></p><p>${tag("data")} 最大的一次 1523 人报名，875 人真的开始。涨的那截三个月后还在。可是好的对照组太少，确切能动多少还没定。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「只要真心想改就行」</b></p><p>${tag("data")} 三个月里，想改的人只动 0.14，没想改的动 0.04。想，是开头，不是办法。</p></div></div><p class="lead">这些都是普通人想调一调自己。心里难受得过不下去，该找的是人，不是应用。</p>${src(["Stieger 等 2021，读了大部分。有一处说练十周，有一处说三个月。", "2024 年的汇总，30 项研究、7719 人，读了大部分。0.22 那个数只比练前和练后。", "Hudson 等 2019，377 个学生，读了大部分。0.17 是论文给的一学期估计，图上的直线是照「不做每月 −0.04、一周两件每月 +0.05」画的。", "「排到第几」是我按正态分布换算的。"])}`
  chart($("#ev", host), ctx, (w) => { const l = 16, r = w - 20, x = (v) => l + ((v + 0.5) / 1.45) * (r - l), list = [["外向", 0.38, 0.078, 0.68], ["平稳", 0.33, -0.171, 0.83], ["条理", 0.31, 0.049, 0.571], ["好奇", 0.21, -0.469, 0.879], ["体谅", 0.15, -0.229, 0.521]], H = list.length * 48 + 44; return plot(w, H, L(x(0), 10, x(0), H - 34, "soft dash") + list.map(([n, v, lo, hi], i) => { const y = 24 + i * 48, c = lo > 0 ? "a" : "b"; return T(l, y, n, "hand", "start") + L(x(lo), y + 14, x(hi), y + 14, c + " bold") + D(x(v), y + 14, 7, c) + T(x(v), y + 2, v.toFixed(2), "hand " + c) }).join("") + [0, 0.5].map((v) => T(x(v), H - 12, v, "soft")).join(""), list.map(([n, v, lo, hi]) => `${n} ${v}，范围 ${lo} 到 ${hi}`).join("；")) })
}

export default {
  id: "will",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "把「我想更有条理」，换成一件今天能做的小事", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 96, 204, 116, "a bold"); p.ink(oval(104, 48, 54, 30) + oval(70, 86, 6) + oval(62, 100, 3), "soft dash"); p.text(104, 54, "更有条理", "m"); p.ink(arrow([178, 110], [232, 110]), "bold"); p.wash(block(262, 40, 150, 156), "b"); p.ink(rect(262, 40, 150, 156), "b bold"); [70, 108, 146].forEach((y, i) => { p.ink(rect(278, y, 20, 18) + line(310, y + 10, 394, y + 10), "b"); if (i < 2) p.ink(poly([280, y + 8], [287, y + 15], [302, y - 4]), "a fat") }) }, text: "小到五分钟能做完：睡前把明天要带的东西放门口；下课主动问一个人一句话。一周定两件，做完打勾。宁可少定，别定了不做。", note: "「一周两件」来自那 377 个学生，两个例子是我举的。", ask: "一群最焦虑的人喝了某种茶，一个月后好多了。为什么不能说茶管用？", ans: "挑的是最低谷的人，不喝也会回升一截。要抽签留一群不喝的，两边相减，剩下的才可能是茶。" },
}
