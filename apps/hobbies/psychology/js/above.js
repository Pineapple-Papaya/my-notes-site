// 我比一般人强一点
import { above, shareUp, rankGuess } from "./seeing.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

// 组：0 性格，1 容易的事，2 难的事
const ITEMS = [["骑自行车", 1], ["待人公平", 0], ["抛三个球不掉", 2], ["存钱", 1], ["说话算数", 0], ["写程序", 2], ["认路", 1], ["替别人着想", 0], ["讲笑话", 2], ["用手机打字", 1], ["肯认错", 0], ["下棋", 2]]
const G = ["性格", "容易的事", "难的事"], GC = ["soft", "a", "b"]
const runs = () => S().runs.filter((r) => r.id === "above")
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const got = Array(12).fill(null)
  host.innerHTML = `<h2>一百个同龄人排成一队，你站第几？</h2><div class="wide">${draw(480, 130, (p) => { for (let i = 0; i < 13; i++) man(p, 40 + i * 33, 112, 34 + i * 4.500, i === 8 ? "b bold" : "soft"); p.ink(line(24, 114, 460, 114)); p.wash(disc(304, 80, 20, 40), "b") }, { cls: "go", label: "一队人从矮到高，你站在里面" })}</div><p class="lead">0 是队尾，100 是队首，50 正好在中间。凭感觉拖，不用想太久。</p><div class="ranks">${ITEMS.map(([n], i) => `<label><span>${n}</span><output>？</output><input type="range" min="0" max="100" step="1" value="50" data-i="${i}" aria-label="${n}，你排在哪里"></label>`).join("")}</div><div class="row mid"><button type="button" class="main" id="open" disabled>都站好了</button></div>`
  $$(".ranks input", host).forEach((s) => { const set = () => { got[+s.dataset.i] = +s.value; $("output", s.parentElement).textContent = s.value; $("#open", host).disabled = got.includes(null) }; s.oninput = set; s.onclick = set })
  $("#open", host).onclick = () => { addRun(S, save, { id: "above", at: new Date().toISOString(), got }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)?.got, by = (k) => ITEMS.map((x, i) => [x[1], g[i]]).filter((x) => x[0] === k).map((x) => x[1])
  const m = g ? [0, 1, 2].map((k) => mean(by(k))) : null
  const head = !g ? "多数人都说自己排在前一半" : m[1] > 50 && m[2] < 50 ? "容易的事站前面，难的事站后面" : m.every((x) => x > 53) ? "三样你都站在中间往前" : m.every((x) => x < 47) ? "三样你都把自己往后放" : "有前有后，和自己的感觉对一对"
  host.innerHTML = `<h2>${head}</h2>${g ? '<div class="wide" id="me"></div><p class="lead">短线是每一样，大点是平均。你也许真的站在前面，一个人的答案看不出高估。</p>' : ""}<h3>放到一大群人里，就看得出来了</h3><div class="wide" id="all"></div><p class="lead">${tag("data")} 要是人人估得准，一大群人的平均该在正中间。实际上，多数人把自己放在前面；换成难的事，又放到后面去了。人数是从效应大小换算的。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再站一次" : "先去站队"}</button></div>`
  if (g) chart($("#me", host), ctx, (w) => { const l = 16, r = w - 16, x = (v) => l + (v / 100) * (r - l), H = 214; return plot(w, H, L(x(50), 10, x(50), H - 30, "soft dash") + T(x(50), H - 10, "正中间", "soft") + T(l, H - 10, "队尾", "soft", "start") + T(r, H - 10, "队首", "soft", "end") + [1, 2, 0].map((k, j) => { const y = 44 + j * 56; return T(l, y - 16, G[k], "hand", "start") + L(l, y + 6, r, y + 6, "off") + by(k).map((v) => L(x(v), y - 1, x(v), y + 13, GC[k])).join("") + D(x(m[k]), y + 6, 7, GC[k]) }).join(""), `性格平均 ${Math.round(m[0])}，容易的 ${Math.round(m[1])}，难的 ${Math.round(m[2])}`) })
  chart($("#all", host), ctx, (w) => rows(w, [{ name: "容易的事", v: shareUp(1.1), c: "a", say: "约 86% 的人" }, { name: "性格", v: shareUp(0.89), c: "soft", say: "约 81% 的人" }, { name: "难的事", v: shareUp(-0.52), c: "b", say: "约 30% 的人" }], { axis: "说自己比一般人强", gap: 50, label: "说自己比一般人强的人，容易的事 86%，性格 81%，难的事 30%" }))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const lane = (id, y, name) => part(id, (p) => { p.ink(line(150, y, 452, y), "bold"); p.ink(line(301, y - 9, 301, y + 9), "soft"); p.raw(`<text class="m" x="24" y="${y + 7}" text-anchor="start">${name}</text>`) })
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释对容易的事和难的事作出不同的预测">
  <text class="m soft" x="150" y="40">队尾</text><text class="m soft" x="301" y="40">中间</text><text class="m soft" x="446" y="40">队首</text>
  ${lane("l1", 112, "容易的事")}${lane("l2", 220, "难的事")}
  ${["a1", "a2"].map((i) => part(i, (p) => { p.wash(disc(0, -26, 13, 26), "a"); man(p, 0, 0, 50, "a bold") })).join("")}${["b1", "b2"].map((i) => part(i, (p) => { p.wash(disc(0, -26, 13, 26), "b"); man(p, 0, 0, 50, "b bold") })).join("")}
  <text class="m a" id="nA" x="240" y="286">想觉得自己好</text><text class="m b" id="nB" x="240" y="286">只看见自己</text><text class="m" id="nR" x="240" y="286">量出来的</text>
  ${["r1", "r2"].map((i) => part(i, (p) => { p.ink(poly([0, -4], [-9, -20], [9, -20], [0, -4]), "bold"); p.raw('<path class="full" d="M0 -4L-9 -20L9 -20Z"/>') })).join("")}</svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  put(q, "l1", 0, 0); put(q, "l2", 0, 0)
  const a = mix(t, 5, 7.5), b = mix(t, 13.6, 16), f = 1 - 0.7 * mix(t, 21, 22)
  put(q, "a1", 301 + 92 * a, 110, fade(t, 3.6) * f); put(q, "a2", 301 + 92 * a, 218, fade(t, 3.6) * (1 - 0.82 * mix(t, 23.6, 25))); put(q, "nA", 0, 0, fade(t, 3.6, 4.2, 11.4))
  put(q, "b1", 301 + 60 * b, 110, fade(t, 12) * f); put(q, "b2", 301 - 74 * b, 218, fade(t, 12)); put(q, "nB", 0, 0, fade(t, 12, 12.6, 20.4))
  put(q, "r1", 301 + 80, 142, fade(t, 21.4)); put(q, "r2", 301 - 62, 250, fade(t, 23)); put(q, "nR", 0, 0, fade(t, 21.4))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>拿难的事一问，就分出来了</h2><div id="film"></div>${fold("可是第一种也没有出局", `<p>同一批研究里，东亚人和欧美人各答一遍。问「独立」「有主见」这类，欧美人把自己抬得高得多；问「合作」「替别人着想」这类，两边抬得一样高。</p><p>大家都在自己看重的地方抬自己。这一点，只说「只看见自己」讲不通。</p>`)}`
  player($("#film", host), ctx, { dur: 30, svg: film(), tick: pose, marks: [{ t: 0, cap: "问一大群人：和别人比，你排在哪儿？" }, { t: 3.4, cap: "第一种解释：人想觉得自己好。那不管容易还是难，都该往前站。" }, { t: 11.8, cap: "第二种解释：只想着自己会不会。骑车我会，往前；忘了别人也会。抛球我不会，往后；忘了别人也不会。" }, { t: 21, cap: "量出来：容易的事往前，难的事往后。" }, { t: 24.4, cap: "难的事上，只有第二种猜对了。所以至少有一部分，是忘了看别人。" }] })
}

// ---------- 4 再深一层 ----------
const NINE = [76, 77, 78, 79, 80, 81, 82, 83, 84]
function step4(host, ctx) {
  let low = 74, look = 0.4
  const dots = (w) => { const list = [low, ...NINE], a = above(list), l = 16, r = w - 16, x = (v) => l + (v / 100) * (r - l), H = 220, b = 150; return plot(w, H, L(l, b, r, b) + [0, 50, 100].map((v) => T(x(v), b + 24, v, "soft", v === 100 ? "end" : v ? "middle" : "start")).join("") + list.map((v, i) => D(x(v), b - 12 - (i % 3) * 15, 6, v > a.mean ? "b" : "soft")).join("") + L(x(a.mean), 60, x(a.mean), b, "a") + T(Math.min(x(a.mean), w - 70), 48, `平均 ${a.mean.toFixed(1)}`, "hand a") + T(w / 2, 206, `十个人里 ${a.n} 个高于平均`, "hand b"), `十个人里 ${a.n} 个高于平均`) }
  const half = (w) => { const l = 16, r = w - 16, k = (r - l) / 10; return plot(w, 170, Array.from({ length: 10 }, (_, i) => `<rect class="bar ${i > 4 ? "b" : "off"}" x="${l + i * k + 3}" y="${110 - 8 * i}" width="${k - 6}" height="${20 + 8 * i}"/>`).join("") + L((l + r) / 2, 20, (l + r) / 2, 136, "a bold") + T((l + r) / 2, 160, "中位数两边，各五个", "hand"), "中位数两边各五个") }
  const bell = (w) => { const H = 220, b = 170, x = (z) => w / 2 + (z / 3.6) * (w / 2 - 16), y = (z) => b - 130 * Math.exp(-((z - 0.78) ** 2) / 2), pts = [], up = []; for (let z = -3.4; z <= 3.6; z += 0.1) { pts.push([x(z), y(z)]); if (z >= -0.001) up.push([x(z), y(z)]) } return plot(w, H, `<path class="area b" d="M${x(0)} ${b}L${up.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}L${x(3.6)} ${b}Z"/>` + P(pts, "bold") + L(16, b, w - 16, b) + L(x(0), 20, x(0), b, "a dash") + T(x(0) - 8, 34, "一样", "a", "end") + T(x(1), 122, pct(shareUp(0.78), 0), "hand b xl") + T(w / 2, 204, "给自己打的分，减去给一般人打的分", "soft"), "78% 的人差值是正的") }
  const model = (w) => { const H = 250, l = 46, r = w - 16, b = 200, x = (e) => l + ((e + 2) / 4) * (r - l), y = (v) => 16 + (1 - v / 100) * (b - 16), es = Array.from({ length: 41 }, (_, i) => -2 + i / 10); return plot(w, H, L(l, 12, l, b) + L(l, b, r, b) + [0, 50, 100].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + L(l, y(50), r, y(50), "soft dash") + P(es.map((e) => [x(e), y(rankGuess(e, look))]), "b bold") + T(l, b + 24, "难", "soft", "start") + T(r, b + 24, "容易", "soft", "end") + T(x(1.1), y(rankGuess(1.4, look)) - 14, "以为自己排在", "hand b", "end"), "越容易的事，越以为自己靠前") }
  const diff = (w) => rows(w, [{ name: "容易的事", v: 1.1, c: "a", say: "1.10" }, { name: "难的事", v: -0.52, c: "b", say: "−0.52" }], { min: -1, max: 1.6, ticks: [-1, -0.5, 0, 0.5, 1, 1.5], show: (v) => v, label: "容易的事 1.10，难的事负 0.52" })
  const east = (w) => { const l = 16, r = w - 20, H = 220, x = (v) => l + (v / 1.4) * (r - l), row = (y, n, e, a) => T(l, y - 16, n, "hand", "start") + L(l, y + 6, r, y + 6, "off") + L(x(e), y + 6, x(a), y + 6, "soft bold") + D(x(e), y + 6, 7, "b") + D(x(a), y + 6, 7, "a"); return plot(w, H, row(42, "独立、有主见这一类", 0.41, 1.2) + row(112, "合作、替人着想这一类", 1.03, 0.96) + L(l, 152, r, 152) + [0, 0.5, 1].map((v) => T(x(v), 172, v, "soft", v ? "middle" : "start")).join("") + D(l + 8, 200, 6, "b") + T(l + 20, 205, "东亚人", "", "start") + D(l + 98, 200, 6, "a") + T(l + 110, 205, "欧美人", "", "start"), "独立类东亚 0.41 欧美 1.20，合作类东亚 1.03 欧美 0.96") }
  const figure = (w, i) => [dots, half, bell, model, diff, east, east][i](w)
  const steps = [
    { f: "十个人里九个高于平均，行不行？", s: "行。只要有一个人特别低，就能把平均拉下去。把最低的那个人拖一拖。", side: slide("low", "最低的那个人", 0, 74, 2, 74) },
    { f: "高于中位数的，最多一半", s: "所以问「排第几」才问得出高估。排名没有办法人人靠前。" },
    { f: `d = ${frac("差的平均", "差的标准差")} = 0.78`, s: `${tag("data")} 给自己打一次，给一般人打一次，相减。差得像一座钟的话，约有 78% 的人把自己打得更高。` },
    { f: "以为的名次 = 自己行不行 − 别人行不行 × 想起几成", s: "想起别人越少，容易的事越往前站，难的事越往后站。全想起来，线就平了。", side: slide("look", "想起别人几成", 0, 100, 5, 40, "40%") },
    { f: "容易 1.10，难 −0.52", s: `${tag("data")} 同样的人答两种题，方向真的反过来。上面那条线说对了。` },
    { f: "在哪里抬自己，看重什么", s: `${tag("data")} 配好对的研究里，独立这一类，欧美人抬得多；合作这一类，两边一样多。只有 3 组样本，还不算稳。` },
    { f: "现在还在争什么", s: `${tag("open")} 是想觉得自己好，还是忘了看别人？难的事偏向后一种，合作和独立的差别偏向前一种。东亚人到底是抬得少，还是抬在别处，也还在争。` },
  ]
  host.innerHTML = `<h2>大多数人高于平均，有时说得通</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "low", (v) => { low = v; redraw() }); drag(host, "look", (v) => { look = v / 100; redraw() }, (v) => v + "%")
  exercise($("#ex", host), { q: "十个人考试，九个 80 分，一个 30 分。几个人高于平均？", unit: "个", ok: (v) => v === 9, right: "平均是 75 分，九个 80 都在上面。", wrong: "先算平均：加起来 750，除以 10。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>九十五万人答过，还在</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("ok")}<div><p>${tag("data")} 2020 年综合了 291 个样本、95 万多人，合起来 0.78。看不出是因为「没效果的没发表」。</p><p>难的事反过来，2022 年有 691 人重做了一遍：事情越难，越把自己往后放，大方向还在。</p></div></div><p class="lead">要写清条件：性格上比能力上强，问好的方面比问坏的方面强，欧美人比东亚人强。</p>${src(["Zell、Strickhouser、Sedikides 和 Alicke 2020。读了全文的大部分。难和容易那一行是 7 组配对的样本，东亚和欧美是 11 组，分类型只有 3 组。", "Kruger 1999，最早指出难的事会反过来。没有读到原文，看的是重做那篇。", "2022 年的重做，发表在 Judgment and Decision Making，691 人。读了全文的大部分。四件难事里有三件低于中间，讲笑话例外的是原来那次。", "「几成的人」是把效应按钟形换算的，不是直接数出来的。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "合起来，291 个样本", v: 0.78, lo: 0.71, hi: 0.84, c: "a", say: "0.78" }, { name: "性格", v: 0.89, c: "soft", say: "0.89" }, { name: "能力", v: 0.51, c: "soft", say: "0.51" }, { name: "难的能力", v: -0.52, c: "b", say: "−0.52" }], { min: -1, max: 1.4, ticks: [-1, -0.5, 0, 0.5, 1], show: (v) => v, axis: "效应大小", label: "合起来 0.78，性格 0.89，能力 0.51，难的能力负 0.52" }))
}

export default {
  id: "above",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "排名之前，先想别人会不会", art: (p) => { for (let i = 0; i < 6; i++) man(p, 60 + i * 60, 210, 78, i === 3 ? "b bold" : "soft"); p.wash(disc(240, 172, 24, 44), "b"); p.ink(oval(240, 62, 92, 40), "b"); p.ink(oval(240, 114, 6) + oval(240, 126, 3), "b"); [196, 240, 284].forEach((x) => man(p, x, 92, 48, "a")); p.ink(line(30, 212, 400, 212)) }, text: "觉得「这个我挺行」时，问一句：这事是不是人人都行？觉得「我不行」时也问一句：是不是大家都不行？小组分功劳、报名比赛，都先过一遍这一问。", note: "从「忘了看别人」推出来的，没有单独查它有没有用。", ask: "为什么容易的事人人觉得自己靠前，难的事又都觉得自己靠后？", ans: "估名次时，多半只想着自己会不会，忘了这事对别人也一样容易、一样难。" },
}
