// 编的脸：十个数拼出一张。坐标 120 × 144
import { draw, line, poly, oval, curve, disc } from "./pen.js"
const HAIRS = [
  (p, X, t, c) => { p.wash(`M${X(-1.02)} 60Q${X(-1.1)} ${t - 8} 60 ${t - 12}Q${X(1.1)} ${t - 8} ${X(1.02)} 60Q${X(0.8)} ${t + 12} 60 ${t + 10}Q${X(-0.8)} ${t + 12} ${X(-1.02)} 60Z`, c); p.ink(curve([X(-1.02), 60], [X(-0.9), t + 4], [60, t - 12], [X(0.9), t + 4], [X(1.02), 60]) + curve([X(-0.98), 58], [60, t + 10], [X(0.98), 58]), c + " bold") }, // 短发
  (p, X, t, c) => { p.wash(`M${X(-1.04)} 66Q${X(-1.15)} ${t - 8} 56 ${t - 13}Q${X(1.2)} ${t - 10} ${X(1.04)} 62Q${X(0.7)} ${t + 8} ${X(-0.35)} ${t + 2}Q${X(-0.8)} ${t + 14} ${X(-1.04)} 66Z`, c); p.ink(curve([X(-1.04), 66], [X(-0.98), t + 2], [54, t - 13], [X(0.95), t + 2], [X(1.04), 62]) + curve([X(-1.02), 62], [X(-0.72), t + 14], [X(-0.35), t + 2]) + curve([X(-0.35), t + 2], [X(0.4), t + 9], [X(1), 56]), c + " bold") }, // 偏分
  (p, X, t, c) => { const q = [[X(-1.02), 58], [X(-1.12), t + 2], [X(-0.72), t + 4], [X(-0.68), t - 14], [X(-0.3), t - 2], [60, t - 20], [X(0.3), t - 2], [X(0.68), t - 14], [X(0.72), t + 4], [X(1.12), t + 2], [X(1.02), 58]]; p.wash("M" + q.map((a) => a.join(" ")).join("L") + `Q60 ${t + 8} ${X(-1.02)} 58Z`, c); p.ink(poly(...q), c + " bold") }, // 竖起来
  (p, X, t, c) => { p.wash(`M${X(-1.1)} 82Q${X(-1.25)} ${t - 10} 60 ${t - 14}Q${X(1.25)} ${t - 10} ${X(1.1)} 82L${X(0.92)} 54L${X(-0.92)} 54Z`, c); p.ink(curve([X(-1.1), 82], [X(-1.08), t + 6], [60, t - 14], [X(1.08), t + 6], [X(1.1), 82]) + line(X(-0.94), 53, X(0.94), 53) + line(X(-0.94), 53, X(-1.1), 82) + line(X(0.94), 53, X(1.1), 82), c + " bold") }, // 蘑菇头
  (p, X, t, c) => { const n = 7; for (let i = 0; i < n; i++) { const a = Math.PI * (1 - i / (n - 1)), x = 60 + Math.cos(a) * (X(1) - 60) * 1.02, y = 54 - Math.sin(a) * (58 - t); p.wash(disc(x, y, 11), c); p.ink(oval(x, y, 11), c + " bold") } }, // 卷的
  (p, X, t, c) => { p.ink(line(X(-0.4), t + 9, X(0.4), t + 8) + line(X(-0.3), t + 15, X(0.3), t + 15), c + " soft") }, // 光头
]
// ear：0 平常，1 圆耳朵，2 尖耳朵
export function head(p, v, { hair = 5, ear = 0, c = "", hc = "s" } = {}) {
  const [w, jaw, gap, eye, tilt, brow, nose, wide, lip, top] = v
  const W = 36 + 3.6 * w, J = 0.6 + 0.1 * jaw, t = 27 - 3 * top, X = (k) => Math.round((60 + k * W) * 10) / 10
  if (ear === 1) [-1, 1].forEach((s) => { p.wash(disc(X(1.2 * s), 66, 13), "a"); p.ink(oval(X(1.2 * s), 66, 13) + oval(X(1.2 * s), 66, 6), "a bold") })
  else if (ear === 2) [-1, 1].forEach((s) => { p.wash(`M${X(0.9 * s)} 82L${X(1.62 * s)} 40L${X(0.86 * s)} 54Z`, "b"); p.ink(poly([X(0.94 * s), 82], [X(1.62 * s), 40], [X(0.88 * s), 54]), "b bold") })
  else [-1, 1].forEach((s) => p.ink(curve([X(0.98 * s), 66], [X(1.17 * s), 64], [X(1.12 * s), 80], [X(0.97 * s), 84]), c))
  p.wash(`M${X(-1)} 66Q${X(-1)} ${t} 60 ${t}Q${X(1)} ${t} ${X(1)} 66Q${X(1)} 98 ${X(J)} 116Q60 134 ${X(-J)} 116Q${X(-1)} 98 ${X(-1)} 66Z`, "skin9")
  p.ink(curve([X(-1), 62], [X(-0.97), 86], [X(-J), 115], [X(-J * 0.4), 126], [X(J * 0.4), 126], [X(J), 115], [X(0.97), 86], [X(1), 62], [X(0.78), t + 9], [60, t], [X(-0.78), t + 9], [X(-1), 62]), c + " bold")
  HAIRS[hair](p, X, t, hc)
  const g = 14.5 + 2.9 * gap, r = 3.5 + 0.95 * eye, by = 61 - 3 * brow
  ;[-1, 1].forEach((s) => { p.ink(oval(60 + s * g, 74, r + 2.2, r), c); p.dot(60 + s * g, 74, Math.max(1.5, r * 0.5).toFixed(1)); p.ink(line(60 + s * (g - 7), by + 2.1 * tilt, 60 + s * (g + 7), by - 2.1 * tilt), "bold") })
  const ny = 92 + 3.6 * nose
  p.ink(poly([60, 78], [55.5, ny], [63, ny + 0.6]), c)
  const m = 11 + 3 * wide, my = 108 + 1 * nose
  p.ink(curve([60 - m, my - 1.5 * lip], [60, my + 1.5 * lip], [60 + m, my - 1.5 * lip]), "bold")
}
export const face = (x, o = {}, cls = "", s = 3) => draw(120, 144, (p) => head(p, x.v, { hair: x.hair ?? 5, ...o }), { cls: "face9 " + cls, s })
