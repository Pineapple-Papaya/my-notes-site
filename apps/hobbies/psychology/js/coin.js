// 一枚硬币分出的两队
import { SPLITS, lean, beat, overlap, perGroup, inside } from "./crowd.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const TEAM = ["青队", "橙队"], C = ["a", "b"]
const runs = () => S().runs.filter((r) => r.id === "coin")
const money = (p, x, y, r, c, w = "") => { p.wash(disc(x, y, r), c); p.ink(oval(x, y, r + 0.8), c + " bold"); if (w) p.raw(`<text class="t ${c}" x="${x}" y="${y + 8}">${w}</text>`) }

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const got = []
  let team = null
  const start = () => {
    host.innerHTML = `<h2>先抛一枚硬币，看你在哪一队</h2><div class="wide">${draw(480, 200, (p) => { money(p, 240, 66, 34, "s", team == null ? "？" : ""); if (team != null) { p.wash(disc(240, 66, 34), C[team]); p.raw(`<text class="t ${C[team]}" x="240" y="74">${TEAM[team][0]}</text>`) } p.ink(arrow([196, 92], [150, 104]) + arrow([284, 92], [330, 104])); [40, 80, 120].forEach((x, i) => { p.wash(disc(x, 150, 16, 36), "a"); man(p, x, 190, 72, team === 0 && i === 1 ? "a bold" : "a") }); [360, 400, 440].forEach((x, i) => { p.wash(disc(x, 150, 16, 36), "b"); man(p, x, 190, 72, team === 1 && i === 1 ? "b bold" : "b") }) }, { cls: team == null ? "go" : "", label: "一枚硬币，左边青队，右边橙队" })}</div><p class="lead">${team == null ? "正面青队，反面橙队。同队的人你不认识，对面的人你也不认识。" : `你是${TEAM[team]}的。接下来替别人分十次钱，每次分给两个人。你自己一分也拿不到，也不会知道他们是谁。`}</p><div class="row mid"><button type="button" class="main" id="go">${team == null ? "抛硬币" : "开始分钱"}</button></div>`
    $("#go", host).onclick = () => { if (team == null) { team = Math.random() < 0.5 ? 0 : 1; start(); $("#go", host).focus({ preventScroll: true }) } else ask() }
  }
  const ask = () => {
    const i = got.length, q = SPLITS[i], up = i % 2, other = 1 - team, two = q.kind === "same" ? [team, team] : q.kind === "far" ? [other, other] : [team, other]
    const id = [((i * 7) % 5) + 1, ((i * 7 + 2) % 5) + 6], who = (k) => `${TEAM[two[k]]} ${id[k]} 号`, order = up ? [1, 0] : [0, 1], cols = i % 3 === 1 ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4]
    host.innerHTML = `<h2>第 ${i + 1} 次，挑一种分法</h2><div class="splits"><p class="${C[two[order[0]]]}">上面给 ${who(order[0])}</p><div>${cols.map((k) => `<button type="button" data-k="${k}" aria-label="${who(order[0])}拿 ${q.list[k][order[0]]} 块，${who(order[1])}拿 ${q.list[k][order[1]]} 块"><b class="${C[two[order[0]]]}">${q.list[k][order[0]]}</b><i></i><b class="${C[two[order[1]]]}">${q.list[k][order[1]]}</b></button>`).join("")}</div><p class="${C[two[order[1]]]}">下面给 ${who(order[1])}</p></div>`
    $$("[data-k]", host).forEach((b) => (b.onclick = () => { got.push(+b.dataset.k); if (got.length < 10) { ask(); $("h2", host).tabIndex = -1; $("h2", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "coin", at: new Date().toISOString(), team, got }); ctx.go(2) } }))
  }
  start()
}

// ---------- 2 你的结果 ----------
export const people = (w, k, c, say, rest) => { // 一百个点里 k 个涂色
  const W = Math.min(w - 20, 420), g = W / 20, x0 = (w - W) / 2
  return plot(w, g * 5 + 62, Array.from({ length: 100 }, (_, i) => D(x0 + g * (Math.floor(i / 5) + 0.5), 10 + g * ((i % 5) + 0.5), g * 0.36, i < k ? c : "off")).join("") + T(x0, g * 5 + 42, say, "hand " + c, "start") + T(x0 + W, g * 5 + 42, rest, "hand soft", "end"), `${say}，${rest}`)
}
function step2(host, ctx) {
  const g = runs().at(-1), r = g ? lean(g.got) : null, m = r ? Math.round(r.more) : 0
  const head = !r ? "硬币一抛，平均就偏了" : m >= 2 ? `抛硬币抛出来的队友，你每次多给 ${m} 块` : m <= -2 ? `你反过来多给了对面 ${-m} 块` : r.spite >= 2 ? "你宁可自己队少拿，也要赢过对面" : "你没管那枚硬币，两边差不多"
  host.innerHTML = `<h2>${head}</h2>${r ? `<p class="reveal">没有什么 3 号、8 号，那些人都不存在。</p><div class="wide" id="me"></div><p class="lead">${r.spite ? `有 ${r.spite} 次，你们队本来能拿得更多，你挑了拿得少、但是赢得多的分法。` : "三道「少拿也能赢」的题，你一次都没有为了赢而少拿。"}</p>` : ""}<h3>不是人人都这样</h3><div class="wide" id="all"></div><p class="lead">${tag("data")} 2020 年，141 人先随便分队再分钱。平均是偏向自己队的，可是六成的人对两边用同一套分法。</p><div class="row mid"><button type="button" class="plain" id="redo">${r ? "再抛一次" : "先去分十次钱"}</button></div>`
  if (r) chart($("#me", host), ctx, (w) => { const l = 16, rr = w - 16, x = (v) => l + (v / 25) * (rr - l), H = 252, own = C[g.team], oth = C[1 - g.team]; return plot(w, H, r.pairs.map(([a, b], i) => { const y = 44 + i * 28; return L(l, y, rr, y, "off") + L(x(a), y, x(b), y, "soft bold") + D(x(b), y, 7, oth) + D(x(a), y, a === b ? 4 : 7, own) }).join("") + T(l, 20, "● 你们队", "hand " + own, "start") + T(rr, 20, "● 对面", "hand " + oth, "end") + L(l, 212, rr, 212) + [0, 10, 20].map((v) => T(x(v), 234, v, "soft", v ? "middle" : "start")).join("") + T(rr, 234, "块", "soft", "end"), "六次两队之间的分法") })
  chart($("#all", host), ctx, (w) => people(w, 39, "b", "39% 变了", "61% 没变"))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const lane = (k, y, c, name) => part("g" + k, (p) => { p.wash(disc(120, y - 32, 18, 40), c); man(p, 120, y, 74, c + " bold"); p.ink(line(90, y + 4, 420, y + 4), "soft") }) + part("t" + k, (p) => { p.wash(disc(0, -32, 18, 40), c); man(p, 0, 0, 74, c) }) + `<text class="m ${c}" id="n${k}" x="240" y="${y + 28}">${name}</text>`
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：是我们的就喜欢，还是等着自己人还">
  ${lane("A", 108, "a", "是我们的，就喜欢")}${lane("B", 248, "b", "自己人会还我")}
  ${[0, 1, 2].map((i) => part("ca" + i, (p) => money(p, 0, 0, 11, "a")) + part("cb" + i, (p) => money(p, 0, 0, 11, "b"))).join("")}
  ${part("hA", (p) => { p.wash("M0 13Q-17 0 -14 -10Q-7 -17 0 -7Q7 -17 14 -10Q17 0 0 13Z", "a"); p.ink(curve([0, 14], [-15, 0], [-15, -10], [-6, -14], [0, -6], [7, -14], [15, -10], [14, 1], [0, 14]), "a bold") })}
  ${part("bB", (p) => p.ink(arrow([84, 0], [0, -26], [-84, 0]), "b bold"))}
  ${["wA", "wB"].map((id) => part(id, (p) => { p.wash(block(-7, -46, 14, 90), "s"); p.ink(rect(-8, -47, 16, 92) + line(-8, -16, 8, -16) + line(-8, 14, 8, 14) + line(0, -47, 0, -16) + line(0, 14, 0, 45), "bold") })).join("")}</svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const A = fade(t, 0.3), B = fade(t, 9.6), test = fade(t, 18.4), real = mix(t, 25, 26.6)
  put(q, "gA", 0, 0, A); put(q, "tA", 390, 108, A); q("#nA").setAttribute("opacity", fade(t, 4).toFixed(3)); put(q, "gB", 0, 0, B); put(q, "tB", 390, 248, B); q("#nB").setAttribute("opacity", B.toFixed(3))
  for (let i = 0; i < 3; i++) {
    const a = mix(t, 1.4 + i * 0.5, 2.6 + i * 0.5), b = mix(t, 11.4 + i * 0.4, 12.4 + i * 0.4), back = mix(t, 21.4 + i * 0.3, 22.4 + i * 0.3), some = i === 0 ? real : 0
    put(q, "ca" + i, 150 + a * 196, 92 - i * 22, A * (t > 1.2 ? 1 : 0) * (1 - (i ? real : 0) * 0.9))
    put(q, "cb" + i, 150 + b * 196 * (1 - back) + some * 196, 232 - i * 22, B * (t > 11.2 ? 1 : 0) * (1 - (i ? real : 0) * 0.9))
  }
  put(q, "hA", 120, 18, fade(t, 4)); put(q, "bB", 254, 168, fade(t, 13.4, 14, 18.4)); put(q, "wA", 256, 60, test); put(q, "wB", 256, 200, test)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是喜欢自己人，还是等着他还？</h2><div id="film"></div>${fold("多给自己人，就是恨对面吗", `<p>2014 年的综合研究把两件事分开看：和「没有队的陌生人」比，对自己人更好，对另一队的人却没有更差。</p><p>所以在这类分钱的实验里，偏心多半是往自己人那边加，不是从对面扣。真实的冲突里会不会变成恨，是另一回事。</p>`)}`
  player($("#film", host), ctx, { dur: 31, svg: film(), tick: pose, marks: [{ t: 0, cap: "刚分好队，就肯多给队友几块。" }, { t: 3.8, cap: "第一种解释：他是「我们」的人，看着就顺眼。" }, { t: 9.4, cap: "第二种解释：自己人会互相照应。我先给他，以后他也会给我。" }, { t: 18, cap: "怎么分？中间砌一堵墙，让对方没有办法还你。" }, { t: 21, cap: "第一种照样多给。第二种就不给了。" }, { t: 24.6, cap: "量出来：偏心从 0.42 掉到 0.19，少了一半多，可是没有全没。两种都有份。" }] })
}

// ---------- 4 再深一层 ----------
const bellPts = (mu, k = 1) => { const o = []; for (let z = -3.4; z <= 3.8; z += 0.1) o.push([z, k * Math.exp(-((z - mu) ** 2) / 2)]); return o }
function bells(w, d, big) {
  const H = 226, b = 160, x = (z) => 16 + ((z + 3.4) / 7.2) * (w - 32), y = (v) => b - v * 116, on = (p) => p.map(([z, v]) => [x(z), y(v)]), low = bellPts(0).map(([z, v], i) => [z, Math.min(v, bellPts(d)[i][1])])
  return plot(w, H, `<path class="area b" d="M${x(-3.4)} ${b}L${on(low).map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}L${x(3.8)} ${b}Z"/>` + P(on(bellPts(0)), "soft bold") + P(on(bellPts(d)), "a bold") + L(16, b, w - 16, b) + L(x(0), y(1), x(0), b, "soft dash") + L(x(d), y(1), x(d), b, "a dash") + T(x(0) - 8, 26, "给对面", "hand soft", "end") + T(x(d) + 8, 26, "给自己人", "hand a", "start") + T(w / 2, 202, big, "hand b xl"), big)
}
function step4(host, ctx) {
  let d = 0.32, share = 39
  const who = (w) => { const H = 236, b = 160, x = (z) => 16 + ((z + 3.4) / 7.2) * (w - 32), s = share / 100, m = inside(0.19, s), on = (p) => p.map(([z, v]) => [x(z), b - v * 122]); return plot(w, H, P(on(bellPts(0, 1 - s)), "soft bold") + P(on(bellPts(m, s)), "b bold") + L(16, b, w - 16, b) + L(x(0.19), 20, x(0.19), b, "a dash") + T(x(0.19) + 6, 28, "平均 0.19", "a", "start") + T(16, 192, "灰：不偏心的人", "soft", "start") + T(w - 16, 192, `橙：偏心的人`, "b", "end") + T(w / 2, 224, `他们偏 ${m.toFixed(2)}`, "hand b"), `偏心的人占 ${share}% 时，他们偏 ${m.toFixed(2)}`) }
  const need = (w) => rows(w, [{ name: "0.19，没法还", v: perGroup(0.19), c: "b" }, { name: "0.32，合起来", v: perGroup(0.32), c: "soft" }, { name: "0.42，互相影响", v: perGroup(0.42), c: "a" }].map((r) => ({ ...r, say: `${r.v} 人` })), { max: 500, ticks: [0, 100, 200, 300, 400], show: (v) => v, axis: "每组要几个人", label: "看清 0.19 每组要 435 人，0.32 要 154 人，0.42 要 89 人" })
  const two = (w) => rows(w, [{ name: "互相影响的时候", v: beat(0.42), c: "a", say: "62%" }, { name: "合起来", v: beat(0.32), c: "soft", say: "59%" }, { name: "没法还的时候", v: beat(0.19), c: "b", say: "55%" }], { min: 0.5, max: 0.75, ticks: [0.5, 0.6, 0.7], axis: "自己人拿得更多的机会", label: "62%，59%，55%" })
  const figure = (w, i) => [(q) => bells(q, 0.32, "差 0.32 个散布"), (q) => bells(q, d, `赢的机会 ${pct(beat(d), 0)}`), (q) => bells(q, 0.32, `重叠 ${pct(overlap(0.32), 0)}`), two, need, who, who][i](w)
  const steps = [
    { f: `d = ${frac("给自己人 − 给对面", "人和人之间的散布")} = 0.32`, s: `${tag("data")} 把很多实验合起来，差距是散布的三分之一。散布大，同样的差就不显眼。` },
    { f: "随便各抽一次，谁拿得多", s: "两座钟各抽一个，相减，散布变成 √2 倍。所以自己人赢的机会是 Φ(d ÷ √2)。0.32 换成 59%，不偏心时是 50%。", side: slide("d", "差几个散布", 0, 2, 0.02, 0.32) },
    { f: "重叠 = 2 × Φ(−d ÷ 2) = 87%", s: "两座钟大部分叠在一起。单看一个人怎么分钱，猜不出他对面是谁。" },
    { f: "0.42 → 62%，0.19 → 55%", s: `${tag("data")} 大家的钱互相牵着时，偏心大一倍多。只能给、没法还时，只剩一点点。` },
    { f: `每组人数 = ${frac("2 × (1.96 + 0.84)²", "d²")}`, s: "想有八成把握看见它，差越小，要的人越多，而且是按平方涨。早年一组几十人的实验，看见的多半是碰上运气好的那次。" },
    { f: "平均 0.19，不等于人人 0.19", s: "2020 年那次，只有 39% 的人变了分法。要是平均的偏心全由他们扛，他们自己就偏了一大截。拖一拖。两次用的尺子不同，这里只看道理。", side: slide("s", "几成人偏心", 10, 100, 1, 39, "39%") },
    { f: "现在还在争什么", s: `${tag("open")} 一边说，人天生要从「我们」里找面子；另一边说，偏心是一种互相照应的算盘，看不见回报就淡了。还有人说该先问：为什么有的人进了队就变，有的人怎么分都不变？` },
  ]
  host.innerHTML = `<h2>0.32 到底有多偏心</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "d", (v) => { d = v; redraw() }, (v) => v.toFixed(2)); drag(host, "s", (v) => { share = v; redraw() }, (v) => v + "%")
  exercise($("#ex", host), { q: "一百个人里，60 个完全不偏心，40 个每人多给自己人 10 块。平均每人多给几块？", unit: "块", ok: (v) => v === 4, right: "40 × 10 ÷ 100。平均是 4，可是没有一个人真的多给 4 块。", wrong: "先算一共多给了多少，再除以一百个人。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>偏心在，不大，也不是人人有</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("ok")}<div><p>${tag("data")} 最早是 1971 年，64 个十四五岁的男生按数点数的结果分队，其实是随便分的。他们给两队分钱时偏向自己队，两个人同队时就分得很公平。</p><p>后来 2014 年把同类实验合起来，仍是偏心。716 个四到六岁的孩子也有，0.22。</p></div></div><p class="lead">做过的人多半在欧美，又多半是大学生。别处有多强，有人正在五十多个国家一起量。</p>${src(["Balliet、Wu 和 De Dreu 2014，只读了摘要。合起来 0.32，没有来往 0.19，互相影响 0.42。摘要没有给区间。", "Kranton 等 2020，141 人，读了全文。61% 是「对自己队和对面用同一类分法」的人。", "Tajfel 等 1971，没读到原文，看的是教材和介绍。64 人是第一次实验。", "2024 年的 716 个孩子，读了全文。其中黑人和拉美裔孩子的结果不清楚，人数不够比较。", "五十多国那项，只读到计划，还没看到结果。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "互相影响", v: 0.42, c: "a", say: "0.42" }, { name: "合起来", v: 0.32, c: "a", say: "0.32" }, { name: "只能给，没法还", v: 0.19, c: "b", say: "0.19" }, { name: "四到六岁的孩子", v: 0.22, c: "soft", say: "0.22" }], { min: 0, max: 0.8, ticks: [0, 0.2, 0.4, 0.6], show: (v) => v, axis: "效应大小", label: "0.42，0.32，0.19，孩子 0.22" }))
}

export default {
  id: "coin",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听见「我们」和「他们」，先问线是谁画的", art: (p) => { [70, 122, 174].forEach((x) => { p.wash(disc(x, 152, 20, 46), "a"); man(p, x, 206, 90, "a") }); [306, 358, 410].forEach((x) => { p.wash(disc(x, 152, 20, 46), "b"); man(p, x, 206, 90, "b") }); p.ink(line(240, 44, 240, 212), "dash bold"); p.ink(poly([226, 16], [240, 44], [254, 16], [226, 16]), "bold"); p.ink(line(226, 16, 232, 2) + line(254, 16, 260, 2), "bold"); p.ink(line(36, 212, 444, 212), "soft") }, text: "分小组、分宿舍、分南方北方，线一画，就容易觉得自己这边更好。评价对面之前，先想：要是当初抛硬币抛到那一边，我还会这么说吗？", note: "从硬币分队推出来的提醒，没有单独查它有没有用。", ask: "刚抛硬币分的队，为什么也会偏心？两种解释怎么分开？", ans: "一种是「是我们的就喜欢」，一种是「自己人会还我」。让对方没法还，偏心少了一半多，但没有全没，所以两种都有份。" },
}
