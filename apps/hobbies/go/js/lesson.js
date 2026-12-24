// 一节课固定五步：先看、先试、看结果、记住、换一个。五步画成一个「正」字。
import { Board, calm } from "./board.js"
import { load } from "./data.js"
import { Desk, TALK } from "./desk.js"
import { createPen } from "./pen.js"
import { lessonState, saveLesson, today } from "./progress.js"
import { rich } from "./terms.js"

// 进度存的是第几段：0 第一个局面，1 记住，2 和 3 是换一个的两题
export const REMEMBER = 1
export const boardAt = (step) => (step <= REMEMBER ? (step === 0 ? 0 : 1) : step - 1)
const STEPS = ["先看", "先试", "看结果", "记住", "换一个", "学完了"]

export function tally(done, total = 5) {
  const p = createPen(12)
  const strokes = [[[8, 9], [24, 8], [41, 9]], [[25, 9], [24.4, 24], [25, 41]], [[26, 24], [38, 23]], [[12.5, 22], [12, 32], [12.6, 41]], [[4, 42], [24, 41], [45, 42]]].slice(0, total)
  return `<svg class="tally" viewBox="0 0 49 50" aria-hidden="true">${strokes.map((s, i) => { const d = p.curve(...s); return `<path class="guide" d="${d}"/><path class="stroke${i < done ? " on" : ""}" pathLength="1" d="${d}"/>` }).join("")}</svg>`
}
export async function findLesson(id) {
  const levels = await load("levels.json"), level = levels.find((l) => l.lessons.some((x) => x.id === id))
  return { level, entry: level?.lessons.find((x) => x.id === id) }
}

export async function lessonPage(app, id, go, start) {
  const { level, entry } = await findLesson(id)
  if (!entry?.file) return null
  const [lesson, words] = await Promise.all([load(entry.file), load("kinds.json")])

  app.innerHTML = `
    <article class="lesson">
      <header><p class="where">第 ${level.id} 关　${level.title}</p><h1 tabindex="-1">${lesson.title}</h1>
        <div class="steps" role="img">${tally(0)}<span></span></div></header>
      <div class="board"></div>${TALK}
    </article>`
  const $ = (s) => app.querySelector(s)
  let step = 0, slips = 0, tried = false, aside = -1 // aside：正课之外的例外看到第几个
  const desk = new Desk(app, words, {
    onTry: () => { if (step === 0 && !tried) count(1); tried = true },
    onSlip: () => { if (aside >= 0) return; slips++; if (!lessonState(id).done) saveLesson(id, { slips }) },
    onDone: () => {
      if (aside >= 0) return desk.act([[lesson.extra.boards[aside + 1] ? "再看一个" : "记住了", () => exception(aside + 1)]])
      if (step === 0) count(2)
      desk.act([[step === 0 ? "接着看" : step === 2 ? "再换一个" : "学完了", () => enter(step + 1)]])
    },
  })
  const { board } = desk
  const question = (n = boardAt(step)) => ({ kind: lesson.kind, wrong: lesson.wrong, ...lesson.words, ...lesson.boards[n] })

  // 走完的步数画成「正」字的笔画，旁边写着现在在做哪一步
  function count(done, label = STEPS[done]) {
    app.querySelectorAll(".tally .stroke").forEach((s, i) => s.classList.toggle("on", i < done))
    $(".tally").classList.toggle("whole", done === 5)
    $(".steps span").textContent = label
    $(".steps").setAttribute("aria-label", `五步走了 ${done} 步，现在是${label}`)
  }
  function enter(to, intro = true) {
    step = to
    if (step >= 4) return finish()
    if (!lessonState(id).done) saveLesson(id, { step, slips }) // 下错几次也记着，刷新后夸奖才不会说错
    if (step === REMEMBER) return remember()
    desk.open(question(), { intro })
    count(step === 0 ? 0 : 4)
    if (step === 0) return
    board.focus()
    board.host.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" })
  }
  function remember() {
    // 刷新后直接回到这一步时，棋盘上也要有刚才的结果
    if (!board.game) desk.reveal(question(0))
    desk.stop()
    desk.phase = "rest"
    board.locked = true
    count(3)
    const f = lesson.figure, { cite } = lesson
    desk.ask.innerHTML = `<div class="figure${f.wide ? " wide" : ""}"></div><p class="remember">${rich(lesson.remember)}</p>${cite ? `<p class="cite">${cite.text.replace("{link}", `<a href="${cite.href}" target="_blank" rel="noopener">${cite.label}</a>`)}</p>` : ""}`
    new Board(desk.ask.firstElementChild, { still: true, sketch: true, coords: false, label: lesson.remember.replace(/[[\]{}]/g, "") }).set(f, { intro: true }).mark(f.marks ?? [])
    desk.tell("", "")
    desk.act([["换一个试试", () => enter(2)]])
  }
  function finish() {
    desk.stop()
    desk.phase = "rest"
    board.locked = true
    saveLesson(id, { step: 0, done: lessonState(id).done ?? today(), slips })
    count(5)
    close(slips ? lesson.praise.retry : lesson.praise.clean, lesson.extra)
  }
  // 正课学完以后，再看几个例外
  function exception(n) {
    const q = lesson.extra.boards[n]
    aside = q ? n : -1
    if (q) return desk.open(q)
    desk.stop()
    desk.phase = "rest"
    board.locked = true
    close(lesson.extra.end)
  }
  function close(text, extra) {
    desk.ask.innerHTML = `<p class="question">${rich(text)}</p>`
    desk.tell("", "")
    // 学完一节，直接指向下一件事：下一课，或者这一关的练习
    const next = level.lessons[level.lessons.indexOf(entry) + 1], { drill } = level
    desk.act([
      ...(extra ? [[extra.label, () => exception(0)]] : []),
      next?.file ? [`下一课　${next.title}`, () => go(`#/lesson/${next.id}`)] : drill ? [`去做${drill.name}`, () => go(drill.href)] : [`做第 ${level.id} 关的练习`, () => go(`#/practice/${level.id}`)],
      ["回到地图", () => go("#/"), "plain"],
      ["再走一遍", () => { slips = 0; tried = false; enter(0) }, "plain"],
    ])
  }

  const saved = lessonState(id)
  if (!saved.done) slips = saved.slips ?? 0
  enter(start?.step ?? (saved.done ? 0 : (saved.step ?? 0)), !start)
  // 在首页棋盘上已经下了一手：接着在这里下。有开场手的，等它落下来
  if (start?.move !== undefined) {
    const put = () => { desk.onBegin = undefined; desk.later(420, () => board.onPlay(start.move)) }
    if (question().lead) desk.onBegin = put; else put()
  }
  return { title: `${lesson.title}｜从零学围棋`, destroy: () => desk.destroy() }
}
