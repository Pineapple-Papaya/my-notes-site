// 一道接一道地做题：练习、复习、每天 10 道和过关测验都走这里。
import { load } from "./data.js"
import { Desk, TALK } from "./desk.js"
import { vary } from "./judge.js"
import { beads } from "./panel.js"
import { rich } from "./terms.js"

const ALIVE = [["我觉得能活", true], ["我觉得是死的", false]]

// items：[{ id, q, turn }]。exam 只答一次、不给提示；onResult 每题出结果时调用；onEnd 全部做完；aside 一直放在旁边的卡片
export async function series(app, { where, title, items, exam = false, onResult, onEnd, from = 0, aside = "" }) {
  const words = await load("kinds.json")
  app.innerHTML = `
    <article class="lesson drill">
      <header><p class="where"></p><h1 tabindex="-1">${title}</h1><ol class="beads" aria-label="做题进度">${items.map(() => "<li></li>").join("")}</ol></header>
      <div class="board"></div>${TALK}
    </article>`
  const $ = (s) => app.querySelector(s), row = [...app.querySelectorAll(".beads li")], results = items.map(() => null)
  const aids = document.createElement("div")
  aids.className = "aids"
  if (!exam) $(".acts").after(aids)
  $(".talk").insertAdjacentHTML("beforeend", aside)
  let at = -1, guess

  const desk = new Desk(app, words, {
    exam,
    onBegin: tools,
    onDone: (info) => {
      const item = items[at]
      if (!results[at]) {
        results[at] = { ...info, item, guess: guess === undefined ? undefined : guess === (item.q.type === "live") }
        mark()
        onResult?.(item, results[at])
      }
      aids.replaceChildren()
      const left = results.some((r) => !r)
      desk.act([
        [left ? "下一题" : "看结果", next],
        ...(exam || desk.input !== "move" ? [] : [["自己摆摆看", () => { desk.play(); desk.act([[left ? "下一题" : "看结果", next], ["回到这道题", () => { desk.again(); tools() }, "plain"]]) }, "plain"]]),
      ])
    },
  })
  const mark = () => beads(row, results, at)
  function tools() {
    if (exam) return
    aids.innerHTML = `<button type="button" class="aid">提示</button><button type="button" class="aid">看讲解</button>`
    const [help, solve] = aids.children
    help.onclick = () => { if (desk.help() === 3) help.disabled = true }
    solve.onclick = () => desk.solve()
  }
  function open(n) {
    at = n
    guess = undefined
    const { q, turn = 0 } = items[n]
    items[n].shown = turn ? vary(q, turn) : q
    desk.open(items[n].shown)
    $(".where").textContent = where(items[n], n)
    mark()
    aids.replaceChildren()
    if (q.guess && !exam) judge()
    else if (!q.lead) tools() // 有开场手的，等它落下来再放按钮，免得被选项挤着跳
    desk.board.host.scrollIntoView({ block: "nearest" })
  }
  // 先判断死活，再动手
  function judge() {
    const go = () => {
      desk.stop()
      desk.phase = "guess"
      desk.board.locked = true
      desk.prompt(desk.text("think"))
      desk.act(ALIVE.map(([label, v]) => [label, () => {
        guess = v
        desk.prompt(desk.text("ask"))
        desk.ready()
        desk.board.focus()
        tools()
      }, "option"]), { focus: false })
      desk.acts.classList.add("options")
    }
    go()
  }
  function next() {
    const n = results.findIndex((r, i) => !r && i > at), m = n < 0 ? results.findIndex((r) => !r) : n
    if (m >= 0) return open(m)
    desk.stop()
    desk.phase = "rest"
    desk.board.locked = true
    aids.replaceChildren()
    at = -1
    mark()
    $(".where").textContent = ""
    const end = onEnd(results)
    desk.ask.innerHTML = end.art ?? ""
    desk.ask.insertAdjacentHTML("beforeend", `<p class="question">${rich(end.text)}</p>${end.more ?? ""}`)
    desk.tell("", "")
    desk.act(end.acts)
  }
  open(from)
  return { title: `${title}｜从零学围棋`, destroy: () => desk.destroy(), desk }
}
