// 棋盘右边那段话：问题、反馈、按钮。做题的棋桌和下棋、复盘都用它。
import { calm } from "./board.js"
import { rich } from "./terms.js"

export const TALK = `<section class="talk"><div class="ask"></div><div class="say" aria-live="polite"></div><div class="acts"></div><p class="hint" role="status"></p></section>`

// 进度画成一排小棋子：黑子是一次做对，画了一半的是用过提示，空的是做错过
export function beads(list, results, now, what = "题") {
  list.forEach((b, i) => {
    const r = results[i], state = r ? (r.right && !r.helps ? "good" : r.right ? "fair" : "bad") : ""
    b.className = `${state}${i === now ? " now" : ""}`
    b.innerHTML = `<span class="sr">第 ${i + 1} ${what}${{ good: "，一次做对", fair: "，用了提示", bad: "，做错过", "": i === now ? "，正在做" : "" }[state]}</span>`
  })
}

export class Panel {
  constructor(root) {
    this.timers = []
    for (const k of ["ask", "say", "acts", "hint"]) this[k] = root.querySelector(`.${k}`)
  }
  later(ms, fn) { this.timers.push(setTimeout(fn, calm() ? Math.min(ms, 30) : ms)) }
  stop() { this.timers.forEach(clearTimeout); this.timers = []; }
  tell(kind, text) {
    this.say.className = `say ${kind}`
    this.say.innerHTML = text && `<p>${rich(text)}</p>`
  }
  // 换按钮时让焦点跟过去，用键盘也能一路按下去。不用跟的，原来按的那个没有了，就回到棋盘
  act(list, { focus = true } = {}) {
    const held = this.acts.contains(document.activeElement)
    this.acts.className = "acts"
    this.acts.innerHTML = list.map(([label, , cls = ""], i) => `<button type="button" class="btn ${cls}" data-n="${i}">${label}</button>`).join("")
    this.acts.onclick = (e) => { const b = e.target.closest("[data-n]"); if (b) list[b.dataset.n][1]() }
    const first = this.acts.querySelector("button")
    if (!first || !focus) return held ? this.board?.focus() : undefined
    first.focus({ preventScroll: true })
    first.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" })
  }
  // 下面一排小按钮。重画以后，焦点还在原来那个上
  small(list) {
    const had = this.aids.contains(document.activeElement) && document.activeElement.dataset.do
    this.aids.innerHTML = list.map(([what, label, off]) => `<button type="button" class="aid" data-do="${what}"${off ? " disabled" : ""}>${label}</button>`).join("")
    if (had) (this.aids.querySelector(`[data-do="${had}"]:enabled`) ?? this.board).focus()
  }
}
