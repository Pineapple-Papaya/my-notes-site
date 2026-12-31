// 多装一盏灯
import { TEN, month, worst, drop, replay, draws, LIT, DARK, choose, enough, less } from "./place.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const good = (a) => Array.isArray(a) && a.length === 5 && a.every((i) => Number.isInteger(i) && i >= 0 && i < TEN), runs = () => S().runs.filter((r) => r.id === "lamp" && r.seed && good(r.pick))
const home = (on) => draw(80, 74, (p) => { if (on) p.wash("M52 14L70 14L79 70L30 70Z", "lamp"); p.ink(poly([6, 40], [26, 20], [46, 40]) + rect(11, 40, 30, 28), "bold"); p.ink(line(62, 70, 62, 12) + line(62, 12, 52, 12), on ? "b bold" : "soft") })
const card = (i, n, on, tagName = "button") => `<${tagName} ${tagName === "button" ? `type="button" data-i="${i}" aria-pressed="${on}"` : `class="${on ? "on" : ""}"`} aria-label="${i + 1} 号小区，上个月 ${n} 件${on ? "，装灯" : ""}">${home(on)}<b>${n}</b></${tagName}>`

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { at: 0, seed: 1 + Math.floor(Math.random() * 1e6), pick: [] }
  const q = month(now.seed)
  if (now.at) {
    host.innerHTML = `<h2 tabindex="-1">从头再来，这回让硬币挑</h2><p class="lead">还是这十个小区，还是五盏灯。这一次不看数，抽签决定。</p><div class="ten9" id="ten">${q.before.map((n, i) => card(i, n, false, "div")).join("")}</div><p class="lead" id="n" aria-live="polite"></p><div class="row mid"><button type="button" class="main" id="go">抽签</button></div>`
    $("#go", host).onclick = () => { $("#ten", host).innerHTML = q.before.map((n, i) => card(i, n, q.coin.includes(i), "div")).join(""); $("#n", host).textContent = "抽好了。再过一个月，看看两种挑法各少了多少。"; const b = $("#go", host); b.textContent = "过一个月"; b.onclick = () => { addRun(S, save, { id: "lamp", at: new Date().toISOString(), seed: now.seed, pick: now.pick }); now = null; ctx.go(2) } }
    $("h2", host).focus({ preventScroll: true }); return
  }
  host.innerHTML = `<h2>十个小区，五盏灯，装在哪儿？</h2><p class="lead">数字是上个月夜里出了几件事。挑五个小区装灯。</p><div class="ten9" id="ten">${q.before.map((n, i) => card(i, n, now.pick.includes(i))).join("")}</div><p class="mark" id="n" aria-live="polite"></p><div class="row mid"><button type="button" class="main" id="ok">装上</button></div>`
  const tell = () => { $("#n", host).textContent = `挑了 ${now.pick.length} 个，还要 ${5 - now.pick.length} 个`; $("#ok", host).disabled = now.pick.length !== 5 }
  $$("[data-i]", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i, on = now.pick.includes(i); if (!on && now.pick.length === 5) return; now.pick = on ? now.pick.filter((x) => x !== i) : [...now.pick, i].sort((x, y) => x - y); b.setAttribute("aria-pressed", !on); $("svg", b).outerHTML = home(!on); tell() }))
  $("#ok", host).onclick = () => { now.at = 1; step1(host, ctx) }
  tell()
}

// ---------- 2 你的结果 ----------
const f1 = (v) => v.toFixed(1), walk = ([a, b]) => { const d = a - b; return Math.abs(d) < 0.05 ? "没变" : d > 0 ? `少了 ${f1(d)}` : `多了 ${f1(-d)}` }
const legs = (list) => (w) => { const l = 16, r = w - 96, m = Math.max(...list.flatMap(([, q]) => q)) * 1.05, x = (v) => l + (v / m) * (r - l); return plot(w, list.length * 56 + 34, list.map(([n, [a, b], c], i) => { const y = 42 + i * 56; return T(l, y - 14, n, "hand", "start") + L(l, y + 6, r, y + 6, "off") + L(x(a), y + 6, x(b), y + 6, "bold " + c) + L(x(a), y - 4, x(a), y + 16, "bold ink9") + D(x(b), y + 6, 7, c) + T(w - 14, y + 12, walk([a, b]), "hand " + c, "end") }).join("") + T(l, list.length * 56 + 26, "竖线是装灯前，圆点是装灯后，平均几件", "soft", "start"), list.map(([n, q]) => `${n}${walk(q)}`).join("；")) }
function step2(host, ctx) {
  const g = runs().at(-1), q = g && month(g.seed), you = g && drop(q, g.pick), toss = g && drop(q, q.coin), R = replay(40), fell = g && you.on[0] - you.on[1], gapYou = g && (you.off[1] - you.off[0]) - (you.on[1] - you.on[0])
  host.innerHTML = `<h2>${!g ? "挑最糟的装灯，灯没用也会变好" : fell > 0.05 ? `你挑的五个，平均少了 ${f1(fell)} 件。可是灯没有用` : "你挑的五个这次没变少。灯本来就没有用"}</h2>${g ? '<div class="wide" id="c"></div>' : ""}<p class="lead">说实话：这个小镇里，灯一点用也没有，是我这样写的。下个月的事，装不装灯都一样发生。</p>${g ? `<p class="lead">${gapYou > 0.5 ? `可是照你的挑法，装灯的比没装的多降了 ${f1(gapYou)} 件，看着很像灯的功劳。` : "这一次你的挑法没骗到人，多玩几次就会遇上。"}</p>` : ""}<h3>重来一千五百次的平均</h3><div class="wide" id="r"></div><p class="lead">${tag("math")} 专挑上个月最糟的五个，平均会自己少 ${f1(-R.worst)} 件：上个月排在前面，一大半是碰巧，碰巧不会每个月都来。让硬币挑，平均不升也不降。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "换十个小区再来" : "先去装五盏灯"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  if (g) chart($("#c", host), ctx, legs([["你挑的，装了灯", you.on, "b"], ["你没挑的", you.off, "soft"], ["硬币挑的，装了灯", toss.on, "a"], ["硬币没挑的", toss.off, "soft"]]))
  chart($("#r", host), ctx, (w) => rows(w, [{ name: "专挑最糟的五个", v: -R.worst, c: "b", say: `少 ${f1(-R.worst)} 件` }, { name: "让硬币挑五个", v: 0, c: "a", say: "没变" }], { min: -1, max: 4, ticks: [0, 1, 2, 3], show: String, axis: "平均少了几件", label: `挑最糟的少 ${f1(-R.worst)} 件，硬币挑的没变` }))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((z) => (z.runs = z.runs.filter((x) => x.id !== "lamp"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const post = (p, x) => { p.ink(line(x, 226, x, 66) + line(x, 66, x + 44, 66), "bold"); p.wash(disc(x + 48, 72, 12), "lamp"); p.ink(oval(x + 48, 72, 13), "b bold") }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：看得见了，不好下手。另一种：有人愿意出门，街上有人了">
  ${part("base", (p) => p.ink(line(24, 226, 456, 226), "bold"))}${part("beam", (p) => p.wash("M190 84L216 84L330 224L76 224Z", "lamp"))}${part("post", (p) => post(p, 154))}${part("eye", (p) => { p.ink(curve([344, 110], [384, 82], [424, 110]) + curve([344, 110], [384, 138], [424, 110]), "a bold"); p.wash(disc(384, 110, 11), "a"); p.ink(oval(384, 110, 12), "a bold"); p.text(384, 172, "看得见", "m a") })}${part("ppl", (p) => { [98, 226, 274, 322].forEach((x, i) => man(p, x, 224, 78 + (i % 2) * 8, "a bold")); p.text(384, 148, "有人了", "m a") })}
  ${part("sun", (p) => { p.wash(disc(120, 130, 32), "b"); p.ink(oval(120, 130, 33), "b bold"); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.ink(line(120 + 44 * Math.cos(a), 130 + 44 * Math.sin(a), 120 + 58 * Math.cos(a), 130 + 58 * Math.sin(a)), "b bold") } p.text(120, 222, "白天", "m b") })}${part("moon", (p) => { p.wash("M372 98Q330 110 340 146Q354 178 392 164Q362 146 372 98Z", "a"); p.ink(curve([372, 98], [338, 120], [350, 160], [392, 164]) + curve([392, 164], [364, 144], [372, 98]), "a bold"); p.text(364, 222, "夜里", "m a") })}${part("vs", (p) => p.text(240, 142, "也少吗？", "m"))}<text class="m" id="k" x="240" y="274"></text></svg>`
function pose(t, q) {
  const Z = fade(t, 0, 0.6, 16.4), A = fade(t, 2.4, 3, 8), B = fade(t, 9.8, 10.6, 16.4), C = fade(t, 17.2, 17.8)
  put(q, "base", 0, 0, Z); put(q, "post", 0, 0, Z); put(q, "beam", 0, 0, Z * fade(t, 0.8, 1.4)); put(q, "eye", 0, 0, A); put(q, "ppl", 0, 0, B); put(q, "sun", 0, 0, C); put(q, "moon", 0, 0, C); put(q, "vs", 0, 0, fade(t, 18.8, 19.4))
  q("#k").textContent = t > 3.6 && t < 8 ? "亮了，不好下手" : t > 12 && t < 16.4 ? "街上有人，互相照看" : t > 20 ? "只夜里少，才像是看得见" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是看得见了，还是街上有人了？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>看白天。灯白天不亮，要是全靠「看得见」，就该只有夜里变少。要是白天也少，就还有别的：住的人觉得有人在管，更愿意出门，也更爱护这儿。</p><p>${tag("data")} 2021 年的汇总：白天夜里一起数的研究，少了 18%；只数夜里的，少 3%，和没有分不开。这一点偏向第二种。</p><p>${tag("open")} 可是两类研究做在不同的地方，这个比法不算公平。</p>`)}`
  player($("#film", host), ctx, { dur: 23, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：亮了，看得见，就不好下手。" }, { t: 9, cap: "第二种解释：有灯，人愿意出门，街上有人了。" }, { t: 17, cap: "怎么分？看白天是不是也少了。" }] })
}

// ---------- 4 再深一层 ----------
const memo = new Map(), keep = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k) }
const NYC = [["园子里，夜里室外", less(-0.89, 0.34)], ["连附近一起算", less(-0.45, 0.23)], ["过了三年，园子里", less(-0.6, 0.24)]]
function step4(host, ctx) {
  let k = 1, cutBy = 3, n = 10
  const KS = [Infinity, 40, 12, 4, 2], NAME = ["一模一样", "差一点", "差一些", "差很多", "天差地别"], NS = [10, 20, 40, 80, 160]
  const back = (w) => { const R = keep("r" + k, () => replay(KS[k], 800)), l = 14, W = w - 70, m = 17, to = R.start + R.worst; return plot(w, 206, [["挑中的上个月，平均", R.start, "b"], ["下个月，灯没用", to, "a"]].map(([s, v, c], i) => T(l, 24 + i * 60, s, "hand", "start") + `<rect class="bar off" x="${l}" y="${33 + i * 60}" width="${W}" height="22"/><rect class="bar ${c}" x="${l}" y="${33 + i * 60}" width="${((W * v) / m).toFixed(1)}" height="22"/>` + T(l + W + 8, 50 + i * 60, f1(v), "hand " + c, "start")).join("") + T(w / 2, 184, `自己就少了 ${pct(-R.worst / R.start, 0)}`, "hand xl a"), `小区之间${NAME[k]}：${f1(R.start)} 到 ${f1(to)}，少 ${pct(-R.worst / R.start, 0)}`) }
  const all = (w) => { const d = draws(cutBy), l = 14, r = w - 14, b = 164, lo = -7, hi = 7, x = (v) => l + ((v - lo) / (hi - lo)) * (r - l), bins = new Map(); d.out.forEach((v) => { const q = Math.round((v - d.now) / 0.4); bins.set(q, (bins.get(q) ?? 0) + 1) }); const top = Math.max(...bins.values()), bw = ((r - l) / (hi - lo)) * 0.4 - 1; return plot(w, 258, L(l, b, r, b) + [...bins].map(([q, c]) => `<rect class="bar ${q <= 0 ? "b" : "off"}" x="${(x(d.now + q * 0.4) - bw / 2).toFixed(1)}" y="${(b - (c / top) * 120).toFixed(1)}" width="${bw.toFixed(1)}" height="${((c / top) * 120).toFixed(1)}"/>`).join("") + L(x(d.now), 30, x(d.now), b + 4, "b bold") + T(Math.max(x(d.now), l + 40), 22, "你这次", "hand b") + [-4, 0, 4].map((v) => T(x(v), b + 21, v, "soft")).join("") + T(w / 2, 220, `排在最前面的 ${pct(d.p, 1)}`, "hand xl b") + T(w / 2, 250, "252 种抽法，装灯的比没装的多几件", "soft"), `少 ${cutBy} 件：差 ${d.now.toFixed(1)}，排在前 ${pct(d.p, 1)}`) }
  const many = (w) => { const l = 44, r = w - 16, b = 170, x = (i) => l + 6 + (i / 4) * (r - l - 6), y = (v) => b - v * 146, V = NS.map((m) => enough(m)), i = NS.indexOf(n); return plot(w, 258, L(l, 16, l, b) + L(l, b, r, b) + [0, 0.5, 0.8, 1].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end")).join("") + L(l, y(0.8), r, y(0.8), "dash") + NS.map((m, j) => T(x(j), b + 21, m, "soft", j === 4 ? "end" : "middle")).join("") + P(V.map((v, j) => [x(j), y(v)]), "a bold") + D(x(i), y(V[i]), 8, "b") + T(w / 2, 226, `${n} 个小区：${pct(V[i], 0)}`, "hand xl b") + T(w / 2, 252, "灯真能少 36%，看得出来的机会", "soft"), `${n} 个小区：看得出来 ${pct(V[i], 0)}`) }
  const york = (w) => rows(w, NYC.map(([name, [v, lo, hi]], i) => ({ name, v, lo: Math.max(0, lo), hi, c: i === 1 ? "a" : "b", say: `少 ${pct(v, 0)}` })), { axis: "少了几成", label: NYC.map(([m, [v, lo, hi]]) => `${m}少 ${pct(v, 0)}，区间 ${pct(Math.max(0, lo), 0)} 到 ${pct(hi, 0)}`).join("；") })
  const plain = (w) => rows(w, [{ name: "17 项研究合起来", v: 0.14, c: "a", say: "少 14%" }, { name: "费城，换了三万多盏", v: 0.15, c: "a", say: "少 15%" }, { name: "纽瓦克，头半年", v: 0.46, c: "b", say: "少 46%" }, { name: "纽瓦克，满两年", v: 0.15, c: "soft", say: "少 15%，说不准" }], { max: 0.6, ticks: [0, 0.2, 0.4, 0.6], axis: "少了几成", label: "汇总 14%，费城 15%，纽瓦克半年 46%、两年 15%" })
  const when = (w) => rows(w, [{ name: "白天夜里一起数", v: 0.18, c: "a", say: "少 18%" }, { name: "只数夜里", v: 0.03, c: "soft", say: "少 3%，说不准" }], { max: 0.4, ticks: [0, 0.2, 0.4], axis: "少了几成", label: "白天夜里 18%，只数夜里 3%" })
  const figs = [back, all, many, york, plain, when]
  const steps = [
    { f: "专挑最糟的，自己就会变好", s: `${tag("math")} 上个月的数 = 平常的样子 + 碰巧。挑最糟的五个，就是连碰巧一起挑了。下个月碰巧散掉，数就往回掉。小区之间越像，掉得越多，因为挑中的全是碰巧。`, side: slide("k", "小区之间差多少", 0, 4, 1, 1, "差一点") },
    { f: "十个里抽五个，一共 252 种抽法", s: `${tag("math")} 换十个小区。灯要是没用，这十个数早就定了，抽谁都一样。那就把 252 种抽法全走一遍，看你这次排在哪。不用钟形，不用查表，只用数数。`, side: slide("cut", "灯让每个小区少几件", 0, 6, 1, 3, "3 件") },
    { f: "十个小区，够不够看出来？", s: `${tag("math")} 就算灯真的能少三成六，十个小区也只有两成机会看得出来。八十个，九成。纽约那次正好用了八十个。八十个抽四十个，有 10 的 23 次方种抽法，走不完，只能抽一些走。`, side: slide("n", "一共几个小区", 0, 4, 1, 0, "10 个") },
    { f: "真的那一次：纽约", s: `${tag("data")} 2016 年，八十个公寓园区抽签，一半装上很亮的灯塔。夜里室外的严重事情，园子里少约六成；把附近也算上，少约三成六，区间的一头刚好碰到 0。灯塔没撤，三年以后还少四成五。` },
    { f: "换成普通路灯呢？", s: `${tag("data")} 作用小一些，也不一定留得住。费城换了三万多盏新灯，夜里室外的事少 15%。纽瓦克头半年少四成六，两年后就分不清了。这两座城，我读到的介绍里都没说抽签。` },
    { f: "现在还不清楚的", s: `${tag("open")} 灯到底靠什么起作用。只数夜里的研究反而没看到，白天夜里一起数的看到了，和纽约那次对不上。抽过签的，我只查到纽约这一次。` },
  ]
  host.innerHTML = `<h2>别让人挑，让硬币挑</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "k", (v) => { k = v; redraw() }, (v) => NAME[v]); drag(host, "cut", (v) => { cutBy = v; redraw() }, (v) => v + " 件"); drag(host, "n", (v) => { n = NS[v]; redraw() }, (v) => NS[v] + " 个")
  exercise($("#ex", host), { q: "六个小区抽三个装灯。灯要是没用，刚好抽到差别最大的那一种抽法，机会是百分之几？", unit: "%", ok: (v) => Math.abs(v - 5) < 0.15, right: "六个抽三个，一共 20 种，1 ÷ 20 = 5%。所以小区再少，就连最好的运气也说明不了什么。", wrong: "先数六个里抽三个有几种：6 × 5 × 4，再除以 3 × 2 × 1。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>很亮的灯有用，普通的灯看地方</h2><div class="verdict">${stamp("ok")}<div><p><b>「很亮的灯塔，让夜里的事少了」</b></p><p>${tag("data")} 抽过签，三年以后还在。只有一座城。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「装了路灯就会少」</b></p><p>${tag("data")} 平均少 14%。有的地方两年就淡了。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「装了以后少了，就是灯的功劳」</b></p><p>${tag("math")} 该改成：专挑最糟的地方装，不靠灯也会少。要抽签，或者找一样糟的地方来比。</p></div></div>${src(["Chalfin 等，纽约八十个公寓园区抽签。读的是工作稿，2022 年正式发表。区间是我用它的误差算的。", "Mitre-Becerril 等 2022，同一批灯塔，三年以后。读的是工作稿的大部分。", "Welsh、Farrington 和 Douglas 的汇总，21 项研究，其中 17 项能合起来算。读的是瑞典预防犯罪机构 2021 年的介绍。", "费城，34374 盏灯，13275 段街。只读了摘要，2025 年前后。", "Giménez-Santana 等 2026，纽瓦克，1419 盏灯。读的是行业网站的介绍。", "十个小区、五盏灯是程序编的。「看得出来的机会」按每个小区平均十件、上下晃五件来算。"])}`
}

export default {
  id: "lamp",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "想知道有没有用，让硬币挑", art: (p) => { p.wash(disc(130, 116, 48), "b"); p.ink(oval(130, 116, 49), "b fat"); p.text(130, 126, "正？反？", "m b"); p.ink(arrow([196, 116], [246, 116]), "bold"); p.wash("M318 60L336 60L396 196L258 196Z", "lamp"); p.ink(line(296, 200, 296, 52) + line(296, 52, 328, 52), "bold"); p.ink(line(250, 200, 420, 200), "bold") }, text: "想试一种新的背单词办法，别等到背得最差的那周才用，那样用什么都会显得有用。每周一抛硬币：正面用新的，反面用旧的，抛上八周再比。", note: "硬币不会偏心，也不会专挑你状态差的那天。", ask: "专挑上个月最糟的五个小区装灯，灯没有用，为什么下个月也会变少？", ans: "上个月最糟，一小半是平常就多，一大半是碰巧。碰巧不会每个月都来，下个月就往回掉。让硬币挑，两边的碰巧一样多，才比得公平。" },
}
