// 牌桌：全站共用的组件。可以只放手牌，也可以只看一家的牌河，还可以摆出整桌。
// 位置 pos：0 自己、1 下家、2 对家、3 上家。牌河里的牌写成「牌名 + 记号」：
//   _ 摸切　r 立直宣言（横放）　x 被别人鸣走　! 标成安全　? 标成危险　* 刚打出来
import { sketch } from "./pen.js"
import { nameOf, tileArt } from "./tiles.js"

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches
export const WIND = "东南西北", WHO = ["自己", "下家", "对家", "上家"]
const ACROSS = 0.975, DEEP = 1.285 // 一张竖放的牌横着占多宽、往前占多深，单位是一张牌的宽度
const TURN = [0, 270, 180, 90]
const u = (n) => `calc(var(--w)*${Math.round(n * 1000) / 1000})`

const read = (raw) => ({ t: raw.slice(0, 2), drop: raw.includes("_"), side: raw.includes("r"), gone: raw.includes("x"), good: raw.includes("!"), warn: raw.includes("?"), just: raw.includes("*") })

// 把「从这一家看过去的左右和远近」换算成屏幕上的位置。long 是这一块的总长，deep 是总深
function place({ t, a, d, side, back, cls = "", v = 0 }, pos, long, deep) {
  const w = side ? DEEP : ACROSS, h = side ? ACROSS : DEEP
  const [x, y] = pos === 0 ? [a, d] : pos === 2 ? [long - a - w, deep - d - h] : pos === 1 ? [d, long - a - w] : [deep - d - h, a]
  const turn = (TURN[pos] + (side ? 270 : 0)) % 360, wide = turn % 180 !== 0
  return `<span class="chip ${cls}" style="left:${u(x)};top:${u(y)};width:${u(wide ? 1.312 : 1)};z-index:${Math.round(y * 10) + 1}">${tileArt(back ? "back" : t, "flat", v, turn)}</span>`
}

// 牌河：六张一排，第三排放不下就继续往后排，和真的牌桌一样
export function riverHtml(tokens, pos = 0, per = 6) {
  let row = 0, col = 0, a = 0
  const long = per * ACROSS + 0.31, deep = 3 * DEEP
  return tokens.map((raw, i) => {
    const t = read(raw)
    if (col === per && row < 2) row++, (col = 0), (a = 0)
    const html = place({ t: t.t, a, d: row * DEEP + (t.side ? DEEP - ACROSS : 0), side: t.side, v: i, cls: [t.drop && "drop", t.gone && "gone", t.good && "good", t.warn && "warn", t.just && "just"].filter(Boolean).join(" ") }, pos, long, deep)
    a += t.side ? DEEP : ACROSS
    col++
    return html
  }).join("")
}

// 副露：{ type: chi pon kan add ankan, tiles, from: 1 下家 2 对家 3 上家 }，tiles 里被鸣的那张放在最前面
export function meldHtml(m, pos = 0) {
  const n = m.tiles.length, list = []
  let a = 0
  const put = (t, side, more = {}) => (list.push({ t, a, d: side ? DEEP - ACROSS : 0, side, v: list.length, ...more }), (a += side ? DEEP : ACROSS))
  if (m.type === "ankan") m.tiles.forEach((t, i) => put(t, false, { back: i === 0 || i === 3 }))
  else {
    const [called, ...own] = m.tiles, extra = m.type === "add" ? own.pop() : null
    const spot = m.from === 3 ? 0 : m.from === 2 ? 1 : own.length
    for (let i = 0, k = 0; i <= own.length; i++) {
      if (i !== spot) { put(own[k++], false); continue }
      if (extra) list.push({ t: extra, a, d: DEEP - ACROSS * 2, side: true, v: 7 })
      put(called, true)
    }
  }
  const up = m.type === "add" ? ACROSS * 2 - DEEP : 0, deep = DEEP + up
  const html = list.map((x) => place({ ...x, d: x.d + up }, pos, a, deep)).join("")
  return `<span class="meld" style="${pos % 2 ? `width:${u(deep)};height:${u(a + 0.19)}` : `width:${u(a)};height:${u(deep + 0.18)}`}" role="img" aria-label="${MELD[m.type]} ${m.tiles.map(nameOf).join(" ")}" data-n="${n}">${html}</span>`
}
const MELD = { chi: "吃", pon: "碰", kan: "明杠", add: "加杠", ankan: "暗杠" }

export const stickArt = (cls = "") => sketch(120, 16, (p) => {
  p.fill("M3 3Q60 1.500 117 3Q119 8 117 13Q60 14.500 3 13Q1 8 3 3Z", "face").ink(p.closed([3, 3], [60, 1.8], [117, 3], [117.500, 13], [60, 14.2], [3, 13]), "")
  p.fill(p.blob(60, 8, 4), "ochre full")
}, { seed: 9, cls: `stick ${cls}` })

// 一行平放的牌，讲解里用
export const row = (tiles, { size = 34, cls = "" } = {}) =>
  `<span class="row ${cls}" style="--w:${size}px;--n:${tiles.length}" role="img" aria-label="${tiles.map((t) => (t === "back" ? "盖着的牌" : nameOf(t))).join(" ")}">${tiles.map((t, i) => `<span class="flat">${tileArt(t, "flat", i)}</span>`).join("")}</span>`

export class Table {
  constructor(host, { label = "牌桌", onDiscard, onPick, onLift } = {}) {
    Object.assign(this, { onDiscard, onPick, onLift, state: {}, lifted: -1, picked: [], mode: null, only: null })
    this.el = document.createElement("div")
    this.el.className = "table"
    this.el.setAttribute("role", "group")
    this.el.setAttribute("aria-label", label)
    this.el.innerHTML = `<div class="above"></div><div class="rack-box"><div class="rack" role="group"></div></div>`
    this.above = this.el.firstChild
    this.rack = this.el.querySelector(".rack")
    this.rack.addEventListener("click", (e) => this.press(e.target.closest(".tile")))
    this.rack.addEventListener("keydown", (e) => this.key(e))
    host.append(this.el)
  }

  // from：打出的那张牌原来在屏幕上的位置，用来接着画它落到牌河里
  set(state, { from, draw = false, intro = false } = {}) {
    this.state = state
    const view = state.view ?? (state.river ? "full" : "hand"), html = view === "full" ? this.full(state) : view === "score" ? `<div class="felt solo"><div class="felt-in">${this.console(state)}</div></div>` : view === "river" ? this.single(state) : this.strip(state)
    if (html !== this.last) this.above.innerHTML = this.last = html
    this.el.dataset.view = view
    this.hand(state, draw)
    if (intro && !calm()) this.el.classList.add("intro"), setTimeout(() => this.el.classList.remove("intro"), 900)
    const just = this.above.querySelector(".just")
    if (just && from && !calm()) {
      const to = just.getBoundingClientRect()
      just.style.animation = "none"
      just.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width})`, transformOrigin: "0 0", zIndex: 99 }, { transform: "none", transformOrigin: "0 0", zIndex: 99 }], { duration: 230, easing: "cubic-bezier(0.3,0,0.3,1)" })
    }
    return this
  }

  // ---------- 手牌 ----------
  hand(s, draw) {
    const tiles = [...(s.hand ?? []), ...(s.drawn ? [s.drawn] : [])], n = s.hand?.length ?? 0
    this.tiles = tiles
    this.lifted = -1
    this.picked = []
    const own = (s.melds?.[0] ?? []).map((m) => meldHtml(m, 0)).join("")
    this.rack.innerHTML = tiles.map((t, i) => this.tile(t, i, i === n, draw)).join("") + (own && `<span class="own">${own}</span>`)
    this.rack.hidden = !tiles.length && !own
    this.refresh()
  }
  tile(t, i, drawn, draw) {
    return `<button type="button" class="tile${drawn ? " drawn" : ""}${drawn && draw ? " slide" : ""}" data-i="${i}" aria-label="${nameOf(t)}${drawn ? "，刚摸到的" : ""}">${tileArt(t, "up", i + (t.charCodeAt(0) % 3))}</button>`
  }
  get buttons() { return [...this.rack.querySelectorAll(".tile")] }

  // mode：discard 选一张打出（先抬起，再按一次）；pick 可以选好几张；order 按先后点；null 只看
  open(mode, { only = null, max = 99, hint = "" } = {}) {
    Object.assign(this, { mode, only, max, lifted: -1, picked: [] })
    this.el.dataset.mode = mode ?? ""
    this.rack.setAttribute("aria-label", mode === "discard" ? "手牌。左右键选牌，回车打出" : mode ? `手牌。左右键移动，回车选中${hint}` : "手牌")
    this.refresh()
    return this
  }
  can(i) { return !!this.mode && (!this.only || this.only.has(i)) }
  refresh() {
    const list = this.buttons, first = this.lifted >= 0 ? this.lifted : list.findIndex((_, i) => this.can(i))
    list.forEach((b, i) => {
      const on = this.can(i), up = this.mode === "discard" ? i === this.lifted : this.picked.includes(i)
      b.disabled = !this.mode
      b.classList.toggle("off", !!this.mode && !on)
      b.classList.toggle("up", up)
      b.setAttribute("aria-disabled", String(!on))
      if (this.mode === "pick" || this.mode === "order") b.setAttribute("aria-pressed", String(up))
      else b.removeAttribute("aria-pressed")
      b.tabIndex = i === first ? 0 : -1
      b.dataset.no = this.mode === "order" && up ? this.picked.indexOf(i) + 1 : ""
    })
  }
  press(b) {
    if (!b || !this.mode) return
    const i = Number(b.dataset.i)
    if (!this.can(i)) return void this.onLift?.(i, false)
    if (this.mode === "discard") {
      if (this.lifted === i) return this.discard(i)
      this.lift(i)
    } else {
      const at = this.picked.indexOf(i)
      if (at >= 0) this.picked.splice(at, 1)
      else if (this.picked.length < this.max) this.picked.push(i)
      this.refresh()
      this.onPick?.(this.picked.map((j) => this.tiles[j]), this.picked)
    }
  }
  lift(i) {
    this.lifted = i
    this.refresh()
    this.onLift?.(i, true)
  }
  discard(i) {
    const b = this.buttons[i], from = b.firstElementChild.getBoundingClientRect(), t = this.tiles[i], drawn = b.classList.contains("drawn")
    this.mode = null
    this.refresh()
    this.onDiscard?.(t, { i, from, drawn })
  }
  key(e) {
    const list = this.buttons, at = list.indexOf(document.activeElement)
    if (at < 0 || !this.mode) return
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key], ends = { Home: 0, End: list.length - 1 }[e.key]
    if (step === undefined && ends === undefined) return
    e.preventDefault()
    let i = ends ?? at + step
    while (list[i] && !this.can(i)) i += step ?? (ends ? -1 : 1)
    if (!list[i]) return
    if (this.mode === "discard") this.lift(i)
    else list.forEach((b, j) => (b.tabIndex = j === i ? 0 : -1))
    list[i].focus()
  }

  // 给手牌加记号：{ 序号: "good" | "warn" | "dim" }
  mark(marks) {
    this.buttons.forEach((b, i) => {
      b.classList.remove("good", "warn", "dim")
      if (marks[i]) b.classList.add(marks[i])
    })
    return this
  }
  // 把手牌分成几组画出来：[{ tiles, label, tone, void: true 表示缺的那一块 }]
  group(groups) {
    this.mode = null
    this.rack.hidden = false
    this.rack.innerHTML = groups.map((g, k) => `<span class="pack ${g.tone ?? ""}${g.gap ? " gap" : ""}" style="--g:${k}"><span class="pack-tiles">${(g.tiles ?? []).map((t, i) => `<span class="tile still${g.hot?.includes(i) ? " good" : ""}">${tileArt(t, "up", i + k)}</span>`).join("")}${g.gap ? `<span class="blank">${g.gap}</span>` : ""}</span>${bracket(g.tone, k)}<span class="pack-label">${g.label ?? ""}</span></span>`).join("")
    return this
  }

  // ---------- 场况 ----------
  strip(s) {
    const bits = []
    if (s.round) bits.push(`<span>${s.round}</span>`)
    if (s.seat !== undefined) bits.push(`<span>${WIND[s.seat]}家</span>`)
    if (s.turn) bits.push(`<span>第 ${s.turn} 巡</span>`)
    if (s.dora) bits.push(`<span class="dora-note">宝牌指示牌${row(s.dora, { size: 26 })}</span>`)
    if (s.note) bits.push(`<span>${s.note}</span>`)
    return bits.length ? `<p class="strip">${bits.join("")}</p>` : ""
  }
  // 只看一家的牌河，牌画得大一些
  single(s) {
    const who = s.who ?? 2, list = s.river[who]
    return `${this.strip(s)}<div class="one"><p class="who">${WHO[who]}${s.seat === undefined ? "" : `<span>${WIND[(s.seat + who) % 4]}家</span>`}${list.some((t) => t.includes("r")) ? `<span class="riichi">立直</span>` : ""}</p>
      <div class="river-one" style="--rows:${Math.min(3, Math.ceil(list.length / 6)) || 1}" role="img" aria-label="${WHO[who]}的牌河：${list.map((t) => nameOf(t.slice(0, 2)) + (t.includes("r") ? "，立直" : "")).join("、")}">${riverHtml(list, 0)}</div>
      ${s.melds?.[who]?.length ? `<div class="melds-one">${s.melds[who].map((m) => meldHtml(m, 0)).join("")}</div>` : ""}</div>`
  }
  // 中间那块：局名、宝牌、四家的风和点数、立直棒
  console(s) {
    const riichi = s.riichi ?? (s.river ?? [[], [], [], []]).map((r) => r.some((t) => t.includes("r")))
    const wind = (pos) => (s.seat === undefined ? WHO[pos] : WIND[(s.seat + pos) % 4])
    const seats = [0, 1, 2, 3].map((pos) => `<span class="seat p${pos}${s.now === pos ? " now" : ""}${s.mark?.[pos] ? ` ${s.mark[pos]}` : ""}"><b${s.seat !== undefined && (s.seat + pos) % 4 === 0 ? ` class="dealer"` : ""}>${wind(pos)}</b>${s.names ? `<span>${WHO[pos]}</span>` : s.scores ? `<span>${s.scores[pos]}</span>` : ""}</span>${riichi[pos] ? stickArt(`p${pos}`) : ""}`).join("")
    const count = [s.turn ? `第 ${s.turn} 巡` : "", s.left !== undefined ? `余 ${s.left}` : ""].filter(Boolean).join("　")
    const pot = [s.honba ? `${s.honba} 本场` : "", s.sticks ? `供托 ${s.sticks}` : ""].filter(Boolean).join("　")
    return `<div class="console">${seats}<span class="mid">${s.round ? `<b>${s.round}</b>` : ""}${s.dora?.length ? `<span class="dora" role="img" aria-label="宝牌指示牌 ${s.dora.map(nameOf).join(" ")}">${s.dora.map((t, i) => `<span>${tileArt(t, "flat", i)}</span>`).join("")}</span>` : ""}${count ? `<span class="count">${count}</span>` : ""}${pot ? `<span class="count">${pot}</span>` : ""}</span></div>`
  }
  full(s) {
    const { river } = s, backs = [1, 2, 3].map((pos) => `<span class="backs p${pos}">${"<i></i>".repeat(s.backs?.[pos] ?? Math.max(1, 13 - 3 * (s.melds?.[pos]?.length ?? 0)))}</span>`).join("")
    return `<div class="felt"><div class="felt-in">${backs}
      ${this.console(s)}
      ${river.map((r, pos) => `<div class="river p${pos}" role="img" aria-label="${WHO[pos]}的牌河：${r.map((t) => nameOf(t.slice(0, 2))).join("、") || "还没有牌"}">${riverHtml(r, pos)}</div>`).join("")}
      ${[1, 2, 3].map((pos) => (s.melds?.[pos]?.length ? `<div class="melds p${pos}">${s.melds[pos].map((m) => meldHtml(m, pos)).join("")}</div>` : "")).join("")}
    </div></div>`
  }
}

// 每一组牌下面的括线
const bracket = (tone, k) => sketch(100, 12, (p) => p.ink(`M3 ${2 + p.wob(1)}Q4 ${9 + p.wob(1)} 14 ${9 + p.wob(1)}Q50 ${10 + p.wob(1.6)} 86 ${9 + p.wob(1)}Q96 ${9 + p.wob(1)} 97 ${2 + p.wob(1)}`, tone ?? ""), { seed: k + 3, cls: "brace" }).replace("<svg", `<svg preserveAspectRatio="none"`)
