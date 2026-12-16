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
      /^02 网站发布指南\.md$/, // 建站说明，不是学习笔记
    ],
    // 首页课程卡片用的信息
    course: {
      folderTitle: "How-Agentic", // 左侧目录里显示的栏目名
      name: "How-Agentic：从零开始设计智能体",
      meta: "Datawhale 开源教程",
      home: "00 How-Agentic 学习主页.md", // 章节进度从这篇的「- [x] 第 N 章」复选框读取
      noteFolder: "学习笔记",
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

// ---------------- 2. 生成首页（实验记录本风格，见 DESIGN.md） ----------------
const inFolder = (n, folder) => folder && n.rel.startsWith(folder + "/")
const isProof = (n) => inFolder(n, n.source.course?.proofFolder) && path.basename(n.rel).includes("学习证明")
const title = (n) => n.fm.title || path.basename(n.rel, ".md")
const plain = (s) => s.replace(/\*\*|__|`/g, "").replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, "$2").trim()
const chNum = (s) => (String(s ?? "").match(/第\s*(\d+)\s*章/) ?? [])[1]
const isNote = (n) => inFolder(n, n.source.course?.noteFolder)
// 笔记排序：按章节，正篇在前、补充在后
const noteOrder = (a, b) =>
  Number(chNum(a.fm.chapter) ?? 0) - Number(chNum(b.fm.chapter) ?? 0) ||
  Number(title(a).includes("补充")) - Number(title(b).includes("补充")) ||
  title(a).localeCompare(title(b), "zh")

// 1. 方格纸摘录：最新一章正篇笔记里的「一句话总结」
const withSummary = notes
  .filter(isNote)
  .map((n) => ({ n, m: n.text.match(/^>?\s*\*\*一句话总结\*\*\s*[：:]\s*(.+)$/m) }))
  .filter((x) => x.m)
  .sort((a, b) => noteOrder(b.n, a.n))
let entry = ""
if (withSummary.length) {
  const { n, m } = withSummary[0]
  const ch = chNum(n.fm.chapter)
  entry =
    `<div class="nb-entry">` +
    (ch ? `<p class="nb-date">第 ${ch} 章</p>` : "") +
    `<blockquote class="nb-quote"><p>${esc(plain(m[1]))}</p></blockquote>` +
    `<span class="nb-cite">摘自 <a href="${href(n.source.dest, n.rel)}">${esc(title(n))}</a></span>` +
    `</div>`
}

// 2. 课程目录页
let chaptersDone = 0
let chaptersTotal = 0
const courseHtml = []
for (const source of SOURCES.filter((s) => s.course)) {
  const c = source.course
  const mine = notes.filter((n) => n.source === source)
  const home = mine.find((n) => n.rel === c.home)
  const proofs = mine.filter(isProof)
  const chapters = [...(home?.text ?? "").matchAll(/^- \[( |x)\] 第 ?(\d+) ?章\s*([^\n·]*)/gm)].map((m) => ({
    done: m[1] === "x",
    num: m[2],
    name: m[3].trim(),
  }))
  const done = chapters.filter((ch) => ch.done).length
  chaptersDone += done
  chaptersTotal += chapters.length
  const rows = chapters
    .map((ch) => {
      const proof = proofs.find((p) => chNum(p.fm.chapter) === ch.num)
      const meta = ch.done ? (proof ? `<a href="${href(source.dest, proof.rel)}">✓ 学习证明</a>` : "✓") : ""
      return (
        `<li class="${ch.done ? "done" : ""}"><span class="ch">第 ${ch.num} 章</span>` +
        `<span class="t">${esc(ch.name)}</span><span class="leader"></span>` +
        `<span class="meta">${meta}</span></li>`
      )
    })
    .join("")
  const courseTitle = home ? `<a href="${href(source.dest, home.rel)}">${esc(c.name)}</a>` : esc(c.name)
  courseHtml.push(
    `<p class="nb-h">${courseTitle}<span class="nb-count">${done} / ${chapters.length} 章</span></p>` +
      `<p class="nb-sub">${esc(c.meta)}，<a href="${esc(c.original)}">在线阅读原文</a></p>` +
      `<ol class="nb-toc">${rows}</ol>`,
  )
}

// 3. 笔记：按章节排，正篇、补充、学习证明
const daily = notes.filter(isNote)
const concepts = notes.filter((n) => inFolder(n, n.source.course?.conceptFolder))
const listed = [...daily.sort(noteOrder), ...notes.filter(isProof).sort(noteOrder)]
const recent =
  `<ul class="nb-log">` +
  listed.map((n) => `<li><a href="${href(n.source.dest, n.rel)}">${esc(title(n))}</a></li>`).join("") +
  `</ul>`

// 4. 概念：一段用顿号连起来的链接，重点（★★★）排前面
const conceptHtml =
  `<p class="nb-concepts">` +
  concepts
    .sort((a, b) => (b.fm.depth ?? "").length - (a.fm.depth ?? "").length || title(a).localeCompare(title(b), "zh"))
    .map((n) => `<a href="${href(n.source.dest, n.rel)}">${esc(title(n))}</a>`)
    .join("、") +
  `</p>`

const template = fs.readFileSync(path.join(SITE, "scripts", "home.template.md"), "utf8")
const homePage = template
  .replace(/<!--[\s\S]*?-->\n*/g, "") // 模板里的说明注释不放进网站
  .replace("{{entry}}", entry)
  .replace("{{courses}}", courseHtml.join("\n"))
  .replace("{{recent}}", recent)
  .replace("{{concepts}}", conceptHtml)
fs.writeFileSync(path.join(SITE, "content", "index.md"), homePage, "utf8")

console.log(
  `✓ 首页已生成：笔记 ${daily.length} 篇，概念 ${concepts.length} 个，完成 ${chaptersDone}/${chaptersTotal} 章，摘录${entry ? "已更新" : "（没找到「一句话总结」）"}`,
)
console.log(`同步完成，共 ${total} 个文件。`)
