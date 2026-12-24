// 从打过的一场里挑一手：先选哪一局，再拖到那一巡。复盘和平行牌局都用它。
import { roundName } from "./game/engine.js"
import { choicesOf, endOf, wordsOf } from "./game/moment.js"
import { sceneOf } from "./game/scene.js"
import { openAt } from "./game/study.js"
import { openScene } from "./rules/scene.js"
import { Table } from "./table.js"
import { rich } from "./text.js"

// lose：一开始停在点炮的那一局，否则停在和牌的那一局。discards：只列打牌，不列鸣牌
export function pickHand(room, game, rules, { ask, none, lose = true, sure = "就是这一手", discards = false }, done) {
  const { me } = game, lists = game.rounds.map((r) => choicesOf(r, rules, me).filter((x) => !discards || !x.call)), results = game.rounds.map((r) => openAt(r, rules).over)
  if (!lists.some((l) => l.length)) return done(null)
  let r = results.findIndex((o) => o?.wins?.some((w) => (lose ? w.from === me : w.p === me)))
  if (r < 0 || !lists[r].length) r = lists.findIndex((l) => l.length)
  let i = lists[r].length - 1
  room.innerHTML = `<div class="pick-hand"><div class="stage"></div><div class="talk"><p class="question">${ask}</p><div class="rounds" role="group" aria-label="哪一局">${game.rounds.map((x, j) => `<button type="button" class="round" data-r="${j}"${lists[j].length ? "" : " disabled"}><b>${roundName(x.setup)}${x.setup.honba ? ` ${x.setup.honba} 本场` : ""}</b><span>${results[j] ? endOf(results[j], me) : ""}</span></button>`).join("")}</div>
    <label class="scrub"><span></span><input type="range" min="0" aria-label="第几手"></label><div class="acts"><button type="button" class="btn" data-a="this">${sure}</button>${none ? `<button type="button" class="btn plain" data-a="none">${none}</button>` : ""}</div></div></div>`
  const table = new Table(room.querySelector(".stage")), range = room.querySelector("input"), label = room.querySelector(".scrub span")
  const draw = () => {
    const x = lists[r][i], g = openAt(game.rounds[r], rules, x.at, x.call)
    room.querySelectorAll(".round").forEach((b, j) => b.setAttribute("aria-pressed", String(j === r)))
    range.max = lists[r].length - 1
    range.value = i
    range.disabled = lists[r].length < 2
    table.set(openScene(sceneOf(g, me, { just: x.call })))
    if (x.a.t && !x.call) { const at = x.a.drawn ? table.tiles.length - 1 : table.tiles.indexOf(x.a.t); if (at >= 0) table.mark({ [at]: "warn" }) }
    label.innerHTML = rich(`第 ${x.turn} 巡，你${wordsOf(x.a)}`)
  }
  range.oninput = () => { i = Number(range.value); draw() }
  room.onclick = (e) => {
    const b = e.target.closest("button")
    if (b?.dataset.r) { r = Number(b.dataset.r); i = lists[r].length - 1; draw() }
    if (b?.dataset.a) { room.onclick = null; done(b.dataset.a === "this" ? { r, at: lists[r][i].at, ...(lists[r][i].call ? { call: true } : {}) } : null) }
  }
  draw()
}
