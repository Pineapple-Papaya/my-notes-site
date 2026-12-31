// 快想和慢想，这个说法对吗
import { final, early, knew, boxes } from "./who.js"
import { gaps, picture } from "./you.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, clamp } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "quick"), pc = (v) => `${Math.round(v * 100)}%`, SEC = 5
// 题、选项、对的是第几个、顺手会选的是第几个、为什么
export const ASK = [
  ["一双鞋先涨价两成，再打八折。和原来比呢？", ["一样", "便宜一点", "贵一点"], 1, 0, "1.2 × 0.8 = 0.96，便宜了 4%"],
  ["从一楼走到三楼要 40 秒。照这样走，从一楼到六楼要几秒？", ["80 秒", "100 秒", "120 秒"], 1, 0, "一楼到三楼只有两层，一层 20 秒，到六楼是五层"],
  ["你排队，从前面数第 5，从后面数也是第 5。一共几个人？", ["9 个", "10 个", "11 个"], 0, 1, "4 + 1 + 4，自己只算一次"],
  ["一盒 6 支笔，4 盒几支？", ["18 支", "24 支", "28 支"], 1, 1, "这道没有坑"],
  ["去的时候每小时走 6 里，回来每小时走 3 里，路一样长。来回平均每小时几里？", ["4 里", "4 里半", "5 里"], 0, 1, "慢的那段花的时间多。走 6 里去、6 里回，3 小时走 12 里"],
  ["一根绳子拉直，剪 4 刀，得到几段？", ["4 段", "5 段", "8 段"], 1, 0, "一刀多出一段，本来就有一段"],
]
const TRAP = [0, 1, 2, 4, 5]

// ---------- 1 先做 ----------
let now = null
function step1(host, ctx) {
  now ??= { a: [], stage: "read", first: null, timed: true }
  const k = now.a.length, [q, opts] = ASK[k], focus = () => $("h2", host).focus({ preventScroll: true }), redo = () => { step1(host, ctx); focus() }
  if (now.stage === "fast") now.stage = "read" // 走开过再回来，这道重新开始
  if (now.stage === "read") {
    host.innerHTML = `<h2 tabindex="-1">${q}</h2><div class="row mid"><button type="button" class="main" id="go">念完了，看选项</button></div><p class="mark">第 ${k + 1} 道，一共 6 道</p><p class="note">点了以后，${now.timed ? `${SEC} 秒内挑一个，挑脑子里第一个冒出来的` : "不限时，还是挑第一个冒出来的"}。然后会让你慢慢再答一次。</p><div class="row mid"><button type="button" class="plain" id="slow">${now.timed ? "我不想限时" : "还是限时吧"}</button></div>`
    $("#slow", host).onclick = () => { now.timed = !now.timed; step1(host, ctx); $("#slow", host).focus() }
    $("#go", host).onclick = () => { now.stage = "fast"; fast() }
    return
  }
  host.innerHTML = `<h2 tabindex="-1">${q}</h2><div class="lots plans three9">${opts.map((s, i) => `<button type="button" data-i="${i}"><b>${s}</b></button>`).join("")}</div><p class="mark">${now.first == null ? "刚才没来得及。" : `刚才点的是「${opts[now.first]}」。`}慢慢想，再答一次</p><p class="note">可以改，也可以不改。拿纸算一算也行。</p>`
  $$("[data-i]", host).forEach((b) => (b.onclick = () => { now.a.push([now.first, +b.dataset.i]); now.first = null; now.stage = "read"; if (now.a.length < ASK.length) redo(); else { addRun(S, save, { id: "quick", at: new Date().toISOString(), a: now.a, timed: now.timed }); now = null; ctx.go(2) } }))
  function fast() {
    host.innerHTML = `<h2 tabindex="-1">${q}</h2><div class="lots plans three9">${opts.map((s, i) => `<button type="button" data-i="${i}"><b>${s}</b></button>`).join("")}</div>${now.timed ? '<div class="clock9" aria-hidden="true"><u></u></div>' : ""}<p class="mark" aria-live="polite">${now.timed ? `${SEC} 秒` : "挑第一个冒出来的"}</p>`
    $("[data-i]", host).focus({ preventScroll: true })
    let id = 0; const done = (v) => { clearInterval(id); if (!now) return; now.first = v; now.stage = "slow"; redo() }
    $$("[data-i]", host).forEach((b) => (b.onclick = () => done(+b.dataset.i)))
    if (now.timed) { const t0 = performance.now(), bar = $(".clock9 u", host); id = setInterval(() => { const r = 1 - (performance.now() - t0) / 1000 / SEC; bar.style.width = `${Math.max(0, r * 100)}%`; if (r <= 0) done(null) }, 100); ctx.end(() => clearInterval(id)) }
  }
}

// ---------- 2 你的结果 ----------
const four = (g) => boxes(TRAP.map((i) => [g[i][0] === ASK[i][2] ? 1 : 0, g[i][1] === ASK[i][2] ? 1 : 0]))
function table(w, n, all, lab) { // 四格：先对后对、先对后错、先错后对、先错后错
  const W = Math.min(w, 460), l = (w - W) / 2 + 64, cw = (W - 70) / 2, h = 76, c = ["a", "s9", "b", "off"]
  return plot(w, 226, T(l + cw / 2, 20, "后来对", "hand") + T(l + cw * 1.5, 20, "后来错", "hand") + T(l - 8, 76, "先对", "hand", "end") + T(l - 8, 160, "先错", "hand", "end") + n.map((v, i) => { const x = l + (i % 2) * cw, y = 32 + (i > 1 ? 84 : 0); return `<rect class="bar ${v ? c[i] + (c[i] === "a" || c[i] === "b" ? "9" : "") : "off"}" x="${(x + 3).toFixed(1)}" y="${y}" width="${(cw - 6).toFixed(1)}" height="${h}"/>` + T(x + cw / 2, y + 50, all ? `${v}` : `${v}%`, "hand xl") }).join(""), lab)
}
function step2(host, ctx) {
  const g = runs().at(-1)?.a, n = g ? four(g) : null, right = n && n[0] + n[2]
  host.innerHTML = `<h2>${!g ? "做对的人里，好多第一下就对了" : !right ? "五道带坑的，这回都掉进去了" : `最后答对 ${right} 道，其中 ${n[0]} 道第一下就对`}</h2><div class="wide" id="c"></div>${g ? "" : '<p class="mark low">这四格是示意，单位是道</p>'}<p class="lead">六道里有五道带坑，剩下那道没有坑，不算在格子里。${g && n[2] > n[0] ? "你多半是靠慢想改过来的，这是老故事里的样子。" : g && n[0] > n[2] ? "你做对的，多半不是靠后来改的。" : g && right ? "你做对的，一半是第一下，一半是后来改的。" : ""}</p>${g ? fold("六道题的答案", `<ul>${ASK.map(([q, o, r, , why], i) => `<li><b>${q}</b><br>${o[r]}。${why}。${g[i][1] === r ? "" : `你最后选的是「${o[g[i][1]]}」。`}</li>`).join("")}</ul>`) : ""}<p class="lead">${tag("data")} 有名的那三道陷阱题，118 项研究、四万四千多人做过：三道全对的 18%，一道没对的 38%。给钱也没有做得更好。这些坑很深，掉进去很平常。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再做一遍" : "先去做一做"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => { const u = n ?? [2, 0, 1, 2]; return table(w, u, true, `先对后对 ${u[0]}，先对后错 ${u[1]}，先错后对 ${u[2]}，先错后错 ${u[3]}`) })
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((s) => (s.runs = s.runs.filter((q) => q.id !== "quick"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const bolt = (p, x, y, c) => p.ink(poly([x + 12, y], [x - 8, y + 30], [x + 6, y + 30], [x - 6, y + 60], [x + 20, y + 22], [x + 6, y + 22], [x + 12, y]), c + " bold")
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="老故事：快的犯错，慢的改对。新说法：快的里头，对的和错的一起冒出来。最后限时再加一件事让人分心">
  ${part("bs", (p) => p.ink(line(30, 240, 450, 240), "soft"))}
  ${part("od", (p) => { bolt(p, 120, 110, "b"); p.ink(line(98, 190, 142, 226) + line(142, 190, 98, 226), "b bold"); p.ink(arrow([190, 150], [280, 150]), "bold"); p.ink(oval(350, 142, 34) + line(350, 142, 350, 120) + line(350, 142, 366, 150), "a bold"); p.ink(line(328, 206, 344, 224) + line(344, 224, 376, 192), "a bold") })}<text class="m b" id="a1" x="120" y="92">快</text><text class="m a" id="a2" x="350" y="92">慢</text><text class="m" id="a3" x="240" y="52">快的犯错，慢的来改</text>
  ${part("nw", (p) => { bolt(p, 150, 100, "b"); bolt(p, 320, 100, "a"); p.ink(line(130, 184, 170, 218) + line(170, 184, 130, 218), "b bold"); p.ink(line(300, 202, 316, 220) + line(316, 220, 348, 186), "a bold") })}<text class="m" id="b1" x="240" y="52">两个答案，一起冒出来</text><text class="m" id="b2" x="240" y="276">哪个更响，就先说哪个</text>
  ${part("ld", (p) => { man(p, 110, 238, 104, "a bold"); p.ink(oval(260, 150, 40) + line(260, 150, 260, 124) + line(260, 150, 280, 150), "b bold");[[360, 110], [390, 110], [360, 140], [390, 170]].forEach(([x, y]) => p.wash(disc(x, y, 9), "s")); p.ink(rect(344, 94, 62, 92), "bold") })}<text class="m b" id="c1" x="260" y="216">限五秒</text><text class="m" id="c2" x="375" y="216">还要记图案</text><text class="m" id="c3" x="240" y="52">不给慢想留时间，也不留脑子</text><text class="m" id="c4" x="240" y="276">这样还答对，就是快想的功劳</text></svg>`
function pose(t, q) {
  const op = (id, v) => q("#" + id).setAttribute("opacity", v.toFixed(3)), A = fade(t, 1.6, 2.2, 9.4), B = fade(t, 10.6, 11.2, 18), C = fade(t, 19, 19.6)
  put(q, "bs", 0, 0, 1); put(q, "od", 0, 0, A);["a1", "a2", "a3"].forEach((i) => op(i, A)); put(q, "nw", 0, 0, B); op("b1", B); op("b2", B * fade(t, 13.4)); put(q, "ld", 0, 0, C);["c1", "c2", "c3"].forEach((i) => op(i, C)); op("c4", C * fade(t, 22))
}
function step3(host, ctx) {
  host.innerHTML = `<h2>对的答案，是慢想改出来的，还是早就冒出来了？</h2><div id="film"></div>${fold("怎么分开这两种", `<p>第一次答的时候，只给几秒，还要他同时记住一个图案。这样慢想就插不上手。再让他慢慢答第二次。</p><p>要是老故事对，做对的人该是「先错后对」。要是对的答案早就冒出来了，该有很多「先对后对」。</p><p>${tag("data")} 四组人这样做过最有名的那道题：最后答对的里头，第一下就对的占 79%、56%、48%、78%。</p><p>你刚才做的就是简单的版本，只限时，没有让你记图案。</p>`)}`
  player($("#film", host), ctx, { dur: 28, svg: film(), tick: pose, marks: [{ t: 0, cap: "一道带坑的题，对的答案从哪儿来？" }, { t: 1.8, cap: "老故事：快的那个先掉坑，慢的那个来改。" }, { t: 10.2, cap: "新说法：对的和错的，一开始就都冒出来了。" }, { t: 18.6, cap: "想分开它们，就不给慢想留机会。" }, { t: 22.6, cap: "又限时又分心，还是答对，就不是慢想改的。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let p = 0.3, fix = 0.1, hit = 0.5
  const flow = (w) => { const l = 14, e = w - 14, W = e - l, f = final(p, fix, 0), s = early(p, fix, 0), y = 40; return plot(w, 212, T(l, 26, "一百个人", "hand", "start") + `<rect class="bar a9" x="${l}" y="${y}" width="${(p * W).toFixed(1)}" height="46"/><rect class="bar b9" x="${(l + p * W).toFixed(1)}" y="${y}" width="${((f - p) * W).toFixed(1)}" height="46"/><rect class="bar off" x="${(l + f * W).toFixed(1)}" y="${y}" width="${((1 - f) * W).toFixed(1)}" height="46"/>` + T(l, 112, "绿：第一下就对　橙：后来改对", "soft", "start") + T(l, 134, "灰：到最后还是错", "soft", "start") + T(w / 2, 174, `最后对 ${pc(f)}`, "hand xl") + T(w / 2, 204, `里头 ${pc(s)} 第一下就对`, "hand a xl"), `第一下对 ${pc(p)}，改对 ${pc(fix)}，最后对 ${pc(f)}，里头第一下就对的 ${pc(s)}`) }
  const luck = (w) => { const l = 44, e = w - 16, b = 160, x = (v) => l + v * (e - l), y = (v) => b - v * 146, v = knew(hit, 3); return plot(w, 232, L(l, y(1), l, b) + L(l, b, e, b) + [0, 0.5, 1].map((q) => T(l - 6, y(q) + 5, pc(q), "soft", "end")).join("") + L(x(0), y(0), x(1), y(1), "soft dash") + P([[x(1 / 3), y(0)], [x(1), y(1)]], "a bold") + D(x(hit), y(v), 8, "b") + T(x(1 / 3), b + 20, "33%", "soft") + T(e, b + 20, "100%", "soft", "end") + T(e, b + 42, "三个选项里答对几成", "soft", "end") + T(w / 2, 226, `真会的 ${pc(v)}`, "hand b xl"), `答对 ${pc(hit)}，扣掉碰巧，真会的 ${pc(v)}`) }
  const found = (w) => rows(w, [{ name: "陷阱题，第一组", v: 0.788, c: "a" }, { name: "陷阱题，第二组", v: 0.561, c: "a" }, { name: "陷阱题，第三组", v: 0.477, c: "a" }, { name: "陷阱题，第四组", v: 0.781, c: "a" }, { name: "说出字的颜色，字和颜色打架", v: 0.706, c: "b" }], { min: 0, max: 1, axis: "最后答对的里头，第一下就对的", label: "79%、56%、48%、78%，字和颜色 71%" })
  const stuck = (w) => { const l = 14, W = w - 28, s = [[38, "off", "一直错 38 人"], [10, "b9", "中途开窍 10 人"], [14, "a9", "差不多一开始就对 14 人"]]; let x = l; return plot(w, 176, s.map(([n, c, t], i) => { const ww = (n / 62) * W, o = `<rect class="bar ${c}" x="${x.toFixed(1)}" y="16" width="${(ww - 2).toFixed(1)}" height="44"/>` + `<rect class="bar ${c}" x="${l}" y="${80 + i * 30}" width="18" height="18"/>` + T(l + 28, 95 + i * 30, t, "hand", "start"); x += ww; return o }).join(""), "62 人：一直错 38，中途开窍 10，差不多一开始就对 14") }
  const figs = [flow, luck, found, stuck, stuck]
  const steps = [
    { f: "最后对 = 第一下对 + 第一下错 × 改对", s: `${tag("math")} 第一下对三成，错的里头只有一成改过来，最后对的是 37%，里头八成多第一下就对了。只有当「改对」很厉害的时候，老故事才说得通。拖一拖，看要多厉害。`, side: slide("p", "第一下就对的", 0.02, 0.9, 0.02, 0.3, "30%") + slide("fix", "错的里头改对的", 0, 1, 0.05, 0.1, "10%") },
    { f: `真会 = ${frac("答对 − 1/3", "1 − 1/3")}`, s: `${tag("math")} 三个选项，瞎蒙也能对三分之一。所以「第一下就对」里头有一份是碰巧，要扣掉。答对五成的，真会的只有 25%。这一条假设不会的人是三个里乱点，可是带坑的题，不会的人会往坑里去，真会的就比这个多。`, side: slide("hit", "答对几成", 0.34, 1, 0.02, 0.5, "50%") },
    { f: "量出来的，一半到八成", s: `${tag("data")} 四组人做最有名的那道题，最后答对的里头，第一下就对的从 48% 到 79%。换成「说出字的颜色，别去念那个字」，也有 71%。不过要记得，那道题最后答对的一共只有 6% 到 17%。` },
    { f: "慢想，常常也改不动", s: `${tag("data")} 62 个人连做五十道同样的坑，61% 从头错到尾，开窍的只有 16%，而且都在前二十道。开窍以后，第一下也跟着对了。2023 年，七万多人做的 59 个研究也说：算给他看，很多人还是守着第一个答案。` },
    { f: "这就是现在的前沿", s: `${tag("open")} 是两套系统，还是一套里有快有慢？要是快的也能对，慢的也会错，「哪一套负责什么」就说不清了。2023 年有篇长文专门讲这个：没有可靠的证据说，有什么答案只有慢想才给得出。后面跟着一大串同行的赞成和反对，还没吵完。` },
  ]
  host.innerHTML = `<h2>慢想有没有把快想改对</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "p", (v) => { p = v; redraw() }, pc); drag(host, "fix", (v) => { fix = v; redraw() }, pc); drag(host, "hit", (v) => { hit = v; redraw() }, pc)
  exercise($("#ex", host), { q: "第一下对的有 20%，错的里头有 25% 后来改对。最后答对的人里，第一下就对的占百分之几？", unit: "%", ok: (v) => Math.abs(v - 50) < 0.6 || Math.abs(v - 0.5) < 0.006, right: "改对的是 80% × 25% = 20%。20 ÷ (20 + 20) = 50%。", wrong: "先算改对的：80% × 25%。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>这个说法太整齐了</h2><div class="verdict">${stamp("redo")}<div><p><b>「快想犯错，慢想来改」</b></p><p>${tag("data")} 做对的人里，约一半到八成第一下就对了。慢想有时候只是给第一个答案找理由。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「脑子里有两套系统」</b></p><p>${tag("open")} 有快有慢，没人反对。是不是分开的两套，各管各的，还在争。</p></div></div><p class="lead">那慢想还有用吗？有。它能算、能查、能写在纸上。只是不能指望它自己跳出来，要你去叫它。</p>${src(["Boissin 等 2021，训练以前的数字，174 人，百分数是我照原文的四格算的，读了大部分。", "Raoelison 和 De Neys 2019，62 人，读了大部分。", "Voudouri 等 2023，说颜色那个实验，读了大部分。", "Brañas-Garza 等，118 项研究，读的是稿子。", "Meyer 和 Frederick 2023，59 个研究 72310 人，只读了摘要和学校的介绍。", "De Neys 2023，只读了摘要。", "六道题是我自己写的，没有拿真人量过有多难。"])}`
}

export default {
  id: "quick",
  steps: [step1, step2, step3, step4, step5],
  take: {
    head: "第一个答案先记下来，再去找它错在哪儿", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); man(p, 76, 204, 112, "a bold"); bolt(p, 156, 60, "b"); p.wash(block(200, 50, 110, 130), "s"); p.ink(rect(200, 50, 110, 130) + line(216, 84, 294, 84) + line(216, 112, 294, 112) + line(216, 140, 270, 140), "bold"); p.ink(oval(376, 110, 34) + line(400, 134, 430, 168), "b fat"); p.text(376, 120, "？", "g4 b") }, text: "先写下脑子里冒出来的那个，再问一句：它要是错的，会错在哪一步？光说「我再想想」，多半只会想出更多理由来帮它。", note: "这个办法是我从上面几条推出来的，没有拿真人试过。",
    ask: "最后答对的人里，好多第一下就对了。这对「快想犯错，慢想来改」的说法意味着什么？", ans: "快想自己也能给出对的答案，慢想不是专门的修理工。所以不能靠快慢来判断对错，两套系统各管各的，这个说法就站不稳。",
    more: (host, ctx) => {
      const g = gaps(S().runs)
      host.innerHTML = `<h2>把市场里你选过的，放在一张图上</h2>${g.length ? `<div class="wide" id="you"></div><p class="lead">绿的是照式子算的，或者真的数，橙的是你。离得远，不等于错：点数是假的，式子也常常漏了东西。</p>${fold("每一条说的是什么", `<ul>${g.map((r) => `<li><b>${r.name}</b>：${r.say}</li>`).join("")}</ul>`)}` : '<p class="lead">你在市场里还没留下能比的回答。做过几题再回来，这里就有图。</p>'}`
      if (g.length) chart($("#you", host), ctx, (w) => picture(w, g))
    },
  },
}
