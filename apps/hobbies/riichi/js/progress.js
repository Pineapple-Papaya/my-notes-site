// 进度：四根点棒、错题本、这一周的小结、每天三十分钟、两本账。细项都收起来，点开再看。
import { fourSticks, stageArt } from "./art.js"
import { FEW, lessonOf, nextBasic, weakest, weekKept } from "./advice.js"
import { load } from "./data.js"
import { DRILLS } from "./drills/index.js"
import { openAt } from "./game/study.js"
import { roundName } from "./game/engine.js"
import { guardWeek, habitWeek, weekOf } from "./habits.js"
import { books, NEED, trendOf } from "./ledger.js"
import { sketch } from "./pen.js"
import { minutesOf, planOf, setMinutes } from "./plan.js"
import { wonHand } from "./settle.js"
import { dueCards, exportText, GROUPS, importText, keep, mastery, rulesFor, setSetting, setting, state, today, wipe } from "./store.js"
import { dayText } from "./book.js"
import { calm } from "./table.js"

const FIRST = { hand: "cut", guard: "find", mind: "push", count: "points" }
export async function page(app, { go, carry }) {
  const [config, levels, basics] = await Promise.all(["rules.json", "levels.json", "learn/index.json"].map(load)), s = state(), m = mastery(s), weak = weakest(s), cards = Object.keys(s.cards).length, due = dueCards(s).filter((c) => DRILLS[c.k]).length
  const titleOf = (id) => [...levels.flatMap((l) => l.lessons), ...basics.parts.flatMap((p) => p.lessons)].find((l) => l.id === id)?.title ?? ""
  const note = (g) => (m[g].value === null ? "还没练" : !m[g].n ? "只摸过底" : m[g].n < FEW ? `才 ${m[g].n} 题` : `${Math.round(m[g].value * 100)}%`)
  // 点数最短时，先从认役练起，三级以后再算点
  const first = (g) => (g === "count" && (s.drill.yaku?.level ?? 1) < 3 ? "yaku" : FIRST[g]), course = basics.parts.flatMap((p) => p.lessons), read = course.filter((l) => s.lessons[l.id]?.done).length
  const one = onlyThing(s, titleOf, basics), week = await weekHtml(s, config, one)
  app.innerHTML = `<h1 class="page-title" tabindex="-1">进度</h1>${carry?.note ? `<p class="save-say" role="status">${carry.note}</p>` : ""}
    <div class="now-line"><div class="sticks${calm() ? "" : " draw"}">${fourSticks(Object.keys(GROUPS).map((g) => ({ name: GROUPS[g], value: m[g].value, note: note(g), weak: weak?.g === g })))}</div>
      <div class="now-say"><p class="big">${weak ? `现在最短的是${GROUPS[weak.g]}。` : "题还太少，看不出来。"}</p><p>${weak ? "看最近 40 题，越新的题分量越重。" : "先摸个底，十分钟就知道从哪里练起。"}</p>
        <div class="acts">${weak ? `<a class="btn" href="#/practice/${first(weak.g)}">练${GROUPS[weak.g]}</a>` : `<a class="btn" href="#/start">先摸个底</a>`}${due ? `<a class="btn plain" href="#/set/due">错题本，${due} 题到期</a>` : ""}</div>${cards && !due ? `<p class="small">错题本里有 ${cards} 题，今天没有到期的。</p>` : ""}${read < course.length ? `<p class="small">基础课看了 ${read} 课，共 ${course.length} 课。<a class="link" href="#/learn">${read ? "接着看" : "从头看起"}</a></p>` : ""}</div></div>
    <section class="block"><h2>这一周</h2>${week}</section>
    <section class="block"><h2>今天的安排</h2><div class="plan"></div></section>
    <section class="block"><h2>两本账</h2>${booksHtml(s)}</section>
    <details class="fold block"><summary>设置和存档</summary><div class="settings">${settingsHtml()}</div></details>`
  const plan = app.querySelector(".plan"), drawPlan = () => (plan.innerHTML = planHtml(state(), basics))
  drawPlan()
  plan.onchange = (e) => { setMinutes(e.target.dataset.m, Number(e.target.value)); const open = plan.querySelector("details").open; drawPlan(); plan.querySelector("details").open = open }
  const box = app.querySelector(".settings"), say = (text) => (box.querySelector(".save-say").textContent = text)
  box.onchange = async (e) => {
    const el = e.target
    if (el.dataset.set) return setSetting(el.dataset.set, el.checked)
    if (el.type !== "file" || !el.files[0]) return
    const ok = importText(await el.files[0].text())
    if (ok) go("#/progress", { note: "导入好了，接着练吧。" })
    else say("这个文件读不懂，不是从这里导出的。")
  }
  box.onclick = (e) => {
    const b = e.target.closest("[data-a]")
    if (!b) return
    if (b.dataset.a === "out") {
      const a = document.createElement("a")
      a.href = URL.createObjectURL(new Blob([exportText()], { type: "application/json" }))
      a.download = `日麻练习本-${today()}.json`
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 5000)
      say("导出好了。换一台电脑，在这里导入就能接着练。")
    }
    if (b.dataset.a === "in") box.querySelector("input[type=file]").click()
    if (b.dataset.a === "wipe") {
      if (b.dataset.sure) { wipe(); return go("#/progress") }
      b.dataset.sure = 1
      b.textContent = "全部清掉，确定？"
      setTimeout(() => { if (b.isConnected) delete b.dataset.sure, (b.textContent = "清空记录") }, 4000)
    }
  }
  return { title: "进度" }
}

// 下周只练一件事：先看打牌的习惯，再看防守的漏，最后看哪一项最短
export function onlyThing(s, titleOf = () => "", basics = null) {
  const h = habitWeek(s), g = guardWeek(s)
  if (h.enough && h.tag) return { text: h.text, advice: h.advice, href: "#/set/habit", go: "练五题" }
  if (g.tag) return { text: g.text, advice: g.advice, href: "#/set/guard", go: "练五题", small: h.enough ? "" : `和电脑打了 ${h.hands} 局，打牌的习惯还看不出来。` }
  const w = weekKept(s), l = lessonOf(w, basics, s)
  return { text: w.why, advice: `先看${l.basic ? "基础课" : "这一课"}：${titleOf(l.id)}。`, href: l.href, go: "去上这一课", small: h.enough ? "" : `和电脑打了 ${h.hands} 局，打牌的习惯还看不出来。` }
}
// 每周的手绘小结：最漂亮的一手、最稳的一次防守、下周只练一件事
async function weekHtml(s, config, one) {
  const from = weekOf(), best = bestWin(s, config, from), guard = s.guard.filter((g) => g.day >= from).sort((a, b) => b.steps - a.steps)[0]
  const pencil = sketch(120, 60, (p) => p.fill("M18 44L82 12L92 26L30 54Z", "ochre").ink(p.poly([18, 44], [82, 12], [92, 26], [30, 54], [18, 44]) + p.line(28, 39, 39, 50) + p.line(72, 17, 82, 31)).ink(p.curve([10, 57], [40, 60], [80, 54], [112, 57]), "green"), { seed: 6 })
  return `<div class="week"><div class="week-part"><h3>最漂亮的一手</h3>${best ? `<p class="week-hand">${wonHand(best)}</p><p>${best.names.join("、")}，${best.total} 点</p><p class="small">${dayText(best.day)}　${best.round}</p>` : `<p class="week-none">这一周还没和过牌。</p>`}</div>
    <div class="week-part"><h3>最稳的一次防守</h3>${guard ? `<p class="week-art">${stageArt("s1")}</p><p>连着 ${guard.steps} 巡都打最安全的一档，守到流局</p><p class="small"><a class="link" href="#/review/${guard.id}">${dayText(guard.day)}　${guard.round}</a></p>` : `<p class="week-art">${stageArt("s1", "ghost")}</p><p class="week-none">还没有。别人立直时守到流局，就会记在这里。</p>`}</div>
    <div class="week-part"><h3>接下来只练一件事</h3><p class="week-art">${pencil}</p><p>${one.text}${one.advice}</p><p><a class="link" href="${one.href}">${one.go}</a></p>${one.small ? `<p class="small">${one.small}</p>` : ""}</div></div>`
}
// 这一周打点最高的一次和牌。账上记着每次多少点，找到那一场，再把那一局重放一遍
function bestWin(s, config, from) {
  const list = s.ledger.filter((g) => g.day >= from && g.pts.length && s.games.some((x) => x.id === g.id)).sort((a, b) => Math.max(...b.pts) - Math.max(...a.pts))
  for (const g of list.slice(0, 2)) {
    const game = s.games.find((x) => x.id === g.id), rules = rulesFor(config, game), top = Math.max(...g.pts)
    for (const r of game.rounds) {
      const over = openAt(r, rules).over, w = over?.type === "win" && over.wins.find((x) => x.p === game.me)
      if (w && w.r.pay.total === top) return { tiles: w.tiles, t: w.t, melds: w.melds, names: w.r.yaku.map((y) => y.name), total: top, day: g.day, round: roundName(r.setup) }
    }
  }
  return null
}

const planHtml = (s, basics) => {
  const list = planOf(s, today(), basics), min = minutesOf(s), all = Object.values(min).reduce((a, b) => a + b, 0), NAME = { cards: nextBasic(basics, s) ? "错题，没有就看基础课" : "错题", drill: "做牌或防守，隔天换", mind: "博弈", look: "重看一手，或打几局" }
  return `<ul class="lines">${list.map((x) => `<li class="${x.done ? "did" : ""}"><span class="mins">${x.min ? `${x.min} 分钟` : ""}</span>${x.href ? `<a href="${x.href}">${x.name}</a>` : `<b>${x.name}</b>`}${x.done && x.href ? "<span>做过了</span>" : ""}</li>`).join("")}</ul>
    <details class="fold"><summary>一共 ${all} 分钟，改一改</summary><div class="mins-edit">${Object.keys(NAME).map((k) => `<label class="pickline">${NAME[k]}<select data-m="${k}">${[0, 5, 10, 15, 20].map((n) => `<option value="${n}"${n === min[k] ? " selected" : ""}>${n ? `${n} 分钟` : "不做"}</option>`).join("")}</select></label>`).join("")}</div></details>`
}

const line = (name, value, more = "") => `<li><span>${name}</span><b>${value}</b>${more ? `<em>${more}</em>` : ""}</li>`
function booksHtml(s) {
  const b = books(s.ledger), { decide: d, result: r } = b, share = (x) => (x.value === null ? "还没遇到" : `${x.value}%`), of = (x) => (x.b ? `${x.b} 次里 ${x.a} 次` : ""), rate = (n) => (b.sure ? `${n}%` : "再打几局")
  if (!b.games) return `<p>和电脑打完一场，这里就会分开记：左边是决定得好不好，右边是结果怎么样。</p>`
  const trend = b.long ? `<div class="trends">${[["和牌率", "win", "green"], ["点炮率", "deal", "ochre"]].map(([name, key, c]) => trendHtml(name, trendOf(s.ledger, key), c)).join("")}</div>` : ""
  return `<div class="books"><div><h3>决定</h3><ul class="facts">${line("每打一张少看的进张", d.loss.value === null ? "还没有" : `${d.loss.value} 张`, d.loss.n ? `看了 ${d.loss.n} 次` : "")}${line("该守的时候守住了", share(d.fold), of(d.fold))}${line("和攻守起点表一致", share(d.match), of(d.match))}${line("终局条件算对", share(d.goal), of(d.goal))}</ul></div>
    <div><h3>结果</h3><ul class="facts">${line("平均顺位", r.rank, `${b.games} 场`)}${line("和牌率", rate(r.win))}${line("点炮率", rate(r.deal))}${line("平均打点", r.points === null ? "还没和过" : `${r.points} 点`)}${line("立直率", rate(r.riichi))}${line("副露率", rate(r.open))}</ul></div></div>
    <p class="small">${b.long ? `打了 ${b.hands} 局。` : `才打了 ${b.hands} 局，运气成分还很大。${b.sure ? "" : `满 ${NEED.rate} 局再看和牌率、点炮率，`}满 ${NEED.trend} 局才画走势。`}先看左边那本。</p>${trend}`
}
function trendHtml(name, list, c) {
  const top = Math.max(30, ...list), at = (v, i) => [20 + (i * 260) / Math.max(1, list.length - 1), 74 - (v / top) * 58]
  return `<figure class="trend">${sketch(300, 96, (p) => { p.ink(p.line(10, 78, 290, 77), "faint").ink(p.curve(...list.map(at)), `${c} bold`); list.forEach((v, i) => { const [x, y] = at(v, i); p.fill(p.blob(x, y, 4), `${c} full`).raw(`<text class="tick late" style="--k:${i}" x="${x}" y="${y - 9}" text-anchor="middle">${v}%</text>`) }); p.raw(`<text class="tick" x="20" y="94">早</text><text class="tick" x="280" y="94" text-anchor="end">近</text>`) }, { seed: name.length + list.length })}<figcaption>${name}</figcaption></figure>`
}

const settingsHtml = () => `${[["sort", "对局时自动理牌"], ["drops", "摸切的牌画深一点"], ["sound", "落牌的声音"], ["mood", "连着点炮两次时问一声"]].map(([k, t]) => `<label class="check"><input type="checkbox" data-set="${k}"${setting(k) ? " checked" : ""}>${t}</label>`).join("")}
  <p>记录只存在这个浏览器里。清掉浏览器数据之前，先导出一份。</p><div class="acts"><button type="button" class="btn" data-a="out">导出</button><button type="button" class="btn plain" data-a="in">导入</button><button type="button" class="btn plain" data-a="wipe">清空记录</button></div><input type="file" accept=".json,application/json" hidden aria-label="选一个导出过的文件"><p class="save-say" role="status"></p>`
