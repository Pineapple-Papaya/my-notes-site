// 手绘图解：How-Agentic 栏目的插图和动效（样式在 night-sketch.css，说明见 DESIGN.md）。
// 所有图都是几个小函数画出来的线条：线略微抖动、收笔稍稍出头，像用签字笔画的。
// 图只做辅助，对读屏软件隐藏；「动态效果」关闭或系统要求减少动态效果时，直接显示画好的样子。
const $ = (s, p = document) => p.querySelector(s)
const all = (s, p = document) => [...p.querySelectorAll(s)]
const reduced = matchMedia("(prefers-reduced-motion: reduce)")

// ---------- 画笔 ----------
let seed = 1
const wob = (n = 1) => {
  seed = (seed * 16807) % 2147483647
  return ((seed / 2147483647) * 2 - 1) * n
}
const f = (n) => Math.round(n * 10) / 10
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
function drawing(w, h, make, cls = "") {
  let k = 0
  const parts = []
  const pen = {
    ink: (d, c = "") => parts.push(`<path class="sk-ink ${c}" pathLength="1" style="--k:${k++}" d="${d}"/>`),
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

// ---------- 翻卡复习里的六张图（380 × 210），按卡片对应的概念选 ----------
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
  "工作流与智能体": (p) => {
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
  "版本检查与回读": (p) => {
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
}
const sceneFor = (path = "") => {
  const name = Object.keys(scenes).find((k) => path.includes(k))
  return drawing(380, 210, scenes[name] || scenes["agent-loop"], name === "agent-loop" || !name ? "sk-loop" : "")
}

const underline = () =>
  `<svg class="sk sk-under" viewBox="0 0 260 14" preserveAspectRatio="none" aria-hidden="true"><path class="sk-ink sk-b" pathLength="1" style="--k:0" d="M3 9C40 4 78 5 118 7S212 10 257 5"/></svg>`

let quiet = () => false
const still = () => quiet() || reduced.matches

// 重新画一遍：去掉再加上 .sk-draw，动画从第一笔开始
function redraw(svg) {
  if (!svg || still()) return
  svg.classList.remove("sk-draw")
  void svg.getBoundingClientRect()
  svg.classList.add("sk-draw")
}

// ---------- 总思维导图 ----------
// 页面里已经是一份带链接的嵌套列表；这里补上连线、折叠按钮和「刚才读到」。
function mindMap(nav, { signal, last }) {
  const box = $(".m-in", nav)
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  svg.setAttribute("class", "sk m-lines")
  svg.setAttribute("aria-hidden", "true")
  box.prepend(svg)
  const rootNode = $(".m-root", nav)
  // 章名是链接，旁边另放一个折叠按钮；分组名本身没有链接，直接变成按钮
  const toggle = (li, host, open) => {
    const label = host.textContent, own = !host.href
    const b = document.createElement("button")
    b.type = "button"
    b.className = own ? host.className : "m-fold"
    own ? host.replaceWith(b) : host.after(b)
    const set = (on) => {
      li.classList.toggle("m-shut", !on)
      const n = all(":scope > ul a", li).length
      b.setAttribute("aria-expanded", String(on))
      b.setAttribute("aria-label", (on ? "收起" : "展开") + label)
      b.textContent = own ? (on ? label : `${label} ${n}`) : on ? "−" : n
    }
    set(open)
    b.addEventListener("click", () => {
      set(li.classList.contains("m-shut"))
      draw()
    }, { signal })
  }
  const narrow = box.clientWidth > 0 && box.clientWidth < 700
  const chapters = all(".m-ch", nav)
  chapters.forEach((ch, i) => {
    const name = $(".m-cn", ch)
    toggle(ch, name, i >= chapters.length - (narrow ? 1 : 3))
    all(".m-g", ch).forEach((g) => toggle(g, $(".m-gn", g), true))
  })
  // 刚才读过的那篇，圈出来
  const here = last && all("a", nav).find((a) => a.href.split("#")[0] === last.split("#")[0])
  if (here) {
    here.classList.add("m-here")
    here.title = "刚才读到这篇"
  }

  let edges = []
  function draw(first) {
    const o = box.getBoundingClientRect()
    if (!o.width) return
    svg.setAttribute("viewBox", `0 0 ${f(o.width)} ${f(o.height)}`)
    seed = 77
    edges = []
    const at = (el) => {
      const r = el.getBoundingClientRect()
      return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, y: (r.top + r.bottom) / 2 - o.top, x: (r.left + r.right) / 2 - o.left }
    }
    const link = (from, to, depth, kind, trunk = from) => {
      const a = at(from), b = at(to), t = at(trunk)
      let d
      if (depth < 2 && b.t > t.b && b.l > t.l && b.l < t.r) {
        // 窄屏：下一级排在下面，挂在一条竖线上
        const x = t.l + 14
        d = `M${f(x)} ${f(t.b)}L${f(x + wob(1.2))} ${f(b.y - 14)}Q${f(x)} ${f(b.y)} ${f(x + 14)} ${f(b.y)}L${f(b.l)} ${f(b.y)}`
      } else {
        const right = b.x > a.x
        const x1 = right ? a.r : a.l, x2 = right ? b.l - 3 : b.r + 3, m = (x1 + x2) / 2
        d = `M${f(x1)} ${f(a.y)}C${f(m + wob(3))} ${f(a.y + wob(2))} ${f(m + wob(3))} ${f(b.y + wob(1.5))} ${f(x2)} ${f(b.y)}`
      }
      edges.push({ from, to, d, depth, kind })
    }
    for (const ch of chapters) {
      const name = $(".m-cn", ch)
      link(rootNode, name, 0, "")
      if (ch.classList.contains("m-shut")) continue
      for (const g of all(".m-g", ch)) {
        const gn = $(".m-gn", g),
          kind = [...g.classList].find((c) => c !== "m-g" && c !== "m-shut")
        link(name.parentNode.querySelector(":scope > .m-fold") || name, gn, 1, kind, name)
        if (g.classList.contains("m-shut")) continue
        for (const li of all(":scope > ul > li", g)) link(gn, li, 2, kind)
      }
    }
    svg.innerHTML = edges
      .map((e) => `<path class="sk-ink ${e.kind} d${e.depth}" pathLength="1" style="--k:${e.depth * 6 + Math.floor(wob(2) + 2)}" d="${e.d}"/>`)
      .join("")
    all("path", svg).forEach((el, i) => (edges[i].el = el))
    if (!first) svg.classList.remove("sk-draw")
  }
  // 指到哪个节点，就把它回到中心的那条路描粗
  const trace = (target) => {
    const path = new Set()
    const li = target?.closest(".m-side li")
    for (let n = li; n && nav.contains(n); n = n.parentElement?.closest("li")) path.add(n)
    for (const e of edges) e.el.classList.toggle("on", path.size > 0 && path.has(e.to.closest("li")))
  }
  nav.addEventListener("pointerover", (e) => trace(e.target.closest("a, .m-gn, .m-cn")), { signal })
  nav.addEventListener("pointerleave", () => trace(null), { signal })
  nav.addEventListener("focusin", (e) => trace(e.target), { signal })

  draw(true)
  const once = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return
    once.disconnect()
    redraw(svg)
  }, { threshold: 0.15 })
  once.observe(box)
  let width = box.clientWidth
  const ro = new ResizeObserver(() => {
    if (box.clientWidth === width) return
    width = box.clientWidth
    draw()
  })
  ro.observe(box)
  // 手写字体和宋体加载完，节点会变宽一点，连线要跟上
  document.fonts?.ready.then(() => !signal.aborted && draw(!svg.classList.contains("sk-draw")))
  signal.addEventListener("abort", () => {
    ro.disconnect()
    once.disconnect()
  })
}

// 带 #小节 的链接：图片和流程图是后来才撑开的，会把目标小节挤走。
// 打开后的几秒里，页面一变高就重新对准；读的人一动手就不再管。
function holdAnchor(article, signal) {
  let id = location.hash.slice(1)
  try {
    id = decodeURIComponent(id)
  } catch {}
  const target = id && document.getElementById(id)
  if (!target) return
  const ro = new ResizeObserver(() => target.scrollIntoView({ behavior: "instant" }))
  const stop = () => {
    ro.disconnect()
    clearTimeout(timer)
  }
  const timer = setTimeout(stop, 6000)
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"])
    addEventListener(type, stop, { signal, passive: true, once: true })
  signal.addEventListener("abort", stop)
  ro.observe(article)
}

export const isSketch = (slug) => slug.startsWith("how-agentic/")

export function sketch({ slug, article, paused, signal, url, last }) {
  quiet = paused
  if (!isSketch(slug)) return
  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          redraw(e.target)
          seen.unobserve(e.target)
        }
    },
    { rootMargin: "0px 0px -8% 0px" },
  )
  signal.addEventListener("abort", () => seen.disconnect())

  const title = $(".center h1.article-title")
  if (title && !$(".sk-under", title)) {
    title.insertAdjacentHTML("beforeend", underline())
    redraw($(".sk-under", title))
  }

  if (article) holdAnchor(article, signal)
  const list = article && $(".n-outline", article)
  // 每篇笔记的标题下面，放一个回到思维导图的入口
  if (!list) {
    if (title && article && !slug.endsWith("/index"))
      title.insertAdjacentHTML("afterend", `<a class="sk-back" href="${url("how-agentic/")}#map">在思维导图里看</a>`)
    return
  }
  const nav = $(".n-map", article)
  if (nav) mindMap(nav, { signal, last })
  // 章节小图
  all(".n-chapter > summary, .n-planned", list).forEach((head) => {
    const no = Number(($(".n-code", head)?.textContent.match(/\d+/) ?? [])[0])
    const art = chapterArt[no - 1]
    if (!art || $(".sk", head)) return
    seed = no * 977 + 11
    head.insertAdjacentHTML("afterbegin", `<span class="sk-thumb">${drawing(88, 64, art)}</span>`)
    const svg = $(".sk", head)
    seen.observe(svg)
    head.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && redraw(svg), { signal })
  })

  // 复习卡：每换一张题，换一张对应的图
  const panel = $(".nr", article)
  if (!panel) return
  const holder = document.createElement("span")
  holder.className = "sk-scene"
  $(".nr-front", panel).append(holder)
  let timer = 0
  const show = () => {
    clearInterval(timer)
    seed = 4242
    holder.innerHTML = sceneFor(panel.dataset.path)
    const svg = $(".sk", holder)
    redraw(svg)
    // 只有「智能体循环」一直在转：四步轮流上色
    const nodes = all(".sk-loop .sk-node", holder)
    if (!nodes.length) return
    let i = 0
    const step = () => nodes.forEach((n, j) => n.classList.toggle("on", j === i % 4))
    step()
    timer = setInterval(() => {
      if (still() || document.hidden) return
      i++
      step()
    }, 1500)
  }
  panel.addEventListener("nr:card", show, { signal })
  signal.addEventListener("abort", () => clearInterval(timer))
  show()
}
