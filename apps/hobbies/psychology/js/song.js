// 一首歌怎么红的
import { market, gini, wild, place, urn, drift, nextShare } from "./flow.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct, calm } from "./ui.js"
import { S, save } from "./store.js"

const NAMES = ["雨伞", "末班车", "半块西瓜", "旧毛衣", "天台", "慢半拍", "纸飞机", "蓝色水杯"]
// 八段自己编的小调子：[音高，拍长]，音高是五声音阶上的第几个
const TUNES = [[0, 2, 4, 2, 3, 0], [4, 4, 3, 1, 0, 1], [0, 3, 1, 4, 2, 5], [5, 3, 2, 3, 0, 0], [1, 2, 5, 4, 2, 1], [0, 0, 3, 3, 4, 2], [2, 4, 6, 5, 3, 4], [3, 1, 0, 2, 1, 0]]
const BEAT = [[1, 1, 2, 1, 1, 2], [1, 1, 1, 1, 2, 2], [1, 1, 1, 1, 1, 3], [2, 1, 1, 2, 1, 1], [1, 1, 2, 2, 1, 1], [1, 1, 1, 1, 2, 2], [1, 1, 1, 1, 1, 3], [2, 2, 1, 1, 1, 1]]
const COVER = [
  (p) => { p.wash("M20 44Q24 18 44 18Q64 18 68 44Z", "a"); p.ink(curve([20, 44], [26, 22], [44, 17], [62, 22], [68, 44]) + line(20, 44, 68, 44) + line(44, 44, 44, 68) + curve([44, 68], [38, 74], [34, 67]), "a bold") }, (p) => { p.wash(block(18, 22, 52, 34), "b"); p.ink(rect(17, 21, 54, 36) + rect(24, 28, 16, 12) + rect(48, 28, 16, 12), "b bold"); p.ink(oval(30, 62, 5) + oval(58, 62, 5), "bold") },
  (p) => { p.wash("M16 34H72Q68 66 44 66Q20 66 16 34Z", "b"); p.ink(curve([16, 34], [22, 58], [44, 66], [66, 58], [72, 34]) + line(16, 34, 72, 34), "a bold"); p.ink([32, 44, 56].map((x) => line(x, 44, x, 49)).join(""), "bold") }, (p) => { p.wash(block(28, 24, 32, 42), "a"); p.ink(poly([28, 24], [12, 38], [20, 46], [28, 40], [28, 66], [60, 66], [60, 40], [68, 46], [76, 38], [60, 24], [28, 24]), "a bold"); p.ink(line(28, 58, 60, 58) + curve([36, 24], [44, 31], [52, 24]), "a") },
  (p) => { p.ink(line(14, 58, 74, 58) + line(20, 58, 20, 70) + line(68, 58, 68, 70), "bold"); man(p, 38, 58, 30, "b bold"); p.wash(disc(60, 26, 8), "b"); p.ink(oval(60, 26, 8.6), "b") }, (p) => { p.ink(oval(44, 44, 25), "bold"); p.ink(line(44, 44, 44, 27) + line(44, 44, 32, 52), "b bold") },
  (p) => { p.wash("M14 44L74 20L46 66L40 50Z", "a"); p.ink(poly([14, 44], [74, 20], [46, 66], [40, 50], [14, 44]) + line(40, 50, 74, 20), "a bold") }, (p) => { p.wash(block(28, 24, 28, 42), "a"); p.ink(rect(27, 23, 30, 44) + curve([57, 32], [70, 34], [70, 50], [57, 52]) + line(27, 36, 57, 36), "a bold") },
]
const runs = () => S().runs.filter((r) => r.id === "song")
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
const mixUp = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let box = null, live = [], timer = 0
  const hush = () => { live.splice(0).forEach((o) => { try { o.stop() } catch {} }); clearTimeout(timer); $$(".tune .on", host).forEach((b) => b.classList.remove("on")) }
  ctx.end(() => { hush(); box?.close?.().catch(() => {}) })
  const play = (i, btn) => {
    hush()
    const A = window.AudioContext ?? window.webkitAudioContext
    if (!A) return
    try {
      box ??= new A(); box.resume?.()
      let t = box.currentTime + 0.04
      const scale = [0, 2, 4, 7, 9, 12, 14], step = 0.2 + (i % 3) * 0.03
      TUNES[i].forEach((n, k) => { const o = box.createOscillator(), g = box.createGain(), d = BEAT[i][k] * step; o.type = i % 2 ? "triangle" : "sine"; o.frequency.value = 262 * 2 ** ((scale[n] + (i % 4) * 2) / 12); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(box.destination); o.start(t); o.stop(t + d + 0.02); live.push(o); t += d })
      btn.classList.add("on"); timer = setTimeout(hush, (t - box.currentTime) * 1000)
    } catch { hush() }
  }
  const got = [], cnt = mixUp(market({ songs: 8, worlds: 1, picks: 260, herd: 0.12, seed: 1 + Math.floor(Math.random() * 1e6) }).all[0].map((v) => Math.round(v * 260)))
  const world = () => {
    const k = got.length, order = mixUp([0, 1, 2, 3, 4, 5, 6, 7])
    let mine = []
    host.innerHTML = `<h2>${k ? "换一个世界，重新挑三首" : "八首没听过的小调子，挑三首收下"}</h2><p class="lead">${k ? "还是这八首，次序打乱了。这个世界里，看得见别人收了多少次。" : "点封面听两秒。不方便出声，就凭封面和名字挑。调子是这个网页自己编的。"}</p><div class="discs">${order.map((i) => `<div class="tune"><button type="button" class="play" data-i="${i}" aria-label="听「${NAMES[i]}」">${draw(88, 88, COVER[i])}</button><b>${NAMES[i]}</b>${k ? `<i>${cnt[i]} 次</i>` : ""}<button type="button" class="keep" data-i="${i}" aria-pressed="false" aria-label="收下「${NAMES[i]}」">收下</button></div>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" disabled>${k ? "看结果" : "就这三首"}</button></div>`
    $$(".play", host).forEach((b) => (b.onclick = () => play(+b.dataset.i, b)))
    $$(".keep", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i; mine = mine.includes(i) ? mine.filter((x) => x !== i) : mine.length < 3 ? [...mine, i] : mine; $$(".keep", host).forEach((x) => { const on = mine.includes(+x.dataset.i); x.setAttribute("aria-pressed", on); x.textContent = on ? "收下了" : "收下" }); $("#ok", host).disabled = mine.length !== 3 }))
    $("#ok", host).onclick = () => { hush(); got.push(mine); if (got.length < 2) { world(); scrollTo(0, 0); $(".play", host).focus({ preventScroll: true }) } else { addRun(S, save, { id: "song", at: new Date().toISOString(), got, cnt }); ctx.go(2) } }
  }
  world()
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), R = g ? place(g.cnt) : 0, [a, b] = g ? g.got.map((m) => mean(m.map((i) => R[i]))) : [0, 0], same = g ? g.got[0].filter((i) => g.got[1].includes(i)).length : 0
  host.innerHTML = `<h2>${!g ? "看得见别人选什么，热门的就更热门" : a - b >= 1 ? "看见次数以后，你往热门那头挪了" : b - a >= 1 ? "看见次数以后，你反而往冷门那头挪了" : "次数没怎么带动你"}</h2>${g ? `<p class="reveal">第二个世界里的次数是程序编的，和哪首好听没有关系。</p><div class="wide" id="me"></div><p class="lead">两次挑的有 ${same} 首一样。第一次挑的三首，按次数平均排第 ${a.toFixed(1)}；第二次，平均排第 ${b.toFixed(1)}。一共才挑三首，差一两名算不了什么。</p>` : ""}<h3>一万四千人，挑四十八首歌</h3><div class="wide" id="eight"></div><p class="lead">${tag("data")} 2006 年，美国。来的人被分进不同的世界，有八个能看见下载次数，彼此不通消息。看得见的，红的更红，差的更差；每个世界红的歌还不一样。上面是程序照这个道理跑的八个世界，十二首歌好坏差得不大，从左到右越来越差；不是原始数据。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再挑一次" : "先去挑三首"}</button></div>`
  if (g) chart($("#me", host), ctx, (w) => { const row = 34, H = 34 + 8 * row, l = 84, r = w - 96, top = Math.max(...g.cnt), o = g.cnt.map((_, i) => i).sort((x, y) => g.cnt[y] - g.cnt[x]); return plot(w, H, T(r + 34, 18, "头次", "hand a") + T(r + 74, 18, "二次", "hand b") + o.map((i, k) => { const y = 34 + k * row; return T(8, y + 17, NAMES[i], "hand", "start") + `<rect class="bar off" x="${l}" y="${y + 5}" width="${Math.max(1, (g.cnt[i] / top) * (r - l - 34))}" height="14"/>` + T(l + (g.cnt[i] / top) * (r - l - 34) + 6, y + 17, g.cnt[i], "soft", "start") + (g.got[0].includes(i) ? D(r + 34, y + 12, 7, "a") : "") + (g.got[1].includes(i) ? D(r + 74, y + 12, 7, "b") : "") }).join(""), `八首歌按次数排，第一次挑了${g.got[0].map((i) => NAMES[i]).join("、")}，第二次挑了${g.got[1].map((i) => NAMES[i]).join("、")}`) })
  chart($("#eight", host), ctx, (w) => worldsOf(w, market({ songs: 12, picks: 300, herd: 0.2, gap: 0.22, seed: 5 }).all))
  $("#redo", host).onclick = () => ctx.go(1)
}
const worldsOf = (w, all) => { // 每个世界一小块，歌按本身好坏从左到右；最红的那首涂橙
  const cols = w < 560 ? 4 : 8, gap = 12, k = (w - gap * (cols - 1)) / cols, h = 86, n = all[0].length, top = Math.max(...all.flat()), rowsN = Math.ceil(all.length / cols)
  return plot(w, rowsN * (h + 34), all.map((s, j) => { const x0 = (j % cols) * (k + gap), y0 = Math.floor(j / cols) * (h + 34), best = s.indexOf(Math.max(...s)); return L(x0, y0 + h, x0 + k, y0 + h) + s.map((v, i) => `<rect class="bar ${i === best ? "b" : "a"}" x="${(x0 + (i * k) / n + 0.6).toFixed(1)}" y="${(y0 + h - (v / top) * (h - 6)).toFixed(1)}" width="${Math.max(1, k / n - 1.4).toFixed(1)}" height="${((v / top) * (h - 6)).toFixed(1)}"/>`).join("") + T(x0 + k / 2, y0 + h + 19, `第 ${j + 1} 个`, "soft") }).join(""), "八个世界里每首歌的份额，橙色是最红的那首")
}

// ---------- 3 怎么回事 ----------
function film() {
  const four = ["A", "B", "C", "D"]
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：好歌自己会红，或者先红的更红">
  ${part("base", (p) => p.ink(line(60, 236, 420, 236), "bold"))}${four.map((n, i) => `<rect id="b${i}" class="bar ${i ? "off" : "a"}" x="${86 + i * 84}" y="0" width="52" height="10"/><text class="m" id="t${i}" x="${112 + i * 84}" y="260">${["最好", "不错", "一般", "较差"][i]}</text>`).join("")}
  ${part("st", (p) => { p.wash("M0 -15L5 -5L15 -4L7 4L9 15L0 9L-9 15L-7 4L-15 -4L-5 -5Z", "a"); p.ink(poly([0, -15], [5, -5], [15, -4], [7, 4], [9, 15], [0, 9], [-9, 15], [-7, 4], [-15, -4], [-5, -5], [0, -15]), "a bold") })}
  ${[0, 1, 2, 3, 4].map((i) => part("m" + i, (p) => man(p, 0, 0, 34, "b bold"))).join("")}
  <text class="m a" id="nA" x="240" y="34">好歌自己会红</text><text class="m b" id="nB" x="240" y="34">先红的，更红</text>
  <g id="w8">${[0, 1, 2, 3].map((j) => { const x = 40 + j * 106; return `<path class="ln" d="M${x} 170H${x + 84}"/>` + four.map((_, i) => `<rect id="w${j}${i}" class="bar" x="${x + 6 + i * 19}" y="0" width="14" height="4"/>`).join("") + `<text class="m soft" x="${x + 42}" y="196">世界 ${["一", "二", "三", "四"][j]}</text>` }).join("")}</g>
  <text class="m" id="nC" x="240" y="236">同一批歌，分开重来几次</text></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const one = fade(t, 0.1, 0.5, 17.4), A = fade(t, 4, 4.6, 10), B = fade(t, 10.6, 11.2, 17.2), h0 = [36, 34, 32, 30], hA = [150, 96, 60, 34], hB = [58, 150, 40, 28]
  const back = mix(t, 10, 10.8), k1 = mix(t, 5, 8.6), k2 = mix(t, 12, 16)
  put(q, "base", 0, 0, one)
  for (let i = 0; i < 4; i++) { const h = h0[i] + (hA[i] - h0[i]) * k1 * (1 - back) + (hB[i] - h0[i]) * k2, r = q("#b" + i); r.setAttribute("height", h.toFixed(1)); r.setAttribute("y", (236 - h).toFixed(1)); const c = t < 10.6 ? (i ? "off" : "a") : i === 1 ? "b" : "off"; r.setAttribute("class", "bar " + c); r.style.opacity = (one * (c === "off" ? 0.22 : 1)).toFixed(3); q("#t" + i).setAttribute("opacity", one.toFixed(3)) }
  put(q, "st", 112, 210 - (h0[0] + (hA[0] - h0[0]) * k1) + 6, A)
  for (let i = 0; i < 5; i++) put(q, "m" + i, 420 - (228 - i * 22) * mix(t, 11.6 + i * 0.7, 13 + i * 0.7) + i * 3, 299, B * fade(t, 11.4 + i * 0.7))
  put(q, "nA", 0, 0, A); put(q, "nB", 0, 0, B); put(q, "w8", 0, 0, fade(t, 18)); put(q, "nC", 0, 0, fade(t, 18, 18.6, 1e9))
  const W = [[96, 40, 22, 12], [44, 88, 26, 12], [70, 30, 64, 10], [40, 92, 18, 22]]
  W.forEach((row, j) => row.forEach((v, i) => { const h = 6 + (v - 6) * mix(t, 19 + j * 0.8, 21 + j * 0.8), r = q(`#w${j}${i}`), top = Math.max(...row) === v; r.setAttribute("height", h.toFixed(1)); r.setAttribute("y", (170 - h).toFixed(1)); r.setAttribute("class", "bar " + (top && t > 21 + j * 0.8 ? "b" : "a")) }))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是因为好，还是因为先红？</h2><div id="film"></div>${fold("把榜单倒过来放，会怎样", `<p>2008 年发表的另一次实验，九千九百多人。做到一半，把下载次数头尾对调：最冷门的写成最热门的。</p><p>冷门歌真的多得了不少下载。可是最好的那几首，慢慢又爬了回去。倒着放的世界里，大家收下的歌也少了四分之一。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "四首歌，一开始差不多。后来有一首大红。凭什么是它？" }, { t: 3.8, cap: "第一种解释：它最好听。人一多，好歌自然冒出来。" }, { t: 10.2, cap: "第二种解释：它碰巧先多了几个人。后来的人看见人多，也跟着来。" }, { t: 17.4, cap: "怎么分？同一批歌、同一类人，分成几个互不相通的世界，各跑一遍。" }, { t: 21, cap: "要是只凭好听，每个世界红的都该是同一首。" }, { t: 25, cap: "2006 年做出来：各红各的。最好的很少垫底，最差的很少登顶，中间的什么都可能。" }, { t: 29.4, cap: "所以两种都对一半：好坏定个大概，先后和运气定名次。图是示意。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let herd = 5, seed = 1, c = 60
  const memo = {}, run = (h) => (memo[h] ??= market({ herd: h / 100 }))
  const stat = (h) => { const { all } = run(h); return [mean(all.map(gini)), wild(all)] }
  const share = (w) => { const { q, all } = run(herd), s = all[0], H = 226, l = 14, r = w - 12, b = 186, k = (r - l) / 48, tot = q.reduce((x, y) => x + y, 0), top = 0.16; return plot(w, H, L(l, b, r, b) + s.map((v, i) => `<rect class="bar a" x="${(l + i * k + 0.6).toFixed(1)}" y="${(b - Math.min(1, v / top) * 170).toFixed(1)}" width="${(k - 1.4).toFixed(1)}" height="${(Math.min(1, v / top) * 170).toFixed(1)}"/>`).join("") + P(q.map((v, i) => [l + (i + 0.5) * k, b - (v / tot / top) * 170]), "b bold") + T(l, 212, "最好的歌", "soft", "start") + T(r, 212, "最差的歌", "soft", "end") + T(r, 18, "橙：只凭好坏", "hand b", "end") + T(r, 42, "青：这个世界里", "hand a", "end"), `跟风 ${herd}，最红的占 ${pct(Math.max(...s), 0)}`) }
  const two = (w) => { const list = [0, 2, 5, 10, 20], g = list.map(stat), H = 246, l = 46, r = w - 16, b = 190, x = (v) => l + ((v - 0.2) / 0.5) * (r - l), y = (v) => b - (v / 0.014) * (b - 14), now = stat(herd); return plot(w, H, L(l, 10, l, b) + L(l, b, r, b) + [0, 0.005, 0.01].map((v) => T(l - 6, y(v) + 5, v * 100, "soft", "end")).join("") + [0.2, 0.4, 0.6].map((v) => T(x(v), b + 22, v, "soft")).join("") + T(r, b + 42, "贫富", "soft", "end") + T(l + 6, 22, "难猜，差几个百分点", "soft", "start") + P(g.map((v) => [x(v[0]), y(v[1])]), "a bold") + g.map((v, i) => D(x(v[0]), y(v[1]), 5, "a") + (i % 4 ? "" : T(x(v[0]) + (i ? 0 : 10), y(v[1]) + (i ? -14 : 20), `跟风 ${list[i]}`, "soft", i ? "middle" : "start"))).join("") + D(x(now[0]), y(now[1]), 8, "b"), `跟风 ${herd}，贫富 ${now[0].toFixed(2)}，换个世界份额平均差 ${(now[1] * 100).toFixed(1)} 个百分点`) }
  const urns = (w) => { const H = 236, l = 40, r = w - 14, b = 186, N = 400, x = (n) => l + (Math.sqrt(n) / Math.sqrt(N)) * (r - l), y = (v) => b - v * (b - 12), pick = Array.from({ length: 60 }, (_, i) => Math.round(N * (i / 59) ** 2)); return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end")).join("") + [10, 100, 400].map((v) => T(x(v), b + 22, v, "soft", v === 400 ? "end" : "middle")).join("") + Array.from({ length: 12 }, (_, k) => { const u = urn(seed * 100 + k, N); return P(pick.map((n) => [x(n), y(u[n])]), k % 2 ? "b" : "a") }).join("") + T(r, 230, "一共下载几次", "soft", "end"), "两首一样的歌，十二次重来，各停在不同的份额") }
  const slip = (w) => { const s = drift(c / 100, 10), H = 236, l = 46, r = w - 14, b = 186, x = (i) => l + 10 + (i / 10) * (r - l - 20), y = (v) => b - v * (b - 12); return plot(w, H, L(l, 8, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((v) => T(l - 6, y(v) + 5, pct(v, 0), "soft", "end")).join("") + L(l, y(0.35), r, y(0.35), "soft dash") + T(r, y(0.35) + 20, "真心喜欢的 35%", "soft", "end") + P(s.map((v, i) => [x(i), y(v)]), "b bold") + s.map((v, i) => D(x(i), y(v), 5, "b")).join("") + [0, 5, 10].map((i) => T(x(i), b + 22, i ? `第 ${i} 批` : "一开始", "soft", i === 10 ? "end" : "middle")).join("") + T(Math.min(w - 60, x(1) + 12), y(s[1]) - 8, pct(s[1], 0), "hand b", "start"), `跟风 ${c}%，下一批 ${pct(s[1], 0)}，第十批 ${pct(s[10], 0)}`) }
  const figs = [share, two, urns, slip, slip]
  const steps = [
    { f: "机会 = 好坏 × (1 + 跟风 × 已有次数)", s: `${tag("math")} 四十八首歌，每个世界收下一千次。跟风是 0，青条就贴着橙线走。跟风一大，有的好歌冲上天，有的被晾在一边。拖一拖。`, side: `<div class="pick" id="hd">${[0, 2, 5, 10, 20].map((v) => `<button type="button" data-v="${v}" aria-pressed="${v === herd}">跟风 ${v}</button>`).join("")}</div>` },
    { f: `贫富 = ${frac("每两首差多少，全加起来", "2 × 首数 × 总份额")}`, s: `${tag("math")} 这叫基尼系数，0 是人人一样。再算「难猜」：同一首歌换个世界，份额平均差几点。越跟风，点越往右上走，贫富和难猜一起涨。所以红得越厉害的地方，越猜不准谁红。真实验也是这样。` },
    { f: "两首一模一样的歌，会各占一半吗", s: `${tag("math")} 谁多一次，谁就多一分机会。每条线是重来一回，线都会慢慢停住，可是停在哪儿全凭头几次。停在一成、五成、九成，机会一样大。`, side: `<button type="button" class="plain" id="again">换十二回</button>` },
    { f: "下一批 = 跟风 × 现在 + 剩下 × 真心", s: `${tag("data")} 2019 年，五千多人，七道二选一。故意让较差的那个以 93% 领先，七道全都被翻了回来。${tag("math")} 只要跟风不到十成，每一批都会往真心那头退一步。`, side: slide("c", "跟风占几成", 0, 100, 5, 60, "60%") },
    { f: "现在还在争什么", s: `${tag("open")} 领先能不能一直占着？只是看见人多，多半会慢慢纠正。要是平台只把热门的摆到你眼前，2019 年那次里有两道就卡住了，差的一直赢。真的榜单和推荐更像哪一种，还没有定论。` },
  ]
  host.innerHTML = `<h2>为什么红得越厉害，越猜不准</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  $$("#hd button", host).forEach((b) => (b.onclick = () => { herd = +b.dataset.v; $$("#hd button", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); redraw() }))
  $("#again", host).onclick = () => { seed++; redraw() }
  drag(host, "c", (v) => { c = v; redraw() }, (v) => v + "%")
  exercise($("#ex", host), { q: "现在 93% 的人选了甲。真心喜欢甲的只有 35%，跟风占六成。下一批有百分之几选甲？", unit: "%", ok: (v) => Math.abs(v - nextShare(0.93, 0.6) * 100) < 0.6, right: "0.6 × 93 + 0.4 × 35 = 69.8，约 70%。还是多数，可是已经在往下掉。", wrong: "跟风的六成照抄 93%，剩下四成按真心的 35%。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>先红的更红，站得住；可好歌不会一直被埋</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("ok")}<div><p>${tag("data")} 2006 年，14341 人，48 首歌，八个世界，分两种摆法各做一遍。榜单越显眼，名次和好坏越对不上。</p><p>时间一长，名次会往好坏那边靠回去一些。</p></div></div><p class="lead">条件：歌都没名气，听一首不花钱，来的多半是年轻人。真的唱片还有广告和歌手，这里没有。</p>${src(["Salganik、Dodds 和 Watts 2006，读了全文和附录。贫富和难猜的具体数在图里，没有文字。", "Salganik 和 Watts 2008，倒过来放榜单，读了全文的大部分。", "van de Rijt 2019，读了全文，下面的相关来自他重算的表。", "网页上的公式按 2015 年一篇文章的写法改的，数字是我自己挑的，只看趋势。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "看不见次数的世界", v: 0.79, c: "soft", say: "0.79" }, { name: "看得见，歌打乱摆", v: 0.77, lo: 0.73, hi: 0.81, c: "a", say: "0.73 到 0.81" }, { name: "看得见，按次数排", v: 0.6, lo: 0.46, hi: 0.74, c: "b", say: "0.46 到 0.74" }], { show: (v) => v, axis: "名次和好坏的相关", label: "0.79；0.73 到 0.81；0.46 到 0.74" }))
}

export default {
  id: "song",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "先听一遍，再看排第几", art: (p) => { man(p, 120, 206, 114, "a bold"); p.wash(disc(120, 144, 25, 57), "a"); p.ink(curve([98, 100], [120, 76], [142, 100]), "bold"); p.ink(rect(93, 98, 9, 16) + rect(138, 98, 9, 16), "bold"); p.wash(block(250, 50, 150, 140), "s"); p.ink(rect(249, 49, 152, 142), "bold"); p.ink([76, 106, 136, 166].map((y, i) => line(296, y, 296 + [82, 60, 44, 30][i], y)).join(""), "bold"); p.ink([76, 106, 136, 166].map((y) => oval(274, y, 7)).join("")); p.wash("M240 40L410 62L404 118L236 96Z", "b"); p.ink(poly([240, 40], [410, 62], [404, 118], [236, 96], [240, 40]), "b bold"); p.ink(line(30, 208, 450, 208), "soft") }, text: "挑书、挑歌、挑店，先自己看两分钟，在心里打个分，再去看排名和评价人数。次序反过来，你就很难知道自己真喜欢哪个。", note: "看得见次数会带走人，这一点有大实验。先打分再看排名，是从这里推出来的，没有单独查。", ask: "两首一样好的歌，为什么换个世界，红的就不一样？", ans: "谁先多几次，后来的人就更容易选它。头几次全凭运气，后面把这点运气越放越大，最后停在哪儿，事先猜不到。" },
}
