// 认真的人成绩好吗
import { FIVE, two, parts, SHARE, WHOLE, fill } from "./use.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "grade")
const MIX = [3, 1, 4, 0, 2]
const ART = [ // 70 × 60，按 FIVE 的次序
  (p) => { p.wash(disc(35, 24, 15), "b"); p.ink(oval(35, 24, 16) + line(29, 42, 41, 42) + line(29, 48, 41, 48) + curve([28, 24], [35, 16], [42, 24]) + line(35, 20, 35, 40), "b bold") },
  (p) => { p.wash(block(16, 8, 38, 46), "a"); p.ink(rect(16, 8, 38, 46), "a bold"); [20, 33, 46].forEach((y) => p.ink(poly([21, y - 2], [25, y + 3], [31, y - 6]) + line(36, y, 49, y), "a")) },
  (p) => { p.ink(oval(30, 26, 16), "b bold"); p.ink(line(42, 38, 58, 54), "b fat"); p.ink(curve([24, 22], [30, 16], [35, 22], [30, 28], [30, 32]) + oval(30, 37, 0.8), "bold") },
  (p) => { p.wash("M10 10H46V34H26L18 44V34H10Z", "b"); p.ink(poly([10, 10], [46, 10], [46, 34], [26, 34], [18, 44], [18, 34], [10, 34], [10, 10]), "b bold"); p.ink(poly([54, 22], [62, 22], [62, 46], [56, 46], [56, 54], [48, 46], [32, 46], [32, 40]), "bold") },
  (p) => { p.ink(poly([6, 32], [20, 32], [26, 14], [34, 52], [42, 20], [47, 32], [64, 32]), "a fat") },
]

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const got = []
  host.innerHTML = `<h2>哪一样最能猜中成绩？从最能猜的开始点</h2><p class="lead">说的是一大群学生。知道其中一样，再去猜成绩单，靠哪样猜得最准？</p><div class="dozen five5">${MIX.map((i) => `<button type="button" data-i="${i}" aria-pressed="false">${draw(70, 60, ART[i], { s: i * 7 + 2 })}<span>${FIVE[i][0]}</span><em></em></button>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" disabled>排好了</button></div>`
  $$(".five5 button", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i, k = got.indexOf(i); k >= 0 ? got.splice(k, 1) : got.push(i); $$(".five5 button", host).forEach((x) => { const j = got.indexOf(+x.dataset.i); x.setAttribute("aria-pressed", j >= 0); $("em", x).textContent = j >= 0 ? `第 ${j + 1}` : "" }); $("#ok", host).disabled = got.length < 5 }))
  $("#ok", host).onclick = () => { addRun(S, save, { id: "grade", at: new Date().toISOString(), g: got }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
const bars = (g) => (w) => { const l = 16, r = w - 64, c = l + 14, gap = 52; return plot(w, FIVE.length * gap + 8, L(c, 6, c, FIVE.length * gap, "soft") + FIVE.map(([n, v], i) => { const y = 20 + i * gap, d = (Math.abs(v) / 0.42) * (r - c), k = g ? g.g.indexOf(i) : -1; return T(c + 6, y, n + (g ? `，你排第 ${k + 1}` : ""), "hand" + (k === i ? " b" : ""), "start") + `<rect class="bar ${i < 2 ? "b" : "a"}" x="${(v < 0 ? c - d : c).toFixed(1)}" y="${y + 6}" width="${Math.max(1.5, d).toFixed(1)}" height="18"/>` + T(c + (v < 0 ? 0 : d) + 8, y + 21, v < 0 ? `−${(-v).toFixed(2)}` : v.toFixed(2), "hand", "start") }).join(""), FIVE.map(([n, v]) => `${n} ${v}`).join("，")) }
function step2(host, ctx) {
  const g = runs().at(-1), first = g?.g[0]
  host.innerHTML = `<h2>${!g ? "聪明第一，认真第二，别的差一大截" : first === 0 && g.g[1] === 1 ? "前两名你都排对了：聪明，然后认真" : first === 0 ? "第一名你排对了，第二名是认真" : first === 1 ? "认真排第二，前面还有聪明" : `「${FIVE[first][0]}」没那么管用，前两名是聪明和认真`}</h2><div class="wide" id="c"></div><p class="mark low">和成绩的相关，越长越能猜</p><p class="lead">${tag("data")} 2022 年的汇总，267 批学生、四十一万人。爱不爱热闹、紧不紧张，和成绩几乎没关系。</p><p class="lead">好奇在小学很管用，0.40；到了大学只剩 0.10。认真从小学到大学一直差不多，0.31、0.27、0.26。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再排一次" : "先去排一排"}</button></div>`
  chart($("#c", host), ctx, bars(g))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const sheet = (p, x, y, s) => { p.wash(block(x, y, 84, 106), "s"); p.ink(rect(x, y, 84, 106) + line(x + 14, y + 46, x + 70, y + 46) + line(x + 14, y + 62, x + 70, y + 62) + line(x + 14, y + 78, x + 52, y + 78), "bold"); p.text(x + 42, y + 32, s, "m") }
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一个学生交上作业，拿到高分；后来换成一张不写名字的统考卷">
  ${part("gr", (p) => p.ink(line(20, 262, 460, 262), "soft"))}
  ${part("kid", (p) => { man(p, 78, 260, 112, "a bold"); p.wash(block(100, 186, 30, 38), "a"); p.ink(rect(100, 186, 30, 38) + poly([106, 202], [112, 209], [123, 194]), "a bold") })}
  ${part("bk", (p) => { [0, 1, 2, 3].forEach((i) => { p.wash(block(160 + (i % 2) * 5, 240 - i * 20, 76, 18), i % 2 ? "a" : "b"); p.ink(rect(160 + (i % 2) * 5, 240 - i * 20, 76, 18), i % 2 ? "a" : "b") }); p.ink(arrow([200, 158], [200, 118]), "b fat") })}
  ${part("tch", (p) => { man(p, 214, 260, 128, "b bold"); p.ink(line(238, 206, 262, 176), "b fat"); p.ink(curve([154, 172], [172, 160], [192, 156]), "soft dash") })}
  ${part("rep", (p) => sheet(p, 330, 126, "成绩单"))}
  ${part("ex", (p) => sheet(p, 206, 126, "统考卷"))}
  ${part("cov", (p) => { p.wash(block(214, 184, 68, 12), "s"); p.ink(line(212, 116, 284, 116), "bold") })}
  <text class="m b" id="up" x="372" y="116">+0.20</text><text class="m a" id="dn" x="248" y="116">−0.12</text>
  <text class="m b" id="q1" x="240" y="34">学得多，所以真的会了</text><text class="m a" id="q2" x="240" y="34">老师看见了他用功</text><text class="m" id="q3" x="240" y="34">换一张不写名字的卷子</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.4, 18), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  put(q, "gr", 0, 0); put(q, "kid", 0, 0); put(q, "rep", 0, 0); put(q, "cov", 0, 0, 0); put(q, "bk", 0, 0, A); put(q, "tch", 0, 0, B); put(q, "ex", 0, 0, C); op("up", C * fade(t, 22)); op("dn", C * fade(t, 23.4)); op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是真的会了，还是老师看见他用功？</h2><div id="film"></div>${fold("统考为什么反而低一点", `<p>有几种猜法，都还没定。也许认真的人把力气花在了交得齐、写得整，没花在弄懂。也许是反过来：学得吃力的人，才逼着自己更认真。</p><p>那次是九年级学生的一次量，分不出先后。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "作业按时交、字写得整齐的学生，成绩单往往更好看。" }, { t: 3.6, cap: "第一种解释：他学得多，所以真的会了。" }, { t: 10.2, cap: "第二种解释：老师天天看见他用功，打分时手就松一点。" }, { t: 17.2, cap: "怎么分？同一批学生，再考一张不写名字的统考卷。" }, { t: 21.8, cap: "德国一万四千多个九年级学生：越认真，成绩单越好，统考却还低一点点。" }, { t: 27, cap: "所以成绩单里，除了会不会，还装着「让老师看见的用功」。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let c = 0
  const lap = (w) => { const q = parts(0.42, 0.27, c), l = 14, r = w - 14, k = (r - l) / 0.3, seg = [[q.a, "b", "只有聪明说得出"], [Math.max(0, q.both), "off", "两样都说得出"], [q.b, "a", "只有认真说得出"]]; let x = l; return plot(w, 210, T(l, 26, `一起猜，解释 ${(q.R * 100).toFixed(1)}%`, "hand b xl", "start") + seg.map(([v, cl]) => { const s = `<rect class="bar ${cl}" x="${(x + 1).toFixed(1)}" y="46" width="${Math.max(0, v * k - 2).toFixed(1)}" height="42"/>` + (v * k > 44 ? T(x + (v * k) / 2, 73, (v * 100).toFixed(1), cl === "off" ? "hand" : "paper") : ""); x += v * k; return s }).join("") + seg.map(([, cl, n], i) => `<rect class="bar ${cl}" x="${l}" y="${108 + i * 32}" width="18" height="18"/>` + T(l + 28, 123 + i * 32, `${n}：${(seg[i][0] * 100).toFixed(1)}`, "hand", "start")).join(""), `两样彼此相关 ${c.toFixed(2)}：只有聪明 ${(q.a * 100).toFixed(1)}，重叠 ${(q.both * 100).toFixed(1)}，只有认真 ${(q.b * 100).toFixed(1)}，合起来 ${(q.R * 100).toFixed(1)}%`) }
  const hundred = (w) => { const n = fill(), s = Math.min(27, (w - 16) / 10), l = (w - 10 * s) / 2, col = ["b", "a", "soft", "off"]; let k = 0; const kind = n.flatMap((v, i) => Array(v).fill(i)); return plot(w, 10 * s + 74, kind.map((j) => { const x = l + (k % 10) * s, y = 4 + Math.floor(k / 10) * s; k++; return `<rect class="bar ${col[j]}" x="${(x + 1.5).toFixed(1)}" y="${(y + 1.5).toFixed(1)}" width="${(s - 3).toFixed(1)}" height="${(s - 3).toFixed(1)}"/>` }).join("") + T(w / 2, 10 * s + 32, `聪明 ${n[0]} 格，认真 ${n[1]} 格，另外四样 ${n[2]} 格`, "hand b") + T(w / 2, 10 * s + 58, `空着的 ${n[3]} 格，谁都没猜到`, "hand"), `一百格成绩差别：聪明 ${n[0]}，认真 ${n[1]}，其他性格 ${n[2]}，不知道 ${n[3]}`) }
  const exam = (w) => { const l = 16, r = w - 16, x0 = l + (r - l) * 0.42, k = (r - x0 - 50) / 0.21; return plot(w, 236, L(x0, 10, x0, 226, "bold") + [["成绩单，数学和德语", 0.2, "b"], ["统考，数学", -0.13, "a"], ["统考，阅读", -0.1, "a"]].map(([n, v, cl], i) => { const y = 34 + i * 70, d = Math.abs(v) * k; return T(x0 + 8, y - 6, n, "hand", "start") + `<rect class="bar ${cl}" x="${(v < 0 ? x0 - d : x0).toFixed(1)}" y="${y + 2}" width="${d.toFixed(1)}" height="24"/>` + T(v < 0 ? x0 + 8 : x0 + d + 8, y + 20, v < 0 ? `−${(-v).toFixed(2)}` : `+${v.toFixed(2)}`, "hand", "start") }).join(""), "认真和成绩单相关约 0.20，和数学统考 −0.13，和阅读统考 −0.10") }
  const plan = (w) => rows(w, [{ name: "排日历，加每周短信提醒", v: 0.002, lo: -0.068, hi: 0.073, c: "a", say: "0.00" }, { name: "教他合上书考自己、分几天学", v: 0.1, c: "b", say: "约 0.10" }], { min: -0.1, max: 0.25, ticks: [-0.1, 0, 0.1, 0.2], show: (v) => (v < 0 ? "−" + -v : v), gap: 64, axis: "成绩变了多少", label: "排日历对成绩 0.00，教学习方法约 0.10" })
  const asia = (w) => rows(w, [{ name: "所有样本，263 批", v: 0.27, lo: 0.23, hi: 0.31, c: "b", say: "0.27" }, { name: "亚洲，只有 16 批", v: 0.35, lo: 0.17, hi: 0.5, c: "a", say: "0.35" }], { max: 0.7, ticks: [0, 0.35, 0.7], show: (v) => v, gap: 64, label: "认真和成绩：全部 0.27，范围 0.23 到 0.31；亚洲 0.35，范围 0.17 到 0.50" })
  const figs = [lap, hundred, exam, plan, asia]
  const steps = [
    { f: `解释几成 = ${frac("a² + b² − 2abc", "1 − c²")}`, s: `${tag("math")} a 是聪明 0.42，b 是认真 0.27，c 是这两样彼此像不像。c 是零时，两份功劳干干净净加起来，25%。拖大 c，中间那块重叠长出来，就说不清算谁的了。${tag("data")} 真实的 c 是 −0.04，几乎不重叠。所以聪明和认真，是两份分开的本钱。`, side: slide("c", "聪明和认真有多像", 0, 0.6, 0.02, 0, "0.00") },
    { f: "六样全用上，也只有 27.8%", s: `${tag("data")} 一百格是成绩的全部差别。聪明占 18 格，认真 8 格，另外四样性格一共 2 格。剩下 72 格空着：老师、同桌、家里、那天睡没睡好，还有量不准。` },
    { f: "换成统考，方向反了", s: `${tag("data")} 德国 14,710 个九年级学生。认真的人成绩单高一点，统考低一点点。${tag("math")} 同一样性格，换一把量成绩的尺子就翻了面，所以「成绩」两个字要先问清楚是哪一种。` },
    { f: "那让人排日历，成绩会好吗", s: `${tag("data")} 九千多个大学生抽签，一半人排好每周的学习日历，还有人提醒。其中一所大学的人说，自己每周多学了一个半多小时，成绩一点没动。另一所大学让新生看十分钟录像，讲合上书考自己、分几天学，考试约高 0.10。上面那条的单位是绩点，下面是标准差。` },
    { f: "现在还不清楚的", s: `${tag("open")} 亚洲样本里认真好像更管用，可是只有 16 批人，范围宽得很。认真是原因，还是考得好的人被夸得更认真，大多数研究分不开。还有人猜认真能补上聪明，2023 年 3775 个德国高中生里没找到，反而是聪明的人认真起来涨得更多。` },
  ]
  host.innerHTML = `<h2>两样一起猜，功劳怎么分</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "c", (v) => { c = v; redraw() }, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "两样东西互不相干，和成绩的相关是 0.4 和 0.3。一起猜，解释百分之几？", unit: "%", ok: (v) => Math.abs(v - 25) < 0.1 || Math.abs(v - 0.25) < 0.001, right: "0.16 + 0.09 = 0.25，25%。", wrong: "c 是零，式子只剩两个平方相加。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>站得住：认真的人，成绩平均好一点</h2><div class="wide" id="ev"></div><p class="mark low">认真和成绩的相关，从小学到大学</p><div class="verdict">${stamp("ok")}<div><p><b>「认真的人成绩好一点」</b></p><p>${tag("data")} 263 批学生、四十一万人，0.27，范围 0.23 到 0.31。登论文的偏心也查过，这一条没看出来。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「认真就能考得好」</b></p><p>${tag("data")} 成绩单是，统考不一定。认真只占全部差别的 8 格，方法不对，光花时间也不涨。</p></div></div><p class="lead">0.27 说的是一大群人。换成一百个人，大约是 59 对 41。</p>${src(["Mammadov 2022，读了大部分。0.42 和 0.27 都扣掉了误差，没扣的认真是 0.20。各批人差得很大。", "德国九年级那项，NEPS 的数据，读了大部分。认真只用了一份十道题的短问卷，统考不算进成绩。", "排日历那项，Oreopoulos 等 2018，读了大部分，两所大学、三个地方。教方法那项，Delavande 等，英国一所大学，读了大部分，结果里男生涨得更多。", "Friedrich 和 Schütz 2023，读了大部分。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "小学、初中，31 批", v: 0.31, lo: 0.24, hi: 0.38, c: "b", say: "0.31" }, { name: "高中，55 批", v: 0.27, lo: 0.21, hi: 0.32, c: "b", say: "0.27" }, { name: "大学，175 批", v: 0.26, lo: 0.23, hi: 0.29, c: "b", say: "0.26" }], { max: 0.6, ticks: [0, 0.3, 0.6], show: (v) => v, gap: 50, label: "认真和成绩：小学 0.31，高中 0.27，大学 0.26" }))
}

export default {
  id: "grade",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "别光把复习写进日历，先合上书考自己", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); p.ink(rect(50, 56, 120, 110) + line(50, 82, 170, 82) + line(80, 44, 80, 66) + line(140, 44, 140, 66), "soft bold"); [104, 124, 144].forEach((y) => p.ink(line(64, y, 156, y), "soft")); p.ink(arrow([190, 112], [240, 112]), "bold"); man(p, 296, 204, 116, "a bold"); p.wash("M344 150L396 138L448 150V200L396 188L344 200Z", "b"); p.ink(poly([344, 150], [396, 138], [448, 150], [448, 200], [396, 188], [344, 200], [344, 150]) + line(396, 138, 396, 188), "b bold"); p.ink(curve([384, 74], [392, 58], [408, 60], [412, 76], [400, 86], [400, 98]) + oval(400, 110, 1.6), "b fat") }, text: "今天学完的那一节，合上书，拿一张白纸，写出你还记得的。写不出的地方圈起来，明天只看圈里的。五分钟就够。", note: "教方法那项研究一次讲了好几样，合上书考自己是其中一样，没法说全是它的功劳。「五分钟」是我加的。", ask: "聪明和认真，跟成绩的相关是 0.42 和 0.27。能不能说一起是 0.69？", ans: "不能。相关不能直接加，要先平方。两样几乎不重叠时，是 17.6% 加 7.3%，约 25%。" },
}
