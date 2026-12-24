// 每一局的小画：点开那一局时一笔一笔描出来。都画在 240 × 110 的格子里。
import { sketch } from "./pen.js"

const tile = (p, x, y, w = 26, h = 36, cls = "face") => {
  p.fill(p.closed([x, y], [x + w, y], [x + w, y + h], [x, y + h]), cls)
  return p.ink(p.poly([x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]), "tile-line")
}
const dots = (p, list, c) => list.forEach(([x, y, r]) => p.fill(p.blob(x, y, r), c))

const ART = {
  // 规则补漏：四组加一对都齐了，旁边还空着一枚印
  e1: (p) => {
    for (const [i, x] of [10, 62, 114].entries()) [0, 1].forEach((j) => tile(p, x + j * 20, 46 - (i % 2) * 2, 20, 30))
    p.ink([10, 62, 114].map((x) => p.curve([x, 84], [x + 20, 89], [x + 40, 84])).join(""), "green")
    p.fill(p.closed([176, 36], [224, 34], [226, 82], [178, 84]), "ochre soft").ink(p.poly([176, 36], [224, 34], [226, 83], [178, 84], [176, 36]), "ochre bold")
    p.text(201, 71, "役", "stamp mid")
  },
  // 听得快：五块牌，多出来的一块画在外面
  e2: (p) => {
    for (let i = 0; i < 5; i++) {
      const x = 8 + i * 36
      tile(p, x, 40, 14, 22), tile(p, x + 14, 40, 14, 22)
      p.ink(p.curve([x - 1, 70], [x + 14, 76], [x + 29, 70]), "green")
    }
    tile(p, 200, 54, 14, 22), tile(p, 214, 55, 14, 22)
    p.ink(p.arrow([194, 40], [212, 28], [228, 40]), "ochre")
  },
  // 听得好：两面开着的门，和一条窄缝
  e3: (p) => {
    p.fill("M22 24L58 32L58 92L22 98Z", "green").ink(p.poly([22, 24], [58, 32], [58, 92], [22, 98], [22, 24]))
    p.fill("M126 24L90 32L90 92L126 98Z", "green").ink(p.poly([126, 24], [90, 32], [90, 92], [126, 98], [126, 24]))
    p.ink(p.arrow([74, 102], [74, 78], [74, 56]), "green bold")
    p.fill("M166 26L194 26L194 98L166 98Z", "ochre soft").ink(p.poly([166, 26], [194, 26], [194, 98], [166, 98], [166, 26]))
    p.fill("M202 26L230 26L230 98L202 98Z", "ochre soft").ink(p.poly([202, 26], [230, 26], [230, 98], [202, 98], [202, 26]))
    p.ink(p.line(198, 104, 198, 74), "ochre")
  },
  // 值不值：一根点棒放在天平上
  e4: (p) => {
    p.ink(p.line(120, 22, 120, 92) + p.line(92, 96, 148, 94)).ink(p.curve([44, 40], [120, 30], [196, 24]))
    p.ink(p.line(44, 40, 22, 66) + p.line(44, 40, 68, 66)).fill("M16 66Q45 92 74 66Z", "ochre").ink(p.curve([14, 66], [45, 84], [76, 66]) + p.line(14, 66, 76, 66))
    p.ink(p.line(196, 24, 172, 50) + p.line(196, 24, 220, 50)).fill("M166 50Q196 76 226 50Z", "green").ink(p.curve([164, 50], [196, 69], [228, 50]) + p.line(164, 50, 228, 50))
    p.fill("M22 56L68 56L68 62L22 62Z", "face").ink(p.poly([22, 56], [68, 56], [68, 62], [22, 62], [22, 56])).fill(p.blob(45, 59, 2.4), "ochre full")
    tile(p, 180, 22, 16, 24), tile(p, 197, 22, 16, 24)
  },
  // 守得住：一把伞，挡住落下来的牌
  s1: (p) => {
    p.fill("M54 66Q60 22 120 18Q180 22 186 66Q172 56 152 66Q136 55 120 66Q104 55 88 66Q68 56 54 66Z", "green")
    p.ink(p.curve([54, 66], [66, 34], [120, 18], [174, 34], [186, 66])).ink(p.curve([54, 66], [71, 58], [88, 66]) + p.curve([88, 66], [104, 57], [120, 66]) + p.curve([120, 66], [136, 57], [152, 66]) + p.curve([152, 66], [169, 58], [186, 66]))
    p.ink(p.curve([88, 66], [94, 36], [120, 18]) + p.curve([152, 66], [146, 36], [120, 18]), "thin").ink(p.curve([120, 18], [120, 80], [120, 96], [111, 102], [104, 94]))
    p.ink(p.poly([24, 14], [40, 9], [47, 32], [31, 37], [24, 14]) + p.poly([196, 12], [212, 17], [205, 40], [189, 35], [196, 12]), "ochre").ink(p.line(18, 44, 26, 56) + p.line(214, 48, 206, 60), "ochre thin")
  },
  // 攻还是守：一条路分成两条
  s2: (p) => {
    p.ink(p.curve([98, 104], [104, 78], [96, 62], [54, 40], [28, 34])).ink(p.curve([142, 104], [136, 78], [146, 62], [188, 40], [214, 34])).ink(p.curve([52, 18], [98, 36], [120, 56], [142, 36], [190, 18]))
    p.ink(p.arrow([110, 92], [104, 64], [62, 32], [42, 26]), "ochre bold").ink(p.arrow([130, 92], [136, 64], [180, 32], [200, 26]), "green bold")
    p.ink(p.line(120, 104, 120, 98) + p.line(120, 90, 120, 82) + p.line(120, 76, 120, 70), "thin")
  },
  // 看懂对手：放大镜底下的牌河
  s3: (p) => {
    for (let i = 0; i < 6; i++) tile(p, 18 + i * 25, 24, 24, 32)
    for (let i = 0; i < 4; i++) tile(p, 18 + i * 25, 58, 24, 32)
    p.fill(p.blob(158, 56, 32), "card").fill(p.blob(158, 56, 32), "green soft").ink(p.oval(158, 56, 32), "bold").ink(p.line(182, 79, 214, 104), "bold")
    p.text(158, 68, "中", "stamp mid")
  },
  // 抢顺位：四根高低不同的点棒，最后一根往上跳
  s4: (p) => {
    for (const [i, h] of [62, 48, 34].entries()) {
      const x = 34 + i * 48
      p.fill(p.closed([x, 98 - h], [x + 14, 98 - h], [x + 14, 98], [x, 98]), "face").ink(p.poly([x, 98], [x, 98 - h], [x + 14, 98 - h], [x + 14, 98], [x, 98])).fill(p.blob(x + 7, 98 - h / 2, 3), "ochre full")
    }
    p.fill(p.closed([178, 58], [192, 58], [192, 98], [178, 98]), "green").ink(p.poly([178, 98], [178, 58], [192, 58], [192, 98], [178, 98]), "green").fill(p.blob(185, 78, 3), "green full")
    p.ink(p.arrow([185, 48], [180, 22], [140, 14], [104, 26]), "green bold").ink(p.line(18, 99, 212, 98))
  },
}
// 四根高低不同的点棒：摸底的结果、进度页都用它。value 是 0 到 1，null 表示还没练过。上面按最高的一根裁，刚开始练时不会空出一大块
const tall = (value) => (value === null ? 22 : 30 + Math.round(value * 126))
export const fourSticks = (list, top = Math.max(0, 152 - Math.max(...list.map((x) => tall(x.value))))) => list.map(({ name, value, note, weak }, i) => {
  const h = tall(value), y = 164 - h
  return `<figure class="${weak ? "weak" : ""}">${sketch(76, 172, (p) => {
    if (value !== null) p.fill(p.closed([26, y], [38, y - 2], [50, y], [50, 164], [26, 164]), "face")
    p.ink(p.poly([26, 164], [26, y], [50, y], [50, 164]), value === null ? "faint" : weak ? "ochre bold" : "bold")
    if (value !== null) p.fill(p.blob(38, y + h / 2, 5), weak ? "ochre full" : "green full")
    p.ink(p.line(4, 165, 72, 164.500))
  }, { seed: i + 3 }).replace("0 0 76 172", `0 ${top} 76 ${172 - top}`)}<figcaption><b>${name}</b><span>${note}</span></figcaption></figure>`
}).join("")

export const stageArt = (id, cls = "") => sketch(240, 110, ART[id], { seed: id.charCodeAt(0) + Number(id[1]) * 7, cls: `stage-art ${cls}` })
