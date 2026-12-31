// 小时候的依恋
import { fadeAway, rootLeft, BABY, band, tell, sameSide } from "./change.js"
import { rng } from "./kernel.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "infant")
const dots = (k, c = "b") => (w) => { const s = Math.min(26, (w - 8) / 20), l = (w - s * 20) / 2; return plot(w, s * 5 + 8, Array.from({ length: 100 }, (_, i) => D(l + ((i % 20) + 0.5) * s, 4 + (Math.floor(i / 20) + 0.5) * s, s * 0.34, i < 50 ? "soft" : i < k ? c : "off")).join(""), `一百个孩子，说中 ${k} 个，其中五十个瞎猜也能中`) }

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let got = null
  host.innerHTML = `<h2>看一百个孩子的小时候，说得中多少个大人？</h2><p class="lead">一岁时，看他们和照顾自己的人分开、再见面，是踏实还是不踏实。长大以后再问：和亲近的人在一起，踏不踏实。</p><div class="wide" id="c"></div><div class="gauge"><label for="g">只看一岁的记录，一百个里你猜说得中几个？瞎猜也能中五十个。</label><input id="g" type="range" min="50" max="100" step="1" value="50"><p><span>和瞎猜一样</span><output>拖一拖</output><span>全说中</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>猜好了</button></div><p class="note">说的是别人的一百个孩子。这一页不问你的小时候，也不给你打分。</p>`
  const go = chart($("#c", host), ctx, (w) => dots(got ?? 50)(w)), s = $("#g", host), set = () => { got = +s.value; $("output", host).textContent = `${got} 个`; $("#ok", host).disabled = false; go() }
  s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
  $("#ok", host).onclick = () => { addRun(S, save, { id: "infant", at: new Date().toISOString(), g: got }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const v = runs().at(-1)?.g, say = v == null ? "大约说中 59 个，比瞎猜多九个" : v > 66 ? "你猜多了：大约 59 个，只比瞎猜多九个" : v < 54 ? "你猜少了一点：大约 59 个，比瞎猜多九个" : "你猜得很近：大约 59 个，比瞎猜多九个"
  host.innerHTML = `<h2>${say}</h2><div class="wide" id="c"></div><p class="mark low">灰的五十个瞎猜也能中，橙的是小时候帮上的忙</p><div class="wide" id="r"></div><p class="lead">${tag("data")} 2002 年有人把跟了很多年的研究合起来，从一岁到十九岁，相关约 0.27。${tag("math")} 换成一百个人，就是 59 个左右。</p><p class="lead">有一项很有名，五十个人里说中了 72%。人少的时候，数字容易跳得高，也容易跳得低。</p><div class="row mid"><button type="button" class="plain" id="redo">${v == null ? "先去猜一猜" : "再猜一次"}</button></div>`
  chart($("#c", host), ctx, dots(59))
  chart($("#r", host), ctx, (w) => rows(w, [{ name: "瞎猜", v: 0.5, c: "soft" }, { name: "合起来，一岁到十九岁", v: sameSide(0.27), c: "b" }, { name: "最有名的那项，五十个人", v: 0.72, c: "a" }, ...(v == null ? [] : [{ name: "你猜的", v: v / 100, c: "soft" }])], { min: 0.4, max: 1, ticks: [0.5, 0.75, 1], gap: 48, label: `瞎猜 50%，合起来 59%，最有名的那项 72%${v == null ? "" : `，你猜 ${v}%`}` }))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="左边一个小孩，右边一个大人，中间一条长长的路">
  ${part("gr", (p) => p.ink(line(24, 224, 456, 224), "soft"))}
  ${part("kid", (p) => { man(p, 62, 222, 50, "a bold"); man(p, 98, 222, 96) })}${part("big", (p) => man(p, 420, 222, 104, "a bold"))}
  ${part("root", (p) => { p.ink(curve([62, 228], [120, 262], [240, 252], [340, 264], [420, 228]), "b fat"); p.ink(line(160, 256, 150, 274) + line(260, 254, 268, 274) + line(330, 262, 322, 280), "b bold") })}
  ${[0, 1, 2, 3, 4, 5, 6].map((i) => part("f" + i, (p) => { p.wash(disc(146 + i * 36, 210, 9, 5), "a"); p.ink(oval(146 + i * 36, 210, 9, 5), "a") })).join("")}
  ${part("mid", (p) => { man(p, 220, 222, 78, "b"); man(p, 300, 222, 92, "b") })}
  ${["1 年", "3 年", "5 年", "18 年"].map((s, i) => `<text class="m" id="y${i}" x="${[150, 220, 290, 420][i]}" y="96">${s}</text><text class="m b" id="v${i}" x="${[150, 220, 290, 420][i]}" y="70">${BABY[i][1]}</text>`).join("")}
  <text class="m b" id="q1" x="240" y="30">底下一直有个根</text><text class="m a" id="q2" x="240" y="30">一年一年，慢慢忘掉</text><text class="m" id="q3" x="240" y="30">隔得更久，再量一次</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.6), C = fade(t, 17.6, 18.2), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  put(q, "gr", 0, 0); put(q, "kid", 0, 0); put(q, "big", 0, 0); put(q, "root", 0, 0, A); put(q, "mid", 0, 0, 0)
  for (let i = 0; i < 7; i++) put(q, "f" + i, 0, 0, B * fade(t, 11 + i * 0.4) * 0.72 ** i)
  for (let i = 0; i < 4; i++) { op("y" + i, C * fade(t, 18.4 + i * 0.8)); op("v" + i, C * fade(t, 18.4 + i * 0.8)) }
  op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是一直有个根，还是慢慢忘掉了？</h2><div id="film"></div>${fold("那中间的人和事呢", `<p>有一项从婴儿跟到三十岁上下的研究，705 个人。小时候和爸妈的关系，能解释长大以后差别的约 3%；和朋友要好不要好，说「愿不愿意靠近人」，能解释一成左右。</p><p>后来遇到的人，一直在往这本账上写字。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "一岁时踏实的孩子，长大以后，还有一点像。" }, { t: 3.6, cap: "第一种解释：最早那几年扎了一个根，后来怎么长，根都在。" }, { t: 10.2, cap: "第二种解释：每过一年，新的经历盖上一层，早年的慢慢淡了。" }, { t: 17.4, cap: "怎么分？隔得更久再量。有根的会停在一个数上，慢慢忘的会一直掉到零。" }, { t: 23, cap: "合起来的数：0.32、0.35、0.67，隔十八年是 0.27。没有一直往下掉。" }, { t: 28, cap: "看着像有根。可是每项研究只有四十来人，这句话还不牢。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let k = 0.9, b = 0.3, n = 40
  const axis = (w, H = 244) => { const l = 42, r = w - 16, y0 = 196; return { H, l, r, y0, x: (t) => l + (t / 30) * (r - l), y: (v) => y0 - ((v + 0.2) / 1.2) * (y0 - 12) } }
  const bones = (g) => L(g.l, 12, g.l, g.y0) + L(g.l, g.y(0), g.r, g.y(0)) + [0, 0.5, 1].map((v) => T(g.l - 6, g.y(v) + 5, v, "soft", "end")).join("") + [0, 5, 18, 30].map((t) => T(g.x(t), g.y0 + 22, t, "soft", t === 30 ? "end" : "middle")).join("") + T(g.r, g.y0 + 42, "离一岁几年", "soft", "end")
  const path = (g, f, c) => P(Array.from({ length: 61 }, (_, i) => [g.x(i / 2), g.y(f(i / 2))]), c)
  const both = (w) => { const g = axis(w); return plot(w, g.H, bones(g) + path(g, (t) => fadeAway(t, k), "a bold") + path(g, (t) => rootLeft(t, b), "b bold") + BABY.map(([t, v]) => D(g.x(t), g.y(v), 6)).join("") + T(g.r, g.y(rootLeft(30, b)) - 10, "有根", "hand b", "end") + T(g.r, g.y(fadeAway(30, k)) - (k > 0.96 ? -12 : 20), "慢慢忘", "hand a", "end"), `隔十八年：慢慢忘 ${fadeAway(18, k).toFixed(2)}，有根 ${rootLeft(18, b).toFixed(2)}，研究 0.27`) }
  const fog = (w) => { const g = axis(w), e = BABY.map(([t, v]) => band(v, n)); return plot(w, g.H, bones(g) + path(g, (t) => fadeAway(t), "a") + path(g, (t) => rootLeft(t), "b") + BABY.map(([t, v], i) => L(g.x(t), g.y(e[i][0]), g.x(t), g.y(e[i][1]), "bold") + D(g.x(t), g.y(v), 6)).join(""), `每个点 ${n} 人，十八年那点的范围 ${e[3][0].toFixed(2)} 到 ${e[3][1].toFixed(2)}`) }
  const need = (w) => { const m = tell(0.3, 0.15), l = 16, r = w - 60; return plot(w, 150, [["一项研究，通常多少人", 40, "a"], ["要分开这两种说法", m, "b"]].map(([s, v, c], i) => { const y = 26 + i * 64, d = (v / 320) * (r - l); return T(l, y, s, "hand", "start") + `<rect class="bar ${c}" x="${l}" y="${y + 10}" width="${d.toFixed(1)}" height="22"/>` + T(l + d + 8, y + 27, Math.round(v), "hand", "start") }).join(""), `通常 40 人，要分开得约 ${Math.round(m)} 人`) }
  const share = (w) => rows(w, [{ name: "和爸妈的关系，说各种关系里踏不踏实", v: 0.03, c: "a", say: "约 3%" }, { name: "和朋友的关系，说怕不怕被丢下", v: 0.02, c: "b", say: "2%" }, { name: "和朋友的关系，说愿不愿意靠近人", v: 0.09, c: "b", say: "9%" }], { max: 0.4, ticks: [0, 0.2, 0.4], gap: 54, label: "和爸妈的关系约 3%，和朋友的关系 2% 和 9%" })
  const figs = [both, fog, need, share, fog]
  const steps = [
    { f: "忘：0.9<sup>t</sup><br>有根：b + (1 − b) × 0.7<sup>t</sup>", s: `${tag("math")} 青线每年剩九成，十八年后 0.15，再久就到零。橙线会停在 b 上不再往下。头几年两条都在掉，差不多，隔得久了才分得开。黑点是研究里的数。三个参数是举例用的，自己拖拖看哪条更靠近点。`, side: slide("k", "忘：每年剩下几成", 0.8, 1, 0.01, 0.9, "0.90") + slide("b", "根有多深 b", 0, 0.6, 0.02, 0.3, "0.30") },
    { f: "四十个人，点会晃多宽", s: `${tag("math")} 那些研究的人数，中间那个只有 40。隔十八年的 0.27，范围从 ${band(0.27, 40)[0].toFixed(2)} 一直到 ${band(0.27, 40)[1].toFixed(2)}，两条线都装得下。把人数拖到三百，竖线才短到能挑一条。`, side: slide("n", "一项研究多少人", 20, 400, 10, 40) },
    { f: `要多少人 = ( ${"2.8 ÷ 两条线的距离"} )² + 3`, s: `${tag("math")} 两条线在十八年处是 0.30 和 0.15。先把相关换成 atanh，距离约 0.16；2.8 是 1.96 加 0.84，保证八成机会分得开。算出来约 ${Math.round(tell(0.3, 0.15))} 人，是平常的八倍。跟踪一群婴儿到成年，凑这么多人很难。` },
    { f: "3% 是多大", s: `${tag("data")} 2025 年那项从婴儿跟到三十岁上下，705 人。和爸妈的关系约解释 3%。${tag("math")} 开根号是 0.17，换成一百个人，说中 ${Math.round(sameSide(Math.sqrt(0.03)) * 100)} 个，瞎猜是 50。和朋友的关系，对「愿不愿意靠近人」更管用一点。剩下九成，是别的。` },
    { f: "现在还不清楚的", s: `${tag("open")} 2002 年的汇总觉得有根。2013 年另一次更大的，127 篇、两万多份，隔了十五年以上就看不出稳定了。量法也换过：一岁看的是动作，长大以后是自己填问卷，两把尺子未必量的是同一样东西。` },
  ]
  host.innerHTML = `<h2>慢慢忘掉，还是一直有个底</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), two = (v) => v.toFixed(2)
  drag(host, "k", (v) => { k = v; redraw() }, two); drag(host, "b", (v) => { b = v; redraw() }, two); drag(host, "n", (v) => { n = v; redraw() })
  exercise($("#ex", host), { q: "按「慢慢忘」那条，每年剩九成。十年以后还剩多少？", ok: (v) => Math.abs(v - 0.349) < 0.012 || Math.abs(v - 34.9) < 1.2, right: "0.9 的十次方，约 0.35。", wrong: "0.9 连乘十次，不是 1 减去十个 0.1。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>有一点关系，只占很小一块</h2><div class="verdict">${stamp("cond")}<div><p><b>「小时候的关系，会留下一点」</b></p><p>${tag("data")} 从一岁到十九岁约 0.27，从小到三十岁约 3%。隔得越久越淡，留不留得住，几次汇总说法不一样。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「童年决定你怎么爱人」</b></p><p>${tag("data")} 就算照最高的数算，还有九成多说的是别的：后来的朋友、伴侣、运气，还有量不准。那五十个人里，家里出过大变故的，将近一半后来变了样；没出过的，也有两成变了。</p></div></div><p class="lead">所以别拿它给谁下结论，包括自己。要是过去的事现在还压着你，找一个信得过的人或者专业的人聊聊，那是另一回事，也值得。</p>${src(["Fraley 2002，只读到摘要和注释。隔一年 0.32、隔三年 0.35、隔五年 0.67、隔十八年 0.27，隔五年那个为什么这么高，作者也说不清。", "Waters 等 2000，五十个美国中产家庭的孩子，只读了摘要。", "Pinquart 等 2013，只读了摘要。", "Dugan 等 2025，705 人，读了大部分。「小时候」是从半岁到十五岁合起来的，不只一岁。大多是白人，学历偏高。扣掉家境以后，有些关系就不见了。", "「说中几个」是用相关按正态分布换算的。"])}`
}

export default {
  id: "infant",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "小时候有影响，不是判决书", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 70, 204, 50, "a bold"); p.ink(curve([92, 196], [160, 168], [230, 188], [300, 158], [366, 190]), "soft dash"); [[150, 78], [220, 92], [292, 84]].forEach(([x, h], i) => man(p, x, 160 + (i % 2) * 14, h * 0.7, "b")); man(p, 400, 204, 116, "a bold"); p.ink(rect(40, 28, 116, 56), "soft bold"); p.text(98, 62, "判决书", "m"); p.ink(line(46, 82, 150, 32), "b fat") }, text: "听到「你这样是因为童年」，可以这样回：也许有一点，后来的人也在改写它。想要踏实一点的关系，从现在身边一个靠得住的人开始，多见一面。", note: "「朋友更管用一点」来自那 705 个人，「多见一面」是我的建议。", ask: "两条线头几年差不多，为什么要隔很多年再量才分得开？", ans: "慢慢忘的一直往零走，有根的会停在一个数上。头几年两条都在掉，要等一条停下来，才看得出差别。" },
}
