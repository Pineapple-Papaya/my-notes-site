// Nightfall · hacker intro for the home page (styles in night-intro.css).
// A wall of falling code fills the screen while a soft light comes up behind it. As access is
// granted the rain slows almost to a stop, then bends aside from the middle out, like water round
// a stone, until it rests in two thin strips at the edges. The welcome line rises into the
// opening, decoding from random glyphs, and the name is typed on the line below. Then the section
// cards drop in like a stack of notifications and fan out into a list to choose from.
// Motion references: Eldora UI's hacker background, animated badge, animated list and
// separate-away text, redrawn in the site's palette. Everything runs off one story clock, so the
// film can be paused, slowed and seeked (see intro-demo.html).

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*+=<>/{}[];:"
const WORDS = ["PINEAPPLE", "PAPAYA", "WELCOME", "HELLO"]
const TITLE = ["Welcome", "to", "my", "homepage!"]
const NAME = ["My name is ", "pineapple-papaya", "."]
const LOG = [
  { at: 260, text: "$ ssh guest@pineapple-papaya.github.io" },
  { at: 820, text: "> handshake ............ ok" },
  { at: 1200, text: "> decrypting homepage" },
]
// The rooms behind the wall. Give a section an href (and drop `soon`) once it exists; the one
// without an href opens the current notes home page.
const SECTIONS = [
  { key: "STUDY", name: "学习", sub: "AI 课程与读书笔记", ac: "#96f6c5", icon: "book" },
  {
    key: "HOBBIES",
    name: "兴趣",
    sub: "爱好、收藏与折腾",
    ac: "#ffcf8a",
    icon: "spark",
    soon: true,
  },
  {
    key: "JOURNAL",
    name: "随记",
    sub: "日常、随想与碎碎念",
    ac: "#c3aaff",
    icon: "pen",
    soon: true,
  },
]
const ICONS = {
  book: "M12 6.6C10.4 5.2 7.9 4.6 4 4.6v12.9c3.9 0 6.4.6 8 2 1.6-1.4 4.1-2 8-2V4.6c-3.9 0-6.4.6-8 2zM12 6.6v12.9",
  spark:
    "M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8-1.8 5.2-1.8-5.2-5.2-1.8 5.2-1.8zM18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z",
  pen: "M4.5 19.5l1.2-4.4L15.6 5.2a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L8.9 18.3zM14 6.8l3.2 3.2",
}
const FONTS = [
  "https://cdn.jsdelivr.net/npm/@fontsource/space-grotesk@5/latin-500.css",
  "https://cdn.jsdelivr.net/npm/@fontsource/space-grotesk@5/latin-700.css",
  "https://cdn.jsdelivr.net/npm/@fontsource/instrument-serif@5/latin-400-italic.css",
  "https://cdn.jsdelivr.net/npm/@fontsource/space-mono@5/latin-400.css",
]

// story timeline, ms
const T = {
  fade: [0, 800], // the rain comes up out of black
  hud: [150, 700],
  dec: [1300, 2080], // decrypt progress in the log
  glow: [1250, 2300], // light comes up behind the wall, showing through the rain
  granted: 2150,
  hush: [1800, 2250, 2350, 3550], // the rain slows almost to a stop, holds, then falls on gently
  part: [2000, 3750], // the rain bends aside, the middle first, the top and bottom after
  slit: [2700, 3250], // a hairline across the middle
  rise: [2900, 3850], // the welcome line rises out of it, decoding
  fall: [3050, 3800], // the name line drops out of it
  badge: [3450, 3950],
  type: 3700,
  per: 38, // ms per typed letter
  lift: [5150, 6050], // the welcome block moves up to make room
  card: [5700, 210], // first card lands, gap between cards
  unfold: [6550, 7450], // the stack fans out into a list
  hint: [7250, 7750],
}
T.typed = T.type + NAME.join("").length * T.per
T.uline = [T.typed + 80, T.typed + 560]
T.ready = T.unfold[1]
const CAM_END = 1.065 // how far the camera has pushed in once the wall is open
const STEP = 16 // px between stacked cards
const STACK_OP = [1, 0.86, 0.62, 0]

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a, b, t) => a + (b - a) * t
const seg = (t, a, b) => clamp((t - a) / (b - a))
const out3 = (t) => 1 - (1 - t) ** 3
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const inOut3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const outExpo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t))
const rnd = (a, b) => a + Math.random() * (b - a)
const pick = (s) => (Math.random() * s.length) | 0
const pad = (i) => String(i + 1).padStart(2, "0")
// repeatable noise, so a seek shows the same glyphs
const hash = (a, b) => {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
// cubic-bezier easing, as in CSS
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1,
    bx = 3 * (x2 - x1) - cx,
    ax = 1 - cx - bx
  const cy = 3 * y1,
    by = 3 * (y2 - y1) - cy,
    ay = 1 - cy - by
  return (p) => {
    if (p <= 0) return 0
    if (p >= 1) return 1
    let t = p
    for (let i = 0; i < 8; i++) {
      const e = ((ax * t + bx) * t + cx) * t - p
      const d = (3 * ax * t + 2 * bx) * t + cx
      if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break
      t = clamp(t - e / d)
    }
    return ((ay * t + by) * t + cy) * t
  }
}
const formation = bezier(0.4, 0, 0.2, 1) // the curve of Eldora's list formation
// damped spring, 0 → 1 with a little overshoot
function spring(ms, k = 240, c = 21) {
  if (ms <= 0) return 0
  const s = ms / 1000,
    w = Math.sqrt(k),
    z = c / (2 * w),
    wd = w * Math.sqrt(1 - z * z)
  return 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + ((z * w) / wd) * Math.sin(wd * s))
}
const timecode = (ms) => {
  const s = Math.floor(ms / 1000),
    f = Math.floor(ms / (1000 / 24)) % 24
  return `00:00:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`
}

// ---- the rain: three depths of falling glyphs on one canvas -----------------------------------
// When the wall parts, every glyph is pushed sideways, away from the middle. The push is worked
// out row by row: rows near the middle of the screen part first and the top and bottom follow,
// so the opening starts as a lens and the streams bend round it. Near layers part a little
// further than far ones, which gives the opening some depth.
const LAG = 0.3 // how much later the top and bottom rows start to part than the middle row
const DEPTH = [0.92, 1, 1.05] // how far each layer parts, relative to the middle layer
const LATE = [0.05, 0.025, 0] // far layers start a touch later
const SQUEEZE = 0.22 // columns further out move less, so the wall gathers at the sides
const parting = bezier(0.6, 0, 0.18, 1)

function makeRain(cv) {
  const LAYERS = [
    { size: 11, gap: 14, speed: [7, 13], len: [10, 26], alpha: 0.38, on: 0.52 },
    { size: 14, gap: 18, speed: [10, 18], len: [10, 24], alpha: 0.66, on: 0.44 },
    { size: 19, gap: 25, speed: [15, 26], len: [7, 17], alpha: 1, on: 0.3 },
  ]
  // atlas rows: the white-hot head, green, and a few cyan columns
  const TINTS = [
    ["#f0fff7", "rgba(150, 246, 197, 0.95)", 0.9],
    ["#1ff985", "rgba(31, 249, 133, 0.5)", 0.32],
    ["#22d3ee", "rgba(34, 211, 238, 0.5)", 0.32],
  ]
  const ctx = cv.getContext("2d")
  let W = 0,
    H = 0,
    dpr = 1,
    cols = [],
    atlases = [],
    reach = [] // per layer, per row: how far that row has been pushed aside (css px)

  function makeAtlas(size) {
    const fs = size * dpr,
      pad = Math.ceil(fs * 0.55)
    const w = Math.ceil(fs * 0.8) + pad * 2,
      h = Math.ceil(fs * 1.2) + pad * 2
    const cv = document.createElement("canvas")
    cv.width = w * GLYPHS.length
    cv.height = h * TINTS.length
    const c = cv.getContext("2d")
    c.font = `${fs}px ui-monospace, "Cascadia Code", Consolas, Menlo, monospace`
    c.textAlign = "center"
    c.textBaseline = "middle"
    TINTS.forEach(([fill, glow, blur], r) => {
      c.fillStyle = fill
      c.shadowColor = glow
      c.shadowBlur = fs * blur
      for (let i = 0; i < GLYPHS.length; i++) c.fillText(GLYPHS[i], i * w + w / 2, r * h + h / 2)
    })
    return { cv, w, h }
  }
  const inWord = (c, r) => c.word && r >= c.word[0] && r < c.word[1]
  function spawn(c, warm) {
    const L = c.L
    c.word = null
    c.live = Math.random() < L.on
    if (!c.live) return void (c.wait = rnd(warm ? 0 : 0.4, 2.6))
    c.v = rnd(L.speed[0], L.speed[1])
    c.len = Math.round(rnd(L.len[0], L.len[1]))
    c.tint = Math.random() < 0.13 ? 2 : 1
    c.y = warm ? rnd(-c.len * 0.3, c.rows + c.len * 0.6) : rnd(-8, -1)
    // now and then a column spells a word on its way down
    if (Math.random() < 0.025) {
      const word = WORDS[pick(WORDS)],
        r0 = Math.max(0, Math.floor(c.y) + 1)
      if (r0 + word.length < c.g.length) {
        for (let i = 0; i < word.length; i++) c.g[r0 + i] = GLYPHS.indexOf(word[i])
        c.word = [r0, r0 + word.length]
      }
    }
  }
  function resize(w, h) {
    W = w
    H = h
    dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = Math.ceil(W * dpr)
    cv.height = Math.ceil(H * dpr)
    atlases = LAYERS.map((L) => makeAtlas(L.size))
    cols = []
    reach = []
    LAYERS.forEach((L, li) => {
      const rowH = L.size * 1.18,
        rows = Math.ceil(H / rowH) + 1
      reach.push(new Float32Array(rows))
      for (let x0 = L.gap * rnd(0.2, 0.8); x0 < W; x0 += L.gap) {
        const x = x0 + rnd(-0.25, 0.25) * L.gap
        if (Math.abs(x - W / 2) < L.size * 0.6) continue // nothing sits right on the parting line
        const c = { L, li, rowH, rows, x, g: new Uint8Array(rows + 4) }
        for (let r = 0; r < c.g.length; r++) c.g[r] = pick(GLYPHS)
        spawn(c, true)
        cols.push(c)
      }
    })
  }
  function step(dt, speed) {
    if (!dt) return
    for (const c of cols) {
      if (!c.live) {
        if ((c.wait -= dt) <= 0) spawn(c, false)
        continue
      }
      const prev = Math.floor(c.y)
      c.y += c.v * dt * speed
      const head = Math.floor(c.y)
      if (head !== prev && head >= 0 && head < c.g.length && !inWord(c, head))
        c.g[head] = pick(GLYPHS)
      if (Math.random() < dt * 6) {
        const r = head - 1 - ((Math.random() * c.len) | 0)
        if (r >= 0 && r < c.g.length && !inWord(c, r)) c.g[r] = pick(GLYPHS)
      }
      if (head - c.len > c.rows) {
        c.live = false
        c.wait = rnd(0.05, 1.4)
      }
    }
  }
  // tau: how far the parting has got, 0..1; gap: how far from the middle the innermost streams
  // come to rest
  function part(tau, gap) {
    reach.forEach((tab, li) => {
      const rowH = LAYERS[li].size * 1.18,
        span = 1 - LAG - LATE[li]
      for (let r = 0; r < tab.length; r++) {
        const v = Math.min(1, Math.abs((r + 0.5) * rowH - H / 2) / (H / 2))
        tab[r] =
          tau <= 0 ? 0 : gap * DEPTH[li] * parting(clamp((tau - LATE[li] - LAG * v ** 1.6) / span))
      }
    })
  }
  // o.alpha: overall strength; o.lit: light catching the streams nearest the middle; o.fade: how
  // far those streams have melted into the dark once the wall is open, over o.soft px
  function draw(o) {
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, cv.width, cv.height)
    if (o.alpha <= 0.002) return
    const cx = W / 2,
      sig = W * 0.08,
      least = reach.map((tab) => Math.min(tab[0], tab[tab.length - 1]))
    for (const c of cols) {
      if (!c.live) continue
      const a = c.x - cx,
        d = Math.abs(a),
        side = a < 0 ? -1 : 1,
        squeeze = 1 - SQUEEZE * Math.min(1, d / cx)
      if (d + least[c.li] * squeeze > cx + 40) continue // pushed off the screen
      const strength =
        c.L.alpha *
        o.alpha *
        (1 + o.lit * Math.exp(-((d / sig) ** 2))) *
        lerp(1, smooth(d / o.soft), o.fade)
      if (strength < 0.03) continue
      const A = atlases[c.li],
        tab = reach[c.li],
        head = Math.floor(c.y)
      for (let k = 0; k < c.len; k++) {
        const r = head - k
        if (r < 0) break
        if (r >= c.rows) continue
        const al = (k === 0 ? 1 : (1 - k / c.len) ** 1.6) * strength
        if (al < 0.03) continue
        const x = cx + a + side * tab[r] * squeeze
        if (x < -20 || x > W + 20) continue
        const sx = c.g[r] * A.w,
          dx = Math.round(x * dpr - A.w / 2),
          dy = Math.round((r + 0.5) * c.rowH * dpr - A.h / 2)
        ctx.globalAlpha = Math.min(1, al)
        ctx.drawImage(A.cv, sx, (k === 0 ? 0 : c.tint) * A.h, A.w, A.h, dx, dy, A.w, A.h)
        // the cells just behind the head burn whiter
        const white = k > 0 && k < 3 ? al * 0.45 * (1 - k / 3) : 0
        if (white > 0.03) {
          ctx.globalAlpha = Math.min(1, white)
          ctx.drawImage(A.cv, sx, 0, A.w, A.h, dx, dy, A.w, A.h)
        }
      }
    }
  }
  return {
    resize,
    step,
    part,
    draw,
    // how far from the middle the wall's inner edge is at height y (css px, before the camera)
    edgeAt(y) {
      const tab = reach[1]
      return tab ? tab[clamp(Math.floor(y / (LAYERS[1].size * 1.18)), 0, tab.length - 1)] : 0
    },
    warm: () => cols.forEach((c) => spawn(c, true)),
    atlas: (i) => atlases[i],
    get dpr() {
      return dpr
    },
  }
}

// ---- loose glyphs: code peeling off the inner edges of the wall while it parts ----------------
function makeFx(cv, rain) {
  const g = cv.getContext("2d")
  let W = 0,
    H = 0,
    dpr = 1,
    live = [],
    clean = true
  return {
    resize(w, h) {
      W = w
      H = h
      dpr = rain.dpr
      cv.width = Math.ceil(W * dpr)
      cv.height = Math.ceil(H * dpr)
      clean = true
    },
    clear() {
      live = []
    },
    // edge(y): how far from the middle the wall's inner edge is at height y (screen px)
    drift(dt, edge) {
      for (let n = dt * 26; n > 0; n--) {
        if (n < 1 && Math.random() > n) break
        const dir = Math.random() < 0.5 ? -1 : 1,
          y = rnd(0.08, 0.92) * H,
          e = edge(y)
        if (e < 40) continue // that part of the wall has not opened yet
        live.push({
          x: W / 2 + dir * (e + rnd(2, 16)),
          y,
          vx: -dir * rnd(6, 34),
          vy: -rnd(6, 26),
          life: rnd(0.7, 1.6),
          age: 0,
          li: Math.random() < 0.6 ? 0 : 1,
          gi: pick(GLYPHS),
          row: Math.random() < 0.25 ? 0 : Math.random() < 0.85 ? 1 : 2,
          a: 0.5,
          drag: 0.8,
        })
      }
    },
    step(dt) {
      if (!dt) return
      let j = 0
      for (const p of live) {
        p.age += dt
        if (p.age >= p.life) continue
        p.vx *= Math.exp(-p.drag * dt)
        p.vy *= Math.exp(-0.5 * dt)
        p.x += p.vx * dt
        p.y += p.vy * dt
        live[j++] = p
      }
      live.length = j
    },
    draw() {
      if (!live.length && clean) return
      g.clearRect(0, 0, cv.width, cv.height)
      clean = !live.length
      for (const p of live) {
        const A = rain.atlas(p.li)
        g.globalAlpha = (1 - p.age / p.life) ** 1.4 * p.a
        g.drawImage(
          A.cv,
          p.gi * A.w,
          p.row * A.h,
          A.w,
          A.h,
          Math.round(p.x * dpr - A.w / 2),
          Math.round(p.y * dpr - A.h / 2),
          A.w,
          A.h,
        )
      }
      g.globalAlpha = 1
    },
  }
}

function loadFonts() {
  const sheets = FONTS.map((href) => {
    let l = document.querySelector(`link[data-ni-font="${href}"]`)
    if (!l) {
      l = document.createElement("link")
      l.rel = "stylesheet"
      l.href = href
      l.dataset.niFont = href
      document.head.append(l)
    }
    if (l.sheet) return Promise.resolve()
    return new Promise((res) => {
      l.addEventListener("load", res, { once: true })
      l.addEventListener("error", res, { once: true })
    })
  })
  const faces = [
    '700 80px "Space Grotesk"',
    '500 16px "Space Grotesk"',
    'italic 400 80px "Instrument Serif"',
    '400 16px "Space Mono"',
  ]
  return Promise.race([
    Promise.all(sheets).then(() =>
      Promise.all(faces.map((f) => document.fonts.load(f).catch(() => {}))),
    ),
    new Promise((res) => setTimeout(res, 3000)),
  ])
}

function markup() {
  let k = 0
  const words = TITLE.map(
    (w, i) =>
      `<span class="ni-w${i === TITLE.length - 1 ? " ni-em" : ""}">${[...w]
        .map((c) => `<span class="ni-ch" data-c="${c}" data-k="${k++}">${c}</span>`)
        .join("")}</span>`,
  ).join(" ")
  const path = "M0 5H38Q44 5 44 11V12Q44 17 50 17H110"
  const trace = (side) =>
    `<svg class="ni-trace ni-tr-${side}" viewBox="0 0 110 34" aria-hidden="true"><path class="ni-tb" d="${path}"/><path class="ni-tlit" pathLength="100" d="${path}"/></svg>`
  const icon = (d, w = 1.7) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
  const lock = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8.5 11V8.2a3.5 3.5 0 0 1 7 0V11"/></svg>`
  const cards = SECTIONS.map(
    (s, i) =>
      `<button type="button" class="ni-card${s.soon ? " ni-locked" : ""}" style="--ac:${s.ac};z-index:${SECTIONS.length - i}" tabindex="-1" aria-label="${s.name}${s.soon ? "（筹备中）" : "：" + s.sub}"><span class="ni-ci"><span class="ni-av">${icon(ICONS[s.icon] || ICONS.spark)}</span><span class="ni-ct"><span class="ni-cr"><b>${s.name}</b><em>${pad(i)} · ${s.key}</em><span class="ni-meta">${s.soon ? lock + "SOON" : "<i></i>OPEN"}</span></span><span class="ni-cs">${s.sub}</span></span></span></button>`,
  ).join("")
  return `
<div class="ni-scene">
 <div class="ni-back"><i class="ni-aura"></i><i class="ni-dots"></i></div>
 <i class="ni-bloom"></i>
 <div class="ni-curtain"><canvas class="ni-rain"></canvas></div>
 <canvas class="ni-fx"></canvas>
 <div class="ni-stage">
  <div class="ni-hero">
   <div class="ni-badge" aria-hidden="true">${trace("l")}${trace("r")}<span class="ni-ping"></span><span class="ni-bdiv"></span><span class="ni-btxt">Access granted</span>${icon("M9 6l6 6-6 6", 2)}</div>
   <div class="ni-l1"><p class="ni-title"><span class="ni-sr">${TITLE.join(" ")}</span><span aria-hidden="true">${words}</span></p></div>
   <i class="ni-slit" aria-hidden="true"></i>
   <div class="ni-l2"><p class="ni-name"><span class="ni-sr">${NAME.join("")}</span><span aria-hidden="true"><span class="ni-prompt">›</span><span class="ni-t0"></span><b class="ni-nm"><span class="ni-t1"></span><i class="ni-ul"></i></b><span class="ni-t2"></span><i class="ni-caret"></i></span></p></div>
  </div>
  <div class="ni-pick">
   <div class="ni-toast" role="status" aria-live="polite"></div>
   <div class="ni-deck" role="group" aria-label="选择板块">${cards}</div>
   <p class="ni-hint" aria-hidden="true"><span class="ni-hk">选择一个板块进入</span><span class="ni-ht">轻点一个板块进入</span><kbd>↑</kbd><kbd>↓</kbd><kbd>Enter</kbd></p>
  </div>
 </div>
 <i class="ni-vig"></i>
</div>
<div class="ni-hud" aria-hidden="true"><i class="ni-cn ni-c1"></i><i class="ni-cn ni-c2"></i><i class="ni-cn ni-c3"></i><i class="ni-cn ni-c4"></i><span class="ni-id">pineapple-papaya <em>// home</em></span><div class="ni-log"><p></p><p></p><p></p><p class="ni-ok"></p></div><span class="ni-tcw"><i class="ni-dot"></i><span class="ni-tc">00:00:00:00</span></span></div>
<button type="button" class="ni-skip" aria-label="跳过开场动画"><span>跳过</span>${icon("M6 6l6 6-6 6M13 6l6 6-6 6", 2)}</button>
<i class="ni-grain"></i><i class="ni-cut"></i>`
}

// page: the element that holds the home page (it is made inert while the intro plays and fades
// in when the study card is taken). onReveal runs when the home page starts to show.
// debug (for tuning): { start, hold, slow }; also exposes window.niDebug.
// Resolves once the overlay is gone.
export function intro({ page = document.getElementById("quartz-root"), onReveal, debug } = {}) {
  return new Promise((resolve) => {
    const doc = document.documentElement
    const ni = document.createElement("div")
    ni.className = "ni"
    ni.setAttribute("role", "dialog")
    ni.setAttribute("aria-modal", "true")
    ni.setAttribute("aria-label", "开场动画")
    let raf = 0,
      done = false
    const off = new AbortController(),
      timers = []
    const later = (fn, ms) => timers.push(setTimeout(fn, ms))
    const finish = () => {
      if (done) return
      done = true
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      off.abort()
      ni.remove()
      doc.classList.remove("ni-lock", "ni-hold", "ni-pending")
      if (page) page.inert = false
      if (window.niDebug?.ni === ni) delete window.niDebug
      resolve()
    }
    try {
      ni.innerHTML = markup()
      document.body.append(ni)
      doc.classList.add("ni-lock", "ni-hold")
      doc.classList.remove("ni-pending")
      if (page) page.inert = true
      run()
    } catch (err) {
      console.error("[night-intro]", err)
      onReveal?.()
      finish()
    }

    function run() {
      const $ = (s) => ni.querySelector(s),
        $$ = (s) => [...ni.querySelectorAll(s)]
      const back = $(".ni-back"),
        bloom = $(".ni-bloom"),
        curtain = $(".ni-curtain"),
        stage = $(".ni-stage"),
        hero = $(".ni-hero")
      const badge = $(".ni-badge"),
        title = $(".ni-title"),
        slit = $(".ni-slit"),
        name = $(".ni-name")
      const chars = $$(".ni-ch"),
        em = $(".ni-em"),
        parts = [$(".ni-t0"), $(".ni-t1"), $(".ni-t2")],
        uline = $(".ni-ul")
      const deck = $(".ni-deck"),
        cards = $$(".ni-card"),
        hint = $(".ni-hint"),
        toast = $(".ni-toast")
      const hud = $(".ni-hud"),
        log = $(".ni-log"),
        logs = $$(".ni-log p"),
        tc = $(".ni-tc"),
        skip = $(".ni-skip")
      const cut = $(".ni-cut")
      const rain = makeRain($(".ni-rain"))
      const fx = makeFx($(".ni-fx"), rain)
      const slow = debug?.slow > 0 ? debug.slow : 1
      const hold = { on: !!debug?.hold }
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches
      const typedAll = NAME.join("").length
      // each title letter settles at its own moment, roughly left to right
      const due = chars.map(
        (_, k) => T.rise[0] + 150 + (k / Math.max(1, chars.length - 1)) * 620 + hash(k, 7) * 220,
      )
      let W = 0,
        H = 0,
        edge = 0,
        liftY = 0,
        colY = []
      let story = 0,
        last = performance.now()
      let ready = false,
        leaving = false,
        cutting = false
      // the rain's pace: it slows almost to a stop as access is granted, holds for a breath, then
      // falls on gently once the wall has parted
      const pace = (t) => {
        const [a, b, c, d] = T.hush
        return t < c ? lerp(1, 0.16, inOut3(seg(t, a, b))) : lerp(0.16, 0.45, inOut3(seg(t, c, d)))
      }

      // write a style only when it changes
      const memo = new WeakMap()
      const put = (el, prop, v) => {
        let m = memo.get(el)
        if (!m) memo.set(el, (m = {}))
        if (m[prop] === v) return
        m[prop] = v
        if (prop.startsWith("--")) el.style.setProperty(prop, v)
        else el.style[prop] = v
      }
      const say = (el, v) => {
        if (el.textContent !== v) el.textContent = v
      }

      function size() {
        const r = ni.getBoundingClientRect()
        W = r.width
        H = r.height
        edge = Math.round(clamp(W * 0.055, 14, 88))
        rain.resize(W, H)
        fx.resize(W, H)
        measure()
      }
      function measure() {
        // fix every title letter at its final width, so the scramble never shifts the line
        for (const c of chars) {
          c.style.width = ""
          c.classList.remove("ni-scr")
          c.textContent = c.dataset.c
        }
        const ws = chars.map((c) => c.getBoundingClientRect().width)
        chars.forEach((c, i) => (c.style.width = `${ws[i].toFixed(2)}px`))
        // the gradient word: each letter shows its own slice of one gradient
        const er = em.getBoundingClientRect()
        em.style.setProperty("--ww", `${er.width.toFixed(2)}px`)
        for (const c of em.children)
          c.style.setProperty("--x", `${(c.getBoundingClientRect().left - er.left).toFixed(2)}px`)
        // cards: one height for all, and where each sits once the list has formed
        for (const c of cards) c.firstElementChild.style.minHeight = ""
        const h = Math.max(...cards.map((c) => c.firstElementChild.offsetHeight))
        for (const c of cards) c.firstElementChild.style.minHeight = `${h}px`
        const gap = W <= 640 ? 10 : 12
        colY = cards.map((_, i) => i * (h + gap))
        deck.style.height = `${cards.length * h + (cards.length - 1) * gap}px`
        // the welcome block starts with its line of light on the middle of the screen
        liftY = stage.clientHeight / 2 - (hero.offsetTop + slit.offsetTop + slit.offsetHeight / 2)
      }

      function render(t, dt) {
        // -- the wall: a soft light comes up behind it, then it bends aside from the middle out
        const tau = seg(t, T.part[0], T.part[1])
        const cam = 1 + 0.03 * inOut3(seg(t, 0, T.part[0])) + 0.035 * out3(tau)
        put(curtain, "--cam", cam.toFixed(4))
        put(
          bloom,
          "opacity",
          (
            0.6 * inOut3(seg(t, T.glow[0], T.glow[1])) +
            0.4 * Math.sin(Math.PI * seg(t, T.part[0], T.part[1] + 500))
          ).toFixed(3),
        )
        put(back, "opacity", inOut3(seg(t, T.part[0] + 150, T.part[1] - 250)).toFixed(3))
        put(back, "transform", `scale(${lerp(0.9, 1, out3(tau)).toFixed(4)})`)
        rain.part(tau, (W / 2 - edge) / CAM_END)
        rain.step(dt, still ? 0 : pace(t))
        rain.draw({
          alpha: out3(seg(t, T.fade[0], T.fade[1])) * lerp(1, 0.78, tau),
          lit: 0.55 * Math.sin(Math.PI * seg(t, T.part[0] - 250, T.part[1] - 300)),
          fade: out3(seg(t, T.part[1] - 900, T.part[1] + 300)),
          soft: Math.max(12, edge * 0.55),
        })
        if (dt && t > T.part[0] + 300 && t < T.part[1] - 350)
          fx.drift(dt, (y) => cam * rain.edgeAt(y))
        fx.step(dt)
        fx.draw()

        // -- HUD: a short terminal log, then just the corners and the timecode
        put(hud, "opacity", out3(seg(t, T.hud[0], T.hud[1])).toFixed(3))
        LOG.forEach((l, i) => {
          let line = l.text.slice(0, Math.max(0, Math.floor((t - l.at) / 14)))
          if (i === 2 && line.length === l.text.length) {
            const p = seg(t, T.dec[0], T.dec[1]),
              n = Math.round(p * 12)
            line += `  [${"#".repeat(n)}${".".repeat(12 - n)}] ${String(Math.round(p * 100)).padStart(3)}%`
          }
          say(logs[i], line)
        })
        say(
          logs[3],
          t < T.granted ? "" : "> access granted".slice(0, Math.floor((t - T.granted) / 14) + 1),
        )
        put(log, "opacity", (1 - seg(t, T.lift[0], T.lift[0] + 500)).toFixed(3))
        say(tc, timecode(t))
        put(
          skip,
          "opacity",
          (out3(seg(t, T.hud[0], T.hud[1])) * (1 - seg(t, T.ready - 400, T.ready))).toFixed(3),
        )

        // -- the welcome block
        put(
          hero,
          "transform",
          `translate3d(0, ${(liftY * (1 - inOut3(seg(t, T.lift[0], T.lift[1])))).toFixed(2)}px, 0)`,
        )
        put(slit, "transform", `scaleX(${out3(seg(t, T.slit[0], T.slit[1])).toFixed(4)})`)
        put(
          slit,
          "opacity",
          (
            out3(seg(t, T.slit[0], T.slit[0] + 400)) * lerp(1, 0.3, seg(t, T.lift[0], T.lift[1]))
          ).toFixed(3),
        )
        const rp = 1 - outExpo(seg(t, T.rise[0], T.rise[1]))
        put(
          title,
          "transform",
          `translate3d(0, calc(${(rp * 100).toFixed(2)}% + ${(rp * 0.2).toFixed(3)}em), 0)`,
        )
        chars.forEach((c, k) => {
          const scr = t < due[k]
          if (c.classList.contains("ni-scr") !== scr) c.classList.toggle("ni-scr", scr)
          say(c, scr ? GLYPHS[(hash(k, Math.floor(t / 55)) * GLYPHS.length) | 0] : c.dataset.c)
        })
        const fp = 1 - outExpo(seg(t, T.fall[0], T.fall[1]))
        put(
          name,
          "transform",
          `translate3d(0, calc(${(-fp * 100).toFixed(2)}% - ${(fp * 24).toFixed(2)}px), 0)`,
        )
        const bp = seg(t, T.badge[0], T.badge[1]),
          be = out3(bp)
        put(badge, "opacity", be.toFixed(3))
        put(badge, "transform", `translate3d(0, ${((1 - be) * -10).toFixed(2)}px, 0)`)
        put(badge, "filter", bp < 1 ? `blur(${((1 - be) * 6).toFixed(2)}px)` : "none")
        let left = clamp(Math.floor((t - T.type) / T.per), 0, typedAll)
        NAME.forEach((p, i) => {
          say(parts[i], p.slice(0, clamp(left, 0, p.length)))
          left -= p.length
        })
        const typing = t >= T.type && t < T.typed
        if (name.classList.contains("ni-typing") !== typing)
          name.classList.toggle("ni-typing", typing)
        put(uline, "transform", `scaleX(${out3(seg(t, T.uline[0], T.uline[1])).toFixed(4)})`)

        // -- the cards: they land one by one in a stack, then fan out into a list
        const n = cards.length,
          u = formation(seg(t, T.unfold[0], T.unfold[1]))
        const land = (i) => T.card[0] + (n - 1 - i) * T.card[1]
        cards.forEach((c, i) => {
          const A = land(i)
          if (t < A) {
            put(c, "opacity", "0")
            put(c, "transform", "translate3d(0, -26px, 0) scale(1.06)")
            return
          }
          const e = spring(t - A)
          let y = -26 + 26 * e,
            sc = 1.06 - 0.06 * e,
            op = e
          // every card that lands in front pushes this one a step back
          for (let j = i - 1, slot = 0; j >= 0 && t >= land(j); j--, slot++) {
            const e2 = spring(t - land(j))
            y += STEP * e2
            sc -= 0.055 * e2
            op += ((STACK_OP[slot + 1] ?? 0) - (STACK_OP[slot] ?? 0)) * e2
          }
          y = lerp(y, colY[i], u)
          sc = lerp(sc, 1, u)
          op = lerp(clamp(op), 1, u)
          put(c, "opacity", clamp(op).toFixed(3))
          put(c, "transform", `translate3d(0, ${y.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`)
        })
        put(hint, "opacity", out3(seg(t, T.hint[0], T.hint[1])).toFixed(3))
        if (!ready && t >= T.ready) makeReady()
      }

      function frame(now) {
        raf = requestAnimationFrame(frame)
        const wall = Math.min(50, now - last)
        last = now
        const dt = hold.on || cutting ? 0 : wall / slow
        story += dt
        render(story, dt / 1000)
      }
      function seek(t) {
        story = clamp(t, 0, 60000)
        fx.clear()
        rain.warm()
        render(story, 0)
      }
      function makeReady() {
        ready = true
        ni.classList.add("ni-ready")
        cards.forEach((c) => (c.tabIndex = 0))
        skip.disabled = true
      }

      // skip: cut to black and come back with the cards laid out
      function toReady() {
        if (ready || leaving || cutting) return
        cutting = true
        cut.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 180,
          easing: "ease-in",
          fill: "forwards",
        }).onfinish = () => {
          hold.on = false
          seek(T.ready)
          cut.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 520,
            easing: "ease-out",
            fill: "forwards",
          })
          cutting = false
        }
      }

      // a locked card shakes its head
      function nope(i) {
        const s = SECTIONS[i]
        cards[i].firstElementChild.animate(
          [
            { transform: "translateX(0)" },
            { transform: "translateX(-7px)" },
            { transform: "translateX(6px)" },
            { transform: "translateX(-4px)" },
            { transform: "translateX(2px)" },
            { transform: "translateX(0)" },
          ],
          { duration: 430, easing: "ease-out" },
        )
        toast.textContent = `「${s.name}」板块还在筹备中，敬请期待`
        toast.getAnimations().forEach((a) => a.cancel())
        toast.animate(
          [
            { opacity: 0, transform: "translate(-50%, 6px)" },
            { opacity: 1, transform: "translate(-50%, 0)", offset: 0.12 },
            { opacity: 1, transform: "translate(-50%, 0)", offset: 0.82 },
            { opacity: 0, transform: "translate(-50%, -4px)" },
          ],
          { duration: 2200, easing: "ease-out" },
        )
      }

      // taking a card: it grows to fill the screen, then the page behind shows through
      function enter(i, fast = false) {
        if (leaving || !ready) return
        const s = SECTIONS[i]
        if (s.soon) return nope(i)
        leaving = true
        ni.classList.add("ni-leaving")
        const ci = cards[i].firstElementChild,
          r = ci.getBoundingClientRect(),
          k = fast ? 0.55 : 1
        const z = document.createElement("div")
        z.className = "ni-zoom"
        z.style.setProperty("--ac", s.ac)
        z.style.setProperty("--cx", `${(((r.left + r.right) / 2 / W) * 100).toFixed(2)}%`)
        z.style.setProperty("--cy", `${(((r.top + r.bottom) / 2 / H) * 100).toFixed(2)}%`)
        z.innerHTML = `<div class="ni-zl"><span>${pad(i)} · ${s.key}</span><b>${s.name}</b><i></i></div>`
        ni.append(z)
        const rad = parseFloat(getComputedStyle(ci).borderTopLeftRadius) || 18
        z.animate(
          [
            {
              clipPath: `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round ${rad}px)`,
              opacity: 0,
            },
            { opacity: 1, offset: 0.14 },
            { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 },
          ],
          { duration: 860 * k, delay: 120 * k, easing: "cubic-bezier(.76,0,.24,1)", fill: "both" },
        )
        z.firstElementChild.animate(
          [
            { opacity: 0, transform: "translateY(10px)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 420 * k,
            delay: 600 * k,
            easing: "cubic-bezier(.2,.7,.2,1)",
            fill: "both",
          },
        )
        ci.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(0.975)", offset: 0.35 },
            { transform: "scale(1)" },
          ],
          { duration: 300 * k, easing: "ease-out" },
        )
        const fade = (el, extra = {}) =>
          el.animate([{}, { opacity: 0, ...extra }], {
            duration: 400 * k,
            easing: "cubic-bezier(.4,0,.2,1)",
            fill: "forwards",
          })
        fade(hero, { filter: "blur(6px)", transform: "translate3d(0, -16px, 0)" })
        cards.forEach((c, j) => j !== i && fade(c))
        fade(hint)
        fade(hud)
        fade(curtain)
        later(() => (s.href ? location.assign(s.href) : reveal()), 1250 * k)
      }
      function reveal() {
        if (page) page.inert = false
        onReveal?.()
        doc.classList.remove("ni-hold")
        ni.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 650,
          easing: "cubic-bezier(.4,0,.2,1)",
          fill: "forwards",
        })
        page?.animate(
          [
            { opacity: 0, transform: "translateY(2vh)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 900, easing: "cubic-bezier(.2,.7,.2,1)" },
        )
        later(finish, 700)
      }

      const opt = { signal: off.signal }
      skip.addEventListener("click", toReady, opt)
      cards.forEach((c, i) => {
        c.addEventListener("click", () => enter(i), opt)
        c.addEventListener(
          "pointermove",
          (e) => {
            const ci = c.firstElementChild,
              r = ci.getBoundingClientRect()
            ci.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`)
            ci.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`)
          },
          opt,
        )
      })
      window.addEventListener(
        "keydown",
        (e) => {
          if (leaving) return
          if (!ready) {
            if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              toReady()
            }
            return
          }
          const at = cards.indexOf(document.activeElement)
          if (e.key === "ArrowDown" || e.key === "ArrowRight") {
            e.preventDefault()
            cards[(at + 1) % cards.length].focus()
          } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
            e.preventDefault()
            cards[(at - 1 + cards.length) % cards.length].focus()
          } else if (e.key === "Escape") {
            e.preventDefault()
            enter(0, true)
          } else if ((e.key === "Enter" || e.key === " ") && at < 0) {
            e.preventDefault()
            enter(0)
          }
        },
        opt,
      )
      window.addEventListener(
        "resize",
        () => {
          size()
          render(story, 0)
        },
        opt,
      )

      size()
      seek(still ? T.ready : debug?.start || 0)
      loadFonts().then(() => {
        if (done) return
        measure()
        render(story, 0)
      })
      if (debug)
        window.niDebug = {
          ni,
          T,
          seek,
          hold: (on = true) => (hold.on = on),
          get story() {
            return story
          },
        }
      raf = requestAnimationFrame((now) => {
        last = now
        frame(now)
      })
    }
  })
}
