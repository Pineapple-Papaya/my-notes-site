// 是因为穷吗
import { HR, homes, across, within, biasOf, seOf, wide } from "./cause.js"
import { part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "poor" && r.a?.length === 3)
const YEAR = [11.05, 6.04, 3.6, 2.86, 1.77] // 一千个人里一年几个，从最紧到最宽裕
const PICK = ["手头紧，把人推了过去", "那些家里还有别的事", "光看这个还说不准"], SHOW = [0, 1, 3]
const lg = Math.log, times = (list, w, extra = {}) => rows(w, list.map((q, i) => ({ name: q.name, v: lg(q.v), lo: lg(q.lo), hi: lg(q.hi), c: q.c ?? (q.lo > 1 ? "b" : "a"), say: `${q.v} 倍` })), { min: lg(0.4), max: lg(12), ticks: [lg(0.5), 0, lg(2), lg(4), lg(8)], show: (v) => String(+Math.exp(v).toFixed(1)), axis: "最紧的比最宽裕的，几倍", label: list.map((q) => `${q.name} ${q.v} 倍`).join("；"), ...extra })
const bars = (w) => { const l = 14, W = w - 70, m = 12; return plot(w, 5 * 46 + 36, YEAR.map((v, i) => { const y = 26 + i * 46; return T(l, y - 6, ["最紧的五分之一", "第二份", "第三份", "第四份", "最宽裕的五分之一"][i], "hand", "start") + `<rect class="bar ${i ? "a" : "b"}" x="${l}" y="${y}" width="${((W * v) / m).toFixed(1)}" height="16"/>` + T(l + (W * v) / m + 8, y + 14, v.toFixed(1), "hand " + (i ? "a" : "b"), "start") }).join("") + T(w - 14, 5 * 46 + 26, "一千个人里，一年几个", "soft", "end"), `一千个人里一年：${YEAR.join("、")}`) }

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { a: [] }
  const ask = (focus) => {
    const k = now.a.length, say = ["按小时候家里的钱，把孩子分成五份。最紧的那份，后来因为动手伤人被判的，是最宽裕那份的 6.8 倍。", "先把父母读了多少书、多大年纪、有没有生病都扣掉，再比一次。", "再换一种比法：只在同一家的亲兄弟姐妹里比。一个长在手头紧的那几年，一个长在宽裕的那几年。"][k]
    host.innerHTML = `<h2 tabindex="-1">${["小时候家里穷，后来就更容易犯事？", "翻开第二张：掉到了 3.9 倍", "翻开第三张：差别不见了"][k]}</h2><p class="lead">${say}</p><div class="wide" id="c"></div>${k ? "" : '<p class="note">瑞典，52 万多人，被判过的才算。先看清楚：就算是最紧的那一份，一年里一千个人也有 989 个没有。</p>'}<h3>到这一张为止，你怎么想？</h3><div class="row mid tall">${PICK.map((x, i) => `<button type="button" data-p="${i}">${x}</button>`).join("")}</div><p class="mark">第 ${k + 1} 张，一共 3 张</p>`
    chart($("#c", host), ctx, k ? (w) => times(SHOW.slice(0, k + 1).map((i) => HR[i]), w) : bars)
    $$("[data-p]", host).forEach((b) => (b.onclick = () => { now.a.push(+b.dataset.p); if (now.a.length < 3) return ask(true); addRun(S, save, { id: "poor", at: new Date().toISOString(), a: now.a }); now = null; ctx.go(2) }))
    if (focus) { $("h2", host).focus({ preventScroll: true }); scrollTo(0, 0) }
  }
  ask()
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), same = g && new Set(g.a).size === 1
  host.innerHTML = `<h2>${!g ? "6.8 倍，一步一步掉到 1 倍" : same ? "三张翻完，你的想法没有变" : "三张翻完，你改了想法"}</h2>${g ? `<ol class="trio9">${g.a.map((x, i) => `<li><b class="${i === 2 ? "a" : "b"}">${["6.8", "3.9", "0.95"][i]} 倍</b><br>${PICK[x]}</li>`).join("")}</ol>` : ""}<div class="wide" id="c"></div><p class="lead">${tag("data")} 每扣掉一样，差别就小一截。橙的还看得出差别，绿的已经看不出了：横线盖住了 1。</p><p class="lead">最后一条的线特别长，从 0.44 到 2.03。它说的是「没看见差别」，不是「证明了没有差别」。</p><p class="lead">这一题不是说穷不要紧。是说光看第一张图，还不知道该先帮哪一样。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再翻一次" : "先去翻三张图"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => times(HR, w))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "poor"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const pill = (p, x, y, w, s, c) => { p.wash(block(x - w / 2, y - 24, w, 46), c); p.ink(rect(x - w / 2, y - 24, w, 46), c + " bold"); p.text(x, y + 8, s, "m " + c) }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="一种解释：手头紧把人推过去。另一种：家里还有别的事，两样都是它带来的">
  ${part("a", (p) => pill(p, 110, 170, 130, "手头紧", "a"))}${part("b", (p) => pill(p, 370, 170, 130, "犯了事", "b"))}${part("ab", (p) => p.ink(arrow([184, 170], [296, 170]), "b fat"))}
  ${part("c", (p) => pill(p, 240, 56, 180, "家里别的事", "s"))}${part("ca", (p) => p.ink(arrow([190, 84], [128, 138]), "bold"))}${part("cb", (p) => p.ink(arrow([290, 84], [352, 138]), "bold"))}${part("x", (p) => p.ink(line(222, 152, 258, 188) + line(258, 152, 222, 188), "soft bold"))}
  ${part("home", (p) => { p.ink(poly([70, 120], [240, 40], [410, 120]), "bold"); p.ink(rect(96, 120, 288, 130), "bold"); man(p, 170, 248, 82, "a bold"); man(p, 310, 248, 82, "b bold") })}${part("t1", (p) => { p.text(170, 152, "紧的那几年", "m a"); p.text(310, 152, "宽裕的几年", "m b") })}<text class="m" id="k" x="240" y="284"></text></svg>`
function pose(t, q) {
  const A = fade(t, 0, 0.6, 17.4), B = fade(t, 8.8, 9.4, 17.4), C = fade(t, 18.2, 18.8)
  put(q, "a", 0, 0, A); put(q, "b", 0, 0, A); put(q, "ab", 0, 0, fade(t, 2, 2.6, 13)); put(q, "c", 0, 0, B); put(q, "ca", 0, 0, B * fade(t, 10.4, 11)); put(q, "cb", 0, 0, B * fade(t, 11.8, 12.4)); put(q, "x", 0, 0, fade(t, 14, 14.6, 17.4)); put(q, "home", 0, 0, C); put(q, "t1", 0, 0, fade(t, 20, 20.6))
  q("#k").textContent = t > 21 ? "同一对父母，同一个家" : t > 14.6 && t < 17.4 ? "中间这支箭，可能根本不在" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是手头紧，还是家里还有别的事？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>别的事太多，一样一样扣不完：父母生病、常搬家、住的地方。所以换个办法，让两个人别的都差不多，只有钱不一样。</p><p>亲兄弟姐妹就是这样。家里的钱有起有落，大的长在紧的几年，小的长在宽裕的几年。要是钱自己在推，大的就该更容易犯事。</p><p>${tag("data")} 瑞典有 3195 个人，家里兄弟姐妹的结果不一样，又经历了不一样的钱。这里头没看见差别。</p>`)}`
  player($("#film", host), ctx, { dur: 25, svg: film(), tick: pose, marks: [{ t: 0, cap: "第一种解释：手头紧，自己就把人推了过去。" }, { t: 8.6, cap: "第二种解释：家里还有别的事。它让手头变紧，也让孩子更容易犯事。" }, { t: 18, cap: "怎么分？找同一家的两个孩子，只有钱不一样。" }] })
}

// ---------- 4 再深一层 ----------
const memo = new Map(), keep = (o) => { const k = JSON.stringify(o); if (!memo.has(k)) { const d = homes({ ...o, n: 40000 }); memo.set(k, [across(d), within(d)]) } return memo.get(k) }
function step4(host, ctx) {
  let push = 0.8, cash = 0.3, more = 1, fam = 0.4
  const duel = (v, foot, label) => (w) => { const l = 14, W = w - 70, m = 1.7; return plot(w, 206, [["所有人放一起比", v[0], "b"], ["只在一家里比", v[1], "a"]].map(([n, x, c], i) => T(l, 24 + i * 60, n, "hand", "start") + `<rect class="bar off" x="${l}" y="${33 + i * 60}" width="${W}" height="22"/><rect class="bar ${c}" x="${l}" y="${33 + i * 60}" width="${Math.max(2, (W * Math.max(0, x)) / m).toFixed(1)}" height="22"/>` + T(l + W + 8, 50 + i * 60, Math.abs(x).toFixed(2), "hand " + c, "start")).join("") + T(w / 2, 180, foot, "hand"), `${label}：放一起 ${v[0].toFixed(2)}，一家里 ${Math.abs(v[1]).toFixed(2)}`) }
  const third = (w) => duel(keep({ push }), "钱自己的作用：0", `别的事推 ${push.toFixed(1)}`)(w)
  const real = (w) => duel(keep({ cash }), `钱自己的作用：${cash.toFixed(1)}`, `钱推 ${cash.toFixed(1)}`)(w)
  const span = (w) => { const [lo, hi] = wide(seOf(0.44, 2.03), more), l = 20, r = w - 20, a = lg(0.4), b = lg(2.5), x = (v) => l + ((lg(v) - a) / (b - a)) * (r - l); return plot(w, 230, T(w / 2, 26, `能比的人：${3195 * more} 个`, "hand") + L(l, 120, r, 120) + L(x(1), 50, x(1), 128, "dash") + [0.5, 1, 2].map((v) => T(x(v), 146, v, "soft")).join("") + L(x(0.945 * lo), 80, x(0.945 * hi), 80, "a fat9") + D(x(0.95), 80, 8, "a") + T(w / 2, 186, `${(0.945 * lo).toFixed(2)} 到 ${(0.945 * hi).toFixed(2)} 倍`, "hand xl a") + T(w / 2, 218, 0.945 * hi > 1.5 ? "多出一半也藏得住" : "小一点的差别才藏得住", "hand"), `${more} 倍的人：${(0.945 * lo).toFixed(2)} 到 ${(0.945 * hi).toFixed(2)}`) }
  const lost = (w) => duel(keep({ push: 0, fam }), `钱先改了全家：${fam.toFixed(1)}`, `全家一起 ${fam.toFixed(1)}`)(w)
  const land = (w) => times([{ name: "芬兰，所有人放一起", v: 1.3, lo: 1.28, hi: 1.32 }, { name: "芬兰，只在一家里比", v: 1, lo: 1, hi: 1.01 }], w, { min: lg(0.8), max: lg(1.6), ticks: [0, lg(1.25), lg(1.5)], show: (v) => String(+Math.exp(v).toFixed(2)), axis: "每少 15000 美元，几倍", label: "芬兰放一起 1.3 倍，一家里 1 倍" })
  const prize = (w) => rows(w, [{ name: "中奖以后，被判的多了几个百分点", v: 0.28, lo: -0.15, hi: 0.71, c: "a", say: "" }], { min: -1, max: 1, ticks: [-1, 0, 1], show: String, axis: "正的是变多", label: "中奖以后 0.28 个百分点，区间 −0.15 到 0.71" })
  const figs = [third, real, span, lost, land, prize]
  const steps = [
    { f: "钱一点没做坏事，也会看着像它", s: `${tag("math")} 编一个世界：钱自己的作用是 0，全是「家里别的事」在推。所有人放一起比，照样比出一个差别。只在一家里比，它就没了，因为别的事两个孩子都有。`, side: slide("push", "别的事推得多用力", 0, 1.5, 0.1, 0.8, "0.8") },
    { f: "要是钱真的在推呢？", s: `${tag("math")} 换一个世界，让钱自己也推一把。这时在一家里比，正好把钱那一份量了出来。放一起比的数总是更大，多出来的就是别的事那一份。`, side: slide("cash", "钱自己推多少", 0, 0.8, 0.1, 0.3, "0.3") },
    { f: "「没看见」不等于「没有」", s: `${tag("math")} 能拿来比的，只有兄弟姐妹结果不一样的那 3195 个人，所以线从 0.44 拉到 2.03。真有多出一半的差别，也可能藏在里面。人要多到十倍，才能收得紧。`, side: slide("more", "人多到几倍", 1, 20, 1, 1, "1 倍") },
    { f: "只在一家里比，也会漏东西", s: `${tag("open")} 钱少，可能让全家搬到差一点的地方，两个孩子一起受影响。这是钱的作用，可是在一家里比，看不见。${tag("data")} 2022 年有人写信这样提醒：最多只能说没看见「直接」的那一份。`, side: slide("fam", "钱先改了全家多少", 0, 0.8, 0.1, 0.4, "0.4") },
    { f: "换一个国家，再比一次", s: `${tag("data")} 芬兰，65 万人。放一起比，家里每少 15000 美元，因为动手伤人被抓的多三成。只在亲兄弟姐妹里比，差别又没了，这回的线很短。` },
    { f: "现在还不清楚的", s: `${tag("data")} 瑞典 28 万个买彩票的人，中了大约 100 万克朗，后来七年里被判的没有变少。${tag("open")} 可是这几项都在福利好的地方，比的也多是「一时手头紧」，不是「一直穷」。换到别处会怎样，不知道。` },
  ]
  host.innerHTML = `<h2>差几倍，先问两边还有什么不一样</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) }), one = (v) => v.toFixed(1)
  drag(host, "push", (v) => { push = v; redraw() }, one); drag(host, "cash", (v) => { cash = v; redraw() }, one); drag(host, "more", (v) => { more = v; redraw() }, (v) => v + " 倍"); drag(host, "fam", (v) => { fam = v; redraw() }, one)
  exercise($("#ex", host), { q: "最紧的那份，一千个人里一年有 11 个被判；最宽裕的那份是 1.8 个。最紧的那份里，这一年没有被判的占百分之几？", unit: "%", ok: (v) => Math.abs(v - 98.9) < 0.15, right: "1000 − 11 = 989 个，98.9%。差六倍是真的，绝大多数人没有犯事也是真的。", wrong: "不用管几倍，只看最紧的那一千个人里，有几个没有。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>一起出现是真的，原因还不能只写一个</h2><div class="verdict">${stamp("ok")}<div><p><b>「小时候家里越紧，后来被判的越多」</b></p><p>${tag("data")} 瑞典差 6.8 倍，芬兰方向一样。数的是被判和被抓的，不是做过的。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「是钱不够，把人推过去的」</b></p><p>${tag("data")} 只在一家里比，两个国家都没看见。福利少的地方、一直穷的家，还没有这样比过的好数据。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「穷人就是会犯罪」</b></p><p>${tag("data")} 最紧的那一份，一年里一千个人有 989 个没有。一份人的平均，不能贴到一个人身上。</p></div></div>${src(["Sariaslan 等 2014，瑞典，526167 人。读了原文。四个倍数都是最紧的五分之一比最宽裕的五分之一。", "Sariaslan 等 2021，芬兰，650680 人。读了大部分。原文写的是多 15000 美元时 0.77 倍，我倒过来写成少 15000 美元时 1.3 倍；一家里比的数，原文只给了所有结果一起的范围，0.99 到 1.00。", "Ledberg、Rajaleid 和 Modin 2022，提醒「一家里比」会漏掉什么。读了全文。", "Cesarini 等 2023，瑞典买彩票的人。还是工作稿，读了一部分。区间是我用它的误差算的。", "再深一层里的三个世界，是程序编的。"])}`
}

export default {
  id: "poor",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "看到「差几倍」，先问两边还有什么不一样", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); [[70, 60, "a"], [150, 140, "b"]].forEach(([x, h, c]) => { p.wash(block(x, 204 - h, 52, h), c); p.ink(rect(x, 204 - h, 52, h), c + " bold") }); p.text(136, 44, "差 3 倍", "m b"); p.ink(oval(312, 96, 42), "bold"); p.ink(line(342, 126, 380, 166), "fat"); p.text(312, 105, "还有呢？", "m a") }, text: "上补习班的同学，分数高出一截。先别急着报名：上补习班的，是不是本来就更爱学、家里也看得更紧？", note: "差几倍常常是真的。错的是马上给它一个原因。", ask: "只在亲兄弟姐妹里比，差别不见了。为什么还不能说「钱没有用」？", ans: "一是能比的人少，区间从 0.44 到 2.03，不小的差别也藏得住。二是钱可能先改了全家的日子，两个孩子一起受影响，在一家里比就看不见。" },
}
