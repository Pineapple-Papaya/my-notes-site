// 一个人改变一场起哄
import { cascade, settle, crowds, glance } from "./flow.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct, calm } from "./ui.js"
import { S, save } from "./store.js"

import { Phi } from "./kernel.js"
const runs = () => S().runs.filter((r) => r.id === "wave")
const seats = (n, mine = -1) => `<div class="hundred" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => `<i class="${i < n ? "up" : ""}${i === mine ? " me" : ""}"></i>`).join("")}</div>`

// ---------- 1 先做 ----------
function step1(host, ctx) {
  host.innerHTML = `<h2>演出刚完，你什么时候站起来鼓掌？</h2><div class="wide">${draw(480, 170, (p) => { p.ink(line(30, 60, 450, 60), "bold"); p.wash("M150 58Q240 6 330 58Z", "b"); p.ink(curve([150, 58], [240, 14], [330, 58]), "b bold"); man(p, 240, 58, 34, "b bold"); [60, 100, 140, 180, 220, 260, 300, 340, 380, 420].forEach((x, i) => { const up = i === 3; man(p, x, 166, up ? 78 : 52, up ? "a bold" : ""); if (up) p.ink(line(x - 12, 104, x - 22, 86) + line(x + 12, 104, x + 22, 86), "a bold") }) }, { cls: "go", label: "台下坐着一排人，只有一个站起来了" })}</div><p class="lead">台下一百个人，演得不错，没到让你激动得跳起来。看见几个人站着，你也会站？</p><div class="gauge"><label for="g">有几个人站着，我就站</label><input id="g" type="range" min="0" max="100" step="1" value="50"><p><span>我第一个</span><output>拖一拖</output><span>全站了才站</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>就这样</button></div>`
  let th = 50
  const s = $("#g", host), set = () => { th = +s.value; $("output", host).textContent = th; $("#ok", host).disabled = false }
  s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
  $("#ok", host).onclick = () => {
    let guess = 100
    host.innerHTML = `<h2>两场观众，只差一个人</h2><div class="pairs"><div><b>第一场</b><p>一个人自己就会站。一个人看见 1 个就站，一个看见 2 个就站，这样一直排到 99。</p></div><div><b>第二场</b><p>一模一样，只有「看见 1 个就站」的那位，改成了「看见 2 个才站」。</p></div></div><p class="lead">第一场，最后一百个人全站了。第二场，最后会站几个？</p><div class="gauge"><label for="g">第二场最后站着</label><input id="g" type="range" min="0" max="100" step="1" value="50"><p><span>没人</span><output>猜一猜</output><span>一百个</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>开演</button></div>`
    const s2 = $("#g", host), set2 = () => { guess = +s2.value; $("output", host).textContent = guess; $("#ok", host).disabled = false }
    s2.oninput = set2; s2.onclick = set2; s2.onkeydown = (e) => { if (e.key === "Enter") set2() }
    $("#ok", host).onclick = () => { addRun(S, save, { id: "wave", at: new Date().toISOString(), th, guess }); ctx.go(2) }
    s2.focus({ preventScroll: true })
  }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)
  host.innerHTML = `<h2>${!g ? "换掉一个人，一百个变成一个" : g.guess <= 3 ? "你猜中了：第二场只站了一个" : `你猜 ${g.guess} 个，其实只站了 1 个`}</h2><div class="pairs"><div><b>第一场</b>${seats(0)}<p class="purse"><b id="n1">0</b> 个站着</p></div><div><b>第二场</b>${seats(0)}<p class="purse"><b id="n2">0</b> 个站着</p></div></div><div class="row mid"><button type="button" id="play">重放一遍</button></div><p class="lead">第一个站了，该轮到「看见 1 个就站」的人。第二场里没有这个人，链子断在这儿。两场的平均只差 0.01。${g ? `要是把你放进第一场，你会第 ${g.th + 1} 个左右站起来。` : ""}</p><h3>真的鼓掌，也是一个带一个</h3><p class="lead">${tag("data")} 2013 年，107 个大学生分六组听报告。讲完约 2 秒有人开始鼓掌，再过不到 3 秒，全场都在拍。已经在拍的人占几成，没拍的人就以几成的劲头加进来。坐在旁边的人拍没拍，倒看不出作用。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再来一次" : "先去坐下"}</button></div>`
  const box = $$(".hundred", host), show = (k) => { box[0].childNodes.forEach((e, i) => e.classList.toggle("up", i < k)); box[1].childNodes.forEach((e, i) => e.classList.toggle("up", i < Math.min(1, k))); $("#n1", host).textContent = k; $("#n2", host).textContent = Math.min(1, k) }
  let id = 0
  const stop = () => clearInterval(id)
  ctx.end(stop)
  const play = () => { stop(); if (calm()) return show(100); let k = 0; show(0); id = setInterval(() => { k = Math.min(100, k + (k < 12 ? 1 : 3)); show(k); if (k === 100) stop() }, 110) }
  $("#play", host).onclick = play; $("#redo", host).onclick = () => ctx.go(1)
  play()
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="十个人，每人头上一个数，看见几个人站着自己才站">
  ${part("fl", (p) => p.ink(line(20, 232, 460, 232), "soft"))}
  ${Array.from({ length: 10 }, (_, i) => `<text class="m soft" id="n${i}" x="${42 + i * 44}" y="262">${i}</text>` + part("a" + i, (p) => man(p, 0, 0, 62)) + part("b" + i, (p) => { p.wash(disc(0, -46, 15, 46), "a"); man(p, 0, 0, 92, "a bold"); p.ink(line(-8, -62, -19, -82) + line(8, -62, 19, -82), "a bold") })).join("")}
  <text class="m a" id="nA" x="240" y="42">这群人本来就激动</text><text class="m b" id="nB" x="240" y="42">一个带一个</text><text class="t b" id="cnt" x="240" y="90"></text>
  ${part("ring", (p) => p.ink(oval(0, 0, 17, 15), "b bold"))}</svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.8), B = fade(t, 10.6), swap = t >= 19.4
  put(q, "fl", 0, 0)
  let n = 0
  for (let i = 0; i < 10; i++) {
    const inA = mix(t, 4.8, 5.4) * (1 - mix(t, 9.6, 10.2)), run1 = mix(t, 11.4 + i * 0.5, 11.8 + i * 0.5) * (1 - mix(t, 17.8, 18.4)), run2 = i === 0 ? mix(t, 22, 22.6) : 0, up = Math.max(inA, run1, run2)
    put(q, "a" + i, 42 + i * 44, 230, 1 - up); put(q, "b" + i, 42 + i * 44, 230, up); if (up > 0.5) n++
    const lab = q("#n" + i); lab.setAttribute("opacity", fade(t, 10.6).toFixed(3)); lab.textContent = i === 1 && swap ? "2" : i
  }
  q("#cnt").textContent = t > 11 ? `${n} 个站着` : ""
  put(q, "nA", 0, 0, A); put(q, "nB", 0, 0, B); put(q, "ring", 86, 256, fade(t, 19.2))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是大家都激动，还是一个带一个？</h2><div id="film"></div>${fold("那看结果，能猜出大家怎么想吗", `<p>很难。一场全体起立，另一场几乎没人动，两群人的心思可能只差一点点。</p><p>反过来也一样：看见没人出声，不等于大家都没意见，也许只差一个肯先开口的人。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "演出完了，有时全场起立，有时没人动。差在哪儿？" }, { t: 3.6, cap: "第一种解释：今天这群人特别激动。各站各的，同时站起来。" }, { t: 10, cap: "第二种解释：每人心里有个数，看见这么多人站着，自己才站。" }, { t: 18, cap: "怎么分？人不换，心情不换，只动一个人：把 1 改成 2。" }, { t: 21.4, cap: "第一种说：几乎不会变。第二种说：全盘皆散。" }, { t: 24, cap: "算出来：第一个人站了，后面再没有人接。十个变成一个。" }, { t: 28, cap: "这是一个想清楚的模型，1978 年提的。真人的「心里那个数」很难事先量出来。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let sd = 10, sd2 = 13, n0 = 5
  const axes = (w, F, pts, note) => { const H = 256, l = 40, r = w - 14, b = 206, x = (v) => l + (v / 100) * (r - l), y = (v) => b - (v / 100) * (b - 12), xs = Array.from({ length: 101 }, (_, i) => i); return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [0, 50, 100].map((v) => T(l - 6, y(v) + 5, v, "soft", "end") + T(x(v), b + 22, v, "soft", v === 100 ? "end" : "middle")).join("") + L(x(0), y(0), x(100), y(100), "soft dash") + P(xs.map((v) => [x(v), y(F(v))]), "a bold") + (pts.length > 1 ? P(pts.map(([u, v]) => [x(u), y(v)]), "b") : "") + (pts.length ? D(x(pts.at(-1)[0]), y(pts.at(-1)[1]), 7, "b") : "") + T(r - 4, b - 14, note, "hand b", "end") + T(r, 250, "现在站着几个", "soft", "end"), note) }
  const stairs = (F, k = 60) => { const p = [[0, 0]]; let r = 0; for (let i = 0; i < k; i++) { const n = F(r); p.push([r, n], [n, n]); if (Math.abs(n - r) < 0.02) break; r = n } return p }
  const near = (F, stuck) => (w) => { const H = 256, l = 34, r = w - 14, b = 206, M = 6, x = (v) => l + (v / M) * (r - l), y = (v) => b - (v / M) * (b - 12), walk = F.flatMap((v, i) => (i < 5 ? [[x(i), y(v)], [x(v), y(v)]] : [])); return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [0, 1, 2, 3, 4, 5].map((v) => T(l - 6, y(v) + 5, v, "soft", "end") + T(x(v), b + 22, v, "soft")).join("") + L(x(0), y(0), x(M), y(M), "soft dash") + F.map((v, i) => L(x(i), y(v), x(Math.min(M, i + 1)), y(v), "a bold")).join("") + (stuck ? "" : P([[x(0), y(0)], ...walk], "b")) + F.map((v, i) => D(x(i), y(v), 5, stuck && i === 1 ? "b" : "a")).join("") + (stuck ? T(x(1) + 12, y(1) + 24, "停在这里", "hand b", "start") : T(r - 4, y(0) - 14, "一级一级往上走", "hand b", "end")) + T(r, 250, "现在站着几个", "soft", "end"), stuck ? "站着一个时，心里的数不超过一的还是只有一个，停住" : "每一级都比虚线高一格，一直往上走") }
  const bell = (w) => { const F = (v) => 100 * Phi((v - 25) / sd), r = settle(sd); return axes(w, F, stairs(F, 400), `散布 ${sd.toFixed(1)}，停在 ${Math.round(r)}`) }
  const many = (w) => { const c = crowds(sd2), H = 230, l = 14, r = w - 14, b = 180, bins = Array(20).fill(0); c.forEach((v) => bins[Math.min(19, Math.floor(v / 5))]++); const top = Math.max(...bins), k = (r - l) / 20, few = c.filter((v) => v < 30).length, lots = c.filter((v) => v > 90).length; return plot(w, H, L(l, b, r, b) + bins.map((v, i) => `<rect class="bar ${i > 17 ? "b" : "a"}" x="${(l + i * k + 1).toFixed(1)}" y="${(b - (v / top) * 130).toFixed(1)}" width="${(k - 2).toFixed(1)}" height="${((v / top) * 130).toFixed(1)}"/>`).join("") + [0, 50, 100].map((v) => T(l + (v / 100) * (r - l), b + 22, v, "soft", v === 100 ? "end" : v ? "middle" : "start")).join("") + T(l, 24, `没起来 ${pct(few / 300, 0)}`, "hand a", "start") + T(r, 24, `几乎全起 ${pct(lots / 300, 0)}`, "hand b", "end") + T(r, 224, "最后站着几个，三百场", "soft", "end"), `三百场里，不到三十个的占 ${pct(few / 300, 0)}，九十个以上的占 ${pct(lots / 300, 0)}`) }
  const look = (w) => { const H = 236, l = 46, r = w - 14, b = 182, x = (v) => l + (v / 20) * (r - l), y = (v) => b - v * (b - 12), xs = Array.from({ length: 41 }, (_, i) => i / 2), v = glance(n0); return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((a) => T(l - 6, y(a) + 5, pct(a, 0), "soft", "end")).join("") + [0, 5, 10, 15, 20].map((a) => T(x(a), b + 22, a, "soft", a === 20 ? "end" : "middle")).join("") + P(xs.map((a) => [x(a), y(a ? glance(a) : 0)]), "a bold") + D(x(n0), y(v), 8, "b") + T(Math.min(w - 74, x(n0) + 12), y(v) + 26, pct(v, 0), "hand b xl", "start") + T(r, 230, "几个人停下来抬头看", "soft", "end"), `${n0} 个人抬头，${pct(v, 0)} 的路人跟着看`) }
  const figs = [near([1, 2, 3, 4, 5, 6], false), near([1, 1, 3, 4, 5, 6], true), bell, many, look, look]
  const steps = [
    { f: "F(r) = 心里的数不超过 r 的有几个", s: "现在站着 r 个，下一刻就有 F(r) 个站着。青线在虚线上面，人就越来越多；碰到虚线，F(r) = r，就停。数从 0 排到 99，青线每一级都高出 1，一路爬到 100。图上只画头几级。" },
    { f: "换掉一个人，F(1) 从 2 变成 1", s: "站着一个时，心里的数不超过 1 的，还是只有那一个。青线在这里碰到了虚线，后面再高也没用，走不过去。" },
    { f: "心里的数排成一座钟，平均 25", s: `${tag("math")} 平均不动，只改散布。散布 10，几乎没人站。慢慢加，到 12.2 还是五六个，到 12.3，一下子一百个。多出来的，是最前头那几个不用人带的。`, side: slide("s", "散布", 6, 20, 0.1, 10, "10.0") },
    { f: "真来一百个人，同一座钟也有两种结局", s: `${tag("math")} 每场从同一座钟里抽一百个人，演三百场。散布在 13 上下时，要么没几个，要么全起来，很少停在中间。只看平均，什么也猜不到。`, side: slide("t", "散布", 8, 20, 1, 13) },
    { f: "街上的人，没有那么齐", s: `${tag("data")} 2012 年，让几个人在街上停下来抬头看，跟了两千八百多个路人。抬头的越多，跟着看的越多，可是一点一点加上去，没有突然全都看的那一下。`, side: slide("n", "几个人抬头", 1, 20, 1, 5) },
    { f: "现在还在争什么", s: `${tag("open")} 有没有「过了线就全倒」？2018 年让几组人统一叫法，坚持换新叫法的人占到两成五，全组都改了口；不到两成五，几乎没人动。只有十组，作者自己也说别当成到处都通用的数。` },
  ]
  host.innerHTML = `<h2>停在哪儿，看线在哪儿相碰</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "s", (v) => { sd = v; redraw() }, (v) => v.toFixed(1)); drag(host, "t", (v) => { sd2 = v; redraw() }); drag(host, "n", (v) => { n0 = v; redraw() })
  exercise($("#ex", host), { q: "五个人，心里的数是 0、1、1、3、5。最后几个人站着？", unit: "个", ok: (v) => v === cascade([0, 1, 1, 3, 5]).n, right: "0 先站，两个 1 跟上，凑够三个，3 也站。剩下那位要看见五个，只有四个，不站。", wrong: "从 0 开始，一轮一轮数：现在几个站着，谁的数不超过它。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>道理是对的，真人没有这么整齐</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("math")} 1978 年的模型，算得明明白白：平均一样，结局可以差一百倍。</p><p>${tag("data")} 真人身上，「人越多越跟」站得住。会不会突然全倒，要看是什么事：抬头看没有，统一叫法有。</p></div></div><p class="lead">2020 年还有人算过：每个人只要偶尔手滑，早站或晚站一下，断掉的链子常常自己接上。所以「差一个人就散」，在真实的人群里会弱一些。</p>${src(["Granovetter 1978，读了全文。", "Mann 等 2013，鼓掌，读了全文。", "Gallup 等 2012，抬头看，读了全文，曲线用的是文里给的三个数。", "Centola 等 2018，十组 194 人，读了全文。", "Macy 和 Evtushenko 2020，也是模型，读了全文。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "1 个人抬头", v: glance(1), c: "a", say: pct(glance(1), 0) }, { name: "5 个人抬头", v: glance(5), c: "a", say: pct(glance(5), 0) }, { name: "15 个人抬头", v: glance(15), c: "a", say: pct(glance(15), 0) }, { name: "不到两成五的人坚持改叫法", v: 0.06, c: "b", say: "6%" }, { name: "两成五到两成七的人坚持", v: 0.86, lo: 0.72, hi: 1, c: "b", say: "72% 到 100%" }], { gap: 50, axis: "跟着做的有几成", label: "抬头：4%、25%、49%；改叫法：6%，72% 到 100%" }))
}

export default {
  id: "wave",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "想带动大家，先找好第二个人", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 120, 204, 120, "a bold"); p.wash(disc(120, 140, 25, 60), "a"); p.ink(line(110, 122, 94, 92) + line(130, 122, 146, 92), "a bold"); man(p, 200, 204, 120, "b bold"); p.wash(disc(200, 140, 25, 60), "b"); p.ink(line(190, 122, 174, 92) + line(210, 122, 226, 92), "b bold"); [280, 330, 380, 430].forEach((x) => man(p, x, 204, 74)); p.ink(arrow([226, 66], [262, 52], [290, 92]), "b bold") }, text: "想在课上带头提问、在群里发起一件事，先跟一个朋友说好：我一开口，你马上接。第一个人常常不缺，缺的是紧跟着的那个。", note: "从模型里推出来的，没有专门的实验查过「先约好第二个人」有没有用。", ask: "两群人平均几乎一样，为什么一群全站起来，一群只站一个？", ans: "每人看见够多的人站了才站，靠前面的人一个接一个。中间缺了一环，后面的人再愿意也等不到。结局看的是链子断不断，不是平均。" },
}
