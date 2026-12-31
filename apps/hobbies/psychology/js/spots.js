// 挤在几条街上
import { rng, beans, holds, loose, CITY, KIND, LAST, field, merge } from "./place.js"
import { part, line, rect, oval, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct, calm } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "spots" && r.g != null && r.seed), N = 500
// 一千条街，一格一条。fill(i) 给颜色
const town = (w, fill, label, cols = 40, count = 1000) => { const s = Math.min(16, (w - 4) / cols), x0 = (w - cols * s) / 2; return plot(w, Math.ceil(count / cols) * s + 6, Array.from({ length: count }, (_, i) => { const c = fill(i); return `<rect class="bar ${c || "off"}" x="${(x0 + (i % cols) * s + 0.6).toFixed(1)}" y="${(3 + Math.floor(i / cols) * s + 0.6).toFixed(1)}" width="${(s - 1.2).toFixed(1)}" height="${(s - 1.2).toFixed(1)}"/>` }).join(""), label) }
const MIX = (() => { const g = rng(8), a = Array.from({ length: 1000 }, (_, i) => i); for (let i = 999; i > 0; i--) { const j = g.int(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a })(), mix = (i) => MIX[i] // 把涂色的街打散在镇上

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { at: 0, g: 25, seed: 1 + Math.floor(Math.random() * 1e6) }
  const toss = () => {
    const end = beans(now.seed, N)
    host.innerHTML = `<h2 tabindex="-1">先撒一把豆子：五百颗，一千条街</h2><div class="wide" id="c"></div><p class="lead" id="n" aria-live="polite">闭着眼睛撒，每条街的机会一模一样。没有哪条街更坏。</p><div class="row mid"><button type="button" class="main" id="go">撒下去</button></div>`
    let k = 0, seen = Array(1000).fill(0), id = 0; const go = chart($("#c", host), ctx, (w) => town(w, (i) => (seen[i] > 1 ? "b" : seen[i] ? "a" : ""), `${seen.filter(Boolean).length} 条街上有豆子`))
    const done = () => { seen = end; go(); $("#n", host).innerHTML = `${1000 - end.filter(Boolean).length} 条街一颗也没有。一半的豆子，落在 <b class="b">${pct(holds(end), 0)}</b> 的街上。`; const b = $("#go", host); b.disabled = false; b.textContent = "看看真的"; b.onclick = () => { addRun(S, save, { id: "spots", at: new Date().toISOString(), g: now.g, seed: now.seed }); now = null; ctx.go(2) } }
    $("#go", host).onclick = () => { if (calm()) return done(); $("#go", host).disabled = true; id = setInterval(() => { k += 25; if (k >= N) { clearInterval(id); return done() } seen = beans(now.seed, k); go() }, 60) }
    ctx.end(() => clearInterval(id)); $("h2", host).focus({ preventScroll: true })
  }
  if (now.at) return toss()
  host.innerHTML = `<h2>一座镇，一千条街。一半的事，挤在几条街上？</h2><div class="wide" id="c"></div><div class="gauge"><label for="g">涂上颜色的街，装下了一半的事</label><input id="g" type="range" min="1" max="50" step="1" value="${now.g}"><p><span>很挤</span><output>${now.g}%</output><span>很散</span></p></div><div class="row mid"><button type="button" class="main" id="ok">就这样</button></div>`
  const go = chart($("#c", host), ctx, (w) => town(w, (i) => (mix(i) < now.g * 10 ? "b" : ""), `涂了 ${now.g * 10} 条街`)), s = $("#g", host)
  s.oninput = () => { now.g = +s.value; $(".gauge output", host).textContent = s.value + "%"; go() }
  $("#ok", host).onclick = () => { now.at = 1; toss() }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), r = g ? holds(beans(g.seed, N)) : loose(N)
  host.innerHTML = `<h2>${g ? `你猜 ${g.g}%，真的只要 2% 到 6%` : "2% 到 6% 的街，装下了一半的事"}</h2><div class="wide" id="c"></div><p class="lead">${tag("data")} 八座城，美国七座，以色列一座。每一座都是 2% 到 6% 的街，装下了一半的事。</p><p class="lead">可是你撒的豆子也挤：${pct(r, 0)} 的街就装下了一半。${tag("math")} 豆子比街少，空着的街就多，看着自然挤。</p><p class="lead">那真的挤，是不是也只是这样？不是。这八座城的事比街多。${tag("data")} 纽约要是随便撒，得 35% 的街才装得下一半，真的只要 4.5%。</p><p class="note">数的是有人报了警的事，没报的不在里面。数的是地方，不是住在那儿的人。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再撒一次" : "先去猜一次"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => rows(w, [...(g ? [{ name: "你猜的", v: g.g / 100, c: "soft" }] : []), { name: g ? "你撒的豆子" : "随便撒 500 颗豆子", v: r, c: "a" }, ...CITY.map(([name, v, lo, hi]) => ({ name, v, lo, hi, c: "b", say: `${+(lo * 100).toFixed(1)}% 到 ${+(hi * 100).toFixed(1)}%` }))], { max: 0.5, ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], axis: "几成的街，装下一半", label: "小城 2.1% 到 3.5%，大城 4.2% 到 6%" }))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "spots"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const boxes = (p, x, y, on, c) => { for (let i = 0; i < 12; i++) { const a = x + (i % 4) * 40, b = y + Math.floor(i / 4) * 40; if (on.includes(i)) p.wash(block(a, b, 34, 34), c); p.ink(rect(a, b, 34, 34), on.includes(i) ? c + " bold" : "soft") } }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：有的街上人来人往。另一种：事情太少，随便撒也会空出很多街">
  ${part("road", (p) => { p.ink(line(24, 226, 456, 226), "bold"); p.wash(block(180, 96, 120, 128), "b"); p.ink(rect(180, 96, 120, 128), "b bold"); p.ink(rect(222, 172, 36, 52), "b"); p.text(240, 144, "车站", "m b"); p.ink(rect(40, 150, 76, 74), "soft"); p.ink(rect(364, 150, 76, 74), "soft") })}${part("ppl", (p) => { [146, 196, 284, 330].forEach((x, i) => man(p, x, 224, 62 + (i % 2) * 6, "bold")) })}
  ${part("dots", (p) => { for (let i = 0; i < 40; i++) p.ink(rect(82 + (i % 8) * 40, 40 + Math.floor(i / 8) * 40, 34, 34), "soft") })}${part("bean", (p) => { [[1, 0], [4, 0], [6, 1], [0, 2], [3, 2], [3, 2], [7, 3], [2, 3], [5, 4], [6, 1], [0, 4], [4, 3]].forEach(([a, b], i) => { p.wash(disc(92 + a * 40 + (i > 7 ? 13 : 0), 50 + b * 40 + (i > 7 ? 12 : 0), 6), "a"); p.ink(oval(92 + a * 40 + (i > 7 ? 13 : 0), 50 + b * 40 + (i > 7 ? 12 : 0), 6), "a bold") }) })}
  ${part("y1", (p) => { p.text(118, 74, "去年", "m b"); boxes(p, 40, 98, [1, 6, 7], "b") })}${part("y2", (p) => { p.ink(arrow([214, 156], [262, 156]), "bold"); p.text(362, 74, "今年", "m b"); boxes(p, 284, 98, [1, 6, 11], "b") })}<text class="m" id="k" x="240" y="276"></text></svg>`
function pose(t, q) {
  const A = fade(t, 0, 0.6, 8.4), B = fade(t, 9.2, 9.8, 17), C = fade(t, 17.8, 18.4)
  put(q, "road", 0, 0, A); put(q, "ppl", 0, 0, A * fade(t, 2.4, 3.2)); put(q, "dots", 0, 0, B); put(q, "bean", 0, 0, B * fade(t, 11, 12)); put(q, "y1", 0, 0, C); put(q, "y2", 0, 0, fade(t, 20, 20.8))
  q("#k").textContent = t > 4 && t < 8.4 ? "人来人往，事也跟着多" : t > 12.6 && t < 17 ? "闭着眼撒，也空出一大片" : t > 21 ? "真有原因，第二年多半还在" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是那条街招人，还是事情太少？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>两个办法。第一个，先算「随便撒会有多挤」，再看真的比它挤多少。</p><p>第二个，用去年的数挑出最多的几条街，再去数今年。碰巧排到前面的，第二年会滚开。真有原因的，还在那儿。</p><p>${tag("data")} 纽约、芝加哥和费城用第一个办法算过：合起来看，真的比随便撒挤得多；抢东西和偷车，只挤一点点。</p>`)}`
  player($("#film", host), ctx, { dur: 24, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：那条街上有招人的东西，比如车站和店。" }, { t: 9, cap: "第二种解释：事情本来就少，随便撒，也会空出很多街。" }, { t: 17.6, cap: "怎么分？去年挑出来的街，今年再数一遍。" }] })
}

// ---------- 4 再深一层 ----------
const memo = new Map(), keep = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k) }
function step4(host, ctx) {
  let n = 2, kind = 0, big = 0
  const MANY = [100, 200, 500, 1000, 2000, 5000, 10000, 20000], CUT = [1, 2, 4, 5, 8, 10]
  const spread = (w) => { const V = keep("loose", () => MANY.map((m) => loose(m, 1000, 12))), l = 44, r = w - 16, b = 180, x = (i) => l + 6 + (i / 7) * (r - l - 6), y = (v) => b - (v / 0.5) * 156; return plot(w, 266, L(l, 16, l, b) + L(l, b, r, b) + [0, 0.25, 0.5].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end")).join("") + [0, 3, 5, 7].map((i) => T(x(i), b + 21, MANY[i], "soft", i === 7 ? "end" : "middle")).join("") + P(V.map((v, i) => [x(i), y(v)]), "a bold") + D(x(n), y(V[n]), 8, "b") + T(w / 2, 238, `${MANY[n]} 件：${pct(V[n], 0)} 的街`, "hand xl b") + T(w / 2, 262, "一千条街，随便撒，装下一半要几成街", "soft"), `${MANY[n]} 件随便撒：${pct(V[n], 1)} 的街装下一半`) }
  const pair = (w) => { const [name, real, rand] = KIND[kind], l = 14, W = w - 74, m = 0.36; return plot(w, 214, T(w / 2, 22, name, "hand") + [["随便撒，要", rand, "a"], ["真的，只要", real, "b"]].map(([s, v, c], i) => T(l, 54 + i * 60, s, "hand", "start") + `<rect class="bar off" x="${l}" y="${63 + i * 60}" width="${W}" height="22"/><rect class="bar ${c}" x="${l}" y="${63 + i * 60}" width="${Math.max(2, (W * v) / m).toFixed(1)}" height="22"/>` + T(l + W + 8, 80 + i * 60, pct(v, 1), "hand " + c, "start")).join("") + T(w / 2, 202, kind === 4 ? "一样挤，全是因为少" : kind === 3 ? "真的挤，可是没那么夸张" : "真的挤", "hand"), `${name}：随便撒 ${pct(rand, 1)}，真的 ${pct(real, 1)}`) }
  const last = (w) => { const l = 14, W = w - 70; return plot(w, 226, LAST.map(([name, a, b], i) => T(l, 22 + i * 104, name, "hand", "start") + [["今年挑", a, "b"], ["去年挑", b, "a"]].map(([s, v, c], j) => { const y = 32 + i * 104 + j * 32; return `<rect class="bar off" x="${l + 62}" y="${y}" width="${W - 62}" height="22"/><rect class="bar ${c}" x="${l + 62}" y="${y}" width="${((W - 62) * v).toFixed(1)}" height="22"/>` + T(l, y + 17, s, "soft", "start") + T(l + W + 8, y + 17, pct(v, 0), "hand " + c, "start") }).join("")).join("") + T(w / 2, 216, "最多的 5% 街，占了几成", "soft"), "抢东西：今年挑 96%，去年挑 39%；所有的事：60%，48%") }
  const grain = (w) => { const k = CUT[big], a = keep("field", () => field()), b = merge(a, k), m = 40 / k, s = Math.min(6, (w - 20) / 40), x0 = (w - 40 * s) / 2, top = new Set(b.map((v, i) => [v, i]).sort((p, q) => q[0] - p[0]).slice(0, Math.round(holds(b) * b.length)).map((q) => q[1])); return plot(w, 40 * s + 70, b.map((v, i) => `<rect class="bar ${top.has(i) ? "b" : "off"}" x="${(x0 + (i % m) * s * k + 0.4).toFixed(1)}" y="${(4 + Math.floor(i / m) * s * k + 0.4).toFixed(1)}" width="${(s * k - 0.8).toFixed(1)}" height="${(s * k - 0.8).toFixed(1)}"/>`).join("") + T(w / 2, 40 * s + 36, `${pct(holds(b), 0)} 的地方，装下一半`, "hand xl b") + T(w / 2, 40 * s + 62, `一共 ${b.length} 格，橙的是最多的`, "hand"), `${b.length} 格：${pct(holds(b), 1)} 装下一半`) }
  const day = (w) => { const s = Math.min(27, (w - 10) / 13), x0 = (w - 13 * s) / 2; return plot(w, 236, Array.from({ length: 91 }, (_, i) => `<circle class="pt ${i === 58 ? "b" : "none9"}" cx="${(x0 + ((i % 13) + 0.5) * s).toFixed(1)}" cy="${(14 + Math.floor(i / 13) * 24).toFixed(1)}" r="${Math.min(9, s * 0.36).toFixed(1)}"/>`).join("") + T(w / 2, 200, "最多的一条街，三个月", "hand") + T(w / 2, 228, "91 天里，约 1 天有事", "hand b"), "最多的那些街，平均九十一天里约一天有事") }
  const wide = (w) => rows(w, CITY.map(([name, v, lo, hi]) => ({ name, v, lo, hi, c: "b", say: `${+(lo * 100).toFixed(1)}% 到 ${+(hi * 100).toFixed(1)}%` })), { max: 0.1, ticks: [0, 0.05, 0.1], axis: "几成的街，装下一半", label: "小城 2.1% 到 3.5%，大城 4.2% 到 6%" })
  const figs = [spread, pair, last, grain, day, wide]
  const steps = [
    { f: "随便撒，本来就会挤", s: `${tag("math")} 一千条街。撒 500 件，14% 的街装下一半；撒 5000 件，散到 34%；要撒得很多很多，才慢慢靠近五成。事情越少，看着越挤。`, side: slide("n", "撒多少件", 0, 7, 1, 2, "500 件") },
    { f: "越少见的事，越要先减掉这一份", s: `${tag("data")} 纽约：所有的事放一起，真的 4.5%，随便撒 35%，差得很远。换成抢东西，2.5% 对 7.2%。最少见的那一类，两个一样：看着最挤，其实一点没多挤。`, side: seg("kind", "看看", ["所有", "拿东西", "打人", "抢", "最少见"], 0) },
    { f: "去年挑街，今年再数", s: `${tag("data")} 南加州 42 座城。今年挑、今年数，最多的 5% 街占了抢东西的 96%。改成去年挑、今年数，只剩 39%。滚开的那一大截，多半是碰巧。所有的事放一起，掉得少，60% 到 48%。` },
    { f: "格子画多大，挤的程度就跟着变", s: `${tag("math")} 同一片地，同样的五千件事。格子小，5% 的地方就装下一半；横竖各十格并成一大格，要三成。所以「挤不挤」这句话，先要问一格有多大。`, side: slide("big", "横竖各几格并成一格", 0, 5, 1, 0, "1 格") },
    { f: "最多的街，平常也什么事都没有", s: `${tag("math")} 一千条街，一年 500 件。就算最多的 50 条街占了四成，也就是 200 件，一条街一年 4 件。随便挑一天走过去，出事的机会约 1%。` },
    { f: "现在还不清楚的", s: `${tag("open")} 大城小城都挤，为什么差不多挤，没有定论。到一个城区里面去看，挤的程度又差很多。这些数多半来自美国，别处的少。` },
  ]
  host.innerHTML = `<h2>先问：随便撒，会有多挤</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "n", (v) => { n = v; redraw() }, (v) => `${MANY[v]} 件`); drag(host, "big", (v) => { big = v; redraw() }, (v) => `${CUT[v]} 格`)
  $$("[data-seg=kind]", host).forEach((b) => (b.onclick = () => { kind = +b.dataset.i; $$("[data-seg=kind]", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); redraw() }))
  exercise($("#ex", host), { q: "最多的 50 条街，一年一共 200 件事，平均分在 365 天。挑其中一条街，今天有事的机会大约是百分之几？", unit: "%", ok: (v) => Math.abs(v - 1.1) < 0.12, right: "200 ÷ 50 = 4 件，4 ÷ 365 ≈ 1.1%。「最多的街」一百天里也有九十九天没事。", wrong: "先算一条街一年几件，再除以 365 天。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>挤是真的，有多挤要重算</h2><div class="verdict">${stamp("ok")}<div><p><b>「事情挤在很少的几条街上」</b></p><p>${tag("data")} 把随便撒的那一份减掉，合起来看还是很挤。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「少见的事，挤得最厉害」</b></p><p>${tag("data")} 多半是因为少。最少见的那一类，和随便撒的一样挤。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「那条街上的人有问题」</b></p><p>${tag("open")} 数的是地方，不是人。车站门口事情多，也许只是路过的人多。</p></div></div>${src(["Weisburd 2015，八座城。读了大部分。几座大城各自的数是从图上读的，2.1% 到 6% 这个范围，文章里写明了。", "Chalfin、Kaplan 和 Cuellar，纽约、芝加哥、费城，先减掉随便撒的那一份。读的是 2020 年的工作稿。", "Hipp 和 Kim，南加州 42 座城，去年挑、今年数。读了大部分。", "五百颗豆子、格子并大并小，是程序在你的电脑上现跑的。镇子是编的。"])}`
}

export default {
  id: "spots",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看到热点图，先撒一把豆子", art: (p) => { boxes(p, 40, 70, [2, 5, 6], "b"); p.text(116, 48, "热点图", "m b"); boxes(p, 284, 70, [1, 4, 11], "a"); p.text(360, 48, "撒豆子", "m a"); p.text(240, 136, "比", "m") }, text: "一栋十层的楼，一年丢了八把伞，有三把在同一层。先别怀疑那一层的人。闭着眼睛丢八把，也有 36% 的机会，有一层摊上三把以上。", note: "这一题看的是地方，不拿来给哪个街区贴标签。", ask: "一千条街，五百件事。人人机会一样，为什么 14% 的街就装下了一半？", ans: "事情比街少，六成的街一件也没有，剩下的街里又有的碰巧摊上两三件。所以光看「很挤」还不够，要和随便撒的比。" },
}
