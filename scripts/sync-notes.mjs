// 把 Obsidian 笔记库同步到 Quartz 的 content/ 目录，并生成网站的总首页和每门课的首页。
// 用法：node scripts/sync-notes.mjs
// 笔记库原文件只读不改；content/<dest> 每次会被清空后重新生成。
//
// 网站结构：几门课完全分开，不混放。
//   /             总首页（content/index.md，模板 scripts/home.template.md）：只放每门课的入口
//   /<dest>/      课程首页（content/<dest>/index.md，本脚本生成）：只有这门课的摘录、目录、笔记、概念
//   /<dest>/...   这门课的笔记、附件、网页版
import { labOutline, runLabel, studyMap, studyOutline } from "./chapters.mjs"
import { copyBooks, bookPages } from "./books.mjs"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { slugifyFilePath } from "@quartz-community/utils"

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const WEB_NOTES = "D:/new skill/ai infra and RL/网页笔记" // 「网页笔记」生成器的输出目录

// 以后要加其他笔记库（CS231n、考研数学……），在这里加一项即可。
// course.kind:
//   "study"：边学边记的学习笔记。课程首页按「- [x] 第 N 章」显示进度，并列出笔记、概念、学习证明
//   "notes"：整门课的图文讲解笔记。课程首页按目录列出每一篇；每篇另有网页版（带交互小实验）
// 文字说明：blurb 写在总首页的入口里，intro 写在课程首页（{{home}} = 学习主页链接，{{count}} = 篇数）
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
    course: {
      kind: "study",
      folderTitle: "How-Agentic", // 左侧目录里的栏目名，也是课程首页的标题
      subtitle: "从零开始设计智能体",
      meta: "Datawhale 开源教程",
      blurb: "边学边记的笔记。每学完一章写一份学习证明，记下读了什么、跑了哪些代码、结果怎样。",
      intro:
        "我在跟着这门教程学写智能体。每学一节记一篇笔记；每学完一章写一份学习证明，记下读了什么、跑了哪些代码、结果怎样。学习方式和进度表在{{home}}里。",
      home: "00 How-Agentic 学习主页.md", // 章节进度从这篇的「- [x] 第 N 章」复选框读取
      noteFolder: "学习笔记",
      conceptFolder: "概念",
      proofFolder: "学习证明",
      original: "https://datawhalechina.github.io/how-agentic/zh/",
    },
  },
  {
    // 这个库里还有每日学习、资源状态等私人记录：只发布「课程笔记」和它们用到的图
    src: "D:/Obsidian 知识库/AI 学习库/RL",
    dest: "agentic-rl",
    notesFolder: "课程笔记", // 笔记直接放在栏目下：/agentic-rl/rl01-loss-functions
    attachFolder: "附件", // 只复制笔记里用到的图
    web: "rl", // 网页版：网页笔记/rl/*.html → /agentic-rl/web/*.htm
    course: {
      kind: "notes",
      folderTitle: "Agentic RL",
      subtitle: "智能体强化学习实验",
      meta: "Datawhale agentic-rl-lab 开源教程的图文讲解",
      blurb: "整门课的图文讲解，从损失函数和 GRPO 讲到搜索、工具调用和 SWE-Gym。每篇都有网页版，里面的小实验可以直接动手操作。",
      intro:
        "agentic-rl-lab 整门课 {{count}} 篇的图文讲解。先看图，再看字，★★★ 的地方多停一会儿；从导读的学习地图开始读最顺。每篇开头有「打开网页版」，网页版里的交互小实验可以直接动手操作。",
      repo: "agentic-rl-lab",
      license: "Apache-2.0",
      prefix: "RL",
      toc: "RL 课程笔记目录.md", // 目录顺序取自这篇的表格；它本身不单独发布
      start: "RL导读 学习地图.md", // 从这篇开始读；课程首页的摘录取它的「眼前一亮」
      original: "https://datawhalechina.github.io/agentic-rl-lab/",
    },
  },
  {
    src: "D:/Obsidian 知识库/AI 学习库/AI Infra",
    dest: "ai-infra",
    notesFolder: "课程笔记",
    attachFolder: "附件",
    web: "infra",
    course: {
      kind: "notes",
      folderTitle: "AI Infra",
      subtitle: "在 AMD 平台上部署、微调与写算子",
      meta: "Datawhale hello-rocm 开源教程的图文讲解",
      blurb: "整门课的图文讲解，从 ROCm 环境、模型部署和微调讲到手写 HIP 算子。共 {{count}} 篇图文笔记，其中 {{labs}} 篇可以动手做实验。",
      intro:
        "hello-rocm 整门课 {{count}} 篇图文笔记，建议先读导读里的学习地图。每篇都可以打开网页版，其中 {{labs}} 篇提供交互实验。",
      repo: "hello-rocm",
      license: "MIT",
      prefix: "IF",
      toc: "IF 课程笔记目录.md",
      start: "IF导读 学习地图.md",
      original: "https://github.com/datawhalechina/hello-rocm",
    },
  },
  {
    // 六本 AI 书的读书笔记：复习卡 + 逐节精读。勘误清单、复核任务是整理用的工作文件，不发布
    src: "D:/Obsidian 知识库/ai/AI 书单精读",
    dest: "ai-books",
    course: {
      kind: "books",
      folderTitle: "AI 书单精读",
      subtitle: "六本 AI 书的复习卡与逐节精读",
      meta: "邱锡鹏、李博杰的六本中文 AI 书",
      blurb:
        "从神经网络基础读到大模型、算力系统和智能体工程。每本书一份全书复习卡，每章一篇逐节精读：思维导图、难点、折叠的思考题，实践书里的数字在本机重跑核对过。",
      intro:
        "六本书按“为什么 → 是什么 → 怎么写 → 大模型 → 跑在什么上 → 怎样做成可靠的 Agent”排开。每本书先读全书复习卡建立框架，再按章节读逐节精读；零基础建议从通识版开始，总览里有三条阅读路线和术语表。",
      overview: "00 AI 书单精读·总览.md",
      report: "07 高中生试读报告与难点地图.md",
      deepFolder: "精读",
    },
  },
]

const toPosix = (p) => p.split(path.sep).join("/")
const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
// 写成从网站根目录算起的地址（不带 ./）：Quartz 会把 ./ 开头的链接当成相对当前文件夹，课程首页在子文件夹里会指错
const href = (dest, rel) => slugifyFilePath(`${dest}/${rel}`)
// 网页笔记里的课程目录（rl、infra）→ 网站里的栏目
const webDest = Object.fromEntries(SOURCES.filter((s) => s.web).map((s) => [s.web, s.dest]))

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

// ---------- 「notes」类课程笔记的整理 ----------
// 网站不用表情符号做装饰（见 DESIGN.md）。只去掉以表情样式显示的字符；★ 深度标记、✓、→ 保留，代码里的不动。
const PICTO =
  /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|\u26A0)(?:\u200D(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F?))*[ \t]?/gu
function outsideCode(text, fn) {
  let fence = null
  return text
    .split("\n")
    .map((line) => {
      const m = line.replace(/^(\s*>)+\s?/, "").match(/^\s*(`{3,}|~{3,})/)
      if (m) {
        if (!fence) fence = m[1][0]
        else if (m[1][0] === fence) fence = null
        return line
      }
      if (fence) return line
      return line.replace(/(`+)[\s\S]*?\1|[^`]+/g, (part) => (part.startsWith("`") ? part : fn(part)))
    })
    .join("\n")
}

// 网页版链接：笔记库里写的是本机 file:/// 地址；网站上换成本课栏目下的 web/*.htm，在新标签页打开
const WEB_LINK = /\[([^\]]*)\]\(file:\/\/\/[^)\s]*?%E7%BD%91%E9%A1%B5%E7%AC%94%E8%AE%B0\/(\w+)\/([\w.-]+)\.html(#[^)\s]*)?\)/g
const webAnchor = (url, text) =>
  `<a href="${url}" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">${text}</a>`

function rewriteCourseNote(text) {
  const [, fmText = "", body = text] = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/) ?? []
  // 页面标题用正文一级标题（带 RL01、IF03 这样的编号），左侧目录和搜索结果里一眼看出是哪门课的第几篇
  const h1 = body.match(/^# (.+)$/m)?.[1].trim()
  const pageTitle = h1 ? h1.replace(/^(RL|IF)(?=[^\x00-\x7F])/, "$1 ") : null // 「RL导读」→「RL 导读」，排在 RL00 前面
  const fm = fmText
    .split(/\r?\n/)
    .filter((l) => !/^webnote:/.test(l)) // 本机路径不放进网站
    .map((l) => (pageTitle && /^title:/.test(l) ? `title: ${JSON.stringify(pageTitle)}` : l))
    .join("\n")
  let out = body.replace(WEB_LINK, (m, label, dir, name, hash = "") => {
    const dest = webDest[dir]
    if (!dest) return label
    return webAnchor(`${dest}/web/${name}.htm${hash}`, /浏览器/.test(label) ? "打开网页版" : label)
  })
  out = out.replace(/\[([^\]]*)\]\(file:\/\/\/[^)]*\)/g, "$1") // 其余本机链接只留文字
  out = outsideCode(out, (s) => s.replace(PICTO, ""))
  return `---\n${fm}\n---\n${out}`
}

// 网页版是自包含的 HTML。复制成 .htm：Quartz 会把 .html 当成页面地址去掉扩展名，.htm 原样发布
function rewriteWebPage(html, dir) {
  const assets = '<link rel="stylesheet" href="../../static/night-lab.css"><script defer src="../../static/night-lab.js"></script>'
  return html.replace("</head>", assets + "</head>").replace(/href="([^"]*)"/g, (m, url) => {
    if (/^(https?:|mailto:|#|data:)/.test(url)) return m
    let mm
    if (/^\.\.\/index\.html(#.*)?$/.test(url)) return `href="../"` // 总目录 → 本课的课程首页
    if ((mm = url.match(/^\.\.\/(\w+)\/([\w.-]+)\.html(#.*)?$/))) {
      const dest = webDest[mm[1]]
      if (!dest) return m
      return `href="${mm[1] === dir ? "" : `../../${dest}/web/`}${mm[2]}.htm${mm[3] ?? ""}"`
    }
    if ((mm = url.match(/^([\w.-]+)\.html(#.*)?$/))) return `href="${mm[1]}.htm${mm[2] ?? ""}"`
    return m
  })
}

// ---------------- 1. 复制笔记 ----------------
let total = 0
const notes = [] // 首页用：{ source, rel, fm, text }
const writers = new Map() // dest → 往这门课栏目里写文件的函数（课程首页最后再写）
for (const source of SOURCES) {
  const { src, dest } = source
  const c = source.course
  if (!fs.existsSync(src)) throw new Error(`找不到笔记库：${src}`)
  const target = path.join(SITE, "content", dest)
  fs.rmSync(target, { recursive: true, force: true })
  let copied = 0
  const skipped = []
  const write = (rel, data) => {
    const to = path.join(target, rel)
    fs.mkdirSync(path.dirname(to), { recursive: true })
    fs.writeFileSync(to, data, typeof data === "string" ? "utf8" : undefined)
    copied++
    total++
  }
  writers.set(dest, write)

  if (c?.kind === "books") {
    source.data = copyBooks(source, write, notes)
    const s = source.data.stats
    console.log(`✓ ${src} → content/${dest}：${source.data.shelf.length} 本书，笔记 ${s.notes} 篇（逐节精读 ${s.chapters} 篇）`)
  } else if (c?.kind === "notes") {
    const noteDir = path.join(src, source.notesFolder)
    const attachDir = path.join(src, source.attachFolder)
    const used = new Set()
    for (const name of fs.readdirSync(noteDir).filter((f) => f.endsWith(".md"))) {
      if (name === c.toc) continue // 目录变成课程首页
      const out = rewriteMarkdown(rewriteCourseNote(fs.readFileSync(path.join(noteDir, name), "utf8")), dest)
      for (const m of out.matchAll(/!\[\[([^\]|#]+)/g)) used.add(m[1].trim())
      write(name, out)
      notes.push({ source, rel: name, fm: frontmatter(out), text: out })
    }
    for (const name of [...used].sort()) {
      const from = path.join(attachDir, name)
      if (fs.existsSync(from)) write(`${source.attachFolder}/${name}`, fs.readFileSync(from))
      else console.warn(`    ! 笔记里用到的图不在附件里：${name}`)
    }
    for (const f of fs.readdirSync(attachDir)) if (!used.has(f)) skipped.push(`${source.attachFolder}/${f}（课程笔记没用到）`)

    // 网页版
    const webDir = path.join(WEB_NOTES, source.web)
    let webCount = 0
    for (const name of fs.readdirSync(webDir).filter((f) => f.endsWith(".html"))) {
      const html = fs.readFileSync(path.join(webDir, name), "utf8")
      write(`web/${name.replace(/\.html$/, ".htm")}`, rewriteWebPage(html, source.web))
      webCount++
    }
    const count = notes.filter((n) => n.source === source).length
    console.log(`✓ ${src}/${source.notesFolder} → content/${dest}：笔记 ${count} 篇，图 ${used.size} 张，网页版 ${webCount} 页`)
  } else {
    for (const rel of walk(src)) {
      if (source.exclude.some((re) => re.test(rel))) {
        skipped.push(rel)
        continue
      }
      const from = path.join(src, rel)
      if (rel.endsWith(".md")) {
        let text = fs.readFileSync(from, "utf8")
        // 个人工作区和发布说明只保留在本地笔记中，归档记录正文保持原样。
        if (c?.kind === "study" && rel === c.home) {
          // 课程首页已经占用同名路径，公开版不再为学习主页生成这个重定向。
          text = text.replace(/^  - How-Agentic\r?\n/m, "")
          text = text.replace(/^> 仓库在 .+02 网站发布指南.+$/m, "> 运行环境和依赖配置见 [[01 运行环境准备]]。")
        }
        if (c?.kind === "study" && rel.endsWith("/answer.md") && !text.startsWith("---")) {
          const label = path.basename(path.dirname(rel))
          text = `---\ntitle: ${JSON.stringify(label)}\n---\n\n${text}`
        }
        // 行程和每轮回答原来没有标题，网站上全叫 itinerary、turn-1。只给发布的副本补标题，正文不动
        if (c?.kind === "study" && /\/(itinerary|turn-\d+)\.md$/.test(rel) && !text.startsWith("---")) {
          const label = path.basename(path.dirname(rel))
          text = `---\ntitle: ${JSON.stringify(`${label} · ${runLabel(path.basename(rel, ".md"))}`)}\n---\n\n${text}`
        }
        write(rel, rewriteMarkdown(text, dest))
        notes.push({ source, rel, fm: frontmatter(text), text })
      } else {
        write(rel, fs.readFileSync(from))
      }
    }
    console.log(`✓ ${src} → content/${dest}：复制 ${copied} 个文件，跳过 ${skipped.length} 个`)
  }
  for (const s of skipped) console.log(`    跳过 ${s}`)
}
const leftover = notes.filter((n) => n.source.course?.kind === "notes" && n.text.includes("file:///"))
if (leftover.length) console.warn(`! 还有本机 file:/// 链接：${leftover.map((n) => n.rel).join("、")}`)

// ---------------- 2. 课程首页和总首页（实验记录本风格，见 DESIGN.md） ----------------
const inFolder = (n, folder) => folder && n.rel.startsWith(folder + "/")
const isStudy = (n) => n.source.course?.kind === "study"
const isProof = (n) => isStudy(n) && inFolder(n, n.source.course.proofFolder) && path.basename(n.rel).includes("学习证明")
const isNote = (n) => isStudy(n) && inFolder(n, n.source.course.noteFolder)
const title = (n) => n.fm.title || path.basename(n.rel, ".md")
const plain = (s) => s.replace(/\*\*|__|`/g, "").replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, "$2").trim()
const chNum = (s) => (String(s ?? "").match(/第\s*(\d+)\s*章/) ?? [])[1]
// 笔记排序：按章节，正篇在前、补充在后
const noteOrder = (a, b) =>
  Number(chNum(a.fm.chapter) ?? 0) - Number(chNum(b.fm.chapter) ?? 0) ||
  Number(title(a).includes("补充")) - Number(title(b).includes("补充")) ||
  title(a).localeCompare(title(b), "zh")
const link = (n, text = title(n)) => `<a href="${href(n.source.dest, n.rel)}">${esc(text)}</a>`

// 链到笔记里的某一节；html 是已经转义好的内容
const linkTo = (n, id, html, cls = "") =>
  `<a${cls ? ` class="${cls}"` : ""} href="${href(n.source.dest, n.rel)}${id ? "#" + id : ""}">${html}</a>`

// 方格纸摘录：边学边记的课取最新一章正篇笔记的「一句话总结」；讲解笔记取导读里「眼前一亮」的标题
function excerpt(source, mine) {
  const c = source.course
  if (c.kind === "study") {
    const best = mine
      .filter(isNote)
      .map((n) => ({ n, m: n.text.match(/^>?\s*\*\*一句话总结\*\*\s*[：:]\s*(.+)$/m) }))
      .filter((x) => x.m)
      .sort((a, b) => noteOrder(b.n, a.n))[0]
    if (!best) return ""
    const ch = chNum(best.n.fm.chapter)
    return entryHtml(ch ? `第 ${ch} 章` : "", plain(best.m[1]), best.n)
  }
  const start = mine.find((n) => n.rel === c.start)
  const m = start?.text.match(/^> \[!example\][-+]? 眼前一亮 · (.+)$/m)
  return m ? entryHtml("导读", plain(m[1]), start) : ""
}
const entryHtml = (label, text, from) =>
  `<div class="nb-entry">` +
  (label ? `<p class="nb-date">${esc(label)}</p>` : "") +
  `<blockquote class="nb-quote"><p>${esc(text)}</p></blockquote>` +
  `<span class="nb-cite">摘自 ${link(from)}</span>` +
  `</div>`

const homeCards = []
const stats = []
for (const source of SOURCES.filter((s) => s.course)) {
  const c = source.course
  const mine = notes.filter((n) => n.source === source)
  const describe = (text) =>
    text.replace("{{count}}", String(mine.length))
      .replace("{{labs}}", String(mine.filter((n) => n.text.includes(".htm#w-")).length))
  const original = c.original ? `<a href="${esc(c.original)}">在线阅读原文</a>` : ""
  const body = [] // 课程首页的内容，从上到下
  let count = "" // 课名后面写的进度或篇数
  let go = "" // 总首页入口里「从哪篇开始」
  let quick = { metric: "", href: "", label: "", icon: "" } // 总首页卡片右侧的小标签和快捷入口

  if (c.kind === "books") {
    const r = bookPages(source, source.data, { esc, href, link, entryHtml, write: writers.get(source.dest) })
    body.push(...r.body)
    count = r.count
    go = r.go
    quick = { metric: r.metric, href: r.quick, label: r.quickLabel, icon: "books" }
    stats.push(r.stat)
    source.data.totals = r.stats
  } else if (c.kind === "notes") {
    // 目录顺序取自「课程笔记目录」的表格：| 篇 | [[笔记]] | 分组 | 一句话 |
    const tocText = fs.readFileSync(path.join(source.src, source.notesFolder, c.toc), "utf8")
    const rows = [...tocText.matchAll(/^\|\s*([^|]+?)\s*\|\s*\[\[([^\]|]+)(?:\|[^\]]*)?\]\]\s*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|/gm)]
      .map(([, num, file, group, line]) => ({ num, file, group, line, note: mine.find((n) => n.rel === `${file}.md`) }))
      .filter((r) => r.note)
    const items = labOutline(rows, c.prefix, { esc, link, webAnchor })
    count = `${rows.length} 篇`
    body.push(
      `<p class="nb-intro">${esc(describe(c.intro))}</p>`,
      `<p class="n-catalog-title">章节目录<span>${count}</span></p>`,
      items,
      excerpt(source, mine),
      `<p class="nb-foot">原教程 <a href="${esc(c.original)}">${esc(c.repo)}</a> 以 ${esc(c.license)} 协议开源；这里的讲解、配图和网页版是 Claude 帮我整理的。</p>`,
    )
    const start = mine.find((n) => n.rel === c.start)
    if (start) go = `从这里开始：${link(start)}`
    quick = { metric: `${rows.length} 篇笔记`, href: `${href(source.dest, "index.md")}#labs`, label: `${describe("{{labs}}")} 个实验`, icon: "lab" }
    stats.push(`${c.folderTitle} ${rows.length} 篇`)
  } else {
    const home = mine.find((n) => n.rel === c.home)
    const chapters = [...(home?.text ?? "").matchAll(/^- \[( |x)\] 第 ?(\d+) ?章\s*([^\n·]*)/gm)].map((m) => ({
      done: m[1] === "x",
      num: m[2],
      name: m[3].trim(),
    }))
    const done = chapters.filter((ch) => ch.done).length
    const daily = mine.filter(isNote).sort(noteOrder)
    const concepts = mine.filter((n) => inFolder(n, c.conceptFolder))
    const latest = daily.filter((n) => !title(n).includes("补充")).at(-1)
    const latestNum = chNum(latest?.fm.chapter)
    count = `已完成 ${done} / ${chapters.length} 章` + (latestNum ? `，笔记更新至第 ${latestNum} 章` : "")
    body.push(
      `<p class="nb-intro">${esc(c.intro).replace("{{home}}", home ? link(home, "学习主页") : "学习主页")}</p>`,
      `<p class="n-map-title" id="map">总思维导图<span>点一处，跳到那篇笔记</span></p>`,
      studyMap(chapters, mine, c.folderTitle, { link, linkTo, esc, chNum, title, isNote, isProof }),
      `<p class="n-catalog-title">章节目录<span>${count}</span></p>`,
      studyOutline(chapters, mine, latestNum, { link, esc, chNum, title, isNote, isProof }),
      excerpt(source, mine),
    )
    if (latest) go = `最近一篇：${link(latest)}`
    quick = { metric: count.split("，")[0], href: latest ? href(source.dest, latest.rel) : "", label: latestNum ? `读第${latestNum}章` : "最新笔记", icon: "book" }
    stats.push(`${c.folderTitle} 完成 ${done}/${chapters.length} 章、笔记 ${daily.length} 篇、概念 ${concepts.length} 个`)
  }

  // 课程首页：左侧目录里显示 folderTitle；讲解笔记的目录那篇的旧名字留作别名，[[RL 课程笔记目录]] 还能链到这里
  const aliases = c.toc ? `aliases:\n  - ${JSON.stringify(c.toc.replace(/\.md$/, ""))}\n` : ""
  writers.get(source.dest)(
    "index.md",
    `---\ntitle: ${JSON.stringify(c.folderTitle)}\ndescription: ${JSON.stringify(`${c.subtitle}。${describe(c.blurb)}`)}\n${aliases}---\n\n` +
      `<p class="nb-sub">${esc(c.subtitle)}。${esc(c.meta)}${original ? "，" + original : ""}</p>\n\n` +
      body.filter(Boolean).join("\n\n") +
      "\n",
  )

  // 总首页上这门课的入口：课名、篇数或进度、一句介绍、从哪篇开始
  homeCards.push(
    `<p class="nb-h nb-course" data-course="${esc(source.dest)}" data-experiments="${c.kind === "notes" ? describe("{{labs}}") : 0}" data-metric="${esc(quick.metric)}" data-quick="${esc(quick.href)}" data-quick-label="${esc(quick.label)}" data-quick-icon="${esc(quick.icon)}"><a href="${href(source.dest, "index.md")}">${esc(c.folderTitle)}：${esc(c.subtitle)}</a><span class="nb-count">${count}</span></p>` +
      `<p class="nb-sub">${esc(c.meta)}${original ? "，" + original : ""}</p>` +
      `<p class="nb-desc">${esc(describe(c.blurb))}</p>` +
      (go ? `<p class="nb-go">${go}</p>` : ""),
  )
}

// 总首页的数字条：几门课、多少篇笔记、多少个交互实验、多少篇逐节精读（纯文字，脚本再做成数字滚动）
function homeStats() {
  const courses = SOURCES.filter((s) => s.course)
  const labs = notes.filter((n) => n.source.course?.kind === "notes" && n.text.includes(".htm#w-")).length
  const books = courses.find((s) => s.course.kind === "books")?.data?.totals
  const cells = [
    ["courses", courses.length, "门课程"],
    ["notes", notes.length, "篇笔记"],
    ["labs", labs, "个交互实验"],
    ...(books ? [["hard", books.hard, "个难点框"]] : []),
  ]
  return `<p class="nb-stats">${cells.map(([k, v, u]) => `<span data-k="${k}" data-v="${v}">${v} ${u}</span>`).join("")}</p>`
}

const template = fs.readFileSync(path.join(SITE, "scripts", "home.template.md"), "utf8")
const homePage = template
  .replace(/<!--[\s\S]*?-->\n*/g, "") // 模板里的说明注释不放进网站
  .replace("{{courses}}", homeCards.join("\n\n") + "\n\n" + homeStats())
fs.writeFileSync(path.join(SITE, "content", "index.md"), homePage, "utf8")

console.log(`✓ 总首页和课程首页已生成：${stats.join("；")}`)
console.log(`同步完成，共 ${total} 个文件。`)
