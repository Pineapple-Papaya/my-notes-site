// 连出六次正面
import { longest, flips, where, streak, toss, fake, all, next, shows, LATE } from "./guess.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "streak"), N = 20
const say = (s) => [...s].join(" ")
const coins = (s, mark) => `<ol class="coins" role="img" aria-label="${say(s)}">${[...s].map((c, i) => `<li class="${c === "正" ? "b" : "a"} ${mark && i >= mark[0] && i < mark[1] ? "on" : ""}">${c}</li>`).join("")}</ol>`

// ---------- 1 先做 ----------
let made = null, seed = 0
function step1(host, ctx) {
  made ??= ""; seed ||= 1 + Math.floor(Math.random() * 1e6)
  host.innerHTML = `<h2>别真抛，编 20 次抛硬币</h2><p class="lead">一次一次按，编得越像真的越好。</p><div id="mine"></div><div class="flip2" role="group" aria-label="下一次"><button type="button" class="b" data-c="正">正</button><button type="button" class="a" data-c="反">反</button></div><div class="row mid"><button type="button" class="plain" id="undo">退一步</button></div><p class="mark" id="cnt" aria-live="polite"></p>`
  const show = () => { $("#mine", host).innerHTML = coins(made.padEnd(N, "　")); $("#cnt", host).textContent = `编了 ${made.length} 次，还差 ${N - made.length} 次`; $("#undo", host).disabled = !made }
  $$("[data-c]", host).forEach((b) => (b.onclick = () => { if (made.length >= N) return; made += b.dataset.c; if (made.length === N) guess(host, ctx); else show() }))
  $("#undo", host).onclick = () => { made = made.slice(0, -1); show() }
  if (made.length === N) guess(host, ctx); else show()
}
function guess(host, ctx) {
  const real = toss(seed, N), bogus = fake(seed + 7, N), first = seed % 2, list = first ? [real, bogus] : [bogus, real]
  host.innerHTML = `<h2>这两串，哪一串是真抛的？</h2><p class="lead">一串是电脑真随机抛的，另一串是照人的习惯编的。</p><div class="which">${list.map((s, i) => `<button type="button" data-i="${i}">${coins(s)}<b>${i ? "下面" : "上面"}这串是真的</b></button>`).join("")}</div>`
  $$("[data-i]", host).forEach((b) => (b.onclick = () => { addRun(S, save, { id: "streak", at: new Date().toISOString(), mine: made, seed, got: list[+b.dataset.i] === real }); made = null; seed = 0; ctx.go(2) }))
  $("[data-i]", host).focus({ preventScroll: true })
}

// ---------- 2 你的结果 ----------
const DEMO = { mine: "正反正正反反正反正反反正反正正反正反反正", seed: 11, got: null }
function spread(w, k) { // 真抛 20 次，最长连着几次
  const l = 12, r = w - 12, b = 150, ks = [2, 3, 4, 5, 6, 7, 8], s = (r - l) / 7, p = (i) => streak(N, i) - (i === 8 ? 0 : streak(N, i + 1)), at = k == null ? -1 : clamp(k, 2, 8)
  return plot(w, 194, L(l, b, r, b) + ks.map((i, j) => { const v = p(i), hh = v * 330, x = l + s * (j + 0.5); return `<rect class="bar ${i === at ? "b" : "a"}" x="${(x - s * 0.34).toFixed(1)}" y="${(b - Math.max(1.5, hh)).toFixed(1)}" width="${(s * 0.68).toFixed(1)}" height="${Math.max(1.5, hh).toFixed(1)}"/>` + T(x, b - hh - 8, `${Math.round(v * 100)}%`, "soft") + T(x, b + 20, i === 8 ? "8 起" : i, i === at ? "hand b" : "soft") }).join("") + T(l, b + 40, "最长连着几次", "soft", "start") + (k == null ? "" : T(r, b + 40, "橙色是你编的那串", "b", "end")), `真抛 20 次，最长连着 4 次以上的机会 77%${k == null ? "" : `，你编的最长 ${k} 次`}`)
}
function step2(host, ctx) {
  const g = runs().at(-1), d = g ?? DEMO, real = toss(d.seed, N), a = longest(d.mine), b = longest(real), c = flips(d.mine)
  host.innerHTML = `<h2>${g ? `你编的最长连着 ${a} 次，真抛的 ${b} 次` : "人编的，总是换得太勤"}</h2><div class="two2"><div><p class="ask0">${g ? "你编的" : "人编的（示意）"}</p>${coins(d.mine, where(d.mine))}</div><div><p class="ask0">电脑真抛的</p>${coins(real, where(real))}</div></div><p class="lead">${g ? (d.got ? "你认出了真的那串。" : "你把编的那串当成了真的。") : ""}${g ? `你编的换了 ${c} 次面，真抛平均换 9.5 次。${c >= 12 ? "换得比真的勤。" : c <= 7 ? "比真的还肯连着。" : "和真的差不多。"}` : ""}</p><div class="wide" id="b"></div><p class="lead">${tag("math")} 真抛 20 次，连出四次以上一样的机会有 77%，连出五次以上也有 46%。${g ? (a <= 2 ? "你的最长只有 " + a + " 次，真硬币很少这么规矩。" : a === 3 ? "你的最长是 3 次，真抛的四回里大约只有一回这么短。" : "你敢连着写 " + a + " 次，比多数人编的都像。") : ""}</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再编一串" : "先去编一串"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#b", host), ctx, (w) => spread(w, g ? a : null))
  $("#redo", host).onclick = () => { made = null; seed = 0; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "streak"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const money = (p, x, y, c, r = 22) => { p.wash(disc(x, y, r), c); p.ink(oval(x, y, r + 1), c + " bold") }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="硬币不记得刚才。第一种解释：觉得短短一段也该一半一半。第二种：平时真的更少碰见四连正">
  ${part("row1", (p) => [0, 1, 2, 3, 4].forEach((i) => money(p, 52 + i * 62, 90, "b")))}${[0, 1, 2, 3, 4].map((i) => `<text class="t b k1" x="${52 + i * 62}" y="98">正</text>`).join("")}
  ${part("nx", (p) => p.ink(oval(372, 90, 23), "bold dash"))}<text class="t" id="n0" x="372" y="98">？</text>
  ${part("say", (p) => { man(p, 90, 276, 104, "a bold"); p.ink(curve([140, 158], [170, 140], [330, 142], [346, 172], [320, 204], [180, 206], [134, 200]) + line(140, 158, 134, 200), "a bold") })}<text class="m a" id="s1" x="244" y="180">该轮到反面了</text>
  <text class="m b" id="s2" x="372" y="50">还是一半</text>
  ${part("big", (p) => { p.wash(block(40, 60, 400, 56), "a"); p.ink(rect(40, 60, 400, 56), "a bold"); p.ink(rect(176, 160, 82, 56), "b bold"); p.ink(line(176, 116, 176, 160) + line(258, 116, 258, 160), "b dash") })}<text class="m a" id="g1" x="240" y="95">抛一千次：差不多一半一半</text><text class="m b" id="g2" x="217" y="195">六次</text><text class="m b" id="g3" x="240" y="252">以为小小一截也该一半一半</text>
  ${part("f1", (p) => { [[0, "b"], [1, "b"], [2, "b"], [3, "b"]].forEach(([i, c]) => money(p, 60 + i * 50, 92, c, 18)); [[0, "b"], [1, "b"], [2, "b"], [3, "a"]].forEach(([i, c]) => money(p, 60 + i * 50, 192, c, 18)) })}
  ${part("f2", (p) => { p.wash(block(276, 76, 80, 32), "b"); p.ink(rect(276, 76, 80, 32), "b bold"); p.wash(block(276, 176, 126, 32), "a"); p.ink(rect(276, 176, 126, 32), "a bold") })}
  <text class="m" id="h1" x="136" y="139">四个正</text><text class="m" id="h2" x="136" y="239">三个正，一个反</text><text class="m b" id="h3" x="384" y="100">48%</text><text class="m a" id="h4" x="432" y="200">75%</text><text class="m" id="h5" x="240" y="286">抛 20 次，碰得到这一段的机会</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 8.6, 9.2), B = fade(t, 9.6, 10.2, 16.6), C = fade(t, 17.4, 18)
  put(q, "row1", 0, 0, A); q("#row1").parentNode.querySelectorAll(".k1").forEach((e) => e.setAttribute("opacity", A.toFixed(3))); put(q, "nx", 0, 0, A); op("n0", A * (1 - fade(t, 6, 6.4))); put(q, "say", 0, 0, A * fade(t, 2.4)); op("s1", A * fade(t, 2.4)); op("s2", A * fade(t, 6))
  put(q, "big", 0, 0, B); op("g1", B); op("g2", B); op("g3", B * fade(t, 12.6)); put(q, "f1", 0, 0, C); put(q, "f2", 0, 0, C * fade(t, 21));["h1", "h2", "h5"].forEach((i) => op(i, C)); op("h3", C * fade(t, 21)); op("h4", C * fade(t, 21))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>硬币不记得刚才，人记得</h2><div id="film"></div>${fold("同样是四次，为什么碰到的机会不一样", `<p>单看四次，「正正正正」和「正正正反」一样难，都是十六分之一。</p><p>可是在一长串里找，「正正正正」喜欢挤在一起：来了一段，常常紧跟着又是一段。总次数一样，挤成堆，就有更多串里一段也没有。</p><p>${tag("math")} 抛 20 次，至少碰到一次的机会：四个正 48%，三正一反 75%。所以觉得「四连正少见」，也不全是错觉。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "连着五次正面了，下一次呢？" }, { t: 2.2, cap: "好多人心里会冒出一句：该轮到反面了。" }, { t: 5.8, cap: "硬币不记得刚才，下一次还是一半一半。" }, { t: 9.4, cap: "第一种解释：抛一千次差不多一半一半，就以为六次也该这样。" }, { t: 17.2, cap: "第二种解释：平时看到的都是短短一串，里面真的更少碰见四个正。" }, { t: 21, cap: "单看四次一样难，放进 20 次里找，碰到的机会差很多。" }] })
}

// ---------- 4 再深一层 ----------
const EIGHT = all(3)
function step4(host, ctx) {
  let n = 100, k = 6, after = 3
  const long = (w) => { const l = 44, r = w - 20, b = 184, ks = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], s = (r - l) / ks.length, y = (v) => b - v * 160; return plot(w, 240, L(l, y(1), l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, v * 100 + "%", "soft", "end")).join("") + ks.map((q, i) => { const v = streak(n, q); return `<rect class="bar ${q === k ? "b" : "a"}" x="${(l + s * i + 2).toFixed(1)}" y="${y(v).toFixed(1)}" width="${(s - 4).toFixed(1)}" height="${Math.max(1.5, b - y(v)).toFixed(1)}"/>` + T(l + s * (i + 0.5), b + 20, q, q === k ? "hand b" : "soft") }).join("") + T((l + r) / 2, 230, `连着 ${k} 次以上：${(streak(n, k) * 100).toFixed(streak(n, k) < 0.1 ? 1 : 0)}%`, "hand b xl"), `抛 ${n} 次，连着 ${k} 次以上的机会 ${(streak(n, k) * 100).toFixed(1)}%`) }
  const list = (w, i) => { const gap = 25, l = 22, x2 = Math.max(150, w * 0.42), x3 = w - 16; let sum = 0, m = 0, A = 0, B = 0; const body = EIGHT.map((s, j) => { const [a, b] = next(s), y = 44 + j * gap; if (b) { sum += a / b; m++; A += a; B += b } return [...s].map((c, q) => D(l + q * 30, y - 5, 10, c === "正" ? "b" : "a")).join("") + T(x2, y, b ? `${a} / ${b}` : "没有机会", b ? "hand" : "soft") + T(x3, y, b ? (a / b === 0.5 ? "½" : a / b) : "", "hand b", "end") }).join(""); return plot(w, 272, T(l - 8, 18, "橙是正", "b", "start") + T(x2, 18, "正后又正", "soft") + T(x3, 18, "占几成", "soft", "end") + body + L(14, 234, w - 14, 234, "soft") + T(w / 2, 262, i === 1 ? "六串各算一票：平均 5/12" : `逐次数：${A}/${B}，还是一半`, "hand xl " + (i === 1 ? "b" : "a")), "八种结果，按串平均 5/12，一次一次数是 4/8") }
  const late = (w) => { const l = 44, r = w - 20, b = 184, x = (v) => l + ((v - 0.6) / 3.8) * (r - l), y = (v) => b - ((v - 0.36) / 0.18) * 160; return plot(w, 240, L(l, y(0.53), l, b) + L(l, b, r, b) + [0.4, 0.45, 0.5].map((v) => T(l - 6, y(v) + 5, Math.round(v * 100) + "%", "soft", "end")).join("") + L(l, y(0.5), r, y(0.5), "soft dash") + P(LATE.map((v, i) => [x(i + 1), y(v)]), "a bold") + LATE.map((v, i) => D(x(i + 1), y(v), i + 1 === after ? 8 : 5, i + 1 === after ? "b" : "a") + T(x(i + 1), b + 20, i + 1, "soft")).join("") + T(r, b + 42, "连着几次正面以后", "soft", "end") + T(clamp(x(after) - 14, l + 60, r), y(LATE[after - 1]) + 32, `${(LATE[after - 1] * 100).toFixed(1)}%`, "hand b xl", after === 4 ? "end" : "middle"), `抛 100 次，连着 ${after} 次正面以后，平均 ${(LATE[after - 1] * 100).toFixed(1)}%`) }
  const hand = (w) => rows(w, [{ name: "原来算的：没差别", v: 0.035, c: "a", say: "约 +3 到 +4" }, { name: "补上偏差以后", v: 0.13, lo: 0.038, hi: 0.222, c: "b", say: "+13" }], { min: -0.05, max: 0.3, ticks: [0, 0.1, 0.2], show: (v) => Math.round(v * 100), axis: "连进三个比连丢三个，高几个百分点", label: "原来约高 3 到 4 个百分点，补上偏差以后高 13 个百分点" })
  const figs = [long, list, list, late, hand]
  const steps = [
    { f: "抛得够多，长串一定会来", s: `${tag("math")} 抛 100 次，连出六次以上一样的机会是 81%。把次数拖大，再长的串也会冒出来。所以「连着六次」本身，说明不了硬币有鬼。`, side: slide("n", "抛几次", 10, 300, 10, 100) + slide("k", "连着几次以上", 2, 12, 1, 6) },
    { f: "每一串算一票：平均只有 5/12", s: `${tag("math")} 抛三次，把八种结果全写出来，数「正面以后又是正面」占几成。有两串没有机会数，剩下六串：1、½、0、0、1、0。平均是 5/12，不到一半。` },
    { f: "一次一次数：4/8，还是一半", s: `${tag("math")} 硬币没变，变的是算法。「正正正」有两次机会，「反正正」只有一次，却各算一票。正面挤在一起的串机会更多，票数没跟着多，就被压低了。` },
    { f: "拿 50% 当尺子，就量错了", s: `${tag("math")} 每个人投 100 次，只看「连着三次以后」，真的毫无手感的人，平均也只有 46%。所以量出 50%，其实已经比碰运气高了。`, side: slide("af", "连着几次以后", 1, 4, 1, 3) },
    { f: "投篮手感：三十年后被翻了一次", s: `${tag("data")} 1985 年那项有名的研究，26 个球员在练习场投篮，结论是「手感是错觉」。2018 年两个经济学家补上上面这个偏差：连进三个比连丢三个，下一球高 13 个百分点（误差 4.7）。${tag("open")} NBA 十二个赛季的比赛里，投篮看不出，罚球有一点点。比赛里防守会跟着变，更难量。` },
  ]
  host.innerHTML = `<h2>一个藏了三十年的小偏差</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w, i) })
  drag(host, "n", (v) => { n = v; redraw() }); drag(host, "k", (v) => { k = v; redraw() }); drag(host, "af", (v) => { after = v; redraw() })
  exercise($("#ex", host), { q: "抛两次，把四种结果写出来。「正面以后又是正面」，每一串算一票，平均是多少？", ok: (v) => Math.abs(v - 0.5) < 0.005 || Math.abs(v - 50) < 0.01, right: "只有「正正」和「正反」有机会，1 和 0，平均 0.5。两次时每串最多一次机会，偏差还没出来；从三次开始才有。", wrong: "第一次得是正面才有机会，只剩两串：正正、正反。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>「该轮到了」站得住；手感要看场合</h2><div class="verdict">${stamp("ok")}<div><p><b>「人会觉得一长串不像碰巧」</b></p><p>${tag("data")} 5942 人的重做：听说有人掷骰子掷出三个六，就猜他已经掷了很久；听说是两个六一个三，就猜得短些。差别 0.61 个标准差，和原来差不多。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「投篮手感是错觉」</b></p><p>${tag("data")} 练习场的老数据，补上偏差以后像是有。正式比赛的投篮，没看出来。</p></div></div><p class="lead">硬币没有手感，人可能有。两件事别混在一起：「该轮到反面了」一直是错的；「他今天手热」有时候可能是对的。</p>${src(["Klein 等 2014，「该轮到了」一项，5942 人，读了正文。", "Miller 和 Sanjurjo 2018，读的是稿子，读了大部分。26 个球员里有 25 个能算。误差那条线是我按 4.7 画的。", "NBA 十二个赛季：Lantis 和 Nesson，只读了摘要。", "连着几次、5/12、46% 都是我算的，46% 是模拟十二万次来的。", "你看到的「编的」那串，是程序照「换面 63%、最多连三次」写的，不是真人编的。"])}`
}

export default {
  id: "streak",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "「连着三次了」，先问随便抛会不会也这样", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 96, 204, 116, "a bold"); p.ink(rect(176, 40, 250, 130), "bold"); [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((i) => { const c = [0, 1, 0, 0, 0, 0, 1, 1, 0, 1][i] ? "a" : "b", x = 206 + (i % 5) * 48, y = 78 + Math.floor(i / 5) * 54; p.wash(disc(x, y, 17), c); p.ink(oval(x, y, 18), c + (i > 1 && i < 6 ? " bold" : "")) }); p.ink(line(176, 120, 124, 142), "soft") }, text: "连着三次迟到、连着三天下雨、连着三把都输，先想一想：把它当成抛硬币，抛这么多次，连三次稀不稀奇？不稀奇，就先别找原因。", note: "真有原因的事当然也有。这一问只是帮你别太早下结论。", ask: "抛三次，把八种结果列全，「正面以后又是正面」按串平均是 5/12。为什么不是一半？", ans: "正面挤在一起的串，机会更多，却也只算一票，所以被压低了。一次一次数，还是 4/8。" },
}
