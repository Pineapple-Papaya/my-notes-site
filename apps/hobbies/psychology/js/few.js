// 一小撮人做了大半
import { scatter, uneven, snow, share, often, crowd, nextYear, REAL } from "./cause.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct, calm } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "few" && r.g != null && r.seed), r0 = (v) => Math.round(v), top5 = (a) => r0(share(a, 0.05) * a.reduce((x, y) => x + y, 0))
// 一百个人，头上写着几件。hot：最多的五个
const field = (w, a, hot) => { const s = Math.min(38, (w - 8) / 10), x0 = (w - 10 * s) / 2, best = hot ? new Set(a.map((v, i) => [v, i]).sort((p, q) => q[0] - p[0]).slice(0, 5).map((q) => q[1])) : new Set(); return plot(w, 10 * s * 0.86 + 8, a.map((v, i) => { const x = x0 + ((i % 10) + 0.5) * s, y = 6 + (Math.floor(i / 10) + 0.5) * s * 0.86, on = best.has(i); return `<circle class="pt ${on ? "b" : v ? "a" : "none9"}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(s * 0.36).toFixed(1)}"/>` + (v ? T(x, y + 5.5, v, "hand paper") : "") }).join(""), `一百个人，${a.filter(Boolean).length} 个人头上有事，最多的一个 ${Math.max(...a)} 件`) }

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { at: 0, g: 20, seed: 1 + Math.floor(Math.random() * 1e6) }
  const drop = () => {
    const end = scatter(now.seed)
    host.innerHTML = `<h2 tabindex="-1">一百件事，随便落在一百个人头上</h2><div class="wide" id="c"></div><p class="lead" id="n" aria-live="polite">每件事掷一次骰子，掷到谁就是谁。没有谁更坏，也没有谁更倒霉。</p><div class="row mid"><button type="button" class="main" id="go">让它落下来</button></div>`
    let k = 0, seen = Array(100).fill(0), id = 0; const go = chart($("#c", host), ctx, (w) => field(w, seen, k >= 100))
    const done = () => { seen = end; k = 100; go(); $("#n", host).innerHTML = `最多的五个人，一共落到 <b class="b">${top5(end)}</b> 件。`; const b = $("#go", host); b.disabled = false; b.textContent = "看看真的"; b.onclick = () => { addRun(S, save, { id: "few", at: new Date().toISOString(), g: now.g, seed: now.seed }); now = null; ctx.go(2) } }
    $("#go", host).onclick = () => { if (calm()) return done(); $("#go", host).disabled = true; id = setInterval(() => { k += 5; if (k >= 100) { clearInterval(id); return done() } seen = scatter(now.seed, 100, k); go() }, 60) }
    ctx.end(() => clearInterval(id)); $("h2", host).focus({ preventScroll: true })
  }
  if (now.at) return drop()
  host.innerHTML = `<h2>一百个人，一共一百件事</h2><div class="wide">${draw(480, 120, (p) => { [60, 110, 160, 210, 260].forEach((x, i) => man(p, x, 114, 80 + (i % 2) * 8, i ? "bold" : "b bold")); [0, 1, 2, 3, 4, 5].forEach((i) => { p.wash(block(320 + (i % 3) * 42, 34 + Math.floor(i / 3) * 40, 32, 30), "b"); p.ink(rect(320 + (i % 3) * 42, 34 + Math.floor(i / 3) * 40, 32, 30), "b bold") }) }, { cls: "go", label: "五个人和六件事" })}</div><div class="gauge"><label for="g">做得最多的那 5 个人，占了几件？</label><input id="g" type="range" min="5" max="100" step="1" value="${now.g}"><p><span>一人一件</span><output>${now.g} 件</output><span>全是他们</span></p></div><div class="row mid"><button type="button" class="main" id="ok">就这样</button></div>`
  const s = $("#g", host); s.oninput = () => { now.g = +s.value; $(".gauge output", host).textContent = s.value + " 件" }
  $("#ok", host).onclick = () => { now.at = 1; drop() }
}

// ---------- 2 你的结果 ----------
const three = (g, r) => (w) => { const l = 14, W = w - 62, A = [...(g != null ? [["你猜的", g, "off"]] : []), ["随便落的", r, "a"], ["真的，约", 50, "b"]]; return plot(w, A.length * 62 + 6, A.map(([n, v, c], i) => { const y = 34 + i * 62; return T(l, y - 9, n, "hand", "start") + `<rect class="bar ${c}" x="${l}" y="${y}" width="${((W * v) / 100).toFixed(1)}" height="22"/>` + T(l + (W * v) / 100 + 8, y + 17, v, "hand" + (c === "off" ? "" : " " + c), "start") }).join(""), A.map(([n, v]) => `${n} ${v}`).join("；")) }
function step2(host, ctx) {
  const g = runs().at(-1), a = g && scatter(g.seed), r = g ? top5(a) : 17
  host.innerHTML = `<h2>${g ? `你猜 ${g.g} 件，真的大约 50 件` : "5 个人，占了大约一半"}</h2><div class="wide" id="c"></div><p class="lead">${tag("data")} 15 项研究合起来，做得最多的 5% 占了大约一半，最多的 20% 占了约 82%。</p><p class="lead">先别急着说「就是那几个人」。没有谁更容易的时候，最多的五个也落到了 ${r} 件，不是 5 件。${tag("math")} 重来很多次，平均是 17 件。所以真正要解释的，是从 17 到 50 这一段。</p>${g ? '<h3>你那一次是这样落的</h3><div class="wide" id="f"></div>' : ""}<div class="row mid"><button type="button" class="plain" id="redo">${g ? "再落一次" : "先去猜一次"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div><p class="note">真的研究里，平均每人不一定正好一件。放在一起，是为了看个大概。</p>`
  chart($("#c", host), ctx, three(g?.g, r)); if (g) chart($("#f", host), ctx, (w) => field(w, a, true))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "few"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：有的人本来就更容易。另一种：做过一次，被贴了标签，下一次更容易">
  ${part("fl", (p) => p.ink(line(30, 226, 450, 226), "bold"))}${[0, 1, 2, 3, 4].map((i) => part("m" + i, (p) => man(p, 80 + i * 80, 224, 92, "bold"))).join("")}${part("big", (p) => { p.wash(disc(320, 166, 34, 66), "b"); man(p, 320, 224, 112, "b bold"); p.text(320, 92, "本来就容易", "m b") })}
  ${part("one", (p) => { p.wash(block(142, 52, 36, 30), "b"); p.ink(rect(142, 52, 36, 30), "b bold") })}${part("tag", (p) => { p.wash(block(117, 90, 86, 34), "b"); p.ink(rect(117, 90, 86, 34), "b bold"); p.text(160, 115, "坏孩子", "m b") })}${part("more", (p) => { [0, 1, 2].forEach((i) => { p.wash(block(103 + i * 40, 16 - (i % 2) * 6, 34, 28), "b"); p.ink(rect(103 + i * 40, 16 - (i % 2) * 6, 34, 28), "b bold") }) })}
  <text class="m" id="k" x="240" y="272"></text></svg>`
function pose(t, q) {
  const A = fade(t, 1.6, 2.2, 8), B = fade(t, 9.4, 10)
  put(q, "fl", 0, 0); [0, 1, 2, 4].forEach((i) => put(q, "m" + i, 0, 0)); put(q, "m3", 0, 0, 1 - A); put(q, "big", 0, 0, A); put(q, "one", 0, 0, B); put(q, "tag", 0, 0, fade(t, 11.6, 12.2)); put(q, "more", 0, 0, fade(t, 14.4, 15.4))
  q("#k").textContent = t > 3 && t < 8 ? "从第一天起就不一样" : t > 15.4 ? "一开始都一样，越滚越大" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是人不一样，还是滚雪球？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>找两个底子一样的人，一个被抓过，一个没有，看后来谁做得多。底子最像的，是同卵双胞胎。</p><p>${tag("data")} 英国跟了 1068 个同卵双胞胎。一对里头，被关过一晚的那个，到了十八岁自己说做的事更多。这偏向滚雪球那一种。</p><p>${tag("data")} 还有 29 次抽签的实验，7304 个少年：一半正式处理，一半不走那一套。正式处理没有让人后来少犯，结果多半还往坏的那边偏。</p><p>${tag("open")} 两种多半都有，各占多少，还说不准。</p>`)}`
  player($("#film", host), ctx, { dur: 20, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：有的人本来就更容易做这样的事。" }, { t: 9, cap: "第二种解释：大家一样，碰巧落到他头上一次。" }, { t: 11.4, cap: "被贴了标签，朋友散了，下一次就更容易。" }] })
}

// ---------- 4 再深一层 ----------
const memo = new Map(), keep = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k) }
function step4(host, ctx) {
  let m = 2, k = 2, how = 0, year = 0
  const MANY = [0.2, 0.5, 1, 3, 10, 30], KS = [0.05, 0.1, 0.2, 0.5, 1, 5], QS = [0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.75, 1]
  const lone = (w) => { const v = keep("m" + m, () => share(crowd(null, { n: 20000, m: MANY[m] }), 0.05)), l = 14, W = w - 28; return plot(w, 190, T(l, 26, "人人机会一样时，最多的 5% 占", "hand", "start") + `<rect class="bar off" x="${l}" y="42" width="${W}" height="28"/><rect class="bar a" x="${l}" y="42" width="${(W * v).toFixed(1)}" height="28"/>` + T(w / 2, 118, pct(v, 0), "hand xl a") + T(w / 2, 154, `平均每人 ${MANY[m]} 件`, "hand"), `平均每人 ${MANY[m]} 件：最多的 5% 占 ${pct(v)}`) }
  const bend = (w) => { const v = keep("k" + k, () => { const a = crowd(KS[k], { n: 20000 }); return QS.map((q) => share(a, q)) }), e = keep("eq", () => { const a = crowd(null, { n: 20000 }); return QS.map((q) => share(a, q)) }), l = 42, r = w - 14, b = 190, x = (q) => l + q * (r - l), y = (q) => b - q * 166, ln = (a, c) => P([[x(0), y(0)], ...QS.map((q, i) => [x(q), y(a[i])])], c); return plot(w, 266, L(l, 16, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((q) => T(l - 6, y(q) + 5, pct(q, 0), "soft", "end") + T(x(q), b + 21, pct(q, 0), "soft", q === 1 ? "end" : q ? "middle" : "start")).join("") + ln(e, "soft dash") + ln(v, "a bold") + [0.05, 0.1, 0.2].map((q) => D(x(q), y(REAL[q]), 7, "b")).join("") + T(x(0.32), y(0.52), "橙点是真的", "hand b", "start") + T(x(0.44), y(0.3), "虚线是随便落", "hand soft", "start") + T(w / 2, 254, `5% 占 ${pct(v[1], 0)}，20% 占 ${pct(v[3], 0)}`, "hand a"), `形状 ${KS[k]}：5% 占 ${pct(v[1], 0)}，20% 占 ${pct(v[3], 0)}`) }
  const twin = (w) => { const A = keep("u", () => [0.05, 0.1, 0.2].map((q) => [often((s) => uneven(s, 0.2), q, 300), often((s) => snow(s, 5), q, 300)])), l = 14, W = (w - 40) / 3; return plot(w, 252, L(l, 180, w - 14, 180) + A.map(([a, b], i) => { const x = l + 4 + i * W, bw = (W - 12) / 2, bar = (v, j, c) => `<rect class="bar ${c}" x="${(x + (how === 2 ? j : 0.5) * bw).toFixed(1)}" y="${(180 - v * 140).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${(v * 140).toFixed(1)}"/>`; return (how !== 1 ? bar(a, 0, "a") : "") + (how !== 0 ? bar(b, 1, "b") : "") + T(x + bw, 202, `前 ${["5%", "10%", "20%"][i]}`, "soft") + T(x + bw, 30, pct(how === 1 ? b : a, 0), "hand " + (how === 1 ? "b" : "a")) }).join("") + T(w / 2, 238, how === 2 ? "放在一起，分不出来" : how ? "橙：一开始都一样，滚雪球" : "绿：从第一天起就不一样", "hand"), `${["底子不同", "滚雪球", "两种一起"][how]}：前 5% 占 ${pct(A[0][how === 1 ? 1 : 0], 0)}，前 20% 占 ${pct(A[2][how === 1 ? 1 : 0], 0)}`) }
  const under = (w) => rows(w, [{ name: "所有人都算上，最多的一成", v: 0.66, c: "b", say: "66%" }, { name: "只算做过的人，最多的一成", v: 0.41, c: "a", say: "41%" }], { axis: "占了几成的事", label: "所有人里 66%，只算做过的人 41%" })
  const ahead = (w) => { const v = keep("y", () => [nextYear(null), nextYear(0.2)])[year], l = 14, W = w - 28; return plot(w, 206, [["今年最多的 5%，今年占", v.now, "a"], ["还是这些人，明年占", v.next, "b"]].map(([n, x, c], i) => T(l, 24 + i * 60, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${33 + i * 60}" width="${W}" height="22"/><rect class="bar ${c}" x="${l}" y="${33 + i * 60}" width="${(W * x).toFixed(1)}" height="22"/>` + T(l + W, 24 + i * 60, pct(x, 0), "hand " + c, "end")).join("") + T(w / 2, 180, year ? "多数还在，掉了一截" : "打回原形", "hand xl"), `${year ? "底子不同" : "人人一样"}：今年 ${pct(v.now, 0)}，明年 ${pct(v.next, 0)}`) }
  const pool = (w) => rows(w, [{ name: "最多的 5%", v: 0.5, lo: 0.47, hi: 0.55, c: "b", say: "约一半" }, { name: "最多的 10%", v: 0.66, c: "b", say: "66%" }, { name: "最多的 20%", v: 0.82, lo: 0.79, hi: 0.83, c: "b", say: "约 82%" }], { axis: "占了几成的事", label: "5% 约一半，10% 约 66%，20% 约 82%" })
  const figs = [lone, bend, twin, under, ahead, pool]
  const steps = [
    { f: "随便落，也不会平均", s: `${tag("math")} 平均每人一件时，三成多的人一件没有，有的人碰巧三四件。所以最多的 5% 会占 17%，不是 5%。事情越少，看着越集中。拖一拖平均几件。`, side: slide("m", "平均每人几件", 0, 5, 1, 2, "1 件") },
    { f: "给每个人一个不一样的底子", s: `${tag("math")} 底子照伽马分布来抽，形状越小，人和人差得越远。形状 0.2 时，前 5% 占 48%，前 20% 占 90%，和橙点大致像，可是尾巴对不齐。`, side: slide("k", "形状", 0, 5, 1, 2, "0.2") },
    { f: "滚雪球，也画得出一模一样的图", s: `${tag("math")} 换一条规则：一开始人人一样，每落到谁头上一次，下一次落到他的机会就多五份。画出来和「形状 0.2」是同一个分布，不是像，是相等。所以光看这张图，分不出是哪一种。这里只有一百个人，数和上一步差一点点。`, side: seg("how", "看看", ["底子不同", "滚雪球", "放一起"], 0) },
    { f: "分母里算不算没做过的人？", s: `${tag("data")} 同样是「最多的一成」：把全体人都算上，占 66%。只算做过至少一次的人，占 41%。听到这种话，先问一成的什么人。` },
    { f: "回头看得出，不等于事先猜得出", s: `${tag("math")} 人人一样时，今年最多的那 5%，明年就打回 5%。底子真的不同时，他们明年还占四成，可也比今年少。今年排在最前面的，总有一部分是碰巧。`, side: seg("year", "世界是", ["人人一样", "底子不同"], 0) },
    { f: "现在还不清楚的", s: `${tag("open")} 这些数大多来自官方的记录。被盯上的人更容易留下记录，看起来就更集中。集中是真的，有多集中、为什么集中，还在争。` },
  ]
  host.innerHTML = `<h2>先减掉碰巧的那一份</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), press = (id, f) => $$(`[data-seg=${id}]`, host).forEach((b) => (b.onclick = () => { f(+b.dataset.i); $$(`[data-seg=${id}]`, host).forEach((x) => x.setAttribute("aria-pressed", x === b)); redraw() }))
  drag(host, "m", (v) => { m = v; redraw() }, (v) => `${MANY[v]} 件`); drag(host, "k", (v) => { k = v; redraw() }, (v) => KS[v]); press("how", (i) => (how = i)); press("year", (i) => (year = i))
  exercise($("#ex", host), { q: "一百件事随便落在一百个人头上。平均来说，大约几个人一件也没有？", unit: "个", ok: (v) => Math.abs(v - 36.6) < 1.7, right: "一个人每次都躲开的机会是 0.99<sup>100</sup> = 0.366，一百个人里大约 37 个。", wrong: "先算一个人一百次都没被落到的机会：每次躲开是 99/100。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>很集中是真的，为什么集中还没定</h2><div class="verdict">${stamp("ok")}<div><p><b>「5% 的人，占了大约一半」</b></p><p>${tag("data")} 15 项研究合起来是这样。随便落也会占 17%，要先减掉。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「那盯住这 5% 就行了」</b></p><p>${tag("math")} 名单是事后才排出来的。事先去圈，会圈进很多不是的人。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「他们天生就是另一种人」</b></p><p>${tag("math")} 一开始人人一样，滚一滚雪球，也会滚出同样的图。这张图证明不了天生。</p></div></div>${src(["Martinez、Lee、Eck 和 O 2017，30 项研究能算，15 项算全体人，27 项只算做过的人。读了大部分。5% 那个数，不同的分法在 47% 到 55% 之间。", "Motz 等 2020，英国双胞胎。读了大部分。只看有没有犯罪记录时，差别没那么清楚。", "Petrosino、Turpin-Petrosino 和 Guckenburg 2010，29 次抽签实验。只读了摘要。", "随便落、形状 0.2、滚雪球，都是程序在你的电脑上现跑的。"])}`
}

export default {
  id: "few",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听到「两成占八成」，先问随便分占几成", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); [70, 112, 154, 196].forEach((x) => man(p, x, 204, 76, "bold")); man(p, 252, 204, 104, "b bold"); [0, 1, 2, 3, 4, 5].forEach((i) => { p.wash(block(296 + (i % 2) * 40, 164 - Math.floor(i / 2) * 40, 34, 32), "b"); p.ink(rect(296 + (i % 2) * 40, 164 - Math.floor(i / 2) * 40, 34, 32), "b bold") }); p.text(346, 62, "碰巧占几个？", "m a") }, text: "群里八成的话是两成的人说的。先别说「就他们爱说」。人人一样爱说，碰巧也会有人说得多，先问随便分会占几成。", note: "也别忘了问分母：算不算从来没说过话的人。", ask: "人人机会完全一样，一百件事落在一百个人头上，最多的五个为什么会占到约 17 件？", ans: "碰巧本来就不平均：约 37 个人一件没有，有的人碰巧三四件。所以看到集中，要先减掉碰巧那一份，再去找原因。" },
}
