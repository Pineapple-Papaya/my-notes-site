// 有人下命令的时候
import { SCENES, pooled, wilson, spread, logit, predict, concord } from "./social.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, root, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const box = (p, x, y) => { p.wash(block(x, y, 34, 22), "s"); p.ink(rect(x, y, 34, 22) + line(x - 3, y + 22, x + 37, y + 22) + [8, 17, 26].map((d) => line(x + d, y + 17, x + d, y + 8)).join("")) }
// 一个场面：boss 在不在，wall 有没有墙，touch 要不要按手，peers 同伴走没走，read 只念题
const scene = ({ boss = true, wall = true, touch = false, peers = false, read = false }) => (p) => {
  p.ink(line(6, 104, 214, 104), "soft")
  if (boss) { p.wash(disc(26, 66, 16, 34), "a"); man(p, 26, 102, 66, "a bold"); p.ink(line(38, 66, 52, 58), "a bold") } else { p.ink(rect(14, 44, 24, 34), "a"); p.ink(oval(26, 58, 5) + line(20, 70, 32, 70), "a") }
  if (peers) { [66, 88].forEach((x) => man(p, x, 102, 46, "soft")); p.ink(arrow([62, 42], [46, 34]) + arrow([84, 42], [70, 32]), "soft") }
  const x = peers ? 116 : read ? 74 : 84
  man(p, x, 102, 58, "b bold")
  if (read) { p.ink(rect(x - 9, 24, 20, 15) + line(x - 5, 31, x + 7, 31), "b"); box(p, 118, 80); man(p, 106, 102, 50) } else if (!touch) box(p, x + 14, 80)
  if (wall) p.ink(line(172, 22, 172, 104) + line(177, 22, 177, 104), "bold")
  man(p, touch ? x + 40 : 198, 102, 50)
  if (touch) p.ink(line(x + 10, 74, x + 30, 80), "b bold")
}
const pickOf = (name) => SCENES.find((s) => s.name === name)
const SIX = [
  [pickOf("隔着墙，听得见他喊停"), "学生在隔壁，听得见他喊停", {}],
  [pickOf("学生就在同一间屋"), "学生就坐在你旁边", { wall: false }],
  [pickOf("要亲手按住学生的手"), "他不肯碰电板，要你按住他的手", { wall: false, touch: true }],
  [pickOf("下命令的人不在"), "下命令的人走了，只留话", { boss: false }],
  [pickOf("两个同伴先后不干了"), "一起来的两个人，先后说不干了", { peers: true }],
  [pickOf("别人动手，你只念题"), "别人按，你只管念题", { read: true }],
]
const runs = () => S().runs.filter((r) => r.id === "obey")

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const g = Array(6).fill(null)
  host.innerHTML = `<h2>穿灰大褂的人说：请继续</h2><div class="wide">${draw(220, 112, scene({}), { cls: "go fine", label: "左边的人下命令，中间的人坐在电板前，墙那边是学生" })}</div><p class="lead">六十年代初，一群普通人来参加「记忆实验」。学生每错一次，他们就把电加一格，一共三十格。电是假的，学生是演员，他们不知道。</p><p class="lead">这里不用你按任何东西。请你猜：100 个人里，几个会一直按到最后一格？</p><div class="scenes">${SIX.map(([, name, o], i) => `<div>${draw(220, 112, scene(o), { cls: "go", s: i * 9 + 4 })}<b id="n${i}">${name}</b><label><input type="range" min="0" max="100" step="5" value="50" data-i="${i}" aria-labelledby="n${i}"><output>猜一猜</output></label></div>`).join("")}</div><div class="row mid"><button type="button" class="main" id="open" disabled>六个都猜好了，翻开</button></div>`
  $$(".scenes input", host).forEach((s) => { const set = () => { g[+s.dataset.i] = +s.value; $("output", s.parentElement).textContent = `${s.value} 个`; $("#open", host).disabled = g.includes(null) }; s.oninput = set; s.onclick = set })
  $("#open", host).onclick = () => { addRun(S, save, { id: "obey", at: new Date().toISOString(), guess: g }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)?.guess, real = SIX.map(([s]) => s.p * 100)
  const gap = g ? g.reduce((a, v, i) => a + v - real[i], 0) / 6 : 0, c = g ? concord(g, real) : null
  host.innerHTML = `<h2>${!g ? "都是普通人，从一成到九成" : Math.abs(gap) < 5 ? "平均下来，你猜得很近" : `平均下来，你猜${gap < 0 ? "少" : "多"}了 ${Math.round(Math.abs(gap))} 个人`}</h2><div class="wide" id="six"></div><p class="lead">${tag("data")} ${c ? `六种场面两两比，哪种更多人做到底，你猜对了 ${c.k} 对，一共 ${c.n} 对。` : ""}最低的一种只有一成，最高的一种有九成。来的都是普通人，变的是场面。</p><p class="note">${g ? "空心圈是你猜的，实心点是当年的结果。" : "还没猜过，先看当年的结果。"}每种场面 40 人，美国康涅狄格州。</p>${g ? "" : '<div class="row mid"><button type="button" class="plain" id="b1">回去猜一次</button></div>'}`
  const b = $("#b1", host); if (b) b.onclick = () => ctx.go(1)
  const order = SIX.map((s, i) => [s, i]).sort((a, z) => z[0][0].p - a[0][0].p)
  chart($("#six", host), ctx, (w) => {
    const l = 16, r = w - 24, k = 50, H = 6 * k + 50, x = (v) => l + (v / 100) * (r - l), base = H - 34
    return plot(w, H, L(l, base, r, base) + [0, 25, 50, 75, 100].map((v) => L(x(v), base, x(v), base + 5) + T(x(v), base + 22, v, "soft")).join("") + order.map(([[s, name], i], j) => { const y = 34 + j * k, a = s.p * 100; return T(l, y - 14, name, "hand", "start") + L(l, y + 4, r, y + 4, "off") + (g ? L(x(g[i]), y + 4, x(a), y + 4, "b bold") + `<circle class="halo" cx="${x(g[i])}" cy="${y + 4}" r="6"/>` : "") + D(x(a), y + 4, 6.500, "b") }).join(""), "六种场面里做到底的人数")
  })
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="下命令的人、你、墙那边的学生，两种解释">
  ${part("still", (p) => { p.wash(disc(74, 176, 28, 58), "a"); man(p, 74, 238, 112, "a bold"); p.ink(line(388, 70, 388, 240) + line(396, 70, 396, 240), "bold"); man(p, 438, 238, 88); p.ink(line(20, 240, 464, 240), "soft"); box(p, 268, 200) })}
  ${part("you", (p) => man(p, 0, 0, 100, "b bold"))}
  ${part("stop", (p) => { p.ink(rect(-26, -18, 52, 34) + poly([-4, 16], [4, 28], [10, 16])); p.raw('<text class="m" x="0" y="6">停！</text>') })}
  ${part("go1", (p) => { p.ink(rect(-40, -20, 80, 36) + poly([-20, 16], [-28, 30], [-8, 16]), "a"); p.raw('<text class="m a" x="0" y="6">请继续</text>') })}
  ${part("bag", (p) => { p.wash(block(-24, -18, 48, 38), "a"); p.ink(rect(-25, -18, 50, 38) + curve([-12, -18], [0, -32], [12, -18]), "a bold"); p.raw('<text class="m a" x="0" y="8">责任</text>') })}
  ${part("flag", (p) => { p.wash("M0 -56L70 -46L0 -24Z", "b"); p.ink(line(0, 40, 0, -58) + poly([0, -56], [72, -45], [0, -24]), "b bold"); p.raw('<text class="m b" x="26" y="-38">科学</text>') })}
  ${part("say1", (p) => { p.ink(rect(-92, -20, 184, 38) + poly([-60, 18], [-70, 34], [-46, 18]), "a"); p.raw('<text class="m a" x="0" y="6">实验需要你继续</text>') })}
  ${part("say2", (p) => { p.ink(rect(-92, -20, 184, 38) + poly([-60, 18], [-70, 34], [-46, 18]), "a bold"); p.raw('<text class="m a" x="0" y="6">你别无选择</text>') })}
  <text class="m a" id="nA" x="236" y="282">责任交出去了</text><text class="m b" id="nB" x="236" y="282">觉得在帮一件有意义的事</text><text class="m b" id="r1" x="300" y="282">多数人往下做</text><text class="m b" id="r2" x="300" y="282">多数人不干了</text></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  put(q, "still", 0, 0); const away = mix(t, 27.5, 29), near = mix(t, 14, 16) * (1 - mix(t, 19, 20))
  put(q, "you", 236 - 46 * near + 0 * away, 238 - 0, 1); if (away) q("#you").setAttribute("transform", `translate(${(236 + 90 * away).toFixed(1)} 238)`)
  put(q, "go1", 130, 80, fade(t, 1, 1.6, 6)); put(q, "stop", 430, 116, fade(t, 2.6, 3.2, 6))
  const b = mix(t, 8, 11); put(q, "bag", 236 - 132 * b, 104 + 0 * b - 26 * Math.sin(Math.PI * b), fade(t, 6.6, 7.2, 12.8)); put(q, "nA", 0, 0, fade(t, 7, 7.6, 12.8))
  put(q, "flag", 128, 116, fade(t, 13.6, 14.2, 19)); put(q, "nB", 0, 0, fade(t, 14, 14.6, 19))
  put(q, "say1", 170, 74, fade(t, 20, 20.6, 24.4)); put(q, "r1", 0, 0, fade(t, 21.6, 22.2, 24.4))
  put(q, "say2", 170, 74, fade(t, 25.4)); put(q, "r2", 0, 0, fade(t, 28))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是听命令，还是在帮忙？</h2><div id="film"></div><p class="note">${tag("open")} 第二种是 Haslam 和 Reicher 的说法。两种都有人支持。</p>`
  player($("#film", host), ctx, { dur: 31, svg: film(), tick: pose, marks: [{ t: 0, cap: "你坐在中间。左边的人说继续，墙那边的人喊停。" }, { t: 6.5, cap: "第一种解释：责任交出去了。「是他让按的，出了事算他的。」" }, { t: 13.5, cap: "第二种解释：你觉得自己在帮一件有意义的事，难受也往下做。" }, { t: 19.8, cap: "怎么分？看哪句话管用。说「实验需要你继续」，多数人往下做。" }, { t: 25, cap: "说「你别无选择」，这句最像命令，听到的人反而大多不干了。" }] })
}

// ---------- 4 再深一层 ----------
const B = logit(), ALL = [...SCENES].sort((a, b) => b.p - a.p)
function step4(host, ctx) {
  let n = 40, m = 1
  const x0 = [0, 0, 0, 0], p0 = pooled()
  const people = (w) => { const W = Math.min(w, 400), k = W / 10, o = (w - W) / 2; return plot(w, 4 * k * 0.8 + 60, Array.from({ length: 40 }, (_, i) => D(o + (i % 10) * k + k / 2, 24 + Math.floor(i / 10) * k * 0.8, k * 0.26, i < 25 ? "b" : "off")).join("") + T(w / 2, 4 * k * 0.8 + 46, "40 人里 25 人做到底", "hand"), "40 人里 25 人") }
  const width = (w) => { const [a, b] = wilson(0.625 * n, n); return rows(w, [{ name: `请 ${n} 个人`, v: 0.625, lo: a, hi: b, c: "b", say: `${pct(a, 0)} 到 ${pct(b, 0)}` }, { name: "请 1000 个人", v: 0.625, lo: wilson(625, 1000)[0], hi: wilson(625, 1000)[1], c: "a", say: "60% 到 65%" }], { label: "人越多，区间越窄" }) }
  const all = (w, mark) => { // 21 种场面排在一根轴上
    const small = w < 480, l = small ? 142 : 178, r = w - 16, k = 21, H = ALL.length * k + 46, x = (v) => l + v * (r - l), base = H - 30, se = Math.sqrt((p0 * (1 - p0)) / 40)
    return plot(w, H, `<rect class="area b" x="${x(p0 - 1.96 * se)}" y="6" width="${x(p0 + 1.96 * se) - x(p0 - 1.96 * se)}" height="${base - 6}"/>` + L(x(p0), 6, x(p0), base, "b") + L(l, base, r, base) + [0, 0.5, 1].map((v) => T(x(v), base + 20, pct(v, 0), "soft", v === 1 ? "end" : "middle")).join("") + ALL.map((s, i) => { const y = 16 + i * k; return T(l - 8, y + 5, s.name, small ? "sm" : "", "end") + D(x(s.p), y, 4.6, "a") + (mark ? `<circle class="halo" cx="${x(predict(B, s.x)).toFixed(1)}" cy="${y}" r="5.5"/>` : "") }).join(""), "21 种场面里做到底的比例")
  }
  const model = (w) => { const v = predict(B, x0), H = 250; return plot(w, H, T(w / 2, 34, "这样的场面，做到底的大约", "") + T(w / 2, 74, pct(v, 0), "hand b xl") + (() => { const l = 24, r = w - 24, x = (q) => l + q * (r - l), y = 128; return L(l, y, r, y) + [0, 0.5, 1].map((q) => T(x(q), y + 28, pct(q, 0), "soft")).join("") + SCENES.map((s) => D(x(s.p), y, 4, "off")).join("") + D(x(v), y, 9, "b") })() + T(w / 2, 194, "四个开关，说得通 21 种场面里八成的高低", "") + T(w / 2, 218, "怎么算「近」「弱」，是这里自己定的", "soft"), `预测 ${pct(v, 0)}`) }
  const mixFig = (w) => { const v = (323 + 4 * (m - 1)) / (740 + 40 * (m - 1)); return rows(w, [{ name: "当年实际做的 21 种，合起来", v: p0, c: "a", say: "43.6%" }, { name: `「同伴不干了」做 ${m} 次，再合起来`, v, c: "b", say: pct(v) }], { label: "场面的搭配一变，合起来的数就变" }) }
  const belief = (w) => rows(w, [{ name: "完全相信电是真的，369 人", v: 139 / 369, lo: wilson(139, 369)[0], hi: wilson(139, 369)[1], c: "b", say: "38%" }, { name: "多少有点怀疑，289 人", v: 151 / 289, lo: wilson(151, 289)[0], hi: wilson(151, 289)[1], c: "a", say: "52%" }], { label: "相信的人 38% 做到底，怀疑的人 52%" })
  const figure = (w, i) => [people, width, (z) => all(z, false), model, mixFig, belief, (z) => all(z, true)][i](w)
  const steps = [
    { f: `p = ${frac("25", "40")} = 62.5%`, s: "最有名的那一种场面：隔着墙，听得见喊停。这个数常被说成「人性的六成五」。" },
    { f: `SE = ${root(frac("p (1 − p)", "n"))}`, s: "40 个人不算多。再请 40 个人，结果会晃。", side: slide("n", "请几个人", 10, 200, 10, 40) },
    { f: `Χ² = Σ ${frac("(k − n p)²", "n p (1 − p)")} = ${Math.round(spread())}`, s: "把 21 种场面摆在一起。要是场面不重要，全靠运气，这个数平均该是 20，点该落在色带里。" },
    { f: "ln 赔率 = 0.32 + 各个开关", s: "所以变的是场面。拿几个条件去预测，点一点看。", side: `<div class="pick">${["学生在身边", "下命令的人弱", "有人先不干", "不用亲手做"].map((s, i) => `<button type="button" data-x="${i}" aria-pressed="false">${s}</button>`).join("")}</div>` },
    { f: `${frac("323", "740")} = 43.6%`, s: "21 种合起来的这个数，也不是人性。它看当年挑了哪些场面来做。", side: slide("m", "「同伴不干了」做几次", 1, 20, 1, 1) },
    { f: "他们信以为真吗", s: `${tag("data")} 1962 年的问卷，2020 年重新分析：完全相信的人，做到底的反而少。所以结果里混着「反正是假的」。` },
    { f: "现在还在争什么", s: `${tag("open")} 是服从，还是认同？一边说人交出了责任，一边说人信了这件事值得做。空心圈是上面四个开关算的，场面能预测，心里怎么想的还没定。` },
  ]
  host.innerHTML = `<h2>没有一个「人性百分之几」</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  drag(host, "n", (v) => { n = v; redraw() }); drag(host, "m", (v) => { m = v; redraw() })
  $$("[data-x]", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.x; x0[i] = 1 - x0[i]; b.setAttribute("aria-pressed", !!x0[i]); redraw() }))
  exercise($("#ex", host), { q: "「有人先不干」的系数是 −2.16。做到底的赔率要乘上多少？写两位小数。", ok: (v) => Math.abs(v - 0.115) <= 0.0061, right: "e 的 −2.16 次方约 0.12，赔率只剩原来的九分之一左右。", wrong: "系数加在 ln 赔率上，回到赔率要用 e 的几次方。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  const [a, b] = wilson(323, 740), [c, d] = wilson(72, 80)
  host.innerHTML = `<h2>条件换一换，结果差九倍</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 2014 年重新整理当年的记录：21 种场面、740 人，合起来 43.6% 做到底，从 2.5% 到 92.5% 都有。</p><p>2017 年波兰 80 人，九成按到第 10 格。那次只有 10 格，当年有 30 格，不能说比当年更听话。</p></div></div>${fold("今天为什么不能照原样再做", `<p>来的人被骗，以为自己真的伤了人。有人当场发抖、出汗，后来才知道是演的。</p><p>现在的研究要先讲清楚风险，随时可以走，做完要说明真相。所以后来的重做都提前停下。</p>`)}${src(["Milgram，六十年代初，耶鲁大学。", "Haslam、Loughnan 和 Perry 2014，重新整理 23 种场面，其中 21 种能比。读了全文的表。", "Haslam 和 Reicher 2012，「你别无选择」那句最不管用。读了全文。", "Perry 等 2020，重新分析当年的问卷。读了全文的表。", "Doliński 等 2017，波兰的部分重做。只读了英国心理学会的介绍，没有读到论文。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "别人动手，只念题，40 人", v: 0.925, c: "a", say: "93%" }, { name: "隔着墙，听得见喊停，40 人", v: 0.625, c: "a", say: "63%" }, { name: "21 种合起来，740 人", v: 323 / 740, lo: a, hi: b, c: "a", say: "44%" }, { name: "两个同伴先不干，40 人", v: 0.1, c: "a", say: "10%" }, { name: "波兰 2017，只到第 10 格，80 人", v: 0.9, lo: c, hi: d, c: "b", say: "90%" }], { label: "各种场面里做到底的比例" }))
}

export default {
  id: "obey",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "觉得不对，先找一个人一起说停", art: (p) => { p.wash(disc(84, 130, 32, 74), "a"); man(p, 84, 210, 140, "a bold"); p.ink(line(110, 122, 150, 104), "a bold"); [250, 330].forEach((x) => man(p, x, 210, 110, "b bold")); p.ink(line(264, 150, 316, 150), "b bold"); [250, 330].forEach((x) => { p.wash(block(x - 28, 36, 56, 38), "b"); p.ink(rect(x - 29, 35, 58, 40) + poly([x - 6, 75], [x, 88], [x + 8, 75]), "b"); p.text(x, 62, "停", "m b") }); p.ink(line(30, 212, 440, 212), "soft") }, text: "一个人很难开口。只要先有两个同伴说不干了，做到底的从六成多掉到一成。所以别等自己鼓足勇气，先问旁边的人：你也觉得不对吗？", note: "两个数来自当年的两种场面，每种 40 人。搬到生活里，是推出来的。", ask: "为什么不能说「六成五的人会服从到底」？", ans: "那只是一种场面、40 个人的结果。场面一换，从 2.5% 到 92.5% 都有。能说的是哪些条件让人更容易停下。" },
}
