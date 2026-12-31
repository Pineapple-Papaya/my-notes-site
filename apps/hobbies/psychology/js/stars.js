// 星座和血型
import { LIKED, chi, chiP2, share, lucky, sixty, blur } from "./judge.js"
import { rng } from "./kernel.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, clamp, pct } from "./ui.js"
import { S, save } from "./store.js"

const SIGN = [
  ["白羊", () => curve([10, 22], [12, 10], [22, 12], [30, 28], [30, 50]) + curve([50, 22], [48, 10], [38, 12], [30, 28])],
  ["金牛", () => oval(30, 38, 13) + curve([14, 10], [20, 24], [30, 25], [40, 24], [46, 10])],
  ["双子", () => line(20, 14, 20, 46) + line(40, 14, 40, 46) + curve([10, 10], [30, 17], [50, 10]) + curve([10, 51], [30, 44], [50, 51])],
  ["巨蟹", () => oval(18, 24, 6) + oval(42, 38, 6) + curve([12, 22], [28, 10], [50, 18]) + curve([48, 40], [32, 52], [10, 44])],
  ["狮子", () => oval(20, 34, 7) + curve([26, 32], [20, 16], [34, 10], [42, 20], [36, 36], [38, 48], [50, 46])],
  ["处女", () => curve([8, 16], [14, 20], [14, 46]) + curve([14, 22], [24, 14], [25, 46]) + curve([25, 22], [35, 14], [36, 40], [40, 52], [50, 54]) + curve([36, 26], [50, 20], [48, 36], [32, 52])],
  ["天秤", () => line(8, 50, 52, 50) + line(8, 40, 22, 40) + curve([22, 40], [14, 26], [30, 14], [46, 26], [38, 40]) + line(38, 40, 52, 40)],
  ["天蝎", () => curve([8, 16], [14, 20], [14, 46]) + curve([14, 22], [24, 14], [25, 46]) + curve([25, 22], [35, 14], [36, 42], [42, 50], [52, 46]) + line(52, 46, 47, 42) + line(52, 46, 50, 53)],
  ["射手", () => arrow([12, 50], [48, 12]) + line(18, 30, 34, 44)],
  ["摩羯", () => curve([10, 14], [18, 18], [20, 42]) + curve([20, 22], [30, 14], [32, 36], [28, 54]) + oval(42, 40, 8)],
  ["水瓶", () => poly([8, 24], [16, 16], [24, 24], [32, 16], [40, 24], [50, 16]) + poly([8, 42], [16, 34], [24, 42], [32, 34], [40, 42], [50, 34])],
  ["双鱼", () => curve([16, 10], [26, 30], [16, 52]) + curve([44, 10], [34, 30], [44, 52]) + line(12, 31, 48, 31)],
]
const ONE = [..."羊牛双蟹狮女秤蝎射摩水鱼"]
const pic = (i) => draw(60, 60, (p) => p.ink(SIGN[i][1](), i % 2 ? "b bold" : "a bold"), { s: i * 5 + 3 })
const runs = () => S().runs.filter((r) => r.id === "stars")

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let bet = -1
  host.innerHTML = `<h2>押一个：哪个星座的人做事最认真？</h2><p class="lead">十七万人报了生日，又答了性格题。你觉得最认真的会是哪个星座？</p><div class="dozen signs">${SIGN.map(([n], i) => `<button type="button" data-i="${i}" aria-pressed="false">${pic(i)}<span>${n}</span></button>`).join("")}</div><div class="gauge"><label for="g">最认真的星座，比最不认真的高多少？</label><input id="g" type="range" min="0" max="100" step="5" value="50"><p><span>没差</span><output>拖一拖</output><span>差很多</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>押好了</button></div>`
  let gap = null
  const s = $("#g", host), ready = () => ($("#ok", host).disabled = bet < 0 || gap == null), set = () => { gap = +s.value; $("output", host).textContent = gap === 0 ? "一点没差" : gap < 35 ? "差一点" : gap < 70 ? "看得出来" : "很明显"; ready() }
  s.oninput = set; s.onclick = set; s.onkeydown = (e) => { if (e.key === "Enter") set() }
  $$("[data-i]", host).forEach((b) => (b.onclick = () => { bet = +b.dataset.i; $$("[data-i]", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); ready() }))
  $("#ok", host).onclick = () => { addRun(S, save, { id: "stars", at: new Date().toISOString(), bet, gap }); ctx.go(2) }
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1)
  host.innerHTML = `<h2>${g ? (g.gap === 0 ? `你说一点没差，说中了` : `你押${SIGN[g.bet][0]}，可是十二个星座没差出来`) : "十七万人里，十二个星座没差出来"}</h2><p class="lead">${tag("data")} 2020 年的研究，173,709 个中国人。体谅、条理、平稳、好奇，四样都和星座对不上。外向一开始有一丁点差别，把出生季节算进去，也没了。相信星座的人，结果也一样。</p><h3>可是，偏见是真的</h3><div class="wide" id="lk"></div><p class="lead">${tag("data")} 研究的人在交友软件上放了同一张照片、同一个名字，只改星座，九天里轮着换了三座城市。处女座收到的「喜欢」，约是另外两个的三分之一。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再押一次" : "先去押一个"}</button></div>`
  chart($("#lk", host), ctx, (w) => { const l = 14, r = w - 50; return plot(w, 170, LIKED.map(([n, v], i) => { const y = 12 + i * 52, k = ((r - l) * v) / 50; return T(l, y + 12, n, "hand", "start") + `<rect class="bar ${i ? "a" : "b"}" x="${l}" y="${y + 18}" width="${k.toFixed(1)}" height="20"/>` + T(l + k + 8, y + 35, v, "hand " + (i ? "a" : "b"), "start") }).join(""), "收到的喜欢：处女座 15，狮子座 41，天秤座 46") })
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="左边是天上的星星，右边是一本书，中间站着人">
  ${part("gr", (p) => p.ink(line(20, 262, 460, 262), "soft"))}
  ${part("sky", (p) => { const s = [[-60, -20], [-26, 8], [6, -18], [36, 10], [62, -10]]; s.slice(1).forEach((q, i) => p.ink(line(...s[i], ...q), "soft")); s.forEach((q) => { p.wash(disc(...q, 6), "b"); p.ink(oval(...q, 6), "b bold") }) })}
  ${part("ray", (p) => { [-40, 0, 40].forEach((x) => p.ink(arrow([240 + x * 0.7, 96], [240 + x, 146]), "b")) })}
  ${part("book", (p) => { p.wash(block(-46, -30, 92, 60), "a"); p.ink(poly([-48, -30], [0, -22], [48, -30], [48, 28], [0, 36], [-48, 28], [-48, -30]) + line(0, -22, 0, 36), "a bold"); [-14, -2, 10].forEach((y) => p.ink(line(-38, y, -10, y + 4) + line(10, y + 4, 38, y), "a")) })}
  ${part("tell", (p) => p.ink(arrow([240, 128], [240, 150]), "a bold"))}
  ${part("big", (p) => man(p, 240, 260, 104, "bold"))}${part("kids", (p) => [150, 195, 240, 285, 330].forEach((x, i) => man(p, x, 260, 54, i % 2 ? "b" : "a")))}
  ${part("two", (p) => { man(p, 130, 262, 84, "b bold"); man(p, 350, 262, 84, "a bold"); p.ink(line(60, 263, 420, 263), "soft") })}
  <text class="m b" id="q1" x="240" y="30">星星管着性格</text><text class="m a" id="q2" x="240" y="30">听说了，照着看自己</text><text class="m" id="q3" x="240" y="30">找没听说过的人</text>
  <text class="m b" id="n1" x="130" y="88">处女座</text><text class="m a" id="n2" x="350" y="88">室女座</text><text class="t b" id="v1" x="130" y="130">3.73</text><text class="t a" id="v2" x="350" y="130">4.07</text><text class="m" id="v3" x="240" y="36">觉得这个人好不好相处</text></svg>`
}
export function pose(t, q) {
  const A = fade(t, 3.6, 4.2, 9.4), B = fade(t, 10.2, 10.8, 16.4), C = fade(t, 17.2, 17.8, 23.4), E = fade(t, 24.2), op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3))
  put(q, "gr", 0, 0, 1 - E); put(q, "sky", 240, 74, Math.max(t < 10 ? 1 : 0, C)); put(q, "ray", 0, 0, A); put(q, "book", 240, 88, B); put(q, "tell", 0, 0, B * fade(t, 11.8)); put(q, "big", 0, 0, 1 - Math.max(C, E)); put(q, "kids", 0, 0, C); put(q, "two", 0, 0, E)
  op("q1", A); op("q2", B); op("q3", C); ["n1", "n2", "v1", "v2", "v3"].forEach((k) => op(k, E))
  if (t >= 10 && t < 17) q("#sky").setAttribute("opacity", "0")
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是星星管着性格，还是听说了就照着看？</h2><div id="film"></div>${fold("血型呢", `<p>一样。2014 年用了日本和美国差不多一万人的数据，68 道性格题里有 65 道，四种血型看不出差别。</p><p>有人发现过很小的差别，多半只出现在很相信血型的人身上。听说自己该是什么样，答题时就往那边靠一点。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "早年真有研究说，某些星座的人外向一点点。" }, { t: 3.4, cap: "第一种解释：星星在你出生那天，就定下了一点性格。" }, { t: 10, cap: "第二种解释：你听说过自己的星座该是什么样，答题时照着看自己。" }, { t: 17, cap: "怎么分？找没听说过的人。一千多个孩子，还有一群专挑不懂星座的大人。" }, { t: 20.4, cap: "差别不见了。星星还是那些星星，少的只是「听说过」。" }, { t: 24, cap: "名字也管用：同一个星座换个译法，388 人给的印象分就从 3.73 升到 4.07。" }, { t: 28.4, cap: "作者的看法：对处女座的偏见，是从「处女」这两个字来的，不是从人来的。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let seed = 3, N = 1200, runsN = 1, hits = null
  const chiFig = (w) => { const e = 34, l = 14, r = w - 14, H = 224, m = (r - l) / 3; return plot(w, H, LIKED.map(([n, v], i) => { const x = l + (i + 0.5) * m, y = (a) => 170 - a * 3; return `<rect class="bar ${i ? "a" : "b"}" x="${(x - 24).toFixed(1)}" y="${y(v)}" width="48" height="${v * 3}"/>` + T(x, y(v) - 8, v, "hand") + T(x, 192, n, "soft") + T(x, 214, `${((v - e) ** 2 / e).toFixed(1)}`, "hand " + (i ? "" : "b")) }).join("") + L(l, 170 - e * 3, r, 170 - e * 3, "bold dash") + L(l, 170, r, 170), `要是没有偏见，每个该是 34。三项加起来 ${chi(LIKED.map((q) => q[1])).toFixed(2)}`) }
  const board = (w) => { const l = 34, cw = (w - l - 4) / 12, ch = 30, H = 5 * ch + 62, m = sixty(seed), k = m.filter(Boolean).length; return plot(w, H, ["外", "体", "条", "稳", "奇"].map((n, i) => T(l - 8, 26 + i * ch + 20, n, "soft", "end")).join("") + m.map((v, i) => `<rect class="bar ${v ? "b" : "off"}" x="${(l + (i % 12) * cw + 1.5).toFixed(1)}" y="${26 + Math.floor(i / 12) * ch + 1.5}" width="${(cw - 3).toFixed(1)}" height="${ch - 3}"/>`).join("") + ONE.map((n, i) => T(l + (i + 0.5) * cw, 18, n, "soft")).join("") + T(w / 2, H - 10, k ? `碰巧「准」了 ${k} 次` : "这回一次都没碰上", "hand " + (k ? "b" : "")), `六十格里碰巧过线 ${k} 格`) }
  const fog = (w) => { const v = blur(N), H = 220, l = 30, r = w - 14, top = 0.45, y = (a) => 100 - (a / top) * 86, g = rng(8); return plot(w, H, L(l, 100, r, 100, "soft dash") + ONE.map((n, i) => { const x = l + (i + 0.6) * ((r - l) / 12.2), c = clamp((g.norm() * v) / 1.96, -0.4, 0.4); return L(x, y(clamp(c + v, -top, top)), x, y(clamp(c - v, -top, top)), "a bold") + D(x, y(c), 3.5, "a") + T(x, 206, n, "soft") }).join("") + T(l - 4, y(0) + 5, "0", "soft", "end") + L(l, y(0.2), r, y(0.2), "off") + T(l - 4, y(0.2) + 5, ".2", "soft", "end") + L(l, y(-0.2), r, y(-0.2), "off"), `${N} 人，每个星座的误差宽 ±${v.toFixed(3)} 个标准差`) + `<p class="mark low">每段是一个星座，宽 ±${v < 0.05 ? v.toFixed(3) : v.toFixed(2)} 个标准差</p>` }
  const tiny = (w) => { const H = 176, l = 14, r = w - 14; return plot(w, H, T(l, 26, "全部差别", "hand", "start") + `<rect class="bar off" x="${l}" y="36" width="${r - l}" height="34"/>` + `<rect class="bar b" x="${l}" y="36" width="1.6" height="34"/>` + T(l, 104, "血型最多能解释的，不到 0.3%", "hand b", "start") + T(l, 136, `星座解释条理：${(share(1.75, 11, 173709) * 100).toFixed(3)}%`, "hand b", "start") + T(l, 164, "细到这张图画不出来", "soft", "start"), "血型不到百分之零点三，星座百分之零点零一一") }
  const figs = [chiFig, board, fog, tiny, chiFig]
  const steps = [
    { f: `χ² = Σ ${frac("(看到的 − 该有的)²", "该有的")} = 16.29`, s: `${tag("math")} 先看偏见。三个账号一共收到 102 个「喜欢」，没有偏见的话各该 34 个。差出来的平方除以 34，加起来 16.29。纯靠碰巧要差这么多，一万回里不到 ${Math.ceil(chiP2(16.29) * 1e4)} 回。` },
    { f: "1 − 0.95<sup>60</sup> = 0.95", s: `${tag("math")} 再看性格。十二个星座乘五样性格，一共查六十次。就算什么都没有，每次也有 5% 碰巧过线，至少碰上一次的机会是 95%。按一按，几乎每回都有「某某座特别怎样」。`, side: '<div class="row"><button type="button" id="again">再查六十次</button><button type="button" class="plain" id="many">查一千回</button></div><p class="note" id="msay" aria-live="polite"></p>' },
    { f: `误差 = ${frac("1.96", "√(人数 ÷ 12)")}`, s: `${tag("math")} 人少的时候，每个星座的平均都带着宽宽的误差，谁都可能碰巧最高。拖到十七万，每段窄到 ±0.016 个标准差。这么细还没差出来，那就是真的没什么。`, side: slide("n", "一共多少人", 2.4, 5.24, 0.02, 3.08, "1202") },
    { f: "显著和有用，是两回事", s: `${tag("math")} 人多了，芝麻大的差别也能算出「显著」。所以要接着问：它能解释几成？条理那一项，星座解释 0.011%。血型的题，每道都不到 0.3%。知道了也没用。` },
    { f: "现在还不清楚的", s: `${tag("open")} 交友那项只用了一张照片、一个假账号，而且没说各有多少人看到。招聘那两项让人看假简历打分，处女座低一点点，不是真的在招人。偏见在真实生活里害了多少人，还没有好数字。` },
  ]
  host.innerHTML = `<h2>偏见算得出来，性格差别算不出来</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  $("#again", host).onclick = () => { seed++; redraw() }
  $("#many", host).onclick = () => { let k = 0; for (let i = 0; i < 1000; i++) if (sixty(seed + 7 + i * 3).some(Boolean)) k++; seed += 3001; $("#msay", host).textContent = `一千回里，${k} 回至少碰巧「准」了一次。算出来该是约 ${Math.round(lucky(60) * 1000)} 回。` }
  drag(host, "n", (v) => { N = v > 5.235 ? 173709 : Math.round(10 ** v); redraw() }, (v) => (v > 5.235 ? 173709 : Math.round(10 ** v)).toLocaleString("en-US"))
  exercise($("#ex", host), { q: "三个账号收到 10、20、30 个「喜欢」。没有偏见时各该 20 个，χ² 是多少？", ok: (v) => Math.abs(v - 10) < 0.01, right: "(100 + 0 + 100) ÷ 20 = 10。", wrong: "每个账号算（看到的 − 20）的平方，除以 20，再加起来。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>星座管性格没有证据，星座的偏见有</h2><div class="verdict">${stamp("none")}<div><p><b>「某某座的人就是这样」</b></p><p>${tag("data")} 17 万多人的性格，3 万 2 千多个员工的工作表现，都和星座对不上。血型也一样，差不多一万人，解释不到 0.3%。</p></div></div><div class="verdict">${stamp("ok")}<div><p><b>「有人会因为星座看低你」</b></p><p>${tag("data")} 同一个人写处女座，收到的「喜欢」少了一大半。351 个做招聘的人看同一份简历，写处女座的想录用的分也低一点，4.28 比 4.55。</p></div></div><p class="lead">对美国人，处女座没有这个坏名声。所以它更像一个中文里长出来的误会。</p>${src(["Lu 等 2020，八项研究，读了大部分。每个星座的平均分只在图里，没有抄。", "Nawata 2014，日本和美国三批数据，只读了摘要。", "孩子和不懂星座的大人那两批，是 Eysenck 和 Nias 做的，读自 1981 年 Kelly 和 Saklofske 的介绍。", "血型那点小差别多在相信的人身上，读的是百科条目，没有哪项研究直接证明「照着看自己」。"])}`
}

export default {
  id: "stars",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听到「某某座都这样」，换个名字再听一遍", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 100, 204, 114, "b bold"); man(p, 380, 204, 114, "a bold"); p.wash("M150 34H330V108H214L190 132L188 108H150Z", "b"); p.ink(poly([150, 34], [330, 34], [330, 108], [214, 108], [190, 132], [188, 108], [150, 108], [150, 34]), "b bold"); p.text(240, 80, "某某座都这样", "m"); p.ink(line(176, 92, 304, 58), "a fat") }, text: "把「处女座都挑剔」换成「三月生的都挑剔」，或者「某省人都挑剔」。换完觉得不对劲，那原来那句也一样不对劲。它不一定逗乐，它在挡某个人的路。", note: "「换名字」这一步学的是论文里换译名的那项实验。", ask: "查了六十次，有三次「显著」，为什么还不能说星座有用？", ans: "什么都没有的时候，六十次里平均也会碰巧中三次。要看人数多的时候还在不在，再看它能解释几成差别。" },
}
