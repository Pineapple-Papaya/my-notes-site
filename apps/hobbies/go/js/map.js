// 学习地图：一张手绘地形图，8 个地标各画出那一关在学什么。
import { along, createPen } from "./pen.js"
import { stoneShape } from "./board.js"
import { BLACK, WHITE } from "./rules.js"

const TAU = 2 * Math.PI
const put = (p, x, y, color, r) =>
  p.raw(`<g class="stone ${color === BLACK ? "b" : "w"} fill" transform="translate(${x} ${y})">${stoneShape(color, Math.abs(Math.round(x * 3 + y * 7)) + 1, r)}</g>`)
// 躺在地上的棋子，看过去是扁的
const flat = (p, x, y, color, r) =>
  p.raw(`<g class="stone ${color === BLACK ? "b" : "w"} fill" transform="translate(${x} ${y}) scale(1 .62)">${stoneShape(color, Math.abs(Math.round(x * 3 + y * 7)) + 1, r)}</g>`)

// 每个地标都以自己的中心为原点，大约 180 × 120
const LANDMARKS = [
  // 1 认识棋盘：一张带脚的棋墩
  (p) => {
    const at = (u, v) => [-60 - 26 * v + u * (120 + 52 * v), -40 + 56 * v ** 1.12]
    const quad = (...c) => `M${c.map((q) => q.join(" ")).join("L")}Z`
    p.fill(quad([-62, 32], [-52, 48], [-36, 48], [-32, 32]), "wood").ink(p.curve([-62, 32], [-56, 47], [-44, 49], [-32, 32]))
    p.fill(quad([62, 32], [52, 48], [36, 48], [32, 32]), "wood").ink(p.curve([62, 32], [56, 47], [44, 49], [32, 32]))
    p.fill(quad(at(0, 0), at(1, 0), at(1, 1), [86, 32], [-86, 32], at(0, 1)), "wood")
    p.ink(p.poly(at(0, 0), at(1, 0), at(1, 1), at(0, 1), at(0, 0)))
    p.ink(p.poly(at(0, 1), [-86, 32], [86, 32], at(1, 1)))
    const t = [0.09, 0.295, 0.5, 0.705, 0.91]
    p.ink(t.map((u) => p.line(...at(u, 0.09), ...at(u, 0.91))).join(""), "thin")
    p.ink(t.map((v) => p.line(...at(0.09, v), ...at(0.91, v))).join(""), "thin")
    flat(p, ...at(0.5, 0.5), BLACK, 12)
    flat(p, ...at(0.705, 0.295), WHITE, 11)
  },
  // 2 吃子：四块黑石围住一颗白石，白石被拿走
  (p) => {
    p.fill(p.blob(0, 20, 88, 32), "green soft")
    flat(p, 0, -6, BLACK, 22)
    p.ink([0, 1, 2, 3, 4, 5, 6].map((i) => {
      const a = (i / 7) * TAU
      return p.line(16 * Math.cos(a), 20 + 9 * Math.sin(a), 16 * Math.cos(a + 0.5), 20 + 9 * Math.sin(a + 0.5))
    }).join(""), "ochre")
    flat(p, -46, 20, BLACK, 23)
    flat(p, 46, 20, BLACK, 23)
    flat(p, 0, 45, BLACK, 24)
    p.ink(p.arrow([10, 12], [24, -18], [12, -40]), "ochre")
    flat(p, 0, -56, WHITE, 22)
  },
  // 3 特殊规则：放下横杆的关口，和两颗互相追的子
  (p) => {
    p.fill("M-90 -34Q-38 -48 14 -34L6 -20L-82 -20Z", "ochre soft")
    p.ink(p.curve([-94, -40], [-80, -34], [-38, -44], [4, -34], [18, -40]))
    p.ink(p.line(-82, -20, 6, -20))
    p.ink(p.line(-70, -34, -70, 42) + p.line(-61, -20, -61, 42))
    p.ink(p.line(-14, -20, -14, 42) + p.line(-5, -34, -5, 42))
    p.fill("M-60 2L-15 2L-15 12L-60 12Z", "paper")
    p.ink(p.poly([-60, 2], [-15, 2], [-15, 12], [-60, 12], [-60, 2]), "ochre")
    p.ink([-52, -41, -30].map((x) => p.line(x, 12, x + 9, 2)).join(""), "ochre")
    p.ink(p.line(-92, 43, -48, 43) + p.line(-26, 43, 14, 43))
    p.ink(p.arrow([42, 8], [48, -10], [66, -16], [80, -5]), "green")
    p.ink(p.arrow([84, 22], [76, 38], [58, 42], [45, 31]), "green")
    put(p, 42, 21, BLACK, 10)
    put(p, 84, 8, WHITE, 10)
  },
  // 4 连接与切断：一座拱桥，栏杆断了一处
  (p) => {
    const deck = (x) => -22 + 50 * (x / 100) ** 2
    const top = [-100, -66, -33, 0, 33, 66, 100].map((x) => [x, deck(x)])
    const arch = [-56, -40, -20, 0, 20, 40, 56].map((x) => [x, 4 + 38 * (x / 56) ** 2])
    const body = `M${top.map((q) => q.join(" ")).join("L")}L100 44L56 44L${arch.toReversed().map((q) => q.join(" ")).join("L")}L-56 44L-100 44Z`
    p.fill(body, "paper").fill(body, "ochre soft")
    p.ink(p.curve(...top))
    p.ink(p.curve(...arch))
    p.ink(p.poly([-100, 28], [-100, 44], [-56, 44]) + p.poly([100, 28], [100, 44], [56, 44]))
    const posts = [-88, -66, -44, -22, 0, 22, 66, 88]
    p.ink(posts.map((x) => p.line(x, deck(x), x, deck(x) - 17)).join(""))
    p.ink(p.curve(...[-88, -66, -44, -22, 0, 22].map((x) => [x, deck(x) - 17])))
    p.ink(p.line(66, deck(66) - 17, 88, deck(88) - 17))
    p.ink(p.poly([22, deck(22) - 17], [32, deck(32) - 20], [36, deck(36) - 11]) + p.line(66, deck(66) - 17, 57, deck(57) - 12), "ochre")
    p.ink(p.line(-82, 34, -66, 34) + p.line(64, 35, 82, 35) + p.line(-30, 12, -22, 5) + p.line(24, 6, 31, 13), "thin")
  },
  // 5 死活：一块棋围出两口池塘，像两只眼
  (p) => {
    for (const x of [-36, 36]) p.fill(p.blob(x, 4, 25, 15), "paper").fill(p.blob(x, 4, 25, 15), "green")
    p.ink(p.curve([-48, 2], [-40, -1], [-33, 3], [-25, 1]) + p.curve([-42, 10], [-36, 8], [-30, 11]), "green")
    p.ink(p.curve([25, 2], [32, -1], [39, 3], [47, 1]) + p.curve([30, 10], [37, 8], [43, 11]), "green")
    const ring = [[0, 4]]
    for (const s of [-1, 1])
      for (const [x, y] of [[13, -13], [36, -20], [59, -14], [73, 4], [59, 23], [36, 29], [13, 22]]) ring.push([s * x, y])
    ring.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => flat(p, x, y, BLACK, 13))
    p.ink(p.line(-92, 30, -96, 20) + p.line(-90, 30, -88, 18) + p.line(-87, 31, -81, 22), "green")
    p.ink(p.line(88, -18, 85, -28) + p.line(91, -18, 93, -30) + p.line(94, -17, 100, -26), "green")
  },
  // 6 吃子技巧：沿山坡拐着弯往上的台阶，黑子一路追着白子
  (p) => {
    p.fill("M-98 46Q-50 34 -22 4Q12 -44 52 -56Q80 -40 100 46Z", "green soft")
    p.ink(p.curve([-98, 46], [-52, 32], [-20, 2], [16, -38], [52, -56], [78, -30], [100, 46]))
    const steps = [[-66, 46]]
    for (let i = 0; i < 6; i++) steps.push([-66 + i * 20, 32 - i * 14], [-46 + i * 20, 32 - i * 14])
    p.ink(p.poly(...steps))
    ;[0, 1, 2, 3, 4, 5].forEach((i) => put(p, -56 + i * 20, 24 - i * 14, i % 2 ? WHITE : BLACK, 7))
    p.ink(p.line(66, -50, 66, -82))
    p.fill("M66 -82L88 -75L66 -67Z", "ochre").ink(p.poly([66, -82], [88, -75], [66, -67]), "ochre")
    p.ink(p.line(40, 44, 44, 33) + p.line(45, 44, 51, 35) + p.line(72, 18, 75, 8) + p.line(77, 18, 83, 10), "green")
  },
  // 7 下完一盘棋：用篱笆围起来的一块地
  (p) => {
    const at = (u, v) => [-58 - 30 * v + u * (116 + 60 * v), -30 + 66 * v]
    p.fill(`M${[at(0, 0), at(1, 0), at(1, 1), at(0, 1)].map((q) => q.join(" ")).join("L")}Z`, "ochre soft")
    const post = (u, v) => { const [x, y] = at(u, v), h = 15 + 6 * v; return p.line(x, y, x, y - h) }
    const rail = (a, b, k) => {
      const [x1, y1] = at(...a), [x2, y2] = at(...b)
      return p.line(x1, y1 - k * (15 + 6 * a[1]), x2, y2 - k * (15 + 6 * b[1]))
    }
    p.ink([0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => post(u, 0)).join("") + rail([0, 0], [1, 0], 0.75) + rail([0, 0], [1, 0], 0.35))
    for (const v of [0.24, 0.48, 0.72])
      p.ink([0.14, 0.3, 0.46, 0.62, 0.78, 0.92].map((u) => {
        const [x, y] = at(u, v)
        return p.line(x, y, x - 4, y - 8) + p.line(x + 1, y, x + 1, y - 10) + p.line(x + 2, y, x + 6, y - 8)
      }).join(""), "green")
    p.ink([0.33, 0.66].map((v) => post(0, v) + post(1, v)).join("") + rail([0, 0], [0, 1], 0.75) + rail([1, 0], [1, 1], 0.75) + rail([0, 0], [0, 1], 0.35) + rail([1, 0], [1, 1], 0.35))
    p.ink([0, 0.17, 0.34, 0.5, 0.66, 0.83, 1].map((u) => post(u, 1)).join("") + rail([0, 1], [1, 1], 0.75) + rail([0, 1], [1, 1], 0.35))
  },
  // 8 实战思考：亭子里摆着一盘棋，三步想法飘上来
  (p) => {
    p.fill("M-76 -16Q-30 -26 0 -60Q30 -26 76 -16Q38 -10 0 -11Q-38 -10 -76 -16Z", "green")
    p.ink(p.curve([-80, -22], [-70, -16], [-32, -29], [0, -60]) + p.curve([80, -22], [70, -16], [32, -29], [0, -60]))
    p.ink(p.curve([-70, -16], [-36, -10], [0, -11], [36, -10], [70, -16]))
    p.ink(p.line(-52, -12, -52, 38) + p.line(52, -12, 52, 38))
    p.ink(p.line(-26, -10, -26, 16) + p.line(26, -10, 26, 16), "thin")
    p.ink(p.poly([-72, 39], [72, 39], [78, 48], [-78, 48], [-72, 39]))
    p.fill("M-17 14L17 14L23 23L-23 23Z", "wood").ink(p.poly([-17, 14], [17, 14], [23, 23], [-23, 23], [-17, 14]))
    p.ink(p.line(-14, 24, -14, 38) + p.line(14, 24, 14, 38))
    p.ink(p.oval(-37, 32, 8, 4.5) + p.oval(37, 32, 8, 4.5))
    put(p, 84, -34, BLACK, 6)
    put(p, 97, -52, WHITE, 8)
    put(p, 116, -72, BLACK, 10)
  },
]

const tuft = (p, x, y) => p.ink(p.line(x, y, x - 4, y - 9) + p.line(x + 2, y, x + 3, y - 12) + p.line(x + 5, y, x + 11, y - 8), "green")
const tree = (p, x, y, s = 1) => {
  p.fill(p.blob(x, y - 34 * s, 17 * s, 19 * s, 0.05), "green")
  p.ink(p.curve([x - 5 * s, y - 17 * s], [x - 18 * s, y - 27 * s], [x - 13 * s, y - 49 * s], [x + 2 * s, y - 55 * s], [x + 17 * s, y - 42 * s], [x + 15 * s, y - 22 * s], [x + 4 * s, y - 17 * s]))
  p.ink(p.line(x, y, x, y - 28 * s) + p.line(x, y - 20 * s, x + 7 * s, y - 30 * s))
}

const WIDE = {
  w: 1160, h: 646,
  spots: [
    { art: [128, 128], stone: [128, 210] }, { art: [400, 126], stone: [400, 220] },
    { art: [650, 120], stone: [650, 204] }, { art: [890, 160], stone: [1040, 204] },
    { art: [992, 448], stone: [992, 524] }, { art: [735, 482], stone: [735, 562] },
    { art: [440, 456], stone: [440, 534] }, { art: [140, 474], stone: [140, 560] },
  ],
  legs: [
    [[128, 210], [262, 246], [400, 220]],
    [[400, 220], [530, 236], [650, 204]],
    [[650, 204], [745, 182], [800, 183], [845, 148], [890, 134], [935, 148], [985, 184], [1040, 204]],
    [[1040, 204], [1112, 236], [1132, 330], [1118, 450], [992, 524]],
    [[992, 524], [868, 574], [735, 562]],
    [[735, 562], [595, 582], [440, 534]],
    [[440, 534], [296, 578], [140, 560]],
  ],
  river: { path: [[884, -30], [896, 60], [888, 170], [868, 268], [742, 338], [500, 346], [250, 332], [-30, 366]], half: [30, 38, 46, 44, 38, 34, 38, 46] },
  waves: [[884, 40], [900, 100], [870, 242], [800, 316], [640, 346], [560, 338], [400, 348], [300, 334], [170, 342], [60, 354]],
  scene: (p) => {
    tree(p, 262, 176, 1), tree(p, 290, 188, 0.75), tree(p, 536, 108, 0.85), tree(p, 1118, 132, 1), tree(p, 1090, 148, 0.7)
    tree(p, 590, 494, 1), tree(p, 612, 506, 0.7), tree(p, 292, 466, 0.85), tree(p, 868, 440, 0.8)
    for (const [x, y] of [[222, 270], [520, 296], [1010, 60], [760, 90], [318, 520], [566, 432], [880, 520], [36, 424], [30, 260]]) tuft(p, x, y)
  },
  fade: [240, [270, 700, 130]],
  label: ([x, y]) => ({ x, y: y + 47, under: y + 70, anchor: "middle" }),
}
const row = (i) => 74 + i * 128
const TALL = {
  w: 360, h: 1040,
  spots: Array.from({ length: 8 }, (_, i) => ({ art: [268, row(i)], stone: [36 + (i % 2 ? 9 : 0), row(i)], scale: 0.8 })),
  legs: Array.from({ length: 7 }, (_, i) => {
    const a = [36 + (i % 2 ? 9 : 0), row(i)], b = [36 + (i % 2 ? 0 : 9), row(i + 1)]
    return [a, [a[0] + (i % 2 ? -14 : 14), (a[1] + b[1]) / 2], b]
  }),
  river: { path: [[390, row(3) - 88], [300, row(3) - 60], [268, row(3) - 8], [250, row(3) + 44], [176, row(3) + 68], [80, row(3) + 60], [-30, row(3) + 72]], half: [14, 20, 36, 30, 15, 13, 17] },
  waves: [[264, row(3) + 34], [180, row(3) + 66], [104, row(3) + 62]],
  plank: [44, row(3) + 62],
  scene: (p) => {
    for (const [x, y] of [[170, row(0) + 52], [340, row(1) + 62], [158, row(2) - 40], [170, row(4) + 50], [168, row(6) + 48]]) tuft(p, x, y)
  },
  fade: [90, [row(3) + 30, 120, 0]],
  label: ([, y]) => ({ x: 72, y: y + 2, under: y + 25, anchor: "start" }),
}

function river(p, { path, half }) {
  const mid = along(path, 30), n = mid.length - 1
  const side = (s) => mid.map(([x, y], i) => {
    const [a, b] = [mid[Math.max(0, i - 1)], mid[Math.min(n, i + 1)]], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const f = (i / n) * (half.length - 1), j = Math.min(half.length - 2, Math.floor(f))
    const w = half[j] + (half[j + 1] - half[j]) * (f - j) + p.wob(2)
    return [x - s * ((b[1] - a[1]) / len) * w, y + s * ((b[0] - a[0]) / len) * w]
  })
  const [l, r] = [side(1), side(-1)]
  p.fill(`${p.curve(...l)}L${p.curve(...r.toReversed()).slice(1)}Z`, "green soft")
  p.ink(p.curve(...l), "bank").ink(p.curve(...r), "bank")
}

// 虚线小路：沿着曲线一小段一小段画，两头给棋子让出位置
function footpath(p, pts) {
  const line = along(pts, 2)
  let run = 0, total = 0, d = ""
  for (let i = 1; i < line.length; i++) total += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])
  let start = null
  for (let i = 1; i < line.length; i++) {
    run += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])
    if (run < 27 || run > total - 27) continue
    const on = (run - 27) % 17 < 9
    if (on && !start) start = line[i]
    if (!on && start) (d += p.line(...start, ...line[i])), (start = null)
  }
  return d
}

// states：每关 { state: done | now | open | shut, title, note }
export function drawMap(kind, states) {
  const m = kind === "tall" ? TALL : WIDE, late = (ms, html) => `<g style="--from:${ms}ms">${html}</g>`
  const water = createPen(5), back = createPen(6)
  river(water, m.river)
  water.ink(m.waves.map(([x, y]) => water.curve([x - 15, y], [x - 8, y - 4], [x, y], [x + 8, y - 4], [x + 15, y])).join(""), "green")
  m.scene(back)
  if (m.plank) {
    const [x, y] = m.plank
    back.fill(`M${x - 13} ${y - 22}L${x + 13} ${y - 22}L${x + 13} ${y + 22}L${x - 13} ${y + 22}Z`, "paper")
    back.ink(back.line(x - 13, y - 24, x - 13, y + 24) + back.line(x + 13, y - 24, x + 13, y + 24))
    back.ink([-16, -8, 0, 8, 16].map((d) => back.line(x - 13, y + d, x + 13, y + d)).join(""), "thin")
  }
  const spots = m.spots.map((s, i) => {
    const p = createPen(i * 31 + 7)
    LANDMARKS[i](p)
    return p.html
  })
  const place = (s) => `translate(${s.art.join(" ")})${s.scale ? ` scale(${s.scale})` : ""}`
  const path = createPen(77)
  const legs = m.legs.map((l, i) => late(kind === "tall" ? 0 : 300 + i * 220, `<path class="way fill" d="${footpath(path, l)}"/>`)).join("")
  const nodes = states.map((s, i) => {
    const { stone: [x, y], art: [ax, ay] } = m.spots[i], t = m.label([x, y]), p = createPen(i + 90)
    const face = s.state === "shut" ? `<path class="hollow" d="${p.blob(0, 0, 17)}"/>` : `<g class="stone ${s.state === "done" ? "b" : "w"}">${stoneShape(s.state === "done" ? BLACK : WHITE, i + 50, 17)}</g>`
    const box = kind === "tall" ? [6, ay - 60, 348, 122] : [Math.min(ax - 104, x - 80), ay - 88, Math.max(208, x - ax + 184), y + 74 - (ay - 88)]
    return `<g class="spot ${s.state}" data-level="${i + 1}" role="button" tabindex="0" aria-label="第 ${i + 1} 关，${s.title}，${s.note}" style="--from:${kind === "tall" ? 0 : i * 220}ms">
      <rect class="hit" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" rx="14"/>
      <g class="land" transform="${place(m.spots[i])}">${spots[i]}</g>
      <g transform="translate(${x} ${y})">${s.state === "now" ? `<path class="ink green ring" pathLength="1" style="--k:12" d="${p.oval(0, 0, 24)}"/>` : ""}${face}<text class="num" y="6">${i + 1}</text></g>
      <text class="name" x="${t.x}" y="${t.y}" text-anchor="${t.anchor}">${s.title}</text>
      <text class="note" x="${t.x}" y="${t.under}" text-anchor="${t.anchor}">${s.note}</text>
    </g>`
  }).join("")
  // 河的两头慢慢变淡，像笔里的水用完了
  const [fx, fy] = m.fade
  const fade = `<defs>
    <linearGradient id="dry-x"><stop offset="0.25" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <linearGradient id="dry-y" x2="0" y2="1"><stop offset="0.35" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <mask id="dry" maskUnits="userSpaceOnUse" x="-60" y="-60" width="${m.w + 120}" height="${m.h + 120}">
      <rect x="-60" y="-60" width="${m.w + 120}" height="${m.h + 120}" fill="#fff"/>
      <rect x="-60" y="${fy[0]}" width="${fx}" height="${m.h}" fill="url(#dry-x)"/>
      <rect x="${fy[1]}" y="-60" width="${m.w}" height="${fy[2]}" fill="url(#dry-y)"/></mask></defs>`
  return `<svg class="map ${kind}" viewBox="0 0 ${m.w} ${m.h}" role="group" aria-label="学习地图">${fade}${late(0, `<g mask="url(#dry)">${water.html}</g>${back.html}`)}${legs}${nodes}</svg>`
}

export const landmark = (n) => {
  const p = createPen((n - 1) * 31 + 7)
  LANDMARKS[n - 1](p)
  return `<svg class="art" viewBox="-124 -92 248 158" aria-hidden="true">${p.html}</svg>`
}
