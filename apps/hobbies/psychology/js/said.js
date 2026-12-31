// 做了以后才相信
import { LABS, contrast, power, floorRise, selfPick } from "./sway.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const SAY = ["图书馆里可以吃东西", "早上六点就该开始上课", "考试应该全部改成当面口试", "宿舍每晚十点就该断网"]
const runs = () => S().runs.filter((r) => r.id === "said")
const { free, told, other, n: N } = LABS

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const ask = (order, head, lead, done) => {
    const got = Array(4).fill(null)
    host.innerHTML = `<h2>${head}</h2><p class="lead">${lead}</p><div class="ranks">${order.map((i) => `<label><span>${SAY[i]}</span><output>？</output><input type="range" min="1" max="9" step="1" value="5" data-i="${i}" aria-label="${SAY[i]}，1 完全不赞成，9 完全赞成"></label>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" disabled>好了</button></div>`
    $$(".ranks input", host).forEach((s) => { const set = () => { got[+s.dataset.i] = +s.value; $("output", s.parentElement).textContent = s.value; $("#ok", host).disabled = got.includes(null) }; s.oninput = set; s.onclick = set })
    $("#ok", host).onclick = () => done(got)
  }
  ask([0, 1, 2, 3], "这四件事，你赞成吗？", "1 是完全不赞成，9 是完全赞成。四件都拖一下。", (pre) => {
    const low = Math.min(...pre), pool = pre.flatMap((v, i) => (v === low ? [i] : [])), pick = pool[Math.floor(Math.random() * pool.length)]
    host.innerHTML = `<h2>替「${SAY[pick]}」说几句好话</h2><p class="lead">辩论社缺一份正方的稿子。请你写三句最能说服人的理由，只写它好的地方。你写的字不保存，离开这一屏就没了。</p><textarea id="t" class="essay" rows="5" maxlength="600" aria-label="写三句理由" placeholder="第一，"></textarea><p class="mark" id="len" aria-live="polite">再写 30 个字</p><div class="row mid"><button type="button" class="main" id="ok" disabled>写好了</button></div>`
    const t = $("#t", host)
    t.oninput = () => { const left = 30 - t.value.replace(/\s/g, "").length; $("#len", host).textContent = left > 0 ? `再写 ${left} 个字` : "够了，想多写也行"; $("#ok", host).disabled = left > 0 }
    $("#ok", host).onclick = () => ask([2, 0, 3, 1], "最后，再打一次分", "按现在的想法打，不用管刚才打了几分。", (post) => { addRun(S, save, { id: "said", at: new Date().toISOString(), pick, pre, post }); ctx.go(2) })
    t.focus({ preventScroll: true })
  })
}

// ---------- 2 你的结果 ----------
const pairs = (w, list, label) => { const l = 16, r = w - 20, x = (v) => l + ((v - 1) / 8) * (r - l), gap = 48, base = 40 + list.length * gap; return plot(w, base + 34, T(l, 18, "○ 之前", "hand soft", "start") + T(r, 18, "● 之后", "hand b", "end") + list.map(([n, a, b, c], i) => { const y = 56 + i * gap; return T(l, y - 10, n, "hand" + (c === "b" ? " b" : ""), "start") + L(l, y + 6, r, y + 6, "off") + L(x(a), y + 6, x(b), y + 6, c + " bold") + D(x(b), y + 6, 6.5, c) + D(x(a), y + 6, 5, "ring soft") }).join("") + L(l, base, r, base) + [1, 3, 5, 7, 9].map((v) => T(x(v), base + 22, v, "soft", v === 1 ? "start" : "middle")).join(""), label) }
function step2(host, ctx) {
  const g = runs().at(-1), move = g ? g.post.map((v, i) => v - g.pre[i]) : null, mine = g ? move[g.pick] : 0, rest = g ? move.filter((_, i) => i !== g.pick).reduce((a, b) => a + b, 0) / 3 : 0, net = mine - rest
  const head = !g ? "替反方写几句，自己也松动了一点" : net >= 0.7 ? "替它写了几句，你也松动了" : net <= -0.7 ? "写完以后，你反而更不赞成" : "写归写，你的看法没怎么动"
  host.innerHTML = `<h2>${head}</h2>${g ? `<p class="reveal">没有什么辩论社，要看的是你前后两次打的分。</p><div class="wide" id="me"></div><p class="lead">写过的那条动了 ${mine} 分，没写的三条平均动了 ${rest.toFixed(1)} 分。没写的三条是对照，看你随手打分会晃多少。</p>` : ""}<h3>2024 年，39 个实验室一起做</h3><div class="wide" id="lab"></div><p class="lead">${tag("data")} 让大学生替「涨学费」写好话。从 1.6 分升到 2.6 分，松动了，还是不赞成。最要紧的一条：自己选着写的，和被要求写的，动得一样多。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再做一次" : "先去写几句"}</button></div>`
  if (g) chart($("#me", host), ctx, (w) => pairs(w, SAY.map((n, i) => [n, g.pre[i], g.post[i], i === g.pick ? "b" : "soft"]), "四件事前后两次的分"))
  chart($("#lab", host), ctx, (w) => pairs(w, [["自己选着写好话", free.pre, free.post, "b"], ["被要求写好话", told.pre, told.post, "a"], ["写一篇不相干的", other.pre, other.post, "soft"]], "三组都升了一点：1.60 到 2.60，1.66 到 2.66，1.62 到 2.14"))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const sheet = (id, c) => part(id, (p) => { p.wash(block(-22, -28, 44, 56), c); p.ink(rect(-23, -29, 46, 58) + line(-14, -14, 14, -14) + line(-14, -2, 14, -2) + line(-14, 10, 6, 10), c + " bold"); p.raw(`<text class="m ${c}" x="0" y="-38">好话</text>`) })
  const lane = (k, y, c, name) => part("g" + k, (p) => { p.wash(disc(92, y - 34, 19, 42), c); man(p, 92, y + 10, 84, c + " bold"); p.ink(line(150, y + 10, 440, y + 10), "soft"); p.raw(`<text class="m soft" x="160" y="${y + 32}">不赞成</text><text class="m soft" x="430" y="${y + 32}">赞成</text>`) }) + part("m" + k, (p) => { p.wash(disc(0, 0, 11), c); p.ink(oval(0, 0, 11.6), c + " bold") }) + `<text class="m ${c}" id="t${k}" x="338" y="${y - 50}">${name}</text>`
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：心里别扭所以改口，或者看见自己写了就以为自己赞成">
  ${lane("A", 104, "a", "心里别扭，改口才舒服")}${lane("B", 244, "b", "看自己写了，就当自己赞成")}${sheet("sA", "a")}${sheet("sB", "b")}
  ${part("zig", (p) => p.ink(poly([-16, 0], [-8, -12], [0, 2], [8, -12], [16, 0]) + poly([-12, 14], [-5, 4], [3, 16], [12, 4]), "a fat"))}
  ${part("eye", (p) => { p.ink(curve([-20, 0], [0, -14], [20, 0]) + curve([-20, 0], [0, 14], [20, 0]) + oval(0, 0, 5), "b bold") })}
  ${["pA", "pB"].map((id) => part(id, (p) => { p.wash("M-18 -8H0V8H-18A8 8 0 0 1 -18 -8Z", "s"); p.ink(curve([-18, -9], [-28, 0], [-18, 9]) + line(-18, -9, 18, -9) + line(-18, 9, 18, 9) + curve([18, -9], [28, 0], [18, 9]) + line(0, -9, 0, 9), "bold") })).join("")}</svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const A = fade(t, 0.2), B = fade(t, 10.6), test = fade(t, 18.4), a = mix(t, 7, 9) - mix(t, 18.2, 19), b = mix(t, 14.4, 16.2) - mix(t, 18.2, 19) + mix(t, 22.6, 24)
  put(q, "gA", 0, 0, A); put(q, "gB", 0, 0, B); put(q, "sA", 176, 74, A * (1 - 0.7 * mix(t, 18.2, 19))); put(q, "sB", 176, 214, B * (1 - 0.7 * mix(t, 18.2, 19)))
  put(q, "mA", 226 + 92 * a, 114, A); put(q, "mB", 226 + 92 * b, 254, B)
  q("#tA").setAttribute("opacity", fade(t, 4).toFixed(3)); q("#tB").setAttribute("opacity", B.toFixed(3))
  put(q, "zig", 92 + 2.5 * Math.sin(t * 11), 16, fade(t, 4.4, 5, 8.2) + fade(t, 19.4, 20, 21.4)); put(q, "eye", 126, 168, fade(t, 12, 12.6, 18))
  put(q, "pA", 34, 60, test); put(q, "pB", 34, 200, test)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>嘴上说了，心里为什么跟着动？</h2><div id="film"></div>${fold("一块钱比二十块管用", `<p>1959 年，60 个学生先做了一小时极无聊的活，再去骗下一个人说「很有意思」。给一块钱的，后来真觉得还行，平均 1.35 分；给二十块的 −0.05，没骗人的 −0.45，满分是正负 5 分。</p><p>拿二十块的有理由：为了钱。拿一块的没有像样的理由，只好觉得「也许真的不无聊」。两种解释都讲得通这个结果。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "他本来不赞成，却写了一篇好话。过一会儿再问，他往赞成那边挪了。" }, { t: 3.8, cap: "第一种解释：写的和想的对不上，心里别扭。改不了写过的，只好改想法。" }, { t: 10.4, cap: "第二种解释：没有别扭。他像看别人一样看自己：我都这么写了，大概是有点赞成。" }, { t: 18, cap: "怎么分？先给一颗没有作用的药，骗他说「吃了会觉得紧张」。" }, { t: 20.8, cap: "第一种会把别扭算到药头上，不用改口。第二种照样会挪。" }, { t: 25.6, cap: "1974 年量出来：几乎不挪了，偏向第一种。只有 77 个男生，分成六组，每组十来个人。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  const E = contrast(free, other, N), C = contrast(free, told, N)
  let noise = 1, per = 17, tie = 60
  const three = (w) => { const H = 230, k = (w - 20) / 3, b = 172; return plot(w, H, L(10, b, w - 10, b) + [["自己选着写", free, "b"], ["被要求写", told, "a"], ["写不相干的", other, "off"]].map(([n, v, c], i) => `<rect class="bar ${c}" x="${10 + i * k + k * 0.2}" y="${b - v.move * 130}" width="${k * 0.6}" height="${v.move * 130}"/>` + T(10 + i * k + k / 2, b - v.move * 130 - 10, "+" + v.move.toFixed(2), "hand" + (c === "off" ? "" : " " + c)) + T(10 + i * k + k / 2, b + 24, n)).join("") + T(w - 10, 222, "平均升了几分", "soft", "end"), "升了 1.00、0.97、0.47") }
  const both = (w) => rows(w, [{ name: "写好话的作用", v: E.diff, lo: E.lo, hi: E.hi, c: "a", say: "0.53" }, { name: "「自己选」的作用", v: C.diff, lo: C.lo, hi: C.hi, c: "b", say: "0.03" }], { min: -0.4, max: 1, ticks: [-0.4, 0, 0.4, 0.8], show: (v) => v, axis: "多升几分", label: "写好话的作用 0.53，自己选的作用 0.03，区间碰到 0" })
  const floor = (w) => { const f = floorRise(noise, 8000); return rows(w, [{ name: "第一次打分，挑出 1 到 3 分的人", v: f.pre, c: "soft", say: f.pre.toFixed(2) }, { name: "什么都没做，再打一次", v: f.post, c: "b", say: f.post.toFixed(2) }], { min: 1, max: 5, ticks: [1, 2, 3, 4, 5], show: (v) => v, axis: "赞成几分", label: `从 ${f.pre.toFixed(2)} 到 ${f.post.toFixed(2)}，人没有变` }) }
  const see = (w) => { const H = 236, l = 46, r = w - 16, b = 182, x = (n) => l + (n / 120) * (r - l), y = (v) => 14 + (1 - v) * (b - 14), ns = Array.from({ length: 60 }, (_, i) => 2 + i * 2); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end")).join("") + [0, 40, 80, 120].map((n) => T(x(n), b + 22, n, "soft", n === 120 ? "end" : "middle")).join("") + T(r, 228, "每组几个人", "soft", "end") + L(l, y(0.8), r, y(0.8), "soft dash") + P(ns.map((n) => [x(n), y(power(0.43, n))]), "a bold") + D(x(per), y(power(0.43, per)), 8, "b") + T(Math.min(w - 80, x(per) + 12), y(power(0.43, per)) + 26, pct(power(0.43, per), 0), "hand b xl", "start"), `每组 ${per} 人，看得见的机会 ${pct(power(0.43, per), 0)}`) }
  const pick = (w) => { const s = selfPick(tie / 100); return rows(w, [{ name: "说「我是自愿的」那些人", v: s.hi, c: "b", say: "+" + s.hi.toFixed(2) }, { name: "说「我是被要求的」那些人", v: s.lo, c: "a", say: "+" + s.lo.toFixed(2) }], { min: 0, max: 2, ticks: [0, 0.5, 1, 1.5, 2], show: (v) => v, axis: "升了几分", label: `自愿 ${s.hi.toFixed(2)}，被要求 ${s.lo.toFixed(2)}` }) }
  const figure = (w, i) => [three, both, floor, see, pick, pick][i](w)
  const steps = [
    { f: "三组，才分得开两件事", s: `${tag("data")} 写不相干的那组也升了 0.47。只看「写前写后」，会把这 0.47 也算成写好话的功劳。` },
    { f: "1.00 − 0.47 = 0.53，1.00 − 0.97 = 0.03", s: `${tag("math")} 误差 = √(散布₁² ÷ 人数 + 散布₂² ÷ 人数)。写好话的作用是误差的 ${E.z.toFixed(1)} 倍，站得很稳。「自己选」的作用只有 0.03，区间从 −0.14 到 0.20，看不出来。每组人数按平均分算的，约 908 人。` },
    { f: "什么都没做，为什么也会升", s: "大家一开始都在最低分附近，往下没地方去，只能往上弹。专挑打分低的人，第二次也会自己回来一点。你刚才那条也是专挑最低的，所以要和没写的三条比。", side: slide("f", "打分时手有多晃", 0, 2, 0.1, 1, "1.0") },
    { f: "每组 17 人，四次里看见一次", s: `${tag("data")} 早年这类实验平均每组 17 人。就算真有 0.43 那么大，这么少的人也只有两成多的机会看得见。可是发表的多半都说看见了，说明没看见的没拿出来。`, side: slide("p", "每组几个人", 5, 120, 1, 17) },
    { f: "按「自己说的」来分组，行不行？", s: "有人把 2024 年的数据重算：说自己是自愿的那些人，才变了。可是谁觉得自愿，不是抽签定的。下面的程序里，自愿一点作用也没有，只是随和的人既爱说自愿、又容易改口，照样分出高低。", side: slide("k", "随和和说自愿，牵连多紧", 0, 90, 5, 60, "60%") },
    { f: "现在还在争什么", s: `${tag("open")} 一边说「自己选」没用，理论的关键塌了；另一边说，被要求的那组也觉得自己挺自由，两组根本没拉开。做重做的人答：拉开了 0.77，要是还不够，得先说清多大才够。` },
  ]
  host.innerHTML = `<h2>少一组对照，就会算错功劳</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "f", (v) => { noise = v; redraw() }, (v) => v.toFixed(1)); drag(host, "p", (v) => { per = v; redraw() }); drag(host, "k", (v) => { tie = v; redraw() }, (v) => v + "%")
  exercise($("#ex", host), { q: "写好话的一组升了 1.2 分，写不相干的一组升了 0.5 分。写好话本身让人升了几分？", unit: "分", ok: (v) => Math.abs(v - 0.7) < 0.001, right: "两组都有的 0.5 要先减掉。", wrong: "用写好话那组，减去写不相干那组。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>写了会变，站得住；「自己选」那一半，没有</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("gone")}<div><p>${tag("data")} 2024 年，39 个实验室、19 个国家，4898 人。写反方的话，比写不相干的话多变了 0.32 个散布。</p><p>可是理论最看重的一条，是「自己选的才会别扭」。自己选和被要求，只差 0.02。</p></div></div><p class="lead">章盖在「自己选才变」这一半上。「写着写着就松动」这一半还在。</p>${src(["Vaidis 等 2024，读了全文的大部分。有前后两次打分的是 2724 人。效应大小和区间是用文里的平均数和散布自己算的。", "Sleegers 等 2024，作者的回应，读了全文。104 项老研究，平均每组 17 人。", "Pauer、Linne 和 Erb 2024，只读了摘要。Harmon-Jones 夫妇的意见，看的是作者回应里的转述。", "Festinger 和 Carlsmith 1959，读了全文，表是图片，数字来自正文。", "Zanna 和 Cooper 1974，77 人，只读了摘要。"])}`
  chart($("#ev", host), ctx, (w) => { const E = contrast(free, other, N), C = contrast(free, told, N); return rows(w, [{ name: "以前以为的「自己选」", v: 0.43, c: "soft", say: "0.43" }, { name: "2024 年，「自己选」", v: C.d, lo: C.dlo, hi: C.dhi, c: "b", say: "0.02" }, { name: "2024 年，写反方的话", v: E.d, lo: E.dlo, hi: E.dhi, c: "a", say: "0.32" }], { min: -0.2, max: 0.8, ticks: [-0.2, 0, 0.2, 0.4, 0.6], show: (v) => v, axis: "效应大小", label: "以前 0.43，2024 年自己选 0.02，写反方 0.32" }) })
}

export default {
  id: "said",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "吵不下去时，替对方写三句", art: (p) => { man(p, 80, 206, 112, "a bold"); p.wash(disc(80, 146, 25, 56), "a"); man(p, 400, 206, 112, "b bold"); p.wash(disc(400, 146, 25, 56), "b"); p.wash(block(186, 54, 108, 120), "b"); p.ink(rect(184, 52, 112, 124), "bold"); [0, 1, 2].forEach((i) => { p.ink(oval(204, 82 + i * 32, 5), "b bold"); p.ink(line(220, 82 + i * 32, 280, 81 + i * 32), "b") }); p.ink(arrow([108, 126], [140, 100], [176, 106]), "a bold"); p.ink(line(30, 210, 450, 210), "soft") }, text: "和人争到僵住，先放下，替他写三句最好的理由，写到他自己会点头。多半不会改投他，可是会没那么死。", note: "写反方的话会让人松动，有大样本支持。用在吵架上管不管用，没有单独查。", ask: "2024 年的大重做里，哪一半站住了，哪一半没有？为什么要有写不相干的那一组？", ans: "写反方的话确实让人松动；「自己选的才变」没有出现。不相干那组也会升一点，不减掉，就会把自然的回升也算成写的功劳。" },
}
