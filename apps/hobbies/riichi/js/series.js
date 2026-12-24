// 一组题，一题接一题：今天的十题、过关、摸底、错题本、每周配的几题，都用它。
import { DRILLS } from "./drills/index.js"
import { back } from "./lesson.js"
import { Quiz } from "./quiz.js"
import { tally } from "./show.js"
import { keep, moveLevel, saveAnswer, setSetting, setting } from "./store.js"

const TIMES = { 0: "不限时", 30: "30 秒", 10: "10 秒", 3: "3 秒" }
export const timerPick = () => `<label class="pickline">限时<select data-s="timer">${Object.entries(TIMES).map(([v, t]) => `<option value="${v}"${Number(v) === setting("timer") ? " selected" : ""}>${t}</option>`).join("")}</select></label>`
export const frame = (title, tools = "", to = "#/practice", text = "全部练习") => `<div class="drill"><div class="lesson-top">${back(to, text)}<p class="where"></p></div><header><h1 tabindex="-1">${title}</h1><div class="drill-tools">${tools}</div></header><div class="room"></div></div>`

// 记下一次答题。level 为假时不影响这种练习升降级（过关、复习用）
export function record({ item, right, tags, secs, picks }, { level = true } = {}) {
  const d = DRILLS[item.k], own = !right && item.habits && picks ? item.habits[picks[0]] : null
  saveAnswer({ k: item.k, g: d.g, right, secs, tags: own ? [own.tag] : tags, item: item.id ? item : null, card: item.card, note: own?.note, count: level })
  keep((s) => { const one = s.drill[item.k]; one.used = [...new Set([...(one.used ?? []), item.id])].filter(Boolean).slice(-60) })
  return level ? moveLevel(item.k, d.levels, d.steps) : 0
}

// list 里可以是题目，也可以是现做一题的函数；marks 是已经答过的对错，用来接着上次。streak 是要连着对几题，上面只画眼下连着的
export function series(app, { list, marks = [], tools = true, brief = false, last = "看结果", onAnswer, onEnd, streak = 0 }) {
  const room = app.querySelector(".room"), where = app.querySelector(".where"), pick = app.querySelector("[data-s=timer]")
  let gone = false, quiz = null
  const line = () => (where.innerHTML = streak ? tally(marks.slice(Math.max(0, Math.min(marks.lastIndexOf(false) + 1, marks.length - 1))), streak) : tally(marks, Math.max(list.length, marks.length)))
  const over = () => marks.length >= list.length
  const show = async () => {
    line()
    const at = marks.length
    let item = list[at]
    if (typeof item === "function") {
      const slow = setTimeout(() => room.classList.add("dealing"), 250)
      item = await item().catch((e) => (console.error(e), null))
      clearTimeout(slow)
      room.classList.remove("dealing")
      if (gone) return
      if (item) list[at] = item
      else return list.splice(at, 1), over() ? end() : show()
    }
    quiz ??= new Quiz(room, {
      tools, brief,
      onAnswer: (x) => { marks.push(!!x.right); line(); onAnswer?.(x, marks); if (over()) { const b = room.querySelector("[data-do=next]"); if (b) b.textContent = quiz.nextLabel = last } },
      onNext: () => (over() ? end() : show()),
    })
    quiz.nextLabel = at < list.length - 1 || streak ? "下一题" : last
    quiz.show(item, { timer: pick ? setting("timer") : 0 })
    scrollTo({ top: 0 })
  }
  const end = () => { quiz?.destroy(); quiz = null; pick?.closest(".pickline").remove(); onEnd(marks) }
  if (pick) pick.onchange = () => setSetting("timer", Number(pick.value))
  return { start: () => (over() ? end() : show()), destroy: () => { gone = true; quiz?.destroy() } }
}
