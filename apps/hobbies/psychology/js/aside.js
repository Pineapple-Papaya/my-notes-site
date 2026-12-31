// 人越多越没人帮？
import { sit, someone, thin, beat } from "./social.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const ROUND = [3, 10, 2, 50, 5]
const runs = () => S().runs.filter((r) => r.id === "aside")
const phone = (p, x, y, k = 1, c = "b") => p.at(x, y, k, () => { p.wash(block(-8, -14, 16, 28), c); p.ink(rect(-9, -15, 18, 30) + line(-3, 11, 3, 11), c + " bold") })
const lamp = (p, x, y, k, on) => p.at(x, y, k, () => { if (on) p.wash("M-16 14L-46 70H46L16 14Z", "b"); p.ink(line(0, -30, 0, -14) + curve([-20, 10], [0, -16], [20, 10]) + line(-22, 11, 22, 11), "bold"); p.ink(on ? curve([-8, 12], [0, 22], [8, 12]) : line(-8, 22, 8, 34) + line(8, 22, -8, 34), on ? "b bold" : "soft") })

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const log = []
  let purse = 0
  const people = (n, hits = [], mine = null) => `<div class="gang" style="--w:${n > 20 ? 7 : n > 6 ? 9 : 13}%">${Array.from({ length: n }, (_, i) => `<div class="${i === 0 ? "me2 " : ""}${(i === 0 ? mine : hits[i - 1]) ? "hit" : ""}">${draw(44, 66, (p) => { p.wash(disc(22, 36, 17, 30), "b"); man(p, 22, 64, 58) }, { s: i * 3 + 2 })}</div>`).join("")}</div>`
  const start = () => {
    host.innerHTML = `<h2>楼道的灯坏了，谁去打电话？</h2><div class="wide">${draw(480, 200, (p) => { lamp(p, 240, 50, 1.2, false); [90, 160, 320, 390].forEach((x, i) => man(p, x, 188, 92, i === 1 ? "a bold" : "")); p.ink(line(40, 190, 440, 190)) }, { cls: "go", label: "楼道的灯坏了，几个邻居站在下面" })}</div><p class="lead">每人手里有 10 分。有人打电话，灯修好，大家的 10 分都留着，打电话的人自己花掉 2 分。没人打，所有人的 10 分都没了。</p><p class="lead">大家同时决定，看不见别人怎么选。一共五轮，每轮人数不同。</p><div class="row mid"><button type="button" class="main" id="go">开始</button></div>`
    $("#go", host).onclick = () => ask()
  }
  const ask = () => {
    const k = log.length, n = ROUND[k]
    host.innerHTML = `<h2>第 ${k + 1} 轮，连你一共 ${n} 个人</h2>${people(n)}<p class="purse">手里攒了 ${purse} 分</p><div class="row mid"><button type="button" class="main" id="call">我来打</button><button type="button" id="wait">等别人打</button></div>`
    const done = (me) => {
      const hits = Array.from({ length: n - 1 }, () => Math.random() > sit(n)), others = hits.filter(Boolean).length, ok = me || others > 0, got = ok ? 10 - (me ? 2 : 0) : 0
      purse += got; log.push([n, me ? 1 : 0, others])
      host.innerHTML = `<h2>${ok ? "灯修好了" : "没有一个人打，灯还是黑的"}</h2>${people(n, hits, me)}<p class="purse">${others ? `别人里有 ${others} 个打了电话。` : "别人都没打。"}你这轮留下 ${got} 分，一共 ${purse} 分</p><div class="row mid"><button type="button" class="main" id="next">${log.length < 5 ? "下一轮" : "看结果"}</button></div>`
      $("#next", host).onclick = () => { if (log.length < 5) ask(); else { addRun(S, save, { id: "aside", at: new Date().toISOString(), log }); ctx.go(2) } }
      $("#next", host).focus({ preventScroll: true })
    }
    $("#call", host).onclick = () => done(true); $("#wait", host).onclick = () => done(false)
    $("#call", host).focus({ preventScroll: true })
  }
  start()
}

// ---------- 2 你的结果 ----------
const NS = [2, 3, 5, 10, 50]
function step2(host, ctx) {
  const g = runs().at(-1)?.log, by = g ? NS.map((n) => g.find((r) => r[0] === n)[1]) : null
  const few = by ? by.slice(0, 3).reduce((a, b) => a + b, 0) : 0, many = by ? by[3] + by[4] : 0
  let sim = null
  const head = !by ? "人一多，每个人都更想等" : few / 3 > many / 2 ? "人一多，你也更想等别人" : few / 3 < many / 2 ? "人多的时候，你反而更愿意出头" : few ? "人多人少，你都会出头" : "五轮你都在等别人"
  host.innerHTML = `<h2>${head}</h2>${by ? '<p class="reveal">其他人都是程序演的，每轮出头的可能按人数事先算好。</p>' : ""}<div class="wide" id="me"></div><p class="lead">${by ? `${tag("data")} 人少的三轮你打了 ${few} 次，人多的两轮打了 ${many} 次。` : ""}${tag("math")} 线是「人人都只替自己算」时，每个人打电话的可能：2 个人时八成，50 个人时只有 3%。</p><h3>那灯到底有没有人修？</h3><div class="wide" id="sim"></div><div class="row mid"><button type="button" id="run">让程序每种人数各玩 1000 次</button></div><p class="note" id="say" aria-live="polite">先猜猜：50 个人里，一个打电话的都没有，会占几成？</p>${by ? '<div class="row mid"><button type="button" class="plain" id="redo">再玩五轮</button></div>' : '<div class="row mid"><button type="button" class="plain" id="redo">去玩五轮</button></div>'}`
  $("#redo", host).onclick = () => ctx.go(1)
  chart($("#me", host), ctx, (w) => {
    const H = 230, l = 46, r = w - 20, b = H - 38, x = (i) => l + 14 + (i / 4) * (r - l - 28), y = (p) => 24 + (1 - p) * (b - 30)
    return plot(w, H, L(l, 14, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end")).join("") + P(NS.map((n, i) => [x(i), y(1 - sit(n))]), "a bold") + NS.map((n, i) => D(x(i), y(1 - sit(n)), 4, "a") + T(x(i), b + 24, `${n} 人`, "") + (by ? D(x(i), y(by[i]), 7.500, "b") : "")).join("") + (by ? T(r, 40, "大点是你，上面打了，下面没打", "b", "end") : ""), "每人打电话的可能随人数下降")
  })
  const redraw = chart($("#sim", host), ctx, (w) => {
    const H = 170, k = (w - 20) / 5, b = 128
    return plot(w, H, L(10, b, w - 10, b) + NS.map((n, i) => { const c = 10 + i * k + k * 0.24, q = k * 0.52, v = sim ? sim[i] / 1000 : 0; return `<rect class="bar b" x="${c}" y="${b - v * 440}" width="${q}" height="${v * 440}"/>` + T(c + q / 2, b - v * 440 - 8, sim ? pct(v, 0) : "？", "hand b") + T(c + q / 2, b + 24, `${n} 人`, "") }).join(""), "一个人都没打电话的比例")
  })
  $("#run", host).onclick = () => { sim = NS.map((n) => { let k = 0; for (let t = 0; t < 1000; t++) { let any = false; for (let i = 0; i < n && !any; i++) any = Math.random() > sit(n); if (!any) k++ } return k }); redraw(); $("#say", host).textContent = "柱子是没人打电话的比例。照这个算法，人越多越容易黑着，不过再多也就两成。真人是不是这样，后面再看。" }
}

// ---------- 3 怎么回事 ----------
function film() {
  const door = (id, x, c, n) => part(id, (p) => { p.ink(line(x, 86, x, 236) + line(x + 46, 86, x + 46, 236) + line(x, 86, x + 46, 86), c + " bold"); p.raw(`<text class="m ${c}" x="${x + 23}" y="72">${n}</text>`) })
  const leaf = (id, c) => part(id, (p) => { p.wash(block(1, 88, 44, 147), c || "s"); p.ink(rect(1, 88, 44, 147) + oval(36, 164, 3), c) })
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="要帮上忙得过三道门：看见、觉得出事了、觉得该我去">
  ${part("ground", (p) => p.ink(line(10, 238, 470, 238), "soft"))}
  ${part("down", (p) => { p.ink(oval(424, 226, 9) + line(433, 228, 462, 232) + line(446, 230, 440, 214)); p.ink(line(404, 208, 396, 200) + line(424, 206, 424, 194) + line(444, 206, 452, 198), "b") })}
  ${door("d1", 96, "", "看见了")}${door("d2", 206, "a", "出事了")}${door("d3", 316, "b", "该我去")}
  ${leaf("l1", "")}${leaf("l2", "a")}${leaf("l3", "b")}
  ${part("crowd", (p) => [20, 196, 306].forEach((x) => man(p, x, 236, 62, "soft")))}
  ${part("wall", (p) => { [179, 289].forEach((x) => p.ink(line(x, 160, x, 236), "bold")) })}
  ${part("you", (p) => { p.wash(disc(0, -42, 20, 42), "b"); man(p, 0, 0, 80, "b bold") })}
  ${part("th1", (p) => { p.ink(oval(0, 0, 58, 22), "a"); p.raw('<text class="m a" x="0" y="7">大家都没动</text>') })}${part("th2", (p) => { p.ink(oval(0, 0, 66, 22), "b"); p.raw('<text class="m b" x="0" y="7">总有人会去吧</text>') })}</svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const open = (id, x, a) => q("#" + id).setAttribute("transform", `translate(${x} 0) scale(${(1 - 0.86 * mix(t, a, a + 0.9)).toFixed(3)} 1)`)
  put(q, "ground", 0, 0); put(q, "down", 0, 0); ["d1", "d2", "d3"].forEach((d) => put(q, d, 0, 0))
  open("l1", 96, 6.8); open("l2", 206, 12.6); open("l3", 316, 25.500)
  const x = 62 + 98 * mix(t, 7.4, 9) + 110 * mix(t, 13.2, 14.8) + 114 * mix(t, 26.2, 28)
  put(q, "you", x, 236); put(q, "crowd", 0, 0, 0.8 * fade(t, 9.4)); put(q, "wall", 0, 0, fade(t, 20))
  put(q, "th1", 164, 26, fade(t, 9.8, 10.4, 12.4)); put(q, "th2", 276, 26, fade(t, 15.6, 16.2, 25))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>要帮上忙，得过三道门</h2><div id="film"></div>${fold("怎么知道后两道门不是一回事", `<p>1968 年的烟雾实验，房间里慢慢冒烟。一个人时 75% 去报告；三个陌生人一起，八组里只有三组有人去；旁边坐两个装没事的演员，十个人里只有一个去。他们看得见彼此。</p><p>同一年的对讲机实验，彼此看不见，只听见有人发病。以为只有自己在听，85% 赶在发作结束前去叫人；以为还有一个人，62%；还有四个人，31%。没有别人的脸色可看，人多了还是更少动，剩下的就是第三道门。</p>`)}`
  player($("#film", host), ctx, { dur: 31, svg: film(), tick: pose, marks: [{ t: 0, cap: "有人倒下了。你要走过三道门，才会去帮。" }, { t: 5, cap: "第一道：先得看见。" }, { t: 9.2, cap: "第二道：得觉得真出事了。大家都没动，看着就像没事。" }, { t: 15, cap: "第三道：得觉得该我去。旁边人越多，越觉得总有人会去。" }, { t: 20, cap: "怎么分开后两道？让大家彼此看不见。没有脸色可看，人多了还是更少动，那就是第三道。" }, { t: 25.2, cap: "所以求助时指着一个人说「你」，等于替他推开第三道门。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let r = 0.2, n = 5, gp = 0.5
  const RANGE = [2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 50], lx = (w) => { const l = 46, rr = w - 16; return (k) => l + ((Math.log(k) - Math.log(2)) / Math.log(25)) * (rr - l) }
  const axes = (w, H) => { const b = H - 44, y = (p) => 18 + (1 - p) * (b - 18), x = lx(w); return { b, y, x, s: L(46, 12, 46, b) + L(46, b, w - 16, b) + [0, 0.5, 1].map((v) => T(40, y(v) + 5, pct(v, 0), "soft", "end")).join("") + [2, 5, 10, 20, 50].map((k) => T(x(k), b + 20, k, "soft")).join("") + T(w - 16, b + 40, "一共几个人", "soft", "end") } }
  const cross = (w) => { // 两条损失线，交点就是均衡
    const H = 270, l = 46, b = H - 44, x = (q) => l + q * (w - 16 - l), y = (v) => 20 + (v / 1.05) * (b - 20), pts = Array.from({ length: 41 }, (_, i) => [x(i / 40), y((i / 40) ** (n - 1))]), q0 = sit(n, r)
    return plot(w, H, L(l, 14, l, b) + L(l, 20, w - 16, 20) + T(l - 6, 25, "0", "soft", "end") + T(l - 6, y(1) + 5, "−b", "soft", "end") + L(l, y(r), w - 16, y(r), "a bold") + T(l + 8, y(r) + 22, "自己去：−c", "hand a", "start") + P(pts, "b bold") + T(w - 20, y(0.86) - 6, "等别人", "hand b", "end") + L(x(q0), y(r), x(q0), 20, "soft dash") + D(x(q0), y(r), 6) + T(w - 16, b + 30, "别人也在等的可能 q", "soft", "end") + T(clampX(x(q0), 60, w - 70), y(r) - 14, `q = ${pct(q0, 0)}`, "hand"), "去和等的损失相交的地方")
  }
  const clampX = (v, a, b) => Math.max(a, Math.min(b, v))
  const fall = (w, both) => { const H = 280, A = axes(w, H); return plot(w, H, A.s + P(RANGE.map((k) => [A.x(k), A.y(1 - sit(k, r))]), "a bold") + RANGE.map((k) => D(A.x(k), A.y(1 - sit(k, r)), 3, "a")).join("") + T(A.x(8), A.y(1 - sit(8, r)) - 14, "每人出头", "hand a", "start") + (both ? P(RANGE.map((k) => [A.x(k), A.y(1 - someone(k, r))]), "b bold") + T(w - 18, A.y(1 - someone(50, r)) - 12, "没人管", "hand b", "end") : ""), "每人出头的可能和没人管的可能") }
  const real = (w) => { // 只画方向，不画多少
    const H = 230, W = Math.min(w, 420), o = (w - W) / 2, x = [o + W * 0.52, o + W * 0.84], y = [92, 178], ar = (cx, cy, up, c) => { const t = cy + (up ? -24 : 24), s = up ? 1 : -1; return L(cx, cy + (up ? 24 : -24), cx, t, c + " fat") + `<path class="ln ${c} bold" d="M${cx - 10} ${t + s * 12}L${cx} ${t}L${cx + 10} ${t + s * 12}"/>` }
    return plot(w, H, T(x[0], 34, "公式", "hand") + T(x[1], 34, "真人", "hand") + L(o + 6, 50, o + W - 6, 50, "soft") + L(o + 6, 136, o + W - 6, 136, "off") + T(o + 8, y[0] + 6, "每个人出头", "hand", "start") + T(o + 8, y[1] + 6, "没有人出头", "hand", "start") + ar(x[0], y[0], false, "a") + ar(x[1], y[0], false, "a") + ar(x[0], y[1], true, "b") + ar(x[1], y[1], false, "a"), "人变多时，公式说没人出头的情形变多，真人实验里变少")
  }
  const power = (w) => { const H = 280, A = axes(w, H), v = RANGE.map((k) => thin(k, 0.6, gp)); return plot(w, H, A.s + P(v.map((q, i) => [A.x(RANGE[i]), A.y(q.p)]), "a bold") + T(A.x(3), A.y(thin(3, 0.6, gp).p) + 26, "每个人", "hand a", "start") + P(v.map((q, i) => [A.x(RANGE[i]), A.y(q.any)]), "b bold") + T(w - 18, clampX(A.y(v.at(-1).any) + (v.at(-1).any > 0.7 ? 26 : -12), 40, 220), "至少一个人", "hand b", "end"), "每个人的可能和至少一人的可能") }
  const last = (w) => rows(w, [{ name: "实验里，旁边有人时，每个人", v: -0.35, c: "a", say: "少动，效应 −0.35" }, { name: "街头每多一人，有人出手的赔率", v: 0.1, lo: 0.03, hi: 0.18, c: "b", say: "多一成" }], { min: -0.6, max: 0.5, ticks: [0], show: () => "0", label: "实验里每个人少动，街头每多一人有人出手的赔率多一成" })
  const figure = (w, i) => (i < 2 ? cross(w) : i === 2 ? fall(w, false) : i === 3 ? fall(w, true) : i === 4 ? real(w) : i === 5 ? power(w) : last(w))
  const steps = [
    { f: "自己去：−c。等：−b × q<sup>n−1</sup>", s: "c 是出头的代价，b 是没人管的损失，q 是每个人在等的可能。等，就是赌其他 n − 1 个人不会全在等。", side: slide("n", "一共几个人", 2, 12, 1, 5) },
    { f: `q<sup>n−1</sup> = ${frac("c", "b")}`, s: "要是一边更划算，大家都会倒过去。只有两边一样，才停得住。" },
    { f: `q = (${frac("c", "b")})<sup>1/(n−1)</sup>`, s: "人越多，q 越靠近 1，每个人越不动。", side: slide("r", "代价是损失的几成", 5, 60, 5, 20, "20%") },
    { f: `没人管 = q<sup>n</sup> = (${frac("c", "b")})<sup>n/(n−1)</sup>`, s: "人多了还更容易没人管，不过最多只到 c ÷ b。前面的灯，最多黑两成。" },
    { f: "真人不是这样", s: `${tag("data")} 2017 年请真人来玩。人越多，每个人确实越少出头；可是没人出头的情形也变少了，和公式相反。图只画方向，不画多少。` },
    { f: "至少一个 = 1 − (1 − p)<sup>n</sup>", s: "p 是每个人出头的可能。人多一倍，p 掉一半以上，才会更没人管。掉得慢，人多就是好事。", side: slide("gp", "人多时 p 掉得多快", 0, 150, 10, 50, "0.5") },
    { f: "现在还在争什么", s: `${tag("open")} 实验问的是「你会不会动」，街头录像看的是「有没有人动」，两个都可以对。还没说清的是危险、熟人、能不能互相壮胆，各占多少。` },
  ]
  host.innerHTML = `<h2>每个人更不动，和没人帮，是两回事</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "n", (v) => { n = v; redraw() }); drag(host, "r", (v) => { r = v / 100; redraw() }, (v) => v + "%"); drag(host, "gp", (v) => { gp = v / 100; redraw() }, (v) => (v / 100).toFixed(1))
  exercise($("#ex", host), { q: "每个人只有两成可能出手，街上有 10 个人。至少一个人出手的可能是多少？", unit: "%", ok: (v) => v >= 88.5 && v <= 90, right: "1 − 0.8 的 10 次方，约 89%。", wrong: "先算十个人全都不动：0.8 连乘十次。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>219 段街头录像，九成有人出手</h2><div class="seen" role="img" aria-label="219 段录像里 199 段有人出手">${Array.from({ length: 219 }, (_, i) => `<i class="${i < 199 ? "" : "no"}"></i>`).join("")}</div><div class="verdict">${stamp("redo")}<div><p>${tag("data")} 荷兰、南非、英国三个城市的街头冲突，平均 16 个人在场，近 4 个人出手。每多一个旁观者，有人出手的赔率高一成。</p><p>实验里也没错：7700 多人的综合结果，旁边有人时，每个人更少动。独自一人的，比旁边有人的更肯帮，这样的机会是 ${pct(beat(0.35), 0)}。</p></div></div><p class="lead">所以要改写成：人一多，你更可能站着；可是总会有人动。越危险，站着的越少。</p>${fold("1964 年「38 个人看着」的故事，错在哪", `<p>纽约一位女士遇害，报纸说 38 个邻居从头看到尾，没人报警。后来查案卷，上庭作证的看见者只有三位，那 38 人的名单从来没有拿出来过。</p><p>第二次袭击在楼梯间里，窗口看不见。有人朝凶手喊，把他吓走过一次，也有人说自己报了警。</p><p>故事是错的，后来的实验却是认真做的，要分开看。</p>`)}${src(["Philpot 等 2020，219 段录像，90.9%。只收冲突，没有声音，也不收抢劫。读了全文。", "Fischer 等 2011，105 个效应，合起来 −0.35。读了摘要。", "Darley 和 Latané 1968 的两个实验，读的是介绍，数字和人数都来自它。", "Goeree、Holt 和 Smith 2017，出头实验，读了摘要。", "Manning、Levine 和 Collins 2007，查「38 个旁观者」。读了全文。"])}`
}

export default {
  id: "aside",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "要人帮忙，就指着一个人说", art: (p) => { p.ink(oval(70, 158, 18) + line(86, 166, 140, 186) + line(110, 174, 128, 140), "bold"); p.ink(arrow([134, 134], [200, 104], [262, 116]), "b bold"); [300, 362, 420].forEach((x, i) => { if (!i) p.wash(disc(x, 150, 28, 58), "b"); man(p, x, 212, 112, i ? "soft" : "b bold") }); p.ink(line(24, 214, 460, 214), "soft"); p.text(196, 60, "穿红衣服的你，请叫救护车", "m b") }, text: "别喊「谁来帮帮我」。看着一个人，说出他的样子，再说一件具体的事。你是旁观的人时，也别等别人先动。", note: "从「第三道门」推出来的。这里没有查到直接比较两种喊法的实验。", ask: "旁边人越多，每个人越不动。为什么真出事时，还是大多有人帮？", ans: "要看的是「至少一个人动」。每个人少动一点，人数却多了很多，乘起来还是容易有人动。街头录像里，九成冲突有人出手。" },
}
