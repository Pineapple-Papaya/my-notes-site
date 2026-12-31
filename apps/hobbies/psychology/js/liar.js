// 看得出谁在说谎吗
import { ten, score, atLeast, binom, best, acc, byCue, lens, bayes, TRUE_HIT, LIE_HIT } from "./lie.js"
import { pdf } from "./kernel.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "liar" && r.a?.length === 10), r0 = (v) => Math.round(v)
// 十个小故事，全是编的。第一句以后，细节一句一句往上加
const TALES = [
  ["我昨晚在家看书。", "是一本讲鲸鱼的。", "看到第三章就困了。", "中间起来倒过一杯水。", "外面在下小雨。"],
  ["我昨晚去楼下跑步了。", "绕着小公园跑了三圈。", "第二圈碰见一只黄狗。", "鞋带松了一次。", "回来的时候电梯正好停着。"],
  ["我昨晚在厨房煮面。", "锅太小，水溢出来一点。", "我加了一个蛋。", "盐是找隔壁借的。", "吃完就把碗洗了。"],
  ["我昨晚在给妈妈打电话。", "她说阳台的花开了。", "说到一半，电话断过一次。", "我们聊了一会儿天气。", "挂电话的时候她在切水果。"],
  ["我昨晚在修自行车。", "是后面那个轮子没气了。", "我找了半天才找到打气筒。", "手上蹭了一块黑的。", "修好以后在院子里骑了一圈。"],
  ["我昨晚在画画。", "画的是窗台上那盆草。", "绿色用完了，拿蓝的和黄的兑。", "有一笔画歪了，我改成了一片叶子。", "晾在椅子背上了。"],
  ["我昨晚去还书了。", "两本，都快到期了。", "还书的口子卡了一下。", "旁边有人在等我让开。", "回来路上买了一根玉米。"],
  ["我昨晚在收拾抽屉。", "翻出来三个旧钥匙。", "有一支笔还能写。", "底下垫的报纸发黄了。", "收拾到一半腿麻了。"],
  ["我昨晚很早就睡了。", "枕头有点高，我换了一个。", "睡前关了走廊的灯。", "半夜听见水管响。", "醒来的时候被子掉在地上。"],
  ["我昨晚在学吹口琴。", "只会前面半首。", "有一个音老是吹不响。", "吹到一半，楼上敲了敲地板。", "后来我就改成小声哼。"],
]
const say = (x) => TALES[x.story].slice(0, 1 + x.more).join("")
// 一张小脸：看着你，或者看别处
const mug = (x, s = 7) => draw(130, 140, (p) => { const k = x.away ? x.side * 6 : 0; p.wash(disc(65, 66, 40, 46), "skin9"); p.ink(oval(65, 66, 40, 47), "bold"); [[() => p.ink(curve([25, 58], [30, 20], [65, 12], [100, 20], [105, 58]) + curve([27, 52], [66, 36], [103, 52]), "bold")], [() => p.ink(poly([26, 52], [30, 26], [44, 34], [50, 12], [64, 28], [78, 10], [84, 32], [100, 24], [104, 52]), "bold")], [() => [30, 48, 66, 84, 100].forEach((a, i) => p.ink(oval(a, [40, 24, 18, 24, 40][i], 11), "bold"))], [() => p.ink(curve([22, 96], [18, 36], [65, 8], [112, 36], [108, 96]) + line(34, 44, 96, 44), "bold")], [() => p.ink(curve([26, 56], [34, 22], [58, 16], [102, 26], [104, 54]) + curve([48, 20], [70, 40], [103, 46]), "bold")], [() => p.ink(line(50, 26, 80, 25) + line(54, 33, 76, 33), "soft")]][x.hair][0](); [-16, 16].forEach((a) => { p.ink(oval(65 + a, 66, 10, 7)); p.dot(65 + a + k, 66 + (x.away ? 1.5 : 0), 3.6) }); p.ink(line(62, 78, 60, 86) + line(60, 86, 67, 87) + curve([53, 98], [65, 101], [78, 98]), "") }, { cls: "go", s, label: x.away ? "这个人看着别处" : "这个人看着你" })

// ---------- 1 先做 ----------
let now = null
const WHY = ["看眼睛往哪儿看", "看讲得细不细", "看事情合不合理", "凭感觉"]
function step1(host, ctx) {
  now ??= { seed: 1 + Math.floor(Math.random() * 1e6), a: [] }
  const Q = ten(now.seed), k = now.a.length
  const why = () => { host.innerHTML = `<h2 tabindex="-1">你主要是看什么猜的？</h2><div class="row mid tall">${WHY.map((w, i) => `<button type="button" data-w="${i}">${w}</button>`).join("")}</div>`; $("h2", host).focus({ preventScroll: true }); $$("[data-w]", host).forEach((b) => (b.onclick = () => { addRun(S, save, { id: "liar", at: new Date().toISOString(), seed: now.seed, a: now.a, why: +b.dataset.w }); now = null; ctx.go(2) })) }
  const ask = () => {
    const i = now.a.length, x = Q[i]
    host.innerHTML = `<h2 tabindex="-1">昨晚八点，你在哪儿？</h2><div class="tale9">${mug(x, 5 + i)}<p>${say(x)}</p></div><div class="row mid"><button type="button" data-y="0">是真的</button><button type="button" data-y="1">在说谎</button></div><p class="mark">第 ${i + 1} 个人，一共 10 个</p>`
    $("h2", host).focus({ preventScroll: true })
    $$("[data-y]", host).forEach((b) => (b.onclick = () => { now.a.push(+b.dataset.y); now.a.length < 10 ? ask() : why() }))
  }
  if (k >= 10) return why()
  if (k) return ask()
  host.innerHTML = `<h2>饼干不见了，先问问昨晚谁在哪儿</h2><div class="solo9">${mug({ away: true, side: 1, hair: 2 })}</div><p class="lead">十个人，每人说一段话。里面有说真话的，也有说谎的。你来猜。</p><div class="row mid"><button type="button" class="main" id="go">请第一个人进来</button></div>`
  $("#go", host).onclick = ask
}

// ---------- 2 你的结果 ----------
const flips = (w, n) => { const l = 14, r = w - 14, b = 168, s = (r - l) / 11, top = binom(10, 5); return plot(w, 236, L(l, b, r, b) + Array.from({ length: 11 }, (_, i) => { const h = (binom(10, i) / top) * 122, x = l + i * s; return `<rect class="bar ${i === n ? "b" : "a"}" x="${(x + 3).toFixed(1)}" y="${(b - h).toFixed(1)}" width="${(s - 6).toFixed(1)}" height="${h.toFixed(1)}"/>` + T(x + s / 2, b + 20, i, i === n ? "hand b" : "soft") + (i === n ? T(x + s / 2, b - h - 10, "你", "hand b") : "") }).join("") + T(r, b + 42, "对了几个", "soft", "end") + T(w / 2, 228, `瞎蒙也有 ${pct(atLeast(10, n), n > 8 ? 1 : 0)} 的机会对 ${n} 个以上`, "hand"), `瞎蒙十个，对 ${n} 个以上的机会 ${pct(atLeast(10, n))}`) }
const real = (w) => rows(w, [{ name: "说真话的，被认对", v: TRUE_HIT, c: "a", say: "61%" }, { name: "说谎的，被认出来", v: LIE_HIT, c: "b", say: "47%" }, { name: "合起来", v: 0.54, c: "soft", say: "54%" }], { min: 0, max: 1, axis: "认对的占几成", label: "真话 61%，谎话 47%，合起来 54%" })
function step2(host, ctx) {
  const g = runs().at(-1), Q = g && ten(g.seed), s = g && score(Q, g.a), n = g ? s.ok : 7, big = g && s.away / 4 - s.face / 6
  host.innerHTML = `<h2>${g ? `十个人，你猜对了 ${n} 个` : "两万多人猜过，对了 54%"}</h2>${g ? `<div class="wide" id="me"></div><div class="vill"><div>${mug({ away: true, side: 1, hair: 4 })}<p>看着别处的 4 个人<br><b class="b">你说 ${s.away} 个在说谎</b></p></div><div>${mug({ away: false, side: 1, hair: 4 })}<p>看着你的 6 个人<br><b class="a">你说 ${s.face} 个在说谎</b></p></div></div><p class="lead">眼睛往哪儿看是我故意配平的：看着别处的四个，正好两个说谎；看着你的六个，正好三个说谎。${big > 0.3 ? "你多半被眼睛带走了。" : big < -0.3 ? "你反而更疑心看着你的人。" : "你没怎么被眼睛带走。"}</p><p class="lead">话里只藏了一点点差别：编的人，细节平均少一点，少得和真研究里量到的差不多。人和话都是程序配的，没有真人。</p>` : ""}<h3>24483 个人猜的时候</h3><div class="wide" id="r"></div><p class="lead">${tag("data")} 206 份研究合起来，只比抛硬币好一点。常和说谎的人打交道的专家，也不比一般人强。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再问十个人" : "先去问十个人"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  if (g) chart($("#me", host), ctx, (w) => flips(w, n))
  chart($("#r", host), ctx, real)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "liar"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const bell = (p, m, c, h = 96, s = 44, b = 236) => p.ink(poly(...Array.from({ length: 33 }, (_, i) => { const v = -3 + i * 0.1875; return [m + v * s, b - h * Math.exp((-v * v) / 2)] })), c)
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：说谎和不说谎的人看起来本来就差不多。另一种：人都去看眼睛，看错了地方">
  ${part("h1", (p) => { p.ink(line(60, 236, 452, 236)); bell(p, 233, "a bold"); p.text(118, 150, "说真话的", "m a") })}${part("h2", (p) => { bell(p, 247, "b bold"); p.text(364, 150, "说谎的", "m b") })}
  ${part("who", (p) => { p.wash(disc(150, 112, 50, 58), "s"); p.ink(oval(150, 112, 50, 58), "bold"); [-20, 20].forEach((a) => { p.ink(oval(150 + a, 108, 12, 9)); p.dot(150 + a + 6, 110, 4) }); p.ink(curve([134, 148], [150, 152], [168, 148])) })}
  ${part("eye", (p) => { p.ink(oval(150, 108, 46, 22), "b fat"); p.ink(arrow([330, 92], [206, 104]), "b bold"); p.text(376, 98, "都看这儿", "m b") })}
  ${part("word", (p) => { p.wash(block(236, 176, 196, 70), "a"); p.ink(rect(236, 176, 196, 70) + poly([252, 176], [214, 158], [276, 176]), "a bold"); p.text(334, 218, "他讲的话", "m a") })}
  ${part("eq", (p) => { p.text(240, 90, "看不准，有三样原因", "m"); [["线索", "0.36", "b"], ["稳不稳", "0.63", "a"], ["看对没有", "0.93", "a"]].forEach(([n, v, c], i) => { const x = 40 + i * 140; p.wash(block(x, 126, 120, 92), c); p.ink(rect(x, 126, 120, 92), c + " bold"); p.text(x + 60, 162, v, "m " + c); p.text(x + 60, 198, n, "m") }) })}
  <text class="m" id="k" x="240" y="286"></text></svg>`
function pose(t, q) {
  const A = fade(t, 0.2, 0.8, 9.4), B = fade(t, 10.4, 11, 18.4), C = fade(t, 19.4, 20)
  put(q, "h1", 0, 0, A); put(q, "h2", 70 * (1 - fade(t, 3, 5.4)), 0, A); put(q, "who", 0, 0, B); put(q, "eye", 0, 0, B * fade(t, 11.8, 12.4)); put(q, "word", 0, 0, B * fade(t, 14.6, 15.2)); put(q, "eq", 0, 0, C)
  q("#k").textContent = t < 9.6 ? (t > 5.6 ? "两座山几乎叠在一起" : "") : t < 18.6 ? (t > 15 ? "差别多半在话里，不在眼睛里" : "") : t > 20 ? "乘起来 0.21。最小的是线索" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是他藏得好，还是你看错了地方？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>把录像里的动作和话一样一样量出来，让公式去猜谁在说谎。公式知道该看什么，要是它也猜不准，就是线索本来太淡。</p><p>${tag("data")} 公式也只能做到相关 0.36。而人用的线索和真有用的线索，对得上的有 0.93。所以人多半没有看错地方，是真的没什么可看。</p><p>${tag("open")} 0.93 是推出来的，换一种假设，会落到 0.73 到 0.86。</p><p>嘴上说「看眼睛」的人很多，真的猜的时候，眼睛只占很小一份。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "大家以为说谎的人有个样子，和说真话的人隔得很远。" }, { t: 3, cap: "第一种解释：其实差得很少，两座山叠在一起，谁来看都分不清。" }, { t: 10.2, cap: "第二种解释：大家都盯着眼睛，看错了地方。" }, { t: 19.2, cap: "把两种都量一量：主要是线索太淡，不是看错地方。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let a = 0.36, m = 0.93, d = 0.3, base = 0.1, mix = 0.1, k = 100
  const three = (w) => { const v = [a, 0.63, m], n = ["线索有多强", "人用得稳不稳", "看对地方没有"], c = ["b", "soft", "a"], l = 14, W = w - 28; return plot(w, 266, v.map((x, i) => T(l, 24 + i * 58, n[i], "hand", "start") + `<rect class="bar off" x="${l}" y="${33 + i * 58}" width="${W}" height="20"/><rect class="bar ${c[i] === "soft" ? "off" : c[i]}" x="${l}" y="${33 + i * 58}" width="${(W * x).toFixed(1)}" height="20"/>` + T(l + W, 24 + i * 58, x.toFixed(2), "hand " + c[i], "end")).join("") + T(w / 2, 220, `${a.toFixed(2)} × 0.63 × ${m.toFixed(2)} = ${lens(a, 0.63, m).toFixed(2)}`, "hand xl") + T(w / 2, 252, "你说的，和真的，有多合拍", "hand soft"), `线索 ${a.toFixed(2)}，看对地方 ${m.toFixed(2)}，合拍 ${lens(a, 0.63, m).toFixed(2)}`) }
  const hill = (w) => { const l = 10, r = w - 10, b = 150, x = (v) => l + ((v + 3.4) / 6.8) * (r - l), y = (v) => b - v * 300, g = (q, c) => P(Array.from({ length: 69 }, (_, i) => [x(-3.4 + i * 0.1), y(pdf(-3.4 + i * 0.1 - q))]), c + " bold"); return plot(w, 240, L(l, b, r, b) + g(-d / 2, "a") + g(d / 2, "b") + L(x(0), 14, x(0), b + 6, "dash") + T(x(-1.7), 40, "说真话", "hand a") + T(x(1.7), 40, "说谎", "hand b") + T(w / 2, 190, `隔 ${d.toFixed(2)} 格，最多对 ${pct(byCue(d))}`, "hand xl") + T(w / 2, 224, d < 0.1 ? "眼睛：0.03 格" : Math.abs(d - 0.3) < 0.06 ? "细节 0.30 格，紧张 0.27 格" : "", "hand soft"), `隔 ${d.toFixed(2)} 格，对 ${pct(byCue(d))}`) }
  const crowd = (w) => { const s = Math.min(34, (w - 20) / 10), x0 = (w - 10 * s) / 2, v = bayes(base, LIE_HIT, 1 - TRUE_HIT), n = r0(v * 100); return plot(w, 10 * s * 0.62 + 96, T(w / 2, 24, "一百个被你喊「说谎」的人", "hand") + Array.from({ length: 100 }, (_, i) => `<rect class="bar ${i < n ? "b" : "a"}" x="${(x0 + (i % 10) * s).toFixed(1)}" y="${(38 + Math.floor(i / 10) * s * 0.62).toFixed(1)}" width="${(s - 3).toFixed(1)}" height="${(s * 0.62 - 3).toFixed(1)}"/>`).join("") + T(w / 2, 38 + 6.2 * s + 36, `真说谎的 ${n} 个，冤枉 ${100 - n} 个`, "hand xl b"), `说谎的占 ${r0(base * 100)}%，被喊说谎的里头 ${n}% 真说谎`) }
  const tilt = (w) => { const l = 46, e = w - 14, b = 170, x = (v) => l + v * (e - l), y = (v) => b - ((v - 0.4) / 0.25) * 150, one = acc(mix), two = 0.54; return plot(w, 262, L(l, 16, l, b) + L(l, b, e, b) + [0.4, 0.5, 0.6].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end") + L(l, y(v), e, y(v), "off")).join("") + L(x(0), y(acc(0)), x(1), y(acc(1)), "b bold") + L(x(0), y(two), x(1), y(two), "a bold dash") + D(x(mix), y(one), 8, "b") + D(x(mix), y(two), 6, "a") + T(l, b + 21, "没人说谎", "soft", "start") + T(e, b + 21, "全在说谎", "soft", "end") + T(w / 2, b + 54, `爱相信人的 ${pct(one, 0)}，一碗水端平的 54%`, "hand") + T(w / 2, b + 84, one > two + 0.004 ? "爱相信人的更准" : one < two - 0.004 ? "端平的更准" : "一样准", "hand b xl"), `说谎的占 ${r0(mix * 100)}%：爱相信人的 ${pct(one, 0)}，端平的 54%`) }
  const star = (w) => { const v = best(k, 10, 0.54), l = 16, r = w - 16, x = (q) => l + ((q - 5) / 5) * (r - l); return plot(w, 214, T(l, 26, `${k} 个人一起猜，谁都没有真本事`, "hand", "start") + L(l, 84, r, 84) + [5, 6, 7, 8, 9, 10].map((q) => L(x(q), 84, x(q), 90) + T(x(q), 110, q, "soft", q === 5 ? "start" : q === 10 ? "end" : "middle")).join("") + D(x(5.4), 84, 7, "a") + T(x(5.4), 66, "平均", "hand a") + D(x(v), 84, 9, "b") + T(x(v), 62, "第一名", "hand b", v > 9 ? "end" : "middle") + T(w / 2, 158, `第一名平均对 ${v.toFixed(1)} 个`, "hand b xl") + T(w / 2, 196, "十个里头", "hand soft"), `${k} 个人，第一名平均对 ${v.toFixed(1)} 个`) }
  const rule = (w) => rows(w, [{ name: "随便看什么都行", v: 0.51, lo: 0.5, hi: 0.52, c: "b", say: "约 51%" }, { name: "只看讲得细不细", v: 0.66, lo: 0.65, hi: 0.67, c: "a", say: "约 66%" }, { name: "只看能不能去查", v: 0.695, lo: 0.69, hi: 0.7, c: "a", say: "约 70%" }], { min: 0.4, max: 1, ticks: [0.5, 0.75, 1], axis: "猜对几成", label: "随便看约 51%，只看细节约 66%，只看能不能查约 70%" })
  const figs = [three, hill, crowd, tilt, star, rule]
  const steps = [
    { f: "合拍 = 线索 × 稳 × 看对地方", s: `${tag("data")} 把人猜谎拆成三个数相乘。先把「看对地方」推到 1：只从 0.21 到 0.23。再把「线索」加一倍：到 0.42。所以该做的不是教人看哪儿，是想办法让差别变大。`, side: slide("a", "线索有多强", 0.1, 1, 0.02, 0.36, "0.36") + slide("m", "看对地方没有", 0, 1, 0.01, 0.93, "0.93") },
    { f: "只看一样，最多对 Φ(d ÷ 2)", s: `${tag("math")} 两座山隔 d 格，线画在正中间，对的机会就是 Φ(d ÷ 2)。${tag("data")} 一百多个样本里，「不敢看你」和说谎只隔 0.03 格，等于没有。讲得少一点细节，隔 0.30 格，也才对 56%。`, side: slide("d", "隔几格", 0, 3, 0.03, 0.3, "0.30") },
    { f: "你喊「说谎」，有几成是真的", s: `${tag("math")} 说谎的你喊出 47%，说真话的你也喊错 39%。十个人里只有一个说谎时，47% × 1 比 39% × 9，被你喊到的人里只有 12% 真说谎。`, side: slide("base", "说谎的占几成", 0.05, 0.95, 0.05, 0.1, "10%") },
    { f: "多相信一点人，其实划算", s: `${tag("math")} 人猜的时候偏向说「真的」。只要一半以上的人在说真话，这个偏向就让你对得更多。平常日子里多半就是这样。`, side: slide("mix", "说谎的占几成", 0, 1, 0.05, 0.1, "10%") },
    { f: "那些「看人特别准」的人呢？", s: `${tag("data")} 19801 个人里，每次的第一名平均对 75.7%。可是大家全靠运气时，第一名也该有 76.4%。真本事的差别，扣掉运气以后不到 1 个百分点。${tag("math")} 人一多，总有人碰巧很高。`, side: slide("k", "几个人一起猜", 1, 1000, 1, 100, "100") },
    { f: "现在还不清楚的", s: `${tag("open")} 有人反过来做：别东看西看，只看一样。两项研究共 338 人，猜的对错从一半升到近七成。一样的办法换个地方、换种话还灵不灵，正在吵。` },
  ]
  host.innerHTML = `<h2>不是你笨，是线索太淡</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), two = (v) => v.toFixed(2), per = (v) => pct(v, 0)
  drag(host, "a", (v) => { a = v; redraw() }, two); drag(host, "m", (v) => { m = v; redraw() }, two); drag(host, "d", (v) => { d = v; redraw() }, two); drag(host, "base", (v) => { base = v; redraw() }, per); drag(host, "mix", (v) => { mix = v; redraw() }, per); drag(host, "k", (v) => { k = v; redraw() })
  exercise($("#ex", host), { q: "一百个人里 20 个说谎。说谎的你喊出 47%，说真话的你喊错 39%。被你喊「说谎」的人里，有百分之几真说谎？", unit: "%", ok: (v) => Math.abs(v - 23.2) < 1, right: "20 × 47% = 9.4 个，80 × 39% = 31.2 个，9.4 ÷ 40.6 = 23%。", wrong: "先算两边各喊了几个人，再看说谎的占几成。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>人看不太出来，专家也一样</h2><div class="verdict">${stamp("ok")}<div><p><b>「光看光听，猜谎只比抛硬币好一点」</b></p><p>${tag("data")} 206 份研究，54%。专家和一般人没有差别。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「说谎的人不敢看你」</b></p><p>${tag("data")} 58 个国家里，64% 的人自己想到了这一条。量出来几乎是零。50 位研究说谎的学者里，八成以上说没有这个差别。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「话里有线索」</b></p><p>${tag("data")} 有一点，讲得细的多半是真话。可是淡得很，拿来判断眼前这一个人不够用。</p></div></div>${src(["Bond 和 DePaulo 2006，206 份研究，24483 个猜的人。读了大部分。", "Bond 和 DePaulo 2008，19801 个猜的人，专门看有没有天生的高手。读了大部分。", "Hartwig 和 Bond 2011，三个数相乘的那一篇。读了大部分。", "0.03、0.27 和 0.30 格来自 DePaulo 等 2003，我是从 Vrij、Hartwig 和 Granhag 2019 那篇里读到的。", "Luke 等 2023，问了 50 位学者。读到的是正文里的大概数。", "58 个国家：Global Deception Research Team 2006，2320 人。", "只看一样：Verschuere 等 2023，读的是正式发表前的稿子。", "研究多半是学生为了实验说的小谎，代价很小。"])}`
}

export default {
  id: "liar",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "别看眼睛，去查一件能查的事", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 84, 204, 104, "a bold"); p.wash(disc(214, 80, 34, 24), "b"); p.ink(oval(214, 80, 36, 24) + oval(214, 80, 10), "b bold"); p.ink(line(176, 112, 252, 48), "b fat"); p.wash(block(300, 58, 120, 132), "a"); p.ink(rect(300, 58, 120, 132), "a bold"); p.text(360, 92, "借书记录", "m a"); p.ink(line(316, 112, 404, 112) + line(316, 132, 404, 132) + line(316, 152, 380, 152), "a"); p.ink(poly([318, 172], [328, 182], [348, 162]), "a fat"); p.ink(arrow([118, 150], [204, 150], [288, 130]), "a bold") }, text: "他说昨晚去还书了，那就看看借书记录。问不出能查的事，就先当作不知道，别当作他说谎。", note: "这不是法律上的建议。紧张、不看你、说话慢，都不是说谎的证据。", ask: "说谎的人你能喊出 47%，为什么被你喊「说谎」的人里，可能只有 12% 真说谎？", ans: "说真话的人多得多，里头还有 39% 被喊错。十个人里一个说谎时，47% × 1 比 39% × 9，只占 12%。" },
}
