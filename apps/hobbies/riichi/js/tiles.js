// 34 种牌、三张赤宝牌和牌背。图案都在这里用画笔画出来，全站只画一次，别处用 <use> 引用。
// 牌名写法：1m 到 9m 万，p 筒，s 条，1z 到 7z 东南西北白发中，0m 0p 0s 是赤宝牌。
import { GLYPHS } from "./glyphs.js"
import { createPen } from "./pen.js"

const NUM = "零一二三四五六七八九", SUIT = { m: "万", p: "筒", s: "条" }, HONOR = "东南西北白发中"
export const nameOf = (t) =>
  t[1] === "z" ? HONOR[t[0] - 1] : t[0] === "0" ? `赤五${SUIT[t[1]]}` : NUM[t[0]] + SUIT[t[1]]

export const ALL = ["m", "p", "s"].flatMap((s) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => n + s)).concat([1, 2, 3, 4, 5, 6, 7].map((n) => `${n}z`))
export const REDS = ["0m", "0p", "0s"]

// ---------- 牌面，画在 60 × 80 的格子里 ----------
// c：ink 墨色、green 墨绿、ochre 赭橙。牌面在深色模式里也是浅的，所以这几个颜色不跟着主题变
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="var(--t-${c})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const fill = (d, c, a = 1) => `<path d="${d}" fill="var(--t-${c})"${a < 1 ? ` opacity="${a}"` : ""}/>`

// 把一个字放进以 (cx, cy) 为中心的框里，bold 是描粗的宽度
function glyph(c, cx, cy, w, h, color, bold) {
  const [d, x, y, gw, gh] = GLYPHS[c], k = Math.min(w / gw, h / gh), r = (n) => Math.round(n * 1000) / 1000
  return `<path d="${d}" fill="var(--t-${color})" stroke="var(--t-${color})" stroke-width="${r(bold / k)}" stroke-linejoin="round" transform="translate(${r(cx - (x + gw / 2) * k)} ${r(cy - (y + gh / 2) * k)}) scale(${r(k)})"/>`
}

const man = (n, red) =>
  glyph(NUM[n], 30, 21, 35, n < 3 ? 15 : n === 3 ? 22 : 26, red ? "ochre" : "ink", 1.7) + glyph("萬", 30, 56.5, 36, 33, "ochre", 0.7)

// 筒子：一圈墨线，中间一点。赤五筒涂成实心
function pip(p, x, y, r, c, solid) {
  if (solid) return fill(p.blob(x, y, r + 0.9, r + 0.9, 0.03), c)
  const w = Math.max(2.5, r * 0.27)
  return fill(p.blob(x, y, r), c, 0.16) + line(p.oval(x, y, r - w / 2 + 0.6), c, w) + fill(p.blob(x, y, r * 0.3), c)
}
const PINS = {
  2: [[30, 21, 12, "green"], [30, 59, 12, "ink"]],
  3: [[15.5, 16.5, 9.8, "green"], [30, 40, 9.8, "ink"], [44.5, 63.5, 9.8, "green"]],
  4: [[17, 21, 10.6, "green"], [43, 21, 10.6, "ink"], [17, 59, 10.6, "ink"], [43, 59, 10.6, "green"]],
  5: [[15.5, 16.5, 9.2, "green"], [44.5, 16.5, 9.2, "ink"], [30, 40, 9.2, "green"], [15.5, 63.5, 9.2, "ink"], [44.5, 63.5, 9.2, "green"]],
  6: [[17.5, 14.5, 9, "green"], [42.500, 14.5, 9, "green"], [17.5, 43, 9, "ink"], [42.5, 43, 9, "ink"], [17.5, 65.5, 9, "ink"], [42.5, 65.5, 9, "ink"]],
  7: [[12, 11.5, 7.4, "green"], [30, 19, 7.4, "green"], [48, 26.5, 7.4, "green"], [18, 47, 8.6, "ink"], [42, 47, 8.6, "ink"], [18, 67.5, 8.6, "ink"], [42, 67.5, 8.6, "ink"]],
  8: [0, 1, 2, 3].flatMap((i) => [[18, 12 + i * 18.7, 8, "ink"], [42, 12 + i * 18.7, 8, "ink"]]),
  9: [0, 1, 2].flatMap((i) => [11.5, 30, 48.5].map((x) => [x, 14 + i * 26, 7.8, i === 1 ? "ink" : "green"])),
}
function pin(n, red) {
  const p = createPen(n * 13 + 5)
  if (n > 1) return PINS[n].map(([x, y, r, c]) => pip(p, x, y, r, red ? "ochre" : c, red)).join("")
  // 一筒是一朵大花
  const petals = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * 2 * Math.PI + 0.2, at = (r, t) => [30 + r * Math.cos(a + t), 40 + r * Math.sin(a + t)]
    return p.curve(at(6.5, 0), at(12.5, -0.27), at(16.2, 0), at(12.5, 0.27), at(6.5, 0))
  }).join("")
  return fill(p.blob(30, 40, 24), "green", 0.14) + line(p.oval(30, 40, 23.4), "green", 3.4) + line(petals, "green", 1.9) +
    line(p.oval(30, 40, 18.4), "ink", 1.6) + fill(p.blob(30, 40, 4), "ink")
}

// 条子：一节竹子，两头略粗，中间一道竹节。a 是倾斜的角度
function stick(p, x, y, len, a = 0, c = "green", w = 8) {
  const [s, o] = [Math.sin(a), Math.cos(a)], at = (u, v) => [x + u * o - v * s, y + u * s + v * o]
  const h = len / 2, b = w / 2, m = b * 0.78, k = b + 0.7
  const half = [[m, -2.6], [m, -h * 0.55], [b, -h + 2.6], [b * 0.7, -h], [0, -h - 0.5], [-b * 0.7, -h], [-b, -h + 2.6], [-m, -h * 0.55], [-m, -2.6]]
  const ring = [[-k, -1.5], [-k, 1.5]], rest = half.map(([u, v]) => [-u, -v])
  const pts = [...half, ...ring, ...rest, [k, 1.5], [k, -1.5]].map(([u, v]) => at(u + p.wob(0.22), v + p.wob(0.22)))
  return fill(p.closed(...pts), c) + line(p.line(...at(-b * 0.5, -h * 0.72), ...at(-b * 0.34, -h * 0.3)) + p.line(...at(-b * 0.5, h * 0.72), ...at(-b * 0.34, h * 0.3)), "face", 0.9)
}
const STICKS = {
  2: [[30, 21, 28], [30, 59, 28]],
  3: [[30, 21, 28], [17, 59, 28], [43, 59, 28]],
  4: [[17, 21, 28], [43, 21, 28], [17, 59, 28], [43, 59, 28]],
  5: [[13.5, 19, 25], [46.5, 19, 25], [30, 40, 27], [13.5, 61, 25], [46.5, 61, 25]],
  6: [[13.5, 21, 28], [30, 21, 28], [46.5, 21, 28], [13.5, 59, 28], [30, 59, 28], [46.5, 59, 28]],
  7: [[30, 15, 19], [13.5, 41, 19], [30, 41, 19], [46.5, 41, 19], [13.5, 66, 19], [30, 66, 19], [46.5, 66, 19]],
  8: [[9, 21, 28], [51, 21, 28], [22.6, 21, 27, -0.42], [37.4, 21, 27, 0.42], [9, 59, 28], [51, 59, 28], [22.6, 59, 27, 0.42], [37.4, 59, 27, -0.42]],
  9: [14, 40, 66].flatMap((y) => [13.5, 30, 46.5].map((x) => [x, y, 19])),
}
function sou(n, red) {
  const p = createPen(n * 17 + 3)
  if (n > 1) return STICKS[n].map(([x, y, l, a]) => stick(p, x, y, l, a, red ? "ochre" : "green", red ? 9 : n > 6 ? 7.4 : 8.4)).join("")
  // 一条是一只站在竹枝上的小鸟
  const body = p.closed([14, 25], [17, 15], [26, 12.5], [33, 19], [36, 28], [46, 36], [43, 50], [31, 57], [18, 52], [14.5, 38])
  return stick(p, 30, 70.5, 48, Math.PI / 2) + line(p.line(24, 55, 24, 67) + p.line(33, 56, 33, 67), "green", 2.2) +
    fill(p.closed([41, 34], [49, 20], [56, 15], [54, 26], [46, 44]), "green") + fill(body, "face") + fill(body, "green", 0.16) + line(body, "green", 2.6) +
    fill(p.closed([26, 33], [35, 31], [45, 39], [40, 49], [29, 47]), "green") + line(p.curve([30, 38], [35, 40], [38, 44]), "face", 1.4) +
    fill("M15 20.5L6 24.500L14.6 28Z", "green") + fill(p.blob(23, 22.500, 2.3), "ink")
}

function honor(n) {
  if (n === 5) {
    const p = createPen(41), box = (a, b, c, d) => p.poly([a, b], [c, b], [c, d], [a, d], [a, b])
    return line(box(12, 13, 48, 67), "ink", 2.6) + line(box(17.5, 19, 42.5, 61), "ink", 1.3)
  }
  const [c, color, w, h, bold] = { 1: ["東", "ink", 46, 52, 1.5], 2: ["南", "ink", 44, 50, 1.5], 3: ["西", "ink", 46, 46, 1.6], 4: ["北", "ink", 47, 50, 1.8], 6: ["發", "green", 48, 54, 1], 7: ["中", "ochre", 42, 56, 3] }[n]
  return glyph(c, 30, 40, w, h, color, bold)
}

function face(t) {
  const red = t[0] === "0", n = red ? 5 : Number(t[0])
  const art = { m: man, p: pin, s: sou, z: honor }[t[1]](n, red)
  return red ? `${art}<circle cx="51.500" cy="40" r="3.7" fill="var(--t-ochre)"/>` : art
}

// ---------- 牌身，画在 64 × 94 的格子里。同一种牌身有三个手抖的版本 ----------
const rounded = (p, x0, y0, x1, y1, r) => {
  const j = () => p.wob(0.7)
  return `M${x0 + r} ${y0 + j()}Q${(x0 + x1) / 2} ${y0 + j()} ${x1 - r} ${y0 + j()}Q${x1} ${y0} ${x1 + j() * 0.6} ${y0 + r}Q${x1 + j()} ${(y0 + y1) / 2} ${x1 + j() * 0.6} ${y1 - r}Q${x1} ${y1} ${x1 - r} ${y1 + j()}Q${(x0 + x1) / 2} ${y1 + j()} ${x0 + r} ${y1 + j()}Q${x0} ${y1} ${x0 + j() * 0.6} ${y1 - r}Q${x0 + j()} ${(y0 + y1) / 2} ${x0 + j() * 0.6} ${y0 + r}Q${x0} ${y0} ${x0 + r} ${y0 + j()}Z`
}
const edge = (d) => `<path class="t-line" d="${d}"/>`
function bodies(v) {
  const p = createPen(v * 91 + 17), y = () => p.wob(0.5)
  const shell = rounded(p, 2, 2, 62, 92, 7.5), fold = (k, dip) => `M2 ${k - dip}Q2.6 ${k + y()} 9 ${k + y()}Q32 ${k + y() * 1.6} 55 ${k + y()}Q61.4 ${k + y()} 62 ${k - dip}`
  // up 立在手里：上面露出牌背的一条边；flat 平放：下面露出一条边；back 是盖着的牌
  return {
    up: `<path d="${shell}" fill="var(--t-face)"/><path d="M2 9.500Q2 2 9.500 2L54.500 2Q62 2 62 9.500L62 7.800L2 7.800Z" fill="var(--t-green)"/>${edge(fold(13.5, -5))}${edge(shell)}`,
    flat: `<path d="${shell}" fill="var(--t-face)"/><path d="M2 86.400L62 86.400Q61.500 92 54.500 92L9.500 92Q2.500 92 2 86.400Z" fill="var(--t-green)"/>${edge(fold(81.5, 5))}${edge(shell)}`,
    back: `<path d="${shell}" fill="var(--t-face)"/><path d="M2 9.500Q2 2 9.500 2L54.500 2Q62 2 62 9.500L62 74Q61.400 81.500 54.500 81.500L9.500 81.500Q2.600 81.500 2 74Z" fill="var(--t-green)"/>` +
      `<path d="${rounded(p, 10.5, 10.5, 53.5, 73, 5)}" fill="none" stroke="var(--t-face)" stroke-width="1.7" opacity="0.5"/>${edge(fold(81.5, 5))}${edge(shell)}`,
  }
}
// 横放的牌，画在 84 × 75 的格子里：厚度仍然朝着看的人
function lying(v) {
  const p = createPen(v * 77 + 29), y = () => p.wob(0.5), shell = rounded(p, 2, 2, 82, 73, 7.5)
  const fold = edge(`M2 57.500Q2.6 ${62.5 + y()} 9 ${62.5 + y()}Q42 ${62.5 + y() * 1.6} 75 ${62.5 + y()}Q81.4 ${62.5 + y()} 82 57.500`)
  return {
    wide: `<path d="${shell}" fill="var(--t-face)"/><path d="M2 67.400L82 67.400Q81.500 73 74.500 73L9.500 73Q2.500 73 2 67.400Z" fill="var(--t-green)"/>${fold}${edge(shell)}`,
    wideback: `<path d="${shell}" fill="var(--t-face)"/><path d="M2 9.500Q2 2 9.500 2L74.500 2Q82 2 82 9.500L82 55Q81.400 62.500 74.500 62.500L9.500 62.500Q2.600 62.500 2 55Z" fill="var(--t-green)"/>` +
      `<path d="${rounded(p, 10.5, 10.5, 73.5, 54, 5)}" fill="none" stroke="var(--t-face)" stroke-width="1.7" opacity="0.5"/>${fold}${edge(shell)}`,
  }
}

export const VARIANTS = 3
export function sprite() {
  const faces = [...ALL, ...REDS].map((t) => `<symbol id="t-${t}" viewBox="0 0 60 80">${face(t)}</symbol>`)
  const shells = Array.from({ length: VARIANTS }, (_, v) => Object.entries(bodies(v)).map(([k, html]) => `<symbol id="t-${k}-${v}" viewBox="0 0 64 94">${html}</symbol>`).join(""))
  const wides = Array.from({ length: VARIANTS }, (_, v) => Object.entries(lying(v)).map(([k, html]) => `<symbol id="t-${k}-${v}" viewBox="0 0 84 75">${html}</symbol>`).join(""))
  return `<svg class="tile-sprite" width="0" height="0" aria-hidden="true" focusable="false">${shells.join("")}${wides.join("")}${faces.join("")}</svg>`
}
export function installTiles() {
  if (!document.querySelector(".tile-sprite")) document.body.insertAdjacentHTML("afterbegin", sprite())
}

// 一张牌的图。pose：up 立着、flat 平放、back 盖着；turn 是牌面转了多少度，90 和 270 就是横放
export function tileArt(t, pose = "flat", v = 0, turn = 0) {
  const wide = turn % 180 !== 0, back = t === "back" || pose === "back", n = v % VARIANTS
  const shape = wide ? (back ? "wideback" : "wide") : back ? "back" : pose
  const at = (x, y) => `<use href="#t-${t}" x="${x}" y="${y}" width="55" height="73.300"/>`
  const art = back ? "" : wide ? `<g transform="translate(42 32.200) rotate(${turn})">${at(-27.5, -36.6)}</g>`
    : turn ? `<g transform="rotate(180 32 41.600)">${at(4.5, 5)}</g>` : at(4.5, shape === "up" ? 15 : 4.5)
  return `<svg class="tile-art" viewBox="0 0 ${wide ? "84 75" : "64 94"}" aria-hidden="true" focusable="false"><use href="#t-${shape}-${n}"/>${art}</svg>`
}
