// 找得到「外向基因」吗
import { cards, HUNT, need, topOf, SHARE, sameSide } from "./origin.js"
import { rng, z } from "./kernel.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "gene")
const WHO = ["50 个人", "500 个人", "5000 个人", "5 万人", "100 万人"]
const wan = (n) => (n >= 1e4 ? `${n >= 1e5 ? Math.round(n / 1e4).toLocaleString("en-US") : (n / 1e4).toFixed(1)} 万` : `${Math.round(n)} `)
let now = null

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= { seed: 1 + Math.floor(Math.random() * 9000), i: 0, g: [], pick: -1 }
  const at = cards(now.seed).at
  const show = (focus) => {
    const a = at[now.i]
    host.innerHTML = `<h2 tabindex="-1">${["一百张基因卡，哪张管外向？", "人多了十倍，还是那张吗？", "再多十倍，最后挑一次"][now.i]}</h2><p class="lead">颜色越深，带着这张卡的人和不带的人，外向差得越多。这次看了 <b>${WHO[now.i]}</b>。</p><div class="genes" role="group" aria-label="一百张基因卡">${a.map((r, k) => `<button type="button" data-k="${k}" aria-pressed="${k === now.pick}" aria-label="第 ${k + 1} 张，深浅 ${Math.abs(r).toFixed(2)}" style="--v:${Math.min(1, Math.abs(r) / 0.42).toFixed(3)}"></button>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" ${now.pick < 0 ? "disabled" : ""}>${now.i < 2 ? "就它，再找些人来看" : "就它了"}</button></div><p class="note">卡和人都是程序造的，一张卡代表一个位置。</p>`
    $$(".genes button", host).forEach((b) => (b.onclick = () => { now.pick = +b.dataset.k; $$(".genes button", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#ok", host).disabled = false }))
    $("#ok", host).onclick = () => { now.g.push(now.pick); if (++now.i < 3) return show(true); addRun(S, save, { id: "gene", at: new Date().toISOString(), seed: now.seed, g: now.g }); now = null; ctx.go(2) }
    if (focus) { $("h2", host).focus({ preventScroll: true }); scrollTo(0, 0) }
  }
  show()
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), seed = g?.seed ?? 5, at = cards(seed).at, pick = g?.g[0] ?? at[0].reduce((b, v, i) => (Math.abs(v) > Math.abs(at[0][b]) ? i : b), 0), v = HUNT.map((_, j) => Math.abs(at[j][pick])), swaps = g ? new Set(g.g).size - 1 : 0
  host.innerHTML = `<h2>${g ? "你挑的那张，人一多，颜色就没了" : "最深的那张，人一多，颜色就没了"}</h2><div class="wide" id="c"></div><p class="mark low">${g ? "你第一次挑的" : "50 人时最深的"}那张卡，五种人数各看一次</p><p class="lead">${swaps ? `三回里你换了 ${swaps} 次。` : ""}没有哪张卡专管外向。一百张里，有几十张真有一点点作用，最大的也不到 0.02。50 个人的时候，深浅几乎全是碰巧。</p><p class="lead">${tag("data")} 真的研究也是这样：2026 年那次看了六十一万到一百一十四万人，数出 1260 个位置，每个的作用都极小。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "换一副卡再找" : "先去找一找"}</button></div>`
  chart($("#c", host), ctx, (w) => { const H = 236, l = 40, r = w - 18, b = 186, y = (a) => b - (a / 0.55) * (b - 14), x = (j) => l + ((j + 0.4) / 4.7) * (r - l); return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [0, 0.2, 0.4].map((a) => T(l - 6, y(a) + 5, a, "soft", "end")).join("") + `<path class="area a2" d="M${HUNT.map((n, j) => `${x(j).toFixed(1)} ${y(1.96 / Math.sqrt(n)).toFixed(1)}`).join("L")}L${x(4).toFixed(1)} ${b}L${x(0).toFixed(1)} ${b}Z"/>` + P(v.map((a, j) => [x(j), y(Math.min(0.54, a))]), "b bold") + v.map((a, j) => D(x(j), y(Math.min(0.54, a)), 7, "b") + (j === 0 || j === 4 ? T(x(j) + (j ? 0 : 12), y(Math.min(0.54, a)) - (j ? 14 : 4), a < 0.01 ? a.toFixed(3) : a.toFixed(2), "hand b", j ? "middle" : "start") : "") + T(x(j), b + 22, ["50", "500", "5000", "5 万", "100 万"][j], "soft")).join("") + T(r, b + 44, "看了多少人", "soft", "end") + T(x(1) + 6, y(0.15), "阴影：碰巧也会有的深浅", "soft", "start"), `那张卡的作用：${v.map((a, j) => `${WHO[j]} ${a.toFixed(3)}`).join("，")}`) })
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const CROWD = [[24, 206, 34], [44, 214, 38], [62, 204, 34], [80, 216, 40], [98, 206, 36], [116, 215, 40], [134, 207, 37], [150, 216, 42]]
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一只大箱子，旁边先是一个开关，后来是一大群小人在推">
  ${part("gr", (p) => p.ink(line(14, 218, 466, 218), "soft"))}
  ${part("box", (p) => { p.wash(block(-58, -92, 116, 90), "b"); p.ink(rect(-58, -92, 116, 90), "b bold"); p.text(0, -38, "外向", "m") })}
  ${part("sw", (p) => { p.ink(rect(-24, -34, 48, 68), "a bold"); p.wash(block(-10, -20, 20, 40), "a"); p.ink(line(0, 0, 14, -30), "a fat"); p.ink(curve([26, 0], [70, -40], [116, 8]), "a dash") })}
  ${part("many", (p) => CROWD.forEach(([x, y, h], i) => man(p, x, y, h, i % 2 ? "a" : "")))}
  ${part("few", (p) => { [[60, 92], [96, 92], [132, 92]].forEach(([x, y]) => man(p, x, y, 40)) })}${part("lots", (p) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) p.ink(oval(26 + i * 13, 64 + r * 15, 4), i % 3 ? "" : "a") })}
  <text class="m a" id="q1" x="240" y="32">一个开关</text><text class="m a" id="q2" x="240" y="32">一大群小人在推</text><text class="m" id="q3" x="240" y="32">多找些人来看</text>
  <text class="t b" id="n1" x="240" y="128">1260 个位置</text><text class="m" id="n2" x="240" y="160">合起来 4.8% 到 9.3%</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.8), B = fade(t, 10.6, 11.2), C = fade(t, 17.4, 18, 23), E = fade(t, 23.8), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  const x = 240 + 130 * fade(t, 5, 7, 9.6, 10.6) + 90 * fade(t, 12, 17)
  put(q, "gr", 0, 0, 1 - E * 0.7); put(q, "box", x, 218, 1 - E); put(q, "sw", 96, 150, A); put(q, "many", x - 240 + 18, 0, B * (1 - E * 0.75)); put(q, "few", 0, 0, C * (1 - fade(t, 20))); put(q, "lots", 0, 0, C * fade(t, 20))
  op("q1", A); op("q2", B * (1 - fade(t, 16.8))); op("q3", C); op("n1", E); op("n2", E)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是一个开关，还是一大群小推手？</h2><div id="film"></div>${fold("那小推手们各管什么", `<p>大多还不知道。这一百多万人的研究说，相关的位置多半和大脑里的细胞有关，没有看到某一种「快乐物质」专管某一样性格。</p><p>同一个位置常常同时跟好几件事沾一点边，所以很难说它「是」什么基因。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "双胞胎说，外向有一部分是遗传的。那基因在哪儿？" }, { t: 3.6, cap: "第一种解释：有个开关。拨一下，人就外向了。" }, { t: 10.4, cap: "第二种解释：成千上万个小推手，每个只使一丁点劲。" }, { t: 17.2, cap: "怎么分？多找些人。要是有开关，人越多它越显眼。" }, { t: 20, cap: "要是小推手，人少时什么都看不清，人多了才一个一个冒出来。" }, { t: 23.6, cap: "2026 年，61 万到 114 万人：没有开关，冒出来 1260 个小位置。" }, { t: 28, cap: "一万六千多个常见位置合起来，也只解释 4.8% 到 9.3%。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let n = 50, lg = -2
  const noise = (() => { const g = rng(12); return Array.from({ length: 100 }, () => g.norm()) })()
  const fog = (w) => { const s = 1 / Math.sqrt(n), H = 240, l = 40, r = w - 12, y = (v) => 104 - (clamp(v, -0.46, 0.46) / 0.46) * 92, over = noise.filter((v) => Math.abs(v) > 1.96).length; return plot(w, H, [0.4, 0.2, 0, -0.2, -0.4].map((a) => T(l - 6, y(a) + 5, a, "soft", "end")).join("") + L(l, y(0), r, y(0), "soft") + [1, -1].map((k) => L(l, y(k * 1.96 * s), r, y(k * 1.96 * s), "b dash")).join("") + noise.map((v, i) => D(l + 8 + (i / 99) * (r - l - 16), y(v * s), 4, Math.abs(v) > 1.96 ? "b" : "a")).join("") + T((l + r) / 2, 228, `${over} 张碰巧过线，最深 ${Math.max(...noise.map((v) => Math.abs(v * s))).toFixed(2)}`, "hand b"), `${n} 人，一百张没用的卡，${over} 张过线，晃动约 ${s.toFixed(3)}`) }
  const bar = (fix) => (w) => { const q = fix ?? 10 ** lg, N = need(q), H = 260, l = 58, r = w - 16, b = 200, x = (v) => l + ((-Math.log10(v) - 2) / 3.6) * (r - l), y = (v) => b - ((Math.log10(v) - 3) / 4.2) * (b - 14); return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [[1e4, "1 万"], [1e5, "10 万"], [1e6, "100 万"], [1e7, "1000 万"]].map(([v, s]) => T(l - 6, y(v) + 5, s, "soft", "end")).join("") + [[1e-2, "1%"], [1e-3, "0.1%"], [1e-4, "0.01%"], [1e-5, "0.001%"]].map(([v, s], i) => T(x(v), b + 22, s, "soft", i ? "middle" : "start")).join("") + L(l, y(1.14e6), r, y(1.14e6), "soft dash") + T(r, y(1.14e6) + 20, "现在最多 114 万人", "soft", "end") + P([[x(1e-2), y(need(1e-2))], [x(10 ** -5.6), y(need(10 ** -5.6))]], "a bold") + D(x(q), y(N), 8, "b") + (x(q) < l + 110 ? T(x(q) + 14, y(N) + 6, `要 ${wan(N)}人`, "hand b", "start") : T(x(q) - 12, y(N) - 12, `要 ${wan(N)}人`, "hand b", "end")) + T(r, b + 46, "一个位置解释几成差别", "soft", "end"), `一个位置解释 ${(q * 100).toFixed(5)}%，要 ${wan(N)}人`) }
  const hit = (w) => { const H = 206, l = (w - Math.min(w - 20, 380)) / 2, s = Math.min(w - 20, 380) / 20, k = Math.round(sameSide(0.19) * 100); return plot(w, H, Array.from({ length: 100 }, (_, i) => D(l + ((i % 20) + 0.5) * s, 20 + Math.floor(i / 20) * 26, 6, i < 50 ? "soft" : i < k ? "b" : "off")).join("") + T(w / 2, 166, `一百对人，猜谁更外向，猜中约 ${k} 对`, "hand") + T(w / 2, 192, "灰的那五十对，瞎猜也能中", "soft"), `相关 0.19，一百对猜中 ${k} 对`) }
  const gap = (w) => { const l = 14, r = w - 60, H = SHARE.length * 50 + 16; return plot(w, H, SHARE.map(([s, v], i) => { const y = 18 + i * 50, wd = (v / 0.47) * (r - l); return T(l, y, s, "hand", "start") + `<rect class="bar ${i < 2 ? "b" : "a"}" x="${l}" y="${y + 8}" width="${wd.toFixed(1)}" height="16"/>` + T(l + wd + 8, y + 22, `${+(v * 100).toFixed(1)}%`, "hand", "start") }).join(""), SHARE.map(([s, v]) => `${s} ${+(v * 100).toFixed(1)}%`).join("，")) }
  const figs = [fog, bar(), bar(0.093 / 16180), hit, gap, gap]
  const steps = [
    { f: `晃动 ≈ ${frac("1", "√人数")}`, s: `${tag("math")} 这一百张卡全都没用，照样有几张过线：查一百次，平均碰巧中五次。人越少，没用的卡颜色越深，50 人时最深的那张大约 ${topOf(100, 50).toFixed(2)}。拖一拖人数。`, side: slide("n", "看了多少人", 1.7, 5, 0.05, 1.7, "50") },
    { f: `人数 = ${frac("(5.45 + 0.84)²", "一个位置解释的差别")}`, s: `${tag("math")} 位置有上百万个，线就要严得多：碰巧过线的机会压到两千万分之一，对应 5.45。再加 0.84，保证八成机会看得见。分子约 39.6。作用小十倍，人就要多十倍。`, side: slide("q", "一个位置解释的差别", -5.5, -2, 0.05, -2, "1%") },
    { f: "9.3% ÷ 16180 个位置", s: `${tag("math")} 外向合起来 9.3%，要是平分给一万六千多个位置，每个只有百万分之六，要六百多万人才看得见。所以现在冒出来的，是里面个头最大的那些。中间那种大小，刚好要一百万人左右。` },
    { f: "把小推手加起来，能猜人吗", s: `${tag("data")} 把找到的作用加成一个总分，去猜没见过的人，外向的相关是 0.19。${tag("math")} 用二楼那条式子换算：随便抽两个人，猜谁更外向，猜中 56%。机器只看「喜欢」都有 69%。所以验个血算性格，现在不靠谱。` },
    { f: "四成和一成，中间那截在哪", s: `${tag("data")} 同样说外向这类性格，双胞胎算出近五成，数位置只数出一成左右，家人和收养夹在中间。橙色是看亲人像不像，青色是真的去数。` },
    { f: "现在还不清楚的", s: `${tag("open")} 少的那截，可能藏在很少见的位置里，可能要几个凑齐才起作用，也可能双胞胎本来就算高了。上一题的「凑齐」就是其中一种。另外，这批人大多是欧洲血统，换一群人，总分会更不准。` },
  ]
  host.innerHTML = `<h2>作用越小，要的人越多</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "n", (v) => { n = Math.round(10 ** v); redraw() }, (v) => Math.round(10 ** v).toLocaleString("en-US")); drag(host, "q", (v) => { lg = v; redraw() }, (v) => `${+(10 ** (v + 2)).toPrecision(2)}%`)
  exercise($("#ex", host), { q: "一个位置解释 0.01% 的差别，也就是 0.0001。八成机会看见它，要多少万人？", unit: "万人", ok: (v) => Math.abs(v - 39.6) < 1, right: "39.6 ÷ 0.0001 = 396000，约 40 万人。", wrong: "用 39.6 除以 0.0001，再换成万。" })
}

// ---------- 5 靠不靠谱 ----------
const STORY = [["1996，说找到了", 123, "b"], ["2008，重做外向，没有", 309, "a"], ["2009，另一个，没有", 3913, "a"], ["2019，十八个一起查，没有", 621214, "a"], ["2026，数出 1260 个小的", 1140000, "a"]]
function step5(host, ctx) {
  host.innerHTML = `<h2>明星基因没站住，小推手站住了</h2><div class="wide" id="ev"></div><p class="mark">每次看了多少人，每格十倍</p><div class="verdict">${stamp("gone")}<div><p><b>「发现了某某基因」</b></p><p>${tag("data")} 1996 年有两篇说，一个叫 DRD4 的基因管「爱新鲜」。后来从四万人里挑出最外向和最内向的 309 个，外向和它没关系。另一个有名的，说是管「爱担心」，3913 人里差别是 0.01。</p><p>2019 年用六十二万人查了十八个有名的基因和抑郁，不比随手拿的基因强。</p></div></div><div class="verdict">${stamp("ok")}<div><p><b>「成千上万个小作用」</b></p><p>${tag("data")} 46 批人合起来，在不同国家、不同年纪、别人打的分里，方向大体一样。拿亲兄弟姐妹互相比，也基本还在。</p></div></div>${src(["Schwaba 等 2026，发表版只读了摘要：1260 个位置，4.8% 到 9.3%，扣掉尺子的抖是 9.3% 到 13.3%。16180 个位置、总分的 0.19、每个位置的大小，来自 2025 年的预印本，那一版的个别数字和发表版不同。", "Ebstein 等 1996 和 Benjamin 等 1996，读自 1999 年 Paterson 等的评论。后一篇是 315 人。", "Munafò 等 2008，只读了摘要；外向没有，「爱新鲜」那一样他们说也许有一点。", "Terracciano 等 2009；Border 等 2019，读了大部分，查的是抑郁，不是性格。", "双胞胎和收养的数字同上一题，说的是各种性格合起来，不只外向。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, STORY.map(([name, v, c]) => ({ name, v: Math.log10(v), c, say: v >= 1e4 ? `${Math.round(v / 1e4)} 万` : `${v}` })), { min: 1.5, max: 6.3, ticks: [2, 3, 4, 5, 6], show: (v) => ["", "", "100", "1000", "1 万", "10 万", "100 万"][v] ?? "", gap: 50, label: STORY.map(([s, v]) => `${s}：${v} 人`).join("；") }))
}

export default {
  id: "gene",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看到「发现了某某基因」，先找人数", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); p.ink(rect(44, 26, 176, 150), "bold"); p.ink(line(62, 92, 200, 92) + line(62, 112, 200, 112) + line(62, 132, 170, 132), "soft"); p.text(132, 66, "发现外向基因", "m b"); p.wash(disc(172, 150, 26), "a"); p.ink(oval(172, 150, 27), "a fat"); p.ink(line(192, 170, 216, 196), "a fat"); p.text(172, 156, "50", "m"); for (let i = 0; i < 7; i++) man(p, 262 + i * 29, 204, 44 + ((i * 7) % 16), i % 2 ? "a" : "") }, text: "新闻里翻到人数。几百个人就说找到了一个基因，先放一放；几十万人，说的是一堆小作用，那像样。要是有人卖你「测基因看性格」，记得 56% 离瞎猜的 50% 有多近。", note: "「几百人先放一放」是从上面那条式子推出来的。", ask: "为什么 50 个人的时候，没用的卡反而颜色最深？", ans: "人少，碰巧的晃动大，大约是一除以根号人数。没用的卡也会晃到很深，一百张里总有几张最显眼。" },
}
