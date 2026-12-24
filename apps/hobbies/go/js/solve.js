// 局部搜索：在划定的范围里，把双方的下法都搜一遍。死活、吃子、连接的答案都由它确认，不靠印象。
//
// 一道题写成 { size, black, white, turn, area, goal, target | link, escape, depth }：
//   goal   kill 杀掉 target   live 让 target 活   link 把 link 里的两颗子连成一块   cut 不让它们连上
//   area   只在这些点里下，写成 "A1-E4" 或点的列表；范围外的空点只算气，没人会去填
//   escape 目标的气到了这个数，就算逃掉了（在开阔的地方吃子时才用）
//   depth  想做成这件事的一方最多下几手
//   budget 最多看多少个局面，超过就放弃（找题时用）
import { BLACK, WHITE, neighbors, newGame, other, play, toIndex, toName } from "./rules.js"

const tables = {}
const around = (size) => (tables[size] ??= Array.from({ length: size * size }, (_, i) => neighbors(i, size)))

export function pointsIn(area, size) {
  if (Array.isArray(area)) return area.flatMap((a) => pointsIn(a, size))
  const [a, b = a] = area.split("-").map((n) => toIndex(n, size))
  const [x0, x1] = [a % size, b % size].sort((p, q) => p - q), [y0, y1] = [Math.floor(a / size), Math.floor(b / size)].sort((p, q) => p - q)
  const out = []
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push(y * size + x)
  return out
}

export class Reader {
  // seeker 想让事情发生：吃掉 targets 里的任意一颗，或者把 link 连起来；对方想拦住。
  // master 劫材无限多，不受打劫限制，用来分清「净」和「打劫」
  constructor({ size, area, targets, link, seeker, master, escape, budget }) {
    Object.assign(this, { nb: around(size), area, targets, link, seeker, master, escape, budget })
    this.memo = new Map()
    this.stamp = new Float64Array(size * size) // 记号一直往上编，整数型编到二十一亿就回头，会把气数错
    this.tick = 0
    this.ko = -1
  }
  load(grid, ko) {
    this.grid = Int8Array.from(grid)
    this.ko = ko
    // 会变的点：范围里的，加上所有棋子
    const cells = new Set(this.area)
    this.grid.forEach((c, i) => c && cells.add(i))
    const now = [...cells].sort((a, b) => a - b), id = now.join()
    if (id !== this.id) (this.id = id), (this.cells = now)
  }
  chain(i, stop = 99) { // 一块棋的子和气，气数到 stop 就停
    const { grid, nb, stamp } = this, t = ++this.tick, c = grid[i], stones = [i], air = []
    stamp[i] = t
    for (let k = 0; k < stones.length; k++)
      for (const n of nb[stones[k]]) {
        if (stamp[n] === t) continue
        if (grid[n] === 0) { stamp[n] = t; air.push(n); if (air.length >= stop) return { stones, air } }
        else if (grid[n] === c) (stamp[n] = t), stones.push(n)
      }
    return { stones, air }
  }
  play(i, c) {
    const { grid, nb } = this
    if (grid[i]) return null
    grid[i] = c
    let took = null
    for (const n of nb[i]) if (grid[n] === 3 - c) {
      const g = this.chain(n, 1)
      if (!g.air.length) { took ??= []; for (const s of g.stones) (grid[s] = 0), took.push(s) }
    }
    if (!took && !this.chain(i, 1).air.length) { grid[i] = 0; return null }
    const u = { i, c, took, ko: this.ko }
    this.ko = took?.length === 1 && nb[i].every((n) => n === took[0] || grid[n] === 3 - c) ? took[0] : -1
    return u
  }
  undo({ i, c, took, ko }) {
    this.grid[i] = 0
    if (took) for (const s of took) this.grid[s] = 3 - c
    this.ko = ko
  }
  key(side) {
    let s = "", v = 0, k = 0
    for (const i of this.cells) { v = v * 3 + this.grid[i]; if (++k % 9 === 0) (s += String.fromCharCode(v)), (v = 0) }
    return s + String.fromCharCode(v, side === this.master ? 1 : this.ko + 2, side)
  }
  // 1 已经发生，-1 不可能再发生，0 还没定
  event() {
    const { grid, link, targets, seeker } = this
    if (link) {
      if (grid[link[0]] !== seeker || grid[link[1]] !== seeker) return -1
      return this.chain(link[0]).stones.includes(link[1]) ? 1 : 0
    }
    for (const t of targets) if (grid[t] !== 3 - seeker) return 1
    return 0
  }
  seek(n, side) {
    const e = this.event()
    if (e) return e > 0
    if (n < 1) return false
    let need = 0 // 目标还有几口气，就至少还要几手；要连起来，中间隔着几个点也至少要几手
    if (this.link) { if (!this.near(n)) return false } else {
      need = Math.min(...this.targets.map((t) => this.chain(t, n + 1).air.length))
      if (need > Math.min(n, this.escape - 1)) return false
    }
    const key = this.key(side), old = this.memo.get(key)
    if (old) { if (n >= old.won) return true; if (n <= old.lost) return false }
    if (--this.budget.left < 0) throw new Error("算不完")
    const m = old ?? { won: Infinity, lost: 0 }
    if (!old) {
      this.memo.set(key, m)
      // 开阔的地方谈不上做眼，只在封闭的范围里判断活棋
      if (!this.link && this.escape === Infinity && this.targets.every((t) => alive(this.grid, this.nb, t))) { m.lost = Infinity; return false }
    }
    const next = 3 - side, mine = side === this.seeker, left = mine ? n - 1 : n, ko = this.ko
    let ok = !mine
    if (!mine) { this.ko = -1; ok = this.seek(n, next); this.ko = ko }
    // 手数刚好等于气数时，每一手都得填在气上
    if (ok !== mine) for (const i of this.moves(side, m.best, mine && need === n)) {
      if (i === ko && side !== this.master) continue
      const u = this.play(i, side)
      if (!u) continue
      const r = this.seek(left, next)
      this.undo(u)
      if (r === mine) { ok = mine; m.best = i; break }
    }
    if (ok) m.won = Math.min(m.won, n)
    else m.lost = Math.max(m.lost, n)
    return ok
  }
  // 就算对方一手都不拦，n 手之内连得上吗：空点要一手；对方的子要先提掉，气太多的过不去
  near(n) {
    const { grid, nb, seeker: c } = this, cost = new Map([[this.link[0], 0]]), end = this.link[1], solid = new Map()
    const thick = (i) => { if (!solid.has(i)) { const a = this.chain(i, n), v = a.air.length >= n; for (const s of a.stones) solid.set(s, v) } return solid.get(i) }
    for (let d = 0, now = [this.link[0]]; d <= n && now.length; d++) {
      const later = []
      for (let k = 0; k < now.length; k++) {
        if (cost.get(now[k]) !== d) continue
        for (const m of nb[now[k]]) {
          const v = grid[m], w = d + (v === c ? 0 : 1)
          if (w > n || (cost.get(m) ?? 99) <= w || (v === 3 - c && thick(m))) continue
          if (m === end) return true
          cost.set(m, w); (w === d ? now : later).push(m)
        }
      }
      now = later
    }
    return false
  }
  moves(side, best, tight) {
    const { grid } = this, out = new Set()
    if (best !== undefined && !grid[best] && !tight) out.add(best)
    if (this.targets) for (const t of this.targets) for (const i of this.chain(t).air) if (this.area.has(i)) out.add(i)
    if (!tight) for (const i of this.area) if (!grid[i]) out.add(i)
    return out
  }
}

// 已经做好的眼：对方连下多少手都破不掉的那几块空地。还没活就是空的
export const eyesOf = (grid, size, t) => alive(grid, around(size), t) || []

// 不管对方连下多少手都吃不掉的活棋（Benson 判定）。活就返回它的几块眼，没活返回 false
export function alive(grid, nb, t) {
  const c = grid[t], len = grid.length, id = new Int16Array(len).fill(-1), chains = [], regions = []
  for (let i = 0; i < len; i++) {
    if (grid[i] !== c || id[i] >= 0) continue
    const q = [i]; id[i] = chains.length
    for (let k = 0; k < q.length; k++) for (const n of nb[q[k]]) if (grid[n] === c && id[n] < 0) (id[n] = id[i]), q.push(n)
    chains.push(true)
  }
  const seen = new Uint8Array(len)
  for (let i = 0; i < len; i++) {
    if (grid[i] === c || seen[i]) continue
    const q = [i], touch = new Set(); let vital = null
    seen[i] = 1
    for (let k = 0; k < q.length; k++) {
      const by = new Set()
      for (const n of nb[q[k]]) if (grid[n] === c) by.add(id[n]), touch.add(id[n]); else if (!seen[n]) (seen[n] = 1), q.push(n)
      if (!grid[q[k]]) vital = vital ? new Set([...vital].filter((x) => by.has(x))) : by
    }
    if (vital?.size) regions.push({ touch, vital, ok: true, cells: q })
  }
  for (let changed = true; changed;) {
    changed = false
    chains.forEach((a, x) => { if (a && regions.filter((r) => r.ok && r.vital.has(x)).length < 2) (chains[x] = false), (changed = true) })
    for (const r of regions) if (r.ok && [...r.touch].some((x) => !chains[x])) (r.ok = false), (changed = true)
  }
  return chains[id[t]] && regions.filter((r) => r.ok && r.vital.has(id[t])).map((r) => r.cells.filter((i) => !grid[i]))
}

// 征子：追的一方每手都打吃，逃的一方只能长出去或者反提。只看这两种手，所以能一直看到棋盘另一头。
// 追得到就返回整条手顺，追不到返回 null。来回提子绕起圈来没有尽头，追了 160 手还没完就算追不到
export class Ladder extends Reader {
  constructor(grid, size) { super({ size, area: new Set(), budget: { left: 20000 } }); this.load(grid, -1) }
  // 轮到追的一方
  hunt(t, deep = 0) {
    const side = 3 - this.grid[t], { air } = this.chain(t, 3)
    if (air.length > 2 || deep > 160 || --this.budget.left < 0) return null
    for (const i of air) {
      if (i === this.ko) continue
      const u = this.play(i, side)
      if (!u) continue
      const line = air.length === 1 ? [] : this.run(t, deep + 1)
      this.undo(u)
      if (line) return [i, ...line]
    }
    return null
  }
  // 轮到逃的一方，只剩一口气。逃得掉返回 null，逃不掉返回撑得最久的手顺
  run(t, deep = 0) {
    const c = this.grid[t], g = this.chain(t), tries = new Set(g.air)
    for (const s of g.stones) for (const n of this.nb[s]) if (this.grid[n] === 3 - c) { const h = this.chain(n, 2); if (h.air.length === 1) tries.add(h.air[0]) }
    let most = null
    for (const i of tries) {
      if (i === this.ko) continue
      const u = this.play(i, c)
      if (!u) continue
      const line = this.hunt(t, deep + 1)
      this.undo(u)
      if (!line) return null
      if (!most || line.length + 1 > most.length) most = [i, ...line]
    }
    return most ?? [null, ...g.air] // 一步也动不了：停一手，下一手就被提掉
  }
  // 追的一方先下在 i，追得到吗
  from(i, t) {
    const u = this.play(i, 3 - this.grid[t])
    if (!u) return null
    const line = this.chain(t, 3).air.length === 1 ? this.run(t) : null
    this.undo(u)
    return line && [i, ...line]
  }
}

const SEEKS = { kill: true, link: true, live: false, cut: false }

export class Solver {
  constructor(p) {
    const size = p.size ?? 9
    let game = newGame(p)
    for (const n of p.lead ?? []) game = play(game, toIndex(n, size)).game // 开场已经下掉的几手
    this.size = size; this.grid = game.grid; this.user = game.turn; this.rival = other(game.turn)
    this.depth = p.depth ?? 20
    this.seeks = SEEKS[p.goal]
    this.area = new Set(pointsIn(p.area ?? p.region ?? `A1-${toName(size - 1, size)}`, size))
    const seeker = this.seeks ? this.user : this.rival
    const base = {
      size, area: this.area, seeker, escape: p.escape ?? Infinity, budget: { left: p.budget ?? Infinity },
      targets: p.link ? null : [p.target].flat().map((n) => toIndex(n, size)), link: p.link?.map((n) => toIndex(n, size)),
    }
    this.readers = [new Reader({ ...base, master: other(seeker) }), new Reader({ ...base, master: seeker })]
  }
  // 从开局下完 moves（null 是停一手），轮到的一方接着下，用户做得成吗
  result(moves = []) {
    const side = moves.length % 2 ? this.rival : this.user
    const seek = (k) => { const r = this.#at(moves, k); return r.seek(this.depth, side) }
    // 对方劫材无限多时也能做成，才算净；只有自己劫材无限多时能做成，是打劫
    if (this.seeks) return seek(0) ? "win" : seek(1) ? "ko" : "lose"
    return !seek(1) ? "win" : seek(0) ? "lose" : "ko"
  }
  #at(moves, k) {
    const r = this.readers[k]
    r.load(this.grid, -1)
    moves.forEach((m, n) => {
      if (m === null) return (r.ko = -1)
      if (!r.play(m, n % 2 ? this.rival : this.user)) throw new Error(`不能下在 ${toName(m, this.size)}`)
    })
    return r
  }
  over(moves) { return this.#at(moves, 0).event() !== 0 }
  // 这一方现在能下的点
  legal(moves) {
    const r = this.#at(moves, 0), side = moves.length % 2 ? this.rival : this.user, ko = r.ko
    return [...this.area].filter((i) => { if (i === ko) return false; const u = r.play(i, side); if (u) r.undo(u); return !!u })
  }
  // 事情最少还要几手做成；做不成就是 Infinity
  distance(moves) {
    const side = moves.length % 2 ? this.rival : this.user
    const r = this.#at(moves, 0)
    for (let n = 1; n <= this.depth; n++) if (r.seek(n, side)) return n
    return Infinity
  }
  // 用户已经做成的局面里，对方哪些手不能不理
  threats(moves) {
    if (this.over(moves)) return []
    return this.legal(moves).filter((m) => this.result([...moves, m, null]) !== "win")
  }
  // 对方拖得最久时，还要再算几步（对方一手、自己一手，每次加 2）
  steps(moves, max = 9) {
    if (max <= 0) return 0
    let most = 0
    for (const m of this.threats(moves)) {
      let least = Infinity
      for (const a of this.legal([...moves, m])) {
        if (this.result([...moves, m, a]) !== "win") continue
        least = Math.min(least, 2 + this.steps([...moves, m, a], Math.min(max, least) - 2))
        if (least === 2) break
      }
      most = Math.max(most, least)
      if (most >= max) break
    }
    return most
  }
  // 每个第一手的结果
  first() {
    return this.legal([]).map((i) => ({ move: toName(i, this.size), result: this.result([i]) }))
  }
}
