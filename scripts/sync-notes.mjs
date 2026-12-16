// 把 Obsidian 笔记库同步到 Quartz 的 content/ 目录，并生成网站首页 content/index.md。
// 用法：node scripts/sync-notes.mjs
// 笔记库原文件只读不改；content/<dest> 每次会被清空后重新生成。
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { slugifyFilePath } from "@quartz-community/utils"

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

// 以后要加其他笔记库（CS231n、考研数学……），在这里加一项即可。
const SOURCES = [
  {
    src: "D:/Obsidian 知识库/how agentic",
    dest: "how-agentic", // 网址里的路径：/how-agentic/...
    exclude: [
      /^\.obsidian(\/|$)/, // Obsidian 自己的配置
      /^\.claude(\/|$)/,
      /^\.trash(\/|$)/,
      /^模板(\/|$)/, // 模板不发布
      /(^|\/)messages\.json$/, // 原始对话记录不公开
    ],
    // 首页课程卡片用的信息
    course: {
      folderTitle: "🤖 How-Agentic", // 左侧目录里显示的栏目名
      name: "How-Agentic：从零开始设计智能体",
      meta: "Datawhale 开源教程",
      icon: "🤖",
      home: "00 How-Agentic 学习主页.md", // 章节进度从这篇的「- [x] 第 N 章」复选框读取
      dailyFolder: "每日学习",
      conceptFolder: "概念",
      proofFolder: "学习证明",
      original: "https://datawhalechina.github.io/how-agentic/zh/",
    },
  },
]

const toPosix = (p) => p.split(path.sep).join("/")
const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const href = (dest, rel) => "./" + slugifyFilePath(`${dest}/${rel}`)

function walk(dir, base = dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full, base))
    else out.push(toPosix(path.relative(base, full)))
  }
  return out
}

// 只读最外层的 key: value（够首页用）
function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  const fm = {}
  if (!m) return fm
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/)
    if (kv) fm[kv[1]] = kv[2].replace(/^["']|["']$/g, "").trim()
  }
  return fm
}

// 笔记库里的路径都是相对库根目录写的，放进网站子目录后要补上前缀。
function rewriteMarkdown(text, dest) {
  // Bases 筛选：file.inFolder("每日学习") → file.inFolder("how-agentic/每日学习")
  text = text.replace(/file\.inFolder\("([^"]+)"\)/g, (_, folder) =>
    folder.startsWith(dest + "/") ? `file.inFolder("${folder}")` : `file.inFolder("${dest}/${folder}")`,
  )
  // 带路径的双链：[[学习证明/运行记录/...]] → [[how-agentic/学习证明/运行记录/...]]
  text = text.replace(/(!?\[\[)([^\]|#\n]+\/[^\]|#\n]*)/g, (m, open, target) =>
    target.startsWith(dest + "/") ? m : `${open}${dest}/${target}`,
  )
  return text
}

// ---------------- 1. 复制笔记 ----------------
let total = 0
const notes = [] // 首页用：{ dest, rel, fm, course }
for (const source of SOURCES) {
  const { src, dest, exclude } = source
  if (!fs.existsSync(src)) throw new Error(`找不到笔记库：${src}`)
  const target = path.join(SITE, "content", dest)
  fs.rmSync(target, { recursive: true, force: true })
  let copied = 0
  const skipped = []
  for (const rel of walk(src)) {
    if (exclude.some((re) => re.test(rel))) {
      skipped.push(rel)
      continue
    }
    const from = path.join(src, rel)
    const to = path.join(target, rel)
    fs.mkdirSync(path.dirname(to), { recursive: true })
    if (rel.endsWith(".md")) {
      const text = fs.readFileSync(from, "utf8")
      fs.writeFileSync(to, rewriteMarkdown(text, dest), "utf8")
      notes.push({ source, rel, fm: frontmatter(text), text })
    } else {
      fs.copyFileSync(from, to)
    }
    copied++
  }
  if (source.course) {
    // 栏目首页：决定左侧目录里显示的名字，并给出课程入口
    const c = source.course
    fs.writeFileSync(
      path.join(target, "index.md"),
      `---\ntitle: "${c.folderTitle ?? dest}"\n---\n\n${c.name}（${c.meta}）。从 [[${c.home.replace(/\.md$/, "")}|课程总览]] 开始看，或浏览下面的全部笔记。\n`,
      "utf8",
    )
  }
  total += copied
  console.log(`✓ ${src} → content/${dest}：复制 ${copied} 个文件，跳过 ${skipped.length} 个`)
  for (const s of skipped) console.log(`    跳过 ${s}`)
}

// ---------------- 2. 生成首页 ----------------
const inFolder = (n, folder) => folder && n.rel.startsWith(folder + "/")
const isProof = (n) => inFolder(n, n.source.course?.proofFolder) && path.basename(n.rel).includes("学习证明")
const title = (n) => n.fm.title || path.basename(n.rel, ".md")
const today = new Date().toLocaleDateString("sv-SE") // YYYY-MM-DD

let chaptersDone = 0
let chaptersTotal = 0
const courseHtml = []
for (const source of SOURCES.filter((s) => s.course)) {
  const c = source.course
  const mine = notes.filter((n) => n.source === source)
  const home = mine.find((n) => n.rel === c.home)
  const chapters = [...(home?.text ?? "").matchAll(/^- \[( |x)\] (第 ?\d+ ?章[^\n·]*)/gm)].map((m) => ({
    done: m[1] === "x",
    name: m[2].trim(),
  }))
  const done = chapters.filter((ch) => ch.done).length
  chaptersDone += done
  chaptersTotal += chapters.length
  const pct = chapters.length ? Math.round((done / chapters.length) * 100) : 0
  const dates = mine.map((n) => n.fm.date).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort()
  const latestProof = mine.filter(isProof).sort((a, b) => (a.fm.date ?? "").localeCompare(b.fm.date ?? "")).pop()
  const dots = chapters
    .map((ch) => `<span class="dot${ch.done ? " done" : ""}">${ch.done ? "✓ " : ""}${esc(ch.name.replace(/^第 ?(\d+) ?章\s*/, "第$1章 "))}</span>`)
    .join("")
  const links = [
    home && `<a href="${href(source.dest, home.rel)}">课程总览</a>`,
    latestProof && `<a href="${href(source.dest, latestProof.rel)}">学习证明</a>`,
    c.original && `<a href="${esc(c.original)}">原文</a>`,
  ]
    .filter(Boolean)
    .join("")
  courseHtml.push(
    `<div class="course-card">` +
      `<div class="course-head"><div class="course-icon">${esc(c.icon)}</div><div>` +
      `<p class="course-name">${esc(c.name)}</p>` +
      `<p class="course-meta">${esc(c.meta)}${dates[0] ? ` · 开始于 ${dates[0]}` : ""}</p></div></div>` +
      `<div class="progress"><span style="width:${Math.max(pct, 3)}%"></span></div>` +
      `<div class="progress-label"><span>已完成 ${done} / ${chapters.length} 章</span><span>${pct}%</span></div>` +
      `<div class="chapter-dots">${dots}</div>` +
      `<div class="course-links">${links}</div>` +
      `</div>`,
  )
}

const daily = notes.filter((n) => inFolder(n, n.source.course?.dailyFolder))
const concepts = notes.filter((n) => inFolder(n, n.source.course?.conceptFolder))
const allDates = notes.map((n) => n.fm.date).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort()
const studyDays = allDates.length
  ? Math.floor((new Date(today) - new Date(allDates[0])) / 86400000) + 1
  : 0

const stats =
  `<div class="home-stats">` +
  `<div class="stat"><span class="num">${studyDays}</span><span class="label">学习天数</span></div>` +
  `<div class="stat"><span class="num">${daily.length}</span><span class="label">打卡笔记</span></div>` +
  `<div class="stat"><span class="num">${concepts.length}</span><span class="label">概念卡片</span></div>` +
  `<div class="stat"><span class="num">${chaptersDone}/${chaptersTotal}</span><span class="label">完成章节</span></div>` +
  `</div>`

const recentNotes = notes
  .filter(
    (n) => inFolder(n, n.source.course?.dailyFolder) || isProof(n),
  )
  .filter((n) => /^\d{4}-\d{2}-\d{2}$/.test(n.fm.date ?? ""))
  .sort((a, b) => (b.fm.date + title(b)).localeCompare(a.fm.date + title(a), "zh"))
  .slice(0, 6)
const recent =
  `<ul class="note-list">` +
  recentNotes
    .map((n) => {
      const [, mm, dd] = n.fm.date.split("-")
      const sub = [n.fm.chapter, n.fm.status].filter(Boolean).join(" · ")
      return (
        `<li><a class="note-item" href="${href(n.source.dest, n.rel)}">` +
        `<span class="date-badge"><b>${dd}</b>${Number(mm)}月</span>` +
        `<span><span class="note-title">${esc(title(n))}</span><span class="note-sub">${esc(sub)}</span></span>` +
        `</a></li>`
      )
    })
    .join("") +
  `</ul>`

const conceptHtml =
  `<div class="concept-grid">` +
  concepts
    .sort((a, b) => (b.fm.depth ?? "").length - (a.fm.depth ?? "").length || title(a).localeCompare(title(b), "zh"))
    .map(
      (n) =>
        `<a class="concept" href="${href(n.source.dest, n.rel)}">` +
        `<span class="concept-name">${esc(title(n))}</span>` +
        `<span class="concept-depth">${esc(n.fm.depth ?? "")}</span> ` +
        `<span class="note-sub">${esc(n.fm.chapter ?? "")}</span></a>`,
    )
    .join("") +
  `</div>`

const template = fs.readFileSync(path.join(SITE, "scripts", "home.template.md"), "utf8")
const home = template
  .replace(/<!--[\s\S]*?-->\n*/g, "") // 模板里的说明注释不放进网站
  .replaceAll("{{today}}", today)
  .replace("{{stats}}", stats)
  .replace("{{courses}}", courseHtml.join("\n"))
  .replace("{{recent}}", recent)
  .replace("{{concepts}}", conceptHtml)
fs.writeFileSync(path.join(SITE, "content", "index.md"), home, "utf8")

console.log(
  `✓ 首页已生成：学习 ${studyDays} 天 · 打卡 ${daily.length} 篇 · 概念 ${concepts.length} 张 · 完成 ${chaptersDone}/${chaptersTotal} 章`,
)
console.log(`同步完成，共 ${total} 个文件。`)
