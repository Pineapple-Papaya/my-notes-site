// Shared, server-rendered course outlines. Keep every note accessible without JavaScript.
export function section(code, title, content, status, open = false) {
  const heading = `<span class="n-code">${code}</span><strong>${title}</strong><small>${status}</small>`
  if (!content) return `<div class="n-planned">${heading}</div>`
  return `<details class="n-chapter"${open ? " open" : ""}><summary>${heading}</summary><div class="n-items">${content}</div></details>`
}

export const row = (type, anchor, extra = "") =>
  `<div class="n-row"><span class="n-type">${type}</span>${anchor}${extra}</div>`

export function studyOutline(
  chapters,
  notes,
  latest,
  { link, esc, chNum, title, isNote, isProof },
) {
  const sections = []
  const byChapter = new Map()
  const rest = []
  for (const n of notes) {
    const num = chNum(n.fm.chapter) ?? chNum(n.rel)
    if (!chapters.some((ch) => ch.num === num)) {
      rest.push(n)
      continue
    }
    if (!byChapter.has(num)) byChapter.set(num, [])
    byChapter.get(num).push(n)
  }
  const priority = ["正文", "补充", "学习证明", "运行记录", "概念"]
  const type = (n) => {
    if (isNote(n)) return title(n).includes("补充") ? "补充" : "正文"
    if (isProof(n)) return "学习证明"
    return n.rel.startsWith(n.source.course.conceptFolder + "/") ? "概念" : "运行记录"
  }
  const short = (n) => title(n).replace(/^第\s*\d+\s*章\s*(补充\s*)?·?\s*/, "") || title(n)
  for (const ch of chapters) {
    const group = byChapter.get(ch.num) ?? []
    const links = group
      .filter((n) => type(n) !== "概念")
      .sort((a, b) => priority.indexOf(type(a)) - priority.indexOf(type(b)))
      .map((n) => row(type(n), link(n, short(n))))
      .join("")
    const concepts = group
      .filter((n) => type(n) === "概念")
      .sort((a, b) => (b.fm.depth ?? "").length - (a.fm.depth ?? "").length)
    const chips = concepts.length
      ? `<div class="n-concepts"><span class="n-type">概念</span><div>${concepts.map((n) => link(n)).join("")}</div></div>`
      : ""
    const status =
      (ch.done ? "已完成" : ch.num === latest ? "最近更新" : "") +
      (group.length ? `　${group.length} 篇` : "")
    sections.push(
      section(`第 ${ch.num} 章`, esc(ch.name), links + chips, status, ch.num === latest),
    )
  }
  const start = rest
    .map((n) => row(n.rel === n.source.course.home ? "导读" : "准备", link(n)))
    .join("")
  return `<div class="n-outline"><div class="n-start">${start}</div>${sections.join("")}</div>`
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
