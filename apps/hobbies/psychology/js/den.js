// 犯罪侦探所：六个房间，一间四样东西，一样一题。没做的房间关着灯
import { draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"

const T = (p, x, y, s, c) => p.text(x, y, s, "g2 " + (c || ""))
const star = (p, x, y) => p.ink(curve([x, y - 8], [x + 2, y - 2], [x + 8, y]) + curve([x + 8, y], [x + 2, y + 2], [x, y + 8]) + curve([x, y + 8], [x - 2, y + 2], [x - 8, y]) + curve([x - 8, y], [x - 2, y - 2], [x, y - 8]), "b")
const face = (p, x, y, r, c, k = 0, bold = true) => { const b = bold ? c + " bold" : c; p.ink(oval(x, y, r, r * 1.16), b); p.ink(oval(x - r * 0.36, y - r * 0.12, r * 0.07) + oval(x + r * 0.36, y - r * 0.12, r * 0.07) + line(x - r * 0.26, y + r * 0.55, x + r * 0.26, y + r * 0.55), c); if (k === 1) p.ink(curve([x - r, y - r * 0.4], [x, y - r * 1.5], [x + r, y - r * 0.4]), c); if (k === 2) p.ink(poly([x - r * 0.7, y - r * 0.85], [x - r * 0.3, y - r * 1.5], [x, y - r * 1.1], [x + r * 0.3, y - r * 1.5], [x + r * 0.7, y - r * 0.85]), c); if (k === 3) p.ink(oval(x - r * 0.36, y - r * 0.12, r * 0.25) + oval(x + r * 0.36, y - r * 0.12, r * 0.25), c) }
const ear = (p, x, y, r, c, sharp) => { face(p, x, y, r, c); sharp ? p.ink(poly([x - r, y - 6], [x - r - 9, y - r - 6], [x - r * 0.6, y - r * 0.95]) + poly([x + r, y - 6], [x + r + 9, y - r - 6], [x + r * 0.6, y - r * 0.95]), c + " bold") : p.ink(oval(x - r - 5, y - 2, 6) + oval(x + r + 5, y - 2, 6), c + " bold") }
const say = (p, x, y, w, h, c) => { p.ink(rect(x, y, w, h), c + " bold"); p.ink(poly([x + 12, y + h], [x + 6, y + h + 12], [x + 24, y + h]), c + " bold") }
const print = (p, x, y, c) => { [26, 19, 12, 5].forEach((r) => p.ink(curve([x - r * 0.8, y + r], [x, y - r * 1.9], [x + r * 0.8, y + r]), c + (r > 20 ? " bold" : ""))) }
// 每样东西的坐标 140 × 74
const GOODS = [
 [(p) => { face(p, 40, 40, 26, "a"); T(p, 104, 32, "九成", "b"); p.ink(line(78, 46, 132, 46)); p.ink(oval(124, 46, 6), "b bold") },
  (p) => { for (let i = 0; i < 6; i++) face(p, 18 + (i % 3) * 48, 18 + Math.floor(i / 3) * 40, 14, i === 4 ? "b" : "", i % 4, i === 4) },
  (p) => { [[10, "a"], [82, "b"]].forEach(([x, c]) => { p.wash(block(x, 34, 48, 16), c); p.ink(poly([x, 50], [x, 34], [x + 10, 34], [x + 16, 20], [x + 34, 20], [x + 40, 34], [x + 48, 34], [x + 48, 50], [x, 50]), c + " bold"); p.ink(oval(x + 12, 52, 6) + oval(x + 37, 52, 6), c) }); star(p, 70, 30); T(p, 70, 12, "？") },
  (p) => { ear(p, 36, 40, 22, "a"); ear(p, 104, 40, 22, "b", true) }],
 [(p) => { face(p, 32, 42, 24, "a"); say(p, 66, 12, 66, 32, "b"); T(p, 99, 35, "真的", "b") },
  (p) => { p.ink(rect(8, 8, 126, 60), "bold"); p.ink(poly([14, 44], [34, 40], [44, 46], [54, 18], [66, 60], [78, 36], [96, 42], [128, 40]), "b bold") },
  (p) => { p.ink(rect(14, 6, 60, 64), "bold"); p.ink(line(22, 20, 64, 20) + line(22, 32, 64, 32), "soft"); p.ink(curve([22, 56], [36, 42], [50, 58]) + curve([50, 58], [56, 50], [66, 54]), "b bold"); T(p, 108, 46, "没做", "a") },
  (p) => { man(p, 26, 70, 56, "a"); say(p, 48, 10, 84, 34, "a"); T(p, 90, 33, "讲讲看", "a") }],
 [(p) => { p.ink(oval(48, 30, 18), "dash"); p.ink(curve([16, 72], [48, 40], [80, 72]), "dash"); p.text(48, 38, "？", "g2 b"); p.ink(line(94, 22, 132, 22) + line(94, 38, 132, 38) + line(94, 54, 120, 54), "soft") },
  (p) => { const a = [], b = []; for (let i = 0; i <= 24; i++) { a.push([10 + i * 5, 38 + 20 * Math.sin(i * 0.52)]); b.push([10 + i * 5, 38 - 20 * Math.sin(i * 0.52)]) } p.ink(poly(...a), "a bold"); p.ink(poly(...b), "b bold"); for (let i = 1; i < 24; i += 2) p.ink(line(a[i][0], a[i][1], b[i][0], b[i][1]), "soft") },
  (p) => { print(p, 30, 42, "a"); print(p, 112, 42, "b"); T(p, 71, 46, "？") },
  (p) => { p.ink(rect(8, 18, 54, 16), "bold"); p.wash(block(8, 18, 54, 16), "b"); p.ink(line(35, 34, 60, 64), "b fat"); p.ink(curve([82, 44], [108, 78], [134, 44]) + line(82, 44, 134, 44), "a bold"); p.ink(curve([98, 36], [94, 26], [100, 16]) + curve([114, 36], [110, 26], [116, 16]), "soft") }],
 [(p) => { p.ink(line(10, 68, 134, 68) + line(10, 68, 10, 6)); p.ink(poly(...Array.from({ length: 41 }, (_, i) => { const t = i / 40, a = 0.02 + t * 1.0; return [12 + t * 118, 67 - 52 * Math.pow(a / 0.24, 2.2) * Math.exp(2.2 * (1 - a / 0.24))] })), "b bold"); T(p, 98, 22, "几岁？", "b") },
  (p) => { for (let i = 0; i < 20; i++) { const x = 14 + (i % 10) * 13, y = 24 + Math.floor(i / 10) * 26; i === 3 && p.wash(disc(x, y, 6), "b"); p.ink(oval(x, y, 5), i === 3 ? "b bold" : "") } },
  (p) => { p.ink(poly([24, 34], [70, 8], [116, 34]), "bold"); p.ink(rect(34, 34, 72, 36), "bold"); man(p, 56, 68, 28, "a"); man(p, 84, 68, 28, "b") },
  (p) => { const H = Array.from({ length: 49 }, (_, i) => { const t = (i / 48) * Math.PI * 2; return [70 + 2.1 * 16 * Math.pow(Math.sin(t), 3), 36 - 2.1 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))] }); p.wash("M" + H.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L") + "Z", "s"); p.ink(poly(...H), "bold"); T(p, 70, 44, "？", "b") }],
 [(p) => { [14, 38, 62].forEach((y) => p.ink(line(8, y, 134, y), "soft")); [36, 72, 108].forEach((x) => p.ink(line(x, 4, x, 72), "soft")); [[66, 14], [72, 22], [78, 12], [72, 32], [66, 26]].forEach(([x, y]) => { p.wash(disc(x, y, 4), "b"); p.ink(oval(x, y, 4), "b") }); p.ink(oval(112, 60, 4), "b") },
  (p) => { p.ink(rect(6, 16, 54, 44), "a bold"); p.ink(rect(82, 16, 54, 44), "dash"); p.ink(arrow([48, 38], [100, 38]), "b bold"); T(p, 118, 45, "？", "b") },
  (p) => { p.ink(rect(38, 6, 64, 64), "bold"); p.ink(line(70, 6, 70, 70) + line(38, 38, 102, 38)); p.wash("M72 8L100 8L100 36L88 28L80 34L72 24Z", "b"); p.ink(poly([72, 24], [80, 34], [88, 28], [100, 36]) + line(86, 20, 92, 10), "b bold") },
  (p) => { p.ink(line(46, 72, 46, 14) + line(46, 14, 76, 14), "bold"); p.wash("M66 20L88 20L112 70L46 70Z", "b"); p.ink(poly([66, 20], [70, 12], [84, 12], [88, 20], [66, 20]), "b bold"); p.ink(line(20, 72, 130, 72)) }],
 [(p) => { man(p, 30, 70, 56, "a"); p.ink(arrow([54, 40], [84, 20]) + arrow([54, 46], [82, 60]), "dash"); T(p, 110, 26, "会？", "b"); T(p, 118, 72, "不会？", "a") },
  (p) => { p.ink(oval(38, 38, 28), "a bold"); p.ink(oval(38, 38, 15), "a"); p.wash(disc(38, 38, 5), "a"); p.wash("M88 62L132 62L124 30L96 30Z", "b"); p.ink(poly([88, 62], [132, 62], [124, 30], [96, 30], [88, 62]) + oval(110, 22, 7), "b bold") },
  (p) => { man(p, 106, 70, 34, "a"); p.ink(poly([18, 60], [22, 16], [40, 8], [58, 16], [62, 60]), "b bold"); p.ink(oval(34, 28, 3) + oval(48, 28, 3) + oval(41, 44, 6, 9), "b bold"); p.ink(line(74, 26, 86, 32) + line(74, 44, 86, 46), "b") },
  (p) => { [0, 1, 2, 3].forEach((i) => { const h = 58 - i * 13; p.wash(block(12 + i * 24, 68 - h, 17, h), "a"); p.ink(rect(12 + i * 24, 68 - h, 17, h), "a bold") }); p.ink(arrow([112, 14], [130, 56]), "b bold") }],
]
const LIST = [
  ["saw", "看见了什么", [["你有多确定", "certain"], ["一排人里挑一个", "lineup"], ["问法会改掉记忆？", "asked"], ["另一种脸认不准", "village"]]],
  ["lie", "谁在说谎", [["看得出谁在说谎吗", "liar"], ["测谎机", "meter"], ["没做却认了", "admit"], ["怎么问才问得出真话", "listen"]]], ["proof", "证据值多少", [["心理画像有用吗", "fit"], ["DNA 对上了", "match"], ["指纹专家也会看错", "ridge"], ["饿着肚子的法官", "hungry"]]], ["cause", "为什么会犯", [["多大年纪最多", "peak"], ["一小撮人做了大半", "few"], ["是因为穷吗", "poor"], ["冷血的人是怎么回事", "cold"]]], ["where", "在哪儿发生", [["挤在几条街上", "spots"], ["会不会搬去隔壁", "moved"], ["破了一扇窗", "pane"], ["多装一盏灯", "lamp"]]], ["next", "以后怎么办", [["能不能预测谁会再犯", "repeat"], ["抓得准，还是罚得重", "heavy"], ["吓一吓他们", "scare"], ["怎样真的少犯", "mend"]]],
]
const small = (g) => (p) => p.at(4, 10, 0.8, () => g(p))
export const wards = LIST.map(([id, name, four], i) => ({ id, name, goods: GOODS[i], open: !!four, to: "den" }))
export const wardTopics = Object.fromEntries(LIST.flatMap(([id, , four], i) => (four ? [[id, four.map(([t, key], k) => [t, small(GOODS[i][k]), key])]] : [])))

// 一个房间，384 × 264。做完一题，那样东西底下铺上颜色；四题做完整间上色
export const ward = (f, d = [], i = 0) => draw(384, 264, (p) => {
  const c = i % 2 ? "b" : "a", full = d.length > 0 && d.every(Boolean)
  if (full) p.wash(block(4, 4, 376, 256), c)
  if (f.open) p.wash("M176 34L208 34L330 262L54 262Z", "lamp")
  p.ink(rect(3, 3, 378, 258), "fat")
  p.ink(line(192, 3, 192, 20)); if (f.open) p.wash("M172 34Q176 18 192 18Q208 18 212 34Z", "lamp"); p.ink(curve([172, 34], [178, 20], [192, 17], [206, 20], [212, 34]) + line(172, 34, 212, 34), f.open ? "b bold" : "bold")
  for (let k = 0; k < 4; k++) { const x = 34 + (k % 2) * 180, y = 48 + Math.floor(k / 2) * 108; if (d[k]) p.wash(block(x - 14, y - 8, 166, 92), c); p.at(x, y, 1, () => f.goods[k](p)) }
  if (!f.open) p.wash(block(3, 3, 378, 258), "dim9")
}, { cls: f.open ? "go" : "", s: 17 + i * 11 })
// 屋顶，下面挂一面放大镜
export const eaves = () => draw(1200, 150, (p) => {
  p.wash("M10 146L160 22H1040L1190 146Z", "a"); p.ink(poly([4, 146], [160, 20], [1040, 20], [1196, 146], [4, 146]), "a fat"); p.ink(rect(930, -4, 58, 24), "a bold")
  p.ink(oval(424, 78, 30), "b fat"); p.ink(line(446, 100, 474, 128), "b fat"); p.text(664, 102, "犯罪侦探所", "roof")
}, { cls: "go", s: 5 })
export const sleuth = () => draw(60, 74, (p) => { p.wash(disc(24, 44, 15, 28), "b"); man(p, 24, 71, 52, "b bold"); p.wash(block(13, 11, 22, 10), "b"); p.ink(line(7, 22, 41, 22) + curve([13, 21], [15, 9], [24, 7], [33, 9], [35, 21]), "b bold"); p.ink(oval(46, 42, 8), "b bold"); p.ink(line(41, 49, 35, 56), "b bold") }, { s: 9 })
