// 「说得真准」
import { pmf, atLeast, factor, need } from "./trait.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, addRun, clamp, pct } from "./ui.js"
import { S, save } from "./store.js"

// 自己写的十三句，不搬 1949 年那段
const SAY = ["在熟人面前和在生人面前，你像两个人。", "有些事你嘴上说没关系，心里其实记着。", "你讨厌排队，可是为了一口想吃的，也能等很久。", "手机里有几张照片，你没删，也很少再看。", "别人一催，你反而想慢一点。", "话发出去以后，你有时会回头再看一遍。", "一件小事没做好，你会在心里多过几遍。", "你看得出别人不高兴，只是不一定说破。", "你的计划，通常比做完的多。", "你愿意帮忙，但不喜欢被当成应该的。", "别人夸你，你高兴，也会想是不是客气。", "你有一两个想法，几乎没对谁讲过。", "真到要紧的时候，你比自己以为的撑得住。"]
const MARK = ["一点不像", "不太像", "有点像", "像", "很像", "说得真准"]
const runs = () => S().runs.filter((r) => r.id === "apt")

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let mark = 3
  host.innerHTML = `<h2>有一段话是写给你的，读完打个分</h2><div class="letter"><b>写给你</b><p>${SAY.join("")}</p></div><div class="gauge"><label for="g">这段话像不像你</label><input id="g" type="range" min="0" max="5" step="1" value="3"><p><span>0 分</span><output>拖一拖</output><span>5 分</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>打好了</button></div>`
  const s = $("#g", host), set = () => { mark = +s.value; $("output", host).textContent = `${mark} 分，${MARK[mark]}`; $("#ok", host).disabled = false }
  s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
  $("#ok", host).onclick = () => {
    const on = new Set()
    host.innerHTML = `<h2 tabindex="-1">每个打开这一页的人，读到的都是这一段</h2><p class="lead">一个字都不会变。我没有看你前面的任何回答，也不知道你是谁。</p><p class="lead">现在再读一遍，把说中你的句子点亮。</p><ul class="tick13">${SAY.map((x, i) => `<li><button type="button" data-i="${i}" aria-pressed="false">${x}</button></li>`).join("")}</ul><div class="row mid"><button type="button" class="main" id="ok">点好了</button></div>`
    $("h2", host).focus({ preventScroll: true }); scrollTo(0, 0)
    $$(".tick13 button", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); b.setAttribute("aria-pressed", on.has(i)) }))
    $("#ok", host).onclick = () => { addRun(S, save, { id: "apt", at: new Date().toISOString(), mark, hit: [...on].sort((a, b) => a - b) }); ctx.go(2) }
  }
}

// ---------- 2 你的结果 ----------
const pile13 = (w, p, me = -1, from = 9) => { const H = 236, l = 14, r = w - 14, b = 184, k = (r - l) / 14, top = Math.max(...Array.from({ length: 14 }, (_, i) => pmf(13, p, i))); return plot(w, H, L(l, b, r, b) + Array.from({ length: 14 }, (_, i) => { const h = (pmf(13, p, i) / top) * 134; return `<rect class="bar ${i >= from ? "a" : "off"}" x="${(l + i * k + 1).toFixed(1)}" y="${(b - h).toFixed(1)}" width="${(k - 2).toFixed(1)}" height="${h.toFixed(1)}"/>` + (i % 3 === 0 || i === 13 ? T(l + (i + 0.5) * k, b + 20, i, "soft") : "") }).join("") + (me >= 0 ? D(l + (me + 0.5) * k, b - (pmf(13, p, me) / top) * 134 - 14, 7, "b") + T(clamp(l + (me + 0.5) * k, 20, w - 20), b - (pmf(13, p, me) / top) * 134 - 26, "你", "hand b") : "") + T(l, 22, `至少 ${from} 句：${pct(atLeast(13, p, from), 0)}`, "hand a", "start") + T(r, 228, "十三句里说中几句", "soft", "end"), `每句对 ${pct(p, 0)} 的人成立，至少 ${from} 句说中的机会 ${pct(atLeast(13, p, from), 0)}`) }
function step2(host, ctx) {
  const g = runs().at(-1), n = g?.hit.length
  host.innerHTML = `<h2>${!g ? "同一段话，39 个学生平均打了 4.3 分" : `你打了 ${g.mark} 分，说中 ${n} 句`}</h2><div class="wide" id="sc"></div><p class="lead">${tag("data")} 1949 年，一位老师说要给全班做性格分析。一周后，39 个学生各拿到一份「自己的」报告，平均打 4.3 分，只有 5 个人打到 4 分以下。其实 39 份一模一样，大多抄自报摊上的一本星座书。</p><p class="lead">${!g ? "" : g.mark >= 4 ? "你也打得很高。会这样很正常，这段话就是这么写的。" : "你打得比他们低。他们当时以为是老师专门写的，你在一个讲心理学的网页上，本来就留了个心眼。"}</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再读一遍" : "先去读那段话"}</button></div>`
  chart($("#sc", host), ctx, (w) => { const l = 24, r = w - 24, x = (v) => l + (v / 5) * (r - l), y = 66, same = g && Math.abs(g.mark - 4.3) < 0.9; return plot(w, 130, L(l, y, r, y, "bold") + [0, 1, 2, 3, 4, 5].map((v) => L(x(v), y - 5, x(v), y + 5) + T(x(v), y + 28, v, "soft")).join("") + D(x(4.3), y, 9, "b") + T(x(4.3), y - 20, "1949 年的学生 4.3", "hand b", "end") + (g ? D(x(g.mark), y, 9, "a") + T(x(g.mark), same ? y + 54 : y - 20, "你", "hand a") : ""), `1949 年的学生平均 4.3${g ? `，你 ${g.mark}` : ""}`) })
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const letter = (p, c) => { p.wash(block(-13, -17, 26, 34), c); p.ink(rect(-13, -17, 26, 34) + line(-7, -7, 7, -7) + line(-7, 1, 7, 1) + line(-7, 9, 3, 9), c) }
function film() {
  const X = (i) => 62 + (i % 5) * 89, Y = (i) => (i < 5 ? 158 : 272)
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="十个人各拿一封信，信其实是同一封">
  ${Array.from({ length: 10 }, (_, i) => part("m" + i, (p) => man(p, X(i), Y(i), 74)) + part("a" + i, (p) => { letter(p, "a"); p.ink([oval(0, 13, 3), line(-6, 13, 6, 13), rect(-4, 10, 8, 6), curve([-6, 14], [0, 9], [6, 14]), line(-5, 10, 5, 15)][i % 5], "b bold") }) + part("b" + i, (p) => letter(p, "b")) + `<text class="m b" id="y${i}" x="${X(i) + 24}" y="${Y(i) - 66}">准</text>`).join("")}
  <text class="m a" id="q1" x="240" y="38">真的一人写一封</text><text class="m b" id="q2" x="240" y="38">其实都是同一封</text><text class="m" id="q3" x="240" y="38">把信换着看</text>
  ${part("k1", (p) => { [-26, 0, 26].forEach((x) => man(p, x, 34, 58, "b bold")) })}${part("k2", (p) => { p.wash(disc(0, 4, 30), "b"); p.ink(oval(0, 4, 31), "b bold"); p.ink(line(-10, -4, -10, -2) + line(10, -4, 10, -2) + curve([-14, 12], [0, 24], [14, 12]), "b bold") })}${part("k3", (p) => { p.wash(block(-36, -22, 72, 52), "b"); p.ink(rect(-36, -22, 72, 52) + poly([-36, -22], [0, 8], [36, -22]), "b bold") })}
  <text class="m" id="c1" x="90" y="216">大家都有</text><text class="m" id="c2" x="240" y="216">说得好听</text><text class="m" id="c3" x="390" y="216">写着「给你」</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 4, 4.6, 9.6), B = fade(t, 10.2, 10.8, 16.6), C = fade(t, 17.2, 17.8, 23.6), E = fade(t, 24.4), X = (i) => 62 + (i % 5) * 89, Y = (i) => (i < 5 ? 158 : 272), sw = clamp((t - 18.6) / 2, 0, 1), s = sw * sw * (3 - 2 * sw), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  for (let i = 0; i < 10; i++) {
    const j = (i % 5) + (i < 5 ? 5 : 0), x = X(i) + 26 + (X(j) - X(i)) * s * (C > 0 ? 1 : 0), y = Y(i) - 34 + (Y(j) - Y(i)) * s * (C > 0 ? 1 : 0)
    put(q, "a" + i, x, y, t < 10.2 ? fade(t, 0.4 + i * 0.12) * (1 - B) : 0); put(q, "b" + i, x, y, t < 24.4 ? Math.max(B, C) : 1 - E); op("m" + i, 1 - E); op("y" + i, Math.max(A * fade(t, 5 + i * 0.15), C * fade(t, 21 + i * 0.12)) * (1 - E))
  }
  op("q1", A); op("q2", B); op("q3", C)
  ;["k1", "k2", "k3"].forEach((k, i) => { put(q, k, 90 + i * 150, 140, E * fade(t, 24.6 + i * 1.6)); op("c" + (i + 1), E * fade(t, 24.6 + i * 1.6)) })
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是它看透了你，还是它对谁都准？</h2><div id="film"></div>${fold("那为什么读着像在说我", `<p>一句「有些事你嘴上说没关系，心里其实记着」，你会马上想起自己的一件事。细节是你填进去的，不是它写出来的。</p><p>1985 年有人把这类研究归到一起看：写着「专门给你」的，比写着「给一般人」的更让人信；好听的话更容易被收下。也有一项没做出「给你」的差别。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "十个人各拿到一封写给自己的信，读完都点头。" }, { t: 3.8, cap: "第一种解释：信真的是一人一封，每封都看透了那个人。" }, { t: 10, cap: "第二种解释：十封是同一封，写的是谁都有的事。" }, { t: 17, cap: "怎么分？把信换着看。真看透了，换给别人就该不准。" }, { t: 21, cap: "换完还是人人说准，那就是第二种。" }, { t: 24.2, cap: "三样东西凑在一起：说的事大家都有，说得好听，又写着「给你」。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let p = 0.8, q = 0.8, k = 7
  const crowd = (oth) => (w) => { const o = oth(), H = 236, n = 20, s = Math.min((w - 20) / n, 19), l = (w - s * n) / 2, left = Math.round(99 * o); return plot(w, H, Array.from({ length: 100 }, (_, i) => { const x = l + (i % n + 0.5) * s, y = 16 + Math.floor(i / n) * s * 1.35, me = i === 47, out = !me && ((i * 37) % 100) >= o * 100; return D(x, y, me ? 7.5 : 5, me ? "b" : out ? "off" : "a half") }).join("") + T(w / 2, 168, `一百个人里，约 ${left + 1} 个会点头`, "hand") + T(w / 2, 204, `是你的可能翻 ${factor(0.8, o).toFixed(o < 0.4 ? 1 : 2)} 倍`, "hand b"), `对别人成立 ${pct(o, 0)}，是你的可能翻 ${factor(0.8, o).toFixed(2)} 倍`) }
  const chain = (w) => { const H = 250, l = 46, r = w - 14, b = 200, x = (v) => l + (v / 14) * (r - l), y = (v) => b - (Math.log10(v) / 4) * (b - 14), F = 2; return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [1, 10, 100, 1000].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + [0, 7, 14].map((v) => T(x(v), b + 22, v, "soft", v === 14 ? "end" : "middle")).join("") + L(l, y(100), r, y(100), "soft dash") + Array.from({ length: 15 }, (_, i) => (F ** i <= 1e4 ? D(x(i), y(F ** i), i === k ? 8 : 4, i === k ? "b" : "a") + D(x(i), y(1), i === k ? 6 : 3, "soft") : "")).join("") + T(Math.min(w - 90, x(k) + 12), y(Math.min(1e4, F ** k)) + 24, `${F ** k} 倍`, "hand b", "start") + T(r, y(1) - 12, "对谁都准的话，一直 1 倍", "hand soft", "end") + T(r, 244, "几句话", "soft", "end"), `${k} 句能分辨人的话，翻 ${F ** k} 倍`) }
  const figs = [(w) => pile13(w, p, runs().at(-1)?.hit.length ?? -1), crowd(() => 0.8), crowd(() => q), chain, (w) => pile13(w, 0.2, -1, 9)]
  const steps = [
    { f: "P（至少 9 句说中）", s: `${tag("math")} 设每句话对八成的人成立，十三句互不相干。随便一个人，九成的机会觉得至少说中九句。写的人不用认识你。`, side: slide("p", "每句对几成人成立", 0.3, 0.95, 0.05, 0.8, "80%") },
    { f: `${frac("P（说中 | 是你）", "P（说中 | 是别人）")} = ${frac("0.8", "0.8")} = 1`, s: `${tag("math")} 贝叶斯只看这个比。说中了，是你的可能要乘上它。乘 1，等于什么也没说。感觉很准，消息是零。` },
    { f: "换一句对别人不成立的", s: `${tag("math")} 对你成立八成不动，往下拖「对别人成立」。它越低，说中一次就越有分量。准不准不看你点不点头，看别人会不会摇头。`, side: slide("q", "对别人成立", 0.05, 0.8, 0.05, 0.8, "80%") },
    { f: "2 × 2 × 2 × …", s: `${tag("math")} 每句都让你的可能翻一倍，要从一百个人里认出你，需要 ${need(2)} 句，2 的 7 次方是 128。真的报告贵在这里：句句都有人会说「不是我」。`, side: slide("k", "说中几句", 0, 13, 1, 7) },
    { f: "真报告和假报告，人分得出来吗", s: `${tag("open")} 说法不一。有的实验里，学生分不出哪份是自己的真报告；换一批人、换个问法，又分得出来。这些实验人都很少，最小的只有 17 个。图上是反过来的写法：每句只对两成人成立，几乎没人会点头，可是点了头就真有用。` },
  ]
  host.innerHTML = `<h2>对谁都准的话，一点消息也没有</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  const P0 = (v) => pct(v, 0)
  drag(host, "p", (v) => { p = v; redraw() }, P0); drag(host, "q", (v) => { q = v; redraw() }, P0); drag(host, "k", (v) => { k = v; redraw() })
  exercise($("#ex", host), { q: "一句话，对你成立的机会是八成，对别人是四成。它说中了，是你的可能翻几倍？", unit: "倍", ok: (v) => Math.abs(v - 2) < 0.01, right: "0.8 ÷ 0.4 = 2。对别人越不成立，这句话越值钱。", wrong: "用对你成立的机会，除以对别人成立的机会。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>做过很多次，大多做得出来</h2><div class="trio">${[["说的事大家都有", "这是根本。1975 年一项实验里，说是心理学家写的，还是占星师写的，只要话一样普通，信的程度就差不多。"], ["说得好听", "被收下最多的那几份，好话约是坏话的五倍；最少的那几份，约两倍。"], ["写着「给你」", "多数实验里，写给你的比写给一般人的更让人信。也有一项没做出来。"]].map(([a, b]) => `<div><b>${a}</b><p>${b}</p></div>`).join("")}</div><div class="verdict">${stamp("ok")}<div><p>${tag("data")} 1949 年的 39 个学生只是开头。到 1985 年，已经攒了一大批后来的实验，可以放在一起看。</p><p>要记住的是它的边界：人不会什么都信，明显对不上的坏话，多半还是会摇头。</p></div></div><p class="lead">算命、星座、热门的性格测试，还有软件给你的「年度总结」，都可以拿这把尺子量一量。</p>${src(["Forer 1949，数字读自 1985 年那篇汇总。", "Dickson 和 Kelly 1985，汇总，读了全文。里面好几项研究人很少。", "好话和坏话的比例是 Sundberg 1955 的，也读自那篇汇总。", "十三句话是我写的，没有搬原来那段。每句对八成人成立，是为了算数设的，没有量过。"])}`
}

export default {
  id: "apt",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看到「说得真准」，找一个会说不准的人", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 90, 204, 116, "b bold"); p.wash(block(180, 52, 120, 112), "a"); p.ink(rect(180, 52, 120, 112), "a bold"); [76, 98, 120, 142].forEach((y, i) => p.ink(line(196, y, i === 3 ? 256 : 284, y), "a")); p.ink(line(114, 106, 176, 100), "soft"); man(p, 384, 204, 116, "a bold"); p.ink(curve([346, 60], [340, 38], [364, 30], [376, 46], [364, 60]) + line(364, 66, 364, 67), "a bold") }, text: "下次读到一段很像自己的话，把它念给一个和你很不一样的朋友。对方也说准，它说的就不是你。", note: "这个办法就是上面「把信换着看」那一步。", ask: "一段话读着句句说中，为什么可能一点消息也没有？", ans: "要看它对别人成不成立。对谁都成立八成，说中了也分不出是你还是别人，前后的可能性一比一。" },
}
