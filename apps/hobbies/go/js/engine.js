// 电脑怎么算棋。只算棋，不碰界面；页面上在后台线程里跑（bot-worker.js）。
// 对局只用 9 路；复盘还要看 13 路和 19 路，所以每种大小各做一套，做过的留着。
const OUT = 3
export const random = (seed = 1) => {
  let s = seed >>> 0 || 1
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 }
}

function make(N) {
  // 棋盘四周多留一圈，9 路的下标就是 11 × 11；每块棋只记「伪气」，提子和打吃都能很快算出来。
  const W = N + 2, CELLS = W * W, Small = CELLS > 256 ? Uint16Array : Uint8Array
  const DIRS = [-W, 1, W, -1], DIAG = [-W - 1, -W + 1, W - 1, W + 1]
  const cell = (i) => (Math.floor(i / N) + 1) * W + (i % N) + 1 // 规则程序的下标 → 这里的下标
  const spot = (p) => (Math.floor(p / W) - 1) * N + (p % W) - 1
  const POINTS = Array.from({ length: N * N }, (_, i) => cell(i))
  const line = (p) => Math.min(p % W, Math.floor(p / W), W - 1 - (p % W), W - 1 - Math.floor(p / W)) // 第几线

  class Fast {
    constructor() {
      this.color = new Uint8Array(CELLS).fill(OUT)
      for (const p of POINTS) this.color[p] = 0
      this.head = new Small(CELLS); this.next = new Small(CELLS); this.size = new Small(CELLS)
      this.libs = new Int32Array(CELLS); this.sum = new Int32Array(CELLS); this.sq = new Int32Array(CELLS)
      this.empty = Small.from(POINTS); this.at = new Small(CELLS)
      POINTS.forEach((p, i) => (this.at[p] = i))
      this.n = N * N; this.ko = 0; this.last = 0; this.took = 0
    }
    copy(b) {
      this.color.set(b.color); this.head.set(b.head); this.next.set(b.next); this.size.set(b.size)
      this.libs.set(b.libs); this.sum.set(b.sum); this.sq.set(b.sq); this.empty.set(b.empty); this.at.set(b.at)
      this.n = b.n; this.ko = b.ko; this.last = b.last; this.took = b.took
      return this
    }
    atari(h) { return this.libs[h] * this.sq[h] === this.sum[h] * this.sum[h] } // 只剩一口气
    gap(h) { return this.sum[h] / this.libs[h] } // 那口气在哪里

    legal(p, c) {
      if (this.color[p] || p === this.ko) return false
      for (const d of DIRS) {
        const q = p + d, k = this.color[q]
        if (!k) return true
        if (k !== OUT && (k === c) !== this.atari(this.head[q])) return true
      }
      return false
    }
    eye(p, c) {
      for (const d of DIRS) { const k = this.color[p + d]; if (k !== c && k !== OUT) return false }
      let bad = 0, edge = 0
      for (const d of DIAG) { const k = this.color[p + d]; if (k === OUT) edge = 1; else if (k === 3 - c) bad++ }
      return bad + edge < 2
    }
    play(p, c) {
      const { color, head, next, size, libs, sum, sq } = this, o = 3 - c
      this.ko = 0; this.took = 0
      this.#drop(p)
      color[p] = c; head[p] = p; next[p] = p; size[p] = 1
      let l = 0, s = 0, s2 = 0
      for (const d of DIRS) {
        const q = p + d, k = color[q]
        if (!k) l++, (s += q), (s2 += q * q)
        else if (k !== OUT) { const h = head[q]; libs[h]--; sum[h] -= p; sq[h] -= p * p }
      }
      libs[p] = l; sum[p] = s; sq[p] = s2
      for (const d of DIRS) if (color[p + d] === c && head[p + d] !== head[p]) this.#join(head[p], head[p + d])
      let gone = 0
      for (const d of DIRS) if (color[p + d] === o && !libs[head[p + d]]) (gone = p + d), this.#remove(head[p + d])
      if (this.took === 1 && size[head[p]] === 1 && libs[p] === 1) this.ko = gone
      this.last = p
    }
    pass() { this.ko = 0; this.last = 0; this.took = 0 }
    #drop(p) {
      const i = this.at[p], q = this.empty[--this.n]
      this.empty[i] = q; this.at[q] = i; this.empty[this.n] = p; this.at[p] = this.n
    }
    #join(a, b) {
      const { head, next, size, libs, sum, sq } = this
      if (size[a] < size[b]) [a, b] = [b, a]
      let q = b
      do { head[q] = a; q = next[q] } while (q !== b)
      const t = next[a]; next[a] = next[b]; next[b] = t
      size[a] += size[b]; libs[a] += libs[b]; sum[a] += sum[b]; sq[a] += sq[b]
    }
    #remove(h) {
      const { color, head, next, libs, sum, sq, empty, at } = this
      let q = h
      do {
        color[q] = 0
        const i = at[q], r = empty[this.n]
        empty[i] = r; at[r] = i; empty[this.n] = q; at[q] = this.n++
        this.took++
        q = next[q]
      } while (q !== h)
      do {
        for (const d of DIRS) {
          const k = color[q + d]
          if (k && k !== OUT) { const g = head[q + d]; libs[g]++; sum[g] += q; sq[g] += q * q }
        }
        q = next[q]
      } while (q !== h)
    }
    // 一块棋真正的气数，数到 max 就停
    breaths(p, max = 4) {
      const seen = new Set(), h = this.head[p]
      let q = h
      do {
        for (const d of DIRS) if (!this.color[q + d]) { seen.add(q + d); if (seen.size >= max) return max }
        q = this.next[q]
      } while (q !== h)
      return seen.size
    }
    // 下在 p 以后，自己这块棋还剩几口气（粗算，不够 2 口就是送吃）
    after(p, c) {
      const seen = new Set(); let size = 1
      for (const d of DIRS) {
        const q = p + d, k = this.color[q]
        if (!k) seen.add(q)
        else if (k === 3 - c && this.atari(this.head[q])) return { libs: 9, size: 1, takes: this.size[this.head[q]] }
      }
      const done = new Set()
      for (const d of DIRS) {
        const q = p + d, h = this.head[q]
        if (this.color[q] !== c || done.has(h)) continue
        done.add(h); size += this.size[h]
        let r = h
        do { for (const e of DIRS) if (!this.color[r + e] && r + e !== p) seen.add(r + e); r = this.next[r] } while (r !== h && seen.size < 4)
      }
      return { libs: seen.size, size, takes: 0 }
    }
    // 中国规则数子：黑棋的子加空，减去白棋的。mark 里记下每个点归谁
    area(mark) {
      let d = 0
      for (let i = 0; i < POINTS.length; i++) {
        const p = POINTS[i]
        let c = this.color[p]
        if (!c) {
          let b = 0, w = 0
          for (const e of DIRS) { const k = this.color[p + e]; if (k === 1) b = 1; else if (k === 2) w = 1 }
          c = b && !w ? 1 : w && !b ? 2 : 0
        }
        const v = c === 1 ? 1 : c === 2 ? -1 : 0
        d += v
        if (mark) mark[i] += v
      }
      return d
    }
  }

  function fromGame(game) {
    const b = new Fast()
    game.grid.forEach((c, i) => c && b.play(cell(i), c))
    b.ko = 0
    b.last = game.last === null ? 0 : cell(game.last)
    // 刚提走一颗子的地方，看看是不是打劫
    if (game.taken.length === 1 && game.last !== null) {
      const p = b.last
      if (b.size[b.head[p]] === 1 && b.atari(b.head[p]) && b.gap(b.head[p]) === cell(game.taken[0])) b.ko = cell(game.taken[0])
    }
    return b
  }

  // ---------- 随机下到底 ----------
  const first = new Uint8Array(CELLS) // 这一盘里每个点最先是谁下的
  const pick = []
  function reply(b, c, rnd) {
    // 对方刚下的一手旁边：能提就提，被打吃就跑
    const p = b.last
    if (!p) return 0
    pick.length = 0
    if (b.color[p] && b.atari(b.head[p])) pick.push(b.gap(b.head[p]))
    for (const d of DIRS) {
      const q = p + d
      if (b.color[q] !== c || !b.atari(b.head[q])) continue
      const h = b.head[q], out = b.gap(h)
      if (b.legal(out, c) && b.after(out, c).libs > 1) pick.push(out)
      let r = h
      do {
        for (const e of DIRS) if (b.color[r + e] === 3 - c && b.atari(b.head[r + e])) pick.push(b.gap(b.head[r + e]))
        r = b.next[r]
      } while (r !== h && pick.length < 6)
    }
    if (!pick.length) return 0
    const m = pick[Math.floor(rnd() * pick.length)]
    return b.legal(m, c) ? m : 0
  }
  function wander(b, c, rnd) {
    const { n, empty } = b, from = Math.floor(rnd() * n)
    for (let k = 0; k < n; k++) {
      const p = empty[(from + k) % n]
      if (!b.legal(p, c) || b.eye(p, c)) continue
      // 不白白送掉一串子
      let lone = true
      for (const d of DIRS) if (!b.color[p + d]) { lone = false; break }
      if (lone && rnd() < 0.8) { const a = b.after(p, c); if (a.libs < 2 && a.size > 1) continue }
      return p
    }
    return 0
  }
  const LONG = N === 9 ? 160 : 2 * N * N // 一盘最多下几手
  function playout(b, c, rnd) {
    let passes = 0
    for (let k = 0; k < LONG && passes < 2; k++) {
      const m = (rnd() < 0.9 && reply(b, c, rnd)) || wander(b, c, rnd)
      if (m) { b.play(m, c); passes = 0; if (!first[m]) first[m] = c } else { b.pass(); passes++ }
      c = 3 - c
    }
  }

  // ---------- 蒙特卡洛树搜索 ----------
  // allow：只在这一片里找下一手（大棋盘上看一处的攻防）
  function sprout(b, c, banned, allow) {
    const moves = [], prior = []
    for (let k = 0; k < b.n; k++) {
      const p = b.empty[k]
      if (allow && !allow[p]) continue
      if (!b.legal(p, c) || b.eye(p, c) || banned?.has(p)) continue
      const a = b.after(p, c), l = line(p)
      let v = 0.5
      if (a.takes) v += 0.18 + 0.04 * Math.min(4, a.takes)
      else if (a.libs < 2) v -= 0.3
      let near = 0, saves = 0, hits = 0
      for (const d of DIRS) {
        const q = p + d, k = b.color[q]
        if (!k || k === OUT) continue
        near = 1
        if (k === c && a.libs > 1 && b.atari(b.head[q])) saves = b.size[b.head[q]]
        if (k === 3 - c && a.libs > 1 && b.breaths(q, 3) === 2) hits = 1
      }
      if (saves) v += 0.16 + 0.03 * Math.min(4, saves)
      if (hits) v += 0.08
      if (!near) for (const d of DIAG) { const k = b.color[p + d]; if (k && k !== OUT) near = 1 }
      if (!near && l === 1) v -= 0.25
      else if (!near && l === 2) v -= 0.08
      if (b.last) { const dx = Math.abs((p % W) - (b.last % W)), dy = Math.abs(Math.floor(p / W) - Math.floor(b.last / W)); if (dx + dy <= 2) v += 0.07 }
      moves.push(p); prior.push(Math.max(0.05, Math.min(0.95, v)))
    }
    const n = moves.length
    const node = { moves, kids: new Array(n), n: new Float64Array(n), w: new Float64Array(n), rn: new Float64Array(n), rw: new Float64Array(n), total: 0 }
    for (let i = 0; i < n; i++) { node.rn[i] = 14; node.rw[i] = 14 * prior[i] }
    return node
  }

  // 输赢之外，也稍微在意多赢几子、少输几子。不然落后的时候，它会觉得哪手都一样，随便乱下
  // 大棋盘上只看一处攻防，整盘的输赢说明不了什么，主要看多几目少几目
  const LEAN = N === 9 ? 0.2 : 0.8, FAR = N === 9 ? 20 : 40
  // ms：最多想多久。手机算得慢，到时间就按已经想到的来。near：只在这些点里找
  function search(root, color, { playouts = 1000, komi = 7, seed = 1, banned, ms = Infinity, near } = {}) {
    const allow = near && new Uint8Array(CELLS)
    near?.forEach((i) => (allow[cell(i)] = 1))
    const rnd = random(seed), b = new Fast(), own = new Float64Array(N * N)
    const top = sprout(root, color, banned, allow), path = [], took = []
    let wins = 0, did = 0
    const end = performance.now() + ms
    for (; did < playouts && (did % 40 || performance.now() < end); did++) {
      b.copy(root); first.fill(0); path.length = took.length = 0
      let node = top, c = color, passes = 0
      for (;;) {
        if (!node.moves.length) { b.pass(); c = 3 - c; if (++passes > 1) break; node = sprout(b, c, null, allow); continue }
        passes = 0
        let best = 0, value = -1
        for (let i = 0; i < node.moves.length; i++) {
          const n = node.n[i], rn = node.rn[i], beta = rn / (rn + n + rn * n * 0.0012)
          const v = (n ? (1 - beta) * (node.w[i] / n) : 0) + (n ? beta : 1) * (node.rw[i] / rn) + 0.12 * Math.sqrt(Math.log(node.total + 1.1) / (n + 1))
          if (v > value) (value = v), (best = i)
        }
        const p = node.moves[best]
        path.push(node, best); took.push(c)
        b.play(p, c)
        if (!first[p]) first[p] = c
        c = 3 - c
        if (!node.kids[best]) { if (node.n[best] >= 3) node.kids[best] = sprout(b, c, null, allow); break }
        node = node.kids[best]
      }
      playout(b, c, rnd)
      const lead = b.area(own) - komi, won = lead > 0 ? 1 : 0, black = won * (1 - LEAN) + LEAN * (0.5 + Math.max(-FAR, Math.min(FAR, lead)) / (2 * FAR))
      wins += color === 1 ? won : 1 - won
      for (let j = 0; j < took.length; j++) {
        const nd = path[2 * j], i = path[2 * j + 1], side = took[j], r = side === 1 ? black : 1 - black
        nd.total++; nd.n[i]++; nd.w[i] += r
        for (let q = 0; q < nd.moves.length; q++) if (first[nd.moves[q]] === side) { nd.rn[q]++; nd.rw[q] += r }
      }
    }
    const order = top.moves.map((p, i) => ({ move: spot(p), n: top.n[i], rate: top.n[i] ? top.w[i] / top.n[i] : 0, node: top.kids[i] })).sort((x, y) => y.n - x.n)
    for (let i = 0; i < own.length; i++) own[i] /= did || 1
    return { order, rate: wins / (did || 1), own, did }
  }

  // 每个点最后大概归谁：1 是黑，-1 是白
  function ownership(game, { playouts = 300, seed = 1 } = {}) {
    const root = fromGame(game), b = new Fast(), rnd = random(seed), own = new Float64Array(N * N)
    for (let k = 0; k < playouts; k++) { b.copy(root); first.fill(0); playout(b, game.turn, rnd); b.area(own) }
    return own.map((v) => v / playouts)
  }
  return { N, W, Fast, cell, spot, fromGame, search, ownership }
}

const made = {}
export const engineOf = (size) => (made[size] ??= make(size))
export const { Fast, cell, spot, fromGame, search, ownership } = engineOf(9)
