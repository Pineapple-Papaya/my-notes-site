// 「books」类栏目：AI 书单精读。笔记库里是 6 本书的复习卡（00–07 主笔记）加 精读/ 里 81 篇逐节精读，
// 网站上按书分到 6 个文件夹：/ai-books/<书>/ 里放这本书的复习卡和逐节精读，每本书一页目录（index.md）。
// 笔记库原文件只读不改；网站上的标题改短（「第8章 注意力机制与 Transformer」），双链按文件名解析，不用改。
import fs from "node:fs"
import path from "node:path"
import { section, row } from "./chapters.mjs"

// 书的编号就是笔记的文件名前缀（01–06），dir 是网址里的文件夹名（只用英文，避免和笔记别名撞车）。
// 书名、作者、定位、难度、篇幅从总览的「六本书一览」表格读，这里只补网址和短名。
export const BOOKS = [
  { no: "01", dir: "nndl-v2", short: "第2版教材" },
  { no: "02", dir: "nndl-ge", short: "通识版" },
  { no: "03", dir: "nndl-practice", short: "案例与实践" },
  { no: "04", dir: "llm-agent", short: "大模型与智能体" },
  { no: "05", dir: "infra-book", short: "深入理解 AI Infra" },
  { no: "06", dir: "agent-book", short: "深入理解 AI Agent" },
]

const stripMd = (s) => s.replace(/\*\*|==/g, "").replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, "$2").trim()

// 总览表格的一行：| [[02 神经网络与深度学习（通识版）\|通识版]] | 邱锡鹏 | **讲“为什么”**：… | ★ | 16 章 / 360 页 |
function readShelf(overview) {
  const rows = [
    ...overview.matchAll(
      /^\|\s*\[\[(0\d [^\]|\\]+?)(?:\\?\|[^\]]+)?\]\]\s*\|\s*([^|]+?)\s*\|\s*(.+?)\s*\|\s*(★+)\s*\|\s*([^|]+?)\s*\|/gm,
    ),
  ]
  return BOOKS.map((b) => {
    const r = rows.find((m) => m[1].startsWith(b.no + " "))
    if (!r) throw new Error(`总览表格里找不到第 ${b.no} 本书`)
    const [, note, author, line, stars, size] = r
    return { ...b, note, name: note.slice(3), author, line: stripMd(line), stars, size }
  })
}

// 只改网站上的 frontmatter：标题改短，去掉 Obsidian 里用的别名（别名会生成跳转页，和书的文件夹撞名）
function frontmatter(text, title) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!m) return `---\ntitle: ${JSON.stringify(title)}\n---\n\n${text}`
  const lines = m[1].split(/\r?\n/)
  const out = []
  for (let i = 0; i < lines.length; i++) {
    if (/^aliases:/.test(lines[i])) {
      while (i + 1 < lines.length && /^\s+-/.test(lines[i + 1])) i++
      continue
    }
    out.push(/^title:/.test(lines[i]) && title ? `title: ${JSON.stringify(title)}` : lines[i])
  }
  return `---\n${out.join("\n")}\n---\n` + text.slice(m[0].length)
}

const count = (text, re) => (text.match(re) ?? []).length
const han = (text) => count(text.replace(/^---[\s\S]*?\n---/, ""), /\p{Script=Han}/gu)

// 第 1 步：复制笔记。返回首页要用的书架信息和统计
export function copyBooks(source, write, notes) {
  const { src } = source
  const c = source.course
  const overviewText = fs.readFileSync(path.join(src, c.overview), "utf8")
  const shelf = readShelf(overviewText)
  const stats = { notes: 0, chapters: 0, hard: 0, questions: 0, maps: 0, han: 0 }
  const add = (rel, text, extra = {}) => {
    write(rel, text)
    const fm = Object.fromEntries(
      [...(text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "").matchAll(/^([A-Za-z_][\w-]*):\s*(.*)$/gm)].map(
        ([, k, v]) => [k, v.replace(/^["']|["']$/g, "").trim()],
      ),
    )
    const n = { source, rel, fm, text, ...extra }
    notes.push(n)
    stats.notes++
    stats.hard += count(text, /^>\s*\[!danger\]/gm)
    stats.questions += count(text, /^\*\*Q\d+\./gm)
    stats.maps += count(text, /^```mermaid/gm)
    stats.han += han(text)
    return n
  }

  // 栏目根目录：总览、试读报告
  const root = {}
  for (const [key, name] of [["overview", c.overview], ["report", c.report]])
    root[key] = add(name, frontmatter(fs.readFileSync(path.join(src, name), "utf8")))

  const deep = fs.readdirSync(path.join(src, c.deepFolder)).filter((f) => /^0\d-\d\d .+\.md$/.test(f))
  for (const book of shelf) {
    const mainText = fs.readFileSync(path.join(src, book.note + ".md"), "utf8")
    // 主笔记的「## 第N章 …」是书的章节名，逐节精读的标题用文件名里的短名
    book.chapterNames = Object.fromEntries(
      [...mainText.matchAll(/^## 第(\d+)章 (.+)$/gm)].map(([, n, t]) => [Number(n), t.trim()]),
    )
    book.main = add(`${book.dir}/${book.note}.md`, frontmatter(mainText, `全书复习卡：${book.name}`), {
      book,
      kind: "main",
    })
    book.chapters = []
    for (const name of deep.filter((f) => f.startsWith(book.no + "-")).sort()) {
      const num = Number(name.slice(3, 5))
      const short = name.slice(6, -3)
      const text = fs.readFileSync(path.join(src, c.deepFolder, name), "utf8")
      const n = add(`${book.dir}/${name}`, frontmatter(text, `第${num}章 ${short}`), { book, kind: "chapter", num, short })
      n.hard = count(text, /^>\s*\[!danger\]/gm)
      n.pages = n.fm.pages ?? ""
      book.chapters.push(n)
      stats.chapters++
    }
  }
  const excerpt = overviewText.match(/^> 1\. \*\*(.+?)\*\*：(.+?)$/m)
  return { shelf, stats, root, excerpt: excerpt ? stripMd(`${excerpt[1]}。${excerpt[2]}`) : "" }
}

// 第 2 步：栏目首页、每本书的目录页、总首页上的入口
export function bookPages(source, data, { esc, href, link, entryHtml, write }) {
  const c = source.course
  const { shelf, stats } = data
  const fmt = (n) => n.toLocaleString("zh-CN")
  const bookHref = (b) => href(source.dest, `${b.dir}/index.md`)
  const pages = (n) => (n.pages ? `<span class="n-desc">p${esc(n.pages)}${n.hard ? `　难点 ${n.hard} 个` : ""}</span>` : "")

  // 每本书一页：书名、作者、篇幅、定位，复习卡在最前，后面是逐节精读
  for (const b of shelf) {
    const rows = b.chapters.map((n) => row(`第 ${n.num} 章`, link(n, n.short), pages(n))).join("")
    const outline =
      `<div class="n-outline n-books"><div class="n-start">` +
      row("复习卡", link(b.main, "全书复习卡"), `<span class="n-desc">每章一节：一句话、思维导图、阅读重点、难点、思考题</span>`) +
      `</div>` +
      section(`${b.chapters[0].num}–${b.chapters.at(-1).num}`, "逐节精读", rows, `${b.chapters.length} 篇`, true) +
      `</div>`
    write(
      `${b.dir}/index.md`,
      `---\ntitle: ${JSON.stringify(`${b.no} ${b.short}`)}\ndescription: ${JSON.stringify(`《${b.name}》，${b.line}`)}\n---\n\n` +
        `<p class="nb-sub">《${esc(b.name)}》，${esc(b.author)} 著，${esc(b.size)}，难度 ${esc(b.stars)}</p>\n\n` +
        `<p class="nb-intro">${esc(b.line)}。先读全书复习卡建立框架，再按章节读逐节精读。</p>\n\n` +
        `<p class="n-catalog-title">本书目录<span>复习卡 1 篇，逐节精读 ${b.chapters.length} 篇</span></p>\n\n` +
        outline +
        "\n",
    )
  }

  // 栏目首页：书架（6 张卡）、构建记录、全部目录、摘录
  const card = (b, i) =>
    `<a class="n-volume" href="${bookHref(b)}" style="--i:${i}">` +
    `<span class="n-vol-no">${b.no}</span>` +
    `<span class="n-vol-stars" role="img" aria-label="难度 ${b.stars.length} 星" title="难度 ${b.stars.length} 星">${esc(b.stars)}</span>` +
    `<strong>${esc(b.short)}</strong>` +
    `<small>《${esc(b.name)}》</small>` +
    `<span class="n-vol-line">${esc(b.line)}</span>` +
    `<span class="n-vol-meta"><span>${esc(b.author)}</span><span>${esc(b.size.replace(/\s+/g, ""))}</span></span>` +
    `</a>`
  const shelfHtml = `<div class="n-shelf">${shelf.map(card).join("")}</div>`

  const term = [
    ["$", "notes build --shelf ai-books"],
    ["›", "读入 6 本书的复习卡", "6 篇"],
    ["›", "展开逐节精读", `${stats.chapters} 篇`],
    ["›", "统计难点框", `${fmt(stats.hard)} 个`],
    ["›", "收集思考题", `${fmt(stats.questions)} 道`],
    ["›", "渲染思维导图", `${fmt(stats.maps)} 张`],
    ["✓", `完成，约 ${Math.round(stats.han / 10000)} 万字`, ""],
  ]
  const termHtml =
    `<div class="nt-term" role="img" aria-label="${esc(`栏目统计：逐节精读 ${stats.chapters} 篇，难点 ${stats.hard} 个，思考题 ${stats.questions} 道，思维导图 ${stats.maps} 张`)}">` +
    `<div class="nt-term-bar"><i></i><i></i><i></i><span>ai-books — build log</span></div>` +
    `<pre>${term
      .map(([p, t, v = ""]) => `<span class="nt-line" data-p="${esc(p)}"><b>${esc(p)}</b> ${esc(t)}${v ? ` <em>${esc(v)}</em>` : ""}</span>`)
      .join("\n")}</pre></div>`

  const start = [
    row("总览", link(data.root.overview, "AI 书单精读·总览"), `<span class="n-desc">六本书的关系、知识地图、阅读路线、术语表</span>`),
    row("自测", link(data.root.report, "高中生试读报告与难点地图"), `<span class="n-desc">读完能答出这些，就算掌握了重点</span>`),
  ].join("")
  const sections = shelf.map((b, i) =>
    section(
      b.no,
      `${esc(b.short)}<em>《${esc(b.name)}》</em>`,
      row("复习卡", link(b.main, "全书复习卡")) + b.chapters.map((n) => row(`第 ${n.num} 章`, link(n, n.short), pages(n))).join(""),
      `${b.chapters.length + 1} 篇`,
      i === 0,
    ),
  )
  const outline = `<div class="n-outline n-books"><div class="n-start">${start}</div>${sections.join("")}</div>`
  const from = data.root.overview
  const quote = data.excerpt ? entryHtml("总览", data.excerpt, from) : ""
  const body = [
    shelfHtml,
    termHtml,
    `<p class="n-catalog-title">全部目录<span>复习卡 6 篇，逐节精读 ${stats.chapters} 篇</span></p>`,
    outline,
    quote,
    `<p class="nb-foot">原书版权归作者所有，这里只放我的读书笔记：复述、补充例子和思考题，书的内容以原书为准。笔记里标“实测”的数字是本机按书中代码重跑或补做对照得到的；整理和排版由 Claude 帮忙。</p>`,
  ]
  const metric = `${shelf.length} 本书`
  return {
    body,
    count: `${shelf.length} 本书，${stats.chapters} 篇精读`,
    go: from ? `从这里开始：${link(from, "AI 书单精读·总览")}` : "",
    metric,
    quick: from ? href(source.dest, from.rel) : bookHref(shelf[0]),
    quickLabel: `${stats.chapters} 篇精读`,
    stat: `${c.folderTitle} ${shelf.length} 本书、精读 ${stats.chapters} 篇、难点 ${stats.hard} 个`,
    stats,
  }
}
