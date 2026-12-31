// 看房间，猜主人
import { CUES, ROOM, lens, crew, single } from "./judge.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "nest")
const DIM = [["o", "好奇", "爱实在的", "爱新鲜的"], ["c", "条理", "随手一放", "马上收好"], ["e", "外向", "爱独处", "爱热闹"], ["a", "体谅", "先顾自己", "常顾别人"], ["n", "平稳", "起起落落", "稳稳当当"]]
const shell = (p) => { p.ink(rect(4, 4, 312, 192), "bold"); p.ink(line(4, 158, 316, 158)) }
const books = (p, x, y, hs, c) => hs.forEach((h, i) => { const k = c[i % c.length]; if (k) p.wash(block(x + i * 11, y - h, 9, h), k); p.ink(rect(x + i * 11, y - h, 9, h), k) })
export const ROOMS = [
  { name: "第一间", art: (p) => { shell(p); p.ink(line(16, 58, 176, 58) + line(16, 104, 176, 104), "bold"); books(p, 20, 58, [34, 26, 38, 22, 32, 40, 28, 36], ["a", "b", "", "s"]); books(p, 20, 104, [30, 38, 24, 34, 28, 36], ["b", "", "a"]); p.ink(line(100, 104, 118, 74) + line(108, 104, 126, 76)); p.wash(disc(148, 90, 13), "b"); p.ink(oval(148, 90, 14) + line(148, 104, 148, 104) + curve([138, 82], [148, 92], [160, 84]), "b"); p.ink(rect(206, 18, 90, 62), "a bold"); p.wash("M208 78L232 44L252 64L272 34L294 78Z", "a"); p.ink(poly([208, 78], [232, 44], [252, 64], [272, 34], [294, 78]) + oval(228, 32, 6), "a"); p.ink(curve([228, 154], [214, 134], [228, 120], [240, 112], [234, 100], [246, 98], [252, 112], [264, 122], [270, 142], [250, 156], [228, 154]) + oval(246, 134, 7) + line(244, 98, 262, 88), "b bold"); p.ink(rect(24, 122, 118, 34)); [[30, 150, 40], [64, 150, 34], [100, 150, 30]].forEach(([x, y, w], i) => p.ink(line(x, y - i * 6, x + w, y - 4 - i * 5) + line(x + 4, y - 10, x + w, y - 14), "soft")) }, say: "书和杂志什么都有，墙上挂着画，角落有把琴" },
  { name: "第二间", art: (p) => { shell(p); p.ink(rect(20, 96, 120, 8) + line(28, 104, 28, 156) + line(132, 104, 132, 156), "bold"); p.wash(block(32, 82, 34, 12), "a"); p.ink(rect(32, 88, 34, 6) + rect(32, 82, 34, 6) + rect(32, 76, 34, 6), "a"); p.ink(rect(84, 66, 40, 28) + line(104, 94, 104, 96)); p.ink(rect(32, 20, 84, 38) + line(32, 30, 116, 30)); [0, 1, 2, 3, 4].forEach((i) => p.ink(rect(38 + i * 15, 36, 9, 7) + rect(38 + i * 15, 47, 9, 7), "soft")); p.wash(block(172, 118, 124, 28), "s"); p.ink(rect(170, 116, 128, 32) + line(170, 148, 170, 158) + line(298, 148, 298, 158) + line(170, 96, 170, 118) + rect(176, 104, 34, 14), "bold"); p.ink(line(176, 130, 292, 130), "soft"); [0, 1, 2].forEach((i) => p.ink(rect(186 + i * 36, 28, 26, 34) + line(199 + i * 36, 40, 199 + i * 36, 46), "a")) }, say: "书桌干净，杂志码得齐齐的，日历上记着事" },
  { name: "第三间", art: (p) => { shell(p); p.wash(block(118, 18, 84, 74), "b"); p.ink(rect(118, 18, 84, 74) + line(160, 18, 160, 92) + line(118, 55, 202, 55)); p.wash("M96 12H122V104H92Q104 60 96 12Z", "a"); p.wash("M224 12H198V104H228Q216 60 224 12Z", "a"); p.ink(line(86, 12, 234, 12) + curve([96, 12], [102, 60], [92, 104]) + curve([224, 12], [218, 60], [228, 104]) + line(122, 12, 122, 104) + line(198, 12, 198, 104), "a bold"); p.wash(block(30, 118, 150, 34), "b"); p.ink(curve([28, 118], [40, 106], [168, 106], [182, 118]) + rect(26, 118, 156, 32) + line(104, 118, 104, 150), "b bold"); p.wash(disc(58, 114, 13), "a"); p.ink(oval(58, 114, 13) + oval(150, 114, 12), "a bold"); p.ink(curve([252, 156], [246, 126], [258, 104]) + curve([254, 130], [236, 118], [232, 104]) + curve([254, 124], [272, 112], [280, 98]) + rect(240, 140, 28, 16), "a"); p.ink(curve([192, 154], [200, 142], [212, 146], [224, 154]) + curve([200, 154], [208, 148], [218, 155]), "soft bold"); p.ink(line(14, 26, 78, 40) + oval(26, 34, 5) + oval(46, 38, 5) + oval(66, 42, 5), "b") }, say: "窗帘和靠垫颜色明快，沙发软，地上丢着件衣服" },
]
const room = (i, s = 0) => draw(320, 200, ROOMS[i].art, { cls: s ? "" : "go", s: i * 11 + 5, label: ROOMS[i].say })
let now = null

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= { i: 0, got: [{}, {}, {}] }
  const show = (focus) => {
    const g = now.got[now.i]
    host.innerHTML = `<h2 tabindex="-1">${["主人不在，只看房间", "第二间，换一位主人", "最后一间"][now.i]}，猜猜是个什么样的人</h2><div class="wide den">${room(now.i)}</div><p class="note">${ROOMS[now.i].say}。</p><div class="lean">${DIM.map(([k, name, lo, hi]) => `<div role="group" aria-label="${name}"><b>${name}</b>${[lo, "看不出", hi].map((s, v) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${g[k] === v}">${s}</button>`).join("")}</div>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" ${DIM.every(([k]) => k in g) ? "" : "disabled"}>${now.i < 2 ? "下一间" : "猜好了"}</button></div>`
    $$(".lean button", host).forEach((b) => (b.onclick = () => { g[b.dataset.k] = +b.dataset.v; $$(`[data-k="${b.dataset.k}"]`, host).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#ok", host).disabled = !DIM.every(([k]) => k in g) }))
    $("#ok", host).onclick = () => { if (++now.i < 3) return show(true); addRun(S, save, { id: "nest", at: new Date().toISOString(), g: now.got.map((o) => DIM.map(([k]) => o[k])) }); now = null; ctx.go(2) }
    if (focus) { $("h2", host).focus({ preventScroll: true }); scrollTo(0, 0) }
  }
  show()
}

// ---------- 2 你的结果 ----------
const HOOK = [[0, 0, "好奇", "书和杂志种类多", 0.5, 0.44, "这条线索真的管用。"], [1, 1, "条理", "整整齐齐", 0.75, 0.27, "有用，可是没有大家以为的那么有用。"], [2, 3, "体谅", "明快、让人想待着", 0.66, 0, "在那 83 间里，它和主人体不体谅没有关系。"]]
function step2(host, ctx) {
  const g = runs().at(-1), hit = g ? HOOK.filter(([r, d]) => g.g[r][d] === 2).length : 0
  host.innerHTML = `<h2>${g ? (hit ? `三条最抢眼的线索，你用了 ${hit} 条` : "三条最抢眼的线索，你都没上钩") : "三条最抢眼的线索，只有一条很管用"}</h2><p class="lead">三间房和主人都是我编的，没有对错。每间藏了一条线索，看你会不会拿它猜人。</p><div class="near hooks">${HOOK.map(([r, d, name, cue, use, real, say]) => `<div>${room(r, 1)}<b>${cue}</b>${g ? `<span class="${g.g[r][d] === 2 ? "b" : "soft"}">${g.g[r][d] === 2 ? `你猜主人很${name === "条理" ? "有条理" : name}` : "你没用它猜" + name}</span>` : ""}<ul class="duobar"><li><i>大家用了</i><u style="--v:${use * 100}%"></u><em>${use.toFixed(2)}</em></li><li class="a"><i>真的有关</i><u style="--v:${real * 100}%"></u><em>${real.toFixed(2)}</em></li></ul><p>${say}</p></div>`).join("")}</div><p class="lead">${tag("data")} 2002 年，七个人走进 83 间学生的卧室，只看房间猜主人。橙色是大家猜的时候有多靠这条线索，青色是它和主人真的有多大关系。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一遍" : "先去猜一猜"}</button></div>`
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const ICON = [(p) => books(p, -26, 16, [26, 20, 30, 24, 28], ["a", "b", ""]), (p) => { p.wash(block(-20, -12, 40, 24), "a"); p.ink(rect(-20, 4, 40, 8) + rect(-20, -4, 40, 8) + rect(-20, -12, 40, 8), "a") }, (p) => { p.wash(disc(0, 0, 13), "b"); p.ink(oval(0, 0, 14), "b bold"); [0, 1, 2, 3, 4, 5].forEach((i) => { const a = (i * Math.PI) / 3; p.ink(line(18 * Math.cos(a), 18 * Math.sin(a), 24 * Math.cos(a), 24 * Math.sin(a)), "b") }) }]
const NAME = ["书的种类多", "杂志摆得齐", "明快好待"]
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="左边是主人，右边是看的人，中间三样东西，线连着谁和谁">
  ${part("own", (p) => man(p, 52, 214, 96, "a bold"))}${part("eye", (p) => man(p, 428, 214, 96, "b bold"))}<text class="m" x="52" y="246">主人</text><text class="m" x="428" y="246">看的人</text>
  ${ICON.map((g, i) => part("c" + i, g) + `<text class="m sm2" id="t${i}" x="240" y="${98 + i * 82}">${NAME[i]}</text>`).join("")}
  ${[0, 1, 2].map((i) => part("l" + i, (p) => p.ink(line(82, 160, 196, 62 + i * 82), "a fat")) + part("r" + i, (p) => p.ink(line(284, 62 + i * 82, 398, 160), "b fat"))).join("")}
  <text class="m a" id="q1" x="240" y="28">房间写着主人</text><text class="m b" id="q2" x="240" y="28">照着印象套</text><text class="m" id="q3" x="240" y="28">两边的线都要对上</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 4, 4.6, 10), B = fade(t, 10.8, 11.4, 17), C = fade(t, 17.8, 18.4)
  put(q, "own", 0, 0); put(q, "eye", 0, 0)
  const good = t > 22.6 && t < 26.6 ? [1, 0.12, 0.12] : t >= 26.6 ? [0.12, 0.3, 1] : [1, 1, 1]
  for (let i = 0; i < 3; i++) {
    put(q, "c" + i, 240, 60 + i * 82, C ? 1 - C * (1 - Math.max(0.25, good[i])) : 1); q("#t" + i).setAttribute("opacity", (C ? 1 - C * (1 - Math.max(0.25, good[i])) : 1).toFixed(3))
    const real = [1, 0.85, 0][i], use = [1, 0.25, 1][i]
    put(q, "l" + i, 0, 0, Math.max(A * fade(t, 4.6 + i * 0.7), C * real * good[i])); put(q, "r" + i, 0, 0, Math.max(A * fade(t, 6.8 + i * 0.5), B * fade(t, 11.4 + i * 0.7), C * use * good[i]))
  }
  ;[["q1", A], ["q2", B], ["q3", C]].forEach(([id, v]) => q("#" + id).setAttribute("opacity", v.toFixed(3)))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是房间写着主人，还是我们照着印象套？</h2><div id="film"></div>${fold("为什么好奇最容易看出来", `<p>好奇的人会买各种书、听各种歌、把奇怪的小东西带回家。这些会留在房间里，一留好几年。</p><p>体谅别人，多半发生在和人相处的那几分钟，房间里留不下多少痕迹。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "没见过主人，只看房间，大家也能猜得有模有样。凭什么？" }, { t: 3.8, cap: "第一种解释：房间写着主人。人把东西留在屋里，看的人读出来。" }, { t: 10.6, cap: "第二种解释：看的人心里有一套印象，见到明快就说主人心肠好。" }, { t: 17.6, cap: "怎么分？量两边的线：线索和主人连不连，线索和看的人连不连。" }, { t: 22.4, cap: "书的种类多：两边都连着，所以好奇看得准，相关 0.65。" }, { t: 26.4, cap: "明快好待：只有右边连着。大家看法一致，可是没猜中，体谅只有 0.20。" }] })
}

// ---------- 4 再深一层 ----------
const PICKS = CUES.a.map(([n, , v]) => [n, v])
function step4(host, ctx) {
  let on = new Set([0, 1]), k = 7
  const twin = (list) => (w) => { const gap = 62, H = list.length * gap + 34, c = w / 2, m = w / 2 - 14; return plot(w, H, T(c - 8, 18, "真的有关", "hand a", "end") + T(c + 8, 18, "大家用了", "hand b", "start") + list.map(([n, u, v], i) => { const y = 34 + i * gap; return T(c, y + 16, n, "soft") + `<rect class="bar a" x="${(c - 2 - (v / 0.8) * m).toFixed(1)}" y="${y + 24}" width="${((v / 0.8) * m).toFixed(1)}" height="16"/>` + (u == null ? T(c + 8, y + 37, "很少用", "soft", "start") : `<rect class="bar b" x="${c + 2}" y="${y + 24}" width="${((u / 0.8) * m).toFixed(1)}" height="16"/>` + T(c + 6 + (u / 0.8) * m > w - 40 ? c + (u / 0.8) * m - 6 : c + 8 + (u / 0.8) * m, y + 37, u.toFixed(2), c + 6 + (u / 0.8) * m > w - 40 ? "paper" : "soft", c + 6 + (u / 0.8) * m > w - 40 ? "end" : "start")) + T(c - 8 - (v / 0.8) * m, y + 37, v.toFixed(2), "soft", "end") + L(c, y + 21, c, y + 43, "soft") }).join(""), list.map(([n, u, v]) => `${n}：真的有关 ${v}，大家用了 ${u ?? "很少"}`).join("；")) }
  const mixIt = (w) => { const v = [...on].map((i) => PICKS[i][1]), r = lens(v), best = lens([0.38, 0.26]), H = 200, l = 14, rr = w - 14, x = (a) => l + (a / 0.5) * (rr - l), y = 90; return plot(w, H, L(l, y, rr, y, "bold") + [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((a) => L(x(a), y - 5, x(a), y + 5) + T(x(a), y + 26, a.toFixed(1), "soft", a === 0 ? "start" : a === 0.5 ? "end" : "middle")).join("") + D(x(r), y, 9, "b") + T(Math.max(36, x(r)), y - 22, r.toFixed(2), "hand b xl") + L(x(best), y - 14, x(best), y + 14, "a bold") + T(w / 2, 160, on.size ? "看体谅能看准几分" : "一条都不用，就是蒙", "hand"), `用了 ${on.size} 条线索，看准 ${r.toFixed(2)}`) }
  const agree = (w) => { const H = Math.min(300, w), s = H - 50, l = (w - s) / 2 + 16, b = H - 34, x = (v) => l + (v / 0.7) * s, y = (v) => b - (v / 0.7) * (s - 6); return plot(w, H, L(l, b - s + 6, l, b) + L(l, b, l + s, b) + L(x(0), y(0), x(0.7), y(0.7), "soft dash") + ROOM.map(([n, acc, con]) => D(x(con), y(acc), 7, acc > con ? "a" : "b") + T(x(con) + (con > 0.5 ? -12 : n === "体谅" ? 0 : 12), y(acc) + (n === "体谅" ? 26 : 5), n, "hand", con > 0.5 ? "end" : n === "体谅" ? "middle" : "start")).join("") + T(l + s, b + 24, "看法有多一致", "soft", "end") + T(l + 6, b - s + 14, "看准几分", "soft", "start"), "五个维度：好奇一致 0.58 看准 0.65；平稳一致 0.08 看准 0.36；条理一致 0.47 看准 0.33；外向一致 0.31 看准 0.22；体谅都是 0.20") }
  const r1 = single(0.33, 0.47, 7)
  const more = (w) => { const H = 236, l = 42, r = w - 14, b = 186, x = (v) => l + ((v - 1) / 19) * (r - l), y = (v) => b - (v / 0.4) * (b - 14), v = crew(r1, 0.47, k), cap = r1 / Math.sqrt(0.47); return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [0, 0.2, 0.4].map((a) => T(l - 6, y(a) + 5, a.toFixed(1), "soft", "end")).join("") + [1, 7, 20].map((a) => T(x(a), b + 22, a, "soft", a === 20 ? "end" : "middle")).join("") + L(l, y(cap), r, y(cap), "soft dash") + P(Array.from({ length: 20 }, (_, i) => [x(i + 1), y(crew(r1, 0.47, i + 1))]), "a bold") + D(x(k), y(v), 8, "b") + T(Math.min(w - 74, x(k) + 10), y(v) + 32, v.toFixed(2), "hand b xl", "start") + T(r, 230, "几个人一起看", "soft", "end"), `${k} 个人一起看，条理看准 ${v.toFixed(2)}`) }
  const figs = [twin(CUES.o), twin(CUES.a), mixIt, agree, more, twin(CUES.c)]
  const steps = [
    { f: "准 = 左边的线 × 右边的线", s: `${tag("data")} 看好奇，两边对得上：大家爱用的书和杂志，本来就和主人有关。用对了线索，猜得就准。` },
    { f: "一边空着，就全白费", s: `${tag("data")} 看体谅，大家盯着明快、好待。青色那头是零。真有一点关系的，是杂志摆得齐、唱片种类多，几乎没人往那儿想。` },
    { f: `准 = ${frac("v₁ + v₂ + … + v<sub>k</sub>", "√k")}`, s: `${tag("math")} 几条线索一样重地加起来，假设它们互不相干。分子是每条真的关系，分母是它们一起带来的晃动。多加一条没用的，分子不动，分母变大，反而更不准。点一点看看，青线是只用后两条的样子。`, side: `<div class="pick" role="group" aria-label="用哪几条线索">${PICKS.map(([n], i) => `<button type="button" data-p="${i}" aria-pressed="${on.has(i)}">${n}</button>`).join("")}</div>` },
    { f: "看法一致，不等于看准了", s: `${tag("data")} 平稳最有意思：七个人的看法几乎不一样，0.08，合起来却看准了 0.36。条理正好反过来，大家很一致，准头差一些。橙点就是一致得过了头的。` },
    { f: `准<sub>k</sub> = 准₁ × √( ${frac("k", "1 + (k − 1)c")} )`, s: `${tag("math")} 上面的数，都是七个人平均以后的。一个人看条理，倒推回去只有 ${r1.toFixed(2)}。人越多越准，可是有个顶：大家犯同一个错，再多人也抵不掉。c 是两个人看法像几分，这里是 0.47。`, side: slide("k", "几个人一起看", 1, 20, 1, 7) },
    { f: "现在还不清楚的", s: `${tag("open")} 83 间卧室都是美国大学生和刚毕业的人，只有七个人看。我没找到更大的一次重做。看的人也会从房间猜出性别和族裔，再照着印象打分，作者查过，这部分影响比较小。` },
  ]
  host.innerHTML = `<h2>线索要两头都连着，才看得准</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  $$("[data-p]", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.p; on.has(i) ? on.delete(i) : on.add(i); b.setAttribute("aria-pressed", on.has(i)); redraw() }))
  drag(host, "k", (v) => { k = v; redraw() })
  exercise($("#ex", host), { q: "两条互不相干的线索，一条和主人真的相关 0.40，另一条是 0。一样重地用，能看准几分？", ok: (v) => Math.abs(v - 0.283) < 0.01, right: "0.40 ÷ √2，约 0.28。没用的那条，白白拉低了三成。", wrong: "分子加起来是 0.40，分母是 √2。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>好奇看得出，体谅很难看出</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 83 间卧室，七个人平均以后和真相的相关。真相用的是主人自己和熟人打的分。</p><p>同一篇还看了 94 间办公室：好奇 0.46，条理 0.24，体谅只有 0.04。办公室能摆的东西少，留下的线索也少。</p></div></div><p class="lead">人不多，又都在美国，所以当个方向看，别当尺子用。拍照给别人看的房间，也可能是专门摆过的。</p>${src(["Gosling 等 2002，卧室和办公室两项，读了大部分。", "图上的线索是从四十多条里挑的，每条的数字照原表。", "「准 = 相加 ÷ √k」假设线索互不相干，真房间里它们多少会连在一起。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, ROOM.map(([name, v]) => ({ name, v, c: v > 0.5 ? "a" : "b", say: v.toFixed(2) })), { gap: 48, show: (v) => v.toFixed(2), label: "好奇 0.65，平稳 0.36，条理 0.33，外向 0.22，体谅 0.20" }))
}

export default {
  id: "nest",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看房间，只猜好奇，别猜心肠", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 78, 204, 112, "b bold"); p.ink(rect(170, 30, 250, 168), "bold"); p.ink(line(186, 96, 306, 96), "bold"); books(p, 190, 96, [44, 34, 50, 30, 42, 52, 36, 46, 40], ["a", "b", "", "s"]); p.wash(disc(362, 74, 24), "s"); p.ink(oval(362, 74, 25), "soft dash"); p.ink(line(346, 58, 378, 90), "b fat"); p.ink(rect(200, 134, 90, 56) + line(200, 160, 290, 160)); p.ink(arrow([106, 112], [140, 96], [178, 82]), "b bold") }, text: "第一次去别人家，或者翻朋友圈的照片：爱不爱新鲜，看东西杂不杂，还能猜一猜。人好不好，等相处了再说。屋子明快，说明不了心肠。", note: "从 83 间卧室的结果推出来的，朋友圈的照片没有放在一起查过。", ask: "七个人看法很一致，为什么还可能一起看错？", ans: "一致只说明大家用了同一条线索。准不准，还要看那条线索和主人有没有关系。明快的房间人人觉得主人体谅，关系却是零。" },
}
