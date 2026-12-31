// 没做却认了
import { WAYS, apart, lean, sign, bayes } from "./lie.js"
import { gap } from "./saw.js"
import { pdf } from "./kernel.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "admit" && r.v?.length === 4), r0 = (v) => Math.round(v)
const paper = (p, x, y, c = "b") => { p.wash(block(x, y, 78, 96), "s"); p.ink(rect(x, y, 78, 96), "bold"); p.text(x + 39, y + 26, "我认", "m"); p.ink(line(x + 12, y + 42, x + 66, y + 42) + line(x + 12, y + 56, x + 58, y + 56), "soft"); p.ink(curve([x + 14, y + 82], [x + 28, y + 68], [x + 40, y + 84], [x + 52, y + 74], [x + 66, y + 80]), c + " bold") }

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { at: 0, v: [50, 50, 50, 50] }
  const ask = () => {
    host.innerHTML = `<h2 tabindex="-1">一百个没帮忙的人，几个会签字？</h2><p class="lead">只猜没帮忙的人。他们签的，是一件自己没做过的事。</p><div class="bets9">${WAYS.map(([n], i) => `<label class="slide">${n} <output id="o-w${i}">${now.v[i]} 个</output><input id="s-w${i}" type="range" min="0" max="100" step="1" value="${now.v[i]}"></label>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok">就这样</button></div>`
    WAYS.forEach((_, i) => drag(host, "w" + i, (v) => (now.v[i] = v), (v) => v + " 个"))
    $("#ok", host).onclick = () => { addRun(S, save, { id: "admit", at: new Date().toISOString(), v: now.v }); now = null; ctx.go(2) }
    $("h2", host).focus({ preventScroll: true })
  }
  if (now.at) return ask()
  host.innerHTML = `<h2>有人帮了忙，有人没有，都被问话</h2><div class="wide">${draw(480, 150, (p) => { p.ink(line(20, 142, 460, 142), "soft"); man(p, 80, 140, 100, "a bold"); man(p, 150, 140, 100, "a bold"); p.ink(rect(94, 92, 42, 26), "bold"); p.ink(arrow([192, 92], [244, 92]), "bold"); man(p, 290, 140, 100, "b bold"); paper(p, 360, 36) }, { cls: "go", label: "两个人一起做题，后来其中一个被叫去，面前放着一张要签字的纸" })}</div><p class="lead">这是一个真做过的实验。两个学生各做各的题，有的人帮了同伴的忙，那就算作弊；有的人没帮。后来老师说「答案一样，你们作弊了」，请他在一张纸上签字承认。问话的人用四种问法。</p><p class="lead">你不用认什么，只要猜。</p><div class="row mid"><button type="button" class="main" id="go">我来猜</button></div>`
  $("#go", host).onclick = () => { now.at = 1; ask() }
}

// ---------- 2 你的结果 ----------
const vs = (v) => (w) => { const l = 14, W = w - 62; return plot(w, 296, WAYS.map(([n, , f], i) => { const y = 34 + i * 68; return T(l, y - 10, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${y}" width="${Math.max(2, (W * v[i]) / 100).toFixed(1)}" height="15"/>` + T(l + (W * v[i]) / 100 + 8, y + 13, v[i], "hand soft", "start") + `<rect class="bar b" x="${l}" y="${y + 18}" width="${(W * f).toFixed(1)}" height="15"/>` + T(l + W * f + 8, y + 32, r0(f * 100), "hand b", "start") }).join(""), WAYS.map(([n, , f], i) => `${n}：你猜 ${v[i]}，真的 ${r0(f * 100)}`).join("；")) }
const both = (w) => { const l = 16, r = w - 46, x = (v) => l + v * (r - l); return plot(w, 384, T(r + 30, 22, "绿：帮了忙的", "hand a", "end") + T(l, 22, "橙：没帮忙的", "hand b", "start") + WAYS.map(([n, h, f], i) => { const y = 78 + i * 74; return T(l, y - 14, n, "hand", "start") + L(l, y + 8, r, y + 8, "off") + L(x(f), y + 8, x(h), y + 8, "bold soft") + D(x(f), y + 8, 7, "b") + D(x(h), y + 8, 7, "a") + T(x(h) + 13, y + 14, pct(h, 0), "hand a", "start") + T(x(f), y + 30, pct(f, 0), "hand b") }).join("") + L(l, 352, r, 352) + [0, 0.25, 0.5, 0.75, 1].map((v) => T(x(v), 374, pct(v, 0), "soft", v ? "middle" : "start")).join(""), WAYS.map(([n, h, f]) => `${n} ${pct(h, 0)} 和 ${pct(f, 0)}`).join("；")) }
function step2(host, ctx) {
  const g = runs().at(-1), d = g && g.v[3] - 43, low = g && g.v[0] - 6
  host.innerHTML = `<h2>${g ? `两样一起来时，你猜 ${g.v[3]} 个，真的是 43 个` : "没做的人，也有 43% 签了字"}</h2>${g ? `<div class="wide" id="me"></div><p class="lead">灰的是你猜的，橙的是真的。${low > 20 ? "平平地问，签的人比你想的少得多。" : ""}${d < -15 ? "加上两样以后，签的人比你想的多。很多人都这样猜：我没做，我才不会认。" : ""}</p>` : ""}<h3>帮了忙的和没帮忙的，放在一起</h3><div class="wide" id="r"></div><p class="lead">${tag("data")} 296 个学生。加了招，帮了忙的认得更多，没帮忙的也认得更多。两样一起来，两边都最多。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一次" : "先去猜一次"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  if (g) chart($("#me", host), ctx, vs(g.v))
  chart($("#r", host), ctx, both)
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((x) => x.id !== "admit"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种人签字是想快点回家，心里知道自己没做。另一种人被说得连自己都不信自己了">
  ${part("who", (p) => { p.wash(disc(130, 196, 30, 62), "b"); man(p, 130, 264, 120, "b bold"); p.ink(line(40, 266, 440, 266), "soft") })}${part("pap", (p) => paper(p, 214, 160))}
  ${part("c1", (p) => { p.ink(oval(128, 72, 100, 46), "a bold"); p.ink(oval(124, 126, 6), "a"); p.text(128, 66, "我没做", "m a"); p.text(128, 92, "先回家再说", "m a") })}
  ${part("c2", (p) => { p.ink(oval(128, 72, 100, 46), "b bold"); p.ink(oval(124, 126, 6), "b"); p.text(128, 66, "难道是我？", "m b"); p.text(128, 92, "我记错了？", "m b") })}
  ${part("fr", (p) => { man(p, 392, 264, 104, "bold"); p.ink(rect(290, 60, 172, 48) + poly([372, 108], [384, 130], [394, 108]), "bold"); p.text(376, 92, "刚才怎么了？", "m") })}<text class="m" id="k" x="240" y="292"></text></svg>`
function pose(t, q) {
  const A = Math.max(fade(t, 2.2, 2.8, 8.8), fade(t, 20, 20.6, 23.4)), B = Math.max(fade(t, 10.2, 10.8, 17.2), fade(t, 24, 24.6))
  put(q, "who", 0, 0); put(q, "pap", 0, 0); put(q, "c1", 0, 0, A); put(q, "c2", 0, 0, B); put(q, "fr", 0, 0, fade(t, 18.4, 19))
  q("#k").textContent = t > 24.6 ? "第二种人会说：是我弄的" : t > 20.6 && t < 23.6 ? "第一种人会说：我没做，就是想走" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>他是想快点走，还是真信了？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>签完字以后，在门外安排一个不相干的人，随口问一句：刚才怎么了？</p><p>${tag("data")} 1996 年的实验：电脑忽然坏了，学生被说是碰了不该碰的键，其实谁也没碰。69% 的人签了字，出门以后 28% 的人真的说「是我碰的」，还有 9% 编出了自己是怎么碰的。</p><p>要是又忙又乱，旁边还有人说「我看见了」，签字的到了十成，真信的有 65%。</p><p>所以两种都有，头一种更多。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "他没做，可是面前放着一张要签字的纸。" }, { t: 2, cap: "第一种解释：心里清楚自己没做，只想快点结束，签了再说。" }, { t: 9.8, cap: "第二种解释：被说了太多遍，连自己都不信自己了。" }, { t: 18, cap: "怎么分？出了门，让一个不相干的人随口问一句。" }, { t: 24, cap: "真信了的人，出了门还是会说是自己。" }] })
}

// ---------- 4 再深一层 ----------
const D0 = 1.45 // 平平地问那一格量出来的
function step4(host, ctx) {
  let way = 0, base = 0.5, c = 1.55, n = 37
  const chip = (id, on) => `<div class="pick" role="group" aria-label="哪种问法">${WAYS.map(([x], i) => `<button type="button" data-${id}="${i}" aria-pressed="${i === on}">${x}</button>`).join("")}</div>`
  const worth = (w) => { const [name, h, f] = WAYS[way], v = bayes(base, h, f), l = 14, W = w - 28; return plot(w, 236, T(w / 2, 26, name, "hand") + `<rect class="bar b" x="${l}" y="44" width="${W}" height="44"/><rect class="bar a" x="${l}" y="44" width="${(W * v).toFixed(1)}" height="44"/>` + T(l, 112, "绿：真做了", "hand a", "start") + T(l + W, 112, "橙：没做", "hand b", "end") + T(w / 2, 164, `他认了，${pct(v, 0)} 真做了`, "hand xl") + T(w / 2, 204, `一句「我认」乘 ${(h / f).toFixed(1)} 倍`, "hand soft"), `${name}，底子 ${r0(base * 100)}%：认了的 ${pct(v, 0)} 真做了，值 ${(h / f).toFixed(1)} 倍`) }
  const slip = (w) => { const l = 10, r = w - 10, b = 150, x = (v) => l + ((v + 3) / 7.6) * (r - l), y = (v) => b - v * 290, g = (m, k) => P(Array.from({ length: 61 }, (_, i) => [x(m - 3 + i * 0.1), y(pdf(-3 + i * 0.1))]), k + " bold"), q = sign(c, D0); return plot(w, 300, L(l, b, r, b) + g(0, "b") + g(D0, "a") + WAYS.map(([, h, f], i) => D(x(lean(h, f)), b, 5, "soft")).join("") + L(x(c), 12, x(c), b + 8, "bold") + T(x(-1.5), 34, "没做的", "hand b") + T(x(D0 + 1.7), 34, "做了的", "hand a") + T(x(c), b + 28, "过线就签字", "hand") + T(w / 2, 222, `做了的签 ${pct(q.hit, 0)}`, "hand xl a") + T(w / 2, 256, `没做的签 ${pct(q.wrong, 0)}`, "hand xl b") + T(w / 2, 286, "灰点：四种问法的线，从右往左", "hand soft"), `线在 ${c.toFixed(2)}：做了的签 ${pct(q.hit, 0)}，没做的签 ${pct(q.wrong, 0)}`) }
  const four = (w) => rows(w, WAYS.map(([name, h, f], i) => ({ name, v: apart(h, f), c: i === 3 ? "b" : "a", say: apart(h, f).toFixed(1) + " 格" })), { min: 0, max: 3, ticks: [0, 1, 2, 3], show: (v) => v, axis: "两座山隔几格", label: WAYS.map(([x, h, f]) => `${x} ${apart(h, f).toFixed(2)}`).join("，") })
  const span = (w) => { const g = gap(0.43 * n, n, 0.06 * n, n), l = 16, r = w - 16, x = (v) => l + ((v + 0.1) / 0.8) * (r - l); return plot(w, 198, L(l, 90, r, 90) + [0, 0.2, 0.4, 0.6].map((v) => L(x(v), 90, x(v), 96) + T(x(v), 116, r0(v * 100), "soft")).join("") + L(x(0), 24, x(0), 90, "dash soft") + T(x(0), 18, "没差别", "hand soft", "start") + L(x(g.lo), 60, x(g.hi), 60, "b fat") + D(x(g.d), 60, 8, "b") + T(w / 2, 158, `差 37，区间 ${r0(g.lo * 100)} 到 ${r0(g.hi * 100)}`, "hand xl b") + T(r, 190, "个百分点", "soft", "end"), `每组 ${n} 人：差 37，区间 ${r0(g.lo * 100)} 到 ${r0(g.hi * 100)}`) }
  const nest = (w) => { const W = (w - 44) / 2, bar = (x, name, sub, p, big) => T(x + W / 2, 26, name, "hand") + `<rect class="bar off" x="${x}" y="42" width="${W}" height="130"/>` + (p ? `<rect class="bar b" x="${x}" y="${42 + 130 * (1 - p)}" width="${W}" height="${130 * p}"/>` : "") + T(x + W / 2, 118, big, "hand xl " + (p ? "" : "soft")) + T(x + W / 2, 198, sub, "hand soft"); return plot(w, 212, bar(14, "翻过来的 375 件", "里头有人认过", 0.29, "29%") + bar(30 + W, "所有认了的人", "里头其实没做", 0, "？"), "翻过来的案子里 29% 有人认过；所有认罪里有几成是假的，不知道") }
  const lab = (w) => rows(w, [{ name: "什么招都不用，只说「是你」", v: 0.36, c: "b", say: "36%" }, { name: "合起来 43%，可是差得很远", v: 0.43, lo: 0.04, hi: 0.93, c: "a", say: "" }], { min: 0, max: 1, axis: "没做的人签了字的占几成", label: "不用招也有 36%，合起来 43%，下一个实验可能落在 4% 到 93%" })
  const figs = [worth, slip, four, span, nest, lab]
  const steps = [
    { f: `真 : 假 = ${frac("做了的签几成", "没做的签几成")} × 底子`, s: `${tag("math")} 平平地问，46% 比 6%，一句「我认」值 7.7 倍。两样一起来，87% 比 43%，只值 2 倍。认的人多了，每一句却不值钱了。`, side: chip("w", 0) + slide("base", "本来真做了的机会", 0.05, 0.95, 0.05, 0.5, "50%") },
    { f: "问法挪的是那条线", s: `${tag("math")} 每个人心里都有一股「签了算了」的劲，做了的人平均高 1.5 格左右。劲过了线就签字。问话的人加码，等于把线往左拉：做了的多签，没做的也多签。和「一排人里挑一个」是同一张图。`, side: slide("c", "签字的线", -1, 3, 0.05, 1.55, "1.55") },
    { f: "分得清多少，几乎没变", s: `${tag("math")} 把四种问法都换算成「两座山隔几格」：1.5、1.8、1.7、1.3。来回差得不多，每组又只有三四十人，分不出谁更好。问得更凶，没有让人看得更清。` },
    { f: "可是没做的人多签，是真的", s: `${tag("math")} 43% 和 6%，差 37 个百分点。296 人分八组，平均一组 37 人，区间从 19 到 55，离零很远。`, side: slide("n", "每组几个人", 10, 200, 1, 37, "37") },
    { f: "29% 说的是另一回事", s: `${tag("data")} 美国 375 件靠 DNA 翻过来的案子，29% 有人认过自己没做的事。这不等于「认了的人里 29% 是冤枉的」。能翻过来的是挑出来的一小撮，右边那格要多少，没人数过。分母不同，不能搬。` },
    { f: "现在还不清楚的", s: `${tag("open")} 2026 年有人把 41 项实验重算了一遍：什么招都不用，也有 36% 的人签；用哪种招，只解释了 4% 的差别。他们说，这些实验量到的多半是「小事一桩，懒得争」。真的审讯要坐牢，人会不会一样，还在吵。` },
  ]
  host.innerHTML = `<h2>认的人变多，不等于问得好</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  $$("[data-w]", host).forEach((b) => (b.onclick = () => { way = +b.dataset.w; $$("[data-w]", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); redraw() }))
  drag(host, "base", (v) => { base = v; redraw() }, (v) => pct(v, 0)); drag(host, "c", (v) => { c = v; redraw() }, (v) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(2)); drag(host, "n", (v) => { n = v; redraw() })
  exercise($("#ex", host), { q: "五个人里只有一个真做了。这种问法，做了的 81% 会认，没做的 18% 也会认。他认了，真做了的机会有百分之几？", unit: "%", ok: (v) => Math.abs(v - 52.9) < 1.3, right: "0.2 × 81% = 0.162，0.8 × 18% = 0.144，0.162 ÷ 0.306 = 53%。", wrong: "先算两边各有几个人认，再看真做了的占几成。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>没做的人也会认，这一条站得住</h2><div class="verdict">${stamp("ok")}<div><p><b>「没做过的事，人也会签字承认」</b></p><p>${tag("data")} 很多实验都看到了，翻过来的真案子里也有。</p></div></div><div class="verdict">${stamp("ok")}<div><p><b>「施压和给好处，会多出假的认罪」</b></p><p>${tag("data")} 2024 年的汇总，29 项研究：比起直接问，咄咄逼人的问法让假认罪的赔率变成 3 倍，区间 1.8 到 5.0。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「实验室里的几成，就是真审讯里的几成」</b></p><p>${tag("open")} 不能这么搬。小事和大事，差得很远。</p></div></div>${src(["Russano、Meissner、Narchet 和 Kassin 2005，296 个学生。原文没有写每组几个人，37 是我平均出来的。", "「隔几格」和「线在哪儿」是我用两座山的办法换算的，原文没有。", "Kassin 和 Kiechel 1996，电脑坏了的那个实验。数字来自作者后来写的一章和当时的新闻。", "Catlin 等 2024，29 项研究的汇总。读了大部分。", "Mourtgos 和 Adams 2026，41 项实验重算。读的是放在网上的稿子。", "375 件：Innocence Project 的统计，美国，1989 到 2020 年。", "多半是美国学生。各地问话的规矩不同。"])}`
}

export default {
  id: "admit",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "认得特别快的时候，先慢下来", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 92, 204, 112, "a bold"); man(p, 386, 204, 76, "b bold"); p.ink(rect(296, 62, 160, 44), "b bold"); p.ink(poly([370, 106], [382, 122], [394, 106]), "b bold"); p.text(376, 92, "是我是我！", "m b"); p.ink(rect(70, 24, 204, 46), "a bold"); p.ink(poly([88, 70], [92, 84], [110, 70]), "a bold"); p.text(172, 55, "先坐下，慢慢讲", "m a") }, text: "孩子一被问就说「是我」，可能只是想让你别生气。先别夸他诚实，也别急着罚。换个问法：那时候你在哪儿，后来发生了什么？", note: "翻过来的案子里，认过自己没做的事的人，31% 被抓时不到或刚满十八岁。这不是法律上的建议。", ask: "一种问法让做了的人从 46% 认到 87%。为什么还可能是更差的问法？", ans: "没做的人也从 6% 认到 43%。一句「我认」原来值 7.7 倍，现在只值 2 倍。线往左挪了，两种人一起过线。" },
}
