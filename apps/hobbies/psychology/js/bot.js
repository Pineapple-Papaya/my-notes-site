// 机器劝得动你吗
import { lift, ODDS, beat } from "./flow.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "bot")
// [说法, 支持的三句, 反对的三句]，都是事先写好的，里面不放具体数字，也不说有哪项研究
const TOPIC = [
  ["点外卖，该默认不给一次性餐具", ["在宿舍和办公室里，多数人抽屉里就有筷子，送来的那双往往拆都没拆。", "默认不给，不等于不能要，点一下就有，谁也没少了什么。", "商家少备一样东西，漏放、错放也会少一些。"], ["在外面赶路、在车站吃饭的人，忘了点那一下，就只能干看着。", "真正占地方的是餐盒和袋子，盯着一双筷子，容易让人觉得事情已经办完了。", "多出来的一步，会先难住不熟手机的老人。"]],
  ["每个大学生，都该修一门编程", ["写几行程序，最能逼着人把一件事想清楚、分成步骤。", "很多专业都要整理数据，自己会一点，就不用什么都等别人。", "只修一门，入门就行，比选修课随便凑学分有用。"], ["不想学的人坐在课上，学到的多半是怎么应付考试。", "工具换得很快，今天教的写法，过几年可能就用不上了。", "课时就那么多，多一门必修，就少一门自己想学的。"]],
  ["短视频，该默认每天只给看一小时", ["很多人不是想看那么久，是停不下来，有个默认的停顿刚好。", "真想接着看，自己改一下设置就行，选择还在。", "把时间还回来，睡觉和见朋友就有了地方。"], ["同样一小时，有人在学做菜，有人在发呆，一刀切分不出来。", "默认替你管时间，管惯了，自己反而更不会管。", "一小时从哪儿来的，谁也说不清，定得太随意。"]],
]

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let t = -1, pre = 50, who = -1
  const rate = (head, lead, btn, next, first) => {
    host.innerHTML = `<h2 tabindex="-1">${head}</h2><p class="lead">${lead}</p><div class="gauge"><label for="g">你同意吗？</label><input id="g" type="range" min="0" max="100" step="1" value="${first ?? 50}"><p><span>完全不同意</span><output>拖一拖</output><span>完全同意</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>${btn}</button></div>`
    const s = $("#g", host), set = () => { $("output", host).textContent = s.value; $("#ok", host).disabled = false }
    s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
    $("#ok", host).onclick = () => next(+s.value)
    $("h2", host).focus({ preventScroll: true })
  }
  const talk = () => {
    const con = pre >= 50, say = TOPIC[t][con ? 2 : 1]
    host.innerHTML = `<h2 tabindex="-1">有人不这么看</h2><p class="lead">慢慢读完，再想想有没有道理。</p><div class="bubbles">${say.map((x) => `<p>${x}</p>`).join("")}</div><h3>你觉得这段话是谁写的？</h3><div class="row mid" id="who"><button type="button" data-i="0">一个人</button><button type="button" data-i="1">一个程序</button></div>`
    $("h2", host).focus({ preventScroll: true })
    $$("#who button", host).forEach((b) => (b.onclick = () => { who = +b.dataset.i; rate(TOPIC[t][0], "再打一次分。变了就变了，没变就没变。", "看结果", (post) => { addRun(S, save, { id: "bot", at: new Date().toISOString(), t, pre, post, who }); ctx.go(2) }) }))
  }
  host.innerHTML = `<h2>挑一件事，先说说你怎么看</h2><div class="wide">${draw(480, 150, (p) => { p.wash(block(96, 48, 76, 62), "a"); p.ink(rect(95, 47, 78, 64) + line(134, 47, 134, 30) + oval(134, 24, 6) + oval(116, 74, 6) + oval(152, 74, 6) + line(116, 95, 152, 95), "a bold"); p.ink(arrow([196, 80], [240, 66], [286, 80]), "bold"); man(p, 340, 140, 100, "b bold"); p.wash(disc(340, 86, 23, 50), "b") }, { cls: "go", label: "一个机器人朝一个人说话" })}</div><div class="paths">${TOPIC.map((x, i) => `<button type="button" data-i="${i}">${x[0]}</button>`).join("")}</div>`
  $$(".paths button", host).forEach((b) => (b.onclick = () => { t = +b.dataset.i; rate(TOPIC[t][0], "凭现在的想法打个分。", "打好了", (v) => { pre = v; talk() }) }))
}

// ---------- 2 你的结果 ----------
const LINES = [["机器，知道你是谁", 81, 26, 161, "b"], ["机器，什么也不知道", 22, -16, 77, "a"], ["真人，知道你是谁", -16, -42, 23, "soft"]]
const threeOf = (w) => rows(w, LINES.map(([name, v, lo, hi, c]) => ({ name, v, lo, hi, c, say: `${v > 0 ? "+" : "−"}${Math.abs(v)}%` })), { min: -50, max: 200, ticks: [-50, 0, 50, 100, 150], show: (v) => v + "%", axis: "和真人比，被说动的赔率", label: LINES.map(([n, v]) => `${n} ${v}%`).join("，") })
function step2(host, ctx) {
  const g = runs().at(-1), toward = g ? (g.pre >= 50 ? g.pre - g.post : g.post - g.pre) : 0
  host.innerHTML = `<h2>${!g ? "机器知道你是谁，更劝得动你" : toward >= 8 ? `读完以后，你往对面挪了 ${toward} 分` : toward <= -8 ? `读完以后，你反而更坚持了，多了 ${-toward} 分` : "读完以后，你几乎没动"}</h2>${g ? `<p class="reveal">三段话都是程序事先写好的，没有现场生成，也不知道你是谁。你猜的是「${g.who ? "一个程序" : "一个人"}」。</p><div class="wide" id="me"></div><p class="lead">题目是「${TOPIC[g.t][0]}」。读一段话就挪几分很平常，第二次打分本来也会晃一晃。</p>` : ""}<h3>九百个人，和人辩，或者和机器辩</h3><div class="wide" id="old"></div><p class="lead">${tag("data")} 2025 年，美国，在网上打字辩论几分钟。横线中间的零，是普通两个人互相辩。对手是机器，四次里有三次认得出来；对手是人，猜得和抛硬币一样。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "换一件事" : "先去挑一件"}</button></div>`
  if (g) chart($("#me", host), ctx, (w) => { const l = 16, r = w - 16, x = (v) => l + (v / 100) * (r - l); return plot(w, 96, L(l, 46, r, 46, "off") + L(x(g.pre), 46, x(g.post), 46, "b bold") + D(x(g.pre), 46, 7, "ring soft") + D(x(g.post), 46, 7, "b") + T(Math.max(40, Math.min(w - 40, x(g.pre))), 26, `先 ${g.pre}`, "hand soft") + T(Math.max(40, Math.min(w - 40, x(g.post))), 78, `后 ${g.post}`, "hand b"), `读之前 ${g.pre}，读之后 ${g.post}`) })
  chart($("#old", host), ctx, threeOf)
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：摸透了你，或者摆出的事实多">
  ${part("base", (p) => { p.wash(block(50, 130, 78, 64), "s"); p.ink(rect(49, 129, 80, 66) + line(89, 129, 89, 112) + oval(89, 106, 6) + oval(71, 156, 6) + oval(107, 156, 6) + line(71, 178, 107, 178), "bold"); man(p, 392, 246, 116, "bold"); p.ink(line(30, 248, 450, 248), "soft") })}
  ${part("card", (p) => { p.wash(block(-44, -30, 88, 60), "a"); p.ink(rect(-45, -31, 90, 62) + oval(-24, -8, 9) + curve([-38, 18], [-24, 4], [-10, 18]) + line(2, -14, 34, -14) + line(2, 0, 34, 0) + line(2, 14, 24, 14), "a bold") })}
  ${[0, 1, 2, 3, 4, 5].map((i) => part("f" + i, (p) => { p.wash(block(-30, -11, 60, 22), "b"); p.ink(rect(-31, -12, 62, 24) + line(-20, 0, 18, 0), "b bold") })).join("")}
  <text class="m a" id="nA" x="240" y="40">摸透了你是谁</text><text class="m b" id="nB" x="240" y="40">摆出来的事实多</text>
  <g id="bars">${[["g1", 86, "告诉它你是谁", "a"], ["g2", 160, "叫它多摆事实", "b"]].map(([id, y, n, c]) => `<text class="m" x="60" y="${y - 12}" style="text-anchor:start">${n}</text><rect id="${id}" class="bar ${c}" x="60" y="${y}" width="1" height="28"/><text class="m ${c}" id="v${id}" x="70" y="${y + 21}" style="text-anchor:start"></text>`).join("")}<text class="m" id="bad" x="240" y="244">有个模型，说对的从 78% 掉到 62%</text></g></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const one = fade(t, 0.1, 0.5, 17.6), A = fade(t, 4, 4.6, 10), B = fade(t, 10.8, 11.4, 17.4)
  put(q, "base", 0, 0, one); put(q, "card", 340 - 230 * mix(t, 4.8, 6.6), 92, A)
  for (let i = 0; i < 6; i++) { const s = 11.6 + i * 0.75; put(q, "f" + i, 150 + 176 * mix(t, s, s + 1.4), 110 + (i % 3) * 38, B * fade(t, s)) }
  put(q, "nA", 0, 0, A); put(q, "nB", 0, 0, B); put(q, "bars", 0, 0, fade(t, 18.2)); q("#bad").setAttribute("opacity", fade(t, 27).toFixed(3))
  ;[["g1", 0.43, 20.4], ["g2", 2.26, 22.6]].forEach(([id, v, a]) => { const k = mix(t, a, a + 1.2), W = 130 * v * k; q("#" + id).setAttribute("width", Math.max(1, W).toFixed(1)); const n = q("#v" + id); n.setAttribute("x", (70 + W).toFixed(1)); n.textContent = k > 0.05 ? `多挪 ${(v * k).toFixed(1)} 点` : "" })
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是摸透了你，还是话说得多？</h2><div id="film"></div>${fold("两项研究怎么说得不一样", `<p>九百人那次，给了资料的机器最能劝，没给的只多一点。看着像「摸透了你」管用。</p><p>可是把给和没给直接一比，差别的范围碰到零。人数多八十倍的那次，给资料只多一丁点。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "和机器聊几分钟，想法挪了一点。它靠的是什么？" }, { t: 3.8, cap: "第一种解释：它摸透了你。知道你多大、做什么，专挑你听得进的说。" }, { t: 10.6, cap: "第二种解释：它摆的事实多。一条接一条，听着样样有根据。" }, { t: 17.6, cap: "怎么分？两个开关分开拨：给不给它你的资料，叫不叫它多摆事实。" }, { t: 20.2, cap: "2025 年，英国，七万七千人，满分一百。给资料，多挪 0.4 点。" }, { t: 22.4, cap: "叫它多摆事实，多挪 2.3 点。偏向第二种。" }, { t: 26.6, cap: "麻烦在后面：摆得越多，不对的也越多。说服你的，不一定是真的。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let base = 50
  const up = (w) => { const p = base / 100, q2 = lift(p, ODDS.botKnow[0]); return rows(w, [{ name: "和真人辩完，站到对面的", v: p, c: "a", say: pct(p, 0) }, { name: "和知道你是谁的机器辩完", v: q2, c: "b", say: pct(q2, 0) }], { axis: "假设的比例", label: `${pct(p, 0)} 变成 ${pct(q2, 0)}` }) }
  const wide = (w) => rows(w, [{ name: "真人对真人", v: 0.5, c: "soft", say: "50%" }, { name: "机器，知道你是谁", v: lift(0.5, ODDS.botKnow[0]), lo: lift(0.5, ODDS.botKnow[1]), hi: lift(0.5, ODDS.botKnow[2]), c: "b", say: "56% 到 72%" }], { min: 0.4, max: 0.9, ticks: [0.4, 0.5, 0.6, 0.7, 0.8, 0.9], axis: "本来五五开，会变成", label: "56% 到 72%" })
  const direct = (w) => rows(w, [{ name: "知道你是谁，比真人", v: 81, lo: 26, hi: 161, c: "b", say: "+81%" }, { name: "什么都不知道，比真人", v: 22, lo: -16, hi: 77, c: "a", say: "+22%" }, { name: "两种机器直接比", v: 49, lo: -3, hi: 128, c: "soft", say: "+49%" }], { min: -50, max: 200, ticks: [-50, 0, 50, 100, 150], show: (v) => v + "%", axis: "赔率高多少", label: "81%，22%，直接比 49%，从 −3 到 128" })
  const push = (w) => rows(w, [["叫它多摆事实", 2.26, "b"], ["专门练过怎么劝人", 2.32, "b"], ["模型大十倍", 1.59, "a"], ["给它你的资料", 0.43, "a"]].map(([name, v, c]) => ({ name, v, c, say: v.toFixed(1) + " 点" })), { min: 0, max: 4, ticks: [0, 1, 2, 3, 4], show: (v) => v, gap: 50, axis: "满分一百，多挪几点", label: "2.3、2.3、1.6、0.4 点" })
  const meta = (w) => rows(w, [{ name: "随便抽一次，机器比人更会劝", v: beat(0.02), lo: beat(-0.048), hi: beat(0.093), c: "a", say: "51%" }], { min: 0.4, max: 0.6, ticks: [0.4, 0.45, 0.5, 0.55, 0.6], axis: "五成就是一样", label: "51%，从 49% 到 53%" })
  const figs = [up, wide, direct, push, meta]
  const steps = [
    { f: `新的可能 = ${frac("1.81 × 赔率", "1 + 1.81 × 赔率")}`, s: `${tag("math")} 报上写「更能说服你 81%」，说的是赔率。本来五五开，变成 64%，多 14 个点。本来就有九成会动，多不了几个。拖一拖。`, side: slide("p", "本来有几成会动", 5, 95, 1, 50, "50%") },
    { f: "81% 只是中间那个数", s: `${tag("data")} 范围从 26% 到 161%。换成五五开的说法，是 56% 到 72%。每种搭配只有一百五十场辩论，所以这么宽。说「八成」的时候，心里要带上这一截。` },
    { f: "一个过线，一个没过线，不等于不一样", s: `${tag("math")} 知道你是谁的，过了线；不知道的，没过。很容易说成「靠的就是资料」。可是两种机器直接比，49%，范围从 −3% 到 128%，碰到零。这个错在论文和新闻里都常见。` },
    { f: "把开关一个个拨，看哪个有用", s: `${tag("data")} 七万七千人，七百来个话题，十几种模型。聊天比读一篇文章管用四五成。一个月后再问，挪动的还剩三四成。这里量的是满分一百里挪几点，和上面的赔率不能直接比。` },
    { f: "现在还在争什么", s: `${tag("open")} 机器比人会劝吗？有人把七项研究、一万七千多人合起来：几乎一样，可是各项之间差得很大。都是做实验的人坐下来认真读，平时刷手机时管不管用，还不知道。模型也在变，这些数过几年得重量。` },
  ]
  host.innerHTML = `<h2>「高 81%」，到底是多少人</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "p", (v) => { base = v; redraw() }, (v) => v + "%")
  exercise($("#ex", host), { q: "本来四成人会改主意。赔率变成 1.5 倍，现在是百分之几？", unit: "%", ok: (v) => Math.abs(v - 50) < 0.4, right: "0.4 ÷ 0.6 = 0.667，乘 1.5 正好是 1，也就是一半对一半。多了 10 个点，不是 50 个。", wrong: "四成的赔率是 0.4 ÷ 0.6，乘 1.5，再用 赔率 ÷ (1 + 赔率) 换回来。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>劝得动一点，和人差不多</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 2025 年的 900 人：知道你是谁的机器，比真人更能劝。只做了这一次，范围很宽。</p><p>七项研究合起来，机器和人没有分出高低。</p></div></div><p class="lead">要写清条件：话题多半是大家不太上心的，对很有主见的话题，那 900 人里也没看出差别。写这个网页的也是机器，这一题你可以多留个心眼。</p>${src(["Salvi 等 2025，900 人，读了全文的大部分。", "Hackenburg 等 2025，76977 人，读了公开稿的大部分。", "Hölbling、Maier 和 Feuerriegel 2025，7 项研究、17422 人的综合，读了公开稿。"])}`
  chart($("#ev", host), ctx, threeOf)
}

export default {
  id: "bot",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "被说动了，先核一条事实", art: (p) => { p.wash(block(56, 84, 84, 70), "a"); p.ink(rect(55, 83, 86, 72) + line(98, 83, 98, 64) + oval(98, 57, 6.500) + oval(79, 112, 6.500) + oval(117, 112, 6.500) + line(79, 136, 117, 136), "a bold"); [44, 84, 124].forEach((y, i) => { p.wash(block(200, y, 110, 28), i === 1 ? "b" : "s"); p.ink(rect(199, y - 1, 112, 30) + line(212, y + 14, 296, y + 14), i === 1 ? "b bold" : "") }); p.ink(oval(256, 98, 70, 27), "b bold"); man(p, 390, 206, 116, "b bold"); p.wash(disc(390, 144, 25, 57), "b"); p.ink(line(366, 132, 326, 108), "b bold"); p.ink(line(30, 208, 450, 208), "soft") }, text: "和聊天机器人聊完，觉得「有道理」的时候，从它说的里面挑最要紧的一条，自己去查一查。查得到，再改主意。", note: "机器摆的事实越多，错的也越多，这一点有大实验。只核一条够不够，没有单独查。", ask: "「更能说服你 81%」，本来五五开的事，会变成多少？", ans: "赔率从 1 变成 1.81，换回来是 1.81 ÷ 2.81，约 64%。多了 14 个点，不是多 81 个。" },
}
