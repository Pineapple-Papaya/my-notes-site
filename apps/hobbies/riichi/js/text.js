// 文字里的记号：[[听牌]] 是术语，点开有一句大白话和一张小图；{{役}} 是正在讲的词；<123m55z> 是小牌图。
// 术语的定义只在 data/terms.json 里写一次。
import { load } from "./data.js"
import { parse } from "./rules/tiles.js"
import { meldHtml, row } from "./table.js"

export const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const TILES = /&#60;((?:\d+[mps]|[1-7]+z)+)&#62;/g
export const rich = (text) =>
  text.split(/(?<=[，。？！；：])/).map((t) => `<span class="clause">${escape(t)}</span>`).join("")
    .replace(TILES, (_, t) => row(parse(t), { cls: "inline" }))
    .replace(/\[\[(.+?)\]\]/g, `<button type="button" class="term" data-term="$1" aria-haspopup="dialog">$1</button>`)
    .replace(/\{\{(.+?)\}\}/g, "<dfn>$1</dfn>")

// 小图：几组牌排成一行，下面写着各是什么。[{ t: "45s", l: "搭子", c: "green" }, "+", { t: "3s" }]；吃碰杠出来的写成 { m: ["pon", "555z", 2] }
export const figure = (parts, size = 34) => `<span class="fig">${parts.map((p) => typeof p === "string" ? `<b class="sign">${escape(p)}</b>`
  : `<span class="part ${p.c ?? ""}${p.gone ? " gone" : ""}">${p.t ? row(p.t === "back" ? ["back"] : parse(p.t), { size: p.s ?? size }) : p.m ? `<span class="melded" style="--w:${p.s ?? size}px">${meldHtml({ type: p.m[0], tiles: parse(p.m[1]), from: p.m[2] ?? (p.m[0] === "chi" ? 3 : 2) }, 0)}</span>` : `<span class="say-part">${escape(p.w)}</span>`}${p.l ? `<span class="part-label">${escape(p.l)}</span>` : ""}</span>`).join("")}</span>`

export async function noteOf(name) {
  const term = (await load("terms.json"))[name]
  return term && `${term.fig ? `<div class="figure">${figure(term.fig, 28)}</div>` : ""}<p><strong>${name}</strong>${rich(term.text)}</p>`
}

const note = document.createElement("div")
note.className = "term-note"
note.popover = "auto"
note.setAttribute("role", "dialog")
document.body.append(note)
document.addEventListener("click", async (e) => {
  const from = e.target.closest?.(".term")
  if (!from) return
  const html = await noteOf(from.dataset.term)
  if (!html) return
  note.setAttribute("aria-label", from.dataset.term)
  note.innerHTML = html
  note.showPopover()
  const a = from.getBoundingClientRect(), b = note.getBoundingClientRect(), gap = 10
  note.style.left = `${Math.max(12, Math.min(innerWidth - b.width - 12, a.left + a.width / 2 - b.width / 2))}px`
  note.style.top = `${a.bottom + gap + b.height > innerHeight - 8 ? Math.max(8, a.top - gap - b.height) : a.bottom + gap}px`
})
