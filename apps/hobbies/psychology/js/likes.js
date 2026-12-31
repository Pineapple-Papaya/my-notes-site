// 机器猜你
import { LIKES, duel, both, top, sameSide } from "./judge.js"
import { rng } from "./kernel.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, clamp, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "likes")
const ROUNDS = 8
let now = null

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= { i: 0, seed: 1 + Math.floor(Math.random() * 90000), got: [] }
  const show = (focus) => {
    const pair = duel(now.seed + now.i * 101)
    host.innerHTML = `<h2 tabindex="-1">只看点过的「喜欢」，谁更外向？</h2><div class="thin" role="img" aria-label="第 ${now.i + 1} 对，一共 ${ROUNDS} 对"><u style="width:${(now.i / ROUNDS) * 100}%"></u></div><div class="either who">${pair.map((p, i) => `<button type="button" data-v="${i}" aria-label="${["左边", "右边"][i]}这个人，喜欢${p.got.map((k) => LIKES[k][0]).join("、")}">${p.got.map((k) => `<span>${LIKES[k][0]}</span>`).join("")}</button>`).join("")}</div><p class="note">人是程序编的：先随机给一个外向的位置，再由它抽出五样喜欢。这一页不读你的任何账号。</p>`
    $$("[data-v]", host).forEach((b) => (b.onclick = () => {
      now.got.push(+b.dataset.v)
      if (++now.i < ROUNDS) return show(true)
      const ds = Array.from({ length: ROUNDS }, (_, i) => duel(now.seed + i * 101)), right = ds.map(([a, c]) => (a.x > c.x ? 0 : 1)), mach = ds.map(([a, c]) => (a.m > c.m ? 0 : 1))
      addRun(S, save, { id: "likes", at: new Date().toISOString(), seed: now.seed, got: now.got.map((v, i) => +(v === right[i])), m: mach.map((v, i) => +(v === right[i])) })
      now = null; ctx.go(2)
    }))
    if (focus) $("h2", host).focus({ preventScroll: true })
  }
  show()
}

// ---------- 2 你的结果 ----------
const sum = (a) => a.reduce((x, y) => x + y, 0)
function step2(host, ctx) {
  const g = runs().at(-1), a = g ? sum(g.got) : 0, b = g ? sum(g.m) : 0
  const line8 = (name, l, c) => `<li><i>${name}</i>${l.map((v) => `<u class="${v ? c : "no"}"></u>`).join("")}<b>${sum(l)}</b></li>`
  host.innerHTML = `<h2>${!g ? "一百对里，机器猜中约六十九对" : a > b ? `八对里你猜中 ${a} 对，比机器还多` : a === b ? `你和机器都猜中 ${a} 对` : `你猜中 ${a} 对，机器猜中 ${b} 对`}</h2>${g ? `<ul class="eights">${line8("你", g.got, "a")}${line8("机器", g.m, "b")}</ul><p class="lead">八对太少，输赢多半是运气。放长了跑，这台机器一百对能中约六十九对，乱蒙是五十对。</p>` : ""}<div class="wide" id="wt"></div><p class="mark">机器给每样「喜欢」记的分，往右是更外向</p><p class="lead">这台机器很笨：每样喜欢查一个分，加起来，谁高选谁。二十个分是我设的，准头调到了和真的那台差不多。真机器的分，是从几万人里学来的。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再来八对" : "先去猜八对"}</button></div>`
  chart($("#wt", host), ctx, (w) => { const l = [...LIKES].sort((p, q) => q[1] - p[1]), pick = l.filter((_, i) => i < 6 || i > 13), c = w / 2, m = w / 2 - 20, gap = 27; return plot(w, pick.length * gap + 12, L(c, 2, c, pick.length * gap + 8, "soft") + pick.map(([n, v], i) => { const y = 8 + i * gap, k = (Math.abs(v) / 1.5) * m; return `<rect class="bar ${v > 0 ? "b" : "a"}" x="${(v > 0 ? c : c - k).toFixed(1)}" y="${y}" width="${k.toFixed(1)}" height="17"/>` + T(v > 0 ? c - 8 : c + 8, y + 14, n, "", v > 0 ? "end" : "start") }).join(""), "唱 K、跳舞、音乐节往外向加分，长篇小说、编程、单机游戏减分") })
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const HEARTS = (() => { const g = rng(3); return Array.from({ length: 60 }, (_, i) => [96 + (i % 12) * 26, 0, g.u() < 0.62 ? 1 : -1]) })()
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一台机器，一颗颗小心形落进秤的两边">
  ${part("bot", (p) => { p.wash(block(-34, -30, 68, 56), "a"); p.ink(rect(-34, -30, 68, 56) + line(0, -30, 0, -46) + oval(0, -51, 5) + oval(-14, -8, 5) + oval(14, -8, 5) + line(-16, 12, 16, 12), "a bold") })}
  ${part("mind", (p) => { p.wash("M-34 6Q-40 -18 -14 -20Q0 -34 18 -22Q40 -18 32 4Q26 22 0 18Q-26 22 -34 6Z", "b"); p.ink(curve([-34, 6], [-32, -16], [-14, -21], [2, -28], [20, -22], [35, -8], [30, 10], [4, 18], [-24, 17], [-34, 6]), "b bold"); man(p, 0, 14, 28, "b") })}
  ${part("man", (p) => man(p, 0, 0, 90, "b bold"))}
  ${part("give", (p) => { p.ink(arrow([340, 150], [250, 132], [160, 148]), "bold"); heart(p, 300, 112, 0.7, "b bold"); heart(p, 250, 96, 0.7, "a bold"); heart(p, 200, 112, 0.7, "b bold") })}
  ${part("ten", (p) => { for (let i = 0; i < 10; i++) p.wash(disc(110 + (i % 5) * 20, 96 + Math.floor(i / 5) * 20, 6), "a deep") })}${part("lot", (p) => { for (let i = 0; i < 100; i++) p.wash(disc(262 + (i % 20) * 7.4, 74 + Math.floor(i / 20) * 9, 3), "b deep") })}
  ${part("bin", (p) => { p.ink(line(-130, 0, 130, 0), "bold"); p.ink(line(0, 0, 0, -6), "bold"); p.text(-80, 30, "偏独处", "m"); p.text(80, 30, "偏热闹", "m") })}
  ${HEARTS.map((_, i) => `<circle class="pt ${HEARTS[i][2] > 0 ? "b" : "a"}" id="h${i}" r="5.5"/>`).join("")}
  <text class="m b" id="q1" x="240" y="34">它看透了你</text><text class="m a" id="q2" x="240" y="34">它只是攒得多</text><text class="m" id="q3" x="240" y="34">只给它十个，再给三百个</text>
  <text class="t a" id="k1" x="150" y="166">10 个</text><text class="m" id="k2" x="150" y="202">赶上同事</text><text class="t b" id="k3" x="330" y="166">300 个</text><text class="m" id="k4" x="330" y="202">赶上伴侣</text></svg>`
}
const POS = (() => { const c = { 1: 0, [-1]: 0 }; return HEARTS.map(([, , s]) => { const i = c[s]++; return [240 + s * (22 + (i % 8) * 14), 228 - Math.floor(i / 8) * 13] }) })()
export function pose(t, q) {
  const A = fade(t, 3.6, 4.2, 9.4), B = fade(t, 10.2, 10.8, 18), C = fade(t, 18.8, 19.4), E = fade(t, 26.6), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  put(q, "bot", 110, 150, Math.max(1 - B - C, 0)); put(q, "man", 370, 206, Math.max(1 - B - C, 0)); put(q, "mind", 240, 84, A); put(q, "give", 0, 0, Math.max(1 - A - B - C, 0) * fade(t, 0.6)); put(q, "ten", 0, 0, C); put(q, "lot", 0, 0, C * fade(t, 21.4)); put(q, "bin", 240, 240, B)
  POS.forEach(([x, y], i) => { const a = 11 + i * 0.09, f = clamp((t - a) / 0.6, 0, 1), e = q("#h" + i); e.setAttribute("cx", x); e.setAttribute("cy", (60 + (y - 60) * f * f).toFixed(1)); op("h" + i, f > 0 ? B : 0) })
  op("q1", A); op("q2", B); op("q3", C)
  op("k1", C); op("k2", C); op("k3", C * fade(t, 21.4)); op("k4", C * fade(t, 21.4))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是机器看透了你，还是它攒了三百个小线索？</h2><div id="film"></div>${fold("那它和朋友看到的是同一个你吗", `<p>不太是。机器打的分和朋友打的分，彼此只有 0.37 那么像。把你自己打的分扣掉以后，两边几乎没有关系了。</p><p>朋友看见你怎么待人，机器看见你一个人的时候点了什么。</p>`)}`
  player($("#film", host), ctx, { dur: 31, svg: film(), tick: pose, marks: [{ t: 0, cap: "有人让机器只看点过的「喜欢」，猜得比朋友还准。它懂你吗？" }, { t: 3.4, cap: "第一种解释：它看透了你，知道你心里在想什么。" }, { t: 10, cap: "第二种解释：每个「喜欢」只漏出一点点，它不过是攒得多，一个个加起来。" }, { t: 18.6, cap: "怎么分？少给它一点，看它还懂不懂。" }, { t: 21.2, cap: "十个「喜欢」只赶上同事，三百个才赶上伴侣。少了就不灵，它靠的是数量。" }, { t: 26.4, cap: "所以换个平台、换几年，「喜欢」的意思变了，那些分就得重学。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let r = 0.56, c = 0.37, pick = 0.56
  const cloud = (() => { const g = rng(21); return Array.from({ length: 160 }, () => [g.norm(), g.norm()]) })()
  const duelFig = (w) => { const H = 220, l = 42, rr = w - 14, b = 176, x = (v) => l + v * (rr - l), y = (v) => b - ((v - 0.5) / 0.5) * (b - 14), v = sameSide(r), side = x(r) > w * 0.6; return plot(w, H, L(l, 8, l, b) + L(l, b, rr, b) + [0.5, 0.75, 1].map((a) => T(l - 6, y(a) + 5, pct(a, 0), "soft", "end")).join("") + [0, 0.5, 1].map((a) => T(x(a), b + 22, a, "soft", a === 1 ? "end" : "middle")).join("") + P(Array.from({ length: 51 }, (_, i) => [x(i / 50), y(sameSide(i / 50))]), "a bold") + D(x(r), y(v), 8, "b") + T(x(r) + (side ? -14 : 14), y(v) + (side ? -10 : 26), pct(v, 0), "hand b xl", side ? "end" : "start") + T(rr, b - 10, "相关", "soft", "end"), `相关 ${r.toFixed(2)}，两个人里猜对谁更高 ${pct(v, 0)}`) }
  const grow = (w) => { const H = 250, l = 42, rr = w - 14, b = 200, x = (n) => l + (Math.log10(n) - 0.8) / 2.05 * (rr - l), y = (v) => b - ((v - 0.2) / 0.5) * (b - 14), pts = [[100, 0.49], [227, 0.56], [300, 0.58], [500, 0.66]]; return plot(w, H, L(l, 8, l, b) + L(l, b, rr, b) + [0.2, 0.4, 0.6].map((v) => T(l - 6, y(v) + 5, v.toFixed(1), "soft", "end")).join("") + [10, 30, 100, 300].map((n) => T(x(n), b + 22, n, "soft")).join("") + P(pts.map(([n, v]) => [x(n), y(v)]), "a bold") + pts.map(([n, v]) => D(x(n), y(v), 6, "a")).join("") + L(l, y(0.49), rr, y(0.49), "b dash") + T(l + 6, y(0.49) - 8, "熟人平均 0.49", "hand b", "start") + L(l, y(0.58), rr, y(0.58), "b dash") + T(l + 6, y(0.58) - 8, "伴侣 0.58", "hand b", "start") + T(rr, 244, "点过几个「喜欢」（每格三倍左右）", "soft", "end"), "一百个 0.49，二百二十七个 0.56，三百个 0.58，五百个以上 0.66") }
  const add = (w) => { const v = both(0.56, 0.49, c), H = 210, l = 14, rr = w - 14, m = rr - l, bar = (y, a, n, k) => T(l, y - 8, n, "hand", "start") + `<rect class="bar ${k}" x="${l}" y="${y}" width="${(m * a).toFixed(1)}" height="22"/>` + T(l + m * a + 8, y + 17, a.toFixed(2), "hand " + k, "start"); return plot(w, H, bar(28, 0.56, "只有机器", "a") + bar(92, 0.49, "只有熟人", "a") + bar(156, v, "合起来", "b"), `机器 0.56，熟人 0.49，彼此像 ${c.toFixed(2)}，合起来 ${v.toFixed(2)}`) }
  const crowd = (w) => { const H = Math.min(290, w), k = H / 6.6, cx = w / 2, cy = H / 2, s = Math.sqrt(1 - pick * pick), cut = 1.2816, X = (v) => cx + v * k, Y = (v) => cy - v * k; return plot(w, H, `<rect class="wash b" x="${X(cut).toFixed(1)}" y="0" width="${(X(3.3) - X(cut)).toFixed(1)}" height="${H}"/>` + L(X(-3.3), cy, X(3.3), cy, "off") + L(cx, 0, cx, H, "off") + L(X(cut), 0, X(cut), H, "b") + L(X(-3.3), Y(cut), X(3.3), Y(cut), "a") + cloud.map(([a, e]) => { const y = pick * a + s * e; return D(X(a), Y(clamp(y, -3.2, 3.2)), 3, a > cut ? (y > cut ? "b" : "soft") : "off") }).join("") + T(X(3.25), 16, "机器说很外向", "hand b", "end") + T(X(-3.25), Y(cut) - 8, "真的很外向", "hand a", "start"), `相关 ${pick.toFixed(2)}，机器挑出的前一成里，真在前一成的占 ${pct(top(pick), 0)}`) + `<p class="mark low">机器挑出的前一成里，真在前一成的只有 ${pct(top(pick), 0)}</p>` }
  const text = (w) => rows(w, [{ name: "机器看「喜欢」，2015", v: 0.56, c: "a", say: "0.56" }, { name: "各种上网痕迹合起来", v: 0.336, lo: 0.271, hi: 0.398, c: "a", say: "0.34" }, { name: "大模型读两百条动态", v: 0.29, lo: 0.22, hi: 0.33, c: "b", say: "0.29" }, { name: "大模型读访谈，最好的一项", v: 0.25, c: "b", say: "0.25" }], { gap: 52, show: (v) => v.toFixed(2), label: "喜欢 0.56，上网痕迹 0.34，大模型读动态 0.29，读访谈最好 0.25" })
  const figs = [duelFig, grow, add, crowd, text]
  const steps = [
    { f: `P（猜对谁更高） = ${frac("1", "2")} + ${frac("arcsin r", "π")}`, s: `${tag("math")} 一楼的老式子又来了。相关 0.56，抽两个人问谁更外向，猜对 69%。朋友 0.49，猜对 66%。听着差很多，换成这个问法，只差三对。`, side: slide("r", "相关 r", 0, 0.95, 0.01, 0.56, "0.56") },
    { f: "喜欢翻几倍，准头才涨一截", s: `${tag("data")} 论文里给出的四个点。横轴每走一格，「喜欢」要多到三倍左右，准头才涨差不多一样的一截。十个就能赶上同事，七十个赶上朋友，三百个赶上伴侣。` },
    { f: `R² = ${frac("a² + b² − 2abc", "1 − c²")}`, s: `${tag("math")} 机器 a = 0.56，熟人 b = 0.49，两边彼此像 c。c 越小，合起来越好，因为他们各知道各的。真的 c 是 0.37，合起来 0.64。`, side: slide("c", "机器和熟人彼此像", 0, 0.8, 0.01, 0.37, "0.37") },
    { f: "对一群人有用，对一个人常常错", s: `${tag("math")} 让机器挑出最外向的一成，真在那一成里的只有三成多。卖东西的人不在乎：比随便发，已经准了三倍多。你在乎，因为贴在你身上的那张标签，更可能是错的。`, side: slide("p", "相关 r", 0.1, 0.9, 0.01, 0.56, "0.56") },
    { f: "现在的大模型呢", s: `${tag("open")} 说法差得很远。读一千人的动态，相关 0.29；读五百多人的访谈，都不到 0.30。2025 年另一项让一百六十多人随口说心里话、拍视频日记，说能赶上甚至超过亲友打的分。差别可能在材料：说的是不是心里话。` },
  ]
  host.innerHTML = `<h2>0.56 到底有多准</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "r", (v) => { r = v; redraw() }, (v) => v.toFixed(2)); drag(host, "c", (v) => { c = v; redraw() }, (v) => v.toFixed(2)); drag(host, "p", (v) => { pick = v; redraw() }, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "两个来源各自相关 0.5，彼此一点不像（c = 0）。合起来是多少？", ok: (v) => Math.abs(v - 0.707) < 0.012, right: "√(0.25 + 0.25)，约 0.71。互不相干的消息，合起来最值。", wrong: "c = 0 时，R² 就是 a² + b²，记得最后开方。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>当年做得到，换了平台要重新量</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 八万六千人自愿做了题，七万人用来考机器。数据是 2009 到 2012 年的，人是自己装了一个测性格的应用。</p><p>${tag("data")} 后来把 18 批研究合起来，各种上网痕迹猜性格，平均只有 0.34。</p></div></div><p class="lead">比的时候也有讲究：熟人那边只答了 10 道短题，尺子本来就短。而且机器和熟人都是在猜「你自己填的分」，不是猜真的你。</p>${src(["Youyou 等 2015，读了大部分；有一位作者从那个应用拿过收入，论文里写明了。", "Settanni 等的汇总，18 个结果，里面也有几个不是五个维度的。", "Peters 和 Matz 2024，一千人、每人两百条动态，读了公开草稿。", "Zhu 等 2025，518 人的访谈，读了大部分。", "2025 年那项随口说的研究，只读了摘要和学校的新闻，没看到具体的相关。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "机器，五百个以上「喜欢」", v: 0.66, c: "a", say: "0.66" }, { name: "伴侣", v: 0.58, c: "b", say: "0.58" }, { name: "机器，平均两百多个", v: 0.56, c: "a", say: "0.56" }, { name: "熟人平均", v: 0.49, c: "b", say: "0.49" }], { gap: 50, show: (v) => v.toFixed(2), label: "机器五百个以上 0.66，伴侣 0.58，机器平均 0.56，熟人 0.49" }))
}

export default {
  id: "likes",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "今天清掉一个不用的授权", art: (p) => { p.ink(rect(170, 14, 140, 204), "bold"); p.ink(line(220, 26, 260, 26), "soft"); [62, 104, 146].forEach((y, i) => { p.ink(rect(186, y - 14, 28, 28), i === 1 ? "b" : "a"); p.ink(line(224, y, 270, y), "soft"); if (i === 1) { p.wash(disc(288, y, 10), "b"); p.ink(oval(288, y, 11) + line(283, y - 5, 293, y + 5) + line(293, y - 5, 283, y + 5), "b bold") } else p.ink(oval(288, y, 8), "soft") }); man(p, 90, 214, 118, "a bold"); p.ink(arrow([124, 118], [170, 92], [272, 104]), "b bold"); p.ink(line(330, 104, 372, 104) + line(330, 62, 360, 62) + line(330, 146, 360, 146), "soft dash") }, text: "打开常用的一个软件，找到「授权管理」或「隐私」，把半年没用过的小程序和登录授权关掉一个。每个「喜欢」只漏一点点，攒多了才看得清你。", note: "研究查的是「喜欢」能猜出多少，没有查过关授权能少漏多少。", ask: "机器猜性格的相关是 0.56，为什么说它对一个人常常错？", ans: "挑出它认为最外向的一成，真在那一成的只有三成多。对一大群人划算，落到一个人头上，错的比对的多。" },
}
