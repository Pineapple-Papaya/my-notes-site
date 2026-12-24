// 预判训练：五级台阶、固定的思考卡，还有「容易看漏什么」。
import { stoneIcon } from "./board.js"
import { load } from "./data.js"
import { STEADY, blindspots, draw, mastered, recent, record, weekly } from "./guess-plan.js"
import { BLINDS } from "./guess-score.js"
import { tally } from "./lesson.js"
import { sketch } from "./pen.js"
import { keep, progress, today } from "./progress.js"
import { MISSES } from "./review.js"
import { BLACK } from "./rules.js"
import { series } from "./series.js"
import { rich } from "./terms.js"

const GROUP = 5 // 单练一级时，一组几道
// 换到对面坐：黑白两颗子，一来一去两支箭头
const swap = sketch(132, 66, (p) => {
  p.ink(p.arrow([34, 18], [66, 4], [97, 16]), "green").ink(p.arrow([98, 48], [66, 62], [35, 50]), "ochre")
  p.raw(`<g class="stone b" transform="translate(18 33)">`).fill(p.blob(0, 0, 14), "disc").raw(`</g><g class="stone w" transform="translate(114 33)">`).fill(p.blob(0, 0, 14), "disc").raw("</g>")
}, { seed: 6, cls: "swap" })
export const mindCard = (lines) => `<aside class="mind" aria-label="思考卡">${swap}<ol>${lines.map((t) => `<li><span>${rich(t)}</span></li>`).join("")}</ol></aside>`

// 次数画成「正」字，五次一个
const strokes = (n) => Array.from({ length: Math.min(6, Math.ceil(n / 5)) }, (_, i) => tally(Math.min(5, n - i * 5), Math.min(5, n - i * 5))).join("")
const step = (n) => sketch(220, 40, (p) => p.ink(n ? p.poly([2, 37], [3, 4], [218, 5]) : p.line(2, 5, 218, 4)), { seed: n + 3, cls: "tread" }).replace("<svg", `<svg preserveAspectRatio="none"`)

export async function guessPage(app, [what], go) {
  const { levels, card, train, week } = await load("guess/levels.json"), state = progress(), { guess } = state, day = today()
  if (what) {
    const only = levels.find((l) => String(l.id) === what)
    if ((what !== "today" && !only) || (only && only.id > guess.level)) return null
    const open = levels.filter((l) => l.id <= guess.level), sets = Object.fromEntries(await Promise.all(open.map(async (l) => [l.id, await load(l.file)])))
    const items = draw({ sets, guess, n: only ? GROUP : Math.max(1, state.plan.guess), today: day, train, only: only?.id }), name = (id) => levels[id - 1].name, opened = []
    return series(app, {
      title: only ? only.name : "预判对手", items, aside: mindCard(card),
      where: (it, n) => `第 ${n + 1} / ${items.length} 题${only ? "" : `　${name(it.level)}`}${it.why ? "　练你的盲点" : ""}`,
      onResult: (it, r) => keep((s) => { if (record(s.guess, { id: it.id, day: today(), level: it.level, got: r.got ?? 0, ...(r.miss ? { miss: r.miss } : {}), ...(r.got < 3 && r.step ? { step: r.step } : {}) }, levels.length)) opened.push(it.level) }),
      onEnd: (r) => {
        const sum = r.reduce((s, x) => s + (x.got ?? 0), 0), lost = r.filter((x) => x.miss === "threat").length
        return {
          text: `这一组 ${r.length} 道，得了 ${sum} 分，满分 ${r.length * 3} 分。${opened.length ? `「${name(opened[0])}」做稳了，下一级「${name(opened[0] + 1)}」开了。` : lost ? `有 ${lost} 次看漏了威胁，下次先看他刚下的那颗子。` : ""}`,
          acts: [opened.length ? [`试试${name(opened[0] + 1)}`, () => go(`#/guess/${opened[0] + 1}`)] : ["再做一组", () => go(`#/guess/${what}`)], ["回到预判", () => go("#/guess"), "plain"]],
        }
      },
    })
  }

  const did = guess.log.filter((e) => e.day === day).length, spots = blindspots(guess.log, day), most = Math.max(1, state.plan.guess)
  app.innerHTML = `
    <div class="page foresee">
      <section class="opening"><div><h1 tabindex="-1">预判对手</h1><p class="goal">落子之前，先替他下一手。</p>
        <div class="go"><a class="btn" href="#/guess/today">${did >= most ? "再做" : "做今天的"} ${most} 道</a>${did ? `<p>今天做了 ${did} 道</p>` : ""}</div></div>${mindCard(card)}</section>
      <section><h2>五级台阶</h2><p class="rule">${rich(`最近 ${STEADY.last} 道平均 ${STEADY.mean} 分以上，就开下一级。每道最多 3 分。`)}</p>
        <ol class="stair">${levels.map((l, n) => {
          const r = recent(guess.log, l.id), shut = l.id > guess.level, done = mastered(guess, l.id), now = l.id === guess.level, score = r.count ? `平均 ${r.mean.toFixed(1)} 分` : ""
          return `<li class="${shut ? "shut" : done ? "done" : "now"}" style="--n:${n}"><div>${now ? stoneIcon(BLACK) : ""}<strong>${shut ? l.name : `<a href="#/guess/${l.id}">${l.name}</a>`}</strong><p>${rich(l.about)}</p><em>${shut ? "还没开" : done ? (r.count && !r.steady ? `最近${score}` : `做稳了${score && `，${score}`}`) : r.count ? `做了 ${r.count} 道，${score}` : "从这里开始"}</em></div>${step(n)}</li>`
        }).join("")}</ol></section>
      <section class="blind"><h2>容易看漏什么</h2><p>${rich(guess.log.length ? weekly(guess.log, day, week) : "还没有做过。做满 6 道，这里会告诉你最容易看漏什么。")}</p>
        ${spots.n ? `<ul class="counts">${MISSES.map((m) => `<li><span>${BLINDS[m]}</span><span class="strokes">${strokes(spots.count[m])}</span><em>${spots.count[m]} 次${m === "deep" && spots.step ? `，多在第 ${spots.step} 步` : ""}</em></li>`).join("")}</ul><p class="rule">最近 14 天，共 ${spots.n} 道。</p>` : ""}</section>
    </div>`
  return { title: "预判对手｜从零学围棋", destroy() {} }
}
