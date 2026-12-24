import { Board, calm, stoneIcon } from "./board.js"
import { load } from "./data.js"
import { drawMap, landmark } from "./map.js"
import { createPen, sketch } from "./pen.js"
import { boardAt, REMEMBER } from "./lesson.js"
import { due } from "./plan.js"
import { allProblems } from "./practice.js"
import { dueSpots } from "./habits.js"
import { inputOf, opening, signs, speak } from "./judge.js"
import { lessonState, progress, today } from "./progress.js"
import { rich } from "./terms.js"

let seen = false // 首页只在第一次看到时一笔一笔画出来

function describe(level, now) {
  const { lessons, open } = level, done = lessons.filter((l) => lessonState(l.id).done).length
  if (!open) return { state: "shut", note: "未开放" }
  if (progress().tests[level.id]?.passed) return { state: "done", note: "过关了" }
  if (done === lessons.length) return { state: level.id === now ? "now" : "open", note: level.test ? "还差测验" : "学完了" }
  return { state: level.id === now ? "now" : "open", note: done ? `学了 ${done} / ${lessons.length} 节` : `${lessons.length} 节课` }
}

export async function home(app, go) {
  const levels = await load("levels.json")
  const ready = levels.flatMap((l) => l.lessons.filter((x) => x.file).map((x, i) => ({ ...x, level: l, nth: l.lessons.indexOf(x) + 1 })))
  const next = ready.find((l) => !lessonState(l.id).done) ?? ready.at(-1) // 按顺序，第一节还没学的
  const saved = lessonState(next.id), fresh = !ready.some((l) => lessonState(l.id).done || lessonState(l.id).step)
  const lesson = await load(next.file)
  const step = saved.done ? 0 : (saved.step ?? 0), puzzle = { kind: lesson.kind, ...lesson.boards[boardAt(step)] }
  const { cards } = progress(), known = Object.keys(cards).length ? new Set((await allProblems()).map((p) => p.id)) : null // 有错题才去读题库
  const back = due(cards, today(), known).length, again = dueSpots(progress().games, today()).length, hands = inputOf(puzzle.kind) !== "choose", { turn } = opening(puzzle)

  app.innerHTML = `
    <div class="home">
      <section class="start">
        <div class="lead">
          <h1 tabindex="-1">从零学围棋${sketch(420, 22, (p) => p.ink(p.curve([6, 13], [110, 7], [230, 12], [330, 8], [414, 11]), "ochre"), { seed: 4, cls: "under-line" })}</h1>
          <p class="goal">学完以后，你能自己下完一盘 9 路棋。</p>
          <div class="go">
            <a class="btn" href="#/lesson/${next.id}">${saved.done ? "再走一遍" : fresh ? "开始学" : "继续学习"}</a>
            <p>第 ${next.level.id} 关第 ${next.nth} 课<br><strong>${next.title}</strong></p>
          </div>
          <p class="review">${back ? `<a href="#/practice/review">今天要复习 ${back} 道题</a>` : fresh || again ? "" : "<span>今天没有要复习的题。</span>"}${again ? `<a href="#/play/again">重考自己下错的 ${again} 处</a>` : ""}${progress().current ? `<a href="#/play/game">还有一盘棋没下完</a>` : ""}</p>
        </div>
        <figure class="first">
          <div class="board"></div>
          <figcaption>${stoneIcon(turn)}<span>${rich(speak(puzzle.ask, turn))}</span></figcaption>
        </figure>
      </section>
      <section class="land-of-go"><h2>学习地图</h2><div class="map-host"></div></section>
      <dialog class="sheet" aria-labelledby="sheet-title"></dialog>
    </div>`

  // 首页的棋盘就是下一课的开头：在这里下一手，会接着走进那一课
  const board = new Board(app.querySelector(".board"), { coords: false, onPlay: (i) => go(`#/lesson/${next.id}`, { step: step === REMEMBER ? step + 1 : step, move: hands ? i : undefined }) }).set(puzzle, { intro: !seen && !puzzle.lead })
  for (const n of puzzle.lead ?? []) board.play(board.index(n))
  board.mark(signs(puzzle))

  const host = app.querySelector(".map-host"), narrow = matchMedia("(max-width: 720px)")
  const watch = new IntersectionObserver((list) => {
    for (const { isIntersecting, target } of list) if (isIntersecting) {
      watch.unobserve(target)
      target.classList.replace("wait", "draw")
    }
  }, { threshold: [0, 0.05, 0.2] })
  const draw = () => {
    watch.disconnect()
    host.innerHTML = drawMap(narrow.matches ? "tall" : "wide", levels.map((l) => ({ title: l.title, ...describe(l, next.level.id) })))
    // 滚到眼前才开始画，手机上也能看到后面几关一笔一笔出来
    if (!seen && !calm()) for (const g of host.querySelectorAll(".map > g")) g.classList.add("wait"), watch.observe(g)
    seen = true
  }
  draw()
  narrow.addEventListener("change", draw)

  // 鼠标移到一个地标上，把那张小图重画一遍
  host.addEventListener("pointerover", (e) => {
    const spot = e.target.closest(".spot")
    if (!spot || spot.contains(e.relatedTarget) || e.pointerType !== "mouse" || calm()) return
    spot.classList.remove("draw", "redraw")
    void spot.getBoundingClientRect()
    spot.classList.add("redraw")
  })
  const sheet = app.querySelector(".sheet")
  const open = (id) => {
    const l = levels[id - 1]
    sheet.innerHTML = `
      <div class="scene${calm() ? "" : " draw"}">${landmark(id)}</div>
      <div class="about"><h2 id="sheet-title">第 ${id} 关　${l.title}</h2><p>${l.about}</p>
      <ol>${l.lessons.map((x) => {
        const done = lessonState(x.id).done
        return `<li><span>${x.id}</span>${x.file ? `<a href="#/lesson/${x.id}">${x.title}</a>` : `<span class="title">${x.title}</span>`}<em>${done ? "学完了" : x.file ? "" : l.open ? "还没画好" : "未开放"}</em></li>`
      }).join("")}</ol>
      ${l.practice || l.drill || l.test || l.people ? `<p class="next">${[l.practice && `<a href="#/practice/${id}">这一关的练习</a>`, l.drill && `<a href="${l.drill.href}">${l.drill.name}</a>`, l.outside && `<a href="#/outside/${id}">站外练习单</a>`, l.test && `<a href="${l.test.href ?? `#/test/${id}`}">过关测验</a>`, l.people && `<a href="#/play/people">去和真人下</a>`].filter(Boolean).join("")}</p>` : ""}</div>
      <form method="dialog"><button class="close" aria-label="关上">${sketch(24, 24, (p) => p.ink(p.line(6, 6, 18, 18) + p.line(18, 6, 6, 18)), { seed: 2 })}</button></form>`
    sheet.showModal()
  }
  host.addEventListener("click", (e) => {
    const spot = e.target.closest(".spot")
    if (spot) open(Number(spot.dataset.level))
  })
  host.addEventListener("keydown", (e) => {
    const spot = e.target.closest(".spot")
    if (!spot || (e.key !== "Enter" && e.key !== " ")) return
    e.preventDefault()
    open(Number(spot.dataset.level))
  })
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close() })

  return { title: "从零学围棋", destroy: () => { watch.disconnect(); narrow.removeEventListener("change", draw) } }
}
