// 外向的脑子不一样吗
import { FLAT, half, cut, filter, need, shelf, folds } from "./dig.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, put, slide, drag, src, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "brain")
// 从上往下看的脑子，坐标 100 × 84，f 是七个长短，全是抽出来的
const top = (p, f, c = "") => {
  p.wash("M48 8Q18 6 12 40Q12 74 48 76Z", "a"); p.wash("M52 8Q82 6 88 40Q88 74 52 76Z", "a")
  p.ink(curve([48, 8], [22, 14], [11, 42], [22, 70], [48, 76]) + line(48, 8, 48, 76) + curve([52, 8], [78, 14], [89, 42], [78, 70], [52, 76]) + line(52, 8, 52, 76), "bold " + c)
  ;[22, 40, 58].forEach((y, i) => p.ink(curve([18 + i, y], [24, y - f[i]], [34, y + f[i] * 0.6], [42, y - 2]) + curve([58, y], [66, y + f[i + 3] * 0.7], [74, y - f[i + 3]], [82 - i, y + 1]), "soft"))
  p.wash(disc(30, 30, f[6] * 0.9), "b"); p.ink(oval(30, 30, f[6] * 0.9), "b")
}
const SIX = [3, 8, 14, 21, 33, 47].map(folds)

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let pick = -1, sure = null
  host.innerHTML = `<h2>六张脑图，哪一张是外向的人的？</h2><p class="lead">从上往下看，橙色是左边前面那一小块。先挑，再说你有几成把握。</p><div class="dozen say6 six6">${SIX.map((f, i) => `<button type="button" data-i="${i}" aria-pressed="false" aria-label="第 ${i + 1} 张">${draw(100, 84, (p) => top(p, f), { s: i * 11 + 5 })}</button>`).join("")}</div><div class="gauge"><label for="g">有几成把握？</label><input id="g" type="range" min="0" max="100" step="5" value="0"><p><span>瞎蒙</span><output>拖一拖</output><span>肯定</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>就它了</button></div>`
  const s = $("#g", host), ready = () => ($("#ok", host).disabled = pick < 0 || sure == null), set = () => { sure = +s.value; $("output", host).textContent = `${sure}%`; ready() }
  s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
  $$(".six6 button", host).forEach((b) => (b.onclick = () => { pick = +b.dataset.i; $$(".six6 button", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); ready() }))
  $("#ok", host).onclick = () => { addRun(S, save, { id: "brain", at: new Date().toISOString(), pick, g: sure }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)
  host.innerHTML = `<h2>没有哪一张是对的</h2>${g ? `<div class="wide spot tiny">${draw(100, 84, (p) => top(p, SIX[g.pick]), { s: g.pick * 11 + 5, label: "你挑的那张脑图" })}</div>` : ""}<p class="lead">${g ? `你挑了第 ${g.pick + 1} 张，说有 ${g.g}% 的把握。` : ""}六张都是程序用同一个办法抽出来的，橙色那块大一点小一点，全是碰巧。它们不是真人的脑子，我也没给哪一张标外向。</p><div class="wide" id="c"></div><p class="mark low">性格高的人和低的人，脑子里的灰质平均差多少</p><p class="lead">${tag("data")} 换成真的脑图也一样。2022 年有人把研究合起来，外向 18 项，平均差 0.004 个标准差，没有一块地方靠得住。五样性格都贴着零。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再看一遍那六张" : "先去挑一挑"}</button></div>`
  chart($("#c", host), ctx, (w) => { const l = 62, r = w - 16, x = (v) => l + (v / 0.25) * (r - l), H = FLAT.length * 34 + 62; return plot(w, H, L(x(0), 6, x(0), H - 48, "bold") + L(x(0.2), 6, x(0.2), H - 48, "b dash") + FLAT.map(([n, v], i) => { const y = 20 + i * 34; return T(l - 12, y + 6, n, "hand", "end") + D(x(v), y, 7, "a") + T(x(v) + 14, y + 6, v.toFixed(3), "soft", "start") }).join("") + T(x(0), H - 26, 0, "soft") + T(x(0.2), H - 26, 0.2, "hand b") + T(r, H - 4, "一般说的「小差别」", "hand b", "end"), FLAT.map(([n, v]) => `${n} ${v}`).join("，")) })
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const DOTS = [[25, 21, 9], [50, 22, 7], [120, 5, 4], [400, 8, 3], [1100, 2, 2]].flatMap(([n, s, k]) => shelf(s, 0, n, k).map((r) => [n, r]))
const fx = (r) => 250 + r * 300, fy = (n) => 240 - (Math.log(n / 20) / Math.log(80)) * 160
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一张脑图亮着一块；后来很多研究变成一堆点，人越多越靠近零">
  ${part("pic", (p) => p.at(130, 70, 2.1, () => top(p, folds(8))))}
  ${part("one", (p) => { [70, 100, 380, 410].forEach((x, i) => man(p, x, 236, 62, i < 2 ? "b bold" : "a bold")) })}
  ${part("few", (p) => { for (let i = 0; i < 5; i++) man(p, 40 + i * 26, 280, 30, "bold") })}
  ${part("ax", (p) => { p.ink(line(70, 250, 440, 250), "bold"); p.ink(line(250, 60, 250, 250), "soft dash"); p.ink(arrow([56, 244], [56, 76]), "soft bold") })}
  ${DOTS.map(([n, r], i) => `<circle class="pt ${n < 100 ? "a" : "b"}" id="k${i}" cx="${fx(clamp(r, -0.6, 0.6)).toFixed(1)}" cy="${fy(n).toFixed(1)}" r="6" opacity="0"/>`).join("")}
  <text class="m" id="n1" x="84" y="164">外向</text><text class="m" id="n2" x="396" y="164">内向</text><text class="m" id="n3" x="250" y="278">没有差别</text><text class="m" id="n4" x="96" y="68">人多</text><text class="m" id="n5" x="96" y="242">人少</text>
  <text class="m b" id="q1" x="240" y="34">外向的脑子真的不一样</text><text class="m a" id="q2" x="240" y="34">人太少，碰巧碰出来的</text><text class="m" id="q3" x="240" y="34">看人越多，点往哪儿收</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.8, 4.4, 9.4), B = fade(t, 10.4, 11, 16.4), C = fade(t, 17.6, 18.2), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), first = t < 17 ? 1 : 1 - fade(t, 17, 17.5)
  put(q, "pic", 0, 0, first); put(q, "one", 0, 0, first * (1 - 0.75 * B)); put(q, "few", 0, 0, B); put(q, "ax", 0, 0, C); DOTS.forEach((_, i) => op("k" + i, 0.8 * C * fade(t, 18.4 + i * 0.22, 18.7 + i * 0.22)))
  ;["n1", "n2"].forEach((k) => op(k, first * (1 - B))); ["n3", "n4", "n5"].forEach((k) => op(k, C)); op("q1", A); op("q2", B); op("q3", C)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是真的不一样，还是人太少碰出来的？</h2><div id="film"></div>${fold("为什么这么多论文都说「找到了」", `<p>一张脑图能切成几百块，每一块都查一遍，总有几块碰巧过线。过了线的写成论文，没过的留在抽屉里。</p><p>下一篇再查，过线的换成了另外几块。2022 年的汇总里，外向的二十项研究，好些地方有人说大、有人说小。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "一篇论文说：外向的人，左边前面那块灰质不一样大。" }, { t: 3.6, cap: "第一种解释：真的不一样，外向就写在脑子的样子里。" }, { t: 10.2, cap: "第二种解释：只扫了几十个人，碰巧抽到了几个偏大的。" }, { t: 17.2, cap: "怎么分？一个点一项研究，人多的放上面。" }, { t: 22.6, cap: "真有差别，点会收到旁边；没有差别，点会收到正中间。（这张图是程序演的）" }, { t: 27, cap: "真的数收到了哪？18 项合起来 0.004，一千一百人的那项，外向也没找到。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let n = 25, m = 50, r = 0.05, seed = 5
  const fog = (w) => { const h = half(n), l = 16, rr = w - 16, x = (v) => l + ((v + 0.7) / 1.4) * (rr - l); return plot(w, 170, T(w / 2, 24, `真的是零，也会量出 ±${h.toFixed(2)}`, "hand b xl") + L(l, 84, rr, 84, "off") + L(x(-h), 84, x(h), 84, "a fat") + D(x(0), 84, 8, "b") + L(x(-h), 70, x(-h), 98, "a bold") + L(x(h), 70, x(h), 98, "a bold") + [-0.5, 0, 0.5].map((v) => T(x(v), 124, v < 0 ? "−0.5" : v, "soft")).join("") + T(w / 2, 154, "一百次里，九十五次落在青线里", "soft"), `${n} 人，真的是零也会晃到正负 ${h.toFixed(2)}`) }
  const sieve = (w) => { const v = shelf(seed, 0.05, m, 300), c = cut(m), H = 236, l = 14, rr = w - 14, lim = 0.6, x = (q) => l + ((clamp(q, -lim, lim) + lim) / (2 * lim)) * (rr - l), bin = {}, step = Math.max(5, (rr - l) / 60), dots = v.map((q) => { const k = Math.round((x(q) - l) / step); bin[k] = (bin[k] ?? 0) + 1; return D(l + k * step, 182 - bin[k] * 5.6, 2.6, (Math.abs(q) > c ? "b" : "off") + " thin1") }), hit = v.filter((q) => Math.abs(q) > c), av = hit.length ? hit.reduce((a, q) => a + Math.abs(q), 0) / hit.length : 0, wrong = hit.filter((q) => q < 0).length; return plot(w, H, dots.join("") + L(l, 186, rr, 186) + L(x(-c), 40, x(-c), 186, "b dash") + L(x(c), 40, x(c), 186, "b dash") + T(x(0), 206, 0, "soft") + T(l, 206, "−0.6", "soft", "start") + T(rr, 206, "0.6", "soft", "end") + T(w / 2, 20, `三百项里 ${hit.length} 项过线${hit.length ? `，平均 ${av.toFixed(2)}` : ""}`, "hand b") + T(w / 2, 230, `真的只有 0.05${wrong ? `，过线的有 ${wrong} 项方向是反的` : ""}`, "hand"), `每项 ${m} 人，三百项里 ${hit.length} 项过线，平均 ${av.toFixed(2)}，反的 ${wrong}`) }
  const crowd = (w) => { const k = need(r), H = 214, l = 58, rr = w - 16, b = 164, x = (v) => l + ((v - 0.02) / 0.38) * (rr - l), y = (v) => b - ((Math.log10(v) - 1) / 3.4) * (b - 14); return plot(w, H, L(l, 10, l, b) + L(l, b, rr, b) + [[10, "10"], [100, "100"], [1000, "1000"], [10000, "一万"]].map(([v, s]) => T(l - 6, y(v) + 5, s, "soft", "end") + L(l, y(v), rr, y(v), "off")).join("") + L(l, y(25), rr, y(25), "b dash") + T(rr, y(25) - 8, "平常一项，25 人", "hand b", "end") + P(Array.from({ length: 77 }, (_, i) => { const q = 0.02 + i * 0.005; return [x(q), y(need(q))] }), "a bold") + D(x(r), y(k), 8, "b") + T(clamp(x(r) + 12, l + 10, rr - 90), y(k) - 8, `约 ${Math.round(k)} 人`, "hand b xl", "start") + [0.05, 0.2, 0.4].map((v) => T(x(v), b + 20, v, "soft", v === 0.4 ? "end" : "middle")).join("") + T(rr, b + 40, "真的相关有多大", "soft", "end"), `相关 ${r.toFixed(2)}，要约 ${Math.round(k)} 人`) }
  const fifty = (w) => { const l = 16, rr = w - 16, x = (v) => l + (v / 0.2) * (rr - l); return plot(w, 206, [["中间那一个", 0.01, "a"], ["最强的一百个里的最后一个", 0.06, "a"], ["能重做出来的最大一个", 0.16, "b"]].map(([s, v, c], i) => { const y = 24 + i * 52; return T(l, y, s, "hand", "start") + `<rect class="bar ${c}" x="${l}" y="${y + 8}" width="${(x(v) - l).toFixed(1)}" height="18"/>` + T(x(v) + 8, y + 23, v, "hand " + c, "start") }).join("") + L(l, 176, rr, 176) + T(l, 196, 0, "soft", "start") + T(rr, 196, 0.2, "soft", "end"), "一千多万个脑子和行为的相关：中间 0.01，前百分之一的门槛 0.06，能重做的最大 0.16") }
  const figs = [fog, sieve, crowd, fifty, fog]
  const steps = [
    { f: "晃多宽 ≈ 1.96 ÷ √(人数 − 3)", s: `${tag("math")} 性格和那一块脑子毫无关系，扫 25 个人，也常常量出 0.3、−0.3。扫脑子贵，一项研究中间就是 25 人左右。拖到一千人，雾才散开。`, side: slide("n", "扫了多少人", 10, 1000, 5, 25) },
    { f: "只登过线的，就会越登越夸张", s: `${tag("math")} 设真的有一点点，0.05。每项 50 人，做三百项，只有约 6% 过得了线。能过线的，都是那次刚好量得特别大的，平均 0.33，是真的六倍多，六个里还有一个方向是反的。登出来的要是只有它们，大家就会以为差别又大又乱。`, side: slide("m", "每项多少人", 20, 3000, 10, 50) + '<button type="button" id="again">再做三百项</button>' },
    { f: "要多少人 = (2.8 ÷ 相关)²", s: `${tag("math")} 想有八成机会看见 0.05，得扫三千一百多人。看见 0.4 的只要四十几个，可惜性格和脑子之间没有 0.4。${tag("data")} 平常一项 25 人，离得很远。`, side: slide("r", "真的相关", 0.02, 0.4, 0.01, 0.05, "0.05") },
    { f: "五万人扫下来，中间那个是 0.01", s: `${tag("data")} 2022 年有人用了三份大数据，约五万人，把脑子和各种行为两两配对，算了一千多万个相关。中间那个 0.01，前百分之一也才刚过 0.06，能重做出来的，最大是 0.16。`, },
    { f: "现在还不清楚的", s: `${tag("open")} 上面说的都是脑子的样子：多厚、多大。外向也许在别处：各块怎么连、怎么一起动、碰到奖赏时多兴奋。那些也要几千人才说得清，现在大多还没有。也可能外向太笼统，一句「外向」底下是好几样不同的事。` },
  ]
  host.innerHTML = `<h2>人越少，碰巧的结果越显眼</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "n", (v) => { n = v; redraw() }); drag(host, "m", (v) => { m = v; redraw() }); drag(host, "r", (v) => { r = v; redraw() }, (v) => v.toFixed(2)); $("#again", host).onclick = () => { seed += 7; redraw() }
  exercise($("#ex", host), { q: "真的相关是 0.1，想有八成机会看见，大约要多少人？用 (2.8 ÷ 相关)²。", ok: (v) => v >= 780 && v <= 788, right: "28 的平方，784 人。", wrong: "2.8 除以 0.1 是 28，再平方。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>没找到靠得住的样子上的差别</h2><div class="wide" id="ev"></div><p class="mark low">一千一百人的那项研究，查了 490 遍，剩下几个</p><div class="verdict">${stamp("gone")}<div><p><b>「外向的人，脑子长得不一样」</b></p><p>${tag("data")} 外向 18 项研究合起来没有一块站住。2020 年 1107 人的那项，五样性格查了 490 遍，只剩一个，还不是外向，是条理，解释 0.44%。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「扫一下脑子，就知道你是什么性格」</b></p><p>${tag("data")} 0.44% 的意思是，一百格差别里不到半格。填一张二十道题的表，都比它强得多。</p></div></div><p class="lead">「没找到」不等于「证明没有」。只能说：要是有，也小得几千人才看得见。</p>${src(["Chen 和 Canli 2022，读了大部分。只看了脑子的样子，没看活动和连接。能合起来算的只有灰质体积。", "Avinun 等 2020，读了大部分。那一个剩下的，作者自己也说要小心。", "Marek 等 2022，约五万人，读了大部分。25 人是各项研究人数的中间值。", "六张脑图、那堆收拢的点、三百项研究，都是程序演的。"])}`
  chart($("#ev", host), ctx, (w) => { const c = Math.floor((w - 12) / 11), rows = Math.ceil(490 / c), l = (w - c * 11) / 2 + 5.5; return plot(w, rows * 11 + 10, Array.from({ length: 490 }, (_, i) => D(l + (i % c) * 11, 8 + Math.floor(i / c) * 11, i === 311 ? 5.5 : 3.4, i === 311 ? "b" : "off")).join(""), "四百九十个点里，一个亮着") })
}

export default {
  id: "brain",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看到彩色的脑图，先找一共扫了多少人", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); p.at(40, 36, 1.7, () => top(p, folds(3))); p.ink(oval(300, 96, 44), "b bold"); p.ink(line(332, 128, 372, 168), "b fat"); [284, 300, 316].forEach((x) => man(p, x, 120, 40, "bold")); p.ink(arrow([222, 100], [248, 98]), "bold") }, text: "新闻里说「脑科学发现某种人的大脑不一样」，翻到后面找一个数：扫了多少人。几十个，当故事听；几千个，再往下看差别有多大。", note: "「几十」和「几千」这两条线，是照上面那条算式估的。", ask: "一项 30 人的研究，说某块脑子和害羞相关 0.45。为什么越大越要小心？", ans: "30 个人，真的是零也会晃到 0.36。能登出来的，多半是刚好晃得最大的那次。再做一遍，多半会缩回去。" },
}
