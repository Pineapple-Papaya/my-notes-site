// 自己摆一手：先选放到哪里，再点下面的牌。手牌里的牌点一下就拿掉。
import { openScene } from "./rules/scene.js"
import { kindOf, parse, sortTiles, tileOf } from "./rules/tiles.js"
import { Table, WHO, WIND } from "./table.js"
import { nameOf, tileArt } from "./tiles.js"

const TO = { hand: "手牌", dora: "宝牌指示牌", river: "牌河", meld: "副露", cut: "打出的那张" }
const HOW = { chi: "吃", pon: "碰", kan: "明杠", ankan: "暗杠" }
export const ROUNDS = ["东一局", "东二局", "东三局", "东四局", "南一局", "南二局", "南三局", "南四局"]
export const PALETTE = ["m", "p", "s"].flatMap((c) => [1, 2, 3, 4, 5, 0, 6, 7, 8, 9].map((n) => `${n}${c}`)).concat([1, 2, 3, 4, 5, 6, 7].map((n) => `${n}z`))
const blank = () => ({ hand: [], dora: [], river: [[], [], [], []], melds: [[], [], [], []], round: "东一局", seat: 1, cut: null })
const bare = (t) => t.slice(0, 2), NARROW = matchMedia("(max-width: 720px)")

// 存起来的样子和题目里的牌局一样，内核直接就能算
export function pack(x) {
  if (!x.hand.length) return null
  const full = x.hand.length === 14 - 3 * x.melds[0].length, hand = full ? x.hand.slice(0, -1) : x.hand
  return { hand: sortTiles(hand).join(""), ...(full ? { drawn: x.hand.at(-1) } : {}), dora: x.dora.join(""), river: x.river.map((r) => r.join(" ")), melds: x.melds, round: x.round, seat: x.seat, ...(x.cut && x.hand.includes(x.cut) ? { cut: x.cut } : {}) }
}
export const unpack = (p) => (p ? { ...blank(), ...p, hand: [...parse(p.hand), ...(p.drawn ? [p.drawn] : [])], dora: parse(p.dora ?? ""), river: p.river.map((r) => r.split(" ").filter(Boolean)), melds: p.melds.map((l) => l.map((m) => ({ ...m }))), cut: p.cut ?? null } : blank())
// 牌河没摆自己那一家时，不写第几巡；牌山剩几张也数不准，不写
export function look(p) {
  const s = openScene({ ...p, melds: p.melds })
  delete s.left
  if (!s.river[0].length) delete s.turn
  return s
}

export class Editor {
  constructor(host, start, onChange) {
    Object.assign(this, { x: unpack(start), past: [], to: "hand", who: 2, how: "pon", onChange })
    const chips = (g, map) => `<div class="chips" data-g="${g}" role="group">${Object.entries(map).map(([k, t]) => `<button type="button" class="chip-btn" data-v="${k}">${t}</button>`).join("")}</div>`
    host.innerHTML = `<div class="editor"><div class="stage"></div><div class="editor-tools">
      <div class="editor-where"><label class="pickline">哪一局<select data-s="round">${ROUNDS.map((r) => `<option>${r}</option>`).join("")}</select></label><label class="pickline">自风<select data-s="seat">${[...WIND].map((w, i) => `<option value="${i}">${w}</option>`).join("")}</select></label></div>
      ${chips("to", TO)}${chips("who", WHO)}${chips("how", HOW)}<p class="editor-say" role="status"></p>
      <div class="palette ten-wide">${PALETTE.map((t, i) => `<button type="button" class="tile" data-t="${t}" aria-label="${nameOf(t)}">${tileArt(t, "flat", i)}</button>`).join("")}</div>
      <div class="acts"><button type="button" class="btn plain" data-a="back">撤回一步</button><button type="button" class="btn plain" data-a="riichi">最后这张是立直</button></div></div></div>`
    this.el = host.firstElementChild
    this.table = new Table(this.el.querySelector(".stage"), { label: "你摆的牌桌", onPick: (_, idx) => this.change((x) => x.hand.splice(this.where(idx[0]), 1)) })
    this.el.onclick = (e) => {
      const chip = e.target.closest(".chip-btn"), tile = e.target.closest(".palette .tile"), act = e.target.closest("[data-a]")?.dataset.a
      if (chip) { const g = chip.parentElement.dataset.g; this[g] = g === "who" ? Number(chip.dataset.v) : chip.dataset.v; this.draw() }
      if (tile && !tile.disabled) this.put(tile.dataset.t)
      if (act === "back" && this.past.length) { this.x = JSON.parse(this.past.pop()); this.draw(); this.onChange?.(this.x) }
      if (act === "riichi") this.change((x) => { const r = x.river[this.who], on = r.at(-1).endsWith("r"); x.river[this.who] = r.map((t, i) => bare(t) + (!on && i === r.length - 1 ? "r" : "")) })
    }
    this.el.onchange = (e) => { const k = e.target.dataset.s; if (k) this.change((x) => (x[k] = k === "seat" ? Number(e.target.value) : e.target.value)) }
    this.draw()
  }
  // 桌上手牌是理过的，点中的那张要对回摆放的顺序
  where(i) { const t = this.table.tiles[i]; return i === this.table.tiles.length - 1 ? this.x.hand.lastIndexOf(t) : this.x.hand.indexOf(t) }
  change(f) {
    this.past.push(JSON.stringify(this.x))
    f(this.x)
    if (this.x.cut && !this.x.hand.includes(this.x.cut)) this.x.cut = null
    this.draw()
    this.onChange?.(this.x)
  }
  all() { const x = this.x; return [...x.hand, ...x.dora, ...x.river.flat().map(bare), ...x.melds.flat().flatMap((m) => m.tiles)] }
  room() { return 14 - 3 * this.x.melds[0].length - this.x.hand.length }
  // 这张牌现在还能不能放：一种牌最多四张，赤五各一张
  can(t) {
    const { x, to, how, who } = this, used = this.all(), n = (k) => used.filter((a) => kindOf(a) === k).length, k = kindOf(t), red = t[0] === "0"
    if (to === "cut") return !this.room() && x.hand.includes(t)
    if (n(k) >= 4 || (red && used.includes(t))) return false
    if (to === "hand") return this.room() > 0
    if (to === "dora") return x.dora.length < 5
    if (to === "river") return x.river[who].length < 24
    if (red || x.melds[who].length >= 4 || (who === 0 && this.room() < 2)) return false
    return how === "chi" ? k < 27 && k % 9 < 7 && n(k + 1) < 4 && n(k + 2) < 4 : n(k) <= (how === "pon" ? 1 : 0)
  }
  put(t) {
    if (!this.can(t)) return
    const { to, who, how } = this, k = kindOf(t)
    this.change((x) => {
      if (to === "cut") x.cut = x.cut === t ? null : t
      else if (to === "hand") x.hand.push(t)
      else if (to === "dora") x.dora.push(t)
      else if (to === "river") x.river[who].push(t)
      else x.melds[who].push({ type: how, from: 3, tiles: (how === "chi" ? [0, 1, 2] : how === "pon" ? [0, 0, 0] : [0, 0, 0, 0]).map((d) => tileOf(k + d)) })
    })
  }
  say() {
    const { x, to, who, how } = this, n = x.hand.length, need = 13 - 3 * x.melds[0].length
    if (to === "hand") return n < need ? `还差 ${need - n} 张。点手牌里的牌，可以拿掉。` : n === need ? "够了。轮到自己打的话，再放刚摸到的那张。" : "齐了。再选「打出的那张」，好和别的打法比。"
    if (to === "dora") return "放翻开的那张指示牌。"
    if (to === "river") return `${WHO[who]}打过的牌，从第一张开始按顺序点。`
    if (to === "meld") return how === "chi" ? "点顺子里最小的那张。" : `点一张，就摆成${HOW[how]}。`
    return n > need ? "当时打了哪张？" : "手牌要先放满，再选打出的那张。"
  }
  draw() {
    const { x, el } = this, p = pack(x) ?? { hand: "", dora: x.dora.join(""), river: x.river.map((r) => r.join(" ")), melds: x.melds, round: x.round, seat: x.seat }
    // 手机上摆手牌时不画桌子，牌和下面的选牌区都在一屏里
    const s = look(p)
    if (NARROW.matches && this.to !== "river" && this.to !== "meld") s.view = "hand"
    this.table.set(s).open("pick", { hint: "，再按一次拿掉" })
    if (x.cut) { const i = this.table.tiles.lastIndexOf(x.cut); if (i >= 0) this.table.mark({ [i]: "warn" }) }
    for (const g of ["to", "who", "how"]) el.querySelectorAll(`[data-g=${g}] .chip-btn`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(this[g]))))
    el.querySelector("[data-g=who]").hidden = this.to !== "river" && this.to !== "meld"
    el.querySelector("[data-g=how]").hidden = this.to !== "meld"
    el.querySelector("[data-a=riichi]").hidden = this.to !== "river" || !x.river[this.who].length
    el.querySelector("[data-a=back]").disabled = !this.past.length
    for (const b of el.querySelectorAll(".palette .tile")) b.disabled = !this.can(b.dataset.t)
    el.querySelector("[data-s=round]").value = x.round
    el.querySelector("[data-s=seat]").value = x.seat
    el.querySelector(".editor-say").textContent = this.say()
  }
}
