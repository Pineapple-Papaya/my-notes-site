// 是性格，还是场合
import { SWING, ONCE, order, upset, climb, moments, alphaK, sameSide, SCENES, ACTORS, mean } from "./use.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "scene")
let now = null
// 八个场合，坐标 200 × 120
const ART = [
  (p) => { p.wash(block(30, 62, 140, 34), "a"); p.ink(rect(30, 62, 140, 34) + line(30, 40, 30, 108) + line(170, 54, 170, 108) + oval(54, 54, 12) + line(66, 62, 160, 56), "bold"); p.ink(oval(150, 22, 11) + line(150, 4, 150, 8) + line(168, 22, 172, 22) + line(130, 22, 134, 22), "b") },
  (p) => { p.wash(block(52, 6, 96, 42), "a"); p.ink(rect(52, 6, 96, 42) + line(64, 20, 118, 20) + line(64, 32, 104, 32), "a bold"); [44, 82, 120, 158].forEach((x) => man(p, x, 114, 48, "bold")) },
  (p) => { man(p, 54, 112, 70, "a bold"); man(p, 146, 112, 70, "b bold"); p.ink(line(74, 80, 126, 80) + line(100, 80, 100, 112), "bold"); p.ink(oval(90, 73, 8, 4) + oval(112, 73, 8, 4)); p.ink(curve([76, 34], [84, 22], [96, 34]) + curve([104, 34], [114, 22], [124, 34]), "b") },
  (p) => { p.wash(disc(100, 74, 46, 16), "s"); p.ink(oval(100, 74, 47, 17), "bold"); [38, 70, 130, 162].forEach((x) => man(p, x, x < 50 || x > 150 ? 102 : 60, 48)); man(p, 100, 116, 46, "b bold") },
  (p) => { man(p, 52, 114, 74, "a bold"); p.ink(rect(60, 50, 10, 18), "b bold"); p.ink(line(150, 108, 150, 70) + line(188, 108, 188, 70) + poly([142, 72], [169, 46], [196, 72]) + line(150, 108, 188, 108), "bold"); heart(p, 169, 88, 0.6, "b"); p.ink(curve([76, 52], [104, 26], [138, 50]), "soft dash") },
  (p) => { p.wash(block(66, 64, 68, 34), "b"); p.ink(rect(66, 64, 68, 34) + curve([66, 74], [84, 84], [100, 74], [118, 84], [134, 74]), "b bold"); [82, 100, 118].forEach((x) => p.ink(line(x, 62, x, 46) + oval(x, 40, 3), "a")); man(p, 28, 112, 66, "bold"); man(p, 172, 112, 66, "bold"); p.ink(line(30, 12, 38, 22) + line(166, 12, 160, 24) + line(100, 6, 100, 16), "b") },
  (p) => { [18, 60].forEach((y) => p.ink(line(24, y, 128, y), "bold")); [30, 42, 54, 70, 86, 100, 114].forEach((x, i) => { p.wash(block(x, 28 + (i % 3) * 5, 9, 32 - (i % 3) * 5), i % 2 ? "a" : "b"); p.ink(rect(x, 28 + (i % 3) * 5, 9, 32 - (i % 3) * 5), i % 2 ? "a" : "b") }); man(p, 164, 112, 66, "a bold"); p.ink(line(60, 88, 134, 88) + line(68, 88, 68, 112) + line(126, 88, 126, 112), "bold") },
  (p) => { man(p, 46, 112, 72, "a bold"); man(p, 154, 112, 72, "b bold"); p.wash(disc(100, 34, 14), "b"); p.ink(oval(100, 34, 15) + curve([86, 34], [100, 28], [114, 34]) + line(100, 19, 100, 49), "bold"); p.ink(curve([60, 62], [74, 42], [84, 38]) + curve([140, 62], [128, 42], [116, 38]), "soft dash") },
]

// 一条起伏的线。list: [{name, v, c}]
const hills = (w, list, n = 8) => { const H = 218, l = 38, r = w - 18, b = 172, x = (i) => l + (i / 7) * (r - l), y = (v) => b - ((v - 1) / 6) * (b - 18); return plot(w, H, L(l - 12, 12, l - 12, b + 8) + L(l - 12, b + 8, r + 8, b + 8) + T(l - 18, y(7) + 5, 7, "soft", "end") + T(l - 18, y(1) + 5, 1, "soft", "end") + SCENES.map((_, i) => T(x(i), b + 28, i + 1, "soft")).join("") + list.map(({ v, c }) => (v.length > 1 ? P(v.map((q, i) => [x(i), y(q)]), c) : "") + v.map((q, i) => D(x(i), y(q), c.includes("bold") ? 6 : 3.5, c.split(" ")[0])).join("")).join(""), list.map((q) => `${q.name} ${q.v.join("、")}`).join("；")) }

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= []
  const show = (focus) => {
    const i = now.length
    host.innerHTML = `<h2>这时候的你，会多吵多闹？</h2><div class="thin" role="img" aria-label="第 ${i + 1} 个，一共 8 个"><u style="width:${i * 12.5}%"></u></div><div class="wide spot">${draw(200, 120, ART[i], { s: 5 + i * 3, label: SCENES[i][0] })}</div><p class="ask1 near1" id="line" tabindex="-1">${SCENES[i][0]}</p><div class="sevens" role="group" aria-label="多吵多闹，一到七">${[1, 2, 3, 4, 5, 6, 7].map((v) => `<button type="button" data-v="${v}">${v}</button>`).join("")}</div><p class="ends"><span>一声不出</span><span>全场最闹</span></p>`
    $$("[data-v]", host).forEach((b) => (b.onclick = () => { now.push(+b.dataset.v); if (now.length < 8) return show(true); addRun(S, save, { id: "scene", at: new Date().toISOString(), g: now }); now = null; ctx.go(2) }))
    if (focus) $("#line", host).focus({ preventScroll: true })
  }
  show()
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)?.g, m = ACTORS.map((a) => mean(a[1])), far = m[2] - m[0], span = g ? Math.max(...g) - Math.min(...g) : 0, at = (v) => SCENES[g.indexOf(v)][0]
  host.innerHTML = `<h2>${!g ? "同一个人，一天里能差很多" : span > far + 0.5 ? "你自己跟自己差的，比人和人差的还多" : span ? "八个场合里，你起伏得不算大" : "八个场合，你都给了一样的分"}</h2><div class="wide" id="c"></div><p class="mark low">${g ? "橙线是你，" : ""}青线是三个程序演的人，数字是第几个场合</p><p class="lead">${span ? `你在「${at(Math.max(...g))}」最闹，在「${at(Math.min(...g))}」最静，差 ${span} 格。` : ""}三个程序演的人，最闹的和最静的，平均只差 ${far.toFixed(1)} 格。</p><p class="lead">${tag("data")} 真人也这样。495 个学生随身记了两万多次，外向的起伏里，约 78% 发生在同一个人身上。</p>${fold("八个场合", `<ol class="eight">${SCENES.map(([n], i) => `<li><b>${n}</b>${g ? `<span>你给了 ${g[i]}</span>` : ""}</li>`).join("")}</ol>`)}<div class="row mid"><button type="button" class="plain" id="redo">${g ? "再打一次分" : "先去打分"}</button>${g ? '<button type="button" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => hills(w, [...ACTORS.map(([name, v]) => ({ name, v, c: "a" })), ...(g ? [{ name: "你", v: g, c: "b bold" }] : [])]))
  $("#redo", host).onclick = () => ctx.go(1)
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((r) => r.id !== "scene"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const DAY = [moments(12, -1.5, 14), moments(29, 1.5, 14)].map((a) => a.map((v) => clamp(v, -2.3, 2.3))), px = (v) => 250 + v * 82, AV = DAY.map((a) => px(mean(a)))
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一个人在图书馆很安静，在生日会上很闹；后来两个人各记十四次">
  ${part("lib", (p) => { p.ink(line(40, 262, 210, 262), "soft"); man(p, 78, 260, 104, "a bold"); [130, 196].forEach((y) => p.ink(line(116, y, 206, y), "bold")); [122, 136, 150, 166, 182, 194].forEach((x, i) => { p.wash(block(x, 146 + (i % 3) * 6, 9, 50 - (i % 3) * 6), i % 2 ? "a" : "b"); p.ink(rect(x, 146 + (i % 3) * 6, 9, 50 - (i % 3) * 6), i % 2 ? "a" : "b") }) })}
  ${part("bday", (p) => { p.ink(line(270, 262, 440, 262), "soft"); man(p, 312, 260, 104, "a bold"); p.wash(block(362, 206, 70, 40), "b"); p.ink(rect(362, 206, 70, 40) + line(397, 204, 397, 186) + oval(397, 180, 4), "b bold"); p.ink(line(336, 160, 356, 146) + line(338, 176, 362, 172) + line(330, 146, 342, 126), "b fat") })}
  ${part("tr", (p) => p.ink(line(60, 150, 450, 150) + line(60, 236, 450, 236), "soft"))}
  ${part("two", (p) => { man(p, 30, 172, 48, "a bold"); man(p, 30, 258, 48, "b bold") })}
  ${DAY.map((a, k) => a.map((v, i) => `<circle class="pt ${k ? "b" : "a"}" id="d${k}${i}" cx="${px(v).toFixed(1)}" cy="${150 + k * 86}" r="6.5" opacity="0"/>`).join("")).join("")}
  ${AV.map((x, k) => part("v" + k, (p) => p.ink(line(x, 128 + k * 86, x, 172 + k * 86), (k ? "b" : "a") + " fat"))).join("")}
  <text class="m b" id="q1" x="240" y="34">场合说了算</text><text class="m a" id="q2" x="240" y="34">每个人有自己的底</text><text class="m" id="q3" x="240" y="34">一人记十四次，再比平均</text>
  <text class="m" id="n1" x="80" y="284">安静</text><text class="m" id="n2" x="430" y="284">吵闹</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.4, 18), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), room = 1 - Math.max(B, t > 16 ? 1 : 0)
  put(q, "lib", 0, 0, room); put(q, "bday", 0, 0, room); const s = Math.max(B, C); put(q, "tr", 0, 0, s); put(q, "two", 0, 0, s)
  DAY.forEach((a, k) => a.forEach((_, i) => op(`d${k}${i}`, 0.75 * Math.max(i < 1 ? B : 0, C * fade(t, 18 + i * 0.24, 18.3 + i * 0.24))))); AV.forEach((_, k) => put(q, "v" + k, 0, 0, Math.max(B, C * fade(t, 22.4))))
  DAY.forEach((_, k) => q(`#d${k}0`).setAttribute("transform", `translate(${(B * 74 * Math.sin((t - 11) * 1.9 + k * 2)).toFixed(1)} 0)`))
  op("n1", s); op("n2", s); op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>图书馆里一声不出，生日会上最闹，哪个才是他？</h2><div id="film"></div>${fold("这架吵了几十年", `<p>1968 年有人翻遍了研究，说性格和一次行为的相关很少超过 0.3，所以性格没什么用。</p><p>后来有人把「场合」的有名实验也换成相关，催人赶路、旁边人多、下命令的人站得近，也都在 0.4 上下。拿一大堆研究平均，场合的作用是 0.21。两边一样大，谁也没赢谁。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "同一个人，下午在图书馆一声不出，晚上在生日会上全场最闹。" }, { t: 3.6, cap: "第一种解释：场合说了算。换个地方，谁都会变。" }, { t: 10.2, cap: "第二种解释：每个人有自己的底，场合只是让他上下晃。" }, { t: 17.2, cap: "怎么分？别看一次。让两个人各记十四次，一个点是一次。" }, { t: 22.2, cap: "单个点互相混着，分不出谁是谁。平均那一竖，一下就分开了。" }, { t: 27, cap: "所以两边都对：这一刻看场合，长长的平均看人。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let k = 1, gap = 2
  const hill = (w) => { const H = 214, l = 14, r = w - 14, s = Math.sqrt(1 - ONCE), m = (gap / 2) * Math.sqrt(ONCE), x = (v) => l + ((v + 3.2) / 6.4) * (r - l), f = (c) => Array.from({ length: 81 }, (_, i) => { const v = -3.2 + i * 0.08; return [x(v), 168 - 132 * Math.exp(-((v - c) ** 2) / (2 * s * s))] }), u = upset(ONCE, gap); return plot(w, H, L(l, 168, r, 168) + P(f(-m), "a bold") + P(f(m), "b bold") + L(x(-m), 30, x(-m), 168, "a dash") + L(x(m), 30, x(m), 168, "b dash") + T(x(-m) - 8, 22, "偏静的人", "hand a", "end") + T(x(m) + 8, 22, "偏闹的人", "hand b", "start") + T(l, 188, "安静", "soft", "start") + T(r, 188, "吵闹", "soft", "end") + T(w / 2, 208, `随便一刻，静的那个更闹：${Math.round(u * 100)}%`, "hand"), `两人平均差 ${gap.toFixed(1)} 个标准差，随便一刻反过来的机会 ${Math.round(u * 100)}%`) }
  const grow = (w) => { const H = 236, l = 42, r = w - 16, b = 186, x = (n) => l + ((n - 1) / 29) * (r - l), y = (v) => b - v * (b - 14), v = alphaK(k, ONCE); return plot(w, H, L(l, 12, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((q) => T(l - 6, y(q) + 5, q, "soft", "end")).join("") + [1, 7, 14, 30].map((n) => T(x(n), b + 22, n, "soft", n === 30 ? "end" : "middle")).join("") + P(Array.from({ length: 30 }, (_, i) => [x(i + 1), y(alphaK(i + 1, ONCE))]), "a bold") + D(x(k), y(v), 8, "b") + T(clamp(x(k) + (k < 5 ? 40 : 0), l + 26, r - 24), y(v) + (k < 5 ? 8 : 30), v.toFixed(2), "hand b xl") + T(r, b + 42, "看了几次", "soft", "end"), `看 ${k} 次，可靠 ${v.toFixed(2)}，排对谁更闹 ${Math.round(order(k) * 100)}%`) }
  const jump = (w) => { const l = 16, r = w - 60; return plot(w, 216, [["和随便一次", 0.18, "a"], ["和平均，照式子推", climb(0.18, 44), "off"], ["和平均，真的量出来", 0.42, "b"]].map(([n, v, c], i) => { const y = 24 + i * 64, d = (v / 0.6) * (r - l); return T(l, y, n, "hand", "start") + `<rect class="bar ${c}" x="${l}" y="${y + 9}" width="${d.toFixed(1)}" height="24"/>` + T(l + d + 8, y + 27, v.toFixed(2), "hand", "start") }).join(""), `问卷和一次相关 0.18，推出和平均该有 ${climb(0.18, 44).toFixed(2)}，量出来 0.42`) }
  const mine = (w) => { const l = 60, r = w - 16; return plot(w, SWING.length * 40 + 40, SWING.map(([n, v], i) => { const y = 14 + i * 40, d = v * (r - l); return T(l - 8, y + 19, n, "hand", "end") + `<rect class="bar b" x="${l}" y="${y}" width="${(d - 1).toFixed(1)}" height="26"/><rect class="bar a" x="${(l + d + 1).toFixed(1)}" y="${y}" width="${(r - l - d - 1).toFixed(1)}" height="26"/>` + T(l + d / 2, y + 18, Math.round(v * 100) + "%", "paper") }).join("") + T(l, SWING.length * 40 + 30, "自己跟自己差", "hand b", "start") + T(r, SWING.length * 40 + 30, "人和人差", "hand a", "end"), SWING.map(([n, v]) => `${n} ${Math.round(v * 100)}% 在同一个人身上`).join("；")) }
  const figs = [hill, grow, jump, mine, hill]
  const steps = [
    { f: "一刻 = 22% 是这个人 + 78% 是这一刻", s: `${tag("math")} 两座山是两个人一天里的样子，竖线是各自的平均。山比两条竖线的距离宽得多。平均差两个标准差已经很大了，随便挑一刻，还有两成多的时候是静的那个更闹。`, side: slide("g", "两人平均差几个标准差", 0, 4, 0.2, 2, "2.0") },
    { f: `k 次的平均有多可靠 = ${frac("k × 0.22", "1 + (k − 1) × 0.22")}`, s: `${tag("math")} 就是一楼那条「多几道题就稳」的式子，把题换成了次数。看一次 0.22，一周每天一次 0.66，看三十次 0.89。这一刻的晃动互相抵掉，剩下的就是人。`, side: slide("k", "看了几次", 1, 30, 1, 1) },
    { f: "0.18 × √( 0.92 ÷ 0.22 ) = 0.37", s: `${tag("data")} 性格问卷和随便一次的表现，相关只有 0.18，和一个人平均的表现有 0.42。${tag("math")} 每人平均记了 44 次，照上一条的式子推，0.18 本来就该涨到 ${climb(0.18, 44).toFixed(2)}。差不多对上了。所以「性格猜不中一次」和「性格猜得中平均」是同一件事的两头。` },
    { f: "每样性格，晃得不一样多", s: `${tag("data")} 外向和条理最看场合，七成多的起伏在同一个人身上。好奇只有一半。这是大学生自己记的，问的是刚才那二十到六十分钟。` },
    { f: "现在还不清楚的", s: `${tag("open")} 剩下那 78% 里，有多少是场合推的，多少是那天的心情，多少只是手抖记偏了，还拆不干净。每个人对同一个场合的反应也不一样：有人见生人就来劲，有人见生人就没声。这种「什么场合就怎样」的规律，可能比一个平均数更像一个人。` },
  ]
  host.innerHTML = `<h2>一次说不准，加到三十次就准了</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "g", (v) => { gap = v; redraw() }, (v) => v.toFixed(1)); drag(host, "k", (v) => { k = v; redraw() })
  exercise($("#ex", host), { q: "体谅人这一样，一次里有 0.37 说的是「这个人」。看四次取平均，可靠多少？", ok: (v) => Math.abs(v - alphaK(4, 0.37)) < 0.008, right: "4 × 0.37 ÷ (1 + 3 × 0.37) ≈ 0.70。比外向快得多。", wrong: "把 k = 4 和 0.37 放进第二条式子。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>两边都对，答的是两个问题</h2><div class="wide" id="ev"></div><p class="mark low">性格问卷和表现的相关：青点是随便一次，橙点是平均</p><div class="verdict">${stamp("ok")}<div><p><b>「看平均，人和人真的不一样」</b></p><p>${tag("data")} 15 项研究、495 人、两万多次记录。换成旁人在边上打分，97 个人前十次和后十次的平均，相关也有 0.7 到 0.8。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「性格没用，全看场合」</b></p><p>${tag("data")} 猜一次，两边都只有 0.2 上下。「没用」这句话，对两边都不公平。</p></div></div><p class="lead">反过来，「看他一次就知道他是什么人」也站不住。一次里八成说的是那一刻。</p>${src(["Fleeson 和 Gallagher 2009，读了大部分。都是美国同一所大学的学生，每人平均记 44 次。", "Fleeson 和 Law 2015，读了大部分。97 人在实验室里做同样的活动，183 个人在旁边打分。", "场合的有名实验和 0.21 那个平均数，是从一本人格心理学教材的章节里读到的，没有补读原文。", "三个程序演的人是我编的，不是数据。"])}`
  chart($("#ev", host), ctx, (w) => { const l = 64, r = w - 20, x = (v) => l + (v / 0.7) * (r - l), H = SWING.length * 42 + 40; return plot(w, H, SWING.map(([n, , a, b], i) => { const y = 22 + i * 42; return T(l - 10, y + 6, n, "hand", "end") + L(x(a), y, x(b), y, "soft") + D(x(a), y, 7, "a") + D(x(b), y, 7, "b") + T(x(a) - 12, y + 6, a.toFixed(2), "soft", "end") + T(x(b) + 12, y + 6, b.toFixed(2), "hand b", "start") }).join("") + T(l, H - 8, 0, "soft") + T(r, H - 8, 0.7, "soft", "end") + L(l, 8, l, H - 26, "soft dash"), SWING.map(([n, , a, b]) => `${n} 一次 ${a}，平均 ${b}`).join("；")) })
}

export default {
  id: "scene",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "想认识一个人，换三个场合见他", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); [[92, "a"], [240, "b"], [388, "a"]].forEach(([x, c], i) => { p.wash(block(x - 58, 40, 116, 164), c); p.ink(rect(x - 58, 40, 116, 164), c); man(p, x - 14, 200, 84, "bold"); if (i === 0) p.ink(rect(x + 20, 120, 26, 80) + line(x + 20, 146, x + 46, 146) + line(x + 20, 172, x + 46, 172), "a"); if (i === 1) p.ink(oval(x + 30, 150, 15) + line(x + 30, 135, x + 30, 165), "b bold"); if (i === 2) p.ink(line(x + 16, 160, x + 50, 160) + line(x + 33, 160, x + 33, 200) + oval(x + 33, 152, 12, 5), "a") }) }, text: "第一次见面觉得谁闷、谁冷、谁不好惹，先别记在心里。换个地方再碰见两次：一次一起做事，一次一起吃饭，一次人多。三次的平均，比哪一次都靠得住。", note: "「三次」是我按式子算的：外向这一样，看一次可靠 0.22，看三次约 0.46，加了一倍。", ask: "朋友昨天对你很冷淡。能说他是个冷淡的人吗？", ans: "说不了。一次里大半是那一刻：累了、饿了、心里有事。要看他平时的平均，或者直接问他怎么了。" },
}
