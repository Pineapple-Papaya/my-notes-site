// 饿着肚子的法官
import { court, YES, oddsRatio, toD } from "./proof.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, put, slide, drag, src, rows, seg, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "hungry" && r.why != null && r.first != null)
const WHY = ["饿了累了，懒得想，就说不", "快到点了，不敢开讲得久的", "没请律师的，常排在后面", "只是碰巧"]
// 有名的那张图：照文章里说的样子画，不是一个点一个点描的
const FAMOUS = [[0.65, 0.5, 0.42, 0.36, 0.28, 0.24, 0.15, 0.04], [0.65, 0.52, 0.4, 0.3, 0.24, 0.12, 0.05], [0.64, 0.46, 0.34, 0.2, 0.1]]
const famous = (w) => { const l = 44, r = w - 12, b = 190, n = 23, x = (i) => l + (i / (n - 0.6)) * (r - l), y = (v) => b - v * 230; let k = 0; const segs = FAMOUS.map((s) => { const a = s.map((v, i) => [x(k + i), y(v)]); k += s.length + 1.2; return a }); return plot(w, 252, L(l, 20, l, b) + L(l, b, r, b) + [0, 0.35, 0.7].map((v) => T(l - 7, y(v) + 5, pct(v, 0), "soft", "end") + L(l, y(v), r, y(v), "off")).join("") + segs.map((s) => P(s, "b bold") + s.map(([a, c]) => D(a, c, 4.5, "b")).join("")).join("") + [0, 1].map((i) => { const c = (segs[i].at(-1)[0] + segs[i + 1][0][0]) / 2; return L(c, 24, c, b, "dash") + T(c, b + 24, "吃饭", "hand a") }).join("") + T(l + 4, 16, "放人的占几成", "soft", "start") + T(r, b + 50, "一天里从早到晚", "soft", "end"), "放人的比例每次从六成半往下掉，掉到几乎没有，吃过饭又回到六成半") }

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { why: null }
  const second = () => {
    const J = [["要讲 12 分钟", 12, "b"], ["要讲 5 分钟", 5, "a"]]
    host.innerHTML = `<h2 tabindex="-1">你来当法官。还有 8 分钟吃饭，先开哪件？</h2><div class="cards9">${J.map(([t, m, c], i) => `<button type="button" data-f="${i}">${draw(150, 90, (p) => { p.ink(rect(14, 12, 60, 66), "bold"); [28, 42, 56].forEach((y) => p.ink(line(24, y, 64, y), "soft")); p.ink(rect(94, 12, 24, 66), "bold"); p.wash(block(95, 78 - (m / 12) * 64, 22, (m / 12) * 64), c); p.ink(line(94, 78 - (m / 12) * 64, 118, 78 - (m / 12) * 64), c + " bold") }, { cls: "go", s: 4 + i })}<b>${t}</b></button>`).join("")}</div><p class="note">你一点也不饿。</p>`
    $$("[data-f]", host).forEach((b) => (b.onclick = () => { addRun(S, save, { id: "hungry", at: new Date().toISOString(), why: now.why, first: +b.dataset.f }); now = null; ctx.go(2) }))
    $("h2", host).focus({ preventScroll: true })
  }
  if (now.why != null) return second()
  host.innerHTML = `<h2>为什么一路往下掉，吃过饭又回来？</h2><div class="wide" id="f"></div><p class="lead">几个法官一天要看好多件，决定放不放人。你觉得最可能是哪个原因？</p><div class="row mid tall">${WHY.map((x, i) => `<button type="button" data-w="${i}">${x}</button>`).join("")}</div>`
  chart($("#f", host), ctx, famous)
  $$("[data-w]", host).forEach((b) => (b.onclick = () => { now.why = +b.dataset.w; second() }))
}

// ---------- 2 你的结果 ----------
const LONG = { days: 25000 }, memo = new Map(), sim = (o) => { const k = JSON.stringify(o); if (!memo.has(k)) { if (memo.size > 60) memo.clear(); memo.set(k, court(o)) } return memo.get(k) }
const slope = (w, list, { foot = "", label = "", ghost = null } = {}) => { const l = 44, r = w - 12, b = 176, x = (i) => l + 10 + (i / 11) * (r - l - 18), y = (v) => b - v * 220; return plot(w, foot ? 256 : 222, L(l, 18, l, b) + L(l, b, r, b) + [0, 0.35, 0.7].map((v) => T(l - 7, y(v) + 5, pct(v, 0), "soft", "end") + L(l, y(v), r, y(v), "off")).join("") + (ghost ? P(ghost.map((v, i) => [x(i), y(v.p)]), "soft dash") : "") + P(list.map((v, i) => [x(i), y(v.p)]), "a bold") + list.map((v, i) => D(x(i), y(v.p), 5, "a")).join("") + [0, 4, 9].map((i) => T(x(i), b + 21, i + 1, "soft")).join("") + T(r, b + 42, "这一段里的第几件", "soft", "end") + (foot ? T(w / 2, 246, foot, "hand b") : ""), label) }
const at = (c, i) => pct(c[i - 1].p, 0)
function step2(host, ctx) {
  const g = runs().at(-1), c = sim(LONG)
  host.innerHTML = `<h2>${g ? (g.first ? "你先开了短的。这样排，不饿也会往下掉" : "你先开了长的，这顿饭得晚几分钟") : "一个从来不饿的法官，也会往下掉"}</h2><div class="wide" id="c"></div><p class="lead">这是一个程序法官，不会饿也不会累。每一件放人的机会都是 36%，一点没变过。它只会看表：装不下的，留到吃完饭再开。</p><p class="lead">${tag("data")} 真的记录里，放人的那些平均要讲久一点，大约 7 分钟，不放的 5 分钟。快到点时留下来的，就多半是短的，也多半是不放的。</p><p class="lead">图是程序跑了两万五千段画出来的。${g ? `你刚才选的是「${WHY[g.why]}」，对不对放到最后一步再说。` : ""}</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "重新选一次" : "先去看那张有名的图"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => slope(w, c, { foot: `第 1 件 ${at(c, 1)}，第 5 件 ${at(c, 5)}，第 10 件 ${at(c, 10)}`, label: `不饿的法官：第 1 件 ${at(c, 1)}，第 5 件 ${at(c, 5)}，第 10 件 ${at(c, 10)}` }))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "hungry"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const CASES = [[8, 1], [5, 0], [6, 0], [9, 1], [5, 0], [6, 0], [8, 1], [5, 0]]
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：越饿越省事，都说不。另一种：快到点了，长的留到饭后，剩下的都是短的">
  ${part("jd", (p) => { man(p, 90, 226, 130, "bold"); p.ink(line(30, 226, 450, 226), "bold") })}${part("bowl", (p) => { p.wash("M300 150Q350 214 400 150Z", "a"); p.ink(curve([300, 150], [350, 212], [400, 150]) + line(294, 150, 406, 150), "a bold"); p.text(350, 252, "空了", "m a") })}${part("no", (p) => { [0, 1, 2].forEach((i) => { p.ink(rect(190 + i * 76, 60, 60, 42), "b bold"); p.text(220 + i * 76, 89, "不", "m b") }) })}
  ${part("bar0", (p) => { p.ink(line(30, 170, 450, 170), "bold"); p.ink(line(370, 40, 370, 186), "b bold"); p.text(370, 32, "吃饭", "m b") })}${CASES.map(([m, y], i) => part("k" + i, (p) => { p.wash(block(0, 0, m * 6.6 - 5, 50), y ? "a" : "b"); p.ink(rect(0, 0, m * 6.6 - 5, 50), (y ? "a" : "b") + " bold"); p.text((m * 6.6 - 5) / 2, 33, y ? "放" : "不", "m " + (y ? "a" : "b")) })).join("")}
  <text class="m" id="k" x="240" y="286"></text></svg>`
const spots = (() => { let x = 34; const o = []; CASES.forEach(([m], i) => { if (i === 6) return o.push(null); o.push(x); x += m * 6.6 }); return o })()
function pose(t, q) {
  const A = fade(t, 0, 0.6, 9), B = fade(t, 9.8, 10.4)
  put(q, "jd", 0, 0, A); put(q, "bowl", 0, 0, A * fade(t, 1.6, 2.2)); put(q, "no", 0, 0, A * fade(t, 4, 5)); put(q, "bar0", 0, 0, B)
  CASES.forEach(([m], i) => { const on = fade(t, 10.6 + i * 0.8, 11.1 + i * 0.8); if (i === 6) { const u = fade(t, 16.6, 17.8); put(q, "k6", 322 + u * 62, 118 - 58 * Math.sin(u * 3.14) , on) } else put(q, "k" + i, spots[i], 118, i === 7 ? fade(t, 18, 18.6) : on) })
  q("#k").textContent = t > 5 && t < 9 ? "省事的办法，就是说不" : t > 18.6 ? "留在后面的，都是短的" : t > 16.6 ? "这件装不下，饭后再开" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是肚子在说话，还是钟在说话？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>一个办法：早上就把顺序定死，不准看长短，也不准留到饭后。要是只是钟的事，这条线会变平。要是真的饿了，还会往下掉。</p><p>另一个办法：饭点不变，中间发点心，看线会不会抬起来。</p><p>${tag("open")} 我没有找到有人真的在法庭里这样试过。</p>`)}`
  player($("#film", host), ctx, { dur: 22, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：越坐越饿，越饿越不愿多想。" }, { t: 3.8, cap: "不放人最省事，照旧就行。" }, { t: 9.6, cap: "第二种解释：法官会看表。绿的放人，讲得久；橙的不放，讲得短。" }, { t: 16.2, cap: "快到点了，长的装不下，留到饭后。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let long = 8.2, look = 0, last = 0.5
  const flat = () => sim({ ...LONG, look: false }), word = (c) => `第 1 件 ${at(c, 1)}，第 10 件 ${c[9] ? at(c, 10) : "很少轮到"}`
  const a1 = (w) => { const c = sim({ ...LONG, long }); return slope(w, c, { foot: word(c), label: `放的讲 ${long.toFixed(1)} 分钟：${word(c)}` }) }
  const a2 = (w) => { const c = look ? sim(LONG) : flat(); return slope(w, c, { ghost: look ? null : sim(LONG), foot: look ? "会看表：一路往下" : "不看表：几乎是平的", label: `${look ? "会看表" : "不看表"}：${word(c)}` }) }
  const a3 = (w) => { const c = sim({ ...LONG, look: false, last }); return slope(w, c, { foot: word(c), label: `没请律师的往后排 ${last.toFixed(1)}：${word(c)}` }) }
  const a4 = (w) => { const c = sim({ ...LONG, last: 0.5 }), l = 14, W = w - 28; return plot(w, 210, [["有名的那张图，从头掉到尾", 0.65, "b"], ["程序法官：看表，再加排队", c[0].p - c[9].p, "a"]].map(([nm, x, k], i) => T(l, 24 + i * 60, nm, "hand", "start") + `<rect class="bar off" x="${l}" y="${33 + i * 60}" width="${W}" height="22"/><rect class="bar ${k}" x="${l}" y="${33 + i * 60}" width="${((W * x) / 0.7).toFixed(1)}" height="22"/>` + T(l + W, 24 + i * 60, `${Math.round(x * 100)} 点`, "hand " + k, "end")).join("") + T(w / 2, 178, "只能解释一部分", "hand xl"), `原图掉 65 点，程序掉 ${Math.round((c[0].p - c[9].p) * 100)} 点`) }
  const a5 = (w) => rows(w, [{ name: "那张图里的差别", v: toD(oddsRatio(0.65, 0.05)), c: "b", say: "1.96 格" }, { name: "实验室里，累过以后的差别", v: 0.04, c: "a", say: "0.04 格" }], { min: 0, max: 2.4, ticks: [0, 1, 2], show: String, axis: "两座山隔几格", label: "图里 1.96 格，实验室 0.04 格" })
  const a6 = (w) => rows(w, [{ name: "没请律师的，放", v: 0.15, c: "b" }, { name: "请了律师的，放", v: 0.35, c: "a" }], { axis: "放人的占几成", label: "没请律师 15%，请了 35%" })
  const figs = [a1, a2, a3, a4, a5, a6]
  const steps = [
    { f: "放人的那些，讲得久多少？", s: `${tag("math")} 每件放人的机会一直是 36%。把「放的要讲多久」拖到和不放的一样，5.8 分钟，下坡就没了。拖长，坡就更陡。第一件反而高：那多半是饭前留下来的长的。`, side: slide("long", "放的要讲几分钟", 5.8, 14, 0.2, 8.2, "8.2 分钟") },
    { f: "把看表关掉", s: `${tag("math")} 还是一样长短的案子，只是来一件开一件，到点了也讲完再走。线就平了。没有人饿，也没有人偏心，坡是排队排出来的。`, side: seg("look", "法官", ["不看表", "会看表"], 0) },
    { f: "再加一样：谁排在后面", s: `${tag("data")} 有人去查了这些法庭：三分之一的人没请律师，放的只有 15%，请了的有 35%，而且没请的常排在一段的最后。${tag("math")} 这回法官不看表，光是这样排，也会往下掉。`, side: slide("last", "没请律师的往后排", 0, 1, 0.1, 0.5, "0.5") },
    { f: "够不够把整张图都说完？", s: `${tag("data")} 不够。2016 年有人仔细算过，光看表能解释掉落的 15% 到 45%。${tag("math")} 我这个程序把两样都加上，也只掉了 14 点，是原图的两成。剩下的是什么，还说不准。` },
    { f: "可是那个差别，也大得不像真的", s: `${tag("math")} 从 65% 掉到 5%，赔率差 35 倍，等于两座山隔 1.96 格。${tag("data")} 23 个实验室专门试过「累了以后」，差别只有 0.04 格。心里的事很少有这么大的。大成这样，先去查是怎么排的。` },
    { f: "现在还不清楚的", s: `${tag("open")} 原来的作者说，把请没请律师算进去，坡还在。别人说，没告诉大家坡小了多少。${tag("data")} 2023 年还有人看别的判决，发现有的反而越往后越宽松。` },
  ]
  host.innerHTML = `<h2>先看排队，再怪肚子</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "long", (v) => { long = v; redraw() }, (v) => `${v.toFixed(1)} 分钟`); drag(host, "last", (v) => { last = v; redraw() }, (v) => v.toFixed(1))
  $$("[data-seg=look]", host).forEach((b) => (b.onclick = () => { look = +b.dataset.i; $$("[data-seg=look]", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); redraw() }))
  exercise($("#ex", host), { q: "请了律师的放 35%，没请的放 15%。前五件里有 1 件没请，后五件里有 3 件没请。前五件平均比后五件高几个百分点？", unit: "点", ok: (v) => Math.abs(v - 8) < 0.3, right: "前面 (4 × 35 + 15) ÷ 5 = 31，后面 (2 × 35 + 3 × 15) ÷ 5 = 23，差 8 点。没有人饿。", wrong: "前五件和后五件，各自算一个平均，再相减。" })
}

// ---------- 5 靠不靠谱 ----------
const SAY = ["饿和累也许有一点，可是没有证明，也撑不起这么大的坡。", "这一条站得住：不饿也会往下掉。可是它只说得清一部分。", "这一条也有人查到了：没请律师的常排后面，也更难放。它也只说得清一部分。", "一千多件案子，这么齐的下坡，不像碰巧。只是原因不在肚子里的可能很大。"]
function step5(host) {
  const g = runs().at(-1)
  host.innerHTML = `<h2>坡是真的，「因为饿」没证明</h2>${g ? `<p class="reveal">你一开始选的是「${WHY[g.why]}」。${SAY[g.why]}</p>` : ""}<div class="verdict">${stamp("ok")}<div><p><b>「一段里越往后，放人越少」</b></p><p>${tag("data")} 1112 件里看到的，坡是真的。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「因为法官饿了」</b></p><p>${tag("math")} 该改成：案子不是乱排的，看表和排队就能造出一部分坡。饿不饿，要另外去试。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「所以该让机器来判」</b></p><p>${tag("open")} 常有人拿这张图这么说。图的原因还没弄清，撑不起这句话。</p></div></div>${src(["Danziger、Levav 和 Avnaim-Pesso 2011，1112 件。第一步的图是照它说的样子画的，不是描的。", "Weinshall-Margel 和 Shapard 2011，去查了案子怎么排。15% 和 35% 我是从 Chatziathanasiou 2022 里读到的。", "Glöckner 2016，不饿的法官那一篇。读了原文。我的程序用了它的讲多久，别的是自己简化的。", "Chatziathanasiou 2022，别拿这张图当让机器判案的理由。读了大部分。", "0.04 格来自 23 个实验室一起做的那次，数是从 Glöckner 那篇里读到的。", "2023 年那一项：Plonsky 等人，只读到别人的转述。"])}`
}

export default {
  id: "hungry",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看到漂亮的下坡，先问留下来的是谁", art: (p) => { p.ink(line(40, 200, 446, 200) + line(40, 200, 40, 40), "bold"); p.ink(curve([60, 66], [180, 98], [300, 150], [420, 188]), "b fat"); [70, 118, 166].forEach((x, i) => man(p, x, 199, 74, i % 2 ? "bold" : "a bold")); [330, 366, 402].forEach((x) => man(p, x, 199, 40, "bold")); p.text(330, 84, "还是同一种人吗？", "m b") }, text: "健身房里练满一年的人，个个都壮。先别说是练出来的：没什么起色的人，也许早就不来了。", note: "往后看的每一张图，都可以先问一句：越往后，留下来的还是同一种人吗？", ask: "一个从来不饿、每件都一样公平的法官，为什么也会越往后放得越少？", ans: "放人的案子讲得久。快到点时，长的装不下，留到饭后。剩下的多半是短的，也就多半是不放的。变的是排队，不是他的心。" },
}
