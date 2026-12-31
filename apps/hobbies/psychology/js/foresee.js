// 性格能预测什么
import { CLAIMS, HELD, PAIRS, upper, book, cut, miss, band } from "./use.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "foresee")
const MIX = [4, 0, 3, 1, 5, 2] // 摆出来的次序
const NAME = ["带头", "开心", "义工", "心脏", "挣钱", "吵架"]
const ART = [ // 70 × 60
  (p) => { man(p, 18, 56, 34, "bold"); man(p, 34, 56, 34, "bold"); man(p, 56, 56, 44, "b bold"); p.ink(line(58, 26, 58, 4) + poly([58, 4], [44, 9], [58, 14]), "b bold") },
  (p) => { p.wash(disc(35, 30, 20), "b"); p.ink(oval(35, 30, 21) + oval(28, 25, 1.8) + oval(42, 25, 1.8) + curve([24, 35], [35, 45], [46, 35]), "b bold") },
  (p) => { heart(p, 35, 18, 0.85, "b bold"); p.ink(curve([8, 42], [24, 40], [36, 48], [62, 40]) + curve([8, 54], [30, 56], [62, 40]), "a bold") },
  (p) => { heart(p, 35, 32, 1.5, "bold"); p.ink(poly([14, 32], [26, 32], [31, 22], [38, 42], [43, 32], [56, 32]), "b bold") },
  (p) => { [[14, 50], [30, 42], [46, 32]].forEach(([x, y]) => { p.wash(block(x - 7, y, 15, 58 - y), "a"); p.ink(rect(x - 7, y, 15, 58 - y), "a") }); p.wash(disc(48, 16, 9), "b"); p.ink(oval(48, 16, 10) + line(48, 11, 48, 21), "b bold") },
  (p) => { man(p, 18, 56, 38, "a bold"); man(p, 52, 56, 38, "b bold"); p.ink(poly([32, 8], [40, 18], [31, 21], [39, 32]), "b fat") },
]

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const on = new Set()
  host.innerHTML = `<h2>六句话都登过论文，哪几句经得起重来？</h2><p class="lead">2019 年有人找来几百到一千五百个新的人，把这些话重新量了一遍。觉得还在的，点亮它。</p><div class="dozen say6">${MIX.map((i) => `<button type="button" data-i="${i}" aria-pressed="false">${draw(70, 60, ART[i], { s: i * 5 + 3 })}<span>${CLAIMS[i][0]}</span></button>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" disabled>选好了</button></div>`
  $$(".say6 button", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); b.setAttribute("aria-pressed", on.has(i)); $("#ok", host).disabled = !on.size }))
  $("#ok", host).onclick = () => { addRun(S, save, { id: "foresee", at: new Date().toISOString(), g: [...on] }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
const moved = (g) => (w) => { const l = 16, r = w - 20, x = (v) => l + ((v + 0.2) / 0.8) * (r - l), gap = 62, H = CLAIMS.length * gap + 30; return plot(w, H, CLAIMS.map(([n, a, b], i) => { const y = 20 + i * gap, hit = g && g.g.includes(i) === !!HELD[i], c = HELD[i] ? "b" : "a"; return T(l, y, `${n}${g ? (hit ? "，猜对" : "，猜错") : ""}`, "hand" + (g && !hit ? " soft" : ""), "start") + L(x(0), y + 8, x(0), y + 33, "soft") + L(x(a), y + 20, x(b), y + 20, c + " bold") + D(x(a), y + 20, 5, "soft") + D(x(b), y + 20, 8, c) + T(x(a) + (b > a ? -12 : 12), y + 26, a.toFixed(2), "soft", b > a ? "end" : "start") + T(b > a ? x(b) + 14 : x(b) - 14, y + 26, b < 0 ? "−" + (-b).toFixed(2) : b.toFixed(2), "hand " + c, b > a ? "start" : "end") }).join("") + T(x(0), H - 6, 0, "soft") + T(x(0.5), H - 6, 0.5, "soft"), CLAIMS.map(([n, a, b]) => `${n}：原来 ${a}，重做 ${b}`).join("；")) }
function step2(host, ctx) {
  const g = runs().at(-1), n = g ? HELD.filter((v, i) => g.g.includes(i) === !!v).length : 0
  host.innerHTML = `<h2>${!g ? "三句还在，三句不见了" : n === 6 ? "六句，你全判对了" : n ? `六句里，你判对了 ${n} 句` : "六句都判反了，光凭感觉真的很难"}</h2><div class="wide" id="c"></div><p class="mark low">小点是原来的相关，大点是重做的</p><p class="lead">${tag("data")} 那次一共重做了 78 句，87% 还在，强度大约是原来的七成七。说「挣钱」的那句，原来 0.50，只有 194 个人；换了 481 个人，掉到零下面一点。</p><p class="lead">最像「常识」的那几句，不一定是站住的那几句。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再判一次" : "先去判一判"}</button></div>`
  chart($("#c", host), ctx, moved(g))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const COUPLES = [[70, 110], [70, 178], [70, 246], [230, 110], [230, 178], [230, 246]]
function film() {
  const home = (p, x, y, c) => { p.wash(block(x - 24, y - 26, 48, 26), c); p.ink(rect(x - 24, y - 26, 48, 26) + poly([x - 32, y - 24], [x, y - 50], [x + 32, y - 24]), c + " bold") }
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一个体谅人的人去做义工；后来在他上面多出一座房子；再后来两两配对来比">
  ${part("who", (p) => { man(p, 96, 256, 96, "a bold"); heart(p, 96, 134, 0.8, "a bold") })}
  ${part("do", (p) => { man(p, 356, 256, 84, "b bold"); man(p, 404, 256, 56, "bold"); p.ink(line(372, 212, 392, 222), "b bold") })}
  ${part("way", (p) => p.ink(arrow([150, 210], [310, 210]), "b fat"))}
  ${part("home", (p) => home(p, 226, 108, "b"))}
  ${part("down", (p) => p.ink(arrow([196, 112], [130, 160]) + arrow([256, 112], [330, 160]), "b bold"))}
  ${COUPLES.map(([x, y], i) => part("c" + i, (p) => { man(p, x, y, 54, "a bold"); man(p, x + 62, y, 54, "bold"); p.ink(line(x + 14, y - 20, x + 48, y - 20) + line(x + 14, y - 14, x + 48, y - 14), "soft"); if (i % 3 !== 2) heart(p, x + 24, y - 42, 0.42, "b bold") })).join("")}
  <text class="m a" id="n1" x="96" y="284">体谅人</text><text class="m b" id="n2" x="374" y="284">去做义工</text><text class="m b" id="n3" x="226" y="190">家境、空闲、身体</text>
  <text class="m b" id="q1" x="240" y="34">性格带着他去的</text><text class="m a" id="q2" x="240" y="34">别的东西带着两样一起走</text><text class="m" id="q3" x="240" y="34">找背景一样的人，两两比</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.6, 18.2), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), first = t < 17 ? 1 : 1 - fade(t, 17, 17.5)
  put(q, "who", 0, 0, first); put(q, "do", 0, 0, first); put(q, "way", 0, 0, A); put(q, "home", 0, 0, B); put(q, "down", 0, 0, B * fade(t, 11.8)); COUPLES.forEach((_, i) => put(q, "c" + i, 0, 0, C * fade(t, 18 + (i % 3) * 0.6 + (i > 2 ? 0.3 : 0))))
  op("n1", first); op("n2", first); op("n3", B); op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是性格带来的，还是别的东西带着两样一起走？</h2><div id="film"></div>${fold("为什么有的句子会不见", `<p>人少的时候，相关会乱晃。194 个人量出 0.50，真值大概在 0.39 到 0.60。重做那次的范围在 −0.16 到 0.02，两边不搭边。</p><p>所以光怪「碰巧」还说不通，两次找的人不一样，量法也许也不一样。论文只写了笼统的原因，没有逐句解释。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "体谅人的人，更常去做义工。这句重做以后还在。" }, { t: 3.6, cap: "第一种解释：性格带来的。看见别人难，就忍不住伸手。" }, { t: 10.2, cap: "第二种解释：比方说，家里宽裕、有空闲的人，既体谅人，又有时间去。" }, { t: 17.2, cap: "怎么分？找背景一样、只有性格不一样的人，两两比。" }, { t: 22, cap: "2022 年有人这么比了：17 万人，对齐了五十多样背景。" }, { t: 27, cap: "70 条性格和人生的关系，还剩 26 条看得出来，每条都很小。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let r = 0.2
  const folk = (w) => { const u = Math.round(upper(r) * 50), n = Math.min(10, Math.floor((w - 20) / 30)), step = Math.min(30, (w - 20) / n), l = (w - n * step) / 2 + step / 2, lines = Math.ceil(50 / n), band1 = (top, k, name, c) => T(l - step / 2 + 2, top, `${name}：${k} 个如愿`, "hand " + c, "start") + Array.from({ length: 50 }, (_, i) => D(l + (i % n) * step, top + 20 + Math.floor(i / n) * 19, 7, i < k ? c : "off")).join(""); return plot(w, 2 * (lines * 19 + 44) + 4, band1(20, u, "高的一半，五十人里", "b") + band1(20 + lines * 19 + 44, 50 - u, "低的一半，五十人里", "a"), `相关 ${r.toFixed(2)}，高的一半 ${Math.round(upper(r) * 100)}% 如愿，低的一半 ${100 - Math.round(upper(r) * 100)}%`) }
  const size = (w) => rows(w, [{ name: "场合的作用，一大堆研究平均", v: 0.21, c: "a", say: "0.21" }, { name: "这次重做的 78 句，中间那句", v: 0.19, c: "b", say: "0.19" }, { name: "旁边人越多越没人帮，一次有名实验", v: 0.38, c: "a", say: "0.38" }, { name: "爱热闹和当带头的", v: 0.45, c: "b", say: "0.45" }], { max: 0.7, ticks: [0, 0.35, 0.7], show: (v) => v, gap: 50, label: "场合平均 0.21，性格中位 0.19，旁观者 0.38，带头 0.45" })
  const one = (w) => { const H = 232, l = 14, rr = w - 14, m = miss(r), x = (v) => l + ((v + 3.2) / 6.4) * (rr - l), f = (c, s) => Array.from({ length: 81 }, (_, i) => { const v = -3.2 + i * 0.08; return [x(v), 184 - (112 / s) * Math.exp(-((v - c) ** 2) / (2 * s * s))] }); return plot(w, H, L(l, 184, rr, 184) + P(f(0, 1), "a dash") + P(f(r, m), "b bold") + T(l, 20, "青虚线：什么都不知道", "hand a", "start") + T(l, 42, "橙线：知道他性格高一格", "hand b", "start") + T(w / 2, 214, `误差还剩 ${(m * 100).toFixed(0)}%，中心挪了 ${r.toFixed(2)}`, "hand"), `相关 ${r.toFixed(2)}，误差还剩 ${(m * 100).toFixed(0)}%`) }
  const sea = (w) => { const H = Math.min(330, w * 0.86), l = 44, rr = w - 14, b = H - 40, x = (v) => l + (v / 0.7) * (rr - l), y = (v) => b - ((v + 0.1) / 0.75) * (b - 12); return plot(w, H, L(l, 12, l, b) + L(l, y(0), rr, y(0), "soft dash") + L(l, b, rr, b) + L(x(0), y(0), x(0.65), y(0.65), "soft") + L(x(0), y(0), x(0.68), y(0.68 * 0.77), "b bold") + PAIRS.map(([p, q]) => D(x(p), y(q), 4.5, q < p ? "a" : "off")).join("") + [0, 0.3, 0.6].map((v) => T(l - 6, y(v) + 5, v, "soft", "end") + T(x(v), b + 20, v, "soft")).join("") + T(rr, b + 38, "横：原来，竖：重做", "soft", "end") + T(x(0.66), y(0.68 * 0.77) + 26, "打七七折", "hand b", "end"), "七十六对相关，大多落在斜线下面，中间大约是原来的七成七") }
  const left = (w) => { const n = 14, s = Math.min(28, (w - 20) / n), l = (w - n * s) / 2 + s / 2; return plot(w, 5 * s + 44, Array.from({ length: 70 }, (_, i) => D(l + (i % n) * s, s / 2 + 4 + Math.floor(i / n) * s, s * 0.34, i < 26 ? "b" : "off")).join("") + T(w / 2, 5 * s + 34, "七十条里，二十六条还在", "hand b"), "七十条关系，对齐背景以后二十六条还在") }
  const figs = [folk, size, one, sea, left]
  const steps = [
    { f: "高的一半 = ½ + arcsin r ÷ π", s: `${tag("math")} 两样都按正态分布算。相关 0.2，平方只有 0.04，听着像什么都没有；换成人，是一百个里 56 个对 44 个。拖一拖，相关 0.45 时是 65 对 35。教科书常说 0.2 是 60 对 40，那是「如愿、不如愿」本来就只有两档时的换法。`, side: slide("r", "相关", 0, 0.8, 0.05, 0.2, "0.20") },
    { f: "0.2 小不小，要看和谁比", s: `${tag("data")} 青色是场合，橙色是性格。旁边人多就没人帮，那么有名的实验，也才 0.38。一堆研究平均下来，场合 0.21，性格 0.19，差不多大。` },
    { f: "猜一个人：误差剩 √(1 − r²)", s: `${tag("math")} 相关 0.2，知道了他的性格，猜他一个人的误差还剩 98%，等于没猜。可是一万个人里，高的那一半会多出约 640 个如愿的。同一个数，对一个人没用，对一大群人有用。`, side: slide("r2", "相关", 0, 0.8, 0.05, 0.2, "0.20") },
    { f: "重做的 ≈ 0.77 × 原来的", s: `${tag("data")} 一个点是一句话。大多落在灰线下面。${tag("math")} 不一定有人作假：登出来的，多半是那次刚好量得高的，再量一次就落回来一点。上一层「最低的那群人不管也会涨」，这里倒过来，是最高的那些会往下掉。` },
    { f: "现在还不清楚的", s: `${tag("open")} 这次重做全是网上填问卷，性格是自己说的，结果也是自己说的，心情好的那天两边都会写高。2022 年那次跟踪了好多年，又对齐了背景，留下的二十六条每条都很小。性格到底推了多少，还没有一个干净的数。` },
  ]
  host.innerHTML = `<h2>相关 0.2，换成一百个人是什么样</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), set = (v) => { r = v; ["r", "r2"].forEach((k) => { $("#s-" + k, host).value = v; $("#o-" + k, host).textContent = v.toFixed(2) }); redraw() }
  drag(host, "r", set, (v) => v.toFixed(2)); drag(host, "r2", set, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "论文说相关是 0.3。它解释了百分之几的差别？", unit: "%", ok: (v) => Math.abs(v - 9) < 0.01 || Math.abs(v - 0.09) < 0.0001, right: "0.3 的平方是 0.09，9%。剩下 91% 是别的。", wrong: "把相关自己乘自己。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>大多数重做出来了，都打了折</h2><div class="wide" id="ev"></div><p class="mark low">一百句里，多少句重做出来</p><div class="verdict">${stamp("cond")}<div><p><b>「性格和人生有关系」</b></p><p>${tag("data")} 78 句里 87% 还在，中间那句从 0.27 掉到 0.19。有关系，可是哪一句都不大。</p></div></div><div class="verdict">${stamp("gone")}<div><p><b>「认真的人一定挣得多」</b></p><p>${tag("data")} 从 0.50 掉到 −0.07。认真的人对自己的工作更满意，这句倒还在，0.24。</p></div></div><p class="lead">拿一份性格测试去挑员工、挑对象，等于拿一个「误差还剩 98%」的数替你做主。</p>${src(["Soto 2019，读了大部分。美国网上的人，每组约 1500，有些句子只问了其中一部分。每件事具体怎么问的在附录里，没读到。", "Beck 和 Jackson 2022，读了大部分。十项长期跟踪，171,395 人。「26 条」是论文说的 37% 乘 70 算出来的。", "散点图是论文表里能读到两个数的 76 句，中间那句的折扣我算出来也是 0.77。", "场合平均 0.21 和旁观者 0.38，来自一本教材的章节。"])}`
  chart($("#ev", host), ctx, (w) => { const l = 16, r = w - 16; return plot(w, 82, `<rect class="bar b" x="${l}" y="14" width="${(0.87 * (r - l)).toFixed(1)}" height="32"/><rect class="bar off" x="${(l + 0.87 * (r - l) + 2).toFixed(1)}" y="14" width="${(0.13 * (r - l) - 2).toFixed(1)}" height="32"/>` + T(l + 0.43 * (r - l), 36, "87 句还在", "paper") + T(r, 70, "13 句不见了", "soft", "end"), "一百句里八十七句还在，十三句不见了") })
}

export default {
  id: "foresee",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看到「研究发现某种人更怎样」，先问相关是多少", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); p.wash(block(44, 40, 150, 112), "a"); p.ink(rect(44, 40, 150, 112) + line(60, 62, 176, 62), "a bold"); p.ink(line(60, 84, 170, 84) + line(60, 104, 176, 104) + line(60, 124, 140, 124), "a"); p.ink(arrow([208, 96], [262, 96]), "bold"); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const x = 288 + i * 27, y = 74 + j * 40, on = (i + j * 6) % 24 < 13; man(p, x, y, 32, on ? "b" : "soft") } }, text: "下次刷到这种标题，做两步。第一步，找相关是多少，没写就当不知道。第二步，换成一百个人：0.2 大约是 56 对 44。换完再决定要不要当真。", note: "56 对 44 是按正态分布算的，不是哪篇论文给的。", ask: "一份招聘测试和工作表现的相关是 0.2，能靠它决定要不要一个人吗？", ans: "不能。对一个人来说，误差只小了 2%。招一万个人时，它才看得出一点平均上的好处。" },
}
