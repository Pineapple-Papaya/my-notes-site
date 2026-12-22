// 总首页：星图。夜空分成几大块，一个主题一块，每块是一个真实的星座；内容来自 night-areas.js（同步笔记时生成）。
//
//   总图  只有星座和主题的名字，不写里面有什么。点一块，镜头推进去
//   放大  这个主题里的项目，一个项目一小块，有多少排多少，超过 12 个就有查找框
//   清单  首页下方，一个主题一列；每列是一个能折叠的窗口，露出 4 个，其余在窗口里上下滑
// 开场动画就是这张图自己：星空从远处冲过来停住，星座一颗一颗亮起、连上，标题升起。样式在 night-sky.css。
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

const FIND = 12 // 放大以后，项目超过这么多就给查找框
const OPENING = 6400 // 开场多长（毫秒），画完自动进入首页

// ---------- 星座（420 × 360） ----------
// 照真实的赤经赤纬投影出来的位置。stars: [x, y, 星等（越小越亮）, 颜色：b 蓝白 o 橙 n 星云]；links 是连线
const shapes = {
  ursa: {
    stars: [[232, 79, 1.8, "o"], [233, 120, 2.4, "b"], [174, 134, 2.4, "b"], [158, 104, 3.3, "b"], [116, 98, 1.8, "b"], [83, 90, 2.2, "b"], [35, 113, 1.9, "b"], [311, 58, 3.6, ""], [302, 92, 3.8, ""], [370, 51, 3.4, "o"], [336, 142, 3.2, ""], [385, 154, 3.1, ""], [382, 163, 3.6, ""], [176, 180, 3.7, "o"], [221, 210, 3.0, "o"], [294, 219, 3.4, ""], [288, 231, 3.0, "o"], [203, 297, 3.5, "o"], [203, 309, 3.8, ""]],
    links: [[6, 5], [5, 4], [4, 3], [3, 2], [2, 1], [1, 0], [0, 3], [0, 7], [7, 9], [9, 8], [8, 1], [8, 10], [10, 11], [10, 12], [2, 13], [13, 14], [14, 15], [14, 16], [13, 17], [17, 18]],
  },
  orion: {
    stars: [[147, 158, 0.5, "o"], [251, 320, 0.13, "b"], [224, 170, 1.64, "b"], [206, 238, 2.2, "b"], [195, 247, 1.7, "b"], [184, 255, 1.8, "b"], [166, 335, 2.1, "b"], [198, 133, 3.4, "b"], [129, 135, 4.1, ""], [117, 82, 4.3, ""], [106, 87, 4.4, ""], [152, 25, 4.3, ""], [128, 26, 4.5, ""], [300, 130, 4.5, ""], [312, 142, 4.3, ""], [314, 162, 3.2, ""], [311, 177, 3.7, "b"], [303, 209, 3.7, "b"], [292, 217, 4.4, "o"], [198, 290, 3.0, "n"], [197, 296, 2.9, "b"]],
    links: [[0, 7], [7, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 6], [6, 1], [1, 3], [0, 2], [0, 8], [8, 10], [10, 12], [8, 9], [9, 11], [2, 15], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18]],
  },
  cygnus: {
    stars: [[175, 126, 1.25, "b"], [213, 190, 2.2, ""], [150, 261, 2.5, "o"], [294, 131, 2.9, "b"], [345, 335, 3.0, "o"], [274, 253, 3.9, "o"], [75, 297, 3.2, "o"], [318, 48, 3.8, ""], [338, 25, 3.8, "o"]],
    links: [[0, 1], [1, 5], [5, 4], [6, 2], [2, 1], [1, 3], [3, 7], [7, 8]],
  },
  leo: {
    stars: [[328, 265, 1.4, "b"], [329, 208, 3.5, ""], [293, 172, 2.1, "o"], [301, 129, 3.4, ""], [364, 95, 3.9, "o"], [385, 121, 3.0, "o"], [35, 224, 2.1, "b"], [141, 160, 2.6, "b"], [137, 221, 3.3, ""]],
    links: [[5, 4], [4, 3], [3, 2], [2, 1], [1, 0], [0, 8], [8, 6], [6, 7], [7, 2], [7, 8]],
  },
  cassiopeia: {
    stars: [[385, 198, 2.3, ""], [279, 287, 2.2, "o"], [215, 173, 2.2, "b"], [114, 182, 2.7, "b"], [35, 73, 3.4, "b"]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
}
// 一颗星：光晕、星芯，够亮的再加四道细长的光芒
const spike = (x, y, r) => {
  const k = r * 0.035
  return `M${n1(x)} ${n1(y - r)}L${n1(x + k)} ${n1(y - k)}L${n1(x + r)} ${n1(y)}L${n1(x + k)} ${n1(y + k)}L${n1(x)} ${n1(y + r)}L${n1(x - k)} ${n1(y + k)}L${n1(x - r)} ${n1(y)}L${n1(x - k)} ${n1(y - k)}Z`
}
function constellation(name, id, T) {
  const { stars, links } = shapes[name] ?? shapes.cassiopeia
  const at = (ms) => `style="--t:${Math.round(ms)}ms"`
  const size = (m) => Math.max(1.5, 5 - m * 0.85)
  const lines = links.map(([i, j], k) => {
    const [x, y, m] = stars[i], [u, v, n] = stars[j], d = Math.hypot(u - x, v - y), p = (size(m) + 5) / d, q = (size(n) + 5) / d
    if (p + q > 0.8) return ""
    return `<path class="sky-line" pathLength="1" ${at(T + 700 + (k * 800) / links.length)} d="M${n1(x + (u - x) * p)} ${n1(y + (v - y) * p)}L${n1(u - (u - x) * q)} ${n1(v - (v - y) * q)}"/>`
  })
  // 亮的先出现
  const order = [...stars.keys()].sort((i, j) => stars[i][2] - stars[j][2])
  const dots = stars.map(([x, y, m, c], i) => {
    const r = size(m), t = T + order.indexOf(i) * (700 / stars.length)
    return `<g class="sky-star" ${at(t)}><circle class="halo" style="--w:${(2.6 + ((i * 7) % 5) * 0.6).toFixed(1)}s" fill="url(#${id}-${c || "w"})" cx="${x}" cy="${y}" r="${n1(r * (c === "n" ? 9 : 5.6))}"/>${m < 2.5 ? `<path class="ray tint-${c || "w"}" d="${spike(x, y, r * 7)}"/>` : ""}<circle class="core" cx="${x}" cy="${y}" r="${n1(r)}"/></g>`
  })
  const defs = ["w", "b", "o", "n"].map((c) => `<radialGradient id="${id}-${c}" class="tint-${c}"><stop offset="0" stop-opacity=".95"/><stop offset=".22" stop-opacity=".42"/><stop offset=".55" stop-opacity=".1"/><stop offset="1" stop-opacity="0"/></radialGradient>`)
  return `<svg viewBox="0 0 420 360" aria-hidden="true"><defs>${defs.join("")}</defs>${lines.join("")}${dots.join("")}</svg>`
}
// 每一块天空自己的星云颜色
const hues = ["#6d95ff", "#ff9d5c", "#46c9ae", "#b782ff", "#ff7d9c", "#d9c25a"]
const hue = (area) => hues[areas.indexOf(area) % hues.length]
function sign(area, i) {
  const T = 1500 + i * 700 // 开场里这个星座从第几毫秒开始亮
  return `<a class="sky-sign" data-id="${area.id}" href="#${area.id}" data-router-ignore data-no-popover="true" style="--neb:${hue(area)};--t:${T}ms">${constellation(area.shape, "s-" + area.id, T)}<h2 style="--t:${T + 1300}ms">${area.title}</h2></a>`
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
function columns(box, { store, signal }) {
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
}
// 指到哪个，就把那张小图重新画一遍
function redrawOnHover(box, { still, signal }) {
  box.addEventListener("pointerover", (e) => {
    const li = e.target.closest("li"), svg = li && $(".sk", li)
    if (!svg || li.contains(e.relatedTarget) || e.pointerType !== "mouse" || still()) return
    svg.classList.remove("sk-draw")
    void svg.getBoundingClientRect()
    svg.classList.add("sk-draw")
  }, { signal })
}

// ---------- 放大一个主题 ----------
function zoomed(box, area, url) {
  const groups = [...new Set(area.items.map((i) => i.group ?? ""))]
  const block = (it) =>
    `<li data-find="${esc((it.name + " " + it.sub).toLowerCase())}"><a href="${esc(it.url)}" data-no-popover="true">${picture(area, area.items.indexOf(it))}<b>${esc(it.name)}</b><span>${esc(it.sub)}</span><em>${esc(it.meta)}</em></a></li>`
  box.style.setProperty("--neb", hue(area))
  box.innerHTML = `<div class="sky-far">${constellation(area.shape, "z-" + area.id, 0)}</div>
<header><a class="sky-back" href="#" data-sky="back" aria-label="回到整片星空"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4l7-7m-7 7 7 7"/></svg></a><h2 tabindex="-1">${area.title}</h2>
${area.items.length > FIND ? `<input class="sky-find" type="search" autocomplete="off" placeholder="找一找" aria-label="在${area.title}里找">` : ""}${area.hub ? `<a class="sky-hub" href="${url(area.hub)}">目录</a>` : ""}</header>
${groups.map((g) => `${g ? `<h3>${esc(g)}</h3>` : ""}<ul class="sky-blocks">${area.items.filter((i) => (i.group ?? "") === g).map(block).join("")}</ul>`).join("")}
<p class="sky-none" role="status" hidden>没有叫这个名字的，换个词试试</p>`
  const input = $("input", box)
  input?.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase()
    for (const li of all("li", box)) li.hidden = !li.dataset.find.includes(q)
    for (const ul of all("ul", box)) {
      ul.hidden = !$("li:not([hidden])", ul)
      if (ul.previousElementSibling?.matches("h3")) ul.previousElementSibling.hidden = ul.hidden
    }
    $(".sky-none", box).hidden = Boolean($("li:not([hidden])", box))
  })
}

// ---------- 背景的星空 ----------
// 一条斜着的银河：柔光一层层叠出颜色，中间几道暗带，沿着它撒很多细小的星
export function galaxy(c, w, h, rnd, dark, ink) {
  const bell = () => rnd() + rnd() + rnd() - 1.5 // 越靠中间越多
  const unit = Math.max(w, h * 1.4)
  const spot = (u, v) => [w * u, h * (0.92 - u * 0.78) + v * h] // u 沿着银河，v 离开银河
  const blob = (x, y, r, color, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    const hex = (k) => color + Math.round(255 * a * k).toString(16).padStart(2, "0")
    g.addColorStop(0, hex(1))
    g.addColorStop(0.45, hex(0.42))
    g.addColorStop(1, hex(0))
    c.fillStyle = g
    c.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  c.clearRect(0, 0, w, h)
  if (dark) {
    c.globalCompositeOperation = "lighter"
    const tones = ["#3b4fb8", "#5a3fa8", "#2f6fae", "#8a4a9c", "#b0694a", "#3d8f9a"]
    for (let i = 0; i < 54; i++) blob(...spot(rnd() * 1.1 - 0.05, bell() * 0.17), unit * (0.05 + rnd() * 0.13), tones[Math.floor(rnd() * tones.length)], 0.05 + rnd() * 0.07)
    for (let i = 0; i < 16; i++) blob(...spot(0.1 + i * 0.055, bell() * 0.05), unit * (0.03 + rnd() * 0.05), "#ffe2c0", 0.035 + rnd() * 0.035)
    c.globalCompositeOperation = "source-over"
    for (let i = 0; i < 26; i++) blob(...spot(rnd(), bell() * 0.07), unit * (0.015 + rnd() * 0.04), "#0d0f20", 0.2 + rnd() * 0.22)
  }
  const n = Math.round((w * h) / (dark ? 420 : 1500))
  for (let i = 0; i < n; i++) {
    const inside = rnd() < 0.72, [x, y] = inside ? spot(rnd() * 1.1 - 0.05, bell() * 0.2) : [rnd() * w, rnd() * h]
    c.globalAlpha = (dark ? 0.75 : 0.4) * Math.pow(rnd(), 2.2)
    c.fillStyle = dark ? ["#ffffff", "#cfe0ff", "#ffe6c4"][Math.floor(rnd() * 3)] : ink
    const r = (0.35 + rnd() * rnd() * 1.1) * (w > 1600 ? 1.3 : 1)
    c.fillRect(x, y, r, r)
  }
  c.globalAlpha = 1
}
// 每颗星有自己最后停的位置；开场时让它沿着从中心出发的线往外飞，越飞越慢，正好停在那里
function field(canvas, paused, signal) {
  const ctx = canvas.getContext?.("2d")
  if (!ctx) return { warp() {}, sync() {}, zoom() {} }
  const rnd = random(20261222)
  const stars = Array.from({ length: 420 }, () => ({ x: rnd() * 2 - 1, y: rnd() * 2 - 1, r: 0.5 + rnd() * rnd() * 1.7, p: rnd() * 6.28, v: 0.5 + rnd() * 1.6, hot: rnd() < 0.12 }))
  let lens = 1, aim = 1, fx = 0, fy = 0
  let w = 0, h = 0, raf = 0, last = 0, t = 0, start = -1, seen = true, ink = "#fff", glow = "#ffcf7d", mx = 0, my = 0, px = 0, py = 0
  let meteor = { at: 6, x: 0.7, y: 0.1 }
  // 银河和星云：只画一次，存成一张底图。light 时是纸上的星图，只留淡淡的星点
  const far = document.createElement("canvas")
  const milky = () => {
    const d = Math.min(1.5, devicePixelRatio || 1), c = far.getContext("2d"), r = random(77)
    far.width = Math.max(1, w * d)
    far.height = Math.max(1, h * d)
    galaxy(c, far.width, far.height, r, root.getAttribute("saved-theme") === "dark", ink)
  }
  const color = () => {
    const s = getComputedStyle(canvas)
    ink = s.getPropertyValue("--sky-ink").trim() || ink
    glow = s.getPropertyValue("--sky-a").trim() || glow
    milky()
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
    // 开场冲刺快结束时，银河才慢慢显出来
    ctx.globalAlpha = Math.max(0, age * 2 - 1)
    const z = 1 + (lens - 1) * 0.3
    ctx.drawImage(far, fx - fx * z + px * 6, fy - fy * z + py * 6, w * z, h * z)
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
  columns($(".sky-cols", article), { store, signal })
  redrawOnHover($(".sky-home", article), { still, signal })
  let from, turn = 0
  const set = (area) => {
    map.hidden = top.hidden = Boolean(area)
    zoom.hidden = !area
    zoom.replaceChildren()
    if (area) zoomed(zoom, area, url)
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
    } else if (from) $(`.sky-sign[data-id="${from}"]`, map)?.focus({ preventScroll: true })
  }
  addEventListener("hashchange", () => view(true), { signal })
  addEventListener("popstate", () => view(true), { signal })
  home.addEventListener("click", (e) => {
    if (e.target.closest('[data-sky="back"]')) {
      e.preventDefault()
      e.stopPropagation()
      leave("pushState")
      return view(true)
    }
    // 放大以后，点空白的天空就退回来
    if (!zoom.hidden && !e.target.closest("a, button, input, li") && !getSelection()?.toString()) $('[data-sky="back"]', zoom).click()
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
