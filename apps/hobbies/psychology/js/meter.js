// 测谎机
import { alarm, gapOf, lineFor, twice, seenAs, bayes } from "./lie.js"
import { rng, pdf } from "./kernel.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "meter" && r.line != null && r.g != null), r0 = (v) => Math.round(v), GAP = gapOf(0.9), many = (v) => (v >= 10 ? r0(v) : v.toFixed(1))
const box = (p, x, y) => { p.wash(block(x, y, 150, 74), "s"); p.ink(rect(x, y, 150, 74), "bold"); p.ink(poly([x + 12, y + 44], [x + 38, y + 40], [x + 50, y + 48], [x + 62, y + 14], [x + 76, y + 62], [x + 90, y + 34], [x + 108, y + 42], [x + 138, y + 40]), "b bold") }

// 一万个小点：谁被叫去问话。前十个是拿了饼干的
const ORDER = (() => { const g = rng(77), a = Array.from({ length: 10000 }, (_, i) => i); for (let i = 9999; i > 0; i--) { const j = g.int(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a })()
function field(w, got, hurt) {
  const W = Math.min(w, 560), s = W / 100, x0 = (w - W) / 2, at = (k) => [x0 + (ORDER[k] % 100) * s, 4 + Math.floor(ORDER[k] / 100) * s], G = r0(got), H = r0(hurt), sq = (a, b, q) => { let d = ""; for (let k = a; k < b; k++) { const [x, y] = at(k); d += `M${x.toFixed(1)} ${y.toFixed(1)}h${q}v${q}h${-q}z` } return d }, q = +(s * 0.62).toFixed(1)
  return `<path class="bar off" d="${sq(10 + H, 10000, q)}"/><path class="bar b" d="${sq(10, 10 + H, q)}"/>` + Array.from({ length: 10 }, (_, k) => { const [x, y] = at(k); return `<circle class="${k < G ? "pt a" : "pt ring"}" cx="${(x + q / 2).toFixed(1)}" cy="${(y + q / 2).toFixed(1)}" r="${Math.max(4.5, s * 1.1).toFixed(1)}"/>` }).join("")
}
// 两座山，一条线
function hills(w, c, d = GAP) {
  const l = 10, r = w - 10, b = 140, x = (v) => l + ((v + 3.2) / 8.4) * (r - l), y = (v) => b - v * 290, g = (m, k) => P(Array.from({ length: 65 }, (_, i) => [x(m - 3.2 + i * 0.1), y(pdf(-3.2 + i * 0.1))]), k + " bold"), over = Array.from({ length: 31 }, (_, i) => c + (i * Math.max(0, 5.2 - c)) / 30)
  return `<path class="area b" d="M${over.map((v) => `${x(v).toFixed(1)} ${y(pdf(v)).toFixed(1)}`).join("L")}L${x(5.2).toFixed(1)} ${b}L${x(c).toFixed(1)} ${b}Z"/>` + L(l, b, r, b) + g(0, "soft") + g(d, "a") + L(x(c), 10, x(c), b + 6, "bold b") + T(x(-1.1), 22, "没拿的", "hand soft") + T(x(d + 1.6), 40, "拿了的", "hand a") + T(x(c), b + 24, "过线就响", "hand b", c > 3.2 ? "end" : "middle")
}

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { at: 0, g: 50, line: 2.4 }
  const second = () => {
    host.innerHTML = `<h2 tabindex="-1">现在这条线归你管，画在哪儿？</h2><div class="wide" id="h"></div><p class="lead" id="n" aria-live="polite"></p><div class="gauge"><label for="c">线往左，响得多；往右，响得少</label><input id="c" type="range" min="-1" max="4" step="0.1" value="${now.line}"></div><div class="row mid"><button type="button" class="main" id="ok">就画在这儿</button></div>`
    const go = chart($("#h", host), ctx, (w) => { const q = alarm(now.line); return plot(w, 176, hills(w, now.line), `响的机会：拿了的 ${pct(q.hit, 0)}，没拿的 ${pct(q.fa)}`) })
    const tell = () => { const q = alarm(now.line); $("#n", host).innerHTML = `十个拿了饼干的，抓到 <b class="a">${many(q.got)}</b> 个。没拿的，冤枉 <b class="b">${many(q.hurt)}</b> 个。` }
    tell(); $("#c", host).oninput = (e) => { now.line = +e.target.value; go(); tell() }
    $("#ok", host).onclick = () => { addRun(S, save, { id: "meter", at: new Date().toISOString(), g: now.g, line: now.line }); now = null; ctx.go(2) }
    $("h2", host).focus({ preventScroll: true })
  }
  if (now.at) return second()
  host.innerHTML = `<h2>一万个员工，十个偷拿了饼干</h2><div class="wide">${draw(480, 130, (p) => { man(p, 80, 122, 100, "bold"); p.ink(curve([98, 74], [140, 60], [176, 78]), "soft bold"); box(p, 176, 36); p.ink(arrow([334, 74], [372, 74]), "b bold"); p.ink(oval(412, 74, 26), "b bold"); p.text(412, 82, "响", "m b") }, { cls: "go", label: "一个人连着一台机器，机器响了" })}</div><p class="lead">每个人都来测一次。这台机器很准：随便叫一个拿了的和一个没拿的，十次有九次，拿了的那个读数更高。</p><div class="gauge"><label for="g">机器对着一个人响了。他真的拿了，有几成机会？</label><input id="g" type="range" min="0" max="100" step="1" value="${now.g}"><p><span>不可能</span><output>${now.g}%</output><span>一定是他</span></p></div><div class="row mid"><button type="button" class="main" id="go">就这样</button></div>`
  const s = $("#g", host); s.oninput = () => { now.g = +s.value; $(".gauge output", host).textContent = s.value + "%" }
  $("#go", host).onclick = () => { now.at = 1; second() }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), q = alarm(g ? g.line : lineFor(0.8, GAP)), one = q.got > 0.05 ? r0(q.called / q.got) : null, show = pct(q.right, q.right < 0.1 ? 1 : 0)
  host.innerHTML = `<h2>${g ? `你叫走 ${r0(q.called)} 个人，里头真拿了的 ${many(q.got)} 个` : "机器很准，可是叫走的人多半是冤枉的"}</h2>${g ? `<p class="reveal">你猜响了的人里有 ${g.g}% 真的拿了。照你画的线，是 ${show}。</p>` : ""}<div class="wide" id="f"></div><p class="lead">一个小点是一个人。橙的是被冤枉的，绿圆点是抓到的，空心圈是放过的。${one ? `平均 ${one} 个被叫走的人里，才有一个真的拿了。` : ""}这一万个人是按公式摆的，不是真人。</p><h3>美国的专家算过两条线</h3><div class="vill"><div><b>松一点</b><p class="a">十个抓到 8 个</p><p class="b">冤枉 1598 个</p></div><div><b>紧一点</b><p class="a">十个抓到 2 个</p><p class="b">冤枉 39 个</p></div></div><p class="lead">${tag("math")} 国家研究委员会 2003 年的报告，用的准头还是往好里估的。没有哪条线两样都好。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再画一次线" : "先去画一条线"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#f", host), ctx, (w) => plot(w, Math.min(w, 560) + 8, field(w, q.got, q.hurt), `抓到 ${many(q.got)} 个，冤枉 ${r0(q.hurt)} 个`))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((x) => x.id !== "meter"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const wave = (p, x, y, k, c) => p.ink(poly(...Array.from({ length: 13 }, (_, i) => [x + i * 11, y + (i % 2 ? -1 : 1) * (i > 2 && i < 10 ? k : 5)])), c + " bold")
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="机器量的是紧张。拿了饼干的人紧张，没拿的人怕被冤枉，也紧张">
  ${part("a", (p) => { p.wash(disc(110, 190, 28, 60), "a"); man(p, 110, 254, 116, "a bold"); p.text(110, 284, "拿了", "m a") })}${part("b", (p) => { p.wash(disc(370, 190, 28, 60), "b"); man(p, 370, 254, 116, "b bold"); p.text(370, 284, "没拿", "m b") })}
  ${part("ta", (p) => { p.ink(rect(24, 78, 172, 44) + poly([96, 122], [104, 136], [118, 122]), "a"); p.text(110, 108, "怕露馅", "m a") })}${part("tb", (p) => { p.ink(rect(284, 78, 172, 44) + poly([356, 122], [364, 136], [378, 122]), "b"); p.text(370, 108, "怕被冤枉", "m b") })}
  ${part("wa", (p) => wave(p, 44, 44, 20, "a"))}${part("wb0", (p) => wave(p, 304, 44, 5, "b"))}${part("wb", (p) => wave(p, 304, 44, 20, "b"))}
  ${part("q", (p) => { p.ink(rect(196, 142, 90, 60), "bold"); p.text(241, 168, "饼干是", "m"); p.text(241, 192, "什么味？", "m") })}<text class="m" id="k" x="240" y="288"></text></svg>`
function pose(t, q) {
  const Q = fade(t, 18.4, 19)
  put(q, "a", 0, 0); put(q, "b", 0, 0); put(q, "ta", 0, 0, fade(t, 2.6, 3.2, 17.6)); put(q, "tb", 0, 0, fade(t, 10, 10.6, 17.6)); put(q, "wa", 0, 0, fade(t, 1, 1.6)); put(q, "wb", 0, 0, fade(t, 11, 11.8, 18)); put(q, "wb0", 0, 0, Math.max(fade(t, 1, 1.6, 10.6), fade(t, 18.8, 19.4))); put(q, "q", 0, 0, Q)
  q("#k").textContent = t > 11.8 && t < 18 ? "线跳得一样" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>机器量的是说谎，还是紧张？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>换一种问法：问一件只有拿了的人才知道的小事。比如饼干是什么味，给五个答案。</p><p>没拿的人再紧张，对五个答案也一样紧张，不会偏偏在对的那个上跳起来。拿了的人会。</p><p>${tag("data")} 实验室里，这种问法隔得很开：手心出汗这一项，差 1.55 格。它量的是「认不认得」，不是「有没有说谎」。</p><p>${tag("open")} 麻烦在于，案子里的细节常常早就传开了，大家都认得。</p>`)}`
  player($("#film", host), ctx, { dur: 26, svg: film(), tick: pose, marks: [{ t: 0, cap: "机器记下心跳、呼吸和手心的汗。它听不懂谎话。" }, { t: 2.4, cap: "第一种解释：拿了的人怕露馅，一问就紧张，线就跳。" }, { t: 9.6, cap: "第二种解释：没拿的人怕被冤枉，也紧张，线也跳。" }, { t: 18, cap: "想分开它们，就问一件只有拿了的人才知道的事。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let c = lineFor(0.8, GAP), bad = 10, A = 0.9, r = 0.8, s = 0.67
  const move = (w) => { const q = alarm(c); return plot(w, 252, hills(w, c) + T(w / 2, 204, `抓到 ${many(q.got)} 个，冤枉 ${many(q.hurt)} 个`, "hand xl") + T(w / 2, 238, `被叫走的里头 ${pct(q.right)} 真拿了`, "hand b"), `抓到 ${many(q.got)}，冤枉 ${many(q.hurt)}，被叫走的里头 ${pct(q.right)}`) }
  const share = (w) => { const q = alarm(lineFor(0.8, GAP), { bad }), l = 14, W = w - 28; return plot(w, 226, T(l, 26, `一万个人里 ${bad} 个拿了`, "hand", "start") + `<rect class="bar b" x="${l}" y="40" width="${W}" height="42"/><rect class="bar a" x="${l}" y="40" width="${Math.max(2, W * q.right).toFixed(1)}" height="42"/>` + T(l, 106, "绿：真拿了", "hand a", "start") + T(l + W, 106, "橙：冤枉的", "hand b", "end") + T(w / 2, 158, `响了的，${pct(q.right, q.right < 0.1 ? 1 : 0)} 真拿了`, "hand xl") + T(w / 2, 196, `抓到 ${r0(q.got)} 个，冤枉 ${r0(q.hurt)} 个`, "hand soft"), `${bad} 个拿了，响了的 ${pct(q.right, q.right < 0.1 ? 1 : 0)} 真拿了`) }
  const better = (w) => { const d = gapOf(A), q = alarm(lineFor(0.8, d), { d }); return plot(w, 252, hills(w, lineFor(0.8, d), d) + T(w / 2, 204, `准头 ${A.toFixed(2)}，十个抓到 8 个`, "hand") + T(w / 2, 238, `还是冤枉 ${r0(q.hurt)} 个`, "hand xl b"), `准头 ${A.toFixed(2)}：抓到 8 个，冤枉 ${r0(q.hurt)} 个，${pct(q.right)}`) }
  const again = (w) => { const t = lineFor(0.8, GAP), h = 9990 * twice(t, r), g = 10 * twice(t - GAP, r); return rows(w, [{ name: "只测一次，冤枉的人", v: 1657, c: "soft", say: "1657" }, { name: "两次都响才算，两次毫不相干", v: 275, c: "a", say: "275" }, { name: "两次都响才算，照你拖的", v: h, c: "b", say: r0(h) + "" }], { min: 0, max: 2000, ticks: [0, 500, 1000, 1500, 2000], show: (v) => v, axis: "冤枉几个人", label: `相关 ${r.toFixed(2)}：两次都响，冤枉 ${r0(h)} 个，抓到 ${g.toFixed(1)} 个` }) }
  const chosen = (w) => { const n = 300, F = r0(n * s), U = n - F, a = F * 0.3, b = U * 0.1, l = 14, W = w - 28, bar = (y, name, x, k, cls) => T(l, y - 8, name, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="24"/><rect class="bar ${cls}" x="${l}" y="${y}" width="${(W * x).toFixed(1)}" height="24"/>` + T(l + W, y - 8, k, "hand " + cls, "end"); return plot(w, 230, bar(36, "真的抓得到几成", F / n, pct(F / n, 0), "a") + bar(104, "论文里看起来", seenAs(F / n, 3), pct(seenAs(F / n, 3), 0), "b") + T(w / 2, 172, `响了的 ${F} 人里 ${r0(a)} 个后来认了`, "hand") + T(w / 2, 202, `没响的 ${U} 人里 ${r0(b)} 个认了`, "hand"), `真的 ${pct(F / n, 0)}，看起来 ${pct(seenAs(F / n, 3), 0)}`) }
  const lab = (w) => rows(w, [{ name: "实验室里的 52 组，正中间", v: 0.86, lo: 0.81, hi: 0.91, c: "a", say: "0.86" }, { name: "真的案子里的 7 组，正中间", v: 0.89, lo: 0.711, hi: 0.999, c: "b", say: "0.89" }], { min: 0.5, max: 1, ticks: [0.5, 0.75, 1], show: (v) => v, axis: "准头，0.5 是瞎蒙", label: "实验室 0.86，真案子 0.89" })
  const figs = [move, share, better, again, chosen, lab]
  const steps = [
    { f: "一条线，两种错", s: `${tag("math")} 线往左，抓到的多，冤枉的也多。线往右，冤枉的少，放过的又多。用的是同一条线，所以两样不能一起变好。`, side: slide("c", "响的线", -1, 4, 0.01, 0.97, "0.97") },
    { f: `真 : 冤 = 4.8 × ${frac("拿了的", "没拿的")}`, s: `${tag("math")} 响一声，把赔率乘 4.8（80% 比 16.6%）。可是一开头就是 10 比 9990，乘完还是小得可怜。同一台机器，换成两个人里一定有一个，响了就有 83%。不是机器坏，是十个人太少。`, side: slide("bad", "一万个人里几个拿了", 10, 5000, 10, 10, "10") },
    { f: "把机器做得更好呢？", s: `${tag("math")} 准头推到 0.99，好得没人见过，抓到 8 个还要冤枉 72 个。要找的人越少，要的准头就越吓人。`, side: slide("A", "机器的准头", 0.6, 0.99, 0.01, 0.9, "0.90") },
    { f: "那就测两次？", s: `${tag("math")} 两次要是毫不相干，冤枉的人从 1657 掉到 275。可是爱紧张的人，第二次还是紧张。两次越像，第二次就越没用。查一件不相干的事，比再测一遍强。`, side: slide("r", "两次有多像", 0, 1, 0.05, 0.8, "0.80") },
    { f: "真案子里的准头，为什么要打折", s: `${tag("math")} 怎么知道他真的做了？多半靠他后来认了。可是机器响了，才会接着追问他。做了却没响的，没人问，也就没被算成「机器漏了」。报告里的例子：真的只抓得到 67%，论文里看着像 86%。`, side: slide("s", "真的抓得到几成", 0.1, 0.95, 0.01, 0.67, "67%") },
    { f: "现在还不清楚的", s: `${tag("open")} 57 份够格的研究，质量多半不高。2019 年有人回头再查，说十几年来没什么变化；做测谎的人不同意。大家比较一致的是：问一件具体的事，比瞎蒙好；拿来筛一大群人，靠不住。` },
  ]
  host.innerHTML = `<h2>九成准的机器，为什么叫错那么多人</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), two = (v) => v.toFixed(2)
  drag(host, "c", (v) => { c = v; redraw() }, two); drag(host, "bad", (v) => { bad = v; redraw() }); drag(host, "A", (v) => { A = v; redraw() }, two); drag(host, "r", (v) => { r = v; redraw() }, two); drag(host, "s", (v) => { s = v; redraw() }, (v) => pct(v, 0))
  exercise($("#ex", host), { q: "一千个人里 10 个拿了。机器抓得到 80%，没拿的也有 10% 会响。响了的人里，百分之几真的拿了？", unit: "%", ok: (v) => Math.abs(v - 7.48) < 0.6, right: "8 个对 99 个，8 ÷ 107 = 7.5%。", wrong: "拿了的里响 8 个。没拿的 990 个里响几个？" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>拿它筛一大群人，靠不住</h2><div class="verdict">${stamp("redo")}<div><p><b>「机器九成准，响了就九成是他」</b></p><p>${tag("math")} 两句话差得很远。要先问一共有几个人真的拿了。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「测谎机比瞎蒙好」</b></p><p>${tag("data")} 问的是一件具体的事，实验室里是这样。真案子里有多准，说不清，多半被高估了。</p></div></div>${src(["美国国家研究委员会 2003，《测谎仪和识破谎言》。读了总结和讲证据的两章，大部分读完。8 和 1598、2 和 39 是报告里的表。", "你拖的那条线用两座一样宽的山算，抓到八个时冤枉 1657 个，和报告的 1598 差一点，因为报告用的山形不同。", "Iacono 和 Ben-Shakhar 2019，回头查那份报告。只读了摘要和介绍。", "问「只有他知道的事」：Meijer 等 2014，只读了摘要。", "这里不讲怎么通过测谎。各地能不能用、能不能当证据，规矩不同。"])}`
}

export default {
  id: "meter",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看见「准确率九成」，先问一万个人里有几个", art: (p) => { box(p, 40, 74); p.text(115, 56, "九成准！", "m b"); p.ink(arrow([206, 110], [252, 110]), "bold"); for (let i = 0; i < 60; i++) { const x = 276 + (i % 12) * 15, y = 62 + Math.floor(i / 12) * 24; if (i === 31) { p.wash(disc(x, y, 7), "a"); p.ink(oval(x, y, 7), "a bold") } else p.ink(oval(x, y, 4), [4, 9, 14, 22, 27, 38, 41, 50, 57].includes(i) ? "b bold" : "soft") } p.text(360, 202, "里头有几个？", "m a") }, text: "体检、门禁、查作弊的软件，都会说自己九成准。先问：要找的人一共有几个？越少见，响了越可能是冤枉。", note: "响了不等于有事，该做的是换一种办法再查一次。", ask: "机器能抓到 80%，冤枉 16.6%。一万人里只有十个真的拿了，响了的人里为什么不到 1% 是真的？", ans: "赔率从 10 比 9990 开始，响一声只乘 4.8，变成大约 8 比 1657。不是机器太差，是要找的人太少。" },
}
