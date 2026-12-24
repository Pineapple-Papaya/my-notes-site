// 二选一：两种打法并排放，先看哪边听得快，再看哪边听得好。
import { calm } from "../table.js"
import { row } from "../table.js"
import { readRows, wordsFor } from "../quiz.js"
import { rich } from "../text.js"
import { kindOf, tileOf } from "../rules/tiles.js"
import { stack } from "../show.js"

export default function two(q) {
  const { item, table } = q, rows = readRows(q), pair = item.pair.map((t) => rows.find((r) => r.discard === kindOf(t))), picks = []
  const more = (key) => (pair[0][key] > pair[1][key] ? 0 : pair[1][key] > pair[0][key] ? 1 : null), fast = more("total"), good = more("good")
  table.open(null)
  const ask = () => (q.askEl.querySelector(".question").innerHTML = rich(picks.length ? "哪一边听得更好？" : "哪一边听牌更快？"))
  const cards = (done) => {
    q.opts.innerHTML = `<div class="pair">${pair.map((r, i) => {
      const tag = done ? [i === fast && "更快", i === good && "听得更好"].filter(Boolean).join("，") : picks[0] === i ? "你选了更快" : ""
      return `<button type="button" class="side${done && i === good ? " best" : ""}" data-i="${i}"${done ? " disabled" : ""}><span class="side-head"><span>打</span>${row([tileOf(r.discard)], { size: 36 })}${tag ? `<span class="tag">${tag}</span>` : ""}</span>${done
        ? `<span class="side-sum"><strong>${r.total}</strong> 张进张<em>${r.good} 张通向好形</em></span><span class="use-tiles">${r.kinds.map((x, j) => `<span class="riser" style="--i:${j}">${stack(x.kind, x.left)}</span>`).join("")}</span>` : ""}</button>`
    }).join("")}</div>`
    q.opts.onclick = done ? null : (e) => {
      const b = e.target.closest(".side")
      if (!b) return
      picks.push(Number(b.dataset.i))
      if (picks.length === 2) return end()
      setTimeout(() => { ask(); cards(); q.opts.querySelector(".side").focus({ preventScroll: true }) }, calm() ? 0 : 120)
    }
  }
  const end = () => {
    const ok = [fast, good].map((x, i) => picks[i] !== undefined && (x === null || picks[i] === x))
    cards(true)
    const text = ok[0] && ok[1] ? item.sum : !picks.length ? item.sum : !ok[0] ? wordsFor({ row: pair[1 - fast], best: [pair[fast]], right: false, goal: "total" }) : `打<${tileOf(pair[good].discard)}>有 ${pair[good].good} 张通向好形，另一边只有 ${pair[1 - good].good} 张。`
    q.finish({ right: ok[0] && ok[1], text, picks, tags: ok[0] && ok[1] ? [] : [ok[0] ? "拆了好形" : "看漏有效牌"] })
  }
  q.giveUp = end
  ask()
  cards()
}
