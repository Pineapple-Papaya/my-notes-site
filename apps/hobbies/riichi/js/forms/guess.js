// 猜方向：普通手、染手、对对和、七对子，从最可能的开始点。比例来自本站电脑自己打的牌局，最后翻牌对照。
import { load } from "../data.js"
import { SIGNS, TRENDS } from "../rules/trend.js"
import { parse } from "../rules/tiles.js"
import { row } from "../table.js"
import { rich } from "../text.js"
import { shuffle } from "../quiz.js"

export default async function guess(q) {
  const { item } = q, { odds, rounds } = await load("reading.json"), rate = odds[item.bucket].odds, list = shuffle(TRENDS), picked = []
  if (q.gone || q.item !== item) return
  q.table.open(null)
  const draw = () => { q.opts.innerHTML = `<div class="options">${list.map((t, i) => `<button type="button" class="btn option${picked.includes(t) ? " picked" : ""}" data-i="${i}" aria-pressed="${picked.includes(t)}">${picked.includes(t) ? `<span class="pick-no">${picked.indexOf(t) + 1}</span>` : ""}${t}</button>`).join("")}</div>` }
  const end = () => {
    let bad = null
    picked.forEach((a, i) => picked.slice(i + 1).forEach((b) => { if (rate[b] - rate[a] >= 10 && (!bad || rate[b] - rate[a] > rate[bad[1]] - rate[bad[0]])) bad = [a, b] }))
    const right = picked.length === TRENDS.length && !bad, top = [...TRENDS].sort((a, b) => rate[b] - rate[a]), sign = SIGNS[item.bucket]
    q.opts.innerHTML = ""
    q.finish({ right, picks: picked, tags: right ? [] : ["没看牌河"], text: `${sign ? `${sign}。` : "这样的牌河，"}最常见的是${top[0]}，其次是${top[1]}。`, html: `<ol class="odds">${top.map((t, i) => `<li style="--i:${i}"><b>${t}</b><span class="rate"><i style="width:${Math.max(1, rate[t])}%"></i></span><em>${rate[t]}%</em></li>`).join("")}</ol>
      <div class="reveal"><p>翻开来看，这一次是${item.truth}。猜中不等于判断得好。</p>${row(parse(item.hand), { size: 34 })}</div><details class="fold"><summary>比例从哪里来</summary><p>${rich(`本站的电脑打了 ${rounds} 局，起手多发了些染手和对子，和真人不一定一样。`)}</p></details>` })
  }
  q.giveUp = end
  q.opts.onclick = (e) => {
    const b = e.target.closest(".option")
    if (!b) return
    const t = list[Number(b.dataset.i)], at = picked.indexOf(t)
    at >= 0 ? picked.splice(at, 1) : picked.push(t)
    if (picked.length === TRENDS.length) return end()
    draw()
    q.opts.querySelector(`[data-i="${b.dataset.i}"]`).focus({ preventScroll: true })
  }
  draw()
}
