// 画笔：牌面、牌桌和所有插图都用它画，线条略有抖动，同一个 seed 每次画出来一样。
// 写法沿用作者笔记站的 night-sketch-art.js。
const r = (n) => Math.round(n * 10) / 10

// 把一串点连成顺滑的曲线
export function smooth(pts, closed = false) {
  const n = pts.length
  const at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))])
  let d = `M${r(pts[0][0])} ${r(pts[0][1])}`
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2)
    d += `C${r(b[0] + (c[0] - a[0]) / 6)} ${r(b[1] + (c[1] - a[1]) / 6)} ${r(c[0] - (e[0] - b[0]) / 6)} ${r(c[1] - (e[1] - b[1]) / 6)} ${r(c[0])} ${r(c[1])}`
  }
  return d + (closed ? "Z" : "")
}

// 沿着同一条曲线每隔几像素取一个点，画虚线时用
export function along(pts, step = 3) {
  const out = [pts[0]], at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))]
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step))
    for (let j = 1; j <= n; j++) {
      const t = j / n, u = 1 - t
      out.push([0, 1].map((k) =>
        u ** 3 * b[k] + 3 * u * u * t * (b[k] + (c[k] - a[k]) / 6) +
        3 * u * t * t * (c[k] - (e[k] - b[k]) / 6) + t ** 3 * c[k]))
    }
  }
  return out
}

export function createPen(seed = 1) {
  let s = (seed * 48271) % 2147483647 || 1, k = 0
  const parts = []
  const wob = (n = 1) => {
    s = (s * 16807) % 2147483647
    return ((s / 2147483647) * 2 - 1) * n
  }
  wob(), wob()

  const line = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1) || 1, bend = wob(Math.min(2.2, len * 0.022))
    return `M${r(x1 + wob(0.6))} ${r(y1 + wob(0.6))}Q${r((x1 + x2) / 2 - ((y2 - y1) / len) * bend)} ${r((y1 + y2) / 2 + ((x2 - x1) / len) * bend)} ${r(x2 + wob(0.7))} ${r(y2 + wob(0.7))}`
  }
  const poly = (...p) => p.slice(1).map((q, i) => line(...p[i], ...q)).join("")
  const curve = (...pts) => smooth(pts)
  const closed = (...pts) => smooth(pts, true)
  // 手画的圈：起笔和收笔错开一点
  const oval = (cx, cy, rx, ry = rx) => {
    const from = -1.9 + wob(0.3), pts = []
    for (let i = 0; i <= 14; i++) {
      const a = from + (i / 14) * 6.6, m = 1 + (i / 14 - 0.5) * 0.05 + wob(0.012)
      pts.push([cx + rx * m * Math.cos(a), cy + ry * m * Math.sin(a)])
    }
    return smooth(pts)
  }
  // 闭合的不规则圆，用来填色
  const blob = (cx, cy, rx, ry = rx, amp = 0.018) => {
    const pts = []
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 2 * Math.PI, m = 1 + wob(amp)
      pts.push([cx + rx * m * Math.cos(a), cy + ry * m * Math.sin(a)])
    }
    return smooth(pts, true)
  }
  const arrow = (...pts) => {
    const [ax, ay] = pts.at(-2), [bx, by] = pts.at(-1), a = Math.atan2(by - ay, bx - ax)
    const tip = (t) => [bx - 9 * Math.cos(a + t), by - 9 * Math.sin(a + t)]
    return curve(...pts) + line(...tip(0.5), bx, by) + line(bx, by, ...tip(-0.55))
  }

  // ink 是一笔墨线，会一笔一笔描出来；fill 是色块，跟着当前这一笔淡入
  const pen = {
    wob, line, poly, curve, closed, oval, blob, arrow,
    ink: (d, c = "") => (parts.push(`<path class="ink ${c}" pathLength="1" style="--k:${k++}" d="${d}"/>`), pen),
    fill: (d, c = "") => (parts.push(`<path class="fill ${c}" style="--k:${k}" d="${d}"/>`), pen),
    text: (x, y, t, c = "") => (parts.push(`<text class="${c}" x="${r(x)}" y="${r(y)}" style="--k:${k}">${t}</text>`), pen),
    raw: (html) => (parts.push(html), pen),
    get html() { return parts.join("") },
    get count() { return k }, // 已经画了几笔
  }
  return pen
}

export const sketch = (w, h, draw, { seed = 1, cls = "" } = {}) => {
  const pen = createPen(seed)
  draw(pen)
  return `<svg class="art ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${pen.html}</svg>`
}
