// 下一盘棋：轮流落子、陪练猜应手、确认死子、把数子的过程画出来。电脑在后台线程里想。
import { Board, calm, stoneIcon } from "./board.js"
import { ask, hush } from "./brain.js"
import { Panel, TALK } from "./panel.js"
import { seal } from "./practice.js"
import { keep, progress, saveTest } from "./progress.js"
import { HALF, guessText, replay, tallyUp, versus, won } from "./record.js"
import { date } from "./review.js"
import { BLACK, SIDE, WHITE, groupAt } from "./rules.js"
import { rich } from "./terms.js"

const pause = (ms) => new Promise((r) => setTimeout(r, calm() ? 0 : ms))

class Table extends Panel {
  constructor(app, rec, go) {
    super(app)
    Object.assign(this, { app, rec, go, foe: 3 - rec.me, misses: 0 })
    this.aids = app.querySelector(".aids")
    this.board = new Board(app.querySelector(".board"), { onPlay: (i) => this.input(i), label: "9 路棋盘，方向键移动，回车落子" })
    this.board.load(replay(rec))
    this.aids.onclick = (e) => this[e.target.closest("[data-do]")?.dataset.do]?.()
    this.next()
  }
  get game() { return this.board.game }
  save() { keep((s) => (s.current = this.rec)) }
  ended() { return this.game.passes > 1 }
  question(text, turn = this.game.turn) { this.ask.innerHTML = `${turn ? `<p class="turn">${stoneIcon(turn)}${SIDE[turn]}棋下</p>` : ""}<p class="question">${rich(text)}</p>` }
  remind(text = "") { this.hint.textContent = text; this.hint.classList.toggle("on", !!text) }
  // 下面一排小按钮，只放现在能用的
  tools(list) {
    const { rec } = this, ALL = { pass: "停一手", undo: "悔棋", quit: "认输", coach: rec.coach ? "陪练：开着" : "陪练：关着" }
    this.small(list.map((k) => [k, ALL[k]]))
  }
  where() {
    const { rec } = this
    this.app.querySelector(".where").textContent = `第 ${rec.moves.length + (this.ended() ? 0 : 1)} 手　你下${SIDE[rec.me]}棋　${rec.handicap ? `让 ${rec.handicap} 子，不贴子` : "黑棋贴 3.5 子"}`
  }

  // 看局面走到哪里，决定现在该谁做什么。刷新以后也从这里接上
  next() {
    this.where()
    if (this.ended()) return this.dead()
    if (this.game.turn !== this.rec.me) return this.reply()
    this.phase = "mine"
    this.board.locked = this.board.aim = false
    this.question(this.rec.moves.length ? "轮到你了。" : "你先来。")
    this.act([], { focus: false })
    const mine = this.board.line.slice(0, -1).some((g) => g.turn === this.rec.me)
    this.tools(["pass", ...(mine ? ["undo"] : []), "quit", "coach"])
  }
  input(i) {
    if (this.phase === "mine") {
      if (!this.board.play(i).ok) return
      this.tell("", ""); this.remind()
      this.rec.moves.push(i)
      return this.rec.coach ? this.guess() : this.sent()
    }
    if (this.phase === "guess") {
      if (this.game.grid[i]) return
      this.sent(i)
    }
    if (this.phase === "dead") this.mark(i)
  }
  // 陪练：自己的一手先放着，猜完对方应在哪里才算落定
  guess() {
    this.phase = "guess"
    this.board.aim = true
    this.question("他会应在哪里？", 0)
    this.act([["他会停一手", () => this.sent(-1), "option"], ["猜不出", () => this.sent(), "option"], ["换个地方下", () => { this.take(1); this.next(); this.board.focus() }, "plain"]], { focus: false })
    this.tools([])
  }
  sent(guess) {
    const { rec } = this
    if (guess !== undefined) { rec.guess ??= []; while (rec.guess.length < rec.moves.length - 1) rec.guess.push(null); rec.guess.push(guess) }
    this.board.aim = false
    this.save()
    this.next()
  }
  async reply() {
    const { rec, board } = this, n = rec.moves.length, asked = rec.guess?.length === n ? rec.guess[n - 1] : null, turn = (this.turn = {})
    this.phase = "wait"
    board.locked = true
    if (Number.isInteger(asked) && asked >= 0) board.mark([{ at: asked, kind: "label", text: "猜", pen: "ochre", settled: true }])
    this.question("他在想。")
    this.act([], { focus: false })
    this.tools(["undo", "quit"].slice(n ? 0 : 1))
    const [m] = await Promise.all([ask("move", { rec, tier: rec.bot, seed: 1 + Math.floor(Math.random() * 1e6) }), pause(520)])
    if (this.turn !== turn) return
    if (m < 0) board.pass()
    else board.play(m)
    rec.moves.push(m)
    this.save()
    const took = this.game.taken.length, seen = Number.isInteger(asked) ? this.compare(asked, m) : null
    this.tell(seen ? (seen.right ? "good" : "slip") : "", [seen?.text ?? (m < 0 ? "他停了一手。" : ""), took ? `他提掉了你 ${took} 颗。` : "", m < 0 && !this.ended() ? "你也没有要下的地方，就停一手，开始数子。" : ""].join(""))
    this.next()
    if (this.phase !== "mine" || !rec.coach) return
    // 只说有，不说在哪里
    if (await ask("thin", { rec }) && this.turn === turn) this.remind("有一块棋气很少。")
  }
  compare(asked, m) {
    const { board } = this, name = (i) => (i < 0 ? "停一手" : board.name(i))
    if (asked === m) { if (m >= 0) board.mark([{ at: m, kind: "ring" }]); return { right: true, text: m < 0 ? "猜中了，他停了一手。" : `猜中了，他就下在 ${name(m)}。` } }
    if (asked >= 0 && !this.game.grid[asked]) board.mark([{ at: asked, kind: "label", text: "猜", pen: "ochre", settled: true }])
    const near = asked >= 0 && m >= 0 && Math.max(Math.abs((asked % 9) - (m % 9)), Math.abs(Math.floor(asked / 9) - Math.floor(m / 9))) === 1
    return { text: near ? `差一路。你猜 ${name(asked)}，他下在 ${name(m)}。` : m < 0 ? `你猜 ${name(asked)}，他停了一手。` : `你猜${asked < 0 ? "他停一手" : ` ${name(asked)}`}，他下在 ${name(m)}。` }
  }

  // ---------- 下面几个小按钮 ----------
  pass() {
    this.tell("", ""); this.remind()
    this.board.pass()
    this.rec.moves.push(-1)
    this.save()
    this.next()
    this.board.focus()
  }
  // 退到自己上一次落子之前
  undo() {
    this.halt()
    let n = this.rec.moves.length
    while (n > 0 && this.board.line[--n].turn !== this.rec.me);
    this.take(this.rec.moves.length - n)
    this.tell("", ""); this.remind()
    this.save()
    this.next()
  }
  take(n) {
    const { rec } = this
    rec.moves.length -= n
    if (rec.guess) rec.guess.length = Math.min(rec.guess.length, rec.moves.length)
    this.board.rewind(rec.moves.length)
  }
  quit() {
    this.halt()
    this.phase = "quit"
    this.board.locked = true
    this.question("真的认输吗？", 0)
    this.tools([])
    this.act([["认输", () => { this.rec.resign = this.rec.me; this.over() }], ["接着下", () => this.next(), "plain"]])
  }
  coach() {
    if (this.rec.coach) delete this.rec.coach
    else this.rec.coach = true
    this.remind()
    this.save()
    this.tools([...this.aids.children].map((b) => b.dataset.do))
  }
  halt() { this.turn = null; hush() }

  // ---------- 停手以后 ----------
  async dead() {
    const { rec, board } = this, turn = (this.turn = {})
    this.phase = "wait"
    board.locked = true
    this.question("两边都停手了。", 0)
    this.act([], { focus: false })
    this.tools([])
    const list = rec.dead ?? await ask("dead", { rec })
    if (this.turn !== turn) return
    this.gone = new Set(list)
    this.phase = "dead"
    board.locked = false
    board.aim = true
    this.question(list.length ? "画叉的是活不了的棋子，对吗？" : "棋盘上的棋子都活着，对吗？", 0)
    this.tell("", "")
    this.cross()
    this.act([["对，开始数", () => this.settle()], ["再下几手", () => { delete rec.dead; this.undo() }, "plain"]], { focus: false })
  }
  cross() { this.board.mark([...this.gone].map((at) => ({ at, kind: "cross", pen: "ochre", settled: true }))) }
  mark(i) {
    const { grid, size } = this.game
    if (!grid[i]) return
    const { stones } = groupAt(grid, size, i), out = this.gone.has(i)
    stones.forEach((s) => (out ? this.gone.delete(s) : this.gone.add(s)))
    this.question(this.gone.size ? "画叉的是活不了的棋子，对吗？" : "棋盘上的棋子都活着，对吗？", 0)
    this.cross()
  }
  settle() {
    const { rec, board, game } = this
    rec.dead = [...this.gone]
    this.save()
    this.phase = "count"
    board.locked = true
    board.aim = false
    this.sum = tallyUp(game, rec.dead, rec.komi)
    // 死子先拿掉，再数
    const grid = game.grid.map((c, i) => (this.gone.has(i) ? 0 : c))
    board.set({ ...game, grid, last: null, taken: [], captured: { [BLACK]: 0, [WHITE]: 0 } }, { intro: false })
    const half = this.sum.neutral.length
    this.question(`${rec.dead.length ? "死子拿掉了。" : ""}数一数黑棋：活着的子，加上围住的空点，一共多少？${half ? `有 ${half} 个空点两边都挨着，各算一半。` : ""}`, 0)
    this.act([], { focus: false })
    this.acts.className = "acts tell-count"
    this.acts.innerHTML = `<form><input type="number" min="0" max="81" step="0.5" inputmode="decimal" required aria-label="黑棋的总数"><button class="btn">就这么多</button>${rec.test ? "" : `<button type="button" class="btn plain">数给我看</button>`}</form>`
    const form = this.acts.querySelector("form"), input = form.querySelector("input")
    form.onsubmit = (e) => { e.preventDefault(); this.check(Number(input.value), input) }
    form.querySelector(".plain")?.addEventListener("click", () => this.count())
    input.focus({ preventScroll: true })
  }
  check(n, input) {
    if (n === this.sum.black) return this.count(true)
    this.misses++
    const less = n < this.sum.black
    this.tell("slip", this.misses === 1 ? "不对，再数一遍。一行一行数，不容易漏。" : `${less ? "少了" : "多了"}，再看看${less ? "黑棋围住的空点" : "白棋围住的空点有没有算进来"}。`)
    if (this.misses > 1 && !this.acts.querySelector(".plain")) {
      this.acts.querySelector("form").insertAdjacentHTML("beforeend", `<button type="button" class="btn plain">数给我看</button>`)
      this.acts.querySelector(".plain").onclick = () => this.count()
    }
    input.select()
  }
  // 一颗一颗数过去，每十颗写一个数
  async count(own = false) {
    const { rec, board, sum } = this, turn = (this.turn = {}), list = sum.blackArea.toSorted((a, b) => a - b)
    this.acts.innerHTML = ""
    this.tell(own ? "good" : "", own ? `数对了，黑棋 ${sum.black}。` : "")
    if (!own) this.question("黑棋一颗一颗数过来。", 0)
    if (own && rec.bot !== "none") saveTest(7, { score: 1, total: 1, pass: true })
    else if (rec.test) saveTest(7, { score: 0, total: 1, pass: false })
    const marks = (n) => list.slice(0, n).map((at, k) => ({ at, kind: "tick", settled: true, ...(k % 10 === 9 || k === list.length - 1 ? { text: String(k + 1) } : {}) }))
    for (let n = 1; n <= list.length; n++) {
      if (!calm()) { board.mark(marks(n)); await pause(n % 10 ? 38 : 190) }
      if (this.turn !== turn) return
    }
    board.mark([...marks(list.length), ...sum.neutral.map((at) => ({ at, kind: "label", text: "半", pen: "ochre", settled: true }))])
    await pause(500)
    if (this.turn !== turn) return
    rec.lead = sum.lead
    if (own) rec.counted = sum.black
    this.over(own)
  }

  over(own) {
    const { rec, sum } = this
    this.phase = "over"
    this.board.locked = true
    keep((s) => { s.current = null; s.games = [...s.games.filter((g) => g.id !== rec.id), rec].slice(-50) })
    this.app.querySelector(".where").textContent = `${date(rec.day)}　${rec.moves.length} 手`
    const pay = rec.komi / 2, lines = []
    if (sum) lines.push(pay ? `黑棋 ${sum.black} 减去 ${pay}，是 ${sum.black - pay}。白棋 ${sum.white} 加上 ${pay}，是 ${sum.white + pay}。` : `黑棋 ${sum.black}，白棋 ${sum.white}。让子棋不贴子。`, rec.lead ? `一半是 ${HALF}，${rec.lead > 0 ? "黑" : "白"}棋多出 ${Math.abs(rec.lead)} 子。` : "")
    this.question(rec.lead === 0 ? "平局，一样多。" : `${won(rec) ? "你赢了" : "你输了"}${rec.resign ? "" : ` ${Math.abs(rec.lead)} 子`}。`, 0)
    this.ask.insertAdjacentHTML("afterbegin", rec.test && own ? seal("过关") : "")
    this.ask.insertAdjacentHTML("beforeend", lines.filter(Boolean).map((t) => `<p class="sum">${rich(t)}</p>`).join("") + (guessText(rec) ? `<p class="sum">陪练${guessText(rec)}。</p>` : "") + (rec.test && !own && sum ? `<p class="sum">过关要自己数对，下一盘再试。</p>` : ""))
    if (!own) this.tell("", "")
    this.tools([])
    const look = ["复盘", () => this.go(`#/play/review/${rec.id}`)]
    this.act(rec.test && own ? [["去第 8 关", () => this.go("#/lesson/8.1")], ["去和真人下", () => this.go("#/play/people"), "plain"], [...look, "plain"]] : [look, ["再下一盘", () => this.go(rec.test ? "#/play/count" : "#/play"), "plain"]])
  }
  destroy() { this.stop(); this.halt() }
}

export function tablePage(app, go) {
  const rec = progress().current
  app.innerHTML = `
    <article class="lesson match">
      <header><p class="where"></p><h1 tabindex="-1">${rec.test ? "第 7 关　过关测验" : `${versus(rec)}下棋`}</h1></header>
      <div class="board"></div>${TALK}
    </article>`
  app.querySelector(".acts").insertAdjacentHTML("afterend", `<div class="aids"></div>`)
  const table = new Table(app, structuredClone(rec), go)
  return { title: "下棋｜从零学围棋", destroy: () => table.destroy(), table }
}
