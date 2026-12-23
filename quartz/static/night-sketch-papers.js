// 「读论文」的插图：方向的小图、每一组的小图（88 × 64），还有笔记里的配图（{{fig:seg-…}}）。
// 图都是自己画的示意，不照搬论文里的图。画法和 night-sketch-art.js 一样，同步时由 scripts/topics.mjs 写进页面。
import { line, poly, rect, oval, curve, arrow, block, disc, drawing, setSeed } from "./night-sketch-art.js"

const T = (p, list, c = "") => list.forEach(([x, y, s, k = c]) => p.text(x, y, s, k))
const box = (p, x, y, w, h, c, bold = "") => { if (c) p.wash(block(x + 3, y + 3, w - 5, h - 5), c); p.ink(rect(x, y, w, h), bold) }
// 一只歪歪的猫影：几张图里都用它当「要分割的东西」
const cat = (x, y, k = 1) => { const q = [[0, 40], [2, 18], [6, 0], [16, 10], [28, 10], [38, 0], [42, 18], [44, 40], [22, 48], [0, 40]].map(([a, b]) => [x + a * k, y + b * k]); return { path: `M${q.map((a) => a.map((n) => Math.round(n * 10) / 10).join(" ")).join("L")}Z`, ink: poly(...q) } }

// 方向的小图：一张画面分成三块颜色
export const paperCards = {
  papers: [
    (p) => { p.wash("M10 9L78 8L78 28C62 34 52 24 38 30C26 35 18 30 10 32Z", "b"); p.wash("M10 34C20 31 27 36 38 31C52 25 62 35 78 30L78 56L10 57Z", "a"); p.ink(rect(10, 8, 68, 48)); p.ink(curve([10, 33], [24, 33], [38, 30], [56, 29], [78, 29])); p.ink(oval(56, 38, 10, 8), "sk-b"); p.ink(line(24, 56, 25, 40) + oval(25, 36, 6), "sk-a") },
  ],
}

export const paperGroups = {
  "papers/semantic-segmentation": [
    // 打底：大格子变小格子
    (p) => { p.wash(block(10, 14, 34, 34), "a"); p.ink(rect(10, 14, 34, 34)); p.ink(line(21, 14, 21, 48) + line(33, 14, 33, 48) + line(10, 25, 44, 25) + line(10, 37, 44, 37)); p.ink(arrow([48, 31], [54, 29], [60, 31]), "sk-a"); p.ink(rect(64, 23, 16, 16)) },
    // 换一种问法：两张蒙版各带一个名字
    (p) => { p.wash(disc(26, 26, 15, 12), "a"); p.ink(oval(26, 26, 15, 12)); p.wash(disc(60, 38, 15, 12), "b"); p.ink(oval(60, 38, 15, 12)); T(p, [[26, 32, "猫"], [60, 44, "草"]]) },
    // 大模型之后：一句话圈出东西
    (p) => { p.ink(rect(8, 8, 40, 20)); p.text(28, 24, "猫？"); p.ink(arrow([38, 30], [44, 40], [54, 42]), "sk-b"); const c = cat(56, 24, 0.58); p.wash(c.path, "a"); p.ink(c.ink) },
    // 少标注：一张有答案，三张没有
    (p) => { p.wash(block(8, 20, 24, 24), "a"); p.ink(rect(8, 20, 24, 24)); p.ink(line(13, 32, 18, 38) + line(18, 38, 27, 25), "sk-a"); [[40, 10], [62, 10], [40, 34], [62, 34]].forEach(([x, y]) => p.ink(rect(x, y, 18, 18))) },
    // 怎么比才公平：一架天平
    (p) => { p.ink(line(44, 12, 44, 54) + line(30, 55, 58, 55)); p.ink(line(18, 18, 70, 18), "sk-bold"); p.wash("M8 36H28L24 44H12Z", "a"); p.ink(poly([18, 18], [8, 36], [28, 36], [18, 18]) + curve([8, 36], [18, 46], [28, 36])); p.wash("M60 36H80L76 44H64Z", "b"); p.ink(poly([70, 18], [60, 36], [80, 36], [70, 18]) + curve([60, 36], [70, 46], [80, 36])) },
    // 找创新点：拼图缺一块
    (p) => { p.wash(block(12, 10, 28, 22), "a"); p.wash(block(12, 33, 28, 22), "b"); p.wash(block(41, 33, 28, 22), "a"); p.ink(rect(12, 10, 28, 22) + rect(12, 33, 28, 22) + rect(41, 33, 28, 22)); p.ink(line(41, 10, 50, 10) + line(58, 10, 69, 10) + line(69, 12, 69, 20) + line(69, 26, 69, 31), "sk-b"); p.text(55, 28, "?") },
  ],
}

// 阅读路线：每一组、它要回答的问题、组里的论文。论文名能点（paperSpots）
const ROUTE = [
  ["打底", "怎么认每个像素", ["FCN", "U-Net", "DeepLabv3+", "SegFormer"]],
  ["换一种问法", "先圈块，再起名", ["MaskFormer", "Mask2Former", "EoMT"]],
  ["开放词汇", "没见过的怎么办", ["SAM 3", "开放词汇卡在哪"]],
  ["少标注", "只标几百张够吗", ["UniMatch V2"]],
  ["公平比较", "涨的分是真的吗", ["蒸馏重测"]],
  ["找空白", "还剩什么没解决", ["论文对照", "空白清单"]],
]
const ROUTE_H = 388
const routeAt = (i) => [12 + (i % 3) * 214, i < 3 ? 14 : 208]
const pct = (n, all) => Math.round((n / all) * 1e4) / 100
// 图上能点的地方：[笔记, 左, 上, 宽, 高]，都是百分比
export const paperSpots = {
  "seg-route": ROUTE.flatMap(([, , list], i) => list.map((s, j) => { const [x, y] = routeAt(i); return [s, pct(x + 14, 640), pct(y + 64 + j * 23, ROUTE_H), pct(158, 640), pct(23, ROUTE_H)] })),
}

const figures = {
  // 语义分割的阅读路线
  "seg-route": [640, ROUTE_H, (p) => {
    ROUTE.forEach(([t, ask, list], i) => { const [x, y] = routeAt(i); box(p, x, y, 186, 164, i % 2 ? "b" : "a", i === 5 ? "sk-b sk-bold" : ""); p.text(x + 93, y + 28, t, "sk-strong"); p.text(x + 93, y + 50, ask, "sk-soft"); list.forEach((s, j) => p.text(x + 93, y + 80 + j * 23, s, "sk-go")) })
    p.ink([14, 208].map((y) => arrow([201, y + 82], [212, y + 80], [223, y + 82]) + arrow([415, y + 82], [426, y + 80], [437, y + 82])).join(""), "sk-a")
    p.ink(arrow([533, 180], [320, 200], [106, 206]), "sk-a")
  }],
  // 三遍读法
  "seg-passes": [640, 270, (p) => {
    ;[["第一遍", "10 分钟", ["标题、摘要、图", "结论"], "值不值得读", "b"], ["第二遍", "1 小时", ["方法和主表", "跳过推导"], "能讲给别人听", "a"], ["第三遍", "半天", ["消融、附录", "自己推公式"], "找出它的空白", "b"]].forEach(([a, t, l, out, c], i) => {
      const x = 14 + i * 212, h = 96 + i * 26, y = 164 - h
      box(p, x, y, 186, h, c)
      T(p, [[x + 60, y + 32, a, "sk-strong"], [x + 136, y + 32, t, "sk-soft"], [x + 93, y + 62 + i * 8, l[0]], [x + 93, y + 86 + i * 8, l[1]]])
      p.ink(arrow([x + 93, 172], [x + 95, 186], [x + 93, 202]), "sk-a"); p.text(x + 93, 230, out, "sk-note")
    })
    p.ink(line(12, 252, 628, 252), "sk-b")
  }],
  // 从空白走到题目
  "seg-funnel": [640, 250, (p) => {
    const S = [["空白", "没解决什么", "a"], ["假设", "因为…所以…", "b"], ["查新", "有人做过吗", "a"], ["小实验", "几天能跑完", "b"], ["题目", "", "a"]]
    S.forEach(([a, b, c], i) => { const x = 12 + i * 126, y = 36 + (i % 2) * 8; box(p, x, y, 106, 74, c, i === 4 ? "sk-bold" : ""); p.text(x + 53, y + (b ? 32 : 44), a, "sk-strong"); if (b) p.text(x + 53, y + 58, b, "sk-soft"); if (i) p.ink(arrow([x - 18, 76], [x - 11, 74], [x - 3, 76]), "sk-a") })
    p.ink(arrow([318, 118], [256, 148], [196, 122]), "sk-b"); p.text(270, 172, "做过了，就问它还剩什么", "sk-note")
    p.ink(arrow([444, 122], [290, 224], [70, 118]), "sk-b"); p.text(522, 228, "不成立，回去换一个空白", "sk-note")
  }],
  // 查新的四个方向
  "seg-search": [640, 280, (p) => {
    p.wash(disc(320, 138, 62, 34), "a"); p.ink(oval(320, 138, 64, 36), "sk-bold"); p.text(320, 144, "你的想法", "sk-strong")
    ;[[104, 48, "往前", "它引用了谁", 256, 118], [536, 48, "往后", "谁引用了它", 384, 118], [104, 232, "换说法", "同一件事的别名", 256, 160], [536, 232, "最近半年", "arXiv 按时间排", 384, 160]].forEach(([x, y, a, b, tx, ty], i) => { box(p, x - 92, y - 32, 184, 68, i % 2 ? "b" : ""); p.text(x, y - 4, a, "sk-strong"); p.text(x, y + 22, b, "sk-soft"); const s = x < 320 ? 1 : -1, v = y < 138 ? 1 : -1; p.ink(arrow([x + s * 60, y + v * 38], [x + s * 90, y + v * 60], [tx, ty]), "sk-a") })
  }],
  // 怎么证明有用：四层台阶
  "seg-prove": [640, 260, (p) => {
    ;[["和基线比", "只差你这一处"], ["逐个去掉", "是谁在起作用"], ["换随机种子", "不是碰运气"], ["换一个数据集", "不是只在一处灵"]].forEach(([a, b], i) => { const x = 14 + i * 154, h = 78 + i * 42; box(p, x, 244 - h, 150, h, i % 2 ? "b" : "a"); p.text(x + 75, 244 - h + 32, a, "sk-strong"); p.text(x + 75, 244 - h + 58, b, "sk-soft") })
    p.ink(arrow([40, 134], [150, 84], [262, 38]), "sk-a")
  }],
  // 交并比
  "seg-iou": [640, 250, (p) => {
    p.wash(block(42, 52, 150, 120), "a"); p.wash(block(112, 92, 150, 120), "b"); p.ink(rect(40, 50, 152, 122), "sk-a"); p.ink(rect(110, 90, 152, 122), "sk-b")
    T(p, [[90, 38, "标准答案", "sk-note"], [214, 236, "模型画的"], [150, 136, "交", "sk-strong"]])
    p.text(330, 112, "IoU", "sk-strong"); p.text(368, 112, "="); p.wash(block(438, 52, 80, 46), "a"); p.wash(block(438, 52, 80, 46), "b"); p.ink(rect(436, 50, 82, 48)); p.text(560, 82, "交")
    p.ink(line(392, 114, 600, 114)); p.wash("M414 132H500V152H542V204H450V184H414Z", "a"); p.ink(poly([414, 132], [500, 132], [500, 152], [542, 152], [542, 204], [450, 204], [450, 184], [414, 184], [414, 132])); p.text(580, 174, "并")
  }],
  // FCN：全连接换成卷积，再把浅层接回来
  "seg-fcn": [640, 290, (p) => {
    const L = [[14, 120, "原图", "1"], [150, 84, "pool3", "1/8"], [262, 60, "pool4", "1/16"], [356, 40, "conv7", "1/32"]]
    L.forEach(([x, s, a, b], i) => { const y = 84 - s / 2 + 10; if (i) p.wash(block(x + 2, y + 2, s - 4, s - 4), i % 2 ? "a" : "b"); p.ink(rect(x, y, s, s)); const n = [1, 6, 4, 2][i]; for (let k = 1; k < n; k++) p.ink(line(x + (s * k) / n, y, x + (s * k) / n, y + s) + line(x, y + (s * k) / n, x + s, y + (s * k) / n)); p.text(x + s / 2, y - 10, a); p.text(x + s / 2, y + s + 22, b, "sk-soft") })
    const c = cat(48, 66, 1.1); p.wash(c.path, "a"); p.ink(c.ink)
    p.ink(arrow([136, 94], [142, 93], [148, 94]) + arrow([238, 94], [248, 93], [259, 94]) + arrow([326, 94], [340, 93], [353, 94]))
    p.text(518, 78, "21 个类的粗分数图", "sk-note"); p.text(518, 104, "每格一个判断", "sk-soft"); p.ink(line(400, 94, 424, 90), "sk-a")
    ;[["32s", "59.4", 376], ["16s", "62.4", 292], ["8s", "62.7", 192]].forEach(([n, v, x], i) => { const y = 190 + 0; p.ink(arrow([x, [142, 152, 164][i]], [x + 2, y - 14], [x, y]), "sk-a"); box(p, x - 38, y + 4, 76, 60, i % 2 ? "a" : "b"); p.text(x, y + 28, n, "sk-strong"); p.text(x, y + 52, v, "sk-soft"); if (i) p.ink(arrow([x + (i === 2 ? 58 : 44), y + 34], [x + (i === 2 ? 50 : 43), y + 33], [x + 41, y + 34]), "sk-b") })
    p.text(536, 214, "只放大最深一层", "sk-soft"); p.text(536, 242, "往左一格一格接回浅层", "sk-note"); p.text(320, 282, "VOC 2011 验证集子集，mIoU", "sk-soft")
  }],
  // U-Net：左边往下看懂，右边往上画准，同一层横着接过去
  "seg-unet": [640, 300, (p) => {
    const R = [[30, 92, 24], [96, 70, 40], [156, 50, 64], [210, 34, 96]]
    R.forEach(([y, h, w], i) => { const xl = i < 3 ? 60 + i * 46 : 272, xr = 580 - i * 46 - w; p.wash(block(xl + 2, y + 2, w - 4, h * 0.5), "a"); p.ink(rect(xl, y, w, h * 0.55)); if (i < 3) { p.wash(block(xr + 2, y + 2, w - 4, h * 0.5), "b"); p.ink(rect(xr, y, w, h * 0.55)); p.ink(arrow([xl + w + 8, y + h * 0.27], [320, y + h * 0.27 - 4], [xr - 8, y + h * 0.27]), "sk-b") } })
    p.ink(arrow([44, 60], [70, 170], [170, 244]), "sk-a"); p.ink(arrow([470, 244], [570, 170], [598, 62]), "sk-a")
    T(p, [[320, 22, "同一层的特征整块拼过去", "sk-note"], [56, 262, "往下：看懂是什么", ""], [566, 262, "往上：画准在哪里", ""], [246, 262, "图最小，通道最多", "sk-soft"]].map(([x, y, s, c]) => [x === 56 ? 92 : x === 566 ? 548 : 320, x === 320 ? y : x === 246 ? 260 : 284, s, c]))
  }],
  // DeepLabv3+：同一个点，用不同间隔的格子看；最后用浅层修边
  "seg-aspp": [640, 270, (p) => {
    const dots = (cx, cy, r, c) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) p.wash(disc(cx + i * r, cy + j * r, 5), c); p.ink(rect(cx - r - 9, cy - r - 9, 2 * r + 18, 2 * r + 18)) }
    dots(56, 100, 13, "a"); dots(166, 100, 28, "b"); dots(312, 100, 50, "a")
    T(p, [[56, 184, "间隔小"], [166, 184, "间隔中"], [312, 184, "间隔大"], [184, 214, "都是 3×3，九个数，看到的范围不同", "sk-note"]])
    p.ink(arrow([382, 100], [398, 98], [414, 100]), "sk-a"); box(p, 418, 72, 92, 56, "b"); T(p, [[464, 96, "拼起来"], [464, 118, "放大 4 倍", "sk-soft"]])
    p.ink(arrow([514, 100], [528, 98], [544, 100]), "sk-a"); box(p, 548, 60, 80, 80, "a", "sk-bold"); T(p, [[588, 94, "修边", "sk-strong"], [588, 118, "再放大", "sk-soft"]])
    p.ink(arrow([588, 206], [590, 174], [588, 146]), "sk-b"); T(p, [[538, 230, "浅层特征，边界还清楚"]])
  }],
  // SegFormer：四种粗细的特征，用最简单的头合起来
  "seg-former": [640, 280, (p) => {
    ;[[128, "1/4", "看细节", "a"], [92, "1/8", "", "b"], [62, "1/16", "", "a"], [36, "1/32", "看全局", "b"]].reduce((x, [w, a, b, c], i) => { box(p, x, 132 - w, w, w, c); p.text(x + w / 2, 154, a); if (b) p.text(x + w / 2, 180, b, "sk-soft"); p.ink(arrow([x + w / 2, b ? 190 : 164], [x + w / 2 + 2, 200], [x + w / 2, 212]), "sk-a"); return x + w + 22 }, 12)
    p.wash(block(15, 219, 380, 38), "b"); p.ink(rect(12, 216, 386, 44)); p.text(205, 244, "变成一样宽，一样大，叠在一起")
    p.ink(arrow([402, 238], [420, 236], [438, 238]), "sk-a"); box(p, 442, 212, 184, 52, "a", "sk-bold"); T(p, [[534, 244, "两层 MLP，出结果", "sk-strong"], [518, 56, "编码器：干重活", "sk-note"], [518, 84, "Transformer，四个阶段", "sk-soft"], [518, 176, "解码器：几乎不用力", "sk-note"]])
  }],
  // 逐像素分类 和 蒙版分类
  "seg-maskcls": [640, 290, (p) => {
    p.text(140, 26, "逐个像素问：你是什么？", "sk-strong"); p.ink(rect(60, 44, 160, 160)); for (let i = 1; i < 5; i++) p.ink(line(60 + i * 32, 44, 60 + i * 32, 204) + line(60, 44 + i * 32, 220, 44 + i * 32))
    ;["天天天天天", "天猫猫天天", "天猫猫猫天", "草猫猫猫草", "草草草草草"].forEach((r, y) => [...r].forEach((s, x) => { if (s === "猫") p.wash(block(61 + x * 32, 45 + y * 32, 30, 30), "a"); if (s === "草") p.wash(block(61 + x * 32, 45 + y * 32, 30, 30), "b"); p.text(76 + x * 32, 66 + y * 32, s, s === "天" ? "sk-soft" : "") }))
    p.text(140, 236, "25 个格子，25 道选择题", "sk-soft")
    p.ink(line(290, 40, 290, 250), "sk-b"); p.text(470, 26, "先圈出几块，再给每块起名", "sk-strong")
    ;[["猫", 336], ["草", 436], ["天", 536]].forEach(([n, x], i) => { p.ink(rect(x, 60, 84, 84)); if (i === 0) { const c = cat(x + 20, 80, 1); p.wash(c.path, "a"); p.ink(c.ink) } else if (i === 1) { p.wash(block(x + 2, 114, 80, 28), "b"); p.ink(line(x, 114, x + 84, 112)) } else { p.wash(block(x + 2, 62, 80, 50), "b"); p.ink(line(x, 112, x + 84, 114)) } p.text(x + 42, 176, n, "sk-strong") })
    T(p, [[470, 208, "一张蒙版配一个名字，三道题", "sk-soft"], [470, 250, "多出来的那些蒙版，回答「什么都没有」", "sk-note"]])
  }],
  // 掩码注意力
  "seg-maskattn": [640, 270, (p) => {
    const scene = (x, near) => { p.ink(rect(x, 56, 230, 150)); const c = cat(x + 104, 100, 1.5); if (near) p.wash(c.path, "a"); p.ink(c.ink); p.ink(oval(x + 42, 176, 18, 12) + line(x + 200, 206, x + 201, 150) + oval(x + 201, 136, 16)); const eye = [x + 28, 82]; p.wash(disc(...eye, 12), "b"); p.ink(oval(...eye, 12)); p.text(eye[0], eye[1] + 6, "q"); const to = near ? [[118, 122], [130, 146], [152, 134]] : [[60, 170], [118, 122], [152, 134], [190, 130], [160, 78]]; to.forEach(([a, b]) => p.ink(line(eye[0] + 13, eye[1] + 4, x + a, b), near ? "sk-a" : "sk-b")) }
    p.text(135, 32, "原来：看整张图", "sk-strong"); p.text(505, 32, "现在：只看上一层圈的地方", "sk-strong"); scene(20, false); scene(390, true)
    p.ink(arrow([270, 130], [318, 124], [372, 130]), "sk-a"); T(p, [[320, 112, "加一道遮罩", "sk-note"], [135, 240, "要很久才学会该看哪", "sk-soft"], [505, 240, "一上来就看对地方", "sk-soft"]])
  }],
  // EoMT：一件一件拆，看掉多少分
  "seg-eomt": [640, 300, (p) => {
    T(p, [[92, 26, "拆掉了什么", "sk-strong"], [330, 26, "全景分割 PQ（从 50 画起）", "sk-strong"], [560, 26, "每秒几张", "sk-strong"]])
    ;[["完整的一套", 57.1, 29], ["去掉适配器", 56.7, 36], ["去掉像素解码器", 56.9, 61], ["去掉多尺度", 56.7, 64], ["去掉解码器", 56.2, 61], ["EoMT", 56, 128]].forEach(([n, a, b], i) => { const y = 42 + i * 42, w = (a - 50) * 26, v = b * 0.92, end = i === 5; p.text(92, y + 22, n, end ? "sk-note" : ""); p.wash(block(192, y + 4, w, 24), end ? "a" : "b"); p.ink(rect(190, y + 2, w, 27)); p.text(192 + w + 26, y + 22, a.toFixed(1)); p.wash(block(450, y + 4, v, 24), end ? "a" : "b"); p.ink(rect(448, y + 2, v, 27), end ? "sk-a sk-bold" : ""); p.text(450 + v + 22, y + 22, b) })
  }],
  // SAM 3：先问有没有，再问在哪里
  "seg-presence": [640, 260, (p) => {
    box(p, 14, 96, 104, 56, "b"); T(p, [[66, 120, "黄色校车"], [66, 142, "一句话", "sk-soft"]]); p.ink(rect(14, 176, 104, 66)); p.text(66, 216, "一张图"); p.ink(arrow([122, 124], [146, 110], [172, 82]) + arrow([122, 208], [146, 200], [172, 192]))
    box(p, 176, 40, 220, 72, "a", "sk-bold"); T(p, [[286, 70, "整张图里有没有它？", "sk-strong"], [286, 96, "只问一次", "sk-soft"]]); box(p, 176, 158, 220, 72, "b"); T(p, [[286, 188, "这一块是不是它？", "sk-strong"], [286, 214, "每个候选各问一次", "sk-soft"]])
    p.ink(arrow([400, 76], [440, 90], [470, 122]) + arrow([400, 194], [440, 180], [470, 148]), "sk-a"); p.ink(oval(492, 135, 18)); p.text(492, 142, "×", "sk-strong"); p.ink(arrow([514, 135], [530, 133], [546, 135]), "sk-a"); T(p, [[592, 128, "每块的"], [592, 152, "最后得分"]])
  }],
  // 开放词汇：换成标准答案，看哪一步最拖后腿
  "seg-oracle": [640, 280, (p) => {
    p.text(320, 26, "把某一步换成标准答案，PQ 能涨到多少", "sk-strong")
    ;[["原来的模型", 26.8, "b"], ["不丢弃「没见过」的蒙版", 36.7, "a"], ["分类全对", 39.8, "a"], ["挑蒙版和分割都对", 50.3, "b"], ["挑蒙版和分类都对", 66.4, "a"]].forEach(([n, v, c], i) => { const y = 44 + i * 45, w = v * 4.6; p.text(116, y + 24, n); p.wash(block(238, y + 4, w, 27), c); p.ink(rect(236, y + 2, w, 30), i === 4 ? "sk-bold" : ""); p.text(238 + w + 28, y + 24, v) })
  }],
  // UniMatch V2：弱增强给答案，强增强去学
  "seg-weakstrong": [640, 280, (p) => {
    box(p, 14, 104, 92, 76, ""); T(p, [[60, 138, "没标注"], [60, 162, "的图"]]); p.ink(arrow([110, 124], [136, 92], [166, 70]) + arrow([110, 160], [136, 186], [166, 206]))
    box(p, 170, 34, 120, 66, "b"); T(p, [[230, 62, "轻轻变一下"], [230, 86, "老师看", "sk-soft"]]); box(p, 170, 176, 120, 66, "a"); T(p, [[230, 204, "狠狠变两份"], [230, 228, "学生看", "sk-soft"]])
    p.ink(arrow([294, 66], [318, 64], [342, 66]), "sk-b"); box(p, 346, 34, 130, 66, "b"); T(p, [[411, 62, "伪标签"], [411, 86, "只留有把握的", "sk-soft"]])
    ;[[180, "a"], [216, "b"]].forEach(([y, c], j) => { for (let i = 0; i < 8; i++) { if (i % 2 === j) p.wash(block(348 + i * 16, y, 13, 22), c); p.ink(rect(347 + i * 16, y - 1, 14, 24)) } p.ink(arrow([294, 208 + j * 6], [318, y + 12], [342, y + 11]), "sk-a") })
    p.text(411, 266, "两份各用一半通道，正好互补", "sk-note"); p.ink(arrow([480, 66], [536, 74], [552, 118]) + arrow([480, 210], [536, 204], [552, 166]), "sk-a"); box(p, 506, 122, 122, 42, ""); p.text(567, 149, "要一致", "sk-strong")
  }],
  // 蒸馏重测：同样的分数，花的时间差三倍
  "seg-cost": [640, 240, (p) => {
    T(p, [[96, 30, "方法", "sk-strong"], [250, 30, "mIoU", "sk-strong"], [452, 30, "训练花的 GPU 小时", "sk-strong"]])
    ;[["CIRKD", 73.5, 30.2, "b"], ["直接对齐特征", 73.7, 9.2, "a"]].forEach(([n, a, h, c], i) => { const y = 56 + i * 62; p.text(96, y + 28, n); p.text(250, y + 28, a, "sk-strong"); p.wash(block(322, y + 6, h * 8, 32), c); p.ink(rect(320, y + 4, h * 8, 36), i ? "sk-a sk-bold" : ""); p.text(322 + h * 8 + 26, y + 28, h) })
    p.text(320, 212, "分数差不多，时间差三倍：只看「训练了多少步」看不出来", "sk-note")
  }],
}

export const paperFig = (name) => {
  if (!name.startsWith("seg-")) return
  const f = figures[name]
  if (!f) throw new Error(`没有这张配图：${name}`)
  setSeed([...name].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) % 99991)
  return drawing(...f)
}
export const figureNames = Object.keys(figures)
