// 性格有几个维度
import { WORDS, HEAPS, match, corr, eigen, people, chance, count } from "./trait.js"
import { rng } from "./kernel.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, h, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, slide, drag, src, rows, addRun } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "five")
let piles = null // 半路离开，回来还在

// ---------- 1 先做 ----------
function step1(host, ctx) {
  piles ??= Array(20).fill(-1)
  const picked = new Set()
  host.innerHTML = `<h2>用二十个词形容人，你会分成几堆？</h2><p class="lead">意思靠得近的，放成一堆。爱分几堆分几堆，没有对错。先点几个词，再点要放的地方；用鼠标也能直接拖。</p><div class="words" id="tray" role="group" aria-label="还没放的词"></div><div class="piles" id="piles"></div><div class="row mid"><button type="button" class="plain" id="undo">全部收回来</button><button type="button" class="main" id="ok" disabled>就这样分</button></div>`
  const word = (i) => `<button type="button" class="word1" data-w="${i}" aria-pressed="${picked.has(i)}">${WORDS[i][0]}</button>`
  const show = (focus) => {
    const used = [...new Set(piles.filter((v) => v >= 0))].sort((a, b) => a - b)
    piles = piles.map((v) => (v < 0 ? v : used.indexOf(v)))
    $("#tray", host).innerHTML = piles.map((v, i) => (v < 0 ? word(i) : "")).join("")
    const say = picked.size ? `放进来` : ""
    $("#piles", host).innerHTML = used.map((_, k) => `<section class="pile" data-p="${k}"><button type="button" class="drop" data-p="${k}" ${picked.size ? "" : "disabled"}>第 ${k + 1} 堆${say ? "，" + say : ""}</button><div>${piles.map((v, i) => (v === k ? word(i) : "")).join("")}</div></section>`).join("") + `<section class="pile fresh" data-p="${used.length}"><button type="button" class="drop" data-p="${used.length}" ${picked.size ? "" : "disabled"}>${picked.size ? "放成新的一堆" : "新的一堆"}</button></section>`
    $("#ok", host).disabled = piles.some((v) => v < 0)
    if (focus) ($(`[data-w="${focus - 1}"]`, host) ?? $("#tray .word1", host) ?? $("#ok", host)).focus({ preventScroll: true })
  }
  const drop = (k) => { if (!picked.size) return; const first = [...picked][0]; picked.forEach((i) => (piles[i] = k)); picked.clear(); show(first + 1) }
  let ghost = null, from = null, moved = false
  host.onclick = (e) => {
    if (moved) { moved = false; return }
    const w = e.target.closest(".word1"), d = e.target.closest(".drop, .pile")
    if (w) { const i = +w.dataset.w; picked.has(i) ? picked.delete(i) : picked.add(i); show(i + 1) } else if (d) drop(+d.dataset.p)
  }
  host.onpointerdown = (e) => { moved = false; const w = e.target.closest(".word1"); if (w && e.pointerType === "mouse" && e.button === 0) { from = [e.clientX, e.clientY, +w.dataset.w]; e.preventDefault() } }
  const move = (e) => {
    if (!from) return
    if (!ghost && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 6) { picked.add(from[2]); ghost = h(`<div class="ghost">${[...picked].map((i) => WORDS[i][0]).join("、")}</div>`); document.body.append(ghost); show() }
    if (ghost) ghost.style.transform = `translate(${e.clientX + 8}px,${e.clientY + 6}px)`
  }
  const up = (e) => {
    if (!from) return
    from = null
    if (!ghost) return
    ghost.remove(); ghost = null; moved = true; setTimeout(() => (moved = false), 0)
    const to = document.elementFromPoint(e.clientX, e.clientY)?.closest(".pile, #tray")
    if (to && host.contains(to)) drop(to.id === "tray" ? -1 : +to.dataset.p); else { picked.clear(); show() }
  }
  addEventListener("pointermove", move); addEventListener("pointerup", up)
  ctx.end(() => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); ghost?.remove(); host.onclick = host.onpointerdown = null })
  $("#undo", host).onclick = (e) => { e.stopPropagation(); piles = Array(20).fill(-1); picked.clear(); show() }
  $("#ok", host).onclick = (e) => { e.stopPropagation(); addRun(S, save, { id: "five", at: new Date().toISOString(), p: piles }); piles = null; ctx.go(2) }
  show()
}

// ---------- 2 你的结果 ----------
const heap = (name, list) => `<li><i>${name}</i>${list.map((w) => `<b>${w}</b>`).join("")}</li>`
function step2(host, ctx) {
  const g = runs().at(-1), k = g ? Math.max(...g.p) + 1 : 0, m = g && match(g.p)
  const together = g ? g.p[1] === g.p[5] || g.p[0] === g.p[18] : false
  host.innerHTML = `<h2>${g ? `你分了 ${k} 堆，九百份回答里是 7 堆` : "九百份回答里，它们落成 7 堆"}</h2><div class="pairs">${g ? `<div><b>你分的</b><ul class="heaps">${Array.from({ length: k }, (_, i) => heap(`第 ${i + 1} 堆`, WORDS.filter((_, j) => g.p[j] === i).map((w) => w[0]))).join("")}</ul></div>` : ""}<div><b>回答里分的</b><ul class="heaps b">${HEAPS.map((n, i) => heap(n, WORDS.filter((w) => w[1] === i).map((w) => w[0]))).join("")}</ul></div></div><p class="lead">${tag("data")} 四百多个大学生给自己打分，四百多个给熟人打分，每人答 413 个词。谁和谁总是一起高、一起低，就落进同一堆。${g ? `那边放在一起的词有 ${m.all} 对，其中 ${m.hit} 对你也放在了一起。` : ""}</p><p class="lead">${together ? "你也把意思相反的词放到了一起。" : "留意「勤奋」和「懒散」：它们在同一堆。"}说一个人勤奋，就很少再说懒散，这也是一起动，只是方向相反。它们是一根线的两头。</p><p class="note">七个堆的名字是我起的。二十个词从研究里每堆挑几个，全表有 413 个。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再分一次" : "先去分一分"}</button></div>`
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const CL = [["外向", "活跃", "开朗"], ["勤奋", "守时", "仔细"], ["急", "冲动", "爱担心"]], BX = (c, i) => 62 + c * 148 + i * 30
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="三丛草，每根草是一个词，被风吹弯">
  ${part("gr", (p) => p.ink(line(16, 236, 464, 236), "bold"))}
  ${CL.map((g, c) => g.map((_, i) => part(`g${c}${i}`, (p) => { p.ink(curve([0, 0], [-3, -46], [2, -96]), c === 1 ? "b bold" : c ? "bold" : "a bold"); p.ink(curve([-1, -40], [-12, -54], [-15, -66]) + curve([0, -58], [11, -70], [13, -82]), c === 1 ? "b" : c ? "" : "a") })).join("")).join("")}
  ${CL.map((g, c) => `<text class="m ${["a", "b", ""][c]}" id="t${c}" x="${BX(c, 1)}" y="270">${g[0]}</text>`).join("")}
  ${CL.map((_, c) => part("w" + c, (p) => p.ink(arrow([-58, 0], [-20, -9], [26, 2]) + curve([-50, 16], [-20, 8], [10, 17]), ["a bold", "b bold", "bold"][c]))).join("")}
  ${part("one", (p) => { p.wash(block(-68, -20, 136, 78), "a"); p.ink(rect(-68, -20, 136, 78), "a bold") })}
  <text class="m a" id="n1" x="${BX(0, 1)}" y="104">外向</text><text class="m a" id="n2" x="${BX(0, 1)}" y="128">活跃</text>
  ${part("cal", (p) => { p.ink(rect(-54, -46, 108, 86), "bold"); p.ink(line(-54, -22, 54, -22)); [0, 1, 2, 3].forEach((i) => [0, 1].forEach((j) => { if ((i + j) % 2 === 0) p.wash(disc(-38 + i * 25, -4 + j * 24, 8), "b"); p.ink(oval(-38 + i * 25, -4 + j * 24, 8), (i + j) % 2 ? "soft" : "b") })) })}
  <text class="m" id="n3" x="330" y="196">这个月聚会了几次</text><text class="m b" id="q1" x="240" y="42">真有几阵风</text><text class="m b" id="q2" x="240" y="42">一根草，几个名字</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 4.6, 5.2, 11), B = fade(t, 11.8, 12.4, 18.2), C = fade(t, 19, 19.6)
  CL.forEach((g, c) => {
    const blow = c === 0 ? Math.sin(Math.max(0, t - 5.2) * 1.5) : c === 1 ? Math.sin(Math.max(0, t - 6.2) * 1.1) : Math.sin(Math.max(0, t - 7) * 1.9), on = t < 4 ? 0.5 * Math.sin(t * 1.4 + c) : A
    g.forEach((_, i) => {
      const x0 = BX(c, i), merge = c === 0 ? fade(t, 13, 14, 18.2, 18.8) : 0, x = x0 + (BX(c, 1) - x0) * merge
      const e = q(`#g${c}${i}`), a = (t < 4 ? on * 12 : A * Math.max(0, blow) * 26) + (i - 1) * 3 * (1 - merge)
      e.setAttribute("transform", `translate(${x.toFixed(1)} 234) rotate(${a.toFixed(1)})`); e.setAttribute("opacity", c ? Math.max(0, 1 - 0.75 * B - C).toFixed(3) : (1 - C).toFixed(3))
    })
    const w = q("#w" + c); w.setAttribute("transform", `translate(${BX(c, 1) - 10} ${108 + c * 8})`); w.setAttribute("opacity", (A * (blow > 0.05 ? 1 : 0.15)).toFixed(3))
    q("#t" + c).setAttribute("opacity", (1 - B - C > 0 ? 1 - B - C : 0).toFixed(3))
  })
  const place = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  const box = q("#one"); box.setAttribute("transform", `translate(${BX(0, 1)} 92)`); box.setAttribute("opacity", Math.max(B * fade(t, 13.6), C).toFixed(3))
  place("n1", Math.max(B * fade(t, 13.6), C)); place("n2", Math.max(B * fade(t, 13.6), C)); place("q1", A); place("q2", B); place("n3", C)
  const cal = q("#cal"); cal.setAttribute("transform", "translate(330 118)"); cal.setAttribute("opacity", C.toFixed(3))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>真有几阵风，还是我们给同一根草起了几个名字？</h2><div id="film"></div>${fold("那「维度」到底是什么", `<p>可以把它当成地图上的方向。东西南北很好用，地上却没有刻着线。</p><p>维度讲的是一群人里，差别大多朝哪几个方向散开。它没说你的身体里装着五个零件。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "说一个人外向，多半也会说活跃、开朗。词总是一丛一丛地动。" }, { t: 4.4, cap: "第一种解释：真有几阵看不见的风。一阵风过来，吹弯一整丛。" }, { t: 11.6, cap: "第二种解释：没有风。是我们给同一根草起了好几个名字，当然一起动。" }, { t: 18.8, cap: "怎么分？别只数词，去数事：这个月聚会几次，今天说了多久的话。" }, { t: 24, cap: "事也跟着一起动，才像真有一阵风。只有词一起动，就可能只是名字起多了。" }, { t: 28, cap: "两样都有一些。问卷分数真能猜中一点日常的表现，可是词也确实挤在一起。" }] })
}

// ---------- 4 再深一层 ----------
const NAMES = ["外向", "体谅", "条理", "起伏", "好奇"]
function step4(host, ctx) {
  let r = 0.6, n = 100, seed = 1
  const cloud = (() => { const g = rng(8); return Array.from({ length: 110 }, () => [g.norm(), g.norm()]) })()
  const scatter = (turn) => (w) => {
    const H = Math.min(300, w), c = w / 2, m = H / 2, k = H / 7.4, s = Math.sqrt(1 - r * r), X = (v) => c + v * k, Y = (v) => m - v * k, a = Math.sqrt(1 + r), b = Math.sqrt(1 - r), q = Math.SQRT1_2
    const el = Array.from({ length: 61 }, (_, i) => { const t = (i / 60) * 2 * Math.PI, u = 2 * a * Math.cos(t), v = 2 * b * Math.sin(t); return [X((u - v) * q), Y((u + v) * q)] })
    return plot(w, H, L(X(-3.3), m, X(3.3), m, "off") + L(c, Y(-3.3), c, Y(3.3), "off") + cloud.map(([x, e]) => D(X(x), Y(r * x + s * e), 3, "half")).join("") + (turn ? P(el, "soft dash") + L(X(-2 * a * q), Y(-2 * a * q), X(2 * a * q), Y(2 * a * q), "a fat") + L(X(-2 * b * q), Y(2 * b * q), X(2 * b * q), Y(-2 * b * q), "b fat") + T(X(2 * a * q) + 8, Y(2 * a * q) + 4, (1 + r).toFixed(1), "hand a", "start") + T(X(2 * b * q) + 8, Y(-2 * b * q) + 14, (1 - r).toFixed(1), "hand b", "start") : "") + T(X(3.3), m - 8, "外向", "soft", "end") + T(c + 8, Y(3.2) + 10, "活跃", "soft", "start"), turn ? `长的方向装 ${(1 + r).toFixed(1)}，短的装 ${(1 - r).toFixed(1)}` : `两个词相关 ${r.toFixed(1)}`)
  }
  const R = corr(people(300, 5))
  const heat = (w) => { const l = 44, s = Math.min(w - l - 4, 340), k = s / 20, H = s + 34; return plot(w, H, R.map((row, i) => row.map((v, j) => `<rect class="bar ${v < 0 ? "b" : "a"}" style="opacity:${Math.min(1, 0.06 + Math.abs(v) * 1.1).toFixed(2)}" x="${(l + j * k).toFixed(1)}" y="${(i * k).toFixed(1)}" width="${(k - 1).toFixed(1)}" height="${(k - 1).toFixed(1)}"/>`).join("")).join("") + NAMES.map((s1, i) => T(l - 6, (i * 4 + 2) * k + 5, s1, "soft", "end") + T(l + (i * 4 + 2) * k, s + 20, s1, "soft")).join(""), "二十乘二十的相关表，对角线上有五个深色方块") }
  const scree = (vals, par, say) => (w) => { const H = 250, l = 30, rr = w - 12, b = 206, top = Math.max(3.4, vals()[0] + 0.3), x = (i) => l + 12 + (i / 19) * (rr - l - 20), y = (v) => b - (v / top) * (b - 14), e = vals(), p = par?.(); return plot(w, H, L(l, 8, l, b) + L(l, b, rr, b) + [0, 1, 2, 3].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + [1, 5, 10, 15, 20].map((v) => T(x(v - 1), b + 20, v, "soft")).join("") + (p ? P(p.map((v, i) => [x(i), y(v)]), "b dash") + T(rr, y(p[0]) - 14, "随机数据", "hand b", "end") : "") + P(e.map((v, i) => [x(i), y(v)]), "a") + e.map((v, i) => D(x(i), y(v), 4.5, p ? (i < count(e, p) ? "a" : "soft") : i < 5 ? "a" : "soft")).join("") + T(rr, 246, "第几个方向", "soft", "end") + T(l + 6, 18, say(e, p), "hand a", "start"), say(e, p)) }
  const ideal = eigen(Array.from({ length: 20 }, (_, i) => Array.from({ length: 20 }, (_, j) => (i === j ? 1 : Math.floor(i / 4) === Math.floor(j / 4) ? 0.49 : 0))))
  let memo = "", mv = null
  const drawn = () => { const k = n + "/" + seed; if (memo !== k) { memo = k; mv = eigen(corr(people(n, seed * 7 + 1))) } return mv }
  const live = scree(drawn, () => chance(n), (e, p) => `数出 ${count(e, p)} 个`)
  const six = (w) => rows(w, [{ name: "一个维度", v: 0.85, c: "a", say: "0.85" }, { name: "两个维度", v: 0.85, c: "a", say: "0.85" }, { name: "五个维度", v: 0.65, c: "b", say: "0.65" }, { name: "六个维度", v: 0.61, c: "b", say: "0.61" }], { gap: 48, min: 0, max: 1, show: (v) => v.toFixed(2), axis: "", label: "一个维度 0.85，两个 0.85，五个最好 0.65，六个最好 0.61" })
  const figs = [scatter(false), scatter(true), heat, scree(() => ideal, null, () => "五个大，后面全小"), live, six]
  const steps = [
    { f: "r = 平均（z₁ × z₂）", s: "一个点是一个人，横着看「外向」打几分，竖着看「活跃」打几分，都换成离平均几个标准差。两个数乘起来再平均，就是相关。拖一拖，点会挤成一条。", side: slide("r", "相关 r", 0, 0.9, 0.1, 0.6, "0.6") },
    { f: "转 45 度：1 + r 和 1 − r", s: `${tag("math")} 每个词自己的散布算 1，两个词一共 2。转个方向看，长的方向装下 1 + r，短的剩 1 − r，加起来还是 2。r 越大，一个方向就越够用。` },
    { f: "二十个词，一张 20 × 20 的表", s: "程序演了三百个人，造的时候就放了五阵风，每阵吹四个词。颜色越深，两个词越是一起动。对角线上能看出五个方块。" },
    { f: "Rv = λv", s: `${tag("math")} 二十个词的表也能转。v 是一个方向，λ 是它装下几个词那么多的差别。四个词两两 0.49，最大的方向装 1 + 3 × 0.49 = 2.47。五个方块，就有五个 2.47，其余都是 0.51。` },
    { f: "只留下比随机还大的", s: `${tag("math")} 人少的时候，乱填的数据也会碰巧冒出一个大方向。所以另造一份完全随机的当对照，谁比它高才留谁。五十个人时，十次里有一两次数错，一百人以上几乎总是 5。`, side: slide("n", "多少个人", 50, 400, 10, 100) + '<div class="row"><button type="button" id="again">换一批人</button></div>' },
    { f: "那真人身上，到底几个", s: `${tag("open")} 图上是别处找到的维度，在中文里像几分，取各自最好的一次，1 是一模一样。一两个还找得到，五个和六个就勉强了。2010 年有人把 12 种语言的 14 套词放在一起比，平均只有三个到处都在。数法一样，词和人换了，答案就会变。` },
  ]
  host.innerHTML = `<h2>从一张相关表里，数出几个方向</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "r", (v) => { r = v; redraw() }, (v) => v.toFixed(1)); drag(host, "n", (v) => { n = v; redraw() })
  $("#again", host).onclick = () => { seed++; redraw() }
  exercise($("#ex", host), { q: "四个词，两两相关都是 0.5。最大的那个方向，装得下几个词那么多的差别？", unit: "个词", ok: (v) => Math.abs(v - 2.5) < 0.01, right: "1 + 3 × 0.5 = 2.5。四个词的差别，一个方向就装下了六成多。", wrong: "一个词自己算 1，再加上它和另外三个词的相关。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>「人有五个维度」，这句话要改一改</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("redo")}<div><p>${tag("data")} 上面是中文那项研究：自己打分和熟人打分，找到的七个方向像不像，1 是一模一样。前四个很像，后三个差一些。</p><p>五个最常用，工具也最多，所以这栋楼往上还是用五个。它是一张好用的地图，不是唯一的一张。</p></div></div><p class="lead">六个维度的说法，多出来一个「诚实谦逊」。2009 年看了七种语言，把骂人和夸人的词也收进来，六个比五个更合适。到底几个，先看你收了哪些词，又问了谁。</p>${src(["Zhou 等 2009，中文七个维度，读了全文；二十个词的分堆照它的表。", "De Raad 等 2010，12 种语言、14 套词，只读了摘要。", "Saucier 2009，七种语言的六个维度，读了大部分。", "「诚实谦逊」的说法，读的是百科条目。", "四百多人都是上海和广州的大学生。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [["让人还是顾自己", 0.96], ["坏心肠", 0.95], ["活泼还是安静", 0.92], ["温和还是急", 0.89], ["勤快还是懒", 0.77], ["娇不娇", 0.77], ["特别还是平常", 0.68]].map(([name, v]) => ({ name, v, c: v > 0.85 ? "a" : "b", say: v.toFixed(2) })), { gap: 46, show: (v) => v.toFixed(2), label: "七个方向在两批人里的相像程度：0.96、0.95、0.92、0.89、0.77、0.77、0.68" }))
}

export default {
  id: "five",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "形容一个人，别只用一个词", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 92, 204, 116, "a bold"); const c = [300, 112]; [[300, 26], [386, 88], [354, 188], [246, 188], [214, 88]].forEach((e, i) => { p.ink(line(...c, ...e), i % 2 ? "b bold" : "a bold"); p.wash(disc(...e, 13), i % 2 ? "b" : "a"); p.ink(oval(...e, 13.6), i % 2 ? "b bold" : "a bold") }); p.ink(arrow([124, 106], [160, 92], [196, 100]), "bold") }, text: "下次想说「这人就是内向」，多说两个方向：话不多，做事很有条理，脾气平稳。一个词只看见一个方向，人就被压扁了。", note: "这是从「差别不止一个方向」推出来的建议，没有专门的实验查过。", ask: "一张 20 个词的相关表，怎么决定该留几个方向？", ans: "把表转个方向，看每个方向装下多少差别。再造一份完全随机的数据当对照，只留比随机还大的。换了词、换了人，数出来的也可能不一样。" },
}
