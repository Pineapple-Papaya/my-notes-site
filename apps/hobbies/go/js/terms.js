// 术语：正文里写 [[气]]，点开是一句大白话加一张小图。定义只在 data/terms.json 里写一次。
import { Board } from "./board.js"
import { load } from "./data.js"

export const plain = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
// {{提子}} 是正在讲这个词的地方，只加重，不再弹小图。
// 每个分句包一层，窄的时候只在标点后面换行，不把词拆成两半
export const rich = (text) =>
  text.split(/(?<=[，。？！；：])/).map((t) => `<span class="clause">${plain(t)}</span>`).join("")
    .replace(/\[\[(.+?)\]\]/g, `<button type="button" class="term" data-term="$1" aria-haspopup="dialog">$1</button>`)
    .replace(/\{\{(.+?)\}\}/g, "<dfn>$1</dfn>")

const note = document.createElement("div")
note.className = "term-note"
note.popover = "auto"
note.setAttribute("role", "dialog")
document.body.append(note)

document.addEventListener("click", async (e) => {
  const from = e.target.closest?.(".term")
  if (!from) return
  const name = from.dataset.term, term = (await load("terms.json"))[name]
  if (!term) return
  note.setAttribute("aria-label", name)
  note.innerHTML = `<div class="figure"></div><p><strong>${name}</strong>${rich(term.text)}</p>`
  const board = new Board(note.firstElementChild, { still: true, sketch: true, coords: false, label: term.text }).set(term.board, { intro: false })
  board.mark(term.board.marks ?? [])
  note.showPopover()
  const a = from.getBoundingClientRect(), b = note.getBoundingClientRect(), gap = 10
  note.style.left = `${Math.max(12, Math.min(innerWidth - b.width - 12, a.left + a.width / 2 - b.width / 2))}px`
  note.style.top = `${a.bottom + gap + b.height > innerHeight - 8 ? Math.max(8, a.top - gap - b.height) : a.bottom + gap}px`
})
