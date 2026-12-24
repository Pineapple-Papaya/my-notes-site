// 自己下过的棋里，说一处问题要用到的：摆出当时的局面、画三角、一手一手演示、连到课和题。
// 复盘页和「自己下错的地方」都用它。
import { ask, hush } from "./brain.js"
import { findLesson } from "./lesson.js"
import { drillOf, saying } from "./look-words.js"
import { suggest } from "./outside-plan.js"
import { Panel } from "./panel.js"
import { progress } from "./progress.js"
import { replay } from "./record.js"
import { rich } from "./terms.js"

const BEAT = 640 // 演示时一手接一手的间隔

// 一种毛病去哪里练：对应的课、3 道站内题、站外的题型
export async function drills(to, problems) {
  const { entry } = await findLesson(to.lesson), three = suggest(problems, progress(), { types: to.types }, 3)
  return `<p class="again">这一类可以再练：</p><ul class="links"><li><a href="#/lesson/${entry.id}">${entry.id}　${entry.title}</a></li>
    <li><a href="#/practice/set/${three.map((p) => p.id).join("+")}">${three.length} 道站内题</a></li><li><a href="#/outside">站外练习：${to.outside}</a></li></ul>`
}

export class Spot extends Panel {
  constructor(app, { words, problems, go }) {
    super(app)
    Object.assign(this, { app, words, problems, go, more: app.querySelector(".more"), aids: app.querySelector(".aids") })
  }
  // 换一盘棋；换这盘棋里的一处
  open(rec) { Object.assign(this, { rec, line: replay(rec), size: rec.size ?? 9 }) }
  aim(b) { Object.assign(this, { spot: b, tale: saying(this.words, this.rec, this.line, b) }) }
  // 请后台线程算一件事。算完时已经换了一处，或者离开了，就当没问过
  async think(kind, job) {
    const turn = (this.turn = {}), { look, ...rec } = this.rec, r = await ask(kind, { ...job, rec: { ...rec, ...job.rec } })
    return this.turn === turn ? r : undefined
  }
  leave() { this.stop(); this.turn = null; hush() }
  question(text, over = "") { this.ask.innerHTML = `${over ? `<p class="turn">${over}</p>` : ""}<p class="question">${rich(text)}</p>` }
  put(m) { return m < 0 ? this.board.pass() : this.board.play(m) }
  // 回到当时的局面
  back(view) { this.board.set(this.line[this.spot.k], { intro: false, region: view }) }
  // 说的那块棋，还在棋盘上的都画三角
  tag(more = []) {
    const { grid } = this.board.game, b = this.spot, was = this.line[b.k].grid
    this.board.mark([...(b.kind === "cut" ? [] : b.stones.filter((i) => grid[i] && grid[i] === (was[i] || this.rec.me)).map((at) => ({ at, kind: "tri" }))), ...more])
  }
  // 一手接一手放完：自己的圈墨绿，对方的圈赭橙。手数多的放快一些
  run(list, first, then, beat = Math.max(240, Math.min(BEAT, 5600 / list.length))) {
    if (!list.length) return then()
    const [m, ...left] = list
    this.later(first, () => {
      this.put(m)
      this.tag(m < 0 ? [] : [{ at: m, kind: "ring", pen: this.board.game.turn === this.rec.me ? "ochre" : "green" }])
      this.run(left, beat, then, beat)
    })
  }
  // 更好的下法，从当时的局面走一遍
  better(view, then) {
    this.stop()
    this.act([], { focus: false })
    this.tell("", "")
    this.back(view)
    this.tag()
    this.run(this.spot.good, 420, () => { this.tell("good", this.tale.better()); then() }, BEAT)
  }
  async links() {
    const { spot, words } = this, html = await drills(drillOf(words.kinds, spot), this.problems)
    if (this.spot === spot && this.phase === "show") this.more.innerHTML = html
  }
  destroy() { this.leave() }
}
