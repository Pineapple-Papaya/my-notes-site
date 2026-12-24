// 一节课五步：先看（一两块讲解）、先选、看结果、记住、换一个（再做两题）。内容都在 data/lessons/ 里。
import { load } from "./data.js"
import { Quiz } from "./quiz.js"
import { sketch } from "./pen.js"
import { litStages, saveLesson, saveAnswer, state, today, keep } from "./store.js"
import { calm } from "./table.js"
import { tableHtml } from "./tables.js"
import { figure, rich } from "./text.js"

const STEPS = ["先看", "先选", "看结果", "记住", "换一个"]
export const back = (to, text) => `<a class="back" href="${to}">${sketch(24, 24, (p) => p.ink(p.arrow([20, 12], [12, 12.5], [4, 12])), { seed: 3 })}${text}</a>`

// 步骤画成一副牌的五块：四组三张，一组两张。走到哪块，哪块就上色
const blocks = () => `<span class="blocks" role="img">${[3, 3, 3, 3, 2].map((n) => `<span>${"<i></i>".repeat(n)}</span>`).join("")}</span>`
function setBlocks(el, at) {
  el.setAttribute("aria-label", at < 5 ? `第 ${at + 1} 步，共 5 步：${STEPS[at]}` : "五步都走完了")
  el.querySelectorAll("span").forEach((g, i) => (g.className = i < at ? "on" : i === at ? "now" : ""))
}

export async function page(app, { id, go }) {
  const levels = await load("levels.json"), level = levels.find((l) => l.id === id.slice(0, 2)), nth = level.lessons.findIndex((l) => l.id === id), meta = level.lessons[nth]
  if (!meta) return (await import("./home.js")).page(app, { go })
  const lesson = (await load(`lessons/${level.id}.json`))[id], rounds = lesson.rounds, learn = await import("./learn.js")
  const top = `<div class="lesson-top">${back("#/", "回到牌桌")}<p class="where">${level.name}　第 ${nth + 1} 课</p></div>`
  // 局还没点亮：讲解先给看，题目等点亮以后再做。这一周推荐的那一课除外
  const lit = litStages().includes(level.id)
  if (!lit && state().plan?.week?.lesson !== id) {
    app.innerHTML = `<div class="lesson">${top}<header><h1 tabindex="-1">${meta.title}</h1></header><div class="panels">${await learn.introHtml(lesson.intro)}</div>
      <div class="shut"><p>${level.name}还没点亮，这里先只有讲解。打完前面一局，或者直接考过它，就能做题了。</p><a class="btn" href="#/pass/${level.id}">直接考过这一局</a></div></div>`
    learn.scenes(app)
    return { title: meta.title }
  }
  app.innerHTML = `
    <div class="lesson">
      ${top}
      <header><h1 tabindex="-1">${meta.title}</h1><p class="steps">${blocks()}<span class="step-name"></span></p></header>
      <details class="fold intro"><summary>讲解</summary><div class="panels"></div></details>
      <div class="room"></div>
    </div>`
  const $ = (c) => app.querySelector(c), room = $(".room"), bar = $(".blocks"), name = $(".step-name"), intro = $(".intro")
  const at = (n) => (setBlocks(bar, n), (name.textContent = STEPS[n] ?? "学完了"))
  let quiz = null
  const saved = state().lessons[id] ?? {}, up = () => scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" })
  intro.querySelector(".panels").innerHTML = await learn.introHtml(lesson.intro)
  learn.scenes(intro)
  // 先看：讲解摊开来读。读完收成一行，做题时想回头看，点开就在
  const read = () => {
    at(0)
    saveLesson(id, { step: 0 })
    intro.open = true
    intro.classList.add("reading")
    room.innerHTML = `<div class="acts"><button type="button" class="btn">试一题</button></div>`
    room.querySelector(".btn").onclick = () => (ask(0, true), up())
  }
  const shut = (hide) => (intro.classList.remove("reading"), (intro.open = false), (intro.hidden = hide))
  // round：第几题；记住放在第一题后面
  const ask = (i, deal) => {
    quiz?.destroy()
    shut(false)
    at(i === 0 ? 1 : 4)
    saveLesson(id, { step: i === 0 ? 0 : i + 1 })
    quiz = new Quiz(room, {
      tools: false, nextLabel: i === 0 ? "记住它" : i < rounds.length - 1 ? "换一个" : "学完了",
      onAnswer: ({ item, right, tags, secs }) => { if (i === 0) at(2); if (i > 0) saveAnswer({ k: `lesson-${level.id}`, g: level.group, right, secs, tags, item: null }) },
      onNext: () => (i === 0 ? remember() : i < rounds.length - 1 ? ask(i + 1) : finish()),
    })
    quiz.show(rounds[i], { intro: deal })
  }
  const remember = () => {
    quiz?.destroy()
    quiz = null
    shut(true)
    at(3)
    saveLesson(id, { step: 1 })
    room.innerHTML = `<div class="remember${calm() ? "" : " draw"}"><div class="picture">${lesson.remember.table ? tableHtml(lesson.remember.table) : figure(lesson.remember.fig, 44)}</div><p>${rich(lesson.remember.text)}</p><div class="acts"><button type="button" class="btn">换一个</button></div></div>`
    const b = room.querySelector(".btn")
    b.onclick = () => ask(1)
    b.focus({ preventScroll: true })
    up()
  }
  const finish = () => {
    quiz?.destroy()
    quiz = null
    shut(true)
    at(5)
    saveLesson(id, { step: 0, done: state().lessons[id]?.done ?? today() })
    const next = lit ? level.lessons[nth + 1] : null
    if (lit) keep((s) => (s.last = next ? { hash: `#/lesson/${next.id}`, title: next.title, sub: `${level.name}　第 ${nth + 2} 课`, lesson: next.id } : { hash: `#/pass/${level.id}`, title: "过关", sub: level.name }))
    room.innerHTML = `<div class="remember done"><p class="big">${rich(lesson.remember.text)}</p>${lesson.story ? `<aside class="story"><p>${lesson.story.text}</p><a href="${lesson.story.url}" target="_blank" rel="noopener">${lesson.story.from}</a></aside>` : ""}
      <div class="acts">${lit ? `<a class="btn" href="${next ? `#/lesson/${next.id}` : `#/pass/${level.id}`}">${next ? next.title : "去过关"}</a><a class="btn plain" href="#/">回到牌桌</a>` : `<a class="btn" href="#/set/week">做这一周的十题</a><a class="btn plain" href="#/outside">回到站外练习</a>`}</div></div>`
    room.querySelector(".btn").focus({ preventScroll: true })
    up()
  }
  if (lit) keep((s) => (s.last = { hash: `#/lesson/${id}`, title: meta.title, sub: `${level.name}　第 ${nth + 1} 课`, lesson: id }))
  const step = saved.step ?? 0
  step === 1 ? remember() : step > 1 ? ask(Math.min(step - 1, rounds.length - 1), true) : read()
  return { title: `${meta.title}`, destroy: () => quiz?.destroy() }
}
