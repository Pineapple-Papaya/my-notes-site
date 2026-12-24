// 守到底：每巡摸一张、打一张，直到流局。只看每一步是不是当时最安全的一档，不看最后有没有点炮。
import { replay } from "../game/engine.js"
import { sceneOf } from "../game/scene.js"
import { judgeStep, others, safeMove } from "../drills/hold.js"
import { TIE } from "../rules/safety.js"
import { openScene } from "../rules/scene.js"
import { kindOf, sortTiles, tileOf } from "../rules/tiles.js"
import { dot, groupsHtml, stack } from "../show.js"
import { calm, row } from "../table.js"
import { rich } from "../text.js"
import { waitShapes } from "../rules/explain.js"
import { countOf } from "../rules/tiles.js"

const WHO = ["自己", "下家", "对家", "上家"], T = (k) => `<${typeof k === "number" ? tileOf(k) : k}>`
const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 0 : ms))

export default function hold(q) {
  const { item, table, rules } = q, { setup, actions, me } = item.play, g = replay(setup, rules, actions), steps = []
  let alive = true, taught = false
  q.stop = () => (alive = false)
  const tally = () => (q.opts.innerHTML = steps.length ? `<ol class="tally" aria-label="走过的每一步">${steps.map((s, i) => dot(s.ok, i, `第 ${i + 1} 步，${s.ok ? "最安全的一档" : "不是最安全的"}`)).join("")}</ol>` : "")
  const paint = (more) => table.set(openScene(sceneOf(g, me, { just: g.wants[0]?.kind === "claim" })), more)

  const end = () => {
    if (!alive) return
    const good = steps.filter((x) => x.ok).length, right = steps.length > 0 && good / steps.length >= 0.9, over = g.over, foes = [1, 2, 3].filter((pos) => g.seats[(me + pos) % 4].riichi)
    const how = over?.type === "win" ? (over.wins.some((w) => w.from === me) ? "最后点了炮，但你能管的只有每一步怎么选。" : over.wins[0].from === null ? "他自己摸到了，这不是你的错。" : "别人点了炮，没轮到你。") : "一直守到了流局。"
    const slips = steps.filter((x) => !x.ok), tags = [...new Set(slips.map((x) => x.tag))]
    const reveal = foes.map((pos) => {
      const s = g.seats[(me + pos) % 4], c = countOf(s.hand), n = s.melds.length
      return `<div class="reveal"><p><b>${WHO[pos]}</b>的手牌</p>${row(sortTiles(s.hand), { size: 34 })}<div class="wait-list">${waitShapes(c, n).map((w) => `<li>${stack(w.kind, 1)}<span class="to">←</span>${groupsHtml(w.groups, w.kind)}</li>`).join("")}</div></div>`
    }).join("")
    const cell = (kind, text) => `<td><span>${row([tileOf(kind)], { size: 26 })}${text}</span></td>`
    const list = slips.length ? `<table class="chart slips"><thead><tr><th></th><th>你打的</th><th>更安全的</th></tr></thead><tbody>${slips.slice(0, 4).map((x) => `<tr><th scope="row">第 ${x.turn} 巡</th>${cell(x.kind, x.group)}${cell(x.best.kind, x.best.why)}</tr>`).join("")}</tbody></table>` : ""
    tally()
    q.finish({ right, picks: steps.map((x) => ({ t: tileOf(x.kind), ok: x.ok })), tags, text: !steps.length ? "从他的牌河里找现物，一张一张打。" : `${steps.length} 步里有 ${good} 步是当时最安全的一档。${how}`, html: `${list}${reveal}` })
  }
  q.giveUp = () => { alive = false; while (!g.over) g.reply(g.wants[0].kind === "turn" && g.wants[0].p === me ? { [me]: safeMove(g, me) } : others(g, me, rules)); alive = true; paint(); end() }

  const why = (r) => { const names = [...new Set(r.each.map((x) => x.group))]; return names.length === 1 ? (names[0] === "字牌" ? `见了 ${r.each[0].seen} 张` : names[0]) : "两家都更安全" }
  function turn() {
    const now = judgeStep(g, me), { rows, low, who } = now
    paint({ draw: true })
    table.onDiscard = (t, info) => {
      const mine = rows.find((r) => r.kind === kindOf(t)), best = rows.filter((r) => r.rate - low < TIE).sort((a, b) => b.n - a.n)[0]
      const go = () => {
        q.result.innerHTML = ""
        const ok = mine.rate - low < TIE, groups = mine.each.map((x) => x.group)
        steps.push({ ok, kind: mine.kind, turn: g.seats[me].river.length + 1, group: [...new Set(groups)].join("、"), best: { kind: best.kind, why: why(best) }, tag: low > 0 ? "危险排错了" : who.length > 1 && groups.includes("现物") ? "忘了另外两家" : groups.includes("筋") ? "把筋当成绝对安全" : "漏看现物" })
        // 三家都打过的牌先用掉了，手里明明还有只对立直那家安全的；后来又有人立直，就没得打了
        const wide = (r) => [1, 2, 3].every((p) => who.includes(p) || now.s.river[p].some((x) => kindOf(x.slice(0, 2)) === r.kind)), spare = rows.find((r) => !r.rate && r !== mine && !wide(r))
        if (!mine.rate && spare && wide(mine)) steps.at(-1).spent = { n: who.length, kind: spare.kind }
        const e = low > 1.5 && steps.find((x) => x.ok && x.spent && x.spent.n < who.length)
        if (e) Object.assign(e, { ok: false, tag: "安全牌用得太早", group: "几家都安全", best: { kind: e.spent.kind, why: "只对他安全，先打它" } })
        g.reply({ [me]: { type: "discard", t, drawn: info.drawn } })
        tally()
        paint({ from: info.from })
        if (low > 1.5 && !taught) (taught = true), (q.result.innerHTML = `<p class="tip">${rich(`没有现物了。先找能连打两张的，再看快打完的字牌，再看筋 19。这一步是${T(best.kind)}。`)}</p>`)
        void run()
      }
      // 忽然往前冲：停一下，问一句
      if (mine.rate >= 5 && low < TIE) {
        paint()
        q.result.innerHTML = `<div class="say slip"><div><p>${rich(`${T(mine.kind)}还没通过。现在值得吗？`)}</p><div class="acts"><button type="button" class="btn" data-a="back">换一张</button><button type="button" class="btn plain" data-a="go">还是打它</button></div></div></div>`
        q.result.onclick = (e) => { const a = e.target.closest("[data-a]")?.dataset.a; if (!a) return; q.result.onclick = null; if (a === "go") return go(); q.result.innerHTML = ""; table.open("discard") }
        q.result.querySelector("button").focus({ preventScroll: true })
      } else go()
    }
    table.open("discard")
    if (q.root.contains(document.activeElement)) table.rack.querySelector(".tile.drawn")?.focus({ preventScroll: true })
  }
  async function run() {
    while (alive && !g.over) {
      const [o] = g.wants
      if (o.kind === "turn" && o.p === me) return turn()
      g.reply(others(g, me, rules))
      // 摸到牌的是自己：直接轮到自己，牌只滑进来一次
      if (!g.over && g.wants[0].kind === "turn" && g.wants[0].p === me) return turn()
      if (g.events.at(-1)?.type !== "draw" || g.over) paint()
      else table.set(openScene(sceneOf(g, me, {})), {})
      await wait(260)
    }
    if (alive) end()
  }
  void run()
}
