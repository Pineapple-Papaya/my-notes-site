// 首页的三个主题（学习、考研、兴趣），以及「考研」「兴趣」「读论文」几个栏目的页面。读论文放在「学习」里，规则见 papers.mjs。
//
// 笔记从两处来，合在一起：
//   scripts/starters/<栏目>/<科目>/*.md                      起步笔记，跟着网站源码走
//   D:/Obsidian 知识库/网站公开笔记/<考研|兴趣|读论文>/<科目>/…/*.md   自己写的；和起步笔记同名就用自己的那篇
// 「网站公开笔记」整个文件夹都会公开。不想公开的一篇，在属性里写 draft: true。
//
// 想加一个新项目（比如 兴趣/摄影），在「网站公开笔记/兴趣」下新建一个文件夹就行：首页、目录会自动多出它。
// 文件夹里放一篇 简介.md，属性里的 title、description 会当成这个项目的名字和一句话介绍；
// 项目多了，写上 group: 运动 这样的分组，放大的星图和栏目页就会按组排开。
//
// 笔记里可以用：```weiqi 棋谱代码块（写法见 quartz/static/night-weiqi.js）、
// {{fig:图名}}（图在 quartz/static/night-sketch-topics.js）、{{play:ohm|led|plc|stroop}} 小实验，
// {{play:en-…}} 考研英语的练习（种类见 quartz/static/night-play-english.js）。
//
// 写了 app 的项目自己就是一个网站，文件在 apps/<栏目>/<项目>/（怎么发布见 scripts/apps.ts）。app 写卡片上的一句数量；
// 搜索用的介绍取自它 index.html 里的 <noscript>；was 是原来那几篇笔记的名字，旧地址会转过来。
import fs from "node:fs"
import path from "node:path"
import { row } from "./chapters.mjs"
import { drawing, setSeed } from "../quartz/static/night-sketch-art.js"
import { fig as topicFig, groupArt as topicGroups, plainArt, topicArt as topicCards } from "../quartz/static/night-sketch-topics.js"
import { paperCards, paperFig, paperGroups, paperSpots } from "../quartz/static/night-sketch-papers.js"
import { render as weiqi } from "../quartz/static/night-weiqi.js"
import { paperHead, paperKeys, summaries } from "./papers.mjs"

const fig = (name) => paperFig(name) ?? topicFig(name)
const groupArt = { ...topicGroups, ...paperGroups }
const topicArt = { ...topicCards, ...paperCards }

// shape 是首页上的星座：ursa 大熊座、orion 猎户座、cygnus 天鹅座，还有 leo 狮子座、cassiopeia 仙后座留给以后的主题（night-sky.js）
export const AREAS = [
  { id: "study", title: "学习", shape: "ursa", blurb: "跟着课程和书，一章一章学 AI" }, // 里面的课在 sync-notes.mjs 的 SOURCES
  {
    id: "kaoyan",
    title: "考研",
    shape: "orion",
    folder: "考研",
    blurb: "四科分开放",
    intro: "四科分开放，每科一个目录。先读考研全景，弄清考什么、哪天考，再进各科。",
    topics: [
      { id: "english", folder: "英语", title: "考研英语", sub: "单词、阅读、翻译、写作", tag: "100 分", groups: ["单词", "词表", "长难句", "阅读", "阅读题型", "新题型", "翻译和完形", "写作", "素材和范文", "真题和资料"], intro: "{{fig:en-route}}" },
      { id: "math", folder: "数学", title: "考研数学", sub: "高数、线代、概率", tag: "150 分", groups: ["高等数学", "线性代数", "概率论与数理统计", "真题与错题"] },
      { id: "politics", folder: "政治", title: "考研政治", sub: "马原、史纲、思修、时政", tag: "100 分", groups: ["马原", "毛中特和新思想", "史纲", "思修法治", "形势与政策"] },
      { id: "major", folder: "专业课", title: "专业课", sub: "按报考的学校和专业来定", tag: "150 分", groups: ["选校和考试科目", "参考书", "历年真题", "错题"] },
    ],
  },
  {
    id: "hobbies",
    title: "兴趣",
    shape: "cygnus",
    folder: "兴趣",
    blurb: "不为考试，学着玩",
    intro: "不为考试，学着玩。棋盘、牌桌和小实验都能直接动手。",
    topics: [
      { id: "go", app: "8 关，33 节课", title: "围棋", sub: "从零开始，学到能自己下完一盘", was: ["01 气和提子", "02 禁入点和打劫", "03 两只眼才能活", "04 怎么算输赢", "05 开局先占角"] },
      { id: "hardware", folder: "硬件学习", title: "硬件学习", sub: "点亮第一颗 LED，再到单片机和 PLC", groups: ["电路基础", "单片机", "PLC 与自动化", "动手项目"] },
      { id: "psychology", app: "四站，96 题", title: "手绘心理学", sub: "先自己做实验，再看原理", was: ["01 心理学研究什么", "02 为什么会忘", "03 做一次斯特鲁普实验", "04 第一个数字会拉走你", "05 怎么读一项研究"] },
      { id: "riichi", app: "57 节课，18 种练习", title: "日麻", sub: "先学规则和役种，再和电脑打一场" },
      { id: "fitness", app: "114 个动作，能记训练和饮食", title: "手绘健身", sub: "看图学动作，排计划，记重量，算吃什么" },
    ],
  },
  {
    // inside：不单独占一个星座，作为一项放进「学习」。一个研究方向一个文件夹
    id: "papers",
    inside: "study",
    title: "读论文",
    folder: "读论文",
    blurb: "一篇一篇精读，找能做的题目",
    intro: "一个研究方向一个目录。读完一篇，记下它没解决什么，再从这些空白里找题目。",
    unit: ["方向", "个"],
    topics: [
      {
        id: "semantic-segmentation",
        folder: "语义分割",
        title: "语义分割",
        sub: "给每个像素一个类别",
        groups: ["打底", "换一种问法", "大模型特征", "开放词汇", "少标注", "会推理的分割", "怎么算分", "找空白"],
        intro: "{{fig:seg-route}}",
      },
    ],
  },
]

const INTRO = "简介.md"
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const posix = (p) => p.split(path.sep).join("/")
const byName = (a, b) => a.localeCompare(b, "zh", { numeric: true })
const svg = (seed, art, w = 88, h = 64) => (setSeed(seed), drawing(w, h, art))

function split(text) {
  const [, head = "", body = text] = text.replace(/^\uFEFF/, "").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/) ?? []
  const fm = {}
  for (const l of head.split(/\r?\n/)) {
    const kv = l.match(/^([\p{L}_][\p{L}\w-]*):\s*(.*)$/u)
    if (kv) fm[kv[1]] = kv[2].replace(/^["']|["']$/g, "").trim()
  }
  return { fm, head, body }
}
const hidden = (fm) => fm.draft === "true" || fm.publish === "false"

function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue
    const full = path.join(dir, e.name)
    if (e.isDirectory()) walk(full, base, out)
    else out.push(posix(path.relative(base, full)))
  }
  return out
}
const folders = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith(".")).map((e) => e.name) : [])
// 只有图片的文件夹（附件、images……）不算一个项目
const hasNotes = (dir) => walk(dir).some((f) => f.endsWith(".md"))

export function buildTopics({ content, starters, apps, mine, attachRoot, slugify, known = new Set(), log = console }) {
  const has = Boolean(mine) && fs.existsSync(mine)
  if (!has) log.log(`  还没有「${mine}」文件夹，考研和兴趣先只放起步笔记。要自己加笔记，先运行 node scripts/make-folders.mjs`)
  const warn = (s) => log.warn(`    ! ${s}`)
  const pages = [] // 所有要写的笔记
  const areas = AREAS.map((a) => ({ ...a, items: [] }))
  if (has) for (const f of folders(mine)) if (!AREAS.some((a) => a.folder === f)) warn(`「网站公开笔记/${f}」不是网站上的主题，没有发布。现在有：${AREAS.filter((a) => a.folder).map((a) => a.folder).join("、")}`)

  // ---------- 1. 读 ----------
  for (const area of areas.filter((a) => a.folder)) {
    const own = has ? path.join(mine, area.folder) : ""
    const topics = area.topics.map((t) => ({ groups: [], ...t }))
    if (own)
      for (const name of folders(own)) {
        if (topics.some((t) => !t.app && [t.folder, t.title].includes(name)) || !hasNotes(path.join(own, name))) continue
        const taken = topics.some((t) => t.app && t.title === name) // 同名的已经是独立网站，自己写的笔记另成一项
        topics.push({ id: slugify(name).toLowerCase(), folder: name, title: taken ? `${name}笔记` : name, sub: "", groups: [], added: true })
      }
    const read = (dir, topic, starter) => {
      if (!fs.existsSync(dir)) return
      const files = topic ? walk(dir) : fs.readdirSync(dir).filter((f) => f.endsWith(".md"))
      for (const rel of files.filter((f) => f.endsWith(".md")).sort(byName)) {
        const from = path.join(dir, rel)
        const { fm, head, body } = split(fs.readFileSync(from, "utf8"))
        const name = path.posix.basename(rel)
        const old = pages.findIndex((p) => p.area === area && p.topic === topic && path.posix.basename(p.rel) === name)
        if (hidden(fm)) {
          if (old >= 0) pages.splice(old, 1) // 自己写一篇同名的 draft，就能把那篇起步笔记收起来
          continue
        }
        if (topic && !starter && rel === INTRO) {
          Object.assign(topic, { title: fm.title || topic.title, sub: fm.description || topic.sub, intro: body.trim(), group: fm.group || fm["分组"] })
          continue
        }
        const h1 = body.match(/^\s*# (.+)$/m)
        const title = fm.title || (h1 && !body.slice(0, h1.index).trim() ? h1[1].trim() : path.posix.basename(name, ".md"))
        const page = { area, topic, starter, from, rel: starter && old >= 0 ? pages[old].rel : rel, fm, head, title }
        page.body = h1 && h1[1].trim() === title && !body.slice(0, h1.index).trim() ? body.replace(h1[0], "").replace(/^\s+/, "") : body
        page.group = fm.group || fm["分组"] || (rel.includes("/") ? rel.split("/")[0] : "")
        if (old >= 0) pages[old] = { ...page, group: page.group || pages[old].group, fm: { order: pages[old].fm.order, ...fm } }
        else pages.push(page)
      }
    }
    read(path.join(starters, area.id), null, true)
    if (own && fs.existsSync(own)) read(own, null, false)
    for (const t of topics) {
      read(path.join(starters, area.id, t.id), t, true)
      if (own && !t.app) for (const n of new Set([t.folder, t.title])) read(path.join(own, n), t, false)
      // 论文的方向：按每篇笔记的属性，自动多出「论文对照」和「空白清单」两页
      if (area.id === "papers" && pages.some((p) => p.area === area && p.topic === t && (p.fm["论文"] || p.fm["想法"])))
        for (const [i, s] of summaries.entries())
          if (!pages.some((p) => p.area === area && p.topic === t && path.posix.basename(p.rel, ".md") === s.name))
            pages.push({ area, topic: t, starter: true, sum: s, from: "", rel: `${s.name}.md`, fm: { order: i + 1, description: s.description }, head: `description: ${s.description}`, title: s.name, body: "", group: "找空白" })
      t.dest = `${area.id}/${t.id}`
      t.notes = pages.filter((p) => p.area === area && p.topic === t)
    }
    area.list = topics
  }
  for (const p of pages) p.path = `${p.topic?.dest ?? p.area.id}/${p.rel}`
  for (const p of pages) if (p.sum) p.body = p.sum.make(p.topic.notes, slugify, p.topic.groups)

  // ---------- 2. 改写正文 ----------
  // 双链：先在同一科里找，再找同一栏目、另一个栏目；都没有，但别的课里有同名笔记，就留给 Quartz；再没有就只留文字
  const base = (p) => path.posix.basename(p.rel, ".md")
  const short = (p) => (p.area.id === "papers" ? p.title.split("：")[0] : p.title) // 论文笔记的标题是「简称：一句话」，正文里只写简称
  const find = (from, target) => {
    const t = target.replace(/\.md$/, "").trim()
    const hits = pages.filter((p) => base(p) === t.split("/").pop() || p.title === t || short(p) === t)
    return hits.find((p) => p.topic === from.topic && p.area === from.area) ?? hits.find((p) => p.area === from.area) ?? hits[0]
  }
  let everything // 整个笔记库的图片，要用到时才找
  const image = (p, name) => {
    const want = decodeURI(name).trim()
    const near = path.resolve(path.dirname(p.from), want)
    const inside = (f) => attachRoot && !path.relative(attachRoot, f).startsWith("..")
    if (inside(near) && fs.existsSync(near)) return near
    if (!has) return
    const tail = path.posix.basename(posix(want))
    everything ??= walk(attachRoot).filter((f) => !f.endsWith(".md"))
    const hit = everything.filter((f) => path.posix.basename(f) === tail).sort((a, b) => a.length - b.length)
    const root = posix(path.relative(attachRoot, mine)) + "/"
    const best = hit.find((f) => f.startsWith(root)) ?? hit[0]
    return best && path.join(attachRoot, best)
  }
  const images = new Map() // 网站上的路径 → 原文件
  const place = (p, name) => {
    const file = image(p, name)
    if (!file) return warn(`「${p.title}」里的图没找到：${name}`), ""
    let to = `${p.topic?.dest ?? p.area.id}/图片/${path.basename(file)}`
    for (let i = 2; images.has(to) && images.get(to) !== file; i++) to = to.replace(/( \d+)?(\.\w+)$/, ` ${i}$2`)
    images.set(to, file)
    return to
  }
  // 表格里的 | 会被当成分列，所以先还原 [[…]] 里的 \|，改完链接再加回去
  const inline = (p, s) => {
    if (!/^\s*\|/.test(s)) return links(p, s)
    const each = (t, from, to) => t.replace(/\[\[[^\]]*\]\]/g, (m) => m.replace(from, to))
    return each(links(p, each(s, /\\\|/g, "|")), /\|/g, "\\|")
  }
  const links = (p, s) =>
    s
      .replace(/!\[\[([^\]|#]+)(#[^\]|]*)?(\|[^\]]*)?\]\]/g, (m, t, h = "", a = "") => {
        if (/\.(png|jpe?g|gif|webp|svg|avif|bmp|pdf)$/i.test(t.trim())) {
          const to = place(p, t)
          return to ? `![[${to}${a}]]` : `（图片 ${t.trim()} 没找到）`
        }
        const hit = find(p, t)
        return hit ? `![[${hit.path.replace(/\.md$/, "")}${h}${a}]]` : ""
      })
      .replace(/!\[([^\]]*)\]\((?!https?:|data:)<?([^)>]+)>?\)/g, (m, alt, src) => {
        const to = place(p, src.replace(/\s+"[^"]*"$/, ""))
        return to ? `![[${to}${alt ? "|" + alt : ""}]]` : ""
      })
      .replace(/(?<!!)\[\[([^\]|#]*)(#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, (m, t, h = "", a) => {
        if (!t) return m
        const hit = find(p, t)
        if (hit) return `[[${hit.path.replace(/\.md$/, "")}${h}|${a || short(hit)}]]`
        if (known.has(slugify(t.split("/").pop().replace(/\.md$/, "").trim()))) return m
        warn(`「${p.title}」里的链接没有公开的对应笔记，只留文字：${t}`)
        return a || t.split("/").pop()
      })
  // 图上能点的地方：在图的上面盖一层透明的链接，位置按百分比
  const spots = (p, name) => {
    const list = (paperSpots[name] ?? []).flatMap(([t, ...box]) => ((hit) => (hit ? [`<a href="${slugify(hit.path)}" aria-label="${esc(short(hit))}" style="${["left", "top", "width", "height"].map((k, i) => `${k}:${box[i]}%`).join(";")}"></a>`] : []))(find(p, t)))
    return list.length ? `<span class="sk-spots">${list.join("")}</span>` : ""
  }
  const rewrite = (p, text) => {
    const out = []
    let fence = null
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*(`{3,}|~{3,})\s*(\S*)/)
      if (fence) {
        if (m && m[1][0] === fence.mark && !m[2]) {
          if (fence.go) {
            try {
              out.push("", weiqi(fence.lines.join("\n")), "")
            } catch (err) {
              warn(`「${p.title}」里有一张棋谱画不出来：${err.message}`)
            }
          } else out.push(line)
          fence = null
        } else fence.go ? fence.lines.push(line) : out.push(line)
        continue
      }
      if (m) {
        fence = { mark: m[1][0], go: m[2] === "weiqi" || m[2] === "围棋", lines: [] }
        if (!fence.go) out.push(line)
        continue
      }
      const card = line.trim().match(/^\{\{(fig|play):([\w-]+)\}\}$/)
      if (card) {
        try {
          out.push("", card[1] === "fig" ? `<figure class="tp-fig">${fig(card[2])}${spots(p, card[2])}</figure>` : `<div class="np np-${card[2]}" data-play="${card[2]}"><p>这里有一个能动手的${card[2].startsWith("en-") ? "练习" : "小实验"}，打开网页脚本后就会出现。</p></div>`, "")
        } catch (err) {
          warn(err.message)
        }
        continue
      }
      // 行内代码里的双链不动
      out.push(line.replace(/(`+)[\s\S]*?\1|[^`]+/g, (part) => (part.startsWith("`") ? part : inline(p, part))))
    }
    return out.join("\n")
  }
  const write = (rel, data) => {
    const to = path.join(content, rel)
    fs.mkdirSync(path.dirname(to), { recursive: true })
    fs.writeFileSync(to, data)
  }
  for (const a of areas) if (a.folder) fs.rmSync(path.join(content, a.id), { recursive: true, force: true })
  for (const p of pages) {
    const keep = p.head.split(/\r?\n/).filter((l) => l && !/^(title|group|分组|order|draft|publish|permalink|slug|cssclasses?):/.test(l) && !(p.area.id === "papers" && paperKeys.test(l)))
    const top = p.area.id === "papers" ? paperHead(p.fm) : ""
    write(p.path, `---\ntitle: ${JSON.stringify(p.title)}\n${keep.length ? keep.join("\n") + "\n" : ""}---\n\n${top && top + "\n\n"}${rewrite(p, p.body).trim()}\n`)
  }

  // ---------- 3. 目录页 ----------
  const url = (rel) => slugify(rel)
  const order = (a, b) => Number(a.fm.order ?? 1e3) - Number(b.fm.order ?? 1e3) || byName(base(a), base(b))
  const line = (p) => row(p.sum ? "汇总" : p.starter ? "起步" : "笔记", `<a href="${url(p.path)}">${esc(p.title)}</a>`, p.fm.description ? `<span class="n-desc">${esc(p.fm.description)}</span>` : "")
  const block = (code, title, notes, art, open) => {
    const head = `${art}<span class="n-code">${code}</span><strong>${esc(title)}</strong><small>${notes.length ? `${notes.length} 篇` : "等第一篇"}</small>`
    return notes.length
      ? `<details class="n-chapter"${open ? " open" : ""}><summary>${head}</summary><div class="n-items">${notes.sort(order).map(line).join("")}</div></details>`
      : `<div class="n-planned">${head}</div>`
  }
  const thumb = (seed, art) => `<span class="sk-thumb">${svg(seed, art)}</span>`
  const foot = (notes) => (notes.some((p) => p.starter) ? `<p class="nb-foot">标着「起步」的笔记是 Claude 查资料整理的，用到的资料写在篇末。</p>` : "")
  const page = (dest, title, description, sub, body, aliases) =>
    write(`${dest}/index.md`, `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\n${aliases ? `aliases: ${JSON.stringify(aliases)}\n` : ""}---\n\n<p class="nb-sub">${esc(sub)}</p>\n\n${body.filter(Boolean).join("\n\n")}\n`)

  // 独立网站的介绍：它 index.html 里的 .popover-hint，去掉大标题。网页本身会盖住这一页，写它是为了左侧目录、搜索和站点地图
  const intro = (t) => {
    const html = fs.readFileSync(path.join(apps, t.dest, "index.html"), "utf8")
    const text = [...html.matchAll(/<div class="popover-hint">([\s\S]+?)<\/div>/g)].map((m) => m[1].replace(/<h1>.*?<\/h1>/, "").trim()).join("\n\n")
    if (!text) warn(`apps/${t.dest}/index.html 里没有介绍，搜索时找不到它`)
    return text
  }

  for (const area of areas.filter((a) => a.folder)) {
    for (const [ti, t] of area.list.entries()) {
      const first = t.notes.filter((p) => p.group === "start")
      const names = [...t.groups, ...new Set(t.notes.map((p) => p.group).filter((g) => g && g !== "start" && !t.groups.includes(g)))]
      const loose = t.notes.filter((p) => !p.group)
      const groups = names.map((g) => [g, t.notes.filter((p) => p.group === g)])
      if (loose.length) groups.push([names.length ? "还没分组" : "全部笔记", loose])
      const arts = groupArt[t.dest] ?? []
      const many = t.notes.length > 8 // 篇数多的科目只展开「先读」，其余点开再看
      const outline = [
        first.length ? block("先读", "从这里开始", first, "", true) : "",
        // 还没有笔记的分组排在后面
        ...groups
          .map(([g, notes], i) => [notes.length, block(String(i + 1).padStart(2, "0"), g, notes, thumb(ti * 131 + i * 17 + 7, arts[i] ?? plainArt), !many)])
          .sort((a, b) => Math.sign(b[0]) - Math.sign(a[0]))
          .map((x) => x[1]),
      ]
      page(t.dest, t.title, t.sub || `${area.title}：${t.title}`, t.sub, t.app ? [intro(t)] : [
        t.intro ? rewrite({ area, topic: t, from: path.join(mine || "", area.folder, t.folder, INTRO), title: t.title }, t.intro) : "",
        `<p class="n-catalog-title">笔记目录<span>${t.notes.length} 篇</span></p>`,
        `<div class="n-outline n-topic">${outline.join("")}</div>`,
        foot(t.notes),
      ], t.was?.map((n) => `${t.dest}/${n}`))
      area.items.push({
        id: t.id,
        name: t.title,
        sub: t.sub,
        group: t.group,
        meta: [t.tag, t.app ?? `${t.notes.length} 篇笔记`].filter(Boolean).join("，"),
        href: url(`${t.dest}/index`),
        art: svg(ti * 977 + 11, topicArt[area.id]?.[ti] ?? plainArt),
      })
    }
    const first = pages.filter((p) => p.area === area && !p.topic).sort(order)
    const unit = area.unit ?? (area.id === "kaoyan" ? ["科目", "科"] : ["项目", "个"])
    page(area.id, area.title, `${area.blurb}：${area.items.map((i) => i.name).join("、")}`, area.intro, [
      first.length ? `<div class="n-outline n-first">${block("先读", "从这里开始", first, "", true)}</div>` : "",
      `<p class="n-catalog-title">全部${unit[0]}<span>${area.items.length} ${unit[1]}</span></p>`,
      ...[...new Set(area.items.map((i) => i.group ?? ""))].map((g) => `${g ? `<p class="tp-group">${esc(g)}</p>` : ""}<div class="tp-cards">${area.items.filter((i) => (i.group ?? "") === g).map((i) => `<a class="tp-card" href="${i.href}">${i.art}<strong>${esc(i.name)}</strong><span>${esc(i.sub)}</span><small>${esc(i.meta)}</small></a>`).join("")}</div>`),
      foot(pages.filter((p) => p.area === area)),
    ])
  }
  for (const [to, file] of images) write(to, fs.readFileSync(file))
  // 放在别的主题里面的栏目（读论文在「学习」里）：首页上只是那个主题的一项
  const inside = (id) =>
    areas
      .filter((a) => a.inside === id)
      .map((a) => ({ id: a.id, name: a.title, sub: a.blurb, meta: `${a.list.map((t) => t.title).slice(0, 3).join("、")}，${pages.filter((p) => p.area === a && p.fm["论文"]).length} 篇论文`, href: url(`${a.id}/index`) }))
  return { areas: areas.filter((a) => !a.inside), inside, notes: pages.length, mine: pages.filter((p) => !p.starter).length, images: images.size }
}

// 首页的内容：没有脚本时，就是三份带链接的清单；night-sky.js 用 night-areas.js 画成星图
export const homeAreas = (areas) =>
  areas
    .map(
      (a) =>
        `<section class="sky-list" id="list-${a.id}"><h2>${a.folder ? `<a href="${a.id}/index">${a.title}</a>` : a.title}</h2><p>${esc(a.blurb)}</p><ul>${a.items
          .map((i) => `<li><a href="${i.href}">${esc(i.name)}</a><span>${esc(i.sub)}</span><em>${esc(i.meta)}</em></li>`)
          .join("")}</ul></section>`,
    )
    .join("\n\n")
// 给浏览器用的同一份清单：首页的星图、左侧导航都从这里取，所以加了项目不用改网页代码
export const areasModule = (areas) =>
  `// 由 scripts/sync-notes.mjs 生成，不要手改\nexport const areas = ${JSON.stringify(
    areas.map((a) => ({
      id: a.id, title: a.title, shape: a.shape, blurb: a.blurb, hub: a.folder ? `${a.id}/` : "",
      items: a.items.map(({ art, ...i }) => ({ ...i, href: i.href.replace(/(^|\/)index$/, "$1") })),
    })),
    null,
    1,
  )}\n`
