// 一群人猜一头牛
import { split, left, worth, sweets, beat, avg, mid } from "./who.js"
import { rng } from "./kernel.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "ox"), r0 = (v) => Math.round(v)
export const ox = (p, x, y, k, c) => p.at(x, y, k, () => { p.wash("M10 24Q14 12 34 14H96Q116 12 118 30V56H12Z", c); p.ink(curve([12, 30], [22, 12], [96, 12], [118, 26], [116, 58]) + line(116, 58, 14, 58) + curve([14, 58], [8, 44], [12, 30]) + line(24, 58, 24, 88) + line(40, 58, 40, 88) + line(92, 58, 92, 88) + line(108, 58, 108, 88) + curve([118, 30], [138, 22], [150, 34], [144, 50], [118, 48]) + curve([126, 24], [122, 10], [130, 6]) + curve([140, 24], [146, 12], [140, 6]) + curve([12, 30], [2, 40], [4, 58]), c + " bold"); p.ink(oval(138, 34, 1.6), "bold") })

// ---------- 1 先做 ----------
let now = null
function jar(seed, t) { // 一罐糖，真的画 t 颗
  const g = rng(seed + 7), w = 300, h = 250, cols = Math.round(Math.sqrt((t * w) / h)), rowsN = Math.ceil(t / cols), sx = w / cols, sy = h / rowsN, r = Math.min(sx, sy) * 0.44
  return `<svg class="plot jarful" viewBox="0 0 340 300" role="img" aria-label="一罐糖，请猜有几颗"><path class="ln bold" d="M14 26V276Q14 290 28 290H312Q326 290 326 276V26"/><path class="ln bold" d="M4 14H336V26H4Z"/>${Array.from({ length: t }, (_, i) => { const row = Math.floor(i / cols); return `<circle class="pt ${["a", "b", "off"][Math.floor(g.u() * 3)]}" cx="${(20 + sx * ((i % cols) + 0.5) + (g.u() - 0.5) * sx * 0.3).toFixed(1)}" cy="${(284 - sy * (row + 0.5) + (g.u() - 0.5) * sy * 0.3).toFixed(1)}" r="${r.toFixed(1)}"/>` }).join("")}</svg>`
}
function strip(w, d, marks, label) { // 一百个人猜的，一个点一个人
  const top = Math.min(Math.max(...d.all, ...marks.map((m) => m[0])) * 1.05, d.t * 4), l = 16, r = w - 16, x = (v) => l + clamp(v / top, 0, 1) * (r - l), n = Math.floor((r - l) / 11), pile = {}, base = 150, at = d.all.map((v) => Math.min(n, Math.floor(((x(v) - l) / (r - l)) * n))), up = Math.min(10, 132 / Math.max(...at.map((k) => at.filter((q) => q === k).length)))
  return plot(w, 236, at.map((k) => { pile[k] = (pile[k] ?? 0) + 1; return `<circle class="pt off" cx="${(l + (k + 0.5) * ((r - l) / (n + 1))).toFixed(1)}" cy="${(base - pile[k] * up).toFixed(1)}" r="${Math.min(4.4, up * 0.46).toFixed(1)}"/>` }).join("") + L(l, base, r, base) + marks.map(([v, name, c, y]) => L(x(v), 14, x(v), base + 5, c + " bold") + T(clamp(x(v), l + 46, r - 46), base + 24 + y * 26, `${name} ${r0(v)}`, "hand " + c)).join(""), label)
}
function step1(host, ctx) {
  now ??= { seed: 1 + Math.floor(Math.random() * 1e6), g: [] }
  const d = sweets(now.seed), k = now.g.length, m = avg(d.all)
  host.innerHTML = `<h2 tabindex="-1">${k ? "一百个邻居也猜了，你改不改？" : "这罐糖有几颗？"}</h2><div class="jarbox">${jar(now.seed, d.t)}</div>${k ? '<div class="wide" id="c"></div>' : ""}<form class="row mid" id="f"><label for="n">${k ? "你最后猜" : "你猜"}</label><input id="n" class="num" inputmode="numeric" autocomplete="off" value="${k ? now.g[0] : ""}"><span>颗</span><button type="submit" class="main">${k ? "就这个数" : "猜好了"}</button></form><p class="mark" id="say" aria-live="polite">第 ${k + 1} 次，一共 2 次</p><p class="note">${k ? "一百个邻居是程序演的，照「多数人猜少一点」编的。" : "别一颗一颗数，看一眼就猜。"}</p>`
  if (k) chart($("#c", host), ctx, (w) => strip(w, d, [[m, "他们平均", "a", 0], [now.g[0], "你", "b", 1]], `一百个人猜的，平均 ${r0(m)}，你 ${now.g[0]}`))
  $("#f", host).onsubmit = (e) => { e.preventDefault(); const v = Math.round(parseFloat($("#n", host).value)); if (!(v > 0) || v > 99999) return ($("#say", host).textContent = "写一个大于 0 的数。"); now.g.push(v); if (now.g.length < 2) { step1(host, ctx); $("h2", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "ox", at: new Date().toISOString(), seed: now.seed, g: now.g }); now = null; ctx.go(2) } }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), d = sweets(g?.seed ?? 12), m = avg(d.all), me = g?.g, won = beat(d.all, d.t, m), e0 = me && Math.abs(me[0] - d.t), e1 = me && Math.abs(me[1] - d.t), em = Math.abs(m - d.t)
  host.innerHTML = `<h2>${me ? `真的有 ${d.t} 颗，你先猜 ${me[0]}，他们平均 ${r0(m)}` : `真的有 ${d.t} 颗，一百个人平均猜 ${r0(m)}`}</h2><div class="wide" id="c"></div><p class="lead">这一罐，他们的平均赢过一百人里的 ${Math.round(won * 100)} 个。${me ? (e0 < em ? "你第一次就比他们的平均还准，这种时候也有。" : "你第一次没有他们的平均准。") + (e1 < e0 ? "看过别人的以后，你更近了。" : e1 > e0 ? "看过别人的以后，你反而远了一点。" : "你没有改，或者改了一样远。") : ""}</p><div class="wide" id="d"></div><p class="lead">${tag("data")} 1907 年，787 个人花钱猜一头牛杀好以后多重。真的是 1197 磅。后来有人重查原稿：平均数正好也是 1197 磅，正中间那个人是 1208 磅。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一罐" : "先去猜一罐"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => strip(w, d, [[d.t, "真的", "", 0], [m, "平均", "a", 1], ...(me ? [[me[0], "你", "b", 2]] : [])], `真的 ${d.t}，平均 ${r0(m)}${me ? `，你先猜 ${me[0]}` : ""}`))
  chart($("#d", host), ctx, (w) => rows(w, [{ name: "一半的人猜 1162 到 1236，正中间 1208", v: 1208, lo: 1162, hi: 1236, c: "a", say: "" }, { name: "787 个人的平均，和真的一样", v: 1197, c: "b", say: "1197" }], { min: 1100, max: 1300, ticks: [1100, 1150, 1200, 1250, 1300], show: (v) => v, axis: "磅", label: "一半人在 1162 到 1236，平均 1197" }))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "ox"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：猜多的和猜少的抵消。第二种：里面有几个行家。最后把行家请出去再算">
  ${part("ln", (p) => p.ink(line(40, 210, 440, 210) + line(240, 196, 240, 224), "bold"))}<text class="m" id="n0" x="240" y="250">真的</text>
  ${part("lo", (p) => [[70], [118], [160], [196]].forEach(([x]) => man(p, x, 204, 52, "a bold")))}${part("hi", (p) => [[286], [324], [366], [414]].forEach(([x]) => man(p, x, 204, 52, "b bold")))}
  ${part("aw", (p) => { p.ink(arrow([96, 120], [222, 120]), "a bold"); p.ink(arrow([388, 120], [258, 120]), "b bold") })}<text class="m" id="a1" x="240" y="76">猜多的，猜少的，一加就抵消</text>
  ${part("ex", (p) => { man(p, 240, 192, 66, "bold"); p.ink(oval(240, 112, 13) + line(249, 121, 260, 134), "bold") })}<text class="m" id="b1" x="240" y="76">里头有几个真会看的</text>
  ${part("dr", (p) => { p.ink(rect(396, 118, 48, 88), "soft bold"); man(p, 420, 204, 60, "bold") })}<text class="m" id="c1" x="240" y="76">把最会看的请出去，再算一遍</text><text class="m" id="c2" x="240" y="282">还是准，就是抵消的功劳</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = fade(t, 2.4, 3, 9.4), B = fade(t, 10.6, 11.2, 18), C = fade(t, 19, 19.6)
  put(q, "ln", 0, 0, 1); op("n0", 1 - C * 0); put(q, "lo", 0, 0, 1 - 0.75 * B); put(q, "hi", 0, 0, (1 - 0.75 * B) * (1 - C)); put(q, "aw", 0, 0, A); op("a1", A); put(q, "ex", 0, 0, B); op("b1", B); put(q, "dr", 0, 0, C); op("c1", C); op("c2", C * fade(t, 22))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是大家的错抵消了，还是里头有行家？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>把猜得最准的那些人拿掉，剩下的再平均一遍。要是靠行家，平均就该变差很多。要是靠抵消，差不了多少。</p><p>你那一罐可以想想看：一百个邻居都是程序乱晃出来的，没有一个行家，平均照样比大多数人准。所以抵消自己就够用。</p><p>${tag("open")} 真人里两样都会有一点。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "有人猜多了，有人猜少了。" }, { t: 2.4, cap: "第一种解释：一个往左错，一个往右错，加起来就没了。" }, { t: 10.2, cap: "第二种解释：人堆里有几个真会看的，把平均拉准了。" }, { t: 18.6, cap: "想分开它们，就把最会看的请出去。" }, { t: 22.6, cap: "剩下的平均还是准，那就是抵消。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let four = 1300, n = 1000, r = 0.1
  const line1 = (w) => { const s = split([1150, 1180, 1210, four], 1197), l = 14, e = w - 14, top = Math.max(s.each, 3400) * 1.02, W = e - l, bar = (y, name, v, c, from = 0) => T(l, y - 8, `${name} ${r0(v)}`, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="26"/><rect class="bar ${c}" x="${(l + (from / top) * W).toFixed(1)}" y="${y}" width="${Math.max(1.5, (v / top) * W).toFixed(1)}" height="26"/>`; return plot(w, 232, bar(28, "每个人的错，平方再平均", s.each, "b") + bar(92, "减去，大家的不同", s.spread, "s9", s.crowd) + bar(156, "剩下，群体的错的平方", s.crowd, "a") + T(w / 2, 222, `群体差 ${Math.abs(s.mean - 1197).toFixed(1)} 磅`, "hand xl"), `每个人 ${r0(s.each)}，减去不同 ${r0(s.spread)}，群体 ${r0(s.crowd)}`) }
  const decay = (w) => { const l = 46, e = w - 16, b = 160, x = (v) => l + (Math.log10(v) / 4) * (e - l), y = (v) => b - v * 144, pts = Array.from({ length: 81 }, (_, i) => 10 ** (i / 20)); return plot(w, 236, L(l, y(1), l, b) + L(l, b, e, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, v * 100 + "%", "soft", "end")).join("") + P(pts.map((v) => [x(v), y(left(v, 0))]), "soft dash") + P(pts.map((v) => [x(v), y(left(v, r))]), "a bold") + D(x(n), y(left(n, r)), 8, "b") + [1, 10, 100, 1000, 10000].map((v) => T(x(v), b + 20, v === 10000 ? "一万" : v, "soft", v === 10000 ? "end" : "middle")).join("") + T(e, b + 42, "几个人", "soft", "end") + T(l, b + 42, "虚线：互不相干", "soft", "start") + T(w / 2, 230, `${n} 个人只顶 ${worth(n, r) < 10 ? worth(n, r).toFixed(1) : r0(worth(n, r))} 个人`, "hand b xl"), `${n} 人，相关 ${r.toFixed(2)}，只顶 ${worth(n, r).toFixed(1)} 个人，错还剩 ${r0(left(n, r) * 100)}%`) }
  const talk = (w) => rows(w, [{ name: "人人平等地看", v: -12, c: "a", say: "−12%" }, { name: "都看一个人，他偏向真的", v: -48, c: "a", say: "−48%" }, { name: "都看一个人，他偏离真的", v: 32, c: "b", say: "+32%" }], { min: -60, max: 60, ticks: [-60, -30, 0, 30, 60], show: (v) => (v < 0 ? "−" : "") + Math.abs(v) + "%", axis: "群体的错变大变小", label: "平等 −12%；中心偏向真的 −48%；偏离 +32%" })
  const many = (w) => rows(w, [{ name: "单看一道题", v: 0.66, c: "a" }, { name: "一类二十道题合起来看", v: 0.86, c: "b" }, { name: "先看过大家的答案，单看一道", v: 0.63, c: "a" }, { name: "先看过大家的答案，合起来", v: 0.81, c: "b" }], { min: 0, max: 1, axis: "群体的平均赢过几成的人", label: "66%、86%、63%、81%" })
  const figs = [line1, decay, talk, many, many]
  const steps = [
    { f: "群体的错² = 每人的错²平均 − 大家的不同", s: `${tag("math")} 四个人猜 1150、1180、1210、1300，真的 1197。169 = 3319 − 3150。把每个人的错拆成「群体的错」加「他和群体差多少」，平方再平均，中间那项正好是零，这一行就出来了。所以群体永远不会比「平均的那个人」差，大家越不一样越好。`, side: slide("four", "第四个人猜", 1000, 1500, 10, 1300, "1300") },
    { f: `剩下的错 = √(r + ${frac("1 − r", "n")})`, s: `${tag("math")} r 是两个人的错有多像。看同一条新闻，错就会一起错。r 只有 0.1，一千个人也只顶十个互不相干的人，再加人也压不到 √r 以下。`, side: slide("n", "多少人", 0, 4, 0.25, 3, "1000 人") + slide("r", "错有多像 r", 0, 0.6, 0.02, 0.1, "0.10") },
    { f: "互相看过以后，要看怎么连", s: `${tag("data")} 2017 年，1360 个人在网上猜数，猜三轮。人人平等地互相看，群体反而准了 12%。大家都盯着同一个人，就全看那个人往哪边偏。` },
    { f: "一千道题，不只是一头牛", s: `${tag("data")} 五十类、一千道题，1707 个人答。单看一题，群体平均赢过 66% 的人；一类题合起来，赢过 86%，因为没有人每题都准。先看过大家的答案再答，会差一点。` },
    { f: "现在还不清楚的", s: `${tag("open")} 大家往同一边错，平均救不回来：猜一罐糖时，多数人都猜少了。该取平均数还是正中间那个，812 人的研究也没分出高下。还有人发现，五个人一组先商量，四组的平均比 1400 个人各猜各的错得少一半。商量到底帮忙还是帮倒忙，要看怎么商量。` },
  ]
  host.innerHTML = `<h2>大家越不一样，合起来越准</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "four", (v) => { four = v; redraw() }); drag(host, "n", (v) => { n = r0(10 ** v); redraw() }, (v) => `${r0(10 ** v)} 人`); drag(host, "r", (v) => { r = v; redraw() }, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "一百个人，两两的错相关 0.25。他们的平均，顶几个互不相干的人？用 n ÷ (1 + (n − 1) × r)。", unit: "个", ok: (v) => Math.abs(v - 3.88) < 0.12, right: "100 ÷ (1 + 99 × 0.25) = 3.9 个。", wrong: "先算 99 × 0.25，再加 1。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>站得住，前提是各猜各的</h2><div class="verdict">${stamp("ok")}<div><p><b>「一群人的平均，比大多数人准」</b></p><p>${tag("data")} 一千道题里做得出来，单看一题赢过约三分之二的人。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「人越多越准」</b></p><p>${tag("math")} 错得越像，加人越没用。大家一起往一边错的时候，一万个人也一样错。</p></div></div>${src(["Wallis 2014，重查 Galton 1907 年的原稿。", "Becker、Brackbill 和 Centola 2017，1360 人，平等的和有中心的两种连法，百分数是正中间那个人的错。", "Simoiu 等，一千道题，1707 人，读的是稿子。", "Navajas 等 2018，读的是稿子。猜糖果的那篇，读的是 2018 年的稿子。", "那罐糖和一百个邻居是编的，那一行等式是我推的。"])}`
}

export default {
  id: "ox",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "先各写各的，再坐下来讨论", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); [[70, "a"], [160, "b"], [250, "a"]].forEach(([x, c], i) => { man(p, x, 204, 92, c + " bold"); p.wash(block(x - 24, 56, 50, 38), c); p.ink(rect(x - 24, 56, 50, 38), c + " bold"); p.text(x + 1, 82, ["420", "310", "365"][i], "m " + c) }); p.ink(arrow([286, 130], [334, 130]), "bold"); p.wash(block(344, 96, 90, 62), "s"); p.ink(rect(344, 96, 90, 62), "bold"); p.text(389, 134, "365", "m") }, text: "小组定一个数、定一个日子以前，每个人先不出声，写在纸上。再翻开一起看。第一个开口的人，就拉不走大家了。", note: "三个数是我编的。", ask: "群体的错的平方，等于哪两样相减？为什么大家看同一条新闻以后，加再多的人也没用？", ans: "每个人的错的平方平均，减去大家的不同。看同一条新闻，错就一起错，不同变小了，也抵消不掉。人再多，错也压不到 √r 以下。" },
}
