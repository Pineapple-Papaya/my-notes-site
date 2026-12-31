// 已经花掉的钱
import { tree, peek } from "./later.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc, draw } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "sunk"), M = (v) => (v < 0 ? "−" : "+") + Math.abs(Math.round(v))
const Q = { paid: "票是你花 80 点买的，演到一半很难看", free: "票是朋友送的，演到一半很难看" }
const MID = [["隔几题再回来。晚饭想吃什么？", [["汤面", "热乎，十分钟"], ["拌饭", "顶饱，二十分钟"]]], ["回家走哪条路？", [["大路", "亮，远一点"], ["小路", "近，有台阶"]]]]
const stage = (c) => draw(420, 130, (p) => { p.ink(line(20, 86, 400, 86), "bold"); p.wash("M40 12H110L96 84H40Z", c); p.wash("M380 12H310L324 84H380Z", c); p.ink(curve([110, 12], [104, 50], [96, 84]) + curve([310, 12], [316, 50], [324, 84]) + line(40, 12, 380, 12), c + " bold"); man(p, 190, 84, 54, "bold"); p.ink(curve([230, 40], [250, 30], [262, 48]), "soft");[70, 130, 190, 250, 310, 370].forEach((x, i) => p.ink(oval(x, 112, 13), i === 3 ? c + " fat" : "soft")) }, { s: c === "a" ? 5 : 8 })

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { first: Math.random() < 0.5 ? "paid" : "free", a: [] }
  const k = now.a.length, other = now.first === "paid" ? "free" : "paid", key = k === 0 ? now.first : k === 3 ? other : null
  const [q, opts] = key ? [Q[key], [["看完", "还有一个小时"], ["现在走", "回家做别的"]]] : MID[k - 1]
  host.innerHTML = `<h2 tabindex="-1">${q}</h2>${key ? `<div class="wide farm">${stage(key === "paid" ? "b" : "a")}</div>` : ""}<div class="lots plans">${opts.map(([b, s], i) => `<button type="button" data-i="${i}"><b>${b}</b><span>${s}</span></button>`).join("")}</div><p class="mark">第 ${k + 1} 道，一共 4 道</p><p class="note">票和点数都是假的。没有对错，照平常的样子选。</p>`
  $$("[data-i]", host).forEach((b) => (b.onclick = () => {
    now.a.push(+b.dataset.i)
    if (now.a.length < 4) { step1(host, ctx); return $("h2", host).focus({ preventScroll: true }) }
    const r = { [now.first]: now.a[0], [other]: now.a[3] }
    addRun(S, save, { id: "sunk", at: new Date().toISOString(), first: now.first, a: [r.paid, r.free] }); now = null; ctx.go(2)
  }))
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)?.a, nm = ["看完", "走人"], usual = g && g[0] === 0 && g[1] === 1, turn = g && g[0] !== g[1]
  host.innerHTML = `<h2>${!g ? "戏是一样难看，票钱却会把人留下" : usual ? "自己花了钱，你就看完；送的，你就走" : turn ? "送的你反而看完，自己买的你走了" : `两次你都${nm[g[0]]}`}</h2>${g ? `<div class="trio facts pairs"><div><b class="b">${nm[g[0]]}</b><p>票是花 80 点买的</p></div><div><b class="a">${nm[g[1]]}</b><p>票是送的</p></div></div>` : ""}<p class="lead">剩下的一个小时，两次一模一样。80 点走不走都拿不回来。${usual ? "你被花掉的那 80 点拉住了，很多人都这样。" : turn ? "也许送票的人情更重，这也是一笔账。" : g ? "你没有被票钱拉走，也有很多人是这样。" : ""}</p><div class="wide" id="c"></div><p class="lead">${tag("data")} 1985 年，一家剧院真的试过。买季票的人随机分成三群，有的付原价 15 美元，有的打了折。前半季的五场，付原价的人去得多；后半季三群人差不多了。每群只有十七到十九个人，所以要看后来的重做。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再选一次" : "先去选一选"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => rows(w, [{ name: "付原价，前半季", v: 4.11, c: "b" }, { name: "便宜 2 美元，前半季", v: 3.32, c: "a" }, { name: "便宜 7 美元，前半季", v: 3.29, c: "a" }], { min: 0, max: 5, ticks: [0, 1, 2, 3, 4, 5], show: (v) => +v.toFixed(2), axis: "五场里平均去了几场", label: "4.11、3.32、3.29" }))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "sunk"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const ticket = (p, x, y, c) => { p.wash(block(x, y, 110, 54), c); p.ink(rect(x, y, 110, 54), c + " bold"); p.ink(line(x + 78, y, x + 78, y + 54), c + " dash") }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：走了就等于承认白花。第二种：贵的多半有点好，再等等看。最后送一张写着 80 点的票">
  ${part("mn", (p) => { man(p, 100, 246, 116, "a bold"); p.ink(line(30, 248, 450, 248), "soft") })}
  ${part("tk", (p) => ticket(p, 290, 130, "b"))}<text class="m b" id="t1" x="328" y="164">80 点</text>
  ${part("tr", (p) => p.ink(line(296, 126, 396, 190) + line(396, 126, 296, 190), "bold"))}<text class="m" id="a1" x="250" y="66">走了，就等于白花了</text><text class="m" id="a2" x="300" y="226">这句话不好受，就坐着不走</text>
  ${part("st", (p) => p.ink(curve([352, 112], [372, 90], [394, 104]) + curve([392, 116], [406, 98], [424, 110]), "a bold"))}<text class="m a" id="b1" x="250" y="66">这么贵，后面也许会好看</text><text class="m" id="b2" x="300" y="226">花掉的钱，被当成一条消息</text>
  ${part("gf", (p) => { p.ink(line(384, 126, 384, 188), "a bold"); p.ink(curve([384, 126], [366, 104], [356, 124], [384, 126]) + curve([384, 126], [402, 104], [412, 124], [384, 126]), "a bold") })}<text class="m" id="c1" x="250" y="66">送你一张，票面写着 80 点</text><text class="m" id="c2" x="300" y="226">还是坐着不走，就是第二种</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = fade(t, 2, 2.6, 9.4), B = fade(t, 10.6, 11.2, 18), C = fade(t, 19, 19.6)
  put(q, "mn", 0, 0, 1); put(q, "tk", 0, 0, 1); op("t1", 1); put(q, "tr", 0, 0, A); op("a1", A); op("a2", A * fade(t, 5)); put(q, "st", 0, 0, B); op("b1", B); op("b2", B * fade(t, 13.4)); put(q, "gf", 0, 0, C); op("c1", C); op("c2", C * fade(t, 22))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是舍不得承认白花了，还是觉得贵的会变好？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>票是送的，可是票面写着 80 点。要是舍不得白花，送的就没什么舍不得，人该走。要是把价钱当成「应该不错」的消息，送的也一样会留下。</p><p>第二种不算错：还没看完，价钱确实是一点消息。只是演到一半，你自己看见的比价钱更准。</p><p>${tag("open")} 这个分法是我推出来的，没有找到专门这么做的大实验。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "票花了 80 点，戏很难看。" }, { t: 2, cap: "第一种解释：走了就得承认白花，心里不好受。" }, { t: 10.2, cap: "第二种解释：这么贵，也许后面会好看。" }, { t: 18.6, cap: "想分开它们，就送一张票面写着 80 点的票。" }, { t: 22.6, cap: "自己没花钱还留下，那是把价钱当消息。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let spent = 80, back = 50, p = 0.4, fee = 10
  const branch = (w, sp, mo, bk) => { const v = tree(sp, mo, bk), l = 14, r = w - 14, X = (x) => l + ((x + 260) / 320) * (r - l), row = (y, name, parts, end) => { let at = 0; return T(l, y - 12, `${name}，总账 ${M(end)}`, "hand", "start") + parts.map(([d, cl], i) => { const a = X(at), b = X(at + d); at += d; return `<rect class="bar ${cl}" x="${Math.min(a, b).toFixed(1)}" y="${y + i * 15}" width="${Math.max(1.5, Math.abs(b - a)).toFixed(1)}" height="13"/>` }).join("") }; return plot(w, 252, L(X(0), 32, X(0), 176, "soft dash") + row(38, "继续", [[-sp, "off"], [-mo, "b"], [bk, "a"]], v.go) + row(130, "停下", [[-sp, "off"]], v.stop) + T(l, 206, "灰：已经花掉　橙：还要花　绿：能拿回", "soft", "start") + T(w / 2, 242, v.gap > 0 ? `继续好 ${Math.round(v.gap)}` : v.gap < 0 ? `停下好 ${Math.round(-v.gap)}` : "一样", "hand b xl"), `花掉 ${sp}：继续 ${M(v.go)}，停下 ${M(v.stop)}，继续比停下 ${M(v.gap)}`) }
  const look = (w) => { const q = peek(fee, p, 50, 60); return rows(w, [{ name: "现在就一口气做完", v: q.all, c: "b", say: M(q.all) }, { name: "先花一点看一眼，不行就停", v: q.look, c: "a", say: M(q.look) }, { name: "现在就停", v: 0, c: "a", say: "0" }], { min: -60, max: 60, ticks: [-60, -30, 0, 30, 60], show: (v) => (v < 0 ? "−" : "") + Math.abs(v), axis: "往前看，平均多几点", label: `一口气 ${M(q.all)}，先看一眼 ${M(q.look)}，停 0` }) }
  const data = (w) => rows(w, [{ name: "花掉的是钱，继续做差的那个", v: 0.31, lo: 0.109, hi: 0.31, c: "b", say: "11% 到 31%" }, { name: "花掉的是时间，继续做差的那个", v: 0.345, lo: 0.071, hi: 0.345, c: "a", say: "7% 到 35%" }, { name: "2001 年，花掉的是时间", v: 0.204, lo: 0.19, hi: 0.204, c: "a", say: "19% 到 20%" }], { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], axis: "没花过和花过，选它的人", label: "钱 11% 到 31%；时间 7% 到 35%；2001 年时间 19% 到 20%" })
  const figs = [(w) => branch(w, spent, 20, 50), (w) => branch(w, 80, 20, back), look, data, data]
  const steps = [
    { f: "继续 − 停下，花掉的那块自己约掉", s: `${tag("math")} 已经花了 80，再花 20 能拿回 50。继续的总账是 −50，停下是 −80。两边都有那个 −80，一减就没了，只剩前面的 50 − 20 = 30。拖一拖：花掉多少，差别都是 30。`, side: slide("sp", "已经花掉几点", 0, 200, 10, 80, "80 点") },
    { f: "只看前面：能拿回的 > 还要花的，才继续", s: `${tag("math")} 总账还是亏，照样可以该继续：−50 比 −80 好。反过来，拿回的少于 20，就该停，哪怕已经花了很多。拖一拖，看它在哪里翻过来。`, side: slide("bk", "继续能拿回几点", 0, 100, 5, 50, "50 点") },
    { f: "多走一步能看清楚，也值钱", s: `${tag("math")} 前面四成机会赚 50，六成机会亏 60，一口气做完平均是 −16，该停。可要是先花 10 点就能看清是哪一种，不行再停，平均就是 +10。所以「再试一下」不一定是舍不得，要看这一下能不能学到东西。`, side: slide("p", "前面是好的机会", 0.05, 0.95, 0.05, 0.4, "40%") + slide("f", "看一眼花几点", 0, 40, 1, 10, "10 点") },
    { f: "花掉的是时间，也会舍不得", s: `${tag("data")} 2023 年 821 人的重做：钱花过以后，继续做差的那个的人从 11% 到 31%；花过时间以后，从 7% 到 35%。2001 年那篇说时间拉不住人，这回没有看到。` },
    { f: "现在还不清楚的", s: `${tag("open")} 钱和时间哪个更拉人，同一次重做里两道题说得不一样：换成挑两张票，钱拉得比时间多。年纪大的人好像更放得下，这来自一篇汇总，是相关，不是实验。` },
  ]
  host.innerHTML = `<h2>画一棵树，花掉的那块自己会消失</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), dd = (v) => `${v} 点`
  drag(host, "sp", (v) => { spent = v; redraw() }, dd); drag(host, "bk", (v) => { back = v; redraw() }, dd); drag(host, "p", (v) => { p = v; redraw() }, (v) => `${Math.round(v * 100)}%`); drag(host, "f", (v) => { fee = v; redraw() }, dd)
  exercise($("#ex", host), { q: "已经花了 120 点。再花 20 点，六成机会拿回 50。继续平均比停下好几点？", unit: "点", ok: (v) => Math.abs(v - 10) < 0.05, right: "0.6 × 50 − 20 = 10。120 用不上。", wrong: "120 走不走都没了，只算前面的。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>站得住，作用不算大</h2><div class="verdict">${stamp("ok")}<div><p><b>「花掉的钱会把人拉住」</b></p><p>${tag("data")} 6330 人的重做里看得到，差 0.27 个标准差。45 项研究放在一起，约 0.50。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「舍不得，就是算错了」</b></p><p>${tag("math")} 要是继续能学到东西，或者前面真有赚头，继续就是对的。只有「因为已经花了」这一条理由时，才该停下来想想。</p></div></div>${src(["Arkes 和 Blumer 1985，剧院那个实验，每群十七到十九人。", "Klein 等 2014，6330 人。", "Roth 等 2015，45 项研究，读了大部分。", "Petrov 等 2023，821 人，重做 Soman 2001，读了大部分。", "票、点数和那棵树是编的，差别是我算的。"])}`
}

export default {
  id: "sunk",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "问自己：今天刚走到这儿，还会开始吗", art: (p) => { p.ink(line(30, 206, 450, 206), "bold"); p.ink(curve([40, 190], [100, 176], [150, 194], [196, 184]), "soft bold dash"); man(p, 226, 204, 116, "a bold"); p.ink(line(250, 180, 316, 180) + line(316, 180, 390, 122) + line(316, 180, 400, 190), "b bold"); p.ink(oval(404, 108, 20) + oval(422, 192, 20), "b bold"); p.text(110, 160, "走过的", "m soft"); p.text(404, 114, "去", "m b"); p.text(422, 198, "停", "m b"); p.ink(line(200, 60, 200, 200), "soft dash") }, text: "把前面走过的盖住，只看脚下往后的路：还要花多少，能换回什么，有没有东西可学。会开始，就继续；不会，就放下。", note: "放下以前也可以留一句：这次学到了什么。这句是我加的。", ask: "已经花了 80，再花 20 能拿回 50，总账还是亏的，为什么该继续？", ans: "80 在两根枝上都要扣，一减就没了。往前看是 50 − 20 = 30，比停下好 30。停下的总账是 −80，继续是 −50。" },
}
