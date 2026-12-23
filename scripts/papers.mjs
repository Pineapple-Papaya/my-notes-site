// 「读论文」：把每篇笔记属性里的论文信息，变成笔记开头的一张卡片，再自动汇总成两页。
// 自己写的论文笔记（网站公开笔记/读论文/<方向>/<分组>/*.md）写上同样的属性，也会进汇总。
//
// 论文笔记的属性，每个一行，都可以不写：
//   论文、作者、年份、发表、链接、读到哪、一句话
//   成绩: ADE20K 47.2（R50，单尺度）；Cityscapes 79.4（R50）      数据集、分数、括号里写条件，用分号隔开
//   没解决: 难认的东西：小物体还不行（第 5 节）；小模型：…（4.2 节）      只写作者自己承认的：哪类问题：是什么（在哪一节）
// 自己看出来的空白和没发表的想法不放在公开网站上，见 DESIGN.md「读论文」。
// 想法笔记的属性：想法（一句话）、状态、查新（哪天查的）
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const parts = (s) => String(s ?? "").split(/[；;]/).map((x) => x.trim()).filter(Boolean)

export const paperKeys = /^(论文|作者|年份|发表|链接|读到哪|一句话|成绩|没解决|想法|状态|查新):/

export function scores(fm) {
  return parts(fm["成绩"]).flatMap((s) => {
    const m = s.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s*(?:[（(](.*)[）)])?$/)
    return m ? [{ set: m[1], value: Number(m[2]), text: m[2], note: m[3] ?? "" }] : []
  })
}
// 一条空白：哪类问题、是什么、作者写在哪一节。写成「我觉得：…」的不公开，直接跳过
export function gaps(fm) {
  return parts(fm["没解决"])
    .filter((s) => !/^我觉得[：:]/.test(s))
    .map((s) => {
      const [, kind = "其他", text, where = ""] = s.replace(/^作者说[：:]\s*/, "").match(/^(?:([^：:（(]{1,12})[：:]\s*)?(.*?)(?:[（(]([^（）()]*)[）)])?$/)
      return { kind, text, where }
    })
}

const web = (s) => (/^https?:\/\/[^\s"<>]+$/.test(s ?? "") ? s : "")
const nice = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/^arxiv\.org\/abs\//, "arXiv ").replace(/\/$/, "")

export function paperHead(fm) {
  if (fm["论文"]) {
    const link = web(fm["链接"])
    const where = [fm["发表"] || fm["年份"], fm["读到哪"]].filter(Boolean).map(esc).join("，")
    return `<div class="pp-head"><strong>${link ? `<a href="${esc(link)}">${esc(fm["论文"])}</a>` : esc(fm["论文"])}</strong>${fm["作者"] ? `<span>${esc(fm["作者"])}</span>` : ""}${where ? `<small>${where}</small>` : ""}</div>`
  }
  if (fm["想法"]) return `<div class="pp-head pp-idea"><strong>${esc(fm["想法"])}</strong><small>${[fm["状态"], fm["查新"] && `${fm["查新"]} 查的`].filter(Boolean).map(esc).join("，")}</small></div>`
  return ""
}

const by = (list, key) => {
  const m = new Map()
  for (const x of list) m.set(key(x), [...(m.get(key(x)) ?? []), x])
  return [...m]
}

// 两页汇总。make(notes, url) 要等所有笔记的地址都定了再调用
export const summaries = [
  {
    name: "论文对照",
    description: "同一个数据集上的分数排在一起，条件写在旁边",
    make(notes, url) {
      const papers = notes.filter((p) => p.fm["论文"])
      const all = papers.flatMap((p) => scores(p.fm).map((s) => ({ ...s, p })))
      const sets = by(all, (s) => s.set).filter(([, l]) => new Set(l.map((x) => x.p)).size > 1).sort((a, b) => b[1].length - a[1].length)
      const bars = sets.map(([set, list]) => {
        const top = Math.max(...list.map((x) => x.value)), low = Math.min(...list.map((x) => x.value))
        const from = Math.max(0, Math.floor((low - (top - low) * 0.25 - 1) / 5) * 5)
        const year = (x) => Number(x.p.fm["年份"] ?? 0)
        return `## ${set}\n\n<div class="pp-bars">${list
          .sort((a, b) => year(a) - year(b)) // 条件不同，不排名次，按年份从早到晚
          .map((x) => `<a class="pp-bar" href="${url(x.p.path)}"><span>${esc(x.p.fm["简称"] || x.p.title.split("：")[0])}<small>${esc(x.note)}</small></span><i style="width:${Math.round(((x.value - from) / (top - from)) * 100)}%"></i><b>${esc(x.text)}</b></a>`)
          .join("")}</div><p class="pp-axis">横条从 ${from} 画起</p>`
      })
      const rows = [...papers]
        .sort((a, b) => Number(a.fm["年份"] ?? 0) - Number(b.fm["年份"] ?? 0))
        .map((p) => `<tr><td>${esc(p.fm["年份"])}</td><td><a href="${url(p.path)}">${esc(p.title)}</a></td><td>${esc(p.fm["一句话"])}</td></tr>`)
      return [
        "> [!warning] 先看条件，再看分数\n> 换一个更大的骨干网络，或者预训练用了更多数据，分数就会涨很多。条件不一样，就不能说谁的方法更好，所以这里按年份排，不排名次。",
        ...bars,
        `## 按年份\n\n<div class="table-container"><table><thead><tr><th>年份</th><th>论文</th><th>一句话</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`,
      ].join("\n\n")
    },
  },
  {
    name: "空白清单",
    description: "作者自己承认没解决的，同一类放在一起",
    make(all, url, groups = []) {
      const at = (p) => (groups.indexOf(p.group) + 1 || 99) * 1e3 + Number(p.fm.order ?? 500) // 和目录、阅读顺序一样
      const holes = [...all].sort((a, b) => at(a) - at(b)).flatMap((p) => gaps(p.fm).map((g) => ({ ...g, p })))
      const papers = (l) => new Set(l.map((x) => x.p)).size
      const kinds = by(holes, (x) => x.kind).sort((a, b) => (a[0] === "其他") - (b[0] === "其他") || papers(b[1]) - papers(a[1]))
      return [
        "都是论文作者自己写明的，写引言时可以引用。几篇都碰到的问题排在前面，也最值得先想。",
        `<div class="pp-holes">${kinds
          .map(([kind, list]) => `<section><h3>${esc(kind)}<small>${papers(list)} 篇</small></h3><ul>${list.map((g) => `<li><a href="${url(g.p.path)}">${esc(g.p.title.split("：")[0])}</a><span>${esc(g.text)}${g.where ? `<small>${esc(g.where)}</small>` : ""}</span></li>`).join("")}</ul></section>`)
          .join("")}</div>`,
      ].join("\n\n")
    },
  },
]
