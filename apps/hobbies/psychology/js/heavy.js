// 抓得准，还是罚得重
import { weigh, rule, back, top, COINS } from "./after.js"
import { part, draw, line, poly, rect, oval, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "heavy" && Number.isInteger(r.c) && r.c >= 0 && r.c <= COINS)
const umbrella = (p, x, y, c) => { p.wash(`M${x - 42} ${y}Q${x} ${y - 58} ${x + 42} ${y}Z`, c); p.ink(`M${x - 42} ${y}Q${x} ${y - 58} ${x + 42} ${y}` + line(x - 42, y, x + 42, y), c + " bold"); p.ink(line(x, y, x, y + 40) + `M${x} ${y + 40}q0 12 -12 10`, "bold") }
const coins = (w, c) => { const s = Math.min(30, (w - 20) / 11), x0 = (w - s * 10) / 2; return Array.from({ length: 10 }, (_, i) => D(x0 + s * (i + 0.5), 60, s * 0.4, i < c ? "a" : "b")).join("") }

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { c: 5 }
  host.innerHTML = `<h2>借了伞不还，十枚硬币怎么花？</h2>${draw(480, 128, (p) => { umbrella(p, 104, 70, "a"); man(p, 210, 124, 88, "bold"); p.ink(arrow([240, 80], [300, 80]), "dash"); p.ink(rect(322, 34, 100, 88), "bold"); p.text(372, 84, "借伞处", "m") }, { cls: "go", label: "一把伞，一个人，一间借伞处" })}<p class="lead">编的小镇，有一百个人借了伞。十枚硬币，可以拿去看得更紧，也可以拿去罚得更久。想让更多人把伞还回来，你怎么分？</p><div class="wide" id="c"></div><div class="gauge"><label for="g">拖一拖，分成两堆</label><input id="g" type="range" min="0" max="10" step="1" value="${now.c}"><p><span>全拿去罚久</span><output></output><span>全拿去看紧</span></p></div><p class="lead" id="n" aria-live="polite"></p><div class="row mid"><button type="button" class="main" id="ok">就这样分</button></div>`
  const go = chart($("#c", host), ctx, (w) => plot(w, 84, T(w / 2 - 12, 26, `看紧 ${now.c} 枚`, "hand a", "end") + T(w / 2 + 12, 26, `罚久 ${COINS - now.c} 枚`, "hand b", "start") + coins(w, now.c), `看紧 ${now.c} 枚，罚久 ${COINS - now.c} 枚`))
  const tell = () => { const r = rule(now.c); $(".gauge output", host).textContent = `${now.c} 和 ${COINS - now.c}`; $("#n", host).innerHTML = `不还的人，<b class="a">一百次抓到 ${Math.round(r.p * 100)} 次</b>；抓到了，<b class="b">扫 ${r.days} 天地</b>。` }
  $("#g", host).oninput = (e) => { now.c = +e.target.value; go(); tell() }
  $("#ok", host).onclick = () => { addRun(S, save, { id: "heavy", at: new Date().toISOString(), c: now.c }); now = null; ctx.go(2) }
  tell()
}

// ---------- 2 你的结果 ----------
const hill = (w, me, k = 0.8) => { const l = 44, r = w - 18, b = 178, x = (i) => l + (i / COINS) * (r - l), y = (v) => b - v * 150, V = Array.from({ length: 11 }, (_, i) => back(i, k)), m = top(k); return plot(w, 238, [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end") + L(l, y(v), r, y(v), "off")).join("") + L(l, b, r, b) + P(V.map((v, i) => [x(i), y(v)]), "a bold") + V.map((v, i) => D(x(i), y(v), 4, "a")).join("") + D(x(m), y(V[m]), 8, "a") + T(x(m), y(V[m]) - 16, `最多 ${Math.round(V[m] * 100)}`, "hand a") + (me != null ? D(x(me), y(V[me]), 9, "b") + (me === m ? "" : T(x(me), y(V[me]) + 30, `你 ${Math.round(V[me] * 100)}`, "hand b", me < 1 ? "start" : me > 9 ? "end" : "middle")) : "") + T(l, b + 24, "全拿去罚久", "", "start") + T(r, b + 24, "全拿去看紧", "", "end") + T((l + r) / 2, b + 50, "一百个人里，几个把伞还了", "soft"), `最多 ${Math.round(V[m] * 100)}${me != null ? `，你 ${Math.round(V[me] * 100)}` : ""}`) }
function step2(host, ctx) {
  const g = runs().at(-1), n = g && Math.round(back(g.c) * 100), m = top(), most = Math.round(back(m) * 100)
  host.innerHTML = `<h2>${g ? `照你的分法，一百个人里 ${n} 个还了伞` : "多花在看紧上，还伞的更多"}</h2><div class="wide" id="c"></div><p class="lead">${!g ? "" : g.c === m ? "你正好放在最高的地方。" : g.c < m ? "再多拿几枚去看紧，还会更多。" : "全放在看紧上也不好，总得留一点罚。"}在这个镇上，最好的是 ${m} 枚看紧、${COINS - m} 枚罚久。</p><h3>规则是我写的</h3><ul class="plainlist"><li><b>看紧：</b>一枚硬币，抓到的机会多 5%。</li><li><b>罚久：</b>一枚硬币，多扫两天地。</li><li><b>居民怎么想：</b>每远一天，只当八成重。十天以后的那一天，差不多不算数。</li></ul><p class="note">这是模型，不是数据。居民要是把每一天都看得一样重，最好的分法就变成 ${top(1)} 枚和 ${COINS - top(1)} 枚。所以要紧的是：人怎么看以后。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "换个分法" : "先去分一次"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => hill(w, g?.c))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((z) => (z.runs = z.runs.filter((x) => x.id !== "heavy"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const dice = (p, x, y, on) => { for (let i = 0; i < 10; i++) { const a = x + (i % 5) * 26, b = y + Math.floor(i / 5) * 26; if (i < on) p.wash(disc(a, b, 9), "b"); p.ink(oval(a, b, 9), i < on ? "b bold" : "soft") } }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：机会乘上轻重。另一种：很久以后的罚，看得很轻">
  ${part("la", (p) => { p.text(24, 92, "甲", "m left"); dice(p, 74, 74, 1); p.text(24, 212, "乙", "m left"); dice(p, 74, 194, 5) })}
  ${part("x", (p) => { p.text(222, 96, "×", "m"); p.text(222, 216, "×", "m") })}${part("full", (p) => { for (let i = 0; i < 10; i++) { p.wash(block(246 + i * 21, 70, 17, 36), "a"); p.ink(rect(246 + i * 21, 70, 17, 36), "a") } })}${part("two", (p) => { for (let i = 0; i < 2; i++) { p.wash(block(246 + i * 21, 190, 17, 36), "a"); p.ink(rect(246 + i * 21, 190, 17, 36), "a") } })}
  ${part("less", (p) => { for (let i = 0; i < 10; i++) { const h = 36 * 0.8 ** i; p.wash(block(246 + i * 21, 106 - h, 17, h), "a"); p.ink(rect(246 + i * 21, 106 - h, 17, h), "a") } })}${part("lab", (p) => { p.text(136, 136, "十次抓到一次", "m b"); p.text(136, 256, "十次抓到五次", "m b"); p.text(350, 136, "罚十年", "m a"); p.text(268, 256, "罚两年", "m a") })}${part("eq", (p) => { p.text(240, 168, "一样重？", "m") })}<text class="m" id="k" x="240" y="288"></text></svg>`
function pose(t, q) {
  const Z = fade(t, 0, 0.6)
  put(q, "la", 0, 0, Z); put(q, "x", 0, 0, fade(t, 1.6, 2.2)); put(q, "full", 0, 0, fade(t, 1.6, 2.2) * (1 - fade(t, 11, 12.4))); put(q, "less", 0, 0, fade(t, 11, 12.4)); put(q, "two", 0, 0, fade(t, 1.6, 2.2)); put(q, "lab", 0, 0, fade(t, 2.6, 3.2)); put(q, "eq", 0, 0, fade(t, 4.4, 5, 8.6))
  q("#k").textContent = t > 5.4 && t < 9 ? "0.1 × 10 = 0.5 × 2，都是 1 年" : t > 13.4 ? "远的那几年缩小了，乙重一倍" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>人是把两样相乘，还是只看眼前？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>找两种罚法，乘出来一样重，一种常抓轻罚，一种少抓重罚。要是人真的在相乘，两种该一样管用。要是人看轻以后，常抓的那种更管用。</p><p>${tag("data")} 真的数偏向第二种：警察多了，好几种事变少；判得更久，少得很有限。</p><p>${tag("data")} 还有一条更简单的：很多人根本不知道做了会罚多久。不知道的事，吓不住人。</p><p>${tag("open")} 可是警察多了，也可能是人被带走了、东西看得更牢了，不全是「怕」。</p>`)}<p class="note">第二种解释，就是「现在就要，还是等等」那一题：越远的东西，看着越小。</p>`
  player($("#film", host), ctx, { dur: 19, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：机会乘上轻重，两样一起算。" }, { t: 9.6, cap: "第二种解释：很久以后的罚，看着很轻。" }] })
}

// ---------- 4 再深一层 ----------
const JAIL = [["抢东西", 0.56, 0.24], ["偷车", 0.34, 0.2], ["进屋偷东西", 0.23, 0.18]]
function step4(host, ctx) {
  let k = 0.8, y1 = 10, p1 = 10
  const same = (w) => { const a = weigh(0.1, 10, k), b = weigh(0.5, 2, k), l = 14, W = w - 84; return plot(w, 216, [["一成抓到，罚十年", a, "b"], ["五成抓到，罚两年", b, "a"]].map(([n, v, c], i) => T(l, 24 + i * 62, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${34 + i * 62}" width="${W}" height="24"/><rect class="bar ${c}" x="${l}" y="${34 + i * 62}" width="${(W * v).toFixed(1)}" height="24"/>` + T(l + W + 8, 52 + i * 62, v.toFixed(2), "hand " + c, "start")).join("") + T(w / 2, 186, k > 0.995 ? "一样重" : `后一种重 ${(b / a).toFixed(1)} 倍`, "hand xl a"), `每远一年当 ${pct(k, 0)}：${a.toFixed(3)} 对 ${b.toFixed(3)}`) }
  const flat = (w) => { const l = 40, r = w - 18, b = 176, x = (v) => l + (v / 40) * (r - l), y = (v) => b - v * 150, v = weigh(0.1, y1); return plot(w, 258, [0, 0.5, 1].map((q) => T(l - 6, y(q) + 5, q, "soft", "end")).join("") + L(l, b, r, b) + L(l, y(0.9), r, y(0.9), "a bold") + T(r, y(0.9) - 8, "五成抓到，罚两年：0.90", "hand a", "end") + L(l, y(0.5), r, y(0.5), "dash") + P(Array.from({ length: 41 }, (_, i) => [x(i), y(weigh(0.1, i))]), "b bold") + D(x(y1), y(v), 8, "b") + [0, 10, 20, 40].map((q) => T(x(q), b + 21, q, "soft", q === 40 ? "end" : "middle")).join("") + T(w / 2, 226, `罚 ${y1} 年：${v.toFixed(2)}`, "hand xl b") + T(w / 2, 252, "一成抓到时，心里有多重", "soft"), `一成抓到罚 ${y1} 年：${v.toFixed(3)}`) }
  const sure = (w) => { const v = weigh(p1 / 100, 10), l = 14, W = w - 28; return plot(w, 190, T(w / 2, 26, `罚十年不变，一百次抓到 ${p1} 次`, "hand") + `<rect class="bar off" x="${l}" y="46" width="${W}" height="28"/><rect class="bar a" x="${l}" y="46" width="${(W * Math.min(1, v / 2.3)).toFixed(1)}" height="28"/>` + T(w / 2, 122, v.toFixed(2), "hand xl a") + T(w / 2, 160, p1 === 20 ? "抓到的机会翻一倍，它也翻一倍" : "抓到几倍，它就重几倍", "hand"), `抓到 ${p1}%：${v.toFixed(3)}`) }
  const cops = (w) => rows(w, [...JAIL.map(([name, v, d]) => ({ name: `警察多一成，${name}`, v: v / 10, lo: (v - d) / 10, hi: (v + d) / 10, c: "a", say: `少 ${(v * 10).toFixed(1)}%` })), { name: "刑期长一成，都算上", v: 0.006, c: "b", say: "约少 0.6%" }], { min: 0, max: 0.1, ticks: [0, 0.05, 0.1], axis: "少了百分之几", label: "警察多一成：抢少 5.6%，偷车 3.4%，进屋偷 2.3%；刑期长一成约 0.6%" })
  const cell = (w) => rows(w, [{ name: "判了，没关起来", v: 0.46, c: "a" }, { name: "关起来", v: 0.54, c: "b" }, { name: "犯规就马上罚，四个地方", v: 0.4, c: "soft" }, { name: "同样四个地方，照老办法", v: 0.44, c: "soft" }], { min: 0.2, max: 0.8, ticks: [0.2, 0.4, 0.6, 0.8], axis: "后来又出事的", label: "没关 46%，关了 54%；马上罚 40%，老办法 44%" })
  const idle = (w) => plot(w, 226, [["站在那儿，大家看得见", "事先拦住", "a"], ["跑去抓人", "事后追", "b"], ["街上多盘问", "也惹人怨", "soft"]].map(([n, s, c], i) => { const y = 34 + i * 70; return T(14, y, n, "hand", "start") + T(14, y + 28, s, "hand " + c, "start") + L(14, y + 42, w - 14, y + 42, "off") }).join(""), "多出来的警察，做的事不一样")
  const figs = [same, flat, sure, cops, cell, idle]
  const steps = [
    { f: "乘起来一样，心里不一样重", s: `${tag("math")} 每远一年，只当八成重，那十年加起来不是 10，是 1 + 0.8 + 0.64 + …，只有 4.46。再乘一成，0.446。五成抓到罚两年：0.5 × 1.8 = 0.900。拖到 100%，两种才一样。`, side: slide("k", "每远一年当几成重", 50, 100, 5, 80, "80%") },
    { f: "再往上加刑，加到哪儿是个头？", s: `${tag("math")} 一成抓到，罚二十年是 0.494，罚四十年还是到不了 0.5。因为 1 + 0.8 + 0.64 + … 一直加，最多是 5。罚两百年也追不上「五成抓到，罚两年」。`, side: slide("y", "罚几年", 1, 40, 1, 10, "10 年") },
    { f: "换成多抓到一点呢？", s: `${tag("math")} 罚十年不动，抓到的机会从一成到两成，0.446 变 0.893，正好翻倍。这一头没有顶。`, side: slide("p", "一百次抓到几次", 5, 50, 5, 10, "10 次") },
    { f: "真的数", s: `${tag("data")} 美国很多城市合起来：警察多一成，抢东西约少 5.6%，进屋偷东西约少 2.3%。加州「第三次就重判」那条规矩，有人算出来：刑期长一成，只少约 0.6%。两边来自不同的研究，只能粗粗地比。` },
    { f: "关起来，后来会更好吗？", s: `${tag("data")} 116 项研究合起来：关过的人 54% 后来又出事，没关的 46%。多数不是抽签，关的那些人本来就可能更难。还有一个「犯规马上罚，罚得轻」的办法，在夏威夷很灵，换到四个地方抽签重做，1504 个人，40% 对 44%，分不清。` },
    { f: "现在还不清楚的", s: `${tag("open")} 多出来的警察，到底做了什么才管用？站着、抓人、盘问，不是一回事，也不是一个代价。同样多一成警察，有的地方少很多，有的地方看不出来。` },
  ]
  host.innerHTML = `<h2>一样重的罚，心里不一样重</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "k", (v) => { k = v / 100; redraw() }, (v) => v + "%"); drag(host, "y", (v) => { y1 = v; redraw() }, (v) => v + " 年"); drag(host, "p", (v) => { p1 = v; redraw() }, (v) => v + " 次")
  exercise($("#ex", host), { q: "四成抓到，罚三年。每远一年只当一半重，心里有多重？", ok: (v) => Math.abs(v - 0.7) < 0.008, right: "1 + 0.5 + 0.25 = 1.75，乘 0.4，得 0.70。", wrong: "三年加起来是 1 + 0.5 + 0.25，再乘四成。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>多半是：抓得准，比罚得重管用</h2><div class="verdict">${stamp("ok")}<div><p><b>「被抓到的机会，比罚多重要紧」</b></p><p>${tag("data")} 美国司法部的研究机构和一篇大综述，都这么说。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「判得越重，越没人敢」</b></p><p>${tag("data")} 该改成：判得更久，只少一点点。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「马上罚、每次罚，就行」</b></p><p>${tag("data")} 夏威夷看到了，换四个地方没看到。听着有道理，不等于换个地方也灵。</p></div></div>${src(["美国国家司法研究所，「关于吓住人的五件事」。读了全文。", "Chalfin 和 McCrary 2017，一篇大综述，警察、刑期、工作三样一起看。读了大部分。表里的横线是文中写的上下范围。", "Petrich 等 2021，116 项研究。读的是英国警务学院的介绍。", "HOPE 在四个地方的重做，1504 人。读的是美国司法部的介绍。", "小镇、硬币和「只当八成重」都是我编的，用来看道理。"])}`
}

export default {
  id: "heavy",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "罚轻一点没关系，每次都算数", art: (p) => { [0, 1, 2, 3, 4].forEach((i) => { p.wash(block(60 + i * 32, 128, 22, 40), "a"); p.ink(rect(60 + i * 32, 128, 22, 40), "a bold") }); p.text(132, 200, "每次，小小的", "m a"); p.wash(block(330, 40, 60, 128), "b"); p.ink(rect(330, 40, 60, 128), "b bold"); p.text(360, 200, "偶尔，很大的", "m b"); p.text(256, 120, "比", "m") }, text: "和室友说好，碗当天洗。忘了就请一杯豆浆，每次都算。这样比「再忘一次就搬走」管用：那句话说得重，可是谁也不信它真会发生。", note: "给自己定规矩也一样。罚得小，才舍得每次都罚。", ask: "一成抓到罚十年，五成抓到罚两年，乘起来都是一年。为什么后一种更管用？", ans: "人把很久以后的事看得轻。每远一年只当八成重，十年加起来只剩 4.46 年，乘一成是 0.446；两年还有 1.8 年，乘五成是 0.900。" },
}
