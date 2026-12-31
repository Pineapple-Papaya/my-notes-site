// 轻轻推一把
import { wobble, bar as line95, passes, printed, trials, need, fill, PULL } from "./lay.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "push")
const WORD = ["不写", "多数人都来", "写清做什么"], LINE = ["", "去年多数同学都来了", "每周三晚上一起修旧自行车，一次一小时"]
const name = (t) => [t[0] ? "默认勾好" : "默认空着", t[1] ? "放第一行" : "放最后", t[2] ? WORD[t[2]] : ""].filter(Boolean).join("，")

// ---------- 1 先做 ----------
let tries = null, form = [0, 0, 0]
function step1(host, ctx) {
  tries ??= []
  host.innerHTML = `<h2>设计一张报名表，看看多少人留下名字</h2><div class="design"><div class="sheet" aria-hidden="true"></div><div class="segs one">${seg("on", "修车社那一格", ["空着", "替他勾好"], form[0])}${seg("top", "放在哪", ["最后一行", "第一行"], form[1])}${seg("word", "旁边写什么", WORD, form[2])}</div></div><div class="row mid"><button type="button" class="main" id="send">发给一千个同学</button><button type="button" id="ok" disabled>看结果</button></div><p class="mark" id="say" aria-live="polite"></p><p class="note">一千个同学是程序演的，他们有多容易被推，是我照研究里的大小编的。至少试两种。</p>`
  const show = (msg) => { const box = (on, s, w = "") => `<li class="${s === "修车社" ? "it" : ""}"><i>${on ? "✓" : ""}</i><span>${s}${w ? `<small>${w}</small>` : ""}</span></li>`, us = box(form[0], "修车社", LINE[form[2]]), rest = [box(0, "合唱团"), box(0, "跑步队"), box(0, "读书会")]; $(".sheet", host).innerHTML = `<b>社团报名表</b><ul>${(form[1] ? [us, ...rest] : [...rest, us]).join("")}</ul>`; $("#ok", host).disabled = new Set(tries.map((t) => t.slice(0, 3).join())).size < 2; const t = tries.at(-1); $("#say", host).textContent = msg && t ? `${name(t)}：${t[3]} 人留下了名字` : tries.length ? `已经试了 ${tries.length} 次` : "先发一次看看" }
  $$("[data-seg]", host).forEach((b) => (b.onclick = () => { const k = { on: 0, top: 1, word: 2 }[b.dataset.seg]; form[k] = +b.dataset.i; $$(`[data-seg="${b.dataset.seg}"]`, host).forEach((x) => x.setAttribute("aria-pressed", x === b)); show() }))
  $("#send", host).onclick = () => { const r = fill(1 + Math.floor(Math.random() * 1e9), { on: form[0], top: form[1], word: form[2] }); tries.push([...form, r.stay, r.come]); if (tries.length > 8) tries.shift(); show(true) }
  $("#ok", host).onclick = () => { addRun(S, save, { id: "push", at: new Date().toISOString(), tries }); tries = null; form = [0, 0, 0]; ctx.go(2) }
  show()
}

// ---------- 2 你的结果 ----------
const DEMO = [[0, 0, 0, 304, 243], [1, 0, 0, 571, 309], [0, 1, 1, 341, 270]]
function sheets(w, list) {
  const l = 14, r = w - 14, W = r - l, gap = 64
  return plot(w, list.length * gap + 34, list.map((t, i) => { const y = 26 + i * gap; return T(l, y - 6, name(t), "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="28"/><rect class="bar aw" x="${l}" y="${y}" width="${((t[3] / 1000) * W).toFixed(1)}" height="28"/><rect class="bar a" x="${l}" y="${y}" width="${((t[4] / 1000) * W).toFixed(1)}" height="28"/>` + T(l + (t[4] / 1000) * W - 6, y + 20, t[4], "hand paper", "end") + T(l + (t[3] / 1000) * W + 8, y + 20, t[3], "hand", "start") }).join("") + T(l, list.length * gap + 26, "浅的：留下名字　深的：真的来了", "soft", "start"), list.map((t) => `${name(t)}：${t[3]} 人留下名字，${t[4]} 人真的来了`).join("；"))
}
function step2(host, ctx) {
  const g = runs().at(-1)?.tries, use = g ?? DEMO, avg = (on, k) => { const z = use.filter((t) => t[0] === on); return z.length ? z.reduce((a, t) => a + t[k], 0) / z.length : null }, a1 = avg(1, 3), a0 = avg(0, 3), both = a1 != null && a0 != null
  host.innerHTML = `<h2>${both ? `替他勾好，留下名字的多了 ${Math.round((a1 - a0) / 10)} 个百分点` : a1 == null ? "你没试过替他勾好" : "你每次都替他勾好了"}</h2><div class="wide" id="c"></div>${g ? "" : '<p class="mark low">这三张表是示意</p>'}<p class="lead">${both ? `可是真的来了的，只多 ${Math.max(0, Math.round((avg(1, 4) - avg(0, 4)) / 10))} 个百分点。被勾上的人里，有些只是没看见那一格。` : "把那一格换一换，再发一次，差别就出来了。"}挪到第一行、加一句话，差别小得常常被晃动盖住。</p><p class="lead">${tag("data")} 2019 年的汇总里，只分「做和不做」的 38 份数据，替人勾好平均多约 27 个百分点。美国两个专门做这件事的机构，各种轻推放在一起，平均多 1.4 个。我编的同学就是照这两个大小来的，真来不来那部分是我编的。</p><div class="two2 fair"><div><h3 class="a">什么时候是帮忙</h3><p>勾的是多数人本来就想要的；一眼看得见；想取消，点一下就行。</p></div><div><h3 class="b">什么时候是坑人</h3><p>勾的是对商家好的；字很小，藏在后面；想取消要打电话、等好几天。</p></div></div><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再设计一次" : "先去设计一张"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的记录</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => sheets(w, use))
  $("#redo", host).onclick = () => { tries = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "push"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const tick = (p, x, y, c, on = 1) => { p.ink(rect(x, y, 34, 34), "bold"); on && p.ink(line(x + 7, y + 18, x + 15, y + 27) + line(x + 15, y + 27, x + 33, y - 2), c + " fat") }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：懒得动。第二种：以为是推荐。第三种：觉得已经是自己的">
  ${part("bx", (p) => { p.ink(rect(290, 70, 150, 176), "bold"); tick(p, 310, 92, "b"); p.ink(line(358, 110, 424, 110) + line(312, 152, 424, 152) + line(312, 180, 424, 180) + line(312, 208, 390, 208), "soft") })}
  ${part("mn", (p) => { man(p, 110, 250, 116, "a bold"); p.ink(line(40, 252, 450, 252), "soft") })}
  <text class="m" id="a1" x="130" y="96">还得改，算了</text><text class="m" id="b1" x="150" y="96">勾好的，大概是推荐吧</text><text class="m" id="c1" x="150" y="96">都算我一个了，退掉可惜</text>
  ${part("pt", (p) => { man(p, 246, 250, 104, "b"); p.ink(line(264, 196, 300, 150), "b bold") })}
  ${part("dr", (p) => { p.ink(rect(44, 60, 170, 180), "soft"); [[84, 0.05, "a"], [138, 0.31, "b"], [192, 0.32, "b"]].forEach(([y, v, c]) => { p.wash(block(230, y, 30 + v * 480, 26), c); p.ink(rect(230, y, 30 + v * 480, 26), c + " bold") }) })}<text class="m" id="d1" x="130" y="104">懒得动</text><text class="m" id="d2" x="130" y="158">以为是推荐</text><text class="m" id="d3" x="130" y="212">已经是我的了</text><text class="m" id="d4" x="240" y="278">这一条越强，替人勾好就越管用</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), Z = fade(t, 21.4, 22), E = 1 - fade(t, 20.2, 20.8)
  put(q, "bx", 0, 0, E); put(q, "mn", 0, 0, E); op("a1", fade(t, 2, 2.6, 6.4)); op("b1", fade(t, 8, 8.6, 12.6)); put(q, "pt", 0, 0, fade(t, 9.2, 9.8, 12.6)); op("c1", fade(t, 14.2, 14.8, 19.6)); put(q, "dr", 0, 0, Z);["d1", "d2", "d3", "d4"].forEach((i) => op(i, Z))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>不去改那个勾，是懒，是信，还是舍不得？</h2><div id="film"></div>${fold("怎么分开这几种", `<p>一样一样地加减：让取消变得更省事；说清楚这个勾是谁定的、为什么；提醒他「你现在还什么都没选」。看哪一样一动，留下的人就变。</p><p>${tag("data")} 2019 年的汇总给 58 份数据逐个打分：看着像推荐的、看着像已经归自己的，替人勾好就更管用；省不省事倒看不出关系。写论文的人自己说，这种打分比较粗，先当线索。</p>`)}`
  player($("#film", host), ctx, { dur: 29, svg: film(), tick: pose, marks: [{ t: 0, cap: "那一格已经替他勾好了。" }, { t: 2, cap: "第一种解释：懒得动，或者根本没看见。" }, { t: 7.6, cap: "第二种解释：以为勾好的就是推荐的。" }, { t: 13.8, cap: "第三种解释：心里已经算上自己一份，退掉像丢了什么。" }, { t: 21, cap: "汇总里打分一比：后两种看得出来，懒得动反而看不出来。" }] })
}

// ---------- 4 再深一层 ----------
const B0 = 0.2, D0 = 0.014, pc = (v, d = 1) => `${(v * 100).toFixed(d)}`
function step4(host, ctx) {
  const SIZE = [100, 200, 500, 1000, 2000, 5000, 10000, 20000]
  let k = 1, seed = 4
  const N = () => SIZE[k]
  const shake = (w) => { const n = N(), l = 14, r = w - 14, b = 150, s = wobble(B0, D0, n), c = line95(B0, D0, n), hi = 0.16, x = (v) => l + ((v + 0.13) / (hi + 0.13)) * (r - l), y = (v) => b - v * 128, f = (v) => Math.exp(-(((v - D0) / s) ** 2) / 2), pts = Array.from({ length: 291 }, (_, i) => { const v = -0.13 + (i / 290) * (hi + 0.13); return [x(v), Math.max(8, y(f(v)))] }); return plot(w, 230, `<path class="area b" d="M${x(c).toFixed(1)} ${b}${pts.filter((p) => p[0] >= x(c)).map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("")}L${r} ${b}Z"/>` + P(pts, "a bold") + L(l, b, r, b) + L(x(D0), b, x(D0), 14, "soft dash") + L(x(c), b + 4, x(c), 30, "b bold") + [-0.1, 0, 0.1].map((v) => T(x(v), b + 20, v ? pc(v, 0) : "0", "soft")).join("") + T(r, b + 42, "两组差几个百分点", "soft", "end") + T(l, b + 42, "虚线：真的 1.4", "soft", "start") + T(w / 2, 224, `过线的机会 ${passes(B0, D0, n) < 0.1 ? pc(passes(B0, D0, n)) : pc(passes(B0, D0, n), 0)}%`, "hand b xl"), `每组 ${n} 人，过线的机会 ${pc(passes(B0, D0, n))}%`) }
  const hills = (w) => { const n = N(), all = trials(seed, 400, B0, D0, n), l = 14, r = w - 14, W = r - l, bins = 28, lo = -0.12, hi = 0.16, cell = (hi - lo) / bins, h = Array.from({ length: bins }, () => [0, 0]); all.forEach(([v, ok]) => { h[clamp(Math.floor((v - lo) / cell), 0, bins - 1)][ok ? 1 : 0]++ }); const m = Math.max(...h.map((q) => q[0] + q[1])), b = 150, s = W / bins, x = (v) => l + ((v - lo) / (hi - lo)) * W, out = all.filter((q) => q[1]), av = out.length ? out.reduce((a, q) => a + q[0], 0) / out.length : null, mean = all.reduce((a, q) => a + q[0], 0) / 400; return plot(w, 250, h.map(([p, q], i) => { const X = l + i * s, u = (v) => (v / m) * 126; return `<rect class="bar aw" x="${(X + 0.8).toFixed(1)}" y="${(b - u(p)).toFixed(1)}" width="${(s - 1.6).toFixed(1)}" height="${u(p).toFixed(1)}"/><rect class="bar b" x="${(X + 0.8).toFixed(1)}" y="${(b - u(p) - u(q)).toFixed(1)}" width="${(s - 1.6).toFixed(1)}" height="${u(q).toFixed(1)}"/>` }).join("") + L(l, b, r, b) + [-0.1, 0, 0.1].map((v) => T(x(v), b + 20, v ? pc(v, 0) : "0", "soft")).join("") + T(l, 200, `全部 400 个：平均 ${pc(mean)}`, "hand a", "start") + T(l, 236, av == null ? "一个也没过线" : `登出来的 ${out.length} 个：平均 ${pc(av)}`, "hand b xl", "start"), `每组 ${n} 人的 400 个实验，全部平均 ${pc(mean)}，过线的 ${out.length} 个平均 ${av == null ? "没有" : pc(av)}`) }
  const real = (w) => rows(w, [{ name: "两个机构做的，126 个实验", v: 1.4, c: "a" }, { name: "登在期刊上的", v: 8.7, c: "b" }], { min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10], show: (v) => v, axis: "多几个百分点", label: "1.4 和 8.7 个百分点" })
  const fix = (w) => rows(w, [{ name: "全部，没扣", v: 0.43, lo: 0.38, hi: 0.48, c: "b" }, { name: "全部，扣掉偏差", v: 0.04, lo: 0, hi: 0.14, c: "a" }, { name: "换摆法的，扣掉以后", v: 0.12, lo: 0, hi: 0.43, c: "a" }, { name: "给信息的，扣掉以后", v: 0, c: "a", say: "0" }], { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], show: (v) => +v.toFixed(2), axis: "差几个标准差", label: "0.43、0.04、0.12、0" })
  const figs = [shake, hills, real, fix, fix]
  const show = (v) => `${SIZE[v].toLocaleString("en")} 人`
  const steps = [
    { f: `晃动 = √(${frac("2p(1 − p)", "n")})，差过它的 1.96 倍才算数`, s: `${tag("math")} 底子两成，真的多 1.4 个百分点。每组 200 人，两组光凭运气就能差出四个百分点，真的那 1.4 埋在里面，只有约 5% 的实验过得了线。每组两万人，才有 93%。`, side: slide("k1", "每组几个人", 0, 7, 1, 1, "200 人") },
    { f: "只登过线的，小作用就变大了", s: `${tag("math")} 做 400 个一样的实验，橙的过了线，登出来；浅的没过线，留在抽屉里。每组 200 人时，登出来的平均像有 9.6 个百分点，是真的七倍。没有人造假，只是抽屉没打开。`, side: slide("k2", "每组几个人", 0, 7, 1, 1, "200 人") + '<div class="row"><button type="button" id="again">再做 400 个</button></div>' },
    { f: "真的机构，真的对照", s: `${tag("data")} 美国两个机构把自己做的 126 个实验全拿出来，一共两千三百多万人，平均多 1.4 个百分点。登在期刊上的同类实验，平均多 8.7。写论文的人算下来，「只登过线的」加上人数少，就能解释整个差距。` },
    { f: "扣掉偏差以后，还剩多少", s: `${tag("data")} 2022 年有人把各种轻推放在一起重算，没扣的平均是 0.43 个标准差，扣掉以后只剩 0.04。给信息的一类是 0。换摆法的剩 0.12，可是区间从 0 一直到 0.43，说不准。` },
    { f: "现在还不清楚的", s: `${tag("open")} 平均小，不等于每一种都小。替人勾好好像是其中最管用的，可是那篇 0.68 的汇总没有像上面那样扣偏差。扣多少才对，写论文的人自己也还在争。` },
  ]
  host.innerHTML = `<h2>小作用是怎么看起来很大的</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  const set = (v) => { k = v; for (const id of ["k1", "k2"]) { $("#s-" + id, host).value = v; $("#o-" + id, host).textContent = show(v) } redraw() }
  drag(host, "k1", set, show); drag(host, "k2", set, show); $("#again", host).onclick = () => { seed += 17; redraw() }
  exercise($("#ex", host), { q: "底子两成，真的多 1.4 个百分点。想有八成机会过线，每组约要多少人？用 n = 2p(1 − p) × 2.8² ÷ 差²，p 取中间的 0.207。", unit: "人", ok: (v) => Math.abs(v - need(B0, D0)) < 450, right: "2 × 0.207 × 0.793 × 7.84 ÷ 0.014² ≈ 13132，每组一万三千多人。", wrong: "差是 0.014，要平方。2.8 是 1.96 加 0.84。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>替人勾好还算管用，别的推法小得多</h2><div class="verdict">${stamp("cond")}<div><p><b>「默认勾好，留下的人就多」</b></p><p>${tag("data")} 58 份数据里 46 份是这样，10 份看不出，2 份反过来。买东西的事上明显，环保的事上弱。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「稍微换个摆法，就能大大改变人」</b></p><p>${tag("data")} 扣掉「只登过线的」，平均只剩一点点。126 个真实验，平均多 1.4 个百分点。</p></div></div><p class="lead">1.4 个百分点也不是没用：推的是好事，花的钱又少，几百万人里就是好几万人。</p>${src(["Jachimowicz 等 2019，58 份数据，七万三千多人，读了大部分。", "DellaVigna 和 Linos，126 个实验，读的是 2020 年稿子的摘要。", "Maier 等 2022，读的是全文，重算 Mertens 等的数据。", "过线的机会、登出来的平均，是我按正态分布算的，也用程序各跑了二十万次对过。", "报名表和一千个同学是编的。"])}`
}

export default {
  id: "push",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "填表的时候，找一找哪个是替你勾好的", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 90, 204, 116, "a bold"); p.ink(rect(210, 24, 210, 172), "bold");[46, 88, 130].forEach((y, i) => { tick(p, 230, y, "b", i === 1); p.ink(line(284, y + 18, 400, y + 18), i === 1 ? "b bold" : "soft") }); p.ink(arrow([136, 80], [180, 92], [220, 104]), "b bold") }, text: "装软件、买票、办会员，按「下一步」以前，把勾好的那几格挨个看一眼：这是我想要的，还是别人替我想的？", note: "例子是我举的。", ask: "真的作用只有 1.4 个百分点，为什么登出来的实验看着像有九个多？", ans: "每组人少，晃动大，要碰巧差出很多才过线。只登过线的，留下的全是碰巧大的那些，平均就被抬高了。" },
}
