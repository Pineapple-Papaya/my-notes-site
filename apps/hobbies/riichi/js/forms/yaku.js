// 认役：一副和好的牌，有哪几个役。答完把每个役靠的那几组划出来；多选的，说清楚差在哪里。
import { atOf, BY_LUCK, judged, NONE, openHand, partsOf, sayYaku } from "../rules/parts.js"
import { load } from "../data.js"
import { wonHand } from "../settle.js"
import { calm } from "../table.js"
import { laid } from "../teach.js"
import { rich } from "../text.js"

const YES = "能和", NO = "不能和"
export default function yaku(q) {
  const { item, stage, opts, rules } = q, x = item.win, { tiles, win, melds } = openHand(x), r = judged(x, rules), can = item.can, one = can || item.one
  const have = can ? [r.ok ? YES : NO] : r.yaku.length ? r.yaku.map((y) => y.name) : [NONE], picked = new Set(), worth = (y) => (y.times ? (y.times > 1 ? "双倍役满" : "役满") : `${y.han} 番`)
  stage.innerHTML = `<div class="won-view">${x.note ? `<p class="try-note">${rich(x.note)}</p>` : ""}${wonHand({ tiles: tiles.toSpliced(tiles.indexOf(win), 1), t: win, melds })}</div>`
  opts.innerHTML = `<div class="options" role="group" aria-label="${can ? "能不能和" : "有哪几个役"}">${item.options.map((o) => `<button type="button" class="btn option" data-name="${o}"${one ? "" : ` aria-pressed="false"`}>${o}</button>`).join("")}</div>${one ? "" : `<button type="button" class="btn sure" disabled>就这些</button>`}`
  const buttons = [...opts.querySelectorAll(".option")], sure = opts.querySelector(".sure"), name = (n) => n !== NONE && n !== YES && n !== NO
  const end = () => {
    const miss = have.filter((n) => !picked.has(n)), extra = [...picked].filter((n) => !have.includes(n)), right = !miss.length && !extra.length
    for (const b of buttons) (b.disabled = true), b.classList.toggle("good", have.includes(b.dataset.name)), b.classList.toggle("picked", picked.has(b.dataset.name))
    sure?.remove()
    const text = can ? (r.ok ? `能和。役是${r.yaku.map((y) => y.name).join("、")}。` : `不能和，一个役都没有。${item.say ?? ""}`) : sayYaku(item, [...picked], rules)
    q.finish({ right, text, html: proofs(x, r, rules, worth), picks: [...picked], tags: right ? [] : [miss.some(name) ? "漏看了役" : "多算了役"] })
  }
  q.giveUp = () => (picked.clear(), end())
  // 提示：选项里每个役各一句话，名字不熟的先看一眼再选
  if (q.tools && item.k === "yaku") {
    let book = null
    load("book.json").then((b) => (book = b)).catch(() => {})
    const how = (n) => book.items[n]?.how ?? (([base, x]) => `${book.items[base].how}${x[1]}。`)(Object.entries(book.extra).find(([, x]) => x[0] === n))
    q.help = () => (book ? `<dl class="names">${item.options.filter(name).map((n) => `<div><dt>${n}</dt><dd>${rich(how(n))}</dd></div>`).join("")}</dl>` : "")
  }
  opts.onclick = (e) => {
    const b = e.target.closest(".option")
    if (b && !b.disabled) {
      const n = b.dataset.name
      if (one) return buttons.forEach((o) => (o.disabled = true)), picked.add(n), b.classList.add("picked"), void setTimeout(end, calm() ? 0 : 120)
      picked.has(n) ? picked.delete(n) : picked.add(n)
      // 「没有役」和别的不能一起选
      if (picked.has(n)) for (const m of [...picked]) if ((n === NONE) !== (m === NONE)) picked.delete(m)
      for (const o of buttons) o.setAttribute("aria-pressed", String(picked.has(o.dataset.name))), o.classList.toggle("picked", picked.has(o.dataset.name))
      sure.disabled = !picked.size
    } else if (e.target.closest(".sure") && picked.size) end()
  }
}
// 答案画出来：只靠几组牌的役，一个个划出那几组；看整副牌的役，合成一行；看怎么和的，一句话带过
function proofs(x, r, rules, worth) {
  const luck = r.yaku.filter((y) => BY_LUCK.includes(y.name)), shape = r.yaku.filter((y) => !BY_LUCK.includes(y.name)), all = r.blocks ? r.blocks.length + 1 : 0
  const part = shape.filter((y) => r.blocks && partsOf(y.name, r, atOf(x)).length < all), full = shape.filter((y) => !part.includes(y)), title = (list) => `<p>${list.map((y) => `<b>${y.name}</b><span>${worth(y)}</span>`).join("")}</p>`
  return `<div class="proofs">${!shape.length ? `<div class="proof">${laid(x, rules, { labels: true })}</div>` : ""}${full.length ? `<div class="proof">${title(full)}${laid(x, rules, { name: full[0].name })}</div>` : ""}${part.map((y) => `<div class="proof">${title([y])}${laid(x, rules, { name: y.name })}</div>`).join("")}${luck.length ? `<div class="proof">${title(luck)}</div>` : ""}</div>`
}
