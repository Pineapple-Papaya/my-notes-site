// 基础课：先讲，再试几题。讲解是一块一块的图，内容都在 data/learn/ 里，加一课不用改代码。
import { load } from "./data.js"
import { back } from "./lesson.js"
import { Quiz } from "./quiz.js"
import { openScene } from "./rules/scene.js"
import { dot, tally } from "./show.js"
import { keep, saveLesson, state, today } from "./store.js"
import { calm, Table } from "./table.js"
import { fates } from "./rules/worth.js"
import { panel } from "./teach.js"
import { barsHtml, coverHtml } from "./yaku-list.js"

const all = (index) => index.parts.flatMap((p) => p.lessons.map((l, i) => ({ ...l, part: p, nth: i + 1 })))
const done = (id, s = state()) => !!s.lessons[id]?.done
// 接下来看哪一课：先走完快的那条线，再接着认役，规则留到后面挑着看；从哪一课开始的，就按次序往下
export function nextOf(index, id) {
  const list = all(index), quick = index.quick.map((k) => list.find((l) => l.id === k)), at = list.findIndex((l) => l.id === id)
  if (!id || index.quick.includes(id)) {
    const next = quick.slice(index.quick.indexOf(id) + 1).concat(quick, list.filter((l) => l.part.file === "yaku")).find((l) => l.id !== id && !done(l.id))
    if (next) return next
  }
  return list.slice(at + 1).concat(list).find((l) => l.id !== id && !done(l.id)) ?? null
}
export const subOf = (l) => `基础课　${l.part.name} 第 ${l.nth} 课`

export async function page(app, { id, go }) {
  const index = await load("learn/index.json"), meta = all(index).find((l) => l.id === id)
  return meta ? lesson(app, index, meta) : contents(app, index)
}

async function contents(app, index) {
  const s = state(), odds = await load("odds.json"), list = all(index), next = nextOf(index), started = list.some((l) => done(l.id, s))
  const tick = (l) => `<span class="tick-box">${done(l.id, s) ? dot(true, l.nth).replace(/^<li[^>]*>|<\/li>$/g, "") : ""}</span>`
  app.innerHTML = `<h1 class="page-title" tabindex="-1">基础课</h1>
    <p class="page-note">先讲，再试几题。一课几分钟，从哪里开始都行。</p>
    <section class="quick"><h2>赶时间，先看这六课</h2>
      <ol class="path">${index.quick.map((k) => list.find((l) => l.id === k)).map((l) => `<li${done(l.id, s) ? ` class="did"` : ""}><a href="#/learn/${l.id}">${l.title}</a></li>`).join("")}</ol>
      ${next ? `<a class="btn" href="#/learn/${next.id}">${started ? "接着看" : "从这里开始"}：${next.title}</a>` : `<a class="btn" href="#/practice/yaku">都学完了，去认役</a>`}</section>
    <div class="shelf learn-shelf">${index.parts.map((p) => `<section><h2>${p.name}</h2>${p.cover ? `<p>${p.about}</p>${coverHtml(odds, index)}` : p.about ? `<p>${p.about}</p>` : ""}<ol>${p.lessons.map((l) => `<li><a href="#/learn/${l.id}"><b>${l.title}</b><span>${l.about}</span></a>${tick({ ...l, nth: 1 })}</li>`).join("")}</ol>${p.end ? `<p class="shelf-end">${p.end.map(([href, text]) => `<a class="link" href="${href}">${text}</a>`).join("")}</p>` : ""}</section>`).join("")}</div>`
  return { title: "基础课" }
}

// 画讲解要用的东西：规则、役的例子、哪些役自己做出来过
async function context() {
  const [book, config] = await Promise.all([load("book.json"), load("rules.json")]), own = state().book
  return { rules: config.sets.majsoul, book, lit: (name) => !!(own[name] ?? own[book.extra[name]?.[0]]), draw: { bars: barsHtml(book), fates: fatesHtml(book) } }
}
// 八局小课开头的「先讲」。基础课讲过的那一块可以直接拿来用，写成 { use: "r6#0" }
export async function introHtml(list) {
  const [rules, yaku, ctx] = await Promise.all([load("learn/rules.json"), load("learn/yaku.json"), context()]), all = { ...rules, ...yaku }
  return list.map((p) => { const [id, n] = p.use?.split("#") ?? []; return panel(id ? all[id].panels[n] : p, ctx) }).join("")
}

async function lesson(app, index, meta) {
  const [file, ctx] = await Promise.all([load(`learn/${meta.part.file}.json`), context()]), { panels, quiz: items } = file[meta.id]
  app.innerHTML = `<div class="lesson learn">
      <div class="lesson-top">${back("#/learn", "基础课")}<p class="where">${meta.part.name}　第 ${meta.nth} 课</p></div>
      <header><h1 tabindex="-1">${meta.title}</h1></header>
      <div class="panels">${panels.map((p) => panel(p, ctx)).join("")}</div>
      <section class="tries"><header><h2>试几题</h2><div class="marks"></div></header><div class="room"></div></section>
    </div>`
  scenes(app)
  const room = app.querySelector(".room"), marks = [], score = () => (app.querySelector(".marks").innerHTML = tally(marks, items.length))
  let quiz = null
  const ask = (i, by) => {
    quiz?.destroy()
    score()
    quiz = new Quiz(room, {
      tools: false, nextLabel: i < items.length - 1 ? "下一题" : "学完了",
      onAnswer: ({ right }) => (marks.push(right), score()),
      onNext: () => (i < items.length - 1 ? ask(i + 1, true) : finish()),
    })
    quiz.show(items[i])
    if (by) app.querySelector(".tries").scrollIntoView({ behavior: calm() ? "auto" : "smooth" })
  }
  const finish = () => {
    quiz?.destroy()
    quiz = null
    saveLesson(meta.id, { step: 0, done: state().lessons[meta.id]?.done ?? today() })
    // 快的那条线走完了，先去认役；别的课挑没把握的看
    const next = nextOf(index, meta.id), right = marks.filter(Boolean).length, drill = !next || (index.quick.includes(meta.id) && index.quick.every((k) => done(k)))
    keep((s) => (s.last = drill ? { hash: "#/practice/yaku", title: "认役", sub: next ? "六课看完了，练一练" : "基础课学完了，练一练" } : { hash: `#/learn/${next.id}`, title: next.title, sub: subOf(next), lesson: next.id }))
    room.innerHTML = `<div class="remember done"><p class="big">${items.length} 题对了 ${right} 题。${!next ? "基础课全部学完了。" : drill ? "六课都看完了，去认几副真的牌。" : `下一课：${next.title}。`}</p>
      <div class="acts">${drill ? `<a class="btn" href="#/practice/yaku">做题：认役</a>` : `<a class="btn" href="#/learn/${next.id}">${next.title}</a>`}<a class="btn plain" href="#/learn">回到基础课</a></div></div>`
    room.querySelector(".btn").focus({ preventScroll: true })
  }
  ask(0)
  keep((s) => (s.last = { hash: `#/learn/${meta.id}`, title: meta.title, sub: subOf(meta), lesson: meta.id }))
  return { title: meta.title, destroy: () => quiz?.destroy() }
}

// 讲解里的牌桌：只看，不能动
export function scenes(root) {
  for (const el of root.querySelectorAll(".panel-scene")) new Table(el, { label: "示意图" }).set(openScene(JSON.parse(el.dataset.scene)))
}
// 吃碰以后三种结果，按常见的排在前面
const fatesHtml = (book) => {
  const g = fates(), rate = (n) => book.items[n].rate, list = (names) => names.sort((a, b) => rate(b) - rate(a)).map((n) => `<li>${n}</li>`).join("")
  return `<div class="fates">${[["没了", g.gone, "ochre"], ["少一番", g.less, ""], ["照旧", g.same, "green"]].map(([t, names, c]) => `<div class="${c}"><h3>${t}</h3><ul>${list(names)}</ul></div>`).join("")}</div>`
}
