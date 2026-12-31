// 理想型准不准
import { TRAITS, CARDS, ranks, SAMPLE, sampleFit, couples, sameWay, need } from "./pair.js"
import { draw, part, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man, heart } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, player, derive, exercise, frac, fade, put, slide, drag, src, rows, addRun, pct } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "ideal")
const sheet = (p, x, y, k, c, n = 3) => p.at(x, y, k, () => { p.wash(block(-24, -32, 48, 64), c); p.ink(rect(-25, -33, 50, 66), c + " bold"); for (let i = 0; i < n; i++) { p.ink(rect(-17, -23 + i * 18, 9, 9), c); p.ink(line(-2, -18 + i * 18, 17, -18 + i * 18), c) } })
const shape = [(p, x, y, r, c) => { p.wash(disc(x, y, r), c); p.ink(oval(x, y, r + 0.6), c + " bold") }, (p, x, y, r, c) => { p.wash(block(x - r, y - r, 2 * r, 2 * r), c); p.ink(rect(x - r, y - r, 2 * r, 2 * r), c + " bold") }, (p, x, y, r, c) => { p.wash(`M${x} ${y - r}L${x + r} ${y + r}L${x - r} ${y + r}Z`, c); p.ink(poly([x, y - r - 1], [x + r + 1, y + r], [x - r - 1, y + r], [x, y - r - 1]), c + " bold") }]

// ---------- 1 先做 ----------
function step1(host, ctx) {
  let mine = [], bet = -1
  const pick = () => {
    host.innerHTML = `<h2>你最看重对象的哪五条？</h2><p class="lead">按重要的先后点五下。没想过这件事，就凭感觉挑。选了什么只留在这台机器上。</p><div class="chips" role="group" aria-label="十五条">${CARDS.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="false"><b></b>${c}</button>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" disabled>就这五条</button></div>`
    const show = () => { $$(".chips button", host).forEach((b) => { const k = mine.indexOf(+b.dataset.i); b.setAttribute("aria-pressed", k >= 0); $("b", b).textContent = k >= 0 ? k + 1 : "" }); $("#ok", host).disabled = mine.length !== 5 }
    $$(".chips button", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.i; mine = mine.includes(i) ? mine.filter((x) => x !== i) : mine.length < 5 ? [...mine, i] : mine; show() }))
    $("#ok", host).onclick = guess
  }
  const guess = () => {
    host.innerHTML = `<h2>换个问法：哪一条，真的和「有多喜欢」连得最紧？</h2><p class="lead">请一万人给自己的对象逐条打分，再说有多喜欢他。哪一条分数高，喜欢也跟着高？只押一条。</p><div class="chips" role="group" aria-label="十五条">${CARDS.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="false"><b></b>${c}</button>`).join("")}</div><div class="row mid"><button type="button" class="main" id="ok" disabled>押这条</button></div>`
    $$(".chips button", host).forEach((b) => (b.onclick = () => { bet = +b.dataset.i; $$(".chips button", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#ok", host).disabled = false }))
    $("#ok", host).onclick = () => { addRun(S, save, { id: "ideal", at: new Date().toISOString(), mine, bet }); ctx.go(2) }
    $(".chips button", host).focus({ preventScroll: true })
  }
  pick()
}

// ---------- 2 你的结果 ----------
function step2(host, ctx) {
  const g = runs().at(-1), R = ranks(), k = g ? g.mine.filter((i) => R.real[i] > 5).length : 0
  host.innerHTML = `<h2>${!g ? "嘴上排的，和实际连着的，不是一张单子" : k === 0 ? "你挑的五条，实际也都排在前面" : `你挑的五条，有 ${k} 条实际没排进前五`}</h2><div class="wide" id="me"></div><p class="lead">${tag("data")} 2024 年，43 个国家，一万零三百多人。左边是大家嘴上排的，右边是和「有多喜欢」连得多紧。${g ? `你押的是「${CARDS[g.bet]}」，实际排第 ${R.real[g.bet]}。` : ""}</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再挑一次" : "先去挑五条"}</button></div>${fold("男生和女生差多少", `<p>嘴上说的有差别：男生更看重外表，女生更看重收入和前途。</p><p>可是看实际，外表和喜欢的关系，男生 0.46，女生 0.45；收入和前途，男生 0.27，女生 0.28。两边一样。这里只比了喜欢异性的人。</p>`)}`
  chart($("#me", host), ctx, (w) => { const row = 27, top = 46, H = top + 15 * row + 8, a = Math.max(96, w * 0.27), b = w - a, y = (n) => top + (n - 0.5) * row, on = (i) => g?.mine.includes(i); const order = CARDS.map((_, i) => i).sort((p, q) => (on(p) ? 1 : 0) - (on(q) ? 1 : 0)); return plot(w, H, T(a - 12, 20, "嘴上排的", "hand", "end") + T(b + 12, 20, "实际排的", "hand", "start") + order.map((i) => { const c = on(i) ? "b" : "soft", s = R.say[i], r = R.real[i]; return L(a, y(s), b, y(r), on(i) ? "b bold" : "off") + D(a, y(s), on(i) ? 5.5 : 3.6, c) + D(b, y(r), on(i) ? 5.5 : 3.6, c) + T(a - 12, y(s) + 6, `${CARDS[i]}`, "hand " + c, "end") + T(b + 12, y(r) + 6, `${CARDS[i]}`, "hand " + c, "start") }).join(""), "十五条的两种排名：" + CARDS.map((c, i) => `${c} ${R.say[i]} 到 ${R.real[i]}`).join("，")) })
  $("#redo", host).onclick = () => ctx.go(1)
}

// ---------- 3 怎么回事 ----------
function film() {
  const who = (id, c) => part(id, (p) => man(p, 0, 0, 84, c))
  return `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="两种解释：各找各的菜，或者大家都喜欢同一种人">
  ${[0, 1, 2].map((i) => who("j" + i, "") + part("s" + i, (p) => shape[i](p, 0, 0, 9, "a"))).join("")}
  ${[0, 1, 2].map((i) => who("c" + i, "bold") + part("t" + i, (p) => shape[i](p, 0, 0, 9, "a"))).join("")}
  ${part("halo", (p) => { p.wash(disc(0, -40, 25, 54), "b"); p.ink([[-34, -84, -26, -76], [34, -84, 26, -76], [0, -104, 0, -94]].map((q) => line(...q)).join(""), "b bold") })}
  ${[0, 1, 2].map((i) => part("m" + i, (p) => p.ink(arrow([112, 60 + i * 92], [250, 60 + i * 92], [352, 60 + i * 92]), "a bold")) + part("n" + i, (p) => p.ink(arrow([112, 60 + i * 92], [230, [92, 140, 190][i]], [350, [140, 150, 160][i]]), "b bold"))).join("")}
  <text class="m a" id="nA" x="236" y="24">各找各的菜</text><text class="m b" id="nB" x="236" y="24">大家都喜欢这样的人</text>
  <g id="bars">${[["r1", 82, "原样的作用", ""], ["r2", 152, "减掉大家的平均", "a"], ["r3", 222, "两样一起算，剩给自己的", "a"]].map(([id, y, n, c]) => `<text class="m" x="60" y="${y - 12}" style="text-anchor:start">${n}</text><rect id="${id}" class="bar ${c || "off"}" x="60" y="${y}" width="1" height="26"/><text class="m ${c}" id="v${id}" x="70" y="${y + 20}" style="text-anchor:start"></text>`).join("")}</g></svg>`
}
const mix = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
export function pose(t, q) {
  const all = fade(t, 0.2, 0.8, 18), A = fade(t, 4.4, 5, 10.2), B = fade(t, 11.4, 12, 17.4)
  for (let i = 0; i < 3; i++) {
    const y = 100 + i * 92, one = i === 1
    put(q, "j" + i, 72, y, all); put(q, "s" + i, 34, y - 62, all)
    const out = i === 1 ? 1 : 1 - mix(t, 10.6, 11.4)
    put(q, "c" + i, 392, y, all * out); put(q, "t" + i, 432, y - 62, all * out * (1 - 0.0 * i))
    put(q, "m" + i, 0, 0, A * mix(t, 4.6 + i * 0.8, 5.4 + i * 0.8)); put(q, "n" + i, 0, 0, B * mix(t, 12.4 + i * 0.7, 13.2 + i * 0.7))
  }
  put(q, "halo", 392, 192, B); put(q, "nA", 0, 0, A); put(q, "nB", 0, 0, B); put(q, "bars", 0, 0, fade(t, 18.6))
  ;[["r1", 0.37, 19.2], ["r2", 0.19, 22], ["r3", 0.11, 25.4]].forEach(([id, v, a]) => { const k = mix(t, a, a + 1.2), W = 900 * v * k; q("#" + id).setAttribute("width", Math.max(1, W).toFixed(1)); const n = q("#v" + id); n.setAttribute("x", (70 + W).toFixed(1)); n.textContent = k > 0.02 ? (v * k).toFixed(2) : "" })
}
function step3(host, ctx) {
  host.innerHTML = `<h2>是合我的口味，还是谁都喜欢？</h2><div id="film"></div>${fold("还没见面，能猜出谁和谁来电吗", `<p>2017 年有人拿两批快速约会的数据试过，一共 350 人，见面前每人填了一百多样东西。</p><p>谁比较容易喜欢别人、谁比较招人喜欢，能猜出一部分。可是「这两个人会不会特别来电」，一点也猜不出来。</p>`)}`
  player($("#film", host), ctx, { dur: 32, svg: film(), tick: pose, marks: [{ t: 0, cap: "三个人，心里各有一张单子。为什么对方越像单子，他就越喜欢？" }, { t: 4, cap: "第一种解释：各找各的菜。圆的配圆的，方的配方的。" }, { t: 10.6, cap: "第二种解释：忠诚、体贴、好看，谁都喜欢。三个人看上的是同一种人。" }, { t: 18, cap: "怎么分？先把「大家平均想要的」减掉，只留下每个人自己特别的那一点。" }, { t: 21.8, cap: "2024 年量出来：0.37 减完剩 0.19。各找各的菜，有一点。" }, { t: 25, cap: "两种一起放进去算，留给「自己口味」的只有 0.11，大头是「谁都喜欢」。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let own = 0, rosy = 0.12
  const F = sampleFit()
  const two = (cut) => (w) => { const H = 250, l = 34, r = w - 14, b = 196, X = (i) => l + 18 + (i / 6) * (r - l - 36), a = SAMPLE.map((s) => (cut ? s[1] - s[2] : s[1])), c = SAMPLE.map((s) => (cut ? s[3] - s[4] : s[3])), [lo, hi] = cut ? [-2, 2] : [0, 11], y = (v) => b - ((v - lo) / (hi - lo)) * (b - 24); return plot(w, H, L(l, 14, l, b) + L(l, b, r, b) + (cut ? L(l, y(0), r, y(0), "soft dash") : "") + (cut ? [-2, 0, 2] : [0, 5, 10]).map((v) => T(l - 6, y(v) + 5, v, "soft", "end")).join("") + SAMPLE.map((s, i) => T(X(i), b + 20 + (i % 2) * 16, s[0], "soft")).join("") + P(a.map((v, i) => [X(i), y(v)]), "a bold") + P(c.map((v, i) => [X(i), y(v)]), "b bold") + a.map((v, i) => D(X(i), y(v), 5, "a")).join("") + c.map((v, i) => D(X(i), y(v), 5, "b")).join("") + T(r, 22, `相关 ${(cut ? F.own : F.raw).toFixed(2)}`, "hand xl", "end"), `${cut ? "减掉平均以后" : "原样"}，两串数的相关 ${(cut ? F.own : F.raw).toFixed(2)}`) }
  const sim = (o) => (w) => { const c = couples(o()); return rows(w, [{ name: "原样：像单子和喜欢的关系", v: Math.max(0, c.raw), c: "soft", say: c.raw.toFixed(2) }, { name: "减掉大家的平均以后", v: Math.max(0, c.own), c: "a", say: c.own.toFixed(2) }], { min: 0, max: 0.7, ticks: [0, 0.2, 0.4, 0.6], show: (v) => v, axis: "相关", label: `原样 ${c.raw.toFixed(2)}，减完 ${c.own.toFixed(2)}` }) }
  const odds = (w) => rows(w, [["原样", 0.37, "soft"], ["减掉平均", 0.19, "a"], ["再扣掉「谁都喜欢」", 0.11, "a"], ["只看单独一条", 0.04, "b"]].map(([n, v, c]) => ({ name: `${n}，${v}`, v: sameWay(v), c, say: pct(sameWay(v), 0) })), { min: 0.5, max: 0.7, ticks: [0.5, 0.55, 0.6, 0.65, 0.7], gap: 50, axis: "更像单子的那个，也更被喜欢", label: "62%、56%、54%、51%" })
  const figs = [two(false), two(true), sim(() => ({ own })), odds, sim(() => ({ rosy })), odds]
  const steps = [
    { f: "像不像单子 = 两串数的相关", s: "青线是我想要的，橙线是他有的，这七条是编的例子。两条线一起高、一起低，相关就高。这里有 0.96，好像天生一对。" },
    { f: "每条先减掉大家的平均", s: "谁都想要忠诚，谁都不太在乎信不信教。换任何一个人来，线也是左高右低。减掉平均，只看我比别人多想要多少、他比别人多有多少，剩 0.52。" },
    { f: "没有「各有所爱」，相关也不是零", s: `${tag("math")} 程序造了 1500 对人，一开始谁也没有自己的口味，只是都喜欢一种人。原样还是有 0.2，减完才回到零附近。拖一拖，给他们一点自己的口味。`, side: slide("k", "自己的口味有多重", 0, 0.8, 0.05, 0, "0.00") },
    { f: "0.19 是多大", s: `${tag("data")} 随便抽两个人，对象更像自己单子的那个，也更喜欢对象的机会，是 56%。拿一条单独看，只剩 0.04，要 ${need(0.04)} 人才有八成把握看见。` },
    { f: "也可能是喜欢了，才看着像", s: `${tag("math")} 对方有哪些优点，是当事人自己打的分。这次程序里，像不像完全不影响喜欢，只让人喜欢上以后把对方看得更像。减完照样有相关。拖到零，它就没了。`, side: slide("h", "喜欢以后看走眼多少", 0, 0.3, 0.02, 0.12, "0.12") },
    { f: "现在还在争什么", s: `${tag("open")} 单子有没有用，以前两派吵了十几年。这次一起量，说有一点。先有单子再有喜欢，还是反过来，一次问完的数据分不出。另一批人里，一直单身的那些，像不像单子和喜不喜欢几乎没关系，也还说不清为什么。` },
  ]
  host.innerHTML = `<h2>减掉平均，才看得见「我的菜」</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "k", (v) => { own = v; redraw() }, (v) => v.toFixed(2)); drag(host, "h", (v) => { rosy = v; redraw() }, (v) => v.toFixed(2))
  exercise($("#ex", host), { q: "相关是 0.2，能解释差别的百分之几？", unit: "%", ok: (v) => Math.abs(v - 4) < 0.05, right: "0.2 × 0.2 = 0.04。两个人喜欢对象的程度不一样，这里面 4% 能用它说清。", wrong: "把相关自己乘自己，再换成百分数。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host, ctx) {
  host.innerHTML = `<h2>理想型有一点准，比想的弱</h2><div class="wide" id="ev"></div><div class="verdict">${stamp("cond")}<div><p>${tag("data")} 2024 年的大合作，10358 人，43 个国家。对象越像自己的单子，越喜欢他，这一条在。</p><p>可是一大半是因为那些优点谁都喜欢。真正属于「我的口味」的，很小。</p></div></div><p class="lead">要写清条件：都是问一次，对象的分也是自己打的。单身的人打分的，是心里最想在一起的那个人。</p>${src(["Eastwick 等 2024，60 个样本，43 个国家，读了作者公开稿的大部分，两种排名来自文中的表 5。", "Joel、Eastwick 和 Finkel 2017，两批共 350 人，读了公开稿。", "Joel 等 2020，43 份伴侣数据，读了全文的大部分。"])}`
  chart($("#ev", host), ctx, (w) => rows(w, [{ name: "谁都喜欢的那种像", v: 0.37, c: "soft", say: "0.37" }, { name: "只像我的单子", v: 0.19, c: "a", say: "0.19" }, { name: "两样一起算，只像我的单子", v: 0.11, c: "a", say: "0.11" }, { name: "一条一条单独看", v: 0.04, c: "b", say: "0.04" }], { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], show: (v) => v, axis: "和「有多喜欢」的关系", gap: 50, label: "0.37、0.19、0.11、0.04" }))
}

export default {
  id: "ideal",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "先见一面，再看单子", art: (p) => { man(p, 150, 206, 112, "a bold"); p.wash(disc(150, 146, 25, 56), "a"); man(p, 330, 206, 112, "b bold"); p.wash(disc(330, 146, 25, 56), "b"); p.ink(rect(212, 156, 58, 6) + line(222, 162, 218, 206) + line(260, 162, 264, 206), "bold"); p.ink(rect(224, 138, 12, 17) + rect(246, 138, 12, 17), "bold"); heart(p, 240, 84, 1.5, "b bold"); sheet(p, 52, 154, 0.9, "s"); p.ink(line(20, 208, 460, 208), "soft") }, text: "认识新的人，单子上差一两条，先别急着划掉。坐下来聊半小时，再问自己一句：和他说话，时间过得快不快？", note: "见面前猜不出谁和谁来电，这一点有两批数据。聊半小时是从这里推出来的，没有单独查。", ask: "为什么要先减掉「大家的平均」，再算像不像？", ans: "忠诚、体贴谁都想要。不减，任何人和任何人都显得很配，看到的只是「优点多的人讨人喜欢」。减掉以后，剩下的才是自己的口味。" },
}
