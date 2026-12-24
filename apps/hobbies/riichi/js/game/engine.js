// 一局牌的全部流程：摸、打、吃、碰、杠、立直、和、流局、算点。不碰界面，也不替谁做决定。
// 轮到谁做决定写在 wants 里；把决定交给 reply，牌局就往前走一步。
// 玩家用 0 到 3 表示，0 是起家；第几局的庄家就是第几位玩家。
import { rng } from "../rules/random.js"
import { judge } from "../rules/score.js"
import { rawShanten, waits } from "../rules/shape.js"
import { countOf, isEdge, kindOf, tileOf } from "../rules/tiles.js"

const SUITS = "mpsz", upTo = (n, unit) => Math.ceil(n / unit) * unit
const isRed = (t) => t[0] === "0"

// ---------- 牌山 ----------
export function fullSet(rules) {
  const all = []
  for (let k = 0; k < 34; k++) for (let i = 0; i < 4; i++) all.push(!i && rules.red && k < 27 && k % 9 === 4 ? `0${SUITS[Math.floor(k / 9)]}` : tileOf(k))
  return all
}
// 136 张：四家各 13 张、能摸的 70 张，剩下 14 张是岭上牌和宝牌指示牌
export function dealDeck(seed, rules) {
  const all = rng(seed).shuffle(fullSet(rules))
  return { hands: [0, 1, 2, 3].map((p) => all.slice(p * 13, p * 13 + 13)), live: all.slice(52, 122), rinshan: all.slice(122, 126), dora: all.slice(126, 131), ura: all.slice(131, 136) }
}

// ---------- 记录 ----------
// 每个决定存成一小段文字，例如 "0d5m"。d 手切 e 摸切 r 手切立直 s 摸切立直 z 自摸 9 九种九牌 k 暗杠 a 加杠；c 吃 p 碰 m 明杠 w 荣和
export function encode(p, a) {
  if (a.type === "discard") return `${p}${a.riichi ? (a.drawn ? "s" : "r") : a.drawn ? "e" : "d"}${a.t}`
  if (a.type === "chi" || a.type === "pon") return `${p}${a.type[0]}${a.use.join("")}`
  return `${p}${{ tsumo: "z", nine: "9", ankan: "k", add: "a", kan: "m", ron: "w" }[a.type]}${a.t ?? ""}`
}
export function decode(text) {
  const p = Number(text[0]), c = text[1], t = text.slice(2)
  if ("ders".includes(c)) return { p, type: "discard", t, drawn: c === "e" || c === "s", riichi: c === "r" || c === "s" }
  if (c === "c" || c === "p") return { p, type: c === "c" ? "chi" : "pon", use: [t.slice(0, 2), t.slice(2)] }
  return { p, type: { z: "tsumo", 9: "nine", k: "ankan", a: "add", m: "kan", w: "ron" }[c], ...(t ? { t } : {}) }
}
const isClaim = (text) => text !== undefined && "cpmw".includes(text[1])

export class Round {
  // setup：{ seed, wind 场风, kyoku 第几局, honba, sticks, scores }
  constructor(setup, rules, deck = dealDeck(setup.seed, rules)) {
    Object.assign(this, { setup, rules, dealer: setup.kyoku, scores: setup.scores.slice(), sticks: setup.sticks ?? 0, honba: setup.honba ?? 0, actions: [], events: [], wants: [], over: null })
    this.deck = deck
    this.live = deck.live.slice()
    this.kans = 0
    this.flips = 0 // 明杠以后还没翻开的指示牌
    this.shown = 1
    this.quiet = true // 还没有人鸣过牌
    this.banned = null // 食替：刚吃碰完不能打的牌
    this.seats = deck.hands.map((hand) => ({ hand: hand.slice(), drawn: null, melds: [], river: [], riichi: 0, riichiAt: -1, ippatsu: false, missTurn: [], missRiichi: [], safe: [], pao: null, w: null }))
    this.turn = this.dealer
    this.draw(this.dealer)
  }
  get left() { return this.live.length }
  get dora() { return this.deck.dora.slice(0, this.shown) }
  windOf(p) { return (p - this.dealer + 4) % 4 }
  log(e) { this.events.push(e) }

  // ---------- 摸牌 ----------
  draw(p, rinshan = false) {
    const s = this.seats[p]
    this.turn = p
    this.rinshan = rinshan
    s.drawn = rinshan ? this.deck.rinshan[this.kans - 1] : this.live.shift()
    if (rinshan) this.live.pop() // 岭上摸走一张，牌山最后一张补过去
    s.missTurn = []
    this.banned = null
    this.log({ type: "draw", p, rinshan })
    this.wants = [this.turnOptions(p)]
  }
  waitsOf(p) {
    const s = this.seats[p]
    if (s.w) return s.w
    const c = countOf(s.hand), held = c.slice()
    for (const m of s.melds) for (const t of m.tiles) held[kindOf(t)]++
    return (s.w = waits(c, s.melds.length, held))
  }
  closed(p) { return this.seats[p].melds.every((m) => m.type === "ankan") }
  context(p, more) {
    const s = this.seats[p]
    return { seat: this.windOf(p), round: this.setup.wind, riichi: s.riichi, ippatsu: s.ippatsu, dora: this.dora, ura: s.riichi ? this.deck.ura.slice(0, this.shown) : [], ...more }
  }
  // ura 为真才翻里宝牌：问「要不要和」的时候谁也不知道它是什么，真的和了再算进去
  judgeWin(p, t, more, ura) {
    const s = this.seats[p], at = this.context(p, more)
    if (!ura) at.ura = []
    return judge({ tiles: [...s.hand, t], melds: s.melds, win: t }, at, this.rules)
  }
  drawnWin(p, ura) { const s = this.seats[p]; return this.judgeWin(p, s.drawn, { tsumo: true, rinshan: this.rinshan, last: !this.left && !this.rinshan, first: this.quiet && !s.river.length }, ura) }
  calledWin(p, t, how, ura) { return this.judgeWin(p, t, { tsumo: false, chankan: how !== "discard", last: how === "discard" && !this.left }, ura) }
  turnOptions(p) {
    const s = this.seats[p], o = { p, kind: "turn", discard: [], riichi: [], ankan: [], add: [], tsumo: null, nine: false, why: {} }
    const tiles = s.drawn ? [...s.hand, s.drawn] : s.hand
    o.discard = s.riichi ? [s.drawn] : [...new Set(tiles.filter((t) => !this.banned?.includes(kindOf(t))))]
    if (!s.drawn) return o
    const d = kindOf(s.drawn)
    if (this.waitsOf(p).includes(d)) {
      const r = this.drawnWin(p)
      r.ok ? (o.tsumo = r) : (o.why.tsumo = "没有役")
    }
    const c = countOf(tiles)
    // 立直
    if (!s.riichi && this.closed(p)) {
      const kinds = this.riichiKinds(p, c)
      if (kinds.length) {
        if (this.scores[p] < 1000) o.why.riichi = "点数不够 1000"
        else if (this.left < this.rules.riichiNeeds) o.why.riichi = `牌山不到 ${this.rules.riichiNeeds} 张`
        else o.riichi = kinds
      }
    }
    // 杠：牌山要还有牌，全场最多四次
    if (this.left && this.kans < 4) {
      if (s.riichi) { if (s.hand.filter((t) => kindOf(t) === d).length === 3 && this.kanKeeps(p, d)) o.ankan = [d] }
      else {
        c.forEach((n, k) => { if (n === 4) o.ankan.push(k) })
        for (const m of s.melds) if (m.type === "pon" && c[kindOf(m.tiles[0])]) o.add.push(kindOf(m.tiles[0]))
      }
    }
    if (this.rules.abort.nine && this.quiet && !s.river.length) o.nine = c.filter((n, k) => n && isEdge(k)).length > 8
    return o
  }
  riichiKinds(p, c) {
    const s = this.seats[p], n = s.melds.length, out = []
    if (rawShanten(c, n) > 0) return out
    const held = c.slice()
    for (const m of s.melds) for (const t of m.tiles) held[kindOf(t)]++
    for (let k = 0; k < 34; k++) if (c[k]) {
      c[k]--, held[k]--
      if (waits(c, n, held).length) out.push(k)
      c[k]++, held[k]++
    }
    return out
  }
  // 立直后的暗杠：听的牌不能变
  kanKeeps(p, k) {
    const s = this.seats[p], c = countOf(s.hand.filter((t) => kindOf(t) !== k)), held = countOf(s.hand)
    for (const m of s.melds) for (const t of m.tiles) held[kindOf(t)]++
    held[k] = 4
    const now = waits(c, s.melds.length + 1, held), was = this.waitsOf(p)
    return now.length === was.length && now.every((x, i) => x === was[i])
  }

  // ---------- 别人打出一张牌，能做什么 ----------
  // how：discard 打出、add 加杠、ankan 暗杠
  claimOptions(p, t, from, how) {
    const s = this.seats[p], k = kindOf(t), o = { p, kind: "claim", t, from, how, ron: null, pon: [], chi: [], kan: false, why: {} }
    const w = this.waitsOf(p)
    if (w.includes(k)) {
      const own = s.river.map((x) => kindOf(x.t)), hit = (list) => w.filter((x) => list.includes(x))
      const bad = [["自己打过", own], ["立直后放过", s.missRiichi], ["同一巡放过", s.missTurn]].map(([why, list]) => [why, hit(list)]).find(([, x]) => x.length)
      const r = this.calledWin(p, t, how)
      if (how === "ankan" && !(this.rules.robClosedKan && r.form === "orphans")) return o
      if (bad) o.why.ron = `振听，${bad[0]}`, (o.why.kinds = bad[1])
      else r.ok ? (o.ron = r) : (o.why.ron = "没有役")
    }
    if (how !== "discard" || s.riichi || !this.left) return o
    const mine = s.hand.filter((x) => kindOf(x) === k), rest = (use) => {
      const h = s.hand.slice()
      for (const u of use) h.splice(h.indexOf(u), 1)
      return h
    }
    if (mine.length > 1) {
      for (const use of pairsFrom(mine)) if (rest(use).some((x) => this.rules.swapCall || kindOf(x) !== k)) o.pon.push(use)
      if (mine.length === 3 && this.kans < 4) o.kan = true
    }
    if (k < 27 && p === (from + 1) % 4) for (const [a, b] of [[-2, -1], [-1, 1], [1, 2]]) {
      const n = k % 9
      if (n + a < 0 || n + b > 8) continue
      const as = uniq(s.hand.filter((x) => kindOf(x) === k + a)), bs = uniq(s.hand.filter((x) => kindOf(x) === k + b))
      const ban = this.swapBan("chi", k, [k + a, k + b])
      for (const x of as) for (const y of bs) if (rest([x, y]).some((z) => !ban.includes(kindOf(z)))) o.chi.push([x, y])
    }
    return o
  }
  // 食替：刚鸣进来的同一张，还有能放在同一处的另一头
  swapBan(type, k, use = []) {
    if (this.rules.swapCall) return []
    if (type === "pon") return [k]
    const [a, b] = use, out = [k]
    if (a === k + 1 && b === k + 2 && k % 9 < 6) out.push(k + 3)
    if (a === k - 2 && b === k - 1 && k % 9 > 2) out.push(k - 3)
    return out
  }

  // ---------- 做决定 ----------
  // answers：{ 玩家: 动作 }。没写到的人算放过
  reply(answers) {
    if (this.over) return this
    const [first] = this.wants
    if (first.kind === "turn") this.act(first.p, answers[first.p], first)
    else this.settleClaims(answers)
    return this
  }
  act(p, a, o) {
    const s = this.seats[p]
    if (a.type === "tsumo") {
      if (!o.tsumo) throw new Error("现在不能自摸")
      this.actions.push(encode(p, a))
      return this.win([{ p, from: null, t: s.drawn, r: this.drawnWin(p, true) }])
    }
    if (a.type === "nine") {
      if (!o.nine) throw new Error("现在不能宣布九种九牌")
      this.actions.push(encode(p, a))
      return this.stop("九种九牌", [p])
    }
    if (a.type === "ankan" || a.type === "add") {
      const k = kindOf(a.t)
      if (!o[a.type].includes(k)) throw new Error(`现在不能杠 ${a.t}`)
      this.actions.push(encode(p, a))
      return this.ownKan(p, a.type, k)
    }
    const drawn = !!a.drawn && s.drawn === a.t, i = drawn ? -1 : s.hand.indexOf(a.t)
    if ((!drawn && i < 0) || !o.discard.includes(a.t) || (s.riichi && !drawn) || (a.riichi && !o.riichi.includes(kindOf(a.t)))) throw new Error(`现在不能打 ${a.t}`)
    this.actions.push(encode(p, { ...a, drawn }))
    if (!drawn) s.hand.splice(i, 1), s.drawn && s.hand.push(s.drawn)
    s.drawn = null
    s.w = null
    s.ippatsu = false
    const declare = !!a.riichi
    if (declare) (s.riichi = this.quiet && !s.river.length ? 2 : 1), (s.riichiAt = s.river.length), (s.ippatsu = true)
    s.river.push({ t: a.t, drop: drawn, riichi: declare, gone: false })
    this.log({ type: "discard", p, t: a.t, drop: drawn, riichi: declare })
    while (this.flips) this.flip()
    this.offer(p, a.t, "discard", declare)
  }
  flip() {
    this.flips = Math.max(0, this.flips - 1)
    if (!this.rules.kanDora) return
    this.shown++
    this.log({ type: "dora", t: this.deck.dora[this.shown - 1] })
  }
  // 问另外三家要不要；没人能要就直接往下走
  offer(from, t, how, declare = false) {
    this.pending = { from, t, how, declare }
    this.all = [1, 2, 3].map((i) => this.claimOptions((from + i) % 4, t, from, how))
    const real = this.all.filter((o) => o.ron || o.pon.length || o.chi.length || o.kan)
    // 牌形凑齐却不能和的人也要告诉一声原因
    this.wants = real
    if (!real.length) this.settleClaims({})
  }
  settleClaims(answers) {
    const { from, t, how, declare } = this.pending, k = kindOf(t), pick = (type) => this.wants.filter((o) => answers[o.p]?.type === type && (type === "ron" ? o.ron : true))
    const rons = pick("ron")
    for (const o of rons) this.actions.push(encode(o.p, { type: "ron" }))
    if (rons.length === 3 && !this.rules.tripleRon) return this.stop("三家和", rons.map((o) => o.p))
    if (rons.length) {
      // 立直的那张牌被和，立直不成立，不用放点棒
      if (declare) (this.seats[from].riichi = 0), (this.seats[from].ippatsu = false)
      return this.win(rons.map((o) => ({ p: o.p, from, t, r: this.calledWin(o.p, t, how, true) })))
    }
    // 放过了能和的牌：同巡振听；立直的人从此只能自摸
    for (const o of this.all) if (this.waitsOf(o.p).includes(k) && (how !== "ankan" || o.ron)) {
      const s = this.seats[o.p]
      ;(s.riichi ? s.missRiichi : s.missTurn).push(k)
    }
    for (const o of this.all) this.seats[o.p].safe.push(k)
    if (how !== "discard") return this.afterKan(from, how, k)
    if (declare) {
      this.scores[from] -= 1000
      this.sticks++
      this.log({ type: "riichi", p: from })
      if (this.rules.abort.riichi && this.seats.every((s) => s.riichi)) return this.stop("四家立直", [0, 1, 2, 3])
    }
    if (this.quiet && this.rules.abort.winds && this.seats.every((s) => s.river.length === 1)) {
      const [a, ...rest] = this.seats.map((s) => kindOf(s.river[0].t))
      if (a >= 27 && a < 31 && rest.every((x) => x === a)) return this.stop("四风连打", [])
    }
    if (this.kans === 4 && this.rules.abort.kans && !this.seats.some((s) => s.melds.filter((m) => m.type !== "chi" && m.type !== "pon").length === 4)) return this.stop("四杠散了", [])
    const [call] = [...pick("kan"), ...pick("pon"), ...pick("chi")]
    if (call) return this.call(call.p, answers[call.p], from, t)
    if (!this.left) return this.exhaust()
    this.draw((from + 1) % 4)
  }
  call(p, a, from, t) {
    const s = this.seats[p], k = kindOf(t), o = this.wants.find((x) => x.p === p)
    const use = a.type === "kan" ? s.hand.filter((x) => kindOf(x) === k) : a.use
    if (a.type === "kan" ? !o.kan : !o[a.type].some((u) => u.join() === use.join())) throw new Error("不能这样鸣")
    this.actions.push(encode(p, a.type === "kan" ? { type: "kan" } : a))
    for (const u of use) s.hand.splice(s.hand.indexOf(u), 1)
    s.w = null
    s.melds.push({ type: a.type, tiles: [t, ...use], from: (from - p + 4) % 4 })
    this.seats[from].river.at(-1).gone = true
    this.interrupt()
    this.checkPao(p, k, from)
    this.log({ type: "call", p, how: a.type, t, from })
    this.turn = p
    if (a.type === "kan") return this.kans++, this.flips++, this.draw(p, true)
    s.drawn = null
    this.rinshan = false
    this.banned = this.swapBan(a.type, k, use.map(kindOf))
    this.wants = [this.turnOptions(p)]
  }
  // 有人鸣牌：一发、双立直、天和地和、四风连打都断了
  interrupt() {
    this.quiet = false
    for (const s of this.seats) s.ippatsu = false
  }
  // 包牌：谁喂出第三组三元牌或第四组风牌
  checkPao(p, k, from) {
    const kinds = this.seats[p].melds.filter((m) => m.type !== "chi" && kindOf(m.tiles[0]) >= 27).map((m) => kindOf(m.tiles[0]))
    if (k >= 31 && kinds.filter((x) => x >= 31).length === 3) this.seats[p].pao = { who: from, name: "大三元" }
    if (k >= 27 && k < 31 && kinds.filter((x) => x < 31).length === 4) this.seats[p].pao = { who: from, name: "大四喜" }
  }
  ownKan(p, type, k) {
    const s = this.seats[p]
    if (s.drawn) s.hand.push(s.drawn), (s.drawn = null)
    const mine = s.hand.filter((t) => kindOf(t) === k)
    s.hand = s.hand.filter((t) => kindOf(t) !== k)
    s.w = null
    if (type === "ankan") s.melds.push({ type, tiles: mine, from: 0 })
    else {
      const m = s.melds.find((x) => x.type === "pon" && kindOf(x.tiles[0]) === k)
      ;(m.type = "add"), (m.tiles = [...m.tiles, mine[0]])
    }
    this.log({ type: "kan", p, how: type, t: mine[0] })
    this.offer(p, mine[0], type)
  }
  // 没有人抢杠，杠才算完成
  afterKan(p, type) {
    this.interrupt()
    while (this.flips) this.flip()
    this.kans++
    if (type === "ankan") this.flips++, this.flip()
    else this.flips++
    this.draw(p, true)
  }

  // ---------- 结束 ----------
  win(list) {
    const delta = [0, 0, 0, 0], wins = []
    list.forEach(({ p, from, t, r }, i) => {
      const s = this.seats[p], first = i === 0, honba = first ? this.honba : 0, pot = first ? this.sticks * 1000 : 0, pay = this.pay(p, from, r, honba)
      pay.forEach((n, q) => (delta[q] += n))
      delta[p] += pot
      wins.push({ p, from, t, r, honba, pot, pay, tiles: s.hand.slice(), melds: s.melds, riichi: s.riichi, ura: s.riichi && this.rules.ura ? this.deck.ura.slice(0, this.shown) : [] })
    })
    this.end({ type: "win", wins, delta, stay: wins.some((w) => w.p === this.dealer), sticks: 0 })
  }
  // 每家付多少。包牌：自摸由包的人全付，荣和时两个人各付一半
  pay(p, from, r, honba) {
    const out = [0, 0, 0, 0], dealer = p === this.dealer, pao = this.seats[p].pao
    const move = (q, n) => ((out[q] -= n), (out[p] += n))
    const split = (base) => { for (let q = 0; q < 4; q++) if (q !== p) move(q, upTo(base * (dealer || q === this.dealer ? 2 : 1), 100)) }
    const whole = (base) => upTo(base * (dealer ? 6 : 4), 100)
    const own = pao && r.times ? (r.yaku.find((y) => y.name === pao.name)?.times ?? 0) : 0
    if (own) {
      const all = this.rules.paoCombined ? r.times : own, rest = r.times - all
      if (from === null) {
        move(pao.who, whole(8000 * all) + honba * 300)
        if (rest) split(8000 * rest)
      } else {
        move(pao.who, whole(8000 * all) / 2)
        move(from, whole(8000 * all) / 2 + (rest ? whole(8000 * rest) : 0) + honba * 300)
      }
      return out
    }
    if (from === null) {
      split(r.pay.base)
      for (let q = 0; q < 4; q++) if (q !== p) move(q, honba * 100)
    } else move(from, whole(r.pay.base) + honba * 300)
    return out
  }
  tenpai(p) {
    return this.rules.ownFourIsNoten ? this.waitsOf(p).length > 0 : rawShanten(countOf(this.seats[p].hand), this.seats[p].melds.length) === 0
  }
  exhaust() {
    const ready = [0, 1, 2, 3].map((p) => this.tenpai(p)), delta = [0, 0, 0, 0]
    const all = this.rules.nagashi ? [0, 1, 2, 3].filter((p) => this.seats[p].river.length && this.seats[p].river.every((x) => !x.gone && isEdge(kindOf(x.t)))) : []
    if (all.length) for (const p of all) for (let q = 0; q < 4; q++) if (q !== p) {
      const n = p === this.dealer || q === this.dealer ? 4000 : 2000
      ;(delta[q] -= n), (delta[p] += n)
    }
    const n = ready.filter(Boolean).length
    if (!all.length && n && n < 4) ready.forEach((yes, p) => (delta[p] += yes ? 3000 / n : -3000 / (4 - n)))
    this.end({ type: "draw", reason: all.length ? "流局满贯" : "荒牌流局", ready, nagashi: all, delta, stay: ready[this.dealer], sticks: this.sticks })
  }
  // 途中流局：点数不动，庄家连庄
  stop(reason, who) { this.end({ type: "draw", reason, who, abort: true, delta: [0, 0, 0, 0], stay: true, sticks: this.sticks }) }
  end(over) {
    over.before = this.scores.slice()
    this.scores = this.scores.map((n, p) => n + over.delta[p])
    this.over = { ...over, scores: this.scores.slice() }
    this.sticks = over.sticks
    this.wants = []
    this.log({ type: "end" })
  }

  clone() {
    const r = Object.create(Round.prototype)
    Object.assign(r, this)
    r.scores = this.scores.slice()
    r.live = this.live.slice()
    r.actions = this.actions.slice()
    r.events = this.events.slice()
    r.deck = { ...this.deck, hands: this.deck.hands, rinshan: this.deck.rinshan.slice(), dora: this.deck.dora.slice(), ura: this.deck.ura.slice() }
    r.seats = this.seats.map((s) => ({ ...s, hand: s.hand.slice(), melds: s.melds.map((m) => ({ ...m, tiles: m.tiles.slice() })), river: s.river.map((x) => ({ ...x })), missTurn: s.missTurn.slice(), missRiichi: s.missRiichi.slice(), safe: s.safe.slice() }))
    return r
  }
}
const uniq = (list) => [...new Set(list)]
// 同一种牌里挑两张，赤五和普通五算不同的挑法
function pairsFrom(mine) {
  const red = mine.filter(isRed), plain = mine.filter((t) => !isRed(t)), out = []
  if (plain.length > 1) out.push([plain[0], plain[1]])
  if (red.length && plain.length) out.push([red[0], plain[0]])
  return out
}

// 按记录重放。upto 是走到第几个决定之前停下
// 大家都放过时，「要不要吃碰」和「接着摸牌打牌」是同一个序号：call 为真就停在前面那一刻，否则停在后面那一刻
export function replay(setup, rules, actions, upto = actions.length, deck, call = false) {
  const g = new Round(setup, rules, deck)
  let i = 0
  while (i < upto && !g.over) {
    if (g.wants[0].kind === "turn") { const a = decode(actions[i++]); g.reply({ [a.p]: a }); continue }
    const map = {}
    while (i < upto && isClaim(actions[i])) { const a = decode(actions[i++]); map[a.p] = a; if (a.type !== "ron") break }
    g.reply(map)
  }
  if (!call && !g.over && upto < actions.length && g.wants[0].kind === "claim" && !isClaim(actions[upto])) g.reply({})
  return g
}

// ---------- 整场 ----------
const lead = (scores) => scores.indexOf(Math.max(...scores)) // 同点时靠近起家的在前
// 这一局打完以后：{ setup } 接着打，或者 { end: 原因 }
export function nextRound(setup, over, rules, length = "east") {
  const { scores, stay } = over, last = length === "east" ? 3 : 7, at = setup.wind * 4 + setup.kyoku, top = Math.max(...scores), first = lead(scores)
  const honba = over.type === "draw" || stay ? (setup.honba ?? 0) + 1 : 0
  if (rules.bust && scores.some((n) => n < 0)) return { end: "有人点数低于 0" }
  const dealerStops = rules.lastDealerStops && stay && !over.abort && first === setup.kyoku && top >= rules.goal
  if (at >= last) {
    if (dealerStops) return { end: "庄家是第一名，打完了" }
    if (at > last && rules.extraEndsAtOnce && top >= rules.goal) return { end: `有人到了 ${rules.goal} 点` }
    if (!stay) {
      if (top >= rules.goal) return { end: at === last ? "最后一局打完了" : `有人到了 ${rules.goal} 点` }
      if (!rules.extra || at === last + 4) return { end: "延长也打完了" }
    }
  }
  const next = stay ? at : at + 1
  return { setup: { wind: Math.floor(next / 4), kyoku: next % 4, honba, sticks: over.sticks, scores: scores.slice(), seed: hashNext(setup.seed) } }
}
// 每一局的牌山都从上一局的种子算出来，存一个数就能重放整场
const hashNext = (seed) => { let x = Math.imul(seed ^ 0x9e3779b9, 2654435761) >>> 0; x ^= x >>> 15; return Math.imul(x, 2246822519) >>> 0 }

export function finals(scores, sticks, rules) {
  const last = scores.slice()
  if (rules.leftoverSticks === "first") last[lead(last)] += sticks * 1000
  const order = [0, 1, 2, 3].sort((a, b) => last[b] - last[a] || a - b), oka = ((rules.back - rules.start) * 4) / 1000
  const rank = order.reduce((o, p, i) => ((o[p] = i + 1), o), [])
  return { scores: last, order, rank, points: last.map((n, p) => Math.round(((n - rules.back) / 1000 + rules.uma[rank[p] - 1] + (rank[p] === 1 ? oka : 0)) * 10) / 10) }
}
export const firstSetup = (seed, rules) => ({ seed: seed >>> 0, wind: 0, kyoku: 0, honba: 0, sticks: 0, scores: [0, 1, 2, 3].map(() => rules.start) })
export const roundName = (s) => `${"东南西北"[s.wind]}${"一二三四"[s.kyoku]}局`
