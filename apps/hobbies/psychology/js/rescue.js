// 救活两百棵
import { twoWays, bent } from "./lay.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "rescue")
const tree = (p, x, y, c = "a", k = 1) => { p.wash(disc(x, y - 26 * k, 17 * k), c); p.ink(oval(x, y - 26 * k, 18 * k), c + " bold"); p.ink(line(x, y - 9 * k, x, y + 8 * k), c + " bold") }
const farm = (n) => draw(300, 96, (p) => { p.ink(line(10, 84, 290, 84), "soft"); for (let i = 0; i < 6; i++) tree(p, 34 + i * 46, 74, (i + n) % 2 ? "a" : "s", 1.05) }, { cls: "go", s: 9 + n })
const WAY = {
  save: ["东边果园有 600 棵树生了虫，两种治法选一种", ["一定能保住 200 棵"], ["1/3 的机会，600 棵全保住", "2/3 的机会，一棵也保不住"]],
  lose: ["西边果园也有 600 棵树生了虫，两种治法选一种", ["一定会死掉 400 棵"], ["1/3 的机会，一棵也不死", "2/3 的机会，600 棵全死掉"]],
}
const MID = [["隔几题再回来。周末只能去一处，去哪？", ["河边走走", "人少，走着去"], ["旧书市", "人多，坐车去"]], ["两把伞，出门带哪把？", ["长柄大伞", "遮得严，沉一点"], ["折叠小伞", "轻，肩膀会湿"]]]

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { first: Math.random() < 0.5 ? "save" : "lose", a: [] }
  const k = now.a.length, other = now.first === "save" ? "lose" : "save", key = k === 0 ? now.first : k === 3 ? other : null, [q, x, y] = key ? WAY[key] : MID[k - 1]
  host.innerHTML = `<h2 tabindex="-1">${q}</h2>${key ? `<div class="wide farm">${farm(k)}</div>` : ""}<div class="lots plans">${[x, y].map((s, i) => `<button type="button" data-i="${i}"><b>${"甲乙"[i]}</b>${s.map((u) => `<span>${u}</span>`).join("")}</button>`).join("")}</div><p class="mark">第 ${k + 1} 道，一共 4 道</p><p class="note">果园是编的。没有对错，觉得哪个好就点哪个。</p>`
  $$("[data-i]", host).forEach((b) => (b.onclick = () => {
    now.a.push(+b.dataset.i)
    if (now.a.length < 4) { step1(host, ctx); return $("h2", host).focus({ preventScroll: true }) }
    const r = { [now.first]: now.a[0], [other]: now.a[3] }
    addRun(S, save, { id: "rescue", at: new Date().toISOString(), first: now.first, a: [r.save, r.lose] }); now = null; ctx.go(2)
  }))
}

// ---------- 2 你的结果 ----------
function dots(w, words) { // 600 棵，绿的保住，橙的死掉
  const cols = w < 520 ? 30 : 50, s = (w - 4) / cols, n = 600, H = (n / cols) * s
  return plot(w, H + 34, Array.from({ length: n }, (_, i) => `<circle class="pt ${i < 200 ? "a" : "b"}" cx="${(2 + ((i % cols) + 0.5) * s).toFixed(1)}" cy="${(2 + (Math.floor(i / cols) + 0.5) * s).toFixed(1)}" r="${(s * 0.32).toFixed(1)}"/>`).join("") + T(2, H + 26, words[0], "hand a", "start") + T(w - 2, H + 26, words[1], "hand b", "end"), "600 棵里，200 棵保住，400 棵死掉")
}
function step2(host, ctx) {
  const g = runs().at(-1)?.a, turn = g && g[0] !== g[1], usual = g && g[0] === 0 && g[1] === 1, nm = ["甲，稳的", "乙，拼的"]
  host.innerHTML = `<h2>${!g ? "保住 200 棵，就是死掉 400 棵" : turn ? "同样的两个方案，你两次选得不一样" : "同样的两个方案，你两次选得一样"}</h2><div class="wide" id="c"></div><p class="lead">两个果园的甲是同一个甲，乙也是同一个乙，只是一次说「保住」，一次说「死掉」。</p>${g ? `<div class="trio facts pairs"><div><b class="a">${nm[g[0]]}</b><p>说「保住」时你选的</p></div><div><b class="b">${nm[g[1]]}</b><p>说「死掉」时你选的</p></div></div>` : ""}<div class="wide" id="d"></div><p class="lead">${tag("data")} 一篇综述把这类题合起来看：说「保住」时 63% 的人选稳的，说「死掉」时剩 41%。${!g ? "" : usual ? "你换的方向，和多数会换的人一样。换了不丢人，话真的会改变看到的东西。" : turn ? "你换的方向，和常见的那种倒过来。" : "你没有换，很多人也没有换。"}</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再选一次" : "先去选一选"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => dots(w, ["绿：保住 200", "橙：死掉 400"]))
  chart($("#d", host), ctx, (w) => rows(w, [{ name: "说「保住」，选稳的", v: 0.63, c: "a" }, { name: "说「死掉」，选稳的", v: 0.41, c: "b" }], { min: 0, max: 1, label: "63% 和 41%" }))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "rescue"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：说保住就想稳住，说死掉就想拼一把。第二种：只说了一半，另一半自己去补。最后把两半都写出来">
  ${part("m1", (p) => { man(p, 110, 248, 104, "a bold"); p.ink(oval(110, 256, 58, 12), "a") })}<text class="m a" id="a1" x="110" y="96">「保住 200」</text><text class="m" id="a2" x="110" y="124">拿稳，别丢了</text>
  ${part("m2", (p) => { man(p, 350, 248, 104, "b bold"); p.ink(arrow([382, 196], [412, 160], [446, 168]), "b fat") })}<text class="m b" id="a3" x="360" y="96">「死掉 400」</text><text class="m" id="a4" x="360" y="124">不行，拼一把</text>
  ${part("t1", (p) => { [0, 1].forEach((i) => tree(p, 70 + i * 48, 168, "a", 1.1)); p.ink(rect(176, 106, 256, 84), "soft bold dash") })}<text class="t" id="b1" x="304" y="158">另外 400 棵？</text><text class="m a" id="b2" x="94" y="216">保住 200 棵</text><text class="m" id="b3" x="240" y="266">「至少保住 200？还是正好 200？」</text>
  ${part("f1", (p) => { [0, 1].forEach((i) => tree(p, 70 + i * 48, 168, "a", 1.1)); [0, 1, 2, 3].forEach((i) => tree(p, 222 + i * 58, 168, "b", 1.1)) })}<text class="m a" id="c1" x="94" y="216">保住 200 棵</text><text class="m b" id="c2" x="310" y="216">死掉 400 棵</text><text class="m" id="c3" x="240" y="70">两半都写出来，再问一遍</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 10, 10.6), B = fade(t, 11.2, 11.8, 18), C = fade(t, 19, 19.6)
  put(q, "m1", 0, 0, A); op("a1", A); op("a2", A * fade(t, 2)); put(q, "m2", 0, 0, A * fade(t, 4.6)); op("a3", A * fade(t, 4.6)); op("a4", A * fade(t, 6.4)); put(q, "t1", 0, 0, B); op("b1", B * fade(t, 13)); op("b2", B); op("b3", B * fade(t, 15)); put(q, "f1", 0, 0, C);["c1", "c2", "c3"].forEach((i) => op(i, C))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是话让人想稳想拼，还是话只说了一半？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>把两半都写全：「保住 200 棵，死掉 400 棵」。要是只因为话没说全，写全以后两种问法就该没差别了。</p><p>${tag("data")} 2024 年有人这样做，三批一共 3124 人。两半都写全，差别还剩下大约一半，人数多的两批里看得清楚。所以两种解释都有份。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "听到「保住」，手里像已经有了 200 棵，想拿稳。" }, { t: 4.6, cap: "听到「死掉」，400 棵一定没了，宁可拼一把。这是第一种解释。" }, { t: 11, cap: "第二种解释：「保住 200 棵」只说了一半。" }, { t: 15, cap: "另外 400 棵怎样没有写，每个人自己去补。" }, { t: 18.8, cap: "想分开它们，就把两半都写出来。" }, { t: 23.4, cap: "差别要是还在，就不全是没说清楚。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let a = 0.88, sure = 200
  const even = (w) => { const l = 14, r = w - 14, W = r - l, y = (i) => 34 + i * 76, v = [[sure, 1], [600, sure / 600]], bar = (i, n, p, c) => `<rect class="bar off" x="${l}" y="${y(i)}" width="${W}" height="36"/><rect class="bar ${c}" x="${l}" y="${y(i)}" width="${((n / 600) * W).toFixed(1)}" height="${(36 * p).toFixed(1)}"/>`; return plot(w, 218, T(l, 24, `甲：一定保住 ${sure} 棵`, "hand", "start") + bar(0, v[0][0], 1, "a") + T(l, 100, `乙：${Math.round((sure / 600) * 100)}% 的机会保住 600 棵`, "hand", "start") + bar(1, 600, v[1][1], "b") + T(w / 2, 176, "涂色的面积一样大", "soft") + T(w / 2, 208, `平均都是 ${sure} 棵`, "hand xl"), `甲一定保住 ${sure} 棵，乙 ${Math.round((sure / 600) * 100)}% 的机会保住 600 棵，平均一样`) }
  const lens = (w) => { const s = Math.min(w - 20, 420), l = (w - s) / 2, m = l + s / 2, c = 128, H = 104, v = (x) => (Math.sign(x) * Math.abs(x) ** a) / 600 ** a, X = (x) => m + (x / 600) * (s / 2 - 6), Y = (x) => c - v(x) * H, q = bent(a); return plot(w, 296, L(l, c, l + s, c, "soft") + L(m, c - H - 8, m, c + H + 8, "soft") + P([[X(0), Y(0)], [X(600), Y(600)]], "soft dash") + P([[X(-600), Y(-600)], [X(0), Y(0)]], "soft dash") + P(Array.from({ length: 121 }, (_, i) => { const x = -600 + i * 10; return [X(x), Y(x)] }), "bold") + D(X(200), Y(200), 7, "a") + D(X(200), c - H / 3, 6, "b") + D(X(-400), Y(-400), 7, "a") + D(X(-400), c + (H * 2) / 3, 6, "b") + T(X(200) + 4, c + 20, "保住 200", "soft") + T(X(-400) - 2, c - 10, "死掉 400", "soft") + T(l, 262, "绿：稳的　橙：拼的", "soft", "start") + T(w / 2, 290, Math.abs(a - 1) < 0.004 ? "直的：稳和拼一样" : a < 1 ? `稳的是拼的 ${(q.save[0] / q.save[1]).toFixed(2)} 倍，疼是 ${(q.lose[0] / q.lose[1]).toFixed(2)} 倍` : "往上翘：两次都倒过来", "hand"), `弯度 ${a.toFixed(2)}：说保住时稳的是拼的 ${(q.save[0] / q.save[1]).toFixed(2)} 倍；说死掉时稳的疼是拼的 ${(q.lose[0] / q.lose[1]).toFixed(2)} 倍`) }
  const nums = (w) => { const v = twoWays(), l = 14, r = w - 14, W = r - l, top = 460, z = [["说「保住」，稳的", v.save[0], 1], ["说「保住」，拼的", v.save[1], 0], ["说「死掉」，稳的", v.lose[0], 0], ["说「死掉」，拼的", v.lose[1], 1]]; return plot(w, 250, z.map(([s, u, on], i) => { const y = 24 + i * 56 + (i > 1 ? 8 : 0); return T(l, y - 6, s, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="20"/><rect class="bar ${u < 0 ? "b" : "a"}" x="${l}" y="${y}" width="${((Math.abs(u) / top) * W).toFixed(1)}" height="20"/>` + T(r, y - 6, `${u < 0 ? "−" : ""}${Math.abs(Math.round(u))}${on ? "　选它" : ""}`, "hand" + (on ? " b" : ""), "end") }).join(""), "说保住：106 对 94，选稳的；说死掉：负 439 对负 353，选拼的") }
  const size = (w) => rows(w, [{ name: "1981 年最早那次", v: 1.13, lo: 0.89, hi: 1.37, c: "b" }, { name: "2014 年重做，6271 人", v: 0.6, lo: 0.53, hi: 0.67, c: "a" }, { name: "2018 年汇总，扣掉偏差以后", v: 0.52, c: "a" }], { min: 0, max: 1.5, ticks: [0, 0.5, 1, 1.5], show: (v) => +v.toFixed(2), axis: "差几个标准差", label: "1.13、0.60、0.52" })
  const figs = [even, lens, nums, size, size]
  const steps = [
    { f: "平均来算，甲和乙一样", s: `${tag("math")} 一定保住 200 棵，和三分之一的机会保住 600 棵，平均都是 200。拖一拖，机会跟着变，面积一直相等。所以选哪个都不算错。`, side: slide("sure", "甲保住几棵", 60, 540, 60, 200, "200 棵") },
    { f: `稳 ÷ 拼 = 200<sup>a</sup> ÷ (⅓ × 600<sup>a</sup>) = 3<sup>1 − a</sup>`, s: `${tag("math")} 设 x 棵树在心里的分量是 x 的 a 次方。a 小于 1，线越走越平：前 200 棵很要紧，后面的没那么要紧。于是保住的那边，稳的一定更大；死掉的那边，稳的疼也一定更大，人就躲开它去拼。只要线是弯的，两次就相反，不用管弯多少。`, side: slide("a", "弯度 a，1 是直的", 0.5, 1.2, 0.02, 0.88, "0.88") },
    { f: "把输的重量和心里的分量也放进去", s: `${tag("math")} 三号摊那两样也算上：输的乘 2.25，机会按弯线来。说「保住」是 106 对 94，说「死掉」是 −439 对 −353。方向没变。输的乘几倍都行，因为死掉那边的两个数一起乘，谁大谁小不动。` },
    { f: "重做了，还在，强度约一半", s: `${tag("data")} 2014 年三十六个地方一起重做，6271 人，差 0.60 个标准差，最早那次是 1.13。有人另外算过，换成人数约是 26 个百分点：每四个人里，约有一个会被说法带过去。` },
    { f: "现在还不清楚的", s: `${tag("open")} 光靠弯线说得通，可是把两半都写全，弯线说该没差别，差别却还剩一半。2024 年那三批人里，试过的几种算法没有一种全对上。另外，这些题大多是假设的，用真东西做的还不多。` },
  ]
  host.innerHTML = `<h2>一条弯线，两个相反的选择</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "sure", (v) => { sure = v; redraw() }, (v) => `${v} 棵`); drag(host, "a", (v) => { a = v; redraw() }, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "弯度 a 是 0.5。说「保住」时，稳的那个在心里是拼的几倍？", ok: (v) => Math.abs(v - 1.732) < 0.02, right: "3 的 1 − 0.5 次方，√3 ≈ 1.73 倍。", wrong: "用第二条式子，a = 0.5。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>换个说法，选的真的会变</h2><div class="verdict">${stamp("ok")}<div><p><b>「数字一样，换个说法，选稳的人数就变了」</b></p><p>${tag("data")} 6271 人的重做、好几篇汇总都看得到，差 0.5 到 0.6 个标准差。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「说好话人就求稳，说坏话人就去拼」</b></p><p>${tag("data")} 说「保住」还有 37% 的人去拼，说「死掉」还有 41% 的人求稳。这是一群人的平均，不能拿来猜一个人。</p></div></div><p class="lead">换说法本身不是骗人，任何一件事总得挑一种说法。只挑好听的那半，把另一半藏起来，才是坑人。</p>${src(["Tversky 和 Kahneman 1981，原题说的是一场传染病，读的是别人的转述。题目换成果园，是我写的。", "Klein 等 2014，三十六个地方，6271 人。", "Kühberger 2023 的综述，63%、41% 和 2018 年的汇总数字都来自这篇，读了大部分。", "DeKay 和 Dou 2024，三批共 3124 人，读的是海报，写全以后「约一半」是海报上的话，没有给出确切的数。", "弯线、2.25、0.88 是 Tversky 和 Kahneman 1992 的式子和数，差别是我算的；那篇原文没读。"])}`
}

export default {
  id: "rescue",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "决定以前，把同一件事反过来说一遍", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 84, 204, 116, "a bold"); p.wash(block(160, 56, 120, 60), "a"); p.ink(rect(160, 56, 120, 60), "a bold"); p.text(220, 94, "九成满意", "m a"); p.wash(block(316, 56, 120, 60), "b"); p.ink(rect(316, 56, 120, 60), "b bold"); p.text(376, 94, "一成不满", "m b"); p.ink(arrow([226, 126], [298, 164], [370, 126]), "bold"); p.text(298, 188, "同一件事", "m") }, text: "「九成的人满意」，反过来是「十个里有一个不满意」。「少花 200」，反过来是「还要花 400」。两种说法都念一遍，要是主意变了，就再想一会儿。", note: "两个例子是我举的。", ask: "为什么说「保住 200 棵」想求稳，说「死掉 400 棵」想去拼？用一条弯线说。", ans: "线越走越平。保住那边，200 棵的分量比 600 棵的三分之一多，所以要稳的；死掉那边，400 棵的疼比 600 棵的三分之二多，所以躲开它去拼。" },
}
