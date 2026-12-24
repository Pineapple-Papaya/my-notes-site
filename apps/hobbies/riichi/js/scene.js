// 首页的手绘牌桌：从自己这边看过去，四面牌墙各分成两半，一半就是一局。
import { createPen } from "./pen.js"

// 一个小孔相机：把桌面上的点（右、前、高）换成纸上的位置
function camera({ back, high, scale, cx, cy }) {
  const a = Math.atan2(high, back), c = Math.cos(a), s = Math.sin(a)
  return (x, y, z = 0) => {
    const deep = (y + back) * c + (high - z) * s, up = (y + back) * s + (z - high) * c
    return [cx + (scale * x) / deep, cy - (scale * up) / deep]
  }
}
const quad = (...pts) => `M${pts.map((q) => q.map((n) => n.toFixed(1)).join(" ")).join("L")}Z`

// 一段牌墙：两张叠起来，lit 是点亮的
function wall(p, P, [x0, x1], [y0, y1], n, lit) {
  const z = 0.15, wide = x1 - x0 > y1 - y0, soft = lit ? "" : "faint"
  const top = [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], front = [P(x0, y0, z), P(x1, y0, z), P(x1, y0), P(x0, y0)]
  const sx = x0 > 0 ? x0 : x1 < 0 ? x1 : null, side = sx === null ? null : [P(sx, y0, z), P(sx, y1, z), P(sx, y1), P(sx, y0)]
  const band = (a, b, hi, lo) => quad(P(...a, hi), P(...b, hi), P(...b, lo), P(...a, lo))
  if (lit) {
    p.fill(quad(...front), "face")
    if (side) p.fill(quad(...side), "face")
    for (const [hi, lo] of [[z, z - 0.028], [z / 2, z / 2 - 0.028]]) {
      p.fill(band([x0, y0], [x1, y0], hi, lo), "back")
      if (side) p.fill(band([sx, y0], [sx, y1], hi, lo), "back")
    }
    p.fill(quad(...top), "back")
  } else p.fill(quad(...top), "green soft").fill(quad(...front), "card")
  p.ink(p.poly(...top, top[0]), soft)
  if (side) p.ink(p.poly(side[0], side[3], side[2], side[1]) + p.line(...P(sx, y0, z / 2), ...P(sx, y1, z / 2)), soft)
  p.ink(p.poly(front[0], front[3], front[2], front[1]) + p.line(...P(x0, y0, z / 2), ...P(x1, y0, z / 2)), soft)
  let cuts = "", lids = ""
  for (let i = 1; i < n; i++) {
    const t = i / n
    if (wide) {
      const x = x0 + (x1 - x0) * t
      cuts += p.line(...P(x, y0, z), ...P(x, y0))
      lids += p.line(...P(x, y0, z), ...P(x, y1, z))
    } else {
      const y = y0 + (y1 - y0) * t
      if (sx !== null) cuts += p.line(...P(sx, y, z), ...P(sx, y))
      lids += p.line(...P(x0, y, z), ...P(x1, y, z))
    }
  }
  p.ink(cuts, `thin ${soft}`)
  p.ink(lids, lit ? "thin lid" : `thin ${soft}`)
}

function dice(p, x, y, r, n) {
  p.fill(p.closed([x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]), "face")
  p.ink(`M${x - r + 2} ${y - r}L${x + r - 2} ${y - r + p.wob(0.6)}Q${x + r} ${y - r} ${x + r} ${y - r + 2}L${x + r + p.wob(0.6)} ${y + r - 2}Q${x + r} ${y + r} ${x + r - 2} ${y + r}L${x - r + 2} ${y + r + p.wob(0.6)}Q${x - r} ${y + r} ${x - r} ${y + r - 2}L${x - r} ${y - r + 2}Q${x - r} ${y - r} ${x - r + 2} ${y - r}`, "die")
  const d = r * 0.5
  for (const [a, b] of n === 1 ? [[0, 0]] : n === 2 ? [[-d, -d], [d, d]] : [[-d, -d], [d, d], [d, -d], [-d, d]]) p.fill(p.blob(x + a, y + b, n === 1 ? r * 0.3 : r * 0.19), n === 1 ? "ochre full" : "dot")
}
// 过关的局前面横着一根点棒
function stick(p, P, [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), nx = (-dy / l) * 0.026, ny = (dx / l) * 0.026
  const pts = [P(ax + nx, ay + ny), P(bx + nx, by + ny), P(bx - nx, by - ny), P(ax - nx, ay - ny)], [mx, my] = P((ax + bx) / 2, (ay + by) / 2)
  p.fill(quad(...pts), "face").ink(p.poly(...pts, pts[0]), "die").fill(p.blob(mx, my, 3.6, 2.6), "ochre full")
}

const VIEWS = {
  wide: { w: 1160, h: 566, cam: { back: 3.3, high: 2.3, scale: 1560, cx: 592, cy: 246 }, n: 8 },
  tall: { w: 360, h: 350, cam: { back: 2.2, high: 4.4, scale: 748, cx: 180, cy: 168 }, n: 6 },
}
// 每一局的牌墙在哪、名字写在哪。near 是靠近自己的一侧
const spots = (tall) => {
  const v = tall ? 0.29 : 0.33, side = tall ? 0.868 : 1.04
  return {
    s3: { x: [-0.63, -0.05], y: [0.63, 0.75], at: [-0.35, 1, 0.05], place: "far", stick: [[-0.56, 0.52], [-0.14, 0.52]] },
    e3: { x: [0.05, 0.63], y: [0.63, 0.75], at: [0.35, 1, 0.05], place: "far", stick: [[0.14, 0.52], [0.56, 0.52]] },
    e4: { x: [-0.76, -0.64], y: [0.03, 0.57], at: [-side, v, 0], place: "left", stick: [[-0.54, 0.12], [-0.54, 0.46]] },
    s2: { x: [0.64, 0.76], y: [0.03, 0.57], at: [side, v, 0], place: "right", stick: [[0.54, 0.12], [0.54, 0.46]] },
    s4: { x: [-0.76, -0.64], y: [-0.57, -0.03], at: [-side, -v, 0], place: "left", stick: [[-0.54, -0.46], [-0.54, -0.12]] },
    e2: { x: [0.64, 0.76], y: [-0.57, -0.03], at: [side, -v, 0], place: "right", stick: [[0.54, -0.46], [0.54, -0.12]] },
    e1: { x: [-0.63, -0.05], y: [-0.75, -0.63], at: [-0.34, tall ? -0.885 : -0.862, 0], place: "near", stick: [[-0.56, -0.5], [-0.14, -0.5]] },
    s1: { x: [0.05, 0.63], y: [-0.75, -0.63], at: [0.34, tall ? -0.885 : -0.862, 0], place: "near", stick: [[0.14, -0.5], [0.56, -0.5]] },
  }
}

// stages：{ e1: { name, state: "done" | "now" | "open" | "shut", note } }
export function drawScene(kind, stages) {
  const { w, h, cam, n } = VIEWS[kind], P = camera(cam), tall = kind === "tall", p = createPen(tall ? 21 : 14)
  const rim = (r) => [P(-r, -r), P(r, -r), P(r, r), P(-r, r)], out = rim(1), drop = tall ? 12 : 20
  p.raw(`<g class="desk">`)
  p.fill(quad(out[0], out[1], [out[1][0] - 3, out[1][1] + drop], [out[0][0] + 3, out[0][1] + drop]), "ochre soft")
  p.fill(quad(...out), "card").fill(quad(...rim(0.965)), "green soft")
  p.ink(p.poly(...out, out[0])).ink(p.poly(...rim(0.965), rim(0.965)[0]), "thin")
  p.ink(p.poly(out[0], [out[0][0] + 3, out[0][1] + drop], [out[1][0] - 3, out[1][1] + drop], out[1]))
  p.raw("</g>")
  // 桌子先画，八段牌墙再一段接一段地画，不用等前一段画完
  let order = 0
  for (const [id, s] of Object.entries(spots(tall))) {
    const { name, state, note } = stages[id], lit = state !== "shut", [tx, ty] = P(...s.at)
    p.raw(`<g class="spot ${state}" style="--from:${320 + order++ * 130 - p.count * 70}ms" data-stage="${id}" role="button" tabindex="0" aria-label="${name}，${note}">`)
    const x0 = s.x[0] - 0.02, x1 = s.x[1] + 0.02, y0 = s.y[0] - 0.02, y1 = s.y[1] + 0.02
    const area = [P(x0, y0), P(x1, y0), P(x1, y0, 0.15), P(x1, y1, 0.15), P(x0, y1, 0.15), P(x0, y0, 0.15)]
    p.raw(`<path class="hit" d="${quad(...area)}"/>`)
    if (state === "done") stick(p, P, ...s.stick)
    wall(p, P, s.x, s.y, n, lit)
    const size = tall ? 21 : 29
    if (tall && (s.place === "left" || s.place === "right")) {
      // 竖着写，每个字都顺着桌边斜过去
      p.raw(`<rect class="hit" x="${tx - 20}" y="${ty - 40}" width="40" height="84"/>`)
      ;[...name].forEach((c, i) => {
        const [x, y] = P(s.at[0], s.at[1] + (1 - i) * (s.at[1] > 0 ? 0.185 : 0.16))
        p.text(x, y + size * 0.36, c, "name mid")
      })
      if (state === "now") dice(p, ...P(s.at[0], s.at[1] + (s.at[1] > 0 ? 0.36 : -0.3)), 7, 1)
    } else {
      const anchor = s.place === "left" ? "end" : s.place === "right" ? "" : "mid", wide = size * 3
      const left = anchor === "end" ? tx - wide : anchor === "mid" ? tx - wide / 2 : tx
      p.raw(`<rect class="hit" x="${left - 12}" y="${ty - size}" width="${wide + 24}" height="${size + 20}"/>`)
      p.text(tx, ty + size * 0.36 + (s.place === "far" ? -size * 0.5 : 0), name, `name ${anchor}`)
      if (state === "now") {
        // 两边的名字靠着纸边，骰子放在名字下面；远处和近处的放在名字右边
        const r = tall ? 7 : 9.5, low = !tall && (s.place === "left" || s.place === "right")
        const x = low ? left + wide / 2 - r * 1.3 : left + wide + r * 2, y = low ? ty + size * 0.4 + r * 2 : ty + (s.place === "far" ? -size * 0.5 : 0)
        dice(p, x, y - 1, r, 1)
        if (!tall) dice(p, x + r * 2.6, y + 3, r, 4)
      }
    }
    p.raw("</g>")
  }
  return `<svg class="scene ${kind}" viewBox="0 0 ${w} ${h}" role="group" aria-label="八局的牌桌">${p.html}</svg>`
}
