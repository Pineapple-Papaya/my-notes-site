// 什么时候该停
import { win, best, near, line as cut, races, deal } from "./later.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "stop"), N = 20, pc = (v) => `${Math.round(v * 100)}%`, big = (v) => v.toLocaleString("en")

// ---------- 1 先做 ----------
let play = null
const fresh = () => deal(1 + Math.floor(Math.random() * 1e9), N)
function cards(v, i, over) { // 翻开的写数，没翻的空着
  const top = Math.max(...v), seen = Math.max(...v.slice(0, i + 1))
  return `<ol class="deckrow">${v.map((x, k) => { const open = k <= i || over; return `<li class="${k === i ? "me9" : ""} ${open ? "up" : ""} ${over && x === top ? "top" : !over && open && x === seen ? "high" : ""}">${open ? big(x) : ""}</li>` }).join("")}</ol>`
}
function step1(host, ctx) {
  play ??= { games: [], v: fresh(), i: 0, over: false }
  const { v, i, over, games } = play, won = v[i] === Math.max(...v), high = v[i] === Math.max(...v.slice(0, i + 1)), k = games.length
  const rank = v.filter((x) => x > v[i]).length + 1, at = v.indexOf(Math.max(...v)) + 1
  host.innerHTML = `<h2 tabindex="-1">${over ? (won ? "停对了，这就是最大的" : `你停在第 ${rank} 大的，最大的在第 ${at} 张`) : "二十个数，停在最大的那个"}</h2>${cards(v, i, over)}<div class="row mid">${over ? `<button type="button" class="main" id="again">${k < 10 ? "再来一局" : "十局玩完了"}</button><button type="button" id="ok" ${k < 3 ? "disabled" : ""}>看结果</button>` : `<button type="button" class="main" id="take">就停在 ${big(v[i])}</button><button type="button" id="next" ${i === N - 1 ? "disabled" : ""}>翻下一张</button>`}</div><p class="mark" aria-live="polite">${over ? `玩了 ${k} 局，停对 ${games.filter((g) => g[1] === 1).length} 局` : `第 ${k + 1} 局，第 ${i + 1} 张，${high ? "到现在最大的" : "不是最大的"}`}</p><p class="note">翻过去的不能回头。每局的数大小差很多，只看一张不知道多大算大。至少玩三局，最多十局。</p>`
  const again = (id) => { step1(host, ctx); ($(id, host) && !$(id, host).disabled ? $(id, host) : $("h2", host)).focus({ preventScroll: true }) }
  if (over) {
    $("#again", host).disabled = k >= 10; $("#again", host).onclick = () => { play = { games, v: fresh(), i: 0, over: false }; again("#next") }
    $("#ok", host).onclick = () => { addRun(S, save, { id: "stop", at: new Date().toISOString(), g: games }); play = null; ctx.go(2) }
  } else {
    $("#take", host).onclick = () => { games.push([i + 1, rank]); play.over = true; again("#again") }
    $("#next", host).onclick = () => { play.i++; again("#next") }
  }
}

// ---------- 2 你的结果 ----------
function dots(w, g) { // 每局停在第几张
  const l = 16, r = w - 16, x = (v) => l + ((v - 1) / (N - 1)) * (r - l), seen = {}, H = 176
  return plot(w, H, `<rect class="bar aw" x="${(x(7.5)).toFixed(1)}" y="16" width="${(r - x(7.5)).toFixed(1)}" height="104"/>` + T(x(7.5) + 8, 34, "第 8 张起才出手", "hand a", "start") + L(l, 120, r, 120) + g.map(([p, k]) => { seen[p] = (seen[p] ?? 0) + 1; return D(x(p), 120 - seen[p] * 17, 7.5, k === 1 ? "b" : "") }).join("") + [1, 5, 10, 15, 20].map((v) => T(x(v), 142, v, "soft")).join("") + T(l, 168, "橙：停对的　别的：没停对", "soft", "start") + T(r, 168, "停在第几张", "soft", "end"), g.map(([p, k]) => `停在第 ${p} 张，第 ${k} 大`).join("；"))
}
function step2(host, ctx) {
  const got = runs().at(-1)?.g, g = got ?? [[4, 3], [6, 2], [9, 1], [12, 1], [5, 4], [20, 7]], won = g.filter((q) => q[1] === 1).length, avg = g.reduce((s, q) => s + q[0], 0) / g.length
  host.innerHTML = `<h2>${got ? `${g.length} 局里停对 ${won} 局，平均停在第 ${Math.round(avg)} 张` : "先看几张，再决定什么算大"}</h2><div class="wide" id="c"></div>${got ? "" : '<p class="mark low">这几局是示意，不是真人的</p>'}<p class="lead">一个办法：前七张只看不选，再遇到比它们都大的就停。照这样玩，二十张里停对的机会是 38%；闭着眼挑一张只有 5%。${got ? "才玩这几局，停对几局多半是运气，看停在哪儿更有用。" : ""}</p><p class="lead">${tag("data")} 早先有人做过四十张的，每人玩一百局，平均停对 30%，照办法能有 37%。少掉的那些，一部分是因为停得太早。前五十局 26%，后五十局 35%，越玩看得越久。</p><div class="row mid"><button type="button" class="plain" id="redo">${got ? "再玩几局" : "先去玩几局"}</button>${got ? '<button type="button" class="plain" id="wipe">清掉我的记录</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => dots(w, g))
  $("#redo", host).onclick = () => { play = null; ctx.go(1) }
  if (got) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "stop"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：每多看一张都要花力气。第二种：眼前这个大，怕后面再没有。最后让翻牌不费事">
  ${part("mn", (p) => { man(p, 66, 244, 108, "a bold"); p.ink(line(30, 246, 450, 246), "soft") })}
  ${part("cd", (p) => { for (let i = 0; i < 6; i++) { const x = 130 + i * 54, on = i < 3; on && p.wash(block(x, 150, 42, 60), i === 2 ? "b" : "s"); p.ink(rect(x, 150, 42, 60), i === 2 ? "b bold" : on ? "bold" : "soft dash") } })}<text class="m" id="n1" x="151" y="188">31</text><text class="m" id="n2" x="205" y="188">18</text><text class="m b" id="n3" x="259" y="188">54</text>
  ${part("sw", (p) => p.ink(curve([92, 128], [104, 114], [100, 134]) + curve([106, 146], [118, 132], [114, 152]) + curve([30, 132], [22, 118], [34, 116]), "a bold"))}<text class="m a" id="a1" x="270" y="76">每多看一张，都要花一点力气</text>
  ${part("ar", (p) => p.ink(curve([300, 128], [350, 104], [420, 118]) + poly([410, 108], [422, 119], [408, 126]), "b bold"))}<text class="m b" id="b1" x="270" y="76">这个够大了，后面未必还有</text><text class="m" id="b2" x="290" y="280">还没翻的，看着比真的少</text>
  <text class="m" id="c1" x="270" y="76">让机器自动翻，不用动手</text><text class="m" id="c2" x="290" y="280">还是停得早，就不是嫌累</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = fade(t, 2, 2.6, 9.4), B = fade(t, 10.6, 11.2, 18), C = fade(t, 19, 19.6)
  put(q, "mn", 0, 0, 1); put(q, "cd", 0, 0, 1);["n1", "n2", "n3"].forEach((i) => op(i, 1)); put(q, "sw", 0, 0, A); op("a1", A); put(q, "ar", 0, 0, B); op("b1", B); op("b2", B * fade(t, 13.4)); op("c1", C); op("c2", C * fade(t, 22))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>停得早，是嫌累，还是怕后面没有了？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>让翻牌一点也不费事，或者每翻一张都多收一点。要是因为嫌累，不费事时就该看得久，多收时就停得更早。</p><p>${tag("data")} 2001 年有人让 97 个学生这样找房子。不收钱时看得太少，收钱以后反而看得太多。只有「嫌累」说不通，因为它只会让人停得更早。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "翻到第三张，54，是到现在最大的。停不停？" }, { t: 2, cap: "第一种解释：看一张费一次力气，早点停省事。" }, { t: 10.2, cap: "第二种解释：眼前的看得见，后面的想不出有多大。" }, { t: 18.6, cap: "想分开它们，就让翻牌一点也不费事。" }, { t: 22.6, cap: "还是停得早，那就不是嫌累。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let r = 7, n = 100, r3 = 5
  const hill = (w, m, at, f, words, lab) => { const l = 44, e = w - 16, b = 160, top = 0.75, x = (v) => l + (v / (m - 1)) * (e - l), y = (v) => b - (v / top) * 146, pts = Array.from({ length: m }, (_, i) => [x(i), y(f(i))]); return plot(w, 232, L(l, y(top), l, b) + L(l, b, e, b) + [0, 0.25, 0.5, 0.75].map((v) => T(l - 6, y(v) + 5, pc(v), "soft", "end")).join("") + P(pts, "a bold") + (m <= 30 ? pts.map(([u, v]) => D(u, v, 3.4, "a")).join("") : "") + L(x(at), y(f(at)), x(at), b, "b") + D(x(at), y(f(at)), 8, "b") + T(l, b + 22, "0", "soft") + T(e, b + 22, m - 1, "soft", "end") + T((l + e) / 2, b + 22, "先看几张不选", "soft") + T(w / 2, 222, words, "hand b xl"), lab) }
  const seven = (w) => hill(w, 20, r, (i) => win(20, i), `先看 ${r} 张，停对 ${pc(win(20, r))}`, `二十张，先看 ${r} 张，停对 ${pc(win(20, r))}`)
  const many = (w) => { const b = best(n); return hill(w, n, b, (i) => win(n, i), `先看 ${b} 张，停对 ${pc(win(n, b))}`, `${n} 张，最好先看 ${b} 张，停对 ${pc(win(n, b))}`) }
  const third = (w) => { const l = 44, e = w - 16; return hill(w, 20, r3, (i) => near(20, i), `先看 ${r3} 张，进前三 ${pc(near(20, r3))}`, `先看 ${r3} 张，挑中前三 ${pc(near(20, r3))}`) }
  const know = (w) => { const l = 44, e = w - 16, b = 160, x = (i) => l + ((i - 1) / 19) * (e - l), y = (v) => b - v * 146, c = Array.from({ length: 20 }, (_, i) => cut(19 - i)); return plot(w, 232, L(l, y(1), l, b) + L(l, b, e, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, pc(v), "soft", "end")).join("") + P(c.map((v, i) => [x(i + 1), y(v)]), "b bold") + c.map((v, i) => D(x(i + 1), y(v), 3.6, "b")).join("") + [1, 10, 20].map((v) => T(x(v), b + 22, v, "soft", v === 20 ? "end" : "middle")).join("") + T(x(6), b + 22, "第几张", "soft") + T(w / 2, 222, "知道多大算大，停对 60%", "hand xl"), "知道数从哪儿来：第一张要比 97% 的数大才停，最后一张什么都行，停对约 60%") }
  const people = (w) => rows(w, [{ name: "七张，只靠比大小", v: 0.414, c: "a" }, { name: "七张，知道多大算大", v: 0.622, c: "b" }, { name: "十五张，只靠比大小", v: 0.389, c: "a" }, { name: "十五张，知道多大算大", v: 0.599, c: "b" }], { min: 0, max: 0.8, ticks: [0, 0.2, 0.4, 0.6, 0.8], axis: "照最好的办法，停对的机会", label: "七张 41% 和 62%，十五张 39% 和 60%" })
  const figs = [seven, many, third, know, people]
  const steps = [
    { f: `停对 = ${frac("r", "n")} × (${frac("1", "r")} + … + ${frac("1", "n − 1")})`, s: `${tag("math")} 先看 r 张不选。最大的那张要是在第 k 张，你能等到它，得要前面 k − 1 张里最大的，正好落在头 r 张，机会是 r ÷ (k − 1)。把每个 k 加起来，就是这座小山。看少了没有尺子，看多了好的已经翻过去。`, side: slide("r", "先看几张不选", 1, 19, 1, 7, "7 张") },
    { f: `张数很多时，先看 1/e，约 37%`, s: `${tag("math")} 设先看的占 x 成，加起来的那串变成 −x ln x。求导等于零，x = 1/e ≈ 0.368，停对的机会也是 0.368。从二十张到二百张，这个机会几乎不掉。`, side: slide("n", "一共几张", 10, 200, 5, 100, "100 张") },
    { f: "不是非要第一名，就早一点出手", s: `${tag("math")} 换个目标：进前三就算好。小山的顶往左挪到 5 张，机会升到 65%。平常挑东西多半是这种，所以不用看满三分之一。`, side: slide("r3", "先看几张不选", 1, 19, 1, 5, "5 张") },
    { f: "知道「多大算大」，一条往下走的线", s: `${tag("math")} 要是玩过几局，知道数大概从哪儿来，就不用先牺牲几张。第一张要比 97% 的数都大才停，越往后门槛越低，最后一张什么都行。停对的机会从 38% 升到 60%。` },
    { f: "人学得有多快，还要看给不给看数", s: `${tag("data")} 有人放到网上，6537 人玩了四万八千多局。看得见真的数时，约第二局就追上只比大小的办法，后来离最好的只差五到十个百分点。${tag("open")} 早先只告诉名次的实验里，学得慢，有的没看到长进。差别到底在数字，还是在玩的局数，还没有放在一起比清楚。` },
  ]
  host.innerHTML = `<h2>先看掉三分之一多，再出手</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), dd = (v) => `${v} 张`
  drag(host, "r", (v) => { r = v; redraw() }, dd); drag(host, "n", (v) => { n = v; redraw() }, dd); drag(host, "r3", (v) => { r3 = v; redraw() }, dd)
  exercise($("#ex", host), { q: "一共五张，先看两张不选。停对的机会是百分之几？", unit: "%", ok: (v) => Math.abs(v - 43.3) < 0.5 || Math.abs(v - 0.433) < 0.005, right: "2/5 × (1/2 + 1/3 + 1/4) = 43.3%。", wrong: "r 是 2，n 是 5，括号里从 1/2 加到 1/4。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>数学站得住，搬到生活里要小心</h2><div class="verdict">${stamp("ok")}<div><p><b>「先看三分之一多，再遇到更好的就停」</b></p><p>${tag("math")} 看过不能回头、只要第一名、又不知道多大算大，这三条都成立时，没有更好的办法。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「找工作、找对象，看满 37% 再定」</b></p><p>${tag("math")} 那里能回头，能商量，对方也在挑你，第三名也很好。三条都不成立，37% 就没有了根据。留下来的只有一句：先看几个，心里才有尺子。</p></div></div>${src(["Goldstein、McAfee、Suri 和 Wright，6537 人，读的是稿子。", "Seale 和 Rapoport 1997，四十张那个实验，数字来自 Sang 等 2020 的转述。", "Zwick 等，97 个学生，读的是 2001 年的稿子。", "小山、前三名、往下走的线，是我照式子算的，也用程序各玩了十二万局对过。"])}`
}

export default {
  id: "stop",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "先看几个，心里有了尺子再出手", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 76, 204, 112, "a bold"); [[130, 52], [168, 80], [206, 38], [266, 60], [304, 104], [342, 70], [380, 90], [418, 46]].forEach(([x, h], i) => { const on = i === 4; p.wash(block(x, 206 - h, 28, h), i < 3 ? "a" : on ? "b" : "s"); p.ink(rect(x, 206 - h, 28, h), i < 3 ? "a bold" : on ? "b bold" : "soft") }); p.ink(line(126, 124, 336, 124), "a bold dash"); p.text(182, 112, "尺子", "m a"); p.text(318, 90, "停", "m b") }, text: "租房、买二手车、挑课，头几个别急着定，只拿来量尺寸。后面遇到比它们都好的，就可以出手，不用一直看下去。", note: "例子是我举的。能回头的事，先记下来再比，更稳当。", ask: "二十张里为什么要先看掉几张？看一张和看十九张，各输在哪儿？", ans: "看少了不知道多大算大，容易停在还过得去的那张。看多了，最大的多半已经翻过去了。中间有个顶，在七张左右，停对约 38%。" },
}
