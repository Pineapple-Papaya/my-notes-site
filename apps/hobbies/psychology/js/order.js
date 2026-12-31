// 老大、老二和独生
import { byRank, HOMES, ORDER, ahead } from "./origin.js"
import { rng } from "./kernel.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "order")
const KIND = ["老大", "中间的", "老小", "独生"]
// 话是我写的；usual 是常听到的那种说法
export const FOLK = [
  { say: "聚餐的时候，总是这个人在点菜、分工、催大家。", usual: 0, art: (p) => { man(p, 60, 118, 88, "a bold"); p.ink(rect(98, 34, 44, 60), "b bold"); p.ink(line(106, 48, 132, 48) + line(106, 60, 132, 60) + line(106, 72, 126, 72), "b") } },
  { say: "讲起笑话停不下来，迟到了也没人生气。", usual: 2, art: (p) => { man(p, 56, 118, 80, "a bold"); p.wash("M88 22H148V62H112L98 78L100 62H88Z", "b"); p.ink(poly([88, 22], [148, 22], [148, 62], [112, 62], [98, 78], [100, 62], [88, 62], [88, 22]), "b bold"); p.ink(curve([102, 38], [118, 56], [134, 38]), "b") } },
  { say: "两边一吵架，就被拉去当和事佬。", usual: 1, art: (p) => { man(p, 80, 118, 84, "a bold"); man(p, 28, 118, 70); man(p, 132, 118, 70); p.ink(line(50, 74, 62, 78) + line(98, 78, 110, 74), "a") } },
  { say: "东西不太爱往外借，一个人待着也很自在。", usual: 3, art: (p) => { man(p, 52, 118, 84, "a bold"); p.wash(block(90, 74, 52, 42), "b"); p.ink(rect(90, 74, 52, 42) + rect(108, 88, 16, 14), "b bold"); p.ink(curve([106, 74], [116, 56], [126, 74]), "b bold") } },
  { say: "记得每个人的生日，出门总多带一把伞。", usual: 0, art: (p) => { man(p, 48, 118, 84, "a bold"); p.wash("M78 60Q112 14 148 60Z", "b"); p.ink(curve([78, 60], [112, 20], [148, 60]) + line(78, 60, 148, 60) + line(113, 60, 113, 104) + curve([113, 104], [107, 114], [100, 104]), "b bold") } },
  { say: "胆子大，什么新鲜玩意儿都要第一个试。", usual: 2, art: (p) => { man(p, 50, 118, 80, "a bold"); p.ink(line(82, 116, 150, 100) + oval(94, 124, 5) + oval(140, 113, 5), "b bold"); p.ink(line(98, 40, 114, 48) + line(120, 26, 124, 42) + line(142, 34, 134, 48), "b") } },
]
const pic = (i) => draw(160, 124, FOLK[i].art, { s: i * 7 + 3 })
const lots = (seed) => { const g = rng(seed); return FOLK.map(() => Math.floor(g.u() * 4)) }
let now = null

// ---------- 1 先做 ----------
function step1(host, ctx) {
  now ??= { i: 0, g: [], seed: 1 + Math.floor(Math.random() * 9000) }
  const show = (focus) => {
    host.innerHTML = `<div class="thin"><u style="width:${(now.i / 6) * 100}%"></u></div><h2 tabindex="-1">这个人在家里排第几？</h2><div class="who1">${pic(now.i)}</div><p class="ask1">${FOLK[now.i].say}</p><div class="either four1">${KIND.map((s, v) => `<button type="button" data-v="${v}">${s}</button>`).join("")}</div>`
    $$(".four1 button", host).forEach((b) => (b.onclick = () => { now.g.push(+b.dataset.v); if (++now.i < 6) return show(true); addRun(S, save, { id: "order", at: new Date().toISOString(), seed: now.seed, g: now.g }); now = null; ctx.go(2) }))
    if (focus) { $("h2", host).focus({ preventScroll: true }); scrollTo(0, 0) }
  }
  show()
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), real = lots(g?.seed ?? 5), hit = g ? g.g.filter((v, i) => v === real[i]).length : 0, folk = g ? g.g.filter((v, i) => v === FOLK[i].usual).length : 0
  host.innerHTML = `<h2>${g ? `六个人，你猜中 ${hit} 个；抽签也能中一两个` : "六个人的排行，全是抽签抽的"}</h2><p class="lead">介绍是我写的，排行是程序抽签给的，两样没有关系。${g ? `可是六次里，你有 ${folk} 次选了大家常说的那一种。` : ""}</p><div class="six1">${FOLK.map((f, i) => `<div>${pic(i)}${g ? `<p><i>你猜</i><b>${KIND[g.g[i]]}</b></p>` : ""}<p><i>常说的</i><b class="b">${KIND[f.usual]}</b></p><p><i>抽到的</i><b class="${g && g.g[i] === real[i] ? "a" : "soft"}">${KIND[real[i]]}</b></p></div>`).join("")}</div><p class="lead">${tag("data")} 真人呢？2015 年有人看了英国、美国、德国两万多人：外向、平稳、体谅、条理，都看不出排行的作用。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一遍" : "先去猜一猜"}</button></div>`
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const H3 = [[66, 60, "s", [66]], [186, 104, "a", [162, 210]], [358, 172, "b", [306, 358, 410]]]
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="三栋房子，分别住着一个、两个、三个孩子">
  ${H3.map(([x, w, c, k], i) => part("w" + i, (p) => p.wash(block(x - w / 2, 120, w, 108), c)) + part("h" + i, (p) => p.ink(line(x - w / 2, 120, x - w / 2, 230) + line(x + w / 2, 120, x + w / 2, 230) + poly([x - w / 2 - 8, 122], [x, 84], [x + w / 2 + 8, 122]) + line(x - w / 2, 230, x + w / 2, 230), "bold")) + part("k" + i, (p) => k.forEach((q, j) => man(p, q, 228, 72 - j * 8, "a bold"))) + k.map((q, j) => `<text class="m b" id="o${i}${j}" x="${q}" y="146">${j + 1}</text>`).join("") + part("v" + i, (p) => k.forEach((q) => p.raw(`<g transform="translate(${q} 254) scale(${0.42 + i * 0.2})"><path class="wash b" d="M0 14L-15 0L-15 -11L-6 -15L0 -7L7 -15L15 -11L14 1Z"/></g>`)))).join("")}
  <text class="m b" id="q1" x="240" y="36">排第几，造出性格</text><text class="m a" id="q2" x="240" y="36">大家庭本来就不一样</text><text class="m" id="q3" x="240" y="36">只比孩子一样多的家</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.8), B = fade(t, 10.6, 11.2, 17), C = fade(t, 17.8, 18.4), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  H3.forEach(([, , , k], i) => { const live = i === 2 ? 1 : 1 - C * 0.86; put(q, "h" + i, 0, 0, live); put(q, "k" + i, 0, 0, live); put(q, "w" + i, 0, 0, B); put(q, "v" + i, 0, 0, Math.max(B * fade(t, 12.4 + i * 0.7), i === 2 ? C * fade(t, 21) : 0)); k.forEach((_, j) => op(`o${i}${j}`, Math.max(A * fade(t, 4.4 + j * 0.8), i === 2 ? C : 0))) })
  op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是排行造成的，还是大家庭本来就不同？</h2><div id="film"></div>${fold("为什么大家都觉得有排行性格", `<p>在家里，老大永远比老二大几岁。大几岁的人，本来就显得更稳、更会管事。</p><p>你看到的是「年纪大一点」，记住的是「老大」。等两个人都到了三十岁再比，差别就很难看出来了。这是常见的一种解释，不是定论。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "把所有人混在一起，排行靠后的人，看起来是有点不一样。" }, { t: 3.6, cap: "第一种解释：排行造出来的。老大要管事，老小有人宠。" }, { t: 10.4, cap: "第二种解释：能当上老三的人，家里至少三个孩子。大家庭本来就不一样。" }, { t: 17.6, cap: "怎么分？只比孩子一样多的家。都是三个孩子，再看老大、老二、老三。" }, { t: 22, cap: "两万多人这样比过：外向、平稳、体谅、条理，都没看出差别。" }, { t: 27, cap: "只剩一样：智力测验，每往后一位少约 1.5 分，小得日常看不出来。" }] })
}

// ---------- 4 再深一层 ----------
const SIB = [["中间的比独生的高", 0.27, "b"], ["六个以上比一个的高", 0.36, "b"], ["孩子一样多，后面的比老大高", 0.1, "a"]]
function step4(host, ctx) {
  let b = 0.2, s = 3
  const lineUp = (homes, note) => (w) => { const v = byRank(b, homes).map((x) => x - b), ok = homes.map((_, k) => homes.slice(k).some((p) => p > 0)), H = 236, l = 44, r = w - 14, y0 = 190, x = (k) => l + ((k + 0.5) / 4) * (r - l), y = (a) => y0 - (a / 0.95) * (y0 - 16), pts = v.map((a, k) => [x(k), y(a), a]).filter((_, k) => ok[k]); return plot(w, H, L(l, 8, l, y0) + L(l, y0, r, y0) + [0, 0.3, 0.6, 0.9].map((a) => T(l - 6, y(a) + 5, a, "soft", "end")).join("") + P(pts.map((p) => p.slice(0, 2)), "a bold") + pts.map(([a, c, z]) => D(a, c, 7, "b") + T(a, c - 14, z.toFixed(2), "hand b")).join("") + ["老大", "老二", "老三", "老四"].map((n, k) => T(x(k), y0 + 22, n, ok[k] ? "" : "soft")).join("") + T(r, y0 + 42, note, "soft", "end"), `${note}：${pts.map((p, k) => `第 ${k + 1} 个 ${p[2].toFixed(2)}`).join("，")}`) }
  const mixUp = (w) => { const H = 244, l = 14, r = w - 14, bw = (r - l) / 4, C = ["off", "a", "b", "b3"], y0 = 176; return plot(w, H, [0, 1, 2, 3].map((k) => { const tot = HOMES.slice(k).reduce((a, v) => a + v, 0); let y = y0; return HOMES.map((p, j) => { if (j < k) return ""; const h = (p / tot) * 150; y -= h; return `<rect class="bar ${C[j]}" x="${(l + k * bw + 5).toFixed(1)}" y="${(y + 1).toFixed(1)}" width="${(bw - 10).toFixed(1)}" height="${(h - 2).toFixed(1)}"/>` + (h > 20 ? T(l + (k + 0.5) * bw, y + h / 2 + 6, j + 1, j ? "paper" : "") : "") }).join("") + T(l + (k + 0.5) * bw, y0 + 24, ["老大", "老二", "老三", "老四"][k], "") }).join("") + T(w / 2, 230, "格子里的数：家里有几个孩子", "soft"), "老大来自各种家庭；老三只能来自三个或四个孩子的家；老四全来自四个孩子的家") }
  const fixed = (w) => lineUp(HOMES.map((_, j) => (j + 1 === s ? 1 : 0)), `只看 ${s} 个孩子的家`)(w)
  const real = (w) => { const l = 14, r = w - 56; return plot(w, 212, SIB.map(([n, v, c], i) => { const y = 24 + i * 64, k = (v / 0.4) * (r - l); return T(l, y, n, "hand", "start") + `<rect class="bar ${c}" x="${l}" y="${y + 10}" width="${k.toFixed(1)}" height="22"/>` + T(l + k + 8, y + 27, i === 2 ? "不到 0.1" : v.toFixed(2), "hand", "start") }).join(""), SIB.map(([n, v], i) => `${n} ${i === 2 ? "不到 0.1" : v}`).join("，")) }
  const ftest = (w) => { const l = 14, r = w - 48, x = (v) => l + (v / 12.5) * (r - l), list = [...ORDER.map(([n, F]) => [n, F]), ["智力测验", 11.8]], H = list.length * 44 + 44; return plot(w, H, list.map(([n, F], i) => { const y = 14 + i * 44; return T(l, y + 8, n, "hand", "start") + `<rect class="bar ${F > 2.6 ? "b" : "a"}" x="${l}" y="${y + 14}" width="${(x(F) - l).toFixed(1)}" height="14"/>` + T(x(F) + 8, y + 27, F.toFixed(2), "hand", "start") }).join("") + L(x(2.6), 6, x(2.6), H - 34, "soft dash") + T(x(2.6), H - 12, "过线要 2.6", "soft", "middle"), list.map(([n, F]) => `${n} F ${F}`).join("，") + "，过线要 2.6") }
  const china = (w) => { const l = 14, r = w - 60; return plot(w, 224, [["政策前出生，交给对方", 50.6, "a"], ["政策后出生，交给对方", 46.1, "b"], ["政策前出生，还回去", 35.4, "a"], ["政策后出生，还回去", 30.4, "b"]].map(([n, v, c], i) => { const y = 20 + i * 52; const k = (v / 60) * (r - l); return T(l, y, n, "hand", "start") + `<rect class="bar ${c}" x="${l}" y="${y + 8}" width="${k.toFixed(1)}" height="16"/>` + T(l + k + 8, y + 22, `${v}%`, "hand", "start") }).join(""), "交给对方：政策前 50.6%，政策后 46.1%；还回去：35.4% 和 30.4%") }
  const figs = [lineUp(HOMES, "所有家庭混在一起"), mixUp, fixed, real, ftest, china]
  const steps = [
    { f: "只让家里人数有作用", s: `${tag("math")} 程序里，排行一点作用都没有，只是家里每多一个孩子，每个人的「体谅」都高一点。混在一起一画，排行越后越高。看着就像排行造成的。`, side: slide("b", "每多一个孩子，高多少", 0, 0.3, 0.02, 0.2, "0.20") },
    { f: "老三从哪儿来", s: `${tag("math")} 老大可以来自任何家庭，老三只能来自三个孩子以上的家。所以「老三」这一组里，装的全是大家庭。你比的是排行，差出来的是家庭大小。四种家庭各占多少是我编的。` },
    { f: "按家里几个孩子分开比", s: `${tag("math")} 只留一样大的家，那条斜线立刻躺平。这一招叫「分层」：把捣乱的那样东西固定住，再看你关心的。`, side: slide("s", "只看几个孩子的家", 2, 4, 1, 3) },
    { f: "真数据也缩了一大截", s: `${tag("data")} 七万多个上网答题的人，看「体谅」：中间的比独生的高 0.27，六个以上的家比一个的高 0.36，单位是标准差。只比孩子一样多的家，老大和后面的差不到 0.1。那点差别还有一部分，是信教的家庭孩子更多。` },
    { f: `F = ${frac("排行之间的差别", "同一排行里的差别")}`, s: `${tag("data")} 2015 年那项先把家庭大小扣掉，再问排行。F 在 1 上下，就是和碰巧差不多。只有智力测验过了线：每往后一位少约 1.5 分。${tag("math")} 换算一下，随便抽一对，老大更高的机会是 ${Math.round(ahead(0.1) * 100)}%，瞎猜是 50%。` },
    { f: "中国的独生一代，还在争", s: `${tag("open")} 北京 421 个人玩分钱的游戏，1979 年后出生的交出去少一点，还回去也少一点，作者说独生让人更不信人。可是「政策后」也等于「更年轻」「改革后长大」，拆不干净。另一篇汇总了 22 项中国研究，独生的心里不舒服反而略少，多是大学生。两边都放着。` },
  ]
  host.innerHTML = `<h2>家里人多人少，怎么装成了排行的作用</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "b", (v) => { b = v; redraw() }, (v) => v.toFixed(2)); drag(host, "s", (v) => { s = v; redraw() })
  exercise($("#ex", host), { q: "一半家庭一个孩子，每人 1 分；一半家庭三个孩子，每人 3 分。排行没有作用。混在一起，老三平均比老大高多少？", unit: "分", ok: (v) => Math.abs(v - 1) < 0.01, right: "老大一半来自小家庭，平均 (1 + 3) ÷ 2 = 2。老三全来自大家庭，是 3。差 1 分，全是假的。", wrong: "老大两种家庭都有，先算老大的平均。老三只有大家庭才有。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>排行定性格没有像样的证据，家里人数有一点点</h2><div class="verdict">${stamp("none")}<div><p><b>「老大负责，老小爱闹」</b></p><p>${tag("data")} 三个国家两万多人，四样性格都没找到。同一家的兄弟姐妹互相比，也没找到。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「独生的人不一样」</b></p><p>${tag("data")} 七十多万人里，独生的体谅和诚实略低，约 0.15 个标准差，对新鲜东西的兴趣略高，约 0.1。多是英语国家的人自愿上网答的，搬到中国要打个问号。</p></div></div><p class="lead">${tag("math")} 0.15 个标准差有多小？随便抽一个独生的、一个有兄弟姐妹的，猜后一个更体谅，猜中 ${Math.round(ahead(0.15) * 100)}%。拿它判断眼前这个人，基本等于抽签。</p>${src(["Rohrer 等 2015，英国、美国、德国两万多人，读了大部分。最多算到四个孩子的家庭。好奇里「觉得自己脑子好用」那一部分，老大略高。", "Ashton 和 Lee 2024，两批人，七十一万和七万五千，读了大部分。「诚实谦逊」是他们六个维度里的一个。", "Cameron 等 2013，读的是 2011 年的工作稿，图上是工作稿里两组的平均，没扣别的因素。发表版只读了摘要。", "Falbo 和 Hooper 2015，汇总 22 项，读了大部分。当兵的那几批方向反过来。"])}`
}

export default {
  id: "order",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "比两群人之前，先问他们还有哪儿不一样", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); [[70, 90], [116, 76], [162, 62]].forEach(([x, k], i) => { man(p, x, 204, k, "b bold"); p.text(x, 204 - k - 8, i + 1, "m b") }); p.ink(rect(40, 66, 150, 140), "soft dash"); [[300, 90], [346, 76], [392, 62]].forEach(([x, k]) => man(p, x, 204, k, "a bold")); p.wash("M268 76L346 26L424 76Z", "a"); p.ink(poly([268, 76], [346, 26], [424, 76]) + line(276, 76, 276, 204) + line(416, 76, 416, 204), "a bold"); p.ink(arrow([204, 130], [262, 130]), "bold") }, text: "听到「老三都比较随和」「某校的学生更有出息」，先找那样跟着一起变的东西：家里人数、家境、年纪。把它固定住再比一次，差别还在，才轮到原来那个说法。", note: "「固定住再比」就是上面的分层，是推出来的办法，哪门学问都用得上。", ask: "混在一起时老三更体谅，只看三个孩子的家就没差别。为什么？", ans: "老三这一组只装得下大家庭的人，老大那一组大小家庭都有。差的是家庭大小，不是排行。" },
}
