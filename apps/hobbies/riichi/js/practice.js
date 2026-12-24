// 练习：四组十几种，每种按关卡出题；还有每天自动配好的十题。
import { deal, DRILLS, ORDER } from "./drills/index.js"
import { load } from "./data.js"
import { sketch } from "./pen.js"
import { Quiz } from "./quiz.js"
import { frame, record, series, timerPick } from "./series.js"
import { DAILY, tenOf } from "./ten.js"
import { half, dueCards, GROUPS, keep, baseRules, setSetting, setting, state, today } from "./store.js"

const levelOf = (k, s = state()) => Math.min(DRILLS[k].levels, s.drill[k]?.level ?? 1)
export const rungs = (n, at) => `<span class="rungs" role="img" aria-label="第 ${at} 级，共 ${n} 级">${Array.from({ length: n }, (_, i) => sketch(16, 20, (p) => { if (i < at) p.fill(p.closed([3, 3], [13, 3.4], [12.6, 17], [3.2, 16.6]), "green full"); p.ink(p.closed([3, 3], [13, 3.4], [12.6, 17], [3.2, 16.6]), i < at ? "green" : "faint") }, { seed: i + 2 })).join("")}</span>`

export async function page(app, { id }) {
  if (id === "ten") return ten(app)
  if (id && DRILLS[id]) return one(app, id)
  const s = state(), due = dueCards(s).length, done = s.daily[`${DAILY}${today()}`]
  app.innerHTML = `
    <h1 class="page-title" tabindex="-1">练习</h1>
    <a class="ten" href="#/practice/ten"><b>今天的十题</b><span>${done ? `做了 ${done.n} 题，对了 ${done.r}` : `6 题这一关，3 题复习，1 题稍难${due ? `。错题本里有 ${due} 题到期` : ""}`}</span></a>
    <div class="shelf">${ORDER.map((g) => `<section><h2>${GROUPS[g]}</h2><ul>${Object.entries(DRILLS).filter(([, d]) => d.g === g).map(([k, d]) => `<li><a href="#/practice/${k}"><b>${d.name}</b><span>${d.note}</span></a>${d.levels > 1 ? rungs(d.levels, levelOf(k, s)) : ""}</li>`).join("")}</ul></section>`).join("")}</div>`
  return { title: "练习" }
}

// 一种练习，一题接一题
async function one(app, k) {
  const d = DRILLS[k], config = await load("rules.json"), rules = baseRules(config), stats = { n: 0, right: 0 }, opened = () => Math.max(state().drill[k]?.top ?? 1, levelOf(k))
  app.innerHTML = frame(d.name, `<label class="pickline">关卡<select data-s="level">${d.about.map((x, i) => `<option value="${i + 1}"${d.steps && i + 1 > opened() ? " disabled" : ""}>${i + 1} 级　${x}</option>`).join("")}</select></label>${["hold", "paint"].includes(k) || k === "read" ? "" : timerPick()}`)
  const $ = (c) => app.querySelector(c), room = $(".room"), where = $(".where"), pick = $("[data-s=level]")
  pick.value = levelOf(k)
  let ready = null, queue = [], gone = false, busy = 0
  const line = (text) => (where.textContent = text ?? (stats.n ? `做了 ${stats.n} 题，对了 ${stats.right}` : d.note))
  const get = () => { const level = levelOf(k); return deal(k, level, { rules, used: new Set(state().drill[k]?.used ?? []) }) }
  const quiz = new Quiz(room, {
    onAnswer(x) {
      const { item } = x
      stats.n++, (stats.right += x.right)
      const moved = record({ ...x, item: { ...item, k } })
      // 改一个条件，紧接着再问一次
      if (item.twist) queue.unshift({ ...item.twist, id: `${item.id}-b`, k, level: item.level })
      if (moved) (pick.value = levelOf(k)), d.steps && [...pick.options].forEach((o, i) => (o.disabled = i + 1 > opened()))
      line(moved ? (moved > 0 ? d.steps ? `最近 10 题对了 8 题，开了 ${levelOf(k)} 级` : `最近 20 题对了八成半以上，升到 ${levelOf(k)} 级` : `先回到 ${levelOf(k)} 级，稳一稳`) : undefined)
      ready ??= queue.length ? null : get()
    },
    onNext: () => next(),
  })
  const next = async () => {
    const mine = ++busy
    let item = queue.shift()
    if (!item) {
      const wait = ready ?? get()
      ready = null
      const slow = setTimeout(() => { if (mine === busy && !gone) room.classList.add("dealing") }, 250)
      item = await wait
      clearTimeout(slow)
      room.classList.remove("dealing")
    }
    if (gone || mine !== busy) return
    if (!item) return void (room.innerHTML = `<p class="trouble">这一级暂时出不了题，换一级试试。</p>`)
    quiz.nextLabel = item.twist ? "改一个条件再问" : "下一题"
    quiz.show(item, { timer: setting("timer") })
    scrollTo({ top: 0 })
  }
  app.querySelector(".drill-tools").onchange = (e) => {
    const what = e.target.dataset.s, v = Number(e.target.value)
    if (what === "timer") setSetting("timer", v)
    if (what === "level") keep((s) => ((s.drill[k] ??= { level: 1, last: "" }), (s.drill[k].level = v), (s.drill[k].last = "")))
    ready = null
    queue = []
    next()
  }
  line()
  await next()
  keep((s) => (s.last = { hash: `#/practice/${k}`, title: d.name, sub: "练习" }))
  return { title: d.name, destroy: () => { gone = true; quiz.destroy() } }
}

// 今天的十题：6 题当前关卡，3 题复习，1 题稍难
async function ten(app) {
  const config = await load("rules.json"), key = `${DAILY}${today()}`, list = await tenOf(state(), baseRules(config))
  app.innerHTML = frame("今天的十题", timerPick())
  const { marks, save, clear } = half(key, list)
  const run = series(app, {
    list, marks,
    onAnswer: (x) => { record(x); keep((s) => (s.daily[key] = { n: marks.length, r: marks.filter(Boolean).length })); save() },
    onEnd: () => {
      clear()
      const slips = {}, room = app.querySelector(".room")
      list.forEach((x, i) => { if (!marks[i]) slips[x.k] = (slips[x.k] ?? 0) + 1 })
      const worst = Object.entries(slips).sort((a, b) => b[1] - a[1])[0]
      room.innerHTML = `<div class="remember"><p class="big">${marks.length} 题对了 ${marks.filter(Boolean).length} 题。${worst ? `错得最多的是${DRILLS[worst[0]].name}，明天会再遇到它们。` : "一题没错，明天给你难一点的。"}</p><div class="acts">${worst ? `<a class="btn" href="#/practice/${worst[0]}">再练${DRILLS[worst[0]].name}</a>` : ""}<a class="btn plain" href="#/">回到牌桌</a></div></div>`
      room.querySelector(".btn").focus({ preventScroll: true })
    },
  })
  await run.start()
  return { title: "今天的十题", destroy: run.destroy }
}
