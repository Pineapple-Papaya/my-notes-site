// 复盘里说的话：一处问题当时怎么样、后来怎么样、换一手走完是什么样；还有大棋盘该看哪一片。
// 只算不画。复盘页、过几天再考、命令行，说的都是同一句。
import { groupAt, pass, play, toIndex, toName } from "./rules.js"

export const TOLD = ["chase", "lost"] // 这两种放的是实战里后来真的下了什么
const fill = (t, more) => t.replace(/\{([^{}]+)\}/g, (all, k) => more[k] ?? all)
const some = (n) => (n > 1 ? `这 ${n} 颗` : "这颗子")
const walk = (g, moves) => moves.reduce((now, m) => (m < 0 ? pass(now) : (play(now, m).game ?? now)), g)

// words 是 data/play.json，line 是重放出来的每一个局面，b 是复盘挑出来的一处
export function saying(words, rec, line, b) {
  const kind = words.kinds[b.kind], g = line[b.k], N = g.size, { me } = rec, foe = 3 - me, m = rec.moves[b.k], name = (i) => (i >= 0 ? toName(i, N) : ""), air = (x) => (x.grid[b.at] ? groupAt(x.grid, N, b.at).liberties.length : "")
  const facts = { k: b.k + 1, 下: name(m), 这些: some(b.n), 气: air(g), 加: b.more, 总: b.gone, 末: b.end, 起: b.from === null || b.from === undefined ? "" : b.from + 1 }, say = (t, more) => fill(t, { ...facts, ...more })
  const was = b.kind === "lost" && !g.grid[b.at] ? kind.born : kind.was
  return {
    was: say((m < 0 ? words.did.pass : words.did.move) + was),
    hint: say(was.replace(/^当时/, "")),
    // 实战里后来真的怎样了
    then: TOLD.includes(b.kind) ? say((b.left ? kind.left : kind.hit) + (b.from ? kind.from : "")) : "",
    // 对方从局面 from 起走了 moves 以后，棋盘上是什么样
    came(moves, from = line[b.k + 1]) {
      const { hit } = words, miss = b.kind === "miss", end = walk(from, moves), gone = b.stones.some((i) => end.grid[i] !== me)
      const t = b.kind === "chase" ? kind.more : !moves.length ? (miss ? hit.loose : hit.still) : b.kind === "cut" ? kind.hit : miss ? hit.away : !gone ? hit.lost : moves.length > 1 ? hit.later : hit.taken
      return say(t, { 他: name(moves[0]), 提: end.captured[foe] - g.captured[foe], 气: air(end) })
    },
    // 自己换一手，走完 moves 以后是什么样
    better(moves = b.good) {
      const end = walk(g, moves), took = b.kind === "miss" && moves.length === 1 && b.stones.every((i) => end.grid[i] !== foe)
      return say(took ? kind.goodTaken : kind.good, { 好: name(moves[0]), 提: end.captured[me] - g.captured[me] })
    },
  }
}
// 这一处该去哪里练。一手就提得掉的，先练最基本的吃子
export const drillOf = (kinds, b) => (b.kind === "miss" && b.good.length === 1 ? kinds.miss.near : kinds[b.kind])
export const praiseOf = (words, rec, f) => fill(words.fine[f.kind], { k: f.k + 1, 下: toName(rec.moves[f.k], rec.size ?? 9), 这些: some(f.n) })

// 大棋盘只放大出事的那一片，手机上才看得清。pts 都要露在里面，四周再留 by 路；9 路，或者快占满了，就看全盘
export function frame(size, pts, by = 2) {
  const box = (v) => {
    let a = Math.max(0, Math.min(...v) - by), b = Math.min(size - 1, Math.max(...v) + by)
    while (b - a < 8) { if (a > 0) a--; if (b - a < 8 && b < size - 1) b++ } // 至少 9 路宽
    return size - 1 - b < 2 && a < 2 ? [0, size - 1] : [a, b]
  }
  const on = pts.filter((i) => i >= 0)
  if (size === 9 || !on.length) return undefined
  const [x0, x1] = box(on.map((i) => i % size)), [y0, y1] = box(on.map((i) => Math.floor(i / size)))
  return Math.max(x1 - x0, y1 - y0) > size * 0.72 ? undefined : `${toName(y1 * size + x0, size)}-${toName(y0 * size + x1, size)}`
}
// 这个点在取景的范围里吗
export function within(size, view, i) {
  if (!view) return true
  const [a, b] = view.split("-").map((n) => toIndex(n, size)), x = i % size, y = Math.floor(i / size)
  return x >= a % size && x <= b % size && y <= Math.floor(a / size) && y >= Math.floor(b / size)
}
