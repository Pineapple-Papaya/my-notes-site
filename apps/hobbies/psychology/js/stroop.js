// 管不住自己去读字
import { rng, scoreRT, mean, median, sd, Phi, pdf, seDiff } from "./kernel.js"
import { draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, h, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, root, clamp, ease, pct } from "./ui.js"
import { bench, shuffle, mixed } from "./bench.js"
import { S, save, backup, restore, isBroken } from "./store.js"

const INK = [["红", "r"], ["绿", "g"], ["蓝", "u"], ["黄", "y"]]
const NAMES = { color: ["字和颜色一样", "字和颜色打架"], count: ["个数和数字一样", "个数和数字打架"] }
const LETTER = ["D", "F", "J", "K"]
const keysOf = (ver) => ver === "color" ? INK.map(([n, c], i) => ({ codes: ["Key" + LETTER[i]], letter: LETTER[i], name: n, face: `<i class="blob ${c}"></i>` })) : [1, 2, 3, 4].map((n) => ({ codes: ["Digit" + n, "Numpad" + n], letter: n, name: `${n} 个`, face: `<i class="pips">${"<i></i>".repeat(n)}</i>` }))
const face = (ver) => (t) => ver === "color" ? `<b class="word big ${INK[t.ans][1]}">${INK[t.word][0]}</b>` : `<b class="word many">${Array(t.ans + 1).fill(`<span>${t.word + 1}</span>`).join("")}</b>`
// 一段 24 题：一致 12 题，每种答案 3 题；不一致 12 题，每种搭配 1 题
export const makeBlock = () => { const a = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < (i === j ? 3 : 1); k++) a.push({ ans: i, word: j, kind: i === j ? "same" : "diff" }); return shuffle(a, mixed) }
const makePractice = () => shuffle([0, 1, 2, 3].flatMap((i) => [{ ans: i, word: i, kind: "same" }, { ans: i, word: (i + 1 + Math.floor(Math.random() * 3)) % 4, kind: "diff" }]), mixed)

const pack = (t) => t.map((x) => [Math.round(x.ms), x.ok ? 1 : 0, x.kind === "diff" ? 1 : 0])
const unpack = (t) => t.map(([ms, ok, k]) => ({ ms, ok: !!ok, kind: k ? "diff" : "same" }))
const demo = () => { const r = rng(20), t = []; for (let i = 0; i < 96; i++) { const d = i % 2; t.push([Math.round(500 + d * 45 + 75 * r.norm() + r.exp() * (110 + d * 25)), i % 31 === 7 ? 0 : 1, d]) } return { ver: "color", by: "", demo: true, trials: t } }
const runs = () => S().runs.filter((r) => r.id === "stroop")
export const latest = () => runs().at(-1) ?? null
const cur = { demo: false }
const shown = () => (cur.demo ? demo() : cur.at ? runs().find((r) => r.at === cur.at) ?? latest() : latest())

// ---------- 1 先做 ----------
const howto = (ver) => draw(480, 200, (p) => {
  p.wash(block(34, 34, 130, 116), "s"); p.ink(rect(32, 32, 134, 120))
  if (ver === "color") { p.wash(disc(100, 92, 34), "ub"); p.ink(oval(100, 92, 35)); p.text(100, 180, "看它是什么颜色", "m") }
  else { [[72, 70], [128, 70], [100, 114]].forEach(([x, y]) => { p.wash(disc(x, y, 14), "a"); p.ink(oval(x, y, 15)) }); p.text(100, 180, "数它有几个", "m") }
  p.ink(arrow([186, 92], [222, 78], [262, 92]), "a bold")
  for (let i = 0; i < 4; i++) { const x = 276 + i * 48, on = i === 2; if (ver === "color") p.raw(`<circle class="blob ${INK[i][1]}" cx="${x + 20}" cy="80" r="11"/>`); else for (let k = 0; k <= i; k++) p.raw(`<circle class="full" cx="${x + 20 + ((k % 2) - (i > 0 ? 0.5 : 0)) * 11}" cy="${80 + (Math.floor(k / 2) - (i > 1 ? 0.5 : 0)) * 11}" r="3.800"/>`); p.ink(rect(x, 56, 40, on ? 74 : 70), on ? "a bold" : ""); p.text(x + 20, 119, ver === "color" ? LETTER[i] : i + 1, "m") }
  p.text(370, 180, "按对应的键，或者点它", "m")
}, { cls: "go", label: ver === "color" ? "看材料的颜色，按对应的键" : "数材料有几个，按对应的键" })

function step1(host, ctx) {
  let ver = S().ver ?? "color"
  const paint = () => {
    host.innerHTML = `<h2>${ver === "color" ? "是什么颜色，就按什么颜色" : "有几个，就按几"}</h2><div class="wide">${howto(ver)}</div><p class="lead">${ver === "color" ? "屏幕上会出现一个字。它写的是什么不用管，只看墨水的颜色。" : "屏幕上会出现几个数字。写的是几不用管，只数有几个。"}</p><div class="row mid"><button type="button" id="go" class="main">开始做，约 4 分钟</button></div><div class="row mid quiet"><button type="button" class="plain" id="swap">${ver === "color" ? "分不清红绿蓝黄，换成数个数" : "换回看颜色"}</button>${cur.demo || !latest() ? '<button type="button" class="plain" id="demo">先不做，看一份示意数据</button>' : ""}</div>`
    $("#go", host).onclick = async () => {
      const r = await bench(ctx, { practice: makePractice(), blocks: [1, 2, 3, 4].map(makeBlock), keys: keysOf(ver), show: face(ver) })
      if (!r) return
      const run = { id: "stroop", ver, at: new Date().toISOString(), by: r.by, trials: pack(r.trials) }
      const names = NAMES[ver]
      host.innerHTML = `<h2>先别看结果，你觉得自己哪种慢？</h2><div class="row mid tall">${[names[0], names[1], "差不多"].map((n, i) => `<button type="button" data-g="${i}">${n}</button>`).join("")}</div>`
      $$("[data-g]", host).forEach((b) => (b.onclick = () => { run.guess = +b.dataset.g; cur.demo = false; cur.at = null; save((s) => { s.runs.push(run); if (s.runs.length > 60) s.runs.splice(0, s.runs.length - 60) }); ctx.go(2) }))
      $("[data-g]", host).focus()
    }
    $("#swap", host).onclick = () => { ver = ver === "color" ? "count" : "color"; save((s) => (s.ver = ver)); paint() }
    const d = $("#demo", host); if (d) d.onclick = () => { cur.demo = true; ctx.go(2) }
  }
  paint()
}

// ---------- 2 你的结果 ----------
function rowsChart(w, r, ver) {
  const small = w < 560, H = small ? 330 : 300, l = 14, right = w - 14, all = [...r.a, ...r.b], lo = Math.floor(Math.min(...all) / 100) * 100, hi = Math.max(lo + 600, Math.ceil(Math.max(...all) / 100) * 100), x = (v) => l + ((v - lo) / (hi - lo)) * (right - l)
  let s = ""
  const step = hi - lo > 1600 ? 500 : hi - lo > 800 ? 200 : 100
  const base = H - 34
  s += L(l, base, right, base)
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) { s += L(x(v), base, x(v), base + 5); if (x(v) < right - 40) s += T(x(v), base + 22, v, "soft") }
  s += T(right, base + 22, "毫秒", "soft", "end")
  const rows = [[r.a, r.mSame, r.medSame, 74, "a"], [r.b, r.mDiff, r.medDiff, base - 72, "b"]]
  rows.forEach(([list, m, med, y, c], k) => {
    s += T(l, y - 34, NAMES[ver][k], "hand m " + c, "start")
    const bins = {}
    ;[...list].sort((p, q) => p - q).forEach((v) => { const b = Math.round(x(v) / 7), n = (bins[b] = (bins[b] ?? 0) + 1); s += D(x(v), y + 20 - (n - 1) * 7, 3, c + " half") })
    s += L(x(m), y - 22, x(m), y + 28, c + " bold") + L(x(med), y + 28, x(med), y + 36, c + " bold")
  })
  const y = rows[0][3] + 54, xa = x(r.mSame), xb = x(r.mDiff)
  s += L(xa, rows[0][3] + 28, xa, y, "soft dash") + L(xb, y, xb, rows[1][3] - 22, "soft dash")
  if (Math.abs(xb - xa) > 6) s += `<path class="ln bold" d="M${xa} ${y}L${xb} ${y}M${xb - Math.sign(xb - xa) * 7} ${y - 5}L${xb} ${y}L${xb - Math.sign(xb - xa) * 7} ${y + 5}"/>`
  return plot(w, H, s, `两种题的反应时。${NAMES[ver][0]}平均 ${Math.round(r.mSame)} 毫秒，${NAMES[ver][1]}平均 ${Math.round(r.mDiff)} 毫秒`)
}
function gapChart(w, r) { // 差值和区间，零点画出来
  const m = Math.max(120, Math.abs(r.lo), Math.abs(r.hi)) * 1.15, x = (v) => w / 2 + (v / m) * (w / 2 - 16), y = 30
  return plot(w, 72, L(16, y, w - 16, y, "soft") + L(x(0), 12, x(0), 48) + T(x(0), 66, "没有差别", "soft") + L(x(r.lo), y, x(r.hi), y, "b fat") + L(x(r.lo), y - 8, x(r.lo), y + 8, "b bold") + L(x(r.hi), y - 8, x(r.hi), y + 8, "b bold") + D(x(r.gap), y, 6, "b") + T(clamp(x(r.gap), 60, w - 60), 14, `${r.gap > 0 ? "慢" : "快"} ${Math.abs(Math.round(r.gap))}`, "hand b"), `差值 ${Math.round(r.gap)} 毫秒，区间 ${Math.round(r.lo)} 到 ${Math.round(r.hi)}`)
}
const when = (iso) => { const d = new Date(iso); return `${d.getMonth() + 1} 月 ${d.getDate()} 日 ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}` }

function step2(host, ctx) {
  const run = shown()
  if (!run) { host.innerHTML = `<h2>先做一次，这里才有图</h2><div class="row mid"><button type="button" id="back1" class="main">去做</button><button type="button" class="plain" id="demo">看一份示意数据</button></div>`; $("#back1", host).onclick = () => ctx.go(1); $("#demo", host).onclick = () => { cur.demo = true; ctx.paint() }; return }
  const r = scoreRT(unpack(run.trials)), n = NAMES[run.ver]
  const usable = !r.bad && !r.random
  let head, text = ""
  if (!usable) { head = "这份数据先别当真"; text = `错了 ${r.wrong.same + r.wrong.diff} 题，太快的有 ${r.fast} 题，更像没照规则按。重新做一次就好。` }
  else if (r.clear > 0) { head = `打架的那些题，${run.demo ? "" : "你"}平均慢 ${Math.round(r.gap)} 毫秒`; text = `把这些题反复重抽 2000 次，差值大多落在 ${Math.round(r.lo)} 到 ${Math.round(r.hi)} 之间。` }
  else if (r.clear < 0) { head = `这次反过来了，打架的题快 ${Math.round(-r.gap)} 毫秒`; text = "和多数人相反。很可能是运气，再做一次看看还在不在。" }
  else { head = "这次看不出差别"; text = `平均差 ${Math.round(r.gap)} 毫秒，可是区间从 ${Math.round(r.lo)} 到 ${Math.round(r.hi)}，把「没有差别」也包进去了。` }
  const say = run.guess == null || !usable ? "" : `<p class="mine">你猜的是「${[n[0] + "的慢", n[1] + "的慢", "差不多"][run.guess]}」。</p>`
  host.innerHTML = `<h2>${head}</h2>${run.demo ? '<p class="mark">示意数据，不是你的</p>' : ""}<div class="wide" id="rows"></div>${usable ? '<div class="wide" id="gap"></div>' : ""}<p class="lead">${tag("data")} ${text}</p>${say}${usable && r.clear === 0 ? `<ul class="why"><li>运气把差别盖住了，题数还不够多。</li><li>用手按键，比张嘴说出来受的影响小。</li><li>你可能找到了窍门，比如眯着眼不去看清字。</li></ul>` : ""}<p class="note">长线是平均，短线是中位数。没算进去：错 ${r.wrong.same + r.wrong.diff} 题，太快 ${r.fast} 题，太慢 ${r.slow} 题。</p><div class="row mid"><button type="button" id="redo" class="${usable ? "plain" : "main"}">${run.demo ? "自己做一次" : "再做一次"}</button></div><div id="log"></div>`
  if (!r.bad) chart($("#rows", host), ctx, (w) => rowsChart(w, r, run.ver)); else $("#rows", host).remove()
  if (usable) chart($("#gap", host), ctx, (w) => gapChart(w, r))
  $("#redo", host).onclick = () => { cur.demo = false; ctx.go(1) }
  log($("#log", host), ctx)
}
function log(host, ctx) {
  const list = runs().slice().reverse()
  if (!list.length) return
  const row = (r) => { const s = scoreRT(unpack(r.trials)), bad = s.bad || s.random; return `<li><button type="button" class="see" data-see="${r.at}">${when(r.at)}<span>${r.ver === "color" ? "看颜色" : "数个数"}，${r.by}</span><b class="${bad || !s.clear ? "soft" : "b"}">${bad ? "不算" : (s.gap > 0 ? "+" : "−") + Math.abs(Math.round(s.gap))}</b></button><button type="button" class="plain" data-del="${r.at}" aria-label="删掉 ${when(r.at)} 这次">删</button></li>` }
  host.innerHTML = fold("以前做的几次", `<ul class="runs">${list.map(row).join("")}</ul><p class="note">这些数字只适合跟自己、同一种按法、同一台设备比。</p>`) + fold("备份和恢复", `<p class="note">记录只在这个浏览器里。换设备以前，把这段文字存到别处。</p><textarea id="bak" rows="3" aria-label="备份文字" spellcheck="false"></textarea><div class="row"><button type="button" id="copy">复制备份</button><button type="button" class="plain" id="put">用框里的文字恢复</button></div><p class="out" id="bak-say" aria-live="polite">${isBroken() ? "这个浏览器不让保存，关掉页面记录就没了。" : ""}</p>`)
  $("#bak", host).value = backup()
  $$("[data-see]", host).forEach((b) => (b.onclick = () => { cur.demo = false; cur.at = b.dataset.see; ctx.paint() }))
  $$("[data-del]", host).forEach((b) => (b.onclick = () => { if (b.dataset.sure) { save((s) => (s.runs = s.runs.filter((r) => r.at !== b.dataset.del))); cur.at = null; ctx.paint() } else { b.dataset.sure = 1; b.textContent = "真的删" } }))
  const say = $("#bak-say", host)
  $("#copy", host).onclick = () => { const v = $("#bak", host); v.value = backup(); navigator.clipboard?.writeText(v.value).then(() => (say.textContent = "复制好了。")).catch(() => { v.select(); say.textContent = "没复制成，已经选中，自己按复制。" }) }
  $("#put", host).onclick = () => { if (restore($("#bak", host).value)) { cur.at = null; ctx.paint() } else say.textContent = "这段文字认不出来，原来的记录没动。" }
}

// ---------- 3 怎么回事 ----------
const legs = (x) => line(0, -14, -7, 0) + line(0, -14, 7, 0)
const runner = (id, c, flag) => `<g id="${id}">${draw1((p) => { p.ink(oval(0, -38, 7) + line(0, -31, 0, -14), c); p.ink(line(0, -26, 11, -34) + line(0, -26, -10, -20), c) })}<g class="l1">${draw1((p) => p.ink(line(0, -14, -9, 0) + line(0, -14, 10, -2), c))}</g><g class="l2">${draw1((p) => p.ink(line(0, -14, -2, 0) + line(0, -14, 3, -1), c))}</g>${flag}</g>`
function draw1(g) { const out = []; g({ ink: (d, c) => out.push(`<path class="ink ${c}" d="${d}"/>`) }); return out.join("") }
function film() {
  const back = draw1((p) => {
    p.ink(curve([92, 92], [180, 52], [280, 74], [372, 140]) + curve([92, 126], [180, 88], [280, 110], [366, 164]), "soft")
    p.ink(curve([92, 190], [180, 236], [280, 224], [370, 176]), "soft dash")
    p.ink(line(388, 92, 388, 196) + line(446, 92, 446, 196) + line(388, 92, 446, 92) + line(376, 197, 470, 197), "bold")
  })
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="读字和看颜色两个小人抢一扇门">
  <path class="wash s" d="${curve([92, 92], [180, 52], [280, 74], [372, 140])}L366 164${curve([366, 164], [280, 110], [180, 88], [92, 126]).replace(/^M/, "L")}Z"/>${back}
  <g id="card">${draw1((p) => p.ink(rect(16, 104, 66, 76)))}<text class="word g" id="wd" x="49" y="158" text-anchor="middle">红</text></g>
  <text class="b m" x="196" y="38" text-anchor="middle" id="n1">读字</text><text class="a m" x="196" y="262" text-anchor="middle" id="n2">看颜色</text>
  <g id="keep">${draw1((p) => p.ink(oval(417, 126, 8) + line(417, 134, 417, 168) + line(417, 168, 408, 196) + line(417, 168, 426, 196) + line(417, 144, 398, 148) + line(417, 144, 436, 148)))}</g>
  ${runner("rd", "b", `<text class="b m" x="22" y="-36" text-anchor="middle" id="fl">红</text>`)}
  ${runner("co", "a", `<circle class="blob g" cx="20" cy="-40" r="8"/>`)}
  <text class="m soft" x="16" y="292" text-anchor="start">用时</text><path class="bar0" d="M70 285H460"/><path class="bar1" id="t1" d="M70 285H70"/><path class="bar2" id="t2" d="M70 285H70"/></svg>`
}
const along = (pts, u) => { u = clamp(u, 0, 1) * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(u)), k = u - i, a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] }
const UP = [[96, 116], [140, 94], [190, 82], [250, 88], [310, 112], [372, 158]], LOW = [[96, 196], [140, 218], [190, 232], [250, 232], [310, 214], [372, 186]]
export function pose(t, q) {
  const same = t >= 25, s = same ? t - 25 : t, set = (id, x, y, v = 1) => { const g = q("#" + id); g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.setAttribute("opacity", v) }
  q("#wd").textContent = same ? "绿" : "红"; q("#fl").textContent = same ? "绿" : "红"
  q("#card").setAttribute("opacity", ease(same ? s / 0.6 : t / 1.5 + 0.1))
  let ru, cu, rx = 0, ry = 0, cx = 0, cy = 0, rv = 1, cv = 1, moving = true
  if (!same) {
    ru = ease((t - 3) / 9); cu = ease((t - 3) / 17)
    moving = t > 3 && t < 22
    const hold = ease((t - 17) / 3); rx = -58 * hold; ry = -46 * hold // 被拦下来
    if (t > 21) { const k = ease((t - 21) / 2); cx = 44 * k; cy = 8 * k; cv = 1 - 0.65 * k }
    if (t > 19) rv = 1 - 0.55 * ease((t - 19) / 2)
  } else { ru = ease(s / 3); cu = ease(s / 3.6); moving = s < 4; const k = ease((s - 3.4) / 1.4); rx = cx = 44 * k; ry = 30 * k; cy = 8 * k; rv = cv = 1 - 0.65 * k }
  const a = along(UP, ru), b = along(LOW, cu)
  set("rd", a[0] + rx, a[1] + ry, rv); set("co", b[0] + cx, b[1] + cy, cv)
  for (const id of ["rd", "co"]) { const f = moving && Math.floor(t * 5) % 2; q(`#${id} .l1`).setAttribute("opacity", f ? 0 : 1); q(`#${id} .l2`).setAttribute("opacity", f ? 1 : 0) }
  const kx = same ? 46 * ease(s / 1.5) : -26 * ease((t - 13) / 1.5) + 72 * ease((t - 19.5) / 1.5)
  q("#keep").setAttribute("transform", `translate(${kx.toFixed(1)} 0)`)
  const T1 = 210, T2 = 330, now = same ? 70 + T1 * clamp((s - 0.4) / 4.4, 0, 1) : 70 + T2 * clamp((t - 3) / 20, 0, 1)
  q("#t1").setAttribute("d", `M70 285H${Math.min(now, 70 + T1).toFixed(1)}`); q("#t2").setAttribute("d", `M${70 + T1} 285H${Math.max(now, 70 + T1).toFixed(1)}`); q("#t2").setAttribute("opacity", now > 70 + T1 ? 1 : 0)
}
function step3(host, ctx) {
  host.innerHTML = `<h2>两个小人抢一扇门</h2><div id="film"></div><p class="note">${tag("open")} 这是最常用的讲法，细节还没有定论。</p>${fold("哪里还没说清", `<p>只说「读字跑得快」不够。把颜色提早给你看，读字还是不怎么受影响。</p><p>所以更像是：练得多的那条路更强，不只是更快。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "一个字进来，读字和看颜色同时出发。" }, { t: 6, cap: "读字这条路天天走，又宽又熟。说颜色这条很少走。" }, { t: 13, cap: "读字的先到门口，喊「红」。可这一题要的是颜色。" }, { t: 18, cap: "得先把它拦下来，颜色才进得去。多花的就是这一段。" }, { t: 25, cap: "字和颜色一样时，两个人喊的是同一个答案，不用拦。" }] })
}

// ---------- 4 再深一层 ----------
function mine() { // 用自己的数据算；没有就用示意的
  for (const run of [shown(), latest()]) if (run && !run.demo) { const r = scoreRT(unpack(run.trials)); if (!r.bad && !r.random) return { r, own: true } }
  return { r: scoreRT(unpack(demo().trials)), own: false }
}
function step4(host, ctx) {
  const { r, own } = mine(), na = r.a.length, nb = r.b.length, se = seDiff(r.sSame, na, r.sDiff, nb), R = Math.round
  const s = Math.sqrt((r.sSame ** 2 + r.sDiff ** 2) / 2)
  let n = 48, d = 50, odd = false
  const you = own ? "你" : "示意数据"
  const tailA = (() => { const g = rng(8); return Array.from({ length: 24 }, () => 480 + 45 * g.norm() + g.exp() * 130) })()
  const figure = (w, i) => {
    const H = w < 480 ? 250 : 290, base = H - 34, l = 14, rr = w - 14
    let o = ""
    if (i <= 1) {
      const lo = R(Math.min(...r.a) / 100 - 0.5) * 100, hi = Math.max(lo + 600, R(Math.max(...r.a) / 100 + 0.5) * 100), x = (v) => l + ((v - lo) / (hi - lo)) * (rr - l)
      o += L(l, base, rr, base) + T(rr, base + 22, "毫秒", "soft", "end")
      const bins = {}
      ;[...r.a].sort((a, b) => a - b).forEach((v) => { const b = R(x(v) / 8), k = (bins[b] = (bins[b] ?? 0) + 1); o += D(x(v), base - 8 - (k - 1) * 8, 3.4, "a half") })
      const m = r.mSame
      if (i === 0) o += L(x(m), 60, x(m), base, "a bold") + T(x(m), 50, "平均 μ", "hand a") + L(x(m), 88, x(m + r.sSame), 88, "b bold") + L(x(m + r.sSame), 80, x(m + r.sSame), 96, "b") + T(x(m + r.sSame) + 8, 93, `σ = ${R(r.sSame)}`, "hand b", "start")
      else { const e = r.sSame / Math.sqrt(na), pts = []; for (let k = -40; k <= 40; k++) pts.push([x(m + (k / 10) * e), base - 150 * Math.exp(-((k / 10) ** 2) / 2)]); o += P(pts, "b bold") + T(clamp(x(m + 3 * e) + 6, 20, w - 130), 90, `平均数只晃 ${R(e)}`, "hand b", "start") }
    } else if (i <= 3) {
      const ea = r.sSame / Math.sqrt(na), eb = r.sDiff / Math.sqrt(nb), cut = base - 118
      const lo = Math.min(r.mSame, r.mDiff) - 3.6 * Math.max(ea, eb), hi = Math.max(r.mSame, r.mDiff) + 3.6 * Math.max(ea, eb), x = (v) => l + ((v - lo) / (hi - lo)) * (rr - l)
      const hump = (m, e, c, y0, hh, f = x) => { const pts = []; for (let k = -36; k <= 36; k++) pts.push([f(m + (k / 10) * e), y0 - hh * Math.exp(-((k / 10) ** 2) / 2)]); return P(pts, c) }
      o += L(l, cut, rr, cut, "soft") + hump(r.mSame, ea, "a bold", cut, 74) + hump(r.mDiff, eb, "b bold", cut, 74) + T(x(r.mSame), cut + 18, "一样", "hand a") + T(x(r.mDiff), cut + 18, "打架", "hand b")
      const span = Math.max(Math.abs(r.gap) + 3.4 * se, 3.4 * se), x2 = (v) => w / 2 + (v / span) * (w / 2 - 20)
      o += L(l, base, rr, base) + hump(r.gap, se, "bold", base, 66, x2) + L(x2(0), base - 74, x2(0), base + 5, "soft dash") + T(x2(0), base + 22, "0", "soft") + T(clamp(x2(r.gap), 50, w - 50), base + 22, "差值", "hand")
      if (i === 3) o += L(x2(r.gap - 1.96 * se), base - 12, x2(r.gap + 1.96 * se), base - 12, "b fat")
    } else if (i === 4) {
      const e = s * Math.sqrt(2 / n), span = 260, x = (v) => w / 2 + ((v - 30) / span) * (w - 28), top = Math.min(1, 14 / e) * (base - 40), f = (v) => base - Math.max(top, 60) * Math.exp(-(((v - d) / e) ** 2) / 2), bad = [], all = []
      for (let v = 30 - span / 2; v <= 30 + span / 2; v += 1) { all.push([x(v), f(v)]); if (v <= 0) bad.push([x(v), f(v)]) }
      o += `<path class="area b" d="M${x(30 - span / 2)} ${base}L${bad.map((p) => p.map((z) => z.toFixed(1)).join(" ")).join("L")}L${x(0)} ${base}Z"/>` + P(all, "bold") + L(l, base, rr, base) + L(x(0), 30, x(0), base) + T(x(0), base + 22, "0", "") + T(x(d), base + 22, `真的差 ${d}`, "hand") + T(l, 34, "方向反了", "hand b", "start") + T(l, 58, pct(Phi(-d / e)), "hand b xl", "start")
    } else {
      const list = odd ? [...tailA, 2600] : tailA, lo = 300, hi = odd ? 2700 : 1200, x = (v) => l + ((v - lo) / (hi - lo)) * (rr - l), bins = {}, me = mean(list), md = median(list)
      o += L(l, base, rr, base) + T(rr, base + 22, "毫秒", "soft", "end")
      ;[...list].sort((a, b) => a - b).forEach((v) => { const b = R(x(v) / 9), k = (bins[b] = (bins[b] ?? 0) + 1); o += D(x(v), base - 8 - (k - 1) * 9, 3.8, v > 2000 ? "b" : "a half") })
      o += L(x(md), 74, x(md), base, "a bold") + T(Math.max(x(md), x(me)) + 6, 86, `中位数 ${R(md)}`, "hand a", "start") + L(x(me), 50, x(me), base, "b bold") + T(x(me) + 6, 62, `平均 ${R(me)}`, "hand b", "start")
    }
    return plot(w, H, o, "这一步的图")
  }
  const steps = [
    { f: `x = μ + 运气`, s: `每题的时间，是平均再加一点运气。运气的散布叫标准差 σ，${you}这一种是 ${R(r.sSame)} 毫秒。` },
    { f: `平均数的方差 = ${frac("σ²", "n")}`, s: `${na} 题平均下来，运气互相抵消。平均数只晃 σ ÷ √${na} = ${R(r.sSame / Math.sqrt(na))} 毫秒。` },
    { f: `SE = ${root(`${frac("σ₁²", "n₁")} + ${frac("σ₂²", "n₂")}`)}`, s: "两个平均数相减，两边的晃动不会抵消，方差要相加。这个 SE 就是差值的标准误。" },
    { f: `SE = ${root(`${frac(R(r.sSame) + "²", na)} + ${frac(R(r.sDiff) + "²", nb)}`)} = ${R(se)}`, s: `代进${own ? "你的" : "示意的"}数。左右各走 1.96 个 SE，得到 ${R(r.gap - 1.96 * se)} 到 ${R(r.gap + 1.96 * se)}。前面用重抽算的是 ${R(r.lo)} 到 ${R(r.hi)}。` },
    { f: `方向反了的可能 = Φ(−差 ÷ SE)`, s: "拖一拖。题数一少，连谁快谁慢都容易看反。", side: `<label class="slide">每种题数 <output id="o-n">48</output><input id="s-n" type="range" min="4" max="200" step="4" value="48"></label><label class="slide">真的差几毫秒 <output id="o-d">50</output><input id="s-d" type="range" min="0" max="120" step="5" value="50"></label>` },
    { f: `平均数怕走神，中位数不怕`, s: "反应时右边总有长尾巴。放进一题走神的，看哪条线被拖走。", side: `<button type="button" id="odd">放进一题 2600 毫秒</button>` },
  ]
  host.innerHTML = `<h2>为什么要做 96 题</h2>${own ? "" : '<p class="mark">还没有你的数据，先用示意的</p>'}<div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure })
  $("#s-n", host).oninput = (e) => { n = +e.target.value; $("#o-n", host).textContent = n; redraw() }
  $("#s-d", host).oninput = (e) => { d = +e.target.value; $("#o-d", host).textContent = d; redraw() }
  $("#odd", host).onclick = (e) => { odd = !odd; e.target.textContent = odd ? "拿走它" : "放进一题 2600 毫秒"; redraw() }
  exercise($("#ex", host), { q: "想让区间缩到一半宽，题数要变成原来的几倍？", unit: "倍", ok: (v) => v === 4, right: "SE 跟着 1 ÷ √n 走，要减半，n 得乘 4。", wrong: "想想 SE 里的 n 在根号下面。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>三千多人重做，还在</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("ok")}<div><p>${tag("data")} 1935 年，100 个人连说 100 个颜色：平常 63 秒，字来打架时 110 秒。</p><p>2016 年，21 组共 3279 人重做，效应还在，各组大小差不多。</p></div></div><p class="note">两行的做法和算分不一样，不能说效应变小了一半。</p><h3>稳，却不适合拿来给人排名</h3><div class="wide" id="twice"></div><p class="lead">稳的是平均。人和人慢得差不多，隔几周再测，名次就会乱：两次的一致程度只有 0.60 和 0.66，1 才是完全一致。</p>${fold("来源", `<ul class="src"><li>Stroop 1935，实验二。读了原文的数字。</li><li>Verhaeghen 和 De Meersman 1998，综合很多研究，这里用年轻人那一组：2.04，区间 1.90 到 2.18。转引自下一篇。</li><li>Ebersole 等 2016（Many Labs 3），20 个大学和 1 个网上平台：0.88，区间 0.84 到 0.92。</li><li>Hedge、Powell 和 Sumner 2018，两次测量的一致程度。区间很宽，约 0.3 到 0.8。</li><li>MacLeod 的综述，讲各种解释对在哪、错在哪。</li></ul>`)}`
  chart($("#ev", host), ctx, (w) => {
    const l = 14, x = (v) => l + 6 + (v / 2.4) * (w - l - 26), row = (y, name, m, lo, hi, c) => T(x(0) + 12, y - 14, name, "hand m " + c, "start") + L(x(lo), y + 6, x(hi), y + 6, c + " fat") + D(x(m), y + 6, 6, c) + (x(hi) < w - 60 ? T(x(hi) + 10, y + 12, m.toFixed(2), "hand " + c, "start") : T(x(m), y - 8, m.toFixed(2), "hand " + c))
    return plot(w, 178, L(l, 146, w - 14, 146) + [0, 0.5, 1, 1.5, 2].map((v) => L(x(v), 146, x(v), 151) + T(x(v), 168, v, "soft")).join("") + L(x(0), 14, x(0), 146, "soft dash") + row(40, "早年的研究合起来，1998", 2.04, 1.9, 2.18, "a") + row(100, "重做，2016", 0.88, 0.84, 0.92, "b") + T(w - 14, 134, "效应大小 d", "soft", "end"), "早年的研究合起来效应 2.04，2016 年重做 0.88，都离零很远")
  })
  chart($("#twice", host), ctx, (w) => {
    const g = rng(5), W = Math.min(w, 520), x0 = (w - W) / 2, mid = 26, pts = Array.from({ length: 13 }, () => { const c = g.norm(); return [0.63 ** 0.5 * c + 0.37 ** 0.5 * g.norm(), 0.63 ** 0.5 * c + 0.37 ** 0.5 * g.norm()] }), X = (v) => x0 + W / 2 + clamp(v, -2.4, 2.4) * (W / 5.6)
    let o = T(x0, mid + 4, "第一次", "hand", "start") + T(x0, 128, "第二次", "hand", "start")
    pts.forEach(([a, b], i) => { const c = i % 3 === 0 ? "b" : "soft"; o += L(X(a) + 20, mid, X(b) + 20, 124, c) + D(X(a) + 20, mid, 4.5, c) + D(X(b) + 20, 124, 4.5, c) })
    return plot(w, 162, o + T(x0 + 90, 154, "慢得少", "soft") + T(x0 + W - 40, 154, "慢得多", "soft") + T(x0 + W / 2 + 20, 154, "一条线是一个人，示意图", "soft"), "同一批人测两次，名次会交叉。示意图")
  })
}

export default {
  id: "stroop",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "要专心看的时候，先把字拿开", art: (p) => { p.wash(block(60, 34, 170, 100), "a"); p.ink(rect(58, 32, 174, 104)); p.ink(curve([84, 112], [116, 70], [146, 96], [178, 54], [208, 74]), "a bold"); p.ink(line(74, 156, 216, 156), "soft dash"); p.ink(arrow([240, 156], [290, 160], [330, 190]), "b bold"); p.ink(rect(338, 172, 84, 46) + line(350, 188, 408, 188) + line(350, 203, 392, 203), "b") }, text: "看图、看示范、听人说话时，旁边的字幕和弹幕会自己钻进来。今天试一次：关掉它，再看一遍同一段。", note: "这是从实验往外推的，没有单独查过证据。", ask: "为什么每种题要做 48 道，8 道不够？", ans: "每题都带着运气。差值的标准误跟着 1 ÷ √n 走，8 道题时，大约两成的次数连谁快谁慢都会看反，48 道时只剩百分之几。" },
}
