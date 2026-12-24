// 一场打完：先看一手打得好的，再去复盘。成绩和两本账在这里记下来。
import { load } from "./data.js"
import { review } from "./game/brain.js"
import { itemAt } from "./game/moment.js"
import { openScene } from "./rules/scene.js"
import { roundName } from "./game/engine.js"
import { keep } from "./store.js"
import { Table, WHO } from "./table.js"
import { rich } from "./text.js"

const RANK = ["第一", "第二", "第三", "第四"]
export const isFull = (game) => game.mode === "quiet" || game.mode === "coach"
export async function over(host, game, rules, { alive }) {
  const { me, final } = game, full = isFull(game)
  host.innerHTML = `<div class="over"><p class="waiting">正在把每一手重算一遍。</p></div>`
  const found = await review(game, rules, await load("pace.json"))
  if (!alive()) return
  const saved = { ...game, picks: found.picks, good: found.good }
  for (const key of ["deals", "name", "at"]) delete saved[key]
  saved.rounds = game.rounds.map(({ wrote, passed, ...r }) => r)
  keep((s) => {
    if (!s.games.some((g) => g.id === game.id)) {
      s.games.push(saved)
      s.games.splice(0, s.games.length - 50)
      if (full) s.ledger.push({ id: game.id, day: game.day, length: game.length, bots: game.levels.filter((x) => x !== "me"), rank: final.rank[me], score: final.scores[me], ...found.ledger })
      s.ledger.splice(0, s.ledger.length - 500)
      s.habit.push(...found.habits.map((h) => ({ d: game.day, ...h })))
      s.habit.splice(0, s.habit.length - 500)
      for (const x of found.guard) s.guard.push({ day: game.day, id: game.id, r: x.r, at: x.at, steps: x.steps, round: roundName(game.rounds[x.r].setup) })
      s.guard.splice(0, s.guard.length - 60)
    }
    s.now = null
  })
  const table = `<table class="chart gains"><tbody>${final.order.map((p, i) => `<tr${p === me ? ` class="me"` : ""}><th scope="row">${RANK[i]}</th><td>${p === me ? "你" : WHO[(p - me + 4) % 4]}</td><td><b>${final.scores[p]}</b></td>${full ? `<td class="${final.points[p] > 0 ? "green" : "ochre"}">${final.points[p] > 0 ? "+" : ""}${final.points[p]}</td>` : ""}</tr>`).join("")}</tbody></table>`
  const { good } = found, count = found.picks.length
  host.innerHTML = `<div class="over"><h2>${full ? `${RANK[final.rank[me] - 1]}名` : game.end}</h2>${good ? `<section class="praise"><p class="praise-top">这一手打得好</p><p class="big">${rich(good.note)}</p><div class="praise-table"></div></section>` : ""}
    <section>${table}</section><div class="acts"><a class="btn" href="#/review/${game.id}">${count ? `复盘，看 ${count} 手` : "复盘"}</a><a class="btn plain" href="#/walk/${game.id}">从头走一遍</a><a class="btn plain" href="#/">回到牌桌</a></div></div>`
  if (good) { const item = itemAt(game, good, rules), t = new Table(host.querySelector(".praise-table"), { label: "那一手的牌桌" }); t.set({ ...openScene(item.scene), ...(good.type === "ukeire" ? { view: "hand" } : {}) }); if (item.was.t) { const i = t.tiles.findLastIndex((x) => x === item.was.t); if (i >= 0) t.mark({ [i]: "good" }) } }
  scrollTo({ top: 0 })
  host.querySelector(".btn").focus({ preventScroll: true })
}
