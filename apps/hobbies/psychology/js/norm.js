// 别人都这么做
import { homes, band } from "./social.js"
import { rng } from "./kernel.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, root, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const fan = (p, x, y, k = 1) => p.at(x, y, k, () => p.ink(oval(0, 0, 20) + [0, 2.09, 4.19].map((a) => curve([0, 0], [14 * Math.cos(a - 0.3), 14 * Math.sin(a - 0.3)], [17 * Math.cos(a + 0.5), 17 * Math.sin(a + 0.5)])).join("") + line(0, 20, 0, 36) + line(-13, 37, 13, 37)))
const home = (p, x, y, w, c = "") => p.ink(line(x, y, x, y - w) + line(x + w, y, x + w, y - w) + poly([x - w * 0.14, y - w], [x + w / 2, y - w * 1.5], [x + w * 1.14, y - w]) + line(x, y, x + w, y), c)
const NOTES = [
  ["省钱", "用电扇代替空调，一个月最多省 54 美元。", (p) => { fan(p, 42, 38); [[92, 30], [110, 48], [88, 60]].forEach(([x, y]) => { p.wash(disc(x, y, 11), "b"); p.ink(oval(x, y, 11.500) + line(x, y - 6, x, y + 6), "b") }) }],
  ["环保", "用电扇代替空调，一个月最多少排 119 公斤温室气体。", (p) => { fan(p, 42, 38); p.wash("M82 66Q80 30 118 22Q124 58 82 66Z", "a"); p.ink(curve([82, 66], [84, 36], [118, 22], [112, 56], [82, 66]) + curve([78, 74], [92, 54], [110, 34]), "a bold") }],
  ["邻居", "这一带 77% 的人家，夏天用电扇代替空调。", (p) => { fan(p, 30, 38, 0.8); [62, 90, 118].forEach((x, i) => home(p, x, 70, 19, i === 1 ? "b bold" : "")) }],
]
const FEEL = ["再省一点", "和这个月一样", "放松一点"]
const runs = () => S().runs.filter((r) => r.id === "norm")

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const got = []
  const cards = () => `<div class="slips">${NOTES.map(([n, s, art], i) => `<button type="button" data-i="${i}" aria-label="${n}：${s}">${draw(150, 84, art, { cls: got.length ? "" : "go", s: i * 5 + 3 })}<span>${s}</span></button>`).join("")}</div>`
  const ask = () => {
    if (got.length === 0) host.innerHTML = `<h2>哪张纸条，能让人家少用电？</h2><p class="lead">夏天到了。你在电力公司上班，要挑一张纸条，挂到几百户人家的门把手上。</p>${cards()}`
    else if (got.length === 1) host.innerHTML = `<h2>要是挂在你家门上，哪张最打动你？</h2>${cards()}`
    else host.innerHTML = `<h2>又来了一张：你家用电比邻居平均少三成</h2><div class="wide">${draw(480, 190, (p) => { p.ink(line(40, 70, 440, 70), "soft dash"); p.raw('<text class="m soft" x="440" y="58" text-anchor="end">邻居的平均</text>'); [90, 200, 310].forEach((x, i) => { const h = [104, 96, 110][i]; p.wash(block(x, 174 - h, 34, h), "s"); p.ink(rect(x, 174 - h, 34, h)) }); p.wash(block(394, 104, 34, 70), "b"); p.ink(rect(394, 103, 34, 71), "b bold"); p.ink(line(60, 175, 450, 175)); p.raw('<text class="m b" x="411" y="96">你家</text>') }, { cls: "go", label: "你家用电比平均少三成" })}</div><p class="lead">下个月，你大概会怎样？</p><div class="row mid tall">${FEEL.map((x, i) => `<button type="button" data-i="${i}">${x}</button>`).join("")}</div>`
    $$("[data-i]", host).forEach((b) => (b.onclick = () => { got.push(+b.dataset.i); if (got.length < 3) { ask(); $("[data-i]", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "norm", at: new Date().toISOString(), pick: got }); ctx.go(2) } }))
  }
  ask()
}

// ---------- 2 你的结果 ----------
function arrows(w) { // 四组人家，比原来多了还是少了
  const H = 236, W = Math.min(w, 640), x0 = (w - W) / 2, z = 98, u = 44, k = W / 4
  const G = [["用得多", -1.22, "a"], ["用得少", 0.89, "b"], ["用得多", -1.72, "a"], ["用得少", 0.24, "soft"]]
  return plot(w, H, L(x0 + W / 2, 30, x0 + W / 2, 204, "soft dash") + L(x0 + 6, z, x0 + W - 6, z) + T(x0 + W / 4, 18, "只写平均数", "hand") + T(x0 + (W * 3) / 4, 18, "再画一张脸", "hand") + G.map(([n, d, c], i) => { const x = x0 + (i + 0.5) * k, y = z - d * u, t = Math.sign(d); return L(x, z, x, y, c + " fat") + `<path class="ln ${c} bold" d="M${x - 9} ${y + t * 10}L${x} ${y}L${x + 9} ${y + t * 10}"/>` + T(x, d > 0 ? y - 10 : y + 24, `${d > 0 ? "多 " : "少 "}${Math.abs(d)}`, "hand " + c) + T(x, 228, n, "") }).join("") + T(x0 + 6, z - 8, "原来", "soft", "start"), "只写平均数：用得多的少 1.22，用得少的多 0.89。再画一张脸：少 1.72，多 0.24")
}
function step2(host, ctx) {
  const r = runs().at(-1), p = r?.pick
  const line1 = !p ? "" : p[0] === 2 ? "你猜对了。" : `你猜的是「${NOTES[p[0]][0]}」。`
  const line2 = !p ? "" : `你说最打动自己的是「${NOTES[p[1]][0]}」。`
  const line3 = !p ? "" : p[2] === 2 ? "你选了放松一点，和他们一样。" : p[2] === 0 ? "你选了再省一点，比他们坚决。" : "你选了照旧。"
  host.innerHTML = `<h2>「邻居」最管用，大家却说它最不打动自己</h2><div class="wide" id="use"></div><p class="lead">${tag("data")} ${line1}收到「邻居」的人家，一个月里用得最少。事后请他们打分，「邻居」却排在最后。${line2}</p><h3>用得少的人家，看见平均数以后反而多用了</h3><div class="wide" id="arr"></div><p class="lead">${line3}旁边加一张笑脸，多用的那一截就看不出来了。</p><p class="note">都是每天几度电。上图 271 户，再过一个月差别就看不清了；下图 287 户，几周以内。</p><div class="row mid"><button type="button" class="plain" id="redo">${r ? "重新选一次" : "先去选纸条"}</button></div>`
  chart($("#use", host), ctx, (w) => rows(w, [{ name: "邻居", v: 12.97, c: "b", say: "12.97 度" }, { name: "其他几张，合起来", v: 14.17, c: "a", say: "14.17 度" }], { min: 11, max: 15.5, ticks: [11, 12, 13, 14, 15], show: (v) => v, gap: 52, label: "每天用电：邻居 12.97 度，其他 14.17 度" }))
  chart($("#arr", host), ctx, arrows)
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const spring = (x, y1, y2) => { const n = 9, a = Math.min(y1, y2), b = Math.max(y1, y2); let d = `M${x} ${a.toFixed(1)}`; for (let i = 1; i < n; i++) d += `L${x + (i % 2 ? 7 : -7)} ${(a + ((b - a) * i) / n).toFixed(1)}`; return d + `L${x} ${b.toFixed(1)}` }
const face = (p, k) => { p.wash(disc(0, 0, 18), "b"); p.ink(oval(0, 0, 18.500), "b bold"); p.ink(oval(-6, -4, 1.600) + oval(6, -4, 1.600) + (k ? curve([-8, 4], [0, 11], [8, 4]) : curve([-8, 10], [0, 4], [8, 10])), "b") }
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两户人家的用电被平均线拉过去，笑脸把用得少的那户稳住">
  ${part("axis", (p) => { p.ink(line(34, 30, 34, 262)); p.raw('<text class="m soft" x="44" y="40" text-anchor="start">用得多</text><text class="m soft" x="44" y="262" text-anchor="start">用得少</text>') })}
  ${part("mean", (p) => { p.ink(line(60, 150, 452, 150), "a bold dash"); p.raw('<text class="m a" x="410" y="140">邻居的平均</text>') })}
  <path id="s1" class="ink a bold" d=""/><path id="s2" class="ink a bold" d=""/>
  ${part("h1", (p) => { p.wash(block(-22, -20, 44, 40), "s"); home(p, -22, 20, 44) })}${part("h2", (p) => { p.wash(block(-22, -20, 44, 40), "b"); home(p, -22, 20, 44, "b") })}
  ${part("nt", (p) => { p.wash(block(-15, -19, 30, 38), "a"); p.ink(rect(-16, -20, 32, 40) + line(-9, -8, 9, -8) + line(-9, 2, 6, 2), "a") })}${part("nt2", (p) => { p.wash(block(-15, -19, 30, 38), "a"); p.ink(rect(-16, -20, 32, 40) + line(-9, -8, 9, -8) + line(-9, 2, 6, 2), "a") })}
  ${part("sm", (p) => face(p, 1))}${part("sad", (p) => face(p, 0))}
  <text class="m a" id="na" x="168" y="292">大家怎么做</text><text class="m b" id="nb" x="168" y="292">大家觉得该怎么做</text></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const pull = mix(t, 9, 14), hold = mix(t, 18.500, 21), y1 = 62 + 32 * pull + 14 * hold, y2 = 252 - 36 * pull + 36 * hold
  put(q, "axis", 0, 0, 1); put(q, "mean", 0, 0, fade(t, 4.5))
  put(q, "h1", 160, y1); put(q, "h2", 330, y2)
  put(q, "nt", 214, y1, fade(t, 3.6, 4.4, 8)); put(q, "nt2", 384, y2, fade(t, 3.6, 4.4, 8))
  const on = fade(t, 8, 9); q("#s1").setAttribute("d", spring(160, y1 + 22, 150)); q("#s2").setAttribute("d", spring(330, 150, y2 - 46)); q("#s1").setAttribute("opacity", on); q("#s2").setAttribute("opacity", on)
  put(q, "sm", 384, y2 - 2, fade(t, 17)); put(q, "sad", 214, y1, fade(t, 17))
  put(q, "na", 0, 0, fade(t, 9, 9.6, 16)); put(q, "nb", 0, 0, fade(t, 17))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>一根橡皮筋，和一张笑脸</h2><div id="film"></div>${fold("为什么别人怎么做会管用", `<p>一种说法：别人的做法是消息。大家都用电扇，说明电扇够凉快。</p><p>另一种说法：别人的做法是压力。和大家不一样，怕被看低。</p><p>笑脸没有添一点新消息，只说「这样好」，用得少的人家就稳住了。所以至少有一部分是第二种。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "两户人家，一户用得多，一户用得少。" }, { t: 3.5, cap: "都收到一张纸条，上面写着邻居的平均。" }, { t: 8.5, cap: "第一种力气：看大家怎么做。两户都往中间靠，用得少的那户反而多用了。" }, { t: 16.5, cap: "第二种力气：大家觉得该怎么做。用得少画笑脸，用得多画哭脸。" }, { t: 21, cap: "平均数一个字没改，用得少的那户就稳住了。两种力气，是分得开的。" }] })
}

// ---------- 4 再深一层 ----------
const HOMES = (() => { const r = rng(12), a = Array.from({ length: 34 }, () => Math.exp(0.42 * r.norm())), m = a.reduce((x, y) => x + y, 0) / a.length; return a.map((x) => x / m).sort((x, y) => x - y) })()
function step4(host, ctx) {
  let v = 0.05, cv = 0.5, cut = 0.02, r = 0.8
  const homesFig = (w, vv) => { // 每户一根箭头
    const H = 270, l = 16, b = 226, top = 2.3, x = (i) => l + ((i + 0.5) / HOMES.length) * (w - 2 * l), y = (u) => b - (u / top) * 196, d = HOMES.map((u) => band(u, { w: 0.35, v: vv })), avg = d.reduce((a, z) => a + z, 0) / d.length
    return plot(w, H, L(l, b, w - l, b) + L(l, y(1), w - l, y(1), "a dash") + T(l, y(1) - 8, "平均 μ", "hand a", "start") + HOMES.map((u, i) => { const t = u + d[i], c = d[i] > 0.004 ? "b" : d[i] < -0.004 ? "a" : "soft", s = Math.sign(t - u); return D(x(i), y(u), 2.4, "soft") + (Math.abs(y(u) - y(t)) > 2 ? L(x(i), y(u), x(i), y(t), c + " bold") + `<path class="ln ${c}" d="M${(x(i) - 3.5).toFixed(1)} ${(y(t) + s * 5).toFixed(1)}L${x(i).toFixed(1)} ${y(t).toFixed(1)}L${(x(i) + 3.5).toFixed(1)} ${(y(t) + s * 5).toFixed(1)}"/>` : "") }).join("") + T(w / 2, 256, `加起来平均${Math.abs(avg) < 0.0005 ? "没变" : ` ${avg < 0 ? "−" : "+"}${pct(Math.abs(avg))}`}`, "hand"), "每户人家的变化")
  }
  const twoHills = (w) => { const H = 240, b = 196, x = (u) => 16 + (u / 2.4) * (w - 32), hill = (m, c) => { const p = []; for (let k = 0; k <= 60; k++) { const u = (k / 60) * 2.4; p.push([x(u), b - 150 * Math.exp(-(((u - m) / cv) ** 2) / 2)]) } return P(p, c) }; return plot(w, H, L(16, b, w - 16, b) + hill(1, "a bold") + hill(0.98, "b bold") + L(x(1), b, x(1), 34, "a") + L(x(0.98), b, x(0.98), 34, "b") + T(x(1) + 10, 34, "只差 2%", "hand", "start") + T(w - 16, b + 26, "一户用多少电", "soft", "end") + T(16, b + 26, "0", "soft", "start"), "两组人家的用电分布几乎重在一起") }
  const need = (w, rr) => { const n = 2 * homes(cv, cut, rr), H = 220, y = 118, lx = Math.log10, x = (k) => 24 + ((lx(k) - 2) / 4) * (w - 48), at = Math.max(24, Math.min(w - 24, x(n))), old = 2 * homes(cv, cut); return plot(w, H, L(24, y, w - 24, y) + [[100, "100"], [1000, "1000"], [1e4, "1 万"], [1e5, "10 万"], [1e6, "100 万"]].map(([k, s]) => L(x(k), y, x(k), y + 6) + T(x(k), y + 24, s, "soft")).join("") + (rr ? D(Math.min(w - 24, x(old)), y, 5, "soft") + L(Math.min(w - 24, x(old)), y - 14, at, y - 14, "soft dash") : "") + D(at, y, 8, "b") + T(Math.max(80, Math.min(w - 80, at)), y - 32, `一共要 ${n >= 1e4 ? (n / 1e4).toFixed(1) + " 万" : n} 户`, "hand b xl") + L(x(287), y + 34, x(287), y + 48, "soft") + T(x(287), y + 66, "笑脸那次 287 户", "soft", w < 480 ? "start" : "middle") + L(x(8e4), y + 34, x(8e4), y + 74, "a") + T(x(8e4), y + 92, "8 万户", "a"), `要 ${n} 户`) }
  const both = (w) => rows(w, [{ name: "刚合起来看，89 个随机实验", v: 0.14, lo: 0.09, hi: 0.19, c: "a", say: "0.14" }, { name: "扣掉「没效果的没发表」以后", v: 0, c: "b", say: "差不多没了" }], { min: -0.05, max: 0.4, ticks: [0, 0.1, 0.2, 0.3, 0.4], show: (z) => z, axis: "效应大小 d", label: "健康行为的提醒，效应 0.14，修正后差不多没了" })
  const figure = (w, i) => (i < 2 ? homesFig(w, 0) : i === 2 ? homesFig(w, v) : i === 3 ? twoHills(w) : i === 4 ? need(w, 0) : i === 5 ? need(w, r) : both(w))
  const steps = [
    { f: "变化 = w (μ − x)", s: "x 是一户原来的用量，μ 是邻居的平均。离平均越远，橡皮筋拉得越重。图里把 w 画大了好看清。" },
    { f: "平均的变化 = w (μ − μ) = 0", s: "用得多的少用一点，用得少的多用一点，正好抵消。光写平均数，可能白忙一场。" },
    { f: "变化 = w (μ − x) − v", s: "加上「省电是好事」这一把力气 v，人人都往下压一点。平均少掉的，就是 v。", side: slide("v", "v 有多大", 0, 30, 1, 5, "5%") },
    { f: `SE = σ ${root("2 ÷ n")}`, s: "真正量到的 v 只有 2%。家和家本来就差得远，两座山几乎重在一起，要很多户才分得开。" },
    { f: "n = 2 (1.96 + 0.84)² σ² ÷ 差²", s: "n 是每组几户。这样算，十次里有八次看得见。", side: slide("cv", "家和家差多少", 20, 80, 5, 50, "50%") + slide("cut", "想看见多小的差", 1, 10, 1, 2, "2%") },
    { f: "n × (1 − r²)", s: "先看去年的电费，把老早就有的差别扣掉。去年和今年越像，要的户数越少。", side: slide("r", "去年和今年有多像", 0, 95, 5, 80, "0.80") },
    { f: "现在还在争什么", s: `${tag("open")} 省电这一件，大实验看得见。换成健康方面的习惯，2025 年合了 89 个随机实验，扣掉偏向以后没剩下什么。2022 年也有人说，各种「轻轻推一把」都经不起这样扣。争的是怎么扣才公道，省电能不能代表别的事。` },
  ]
  host.innerHTML = `<h2>省 2%，要多少户才看得见</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure }), per = (z) => z + "%"
  drag(host, "v", (z) => { v = z / 100; redraw() }, per); drag(host, "cv", (z) => { cv = z / 100; redraw() }, per); drag(host, "cut", (z) => { cut = z / 100; redraw() }, per); drag(host, "r", (z) => { r = z / 100; redraw() }, (z) => (z / 100).toFixed(2))
  exercise($("#ex", host), { q: "想看见的差从 2% 变成 1%，户数要变成原来的几倍？", unit: "倍", ok: (z) => z === 4, right: "差在分母上，还带平方。小一半，户数乘 4。", wrong: "看看式子里的「差」，它带着平方。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>站得住，但是很小</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("ok")}<div><p>${tag("data")} 美国明尼苏达州 8 万户，随机分成收信和不收信。信里写着和邻居比怎么样，用电少了 1.9% 到 2.0%。</p><p>效果会退。两封信之间慢慢回去，下一封来了又下来。</p></div></div><p class="lead">2% 落在一家头上看不出来，落在很多家头上就看得见。老实验人少，时间短，效果看着大，不能和 2% 直接比。</p>${src(["Schultz 等 2007，加州圣马科斯 290 户，3 户退出。读了全文的表。", "Nolan 等 2008，同一个城市，271 户有电表读数。正文和表格里的度数对不上，这里用正文的。先有 981 户，只算了读过纸条的人家。", "Allcott 2011，8 万户，读了工作论文的摘要。", "Maier 等 2022，「扣掉偏向以后，看不到推一把有用」，只读到标题和简介。", "Papakonstantinou 等 2025，89 个随机实验、85759 人，读了全文的大部分。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "用得多的 64 户，几周，2007", v: -1.22 / 21.47, c: "soft", say: "−5.7%" }, { name: "用得少的 79 户，几周，2007", v: 0.89 / 10.38, c: "soft", say: "+8.6%" }, { name: "8 万户，2011", v: -0.0195, c: "b", say: "−2%" }], { min: -0.1, max: 0.12, ticks: [-0.1, -0.05, 0, 0.05, 0.1], show: (z) => (z > 0 ? "+" : z < 0 ? "−" : "") + Math.round(Math.abs(z) * 100) + "%", label: "用电变化：老实验负 5.7% 和正 8.6%，八万户负 2%" }))
}

export default {
  id: "norm",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "别再说「大家都迟到」", art: (p) => { [60, 130, 200].forEach((x) => man(p, x, 206, 80, "a")); p.wash(block(26, 30, 210, 66), "a"); p.ink(rect(24, 28, 214, 68) + poly([120, 96], [130, 114], [144, 96]), "a bold"); p.text(131, 70, "多数人准时到了", "m a"); p.ink(arrow([256, 150], [300, 134], [338, 146]), "b bold"); man(p, 390, 206, 80, "b"); p.at(390, 78, 1.3, () => face(p, 1)) }, text: "想劝大家做一件事，先说已经有多少人在做，再加一句「这样好」。抱怨「没人遵守」，等于告诉别人：不遵守才是平常事。", note: "后半句是从橡皮筋推出来的，这里没有单独查证据。", ask: "只告诉每家「邻居平均用多少电」，为什么可能白忙？", ans: "用得多的往下靠，用得少的往上靠，加起来抵消。要再加一句「省电好」，比如一张笑脸，用得少的才稳得住。" },
}
