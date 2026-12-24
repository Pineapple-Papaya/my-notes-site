// 自己下错的地方，隔几天再考：回到当时的局面，重新下这一手。
import { Board, stoneIcon } from "./board.js"
import { load } from "./data.js"
import { dueSpots, mark } from "./habits.js"
import { TOLD, frame, within } from "./look-words.js"
import { TALK, beads } from "./panel.js"
import { allProblems } from "./practice.js"
import { keep, progress, today } from "./progress.js"
import { SIDE } from "./rules.js"
import { Spot } from "./spot.js"
import { whereOf } from "./look-page.js"

const SLOW = 700 // 算得久了才说一声

class Again extends Spot {
  constructor(app, list, kit) {
    super(app, kit)
    Object.assign(this, { list, results: list.map(() => null), beads: [...app.querySelectorAll(".beads li")] })
    this.board = new Board(app.querySelector(".board"), { numbers: true, onPlay: (i) => this.input(i) })
    this.aids.onclick = (e) => this[e.target.closest("[data-do]")?.dataset.do]?.()
    this.turnTo(0)
  }
  turnTo(n) {
    const { id, k } = this.list[n], rec = progress().games.find((g) => g.id === id), b = rec?.look?.bad.find((x) => x.k === k)
    this.at = n
    if (!b) return this.next() // 别处把这一盘删掉了
    this.open(rec)
    this.aim(b)
    this.helped = false
    this.view = frame(this.size, [...b.stones, ...b.good, ...(TOLD.includes(b.kind) ? [] : b.hit.slice(0, 3))], 3)
    // 他刚下的那一手圈出来，和真的下棋时看到的一样
    const last = rec.moves[k - 1] ?? -1
    this.just = last >= 0 && this.line[k].grid[last] && within(this.size, this.view, last) ? [{ at: last, kind: "ring", pen: "ochre" }] : []
    this.app.querySelector(".where").innerHTML = whereOf(rec)
    this.bead()
    this.ready()
    this.board.host.scrollIntoView({ block: "nearest" })
  }
  bead() { beads(this.beads, this.results.map((r) => r && { right: r.right, helps: r.hinted }), this.at, "处") }
  // 摆回当时的局面，等着下
  ready() {
    this.stop()
    this.phase = "ask"
    this.back(this.view)
    this.board.locked = false
    if (this.helped) this.tag(this.just)
    else this.board.mark(this.just)
    this.tell("", "")
    this.more.innerHTML = ""
    this.question(`第 ${this.spot.k + 1} 手，轮到你下。这次你下哪里？`, `${stoneIcon(this.rec.me)}${SIDE[this.rec.me]}棋下`)
    this.act([["去别处下", () => this.input(-1), "option"]], { focus: false })
    this.tools(true)
  }
  tools(on) {
    this.small(on ? [["help", "提示", this.helped], ["show", "看参考下法"]] : [])
    this.hint.innerHTML = on && this.helped ? this.tale.hint : ""
    this.hint.classList.toggle("on", !!this.hint.innerHTML)
  }
  help() { this.helped = true; this.tag(this.just); this.tools(true) }
  // 不下了，直接看。算没下对
  show() { this.settle(false); this.reveal() }
  reveal() {
    this.phase = "show"
    this.tools(false)
    this.board.locked = true
    this.better(this.view, () => { this.act([this.onward()]); this.links() })
  }

  async input(m) {
    if (this.phase !== "ask" || (m >= 0 && !this.board.play(m).ok)) return
    if (m < 0) this.board.pass()
    this.phase = "wait"
    this.board.locked = true
    this.tag()
    this.act([], { focus: false })
    this.tools(false)
    this.timers.push(setTimeout(() => this.tell("", "正在算这一手。"), SLOW))
    const [r] = await Promise.all([this.think("retry", { spot: this.spot, m }), new Promise((done) => this.later(420, done))])
    if (!r) return
    this.stop()
    this.phase = "show"
    if (r.ok) return this.right(m)
    if (r.ok === null) {
      this.tell("", "这一手程序算不清楚，这次不算。")
      return this.act([["换一手", () => this.retry()], ["看参考下法", () => this.show(), "plain"]])
    }
    this.settle(false)
    this.run(r.reply, 120, () => {
      this.tell("slip", this.tale.came(r.reply, this.board.line[1]))
      this.act([["再试一次", () => this.retry()], ["看参考下法", () => this.reveal(), "plain"]])
      this.links()
    })
  }
  retry() { this.ready(); this.board.focus() }
  right(m) {
    const { good, better, kind } = this.spot, own = m === better ? good : m < 0 || kind === "chase" ? [] : [m]
    this.settle(true)
    this.tag(m < 0 ? [] : [{ at: m, kind: "ring" }])
    // 和参考下法是同一手，就接着往下演示
    this.run(own.slice(1), 640, () => { this.tell("good", this.tale.better(own)); this.act([this.onward()]) })
  }
  // 第一次有了对错，才记下来
  settle(right) {
    if (this.results[this.at]) return
    const r = (this.results[this.at] = { right, hinted: this.helped })
    keep((s) => mark(s, this.list[this.at], r, today()))
    this.bead()
  }
  onward() { return [this.at < this.list.length - 1 ? "下一处" : "看结果", () => this.next()] }
  next() {
    if (this.at < this.list.length - 1) return this.turnTo(this.at + 1)
    this.leave()
    this.phase = "end"
    this.at = -1
    this.bead()
    this.tools(false)
    this.board.locked = true
    this.more.innerHTML = ""
    this.tell("", "")
    this.app.querySelector(".where").textContent = ""
    const done = this.results.filter(Boolean), good = done.filter((r) => r.right).length
    this.question(`${done.length} 处里，这次下对了 ${good} 处。${good < done.length ? "没下对的明天再来。" : ""}`)
    const left = dueSpots(progress().games, today()).length
    this.act([...(left ? [[`再来 ${left} 处`, () => this.go("#/play/again")]] : []), ["回到下棋", () => this.go("#/play"), left ? "plain" : ""]])
  }
}

export async function againPage(app, go) {
  const list = dueSpots(progress().games, today())
  if (!list.length) return null
  const [words, problems] = await Promise.all([load("play.json"), allProblems()])
  app.innerHTML = `
    <article class="lesson drill retry">
      <header><p class="where"></p><h1 tabindex="-1">自己下错的地方</h1><ol class="beads" aria-label="重考进度">${list.map(() => "<li></li>").join("")}</ol></header>
      <div class="board"></div>${TALK}
    </article>`
  app.querySelector(".acts").insertAdjacentHTML("afterend", `<div class="more"></div><div class="aids"></div>`)
  const page = new Again(app, list, { words, problems, go })
  return { title: "自己下错的地方｜从零学围棋", destroy: () => page.destroy(), page }
}
