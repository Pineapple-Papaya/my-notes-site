// 玩暴力游戏会变坏吗
import { cloud, need, see, halves, left, over } from "./pair.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "game")
const TRUE = [0.44, 0.059]
const pad = (p, x, y, k, c) => p.at(x, y, k, () => { p.wash("M-36 -8Q0 -22 36 -8Q54 14 40 30Q26 30 18 16H-18Q-26 30 -40 30Q-54 14 -36 -8Z", c); p.ink(curve([-36, -9], [0, -17], [36, -9], [50, 14], [39, 31], [18, 16], [-18, 16], [-39, 31], [-50, 14], [-36, -9]), c + " bold"); p.ink(line(-24, -4, -24, 10) + line(-31, 3, -17, 3) + oval(20, 6, 3.4) + oval(30, -1, 3.4), "bold") })
const fist = (p, x, y, k, c) => p.at(x, y, k, () => { p.wash(block(-22, -16, 44, 34), c); p.ink(rect(-22, -16, 44, 34) + line(-11, -16, -11, 2) + line(0, -16, 0, 2) + line(11, -16, 11, 2) + line(-22, 3, 22, 3), c + " bold"); p.ink(line(30, -22, 38, -30) + line(33, 0, 45, 0) + line(30, 20, 38, 28), "bold") })
const dots = (w, r, names, { c = "a", H = 250, seed = 7 } = {}) => { const l = 26, R = w - 12, b = H - 40, X = (a) => l + ((a + 3.1) / 6.2) * (R - l), Y = (a) => b - ((a + 3.1) / 6.2) * (b - 12), cut = (v) => Math.max(-3, Math.min(3, v)); return plot(w, H, L(l, 8, l, b) + L(l, b, R, b) + cloud(r, 200, seed).map(([x, y]) => D(X(cut(x)), Y(cut(y)), 3, c)).join("") + T(R, b + 22, names[0] + " →", "hand", "end") + T(l + 6, 22, "↑ " + names[1], "hand", "start"), `${names[0]}和${names[1]}，相关 ${r.toFixed(2)}`) }

// ---------- 1 先做 ----------
const ASK = [["先练个手：身高和体重", ["身高", "体重"], "每个点是一个人。拖一拖，让这团点像你心里想的那样：高的人，是不是也重？"], ["现在猜：玩暴力游戏，和后来动手打人", ["玩得多", "爱动手"], "跟着孩子几个月到几年。一开始玩得多的，后来是不是更爱动手？同样拖成你觉得的样子。"]]
function step1(host, ctx) {
  const got = []
  host.innerHTML = `<h2>玩暴力游戏，会让人变坏吗？</h2><div class="wide">${draw(480, 170, (p) => { pad(p, 130, 80, 1.5, "a"); p.ink(arrow([210, 84], [250, 78], [292, 84]), "bold"); p.raw('<text class="t b" x="251" y="62">？</text>'); fist(p, 354, 86, 1.4, "b") }, { cls: "go", label: "手柄指向拳头，中间一个问号" })}</div><p class="lead">先别答会不会，先猜有多大。</p><div class="row mid"><button type="button" class="main" id="go">拖出来看看</button></div>`
  const ask = () => {
    const k = got.length, [head, names, say] = ASK[k]
    let r = 0
    host.innerHTML = `<h2>${head}</h2><p class="lead">${say}</p><div class="wide" id="c"></div><div class="gauge"><label for="g">连得多紧</label><input id="g" type="range" min="0" max="90" step="1" value="0"><p><span>毫无关系</span><output>拖一拖</output><span>几乎一条线</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>${k ? "看结果" : "就这样"}</button></div>`
    const go = chart($("#c", host), ctx, (w) => dots(w, r, names)), s = $("#g", host)
    const set = () => { r = +s.value / 100; $("output", host).textContent = r.toFixed(2); $("#ok", host).disabled = false; go() }
    s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
    $("#ok", host).onclick = () => { got.push(r); if (got.length < 2) { ask(); scrollTo(0, 0) } else { addRun(S, save, { id: "game", at: new Date().toISOString(), got }); ctx.go(2) } }
  }
  $("#go", host).onclick = ask
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)?.got, v = g?.[1]
  host.innerHTML = `<h2>${!g ? "有一点关系，小到这团点里看不出来" : v > 0.15 ? `你猜 ${v.toFixed(2)}，量出来约 0.06` : v < 0.02 ? "你猜毫无关系，量出来约 0.06，差得不远" : `你猜 ${v.toFixed(2)}，和量出来的 0.06 很近`}</h2><div class="duo"><div id="a"></div><div id="b"></div></div><p class="lead">${tag("data")} 2020 年合起来 28 项跟踪研究，约两万一千个青少年。${g ? "橙的是你拖的，青的是量出来的。" : ""}</p><h3>放进别的事里比一比</h3><div class="wide" id="l"></div><p class="lead">比止痛药对疼的作用小，比阿司匹林防心脏病那次大。小不等于没有，也不等于严重。${g ? `身高和体重你猜 ${g[0].toFixed(2)}，美国成年人里是 0.44。` : ""}</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一次" : "先去拖一拖"}</button></div>`
  chart($("#a", host), ctx, (w) => dots(w, g ? v : 0.44, g ? ["玩得多", "爱动手"] : ["身高", "体重"], { c: "b", H: 230 }) ); chart($("#b", host), ctx, (w) => dots(w, 0.059, ["玩得多", "爱动手"], { H: 230 }))
  chart($("#l", host), ctx, (w) => rows(w, [["身高和体重", 0.44, "soft"], ["吃布洛芬和不那么疼", 0.14, "a"], ["吃抗过敏药和少打喷嚏", 0.11, "a"], ["玩暴力游戏和后来动手", 0.059, "b"], ["吃阿司匹林和少死于心梗", 0.02, "a"]].map(([name, v, c]) => ({ name, v, c, say: v === 0.059 ? "0.06" : String(v) })), { max: 0.6, ticks: [0, 0.2, 0.4, 0.6], show: (v) => v, axis: "相关", gap: 46, label: "0.44、0.14、0.11、0.06、0.02" }))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：玩了才学坏，或者本来爱动手的人也爱玩">
  ${part("pd", (p) => pad(p, 0, 0, 1.2, "a"))}${part("fs", (p) => fist(p, 0, 0, 1.15, "b"))}
  ${part("go", (p) => p.ink(arrow([160, 206], [240, 194], [318, 206]), "a fat"))}
  ${part("tr", (p) => { p.wash(disc(0, 0, 78, 32), "b"); p.ink(oval(0, 0, 79, 33), "b bold"); p.raw('<text class="m b" x="0" y="6">本来就爱动手</text>') })}
  ${part("l1", (p) => p.ink(arrow([200, 108], [140, 126], [112, 164]), "b bold"))}${part("l2", (p) => p.ink(arrow([280, 108], [340, 126], [368, 164]), "b bold"))}
  <text class="m a" id="nA" x="240" y="272">玩着玩着，学会了</text><text class="m b" id="nB" x="240" y="272">是同一件事的两个样子</text>
  <g id="bars">${[["r1", 66, "扣掉一开始有多爱动手", "a"], ["r2", 132, "再扣掉家里、性别等等", "a"], ["r3", 198, "2020 年重算一遍", "a"], ["r4", 264, "只看做得最细的十项", "b"]].map(([id, y, n, c]) => `<text class="m" x="50" y="${y - 10}" style="text-anchor:start">${n}</text><rect id="${id}" class="bar ${c}" x="50" y="${y}" width="1" height="22"/><text class="m ${c}" id="v${id}" x="60" y="${y + 17}" style="text-anchor:start"></text>`).join("")}</g></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const all = fade(t, 0.1, 0.5, 17.6), A = fade(t, 4, 4.6, 10), B = fade(t, 10.8, 11.4, 17.4)
  put(q, "pd", 96, 204, all); put(q, "fs", 380, 206, all); put(q, "go", 0, 0, A); put(q, "nA", 0, 0, A)
  put(q, "tr", 240, 74, B); put(q, "l1", 0, 0, B * fade(t, 12.4)); put(q, "l2", 0, 0, B * fade(t, 13.4)); put(q, "nB", 0, 0, B); put(q, "bars", 0, 0, fade(t, 18.2))
  ;[["r1", 0.106, 19], ["r2", 0.078, 21.2], ["r3", 0.059, 23.6], ["r4", 0.012, 26.4]].forEach(([id, v, a]) => { const k = mix(t, a, a + 1), W = 3000 * v * k; q("#" + id).setAttribute("width", Math.max(1, W).toFixed(1)); const n = q("#v" + id); n.setAttribute("x", (60 + W).toFixed(1)); n.textContent = k > 0.02 ? (v * k).toFixed(2) : "" })
}
function step3(host, ctx) {
  host.innerHTML = `<h2>玩了才学坏，还是本来就爱动手？</h2><div id="film"></div>${fold("真的让人去玩两个月", `<p>2019 年发表的一个实验，90 个成年人抽签分三组：玩两个月《侠盗猎车手 5》，玩两个月《模拟人生 3》，什么都不玩。最后剩 77 人。</p><p>比了 208 次，有 8 次过了「显著」的线。可是什么都没有，碰巧也该有约 10 次。人少，也只有成年人。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "玩得多的孩子，后来动手也多一点点。谁带着谁？" }, { t: 3.8, cap: "第一种解释：玩着玩着，学会了用拳头。" }, { t: 10.4, cap: "第二种解释：本来就爱动手的人，也更爱玩这种游戏。两头都是它带出来的。" }, { t: 17.6, cap: "怎么分？先问清一开始有多爱动手，扣掉，再看几年后还多出多少。" }, { t: 20.8, cap: "2018 年：扣掉原来的脾气，剩 0.11；再扣掉家里、性别这些，0.08。" }, { t: 23.4, cap: "2020 年重算：0.06。做得最细的十项，只剩 0.01。" }, { t: 28, cap: "越扣越小，第二种解释站住了一部分。剩下那一点，是游戏造成的，还是没扣干净，正在吵。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let n = 200, rel = 70, cutAt = 10
  const share = (w) => { const k = Math.min(24, (w - 20) / 20), x0 = (w - 20 * k) / 2; return plot(w, 15 * k + 46, Array.from({ length: 300 }, (_, i) => `<rect class="bar ${i ? "off" : "b"}" x="${x0 + (i % 20) * k + 1}" y="${10 + Math.floor(i / 20) * k}" width="${k - 2}" height="${k - 2}"/>`).join("") + T(w / 2, 15 * k + 36, "三百格里，它占一格", "hand b"), "三百格里占一格") }
  const curve2 = (w) => { const H = 238, l = 46, r = w - 16, b = 182, x = (v) => l + (v / 4000) * (r - l), y = (v) => 14 + (1 - v) * (b - 14), ns = Array.from({ length: 80 }, (_, i) => 20 + i * 50), v = see(0.059, n); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((a) => T(l - 6, y(a) + 5, pct(a, 0), "soft", "end")).join("") + [0, 1000, 2000, 3000, 4000].map((a) => T(x(a), b + 22, a, "soft", a === 4000 ? "end" : "middle")).join("") + T(r, 230, "几个人", "soft", "end") + L(l, y(0.8), r, y(0.8), "soft dash") + P(ns.map((a) => [x(a), y(see(0.059, a))]), "a bold") + D(x(n), y(v), 8, "b") + T(Math.min(w - 78, x(n) + 14), v < 0.35 ? y(v) - 14 : y(v) + 26, pct(v, 0), "hand b xl", v < 0.35 ? "middle" : "start"), `${n} 人，看得见的机会 ${pct(v, 0)}`) }
  const resid = (w) => { const v = left(rel / 100), H = 250, l = 14, r = w - 14, x = (a) => l + (a / 0.2) * (r - l); return plot(w, H, draw3(w) + T(l, 172, "不扣脾气", "hand", "start") + `<rect class="bar off" x="${l}" y="180" width="${x(0.15) - l}" height="18"/>` + T(x(0.15) + 8, 195, "0.15", "hand", "start") + T(l, 220, `脾气量得 ${rel}% 准，扣掉`, "hand b", "start") + `<rect class="bar b" x="${l}" y="228" width="${Math.max(1, x(v) - l)}" height="18"/>` + T(x(v) + 8, 243, v.toFixed(2), "hand b", "start"), `真作用是零，扣完还剩 ${v.toFixed(2)}`) }
  const draw3 = (w) => { const a = w * 0.2, b = w * 0.8, m = w / 2; return `<rect class="bar" x="${m - 46}" y="12" width="92" height="32"/>` + T(m, 34, "脾气", "hand b") + `<rect class="bar" x="${a - 40}" y="104" width="80" height="32"/>` + T(a, 126, "玩", "hand a") + `<rect class="bar" x="${b - 40}" y="104" width="80" height="32"/>` + T(b, 126, "动手", "hand a") + L(m - 40, 46, a + 10, 102, "b bold") + L(m + 40, 46, b - 10, 102, "b bold") + L(a + 44, 120, b - 44, 120, "soft dash") + T((a + m) / 2 - 18, 74, "0.3", "hand b") + T((b + m) / 2 + 18, 74, "0.5", "hand b") + T(m, 112, "没有作用", "soft") }
  const line2 = (w) => { const H = 236, l = 16, r = w - 16, b = 180, m = 0.102, s = 0.05, lo = -0.08, hi = 0.3, x = (v) => l + ((v - lo) / (hi - lo)) * (r - l), f = (v) => Math.exp(-((v - m) ** 2) / (2 * s * s)), y = (v) => b - f(v) * 128, c = cutAt / 100, xs = Array.from({ length: 77 }, (_, i) => lo + i * 0.005), up = xs.filter((v) => v >= c - 1e-9); return plot(w, H, L(l, b, r, b) + [0, 0.1, 0.2, 0.3].map((v) => T(x(v), b + 22, v, "soft", v === 0.3 ? "end" : "middle")).join("") + (up.length > 1 ? P([[x(up[0]), b], ...up.map((v) => [x(v), y(v)]), [x(up.at(-1)), b]], "band", true) : "") + P(xs.map((v) => [x(v), y(v)]), "a bold") + L(x(c), 24, x(c), b, "b dash") + T(l, 22, `线画在 ${c.toFixed(2)}，过线的有 ${pct(over(c), 0)}`, "hand b", "start") + T(r, 230, "各项研究的真作用", "soft", "end"), `线画在 ${c.toFixed(2)}，过线 ${pct(over(c), 0)}`) }
  const figs = [share, curve2, resid, line2, line2]
  const steps = [
    { f: "0.059 × 0.059 = 0.35%", s: `${tag("math")} 孩子和孩子爱不爱动手，差别很大。知道他玩多少，只能说清其中的千分之三四。换个说法：玩得多的一半人里，动手偏多的有 53%；玩得少的，47%。` },
    { f: `要 ${need(0.059)} 个人，才有八成把握看见`, s: "两百个人的研究，多半看不出来，偶尔看出来，也是碰巧偏大的那次。所以新闻里一会儿说有、一会儿说没有，不奇怪。拖一拖人数。", side: slide("n", "几个人", 50, 4000, 50, 200) },
    { f: "扣不干净，也会剩一点", s: `${tag("math")} 假如玩游戏一点作用也没有，脾气带着两头走。脾气是用问卷量的，量不准，就扣不干净。准到七成，还会剩 0.05，和真量出来的差不多。拖到 100，才回到零。这只说明有可能，不证明就是这样。`, side: slide("r", "脾气量得几成准", 0, 100, 5, 70, "70%") },
    { f: "多大才算大", s: `${tag("data")} 2019 年有人把吵架两边的数据用同一把尺子重算。拿 2018 年那批来说：几乎全在零的右边，过 0.1 的约一半，过 0.2 的只有 3%。数据差不多，线画在哪儿，话就怎么说。`, side: slide("c", "线画在哪儿", 0, 25, 1, 10, "0.10") },
    { f: "现在还在争什么", s: `${tag("open")} 一派说：小不等于不要紧，把相关一平方，是把它看轻了。另一派说：0.1 以下，分不清是游戏还是没扣干净。两边的数据倒是说到一块儿：真作用几乎不会大过 0.2。` },
  ]
  host.innerHTML = `<h2>0.06，到底有多小</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "n", (v) => { n = v; redraw() }); drag(host, "r", (v) => { rel = v; redraw() }, (v) => v + "%"); drag(host, "c", (v) => { cutAt = v; redraw() }, (v) => (v / 100).toFixed(2))
  exercise($("#ex", host), { q: "两件事的相关是 0.3，知道一件，能说清另一件百分之几的差别？", unit: "%", ok: (v) => Math.abs(v - 9) < 0.05, right: "0.3 × 0.3 = 0.09。听着不小的相关，也只说清 9%。", wrong: "相关自己乘自己，再换成百分数。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>「会让孩子变坏」说重了</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("redo")}<div><p>${tag("data")} 2018 年 24 项、一万七千多人，0.08。2020 年 28 项、两万一千人，0.06。做得越细，越靠近零。</p><p>2019 年英国 1004 个孩子，由大人来填孩子惹不惹事，由别人来判游戏暴不暴力，结果是 0.01。</p></div></div><p class="lead">更稳的说法是：平均有一点点联系，小到看不出单个孩子。是不是游戏造成的，还没定。这不等于小孩什么都能玩，也没有说到玩太久会不会耽误睡觉和功课。</p>${src(["Drummond、Sauer 和 Ferguson 2020，读了全文。", "Prescott、Sargent 和 Hull 2018，读了全文。", "Mathur 和 VanderWeele 2019，读了全文。钟形图是按他们给的三个百分数配出来的。", "Przybylski 和 Weinstein 2019，读了全文。", "Kühn 等 2019，读了全文的大部分。", "身高、吃药那几条，来自 Meyer 等 2001 的总表。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "2018 年，24 项跟踪", v: 0.078, lo: 0.053, hi: 0.102, c: "b", say: "0.08" }, { name: "2020 年，28 项跟踪", v: 0.059, lo: 0.034, hi: 0.084, c: "a", say: "0.06" }, { name: "其中做得最细的 10 项", v: 0.012, lo: -0.01, hi: 0.034, c: "a", say: "0.01" }, { name: "2019 年，英国 1004 人", v: 0.01, lo: -0.08, hi: 0.1, c: "soft", say: "0.01" }], { min: -0.1, max: 0.2, ticks: [-0.1, 0, 0.1, 0.2], show: (v) => v, axis: "相关", gap: 50, label: "0.08、0.06、0.01、0.01，后两个碰到零" }))
}

export default {
  id: "game",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听到「有关」，先问有多大", art: (p) => { p.wash(block(60, 34, 170, 130), "s"); p.ink(rect(59, 33, 172, 132), "bold"); p.raw('<text class="t" x="145" y="78">「有关！」</text>'); p.ink([100, 120, 140].map((y) => line(80, y, 208, y)).join(""), "soft"); man(p, 350, 206, 116, "a bold"); p.wash(disc(350, 144, 25, 57), "a"); p.ink(oval(272, 104, 30), "b bold"); p.ink(line(294, 126, 328, 152), "b bold"); p.raw('<text class="t b" x="272" y="112">几？</text>'); p.ink(line(30, 208, 450, 208), "soft") }, text: "看到「某某和某某有关」的新闻，往下找一个数：相关是几，或者一百人里差几个。找不到，就先当没说。", note: "这是读数字的习惯，不是哪项研究测过的办法。", ask: "游戏一点作用也没有，扣掉原来的脾气以后，为什么还可能剩一点相关？", ans: "脾气是用问卷量的，量不准就扣不干净。脾气带着「爱玩」和「动手」两头走，没扣掉的那部分，就算到游戏头上了。" },
}
