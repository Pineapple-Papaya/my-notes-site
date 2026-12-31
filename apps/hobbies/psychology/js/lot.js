// 抽签决定的立场
import { after } from "./seeing.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, h, chart, plot, T, L, D, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const ESSAY = [
  ["抽到的签：该熄灯", "十一点熄灯，是我大学里最感谢的规定。灯一关，整层楼都安静了，第二天的早课也不再难熬。真希望每栋楼都这样。"],
  ["抽到的签：不该熄灯", "有人认为不该熄灯。大学生作息各不相同，统一时间可能不太方便。所以可以考虑不熄灯。"],
  ["自己选的：该熄灯", "我选正方。熄灯能让大家睡够，也省电。虽然有时候作业没写完会着急，总的来说还是利大于弊。"],
]
const runs = () => S().runs.filter((r) => r.id === "lot")
const cup = (p, x, y, k = 1) => p.at(x, y, k, () => { p.wash(block(-9, -44, 10, 34), "a"); p.wash(block(5, -50, 10, 38), "b"); p.ink(rect(-10, -45, 11, 40), "a bold"); p.ink(rect(4, -51, 11, 44), "b bold"); p.wash("M-26 -14H26L20 36H-20Z", "s"); p.ink(oval(0, -14, 27, 6) + line(-27, -13, -20, 36) + line(27, -13, 20, 36) + line(-20, 36, 20, 36), "bold") })

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const got = []
  const start = () => {
    host.innerHTML = `<h2>宿舍该不该十一点熄灯？抽签决定你替谁说话</h2><div class="wide">${draw(480, 190, (p) => { cup(p, 240, 110, 1.2); man(p, 90, 180, 96, "a bold"); man(p, 390, 180, 96, "b bold"); p.ink(arrow([200, 70], [156, 58], [116, 74]), "a"); p.ink(arrow([280, 70], [324, 58], [364, 74]), "b"); p.ink(line(40, 182, 440, 182), "soft") }, { cls: "go", label: "签筒在中间，两个同学各抽一支" })}</div><p class="lead">辩论课上，有人的立场是抽签抽来的，有人是自己选的。读三段发言，猜猜说话的人心里真的怎么想。</p><div class="row mid"><button type="button" class="main" id="go">开始读</button></div>`
    $("#go", host).onclick = () => ask(0)
  }
  const ask = (i) => {
    host.innerHTML = `<h2>${ESSAY[i][0]}</h2><blockquote class="card said">${ESSAY[i][1]}</blockquote><div class="gauge"><label for="g">他心里真的支持熄灯，有几成可能？</label><input id="g" type="range" min="0" max="100" step="1" value="50"><p><span>肯定反对</span><output>拖一拖</output><span>肯定支持</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>就这么猜</button></div>`
    const s = $("#g", host), set = () => { $("output", host).textContent = s.value + "%"; $("#ok", host).disabled = false }
    s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
    $("#ok", host).onclick = () => { got.push(+s.value); if (i < 2) { ask(i + 1); $("#g", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "lot", at: new Date().toISOString(), got }); ctx.go(2) } }
  }
  start()
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)?.got, move = g ? Math.round((g[0] - 50 + (50 - g[1])) / 2) : 0
  const head = !g ? "知道是指定的，还是猜到了人身上" : move >= 5 ? `签是抽的，你还是往人身上挪了 ${move} 个点` : move <= -5 ? "你往反方向猜了，比抽签还不信他" : "你守住了：抽签的发言，差不多停在一半"
  host.innerHTML = `<h2>${head}</h2>${g ? '<p class="reveal">三段发言都是编的，没有真的作者。</p><div class="wide" id="me"></div>' : ""}<p class="lead">${g ? `${tag("math")} 要是人人抽到什么就照写什么，前两段一点消息都没有，应该停在 50%。` : ""}</p><h3>1967 年的 51 个大学生也这样</h3><div class="wide" id="old"></div><p class="lead">${tag("data")} 读一篇替卡斯特罗说话或骂他的文章，猜作者有多支持他。明说是指定的，两篇的差距只少了一半，没有消失。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一次" : "先去读三段发言"}</button></div>`
  if (g) chart($("#me", host), ctx, (w) => rows(w, [{ name: "抽到「该熄灯」", v: g[0] / 100, c: "b" }, { name: "抽到「不该熄灯」", v: g[1] / 100, c: "b" }, { name: "自己选「该熄灯」", v: g[2] / 100, c: "a" }], { gap: 50, axis: "支持熄灯", label: "你猜的三个可能" }))
  chart($("#old", host), ctx, (w) => {
    const H = 176, l = 16, r = w - 16, x = (v) => l + ((v - 10) / 60) * (r - l), row = (y, name, a, b, c) => T(l, y - 22, name, "hand", "start") + L(l, y, r, y, "off") + L(x(a), y, x(b), y, c + " bold") + D(x(a), y, 6.5, c) + D(x(b), y, 6.5, c) + T(x(a), y + 24, "骂的", "soft") + T(x(b), y + 24, "夸的", "soft")
    return plot(w, H, row(44, "作者自己选的", 17.4, 59.6, "a") + row(124, "老师指定的", 22.9, 44.1, "b"), "自己选的 17.4 到 59.6，指定的 22.9 到 44.1，满分 70")
  })
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const dial = (id) => part(id, (p) => { p.ink(curve([-46, 0], [-33, -33], [0, -46], [33, -33], [46, 0]) + line(-50, 0, 50, 0), "bold"); p.raw('<text class="m soft" x="-46" y="22">反对</text><text class="m soft" x="46" y="22">支持</text>') })
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一张抽来的发言稿，两种读法">
  ${part("cup", (p) => cup(p, 240, 96, 1))}
  ${part("sheet", (p) => { p.wash(block(-36, -40, 74, 80), "b"); p.ink(rect(-37, -41, 76, 82) + [-22, -6, 10, 26].map((y, i) => line(-24, y, [24, 18, 26, 10][i], y)).join(""), "b bold"); p.raw('<text class="m b" x="0" y="-50">该熄灯</text>') })}
  ${dial("dA")}${dial("dB")}${part("nA0", (p) => p.ink(line(0, 0, 0, -36), "a fat"))}${part("nB0", (p) => p.ink(line(0, 0, 0, -36), "b fat"))}
  <text class="m a" id="tA" x="122" y="286">先猜人，扣得不够</text><text class="m b" id="tB" x="358" y="286">稿子里真有一点消息</text>
  ${part("mid", (p) => p.ink(line(240, 60, 240, 262), "soft dash"))}
  ${part("w1", (p) => { man(p, 0, 0, 62, "b bold"); p.ink([-6, -18, -30, -42].map((y) => line(18, y, 62, y)).join(""), "b") })}${part("w2", (p) => { man(p, 0, 0, 62, "soft"); p.ink(line(18, -42, 44, -42) + line(18, -30, 34, -30), "soft") })}
  ${part("slip", (p) => { p.wash(block(-14, -34, 28, 68), "s"); p.ink(rect(-15, -35, 30, 70), "bold"); p.raw('<text class="m" x="0" y="-8">该</text><text class="m" x="0" y="14">熄</text><text class="m" x="0" y="34">灯</text>') })}
  </svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const turn = (id, x, y, deg, v) => { const g = q("#" + id); g.setAttribute("transform", `translate(${x} ${y}) rotate(${deg.toFixed(1)})`); g.setAttribute("opacity", v.toFixed(3)) }
  put(q, "cup", 0, 0, fade(t, 0, 0.5, 4.4)); put(q, "sheet", 240, 150, fade(t, 2.4, 3.2, 6.4))
  const on = fade(t, 7), test = mix(t, 23.4, 24.4)
  put(q, "mid", 0, 0, on); put(q, "dA", 122, 150, on); put(q, "dB", 358, 150, on)
  const a = 62 * mix(t, 8, 9.6) - 26 * mix(t, 11, 12.8), b = 34 * mix(t, 18.6, 20.4) * (1 - mix(t, 25.8, 27))
  turn("nA0", 122, 150, a, on); turn("nB0", 358, 150, b, on)
  put(q, "tA", 0, 0, fade(t, 8)); put(q, "tB", 0, 0, fade(t, 15))
  put(q, "w1", 296, 258, fade(t, 15.4, 16, 22.6)); put(q, "w2", 392, 258, fade(t, 16.6, 17.2, 22.6))
  put(q, "slip", 240, 84, fade(t, 23.4)); q("#mid").setAttribute("opacity", (on * (1 - test)).toFixed(3))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>错怪了人，还是真看出了一点？</h2><div id="film"></div>${fold("这件事叫什么", `<p>看见别人做了什么，就觉得他是那样的人，忘了场面在推他。书上叫「对应偏差」，也有人叫「基本归因错误」。</p><p>后一个名字先认定了这是错。今天争的正是这一点。</p>`)}`
  player($("#film", host), ctx, { dur: 30, svg: film(), tick: pose, marks: [{ t: 0, cap: "他抽到了「该熄灯」，照着写了一篇。" }, { t: 7, cap: "第一种解释：先觉得他就是支持的，再想起是抽签，往回扣，可是扣得不够。" }, { t: 14.6, cap: "第二种解释：不情愿的人写得敷衍。写得这么起劲，多少透出一点真心。" }, { t: 23, cap: "怎么分？只给你看那支签，不给看文章。" }, { t: 25.6, cap: "签本身没有消息。第二种会回到正中，还偏着的，就是第一种。" }] })
}

// ---------- 4 再深一层 ----------
export const box = (w, prior, a, b, names = ["支持的人", "反对的人"]) => { // 宽是先验，高是写成这样的可能；涂色的两块比面积
  const W = Math.min(w - 20, 330), x0 = (w - W) / 2, y0 = 34, h0 = 176, m = x0 + W * prior, p = after(prior, a, b)
  return plot(w, 286, `<rect class="bar b" x="${x0}" y="${y0 + h0 * (1 - a)}" width="${Math.max(0, m - x0 - 1)}" height="${h0 * a}"/><rect class="bar off" x="${m + 1}" y="${y0 + h0 * (1 - b)}" width="${Math.max(0, x0 + W - m - 1)}" height="${h0 * b}"/>` + L(x0, y0, x0 + W, y0, "soft") + L(x0, y0 + h0, x0 + W, y0 + h0) + L(x0, y0, x0, y0 + h0, "soft") + L(x0 + W, y0, x0 + W, y0 + h0, "soft") + L(m, y0, m, y0 + h0, "soft") + T((x0 + m) / 2, y0 - 10, names[0], "b") + T((m + x0 + W) / 2, y0 - 10, names[1], "soft") + T(w / 2, y0 + h0 + 28, "涂色里，左边那块占", "") + T(w / 2, y0 + h0 + 60, pct(p, 0), "hand b xl"), `左边占 ${pct(p, 0)}`)
}
function step4(host, ctx) {
  let y = 95, n = 80, prior = 50, comply = 60
  const figure = (w, i) => i === 0 ? box(w, 0.5, 0.9, 0.5) : i === 1 ? box(w, 0.5, 1, 1) : i === 2 ? box(w, 0.5, y / 100, n / 100) : i === 3 ? box(w, 0.5, 0.95, 0.05) : i === 4 ? box(w, prior / 100, 0.95, 0.8) : box(w, 0.5, 1, comply / 100)
  const steps = [
    { f: `后验赔率 = 先验赔率 × ${frac("支持的人写成这样", "反对的人写成这样")}`, s: "左右两栏的宽，是读之前觉得有多少人支持。高，是那种人写出这一篇的可能。读完以后，只看涂色的部分。" },
    { f: "抽到就照写：1 × 1 = 1", s: "两种人写出来一模一样，文章不带消息。读完该和读前一样，50%。" },
    { f: `${frac("0.95", "0.80")} → 54%`, s: "要是有些人不情愿，写得明显差一点，好文章就带了一点点消息。拖一拖，看多大的差别才值得多信。", side: slide("y", "支持的人写得这么好", 5, 100, 5, 95, "95%") + slide("n", "反对的人写得这么好", 5, 100, 5, 80, "80%") },
    { f: `${frac("0.95", "0.05")} → 95%`, s: "自己选的就不同了。反对的人几乎不会去写正方，这篇差不多就是他的心里话。" },
    { f: "先验也要算进去", s: "假如本来就没几个人支持，读完一篇好文章，还是该觉得他多半不支持。", side: slide("p", "读之前觉得几成人支持", 2, 98, 2, 50, "50%") },
    { f: "场面有多强", s: "也许有人宁可不写也不肯唱反调。会照办的人越少，肯写的人就越像真支持。Walker 他们假定，连没有立场的人也只有 88% 会照办，算出来和老实验的样子对得上。", side: slide("c", "反对的人里，几成会照办", 5, 100, 5, 60, "60%") },
    { f: "现在还在争什么", s: `${tag("open")} Walker、Smith 和 Vul 2022 说：以前把标准定错了，谁说场面一定管得住每个人？这么推断完全合理。不服气的人说：人对场面有多强的估计，本身就偏低。两边差在会照办的人到底有几成，得去量。` },
  ]
  host.innerHTML = `<h2>读完一篇，该改多少主意</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure }), per = (v) => v + "%"
  drag(host, "y", (v) => { y = v; redraw() }, per); drag(host, "n", (v) => { n = v; redraw() }, per); drag(host, "p", (v) => { prior = v; redraw() }, per); drag(host, "c", (v) => { comply = v; redraw() }, per)
  exercise($("#ex", host), { q: "读之前一半对一半。支持的人有 60% 会写成这样，反对的人有 40%。读完，他支持的可能是多少？", unit: "%", ok: (v) => v === 60, right: "0.6 ÷ (0.6 + 0.4)，先验一样时，只看两边的高。", wrong: "两边先验一样，用 60 去除以两边加起来的数。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>现象在，「错误」两个字还要再审</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("redo")}<div><p>${tag("data")} 1967 年，51 个学生。指定立场的两篇文章，猜出来仍差 21 分，满分是 60 分的跨度。</p><p>2010 年，246 人读赞成和反对死刑的文章，也明说是随机指定，猜的还是跟着文章走。越相信作者一点都做不了主的人，猜得越收敛。</p></div></div><p class="lead">「往人身上猜」站得住。算不算犯错，要看场面到底有多强。</p>${src(["Jones 和 Harris 1967，51 人。原文的表没读到，数字来自一门大学课程的讲义。", "Jennings 2010，246 人，读了全文。", "Walker、Smith 和 Vul 2022，重新分析，没有新数据。读了全文。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "作者自己选的，两篇差多少", v: 42.2, c: "a", say: "42 分" }, { name: "老师指定的，两篇差多少", v: 21.2, c: "b", say: "21 分" }, { name: "人人照写时，该差多少", v: 0, c: "soft", say: "0 分" }], { max: 60, ticks: [0, 20, 40, 60], show: (v) => v, label: "两篇文章猜出来的差：42 分，21 分，0 分" }))
}

export default {
  id: "lot",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "先问：换个人站在那儿，会不会也这样", art: (p) => { p.ink(rect(40, 96, 116, 70), "a bold"); p.ink(line(40, 118, 156, 118), "a"); man(p, 98, 96, 78, "b bold"); p.ink(arrow([176, 110], [220, 92], [264, 108]), "bold"); p.wash(block(290, 96, 118, 70), "s"); p.ink(rect(290, 96, 118, 70) + line(290, 118, 408, 118), "a bold"); p.ink(oval(349, 38, 13) + curve([332, 78], [349, 62], [366, 78]), "soft dash"); p.text(349, 46, "？", "t b"); p.ink(line(30, 212, 450, 212), "soft") }, text: "客服语气生硬，主播拼命推荐，先别急着给人下判断。想一想那个位置：换一个人站在那里，会不会也这么说？会，那你看到的多半是位置。", note: "这是从签的道理推出来的，没有单独查证据。", ask: "抽签写的文章，读完为什么也许该从 50% 挪一点点，又不该挪很多？", ans: "人人照写时，文章不带消息，该停在 50%。要是反对的人写得差一些，好文章就带一点消息。差别不大，所以只挪一点，比如 54%。" },
}
