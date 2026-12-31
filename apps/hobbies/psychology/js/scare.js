// 吓一吓他们
import { NINE, lift, calmer } from "./after.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "scare" && r.g != null && r.g >= 0 && r.g <= 100)
const bars = (p, x, y, w, h) => { p.ink(rect(x, y, w, h), "bold"); for (let i = 1; i < 6; i++) p.ink(line(x + (w * i) / 6, y, x + (w * i) / 6, y + h)) }

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { g: 40 }
  host.innerHTML = `<h2>带他们去监狱里看看，会怎样？</h2>${draw(480, 156, (p) => { bars(p, 280, 22, 150, 126); man(p, 356, 146, 96, "b"); [60, 112, 164].forEach((x) => man(p, x, 146, 66, "a")); p.ink(arrow([196, 104], [262, 104]), "bold") }, { cls: "go", label: "三个半大的孩子，走向一排铁栏杆" })}<p class="lead">有一种办法很有名：把惹过事的半大孩子带进监狱，让里头的人吓一吓他们。一百个没去的孩子，后来有 40 个又犯了事。抽签抽中去的那一百个呢？</p><div class="gauge"><label for="g">去过的一百个孩子，后来几个又犯了事？</label><input id="g" type="range" min="0" max="100" step="1" value="${now.g}"><p><span>一个也没有</span><output></output><span>个个都有</span></p></div><p class="mark" id="n" aria-live="polite"></p><div class="row mid"><button type="button" class="main" id="ok">就这样</button></div>`
  const tell = () => { $(".gauge output", host).textContent = now.g + " 个"; $("#n", host).textContent = now.g < 40 ? `你猜：少了 ${40 - now.g} 个` : now.g > 40 ? `你猜：多了 ${now.g - 40} 个` : "你猜：一样" }
  $("#g", host).oninput = (e) => { now.g = +e.target.value; tell() }
  $("#ok", host).onclick = () => { addRun(S, save, { id: "scare", at: new Date().toISOString(), g: now.g }); now = null; ctx.go(2) }
  tell()
}

// ---------- 2 你的结果 ----------
const GO = lift(0.4, 1.68), LO = lift(0.4, 1.2), HI = lift(0.4, 2.36)
const pairsOf = (w) => { const l = 16, r = w - 46, x = (v) => l + (v / 100) * (r - l); return plot(w, NINE.length * 54 + 56, NINE.map(([n, a, b], i) => { const y = 40 + i * 54; return T(l, y - 14, n, "hand", "start") + L(l, y + 6, r, y + 6, "off") + L(x(a), y + 6, x(b), y + 6, "bold b") + D(x(a), y + 6, 7, "a") + D(x(b), y + 6, 7, "b") + T(w - 6, y + 12, `多 ${b - a}`, "hand b", "end") }).join("") + [0, 50, 100].map((v) => T(x(v), NINE.length * 54 + 28, v, "soft", v ? (v === 100 ? "end" : "middle") : "start")).join("") + D(l + 6, NINE.length * 54 + 44, 6, "a") + T(l + 18, NINE.length * 54 + 49, "没去的", "", "start") + D(l + 96, NINE.length * 54 + 44, 6, "b") + T(l + 108, NINE.length * 54 + 49, "去过的，一百个里几个", "", "start"), NINE.map(([n, a, b]) => `${n}：没去 ${a}，去过 ${b}`).join("；")) }
function step2(host, ctx) {
  const g = runs().at(-1), say = g && (g.g < 40 ? `你猜少了 ${40 - g.g} 个` : g.g > 40 ? `你猜多了 ${g.g - 40} 个` : "你猜一样")
  host.innerHTML = `<h2>${g ? `${say}，算出来是多了 13 个` : "去过的孩子，后来犯事的反而多了"}</h2><div class="wide" id="a"></div><p class="lead">${tag("data")} 九次抽签实验，946 个人，都在美国。七次能合起来：去过的更糟。横线是说不准的范围，整条都在 40 右边。</p><h3>一次一次看</h3><div class="wide" id="b"></div><p class="lead">六次能写成「一百个里几个」，每一次都是去过的更多。单看一次，有几次只差一点，说明不了什么。</p><p class="note">多半是 1960 到 1980 年代做的，后来的地方不一定一样。每次怎么算「又犯事」也不同，有的数和警察打过交道的，有的数被抓的。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一次" : "先去猜一次"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#a", host), ctx, (w) => rows(w, [{ name: "没去的", v: 0.4, c: "a", say: "40 个" }, { name: "去过的", v: GO, lo: LO, hi: HI, c: "b", say: "53 个" }, ...(g ? [{ name: "你猜的", v: g.g / 100, c: "soft", say: `${g.g} 个` }] : [])], { ticks: [0, 0.2, 0.4, 0.6, 0.8, 1], show: (v) => String(Math.round(v * 100)), axis: "一百个里，又犯事的", label: "没去的 40 个，去过的 53 个，范围 44 到 61" }))
  chart($("#b", host), ctx, pairsOf)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((z) => (z.runs = z.runs.filter((x) => x.id !== "scare"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const talk = (p, x, y, s, c) => { p.wash(block(x - 58, y - 26, 116, 42), c); p.ink(rect(x - 58, y - 26, 116, 42), c + " bold"); p.text(x, y + 2, s, "m " + c) }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：把惹过事的孩子聚到了一起。另一种：他们被当成了坏孩子">
  ${part("far", (p) => { [60, 180, 300, 420].forEach((x) => man(p, x, 226, 84, "a")) })}${part("near", (p) => { [168, 216, 264, 312].forEach((x) => man(p, x, 226, 84, "a")) })}${part("bus", (p) => { p.ink(rect(118, 118, 244, 122), "b bold"); p.ink(oval(160, 246, 14) + oval(320, 246, 14), "b bold") })}${part("chat", (p) => { talk(p, 168, 66, "你干过啥？", "b"); talk(p, 312, 92, "我还干过…", "b") })}
  ${part("one", (p) => man(p, 240, 236, 132, "a bold"))}${part("say", (p) => { talk(p, 96, 90, "坏孩子", "b"); talk(p, 384, 90, "坏孩子", "b"); p.ink(arrow([150, 112], [204, 134]) + arrow([330, 112], [276, 134]), "b bold") })}${part("me", (p) => { p.wash(block(222, 162, 36, 24), "cover"); p.wash(block(222, 162, 36, 24), "b"); p.text(240, 180, "坏", "m b"); p.ink(rect(222, 162, 36, 24), "b bold") })}
  ${part("ask", (p) => { man(p, 96, 190, 96, "a bold"); p.text(96, 232, "一个人去", "m a"); [330, 366, 402].forEach((x) => man(p, x, 190, 82, "b bold")); p.text(366, 232, "一群人去", "m b"); p.text(222, 150, "没人比过", "m") })}<text class="m" id="k" x="240" y="288"></text></svg>`
function pose(t, q) {
  const m = fade(t, 1.6, 3.2), A = fade(t, 0, 0.6, 8.2), B = fade(t, 9.2, 9.8, 16.6), C = fade(t, 17.6, 18.2)
  put(q, "far", 0, 0, A * (1 - m)); put(q, "near", 0, 0, A * m); put(q, "bus", 0, 0, A * fade(t, 3, 3.6)); put(q, "chat", 0, 0, A * fade(t, 4.8, 5.4)); put(q, "one", 0, 0, B); put(q, "say", 0, 0, B * fade(t, 10.6, 11.2)); put(q, "me", 0, 0, B * fade(t, 13, 13.6)); put(q, "ask", 0, 0, C)
  q("#k").textContent = t > 5.6 && t < 8 ? "本来不认识的，这下熟了" : t > 13.6 && t < 16.4 ? "大人都这么说，那我就是吧" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>结果是量的，原因是猜的</h2><div id="film"></div>${fold("怎么分开这两种", `<p>一个一个带去，和一群人一起带去，抽签比。要是「聚到一起」惹的祸，一个人去就不会变糟。要是「被当成坏孩子」惹的祸，一个人去也一样糟。</p><p>${tag("open")} 这九次都没这样比过，所以两种都还是猜的。</p><p>还有人猜，是里头的人吼得太凶。${tag("data")} 可是有一次只是参观，没有人吼，结果也是最糟的几次之一。这一条不太像。</p>`)}`
  player($("#film", host), ctx, { dur: 22, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种猜法：把惹过事的孩子聚到了一起。" }, { t: 9, cap: "第二种猜法：他们觉得自己被当成了坏孩子。" }, { t: 17.4, cap: "怎么分？得有人把两种带法放在一起比。" }] })
}

// ---------- 4 再深一层 ----------
const memo = new Map(), keep = (k) => { if (!memo.has(k)) memo.set(k, calmer(k / 100)); return memo.get(k) }
function step4(host, ctx) {
  let p = 40, harm = 30
  const move = (w) => { const v = lift(p / 100, 1.68), l = 14, W = w - 72, up = v / (p / 100) - 1; return plot(w, 236, [["没去的", p / 100, "a"], ["去过的", v, "b"]].map(([n, x, c], i) => T(l, 24 + i * 60, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${33 + i * 60}" width="${W}" height="24"/><rect class="bar ${c}" x="${l}" y="${33 + i * 60}" width="${(W * x).toFixed(1)}" height="24"/>` + T(l + W + 8, 51 + i * 60, pct(x, 0), "hand " + c, "start")).join("") + T(w / 2, 180, `多了 ${((v - p / 100) * 100).toFixed(0)} 个人`, "hand xl b") + T(w / 2, 214, `人数多了 ${pct(up, 0)}，不是 68%`, "hand"), `本来 ${p}%：去过的 ${pct(v)}，人数多 ${pct(up, 0)}`) }
  const span = (w) => rows(w, [{ name: "没去的", v: 0.4, c: "a", say: "40%" }, { name: "赔率 1.20，最少", v: LO, c: "soft", say: pct(LO) }, { name: "赔率 1.68，中间", v: GO, c: "b", say: pct(GO) }, { name: "赔率 2.36，最多", v: HI, c: "soft", say: pct(HI) }], { min: 0.2, max: 0.9, ticks: [0.2, 0.4, 0.6, 0.8], axis: "又犯事的", label: `44.4% 到 61.1%，中间 52.8%` })
  const fall = (w) => { const q = keep(harm), l = 14, W = w - 76, m = 8.4, f = (v) => v.toFixed(1); return plot(w, 274, [["带去之前那一年", q.before, "soft"], ["带去以后那一年", q.went, "b"], ["同样的孩子，没带去", q.stay, "a"]].map(([n, v, c], i) => T(l, 24 + i * 62, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${33 + i * 62}" width="${W}" height="24"/><rect class="bar ${c === "soft" ? "s9" : c}" x="${l}" y="${33 + i * 62}" width="${(W * Math.min(1, v / m)).toFixed(1)}" height="24"/>` + T(l + W + 8, 51 + i * 62, f(v), "hand " + (c === "soft" ? "" : c), "start")).join("") + T(w / 2, 226, q.went < q.before - 0.05 ? "看着像变好了" : q.went > q.before + 0.05 ? "这下才看得出变糟" : "看着没变", "hand xl b") + T(w / 2, 258, harm ? `其实多惹了 ${harm}% 的事` : "其实一点用也没有", "hand"), `害处 ${harm}%：之前 ${f(q.before)}，之后 ${f(q.went)}，没带去 ${f(q.stay)}`) }
  const drop = (w) => rows(w, [{ name: "七次合起来", v: 1.72, lo: 1.13, hi: 2.62, c: "b", say: "1.72" }, { name: "拿掉抽签没守好的那次", v: 1.47, lo: 1.03, hi: 2.11, c: "b", say: "1.47" }, { name: "拿掉不来的人不算的那次", v: 1.96, lo: 1.25, hi: 3.08, c: "b", say: "1.96" }], { min: 0.5, max: 4, ticks: [1, 2, 3], show: String, axis: "赔率，1 是没差别", label: "1.72；拿掉一次 1.47；拿掉另一次 1.96，都在 1 右边" })
  const why = (w) => plot(w, 208, [["拍成了片子，很好看", "很多地方跟着学"], ["当场看着很受触动", "当场不算数"], ["一年以后怎么样", "抽了签才数得出来"]].map(([n, s], i) => { const y = 32 + i * 64; return T(14, y, n, "hand", "start") + T(14, y + 27, s, "hand b", "start") + L(14, y + 40, w - 14, y + 40, "off") }).join(""), "片子好看、当场受了触动，都不是证据")
  const open = (w) => plot(w, 190, [["在哪儿做的", "都在美国"], ["什么时候做的", "多半四十多年前"], ["为什么变糟", "没有人量过"]].map(([n, s], i) => { const y = 34 + i * 54; return T(14, y, n, "hand", "start") + T(w - 14, y, s, "hand b", "end") + L(14, y + 16, w - 14, y + 16, "off") }).join(""), "都在美国，多半四十多年前，原因没有人量过")
  const figs = [move, span, fall, why, drop, open]
  const steps = [
    { f: "赔率 1.68，不是多了 68% 的人", s: `${tag("math")} 赔率 = ${frac("犯事的", "没犯的")}。40 比 60，乘 1.68，变成 67.2 比 60，也就是 52.8%。多了 13 个人，人数多三成二。本来的比例越小，两个数越接近。拖一拖。`, side: slide("p", "没去的，几成又犯事", 5, 95, 5, 40, "40%") },
    { f: "说不准的范围，也要换算", s: `${tag("math")} 赔率的范围是 1.20 到 2.36，换成人：一百个里 44 到 61 个。最少也多 4 个，最多多 21 个。知道它有害，不知道害多大。` },
    { f: "明明有害，怎么都觉得有用？", s: `${tag("math")} 孩子惹事最多的那一年，才会被带去。最糟的一年过去，本来就会回落。就算带去让事情多三成，和去年一比，还是像变好了。这和「多装一盏灯」是同一个道理。数是程序编的，拖到四成才露馅。`, side: slide("h", "带去以后，其实多惹几成事", 0, 60, 10, 30, "多 30%") },
    { f: "当场受了触动，不是证据", s: `1970 年代末有一部片子专门拍这个，很有名，好多地方跟着学。${tag("math")} 可是要问的是一年以后，还得有一群抽签没去的孩子放在旁边。没有这一群，谁都会以为有用。` },
    { f: "拿掉一次，还站得住吗？", s: `${tag("data")} 有一次抽签没守好，差别又特别大。拿掉它，赔率从 1.72 掉到 1.47，还在 1 的右边。换着拿，也没有翻过来。${tag("math")} 1.72 和 1.68 是两种合法，前一种让每次实验的真数可以不一样。` },
    { f: "现在还不清楚的", s: `${tag("open")} 为什么会变糟，那时候没人量。只谈话、不吓人的办法会不会好，这九次也答不了。能说的只有：没有靠得住的好处，倒有害处。` },
  ]
  host.innerHTML = `<h2>赔率翻成人，才听得懂</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "p", (v) => { p = v; redraw() }, (v) => v + "%"); drag(host, "h", (v) => { harm = v; redraw() }, (v) => `多 ${v}%`)
  exercise($("#ex", host), { q: "没去的有 50% 又犯事，赔率还是 1.68。去过的，百分之几？", unit: "%", ok: (v) => Math.abs(v - 62.7) < 0.6, right: "50 比 50 是 1，乘 1.68 还是 1.68。1.68 ÷ 2.68 = 62.7%。", wrong: "先把 50% 写成赔率：50 ÷ 50。乘 1.68，再除以它自己加 1。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>没有靠得住的好处，倒有害处</h2><div class="verdict">${stamp("none")}<div><p><b>「吓一吓就老实了」</b></p><p>${tag("data")} 九次抽签，只有一次在一年后看着有好处，可是那时一半多的人已经找不到了。</p></div></div><div class="verdict">${stamp("ok")}<div><p><b>「去过的，后来更糟」</b></p><p>${tag("data")} 七次合起来是这样，换着拿掉一次也还是。都是四十多年前的。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「因为他们聚到了一起」</b></p><p>${tag("open")} 说得通，可是没人量过。</p></div></div>${src(["Petrosino 等 2013，九次抽签实验，946 人。读了原文。文字里写 1.68，图里是 1.64，我用文字里的。", "表里六次的百分数，是从同一篇里抄的。第四次有几种带法，各是 36% 到 39%，图上画的是最高的那一种。", "范围换成百分数，是我照「没去的 40%」算的。这个 40% 是设的，为了好懂。", "「带去之前、带去以后」那张图，是程序编的四万个孩子。"])}`
}

export default {
  id: "scare",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听着解气的办法，先问有没有对照", art: (p) => { [70, 118, 166].forEach((x) => man(p, x, 188, 78, "b bold")); p.text(118, 220, "用了的", "m b"); [314, 362, 410].forEach((x) => man(p, x, 188, 78, "a bold")); p.text(362, 220, "没用的", "m a"); p.ink(oval(240, 126, 30), "bold"); p.text(240, 134, "抽签", "m"); p.text(240, 60, "差多少？", "m") }, text: "有人说：「上次班里纪律最差的时候，校长来训了一顿，后来就好了。」先别急着信。最差的那周过去，本来就会好一点。问一句：没被训的班，是不是也好了？", note: "没有对照的时候，有用、没用、有害，看着都一样。", ask: "没去的 40% 又犯事，去过的赔率是 1.68 倍。为什么不能说「多了 68% 的人」？", ans: "赔率比的是「犯事的」除以「没犯的」。40 比 60 乘 1.68，得 52.8%。人数从 40 到 53，多了三成二，不是六成八。" },
}
