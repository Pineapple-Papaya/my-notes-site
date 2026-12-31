// 人格公寓：剖开的六层楼。做好一层，加一层的四样小东西
import { draw, line, poly, rect, oval, curve, arrow, block, disc } from "./pen.js"
import { man } from "./art.js"
const cards = (p, x, y, s, c) => { p.wash(block(x, y, 24, 32), c); p.ink(rect(x, y, 24, 32), c + " bold"); p.text(x + 12, y + 23, s, "l " + c) }
// 每样小东西 140 × 74
const measure = [
   (p) => { const c = [70, 40]; [[70, 4], [104, 26], [92, 66], [48, 66], [36, 26]].forEach((q, i) => { p.ink(line(...c, ...q), i % 2 ? "b bold" : "a bold"); p.wash(disc(...q, 6), i % 2 ? "b" : "a"); p.ink(oval(...q, 6), i % 2 ? "b" : "a") }) },
   (p) => { p.ink(line(20, 44, 122, 44), "bold"); [20, 45, 71, 96, 122].forEach((x) => p.ink(line(x, 38, x, 50))); p.wash(block(56, 32, 42, 24), "b"); p.ink(oval(77, 44, 7), "b bold"); man(p, 77, 28, 26, "b") },
   (p) => { ["E", "N", "T", "J"].forEach((s, i) => cards(p, 14 + i * 29, 20, s, i % 2 ? "b" : "a")) },
   (p) => { man(p, 34, 72, 58, "b"); p.ink(rect(66, 8, 56, 44), "a bold"); p.ink(line(74, 20, 114, 20) + line(74, 30, 110, 30) + line(74, 40, 102, 40), "a"); p.ink(curve([62, 62], [54, 56], [48, 46]), "soft") },
]
const judge = [
   (p) => { p.ink(rect(22, 6, 96, 64), "bold"); p.wash(block(28, 48, 36, 16), "b"); p.ink(rect(28, 48, 36, 16), "b"); p.ink(line(74, 28, 112, 28) + line(78, 28, 78, 14) + line(85, 28, 85, 12) + line(92, 28, 92, 15) + line(100, 28, 106, 14), "a"); p.ink(oval(92, 52, 10), "a") },
   (p) => { man(p, 70, 72, 60, "b"); man(p, 26, 72, 44, "a"); man(p, 114, 72, 44); p.ink(line(38, 40, 54, 36), "a dash"); p.ink(line(102, 40, 86, 36), "soft dash") },
   (p) => { p.wash(block(24, 24, 40, 32), "a"); p.ink(rect(24, 24, 40, 32) + line(44, 24, 44, 12) + oval(44, 9, 3) + oval(36, 38, 3) + oval(52, 38, 3) + line(36, 48, 52, 48), "a bold"); p.wash("M96 38Q96 26 104 28Q110 30 110 34Q112 28 118 28Q126 30 122 42Q118 52 108 58Q96 48 96 38Z", "b"); p.ink(curve([108, 58], [96, 44], [98, 30], [110, 34], [121, 30], [122, 44], [108, 58]), "b bold"); p.ink(arrow([72, 42], [90, 42]), "bold") },
   (p) => { const s = [[24, 20], [46, 34], [64, 18], [78, 40], [58, 58]]; s.slice(1).forEach((q, i) => p.ink(line(...s[i], ...q), "soft")); s.forEach((q) => { p.wash(disc(...q, 4), "b"); p.ink(oval(...q, 4), "b") }); p.wash("M112 18Q98 40 100 50Q104 62 112 62Q120 62 124 50Q126 40 112 18Z", "b"); p.ink(curve([112, 18], [100, 42], [104, 60], [112, 63], [120, 60], [124, 42], [112, 18]), "b bold") },
]
const origin = [
   (p) => { man(p, 34, 72, 56, "b bold"); man(p, 66, 72, 56, "b bold"); p.ink(line(46, 42, 54, 42) + line(46, 50, 54, 50), "b"); p.ink(line(86, 72, 86, 36) + line(130, 72, 130, 36) + poly([80, 40], [108, 12], [136, 40]) + line(86, 72, 130, 72), "a bold"); p.wash(block(100, 50, 16, 22), "a"); p.ink(rect(100, 50, 16, 22), "a") },
   (p) => { p.ink(curve([22, 6], [48, 22], [22, 38], [48, 54], [22, 70]) + curve([48, 6], [22, 22], [48, 38], [22, 54], [48, 70]), "a bold"); p.ink(line(28, 14, 42, 14) + line(28, 30, 42, 30) + line(28, 46, 42, 46) + line(28, 62, 42, 62), "b"); p.wash(disc(94, 32, 20), "b"); p.ink(oval(94, 32, 21), "b bold"); p.ink(line(109, 48, 126, 68), "b fat") },
   (p) => { [[26, 62, "b bold"], [60, 50, "a bold"], [92, 38, "b bold"], [122, 28, "a bold"]].forEach(([x, h, c]) => man(p, x, 72, h, c)) },
   (p) => { p.wash(block(8, 44, 56, 26), "a"); p.ink(rect(8, 44, 56, 26), "a bold"); p.wash(block(76, 44, 56, 26), "b"); p.ink(rect(76, 44, 56, 26), "b bold"); [18, 36, 54].forEach((x) => p.ink(curve([x, 44], [x - 1, 26], [x - 8, 14]) + curve([x, 44], [x + 1, 28], [x + 7, 18]), "a")); [86, 104, 122].forEach((x) => p.ink(line(x, 44, x, 14) + line(x, 24, x - 6, 16) + line(x, 24, x + 6, 16) + line(x, 32, x - 6, 24) + line(x, 32, x + 6, 24), "b")) },
]
const change = [
   (p) => { p.ink(line(14, 4, 14, 66) + line(14, 66, 128, 66), "bold"); p.ink(curve([20, 58], [58, 40], [94, 24], [124, 12]), "b fat"); p.ink(curve([20, 50], [48, 28], [80, 24], [124, 34]), "a bold") },
   (p) => { man(p, 34, 72, 58, "a bold"); p.wash(block(74, 8, 48, 58), "b"); p.ink(rect(74, 8, 48, 58), "b bold"); [20, 36, 52].forEach((y) => p.ink(line(94, y, 114, y), "b")); p.ink(poly([79, 19], [83, 24], [90, 13]) + poly([79, 35], [83, 40], [90, 29]), "a bold") },
   (p) => { p.ink(curve([8, 68], [40, 62], [62, 54]) + curve([82, 40], [104, 28], [132, 18]), "bold"); p.wash(block(58, 14, 28, 48), "b"); p.ink(rect(58, 14, 28, 48) + oval(80, 40, 1.5), "b bold"); man(p, 26, 62, 38, "a") },
   (p) => { man(p, 24, 72, 28, "a bold"); man(p, 118, 72, 58, "a bold"); p.ink(curve([32, 70], [54, 46], [80, 58], [104, 50]), "b dash"); p.wash("M70 36Q52 22 58 12Q64 6 70 14Q76 6 82 12Q88 22 70 36Z", "b"); p.ink(curve([70, 36], [56, 22], [60, 10], [70, 16], [80, 10], [84, 22], [70, 36]), "b") },
]
const use = [
   (p) => { p.ink(line(10, 66, 130, 66), "soft"); p.ink(curve([10, 58], [30, 50], [48, 16], [66, 48], [84, 40], [104, 10], [130, 52]), "b bold"); [[48, 16], [66, 48], [104, 10]].forEach(([x, y]) => { p.wash(disc(x, y, 5), "a"); p.ink(oval(x, y, 5), "a") }); p.ink(line(10, 34, 130, 34), "a dash") },
   (p) => { p.wash(disc(44, 34, 24), "a"); p.ink(oval(44, 34, 25) + curve([28, 24], [40, 14], [54, 18]), "a bold"); p.ink(line(26, 66, 62, 66) + line(34, 58, 54, 58), "bold"); man(p, 104, 72, 56, "b bold"); p.ink(arrow([72, 32], [92, 32]), "bold") },
   (p) => { p.wash(block(20, 8, 46, 58), "a"); p.ink(rect(20, 8, 46, 58) + line(28, 22, 58, 22) + line(28, 34, 58, 34) + line(28, 46, 48, 46), "a bold"); p.wash(block(82, 40, 18, 26), "b"); p.wash(block(108, 18, 18, 48), "b"); p.ink(rect(82, 40, 18, 26) + rect(108, 18, 18, 48), "b bold") },
   (p) => { p.wash("M14 70L62 14L90 40L128 70Z", "b"); p.ink(poly([14, 70], [62, 14], [90, 40], [128, 70], [14, 70]), "b bold"); man(p, 42, 42, 30, "a bold"); p.ink(line(62, 14, 62, 0) + poly([62, 0], [80, 5], [62, 10]), "a bold") },
]
const deep = [
   (p) => { man(p, 34, 72, 56, "a bold"); p.wash(disc(100, 34, 24), "b"); p.ink(oval(100, 34, 25) + oval(92, 28, 1.6) + oval(108, 28, 1.6) + curve([88, 40], [100, 50], [112, 40]), "b bold"); p.ink(line(100, 60, 100, 72), "b bold") },
   (p) => { p.wash("M68 6Q36 2 30 36Q30 66 68 70Z", "a"); p.wash("M72 6Q104 2 110 36Q110 66 72 70Z", "b"); p.ink(curve([68, 6], [42, 12], [30, 38], [44, 64], [68, 70]) + line(68, 6, 68, 70) + curve([42, 26], [50, 18], [60, 28]) + curve([40, 46], [50, 54], [60, 44]), "a bold"); p.ink(curve([72, 6], [98, 12], [110, 38], [96, 64], [72, 70]) + line(72, 6, 72, 70) + curve([80, 28], [90, 18], [98, 26]) + curve([80, 44], [90, 54], [100, 46]), "b bold") },
   (p) => { man(p, 30, 72, 58, "bold"); p.wash("M44 72L128 72L128 26Q112 6 92 18Q76 28 70 48Z", "s"); p.ink(curve([44, 72], [70, 48], [92, 18], [112, 12], [128, 26]) + line(128, 26, 128, 72), "bold"); p.ink(oval(108, 32, 9), "b bold") },
   (p) => { const q = [[24, 20], [66, 8], [112, 22], [118, 60], [70, 66], [26, 56]]; q.forEach((a, i) => q.slice(i + 1).forEach((b) => p.ink(line(...a, ...b), "soft"))); q.forEach((a, i) => { p.wash(disc(...a, 8), "cover"); p.wash(disc(...a, 8), i % 2 ? "b" : "a"); p.ink(oval(...a, 8.5), i % 2 ? "b bold" : "a bold") }) },
]
const card = (g) => (p) => p.at(4, 8, 0.8, () => g(p))
// 从一楼往上。art 空着就是还没做
export const floors = [["measure", "量一量", measure], ["judge", "看得准吗", judge], ["origin", "从哪儿来", origin], ["change", "会变吗", change], ["use", "有什么用", use], ["deep", "往深处", deep]].map(([id, name, art]) => ({ id, name, art, flat: true }))
const four = (art, list) => list.map(([t, key], i) => [t, card(art[i]), key])
export const flatTopics = {
  measure: four(measure, [["性格有几个维度", "five"], ["用公开题目量一量自己", "ruler"], ["四个字母的测试", "letters"], ["「说得真准」", "apt"]]),
  judge: four(judge, [["看房间，猜主人", "nest"], ["谁最懂你", "knows"], ["机器猜你", "likes"], ["星座和血型", "stars"]]),
  origin: four(origin, [["天生还是后天", "twin"], ["找得到「外向基因」吗", "gene"], ["老大、老二和独生", "order"], ["一方水土", "soil"]]),
  change: four(change, [["从二十岁到六十岁", "age"], ["想改就能改吗", "will"], ["一件大事以后", "event"], ["小时候的依恋", "infant"]]),
  use: four(use, [["是性格，还是场合", "scene"], ["性格能预测什么", "foresee"], ["认真的人成绩好吗", "grade"], ["坚毅是新东西吗", "grit"]]),
  deep: four(deep, [["内向的人装外向", "act"], ["外向的脑子不一样吗", "brain"], ["性格里的暗面", "dark"], ["一个根，还是一张网", "net"]]),
}
const curtain = (p, x) => { p.wash(block(x + 16, 14, 72, 104), "s"); p.wash(block(x + 112, 14, 72, 104), "s"); p.ink(line(x + 10, 13, x + 190, 13), "soft bold"); [30, 48, 66].forEach((k) => p.ink(curve([x + k, 16], [x + k + 4, 62], [x + k - 3, 116]) + curve([x + 200 - k, 16], [x + 196 - k, 62], [x + 203 - k, 116]), "soft")); p.ink(curve([x + 16, 16], [x + 15, 66], [x + 17, 118]) + curve([x + 88, 16], [x + 98, 66], [x + 86, 118]) + curve([x + 112, 16], [x + 102, 66], [x + 114, 118]) + curve([x + 184, 16], [x + 185, 66], [x + 183, 118]), "soft") }
// 一层，800 × 134。d 是四题做没做完，做完的那扇窗亮灯
export const story = (f, d = [], s = 1) => draw(800, 134, (p) => {
  const full = d.length > 0 && d.every(Boolean)
  if (full) p.wash(block(2, 2, 796, 128), "lamp")
  for (let k = 0; k < 4; k++) { const x = k * 200; if (!f.art) curtain(p, x); else { if (d[k]) p.wash(block(x + 12, 12, 176, 106), "lamp"); p.at(x + 19, 22, 1.16, () => f.art[k](p)); p.ink(rect(x + 12, 12, 176, 106), "soft") } }
  p.ink(line(0, 131, 800, 131) + line(1, 0, 1, 132) + line(799, 0, 799, 132), "bold")
}, { cls: f.art ? "go" : "", s: 21 + s * 9 })
export const roof = () => draw(800, 84, (p) => { p.wash("M0 82L74 12H726L800 82Z", "b"); p.ink(poly([-2, 82], [74, 12], [726, 12], [802, 82], [-2, 82]), "b bold"); p.ink(rect(588, -6, 44, 18), "b"); p.text(400, 60, "人格公寓", "roof") }, { cls: "go", s: 5 })
