import { stageArt } from "./art.js"
import { dailyItem } from "./daily.js"
import { load } from "./data.js"
import { sketch } from "./pen.js"
import { drawScene } from "./scene.js"
import { parse } from "./rules/tiles.js"
import { CLOSE } from "./show.js"
import { litStages, state, today } from "./store.js"
import { calm, Table } from "./table.js"
import { rich } from "./text.js"

let seen = false // 牌桌只在第一次看到时一笔一笔画出来

export async function page(app, { go }) {
  const [levels, item, basics] = await Promise.all([load("levels.json"), dailyItem(), load("learn/index.json")]), s = state(), lit = litStages(s)
  const done = (l) => l.lessons.filter((x) => s.lessons[x.id]?.done).length
  // 接着上次：先看有没有停在半路的，没有就给下一节还没学的课。摸过底的，先给它推荐的那一局
  const lead = s.start?.lit, order = [...levels].sort((a, b) => (b.id === lead) - (a.id === lead))
  const next = order.filter((l) => lit.includes(l.id)).flatMap((l) => l.lessons.map((x, i) => ({ ...x, level: l, nth: i + 1 }))).find((x) => !s.lessons[x.id]?.done)
  const wait = levels.find((l) => lit.includes(l.id) && !s.passed[l.id])
  const now = next?.level.id ?? wait?.id ?? "s4", fresh = !s.start && !s.last && !Object.keys(s.lessons).length
  const last = s.now ? { tip: "接着上次", hash: "#/play", title: s.now.name ?? "没打完的牌局", sub: s.now.at ?? "" }
    : s.last?.hash && !(s.last.lesson && s.lessons[s.last.lesson]?.done) ? { tip: "接着上次", ...s.last }
      : next ? { tip: Object.keys(s.lessons).length ? "下一课" : "先学这一课", hash: `#/lesson/${next.id}`, title: next.title, sub: `${next.level.name}　第 ${next.nth} 课` }
        : wait ? { tip: "课学完了", hash: `#/pass/${wait.id}`, title: "过关", sub: wait.name } : { tip: "八局都打完了", hash: "#/play", title: "打一场", sub: "和电脑" }
  const stages = Object.fromEntries(levels.map((l) => [l.id, {
    name: l.name,
    state: s.passed[l.id] ? "done" : l.id === now ? "now" : lit.includes(l.id) ? "open" : "shut",
    note: `${l.title}，${s.passed[l.id] ? "过关了" : lit.includes(l.id) ? `学了 ${done(l)} 节，共 ${l.lessons.length} 节` : "还没点亮"}`,
  }]))
  const answered = s.daily[today()]
  // 先看的那六课没看完，纸条下面就留一句；正停在基础课上时，上面已经说了
  const rest = basics.quick.filter((id) => !s.lessons[id]?.done), all = rest.length === basics.quick.length
  const first = fresh || !rest.length || last.hash.startsWith("#/learn") ? "" : `<p class="note-more"><a class="link" href="#/learn${all ? "" : `/${rest[0]}`}">${all ? "役种不熟，先看基础课" : `基础课还差 ${rest.length} 课`}</a></p>`

  app.innerHTML = `
    <div class="home">
      <div class="lead">
        <h1 tabindex="-1">日麻练习本${sketch(360, 20, (p) => p.ink(p.curve([5, 12], [96, 6], [200, 11], [290, 7], [355, 10]), "ochre"), { seed: 4, cls: "under-line" })}</h1>
        <p class="goal">打完这场半庄，你会更快听牌，也更少点炮。</p>
      </div>
      <div class="desk-host"></div>
      <div class="note">${fresh
        ? `<p class="note-small">规则和役种，从头讲</p><a class="note-main" href="#/learn">先看基础课</a><a class="note-side" href="#/start">都会了，先摸个底</a>`
        : `<p class="note-small">${last.tip}</p><a class="note-main" href="${last.hash}">${last.title}</a><p class="note-side">${last.sub}</p>${first}`}</div>
      <section class="today" aria-labelledby="today-title">
        <div class="today-hand"></div>
        <p class="today-line"><strong id="today-title">今天这一手</strong><span>${answered ? "做完了" : rich(item.ask)}</span>${answered ? `<a class="link" href="#/today">再看看</a>` : ""}</p>
      </section>
      <dialog class="sheet" aria-labelledby="sheet-title"></dialog>
      <footer class="foot"><a href="#/outside">站外练习</a><a href="#/about">规则和来源</a></footer>
    </div>`

  // 首页就能打出第一张牌：选中的那张会带进「今天这一手」
  const table = new Table(app.querySelector(".today-hand"), { label: "今天这一手", onDiscard: (t) => go("#/today", { t }) })
  table.set({ hand: parse(item.scene.hand), drawn: item.scene.drawn }, { intro: !seen })
  if (!answered) table.open("discard")

  const host = app.querySelector(".desk-host"), narrow = matchMedia("(max-width: 720px)")
  const draw = () => {
    host.innerHTML = drawScene(narrow.matches ? "tall" : "wide", stages)
    if (!seen && !calm()) host.firstElementChild.classList.add("draw")
    seen = true
  }
  draw()
  narrow.addEventListener("change", draw)

  const sheet = app.querySelector(".sheet")
  const open = (id) => {
    const l = levels.find((x) => x.id === id), on = lit.includes(id), passed = s.passed[id]
    sheet.innerHTML = `
      <div class="sheet-art${calm() ? "" : " draw"}">${stageArt(id)}</div>
      <h2 id="sheet-title">${l.name}　${l.title}</h2><p>${l.about}</p>
      <ol>${l.lessons.map((x) => {
        const d = s.lessons[x.id]?.done
        return `<li><a href="#/lesson/${x.id}">${x.title}</a><em>${d ? "学完了" : on ? "" : "先看讲解"}</em></li>`
      }).join("")}
      <li class="exam"><a href="#/pass/${id}">${on ? "过关" : "直接考过这一局"}</a><em>${passed ? `${passed.right} / ${passed.total}，过了` : l.pass.title}</em></li></ol>
      ${CLOSE}`
    sheet.showModal()
  }
  host.addEventListener("click", (e) => {
    const spot = e.target.closest(".spot")
    if (spot) open(spot.dataset.stage)
  })
  host.addEventListener("keydown", (e) => {
    const spot = e.target.closest(".spot")
    if (!spot || (e.key !== "Enter" && e.key !== " ")) return
    e.preventDefault()
    open(spot.dataset.stage)
  })
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close() })
  return { title: "日麻练习本", destroy: () => narrow.removeEventListener("change", draw) }
}
