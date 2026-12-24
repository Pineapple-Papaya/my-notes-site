// 练习首页：今天的安排，和每一关的练习、测验。
import { load } from "./data.js"
import { dueSpots } from "./habits.js"
import { sketch } from "./pen.js"
import { due } from "./plan.js"
import { allProblems } from "./practice.js"
import { monday } from "./outside-plan.js"
import { keep, progress, today } from "./progress.js"
import { mine } from "./record.js"
import { plain } from "./terms.js"

const box = (on) => sketch(30, 30, (p) => { p.ink(p.poly([5, 7], [24, 5], [25, 24], [6, 25], [5, 7])); if (on) p.ink(p.curve([8, 15], [13, 21], [27, 3]), "green tick") }, { seed: on ? 5 : 4, cls: "box" })

export function todayList(state, day, known) {
  const { plan } = state, back = due(state.cards, day, known).length, daily = state.daily?.day === day ? state.daily : null
  const out = state.outside.filter((e) => e.day === day).reduce((n, e) => n + e.tried, 0), guess = state.guess.log.filter((e) => e.day === day).length
  const games = state.games.filter((g) => g.day >= monday(day) && g.day <= day && mine(g)).length, again = dueSpots(state.games, day).length
  return [
    { id: "daily", href: "#/practice/today", name: "站内 10 道，先复习错题", note: daily ? `做了 ${daily.done} 道` : back ? `${back} 道错题到日子了` : "", min: plan.reviewMin, done: !!daily && daily.done >= daily.items.length },
    ...(again ? [{ id: "again", href: "#/play/again", name: "重考自己下错的地方", note: `${again} 处到日子了`, min: 0, done: false }] : []),
    { id: "outside", href: "#/outside", name: `站外练习 ${plan.outside} 道`, note: out ? `记了 ${out} 道` : "", min: plan.outsideMin, done: out >= plan.outside },
    { id: "guess", href: "#/guess", name: `预判训练 ${plan.guess} 道`, note: guess ? `做了 ${guess} 道` : "", min: plan.guessMin, done: guess >= plan.guess },
    { id: "note", name: "写下今天最容易错的一种情况", note: "", min: plan.noteMin, done: !!state.notes[day] },
    { id: "games", href: "#/play", name: `周末下 ${plan.games} 盘 9 路棋，下完复盘`, note: games ? `这周下了 ${games} 盘` : "", min: 0, done: games >= plan.games },
  ]
}

export async function hubPage(app) {
  const levels = await load("levels.json"), problems = await allProblems(), known = new Set(problems.map((p) => p.id))
  app.innerHTML = `
    <div class="page hub">
      <h1 tabindex="-1">练习</h1>
      <section class="day"><h2>今天</h2><ol class="todo"></ol><button type="button" class="aid tune">调整安排</button></section>
      <section class="sets"><h2>每一关的练习</h2><ul></ul></section>
      <dialog class="sheet tuning" aria-labelledby="tune-title"></dialog>
    </div>`
  const $ = (s) => app.querySelector(s)
  function draw() {
    const state = progress(), day = today()
    $(".todo").innerHTML = todayList(state, day, known).map((t) => `
      <li class="${t.done ? "done" : ""}">${box(t.done)}<div>${t.href ? `<a href="${t.href}">${t.name}</a>` : `<label for="note">${t.name}</label>`}${t.note ? `<span>${t.note}</span>` : ""}
        ${t.id === "note" ? `<textarea id="note" rows="2" maxlength="200" placeholder="例如：打吃之前没看自己的断点">${plain(state.notes[day] ?? "")}</textarea>` : ""}</div><em>${t.min ? `${t.min} 分钟` : ""}</em></li>`).join("")
    $(".sets ul").innerHTML = levels.filter((l) => l.practice || l.drill || l.test).map((l) => {
      const mine = problems.filter((p) => p.stage === l.id), done = mine.filter((p) => state.problems[p.id]?.done).length, t = state.tests[l.id]
      return `<li><span class="no">${l.id}</span><strong>${l.title}</strong>
        <span class="do">${l.practice ? `<a href="#/practice/${l.id}">练习</a><em>${done} / ${mine.length}</em>` : l.drill ? `<a href="${l.drill.href}">${l.drill.name}</a>` : ""}</span>
        <span class="do">${l.test ? `<a href="${l.test.href ?? `#/test/${l.id}`}">过关测验</a><em>${t?.passed ? "过关了" : t ? `最好 ${t.best} / ${t.total}` : ""}</em>` : ""}</span></li>`
    }).join("")
  }
  draw()
  $(".todo").addEventListener("change", (e) => {
    if (e.target.id !== "note") return
    const v = e.target.value.trim()
    keep((s) => { if (v) s.notes[today()] = v; else delete s.notes[today()] })
    e.target.closest("li").classList.toggle("done", !!v)
    e.target.closest("li").querySelector(".box").outerHTML = box(!!v)
  })
  const FIELDS = [["reviewMin", "站内练习", "分钟"], ["outside", "站外练习", "道"], ["outsideMin", "站外练习", "分钟"], ["guess", "预判训练", "道"], ["guessMin", "预判训练", "分钟"], ["noteMin", "写一句话", "分钟"], ["games", "周末下棋", "盘"]]
  $(".tune").addEventListener("click", () => {
    const { plan } = progress(), d = $(".tuning")
    d.innerHTML = `<form method="dialog"><h2 id="tune-title">每天怎么安排</h2>${FIELDS.map(([k, name, unit]) => `<label><span>${name}</span><input type="number" name="${k}" min="0" max="120" value="${plan[k]}" inputmode="numeric"><span>${unit}</span></label>`).join("")}
      <div class="acts"><button class="btn" value="save">就这样</button><button class="btn plain" value="">不改了</button></div></form>`
    d.onclose = () => {
      if (d.returnValue !== "save") return
      const form = new FormData(d.querySelector("form"))
      keep((s) => { for (const [k] of FIELDS) { const n = Math.round(Number(form.get(k))); if (n >= 0 && n <= 120) s.plan[k] = n } })
      draw()
    }
    d.returnValue = ""
    d.showModal()
  })
  return { title: "练习｜从零学围棋", destroy() {} }
}
