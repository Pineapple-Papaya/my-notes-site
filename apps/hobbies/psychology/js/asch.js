// 大家都说另一条长
import { lrEyes, lrOthers, othersRight, needSure, beat } from "./social.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, h, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, pct, fade, put, slide, drag, src, rows, when } from "./ui.js"
import { shuffle } from "./bench.js"
import { S, save } from "./store.js"

const ABC = ["A", "B", "C"], WHO = ["小陈", "小林", "小周"]
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const pick = (a) => a[Math.floor(Math.random() * a.length)]
// 一道题：标准线和三条线。hard 时，对的和错的只差 5%
export function trial(hard, says = null) {
  const s = 88 + Math.random() * 48, up = Math.random() < 0.5 ? 1 : -1, near = s * (1 + up * (hard ? 0.05 : 0.15)), far = s * (1 - up * (hard ? 0.16 : 0.3))
  const opts = shuffle([["yes", s], ["near", near], ["far", far]]), ans = opts.findIndex((o) => o[0] === "yes"), trap = opts.findIndex((o) => o[0] === "near")
  return { hard, s, len: opts.map((o) => o[1]), ans, trap, says: says === null ? null : says ? ans : trap, dy: [0, 1, 2, 3].map(() => Math.random() * 22) }
}
export function makeSet() {
  const solo = shuffle([0, 0, 0, 1, 1, 1]).map((x) => trial(!!x))
  const wrong = shuffle([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]).map((x) => trial(!!x, false))
  return { solo, group: [trial(false, true), ...wrong.slice(0, 5), trial(true, true), ...wrong.slice(5)] } // 两道说对的，免得一眼看穿
}
const picture = (t) => { // 线要准，不抖
  const y = (i) => 196 - t.dy[i], bar = (x, len, i) => `<path class="stick" d="M${x} ${y(i)}V${(y(i) - len).toFixed(1)}"/>`
  return `<svg class="sticks" viewBox="0 0 380 230" role="img" aria-label="左边一条线，右边 A、B、C 三条线"><path class="ink soft" d="${rect(8, 8, 90, 200)}"/><path class="ink soft" d="${rect(130, 8, 240, 200)}"/>${bar(53, t.s, 3)}${t.len.map((l, i) => bar(175 + i * 75, l, i) + `<text x="${175 + i * 75}" y="226" class="m">${ABC[i]}</text>`).join("")}</svg>`
}
const faces = () => `<div class="crew">${WHO.map((n, i) => `<div>${draw(60, 78, (p) => man(p, 30, 76, 70), { s: 5 + i * 9 })}<b data-say="${i}"></b><i>${n}</i></div>`).join("")}<div class="you">${draw(60, 78, (p) => { p.wash(disc(30, 42, 20, 36), "b"); man(p, 30, 76, 70, "b") }, { s: 40 })}<b>？</b><i>你</i></div></div>`

function play(ctx) { // 一屏一题，先等三个人说完
  return new Promise((resolve) => {
    const { solo, group } = makeSet(), all = [...solo, ...group], out = [], app = $("#app"), root = document.documentElement
    const box = h(`<section class="bench look" role="dialog" aria-modal="true" aria-label="比线条"><header><button type="button" class="plain" id="b-stop">先停下</button><i class="bar"><u></u></i></header><div class="stage" aria-live="polite"></div><div class="keys three">${ABC.map((x, i) => `<button type="button" data-k="${i}">${x}</button>`).join("")}</div></section>`)
    const stage = $(".stage", box), pad = $(".keys", box)
    let take = null, closed = false, asked = false
    const close = (v) => { if (closed) return; closed = true; removeEventListener("keydown", key, true); box.remove(); app.inert = false; root.classList.remove("busy"); resolve(v) }
    const panel = (text, buttons) => new Promise((r) => { pad.classList.add("off"); const old = stage.innerHTML; stage.innerHTML = `<div class="panel"><p>${text}</p><div class="row">${buttons.map((b, i) => `<button type="button" data-i="${i}" class="${i ? "plain" : ""}">${b}</button>`).join("")}</div></div>`; $$(".panel button", stage).forEach((b) => (b.onclick = () => { stage.innerHTML = old; pad.classList.remove("off"); r(+b.dataset.i) })); $("button", stage).focus() })
    const stop = async () => { if (asked || $(".panel", stage)) return; asked = true; const hold = stage.innerHTML; const i = await panel("停一会儿也行。不做完就不记录。", ["接着做", "不做了"]); asked = false; if (i) close(null); else { stage.innerHTML = hold; paint?.() } }
    let paint = null
    const key = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); stop(); return } const i = { KeyA: 0, KeyB: 1, KeyC: 2, Digit1: 0, Digit2: 1, Digit3: 2 }[e.code]; if (i != null && take && !e.repeat && !asked) { e.preventDefault(); take(i) } }
    addEventListener("keydown", key, true)
    $("#b-stop", box).onclick = stop
    pad.onclick = (e) => { const b = e.target.closest("[data-k]"); if (b && take && !asked) take(+b.dataset.k) }
    ctx.end(() => close(null))
    root.classList.add("busy"); app.inert = true; document.body.append(box)
    ;(async () => {
      await panel("先自己看 6 道。左边那条，和右边哪条一样长？", ["开始"])
      for (let i = 0; i < all.length && !closed; i++) {
        const t = all[i]
        if (i === solo.length) { await panel("接下来和三个人一起看。他们先答，最后轮到你。", ["好"]); if (closed) return }
        let said = 0
        paint = () => { stage.innerHTML = picture(t) + (t.says === null ? "" : faces()); $$("[data-say]", stage).forEach((b, k) => { if (k < said) { b.textContent = ABC[t.says]; b.className = "on" } }) }
        paint()
        pad.classList.toggle("wait", t.says !== null)
        if (t.says !== null) for (let k = 0; k < 3; k++) { await wait(k ? 480 + Math.random() * 380 : 900); while (asked && !closed) await wait(120); if (closed) return; said = k + 1; paint() }
        pad.classList.remove("wait")
        const t0 = performance.now(), a = await new Promise((r) => (take = (v) => { take = null; r(v) }))
        if (closed) return
        out.push({ t, a, ms: Math.round(performance.now() - t0) })
        $(".bar u", box).style.width = `${((i + 1) / all.length) * 100}%`
        stage.innerHTML = ""
        await wait(260)
        while (asked && !closed) await wait(120)
      }
      const S6 = out.slice(0, solo.length), G = out.slice(solo.length).filter((x) => x.t.says !== x.t.ans)
      close({ solo: S6.map((x) => [+x.t.hard, +(x.a === x.t.ans), x.ms]), group: G.map((x) => [+x.t.hard, x.a === x.t.ans ? 0 : x.a === x.t.trap ? 1 : 2, x.ms]) })
    })()
  })
}
const DEMO = { demo: true, solo: [[0, 1, 1500], [1, 1, 2300], [0, 1, 1400], [1, 0, 2600], [1, 1, 2100], [0, 1, 1300]], group: [[0, 0, 1800], [1, 1, 2500], [0, 0, 1900], [1, 0, 3600], [1, 1, 2700], [0, 0, 2100], [0, 1, 2900], [1, 0, 3300], [0, 0, 1700], [1, 1, 2400], [0, 0, 1800], [1, 0, 3100]] }
const cur = { demo: false }
const runs = () => S().runs.filter((r) => r.id === "asch"), shown = () => (cur.demo ? DEMO : runs().at(-1))
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN }
export function score(r) {
  const f = (list) => list.filter((x) => x[1] === 1).length, stay = r.group.filter((x) => x[1] === 0)
  return { n: r.group.length, follow: f(r.group), hard: f(r.group.filter((x) => x[0])), easy: f(r.group.filter((x) => !x[0])), other: r.group.filter((x) => x[1] === 2).length, soloWrong: r.solo.filter((x) => !x[1]).length, solo: r.solo.length, slow: stay.length >= 4 ? med(stay.map((x) => x[2])) - med(r.solo.map((x) => x[2])) : null }
}

// ---------- 1 先做 ----------
function step1(host, ctx) {
  host.innerHTML = `<h2>轮到你说的时候，前面三个人都说了 C</h2><div class="wide">${draw(480, 210, (p) => { p.ink(line(70, 176, 70, 104), "a bold"); [[118, 72], [146, 104 - 42], [174, 88]].forEach(([x, y], i) => { p.ink(line(x, 176, x, i === 1 ? 104 : y + 0), "bold"); p.text(x, 200, ABC[i], "m") }); [248, 296, 344].forEach((x) => { man(p, x, 198, 84); p.ink(rect(x - 17, 62, 34, 30) + poly([x - 5, 92], [x, 102], [x + 5, 92])); p.text(x, 85, "C", "m") }); p.wash(disc(414, 150, 24, 46), "b"); man(p, 414, 198, 84, "b"); p.text(414, 88, "？", "t b") }, { cls: "go", label: "三个人都说 C，轮到你了" })}</div><p class="lead">看线条，说哪一条和左边那条一样长。先自己看 6 道，再和三个人一起看 14 道。</p><div class="row mid"><button type="button" id="go" class="main">开始，约 3 分钟</button></div>${cur.demo || !runs().length ? '<div class="row mid quiet"><button type="button" class="plain" id="demo">先不做，看一份示意数据</button></div>' : ""}`
  $("#go", host).onclick = async () => {
    const r = await play(ctx)
    if (!r) return
    const run = { id: "asch", at: new Date().toISOString(), ...r }
    host.innerHTML = `<h2>他们有 12 道一起说错了。你觉得自己跟了几道？</h2><div class="row mid tall">${["一道也没跟", "1 到 3 道", "4 道以上"].map((n, i) => `<button type="button" data-g="${i}">${n}</button>`).join("")}</div>`
    $$("[data-g]", host).forEach((b) => (b.onclick = () => { run.guess = +b.dataset.g; cur.demo = false; save((s) => { s.runs.push(run); if (s.runs.length > 60) s.runs.splice(0, s.runs.length - 60) }); ctx.go(2) }))
    $("[data-g]", host).focus()
  }
  const d = $("#demo", host); if (d) d.onclick = () => { cur.demo = true; ctx.go(2) }
}

// ---------- 2 你的结果 ----------
function tiles(w, r) {
  const n = r.group.length, W = Math.min(w, 620), x0 = (w - W) / 2 + 8, k = (W - 16) / n
  return plot(w, 176, L(x0 - 4, 122, x0 + W - 12, 122, "bold") + r.group.map(([hard, a], i) => { const x = x0 + i * k + k * 0.12, q = k * 0.76; return (a === 1 ? `<rect class="bar b" x="${x.toFixed(1)}" y="38" width="${q.toFixed(1)}" height="84" rx="3"/>` : a === 2 ? `<rect class="bar off" x="${x.toFixed(1)}" y="80" width="${q.toFixed(1)}" height="42" rx="3"/>` : L(x, 118, x + q, 118, "a fat")) + T(x + q / 2, 144, hard ? "难" : "易", hard ? "" : "soft") }).join("") + T(x0, 26, "高的是跟着说的，平的是按自己眼睛说的", "hand", "start") + T(x0, 168, "从左到右，是他们说错的 12 道", "soft", "start"), `12 道里跟了 ${r.group.filter((x) => x[1] === 1).length} 道`)
}
function step2(host, ctx) {
  const r = shown()
  if (!r) { host.innerHTML = `<h2>先看一次线条，这里才有图</h2><div class="row mid"><button type="button" id="b1" class="main">去做</button><button type="button" class="plain" id="demo">看一份示意数据</button></div>`; $("#b1", host).onclick = () => ctx.go(1); $("#demo", host).onclick = () => { cur.demo = true; ctx.paint() }; return }
  const s = score(r), who = r.demo ? "这个人" : "你"
  const why = s.follow === 0 ? "" : s.hard > s.easy ? `难看清的跟了 ${s.hard} 道，容易的 ${s.easy} 道。拿不准时更听别人的。` : s.hard < s.easy ? `容易的反而跟得多，${s.easy} 道对 ${s.hard} 道。看得清还是跟了。` : `难的和容易的，各跟了 ${s.hard} 道。`
  const slow = s.slow > 250 ? `坚持自己答案的那些题，比单独看时多想了 ${(s.slow / 1000).toFixed(1)} 秒。` : ""
  const said = r.guess == null ? "" : `<p class="mine">你猜的是「${["一道也没跟", "1 到 3 道", "4 道以上"][r.guess]}」。</p>`
  host.innerHTML = `<h2>${s.follow ? `12 道里，${who}跟着说错了 ${s.follow} 道` : `12 道里，${who}一道也没跟`}</h2>${r.demo ? '<p class="mark">示意数据，不是你的</p>' : ""}<p class="reveal">小陈、小林、小周都是程序演的，说错也是事先排好的。</p><div class="wide" id="tl"></div><p class="lead">${tag("data")} 单独看时，6 道错了 ${s.soloWrong} 道。${why}${slow}</p>${said}<div class="wide" id="ax"></div><p class="note">对着屏幕，压力比对着真人小得多，你也早猜到在考什么。12 道题说不了一个人的性格。</p><div class="row mid"><button type="button" id="redo" class="plain">${r.demo ? "自己做一次" : "再做一次"}</button></div>${runs().length > 1 ? fold("以前做的几次", `<ul class="runs">${runs().slice().reverse().map((x) => `<li><span class="see">${when(x.at)}<b class="b">${score(x).follow} 道</b></span><button type="button" class="plain" data-del="${x.at}">删</button></li>`).join("")}</ul>`) : ""}`
  chart($("#tl", host), ctx, (w) => tiles(w, r))
  chart($("#ax", host), ctx, (w) => rows(w, [{ name: who, v: s.follow / s.n, c: "b" }, { name: "一百多个研究的平均，对着真人", v: 0.29, c: "a" }], { gap: 52, label: "跟着说错的比例" }))
  $("#redo", host).onclick = () => { cur.demo = false; ctx.go(1) }
  $$("[data-del]", host).forEach((b) => (b.onclick = () => { if (b.dataset.sure) { save((q) => (q.runs = q.runs.filter((x) => x.at !== b.dataset.del))); ctx.paint() } else { b.dataset.sure = 1; b.textContent = "真的删" } }))
}

// ---------- 3 怎么回事 ----------
const bub = (id, x, y, c, think) => part(id, (p) => { p.wash(think ? disc(0, 0, 27, 22) : block(-24, -20, 48, 38), c === "a" ? "a" : c === "b" ? "b" : "s"); p.ink(think ? oval(0, 0, 28, 23) + oval(9, 30, 4) + oval(13, 40, 2.5) : rect(-25, -21, 50, 40) + poly([-6, 19], [2, 32], [8, 19]), c); p.raw(`<text class="t" x="0" y="8">B</text>`) })
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="眼睛说 B，三个人都说 C，两种心里过程">
  ${part("three", (p) => [46, 100, 154].forEach((x) => man(p, x, 226, 84)))}${[46, 100, 154].map((x, i) => part("c" + i, (p) => { p.ink(rect(x - 17, 88, 34, 30) + poly([x - 4, 118], [x, 128], [x + 5, 118])); p.raw(`<text class="t" x="${x}" y="111">C</text>`) })).join("")}
  ${part("meA", (p) => { p.wash(disc(0, -48, 24, 46), "s"); man(p, 0, 0, 92) })}${part("meB", (p) => { p.wash(disc(0, -48, 24, 46), "b"); man(p, 0, 0, 92, "b") })}
  ${bub("thA", 0, 0, "a", true)}${bub("thB", 0, 0, "b", true)}${bub("spA", 0, 0, "a", false)}${bub("spB", 0, 0, "b", false)}
  ${part("mid", (p) => p.ink(line(240, 40, 240, 250), "soft dash"))}
  <text class="m a" id="nA" x="122" y="286">也许他们看得更清楚</text><text class="m b" id="nB" x="358" y="286">我不想当怪人</text>
  ${part("wrA", (p) => { p.wash(block(-20, -26, 42, 50), "a"); p.ink(rect(-21, -27, 44, 52), "a bold"); p.raw('<text class="t" x="1" y="7">C</text>') })}${part("wrB", (p) => { p.wash(block(-20, -26, 42, 50), "b"); p.ink(rect(-21, -27, 44, 52), "b bold"); p.raw('<text class="t" x="1" y="7">B</text>') })}
  <text class="m soft" id="nW" x="240" y="26">悄悄写下来</text></svg>`
}
const ease2 = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const word = (id, s) => (q(`#${id} text`).textContent = s), out = 1 - ease2(t, 9, 10.2), go = ease2(t, 9.2, 10.6)
  put(q, "three", 0, 0, fade(t, 0, 0.8) * out); [0, 1, 2].forEach((i) => put(q, "c" + i, 0, 0, fade(t, 4 + i * 1.3) * out))
  put(q, "meA", 330 + (122 - 330) * go, 226 + 26 * go, 1); put(q, "meB", 330 + (358 - 330) * go, 226 + 26 * go, go)
  const xa = 122, xb = 358
  // 出来以前，只有一个你，心里是 B
  put(q, "thA", t < 9 ? 296 : xa - 52, t < 9 ? 78 : 96, t < 9 ? fade(t, 1.4) : fade(t, 10.6)); word("thA", t > 13 ? "C" : "B")
  put(q, "spA", xa + 54, 88, fade(t, 14, 14.6, 23)); word("spA", "C")
  put(q, "thB", xb - 52, 96, fade(t, 10.6)); word("thB", "B")
  put(q, "spB", xb + 54, 88, fade(t, 18.6, 19.2, 23)); word("spB", "C")
  put(q, "mid", 0, 0, fade(t, 10.6)); put(q, "nA", 0, 0, fade(t, 11.4)); put(q, "nB", 0, 0, fade(t, 16.6))
  put(q, "nW", 0, 0, fade(t, 23.6)); put(q, "wrA", xa + 56, 92, fade(t, 24)); put(q, "wrB", xb + 56, 92, fade(t, 25.6))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>嘴上都是 C，心里可以不一样</h2><div id="film"></div>${fold("真实的人大多是哪一种", `<p>做完再问，两种人都有。有人说自己真的看糊涂了，有人说知道他们错，就是不想显得怪。</p><p>只要有一个人说出真话，跟着错的就从 32% 掉到 5.5%。这一点两种解释都说得通，所以还分不开它们。</p>`)}`
  player($("#film", host), ctx, { dur: 30, svg: film(), tick: pose, marks: [{ t: 0, cap: "你看得清清楚楚，心里想的是 B。" }, { t: 4, cap: "前面三个人，一个接一个说 C。" }, { t: 10, cap: "第一种可能：心里的答案真的变了。「也许他们看得更清楚。」" }, { t: 16, cap: "第二种可能：心里还是 B，嘴上说了 C。「我不想当怪人。」" }, { t: 23, cap: "怎么分开？让他悄悄写下来，谁也看不见。心里变了的还写 C，嘴上跟的就写回 B。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let e = 0.05, n = 3, copy = 0.3, gain = 10
  const me = 0.05, big = (v) => (v >= 1e4 ? `${Math.round(v / 1e4)} 万` : v >= 100 ? Math.round(v) : v.toFixed(v < 10 ? 1 : 0))
  const tug = (w, eyes, oth) => { // 两边的证据，对数尺子
    const H = 250, m = w / 2, k = (m - 18) / 5.2, a = Math.log10(eyes), b = Math.log10(Math.max(1, oth)), y1 = 92, y2 = 158, end = m + (b - a) * k
    const bar = (x, to, y, c) => `<path class="ln ${c} fat" d="M${x.toFixed(1)} ${y}L${to.toFixed(1)} ${y}"/><path class="ln ${c} bold" d="M${(to - Math.sign(to - x) * 9).toFixed(1)} ${y - 8}L${to.toFixed(1)} ${y}L${(to - Math.sign(to - x) * 9).toFixed(1)} ${y + 8}"/>`
    return plot(w, H, L(m, 40, m, 204, "soft dash") + T(20, 28, "B 对", "hand a", "start") + T(w - 20, 28, "C 对", "hand b", "end") + bar(m, m - a * k, y1, "a") + T(m - a * k, y1 - 14, `${big(eyes)} 倍`, "hand a", a * k > m - 60 ? "start" : "middle") + (oth > 1 ? bar(m, m + b * k, y2, "b") + T(Math.min(m + b * k, w - 40), y2 - 14, `${big(oth)} 倍`, "hand b", "middle") + D(end, 204, 7, end > m + 2 ? "b" : end < m - 2 ? "a" : "") + T(Math.max(70, Math.min(w - 70, end)), 234, end > m + 2 ? "合起来，信 C" : end < m - 2 ? "合起来，信 B" : "正好抵平", "hand") : "") + L(18, 204, w - 18, 204, "soft"), "两边证据的比较")
  }
  const curveFig = (w) => { // 说 C 的人数
    const H = 270, l = 44, r = w - 14, b = H - 46, x = (k) => l + ((k - 1) / 9) * (r - l), y = (p) => 18 + (1 - p) * (b - 18), row = (c) => Array.from({ length: 10 }, (_, k) => [x(k + 1), y(othersRight(me, 0.05, k + 1, c))])
    return plot(w, H, L(l, 14, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 8, y(v) + 5, pct(v, 0), "soft", "end")).join("") + [1, 3, 5, 10].map((k) => T(x(k), b + 20, k, "soft")).join("") + T(r, b + 40, "说 C 的人数", "soft", "end") + L(x(3), 14, x(3), b, "soft dash") + P(row(0), "a dash") + T(r, y(1) + 20, "各看各的", "a", "end") + P(row(1), "soft dash") + T(r, y(othersRight(me, 0.05, 8, 1)) + 20, "全是抄的", "soft", "end") + P(row(copy), "b bold") + row(copy).map(([a, c]) => D(a, c, 4, "b")).join(""), "说 C 的人数和 C 对的可能")
  }
  const bars = (w) => { const list = [["两人说错", 12.8, "soft"], ["三人说错", 32, "b"], ["其中一人说对", 5.5, "a"]], H = 250, b = H - 40, k = (w - 30) / 3; return plot(w, H, L(14, b, w - 14, b) + list.map(([s, v, c], i) => { const x = 15 + i * k + k * 0.22, q = k * 0.56, hh = (v / 36) * (b - 40); return `<rect class="bar ${c === "soft" ? "off" : c}" x="${x}" y="${b - hh}" width="${q}" height="${hh}"/>` + T(x + q / 2, b - hh - 10, v + "%", "hand") + T(x + q / 2, b + 22, s, "") }).join(""), "两人说错跟 12.8%，三人 32%，有一人说对 5.5%") }
  const pay = (w) => { const H = 230, l = 20, r = w - 20, y = 120, x = (p) => l + p * (r - l), p0 = needSure(gain, 5), at = 0.4; return plot(w, H, `<rect class="area b" x="${x(p0)}" y="${y - 26}" width="${x(1) - x(p0)}" height="52"/>` + L(l, y, r, y) + [0, 0.5, 1].map((v) => L(x(v), y, x(v), y + 6) + T(x(v), y + 50, pct(v, 0), "soft")).join("") + L(x(p0), y - 34, x(p0), y + 32, "b bold") + T(Math.max(60, x(p0)), y - 44, `过了 ${pct(p0, 0)} 就跟`, "hand b") + D(x(at), y, 7, "") + T(x(at), y - 62 - 14, "你觉得他们对的可能", "") + L(x(at), y - 68, x(at), y - 10, "soft") + T(w / 2, 212, at > p0 ? "跟着说" : "说自己的", "hand " + (at > p0 ? "b" : "a")), "超过门槛就跟着说") }
  const figure = (w, i) => (i === 0 ? tug(w, lrEyes(e), 1) : i === 1 ? tug(w, lrEyes(me), lrOthers(0.05, 1)) : i === 2 ? tug(w, lrEyes(me), lrOthers(0.05, n)) : i === 3 ? curveFig(w) : i === 4 ? pay(w) : bars(w))
  const say = () => { const o = $("#cp-say", host); if (o) o.textContent = `三个人说 C 时，C 对的可能是 ${pct(othersRight(me, 0.05, 3, copy), 0)}。` }
  const steps = [
    { f: `眼睛的证据 = ${frac("1 − e", "e ÷ 2")}`, s: "你看错的可能是 e，看错时平分给另外两条。眼睛说 B，B 就比 C 可信这么多倍。", side: slide("e", "你看错的可能", 1, 20, 1, 5, "5%") },
    { f: "赔率 = 眼睛的证据 × 别人的证据", s: "一个和你一样准的人说 C，正好把你的眼睛抵平，一半对一半。" },
    { f: `别人的证据 = (${frac("1 − e", "e ÷ 2")})<sup>n</sup>`, s: "要是每个人各看各的，倍数一路乘下去。这时改口不是没主见，是算得对。", side: slide("n", "说 C 的人数", 1, 3, 1, 3) },
    { f: "也许后面的人只是跟着第一个", s: `假如有一定可能大家是抄的，三张嘴就不值三份。所以曲线过了三个人就平了，实验里也是三个人以后不再涨。<span id="cp-say"></span>`, side: slide("c", "抄第一个人的可能", 0, 100, 5, 30, "30%") },
    { f: `p > ½ (1 − ${frac("丢脸的代价", "说对的好处")})`, s: "第二种解释不用你信他们。只要怕丢脸，p 不到一半也会跟。说对的好处越大，门槛越高。", side: slide("g", "说对的好处", 5, 60, 5, 10) },
    { f: "两种解释都说得通的数", s: `${tag("data")} Asch 1951 年的结果。2023 年有人给答对的人发钱，跟错从 33% 降到 25%，少了，没有消失。` },
    { f: "现在还在争什么", s: `${tag("open")} 悄悄写就不跟了吗？单个实验里常常是。可是 1996 年把 133 个研究放在一起，公开答和私下答看不出差别。两种解释各占几成，还没有人分干净。` },
  ]
  host.innerHTML = `<h2>三张嘴，算几份证据</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "e", (v) => { e = v / 100; redraw() }, (v) => v + "%"); drag(host, "n", (v) => { n = v; redraw() }); drag(host, "c", (v) => { copy = v / 100; redraw(); say() }, (v) => v + "%"); drag(host, "g", (v) => { gain = v; redraw() })
  say()
  exercise($("#ex", host), { q: "你和小陈一样准。你看是 B，他说 C，没有别人开口。C 对的可能是多少？", unit: "%", ok: (v) => v === 50, right: "两份证据一样重，正好抵平。", wrong: "他的证据和你的眼睛一样重，方向相反。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>七十年后再做，还是三道里跟错一道</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("ok")}<div><p>${tag("data")} 1996 年综合了 133 个研究、17 个国家、4627 人，平均 29% 的题跟着错。</p><p>随便各抽一个人，被大家围着答的那个，比单独答的那个错得多的机会是 ${pct(beat(0.92), 0)}。</p></div></div><p class="lead">不是到处都一样。美国的数字从五十年代起一路变小，看重集体的地方更高。1980 年一批英国理工科学生，396 次里只跟了 1 次。</p>${fold("2023 年那次还查了什么", `<p>瑞士伯尔尼大学，202 人有效。换成表态题，别人都说「同意」和都说「不同意」，本人的回答差了 38 个百分点。</p><p>性格里只有「愿意尝新」的人跟得少一点，作者自己说还要再重做。聪明、自信、外向都没看出关系。</p>`)}${src(["Asch 1951、1956，线条实验。36.8% 这个数转引自 2023 年那篇。", "Bond 和 Smith 1996，综合研究，效应 0.92，区间 0.89 到 0.96。", "Franzen 和 Mader 2023，读了全文。五个演员，十道题里六道说错。", "Perrin 和 Spencer 1980，转引自介绍，没有读到原文。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "Asch，五十年代", v: 0.368, say: "37%" }, { name: "133 个研究的平均，1996", v: 0.29 }, { name: "重做，2023", v: 0.33, c: "b" }, { name: "重做，答对有钱，2023", v: 0.25, c: "b" }, { name: "英国理工科学生，1980", v: 1 / 396, c: "soft", say: "0.3%" }], { max: 0.5, ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], label: "各次实验里跟着说错的比例" }))
}

export default {
  id: "asch",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "开会以前，先各写各的", art: (p) => { [70, 180, 290, 400].forEach((x, i) => { man(p, x, 210, 84, i === 3 ? "b" : ""); p.wash(block(x - 26, 36, 52, 62), i % 2 ? "b" : "a"); p.ink(rect(x - 27, 35, 54, 64), i % 2 ? "b" : "a"); p.ink(line(x - 16, 54, x + 16, 54) + line(x - 16, 68, x + 10, 68) + line(x - 16, 82, x + 13, 82), "soft") }); p.ink(line(30, 218, 450, 218)) }, text: "下次小组讨论，先让每个人花一分钟写下自己的答案，再轮流说。这样三张嘴才真的是三份证据。", note: "先写再说，是从「各看各的才值三份」推出来的，这里没有单独查它的效果。", ask: "三个人都说 C，为什么不等于三份证据？要怎样才等于？", ans: "后面的人可能只是跟着第一个人说，那三张嘴只算一份。要各看各的、互相听不见，才能把证据乘起来。" },
}
