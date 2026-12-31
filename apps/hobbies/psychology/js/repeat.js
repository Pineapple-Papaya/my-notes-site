// 能不能预测谁会再犯
import { wrong, level, right, twenty, tally, DEED } from "./after.js"
import { part, draw, line, poly, rect, oval, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "repeat" && r.seed && Array.isArray(r.a) && r.a.length === 20)
const HAT = [(p) => p.ink(line(62, 30, 118, 30) + poly([72, 30], [76, 10], [104, 10], [108, 30]), "a bold"), (p) => p.ink(poly([72, 34], [66, 14], [80, 22], [90, 8], [100, 22], [114, 14], [108, 34]), "a bold"), (p) => p.ink(oval(90, 12, 9), "a bold")]
const who = (x) => draw(180, 170, (p) => { p.wash(block(62, 92, 56, 66), "a"); p.ink(oval(90, 52, 27, 30), "bold"); p.ink(oval(81, 49, 1.6) + oval(99, 49, 1.6) + line(82, 66, 98, 66)); p.ink(poly([48, 160], [58, 96], [122, 96], [132, 160]), "bold"); HAT[x.hair](p) }, { s: 3 + x.age })

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { seed: 1 + Math.floor(Math.random() * 1e6), a: [] }
  const Q = twenty(now.seed)
  host.innerHTML = `<h2>接下来两年里，他会不会再被抓到？</h2><p class="lead">二十个编的人，都被抓到过。两年后怎么样，早就定好了，等你猜完再翻开。</p><div class="file9" id="f"></div><div class="row mid"><button type="button" class="ans" data-a="1">会</button><button type="button" class="ans" data-a="0">不会</button></div><p class="mark" id="n" aria-live="polite"></p>`
  const show = () => { const i = now.a.length, x = Q[i]; $("#f", host).innerHTML = `${who(x)}<ul><li><b>${x.age}</b> 岁</li><li>以前被抓过 <b>${x.prior}</b> 次</li><li>这一次：${DEED[x.deed]}</li></ul>`; $("#n", host).textContent = `第 ${i + 1} 个，一共 20 个` }
  $$("[data-a]", host).forEach((b) => (b.onclick = () => { if (now.a.length >= 20) return; now.a.push(+b.dataset.a); if (now.a.length < 20) return show(); addRun(S, save, { id: "repeat", at: new Date().toISOString(), seed: now.seed, a: now.a }); now = null; ctx.go(2) }))
  show()
}

// ---------- 2 你的结果 ----------
function sheet(w, Q, a) { // 三排，每个人一格
  const l = 58, s = (w - l - 6) / 20, q = s * 0.8, at = (i) => l + i * s, row = (y, name, f) => T(4, y + q * 0.5 + 6, name, "hand", "start") + Q.map((x, i) => f(x, i, at(i), y)).join("")
  const box = (x, y, c) => `<rect class="bar ${c}" x="${x.toFixed(1)}" y="${y}" width="${q.toFixed(1)}" height="${q.toFixed(1)}"/>`, ring = (x, y) => `<circle class="pt ring" cx="${(x + q / 2).toFixed(1)}" cy="${(y + q / 2).toFixed(1)}" r="${(q / 2 - 1).toFixed(1)}"/>`
  const say = (yes, x, X, y) => (yes === x.will ? box(X, y, "off") : yes ? box(X, y, "b") : ring(X, y)), h = Math.max(30, q + 16), k = 3 * h + 18
  return plot(w, k + 26, row(8, "真的", (x, i, X, y) => box(X, y, x.will ? "a" : "off")) + row(8 + h, "你", (x, i, X, y) => say(!!a[i], x, X, y)) + row(8 + 2 * h, "公式", (x, i, X, y) => say(x.bot, x, X, y)) + `<rect class="bar a" x="4" y="${k}" width="14" height="14"/>` + T(23, k + 13, "又被抓了", "", "start") + `<rect class="bar b" x="${w * 0.36}" y="${k}" width="14" height="14"/>` + T(w * 0.36 + 19, k + 13, "冤枉了", "", "start") + `<circle class="pt ring" cx="${w * 0.66 + 7}" cy="${k + 7}" r="6"/>` + T(w * 0.66 + 19, k + 13, "放过了", "", "start"), `你对了 ${tally(Q, a).ok} 个，公式对了 ${tally(Q, Q.map((x) => x.bot)).ok} 个`)
}
const REAL = (w) => rows(w, [{ name: "一个人猜", v: 0.62, c: "b" }, { name: "二十个人投票", v: 0.67, c: "b" }, { name: "电脑系统，要 137 条信息", v: 0.65, c: "a" }, { name: "只看两样的公式", v: 0.67, c: "a" }], { min: 0.4, max: 1, ticks: [0.5, 0.75, 1], axis: "猜对几成", label: "一个人 62%，二十个人投票 67%，电脑系统 65%，两样的公式 67%" })
function step2(host, ctx) {
  const g = runs().at(-1), Q = g && twenty(g.seed), m = g && tally(Q, g.a), f = g && tally(Q, Q.map((x) => x.bot))
  host.innerHTML = `<h2>${g ? `你对了 ${m.ok} 个，公式对了 ${f.ok} 个` : "一条只看两样的公式，和人差不多准"}</h2>${g ? `<div class="wide" id="me"></div><p class="lead">后两排里，灰的是猜对的。你冤枉了 ${m.hurt} 个，放过了 ${m.miss} 个。公式冤枉了 ${f.hurt} 个，放过了 ${f.miss} 个。</p><p class="lead">公式只看年纪和以前几次。这二十个人本来就是照这两样抽签编的，「这一次做了什么」一点用也没有。只有二十个，差两三个多半是碰巧。</p>` : ""}<h3>真的比过一次</h3><div class="wide" id="r"></div><p class="lead">${tag("data")} 美国佛罗里达州一个县，真的卷宗，猜两年里会不会再被抓。四种猜法，都在六成多。</p><p class="note">数的是「再被抓到」，不是「再做过」。有的地方巡逻多，那儿的人本来就更容易被抓到。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜二十个" : "先去猜二十个"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  if (g) chart($("#me", host), ctx, (w) => sheet(w, Q, g.a))
  chart($("#r", host), ctx, REAL)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((z) => (z.runs = z.runs.filter((x) => x.id !== "repeat"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
// 两群人，每群二十个。甲：十个会。乙：五个会。圈起来的是「说他会」
const G = [[40, 10, 6, 4], [284, 5, 3, 2]], spot = (x, i) => [x + (i % 5) * 34 + 10, 86 + Math.floor(i / 5) * 36]
const flag = (n, hit, hurt) => [...Array.from({ length: hit }, (_, i) => i), ...Array.from({ length: hurt }, (_, i) => n + i)]
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种公平：说会的人里，说中的一样多；本来不会的人里，被冤枉的一样多">
  ${part("base", (p) => { G.forEach(([x, n], g) => { p.text(x + 78, 46, g ? "乙镇" : "甲镇", "m"); for (let i = 0; i < 20; i++) { const [a, b] = spot(x, i); if (i < n) p.wash(disc(a, b, 11), "a"); p.ink(oval(a, b, 11), i < n ? "a bold" : "") } }) })}
  ${part("flag", (p) => G.forEach(([x, n, h, u]) => flag(n, h, u).forEach((i) => { const [a, b] = spot(x, i); p.ink(rect(a - 15, b - 16, 30, 31), "bold") })))}
  ${part("bad", (p) => G.forEach(([x, n, , u]) => flag(n, 0, u).forEach((i) => { const [a, b] = spot(x, i); p.wash(block(a - 14, b - 15, 28, 29), "b"); p.ink(rect(a - 15, b - 16, 30, 31), "b fat") })))}
  ${part("one", (p) => { p.text(118, 240, "10 个里中 6 个", "m a"); p.text(362, 240, "5 个里中 3 个", "m a") })}${part("two", (p) => { p.text(118, 240, "冤枉 4 个，共 10 个", "m b"); p.text(362, 240, "冤枉 2 个，共 15 个", "m b") })}<text class="m" id="k" x="240" y="278"></text></svg>`
function pose(t, q) {
  put(q, "base", 0, 0, fade(t, 0, 0.6)); put(q, "flag", 0, 0, fade(t, 3, 3.6)); put(q, "one", 0, 0, fade(t, 7, 7.6, 12.4)); put(q, "bad", 0, 0, fade(t, 14.6, 15.2)); put(q, "two", 0, 0, fade(t, 15.4, 16))
  q("#k").textContent = t < 3 ? "涂了色的，后来真的又被抓了" : t < 6.6 ? "框起来的，是「说他会」的人" : t < 12.8 ? "都是六成：很公平" : t > 17 ? "四成，和一成多：不公平" : t > 13.4 ? "再看没涂色的人" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>「公平」有两种，这回站在两边</h2><div id="film"></div>${fold("为什么不能两种都要", `<p>甲镇二十个人里十个会再被抓，乙镇五个。底数不一样。</p><p>说「会」的人里要一样准，甲镇就得框更多的人。框得多，没事的人被框进去的也多。</p><p>${tag("math")} 只要底数不一样，又猜不到全对，这两种公平就不能同时有。这是算出来的，换谁写的系统都一样。</p>`)}${fold("谁会要哪一种", `<p>用系统的人想知道：它说「会」的，靠得住吗？要的是第一种。</p><p>被它说到的人想知道：我什么也不会做，凭什么我更容易被冤枉？要的是第二种。</p><p>${tag("data")} 美国那个系统，写它的公司拿第一种说它公平，记者拿第二种说它不公平。两边的数都没算错。</p>`)}`
  player($("#film", host), ctx, { dur: 21, svg: film(), tick: pose, marks: [{ t: 0, cap: "两个编的镇，各二十个人。底数不一样。" }, { t: 6.6, cap: "第一种公平：说「会」的人里，说中的一样多。" }, { t: 13, cap: "第二种公平：本来没事的人里，被冤枉的一样多。" }] })
}

// ---------- 4 再深一层 ----------
const PPV = 0.6, MISS = 0.35
const hundred = (w, base, miss, x0, y0, W, name) => { // 一百个人，20 × 5
  const will = Math.round(base * 100), hit = Math.round(base * 100 * (1 - miss)), h = wrong(base, PPV, miss), hurt = Math.min(100 - will, Math.round(h * (100 - will))), s = W / 20, q = s * 0.74
  return T(x0, y0 - 8, `${name}：100 个里 ${will} 个会`, "hand", "start") + Array.from({ length: 100 }, (_, i) => { const x = x0 + (i % 20) * s, y = y0 + Math.floor(i / 20) * s, c = i < hit ? "a" : i < will ? "ring" : i < will + hurt ? "b" : "off"; return c === "ring" ? `<circle class="pt ring" cx="${(x + q / 2).toFixed(1)}" cy="${(y + q / 2).toFixed(1)}" r="${(q / 2 - 0.8).toFixed(1)}"/>` : `<rect class="bar ${c}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${q.toFixed(1)}" height="${q.toFixed(1)}"/>` }).join("")
}
function step4(host, ctx) {
  let b1 = 51, m1 = 35, b0 = 11
  const two = (base, miss) => (w) => { const W = Math.min(w - 16, 420), x = (w - W) / 2, hh = W / 4, y2 = 30 + hh + 42, A = wrong(base, PPV, miss), B = wrong(0.39, PPV, MISS), y3 = y2 + hh + 40; return plot(w, y3 + 40, hundred(w, base, miss, x, 30, W, "甲镇") + hundred(w, 0.39, MISS, x, y2, W, "乙镇") + T(w / 2, y3, `冤枉 ${pct(A, 0)} 和 ${pct(B, 0)}`, "hand xl b") + T(w / 2, y3 + 28, Math.abs(A - B) < 0.006 ? "拉平了" : "没事的人里，几成被说成「会」", "hand"), `甲镇底数 ${pct(base, 0)} 漏掉 ${pct(miss, 0)}：冤枉 ${pct(A, 0)}；乙镇冤枉 ${pct(B, 0)}`) }
  const real = (w) => { const g = [["说「会」的里头，说中", right(0.51, 0.448, 0.28), right(0.39, 0.235, 0.477)], ["没事的人，被冤枉", 0.448, 0.235], ["会再被抓的，漏掉", 0.28, 0.477]], l = 14, W = w - 100; return plot(w, 262, g.map(([n, a, b], i) => { const y = 20 + i * 86; return T(l, y, n, "hand", "start") + [[a, "a", "黑人"], [b, "s9", "白人"]].map(([v, c, who], k) => `<rect class="bar ${c}" x="${l}" y="${y + 10 + k * 24}" width="${(W * v).toFixed(1)}" height="18"/>` + T(l + W * v + 8, y + 25 + k * 24, `${who} ${pct(v, 0)}`, "hand" + (k ? "" : " a"), "start")).join("") }).join("") + "", "说中 63% 和 59%，冤枉 45% 和 24%，漏掉 28% 和 48%") }
  const lazy = (w) => { const v = Math.max(b0, 100 - b0) / 100, l = 14, W = w - 28; return plot(w, 204, T(w / 2, 24, `100 个里 ${b0} 个会再被抓`, "hand") + `<rect class="bar off" x="${l}" y="44" width="${W}" height="30"/><rect class="bar a" x="${l}" y="44" width="${(W * v).toFixed(1)}" height="30"/>` + T(w / 2, 124, `闭着眼睛也对 ${pct(v, 0)}`, "hand xl a") + T(w / 2, 160, b0 < 50 ? "每个人都说「不会」就行" : b0 > 50 ? "每个人都说「会」就行" : "底数一半，才要真本事", "hand") + T(w / 2, 192, "可是一个会再犯的也没找出来", b0 < 50 ? "soft" : "hide9"), `底数 ${b0}%：闭着眼睛对 ${pct(v, 0)}`) }
  const lin = (w) => rows(w, [{ name: "人，没人告诉他对错", v: 0.6, c: "b" }, { name: "人，每次都告诉他对错", v: 0.83, c: "b" }, { name: "电脑系统", v: 0.89, c: "a" }, { name: "闭着眼睛全说「不会」", v: 0.89, c: "soft" }], { min: 0.4, max: 1, ticks: [0.5, 0.75, 1], axis: "猜对几成", label: "没反馈 60%，有反馈 83%，系统 89%，全说不会 89%" })
  const use = (w) => plot(w, 214, [["说「会」的 100 个人里", "真的会 41 个", "b", 0.41], ["说「不会」的 100 个人里", "真的不会 91 个", "a", 0.91]].map(([n, s, c, v], i) => { const y = 22 + i * 100; return T(14, y, n, "hand", "start") + `<rect class="bar off" x="14" y="${y + 12}" width="${w - 28}" height="22"/><rect class="bar ${c}" x="14" y="${y + 12}" width="${((w - 28) * v).toFixed(1)}" height="22"/>` + T(14, y + 64, s, "hand xl " + c, "start") }).join(""), "说会的 41% 真的会，说不会的 91% 真的不会")
  const figs = [(w) => two(b1 / 100, MISS)(w), (w) => two(0.51, m1 / 100)(w), real, lazy, lin, use]
  const steps = [
    { f: "底数一差，冤枉就差", s: `${tag("math")} 冤枉几成 = ${frac("底数", "1 − 底数")} × ${frac("1 − 说中", "说中")} × (1 − 漏掉)。两个镇说中都是 60%，漏掉都是 35%，照第一种公平，没毛病。可是底数 51% 和 39%，冤枉就是 45% 和 28%。拖一拖，只有底数一样，冤枉才一样。`, side: slide("b", "甲镇的底数", 15, 60, 1, 51, "51%") },
    { f: "硬要拉平，得拿什么换？", s: `${tag("math")} 说中还是 60%，把甲镇的冤枉也压到 28%，只能少框人。一路拖过去：甲镇得漏掉六成，乙镇只漏三成五。拉平一样，歪掉另一样。`, side: slide("m", "甲镇漏掉几成", 20, 80, 1, 35, "35%") },
    { f: "真的那个系统", s: `${tag("data")} 佛罗里达州那个县，7214 个人。说中差不多，冤枉差了快一倍，漏掉反过来。系统里没有填种族这一项。${tag("math")} 说中那两个数是我用底数和另外两个数推的。底数是「再被抓」，巡逻、报警本来就不一样多，所以它也不是干净的底数。` },
    { f: "「准到 89%」，先看底数", s: `${tag("math")} 一百个人里只有 11 个会，那我每个都说「不会」，就对了 89 个。听见一个准头，先问：闭着眼睛能对多少？`, side: slide("z", "一百个里几个会", 5, 95, 1, 11, "11 个") },
    { f: "2020 年重做：人什么时候输？", s: `${tag("data")} 底数一半一半时，人和系统差不多，又做出来了。换成一百个里只有 11 个，没人告诉对错的时候，人只对六成，因为老觉得会的人很多。系统 89%。${tag("math")} 不过闭着眼睛也是 89%。` },
    { f: "现在还不清楚的", s: `${tag("data")} 73 组人、两万四千多人合起来：说「会动手」的，只有约四成真的动手；说「不会」的，九成没有。拿来放心可以，拿来关人不够。${tag("open")} 该要哪一种公平，不是算得出来的，得大家商量。` },
  ]
  host.innerHTML = `<h2>两样都拉平？试试看</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), per = (v) => v + "%"
  drag(host, "b", (v) => { b1 = v; redraw() }, per); drag(host, "m", (v) => { m1 = v; redraw() }, per); drag(host, "z", (v) => { b0 = v; redraw() }, (v) => v + " 个")
  exercise($("#ex", host), { q: "底数 20%，说「会」的里头说中一半，漏掉 40%。没事的人里，百分之几被冤枉？", unit: "%", ok: (v) => Math.abs(v - 15) < 0.3, right: "0.2 ÷ 0.8 = 0.25，再乘 0.5 ÷ 0.5 = 1，再乘 0.6，得 15%。", wrong: "三样相乘：0.2 ÷ 0.8，0.5 ÷ 0.5，还有 1 减 0.4。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>猜得出一点，不够拿来关人</h2><div class="verdict">${stamp("ok")}<div><p><b>「两样信息，就能和复杂的系统一样准」</b></p><p>${tag("data")} 2018 年做出来，2020 年又做了一次。都只有六成多。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「这个系统是公平的」</b></p><p>${tag("math")} 该改成：它在哪一种意思上公平。底数不一样，两种不能都有。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「它能找出危险的人」</b></p><p>${tag("data")} 说「没事」多半靠得住，说「有事」一半以上是错的。</p></div></div>${src(["Dressel 和 Farid 2018，佛罗里达州一个县，1000 份卷宗，每份二十个人猜。读了原文。", "Lin 等 2020，把上面那个重做一遍，再换三批卷宗。读了原文。", "Chouldechova 2017，两种公平不能都要的证明。读了大部分。", "Fazel 等 2012，73 组人，24847 人，13 个国家。读了原文。41% 和 91% 是估「会不会动手」的那一类工具。", "二十个人是程序编的。怎么抽的：年纪越小、以前次数越多，抽到「会」的机会越大，我调到公式平均对将近七成。"])}<p class="note">这一题说的是一群人里的比例。换成身边哪一个人，它什么也说明不了。</p>`
}

export default {
  id: "repeat",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听到「很公平」，问一句：哪一种？", art: (p) => { p.wash(disc(120, 104, 54), "a"); p.ink(oval(120, 104, 55), "a bold"); p.text(120, 98, "说中的", "m a"); p.text(120, 124, "一样多", "m a"); p.wash(disc(360, 104, 54), "b"); p.ink(oval(360, 104, 55), "b bold"); p.text(360, 98, "冤枉的", "m b"); p.text(360, 124, "一样多", "m b"); p.text(240, 114, "？", "g4"); p.ink(line(60, 196, 420, 196), "soft") }, text: "学校用一个程序挑「可能跟不上」的同学来补课。它说自己很公平。问一句：是挑中的人里真跟不上的一样多，还是本来没事、却被挑中的一样多？", note: "补课挑错了，不过多上几节课。关人挑错了，就不一样。用在哪儿，决定了哪种错更要紧。", ask: "两个镇的底数不一样。系统说「会」的时候，两边都说中六成。为什么没事的人，在底数高的那个镇更容易被冤枉？", ans: "底数高的镇，说「会」的人多，里头四成是说错的，错的人数也就多；而没事的人本来就少。多的人数除以少的人数，冤枉的比例就高。" },
}
