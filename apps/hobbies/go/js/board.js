// 全站共用的棋盘组件。规则都问 rules.js，这里只负责画和操作。
import { createPen } from "./pen.js"
import { BLACK, SIDE, WHITE, groupAt, newGame, pass, play, toIndex, toName } from "./rules.js"

const CELL = 40, R = 18.2, EDGE = 28, CROP = 22, GUTTER = 15
const NEAR = 28, WINDOW = 8 * CELL + 48 // 触屏上一格不到这么多像素就点不准，先放大到 9 路那么宽，再落子
const STARS = { 9: [2, 4, 6], 13: [3, 6, 9], 19: [3, 9, 15] }
const WHY = {
  occupied: "这里已经有子了。",
  suicide: "自己一口气也没有，又提不掉对方，不能下。",
  ko: "这里刚被提走一颗，不能马上提回来。先去别处下一手。",
  repeat: "棋盘会回到出现过的样子，不能下。",
}
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

const svg = (html) => {
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g")
  g.innerHTML = html
  return g.firstElementChild
}

// 棋子：黑白两种，都带细墨线描边
export function stoneShape(color, seed = 1, radius = R) {
  const pen = createPen(seed), a = radius * 0.62
  return `<path class="shade" d="${pen.blob(1.4, 2.4, radius)}"/><path class="disc" d="${pen.blob(0, 0, radius)}"/>` +
    `<path class="shine" d="${color === BLACK ? pen.curve([-a, -a * 0.35], [-a * 0.62, -a * 0.8], [-a * 0.05, -a]) : pen.curve([a, a * 0.3], [a * 0.62, a * 0.78], [a * 0.05, a])}"/>`
}
export const stoneIcon = (color) =>
  `<svg class="stone-icon" viewBox="-22 -22 44 44" aria-hidden="true"><g class="stone ${color === BLACK ? "b" : "w"}">${stoneShape(color, 5)}</g></svg>`

const icon = (draw) => {
  const pen = createPen(3)
  draw(pen)
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${pen.html}</svg>`
}
const TOOLS = [
  ["back", "后退一手", icon((p) => p.ink(p.poly([15, 5], [8, 12], [15, 19])))],
  ["forward", "前进一手", icon((p) => p.ink(p.poly([9, 5], [16, 12], [9, 19])))],
  ["restart", "重来", icon((p) => p.ink(p.curve([7, 6.5], [12, 4.5], [18, 8], [19, 14], [14, 19.5], [7, 18], [4.6, 13])).ink(p.poly([11.5, 1.8], [6.6, 6.4], [12.4, 9.6])))],
]

const WHOLE = icon((p) => p.ink(p.oval(10.5, 10.5, 6.6)).ink(p.line(15.4, 15.6, 20.5, 20.8)).ink(p.line(7.6, 10.6, 13.4, 10.4)))

export class Board {
  // still：只看不下的小图；sketch：直接画在纸上，不铺木色
  // region：只显示一块，例如 "C3-G7"；numbers：在子上写手数；tools：带前进、后退、重来
  // locked：不收落子；quiet：收落子，但不显示预放的淡子；aim：点选用，只显示准星，不预放棋子；loose：点到大概的地方就行，不用放大
  // onPlay(i)：交给外面决定怎么下，不给就直接落子；onStep(name)：按了前进、后退、重来
  constructor(host, { coords = true, numbers = false, tools = false, still = false, sketch = false, label = "", onPlay, onStep } = {}) {
    Object.assign(this, { host, coords, numbers, still, onPlay, onStep, locked: false, quiet: false, aim: false, loose: false, line: [], at: 0, cursor: null, hover: null })
    host.classList.add("goban")
    host.classList.toggle("sketch", sketch)
    host.innerHTML = `
      <div class="wood" ${still ? `role="img"` : `role="application" tabindex="0"`}><svg aria-hidden="true">
        ${["grid", "stones", "gone", "marks", "ghost"].map((c) => `<g class="${c}"></g>`).join("")}</svg></div>
      ${still ? "" : `<div class="under">
        <button type="button" class="whole" aria-label="看全盘" title="看全盘" hidden>${WHOLE}</button>
        ${tools ? `<div class="tools">${TOOLS.map(([id, name, art]) => `<button type="button" data-tool="${id}" aria-label="${name}" title="${name}">${art}</button>`).join("")}</div>` : ""}
        <p class="why" role="status"></p><div class="tray" role="img" aria-label=""></div></div>
      <p class="sr" aria-live="polite"></p>`}`
    this.wood = host.querySelector(".wood")
    this.svg = host.querySelector("svg")
    this.layer = Object.fromEntries([...this.svg.children].map((g) => [g.getAttribute("class"), g]))
    this.label = label
    if (!still) this.#listen()
  }

  get game() { return this.line[this.at] }

  // 摆一个新局面。setup 是数据文件里的写法，也可以直接给一局棋
  set(setup, { region = setup.region, intro = true } = {}) {
    const game = setup.grid ? setup : newGame(setup)
    const key = `${game.size} ${region ?? ""}`
    this.#whole()
    this.line = [game]
    this.at = 0
    this.marked = null
    if (key !== this.key) {
      this.key = key
      this.host.classList.toggle("instant", !intro) // 不用开场时，线条也直接画好
      this.#drawGrid(game.size, region)
    }
    this.shown = new Array(game.size ** 2).fill(0)
    this.nodes = new Map()
    this.layer.stones.replaceChildren()
    this.#say("")
    this.#render({ intro })
    this.wood.setAttribute("aria-label", this.label || `${game.size} 路棋盘，方向键移动，回车落子`)
    return this
  }

  // 直接放上一整盘，停在第 at 手
  load(line, at = line.length - 1) {
    this.set(line[0], { intro: false })
    this.line = line.slice()
    this.at = at
    this.#render()
    return this
  }
  go(n) { this.#jump(n) }

  // hush：旁边的文字会说为什么不能下，棋盘就只打个叉，不再说一遍
  play(i, { hush = false } = {}) {
    const result = play(this.game, i)
    if (!result.ok) {
      this.#refuse(i, result.reason, hush)
      return result
    }
    this.#whole()
    this.line.length = this.at + 1
    this.line.push(result.game)
    this.at++
    this.#render({ animate: true })
    const { taken } = result.game
    this.#announce(`${SIDE[3 - result.game.turn]}棋下在 ${this.name(i)}${taken.length ? `，提掉 ${taken.length} 颗` : ""}`)
    return result
  }

  // 停一手
  pass() {
    const next = pass(this.game)
    this.line.length = this.at + 1
    this.line.push(next)
    this.at++
    this.#render()
    this.#announce(`${SIDE[3 - next.turn]}棋停一手`)
    return { ok: true, game: next }
  }

  // 退到第 n 手，后面的都不要了
  rewind(n) {
    this.#whole()
    this.line.length = n + 1
    this.at = n
    this.marked = null
    this.#say("")
    this.#render()
  }
  focus() { this.wood.focus({ preventScroll: true }) }
  back() { this.#jump(this.at - 1) }
  forward() { this.#jump(this.at + 1, true) }
  restart() { this.#jump(0) }
  name(i) { return toName(i, this.game.size) }
  index(name) { return toIndex(name, this.game.size) }
  liberties(i) { return groupAt(this.game.grid, this.game.size, i).liberties }

  // 在当前这一手上做标记，前进后退时自动收起。
  // kind：ring 圈住一手；breath 气；lift 被提走的子；cross 不能下；zone 圈出一片（r 是几路宽）；
  // label 在空点上写字（text）；land 数子时标出归谁（color）；tick 数到的点，text 写数到几。settled：已经画过，不再描一遍
  mark(list) {
    this.marked = { at: this.at, list }
    this.#drawMarks()
  }

  #jump(to, animate = false) {
    this.#whole()
    if (to < 0 || to >= this.line.length) return
    this.at = to
    this.#say("")
    this.#render({ animate })
  }

  // ---------- 画 ----------
  #drawGrid(size, region) {
    let [x0, y0, x1, y1] = [0, 0, size - 1, size - 1]
    if (region) {
      const [a, b] = region.split("-").map((n) => toIndex(n, size))
      ;[x0, x1] = [a % size, b % size].sort((p, q) => p - q)
      ;[y0, y1] = [Math.floor(a / size), Math.floor(b / size)].sort((p, q) => p - q)
    }
    // 整盘 13、19 路缩得小：坐标写大一点，四周多留一点，别被不规则的边框压住
    const big = this.coords && x1 - x0 > 9, edge = big ? EDGE + 6 : EDGE, g = this.coords ? (big ? 32 : GUTTER) : 0
    const cut = this.coords ? edge : CROP // 左边和下面写着坐标，切开的地方也要留够，不然靠边的子会压住字
    const pad = { l: x0 ? cut : edge, t: y0 ? CROP : edge, r: x1 < size - 1 ? CROP : edge, b: y1 < size - 1 ? cut : edge }
    const ox = pad.l + g, oy = pad.t
    this.area = { x0, y0, x1, y1, ox, oy }
    const w = ox + (x1 - x0) * CELL + pad.r, h = oy + (y1 - y0) * CELL + pad.b + g
    cancelAnimationFrame(this.moving)
    this.full = [0, 0, w, h]
    this.svg.setAttribute("viewBox", this.full.join(" "))
    this.host.style.setProperty("--ratio", w / h)

    const X = (x) => ox + (x - x0) * CELL, Y = (y) => oy + (y - y0) * CELL
    // 只显示一块时，线头伸出去一点，表示棋盘还没完；旁边有坐标就少伸一些
    const over = CROP * 0.8, near = this.coords ? over / 2 : over
    const far = { l: x0 ? near : 0, t: y0 ? over : 0, r: x1 < size - 1 ? over : 0, b: y1 < size - 1 ? near : 0 }
    const pen = createPen(size * 7 + x0 + y0)
    const stroke = (k, d, c) => pen.raw(`<path class="ink ${c}" pathLength="1" style="--k:${k}" d="${d}"/>`)
    for (let x = x0; x <= x1; x++)
      stroke(x - x0, pen.line(X(x), Y(y0) - far.t, X(x), Y(y1) + far.b), x === 0 || x === size - 1 ? "rim" : "")
    for (let y = y0; y <= y1; y++)
      stroke(y - y0, pen.line(X(x0) - far.l, Y(y), X(x1) + far.r, Y(y)), y === 0 || y === size - 1 ? "rim" : "")
    const stars = STARS[size] ?? []
    for (const x of stars) for (const y of stars) {
      const inside = x >= x0 && x <= x1 && y >= y0 && y <= y1
      const middle = (x === stars[1]) === (y === stars[1])
      if (inside && (size === 19 || middle)) pen.fill(pen.blob(X(x), Y(y), 3.4), "star")
    }
    if (this.coords) {
      const [left, low, mid] = big ? [24, 26, 6] : [15, 10, 4.5], cls = big ? "coord big" : "coord"
      for (let x = x0; x <= x1; x++) pen.text(X(x), h - low, toName(x, size)[0], cls)
      for (let y = y0; y <= y1; y++) pen.text(left, Y(y) + mid, size - y, cls)
    }
    this.layer.grid.innerHTML = pen.html
    this.cursor = this.hover = null
    this.#drawGhost()
  }

  #xy(i) {
    const { size } = this.game, { x0, y0, ox, oy } = this.area
    return [ox + (i % size - x0) * CELL, oy + (Math.floor(i / size) - y0) * CELL]
  }
  #inside(i) {
    const { size } = this.game, x = i % size, y = Math.floor(i / size), a = this.area
    return x >= a.x0 && x <= a.x1 && y >= a.y0 && y <= a.y1
  }

  #stone(i, color, cls = "", wait = 0) {
    const [x, y] = this.#xy(i)
    return svg(`<g class="stone ${color === BLACK ? "b" : "w"}" transform="translate(${x} ${y})"><g class="body ${cls}" style="--wait:${wait}ms">${stoneShape(color, i + color * 401)}</g></g>`)
  }

  #render({ animate = false, intro = false } = {}) {
    const { grid, taken, last } = this.game, beat = Math.min(70, 800 / grid.filter(Boolean).length) // 棋子多时落得快些，不让人等
    let n = 0
    this.layer.gone.replaceChildren()
    grid.forEach((c, i) => {
      if (c === this.shown[i] || !this.#inside(i)) return
      const old = this.nodes.get(i)
      if (old) {
        this.nodes.delete(i)
        if (animate && taken.includes(i) && !calm()) {
          old.firstElementChild.setAttribute("class", "body leave")
          old.addEventListener("animationend", () => old.remove())
          this.layer.gone.append(old)
        } else old.remove()
      }
      if (c) {
        const node = this.#stone(i, c, animate && i === last ? "drop" : intro ? "drop late" : "", intro ? 420 + n++ * beat : 0)
        this.nodes.set(i, node)
        this.layer.stones.append(node)
      }
    })
    this.shown = grid.slice()
    this.#drawNumbers()
    this.#drawMarks()
    this.#drawGhost()
    this.#drawUnder()
  }

  #drawNumbers() {
    this.layer.stones.querySelectorAll(".no, .last").forEach((e) => e.remove())
    const newest = new Map()
    for (let k = 1; k <= this.at; k++) if (this.line[k].last !== null) newest.set(this.line[k].last, k)
    for (const [i, k] of newest) {
      const body = this.nodes.get(i)?.firstElementChild
      if (!body || (!this.numbers && k !== this.at)) continue
      body.append(svg(this.numbers
        ? `<text class="no${k === this.at ? " new" : ""}" y="6">${k}</text>`
        : `<path class="last" d="${createPen(i + 3).oval(0, 0, 6)}"/>`))
    }
  }

  #drawMarks() {
    const { marks } = this.layer
    this.layer.stones.querySelectorAll(".no.under-tri").forEach((e) => e.classList.remove("under-tri"))
    if (!this.marked || this.marked.at !== this.at) return marks.replaceChildren()
    const pen = createPen(23)
    for (const m of this.marked.list) {
      const i = typeof m.at === "string" ? this.index(m.at) : m.at, [x, y] = this.#xy(i), c = `${m.pen ?? "green"}${m.settled ? " settled" : ""}`
      if (m.kind === "breath") pen.fill(pen.blob(x, y, 9), `${c} soft`).ink(pen.oval(x, y, 9), c)
      else if (m.kind === "cross") pen.ink(pen.line(x - 7, y - 7, x + 7, y + 7) + pen.line(x + 7, y - 7, x - 7, y + 7), c)
      else if (m.kind === "lift") {
        const color = m.color === "black" ? BLACK : WHITE
        for (let a = 0; a < 8; a++) {
          const t = (a / 8) * 2 * Math.PI
          pen.ink(pen.line(x + 15 * Math.cos(t), y + 15 * Math.sin(t), x + 15 * Math.cos(t + 0.42), y + 15 * Math.sin(t + 0.42)), c)
        }
        pen.ink(pen.arrow([x + 6, y - 6], [x + 22, y - 30], [x + 52, y - 46]), c)
        pen.raw(`<g class="stone ${m.color === "black" ? "b" : "w"}" transform="translate(${x + 76} ${y - 58})"><g class="body drop late" style="--wait:900ms">${stoneShape(color, 9)}</g></g>`)
      } else if (m.kind === "zone") pen.fill(pen.blob(x, y, m.r * CELL, m.r * CELL, 0.05), `${c} soft`).ink(pen.oval(x, y, m.r * CELL), c)
      else if (m.kind === "label") {
        pen.raw(`<circle class="pad" cx="${x}" cy="${y}" r="13"/>`)
        pen.text(x, y + 6.5, m.text, `label ${c}`)
      } else if (m.kind === "tick") {
        pen.raw(`<circle class="tick${m.text ? " ten" : ""}" cx="${x}" cy="${y}" r="${m.text ? 13 : 5}"/>`)
        if (m.text) pen.text(x, y + 5.5, m.text, "ten")
      } else if (m.kind === "tri") {
        this.nodes.get(i)?.querySelector(".no")?.classList.add("under-tri") // 手数让给三角，不叠在一起
        pen.raw(`<path class="tri ${this.game.grid[i] === BLACK ? "b" : "w"}" d="${pen.poly([x, y - 9], [x + 8, y + 5.5], [x - 8, y + 5.5], [x, y - 9])}"/>`)
      } else if (m.kind === "land") pen.fill(pen.poly([x - 5, y - 5], [x + 5, y - 5], [x + 5, y + 5], [x - 5, y + 5], [x - 5, y - 5]).replace(/(?!^)M[-\d. ]+/g, ""), `land ${m.color === "black" ? "b" : "w"}`)
      else pen.ink(pen.oval(x, y, R + 4.5), c)
    }
    marks.innerHTML = pen.html
  }

  // 鼠标或键盘停在哪里，就淡淡地预先放一颗子；不能下的空点画个小叉
  #drawGhost() {
    const { ghost } = this.layer, i = this.hover ?? this.cursor
    ghost.replaceChildren()
    if (i === null || this.locked || this.quiet || !this.game) return
    const [x, y] = this.#xy(i)
    if (this.hover === null || this.aim) {
      const pen = createPen(31), q = R + 3
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]])
        pen.ink(pen.poly([x + a * q, y + b * (q - 8)], [x + a * q, y + b * q], [x + a * (q - 8), y + b * q]), "aim")
      ghost.innerHTML = pen.html
    }
    if (this.aim || this.game.grid[i]) return
    const { ok } = play(this.game, i)
    const node = ok ? this.#stone(i, this.game.turn) : svg(`<path class="ink ochre" d="${createPen(8).line(x - 6, y - 6, x + 6, y + 6) + createPen(9).line(x + 6, y - 6, x - 6, y + 6)}"/>`)
    if (ok) node.classList.add("faint")
    ghost.append(node)
  }

  #drawUnder() {
    if (this.still) return
    for (const b of this.host.querySelectorAll("[data-tool]"))
      b.disabled = b.dataset.tool === "forward" ? this.at >= this.line.length - 1 : this.at === 0
    // 提掉的子排在棋盘下面，像放进棋罐盖里
    const tray = this.host.querySelector(".tray"), { captured } = this.game
    const now = `${captured[BLACK]},${captured[WHITE]}`
    if (tray.dataset.now === now) return
    tray.dataset.now = now
    tray.innerHTML = [[WHITE, captured[BLACK]], [BLACK, captured[WHITE]]].map(([c, n]) => (n ? `<span class="heap">${n > 6 ? stoneIcon(c) + n : stoneIcon(c).repeat(n)}</span>` : "")).join("")
    const words = [[BLACK, WHITE], [WHITE, BLACK]].filter(([a]) => captured[a]).map(([a, b]) => `${SIDE[a]}棋提了 ${captured[a]} 颗${SIDE[b]}子`)
    tray.setAttribute("aria-label", words.join("，") || "还没有提子")
  }

  #refuse(i, reason, hush) {
    this.#say(hush && reason !== "occupied" ? "" : (WHY[reason] ?? "这里不能下。"))
    // 有子的点一看就懂，说一声就收；禁入点和打劫留着，慢慢看
    if (reason === "occupied") this.quieten = setTimeout(() => this.#say(""), 3000)
    else this.mark([{ at: i, kind: "cross", pen: "ochre" }])
  }
  #say(text) {
    const why = this.host.querySelector(".why")
    clearTimeout(this.quieten)
    if (why) why.innerHTML = text.replace(/[^，。]+[，。]?/g, `<span class="clause">$&</span>`) // 只在标点后面换行，不把词拆开
  }
  #announce(text) {
    const live = this.host.querySelector(".sr")
    if (live) live.textContent = text
  }

  // ---------- 放大 ----------
  // 棋盘还是那么大，只看 i 附近。点中的地方先摆上淡子，再点一次才真的落下
  #near(i) {
    const [x, y] = this.#xy(i), [, , w, h] = this.full, tall = (WINDOW * h) / w, clamp = (v, most) => Math.max(0, Math.min(most, v))
    this.zoomed = { since: performance.now(), on: i }
    this.cursor = i
    this.hover = null
    this.#drawGhost()
    this.#look([clamp(x - WINDOW / 2, w - WINDOW), clamp(y - tall / 2, h - tall), WINDOW, tall])
    this.host.querySelector(".whole").hidden = false
    this.#announce(`放大了 ${this.name(i)} 附近，再点一次就落子`)
  }
  #whole() {
    if (!this.zoomed) return
    this.zoomed = null
    this.cursor = null
    this.#look(this.full)
    this.host.querySelector(".whole").hidden = true
  }
  #look(to) {
    const from = this.svg.getAttribute("viewBox").split(" ").map(Number), began = performance.now()
    cancelAnimationFrame(this.moving)
    const step = (now) => {
      const t = calm() ? 1 : Math.min(1, Math.max(0, now - began) / 220), k = 1 - (1 - t) ** 3
      this.svg.setAttribute("viewBox", to.map((v, n) => +(from[n] + (v - from[n]) * k).toFixed(2)).join(" "))
      if (t < 1) this.moving = requestAnimationFrame(step)
    }
    step(began)
  }

  // ---------- 操作 ----------
  #listen() {
    const spot = (e) => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(this.svg.getScreenCTM().inverse())
      const { x0, y0, x1, y1, ox, oy } = this.area, slack = e.pointerType === "mouse" ? 0.5 : 0.95 // 手指点到边线外面一点，也算点在边线上
      const near = (v, a, b) => (v < a - slack || v > b + slack ? null : Math.max(a, Math.min(b, Math.round(v))))
      const x = near(x0 + (p.x - ox) / CELL, x0, x1), y = near(y0 + (p.y - oy) / CELL, y0, y1)
      return x === null || y === null ? null : y * this.game.size + x
    }
    const point = (i) => {
      if (i === this.hover) return
      this.hover = i
      this.#drawGhost()
    }
    // 由外框来接手指和鼠标：换页过渡的那一小会儿，棋盘自己接不到
    const { host } = this, below = (e) => e.target.closest(".under")
    let pressed = null
    host.addEventListener("pointerdown", (e) => {
      if (e.button || below(e)) return
      pressed = e.pointerId
      this.cursor = null
      point(spot(e))
    })
    host.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse" || pressed === e.pointerId) point(below(e) ? null : spot(e))
    })
    host.addEventListener("pointerup", (e) => {
      if (pressed !== e.pointerId) return
      pressed = null
      const i = below(e) ? null : spot(e), touch = e.pointerType !== "mouse"
      if (touch) point(null)
      if (i === null) return
      if (!this.zoomed && touch && !this.locked && !this.loose && CELL * this.svg.getScreenCTM().a < NEAR) return this.#near(i)
      if (this.zoomed && performance.now() - this.zoomed.since < 350) { this.cursor = this.zoomed.on; return this.#drawGhost() } // 刚放大，手指还没看清
      this.#commit(i)
    })
    for (const type of ["pointercancel", "pointerleave"])
      host.addEventListener(type, () => { pressed = null; point(null) })
    host.querySelector(".whole").addEventListener("click", () => { this.#whole(); this.#drawGhost() })

    this.wood.addEventListener("keydown", (e) => {
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      const enter = e.key === "Enter" || e.key === " "
      if ((!step && !enter) || e.ctrlKey || e.metaKey || e.altKey) return
      e.preventDefault()
      const { size } = this.game, a = this.area
      const from = this.cursor ?? Math.round((a.y0 + a.y1) / 2) * size + Math.round((a.x0 + a.x1) / 2)
      if (enter && this.cursor !== null) return this.#commit(from)
      let x = from % size, y = Math.floor(from / size)
      if (step && this.cursor !== null) {
        x = Math.max(a.x0, Math.min(a.x1, x + step[0]))
        y = Math.max(a.y0, Math.min(a.y1, y + step[1]))
      }
      this.cursor = y * size + x
      this.hover = null
      this.#drawGhost()
      this.#announce(`${this.name(this.cursor)}，${["空点", "黑子", "白子"][this.game.grid[this.cursor]]}`)
    })
    this.wood.addEventListener("blur", () => { this.cursor = null; this.#drawGhost() })

    this.host.querySelector(".tools")?.addEventListener("click", (e) => {
      const name = e.target.closest("[data-tool]")?.dataset.tool
      if (!name) return
      this[name]()
      this.onStep?.(name)
    })
  }

  #commit(i) {
    if (this.locked) return
    this.#say("")
    if (this.marked?.list[0]?.kind === "cross") this.mark([])
    if (this.aim) this.#whole()
    if (this.onPlay) this.onPlay(i)
    else this.play(i)
  }
}
