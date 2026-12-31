// 手绘画笔。画法沿用笔记网站 quartz/static/night-sketch-art.js，放回网站时可以直接换成那一份
let seed = 1
export const setSeed = (n) => (seed = n)
const wob = (n = 1) => { seed = (seed * 16807) % 2147483647; return ((seed / 2147483647) * 2 - 1) * n }
export const f = (n) => Math.round(n * 10) / 10
export const line = (x1, y1, x2, y2) => {
  const len = Math.hypot(x2 - x1, y2 - y1), bend = wob(Math.min(2.4, len * 0.025)), nx = -(y2 - y1) / (len || 1), ny = (x2 - x1) / (len || 1)
  return `M${f(x1 + wob(0.6))} ${f(y1 + wob(0.6))}Q${f((x1 + x2) / 2 + nx * bend)} ${f((y1 + y2) / 2 + ny * bend)} ${f(x2 + wob(0.8))} ${f(y2 + wob(0.8))}`
}
export const poly = (...p) => p.slice(1).map((q, i) => line(...p[i], ...q)).join("")
export const rect = (x, y, w, h) => line(x - 0.6, y, x + w + 0.8, y) + line(x + w, y - 0.5, x + w, y + h + 0.6) + line(x + w + 0.5, y + h, x - 0.7, y + h) + line(x, y + h + 0.4, x, y - 0.6)
const smooth = (pts) => {
  let o = `M${pts[0].map(f).join(" ")}`
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)]
    o += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${c.map(f).join(" ")}`
  }
  return o
}
export const oval = (cx, cy, rx, ry = rx) => {
  const from = -1.9 + wob(0.3), pts = []
  for (let i = 0; i <= 14; i++) { const a = from + (i / 14) * 6.55, k = 1 + (i / 14 - 0.5) * 0.045 + wob(0.012); pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]) }
  return smooth(pts)
}
export const curve = (...pts) => pts.length === 3 ? `M${pts[0].join(" ")}Q${f(2 * pts[1][0] - (pts[0][0] + pts[2][0]) / 2)} ${f(2 * pts[1][1] - (pts[0][1] + pts[2][1]) / 2)} ${pts[2].join(" ")}` : smooth(pts)
export const arrow = (...pts) => {
  const [ax, ay] = pts.at(-2), [bx, by] = pts.at(-1), a = Math.atan2(by - ay, bx - ax), tip = (t) => [bx - 9 * Math.cos(a + t), by - 9 * Math.sin(a + t)]
  return (pts.length === 2 ? line(...pts[0], ...pts[1]) : curve(...pts)) + line(...tip(0.5), bx, by) + line(bx, by, ...tip(-0.55))
}
export const block = (x, y, w, h) => `M${x} ${y + 1}L${x + w} ${y - 1}L${x + w + 1} ${y + h}L${x - 1} ${y + h + 1}Z`
export const disc = (x, y, r, s = r) => `M${x - r} ${y}a${r} ${s} 0 1 0 ${2 * r} 0a${r} ${s} 0 1 0 ${-2 * r} 0Z`

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])
// 准确的图（坐标轴、数据点）用 raw，不抖
export function pen() {
  let k = 0
  const out = []
  const p = {
    out,
    ink: (d, c = "") => out.push(`<path class="ink ${c}" pathLength="1" style="--k:${k++}" d="${d}"/>`),
    wash: (d, c = "a") => out.push(`<path class="wash ${c}" style="--k:${k}" d="${d}"/>`),
    text: (x, y, s, c = "") => out.push(`<text class="${c}" x="${f(x)}" y="${f(y)}" style="--k:${k}">${esc(s)}</text>`),
    dot: (x, y, r, c = "") => out.push(`<circle class="pt ${c}" cx="${f(x)}" cy="${f(y)}" r="${r}"/>`),
    raw: (s) => out.push(s),
    at: (x, y, s, g) => { out.push(`<g transform="translate(${f(x)} ${f(y)}) scale(${s})">`); g(p); out.push("</g>") },
  }
  return p
}
export function draw(w, h, g, { cls = "", label = "", s = 7 } = {}) {
  setSeed(s)
  const p = pen()
  g(p)
  return `<svg class="sk ${cls}" viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'} focusable="false">${p.out.join("")}</svg>`
}
// 动画里的零件：不带逐笔出现，外面包一层 g，好让时刻表去推
export function part(id, g, at = "") { const p = pen(); g(p); return `<g id="${id}" ${at}>${p.out.join("").replace(/ pathLength="1"/g, "").replace(/ style="--k:\d+"/g, "")}</g>` }
