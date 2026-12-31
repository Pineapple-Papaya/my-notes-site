// 越不懂的人越自信？
import { LOGIC, quarters } from "./seeing.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { shuffle } from "./bench.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, when } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "sure")

// ---------- 1 先做 ----------
function step1(host, ctx) {
  const order = shuffle(LOGIC.map((_, i) => i)), got = Array(20).fill(null)
  const start = () => {
    host.innerHTML = `<h2>交卷的时候，你心里有数吗？</h2><div class="wide">${draw(480, 180, (p) => { p.wash(block(84, 40, 96, 118), "s"); p.ink(rect(84, 40, 96, 118) + [62, 84, 106, 128].map((y) => line(100, y, 162, y)).join("")); man(p, 250, 160, 104, "b bold"); p.ink(oval(362, 62, 58, 32) + oval(300, 88, 6) + oval(286, 98, 3), "b"); p.text(362, 70, "对了几道？", "m b"); p.ink(line(50, 162, 430, 162), "soft") }, { cls: "go", label: "交卷的人在想自己对了几道" })}</div><p class="lead">20 道小推理。只按题里说的来想，不管它是不是真的。做完先不给答案，请你猜自己对了几道。</p><div class="row mid"><button type="button" class="main" id="go">开始，约 5 分钟</button></div>`
    $("#go", host).onclick = () => ask(0)
  }
  const ask = (k) => {
    const q = LOGIC[order[k]]
    host.innerHTML = `<p class="purse">${k + 1} / 20</p><div class="card said big2"><p>${q.say}</p><p><b>那么：${q.so}</b></p></div><div class="row mid tall"><button type="button" data-a="1">一定对</button><button type="button" data-a="0">不一定</button></div>`
    $$("[data-a]", host).forEach((b) => (b.onclick = () => { got[order[k]] = +b.dataset.a; k < 19 ? ask(k + 1) : guess() }))
    if (k) $("[data-a]", host).focus({ preventScroll: true })
  }
  const guess = () => {
    host.innerHTML = `<h2>你觉得自己对了几道？</h2><div class="gauge"><label for="g">瞎猜大约也能对 10 道</label><input id="g" type="range" min="0" max="20" step="1" value="10"><p><span>0</span><output>拖一拖</output><span>20</span></p></div><div class="row mid"><button type="button" class="main" id="ok" disabled>看答案</button></div>`
    const s = $("#g", host), set = () => { $("output", host).textContent = s.value + " 道"; $("#ok", host).disabled = false }
    s.oninput = set; s.onclick = set; s.focus({ preventScroll: true })
    $("#ok", host).onclick = () => { addRun(S, save, { id: "sure", at: new Date().toISOString(), got, est: +s.value }); ctx.go(2) }
  }
  start()
}

// ---------- 2 你的结果 ----------
const famous = (w) => { // 四组人：真的名次和自己估的
  const H = 250, l = 46, r = w - 16, b = 200, y = (v) => 16 + (1 - v / 100) * (b - 16), x = (i) => l + 24 + (i / 3) * (r - l - 60)
  return plot(w, H, L(l, 12, l, b) + L(l, b, r, b) + [0, 50, 100].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + P([0, 1, 2, 3].map((i) => [x(i), y(12.5 + 25 * i)]), "a bold") + [0, 1, 2, 3].map((i) => D(x(i), y(12.5 + 25 * i), 5, "a") + T(x(i), b + 24, ["最低", "较低", "较高", "最高"][i], "")).join("") + D(x(0), y(62), 8, "b") + T(x(0) + 16, y(62) - 8, "自己估第 62", "hand b", "start") + T(x(0) + 16, y(12) + 6, "其实第 12", "hand a", "start") + T(r, 244, "按成绩分成四组", "soft", "end"), "最低一组其实排第 12，自己估第 62")
}
function step2(host, ctx) {
  const r = runs().at(-1)
  const right = r ? r.got.filter((a, i) => a === LOGIC[i].ok).length : 0, d = r ? r.est - right : 0
  host.innerHTML = `<h2>${!r ? "最有名的一张图，1999 年" : d === 0 ? `你估 ${r.est} 道，正好对 ${right} 道` : `你估 ${r.est} 道，其实对了 ${right} 道`}</h2>${r ? `<div class="tiles20" role="img" aria-label="20 道里对了 ${right} 道">${r.got.map((a, i) => `<i class="${a === LOGIC[i].ok ? "" : "no"}">${i + 1}</i>`).join("")}</div><p class="lead">${Math.abs(d) <= 1 ? "估得很准。" : d > 0 ? `多估了 ${d} 道。` : `少估了 ${-d} 道。`}20 道题里运气占不少，差两三道很平常。这里没有别人的成绩，所以不给你排名。</p>${right < 20 ? fold("看看错的那几道", `<ul class="src">${r.got.map((a, i) => (a === LOGIC[i].ok ? "" : `<li><b>${LOGIC[i].say}那么：${LOGIC[i].so}</b><br>${LOGIC[i].ok ? "一定对" : "不一定"}。${LOGIC[i].why}</li>`)).join("")}</ul>`) : ""}<h3>最有名的一张图，1999 年</h3>` : ""}<div class="wide" id="kd"></div><p class="lead">${tag("data")} 大学生做题，按成绩分四组。最低的一组其实排在第 12，自己以为排第 62。「越不懂的人越自信」就从这里来的。</p><div class="row mid"><button type="button" class="plain" id="redo">${r ? "再做一次" : "先去做 20 道"}</button></div>`
  chart($("#kd", host), ctx, famous)
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const pts = Array.from({ length: 7 }, (_, i) => i)
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：看不出自己错，或者人人都估不准">
  ${part("mid", (p) => p.ink(line(240, 30, 240, 258), "soft dash"))}
  ${part("sh1", (p) => { p.wash(block(26, 50, 78, 104), "s"); p.ink(rect(26, 50, 78, 104)); })}${part("sh2", (p) => { p.wash(block(134, 50, 78, 104), "s"); p.ink(rect(134, 50, 78, 104)) })}
  ${part("m1", (p) => { [66, 84, 102, 120, 138].forEach((y, i) => p.ink(line(38, y, 72, y) + (i % 2 ? line(82, y - 6, 94, y + 6) + line(94, y - 6, 82, y + 6) : poly([81, y], [86, y + 6], [95, y - 7])), i % 2 ? "b" : "a")) })}
  ${part("m2", (p) => { [66, 84, 102, 120, 138].forEach((y) => p.ink(line(146, y, 180, y) + poly([189, y], [194, y + 6], [203, y - 7]), "soft")) })}
  ${part("p1", (p) => man(p, 65, 250, 76, "a bold"))}${part("p2", (p) => man(p, 173, 250, 76, "b bold"))}
  <text class="m a" id="n1" x="65" y="42">知道哪道错</text><text class="m b" id="n2" x="173" y="42">觉得全对</text>
  ${part("ax", (p) => p.ink(line(276, 60, 276, 226) + line(276, 226, 456, 226)))}
  <path id="lr" class="ink a bold" d="M286 216L446 74"/><path id="lg" class="ink b bold" d=""/>
  ${pts.map((i) => `<circle id="q${i}" class="pt b" r="6"/>`).join("")}
  <text class="m a" id="tA" x="120" y="286">不懂，就看不出错</text><text class="m b" id="tB" x="362" y="286">人人都估不准</text></svg>`
}
const JIT = [34, -26, 30, -34, 26, -30, 12]
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const L1 = fade(t, 0.4), dim = 1 - 0.65 * mix(t, 11, 12) * (1 - mix(t, 24, 25))
  ;["sh1", "p1"].forEach((k) => put(q, k, 0, 0, L1 * dim)); ["sh2", "p2"].forEach((k) => put(q, k, 0, 0, L1 * dim))
  put(q, "m1", 0, 0, fade(t, 3) * dim); put(q, "n1", 0, 0, fade(t, 3) * dim); put(q, "m2", 0, 0, fade(t, 6) * dim); put(q, "n2", 0, 0, fade(t, 6) * dim); put(q, "tA", 0, 0, fade(t, 6.6) * dim)
  put(q, "mid", 0, 0, fade(t, 11.4)); put(q, "ax", 0, 0, fade(t, 11.4)); q("#lr").setAttribute("opacity", fade(t, 12))
  const noise = mix(t, 14, 15.6), flat = mix(t, 17, 19), up = mix(t, 19.6, 21)
  for (let i = 0; i < 7; i++) { const u = i / 6, x = 290 + u * 152, real = 212 - u * 134, mid = 145, y = real + (mid - real) * 0.6 * flat - 26 * up + JIT[i] * noise * (1 - 0.7 * flat); const c = q("#q" + i); c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1)); c.setAttribute("opacity", fade(t, 13).toFixed(3)) }
  const e = (u) => { const real = 212 - u * 134; return real + (145 - real) * 0.6 * flat - 26 * up }
  q("#lg").setAttribute("d", `M290 ${e(0).toFixed(1)}L442 ${e(1).toFixed(1)}`); q("#lg").setAttribute("opacity", fade(t, 17))
  put(q, "tB", 0, 0, fade(t, 14))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>同一张图，两种来历</h2><div id="film"></div>`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "两个人都交了卷，左边这位懂，右边这位不太懂。" }, { t: 3, cap: "第一种解释：懂的人知道哪道错了。不懂的人连错在哪儿也看不出，所以觉得全对。" }, { t: 11, cap: "第二种解释：谁都估不准。绿线是真名次，自己估的在旁边乱跳。" }, { t: 17, cap: "估不准的人，答案都往中间缩，再加上人人把自己抬高一点。图就画出来了，不用说谁更看不清。" }, { t: 24, cap: "怎么分？别只比总分。一道一道问：这题你觉得对吗？看成绩差的人是不是更分不清。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let sc = 0.8, gu = 0.5, sh = 0.4
  const plotQ = (w, q, cap) => { const H = 286, l = 46, r = w - 16, b = 206, y = (v) => 16 + (1 - v / 100) * (b - 16), x = (i) => l + 24 + (i / 3) * (r - l - 60); return plot(w, H, L(l, 12, l, b) + L(l, b, r, b) + [0, 50, 100].map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + P(q.map((z, i) => [x(i), y(z.real)]), "a bold") + P(q.map((z, i) => [x(i), y(z.own)]), "b bold") + q.map((z, i) => D(x(i), y(z.real), 4.5, "a") + D(x(i), y(z.own), 5.5, "b") + T(x(i), b + 24, ["最低", "较低", "较高", "最高"][i], "")).join("") + T(x(0) + 12, y(q[0].own) - 26, `自估第 ${Math.round(q[0].own)}`, "hand b", "start") + T(w / 2, 266, cap, "soft"), `最低组自估第 ${Math.round(q[0].own)}，最高组第 ${Math.round(q[3].own)}`) }
  const sim = () => quarters({ score: sc, guess: gu, shift: sh, n: 8000 })
  const bic = (w) => rows(w, [{ name: "语法题，3515 人", v: 28.8, c: "b", say: "好 29 分" }, { name: "推理题，3543 人", v: 48.7, c: "b", say: "好 49 分" }], { max: 60, ticks: [0, 10, 60], show: (v) => v, label: "「越差越分不清」这个模型，语法题好 29 分，推理题好 49 分" })
  const both = (w) => plotQ(w, quarters({ n: 8000 }), "橙线怎么来的，两边都认；认的是不同的份")
  const figure = (w, i) => (i === 0 ? plotQ(w, quarters({ score: 1, guess: 1, shift: 0, n: 8000 }), "人人估得准，两条线叠在一起") : i === 1 ? plotQ(w, quarters({ score: 1, guess: gu, shift: 0, n: 8000 }), "只加「估不准」") : i === 2 ? plotQ(w, quarters({ score: sc, guess: gu, shift: 0, n: 8000 }), "再加「成绩有运气」") : i === 3 ? plotQ(w, sim(), "再加「人人抬高一点」") : i === 4 ? plotQ(w, quarters({ n: 8000 }), "没有一个人比别人更看不清") : i === 5 ? bic(w) : both(w))
  const steps = [
    { f: "自估 = 真本事", s: "先造一群人，每人有一份真本事。人人都有自知之明，自估的线就压在真名次上。" },
    { f: "自估 = ρ × 真本事 + 看走眼", s: "现在让大家看走眼，每个人看走眼的程度一模一样。橙线立刻往中间倒。", side: slide("gu", "自估有多准 ρ", 0, 100, 5, 50, "0.50") },
    { f: "成绩 = 0.8 × 真本事 + 运气", s: "最低的一组里，有些人只是那天倒霉。下次再考会往中间回去，这叫向平均回归。", side: slide("sc", "成绩有多准", 30, 100, 5, 80, "0.80") },
    { f: "自估再 + 0.4", s: "人人把自己抬高一样多，橙线整条往上走。最低组看着离谱，最高组反而看着谦虚。", side: slide("sh", "人人抬高多少", 0, 100, 5, 40, "0.40") },
    { f: "最低组第 47，最高组第 75", s: `${tag("math")} 名图的样子有了，可是程序里没有写过「越不懂越自信」。所以光凭这张图，证明不了那句话。` },
    { f: "再看一道一道的判断", s: `${tag("data")} 2021 年，七千多人重做。一个模型说人人分辨对错的本事一样，另一个说成绩越差越分不清。扣掉多用的参数，两次都是后一个更合。相差 10 分就算很明显。` },
    { f: "现在还在争什么", s: `${tag("open")} 一边说整件事是数字的把戏，2022 年还有人只用「分数有上下限」就画出了这张图。另一边说把戏扣掉以后，还剩一层真的。争的是剩下的那层有多大。` },
  ]
  host.innerHTML = `<h2>不写那句话，也能画出那张图</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure }), two = (v) => (v / 100).toFixed(2)
  drag(host, "gu", (v) => { gu = v / 100; redraw() }, two); drag(host, "sc", (v) => { sc = v / 100; redraw() }, two); drag(host, "sh", (v) => { sh = v / 100; redraw() }, two)
  exercise($("#ex", host), { q: "ρ = 0.5。一群人的真本事都比平均低 2 个标准差，他们自估平均低几个标准差？", unit: "个", ok: (v) => Math.abs(v) === 1, right: "0.5 × 2 = 1。估得不准，就往中间缩了一半。", wrong: "自估的平均是 ρ 乘真本事，看走眼的部分平均是 0。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>图做得出来，话要改一改</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("redo")}<div><p>${tag("data")} 2021 年重做，语法题 3515 人、推理题 3543 人，都是 20 道。总体多估 1 到 2 道，成绩最低的人多估得最厉害。</p><p>流行的说法是「越不懂的人越自信」。图里不是这样：最低组估自己第 62，还是不如高分组估得高。</p></div></div><p class="lead">改成这样更对：越不懂的人，离实际越远。其中一部分是数字的把戏，一部分是他真的分不清哪题错了。</p>${src(["Kruger 和 Dunning 1999。第 12 和第 62 转引自百科条目，没有读到原文。", "Jansen、Rafferty 和 Griffiths 2021，读了全文。两个模型的 BIC 相差 28.8 和 48.7。", "Magnus 和 Peresetsky 2022，665 个大学生，读了全文的大部分。", "造人的那张图是这里自己写的程序，每条线 8000 个假人。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "语法题，实际", v: 10.17, c: "a", say: "10.2 道" }, { name: "语法题，自己估", v: 12.49, c: "b", say: "12.5 道" }, { name: "推理题，实际", v: 9.45, c: "a", say: "9.5 道" }, { name: "推理题，自己估", v: 10.86, c: "b", say: "10.9 道" }], { max: 20, ticks: [0, 5, 10, 15, 20], show: (v) => v, gap: 50, label: "语法题实际 10.2 自估 12.5，推理题实际 9.5 自估 10.9" }))
}

export default {
  id: "sure",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "别问自己懂没懂，做五道题对答案", art: (p) => { p.ink(oval(112, 78, 80, 38) + oval(150, 124, 6) + oval(158, 138, 3), "soft"); p.text(112, 86, "我应该懂了", "m soft"); p.ink(line(60, 50, 166, 108), "b bold"); man(p, 190, 212, 86, "b bold"); p.ink(arrow([222, 150], [262, 138], [298, 142]), "bold"); p.wash(block(312, 52, 110, 150), "a"); p.ink(rect(311, 51, 112, 152), "a bold"); [78, 104, 130, 156, 182].forEach((y, i) => p.ink(line(326, y, 378, y) + (i === 3 ? line(392, y - 7, 406, y + 7) + line(406, y - 7, 392, y + 7) : poly([390, y], [396, y + 7], [408, y - 8])), i === 3 ? "b bold" : "a")) }, text: "看完一章，心里的「懂了」靠不住，懂的人和不懂的人都靠不住。合上书，做五道有答案的题，一道一道对，比怎么回想都准。", note: "估不准是量出来的，做五道题这个办法是推出来的。", ask: "只看「最低组自估第 62」那张图，为什么还不能说越不懂的人越看不清自己？", ans: "人人看走眼一样多，再人人抬高一点，也会画出同样的图。要一道一道比，看成绩差的人是不是更分不清哪题对。" },
}
