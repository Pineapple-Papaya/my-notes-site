// 打一张最安全的：两家夹击、弃和时用。和最安全的差不到 1 个百分点，都算对。
import { calm } from "../table.js"
import { dangerRows } from "../quiz.js"
import { dangerBars } from "../show.js"
import { kindOf, tileOf } from "../rules/tiles.js"
import { TIE } from "../rules/safety.js"

export const kindsIn = (s) => [...new Set([...s.hand, ...(s.drawn ? [s.drawn] : [])].map(kindOf))].map(tileOf)
const WHO = ["", "下家", "对家", "上家"]
export default function safest(q) {
  const { item, s, table } = q, right = item.right && new Set([].concat(item.right).map(kindOf)), who = item.who ? [].concat(item.who) : null
  const hot = new Set(item.hot?.tiles.map(kindOf)), rows = dangerRows(q, kindsIn(s)).map((r) => (hot.has(kindOf(r.tile)) ? { ...r, warn: item.hot.text } : r)).sort((a, b) => !!a.warn - !!b.warn || a.rate - b.rate), low = rows[0].rate
  const fine = (k) => (right ? right.has(k) : rows.find((r) => kindOf(r.tile) === k).rate - low < TIE)
  const end = (t, info) => {
    const k = t && kindOf(t), ok = t ? fine(k) : false, mine = rows.find((r) => kindOf(r.tile) === k), top = rows.filter((r) => fine(kindOf(r.tile)))
    if (t) {
      const tiles = table.tiles, i = info?.i ?? tiles.indexOf(t), river = s.river.map((r, p) => (p ? r : [...r, `${t}${info?.drawn ? "_" : ""}*`]))
      table.set({ ...s, hand: tiles.filter((_, j) => j !== i).sort((a, b) => kindOf(a) - kindOf(b)), drawn: null, river }, { from: info?.from })
    }
    const names = top.slice(0, 3).map((r) => `<${r.tile}>`).join("、"), each = (r) => (r.each.length > 1 ? r.each.map((x, i) => `对${WHO[(who ?? riichiSeats(s))[i]]}是${x.group}`).join("，") : `是${r.group}`)
    const own = t && q.item.say?.[t], text = own ?? (ok ? item.sum ?? `<${tileOf(k)}>${each(mine)}，这里没有更安全的了。` : t ? `<${tileOf(k)}>${each(mine)}。${names}更安全。` : `最安全的是${names}。`)
    const missed = t && !ok && (top[0].each.every((x) => x.group === "现物") ? (mine.each.some((x) => x.group === "现物") ? "忘了另外两家" : mine.group === "筋" ? "把筋当成绝对安全" : "漏看现物") : "危险排错了")
    const shown = rows.slice(0, 5), more = rows.slice(5)
    if (mine && !shown.includes(mine)) shown.push(mine), more.splice(more.indexOf(mine), 1)
    q.finish({ right: ok, text, picks: t, tags: missed ? [missed] : [], html: `${dangerBars(shown, { picked: t ? [tileOf(k)] : null, all: rows })}${more.length ? `<details class="fold"><summary>其他牌</summary>${dangerBars(more, { all: rows })}</details>` : ""}` })
  }
  q.giveUp = () => end(null)
  table.onDiscard = (t, info) => setTimeout(() => end(t, info), calm() ? 0 : 20)
  table.open("discard")
}
const riichiSeats = (s) => [1, 2, 3].filter((w) => s.riichi?.[w] || s.river?.[w]?.some((t) => t.includes("r")))
