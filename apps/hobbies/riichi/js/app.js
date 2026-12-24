import { calm } from "./table.js"
import { installTiles } from "./tiles.js"

// 每一页只在第一次打开时才下载
const PAGES = [
  [/^#\/learn(?:\/([ry]\d+))?$/, () => import("./learn.js")],
  [/^#\/yaku$/, () => import("./yaku-list.js")],
  [/^#\/lesson\/([es][1-4]-\d)$/, () => import("./lesson.js")],
  [/^#\/pass\/([es][1-4])$/, () => import("./pass.js")],
  [/^#\/start$/, () => import("./start.js")],
  [/^#\/today(?:\/(\d{4}-\d\d-\d\d))?$/, () => import("./today.js")],
  [/^#\/practice(?:\/([a-z-]+))?$/, () => import("./practice.js")],
  [/^#\/set\/([\w-]+)$/, () => import("./set.js")],
  [/^#\/play(?:\/([a-z0-9-]+))?$/, () => import("./play.js")],
  [/^#\/review\/([\w-]+)$/, () => import("./review.js")],
  [/^#\/walk\/([\w-]+)$/, () => import("./walk.js")],
  [/^#\/parallel\/([\w-]+)$/, () => import("./parallel.js")],
  [/^#\/book(?:\/(.+))?$/, () => import("./book.js")],
  [/^#\/lab(?:\/([a-z]+))?$/, () => import("./lab.js")],
  [/^#\/progress$/, () => import("./progress.js")],
  [/^#\/outside(?:\/([\w-]+))?$/, () => import("./outside.js")],
  [/^#\/note\/([\w-]+)$/, () => import("./note.js")],
  [/^#\/about$/, () => import("./about.js")],
]
const app = document.querySelector("#app"), bar = document.querySelector(".bar")
let page, carry, turn = 0

const go = (hash, extra) => {
  carry = extra
  if (location.hash === hash) show()
  else location.hash = hash
}

const readHash = () => { try { return decodeURI(location.hash) } catch { return "#/" } }
async function show() {
  const mine = ++turn, extra = carry, hash = readHash()
  carry = undefined
  const first = !page
  const [match, get] = PAGES.map(([re, get]) => [hash.match(re), get]).find(([m]) => m) ?? [null, () => import("./home.js")]
  const module = await get().catch((e) => (console.error(e), null))
  if (mine !== turn) return
  const draw = async () => {
    page?.destroy?.()
    page = { title: "日麻练习本" }
    let next = page
    try {
      if (!module) throw new Error("页面没有下载下来")
      next = await module.page(app, { id: match?.[1], go, carry: extra })
    } catch (e) {
      console.error(e)
      app.innerHTML = `<p class="trouble">这一页没有加载出来。检查一下网络，再刷新这一页。</p>`
    }
    if (mine !== turn) return next.destroy?.()
    page = next
    document.title = next.title === "日麻练习本" ? next.title : `${next.title}｜日麻练习本`
    bar.classList.toggle("at-home", !match)
    for (const a of bar.querySelectorAll("nav a")) a.toggleAttribute("aria-current", hash.replace("#/yaku", "#/learn").startsWith(a.getAttribute("href")))
    if (first) return
    scrollTo(0, 0)
    app.querySelector("h1")?.focus({ preventScroll: true })
  }
  if (first || calm() || !document.startViewTransition) return draw()
  // 还没演完又翻页，上一段过场会被掐掉，不算出错
  document.startViewTransition(draw).ready.catch(() => {})
}
addEventListener("hashchange", show)

// 深色和浅色：先跟随系统，点过以后记住选择
const root = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)"), button = document.querySelector(".theme")
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : dark.matches)
const label = () => button.setAttribute("aria-label", isDark() ? "换成浅色" : "换成深色")
button.addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark"
  try { localStorage.setItem("theme", root.dataset.theme) } catch {}
  label()
})
dark.addEventListener("change", label)
label()

// 放在别的网站里时，index.html 里有一行 <link rel="up">，写着上一层在哪里：首页左上角的空位就是回去的路
const up = document.querySelector("link[rel=up]")
if (up) bar.insertAdjacentHTML("afterbegin", `<a class="up" href="${up.getAttribute("href")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="ink" d="M20 12.2C14.6 11.7 9.5 12.5 4.3 12.1M10.2 5.8C8.4 8.2 6.4 10.3 4.2 12.1c2.3 1.7 4.2 3.7 5.8 6.2"/></svg>${up.title}</a>`)
installTiles()
show()
