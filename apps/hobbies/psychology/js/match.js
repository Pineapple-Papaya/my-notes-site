// DNA 对上了
import { RARE, source, trawl, value, after } from "./proof.js"
import { part, draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
import { $, $$, chart, plot, T, L, D, P, tag, stamp, fold, frac, seg, player, derive, exercise, fade, put, slide, drag, src, rows, addRun, pct, person } from "./ui.js"
import { S, save } from "./store.js"

const runs = () => S().runs.filter((r) => r.id === "match" && r.g != null && r.s != null), N = 5e6, FACT = source(N, RARE)
const people = (v) => (v >= 1e8 ? `${+(v / 1e8).toFixed(1)} 亿` : v >= 1e4 ? `${+(v / 1e4).toFixed(1)} 万` : String(Math.round(v)))

const WORD = ["", "", "百分之一", "千分之一", "万分之一", "十万分之一", "百万分之一"], TOWN = [1e4, 5e4, 2e5, 1e6, 2e6, 5e6, 1e7, 2e7, 5e7]

// ---------- 1 先做 ----------
let now = null
const PICK = ["不是他，也会对上的机会", "对上了，却不是他的机会"]
function step1(host, ctx) {
  now ??= { at: 0, g: 50 }
  const which = () => {
    host.innerHTML = `<h2 tabindex="-1">「一百一十万分之一」说的是哪一句？</h2><div class="row mid tall">${PICK.map((x, i) => `<button type="button" data-s="${i}">${x}</button>`).join("")}</div>`
    $$("[data-s]", host).forEach((b) => (b.onclick = () => { addRun(S, save, { id: "match", at: new Date().toISOString(), g: now.g, s: +b.dataset.s }); now = null; ctx.go(2) }))
    $("h2", host).focus({ preventScroll: true })
  }
  if (now.at) return which()
  host.innerHTML = `<h2>饼干盒上的 DNA，和他的对上了</h2><div class="wide">${draw(480, 150, (p) => { p.wash(block(40, 60, 100, 66), "s"); p.ink(rect(40, 60, 100, 66) + rect(34, 46, 112, 16), "bold"); p.text(90, 104, "饼干", "m"); [178, 192].forEach((x0, k) => { const c = k ? "b" : "a", s = k ? -1 : 1; p.ink(poly(...Array.from({ length: 33 }, (_, i) => [178 + i * 4, 86 + s * 24 * Math.sin(i * 0.4)])), c + " bold") }); for (let i = 2; i < 32; i += 3) p.ink(line(178 + i * 4, 86 + 24 * Math.sin(i * 0.4), 178 + i * 4, 86 - 24 * Math.sin(i * 0.4)), "soft"); man(p, 390, 138, 116, "b bold") }, { cls: "go", label: "饼干盒、一段 DNA 和一个人" })}</div><p class="lead">这座城有 500 万人。化验的说：「这样的 DNA，110 万个人里才有一个。」除此以外，什么线索也没有。</p><div class="gauge"><label for="g">DNA 就是他留下的，有几成机会？</label><input id="g" type="range" min="0" max="100" step="1" value="${now.g}"><p><span>不可能</span><output>${now.g}%</output><span>一定是他</span></p></div><div class="row mid"><button type="button" class="main" id="go">就这样</button></div>`
  const s = $("#g", host); s.oninput = () => { now.g = +s.value; $(".gauge output", host).textContent = s.value + "%" }
  $("#go", host).onclick = () => { now.at = 1; which() }
}

// ---------- 2 你的结果 ----------
// 一座城，几个对得上的人
const city = (w, more) => { const n = Math.min(60, Math.round(more)), per = Math.max(6, Math.floor((w - 20) / 46)), r = Math.ceil((n + 1) / per), s = 46, H = r * 62 + 14, x0 = (w - Math.min(n + 1, per) * s) / 2; const one = (i, c) => person(x0 + (i % per) * s + s / 2, 14 + Math.floor(i / per) * 62, c); return [H, one(0, "b") + Array.from({ length: n }, (_, i) => one(i + 1, "a")).join("")] }
function step2(host, ctx) {
  const g = runs().at(-1)
  host.innerHTML = `<h2>${g ? `你猜 ${g.g}%。只凭这一条，是 18%` : "110 万人里一个，也只有 18%"}</h2><div class="wide" id="c"></div><p class="lead">${tag("math")} 500 万人里，除了他，平均还有四五个人也这样。橙的是他，绿的是别人。没有别的线索，就没理由说一定是橙的那个：1 ÷ 5.55 = 18%。</p>${g ? `<p class="lead">第二题你选了「${PICK[g.s]}」。${g.s === 0 ? "对，说的就是这一句。" : "它说的其实是另一句：不是他，也会对上的机会。"}</p>` : ""}<h3>也别走到另一头</h3><div class="wide" id="d"></div><p class="lead">${tag("data")} 500 多个人里，将近一半认为「还有别人对得上，所以这条证据没什么用」是对的。这也不对：从 500 万人缩到五六个人，已经帮了大忙。</p><div class="row mid"><button type="button" class="plain" id="redo">${g ? "再猜一次" : "先去猜一次"}</button>${g ? '<button type="button" class="plain" id="wipe">清掉我的回答</button>' : ""}</div>`
  chart($("#c", host), ctx, (w) => { const [H, body] = city(w, FACT.more); return plot(w, H + 30, body + T(w / 2, H + 18, "城里对得上的人，平均五个半", "hand"), "他，和另外四五个对得上的人") })
  chart($("#d", host), ctx, (w) => rows(w, [{ name: "DNA", v: 0.422, c: "a" }, { name: "鞋印", v: 0.558, c: "b" }, { name: "合起来", v: 0.491, c: "soft" }], { axis: "说「没什么用」的人", label: "DNA 42%，鞋印 56%，合起来 49%" }))
  $("#redo", host).onclick = () => { now = null; ctx.go(1) }
  if (g) $("#wipe", host).onclick = () => { save((q) => (q.runs = q.runs.filter((x) => x.id !== "match"))); step2(host, ctx) }
}

// ---------- 3 怎么回事 ----------
const cat = (p, x, y, c) => { p.ink(oval(x, y, 20, 17) + poly([x - 18, y - 8], [x - 16, y - 28], [x - 4, y - 16]) + poly([x + 18, y - 8], [x + 16, y - 28], [x + 4, y - 16]), c + " bold"); p.ink(oval(x - 7, y - 2, 1.6) + oval(x + 7, y - 2, 1.6) + line(x - 4, y + 7, x + 4, y + 7), c) }
const film = () => `<svg class="sk" viewBox="0 0 480 300" role="img" aria-label="是猫的都有四条腿，有四条腿的不一定是猫。DNA 那句话也常被念反">
  ${part("c1", (p) => { cat(p, 90, 96, "b"); p.ink(arrow([126, 96], [214, 96]), "bold"); p.text(300, 104, "四条腿", "m") })}${part("p1", (p) => p.text(410, 104, "100%", "m b"))}
  ${part("c2", (p) => { p.text(90, 204, "四条腿", "m"); p.ink(arrow([140, 196], [214, 196]), "bold"); cat(p, 250, 196, "b"); p.ink(rect(288, 176, 40, 26) + line(292, 202, 292, 218) + line(324, 202, 324, 218), "a"); p.ink(oval(362, 188, 20, 13) + line(350, 200, 350, 218) + line(374, 200, 374, 218), "a") })}${part("p2", (p) => p.text(424, 200, "？", "m b"))}
  ${part("d1", (p) => { p.wash(block(30, 60, 420, 70), "a"); p.ink(rect(30, 60, 420, 70), "a bold"); p.text(240, 90, "不是他，也会对上", "m a"); p.text(240, 118, "110 万分之一", "m a") })}${part("d2", (p) => { p.wash(block(30, 168, 420, 70), "b"); p.ink(rect(30, 168, 420, 70), "b bold"); p.text(240, 198, "对上了，却不是他", "m b"); p.text(240, 226, "82%", "m b") })}${part("ne", (p) => { p.ink(line(222, 144, 258, 144) + line(222, 154, 258, 154) + line(230, 164, 250, 134), "bold") })}
  <text class="m" id="k" x="240" y="282"></text></svg>`
function pose(t, q) {
  const A = fade(t, 0, 0.6, 9.2), B = fade(t, 10, 10.6)
  put(q, "c1", 0, 0, A); put(q, "p1", 0, 0, A * fade(t, 2, 2.6)); put(q, "c2", 0, 0, A * fade(t, 4, 4.6)); put(q, "p2", 0, 0, A * fade(t, 6, 6.6)); put(q, "d1", 0, 0, B); put(q, "d2", 0, 0, fade(t, 13, 13.6)); put(q, "ne", 0, 0, fade(t, 15, 15.6))
  q("#k").textContent = t > 6.6 && t < 9.2 ? "桌子和狗也有四条腿" : t > 15.6 ? "倒过来念，差了约九十万倍" : ""
}
function step3(host, ctx) {
  host.innerHTML = `<h2>两句话只差一个倒装</h2><div id="film"></div>${fold("是念反了，还是没想到城里有多少人？", `<p>两种毛病都会让人猜得太高。一种是把两句话当成一句。一种是两句分得清，却忘了城里有 500 万人。</p><p>分开的办法：多告诉你一句「这座城里大约还有四五个人也对得上」。要是只是忘了人数，听完马上就改。要是把话念反了，听完还会说几乎就是他。</p><p>${tag("open")} 我没找到把这两种分得很干净的研究。</p>`)}`
  player($("#film", host), ctx, { dur: 20, svg: film(), tick: pose, marks: [{ t: 0, cap: "是猫，就有四条腿，几乎是 100%。" }, { t: 3.8, cap: "倒过来：有四条腿，就是猫吗？" }, { t: 9.8, cap: "化验说的是上面这一句。" }, { t: 12.8, cap: "你想知道的是下面这一句。它还要看城里有多少人。" }] })
}

// ---------- 4 再深一层 ----------
function step4(host, ctx) {
  let n = 5, clue = 50, db = 338, two = 0, slip = 15, lab = 3
  const inside = (w) => { const m = TOWN[n], s = source(m, RARE), [H, body] = city(w, s.more); return plot(w, H + 74, body + T(w / 2, H + 30, `是他的机会 ${pct(s.he, 0)}`, "hand xl b") + T(w / 2, H + 62, `别人平均还有 ${s.more.toFixed(s.more < 0.95 ? 2 : 1)} 个`, "hand"), `${people(m)} 人：别人 ${s.more.toFixed(2)} 个，是他 ${pct(s.he)}`) }
  const more = (w) => { const v = after(FACT.he, clue), l = 14, W = w - 28; return plot(w, 206, [["只有 DNA", FACT.he, "a"], ["再加这条线索", v, "b"]].map(([nm, x, c], i) => T(l, 24 + i * 60, nm, "hand", "start") + `<rect class="bar off" x="${l}" y="${33 + i * 60}" width="${W}" height="22"/><rect class="bar ${c}" x="${l}" y="${33 + i * 60}" width="${(W * x).toFixed(1)}" height="22"/>` + T(l + W, 24 + i * 60, pct(x, x > 0.99 ? 1 : 0), "hand " + c, "end")).join("") + T(w / 2, 176, `值 ${clue} 倍的线索`, "hand xl"), `线索值 ${clue} 倍：18% 变 ${pct(v)}`) }
  const pool = (w) => { const k = db * 1000, v = trawl(k, RARE), l = 40, r = w - 14, b = 168, x = (q) => l + (q / 3000) * (r - l), y = (q) => b - q * 146; return plot(w, 262, L(l, 14, l, b) + L(l, b, r, b) + [0, 0.5, 1].map((q) => T(l - 6, y(q) + 5, pct(q, 0), "soft", "end")).join("") + [0, 1000, 2000, 3000].map((q) => T(x(q), b + 21, q ? `${q / 10}万` : "0", "soft", q === 3000 ? "end" : "middle")).join("") + P(Array.from({ length: 61 }, (_, i) => [x(i * 50), y(trawl(i * 50000, RARE))]), "a bold") + D(x(db), y(v), 8, "b") + T(w / 2, b + 52, `库里 ${people(k)} 人`, "hand") + T(w / 2, b + 84, `碰巧对上一个：${pct(v, 0)}`, "hand b xl"), `库里 ${people(k)} 人，碰巧对上 ${pct(v)}`) }
  const sides = (w) => { const left = source(N - 338000, RARE), v = two ? trawl(338000, RARE) : left.he, l = 14, W = w - 28; return plot(w, 196, T(l, 28, two ? "库里全是无关的人" : "库里只对上他一个", "hand", "start") + `<rect class="bar off" x="${l}" y="42" width="${W}" height="30"/><rect class="bar ${two ? "a" : "b"}" x="${l}" y="42" width="${(W * v).toFixed(1)}" height="30"/>` + T(w / 2, 118, pct(v), "hand xl b") + T(w / 2, 150, two ? "碰巧也会对上一个" : "DNA 就是他留的", "hand") + T(w / 2, 180, two ? "" : "没从库里找，是 18.0%", "hand soft"), two ? `碰巧对上一个 ${pct(v)}` : `是他 ${pct(v)}，没从库里找是 18.0%`) }
  const ladder = (w) => { const p = 10 ** -slip, e = 10 ** -lab, v = value(p, e), l = 18, r = w - 18, x = (q) => l + (q / 18) * (r - l), row = (y, nm, q, c) => T(l, y - 12, nm, "hand", "start") + L(l, y + 6, r, y + 6, "off") + L(l, y + 6, x(q), y + 6, c + " bold") + D(x(q), y + 6, 7, c); return plot(w, 260, row(40, "报出来的数", slip, "a") + row(96, "算上弄错以后", Math.log10(v), "b") + [0, 6, 12, 18].map((q) => T(x(q), 128, q ? `10^${q}`.replace("^18", "¹⁸").replace("^12", "¹²").replace("^6", "⁶") : "1", "soft", q === 18 ? "end" : q ? "middle" : "start")).join("") + T(r, 150, "值多少倍", "soft", "end") + T(w / 2, 196, `最多值 ${people(v)} 倍`, "hand b xl") + T(w / 2, 236, `化验弄错的机会：${WORD[lab]}`, "hand"), `报的 10 的 ${slip} 次方，弄错${WORD[lab]}：值 ${people(v)} 倍`) }
  const how = (w) => rows(w, [2, 3, 4].map((q, i) => ({ name: `弄错的机会${WORD[q]}`, v: after(1 / 1001, value(1e-9, 10 ** -q)), c: ["b", "soft", "a"][i] })), { axis: "是他的机会", label: "弄错百分之一：9%；千分之一：50%；一万分之一：91%" })
  const figs = [inside, more, pool, sides, ladder, how]
  const steps = [
    { f: `是他的机会 = ${frac("1", "1 + 人数 × 对上的机会")}`, s: `${tag("math")} 500 万人乘上 110 万分之一，还有 4.5 个别人。小镇只有 5 万人的时候，对上了就有 96%。同一条证据，放在大城市和小镇里，说的话不一样。`, side: slide("n", "城里有多少人", 0, 8, 1, 5, "500 万") },
    { f: "再来一条线索，就接着乘", s: `${tag("math")} 先换成赔率：1 比 4.55。来一条值 50 倍的线索，变成 50 比 4.55，也就是 92%。所以 DNA 最好别一个人干活。`, side: slide("clue", "线索值几倍", 1, 200, 1, 50, "50 倍") },
    { f: "在一个库里翻，翻多了总会碰上", s: `${tag("math")} 库里 33.8 万人，全是无关的，也有 26% 的机会碰巧对上一个。${tag("data")} 到底该报 110 万分之一，还是大约三分之一，学者吵了好些年。`, side: slide("db", "库里有多少人", 10, 3000, 1, 338, "33.8 万") },
    { f: "那从库里找出来的，算弱还是强？", s: `${tag("open")} 一边说：翻了这么多人，要打折。一边说：库里别人都排除了，反而强一点点。${tag("math")} 两边都没算错，问的不是一件事。换着按一按。`, side: seg("two", "问的是", ["是他吗", "会不会碰巧"], 0) },
    { f: "110 万分之一算小的，现在常常是亿亿分之一", s: `${tag("math")} 数再大，也越不过化验室自己弄错的机会：标签贴错、样品沾上别人的。弄错的机会有千分之一，这条证据最多值一千倍，后面那些零都白写了。`, side: slide("slip", "报出来的数有几个零", 3, 18, 1, 15, "15 个") + slide("lab", "弄错的机会，几个零", 2, 6, 1, 3, "千分之一") },
    { f: "现在还不清楚的", s: `${tag("open")} 弄错到底有多常见？2003 年有人估百分之一到千分之一，自己也说没有可靠的数，因为化验室多半知道自己在考试。上面三行，都是原本只有千分之一可能是他的时候。` },
  ]
  host.innerHTML = `<h2>先问多少人，再看几个零</h2><div id="dv"></div><div id="ex"></div>`
  const redraw = derive($("#dv", host), ctx, steps, { figure: (w, i) => figs[i](w) })
  drag(host, "n", (v) => { n = v; redraw() }, (v) => people(TOWN[v])); drag(host, "clue", (v) => { clue = v; redraw() }, (v) => `${v} 倍`); drag(host, "db", (v) => { db = v; redraw() }, (v) => people(v * 1000)); drag(host, "slip", (v) => { slip = v; redraw() }, (v) => `${v} 个`); drag(host, "lab", (v) => { lab = v; redraw() }, (v) => WORD[v])
  $$("[data-seg=two]", host).forEach((b) => (b.onclick = () => { two = +b.dataset.i; $$("[data-seg=two]", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); redraw() }))
  exercise($("#ex", host), { q: "一座 220 万人的城，也是「110 万人里一个」，也没有别的线索。对上了，是他的机会有百分之几？", unit: "%", ok: (v) => Math.abs(v - 33.3) < 1, right: "220 万 × 110 万分之一 = 2 个别人，1 ÷ (1 + 2) = 33%。", wrong: "先算城里平均还有几个别人对得上，再把他加进去，看他占几分之一。" })
}

// ---------- 5 靠不靠谱 ----------
function step5(host) {
  host.innerHTML = `<h2>DNA 很强，强在哪儿要说清楚</h2><div class="verdict">${stamp("ok")}<div><p><b>「不是他的话，很难对上」</b></p><p>${tag("data")} 这一句站得住。用上十几个位点，碰巧对上的机会小得几乎不用算。</p></div></div><div class="verdict">${stamp("none")}<div><p><b>「110 万分之一，就是他无辜的机会」</b></p><p>${tag("math")} 把话念反了。要先知道有多少人本来就可能留下它。</p></div></div><div class="verdict">${stamp("cond")}<div><p><b>「对上了，就是他做的」</b></p><p>${tag("math")} 最多说明这点 DNA 是他的。什么时候留的、怎么留的，它不会说。还要看化验室会不会弄错。</p></div></div>${src(["Chakraborty 和 Ge 2009，110 万、33.8 万和「两个问题」都从这篇来。读了原文。", "Thompson 和 Newman 2015，541 人，算数的 507 人。读了大部分。", "Thompson、Taroni 和 Aitken 2003，化验弄错会吃掉后面那些零。读了原文。", "Song 等人那一篇，用整个库来算认错人的机会，十三个位点时约 340 万分之一。读了大部分。", "「500 万人都一样可能」是为了算得清，真的时候没有这么平均。", "这不是法律上的建议。"])}`
}

export default {
  id: "match",
  steps: [step1, step2, step3, step4, step5],
  take: { head: "听到「百万分之一」，先问一共几百万人", art: (p) => { p.ink(line(30, 206, 450, 206), "soft"); [70, 116, 162, 208, 254].forEach((x, i) => man(p, x, 204, 66 + (i % 3) * 8, i === 2 ? "b bold" : "a")); p.wash(block(296, 46, 144, 96), "b"); p.ink(rect(296, 46, 144, 96), "b bold"); p.text(368, 84, "百万分之一", "m b"); p.text(368, 120, "× 几百万？", "m b"); p.ink(line(320, 142, 320, 204) + line(416, 142, 416, 204), "b bold") }, text: "朋友说：「一百万人里才有一个，怎么偏偏是我。」先想想全国有多少人。总有一千多个人，会说一模一样的话。", note: "这不是法律上的建议。真的案子要看全部证据，不只看一个数。", ask: "110 万人里才有一个的 DNA，他对上了。为什么是他的机会可能只有 18%？", ans: "500 万人里平均还有 4.5 个别人也这样。没有别的线索，他只是五个半人里的一个。再来一条好线索，机会就会涨得很快。" },
}
