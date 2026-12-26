// 手绘图解的画笔和插图：四门课的章节小图、六本书的封面图、翻卡复习的配图。
// 动效和页面逻辑在 night-sketch.js，样式在 night-sketch.css，说明见 DESIGN.md。

// ---------- 画笔 ----------
let seed = 1
export const setSeed = (n) => (seed = n)
export const wob = (n = 1) => {
  seed = (seed * 16807) % 2147483647
  return ((seed / 2147483647) * 2 - 1) * n
}
export const f = (n) => Math.round(n * 10) / 10
const line = (x1, y1, x2, y2) => {
  const len = Math.hypot(x2 - x1, y2 - y1),
    bend = wob(Math.min(2.4, len * 0.025))
  const nx = -(y2 - y1) / (len || 1),
    ny = (x2 - x1) / (len || 1)
  return `M${f(x1 + wob(0.6))} ${f(y1 + wob(0.6))}Q${f((x1 + x2) / 2 + nx * bend)} ${f((y1 + y2) / 2 + ny * bend)} ${f(x2 + wob(0.8))} ${f(y2 + wob(0.8))}`
}
const poly = (...p) => p.slice(1).map((q, i) => line(...p[i], ...q)).join("")
const rect = (x, y, w, h) =>
  line(x - 0.6, y, x + w + 0.8, y) + line(x + w, y - 0.5, x + w, y + h + 0.6) +
  line(x + w + 0.5, y + h, x - 0.7, y + h) + line(x, y + h + 0.4, x, y - 0.6)
const oval = (cx, cy, rx, ry = rx) => {
  // 起笔和收笔错开一点，像手画的圈
  let d = ""
  const from = -1.9 + wob(0.3)
  for (let i = 0; i <= 14; i++) {
    const a = from + (i / 14) * 6.55,
      k = 1 + (i / 14 - 0.5) * 0.045 + wob(0.012)
    d += `${i ? (i === 1 ? "R" : " ") : "M"}${f(cx + rx * k * Math.cos(a))} ${f(cy + ry * k * Math.sin(a))}`
  }
  return smooth(d)
}
// 三个点画成一笔弧线，正好经过中间那个点
const bow = (a, m, b) =>
  `M${a.join(" ")}Q${f(2 * m[0] - (a[0] + b[0]) / 2)} ${f(2 * m[1] - (a[1] + b[1]) / 2)} ${b.join(" ")}`
// 把一串点连成顺滑的曲线
function smooth(d) {
  const p = d.replace(/[MR]/g, " ").trim().split(/\s+/).map(Number)
  const pts = []
  for (let i = 0; i < p.length; i += 2) pts.push([p[i], p[i + 1]])
  let out = `M${pts[0].join(" ")}`
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)]
    out += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${c.join(" ")}`
  }
  return out
}
const curve = (...pts) =>
  pts.length === 3 ? bow(...pts) : smooth(pts.map((q) => q.join(" ")).join(" "))
const arrow = (...pts) => {
  const [ax, ay] = pts.at(-2), [bx, by] = pts.at(-1),
    a = Math.atan2(by - ay, bx - ax)
  const tip = (t) => [bx - 9 * Math.cos(a + t), by - 9 * Math.sin(a + t)]
  return curve(...pts) + line(...tip(0.5), bx, by) + line(bx, by, ...tip(-0.55))
}

// 一张图 = 色块（先铺）+ 墨线（后画）+ 文字。k 是第几笔，决定画出来的先后
export function drawing(w, h, make, cls = "") {
  let k = 0
  const parts = []
  const pen = {
    ink: (d, c = "") => parts.push(`<path class="sk-ink ${c}" pathLength="1" style="--k:${k++}" d="${d}"/>`),
    // 棋子：黑子实心、白子空心，深色模式下也不反过来
    solid: (d) => parts.push(`<path class="sk-stone black" style="--k:${k++}" d="${d}"/>`),
    paper: (d) => parts.push(`<path class="sk-stone white" style="--k:${k++}" d="${d}"/>`),
    wash: (d, c = "a") => parts.push(`<path class="sk-wash ${c}" style="--k:${k}" d="${d}"/>`),
    text: (x, y, s, c = "") => parts.push(`<text class="${c}" x="${x}" y="${y}" style="--k:${k}">${s}</text>`),
    open: (c) => parts.push(`<g class="${c}">`),
    close: () => parts.push("</g>"),
  }
  make(pen)
  return `<svg class="sk ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${parts.join("")}</svg>`
}
const block = (x, y, w, h) => `M${x} ${y + 1}L${x + w} ${y - 1}L${x + w + 1} ${y + h}L${x - 1} ${y + h + 1}Z`
const disc = (x, y, r, s = r) => `M${x - r} ${y}a${r} ${s} 0 1 0 ${2 * r} 0a${r} ${s} 0 1 0 ${-2 * r} 0Z`

// ---------- 十章的小图（88 × 64） ----------
const chapterArt = [
  // 1 认识智能体：一个会自己转圈的小家伙
  (p) => {
    p.wash(block(31, 23, 28, 22), "b")
    p.ink(rect(29, 20, 28, 22))
    p.ink(oval(38, 30, 1.8) + oval(48, 30, 1.8))
    p.ink(curve([38, 36], [43, 38.5], [48, 36]))
    p.ink(line(43, 20, 43, 14) + oval(43, 12, 2))
    p.ink(arrow([20, 46], [12, 32], [18, 14], [30, 6]), "sk-a")
    p.ink(arrow([67, 14], [76, 30], [70, 48], [56, 56]), "sk-a")
  },
  // 2 工具与执行：工具箱
  (p) => {
    p.wash(block(18, 33, 54, 22), "a")
    p.ink(rect(16, 30, 54, 24))
    p.ink(line(16, 39, 70, 39))
    p.ink(rect(39, 36, 8, 7))
    p.ink(poly([33, 30], [33, 22], [53, 22], [53, 30]))
    p.ink(line(25, 29, 19, 10) + curve([14, 11], [15, 5], [20, 9], [24, 3], [25, 9], [19, 11]), "sk-b")
    p.ink(line(62, 29, 66, 14) + poly([62, 13], [64, 5], [72, 7], [70, 15], [62, 13]), "sk-b")
  },
  // 3 理解上下文：一叠消息
  (p) => {
    p.wash(block(24, 24, 46, 18), "b")
    p.ink(rect(14, 6, 44, 14))
    p.ink(line(20, 13, 46, 13))
    p.ink(rect(22, 24, 48, 17))
    p.ink(line(28, 30, 62, 30) + line(28, 36, 50, 36))
    p.ink(rect(14, 45, 44, 13), "sk-a")
    p.ink(line(20, 52, 40, 52), "sk-a")
  },
  // 4 知识与记忆：翻开的书
  (p) => {
    p.wash("M44 18Q30 10 12 15V50Q30 46 44 54Z", "a")
    p.ink(curve([44, 17], [30, 10], [12, 14]) + line(12, 14, 12, 50) + curve([12, 50], [30, 46], [44, 54]))
    p.ink(curve([44, 17], [58, 10], [76, 14]) + line(76, 14, 76, 50) + curve([76, 50], [58, 46], [44, 54]))
    p.ink(line(44, 17, 44, 54))
    p.ink(line(20, 23, 36, 25) + line(20, 31, 36, 33) + line(20, 39, 32, 40))
    p.ink(line(52, 25, 68, 23) + line(52, 33, 64, 31), "sk-b")
  },
  // 5 智能体记忆：带抽屉的柜子
  (p) => {
    p.wash(block(24, 24, 40, 17), "b")
    p.ink(rect(23, 6, 40, 52))
    p.ink(line(23, 23, 63, 23) + line(23, 41, 63, 41))
    p.ink(line(39, 14, 47, 14) + line(39, 50, 47, 50))
    p.ink(poly([19, 27], [19, 45], [59, 45], [59, 27], [19, 27]), "sk-a")
    p.ink(line(34, 36, 43, 36), "sk-a")
  },
  // 6 多智能体协作：三个人连成一张网
  (p) => {
    p.wash(disc(44, 15, 9), "a")
    p.ink(oval(44, 14, 9))
    p.ink(oval(18, 46, 9))
    p.ink(oval(70, 46, 9))
    p.ink(line(38, 23, 25, 37) + line(50, 23, 63, 37) + line(29, 47, 59, 47), "sk-b")
    p.ink(oval(41, 13, 1) + oval(47, 13, 1) + oval(15, 45, 1) + oval(21, 45, 1) + oval(67, 45, 1) + oval(73, 45, 1))
  },
  // 7 自进化智能体：长出新叶
  (p) => {
    p.wash("M45 34Q60 34 66 16Q48 14 45 34Z", "b")
    p.ink(curve([44, 56], [43, 42], [45, 26], [43, 14]))
    p.ink(curve([45, 34], [60, 33], [66, 16], [50, 18], [45, 34]), "sk-b")
    p.ink(curve([44, 44], [28, 43], [21, 27], [37, 29], [44, 44]))
    p.ink(curve([43, 14], [36, 9], [42, 2], [48, 8], [43, 14]), "sk-a")
    p.ink(line(26, 57, 62, 57))
  },
  // 8 Agentic RL：靶子
  (p) => {
    p.wash(disc(40, 33, 14), "a")
    p.ink(oval(40, 33, 25))
    p.ink(oval(40, 33, 15))
    p.ink(oval(40, 33, 5))
    p.ink(line(41, 32, 72, 8), "sk-b")
    p.ink(poly([72, 8], [73, 2], [80, 0]) + poly([72, 8], [78, 9], [84, 4]), "sk-b")
  },
  // 9 具身智能体：机械臂
  (p) => {
    p.wash(block(16, 49, 26, 8), "b")
    p.ink(rect(15, 47, 26, 10))
    p.ink(line(28, 47, 26, 26) + oval(26, 23, 4))
    p.ink(line(30, 21, 54, 13) + oval(57, 12, 4))
    p.ink(line(58, 16, 62, 29))
    p.ink(poly([54, 38], [55, 31], [68, 28], [71, 35]), "sk-a")
    p.ink(oval(63, 48, 8, 8), "sk-b")
  },
  // 10 Agent Infra：机柜
  (p) => {
    p.wash(block(26, 25, 36, 14), "a")
    p.ink(rect(24, 7, 38, 14) + rect(24, 24, 38, 14) + rect(24, 41, 38, 14))
    p.ink(oval(31, 14, 1.6) + oval(31, 31, 1.6) + oval(31, 48, 1.6), "sk-b")
    p.ink(line(40, 14, 55, 14) + line(40, 31, 55, 31) + line(40, 48, 55, 48))
    p.ink(curve([62, 14], [74, 18], [70, 32], [78, 44]), "sk-a")
  },
]

// ---------- 其他三门课的小图（88 × 64）：按目录里分组的先后对应 ----------
const labArt = {
  papers: [
    // 读论文：一叠论文，最上面那篇划了一行，旁边一个还空着的圈
    (p) => {
      p.ink(line(21, 10, 21, 5) + line(21, 5, 60, 5) + line(60, 5, 60, 51) + line(60, 51, 54, 51))
      p.wash(block(17, 26, 28, 9), "b")
      p.ink(rect(12, 11, 40, 48))
      p.ink(line(18, 20, 44, 20) + line(18, 40, 45, 40) + line(18, 48, 36, 48))
      p.ink(line(18, 31, 44, 31), "sk-b")
      p.ink("M82 30A11 11 0 1 1 74 20", "sk-a")
      p.text(71, 36, "?")
    },
  ],
  "agentic-rl": [
    // 基础与 GRPO：同一题的几个回答，和平均线比高低
    (p) => {
      p.wash(block(35, 13, 10, 41), "a")
      p.ink(rect(16, 32, 10, 22) + rect(34, 12, 10, 42) + rect(52, 38, 10, 16) + rect(68, 24, 9, 30))
      p.ink(line(8, 55, 82, 55))
      p.ink(line(8, 30, 15, 30) + line(21, 30, 29, 30) + line(35, 30, 43, 30) + line(49, 30, 57, 30) + line(63, 30, 71, 30) + line(76, 30, 83, 30), "sk-b")
    },
    // 视觉、分类与蒸馏：一只看图的眼睛
    (p) => {
      p.wash(disc(43, 32, 12), "b")
      p.ink(curve([8, 33], [25, 13], [44, 10], [62, 14], [80, 32]) + curve([8, 33], [25, 49], [44, 54], [63, 50], [80, 32]))
      p.ink(oval(43, 32, 13), "sk-a")
      p.ink(oval(43, 32, 4))
      p.ink(line(20, 14, 15, 6) + line(43, 7, 43, 0) + line(66, 13, 72, 6))
    },
    // 策略优化与自蒸馏：三个可以拧的旋钮
    (p) => {
      p.wash(block(8, 9, 74, 47), "a")
      p.ink(rect(6, 7, 74, 48))
      p.ink(oval(20, 27, 8) + oval(43, 27, 8) + oval(66, 27, 8))
      p.ink(line(20, 27, 15, 21) + line(43, 27, 44, 19) + line(66, 27, 72, 22), "sk-b sk-bold")
      p.ink(line(14, 44, 27, 44) + line(37, 44, 50, 44) + line(60, 44, 73, 44))
    },
    // 搜索、工具与环境：放大镜照着一行字
    (p) => {
      p.wash(disc(36, 27, 17), "b")
      p.ink(line(4, 16, 16, 16) + line(4, 27, 14, 27) + line(4, 38, 17, 38) + line(56, 16, 74, 16) + line(58, 27, 82, 27))
      p.ink(oval(36, 26, 19))
      p.ink(line(26, 22, 45, 22) + line(26, 31, 40, 31), "sk-a")
      p.ink(line(50, 40, 70, 59), "sk-b sk-bold")
    },
    // 多任务实战：爬到山顶插旗
    (p) => {
      p.wash("M12 57L40 20L70 57Z", "a")
      p.ink(poly([6, 57], [24, 34], [31, 40], [48, 16], [80, 57]))
      p.ink(line(2, 58, 84, 58))
      p.ink(line(48, 16, 48, 1) + poly([48, 2], [66, 6], [48, 11]), "sk-b")
      p.ink(line(41, 27, 46, 30) + line(46, 30, 50, 25) + line(50, 25, 55, 29))
    },
  ],
  "ai-infra": [
    // 环境：一个终端窗口
    (p) => {
      p.wash(block(10, 9, 68, 10), "b")
      p.ink(rect(8, 7, 70, 48))
      p.ink(line(8, 18, 78, 18))
      p.ink(poly([18, 27], [26, 33], [18, 39]), "sk-a sk-bold")
      p.ink(line(32, 40, 48, 40), "sk-a sk-bold")
    },
    // 部署：把模型搬进电脑
    (p) => {
      p.wash(block(18, 28, 52, 24), "a")
      p.ink(rect(16, 25, 54, 28))
      p.ink(poly([16, 53], [6, 61], [80, 61], [70, 53]))
      p.ink(line(43, 2, 43, 36) + poly([34, 28], [43, 38], [52, 28]), "sk-b sk-bold")
    },
    // 微调：大矩阵旁边贴两条细的
    (p) => {
      p.wash(block(8, 14, 38, 38), "b")
      p.ink(rect(6, 12, 38, 38))
      p.ink(line(6, 25, 44, 25) + line(6, 38, 44, 38) + line(19, 12, 19, 50) + line(32, 12, 32, 50))
      p.ink(line(49, 31, 56, 31) + line(52.5, 27, 52.5, 35))
      p.ink(rect(61, 12, 7, 38) + rect(73, 12, 12, 7), "sk-a")
    },
    // Infra：一块带引脚的芯片
    (p) => {
      p.wash(block(33, 22, 22, 20), "a")
      p.ink(rect(22, 11, 42, 42))
      p.ink(rect(32, 21, 22, 22), "sk-a")
      for (const v of [19, 32, 45]) p.ink(line(10, v, 21, v) + line(65, v, 76, v))
      for (const v of [31, 43, 55]) p.ink(line(v, 1, v, 10) + line(v, 54, v, 63))
    },
    // 参考：路口的指示牌
    (p) => {
      p.wash(block(22, 9, 42, 12), "b")
      p.ink(line(43, 2, 43, 7) + line(43, 21, 43, 27) + line(43, 41, 43, 61))
      p.ink(poly([20, 7], [62, 7], [71, 14], [62, 21], [20, 21], [20, 7]))
      p.ink(poly([66, 27], [26, 27], [17, 34], [26, 41], [66, 41], [66, 27]), "sk-a")
      p.ink(line(32, 61, 55, 61))
    },
    // AMD YES：一叠做好的项目，最上面一张画了星
    (p) => {
      p.wash(block(28, 20, 40, 34), "a")
      p.ink(poly([20, 40], [12, 40], [12, 4], [54, 4], [54, 9]))
      p.ink(poly([26, 48], [19, 48], [19, 11], [61, 11], [61, 17]))
      p.ink(rect(27, 18, 42, 38))
      p.ink(poly([48, 25], [51.5, 33], [60, 34], [53.5, 39.5], [55.5, 48], [48, 43.5], [40.5, 48], [42.5, 39.5], [36, 34], [44.5, 33], [48, 25]), "sk-b")
    },
  ],
  "ai-books": [
    // 01 第2版教材：一层层推导的网络
    (p) => {
      p.wash(disc(46, 46, 6), "a")
      for (const [a, b] of [[15, 27], [32, 27], [49, 27], [15, 44], [32, 44], [49, 44]]) p.ink(line(21, a, 38, b === 27 ? 21 : 43))
      p.ink(line(50, 21, 67, 31) + line(50, 43, 67, 33))
      p.ink(oval(15, 14, 6) + oval(15, 32, 6) + oval(15, 50, 6))
      p.ink(oval(44, 20, 6) + oval(44, 44, 6), "sk-a")
      p.ink(oval(73, 32, 6), "sk-b")
    },
    // 02 通识版：灯泡亮了
    (p) => {
      p.wash(disc(44, 26, 15), "b")
      p.ink(curve([37, 45], [33, 36], [27, 26], [33, 13], [44, 9], [55, 13], [61, 26], [55, 36], [51, 45]))
      p.ink(line(37, 45, 51, 45) + line(38, 51, 50, 51) + line(41, 57, 47, 57))
      p.ink(curve([38, 28], [42, 33], [44, 27], [47, 33], [50, 28]), "sk-a")
      p.ink(line(14, 26, 21, 26) + line(67, 26, 74, 26) + line(20, 7, 25, 11) + line(68, 7, 63, 11) + line(44, 0, 44, 3), "sk-b")
    },
    // 03 案例与实践：试验用的烧瓶
    (p) => {
      p.wash("M29 41L59 41L68 57H20Z", "a")
      p.ink(line(35, 5, 53, 5))
      p.ink(poly([38, 5], [38, 24], [18, 57], [70, 57], [50, 24], [50, 5]))
      p.ink(curve([28, 41], [36, 38], [44, 42], [52, 38], [60, 41]), "sk-a")
      p.ink(oval(38, 49, 2.4) + oval(50, 47, 1.8) + oval(45, 32, 1.8), "sk-b")
    },
    // 04 大模型与智能体：一来一回的对话
    (p) => {
      p.wash(block(10, 7, 44, 24), "b")
      p.ink(poly([8, 5], [52, 5], [52, 29], [26, 29], [17, 38], [18, 29], [8, 29], [8, 5]))
      p.ink(line(16, 13, 44, 13) + line(16, 21, 36, 21))
      p.ink(poly([36, 36], [36, 53], [66, 53], [74, 61], [73, 53], [80, 53], [80, 22], [58, 22]), "sk-a")
      p.ink(line(45, 44, 71, 44) + line(60, 34, 71, 34), "sk-a")
    },
    // 05 深入理解 AI Infra：斜坡撞上天花板，算力和带宽谁先到顶
    (p) => {
      p.wash("M12 54L40 20H78V54Z", "a")
      p.ink(line(11, 4, 11, 55) + line(11, 55, 82, 55))
      p.ink(line(14, 51, 40, 19) + line(40, 19, 80, 19), "sk-bold")
      p.ink(oval(28, 42, 2.4) + oval(48, 28, 2.4) + oval(66, 24, 2.4), "sk-b")
      p.ink(line(40, 24, 40, 30) + line(40, 36, 40, 42) + line(40, 47, 40, 52), "sk-a")
    },
    // 06 深入理解 AI Agent：干完一件，回头勾一件
    (p) => {
      p.wash(block(20, 10, 36, 46), "b")
      p.ink(rect(18, 8, 38, 49))
      p.ink(rect(29, 3, 16, 9))
      p.ink(poly([24, 23], [27, 26], [32, 19]) + poly([24, 36], [27, 39], [32, 32]), "sk-a sk-bold")
      p.ink(line(37, 24, 50, 24) + line(37, 37, 50, 37) + line(37, 49, 50, 49))
      p.ink(arrow([63, 48], [78, 40], [76, 22], [62, 18]), "sk-b")
    },
  ],
}

// ---------- 翻卡复习的配图（380 × 210）：名字对应 night-review.js 里每张卡片的 scene ----------
// 图画的是题目，不提前说出答案。
const node = (p, i, x, y, w, h, label) => {
  p.open("sk-node")
  p.wash(block(x + 5, y + 5, w, h), i % 2 ? "a" : "b")
  p.ink(rect(x, y, w, h))
  p.text(x + w / 2, y + h / 2 + 6, label)
  p.close()
}
const scenes = {
  // 智能体循环：四步轮流亮起
  "agent-loop": (p) => {
    node(p, 0, 34, 22, 112, 48, "模型判断")
    p.ink(arrow([154, 40], [186, 30], [222, 42]))
    node(p, 1, 230, 26, 112, 48, "调用工具")
    p.ink(arrow([292, 84], [302, 108], [292, 132]))
    node(p, 2, 226, 140, 112, 48, "写回结果")
    p.ink(arrow([218, 168], [186, 178], [154, 166]))
    node(p, 3, 36, 138, 112, 48, "完成了吗")
    p.ink(arrow([84, 130], [74, 104], [86, 80]))
  },
  // 登记表：拿着名字查表，找到函数
  "tool-registry": (p) => {
    p.ink(poly([18, 72], [18, 122], [96, 122], [96, 72], [18, 72]))
    p.text(57, 103, "查天气")
    p.ink(arrow([104, 98], [122, 92], [140, 98]), "sk-a")
    p.wash(block(152, 84, 108, 28), "a")
    p.ink(rect(148, 34, 112, 134))
    p.ink(line(148, 62, 260, 62) + line(148, 82, 260, 82) + line(148, 114, 260, 114) + line(148, 141, 260, 141))
    p.text(204, 54, "登记表", "sk-strong")
    p.text(204, 104, "查天气")
    p.text(204, 133, "读文件", "sk-soft")
    p.text(204, 160, "搜网页", "sk-soft")
    p.ink(arrow([268, 98], [286, 92], [302, 98]), "sk-a")
    p.wash(disc(338, 100, 27), "b")
    p.ink(oval(336, 98, 28))
    p.text(336, 104, "函数")
  },
  // 幂等：同一把钥匙寄两次，只开一单
  "idempotency": (p) => {
    for (const [y, t] of [[26, "第 1 次"], [122, "重试"]]) {
      p.ink(rect(20, y, 104, 58))
      p.ink(poly([20, y], [72, y + 30], [124, y]))
      p.text(72, y + 50, t)
      p.ink(oval(140, y + 30, 6) + line(146, y + 30, 164, y + 30) + line(158, y + 30, 158, y + 37), "sk-a")
    }
    p.ink(arrow([174, 58], [206, 70], [230, 92]))
    p.ink(arrow([174, 152], [206, 140], [230, 118]))
    p.wash(block(246, 74, 104, 68), "b")
    p.ink(rect(242, 70, 104, 68))
    p.ink(line(242, 88, 346, 88) + line(294, 70, 294, 88))
    p.text(294, 120, "只有 1 单", "sk-strong")
  },
  // 参数规则：格式对了，城市却不存在
  "json-schema": (p) => {
    p.ink(poly([46, 22], [270, 18], [274, 188], [42, 190], [46, 22]))
    p.text(66, 56, "城市", "sk-start sk-soft")
    p.wash(block(120, 38, 122, 28), "b")
    p.ink(line(118, 66, 246, 66))
    p.text(182, 58, "亚特兰蒂斯")
    p.text(66, 112, "格式检查", "sk-start")
    p.ink(poly([202, 106], [212, 117], [234, 92]), "sk-b sk-bold")
    p.text(66, 160, "真的存在吗", "sk-start")
    p.ink(line(206, 142, 230, 166) + line(230, 142, 206, 166), "sk-a sk-bold")
    p.ink(arrow([340, 92], [330, 128], [286, 152]), "sk-a")
    p.text(330, 80, "还要再查", "sk-note")
  },
  // 工作流走固定路线，智能体边走边选
  "workflow-agent": (p) => {
    p.text(20, 34, "工作流", "sk-start sk-strong")
    for (const x of [96, 190, 284]) p.ink(rect(x, 14, 54, 32))
    p.ink(arrow([154, 30], [170, 28], [184, 30]) + arrow([248, 30], [264, 32], [278, 30]))
    p.text(20, 136, "智能体", "sk-start sk-strong")
    p.wash(disc(125, 134, 24), "a")
    p.ink(oval(122, 131, 25))
    p.text(122, 138, "判断")
    p.ink(arrow([148, 118], [186, 92], [232, 88]), "sk-b")
    p.ink(arrow([150, 132], [190, 134], [232, 132]), "sk-b")
    p.ink(arrow([146, 146], [186, 172], [232, 178]), "sk-b")
    for (const [y, t] of [[74, "搜索"], [118, "读文件"], [164, "问用户"]]) {
      p.ink(rect(240, y, 98, 30))
      p.text(289, y + 21, t)
    }
  },
  // 回读：写进去，再拿出来对一遍
  "read-back": (p) => {
    node(p, 1, 20, 72, 90, 62, "想保存的")
    p.ink(arrow([118, 88], [150, 74], [180, 86]))
    p.text(150, 62, "写入", "sk-note")
    p.wash("M199 52H262L292 70V174H198Z", "b")
    p.ink(poly([192, 44], [262, 42], [284, 62], [286, 166], [192, 168], [192, 44]))
    p.ink(poly([262, 42], [262, 62], [284, 62]))
    p.ink(line(206, 84, 268, 84) + line(206, 104, 270, 104) + line(206, 124, 252, 124))
    p.ink(oval(300, 130, 26), "sk-a sk-bold")
    p.ink(line(320, 148, 346, 176), "sk-a sk-bold")
    p.ink(arrow([184, 142], [150, 158], [118, 142]))
    p.text(150, 178, "回读核对", "sk-note")
  },
  // 任务状态：新要求埋在一长串对话里
  "latest-limit": (p) => {
    p.ink(rect(20, 14, 98, 32))
    p.text(69, 36, "8 公里", "sk-soft")
    p.ink(line(24, 62, 128, 62) + line(24, 77, 98, 77))
    p.wash(block(76, 94, 104, 34), "a")
    p.ink(rect(72, 91, 104, 34), "sk-a")
    p.text(124, 114, "5 公里", "sk-strong")
    p.ink(line(24, 144, 132, 144) + line(24, 159, 108, 159) + line(24, 174, 122, 174))
    p.ink(arrow([188, 106], [214, 94], [242, 100]), "sk-a")
    p.wash(block(262, 72, 76, 56), "b")
    p.ink(rect(258, 68, 76, 56))
    p.ink(oval(280, 92, 4) + oval(312, 92, 4))
    p.ink(curve([282, 108], [296, 113], [310, 108]))
    p.ink(line(296, 67, 296, 52) + oval(296, 46, 5))
    p.text(296, 156, "下一次调用", "sk-soft")
    p.text(296, 182, "还看得到吗？", "sk-note")
  },
  // 输入预算：窗口快满了，剩的一点也填上吗
  "window-full": (p) => {
    p.text(20, 40, "窗口 8,000 token", "sk-start sk-strong")
    p.ink(rect(18, 60, 336, 88), "sk-bold")
    ;[[28, 62, "指令", "b"], [98, 82, "历史", "a"], [188, 88, "工具结果", "b"]].forEach(([x, w, t, c]) => {
      p.wash(block(x + 4, 74, w, 66), c)
      p.ink(rect(x, 70, w, 68))
      p.text(x + w / 2, 110, t)
    })
    p.ink(arrow([316, 26], [328, 50], [318, 92]), "sk-a")
    p.text(268, 26, "再放一些", "sk-note")
    p.text(186, 184, "剩下的也填满？", "sk-note")
  },
  // 归档回读：长长的原文只剩开头一小块
  "preview-only": (p) => {
    p.wash(block(30, 18, 92, 55), "b")
    p.ink(rect(26, 14, 96, 180))
    for (let i = 0; i < 9; i++) p.ink(line(38, 30 + i * 18, i % 3 === 2 ? 88 : 110, 30 + i * 18))
    for (let x = 12; x < 136; x += 16) p.ink(line(x, 74, x + 9, 74), "sk-a")
    p.ink(arrow([134, 44], [168, 34], [202, 48]), "sk-a")
    p.wash(block(216, 42, 132, 60), "b")
    p.ink(rect(212, 38, 132, 60))
    p.text(278, 62, "预览")
    p.ink(line(228, 80, 300, 80) + oval(311, 81, 1) + oval(320, 81, 1) + oval(329, 81, 1))
    p.text(278, 144, "后面这些字", "sk-soft")
    p.text(278, 170, "去哪儿找？", "sk-note")
    p.ink(arrow([224, 152], [180, 160], [132, 140]))
  },
  // 前缀缓存：会变的那一格，放最前还是最后
  "prefix-order": (p) => {
    for (const [y, label, first] of [[34, "放开头", true], [108, "放末尾", false]]) {
      const x = first ? 84 : 314,
        rest = first ? 130 : 84
      p.text(18, y + 28, label, "sk-start")
      p.wash(block(rest + 3, y + 4, 228, 42), "b")
      p.ink(rect(rest, y, 228, 42))
      p.text(rest + 114, y + 28, "不变的资料")
      p.wash(block(x + 3, y + 4, 42, 42), "a")
      p.ink(rect(x, y, 42, 42), "sk-a")
      p.text(x + 21, y + 28, "变", "sk-strong")
    }
    p.text(220, 190, "哪种更省？", "sk-note")
  },
  // 片段回读：片段已经搜到了，还要回到原文吗
  "reread-source": (p) => {
    p.wash(block(24, 72, 118, 72), "a")
    p.ink(rect(20, 68, 118, 72), "sk-a")
    p.text(79, 94, "搜到的片段", "sk-strong")
    p.ink(line(34, 110, 124, 110) + line(34, 125, 102, 125))
    p.ink(arrow([148, 100], [184, 84], [222, 94]))
    p.text(184, 70, "还要回去？", "sk-note")
    p.wash(block(238, 82, 110, 38), "a")
    p.ink(rect(234, 14, 114, 182))
    p.text(291, 38, "原文", "sk-soft")
    for (let i = 0; i < 8; i++) p.ink(line(246, 56 + i * 17, i % 3 === 2 ? 314 : 336, 56 + i * 17))
  },
  // 词项检索：问的是杭州，前几名却是苏州
  "wrong-city": (p) => {
    p.ink(rect(20, 14, 252, 38))
    p.text(34, 39, "杭州大运河历史建筑", "sk-start sk-strong")
    p.ink(oval(244, 31, 8) + line(250, 37, 259, 45), "sk-a sk-bold")
    p.ink(arrow([146, 58], [140, 67], [146, 78]))
    ;[86, 126, 166].forEach((y, i) => {
      p.text(32, y + 20, String(i + 1), "sk-soft")
      p.wash(block(54, y + 3, 62, 28), "a")
      p.ink(rect(50, y, 62, 28))
      p.text(81, y + 20, "苏州")
      p.ink(line(126, y + 8, 264, y + 8) + line(126, y + 21, 224, y + 21))
    })
    p.text(324, 144, "杭州呢？", "sk-note")
  },
  // 撤回：最新的一条，能不能直接擦掉
  "delete-latest": (p) => {
    p.wash(block(28, 26, 204, 36), "b")
    p.ink(rect(24, 22, 204, 158))
    p.text(126, 50, "步行上限", "sk-strong")
    p.ink(line(24, 64, 228, 64) + line(24, 122, 228, 122))
    p.text(40, 100, "先说的", "sk-start sk-soft")
    p.text(166, 100, "3 公里")
    p.text(40, 158, "最新的", "sk-start sk-soft")
    p.text(166, 158, "2 公里")
    p.wash("M250 148L292 122L310 148L268 175Z", "a")
    p.ink(poly([247, 146], [290, 119], [308, 146], [265, 173], [247, 146]), "sk-a")
    p.ink(line(262, 137, 280, 163), "sk-a")
    p.ink(arrow([244, 166], [226, 172], [206, 166]))
    p.text(302, 98, "擦掉这条？", "sk-note")
  },
  // 持久记忆：库里已经改了，回答还是老样子
  "old-answer": (p) => {
    p.wash("M28 48H144V166Q86 186 28 166Z", "b")
    p.ink(oval(85, 46, 59, 13))
    p.ink(line(26, 48, 26, 164) + curve([26, 164], [85, 182], [144, 164]) + line(144, 48, 144, 164))
    p.text(85, 98, "茶文化", "sk-soft")
    p.ink(line(54, 93, 116, 91), "sk-a sk-bold")
    p.text(85, 138, "历史建筑", "sk-strong")
    p.ink(arrow([154, 126], [180, 116], [208, 128]))
    p.wash(block(224, 116, 72, 54), "b")
    p.ink(rect(220, 112, 72, 54))
    p.ink(oval(241, 134, 4) + oval(271, 134, 4))
    p.ink(line(246, 151, 266, 151))
    p.ink(line(256, 111, 256, 99) + oval(256, 93, 5))
    p.ink(poly([248, 18], [362, 18], [362, 60], [306, 60], [292, 78], [290, 60], [248, 60], [248, 18]))
    p.text(305, 45, "去喝茶吧")
    p.text(330, 192, "怎么没变？", "sk-note")
  },
  // 经验的出处：编号是真的，话说得对不对
  "true-source": (p) => {
    p.wash(block(28, 26, 186, 76), "b")
    p.ink(rect(24, 22, 186, 76))
    p.text(117, 54, "音量越大，", "sk-strong")
    p.text(117, 82, "功率越高", "sk-strong")
    p.ink(line(72, 99, 72, 124) + line(162, 99, 162, 124))
    p.wash(block(54, 128, 130, 34), "a")
    p.ink(rect(50, 124, 130, 34), "sk-a")
    p.text(104, 147, "出处 e006")
    p.ink(poly([152, 141], [159, 149], [172, 131]), "sk-b sk-bold")
    p.ink(rect(262, 62, 58, 92))
    p.ink(oval(291, 84, 11) + oval(291, 126, 18))
    p.ink(curve([334, 88], [344, 108], [334, 128]) + curve([346, 76], [361, 108], [346, 140]), "sk-a")
    p.text(292, 188, "真的吗？", "sk-note")
  },
  // 反馈：退回去，重写，又退回来
  "try-again": (p) => {
    p.wash(block(30, 64, 104, 88), "a")
    p.ink(rect(26, 60, 104, 88))
    p.text(78, 86, "核对程序", "sk-soft")
    p.ink(line(60, 102, 96, 134) + line(96, 102, 60, 134), "sk-a sk-bold")
    p.ink(arrow([140, 78], [186, 54], [236, 76]), "sk-a")
    p.text(186, 42, "退回：不对", "sk-soft")
    p.ink(arrow([236, 132], [188, 154], [140, 134]))
    p.text(188, 178, "第 7 次重写", "sk-soft")
    p.wash(block(252, 78, 78, 58), "b")
    p.ink(rect(248, 74, 78, 58))
    p.ink(oval(271, 98, 4) + oval(303, 98, 4))
    p.ink(line(276, 117, 298, 115))
    p.ink(line(287, 73, 287, 58) + oval(287, 52, 5))
    p.text(312, 164, "再来一次？", "sk-note")
  },
  // 版本回退：手册换回旧版，灯笼还挂着
  "rollback-lanterns": (p) => {
    p.wash(block(30, 20, 62, 72), "a")
    p.ink(rect(26, 16, 62, 72))
    p.ink(line(36, 16, 36, 88))
    p.text(63, 58, "v2", "sk-strong")
    p.ink(arrow([98, 52], [122, 42], [146, 52]), "sk-a")
    p.wash(block(158, 20, 62, 72), "b")
    p.ink(rect(154, 16, 62, 72))
    p.ink(line(164, 16, 164, 88))
    p.text(191, 58, "v1", "sk-strong")
    p.text(258, 58, "换回来了", "sk-start sk-soft")
    p.ink(curve([24, 118], [146, 136], [268, 118]))
    for (const [x, y] of [[62, 125], [118, 130], [174, 130], [230, 125]]) {
      p.ink(line(x, y, x, y + 9))
      p.wash(block(x - 13, y + 11, 30, 32), "a")
      p.ink(rect(x - 15, y + 9, 30, 32), "sk-a")
      p.ink(line(x, y + 42, x, y + 52))
    }
    p.text(318, 162, "要撤吗？", "sk-note")
  },
  // 更新收益：新手册一次就过，能说明什么
  "new-handbook": (p) => {
    p.wash(block(32, 48, 92, 104), "a")
    p.ink(rect(28, 44, 92, 104))
    p.ink(line(42, 44, 42, 148))
    p.text(81, 82, "新手册", "sk-strong")
    p.ink(line(54, 98, 108, 98) + line(54, 114, 98, 114) + line(54, 130, 104, 130))
    p.ink(arrow([130, 94], [164, 80], [198, 92]))
    p.wash(block(212, 60, 132, 78), "b")
    p.ink(rect(208, 56, 132, 78))
    p.text(256, 92, "河岸活动", "sk-soft")
    p.text(256, 118, "一次通过")
    p.ink(poly([300, 98], [310, 110], [330, 80]), "sk-b sk-bold")
    p.text(272, 178, "变好了吗？", "sk-note")
  },
  // 临场纠错：这次改对了，下次还会不会
  "fixed-or-learned": (p) => {
    p.wash(block(28, 26, 176, 146), "b")
    p.ink(rect(24, 22, 176, 146))
    p.ink(line(24, 48, 200, 48))
    p.text(112, 41, "这次对话", "sk-soft")
    p.text(44, 84, "列错了", "sk-start")
    p.ink(line(150, 70, 172, 90) + line(172, 70, 150, 90), "sk-a sk-bold")
    p.ink(line(40, 104, 184, 104))
    p.text(44, 140, "改对了", "sk-start sk-strong")
    p.ink(poly([148, 134], [158, 146], [178, 122]), "sk-b sk-bold")
    p.ink(arrow([208, 100], [228, 88], [248, 96]))
    p.wash(block(264, 72, 76, 56), "a")
    p.ink(rect(260, 68, 76, 56))
    p.ink(oval(282, 92, 4) + oval(314, 92, 4))
    p.ink(line(288, 110, 308, 109))
    p.ink(line(298, 67, 298, 53) + oval(298, 47, 5))
    p.text(300, 158, "下次还会吗？", "sk-note")
  },
  // 损失掩码：中间那个数是计算器写的
  "whose-number": (p) => {
    p.wash(block(154, 22, 74, 80), "a")
    p.ink(rect(150, 18, 74, 80), "sk-a")
    p.ink(rect(158, 26, 58, 20), "sk-a")
    p.text(187, 42, "134.4")
    for (const y of [60, 76]) for (const x of [168, 187, 206]) p.ink(oval(x, y, 4.5), "sk-a")
    p.ink(arrow([187, 104], [190, 114], [187, 124]), "sk-a")
    for (const [x, w, label, own] of [[24, 104, "列式", true], [142, 90, "134.4", false], [246, 104, "答案", true]]) {
      p.wash(block(x + 4, 134, w, 34), own ? "b" : "a")
      p.ink(rect(x, 130, w, 34), own ? "" : "sk-a")
      p.text(x + w / 2, 153, label, own ? "sk-strong" : "")
    }
    p.text(76, 188, "模型写的", "sk-soft")
    p.text(298, 188, "模型写的", "sk-soft")
    p.text(187, 190, "这个呢？", "sk-note")
  },
  // 信用分配：办成了，中间多绕了一步
  "credit-steps": (p) => {
    const spots = [[24, 116, "查订单"], [102, 92, "又查一遍"], [190, 68, "写草稿"], [268, 44, "提交"]]
    spots.forEach(([x, y, label], i) => {
      const w = i === 1 ? 76 : 66
      p.wash(block(x + 3, y + 4, w, 36), i === 1 ? "a" : "b")
      p.ink(rect(x, y, w, 36), i === 1 ? "sk-a" : "")
      p.text(x + w / 2, y + 24, label, i === 1 ? "sk-strong" : "")
      p.ink(line(x + w / 2, y + 37, x + w / 2, 176))
    })
    p.ink(line(16, 176, 356, 176))
    p.ink(line(346, 176, 346, 22) + poly([346, 22], [372, 32], [346, 42]), "sk-b sk-bold")
    p.text(286, 26, "办成 +1", "sk-strong")
    p.text(140, 72, "也有功？", "sk-note")
  },
  // 过程奖励：问一次加一分，就一直问
  "ask-for-points": (p) => {
    p.wash(block(28, 96, 66, 52), "b")
    p.ink(rect(24, 92, 66, 52))
    p.ink(oval(43, 114, 4) + oval(71, 114, 4))
    p.ink(curve([46, 128], [57, 134], [68, 128]))
    p.ink(line(57, 91, 57, 77) + oval(57, 71, 5))
    for (const y of [18, 76, 134]) {
      p.ink(rect(116, y, 96, 38))
      p.ink(line(116, y + 16, 104, y + 24) + line(104, y + 24, 116, y + 28))
      p.text(164, y + 25, "退哪件？")
      p.wash(disc(244, y + 20, 15), "a")
      p.ink(oval(242, y + 19, 15), "sk-a")
      p.text(242, y + 25, "+1", "sk-strong")
    }
    p.ink(oval(322, 74, 20))
    p.ink(oval(315, 71, 1.6) + oval(329, 71, 1.6) + line(314, 84, 330, 82))
    p.ink(curve([292, 136], [322, 100], [352, 136]))
    p.text(322, 170, "还问？", "sk-note")
  },
  // GRPO：四个回答全对，分数一样高
  "grpo-tie": (p) => {
    p.text(20, 40, "同一道题，全答对", "sk-start sk-strong")
    p.ink(line(24, 172, 262, 172))
    for (const x of [38, 94, 150, 206]) {
      p.wash(block(x + 3, 84, 34, 87), "b")
      p.ink(rect(x, 81, 34, 90))
      p.ink(poly([x + 9, 126], [x + 15, 133], [x + 26, 116]), "sk-b sk-bold")
      p.text(x + 17, 194, "1 分")
    }
    for (let x = 24; x < 262; x += 21) p.ink(line(x, 78, x + 12, 78), "sk-a")
    p.text(306, 74, "平均分", "sk-note")
    p.text(318, 132, "优势 = ？", "sk-strong")
  },
  // ratio：新旧两根概率柱
  "policy-ratio": (p) => {
    p.ink(line(26, 172, 232, 172))
    p.wash(block(56, 104, 50, 68), "b")
    p.ink(rect(52, 102, 50, 69))
    p.wash(block(156, 70, 50, 102), "a")
    p.ink(rect(152, 68, 50, 103))
    p.text(77, 92, "0.2")
    p.text(177, 58, "0.3")
    p.text(77, 196, "旧策略", "sk-soft")
    p.text(177, 196, "新策略", "sk-soft")
    p.ink(arrow([108, 82], [126, 62], [146, 56]), "sk-a")
    p.text(306, 104, "概率变了", "sk-note")
    p.text(306, 134, "ratio = ？", "sk-strong")
  },
  // DAPO：全对、全错的两组被跳过
  "skip-group": (p) => {
    const ok = (x, y) => poly([x, y + 9], [x + 6, y + 15], [x + 17, y])
    const no = (x, y) => line(x, y, x + 14, y + 15) + line(x + 14, y, x, y + 15)
    ;[[20, [1, 1, 1, 1]], [82, [0, 0, 0, 0]], [144, [1, 0, 0, 1]]].forEach(([y, g], i) => {
      if (i === 2) p.wash(block(26, y + 3, 176, 42), "b")
      p.ink(rect(22, y, 178, 44))
      g.forEach((v, j) => p.ink(v ? ok(42 + j * 40, y + 14) : no(42 + j * 40, y + 14), v ? "sk-b sk-bold" : "sk-a sk-bold"))
    })
    p.ink(arrow([350, 26], [300, 50], [282, 110], [212, 166]))
    p.text(258, 40, "跳过", "sk-note")
    p.text(258, 100, "跳过", "sk-note")
    p.text(300, 184, "拿去训练")
  },
  // GSPO：一个一个比，还是整句一起比
  "token-or-sequence": (p) => {
    p.text(20, 36, "一条回答", "sk-start sk-strong")
    for (let i = 0; i < 7; i++) {
      if (i % 2) p.wash(block(23 + i * 48, 56, 40, 34), "b")
      p.ink(rect(20 + i * 48, 53, 40, 34))
      p.ink(line(40 + i * 48, 92, 40 + i * 48, 104))
      p.text(40 + i * 48, 122, "比", "sk-soft")
    }
    p.ink(curve([22, 138], [28, 150], [60, 150]) + line(60, 150, 176, 150) + line(200, 150, 318, 150) + curve([318, 150], [348, 150], [354, 138]) + poly([176, 150], [188, 160], [200, 150]), "sk-a")
    p.text(188, 188, "按哪个单位算概率比？", "sk-note")
  },
  // Search-R1：回答里夹着一段搜来的文字
  "search-mask": (p) => {
    p.ink(rect(20, 14, 214, 180))
    p.ink(line(38, 38, 214, 38) + line(38, 56, 178, 56))
    p.wash(block(36, 76, 184, 54), "a")
    p.ink(rect(34, 74, 184, 54), "sk-a")
    p.text(126, 107, "搜索返回的文字")
    p.ink(line(38, 150, 214, 150) + line(38, 170, 150, 170))
    p.ink(oval(292, 72, 26))
    p.ink(line(310, 91, 332, 116), "sk-bold")
    p.ink(arrow([262, 84], [246, 92], [228, 98]), "sk-b")
    p.text(302, 152, "这段算不算", "sk-note")
    p.text(302, 176, "进损失？", "sk-note")
  },
  // ReTool：写代码 → 沙箱运行 → 然后呢
  "code-sandbox": (p) => {
    p.ink(rect(18, 42, 118, 108))
    p.ink(line(32, 64, 92, 64) + line(44, 84, 118, 84) + line(44, 104, 104, 104) + line(32, 126, 80, 126))
    p.text(77, 178, "写一段代码")
    p.ink(arrow([144, 92], [160, 84], [178, 90]), "sk-a")
    p.wash("M190 74L238 52L286 74V130L238 154L190 130Z", "b")
    p.ink(poly([188, 72], [236, 50], [284, 72], [284, 128], [236, 152], [188, 128], [188, 72]))
    p.ink(poly([188, 72], [236, 94], [284, 72]) + line(236, 94, 236, 152))
    p.text(236, 178, "沙箱运行")
    p.ink(arrow([292, 98], [308, 90], [324, 96]), "sk-a")
    p.text(348, 106, "？", "sk-strong")
  },
  // LoRA：大权重旁边两条细矩阵
  "lora-size": (p) => {
    p.wash(block(26, 38, 128, 128), "b")
    p.ink(rect(22, 34, 128, 128))
    for (const v of [32, 64, 96]) p.ink(line(22, 34 + v, 150, 34 + v) + line(22 + v, 34, 22 + v, 162))
    p.text(86, 190, "1024 × 1024", "sk-soft")
    p.ink(line(172, 98, 194, 98) + line(183, 87, 183, 109))
    p.wash(block(217, 36, 14, 128), "a")
    p.ink(rect(214, 34, 14, 128), "sk-a")
    p.ink(oval(246, 98, 2))
    p.wash(block(265, 92, 96, 14), "a")
    p.ink(rect(262, 90, 96, 14), "sk-a")
    p.text(221, 190, "B", "sk-note")
    p.text(310, 130, "A", "sk-note")
    p.text(306, 60, "秩只有 8")
  },
  // 权重有多重：一张显卡的显存条
  "vram-weights": (p) => {
    p.ink(rect(20, 58, 220, 104))
    p.ink(oval(80, 110, 34) + oval(168, 110, 34))
    p.ink(curve([80, 110], [92, 92], [84, 80]) + curve([80, 110], [98, 122], [106, 114]) + curve([80, 110], [64, 124], [60, 110]), "sk-b")
    p.ink(curve([168, 110], [180, 92], [172, 80]) + curve([168, 110], [186, 122], [194, 114]) + curve([168, 110], [152, 124], [148, 110]), "sk-b")
    p.ink(line(36, 162, 36, 176) + line(36, 176, 130, 176) + line(130, 176, 130, 162))
    p.text(130, 38, "70 亿个 × 2 字节", "sk-strong")
    p.wash(block(290, 90, 44, 82), "a")
    p.ink(rect(288, 34, 46, 138))
    p.ink(line(288, 90, 334, 90), "sk-a sk-bold")
    p.text(311, 196, "占多少？", "sk-note")
  },
  // 梯度累积：四小叠合成一次更新
  "grad-accumulate": (p) => {
    for (let i = 0; i < 4; i++) {
      const x = 20 + i * 60
      for (let j = 0; j < 4; j++) p.ink(rect(x, 92 - j * 14, 42, 10))
      p.wash(block(x + 2, 52, 42, 10), i % 2 ? "a" : "b")
      p.text(x + 21, 130, "4 条")
    }
    p.ink(curve([22, 146], [30, 160], [60, 158]) + line(60, 158, 200, 158) + curve([200, 158], [232, 160], [240, 146]), "sk-a")
    p.ink(arrow([252, 96], [270, 86], [288, 94]), "sk-a")
    p.wash(disc(332, 96, 30), "b")
    p.ink(oval(330, 94, 31))
    p.text(330, 100, "更新")
    p.text(130, 190, "攒 4 次，等于一次读几条？", "sk-note")
  },
  // HIP 线程编号：第 2 块里的第 3 个
  "thread-index": (p) => {
    for (let b = 0; b < 3; b++) {
      const x = 20 + b * 118
      p.ink(rect(x, 62, 100, 74))
      p.ink(line(x, 99, x + 100, 99) + line(x + 25, 62, x + 25, 136) + line(x + 50, 62, x + 50, 136) + line(x + 75, 62, x + 75, 136))
      p.text(x + 50, 160, "块 " + b, b === 2 ? "sk-strong" : "sk-soft")
    }
    p.wash(block(332, 64, 23, 34), "a")
    p.ink(oval(343, 81, 19), "sk-a sk-bold")
    p.ink(arrow([298, 32], [326, 34], [340, 54]), "sk-a")
    p.text(222, 38, "块内第 3 个线程", "sk-note")
    p.text(188, 194, "全局编号是几？")
  },
  // NPU：笔记本上开着视频会议
  "laptop-npu": (p) => {
    p.ink(rect(46, 18, 210, 128))
    p.ink(poly([46, 146], [20, 176], [282, 176], [256, 146]))
    p.wash(block(62, 34, 180, 98), "b")
    p.ink(oval(150, 74, 19) + curve([112, 132], [122, 104], [150, 98], [178, 104], [190, 132]))
    p.ink(line(72, 50, 98, 50) + line(78, 66, 94, 66) + line(206, 50, 230, 50) + line(204, 66, 224, 66), "sk-b")
    p.ink(rect(302, 62, 46, 46), "sk-a")
    for (const v of [74, 85, 96]) p.ink(line(292, v, 301, v) + line(349, v, 358, v), "sk-a")
    p.text(325, 91, "NPU", "sk-note")
    p.ink(arrow([300, 122], [286, 134], [264, 130]), "sk-a")
  },
  // 部署前先量一量：模型搬不搬得进显存
  "fits-vram": (p) => {
    p.wash(block(26, 60, 108, 96), "a")
    p.ink(rect(22, 56, 108, 98))
    p.ink(line(22, 82, 130, 82))
    p.text(76, 126, "模型权重")
    p.ink(arrow([140, 104], [166, 94], [192, 102]), "sk-a")
    p.ink(poly([210, 40], [210, 164], [346, 164], [346, 40]), "sk-bold")
    for (const y of [64, 89, 114, 139]) p.ink(line(210, y, 222, y))
    p.text(280, 190, "显存")
    p.text(280, 92, "上下文？", "sk-note")
    p.text(280, 122, "并发请求？", "sk-note")
  },
  // √d：分数越大，Softmax 越只认一个
  "sqrt-d": (p) => {
    const bars = (x, hs, c) => {
      p.ink(line(x, 154, x + 146, 154))
      hs.forEach((h, i) => {
        p.wash(block(x + 10 + i * 34, 156 - h, 24, h), c)
        p.ink(rect(x + 8 + i * 34, 154 - h, 24, h))
      })
    }
    bars(22, [4, 100, 6, 3], "a")
    bars(214, [26, 58, 34, 20], "b")
    p.text(95, 34, "分数很大时", "sk-strong")
    p.text(287, 34, "除以 √d 后", "sk-strong")
    p.text(190, 192, "差在哪里？", "sk-note")
  },
  // LoRA 起步：B 全是 0，A 是随机数
  "lora-zero": (p) => {
    p.text(108, 34, "B", "sk-strong")
    p.text(268, 34, "A", "sk-strong")
    p.ink(rect(74, 46, 68, 112))
    p.ink(rect(196, 74, 144, 54))
    for (const y of [76, 108, 140]) p.text(92, y, "0") + p.text(124, y, "0")
    p.wash(block(200, 78, 140, 50), "b")
    p.ink(curve([210, 112], [222, 86], [236, 116], [252, 88], [266, 110], [282, 84], [298, 114], [314, 90], [328, 106]), "sk-b")
    p.ink(line(160, 92, 176, 108) + line(176, 92, 160, 108))
    p.text(208, 190, "第一步，谁先动？", "sk-note")
  },
  // GCN 叠到 8 层，准确率往下掉
  "deep-gcn": (p) => {
    for (let i = 0; i < 8; i++) p.ink(poly([22 + i * 7, 154 - i * 14], [74 + i * 7, 154 - i * 14], [98 + i * 7, 136 - i * 14], [46 + i * 7, 136 - i * 14], [22 + i * 7, 154 - i * 14]))
    p.text(66, 184, "8 层")
    p.ink(line(206, 24, 206, 158) + line(206, 158, 358, 158))
    p.ink(curve([214, 44], [246, 42], [278, 58], [310, 96], [344, 108]), "sk-a sk-bold")
    p.wash(disc(344, 108, 11), "a")
    p.text(346, 88, "50%", "sk-note")
    p.text(284, 186, "是过度平滑吗？", "sk-note")
  },
  // 长上下文：一长串词元，后面拖着一排柜子
  "long-kv": (p) => {
    p.text(20, 32, "128K 个词元", "sk-start sk-strong")
    for (let i = 0; i < 12; i++) p.ink(rect(20 + i * 28, 46, 20, 18))
    p.text(362, 60, "…")
    p.ink(arrow([186, 72], [190, 84], [186, 96]), "sk-a")
    for (let i = 0; i < 5; i++) {
      p.wash(block(23 + i * 46, 108, 34, 54), i % 2 ? "a" : "b")
      p.ink(rect(20 + i * 46, 104, 36, 58) + line(20 + i * 46, 133, 56 + i * 46, 133) + line(32 + i * 46, 118, 44 + i * 46, 118) + line(32 + i * 46, 147, 44 + i * 46, 147))
    }
    p.text(132, 190, "KV 缓存")
    p.ink(rect(284, 94, 74, 68), "sk-bold")
    p.text(321, 134, "80 GB")
    p.text(321, 190, "占多少？", "sk-note")
  },
  // 50 级台阶，每级 95%
  "fifty-steps": (p) => {
    const steps = []
    for (let i = 0; i <= 7; i++) steps.push([30 + i * 36, 172 - i * 17], [66 + i * 36, 172 - i * 17])
    p.wash("M30 174L66 172V155H102V138H138V121H174V104H210V87H246V70H282V53H318V174Z", "b")
    p.ink(poly(...steps))
    p.ink(line(318, 53, 318, 18) + poly([318, 18], [350, 25], [318, 34]), "sk-a sk-bold")
    p.text(48, 160, "95%")
    p.text(84, 143, "95%")
    p.text(120, 126, "95%")
    p.text(150, 48, "第 50 步还全对？", "sk-note")
    p.text(174, 200, "第 1 步到第 50 步", "sk-soft")
  },
  // DPO：损失曲线的起点
  "dpo-start": (p) => {
    p.ink(line(40, 20, 40, 170) + line(40, 170, 350, 170))
    p.text(66, 30, "损失", "sk-start sk-soft")
    p.text(322, 194, "训练步数", "sk-soft")
    p.ink(curve([44, 66], [90, 74], [140, 108], [210, 134], [340, 148]), "sk-b sk-bold")
    p.wash(disc(44, 66, 12), "a")
    p.ink(oval(44, 66, 11), "sk-a sk-bold")
    p.ink(arrow([170, 52], [118, 42], [64, 60]), "sk-a")
    p.text(246, 56, "为什么从 ln 2 开始？", "sk-note")
  },
}
export const sceneFor = (name) => drawing(380, 210, scenes[name] ?? scenes["agent-loop"], name === "agent-loop" ? "sk-loop" : "")

// 一门课（或一本书）目录里第 i 组的小图
export const thumbFor = (course, i) => (course === "how-agentic" ? chapterArt : labArt[course])?.[i]

export const underline = () =>
  `<svg class="sk sk-under" viewBox="0 0 260 14" preserveAspectRatio="none" aria-hidden="true"><path class="sk-ink sk-b" pathLength="1" style="--k:0" d="M3 9C40 4 78 5 118 7S212 10 257 5"/></svg>`
export { line, poly, rect, oval, curve, arrow, block, disc }
