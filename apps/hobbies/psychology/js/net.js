// 一个根，还是一张网
import { tied, direct, push } from "./dig.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, h, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "net")
const SIX = ["爱聚会", "话多", "朋友多", "精力好", "爱笑", "常约人"]
const ring = (i, n = 6, R = 84) => { const a = -Math.PI / 2 + (i / n) * 2 * Math.PI; return [150 + R * 1.18 * Math.cos(a), 128 + R * Math.sin(a)] }
const TIE = 0.49
let now = null
// 一台机器：六样东西围一圈。lift 是每样抬高多少，inside 是掀开布以后看见的
const rig = (lift, inside = "", live = true) => { const c = [150, 128], pt = SIX.map((_, i) => ring(i)); return `<svg class="plot rig" viewBox="0 0 300 262" focusable="false" ${live ? "" : 'role="img"'} aria-label="${SIX.map((s, i) => `${s} ${lift[i] ? "+" + lift[i].toFixed(2) : "0"}`).join("，")}">` + (inside === "root" ? pt.map((p) => L(...c, ...p, "b bold")).join("") + D(...c, 20, "b") + T(150, 134, "根", "paper") : inside === "net" ? pt.map((p, i) => pt.slice(i + 1).map((q) => L(...p, ...q, "a")).join("")).join("") : `<circle class="cloth" cx="150" cy="128" r="42"/>` + T(150, 137, "？", "hand xl")) + pt.map(([x, y], i) => { const v = lift[i] ?? 0; return `<g ${live ? `role="button" tabindex="0" data-i="${i}" aria-label="把${SIX[i]}往上推一格"` : ""}><circle class="under" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="27"/><circle class="node ${v ? "on" : ""}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(27 + v * 10).toFixed(1)}"/>${T(x, y + (v ? -1 : 5), SIX[i], "")}${v ? T(x, y + 16, "+" + v.toFixed(2), "b") : ""}</g>` }).join("") + "</svg>" }
const after = (kind, i) => SIX.map((_, j) => (j === i ? 1 : kind === "net" ? push(direct(TIE, 6), 6) : 0))

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= { net: Math.random() < 0.5 ? 0 : 1, at: [-1, -1], pushed: [0, 0] }
  host.innerHTML = `<h2>两台机器平时一模一样，哪台里面是一张网？</h2><p class="lead">一台，有一个根同时带着六样；另一台，六样互相拉着。平时看，两台的六样都一起起落，两两相关都是 0.49。点一样，把它往上推一格，看看别的动不动。</p><div class="pairs rigs">${["甲", "乙"].map((n, k) => `<div><b>${n}</b><div data-k="${k}"></div></div>`).join("")}</div><p class="mark" id="say" aria-live="polite">两台都推一推，再选</p><div class="either four1"><button type="button" data-v="0" disabled>甲是网</button><button type="button" data-v="1" disabled>乙是网</button></div>`
  const show = (k) => { const box = $(`[data-k="${k}"]`, host), i = now.at[k]; box.innerHTML = rig(i < 0 ? [] : after(k === now.net ? "net" : "root", i)); $$("[data-i]", box).forEach((g) => { const go = () => { now.at[k] = +g.dataset.i; now.pushed[k]++; show(k); $(`[data-k="${k}"] [data-i="${g.dataset.i}"]`, host).focus({ preventScroll: true }); $("#say", host).textContent = `${"甲乙"[k]}：把「${SIX[now.at[k]]}」推上去，别的${k === now.net ? "都跟着动了" : "一动没动"}`; ready() }; g.onclick = go; g.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go() } } }) }
  const ready = () => $$("[data-v]", host).forEach((b) => (b.disabled = !now.pushed[0] || !now.pushed[1]))
  show(0); show(1); ready()
  $$("[data-v]", host).forEach((b) => (b.onclick = () => { addRun(S, save, { id: "net", at: new Date().toISOString(), g: +b.dataset.v, net: now.net, n: now.pushed[0] + now.pushed[1] }); now = null; ctx.go(2) }))
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), win = g && g.g === g.net, net = g ? g.net : 1
  host.innerHTML = `<h2>${!g ? "光看分不开，推一推才知道" : win ? "你找到了那张网" : "正好反了，跟着动的那台才是网"}</h2><div class="pairs rigs">${[0, 1].map((k) => `<div><b>${"甲乙"[k]}，${k === net ? "一张网" : "一个根"}</b>${rig([], k === net ? "net" : "root", false)}</div>`).join("")}</div><p class="lead">根的那台，推「话多」，根没动，所以别的都不动。网的那台，推「话多」，话多拉着朋友多，朋友多又拉着爱聚会，全跟着起来。</p><p class="lead">${g ? `你推了 ${g.n} 下就看出来了。` : ""}可是不许推、只许看的话，两台机器吐出来的数字一模一样。几十年里，性格研究大多只看，没推。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "换两台再猜" : "先去推一推"}</button></div>`
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const V = [[96, 110], [96, 220], [220, 74], [220, 256]].map(([x, y]) => [x + 82, y - 4])
function film() {
  const nodes = (p) => V.forEach(([x, y]) => { p.wash(disc(x, y, 25), "cover"); p.wash(disc(x, y, 24), "a"); p.ink(oval(x, y, 25), "a bold") }), word = ["爱聚会", "话多", "朋友多", "常约人"]
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="四样表现，先由一个根带着，再互相拉着，最后推其中一样">
  ${part("root", (p) => { V.forEach(([x, y]) => p.ink(line(400, 164, x + 24, y), "b bold")); p.wash(disc(400, 164, 29), "cover"); p.wash(disc(400, 164, 28), "b"); p.ink(oval(400, 164, 29), "b fat") })}
  ${part("web", (p) => V.forEach((a, i) => V.slice(i + 1).forEach((b) => p.ink(line(...a, ...b), "a bold"))))}
  ${part("nod", nodes)}
  ${V.map(([x, y], i) => `<text class="m" id="w${i}" x="${x}" y="${y + 6}" style="font-size:15px">${word[i]}</text>`).join("")}
  ${part("hand", (p) => { man(p, 56, 262, 92, "b bold"); p.ink(arrow([84, 214], [146, 216]), "b fat") })}
  <text class="m" id="rt" x="400" y="170">外向</text>
  <text class="m b" id="q1" x="240" y="34">底下有一个根，叫外向</text><text class="m a" id="q2" x="240" y="34">没有根，几样互相拉着</text><text class="m" id="q3" x="240" y="34">只推「话多」，看别的动不动</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.6, 18.2), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  put(q, "nod", 0, 0); put(q, "root", 0, 0, A); op("rt", A); put(q, "web", 0, 0, Math.max(B, C * 0.35)); put(q, "hand", C * 8 * Math.sin(Math.max(0, t - 18) * 3), 0, C); op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>话多、爱聚会、朋友多，是一个根带着，还是互相拉着？</h2><div id="film"></div>${fold("这和「外向」这个词有什么关系", `<p>要是有根，「外向」就是脑子或身体里的一样东西，它让你又话多又爱聚会。</p><p>要是一张网，「外向」只是一个名字，指的是这几样老缠在一起。爱聚会，于是认识人多，于是老被人约，于是更爱聚会。没有哪一个叫外向。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "话多的人，往往也爱聚会、朋友多。为什么它们老在一起？" }, { t: 3.6, cap: "第一种解释：底下有一个根，叫外向。它一高，四样一起高。" }, { t: 10.2, cap: "第二种解释：没有根。聚会多就认识人多，认识人多就老被约。" }, { t: 17.2, cap: "怎么分？只推其中一样，让一个人每天多说几句话，别的不管。" }, { t: 22, cap: "别的也跟着变，像网。一点没变，像根。" }, { t: 27, cap: "听着简单，真做很难：推「话多」的时候，你很难保证没碰到别的。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let l = 0.7, p = 4, on = 0
  const grid = (w) => { const r = tied(l), s = Math.min(46, (w - 90) / 4), x0 = (w - 4 * s) / 2 + 20, w4 = ["聚会", "话多", "朋友", "约人"]; return plot(w, 4 * s + 74, w4.map((n, i) => T(x0 + (i + 0.5) * s, 18, n, "soft") + T(x0 - 8, 30 + (i + 0.6) * s, n, "soft", "end") + w4.map((_, j) => `<rect class="bar ${i === j ? "off" : "b"}" x="${(x0 + j * s + 1.5).toFixed(1)}" y="${(26 + i * s + 1.5).toFixed(1)}" width="${(s - 3).toFixed(1)}" height="${(s - 3).toFixed(1)}" style="opacity:${i === j ? 0.3 : (0.18 + 0.82 * r).toFixed(2)}"/>` + T(x0 + (j + 0.5) * s, 26 + (i + 0.6) * s, i === j ? 1 : r.toFixed(2), r > 0.45 && i !== j ? "paper" : "hand")).join("")).join("") + T(w / 2, 4 * s + 62, `根带得越紧，两两相关 ${l.toFixed(2)}² = ${r.toFixed(2)}`, "hand b"), `每样和根的相关 ${l.toFixed(2)}，两两相关 ${r.toFixed(2)}`) }
  const held = (w) => { const d = direct(TIE, p), H = 248, cx = w / 2, cy = 112, R = 84, pt = Array.from({ length: p }, (_, i) => { const a = -Math.PI / 2 + (i / p) * 2 * Math.PI; return [cx + R * 1.2 * Math.cos(a), cy + R * Math.sin(a)] }); return plot(w, H, pt.map((a, i) => pt.slice(i + 1).map((b) => `<path class="ln a" style="stroke-width:${(d * 16).toFixed(1)}" d="M${a.map((v) => v.toFixed(1)).join(" ")}L${b.map((v) => v.toFixed(1)).join(" ")}"/>`).join("")).join("") + pt.map((a) => D(...a, 9, "b")).join("") + T(w / 2, 236, `每两样之间，直接连着的还剩 ${d.toFixed(3)}`, "hand b"), `${p} 样，两两相关 0.49，按住别的以后剩 ${d.toFixed(3)}`) }
  const pushes = (w) => { const x = [0.5, 0.49, 0.49, 0.49], l0 = 16, r0 = w - 62; return plot(w, 210, [["网：推一样 1 格，别的动", push(direct(TIE, 4), 4), "a"], ["根：推一样 1 格，别的动", 0, "b"], ["根：直接推根 1 格，每样动", l, "b"]].map(([n, v, c], i) => { const y = 24 + i * 62, d = v * (r0 - l0); return T(l0, y, n, "hand", "start") + `<rect class="bar off" x="${l0}" y="${y + 10}" width="${r0 - l0}" height="24"/><rect class="bar ${c}" x="${l0}" y="${y + 10}" width="${Math.max(0, d).toFixed(1)}" height="24"/>` + T(r0 + 8, y + 28, v.toFixed(2), "hand " + c, "start") }).join(""), `网里推一样，别的动 0.49；根那边推一样，别的动 0；直接推根，每样动 ${l.toFixed(2)}`) }
  const luck = (w) => { const c = 17, s = Math.min(22, (w - 12) / c), l0 = (w - c * s) / 2; return plot(w, 9 * s + 66, Array.from({ length: 153 }, (_, i) => `<rect class="bar ${i < 99 ? "b" : "off"}" x="${(l0 + (i % c) * s + 1.5).toFixed(1)}" y="${(Math.floor(i / c) * s + 1.5).toFixed(1)}" width="${(s - 3).toFixed(1)}" height="${(s - 3).toFixed(1)}"/>`).join("") + T(w / 2, 9 * s + 28, "153 条线，99 条和碰巧不一样", "hand b") + T(w / 2, 9 * s + 54, "54 条，和碰巧分不开", "hand"), "一百五十三条线里，五十四条和碰巧分不开") }
  const figs = [grid, held, pushes, luck, held]
  const steps = [
    { f: "两两相关 = 0.7 × 0.7 = 0.49", s: `${tag("math")} 每样和根的相关是 0.7，两样之间没有直接连着，也会算出 0.49。所以看见两样东西老在一起，不能说它们互相有关系：可能都是被同一个根带的。`, side: slide("l", "每样和根有多紧", 0.1, 0.95, 0.05, 0.7, "0.70") },
    { f: `按住别的，还剩 ${frac("r", "1 + (p − 2) × r")}`, s: `${tag("math")} 把别的几样都按住不动，再看这两样，四样时剩 0.247。一张两两连着 0.247 的网，算出来的相关表也全是 0.49，一格不差。区别在后头：真是一个根，你收进来的样数越多，线会越细，一直细到没有。真是一张网，该在的线一直在。拖拖看。`, side: slide("p", "收进来几样 p", 3, 20, 1, 4) },
    { f: "看不出来，就推一推", s: `${tag("math")} 网里推一样 1 格，力气绕几圈，别的各动 0.49。根那边推同一样，别的一格不动，要推到根才会一起动。同一张相关表，两种结局。这就是为什么「只看」和「动手」是两回事。` },
    { f: "网上的线，三成五和碰巧分不开", s: `${tag("data")} 2017 年有人检查了一张网，18 样、153 条线，54 条和碰巧分不开。那张网画的是心理上难受的表现，不是性格，可是画法一样。网好看，不等于每条线都真。` },
    { f: "现在还不清楚的", s: `${tag("open")} 2012 年有人拿 500 个学生、240 道题，说一个根的模型套不上，提出了网。批评的人说网也没证明自己。也许两样都有一点：几个小根，底下再互相拉。这是现在的前沿，没有答案，留给你。` },
  ]
  host.innerHTML = `<h2>两个完全不同的故事，画出同一张表</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "l", (v) => { l = v; redraw() }, (v) => v.toFixed(2)); drag(host, "p", (v) => { p = v; redraw() })
  exercise($("#ex", host), { q: "三样东西，两两相关都是 0.5。按住第三样以后，前两样之间还剩多少？", ok: (v) => Math.abs(v - 0.3333) < 0.006, right: "0.5 ÷ (1 + 1 × 0.5) ≈ 0.33。", wrong: "p 是 3，所以分母是 1 + 1 × 0.5。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>还在争，这就是现在的前沿</h2><div class="verdict">${stamp("cond")}<div><p><b>「性格底下有一个根」</b></p><p>${tag("data")} 好用：五个维度猜得中朋友怎么看你、成绩好一点。可是好用不等于真有一样东西在那里。500 个学生的数据，五个根的模型套得并不好。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「性格是一张网」</b></p><p>${tag("data")} 说得通，画出来也好看。可是线有多少是真的、推一样别的会不会动，还很少有人真的试过。</p></div></div><p class="lead">爬到顶楼，第一层的问题又回来了：「性格有几个维度」，前提是真有那几个东西。二十四题，到这里是一个问号，不是句号。</p>${src(["Cramer 等 2012，读了大部分。500 个阿姆斯特丹的心理学新生，240 道题。", "Steinley 等 2017，读了。用的是另一批人的情绪问题数据，不是性格。", "两种模型在数学上可以互相翻译：van Bork 等，只读了摘要。「收得越多线越细」是我照算式推的，他们也拿类似的预测来分辨。", "两台机器和六样表现是我编的，每样都连、每条一样粗，真的网不会这么整齐。"])}`
}

export default {
  id: "net",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "想改一样，先推最好推的那一件", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); const q = [[200, 60], [300, 44], [392, 96], [340, 168], [232, 156]]; q.forEach((a, i) => q.slice(i + 1).forEach((b) => p.ink(line(...a, ...b), "a"))); q.forEach((a, i) => { p.wash(disc(...a, 21), "cover"); p.wash(disc(...a, 20), i === 4 ? "b" : "a"); p.ink(oval(...a, 21), i === 4 ? "b fat" : "a bold") }); man(p, 92, 204, 104, "b bold"); p.ink(arrow([122, 156], [204, 156]), "b fat") }, text: "觉得自己最近什么都不顺，别想着整个人重来。挑一件最容易动的，比如晚上早睡半小时，只推它，推一周。然后看看别的，比如白天的精神、对人的耐心，有没有跟着动。", note: "这是把「推一推」用在自己身上的小实验，是我的建议。一个人一周，说明不了是根还是网。", ask: "两样东西相关 0.49，能说改了一样，另一样就会跟着变吗？", ans: "不能。要是有个根同时带着它们，你改一样，另一样一动不动。得真的推一下才知道。" },
}
