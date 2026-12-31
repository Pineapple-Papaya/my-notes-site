// 问法会改掉记忆？
import { gap, seen, need, boast, kmh, WORDS, GLASS } from "./saw.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, calm, chart, plot, T, L, D, P, tag, stamp, fold, frac, root, player, derive, exercise, ease, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "asked" && r.v > 0), r0 = (v) => Math.round(v), ASK = ["猛撞在一起", "碰到"], KM = 1.609
const car = (p, x, y, c, dir) => p.at(x, y, 1, () => { const m = (a) => (dir > 0 ? a : 100 - a); p.wash(`M${m(0)} 34L${m(0)} 14L${m(22)} 12L${m(34)} -8L${m(68)} -8L${m(80)} 12L${m(100)} 16L${m(100)} 34Z`, c); p.ink(poly([m(0), 34], [m(0), 14], [m(22), 12], [m(34), -8], [m(68), -8], [m(80), 12], [m(100), 16], [m(100), 34], [m(0), 34]) + line(m(51), -8, m(51), 12) + line(m(22), 12, m(80), 12), c + " bold"); p.ink(oval(m(22), 36, 11) + oval(m(78), 36, 11), "bold"); p.ink(oval(m(22), 36, 3) + oval(m(78), 36, 3)) })

// ---------- 1 先做 ----------
let now = null
const road = () => `<svg class="sk" viewBox="0 0 560 250" role="img" aria-label="两辆玩具车迎面开过来，轻轻碰了一下">${part("rd", (p) => { p.ink(line(10, 176, 550, 176), "bold"); p.ink(line(30, 204, 90, 204) + line(150, 204, 210, 204) + line(270, 204, 330, 204) + line(390, 204, 450, 204) + line(500, 204, 540, 204), "soft"); p.ink(line(10, 232, 550, 232), "bold"); p.ink(line(86, 176, 86, 96) + oval(86, 78, 26, 24), "a") })}${part("ca", (p) => car(p, 0, 0, "a", 1))}${part("cb", (p) => car(p, 0, 0, "b", -1))}</svg>`
function drive(host, ctx, sec, done) { // 每 sec 秒开过一个车身
  host.innerHTML = `<div class="scene9">${road()}</div>`
  const q = (s) => host.querySelector(s), v = 100 / sec, run = 380 / v, dur = run + 2.2; let id = 0, t0 = 0, off = false
  const pose = (t) => { const s = Math.min(t, run) * v, back = t > run ? 16 * ease((t - run) / 0.35) : 0; put(q, "ca", -200 + s - back, 132); put(q, "cb", 660 - s + back, 132); put(q, "rd", 0, 0) }
  ctx.end(() => { off = true; cancelAnimationFrame(id); clearTimeout(id) })
  pose(0)
  const go = (n) => { if (off) return; t0 ||= n; const t = (n - t0) / 1000; pose(t); t < dur ? (id = requestAnimationFrame(go)) : done() }
  id = requestAnimationFrame(go)
}
function step1(host, ctx) {
  now ??= { word: Math.random() < 0.5 ? 0 : 1, sec: [0.4, 0.5, 0.65][Math.floor(Math.random() * 3)], at: 0, v: 0, g: null }
  const put1 = (html) => { host.innerHTML = html; $("h2", host)?.focus({ preventScroll: true }) }
  const two = (h, a, b, on) => { put1(`<h2 tabindex="-1">${h}</h2><div class="row mid tall"><button type="button" data-y="0">${a}</button><button type="button" data-y="1">${b}</button></div>`); $$("[data-y]", host).forEach((x) => (x.onclick = () => on(+x.dataset.y))) }
  const film = () => { put1('<h2 tabindex="-1">看好，只放一遍</h2><div id="box"></div>'); drive($("#box", host), ctx, now.sec, () => { now.at = 1; ask() }) }
  const ask = () => { put1(`<h2 tabindex="-1">两辆车${ASK[now.word]}的时候，开得有多快？</h2><p class="lead">把它们当成真车，每小时多少公里。</p><form class="row mid" id="f"><label for="n">大概</label><input id="n" class="num" inputmode="numeric" autocomplete="off"><span>公里</span><button type="submit" class="main">就这个数</button></form><p class="mark" id="say" aria-live="polite"></p>`); $("#f", host).onsubmit = (e) => { e.preventDefault(); const v = Math.round(parseFloat($("#n", host).value)); if (!(v > 0 && v <= 300)) return ($("#say", host).textContent = "写一个 1 到 300 的数。"); now.v = v; now.at = 2; q1() } }
  const q1 = () => two("左边开过来的那辆，是什么颜色？", "绿的", "橙的", (y) => { now.c = y; now.at = 3; q2() })
  const q2 = () => two("路边有没有一棵树？", "有", "没有", (y) => { now.t = y; now.at = 4; q3() })
  const q3 = () => two("你看见地上的碎玻璃了吗？", "看见了", "没看见", (y) => { addRun(S, save, { id: "asked", at: new Date().toISOString(), word: now.word, sec: now.sec, v: now.v, tree: now.t === 0, color: now.c === 0, glass: y === 0 }); now = null; ctx.go(2) })
  if (now.at) return [null, ask, q1, q2, q3][now.at]()
  host.innerHTML = `<h2>两辆玩具车，一会儿会碰上</h2><div class="wide">${draw(480, 130, (p) => { car(p, 30, 60, "a", 1); car(p, 350, 60, "b", -1); p.ink(line(14, 107, 466, 107), "bold"); p.ink(arrow([142, 70], [184, 70]), "a bold"); p.ink(arrow([338, 70], [296, 70]), "b bold") }, { cls: "go" })}</div><p class="lead">动画只有几秒，放完要问你几个问题。</p>${calm() ? '<p class="note">你的设备开了「减少动态效果」。这一段要看车开过去，按了才会动。</p>' : ""}<div class="row mid"><button type="button" class="main" id="go">开始放</button></div>`
  $("#go", host).onclick = film
}

// ---------- 2 你的结果 ----------
const five = (w) => rows(w, WORDS.map(([n, v], i) => ({ name: `问的是「${["猛撞", "相撞", "磕到", "撞到", "碰到"][i]}」`, v: v * KM, c: i ? (i === 4 ? "a" : "soft") : "b", say: r0(v * KM) + "" })), { min: 40, max: 75, ticks: [40, 50, 60, 70], show: (v) => v, axis: "平均报的时速，公里", gap: 48, label: "猛撞 66，相撞 63，磕到 61，撞到 55，碰到 51" })
function step2(host, ctx) {
  const g = runs().at(-1), real = g && r0(kmh(1, g.sec))
  host.innerHTML = `<h2>${g ? `你说时速 ${g.v}，照画面算是 ${real}` : "换一个词，报的车速就不一样？"}</h2>${g ? `<p class="reveal">有人被问「猛撞在一起」，有人被问「碰到」。你抽到的是「${ASK[g.word]}」。</p><p class="lead">地上没有碎玻璃，${g.glass ? "你说看见了。这种事很常见，下一步讲为什么。" : "你也说没看见。"}${g.color && g.tree ? "车的颜色和树，你都记对了。" : `${g.color ? "" : "左边那辆是绿的。"}${g.tree ? "" : "路边有一棵树。"}`}你只有一个答案，看不出词有没有改掉它，得靠很多人。</p>` : ""}<h3>1974 年，45 个学生看录像</h3><div class="wide" id="r"></div><p class="lead">${tag("data")} 录像一样，只换问题里的一个词，平均差了 14 公里。它成了教材里最有名的实验之一。</p><p class="lead">${tag("data")} 2024 年，1204 个人在网上又做了一遍，「猛撞」比「撞到」，「猛撞」比「碰到」，<b>都没有看出差别</b>。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再看一遍" : "先去看动画"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#r", host), ctx, five)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "asked"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film3 = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：词只改了嘴上报的数。另一种：词混进了记忆，后来连碎玻璃都想起来了">
  ${part("who", (p) => man(p, 90, 270, 120, "bold"))}${part("cloud", (p) => { p.ink(oval(266, 96, 128, 74), "bold"); p.ink(oval(148, 150, 8) + oval(128, 166, 5)) })}
  ${part("sc", (p) => { p.at(172, 76, 0.86, () => { car(p, 0, 0, "a", 1); car(p, 112, 0, "b", -1) }); p.ink(line(164, 118, 366, 118)) })}
  ${part("gl", (p) => [[250, 126], [262, 132], [274, 125], [285, 133], [298, 127]].forEach(([x, y]) => p.ink(poly([x - 5, y + 4], [x, y - 6], [x + 6, y + 3], [x - 5, y + 4]), "b bold")))}
  ${part("mouth", (p) => { p.ink(rect(130, 196, 176, 50), "a bold"); p.ink(poly([144, 246], [112, 212], [130, 216]), "a") })}<text class="m a" id="num" x="218" y="229"></text>
  ${part("word", (p) => { p.wash(block(366, 190, 92, 46), "b"); p.ink(rect(366, 190, 92, 46), "b bold"); p.text(412, 221, "猛撞", "m b") })}
  ${part("to1", (p) => p.ink(arrow([362, 214], [314, 220]), "b bold"))}${part("to2", (p) => p.ink(arrow([412, 184], [404, 150], [378, 122]), "b bold"))}</svg>`
function pose(t, q) {
  const A = fade(t, 2.4, 3, 9), B = fade(t, 11, 11.6), W = fade(t, 1.4, 2)
  put(q, "who", 0, 0); put(q, "cloud", 0, 0); put(q, "sc", 0, 0); put(q, "gl", 0, 0, fade(t, 13, 14)); put(q, "mouth", 0, 0, 1); put(q, "word", 0, 0, W); put(q, "to1", 0, 0, A); put(q, "to2", 0, 0, B)
  q("#num").textContent = t < 3.6 ? "大概五十" : t < 10 ? "那就七十吧" : t < 14 ? "……" : "好像有玻璃"
}
function step3(host, ctx) {
  host.innerHTML = `<h2>词改了嘴上的数，还是改了脑子里的画面？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>过一个星期，问一件录像里没有的事：你看见碎玻璃了吗？</p><p>词只改了嘴，就不会凭空多出玻璃。词混进了记忆，就会。</p><p>${tag("data")} 1974 年的第二个实验，150 个学生。问「猛撞」的 50 人里，16 人说有玻璃；问「撞到」的 50 人里 7 人；没问车速的 50 人里 6 人。</p><p>${tag("open")} 也可能还有第三种：人不知道有没有，听问话的人的口气猜了一个。</p>`)}`
  player($("#film", host), ctx, { dur: 24, svg: film3(), tick: pose, marks: [{ t: 0, cap: "他看过录像，心里有一幅画面。" }, { t: 1.6, cap: "第一种解释：拿不准报多少，听见「猛撞」就往大里说。画面没变。" }, { t: 10.4, cap: "第二种解释：词钻进了画面里。" }, { t: 14, cap: "后来他真的「想起」了碎玻璃。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let n = 50, m = 50, q = 0.24
  const span = (w) => { const g = gap(0.32 * n, n, 0.14 * n, n), l = 16, r = w - 16, x = (v) => l + ((v + 0.2) / 0.8) * (r - l); return plot(w, 200, L(l, 92, r, 92) + [-0.2, 0, 0.2, 0.4, 0.6].map((v) => L(x(v), 92, x(v), 98) + T(x(v), 118, (v < 0 ? "−" : "") + r0(Math.abs(v) * 100), "soft")).join("") + L(x(0), 26, x(0), 92, "dash soft") + T(x(0), 18, "没差别", "hand soft") + L(x(g.lo), 62, x(g.hi), 62, "b fat") + D(x(g.d), 62, 8, "b") + T(w / 2, 160, `差 18，区间 ${(g.lo * 100).toFixed(0).replace("-", "−")} 到 ${(g.hi * 100).toFixed(0)}`, "hand xl b") + T(r, 192, "个百分点", "soft", "end"), `每组 ${n} 人：差 18，区间 ${(g.lo * 100).toFixed(1)} 到 ${(g.hi * 100).toFixed(1)}`) }
  const chance = (w) => { const l = 46, e = w - 14, b = 164, x = (v) => l + ((v - 10) / 190) * (e - l), y = (v) => b - v * 144; return plot(w, 240, L(l, 18, l, b) + L(l, b, e, b) + [0, 0.5, 0.8, 1].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end")).join("") + L(l, y(0.8), e, y(0.8), "off") + P(Array.from({ length: 96 }, (_, i) => [x(10 + i * 2), y(seen(0.32, 0.14, 10 + i * 2))]), "a bold") + D(x(m), y(seen(0.32, 0.14, m)), 8, "b") + [10, 50, 100, 150, 200].map((v) => T(x(v), b + 21, v, "soft")).join("") + T(e, b + 42, "每组几个人", "soft", "end") + T(w / 2, 232, `每组 ${m} 人，${pct(seen(0.32, 0.14, m), 0)} 看得出来`, "hand b xl"), `每组 ${m} 人，看得出来的机会 ${pct(seen(0.32, 0.14, m), 0)}`) }
  const brag = (w) => { const t = q - 0.14, s = seen(q, 0.14, 50), k = boast(q, 0.14, 50), l = 16, r = w - 16, x = (v) => l + (v / 0.4) * (r - l); return plot(w, 216, T(l, 26, `真的差 ${r0(t * 100)}`, "hand a", "start") + `<rect class="bar a" x="${l}" y="36" width="${(x(t) - l).toFixed(1)}" height="28"/>` + T(l, 100, `看出来的那几次，平均量成 ${r0(k * 100)}`, "hand b", "start") + `<rect class="bar b" x="${l}" y="110" width="${(x(k) - l).toFixed(1)}" height="28"/>` + L(l, 150, r, 150) + [0, 0.1, 0.2, 0.3, 0.4].map((v) => T(x(v), 170, r0(v * 100), "soft", v ? (v === 0.4 ? "end" : "middle") : "start")).join("") + T(w / 2, 206, `每组 50 人，只有 ${pct(s, 0)} 的机会看出来`, "hand"), `真的差 ${r0(t * 100)}，看出来的机会 ${pct(s, 0)}，平均量成 ${r0(k * 100)}`) }
  const bins = (w) => { const l = 46, e = w - 14, b = 168, x = (i) => l + 24 + (i / 3) * (e - l - 48), y = (v) => b - (v / 0.7) * 146; return plot(w, 236, L(l, 18, l, b) + L(l, b, e, b) + [0, 0.2, 0.4, 0.6].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end")).join("") + GLASS.bin.map((a, k) => P(a.map((v, i) => [x(i), y(v)]), (k ? "a" : "b") + " bold") + a.map((v, i) => D(x(i), y(v), 6, k ? "a" : "b")).join("")).join("") + ["1–5", "6–10", "11–15", "16–20"].map((s, i) => T(x(i), b + 21, s, "soft")).join("") + T(e, b + 42, "他自己报的时速，英里", "soft", "end") + T(l + 10, 32, "橙：问「猛撞」", "hand b", "start") + T(l + 10, 56, "绿：问「撞到」", "hand a", "start"), "报的车速一样时，问猛撞的说有玻璃 9%、27%、41%、62%，问撞到的 6%、9%、25%、50%") }
  const mall = (w) => rows(w, [{ name: "1995 年，24 人", v: 0.25, c: "soft", say: "25%" }, { name: "2023 年照样再做，123 人", v: 0.35, c: "a", say: "35%" }, { name: "2025 年重读原话：整件事都是假的", v: 0, c: "b", say: "0" }], { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], axis: "算作「想起了假的事」的人", label: "25%，35%，重读以后整件都假的是 0" })
  const figs = [span, chance, brag, bins, mall]
  const steps = [
    { f: `误差 = 1.96 × ${root(`${frac("p(1−p)", "n")} + ${frac("q(1−q)", "n")}`)}`, s: `${tag("math")} 玻璃那一问，50 人里 16 个，和 50 人里 7 个，差 18 个百分点。算上误差，真的差可能只有 2，也可能有 34。「有差别」和「差多少」是两件事。`, side: slide("n", "每组几个人", 20, 400, 10, 50, "50") },
    { f: "真的有 18，也常常看不出来", s: `${tag("math")} 假设真的就差这么多。每组 50 人，再做一次只有 59% 的机会看得出来。要八成把握，每组得 82 人。`, side: slide("m", "每组几个人", 10, 200, 2, 50, "50") },
    { f: "人少的时候，看出来的多半夸大了", s: `${tag("math")} 每组 50 人，差要量到 15 上下才算「看出来」。真的只差 10 的话，碰巧量大了的那几次才会被写进论文，平均写成 20。`, side: slide("q", "真的差几个百分点", 0.18, 0.4, 0.02, 0.24, "10") },
    { f: "报的车速一样，玻璃还是多", s: `${tag("data")} 把报同样车速的人放在一起比，问过「猛撞」的还是更常说有玻璃。作者靠这个说：词改的不只是数字。可是分到每格只剩十来个人。` },
    { f: "把整件事种进去，要看怎么数", s: `${tag("data")} 1995 年，家人帮忙编了一件「小时候在商场走丢」的事，四分之一的人后来「想起来了」。再做一次有 35%。可是有人重读原话，发现没有一个人的故事全是假的，算作想起来的人里，一半小时候真的走丢过。${tag("open")} 怎样才算「想起来」，现在还在吵。` },
  ]
  host.innerHTML = `<h2>五十年前那 18 个百分点，有多结实</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "n", (v) => { n = v; redraw() }); drag(host, "m", (v) => { m = v; redraw() }); drag(host, "q", (v) => { q = v; redraw() }, (v) => r0((v - 0.14) * 100))
  exercise($("#ex", host), { q: "每组 200 人，一组 32% 说有玻璃，一组 14%。√ 里头算出来是 0.00169。这个差的标准误是几个百分点？", unit: "个百分点", ok: (v) => Math.abs(v - 4.11) < 0.15, right: "√0.00169 = 0.041，也就是 4.1 个。乘 1.96，误差大约 8。", wrong: "开一下根号，再乘 100 变成百分点。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>大方向在，最有名的那次没重做出来</h2><div class="verdict">${stamp("gone")}<div><p><b>「换一个词，报的车速就变」</b></p><p>${tag("data")} 2024 年两个实验，1204 人，没看出来。再早几次重做，也多半没有，或者只在一部分人身上有。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「看完以后听到的假消息，会混进回答」</b></p><p>${tag("data")} 五十年里 480 项研究、五万九千人，平均是有的，可是一项和一项差得很远。提醒过的人，受的影响小。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「没发生过的整件事，也能种进去」</b></p><p>${tag("data")} 八项实验 423 人，照一套数法，30% 像是想起来了，另有 23% 信了几分。换一套数法会少很多。</p></div></div>${src(["Loftus 和 Palmer 1974，两个实验，45 人和 150 人。原来的单位是英里，词也是英文，我换算和翻译了。", "Holmes、Kassin 和 Flusberg 2024，1204 人，只用了一段录像，在网上做的。", "480 项的汇总是还没有经过同行评审的稿子，只读了摘要。", "Scoboria 等 2017，只读了摘要。", "商场走丢：1995 年和 2023 年的数，还有 2025 年重读原话的结果，都来自学校的介绍。", "车速照一辆车四米半算。你看的动画是我画的。"])}`
}

export default {
  id: "asked",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "想知道一件事，就问「发生了什么」", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 84, 204, 104, "a bold"); man(p, 396, 204, 80, "b"); p.ink(rect(126, 34, 176, 46), "soft bold"); p.text(214, 66, "他推你了吗？", "m"); p.ink(line(130, 76, 298, 38), "b fat"); p.ink(rect(126, 104, 176, 46), "a bold"); p.ink(poly([134, 150], [112, 164], [152, 150]), "a bold"); p.text(214, 136, "发生了什么？", "m a") }, text: "先让他从头讲，中间别插话。你的问题里要是已经放着答案，拿回来的就不知道是他的记忆，还是你的词。", note: "车速那个实验没重做出来，可是别把答案放进问题里，还是便宜又稳妥的做法。", ask: "50 人里 16 个，和 50 人里 7 个，差 18 个百分点。为什么还不能说「就是差 18」？", ans: "人太少。区间从 2 到 34。真的差 18，再做一次也只有 59% 的机会看得出来；而且人少时，看得出来的那几次平均会夸大。" },
}
