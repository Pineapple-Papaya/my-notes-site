// 二十四种果酱
import { more, JAM, search, enough } from "./lay.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "jam")
const ALL = ["草莓", "蓝莓", "橙子", "苹果", "桃子", "菠萝", "葡萄", "樱桃", "芒果", "山楂", "无花果", "梨", "柚子", "柠檬", "荔枝", "杏子", "李子", "黑加仑", "桂花", "玫瑰", "姜", "西瓜皮", "树莓", "哈密瓜"]
const jar = (p, x, y, w, h, c) => { p.wash(block(x, y, w, h), c); p.ink(rect(x, y, w, h), c + " bold"); p.ink(rect(x + 3, y - 7, w - 6, 7), c) }
const FEEL = ["不太满意", "还行", "满意", "很满意"]

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  if (!now) { const o = [...ALL]; for (let i = 23; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[o[i], o[j]] = [o[j], o[i]] } now = { first: Math.random() < 0.5 ? 6 : 24, o, got: [], pick: null } }
  const k = now.got.length, n = k ? 30 - now.first : now.first, list = n === 6 ? now.o.slice(0, 6) : now.o, t0 = performance.now()
  if (now.pick) return feel(host, ctx)
  host.innerHTML = `<h2 tabindex="-1">${n === 6 ? "六" : "二十四"}种果酱，挑一瓶带走</h2><ul class="shelf n${n}">${list.map((s, i) => `<li><button type="button" data-s="${s}" class="${i % 2 ? "b" : "a"}">${s}</button></li>`).join("")}</ul><p class="mark">第 ${k + 1} 轮，一共 2 轮</p><p class="note">照平常的样子挑，不用赶。果酱是画的。</p>`
  $$("[data-s]", host).forEach((b) => (b.onclick = () => { now.pick = { n, s: b.dataset.s, t: Math.round((performance.now() - t0) / 100) / 10 }; feel(host, ctx); $("h2", host).focus({ preventScroll: true }) }))
}
function feel(host, ctx) {
  const { n, s } = now.pick
  host.innerHTML = `<h2 tabindex="-1">你挑了${s}，满意吗？</h2><div class="row mid" role="group" aria-label="满意吗">${FEEL.map((f, i) => `<button type="button" data-f="${i}">${f}</button>`).join("")}</div><p class="mark">${n === 6 ? "六" : "二十四"}种里挑的</p>`
  $$("[data-f]", host).forEach((b) => (b.onclick = () => { now.got.push({ ...now.pick, f: +b.dataset.f }); now.pick = null; if (now.got.length < 2) { step1(host, ctx); $("h2", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "jam", at: new Date().toISOString(), got: now.got }); now = null; ctx.go(2) } }))
}

// ---------- 2 你的结果 ----------
function funnel(w) { // 老实验：路过、停下、买
  const l = 14, r = w - 14, W = r - l, row = (y, name, q) => T(l, y - 8, `${name}：停下 ${q.stop}，买 ${q.buy}`, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="34"/><rect class="bar aw" x="${l}" y="${y}" width="${((q.stop / q.pass) * W).toFixed(1)}" height="34"/><rect class="bar b" x="${l}" y="${y}" width="${Math.max(3, (q.buy / q.pass) * W).toFixed(1)}" height="34"/>`
  return plot(w, 182, row(32, `二十四种，路过 ${JAM.big.pass}`, JAM.big) + row(108, `六种，路过 ${JAM.small.pass}`, JAM.small) + T(l, 172, "橙：买了　浅绿：停下来看", "soft", "start"), "二十四种：路过 242 人，停下 145 人，买的 4 人；六种：路过 260 人，停下 104 人，买的 31 人")
}
function step2(host, ctx) {
  const g = runs().at(-1)?.got, six = g?.find((q) => q.n === 6), lots = g?.find((q) => q.n === 24)
  const word = !g ? "" : lots.f < six.f ? "你在六种里挑的更满意。" : lots.f > six.f ? "你在二十四种里挑的更满意，多几种对你是好事。" : "两次一样满意，种类多少没影响你。"
  host.innerHTML = `<h2>${g ? (lots.t > six.t * 1.3 ? "二十四种，你挑得慢一些" : "种类多了，你没有慢下来") : "有名的果酱桌：看的多，买的少"}</h2>${g ? `<div class="trio facts pairs"><div><b class="a">${six.t} 秒</b><p>六种里挑了${six.s}，${FEEL[six.f]}</p></div><div><b class="b">${lots.t} 秒</b><p>二十四种里挑了${lots.s}，${FEEL[lots.f]}</p></div></div><p class="lead">${word}只有两次，先后也会有影响，看个样子就好。</p>` : ""}<div class="wide" id="c"></div><p class="lead">${tag("data")} 2000 年，美国一家超市的试吃桌，两个星期六。摆二十四种，停下来的人多，买的只有 4 个；摆六种，买的有 31 个。这张图后来出了名，常被讲成「选项越少越好卖」。再往下看，会发现没这么简单。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再挑一次" : "先去挑一挑"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, funnel)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((z) => z.id !== "jam"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：比不过来。第二种：怕错过更好的。最后先定一条线再看">
  ${part("sh", (p) => { for (let i = 0; i < 18; i++) jar(p, 200 + (i % 6) * 42, 66 + Math.floor(i / 6) * 62, 28, 34, i % 3 ? "a" : "b"); [104, 166, 228].forEach((y) => p.ink(line(190, y, 452, y), "bold")) })}
  ${part("mn", (p) => man(p, 90, 250, 112, "a bold"))}
  ${part("sw", (p) => p.ink(curve([62, 96], [74, 78], [94, 84], [90, 104], [72, 106], [70, 92], [84, 90]), "a bold"))}<text class="m a" id="a1" x="96" y="60">比到第几瓶了？</text>
  ${part("jr", (p) => jar(p, 118, 196, 32, 38, "b"))}<text class="m b" id="b1" x="96" y="60">会不会有更好的</text><text class="m" id="b2" x="320" y="274">没挑的那些，还在眼前</text>
  ${part("ln", (p) => { p.wash(block(196, 56, 86, 176), "cover"); p.ink(line(196, 48, 452, 48), "b fat"); p.ink(rect(196, 60, 86, 50), "b fat") })}<text class="m" id="c1" x="320" y="34">先说好：酸一点、没籽的就行</text><text class="m b" id="c2" x="320" y="274">看到第一瓶合适的，就停</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = fade(t, 2, 2.6, 9.4), B = fade(t, 10.6, 11.2, 18), C = fade(t, 19)
  put(q, "sh", 0, 0, 1); put(q, "mn", 0, 0, 1); put(q, "sw", 0, 0, A); op("a1", A); put(q, "jr", 0, 0, fade(t, 10.6)); op("b1", B); op("b2", B * fade(t, 13.4)); put(q, "ln", 0, 0, 0); op("c1", C); op("c2", C * fade(t, 21.6))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是比不过来，还是怕错过更好的？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>把二十四种按酸甜排好，或者先帮人筛掉一半。要是比不过来，这一理就轻松了。</p><p>告诉人「不喜欢可以换」。要是怕挑错，这句话就管用，比不比得过来倒没变。</p><p>${tag("data")} 2015 年的汇总说，难不难比、急不急着定、知不知道自己要什么、是不是非得现在选，这四样都会改变结果。头两样靠近第一种，后两样靠近第二种，分法是我加的。</p>`)}`
  player($("#film", host), ctx, { dur: 27, svg: film(), tick: pose, marks: [{ t: 0, cap: "架子上一大排，都不错。" }, { t: 2, cap: "第一种解释：要比的太多，脑子装不下，干脆不挑了。" }, { t: 10.2, cap: "第二种解释：挑了一瓶，心里还惦记没挑的。" }, { t: 18.6, cap: "一个办法：先定一条「够好就行」的线，再去看。" }, { t: 22.6, cap: "看到合格的就停。要比的少了，也没什么可惦记。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let p = 0.12, c = 0.01
  const pc = (v, d = 0) => `${(v * 100).toFixed(d)}%`
  const base = (w) => rows(w, [{ name: "二十四种，停下的 145 人里买的", v: 4 / 145, c: "b", say: "3%" }, { name: "六种，停下的 104 人里买的", v: 31 / 104, c: "a", say: "30%" }, { name: "二十四种，路过的 242 人里买的", v: 4 / 242, c: "b", say: "1.7%" }, { name: "六种，路过的 260 人里买的", v: 31 / 260, c: "a", say: "12%" }], { min: 0, max: 0.5, ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], axis: "买的人", label: "停下的里 3% 对 30%，路过的里 1.7% 对 12%" })
  const should = (w) => { const l = 44, r = w - 20, b = 176, x = (v) => l + ((v - 6) / 18) * (r - l), y = (v) => b - v * 158, v = more(p, 4); return plot(w, 240, L(l, y(1), l, b) + L(l, b, r, b) + [0, 0.5, 1].map((u) => T(l - 6, y(u) + 5, u * 100 + "%", "soft", "end")).join("") + P(Array.from({ length: 37 }, (_, i) => [x(6 + i / 2), y(more(p, (6 + i / 2) / 6))]), "a bold") + L(x(6), y(p), x(24), y(p), "soft dash") + D(x(6), y(p), 7, "a") + D(x(24), y(v), 8, "b") + [6, 12, 18, 24].map((u) => T(x(u), b + 20, u, "soft", u === 24 ? "end" : "middle")).join("") + T(r, b + 42, "摆几种", "soft", "end") + T(l, 232, `照理该有 ${pc(v)}`, "hand b xl", "start"), `六种能让 ${pc(p)} 的人找到想要的，二十四种照理该有 ${pc(v)}`) }
  const tired = (w) => { const l = 44, r = w - 20, b = 176, x = (v) => l + ((v - 1) / 23) * (r - l), lo = -0.2, y = (v) => b - ((v - lo) / (1 - lo)) * 160, n = enough(c, 24); return plot(w, 240, L(l, y(1), l, b) + L(l, y(0), r, y(0), "soft") + [0, 0.5, 1].map((u) => T(l - 6, y(u) + 5, u, "soft", "end")).join("") + P(Array.from({ length: 47 }, (_, i) => { const u = 1 + i / 2; return [x(u), y(u / (u + 1))] }), "soft dash") + P(Array.from({ length: 47 }, (_, i) => { const u = 1 + i / 2; return [x(u), clamp(y(search(u, c)), 6, b)] }), "a bold") + D(x(n), y(search(n, c)), 8, "b") + [1, 6, 12, 24].map((u) => T(x(u), b + 20, u, "soft", u === 24 ? "end" : "middle")).join("") + T(r, b + 42, "看几种", "soft", "end") + T(l, 232, `看 ${n} 种最划算`, "hand b xl", "start"), `每多看一种花 ${c}，看 ${n} 种最划算`) }
  const strict = (w) => rows(w, [{ name: "13 样里，还是要默认那样的人", v: 0.22, c: "b" }, { name: "照理最多有几成", v: 0.114, c: "a", say: "11%" }], { min: 0, max: 0.5, ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], axis: "什么也没挑的人", label: "22%，照理最多 11%" })
  const none = (w) => { const l = 14, r = w - 14, x = (v) => l + ((v + 1) / 2) * (r - l); return plot(w, 180, L(l, 96, r, 96) + L(x(0), 26, x(0), 102, "soft dash") + D(x(0), 96, 9, "a") + T(x(0), 22, "50 个实验平均：几乎是 0", "hand a") + T(l, 122, "多了反而差", "soft", "start") + T(r, 122, "多了更好", "soft", "end") + P([[x(-0.7), 70], [x(0.7), 70]], "b bold") + L(x(-0.7), 64, x(-0.7), 76, "b bold") + L(x(0.7), 64, x(0.7), 76, "b bold") + T(w / 2, 160, "两边都有，散得很开（宽度是示意）", "soft"), "50 个实验平均几乎是 0，两边都有") }
  const figs = [base, should, tired, none, strict, strict]
  const steps = [
    { f: "先看拿谁当底", s: `${tag("data")} 平常讲的 3% 对 30%，是停下来的人里买的。可是二十四种的桌子停下来的人本来就多，这两群人不一样。拿全部路过的人当底，是 1.7% 对 12%。还是差很多，只是底要先对齐。` },
    { f: "有 24 种 = 1 − (1 − 有 6 种)<sup>4</sup>", s: `${tag("math")} 换个对照。六种就能让 12% 的人找到想要的，二十四种等于四个六种，照理该有 40%。所以就算两张桌子卖得一样多，也可能已经挑花眼了。这里假设四组口味互不相干，真的果酱不会这么干净。`, side: slide("p", "六种里能找到的", 0.02, 0.4, 0.01, 0.12, "12%") },
    { f: `净赚 = ${frac("n", "n + 1")} − c × n，最好看到 √(1/c) − 1 种`, s: `${tag("math")} 另一种算法：每看一种都要花点力气 c。看 n 种，最合心的那个平均是 n ÷ (n + 1)，涨得越来越慢；力气却一种一份地加。求导，停在 √(1/c) − 1。看一种花 0.01，看 9 种就够。这样看，不看完二十四种是会算账，不是脑子不够用。`, side: slide("c", "看一种花多少力气", 0.002, 0.08, 0.002, 0.01, "0.010") },
    { f: "50 个实验放在一起，平均是零", s: `${tag("data")} 2010 年的汇总，50 个实验，5036 人。平均几乎是 0，可是每个差得很远，有的多了更糟，有的多了更好。2015 年的另一篇说，要看四件事，上一步讲过。` },
    { f: "用更严的对照，又看到了", s: `${tag("data")} 1832 个人，从十几样里挑，每样值几点要自己加出来。摆 13 样时，22% 的人还是要默认的那样。照他们在小组里的挑法来推，最多该有 11%。多出来的，就像是挑花了眼。` },
    { f: "现在还不清楚的", s: `${tag("open")} 同一份数据，拿平常的办法去比，方向是反的：多了更好。换成严的对照，才看到挑花眼。只用一半的数据再算，结果又没那么肯定了。该拿什么当对照，还没说定。` },
  ]
  host.innerHTML = `<h2>换一个对照，结论就变</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "p", (v) => { p = v; redraw() }, pc); drag(host, "c", (v) => { c = v; redraw() }, (v) => v.toFixed(3))
  exercise($("#ex", host), { q: "六种能让 10% 的人找到想要的。照同样的算法，十八种该有百分之几？", unit: "%", ok: (v) => Math.abs(v - 27.1) < 0.3 || Math.abs(v - 0.271) < 0.003, right: "1 − 0.9³ = 27.1%。", wrong: "十八种是三个六种，先算三组都没有的机会。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>有时会挑花眼，平均下来看不出</h2><div class="verdict">${stamp("redo")}<div><p><b>「选项越多，买的人越少」</b></p><p>${tag("data")} 五十个实验平均几乎是零。果酱桌只是其中一次，还只有两个星期六。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「选项多，会挑花眼」</b></p><p>${tag("data")} 难比、急着定、不知道自己要什么、非得现在选的时候，容易有。</p></div></div><p class="lead">把选项减少，也分帮忙和坑人：筛掉重样的是帮忙；只留下赚得多的，还说是替你省心，就不是了。</p>${src(["Iyengar 和 Lepper 2000，果酱那个实验，人数是原文的。", "Scheibehenne 等 2010，50 个实验，只读了摘要。", "Chernev 等 2015，读的是学校写的介绍，四样条件来自那里。", "Dean、Ravindran 和 Stoye，1832 人，读的是稿子。", "二十四种照理该有几成、看几种最划算，是我算的，都假设得很简单。"])}`
}

export default {
  id: "jam",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "选项太多，先定一条「够好就行」的线", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 90, 204, 116, "a bold");[[180, 40], [226, 74], [272, 52], [318, 118], [364, 66], [410, 90]].forEach(([x, h], i) => { const on = i === 3; p.wash(block(x, 206 - h, 32, h), on ? "b" : i > 3 ? "s" : "a"); p.ink(rect(x, 206 - h, 32, h), on ? "b bold" : i > 3 ? "soft" : "a") }); p.ink(line(166, 108, 452, 108), "b fat"); p.text(236, 92, "够好就行", "m b") }, text: "租房、买鞋、选课，看以前先写三条非有不可的。看到第一个三条都有的，就可以停。后面也许还有更好的，可是找它也要花力气。", note: "例子是我举的。大事可以多看几个，线定高一点就行。", ask: "六种能让 12% 的人找到想要的，二十四种照理该有几成？为什么说卖得一样多也可能已经挑花眼？", ans: "1 − 0.88⁴ ≈ 40%。选项多了，找到想要的机会本来该大很多。只卖得一样多，说明有些人看花了眼没挑。" },
}
