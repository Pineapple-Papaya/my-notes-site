// 替对手想一想的四种题：候选点、猜意图、想三手、心里下棋。棋盘、文字和演示都借用棋桌（desk.js），分数在 guess-score.js 里算。
import { stoneIcon } from "./board.js"
import { BLINDS, MEANINGS, apart, bestTriple, scoreBlind, scoreMeaning, scorePicks, scoreTriple } from "./guess-score.js"
import { breathsOf, targets } from "./judge.js"
import { SIDE, groupAt, toIndex, toName } from "./rules.js"
import { rich } from "./terms.js"

const LETTER = "ABCDE"
const NONE = { got: 0 } // 没猜，直接看了答案：不得分，也不算哪种盲点

export class Think {
  constructor(desk, q) { Object.assign(this, { desk, q }) }
  reset() { this.picks = []; this.seq = [] }
  get aim() { return this.q.kind === "cands" }
  get size() { return this.q.size ?? 9 }

  buttons() {
    const { desk, q, picks } = this
    desk.board.locked = q.kind === "meaning" || q.kind === "blind"
    if (q.kind === "cands") desk.act(picks.length ? [["就这几个", () => this.#cands()]] : [], { focus: false })
    if (q.kind === "meaning") {
      desk.act([...MEANINGS.map((m) => [m, () => this.#toggle(m), "option"]), ["选好了", () => this.#meaning()]], { focus: false })
      desk.acts.classList.add("many")
      desk.acts.querySelectorAll(".option").forEach((b) => b.setAttribute("aria-pressed", "false"))
    }
    if (q.kind === "triple") desk.act([], { focus: false })
    if (q.kind === "blind") this.#listen()
  }
  input(i) {
    const { desk, q, picks } = this, { board } = desk
    if (q.kind === "cands") {
      if (board.game.grid[i]) return
      desk.touch()
      const at = picks.indexOf(i)
      if (at >= 0) picks.splice(at, 1)
      else if (picks.length < 3) picks.push(i)
      else return desk.tell("", desk.text("full"))
      desk.tell("", "")
      desk.paint(picks.map((p, n) => ({ at: p, kind: "label", text: String(n + 1), pen: "ochre", settled: true })))
      return this.buttons()
    }
    if (q.kind !== "triple" || !board.play(i).ok) return
    desk.touch()
    this.seq.push(i)
    if (this.seq.length === 3) return this.#triple()
    this.#turn()
  }
  // 棋盘自己已经前进、后退过了，这里跟上
  step() {
    const { desk, q } = this, { board, start } = desk
    if (q.kind !== "triple") return desk.ready()
    if (board.at < start.at) board.rewind(start.at)
    this.seq = board.line.slice(start.at + 1, board.at + 1).map((g) => g.last)
    this.#turn()
  }
  #turn() {
    const { desk, seq } = this
    desk.ask.innerHTML = `<p class="turn">${stoneIcon(desk.board.game.turn)}${SIDE[desk.board.game.turn]}棋下</p><p class="question">${rich(desk.text(["ask", "second", "third"][seq.length]))}</p>`
    desk.paint()
  }

  // 收尾：记分，记盲点，不对就算错一次
  #close({ got, step, miss }, text, extra = "") {
    const { desk, q } = this
    desk.phase = "done"
    desk.board.locked = true
    desk.board.aim = false
    desk.got = got
    desk.miss = got === 3 ? undefined : miss
    if (got < 2) desk.slip()
    desk.wrongAt = got === 3 ? 0 : (step ?? 0)
    desk.tell(got >= 2 ? "good" : "slip", desk.fill(text))
    if (q.scored) desk.say.insertAdjacentHTML("afterbegin", verdict(got, desk.miss, desk.wrongAt))
    if (extra) desk.say.insertAdjacentHTML("beforeend", extra)
    desk.finish()
  }
  #refs(rows) { return `<p class="refs-title">参考下法</p><ul class="refs">${rows.map(([mark, why]) => `<li>${mark}<span>${rich(this.desk.fill(why))}</span></li>`).join("")}</ul>` }

  #cands(seen = false) {
    const { desk, q, picks, size } = this, points = q.points.map((p) => ({ ...p, at: toIndex(p.at, size) })), { each, got } = scorePicks(picks, points, size)
    const n = each.indexOf(3), own = (q.own ?? []).map((m) => toIndex(m, size))
    const lost = q.must && got < 3 && !seen, self = !got && picks.some((p) => own.includes(p))
    const text = seen ? desk.text("seen") : lost ? q.must : got === 3 ? desk.text(n ? "later" : "best", { n: n + 1 }) : desk.text(got === 2 ? "other" : got === 1 ? "near" : self ? "self" : "none")
    desk.board.mark([
      ...picks.filter((p) => !points.some((x) => x.at === p)).map((at) => ({ at, kind: "label", text: String(picks.indexOf(at) + 1), pen: "ochre", settled: true })),
      ...points.flatMap(({ at }, k) => [{ at, kind: "label", text: LETTER[k], settled: true }, ...(picks.includes(at) ? [{ at }] : [])]),
    ])
    this.#close(seen ? NONE : { got, step: 1, miss: lost ? "threat" : self ? "self" : "weak" }, text, this.#refs(points.map((p, k) => [`<b>${LETTER[k]}</b>`, p.why])))
  }

  #toggle(m) {
    const { desk, picks } = this, at = picks.indexOf(m)
    if (desk.phase !== "ask") return
    desk.touch()
    if (at >= 0) picks.splice(at, 1); else picks.push(m)
    desk.acts.querySelectorAll(".btn")[MEANINGS.indexOf(m)].setAttribute("aria-pressed", String(at < 0))
  }
  #meaning(seen = false) {
    const { desk, q, picks } = this
    if (!picks.length && !seen) return desk.tell("", desk.text("one"))
    const got = scoreMeaning(picks, q.answers), hot = q.answers.some((a) => ["吃子", "切断"].includes(a) && !picks.includes(a)), wrong = picks.filter((m) => !q.answers.includes(m))
    this.#close(seen ? NONE : { got, step: 1, miss: hot ? "threat" : "weak" }, `${q.answers.map((a) => q.why[a]).join("")}${wrong.length ? `没有${wrong.join("、")}的意思。` : ""}`)
    if (q.follow) desk.show(desk.moves(q.follow), 900)
  }

  #triple() {
    const { desk, q, seq } = this
    if (q.lines) return this.#lines()
    const r = scoreTriple(q, seq)
    this.#close(r, desk.text(r.got === 3 ? "right" : `bad-${r.why}`))
    if (!r.line.length) return desk.board.mark([{ at: seq[2], pen: "green" }])
    this.#replay(r.line, 1300)
  }
  // 从头把一条手顺演示一遍
  #replay(line, wait = 0) {
    const { desk } = this
    desk.stop()
    desk.later(wait, () => { desk.board.rewind(desk.start.at); desk.show(desk.moves(line), 300) })
  }
  // 实战局面：没有唯一答案，和参考下法放在一起比
  #lines(seen = false) {
    const { desk, q, seq, size } = this, names = seq.map((i) => toName(i, size)), first = q.lines.map((l) => l.moves.split(" ")), k = first.findIndex((l) => l[0] === names[0])
    const got = seen ? 0 : k >= 0 ? (first[k][1] === names[1] ? 3 : 2) : first.some((l) => apart(toIndex(l[0], size), seq[0], size) === 1) ? 1 : 0
    this.#close(seen ? NONE : { got, step: k >= 0 ? 2 : 1, miss: k >= 0 ? "weak" : "self" }, desk.text(seen ? "seen" : ["far", "close", "first", "both"][got]), this.#refs(q.lines.map((l, n) => [`<button type="button" class="aid" data-line="${n}">看 ${LETTER[n]}</button>`, l.why])))
    desk.say.querySelector(".refs").addEventListener("click", (e) => { const n = e.target.closest("[data-line]")?.dataset.line; if (n !== undefined) this.#replay(q.lines[n].moves) })
  }

  // 只报坐标，不摆棋子
  #listen() {
    const { desk, q } = this, first = desk.board.game.turn
    if (!desk.ask.querySelector(".calls")) desk.ask.insertAdjacentHTML("beforeend", `<ol class="calls">${q.moves.map((m, k) => `<li>${stoneIcon(k % 2 ? 3 - first : first)}${m}</li>`).join("")}</ol>`)
    const labels = q.test === "take" ? ["吃得掉", "吃不掉"] : Array.from({ length: (q.most ?? 6) + 1 }, (_, i) => String(i))
    desk.act(labels.map((t, n) => [t, () => this.#blind(n), "option"]), { focus: false })
    desk.acts.classList.add(q.test === "take" ? "options" : "numbers")
  }
  #blind(n, seen = false) {
    const { desk, q, size } = this
    if (desk.phase !== "ask" && !seen) return
    desk.touch()
    const line = desk.moves(q.moves), [t] = targets(q), last = q.air.at(-1), take = q.test === "take"
    const r = seen ? NONE : take ? { got: n === q.answer ? 3 : 0, step: q.moves.length, miss: "deep" } : scoreBlind(n, q.air)
    desk.acts.querySelectorAll(".btn")[n]?.classList.add(r.got === 3 ? "yes" : "no")
    const truth = last ? `还剩 ${last} 口气。` : "已经被提掉了。", where = r.at > 0 ? `你算到的是第 ${r.at} 手之后的样子。` : r.at === 0 ? "你数的是现在的气，后面几手还没算进去。" : ""
    this.#close(r, take ? q.why : r.got === 3 ? `对，${truth}` : `${truth}${where}`)
    desk.show(line, 700, () => {
      const g = desk.board.game
      if (g.grid[t] && groupAt(g.grid, size, t)) desk.board.mark([{ at: t, kind: "tri", settled: true }, ...breathsOf(g, t).map((at) => ({ at, kind: "breath" }))])
      if (take && q.end) desk.show(desk.moves(q.end), 900)
    })
  }

  // 不猜了，直接看讲解
  solve() {
    const { desk, q } = this
    if (desk.phase === "done") return
    desk.stop()
    if (q.kind === "cands") { this.picks = []; return this.#cands(true) }
    if (q.kind === "meaning") { this.picks = []; return this.#meaning(true) }
    if (q.kind === "blind") return this.#blind(-1, true)
    if (q.lines) { desk.board.rewind(desk.start.at); this.seq = []; return this.#lines(true) }
    this.#close(NONE, desk.text("seen"))
    this.#replay(bestTriple(q))
  }
}
// 得分和错在哪里：三个小圈，得几分就涂几个
export const verdict = (got, miss, step) => `<div class="verdict"><span class="marks" role="img" aria-label="得 ${got} 分">${[1, 2, 3].map((n) => `<i class="${n <= got ? "on" : ""}"></i>`).join("")}</span><span>${got} 分</span>${miss ? `<strong class="${miss === "threat" ? "loud" : ""}">${BLINDS[miss]}${step ? `，从第 ${step} 步开始` : ""}</strong>` : ""}</div>`
