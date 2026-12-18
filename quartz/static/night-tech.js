// Nightfall · tech layer.
// Adds the "design engineer" details on top of the Nightfall frame: an ambient grid that follows
// the pointer, spotlight cards, number tickers, a keyword marquee, photon-beam strips, a typed
// build log and scroll reveals. Effects are adapted from Eldora UI (MIT, https://www.eldoraui.site:
// Grid, Animated Badge, Animated Shiny Button, Blur In / Word Pull Up text, Photon Beam, Terminal)
// and common patterns on Awwwards technology sites (dot/line grids, mono micro-labels, bento cards).
// Everything is decoration: content stays server-rendered and readable without JavaScript, and the
// "动态效果" switch or prefers-reduced-motion stops every animation.
const $ = (s, p = document) => p.querySelector(s)
const all = (s, p = document) => [...p.querySelectorAll(s)]
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const finePointer = matchMedia("(hover: hover) and (pointer: fine)")
const root = document.documentElement

// Topics that run through all four courses; purely decorative, hidden from assistive tech.
const topics = [
  "Transformer",
  "缩放点积注意力",
  "RoPE",
  "KV Cache",
  "FlashAttention",
  "MoE",
  "LoRA",
  "SFT",
  "DPO",
  "GRPO",
  "PPO",
  "RAG",
  "ReAct",
  "MCP",
  "幂等",
  "GCN",
  "过度平滑",
  "扩散模型",
  "规模法则",
  "Roofline",
  "HIP 算子",
  "ROCm",
  "上下文工程",
  "智能体评估",
]

let still = () => false
const quiet = () => still() || reduced.matches

// ---------- pointer: ambient spotlight + spotlight cards (one listener for the whole session) ----------
let px = innerWidth * 0.62,
  py = innerHeight * 0.18,
  queued = false
function paintPointer() {
  queued = false
  root.style.setProperty("--nt-x", px + "px")
  root.style.setProperty("--nt-y", py + "px")
}
if (!window.__ntPointer) {
  window.__ntPointer = true
  document.addEventListener(
    "pointermove",
    (e) => {
      if (!finePointer.matches) return
      px = e.clientX
      py = e.clientY
      if (!queued && !quiet()) {
        queued = true
        requestAnimationFrame(paintPointer)
      }
      const card = e.target.closest?.(".nt-spot")
      if (card) {
        const r = card.getBoundingClientRect()
        card.style.setProperty("--sx", e.clientX - r.left + "px")
        card.style.setProperty("--sy", e.clientY - r.top + "px")
      }
    },
    { passive: true },
  )
  paintPointer()
}

function ambient(kind) {
  root.dataset.ntPage = kind
  if ($(".nt-bg")) return
  const bg = document.createElement("div")
  bg.className = "nt-bg"
  bg.setAttribute("aria-hidden", "true")
  bg.innerHTML = '<i class="nt-grid"></i><i class="nt-glow"></i><i class="nt-grain"></i>'
  document.body.prepend(bg)
}

// ---------- scroll reveal (home and course pages only) ----------
function reveal(scope, signal) {
  const items = all(".nt-reveal", scope)
  if (!items.length) return
  if (quiet() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("nt-in"))
    return
  }
  root.classList.add("nt-armed")
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add("nt-in")
          io.unobserve(e.target)
        }
    },
    { rootMargin: "0px 0px -40px 0px", threshold: 0 },
  )
  items.forEach((el) => io.observe(el))
  signal.addEventListener("abort", () => io.disconnect())
}

// ---------- number ticker ----------
const ease = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))
function tickers(scope, signal) {
  for (const el of all("[data-nt-count]", scope)) {
    const end = Number(el.dataset.ntCount) || 0
    const show = (v) => (el.textContent = Math.round(v).toLocaleString("zh-CN"))
    if (quiet() || !("IntersectionObserver" in window)) {
      show(end)
      continue
    }
    show(0)
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      const t0 = performance.now(),
        span = 1300 + Math.min(900, end)
      const step = (now) => {
        if (signal.aborted) return
        const t = Math.min(1, (now - t0) / span)
        show(end * ease(t))
        if (t < 1 && !quiet()) requestAnimationFrame(step)
        else show(end)
      }
      requestAnimationFrame(step)
    })
    io.observe(el)
    signal.addEventListener("abort", () => io.disconnect())
  }
}

// ---------- scramble text on hover (short mono labels) ----------
const glyphs = "0123456789ABCDEF#%&*+=<>"
function scramble(el) {
  if (quiet() || el.dataset.ntBusy) return
  const text = el.dataset.ntText || (el.dataset.ntText = el.textContent)
  el.dataset.ntBusy = "1"
  let frame = 0
  const total = 14
  const tick = () => {
    frame++
    el.textContent = [...text]
      .map((ch, i) => (ch === " " || frame / total > i / text.length + 0.35 ? ch : glyphs[(Math.random() * glyphs.length) | 0]))
      .join("")
    if (frame < total) requestAnimationFrame(tick)
    else {
      el.textContent = text
      delete el.dataset.ntBusy
    }
  }
  requestAnimationFrame(tick)
}
if (!window.__ntScramble) {
  window.__ntScramble = true
  document.addEventListener(
    "pointerover",
    (e) => {
      const host = e.target.closest?.(".nt-spot, .nt-scramble-host")
      if (!host || host.contains(e.relatedTarget)) return
      all(".nt-scramble", host).forEach(scramble)
    },
    { passive: true },
  )
}

// ---------- typed build log (Eldora UI "Terminal") ----------
function terminal(scope, signal) {
  for (const term of all(".nt-term", scope)) {
    const lines = all(".nt-line", term)
    if (quiet() || !("IntersectionObserver" in window)) {
      term.classList.add("nt-done")
      continue
    }
    let delay = 250
    for (const line of lines) {
      const len = Math.max(4, line.textContent.length)
      const dur = Math.min(900, 26 * len)
      line.style.setProperty("--d", delay + "ms")
      line.style.setProperty("--t", dur + "ms")
      line.style.animationTimingFunction = `steps(${len}, end)`
      delay += dur + (line.dataset.p === "$" ? 380 : 140)
    }
    term.classList.add("nt-ready")
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      term.classList.add("nt-run")
      const timer = setTimeout(() => term.classList.add("nt-done"), delay)
      signal.addEventListener("abort", () => clearTimeout(timer))
    })
    io.observe(term)
    signal.addEventListener("abort", () => io.disconnect())
  }
}

// ---------- photon beam (Eldora UI "Photon Beam", drawn with canvas 2D) ----------
// Strands enter from the left, converge on a focus point and leave as one bright beam with
// travelling pulses: several courses (or six books) feeding one line of understanding.
function beam(canvas, colors, signal) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  let w = 0,
    h = 0,
    t = 0,
    last = 0,
    raf = 0,
    visible = false
  const n = colors.length
  const pulses = Array.from({ length: 26 }, (_, i) => ({ k: i % n, at: (i * 0.37) % 1, v: 0.12 + ((i * 7) % 5) * 0.035 }))
  function size() {
    const r = canvas.getBoundingClientRect(),
      d = Math.min(devicePixelRatio || 1, 2)
    if (r.width === w && r.height === h) return
    w = r.width
    h = r.height
    canvas.width = Math.max(1, w * d)
    canvas.height = Math.max(1, h * d)
    ctx.setTransform(d, 0, 0, d, 0, 0)
  }
  const fx = () => w * 0.46
  // Point on strand k at s in [0, 1] (left edge → focus)
  function strand(k, s, wob) {
    const y0 = h * (0.12 + (0.76 * k) / Math.max(1, n - 1))
    const x = fx() * s
    const ease = s * s * (3 - 2 * s)
    const y = y0 + (h / 2 - y0) * ease + Math.sin(s * 6 + t * 0.9 + k) * 5 * (1 - ease) * wob
    return [x, y]
  }
  function draw(now) {
    if (!visible) return
    raf = requestAnimationFrame(draw)
    if (now - last < 30) return
    t += Math.min((now - last) / 1000, 0.05)
    last = now
    paint()
  }
  function paint() {
    size()
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = "lighter"
    const cy = h / 2
    for (let k = 0; k < n; k++) {
      for (let j = 0; j < 7; j++) {
        ctx.beginPath()
        for (let s = 0; s <= 1.0001; s += 0.04) {
          const [x, y] = strand(k, s, 1 + j * 0.12)
          const off = (j - 3) * 0.9 * (1 - s)
          s === 0 ? ctx.moveTo(x, y + off) : ctx.lineTo(x, y + off)
        }
        ctx.strokeStyle = colors[k]
        ctx.globalAlpha = 0.05 + 0.03 * (3 - Math.abs(j - 3))
        ctx.lineWidth = 1
        ctx.stroke()
      }
    }
    // the beam
    const g = ctx.createLinearGradient(fx(), 0, w, 0)
    g.addColorStop(0, "rgba(255,255,255,0.85)")
    g.addColorStop(0.25, colors[0])
    g.addColorStop(1, "rgba(120,200,255,0)")
    ctx.globalAlpha = 1
    ctx.strokeStyle = g
    for (const [lw, a] of [
      [7, 0.07],
      [3, 0.18],
      [1.2, 0.9],
    ]) {
      ctx.globalAlpha = a
      ctx.lineWidth = lw
      ctx.beginPath()
      ctx.moveTo(fx(), cy)
      ctx.lineTo(w, cy)
      ctx.stroke()
    }
    // focus glow
    const r = ctx.createRadialGradient(fx(), cy, 0, fx(), cy, 34)
    r.addColorStop(0, "rgba(255,255,255,0.75)")
    r.addColorStop(0.3, colors[0] + "88")
    r.addColorStop(1, "rgba(0,0,0,0)")
    ctx.globalAlpha = 0.9
    ctx.fillStyle = r
    ctx.fillRect(fx() - 40, cy - 40, 80, 80)
    // pulses: along a strand, then along the beam
    for (const p of pulses) {
      const at = (p.at + t * p.v) % 1
      let x, y
      if (at < 0.55) [x, y] = strand(p.k, at / 0.55, 1)
      else {
        x = fx() + (w - fx()) * ((at - 0.55) / 0.45)
        y = cy
      }
      const fade = at > 0.9 ? (1 - at) / 0.1 : 1
      ctx.globalAlpha = 0.85 * fade
      ctx.fillStyle = at < 0.55 ? colors[p.k] : "#ffffff"
      ctx.beginPath()
      ctx.arc(x, y, at < 0.55 ? 1.4 : 1.1, 0, Math.PI * 2)
      ctx.fill()
      if (at >= 0.55) {
        ctx.globalAlpha = 0.35 * fade
        ctx.fillRect(x - 14, y - 0.5, 14, 1)
      }
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = "source-over"
  }
  const start = () => {
    cancelAnimationFrame(raf)
    if (visible && !quiet()) {
      last = performance.now()
      raf = requestAnimationFrame(draw)
    } else paint()
  }
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting)
    start()
  })
  io.observe(canvas)
  const ro = new ResizeObserver(() => (quiet() || !visible) && paint())
  ro.observe(canvas)
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
  })
  canvas.ntRestart = start
}

// ---------- page builders ----------
function marquee() {
  const row = topics.map((t) => `<span>${t}</span>`).join("")
  return `<div class="nt-marquee" aria-hidden="true"><div class="nt-track">${row}${row}</div></div>`
}

export function beamStrip(colors, label) {
  return `<div class="nt-beam nt-reveal"><canvas aria-hidden="true" data-colors="${colors.join(",")}"></canvas>${label ? `<span>${label}</span>` : ""}</div>`
}

function shelf(article) {
  const cards = all(".n-volume", article)
  if (!cards.length) return
  const palette = ["#96f6c5", "#8fcaff", "#c3aaff", "#ffcf8a", "#ff9fcf", "#7ef0e4"]
  cards.forEach((c, i) => {
    c.classList.add("nt-spot", "nt-reveal")
    c.style.setProperty("--ac", palette[i % palette.length])
    $(".n-vol-no", c)?.classList.add("nt-scramble")
  })
  const grid = $(".n-shelf", article)
  if (grid && !grid.previousElementSibling?.classList.contains("nt-beam"))
    grid.insertAdjacentHTML("beforebegin", beamStrip(palette, "6 本书 → 1 条主线"))
}

export function homeExtras({ stats, badge }) {
  const cells = stats
    .map(
      ([k, v, label]) =>
        `<div class="nt-stat" data-k="${k}"><b data-nt-count="${v}">${Number(v).toLocaleString("zh-CN")}</b><span>${label}</span></div>`,
    )
    .join("")
  return {
    badge,
    after: `<div class="nt-stats nt-reveal">${cells}</div>${marquee()}`,
  }
}

export function tech({ slug, article, paused, signal, colors }) {
  still = paused
  const kind =
    slug === "index" ? "home" : article && $(".n-outline, .n-shelf", article) ? "course" : article ? "article" : "other"
  ambient(kind)
  if (!article) return
  if (kind === "course") shelf(article)
  for (const c of all(".nt-beam canvas", article))
    beam(c, (c.dataset.colors || "").split(",").filter(Boolean).length ? c.dataset.colors.split(",") : colors, signal)
  tickers(article, signal)
  terminal(article, signal)
  if (kind === "home" || kind === "course") reveal(article, signal)
}

// Called when the "动态效果" switch changes.
export function techMotion(paused) {
  still = () => paused
  root.classList.toggle("nt-still", paused || reduced.matches)
  for (const c of all(".nt-beam canvas")) c.ntRestart?.()
  if (paused) {
    all(".nt-reveal").forEach((el) => el.classList.add("nt-in"))
    all(".nt-term").forEach((el) => el.classList.add("nt-done"))
    all("[data-nt-count]").forEach((el) => (el.textContent = Number(el.dataset.ntCount).toLocaleString("zh-CN")))
  }
}
