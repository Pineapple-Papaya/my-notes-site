// 另一种脸认不准
import { towns, tally, apart, lean, more } from "./saw.js"
import { pdf } from "./kernel.js"
import { face, head } from "./faces.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "village" && r.a?.length === 20), r0 = (v) => Math.round(v), NAME = ["圆耳朵村", "尖耳朵村"], pic = (x, cls = "", s = 3) => face(x, { ear: x.t + 1 }, cls, s)

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { seed: 1 + Math.floor(Math.random() * 1e6), at: "hi", k: 0, a: [] }
  const w = towns(now.seed), show = (html) => { host.innerHTML = html; $("h2", host)?.focus({ preventScroll: true }) }
  const drill = () => {
    const d = w.drill[now.k], him = { v: d.pool[d.key].v, t: d.t }; let miss = 0
    show(`<h2 tabindex="-1">找出一模一样的那张</h2><div class="solo9">${pic(him)}</div><div class="parade p4" role="group" aria-label="四张脸">${d.pool.map((x, i) => `<button type="button" data-i="${i}" aria-label="第 ${i + 1} 张">${pic(x, "", 4 + i)}</button>`).join("")}</div><p class="mark" id="say" aria-live="polite">先熟悉一下，第 ${now.k + 1} 张，一共 5 张</p>`)
    $$("[data-i]", host).forEach((b) => (b.onclick = () => { if (+b.dataset.i !== d.key) { b.disabled = true; $("#say", host).textContent = ++miss > 1 ? "再比比眉毛、眼睛、鼻子和嘴。" : "不是这张，再看看。"; return } now.k++; if (now.k < 5) drill(); else { now.at = "mid"; now.k = 0; mid() } }))
  }
  const mid = () => { show('<h2 tabindex="-1">下面十张脸，请记住他们</h2><p class="lead">两个村子各五张，一张停两秒，自己会往下走。后面要考你见没见过。</p><div class="row mid"><button type="button" class="main" id="go">开始记</button></div>'); $("#go", host).onclick = () => { now.at = "learn"; learn() } }
  const learn = () => { // 走开再回来，从头记
    let i = 0, id = 0
    const next = () => { if (i >= w.learn.length) { now.at = "test"; return test() } host.innerHTML = `<h2>记住他</h2><div class="solo9">${pic(w.learn[i])}</div><p class="mark">第 ${i + 1} 张，一共 10 张</p>`; i++; id = setTimeout(next, 2000) }
    ctx.end(() => clearTimeout(id)); next()
  }
  const test = () => {
    const k = now.a.length
    show(`<h2 tabindex="-1">刚才见过他吗？</h2><div class="solo9">${pic(w.test[k], "", 9)}</div><div class="row mid"><button type="button" data-y="1">见过</button><button type="button" data-y="0">没见过</button></div><p class="mark">第 ${k + 1} 张，一共 20 张</p>`)
    $$("[data-y]", host).forEach((b) => (b.onclick = () => { now.a.push(+b.dataset.y); if (now.a.length < 20) return test(); addRun(S, save, { id: "village", at: new Date().toISOString(), seed: now.seed, a: now.a }); now = null; ctx.go(2) }))
  }
  if (now.at !== "hi") return { drill, mid, learn, test }[now.at]()
  host.innerHTML = `<h2>你搬到了圆耳朵村</h2><div class="vill">${[0, 1].map((t) => `<div><p>${w.test.filter((x) => x.t === t && !x.old).slice(0, 2).map((x, i) => pic(x, "go", 3 + i)).join("")}</p><p class="${t ? "b" : "a"}">${NAME[t]}</p></div>`).join("")}</div><p class="lead">平时天天见圆耳朵的人，尖耳朵的人偶尔才见一个。先熟悉几张脸，再记，再考。</p><div class="row mid"><button type="button" class="main" id="go">开始</button></div>`
  $("#go", host).onclick = () => { now.at = "drill"; drill() }
}

// ---------- 2 你的结果 ----------
const pair = (w, a) => { const l = 16, W = w - 32, bar = (y, n, k, all, c) => T(l, y - 8, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="20"/><rect class="bar ${c}" x="${l}" y="${y}" width="${Math.max(1.5, (W * k) / all).toFixed(1)}" height="20"/>` + T(l + W, y - 8, `${k} / ${all}`, "hand " + c, "end"); return plot(w, 230, a.flatMap((x, i) => [bar(26 + i * 108, `${NAME[i]}，见过的说见过`, x.h, x.o, "a"), bar(78 + i * 108, `${NAME[i]}，没见过的也说见过`, x.f, x.n, "b")]).join(""), a.map((x, i) => `${NAME[i]}：认对 ${x.h}/${x.o}，认错 ${x.f}/${x.n}`).join("；")) }
const meta = (w) => rows(w, [{ name: "见过的：自己这一群认对更多", v: 0.24, lo: 0.21, hi: 0.27, c: "a", say: "0.24" }, { name: "没见过的：别的群认错更多", v: 0.39, lo: 0.35, hi: 0.42, c: "b", say: "0.39" }, { name: "合成一个数：分得清多少", v: 0.82, lo: 0.78, hi: 0.85, c: "", say: "0.82" }], { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], show: (v) => v, axis: "差几个标准差", label: "认对差 0.24，认错差 0.39，合起来 0.82" })
function step2(host, ctx) {
  const g = runs().at(-1), w = g && towns(g.seed), a = g && [0, 1].map((t) => tally(w.test.map((x, i) => ({ ...x, say: g.a[i] })).filter((x) => x.t === t))), d = g && a[0].d - a[1].d
  const two = (t) => { const q = w.test.filter((x) => x.t === t); return q.slice(0, 2).map((x, i) => pic(x, "", 3 + i)).join("") }
  host.innerHTML = `<h2>${!g ? "别的群的脸，更容易认错" : d > 0.25 ? "圆耳朵的脸，你认得更准" : d < -0.25 ? "尖耳朵的脸，你反而认得更准" : "两个村子，你认得差不多"}</h2>${g ? `<div class="wide" id="me"></div><p class="lead">每个村子只考了十张，看个样子，不算数。村子是程序拼的，我故意让你先熟一个。</p><div class="vill"><div><p>${two(0)}</p><p class="a">圆耳朵的人，差在眼睛和眉毛</p></div><div><p>${two(1)}</p><p class="b">尖耳朵的人，差在鼻子、嘴和下巴</p></div></div><p class="lead">你在圆耳朵村学会了看眼睛。拿这双眼睛去看尖耳朵的人，就觉得他们都长得差不多。</p>` : ""}<h3>真人的脸，也是这样</h3><div class="wide" id="r"></div><p class="lead">${tag("data")} 39 篇论文、4996 个人合起来。别的群的脸，没见过也说见过，多了一半，是 1.56 倍。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再搬一次家" : "先去认脸"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  if (g) chart($("#me", host), ctx, (q) => pair(q, a))
  chart($("#r", host), ctx, meta)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "village"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：不知道该看哪儿。另一种：一看是别的村的人，就不细看了">
  ${part("fc", (p) => p.at(166, 34, 1.24, () => head(p, [0, 0.6, 0, 0, 0, 0, 1, 1, 0.6, 0], { hair: 5, ear: 2 })))}
  ${part("lens", (p) => { p.ink(oval(0, 0, 34, 24), "a fat"); p.ink(line(30, 14, 60, 34), "a fat") })}
  ${part("here", (p) => { p.ink(oval(240, 160, 38, 26), "b bold dash"); p.ink(arrow([330, 212], [286, 176]), "b bold"); p.text(382, 236, "其实差在这儿", "m b") })}
  ${part("card", (p) => { p.wash(block(154, 226, 172, 44), "b"); p.ink(rect(154, 226, 172, 44), "b bold"); p.text(240, 256, "尖耳朵的，知道了", "m") })}
  ${part("walk", (p) => { man(p, 0, 262, 100, "bold"); p.ink(arrow([22, 200], [56, 200]), "bold") })}</svg>`
function pose(t, q) {
  const A = fade(t, 2.2, 2.8, 9.4), B = fade(t, 11.2, 11.8)
  put(q, "fc", 0, 0, 1 - 0.35 * fade(t, 13.6, 14.4)); put(q, "lens", 240 + 26 * Math.sin(t * 1.6), 126, A); put(q, "here", 0, 0, fade(t, 5.6, 6.2, 9.4)); put(q, "card", 0, 0, B); put(q, "walk", 356 + 44 * fade(t, 14, 17), 0, fade(t, 13, 13.6))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是不会看，还是懒得看？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>考试以前提醒一句：「每一张都要当成一个人来记。」</p><p>要是懒得看，提醒一句就会好。要是不知道该看哪儿，提醒没有用，得多见、多练。</p><p>${tag("open")} 两种都有人支持，多半是一起在起作用。你刚才的两个村子，是照第一种做出来的。</p>`)}`
  player($("#film", host), ctx, { dur: 23, svg: film(), tick: pose, marks: [{ t: 0, cap: "来了一个尖耳朵的人。" }, { t: 2.2, cap: "第一种解释：看得很认真，可是老盯着眼睛。" }, { t: 5.6, cap: "这个村子的人，差在鼻子和嘴。见得少，不知道。" }, { t: 10.8, cap: "第二种解释：一看是尖耳朵的，心里贴张条子就算看过了。" }, { t: 14, cap: "脸长什么样，根本没往里记。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let h = 0.67, f = 0.33, all = 0.42
  const hills = (w) => { const d = apart(h, f), c = lean(h, f) + d / 2, l = 10, r = w - 10, b = 140, x = (v) => l + ((v + 3.4) / 8.4) * (r - l), y = (v) => b - v * 280, g = (m, cls) => P(Array.from({ length: 61 }, (_, i) => { const v = m - 3 + i * 0.1; return [x(v), y(pdf(v - m))] }), cls); return plot(w, 240, L(l, b, r, b) + g(0, "bold b") + g(d, "bold a") + L(x(c), 14, x(c), b + 6, "bold") + T(x(-0.9), 30, "没见过", "hand b", "end") + T(x(d + 0.9), 30, "见过", "hand a", "start") + T(x(c), b + 26, "这条线右边都说「见过」", "hand soft") + T(w / 2, 218, `两座山隔 ${d.toFixed(2)}`, "hand xl"), `认对 ${pct(h, 0)}，认错 ${pct(f, 0)}，两座山隔 ${d.toFixed(2)}`) }
  const share = (w) => { const k = more(0.42, all), l = 14, W = w - 28, bar = (y, n, p, c) => T(l, y - 9, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="28"/><rect class="bar ${c}" x="${l}" y="${y}" width="${(W * p).toFixed(1)}" height="28"/>` + T(l + W, y - 9, pct(p, 0), "hand " + c, "end"); return plot(w, 210, bar(32, "认错的里头，认的是别的群", 0.42, "b") + bar(104, "所有认人里头，认的是别的群", all, "a") + T(w / 2, 186, `${k > 1.05 ? "认别的群，错的机会约" : k < 0.95 ? "认别的群，反而只有" : "两边一样，"} ${k.toFixed(1)} 倍`, "hand xl"), `所有认人里占 ${pct(all, 0)}，那就是 ${k.toFixed(1)} 倍`) }
  const touch = (w) => { const l = 14, W = w - 28; return plot(w, 190, T(l, 28, "多和他们来往，解释掉几成差别", "hand", "start") + `<rect class="bar off" x="${l}" y="40" width="${W}" height="34"/><rect class="bar a" x="${l}" y="40" width="${(W * 0.022).toFixed(1)}" height="34"/>` + T(l + W * 0.022 + 10, 64, "约 2%", "hand a", "start") + T(l, 118, "相关 0.15，自己乘自己，只有 0.02", "hand soft", "start") + T(l, 152, "十八岁以前来往的，关系强一些", "hand", "start"), "相关 0.15，解释 2%") }
  const side = (w) => rows(w, [{ name: "分得清多少，自己这一群更好", v: 0.82, c: "a", say: "0.82" }, { name: "说「见过」的线，对别的群更松", v: 0.3, c: "b", say: "0.30" }], { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], show: (v) => v, axis: "差几个标准差", label: "分得清 0.82，线松 0.30" })
  const figs = [hills, side, share, touch, meta]
  const steps = [
    { f: "隔多远 = z(认对) − z(认错)", s: `${tag("math")} 只看认对，会被爱说「见过」的人骗。把两个比例各换成钟形山上的位置，一减，就是两座山隔多远。自己村认对 75%、认错 20%，隔 1.52；别的村 67% 和 33%，只剩 0.88。`, side: slide("h", "见过的说见过", 0.4, 0.98, 0.01, 0.67, "67%") + slide("fa", "没见过的也说见过", 0.02, 0.6, 0.01, 0.33, "33%") },
    { f: "山靠近了，线也松了", s: `${tag("data")} 两件事一起发生：别的群的脸更分不清，人还更容易说「见过」。所以认错变多，比认对变少更明显。这正是会冤枉人的那种错。` },
    { f: `几倍 = ${frac("0.42 ÷ 0.58", "s ÷ (1 − s)")}`, s: `${tag("data")} 美国有 375 件案子，靠 DNA 证明抓错了人。69% 里头有人认错，这些认错里 42% 是认了别的种族的人。${tag("math")} 42% 算多吗？要先知道所有认人的案子里，有几成是跨种族的。这个 s 没有人量准，所以不能说「多出几倍」。`, side: slide("all", "所有认人里占几成", 0.1, 0.7, 0.01, 0.42, "42%") },
    { f: "多来往，能变好一点点", s: `${tag("data")} 65 篇论文合起来，来往多的人这个毛病轻一点，相关只有 0.15。可是「来往多少」多半是自己填的，量得很粗；真的安排人去练的那几次，效果大一些。` },
    { f: "现在还不清楚的", s: `${tag("open")} 2022 年又有一篇汇总，159 篇论文，从 1969 年到 2021 年，这个差别一直都在。可是怎么练最省力、练完能管多久、在真的认人里管不管用，都还没有定论。` },
  ]
  host.innerHTML = `<h2>先问认错了多少，再问分母是什么</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "h", (v) => { h = v; redraw() }, (v) => pct(v, 0)); drag(host, "fa", (v) => { f = v; redraw() }, (v) => pct(v, 0)); drag(host, "all", (v) => { all = v; redraw() }, (v) => pct(v, 0))
  exercise($("#ex", host), { q: "认错的里头，42% 认的是别的群。要是所有认人里，这种占 30%，认别的群，错的机会约是几倍？", unit: "倍", ok: (v) => Math.abs(v - 1.69) < 0.06, right: "(0.42 ÷ 0.58) ÷ (0.30 ÷ 0.70) = 0.724 ÷ 0.429 = 1.7 倍。", wrong: "先算 0.42 ÷ 0.58，再除以 0.30 ÷ 0.70。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>站得住，五十年都在</h2><div class="verdict">${stamp("ok")}<div><p><b>「别的群的脸，更容易认错」</b></p><p>${tag("data")} 2001 年和 2022 年的两次汇总都看得到。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「多来往就好了」</b></p><p>${tag("data")} 有一点用，不大。年纪小的时候来往，好像更管用。</p></div></div>${src(["Meissner 和 Brigham 2001，39 篇论文 4996 人。读了大部分。", "Lee 和 Penrod 2022，159 篇论文，只读了摘要。", "Singh 等 2021，来往和认脸，65 篇论文。读了大部分。", "375 件、69% 和 42%，来自美国无辜者计划的网页，是翻过来的案子，不是所有的案子。", "圆耳朵村和尖耳朵村是编的，不代表任何真的人群。75%、20%、67%、33% 是我举的例子。"])}`
}

export default {
  id: "village",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "认不熟的一类脸时，把把握主动降一档", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 78, 204, 104, "a bold"); p.at(330, 60, 0.98, () => head(p, [0, 0.4, 0, 0, 0, 0, 0.8, 0.8, 0.5, 0], { hair: 5, ear: 2 })); p.ink(rect(134, 40, 156, 20), "bold"); p.wash(block(136, 42, 62, 16), "a"); p.ink(rect(136, 42, 62, 16), "a"); p.ink(line(250, 34, 250, 66), "b bold"); p.ink(arrow([244, 82], [204, 82]), "b bold"); p.text(212, 118, "九成，降到六成", "m b") }, text: "刚认识一大群新同学，或者去了一个没去过的地方，认人时先对自己说：这类脸我见得少，多半没有我以为的那么准。", note: "这是所有人都有的毛病，和喜不喜欢谁是两回事。", ask: "「认错的案子里 42% 是跨种族认错的」，为什么还不能说「跨种族更容易认错几倍」？", ans: "少了分母。要知道所有认人的案子里，有几成是跨种族的。要是本来就占 42%，那一点也没多；要是只占两成，那就是约三倍。" },
}
