// 最后那百分之一
import { heavy, worth, two, plain } from "./dare.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "cert")
// 每道两张票，一张票一百格：[点数, 几格]。中间那道是另一种小机会，隔开前后两道
const Q = [
  [[[240, 100]], [[250, 33], [240, 66], [0, 1]]],
  [[[10, 100]], [[1000, 1], [0, 99]]],
  [[[240, 34], [0, 66]], [[250, 33], [0, 67]]],
]
const say = (t) => t.length === 1 ? `稳拿 ${t[0][0]}` : t.map(([v, n]) => `${n}% ${v ? `拿 ${v}` : "什么都没有"}`).join("，")
const tint = (v) => (v === 0 ? "off" : v === 250 || v === 1000 ? "b" : "a")
const grid = (t) => { let i = 0; return `<svg class="tick100" viewBox="0 0 200 100" aria-hidden="true">${t.map(([v, n]) => Array.from({ length: n }, () => { const k = i++; return `<rect class="bar ${tint(v)}" x="${(k % 20) * 10 + 1}" y="${Math.floor(k / 20) * 20 + 1}" width="8" height="18" rx="2"/>` }).join("")).join("")}</svg>` }

// ---------- 1 先做 ----------
let a = null
function step1(host, ctx) {
  a ??= []
  const k = a.length
  host.innerHTML = `<h2 tabindex="-1">两张彩票，你要哪张？</h2><p class="lead">一张一百格，随手抽一格，抽到什么拿什么。</p><div class="lots">${Q[k].map((t, i) => `<button type="button" data-i="${i}" aria-label="${say(t)}">${grid(t)}<ul>${t.map(([v, n]) => `<li><i class="${tint(v)}"></i>${n} 格 <b>${v || "空的"}</b></li>`).join("")}</ul></button>`).join("")}</div><p class="mark">第 ${k + 1} 道，一共 3 道</p><p class="note">点数是假的，也不会真抽。没有对错，想要哪张点哪张。</p>`
  $$("[data-i]", host).forEach((b) => (b.onclick = () => { a.push(+b.dataset.i); if (a.length < 3) { step1(host, ctx); $("h2", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "cert", at: new Date().toISOString(), a }); a = null; ctx.go(2) } }))
}

// ---------- 2 你的结果 ----------
// 一行一张票，三段：33 格、1 格、66 格。中间那 1 格画宽，才看得见
function strips(w, { share = 1, pick = [], hide = false } = {}) {
  const l = 14, r = w - 14, W = r - l, c = [0, 0.3, 0.42, 1].map((v) => l + v * W), row = (y, name, v, on) => T(l, y - 8, name + (on ? "　你选的" : ""), "hand" + (on ? " b" : ""), "start") + v.map((x, i) => { const cover = i === 2 && hide; return `<rect class="bar ${cover ? "off" : tint(x)}" x="${(c[i] + 1.5).toFixed(1)}" y="${y}" width="${(c[i + 1] - c[i] - 3).toFixed(1)}" height="34"/>` + T((c[i] + c[i + 1]) / 2, y + 23, cover ? "盖住" : x || "空", "hand " + (x && !cover ? "paper" : "")) }).join("")
  const z = share ? 240 : 0, A = share ? "第一道，稳的" : "第三道，稳一点的", B = share ? "第一道，有 1 格空" : "第三道，大一点的"
  return row(34, A, [240, 240, z], pick[0] === 0) + row(106, B, [250, 0, z], pick[0] === 1) + T((c[0] + c[1]) / 2, 164, "33 格", "soft") + T((c[1] + c[2]) / 2, 164, "1 格", "soft") + T((c[2] + c[3]) / 2, 164, "66 格", "soft")
}
function step2(host, ctx) {
  const g = runs().at(-1)?.a, turn = g && g[0] !== g[2], usual = g && g[0] === 0 && g[2] === 1
  host.innerHTML = `<h2>${!g ? "两道题只差一块一样的，选的却常常相反" : turn ? "前后两道，你选了相反的两边" : `前后两道，你都选了${g[0] ? "大一点" : "稳一点"}的那边`}</h2><div class="two2"><div class="wide" id="c"></div><div class="wide" id="d"></div></div><p class="lead">${tag("math")} 把第一道和第三道摆在一起看：右边那 66 格，两张票一模一样。真正不同的只有左边 34 格，而那 34 格两道题完全相同。</p><p class="lead">${!g ? "" : usual ? "你在第一道要稳的，在第三道要大的。1979 年 72 个学生里，61% 也是这样。只看那 34 格，这两个选择说不到一起，下一步看看为什么会这样。" : turn ? "你在第一道要大的，在第三道要稳的，和常见的那种正好倒过来。" : "只看那 34 格的人，两道会选同一边，你就是。"}</p>${g ? `<p class="lead">中间那道，你选了${g[1] ? " 1% 拿 1000。1% 看着小，心里却不小。" : "稳拿 10。"}两张票平均都是 10。</p>` : ""}<div class="row mid"><button type="button" class="plain" id="redo">${g ? "再选一次" : "先去选一选"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  const pic = (share, on) => (w) => plot(w, 176, strips(w, { share, pick: on == null ? [] : [on] }), share ? "第一道：稳拿 240，或者 33 格 250、1 格空、66 格 240" : "第三道：34 格 240，或者 33 格 250，别的都空")
  chart($("#c", host), ctx, pic(1, g?.[0])); chart($("#d", host), ctx, pic(0, g?.[2]))
  $("#redo", host).onclick = () => { a = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "cert"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="第一种解释：从一定变成差一点，心里那一格特别高。第二种：放着稳的不拿，抽到空的会怪自己。最后把一样的格子盖住">
  ${part("s1", (p) => p.ink(line(40, 236, 100, 236) + line(100, 236, 100, 224) + line(100, 224, 190, 224), "a fat"))}
  ${part("s2", (p) => p.ink(line(280, 236, 350, 236) + line(350, 236, 350, 90) + line(350, 90, 440, 90), "b fat"))}
  <text class="m a" id="a1" x="115" y="266">33 格到 34 格</text><text class="m b" id="a2" x="360" y="266">99 格到 100 格</text><text class="m" id="a3" x="115" y="204">一小步</text><text class="m" id="a4" x="360" y="70">一大步</text>
  ${part("mn", (p) => { man(p, 120, 250, 116, "b bold"); p.ink(line(40, 252, 440, 252), "soft") })}
  ${part("bx", (p) => { p.wash(block(260, 170, 130, 80), "a"); p.ink(rect(260, 170, 130, 80), "a bold") })}<text class="m a" id="b1" x="325" y="218">稳的 240</text><text class="m b" id="b2" x="120" y="104">空的</text><text class="m" id="b3" x="300" y="120">早知道就拿稳的了</text>
  ${part("cv", (p) => { [70, 170].forEach((y, i) => { p.wash(block(40, y, 110, 54), i ? "b" : "a"); p.ink(rect(40, y, 110, 54), (i ? "b" : "a") + " bold"); p.wash(block(156, y, 26, 54), i ? "s" : "a"); p.ink(rect(156, y, 26, 54), (i ? "" : "a") + " bold"); p.wash(block(190, y, 250, 54), "s"); p.ink(rect(190, y, 250, 54), "soft bold dash") }) })}<text class="m" id="c1" x="315" y="104">一样的，盖住</text><text class="m" id="c2" x="315" y="204">一样的，盖住</text><text class="m" id="c3" x="240" y="274">还剩 34 格，再选一次</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = 1 - fade(t, 9.6, 10.2), B = fade(t, 11, 11.6, 17.4), C = fade(t, 18.4, 19)
  put(q, "s1", 0, 0, A); op("a1", A); op("a3", A * fade(t, 1.6)); put(q, "s2", 0, 0, A * fade(t, 4)); op("a2", A * fade(t, 4)); op("a4", A * fade(t, 5.4)); put(q, "mn", 0, 0, B); put(q, "bx", 0, 0, B); op("b1", B); op("b2", B * fade(t, 12.4)); op("b3", B * fade(t, 14)); put(q, "cv", 0, 0, C);["c1", "c2", "c3"].forEach((i) => op(i, C * fade(t, 20)))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是最后那一格太重，还是怕怪自己？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>把 66 格一样的明明白白摆出来，再问一次。要是只因为那一格在心里太重，摆不摆都该一样。要是因为没看出两道题其实差不多，摆出来就该好很多。</p><p>${tag("data")} 2022 年把 83 个实验放在一起看：题目直接写成几个百分数时，反着选的多；拆成一格一格、一步一步来写，就少一些。所以写法也有份。你刚才看的就是一格一格的，反着选的人本来就会少些。</p><p>怕怪自己那一种，要看抽完以后告不告诉你另一张票的结果。这方面的实验我没有查。</p>`)}`
  player($("#film", host), ctx, { dur: 26, svg: film(), tick: pose, marks: [{ t: 0, cap: "从 33 格到 34 格，多一格，没什么感觉。" }, { t: 3.6, cap: "第一种解释：从 99 格到 100 格，也是一格，却像跨过一道坎。" }, { t: 10.8, cap: "第二种解释：放着稳的不拿，抽到空的会怪自己。" }, { t: 18.2, cap: "把两张票里一样的 66 格盖住，再看一眼。" }, { t: 22.6, cap: "剩下的 34 格，两道题一个样。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let share = 1, r = 0.98, c = 0.61
  const tick = (w) => plot(w, 210, strips(w, { share, hide: false }) + T(w / 2, 200, share ? "右边 66 格都是 240" : "右边 66 格都是空的", "hand xl"), `右边 66 格都是${share ? " 240" : "空的"}，左边 34 格没变`)
  const fair = (w) => { const v = plain(r), l = 14, e = w - 14, W = e - l, z = [["第一道，稳的", v.one[0], v.one[0] > v.one[1]], ["第一道，大的", v.one[1], v.one[1] >= v.one[0]], ["第三道，稳的", v.two[0], v.two[0] > v.two[1]], ["第三道，大的", v.two[1], v.two[1] >= v.two[0]]]; return plot(w, 250, z.map(([s, u, on], i) => { const y = 24 + i * 56 + (i > 1 ? 8 : 0); return T(l, y - 6, s, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="20"/><rect class="bar ${on ? "b" : "a"}" x="${l}" y="${y}" width="${(u * W).toFixed(1)}" height="20"/>` + T(e, y - 6, `${(u * 100).toFixed(1)}${on ? "　选它" : ""}`, "hand" + (on ? " b" : ""), "end") }).join(""), `240 值 250 的 ${Math.round(r * 1000) / 10}%，两道题都选${z[0][2] ? "稳的" : "大的"}`) }
  const bend = (w) => { const s = Math.min(w - 70, 230), l = (w - s) / 2 + 10, b = 14 + s, x = (v) => l + v * s, y = (v) => b - v * s; return plot(w, b + 66, L(l, 14, l, b) + L(l, b, l + s, b) + L(l, b, l + s, 14, "soft dash") + P(Array.from({ length: 101 }, (_, i) => [x(i / 100), y(heavy(i / 100, c))]), "a fat") + D(x(0.01), y(heavy(0.01, c)), 6, "b") + D(x(0.99), y(heavy(0.99, c)), 6, "b") + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, v * 100 + "%", "soft", "end") + T(x(v), b + 20, v * 100 + "%", "soft")).join("") + T(w / 2, b + 40, "真的几成", "soft") + T(w / 2, b + 62, `1% 像 ${(heavy(0.01, c) * 100).toFixed(1)}%，99% 像 ${(heavy(0.99, c) * 100).toFixed(0)}%`, "hand b"), `弯度 ${c.toFixed(2)}：1% 像 ${(heavy(0.01, c) * 100).toFixed(1)}%，99% 像 ${(heavy(0.99, c) * 100).toFixed(0)}%`) }
  const both = (w) => { const v = two(c), l = 14, e = w - 14, W = e - l, top = 130, z = [["第一道，稳的", v.one[0], v.one[0] > v.one[1]], ["第一道，大的", v.one[1], v.one[1] >= v.one[0]], ["第三道，稳的", v.two[0], v.two[0] > v.two[1]], ["第三道，大的", v.two[1], v.two[1] >= v.two[0]]]; return plot(w, 250, z.map(([s, u, on], i) => { const y = 24 + i * 56 + (i > 1 ? 8 : 0); return T(l, y - 6, s, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${W}" height="20"/><rect class="bar ${on ? "b" : "a"}" x="${l}" y="${y}" width="${((u / top) * W).toFixed(1)}" height="20"/>` + T(e, y - 6, `${u.toFixed(1)}${on ? "　选它" : ""}`, "hand" + (on ? " b" : ""), "end") }).join(""), `弯度 ${c.toFixed(2)}：第一道选${z[0][2] ? "稳的" : "大的"}，第三道选${z[2][2] ? "稳的" : "大的"}`) }
  const tally = (w) => { const l = 14, e = w - 14, W = e - l, bar = (y, name, list, n) => { let x = l; return T(l, y - 8, name, "hand", "start") + list.map(([k, cl]) => { const ww = (k / n) * W, o = `<rect class="bar ${cl}" x="${x.toFixed(1)}" y="${y}" width="${Math.max(1, ww - 2).toFixed(1)}" height="32"/>` + (ww > 22 ? T(x + ww / 2, y + 22, k, "hand " + (cl === "off" ? "" : "paper")) : ""); x += ww; return o }).join("") }; return plot(w, 226, bar(32, "这一类，83 个实验", [[50, "b"], [2, "off"], [31, "a"]], 83) + bar(108, "它的亲戚题，143 种出法", [[85, "b"], [43, "off"], [15, "a"]], 143) + T(l, 176, "橙：朝有名的那边", "b", "start") + T(l, 198, "灰：没看出来", "soft", "start") + T(l, 220, "绿：倒过来", "a", "start"), "83 个实验里 50 个朝有名的那边，31 个倒过来；143 种出法里 85 种、15 种，43 种没看出来") }
  const figs = [tick, fair, bend, both, tally, tally]
  const steps = [
    { f: "两道题，只差右边那 66 格", s: `${tag("math")} 第一道右边都放 240，第三道右边都放空的。左边 34 格，从头到尾没动过。`, side: seg("m", "右边 66 格", ["都是 240", "都是空的"], 0) },
    { f: "0.34 × 值(240) 和 0.33 × 值(250) 比", s: `${tag("math")} 按平均来算，一样的 66 格两边约掉，两道题比的是同一个式子。所以不管 240 在你心里值多少，两道一定选同一边。拖过 97.1% 看看，两道是一起翻的。`, side: slide("r", "240 值 250 的几成", 0.94, 1, 0.005, 0.98, "98.0%") },
    { f: "心里的分量，是一条弯的线", s: `${tag("math")} 换个想法：几成的机会，到心里会变。两头陡，中间平。1% 被看重，99% 被看轻，所以 99% 到 100% 那一格，比 33% 到 34% 那一格重十几倍。`, side: slide("c", "弯度，1 是直的", 0.3, 1, 0.01, 0.61, "0.61") },
    { f: "一条弯线，配出两个相反的选择", s: `${tag("math")} 弯度 0.61，第一道 124.3 对 114.9，要稳的；第三道 42.2 对 43.1，要大的。拖到 1，两道又选同一边。不过这条线不是什么都配得出：换成有名的一百万和五百万那道，同样的弯度就配不出来了。`, side: slide("c2", "弯度，1 是直的", 0.3, 1, 0.01, 0.61, "0.61") },
    { f: "这条规律稳不稳", s: `${tag("data")} 19 个国家 4098 人重做老题，17 道里 16 道做出来了，多数比原来弱。可是把 83 个这类实验放在一起，50 个朝有名的那边，31 个倒过来。奖金特别大又是假设的时候，才多见。` },
    { f: "现在还不清楚的", s: `${tag("open")} 是心里的线真的弯，还是题目出得巧？大多数实验里，八九成的人两道选的是同一边，也就是和按平均算说得通。反着选的是少数，只是方向常常一样。` },
  ]
  host.innerHTML = `<h2>划掉一样的，两道题就是一道题</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), t2 = (v) => v.toFixed(2)
  $$('[data-seg="m"]', host).forEach((x) => (x.onclick = () => { share = 1 - +x.dataset.i; $$('[data-seg="m"]', host).forEach((y) => y.setAttribute("aria-pressed", y === x)); redraw() }))
  drag(host, "r", (v) => { r = v; redraw() }, (v) => `${(v * 100).toFixed(1)}%`)
  const set = (v) => { c = v; for (const id of ["c", "c2"]) { $("#s-" + id, host).value = v; $("#o-" + id, host).textContent = t2(v) } redraw() }
  drag(host, "c", set, t2); drag(host, "c2", set, t2)
  exercise($("#ex", host), { q: "按平均来算，240 至少要值 250 的百分之几，第三道才会选 34% 拿 240 的那张？", unit: "%", ok: (v) => Math.abs(v - 97.06) < 0.15 || Math.abs(v - 0.9706) < 0.0015, right: "0.34 × 值(240) ≥ 0.33 × 值(250)，比是 33 ÷ 34 = 97.06%。第一道的分界也是这个数。", wrong: "让 0.34 × 值(240) = 0.33 × 值(250)，解出两个值的比。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>会反着选的人有，没有名声说的那么多</h2><div class="verdict">${stamp("cond")}<div><p><b>「一定，比差一点点就一定，多出很多」</b></p><p>${tag("data")} 十九国的重做里还在。换成真的奖、小一点的奖，或者把题拆开写，就弱了。</p></div></div><div class="verdict">${stamp("redo")}<div><p><b>「大家都会反着选，所以人算不清」</b></p><p>${tag("data")} 83 个实验里，多数人两道选的是同一边。写论文的人说，它算不上稳定的规律。</p></div></div><p class="lead">愿意为「一定」多付一点，不是算错了。省心也值钱，只要知道自己付了多少。</p>${src(["Kahneman 和 Tversky 1979，72 个学生那两道，读的是相关的几段。题目换了数。", "Ruggeri 等 2020，19 个国家 4098 人，读了大部分，都是假设的钱。", "Blavatskyy 等 2022，83 个实验 9152 人次，读的是稿子。50 和 31 是从它的表里数出来的。", "Blavatskyy 等 2023，143 种出法。", "弯的线用的是 Tversky 和 Kahneman 1992 的式子和 0.61、0.88 两个数，差别是我算的；那篇原文没读。"])}`
}

export default {
  id: "cert",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "从差一点到一定，问自己愿意多付多少", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 84, 204, 116, "a bold");[[180, 160, "a", "99"], [320, 160, "b", "100"]].forEach(([x, y, c, s]) => { p.wash(block(x, y - 84, 96, 84), c); p.ink(rect(x, y - 84, 96, 84), c + " bold"); p.text(x + 48, y - 32, s, "t " + c) }); p.ink(arrow([282, 118], [314, 118]), "b bold"); p.text(298, 58, "多付几点？", "m b") }, text: "快递「多半明天到」和「保证明天到」，差价十块。先想清楚：万一晚一天，会耽误什么。耽误得多，十块就值；不耽误，就是在买一个安心。", note: "例子是我举的。这不是说买「保证」不好，是说先看看自己付了多少。", ask: "第一道和第三道，为什么按平均来算一定选同一边？", ans: "两张票里有 66 格一模一样，约掉以后，两道题比的都是 0.34 × 值(240) 和 0.33 × 值(250)。" },
}
