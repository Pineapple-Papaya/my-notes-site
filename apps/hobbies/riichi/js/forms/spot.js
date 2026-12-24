// 点牌：从手里点出符合条件的那几张。right 写牌，全点中才算对
import { kindOf, parse, tileOf } from "../rules/tiles.js"
import { rich } from "../text.js"

export default function spot(q) {
  const { item, s, table } = q, tiles = [...s.hand, ...(s.drawn ? [s.drawn] : [])], want = new Set(parse(item.right).map(kindOf)), names = (list) => [...new Set(list)].map((k) => `<${tileOf(k)}>`).join("")
  let chosen = []
  table.open("pick", { max: item.max ?? 99 })
  q.opts.innerHTML = `<button type="button" class="btn sure" disabled>就这些</button>`
  const sure = q.opts.firstChild
  table.onPick = (_, idx) => ((chosen = idx.slice()), (sure.disabled = !chosen.length))
  const end = () => {
    const mine = new Set(chosen.map((i) => kindOf(tiles[i]))), miss = [...want].filter((k) => !mine.has(k)), extra = [...mine].filter((k) => !want.has(k)), right = !miss.length && !extra.length
    table.mode = null
    table.refresh()
    table.mark(Object.fromEntries(tiles.map((t, i) => [i, want.has(kindOf(t)) ? "good" : mine.has(kindOf(t)) ? "warn" : "dim"])))
    q.opts.innerHTML = ""
    q.finish({ right, text: right ? item.sum : `${miss.length ? `漏了${names(miss)}。` : ""}${extra.length ? `${names(extra)}不算。` : ""}${item.sum}`, picks: chosen.map((i) => tiles[i]), tags: right ? [] : ["看漏了牌"] })
  }
  q.giveUp = end
  q.opts.onclick = (e) => { if (e.target.closest(".sure") && chosen.length) end() }
  if (item.tip) q.help = () => rich(item.tip)
}
