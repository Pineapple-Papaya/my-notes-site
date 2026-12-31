// 平均在涨，多数人在亏
import { UP, DOWN, end, mean, mid, poorer, lucky, grow, best, path, crowd } from "./dare.js"
import { binom } from "./guess.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "grow"), N = 20
const pt = (v) => (v >= 1e6 ? `${Math.round(v / 1e4).toLocaleString("en")} 万` : v >= 10 ? Math.round(v).toLocaleString("en") : v >= 0.1 ? v.toFixed(1) : v >= 0.01 ? v.toFixed(2) : "不到 0.01")

// 走势图，竖着按倍数排：每一格乘十
function walks(w, { me, others = [], extra = "", side = 14, lo = -1, hi = 5, H = 300, label = "" }) {
  const l = 58, r = w - side, b = H - 40, x = (i) => l + (i / N) * (r - l), y = (v) => clamp(b - ((Math.log10(Math.max(v, 1e-6)) - lo) / (hi - lo)) * (b - 14), 6, b)
  return plot(w, H, Array.from({ length: hi - lo + 1 }, (_, i) => { const v = 10 ** (lo + i); return L(l, y(v), r, y(v), v === 100 ? "soft dash" : "off") + T(l - 6, y(v) + 5, v >= 1e4 ? `${v / 1e4} 万` : v, "soft", "end") }).join("") + others.map((p) => P(p.map((v, i) => [x(i), y(v)]), "hair")).join("") + (typeof extra === "function" ? extra(x, y) : "") + (me ? P(me.map((v, i) => [x(i), y(v)]), "b fat") + D(x(me.length - 1), y(me.at(-1)), 6, "b") : "") + [0, 10, 20].map((i) => T(x(i), b + 22, i, "soft", i === 20 ? "end" : "middle")).join("") + T(r, b + 40, "第几次", "soft", "end"), label)
}

// ---------- 1 先做 ----------
let bits = null, say = null
function step1(host, ctx) {
  if (say == null) return ask(host, ctx)
  bits ??= []
  host.innerHTML = `<h2>从 100 点开始，抛 20 次</h2><p class="now9" id="now" aria-live="polite"></p><div class="wide" id="c"></div><div class="row mid" id="act"><button type="button" class="main" id="one">抛一次</button><button type="button" id="all">剩下的一口气抛完</button></div><p class="note">点数是假的。这里不教投资，也不教赌。</p>`
  const draw = chart($("#c", host), ctx, (w) => walks(w, { me: path(bits), lo: -1, hi: 5, H: 270, label: `抛了 ${bits.length} 次，手里 ${pt(path(bits).at(-1))} 点` }))
  const show = () => { const v = path(bits).at(-1), z = bits.at(-1); $("#now", host).innerHTML = `${bits.length ? `第 ${bits.length} 次，<b class="${z ? "a" : "b"}">${z ? "正面，乘 1.5" : "反面，乘 0.6"}</b>，` : ""}手里 <b>${pt(v)}</b> 点`; draw(); if (bits.length >= N) { $("#act", host).innerHTML = '<button type="button" class="main" id="see">和一百个人比一比</button>'; $("#see", host).onclick = () => { addRun(S, save, { id: "grow", at: new Date().toISOString(), say, bits, seed: 1 + Math.floor(Math.random() * 1e6) }); bits = say = null; ctx.go(2) }; $("#see", host).focus({ preventScroll: true }) } }
  const toss = () => bits.push(Math.random() < 0.5 ? 1 : 0)
  $("#one", host).onclick = () => { toss(); show() }; $("#all", host).onclick = () => { while (bits.length < N) toss(); show() }
  show()
}
function ask(host, ctx) {
  host.innerHTML = `<h2>正面乘 1.5，反面乘 0.6，玩 20 次</h2><div class="stake"><div class="a"><i>正</i><b>× 1.5</b></div><div class="b"><i>反</i><b>× 0.6</b></div></div><p class="lead">硬币是公平的，每次把手里的点数全押上。平均下来，每次涨 5%。</p><p class="ask0">一百个人各玩 20 次，最后有几个人比开始多？先猜一个。</p><div class="row mid" role="group" aria-label="猜几个人">${[75, 50, 25].map((v) => `<button type="button" data-g="${v}">约 ${v} 个</button>`).join("")}</div><p class="note">点数是假的。这里不教投资，也不教赌。</p>`
  $$("[data-g]", host).forEach((b) => (b.onclick = () => { say = +b.dataset.g; step1(host, ctx); $("#one", host).focus({ preventScroll: true }) }))
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), me = g ? path(g.bits) : null
  let seed = g?.seed ?? 7
  host.innerHTML = `<h2>${g ? `你最后有 ${pt(me.at(-1))} 点` : "平均涨得很快，正中间的人在亏"}</h2><div class="wide" id="c"></div><p class="lead" id="t" aria-live="polite"></p><p class="lead">${tag("math")} 按机会算，一百个人里约 75 个比开始少，25 个比开始多。${g ? (g.say === 25 ? "你猜对了。" : `你猜 ${g.say} 个。`) : ""}平均却有 265 点，因为少数几个人涨得特别多。</p><div class="row mid"><button type="button" id="more">换一百个人</button><button type="button" class="plain" id="redo">${g ? "再玩一次" : "先去玩一玩"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的记录</button>' : ""}</div>`
  let all = crowd(seed)
  const words = () => { const e = all.map((p) => p.at(-1)).sort((a, b) => a - b), up = e.filter((v) => v > 100).length, avg = e.reduce((a, b) => a + b) / 100; $("#t", host).innerHTML = `细线是一百个程序玩家${g ? "，橙的是你" : ""}。这一百个里，${up} 个比开始多；排在正中间的那个剩 <b>${pt((e[49] + e[50]) / 2)}</b> 点，最多的有 <b>${pt(e[99])}</b> 点，平均 <b>${pt(avg)}</b> 点。` }
  const draw = chart($("#c", host), ctx, (w) => walks(w, { me, others: all, side: 62, lo: -1, hi: 5, H: 330, extra: (x, y) => P([[x(0), y(100)], [x(N), y(100 * mean(N))]], "a bold dash") + P([[x(0), y(100)], [x(N), y(100 * mid(N))]], "a fat") + T(x(N) + 8, y(100 * mean(N)) + 2, "平均", "hand a", "start") + T(x(N) + 8, y(100 * mid(N)) + 10, "正中间", "hand a", "start"), label: "一百条线，平均往上，正中间往下" }))
  words()
  $("#more", host).onclick = () => { seed += 101; all = crowd(seed); draw(); words() }
  $("#redo", host).onclick = () => { bits = say = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "grow"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种想法：把平均当成一般人。第二种：把乘的当成加的。最后算先涨后跌剩多少">
  ${part("g", (p) => p.ink(line(30, 244, 450, 244), "bold"))}
  ${part("sm", (p) => [0, 1, 2, 3, 4, 5].forEach((i) => { p.wash(block(48 + i * 46, 226, 26, 18), "a"); p.ink(rect(48 + i * 46, 226, 26, 18), "a bold") }))}
  ${part("bg", (p) => { p.wash(block(370, 60, 40, 184), "b"); p.ink(rect(370, 60, 40, 184), "b bold") })}
  ${part("av", (p) => p.ink(line(30, 176, 450, 176), "fat dash"))}<text class="m" id="a1" x="180" y="164">平均在这儿</text><text class="m a" id="a2" x="180" y="276">一般人在这儿</text><text class="m b" id="a3" x="390" y="46">走运的一个</text>
  <text class="t" id="b1" x="240" y="90">涨五成，跌四成</text><text class="t b" id="b2" x="240" y="140">加起来，多一成？</text>
  ${part("ro", (p) => { p.ink(arrow([112, 200], [184, 200]) + arrow([276, 200], [352, 200]), "bold") })}
  <text class="t" id="c1" x="76" y="210">100</text><text class="t a" id="c2" x="230" y="210">150</text><text class="t b" id="c3" x="396" y="210">90</text><text class="m a" id="c4" x="148" y="180">× 1.5</text><text class="m b" id="c5" x="314" y="180">× 0.6</text><text class="m" id="c6" x="240" y="262">跌的那四成，是从 150 上跌的</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 11.4, 12), B = fade(t, 12.8, 13.4)
  put(q, "g", 0, 0, A); put(q, "sm", 0, 0, A); put(q, "bg", 0, 0, A * fade(t, 2)); op("a3", A * fade(t, 2)); put(q, "av", 0, 0, A * fade(t, 5)); op("a1", A * fade(t, 5)); op("a2", A * fade(t, 7)); op("b1", B); op("b2", B * fade(t, 14.4)); const C = fade(t, 18.6); put(q, "ro", 0, 0, B * C);["c1", "c2", "c3", "c4", "c5"].forEach((i) => op(i, B * C)); op("c6", B * fade(t, 21.6))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是把平均当成一般人，还是把乘的当成加的？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>只问一个人玩两次：先涨五成再跌四成，剩多少？答「多一成」，就是把乘的当成加的。</p><p>答对了 90，却还觉得一百个人里多数会赚，那就是把平均当成了一般人。</p><p>${tag("open")} 这两种是我列的，好用来检查自己。没有找到专门把它们分开的实验。</p>`)}`
  player($("#film", host), ctx, { dur: 26, svg: film(), tick: pose, marks: [{ t: 0, cap: "多数人剩一点点，一个走运的涨得很高。" }, { t: 4.8, cap: "第一种想法：听到「平均涨了」，就以为一般人也涨了。" }, { t: 12.6, cap: "第二种想法：涨五成，跌四成，一加一减多一成。" }, { t: 18.4, cap: "可它是乘着来的：100 变 150，再变 90。" }, { t: 22, cap: "先跌后涨也一样，60 再乘 1.5，还是 90。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let n = 20, k = 15, f = 1
  const four = (w) => { const l = 10, r = w - 10, s = (r - l) / 4, b = 156; return plot(w, 238, L(l, b, r, b) + [["正正", 225], ["正反", 90], ["反正", 90], ["反反", 36]].map(([a, v], i) => { const hh = (v / 225) * 118; return `<rect class="bar ${v > 100 ? "a" : "b"}" x="${(l + s * i + 7).toFixed(1)}" y="${(b - hh).toFixed(1)}" width="${(s - 14).toFixed(1)}" height="${hh.toFixed(1)}"/>` + T(l + s * (i + 0.5), b - hh - 8, v, "hand") + T(l + s * (i + 0.5), b + 22, a, "soft") }).join("") + T(w / 2, 206, "平均 110.25", "hand a") + T(w / 2, 232, "四种里三种不到 100", "hand b"), "两次以后：225、90、90、36，平均 110.25") }
  const away = (w) => { const l = 54, r = w - 16, b = 176, hi = 3, lo = -3, x = (v) => l + ((v - 1) / 99) * (r - l), y = (v) => b - ((Math.log10(v) - lo) / (hi - lo)) * (b - 12), a = mean(n), m = mid(n); return plot(w, 250, [1000, 10, 0.1, 0.001].map((v) => L(l, y(v), r, y(v), "off") + T(l - 6, y(v) + 5, v >= 1000 ? "千倍" : v, "soft", "end")).join("") + L(l, y(1), r, y(1), "soft dash") + T(l - 6, y(1) + 5, "1", "soft", "end") + P([[x(1), y(mean(1))], [x(100), y(mean(100))]], "a bold") + P([[x(1), y(mid(1))], [x(100), y(mid(100))]], "b bold") + D(x(n), y(a), 7, "a") + D(x(n), y(m), 7, "b") + [1, 50, 100].map((v) => T(x(v), b + 20, v, "soft", v === 100 ? "end" : "middle")).join("") + T(l, 220, `平均 ${a >= 10 ? a.toFixed(0) : a.toFixed(2)} 倍`, "hand a", "start") + T(r, 220, `正中间 ${m >= 0.01 ? m.toFixed(2) : m.toFixed(3)} 倍`, "hand b", "end") + T(w / 2, 246, `${Math.round(poorer(n) * 100)}% 的人比开始少`, "hand"), `${n} 次以后，平均 ${a.toFixed(2)} 倍，正中间 ${m.toFixed(3)} 倍，${Math.round(poorer(n) * 100)}% 的人比开始少`) }
  const who = (w) => { const [a, v] = lucky(N, k), l = 14, r = w - 14, bar = (y, u, c) => `<rect class="bar off" x="${l}" y="${y}" width="${r - l}" height="28"/><rect class="bar ${c}" x="${l}" y="${y}" width="${Math.max(2, u * (r - l)).toFixed(1)}" height="28"/>`, p = (u) => `${u < 0.1 ? (u * 100).toFixed(1) : Math.round(u * 100)}%`; return plot(w, 226, T(l, 24, `20 次里正面 ${k} 次以上的人`, "hand", "start") + bar(34, a, "a") + T(r - 8, 54, p(a), "hand", "end") + T(l, 104, "他们手里的点数，占全部的", "hand", "start") + bar(114, v, "b") + T(r - 8, 134, p(v), "hand", "end") + T(w / 2, 200, `正面 ${k} 次，剩 ${end(N, k) >= 10 ? end(N, k).toFixed(0) : end(N, k).toFixed(2)} 倍`, "hand xl"), `正面 ${k} 次以上的人占 ${p(a)}，手里的点数占 ${p(v)}`) }
  const bet = (w) => { const l = 60, r = w - 16, b = 172, x = (v) => l + v * (r - l), y = (v) => b - ((v - 0.94) / 0.075) * (b - 14), v = grow(f); return plot(w, 238, [1.01, 1, 0.98, 0.96].map((u) => L(l, y(u), r, y(u), u === 1 ? "soft dash" : "off") + T(l - 6, y(u) + 5, u, "soft", "end")).join("") + P(Array.from({ length: 101 }, (_, i) => [x(i / 100), y(grow(i / 100))]), "a bold") + D(x(best()), y(grow(best())), 5, "a") + D(x(f), y(v), 8, "b") + [0, 0.25, 0.5, 1].map((u) => T(x(u), b + 20, `${u * 100}%`, "soft", u === 1 ? "end" : "middle")).join("") + T(w / 2, 226, `正中间的人每次乘 ${v.toFixed(3)}`, "hand xl " + (v < 0.99995 ? "b" : "a")), `每次押 ${Math.round(f * 100)}%，正中间的人每次乘 ${v.toFixed(3)}`) }
  const sixty = (w) => rows(w, [{ name: "61 个人，输光的", v: 0.28, c: "b" }, { name: "61 个人，拿到顶的", v: 0.21, c: "a" }, { name: "程序每次只押一到两成，拿到顶的", v: 0.95, c: "a" }], { min: 0, max: 1, axis: "占几成", label: "28% 输光，21% 到顶，程序 95% 到顶" })
  const figs = [four, away, who, bet, sixty, sixty]
  const steps = [
    { f: `平均每次 = ${frac("1.5 + 0.6", "2")} = 1.05`, s: `${tag("math")} 先只玩两次，四种结果一样可能。加起来除以四，是 110.25，正好是 1.05 的平方乘 100。可是四种里有三种不到 100。` },
    { f: "正中间的人每次 = √(1.5 × 0.6) ≈ 0.949", s: `${tag("math")} 玩得多了，正面反面各占约一半，手里的就是 1.5 和 0.6 轮流乘。取对数，乘变成加：每次平均加 ½(log 1.5 + log 0.6)，是负的，所以一直往下。平均数先加人再除，正中间的人把每次乘起来，两条路越走越远。`, side: slide("n", "玩几次", 1, 100, 1, 20, "20 次") },
    { f: "平均，是少数几个人撑起来的", s: `${tag("math")} 20 次里正面 15 次以上，只有 2.1% 的人。可是全部点数的 47% 在他们手里。随便抓一个人，多半不是他们。`, side: slide("k", "正面几次以上", 8, 18, 1, 15, "15 次") },
    { f: "每次乘 √((1 + 0.5f)(1 − 0.4f))", s: `${tag("math")} f 是每次拿出几成来玩，剩下的放着不动。全押，正中间的人每次乘 0.949；押一半，正好不动；押四分之一，涨得最快，每次乘 1.006。同一枚硬币，押多少决定往上还是往下。这是一道算术题，真的事没有谁先告诉你机会是几成。`, side: slide("f", "每次押几成", 0, 1, 0.05, 1, "100%") },
    { f: "真人玩过一枚六成会赢的硬币", s: `${tag("data")} 2016 年，61 个人，25 美元起，玩半小时，最多拿 250。28% 的人输光，平均拿到 91 美元。约三成的人把全部押在了一次上。程序每次老老实实只押一到两成，95% 能拿到顶。` },
    { f: "现在还不清楚的", s: `${tag("open")} 有人说，人本来就按「长久地玩」在选：规则是加的就大胆，是乘的就小心。2021 年 18 个人是这样，2026 年事先登记的 58 个人也是。反对的经济学家说，旧理论本来就能装下这些，实验也没排除别的解释。两边都还在写文章。` },
  ]
  host.innerHTML = `<h2>平均数和正中间的人，走的是两条路</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "n", (v) => { n = v; redraw() }, (v) => `${v} 次`); drag(host, "k", (v) => { k = v; redraw() }, (v) => `${v} 次`); drag(host, "f", (v) => { f = v; redraw() }, (v) => `${Math.round(v * 100)}%`)
  exercise($("#ex", host), { q: "换一枚：正面乘 1.2，反面乘 0.9。平均每次还是 1.05。正中间的人每次乘多少？", ok: (v) => Math.abs(v - 1.0392) < 0.002, right: "√(1.2 × 0.9) = √1.08 ≈ 1.039。平均一样，晃得小，正中间的人就在涨。", wrong: "两个数乘起来，再开方。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>算术站得住，能不能解释人，还在看</h2><div class="verdict">${stamp("ok")}<div><p><b>「平均在涨，正中间的人可以在亏」</b></p><p>${tag("math")} 只要是乘着来的、晃得又大，就会这样。这是算出来的，不靠实验。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「人天生会按长久的算法来选」</b></p><p>${tag("data")} 两个实验都朝这边，一共 76 个人，作者里有同一批人，都在实验室里。后一个还特意不收学过数理的人。</p></div></div><p class="lead">一次的事、好多人一起分的事，看平均是对的。一个人反复地滚下去，才要看正中间。</p>${src(["Haghani 和 Dewey 2016，61 人，读的是网上的稿子。", "Meder 等 2021，18 人，读了大部分。", "Skjold 等 2026，58 人，读了大部分。", "Doctor、Wakker 和 Wang 2020，反对的一边，读的是附件。", "倍数、几成的人、押多少，都是我算的，也用程序跑了四万个人对过。每次涨五成跌四成的例子，是写这个话题的人常用的。"])}`
}

export default {
  id: "grow",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听到「平均」，问一句：正中间那个人呢", art: (p) => { p.ink(line(30, 206, 450, 206), "bold");[14, 18, 22, 26, 30, 36, 160].forEach((v, i) => { const x = 150 + i * 42, c = i === 6 ? "b" : "a"; p.wash(block(x, 206 - v, 28, v), i === 3 ? "a deep" : c); p.ink(rect(x, 206 - v, 28, v), c + " bold") }); p.ink(line(140, 150, 446, 150), "dash bold"); p.text(200, 138, "平均", "m"); p.ink(arrow([290, 112], [290, 170]), "a bold"); p.text(290, 100, "正中间", "m a"); man(p, 78, 204, 116, "a bold") }, text: "平均工资、平均收益、平均提高多少分，都可能是几个特别高的拉上去的。看见平均，顺手找一找正中间的数。", note: "三个例子是我举的。这里只讲怎么读一个数，不说该买什么。", ask: "每次乘 1.5 或 0.6，平均每次涨 5%。为什么正中间的人还在亏？", ans: "他把每一次乘起来，不是加起来。一正一反是 1.5 × 0.6 = 0.9，平均到每次是乘 0.949。" },
}
