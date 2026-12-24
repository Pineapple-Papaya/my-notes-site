// 棋桌：左边一盘棋，右边一段话。出题、判断、演示对方的应法、给提示，课程、练习和测验都用它。
import { Board, stoneIcon } from "./board.js"
import { apart } from "./guess-score.js"
import { away, breathsOf, follow, inputOf, isRight, missReason, opening, replyTo, rightChoice, signs, solutions, speak, targets, wanted } from "./judge.js"
import { Panel, TALK } from "./panel.js"
import { SIDE, groupAt, score, toIndex } from "./rules.js"
import { eyesOf } from "./solve.js"
import { rich } from "./terms.js"
import { Think, verdict } from "./think.js"

export { TALK }
const RACE = ["catch", "escape", "ladder", "net", "snapback", "hold"] // 比气的题，对方应完以后把气圈出来
const IDLE = 20000, STAY = 4600, BEAT = 620 // 想太久才提示；对方应完以后停多久；一手接一手的间隔
export class Desk extends Panel {
  // exam：只答一次，不给提示。onBegin 对方开场那手落下来了；onTry 第一次动手；onSlip 下错一次；onDone 这题有了结果
  constructor(root, words, { exam = false, onBegin, onTry, onSlip, onDone } = {}) {
    super(root)
    Object.assign(this, { words, exam, onBegin, onTry, onSlip, onDone })
    this.board = new Board(root.querySelector(".board"), { numbers: true, tools: true, onPlay: (i) => this.#input(i), onStep: (n) => this.#step(n) })
  }

  // ---------- 时间和文字 ----------
  stop() { super.stop(); clearTimeout(this.idle) }
  text(key, more = {}) {
    const { q, words } = this, t = q[key] ?? words.types[q.type]?.[key] ?? words[q.kind]?.[key] ?? ""
    return typeof t === "string" ? this.fill(t, more) : t
  }
  fill(t, more) { return speak(t, this.me, more) }
  prompt(text) {
    this.ask.innerHTML = `<p class="turn">${stoneIcon(this.me)}${SIDE[this.me]}棋下</p><p class="question">${rich(text)}</p>`
    if (this.input !== "move") this.ask.querySelector(".turn").remove()
  }
  rest() {
    clearTimeout(this.idle)
    this.hint.classList.remove("on")
    this.hint.textContent = ""
    const text = [this.text("hint")].flat()[0]
    if (this.phase !== "ask" || this.exam || !text) return
    this.idle = setTimeout(() => { this.hint.innerHTML = rich(this.fill(text)); this.hint.classList.add("on") }, IDLE)
  }

  // ---------- 一道题 ----------
  open(q, { intro = true } = {}) {
    this.stop()
    const lead = q.lead ?? []
    Object.assign(this, { q, input: inputOf(q.kind), me: opening(q).turn, slips: 0, helps: 0, wrongAt: 0, tried: false, settled: false, began: performance.now(), got: undefined, miss: undefined, seen: false, think: inputOf(q.kind) === "think" ? new Think(this, q) : null })
    this.start = { node: q.tree, at: lead.length }
    this.board.aim = false
    this.board.loose = !!q.fences
    this.board.set(q, { intro })
    this.prompt(this.text("ask"))
    this.tell("", "")
    this.act([], { focus: false })
    if (!lead.length) return this.again()
    // 对方刚下的那手，等棋子摆好再落下来
    this.phase = "wait"
    this.board.locked = true
    this.later(intro ? 1100 : 350, () => {
      for (const n of lead) this.board.play(this.board.index(n))
      this.again()
      this.onBegin?.()
    })
  }
  // 回到这题的起点
  again() {
    this.path = [this.start]
    this.found = []
    this.kos = 0
    this.think?.reset()
    this.ready()
  }
  // 轮到用户
  ready() {
    this.stop()
    this.phase = "ask"
    const { board, input } = this, { at } = this.path.at(-1)
    board.locked = input === "choose"
    board.quiet = false
    board.aim = input === "mark" || (input === "think" && this.think.aim)
    if (board.at !== at || board.line.length !== at + 1) board.rewind(at)
    this.paint()
    this.#buttons()
    this.rest()
  }
  paint(more = []) {
    const { q, found, board } = this, list = signs(q)
    if (q.land) list.push(...this.land())
    for (const g of found ?? []) for (const at of g) list.push({ at, kind: board.game.grid[at] ? "ring" : "breath", settled: g !== found.at(-1) })
    board.mark([...list, ...more])
  }
  // 数子的样子：每个空点归谁，死子打叉
  land() {
    const { game } = this.board, dead = (this.q.dead ?? []).map((n) => toIndex(n, game.size)), s = score(game, dead)
    const side = (list, color) => list.filter((i) => !game.grid[i]).map((at) => ({ at, kind: "land", color, settled: true }))
    return [...side(s.blackArea, "black"), ...side(s.whiteArea, "white"), ...dead.map((at) => ({ at, kind: "cross", pen: "ochre" }))]
  }
  #buttons() {
    const { q, input } = this
    if (input === "think") return this.think.buttons()
    if (input === "choose") {
      const list = q.kind === "count" ? Array.from({ length: q.most ?? 8 }, (_, i) => String(i + 1)) : (q.options ?? this.text("options"))
      this.act(list.map((t, n) => [t, () => this.#choose(n), "option"]), { focus: false })
      this.acts.classList.add(q.kind === "count" ? "numbers" : "options")
    } else if (input === "mark" && (q.kind === "ataris" || q.all)) this.act([["找完了", () => this.#submit()]], { focus: false })
    else this.act([], { focus: false })
  }

  touch() {
    if (!this.tried) this.onTry?.()
    this.tried = true
    this.rest()
  }
  #input(i) {
    if (this.phase === "free") return this.board.play(i)
    if (this.phase === "show") this.ready() // 演示还没放完就下了新的一手，直接接上
    if (this.phase !== "ask") return
    if (this.input === "think") return this.think.input(i)
    if (this.input === "mark") return this.#markAt(i)
    const { q, board } = this, { kind } = q
    if (kind === "retake") return this.#retake(i)
    if (q.labels && kind === "free") {
      const near = Object.keys(q.labels).map((n) => board.index(n)).find((n) => apart(n, i, board.game.size) <= 1)
      if (near === undefined) return this.tell("", "从标了字母的点里挑一个。")
      i = near
    }
    const r = board.play(i, { hush: kind === "barred" })
    if (kind === "barred") {
      this.touch()
      if (r.ok) return this.#wrong(i, [])
      return r.reason === "occupied" ? undefined : this.#right(i, [{ at: i, kind: "cross", pen: "ochre", settled: true }])
    }
    if (!r.ok) return this.rest()
    this.touch()
    if (kind === "tree") {
      const name = board.name(i), node = this.path.at(-1).node, next = node.ok[name]
      if (node.also?.includes(name)) return this.#right(i, undefined, this.words.tree.also) // 不是主线，但一样做得成
      if (!next) return this.#wrong(i, this.moves(node.no?.[name] ?? node.else))
      return next.length && !q.first ? this.#onward(i, next) : this.#right(i)
    }
    if (isRight(q, r.game, i)) return this.#right(i)
    const back = kind === "free" ? undefined : replyTo(q, r.game)
    this.#wrong(i, back === undefined ? [] : [back])
  }
  // 下对了，但还没完：对方应一手，接着下
  #onward(i, next) {
    const { board } = this
    this.phase = "wait"
    board.quiet = true
    board.mark([{ at: i, pen: "green" }])
    const [m, node] = next[this.path.length > 1 || !this.slips ? 0 : this.slips % next.length], at = board.index(m)
    this.later(BEAT + 240, () => {
      board.play(at)
      this.path.push({ node, at: board.at })
      this.ready()
      this.paint([{ at, pen: "ochre" }])
      const t = this.text("next")
      if (t) this.prompt(t)
    })
  }
  // 打劫：不能马上提回来，要先在别处下一手
  #retake(i) {
    const { q, board } = this, ko = board.index(q.target), r = board.play(i, { hush: i === ko })
    if (i === ko && !r.ok) {
      this.touch()
      this.tell("slip", this.text("wait"))
      return this.prompt(this.text("elsewhere"))
    }
    if (!r.ok) return
    this.touch()
    if (i === ko) return this.#right(i)
    if (this.kos++) return this.#wrong(i, [board.index(q.fill)])
    this.phase = "wait"
    board.quiet = true
    this.later(BEAT + 200, () => {
      board.play(away(board.game, q.reply))
      this.path.push({ at: board.at })
      this.ready()
      this.tell("", "")
      this.prompt(this.text("now"))
    })
  }
  #right(i, marks = [{ at: i, pen: "green" }], lead = "") {
    const { q, board } = this
    this.phase = "done"
    board.locked = true
    board.mark(marks)
    const name = i === undefined ? "" : board.name(i), t = targets(q)[0]
    this.tell("good", lead + this.fill(q.say?.[name] ?? (this.text("right") || this.text("sum")), { 提: board.game.taken.length, 气: t !== undefined && board.game.grid[t] ? breathsOf(board.game, t).length : 0 }))
    const line = i === undefined ? this.moves(q.follow) : q.kind === "barred" ? [] : q.kind === "tree" && !q.first ? this.moves(this.path.at(-1).node.end?.[name]) : follow(q, board.game)
    if (line.length) this.show(line, 900, () => this.eyes())
    else this.eyes()
    this.finish()
  }
  // 演示完以后补画的标记：题目里写好的 after，或者把活棋的两只眼圈出来
  eyes() {
    const { q, board } = this, [t] = targets(q)
    if (q.after) return board.mark([...(board.marked?.at === board.at ? board.marked.list.map((m) => ({ ...m, settled: true })) : []), ...(q.after === "land" ? this.land() : q.after)])
    if (!["live", "alive"].includes(q.type) || t === undefined || !board.game.grid[t]) return
    const eyes = eyesOf(board.game.grid, board.game.size, t).flat()
    if (eyes.length) board.mark([...(board.marked?.at === board.at ? board.marked.list.map((m) => ({ ...m, settled: true })) : []), ...eyes.map((at) => ({ at, kind: "breath" }))])
  }
  // 数据里写的手顺，变成棋盘上的点。「停」是停一手
  moves(line) { return (typeof line === "string" ? line.split(" ").filter(Boolean) : line ?? []).map((n) => (n === "停" ? null : this.board.index(n))) }
  // 按顺序演示几手
  show(line, first = BEAT, then) {
    const { board } = this, [m, ...left] = line
    if (m === undefined) return then?.()
    this.later(first, () => {
      if (m === null) { board.pass(); return this.show(left, BEAT, then) }
      if (!board.play(m).ok) return then?.()
      board.mark([{ at: m, pen: board.game.turn === this.me ? "ochre" : "green" }])
      this.show(left, BEAT + 180, then)
    })
  }
  // 下错了：让对方应给用户看，把相关的气圈出来，再退回原来的局面
  #wrong(i, line) {
    const { q, board } = this, name = board.name(i), held = board.game.captured[3 - this.me]
    this.phase = "show"
    board.quiet = true
    this.slip()
    const words = () => {
      const t = targets(q)[0], there = t !== undefined && board.game.grid[t], on = there ? breathsOf(board.game, t) : [], gone = t !== undefined && !there && this.text("gone")
      if ((["capture", "atari", "escape"].includes(q.kind) || RACE.includes(q.type)) && line.length)
        board.mark([{ at: line.at(-1), pen: "ochre", settled: true }, ...on.map((at) => ({ at, kind: "breath", pen: "ochre" }))])
      const { cost } = this.path.at(-1).node ?? {} // 官子：少几子。表里没有的点是已经定了的地方，等于停一手
      this.tell("slip", this.fill(q.say?.[name] ?? (gone || this.text(cost && !(name in cost) ? "idle" : "wrong")), { 气: on.length, 提: board.game.captured[3 - this.me] - held, 差: cost?.[name] ?? cost?.else }))
      if (this.exam) return this.finish()
      this.timers.push(setTimeout(() => this.ready(), STAY)) // 留够时间看清楚，不随动画开关变短
    }
    if (!line.length) return words()
    this.show(line, BEAT, () => this.later(BEAT - 60, words))
  }
  slip() {
    this.slips++
    this.wrongAt ||= this.path.length * 2 - 1
    this.onSlip?.()
  }

  // ---------- 在棋盘上点出来 ----------
  #markAt(i) {
    const { q, board, found } = this, groups = wanted(q, board.game), hit = groups.find((g) => g.includes(i))
    this.touch()
    if (hit) {
      if (found.some((g) => g.includes(i))) return
      found.push(hit)
      this.tell("", "")
      this.paint()
      if (found.length === groups.length && !(q.kind === "ataris" || q.all)) this.#right(undefined, this.board.marked.list)
      return
    }
    this.slip()
    if (q.scored) { this.got ??= groups.flat().some((n) => apart(n, i, board.game.size) === 1) ? 1 : 0; this.miss = "threat" }
    const why = missReason(q, board.game, i), { words } = this, miss = { ...words[q.kind]?.miss, ...words.types[q.type]?.miss, ...q.miss }
    this.paint([{ at: i, kind: "cross", pen: "ochre" }])
    this.tell("slip", this.fill(q.say?.[board.name(i)] ?? miss[why] ?? ""))
    if (this.exam) this.#reveal(groups)
  }
  #submit() {
    const { q, board, found } = this, groups = wanted(q, board.game), left = groups.filter((g) => !found.some((f) => f[0] === g[0]))
    this.touch()
    if (!left.length) return this.#right(undefined, board.marked.list)
    this.slip()
    this.tell("slip", this.fill(this.text("missed"), { 剩: left.length }))
    if (this.exam) this.#reveal(groups)
  }
  #reveal(groups) {
    const have = new Set(this.found.flat())
    this.board.mark(groups.flat().map((at) => ({ at, kind: this.board.game.grid[at] ? "ring" : "breath", pen: have.has(at) ? "green" : "ochre", settled: have.has(at) })))
    this.phase = "done"
    this.board.locked = true
    this.finish()
  }

  // ---------- 从几个答案里选 ----------
  #choose(n) {
    const { q, board } = this
    if (this.phase === "show") this.ready()
    if (this.phase !== "ask") return
    this.touch()
    const right = rightChoice(q, board.game), pick = q.kind === "count" ? n + 1 : n, ok = pick === right
    const button = this.acts.querySelectorAll(".btn")[n]
    button.classList.add(ok ? "yes" : "no")
    if (!ok) this.slip()
    // 演示：数气就把气圈出来，能不能下就真的下一手，别的按题目里写的走
    if (q.kind === "count" && (ok || this.exam || this.slips > 1)) this.paint(breathsOf(board.game, targets(q)[0]).map((at) => ({ at, kind: "breath" })))
    const show = (then) => {
      if (q.kind === "legal") board.play(targets(q)[0], { hush: ok || this.exam })
      const line = q.show?.[pick] ?? (ok || this.exam ? q.follow : undefined) ?? []
      this.show(this.moves(line), 500, () => { this.eyes(); then?.() })
    }
    // 看出「谁先下谁说了算」，还要下得出第一手
    if (ok && q.then) {
      Object.assign(this, { q: q.then, input: inputOf(q.then.kind) })
      this.start = { node: q.then.tree, at: this.start.at }
      this.prompt(this.text("ask"))
      return this.again()
    }
    if (ok || this.exam) {
      this.phase = "done"
      board.locked = true
      const because = q.why?.[ok ? pick : right] ?? (q.kind === "legal" ? this.words.legal.why[right] : this.text(ok && !q.then ? "right" : "truth", { 气: right }))
      this.tell(ok ? "good" : "slip", this.fill(typeof because === "string" ? because : because[right], { 气: right }))
      show()
      return this.finish()
    }
    this.phase = "show"
    this.tell("slip", this.fill(q.why?.[pick] ?? (q.kind === "legal" ? this.words.legal.wrong[pick] : this.text("wrong"))))
    show(() => this.timers.push(setTimeout(() => this.ready(), STAY)))
  }

  finish() {
    if (this.q.scored && this.input === "mark") { this.got ??= this.slips ? 0 : 3; if (this.got < 3 && !this.seen) this.miss ??= "threat"; this.say.insertAdjacentHTML("afterbegin", verdict(this.got, this.miss, this.miss ? 1 : 0)) }
    clearTimeout(this.idle)
    this.hint.classList.remove("on")
    const once = this.settled
    this.settled = true
    const right = !this.slips
    this.onDone?.({ q: this.q, right, slips: this.slips, helps: this.helps, step: this.wrongAt, secs: Math.round((performance.now() - this.began) / 1000), got: this.got, miss: this.miss, again: once })
  }

  // 后退、前进、重来
  #step(name) {
    const { phase, path } = this
    if (phase === "free") return
    if (this.think && phase === "ask") return this.think.step(name)
    if (phase === "done") { if (name === "restart" && !this.exam) this.again(); else this.stop(); return }
    if (phase === "show" || phase === "wait") return this.ready()
    if (path.length > 1 && name !== "forward") {
      if (name === "restart") path.length = 1
      else path.pop()
      if (this.q.kind === "retake") this.kos = 0
      this.prompt(this.text(path.length > 1 ? "next" : "ask") || this.text("ask"))
    }
    this.ready()
  }

  // ---------- 提示和讲解（练习页用） ----------
  answer() { // 正解的第一手
    const { q, board } = this
    if (q.kind === "tree") return board.index(Object.keys(this.path.at(-1).node.ok)[0])
    if (q.kind === "retake") return board.index(q.target)
    return board.index((q.answers ?? solutions(q))[0])
  }
  help() {
    if (this.phase === "show") this.ready()
    if (this.phase !== "ask") return this.helps
    this.helps = Math.min(3, this.helps + 1)
    clearTimeout(this.idle)
    const { board, helps } = this, at = this.input === "move" ? this.answer() : undefined
    const level = [this.text("hint")].flat()
    if (this.input !== "move") this.hint.innerHTML = rich(this.fill(level[Math.min(helps, level.length) - 1] ?? ""))
    else if (helps === 1) {
      // 先圈出大概的区域：圆心故意偏一点，不直接指着答案
      const { size } = board.game, x = at % size, y = Math.floor(at / size), nudge = (v, k) => Math.max(1, Math.min(size - 2, v + ((at * k) % 3) - 1))
      this.paint([{ at: nudge(y, 5) * size + nudge(x, 7), kind: "zone", r: 1.75, pen: "ochre" }])
      this.hint.innerHTML = rich(this.fill(this.words.help.area))
    } else if (helps === 2) this.hint.innerHTML = rich(this.fill(level.at(-1)))
    else {
      this.paint([{ at, pen: "ochre" }])
      this.hint.innerHTML = rich(this.fill(this.words.help.first))
    }
    this.hint.classList.add("on")
    return helps
  }
  // 正解从头到尾的手顺
  #line() {
    const { q, board } = this, line = []
    if (q.kind === "tree") for (let node = q.tree; node;) {
      const [m, next] = Object.entries(node.ok)[0]
      line.push(board.index(m))
      if (!next.length) break
      line.push(board.index(next[0][0]))
      node = next[0][1]
    }
    else if (this.input === "move" && q.kind !== "barred") line.push(this.answer())
    return q.kind === "tree" && q.follow ? [...line, ...this.moves(q.follow)] : line
  }
  #answers() { return wanted(this.q, this.board.game).flat().map((at) => ({ at, kind: this.board.game.grid[at] ? "ring" : "breath" })) }
  // 把正解从头走一遍
  solve() {
    this.seen = true
    if (this.think) { this.helps = 3; return this.think.solve() }
    this.stop()
    this.helps = 3
    this.path = [this.start]
    const { q, board } = this
    board.rewind(this.start.at)
    this.phase = "done"
    board.locked = true
    if (this.input === "mark") board.mark(this.#answers())
    this.tell("good", this.text("sum") || this.text("right", { 提: groupAt(board.game.grid, board.game.size, targets(q)[0] ?? 0).stones.length }))
    this.show(this.#line(), 500)
    if (!this.settled) this.slips ||= 1
    this.finish()
  }
  // 直接摆出做完以后的样子，不演示
  reveal(q) {
    this.open({ ...q, lead: undefined }, { intro: false })
    this.stop()
    this.paint = () => {}
    for (const n of q.lead ?? []) this.board.play(this.board.index(n))
    if (this.input === "mark") this.board.mark(this.#answers())
    else for (const i of this.#line()) { this.board.play(i); this.board.mark([{ at: i, pen: "green", settled: true }]) }
    delete this.paint
  }
  // 做完以后随便摆
  play() {
    this.stop()
    this.phase = "free"
    this.board.locked = this.board.quiet = this.board.aim = false
    this.board.mark([])
    this.tell("", this.words.help.free)
  }
  destroy() { this.stop() }
}
