// 大家都想搭便车
import { pay, settle, nextPut, botFines, BOTS, PLACES, drift, perRound } from "./crowd.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const NAME = ["你", ...BOTS]
const runs = () => S().runs.filter((r) => r.id === "ride")
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
const sum = (a) => a.reduce((x, y) => x + y, 0)
const pot = (p, x, y, k, full) => p.at(x, y, k, () => { const h = 44 * full; if (full) p.wash(`M${-44 + 8 * (1 - full)} ${22 - h + 22}H${44 - 8 * (1 - full)}L36 44Q0 56 -36 44Z`, "b"); p.ink(curve([-46, -20], [-40, 40], [0, 50], [40, 40], [46, -20]) + oval(0, -20, 47, 10), "bold"); p.ink(line(-30, 48, -36, 62) + line(30, 48, 36, 62), "bold") })
const coin = (p, x, y, r = 10) => { p.wash(disc(x, y, r), "b"); p.ink(oval(x, y, r + 0.6), "b bold") }

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const log = [] // 每轮：四个人放多少、谁罚谁
  let purse = 0, last = null, hurt = null
  const start = () => {
    host.innerHTML = `<h2>四个人凑钱，锅里的钱会变多</h2><div class="wide">${draw(480, 190, (p) => { pot(p, 240, 116, 1.05, 0.6); [70, 140, 340, 410].forEach((x, i) => { if (!i) p.wash(disc(x, 142, 17, 40), "b"); man(p, x, 184, 84, i ? "" : "b bold") }); p.ink(arrow([160, 96], [186, 78], [212, 84]), "b"); p.ink(arrow([320, 96], [294, 78], [268, 84]), "b"); coin(p, 196, 62); coin(p, 286, 58); p.ink(line(30, 188, 450, 188), "soft") }, { cls: "go", label: "四个人围着一口锅放钱" })}</div><p class="lead">每轮每人有 20 块。放进锅里的钱会变成 1.6 倍，再平均分给四个人，不管谁放了多少。没放的归自己。</p><p class="lead">一共十轮。后五轮会多一条规则。</p><div class="row mid"><button type="button" class="main" id="go">开始</button></div>`
    $("#go", host).onclick = () => ask()
  }
  const table = (puts, extra = () => "") => `<ul class="puts">${puts.map((x, i) => `<li class="${i ? "" : "mine2"}"><b>${NAME[i]}</b><i><u style="width:${x * 5}%"></u></i><span>放 ${x}</span>${extra(i)}</li>`).join("")}</ul>`
  const ask = () => {
    const k = log.length
    host.innerHTML = `<h2>第 ${k + 1} 轮，你放几块进锅？</h2>${k === 5 ? '<p class="lead"><b class="b">新规则：</b>看完大家放多少以后，可以花钱罚人。你花 1 块，他少 3 块。别人也能罚你。</p>' : ""}<div class="gauge"><label for="g">放进锅里</label><input id="g" type="range" min="0" max="20" step="1" value="10"><p><span>全留着</span><output>10 块</output><span>全放进去</span></p></div><p class="purse">手里攒了 ${purse.toFixed(1)} 块</p><div class="row mid"><button type="button" class="main" id="ok">放进去</button></div>`
    const s = $("#g", host)
    s.oninput = () => ($("output", host).textContent = `${s.value} 块`)
    $("#ok", host).onclick = () => { const puts = [+s.value, ...nextPut(last, k > 5 ? hurt : null)]; k < 5 ? close(puts, Array.from({ length: 4 }, () => [0, 0, 0, 0])) : fine(puts) }
    s.focus({ preventScroll: true })
  }
  const fine = (puts) => { // 后五轮：先看大家放多少，再决定罚谁
    const mine = [0, 0, 0, 0]
    host.innerHTML = `<h2>要罚谁吗？不罚也行</h2>${table(puts, (i) => (i ? `<em class="fine2"><button type="button" data-i="${i}" data-d="-1" aria-label="少罚${NAME[i]}">−</button><output id="f-${i}">0</output><button type="button" data-i="${i}" data-d="1" aria-label="多罚${NAME[i]}">＋</button></em>` : "<em></em>"))}<p class="purse" id="cost">你花 0 块</p><div class="row mid"><button type="button" class="main" id="ok">就这样</button></div>`
    $$("[data-d]", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i; mine[i] = Math.max(0, Math.min(5, mine[i] + +b.dataset.d)); $("#f-" + i, host).textContent = mine[i]; const c = sum(mine); $("#cost", host).textContent = c ? `你花 ${c} 块，他们少 ${3 * c} 块` : "你花 0 块" }))
    $("#ok", host).onclick = () => { const f = botFines(puts); f[0] = mine; close(puts, f) }
    $("#ok", host).focus({ preventScroll: true })
  }
  const close = (puts, f) => {
    const got = settle(puts, f), k = log.length, onme = [1, 2, 3].filter((i) => f[i][0]), plain = pay(puts[0], sum(puts) - puts[0])
    log.push({ puts, f }); purse += got[0]; last = puts; hurt = [0, 1, 2, 3].map((i) => sum(f.map((r) => r[i])))
    host.innerHTML = `<h2>锅里 ${sum(puts)} 块，每人分到 ${(sum(puts) * 0.4).toFixed(1)}</h2>${table(puts, (i) => `<em>得 ${got[i].toFixed(1)}</em>`)}<p class="lead">${k < 5 ? "" : onme.length ? `${onme.map((i) => NAME[i]).join("和")}罚了你，你少了 ${3 * hurt[0]} 块。` : hurt.some(Boolean) ? `被罚的是${[1, 2, 3].filter((i) => hurt[i]).map((i) => NAME[i]).join("和")}。` : "这一轮没有人罚人。"}${k >= 5 && plain !== got[0] && !onme.length ? `你自己罚人花了 ${sum(f[0])} 块。` : ""}</p><p class="purse">一共攒了 ${purse.toFixed(1)} 块</p><div class="row mid"><button type="button" class="main" id="next">${k < 9 ? "下一轮" : "看结果"}</button></div>`
    $("#next", host).onclick = () => { if (log.length < 10) ask(); else { addRun(S, save, { id: "ride", at: new Date().toISOString(), puts: log.map((r) => r.puts), fines: log.map((r) => sum(r.f[0])), purse: Math.round(purse * 10) / 10 }); ctx.go(2) } }
    $("#next", host).focus({ preventScroll: true })
  }
  start()
}

// ---------- 2 你的结果 ----------
const pairs = (w, list, gap = 44) => { const l = 16, r = w - 20, x = (v) => l + (v / 20) * (r - l), H = 40 + list.length * gap + 36, base = H - 32; return plot(w, H, T(l, 18, "○ 不能罚", "hand soft", "start") + T(r, 18, "● 能罚", "hand b", "end") + list.map(([n, a, b], i) => { const y = 52 + i * gap; return T(l, y - 8, n, "hand", "start") + L(l, y + 6, r, y + 6, "off") + L(x(a), y + 6, x(b), y + 6, (b - a > 1 ? "b" : "soft") + " bold") + D(x(b), y + 6, 6.5, b - a > 1 ? "b" : "soft") + D(x(a), y + 6, 5, "ring soft") }).join("") + L(l, base, r, base) + [0, 5, 10, 15, 20].map((v) => T(x(v), base + 22, v, "soft", v ? "middle" : "start")).join(""), list.map(([n, a, b]) => `${n}不能罚 ${a}，能罚 ${b}`).join("；")) }
function step2(host, ctx) {
  const g = runs().at(-1), me = g ? g.puts.map((p) => p[0]) : null, oth = g ? g.puts.map((p) => mean(p.slice(1))) : null
  const a = g ? mean(me.slice(0, 5)) : 0, b = g ? mean(me.slice(5)) : 0, o = g ? mean(oth.slice(0, 5)) : 0
  const head = !g ? "能罚人以后，有的地方变好，有的没有" : a > o + 3 ? "前五轮，你放得比别人多" : a < o - 3 ? "前五轮，你搭了别人的便车" : "前五轮，你和别人放得差不多"
  host.innerHTML = `<h2>${head}</h2>${g ? `<p class="reveal">甲、乙、丙都是程序：甲跟着大家走，乙肯花钱罚人，丙想搭便车。</p><div class="wide" id="me"></div><p class="lead">你平均放 ${a.toFixed(1)} 块，能罚以后放 ${b.toFixed(1)} 块。${sum(g.fines) ? `你花了 ${sum(g.fines)} 块去罚人，这些钱自己一分也拿不回来。` : "你一次也没有花钱罚人。"}</p>` : ""}<h3>真人玩，每个地方不一样</h3><div class="wide" id="four"></div><p class="lead">${tag("data")} 2008 年，十六个地方的 1120 个大学生玩了同一个游戏。能罚人以后，波士顿和成都放得多了很多，马斯喀特和雅典没有。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再玩十轮" : "先去玩十轮"}</button></div>`
  if (g) chart($("#me", host), ctx, (w) => { const H = 240, l = 34, r = w - 14, bb = 184, x = (i) => l + 10 + (i / 9) * (r - l - 20), y = (v) => 34 + (1 - v / 20) * (bb - 34); return plot(w, H, L(l, 26, l, bb) + L(l, bb, r, bb) + [0, 10, 20].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + L((x(4) + x(5)) / 2, 26, (x(4) + x(5)) / 2, bb, "soft dash") + T(x(2), 18, "不能罚", "hand soft") + T(x(7), 18, "能罚", "hand soft") + P(oth.map((v, i) => [x(i), y(v)]), "a bold") + P(me.map((v, i) => [x(i), y(v)]), "b bold") + oth.map((v, i) => D(x(i), y(v), 4, "a")).join("") + me.map((v, i) => D(x(i), y(v), 5.5, "b") + T(x(i), bb + 20, i + 1, "soft")).join("") + T(l, 232, "橙：你", "hand b", "start") + T(r, 232, "青：另外三个的平均", "hand a", "end"), "十轮里你和另外三个人放的钱") })
  chart($("#four", host), ctx, (w) => pairs(w, PLACES.filter(([n]) => ["波士顿", "成都", "马斯喀特", "雅典"].includes(n)), 48))
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
const SPOT = [[74, 142], [150, 142], [330, 142], [406, 142]]
function film() {
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="四个人往锅里放钱，越放越少，两种解释">
  ${part("pot", (p) => { p.ink(curve([184, 96], [192, 176], [240, 190], [288, 176], [296, 96]) + oval(240, 96, 57, 12), "bold") })}<rect class="bar b" id="lvl" x="196" y="110" width="88" height="70" rx="12"/>
  ${SPOT.map(([, ], i) => part("p" + i, (p) => { if (!i) p.wash(disc(0, -46, 17, 42), "b"); man(p, 0, 0, 90, i ? "" : "b bold") })).join("")}
  ${[1, 2, 3].map((i) => part("r" + i, (p) => { p.wash(block(-22, -66, 44, 42), "s"); p.ink(rect(-23, -67, 46, 44) + line(0, -67, 0, -80) + oval(0, -84, 4) + oval(-9, -48, 3.4) + oval(9, -48, 3.4) + line(-10, -34, 10, -34) + line(-14, -22, -14, 0) + line(14, -22, 14, 0), "bold") })).join("")}
  ${part("eyeA", (p) => p.ink(arrow([98, 82], [238, 40], [318, 74]) + arrow([318, 60], [200, 24], [92, 68]), "a bold"))}
  ${part("bulb", (p) => { p.wash(disc(0, 0, 17), "b"); p.ink(oval(0, 0, 18) + line(-6, 20, 6, 20) + line(-5, 26, 5, 26), "b bold"); p.ink([-1, 0, 1].map((k) => line(k * 22, -20 - (k ? 0 : 6), k * 28, -28 - (k ? 0 : 8))).join(""), "b") })}
  ${[0, 1, 2, 3].map((i) => part("c" + i, (p) => coin(p, 0, 0, 9))).join("")}
  <text class="m a" id="nA" x="240" y="272">你少给，我也少给</text><text class="m b" id="nB" x="240" y="272">慢慢学会：留着更划算</text><text class="m" id="nC" x="240" y="272">另外三个换成电脑</text></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const bot = mix(t, 17.8, 19)
  put(q, "pot", 0, 0)
  const lv = 0.86 - 0.62 * mix(t, 1.6, 4.2) + 0.5 * (mix(t, 4.6, 5) - mix(t, 6.4, 10)) + 0.5 * (mix(t, 11.2, 11.6) - mix(t, 13, 16.8)) + 0.16 * mix(t, 21, 22.4) - 0.1 * mix(t, 26.6, 29.6)
  const g = q("#lvl"); g.setAttribute("height", (74 * lv).toFixed(1)); g.setAttribute("y", (182 - 74 * lv).toFixed(1))
  SPOT.forEach(([x, y], i) => { put(q, "p" + i, x, y + 94, i ? 1 - bot : 1); if (i) put(q, "r" + i, x, y + 94, bot) })
  put(q, "eyeA", 0, 0, fade(t, 5, 5.6, 10.6)); put(q, "bulb", 74, 100, fade(t, 12.2, 12.8, 17.4))
  ;[0, 1, 2, 3].forEach((i) => { const s = (t * 0.7 + i * 0.25) % 1, x0 = SPOT[i][0], on = (t < 17.8 || (i === 0 && t > 20.6) || (i > 0 && t > 19.4)) && s < 0.7, less = t < 17.8 ? Math.max(0.15, lv) : 1; put(q, "c" + i, x0 + (240 - x0) * s * 1.2, 150 - 90 * Math.sin(Math.min(1, s / 0.7) * 2.2), on ? less * Math.min(1, s * 8) : 0) })
  put(q, "nA", 0, 0, fade(t, 4.8, 5.4, 10.6)); put(q, "nB", 0, 0, fade(t, 11.2, 11.8, 17.2)); put(q, "nC", 0, 0, fade(t, 17.8, 18.4))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>为什么越放越少？</h2><div id="film"></div>${fold("只给看一样东西，会怎样", `<p>2018 和 2019 年，瑞士有 616 个学生玩了九轮。一组只看得见别人放多少，另一组只看得见自己赚多少。</p><p>只看别人的，从 47% 掉到 29%；只看自己赚多少的，从 49% 掉到 18%，掉得更快。作者说，这更像在学「留着划算」，不像在跟别人讲公平。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "头一轮，大家放一半上下。一轮一轮玩下去，锅里越来越少。" }, { t: 4.6, cap: "第一种解释：我愿意放，只要你也放。看见有人少给，我也少给。" }, { t: 11, cap: "第二种解释：一开始没弄懂规则，玩着玩着才明白，留着更划算。" }, { t: 17.6, cap: "怎么分？把另外三个人换成电脑，随便放。对电脑不用讲公平。" }, { t: 20.8, cap: "82% 的人照样往里放，平均放了四成。可见有一部分是没弄懂。" }, { t: 26.4, cap: "可是「跟着别人走」的人也真的有。两种各占多少，还在争。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let mine = 10, others = 10, m = 1.6, hit = 0, keep = 94, rider = 0
  const earn = (w) => { const v = pay(mine, others * 3), one = pay(others, others * 2 + mine), H = 190, l = 16, r = w - 16, x = (a) => l + (a / 50) * (r - l), bar = (y, n, a, c) => T(l, y - 8, n, "hand", "start") + `<rect class="bar ${c}" x="${l}" y="${y}" width="${x(a) - l}" height="28"/>` + T(x(a) + 8, y + 21, a.toFixed(1), "hand " + c, "start"); return plot(w, H, bar(34, "你拿到", v, "b") + bar(104, "别人每人拿到", one, "a") + T(r, 176, "什么都不放，也有 20", "soft", "end"), `你拿到 ${v.toFixed(1)}，别人 ${one.toFixed(1)}`) }
  const three = (w) => rows(w, [{ name: "大家都放", v: 32, c: "a", say: "每人 32" }, { name: "只有你不放", v: 44, c: "b", say: "你 44" }, { name: "只有你不放时的别人", v: 24, c: "a", say: "每人 24" }, { name: "谁都不放", v: 20, c: "soft", say: "每人 20" }], { min: 0, max: 60, ticks: [0, 20, 40], show: (v) => v, gap: 50, label: "都放 32，你独自不放 44，别人 24，都不放 20" })
  const zone = (w) => { const H = 200, l = 16, r = w - 16, x = (v) => l + (v / 6) * (r - l), z = m < 1 ? 0 : m > 4 ? 2 : 1, say = ["放进去是白扔", "对大家好，对自己亏", "放进去对自己也赚"][z]; return plot(w, H, `<rect class="bar off" x="${x(0)}" y="60" width="${x(1) - x(0) - 2}" height="42"/><rect class="bar b" x="${x(1)}" y="60" width="${x(4) - x(1) - 2}" height="42"/><rect class="bar a" x="${x(4)}" y="60" width="${x(6) - x(4)}" height="42"/>` + [0, 1, 2, 3, 4, 5, 6].map((v) => T(x(v), 126, v, "soft", v === 6 ? "end" : v ? "middle" : "start")).join("") + L(x(m), 44, x(m), 112, "fat") + T(Math.max(40, Math.min(w - 40, x(m))), 34, `${m.toFixed(1)} 倍`, "hand") + T(w / 2, 172, say, "hand xl " + ["soft", "b", "a"][z]), say) }
  const fineFig = (w) => { const a = 44 - 3 * hit; return rows(w, [{ name: "一块都不放，被罚以后", v: a, c: "b", say: a }, { name: "和大家一起放", v: 32, c: "a", say: "32" }], { min: 0, max: 50, ticks: [0, 10, 20, 30, 40], show: (v) => v, label: `不放并被罚 ${hit} 点后剩 ${a}，放了是 32` }) }
  const fall = (w) => { const H = 230, l = 42, r = w - 16, b = 180, x = (i) => l + 8 + (i / 8) * (r - l - 16), y = (v) => 14 + (1 - v / 60) * (b - 14), ys = drift(47, keep / 100, rider / 100, 9); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [0, 20, 40, 60].map((v) => T(l - 6, y(v) + 5, v + "%", "soft", "end")).join("") + [1, 3, 5, 7, 9].map((n) => T(x(n - 1), b + 22, n, "soft")).join("") + T(r, b + 44, "第几轮", "soft", "end") + D(x(0), y(47), 7, "ring") + D(x(8), y(29), 7, "ring") + P(ys.map((v, i) => [x(i), y(v)]), "b bold") + T(x(8), y(29) + 28, "真人第九轮 29%", "a", "end"), `第九轮 ${ys[8].toFixed(0)}%`) }
  const figure = (w, i) => [earn, three, zone, fineFig, fall, fall][i](w)
  const steps = [
    { f: `拿到 = 20 − 自己放的 + ${frac("1.6 × 大家放的", "4")}`, s: "自己每多放 1 块，锅里多 1.6，分回来 0.4。所以每多放一块，自己净亏 0.6。", side: slide("x", "你放", 0, 20, 1, 10) + slide("o", "别人每人放", 0, 20, 1, 10) },
    { f: "你不放 44，大家都放 32，谁都不放 20", s: `${tag("math")} 不管别人怎样，自己不放都更划算。可是人人都这么想，就一起掉到 20，比一起放的 32 差。对自己最好的和对大家最好的，差在这里。` },
    { f: "1 < 倍数 < 人数", s: "倍数不到 1，放进去是白扔。倍数超过 4，自己放的钱全回得来，不用劝也会放。两难只在中间那一段。", side: slide("m", "锅里的钱变成几倍", 0.4, 6, 0.2, 1.6, "1.6") },
    { f: "44 − 3 × 罚点 < 32，要罚过 4 点", s: "罚到 4 点，搭便车就不再划算。可是罚人的人自己要掏钱，好处大家分。所以「谁来罚」又是一次搭便车。", side: slide("h", "一共罚几点", 0, 8, 1, 0) },
    { f: `每轮打几折：(29 ÷ 47)<sup>1/8</sup> = 0.94`, s: "拖这两个数，让线穿过真人的点。「人人每轮只跟到 94%」可以，「94% 的人全跟，6% 的人一分不给」也可以。两种讲法画出同一条线，光看曲线分不出是哪种。", side: slide("k", "每轮跟到几成", 70, 100, 1, 94, "94%") + slide("f", "一分不给的人", 0, 30, 1, 0, "0%") },
    { f: "现在还在争什么", s: `${tag("open")} 一边说大多数人是「你给我就给」；另一边说，那多半是没弄懂，对着电脑也一样放。2023 年还有人把「你给我就给」拆开，三分之二来自看到数字就跟着填，真正为了还人情的几乎没有。` },
  ]
  host.innerHTML = `<h2>对自己最好的，对大家最糟</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure }), on = (id, f, show) => drag(host, id, (v) => { f(v); redraw() }, show)
  on("x", (v) => (mine = v)); on("o", (v) => (others = v)); on("m", (v) => (m = v), (v) => v.toFixed(1)); on("h", (v) => (hit = v)); on("k", (v) => (keep = v), (v) => v + "%"); on("f", (v) => (rider = v), (v) => v + "%")
  exercise($("#ex", host), { q: "四个人各放 10 块。你拿到多少？", unit: "块", ok: (v) => v === 26, right: "留着 10，锅里 40 × 1.6 = 64，分到 16，加起来 26。", wrong: "先算留在手里的，再加上锅里分到的四分之一。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>越放越少站得住，罚人管不管用看地方</h2><div class="window tall2 wide" tabindex="0" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 十六个地方里，十一个能罚以后放得更多，五个看不出变化。差别在一件怪事：有些地方，放得多的人也会被罚。</p><p>罚人还很贵。2008 年另一项 207 人的实验里，玩十轮，罚来罚去反而比不罚赚得少；玩到五十轮才赚回来。</p></div></div><p class="lead">玩的都是大学生，赢的钱也不多，真的公共事务里有多强，这里量不出来。</p>${src(["Herrmann、Thöni 和 Gächter 2008，1120 人，读了全文。图里是每个地方平均放几块，满分 20。", "Burton-Chellew 等 2022，616 人，读了全文的大部分。", "Burton-Chellew 和 West 2021，综合 237 场游戏、17940 人，读了全文的大部分。两篇都偏向「没弄懂」这一边。", "Thöni 和 Volk 2018，17 项研究，只读了摘要：「你给我就给」是最常见的一种，搭便车也很多。", "Katuščák 和 Miklánek 2023，191 人，读了全文的大部分。", "Gächter、Renner 和 Sefton 2008，看的是报道。"])}`
  chart($("#ev", host), ctx, (w) => pairs(Math.max(220, w - 36), PLACES, 40))
}

export default {
  id: "ride",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "凑钱的事，先让每个人看得见", art: (p) => { pot(p, 240, 128, 1.1, 0.7); [84, 150, 330, 396].forEach((x, i) => { p.wash(disc(x, 158, 17, 42), i % 2 ? "a" : "b"); man(p, x, 206, 90, i % 2 ? "a bold" : "b bold") }); p.ink(rect(172, 8, 136, 66), "bold"); [0, 1, 2, 3].forEach((i) => { p.ink(line(186, 22 + i * 13, 206, 22 + i * 13), i % 2 ? "a bold" : "b bold"); p.ink(poly([284, 22 + i * 13], [289, 27 + i * 13], [297, 16 + i * 13]), i % 2 ? "a" : "b") }); p.ink(line(36, 212, 444, 212), "soft") }, text: "合租的水电、小组的经费，一开始就写清每人出多少，贴在大家都看得见的地方。多数人愿意出，怕的是只有自己在出。", note: "「多数人是你给我就给」有很多实验支持，不过原因还在争。贴出来管不管用，这里没有单独查。", ask: "明知道大家都放钱更好，为什么锅里还是越来越少？两种解释是什么？", ans: "自己每多放 1 块净亏 0.6。一种说法是看见别人少给，自己也少给；另一种是慢慢弄懂了留着更划算。换成电脑当对手，很多人照样放，所以至少有一部分是没弄懂。" },
}
