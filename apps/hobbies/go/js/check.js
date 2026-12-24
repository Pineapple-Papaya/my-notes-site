// 全盘体检：每块棋对方先下会不会被吃、自己先下救不救得活，断点在哪里。
// 预判训练出题、陪练提醒和下完以后的复盘都问它。算不清楚就说不知道（null），不猜。
import { groupAt, neighbors, newGame, other, play, toIndex, toName } from "./rules.js"
import { Ladder, Solver, pointsIn } from "./solve.js"
import { buildTree } from "./tree.js"

export const sideOf = (c) => (c === 1 ? "black" : "white")
export const namesOf = (grid, c, size = 9) => grid.flatMap((v, i) => (v === c ? [toName(i, size)] : []))
export function chains(grid, size = 9) {
  const seen = new Set(), out = []
  grid.forEach((c, i) => {
    if (!c || seen.has(i)) return
    const { stones, liberties } = groupAt(grid, size, i)
    stones.forEach((s) => seen.add(s))
    out.push({ at: i, color: c, stones, air: liberties })
  })
  return out
}
const box = (pts, by, size) => {
  const lim = (v) => Math.max(0, Math.min(size - 1, v)), xs = pts.map((i) => i % size), ys = pts.map((i) => Math.floor(i / size))
  return `${toName(lim(Math.max(...ys) + by) * size + lim(Math.min(...xs) - by), size)}-${toName(lim(Math.min(...ys) - by) * size + lim(Math.max(...xs) + by), size)}`
}

// 从一块棋出发，穿过空点和自己人能走到的地方。走得到的空点不多，就是被围住了
export function pocket(grid, size, t, most) {
  const c = grid[t], seen = new Set([t]), q = [t], air = []
  for (let k = 0; k < q.length; k++) for (const n of neighbors(q[k], size)) {
    if (seen.has(n) || grid[n] === 3 - c) continue
    seen.add(n); q.push(n)
    if (!grid[n] && air.push(n) > most) return null
  }
  // 围它的棋要是气也紧，那几口气一起算
  const cells = new Set(seen)
  for (const i of seen) for (const n of neighbors(i, size)) {
    if (grid[n] !== 3 - c || cells.has(n)) continue
    const g = groupAt(grid, size, n)
    if (g.liberties.length <= 3) [...g.stones, ...g.liberties].forEach((s) => cells.add(s))
  }
  return cells.size > 34 ? null : [...cells]
}
// 为一块棋出一道搜索题。side 是先下的一方
function puzzle(grid, size, t, side, { by = 2, depth = 3, most = 8, budget = 20000 } = {}) {
  const c = grid[t], base = { size, black: namesOf(grid, 1, size), white: namesOf(grid, 2, size), turn: sideOf(side), goal: side === c ? "live" : "kill", target: toName(t, size), budget }
  const { stones, liberties } = groupAt(grid, size, t), shut = pocket(grid, size, t, most)
  if (shut) return { ...base, area: shut.map((i) => toName(i, size)), depth: 14 }
  if (liberties.length > 3) return null // 外面宽，气又多，暂时没有危险
  return { ...base, area: box(stones, by, size), escape: 4, depth }
}
// 同一块棋、周围也没有变化，就不用再算一遍。memo 由调用的地方准备，一盘棋用一个
function once(memo, grid, size, p, what, fn) {
  if (!memo) return tryIt(fn)
  const cells = pointsIn(p.area, size), inside = new Set(cells), far = new Map()
  const out = (i) => { // 这颗子所在的那块棋，在范围外面还有几口气
    if (!far.has(i)) { const g = groupAt(grid, size, i), n = Math.min(5, g.liberties.filter((l) => !inside.has(l)).length); g.stones.forEach((s) => far.set(s, n)) }
    return far.get(i)
  }
  const key = `${what} ${p.turn} ${p.target} ${Array.isArray(p.area) ? cells.join() : p.area} ${cells.map((i) => (grid[i] ? grid[i] * 6 + out(i) : 0)).join("")}`
  if (!memo.has(key)) memo.set(key, tryIt(fn))
  return memo.get(key)
}
const tryIt = (fn) => { try { return fn() } catch (e) { if (/算不完/.test(e.message)) return null; throw e } }

// 轮到对方，这块棋会不会被吃。返回 null 是没有危险或算不清楚，返回 { by: 吃得掉的第一手, p } 是有危险
export function danger(grid, size, t, opts) {
  const p = puzzle(grid, size, t, other(grid[t]), opts)
  if (!p) return null
  return once(opts?.memo, grid, size, p, "险", () => {
    const s = new Solver(p)
    if (s.result([]) !== "win") return null
    return { by: s.legal([]).filter((i) => s.result([i]) === "win"), p, shut: Array.isArray(p.area) } // shut：四面被围住了，要靠做眼才能活
  })
}
// 轮到自己，救得活的第一手；救不活是空的，算不清楚是 null
export function rescue(grid, size, t, opts) {
  const p = puzzle(grid, size, t, grid[t], opts)
  if (!p) return null
  return once(opts?.memo, grid, size, p, "救", () => { const s = new Solver(p); return s.legal([]).filter((i) => s.result([i]) === "win") })
}
// 从第一手 m 起，双方怎样一路走到底。side 是先下的一方，m 要是做得成的一手；算不完就只有这一手
export function lineOf(grid, size, t, side, m, budget = 60000) {
  const p = puzzle(grid, size, t, side, { budget })
  return (p && tryIt(() => buildTree(p, { from: toName(m, size) }).map((n) => toIndex(n, size)))) ?? [m]
}

// 征子一路追到头，追不追得到
const chase = (grid, size, t) => (groupAt(grid, size, t).liberties.length <= 2 ? new Ladder(grid, size).hunt(t) : null)
export const chased = (grid, size, t) => !!chase(grid, size, t)
// 写进题目和评语之前，再核对一遍。danger、rescue 只看附近两路、追的一方三手以内，算得快，用来找；
// 这里看得远一些、深一些，还沿着征子追到头。side 先下（不写就是对方），t 这块棋的下场：
//   dead 吃得掉   safe 吃不掉   ko 要打劫   null 算不清
export function fate(grid, size, t, opts = {}) {
  const { side = other(grid[t]) } = opts, own = side === grid[t]
  if (!own && chased(grid, size, t)) return "dead"
  const s = wide(grid, size, t, { ...opts, side })
  if (!s) return "safe"
  return tryIt(() => {
    const r = s.result([])
    if (r === "ko") return "ko"
    if (!own) return r === "win" ? "dead" : "safe"
    // 自己先下：至少有一手，走完以后征子也追不上
    return r === "win" && s.legal([]).some((i) => s.result([i]) === "win" && !falls(grid, size, t, side, i)) ? "safe" : "dead"
  })
}
// 远看的那道搜索题。外面宽、气又多的，不用搜，返回 null
function wide(grid, size, t, { side, by = 3, depth = 5, budget = 600000 }) {
  const { stones, liberties } = groupAt(grid, size, t), shut = pocket(grid, size, t, 10), name = (i) => toName(i, size)
  if (!shut && liberties.length > 4) return null
  return new Solver({
    size, black: namesOf(grid, 1, size), white: namesOf(grid, 2, size), turn: sideOf(side), goal: side === grid[t] ? "live" : "kill", target: name(t), budget,
    ...(shut ? { area: shut.map(name), depth: 16 } : { area: box(stones, by, size), escape: 5, depth }),
  })
}
const falls = (grid, size, t, side, i) => chased(play({ ...newGame({ size }), grid, turn: side }, i).game.grid, size, t) // 下完这一手，还是会被征到头
// side 先下，哪几手做得成（吃掉它，或者救活它），挨得近的在前，最多 most 手。和 fate 看得一样远；算不完就只有已经确认的
export function firsts(grid, size, t, { most = 3, ...opts } = {}) {
  const { side = other(grid[t]) } = opts, own = side === grid[t], s = wide(grid, size, t, { ...opts, side }), out = []
  const { stones } = groupAt(grid, size, t), far = (i) => Math.min(...stones.map((k) => Math.hypot((k % size) - (i % size), Math.floor(k / size) - Math.floor(i / size))))
  if (s) tryIt(() => { for (const i of s.legal([]).sort((a, b) => far(a) - far(b))) if (out.length < most && s.result([i]) === "win" && !(own && falls(grid, size, t, side, i))) out.push(i) })
  const run = !out.length && !own && chase(grid, size, t)
  return run ? run.slice(0, 1) : out
}

// c 这一方的断点：对方下进去，挨着的两块就再也连不上
export function cutAt(grid, size, c, p, { by = 1, depth = 3, budget = 30000 } = {}) {
  const out = [], mine = []
  if (grid[p]) return out
  for (const n of neighbors(p, size)) if (grid[n] === c && !mine.some((m) => groupAt(grid, size, m).stones.includes(n))) mine.push(n)
  if (mine.length < 2 || !play({ ...newGame({ size }), grid, turn: 3 - c }, p).ok) return out
  for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < mine.length; j++) {
    const s = new Solver({ size, turn: sideOf(3 - c), goal: "cut", black: namesOf(grid, 1, size), white: namesOf(grid, 2, size), link: [toName(mine[i], size), toName(mine[j], size)], area: box([mine[i], mine[j], p], by, size), depth, budget })
    if (tryIt(() => s.result([p])) === "win") out.push({ at: p, pair: [mine[i], mine[j]] })
  }
  return out
}
export const cuts = (grid, size, c, opts) => grid.flatMap((_, p) => cutAt(grid, size, c, p, opts))
