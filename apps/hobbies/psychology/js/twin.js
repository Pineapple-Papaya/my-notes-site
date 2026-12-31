// 天生还是后天
import { split, portion, pairs, mix, PAIRS, TWINS } from "./origin.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, chart, plot, T, L, D, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "twin")
const FOUR = "四成说的是一群人里的差别，不是你有四成天生。"
const cloud = (r, seed, c, say) => (w) => { const H = Math.min(w, 280), s = H - 34, l = (w - s) / 2, x = (v) => l + ((clamp(v, -2.9, 2.9) + 3) / 6) * s, y = (v) => 6 + s - ((clamp(v, -2.9, 2.9) + 3) / 6) * s; return plot(w, H, L(l, 6, l, 6 + s) + L(l, 6 + s, l + s, 6 + s) + L(l, 6 + s, l + s, 6, "soft dash") + pairs(r, 90, seed).map(([a, b]) => D(x(a), y(b), 4, c)).join("") + T(l + s, H - 8, "先出生的有多外向", "soft", "end") + T(l + 8, 20, "后出生的", "soft", "start"), say) }
const three = (w, { a, c, e }, extra = "", H = 130) => { const l = 14, r = w - 14, k = (r - l) / Math.max(0.01, a + c + e), seg = [[a, "b", "遗传"], [c, "a", "同一个家"], [e, "off", "其余"]]; let x = l; return seg.map(([v, cls, n]) => { const x0 = x, wd = v * k; x += wd; return `<rect class="bar ${cls}" x="${(x0 + 1).toFixed(1)}" y="40" width="${Math.max(0, wd - 2).toFixed(1)}" height="42"/>` + (wd > 40 ? T(x0 + wd / 2, 67, Math.round(v * 100), cls === "off" ? "" : "paper") : "") + (wd > 26 ? T(x0 + wd / 2, 106, wd < 70 && n.length > 2 ? "家" : n, "soft") : "") }).join("") + extra }

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let got = null
  host.innerHTML = `<h2>两团双胞胎，猜猜外向有几成来自遗传</h2><p class="lead">一个点是一对双胞胎。两个人越像，点越贴着斜线。同卵的基因全一样，异卵的平均一半一样。</p><div class="pairs"><div><b>同卵</b><div class="wide" id="c0"></div></div><div><b>异卵</b><div class="wide" id="c1"></div></div></div><div class="gauge"><label for="g">人和人外向不外向的差别，几成来自遗传？</label><input id="g" type="range" min="0" max="100" step="5" value="50"><p><span>全靠后天</span><output>拖一拖</output><span>全是天生</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>猜好了</button></div><p class="note">点是程序照一个例子造的，不是真的人。</p>`
  chart($("#c0", host), ctx, cloud(PAIRS.mz, 7, "b", "同卵双胞胎九十对，相关 0.5")); chart($("#c1", host), ctx, cloud(PAIRS.dz, 11, "a", "异卵双胞胎九十对，相关 0.3"))
  const s = $("#g", host), set = () => { got = +s.value; $("output", host).textContent = got ? `${got / 10} 成` : "一点没有"; $("#ok", host).disabled = false }
  s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
  $("#ok", host).onclick = () => { addRun(S, save, { id: "twin", at: new Date().toISOString(), g: got }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)?.g, say = g == null ? "照这两团点算，遗传占四成" : Math.abs(g - 40) <= 5 ? "你猜得很近：照这两团点算，四成" : g > 40 ? "你猜高了：照这两团点算，四成" : "你猜低了：照这两团点算，四成"
  host.innerHTML = `<h2>${say}</h2><div class="wide" id="b"></div><p class="lead">${tag("math")} 同卵像到 0.5，异卵像到 0.3。基因多一样了一半，就多像了 0.2，所以整份基因管 0.4。怎么推，在「再深一层」。</p><p class="lead">${tag("data")} 2015 年有人汇总了十万多人，各种研究合起来也在四成上下。「其余」是各自的经历，加上尺子自己的抖。</p><p class="oath">${FOUR}</p><div class="row mid"><button type="button" class="plain" id="redo">${g == null ? "先去猜一猜" : "再猜一次"}</button></div>`
  chart($("#b", host), ctx, (w) => plot(w, 124, three(w, split(PAIRS.mz, PAIRS.dz), g == null ? "" : ((x) => L(x, 32, x, 90, "bold") + T(clamp(x, 40, w - 40), 24, `你猜 ${g}`, "hand"))(14 + (g / 100) * (w - 28))), `遗传 40，同一个家 10，其余 50${g == null ? "" : `；你猜 ${g}`}`))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const home = (p, x) => { p.ink(line(x - 82, 118, x - 82, 238) + line(x + 82, 118, x + 82, 238) + poly([x - 98, 124], [x, 58], [x + 98, 124]) + line(x - 82, 238, x + 82, 238), "bold") }
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两栋房子，左边住着一对同卵双胞胎，右边住着一对异卵双胞胎">
  ${part("w1", (p) => { p.wash("M40 122L122 66L204 122V236H40Z", "a") })}${part("w2", (p) => { p.wash("M276 122L358 66L440 122V236H276Z", "a") })}
  ${part("h1", (p) => home(p, 122))}${part("h2", (p) => home(p, 358))}
  ${part("m1", (p) => { man(p, 86, 234, 92, "b bold"); man(p, 158, 234, 92, "b bold") })}${part("m2", (p) => { man(p, 322, 234, 92, "b bold"); man(p, 394, 234, 80, "bold") })}
  ${part("g1", (p) => [0, 1, 2, 3].forEach((i) => p.ink(line(104, 164 + i * 11, 140, 164 + i * 11), "b bold")))}${part("g2", (p) => [0, 1].forEach((i) => p.ink(line(340, 170 + i * 18, 376, 170 + i * 18), "b bold")))}
  <text class="m" x="122" y="268">同卵</text><text class="m" x="358" y="268">异卵</text>
  <text class="t b" id="n1" x="122" y="114">0.5</text><text class="t b" id="n2" x="358" y="114">0.3</text>
  <text class="m b" id="q1" x="240" y="30">天生就像</text><text class="m a" id="q2" x="240" y="30">同一个家养大的</text><text class="m" id="q3" x="240" y="30">家一样，基因不一样</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.6), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.2, 17.8), E = fade(t, 22), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  put(q, "h1", 0, 0); put(q, "m1", 0, 0); const R = Math.max(C, 0.16); put(q, "h2", 0, 0, R); put(q, "m2", 0, 0, R)
  put(q, "w1", 0, 0, Math.max(B, C * (1 - E))); put(q, "w2", 0, 0, C * (1 - E)); put(q, "g1", 0, 0, Math.max(A, C * fade(t, 19))); put(q, "g2", 0, 0, C * fade(t, 19))
  op("q1", A); op("q2", B); op("q3", C); op("n1", E); op("n2", E)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是天生就像，还是一家人养得像？</h2><div id="film"></div>${fold("还有别的分法吗", `<p>有。看收养的孩子像亲生的爸妈，还是像养大他的爸妈；也看从小分开长大的双胞胎。</p><p>每种办法都有自己的漏洞：同卵长得一样，别人也会用更像的办法对待他们。所以要几种办法放在一起看。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "一对双胞胎，性格也像。像从哪儿来？" }, { t: 3.6, cap: "第一种解释：天生。同卵的基因全一样。" }, { t: 10.2, cap: "第二种解释：后天。同一个家，同一张饭桌，同一对爸妈。" }, { t: 17, cap: "怎么分？找另一种双胞胎：家也一样，基因平均只有一半一样。" }, { t: 21.8, cap: "要是全靠家，两种双胞胎该一样像。结果同卵更像，多出来的那截算基因的。" }, { t: 27, cap: "记住：这说的是一群人的差别从哪儿来，拆不开某一个人。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let m = 0.5, d = 0.3, k = 1, D0 = 0.32
  const two = (w) => { const H = 214, l = 14, c = (w - 28) / 0.6; return plot(w, H, [["同卵有多像", PAIRS.mz, [[0.4, "b", "遗传"], [0.1, "a", "家"]]], ["异卵有多像", PAIRS.dz, [[0.2, "b", "一半遗传"], [0.1, "a", "家"]]]].map(([n, v, segs], i) => { const y = 20 + i * 96; let x = l; return T(l, y, `${n}：${v}`, "hand", "start") + segs.map(([s, cls, t]) => { const x0 = x; x += s * c; return `<rect class="bar ${cls}" x="${(x0 + 1).toFixed(1)}" y="${y + 14}" width="${(s * c - 2).toFixed(1)}" height="38"/>` + T(x0 + (s * c) / 2, y + 39, t, "paper") }).join("") }).join(""), "同卵 0.5 = 遗传 0.4 加家 0.1；异卵 0.3 = 一半遗传 0.2 加家 0.1") }
  const cut = (w) => { const s = split(m, d), odd = s.c < -0.001 || s.a > 1 || s.a < 0; return plot(w, 150, odd ? T(w / 2, 56, `遗传 ${s.a.toFixed(2)}，家 ${s.c.toFixed(2)}`, "hand b xl") + T(w / 2, 96, "份额不能是负的，式子撑不住了", "hand") : three(w, s), `同卵 ${m.toFixed(2)}，异卵 ${d.toFixed(2)}：遗传 ${s.a.toFixed(2)}，同一个家 ${s.c.toFixed(2)}，其余 ${s.e.toFixed(2)}`) }
  const env = (w) => { const v = portion(0.4, 0.1, 0.5, k), l = 14, unit = (w - 28) / 1.6, a = 0.4 * unit, b = 0.6 * k * unit; return plot(w, 178, T(l, 24, "全部差别", "soft", "start") + `<rect class="bar b" x="${l}" y="36" width="${a.toFixed(1)}" height="42"/><rect class="bar off" x="${(l + a + 2).toFixed(1)}" y="36" width="${Math.max(0, b - 2).toFixed(1)}" height="42"/>` + T(l + a / 2, 63, "遗传", "paper") + (b > 50 ? T(l + a + b / 2, 63, "环境", "") : "") + T(l, 122, "遗传占", "hand", "start") + T(l + 66, 124, `${Math.round(v * 100)}%`, "hand b xl", "start") + T(l, 160, "橙色那块一点没变，变的是灰色", "soft", "start"), `环境差别是原来的 ${k.toFixed(2)} 倍，遗传占 ${Math.round(v * 100)}%`) }
  const real = (w) => { const s = split(TWINS.mz, TWINS.dz), H = 190, l = 14, r = w - 14, x = (v) => l + ((v + 0.4) / 1.35) * (r - l); return plot(w, H, L(x(0), 14, x(0), 160, "bold") + [["遗传", s.a, "b"], ["同一个家", s.c, "a"], ["其余", s.e, "off"]].map(([n, v, c], i) => { const y = 22 + i * 46; return `<rect class="bar ${c}" x="${x(Math.min(0, v)).toFixed(1)}" y="${y}" width="${(Math.abs(v) * (x(1) - x(0))).toFixed(1)}" height="28"/>` + (v < 0 ? T(x(0) + 8, y + 20, `${n} ${v.toFixed(2)}`, "hand a", "start") : T(x(0) + 10, y + 20, `${n} ${v.toFixed(2)}`, c === "b" ? "paper" : "hand", "start")) }).join("") + T(l, 184, "一千六百多对荷兰双胞胎，外向", "soft", "start"), "同卵 0.54，异卵 0.11，算出遗传 0.86，家负 0.32") }
  const ways = (w) => { const A = 0.54 - D0, q = mix(A, D0), H = 214, l = 14, r = w - 50, list = [["真的有几成", A + D0, "off"], ["照双胞胎算", split(q.mz, q.dz).a, "b"], ["照爸妈和孩子算", 2 * q.kid, "a"]]; return plot(w, H, list.map(([n, v, c], i) => { const y = 20 + i * 66, wd = clamp(v, 0, 1) * (r - l); return T(l, y, n, "hand", "start") + `<rect class="bar ${c}" x="${l}" y="${y + 10}" width="${wd.toFixed(1)}" height="24"/>` + T(l + wd + 8, y + 28, v.toFixed(2), "hand", "start") }).join(""), list.map(([n, v]) => `${n} ${v.toFixed(2)}`).join("，")) }
  const figs = [two, cut, env, real, ways, two]
  const steps = [
    { f: "同卵 = 遗传 + 家<br>异卵 = ½ 遗传 + 家", s: `${tag("math")} 同卵共享全部基因，异卵平均共享一半，家都一样。先当基因是一个一个相加的，也先当两种双胞胎受到的照顾一样像。` },
    { f: "遗传 = 2 × ( 同卵 − 异卵 )", s: `${tag("math")} 两行相减，家消掉了，剩半份遗传，乘 2。家 = 2 × 异卵 − 同卵，其余 = 1 − 同卵。自己拖一拖。`, side: slide("m", "同卵有多像", 0.1, 0.9, 0.01, 0.5, "0.50") + slide("d", "异卵有多像", 0.05, 0.6, 0.01, 0.3, "0.30") },
    { f: `占几成 = ${frac("遗传的差别", "遗传的差别 + 环境的差别")}`, s: `${tag("math")} 环境越一样，遗传占的比例越大，可是人一点没变。${tag("data")} 挪威真有过：1940 年前出生的人，读书多少的差别约四成归遗传；1940 年后出生的男人，上学机会多了，变成约七成。`, side: slide("k", "环境的差别是原来的几倍", 0, 2, 0.05, 1, "1.00") },
    { f: "0.54 和 0.11，算出一个负数", s: `${tag("data")} 换真数据。荷兰双胞胎的外向：同卵 0.54，异卵只有 0.11。照式子，遗传 0.86，家是 −0.32。${tag("math")} 份额不会是负的，说明「基因一个一个相加」这条假设破了。有些作用要凑齐一套才有：同卵整套一样，异卵很难凑齐，所以一下子不像了。` },
    { f: "同一批人，两种算法差三倍", s: `${tag("math")} 外向的遗传设成 0.54，其中 0.32 要凑齐才有，这是那篇论文估的中间值。双胞胎算出 0.70，爸妈和孩子算出 0.22。${tag("data")} 真的汇总里，双胞胎研究 47%，家庭和收养研究 22%。「凑齐」是一种可能的原因。`, side: slide("D", "要凑齐才有的那块", 0, 0.54, 0.02, 0.32, "0.32") },
    { f: "现在还不清楚的", s: `${tag("open")} 差的那一截还有别的说法：同卵被当成一个人养，像得多一点；爸妈和孩子差了一代，年纪和时代都不同。每样各占多少，还没有定论。` },
  ]
  host.innerHTML = `<h2>两行式子，拆开三种来源</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), two2 = (v) => v.toFixed(2)
  drag(host, "m", (v) => { m = v; redraw() }, two2); drag(host, "d", (v) => { d = v; redraw() }, two2); drag(host, "k", (v) => { k = v; redraw() }, two2); drag(host, "D", (v) => { D0 = v; redraw() }, two2)
  exercise($("#ex", host), { q: "同卵相关 0.60，异卵 0.35。遗传占多少？", ok: (v) => Math.abs(v - 0.5) < 0.011 || Math.abs(v - 50) < 1, right: "2 × (0.60 − 0.35) = 0.50。家 = 0.70 − 0.60 = 0.10。", wrong: "先相减，再乘 2。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>有遗传的份很稳，到底几成要看怎么量</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("ok")}<div><p><b>「性格有一部分是遗传的」</b></p><p>${tag("data")} 134 项研究，十万多人，每种办法都量得到。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「就是四成」</b></p><p>${tag("data")} 双胞胎研究 47%，家庭和收养研究 22%，差了一倍。换一群人、换一个年代，数字也会动。</p></div></div><p class="oath">${FOUR}</p>${src(["Vukasović 和 Bratko 2015，汇总 134 项研究，只读了摘要。", "Rettew 等 2008，荷兰 1625 对青少年双胞胎的外向，读了大部分。异卵里有一半是一男一女。", "Heath 等 1985，挪威双胞胎的教育，只读了摘要。说的是读书多少，不是性格。1940 年后出生的女人没有这个变化，仍在四成上下。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "双胞胎研究", v: 0.47, c: "b" }, { name: "全部合起来", v: 0.4, c: "a" }, { name: "家庭和收养研究", v: 0.22, c: "b" }], { gap: 50, label: "双胞胎 47%，合起来 40%，家庭和收养 22%" }))
}

export default {
  id: "twin",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听到「遗传占几成」，先问：哪一群人", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); [70, 116, 162, 208].forEach((x, i) => man(p, x, 204, [84, 96, 78, 104][i], i % 2 ? "b bold" : "a bold")); p.ink(line(248, 206, 248, 60), "soft dash"); man(p, 350, 204, 120, "bold"); p.ink(oval(350, 140, 66, 78), "soft dash"); p.ink(line(306, 84, 398, 200), "b fat"); p.ink(rect(56, 34, 168, 28)); p.wash(block(57, 35, 66, 26), "b"); p.text(90, 55, "四成", "m") }, text: "比例是一群人的，不是一个人的。你的外向拆不出几成天生、几成后天，就像一块地的面积，说不清几成来自长、几成来自宽。能问的是：这群人里，差别从哪儿来。", note: "「面积」的比方是老师们常用的，不是一项研究。", ask: "学校办得更公平以后，成绩里遗传占的比例会变大还是变小？", ans: "变大。环境的差别小了，剩下的差别里遗传的份就显得多。人的基因一点没变。" },
}
