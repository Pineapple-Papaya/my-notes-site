// 拿不到棋谱文件时，照着那盘棋一手一手摆进来。边摆边存，关掉页面也不丢。
import { Board, stoneIcon } from "./board.js"
import { Panel, TALK } from "./panel.js"
import { keep, progress, today } from "./progress.js"
import { KOMI, SIZES, replay } from "./record.js"
import { BLACK, SIDE, WHITE, play } from "./rules.js"
import { rich } from "./terms.js"

const chips = (name, list, on) => list.map(([v, label]) => `<label class="chip"><input type="radio" name="${name}" value="${v}"${v === on ? " checked" : ""}><span>${label}</span></label>`).join("")

class Enter extends Panel {
  constructor(app, rec, go) {
    super(app)
    Object.assign(this, { app, rec, go, aids: app.querySelector(".aids") })
    this.board = new Board(app.querySelector(".board"), { numbers: true, tools: true, onPlay: (i) => this.input(i), onStep: () => this.look() })
    this.board.load(replay(rec))
    this.aids.onclick = (e) => { const b = e.target.closest("[data-do]"); if (b) this[b.dataset.do](b) }
    this.look()
  }
  save() { keep((s) => (s.draft = this.rec)) }
  // 让的子还差几颗没摆
  get short() { return this.rec.handicap - (this.rec.add?.[0].length ?? 0) }
  question(text, turn) { this.ask.innerHTML = `${turn ? `<p class="turn">${stoneIcon(turn)}${SIDE[turn]}棋下</p>` : ""}<p class="question">${rich(text)}</p>` }

  // 现在停在哪一手，能做什么
  look() {
    const { board, rec } = this, n = board.at, all = rec.moves.length, drop = ["drop", "不摆了"]
    board.locked = false
    board.aim = this.short > 0
    if (this.short > 0) {
      this.question(`先把让的 ${rec.handicap} 颗黑子摆上，还差 ${this.short} 颗。`)
      this.act([], { focus: false })
      return this.small([drop])
    }
    if (n < all) {
      this.question(`翻到了第 ${n} 手，一共 ${all} 手。`, board.game.turn)
      this.act([["回到最后一手", () => { board.go(all); this.look() }], ["后面的不要了", () => this.cut(n), "plain"]], { focus: false })
      return this.small([])
    }
    this.question(`第 ${n + 1} 手下在哪里？`, board.game.turn)
    this.act(all ? [["摆完了", () => this.end()]] : [], { focus: false })
    this.small([["skip", "停一手"], ...(all || rec.handicap ? [["undo", "拿掉最后一手"]] : []), ...(this.old ? [["restore", "改回去"]] : []), drop])
  }
  input(i) {
    const { board, rec } = this, n = board.at
    this.tell("", "")
    if (this.short > 0) return this.stone(i)
    if (n < rec.moves.length) return this.change(n, i)
    if (!board.play(i).ok) return
    this.old = null
    rec.moves.push(i)
    this.save()
    this.look()
  }
  // 摆让的子：点一下放，再点一下拿走
  stone(i) {
    const { rec } = this, [black] = (rec.add ??= [[], []])
    if (black.includes(i)) black.splice(black.indexOf(i), 1)
    else black.push(i)
    this.save()
    this.board.load(replay(rec))
    this.look()
  }
  // 翻到前面改一手。后面的还下得了，就都留着
  change(n, i) {
    const { board, rec } = this
    if (rec.moves[n] === i) { board.forward(); return this.look() }
    if (!play(board.game, i).ok) return void board.play(i) // 让棋盘说为什么不能下
    const moves = rec.moves.with(n, i), line = replay(rec, moves), left = line.length - 1
    this.old = rec.moves
    rec.moves = moves.slice(0, left)
    this.save()
    board.load(line)
    this.look()
    this.tell("good", left === moves.length ? `第 ${n + 1} 手改好了，后面的都还在。` : `第 ${n + 1} 手改好了。从第 ${left + 1} 手起，后面的下不了，去掉了。`)
  }
  restore() {
    this.rec.moves = this.old
    this.old = null
    this.tell("", "")
    this.save()
    this.board.load(replay(this.rec))
    this.look()
  }
  cut(n) {
    this.old = this.rec.moves
    this.rec.moves = this.old.slice(0, n)
    this.save()
    this.board.rewind(n)
    this.look()
  }
  skip() {
    this.old = null
    this.tell("", "")
    this.board.pass()
    this.rec.moves.push(-1)
    this.save()
    this.look()
  }
  undo() {
    const { rec, board } = this
    this.old = null
    this.tell("", "")
    if (rec.moves.length) { rec.moves.pop(); board.rewind(rec.moves.length) } else { rec.add[0].pop(); board.load(replay(rec)) }
    this.save()
    this.look()
  }
  // 再按一次才真的丢掉
  drop(b) {
    if (this.rec.moves.length && !this.sure) { this.sure = true; b.textContent = "真的不要了"; return }
    keep((s) => (s.draft = null))
    this.go("#/play/people")
  }

  end() {
    this.board.locked = true
    this.tell("", "")
    this.question("这盘谁赢了？")
    this.small([])
    this.act([["我赢了", () => this.done(3 - this.rec.me), "option"], ["我输了", () => this.done(this.rec.me), "option"], ["不记得", () => this.done(), "option"], ["接着摆", () => this.look(), "plain"]])
  }
  done(loser) {
    const rec = { ...this.rec, id: String(Date.now()), ...(loser ? { resign: loser, how: "win" } : {}) }
    keep((s) => { s.draft = null; s.games = [...s.games, rec].slice(-50) })
    this.go(`#/play/review/${rec.id}`)
  }
  destroy() { this.stop() }
}

// 先选好几路、谁下黑棋
function setup(app, go) {
  app.innerHTML = `
    <div class="page entering"><h1 tabindex="-1">把一盘棋摆进来</h1>
      <form class="setup">
        <fieldset><legend>棋盘</legend>${chips("size", SIZES.map((n) => [n, `${n} 路`]), 9)}</fieldset>
        <fieldset><legend>你下</legend>${chips("me", [BLACK, WHITE].map((c) => [c, `${stoneIcon(c)}${SIDE[c]}棋`]), BLACK)}</fieldset>
        <fieldset><legend>让子：黑棋先摆好几颗</legend>${chips("handicap", [0, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, n || "不让"]), 0)}</fieldset>
        <div class="acts"><button class="btn">开始摆</button></div>
      </form></div>`
  app.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault()
    const f = new FormData(e.target), handicap = Number(f.get("handicap"))
    keep((s) => (s.draft = { id: String(Date.now()), day: today(), size: Number(f.get("size")), bot: "none", me: Number(f.get("me")), handicap, komi: handicap ? 0 : KOMI, moves: [], ...(handicap ? { first: WHITE } : {}) }))
    go("#/play/enter")
  })
  return { title: "把一盘棋摆进来｜从零学围棋", destroy() {} }
}

export function enterPage(app, go) {
  const rec = progress().draft
  if (!rec) return setup(app, go)
  app.innerHTML = `
    <article class="lesson enter">
      <header><p class="where">${rec.size} 路　你下${SIDE[rec.me]}棋${rec.handicap ? `　让 ${rec.handicap} 子` : ""}</p><h1 tabindex="-1">把一盘棋摆进来</h1></header>
      <div class="board"></div>${TALK}
    </article>`
  app.querySelector(".acts").insertAdjacentHTML("afterend", `<div class="aids"></div>`)
  const page = new Enter(app, structuredClone(rec), go)
  return { title: "把一盘棋摆进来｜从零学围棋", destroy: () => page.destroy(), page }
}
