// 思考卡：博弈题旁边固定的四个问题。先自己想，答完以后由内核把答案填上。
import { counts, dangerAll, riichiOf } from "./rules/scene.js"
import { sureHan } from "./rules/paths.js"
import { settle } from "./rules/score.js"
import { discards, shanten, useful } from "./rules/shape.js"
import { kindOf, tileOf } from "./rules/tiles.js"
import { rich } from "./text.js"

export const FOUR = ["谁现在最危险？依据是什么？", "我离听牌多远，听得好不好，值多少？", "打这张牌，最坏会怎样？", "不打它，我还能守几巡？"]
const WHO = ["自己", "下家", "对家", "上家"], STEP = ["听牌", "一向听", "两向听", "三向听", "四向听", "五向听", "六向听"]
const cut = (tiles, k) => { const d = tiles.slice(); d.splice(d.findIndex((t) => kindOf(t) === k), 1); return d }

export function answers(s, rules) {
  if (!s.hand?.length || !s.river) return null
  const riichi = riichiOf(s), all = [...s.hand, ...(s.drawn ? [s.drawn] : [])], { c, n, held, seen } = counts(s), melds = s.melds?.[0] ?? [], dealer = (w) => s.seat !== undefined && (s.seat + w) % 4 === 0
  const open = [1, 2, 3].map((w) => [w, s.melds?.[w]?.length ?? 0]).sort((a, b) => b[1] - a[1])[0]
  const first = riichi.length ? `${riichi.map((w) => WHO[w] + (dealer(w) ? "（庄家）" : "")).join("和")}，立直了。` : open[1] >= 2 ? `${WHO[open[0]]}，亮出了 ${open[1]} 组。` : "还没有人立直，也没有人连着鸣牌。"
  const mine = all.length % 3 === 2 ? discards(c, n, { held, seen, good: true })[0] : { shanten: shanten(c.slice(), n, held), ...useful(c.slice(), n, { held, seen }) }
  const kept = mine.discard === undefined ? all : cut(all, mine.discard), sure = sureHan(kept, melds, s, rules), value = sure.yaku ? settle({ han: sure.han, fu: 30, dealer: s.seat === 0 }, rules).total : 0
  const second = `${STEP[mine.shanten]}，${mine.shanten ? "进张" : "能和"} ${mine.total} 张，${value ? `看得见的有 ${value} 点上下` : "眼下还没有役"}。`
  const danger = riichi.length ? dangerAll(s, riichi) : null, risky = danger && mine.discard !== undefined ? danger[mine.discard] : null, group = risky && [...new Set(risky.each.map((x) => x.group))].join("、")
  const third = !danger ? null : mine.discard === undefined ? "鸣牌以后手里牌少，躲的地方也少。" : risky.rate === 0 ? `<${tileOf(mine.discard)}>是现物，他和不了。` : `<${tileOf(mine.discard)}>是${group}，最坏当场点炮${riichi.some(dealer) ? "，庄家的牌还要多付一半" : ""}。`
  const safe = danger ? all.filter((t) => danger[kindOf(t)].rate < 0.5).length : 0
  return [first, second, third, danger ? (safe ? `手里有 ${safe} 张几乎不会点炮的，能守 ${safe} 巡。` : "手里一张放心的都没有，要从次一档里找。") : null]
}
export const thinkHtml = (open) => `<details class="think"${open ? " open" : ""}><summary>先想四件事</summary><ol>${FOUR.map((x) => `<li><p>${x}</p><p class="think-say"></p></li>`).join("")}</ol></details>`
// 答完：填上答案，收成一行。这次点开看过，下一题答完就继续摊开
let wanted = false
export function fillThink(el, s, rules, wide) {
  const list = el && answers(s, rules)
  if (!list) return
  el.querySelectorAll(".think-say").forEach((x, i) => { x.innerHTML = list[i] ? rich(list[i]) : ""; x.parentElement.hidden = !list[i] })
  const head = el.querySelector("summary")
  head.textContent = "这几件事的答案"
  if (wide) el.open = wanted
  head.onclick = () => (wanted = !el.open)
}
