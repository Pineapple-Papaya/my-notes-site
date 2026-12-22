// 总首页：星图。每个主题是一个星座，里面的项目是星；内容来自 night-areas.js（同步笔记时生成）。
//
// 项目再多也排得下：
//   总图  每个星座最多标 6 颗有名字的星，其余画成小星。点星座那一片，镜头推进去
//   放大  整片天空只放这一个主题；星按行蛇形排开，有多少排多少，超过 12 个就有查找框
//   清单  首页下方，一个主题一列；每列是一个能折叠的窗口，露出 4 个，其余在窗口里上下滑
// 开场动画就是这张图自己：星空从远处冲过来停住，星座一笔一笔连上，标题升起。样式在 night-sky.css。
import { areas } from "./night-areas.js"
import { drawing, setSeed, thumbFor } from "./night-sketch-art.js"
import { plainArt, topicArt } from "./night-sketch-topics.js"

const $ = (s, p = document) => p.querySelector(s)
const all = (s, p = document) => [...p.querySelectorAll(s)]
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const root = document.documentElement
const n1 = (n) => Math.round(n * 10) / 10
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
// 固定种子的随机数：同一张图每次打开都一样
const random = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const seedOf = (s) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483629, 7) + 1

const LABELS = 6 // 总图上一个星座最多标几颗星
const FIND = 12 // 超过这么多就给查找框
const OPENING = 6400 // 开场多长（毫秒），画完自动进入首页

// ---------- 星座的样子（440 × 330） ----------
// stars: [x, y, 名字往右偏, 名字往下偏, 对齐]；前几颗给项目用，多出来的位置只画小星
const shapes = {
  book: {
    figure: "M220 104Q140 56 72 84V262Q140 236 220 296Q300 236 368 262V84Q300 56 220 104Z",
    stars: [[72, 84, 0, -20], [368, 84, 0, -20], [72, 262, 0, 36], [368, 262, 0, 36], [220, 104, 0, -20], [220, 296, 0, 32]],
    links: [[0, 4], [4, 1], [0, 2], [2, 5], [5, 3], [3, 1], [4, 5]],
  },
  pen: {
    figure: "M282 46L322 84L143 262L84 290L104 230Z",
    stars: [[84, 290, 0, 32], [143, 250, 24, 16, "l"], [236, 160, 24, 16, "l"], [322, 84, 20, 8, "l"], [282, 46, 0, -20], [104, 230, -20, 0, "r"]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 1]],
  },
  board: {
    figure: "M95 103L316 68L345 249L124 284Z",
    stars: [[124, 284, 0, 34], [345, 249, 0, 36], [220, 176, 0, 38], [95, 103, 0, -20], [316, 68, 0, -20], [206, 85, 0, -20], [109, 194], [331, 158], [234, 267]],
    links: [[3, 5], [3, 6], [5, 4], [6, 0], [6, 2], [5, 2], [2, 7], [2, 8], [0, 8], [4, 7], [8, 1], [7, 1]],
  },
  // 以后再加主题，先用这个形状
  free: {
    figure: "M80 130L170 70L272 112L356 190L250 270L126 240Z",
    stars: [[80, 130, 0, 36], [170, 70, 0, -20], [272, 112, 0, -20], [356, 190, 0, 36], [250, 270, 0, 36], [126, 240, 0, 36]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]],
  },
}
const spark = (x, y, r) => {
  const k = r * 0.14
  return `M${n1(x)} ${n1(y - r)}Q${n1(x + k)} ${n1(y - k)} ${n1(x + r)} ${n1(y)}Q${n1(x + k)} ${n1(y + k)} ${n1(x)} ${n1(y + r)}Q${n1(x - k)} ${n1(y + k)} ${n1(x - r)} ${n1(y)}Q${n1(x - k)} ${n1(y - k)} ${n1(x)} ${n1(y - r)}Z`
}
// 名字太长就截短，完整的名字留在提示里
const wide = (c) => (c.charCodeAt(0) > 255 ? 1 : 0.55)
const short = (s, max) => {
  let w = 0
  const chars = [...s]
  const cut = chars.findIndex((c) => (w += wide(c)) > max)
  return cut < 0 ? s : chars.slice(0, cut - 1).join("") + "…"
}

function sign(area, i) {
  const { figure, stars, links } = shapes[area.shape] ?? shapes.free
  const T = 1500 + i * 850 // 开场里这个星座从第几毫秒开始画
  const named = area.items.slice(0, LABELS), more = area.items.length - named.length
  const at = (ms) => `style="--t:${Math.round(ms)}ms"`
  const out = [`<path class="sky-figure" ${at(T)} d="${figure}"/>`]
  links.forEach(([a, b], k) => out.push(`<path class="sky-line" pathLength="1" ${at(T + 80 + (k * 800) / links.length)} d="M${stars[a][0]} ${stars[a][1]}L${stars[b][0]} ${stars[b][1]}"/>`))
  stars.slice(named.length).forEach(([x, y]) => out.push(`<path class="sky-dot" ${at(T)} d="${spark(x, y, 6)}"/>`))
  // 没标名字的项目：散在星座周围的小星，避开已有的星和名字
  const rnd = random(seedOf(area.id))
  const busy = stars.flatMap(([x, y, dx, dy], k) => (k < named.length ? [[x, y], [x + dx, y + dy], [x + dx + 40, y + dy], [x + dx - 40, y + dy]] : [[x, y]]))
  for (let k = 0, tries = 0; k < Math.min(more, 30) && tries < 900; tries++) {
    const x = 16 + rnd() * 408, y = 24 + rnd() * 284
    if (busy.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.3) < 27)) continue
    busy.push([x, y])
    out.push(`<path class="sky-dot more" ${at(T + 700 + k * 30)} d="${spark(x, y, 5 + rnd() * 3)}"/>`)
    k++
  }
  named.forEach((it, k) => {
    const [x, y, dx, dy, side = ""] = stars[k]
    out.push(
      `<a class="sky-star ${k % 2 ? "b" : ""}" href="${esc(it.url)}" ${at(T + 260 + k * 110)}><title>${esc(it.name)}：${esc(it.sub || it.meta)}</title><circle cx="${x}" cy="${y}" r="27"/><path d="${spark(x, y, 17)}"/><text class="${side}" x="${x + dx}" y="${y + dy}">${esc(short(it.name, side ? 6 : 8))}</text></a>`,
    )
  })
  return `<section class="sky-sign" data-id="${area.id}"><h2 ${at(T + 500)}><a href="#${area.id}" data-router-ignore data-no-popover="true" aria-label="放大${area.title}">${area.title}</a></h2>
<svg viewBox="0 0 440 330" role="group" aria-label="${area.title}">${out.join("")}</svg></section>`
}

// ---------- 下方清单 ----------
const picture = (area, i) => {
  const it = area.items[i]
  setSeed((i + 1) * 977 + 11)
  return drawing(88, 64, (area.hub ? topicArt[area.id]?.[i] : thumbFor(it.id, it.id === "ai-infra" ? 1 : 0)) ?? plainArt)
}
const column = (area, folded) => `<details class="sky-col" data-id="${area.id}"${folded.includes(area.id) ? "" : " open"}>
<summary><h2>${area.title}</h2><span>${esc(area.blurb)}</span></summary>
<div class="sky-win"><ul>${area.items
  .map((it, i) => `<li><a href="${esc(it.url)}" data-no-popover="true"><i>${picture(area, i)}</i><b>${esc(it.name)}</b><span title="${esc(it.sub)}">${esc(it.sub)}</span><em>${esc(it.meta)}</em></a></li>`)
  .join("")}</ul></div></details>`
function columns(box, { still, store, signal }) {
  for (const col of all(".sky-col", box)) {
    const win = $(".sky-win", col)
    // 上面、下面还有内容时，那一边的边缘淡出
    const edge = () => {
      const more = win.scrollHeight - win.clientHeight
      win.classList.toggle("up", win.scrollTop > 4)
      win.classList.toggle("down", win.scrollTop < more - 4)
      more > 4 ? (win.tabIndex = 0) : win.removeAttribute("tabindex")
    }
    win.addEventListener("scroll", edge, { signal, passive: true })
    const ro = new ResizeObserver(edge)
    ro.observe(win)
    signal.addEventListener("abort", () => ro.disconnect())
    col.addEventListener("toggle", () => {
      edge()
      if (box.isConnected) store("folded", all(".sky-col:not([open])", box).map((c) => c.dataset.id))
    }, { signal })
  }
  // 指到哪个，就把那张小图重新画一遍
  box.addEventListener("pointerover", (e) => {
    const li = e.target.closest("li"), svg = li && $(".sk", li)
    if (!svg || li.contains(e.relatedTarget) || e.pointerType !== "mouse" || still()) return
    svg.classList.remove("sk-draw")
    void svg.getBoundingClientRect()
    svg.classList.add("sk-draw")
  }, { signal })
}

// ---------- 放大一个主题 ----------
function zoomed(box, area, { url, signal }) {
  const groups = [...new Set(area.items.map((i) => i.group ?? ""))]
  const star = (it) =>
    `<li data-find="${esc((it.name + " " + it.sub).toLowerCase())}"><a href="${esc(it.url)}" data-no-popover="true"><svg class="sky-ico" viewBox="0 0 40 40" aria-hidden="true"><path d="${spark(20, 20, 18)}"/></svg><b>${esc(it.name)}</b>${it.sub ? `<span>${esc(it.sub)}</span>` : ""}<em>${esc(it.meta)}</em></a></li>`
  box.innerHTML = `<header><a class="sky-back" href="#" data-sky="back" aria-label="回到整片星空"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4l7-7m-7 7 7 7"/></svg></a><h2 tabindex="-1">${area.title}</h2>
${area.items.length > FIND ? `<input class="sky-find" type="search" autocomplete="off" placeholder="找一找" aria-label="在${area.title}里找">` : ""}${area.hub ? `<a class="sky-hub" href="${url(area.hub)}">目录</a>` : ""}</header>
<div class="sky-paths"><svg class="sky-lines" aria-hidden="true"></svg>${groups.map((g) => `${g ? `<h3>${esc(g)}</h3>` : ""}<ul>${area.items.filter((i) => (i.group ?? "") === g).map(star).join("")}</ul>`).join("")}</div>
<p class="sky-none" role="status" hidden>没有叫这个名字的，换个词试试</p>`
  const paths = $(".sky-paths", box), lines = $(".sky-lines", box), input = $("input", box)
  const lay = () => {
    const width = paths.clientWidth
    if (!width) return
    const found = all("li:not([hidden])", paths).length
    const cols = Math.max(2, Math.min(5, Math.floor(width / 236), Math.max(2, found)))
    const o = paths.getBoundingClientRect()
    let d = ""
    for (const ul of all("ul", paths)) {
      const list = all("li:not([hidden])", ul)
      ul.style.setProperty("--cols", cols)
      list.forEach((li, i) => {
        // 一行从左到右，下一行从右到左，连线就不会来回穿
        const row = Math.floor(i / cols), c = i % cols
        li.style.gridArea = `${row + 1} / ${row % 2 ? cols - c : c + 1}`
        li.style.setProperty("--dy", `${Math.round((random(seedOf(li.dataset.find))() - 0.5) * (width < 700 ? 18 : 44))}px`)
      })
      const mid = list.map((li) => {
        const r = $(".sky-ico", li).getBoundingClientRect()
        return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]
      })
      for (let i = 1; i < mid.length; i++) {
        const [a, b] = [mid[i - 1], mid[i]], k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, gap = Math.min(26, k / 3)
        const ux = ((b[0] - a[0]) / k) * gap, uy = ((b[1] - a[1]) / k) * gap
        d += `M${n1(a[0] + ux)} ${n1(a[1] + uy)}L${n1(b[0] - ux)} ${n1(b[1] - uy)}`
      }
    }
    lines.setAttribute("viewBox", `0 0 ${n1(o.width)} ${n1(o.height)}`)
    lines.innerHTML = `<path class="sky-line" d="${d}"/>`
  }
  input?.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase()
    for (const li of all("li", paths)) li.hidden = !li.dataset.find.includes(q)
    for (const ul of all("ul", paths)) {
      const empty = !$("li:not([hidden])", ul)
      ul.hidden = empty
      if (ul.previousElementSibling?.matches("h3")) ul.previousElementSibling.hidden = empty
    }
    $(".sky-none", box).hidden = Boolean($("li:not([hidden])", paths))
    lay()
  })
  const ro = new ResizeObserver(lay)
  ro.observe(paths)
  document.fonts?.ready.then(() => !signal.aborted && paths.isConnected && lay())
  signal.addEventListener("abort", () => ro.disconnect())
  lay()
  return () => ro.disconnect()
}

// ---------- 背景的星空 ----------
// 每颗星有自己最后停的位置；开场时让它沿着从中心出发的线往外飞，越飞越慢，正好停在那里
function field(canvas, paused, signal) {
  const ctx = canvas.getContext?.("2d")
  if (!ctx) return { warp() {}, sync() {}, zoom() {} }
  const rnd = random(20261222)
  const stars = Array.from({ length: 420 }, () => ({ x: rnd() * 2 - 1, y: rnd() * 2 - 1, r: 0.5 + rnd() * rnd() * 1.7, p: rnd() * 6.28, v: 0.5 + rnd() * 1.6, hot: rnd() < 0.12 }))
  let lens = 1, aim = 1, fx = 0, fy = 0
  let w = 0, h = 0, raf = 0, last = 0, t = 0, start = -1, seen = true, ink = "#fff", glow = "#ffcf7d", mx = 0, my = 0, px = 0, py = 0
  let meteor = { at: 6, x: 0.7, y: 0.1 }
  const color = () => {
    const s = getComputedStyle(canvas)
    ink = s.getPropertyValue("--sky-ink").trim() || ink
    glow = s.getPropertyValue("--sky-a").trim() || glow
  }
  const shoot = (age) => {
    if (age < 0 || age > 1) return
    const x = (meteor.x - age * 0.55) * w, y = (meteor.y + age * 0.32) * h, l = 150 * Math.sin(age * Math.PI)
    const g = ctx.createLinearGradient(x, y, x + l * 0.86, y - l * 0.5)
    g.addColorStop(0, glow)
    g.addColorStop(1, glow + "00")
    ctx.globalAlpha = Math.sin(age * Math.PI)
    ctx.strokeStyle = g
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + l * 0.86, y - l * 0.5)
    ctx.stroke()
  }
  const paint = () => {
    ctx.clearRect(0, 0, w, h)
    const span = 1900, age = start < 0 ? 1 : Math.min(1, (performance.now() - start) / span)
    const left = 3.4 * Math.pow(1 - age, 3), speed = age < 1 ? 10.2 * Math.pow(1 - age, 2) : 0
    const cx = w / 2, cy = Math.min(h, innerHeight) * 0.46
    px += (mx - px) * 0.05
    py += (my - py) * 0.05
    lens += (aim - lens) * 0.11
    if (Math.abs(aim - lens) < 0.002) lens = aim
    ctx.lineCap = "round"
    for (const s of stars) {
      const tx = (s.x * w) / 2, ty = (s.y * h) / 2 + h / 2 - cy
      ctx.strokeStyle = ctx.fillStyle = s.hot ? glow : ink
      if (age < 1) {
        const far = Math.exp(-left * (0.6 + s.v * 0.5)), tail = far * Math.exp(-speed * 0.06)
        ctx.globalAlpha = Math.min(1, age * 5) * (0.35 + 0.55 * far)
        ctx.lineWidth = Math.max(0.6, s.r * (0.5 + far * 0.8))
        ctx.beginPath()
        ctx.moveTo(cx + tx * tail, cy + ty * tail)
        ctx.lineTo(cx + tx * far + 0.1, cy + ty * far)
        ctx.stroke()
      } else {
        ctx.globalAlpha = 0.3 + 0.42 * (0.5 + 0.5 * Math.sin(s.p + t * s.v))
        // 镜头推进：近处（大）的星走得快，远处的走得慢
        const k = 1 + (lens - 1) * (0.35 + s.r * 0.6), x = cx + tx, y = cy + ty
        ctx.beginPath()
        ctx.arc(fx + (x - fx) * k + px * s.r * 5, fy + (y - fy) * k + py * s.r * 5, s.r * Math.sqrt(k), 0, 6.29)
        ctx.fill()
      }
    }
    if (age < 1) return
    shoot((t - meteor.at) / 1.1)
    if (t > meteor.at + 1.2) meteor = { at: t + 9 + rnd() * 9, x: 0.55 + rnd() * 0.45, y: rnd() * 0.3 }
  }
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    if (start < 0 && lens === aim && now - last < 40) return // 停住以后每秒 25 帧就够
    t += Math.min(0.1, (now - last) / 1000)
    last = now
    if (start >= 0 && performance.now() - start > 1900) start = -1
    paint()
  }
  const sync = () => {
    cancelAnimationFrame(raf)
    if (signal.aborted || !w) return
    if (paused() || reduced.matches || !seen || document.hidden || $("dialog[open]")) {
      start = -1
      lens = aim
      meteor.at = Math.max(meteor.at, t + 3)
      return paint()
    }
    last = performance.now()
    raf = requestAnimationFrame(loop)
  }
  const size = () => {
    const d = Math.min(2, devicePixelRatio || 1)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = Math.max(1, w * d)
    canvas.height = Math.max(1, h * d)
    ctx.setTransform(d, 0, 0, d, 0, 0)
    color()
    sync()
  }
  const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => ((seen = e.isIntersecting), sync()))
  ro.observe(canvas)
  io.observe(canvas)
  document.addEventListener("visibilitychange", sync, { signal })
  document.addEventListener("themechange", () => requestAnimationFrame(() => (color(), sync())), { signal })
  addEventListener("pointermove", (e) => e.pointerType === "mouse" && ((mx = 0.5 - e.clientX / innerWidth), (my = 0.5 - e.clientY / innerHeight)), { signal, passive: true })
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
  })
  return {
    warp() {
      start = performance.now()
      meteor = { at: t + 1.5, x: 0.95, y: 0.06 }
      sync()
    },
    zoom(to, x, y, now) {
      aim = to
      fx = x
      fy = y
      if (now) lens = to
      sync()
    },
    sync,
  }
}

// 去掉网址里的 #主题；放在沙盒里打开时改不了历史记录，就退回普通的 #
const leave = (how) => {
  try {
    history[how]({}, "", location.pathname + location.search)
  } catch {
    location.hash = ""
  }
}

// ---------- 首页 ----------
let current // 当前这张首页；换页后作废
export function sky({ article, url, last, resume, paused, signal, icons, load, store }) {
  const folded = [load("folded", [])].flat()
  for (const a of areas) for (const it of a.items) it.url = url(it.href)
  const old = all(".sky-list", article)
  const go = resume ? { href: last.href, title: last.title, tag: "最近亮起的一颗", note: "接着读" } : { href: areas[0].items[0].url, title: areas[0].items[0].name, tag: "从这颗星开始", note: areas[0].items[0].sub }
  article.insertAdjacentHTML(
    "afterbegin",
    `<div class="sky-home"><section class="sky" aria-label="星图"><canvas aria-hidden="true"></canvas>
<div class="sky-top"><h1>Welcome to my homepage!</h1><p>My name is pineapple-papaya.</p></div>
<div class="sky-map" style="--n:${areas.length}">${areas.map(sign).join("")}</div>
<div class="sky-zoom" hidden></div>
<div class="sky-foot"><button type="button" data-do="intro">${icons.reset}重播开场</button><button type="button" data-do="motion" class="n-motion"></button></div></section>
<div class="sky-below"><section class="sky-now"><a class="sky-resume" href="${esc(go.href)}"${resume ? ' data-resume="true"' : ""} data-no-popover="true"><small>${go.tag}</small><b>${esc(go.title)}</b><span>${esc(go.note)}</span></a><i class="sky-review" hidden></i></section>
<section class="sky-cols" aria-label="全部项目">${areas.map((a) => column(a, folded)).join("")}</section></div></div>`,
  )
  old.forEach((el) => el.remove())
  const home = $(".sky", article), map = $(".sky-map", home), zoom = $(".sky-zoom", home), top = $(".sky-top", home)
  const night = field($("canvas", home), paused, signal)
  const still = () => paused() || reduced.matches
  columns($(".sky-cols", article), { still, store, signal })
  let stop, from, turn = 0
  const set = (area) => {
    stop?.()
    stop = null
    map.hidden = top.hidden = Boolean(area)
    zoom.hidden = !area
    zoom.replaceChildren()
    if (area) stop = zoomed(zoom, area, { url, signal })
  }
  // 镜头：以星座的中心为准，一边放大一边换场；星空跟着往前走一点
  const camera = async (id, into) => {
    const at = $(`.sky-sign[data-id="${id}"]`, map)
    const move = (el, frames, ms, easing) => el.animate?.(frames, { duration: ms, easing, fill: "both" })?.finished?.catch(() => {})
    const spot = () => {
      const m = map.getBoundingClientRect(), r = at.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2
      map.style.transformOrigin = `${n1(x - m.left)}px ${n1(y - m.top)}px`
      const c = home.getBoundingClientRect()
      night.zoom(into ? 1.7 : 1, x - c.left, y - c.top)
    }
    if (into) {
      spot()
      map.classList.add("sky-dive")
      at.classList.add("here")
      top.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "both" })
      await move(map, [{ transform: "none", opacity: 1 }, { transform: "scale(1.9)", opacity: 1, offset: 0.7 }, { transform: "scale(2.5)", opacity: 0 }], 620, "cubic-bezier(.55,.05,.7,.6)")
    } else await move(zoom, [{ transform: "none", opacity: 1 }, { transform: "scale(.7)", opacity: 0 }], 300, "ease-in")
    return () => {
      for (const el of [map, top, zoom]) el.getAnimations?.().forEach((x) => x.cancel())
      map.classList.remove("sky-dive")
      at.classList.remove("here")
      if (into) return move(zoom, [{ transform: "scale(.8)", opacity: 0 }, { transform: "none", opacity: 1 }], 420, "cubic-bezier(.2,.7,.2,1)")
      spot()
      top.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 500 })
      move(map, [{ transform: "scale(2.2)", opacity: 0 }, { transform: "none", opacity: 1 }], 560, "cubic-bezier(.2,.7,.2,1)")
    }
  }
  const view = async (moved) => {
    const area = areas.find((a) => "#" + a.id === decodeURIComponent(location.hash)), id = area?.id ?? "", old = home.dataset.view ?? ""
    if (id === old && moved) return
    const mine = ++turn
    home.dataset.view = id
    for (const a of all(".n-nav .n-area")) a.toggleAttribute("aria-current", a.dataset.area === id)
    let arrive
    if (moved) {
      // 从下面或导航点进来时，先把天空移回眼前
      scrollTo({ top: 0, behavior: still() ? "instant" : "smooth" })
      if (!still() && !(id && old)) arrive = await camera(id || old, Boolean(id))
      if (mine !== turn || signal.aborted) return arrive?.()
    }
    set(area)
    arrive?.()
    if (still() || !moved) night.zoom(id ? 1.7 : 1, innerWidth / 2, innerHeight / 2, true)
    if (!moved) return
    if (area) {
      from = area.id
      $("h2", zoom).focus({ preventScroll: true })
    } else if (from) $(`.sky-sign h2 a[href="#${from}"]`, map)?.focus({ preventScroll: true })
  }
  addEventListener("hashchange", () => view(true), { signal })
  addEventListener("popstate", () => view(true), { signal })
  // 点星座那一片就放大；点到有名字的星，直接去那一篇
  home.addEventListener("click", (e) => {
    if (e.target.closest('[data-sky="back"]')) {
      e.preventDefault()
      e.stopPropagation()
      leave("pushState")
      return view(true)
    }
    // SVG 里的链接 Quartz 接不住，会整页重新加载；这里替它换页
    const star = e.target.closest(".sky-star")
    if (star && window.spaNavigate && !e.defaultPrevented && !e.button && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) {
      e.preventDefault()
      return window.spaNavigate(new URL(star.getAttribute("href"), location.href))
    }
    if (e.target.closest("a, button, input")) return
    const box = e.target.closest(".sky-sign")
    if (box) $("h2 a", box).click()
    else if (!zoom.hidden && !getSelection()?.toString()) $('[data-sky="back"]', zoom).click() // 放大以后，点空白的天空就退回来
  }, { signal })
  home.addEventListener("keydown", (e) => e.key === "Escape" && !zoom.hidden && $('[data-sky="back"]', zoom).click(), { signal })
  view(false)
  signal.addEventListener("abort", () => current === me && (current = null))
  const me = (current = { home, night, paused, view })
  return $(".sky-review", article)
}
export const skyMotion = () => current?.night.sync()

// ---------- 开场 ----------
export function opening() {
  const c = current
  if (!c || reduced.matches || c.paused()) {
    root.classList.remove("sky-pending")
    return
  }
  if (!$(".sky-zoom", c.home).hidden) {
    leave("replaceState")
    c.view(false)
  }
  $(".sky-skip")?.remove()
  scrollTo({ top: 0, behavior: "instant" })
  const others = all("#quartz-body .sidebar, #quartz-body footer, .sky-below, .sky-foot")
  others.forEach((el) => (el.inert = true))
  const skip = document.createElement("button")
  skip.type = "button"
  skip.className = "sky-skip"
  skip.textContent = "跳过"
  document.body.append(skip)
  c.home.classList.remove("sky-play")
  void c.home.offsetWidth
  c.home.classList.add("sky-play")
  root.classList.add("sky-open")
  root.classList.remove("sky-pending")
  c.night.warp()
  const quit = new AbortController()
  let timer = 0, over = false
  const end = (now) => {
    if (over) return
    over = true
    clearTimeout(timer)
    quit.abort()
    skip.remove()
    others.forEach((el) => (el.inert = false))
    root.classList.remove("sky-open")
    now ? c.home.classList.remove("sky-play") : setTimeout(() => c.home.classList.remove("sky-play"), 900)
  }
  timer = setTimeout(() => end(false), OPENING)
  skip.addEventListener("click", () => end(true))
  document.addEventListener("keydown", (e) => {
    if (!["Escape", "Enter", " "].includes(e.key) || e.target.closest?.("a, button:not(.sky-skip), input")) return
    e.preventDefault()
    end(true)
  }, { signal: quit.signal })
  document.addEventListener("nav", () => end(true), { signal: quit.signal })
}
