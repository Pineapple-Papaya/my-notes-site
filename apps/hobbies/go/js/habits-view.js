// 复盘记下的毛病，画在一张小棋盘上：一行一种毛病，一列一盘棋，那盘犯过就放一颗子。
import { stoneShape } from "./board.js"
import { ENOUGH, LAST, focus, habits, nextDue } from "./habits.js"
import { createPen } from "./pen.js"
import { versus } from "./record.js"
import { date } from "./review.js"
import { BLACK } from "./rules.js"
import { drills } from "./spot.js"
import { plain, rich } from "./terms.js"

const CELL = 40, at = (i) => (i + 0.5) * CELL
// 总是 10 列，没下的先空着
function chart(seen, rows, names) {
  const p = createPen(17), w = LAST * CELL, h = rows.length * CELL, times = (r, i) => seen[i].look.bad.filter((b) => b.kind === r.kind).length
  p.raw(`<g class="cols">${seen.map((g, i) => {
    const what = rows.filter((r) => r.at.includes(i)).map((r) => names[r.kind].name), label = plain(`${date(g.day)}，${versus(g)}：${what.join("、") || "没有找到漏着"}`)
    return `<a href="#/play/review/${plain(g.id)}" aria-label="${label}"><title>${label}</title><rect x="${i * CELL}" y="0" width="${CELL}" height="${h}" rx="9"/></a>`
  }).join("")}</g><g class="grid">`)
  rows.forEach((_, y) => p.ink(p.line(6, at(y), w - 6, at(y))))
  for (let x = 0; x < LAST; x++) p.ink(p.line(at(x), 5, at(x), h - 5))
  p.raw(`</g><g class="stones">`)
  rows.forEach((r, y) => r.at.forEach((i) => p.raw(`<g class="stone b" transform="translate(${at(i)} ${at(y)})">${stoneShape(BLACK, i * 7 + y + 3, 15.5)}${times(r, i) > 1 ? `<text class="no" y="7.5">${times(r, i)}</text>` : ""}</g>`)))
  return `<div class="habit-board"><ul>${rows.map((r) => `<li>${names[r.kind].name}</li>`).join("")}</ul><div class="wood"><svg viewBox="0 0 ${w} ${h}" role="group" aria-label="最近几盘出现过的毛病">${p.html}</g></svg></div></div>`
}

export async function habitsHtml({ games }, words, problems, today) {
  const { seen, rows, enough, top, mended } = habits(games), kind = focus(games), { kinds } = words, wait = nextDue(games, today)
  if (!seen.length) return ""
  const lines = [
    !rows.length ? `复盘过的 ${seen.length} 盘里，没有找到程序能确认的漏着。`
      : !enough ? `数据还不够。再复盘 ${ENOUGH - seen.length} 盘，才看得出哪种毛病总在犯。`
      : top ? `最近 ${seen.length} 盘里，有 ${top.at.length} 盘出现了「${kinds[top.kind].name}」。` : "还没有哪种毛病总在犯。",
    ...mended.map((r) => `「${kinds[r.kind].name}」最近 3 盘都没有再犯。`),
  ]
  return `<section class="habits"><h2>复盘记下的毛病</h2>
    ${rows.length ? `${chart(seen, rows, kinds)}<p class="rule">${rich("一列是一盘棋，从旧到新。")}</p>` : ""}
    ${lines.map((t) => `<p>${rich(t)}</p>`).join("")}
    ${kind ? `<section class="watch"><h2>下一盘只盯一件事</h2><p>${rich(kinds[kind].watch)}</p></section>${await drills(kinds[kind], problems)}` : ""}
    ${wait ? `<p class="rule">${rich(`下错的地方隔几天会再考。下一次是 ${date(wait.day)}，${wait.n} 处。`)}</p>` : ""}</section>`
}
