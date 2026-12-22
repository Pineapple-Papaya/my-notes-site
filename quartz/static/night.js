import { attachReview } from "./night-review.js"
import { tech, techMotion } from "./night-tech.js"
import { sketch } from "./night-sketch.js"
import { areas } from "./night-areas.js"
import { opening, sky, skyMotion } from "./night-sky.js"
let reviewMotion
// Night navigation augments the existing Quartz frame; articles, search and SPA stay native.
const root = new URL("../", import.meta.url)
const $ = (s, parent = document) => parent.querySelector(s)
const all = (s, parent = document) => [...parent.querySelectorAll(s)]
const colors = ["#97f4c4", "#c3aaff", "#8fcaff", "#ffcf8a"]
const courses = [
  ["how-agentic", "How-Agentic", "从零开始设计智能体", "book"],
  ["agentic-rl", "Agentic RL", "智能体强化学习实验", "rl"],
  ["ai-infra", "AI Infra", "在 AMD 平台上部署、微调与写算子", "chip"],
  ["ai-books", "AI 书单精读", "六本 AI 书的复习卡与逐节精读", "books"],
]
const safe = (s) =>
  String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;")
const url = (path) => new URL(path, root).href
const key = "night:" + root.pathname
const store = (name, val) => {
  try {
    localStorage.setItem(key + name, JSON.stringify(val))
  } catch {}
}
const load = (name, def) => {
  try {
    return JSON.parse(localStorage.getItem(key + name)) ?? def
  } catch {
    return def
  }
}
const local = (s) => typeof s === "string" && s.startsWith(root.href)
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
let paused = load("paused", false) || reduced.matches,
  events
const paths = {
  close: "M6 6l12 12M18 6 6 18",
  home: "M3 10L12 3l9 7v11h-6v-7H9v7H3Z",
  book: "M12 6Q7 2 2 5v15q5-3 10 1 5-4 10-1V5q-5-3-10 1v15",
  rl: "M2 12h5l3-8 4 16 3-8h5",
  chip: "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 19v3m6-3v3",
  lab: "M8 3h8M10 3v7L3 20q-1 2 2 2h14q3 0 2-2l-7-10V3M7 15h10",
  books: "M4 4h4v16H4zM10 7h4v13h-4zM16.2 6.2l3.4-.9 3.2 14.1-3.4.9z",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  go: "M9 5l7 7-7 7",
  pen: "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4",
  board: "M4 4h16v16H4zM4 12h16M12 4v16",
  star: "M12 3Q13 11 21 12Q13 13 12 21Q11 13 3 12Q11 11 12 3Z",
  search: "M16 16l5 5 M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10",
  save: "M6 3h12v18l-6-4-6 4Z",
  menu: "M3 5h18M3 12h18M3 19h18",
  external: "M5 19 19 5M6 5h13v13",
  pause: "M8 5v14m8-14v14",
  play: "M6 4v16l13-8Z",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  exit: "M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6",
  back: "M20 12H4l7-7m-7 7 7 7",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v6l4 2",
  reset: "M3 10a9 9 0 1 1 2 8M3 4v6h6",
}
function ic(k) {
  return (
    '<svg class="i" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[k] +
    '"/></svg>'
  )
}
const button = (name, label, icon) =>
  `<button type="button" class="n-control" data-do="${name}" title="${label}" aria-label="${label}">${ic(icon)}</button>`
const logo = `<svg class="n-logo" viewBox="0 0 34 36" fill="none" stroke-width="2.7" stroke-linecap="round"><path d="M3 12l14 -8 14 8" stroke="var(--secondary)"/><path d="M3 18l14 -8 14 8" stroke="#57c59b"/><path d="M3 24l14 -8 14 8 -14 8Z" stroke="#489a9b"/></svg>`
function bookmarks() {
  const entries = load("saved", [])
  return Array.isArray(entries)
    ? entries.filter((e) => e && local(e.href) && typeof e.title === "string")
    : []
}
function refresh() {
  const items = bookmarks()
  all(".n-badge").forEach((b) => (b.textContent = items.length))
  all("[data-save]").forEach((b) => {
    const on = items.some((i) => i.href === b.dataset.save)
    b.setAttribute("aria-pressed", String(on))
    b.title = on ? "取消收藏" : "收藏笔记"
    b.setAttribute("aria-label", b.title + " " + b.dataset.title)
  })
}
function bookmark(link, title) {
  const b = document.createElement("button")
  b.type = "button"
  b.className = "n-control n-star"
  b.dataset.save = link
  b.dataset.title = title
  b.innerHTML = ic("save")
  return b
}
function showSaved() {
  const panel = $("#n-saved .n-results")
  panel.replaceChildren()
  for (const item of bookmarks()) {
    const li = document.createElement("div"),
      a = document.createElement("a")
    a.href = item.href
    a.textContent = item.title
    li.append(a, bookmark(item.href, item.title))
    panel.append(li)
  }
  if (!panel.children.length)
    panel.textContent = "还没有收藏。在章节目录或笔记标题旁点书签，即可保存到当前浏览器。"
  refresh()
  if (!$("#n-saved").open) $("#n-saved").showModal()
}
function navigation(slug) {
  const left = $(".sidebar.left"),
    brand = $(".page-title a", left)
  if (!brand) return
  const tree = $(".mobile-explorer", left)
  if (tree) {
    tree.setAttribute("aria-label", "切换文件目录")
    tree.title = "切换文件目录"
  }
  brand.insertAdjacentHTML("afterbegin", logo)
  // 三个主题；正在看的那个主题下面，列出里面的项目（多了只列前几个，其余在「全部」里）
  const here = slug.split("/")
  const sub = (area) => {
    if (!area.items.some((it) => slug.startsWith(it.href)) && here[0] !== area.id) return ""
    const max = area.items.length > 8 ? 7 : 8
    const rows = area.items.slice(0, max)
    const now = area.items.find((it) => slug.startsWith(it.href))
    if (now && !rows.includes(now)) rows[max - 1] = now
    const more = area.items.length > max ? `<a href="${area.hub ? url(area.hub) : root.href + "#" + area.id}">${ic("go")}全部 ${area.items.length} 个</a>` : ""
    return `<small>${area.title}</small>${rows
      .map((it) => {
        const i = courses.findIndex(([folder]) => it.href === folder + "/")
        return `<a${colors[i] ? ` style="--ac:${colors[i]}"` : ""} href="${url(it.href)}" ${it === now ? 'aria-current="true"' : ""}>${ic(courses[i]?.[3] ?? "star")}${safe(it.name)}</a>`
      })
      .join("")}${more}`
  }
  const nav = `<nav class="n-nav" aria-label="学习导航"><small>导航</small>
 <a data-home href="${root.href}" ${slug === "index" ? 'aria-current="page"' : ""}>${ic("home")}首页</a>
 ${areas.map((a) => `<a class="n-area" data-area="${a.id}" href="${slug === "index" ? "#" + a.id : a.hub ? url(a.hub) : root.href + "#" + a.id}" ${slug === "index" ? "data-router-ignore" : ""} ${slug === a.id + "/index" ? 'aria-current="page"' : ""}>${ic({ study: "book", kaoyan: "pen", hobbies: "board" }[a.id] ?? "star")}${a.title}</a>`).join("")}
 <button type="button" data-do="saved">${ic("save")}我的收藏<i class="n-badge"></i></button>${areas.map(sub).join("")}
 <button type="button" data-do="motion" class="n-motion"></button></nav>`
  $(".flex-component", left).insertAdjacentHTML("afterend", nav)
  brand.parentNode.insertAdjacentHTML(
    "beforebegin",
    '<button class="n-mobile n-control" data-do="menu" aria-label="课程菜单">' +
      ic("menu") +
      "</button>",
  )
  $("#quartz-root").insertAdjacentHTML(
    "beforeend",
    `<dialog id="n-menu" class="n-dialog"><div class="n-head">我的学习笔记${button("close", "关闭", "close")}</div>${nav}<button class="n-files" data-do="files">查看全部文件</button></dialog>
 <dialog id="n-saved" class="n-dialog"><div class="n-head">我的收藏${button("close", "关闭", "close")}</div><div class="n-results"></div></dialog>`,
  )
}
function catalog(article, folder) {
  const list = $(".n-outline", article),
    chapters = all(".n-chapter", list)
  const labs = list.classList.contains("n-labs")
  for (const label of all(".n-chapter small", list)) {
    const chunks = label.textContent.trim().split("　")
    if (chunks.length === 2) {
      label.textContent = chunks[0]
      const count = document.createElement("span")
      count.textContent = chunks[1]
      label.append(count)
    }
  }
  const intro = $(".nb-intro", article)
  if (intro) {
    const details = document.createElement("details")
    details.className = "n-help"
    details.innerHTML = "<summary>学习说明</summary>"
    intro.before(details)
    details.append(intro)
  }
  all(".n-row", list).forEach((row) => {
    const a = $("a", row)
    if (!a) return
    const chapter = row.closest("details")
    const heading = chapter && !list.matches(".n-topic, .n-first") ? $(".n-code", chapter).textContent + " " : ""
    const num = labs ? $(".n-type", row).textContent + " " : heading
    const lab = $('a[href*=".htm#w-"]', row)
    if (lab) {
      row.dataset.lab = "true"
      lab.classList.add("n-lab")
      lab.setAttribute("aria-label", a.textContent + " 实验")
    }
    row.append(bookmark(a.href, num + a.textContent))
  })
  const saved = load("chapters:" + folder, null)
  for (const chapter of chapters) {
    const code = $(".n-code", chapter).textContent
    if (saved) chapter.open = saved.includes(code)
    chapter.addEventListener("toggle", () => {
      if (!list.isConnected || list.classList.contains("n-only-labs")) return
      store(
        "chapters:" + folder,
        chapters.filter((c) => c.open).map((c) => $(".n-code", c).textContent),
      )
    })
  }
  if (chapters.length < 2) return
  list.insertAdjacentHTML(
    "beforebegin",
    `<div class="n-actions">
 ${labs ? '<button type="button" data-do="filter">只看实验</button>' : ""}
 <button type="button" data-do="expand">展开全部</button><button type="button" data-do="collapse">收起全部</button></div>`,
  )
  if (labs && location.hash === "#labs") filterLabs(true)
}
function filterLabs(on) {
  const list = $(".n-labs")
  if (!list) return
  list.classList.toggle("n-only-labs", on)
  const btn = $('[data-do="filter"]')
  btn.setAttribute("aria-pressed", String(on))
  btn.textContent = on ? "显示全部笔记" : "只看实验"
  for (const section of all("details", list)) {
    if (on) {
      section.dataset.wasOpen = String(section.open)
      section.open = true
    } else section.open = section.dataset.wasOpen === "true"
  }
}
function setupArticle(slug) {
  const title = $(".center h1.article-title")
  if (!title) return
  const link = new URL(location.pathname, location.origin).href
  const name = title.textContent
  const resume = load("resume", false) === link
  store("resume", false)
  store("last", { href: link, title: name })
  title.append(bookmark(link, name))
  const progress = document.createElement("div")
  progress.className = "n-progress"
  $("#quartz-root").append(progress)
  const read = () => {
    const total = document.documentElement.scrollHeight - innerHeight
    progress.style.width = Math.min(100, (100 * scrollY) / Math.max(1, total)) + "%"
  }
  let timer
  const persist = () => store("pos:" + slug, Math.max(0, scrollY))
  if (resume && !location.hash)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => scrollTo({ top: load("pos:" + slug, 0), behavior: "instant" })),
    )
  window.addEventListener(
    "scroll",
    () => {
      read()
      clearTimeout(timer)
      timer = setTimeout(persist, 140)
    },
    { passive: true, signal: events.signal },
  )
  window.addEventListener("pagehide", persist, { signal: events.signal })
  events.signal.addEventListener("abort", () => clearTimeout(timer))
  read()
}
// 开场动画（night-sky.js）：每个浏览器会话第一次打开首页时播一遍，之后点「重播开场」再看。
// Head.tsx 在画第一帧之前就给页面加上 html.sky-pending，所以首页不会先闪一下。
function welcome() {
  try {
    sessionStorage.setItem(key + "intro", "1")
  } catch {}
  opening()
}
function motion() {
  if (reviewMotion) reviewMotion()
  techMotion(paused)
  document.documentElement.classList.toggle("n-still", paused)
  for (const btn of all(".n-motion"))
    btn.innerHTML =
      ic(paused ? "play" : "pause") + "动态效果<i>" + (paused ? "已暂停" : "已开启") + "</i>"
  skyMotion()
}
function mount() {
  const article = $(".center article"),
    slug = document.body.dataset.slug
  const left = $(".left.sidebar")
  if (!left || !slug || slug === "404" || left.querySelector(".n-nav")) return
  events?.abort()
  events = new AbortController()
  navigation(slug)
  const isHome = slug === "index" && Boolean(article)
  const last = load("last", null)
  let review
  if (isHome)
    review = sky({
      article,
      url,
      last,
      resume: local(last?.href),
      paused: () => paused,
      signal: events.signal,
      icons: { reset: ic("reset") },
      load,
      store,
    })
  else if (article && $(".n-outline", article)) catalog(article, slug)
  else if (article && !slug.endsWith("/index") && !slug.startsWith("tags/")) setupArticle(slug)
  // A course page, or a page inside it that carries its own catalog (a book in AI 书单精读)
  const course = courses.findIndex(
    ([path]) => slug === path + "/index" || (slug.startsWith(path + "/") && slug.endsWith("/index")),
  )
  // 考研和兴趣还没有复习题，不放卡片
  reviewMotion = (isHome || course >= 0) && attachReview({
    before: review ?? $(".n-map-title, .n-catalog-title", article || document),
    course,
    source: url,
    load,
    store,
    paused: () => paused,
    signal: events.signal,
  })
  refresh()
  tech({ slug, article })
  sketch({ slug, article, paused: () => paused, signal: events.signal, url, last: last?.href })
  motion()
  if (isHome && document.documentElement.classList.contains("sky-pending")) welcome()
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("button,a,dialog")
  if (!t) return
  if (t.matches(".n-dialog") && e.target === t) {
    const r = t.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      t.close()
  }
  if (t.matches("a")) {
    t.closest("dialog")?.close()
    if (t.hasAttribute("data-resume")) store("resume", t.href)
  }
  if (t.dataset.save) {
    const href = t.dataset.save,
      items = bookmarks(),
      exists = items.some((i) => i.href === href)
    store(
      "saved",
      exists ? items.filter((i) => i.href !== href) : [{ href, title: t.dataset.title }, ...items],
    )
    refresh()
    if ($("#n-saved")?.open) showSaved()
  }
  switch (t.dataset.do) {
    case "saved":
      t.closest("dialog")?.close()
      showSaved()
      break
    case "close":
      t.closest("dialog").close()
      break
    case "files": {
      t.closest("dialog").close()
      const tree = $(".left .explorer")
      if (tree?.classList.contains("collapsed")) $(".mobile-explorer", tree)?.click()
      break
    }
    case "menu":
      $("#n-menu").showModal()
      break
    case "motion":
      paused = !paused
      store("paused", paused)
      motion()
      break
    case "intro":
      if (!$(".sky-skip")) welcome()
      break
    case "expand":
    case "collapse":
      all(".n-chapter").forEach((d) => (d.open = t.dataset.do === "expand"))
      break
    case "filter": {
      const on = !$(".n-only-labs")
      filterLabs(on)
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search + (on ? "#labs" : ""),
      )
      break
    }
  }
})
document.addEventListener("keydown", (e) => {
  if (
    e.key !== "/" ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    e.target.closest("input,textarea,select,[contenteditable=true]") ||
    $("dialog[open]") ||
    $(".sky-skip")
  )
    return
  const btn = $(".search-button, .search button")
  if (btn) {
    e.preventDefault()
    btn.click()
  }
})
document.addEventListener("nav", mount)
window.addEventListener("hashchange", () => {
  if ($(".n-labs") && (location.hash === "#labs") !== Boolean($(".n-only-labs")))
    filterLabs(location.hash === "#labs")
})
window.addEventListener("storage", refresh)
mount()

// Quartz selects its native tree state on initial navigation. Handle a rotated screen too.
matchMedia("(max-width:800px)").addEventListener("change", (e) => {
  const tree = $(".left .explorer")
  if (e.matches && tree && !tree.classList.contains("collapsed"))
    $(".mobile-explorer", tree)?.click()
  if (!e.matches) $("#n-menu")?.close()
})
