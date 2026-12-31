// 二、四、六
import { RULES, REAL, fits, left, alive, shock, rare } from "./odds.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "rule"), ORDER = [0, 2, 5, 1, 4, 3]
const three = (t) => t.join("、"), list = (g) => g.tests.map((x) => [x.t, x.ans])

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { tests: [], says: [] }
  const st = now
  let exp = null
  host.innerHTML = `<h2>2、4、6 符合一条藏着的规律</h2><p class="lead">规律只管三个数。你报三个数，程序告诉你符不符合。想问几次都行，觉得知道了再说。</p><ol class="asked" aria-live="polite"><li class="yes"><b>2、4、6</b><span>符合</span></li>${st.tests.map((x) => `<li class="${x.ans ? "yes" : "no"}"><b>${three(x.t)}</b><span>${x.ans ? "符合" : "不符合"}</span></li>`).join("")}</ol><form class="tri3"><div class="ends">${[0, 1, 2].map((i) => `<input id="n${i}" inputmode="decimal" autocomplete="off" size="4" aria-label="第 ${i + 1} 个数">`).join("")}</div><div class="row mid" role="group" aria-label="你觉得它符合吗"><span>你觉得它</span><button type="button" data-e="1" aria-pressed="false">会符合</button><button type="button" data-e="0" aria-pressed="false">不会符合</button></div><p class="out" aria-live="polite"></p><div class="row mid"><button type="submit" class="main">问一问</button><button type="button" id="know">我知道规律了</button></div></form><div id="tell"></div>`
  const out = $(".out", host)
  $$("[data-e]", host).forEach((b) => (b.onclick = () => { exp = +b.dataset.e; $$("[data-e]", host).forEach((x) => x.setAttribute("aria-pressed", x === b)) }))
  $("form", host).onsubmit = (e) => {
    e.preventDefault()
    const t = [0, 1, 2].map((i) => { const v = $("#n" + i, host).value.replace("−", "-").trim(); return v === "" ? NaN : Number(v) })
    if (t.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e9)) { out.textContent = "三个格子都要写一个数。"; return }
    if (exp == null) { out.textContent = "先选一下：你觉得它会不会符合？"; return }
    if (st.tests.length >= 40) { out.textContent = "问了四十次了，说说看吧。"; return }
    st.tests.push({ t, exp, ans: fits(t) }); step1(host, ctx); $("#n0", host).focus({ preventScroll: true })
  }
  const done = () => { addRun(S, save, { id: "rule", at: new Date().toISOString(), tests: st.tests, says: st.says }); now = null; ctx.go(2) }
  const tell = (msg) => { $("#tell", host).innerHTML = `<div class="card ask"><p>${msg}</p><div class="row pick6" role="group" aria-label="哪一条规律">${ORDER.map((k) => `<button type="button" data-k="${k}" ${st.says.includes(k) ? "disabled" : ""}>${RULES[k][0]}</button>`).join("")}</div></div>`; $$("[data-k]", host).forEach((b) => (b.onclick = () => { const k = +b.dataset.k; st.says.push(k); if (k === REAL || st.says.length >= 3) done(); else { tell(`不是「${RULES[k][0]}」。接着问几组再说，或者再挑一条。`); $("[data-k]:not(:disabled)", host).focus({ preventScroll: true }) } })) }
  $("#know", host).onclick = () => { tell("是哪一条？"); $("[data-k]:not(:disabled)", host).focus({ preventScroll: true }) }
  if (st.says.length) tell(`说错过 ${st.says.length} 次了。问够了再挑一条。`)
}

// ---------- 2 你的结果 ----------
const DEMO = { tests: [{ t: [8, 10, 12], exp: 1, ans: true }, { t: [20, 22, 24], exp: 1, ans: true }, { t: [1, 3, 5], exp: 1, ans: true }, { t: [5, 1, 9], exp: 0, ans: true }, { t: [3, 2, 1], exp: 0, ans: false }], says: [0, 4] }
function step2(host, ctx) {
  const g = runs().at(-1), d = g ?? DEMO, no = d.tests.filter((x) => !x.exp).length, a = alive(list(d)), rest = left(list(d)), won = d.says.at(-1) === REAL, first = d.says[0] === REAL, hitAt = d.tests.filter((x) => !!x.exp !== x.ans).length
  host.innerHTML = `<h2>${!g ? "只问「我觉得会对」的，常常什么也没学到" : `问了 ${d.tests.length} 次，${no} 次是你觉得不会对的`}</h2>${g ? "" : '<p class="mark low">下面这几次是示意，不是真人的</p>'}<p class="lead">藏着的规律是「${RULES[REAL][0]}」。${g ? (first ? "你第一次就说对了。" : won ? `你说到第 ${d.says.length} 次说对了。` : "三次都没说中。这条规律比多数人先想到的要宽得多。") : ""}</p><ul class="cut"><li><b>还没问</b><span></span><i>${dots(6)}</i></li>${d.tests.map((x, i) => `<li class="${!!x.exp !== x.ans ? "wow" : ""}"><b>${three(x.t)}</b><span>${x.exp ? "觉得会" : "觉得不会"}，${x.ans ? "符合" : "不符合"}</span><i>${dots(a[i])}</i></li>`).join("")}</ul><p class="lead">右边的圆点，是六条候选规律里还说得通的有几条。${g && d.tests.length ? `问到最后还剩 ${rest.length} 条。` : ""}橙色那几行是出乎意料的回答${g ? `，你有 ${hitAt} 次` : ""}。</p>${fold("六条候选规律", `<ul class="six7">${RULES.map(([s], k) => `<li class="${k === REAL ? "b" : ""}">${s}${k === REAL ? "（就是它）" : rest.includes(k) ? "，还没被排除" : "，被你排除了"}</li>`).join("")}</ul>`)}<div class="row mid"><button type="button" class="plain" id="redo">${g ? "再问一遍" : "先去问一问"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的记录</button>' : ""}</div>`
  if (!g) $$(".six7 li", host).forEach((li) => (li.textContent = li.textContent.replace("被你排除了", "被排除了")))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "rule"))); step2(host, ctx) }
}
const dots = (k) => `<span role="img" aria-label="还剩 ${k} 条">${Array.from({ length: 6 }, (_, i) => `<u class="${i < k ? "on" : ""}"></u>`).join("")}</span>`

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="你想的规律整个装在真的规律里，问多少次圈里的，都只听到符合。第二种解释：平时这样问常常是好办法">
  ${part("big", (p) => { p.wash(disc(170, 150, 128, 118), "a"); p.ink(oval(170, 150, 129, 119), "a bold") })}${part("small", (p) => { p.wash(disc(140, 170, 56, 46), "cover"); p.wash(disc(140, 170, 56, 46), "b"); p.ink(oval(140, 170, 57, 47), "b bold") })}
  <text class="m a" id="t1" x="186" y="70">真的规律</text><text class="m b" id="t2" x="140" y="176">你想的</text>
  ${part("in", (p) => [[112, 150], [170, 150], [118, 196], [164, 194]].forEach(([x, y]) => p.ink(line(x - 6, y, x - 1, y + 6) + line(x - 1, y + 6, x + 8, y - 7), "b fat")))}
  <text class="m" id="t3" x="384" y="120">圈里问几次</text><text class="m" id="t4" x="384" y="152">都是「符合」</text>
  ${part("out1", (p) => { p.ink(oval(250, 150, 11), "bold"); p.ink(arrow([330, 212], [268, 162]), "bold") })}<text class="m" id="t5" x="384" y="222">问到这里</text><text class="m" id="t6" x="384" y="254">才会吓一跳</text>
  ${part("few", (p) => { p.wash(disc(150, 150, 34), "a"); p.ink(oval(150, 150, 35), "a bold"); p.wash(disc(178, 160, 32), "b"); p.ink(oval(178, 160, 33), "b bold"); p.ink(rect(40, 40, 300, 220), "soft bold") })}<text class="m soft" id="u1" x="190" y="66">一大片都不是</text><text class="m" id="u2" x="408" y="130">问圈里的</text><text class="m" id="u3" x="408" y="162">更容易碰壁</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 15.4, 16), C = fade(t, 16.6, 17.2)
  put(q, "small", 0, 0, A); op("t2", A); put(q, "big", 0, 0, A * fade(t, 3.4)); op("t1", A * fade(t, 3.4)); put(q, "in", 0, 0, A * fade(t, 6)); op("t3", A * fade(t, 6)); op("t4", A * fade(t, 6)); put(q, "out1", 0, 0, A * fade(t, 11)); op("t5", A * fade(t, 11)); op("t6", A * fade(t, 11)); put(q, "few", 0, 0, C); op("u1", C); op("u2", C * fade(t, 20.6)); op("u3", C * fade(t, 20.6))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是只想听「对」，还是用惯了一个平时管用的办法？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>要是只想听「对」，换成小圈、大圈怎么摆，人都该照样问圈里的。</p><p>要是用惯了好办法，那么在「大多数都不符合」的世界里，这样问本来就最快碰壁，不能算毛病。</p><p>${tag("math")} 下一步算给你看：同一种问法，什么时候聪明，什么时候什么也学不到。</p>`)}`
  player($("#film", host), ctx, { dur: 26, svg: film(), tick: pose, marks: [{ t: 0, cap: "看到 2、4、6，先想到「每次加 2」。" }, { t: 3.2, cap: "真的规律宽得多，把你想的那个整个装在里面。" }, { t: 5.8, cap: "第一种解释：人爱问自己觉得会对的，问几次都是「符合」，越问越有把握。" }, { t: 10.8, cap: "要问一个自己觉得不会对的，才会吓一跳。" }, { t: 16.2, cap: "第二种解释：平时要找的东西很少见，两个圈都小。" }, { t: 20.4, cap: "这时问圈里的，反而最容易发现自己错了。用惯了，就带到这里来了。" }] })
}

// ---------- 4 再深一层 ----------
const SHAPE = [["装在里面", 0.1, 0.4, 0.1], ["错开一点", 0.2, 0.2, 0.12], ["包在外面", 0.4, 0.1, 0.1]]
const TRY = [[8, 10, 12], [1, 2, 3], [1, 2, 7], [5, 1, 9]]
function step4(host, ctx) {
  let s = 0, p = 0.05, k = 0
  const two = (w, z, y0, note) => { const l = 14, r = w - 60, x = (v) => l + v * (r - l); return [["问「我觉得会」的，听到「不符合」", z[0], "b"], ["问「我觉得不会」的，听到「符合」", z[1], "a"]].map(([n, v, c], i) => T(l, y0 + i * 52, n, "soft", "start") + `<rect class="bar off" x="${l}" y="${y0 + 8 + i * 52}" width="${r - l}" height="18"/><rect class="bar ${c}" x="${l}" y="${y0 + 8 + i * 52}" width="${Math.max(2, x(v) - l).toFixed(1)}" height="18"/>` + T(x(v) + 8, y0 + 23 + i * 52, `${Math.round(v * 100)}%`, "hand lift " + c, "start")).join("") + (note ?? "") }
  const venn = (w) => { const [, h, t, o] = SHAPE[s], m = w / 2, R = (v) => Math.sqrt(v) * 100, a = R(t), b = R(h), far = s === 1 ? a * 0.55 : 0, z = shock(h, t, o); return plot(w, 266, `<circle class="area a2" cx="${(m + far / 2).toFixed(1)}" cy="72" r="${a.toFixed(1)}"/><circle class="area b" cx="${(m - far / 2).toFixed(1)}" cy="72" r="${b.toFixed(1)}"/><circle class="ln a bold" cx="${(m + far / 2).toFixed(1)}" cy="72" r="${a.toFixed(1)}"/><circle class="ln b bold" cx="${(m - far / 2).toFixed(1)}" cy="72" r="${b.toFixed(1)}"/>` + T(14, 22, "橙：你想的", "b", "start") + T(w - 14, 22, "绿：真的", "a", "end") + two(w, z, 166), `你想的${SHAPE[s][0]}：问觉得会的，碰壁 ${Math.round(z[0] * 100)}%；问觉得不会的，碰壁 ${Math.round(z[1] * 100)}%`) }
  const few = (w) => { const l = 44, r = w - 20, b = 186, x = (v) => l + ((v - 0.01) / 0.59) * (r - l), y = (v) => b - v * 164, z = rare(p, 0.6), pts = (j) => Array.from({ length: 60 }, (_, i) => { const u = 0.01 + i / 100; return [x(u), y(rare(u, 0.6)[j])] }); return plot(w, 244, L(l, y(1), l, b) + L(l, b, r, b) + [0, 0.5, 1].map((u) => T(l - 6, y(u) + 5, u * 100 + "%", "soft", "end")).join("") + P(pts(0), "b bold") + P(pts(1), "a bold") + D(x(p), y(z[0]), 8, "b") + D(x(p), y(z[1]), 8, "a") + [0.01, 0.25, 0.5].map((u) => T(x(u), b + 20, Math.round(u * 100) + "%", "soft")).join("") + T(r, b + 42, "符合的有多少", "soft", "end") + T(l + 8, 22, `橙：问觉得会的 ${Math.round(z[0] * 100)}%`, "hand b", "start") + T(l + 8, 48, `绿：问觉得不会的 ${(z[1] * 100).toFixed(z[1] < 0.1 ? 1 : 0)}%`, "hand a", "start"), `符合的占 ${Math.round(p * 100)}%：问觉得会的碰壁 ${Math.round(z[0] * 100)}%，问觉得不会的碰壁 ${(z[1] * 100).toFixed(1)}%`) }
  const cut = (w) => { const t = TRY[k], say = RULES.map(([, f]) => f(t)), yes = say.filter(Boolean).length; return plot(w, 252, T(w / 2, 22, `问 ${three(t)}`, "hand xl") + RULES.map(([n], i) => { const y = 54 + i * 28; return T(14, y, n, "hand", "start") + T(w - 14, y, say[i] ? "会说符合" : "会说不符合", "hand " + (say[i] ? "a" : "b"), "end") }).join("") + T(w / 2, 242, yes === 6 ? "六条都一样答：白问" : `分成 ${yes} 条和 ${6 - yes} 条`, "hand b xl"), `问 ${three(t)}，${yes} 条规律说符合，${6 - yes} 条说不符合`) }
  const who = (w) => rows(w, [{ name: "1960 年，第一次就说对的，29 人", v: 6 / 29, c: "a" }, { name: "2023 年，没练过的，60 人", v: 0.3667, c: "a" }, { name: "2023 年，先练「反着想」的，60 人", v: 0.7833, c: "b" }], { min: 0, max: 1, axis: "说对规律的人", label: "21%，37%，78%" })
  const figs = [venn, few, cut, who, who]
  const steps = [
    { f: "小圈装在大圈里，问圈里的永远不碰壁", s: `${tag("math")} 你想「每次加 2」，真的是「${RULES[REAL][0]}」。凡是你觉得会对的，真的规律也都说对。碰壁的机会是零，问一百次也一样。换一种摆法，数就全变了。`, side: seg("s", "你想的那个圈", SHAPE.map((x) => x[0]), 0) },
    { f: "要找的很少见时，问圈里的反而好", s: `${tag("math")} 设两个圈一样大，重叠六成。符合的只占 5% 时，问「我觉得会」的，四成会碰壁；问「我觉得不会」的，只有 2%，几乎白问。符合的占到一半，两种才一样好。这是 1987 年一篇论文的主意：这个习惯平时是好办法。`, side: slide("p", "符合的占多少", 0.01, 0.6, 0.01, 0.05, "5%") },
    { f: "好问题，把剩下的规律劈成两半", s: `${tag("math")} 不管你觉得会还是不会，只看六条规律答得一不一样。答得都一样，白问；一半说会、一半说不会，一次就砍掉一半。六条规律，最少要问 3 次，因为 2 × 2 不够 6，2 × 2 × 2 才够。`, side: seg("k", "问哪一组", TRY.map(three), 0) },
    { f: "先练「反着想」，说对的翻倍", s: `${tag("data")} 1960 年最早那次，29 个学生，6 个第一次就说对。这 6 个人问的里头，自己觉得不会对的也多。2023 年 120 人：没练过的 37% 说对；先练了「把每个特点都反过来想一遍」的，78%。` },
    { f: "现在还不清楚的", s: `${tag("open")} 练了反着想，换到真的事情上还管用吗？这些实验里规律都很宽，专门治「只问会对的」。真的事情里，要找的常常很少见，照搬「多问不会对的」，说不定更慢。先想想两个圈谁大谁小，还没有人给出一个总管用的办法。` },
  ]
  host.innerHTML = `<h2>什么样的问题，才会让你碰壁</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "p", (v) => { p = v; redraw() }, (v) => `${Math.round(v * 100)}%`)
  const wire = (id, set) => $$(`[data-seg="${id}"]`, host).forEach((x) => (x.onclick = () => { set(+x.dataset.i); $$(`[data-seg="${id}"]`, host).forEach((y) => y.setAttribute("aria-pressed", y === x)); redraw() }))
  wire("s", (v) => (s = v)); wire("k", (v) => (k = v))
  exercise($("#ex", host), { q: "有 32 条候选规律，每次都能劈成两半。最少问几次，才能只剩一条？", ok: (v) => v === 5, right: "2 的 5 次方是 32，5 次。", wrong: "32、16、8……数一数要劈几回。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>会卡住是真的，「永远找反例」却说过头了</h2><div class="verdict">${stamp("ok")}<div><p><b>「规律很宽时，只问会对的会卡住」</b></p><p>${tag("data")} 从 1960 年到 2023 年，没练过的人，多数第一次说不对。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「所以永远要去找反例」</b></p><p>${tag("math")} 要找的东西很少见时，问「我觉得会」的更容易碰壁。看圈的大小，再定怎么问。</p></div></div><p class="lead">爱问自己觉得会对的，不等于只想听好话。它平时管用，到了这种题才不管用。</p>${src(["Wason 1960，29 个学生，读了正文。原题也是从 2、4、6 开始，藏的规律和这里不一样。", "Klayman 和 Ha 1987，读了大部分。重叠六成是我设的数。", "Branchini、Burro 和 Bianchi 2023，120 人，读了正文。每组 60 人。", "这里的六条候选规律和藏着的那条，是我另写的。"])}`
}

export default {
  id: "rule",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "想证明自己对，先找一个会打脸的问题", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 92, 204, 116, "a bold"); p.wash(disc(290, 108, 128, 82), "a"); p.ink(oval(290, 108, 129, 83), "a bold"); p.wash(disc(244, 122, 48, 38), "b"); p.ink(oval(244, 122, 49, 39), "b bold"); [[226, 112], [262, 112], [244, 138]].forEach(([x, y]) => p.ink(line(x - 6, y, x - 1, y + 6) + line(x - 1, y + 6, x + 8, y - 7), "b bold")); p.text(350, 104, "？", "t"); p.ink(oval(350, 97, 22), "bold") }, text: "觉得「他就是针对我」，别只数他针对你的那几次，去看看他对别人怎么样。觉得一个办法有用，就去找用了却没用的人。", note: "两个例子是我举的。要找的事很少见的话，先盯着「会」的那边问也行。", ask: "你想的规律整个装在真的规律里。为什么问多少次「我觉得会对」的，都发现不了自己错了？", ans: "圈里的每一组，两条规律都说符合，答案分不出它们。要问圈外的，两条规律才会答得不一样。" },
}
