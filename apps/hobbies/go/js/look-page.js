// 复盘：先问自己，再看程序挑出来的几处，每处都能从那里重新下 5 手，最后说下一盘只盯哪一件事。
import { Board, calm, stoneIcon } from "./board.js"
import { ask } from "./brain.js"
import { load } from "./data.js"
import { focus, habits, store } from "./habits.js"
import { around } from "./look-back.js"
import { TOLD, frame, praiseOf, within } from "./look-words.js"
import { TALK } from "./panel.js"
import { allProblems } from "./practice.js"
import { keep, progress, today } from "./progress.js"
import { outcome, versus } from "./record.js"
import { date } from "./review.js"
import { BLACK, SIDE, WHITE, groupAt } from "./rules.js"
import { saveSgf } from "./sgf.js"
import { Spot } from "./spot.js"
import { plain, rich } from "./terms.js"

const AGAIN = 5 // 重新下几手

class Look extends Spot {
  constructor(app, rec, kit) {
    super(app, kit)
    this.open(rec)
    this.at = -1
    this.board = new Board(app.querySelector(".board"), { numbers: true, tools: true, onPlay: (i) => this.input(i), onStep: () => this.step() })
    this.board.load(this.line)
    this.aids.innerHTML = `<button type="button" class="aid" data-do="out">导出棋谱</button><button type="button" class="aid" data-do="swap" hidden>我下的是另一方</button>`
    this.aids.onclick = (e) => {
      const what = e.target.closest("[data-do]")?.dataset.do
      if (what === "out") saveSgf(this.rec)
      if (what === "swap") this.sit(3 - this.rec.me)
    }
    if (rec.me) this.begin()
    else this.side()
  }
  // 记住自己是哪一方，换了一方就要重新看
  sit(me) {
    this.leave()
    keep((s) => { const g = s.games.find((x) => x.id === this.rec.id); if (g) { g.me = me; delete g.look } })
    const { look, ...rec } = this.rec
    this.rec = { ...rec, me }
    this.app.querySelector(".where").innerHTML = whereOf(this.rec)
    this.more.innerHTML = ""
    this.tell("", "")
    this.board.load(this.line)
    this.begin()
  }
  name(i) { return this.board.name(i) }

  // 导入的棋谱不知道哪一方是自己
  side() {
    this.phase = "side"
    this.board.locked = true
    this.question("你下的是哪一方？")
    this.act([BLACK, WHITE].map((c) => [`${stoneIcon(c)}${SIDE[c]}棋${this.rec.names ? `　${plain(this.rec.names[c - 1])}` : ""}`, () => this.sit(c), "option"]), { focus: false })
  }
  // 看过一遍就存下来，下次打开不用再算
  save(result) {
    const look = store(result, today())
    keep((s) => { const g = s.games.find((x) => x.id === this.rec.id); if (g) g.look = look })
    this.rec.look = look
    return look
  }
  busy() { return this.far === undefined ? "正在从头看一遍。" : this.far ? `正在看第 ${this.far} 手，一共 ${this.rec.moves.length} 手。` : "正在核对挑出来的几处。" }
  // ---------- 先问自己 ----------
  begin() {
    const { look, ...rec } = this.rec
    this.far = undefined
    this.job = look ? Promise.resolve(look) : ask("review", { rec }, (k) => { this.far = k; if (this.phase === "wait") this.question(this.busy()) }).then((r) => this.save(r))
    this.job.catch(() => {})
    this.aids.querySelector("[data-do=swap]").hidden = rec.bot !== "none"
    this.phase = "own"
    this.board.locked = false
    this.board.aim = true
    this.question("先自己想：哪一手最后悔？")
    this.choose()
  }
  // 现在停在哪一手。是自己下的，就能选它
  choose() {
    const n = this.board.at, k = n - 1, mine = k >= 0 && this.line[k].turn === this.rec.me && this.rec.moves[k] >= 0
    this.board.mark(mine ? [{ at: this.rec.moves[k], kind: "ring", pen: "ochre", settled: true }] : [])
    this.act([...(mine ? [[`第 ${n} 手`, () => this.look(k)]] : []), ["说不上来", () => this.look(null), "plain"]], { focus: false })
  }
  input(i) {
    if (this.phase === "own") {
      // 点到自己的一颗子，就翻到下它的那一手
      if (this.board.game.grid[i] !== this.rec.me) return
      const k = this.rec.moves.slice(0, this.board.at).lastIndexOf(i)
      if (k >= 0) { this.board.go(k + 1); this.choose() }
    }
    if (this.phase === "again") this.redo(i)
  }
  step() {
    if (this.phase === "own") return this.choose()
    this.stop()
    if (this.phase === "show" || this.phase === "again") this.tag()
  }
  async look(k) {
    this.phase = "wait"
    this.board.locked = true
    this.board.aim = false
    this.act([], { focus: false })
    this.question(this.busy())
    const turn = (this.turn = {})
    let r
    try { r = await this.job } catch (e) { console.error(e) }
    if (this.turn !== turn) return
    if (!r) { this.question("这盘棋没有看成，刷新这一页再试一次。"); return }
    Object.assign(this, { bad: r.bad, good: r.good })
    const same = this.bad.some((b) => b.k === k), n = this.bad.length
    this.question(!n ? "没有找到程序能确认的漏着。它只看吃子、断点和死活，别的说不准。" : k === null ? `程序挑出了 ${n} 处。` : same ? `第 ${k + 1} 手，程序也挑出来了。一共 ${n} 处。` : `第 ${k + 1} 手，你自己记住了。程序挑出来的是另外 ${n} 处。`)
    this.act([n ? ["一处一处看", () => this.moment(0)] : ["看看下得好的一手", () => this.praise()]])
  }

  // ---------- 一处一处看 ----------
  moment(n) {
    this.stop()
    const b = this.bad[n], m = this.rec.moves[b.k]
    this.aim(b)
    Object.assign(this, { at: n, phase: "show" })
    this.board.locked = true
    // 演示要用到的点都露出来；下的那一手离得远，就先看全盘
    this.view = frame(this.size, [...b.stones, ...b.hit, ...b.good])
    this.back(m < 0 || within(this.size, this.view, m) ? this.view : undefined)
    this.put(m)
    this.tag(m < 0 ? [] : [{ at: m, kind: "ring", pen: "ochre" }])
    this.tell("", "")
    this.more.innerHTML = ""
    this.question(this.tale.was, `第 ${n + 1} 处，共 ${this.bad.length} 处　${this.words.kinds[b.kind].name}`)
    this.act([[TOLD.includes(b.kind) ? "看后来怎样了" : "看他怎么下", () => this.hit()]])
    this.board.host.scrollIntoView({ block: "nearest" })
  }
  hit() {
    const b = this.spot
    this.act([], { focus: false })
    this.back(this.view)
    this.put(this.rec.moves[b.k])
    this.tag()
    this.run(b.hit, 200, () => {
      this.tell("slip", this.tale.then || this.tale.came(b.hit))
      if (b.better !== null) return this.act([["更好的下法", () => this.better(this.view, () => this.after())]])
      this.after()
    })
  }
  after(first = "从这里重新下 5 手") {
    const last = this.at === this.bad.length - 1
    this.act([[first, () => this.again()], [last ? "看看下得好的一手" : "下一处", () => (last ? this.praise() : this.moment(this.at + 1)), "plain"]])
    this.links()
  }

  // ---------- 从那里重新下 5 手 ----------
  again() {
    this.stop()
    const b = this.spot
    this.phase = "again"
    this.more.innerHTML = ""
    this.tell("", "")
    this.back(frame(this.size, [...b.stones, ...b.good, ...b.hit.slice(0, 3)], 3))
    this.tag()
    this.board.locked = false
    this.count()
    this.act([["回到讲解", () => this.moment(this.at), "plain"]], { focus: false })
    this.board.focus()
  }
  count() {
    const n = this.board.line.filter((g, i) => i && this.board.line[i - 1].turn === this.rec.me).length
    this.question(n < AGAIN ? `重新下，第 ${n + 1} / ${AGAIN} 手。` : "", `${stoneIcon(this.rec.me)}${SIDE[this.rec.me]}棋下`)
    return n
  }
  async redo(i) {
    // 退回去再下，后面的就不要了
    if (this.board.game.turn !== this.rec.me || !this.board.play(i).ok) return
    this.tag()
    this.board.locked = true
    const { board } = this, moves = [...this.rec.moves.slice(0, this.spot.k), ...board.line.slice(1, board.at + 1).map((g) => g.last ?? -1)]
    const [m] = await Promise.all([this.think("move", { rec: { moves }, tier: "strong", seed: 1 + Math.floor(Math.random() * 1e6), near: around(this.size, this.spot.stones, 4) }), new Promise((r) => setTimeout(r, calm() ? 0 : 480))])
    if (m === undefined || this.phase !== "again") return
    this.put(m)
    this.tag()
    if (this.count() < AGAIN) return void (board.locked = false)
    this.done()
  }
  done() {
    const b = this.spot, g = this.board.game, me = this.rec.me, left = b.stones.filter((i) => g.grid[i] === (b.kind === "miss" ? 3 - me : me)).length, what = b.n > 1 ? `那 ${b.n} 颗` : "那颗子"
    const got = b.kind === "miss" ? !left : left === b.stones.length, home = b.stones[0], gone = g.captured[3 - me] - this.line[b.k].captured[3 - me]
    this.phase = "show"
    this.question(b.kind === "miss" ? (got ? `5 手下完了，${what}被你提掉了。` : `5 手下完了，${what}还在棋盘上。`) : b.kind === "cut" ? (groupAt(g.grid, this.size, home).stones.includes(b.stones.at(-1)) ? "5 手下完了，两块棋连上了。" : "5 手下完了，两块棋还没有连上。") : b.kind === "self" ? `5 手下完了，你一共提了 ${g.captured[me] - this.line[b.k].captured[me]} 颗，被提了 ${gone} 颗。` : b.kind === "chase" ? `5 手下完了，你被提了 ${gone} 颗。实战里一共搭进去 ${b.gone} 颗。` : got ? `5 手下完了，${what}都还在。` : `5 手下完了，${what}没有保住。`)
    this.after("再试一次")
  }

  // ---------- 一手好棋 ----------
  praise() {
    this.stop()
    const f = this.good
    this.phase = "end"
    this.more.innerHTML = ""
    this.board.locked = true
    this.tell("", "")
    this.watch()
    const acts = [this.rec.bot === "none" ? ["去和真人下", () => this.go("#/play/people")] : ["再下一盘", () => this.go("#/play")], ["从头再看", () => { this.more.innerHTML = ""; this.board.load(this.line); this.begin() }, "plain"]]
    if (!f) { this.board.load(this.line); this.question("这盘棋没有哪一手，是程序能确认的好手。"); return this.act(acts) }
    const m = this.rec.moves[f.k]
    this.board.set(this.line[f.k], { intro: false, region: frame(this.size, [...f.stones, m]) })
    this.later(360, () => {
      this.board.play(m)
      this.board.mark([{ at: m, kind: "ring" }, ...(f.kind === "save" || f.kind === "kill" ? f.stones.filter((i) => this.board.game.grid[i]).map((at) => ({ at, kind: "tri" })) : [])])
    })
    this.question(praiseOf(this.words, this.rec, f), "下得好的一手")
    this.act(acts)
  }
  // 下一盘只盯一件事：总在犯的那种，还看不出来就是这一盘最要紧的
  watch() {
    const { games } = progress(), { top, seen } = habits(games), kind = focus(games)
    if (!kind) return
    const { name, watch } = this.words.kinds[kind]
    this.more.innerHTML = `<section class="watch"><h2>下一盘只盯一件事</h2><p>${rich(watch)}</p>${top ? `<p class="from">${rich(`最近复盘的 ${seen.length} 盘里，有 ${top.at.length} 盘出现过「${name}」。`)}</p>` : ""}</section>`
  }
}
export const whereOf = (rec) => [date(rec.day), rec.bot === "none" ? `${rec.size ?? 9} 路` : "", plain(versus(rec)), outcome(rec, true)].filter(Boolean).map((t) => `<span class="clause">${t}</span>`).join("　")

export async function lookPage(app, id, go) {
  const rec = progress().games.find((g) => g.id === id)
  if (!rec) return null
  const [words, problems] = await Promise.all([load("play.json"), allProblems()])
  app.innerHTML = `
    <article class="lesson look">
      <header><p class="where">${whereOf(rec)}</p><h1 tabindex="-1">复盘</h1></header>
      <div class="board"></div>${TALK}
    </article>`
  app.querySelector(".acts").insertAdjacentHTML("afterend", `<div class="more"></div><div class="aids"></div>`)
  const look = new Look(app, rec, { words, problems, go })
  return { title: "复盘｜从零学围棋", destroy: () => look.destroy(), look }
}
