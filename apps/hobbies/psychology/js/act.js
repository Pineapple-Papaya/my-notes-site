// 内向的人装外向
import { gain, line as good, catchIt, split } from "./dig.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, put, slide, drag, src, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "act")
const DO = ["跟旁边的人先说一句话", "小组里头一个开口", "约一个人吃饭", "给老朋友打个电话", "问店员一个问题"]
const sign = (v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0")
// Margolis 和 Lyubomirsky 2020：一周里好心情变了几个标准差，两批人先后次序不同
const WEEK = [["第一周装外向", 0.3, 0, 0.6, "b"], ["第二周装外向", 0.67, 0.37, 0.97, "b"], ["第一周装安静", -0.56, -0.81, -0.31, "a"], ["第二周装安静", -0.54, -0.85, -0.23, "a"]]
const swing = (w, list, lim = 1) => { const l = 16, r = w - 16, x = (v) => l + ((v + lim) / (2 * lim)) * (r - l), gap = 50, H = list.length * gap + 36; return plot(w, H, L(x(0), 8, x(0), H - 26, "soft dash") + list.map(([n, v, lo, hi, c], i) => { const y = 20 + i * gap; return T(v < 0 ? l : r, y, n, "hand", v < 0 ? "start" : "end") + (lo != null ? L(x(lo), y + 15, x(hi), y + 15, c + " bold") : "") + D(x(v), y + 15, 7, c) + T(v < 0 ? x(0) + 10 : x(0) - 10, y + 21, v > 0 ? `+${v.toFixed(2)}` : `−${(-v).toFixed(2)}`, "hand " + c, v < 0 ? "start" : "end") }).join("") + T(l, H - 6, "更糟", "soft", "start") + T(x(0), H - 6, "没变", "soft") + T(r, H - 6, "更好", "soft", "end"), list.map(([n, v]) => `${n} ${v}`).join("；")) }

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let pick = -1, got = null
  host.innerHTML = `<h2>挑一个小动作，猜做完心情会变多少</h2><p class="lead">不用真的做，光猜也能往下走。想试的话，做完再回来记一笔。</p><div class="chips" role="group" aria-label="哪个小动作">${DO.map((n, i) => `<button type="button" data-i="${i}" aria-pressed="false">${n}</button>`).join("")}</div><div class="gauge"><label for="g">做完以后，心情比现在</label><input id="g" type="range" min="-5" max="5" step="1" value="0"><p><span>差很多</span><output>拖一拖</output><span>好很多</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>猜好了</button></div>`
  const s = $("#g", host), ready = () => ($("#ok", host).disabled = pick < 0 || got == null), set = () => { got = +s.value; $("output", host).textContent = got ? `${got > 0 ? "好" : "差"} ${Math.abs(got)} 格` : "一样"; ready() }
  s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
  $$(".chips button", host).forEach((b) => (b.onclick = () => { pick = +b.dataset.i; $$(".chips button", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); ready() }))
  $("#ok", host).onclick = () => { addRun(S, save, { id: "act", at: new Date().toISOString(), pick, g: got }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const all = runs(), g = all.at(-1), real = g && g.real != null
  host.innerHTML = `<h2>${!g ? "装外向那周，平均更开心" : real ? (g.real > g.g ? "做完比你猜的还好一点" : g.real < g.g ? "做完没你猜的那么好" : "做完和你猜的一样") : g.g > 0 ? "你猜会变好，平均来说猜对了" : g.g < 0 ? "你猜会变差，平均来说正相反" : "你猜没变化，平均来说会好一点"}</h2><div class="wide" id="c"></div><p class="mark low">一周里，好心情变了几个标准差；横线是误差</p><p class="lead">${tag("data")} 131 个大学生，一周装外向，一周装安静，次序抽签定。装外向那周变好，装安静那周变差。仔细看：变差的那截，和变好的一样长。</p>${g ? `<div class="card ask"><p><b>${real ? "记下了" : "做过了吗"}</b> ${DO[g.pick]}：你猜 ${sign(g.g)}${real ? `，做完是 ${sign(g.real)}。一次不算数，那天的事都掺在里面。` : "。做完再回来拖这一根，不做也没关系。"}</p><div class="gauge"><input id="r" type="range" min="-5" max="5" step="1" value="${real ? g.real : 0}" aria-label="做完以后心情变了几格"><p><span>差很多</span><output>${real ? sign(g.real) : "还没记"}</output><span>好很多</span></p></div><div class="row"><button type="button" id="log">${real ? "改一改" : "记一笔"}</button><button type="button" class="plain" id="wipe">清掉我的回答</button></div></div>` : ""}<div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一次" : "先去猜一猜"}</button></div>`
  chart($("#c", host), ctx, (w) => swing(w, WEEK))
  if (g) {
    const r = $("#r", host); r.oninput = () => { $("output", host).textContent = sign(+r.value) }
    $("#log", host).onclick = () => { save((s) => { s.runs.filter((q) => q.id === "act").at(-1).real = +r.value }); step2(host, ctx) }
    $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "act"))); step2(host, ctx) }
  }
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const face = (p, x, y, up, c) => p.ink(oval(x, y, 20) + oval(x - 7, y - 5, 1.6) + oval(x + 7, y - 5, 1.6) + (up ? curve([x - 9, y + 5], [x, y + 13], [x + 9, y + 5]) : curve([x - 9, y + 11], [x, y + 4], [x + 9, y + 11])), c)
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一个人装了一周外向，心情往上；另一个人装安静，心情往下；最后加上照常过的人">
  ${part("gr", (p) => p.ink(line(20, 262, 460, 262), "soft"))}
  ${part("out", (p) => { man(p, 104, 260, 104, "b bold"); p.ink(line(130, 160, 152, 148) + line(132, 174, 158, 172) + line(124, 148, 136, 128), "b fat"); face(p, 60, 120, 1, "b bold") })}
  ${part("in", (p) => { man(p, 344, 260, 104, "a bold"); face(p, 392, 120, 0, "a bold") })}
  ${part("up", (p) => p.ink(arrow([190, 206], [190, 130]), "b fat"))}
  ${part("dn", (p) => p.ink(arrow([296, 130], [296, 206]), "a fat"))}
  ${part("bar", (p) => { p.ink(line(60, 190, 430, 190), "soft bold dash"); [[110, 128, 62, "b"], [380, 192, 56, "a"]].forEach(([x, y, h, c]) => { p.wash(block(x - 30, y, 60, h), c); p.ink(rect(x - 30, y, 60, h), c + " bold") }) })}
  ${part("mid", (p) => { p.wash(block(215, 184, 60, 12), "s"); p.ink(rect(215, 184, 60, 12), "bold") })}
  <text class="m b" id="n1" x="110" y="284">装外向</text><text class="m a" id="n2" x="380" y="284">装安静</text><text class="m" id="n3" x="245" y="284">照常过</text>
  <text class="m b" id="q1" x="240" y="34">多说话，真的让人开心</text><text class="m a" id="q2" x="240" y="34">是装安静让人难受</text><text class="m" id="q3" x="240" y="34">再加一群照常过的人</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.6, 18.2), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), first = t < 17 ? 1 : 1 - fade(t, 17, 17.5)
  put(q, "gr", 0, 0, first); put(q, "out", 0, 0, first * (1 - 0.7 * B)); put(q, "in", 0, 0, first * (1 - 0.7 * A)); put(q, "up", 0, 0, A); put(q, "dn", 0, 0, B); put(q, "bar", 0, 0, C); put(q, "mid", 0, 0, C * fade(t, 19.6))
  op("n1", Math.max(first, C)); op("n2", Math.max(first, C)); op("n3", C * fade(t, 19.6)); op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是装外向让人开心，还是装安静让人难受？</h2><div id="film"></div>${fold("还有一种可能：被告知会变好", `<p>131 人那次，两周都告诉大家「这样做对大学生有好处」。听了这句话，人就会往好里填。</p><p>可是装安静那周听的是同一句话，填出来还是变差。所以光靠这句话，解释不了两周的差别。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "装外向那周的人，比装安静那周开心。" }, { t: 3.6, cap: "第一种解释：多说话、多见人，真的让人开心。" }, { t: 10.2, cap: "第二种解释：故意憋着不说话，把人憋难受了。" }, { t: 17.2, cap: "怎么分？再加一群照常过日子的人，三边一起比。（柱子是示意）" }, { t: 22, cap: "另一个实验加了：147 人抽签，还有 76 个照常过的人。" }, { t: 27, cap: "和照常过的比，回想起来是更开心了；当下那一刻，没比出来。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let up = 0.3, down = 0.5, at = -1, n = 147
  const three = (w) => { const g = gain(up, down), H = 236, b = 126, k = 90, x = [w * 0.2, w * 0.5, w * 0.8]; return plot(w, H, L(14, b, w - 14, b, "soft dash") + `<rect class="bar b" x="${(x[0] - 26).toFixed(1)}" y="${(b - up * k).toFixed(1)}" width="52" height="${Math.max(1.5, up * k).toFixed(1)}"/><rect class="bar off" x="${(x[1] - 26).toFixed(1)}" y="${b - 2}" width="52" height="4"/><rect class="bar a" x="${(x[2] - 26).toFixed(1)}" y="${b}" width="52" height="${Math.max(1.5, down * k).toFixed(1)}"/>` + ["装外向", "照常过", "装安静"].map((s, i) => T(x[i], 20, s, "hand " + ["b", "", "a"][i])).join("") + T(w / 2, 206, `和装安静的比：${g.quiet.toFixed(2)}`, "hand a") + T(w / 2, 230, `和照常过的比：${g.usual.toFixed(2)}`, "hand b"), `和装安静的比 ${g.quiet.toFixed(2)}，和照常过的比 ${g.usual.toFixed(2)}`) }
  const real = (w) => swing(w, [["装外向，两批平均", 0.49, null, null, "b"], ["装安静，两批平均", -0.55, null, null, "a"]])
  const tilt = (w) => { const H = 236, l = 20, r = w - 16, x = (v) => l + ((v + 2.2) / 4.4) * (r - l), y = (v) => 118 - v * 110, v = good(at); return plot(w, H, L(l, y(0), r, y(0), "soft dash") + P([[x(-2.2), y(good(-2.2))], [x(2.2), y(good(2.2))]], "a bold") + D(x(at), y(v), 9, v > 0.005 ? "b" : "a") + T(clamp(x(at), l + 40, r - 40), y(v) - 18, `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`, "hand b xl") + T(l, 212, "很内向", "soft", "start") + T(x(0), 212, "正中间", "soft") + T(r, 212, "很外向", "soft", "end") + T(l, 232, "虚线是不赚不赔", "soft", "start"), `外向 ${at.toFixed(1)}，好处 ${v.toFixed(2)}`) }
  const see = (w) => { const H = 236, l = 42, r = w - 16, b = 186, x = (v) => l + ((v - 40) / 460) * (r - l), y = (v) => b - v * (b - 14), p = catchIt(0.2, n); return plot(w, H, L(l, 12, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, v * 100 + "%", "soft", "end")).join("") + [50, 150, 300, 500].map((v) => T(x(v), b + 22, v, "soft", v === 500 ? "end" : "middle")).join("") + P(Array.from({ length: 47 }, (_, i) => [x(40 + i * 10), y(catchIt(0.2, 40 + i * 10))]), "a bold") + D(x(n), y(p), 8, "b") + T(clamp(x(n) + 8, l + 34, r - 30), y(p) + 30, Math.round(p * 100) + "%", "hand b xl", "start") + T(r, b + 42, "多少人", "soft", "end"), `${n} 人，看得出来的机会 ${Math.round(p * 100)}%`) }
  const mind = (w) => { const cols = ["当下", "回想"], l = Math.min(150, w * 0.42), cw = (w - l - 8) / 2, list = [["好心情", "多了", "没多"], ["像自己", "没变", "更不像"], ["累和坏心情", "没提到", "多了"]]; return plot(w, 196, cols.map((c, j) => T(l + (j + 0.5) * cw, 20, c, "soft")).join("") + list.map(([s, a, b], i) => { const y = 36 + i * 50; return T(l - 12, y + 27, s, "hand", "end") + [a, b].map((v, j) => `<rect class="bar ${v === "多了" && i === 0 ? "b" : v === "没变" || v === "没多" || v === "没提到" ? "off" : "a"}" x="${(l + j * cw + 3).toFixed(1)}" y="${y}" width="${(cw - 6).toFixed(1)}" height="42"/>` + T(l + (j + 0.5) * cw, y + 27, v, v === "没变" || v === "没多" || v === "没提到" ? "hand" : "paper")).join("") }).join(""), "更内向的人：好心情当下多了，回想没多；像自己当下没变，回想更不像；累和坏心情回想多了") }
  const figs = [three, real, tilt, see, mind]
  const steps = [
    { f: "和谁比，答案就是谁", s: `${tag("math")} 装外向涨 a，装安静跌 b。和装安静的比，看到的是 a + b；和照常过的比，只有 a。把 a 拖到零：装外向一点用没有，和装安静的比，照样「效果显著」。`, side: slide("up", "装外向涨多少 a", 0, 0.8, 0.05, 0.3, "0.30") + slide("dn", "装安静跌多少 b", 0, 0.8, 0.05, 0.5, "0.50") },
    { f: "差出来的 1.04，一半是跌出来的", s: `${tag("data")} 131 人那次，装外向两批平均涨 0.49，装安静平均跌 0.55。这个实验没有照常过的人，所以涨的那截里，有多少是新鲜感、有多少是心情自己回来，扣不掉。` },
    { f: "好处 = 平均 + 斜率 × 有多外向", s: `${tag("math")} 平均有好处，不等于人人有好处。这条线的斜率是 0.2，平均 0.3，都是我举例用的。拖到左边：偏内向一格半的人，正好不赚不赔，再往左是赔。`, side: slide("x", "这个人有多外向", -2.2, 2.2, 0.1, -1, "−1.0") },
    { f: "两个实验吵架，也许只是人太少", s: `${tag("data")} 147 人那次说，越内向好处越少。131 人那次说看不出来，可是翻开表：用一份问卷量外向，相关 0.11；换另一份，0.21，刚好过线。${tag("math")} 要是真的有 0.2，147 人看得见的机会是 ${Math.round(catchIt(0.2, 147) * 100)}%。两个实验一个看见、一个没看见，有 ${Math.round(split(0.2, 131, 147) * 100)}% 的机会，和抛硬币差不多。`, side: slide("n", "一个实验多少人", 40, 500, 10, 147) },
    { f: "现在还不清楚的", s: `${tag("open")} 147 人那次，更内向的人当下是开心一点的，一周以后回想，却说没多开心，还更累、更不像自己。当下和回想，该信哪一个？也没有人试过轻一点的做法，比如一天只装一小会儿。都只有一周，都是大学里的人。` },
  ]
  host.innerHTML = `<h2>对照组选得不同，结论就不同</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), two = (v) => v.toFixed(2)
  drag(host, "up", (v) => { up = v; redraw() }, two); drag(host, "dn", (v) => { down = v; redraw() }, two); drag(host, "x", (v) => { at = v; redraw() }, (v) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(1)); drag(host, "n", (v) => { n = v; redraw() })
  exercise($("#ex", host), { q: "早起一周的人，比熬夜一周的人心情高 0.60。熬夜本身会让心情跌 0.45。和照常睡的人比，早起高多少？", ok: (v) => Math.abs(v - 0.15) < 0.005, right: "0.60 − 0.45 = 0.15。大半是熬夜跌出来的。", wrong: "0.60 里装着两截，把熬夜跌的那截拿走。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>平均更开心；对内向的人划不划算，还没定</h2><div class="verdict">${stamp("cond")}<div><p><b>「装一周外向，会更开心」</b></p><p>${tag("data")} 两个实验，平均都朝这个方向。可是和谁比差很多：和装安静的比最大，和照常过的比小得多。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「内向的人应该变外向」</b></p><p>${tag("data")} 这两个实验都没说过这句话。其中一个还看到，越内向的人回想起来越累、越不像自己。</p></div></div><p class="lead">内向不是毛病，不用治。这里问的只是：偶尔多说一句话，心情会怎样。</p>${src(["Margolis 和 Lyubomirsky 2020，131 个美国大学生，读了大部分。0.49 和 0.55 是我把论文表 4 里两批人的数平均出来的，两批人先后次序不同，只能看个大小。", "Jacques-Hamilton 等，147 人抽签，另有 76 人来自以前的研究。正文没读到，读的是摘要，和一篇介绍预印本的文章。和照常过的人比、当下和回想的差别，都来自那篇介绍。", "他们抽签的那组对照，被要求「沉稳、谦虚」，不是安静不说话。", "「看得出来的机会」是我算的。"])}`
}

export default {
  id: "act",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看到「效果显著」，先问是和谁比", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); p.ink(line(240, 60, 240, 200) + line(120, 74, 360, 50) + poly([216, 204], [240, 180], [264, 204]), "bold"); p.ink(line(120, 74, 92, 128) + line(120, 74, 148, 128) + line(360, 50, 332, 104) + line(360, 50, 388, 104), "soft bold"); p.wash("M84 128H156Q150 150 120 152Q90 150 84 128Z", "b"); p.ink(curve([84, 128], [98, 150], [142, 150], [156, 128], [84, 128]), "b bold"); p.wash("M324 104H396Q390 126 360 128Q330 126 324 104Z", "a"); p.ink(curve([324, 104], [338, 126], [382, 126], [396, 104], [324, 104]), "a bold"); man(p, 120, 128, 46, "b bold"); p.ink(curve([350, 78], [356, 68], [368, 70], [370, 80], [361, 86], [361, 92]) + oval(361, 99, 1), "a fat") }, text: "下次看到「早起的人更健康」「用了我们产品的人瘦了 5 斤」，问一句：是和照常过的人比，还是和故意弄得更差的人比？没写和谁比，就先不信。", note: "两个例子是我编的。", ask: "甲组喝咖啡，乙组不许睡觉。甲组考得好，能说咖啡管用吗？", ans: "不能。可能是不睡觉让乙组考差了。要再加一组照常睡、不喝咖啡的人。" },
}
