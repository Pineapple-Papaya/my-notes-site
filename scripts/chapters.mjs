// Shared, server-rendered course outlines. Keep every note accessible without JavaScript.
export function section(code, title, content, status, open = false) {
  const heading = `<span class="n-code">${code}</span><strong>${title}</strong><small>${status}</small>`
  if (!content) return `<div class="n-planned">${heading}</div>`
  return `<details class="n-chapter"${open ? " open" : ""}><summary>${heading}</summary><div class="n-items">${content}</div></details>`
}

export const row = (type, anchor, extra = "") =>
  `<div class="n-row"><span class="n-type">${type}</span>${anchor}${extra}</div>`

// 运行记录：一次运行 = 一行，同一次运行的「最终回答」「保存的行程」并排放，不再各占一行。
// 目录结构：学习证明/运行记录/<第N章某次运行>/[<对照组>/]<answer|turn-N|itinerary>.md，或者单独一篇 <第N章某个练习>.md
const RUN_FILES = { answer: "最终回答", itinerary: "保存的行程" }
// 多轮对话每轮存一篇 turn-1、turn-2……；以后有别的文件名，就直接用文件名
export const runLabel = (file) => RUN_FILES[file] ?? file.replace(/^turn-(\d+)$/, "第 $1 轮回答")
const runOrder = (file) => (file === "answer" ? 0 : file === "itinerary" ? 2 : 1)
const runInfo = (n) => {
  const parts = n.rel.replace(/\.md$/, "").split("/")
  const at = parts.indexOf("运行记录")
  const file = parts.at(-1)
  if (at < 0) return null
  const run = parts[at + 1].replace(/^第\s*\d+\s*章\s*/, "")
  if (parts.length === at + 2) return { run, variant: "", file: "note", label: "运行记录" }
  const variant = parts.length > at + 3 ? parts[at + 2] : ""
  return { run, variant, file, label: runLabel(file) }
}
const group = (name, count, content) =>
  `<section class="n-group"><p class="n-group-name">${name}<small>${count}</small></p>${content}</section>`

// 「| 2-1 参数与版本 | 参数检查；版本冲突后合并 | …」：实验的编号、名字和一句话目的，取自这一章的学习证明
function experimentGoals(proofs) {
  const goals = new Map()
  for (const n of proofs)
    for (const [, no, name, goal] of n.text.matchAll(/^\|\s*(\d+-\d+)\s+([^|]+?)\s*\|\s*([^|]+?)\s*\|/gm))
      goals.set(no, { name, goal: goal.replace(/`/g, "") })
  return goals
}

// 把一章的运行记录整理成「一次运行」的列表，目录和思维导图共用
function collectRuns(records, proofs) {
  const goals = experimentGoals(proofs)
  const runs = new Map()
  for (const n of records) {
    const info = runInfo(n)
    if (!info) continue
    const no = info.run.match(/^实验\s*(\d+-\d+)\s*(.*)$/)
    // 编号实验、单独一篇的小练习各占一行；剩下的都是主程序换配置或重跑，合成一行
    const kind = no ? "实验" : info.file === "note" ? "小练习" : "主程序"
    const key = no ? no[1] : kind === "小练习" ? info.run : kind
    if (!runs.has(key)) {
      const plain = (t) => t?.replace(/[`*]/g, "") ?? ""
      const said = proofs.map((p) => p.text.match(new RegExp(`^- \\*\\*${key}\\*\\*：([^，。]+(?:，[^，。]+)?)`, "m"))?.[1]).find(Boolean)
      runs.set(key, {
        key,
        kind,
        no: no ? `实验 ${key}` : kind,
        name: no ? (goals.get(key)?.name ?? no[2]) : kind === "小练习" ? key : "杭州两日游",
        goal: no ? (goals.get(key)?.goal ?? "") : plain(said),
        variants: new Map(),
      })
    }
    // 「旅行助手（首次运行）」→「首次运行」
    // 同一个实验跑了几次（「实验3-2首次运行（超预算停止）」）：名字和实验名对不上的，当作另一次运行
    const again = no && goals.has(key) && no[2] !== goals.get(key).name && /运行|复跑|重跑/.test(no[2]) ? no[2] : ""
    const variant = kind === "主程序" ? info.run.replace(/^旅行助手（(.+)）$/, "$1") : info.variant || again
    const { variants } = runs.get(key)
    if (!variants.has(variant)) variants.set(variant, [])
    variants.get(variant).push({ n, info })
  }
  const kinds = ["主程序", "实验", "小练习"]
  const first = (v) => Number(!v.startsWith("首次"))
  return [...runs.values()]
    .sort((a, b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind) || a.key.localeCompare(b.key, "zh", { numeric: true }))
    .map((r) => ({
      ...r,
      variants: [...r.variants]
        .sort(([a], [b]) => first(a) - first(b) || a.localeCompare(b, "zh"))
        .map(([name, items]) => ({
          name,
          items: items.sort((a, b) => runOrder(a.info.file) - runOrder(b.info.file) || a.info.file.localeCompare(b.info.file, "en", { numeric: true })),
        })),
    }))
}

function runRows(runs, { link, esc }) {
  return runs
    .map((r) => {
      const sets = r.variants.map(
        (v) =>
          `<span class="n-set">${v.name ? `<b>${esc(v.name)}</b>` : ""}${v.items.map(({ n, info }) => link(n, info.label)).join("")}</span>`,
      )
      return (
        `<div class="n-run"><span class="n-type">${esc(r.no)}</span>` +
        `<div class="n-run-what"><strong>${esc(r.name)}</strong>${r.goal ? `<small>${esc(r.goal)}</small>` : ""}</div>` +
        `<div class="n-sets">${sets.join("")}</div></div>`
      )
    })
    .join("")
}

// 一章里有什么：正文和补充、概念、运行、学习证明
function sortChapters(chapters, notes, { chNum, title, isNote, isProof }) {
  const byChapter = new Map(chapters.map((ch) => [ch.num, []]))
  const rest = []
  for (const n of notes) (byChapter.get(chNum(n.fm.chapter) ?? chNum(n.rel)) ?? rest).push(n)
  const type = (n) => {
    if (isNote(n)) return title(n).includes("补充") ? "补充" : "正文"
    if (isProof(n)) return "学习证明"
    return n.rel.startsWith(n.source.course.conceptFolder + "/") ? "概念" : "运行记录"
  }
  const parts = chapters.map((ch) => {
    const mine = byChapter.get(ch.num)
    const pick = (kind) => mine.filter((n) => type(n) === kind)
    const proofs = pick("学习证明"),
      records = pick("运行记录")
    return {
      ch,
      count: mine.length,
      main: pick("正文"),
      extra: pick("补充"),
      concepts: pick("概念").sort((a, b) => (b.fm.depth ?? "").length - (a.fm.depth ?? "").length),
      proofs,
      records,
      runs: collectRuns(records, proofs),
      odd: records.filter((n) => !runInfo(n)),
    }
  })
  return { parts, rest }
}
const shortTitle = (t) => t.replace(/^第\s*\d+\s*章\s*(补充\s*)?·?\s*/, "") || t

export function studyOutline(chapters, notes, latest, tools) {
  const { link, esc, title } = tools
  const { parts, rest } = sortChapters(chapters, notes, tools)
  const list = (type, items) => items.map((n) => row(type, link(n, shortTitle(title(n))))).join("")
  const sections = parts.map(({ ch, count, main, extra, concepts, proofs, records, runs, odd }) => {
    // 按「先读 → 查概念 → 看实验 → 学习证明」分组
    const reading = main.length + extra.length
    const content = [
      reading && group("先读", `${reading} 篇`, list("正文", main) + list("补充", extra)),
      concepts.length &&
        group(
          "查概念",
          `${concepts.length} 张卡片`,
          `<div class="n-concepts"><span class="n-type">概念</span><div>${concepts.map((n) => link(n)).join("")}</div></div>`,
        ),
      records.length && group("看实验", `${records.length} 份记录`, runRows(runs, tools) + list("运行记录", odd)),
      proofs.length && group("学习证明", `${proofs.length} 篇`, list("学习证明", proofs)),
    ]
      .filter(Boolean)
      .join("")
    const status = (ch.done ? "已完成" : ch.num === latest ? "最近更新" : "") + (count ? `　${count} 篇` : "")
    return section(`第 ${ch.num} 章`, esc(ch.name), content, status, ch.num === latest)
  })
  const start = rest.map((n) => row(n.rel === n.source.course.home ? "导读" : "准备", link(n))).join("")
  return `<div class="n-outline"><div class="n-start">${start}</div>${sections.join("")}</div>`
}

// ---------- 总思维导图 ----------
// 课程 → 章 → 要点 / 概念 / 实验 / 资料 → 笔记。要点取自正文的二级标题，点了直接跳到那一节。
// 没有脚本时就是一份带链接的嵌套列表；连线、折叠和「刚才读到」在 night-sketch.js 里加。
const plainHeading = (s) => s.replace(/[`*]|\[\[|\]\]/g, "").trim()
// 和 Quartz（github-slugger）生成的标题锚点一致
export const headingId = (s) => plainHeading(s).toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-")
function headings(text) {
  let fence = false
  const seen = new Map()
  return text.split(/\r?\n/).flatMap((l) => {
    if (/^\s*(```|~~~)/.test(l)) fence = !fence
    const m = !fence && l.match(/^## (.+)$/)
    if (!m) return []
    let id = headingId(m[1])
    const again = seen.get(id) ?? 0
    seen.set(id, again + 1)
    if (again) id += `-${again}`
    let label = plainHeading(m[1])
      .replace(/^\d+\.\s*/, "")
      .replace(/（[^（）]*）\s*$/, "")
    if (label.length > 16) label = label.split("：")[0]
    return [{ id, label }]
  })
}
export function studyMap(chapters, notes, courseTitle, tools) {
  const { link, esc, title, linkTo } = tools
  const { parts, rest } = sortChapters(chapters, notes, tools)
  const branch = (kind, name, leaves) =>
    leaves.length
      ? `<li class="m-g m-${kind}"><span class="m-gn">${name}</span><ul>${leaves.map((l) => `<li>${l}</li>`).join("")}</ul></li>`
      : ""
  const chapter = ({ ch, main, extra, concepts, proofs, runs }) => {
    const text = main[0]
    const head = `<small>第 ${ch.num} 章</small>${esc(ch.name)}`
    const runLeaf = (r) => {
      const label = r.kind === "实验" ? `${r.key} ${r.name}` : r.kind === "主程序" ? "主程序" : r.name
      const [only] = r.variants
      if (r.variants.length === 1) return link(only.items[0].n, label)
      return `<span>${esc(label)}</span>${r.variants.map((v) => link(v.items[0].n, v.name.replace(/（.*）$/, ""))).join("")}`
    }
    return (
      `<li class="m-ch" data-ch="${ch.num}">${text ? linkTo(text, "", head, "m-cn") : `<span class="m-cn">${head}</span>`}<ul>` +
      branch("point", "要点", text ? headings(text.text).map((h) => linkTo(text, h.id, esc(h.label))) : []) +
      branch("idea", "概念", concepts.map((n) => link(n, title(n).replace(/（.*）$/, "")))) +
      branch("lab", "实验", runs.map(runLeaf)) +
      branch("more", "补充", [...extra, ...proofs].map((n) => link(n, shortTitle(title(n))))) +
      `</ul></li>`
    )
  }
  const learnt = parts.filter((p) => p.count)
  // 按章节顺序分到左右两边，挑两边最接近一样高的分法；窄屏叠成一列时顺序也不会乱
  const branches = learnt.map(chapter)
  const size = branches.map((b) => b.split("<a ").length)
  const sum = (list) => list.reduce((a, b) => a + b, 0)
  let cut = 1
  for (let i = 1; i < size.length; i++) {
    const taller = (k) => Math.max(sum(size.slice(0, k)), sum(size.slice(k)))
    if (taller(i) < taller(cut)) cut = i
  }
  const side = (cls, items) => `<ul class="m-side ${cls}">${items.join("")}</ul>`
  const next = parts.filter((p) => !p.count).map((p) => `<li><small>第 ${p.ch.num} 章</small>${esc(p.ch.name)}</li>`).join("")
  return (
    `<nav class="n-map" aria-label="${esc(courseTitle)} 总思维导图"><div class="m-in">` +
    `<div class="m-mid"><ul class="m-pre">${rest.map((n) => `<li>${link(n, title(n).replace(courseTitle, "").trim())}</li>`).join("")}</ul>` +
    `<span class="m-root">${esc(courseTitle)}</span></div>` +
    side("m-left", branches.slice(0, cut)) +
    side("m-right", branches.slice(cut)) +
    (next ? `<ul class="m-next">${next}</ul>` : "") +
    `</div></nav>`
  )
}

// Keep the published RL chapter numbers in order, even when a topic recurs later.
const rlSections = [
  [2, "基础与 GRPO"],
  [6, "视觉、分类与蒸馏"],
  [10, "策略优化与自蒸馏"],
  [14, "搜索、工具与环境"],
  [18, "多任务实战"],
]
export function labOutline(rows, prefix, { esc, link, webAnchor }) {
  const groups = new Map()
  let intro = ""
  for (const r of rows) {
    const num = r.num.padStart(2, "0")
    const name = r.file.replace(new RegExp(`^${prefix}(\\d+|导读)\\s*`), "")
    const target = r.note.text.match(/href="([^"]+\.htm#w-[\w-]+)"/)?.[1]
    const lab = target ? webAnchor(target, "实验") : ""
    const item = row(
      num === "导读" ? num : prefix + num,
      link(r.note, name),
      `<span class="n-desc">${esc(r.line)}</span>` + lab,
    )
    if (num === "导读") {
      intro = item
      continue
    }
    const key =
      prefix === "RL"
        ? (rlSections.find(([end]) => Number(num) <= end)?.[1] ?? r.group)
        : r.group.replace(/^\d+\s*/, "")
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push({ num, item })
  }
  const blocks = Array.from(groups, ([title, items], index) => {
    const range = items.length === 1 ? items[0].num : `${items[0].num}–${items.at(-1).num}`
    return section(
      esc(range),
      esc(title),
      items.map((i) => i.item).join(""),
      `${items.length} 篇`,
      index === 0,
    )
  })
  return `<div class="n-outline n-labs"><div class="n-start">${intro}</div>${blocks.join("")}</div>`
}
