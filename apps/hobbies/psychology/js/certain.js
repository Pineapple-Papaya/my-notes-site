// 你有多确定
import { worth, lineup, nod, six, cell } from "./saw.js"
import { face } from "./faces.js"
import { scene, sums, row6, press } from "./parade.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "certain" && r.a?.length === 6), r0 = (v) => Math.round(v), good = (c) => c === "hit" || c === "no"

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { seed: 1 + Math.floor(Math.random() * 1e6), a: [], at: "see" }
  const R = six(now.seed), k = now.a.length, r = R[k], top = `<p class="mark">第 ${k + 1} 段，一共 6 段</p>`
  const look = () => { host.innerHTML = `<h2 tabindex="-1">谁拿走了饼干？</h2><div id="box"></div>${top}`; $("h2", host).focus({ preventScroll: true }); scene($("#box", host), ctx, r.he, () => { now.at = "sum"; add() }) }
  const add = () => { sums(host, now.seed + k * 5, 3, () => { now.at = "pick"; pick() }) }
  const pick = () => {
    let v = null
    host.innerHTML = `<h2 tabindex="-1">是哪一个？他也可能不在里面</h2>${row6(r.six)}<div class="gauge"><label for="g">你有几成把握？</label><input id="g" type="range" min="0" max="100" step="5" value="50"><p><span>瞎猜的</span><output>50%</output><span>非常确定</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>就这样</button></div>${top}`
    press(host, (i) => { v = i; $("#ok", host).disabled = false })
    const s = $("#g", host); s.oninput = () => ($(".gauge output", host).textContent = s.value + "%")
    $("#ok", host).onclick = () => { now.a.push([v, +s.value]); now.at = "see"; if (now.a.length < 6) return step1(host, ctx); addRun(S, save, { id: "certain", at: new Date().toISOString(), seed: now.seed, a: now.a }); now = null; ctx.go(2) }
    $("h2", host).focus({ preventScroll: true })
  }
  if (now.at === "sum") add()
  else if (now.at === "pick") pick()
  else if (k) look()
  else { host.innerHTML = `<h2>桌上有一块饼干，一会儿有人来拿</h2><div class="solo9">${face({ v: Array(10).fill(0), hair: 1 }, {}, "go")}</div><p class="lead">你是目击者。看一小段动画，算几道小题，再从六张脸里认人。一共六段，每段换一个人。</p><div class="row mid"><button type="button" class="main" id="go">我看着</button></div>`; $("#go", host).onclick = look }
}

// ---------- 2 你的结果 ----------
const line6 = (w, a) => { const l = 18, r = w - 18, x = (v) => l + (v / 100) * (r - l), pile = {}; return plot(w, 176, L(l, 120, r, 120) + [0, 25, 50, 75, 100].map((v) => T(x(v), 144, v + "%", "soft", v === 0 ? "start" : v === 100 ? "end" : "middle")).join("") + a.map(([c, ok]) => { const k = (pile[c] = (pile[c] ?? 0) + 1); return D(x(c), 126 - k * 25, 10, ok ? "a" : "b") }).join("") + T(l, 170, "绿：对了", "hand a", "start") + T(r, 170, "橙：错了", "hand b", "end"), a.map(([c, ok]) => `把握 ${c}%，${ok ? "对" : "错"}`).join("；")) }
const lab = (w) => rows(w, [{ name: "说「非常确定」的", v: 0.971, lo: 0.942, hi: 0.997, c: "a", say: "97%" }, { name: "说「不太确定」的", v: 0.637, lo: 0.375, hi: 0.833, c: "b", say: "64%" }], { min: 0, max: 1, axis: "认对的占几成", label: "非常确定的 97%，不太确定的 64%" })
function step2(host, ctx) {
  const g = runs().at(-1), R = g && six(g.seed), a = g?.a.map(([p, c], i) => [c, good(cell(R[i], p)), i, p]), by = a && [...a].sort((x, y) => y[0] - x[0]), n = (q) => q.filter((x) => x[1]).length, flat = a && new Set(a.map((x) => x[0])).size === 1
  const W = { hit: "认对了", other: "认成了别人", miss: "他在，你说不在", no: "他真的不在", wrong: "他不在，你认了一个" }
  host.innerHTML = `<h2>${!g ? "说「非常确定」的人，对了 97%" : flat ? `六次把握都一样，对了 ${n(a)} 次` : `最有把握的三次对了 ${n(by.slice(0, 3))} 次，最没把握的三次对了 ${n(by.slice(3))} 次`}</h2>${g ? `<div class="wide" id="me"></div><p class="lead">只有六次，看个样子，不算数。六段里有三段，那个人根本不在后面的六张脸里。脸都是程序拼的。</p><ul class="case9">${a.map(([c, ok, i, p]) => `<li>${face(R[i].he, {}, "", 5)}<em>→</em>${p < 0 ? "<em>不在</em>" : face(R[i].six[p], {}, "", 6)}<p class="${ok ? "a" : "b"}">${W[cell(R[i], p)]}，${c}%</p></li>`).join("")}</ul>` : ""}<h3>很多人合起来</h3><div class="wide" id="lab"></div><p class="lead">${tag("data")} 十五项实验合在一起，做法都公平，把握都是当场记下的。横线是各项实验最低到最高。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再当一次目击者" : "先去当一次目击者"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  if (g) chart($("#me", host), ctx, (w) => line6(w, a))
  chart($("#lab", host), ctx, lab)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "certain"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="把握可以来自记忆清楚，也可以来自别人的点头。办法是当场就把把握记下来">
  ${part("wit", (p) => { p.wash(disc(110, 196, 30, 62), "a"); man(p, 110, 262, 118, "a bold") })}
  ${part("mem", (p) => { p.ink(oval(230, 92, 74, 54), "bold"); p.ink(oval(150, 138, 7) + oval(136, 154, 4)); p.wash(disc(230, 92, 22, 27), "b"); p.ink(oval(230, 90, 22, 28) + line(222, 84, 223, 84) + line(238, 84, 239, 84) + curve([221, 102], [230, 106], [239, 102]), "b bold") })}
  ${part("nod", (p) => { p.wash(disc(372, 196, 30, 62), "b"); man(p, 372, 262, 118, "b bold"); p.ink(rect(232, 84, 118, 48), "b bold"); p.ink(poly([330, 132], [352, 152], [346, 132]), "b bold"); p.text(291, 116, "对，就是他", "m b") })}
  ${part("bar", (p) => p.ink(rect(38, 36, 144, 18), "bold"))}<rect id="fill" x="40" y="38" width="10" height="14" class="bar a"/><text class="m" x="110" y="26">把握</text>
  ${part("pad", (p) => { p.wash(block(214, 150, 96, 76), "s"); p.ink(rect(214, 150, 96, 76), "bold"); p.text(262, 184, "当场写下", "m"); p.text(262, 212, "60%", "m a") })}<text class="m" id="k" x="240" y="292"></text></svg>`
function pose(t, q) {
  const A = fade(t, 2, 2.6, 8.6), B = fade(t, 10, 10.6, 17.4), C = fade(t, 18.6, 19.2)
  put(q, "wit", 0, 0, 1); put(q, "bar", 0, 0, 1); put(q, "mem", 44, 4, A); put(q, "nod", 0, 0, B); put(q, "pad", 0, 0, C)
  q("#fill").setAttribute("width", (140 * (0.2 + 0.7 * fade(t, 3, 5, 8.6) + 0.4 * fade(t, 9.6, 10, 18) + 0.35 * fade(t, 12, 14, 18) + 0.4 * C)).toFixed(1))
  q("#k").textContent = t < 9 ? (t > 2 ? "记得清楚，所以有把握" : "") : t < 18 ? (t > 10 ? "有人点了头，所以有把握" : "") : "第一次说的，才像温度计"
}
function step3(host, ctx) {
  host.innerHTML = `<h2>把握是从记忆来的，还是别人给的？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>两组人都认错了。一组听见一句「好，你认出来了」，另一组什么也没听见。再问：你当时有几成把握？</p><p>${tag("data")} 七千人的实验合起来看，听见点头的人，把当时的把握说高了大约一个标准差，还说自己看得更清楚、更用心。</p><p>所以两种都有。第一次说的把握，多半来自记忆；过了几个月在别人面前说的，已经掺了别的东西。</p>`)}`
  player($("#film", host), ctx, { dur: 25, svg: film(), tick: pose, marks: [{ t: 0, cap: "一个目击者认了人，还说自己有把握。" }, { t: 2, cap: "第一种解释：脑子里那张脸很清楚，把握自然就高。" }, { t: 9.4, cap: "第二种解释：旁边的人点了头，他也就放心了。" }, { t: 18.2, cap: "想分开它们，就在认人的当场把把握写下来。" }] })
}

// ---------- 4 再深一层 ----------
const grid = (x0, y0, s, p, name) => { const n = r0(p * 100); return Array.from({ length: 100 }, (_, i) => `<rect class="bar ${i < n ? "a" : "b"}" x="${(x0 + (i % 10) * s).toFixed(1)}" y="${(y0 + Math.floor(i / 10) * s).toFixed(1)}" width="${(s - 2.5).toFixed(1)}" height="${(s - 2.5).toFixed(1)}"/>`).join("") + T(x0 + 5 * s, y0 - 12, name, "hand") + T(x0 + 5 * s, y0 + 10 * s + 28, `${n} 次对`, "hand xl a") }
function step4(host, ctx) {
  let base = 0.5, h = 2.3, s = 1
  const two = (w) => { const k = Math.min(19, (w - 40) / 21), x = (w - 21 * k) / 2; return plot(w, 10 * k + 84, grid(x, 34, k, worth(0.971, base), "一百次「非常确定」") + grid(x + 11 * k, 34, k, worth(0.637, base), "一百次「不太确定」"), `他在里面的机会 ${r0(base * 100)}%：非常确定的 ${r0(worth(0.971, base) * 100)}% 对，不太确定的 ${r0(worth(0.637, base) * 100)}% 对`) }
  const rise = (w) => { const l = 46, e = w - 16, b = 170, x = (v) => l + ((v - 1.2) / 1.8) * (e - l), y = (v) => b - ((v - 0.8) / 0.2) * 146, q = lineup(1.8, 0, h), pts = Array.from({ length: 37 }, (_, i) => 1.2 + i * 0.05); return plot(w, 250, L(l, 20, l, b) + L(l, b, e, b) + [0.8, 0.9, 1].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end") + L(l, y(v), e, y(v), "off")).join("") + P(pts.map((v) => [x(v), y(lineup(1.8, 0, v).right)]), "a bold") + D(x(h), y(q.right), 8, "b") + T(l, b + 22, "松", "soft", "start") + T(e, b + 22, "严：要很像才说确定", "soft", "end") + T(w / 2, b + 52, `真的那个过线 ${pct(q.hit, 0)}，别人过线 ${pct(q.wrong)}`, "hand") + T(w / 2, b + 78, `开口的里头 ${pct(q.right, 0)} 对`, "hand b"), `线在 ${h.toFixed(1)}：真的过线 ${pct(q.hit, 0)}，别人过线 ${pct(q.wrong)}，开口的 ${pct(q.right, 0)} 对`) }
  const tilt = (w) => { const v = nod(2.3, s), l = 14, W = w - 28, bar = (y, n, p, c) => T(l, y - 9, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="30"/><rect class="bar ${c}" x="${l}" y="${y}" width="${(W * p).toFixed(1)}" height="30"/>` + T(l + W * p - 10, y + 22, pct(p, 0), "hand paper", "end"); return plot(w, 190, bar(34, "没人点头：「非常确定」对几成", nod(2.3, 0), "a") + bar(114, `有人点头，认错的人把握多了 ${s.toFixed(1)} 格`, v, "b"), `没人点头 97%，点头以后 ${pct(v, 0)}`) }
  const five = (w) => { const n = ["一排里只有一个被怀疑的人", "他不比别人显眼", "先说：他可能不在里面", "主持的人也不知道是谁", "当场写下有几成把握"]; return plot(w, 250, n.map((t, i) => `<rect class="bar aw" x="14" y="${16 + i * 46}" width="30" height="30" rx="5"/>` + P([[20, 31 + i * 46], [27, 39 + i * 46], [40, 21 + i * 46]], "a bold") + T(58, 38 + i * 46, t, "hand", "start")).join(""), n.join("；")) }
  const figs = [two, rise, tilt, lab, five]
  const steps = [
    { f: `对 : 错 = 33 : 1 × ${frac("他在的机会", "他不在的机会")}`, s: `${tag("math")} 97% 是在「一半的场次他真的在」时量的。赔率 33 比 1，要再乘上他在不在的赔率。十次只有一次他真的在，33 乘 ${frac("1", "9")}，同样的「非常确定」只剩 79%。`, side: slide("base", "他真的在里面的机会", 0.05, 0.95, 0.05, 0.5, "50%") },
    { f: "越严的线，开口的越准", s: `${tag("math")} 心里有个「像不像」的数，真的那个平均高 1.8。只有很像才肯说「确定」，别人就很难过这条线。所以把握和对错会连在一起，不用另外假设什么。`, side: slide("h", "说「确定」的线", 1.2, 3, 0.1, 2.3, "2.3") },
    { f: "点一下头，线就歪了", s: `${tag("math")} 认错的人听见「对，就是他」，心里的数凭空多了一格。原来 97% 的「非常确定」，掉到 80%。话还是那句话，值的不一样了。`, side: slide("s", "把握被抬高几格", 0, 1.5, 0.1, 1, "1.0") },
    { f: "十五项实验，最低的也有 94%", s: `${tag("data")} 说「非常确定」的，十五项里从 94.2% 到 99.7%。说「不太确定」的从 37.5% 到 83.3%，散得多。` },
    { f: "现在还不清楚的", s: `${tag("open")} 97% 要这五条都做到。真的案子里做到了几条，常常没人知道。有人说把握照样能用，有人说正因为查不清，单看一个人时别太信它。那些后来证明认错了人的案子里，很多人第一次并不确定，到了法庭上才变得非常确定。` },
  ]
  host.innerHTML = `<h2>同一句「我肯定」，值多少要看底子</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "base", (v) => { base = v; redraw() }, (v) => pct(v, 0)); drag(host, "h", (v) => { h = v; redraw() }, (v) => v.toFixed(1)); drag(host, "s", (v) => { s = v; redraw() }, (v) => v.toFixed(1))
  exercise($("#ex", host), { q: "底子一半一半时，有把握的人 90% 对。现在五次里只有一次他真的在，还剩百分之几？", unit: "%", ok: (v) => Math.abs(v - 69.2) < 1.3, right: "9 比 1 乘 1 比 4，是 9 比 4，9 ÷ 13 = 69%。", wrong: "先把 90% 写成 9 比 1，再乘上 1 比 4。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>把握有用，条件是第一次说的</h2><div class="verdict">${stamp("cond")}<div><p><b>「越有把握，越可能对」</b></p><p>${tag("data")} 五条都做到，又是第一次说，就站得住。少一条，就要打折。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「把握和对错没有关系」</b></p><p>${tag("data")} 老教材常这么写。后来发现，把做法公平的实验单独拿出来，关系很强。</p></div></div>${src(["Wixted 和 Wells 2017，十五项实验合起来，一半的场次那个人真的在。读了大部分。", "Steblay、Wells 和 Douglass 2014，听见点头以后，七千人，数字从 Wixted 和 Wells 那篇里读到，原文只读了摘要。", "说「别太信单个人的把握」的：Sauer、Palmer 和 Brewer 2019，Berkowitz 等 2020，都只读了摘要或介绍。", "研究多半来自美国、加拿大和欧洲，各地认人的规矩不同。", "两座山隔 1.8、一格的歪，是我设的，不是量出来的。"])}`
}

export default {
  id: "certain",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听见「我肯定」，先问是不是第一次就这么肯定", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 100, 204, 104, "a bold"); p.ink(rect(136, 40, 132, 46), "a bold"); p.ink(poly([152, 86], [132, 104], [170, 86]), "a bold"); p.text(202, 72, "我肯定！", "m a"); man(p, 400, 204, 104, "b bold"); p.ink(rect(222, 118, 150, 46), "b bold"); p.ink(poly([350, 164], [372, 178], [366, 158]), "b bold"); p.text(297, 150, "第一次就肯定？", "m b") }, text: "有人说得很肯定，你就问一句：你第一次说的时候，也这么肯定吗？要是后来才肯定的，中间多半有人点过头。", note: "这不是法律上的建议。", ask: "十次里只有一次那个人真的在，同样一句「非常确定」，为什么就不值 97% 了？", ans: "97% 是在一半的场次他真的在时量的，赔率 33 比 1。现在要乘上 1 比 9，只剩 79%。把握是一条消息，值多少要看底子。" },
}
