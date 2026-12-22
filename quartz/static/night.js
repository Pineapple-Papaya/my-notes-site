import { attachReview } from "./night-review.js"
import { tech, techMotion, homeExtras, beamStrip } from "./night-tech.js"
import { sketch } from "./night-sketch.js"
let reviewMotion
// Night navigation augments the existing Quartz frame; articles, search and SPA stay native.
const root = new URL("../", import.meta.url)
const $ = (s, parent = document) => parent.querySelector(s)
const all = (s, parent = document) => [...parent.querySelectorAll(s)]
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("")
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
  raf = 0,
  events,
  resize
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
function tile(i) {
  let a =
    i == 0
      ? seq(
          8,
          (n) => `<ellipse cx="40" cy="40" rx="28" ry="12" transform="rotate(${n * 22.5} 40 40)"/>`,
        ) + '<circle cx="40" cy="40" r="4" fill="currentColor"/>'
      : i == 1
        ? seq(12, (n) => `<path d="M5 ${39 + n} Q22 ${-1 + 2 * n} 39 39 T75 ${27 + n}"/>`)
        : i == 2
          ? seq(6, (n) => `<path d="M12 ${29 + 4 * n}l28 -14 28 14-28 14Z"/>`)
          : seq(7, (n) => `<rect x="23" y="17" width="34" height="46" rx="3" transform="rotate(${-21 + n * 7} 40 62)"/>`) +
            '<path d="M33 30h14M33 36h14M33 42h9"/>'
  return `<span class="tile"><svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width=".95">${a}</svg></span>`
}
function animate() {
  cancelAnimationFrame(raf)
  let c = $(".n-hero canvas"),
    ctx = c.getContext("2d"),
    b = $('.n-hero .n-control[data-do="motion"]')
  b.innerHTML = ic(paused ? "play" : "pause")
  b.title = paused ? "播放波形" : "暂停波形"
  b.setAttribute("aria-label", b.title)
  let px = 0.55,
    py = 0.54,
    mx = px,
    my = py,
    hit = -10,
    tx = 0.5,
    ty = 0.5,
    prev = 0,
    t = 0,
    w,
    h
  const { sin, cos, exp, PI } = Math
  function pos(e) {
    let r = c.getBoundingClientRect()
    mx = (e.clientX - r.left) / r.width
    my = (e.clientY - r.top) / r.height
  }
  c.onpointermove = pos
  c.onpointerleave = () => {
    mx = 0.55
    my = 0.54
  }
  c.onpointerdown = (e) => {
    pos(e)
    tx = mx
    ty = my
    hit = t
  }
  function draw(now) {
    if (!paused) {
      raf = requestAnimationFrame(draw)
      // rest while off screen, under a dialog, or under the welcome intro
      if (
        now - prev < 32 ||
        c.getBoundingClientRect().bottom < 0 ||
        $("dialog[open]") ||
        document.documentElement.classList.contains("ni-lock")
      )
        return
    }
    t += Math.min((now - prev) / 1000, 0.06)
    prev = now
    let r = c.getBoundingClientRect(),
      d = Math.min(devicePixelRatio || 1, 2)
    if (w != r.width || h != r.height) {
      w = r.width
      h = r.height
      c.width = w * d
      c.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
    }
    ctx.clearRect(0, 0, w, h)
    px += (mx - px) * 0.075
    py += (my - py) * 0.075
    const ox = w * (0.605 + 0.06 * (px - 0.5)),
      oy = h * (0.43 + 0.06 * (py - 0.5)),
      R = Math.min(h * 0.312, w * 0.164),
      dt = t - hit
    let rad = ctx.createRadialGradient(ox, oy, 0, ox, oy, R * 1.6)
    rad.addColorStop(0, "#6cffbf3a")
    rad.addColorStop(1, "#76ecdd00")
    ctx.fillStyle = rad
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 120; i++) {
      let x = (((i * 139.91) % 509) / 509) * w,
        y = (((i * i * 19.2) % 277) / 277) * h
      ctx.fillStyle = "rgba(170,224,237," + (0.24 + 0.18 * sin(i + t)) + ")"
      ctx.fillRect(x, y, i % 6 ? 1.2 : 2, i % 6 ? 1.2 : 2)
    }
    let sun = ctx.createLinearGradient(0, oy - R, 0, oy + R)
    sun.addColorStop(0, "#caffc9")
    sun.addColorStop(0.55, "#62efc1")
    sun.addColorStop(1, "#5beadd14")
    ctx.fillStyle = sun
    ctx.save()
    ctx.beginPath()
    ctx.arc(ox, oy, R, 0, 2 * PI)
    ctx.clip()
    let st = Math.max(3, R / 24)
    for (let i = -1; i < 51; i++) {
      let y = oy - R + (i + ((t * 0.8) % 1)) * st
      ctx.fillRect(ox - R, y, 2 * R, st * (0.8 - (0.56 * i) / 50))
    }
    ctx.restore()
    let line = ctx.createLinearGradient(0, 0, w, 0)
    line.addColorStop(0, "#88e6f000")
    line.addColorStop(0.2, "#8fbaff")
    line.addColorStop(0.48, "#79f5db")
    line.addColorStop(0.75, "#bcffd5")
    line.addColorStop(1, "#67bddb88")
    ctx.strokeStyle = line
    ctx.lineWidth = 0.95
    for (let j = 0; j < 46; j++) {
      let z = j / 45
      ctx.beginPath()
      for (let x = 0; x <= w + 4; x += 3) {
        let u = x / w,
          dx = u - px,
          local = exp(-dx * dx * 34),
          ripple = dt < 1.6 ? sin(23 * Math.abs(u - tx) - dt * 10) * exp(-dt * 2.3) * 0.11 : 0
        let y =
          h *
          (0.57 +
            0.31 * z +
            (0.105 + 0.046 * cos(z * 2.9)) * sin(9 * u + 2.9 * z + t * 0.64) +
            0.065 * sin(15 * u - 4 * z - t * 0.5) +
            0.035 * sin(21 * u + z + t * 0.3) -
            0.115 * exp(-((u - 0.34) * (u - 0.34) * 31)) +
            local * (py - 0.52) * 0.33 +
            ripple)
        if (x) ctx.lineTo(x, y)
        else ctx.moveTo(x, y)
      }
      ctx.globalAlpha = 0.95 - 0.8 * z
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    if (dt < 1.6) {
      ctx.strokeStyle = "rgba(174,255,230," + Math.max(0, 0.7 - dt * 0.55) + ")"
      ctx.beginPath()
      ctx.arc(tx * w, ty * h, dt * 112, 0, PI * 2)
      ctx.stroke()
    }
  }
  draw(performance.now())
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
  const nav = `<nav class="n-nav" aria-label="学习导航"><small>学习空间</small>
 <a href="${root.href}" ${slug === "index" ? 'aria-current="page"' : ""}>${ic("home")}首页</a>
 <button type="button" data-do="saved">${ic("save")}我的收藏<i class="n-badge"></i></button>
 <small>课程目录</small>${courses.map(([folder, title, _, icon], i) => `<a style="--ac:${colors[i]}" href="${url(folder + "/")}" ${slug.startsWith(folder + "/") ? 'aria-current="true"' : ""}>${ic(icon)}${title}</a>`).join("")}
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
// "x/index#y" → "x/#y": folder pages are served from their directory
const clean = (path) => String(path).replace(/(^|\/)index(?=#|$)/, "$1")
function home(article) {
  const cards = all(".nb-course", article),
    starts = all(".nb-go a", article)
  if (cards.length !== courses.length) return
  const labs = cards.reduce((n, e) => n + Number(e.dataset.experiments || 0), 0)
  const previous = load("last", null)
  const resume = local(previous?.href)
  const target = resume ? previous.href : url("agentic-rl/web/02-grpo.htm#w-stdnorm")
  const rows = cards
    .map((card, i) => {
      const [folder, name, sub] = courses[i],
        d = card.dataset,
        dest = url(folder + "/")
      // The sync script writes the metric and the quick link; older home pages fall back to the counts.
      const count = d.metric || $(".nb-count", card).textContent.split("，")[0] + (i ? "笔记" : "")
      const quick = d.quick ? url(clean(d.quick)) : i === 0 ? starts[0].href : dest + "#labs"
      const quickTitle =
        d.quickLabel ||
        (i === 0
          ? "读" + (starts[0].textContent.match(/第\s*\d+\s*章/)?.[0] || "最新笔记")
          : Number(d.experiments) + " 个实验")
      return `<div class="n-book nt-spot nt-reveal" style="--ac:${colors[i]};--i:${i}">
   <a class="n-primary" href="${dest}">${tile(i)}<span><span class="nt-idx nt-scramble">${String(i + 1).padStart(2, "0")}</span><strong>${name}</strong><small>${sub}</small></span></a>
   <div class="n-metric"><span>${safe(count)}</span><a href="${safe(quick)}">${ic(d.quickIcon || (i ? "lab" : "book"))}${safe(quickTitle)}</a></div>${ic("go")}</div>`
    })
    .join("")
  const books = cards.find((c) => c.dataset.course === "ai-books")
  const badge = books
    ? `<a class="nt-badge" href="${url("ai-books/")}"><i class="nt-pulse"></i><b>新栏目</b><span>AI 书单精读：${safe($(".nb-count", books).textContent)}</span>${ic("go")}</a>`
    : '<div class="n-kicker">学习手册</div>'
  const stats = all(".nb-stats span[data-k]", article).map((s) => [
    s.dataset.k,
    s.dataset.v,
    s.textContent.replace(/^[\d,]+\s*/, ""),
  ])
  const extras = homeExtras({ stats })
  const original = $(".markdown-rendered", article)
  const details = document.createElement("details")
  details.className = "n-more"
  details.innerHTML = "<summary>课程介绍与原文链接</summary>"
  article.append(details)
  details.append(original)
  article.insertAdjacentHTML(
    "afterbegin",
    `<div class="n-home">
 <section class="n-hero nt-frame"><div class="n-intro">${badge}
 <h1 class="nt-words"><span style="--i:0">我的</span> <span style="--i:1"><strong>AI</strong></span> <span style="--i:2">学习笔记</span></h1><p>跟着 Datawhale 学原理，写代码，做实验；再把六本 AI 书一章一章读透。</p>
 <a class="n-go nt-shiny" href="${safe(target)}" title="${safe(resume ? previous.title : "试试 GRPO 实验")}" ${resume ? 'data-resume="true"' : 'data-router-ignore data-no-popover="true"'}>${ic(resume ? "book" : "lab")}${resume ? "继续阅读" : "试试 GRPO 实验"}${ic("arrow")}</a></div>
 <canvas aria-label="移动指针改变波峰，点击产生涟漪"></canvas>${button("motion", "暂停波形", "pause")}${button("intro", "重播开场动画", "reset")}</section>
 ${extras.after}${beamStrip(colors, `${cards.length} 门课 → 一套笔记`)}
 <div class="n-head"><h2>全部课程</h2><span>${cards.length} 门课程　${labs} 个交互实验</span></div>${rows}</div>`,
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
    const heading = chapter ? $(".n-code", chapter).textContent + " " : ""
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
// The welcome intro (night-intro.js): hacker rain that parts, the welcome lines, then the section
// cards. It opens the home page once per browser session (Head.tsx marks the page html.ni-pending
// before it paints); "重播开场" in the hero plays it again. start runs when the home page shows.
function welcome(start) {
  try {
    sessionStorage.setItem(key + "intro", "1")
  } catch {}
  import("./night-intro.js")
    .then(({ intro }) => intro({ page: $("#quartz-root"), onReveal: start }))
    .catch((err) => {
      console.error("[night-intro]", err)
      document.documentElement.classList.remove("ni-pending")
      start?.()
    })
}
function motion() {
  reviewMotion?.()
  techMotion(paused)
  document.documentElement.classList.toggle("n-still", paused)
  for (const btn of all(".n-motion"))
    btn.innerHTML =
      ic(paused ? "play" : "pause") + "动态效果<i>" + (paused ? "已暂停" : "已开启") + "</i>"
  if ($(".n-hero")) animate()
}
function mount() {
  const article = $(".center article"),
    slug = document.body.dataset.slug
  const left = $(".left.sidebar")
  if (!left || !slug || slug === "404" || left.querySelector(".n-nav")) return
  events?.abort()
  events = new AbortController()
  cancelAnimationFrame(raf)
  resize?.disconnect()
  navigation(slug)
  if (slug === "index" && article) home(article)
  else if (article && $(".n-outline", article)) catalog(article, slug)
  else if (article && !slug.endsWith("/index") && !slug.startsWith("tags/")) setupArticle(slug)
  if ($(".n-hero")) {
    resize = new ResizeObserver(() => {
      if (paused && $(".n-hero")) animate()
    })
    resize.observe($(".n-hero"))
  }
  // A course page, or a page inside it that carries its own catalog (a book in AI 书单精读)
  const course = courses.findIndex(
    ([path]) => slug === path + "/index" || (slug.startsWith(path + "/") && slug.endsWith("/index")),
  )
  reviewMotion = attachReview({
    before: $(".n-map-title, .n-catalog-title, .n-more", article || document),
    hero: $(".n-hero .n-go"),
    course,
    source: url,
    load,
    store,
    paused: () => paused,
    signal: events.signal,
  })
  refresh()
  // Under the welcome intro the home page waits: its entrance effects start once it shows.
  const signal = events.signal
  const start = () => {
    if (signal.aborted) return
    tech({ slug, article, paused: () => paused, signal, colors })
    sketch({ slug, article, paused: () => paused, signal, url, last: load("last", null)?.href })
    motion()
  }
  if (slug === "index" && document.documentElement.classList.contains("ni-pending")) welcome(start)
  else start()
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
      if (!$(".ni")) welcome()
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
    $(".ni")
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
