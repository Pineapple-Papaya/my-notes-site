// 平行牌局：牌山不变，换一张牌重新打，左右并排看；再把看不见的牌重新洗很多次，看哪种平均更好。
import { load } from "./data.js"
import { explore, playOn } from "./game/brain.js"
import { roundName } from "./game/engine.js"
import { actionAt, endOf } from "./game/moment.js"
import { sceneOf } from "./game/scene.js"
import { openAt } from "./game/study.js"
import { back } from "./lesson.js"
import { sketch } from "./pen.js"
import { pickHand } from "./pickhand.js"
import { openScene } from "./rules/scene.js"
import { kindOf } from "./rules/tiles.js"
import { rulesFor, state } from "./store.js"
import { row, Table } from "./table.js"
import { rich } from "./text.js"

export async function page(app, { id, carry }) {
  const [config, pace] = await Promise.all([load("rules.json"), load("pace.json")]), game = state().games.find((g) => g.id === id) ?? state().games.at(-1)
  if (!game) {
    app.innerHTML = `${back("#/play", "回到对局")}<div class="plain-page"><h1 tabindex="-1">平行牌局</h1><p>先和电脑打完一场，再回来挑一手，换张牌重打。</p><p><a class="btn" href="#/play">去打一场</a></p></div>`
    return { title: "平行牌局" }
  }
  const rules = rulesFor(config, game), { me } = game
  let running = null
  app.innerHTML = `<div class="review"><div class="lesson-top">${carry?.at !== undefined ? back(`#/walk/${id}`, "回到从头走一遍") : back("#/play", "回到对局")}<p class="where"></p></div><header><h1 tabindex="-1">平行牌局</h1></header><div class="room"></div></div>`
  const room = app.querySelector(".room"), where = app.querySelector(".where")
  const start = () => { where.textContent = ""; pickHand(room, game, rules, { ask: "从哪一手分开？", sure: "从这里分开", discards: true }, (x) => x && swap(x)) }

  // 换哪一张
  function swap({ r, at }) {
    const g = openAt(game.rounds[r], rules, at), was = actionAt(game.rounds[r], at, me), o = g.wants[0]
    where.textContent = `${roundName(game.rounds[r].setup)}第 ${g.seats[me].river.length + 1} 巡`
    room.innerHTML = `<div class="pick-hand"><div class="stage"></div><div class="talk"><p class="question">${rich(`当时你打了<${was.t}>。换成哪一张？`)}</p></div></div>`
    const table = new Table(room.querySelector(".stage"), { onDiscard: (t, info) => both({ r, at }, was, { type: "discard", t, drawn: info.drawn }), onLift: (i, on) => { if (!on) room.querySelector(".question").innerHTML = rich(kindOf(table.tiles[i]) === kindOf(was.t) ? "这张就是当时打的，换一张别的。" : "这张现在不能打。") } })
    table.set(openScene(sceneOf(g, me)))
    table.open("discard", { only: new Set(table.tiles.flatMap((t, i) => (o.discard.includes(t) && kindOf(t) !== kindOf(was.t) ? [i] : []))) })
  }

  // 同一座牌山，两种打法各打到底
  async function both({ r, at }, was, mine) {
    const rec = game.rounds[r], opts = { setup: rec.setup, actions: rec.actions, at, me, rules, levels: game.levels, length: game.length }
    room.querySelector(".question").textContent = "正在照这样打下去。"
    const ends = [rec, await playOn({ ...opts, mine })].map((x) => openAt(x, rules))
    if (!room.isConnected) return
    const cards = [was, mine].map((a, i) => `<section class="world"><h2>${i ? "换成" : "当时"}打${row([a.t], { size: 30 })}</h2><p class="world-end">${endOf(ends[i].over, me)}</p><div class="world-table"></div></section>`).join("")
    room.innerHTML = `<div class="worlds">${cards}</div><p class="small">牌山一张没变，只换了这一张；后面别人和你都由电脑接着打。</p><section class="many"><h2>这是一次的结果。换一座牌山呢？</h2><p>把当时看不见的牌重新洗 200 次，两种打法各打到底。</p><div class="many-out"></div><div class="acts"><button type="button" class="btn" data-a="go">重新洗 200 次</button><button type="button" class="btn plain" data-a="again">换一手</button></div></section>`
    room.querySelectorAll(".world-table").forEach((el, i) => new Table(el).set({ ...openScene(sceneOf(ends[i], me)), now: undefined }))
    const out = room.querySelector(".many-out"), go = room.querySelector("[data-a=go]"), won = ends.map((g) => g.over.scores[me] - g.over.before[me])
    let have = null
    room.querySelector("[data-a=again]").onclick = () => { running?.stop(); start() }
    go.onclick = async () => {
      const n = have ? 800 : 200, seed = have ? 2 : 1, before = have
      go.disabled = true
      const add = (sum) => sum.map((x, j) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v + (before?.[j][k] ?? 0)])))
      running = explore({ ...opts, choices: [{ type: "discard", t: was.t, drawn: was.drawn }, mine], pace, n, seed: seed + at }, (sum) => { if (sum[0].n && out.isConnected) show(add(sum), false) })
      const sum = add(await running.done)
      if (!out.isConnected) return
      have = sum
      show(sum, true)
      if (before) go.remove()
      else (go.disabled = false), (go.textContent = "再洗 800 次")
    }
    const show = (sum, done) => {
      const list = sum.map((x, j) => ({ t: [was.t, mine.t][j], avg: x.pts / x.n, win: x.win / x.n, deal: x.deal / x.n })), { n } = sum[0], d = sum[1].dif / n, err = 2 * Math.sqrt(Math.max(0, sum[1].dsq / n - d * d) / n), clear = Math.abs(d) > err, better = d > 0 ? 1 : 0
      const pct = (x) => `${Math.round(x * 100)}%`
      out.innerHTML = `${scale(list, err)}<table class="chart gains"><thead><tr><th scope="col">洗了 ${n} 次</th><th scope="col">平均</th><th scope="col">和牌</th><th scope="col">点炮</th></tr></thead><tbody>${list.map((x, j) => `<tr><th scope="row">打${row([x.t], { size: 24 })}</th><td class="${done && clear && j === better ? "green" : ""}">${Math.round(x.avg)}</td><td>${pct(x.win)}</td><td>${pct(x.deal)}</td></tr>`).join("")}</tbody></table>
        ${done ? `<p class="big">${rich(clear ? `平均下来，打<${list[better].t}>多 ${Math.abs(Math.round(d))} 点。${won[better] < won[1 - better] ? "可刚才那一次，它反而输了：一次的输赢，说明不了打得对不对。" : ""}` : `${n} 次里看不出差别：差 ${Math.abs(Math.round(d))} 点，误差就有 ${Math.round(err)} 点。`)}</p><p class="small">对手是本站的电脑，看不见的牌按常见的牌形拼出来。换一批对手，数字会变。${game.levels.includes("sharp") ? "为了算得快，进阶在这里想得浅一些。" : ""}</p>` : ""}`
    }
  }
  carry?.at !== undefined ? swap(carry) : start() // 从别的页面带着一手过来，就直接从那一手分开
  return { title: "平行牌局", destroy: () => running?.stop() }
}
// 一把手绘的尺：两种打法平均落在哪里，细线是误差
function scale(list, err) {
  const top = Math.max(1000, ...list.map((x) => Math.abs(x.avg) + err)) * 1.1, x = (v) => 20 + ((v + top) / (2 * top)) * 480
  return `<div class="ruler">${sketch(520, 74, (p) => {
    p.ink(p.line(16, 52, 504, 52)).ink(p.line(x(0), 44, x(0), 60), "faint")
    list.forEach((v, i) => { const y = 22 + i * 16, c = i ? "green" : "ochre"; if (i) p.ink(p.line(x(v.avg - err), y, x(v.avg + err), y), `${c} thin`); p.ink(p.line(x(v.avg), y, x(v.avg), 52), `${c} thin`).fill(p.blob(x(v.avg), y, 6), `${c} full`) })
    p.text(x(0), 72, "0", "tick mid")
  }, { seed: 6 })}</div>`
}
