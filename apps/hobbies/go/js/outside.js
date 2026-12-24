// 站外练习：每关一张任务卡，做完回来记一笔，再用记录画曲线、找错因、给建议。
import { calm } from "./board.js"
import { load } from "./data.js"
import { landmark } from "./map.js"
import { RANKS, advice, climb, curves, rate, suggest, topWhy, weeks } from "./outside-plan.js"
import { createPen } from "./pen.js"
import { allProblems, stageNow } from "./practice.js"
import { keep, progress, today } from "./progress.js"
import { TYPES, WHY, date } from "./review.js"
import { plain, rich } from "./terms.js"

const options = (list, on) => list.map((v) => `<option${v === on ? " selected" : ""}>${v}</option>`).join("")

// 一条手绘曲线。points：[{ v, say }]，v 从 0 到 1；指到哪个点，下面那行字就换成那个点的内容
function drawCurve(points, { w = 260, h = 112, right = 44, bottom = 14, top = 14, color = "green", seed = 3, guides = "", under = [], ends = [] }) {
  const p = createPen(seed), X = (i) => (points.length === 1 ? 14 : 14 + (i / (points.length - 1)) * (w - right - 14)), Y = (v) => h - bottom - v * (h - bottom - top)
  const xy = points.map((q, i) => [X(i), Y(q.v)])
  return `<svg class="curve" viewBox="0 0 ${w} ${h}" role="group">
    ${typeof guides === "function" ? guides(Y, w, right) : guides}
    ${xy.length > 1 ? `<path class="ink ${color}" pathLength="1" d="${p.poly(...xy)}"/>` : ""}
    ${xy.map(([x, y], i) => `<g class="pt" data-say="${plain(points[i].say)}" tabindex="0" role="img" aria-label="${plain(points[i].say)}"><circle class="hit" cx="${x}" cy="${y}" r="17"/><path class="dot ${color}" d="${p.blob(x, y, 5.2, 5.2, 0.05)}"/></g>${ends.includes(i) ? `<text class="end" x="${x}" y="${y - 12}">${points[i].label}</text>` : ""}${under[i] ? `<text class="tick" x="${x}" y="${h - 4}">${under[i]}</text>` : ""}`).join("")}</svg>`
}
const rules = (Y, w, right) => `<path class="axis" d="M8 ${Y(1)}H${w - right + 8}M8 ${Y(0)}H${w - right + 8}"/><path class="goal-line" d="M8 ${Y(0.7)}H${w - right + 8}"/><text class="tick left" x="${w - right + 13}" y="${Y(1) + 5}">全对</text><text class="tick left" x="${w - right + 13}" y="${Y(0.7) + 5}">七成</text>`
const ADVICE = {
  up: (a) => (a.to ? `${a.level} 连续 3 次八成以上，可以试试 ${a.to}。` : `${a.level} 已经是最高的一档了。`),
  down: (a) => (a.to ? `${a.level} 连续 2 次不到五成，先退回 ${a.to}。` : `连续 2 次不到五成，先回来看看这一类的课。`),
  stay: (a) => `先留在 ${a.level}，最近 3 次平均对 ${Math.round(a.mean * 100)}%。`,
  few: () => "数据还不够。",
}

export async function outsidePage(app, [which], go) {
  const [data, levels, problems] = await Promise.all([load("outside.json"), load("levels.json"), allProblems()]), { site, cards, rules: law, why, test } = data
  const ids = Object.keys(cards), now = await stageNow(), id = ids.includes(which) ? which : (ids.findLast((k) => Number(k) <= now) ?? ids[0]), tasks = cards[id], main = tasks.find((t) => t.type)
  const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`
  app.innerHTML = `
    <div class="page outside">
      <h1 tabindex="-1">站外练习</h1>
      <section class="job"><div class="task">
        <div class="face front"><div class="scene">${landmark(Number(id))}</div><h2>第 ${id} 关的练习单</h2>
          <ul>${tasks.map((t) => `<li><span>${rich(t.text)}</span>${t.n ? `<em>${t.n} 道</em>` : ""}</li>`).join("")}</ul>
          <p class="door">${link(site.home, `去 ${site.name}`)}${tasks.some((t) => t.test) ? link(site.test, "去做棋力测试") : ""}</p><p class="fine">${rich(site.note)}</p>
          <button type="button" class="aid turn-over">做题规矩</button></div>
        <div class="face back" inert><h2>做题规矩</h2><ol>${law.map((t) => `<li><span>${rich(t)}</span></li>`).join("")}</ol><button type="button" class="aid turn-over">翻回正面</button></div>
      </div>
      <nav class="others" aria-label="每一关的练习单">${ids.map((k) => `<a href="#/outside/${k}"${k === id ? ` aria-current="page"` : ""}>第 ${k} 关</a>`).join("")}</nav></section>
      <form class="slip"><h2>做完记一笔</h2>
        <div class="fields"><label>哪天<input type="date" name="day" required></label><label>题型<select name="type">${options(TYPES, main.type)}</select></label><label>难度<select name="level"><option value="">没写</option>${options(RANKS)}</select></label>
          <label>做了几道<input type="number" name="tried" min="1" max="500" required inputmode="numeric" value="${main.n}"></label><label>对了几道<input type="number" name="right" min="0" max="500" required inputmode="numeric"></label><label>用了几分钟<input type="number" name="minutes" min="0" max="600" inputmode="numeric" value="${Math.round(main.n * 1.5)}"></label></div>
        <fieldset><legend>错在哪里</legend>${WHY.map((w) => `<label class="chip"><input type="checkbox" name="why" value="${w}"><span>${w}</span></label>`).join("")}</fieldset>
        <div class="fields two"><label>难题的题号<input type="text" name="no" maxlength="30" autocomplete="off"></label><label class="long">${main.type === "猜子题" ? "先写下你的理由" : "一句自己的话"}<input type="text" name="note" maxlength="200" autocomplete="off"></label></div>
        <div class="acts"><button class="btn">记下来</button></div><p class="told" role="status"></p></form>
      <div class="found"></div>
    </div>`
  const $ = (s) => app.querySelector(s), form = $(".slip"), found = $(".found")
  form.day.value = form.day.max = today()
  // 难度先填上次做这一类时的
  const lastLevel = () => { form.level.value = progress().outside.findLast((e) => e.type === form.type.value)?.level ?? "" }
  lastLevel()
  form.type.addEventListener("change", lastLevel)

  const task = $(".task")
  task.addEventListener("click", (e) => {
    if (!e.target.closest(".turn-over")) return
    const back = task.classList.toggle("over")
    task.querySelector(".front").inert = back
    task.querySelector(".back").inert = !back
    task.querySelector(back ? ".back button" : ".front button").focus({ preventScroll: true })
  })

  form.addEventListener("submit", (e) => {
    e.preventDefault()
    const f = new FormData(form), n = (k) => Math.max(0, Math.round(Number(f.get(k)) || 0)), told = form.querySelector(".told")
    if (n("right") > n("tried")) { told.textContent = `做了 ${n("tried")} 道，对的不会比这个多。`; return form.right.focus() }
    keep((s) => s.outside.push({ id: `${Date.now()}`, day: f.get("day"), type: f.get("type"), level: f.get("level"), tried: n("tried"), right: n("right"), minutes: n("minutes"), why: f.getAll("why"), no: f.get("no").trim(), note: f.get("note").trim() }))
    form.right.value = form.no.value = form.note.value = ""
    for (const c of form.querySelectorAll("[name=why]")) c.checked = false
    told.textContent = "记下了。"
    draw()
    $(".curves")?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" })
  })

  function draw() {
    const state = progress(), { outside, ladder } = state, day = today(), lines = curves(outside, TYPES), week = weeks(outside, day), most = Math.max(...week.map((w) => w.n)), top = topWhy(outside, day), way = climb(ladder, test.pass)
    const lessons = Object.fromEntries(levels.flatMap((l) => l.lessons.map((x) => [x.id, x.title]))), w = why[top.why], five = w ? suggest(problems, state, w, 5) : []
    const say = (e) => `${date(e.day)}，${e.tried} 道对 ${e.right} 道${e.level ? `，${e.level}` : ""}`
    found.innerHTML = `
      ${lines.length ? `<section class="curves"><h2>正确率</h2><div class="many-curves">${lines.map(({ type, points }, k) => `<figure><figcaption>${type}</figcaption>${drawCurve(points.map((e) => ({ v: rate(e), say: say(e) })), { seed: k + 3, guides: rules })}<p class="read">${say(points.at(-1))}</p><p class="tip">${rich(ADVICE[advice(outside, type).kind](advice(outside, type)))}</p></figure>`).join("")}</div></section>
      <section class="weekly"><h2>每周做题量</h2><figure>${drawCurve(week.map((x) => ({ v: most ? x.n / most : 0, label: x.n, say: `${date(x.from)}开始的一周，${x.n} 道` })), { w: innerWidth <= 720 ? 350 : 520, h: 170, right: 20, bottom: 30, top: 36, color: "ochre", seed: 9, guides: (Y, W) => `<path class="axis" d="M4 ${Y(0)}H${W - 6}"/>`, under: week.map((x) => `${Number(x.from.slice(5, 7))}/${Number(x.from.slice(8))}`), ends: [...new Set([week.findIndex((x) => x.n === most), week.length - 1])] })}<p class="read">${date(week.at(-1).from)}开始的一周，${week.at(-1).n} 道</p></figure></section>` : ""}
      <section class="often"><h2>最常见的错因</h2>${w ? `<p>${rich(`最近 14 天写了错因的 ${top.n} 次里，「${top.why}」出现了 ${top.times} 次。`)}</p><ul class="links"><li><a href="#/lesson/${w.lesson}">${w.lesson}　${lessons[w.lesson]}</a></li></ul><a class="btn" href="#/practice/set/${five.map((p) => p.id).join("+")}">做 ${five.length} 道站内题</a>` : `<p>${rich(`${top.n ? `写了错因的记录有 ${top.n} 次，` : ""}数据还不够。写满 3 次，这里会推荐一节课和 5 道题。`)}</p>`}</section>
      <section class="climb"><h2>棋力测试</h2><p>每关 ${test.count} 题，对 ${test.pass} 题过关。${way.top ? `过了 ${way.top}，${date(way.best.get(way.top).day)}，对 ${way.best.get(way.top).right} 题。` : ""}${link(site.test, "去做棋力测试")}</p>
        <ol class="rungs">${RANKS.map((r) => { const b = way.best.get(r), ok = b?.right >= test.pass; return `<li class="${ok ? "ok" : b ? "tried" : ""}${r === way.next ? " next" : ""}"><span>${r}</span><em>${b ? `对 ${b.right}` : ""}</em></li>` }).join("")}</ol>
        <form class="rank"><label>哪一关<select name="rank">${options(RANKS, way.next)}</select></label><label>对了几题<input type="number" name="right" min="0" max="${test.count}" required inputmode="numeric"></label><label>哪天<input type="date" name="day" value="${day}" max="${day}" required></label><button class="btn">记下这一关</button></form></section>
      ${outside.length ? `<section class="kept"><h2>记过的</h2><ul>${outside.slice(-8).reverse().map((e) => `<li><div><strong>${e.type}</strong>　${rich(`${say(e)}${e.minutes ? `，${e.minutes} 分钟` : ""}`)}${e.why.length || e.no || e.note ? `<p>${[e.why.join("、"), e.no && `题号 ${plain(e.no)}`, plain(e.note)].filter(Boolean).join("；")}</p>` : ""}</div><button type="button" class="aid" data-drop="${plain(e.id)}" aria-label="删掉 ${date(e.day)}的${e.type}">删掉</button></li>`).join("")}</ul></section>` : ""}`
  }
  draw()
  // 指到曲线上的点，下面那行字跟着换
  const tell = (e) => { const pt = e.target.closest?.(".pt"), fig = e.target.closest?.("figure"); if (fig?.querySelector(".read")) fig.querySelector(".read").textContent = (pt ?? [...fig.querySelectorAll(".pt")].at(-1)).dataset.say }
  for (const type of ["pointerover", "focusin"]) found.addEventListener(type, tell)
  found.addEventListener("click", (e) => {
    const drop = e.target.closest("[data-drop]")?.dataset.drop
    if (!drop) return
    keep((s) => (s.outside = s.outside.filter((x) => x.id !== drop)))
    draw()
  })
  found.addEventListener("submit", (e) => {
    e.preventDefault()
    const f = new FormData(e.target)
    keep((s) => s.ladder.push({ day: f.get("day"), rank: f.get("rank"), right: Math.min(test.count, Math.max(0, Math.round(Number(f.get("right"))))) }))
    draw()
    found.querySelector(".rank select").focus({ preventScroll: true })
  })
  return { title: "站外练习｜从零学围棋", destroy() {} }
}
