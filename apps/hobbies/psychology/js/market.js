// 决策市场：六个摊位，一摊四样东西，一样一题。没做的摊收着篷
import { draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"

const cards = (p, x, y, s, c) => { p.wash(block(x, y, 24, 32), c); p.ink(rect(x, y, 24, 32), c + " bold"); p.text(x + 12, y + 23, s, "l " + c) }
const T = (p, x, y, s, c) => p.text(x, y, s, "g2 " + (c || ""))
const coin = (p, x, y, r, c, s) => { p.wash(disc(x, y, r - 1), c); p.ink(oval(x, y, r), c + " bold"); s && p.text(x, y + 7, s, "g2 " + c) }
const jar = (p, x, y, w, h, c) => { p.wash(block(x, y, w, h), c); p.ink(rect(x, y, w, h), c + " bold"); p.ink(rect(x + 3, y - 7, w - 6, 7), c) }
const tag = (p, x, y, s, c) => { p.ink(rect(x, y, 54, 28), c + " bold"); p.text(x + 27, y + 21, s, "g2 " + c) }
const star = (p, x, y) => p.ink(curve([x, y - 8], [x + 2, y - 2], [x + 8, y]) + curve([x + 8, y], [x + 2, y + 2], [x, y + 8]) + curve([x, y + 8], [x - 2, y + 2], [x - 8, y]) + curve([x - 8, y], [x - 2, y - 2], [x, y - 8]), "b")
// 每样东西的坐标 140 × 74
const GOODS = [
 [(p) => { tag(p, 6, 8, "980", "b"); p.ink(line(10, 58, 132, 58), "bold"); p.ink(oval(46, 58, 6)); p.ink(arrow([54, 48], [92, 48]), "b bold"); p.ink(oval(104, 58, 7), "b bold") },
  (p) => { p.ink(line(10, 56, 132, 56), "bold"); p.wash(block(50, 26, 34, 18), "a"); p.ink(line(50, 35, 84, 35) + line(50, 26, 50, 44) + line(84, 26, 84, 44), "a bold"); p.ink(line(108, 18, 108, 62), "b bold"); T(p, 108, 12, "×", "b") },
  (p) => { for (let i = 0; i < 6; i++) coin(p, 14 + i * 21, 28, 9, "a"); T(p, 70, 66, "下一个？", "b") },
  (p) => { p.ink(rect(12, 6, 52, 62)); p.ink(line(20, 18, 56, 18) + line(20, 28, 56, 28), "soft"); p.wash(block(20, 38, 36, 22), "b"); p.ink(rect(20, 38, 36, 22), "b"); [[86, 14], [104, 34], [122, 54]].forEach(([x, h]) => { p.wash(block(x, 68 - h, 13, h), "a"); p.ink(rect(x, 68 - h, 13, h), "a bold") }) }],
 [(p) => { p.ink(rect(10, 8, 50, 60), "bold"); p.text(35, 50, "+", "g4 b"); for (let i = 0; i < 12; i++) { const x = 78 + (i % 4) * 17, y = 16 + Math.floor(i / 4) * 22; i === 5 && p.wash(disc(x, y, 6), "b"); p.ink(oval(x, y, 6), i === 5 ? "b bold" : "") } },
  (p) => { p.ink(oval(56, 38, 44, 30), "a bold"); p.wash(disc(72, 42, 16, 13), "b"); p.ink(oval(72, 42, 17, 14), "b bold"); p.ink(line(104, 20, 132, 20) + line(104, 34, 132, 34) + line(104, 48, 124, 48), "soft") },
  (p) => { [0, 1, 2].forEach((i) => { const c = i === 1 ? "b" : "a"; p.wash(block(12 + i * 42, 10, 32, 56), c); p.ink(rect(12 + i * 42, 10, 32, 56), c + " bold"); p.ink(oval(38 + i * 42, 40, 2.6), c); T(p, 26 + i * 42, 36, i + 1 + "", c) }) },
  (p) => { ["2", "4", "6"].forEach((s, i) => cards(p, 14 + i * 30, 18, s, "a")); p.text(120, 46, "？", "g4 b") }],
 [(p) => { p.ink(line(70, 12, 70, 62) + line(24, 26, 116, 14) + line(54, 64, 86, 64), "bold"); p.ink(line(24, 26, 24, 38) + line(116, 14, 116, 26)); p.wash(block(8, 38, 34, 22), "b"); p.ink(rect(8, 38, 34, 22), "b bold"); T(p, 25, 56, "输", "b"); p.wash(block(99, 26, 34, 22), "a"); p.ink(rect(99, 26, 34, 22), "a bold"); T(p, 116, 44, "赢", "a") },
  (p) => { p.ink(line(12, 68, 130, 68) + line(12, 68, 12, 6)); p.ink(curve([14, 40], [60, 34], [94, 22], [126, 6]), "b dash"); [[44, 58, 62], [50, 52, 64], [30, 60, 63]].forEach((q) => p.ink(poly([14, 40], [44, q[0]], [84, q[1]], [126, q[2]]), "a bold")) },
  (p) => { p.ink(oval(46, 38, 30), "a bold"); p.wash("M46 38L46 8L53 9Z", "b"); p.ink(line(46, 38, 46, 8) + line(46, 38, 54, 10), "b bold"); T(p, 106, 46, "1%", "b") },
  (p) => { jar(p, 18, 18, 42, 50, "a"); [[30, 58], [44, 58], [36, 46], [50, 46]].forEach(([x, y], i) => { i % 2 && p.wash(disc(x, y, 5), "b"); p.ink(oval(x, y, 5), i % 2 ? "b" : "") }); jar(p, 82, 18, 42, 50, "s"); p.text(103, 52, "？", "g4 b") }],
 [(p) => { for (let i = 0; i < 6; i++) { const x = 18 + i * 21, c = i < 2 ? "a" : "b"; p.wash(disc(x, 24, 8), c); p.ink(oval(x, 24, 8.5) + line(x, 32, x, 46), c + " bold") } p.ink(line(8, 56, 48, 56), "a bold"); p.ink(line(54, 56, 132, 56), "b bold"); T(p, 28, 74, "200", "a"); T(p, 93, 74, "400", "b") },
  (p) => { p.ink(rect(20, 18, 34, 34), "bold"); p.ink(line(27, 35, 35, 44) + line(35, 44, 52, 16), "b fat"); p.ink(line(68, 28, 128, 28) + line(68, 42, 112, 42), "soft"); p.ink(curve([128, 66], [104, 66], [72, 58]), "a bold") },
  (p) => { [[14, 26, "a"], [54, 44, "a"], [98, 46, "b"]].forEach(([x, h, c]) => { p.wash(`M${x} ${68 - h}L${x + 30} ${68 - h}L${x + 25} 68L${x + 5} 68Z`, c); p.ink(poly([x, 68 - h], [x + 30, 68 - h], [x + 25, 68], [x + 5, 68], [x, 68 - h]), c + " bold") }); T(p, 29, 34, "7", "a"); T(p, 69, 16, "17", "a"); T(p, 113, 14, "16", "b") },
  (p) => { for (let i = 0; i < 12; i++) { const c = ["a", "b"][i % 2]; p.at(12 + (i % 6) * 21, 14 + Math.floor(i / 6) * 32, 0.42, () => jar(p, 0, 8, 36, 44, c)) } }],
 [(p) => { coin(p, 28, 44, 15, "a", "50"); p.ink(arrow([50, 44], [84, 44]), "dash"); coin(p, 110, 40, 21, "b", "60") },
  (p) => { p.ink(poly([14, 24], [62, 10], [70, 34], [22, 48], [14, 24]), "bold"); p.ink(line(48, 14, 56, 38), "dash"); p.wash(disc(104, 46, 20, 20), "s"); p.ink(oval(104, 46, 20)); p.ink(line(94, 38, 100, 44) + line(100, 38, 94, 44) + line(108, 38, 114, 44) + line(114, 38, 108, 44), "b") ; p.ink(curve([95, 58], [104, 52], [113, 58]), "b") },
  (p) => { p.ink(rect(12, 10, 50, 54), "bold"); p.ink(line(12, 24, 62, 24) + line(24, 6, 24, 14) + line(50, 6, 50, 14)); T(p, 37, 54, "五", "a"); p.ink(arrow([68, 40], [92, 40]), "b bold"); p.ink(rect(96, 10, 40, 54), "b bold"); T(p, 116, 46, "八", "b") },
  (p) => { [16, 34, 28, 52, 40, 60].forEach((h, i) => { const c = i === 3 ? "b" : "a"; i < 4 && p.wash(block(10 + i * 21, 68 - h, 15, h), c); p.ink(rect(10 + i * 21, 68 - h, 15, h), i > 3 ? "dash" : c + " bold") }) ; star(p, 81, 7) }],
 [(p) => { p.wash("M34 26Q70 14 106 26L110 48Q70 58 32 48Z", "b"); p.ink(curve([34, 26], [70, 18], [106, 26], [110, 48], [70, 54], [32, 48], [34, 26]) + line(42, 52, 42, 70) + line(56, 54, 56, 70) + line(88, 54, 88, 70) + line(102, 52, 102, 70), "b bold"); p.ink(oval(118, 26, 11), "b bold"); p.ink(curve([110, 18], [106, 10], [112, 8]) + curve([124, 18], [130, 10], [124, 7]), "b") },
  (p) => { man(p, 32, 72, 58, "b"); p.ink(line(66, 10, 66, 70), "dash"); p.ink(rect(78, 16, 54, 46), "a bold"); T(p, 105, 46, "x + y", "a") },
  (p) => { [[14, 50], [44, 33], [74, 22]].forEach(([x, v], i) => { p.wash(block(x, 68 - v, 20, v), i % 2 ? "b" : "a"); p.ink(rect(x, 68 - v, 20, v), i % 2 ? "b bold" : "a bold") }); T(p, 118, 62, "…0", "") },
  (p) => { p.ink(poly([42, 8], [26, 40], [42, 40], [32, 70]), "b fat"); p.ink(oval(102, 40, 26), "a bold"); p.ink(line(102, 40, 102, 22) + line(102, 40, 114, 46), "a bold") }],
]
const LIST = [
  ["guess", "猜个数", [["第一个数字会拉走你", "anchor"], ["你有几成把握", "range"], ["连出六次正面", "streak"], ["哪种更常见", "common"]]],
  ["odds", "算机会", [["查出来是阳性", "tested"], ["故事越细，越不可能", "finer"], ["三扇门", "door"], ["二、四、六", "rule"]]],
  ["dare", "敢不敢", [["输一百比赢一百疼", "lose"], ["平均在涨，多数人在亏", "grow"], ["最后那百分之一", "cert"], ["看不见里面的罐子", "urn"]]],
  ["frame", "换个摆法", [["救活两百棵", "rescue"], ["轻轻推一把", "push"], ["多摆一个没人要的", "decoy"], ["二十四种果酱", "jam"]]],
  ["wait", "等一等", [["现在就要，还是等等", "now"], ["已经花掉的钱", "sunk"], ["计划总是拖", "late"], ["什么时候该停", "stop"]]],
  ["who", "谁说了算", [["一群人猜一头牛", "ox"], ["专家还是公式", "plain"], ["猜大家会猜多少", "third"], ["快想和慢想，这个说法对吗", "quick"]]],
]
const small = (g) => (p) => p.at(4, 10, 0.8, () => g(p))
export const stalls = LIST.map(([id, name, four], i) => ({ id, name, goods: GOODS[i], open: !!four, to: "market" }))
export const stallTopics = Object.fromEntries(LIST.filter((x) => x[2]).map(([id, , four]) => [id, four.map(([t, key], i) => [t, small(GOODS[LIST.findIndex((x) => x[0] === id)][i]), key])]))

// 一个摊位，384 × 330。d 是四题做没做完：做完的那样东西底下铺上颜色，四题做完篷子整个上色
export const stall = (f, d = [], i = 0) => draw(384, 330, (p) => {
  const c = i % 2 ? "b" : "a", w = 384, s = w / 8, full = d.length > 0 && d.every(Boolean)
  if (f.open) {
    for (let k = 0; k < 8; k++) { const l = k * s; if (full || k % 2 === 0) p.wash(`M${l + 6} 6L${l + s + 2} 6L${l + s} 62Q${l + s / 2} 86 ${l} 62Z`, c + (full ? " deep" : "")); p.ink(curve([l, 62], [l + s / 2, 78], [l + s, 62]), c + " bold") }
    p.ink(line(4, 6, w - 4, 6) + line(4, 6, 0, 62) + line(w - 4, 6, w, 62), c + " bold")
  } else { // 篷卷起来
    p.wash(block(4, 6, w - 8, 20), "s"); p.ink(rect(2, 5, w - 4, 22), "bold"); p.ink(line(60, 5, 60, 34) + line(w - 60, 5, w - 60, 34) + curve([54, 34], [60, 42], [66, 34]) + curve([w - 66, 34], [w - 60, 42], [w - 54, 34]))
  }
  p.ink(line(9, f.open ? 70 : 28, 9, 326) + line(w - 9, f.open ? 70 : 28, w - 9, 326), "bold")
  for (let k = 0; k < 4; k++) { const x = 32 + (k % 2) * 180, y = 104 + Math.floor(k / 2) * 112; if (d[k]) p.wash(block(x - 14, y - 10, 168, 92), "lamp"); p.at(x, y, 1, () => f.goods[k](p)) }
  p.ink(line(10, 198, w - 10, 198), "soft"); p.ink(line(0, 308, w, 308), "bold")
}, { cls: f.open ? "go" : "", s: 31 + i * 9 })
