// 怎么问才问得出真话
import { duel, sup, HIDE, three, talk, lift } from "./lie.js"
import { gap } from "./saw.js"
import { pdf } from "./kernel.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "listen" && r.a?.length === 3), r0 = (v) => Math.round(v)
const WHO = ["阿青", "阿橙"], HOW = ["first", "later"], NAME = ["先亮照片", "先请他讲"]
// 三件编的小事。went：照着照片讲，或者自己讲到；gone：没提；oh：看了照片以后改口
const CASES = [
  { what: "饼干", place: "厨房", when: "三点", went: ["我三点去过厨房，倒了一杯水。桌上好像有饼干，我没碰。", "三点我去厨房找勺子，拿了就走。"], show: ["对，三点我在厨房，倒水。", "对，三点我去找过勺子。"], gone: ["我下午一直在院子里浇花，没进过屋。", "我三点在楼上听歌，没下来过。"], oh: ["哦，那我是进去倒过一杯水，忘了说。", "啊，对，找过一次勺子，没想起来。"], um: ["三点？我去过吗……哦，好像倒过一杯水。", "厨房？让我想想……可能找过勺子吧。"] },
  { what: "雨伞", place: "门口", when: "五点", went: ["五点多我在门口换鞋，看见架子上有三把伞。", "我五点去门口取过报纸，然后回屋了。"], show: ["对，五点我在门口换鞋。", "对，我去取过报纸。"], gone: ["我五点就在屋里写作业，没去过门口。", "下午我都在睡觉，没出过房间。"], oh: ["哦，换过一次鞋，很快就回去了。", "对对，取过报纸，这个我漏了。"], um: ["五点？不会吧……哦，可能换过一次鞋。", "门口？让我想想……好像取过报纸。"] },
  { what: "图书室的书", place: "图书室", when: "中午", went: ["中午我去图书室还笔，那时候桌上有好几本书。", "我中午进去找过位子，没坐下就走了。"], show: ["对，中午我去还笔。", "对，我进去找过位子。"], gone: ["中午我一直在食堂，没去过图书室。", "我中午在操场打球，没去那边。"], oh: ["哦，还过一支笔，我以为你问的是下午。", "对，进去看了一眼，这个忘了。"], um: ["中午？我记不清了……好像还过一支笔。", "图书室？让我想想……可能进去看过一眼。"] },
]

// ---------- 1 先做 ----------
let now = null
const shot = (c) => draw(300, 176, (p) => { p.wash(block(8, 8, 284, 160), "s"); p.ink(rect(8, 8, 284, 160), "bold"); p.ink(rect(196, 40, 62, 122), "bold"); p.ink(oval(248, 104, 3)); man(p, 92, 160, 92, "soft bold"); man(p, 146, 160, 88, "soft bold"); p.text(60, 36, c.when, "m b"); p.text(227, 32, c.place, "m") }, { cls: "go", label: `一张照片：${c.when}，两个人都去过${c.place}` })
const bub = (i, s, k = "") => `<div class="say9 ${i ? "b" : "a"} ${k}"><b>${WHO[i]}</b><p>${s}</p></div>`
function step1(host, ctx) {
  now ??= { seed: 1 + Math.floor(Math.random() * 1e6), a: [], how: null }
  const R = three(now.seed)
  const round = () => {
    const k = now.a.length, r = R[k], c = CASES[r.c], mark = `<p class="mark">第 ${k + 1} 件，一共 3 件</p>`
    const pick = () => {
      host.innerHTML = `<h2 tabindex="-1">${c.what}不见了，两个人里有一个拿了</h2><div class="shot9">${shot(c)}</div><p class="lead">你手里有一张照片：${c.when}，两个人都去过${c.place}。他们还不知道你有照片。你先做哪一样？</p><div class="row mid"><button type="button" data-h="0">先亮照片</button><button type="button" data-h="1">先请他们讲</button></div>${mark}`
      $$("[data-h]", host).forEach((b) => (b.onclick = () => { now.how = +b.dataset.h; hear() })); $("h2", host).focus({ preventScroll: true })
    }
    const hear = () => {
      const h = now.how, odd = talk(r, HOW[h])
      const lines = [0, 1].map((i) => (h ? bub(i, odd[i] ? c.gone[i] : c.went[i]) : bub(i, odd[i] ? c.um[i] : c.show[i]))).join("")
      host.innerHTML = `<h2 tabindex="-1">${h ? "他们先讲，然后你亮出照片" : "你亮出照片，他们照着解释"}</h2><div class="talk9">${h ? lines + `<p class="mark">你把照片放在桌上：${c.when}，${c.place}</p>` + [0, 1].map((i) => (odd[i] ? bub(i, c.oh[i], "again") : bub(i, "对，就是我刚才说的那次。", "again"))).join("") : `<p class="mark">你把照片放在桌上：${c.when}，${c.place}</p>` + lines}</div><p class="lead">你觉得是谁拿的？</p><div class="row mid">${WHO.map((w, i) => `<button type="button" data-g="${i}">${w}</button>`).join("")}</div>${mark}`
      $$("[data-g]", host).forEach((b) => (b.onclick = () => { now.a.push([h, +b.dataset.g]); now.how = null; if (now.a.length < 3) return round(); addRun(S, save, { id: "listen", at: new Date().toISOString(), seed: now.seed, a: now.a }); now = null; ctx.go(2) })); $("h2", host).focus({ preventScroll: true })
    }
    now.how == null ? pick() : hear()
  }
  if (now.a.length || now.how != null) return round()
  host.innerHTML = `<h2>这回换你来问话</h2><div class="wide">${draw(480, 150, (p) => { p.ink(line(20, 142, 460, 142), "soft"); man(p, 100, 140, 108, "bold"); p.wash(block(150, 70, 64, 44), "b"); p.ink(rect(150, 70, 64, 44) + line(122, 92, 150, 92), "b bold"); man(p, 330, 140, 100, "a bold"); man(p, 400, 140, 100, "b bold") }, { cls: "go", label: "你手里拿着一张照片，对面站着两个人" })}</div><p class="lead">三件小事，每件两个人，其中一个拿了东西。两个人都是程序演的。你手里有一张照片，什么时候拿出来，你说了算。</p><div class="row mid"><button type="button" class="main" id="go">开始问</button></div>`
  $("#go", host).onclick = round
}

// ---------- 2 你的结果 ----------
const sei = (w) => rows(w, [{ name: "没学过的问，说谎的人", v: 1.67, c: "soft", say: "1.67" }, { name: "没学过的问，说真话的人", v: 1.16, c: "soft", say: "1.16" }, { name: "学过晚点亮的问，说谎的人", v: 2.08, c: "b", say: "2.08" }, { name: "学过晚点亮的问，说真话的人", v: 1.1, c: "a", say: "1.10" }], { min: 0, max: 3, ticks: [0, 1, 2, 3], show: (v) => v, axis: "说法和证据有多对不上", label: "没学过：说谎 1.67，真话 1.16；学过：说谎 2.08，真话 1.10" })
function step2(host, ctx) {
  const g = runs().at(-1), R = g && three(g.seed), a = g?.a.map(([h, p], i) => ({ h, ok: p === R[i].taker, odd: talk(R[i], HOW[h]), r: R[i] })), n = a?.filter((x) => x.ok).length
  const line1 = (x, i) => { const t = x.r.taker, o = x.odd; return `<li><b>${CASES[x.r.c].what}</b><p>${NAME[x.h]}</p><p>${o[t] && !o[1 - t] ? "只有拿了的那个对不上" : o[t] && o[1 - t] ? "两个人都对不上" : o[1 - t] ? "只有没拿的那个对不上" : "两个人都对得上"}</p><p class="${x.ok ? "a" : "b"}">是${WHO[t]}，你${x.ok ? "猜对了" : "猜错了"}</p></li>` }
  host.innerHTML = `<h2>${g ? `三件事，你猜对了 ${n} 件` : "先听他讲，再亮照片，说法更容易对不上"}</h2>${g ? `<ul class="trio9">${a.map(line1).join("")}</ul><p class="lead">只有三件，看个样子。规则是我定的：先请他讲，拿了的人有 75% 不提自己去过，没拿的人也有 15% 会忘。先亮照片，两种人都多半照着照片讲，只有 15% 和 10% 讲得别扭。</p><div class="vill"><div><b>都先亮照片</b><p class="a">一千件大约猜对 ${r0(duel(...HIDE.first) * 1000)} 件</p></div><div><b>都先请他讲</b><p class="a">一千件大约猜对 ${r0(duel(...HIDE.later) * 1000)} 件</p></div></div>` : ""}<h3>82 个学警真的问过</h3><div class="wide" id="r"></div><p class="lead">${tag("data")} 一半人学过「先问，晚点再亮证据」。被问的人里，一半真的偷拿了钱包，是安排好的。学过的人问，说谎的更对不上；说真话的没变。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再问三件" : "先去问三件"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#r", host), ctx, sei)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((x) => x.id !== "listen"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="说法对不上，可能是在躲，也可能只是忘了。看没拿的人会不会也变多，就能分开">
  ${part("a", (p) => { p.wash(disc(100, 196, 28, 60), "a"); man(p, 100, 260, 114, "a bold"); p.text(100, 290, "没拿", "m a") })}${part("b", (p) => { p.wash(disc(380, 196, 28, 60), "b"); man(p, 380, 260, 114, "b bold"); p.text(380, 290, "拿了", "m b") })}
  ${part("ph", (p) => { p.wash(block(204, 176, 74, 54), "s"); p.ink(rect(204, 176, 74, 54), "bold"); p.text(241, 210, "照片", "m") })}
  ${part("s1", (p) => { p.ink(rect(16, 70, 178, 58) + poly([86, 128], [94, 142], [106, 128]), "a bold"); p.text(105, 107, "我去过厨房", "m a") })}
  ${part("s2", (p) => { p.ink(rect(288, 70, 178, 58) + poly([366, 128], [376, 142], [388, 128]), "b bold"); p.text(377, 107, "没去过厨房", "m b") })}
  ${part("s3", (p) => { p.ink(rect(288, 70, 178, 58) + poly([366, 128], [376, 142], [388, 128]), "bold"); p.text(377, 107, "好像忘了……", "m") })}
  <g id="bars">${[["没拿的", 90, "a"], ["拿了的", 170, "b"]].map(([n, y, c], i) => `<text class="m ${c}" x="112" y="${y + 24}" style="text-anchor:end">${n}</text><rect class="bar off" x="130" y="${y}" width="${[116, 167][i]}" height="16"/><rect id="g${i}" class="bar ${c}" x="130" y="${y + 20}" width="1" height="16"/>`).join("")}<text class="m" x="240" y="56">有多对不上</text><text class="m" x="240" y="252">灰：先亮　色：先听</text></g></svg>`
function pose(t, q) {
  const one = 1 - fade(t, 18, 18.6), Z = fade(t, 18.8, 19.4)
  put(q, "a", 0, 0, one); put(q, "b", 0, 0, one); put(q, "ph", 0, 0, one); put(q, "s1", 0, 0, one * fade(t, 1.6, 2.2)); put(q, "s2", 0, 0, one * fade(t, 4, 4.6, 9.4)); put(q, "s3", 0, 0, one * fade(t, 10.6, 11.2)); put(q, "bars", 0, 0, Z)
  ;[110, 208].forEach((b, i) => q("#g" + i).setAttribute("width", (1 + (b - 1) * fade(t, 20, 22)).toFixed(1)))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>他对不上，是在躲，还是忘了？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>忘事谁都会，没拿的人一样会忘。所以要是只因为忘了，晚点亮照片，两种人都会更对不上。</p><p>${tag("data")} 把好几项实验合起来：晚点亮证据，拿了的人对不上的程度高了 0.70 格，没拿的人几乎没动（−0.03）。</p><p>所以多出来的那些，主要是躲。没拿的人觉得「我又没做，照实讲就行」，反而把去过的地方都说了。</p><p>可是单看一个人，对不上还是可能只是忘了。</p>`)}`
  player($("#film", host), ctx, { dur: 26, svg: film(), tick: pose, marks: [{ t: 0, cap: "先不亮照片，请两个人从头讲一遍。没拿的人照实说自己去过。" }, { t: 3.8, cap: "第一种解释：拿了的人在躲，不提自己去过，就和照片对不上了。" }, { t: 10.2, cap: "第二种解释：他只是忘了。忘事谁都会。" }, { t: 18.4, cap: "忘事不分人，躲才分人。晚点亮照片，只有拿了的人更对不上。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let p = 0.75, q = 0.15, n = 41, late = 1, base = 0.46
  const chance = (w) => { const l = 14, W = w - 28, bar = (y, name, v, c) => T(l, y - 8, name, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="22"/><rect class="bar ${c}" x="${l}" y="${y}" width="${(W * v).toFixed(1)}" height="22"/>` + T(l + W, y - 8, pct(v, 0), "hand " + c, "end"); return plot(w, 226, bar(34, "拿了的，对不上", p, "b") + bar(98, "没拿的，对不上", q, "a") + T(w / 2, 170, `挑对的机会 ${pct(duel(p, q), 0)}`, "hand xl") + T(w / 2, 206, `50% + (${r0(p * 100)}% − ${r0(q * 100)}%) ÷ 2`, "hand soft"), `拿了的 ${pct(p, 0)}，没拿的 ${pct(q, 0)}，挑对 ${pct(duel(p, q), 0)}`) }
  const span = (w) => { const g = gap((35 / 41) * n, n, (23 / 41) * n, n), l = 16, r = w - 16, x = (v) => l + ((v + 0.1) / 0.8) * (r - l); return plot(w, 198, L(l, 90, r, 90) + [0, 0.2, 0.4, 0.6].map((v) => L(x(v), 90, x(v), 96) + T(x(v), 116, r0(v * 100), "soft")).join("") + L(x(0), 24, x(0), 90, "dash soft") + T(x(0), 18, "没差别", "hand soft", "start") + L(x(g.lo), 60, x(g.hi), 60, "b fat") + D(x(g.d), 60, 8, "b") + T(w / 2, 158, `差 29，区间 ${r0(g.lo * 100)} 到 ${r0(g.hi * 100)}`.replace("-", "−"), "hand xl b") + T(r, 190, "个百分点", "soft", "end"), `每组 ${n} 人：差 29，区间 ${r0(g.lo * 100)} 到 ${r0(g.hi * 100)}`) }
  const meta = (w) => { const d = late ? 1.72 : 0.86, l = 10, r = w - 10, b = 140, x = (v) => l + ((v + 3.2) / 8.2) * (r - l), y = (v) => b - v * 280, g = (m, k) => P(Array.from({ length: 65 }, (_, i) => [x(m - 3.2 + i * 0.1), y(pdf(-3.2 + i * 0.1))]), k + " bold"); return plot(w, 240, L(l, b, r, b) + g(0, "a") + g(d, "b") + T(x(-1.5), 34, "没拿的", "hand a") + T(x(d + 1.6), 34, "拿了的", "hand b") + T(w / 2, 186, `隔 ${d} 格`, "hand xl") + T(w / 2, 222, `随便各抽一个，拿了的更对不上：${pct(sup(d), 0)}`, "hand"), `${late ? "晚亮" : "早亮"}：隔 ${d} 格，${pct(sup(d), 0)}`) }
  const ors = (w) => { const l = 16, r = w - 20, x = (v) => l + ((Math.log2(v) + 2) / 6) * (r - l), R = [["好好听，对直接问：真的认罪", 2.43, 1.29, 4.59, "a"], ["好好听，对直接问：假的认罪", 0.69, 0.27, 1.78, "soft"], ["咄咄逼人，对直接问：假的认罪", 3.03, 1.83, 5.02, "b"], ["咄咄逼人，对好好听：假的认罪", 4.41, 1.77, 10.97, "b"]]; return plot(w, 296, R.map(([name, v, lo, hi, c], i) => { const y = 38 + i * 56; return T(l, y - 14, name, "hand", "start") + L(x(lo), y + 6, x(hi), y + 6, c + " bold") + D(x(v), y + 6, 6.5, c) }).join("") + L(x(1), 28, x(1), 250, "dash soft") + L(l, 250, r, 250) + [0.25, 0.5, 1, 2, 4, 8, 16].map((v) => L(x(v), 250, x(v), 255) + T(x(v), 272, v === 0.25 ? "¼" : v === 0.5 ? "½" : v, "soft")).join("") + T(r, 292, "赔率乘几倍", "soft", "end"), R.map(([a, v, lo, hi]) => `${a} ${v}（${lo} 到 ${hi}）`).join("；")) }
  const turn = (w) => rows(w, [{ name: "直接问，做了的认几成", v: base, c: "soft", say: pct(base, 0) }, { name: "好好听，做了的认几成", v: lift(base, 2.43), lo: lift(base, 1.29), hi: lift(base, 4.59), c: "a", say: pct(lift(base, 2.43), 0) }], { min: 0, max: 1, axis: "真的认罪", label: `${pct(base, 0)} 变 ${pct(lift(base, 2.43), 0)}，区间 ${pct(lift(base, 1.29), 0)} 到 ${pct(lift(base, 4.59), 0)}` })
  const more = (w) => rows(w, [{ name: "说对的细节", v: 1.2, lo: 1.12, hi: 1.28, c: "a", say: "1.20" }, { name: "说错的细节", v: 0.24, lo: 0.16, hi: 0.32, c: "b", say: "0.24" }], { min: 0, max: 1.6, ticks: [0, 0.5, 1, 1.5], show: (v) => v, axis: "比平常问法多几格", label: "说对的多 1.20，说错的多 0.24" })
  const figs = [chance, span, meta, ors, turn, more]
  const steps = [
    { f: "挑对 = 50% + (p − q) ÷ 2", s: `${tag("math")} 拿了的对不上的机会是 p，没拿的是 q。只有一个人对不上，就挑他；两个都对不上，或者都对得上，只好抛硬币。算下来只看 p 和 q 差多少。没拿的人也爱忘，这一招就不灵了。`, side: slide("p", "拿了的，对不上", 0, 1, 0.05, 0.75, "75%") + slide("q", "没拿的，对不上", 0, 1, 0.05, 0.15, "15%") },
    { f: "85% 和 56%，差 29", s: `${tag("data")} 学过的 41 人判对 35 个，没学过的 41 人判对 23 个。${tag("math")} 人太少，真的差可能只有 11，也可能有 48。`, side: slide("n", "每组几个人", 10, 200, 1, 41, "41") },
    { f: "换几批人合起来，还在", s: `${tag("data")} 十组实验、778 人：早亮，拿了的和没拿的隔 0.86 格；晚亮，隔 1.72 格。可是小研究报得更大，作者自己说真的多半没这么多。`, side: seg("late", "什么时候亮证据", ["早亮", "晚亮"], 1) },
    { f: "好好听，比咄咄逼人强", s: `${tag("data")} 2024 年的汇总，29 项研究。好好听：请他讲、不打断、不先认定是他。比直接问，真的认罪多了，假的没看出变多。咄咄逼人，假的认罪是好好听的 4.4 倍赔率；真的认罪有没有少，还没定。横线碰到 1 的，就是分不出。` },
    { f: "赔率 2.43 是多少人？", s: `${tag("math")} 不是多了 143% 的人。直接问有 46% 认，赔率 0.85，乘 2.43 是 2.07，换回来是 67%。区间很宽，因为只有五项研究比过这一条。`, side: slide("base", "直接问，认几成", 0.05, 0.95, 0.01, 0.46, "46%") },
    { f: "现在还不清楚的", s: `${tag("open")} 帮人回想的问法，65 个实验里说对的细节多出一大截，说错的也多了一点，对的占几成没变：问得到更多，不等于更准。晚点亮证据，也还没人好好数过「最后判对几成」，多半是学生演的。有人担心，一心找他的漏洞，会把忘事的人也当成说谎。` },
  ]
  host.innerHTML = `<h2>好的问法，让两种人自己分开</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), per = (v) => pct(v, 0)
  $$('[data-seg="late"]', host).forEach((b) => (b.onclick = () => { late = +b.dataset.i; $$('[data-seg="late"]', host).forEach((x) => x.setAttribute("aria-pressed", x === b)); redraw() }))
  drag(host, "p", (v) => { p = v; redraw() }, per); drag(host, "q", (v) => { q = v; redraw() }, per); drag(host, "n", (v) => { n = v; redraw() }); drag(host, "base", (v) => { base = v; redraw() }, per)
  exercise($("#ex", host), { q: "先请他们讲。拿了的 60% 会对不上，没拿的 20% 也会对不上。两个人里挑一个，挑对的机会有百分之几？", unit: "%", ok: (v) => Math.abs(v - 70) < 0.6, right: "50 + (60 − 20) ÷ 2 = 70。", wrong: "看两个数差多少，除以 2，再加上抛硬币的 50。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>先听，再说你知道什么</h2><div class="verdict">${stamp("cond")}<div><p><b>「晚点亮证据，说谎的人更容易对不上」</b></p><p>${tag("data")} 好几项实验都看到了，方向一致。多半是同一群研究者、学生来演，效果可能报大了。</p></div></div><div class="verdict">${stamp("ok")}<div><p><b>「好好听的问法，假的认罪更少」</b></p><p>${tag("data")} 和咄咄逼人的比，少得多。和直接问的比，没看出差别。作者自己给的把握是中等。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「帮他回想，就能问得更多」</b></p><p>${tag("data")} 能。可是对的占几成没变，多出来的也要查。</p></div></div>${src(["Hartwig、Granhag、Strömwall 和 Kronkvist 2006，82 个学警，瑞典。读了大部分。偷的钱包是安排好的。", "Oleszkiewicz 和 Watson 2020，什么时候亮证据的汇总。读了大部分。", "Catlin 等 2024，29 项研究。读了大部分，表里有一行的方向和正文写反了，我照正文写。", "Memon、Meissner 和 Fraser 2010，帮人回想，65 个实验。读了大部分。", "第一步的两个人、那几个百分比，是我编的，为了看清道理。", "各地问话的规矩不同，这不是法律上的建议。"])}`
}

export default {
  id: "listen",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "先请他从头讲一遍，再说你知道什么", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 88, 204, 108, "a bold"); man(p, 388, 204, 100, "b bold"); p.ink(rect(60, 28, 190, 46), "a bold"); p.ink(poly([84, 74], [90, 90], [106, 74]), "a bold"); p.text(155, 59, "从头讲讲吧", "m a"); p.ink(rect(268, 62, 176, 36) + poly([374, 98], [384, 106], [394, 98]), "b bold"); [292, 318, 344, 370, 396, 420].forEach((x) => p.dot(x, 80, 3.4, "b")); p.wash(block(118, 150, 50, 36), "s"); p.ink(rect(118, 150, 50, 36), "dash"); p.text(212, 176, "先收着", "m soft") }, text: "杯子碎了，先别说「我都看见了」。请他从头讲，中间别插话。讲完再把你知道的放上来，看看对不对得上。", note: "对不上也可能只是忘了。先问一句「那这一段呢」，别急着下结论。", ask: "为什么晚一点亮证据，没拿的人几乎不受影响？", ans: "他没什么要躲的，会自己说出去过哪儿。拿了的人会绕开那一段，就和证据对不上了。能不能分开，只看两种人对不上的机会差多少。" },
}
