// 你心里的「我」有多大
import { apart, gapZ } from "./seeing.js"
import { sdt } from "./kernel.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { shuffle } from "./bench.js"
import { $, $$, chart, plot, T, L, D, tag, stamp, fold, player, derive, exercise, frac, root, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

export const WORDS = "细心 大方 安静 直率 幽默 固执 勤快 害羞 冷静 热情 急躁 温和 好奇 马虎 果断 谦虚 挑剔 开朗 沉稳 倔强 坦白 懒散 机灵 随和 严肃 天真 拘谨 活泼 耐心 冲动 节俭 健谈 敏锐 古板 豁达 老实 多疑 乐观 含蓄 洒脱".split(" ")
const WHO = ["最亲的一个人", "一个好朋友", "一个不太熟的同学"], ASK = ["像我吗？", "像那位朋友吗？", "是夸人的词吗？"], NAME = ["想到自己", "想到朋友", "想词的意思"], C = ["b", "a", "soft"]
const runs = () => S().runs.filter((r) => r.id === "self")
const circles = (w, h, f, r) => { const d = f >= 1 ? 0 : apart(f), a = w / 2 - (d * r) / 2, b = w / 2 + (d * r) / 2; return `<svg class="ios" viewBox="0 0 ${w} ${h}" aria-hidden="true"><circle class="wash b" cx="${a.toFixed(1)}" cy="${h / 2}" r="${r}"/><circle class="wash a" cx="${b.toFixed(1)}" cy="${h / 2}" r="${r}"/><circle class="ink b" cx="${a.toFixed(1)}" cy="${h / 2}" r="${r}"/><circle class="ink a" cx="${b.toFixed(1)}" cy="${h / 2}" r="${r}"/></svg>` }
const LEVEL = [0, 0.1, 0.22, 0.36, 0.52, 0.7, 0.88]

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const deck = shuffle([...WORDS]), old = deck.slice(0, 24).map((w, i) => ({ w, k: i % 3 })), fresh = deck.slice(24)
  const near = [0, 0, 0], done = [false, false, false]
  const start = () => {
    host.innerHTML = `<h2>一个圈是你，一个圈是对方。叠多少？</h2><p class="lead">心里各想一个人，不用写名字。拖到最像你们关系的样子。</p><div class="near">${WHO.map((n, i) => `<div><b id="w${i}">${n}</b><div class="pic">${circles(200, 100, 0, 40)}</div><input type="range" min="1" max="7" step="1" value="1" data-i="${i}" aria-labelledby="w${i}"></div>`).join("")}</div><div class="row mid"><button type="button" class="main" id="go" disabled>接着，看几个词</button></div>`
    $$(".near input", host).forEach((s) => { const set = () => { const i = +s.dataset.i; near[i] = +s.value; done[i] = true; $(".pic", s.parentElement).innerHTML = circles(200, 100, LEVEL[near[i] - 1], 40); $("#go", host).disabled = !done.every(Boolean) }; s.oninput = set; s.onclick = set })
    $("#go", host).onclick = () => judge(shuffle([...old]), 0)
  }
  const judge = (list, n) => {
    const x = list[n]
    host.innerHTML = `<p class="purse">${n + 1} / 24</p><div class="card said big3"><p class="${C[x.k]}">${ASK[x.k]}</p><b>${x.w}</b></div><div class="row mid tall"><button type="button" data-a="1">是</button><button type="button" data-a="0">不是</button></div><p class="note">朋友就想刚才那一位。答什么都行，不会存下来。</p>`
    $$("[data-a]", host).forEach((b) => (b.onclick = () => (n < 23 ? judge(list, n + 1) : rest())))
    if (n) $("[data-a]", host).focus({ preventScroll: true })
  }
  const rest = () => {
    const a = 3 + Math.floor(Math.random() * 6), left = [97, 89, 83][Math.floor(Math.random() * 3)]
    host.innerHTML = `<h2>歇一下脑子</h2><p class="lead">从 ${left} 开始，心里每次减 ${a}，减五次。停在几？</p><form class="row mid"><input id="r" inputmode="numeric" autocomplete="off" aria-label="减五次以后的数" size="5"><button type="submit" class="main">好了</button></form>`
    $("form", host).onsubmit = (e) => { e.preventDefault(); test(shuffle([...old, ...fresh.map((w) => ({ w, k: 3 }))]), 0, []) }
    $("#r", host).focus({ preventScroll: true })
  }
  const test = (list, n, out) => {
    host.innerHTML = `${n ? "" : "<h2>没说过要考：这个词刚才见过吗？</h2>"}<p class="purse">${n + 1} / 40</p><div class="card said big3"><b>${list[n].w}</b></div><div class="row mid tall"><button type="button" data-a="1">见过</button><button type="button" data-a="0">没见过</button></div>`
    $$("[data-a]", host).forEach((b) => (b.onclick = () => { out.push([list[n].k, +b.dataset.a]); if (n < 39) test(list, n + 1, out); else { addRun(S, save, { id: "self", at: new Date().toISOString(), near, mem: [0, 1, 2, 3].map((k) => out.filter((o) => o[0] === k && o[1]).length) }); ctx.go(2) } }))
    $("[data-a]", host).focus({ preventScroll: true })
  }
  start()
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const r = runs().at(-1), m = r?.mem
  const top = m ? (m[0] > m[1] + 1 && m[0] > m[2] + 1 ? "想到自己的那些词，你记住得最多" : m[1] > m[0] + 1 && m[1] > m[2] + 1 ? "想到朋友的那些词，你记住得最多" : m[2] > m[0] + 1 && m[2] > m[1] + 1 ? "这一次，想词意的记住得最多" : "这一次，三种差不多") : "和自己沾上边的词，记得更牢"
  host.innerHTML = `<h2>${top}</h2>${r ? `<div class="near seen3">${WHO.map((n, i) => `<div><b>${n}</b>${circles(200, 100, LEVEL[r.near[i] - 1], 40)}<span>${r.near[i]} / 7</span></div>`).join("")}</div><div class="wide" id="mem"></div><p class="lead">${tag("data")} 每种 8 个词。没见过的 16 个里，你也说「见过」${m[3]} 个。</p><p class="note">8 个词太少，差一两个多半是运气。圈怎么叠，词怎么记，都说明不了你是哪一类人，也说明不了关系好坏。</p>` : ""}<h3>别人是这样叠的</h3><div class="wide" id="ios"></div><p class="lead">${tag("data")} 2015 年 120 个美国人，每人只画一种关系，满分 7。</p><div class="row mid"><button type="button" class="plain" id="redo">${r ? "再做一次" : "先去做一次"}</button></div>`
  if (r) chart($("#mem", host), ctx, (w) => { const H = 200, k = (w - 30) / 3, b = 156; return plot(w, H, L(14, b, w - 14, b) + NAME.map((n, i) => { const x = 15 + i * k + k * 0.24, q = k * 0.52, v = (m[i] / 8) * 118; return `<rect class="bar ${C[i] === "soft" ? "off" : C[i]}" x="${x}" y="${b - v}" width="${q}" height="${v}"/>` + T(x + q / 2, b - v - 10, `${m[i]} 个`, "hand") + T(x + q / 2, b + 24, n, "") }).join(""), `想到自己 ${m[0]} 个，朋友 ${m[1]} 个，词意 ${m[2]} 个`) })
  chart($("#ios", host), ctx, (w) => rows(w, [{ name: "很亲近的人", v: 5.2, c: "b", say: "5.2" }, { name: "朋友", v: 3.7, c: "a", say: "3.7" }, { name: "认识的人", v: 2.3, c: "soft", say: "2.3" }], { min: 1, max: 7, ticks: [1, 4, 7], show: (v) => v, gap: 48, label: "亲近的人 5.2，朋友 3.7，认识的人 2.3" }))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const tagw = (id, c, s) => part(id, (p) => { p.wash(block(-28, -16, 56, 32), c); p.ink(rect(-29, -17, 58, 34), c); p.raw(`<text class="m" x="0" y="7">${s}</text>`) })
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="词放进自己的抽屉，或者挂在很多钩子上">
  ${tagw("w", "s", "细心")}
  ${part("dr", (p) => { p.ink(rect(48, 84, 136, 130), "a bold"); p.ink(line(48, 127, 184, 127) + line(48, 170, 184, 170), "a"); p.wash(block(49, 85, 134, 41), "a"); p.ink(oval(116, 118, 3) + oval(116, 161, 3) + oval(116, 204, 3), "a"); p.raw('<text class="m a" x="116" y="111">我</text><text class="m soft" x="116" y="153">朋友</text><text class="m soft" x="116" y="196">路人</text>') })}
  ${part("web", (p) => { [[296, 90], [430, 84], [446, 160], [404, 218], [300, 208], [278, 146]].forEach(([x, y]) => { p.ink(line(362, 150, x, y), "b"); p.wash(disc(x, y, 11), "b"); p.ink(oval(x, y, 12), "b") }); p.ink(oval(362, 150, 30, 18), "b bold"); p.raw('<text class="m b" x="362" y="157">细心</text>') })}
  ${part("mid", (p) => p.ink(line(240, 40, 240, 262), "soft dash"))}
  <text class="m a" id="nA" x="116" y="286">「我」有专用抽屉</text><text class="m b" id="nB" x="362" y="286">挂的钩子多</text>
  ${part("kin", (p) => { man(p, 0, 0, 74, "bold"); })}<text class="m" id="nK" x="240" y="34">换成你很熟的人呢？</text></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const go = mix(t, 7, 8.6)
  put(q, "w", 240 - 124 * go, 60 + 45 * go, fade(t, 0.4) * (1 - mix(t, 8.4, 9.4)))
  put(q, "mid", 0, 0, fade(t, 5, 5.6, 19)); put(q, "dr", 0, 0, fade(t, 5)); put(q, "nA", 0, 0, fade(t, 5.6)); put(q, "web", 0, 0, fade(t, 13)); put(q, "nB", 0, 0, fade(t, 13.6))
  put(q, "nK", 0, 0, fade(t, 20)); put(q, "kin", 240, 236, fade(t, 20.4))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>专用的抽屉，还是钩子挂得多？</h2><div id="film"></div>${fold("量出来是哪一种", `<p>和不熟的人比，想到自己记得更好，差 0.41。和很亲近的人比，差 0.20，少了一半，没有没。</p><p>所以熟悉能解释一部分，自己还有一点特别。两种都要。</p>`)}`
  player($("#film", host), ctx, { dur: 30, svg: film(), tick: pose, marks: [{ t: 0, cap: "看到「细心」，有人问你：像你吗？后来你就记得这个词。" }, { t: 5, cap: "第一种解释：心里有个「我」的专用抽屉，放进去就不容易丢。" }, { t: 13, cap: "第二种解释：不是抽屉特别。想自己时能想起很多事，一个词挂上许多钩子。" }, { t: 20, cap: "怎么分？换成你很熟的人。钩子也多，抽屉却不是「我」的。" }, { t: 24.6, cap: "要是第二种，很熟的人该和自己一样好记。要是第一种，自己该一直领先。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let n = 8, cn = 59, us = 50
  const hit = (w) => rows(w, [{ name: "想到自己", v: 0.8, c: "b", say: "80% 说见过" }, { name: "其实没见过", v: 0.2, c: "soft", say: "20% 也说见过" }], { label: "见过的 80% 说见过，没见过的 20% 也说见过" })
  const noise = (w) => { const p = 0.7, s = Math.sqrt((p * (1 - p)) / n); return rows(w, [{ name: `${n} 个词，记住七成`, v: p, lo: Math.max(0, p - 1.96 * s), hi: Math.min(1, p + 1.96 * s), c: "b", say: `上下晃 ${pct(1.96 * s, 0)}` }], { gap: 80, label: `上下晃 ${pct(1.96 * s, 0)}` }) }
  const two = (w) => rows(w, [{ name: "自己，比词的意思", v: 0.65, lo: 0.58, hi: 0.71, c: "soft", say: "0.65" }, { name: "自己，比不熟的人", v: 0.41, lo: 0.34, hi: 0.49, c: "a", say: "0.41" }, { name: "自己，比很亲近的人", v: 0.2, lo: 0.07, hi: 0.33, c: "b", say: "0.20" }], { max: 0.8, ticks: [0, 0.2, 0.4, 0.6, 0.8], show: (v) => v, label: "三种比较：0.65，0.41，0.20" })
  const cross = (w) => { const H = 270, l = 46, r = w - 16, b = 200, y = (v) => b - ((v - 40) / 30) * 170, xs = [l + (r - l) * 0.22, l + (r - l) * 0.78], g = 64 - cn - (64 - us); return plot(w, H, L(l, 20, l, b) + L(l, b, r, b) + [40, 55, 70].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + L(xs[0], y(64), xs[1], y(cn), "b bold") + L(xs[0], y(64), xs[1], y(us), "a bold") + D(xs[0], y(64), 6) + D(xs[1], y(cn), 6, "b") + D(xs[1], y(us), 6, "a") + T(xs[0], b + 24, "想到自己", "") + T(xs[1], b + 24, "想到亲近的人", "") + T(xs[1] + 12, y(cn) - 8, "甲地", "hand b", "start") + T(xs[1] + 12, y(us) + 18, "乙地", "hand a", "start") + T(w / 2, 256, g === 0 ? "两条线平行：看不出文化差别" : `两条线差的差：${Math.abs(g)}`, "hand"), "两地的两条线") }
  const people = (w) => { const k = Math.min(24, (w - 40) / 13), x0 = (w - 13 * k) / 2; return plot(w, 200, T(w / 2, 26, "2007 年那次：两边各 13 人", "hand") + Array.from({ length: 26 }, (_, i) => D(x0 + (i % 13) * k + k / 2, 64 + Math.floor(i / 13) * 50, k * 0.3, i < 13 ? "b" : "a")).join("") + T(w / 2, 170, "同样看得清，要的总人数是单组比较的 4 倍", ""), "两边各 13 人") }
  const map = (w) => { const W = Math.min(w, 420), x0 = (w - W) / 2, k = W / 11; let s = ""; for (let i = 0; i < 55; i++) s += D(x0 + (i % 11) * k + k / 2, 30 + Math.floor(i / 11) * k, k * 0.28, ["a", "b", "soft", ""][(i * 7 + Math.floor(i / 11)) % 4]); return plot(w, 5 * k + 70, s + T(w / 2, 5 * k + 54, "55 个文化群体，不止两种颜色（示意）", "soft"), "55 个文化群体，示意") }
  const figure = (w, i) => [hit, noise, two, two, cross, people, map][i](w)
  const steps = [
    { f: "记住了 = 说见过的 − 乱说见过的", s: "有人见什么都说见过。所以要放没见过的词进去，把乱猜的扣掉。" },
    { f: `SE = ${root(frac("p (1 − p)", "n"))}`, s: "你每种只看了 8 个词。拖一拖，看多少个词才说得准。", side: slide("n", "每种几个词", 4, 200, 4, 8) },
    { f: "0.41 − 0.20 = 0.21", s: `${tag("data")} 比不熟的人，领先 0.41；比亲近的人，领先 0.20。这个「差的差」就是熟悉的功劳。` },
    { f: `z = ${frac("0.21", root("0.038² + 0.066²"))} = ${gapZ([0.41, 0.34, 0.49], [0.2, 0.07, 0.33]).z.toFixed(1)}`, s: "两个区间各换成标准误，平方相加再开方。大于 1.96，说明差的差不像是运气。" },
    { f: "文化差别 = 差的差", s: "说「我们心里的我包着亲人」，光看一个地方不够，光看两地谁记得多也不够。要看两条线的斜度差多少。", side: slide("cn", "甲地，想到亲近的人", 42, 66, 1, 59) + slide("us", "乙地，想到亲近的人", 42, 66, 1, 50) },
    { f: `SE = s ${root("2 ÷ n")}，n 是每组人数`, s: `${tag("data")} 最有名的那次用了脑成像。中国学生想妈妈和想自己记得一样好，西方学生不是。可是两边各只有 13 人，一两个人就能把线掰弯。` },
    { f: "现在还在争什么", s: `${tag("open")} 2023 年 92 个在美国的中国学生，自己 0.64，亲近的人 0.59，差得小，但没有定论。2016 年查了 55 个文化群体，结论是「东方讲关系、西方讲个人」太简单，世界不是两种颜色。` },
  ]
  host.innerHTML = `<h2>文化不同，要比「差的差」</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "n", (v) => { n = v; redraw() }); drag(host, "cn", (v) => { cn = v; redraw() }); drag(host, "us", (v) => { us = v; redraw() })
  exercise($("#ex", host), { q: "甲地：自己 64，亲人 60。乙地：自己 70，亲人 58。差的差是多少？", ok: (v) => Math.abs(v) === 8, right: "乙地差 12，甲地差 4，再相减是 8。", wrong: "先在每个地方里相减，再把两个差相减。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>「想到自己记得牢」站得住，文化那半要看条件</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 1997 年综合了 129 个结果：想到自己，比只想词的意思记得好。随便各抽一个人，前者记得更多的机会约 68%。</p><p>「中国人心里的我包着妈妈」来自很小的脑成像研究。方向有道理，大小说不准。</p></div></div><p class="lead">叠圈倒是好用：450 人里，它和几种长问卷的一致程度是 0.85，1 是完全一致。它量多近，不量好坏。</p>${src(["Symons 和 Johnson 1997，129 个效应。读了全文的大部分。他们去掉了 34 个离群的，不去掉时差不多，略小。", "Zhu、Zhang、Fan 和 Han 2007，中国和西方学生各 13 人。读了全文。", "2023 年 Scientific Reports 那篇，92 个在美国的中国学生。自己和亲近的人没有显著差别。读了全文。", "Gächter、Starmer 和 Tufano 2015，叠圈的检查。读了全文的大部分。", "Vignoles 等 2016，55 个文化群体、33 个国家。读了摘要。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "想到自己", v: 0.64, c: "b", say: "0.64" }, { name: "想到亲近的人", v: 0.59, c: "a", say: "0.59" }, { name: "想到农场的动物", v: 0.46, c: "soft", say: "0.46" }], { max: 0.8, ticks: [0, 0.2, 0.4, 0.6, 0.8], show: (v) => v, axis: "92 个中国学生，2023", label: "自己 0.64，亲近的人 0.59，动物 0.46" }))
}

export default {
  id: "self",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "想记住它，先问和我有什么关系", art: (p) => { man(p, 240, 212, 104, "b bold"); [[84, 70], [130, 160], [396, 70], [352, 160]].forEach(([x, y], i) => { p.wash(block(x - 34, y - 22, 68, 44), i % 2 ? "b" : "a"); p.ink(rect(x - 35, y - 23, 70, 46) + line(x - 20, y - 6, x + 20, y - 6) + line(x - 20, y + 8, x + 8, y + 8), i % 2 ? "b" : "a") }); p.ink(line(120, 82, 218, 124) + line(166, 160, 214, 156) + line(360, 82, 262, 124) + line(316, 160, 266, 156), "b dash"); p.ink(line(60, 214, 420, 214), "soft") }, text: "背一个定理或单词时，停三秒：我在哪儿见过它，我会在什么时候用到它？挂上一件自己的事，比多念两遍更牢。", note: "「想到自己」胜过「只想意思」是量出来的，搬到背书上是推出来的。", ask: "两个地方的人答得不一样，为什么还不能马上说是文化不同？", ans: "要比的是差的差：每个地方里，自己和亲人差多少，再看这两个差一不一样。而且这种比较很费人，两边各十几个人不够。" },
}
