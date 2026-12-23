// 手绘图解：四门课、考研、兴趣的动效和页面逻辑（插图在 night-sketch-art.js，样式在 night-sketch.css，说明见 DESIGN.md）。
// 图只做辅助，对读屏软件隐藏；「动态效果」关闭或系统要求减少动态效果时，直接显示画好的样子。
import { drawing, f, sceneFor, setSeed, thumbFor, underline, wob } from "./night-sketch-art.js"

const $ = (s, p = document) => p.querySelector(s)
const all = (s, p = document) => [...p.querySelectorAll(s)]
const reduced = matchMedia("(prefers-reduced-motion: reduce)")

let quiet = () => false
const still = () => quiet() || reduced.matches

// 重新画一遍：去掉再加上 .sk-draw，动画从第一笔开始
function redraw(svg) {
  if (!svg || still()) return
  svg.classList.remove("sk-draw")
  void svg.getBoundingClientRect()
  svg.classList.add("sk-draw")
}

// ---------- 总思维导图 ----------
// 页面里已经是一份带链接的嵌套列表；这里补上连线、折叠按钮和「刚才读到」。
function mindMap(nav, { signal, last }) {
  const box = $(".m-in", nav)
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  svg.setAttribute("class", "sk m-lines")
  svg.setAttribute("aria-hidden", "true")
  box.prepend(svg)
  const rootNode = $(".m-root", nav)
  // 章名是链接，旁边另放一个折叠按钮；分组名本身没有链接，直接变成按钮
  const toggle = (li, host, open) => {
    const label = host.textContent, own = !host.href
    const b = document.createElement("button")
    b.type = "button"
    b.className = own ? host.className : "m-fold"
    own ? host.replaceWith(b) : host.after(b)
    const set = (on) => {
      li.classList.toggle("m-shut", !on)
      const n = all(":scope > ul a", li).length
      b.setAttribute("aria-expanded", String(on))
      b.setAttribute("aria-label", (on ? "收起" : "展开") + label)
      b.textContent = own ? (on ? label : `${label} ${n}`) : on ? "−" : n
    }
    set(open)
    b.addEventListener("click", () => {
      set(li.classList.contains("m-shut"))
      draw()
    }, { signal })
  }
  const narrow = box.clientWidth > 0 && box.clientWidth < 700
  const chapters = all(".m-ch", nav)
  chapters.forEach((ch, i) => {
    const name = $(".m-cn", ch)
    toggle(ch, name, i >= chapters.length - (narrow ? 1 : 3))
    all(".m-g", ch).forEach((g) => toggle(g, $(".m-gn", g), true))
  })
  // 刚才读过的那篇，圈出来
  const here = last && all("a", nav).find((a) => a.href.split("#")[0] === last.split("#")[0])
  if (here) {
    here.classList.add("m-here")
    here.title = "刚才读到这篇"
  }

  let edges = []
  function draw(first) {
    const o = box.getBoundingClientRect()
    if (!o.width) return
    svg.setAttribute("viewBox", `0 0 ${f(o.width)} ${f(o.height)}`)
    setSeed(77)
    edges = []
    const at = (el) => {
      const r = el.getBoundingClientRect()
      return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, y: (r.top + r.bottom) / 2 - o.top, x: (r.left + r.right) / 2 - o.left }
    }
    const link = (from, to, depth, kind, trunk = from) => {
      const a = at(from), b = at(to), t = at(trunk)
      let d
      if (depth < 2 && b.t > t.b && b.l > t.l && b.l < t.r) {
        // 窄屏：下一级排在下面，挂在一条竖线上
        const x = t.l + 14
        d = `M${f(x)} ${f(t.b)}L${f(x + wob(1.2))} ${f(b.y - 14)}Q${f(x)} ${f(b.y)} ${f(x + 14)} ${f(b.y)}L${f(b.l)} ${f(b.y)}`
      } else {
        const right = b.x > a.x
        const x1 = right ? a.r : a.l, x2 = right ? b.l - 3 : b.r + 3, m = (x1 + x2) / 2
        d = `M${f(x1)} ${f(a.y)}C${f(m + wob(3))} ${f(a.y + wob(2))} ${f(m + wob(3))} ${f(b.y + wob(1.5))} ${f(x2)} ${f(b.y)}`
      }
      edges.push({ from, to, d, depth, kind })
    }
    for (const ch of chapters) {
      const name = $(".m-cn", ch)
      link(rootNode, name, 0, "")
      if (ch.classList.contains("m-shut")) continue
      for (const g of all(".m-g", ch)) {
        const gn = $(".m-gn", g),
          kind = [...g.classList].find((c) => c !== "m-g" && c !== "m-shut")
        link(name.parentNode.querySelector(":scope > .m-fold") || name, gn, 1, kind, name)
        if (g.classList.contains("m-shut")) continue
        for (const li of all(":scope > ul > li", g)) link(gn, li, 2, kind)
      }
    }
    svg.innerHTML = edges
      .map((e) => `<path class="sk-ink ${e.kind} d${e.depth}" pathLength="1" style="--k:${e.depth * 6 + Math.floor(wob(2) + 2)}" d="${e.d}"/>`)
      .join("")
    all("path", svg).forEach((el, i) => (edges[i].el = el))
    if (!first) svg.classList.remove("sk-draw")
  }
  // 指到哪个节点，就把它回到中心的那条路描粗
  const trace = (target) => {
    const path = new Set()
    const li = target?.closest(".m-side li")
    for (let n = li; n && nav.contains(n); n = n.parentElement?.closest("li")) path.add(n)
    for (const e of edges) e.el.classList.toggle("on", path.size > 0 && path.has(e.to.closest("li")))
  }
  nav.addEventListener("pointerover", (e) => trace(e.target.closest("a, .m-gn, .m-cn")), { signal })
  nav.addEventListener("pointerleave", () => trace(null), { signal })
  nav.addEventListener("focusin", (e) => trace(e.target), { signal })

  draw(true)
  const once = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return
    once.disconnect()
    redraw(svg)
  }, { threshold: 0.15 })
  once.observe(box)
  let width = box.clientWidth
  const ro = new ResizeObserver(() => {
    if (box.clientWidth === width) return
    width = box.clientWidth
    draw()
  })
  ro.observe(box)
  // 手写字体和宋体加载完，节点会变宽一点，连线要跟上
  document.fonts?.ready.then(() => !signal.aborted && draw(!svg.classList.contains("sk-draw")))
  signal.addEventListener("abort", () => {
    ro.disconnect()
    once.disconnect()
  })
}

// 带 #小节 的链接：图片和流程图是后来才撑开的，会把目标小节挤走。
// 打开后的几秒里，页面一变高就重新对准；读的人一动手就不再管。
function holdAnchor(article, signal) {
  let id = location.hash.slice(1)
  try {
    id = decodeURIComponent(id)
  } catch {}
  const target = id && document.getElementById(id)
  if (!target) return
  const ro = new ResizeObserver(() => target.scrollIntoView({ behavior: "instant" }))
  const stop = () => {
    ro.disconnect()
    clearTimeout(timer)
  }
  const timer = setTimeout(stop, 6000)
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"])
    addEventListener(type, stop, { signal, passive: true, once: true })
  signal.addEventListener("abort", stop)
  ro.observe(article)
}

const courses = ["how-agentic", "agentic-rl", "ai-infra", "ai-books", "kaoyan", "hobbies", "papers"]
// 书单里六本书的文件夹，顺序和 scripts/books.mjs 的 BOOKS 一致
const books = ["nndl-v2", "nndl-ge", "nndl-practice", "llm-agent", "infra-book", "agent-book"]

export function sketch({ slug, article, paused, signal, url, last }) {
  quiet = paused
  const [course, book] = slug.split("/")
  if (slug === "index") return reviewArt(article, signal)
  if (!courses.includes(course)) return
  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          redraw(e.target)
          seen.unobserve(e.target)
        }
    },
    { rootMargin: "0px 0px -8% 0px" },
  )
  signal.addEventListener("abort", () => seen.disconnect())

  const title = $(".center h1.article-title")
  if (title && !$(".sk-under", title)) {
    title.insertAdjacentHTML("beforeend", underline())
    redraw($(".sk-under", title))
  }

  if (article) holdAnchor(article, signal)
  // 考研、兴趣的笔记：配图看到时画一遍；棋盘和小实验换成能操作的
  if (article && $('[data-play^="seg-"]', article))
    import("./night-play-papers.js").then(({ setup }) => !signal.aborted && setup(article)).catch((err) => console.error("[night-play-papers]", err))
  if (article && $("[data-play]", article))
    import("./night-play.js").then(({ setup }) => !signal.aborted && setup(article)).catch((err) => console.error("[night-play]", err))
  for (const svg of all(".tp-fig .sk", article || document)) seen.observe(svg)
  // 同步时已经画进页面里的小图：看到时画一遍，鼠标移上去再画
  for (const svg of all(".tp-card .sk, .sk-thumb .sk", article || document)) {
    seen.observe(svg)
    svg.closest("a, summary, .n-planned")?.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && redraw(svg), { signal })
  }
  const list = article && $(".n-outline", article)
  // How-Agentic 有总思维导图：每篇笔记的标题下面，放一个回到导图的入口
  if (!list) {
    if (title && article && course === "how-agentic" && !slug.endsWith("/index"))
      title.insertAdjacentHTML("afterend", `<a class="sk-back" href="${url("how-agentic/")}#map">在思维导图里看</a>`)
    return
  }
  const nav = $(".n-map", article)
  if (nav) mindMap(nav, { signal, last })
  // 小图：鼠标移到所在的卡片上，就重新画一遍
  const place = (host, i, cls) => {
    const art = thumbFor(course, i)
    if (!art || $(".sk", host)) return
    setSeed((i + 1) * 977 + 11)
    host.insertAdjacentHTML("afterbegin", `<span class="${cls}">${drawing(88, 64, art)}</span>`)
    const svg = $(".sk", host)
    seen.observe(svg)
    host.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && redraw(svg), { signal })
  }
  // How-Agentic 按章号对应；别的课按分组的先后；一本书自己的目录页用这本书的图
  all(".n-chapter > summary, .n-planned", list).forEach((head, i) => {
    const no = Number(($(".n-code", head)?.textContent.match(/\d+/) ?? [])[0]) - 1
    place(head, course === "how-agentic" ? no : books.includes(book) ? books.indexOf(book) : i, "sk-thumb")
  })
  all(".n-volume", article).forEach((card, i) => place(card, i, "sk-cover"))

  reviewArt(article, signal)
}

// 复习卡：每换一张题，换一张对应的图
function reviewArt(article, signal) {
  const panel = article && $(".nr", article)
  if (!panel) return
  const holder = document.createElement("span")
  holder.className = "sk-scene"
  $(".nr-front", panel).append(holder)
  let timer = 0
  const show = () => {
    clearInterval(timer)
    setSeed(4242)
    holder.innerHTML = sceneFor(panel.dataset.scene)
    const svg = $(".sk", holder)
    redraw(svg)
    // 只有「智能体循环」一直在转：四步轮流上色
    const nodes = all(".sk-loop .sk-node", holder)
    if (!nodes.length) return
    let i = 0
    const step = () => nodes.forEach((n, j) => n.classList.toggle("on", j === i % 4))
    step()
    timer = setInterval(() => {
      if (still() || document.hidden) return
      i++
      step()
    }, 1500)
  }
  panel.addEventListener("nr:card", show, { signal })
  signal.addEventListener("abort", () => clearInterval(timer))
  show()
}
