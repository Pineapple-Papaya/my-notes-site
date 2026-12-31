// 一直试，总能试出来
import { study, analyse, ways, START, MORE, rng, tCrit, peek } from "./kernel.js"
import { draw, line, poly, rect, curve, arrow, block } from "./pen.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, seg, player, derive, exercise, clamp, ease, pct } from "./ui.js"
import { S, save } from "./store.js"

const fresh = () => ({ seed: Math.floor(Math.random() * 2 ** 31), opt: { dv: 0, more: false, sex: 0, cmp: 0 }, tries: [], end: null })
const same = (a, b) => a.dv === b.dv && a.more === b.more && a.sex === b.sex && a.cmp === b.cmp
const cur = () => { if (!S().study) save((s) => (s.study = fresh())); return S().study }
const show = (p) => (p < 0.001 ? "小于 0.001" : p.toFixed(3))
const ALL = ways()

// 每种算法都能写出一个像样的题目，这正是麻烦所在
export function headline(o, r) {
  const what = ["记词", "记图", "记忆"][o.dv]
  if (r.what === "inter") return `喝茶对男生和女生的${what}，作用不一样`
  const up = r.b > 0 ? "更好" : "更差"
  return [`喝一杯茶，${what}${up}`, `喝半杯茶，${what}${up}`, `一杯比半杯，${what}${up}`, `茶喝得越多，${what}越${r.b > 0 ? "好" : "差"}`][o.cmp]
}

// ---------- 1 先做 ----------
function dataChart(w, people, o, r) {
  const H = w < 480 ? 220 : 250, base = H - 34, use = new Set(r.use), col = (g) => 28 + ((g + 0.5) / 3) * (w - 42), val = (q) => (o.dv === 2 ? (q.y[0] + q.y[1]) / 2 : q.y[o.dv]), y = (v) => base - 12 - ((clamp(v, -3, 3) + 3) / 6) * (base - 30), n = START + (o.more ? MORE : 0)
  let s = L(16, base, w - 12, base) + L(16, 12, 16, base) + T(24, 20, ["记词成绩", "记图成绩", "两样平均"][o.dv], "soft", "start")
  const means = []
  for (let g = 0; g < 3; g++) {
    const list = people.filter((q) => q.g === g && q.i < n), on = list.some((q) => use.has(q)), spread = Math.min(34, w / 11)
    list.forEach((q) => { const x = col(g) + (((q.i * 7919) % 97) / 48.5 - 1) * spread, c = on ? (g === 0 ? "soft" : "a") : "off"; s += o.sex && q.sex ? `<rect class="pt ${c}" x="${(x - 3.2).toFixed(1)}" y="${(y(val(q)) - 3.2).toFixed(1)}" width="6.400" height="6.400"/>` : D(x, y(val(q)), 3.4, c + (o.sex ? " ring" : " half")) })
    const m = list.reduce((a, q) => a + val(q), 0) / list.length
    means.push([col(g), y(m), on])
    s += L(col(g) - spread, y(m), col(g) + spread, y(m), on ? "bold b" : "off") + T(col(g), base + 22, ["白水", "半杯茶", "一杯茶"][g], on ? "m" : "m soft")
  }
  if (r.p < 0.05 && r.what === "main") { const m = means.filter((q) => q[2]); s += L(m[0][0], m[0][1], m.at(-1)[0], m.at(-1)[1], "b dash") }
  return plot(w, H, s, "三组人的记忆成绩，横线是平均")
}
function trail(w, tries, p) {
  const x = (v) => 14 + v * (w - 28)
  return plot(w, 66, `<path class="area b" d="M${x(0)} 14H${x(0.05)}V40H${x(0)}Z"/>` + L(x(0), 40, x(1), 40) + L(x(0.05), 10, x(0.05), 44, "b bold") + T(x(0.05) + 5, 60, "0.05", "b") + T(x(1), 60, "p = 1", "soft", "end") + tries.map((t) => D(x(t.p), 27, 4.5, t.p < 0.05 ? "b" : "soft half")).join("") + `<path class="ln bold" d="M${x(p)} 12V40"/>`, "试过的每个 p 值")
}
function step1(host, ctx) {
  const st = cur()
  if (st.end) { save((s) => (s.study = fresh())); return step1(host, ctx) }
  const people = study(st.seed)
  host.innerHTML = `<h2>喝茶的人记性更好吗？你来分析</h2><p class="lead">三组人，喝白水、半杯茶、一杯茶，再测记忆。杂志只收 p 小于 0.05 的结果。下面四样由你定，怎么选都说得出理由。</p><div class="wide" id="data"></div><div class="wide" id="trail"></div><p class="pval" aria-live="polite"></p><div class="segs"></div><div class="row mid"><button type="button" class="main" id="pub">就用这个，投出去</button><button type="button" class="plain" id="give">试不出来，算了</button></div><p class="note">故事和数据都是编的。p 是「假如喝茶没用，还能碰上这么大差别」的可能。</p>`
  const segs = $(".segs", host)
  let res = null
  const now = () => { const o = st.opt; res = analyse(people, o); if (!st.tries.some((t) => same(t.o, o))) { st.tries.push({ o: { ...o }, p: res.p }); save() } }
  now()
  const g1 = chart($("#data", host), ctx, (w) => dataChart(w, people, st.opt, res)), g2 = chart($("#trail", host), ctx, (w) => trail(w, st.tries, res.p))
  const say = () => { const hit = res.p < 0.05; $(".pval", host).innerHTML = `<b class="${hit ? "b" : ""}">p = ${show(res.p).replace("小于 ", "&lt; ")}</b><span>${hit ? "可以写成：「" + headline(st.opt, res) + "」" : "不够小"}</span><i>试了 ${st.tries.length} 种</i>`; $("#pub", host).disabled = !hit }
  segs.innerHTML = seg("dv", "成绩看哪个", ["记词", "记图", "两样平均"], st.opt.dv) + seg("more", "每组几个人", ["20", "再加 10 个"], +st.opt.more) + seg("sex", "男生女生", ["不管", "算进去", "分开看"], st.opt.sex) + seg("cmp", "比哪几组", ["一杯和水", "半杯和水", "一杯和半杯", "三组连着看"], st.opt.cmp)
  segs.onclick = (e) => { const b = e.target.closest("[data-seg]"); if (!b) return; const k = b.dataset.seg, i = +b.dataset.i; st.opt[k] = k === "more" ? !!i : i; $$(`[data-seg="${k}"]`, segs).forEach((q) => q.setAttribute("aria-pressed", q === b)); now(); g1(); g2(); say() }
  const end = (v) => { st.end = v; save(); ctx.go(2) }
  $("#pub", host).onclick = () => end("pub")
  $("#give", host).onclick = () => end("give")
  say()
}

// ---------- 2 你的结果 ----------
const tally = []
function step2(host, ctx) {
  const st = cur()
  if (!st.end) { st.end = "look"; save() }
  const all = (seed) => { const q = study(seed); return ALL.map((o) => ({ o, p: analyse(q, o).p })).sort((a, b) => a.p - b.p) }
  let list = all(st.seed), own = true
  host.innerHTML = `<h2>这些数据是掷骰子掷出来的</h2><p class="lead">三组人的成绩出自同一个骰子，喝茶一点用也没有。下面是同一份数据的全部 72 种算法，按 p 从小到大排。</p><div class="wide" id="spec"></div><p class="lead" id="count" aria-live="polite"></p><div class="row mid"><button type="button" id="roll">换一份数据</button><button type="button" id="roll20">一口气换 20 份</button></div><div id="tally" class="tally" aria-hidden="true"></div><p class="note" id="tsay"></p><div class="row mid"><button type="button" class="plain" id="again">拿新数据再分析一次</button></div>`
  const g = chart($("#spec", host), ctx, (w) => {
    const H = 230, b = H - 26, x = (i) => 34 + (i / 71) * (w - 50), y = (p) => 14 + (1 - p) * (b - 14)
    return plot(w, H, `<path class="area b" d="M30 ${y(0.05)}H${w - 12}V${y(0)}H30Z"/>` + L(30, y(0.05), w - 12, y(0.05), "b bold") + L(30, 14, 30, b) + L(30, b, w - 12, b) + T(26, 20, "1", "soft", "end") + T(26, b + 1, "0", "soft", "end") + T(w - 14, y(0.05) - 7, "0.05", "b", "end") + T(w / 2, H - 6, "72 种算法", "soft") + list.map((q, i) => D(x(i), y(q.p), w < 480 ? 2.6 : 3.8, q.p < 0.05 ? "b" : "soft half")).join("") + (own ? list.map((q, i) => (st.tries.some((t) => same(t.o, q.o)) ? `<circle class="halo" cx="${x(i).toFixed(1)}" cy="${y(q.p).toFixed(1)}" r="7"/>` : "")).join("") : ""), `72 种算法的 p 值，${list.filter((q) => q.p < 0.05).length} 种小于 0.05`)
  })
  const say = () => {
    const k = list.filter((q) => q.p < 0.05).length, mine = st.tries.filter((t) => t.p < 0.05).length
    $("#count", host).innerHTML = `${k ? `有 <b class="b">${k}</b> 种小于 0.05，随便挑一种都能写成一篇。` : "这一份运气不好，72 种都不够小。"}${own ? `你试了 ${st.tries.length} 种（画圈的），碰上 ${mine} 种。` : ""}`
    $("#tally", host).innerHTML = tally.map((v) => `<i class="${v ? "hit" : ""}"></i>`).join("")
    if (tally.length) $("#tsay", host).textContent = `换过 ${tally.length} 份，有 ${tally.filter(Boolean).length} 份至少能挑出一种「显著」。`
  }
  const roll = (n) => { own = false; for (let i = 0; i < n; i++) { list = all(Math.floor(Math.random() * 2 ** 31)); tally.push(list[0].p < 0.05) } if (tally.length > 200) tally.splice(0, tally.length - 200); g(); say() }
  $("#roll", host).onclick = () => roll(1)
  $("#roll20", host).onclick = () => roll(20)
  $("#again", host).onclick = () => { save((s) => (s.study = fresh())); ctx.go(1) }
  say()
}

// ---------- 3 怎么回事 ----------
const BALLS = (() => { const r = rng(31), out = []; for (let i = 0; i < 16; i++) out.push(1 + r.int(19)); return [...out, 0] })() // 示意：第 17 个掉进最左一格
const X = (b) => 31 + b * 22
function film() {
  let s = ""
  for (let i = 0; i <= 20; i++) s += `<path class="ink ${i < 2 ? "b" : "soft"}" d="M${20 + i * 22} ${i < 2 ? 176 : 200}V250"/>`
  const seen = {}
  s += BALLS.map((b) => { const k = (seen[b] = (seen[b] ?? 0) + 1); return `<circle class="ball ${b ? "" : "hit"}" cx="${X(b)}" cy="0" r="8.500" data-y="${250 - 9 - (k - 1) * 17}"/>` }).join("")
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="p 值像小球一样落进二十个格子"><path class="wash b" d="M20 176H42V250H20Z"/><path class="ink bold" d="M12 250H470"/>${s}<text class="b m" x="12" y="280" text-anchor="start">小于 0.05</text><text class="soft m" x="464" y="280" text-anchor="end">p 从 0 到 1，分成 20 格</text><text class="m" id="cnt" x="464" y="28" text-anchor="end"></text>
  <g id="paper">${draw(150, 130, (p) => { p.ink(rect(8, 6, 130, 116)); p.ink(line(24, 80, 122, 80) + line(24, 94, 118, 94) + line(24, 108, 96, 108), "soft") }).replace("<svg", '<svg x="150" y="46" width="150" height="130"')}<text class="m" x="223" y="74" text-anchor="middle">喝茶有用</text><circle class="ball hit" cx="223" cy="98" r="8.500"/></g></svg>`
}
const at = (i) => (i === 0 ? 1.5 : 6 + ((i - 1) / 15) * 11) // 每个球什么时候落
export function pose(t, q) {
  const svg = q("svg"), balls = svg.querySelectorAll(":scope > .ball"), fade = ease((t - 23) / 2)
  let n = 0
  balls.forEach((c, i) => { const u = clamp((t - at(i)) / 0.9, 0, 1), y = -12 + (+c.dataset.y + 12) * u * u; c.setAttribute("cy", y.toFixed(1)); c.setAttribute("opacity", i === 16 ? 1 : 1 - 0.85 * fade); if (u >= 1) n++; if (i === 16) c.setAttribute("r", (8.5 + (t > 18.2 && t < 23 ? 3 * Math.sin(Math.min(1, (t - 18.2) / 0.8) * Math.PI) : 0)).toFixed(1)) })
  q("#cnt").textContent = n ? `看了 ${n} 次` : ""
  q("#paper").setAttribute("opacity", fade)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>多看几次，总有一次碰上</h2><div id="film"></div><p class="note">${tag("math")} 真的没有效果时，p 落在 0 到 1 的哪里都一样可能。</p>`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "没有效果时，算一次 p，等于掷一个球。落进哪格都一样可能。" }, { t: 6, cap: "换一种算法，就再掷一个。多加几个人，再掷一个。" }, { t: 18, cap: "最左一格只占二十分之一。可是掷得多了，总会有一个进去。" }, { t: 23, cap: "论文里只写了进去的这一个。前面那些，读的人看不到。" }] })
}

// ---------- 4 再深一层 ----------
function walk(seed) { // 边加人边看：每组 20 人起，每次加 10
  const r = rng(seed), pts = []
  let a = 0, a2 = 0, b = 0, b2 = 0
  for (let n = 1; n <= 100; n++) { const x = r.norm(), y = r.norm(); a += x; a2 += x * x; b += y; b2 += y * y; if (n >= 10) { const sp = Math.sqrt((a2 - (a * a) / n + b2 - (b * b) / n) / (2 * n - 2)); pts.push({ n, t: ((b - a) / n / sp) * Math.sqrt(n / 2), c: tCrit(2 * n - 2) }) } }
  return pts
}
function step4(host, ctx) {
  let k = 5, seed = 1
  while (!walk(seed).some((q) => q.n >= 20 && q.n % 10 === 0 && Math.abs(q.t) > q.c) || Math.abs(walk(seed).at(-1).t) > 1.9) seed++ // 先给一条中途碰线、最后又回来的
  const any = peek(4000)
  const figure = (w, i) => {
    const H = 250, b = H - 34, l = 34, rr = w - 14
    if (i === 0) { const bw = (w - 28) / 20; return plot(w, H, Array.from({ length: 20 }, (_, j) => `<rect class="bar ${j ? "" : "b"}" x="${(14 + j * bw + 1.5).toFixed(1)}" y="${b - 96}" width="${(bw - 3).toFixed(1)}" height="96"/>`).join("") + L(14, b, w - 14, b) + T(14, b + 22, "0", "soft", "start") + T(rr, b + 22, "1", "soft", "end") + T(16, b - 108, "5%", "hand b", "start"), "二十格一样高") }
    if (i <= 3) {
      const x = (v) => l + (v / 80) * (rr - l), y = (p) => b - p * (b - 18), pts = Array.from({ length: 81 }, (_, j) => [x(j), y(i === 1 ? 0.95 ** j : 1 - 0.95 ** j)]), kk = i === 3 ? 18 : k, v = i === 1 ? 0.95 ** kk : 1 - 0.95 ** kk
      return plot(w, H, L(l, b, rr, b) + L(l, 14, l, b) + T(l - 5, 24, "1", "soft", "end") + T(l - 5, b, "0", "soft", "end") + T(rr, b + 22, i === 3 ? "相当于独立地试几次" : "独立地试几次", "soft", "end") + (i === 3 ? L(l, y(0.607), x(18.2), y(0.607), "b dash") + T(l + 6, y(0.607) - 8, "60.7%", "hand b", "start") : "") + P(pts, i === 1 ? "a bold" : "b bold") + L(x(kk), y(v), x(kk), b, "soft dash") + D(x(kk), y(v), 6, i === 1 ? "a" : "b") + T(x(kk), b + 22, kk, "m") + T(clamp(x(kk) + 12, 0, w - 96), clamp(y(v) + (i === 1 ? -12 : 22), 20, b - 8), i === 3 ? "" : pct(v), "hand xl " + (i === 1 ? "a" : "b"), "start"), i === 1 ? "一次都没碰上的可能" : "至少碰上一次的可能")
    }
    if (i === 4) {
      const pts = walk(seed), x = (n) => l + ((n - 10) / 90) * (rr - l), y = (t) => (b + 14) / 2 - (clamp(t, -3.6, 3.6) / 3.6) * ((b - 14) / 2), hit = pts.find((q) => q.n >= 20 && q.n % 10 === 0 && Math.abs(q.t) > q.c)
      return plot(w, H, L(l, y(0), rr, y(0), "soft dash") + P(pts.map((q) => [x(q.n), y(q.c)]), "b bold") + P(pts.map((q) => [x(q.n), y(-q.c)]), "b bold") + T(rr, y(3.1), "过线就停，宣布显著", "hand b", "end") + P(pts.map((q) => [x(q.n), y(q.t)]), "bold") + pts.filter((q) => q.n >= 20 && q.n % 10 === 0).map((q) => D(x(q.n), y(q.t), 4, Math.abs(q.t) > q.c ? "b" : "soft")).join("") + (hit ? `<circle class="halo" cx="${x(hit.n)}" cy="${y(hit.t)}" r="10"/>` : "") + T(l, b + 24, "每组 10 人", "soft", "start") + T(rr, b + 24, "100 人", "soft", "end"), "一边加人一边看，曲线乱走，有时会碰线")
    }
    const x = (v) => 14 + (v / 0.65) * (w - 74), rows = [["随便挑", 0.607, "b"], ["每次门槛改成 0.05 ÷ 72", 1 - 0.95, "a"], ["先写好，只算一种", 0.05, "a"]]
    return plot(w, 200, rows.map(([n, v, c], j) => T(14, 26 + j * 62, n, "m", "start") + `<rect class="bar ${c}" x="14" y="${36 + j * 62}" width="${(x(v) - 14).toFixed(1)}" height="16"/>` + T(x(v) + 8, 50 + j * 62, j === 1 ? "最多 5%" : pct(v, j ? 0 : 1), "hand " + c, "start")).join(""), "三种做法的误报")
  }
  const steps = [
    { f: "P(p &lt; 0.05) = 0.05", s: "没有效果时，二十格一样高。算一次，误报就是 5%。这个 5% 只对算一次成立。" },
    { f: "k 次都没碰上 = 0.95<sup>k</sup>", s: "各次互不相干时，概率相乘。", side: `<label class="slide">试几次 <output data-k>5</output><input class="kk" id="k1" type="range" min="1" max="80" value="5"></label>` },
    { f: "至少碰上一次 = 1 − 0.95<sup>k</sup>", s: "试 14 次，碰上的可能就过半了。", side: `<label class="slide">试几次 <output data-k>5</output><input class="kk" id="k2" type="range" min="1" max="80" value="5"></label>` },
    { f: "1 − 0.95<sup>18</sup> ≈ 0.60", s: "72 种算法用的是同一批人，彼此很像，不能当 72 次算。论文模拟出来是 60.7%，相当于独立地试了 18 次左右。" },
    { f: `边加人边看 ≈ ${pct(any, 0)}`, s: "从每组 20 人开始，每加 10 人看一眼，看到 100 人。明明只比一件事，误报也不止 5%。这个数是刚才在你这里模拟 4000 次得到的。", side: '<button type="button" id="re">再走一次</button>' },
    { f: "先写好，或者门槛除以次数", s: "看数据以前把算法写死，就还是一次。非要试 72 次，每次的门槛就得除以 72，总误报才不超过 5%。" },
  ]
  host.innerHTML = `<h2>碰上一次的可能，怎么算</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  $$(".kk", host).forEach((e) => (e.oninput = () => { k = +e.value; $$(".kk", host).forEach((q) => (q.value = k)); $$("[data-k]", host).forEach((q) => (q.textContent = k)); redraw() }))
  $("#re", host).onclick = () => { seed = 1000 + Math.floor(Math.random() * 1e6); redraw() }
  exercise($("#ex", host), { q: "独立地试 5 次，想让总误报还是 5%，每次的门槛定多少？", ok: (v) => v >= 0.0099 && v <= 0.0103, right: "解 1 − (1 − a)⁵ = 0.05，得 a = 0.0102。直接除以 5 得 0.01，几乎一样。", wrong: "解 1 − (1 − a)⁵ = 0.05，或者先用 0.05 ÷ 5 估一个。" })
}

// ---------- 5 靠不靠谱 ----------
const ROWS = [["多看一个成绩", 9.5, 9.9], ["不够就加 10 人", 7.7, 7.7], ["把性别算进来", 11.7, 11.7], ["挑着比几组", 12.6, 13.0], ["四招一起用", 60.7, 62.0]] // 论文表 1；自己模拟 15000 次
function step5(host, ctx) {
  let live = null
  host.innerHTML = `<h2>四招一起用，六成会「显著」</h2><div class="wide" id="ev"></div><div class="row mid"><button type="button" id="run">在这台设备上跑 2000 份</button><span class="out" id="prog" aria-live="polite"></span></div><div class="verdict">${stamp("ok")}<div><p>${tag("math")} 2011 年的论文模拟了 15000 份没有效果的数据。这里照着重算了一遍，数字对得上。</p><p>2023 年另一组人试了更多招数，结论一样：每一招都会抬高误报，招数叠起来更高。</p></div></div><h3>放到真实的研究里</h3><div class="wide" id="osc"></div><p class="lead">一百项心理学研究重做一遍，显著的从 97% 掉到 36%。常说的原因有三个：人少、只发表好看的、乱试。</p>${fold("来源", `<ul class="src"><li>Simmons、Nelson 和 Simonsohn 2011，表 1。每组 20 人，两个成绩的相关是 0.5。</li><li>Stefan 和 Schönbrodt 2023，十二类招数的模拟。读了正文的大部分。</li><li>Open Science Collaboration 2015，一百项研究的重做。</li></ul>`)}`
  const go = chart($("#ev", host), ctx, (w) => {
    const l = w < 480 ? 14 : 150, x = (v) => l + (v / 70) * (w - l - 58), rh = w < 480 ? 62 : 48, H = ROWS.length * rh + 34
    return plot(w, H, ROWS.map(([n, a, b], i) => { const y = 8 + i * rh + (w < 480 ? 20 : 4), v = i === 4 && live != null ? live : b; return (w < 480 ? T(14, y - 6, n, "m", "start") : T(l - 12, y + 19, n, "m", "end")) + `<rect class="bar b" x="${l}" y="${y}" width="${(x(a) - l).toFixed(1)}" height="13"/><rect class="bar a" x="${l}" y="${y + 16}" width="${(x(v) - l).toFixed(1)}" height="13"/>` + T(x(a) + 6, y + 11, a.toFixed(1) + "%", "b sm", "start") + T(x(v) + 6, y + 28, v.toFixed(1) + "%", "a sm", "start") }).join("") + L(x(5), 4, x(5), H - 28, "soft dash") + T(x(5), H - 10, "该有的 5%", "soft sm") + T(w - 14, H - 10, live != null ? "上：论文，下：重算（末行是你的）" : "上：论文，下：重算", "soft sm", "end"), "论文和重算的误报率")
  })
  chart($("#osc", host), ctx, (w) => { const cell = Math.min(24, (w - 76) / 20), x0 = (w - 20 * cell - 48) / 2, one = (y, n, name, c) => T(x0, y + 14, name, "m " + c, "start") + Array.from({ length: 40 }, (_, i) => `<rect class="bar ${i < Math.round(n * 0.4) ? c : "off"}" x="${(x0 + (i % 20) * cell).toFixed(1)}" y="${y + 22 + Math.floor(i / 20) * 20}" width="${(cell - 4).toFixed(1)}" height="14"/>`).join("") + T(x0 + 6 + 20 * cell, y + 46, n + "%", "hand " + c, "start"); return plot(w, 150, one(0, 97, "原来的论文", "a") + one(74, 36, "重做", "b"), "原来 97% 显著，重做 36%") })
  $("#run", host).onclick = () => {
    const btn = $("#run", host), say = $("#prog", host), all = 2000, base = Math.floor(Math.random() * 2 ** 30)
    let i = 0, hit = 0, dead = false
    btn.disabled = true
    ctx.end(() => (dead = true))
    const go2 = () => { if (dead) return; const until = performance.now() + 12; while (i < all && performance.now() < until) { const q = study(base + i++); if (ALL.some((o) => analyse(q, o).p < 0.05)) hit++ } say.textContent = `${i} 份，${hit} 份碰上`; if (i < all) requestAnimationFrame(go2); else { live = (hit / all) * 100; btn.disabled = false; btn.textContent = "再跑一遍"; go() } }
    go2()
  }
}

export default {
  id: "hack",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "先写下来，再看数据", art: (p) => { p.wash(block(120, 20, 240, 170), "a"); p.ink(rect(118, 18, 244, 174)); ["主要看哪个成绩", "一共收多少人", "哪些因素算进去", "比哪几组"].forEach((s, i) => { p.text(172, 58 + i * 38, s, "m left"); p.ink(rect(138, 44 + i * 38, 18, 18)); if (i < 3) p.ink(poly([141, 52 + i * 38], [147, 59 + i * 38], [161, 40 + i * 38]), "a bold") }); p.ink(poly([372, 150], [404, 78], [414, 84], [384, 154], [370, 162], [372, 150]), "b bold") }, text: "下次做作业或自己的研究，打开数据以前先写这四行，存好日期。改主意也行，写明是看了数据以后改的。", note: "这也是正式研究「预先登记」的意思。", ask: "独立地试 5 次，至少碰上一次假的「显著」，可能性是多少？怎么算？", ans: "先算一次都没碰上：0.95⁵ ≈ 0.774。再用 1 减：约 22.6%。" },
}
