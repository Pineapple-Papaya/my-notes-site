// 考研英语笔记的配图，画法和 night-sketch-topics.js 一样，在那里合并进 figures。[宽, 高, 画]
import { line, poly, rect, oval, curve, arrow, block, disc } from "./night-sketch-art.js"
const T = (p, list, c = "") => list.forEach(([x, y, s, k = c]) => p.text(x, y, s, k))
const box = (p, x, y, w, h, wash, pen = "") => (wash && p.wash(block(x + 3, y + 3, w - 6, h - 6), wash), p.ink(rect(x, y, w, h), pen))

// 一张文章纸：每段几行，hot 是答案常在的行 [段, 行, 颜色]，右边是按顺序做的几步
const page = (rows, hot, notes, steps) => [660, 300, (p) => {
  const at = []
  let y = 34
  p.ink(rect(16, 12, 300, 276))
  rows.forEach((n) => { at.push(y); for (let j = 0; j < n; j++) p.ink(line(36, y + j * 15, j === n - 1 && n > 1 ? 220 : 296, y + j * 15), "sk-soft"); y += n * 15 + (276 - 34 - rows.reduce((a, b) => a + b, 0) * 15) / Math.max(1, rows.length - 1) })
  hot.forEach(([r, j, c, w = 260]) => p.wash(block(34, at[r] + j * 15 - 7, w, 14), c))
  hot.forEach(([r, j, c, w = 260]) => p.ink(line(36, at[r] + j * 15, 34 + w, at[r] + j * 15), c === "a" ? "sk-a sk-bold" : "sk-b sk-bold"))
  notes.forEach(([r, j, s, c = "sk-note"]) => p.text(366, at[r] + j * 15 + 6, s, c))
  steps.forEach((s, i) => { const h = 276 / steps.length, m = 12 + h * i + h / 2; p.wash(disc(440, m, 15), i % 2 ? "b" : "a"); p.ink(oval(440, m, 16)); p.text(440, m + 6, i + 1, "sk-strong"); p.text(556, m + 6, s); if (i < steps.length - 1) p.ink(arrow([440, m + 20], [441, m + h / 2], [440, m + h - 20]), "sk-b") })
}]

export const englishFigures = {
  // 题干里有什么词，就去哪里看
  "en-type": [660, 330, (p) => {
    const R = [["According to、why", "细节", "一两句"], ["infer、imply、suggest", "推断", "几个事实"], ["best title、main idea", "主旨", "首段加末段"], ["Paragraph 3 mainly", "段落大意", "那段中心句"], ["is cited to show", "例证", "例子前一句"], ["attitude、feel about", "态度", "转折后面"], ["means、refers to", "词义", "前后各一句"]]
    T(p, [[120, 22, "题干里有", "sk-soft"], [330, 22, "是哪种题", "sk-soft"], [546, 22, "去哪里看", "sk-soft"]])
    R.forEach(([a, b, c], i) => { const y = 34 + i * 42; box(p, 14, y, 212, 32, ""); p.text(120, y + 22, a); p.ink(arrow([232, y + 16], [252, y + 14], [270, y + 16]), "sk-b"); box(p, 278, y, 104, 32, i % 2 ? "b" : "a"); p.text(330, y + 22, b, "sk-strong"); p.ink(arrow([388, y + 16], [416, y + 14], [440, y + 16]), "sk-a"); p.text(546, y + 22, c) })
  }],
  "en-at-detail": page([3, 5, 4], [[1, 2, "a"]], [[1, 2, "就这句"]], ["挑好找的词", "回原文找到它", "先自己说一遍", "找换了说法的"]),
  "en-at-infer": page([3, 6, 3], [[1, 1, "b", 180], [1, 4, "b", 210]], [[1, 1, "事实一", "sk-soft"], [1, 4, "事实二", "sk-soft"]], ["看题干说哪一段", "找两三个事实", "合起来走一小步", "选语气轻的"]),
  "en-at-main": page([3, 4, 4, 3], [[0, 2, "a"], [1, 0, "b"], [2, 0, "b"], [3, 1, "a"]], [[0, 2, "话题"], [1, 0, "首句", "sk-soft"], [2, 0, "首句", "sk-soft"], [3, 1, "主张"]], ["放到最后做", "每段写一句话", "连成一句", "量范围和态度"]),
  "en-at-para": page([4, 4, 4], [[0, 0, "a"], [1, 2, "a"], [2, 3, "a", 190]], [[0, 0, "总分"], [1, 2, "转折"], [2, 3, "分总"]], ["看这段怎么写", "找到中心句", "没有就概括", "每句都要管住"]),
  "en-at-example": page([3, 6, 3], [[1, 0, "a"], [1, 2, "b"], [1, 3, "b"], [1, 4, "b"]], [[1, 0, "观点"], [1, 3, "例子", "sk-soft"]], ["圈出例子边界", "往前看一句", "不行再看后面", "例子细节不选"]),
  "en-at-attitude": page([4, 5, 3], [[0, 1, "b", 200], [1, 1, "a"], [2, 1, "a"]], [[0, 1, "先让步", "sk-soft"], [1, 1, "But"], [2, 1, "建议"]], ["谁对什么", "圈评价的词", "看转折后面", "选一个词"]),
  "en-at-word": page([3, 7, 3], [[1, 1, "b"], [1, 3, "a", 90], [1, 5, "b"]], [[1, 1, "前一句", "sk-soft"], [1, 3, "盖住"], [1, 5, "后一句", "sk-soft"]], ["盖住这个词", "读前后两句", "自己填中文", "代回去再读"]),
  // 大作文的骨架：三段，每一句做什么
  "en-frame": [660, 330, (p) => {
    const S = [["第一段", "写图", "约 50 词", ["总的一句", "最突出的一处", "再补一个细节"], "b"], ["第二段", "说理", "约 75 词", ["点出含义", "一个原因", "看得见的例子", "转一下或对比"], "a"], ["第三段", "表态", "约 55 词", ["自己的看法", "一件能做的事", "只属于这篇的结尾"], "b"]]
    S.forEach(([a, b, c, L, w], i) => { const x = 12 + i * 218; p.text(x + 100, 24, a, "sk-soft"); box(p, x, 36, 200, 42, w); p.text(x + 100, 64, b, "sk-strong"); L.forEach((t, j) => { const y = 92 + j * 46; p.ink(rect(x + 14, y, 172, 34)); p.text(x + 100, y + 23, t); if (j) p.ink(line(x + 100, y - 11, x + 100, y - 2), "sk-b") }); p.text(x + 100, 300, c, "sk-note"); if (i < 2) p.ink(arrow([x + 203, 57], [x + 210, 55], [x + 216, 57]), "sk-a") })
  }],
  // 背一篇范文的五步
  "en-recite": [660, 190, (p) => {
    ;[["听", "听两遍", "跟着读"], ["懂", "对照中文", "划出整块"], ["填", "挖空练", "看首字母"], ["背", "看中文", "说出英文"], ["换", "换个题目", "仿写一段"]].forEach(([a, b, c], i) => { const x = 68 + i * 131; p.wash(disc(x, 56, 34), i % 2 ? "b" : "a"); p.ink(oval(x, 56, 36)); p.text(x, 63, a, "sk-strong"); if (i < 4) p.ink(arrow([x + 42, 56], [x + 66, 52], [x + 88, 56]), "sk-b"); p.text(x, 122, b); p.text(x, 148, c, "sk-soft") })
    p.text(330, 182, "最后一步最值钱：会换，才算是自己的", "sk-note")
  }],
  // 七选五：空在段首、段中、段尾
  "en-gap": [660, 250, (p) => {
    ;[["段首", 0, "中心句", "看后面几句"], ["段中", 2, "过渡或解释", "前后都要扣上"], ["段尾", 4, "总结或引出下段", "把前面收起来"]].forEach(([a, k, b, c], i) => { const x = 14 + i * 216; p.text(x + 100, 26, `空在${a}`, "sk-strong"); p.ink(rect(x, 40, 200, 128)); for (let j = 0; j < 5; j++) { const y = 60 + j * 22; if (j === k) { p.wash(block(x + 14, y - 9, 172, 18), "a"); p.ink(rect(x + 12, y - 10, 176, 20), "sk-a") } else p.ink(line(x + 14, y, x + (j === 4 ? 130 : 186), y), "sk-soft") } p.text(x + 100, 198, b, "sk-note"); p.text(x + 100, 226, c, "sk-soft") })
  }],
  // 完形：看四个选项是什么词
  "en-blank": [660, 300, (p) => {
    p.wash(block(18, 124, 116, 52), "a"); p.ink(rect(16, 122, 120, 56)); p.text(76, 146, "四个选项", "sk-strong"); p.text(76, 168, "是什么词？", "sk-strong")
    ;[["however、so、if", "逻辑", "两句话顺着还是掉头"], ["to、of、with、up", "搭配", "左右两个小词"], ["长得像或意思近", "辨析", "对象，再看程度"], ["四个都不相干", "复现", "前后各看两句"], ["it、did、which", "语法", "单复数和时态"]].forEach(([a, b, c], i) => { const y = 14 + i * 57; p.ink(arrow([140, 150], [158, (150 + y + 22) / 2], [178, y + 22]), "sk-b"); p.ink(rect(184, y, 164, 44)); p.text(266, y + 28, a); box(p, 364, y, 74, 44, i % 2 ? "b" : "a"); p.text(401, y + 28, b, "sk-strong"); p.text(550, y + 28, c) })
  }],
  // 四个阶段，一路往上
  "en-route": [660, 300, (p) => {
    const S = [[96, 226, "打地基", "单词、长难句"], [252, 176, "精读真题", "阅读为主"], [412, 122, "限时和专项", "写作、翻译"], [556, 66, "整卷模考", "3 小时一套"]]
    p.wash("M16 272L96 236L252 186L412 132L556 76L646 48V286H16Z", "b")
    p.ink(curve([18, 270], [60, 250], [96, 236], [170, 214], [252, 186], [330, 160], [412, 132], [486, 104], [556, 76], [640, 46]), "sk-bold")
    S.forEach(([x, y, a, b], i) => { p.ink(line(x, y + 10, x, y - 32)); p.wash(`M${x} ${y - 32}L${x + 26} ${y - 24}L${x} ${y - 14}Z`, "a"); p.ink(poly([x, y - 32], [x + 26, y - 24], [x, y - 14]), "sk-a"); p.text(x + 12, y + 44, a, "sk-strong"); p.text(x + 12, y + 68, b, "sk-soft") })
    p.text(48, 214, "六级刚过线", "sk-note"); p.text(606, 30, "80 分", "sk-note")
  }],
  // 每一部分：全国平均到哪里，80 分要到哪里
  "en-score": [660, 330, (p) => {
    const R = [["完形", 10, 5.28, 7], ["阅读 A", 40, 18.52, 34], ["新题型", 10, 3.96, 8], ["翻译", 10, 3.47, 7], ["小作文", 10, 5.67, 8], ["大作文", 20, 10.16, 16]]
    R.forEach(([n, full, avg, goal], i) => { const y = 16 + i * 46, k = 11.4, x = 90; p.text(44, y + 23, n); p.wash(block(x + 2, y + 2, avg * k - 3, 30), "b"); p.wash(block(x + avg * k, y + 2, (goal - avg) * k - 2, 30), "a"); p.ink(rect(x, y, full * k, 34)); p.ink(line(x + goal * k, y - 4, x + goal * k, y + 38), "sk-a sk-bold"); p.text(x + full * k + 44, y + 23, `${goal} / ${full}`, "sk-strong") })
    p.wash(block(120, 300, 22, 14), "b"); p.text(224, 313, "2021 年全国平均", "sk-soft"); p.wash(block(330, 300, 22, 14), "a"); p.text(456, 313, "要多拿的，合起来 33 分", "sk-soft")
  }],
  // 三小时怎么分
  "en-clock": [660, 170, (p) => {
    let x = 14
    ;[["完形", 15], ["阅读四篇", 75], ["新题型", 20], ["翻译", 20], ["小作文", 15], ["大作文", 30], ["", 5]].forEach(([n, m], i) => { const w = m * 3.5; if (n) p.wash(block(x + 2, 43, w - 5, 60), i % 2 ? "a" : "b"); p.ink(rect(x, 40, w - 2, 66)); p.text(x + w / 2 - 1, 32, m, "sk-strong"); if (m >= 20) p.text(x + w / 2 - 1, 80, n); else if (n) T(p, [...n].map((c, j) => [x + w / 2 - 1, 62 + j * 18 + (n.length === 2 ? 8 : 0), c])); x += w })
    p.text(330, 136, "单位：分钟，一共 180", "sk-soft"); p.text(330, 160, "最后 5 分钟只检查答题卡", "sk-note")
  }],
  // 熟词僻义
  "en-poly": [660, 220, (p) => {
    ;[["address", "地址", "处理（问题）"], ["discipline", "纪律", "学科"], ["novel", "小说", "新颖的"]].forEach(([w, a, b], i) => { const y = 12 + i * 66; box(p, 20, y, 150, 46, "b"); p.text(95, y + 30, w, "sk-strong"); p.ink(line(172, y + 23, 214, y + 23)); p.text(262, y + 29, a, "sk-soft"); p.ink(line(226, y + 24, 298, y + 22), "sk-b"); p.ink(arrow([310, y + 23], [372, y + 20], [434, y + 23]), "sk-a"); box(p, 442, y, 190, 46, "a", "sk-a"); p.text(537, y + 30, b, "sk-strong") })
    p.text(330, 216, "越熟的词越要看上下文", "sk-note")
  }],
  // 拆词
  "en-roots": [660, 210, (p) => {
    ;[["un", "没有", 40, 90, ""], ["preced", "走在前面", 150, 150, "a"], ["ented", "……过的", 320, 120, ""]].forEach(([a, b, x, w, c]) => { box(p, x, 26, w, 52, c || "b", c ? "sk-a" : ""); p.text(x + w / 2, 60, a, "sk-strong"); p.text(x + w / 2, 104, b, "sk-soft") })
    T(p, [[140, 60, "+"], [310, 60, "+"]]); p.ink(arrow([450, 52], [474, 50], [496, 52])); p.text(576, 48, "没有走在", "sk-strong"); p.text(576, 72, "前面的", "sk-strong"); p.ink(curve([60, 134], [270, 150], [440, 134]), "sk-a"); p.text(262, 176, "unprecedented：史无前例的", "sk-note"); p.text(262, 202, "先猜，再查词典核对", "sk-soft")
  }],
  // 一层层剥开长难句
  "en-peel": [660, 300, (p) => {
    const L = [["The law, which was written long before phones, says nothing about data.", 640, 12, "b"], ["The law  says nothing  about data.", 380, 104, "b"], ["The law  says  nothing.", 260, 196, "a"]]
    L.forEach(([t, w, y, c], i) => { const x = 330 - w / 2; box(p, x, y, w, 46, c, i === 2 ? "sk-a sk-bold" : ""); p.text(330, y + 30, t, i === 2 ? "sk-strong" : ""); if (i < 2) p.ink(arrow([330, y + 50], [332, y + 68], [330, y + 86])) })
    p.text(452, 84, "先划掉逗号中间的从句", "sk-soft"); p.text(452, 176, "再划掉介词短语", "sk-soft"); p.text(330, 278, "剩下的三块，就是这句话在说什么", "sk-note")
  }],
  // 常见的六种结构
  "en-six": [660, 330, (p) => {
    const C = [["后置定语", "the report | published last week"], ["定语从句", "people | who sleep badly"], ["同位语从句", "the idea | that it can work"], ["插入语", "The museum, | once famous, | is"], ["倒装", "Only then | did | he ask"], ["强调句", "It is | teachers | that matter"]]
    C.forEach(([n, s], i) => { const x = 16 + (i % 2) * 322, y = 12 + Math.floor(i / 2) * 106; p.ink(rect(x, y, 306, 88)); p.text(x + 153, y + 28, n, "sk-strong"); const parts = s.split(" | "), W = parts.map((t) => t.length * 8.6 + 12), sum = W.reduce((a, b) => a + b, 0); let at = x + 153 - sum / 2; const hot = { 3: 1, 4: 1, 5: 1 }[i] ?? parts.length - 1; parts.forEach((t, j) => { if (j === hot) p.wash(block(at + 1, y + 42, W[j] - 3, 30), "a"); p.text(at + W[j] / 2, y + 63, t); at += W[j] }) })
  }],
  // 阅读一题的四步
  "en-steps": [660, 230, (p) => {
    const S = [["看题干", "划出人名、|数字、关键词"], ["回原文", "找到那一两句"], ["比选项", "换了说法，|意思没变"], ["查错项", "说得出错在哪"]]
    S.forEach(([a, b], i) => { const x = 12 + i * 162; p.wash(disc(x + 74, 62, 40), i % 2 ? "b" : "a"); p.ink(oval(x + 74, 62, 42)); p.text(x + 74, 58, i + 1, "sk-strong"); p.text(x + 74, 80, a, "sk-strong"); if (i < 3) p.ink(arrow([x + 122, 62], [x + 142, 58], [x + 186, 62]), "sk-b"); b.split("|").forEach((t, j) => p.text(x + 74, 136 + j * 24, t, "sk-soft")) })
    p.text(330, 212, "答案一定能在原文里指出来，指不出来就再回去找", "sk-note")
  }],
  // 错误选项怎么来的
  "en-traps": [660, 300, (p) => {
    p.text(330, 26, "原文：Some shops lost customers after the change.", "sk-strong"); p.ink(line(130, 36, 530, 35), "sk-a")
    ;[["说过头", "All shops lost customers."], ["说反了", "Shops gained customers."], ["张冠李戴", "The city lost residents."], ["无中生有", "Shops raised their prices."]].forEach(([n, s], i) => { const y = 56 + i * 48; p.text(86, y + 25, n, "sk-note"); p.ink(rect(156, y, 380, 38)); p.text(346, y + 25, s); p.ink(line(566, y + 8, 590, y + 32) + line(590, y + 8, 566, y + 32), "sk-a") })
    p.wash(block(158, 252, 376, 34), "b"); p.text(86, 275, "换个说法"); p.ink(rect(156, 250, 380, 38), "sk-b"); p.text(346, 275, "Business fell for a number of shops."); p.ink(poly([564, 270], [574, 282], [596, 256]), "sk-b sk-bold")
  }],
  // 真题怎么分
  "en-papers": [660, 200, (p) => {
    p.ink(arrow([14, 118], [330, 116], [648, 118]))
    ;[[24, 9, "2010–2018", "精读，9 套", "b"], [330, 5, "2019–2023", "限时，5 套", "a"], [502, 4, "2024–2027", "整卷模考，4 套", "b"]].forEach(([x, n, y, d, c]) => { for (let i = 0; i < n; i++) { p.wash(block(x + i * 33 + 2, 62, 24, 40), c); p.ink(rect(x + i * 33, 60, 27, 44)) } const m = x + (n * 33 - 6) / 2; p.text(m, 44, d, "sk-strong"); p.text(m, 146, y, "sk-soft") })
    p.text(330, 184, "近几年的留到最后，提前翻过就测不准了", "sk-note")
  }],
  // 排序题的钩子
  "en-hooks": [660, 220, (p) => {
    const B = [["When the only", "cinema closed..."], ["Its author, a", "retired teacher..."], ["Within a month", "she found them."], ["A sound roof,", "however..."]]
    B.forEach(([a, b], i) => { const x = 12 + i * 162; box(p, x, 40, 142, 76, i % 2 ? "a" : "b"); p.text(x + 71, 72, a); p.text(x + 71, 98, b); if (i) p.ink(arrow([x + 40, 34], [x - 10, 14], [x - 56, 34]), "sk-a") })
    T(p, [[82, 146, "背景，放开头", "sk-soft"], [244, 146, "Its 指谁", "sk-soft"], [406, 146, "she、them 指谁", "sk-soft"], [568, 146, "however 转什么", "sk-soft"]]); p.text(330, 196, "段首的代词和转折词，要靠上一段才看得懂", "sk-note")
  }],
  // 翻译三步
  "en-trans": [660, 270, (p) => {
    const E = [["a set of conclusions", 170], ["reached by", 100], ["earlier generations", 170]], Z = [["前几代人", 110], ["得出的", 90], ["一套结论", 110]]
    let x = 100, at = []
    E.forEach(([t, w], i) => { box(p, x, 40, w, 44, i ? "b" : "a"); p.text(x + w / 2, 68, t); at.push(x + w / 2); x += w + 10 })
    x = 165; const to = []; Z.forEach(([t, w], i) => { box(p, x, 170, w, 44, i === 2 ? "a" : "b"); p.text(x + w / 2, 198, t); to.push(x + w / 2); x += w + 10 })
    p.ink(arrow([at[0], 90], [(at[0] + to[2]) / 2, 122], [to[2] + 6, 164]), "sk-a"); p.ink(arrow([at[1], 90], [at[1] - 8, 128], [to[1], 164]) + arrow([at[2], 90], [(at[2] + to[0]) / 2 + 20, 138], [to[0] + 12, 164]), "sk-b")
    T(p, [[44, 68, "拆", "sk-strong"], [44, 198, "排", "sk-strong"]]); p.text(330, 252, "英语的修饰跟在后面，中文的修饰放在前面", "sk-note")
  }],
  // 完形：三种线索
  "en-cloze": [660, 230, (p) => {
    p.ink(line(20, 60, 640, 60) + line(20, 110, 640, 110)); p.wash(block(292, 40, 76, 38), "a"); p.ink(rect(290, 38, 80, 42), "sk-a"); p.text(330, 66, "？", "sk-strong"); T(p, [[180, 50, "这句话前半"], [480, 50, "这句话后半"], [330, 100, "上一句、下一句"]])
    ;[["搭配", "turn A into B", 110], ["逻辑", "yet、because", 330], ["复现", "dull 和 dullness", 550]].forEach(([a, b, x], i) => { p.wash(block(x - 84, 142, 168, 60), i === 1 ? "a" : "b"); p.ink(rect(x - 86, 140, 172, 64)); p.text(x, 166, a, "sk-strong"); p.text(x, 192, b, "sk-soft") })
  }],
  // 五档
  "en-bands": [660, 290, (p) => {
    ;[["一档", "1–4", "看不出|在说什么"], ["二档", "5–8", "漏了要点|错误影响理解"], ["三档", "9–12", "要点大多在|句子简单"], ["四档", "13–16", "要点都写到|个别错误"], ["五档", "17–20", "句子有变化|很少出错"]].forEach(([n, s, d], i) => { const x = 14 + i * 127, h = 50 + i * 38, y = 228 - h; p.wash(block(x + 2, y + 2, 120, h - 4), i === 3 ? "a" : "b"); p.ink(rect(x, y, 124, h), i === 3 ? "sk-a sk-bold" : ""); p.text(x + 62, y + 22, n, "sk-strong"); p.text(x + 62, y + 43, s + " 分", "sk-soft"); d.split("|").forEach((t, j) => p.text(x + 62, 250 + j * 22, t, "sk-soft")) })
    p.text(150, 60, "大作文 16 分，在第四档", "sk-note")
  }],
  // 小作文的样子
  "en-letter": [660, 300, (p) => {
    p.ink(rect(120, 10, 300, 280)); p.text(180, 40, "Dear Paul,"); p.ink(line(140, 64, 400, 64) + line(140, 84, 350, 84)); p.wash(block(138, 106, 264, 92), "a"); p.ink(line(140, 116, 400, 116) + line(140, 138, 400, 138) + line(140, 160, 400, 160) + line(140, 182, 320, 182)); p.ink(line(140, 214, 390, 214)); p.text(210, 244, "Yours sincerely,"); p.text(172, 272, "Li Ming")
    ;[[74, "一两句：为什么写"], [150, "两三点：题目要的都写到"], [214, "一句：等回复、祝愿"], [266, "署名用 Li Ming"]].forEach(([y, t], i) => { p.ink(line(424, y, 446, y), i === 1 ? "sk-a" : "sk-b"); p.text(546, y + 6, t, i === 1 ? "sk-note" : "sk-soft") })
  }],
  // 图表作文三段
  "en-chart": [660, 270, (p) => {
    p.wash("M96 70L96 26A44 44 0 0 1 138 82Z", "a"); p.ink(oval(96, 70, 44)); p.ink(line(96, 70, 96, 26) + line(96, 70, 138, 82) + line(96, 70, 64, 100)); [[36, "a"], [58, "b"], [26, "b"]].forEach(([h, c], i) => { const x = 40 + i * 40; p.wash(block(x + 2, 232 - h, 24, h - 2), c); p.ink(rect(x, 230 - h, 28, h)) }); p.ink(line(28, 231, 172, 231))
    ;[["第一段", "最大、最小、差得最多的", "约 60 词"], ["第二段", "为什么会这样，两个原因", "约 80 词"], ["第三段", "你怎么看，该怎么办", "约 50 词"]].forEach(([a, b, c], i) => { const y = 16 + i * 80; box(p, 262, y, 384, 64, i === 1 ? "a" : "b", i === 1 ? "sk-a" : ""); p.text(306, y + 38, a, "sk-strong"); p.text(464, y + 38, b); p.text(608, y + 38, c, "sk-soft") }); p.ink(arrow([180, 130], [216, 124], [252, 128])); p.text(454, 264, "数字只挑三四个写，不要全抄", "sk-note")
  }],
  // 一个词学到什么程度
  "en-word": [660, 280, (p) => {
    p.wash(disc(330, 136, 82, 40), "a"); p.ink(oval(330, 136, 84, 42), "sk-a sk-bold"); p.text(330, 143, "maintain", "sk-strong")
    ;[[112, 52, "意思", "保持；维修；坚持认为"], [548, 52, "搭配", "maintain that ..."], [112, 214, "同根", "contain、sustain"], [548, 214, "变形", "maintenance 维护"]].forEach(([x, y, a, b], i) => { const r = x > 330; p.wash(block(x - 97, y - 27, 194, 54), i % 3 ? "a" : "b"); p.ink(rect(x - 100, y - 30, 200, 60)); p.text(x, y - 5, a, "sk-strong"); p.text(x, y + 19, b, "sk-soft"); p.ink(line(r ? 394 : 266, y < 136 ? 108 : 164, r ? 446 : 214, y < 136 ? 76 : 190), "sk-b") })
    p.text(330, 272, "先认得意思，再记搭配，最后才用它写句子", "sk-note")
  }],
  // 完形：两句话往哪边走
  "en-logic": [660, 290, (p) => {
    ;[["顺着走", "and、also、similarly", 0], ["掉头", "but、however、yet", 1], ["前因后果", "so、therefore、thus", 2], ["让一步", "although、while、even if", 3]].forEach(([a, b, i]) => { const x = 14 + (i % 2) * 324, y = 10 + Math.floor(i / 2) * 124; p.wash(block(x + 3, y + 3, 100, 98), i % 2 ? "a" : "b"); p.ink(rect(x, y, 308, 104)); p.text(x + 208, y + 44, a, "sk-strong"); p.text(x + 208, y + 74, b, "sk-soft"); const c = i % 2 ? "sk-a" : "sk-b"
      if (i === 0) p.ink(arrow([x + 18, y + 38], [x + 50, y + 36], [x + 86, y + 38]) + arrow([x + 18, y + 68], [x + 50, y + 66], [x + 86, y + 68]), c)
      if (i === 1) p.ink(arrow([x + 18, y + 32], [x + 60, y + 28], [x + 82, y + 52], [x + 60, y + 76], [x + 20, y + 74]), c)
      if (i === 2) p.ink(oval(x + 28, y + 52, 13) + oval(x + 78, y + 52, 13) + arrow([x + 43, y + 52], [x + 52, y + 50], [x + 63, y + 52]), c)
      if (i === 3) p.ink(arrow([x + 74, y + 74], [x + 50, y + 80], [x + 26, y + 72]) + arrow([x + 20, y + 44], [x + 52, y + 32], [x + 88, y + 34]), c) })
    p.text(330, 280, "先判断方向，再去看选项", "sk-note")
  }],
  // 图表作文的题目：运动的饼图和柱状图（数字是虚构的）
  "en-fit": [660, 270, (p) => {
    // 47%、35%、18%，从正上方顺时针
    const cx = 120, cy = 112, R = 78, at = (f) => [cx + R * Math.sin(f * 2 * Math.PI), cy - R * Math.cos(f * 2 * Math.PI)], f1 = (n) => n.toFixed(1), slice = (a, b) => `M${cx} ${cy}L${at(a).map(f1).join(" ")}A${R} ${R} 0 ${b - a > 0.5 ? 1 : 0} 1 ${at(b).map(f1).join(" ")}Z`
    p.wash(slice(0, 0.47), "a"); p.wash(slice(0.47, 0.82), "b"); p.ink(oval(cx, cy, R)); [0, 0.47, 0.82].forEach((a) => p.ink(line(cx, cy, ...at(a))))
    T(p, [[158, 116, "47%", "sk-strong"], [84, 152, "35%", "sk-strong"], [90, 78, "18%", "sk-strong"], [274, 96, "几乎不运动 47%", "sk-soft"], [274, 122, "一周一两次 35%", "sk-soft"], [274, 148, "三次或更多 18%", "sk-soft"], [150, 226, "多久运动一次", "sk-strong"]])
    ;[["没时间", 58, "a"], ["没人一起", 41, "b"], ["没有场地", 22, "b"]].forEach(([n, v, c], i) => { const x = 400 + i * 88, h = v * 2.6; p.wash(block(x + 2, 180 - h, 48, h - 2), c); p.ink(rect(x, 178 - h, 52, h)); p.text(x + 26, 168 - h, v + "%", "sk-strong"); p.text(x + 26, 202, n, "sk-soft") }); p.ink(line(382, 179, 648, 179)); p.text(516, 236, "很少运动的原因", "sk-strong")
  }],
}

// 考研英语十组的小图（88 × 64），顺序和 scripts/topics.mjs 里的 groups 一致；「单词、阅读、翻译和完形、写作」四张沿用原来的
export const englishGroups = {
  // 词表：一本翻开的小册子，几行打了勾
  book: (p) => { p.wash(block(10, 9, 33, 44), "b"); p.ink(poly([44, 12], [10, 8], [10, 52], [44, 57], [78, 52], [78, 8], [44, 12]) + line(44, 12, 44, 57)); p.ink(line(17, 20, 36, 22) + line(17, 31, 36, 33) + line(17, 42, 36, 44)); p.ink(poly([52, 21], [56, 26], [63, 16]) + poly([52, 38], [56, 43], [63, 33]), "sk-a") },
  // 阅读题型：一个题干，分到三种里
  find: (p) => { p.wash(block(8, 23, 24, 20), "a"); p.ink(rect(7, 22, 25, 21)); p.text(19, 39, "?", "sk-strong"); p.ink(arrow([34, 32], [42, 22], [52, 13]) + arrow([34, 33], [43, 33], [52, 33]) + arrow([34, 34], [42, 44], [52, 53]), "sk-b"); p.wash(block(55, 27, 24, 11), "b"); p.ink(rect(54, 6, 25, 13) + rect(54, 26, 25, 13) + rect(54, 46, 25, 13)) },
  // 长难句：一长条，剪掉中间
  sentence: (p) => { p.wash(block(9, 34, 20, 14), "a"); p.wash(block(60, 34, 20, 14), "a"); p.ink(rect(8, 33, 72, 16)); p.ink(line(30, 33, 30, 49) + line(58, 33, 58, 49)); p.ink(curve([31, 30], [44, 12], [57, 30]), "sk-a"); p.ink(line(36, 41, 53, 41), "sk-b") },
  // 新题型：四段错开，箭头排好
  order: (p) => { p.wash(block(9, 7, 28, 12), "a"); p.wash(block(9, 39, 28, 12), "b"); p.ink(rect(8, 6, 28, 13) + rect(8, 22, 28, 13) + rect(8, 38, 28, 13)); p.ink(rect(54, 6, 26, 13) + rect(54, 22, 26, 13) + rect(54, 38, 26, 13)); p.ink(arrow([38, 13], [45, 26], [52, 43]) + arrow([38, 44], [45, 32], [52, 14]), "sk-a"); p.ink(line(38, 28, 52, 28), "sk-b") },
  // 素材和范文：一张写满的纸，旁边在朗读
  recite: (p) => { p.wash(block(10, 21, 30, 9), "a"); p.ink(rect(8, 7, 42, 50)); p.ink(line(15, 17, 42, 17) + line(15, 26, 38, 26) + line(15, 35, 42, 35) + line(15, 44, 34, 44)); p.ink(curve([58, 24], [64, 32], [58, 41]) + curve([66, 18], [75, 32], [66, 47]), "sk-b") },
  // 真题和资料：书架
  shelf: (p) => { p.wash(block(18, 16, 12, 38), "a"); p.wash(block(44, 12, 12, 42), "b"); p.ink(line(8, 55, 80, 55)); p.ink(rect(17, 15, 13, 40) + rect(31, 22, 11, 33) + rect(43, 11, 13, 44)); p.ink(poly([60, 54], [70, 18], [79, 21], [69, 55], [60, 54]), "sk-a") },
}
