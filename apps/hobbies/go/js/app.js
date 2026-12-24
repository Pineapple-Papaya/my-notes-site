import { calm } from "./board.js"
import { guessPage } from "./guess.js"
import { home } from "./home.js"
import { hubPage } from "./hub.js"
import { lessonPage } from "./lesson.js"
import { outsidePage } from "./outside.js"
import { playPage } from "./play.js"
import { sketch } from "./pen.js"
import { practicePage, testPage } from "./practice.js"
import { progressPage } from "./progress-page.js"

// 地址 → 页面。返回 null 表示没有这一页，回到地图
const ROUTES = {
  lesson: (app, [id], go, extra) => lessonPage(app, id, go, extra),
  practice: (app, args, go) => (args[0] ? practicePage(app, args, go) : hubPage(app)),
  test: (app, [id], go) => testPage(app, id, go),
  outside: (app, args, go) => outsidePage(app, args, go),
  guess: (app, args, go) => guessPage(app, args, go),
  play: (app, args, go) => playPage(app, args, go),
  progress: (app, _, go) => progressPage(app, go),
}
const TAB = { lesson: "", test: "practice", outside: "practice" } // 这些页面算在哪个导航下面

const app = document.querySelector("#app")
let page, carry, turn = 0

const go = (hash, extra) => {
  carry = extra
  if (location.hash === hash) show()
  else location.hash = hash
}

async function show() {
  const mine = ++turn, [name = "", ...args] = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent), extra = carry
  carry = undefined
  const first = !page
  const draw = async () => {
    page?.destroy()
    let next
    try {
      next = (Object.hasOwn(ROUTES, name) && (await ROUTES[name](app, args, go, extra))) || (await home(app, go))
    } catch (e) {
      console.error(e)
      app.innerHTML = `<p class="trouble">课程没有加载出来。检查一下网络，再刷新这一页。</p>`
      next = { title: "从零学围棋", destroy() {} }
    }
    if (mine !== turn) return next.destroy()
    page = next
    document.title = page.title
    tab(TAB[name] ?? (Object.hasOwn(ROUTES, name) ? name : ""))
    if (first) return
    scrollTo(0, 0)
    app.querySelector("h1")?.focus({ preventScroll: true })
  }
  if (first || calm() || !document.startViewTransition) return draw()
  document.startViewTransition(draw).ready.catch(() => {}) // 换得太快时动画会被取消，页面照样换好；draw 里真出错还是会报
}
addEventListener("hashchange", show)
const line = sketch(44, 9, (p) => p.ink(p.curve([2, 5], [14, 3], [30, 6], [42, 4]), "ochre"), { seed: 8 })
function tab(name) {
  for (const a of document.querySelectorAll(".bar nav a")) {
    const on = a.getAttribute("href") === `#/${name}`
    if (on) a.setAttribute("aria-current", "page")
    else a.removeAttribute("aria-current")
    a.querySelector("svg")?.remove()
    if (on) a.insertAdjacentHTML("beforeend", line)
  }
}

// 深色和浅色：先跟随系统，点过以后记住选择
const root = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)")
const button = document.querySelector(".theme")
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : dark.matches)
const label = () => button.setAttribute("aria-label", isDark() ? "换成浅色" : "换成深色")
button.addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark"
  try { localStorage.setItem("theme", root.dataset.theme) } catch {}
  label()
})
dark.addEventListener("change", label)
label()
show()
