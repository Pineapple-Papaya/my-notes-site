// 哪种更常见
import { PAIR, more, know, luck } from "./guess.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, seg, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "common")

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { pick: [], heard: [] }
  const two = now.pick.length === 10, k = two ? now.heard.length : now.pick.length, [a, b, unit] = PAIR[k]
  host.innerHTML = `<h2>${two ? "平时更常听人说起哪个？" : "哪一个更多？"}</h2><p class="lead">${two ? "还是这十组，这回不管多少，只管你在新闻、网上、聊天里更常听到谁。" : "都是全国的数。凭感觉挑，不用查。"}</p><div class="either" role="group" aria-label="二选一">${[a, b].map((x, i) => `<button type="button" data-i="${i}">${x[0]}</button>`).join("")}</div><div class="thin"><u style="width:${((two ? 10 : 0) + k) * 5}%"></u></div><p class="mark">${two ? "第二遍" : "第一遍"}，第 ${k + 1} 组，一共 10 组</p>`
  $$("[data-i]", host).forEach((x) => (x.onclick = () => {
    (two ? now.heard : now.pick).push(+x.dataset.i)
    if (now.heard.length === 10) { addRun(S, save, { id: "common", at: new Date().toISOString(), ...now }); now = null; return ctx.go(2) }
    step1(host, ctx); $("h2", host).tabIndex = -1; $("[data-i]", host).focus({ preventScroll: true })
  }))
}

// ---------- 2 你的结果 ----------
const DEMO = { pick: [0, 0, 0, 0, 0, 1, 1, 1, 0, 1], heard: [0, 0, 0, 0, 0, 0, 1, 0, 0, 1] }
function table(g) { // [听得多的真的多, 听得多的真的少]：各几组、对了几组
  const t = [[0, 0], [0, 0]]
  PAIR.forEach((p, i) => { const m = more(p), r = g.heard[i] === m ? 0 : 1; t[r][0]++; t[r][1] += g.pick[i] === m })
  return t
}
function pairs(w, g) {
  const t = table(g), l = 14, s = Math.min(30, (w - 28) / 10.6)
  return plot(w, 196, t.map(([n, c], r) => { const y = 24 + r * 94; return T(l, y, r ? "听得多的，其实少" : "听得多的，真的多", "hand", "start") + T(w - 14, y, n ? `${n} 组里对 ${c} 组` : "没有这种", "hand " + (r ? "b" : "a"), "end") + Array.from({ length: n }, (_, i) => { const x = l + s * (i + 0.5), ok = i < c; return `<circle class="${ok ? "pt " + (r ? "b" : "a") : "pt ring soft"}" cx="${x.toFixed(1)}" cy="${y + 32}" r="${(s * 0.36).toFixed(1)}"/>` }).join("") }).join(""), `听得多的真的多：${t[0][0]} 组对 ${t[0][1]} 组；听得多的其实少：${t[1][0]} 组对 ${t[1][1]} 组`)
}
function step2(host, ctx) {
  const g = runs().at(-1), d = g ?? DEMO, t = table(d), all = t[0][1] + t[1][1], wrong = PAIR.map((p, i) => [p, i]).filter(([p, i]) => d.pick[i] !== more(p)), famed = wrong.filter(([, i]) => d.pick[i] === d.heard[i]).length
  const num = (x, u) => (u ? `${x} ${u}` : `第 ${x} 名`)
  host.innerHTML = `<h2>${g ? (all === 10 ? "十组全对" : `十组对了 ${all} 组`) : "听得多的，不一定真的多"}</h2><div class="wide" id="c"></div>${g ? "" : '<p class="mark low">这是示意，不是真人的</p>'}<p class="lead">实心是对，空心是错。${!g ? "听得多和真的多撞在一起时容易对，错开时容易错。" : !wrong.length ? "名气没有拉走你。" : famed === 0 ? `错的 ${wrong.length} 组里，没有一组是跟着名气走的。` : famed === wrong.length ? `错的 ${wrong.length} 组，全挑了你更常听到的那个。` : `错的 ${wrong.length} 组里，${famed} 组挑了你更常听到的那个。`}</p>${fold("十组的真数字", `<ul class="sums">${PAIR.map((p, i) => { const m = more(p); return `<li><b>${p[m][0]}</b><span>${num(p[m][1], p[2])}</span><i>${p[1 - m][0]} ${num(p[1 - m][1], p[2])}</i><em>${g ? (d.pick[i] === m ? "你挑对了" : "你挑了另一个") : ""}</em></li>` }).join("")}</ul>`)}<div class="row mid"><button type="button" class="plain" id="redo">${g ? "再挑一遍" : "先去挑一挑"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => pairs(w, d))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "common"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：新闻里见得多。第二种解释：身边人里见得多。最后拿两种数一起去猜人的回答">
  ${part("me0", (p) => man(p, 240, 262, 96, "bold"))}
  ${part("news", (p) => [[70, 60], [96, 110], [58, 160]].forEach(([x, y], i) => { p.wash(block(x - 34, y - 20, 96, 40), "b"); p.ink(rect(x - 34, y - 20, 96, 40) + line(x - 24, y - 8, x + 50, y - 8), "b bold"); p.ink(line(x - 24, y + 6, x + 30, y + 6), "b") }))}
  ${part("ar1", (p) => p.ink(arrow([168, 128], [212, 176]), "b fat"))}<text class="m b" id="n1" x="110" y="222">新闻里见得多</text>
  ${part("folk", (p) => [[340, 118], [382, 100], [424, 118], [352, 184], [400, 190], [438, 182]].forEach(([x, y], i) => man(p, x, y, 56, i === 1 ? "a bold" : "a")))}
  ${part("ar2", (p) => p.ink(arrow([318, 146], [270, 178]), "a fat"))}<text class="m a" id="n2" x="392" y="222">身边人里见得多</text>
  ${part("bars", (p) => { p.ink(line(90, 226, 400, 226), "bold"); p.wash(block(130, 208, 70, 18), "b"); p.ink(rect(130, 208, 70, 18), "b bold"); p.wash(block(290, 86, 70, 140), "a"); p.ink(rect(290, 86, 70, 140), "a bold") })}
  <text class="m b" id="m1" x="165" y="256">跟着新闻走</text><text class="m a" id="m2" x="325" y="256">跟着身边人走</text><text class="m" id="m3" x="240" y="42">三次调查合在一起，人的回答像谁</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 15.6, 16.2), N = fade(t, 2.6), F = fade(t, 9), C = fade(t, 16.8, 17.4)
  put(q, "me0", 0, 0, A); put(q, "news", 0, 0, A * N); put(q, "ar1", 0, 0, A * fade(t, 5)); op("n1", A * N); put(q, "folk", 0, 0, A * F); put(q, "ar2", 0, 0, A * fade(t, 11.4)); op("n2", A * F); put(q, "bars", 0, 0, C);["m1", "m2", "m3"].forEach((i) => op(i, C))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>想得起来的，就觉得多。可是从哪儿想起来的？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>找一批事：有的新闻报得多、身边很少见；有的身边常见、新闻不提。再看人的回答排得更像哪一边。</p><p>${tag("data")} 三次调查合起来：和身边见过的多少，关系很明确；和报道的多少，找不到关系。只有 1978 年那一次，两边都像有。</p>`)}`
  player($("#film", host), ctx, { dur: 26, svg: film(), tick: pose, marks: [{ t: 0, cap: "「哪个更多」没法一个个数，只能看脑子里冒出来多少。" }, { t: 2.4, cap: "第一种解释：新闻里天天见的，就觉得多。" }, { t: 8.8, cap: "第二种解释：身边的人里碰到过的，才觉得多。" }, { t: 16.4, cap: "2024 年有人把三次老调查放在一起重算。" }, { t: 21, cap: "人的回答跟着身边人走，没怎么跟着新闻走。（柱子是示意）" }] })
}

// ---------- 4 再深一层 ----------
const RARE = [["一百个里一个", 0.01, "百分之一"], ["一千个里一个", 0.001, "千分之一"], ["一万个里一个", 0.0001, "万分之一"]]
function step4(host, ctx) {
  let n = 150, r = 0, m = 50
  const circle = (w) => { const l = 44, right = w - 20, b = 184, x = (v) => l + (Math.log10(v) - 1) / 3 * (right - l), y = (v) => b - v * 160, v = know(RARE[r][1], n); return plot(w, 240, L(l, y(1), l, b) + L(l, b, right, b) + [0, 0.5, 1].map((u) => T(l - 6, y(u) + 5, u * 100 + "%", "soft", "end")).join("") + RARE.map(([, p], i) => P(Array.from({ length: 61 }, (_, j) => { const N = 10 ** (1 + j / 20); return [x(N), y(know(p, N))] }), i === r ? "a bold" : "off")).join("") + D(x(n), y(v), 8, "b") + [10, 100, 1000, 10000].map((u) => T(x(u), b + 20, u === 10000 ? "一万" : u, "soft", u === 10000 ? "end" : "middle")).join("") + T(right, b + 42, "认识多少人", "soft", "end") + T(l + 6, b + 46, `${(v * 100).toFixed(v < 0.1 ? 1 : 0)}%`, "hand b xl", "start"), `${RARE[r][0]}的事，认识 ${n} 人，至少认识一个的机会 ${(v * 100).toFixed(1)}%`) }
  const paper = (w) => { const l = 14, right = w - 70, x = (v) => l + v * 2 * (right - l), list = [["心脏病", 0.29, 0.028, "29%", "2.8%"], ["凶杀", 0.008, 0.43, "不到 1%", "43%"]]; return plot(w, 212, list.map(([s, a, c, sa, sc], i) => { const y = 24 + i * 88; return T(l, y, s, "hand", "start") + `<rect class="bar a" x="${l}" y="${y + 8}" width="${(x(a) - l).toFixed(1)}" height="18"/><rect class="bar b" x="${l}" y="${y + 32}" width="${(x(c) - l).toFixed(1)}" height="18"/>` + T(x(a) + 6, y + 23, sa, "a", "start") + T(x(c) + 6, y + 47, sc, "b", "start") }).join("") + T(l, 204, "绿：占真的几成　橙：占报道几成", "soft", "start"), "心脏病占死亡 29%，占报道 2.8%；凶杀不到 1%，占报道 43%") }
  const redo = (w) => rows(w, [{ name: "报道：更偏向吓人的事", v: 0.256, lo: 0.154, hi: 0.358, c: "b", say: "0.26" }, { name: "人的判断：没看出偏", v: 0.032, lo: -0.029, hi: 0.093, c: "a", say: "0.03" }], { min: -0.1, max: 0.5, ticks: [0, 0.2, 0.4], show: (v) => v, axis: "吓人的比不吓人的，多偏多少", label: "报道 0.256，区间 0.154 到 0.358；人的判断 0.032，区间 −0.029 到 0.093" })
  const less = (w) => { const l = 44, right = w - 20, b = 184, x = (v) => l + (v / 100) * (right - l), y = (v) => b - ((v - 0.45) / 0.3) * 160, v = luck(m, 100, 0.8, 0.6); return plot(w, 240, L(l, y(0.75), l, b) + L(l, b, right, b) + [0.5, 0.6, 0.7].map((u) => T(l - 6, y(u) + 5, Math.round(u * 100) + "%", "soft", "end")).join("") + P(Array.from({ length: 101 }, (_, i) => [x(i), y(luck(i, 100, 0.8, 0.6))]), "a bold") + D(x(m), y(v), 8, "b") + [0, 50, 100].map((u) => T(x(u), b + 20, u, "soft", u === 100 ? "end" : "middle")).join("") + T(right, b + 42, "一百个城市里，听说过几个", "soft", "end") + T(clamp(x(m), l + 50, right - 40), y(v) + 34, `对 ${(v * 100).toFixed(0)}%`, "hand b xl"), `听说过 ${m} 个，猜对 ${(v * 100).toFixed(1)}%`) }
  const figs = [circle, paper, redo, less, less]
  const steps = [
    { f: "至少认识一个 = 1 − (1 − p)<sup>N</sup>", s: `${tag("math")} 你认识的人就是一份样本。认识 150 个人：一百个里一个的事，78% 的机会认识一个；一千个里一个的，14%；一万个里一个的，1.5%。身边的样本，对常见的事很灵，对少见的事几乎看不见。这里当作认识的人是随便抽来的，真的朋友圈不是。`, side: slide("n", "认识多少人", 10, 1000, 10, 150) + seg("r", "有多少见", RARE.map((x) => x[2]), 0) },
    { f: "新闻不是照数量报的", s: `${tag("data")} 美国 2023 年，心脏病占死亡的 29%，在一家大报的死因报道里只占 2.8%；凶杀不到 1%，报道里占 43%。少见才是新闻，所以报得多，常常正说明它少。` },
    { f: "报道偏了 0.26，人的判断只偏 0.03", s: `${tag("data")} 2024 年有人重算三次调查，74、45、85 人。报道明显偏向吓人的死因。人的判断呢？1978 年那次有点偏，后来两次都没有，合起来区间盖住了零。` },
    { f: "只听说过一个，就选它：有时候真管用", s: `${tag("math")} 比两个城市谁大，听说过的往往真的大。设这样猜对八成，两个都听说过时靠知识猜对六成，两个都没听过一半一半。结果听说过六十个的人，比一百个全听说过的人还准。八成和六成是我设的，换两个数山就会变样。`, side: slide("m", "听说过几个", 0, 100, 5, 50) },
    { f: "现在还不清楚的", s: `${tag("open")} 人到底什么时候靠「想得起来」，什么时候靠别的？22 个学生比城市大小，九成的题选了听说过的那个，可是他们可能同时用了别的线索。三次死因调查也都只有几十个人，换一类事、换一个地方会怎样，还没人说得准。` },
  ]
  host.innerHTML = `<h2>你认识的人，就是你手里的样本</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "n", (v) => { n = v; redraw() }); drag(host, "m", (v) => { m = v; redraw() })
  $$('[data-seg="r"]', host).forEach((x) => (x.onclick = () => { r = +x.dataset.i; $$('[data-seg="r"]', host).forEach((y) => y.setAttribute("aria-pressed", y === x)); redraw() }))
  exercise($("#ex", host), { q: "五十个里有一个的事，你认识 50 个人。至少认识一个的机会，是百分之几？（0.98 的 50 次方约 0.364）", unit: "%", ok: (v) => Math.abs(v - 63.6) < 0.8 || Math.abs(v - 0.636) < 0.008, right: "1 − 0.364 = 0.636，约 64%。平均认识一个，可是仍有三分之一多的人一个也不认识。", wrong: "先算一个也不认识的机会，再拿 1 去减。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>「新闻让人高估吓人的事」，要改写</h2><div class="verdict">${stamp("redo")}<div><p><b>「吓人的死因，人都会高估，因为新闻报得多」</b></p><p>${tag("data")} 好多教材都这样写，来自 1978 年的一次调查。2024 年重查：后来两次没重做出来，人的判断和报道多少也对不上。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「身边见得多，就觉得多」</b></p><p>${tag("data")} 三次调查里都看得到，合起来证据很强。但只问过死因这一类事。</p></div></div><p class="lead">新闻确实偏了，这一半没错。改写的是后一半：人没有我们以为的那么容易被它带走。</p>${src(["Pachur 等 2024 重查三次调查：1978 年 74 人，2005 年德国 45 人，2012 年瑞士 85 人，读了正文。", "美国 2023 年的死因和报道：Our World in Data 的整理。", "Goldstein 和 Gigerenzer 的城市题，22 个学生，读了正文的一部分。听说过几个最准，是照他们的式子、用我设的两个数算的。", ...["医生和护士：国家卫生健康委 2024 年公报。小学、幼儿园、本科、高职：教育部 2024 年公报。公交车、出租车、火车、飞机：交通运输部 2024 年公报。", "博物馆 7046 个：国家文物局。公共图书馆 3248 个：国家统计局 2024 年公报。各省人口：2020 年人口普查。姓氏名次：公安部 2020 年姓名报告。"], `每组的口径：${PAIR.map((p) => p[3]).filter((x) => /按|不算|只算/.test(x)).join("；")}。`])}`
}

export default {
  id: "common",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "觉得「最近好多」，先问是真的多，还是我看见的多", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 110, 204, 116, "a bold"); p.ink(oval(300, 96, 74), "bold"); p.ink(line(350, 152, 396, 200), "fat"); [[270, 70], [312, 62], [336, 98], [282, 110], [310, 134], [258, 100]].forEach(([x, y]) => { p.wash(disc(x, y, 9), "b"); p.ink(oval(x, y, 9.5), "b bold") }); [[200, 40], [420, 60], [440, 130], [196, 150]].forEach(([x, y]) => p.ink(oval(x, y, 8), "soft")) }, text: "「最近好多人离职」「现在的人都不结婚了」，先问三句：我是从哪儿看见的？那地方专挑什么给我看？有没有人真的数过？", note: "两句话是我编的例子。", ask: "认识 150 个人。一百个里有一个的事和一万个里有一个的事，你至少认识一个的机会各是多少？", ans: "约 78% 和 1.5%。身边样本看常见的事很灵，少见的事几乎看不见。" },
}
