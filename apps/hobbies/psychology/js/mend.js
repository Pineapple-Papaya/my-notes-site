// 怎样真的少犯，还有最后一屏
import { lift, drawer, thin } from "./after.js"
import { close } from "./end.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "mend" && Array.isArray(r.c) && r.c.length === 6 && r.c.every((v) => Number.isInteger(v) && v >= 0) && r.c.reduce((a, b) => a + b, 0) === 10)
// 六样办法。way：1 少了，0 看不出，-1 反而多了。thick：证据多厚，三格里几格（我定的）
const SIX = [
  ["多装灯", 1, "约 14%", 2, "抽过签的只有一次。普通的灯，有的地方两年就淡了。", (p) => { p.wash("M66 20L88 20L108 78L46 78Z", "lamp"); p.ink(line(44, 80, 44, 14) + line(44, 14, 72, 14), "bold"); p.ink(line(24, 80, 124, 80)) }],
  ["判得更久", 2, "刑期长一成，约少 0.6%", 2, "没有抽签，是靠别的办法比出来的。", (p) => { p.ink(rect(40, 12, 70, 68), "bold"); [52, 64, 76, 88, 100].forEach((x) => p.ink(line(x, 12, x, 80))) }],
  ["带去监狱看看", -1, "40 个变 53 个", 2, "九次抽签，946 人。去过的更糟。", (p) => { [40, 64].forEach((x) => man(p, x, 80, 42, "a")); p.ink(rect(92, 22, 36, 58), "bold"); p.ink(line(104, 22, 104, 80) + line(116, 22, 116, 80)) }],
  ["盯住最挤的街", 1, "8% 到 16%", 3, "六十次比较，好些抽过签。多半没搬去隔壁。", (p) => { [0, 1, 2, 3, 4, 5].forEach((i) => { const x = 34 + (i % 3) * 30, y = 14 + Math.floor(i / 3) * 34; if (i === 1) p.wash(block(x, y, 25, 28), "b"); p.ink(rect(x, y, 25, 28), i === 1 ? "b bold" : "soft") }) }],
  ["教人先停一停", 1, "28% 到 35%", 2, "抽过签，两千多人两次。课停了就淡了，做大以后也分不清。", (p) => { p.ink(oval(76, 48, 30), "a bold"); p.ink(line(76, 48, 76, 28) + line(76, 48, 90, 56), "b bold") }],
  ["出狱前的心理课", 0, "50 个变 47 个", 3, "29 次抽签，9443 人。小的研究说很灵，只看大的就说不准了。", (p) => { man(p, 48, 80, 58, "a"); man(p, 106, 80, 58, "b"); p.ink(curve([62, 34], [77, 22], [92, 34]), "bold") }],
]
const pic = (i) => draw(152, 90, SIX[i][5], { s: 20 + i })

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { c: [0, 0, 0, 0, 0, 0] }
  host.innerHTML = `<h2>想让一个地方的事变少，你信哪几样？</h2><p class="lead">十枚硬币。越信哪一样，就多放几枚，可以不放。</p><div class="six9">${SIX.map(([n], i) => `<div>${pic(i)}<b>${n}</b><p><button type="button" data-i="${i}" data-d="-1" aria-label="${n}，拿走一枚">−</button><output id="c${i}">0</output><button type="button" data-i="${i}" data-d="1" aria-label="${n}，放一枚">+</button></p></div>`).join("")}</div><p class="mark" id="n" aria-live="polite"></p><div class="row mid"><button type="button" class="main" id="ok">放好了</button></div>`
  const tell = () => { const left = 10 - now.c.reduce((a, b) => a + b, 0); now.c.forEach((v, i) => ($("#c" + i, host).textContent = v)); $$("[data-i]", host).forEach((b) => (b.disabled = b.dataset.d > 0 ? !left : !now.c[+b.dataset.i])); $("#n", host).textContent = left ? `还有 ${left} 枚` : "十枚都放好了"; $("#ok", host).disabled = !!left }
  $$("[data-i]", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i, v = now.c[i] + +b.dataset.d; if (v < 0 || (+b.dataset.d > 0 && now.c.reduce((a, x) => a + x, 0) >= 10)) return; now.c[i] = v; tell(); if (b.disabled) (+b.dataset.d > 0 && !$("#ok", host).disabled ? $("#ok", host) : $(`[data-i="${i}"]:not(:disabled)`, host))?.focus() }))
  $("#ok", host).onclick = () => { addRun(S, save, { id: "mend", at: new Date().toISOString(), c: now.c }); now = null; ctx.go(2) }
  tell()
}

// ---------- 2 你的结果 ----------
const WAY = { 1: ["少了", "a"], 0: ["说不准", "soft"], 2: ["几乎没少", "soft"], "-1": ["反而多了", "b"] }
const brick = (n) => `<span class="thick9" role="img" aria-label="证据 ${n} 格，共 3 格">${[0, 1, 2].map((i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`
function step2(host, ctx) {
  const g = runs().at(-1)
  host.innerHTML = `<h2>${g ? "你信的，和量出来的" : "有的少了，有的说不准，有一样反而多了"}</h2><ul class="way9">${SIX.map(([n, w, s, k, say], i) => `<li>${pic(i)}<div><p><b>${n}</b>${g ? `<span class="coin9">${"<i></i>".repeat(g.c[i])}<em>你放了 ${g.c[i]} 枚</em></span>` : ""}</p><p><strong class="${WAY[w][1]}">${WAY[w][0]}</strong> ${s}</p><p>证据 ${brick(k)}</p>${fold("这么说，凭什么", `<p>${say}</p>`)}</div></li>`).join("")}</ul><p class="note">「证据」那三格是我按有没有抽签、重做过几次定的，不是算出来的。六样量的东西不一样，有的数一条街的事，有的数一个人后来怎么样，所以不能拿来排名，也没有总分。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "重新放" : "先去放十枚硬币"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((z) => (z.runs = z.runs.filter((x) => x.id !== "mend"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：学会了把火气压下去。另一种：多出几秒，先看清楚眼前是怎么回事">
  ${part("ball", (p) => { man(p, 130, 226, 116, "a bold"); man(p, 350, 226, 116, "b bold"); p.wash(disc(312, 168, 17), "b"); p.ink(oval(312, 168, 18), "b bold") })}${part("say", (p) => { p.ink(rect(40, 26, 400, 46), "bold"); p.text(240, 56, "三十秒，把他手里的球拿过来", "m") })}
  ${part("hot", (p) => { p.ink(rect(216, 60, 48, 150), "bold"); p.ink(line(264, 90, 276, 90) + line(264, 130, 276, 130) + line(264, 170, 276, 170)) })}${part("fire", (p) => { p.wash(block(220, 64, 40, 142), "b") })}${part("cool", (p) => { p.wash(block(220, 160, 40, 46), "b") })}
  ${part("clock", (p) => { p.ink(oval(116, 142, 54), "bold"); p.ink(line(116, 142, 116, 104) + line(116, 142, 142, 156), "b bold"); p.text(116, 226, "多几秒", "m b") })}${part("think", (p) => { p.ink(oval(330, 132, 112, 58), "a bold"); p.ink(oval(216, 178, 8) + oval(198, 192, 5), "a"); p.text(330, 126, "他是故意的，", "m a"); p.text(330, 154, "还是没看见我？", "m a") })}
  ${part("data", (p) => { p.wash(block(120, 176, 70, 50), "a"); p.ink(rect(120, 176, 70, 50), "a bold"); p.text(155, 250, "没上课的", "m a"); p.wash(block(290, 136, 70, 90), "b"); p.ink(rect(290, 136, 70, 90), "b bold"); p.text(325, 250, "上过课的", "m b"); p.text(240, 78, "想了多久才出手", "m") })}<text class="m" id="k" x="240" y="288"></text></svg>`
function pose(t, q) {
  const A = fade(t, 0, 0.6, 7), H = fade(t, 8, 8.6, 13), B = fade(t, 14, 14.6, 20), C = fade(t, 21, 21.6), c = fade(t, 10, 11.6)
  put(q, "ball", 0, 0, A); put(q, "say", 0, 0, A); put(q, "hot", 0, 0, H); put(q, "fire", 0, 0, H * (1 - c)); put(q, "cool", 0, 0, H * c); put(q, "clock", 0, 0, B); put(q, "think", 0, 0, B * fade(t, 15.8, 16.4)); put(q, "data", 0, 0, C)
  q("#k").textContent = t > 3.6 && t < 7 ? "多半直接抢，没人想到开口要" : t > 11 && t < 13 ? "火气压下去了" : t > 22.4 ? "长了八成：更像第二种" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是脾气变好了，还是多想了几秒？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>芝加哥给中学男生开了一门课，每周一次。开头就玩抢球：多半动手抢，后来老师才问，怎么没人说一句「能给我吗」。</p><p>研究的人让学生玩一个会惹人生气的小游戏。要是学会的是「压住火气」，上过课的人就该更少报复。要是学会的是「多看一眼」，就该想得更久。</p><p>${tag("data")} 上过课的人，多想了八成的时间才出手，报复的多少却差不多。这更像第二种。</p><p>${tag("open")} 只试过这一个游戏。</p>`)}`
  player($("#film", host), ctx, { dur: 26, svg: film(), tick: pose, marks: [{ t: 0, cap: "芝加哥一门课的第一节：抢球。" }, { t: 7.8, cap: "第一种解释：学会了把火气压下去。" }, { t: 13.8, cap: "第二种解释：多出几秒，先看清楚眼前是怎么回事。" }, { t: 20.8, cap: "怎么分？看他们变得更客气，还是想得更久。" }] })
}

// ---------- 4 再深一层 ----------
const p72 = lift(0.5, 0.72), p87 = lift(0.5, 0.87), NS = [25, 50, 100, 200, 500, 1000, 3000]
function step4(host, ctx) {
  let n = 0, take = 31
  const big = (w) => rows(w, [{ name: "没上课", v: 0.5, c: "soft", say: "50%" }, { name: "29 次全算上", v: p72, lo: lift(0.5, 0.56), hi: lift(0.5, 0.92), c: "b", say: pct(p72) }, { name: "只算 14 次大的", v: p87, lo: lift(0.5, 0.68), hi: lift(0.5, 1.11), c: "a", say: pct(p87) }], { min: 0.3, max: 0.7, ticks: [0.3, 0.4, 0.5, 0.6], axis: "后来又犯事的", label: `全算 ${pct(p72)}，只算大的 ${pct(p87)}，范围 40.5% 到 52.6%` })
  const box = (w) => { const l = 40, r = w - 20, b = 176, x = (i) => l + 6 + (i / (NS.length - 1)) * (r - l - 6), y = (v) => b - ((v - 0.4) / 0.11) * 146, V = NS.map((m) => drawer(m)); return plot(w, 264, [0.4, 0.45, 0.5].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end") + L(l, y(v), r, y(v), "off")).join("") + L(l, b, r, b) + L(l, y(p87), r, y(p87), "a bold") + T(r, y(p87) - 9, "真的：46.5%", "hand a", "end") + P(V.map((v, i) => [x(i), y(v.told)]), "b bold") + D(x(n), y(V[n].told), 8, "b") + NS.map((m, i) => (i % 2 ? "" : T(x(i), b + 21, m, "soft", i === 6 ? "end" : "middle"))).join("") + T(w / 2, 230, `登出来的平均：${pct(V[n].told)}`, "hand xl b") + T(w / 2, 256, `每组 ${NS[n]} 个人`, "soft"), `每组 ${NS[n]} 人：登出来 ${pct(V[n].told)}`) }
  const water = (w) => { const v = thin(take / 100), W = Math.min(w - 20, 400), x0 = (w - W) / 2, s = W / 20, q = s * 0.74; return plot(w, 246, T(w / 2, 22, "抽中的一百个人", "hand") + Array.from({ length: 100 }, (_, i) => `<rect class="bar ${i < take ? "a" : "off"}" x="${(x0 + (i % 20) * s).toFixed(1)}" y="${(36 + Math.floor(i / 20) * s).toFixed(1)}" width="${q.toFixed(1)}" height="${q.toFixed(1)}"/>`).join("") + T(w / 2, 178, `人数要到 ${v.times.toFixed(1)} 倍`, "hand xl b") + T(w / 2, 208, `${take} 个真的来了，摊到每个人：少 ${pct(v.each, 0)}`, "hand") + T(w / 2, 236, "和「来一半」时看得一样清楚", "soft"), `来了 ${take}%：摊薄成 ${pct(v.each, 1)}，人数要 ${v.times.toFixed(1)} 倍`) }
  const bam = (w) => rows(w, [{ name: "第一次，被抓", v: 0.28, c: "a", say: "少 28%" }, { name: "第二次，被抓", v: 0.35, c: "a", say: "少 35%" }, { name: "第一次，动手的事", v: 0.45, c: "b", say: "少 45%" }, { name: "第二次，动手的事", v: 0.5, c: "b", say: "少 50%" }], { max: 0.8, ticks: [0, 0.2, 0.4, 0.6, 0.8], axis: "少了几成", label: "被抓少 28%、35%；动手的少 45%、50%" })
  const after = (w) => plot(w, 236, [["芝加哥，课停了一年", "看不出了", "soft"], ["芝加哥，做大到 2367 人", "分不清", "soft"], ["利比里亚，十年以后", "课加现金：约少一半", "b"]].map(([a, s, c], i) => { const y = 32 + i * 72; return T(14, y, a, "hand", "start") + T(14, y + 28, s, "hand xl " + c, "start") + L(14, y + 42, w - 14, y + 42, "off") }).join(""), "芝加哥课停了看不出，做大分不清；利比里亚十年后约少一半")
  const ask = (w) => plot(w, 226, [["来的人变少了", "31%，原来约 50%"], ["换了一批人", "更小，更少被抓过"], ["老师换了，味道变了", "没量过"]].map(([a, s], i) => { const y = 32 + i * 68; return T(14, y, a, "hand", "start") + T(14, y + 28, s, "hand b", "start") + L(14, y + 42, w - 14, y + 42, "off") }).join(""), "来的人少了，换了人，味道变了")
  const figs = [big, box, bam, water, after, ask]
  const steps = [
    { f: "只看大的，好处就缩水了", s: `${tag("data")} 出狱前的心理课，29 次抽签，9443 个人。${tag("math")} 赔率 0.72，把 50% 变成 41.9%。拿掉每组不到 50 人的，剩 14 次，赔率 0.87，变成 46.5%，范围 40.5% 到 52.6%，把 50% 也盖住了。` },
    { f: "为什么小研究总报喜？", s: `${tag("math")} 编一个抽屉：看得出来的一定登出来，看不出来的，五篇只登一篇。真的是 46.5%，可是每组 25 个人的小研究，登出来的平均是 42.1%。没人说谎，光是「没看到就塞进抽屉」，就够了。`, side: slide("n", "每组几个人", 0, 6, 1, 0, "25 个") },
    { f: "芝加哥那门课，两次都做出来了", s: `${tag("data")} 抽签，两千多个中学男生，做了两次。上课那一年，被抓的少了约三成，动手的事少了约一半。这样的办法，这样大的数，很少见。` },
    { f: "做大以后，来的人变少了", s: `${tag("math")} 抽中的人要是只来一半，好处摊到每个抽中的人身上，也就剩一半。来三成一，就更薄。要看得一样清楚，人数要翻平方倍：(50 ÷ 31)² = 2.6 倍。所以「没看出来」不等于「没用」。`, side: slide("t", "抽中的人，几成真的来了", 10, 100, 1, 31, "31%") },
    { f: "留得住吗？", s: `${tag("data")} 芝加哥的课停了，被抓的少就看不出了，不过毕业的多了 6 到 9 个百分点。利比里亚有一次，999 个人，八周的课加两百美元，十年以后抢东西、打架这类事约少一半。只上课不给钱的，没有这么稳。` },
    { f: "现在还不清楚的", s: `${tag("open")} 一样办法，小的时候灵，做大就变弱，这到处都有。是来的人少了，是换了一批人，还是做法变了味？芝加哥那次的报告自己也说，还没弄清楚。` },
  ]
  host.innerHTML = `<h2>小研究说很灵，做大就变弱</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "n", (v) => { n = v; redraw() }, (v) => NS[v] + " 个"); drag(host, "t", (v) => { take = v; redraw() }, (v) => v + "%")
  exercise($("#ex", host), { q: "没上课的 40% 又犯事，赔率 0.87。上过课的，百分之几？", unit: "%", ok: (v) => Math.abs(v - 36.7) < 0.5, right: "40 ÷ 60 = 0.667，乘 0.87 是 0.58，0.58 ÷ 1.58 = 36.7%。", wrong: "先把 40% 写成赔率：40 ÷ 60。乘 0.87，再除以它自己加 1。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>有用的办法多半不大，也不响亮</h2><div class="verdict">${stamp("cond")}<div><p><b>「教人先停一停，事情就少」</b></p><p>${tag("data")} 上课那一年，少了，做了两次。停了就淡，做大就分不清。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「心理课能让人不再犯」</b></p><p>${tag("data")} 全算上，少一点；只算大的，说不准。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「总有一招最管用」</b></p><p>${tag("open")} 六样量的东西不一样，没有人抽签比过谁最好。</p></div></div><p class="lead">这一题是给一个地方想办法，不是教谁去教育谁。</p>${src(["Beaudry 等 2021，29 次抽签，9443 人，7 个国家。读了大部分。", "Heller 等 2017，芝加哥那门课。读了大部分。", "芝加哥做大以后的报告，2018 年改的那一版，2367 人。读了大部分，每一项的数没读到，所以只写「分不清」。", "Blattman 等 2022，利比里亚，999 人，十年。只读了摘要。", "灯、热点、刑期、带去监狱看看，数和来源在前面那几题里。", "抽屉里「五篇只登一篇」是我设的。"])}`
}

export default {
  id: "mend",
  steps: [step1, step2, step3, step4, step5],
  take: {
    head: "火气上来，先问：这会儿，和我以为的一样吗？", art: (p) => { man(p, 90, 204, 116, "a bold"); p.ink(oval(250, 96, 88, 56), "a bold"); p.ink(oval(150, 122, 8) + oval(134, 136, 5), "a"); p.text(250, 92, "是冲我来的，", "m a"); p.text(250, 120, "还是没看见？", "m a"); p.wash(disc(400, 128, 38), "b"); p.ink(oval(400, 128, 39), "b bold"); p.ink(line(400, 128, 400, 102) + line(400, 128, 418, 138), "b bold"); p.text(400, 200, "多几秒", "m b") }, text: "消息发出去，半天没人回。先别往「他故意的」上想。停几秒，问一句：我看到的是什么，我猜的又是什么？", note: "不是叫你忍着。看清楚了还是生气，那就好好说。", ask: "小研究说把 50% 降到 42%，只看大的变成 46.5%。为什么小研究容易报喜？", ans: "小研究晃得厉害，只有碰巧量得特别大，才「看得出来」，才容易登出来。没看出来的塞进抽屉，剩下的平均就偏大。大研究晃得小，不靠碰巧。",
    more: close,
  },
}
