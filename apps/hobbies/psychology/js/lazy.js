// 人一多就偷懒
import { effort, fitCare, split, beat } from "./crowd.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const TEAM = [0, 1, 1, 0], SEC = 8 // 自己、合着、合着、自己
const runs = () => S().runs.filter((r) => r.id === "lazy")
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
const rope = (n, c = "b") => draw(480, 150, (p) => { p.ink(line(20, 78, 460, 78), "bold"); for (let i = 0; i < n; i++) { const x = 90 + i * 56; if (i === 0) p.wash(disc(x, 100, 16, 40), c); man(p, x, 142, 82, i ? "" : c + " bold"); p.ink(line(x, 96, x - 20, 79), i ? "" : c + " bold") } p.ink(line(36, 66, 36, 90) + line(28, 78, 44, 78), "a bold") }, { label: n > 1 ? "六个人拉一根绳子，最前面是你" : "你一个人拉一根绳子" })

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const got = []
  let stop = () => {}
  ctx.end(() => stop())
  const ready = () => {
    const k = got.length, t = TEAM[k]
    host.innerHTML = `<h2>${k ? `第 ${k + 1} 轮，${t ? "六个人合着算" : "只算你一个人的"}` : "拔河：八秒里，按得越快，拉得越狠"}</h2><div class="wide">${rope(t ? 6 : 1)}</div><p class="lead">${k ? "" : "一共四轮。有时只有你，有时和五个人一队。"}${t ? "六个人按的次数加在一起，只记一个总数，看不出谁按了多少。" : "这一轮只有你，按了多少次，记的就是你的。"}</p><div class="row mid"><button type="button" class="main" id="go">准备好了</button></div>`
    $("#go", host).onclick = () => play()
    if (k) $("#go", host).focus({ preventScroll: true })
  }
  const play = () => {
    const t = TEAM[got.length]
    host.innerHTML = `<h2>${t ? "合着拉" : "自己拉"}</h2><button type="button" class="pull" id="pull"><b>按</b><span>连着点，或者连着敲空格</span></button><div class="clock"><u></u></div><p class="purse">${t ? "全队一共 " : "你 "}<b id="n">0</b> 次</p>`
    const btn = $("#pull", host), bar = $(".clock u", host), out = $("#n", host)
    let mine = 0, t0 = 0, id = 0, over = false
    const total = () => (t ? mine + Math.round(5 * 5.2 * Math.max(0, Math.min(SEC, (performance.now() - t0) / 1000))) : mine)
    const hit = () => { if (over) return; if (!t0) { t0 = performance.now(); id = requestAnimationFrame(tick) } mine++; out.textContent = total(); btn.classList.toggle("odd") }
    const tick = () => { const s = (performance.now() - t0) / 1000; bar.style.width = `${Math.max(0, 1 - s / SEC) * 100}%`; if (t) out.textContent = total(); if (s >= SEC) done(); else id = requestAnimationFrame(tick) }
    const key = (e) => { if (e.code !== "Space") return; e.preventDefault(); if (!e.repeat) hit() }
    const up = (e) => { if (e.code === "Space") e.preventDefault() } // 免得松开空格又算点了一次
    const vis = () => { if (document.hidden && t0 && !over) { stop(); ready() } }
    btn.onpointerdown = (e) => { if (e.button === 0) { e.preventDefault(); hit() } }
    btn.onclick = (e) => { if (e.detail === 0) hit() }
    addEventListener("keydown", key, true); addEventListener("keyup", up, true); document.addEventListener("visibilitychange", vis)
    stop = () => { over = true; cancelAnimationFrame(id); removeEventListener("keydown", key, true); removeEventListener("keyup", up, true); document.removeEventListener("visibilitychange", vis); stop = () => {} }
    const done = () => {
      stop(); btn.disabled = true
      got.push(mine)
      setTimeout(() => { if (!host.isConnected) return; if (got.length < 4) ready(); else { addRun(S, save, { id: "lazy", at: new Date().toISOString(), got }); ctx.go(2) } }, 500)
    }
    btn.focus({ preventScroll: true })
  }
  ready()
}

// ---------- 2 你的结果 ----------
const two = (w, list, label) => { // list: [名字, 两个人, 六个人, 颜色]
  const H = 250, l = 48, r = w - 18, b = 186, xs = [l + 26, (l + r) / 2, r - 44], y = (v) => 20 + (1 - v) * (b - 20)
  return plot(w, H, L(l, 12, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end")).join("") + ["一个人", "两个人", "六个人"].map((n, i) => T(xs[i], b + 24, n)).join("") + list.map(([n, p, s, c], i) => P([[xs[0], y(1)], [xs[1], y(p)], [xs[2], y(s)]], c + " bold") + D(xs[1], y(p), 6, c) + D(xs[2], y(s), 6, c) + T(xs[2] + 10, y(s) - 10, pct(s, 0), "hand " + c) + T(xs[1], y(p) + (i ? 26 : -12), pct(p, 0), "hand " + c)).join("") + D(xs[0], y(1), 6) + list.map(([n, , , c], i) => T(i ? r : l, 236, n, "hand " + c, i ? "end" : "start")).join(""), label)
}
function step2(host, ctx) {
  const g = runs().at(-1)?.got, own = g ? (g[0] + g[3]) / 2 : 0, team = g ? (g[1] + g[2]) / 2 : 0, cut = own ? 1 - team / own : 0
  const head = !g ? "人一多，每个人都少出一点力" : cut >= 0.05 ? `合着算的时候，你少按了 ${pct(cut, 0)}` : cut <= -0.05 ? `合着算的时候，你反而多按了 ${pct(-cut, 0)}` : "合着算还是自己算，你按得差不多"
  host.innerHTML = `<h2>${head}</h2>${g ? `<p class="reveal">另外五个人是程序，每秒固定加 26 下。</p><div class="wide" id="me"></div><p class="lead">顺序是自己、合着、合着、自己，手越来越累的影响两边一样多，正好抵掉。一个人只做四轮，差一两成也可能是碰巧。</p>` : ""}<h3>1979 年，让大学生使劲喊</h3><div class="wide" id="old"></div><p class="lead">${tag("data")} 戴上耳机和眼罩，只告诉他「现在有几个人一起喊」，其实只有他在喊。以为有六个人时，他只使出一个人时的 74%。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再拉一次" : "先去拉四轮"}</button></div>`
  if (g) chart($("#me", host), ctx, (w) => { const top = Math.max(...g, 10), H = 200, k = (w - 20) / 4, b = 150; return plot(w, H, L(10, b, w - 10, b) + g.map((v, i) => { const hh = (v / top) * 112; return `<rect class="bar ${TEAM[i] ? "b" : "a"}" x="${10 + i * k + k * 0.22}" y="${b - hh}" width="${k * 0.56}" height="${hh}"/>` + T(10 + i * k + k / 2, b - hh - 8, v, "hand " + (TEAM[i] ? "b" : "a")) + T(10 + i * k + k / 2, b + 24, TEAM[i] ? "合着" : "自己", "hand") }).join("") + T(w - 10, 192, "八秒里按了几下", "soft", "end"), `四轮分别按了 ${g.join("、")} 下`) })
  chart($("#old", host), ctx, (w) => two(w, [["以为有人一起喊", 0.82, 0.74, "b"], ["真的一起喊", 0.66, 0.36, "a"]], "以为有人一起喊，两个人 82%，六个人 74%；真的一起喊，66% 和 36%"))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="六个人拉绳子，两种解释：劲没使到一处，或者每个人少使了劲">
  ${part("rope", (p) => { p.ink(line(70, 150, 470, 150), "fat"); p.ink(rect(16, 122, 54, 56), "bold") })}<text class="t b" id="val" x="43" y="158">100</text>
  ${[0, 1, 2, 3, 4, 5].map((i) => part("p" + i, (p) => { if (!i) p.wash(disc(0, -46, 17, 44), "b"); man(p, 0, 0, 92, i ? "" : "b bold"); p.ink(line(0, -52, -18, -64), i ? "" : "b bold") }) + part("f" + i, (p) => p.ink(arrow([22, 0], [-22, 0]), "a bold"))).join("")}
  ${part("mask", (p) => { p.raw('<path class="full" d="M-19 -5H17V5H-19Z"/>'); p.ink(line(16, 0, 26, 8)) })}
  <text class="m a" id="nA" x="270" y="276">劲没使到一处</text><text class="m b" id="nB" x="270" y="276">每个人少使了劲</text><text class="m" id="nC" x="300" y="276">后面的人只装样子</text></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const all = fade(t, 1.6), test = mix(t, 17.4, 18.4), A = fade(t, 4.8, 5.4, 10.4), B = fade(t, 11.2, 11.8, 16.6)
  put(q, "rope", 0, 0)
  for (let i = 0; i < 6; i++) {
    const x = 122 + i * 62, tilt = [0, 24, -20, 16, -26, 20][i] * A * Math.sin(t * 2.2 + i), len = (1 - 0.32 * B) * (i ? 1 - test : 1 - 0.15 * mix(t, 24, 25.4)), v = i ? all : 1
    put(q, "p" + i, x, 238, v * (i ? 1 - 0.6 * test : 1))
    const g = q("#f" + i); g.setAttribute("transform", `translate(${x} 122) rotate(${tilt.toFixed(1)}) scale(${Math.max(0.02, len).toFixed(3)} 1)`); g.setAttribute("opacity", (v * (len < 0.05 ? 0 : 1)).toFixed(3))
  }
  put(q, "mask", 122, 160, test)
  const val = t < 1.8 ? 100 : t < 17.4 ? Math.round(100 - 22 * mix(t, 2.2, 3.6)) : Math.round(100 - 15 * mix(t, 24, 25.4))
  q("#val").textContent = val
  put(q, "nA", 0, 0, A); put(q, "nB", 0, 0, B); put(q, "nC", 0, 0, fade(t, 18))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>没使劲，还是没使到一处？</h2><div id="film"></div>${fold("一百多年前的法国人先发现的", `<p>林格曼让人拉绳子：两个人一起拉，得到两人力气之和的 93%，三个人 85%，八个人只剩 49%。</p><p>他当时觉得主要是劲没使到一处。要到 1974 年，才有人想出「其他人装样子」的办法，把两种原因拆开。</p>`)}`
  player($("#film", host), ctx, { dur: 31, svg: film(), tick: pose, marks: [{ t: 0, cap: "一个人拉，算 100。六个人一起拉，平均每人只剩 78。" }, { t: 4.4, cap: "第一种解释：你拉的时候我在歇，方向也有点偏。劲互相抵掉了。" }, { t: 10.8, cap: "第二种解释：人一多，每个人悄悄少使了一点劲。" }, { t: 17, cap: "怎么分？蒙上最前面那个人的眼睛，后面的人只装样子，不拉。" }, { t: 20.4, cap: "只有他在拉，没有谁和他抵。要是还变轻，就只能是第二种。" }, { t: 23.8, cap: "量出来：85。拉绳子时，差不多全是少使了劲；换成喊叫，两种各占一部分。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let w0 = 0.69
  const men = (w) => { const k = Math.min(64, (w - 20) / 6), x0 = (w - 6 * k) / 2, one = (i, f) => `<rect class="bar off" x="${x0 + i * k + 6}" y="20" width="${k - 12}" height="110"/>` + (f > 0 ? `<rect class="bar b" x="${x0 + i * k + 6}" y="${20 + 110 * (1 - f)}" width="${k - 12}" height="${110 * f}"/>` : ""); return plot(w, 196, Array.from({ length: 6 }, (_, i) => one(i, i < 2 ? 1 : i === 2 ? 0.16 : 0)).join("") + T(w / 2, 174, "六个人，得到 2.2 个人的力气", "hand b"), "六个人得到 2.2 个人的力气") }
  const cutup = (w) => { const H = 210, l = 16, r = w - 16, x = (v) => l + v * (r - l), bar = (y, n, a, b) => T(l, y - 8, n, "hand", "start") + `<rect class="bar off" x="${x(0)}" y="${y}" width="${x(b) - x(0)}" height="28"/><rect class="bar a" x="${x(b)}" y="${y}" width="${x(a) - x(b)}" height="28"/><rect class="bar b" x="${x(a)}" y="${y}" width="${x(1) - x(a)}" height="28"/>`; return plot(w, H, bar(34, "两个人喊", 0.82, 0.66) + bar(108, "六个人喊", 0.74, 0.36) + T(l, 178, "灰：得到的", "soft", "start") + T(w / 2, 178, "青：没使到一处", "a") + T(r, 178, "橙：少使劲", "b", "end"), "两个人时少使劲占损失的 53%，六个人时占 41%") }
  const care = (w) => { const H = 236, l = 46, r = w - 16, b = 180, x = (n) => l + ((n - 1) / 9) * (r - l), y = (v) => 14 + (1 - v) * (b - 14), ns = Array.from({ length: 10 }, (_, i) => i + 1); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end")).join("") + [1, 2, 4, 6, 8, 10].map((n) => T(x(n), b + 22, n, "soft")).join("") + T(r, b + 44, "几个人", "soft", "end") + P(ns.map((n) => [x(n), y(effort(n, 0))]), "soft dash") + P(ns.map((n) => [x(n), y(effort(n, w0))]), "a bold") + D(x(2), y(0.82), 7, "b") + D(x(6), y(0.74), 7, "b") + T(r, y(effort(10, 0)) - 10, "只为自己", "soft", "end") + T(x(6), y(0.74) - 16, "橙点是量出来的", "b"), `在乎占 ${w0.toFixed(2)} 时，六个人出 ${pct(effort(6, w0), 0)}`) }
  const mod = (list) => (w) => rows(w, list, { min: -0.4, max: 1.4, ticks: [-0.4, 0, 0.4, 0.8, 1.2], show: (v) => v, axis: "偷懒多少", label: list.map((r) => r.name + " " + r.say).join("，") })
  const seenBy = mod([{ name: "只有单干时看得出谁做的", v: 0.59, lo: 0.55, hi: 0.64, c: "b", say: "0.59" }, { name: "合着做也看得出", v: 0.08, lo: -0.01, hi: 0.17, c: "a", say: "0.08" }, { name: "两边都看不出", v: -0.12, lo: -0.33, hi: 0.08, c: "soft", say: "−0.12" }])
  const mean2 = mod([{ name: "事情没意思", v: 0.9, lo: 0.57, hi: 1.22, c: "b", say: "0.90" }, { name: "一般", v: 0.49, lo: 0.45, hi: 0.54, c: "soft", say: "0.49" }, { name: "自己看重的事", v: -0.1, lo: -0.22, hi: 0.02, c: "a", say: "−0.10" }])
  const trim = (w) => rows(w, [{ name: "163 个结果全算上", v: beat(0.44), c: "b", say: "0.44，也就是 62%" }, { name: "去掉 64 个离得远的", v: beat(0.24), c: "a", say: "0.24，也就是 57%" }], { min: 0.5, max: 0.8, ticks: [0.5, 0.6, 0.7, 0.8], axis: "单干那次更卖力的机会", label: "0.44 是 62%，0.24 是 57%" })
  const s2 = split(0.82, 0.66).share, s6 = split(0.74, 0.36).share
  const figure = (w, i) => [men, cutup, care, seenBy, mean2, trim, trim][i](w)
  const steps = [
    { f: "6 × 36% = 2.2 个人", s: `${tag("data")} 六个人真的站在一起喊，只得到两个多一点的人的声音。` },
    { f: "少掉的 = 少使劲 + 没使到一处", s: `${tag("math")} 用「以为有人」那组拆开。两个人时，少使劲占损失的 ${pct(s2, 0)}；六个人时占 ${pct(s6, 0)}。人越多，越难使到一处。` },
    { f: `力气 = w + ${frac("1 − w", "人数")}`, s: "出力会累，好处里有一部分被大家平分。只图平分的那份，六个人时该剩 17%。实际是 74%，所以还有一份 w，不管几个人都算自己的，比如面子、看重、有意思。按六个人配出 0.69，两个人时算出 84%，量到 82%。", side: slide("w", "w", 0, 1, 0.01, 0.69, "0.69") },
    { f: "看得出谁做了多少，就几乎不偷懒", s: `${tag("data")} 合着做也分得清各人的份，效应从 0.59 掉到 0.08。区间碰到 0，等于看不出偷懒。` },
    { f: "自己看重的事，不偷懒", s: `${tag("data")} 没意思的事 0.90，看重的事 −0.10。w 大，线就平。` },
    { f: "去掉极端的，缩了一半", s: "0.44 变成 0.24。去掉了 64 个，差不多四成，去得有点狠。两个数一起看，别只挑一个。" },
    { f: "现在还在争什么", s: `${tag("open")} 实验室里多半是陌生人凑一起做无聊的事，真的小组、球队、公司里有多强，还不清楚。东方人和女性偷懒少一些，是文化和性别，还是这些人更看重一起做事，也没分开。` },
  ]
  host.innerHTML = `<h2>少掉的力气，去哪儿了</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "w", (v) => { w0 = v; redraw() }, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "四个人一起喊，每人只剩 51% 的声音。加起来相当于几个人在喊？", unit: "个", ok: (v) => Math.abs(v - 2.04) < 0.05, right: "4 × 0.51 = 2.04。这是 1979 年第一次实验的数。", wrong: "人数乘上每人剩下的那一份。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>站得住，而且知道什么时候会没有</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("ok")}<div><p>${tag("data")} 1993 年综合了 163 个结果，喊叫、拉绳、想点子都有，合起来 0.44，去掉离得远的是 0.24。</p><p>有两种情况几乎看不到：能看出谁做了多少，或者这件事自己看重。</p></div></div><p class="lead">所以「三个和尚没水吃」只说对一半。水桶上写了名字，多半就有水吃。</p>${src(["Karau 和 Williams 1993，读了全文的大部分，表格有几处认不清，没用那几处。东西方的差只写了方向。", "Latané、Williams 和 Harkins 1979，读了全文。第一次实验 48 人，第二次 36 人，都是男大学生。", "Ingham 等 1974 和林格曼的数字，转引自 1979 年那篇。真的六个人拉是 78%，以为有人拉是 85%。", "「力气 = w + (1 − w) ÷ 人数」是这里自己写的小模型，用来帮忙想，不是论文里的。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "全算上", v: 0.44, lo: 0.39, hi: 0.48, c: "b", say: "0.44" }, { name: "去掉离得远的", v: 0.24, lo: 0.19, hi: 0.29, c: "b", say: "0.24" }, { name: "看得出谁做了多少", v: 0.08, lo: -0.01, hi: 0.17, c: "a", say: "0.08" }, { name: "自己看重的事", v: -0.1, lo: -0.22, hi: 0.02, c: "a", say: "−0.10" }], { min: -0.4, max: 0.8, ticks: [-0.4, 0, 0.4, 0.8], show: (v) => v, axis: "偷懒多少", label: "0.44，0.24，0.08，负 0.10" }))
}

export default {
  id: "lazy",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "分工的时候，把名字写上去", art: (p) => { p.ink(rect(70, 26, 340, 150), "bold"); [0, 1, 2].forEach((i) => { const x = 92 + i * 106; p.wash(block(x, 46, 84, 74), i === 1 ? "b" : "a"); p.ink(rect(x, 46, 84, 74), i === 1 ? "b bold" : "a"); p.ink(line(x + 14, 66, x + 68, 66) + line(x + 14, 82, x + 56, 82)); man(p, x + 42, 168, 40, i === 1 ? "b bold" : "a") }); p.ink(line(30, 210, 450, 210), "soft"); p.ink(line(100, 178, 86, 210) + line(380, 178, 394, 210)) }, text: "小组作业、宿舍打扫，别只说「大家一起弄」。拆成几块，每块写一个名字，做完的人自己画勾。再问一句：哪一块是你想做的？", note: "「看得出谁做的」和「自己看重」这两条，都有综合研究支持。", ask: "怎么知道人一多是真的少使了劲，而不只是劲没使到一处？", ans: "让他以为有人一起，其实只有他一个。没有别人可以和他抵，力气还是变小了，那就是少使了劲。" },
}
