// 进度页：每关掌握到什么程度、错题本、各种记录，还有进度文件的导出和导入。
import { Board } from "./board.js"
import { load } from "./data.js"
import { dueSpots, reviewed } from "./habits.js"
import { vary } from "./judge.js"
import { createPen } from "./pen.js"
import { allProblems, nameOf } from "./practice.js"
import { exportText, importText, progress, today } from "./progress.js"
import { date, daysBetween } from "./review.js"
import { plain, rich } from "./terms.js"
import { weekOf } from "./week.js"

const WORDS = [[0, "还没开始"], [0.01, "刚开始"], [0.4, "正在练"], [0.8, "快掌握了"], [1, "掌握了"]]
// 掌握程度：课占四成，练习占四成，过关测验占两成
export function mastery(level, state, problems) {
  const lessons = level.lessons.filter((l) => state.lessons[l.id]?.done).length, mine = problems.filter((p) => p.stage === level.id), done = mine.filter((p) => state.problems[p.id]?.done).length
  const passed = !!state.tests[level.id]?.passed
  const parts = [[0.4, lessons / (level.lessons.length || 1)], [mine.length ? 0.4 : 0, done / (mine.length || 1)], [level.test ? 0.2 : 0, passed ? 1 : 0]], all = parts.reduce((s, [w]) => s + w, 0)
  const value = parts.reduce((s, [w, v]) => s + w * v, 0) / all
  return { value, word: WORDS.findLast(([v]) => value >= v - 1e-9)[1], lessons, done, count: mine.length, passed }
}
const stroke = (v, seed) => {
  const p = createPen(seed), d = p.curve([5, 10], [60, 7], [130, 11], [200, 8], [235, 10])
  return `<svg class="reach" viewBox="0 0 240 18" aria-hidden="true"><path class="guide" d="${d}"/>${v ? `<path class="got" pathLength="1" stroke-dasharray="${Math.max(0.02, v).toFixed(3)} 2" d="${d}"/>` : ""}</svg>`
}
const when = (due, now) => { const n = daysBetween(now, due); return n <= 0 ? "今天" : n === 1 ? "明天" : date(due) }
// 最近 7 天：做过哪几样就写哪几行
const lately = ({ rows, notes }) => rows.length || notes.length ? `
      <section class="week"><h2>最近 7 天</h2>
        ${rows.length ? `<dl>${rows.map((r) => `<dt><a href="${r.href}">${r.name}</a></dt><dd>${rich(r.text)}</dd>`).join("")}</dl>` : ""}
        ${notes.length ? `<h3>自己写下的</h3><ul>${notes.map((n) => `<li><span>${date(n.day)}</span>${plain(n.text)}</li>`).join("")}</ul>` : ""}</section>` : ""

export async function progressPage(app, go) {
  const levels = await load("levels.json"), { week } = await load("guess/levels.json"), problems = await allProblems(), state = progress(), now = today(), byId = new Map(problems.map((p) => [p.id, p]))
  const cards = Object.entries(state.cards).filter(([id]) => byId.has(id)).sort((a, b) => (a[1].due < b[1].due ? -1 : 1)), ready = cards.filter(([, c]) => c.due <= now).length
  const own = reviewed(state.games).flatMap((g) => g.look.bad).filter((b) => b.card).length, again = dueSpots(state.games, now).length
  app.innerHTML = `
    <div class="page record">
      <h1 tabindex="-1">学到哪里了</h1>
      <ol class="stages">${levels.map((l) => {
        const m = mastery(l, state, problems)
        return `<li><span class="no">${l.id}</span><strong>${l.title}</strong>${stroke(m.value, l.id + 20)}<em>${m.word}</em>
          <p>课 ${m.lessons} / ${l.lessons.length}${m.count ? `　练习 ${m.done} / ${m.count}` : ""}${l.test ? `　测验${m.passed ? "过了" : state.tests[l.id] ? `最好 ${state.tests[l.id].best} / ${state.tests[l.id].total}` : "没考"}` : ""}</p></li>`
      }).join("")}</ol>
${lately(weekOf(state, now, week))}
      <section class="wrongs"><h2>错题本</h2>
        <p>${rich(cards.length ? `一共 ${cards.length} 道，${ready ? `今天该复习 ${ready} 道。` : "今天没有到日子的。"}连续三次不看提示就做对，会自动拿走。` : "还没有错题。做错的题会自动放到这里，隔 1、3、7、14 天再出现。")}</p>
        ${ready ? `<a class="btn" href="#/practice/review">开始复习</a>` : ""}
        ${own ? `<p>${rich(`自己下的棋里，还有 ${own} 处下错的地方要再考，${again ? `今天 ${again} 处。` : "今天没有到日子的。"}`)}</p>${again ? `<a class="btn" href="#/play/again">开始重考</a>` : ""}` : ""}
        <ul class="minis"></ul></section>
      <section class="file"><h2>进度文件</h2><p>${rich("进度只存在这个浏览器里。换电脑或清理浏览器之前，先导出一份。")}</p>
        <div class="acts"><button type="button" class="btn" data-do="out">导出进度</button><button type="button" class="btn plain" data-do="in">导入进度</button><input type="file" accept=".json,application/json" hidden></div><p class="told" role="status"></p></section>
    </div>`
  const $ = (s) => app.querySelector(s), minis = $(".minis")
  for (const [id, c] of cards.slice(0, 12)) {
    const q = byId.get(id), li = document.createElement("li")
    li.innerHTML = `<a href="#/practice/${q.stage}/${id}"><div class="board"></div><span>${nameOf(q) || levels[q.stage - 1].title}<em>${when(c.due, now)}</em></span></a>`
    minis.append(li)
    new Board(li.querySelector(".board"), { still: true, coords: false, label: `第 ${q.stage} 关的错题` }).set(vary(q, 0), { intro: false })
  }
  if (cards.length > 12) minis.insertAdjacentHTML("beforeend", `<li class="more">还有 ${cards.length - 12} 道</li>`)

  const input = $("input[type=file]"), told = $(".told")
  $(".file").addEventListener("click", (e) => {
    const what = e.target.closest("[data-do]")?.dataset.do
    if (what === "in") input.click()
    if (what !== "out") return
    const a = document.createElement("a"), url = URL.createObjectURL(new Blob([exportText()], { type: "application/json" }))
    Object.assign(a, { href: url, download: `围棋进度-${today()}.json` }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    told.textContent = "已导出。"
  })
  input.addEventListener("change", async () => {
    const f = input.files[0]
    if (!f) return
    if (!importText(await f.text())) { told.textContent = "这不是本站导出的进度文件，什么都没有改动。"; input.value = ""; return }
    await progressPage(app, go)
    app.querySelector(".told").textContent = "已导入，和这里原来的进度合在一起了。"
  })
  return { title: "进度｜从零学围棋", destroy() {} }
}
