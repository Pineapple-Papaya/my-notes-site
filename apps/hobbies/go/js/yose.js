// 官子：把还没定下来的点全部搜一遍，比较最后各围了多少。死活搜索管不了这件事，所以单独写。
//   area 是还没定的点；别的地方都已经定了，没人会再下。两边连着停一手就数子，棋盘上的子都算活的。
//   spare 是用户和对方在定了的空里各能白走几手：不多不少，但打劫的时候能当一手用，和停一手不一样
import { neighbors, newGame, other, toIndex, toName } from "./rules.js"
import { Reader, pointsIn } from "./solve.js"

export class Yose extends Reader {
  constructor(p) {
    const size = p.size ?? 9, game = newGame(p)
    super({ size, area: new Set(pointsIn(p.area, size)), budget: { left: p.budget ?? Infinity }, master: 0 })
    const [mine, theirs] = p.spare ?? [0, 0]
    this.spare = game.turn === 1 ? [0, mine, theirs] : [0, theirs, mine]
    Object.assign(this, { size, start: game.grid, user: game.turn, rival: other(game.turn), all: Array.from({ length: size * size }, (_, i) => i), trail: new Set() })
    this.load(game.grid, -1)
  }
  // 用户的子和空，减去对方的
  lead() {
    const { grid, nb, stamp, user } = this, t = ++this.tick
    let sum = 0
    for (const i of this.all) {
      if (grid[i]) { sum += grid[i] === user ? 1 : -1; continue }
      if (stamp[i] === t) continue
      const q = [i]; let who = 0
      stamp[i] = t
      for (let k = 0; k < q.length; k++) for (const n of nb[q[k]]) if (grid[n]) who |= grid[n]; else if (stamp[n] !== t) (stamp[n] = t), q.push(n)
      if (who === user) sum += q.length
      else if (who === 3 - user) sum -= q.length
    }
    return sum
  }
  // 从现在起两边都下最好的，最后差多少。passed：对方刚停了一手
  best(side, passed = false, low = -99, high = 99) {
    const { spare } = this, key = `${this.key(side)}${passed ? "p" : ""}${spare[1] || spare[2] ? spare.join() : ""}`, old = this.memo.get(key)
    if (old) { if (old.lo === old.hi) return old.lo; if (old.lo >= high) return old.lo; if (old.hi <= low) return old.hi; low = Math.max(low, old.lo); high = Math.min(high, old.hi) }
    if (this.trail.has(key)) return NaN // 绕回了刚出现过的局面，这手不算数
    if (--this.budget.left < 0 || this.trail.size > 600) throw new Error("算不完") // 来回提子会越走越深，走到这么深也不算了
    this.trail.add(key)
    const mine = side === this.user, ko = this.ko, [a, b] = [low, high]
    // 先看停一手
    this.ko = -1
    let v = passed ? this.lead() : this.best(3 - side, true, low, high)
    if (Number.isNaN(v)) v = this.lead()
    if (mine) low = Math.max(low, v); else high = Math.min(high, v)
    // 在定了的空里白走一手
    if (spare[side] && low < high) {
      spare[side]--
      const r = this.best(3 - side, false, low, high)
      spare[side]++
      if (mine ? r > v : r < v) v = r
      if (mine) low = Math.max(low, v); else high = Math.min(high, v)
    }
    this.ko = ko
    for (const i of this.order(side, old?.move)) {
      if (low >= high) break
      if (i === ko) continue
      const u = this.play(i, side)
      if (!u) continue
      const r = this.best(3 - side, false, low, high)
      this.undo(u)
      if (mine ? r > v : r < v) { v = r; this.pick = i; if (old) old.move = i }
      if (mine) low = Math.max(low, v); else high = Math.min(high, v)
    }
    this.trail.delete(key)
    const m = this.memo.get(key) ?? { lo: -99, hi: 99 }
    if (v <= a) m.hi = Math.min(m.hi, v); else if (v >= b) m.lo = Math.max(m.lo, v); else m.lo = m.hi = v
    this.memo.set(key, m)
    return v
  }
  order(side, best) {
    const { grid, nb } = this, out = best === undefined || grid[best] ? [] : [best]
    // 四周全是自己同一块棋的点，填了只会少一口气，不用看；挨着双方棋子的点先看
    const idle = (i) => { if (nb[i].some((n) => grid[n] !== side)) return false; const { stones } = this.chain(nb[i][0]); return nb[i].every((n) => stones.includes(n)) }
    const list = [...this.area].filter((i) => !grid[i] && i !== best && !idle(i))
    return out.concat(list.sort((x, y) => nb[y].filter((n) => grid[n]).length - nb[x].filter((n) => grid[n]).length))
  }
  // 走完 moves（null 是停一手）以后，轮到的一方每一手的结果，从好到坏
  options(moves = []) {
    const side = this.replay(moves)
    const ko = this.ko, out = []
    for (const i of this.area) {
      if (this.grid[i] || i === ko) continue
      const u = this.play(i, side)
      if (!u) continue
      out.push({ i, name: toName(i, this.size), lead: this.best(3 - side) })
      this.undo(u)
    }
    this.ko = -1
    out.push({ i: null, name: "停", lead: this.best(3 - side, true) })
    this.ko = ko
    return out.sort((a, b) => (side === this.user ? b.lead - a.lead : a.lead - b.lead))
  }
  replay(moves) {
    this.trail.clear()
    this.load(this.start, -1)
    let side = this.user
    for (const m of moves) {
      if (m === null) this.ko = -1
      else if (!this.play(typeof m === "string" ? toIndex(m, this.size) : m, side)) throw new Error("下不了")
      side = 3 - side
    }
    return side
  }
}

// 还没定下来的点：连成一片、两种颜色都挨着的空点，加上旁边气紧的棋要补的地方
export function openPoints(grid, size) {
  const out = new Set(), done = new Set()
  grid.forEach((c, i) => {
    if (c || done.has(i)) return
    const q = [i], who = new Set()
    done.add(i)
    for (let k = 0; k < q.length; k++) for (const n of neighbors(q[k], size)) if (grid[n]) who.add(grid[n]); else if (!done.has(n)) done.add(n), q.push(n)
    if (who.size === 2) q.forEach((n) => out.add(n))
  })
  return [...out]
}

const LOSS = 0.5 // 差半子以内算一样好
// 官子题的变化树：只有最大的一手算对；下在别处，让对方占掉最大的那一处，再说最后少了几子。
// 下在已经定了的地方等于停一手，对方的应手和差距记在 else 里
export function buildYose(p) {
  const y = new Yose(p), node = (moves, deep) => {
    const list = y.options(moves), top = list[0].lead, ok = {}, no = {}, cost = {}, idle = y.options([...moves, null])[0]
    for (const m of list) {
      const loss = (top - m.lead) / 2
      if (loss < LOSS) {
        if (m.i === null) continue
        const back = y.options([...moves, m.name]), next = []
        if (deep > 0 && back[0].i !== null) next.push([back[0].name, node([...moves, m.name, back[0].name], deep - 1)])
        ok[m.name] = next
      } else {
        if (m.i === null) continue
        const r = y.options([...moves, m.name])[0]
        no[m.name] = r.i === null ? "" : r.name
        cost[m.name] = loss
      }
    }
    cost.else = (top - list.find((m) => m.i === null).lead) / 2
    return { ok, no, else: idle.i === null ? "" : idle.name, cost }
  }
  // 第一手以后，对方非应不可，而且还有一手非抢不可，才算三步
  const second = (first) => {
    const back = y.options([first])
    if (back[0].i === null || back[1].lead - back[0].lead < 3) return false
    const next = y.options([first, back[0].name])
    return next[0].i !== null && (next[0].lead - next[1].lead) / 2 >= 1.5
  }
  const steps = second(y.options()[0].name) ? 3 : 1, tree = node([], (steps - 1) / 2), list = y.options()
  const gap = (list[0].lead - list.find((m) => (list[0].lead - m.lead) / 2 >= LOSS).lead) / 2
  return {
    tree, steps,
    ask: "{我}先。还有几处没定下来，先下哪里最划算？",
    hint: steps > 1 ? "有一处你下了，对方不能不应。先下那里，再回来占大的。" : "一处一处比：这里你先下和对方先下，差多少？",
    sum: steps > 1 ? "先下对方不得不应的一手，便宜占到了，还轮到你接着下。" : `这一处最大。比起次好的下法，最后多 ${gap} 子。`,
  }
}
export function checkYose(q) {
  const y = new Yose(q), fail = (m) => { throw new Error(m) }, sure = [[2, 0], [0, 2], [2, 2]].map((spare) => new Yose({ ...q, spare }))
  let nodes = 0
  const walk = (node, moves) => {
    nodes++
    const list = y.options(moves), top = list[0].lead, sign = (l) => l.map((m) => `${m.name}${m.lead}`).sort().join()
    // 在自己空里白走几手，结果也不变，才能说「下在别处等于停一手」
    if (sure.some((s) => sign(s.options(moves)) !== sign(list))) fail("和打劫有关，结果说不准")
    const right = list.filter((m) => m.i !== null && (top - m.lead) / 2 < LOSS).map((m) => m.name).sort().join(), have = Object.keys(node.ok).sort().join()
    if (right !== have) fail(`正解应是 ${right}，写的是 ${have}`)
    for (const [m, c] of Object.entries(node.cost)) {
      const at = m === "else" ? null : m, reply = m === "else" ? node.else : node.no[m], back = y.options([...moves, at])
      if ((top - list.find((x) => (at ? x.name === at : x.i === null)).lead) / 2 !== c) fail(`${m} 的差距不对`)
      if (back.find((x) => (reply ? x.name === reply : x.i === null)).lead !== back[0].lead) fail(`${m} 以后，对方有比 ${reply || "停一手"} 更好的应法`)
    }
    const all = list.filter((m) => m.i !== null).map((m) => m.name)
    if (all.some((m) => !(m in node.ok) && !(m in node.cost)) || !(node.cost.else >= LOSS)) fail("有没写到的下法")
    for (const [m, next] of Object.entries(node.ok)) for (const [r, n] of next) walk(n, [...moves, m, r])
  }
  walk(q.tree, [])
  return nodes
}
